//! Account and config commands (the matching branches of main() in cli.ts), plus self-update.

use std::time::{Duration, SystemTime, UNIX_EPOCH};

use reqwest::header::HeaderMap;
use serde_json::{json, Map, Value};

use crate::config::{
    cache_user, get_config_path, home, resolve_workspace, save_config, write_project_workspace,
    Config, WorkspaceChoice, WorkspaceSource, PROJECT_FILE,
};
use crate::flags::{
    cli_version, emit, format_bytes, has, parse_flags, positional_id, read_stdin, str_flag,
    write_stdout,
};
use crate::http::{
    account_get, api_json, api_text, auth_write_headers, client, confirm_destructive,
    require_auth_token, set_header, try_open_browser,
};
use crate::poll::{device_poll_step, PollStep};
use crate::{js, ui, CliError, Ctx, Result};

// One file: the skill `pokki skill` installs from the repo is the text `pokki skill --print` prints.
const SKILL: &str = include_str!(concat!(
    env!("CARGO_MANIFEST_DIR"),
    "/../../skills/artifacts-for-all/SKILL.md"
));

const SKILL_REPO: &str = "uripg/artifacts-for-all";

/// Installs the skill with the skills CLI (skills.sh); extra flags go to `skills add`. `--print` writes it to stdout.
fn skill(args: &[String]) -> Result<()> {
    if args.iter().any(|a| a == "--print") {
        println!("{SKILL}");
        return Ok(());
    }
    // npx is npx.cmd on Windows, which Command cannot start directly.
    let mut cmd = if cfg!(windows) {
        let mut c = std::process::Command::new("cmd");
        c.args(["/C", "npx"]);
        c
    } else {
        std::process::Command::new("npx")
    };
    cmd.args(["-y", "skills", "add", SKILL_REPO]);
    // No terminal (an agent, or the install script): no questions, install for every agent found, user-wide.
    if !std::io::IsTerminal::is_terminal(&std::io::stdin()) {
        cmd.args(["-g", "-y"]);
    }
    cmd.args(args);
    match cmd.status() {
        Ok(s) if s.success() => Ok(()),
        _ => Err(CliError::new(format!(
            "Could not install the Pokki skill: this needs Node.js (npx). Install Node from https://nodejs.org, then run:\n  npx skills add {SKILL_REPO}\nOr read it without installing: pokki skill --print"
        ))),
    }
}

pub async fn run(
    ctx: &mut Ctx,
    cmd: &str,
    subcmd: Option<&str>,
    rest: &[String],
) -> Result<Option<()>> {
    let cfg = &mut ctx.cfg;
    // subcmd ? [subcmd, ...rest] : rest
    let all: Vec<String> = subcmd
        .map(str::to_string)
        .into_iter()
        .chain(rest.iter().cloned())
        .collect();
    match cmd {
        "skill" => skill(&all)?,
        "config" => config(cfg, subcmd, rest)?,
        "login" => login(cfg, &all).await?,
        "logout" => {
            if cfg.guest {
                ui::guest_note("Your unclaimed pokkis stay reachable only by their links until they expire; sign in with \u{60}pokki login\u{60} instead of logging out to keep them.");
            }
            cfg.access_token = None;
            cfg.user = None;
            cfg.guest = false;
            save_config(cfg)?;
            println!(
                "{}",
                if env_set("POKKI_TOKEN") {
                    "Removed the saved sign-in, but POKKI_TOKEN is still set and signs you in: unset it to sign out."
                } else {
                    "Signed out of Pokki CLI."
                }
            );
        }
        "whoami" | "usage" => whoami(cfg, &all).await?,
        "list" => list(cfg, &all).await?,
        "workspace" => workspace(cfg, &all).await?,
        "upgrade" => {
            let tier = subcmd.filter(|s| !s.starts_with("--")).unwrap_or("");
            let q = if tier.is_empty() {
                String::new()
            } else {
                format!("?plan={}", encode(tier))
            };
            let url = format!("{}/pricing{q}", cfg.url);
            if ui::styled() {
                println!(
                    "\n  {} opening the pricing page {} {}\n",
                    ui::y("●"),
                    ui::m("·"),
                    ui::yu(&url)
                );
            } else {
                println!("Plans and pricing: {url}");
            }
            try_open_browser(&url);
        }
        "live-secret" => live_secret(cfg, subcmd, rest).await?,
        "webhook" => webhook(cfg, subcmd, rest).await?,
        "access" => access(cfg, subcmd, rest).await?,
        "explore" => explore(cfg, &all).await?,
        "remix" => remix(cfg, subcmd, rest).await?,
        "handle" => handle(cfg, subcmd).await?,
        "types" => types(cfg, subcmd, rest).await?,
        "rotate" => {
            let id = subcmd.ok_or("Usage: pokki rotate <id> [--yes]")?;
            confirm_destructive(cfg, id, "Rotate the edit link of", &parse_flags(rest).flags)
                .await?;
            let mut h = HeaderMap::new();
            set_header(
                &mut h,
                "authorization",
                &format!("Bearer {}", require_auth_token(cfg)?),
            )?;
            let url = format!("{}/api/v1/artifacts/{id}/secrets/rotate", cfg.url);
            let res = api_json(client().post(url).headers(h)).await?;
            let mut t = match cfg.tokens.get(id) {
                Some(Value::Object(o)) => o.clone(),
                _ => Map::new(),
            };
            t.insert(
                "editSecret".into(),
                Value::String(js::string(&res.data["editSecret"])),
            );
            cfg.tokens.insert(id.to_string(), Value::Object(t));
            save_config(cfg)?;
            println!(
                "new edit link {} (old edit links stop working)",
                js::string(&res.data["editUrl"])
            );
        }
        "delete" => {
            let id = subcmd.ok_or("Missing Pokki ID")?;
            let flags = parse_flags(rest).flags;
            let h = auth_write_headers(cfg, id, &flags, false)?;
            confirm_destructive(cfg, id, "Delete", &flags).await?;
            let res = api_json(
                client()
                    .delete(format!("{}/api/v1/artifacts/{id}", cfg.url))
                    .headers(h),
            )
            .await?;
            // shift_remove keeps the other tokens in order, as JS delete does (remove swaps in the last one).
            cfg.tokens.shift_remove(id);
            save_config(cfg)?;
            emit(&flags, &res.data, &format!("deleted {id}"));
        }
        "update" => update(&cfg.url).await?,
        _ => return Ok(None),
    }
    Ok(Some(()))
}

fn env_set(k: &str) -> bool {
    std::env::var(k).is_ok_and(|v| !v.is_empty())
}

fn now_ms() -> f64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map_or(0.0, |d| d.as_millis() as f64)
}

/// encodeURIComponent
fn encode(s: &str) -> String {
    s.bytes()
        .map(|b| match b {
            b'A'..=b'Z'
            | b'a'..=b'z'
            | b'0'..=b'9'
            | b'-'
            | b'_'
            | b'.'
            | b'!'
            | b'~'
            | b'*'
            | b'\''
            | b'('
            | b')' => (b as char).to_string(),
            _ => format!("%{b:02X}"),
        })
        .collect()
}

/// Number(v || fallback) for a JSON field.
fn num_or(v: &Value, fallback: f64) -> f64 {
    match v {
        _ if !js::truthy(v) => fallback,
        Value::Number(n) => n.as_f64().unwrap_or(f64::NAN),
        Value::String(s) => js::number(s),
        Value::Bool(_) => 1.0,
        _ => f64::NAN,
    }
}

/// { Content-Type: application/json, Authorization: Bearer … }
fn json_auth(cfg: &Config) -> Result<HeaderMap> {
    let mut h = HeaderMap::new();
    set_header(&mut h, "content-type", "application/json")?;
    set_header(
        &mut h,
        "authorization",
        &format!("Bearer {}", require_auth_token(cfg)?),
    )?;
    Ok(h)
}

fn body(v: &Value) -> String {
    js::stringify(v, 0)
}

fn config(cfg: &mut Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let flags = parse_flags(rest).flags;
    match subcmd {
        Some("set") => {
            if let Some(u) = str_flag(&flags, "url").filter(|u| !u.is_empty()) {
                cfg.url = u.trim_end_matches('/').to_string();
            }
            save_config(cfg)?;
            println!("Updated config at {}", get_config_path());
        }
        Some("show") => {
            let email = cfg
                .user
                .as_ref()
                .map(|u| u["email"].clone())
                .filter(js::truthy);
            let out = json!({
                "url": cfg.url,
                "signedInAs": email.unwrap_or(Value::Null),
                "hasAccessToken": cfg.access_token.is_some(),
                "savedTokenCount": cfg.tokens.len(),
            });
            println!("{}", js::stringify(&out, 2));
        }
        s => {
            return Err(CliError::new(format!(
                "Unknown config subcommand: {}",
                s.unwrap_or("undefined")
            )))
        }
    }
    Ok(())
}

#[cfg(unix)]
fn hostname() -> String {
    extern "C" {
        fn gethostname(name: *mut u8, len: usize) -> i32;
    }
    let mut buf = [0u8; 256];
    if unsafe { gethostname(buf.as_mut_ptr(), buf.len()) } != 0 {
        return String::new();
    }
    let n = buf.iter().position(|&b| b == 0).unwrap_or(buf.len());
    String::from_utf8_lossy(&buf[..n]).into_owned()
}

#[cfg(not(unix))]
fn hostname() -> String {
    std::env::var("COMPUTERNAME").unwrap_or_default()
}

/// process.platform
fn platform() -> &'static str {
    match std::env::consts::OS {
        "macos" => "darwin",
        "windows" => "win32",
        os => os,
    }
}

fn device_label() -> String {
    format!("{} ({})", hostname(), platform())
}

/// No sign-in at all: start an unclaimed guest session so a create works right away.
pub async fn start_guest(cfg: &mut Config) -> Result<String> {
    let req = client()
        .post(format!("{}/api/v1/auth/guest", cfg.url))
        .header("content-type", "application/json")
        .body(body(&json!({ "label": device_label() })));
    let d = match api_json(req).await {
        Ok(r) => r.data,
        // Guests off (or a server without them): the usual signed-out error, as access_token is None here.
        Err(e) if e.code.as_deref() == Some("GUESTS_DISABLED") || e.status == Some(404) => {
            return require_auth_token(cfg)
        }
        Err(e) if e.status == Some(429) => {
            return Err(CliError {
                message: "Too many new guests from this network. Try again in a minute, or run \u{60}pokki login\u{60}.".into(),
                ..e
            })
        }
        Err(e) => return Err(e),
    };
    let token = js::string(&d["token"]);
    cfg.access_token = Some(token.clone());
    cfg.guest = true;
    cache_user(cfg, d.get("user"), None);
    save_config(cfg)?;
    let hours = js::round(js::f(&d["limits"]["retentionDays"]) * 24.0);
    ui::guest_note(&format!(
        "Not signed in, so this pokki is unclaimed: it expires in {}h. Run \u{60}pokki login\u{60} to keep it.",
        js::num(hours)
    ));
    Ok(token)
}

async fn login(cfg: &mut Config, args: &[String]) -> Result<()> {
    let flags = parse_flags(args).flags;
    let target = str_flag(&flags, "url")
        .filter(|u| !u.is_empty())
        .unwrap_or(&cfg.url)
        .trim_end_matches('/')
        .to_string();
    let label = str_flag(&flags, "label")
        .filter(|l| !l.is_empty())
        .map_or_else(device_label, str::to_string);

    let start = api_json(
        client()
            .post(format!("{target}/api/v1/auth/device/start"))
            .header("content-type", "application/json")
            .body(body(&json!({ "label": label }))),
    )
    .await?
    .data;
    let device_code = js::string(&start["deviceCode"]);
    let user_code = js::string(&start["userCode"]);
    let verification_url = js::string(&start["verificationUrl"]);
    let interval_ms = f64::max(1500.0, num_or(&start["intervalSec"], 2.0) * 1000.0);
    let expires_in = num_or(&start["expiresInSec"], 600.0);

    let deadline = now_ms() + expires_in * 1000.0;
    let styled = ui::styled();
    let mut spin = None;
    if styled {
        println!("{}", ui::login_screen(&user_code, &verification_url));
        let draw = move |f: usize| {
            write_stdout(&format!(
                "\r\x1b[2K{}",
                ui::waiting_line(f, (deadline - now_ms()) / 1000.0)
            ))
        };
        draw(0);
        spin = Some(tokio::spawn(async move {
            let mut f = 1;
            loop {
                tokio::time::sleep(Duration::from_millis(100)).await;
                draw(f);
                f += 1;
            }
        }));
    } else {
        println!();
        println!("  Pokki CLI Authentication");
        println!("  Verification Code: {user_code}");
        println!("  Open in browser:   {verification_url}");
        println!();
    }
    try_open_browser(&verification_url);
    if !styled {
        println!("  Waiting for browser approval...");
    }

    let polled = async {
        let mut blips = 0;
        loop {
            if now_ms() >= deadline {
                return Err(CliError::new("Timed out waiting for browser authorization."));
            }
            tokio::time::sleep(Duration::from_millis(interval_ms as u64)).await;
            let req = client()
                .post(format!("{target}/api/v1/auth/device/poll"))
                .header("content-type", "application/json")
                .body(body(&json!({ "deviceCode": device_code })));
            let step = match req.send().await {
                Ok(r) => {
                    let status = r.status().as_u16();
                    match r.text().await {
                        Ok(t) => device_poll_step(status, serde_json::from_str::<Value>(&t).ok().as_ref()),
                        Err(_) => PollStep::Retry { why: "fetch failed".into() },
                    }
                }
                Err(_) => PollStep::Retry { why: "fetch failed".into() },
            };
            match step {
                PollStep::Fail { message } => return Err(CliError::new(message)),
                // Network blips and 5xx are retried a few times in a row before giving up.
                PollStep::Retry { why } => {
                    blips += 1;
                    if blips >= 5 {
                        return Err(CliError::new(format!("Could not reach {target} ({why}). Check the connection and run \u{60}pokki login\u{60} again.")));
                    }
                }
                PollStep::Wait => blips = 0,
                PollStep::Approved { body } => return Ok(body),
            }
        }
    }
    .await;
    if let Some(s) = spin {
        s.abort();
        write_stdout("\r\x1b[2K");
    }
    let approved = polled?;

    let user = approved.get("user").filter(|u| !u.is_null());
    let usage = approved.get("usage").filter(|u| js::truthy(u));
    // Guest tokens to claim: one a failed claim left behind, and the guest session this login replaces.
    let guests: Vec<String> = cfg
        .unclaimed_token
        .take()
        .into_iter()
        .chain(cfg.access_token.clone().filter(|_| cfg.is_guest()))
        .collect();
    let token = js::string(&approved["token"]);
    cfg.url = target.clone();
    cfg.access_token = Some(token.clone());
    cfg.guest = false;
    cfg.user = None;
    cache_user(cfg, user, usage.and_then(|u| u["plan"].as_str()));
    let mut claimed = 0.0;
    for guest in guests {
        let req = client()
            .post(format!("{target}/api/v1/auth/claim"))
            .header("content-type", "application/json")
            .header("authorization", format!("Bearer {token}"))
            .body(body(&json!({ "guestToken": guest })));
        match api_json(req).await {
            Ok(r) => claimed += js::f(&r.data["claimed"]),
            // Keep the new login; the next `pokki login` retries the claim.
            Err(e) => {
                eprintln!("Warning: signed in, but claiming your unclaimed pokkis failed: {}. Run \u{60}pokki login\u{60} again to retry.", crate::flags::collapse_lines(&e.message));
                cfg.unclaimed_token = Some(guest);
            }
        }
    }
    save_config(cfg)?;
    if claimed > 0.0 {
        let n = js::num(claimed);
        let what = if claimed == 1.0 { "pokki" } else { "pokkis" };
        let line = format!("Claimed {n} {what}: they now keep your plan's retention.");
        if styled {
            println!("  {} {line}", ui::y("✓"));
        } else {
            println!("  {line}");
        }
    }
    let ufield = |k: &str| {
        user.map(|u| u[k].clone())
            .filter(js::truthy)
            .map(|v| js::string(&v))
    };
    if styled {
        let plan = usage
            .map(|u| &u["plan"])
            .filter(|p| !p.is_null())
            .or_else(|| user.map(|u| &u["plan"]))
            .filter(|p| js::truthy(p))
            .map_or(String::new(), js::string);
        let name = ufield("name")
            .or_else(|| ufield("email"))
            .unwrap_or_else(|| "you".into());
        println!(
            "{}",
            ui::signed_in_screen(
                &name,
                &plan,
                &label,
                &ui::tilde(&get_config_path(), &home())
            )
        );
        return Ok(());
    }
    println!(
        "\n  Signed in as {} ({})",
        ufield("name").unwrap_or_default(),
        ufield("email").unwrap_or_else(|| "account".into())
    );
    if let Some(u) = usage {
        let l = &u["limits"];
        let ttl = if js::truthy(&l["retentionDays"]) {
            format!(
                "{}-day retention (upgrade at {target}/pricing for permanent storage)",
                js::string(&l["retentionDays"])
            )
        } else {
            "Permanent retention".into()
        };
        println!(
            "  Plan: {} ({}/{} active Pokkis · {ttl})",
            js::string(&u["plan"]).to_uppercase(),
            js::string(&u["activeArtifacts"]),
            ui::cap_plain(&l["maxArtifacts"])
        );
    }
    println!("  Saved credentials to {}\n", get_config_path());
    Ok(())
}

async fn whoami(cfg: &mut Config, args: &[String]) -> Result<()> {
    let flags = parse_flags(args).flags;
    if cfg.access_token.is_none() {
        // True with guests on or off: `create` decides, this only says what login is for.
        return Err(CliError::new(
            "Not signed in. Run \u{60}pokki login\u{60} to link your Pokki account; where guests are allowed, \u{60}pokki create\u{60} works without one.",
        ));
    }
    let screen = ui::styled() && !has(&flags, "json");
    // The plan catalog (prices, the next plan up) only matters to the styled screen.
    let plans_url = format!("{}/api/v1/billing/plans", cfg.url);
    let plans_req = async move {
        if !screen {
            return Value::Null;
        }
        match client().get(plans_url).send().await {
            Ok(r) if r.status().is_success() => r
                .json::<Value>()
                .await
                .map_or(Value::Null, |v| v["plans"].clone()),
            _ => Value::Null,
        }
    };
    let (plans, res) = tokio::join!(plans_req, account_get(cfg, "/auth/me"));
    let res = res?;
    let u = &res.data["user"];
    let usage = &res.data["usage"];
    cache_user(cfg, Some(u), usage.get("plan").and_then(Value::as_str));
    save_config(cfg)?;
    let guest = js::truthy(&u["guest"]);
    if screen {
        let name = if guest {
            &json!("Guest (unclaimed)")
        } else if js::truthy(&u["name"]) {
            &u["name"]
        } else {
            &u["email"]
        };
        let tier = if usage["plan"].is_null() {
            &u["plan"]
        } else {
            &usage["plan"]
        };
        println!(
            "{}",
            ui::usage_screen(&js::string(name), &js::string(tier), usage, &plans)
        );
        if guest {
            ui::guest_note(ui::CLAIM_HINT);
        }
        return Ok(());
    }
    let l = &usage["limits"];
    let or0 = |v: &Value| {
        if v.is_null() {
            "0".to_string()
        } else {
            js::string(v)
        }
    };
    let retention = if js::truthy(&l["retentionDays"]) {
        format!("{}-day retention", js::string(&l["retentionDays"]))
    } else {
        "permanent".into()
    };
    let who = if guest {
        "Guest (unclaimed)".to_string()
    } else {
        format!(
            "{} <{}> · {}",
            js::string(&u["name"]),
            js::string(&u["email"]),
            js::string(&l["name"])
        )
    };
    let line = format!(
        "{who} · {}/{} pokkis · {}/{} · max upload {} · {retention} · AI {}/{} credits this month",
        js::string(&usage["activeArtifacts"]),
        ui::cap_plain(&l["maxArtifacts"]),
        format_bytes(js::f(&usage["storageBytes"])),
        format_bytes(js::f(&l["maxStorageBytes"])),
        format_bytes(js::f(&l["maxUploadBytes"])),
        or0(&usage["aiCreditsUsed"]),
        or0(&l["aiCreditsPerMonth"]),
    );
    emit(&flags, &res.data, &line);
    if guest && !has(&flags, "json") {
        ui::guest_note(ui::CLAIM_HINT);
    }
    Ok(())
}

/// A workspace of yours by id, name, or a unique start of either: (id, name).
async fn find_workspace(cfg: &mut Config, q: &str) -> Result<(String, String)> {
    let res = account_get(cfg, "/workspaces").await?;
    let items = res.data["workspaces"]
        .as_array()
        .cloned()
        .unwrap_or_default();
    let lower = q.to_lowercase();
    let mut hits: Vec<&Value> = items
        .iter()
        .filter(|w| js::string(&w["id"]) == q || js::string(&w["name"]).to_lowercase() == lower)
        .collect();
    if hits.is_empty() {
        // A unique start of the name ("side" for "Side project"), or of the id from 4 characters.
        hits = items
            .iter()
            .filter(|w| {
                js::string(&w["name"]).to_lowercase().starts_with(&lower)
                    || (q.len() >= 4 && js::string(&w["id"]).starts_with(q))
            })
            .collect();
    }
    let names = || {
        items
            .iter()
            .map(|w| js::string(&w["name"]))
            .collect::<Vec<_>>()
            .join(", ")
    };
    match hits.as_slice() {
        [w] => Ok((js::string(&w["id"]), js::string(&w["name"]))),
        [] => Err(CliError::new(format!(
            "No workspace \"{q}\" among yours ({}). Run `pokki workspace list`.",
            if items.is_empty() {
                "none yet".to_string()
            } else {
                names()
            }
        ))),
        _ => Err(CliError::new(format!(
            "\"{q}\" matches more than one workspace; use its id (pokki workspace list)."
        ))),
    }
}

/// A workspace id is a UUID; anything else typed by hand is a name (or the start of one) to look up.
fn is_workspace_id(s: &str) -> bool {
    s.len() == 36
        && s.bytes().enumerate().all(|(i, b)| {
            if matches!(i, 8 | 13 | 18 | 23) {
                b == b'-'
            } else {
                b.is_ascii_hexdigit()
            }
        })
}

/// The workspace id a choice stands for (none: personal). --workspace and POKKI_WORKSPACE may give a name.
pub async fn workspace_id(cfg: &mut Config, w: &WorkspaceChoice) -> Result<Option<String>> {
    let Some(id) = &w.id else {
        return Ok(None);
    };
    if matches!(w.source, WorkspaceSource::Flag | WorkspaceSource::Env) && !is_workspace_id(id) {
        return Ok(Some(find_workspace(cfg, id).await?.0));
    }
    Ok(Some(id.clone()))
}

/// pokki workspace [show | list | use <id|name|personal> [--global] | unset [--global]]:
/// where new pokkis go. Nearest wins: --workspace, POKKI_WORKSPACE, a .pokki.json here or above, the global default.
async fn workspace(cfg: &mut Config, args: &[String]) -> Result<()> {
    let parsed = parse_flags(args);
    let flags = parsed.flags;
    let cwd = std::env::current_dir()?;
    let global = has(&flags, "global");
    match parsed.positionals.first().map(String::as_str) {
        None | Some("show") => {
            let w = resolve_workspace(cfg, None, &cwd)?;
            let source = match &w.source {
                WorkspaceSource::Flag => "flag",
                WorkspaceSource::Env => "env",
                WorkspaceSource::Project(_) => "project",
                WorkspaceSource::Global => "global",
                WorkspaceSource::Unset => "none",
            };
            let data = json!({ "workspace": w.id, "name": w.name, "source": source, "from": w.source_text() });
            let line = if w.source == WorkspaceSource::Unset {
                "personal (no workspace set; `pokki workspace use <name>` sets one)".to_string()
            } else {
                format!("{} from {}", w.label(), w.source_text())
            };
            emit(&flags, &data, &line);
        }
        Some("list") => {
            let res = account_get(cfg, "/workspaces").await?;
            let current = resolve_workspace(cfg, None, &cwd)?.id;
            if has(&flags, "json") {
                emit(&flags, &res.data, "");
                return Ok(());
            }
            let mark = |on: bool| if on { "*" } else { " " };
            println!("{} personal", mark(current.is_none()));
            for w in res.data["workspaces"]
                .as_array()
                .map_or(&[][..], |a| a.as_slice())
            {
                let id = js::string(&w["id"]);
                println!(
                    "{} {id}  {}  ({})",
                    mark(current.as_deref() == Some(id.as_str())),
                    js::string(&w["name"]),
                    js::string(&w["role"])
                );
            }
        }
        Some("use") => {
            let q = parsed
                .positionals
                .get(1)
                .ok_or("Usage: pokki workspace use <id|name|personal> [--global]")?;
            let personal = q.eq_ignore_ascii_case("personal");
            let found = if personal {
                None
            } else {
                Some(find_workspace(cfg, q).await?)
            };
            let label = found
                .as_ref()
                .map_or("personal".to_string(), |(_, n)| n.clone());
            if global {
                cfg.workspace = found.as_ref().map(|(id, _)| id.clone());
                cfg.workspace_name = found.map(|(_, n)| n);
                save_config(cfg)?;
                println!("New pokkis go to {label} by default ({}); a {PROJECT_FILE} in a folder overrides it there.", get_config_path());
            } else {
                let value = match &found {
                    Some((id, n)) => (id.as_str(), Some(n.as_str())),
                    None => ("personal", None),
                };
                let path = write_project_workspace(&cwd, Some(value))?;
                println!(
                    "Pokkis made in {} and below go to {label} ({})",
                    cwd.display(),
                    path.display()
                );
            }
        }
        Some("unset") => {
            if global {
                cfg.workspace = None;
                cfg.workspace_name = None;
                save_config(cfg)?;
                println!("No default workspace; new pokkis are personal unless a {PROJECT_FILE} says otherwise.");
            } else {
                write_project_workspace(&cwd, None)?;
                println!("This folder no longer names a workspace; it follows the folder above or the global default.");
            }
        }
        Some(other) => {
            return Err(CliError::new(format!(
                "Unknown workspace subcommand: {other} (show, list, use, unset)"
            )))
        }
    }
    Ok(())
}

async fn list(cfg: &mut Config, args: &[String]) -> Result<()> {
    let flags = parse_flags(args).flags;
    // The workspace in use here (or --workspace) unless --all; with nothing configured, everything as before.
    if has(&flags, "all") && has(&flags, "workspace") {
        return Err(CliError::new("Use --all or --workspace, not both."));
    }
    let scope = if has(&flags, "all") {
        None
    } else {
        let w = resolve_workspace(
            cfg,
            str_flag(&flags, "workspace"),
            &std::env::current_dir()?,
        )?;
        if w.source == WorkspaceSource::Unset {
            None
        } else {
            Some((workspace_id(cfg, &w).await?, w))
        }
    };
    let path = match &scope {
        None => "/me/pokkis".to_string(),
        Some((None, _)) => "/me/pokkis?workspace=personal".to_string(),
        Some((Some(id), _)) => format!("/me/pokkis?workspace={id}"),
    };
    let res = account_get(cfg, &path).await?;
    if has(&flags, "json") {
        emit(&flags, &res.data, "");
        return Ok(());
    }
    let items: &[Value] = res.data["pokkis"].as_array().map_or(&[], |a| a.as_slice());
    if let Some((_, w)) = scope.as_ref().filter(|_| items.is_empty()) {
        println!(
            "No pokkis in {}. `pokki list --all` shows every workspace.",
            w.label()
        );
        return Ok(());
    }
    if let Some((_, w)) = scope
        .as_ref()
        .filter(|(_, w)| w.source != WorkspaceSource::Flag)
    {
        eprintln!(
            "workspace: {} (from {}); --all lists every workspace",
            w.label(),
            w.source_text()
        );
    }
    let now = now_ms();
    if ui::styled() {
        println!("{}", ui::list_screen(items, &res.data["usage"], now));
    } else if items.is_empty() {
        println!(
            "No active Pokkis yet. Create one with \u{60}pokki create doc --title \"Spec\"\u{60}."
        );
    } else {
        for item in items {
            let ttl = if js::truthy(&item["expiresAt"]) {
                match ui::expiry_text(js::f(&item["expiresAt"]), now).as_str() {
                    "expired" => " · expired".to_string(),
                    left => format!(" · expires in {left}"),
                }
            } else {
                String::new()
            };
            println!(
                "{} [{}] {}{ttl}",
                js::string(&item["id"]),
                js::string(&item["type"]),
                js::string(&item["title"])
            );
        }
    }
    if cfg.is_guest() {
        ui::guest_note(ui::CLAIM_HINT);
    }
    Ok(())
}

async fn live_secret(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    // The value comes from stdin so it never lands in shell history or the process list.
    let id = positional_id(rest)?;
    let dataset = rest.get(1).filter(|d| !d.is_empty());
    let flags = parse_flags(rest.get(2..).unwrap_or(&[])).flags;
    let (Some(dataset), Some(sub @ ("set" | "remove"))) = (dataset, subcmd) else {
        return Err(CliError::new("Usage: echo \"$TOKEN\" | pokki live-secret set <id> <datasetId> [--header Authorization]\n       pokki live-secret remove <id> <datasetId>"));
    };
    let url = format!(
        "{}/api/v1/artifacts/{id}/live/{}/secret",
        cfg.url,
        encode(dataset)
    );
    let h = json_auth(cfg)?;
    if sub == "remove" {
        api_json(client().delete(url).headers(h)).await?;
        println!("Live data secret removed.");
        return Ok(());
    }
    let value = js::trim(&read_stdin().await?).to_string();
    if value.is_empty() {
        return Err(CliError::new("Pipe the secret value on stdin."));
    }
    let header = str_flag(&flags, "header").unwrap_or("Authorization");
    let res = api_json(
        client()
            .put(url)
            .headers(h)
            .body(body(&json!({ "header": header, "value": value }))),
    )
    .await?;
    println!(
        "Live data secret stored (sent as {}). It is never shown again.",
        js::string(&res.data["header"])
    );
    Ok(())
}

async fn webhook(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let id = positional_id(rest)?;
    let flags = parse_flags(&rest[1..]).flags;
    let base = format!("{}/api/v1/artifacts/{id}/webhook", cfg.url);
    let h = json_auth(cfg)?;
    match subcmd {
        Some("set") => {
            let url = str_flag(&flags, "url")
                .filter(|u| !u.is_empty())
                .ok_or("Usage: pokki webhook set <id> --url <https-url>")?;
            let res = api_json(
                client()
                    .put(base)
                    .headers(h)
                    .body(body(&json!({ "url": url }))),
            )
            .await?;
            println!("Webhook: {}", js::string(&res.data["url"]));
            println!(
                "Signing secret (shown once): {}",
                js::string(&res.data["secret"])
            );
            println!("Verify X-Pokki-Signature \"t=<unix>,v1=<base64>\" = HMAC-SHA256(secret, \"<t>.<raw body>\").");
        }
        Some("remove") => {
            api_json(client().delete(base).headers(h)).await?;
            println!("Webhook removed.");
        }
        Some("show") => {
            let res = api_json(client().get(base).headers(h)).await?;
            if js::truthy(&res.data["url"]) {
                println!("Webhook: {}", js::string(&res.data["url"]));
            } else {
                println!("No webhook set.");
            }
        }
        _ => {
            return Err(CliError::new(
                "Usage: pokki webhook <set|remove|show> <id> [--url <https-url>]",
            ))
        }
    }
    Ok(())
}

async fn access(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let id = subcmd.ok_or("Usage: pokki access <id> [--require-sign-in on|off] [--grant <email> --role viewer|commenter|editor] [--revoke <email>] [--editors-may-ask on|off] [--explore public|workspace|off] [--description <text>]")?;
    let flags = parse_flags(rest).flags;
    let base = format!("{}/api/v1/artifacts/{id}/access", cfg.url);
    let h = json_auth(cfg)?;
    let flag = |k: &str| str_flag(&flags, k).filter(|v| !v.is_empty());
    let on_off = |k: &str| -> Result<Option<bool>> {
        match flag(k) {
            None => Ok(None),
            Some("on") => Ok(Some(true)),
            Some("off") => Ok(Some(false)),
            Some(_) => Err(CliError::new(format!("--{k} takes on or off"))),
        }
    };
    let put_setting = |key: &str, on: bool| {
        api_json(
            client()
                .put(format!("{base}/settings"))
                .headers(h.clone())
                .body(body(&json!({ key: on }))),
        )
    };
    if let Some(gate) = flag("require-sign-in") {
        put_setting("requireSignIn", gate == "on").await?;
    }
    if let Some(on) = on_off("uploads")? {
        put_setting("viewerUploads", on).await?;
    }
    if let Some(on) = on_off("ai")? {
        put_setting("aiEnabled", on).await?;
    }
    // Explore: where the pokki is listed, and the description on its card (an empty one clears it).
    let mut listing = Map::new();
    match flag("explore") {
        None => {}
        Some("off") => drop(listing.insert("listed".into(), Value::Null)),
        Some(v @ ("public" | "workspace")) => drop(listing.insert("listed".into(), json!(v))),
        Some(_) => return Err(CliError::new("--explore takes public, workspace or off")),
    }
    if let Some(d) = str_flag(&flags, "description") {
        listing.insert("description".into(), json!(d));
    }
    if !listing.is_empty() {
        let url = format!("{}/api/v1/artifacts/{id}/listing", cfg.url);
        let r = api_json(
            client()
                .put(url)
                .headers(h.clone())
                .body(body(&Value::Object(listing))),
        )
        .await?;
        println!(
            "Explore: {}",
            r.data["listed"].as_str().unwrap_or("not listed")
        );
    }
    if let Some(grant) = flag("grant") {
        let role = flag("role").unwrap_or("viewer");
        api_json(
            client()
                .post(&base)
                .headers(h.clone())
                .body(body(&json!({ "email": grant, "role": role }))),
        )
        .await?;
    }
    if let Some(revoke) = flag("revoke") {
        confirm_destructive(cfg, id, &format!("Revoke {revoke} from"), &flags).await?;
        api_json(
            client()
                .delete(format!("{base}?email={}", encode(revoke)))
                .headers(h.clone()),
        )
        .await?;
    }
    if let Some(on) = on_off("editors-may-ask")? {
        let url = format!("{}/api/v1/artifacts/{id}/asks/settings", cfg.url);
        let r = api_json(
            client()
                .post(url)
                .headers(h.clone())
                .body(body(&json!({ "editorsMayAsk": on }))),
        )
        .await?;
        println!(
            "Editors may ask the agent: {}",
            if js::truthy(&r.data["editorsMayAsk"]) {
                "yes"
            } else {
                "no"
            }
        );
    }
    let res = api_json(client().get(&base).headers(h)).await?;
    let yn =
        |k: &str, y: &'static str, n: &'static str| if js::truthy(&res.data[k]) { y } else { n };
    println!("Sign-in required: {}", yn("requireSignIn", "yes", "no"));
    println!(
        "AI calls (pokki.use('ai'), signed-in viewers, your credits): {}",
        yn("aiEnabled", "on", "off")
    );
    println!(
        "Viewer uploads (pokki.use('assets'), signed-in viewers): {}",
        yn("viewerUploads", "on", "off")
    );
    let grants: &[Value] = res.data["grants"].as_array().map_or(&[], |a| a.as_slice());
    for g in grants {
        println!("  {}  {}", js::string(&g["email"]), js::string(&g["role"]));
    }
    if grants.is_empty() {
        println!("  (no grants)");
    }
    Ok(())
}

/// Pokkis listed on Explore: everyone's public ones, or one workspace's with --workspace.
async fn explore(cfg: &mut Config, args: &[String]) -> Result<()> {
    let p = parse_flags(args);
    let flags = p.flags;
    let mut query = Vec::new();
    let words = p.positionals.join(" ");
    if !words.is_empty() {
        query.push(format!("q={}", encode(&words)));
    }
    for key in ["by", "kind"] {
        if let Some(v) = str_flag(&flags, key).filter(|v| !v.is_empty()) {
            query.push(format!("{key}={}", encode(v)));
        }
    }
    if has(&flags, "featured") {
        query.push("featured=1".into());
    }
    if has(&flags, "popular") {
        query.push("sort=popular".into());
    }
    if let Some(w) = str_flag(&flags, "workspace").filter(|w| !w.is_empty()) {
        let id = if is_workspace_id(w) {
            w.to_string()
        } else {
            find_workspace(cfg, w).await?.0
        };
        query.push(format!("workspace={id}"));
    }
    let mut req = client().get(format!("{}/api/v1/explore?{}", cfg.url, query.join("&")));
    // The public page needs no sign-in; a workspace's does.
    if let Some(t) = &cfg.access_token {
        req = req.header("authorization", format!("Bearer {t}"));
    }
    let res = api_json(req).await?;
    if has(&flags, "json") {
        emit(&flags, &res.data, "");
        return Ok(());
    }
    let items: &[Value] = res.data["pokkis"].as_array().map_or(&[], |a| a.as_slice());
    for p in items {
        let who = match &p["authorHandle"] {
            h if js::truthy(h) => format!("@{}", js::string(h)),
            _ => js::string(&p["author"]),
        };
        let about = match &p["description"] {
            d if js::truthy(d) => format!(" — {}", js::string(d)),
            _ => String::new(),
        };
        println!(
            "{}",
            crate::flags::collapse_lines(&format!(
                "{} [{}] {}{about} · {who}{}",
                js::string(&p["id"]),
                js::string(&p["type"]),
                js::string(&p["title"]),
                match p["remixes"].as_u64() {
                    Some(n) if n > 0 => format!(" · {n} remixed"),
                    _ => String::new(),
                }
            ))
        );
    }
    if items.is_empty() {
        println!("(nothing listed)");
    } else if js::truthy(&res.data["next"]) {
        println!("(more: narrow the words or pass --by <handle>)");
    }
    Ok(())
}

/// Your own copy of a pokki listed on Explore; its write token is saved like a created one's.
async fn remix(cfg: &mut Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let id = subcmd.ok_or("Usage: pokki remix <id> [--workspace <id|name>] [--json]")?;
    let flags = parse_flags(rest).flags;
    let ws = match str_flag(&flags, "workspace").filter(|w| !w.is_empty()) {
        Some(w) if is_workspace_id(w) => Some(w.to_string()),
        Some(w) => Some(find_workspace(cfg, w).await?.0),
        None => None,
    };
    let url = format!("{}/api/v1/artifacts/{id}/remix", cfg.url);
    let d = api_json(
        client()
            .post(url)
            .headers(json_auth(cfg)?)
            .body(body(&json!({ "workspaceId": ws }))),
    )
    .await?
    .data;
    let new_id = js::string(&d["id"]);
    cfg.tokens.insert(
        new_id.clone(),
        json!({ "writeToken": js::string(&d["writeToken"]), "editSecret": js::string(&d["editSecret"]) }),
    );
    save_config(cfg)?;
    emit(
        &flags,
        &d,
        &format!("ok remixed {new_id} {}", js::string(&d["url"])),
    );
    Ok(())
}

/// Your @handle, the name on what you list on Explore: show it, or claim or change it.
async fn handle(cfg: &mut Config, subcmd: Option<&str>) -> Result<()> {
    let Some(name) = subcmd.filter(|s| !s.starts_with("--")) else {
        let res = account_get(cfg, "/auth/me").await?;
        match &res.data["user"]["handle"] {
            h if js::truthy(h) => println!("@{}", js::string(h)),
            _ => println!("No handle yet. Claim one with \u{60}pokki handle <name>\u{60}."),
        }
        return Ok(());
    };
    let url = format!("{}/api/v1/me/handle", cfg.url);
    let r = api_json(
        client()
            .put(url)
            .headers(json_auth(cfg)?)
            .body(body(&json!({ "handle": name }))),
    )
    .await?;
    println!("ok handle @{}", js::string(&r.data["handle"]));
    Ok(())
}

/// s.padEnd(n)
fn pad_end(s: &str, n: usize) -> String {
    format!("{s}{}", " ".repeat(n.saturating_sub(js::len16(s))))
}

async fn types(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let h = json_auth(cfg)?;
    let api = format!("{}/api/v1", cfg.url);
    let name = rest.first().filter(|n| !n.is_empty());
    match subcmd {
        Some("save") => {
            let flags = parse_flags(rest.get(1..).unwrap_or(&[])).flags;
            let from = str_flag(&flags, "from").filter(|f| !f.is_empty());
            let (Some(name), Some(from)) = (name, from) else {
                return Err(CliError::new(
                    "Usage: pokki types save <name> --from <pokkiId> [--description <text>]",
                ));
            };
            let src = api_json(
                client()
                    .get(format!("{api}/artifacts/{from}"))
                    .headers(h.clone()),
            )
            .await?
            .data;
            let desc = str_flag(&flags, "description").unwrap_or("");
            let mut b = Map::new();
            // JSON.stringify drops undefined fields
            if let Some(t) = src.get("type") {
                b.insert("baseType".into(), t.clone());
            }
            b.insert("description".into(), desc.into());
            if let Some(d) = src.get("data") {
                b.insert("data".into(), d.clone());
            }
            let url = format!("{api}/types/{}", encode(name));
            api_json(client().put(url).headers(h).body(body(&Value::Object(b)))).await?;
            println!(
                "Saved type \"{name}\" ({}). Create one with: pokki create --from {name}",
                js::string(&src["type"])
            );
        }
        Some("rm") => {
            let name = name.ok_or("Usage: pokki types rm <name>")?;
            api_json(
                client()
                    .delete(format!("{api}/types/{}", encode(name)))
                    .headers(h),
            )
            .await?;
            println!("Removed type \"{name}\".");
        }
        _ => {
            let res = api_json(client().get(format!("{api}/types")).headers(h)).await?;
            let types = match &res.data["types"] {
                t if js::truthy(t) => t.clone(),
                _ => json!([]),
            };
            if rest.iter().any(|r| r == "--json") || subcmd == Some("--json") {
                println!("{}", js::stringify(&types, 0));
                return Ok(());
            }
            println!("Base types: canvas doc sheet slides app dashboard review board form");
            let list: &[Value] = types.as_array().map_or(&[], |a| a.as_slice());
            for t in list {
                println!(
                    "  {} {} {}  {}",
                    pad_end(&js::string(&t["name"]), 20),
                    pad_end(&js::string(&t["baseType"]), 10),
                    if js::truthy(&t["builtin"]) {
                        "built-in"
                    } else {
                        "yours   "
                    },
                    js::string(&t["description"])
                );
            }
            if list.is_empty() {
                println!("  (no saved types yet)");
            }
        }
    }
    Ok(())
}

// --- pokki update: replace this binary with the latest release from <url>/cli ---------------------

/// The release asset for this OS and arch (std::env::consts names), as the release workflow names it.
fn target_name(os: &str, arch: &str) -> Option<String> {
    let os = match os {
        "linux" => "linux",
        "macos" => "darwin",
        "windows" => "windows",
        _ => return None,
    };
    let arch = match arch {
        "x86_64" => "x64",
        "aarch64" if os != "windows" => "arm64",
        _ => return None,
    };
    let ext = if os == "windows" { ".exe" } else { "" };
    Some(format!("pokki-{os}-{arch}{ext}"))
}

/// The hash of file in sha256sum output ("<hex>  <name>", or "<hex> *<name>" in binary mode).
fn checksum_for<'a>(sums: &'a str, file: &str) -> Option<&'a str> {
    sums.lines().find_map(|l| {
        let mut it = l.split_whitespace();
        let (hash, name) = (it.next()?, it.next()?);
        (name.strip_prefix('*').unwrap_or(name) == file).then_some(hash)
    })
}

/// shortcut: compares major.minor.patch only (a pre-release equals its release); upgrade if we ship pre-releases.
fn newer(latest: &str, current: &str) -> bool {
    let parts = |v: &str| -> Vec<u64> {
        v.split(['.', '-'])
            .take(3)
            .map(|p| p.parse().unwrap_or(0))
            .collect()
    };
    parts(latest) > parts(current)
}

fn sha256_hex(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    Sha256::digest(bytes)
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

async fn update(url: &str) -> Result<()> {
    let current = cli_version();
    let latest = api_text(client().get(format!("{url}/cli/latest"))).await?;
    let latest = js::trim(&latest).trim_start_matches('v').to_string();
    if !newer(&latest, current) {
        println!("pokki is up to date (v{current})");
        return Ok(());
    }
    let (os, arch) = (std::env::consts::OS, std::env::consts::ARCH);
    let name = target_name(os, arch)
        .ok_or_else(|| CliError::new(format!("No pokki build for {os}-{arch}")))?;
    let dir = format!("{url}/cli/v/{latest}");
    let sums = api_text(client().get(format!("{dir}/SHA256SUMS"))).await?;
    let want = checksum_for(&sums, &name)
        .ok_or_else(|| CliError::new(format!("SHA256SUMS for v{latest} has no {name}")))?
        .to_lowercase();
    let res = client().get(format!("{dir}/{name}")).send().await?;
    if !res.status().is_success() {
        return Err(CliError::new(format!(
            "Could not download {dir}/{name}: HTTP {}",
            res.status().as_u16()
        )));
    }
    let bin = res.bytes().await?;
    if sha256_hex(&bin) != want {
        return Err(CliError::new(format!(
            "Checksum mismatch for {name} v{latest}: not installed"
        )));
    }
    let exe = std::env::current_exe()?;
    let file_name = exe
        .file_name()
        .map(|f| f.to_string_lossy().into_owned())
        .unwrap_or_default();
    let tmp = exe.with_file_name(format!("{file_name}.new"));
    std::fs::write(&tmp, &bin)?;
    #[cfg(unix)]
    std::fs::set_permissions(&tmp, std::os::unix::fs::PermissionsExt::from_mode(0o755))?;
    // Windows cannot replace a running exe, but it can rename it out of the way.
    #[cfg(windows)]
    {
        let old = exe.with_file_name(format!("{file_name}.old"));
        let _ = std::fs::remove_file(&old);
        std::fs::rename(&exe, &old)?;
    }
    if let Err(e) = std::fs::rename(&tmp, &exe) {
        let _ = std::fs::remove_file(&tmp);
        return Err(e.into());
    }
    println!("Updated pokki v{current} -> v{latest}");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn target_names() {
        assert_eq!(
            target_name("linux", "x86_64").as_deref(),
            Some("pokki-linux-x64")
        );
        assert_eq!(
            target_name("linux", "aarch64").as_deref(),
            Some("pokki-linux-arm64")
        );
        assert_eq!(
            target_name("macos", "x86_64").as_deref(),
            Some("pokki-darwin-x64")
        );
        assert_eq!(
            target_name("macos", "aarch64").as_deref(),
            Some("pokki-darwin-arm64")
        );
        assert_eq!(
            target_name("windows", "x86_64").as_deref(),
            Some("pokki-windows-x64.exe")
        );
        assert_eq!(target_name("windows", "aarch64"), None);
        assert_eq!(target_name("freebsd", "x86_64"), None);
    }

    #[test]
    fn checksum_lines() {
        let sums =
            "aa11  pokki-linux-x64\nbb22 *pokki-windows-x64.exe\r\ncc33  pokki-linux-x64.sig\n";
        assert_eq!(checksum_for(sums, "pokki-linux-x64"), Some("aa11"));
        assert_eq!(checksum_for(sums, "pokki-windows-x64.exe"), Some("bb22"));
        assert_eq!(checksum_for(sums, "pokki-darwin-arm64"), None);
        assert_eq!(
            sha256_hex(b"abc"),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"
        );
    }

    #[test]
    fn versions() {
        assert!(newer("0.10.0", "0.2.0"));
        assert!(newer("1.0.0", "0.9.9"));
        assert!(!newer("0.2.0", "0.2.0"));
        assert!(!newer("0.1.9", "0.2.0"));
    }

    #[test]
    fn encodes_like_encode_uri_component() {
        assert_eq!(encode("a b/é!*'()~"), "a%20b%2F%C3%A9!*'()~");
    }
}

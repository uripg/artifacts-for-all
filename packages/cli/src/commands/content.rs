//! Reading and writing pokki content: create, get, search, changes, push, edit, set, patch, upload,
//! comments, reply, say, db, form (ports of the matching branches of main() in cli.ts).

use reqwest::multipart::{Form, Part};
use serde_json::{json, Map, Value};

use crate::commands::account::start_guest;
use crate::commands::account::workspace_id;
use crate::config::{get_config_path, home, resolve_workspace, save_config, WorkspaceSource};
use crate::flags::{
    base_version, comment_line, emit, format_bytes, guess_mime_type, has, node_fs_error, num_flag,
    ok_line, parse_flags, parse_ops, read_file, read_out, read_stdin, str_flag, Flags,
};
use crate::http::{
    account_get, api_json, api_text, auth_write_headers, bearer, client, require_auth_token,
};
use crate::shared::{address::parse_address, design::parse_tokens_css, types};
use crate::{js, ui, CliError, Ctx, Result};

/// A JS template literal of a field: "undefined" when it is missing.
fn tpl(v: Option<&Value>) -> String {
    v.map_or("undefined".into(), js::string)
}

/// encodeURIComponent (form: URLSearchParams, where a space is "+" and fewer marks stay).
fn enc(s: &str, form: bool) -> String {
    let mut out = String::new();
    for b in s.bytes() {
        let keep =
            b.is_ascii_alphanumeric() || b"-_.*".contains(&b) || (!form && b"!~'()".contains(&b));
        match b {
            _ if keep => out.push(b as char),
            b' ' if form => out.push('+'),
            _ => out.push_str(&format!("%{b:02X}")),
        }
    }
    out
}

fn query(pairs: &[(&str, &str)]) -> String {
    pairs
        .iter()
        .map(|(k, v)| format!("{}={}", enc(k, true), enc(v, true)))
        .collect::<Vec<_>>()
        .join("&")
}

/// An object with the given fields, leaving out the None ones (JSON.stringify drops undefined).
fn obj(fields: Vec<(&str, Option<Value>)>) -> Value {
    Value::Object(
        fields
            .into_iter()
            .filter_map(|(k, v)| v.map(|v| (k.to_string(), v)))
            .collect::<Map<_, _>>(),
    )
}

fn s(v: Option<&str>) -> Option<Value> {
    v.map(|v| Value::String(v.into()))
}

fn now_ms() -> f64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_or(0.0, |d| d.as_millis() as f64)
}

fn base36(mut n: u128) -> String {
    let mut d = Vec::new();
    loop {
        d.push(char::from_digit((n % 36) as u32, 36).unwrap_or('0'));
        n /= 36;
        if n == 0 {
            break;
        }
    }
    d.iter().rev().collect()
}

/// JSON.parse with the text of a file.
fn parse_json(raw: &str) -> Result<Value> {
    serde_json::from_str(raw).map_err(|e| CliError::new(e.to_string()))
}

/// cfg.user?.name || fallback
fn author(ctx: &Ctx, fallback: &str) -> String {
    ctx.cfg.user_str("name").unwrap_or(fallback).to_string()
}

pub async fn run(
    ctx: &mut Ctx,
    cmd: &str,
    subcmd: Option<&str>,
    rest: &[String],
) -> Result<Option<()>> {
    let url = ctx.cfg.url.clone();
    // Commands that also take their first flag in the subcmd slot.
    let with_sub = || -> Vec<String> {
        match subcmd {
            Some(sc) if sc.starts_with("--") => std::iter::once(sc.to_string())
                .chain(rest.iter().cloned())
                .collect(),
            _ => rest.to_vec(),
        }
    };
    match cmd {
        "create" => create(ctx, subcmd, &parse_flags(&with_sub()).flags).await?,
        "get" => {
            let id = subcmd.ok_or_else(|| CliError::new("Missing Pokki ID"))?;
            let flags = parse_flags(rest).flags;
            let get = |q: &str| {
                client()
                    .get(format!("{url}/api/v1/artifacts/{id}{q}"))
                    .headers(bearer(&ctx.cfg))
            };
            if has(&flags, "json") {
                let res = api_json(get("")).await?;
                println!(
                    "{}",
                    js::stringify(&res.data, if has(&flags, "pretty") { 2 } else { 0 })
                );
            } else if has(&flags, "card") || has(&flags, "outline") {
                let fmt = if has(&flags, "card") {
                    "card"
                } else {
                    "outline"
                };
                let mut pairs = vec![("format", fmt)];
                for k in ["depth", "page", "filter"] {
                    if let Some(v) = str_flag(&flags, k) {
                        pairs.push((k, v));
                    }
                }
                let text = api_text(get(&format!("?{}", query(&pairs)))).await?;
                read_out(
                    &text,
                    &flags,
                    "Narrow it: --filter \"type=doc\", --depth 1, or --page N.",
                )?;
            } else {
                let mut q = String::new();
                for k in ["files", "path", "since"] {
                    if let Some(v) = str_flag(&flags, k) {
                        let v = match v.strip_prefix('v') {
                            Some(r) if r.starts_with(|c: char| c.is_ascii_digit()) => r,
                            _ => v,
                        };
                        q.push_str(&format!("&{k}={}", enc(v, false)));
                    }
                }
                let text = api_text(get(&format!("?format=md{q}"))).await?;
                read_out(&text, &flags, &format!("Read one part with pokki get {id} --path <address> (the {{#…}} after each heading), or pokki get {id} --outline."))?;
            }
        }
        "search" => {
            let p = parse_flags(rest);
            let args: Vec<String> = subcmd
                .map(str::to_string)
                .into_iter()
                .chain(p.positionals)
                .filter(|a| !a.is_empty())
                .collect();
            if args.is_empty() || args.len() > 2 {
                return Err("Usage: pokki search [root] \"<words>\"".into());
            }
            let mut pairs = vec![("q".to_string(), args[args.len() - 1].clone())];
            if args.len() == 2 {
                let ids = parse_address(&args[0])?.ids;
                let last = ids.last().unwrap_or(&args[0]).clone();
                pairs.push((
                    "root".into(),
                    crate::http::resolve_pokki_id(&mut ctx.cfg, &last).await?,
                ));
            }
            if let Some(l) = str_flag(&p.flags, "limit").filter(|l| !l.is_empty()) {
                pairs.push(("limit".into(), l.into()));
            }
            let pairs: Vec<(&str, &str)> = pairs
                .iter()
                .map(|(k, v)| (k.as_str(), v.as_str()))
                .collect();
            let req = client()
                .get(format!("{url}/api/v1/search?{}", query(&pairs)))
                .headers(bearer(&ctx.cfg));
            read_out(
                &api_text(req).await?,
                &p.flags,
                "Use fewer, more specific words, or pass a root.",
            )?;
        }
        "changes" => {
            let root = subcmd.ok_or_else(|| {
                CliError::new("Usage: pokki changes <root> [--since <cursor>] [--limit N]")
            })?;
            let flags = parse_flags(rest).flags;
            let mut pairs = vec![("root", root)];
            for k in ["since", "limit"] {
                if let Some(v) = str_flag(&flags, k) {
                    pairs.push((k, v));
                }
            }
            let req = client()
                .get(format!("{url}/api/v1/changes?{}", query(&pairs)))
                .headers(bearer(&ctx.cfg));
            read_out(
                &api_text(req).await?,
                &flags,
                "Page with --since <cursor> and a smaller --limit.",
            )?;
        }
        "push" => {
            let id = subcmd.ok_or_else(|| CliError::new("Missing Pokki ID"))?;
            let flags = parse_flags(rest).flags;
            let file = str_flag(&flags, "file").filter(|f| !f.is_empty());
            let summary = str_flag(&flags, "summary");
            if file.is_none() && summary.is_none_or(str::is_empty) {
                return Err(
                    "Missing --file <path> (or --summary \"one line\" to set only the summary)"
                        .into(),
                );
            }
            let headers = auth_write_headers(&ctx.cfg, id, &flags, true)?;
            let data = match file {
                Some(f) => {
                    let raw = read_file(f)?;
                    Some(if f.ends_with(".md") {
                        json!({ "markdown": raw })
                    } else {
                        parse_json(&raw)?
                    })
                }
                None => None,
            };
            let body = obj(vec![
                ("title", s(str_flag(&flags, "title"))),
                ("data", data),
                ("summary", s(summary)),
                (
                    "message",
                    s(Some(
                        str_flag(&flags, "message")
                            .filter(|m| !m.is_empty())
                            .unwrap_or("CLI push"),
                    )),
                ),
                ("author", s(Some("pokki-cli"))),
                ("baseVersion", base_version(&flags)?.map(Value::from)),
            ]);
            let req = client()
                .patch(format!("{url}/api/v1/artifacts/{id}"))
                .headers(headers)
                .body(js::stringify(&body, 0));
            let res = api_json(req).await?;
            emit(&flags, &res.data, &ok_line(id, &res.data, ""));
        }
        "edit" | "set" => {
            let p = parse_flags(rest);
            let flags = &p.flags;
            let ops = if cmd == "set" {
                let (Some(_), Some(pointer), Some(raw)) =
                    (subcmd, p.positionals.first(), p.positionals.get(1))
                else {
                    return Err("Usage: pokki set <id> <pointer> <value> [--base <version>]  (value is JSON, else a string)".into());
                };
                // not JSON: a plain string
                let value =
                    serde_json::from_str(raw).unwrap_or_else(|_| Value::String(raw.clone()));
                vec![json!({ "op": "set", "pointer": pointer, "value": value })]
            } else {
                let src = str_flag(flags, "ops").filter(|s| !s.is_empty());
                let (Some(_), Some(src)) = (subcmd, src) else {
                    return Err(
                        "Usage: pokki edit <id> --ops <file.json|file.jsonl|-> [--base <version>]"
                            .into(),
                    );
                };
                let text = if src == "-" {
                    read_stdin().await?
                } else {
                    read_file(src)?
                };
                parse_ops(&text)?
            };
            let id = subcmd.unwrap_or_default();
            let headers = auth_write_headers(&ctx.cfg, id, flags, true)?;
            let body = obj(vec![
                ("ops", Some(Value::Array(ops))),
                ("base", base_version(flags)?.map(Value::from)),
                ("author", s(Some(&author(ctx, "pokki-cli")))),
            ]);
            let req = client()
                .post(format!("{url}/api/v1/artifacts/{id}/ops"))
                .headers(headers)
                .body(js::stringify(&body, 0));
            let res = match api_json(req).await {
                // One line: the conflict, not its diff (see it with pokki get <id>).
                Err(e) if e.keep_lines => {
                    return Err(CliError::new(
                        e.message.split('\n').next().unwrap_or_default(),
                    ))
                }
                r => r?,
            };
            emit(flags, &res.data, &ok_line(id, &res.data, ""));
        }
        "patch" => patch(ctx, subcmd, &parse_flags(rest).flags).await?,
        "upload" => upload(ctx, subcmd, rest).await?,
        "comments" => {
            let flags = parse_flags(&with_sub()).flags;
            let q = if has(&flags, "unresolved") {
                "?unresolved=1"
            } else {
                ""
            };
            if has(&flags, "all") {
                // Every pokki you own, newest first; skips pokkis without comments.
                let token = require_auth_token(&ctx.cfg)?;
                let list = account_get(&mut ctx.cfg, "/me/pokkis").await?;
                let mut out = Vec::new();
                for p in list.data["pokkis"].as_array().cloned().unwrap_or_default() {
                    let pid = js::string(&p["id"]);
                    let req = client()
                        .get(format!("{url}/api/v1/artifacts/{pid}/comments{q}"))
                        .header("authorization", format!("Bearer {token}"));
                    let res = api_json(req).await?;
                    let comments = res.data["comments"].as_array().cloned().unwrap_or_default();
                    if !comments.is_empty() {
                        out.push(obj(vec![
                            ("id", p.get("id").cloned()),
                            ("title", p.get("title").cloned()),
                            ("type", p.get("type").cloned()),
                            ("url", p.get("url").cloned()),
                            ("comments", Some(Value::Array(comments))),
                        ]));
                    }
                }
                if has(&flags, "json") {
                    emit(&flags, &json!({ "pokkis": out }), "");
                    return Ok(Some(()));
                }
                for p in &out {
                    for c in p["comments"].as_array().into_iter().flatten() {
                        println!(
                            "{} {}",
                            js::slice16(&js::string(&p["id"]), 0, 8),
                            comment_line(c)
                        );
                    }
                }
                if out.is_empty() {
                    println!("no comments");
                }
                return Ok(Some(()));
            }
            let id = subcmd.filter(|i| !i.starts_with("--")).ok_or_else(|| {
                CliError::new("Usage: pokki comments <id> [--unresolved] | pokki comments --all [--unresolved]")
            })?;
            let res =
                api_json(client().get(format!("{url}/api/v1/artifacts/{id}/comments{q}"))).await?;
            if has(&flags, "json") {
                emit(&flags, &res.data, "");
                return Ok(Some(()));
            }
            let comments = res.data["comments"].as_array().cloned().unwrap_or_default();
            for c in &comments {
                println!("{}", comment_line(c));
            }
            if comments.is_empty() {
                println!("no comments");
            }
        }
        "reply" => reply(ctx, subcmd, rest).await?,
        "say" => {
            let p = parse_flags(rest);
            let thread =
                str_flag(&p.flags, "thread").map(|t| t.strip_prefix('#').unwrap_or(t).to_string());
            let body =
                str_flag(&p.flags, "body").map_or_else(|| p.positionals.join(" "), str::to_string);
            let (Some(id), Some(thread)) = (subcmd, thread.filter(|t| !t.is_empty())) else {
                return Err("Usage: pokki say <id> --thread <a7> \"<text>\"".into());
            };
            if js::trim(&body).is_empty() {
                return Err("Usage: pokki say <id> --thread <a7> \"<text>\"".into());
            }
            let req = client()
                .post(format!(
                    "{url}/api/v1/artifacts/{id}/asks/{}/replies",
                    enc(&thread, false)
                ))
                .headers(auth_write_headers(&ctx.cfg, id, &p.flags, true)?)
                .body(js::stringify(&json!({ "body": body }), 0));
            let res = api_json(req).await?;
            if ui::styled() && !has(&p.flags, "json") {
                println!("{}", ui::replied_line(&thread));
            } else {
                emit(&p.flags, &res.data, &format!("ok said #{thread}"));
            }
        }
        "db" => db(ctx, subcmd, rest).await?,
        "form" => {
            if subcmd != Some("responses") {
                return Err(
                    format!("Unknown form subcommand: {}", subcmd.unwrap_or("undefined")).into(),
                );
            }
            let p = parse_flags(rest);
            let id = p
                .positionals
                .first()
                .ok_or_else(|| CliError::new("Usage: pokki form responses <id>"))?;
            let res = api_json(client().get(format!("{url}/api/v1/artifacts/{id}/form/responses")))
                .await?;
            if has(&p.flags, "json") {
                emit(&p.flags, &res.data, "");
                return Ok(Some(()));
            }
            let responses = res.data["responses"]
                .as_array()
                .cloned()
                .unwrap_or_default();
            println!("{} responses", responses.len());
            for r in &responses {
                let answers = r
                    .get("answers")
                    .map_or("undefined".into(), |a| js::stringify(a, 0));
                println!("{}: {answers}", tpl(r.get("respondent")));
            }
        }
        _ => return Ok(None),
    }
    Ok(Some(()))
}

async fn create(ctx: &mut Ctx, subcmd: Option<&str>, flags: &Flags) -> Result<()> {
    let url = ctx.cfg.url.clone();
    // No token at all: create as an unclaimed guest (start_guest prints its own notice).
    let (token, new_guest) = match ctx.cfg.access_token.clone() {
        Some(t) => (t, false),
        None => (start_guest(&mut ctx.cfg).await?, true),
    };
    let (kind, data, default_title) = match str_flag(flags, "from").filter(|f| !f.is_empty()) {
        Some(from) => {
            let req = client()
                .get(format!("{url}/api/v1/types/{}", enc(from, false)))
                .header("authorization", format!("Bearer {token}"));
            let tpl_data = api_json(req).await?.data;
            let kind = types::parse_artifact_type(tpl_data.get("baseType"))?;
            let title = match &tpl_data["title"] {
                t if js::truthy(t) => js::string(t),
                _ => from.to_string(),
            };
            (kind, tpl_data.get("data").cloned(), title)
        }
        None => {
            let kind =
                types::parse_artifact_type(subcmd.map(|s| Value::String(s.into())).as_ref())?;
            let mut data = match str_flag(flags, "file").filter(|f| !f.is_empty()) {
                Some(f) => {
                    let raw = read_file(f)?;
                    Some(if kind == "doc" && f.ends_with(".md") {
                        json!({ "markdown": raw })
                    } else {
                        parse_json(&raw)?
                    })
                }
                None => None,
            };
            if let Some(tokens) = str_flag(flags, "tokens").filter(|t| !t.is_empty()) {
                if kind != "design-system" {
                    return Err("--tokens is for pokki create design-system".into());
                }
                let mut merged = match data {
                    Some(Value::Object(o)) => o,
                    _ => Map::new(),
                };
                if let Value::Object(t) =
                    serde_json::to_value(parse_tokens_css(&read_file(tokens)?))?
                {
                    merged.extend(t);
                }
                data = Some(serde_json::to_value(types::parse_design_system(
                    &Value::Object(merged),
                )?)?);
            }
            let title = format!("Untitled {kind}");
            (kind, data, title)
        }
    };
    let title = str_flag(flags, "title")
        .filter(|t| !t.is_empty())
        .map_or(default_title, str::to_string);
    // --workspace, POKKI_WORKSPACE, the nearest .pokki.json, then the global default; none is personal.
    let ws = resolve_workspace(
        &ctx.cfg,
        str_flag(flags, "workspace"),
        &std::env::current_dir()?,
    )?;
    let ws_id = workspace_id(&mut ctx.cfg, &ws).await?;
    if ws.id.is_some() && ws.source != WorkspaceSource::Flag {
        eprintln!("workspace: {} (from {})", ws.label(), ws.source_text());
    }
    let body = obj(vec![
        ("type", s(Some(&kind))),
        ("title", s(Some(&title))),
        ("data", data),
        ("summary", s(str_flag(flags, "summary"))),
        ("workspaceId", s(ws_id.as_deref())),
        ("author", s(Some(&author(ctx, "pokki-cli")))),
    ]);
    let req = client()
        .post(format!("{url}/api/v1/artifacts"))
        .header("content-type", "application/json")
        .header("authorization", format!("Bearer {token}"))
        .body(js::stringify(&body, 0));
    let d = api_json(req).await?.data;
    let id = tpl(d.get("id"));
    ctx.cfg.tokens.insert(
        id.clone(),
        json!({ "writeToken": tpl(d.get("writeToken")), "editSecret": tpl(d.get("editSecret")) }),
    );
    save_config(&ctx.cfg)?;
    if let Some(ds) = str_flag(flags, "design").filter(|d| !d.is_empty()) {
        link_design(ctx, &id, ds, flags).await?;
    }
    // The view URL holds the id; the edit link is the same URL plus #edit=<secret>.
    let expires_in = match &d["expiresAt"] {
        e if js::truthy(e) => ui::expiry_text(
            e.as_f64().unwrap_or_else(|| js::number(&js::string(e))),
            now_ms(),
        ),
        _ => String::new(),
    };
    if ui::styled() && !has(flags, "json") {
        let version = match &d["version"] {
            Value::Null => 1.0,
            v => v.as_f64().unwrap_or_else(|| js::number(&js::string(v))),
        };
        println!(
            "{}",
            ui::created_screen(&ui::Created {
                kind: &kind,
                title: &title,
                version,
                url: &tpl(d.get("url")),
                saved_to: &ui::tilde(&get_config_path(), &home()),
                expires_in: &expires_in,
                plan: "",
                guest: ctx.cfg.is_guest(),
            })
        );
    } else {
        let tail = if expires_in.is_empty() {
            String::new()
        } else {
            format!(" · {expires_in}")
        };
        emit(
            flags,
            &d,
            &format!(
                "created {}#edit={}{tail}",
                tpl(d.get("url")),
                tpl(d.get("editSecret"))
            ),
        );
    }
    if ctx.cfg.is_guest() && !new_guest {
        ui::guest_note(ui::CLAIM_HINT);
    }
    Ok(())
}

/// linkDesign in cli.ts (create --design).
async fn link_design(ctx: &Ctx, id: &str, ds: &str, flags: &Flags) -> Result<()> {
    let url = &ctx.cfg.url;
    let pin = match str_flag(flags, "pin") {
        None => None,
        Some(p) => {
            let n = js::number(p.strip_prefix('v').unwrap_or(p));
            if n.fract() != 0.0 || !n.is_finite() || n < 1.0 {
                return Err("--pin takes a version number, e.g. --pin 3".into());
            }
            // The server stores any pin, so check that version still serves tokens (a sign-in-only system 404s both ways).
            let css = |q: String| async move {
                client()
                    .get(format!("{url}/ds/{}/tokens.css{q}", enc(ds, false)))
                    .send()
                    .await
                    .map_or(0, |r| r.status().as_u16())
            };
            let (pinned, latest) =
                tokio::join!(css(format!("?v={}", js::num(n))), css(String::new()));
            if pinned == 404 && latest == 200 {
                return Err(format!("{ds} has no version {} (deleted, or not made yet): pin a version it has, or drop --pin to follow the latest", js::num(n)).into());
            }
            Some(n)
        }
    };
    let body = obj(vec![("dsId", s(Some(ds))), ("pin", pin.map(Value::from))]);
    let req = client()
        .put(format!("{url}/api/v1/artifacts/{id}/design"))
        .headers(auth_write_headers(&ctx.cfg, id, flags, true)?)
        .body(js::stringify(&body, 0));
    api_json(req).await?;
    if !has(flags, "json") {
        let how = pin
            .filter(|p| *p != 0.0)
            .map_or("(latest)".into(), |p| format!("pinned at v{}", js::num(p)));
        println!("{id} wears {ds} {how}");
    }
    Ok(())
}

async fn patch(ctx: &mut Ctx, subcmd: Option<&str>, flags: &Flags) -> Result<()> {
    let url = ctx.cfg.url.clone();
    let find = str_flag(flags, "find");
    let range = str_flag(flags, "range");
    let mut replace = str_flag(flags, "replace").map(str::to_string);
    let truthy = |v: Option<&str>| v.is_some_and(|v| !v.is_empty());
    let (Some(id), Some(_)) = (subcmd, &replace) else {
        return Err(patch_usage());
    };
    if truthy(find) == truthy(range) {
        return Err(patch_usage());
    }
    if truthy(range) && !flags.contains_key("base") {
        return Err("--range needs --base <version>: line numbers belong to one version".into());
    }
    if truthy(range) && (has(flags, "all") || flags.contains_key("file")) {
        return Err("--range names its own file and lines: drop --all and --file".into());
    }
    // Shell pipes end with a newline that is not part of the replacement.
    if replace.as_deref() == Some("-") {
        let text = read_stdin().await?;
        let t = text
            .strip_suffix('\n')
            .map_or(text.as_str(), |t| t.strip_suffix('\r').unwrap_or(t));
        replace = Some(t.to_string());
    }
    let headers = auth_write_headers(&ctx.cfg, id, flags, true)?;
    let suggest = has(flags, "suggest");
    let body = obj(vec![
        ("find", s(find)),
        ("range", s(range)),
        ("replace", s(replace.as_deref())),
        ("all", Some(Value::Bool(has(flags, "all")))),
        ("file", s(str_flag(flags, "file"))),
        ("author", s(Some(&author(ctx, "pokki-cli")))),
        ("message", s(str_flag(flags, "message"))),
        ("baseVersion", base_version(flags)?.map(Value::from)),
        ("suggest", suggest.then_some(Value::Bool(true))),
    ]);
    let req = client()
        .post(format!("{url}/api/v1/artifacts/{id}/patch"))
        .headers(headers)
        .body(js::stringify(&body, 0));
    let d = api_json(req).await?.data;
    if suggest {
        let sid = tpl(d.get("suggestion").and_then(|x| x.get("id")));
        emit(
            flags,
            &d,
            &format!("suggested {sid} on {id}: waits for an editor to accept"),
        );
    } else {
        emit(
            flags,
            &d,
            &ok_line(id, &d, &format!("{} replaced", tpl(d.get("replacements")))),
        );
    }
    Ok(())
}

fn patch_usage() -> CliError {
    CliError::new(
        "Usage: pokki patch <id> --find <text> --replace <text> [--all] [--file <appFile>] [--message <msg>] [--suggest]\n       pokki patch <id> --range index.html:L12-L30 --replace <text|-> --base <version>\nUse --find=<text> when the text starts with \"--\"; --replace - reads the text from stdin.",
    )
}

async fn upload(ctx: &mut Ctx, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let url = ctx.cfg.url.clone();
    let p = parse_flags(rest);
    let flags = &p.flags;
    let (Some(id), Some(path)) = (subcmd, p.positionals.first().filter(|f| !f.is_empty())) else {
        return Err("Usage: pokki upload <id> <filePath>".into());
    };
    let headers = auth_write_headers(&ctx.cfg, id, flags, false)?;
    let bytes = std::fs::read(path).map_err(|e| node_fs_error(&e, path))?;
    let name = std::path::Path::new(path)
        .file_name()
        .map_or(String::new(), |n| n.to_string_lossy().into_owned());
    let part = Part::bytes(bytes)
        .file_name(name)
        .mime_str(guess_mime_type(path))?;
    let req = client()
        .post(format!("{url}/api/v1/artifacts/{id}/assets"))
        .headers(headers)
        .multipart(Form::new().part("file", part));
    let d = api_json(req).await?.data;
    let asset = &d["asset"];
    if has(flags, "add-node") {
        let mime = js::string(&asset["mimeType"]);
        // Audio plays in a video node.
        let video = mime.starts_with("video/") || mime.starts_with("audio/");
        let title = str_flag(flags, "title")
            .filter(|t| !t.is_empty())
            .map_or_else(|| asset["filename"].clone(), |t| Value::String(t.into()));
        let node = obj(vec![
            (
                "id",
                s(Some(&format!(
                    "{}-{}",
                    if video { "vid" } else { "img" },
                    base36(now_ms() as u128)
                ))),
            ),
            ("kind", s(Some(if video { "video" } else { "image" }))),
            ("title", Some(title)),
            ("assetId", asset.get("id").cloned()),
            ("pageId", s(str_flag(flags, "page"))),
            ("x", Some(Value::from(num_flag(flags, "x", 60.0)?))),
            ("y", Some(Value::from(num_flag(flags, "y", 60.0)?))),
            (
                "width",
                Some(Value::from(num_flag(
                    flags,
                    "width",
                    if video { 560.0 } else { 420.0 },
                )?)),
            ),
            (
                "height",
                Some(Value::from(num_flag(
                    flags,
                    "height",
                    if video { 360.0 } else { 320.0 },
                )?)),
            ),
        ]);
        let req = client()
            .post(format!("{url}/api/v1/artifacts/{id}/canvas/nodes"))
            .headers(auth_write_headers(&ctx.cfg, id, flags, true)?)
            .body(js::stringify(
                &json!({ "node": node, "author": "pokki-cli" }),
                0,
            ));
        api_json(req).await?;
    }
    let size = format_bytes(asset["sizeBytes"].as_f64().unwrap_or(f64::NAN));
    emit(
        flags,
        &d,
        &format!("uploaded {} {size}", tpl(d.get("assetUri"))),
    );
    Ok(())
}

async fn reply(ctx: &mut Ctx, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let url = ctx.cfg.url.clone();
    let p = parse_flags(rest);
    let flags = &p.flags;
    let body = str_flag(flags, "body").filter(|b| !b.is_empty());
    let resolve = has(flags, "resolve");
    // --resolve alone only resolves (the retry after a reply whose resolve failed).
    let (Some(id), Some(cid)) = (subcmd, p.positionals.first().filter(|c| !c.is_empty())) else {
        return Err(reply_usage());
    };
    if body.is_none() && !resolve {
        return Err(reply_usage());
    }
    let headers = auth_write_headers(&ctx.cfg, id, flags, true)?;
    let res = match body {
        Some(body) => {
            let author = str_flag(flags, "author")
                .filter(|a| !a.is_empty())
                .map_or_else(|| author(ctx, "Agent"), str::to_string);
            let req = client()
                .post(format!("{url}/api/v1/artifacts/{id}/comments"))
                .headers(headers.clone())
                .body(js::stringify(
                    &json!({ "author": author, "body": body, "parentId": cid }),
                    0,
                ));
            Some(api_json(req).await?.data)
        }
        None => None,
    };
    let reply_id = res
        .as_ref()
        .map(|d| tpl(d.get("comment").and_then(|c| c.get("id"))));
    if resolve {
        let req = client()
            .patch(format!("{url}/api/v1/artifacts/{id}/comments/{cid}"))
            .headers(headers)
            .body(js::stringify(&json!({ "resolved": true }), 0));
        if let Err(err) = api_json(req).await {
            let Some(rid) = &reply_id else {
                return Err(err);
            };
            return Err(format!(
                "replied {rid}, but resolving {cid} failed ({}). Resolve it with: pokki reply {} {cid} --resolve",
                err.message,
                js::slice16(id, 0, 8)
            )
            .into());
        }
    }
    let parts: Vec<String> = [
        reply_id.map(|r| format!("replied {r}")),
        resolve.then(|| format!("resolved {cid}")),
    ]
    .into_iter()
    .flatten()
    .collect();
    let data = res.unwrap_or_else(|| json!({ "resolved": cid }));
    emit(flags, &data, &format!("ok {}", parts.join(" · ")));
    Ok(())
}

fn reply_usage() -> CliError {
    CliError::new("Usage: pokki reply <id> <commentId> --body <text> [--resolve]  |  pokki reply <id> <commentId> --resolve")
}

async fn db(ctx: &mut Ctx, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let url = ctx.cfg.url.clone();
    let p = parse_flags(rest);
    let flags = &p.flags;
    let id = subcmd.ok_or_else(|| {
        CliError::new("Usage: pokki db <id> [collection] [--rules '{\"name\":{\"read\":\"anyone\",\"write\":\"own\"}}'] [--json]")
    })?;
    let headers = auth_write_headers(&ctx.cfg, id, flags, true)?;
    let json_out = has(flags, "json");
    if let Some(rules) = str_flag(flags, "rules").filter(|r| !r.is_empty()) {
        let req = client()
            .put(format!("{url}/api/v1/artifacts/{id}/db/rules"))
            .headers(headers)
            .body(rules.to_string());
        let d = api_json(req).await?.data;
        let list: Vec<String> = d["rules"]
            .as_object()
            .into_iter()
            .flatten()
            .map(|(n, x)| {
                format!(
                    "{n} read {}, write {}",
                    tpl(x.get("read")),
                    tpl(x.get("write"))
                )
            })
            .collect();
        emit(flags, &d, &format!("rules set: {}", list.join("; ")));
        return Ok(());
    }
    let Some(collection) = p.positionals.first() else {
        let d = api_json(
            client()
                .get(format!("{url}/api/v1/artifacts/{id}/db"))
                .headers(headers),
        )
        .await?
        .data;
        if json_out {
            emit(flags, &d, "");
            return Ok(());
        }
        let cols = d["collections"].as_array().cloned().unwrap_or_default();
        let lines: Vec<String> = cols
            .iter()
            .map(|c| {
                format!(
                    "{} · {} rows · read {}, write {}",
                    tpl(c.get("name")),
                    tpl(c.get("rows")),
                    tpl(c.get("read")),
                    tpl(c.get("write"))
                )
            })
            .collect();
        println!(
            "{}",
            if lines.is_empty() {
                "no collections".into()
            } else {
                lines.join("\n")
            }
        );
        return Ok(());
    };
    let req = client()
        .get(format!(
            "{url}/api/v1/artifacts/{id}/db/{}?limit=500",
            enc(collection, false)
        ))
        .headers(headers);
    let d = api_json(req).await?.data;
    if json_out {
        emit(flags, &d, "");
        return Ok(());
    }
    let rows = d["rows"].as_array().cloned().unwrap_or_default();
    // A row's data as a record: objects as they are, anything else under "value".
    let record = |x: &Value| -> Map<String, Value> {
        match &x["data"] {
            Value::Object(o) => o.clone(),
            Value::Array(a) => a
                .iter()
                .enumerate()
                .map(|(i, v)| (i.to_string(), v.clone()))
                .collect(),
            v => Map::from_iter([("value".to_string(), v.clone())]),
        }
    };
    let mut keys: Vec<String> = Vec::new();
    for x in &rows {
        for k in record(x).keys() {
            if !keys.contains(k) {
                keys.push(k.clone());
            }
        }
    }
    let cell = |v: Option<&Value>| -> String {
        let t = match v {
            None | Some(Value::Null) => String::new(),
            Some(v @ (Value::Object(_) | Value::Array(_))) => js::stringify(v, 0),
            Some(v) => js::string(v),
        };
        t.replace('|', "\\|").replace('\n', " ")
    };
    let dashes: Vec<&str> = keys.iter().map(|_| "---").collect();
    println!(
        "| id | author | {} |\n|---|---|{}|",
        keys.join(" | "),
        dashes.join("|")
    );
    for x in &rows {
        let r = record(x);
        let cells: Vec<String> = keys.iter().map(|k| cell(r.get(k))).collect();
        println!(
            "| {} | {} | {} |",
            tpl(x.get("id")),
            cell(x.get("author")),
            cells.join(" | ")
        );
    }
    if js::truthy(&d["next"]) {
        println!("(more rows; showing the first {})", rows.len());
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn encodes_like_js() {
        assert_eq!(enc("a b/é!(*)", false), "a%20b%2F%C3%A9!(*)");
        assert_eq!(
            query(&[("filter", "type=doc status=open!")]),
            "filter=type%3Ddoc+status%3Dopen%21"
        );
        assert_eq!(base36(1_765_184_100_000), "miwx1cio");
    }
}

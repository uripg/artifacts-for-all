//! The API client, the CLI error type and the auth helpers every command shares.

use std::io::{IsTerminal, Write};
use std::sync::OnceLock;

use reqwest::header::{HeaderMap, HeaderName, HeaderValue};
use reqwest::RequestBuilder;
use serde_json::Value;

use crate::config::{save_config, Config};
use crate::flags::{self, Flags};
use crate::shared::{address::resolve_prefix, address::Resolved, utils::flat_line};
use crate::{js, ui};

/// An error as the TS CLI threw it: a message, plus the HTTP status, code and body of an API error.
#[derive(Debug, Clone, Default)]
pub struct CliError {
    pub message: String,
    pub status: Option<u16>,
    pub code: Option<String>,
    /// The API error body (boxed: keeps Result small).
    pub data: Option<Box<Value>>,
    /// Print the message as is (a conflict's diff lines), not as one "Error: …" line.
    pub keep_lines: bool,
}

pub type Result<T> = std::result::Result<T, CliError>;

impl CliError {
    pub fn new(message: impl Into<String>) -> Self {
        CliError {
            message: message.into(),
            ..Default::default()
        }
    }
}

impl std::fmt::Display for CliError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.message)
    }
}

impl std::error::Error for CliError {}

impl From<String> for CliError {
    fn from(m: String) -> Self {
        CliError::new(m)
    }
}
impl From<&str> for CliError {
    fn from(m: &str) -> Self {
        CliError::new(m)
    }
}
impl From<std::io::Error> for CliError {
    fn from(e: std::io::Error) -> Self {
        CliError::new(e.to_string())
    }
}
impl From<serde_json::Error> for CliError {
    fn from(e: serde_json::Error) -> Self {
        CliError::new(e.to_string())
    }
}
impl From<reqwest::Error> for CliError {
    // What Node's fetch says for any network failure.
    fn from(_: reqwest::Error) -> Self {
        CliError::new("fetch failed")
    }
}

/// One shared client that sends the headers Node's fetch sent.
pub fn client() -> &'static reqwest::Client {
    static C: OnceLock<reqwest::Client> = OnceLock::new();
    C.get_or_init(|| {
        let mut h = HeaderMap::new();
        h.insert("accept", HeaderValue::from_static("*/*"));
        h.insert("accept-language", HeaderValue::from_static("*"));
        h.insert("sec-fetch-mode", HeaderValue::from_static("cors"));
        reqwest::Client::builder()
            .user_agent("node")
            .default_headers(h)
            .build()
            .expect("http client")
    })
}

/// Adds a header, refusing a value fetch would refuse too.
pub fn set_header(h: &mut HeaderMap, name: &str, value: &str) -> Result<()> {
    let n = HeaderName::from_bytes(name.as_bytes()).map_err(|_| {
        CliError::new(format!(
            "Headers.append: \"{name}\" is an invalid header name."
        ))
    })?;
    let v = HeaderValue::from_str(value).map_err(|_| {
        CliError::new(format!(
            "Headers.append: \"{value}\" is an invalid header value."
        ))
    })?;
    h.insert(n, v);
    Ok(())
}

/// { Authorization: Bearer … } when signed in, else no headers.
pub fn bearer(cfg: &Config) -> HeaderMap {
    let mut h = HeaderMap::new();
    if let Some(t) = &cfg.access_token {
        let _ = set_header(&mut h, "authorization", &format!("Bearer {t}"));
    }
    h
}

pub struct ApiRes {
    pub status: u16,
    /// The parsed body, or {"raw": text} when it was not JSON.
    pub data: Value,
}

pub async fn api_json(req: RequestBuilder) -> Result<ApiRes> {
    let res = req.send().await?;
    let status = res.status().as_u16();
    let ok = res.status().is_success();
    let text = res.text().await?;
    let data =
        serde_json::from_str::<Value>(&text).unwrap_or_else(|_| serde_json::json!({ "raw": text }));
    if !ok {
        let code = data.get("code").and_then(Value::as_str).map(str::to_string);
        if code.as_deref() == Some("VERSION_CONFLICT") {
            // A few lines: what changed since the caller's base, so it can re-apply without a full re-read.
            let diff: Vec<&str> = data
                .get("changedSince")
                .and_then(Value::as_str)
                .map_or(vec![], |d| d.split('\n').collect());
            let mut lines = vec![format!(
                "conflict: {}",
                data.get("error").map_or("undefined".into(), js::string)
            )];
            lines.extend(diff.iter().take(12).map(|l| l.to_string()));
            if diff.len() > 12 {
                lines.push(format!("… {} more lines", diff.len() - 12));
            }
            return Err(CliError {
                message: lines.join("\n"),
                status: Some(status),
                code,
                data: Some(Box::new(data)),
                keep_lines: true,
            });
        }
        let message = match data.get("error") {
            Some(e) if js::truthy(e) => js::string(e),
            _ => format!("HTTP {status}: {}", js::trim(&text)),
        };
        return Err(CliError {
            message,
            status: Some(status),
            code,
            data: Some(Box::new(data)),
            keep_lines: false,
        });
    }
    Ok(ApiRes { status, data })
}

pub async fn api_text(req: RequestBuilder) -> Result<String> {
    let res = req.send().await?;
    let status = res.status();
    let text = res.text().await?;
    if !status.is_success() {
        let t = js::trim(&text);
        return Err(CliError::new(if t.is_empty() {
            format!("HTTP {}", status.as_u16())
        } else {
            t.to_string()
        }));
    }
    Ok(text)
}

pub fn require_auth_token(cfg: &Config) -> Result<String> {
    cfg.access_token.clone().ok_or_else(|| {
        CliError::new(
            "Not signed in. Run \u{60}pokki login\u{60} first to link your Pokki account.",
        )
    })
}

/// The account's own endpoints: a dead login (401, or /auth/me with no user) is removed from the file.
pub async fn account_get(cfg: &mut Config, path: &str) -> Result<ApiRes> {
    let token = require_auth_token(cfg)?;
    let req = client()
        .get(format!("{}/api/v1{path}", cfg.url))
        .header("authorization", format!("Bearer {token}"));
    let res = match api_json(req).await {
        Err(e) if e.status == Some(401) => return Err(signed_out(cfg)),
        r => r?,
    };
    if path == "/auth/me" && !js::truthy(&res.data["user"]) {
        return Err(signed_out(cfg));
    }
    Ok(res)
}

/// Forgets a dead sign-in (unless it came from POKKI_TOKEN) and returns the error to throw.
pub fn signed_out(cfg: &mut Config) -> CliError {
    if std::env::var("POKKI_TOKEN").is_ok_and(|v| !v.is_empty()) {
        return CliError::new("POKKI_TOKEN is invalid or revoked: set a fresh one, or unset it and run \u{60}pokki login\u{60}.");
    }
    cfg.access_token = None;
    cfg.user = None;
    cfg.guest = false;
    if let Err(e) = save_config(cfg) {
        return e;
    }
    CliError::new("Your sign-in is invalid or revoked, so this terminal is signed out now. Run \u{60}pokki login\u{60} again.")
}

/// Content-Type (when json_content), X-Write-Token, Authorization and X-Base-Version for a write.
pub fn auth_write_headers(
    cfg: &Config,
    id: &str,
    flags: &Flags,
    json_content: bool,
) -> Result<HeaderMap> {
    let mut h = HeaderMap::new();
    if json_content {
        set_header(&mut h, "content-type", "application/json")?;
    }
    let env_token = std::env::var("POKKI_WRITE_TOKEN")
        .ok()
        .filter(|t| !t.is_empty());
    let write_token = flags::str_flag(flags, "token")
        .filter(|t| !t.is_empty())
        .map(str::to_string)
        .or(env_token)
        .or_else(|| cfg.write_token(id).map(str::to_string));
    if let Some(t) = &write_token {
        set_header(&mut h, "x-write-token", t)?;
    }
    if let Some(t) = &cfg.access_token {
        set_header(&mut h, "authorization", &format!("Bearer {t}"))?;
    }
    if let Some(base) = flags::base_version(flags)? {
        set_header(&mut h, "x-base-version", &base.to_string())?;
    }
    if write_token.is_none() && cfg.access_token.is_none() {
        return Err(CliError::new(
            "No credentials found. Run \u{60}pokki login\u{60} or pass --token <writeToken>.",
        ));
    }
    Ok(h)
}

/// GET /api/v1/artifacts/:id: {type, title, data, …}.
pub async fn get_raw(cfg: &Config, id: &str) -> Result<Value> {
    let req = client()
        .get(format!("{}/api/v1/artifacts/{id}", cfg.url))
        .headers(bearer(cfg));
    Ok(api_json(req).await?.data)
}

/// Asks before a destructive action: --yes, or the pokki's title typed at a terminal.
pub async fn confirm_destructive(
    cfg: &Config,
    id: &str,
    action: &str,
    flags: &Flags,
) -> Result<()> {
    match ui::confirm_mode(flags, std::io::stdin().is_terminal()) {
        ui::ConfirmMode::Go => return Ok(()),
        ui::ConfirmMode::Refuse => {
            return Err(CliError::new(format!(
                "{action} {id} needs --yes (agents: ask the user first)"
            )))
        }
        ui::ConfirmMode::Ask => {}
    }
    let title = get_raw(cfg, id)
        .await
        .map_or(id.to_string(), |p| js::string(&p["title"]));
    print!("{action} \"{title}\"? Type its title to confirm: ");
    let _ = std::io::stdout().flush();
    let mut typed = String::new();
    std::io::stdin().read_line(&mut typed)?;
    if js::trim(typed.trim_end_matches(['\n', '\r'])) != js::trim(&title) {
        return Err(CliError::new("Cancelled: the title did not match"));
    }
    Ok(())
}

/// Prefixes resolve only among pokkis this machine created or the signed-in account owns;
/// the server never guesses.
pub async fn resolve_pokki_id(cfg: &mut Config, token: &str) -> Result<String> {
    let saved: Vec<String> = cfg.tokens.keys().cloned().collect();
    if let Resolved::Id(id) = resolve_prefix(token, &saved) {
        if js::len16(token) == 36 || cfg.access_token.is_none() {
            return Ok(id);
        }
    }
    let mut owned: Vec<Value> = Vec::new();
    if cfg.access_token.is_some() {
        let res = account_get(cfg, "/me/pokkis").await?;
        owned = res.data["pokkis"].as_array().cloned().unwrap_or_default();
    }
    let mut all = saved;
    all.extend(owned.iter().map(|p| js::string(&p["id"])));
    match resolve_prefix(token, &all) {
        Resolved::Id(id) => Ok(id),
        Resolved::Error { error, matches } => {
            let label = |id: &str| {
                owned
                    .iter()
                    .find(|p| p["id"].as_str() == Some(id))
                    .map(|p| {
                        format!(
                            "[{}] {}",
                            js::string(&p["type"]),
                            flat_line(&js::string(&p["title"]))
                        )
                    })
            };
            let mut lines = vec![error];
            lines.extend(matches.iter().take(8).map(|id| match label(id) {
                Some(l) => format!("{id} {l}"),
                None => id.clone(),
            }));
            Err(CliError::new(lines.join("\n  ")))
        }
    }
}

/// A 404 can mean the pokki itself is gone: then its saved tokens are dead, so drop them. A 404 can
/// also be a missing comment or node, so confirm with a read of the pokki first.
/// argv: the args after "pokki"; gone_id: the pokki id the command resolved, if any.
pub async fn forget_gone_pokki(
    cfg: &mut Config,
    gone_id: Option<&str>,
    argv: &[String],
    err: &CliError,
) {
    if err.status != Some(404) {
        return;
    }
    let saved = |a: &str| cfg.tokens.get(a).is_some_and(js::truthy);
    let id = match gone_id.filter(|g| saved(g)) {
        Some(g) => g.to_string(),
        None => match argv.iter().skip(1).find(|a| saved(a)) {
            Some(a) => a.clone(),
            None => return,
        },
    };
    let req = client()
        .get(format!("{}/api/v1/artifacts/{id}", cfg.url))
        .headers(bearer(cfg));
    let status = req.send().await.map_or(0, |r| r.status().as_u16());
    if status != 404 {
        return;
    }
    cfg.tokens.shift_remove(&id);
    if save_config(cfg).is_ok() {
        eprintln!(
            "({} no longer exists: removed its saved token)",
            js::slice16(&id, 0, 8)
        );
    }
}

pub fn try_open_browser(url: &str) {
    let (cmd, args): (&str, Vec<&str>) = if cfg!(target_os = "macos") {
        ("open", vec![url])
    } else if cfg!(windows) {
        ("cmd", vec!["/c", "start", "", url])
    } else {
        ("xdg-open", vec![url])
    };
    let mut c = std::process::Command::new(cmd);
    c.args(args)
        .stdin(std::process::Stdio::null())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null());
    #[cfg(unix)]
    std::os::unix::process::CommandExt::process_group(&mut c, 0);
    // Ignore if running headless / SSH
    let _ = c.spawn();
}

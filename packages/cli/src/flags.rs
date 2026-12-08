//! Flag parsing and the small output helpers every command shares (ports of cli.ts helpers).

use std::collections::HashMap;
use std::io::Write;

use serde_json::Value;

use crate::http::{CliError, Result};
use crate::{js, shared, ui};

/// A flag is on (\u{60}--json\u{60}) or has a value (\u{60}--title x\u{60}, \u{60}--title=x\u{60}).
#[derive(Debug, Clone, PartialEq)]
pub enum Flag {
    On,
    Val(String),
}

pub type Flags = HashMap<String, Flag>;

pub struct Parsed {
    pub positionals: Vec<String>,
    pub flags: Flags,
}

pub fn parse_flags(args: &[String]) -> Parsed {
    let mut positionals = Vec::new();
    let mut flags = Flags::new();
    let mut i = 0;
    while i < args.len() {
        let arg = &args[i];
        if let Some(key) = arg.strip_prefix("--") {
            // --key=value lets values start with "--" (CSS custom properties, for one).
            if let Some((k, v)) = key.split_once('=') {
                flags.insert(k.to_string(), Flag::Val(v.to_string()));
            } else if let Some(next) = args.get(i + 1).filter(|n| !n.starts_with("--")) {
                flags.insert(key.to_string(), Flag::Val(next.clone()));
                i += 1;
            } else {
                flags.insert(key.to_string(), Flag::On);
            }
        } else {
            positionals.push(arg.clone());
        }
        i += 1;
    }
    Parsed { positionals, flags }
}

pub fn str_flag<'a>(flags: &'a Flags, key: &str) -> Option<&'a str> {
    match flags.get(key) {
        Some(Flag::Val(v)) => Some(v),
        _ => None,
    }
}

/// \u{60}flags.key\u{60} in a JS condition: on, or a non-empty value.
pub fn has(flags: &Flags, key: &str) -> bool {
    match flags.get(key) {
        Some(Flag::On) => true,
        Some(Flag::Val(v)) => !v.is_empty(),
        None => false,
    }
}

/// \u{60}flags.key === true\u{60}: given with no value.
pub fn is_on(flags: &Flags, key: &str) -> bool {
    flags.get(key) == Some(&Flag::On)
}

pub fn num_flag(flags: &Flags, key: &str, fallback: f64) -> Result<f64> {
    let Some(v) = str_flag(flags, key) else {
        return Ok(fallback);
    };
    let n = js::number(v);
    if !n.is_finite() {
        return Err(CliError::new(format!("Flag --{key} must be a number")));
    }
    Ok(n)
}

/// --base <v>: refuse the write if the pokki moved past version v.
pub fn base_version(flags: &Flags) -> Result<Option<u64>> {
    let Some(v) = str_flag(flags, "base") else {
        return Ok(None);
    };
    let n = js::number(v.strip_prefix('v').unwrap_or(v));
    if n.fract() != 0.0 || !n.is_finite() || n < 1.0 {
        return Err(CliError::new(
            "--base must be a version number, e.g. --base 7",
        ));
    }
    Ok(Some(n as u64))
}

/// "9m", "30s", "1h" or plain seconds, in milliseconds.
pub fn parse_duration(v: &str) -> Result<f64> {
    let t = js::trim(v);
    let digits = |s: &str| !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit());
    let split = t
        .find(|c: char| !c.is_ascii_digit() && c != '.')
        .unwrap_or(t.len());
    let (n, unit) = t.split_at(split);
    let n_ok = match n.split_once('.') {
        Some((a, b)) => digits(a) && digits(b),
        None => digits(n),
    };
    let mult = match unit {
        "ms" => 1.0,
        "" | "s" => 1000.0,
        "m" => 60_000.0,
        "h" => 3_600_000.0,
        _ => f64::NAN,
    };
    if !n_ok || mult.is_nan() {
        return Err(CliError::new(format!(
            "Bad duration \"{v}\" (use e.g. 30s, 9m, 1h)"
        )));
    }
    Ok(js::number(n) * mult)
}

pub fn positional_id(args: &[String]) -> Result<String> {
    match args.first() {
        Some(id) if !id.is_empty() && !id.starts_with("--") => Ok(id.clone()),
        _ => Err(CliError::new("Missing Pokki ID")),
    }
}

/// A JSON array of ops, {"ops": [...]}, or JSONL (one op per line).
pub fn parse_ops(text: &str) -> Result<Vec<Value>> {
    match serde_json::from_str::<Value>(text) {
        Ok(Value::Array(a)) => Ok(a),
        Ok(Value::Object(mut o)) if o.get("ops").is_some_and(Value::is_array) => {
            match o.remove("ops") {
                Some(Value::Array(a)) => Ok(a),
                _ => unreachable!(),
            }
        }
        Ok(v) => Ok(vec![v]),
        Err(_) => text
            .split('\n')
            .map(js::trim)
            .filter(|l| !l.is_empty())
            .enumerate()
            .map(|(i, l)| {
                serde_json::from_str(l)
                    .map_err(|_| CliError::new(format!("ops line {} is not JSON", i + 1)))
            })
            .collect(),
    }
}

pub async fn read_stdin() -> Result<String> {
    use tokio::io::AsyncReadExt;
    let mut buf = Vec::new();
    tokio::io::stdin().read_to_end(&mut buf).await?;
    Ok(String::from_utf8_lossy(&buf).into_owned())
}

/// fs.readFile(path, 'utf8') with Node's error text.
pub fn read_file(path: &str) -> Result<String> {
    std::fs::read(path)
        .map(|b| String::from_utf8_lossy(&b).into_owned())
        .map_err(|e| node_fs_error(&e, path))
}

pub fn node_fs_error(e: &std::io::Error, path: &str) -> CliError {
    use std::io::ErrorKind::*;
    CliError::new(match e.kind() {
        NotFound => format!("ENOENT: no such file or directory, open '{path}'"),
        PermissionDenied => format!("EACCES: permission denied, open '{path}'"),
        IsADirectory => "EISDIR: illegal operation on a directory, read".to_string(),
        _ => e.to_string(),
    })
}

/// Every text read is capped at --budget tokens (default 4,000) and says what it left out.
pub fn read_out(text: &str, flags: &Flags, hint: &str) -> Result<()> {
    let budget = str_flag(flags, "budget").map_or(4000.0, js::number);
    if budget.fract() != 0.0 || !budget.is_finite() || budget < 100.0 {
        return Err(CliError::new(
            "--budget takes a whole number of tokens, 100 or more",
        ));
    }
    write_stdout(&shared::utils::apply_budget(
        text,
        budget as i64,
        &format!("{hint} Or raise --budget."),
    ));
    Ok(())
}

/// process.stdout.write: no newline added.
pub fn write_stdout(s: &str) {
    let mut out = std::io::stdout().lock();
    let _ = out.write_all(s.as_bytes());
    let _ = out.flush();
}

/// Every command answers in one line; --json prints compact JSON (--json --pretty to indent).
pub fn emit(flags: &Flags, data: &Value, line: &str) {
    if !has(flags, "json") && ui::styled() && line.starts_with("ok ") {
        println!("{}", ui::ok_screen(line));
    } else if has(flags, "json") {
        println!(
            "{}",
            js::stringify(data, if has(flags, "pretty") { 2 } else { 0 })
        );
    } else {
        println!("{line}");
    }
}

pub fn cli_version() -> &'static str {
    env!("CARGO_PKG_VERSION")
}

pub fn version_of(data: &Value) -> String {
    let v = match &data["version"] {
        Value::Null => data["artifact"].get("version").unwrap_or(&Value::Null),
        v => v,
    };
    // A null artifact version prints "vnull", as the TS did; a missing one prints nothing.
    if v.is_null()
        && data["artifact"].get("version").is_none()
        && data.get("version").is_none_or(Value::is_null)
    {
        return String::new();
    }
    format!(" v{}", js::string(v))
}

/// "ok 3f2b8a52 v8 card c1"
pub fn ok_line(id: &str, data: &Value, extra: &str) -> String {
    let sep = if extra.is_empty() { "" } else { " " };
    format!(
        "ok {}{}{sep}{extra}",
        js::slice16(id, 0, 8),
        version_of(data)
    )
}

pub fn comment_line(c: &Value) -> String {
    let mut tags = Vec::new();
    if js::truthy(&c["resolved"]) {
        tags.push("resolved".to_string());
    }
    if js::truthy(&c["parentId"]) {
        tags.push(format!("reply to {}", js::string(&c["parentId"])));
    }
    if let Some(m) = c["mentions"].as_array().filter(|m| !m.is_empty()) {
        let names: Vec<String> = m
            .iter()
            .map(|x| format!("@{}", js::string(&x["name"])))
            .collect();
        tags.push(format!("mentions {}", names.join(" ")));
    }
    let tags = if tags.is_empty() {
        String::new()
    } else {
        format!(" [{}]", tags.join(", "))
    };
    let body = collapse_lines(&js::string(&c["body"]));
    format!(
        "{} · {} ({}){tags}: {}",
        js::string(&c["id"]),
        js::string(&c["author"]),
        js::string(&c["role"]),
        js::stringify(&Value::String(body), 0)
    )
}

/// s.replace(/\s*\n\s*/g, ' '): each run of blanks that holds a line break becomes one space.
pub fn collapse_lines(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut run = String::new();
    let flush = |out: &mut String, run: &mut String| {
        out.push_str(if run.contains('\n') { " " } else { run });
        run.clear();
    };
    for c in s.chars() {
        if js::is_space(c) {
            run.push(c);
        } else {
            flush(&mut out, &mut run);
            out.push(c);
        }
    }
    flush(&mut out, &mut run);
    out
}

pub fn format_bytes(bytes: f64) -> String {
    const K: f64 = 1024.0;
    if bytes < K {
        format!("{} B", js::num(bytes))
    } else if bytes < K * K {
        format!("{} KB", js::to_fixed(bytes / K, 1))
    } else if bytes < K * K * K {
        format!("{} MB", js::to_fixed(bytes / (K * K), 1))
    } else {
        format!("{} GB", js::to_fixed(bytes / (K * K * K), 2))
    }
}

pub fn guess_mime_type(file_path: &str) -> &'static str {
    let base = file_path.rsplit('/').next().unwrap_or(file_path);
    let ext = match base.rfind('.') {
        Some(i) if i > 0 => base[i..].to_lowercase(),
        _ => String::new(),
    };
    match ext.as_str() {
        ".png" => "image/png",
        ".jpg" | ".jpeg" => "image/jpeg",
        ".gif" => "image/gif",
        ".webp" => "image/webp",
        ".svg" => "image/svg+xml",
        ".avif" => "image/avif",
        ".mp4" => "video/mp4",
        ".webm" => "video/webm",
        ".mov" => "video/quicktime",
        ".mp3" => "audio/mpeg",
        ".wav" => "audio/wav",
        ".ogg" => "audio/ogg",
        ".pdf" => "application/pdf",
        ".csv" => "text/csv",
        ".json" => "application/json",
        ".txt" => "text/plain",
        _ => "application/octet-stream",
    }
}

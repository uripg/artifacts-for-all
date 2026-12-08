//! Per-kind commands: canvas, doc, sheet, slides, app, dashboard, review, board, design, ds.

use reqwest::header::HeaderMap;
use reqwest::Method;
use serde_json::{json, Map, Value};

use crate::config::{save_config, Config};
use crate::flags::{
    base_version, emit, has, num_flag, ok_line, parse_flags, read_file, str_flag, write_stdout,
    Flags, Parsed,
};
use crate::http::{api_json, auth_write_headers, bearer, client, get_raw, require_auth_token};
use crate::shared::design::{
    check_drift, parse_tokens_css, resolve_token, tokens_css, tokens_json, tokens_tailwind,
};
use crate::shared::types::{parse_artifact_type, parse_design_system, TokenValue};
use crate::shared::utils::row_col_to_a1;
use crate::{js, CliError, Ctx, Result};

pub async fn run(
    ctx: &mut Ctx,
    cmd: &str,
    subcmd: Option<&str>,
    rest: &[String],
) -> Result<Option<()>> {
    match cmd {
        "canvas" => canvas(&mut ctx.cfg, subcmd, rest).await?,
        "doc" => doc(&ctx.cfg, subcmd, rest).await?,
        "sheet" => sheet(&ctx.cfg, subcmd, rest).await?,
        "slides" => slides(&ctx.cfg, subcmd, rest).await?,
        "app" | "dashboard" | "review" => upsert(&ctx.cfg, cmd, subcmd, rest).await?,
        "board" => board(&ctx.cfg, subcmd, rest).await?,
        "design" => design(&ctx.cfg, subcmd, rest).await?,
        "ds" => ds(&mut ctx.cfg, subcmd, rest).await?,
        _ => return Ok(None),
    }
    Ok(Some(()))
}

// --- small JS-alikes ----------------------------------------------------------------------------

/// `strFlag(flags, k) || …`: a value, and not an empty one.
fn sf<'a>(flags: &'a Flags, k: &str) -> Option<&'a str> {
    str_flag(flags, k).filter(|v| !v.is_empty())
}

/// A JS number as JSON (NaN and Infinity stringify as null).
fn n(x: f64) -> Value {
    serde_json::Number::from_f64(x).map_or(Value::Null, Value::Number)
}

fn s(v: Option<&str>) -> Option<Value> {
    v.map(|v| Value::String(v.to_string()))
}

/// An object literal: None fields are left out, as JSON.stringify drops undefined.
fn obj<const N: usize>(kv: [(&str, Option<Value>); N]) -> Value {
    Value::Object(
        kv.into_iter()
            .filter_map(|(k, v)| v.map(|v| (k.to_string(), v)))
            .collect(),
    )
}

/// `String(o.k)`: "undefined" when the field is missing.
fn us(o: &Value, k: &str) -> String {
    o.get(k).map_or("undefined".into(), js::string)
}

fn arg(positionals: &[String], i: usize) -> Option<&str> {
    positionals
        .get(i)
        .map(String::as_str)
        .filter(|v| !v.is_empty())
}

fn undef(v: Option<&str>) -> &str {
    v.unwrap_or("undefined")
}

/// Date.now().toString(36)
fn ts36() -> String {
    let mut t = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map_or(0, |d| d.as_millis() as u64);
    let mut out = Vec::new();
    while t > 0 {
        out.push(b"0123456789abcdefghijklmnopqrstuvwxyz"[(t % 36) as usize]);
        t /= 36;
    }
    out.reverse();
    String::from_utf8(out).unwrap_or_default()
}

/// path.basename (posix)
fn basename(p: &str) -> &str {
    p.trim_end_matches('/').rsplit('/').next().unwrap_or("")
}

/// path.extname (posix)
fn extname(p: &str) -> &str {
    let b = basename(p);
    match b.rfind('.') {
        Some(i) if i > 0 && b != ".." => &b[i..],
        _ => "",
    }
}

fn encode_uri_component(v: &str) -> String {
    v.bytes()
        .map(|b| {
            if b.is_ascii_alphanumeric() || b"-_.!~*'()".contains(&b) {
                (b as char).to_string()
            } else {
                format!("%{b:02X}")
            }
        })
        .collect()
}

/// JSON.parse. shortcut: only "Unexpected end of JSON input" matches V8's wording; other syntax
/// errors say what serde says. Port V8's messages if agents start relying on them.
fn json_parse(text: &str) -> Result<Value> {
    serde_json::from_str(text).map_err(|e| {
        CliError::new(if e.is_eof() {
            "Unexpected end of JSON input".to_string()
        } else {
            e.to_string()
        })
    })
}

async fn call(
    cfg: &Config,
    method: Method,
    path: &str,
    headers: HeaderMap,
    body: Option<&Value>,
) -> Result<Value> {
    let mut req = client()
        .request(method, format!("{}/api/v1/artifacts/{path}", cfg.url))
        .headers(headers);
    if let Some(b) = body {
        req = req.body(js::stringify(b, 0));
    }
    Ok(api_json(req).await?.data)
}

async fn post(cfg: &Config, path: &str, headers: HeaderMap, body: Value) -> Result<Value> {
    call(cfg, Method::POST, path, headers, Some(&body)).await
}

// --- canvas -------------------------------------------------------------------------------------

async fn canvas(cfg: &mut Config, action: Option<&str>, rest: &[String]) -> Result<()> {
    let Parsed { positionals, flags } = parse_flags(rest);
    let id = arg(&positionals, 0).ok_or("Missing Pokki ID")?.to_string();
    let headers = auth_write_headers(cfg, &id, &flags, true)?;
    let f = |k| str_flag(&flags, k);
    let num = |k, d| num_flag(&flags, k, d).map(n);
    let node_id = |prefix: &str| {
        sf(&flags, "id").map_or_else(|| format!("{prefix}-{}", ts36()), str::to_string)
    };
    let nodes = format!("{id}/canvas/nodes");

    let (path, body, extra) = match action.unwrap_or("") {
        "add-page" => {
            let pid = sf(&flags, "id").map_or_else(|| format!("page-{}", ts36()), str::to_string);
            let page = obj([
                ("id", s(Some(&pid))),
                ("title", s(Some(sf(&flags, "title").unwrap_or("Page")))),
                ("x", Some(num("x", 0.0)?)),
                ("y", Some(num("y", 0.0)?)),
                ("width", Some(num("width", 1280.0)?)),
                ("height", Some(num("height", 840.0)?)),
            ]);
            (
                format!("{id}/canvas/pages"),
                json!({ "page": page, "author": "pokki-cli" }),
                format!("page {pid}"),
            )
        }
        "add-html" => {
            let file = sf(&flags, "file").ok_or("Missing --file <htmlPath>")?;
            let html = read_file(file)?;
            let viewport = sf(&flags, "viewport").unwrap_or("desktop");
            let (w, h) = match viewport {
                "mobile" => (390.0, 844.0),
                "tablet" => (768.0, 1024.0),
                _ => (1280.0, 800.0),
            };
            let nid = node_id("html");
            let node = obj([
                ("id", s(Some(&nid))),
                ("kind", s(Some("html"))),
                (
                    "title",
                    s(Some(sf(&flags, "title").unwrap_or(basename(file)))),
                ),
                ("html", s(Some(&html))),
                ("viewport", s(Some(viewport))),
                ("pageId", s(f("page"))),
                ("x", Some(num("x", 40.0)?)),
                ("y", Some(num("y", 40.0)?)),
                ("width", Some(num("width", w)?)),
                ("height", Some(num("height", h)?)),
            ]);
            (
                nodes,
                json!({ "node": node, "author": "pokki-cli" }),
                format!("node {nid}"),
            )
        }
        "add-shape" => {
            let label = sf(&flags, "label").ok_or("Usage: pokki canvas add-shape <id> --label <text> [--shape service|database|queue|client|worker|group|note|decision] [--subtitle <text>] [--badge <text>] [--fields a,b]")?;
            let fields = f("fields").map(|v| {
                v.split(',')
                    .map(js::trim)
                    .filter(|x| !x.is_empty())
                    .map(|x| Value::String(x.to_string()))
                    .collect()
            });
            let nid = node_id("shape");
            let node = obj([
                ("id", s(Some(&nid))),
                ("kind", s(Some("shape"))),
                ("label", s(Some(label))),
                ("shape", s(Some(sf(&flags, "shape").unwrap_or("service")))),
                ("subtitle", s(f("subtitle"))),
                ("badge", s(f("badge"))),
                ("fields", fields.map(Value::Array)),
                ("pageId", s(f("page"))),
                ("x", Some(num("x", 40.0)?)),
                ("y", Some(num("y", 40.0)?)),
                ("width", Some(num("width", 220.0)?)),
                ("height", Some(num("height", 84.0)?)),
            ]);
            (
                nodes,
                json!({ "node": node, "author": "pokki-cli" }),
                format!("node {nid}"),
            )
        }
        "add-markdown" => {
            let content = match sf(&flags, "file") {
                Some(file) => read_file(file)?,
                None => f("content")
                    .ok_or("Provide --content or --file")?
                    .to_string(),
            };
            let nid = node_id("md");
            let node = obj([
                ("id", s(Some(&nid))),
                ("kind", s(Some("markdown"))),
                ("title", s(Some(sf(&flags, "title").unwrap_or("Note")))),
                ("content", s(Some(&content))),
                ("pageId", s(f("page"))),
                ("x", Some(num("x", 40.0)?)),
                ("y", Some(num("y", 40.0)?)),
                ("width", Some(num("width", 360.0)?)),
                ("height", Some(num("height", 260.0)?)),
            ]);
            (
                nodes,
                json!({ "node": node, "author": "pokki-cli" }),
                format!("node {nid}"),
            )
        }
        "add-artifact" => {
            let type_flag = sf(&flags, "type").ok_or("Missing --type <artifactType>")?;
            let sub_type = parse_artifact_type(Some(&Value::String(type_flag.into())))?;
            let title =
                sf(&flags, "title").map_or_else(|| format!("Untitled {sub_type}"), str::to_string);
            if let Some(link) = sf(&flags, "link") {
                let nid = sf(&flags, "id").map_or_else(
                    || format!("art-{}", js::slice16(link, 0, 8)),
                    str::to_string,
                );
                let node = obj([
                    ("id", s(Some(&nid))),
                    ("kind", s(Some("artifact"))),
                    ("artifactId", s(Some(link))),
                    ("artifactType", s(Some(&sub_type))),
                    ("title", s(Some(&title))),
                    ("subtitle", s(f("subtitle"))),
                    ("pageId", s(f("page"))),
                    ("x", Some(num("x", 80.0)?)),
                    ("y", Some(num("y", 100.0)?)),
                    ("width", Some(num("width", 620.0)?)),
                    ("height", Some(num("height", 420.0)?)),
                ]);
                (
                    nodes,
                    json!({ "node": node, "author": "pokki-cli" }),
                    format!("node {nid}"),
                )
            } else {
                let data = match sf(&flags, "file") {
                    Some(file) => {
                        let raw = read_file(file)?;
                        Some(if sub_type == "doc" && file.ends_with(".md") {
                            json!({ "markdown": raw })
                        } else {
                            json_parse(&raw)?
                        })
                    }
                    None => None,
                };
                let given = |k: &str| flags.contains_key(k);
                let payload = obj([
                    ("type", s(Some(&sub_type))),
                    ("title", s(Some(&title))),
                    ("subtitle", s(f("subtitle"))),
                    ("data", data),
                    ("pageId", s(f("page"))),
                    ("author", s(Some("pokki-cli"))),
                    ("nodeId", s(sf(&flags, "id"))),
                    (
                        "x",
                        if given("x") {
                            Some(num("x", 80.0)?)
                        } else {
                            None
                        },
                    ),
                    (
                        "y",
                        if given("y") {
                            Some(num("y", 100.0)?)
                        } else {
                            None
                        },
                    ),
                    (
                        "width",
                        if given("width") {
                            Some(num("width", 620.0)?)
                        } else {
                            None
                        },
                    ),
                    (
                        "height",
                        if given("height") {
                            Some(num("height", 420.0)?)
                        } else {
                            None
                        },
                    ),
                ]);
                let data =
                    post(cfg, &format!("{id}/canvas/sub-artifacts"), headers, payload).await?;
                let child = &data["child"];
                let saved = obj([
                    ("writeToken", child.get("writeToken").cloned()),
                    ("editSecret", child.get("editSecret").cloned()),
                ]);
                cfg.tokens.insert(js::string(&child["id"]), saved);
                save_config(cfg)?;
                let node = match &data["node"]["id"] {
                    Value::Null => String::new(),
                    v => js::string(v),
                };
                let line = format!(
                    "created {}#edit={} node {node}",
                    us(child, "url"),
                    us(child, "editSecret")
                );
                emit(&flags, &data, &line);
                return Ok(());
            }
        }
        "remove-node" => {
            let nid = arg(&positionals, 1)
                .ok_or("Usage: pokki canvas remove-node <canvasId> <nodeId>")?;
            let path = format!("{nodes}/{}", encode_uri_component(nid));
            let data = call(cfg, Method::DELETE, &path, headers, None).await?;
            emit(
                &flags,
                &data,
                &ok_line(&id, &data, &format!("removed {nid}")),
            );
            return Ok(());
        }
        "connect" => {
            let (Some(from), Some(to)) = (sf(&flags, "from"), sf(&flags, "to")) else {
                return Err(
                    "Usage: pokki canvas connect <id> --from <nodeId> --to <nodeId>".into(),
                );
            };
            let eid = sf(&flags, "id")
                .map_or_else(|| format!("edge-{from}-{to}-{}", ts36()), str::to_string);
            let edge = obj([
                ("id", s(Some(&eid))),
                ("source", s(Some(from))),
                ("target", s(Some(to))),
                ("label", s(f("label"))),
                ("animated", Some(Value::Bool(has(&flags, "animated")))),
                ("dashed", has(&flags, "dashed").then_some(Value::Bool(true))),
            ]);
            (
                format!("{id}/canvas/edges"),
                json!({ "edge": edge, "author": "pokki-cli" }),
                format!("edge {eid}"),
            )
        }
        _ => return Err(format!("Unknown canvas subcommand: {}", undef(action)).into()),
    };
    let data = post(cfg, &path, headers, body).await?;
    emit(&flags, &data, &ok_line(&id, &data, &extra));
    Ok(())
}

// --- doc, sheet, slides, app, dashboard, review, board ------------------------------------------

async fn doc(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    if subcmd != Some("push") {
        return Err(format!("Unknown doc subcommand: {}", undef(subcmd)).into());
    }
    let Parsed { positionals, flags } = parse_flags(rest);
    let (Some(id), Some(file)) = (arg(&positionals, 0), sf(&flags, "file")) else {
        return Err("Usage: pokki doc push <id> --file <mdPath> [--append]".into());
    };
    let headers = auth_write_headers(cfg, id, &flags, true)?;
    let markdown = read_file(file)?;
    let body = obj([
        ("markdown", s(Some(&markdown))),
        (
            "mode",
            s(Some(if has(&flags, "append") {
                "append"
            } else {
                "replace"
            })),
        ),
        ("author", s(Some("pokki-cli"))),
        ("baseVersion", base_version(&flags)?.map(Value::from)),
    ]);
    let data = post(cfg, &format!("{id}/doc/markdown"), headers, body).await?;
    emit(&flags, &data, &ok_line(id, &data, ""));
    Ok(())
}

async fn sheet(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    if subcmd != Some("set") {
        return Err(format!("Unknown sheet subcommand: {}", undef(subcmd)).into());
    }
    let Parsed { positionals, flags } = parse_flags(rest);
    let id = arg(&positionals, 0)
        .ok_or("Usage: pokki sheet set <id> --sheet <name> (--cells <json> | --csv <csvPath>)")?;
    let headers = auth_write_headers(cfg, id, &flags, true)?;
    let sheet_name = sf(&flags, "sheet").unwrap_or("Sheet 1");
    let cells = if let Some(c) = sf(&flags, "cells") {
        json_parse(c)?
    } else if let Some(csv) = sf(&flags, "csv") {
        let text = read_file(csv)?;
        let mut cells = Map::new();
        let rows = text.split('\n').map(|l| l.strip_suffix('\r').unwrap_or(l));
        for (r, line) in rows.filter(|l| !l.is_empty()).enumerate() {
            for (c, raw) in line.split(',').enumerate() {
                let t = js::trim(raw);
                if t.is_empty() {
                    continue;
                }
                let num = js::number(t);
                let v = if num.is_nan() {
                    Value::String(t.into())
                } else {
                    n(num)
                };
                cells.insert(row_col_to_a1(r as i64, c as i64)?, json!({ "v": v }));
            }
        }
        Value::Object(cells)
    } else {
        return Err("Provide --cells <json> or --csv <csvPath>".into());
    };
    let body = json!({ "sheetName": sheet_name, "cells": cells, "author": "pokki-cli" });
    let data = post(cfg, &format!("{id}/sheet/cells"), headers, body).await?;
    emit(&flags, &data, &ok_line(id, &data, ""));
    Ok(())
}

async fn slides(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let Parsed { positionals, flags } = parse_flags(rest);
    let id = arg(&positionals, 0).ok_or("Missing Pokki ID")?;
    let headers = auth_write_headers(cfg, id, &flags, true)?;
    let (data, extra) = match subcmd {
        Some("add") => {
            let file = sf(&flags, "file")
                .ok_or("Usage: pokki slides add <id> --file <slideJsonPath> [--index N]")?;
            let slide = json_parse(&read_file(file)?)?;
            let body = obj([
                ("index", str_flag(&flags, "index").map(|v| n(js::number(v)))),
                ("author", s(Some("pokki-cli"))),
                ("slide", Some(slide.clone())),
            ]);
            let data = post(cfg, &format!("{id}/slides"), headers, body).await?;
            (data, format!("slide {}", us(&slide, "id")))
        }
        Some("remove") => {
            let sid = arg(&positionals, 1).ok_or("Usage: pokki slides remove <id> <slideId>")?;
            let path = format!("{id}/slides/{}", encode_uri_component(sid));
            (
                call(cfg, Method::DELETE, &path, headers, None).await?,
                format!("removed {sid}"),
            )
        }
        _ => return Err(format!("Unknown slides subcommand: {}", undef(subcmd)).into()),
    };
    emit(&flags, &data, &ok_line(id, &data, &extra));
    Ok(())
}

/// app push-file, dashboard upsert-widget, review upsert-file: one JSON (or source) file in, one POST.
async fn upsert(cfg: &Config, cmd: &str, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let (sub, usage) = match cmd {
        "app" => (
            "push-file",
            "Usage: pokki app push-file <id> --file <path> [--remote-path <name>]",
        ),
        "dashboard" => (
            "upsert-widget",
            "Usage: pokki dashboard upsert-widget <id> --file <widgetJsonPath>",
        ),
        _ => (
            "upsert-file",
            "Usage: pokki review upsert-file <id> --file <reviewFileJsonPath>",
        ),
    };
    if subcmd != Some(sub) {
        return Err(format!("Unknown {cmd} subcommand: {}", undef(subcmd)).into());
    }
    let Parsed { positionals, flags } = parse_flags(rest);
    let (Some(id), Some(file)) = (arg(&positionals, 0), sf(&flags, "file")) else {
        return Err(usage.into());
    };
    let headers = auth_write_headers(cfg, id, &flags, true)?;
    let text = read_file(file)?;
    let (path, body) = match cmd {
        "app" => {
            let remote = sf(&flags, "remote-path").unwrap_or(basename(file));
            let language =
                sf(&flags, "lang").unwrap_or(match extname(remote).to_lowercase().as_str() {
                    ".css" => "css",
                    ".js" => "js",
                    ".json" => "json",
                    ".md" => "md",
                    _ => "html",
                });
            let f = json!({ "path": remote, "language": language, "content": text });
            ("app/files", json!({ "file": f, "author": "pokki-cli" }))
        }
        "dashboard" => (
            "dashboard/widgets",
            json!({ "widget": json_parse(&text)?, "author": "pokki-cli" }),
        ),
        _ => (
            "review/files",
            json!({ "file": json_parse(&text)?, "author": "pokki-cli" }),
        ),
    };
    let data = post(cfg, &format!("{id}/{path}"), headers, body).await?;
    emit(&flags, &data, &ok_line(id, &data, ""));
    Ok(())
}

async fn board(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let Parsed { positionals, flags } = parse_flags(rest);
    let id = arg(&positionals, 0).ok_or("Missing Pokki ID")?;
    let headers = auth_write_headers(cfg, id, &flags, true)?;
    let (path, body, extra) = match subcmd {
        Some("add-card") => {
            let title = sf(&flags, "title").ok_or("Missing --title <title>")?;
            let cid = sf(&flags, "id").map_or_else(|| format!("card-{}", ts36()), str::to_string);
            let card = obj([
                ("id", s(Some(&cid))),
                (
                    "columnId",
                    s(Some(sf(&flags, "column").unwrap_or("backlog"))),
                ),
                ("title", s(Some(title))),
                ("description", s(str_flag(&flags, "description"))),
                (
                    "priority",
                    s(Some(sf(&flags, "priority").unwrap_or("medium"))),
                ),
                ("assignee", s(str_flag(&flags, "assignee"))),
                ("labels", Some(json!([]))),
                ("checklist", Some(json!([]))),
                ("order", Some(json!(0))),
            ]);
            (
                "cards",
                json!({ "card": card, "author": "pokki-cli" }),
                format!("card {cid}"),
            )
        }
        Some("move") => {
            let (Some(card), Some(col)) = (arg(&positionals, 1), arg(&positionals, 2)) else {
                return Err("Usage: pokki board move <id> <cardId> <columnId>".into());
            };
            let body = json!({ "cardId": card, "columnId": col, "author": "pokki-cli" });
            ("move", body, format!("moved {card} → {col}"))
        }
        _ => return Err(format!("Unknown board subcommand: {}", undef(subcmd)).into()),
    };
    let data = post(cfg, &format!("{id}/board/{path}"), headers, body).await?;
    emit(&flags, &data, &ok_line(id, &data, &extra));
    Ok(())
}

// --- design, ds ---------------------------------------------------------------------------------

/// A pokki wears a design system: follow its latest version, or --pin one.
async fn design(cfg: &Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let id = subcmd.filter(|i| !i.starts_with("--")).ok_or(
        "Usage: pokki design <pokkiId> [--use <designSystemId> [--pin <version>] | --off]",
    )?;
    let flags = parse_flags(rest).flags;
    if has(&flags, "off") {
        let headers = auth_write_headers(cfg, id, &flags, true)?;
        call(cfg, Method::DELETE, &format!("{id}/design"), headers, None).await?;
        emit(
            &flags,
            &json!({ "design": null }),
            &format!("{id} wears no design system"),
        );
        return Ok(());
    }
    if let Some(ds_id) = sf(&flags, "use") {
        return link_design(cfg, id, ds_id, &flags, has(&flags, "json")).await;
    }
    let data = call(
        cfg,
        Method::GET,
        &format!("{id}/design"),
        HeaderMap::new(),
        None,
    )
    .await?;
    let d = &data["design"];
    let line = if js::truthy(d) {
        let pin = if js::truthy(&d["pin"]) {
            format!("pinned at v{}", js::string(&d["pin"]))
        } else {
            "latest".into()
        };
        format!("{id} wears {} {pin}", us(d, "dsId"))
    } else {
        format!("{id} wears no design system")
    };
    emit(&flags, &data, &line);
    Ok(())
}

async fn link_design(
    cfg: &Config,
    id: &str,
    ds_id: &str,
    flags: &Flags,
    quiet: bool,
) -> Result<()> {
    let pin = match str_flag(flags, "pin") {
        Some(p) => {
            let pin = js::number(p.strip_prefix('v').unwrap_or(p));
            if pin.fract() != 0.0 || !pin.is_finite() || pin < 1.0 {
                return Err("--pin takes a version number, e.g. --pin 3".into());
            }
            // The server stores any pin, so check that version still serves tokens (a sign-in-only system 404s both ways).
            let css = |q: String| async move {
                let url = format!(
                    "{}/ds/{}/tokens.css{q}",
                    cfg.url,
                    encode_uri_component(ds_id)
                );
                client()
                    .get(url)
                    .send()
                    .await
                    .map_or(0, |r| r.status().as_u16())
            };
            let (pinned, latest) =
                tokio::join!(css(format!("?v={}", js::num(pin))), css(String::new()));
            if pinned == 404 && latest == 200 {
                return Err(format!("{ds_id} has no version {} (deleted, or not made yet): pin a version it has, or drop --pin to follow the latest", js::num(pin)).into());
            }
            Some(pin)
        }
        None => None,
    };
    let headers = auth_write_headers(cfg, id, flags, true)?;
    let body = obj([("dsId", s(Some(ds_id))), ("pin", pin.map(n))]);
    call(
        cfg,
        Method::PUT,
        &format!("{id}/design"),
        headers,
        Some(&body),
    )
    .await?;
    if !quiet {
        let how = pin.map_or("(latest)".into(), |p| format!("pinned at v{}", js::num(p)));
        println!("{id} wears {ds_id} {how}");
    }
    Ok(())
}

const DS_USAGE: &str = "Usage:
  pokki ds tokens <id> [--format md|css|tailwind|json]
  pokki ds set <id> <tokenId> <value> [--theme <name>]
  pokki ds check <id> --pokki <pokkiId> [--json]
  pokki ds import <appId> [--title <title>]
  pokki ds consumers <id>";

async fn ds(cfg: &mut Config, subcmd: Option<&str>, rest: &[String]) -> Result<()> {
    let Parsed { positionals, flags } = parse_flags(rest);
    let id = arg(&positionals, 0).ok_or(DS_USAGE)?;
    if subcmd == Some("import") {
        return ds_import(cfg, id, &flags).await;
    }
    let raw = get_raw(cfg, id).await?;
    if raw["type"] != "design-system" {
        return Err(format!("{id} is a {}, not a design system", us(&raw, "type")).into());
    }
    let data = parse_design_system(raw.get("data").unwrap_or(&Value::Null))?;
    match subcmd {
        Some("tokens") => match sf(&flags, "format").unwrap_or("md") {
            "css" => write_stdout(&tokens_css(&data)),
            "tailwind" => write_stdout(&tokens_tailwind(&data)),
            "json" => write_stdout(&tokens_json(&data)),
            _ => {
                let dashes: Vec<&str> = data.themes.iter().map(|_| "---").collect();
                println!(
                    "| token | {} |\n|---|{}|",
                    data.themes.join(" | "),
                    dashes.join("|")
                );
                for t in &data.tokens {
                    let alias = t
                        .alias
                        .as_deref()
                        .filter(|a| !a.is_empty())
                        .map_or(String::new(), |a| format!("→ {a} "));
                    let cells: Vec<String> = data
                        .themes
                        .iter()
                        .map(|th| {
                            format!(
                                "{alias}{}",
                                resolve_token(&data, &t.id, th).unwrap_or("?".into())
                            )
                        })
                        .collect();
                    println!("| {} | {} |", t.id, cells.join(" | "));
                }
            }
        },
        Some("consumers") => {
            let path = format!("{id}/consumers");
            let res = call(cfg, Method::GET, &path, bearer(cfg), None).await?;
            if has(&flags, "json") {
                emit(&flags, &res, "");
                return Ok(());
            }
            println!("used by {} pokkis", us(&res, "count"));
            for c in res["consumers"].as_array().into_iter().flatten() {
                let pin = if js::truthy(&c["pin"]) {
                    format!("v{}", js::string(&c["pin"]))
                } else {
                    "latest".into()
                };
                println!("{} {} {pin} {}", us(c, "id"), us(c, "type"), us(c, "title"));
            }
        }
        Some("set") => {
            let (Some(token_id), Some(value)) = (arg(&positionals, 1), positionals.get(2)) else {
                return Err(DS_USAGE.into());
            };
            let theme = str_flag(&flags, "theme");
            let th = theme.filter(|t| !t.is_empty());
            if let Some(t) = th.filter(|t| !data.themes.iter().any(|x| x == t)) {
                return Err(
                    format!("No theme \"{t}\" (themes: {})", data.themes.join(", ")).into(),
                );
            }
            let i = data.tokens.iter().position(|t| t.id == token_id);
            let op = match i.map(|i| (i, &data.tokens[i])) {
                None => {
                    let lower = value.to_ascii_lowercase();
                    let color = value.starts_with('#')
                        || ["rgb", "hsl", "oklch"].iter().any(|p| lower.starts_with(p));
                    let v = match th {
                        Some(t) => json!({ t: value }),
                        None => json!(value),
                    };
                    let tok = obj([
                        ("id", s(Some(token_id))),
                        ("type", color.then(|| json!("color"))),
                        ("value", Some(v)),
                    ]);
                    json!({ "op": "set", "pointer": format!("/tokens/{}", data.tokens.len()), "value": tok })
                }
                Some((i, tok)) => {
                    let mut t = serde_json::to_value(tok)?;
                    t.as_object_mut().map(|o| o.remove("alias"));
                    if let (Some(th), Some(TokenValue::Themes(_))) = (th, &tok.value) {
                        json!({ "op": "set", "pointer": format!("/tokens/{i}/value/{th}"), "value": value })
                    } else if let (Some(th), true) = (th, data.themes.len() > 1) {
                        // A shared value splits per theme: the other themes keep the old one.
                        let old = if tok.alias.as_deref().is_some_and(|a| !a.is_empty()) {
                            None
                        } else {
                            tok.value.as_ref()
                        };
                        let per: Map<String, Value> = data
                            .themes
                            .iter()
                            .filter_map(|x| {
                                let v = if x == th {
                                    Some(json!(value))
                                } else {
                                    resolve_token(&data, token_id, x)
                                        .map(Value::String)
                                        .or_else(|| {
                                            old.map(|o| serde_json::to_value(o).unwrap_or_default())
                                        })
                                };
                                v.map(|v| (x.clone(), v))
                            })
                            .collect();
                        t["value"] = Value::Object(per);
                        json!({ "op": "set", "pointer": format!("/tokens/{i}"), "value": t })
                    } else {
                        t["value"] = json!(value);
                        json!({ "op": "set", "pointer": format!("/tokens/{i}"), "value": t })
                    }
                }
            };
            let first = data.themes.first().map_or("", String::as_str);
            let before = i.and_then(|_| resolve_token(&data, token_id, theme.unwrap_or(first)));
            let users = match call(
                cfg,
                Method::GET,
                &format!("{id}/consumers"),
                HeaderMap::new(),
                None,
            )
            .await
            {
                Ok(r) => match &r["count"] {
                    Value::Number(x) => x.as_f64().unwrap_or(0.0),
                    Value::String(x) => js::number(x),
                    Value::Bool(b) => f64::from(u8::from(*b)),
                    _ => 0.0,
                },
                Err(_) => 0.0,
            };
            let users = if users.is_nan() { 0.0 } else { users };
            let message = format!(
                "{}{} changed from {} to {value}{}",
                token_id.strip_prefix("color.").unwrap_or(token_id),
                th.map_or(String::new(), |t| format!(" ({t})")),
                before.as_deref().unwrap_or("nothing"),
                if users != 0.0 {
                    format!(
                        ", {} Pokki{} affected",
                        js::num(users),
                        if users == 1.0 { "" } else { "s" }
                    )
                } else {
                    String::new()
                }
            );
            let headers = auth_write_headers(cfg, id, &flags, true)?;
            let author = cfg.user_str("name").unwrap_or("pokki-cli");
            let body = obj([
                ("ops", Some(json!([op]))),
                ("base", base_version(&flags)?.map(Value::from)),
                ("author", s(Some(author))),
                ("message", s(Some(&message))),
            ]);
            let res = post(cfg, &format!("{id}/ops"), headers, body).await?;
            emit(
                &flags,
                &res,
                &format!("{} · {message}", ok_line(id, &res, "")),
            );
        }
        Some("check") => {
            let target = sf(&flags, "pokki").ok_or(DS_USAGE)?;
            let p = get_raw(cfg, target).await?;
            let mut strings = Vec::new();
            walk(p.get("data").unwrap_or(&Value::Null), &mut strings);
            let report = check_drift(&data, &strings);
            if has(&flags, "json") {
                emit(&flags, &serde_json::to_value(&report)?, "");
                return Ok(());
            }
            let mut parts = Vec::new();
            if !report.off_colors.is_empty() {
                let near: Vec<String> = report
                    .off_colors
                    .iter()
                    .take(3)
                    .map(|c| format!("{} near {}", c.value, undef(c.nearest.as_deref())))
                    .collect();
                parts.push(format!(
                    "{} colors off-system ({})",
                    report.off_colors.len(),
                    near.join(", ")
                ));
            }
            let fonts = report.off_fonts.len();
            if fonts > 0 {
                let s = if fonts == 1 { "" } else { "s" };
                parts.push(format!(
                    "{fonts} font{s} not in tokens ({})",
                    report.off_fonts.join(", ")
                ));
            }
            if !report.contrast.is_empty() {
                parts.push(format!("{} contrast pairs under AA", report.contrast.len()));
            }
            if parts.is_empty() {
                println!("{target} is on-system");
            } else {
                println!("{}", parts.join(", "));
            }
        }
        _ => return Err(DS_USAGE.into()),
    }
    Ok(())
}

// shortcut: walks object values in insertion order; JS puts integer-like keys first, which only
// reorders offColors when a pokki's data has numeric keys.
fn walk(v: &Value, out: &mut Vec<String>) {
    match v {
        Value::String(s) => out.push(s.clone()),
        Value::Array(a) => a.iter().for_each(|x| walk(x, out)),
        Value::Object(o) => o.values().for_each(|x| walk(x, out)),
        _ => {}
    }
}

/// The contents of every <style …>…</style> (case-insensitive), in order.
fn style_blocks(html: &str) -> Vec<&str> {
    let lower = html.to_ascii_lowercase();
    let mut out = Vec::new();
    let mut from = 0;
    while let Some(i) = lower[from..].find("<style").map(|i| from + i) {
        let Some(gt) = lower[i + 6..].find('>').map(|g| i + 6 + g + 1) else {
            break;
        };
        let Some(end) = lower[gt..].find("</style>").map(|e| gt + e) else {
            break;
        };
        out.push(&html[gt..end]);
        from = end + 8;
    }
    out
}

async fn ds_import(cfg: &mut Config, id: &str, flags: &Flags) -> Result<()> {
    let app = get_raw(cfg, id).await?;
    if app["type"] != "app" {
        return Err(format!("{id} is a {}, not an app", us(&app, "type")).into());
    }
    let files: Vec<(&str, &str)> = app["data"]["files"]
        .as_array()
        .into_iter()
        .flatten()
        .map(|f| {
            (
                f["path"].as_str().unwrap_or(""),
                f["content"].as_str().unwrap_or(""),
            )
        })
        .collect();
    let mut css = files
        .iter()
        .filter(|f| f.0.ends_with(".css"))
        .map(|f| f.1)
        .collect::<Vec<_>>()
        .join("\n");
    if css.is_empty() {
        css = files
            .iter()
            .flat_map(|f| style_blocks(f.1))
            .collect::<Vec<_>>()
            .join("\n");
    }
    let parsed = parse_tokens_css(&css);
    if parsed.tokens.is_empty() {
        return Err(format!("No CSS custom properties found in {id}").into());
    }
    let mut data = serde_json::to_value(&parsed)?;
    data["components"] = json!([]);
    data["guidelines"] = json!("");
    let title = match sf(flags, "title") {
        Some(t) => json!(t),
        None => app.get("title").cloned().unwrap_or(Value::Null),
    };
    let body = json!({
        "type": "design-system",
        "title": title,
        "data": data,
        "author": cfg.user_str("name").unwrap_or("pokki-cli"),
    });
    let req = client()
        .post(format!("{}/api/v1/artifacts", cfg.url))
        .header("content-type", "application/json")
        .header(
            "authorization",
            format!("Bearer {}", require_auth_token(cfg)?),
        )
        .body(js::stringify(&body, 0));
    let res = api_json(req).await?.data;
    let ds_id = us(&res, "id");
    cfg.tokens.insert(
        ds_id.clone(),
        json!({ "writeToken": us(&res, "writeToken"), "editSecret": us(&res, "editSecret") }),
    );
    save_config(cfg)?;
    link_design(cfg, id, &ds_id, flags, true).await?;
    let line = format!(
        "imported {} tokens into {} · {id} now wears it",
        parsed.tokens.len(),
        us(&res, "url")
    );
    emit(flags, &res, &line);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn helpers_match_js() {
        assert_eq!(basename("a/b/page.html"), "page.html");
        assert_eq!(basename("dir/"), "dir");
        assert_eq!(extname("src/main.JS"), ".JS");
        assert_eq!(extname(".bashrc"), "");
        assert_eq!(encode_uri_component("a b/c'é"), "a%20b%2Fc'%C3%A9");
        assert_eq!(
            style_blocks("<STYLE media=x>a{}</style><p><style>b</Style>"),
            vec!["a{}", "b"]
        );
        assert_eq!(
            json_parse("").unwrap_err().message,
            "Unexpected end of JSON input"
        );
        assert_eq!(n(f64::INFINITY), Value::Null);
    }
}

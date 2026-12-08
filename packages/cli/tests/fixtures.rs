//! The Rust ports must reproduce the golden fixtures the TS tests write (tests/fixtures/*.json).

use pokki::flags::{Flag, Flags};
use pokki::js::stringify;
use pokki::shared::address::{parse_address, resolve_prefix, Resolved};
use pokki::shared::{design, types, utils};
use pokki::{poll, ui, CliError, HELP};
use serde_json::{json, Value};

fn load(name: &str) -> Value {
    let path = format!("{}/tests/fixtures/{name}", env!("CARGO_MANIFEST_DIR"));
    serde_json::from_str(&std::fs::read_to_string(path).expect("fixture")).expect("fixture json")
}

fn s(v: &Value) -> &str {
    v.as_str().unwrap_or_default()
}
fn n(v: &Value) -> f64 {
    v.as_f64().unwrap_or(f64::NAN)
}
fn str_or_none(v: &Value) -> String {
    v.as_str().unwrap_or_default().to_string()
}
fn result<T: serde::Serialize>(r: Result<T, String>) -> Value {
    match r {
        Ok(v) => serde_json::to_value(v).unwrap(),
        Err(e) => json!({ "error": e }),
    }
}

fn ui_call(f: &str, a: &[Value]) -> Value {
    let o = a.first().cloned().unwrap_or(Value::Null);
    let text = match f {
        "y" => ui::y(s(&o)),
        "m" => ui::m(s(&o)),
        "w" => ui::w(s(&o)),
        "off" => ui::off(s(&o)),
        "b" => ui::b(s(&o)),
        "yu" => ui::yu(s(&o)),
        "chip" => ui::chip(s(&o)),
        "wchip" => ui::wchip(s(&o)),
        "width" => return json!(ui::width(s(&o))),
        "bytes" => ui::bytes(n(&o)),
        "bytesPair" => ui::bytes_pair(n(&a[0]), n(&a[1])),
        "meter" => ui::meter(n(&a[0]), n(&a[1])),
        "tilde" => ui::tilde(s(&a[0]), s(&a[1])),
        "expiryText" => ui::expiry_text(n(&a[0]), n(&a[1])),
        "homeScreen" => {
            let kinds: Vec<&str> = o["kinds"].as_array().unwrap().iter().map(s).collect();
            let user = o["user"]
                .as_object()
                .map(|u| (s(&u["name"]), s(&u["plan"])));
            ui::home_screen(s(&o["version"]), user, &kinds)
        }
        "loginScreen" => ui::login_screen(s(&a[0]), s(&a[1])),
        "waitingLine" => ui::waiting_line(n(&a[0]) as usize, n(&a[1])),
        "signedInScreen" => ui::signed_in_screen(
            s(&o["name"]),
            &str_or_none(&o["plan"]),
            s(&o["device"]),
            s(&o["savedTo"]),
        ),
        "createdScreen" => ui::created_screen(&ui::Created {
            kind: s(&o["type"]),
            title: s(&o["title"]),
            version: n(&o["version"]),
            url: s(&o["url"]),
            saved_to: s(&o["savedTo"]),
            expires_in: s(&o["expiresIn"]),
            plan: s(&o["plan"]),
            guest: false,
        }),
        "listScreen" => ui::list_screen(a[0].as_array().unwrap(), &a[1], n(&a[2])),
        "usageScreen" => ui::usage_screen(s(&o["name"]), s(&o["tier"]), &o["usage"], &o["plans"]),
        "listeningLine" => ui::listening_line(s(&a[0]), s(&a[1]), n(&a[2])),
        "askScreen" => ui::ask_screen(
            s(&o["threadId"]),
            s(&o["sender"]),
            s(&o["role"]),
            s(&o["body"]),
            o["context"].as_str(),
            s(&a[1]),
        ),
        "untrustedScreen" => {
            ui::untrusted_screen(s(&o["id"]), s(&o["author"]), s(&o["role"]), s(&o["body"]))
        }
        "repliedLine" => ui::replied_line(s(&o)),
        "nothingYetLine" => ui::nothing_yet_line(),
        "okScreen" => ui::ok_screen(s(&o)),
        "errorScreen" => {
            let err = CliError {
                message: str_or_none(&o["message"]),
                status: o["status"].as_u64().map(|x| x as u16),
                code: o["code"].as_str().map(str::to_string),
                data: o.get("data").cloned().map(Box::new),
                keep_lines: false,
            };
            let argv: Vec<String> = a[1].as_array().unwrap().iter().map(str_or_none).collect();
            ui::error_screen(&err, &argv)
        }
        "isStyled" => {
            let argv: Vec<String> = a[1].as_array().unwrap().iter().map(str_or_none).collect();
            let env = a[2].clone();
            return json!(ui::is_styled_with(o["isTTY"] == json!(true), &argv, |k| {
                env[k].as_str().map(str::to_string)
            }));
        }
        "confirmMode" => {
            let flags: Flags = o
                .as_object()
                .unwrap()
                .iter()
                .map(|(k, v)| {
                    (
                        k.clone(),
                        if *v == json!(true) {
                            Flag::On
                        } else {
                            Flag::Val(str_or_none(v))
                        },
                    )
                })
                .collect();
            let mode = ui::confirm_mode(&flags, a[1]["isTTY"] == json!(true));
            return json!(format!("{mode:?}").to_lowercase());
        }
        "help" => HELP.to_string(),
        "devicePollStep" => {
            return serde_json::to_value(poll::device_poll_step(
                n(&a[0]) as u16,
                Some(&a[1]).filter(|b| !b.is_null()),
            ))
            .unwrap()
        }
        "backoffMs" => return json!(poll::backoff_ms(n(&o) as i64)),
        "intervalSeconds" => {
            return match poll::interval_seconds(o.as_str()) {
                Ok(v) => json!({ "ok": v }),
                Err(e) => json!({ "error": e.message }),
            }
        }
        other => panic!("no Rust port mapped for ui fixture {other}"),
    };
    Value::String(text)
}

#[test]
fn ui_fixtures() {
    let fx = load("ui.json");
    for (tc, key) in [(true, "truecolor"), (false, "ansi256")] {
        ui::set_truecolor(tc);
        for c in fx["cases"].as_array().unwrap() {
            let f = s(&c["fn"]);
            let got = ui_call(f, c["args"].as_array().unwrap());
            assert_eq!(
                stringify(&got, 0),
                stringify(&c[key], 0),
                "{f}({}) [{key}]",
                stringify(&c["args"], 0)
            );
        }
    }
}

fn shared_call(f: &str, a: &[Value], dss: &Value) -> Value {
    let ds =
        |v: &Value| types::parse_design_system(&dss[s(v)]).expect("fixture design system parses");
    match f {
        "parseArtifactType" => result(types::parse_artifact_type(a.first())),
        "parseDesignSystem" => result(types::parse_design_system(&a[0])),
        "resolveToken" => json!(design::resolve_token(&ds(&a[0]), s(&a[1]), s(&a[2]))),
        "tokensCss" => json!(design::tokens_css(&ds(&a[0]))),
        "tokensJson" => json!(design::tokens_json(&ds(&a[0]))),
        "tokensTailwind" => json!(design::tokens_tailwind(&ds(&a[0]))),
        "checkDrift" => {
            let sources: Vec<String> = a[1].as_array().unwrap().iter().map(str_or_none).collect();
            serde_json::to_value(design::check_drift(&ds(&a[0]), &sources)).unwrap()
        }
        "parseTokensCss" => serde_json::to_value(design::parse_tokens_css(s(&a[0]))).unwrap(),
        "applyBudget" => json!(utils::apply_budget(s(&a[0]), n(&a[1]) as i64, s(&a[2]))),
        "flatLine" => json!(utils::flat_line(s(&a[0]))),
        "parseAddress" => result(parse_address(s(&a[0]))),
        "resolvePrefix" => {
            let cands: Vec<String> = a[1].as_array().unwrap().iter().map(str_or_none).collect();
            match resolve_prefix(s(&a[0]), &cands) {
                Resolved::Id(id) => json!({ "id": id }),
                Resolved::Error { error, matches } => json!({ "error": error, "matches": matches }),
            }
        }
        "rowColToA1" => result(utils::row_col_to_a1(n(&a[0]) as i64, n(&a[1]) as i64)),
        other => panic!("no Rust port mapped for shared fixture {other}"),
    }
}

#[test]
fn shared_fixtures() {
    let fx = load("shared.json");
    assert_eq!(json!(types::ARTIFACT_TYPES), fx["artifactTypes"]);
    for (f, cases) in fx.as_object().unwrap() {
        let Some(cases) = cases.as_array().filter(|_| f != "artifactTypes") else {
            continue;
        };
        for c in cases {
            let got = shared_call(f, c["args"].as_array().unwrap(), &fx["designSystems"]);
            assert_eq!(
                stringify(&got, 0),
                stringify(&c["out"], 0),
                "{f}({})",
                stringify(&c["args"], 0)
            );
        }
    }
}

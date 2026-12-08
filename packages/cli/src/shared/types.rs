//! The ArtifactType list and DesignSystemDataSchema.parse from packages/shared/src/types.ts, with
//! zod's defaults and its error text (a pretty JSON list of issues), so failures read the same.

use serde::{Deserialize, Serialize};
use serde_json::{json, Map, Value};

use crate::js::len16;

pub const ARTIFACT_TYPES: [&str; 10] = [
    "canvas",
    "doc",
    "sheet",
    "slides",
    "app",
    "dashboard",
    "review",
    "board",
    "form",
    "design-system",
];
pub const TOKEN_TYPES: [&str; 8] = [
    "color",
    "dimension",
    "fontFamily",
    "fontWeight",
    "duration",
    "cubicBezier",
    "number",
    "shadow",
];

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
#[serde(untagged)]
pub enum TokenValue {
    One(String),
    /// theme -> value, in the order given
    Themes(Map<String, Value>),
}

#[derive(Debug, Clone, PartialEq, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DesignToken {
    pub id: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub r#type: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub value: Option<TokenValue>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub alias: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub asset_id: Option<String>,
}

#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct DesignSystemData {
    pub themes: Vec<String>,
    pub tokens: Vec<DesignToken>,
    /// Validated components ({id, title, html, css?, variants, states, guidance?}).
    pub components: Vec<Value>,
    pub guidelines: String,
    /// Validated assets ({assetId, role, name?}).
    pub assets: Vec<Value>,
}

/// ArtifactTypeSchema.parse: v is None when the argument was not given.
pub fn parse_artifact_type(v: Option<&Value>) -> Result<String, String> {
    let mut z = Zod::default();
    let out = z.enumeration(v, &ARTIFACT_TYPES);
    match out {
        Some(Value::String(s)) if z.issues.is_empty() => Ok(s),
        _ => Err(z.error()),
    }
}

/// DesignSystemDataSchema.parse: defaults filled in, unknown keys dropped, or zod's error text.
pub fn parse_design_system(v: &Value) -> Result<DesignSystemData, String> {
    let mut z = Zod::default();
    let out = z.design_system(v);
    match out {
        Some(out) if z.issues.is_empty() => serde_json::from_value(out).map_err(|e| e.to_string()),
        _ => Err(z.error()),
    }
}

/// /^(#hex|fn(...)|transparent|currentColor)$/i
pub fn is_css_color(v: &str) -> bool {
    let l = v.to_ascii_lowercase();
    if let Some(h) = l.strip_prefix('#') {
        return [3, 4, 6, 8].contains(&h.len()) && h.chars().all(|c| c.is_ascii_hexdigit());
    }
    if l == "transparent" || l == "currentcolor" {
        return true;
    }
    [
        "rgb", "rgba", "hsl", "hsla", "hwb", "lab", "lch", "oklab", "oklch", "color",
    ]
    .iter()
    .any(|f| {
        l.strip_prefix(f)
            .and_then(|r| r.strip_prefix('('))
            .and_then(|r| r.strip_suffix(')'))
            .is_some_and(|inner| !inner.contains(['(', ')']))
    })
}

/// /^[a-z][a-z0-9-]*(\.[a-z0-9][a-z0-9-]*)+$/
pub fn is_token_id(s: &str) -> bool {
    let body = |p: &str| {
        p.chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
    };
    let mut parts = s.split('.');
    let first = parts.next().unwrap_or("");
    let rest: Vec<&str> = parts.collect();
    first.starts_with(|c: char| c.is_ascii_lowercase())
        && body(first)
        && !rest.is_empty()
        && rest.iter().all(|p| {
            p.starts_with(|c: char| c.is_ascii_lowercase() || c.is_ascii_digit()) && body(p)
        })
}

fn safe_id(s: &str) -> bool {
    !s.is_empty()
        && s.chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
}

fn lower_slug(s: &str, first_digit: bool) -> bool {
    s.starts_with(|c: char| c.is_ascii_lowercase() || (first_digit && c.is_ascii_digit()))
        && s.chars()
            .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-')
}

fn received(v: Option<&Value>) -> &'static str {
    match v {
        None => "undefined",
        Some(Value::Null) => "null",
        Some(Value::Bool(_)) => "boolean",
        Some(Value::Number(_)) => "number",
        Some(Value::String(_)) => "string",
        Some(Value::Array(_)) => "array",
        Some(Value::Object(_)) => "object",
    }
}

enum Check {
    Min(usize),
    Max(usize),
    Regex(fn(&str) -> bool, &'static str),
}

/// One field of an object schema: its key, its parser, and whether it is optional.
type Field<'a> = (
    &'a str,
    &'a dyn Fn(&mut Zod, Option<&Value>) -> Option<Value>,
    bool,
);

/// A zod 3 parse: each step returns the output, or None when zod would abort; issues collect in order.
#[derive(Default)]
struct Zod {
    issues: Vec<Value>,
    path: Vec<Value>,
}

impl Zod {
    fn error(&self) -> String {
        serde_json::to_string_pretty(&self.issues).unwrap_or_default()
    }

    fn at<T>(&mut self, key: impl Into<Value>, f: impl FnOnce(&mut Self) -> T) -> T {
        self.path.push(key.into());
        let out = f(self);
        self.path.pop();
        out
    }

    fn push(&mut self, mut issue: Map<String, Value>, message: Option<String>) {
        issue.insert("path".into(), Value::Array(self.path.clone()));
        if let Some(m) = message {
            issue.insert("message".into(), Value::String(m));
        }
        self.issues.push(Value::Object(issue));
    }

    fn obj(v: Value) -> Map<String, Value> {
        match v {
            Value::Object(o) => o,
            _ => Map::new(),
        }
    }

    fn invalid_type(&mut self, expected: &str, v: Option<&Value>) {
        let r = received(v);
        let msg = if r == "undefined" {
            "Required".to_string()
        } else {
            format!("Expected {expected}, received {r}")
        };
        self.push(
            Self::obj(json!({ "code": "invalid_type", "expected": expected, "received": r })),
            Some(msg),
        );
    }

    fn custom(&mut self, message: String) {
        self.push(
            Self::obj(json!({ "code": "custom", "message": message })),
            None,
        );
    }

    fn size(&mut self, big: bool, n: usize, kind: &str, message: String) {
        let (code, key) = if big {
            ("too_big", "maximum")
        } else {
            ("too_small", "minimum")
        };
        let mut m = Self::obj(json!({ "code": code }));
        m.insert(key.into(), json!(n));
        m.extend(Self::obj(
            json!({ "type": kind, "inclusive": true, "exact": false, "message": message }),
        ));
        // zod puts message before path for check issues, then sets it again (same text).
        self.push(m, None);
    }

    fn string(&mut self, v: Option<&Value>, checks: &[Check]) -> Option<Value> {
        let Some(Value::String(s)) = v else {
            self.invalid_type("string", v);
            return None;
        };
        let n = len16(s);
        for c in checks {
            match c {
                Check::Min(m) if n < *m => self.size(
                    false,
                    *m,
                    "string",
                    format!("String must contain at least {m} character(s)"),
                ),
                Check::Max(m) if n > *m => self.size(
                    true,
                    *m,
                    "string",
                    format!("String must contain at most {m} character(s)"),
                ),
                Check::Regex(ok, msg) if !ok(s) => self.push(
                    Self::obj(
                        json!({ "validation": "regex", "code": "invalid_string", "message": msg }),
                    ),
                    None,
                ),
                _ => {}
            }
        }
        Some(Value::String(s.clone()))
    }

    fn enumeration(&mut self, v: Option<&Value>, options: &[&str]) -> Option<Value> {
        let joined = options
            .iter()
            .map(|o| format!("'{o}'"))
            .collect::<Vec<_>>()
            .join(" | ");
        match v {
            Some(Value::String(s)) if options.contains(&s.as_str()) => {
                Some(Value::String(s.clone()))
            }
            Some(Value::String(s)) => {
                let m = Self::obj(
                    json!({ "received": s, "code": "invalid_enum_value", "options": options }),
                );
                self.push(
                    m,
                    Some(format!(
                        "Invalid enum value. Expected {joined}, received '{s}'"
                    )),
                );
                None
            }
            _ => {
                let r = received(v);
                let msg = if r == "undefined" {
                    "Required".to_string()
                } else {
                    format!("Expected {joined}, received {r}")
                };
                self.push(
                    Self::obj(json!({ "expected": joined, "received": r, "code": "invalid_type" })),
                    Some(msg),
                );
                None
            }
        }
    }

    fn array(
        &mut self,
        v: Option<&Value>,
        min: Option<usize>,
        max: Option<usize>,
        item: impl Fn(&mut Self, Option<&Value>) -> Option<Value>,
    ) -> Option<Value> {
        let Some(Value::Array(a)) = v else {
            self.invalid_type("array", v);
            return None;
        };
        if let Some(m) = min.filter(|m| a.len() < *m) {
            self.size(
                false,
                m,
                "array",
                format!("Array must contain at least {m} element(s)"),
            );
        }
        if let Some(m) = max.filter(|m| a.len() > *m) {
            self.size(
                true,
                m,
                "array",
                format!("Array must contain at most {m} element(s)"),
            );
        }
        let out: Vec<Option<Value>> = a
            .iter()
            .enumerate()
            .map(|(i, x)| self.at(i, |z| item(z, Some(x))))
            .collect();
        out.into_iter()
            .collect::<Option<Vec<_>>>()
            .map(Value::Array)
    }

    /// An object: each field parsed in schema order; undefined optional fields left out.
    fn object(&mut self, v: Option<&Value>, fields: &[Field]) -> Option<Map<String, Value>> {
        let Some(Value::Object(o)) = v else {
            self.invalid_type("object", v);
            return None;
        };
        let mut out = Map::new();
        let mut aborted = false;
        for (key, parse, optional) in fields {
            let x = o.get(*key);
            if *optional && x.is_none() {
                continue;
            }
            match self.at(*key, |z| parse(z, x)) {
                Some(val) => {
                    out.insert(key.to_string(), val);
                }
                None => aborted = true,
            }
        }
        (!aborted).then_some(out)
    }

    fn token_value(&mut self, v: Option<&Value>) -> Option<Value> {
        let checks = [Check::Min(1), Check::Max(500)];
        let mut options = Vec::new();
        for record in [false, true] {
            let mut child = Zod {
                issues: vec![],
                path: self.path.clone(),
            };
            let out = if record {
                match v {
                    Some(Value::Object(o)) => {
                        let vals: Vec<(String, Option<Value>)> = o
                            .iter()
                            .map(|(k, x)| {
                                (
                                    k.clone(),
                                    child.at(k.as_str(), |z| z.string(Some(x), &checks)),
                                )
                            })
                            .collect();
                        vals.into_iter()
                            .map(|(k, x)| x.map(|x| (k, x)))
                            .collect::<Option<Map<_, _>>>()
                            .map(Value::Object)
                    }
                    _ => {
                        child.invalid_type("object", v);
                        None
                    }
                }
            } else {
                child.string(v, &checks)
            };
            if out.is_some() && child.issues.is_empty() {
                return out;
            }
            options.push((out, child.issues));
        }
        // The first option that parsed with issues ("dirty") wins; else every option's issues.
        if let Some(i) = options.iter().position(|(o, _)| o.is_some()) {
            let (out, issues) = options.swap_remove(i);
            self.issues.extend(issues);
            return out;
        }
        let union_errors: Vec<Value> = options
            .into_iter()
            .map(|(_, issues)| json!({ "issues": issues, "name": "ZodError" }))
            .collect();
        self.push(
            Self::obj(json!({ "code": "invalid_union", "unionErrors": union_errors })),
            Some("Invalid input".into()),
        );
        None
    }

    fn token(&mut self, v: Option<&Value>) -> Option<Value> {
        let id = |z: &mut Self, x: Option<&Value>| {
            z.string(
                x,
                &[Check::Regex(
                    is_token_id,
                    "token ids look like color.cta or space.4",
                )],
            )
        };
        let t = self.object(
            v,
            &[
                ("id", &id, false),
                (
                    "type",
                    &|z: &mut Self, x| z.enumeration(x, &TOKEN_TYPES),
                    true,
                ),
                ("value", &|z: &mut Self, x| z.token_value(x), true),
                ("alias", &id, true),
                (
                    "description",
                    &|z: &mut Self, x| z.string(x, &[Check::Max(500)]),
                    true,
                ),
                (
                    "assetId",
                    &|z: &mut Self, x| z.string(x, &[Check::Regex(safe_id, "Invalid")]),
                    true,
                ),
            ],
        )?;
        let tid = t["id"].as_str().unwrap_or_default().to_string();
        if t.contains_key("value") == t.contains_key("alias") {
            self.custom(format!("{tid}: give a value or an alias, not both"));
        }
        if t.get("type").and_then(Value::as_str) == Some("color") {
            let values: Vec<&str> = match t.get("value") {
                Some(Value::String(s)) => vec![s],
                Some(Value::Object(o)) => o.values().filter_map(Value::as_str).collect(),
                _ => vec![],
            };
            for v in values {
                if !is_css_color(crate::js::trim(v)) {
                    self.custom(format!("{tid}: \"{v}\" is not a CSS color"));
                }
            }
        }
        Some(Value::Object(t))
    }

    fn component(&mut self, v: Option<&Value>) -> Option<Value> {
        let names = |z: &mut Self, x: Option<&Value>| match x {
            None => Some(json!([])),
            x => z.array(x, None, Some(20), |z, s| {
                z.string(s, &[Check::Min(1), Check::Max(40)])
            }),
        };
        let big = |z: &mut Self, x: Option<&Value>| z.string(x, &[Check::Max(20_000)]);
        self.object(
            v,
            &[
                (
                    "id",
                    &|z: &mut Self, x| {
                        z.string(x, &[Check::Regex(|s| lower_slug(s, true), "Invalid")])
                    },
                    false,
                ),
                (
                    "title",
                    &|z: &mut Self, x| z.string(x, &[Check::Min(1), Check::Max(120)]),
                    false,
                ),
                ("html", &big, false),
                ("css", &big, true),
                ("variants", &names, false),
                ("states", &names, false),
                ("guidance", &big, true),
            ],
        )
        .map(Value::Object)
    }

    fn asset(&mut self, v: Option<&Value>) -> Option<Value> {
        const ROLES: [&str; 5] = ["logo", "font", "icon", "image", "other"];
        self.object(
            v,
            &[
                (
                    "assetId",
                    &|z: &mut Self, x| z.string(x, &[Check::Regex(safe_id, "Invalid")]),
                    false,
                ),
                (
                    "role",
                    &|z: &mut Self, x| {
                        if x.is_none() {
                            Some(json!("other"))
                        } else {
                            z.enumeration(x, &ROLES)
                        }
                    },
                    false,
                ),
                (
                    "name",
                    &|z: &mut Self, x| z.string(x, &[Check::Max(120)]),
                    true,
                ),
            ],
        )
        .map(Value::Object)
    }

    fn design_system(&mut self, v: &Value) -> Option<Value> {
        let or = |d: Value,
                  x: Option<&Value>,
                  f: &dyn Fn(&mut Self, Option<&Value>) -> Option<Value>,
                  z: &mut Self| match x {
            None => f(z, Some(&d)),
            x => f(z, x),
        };
        self.object(
            Some(v),
            &[
                (
                    "themes",
                    &|z: &mut Self, x| {
                        or(
                            json!(["light", "dark"]),
                            x,
                            &|z, x| {
                                z.array(x, Some(1), Some(8), |z, s| {
                                    z.string(
                                        s,
                                        &[Check::Regex(|s| lower_slug(s, false), "Invalid")],
                                    )
                                })
                            },
                            z,
                        )
                    },
                    false,
                ),
                (
                    "tokens",
                    &|z: &mut Self, x| {
                        or(
                            json!([]),
                            x,
                            &|z, x| z.array(x, None, None, |z, t| z.token(t)),
                            z,
                        )
                    },
                    false,
                ),
                (
                    "components",
                    &|z: &mut Self, x| {
                        or(
                            json!([]),
                            x,
                            &|z, x| z.array(x, None, None, |z, c| z.component(c)),
                            z,
                        )
                    },
                    false,
                ),
                (
                    "guidelines",
                    &|z: &mut Self, x| {
                        or(json!(""), x, &|z, x| z.string(x, &[Check::Max(200_000)]), z)
                    },
                    false,
                ),
                (
                    "assets",
                    &|z: &mut Self, x| {
                        or(
                            json!([]),
                            x,
                            &|z, x| z.array(x, None, None, |z, a| z.asset(a)),
                            z,
                        )
                    },
                    false,
                ),
            ],
        )
        .map(Value::Object)
    }
}

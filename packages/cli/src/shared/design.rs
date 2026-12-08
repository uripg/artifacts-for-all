//! Port of packages/shared/src/design.ts: reading, exporting, importing and checking design tokens.

use serde::Serialize;
use serde_json::{Map, Value};

use super::types::{is_css_color, is_token_id, DesignSystemData, DesignToken, TokenValue};
use crate::js::{self, is_space, len16, slice16};

/// "color.cta" -> "--color-cta".
pub fn css_var_name(id: &str) -> String {
    format!("--{}", id.replace('.', "-"))
}

/// Foundations a token belongs to, from its type or its id's first segment.
pub fn token_group(t: &DesignToken) -> &'static str {
    let head = t.id.split('.').next().unwrap_or("");
    let ty = t.r#type.as_deref();
    if ty == Some("color") || head == "color" {
        "Color"
    } else if matches!(ty, Some("fontFamily" | "fontWeight"))
        || matches!(head, "font" | "text" | "leading")
    {
        "Type"
    } else if matches!(head, "space" | "spacing" | "size") {
        "Space"
    } else if head == "radius" {
        "Radius"
    } else if matches!(ty, Some("duration" | "cubicBezier")) || matches!(head, "motion" | "ease") {
        "Motion"
    } else {
        "Other"
    }
}

/// The raw value of a token in a theme (the first theme's, or the single value, when it has none).
fn own_value<'a>(ds: &DesignSystemData, t: &'a DesignToken, theme: &str) -> Option<&'a str> {
    match t.value.as_ref()? {
        TokenValue::One(s) => Some(s),
        TokenValue::Themes(m) => {
            let first = ds.themes.first().map_or("light", String::as_str);
            m.get(theme)
                .or_else(|| m.get(first))
                .or_else(|| m.values().next())
                .and_then(Value::as_str)
        }
    }
}

fn find<'a>(ds: &'a DesignSystemData, id: &str) -> Option<&'a DesignToken> {
    // The last token with an id wins, as with a Map built from the list.
    ds.tokens.iter().rev().find(|t| t.id == id)
}

/// A token's value in a theme, following aliases (a cycle or a missing target gives None).
pub fn resolve_token(ds: &DesignSystemData, id: &str, theme: &str) -> Option<String> {
    let mut t = find(ds, id);
    for _ in 0..16 {
        let cur = t?;
        match &cur.alias {
            None => return own_value(ds, cur, theme).map(str::to_string),
            Some(a) => t = find(ds, a),
        }
    }
    None
}

/// The resolved type of a token (an alias takes its target's).
pub fn token_type<'a>(ds: &'a DesignSystemData, t: &'a DesignToken) -> Option<&'a str> {
    let mut cur = Some(t);
    for _ in 0..16 {
        let c = cur?;
        if let Some(ty) = &c.r#type {
            return Some(ty);
        }
        cur = c.alias.as_deref().and_then(|a| find(ds, a));
    }
    None
}

fn css_block(ds: &DesignSystemData, theme: &str, only: impl Fn(&DesignToken) -> bool) -> String {
    ds.tokens
        .iter()
        .filter(|t| only(t))
        .map(|t| {
            let v = match &t.alias {
                Some(a) => format!("var({})", css_var_name(a)),
                None => own_value(ds, t, theme).unwrap_or("undefined").to_string(),
            };
            format!("  {}: {v};", css_var_name(&t.id))
        })
        .collect::<Vec<_>>()
        .join("\n")
}

/// :root holds the first theme; each other theme overrides only the tokens that differ, under .theme and [data-theme].
pub fn tokens_css(ds: &DesignSystemData) -> String {
    let first = ds.themes.first().map_or("light", String::as_str);
    let mut out = vec![format!(":root {{\n{}\n}}", css_block(ds, first, |_| true))];
    for theme in ds.themes.iter().skip(1) {
        let differs = |t: &DesignToken| match &t.value {
            Some(TokenValue::Themes(m)) => m
                .get(theme)
                .and_then(Value::as_str)
                .is_some_and(|v| Some(v) != own_value(ds, t, first)),
            _ => false,
        };
        let body = css_block(ds, theme, differs);
        if !body.is_empty() {
            out.push(format!(".{theme}, [data-theme=\"{theme}\"] {{\n{body}\n}}"));
        }
    }
    format!("{}\n", out.join("\n"))
}

/// A Tailwind theme.extend that points at the CSS variables, so themes keep working.
pub fn tokens_tailwind(ds: &DesignSystemData) -> String {
    let mut extend = Map::new();
    for t in &ds.tokens {
        let group = token_group(t);
        let key = match token_type(ds, t) {
            Some("fontFamily") => "fontFamily",
            Some("cubicBezier") => "transitionTimingFunction",
            _ if group == "Type" => "fontSize",
            _ => match group {
                "Color" => "colors",
                "Space" => "spacing",
                "Radius" => "borderRadius",
                "Motion" => "transitionDuration",
                _ => continue,
            },
        };
        let name = t.id.split('.').skip(1).collect::<Vec<_>>().join("-");
        if let Value::Object(o) = extend
            .entry(key)
            .or_insert_with(|| Value::Object(Map::new()))
        {
            o.insert(name, Value::String(format!("var({})", css_var_name(&t.id))));
        }
    }
    let json = js::stringify(&Value::Object(extend), 2).replace('\n', "\n    ");
    format!("/** @type {{import('tailwindcss').Config}} */\nexport default {{\n  theme: {{\n    extend: {json},\n  }},\n}};\n")
}

/// W3C Design Tokens (DTCG) JSON: nested groups, $type and $value; other themes under $extensions.
pub fn tokens_json(ds: &DesignSystemData) -> String {
    let mut root = Map::new();
    let first = ds.themes.first().map_or("light", String::as_str);
    for t in &ds.tokens {
        let path: Vec<&str> = t.id.split('.').collect();
        let mut node = &mut root;
        for seg in &path[..path.len() - 1] {
            let next = node
                .entry(seg.to_string())
                .or_insert_with(|| Value::Object(Map::new()));
            if !next.is_object() {
                *next = Value::Object(Map::new());
            }
            node = next.as_object_mut().expect("object");
        }
        let mut entry = Map::new();
        if let Some(ty) = token_type(ds, t) {
            entry.insert("$type".into(), Value::String(ty.into()));
        }
        let value = match &t.alias {
            Some(a) => Some(format!("{{{a}}}")),
            None => own_value(ds, t, first).map(str::to_string),
        };
        if let Some(v) = value {
            entry.insert("$value".into(), Value::String(v));
        }
        if let Some(TokenValue::Themes(m)) = &t.value {
            let themes: Map<String, Value> = ds
                .themes
                .iter()
                .skip(1)
                .filter_map(|th| m.get(th).map(|v| (th.clone(), v.clone())))
                .collect();
            if !themes.is_empty() {
                let mut ext = Map::new();
                ext.insert("me.pokki.themes".into(), Value::Object(themes));
                entry.insert("$extensions".into(), Value::Object(ext));
            }
        }
        if let Some(d) = t.description.as_ref().filter(|d| !d.is_empty()) {
            entry.insert("$description".into(), Value::String(d.clone()));
        }
        node.insert(path[path.len() - 1].to_string(), Value::Object(entry));
    }
    format!("{}\n", js::stringify(&Value::Object(root), 2))
}

// --- contrast -----------------------------------------------------------------------------------

/// #rgb, #rgba, #rrggbb or #rrggbbaa as [r, g, b] 0-255; None for anything else.
pub fn hex_to_rgb(hex: &str) -> Option<[f64; 3]> {
    let h = js::trim(hex).strip_prefix('#')?;
    if ![3, 4, 6, 8].contains(&h.len()) || !h.chars().all(|c| c.is_ascii_hexdigit()) {
        return None;
    }
    let full: String = if h.len() <= 4 {
        h[..3].chars().flat_map(|c| [c, c]).collect()
    } else {
        h[..6].to_string()
    };
    let ch = |i: usize| u8::from_str_radix(&full[i..i + 2], 16).unwrap_or(0) as f64;
    Some([ch(0), ch(2), ch(4)])
}

fn luminance(c: [f64; 3]) -> f64 {
    let ch = |v: f64| {
        let s = v / 255.0;
        if s <= 0.03928 {
            s / 12.92
        } else {
            ((s + 0.055) / 1.055).powf(2.4)
        }
    };
    0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2])
}

/// WCAG 2 contrast ratio of two hex colors, 1 to 21; None when either is not hex.
pub fn contrast_ratio(a: &str, b: &str) -> Option<f64> {
    let (x, y) = (luminance(hex_to_rgb(a)?), luminance(hex_to_rgb(b)?));
    Some((x.max(y) + 0.05) / (x.min(y) + 0.05))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct ContrastCheck {
    pub fg: String,
    pub bg: String,
    pub ratio: f64,
    pub level: &'static str,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub theme: Option<String>,
}

/// Text pairs by convention: foreground on background, muted on card and background, and each X-fg on X.
pub fn contrast_checks(ds: &DesignSystemData, theme: &str) -> Vec<ContrastCheck> {
    let has = |id: &str| ds.tokens.iter().any(|t| t.id == id);
    let mut pairs: Vec<(String, String)> = Vec::new();
    let mut add = |fg: &str, bg: &str| {
        if has(fg) && has(bg) {
            pairs.push((fg.into(), bg.into()));
        }
    };
    add("color.foreground", "color.background");
    add("color.muted", "color.card");
    add("color.muted", "color.background");
    add("color.foreground", "color.card");
    for t in &ds.tokens {
        if let Some(bg) = t.id.strip_suffix("-fg") {
            add(&t.id, bg);
        }
    }
    pairs
        .into_iter()
        .filter_map(|(fg, bg)| {
            let ratio = contrast_ratio(
                &resolve_token(ds, &fg, theme).unwrap_or_default(),
                &resolve_token(ds, &bg, theme).unwrap_or_default(),
            )?;
            let level = if ratio >= 7.0 {
                "AAA"
            } else if ratio >= 4.5 {
                "AA"
            } else if ratio >= 3.0 {
                "AA large"
            } else {
                "fail"
            };
            Some(ContrastCheck {
                fg,
                bg,
                ratio: js::round(ratio * 100.0) / 100.0,
                level,
                theme: None,
            })
        })
        .collect()
}

// --- importing tokens.css -----------------------------------------------------------------------

fn skip_space(s: &str) -> &str {
    s.trim_start_matches(is_space)
}

/// /^-?[\d.]+<suffix>$/ for one of the suffixes.
fn numeric_with(v: &str, suffixes: &[&str]) -> bool {
    let v = v.strip_prefix('-').unwrap_or(v);
    suffixes.iter().any(|sfx| {
        v.strip_suffix(sfx)
            .is_some_and(|n| !n.is_empty() && n.chars().all(|c| c.is_ascii_digit() || c == '.'))
    })
}

fn infer_type(name: &str, value: &str) -> Option<&'static str> {
    let v = js::trim(value);
    let alpha = |s: &str| {
        s.chars()
            .any(|c| c.is_ascii_alphabetic() || c == '\'' || c == '"')
    };
    let hundreds =
        v.len() == 3 && v.starts_with(|c: char| ('1'..='9').contains(&c)) && v.ends_with("00");
    if is_css_color(v) {
        Some("color")
    } else if name.starts_with("fontweight")
        || name.starts_with("font-weight")
        || name.starts_with("weight")
        || hundreds
    {
        Some("fontWeight")
    } else if name.starts_with("font") && alpha(v) {
        Some("fontFamily")
    } else if numeric_with(v, &["ms", "s"]) {
        Some("duration")
    } else if v.starts_with("cubic-bezier(") {
        Some("cubicBezier")
    } else if numeric_with(v, &["px", "rem", "em", "%", "vh", "vw"]) {
        Some("dimension")
    } else if numeric_with(v, &[""]) {
        Some("number")
    } else if name.starts_with("shadow") {
        Some("shadow")
    } else {
        None
    }
}

/// "--color-cta" -> "color.cta" (the first dash becomes the group dot).
fn token_id_of(prop: &str) -> String {
    let name = prop.strip_prefix("--").unwrap_or(prop).to_lowercase();
    match name.find('-') {
        Some(i) if i > 0 => format!("{}.{}", &name[..i], &name[i + 1..]),
        _ => format!("token.{name}"),
    }
}

/// var(--x) when the whole value is one (case-insensitive), the --x inside.
fn var_ref(v: &str) -> Option<&str> {
    let inner = v.get(..4).filter(|p| p.eq_ignore_ascii_case("var("))?;
    let name = v[inner.len()..].strip_suffix(')')?;
    let body = name.strip_prefix("--")?;
    (!body.is_empty() && body.chars().all(|c| c.is_ascii_alphanumeric() || c == '-'))
        .then_some(name)
}

/// One "--name: value" declaration (regex /^\s*(--[a-z0-9-]+)\s*:\s*([\s\S]+?)\s*$/i).
fn declaration(decl: &str) -> Option<(&str, String)> {
    let d = skip_space(decl);
    let body = d.strip_prefix("--")?;
    let n = body.len()
        - body
            .trim_start_matches(|c: char| c.is_ascii_alphanumeric() || c == '-')
            .len();
    if n == 0 {
        return None;
    }
    let rest = skip_space(&body[n..]).strip_prefix(':')?;
    let value = js::trim(rest);
    let value = if !value.is_empty() {
        value.to_string()
    } else {
        // All blank: the lazy group still takes one character, the last one.
        rest.chars().last()?.to_string()
    };
    Some((&d[..n + 2], value))
}

/// The block's theme from its selector (.name or [data-theme=name]), if it names one.
fn named_theme(sel: &str) -> Option<String> {
    let name = |s: &str| {
        let n = s.len()
            - s.trim_start_matches(|c: char| {
                c.is_ascii_lowercase() || c.is_ascii_digit() || c == '-'
            })
            .len();
        s.starts_with(|c: char| c.is_ascii_lowercase())
            .then(|| s[..n].to_string())
    };
    for (i, c) in sel.char_indices() {
        let rest = &sel[i..];
        if c == '.' {
            if let Some(n) = name(&rest[1..]) {
                return Some(n);
            }
        } else if let Some(r) = rest.strip_prefix("[data-theme=") {
            let r = r.strip_prefix(['"', '\'']).unwrap_or(r);
            if let Some(n) = name(r) {
                let after = &r[n.len()..];
                if after
                    .strip_prefix(['"', '\''])
                    .unwrap_or(after)
                    .starts_with(']')
                {
                    return Some(n);
                }
            }
        }
    }
    None
}

fn dark_media(window: &str) -> bool {
    window
        .match_indices("prefers-color-scheme:")
        .any(|(i, m)| skip_space(&window[i + m.len()..]).starts_with("dark"))
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct TokensCss {
    pub themes: Vec<String>,
    pub tokens: Vec<DesignToken>,
}

/// Tokens from a tokens.css: custom properties in :root are the first theme; a .name, [data-theme=name]
/// or prefers-color-scheme: dark block gives that theme's values. var(--x) values become aliases.
pub fn parse_tokens_css(css: &str) -> TokensCss {
    // Comments out: /\/\*[\s\S]*?\*\//g
    let mut clean = String::new();
    let mut rest = css;
    while let Some(i) = rest.find("/*") {
        match rest[i + 2..].find("*/") {
            Some(j) => {
                clean.push_str(&rest[..i]);
                rest = &rest[i + 2 + j + 2..];
            }
            None => break,
        }
    }
    clean.push_str(rest);

    let mut themes = vec!["light".to_string()];
    let mut values: Vec<(String, Map<String, Value>)> = Vec::new();
    // Blocks: /([^{}]+)\{([^{}]*)\}/g
    let mut p = 0;
    while p < clean.len() {
        let Some(q) = clean[p..].find(['{', '}']).map(|q| p + q) else {
            break;
        };
        if q == p || clean.as_bytes()[q] == b'}' {
            p = q + 1;
            continue;
        }
        let Some(r) = clean[q + 1..].find(['{', '}']).map(|r| q + 1 + r) else {
            break;
        };
        if clean.as_bytes()[r] == b'{' {
            p = q + 1;
            continue;
        }
        let selector = js::trim(&clean[p..q]);
        let at = len16(&clean[..p]);
        let window = slice16(&clean, at.saturating_sub(80), at + len16(selector));
        let dark = dark_media(&window);
        let theme = if (selector.contains(":root") || selector == "html") && !dark {
            Some("light".to_string())
        } else {
            named_theme(selector).or_else(|| dark.then(|| "dark".to_string()))
        };
        if let Some(theme) = theme {
            if !themes.contains(&theme) {
                themes.push(theme.clone());
            }
            for decl in clean[q + 1..r].split(';') {
                let Some((prop, value)) = declaration(decl) else {
                    continue;
                };
                let id = token_id_of(prop);
                let i = match values.iter().position(|(k, _)| *k == id) {
                    Some(i) => i,
                    None => {
                        values.push((id, Map::new()));
                        values.len() - 1
                    }
                };
                values[i].1.insert(theme.clone(), Value::String(value));
            }
        }
        p = r + 1;
    }

    let mut tokens = Vec::new();
    for (id, per) in values {
        if !is_token_id(&id) {
            continue;
        }
        let first = per
            .get("light")
            .or_else(|| per.values().next())
            .and_then(Value::as_str)
            .unwrap_or("")
            .to_string();
        if let (Some(alias), 1) = (var_ref(&first), per.len()) {
            tokens.push(DesignToken {
                id,
                alias: Some(token_id_of(alias)),
                ..Default::default()
            });
            continue;
        }
        let all_same = per.values().all(|v| v.as_str() == Some(&first));
        let r#type = infer_type(&id.replacen('.', "-", 1), &first).map(str::to_string);
        let value = if all_same {
            TokenValue::One(first)
        } else {
            TokenValue::Themes(per)
        };
        tokens.push(DesignToken {
            id,
            r#type,
            value: Some(value),
            ..Default::default()
        });
    }
    TokensCss { themes, tokens }
}

// --- drift --------------------------------------------------------------------------------------

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct OffColor {
    pub value: String,
    pub count: u64,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub nearest: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub distance: Option<f64>,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct DriftReport {
    pub off_colors: Vec<OffColor>,
    pub off_fonts: Vec<String>,
    pub contrast: Vec<ContrastCheck>,
}

/// /#[0-9a-f]{3,8}\b/gi: a hex run of 3 to 8 not followed by a word character.
fn hex_colors(src: &str) -> Vec<String> {
    let mut out = Vec::new();
    for (i, _) in src.match_indices('#') {
        let run = &src[i + 1..];
        let n = run.len()
            - run
                .trim_start_matches(|c: char| c.is_ascii_hexdigit())
                .len();
        let word_after = run[n..].starts_with(|c: char| c.is_ascii_alphanumeric() || c == '_');
        if (3..=8).contains(&n) && !word_after {
            out.push(src[i..i + 1 + n].to_ascii_lowercase());
        }
    }
    out
}

/// /font-family\s*:\s*([^;}\n]+)/gi: the declared value of each font-family.
fn font_families(src: &str) -> Vec<String> {
    let lower = src.to_ascii_lowercase();
    let mut out = Vec::new();
    let mut from = 0;
    while let Some(i) = lower[from..].find("font-family").map(|i| from + i) {
        from = i + 1;
        let Some(after) = skip_space(&src[i + 11..]).strip_prefix(':') else {
            continue;
        };
        let start = src.len() - after.len();
        let stop = |c: char| c == ';' || c == '}' || c == '\n';
        // \s* then the value; when the value would be empty, backtrack into the blanks.
        let mut q = start + (after.len() - skip_space(after).len());
        loop {
            let run = src[q..].find(stop).map_or(src.len(), |e| q + e);
            if run > q {
                out.push(src[q..run].to_string());
                from = run;
                break;
            }
            match src[start..q].char_indices().next_back() {
                Some((k, _)) => q = start + k,
                None => break,
            }
        }
    }
    out
}

/// Colors and fonts used in a pokki's HTML/CSS that the system does not define, and contrast pairs under AA.
pub fn check_drift(ds: &DesignSystemData, sources: &[String]) -> DriftReport {
    let mut palette: Vec<(&str, [f64; 3], String)> = Vec::new();
    for t in &ds.tokens {
        for theme in &ds.themes {
            if let Some(v) = resolve_token(ds, &t.id, theme) {
                if let Some(rgb) = hex_to_rgb(&v) {
                    palette.push((&t.id, rgb, v.to_lowercase()));
                }
            }
        }
    }
    let mut counts: Vec<(String, u64)> = Vec::new();
    let mut fonts: Vec<String> = Vec::new();
    for src in sources {
        for hex in hex_colors(src) {
            if hex_to_rgb(&hex).is_some() && !palette.iter().any(|p| p.2 == hex) {
                match counts.iter_mut().find(|c| c.0 == hex) {
                    Some(c) => c.1 += 1,
                    None => counts.push((hex, 1)),
                }
            }
        }
        for decl in font_families(src) {
            let first = js::trim(decl.split(',').next().unwrap_or(""));
            // A quoted name runs to its closing quote; a bare one stops at any quote (the end of a style="" attribute).
            let family = match first.chars().next() {
                Some(q @ ('\'' | '"')) => js::trim(first[1..].split(q).next().unwrap_or("")),
                _ => js::trim(first.split(['\'', '"']).next().unwrap_or("")),
            };
            if !family.is_empty()
                && !family.starts_with("var(")
                && !fonts.iter().any(|f| f == family)
            {
                fonts.push(family.to_string());
            }
        }
    }
    let first_theme = ds.themes.first().map_or("", String::as_str);
    let family_tokens: Vec<String> = ds
        .tokens
        .iter()
        .filter(|t| token_type(ds, t) == Some("fontFamily"))
        .filter_map(|t| resolve_token(ds, &t.id, first_theme).filter(|v| !v.is_empty()))
        .flat_map(|v| {
            v.split(',')
                .map(|f| strip_quotes(js::trim(f)).to_lowercase())
                .collect::<Vec<_>>()
        })
        .collect();
    let mut off_colors: Vec<OffColor> = counts
        .into_iter()
        .map(|(value, count)| {
            let rgb = hex_to_rgb(&value).unwrap_or_default();
            let mut best: Option<(&str, f64)> = None;
            for p in &palette {
                let d = ((rgb[0] - p.1[0]).powi(2)
                    + (rgb[1] - p.1[1]).powi(2)
                    + (rgb[2] - p.1[2]).powi(2))
                .sqrt();
                if best.is_none_or(|b| d < b.1) {
                    best = Some((p.0, d));
                }
            }
            OffColor {
                value,
                count,
                nearest: best.map(|b| b.0.to_string()),
                distance: best.map(|b| js::round(b.1)),
            }
        })
        .collect();
    off_colors.sort_by_key(|c| std::cmp::Reverse(c.count));
    DriftReport {
        off_colors,
        off_fonts: fonts
            .into_iter()
            .filter(|f| !family_tokens.contains(&f.to_lowercase()))
            .collect(),
        contrast: ds
            .themes
            .iter()
            .flat_map(|theme| {
                contrast_checks(ds, theme)
                    .into_iter()
                    .filter(|c| c.level != "AAA" && c.level != "AA")
                    .map(|c| ContrastCheck {
                        theme: Some(theme.clone()),
                        ..c
                    })
            })
            .collect(),
    }
}

/// .replace(/^['"]|['"]$/g, '')
fn strip_quotes(s: &str) -> &str {
    let s = s.strip_prefix(['\'', '"']).unwrap_or(s);
    s.strip_suffix(['\'', '"']).unwrap_or(s)
}

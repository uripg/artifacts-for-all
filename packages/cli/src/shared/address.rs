//! Port of packages/shared/src/address.ts. One address format for reads and writes:
//!   <id>[/<child id>…][#<kind>-<key>][!<cell>][:L<start>[-L<end>]]
//! e.g. 3f2b8a52, 3f2b/9c1d, #node-n1, 3f2b#file-src/app.ts:L12-L30, 3f2b#sheet-s1!B4.

use serde::Serialize;

use crate::js::{self, len16};

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Anchor {
    pub kind: String,
    pub key: String,
}

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Lines {
    pub start: u64,
    pub end: u64,
}

#[derive(Debug, Clone, PartialEq, Default, Serialize)]
pub struct PokkiAddress {
    pub ids: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub lines: Option<Lines>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub cell: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub anchor: Option<Anchor>,
}

fn digits(s: &str) -> bool {
    !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit())
}

fn int(s: &str) -> u64 {
    s.bytes().fold(0u64, |a, b| {
        a.saturating_mul(10).saturating_add((b - b'0') as u64)
    })
}

/// /^[0-9a-f][0-9a-f-]{3,35}$/
fn id_segment(s: &str) -> bool {
    let n = s.len();
    (4..=36).contains(&n)
        && s.starts_with(|c: char| c.is_ascii_digit() || ('a'..='f').contains(&c))
        && s.chars()
            .all(|c| c.is_ascii_digit() || ('a'..='f').contains(&c) || c == '-')
}

/// [A-Za-z]{1,3}\d{1,7}
fn cell_ref(s: &str) -> bool {
    let letters = s.len()
        - s.trim_start_matches(|c: char| c.is_ascii_alphabetic())
            .len();
    (1..=3).contains(&letters) && digits(&s[letters..]) && s.len() - letters <= 7
}

fn is_line_end(c: char) -> bool {
    matches!(c, '\n' | '\r' | '\u{2028}' | '\u{2029}')
}

pub fn parse_address(input: &str) -> Result<PokkiAddress, String> {
    // Agent-view addresses come wrapped as {#kind-key}.
    let mut rest = js::trim(input).to_string();
    if let Some(p) = rest.find("{#") {
        if let Some(q) = rest[p..].find('}').map(|q| p + q) {
            rest = format!("{}{}{}", &rest[..p], &rest[p + 1..q], &rest[q + 1..]);
        }
    }
    let mut out = PokkiAddress::default();
    // /:L(\d+)(?:-L?(\d+))?$/
    let lines = rest.match_indices(":L").find_map(|(i, _)| {
        let tail = &rest[i + 2..];
        let (a, b) = match tail.split_once('-') {
            Some((a, b)) => (a, Some(b.strip_prefix('L').unwrap_or(b))),
            None => (tail, None),
        };
        (digits(a) && b.is_none_or(digits)).then(|| (i, int(a), b.map(int)))
    });
    if let Some((i, start, end)) = lines {
        let end = end.unwrap_or(start);
        if start < 1 || end < start {
            return Err(format!("Bad line range in \"{input}\""));
        }
        out.lines = Some(Lines { start, end });
        rest.truncate(i);
    }
    let (path, frag) = match rest.find('#') {
        Some(h) => (&rest[..h], Some(&rest[h + 1..])),
        None => (rest.as_str(), None),
    };
    if let Some(frag) = frag {
        let mut frag = frag;
        // /!([A-Za-z]{1,3}\d{1,7}(?::[A-Za-z]{1,3}\d{1,7})?)$/
        let cell = frag.match_indices('!').find_map(|(i, _)| {
            let c = &frag[i + 1..];
            let ok = match c.split_once(':') {
                Some((a, b)) => cell_ref(a) && cell_ref(b),
                None => cell_ref(c),
            };
            ok.then_some(i)
        });
        if let Some(i) = cell {
            out.cell = Some(frag[i + 1..].to_uppercase());
            frag = &frag[..i];
        }
        // /^([a-z]+)-(.+)$/
        let kind_len = frag.len()
            - frag
                .trim_start_matches(|c: char| c.is_ascii_lowercase())
                .len();
        let key = frag[kind_len..]
            .strip_prefix('-')
            .filter(|k| !k.is_empty() && !k.contains(is_line_end));
        let (Some(key), true) = (key, kind_len > 0) else {
            return Err(format!(
                "Bad anchor \"#{frag}\" in \"{input}\" (expected #kind-key, e.g. #node-n1)"
            ));
        };
        let anchor = Anchor {
            kind: frag[..kind_len].to_string(),
            key: key.to_string(),
        };
        if let Some(cell) = &out.cell {
            if anchor.kind != "sheet" {
                return Err(format!("A cell (!{cell}) needs a #sheet- anchor"));
            }
        }
        out.anchor = Some(anchor);
    }
    if !path.is_empty() {
        for seg in path.split('/') {
            let id = seg.to_lowercase();
            if !id_segment(&id) {
                return Err(format!(
                    "Bad pokki id \"{seg}\" in \"{input}\" (a full id or its first 4+ characters)"
                ));
            }
            out.ids.push(id);
        }
    }
    if out.ids.is_empty() && out.anchor.is_none() {
        return Err(format!("Empty address \"{input}\""));
    }
    Ok(out)
}

#[derive(Debug, Clone, PartialEq)]
pub enum Resolved {
    Id(String),
    Error { error: String, matches: Vec<String> },
}

fn is_uuid(t: &str) -> bool {
    let parts: Vec<&str> = t.split('-').collect();
    parts.len() == 5
        && parts.iter().zip([8, 4, 4, 4, 12]).all(|(p, n)| {
            p.len() == n
                && p.chars()
                    .all(|c| c.is_ascii_digit() || ('a'..='f').contains(&c))
        })
}

/// A full id passes through; a prefix must match exactly one candidate.
pub fn resolve_prefix(token: &str, candidates: &[String]) -> Resolved {
    let t = token.to_lowercase();
    if is_uuid(&t) {
        return Resolved::Id(t);
    }
    if len16(&t) < 4 {
        return Resolved::Error {
            error: format!("\"{token}\" is too short: use 4 or more characters of the id"),
            matches: vec![],
        };
    }
    let mut matches: Vec<String> = Vec::new();
    for c in candidates.iter().map(|c| c.to_lowercase()) {
        if c.starts_with(&t) && !matches.contains(&c) {
            matches.push(c);
        }
    }
    matches.sort_by(|a, b| a.encode_utf16().cmp(b.encode_utf16()));
    match matches.len() {
        1 => Resolved::Id(matches.remove(0)),
        0 => Resolved::Error { error: format!("No pokki of yours starts with \"{token}\" (prefixes resolve only among your own pokkis; use the full id)"), matches },
        n => Resolved::Error { error: format!("\"{token}\" matches {n} pokkis; use more characters"), matches },
    }
}

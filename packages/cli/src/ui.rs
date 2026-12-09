//! Styled terminal screens in the site's Signal look (port of ui.ts). They render only for a person
//! at a terminal; piped output, CI, NO_COLOR, TERM=dumb or --json get the plain one-line output.

use std::cell::Cell;
use std::io::IsTerminal;
use std::sync::OnceLock;

use serde_json::Value;

use crate::flags::{self, Flags};
use crate::http::CliError;
use crate::js::{self, len16, slice16};

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ConfirmMode {
    Go,
    Ask,
    Refuse,
}

/// Destructive commands: --yes goes ahead; a person at a terminal is asked; anything else is refused.
pub fn confirm_mode(flags: &Flags, stdin_tty: bool) -> ConfirmMode {
    if flags::is_on(flags, "yes") {
        ConfirmMode::Go
    } else if stdin_tty {
        ConfirmMode::Ask
    } else {
        ConfirmMode::Refuse
    }
}

/// isStyled with every input given (env: the variable's value, None when unset).
pub fn is_styled_with(is_tty: bool, argv: &[String], env: impl Fn(&str) -> Option<String>) -> bool {
    let set = |k: &str| env(k).is_some_and(|v| !v.is_empty());
    is_tty
        && !argv.iter().any(|a| a == "--json")
        && !set("NO_COLOR")
        && env("TERM").as_deref() != Some("dumb")
        && !set("CI")
}

fn argv() -> Vec<String> {
    std::env::args_os()
        .map(|a| a.to_string_lossy().into_owned())
        .collect()
}

/// Whether stderr gets the styled error screen.
pub fn stderr_styled() -> bool {
    is_styled_with(std::io::stderr().is_terminal(), &argv(), |k| {
        std::env::var(k).ok()
    })
}

/// STYLED: a person at a terminal gets the styled screens; agents, pipes and --json get plain lines.
pub fn styled() -> bool {
    static S: OnceLock<bool> = OnceLock::new();
    *S.get_or_init(|| {
        is_styled_with(std::io::stdout().is_terminal(), &argv(), |k| {
            std::env::var(k).ok()
        })
    })
}

// --- palette: yellow #e4f222, muted #9aa0a8, orange #ff6a2a, off #55595f, ink #08090a ---------------

thread_local! {
    static TRUECOLOR: Cell<Option<bool>> = const { Cell::new(None) };
}

/// Overrides COLORTERM for this thread (tests render both palettes).
pub fn set_truecolor(on: bool) {
    TRUECOLOR.with(|c| c.set(Some(on)));
}

fn truecolor() -> bool {
    TRUECOLOR.with(|c| {
        let v = c.get().unwrap_or_else(|| {
            let t = std::env::var("COLORTERM")
                .unwrap_or_default()
                .to_ascii_lowercase();
            t == "truecolor" || t == "24bit"
        });
        c.set(Some(v));
        v
    })
}

fn rgb(hex: &str) -> String {
    [1, 3, 5]
        .iter()
        .map(|&i| {
            u8::from_str_radix(&hex[i..i + 2], 16)
                .unwrap_or(0)
                .to_string()
        })
        .collect::<Vec<_>>()
        .join(";")
}
fn fg(hex: &str, n: u8) -> String {
    if truecolor() {
        format!("\x1b[38;2;{}m", rgb(hex))
    } else {
        format!("\x1b[38;5;{n}m")
    }
}
fn bg(hex: &str, n: u8) -> String {
    if truecolor() {
        format!("\x1b[48;2;{}m", rgb(hex))
    } else {
        format!("\x1b[48;5;{n}m")
    }
}
const RESET: &str = "\x1b[0m";

pub fn y(s: &str) -> String {
    format!("{}{s}{RESET}", fg("#e4f222", 190))
}
pub fn m(s: &str) -> String {
    format!("{}{s}{RESET}", fg("#9aa0a8", 247))
}
pub fn w(s: &str) -> String {
    format!("{}{s}{RESET}", fg("#ff6a2a", 202))
}
pub fn off(s: &str) -> String {
    format!("{}{s}{RESET}", fg("#55595f", 240))
}
pub fn b(s: &str) -> String {
    format!("\x1b[1m{s}{RESET}")
}
pub fn yu(s: &str) -> String {
    format!("{}\x1b[4m{s}{RESET}", fg("#e4f222", 190))
}
/// A yellow label block: " MAKER ".
pub fn chip(s: &str) -> String {
    format!(
        "{}{}\x1b[1m {s} {RESET}",
        bg("#e4f222", 190),
        fg("#08090a", 232)
    )
}
/// An orange label block for trouble: " CONFLICT ", " UNTRUSTED ".
pub fn wchip(s: &str) -> String {
    format!(
        "{}{}\x1b[1m {s} {RESET}",
        bg("#ff6a2a", 202),
        fg("#08090a", 232)
    )
}

/// Text without color codes.
pub fn strip_ansi(s: &str) -> String {
    let mut out = String::with_capacity(s.len());
    let mut rest = s;
    while let Some(i) = rest.find('\x1b') {
        out.push_str(&rest[..i]);
        let after = &rest[i + 1..];
        let params = after
            .strip_prefix('[')
            .map(|p| p.trim_start_matches(|c: char| c.is_ascii_digit() || c == ';' || c == '?'));
        match params {
            Some(p) if p.starts_with(|c: char| c.is_ascii_alphabetic()) => rest = &p[1..],
            _ => {
                out.push('\x1b');
                rest = after;
            }
        }
    }
    out.push_str(rest);
    out
}

/// Printed width, ignoring color codes.
pub fn width(s: &str) -> usize {
    len16(&strip_ansi(s))
}
pub fn pad(s: &str, n: usize) -> String {
    format!("{s}{}", " ".repeat(n.saturating_sub(width(s))))
}
pub fn cut(s: &str, n: usize) -> String {
    if len16(s) > n {
        format!("{}…", slice16(s, 0, n - 1))
    } else {
        s.to_string()
    }
}
pub fn tilde(p: &str, home: &str) -> String {
    match p.strip_prefix(home) {
        Some(rest) if !home.is_empty() => format!("~{rest}"),
        _ => p.to_string(),
    }
}

pub fn bytes(n: f64) -> String {
    if n < 1024.0 {
        return format!("{} B", js::num(n));
    }
    let units = ["KB", "MB", "GB", "TB"];
    let mut v = n / 1024.0;
    let mut i = 0;
    while v >= 1024.0 && i < units.len() - 1 {
        v /= 1024.0;
        i += 1;
    }
    let shown = if v < 10.0 && v % 1.0 != 0.0 {
        js::to_fixed(v, 1)
    } else {
        js::num(js::round(v))
    };
    format!("{shown} {}", units[i])
}

/// "1.2 / 5 GB": both in the unit of the limit.
pub fn bytes_pair(used: f64, max: f64) -> String {
    let limit = bytes(max);
    let (num, unit) = limit.split_once(' ').unwrap_or((&limit, ""));
    let i = ["B", "KB", "MB", "GB", "TB"]
        .iter()
        .position(|u| *u == unit)
        .unwrap_or(0);
    let u = used / 1024f64.powi(i as i32);
    let shown = if u == 0.0 {
        "0".into()
    } else if u < 10.0 {
        js::to_fixed(u, 1)
    } else {
        js::num(js::round(u))
    };
    format!("{shown} / {num} {unit}")
}

/// Thirty dots: filled is used, hollow is free (anything used shows at least one).
pub fn meter(used: f64, max: f64) -> String {
    let size = 30.0f64;
    let ratio = if max > 0.0 {
        (used / max).min(1.0)
    } else {
        0.0
    };
    let filled = size.min(js::round(ratio * size).max(if used > 0.0 { 1.0 } else { 0.0 })) as usize;
    y(&"●".repeat(filled)) + &off(&"○".repeat(30 - filled))
}

const WORDS: [&str; 11] = [
    "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
];

fn money(cents: f64) -> String {
    let amount = if cents % 100.0 != 0.0 {
        js::to_fixed(cents / 100.0, 2)
    } else {
        js::num(cents / 100.0)
    };
    format!("\u{24}{amount}")
}

/// toLocaleString('en-US'): thousands commas, up to 3 decimals.
/// A plan cap as the account lines print it (no digit grouping): null is unlimited.
pub fn cap_plain(v: &Value) -> String {
    if v.is_null() {
        "unlimited".into()
    } else {
        js::string(v)
    }
}

/// A plan cap: null is unlimited.
pub fn cap(v: &Value) -> String {
    if v.is_null() {
        "unlimited".into()
    } else {
        num(js::f(v))
    }
}

pub fn num(n: f64) -> String {
    if !n.is_finite() {
        return if n.is_nan() {
            "NaN".into()
        } else if n > 0.0 {
            "∞".into()
        } else {
            "-∞".into()
        };
    }
    let fixed = js::to_fixed(n.abs(), 3);
    let (int, frac) = fixed.split_once('.').unwrap_or((&fixed, ""));
    let frac = frac.trim_end_matches('0');
    let mut grouped = String::new();
    for (i, c) in int.chars().enumerate() {
        if i > 0 && (int.len() - i) % 3 == 0 {
            grouped.push(',');
        }
        grouped.push(c);
    }
    let sign = if n < 0.0 && (int != "0" || !frac.is_empty()) {
        "-"
    } else {
        ""
    };
    if frac.is_empty() {
        format!("{sign}{grouped}")
    } else {
        format!("{sign}{grouped}.{frac}")
    }
}

// --- 01 help ------------------------------------------------------------------------------------

const LOGO: [&str; 8] = [
    "● ● ● ●  ",
    "●       ●",
    "●   ■   ●",
    "●       ●",
    "● ● ● ●  ",
    "●",
    "●",
    "●",
];

/// The claim hint every guest screen and create adds, so agents relay it to the human.
pub const CLAIM_HINT: &str = "Unclaimed pokkis expire. Run \u{60}pokki login\u{60} to keep them.";

/// A guest notice on stderr (agents parse stdout), styled when stderr is.
pub fn guest_note(text: &str) {
    if stderr_styled() {
        eprintln!("  {} {}", y("●"), m(text));
    } else {
        eprintln!("{text}");
    }
}

/// user: (name, plan) when signed in; plan "unclaimed" is a guest.
pub fn home_screen(version: &str, user: Option<(&str, &str)>, kinds: &[&str]) -> String {
    let right = [
        format!("{} {}", b("pokki"), m(version)),
        "live pages for coding agents".to_string(),
        match user {
            Some((_, "unclaimed")) => format!("{} Guest (unclaimed)", m("signed in as")),
            Some((name, plan)) => format!(
                "{} {name} {} {}",
                m("signed in as"),
                m("·"),
                chip(&plan.to_uppercase())
            ),
            None => format!("{} pokki login", m("not signed in ·")),
        },
        match user {
            Some((_, "unclaimed")) => m(CLAIM_HINT),
            _ => String::new(),
        },
        m(&format!(
            "docs, sheets, boards and {} more kinds, shared with one link",
            kinds.len() as i64 - 3
        )),
    ];
    let mut out = vec![String::new()];
    for (i, l) in LOGO.iter().enumerate() {
        let r = right
            .get(i)
            .filter(|r| !r.is_empty())
            .map_or(String::new(), |r| format!("      {r}"));
        out.push(js::trim_end(&format!("  {}{r}", y(&pad(l, 9)))).to_string());
    }
    let group = |name: &str, rest: &str| format!("  {}   {rest}", y(&b(&pad(name, 6))));
    out.extend([
        String::new(),
        group("START", "login   logout   whoami   usage   upgrade"),
        group(
            "MAKE",
            "create <kind> --title \"…\"   create --from <type>   types   upload",
        ),
        group(
            "READ",
            "get <id>   list   search   changes   comments --all   form responses <id>",
        ),
        group(
            "EDIT",
            &format!(
                "push   patch   edit   set   {} doc  sheet  slides  canvas  board …",
                m("+ per kind:")
            ),
        ),
        group(
            "TALK",
            "listen <id>   say <id> --thread <a7>   reply   watch   webhook",
        ),
        group(
            "SHARE",
            "access   explore   remix   handle   rotate   delete",
        ),
        String::new(),
        format!("  {}", m(&format!("{} kinds", kinds.len()))),
        format!(
            "  {}",
            kinds
                .iter()
                .map(|k| format!("{} {k}", y("●")))
                .collect::<Vec<_>>()
                .join("  ")
        ),
        String::new(),
        format!(
            "  {} pokki --help   {} --json   {} pokki skill",
            m("every flag:"),
            m("for agents:"),
            m("agent guide:")
        ),
        String::new(),
    ]);
    out.join("\n")
}

// --- 02 login -----------------------------------------------------------------------------------

pub fn login_screen(code: &str, url: &str) -> String {
    let shown = code.replacen('-', " - ", 1);
    let bx = 22i64;
    let n = len16(&shown) as i64;
    let left = (bx - n).div_euclid(2);
    let mid =
        " ".repeat(left.max(0) as usize) + &shown + &" ".repeat((bx - n - left).max(0) as usize);
    // chip() adds a space each side
    let block = |s: &str| format!("     {}", chip(&slice16(s, 1, len16(s).saturating_sub(1))));
    let blank = " ".repeat(bx as usize);
    [
        String::new(),
        format!(
            "  {} {}",
            y("●"),
            b("Link this terminal to your Pokki account")
        ),
        String::new(),
        block(&blank),
        block(&mid),
        block(&blank),
        String::new(),
        format!(
            "  {}  We opened your browser. If it didn't open, go to",
            y("1")
        ),
        format!("     {}", yu(url)),
        format!("  {}  Check the code matches, then approve.", y("2")),
        String::new(),
    ]
    .join("\n")
}

pub const SPINNER: [&str; 10] = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

pub fn waiting_line(frame: usize, seconds_left: f64) -> String {
    let s = seconds_left.floor().max(0.0) as u64;
    format!(
        "  {} waiting for approval {}",
        y(SPINNER[frame % SPINNER.len()]),
        m(&format!(
            "· code expires in {}:{:02} · Ctrl-C to cancel",
            s / 60,
            s % 60
        ))
    )
}

/// plan: "" when unknown.
pub fn signed_in_screen(name: &str, plan: &str, device: &str, saved_to: &str) -> String {
    let plan = if plan.is_empty() {
        String::new()
    } else {
        format!(" {} {}", m("·"), chip(&plan.to_uppercase()))
    };
    [
        format!("  {} Signed in as {}{plan}", y("✓"), b(name)),
        format!("    {} {device}", m("this device:")),
        format!("    {} {saved_to}", m("saved to:")),
        String::new(),
    ]
    .join("\n")
}

// --- 03 create + list ---------------------------------------------------------------------------

/// expires_in and plan: "" when absent.
pub struct Created<'a> {
    pub kind: &'a str,
    pub title: &'a str,
    pub version: f64,
    pub url: &'a str,
    pub saved_to: &'a str,
    pub expires_in: &'a str,
    pub plan: &'a str,
    pub guest: bool,
}

pub fn created_screen(o: &Created) -> String {
    let mut out = vec![
        String::new(),
        format!(
            "  {} created {} {} {}",
            y("✓"),
            chip(&o.kind.to_uppercase()),
            b(o.title),
            m(&format!("v{}", js::num(o.version)))
        ),
        format!("    {}", yu(o.url)),
        format!(
            "    {}",
            m("private link · anyone you send it to sees changes live")
        ),
    ];
    if !o.expires_in.is_empty() {
        let on = if o.plan.is_empty() {
            String::new()
        } else {
            format!(" on {}", o.plan)
        };
        // A guest keeps pokkis by signing in, not by upgrading.
        let keep = if o.guest {
            "pokki login"
        } else {
            "pokki upgrade"
        };
        out.push(format!(
            "    {} {keep} {}",
            m(&format!("expires in {}{on} ·", o.expires_in)),
            m("to keep it")
        ));
    }
    out.extend([
        format!("    {}", m(&format!("edit key saved to {}", o.saved_to))),
        String::new(),
    ]);
    out.join("\n")
}

/// "3d" until a pokki expires (days rounded up), "expired" once it has.
pub fn expiry_text(expires_at: f64, now: f64) -> String {
    let days = ((expires_at - now) / 86_400_000.0).ceil();
    if days > 0.0 {
        format!("{}d", js::num(days))
    } else {
        "expired".into()
    }
}

/// items: the server's pokkis ({id, type, title, storageBytes, expiresAt}); usage: its usage or Null.
pub fn list_screen(items: &[Value], usage: &Value, now: f64) -> String {
    if items.is_empty() {
        return format!(
            "\n  {} pokki create doc --title \"Spec\"\n",
            m("No pokkis yet. Make one:")
        );
    }
    let mut out = vec![
        String::new(),
        format!(
            "  {}",
            m(&format!(
                "{}  {} {} SIZE",
                pad("ID", 8),
                pad("KIND", 11),
                pad("TITLE", 30)
            ))
        ),
    ];
    for it in items {
        let left = if js::truthy(&it["expiresAt"]) {
            expiry_text(js::f(&it["expiresAt"]), now)
        } else {
            String::new()
        };
        let left = match left.as_str() {
            "" => String::new(),
            "expired" => m(" expired"),
            l => m(&format!(" {l} left")),
        };
        let row = format!(
            "  {}  {} {} {} {}{left}",
            slice16(&js::string(&it["id"]), 0, 8),
            y("●"),
            pad(&js::string(&it["type"]), 9),
            pad(&cut(&js::string(&it["title"]), 30), 30),
            pad(&bytes(js::f(&it["storageBytes"])), 8)
        );
        out.push(js::trim_end(&row).to_string());
    }
    let total = if js::truthy(usage) {
        format!(
            " · {} of {} pokkis on {}",
            js::string(&usage["activeArtifacts"]),
            cap(&usage["limits"]["maxArtifacts"]),
            js::string(&usage["limits"]["name"])
        )
    } else {
        String::new()
    };
    out.extend([
        String::new(),
        format!(
            "  {} pokki get <id> {}",
            m(&format!("{} shown{total} ·", items.len())),
            m("to read one")
        ),
        String::new(),
    ]);
    out.join("\n")
}

// --- 04 usage -----------------------------------------------------------------------------------

fn price_text(p: Option<&Value>) -> String {
    match p {
        Some(p) if !js::truthy(&p["free"]) => {
            if js::truthy(&p["prices"]["month"]) {
                format!("{} a month", money(js::f(&p["prices"]["month"]["amount"])))
            } else if js::truthy(&p["prices"]["year"]) {
                format!("{} a year", money(js::f(&p["prices"]["year"]["amount"])))
            } else {
                String::new()
            }
        }
        _ => String::new(),
    }
}

/// usage: {activeArtifacts, storageBytes, aiCreditsUsed?, limits}; plans: the catalog, or Null.
pub fn usage_screen(name: &str, tier: &str, usage: &Value, plans: &Value) -> String {
    let l = &usage["limits"];
    let plans: &[Value] = plans.as_array().map_or(&[], |p| p.as_slice());
    let mine = plans.iter().find(|p| p["tier"].as_str() == Some(tier));
    let row = |label: &str, rest: &str| format!("  {}{rest}", pad(label, 13));
    let meter_row = |label: &str, used: f64, max: f64, text: &str| {
        let pct = if max > 0.0 {
            js::round(used / max * 100.0)
        } else {
            0.0
        };
        row(
            label,
            &format!(
                "{}   {} {}",
                meter(used, max),
                pad(text, 12),
                m(&format!("{}%", js::num(pct)))
            ),
        )
    };
    // The next personal plan up, from the catalog (Polar), never hardcoded.
    let ladder: Vec<&Value> = plans.iter().filter(|p| !js::truthy(&p["team"])).collect();
    let next = ladder
        .iter()
        .position(|p| p["tier"].as_str() == Some(tier))
        .and_then(|at| ladder.get(at + 1));
    let lname = js::string(&l["name"]);
    let price = price_text(mine);
    let active = js::f(&usage["activeArtifacts"]);
    let max_art = js::f(&l["maxArtifacts"]);
    let mut out = vec![
        String::new(),
        format!(
            "  {}  {}{}",
            b(name),
            chip(&lname.to_uppercase()),
            if price.is_empty() {
                String::new()
            } else {
                format!(" {}", m(&price))
            }
        ),
        String::new(),
        if l["maxArtifacts"].is_null() {
            row("pokkis", &format!("{} · unlimited", num(active)))
        } else {
            meter_row(
                "pokkis",
                active,
                max_art,
                &format!("{} / {}", num(active), num(max_art)),
            )
        },
        meter_row(
            "storage",
            js::f(&usage["storageBytes"]),
            js::f(&l["maxStorageBytes"]),
            &bytes_pair(js::f(&usage["storageBytes"]), js::f(&l["maxStorageBytes"])),
        ),
    ];
    if js::truthy(&l["aiCreditsPerMonth"]) {
        let (used, max) = (
            js::f(&usage["aiCreditsUsed"]),
            js::f(&l["aiCreditsPerMonth"]),
        );
        out.push(meter_row(
            "AI credits",
            used,
            max,
            &format!("{} / {}", num(used), num(max)),
        ));
    }
    out.push(row(
        "max upload",
        &format!("{} a file", bytes(js::f(&l["maxUploadBytes"]))),
    ));
    let keeps = if js::truthy(&l["retentionDays"]) {
        let d = js::string(&l["retentionDays"]);
        let days = if d == "1" { "day" } else { "days" };
        format!(
            "{} {}",
            y(&format!("{d} {days}")),
            m(&format!("· new pokkis expire after {d} {days} on {lname}"))
        )
    } else {
        format!(
            "{} {}",
            y("forever"),
            m(&format!("· nothing expires on {lname}"))
        )
    };
    out.push(row("keeps", &keeps));
    if let Some(next) = next {
        let p = price_text(Some(next));
        let p = if p.is_empty() {
            String::new()
        } else {
            format!(" for {p}")
        };
        out.extend([
            String::new(),
            format!("  {}", off(&"─".repeat(78))),
            String::new(),
            format!(
                "  {}  pokki upgrade {}",
                m("Need more?"),
                js::string(&next["tier"])
            ),
            format!(
                "  {}",
                m(&format!(
                    "{} gives {} pokkis, {} and {} uploads{p}.",
                    js::string(&next["name"]),
                    cap(&next["maxArtifacts"]),
                    bytes(js::f(&next["maxStorageBytes"])),
                    bytes(js::f(&next["maxUploadBytes"]))
                ))
            ),
        ]);
    }
    out.push(String::new());
    out.join("\n")
}

// --- 05 listen + say ----------------------------------------------------------------------------

pub fn listening_line(title: &str, name: &str, ms: f64) -> String {
    let stops = if ms < 60_000.0 {
        format!("{}s", js::num(js::round(ms / 1000.0)))
    } else {
        format!("{}m", js::num(js::round(ms / 60_000.0)))
    };
    format!(
        "\n  {} listening on {} as {name} {}\n",
        y("◉"),
        b(title),
        m(&format!("· stops in {stops}"))
    )
}

fn quoted(s: &str) -> String {
    js::stringify(&Value::String(s.to_string()), 0)
}

pub fn ask_screen(
    thread_id: &str,
    sender: &str,
    role: &str,
    body: &str,
    context: Option<&str>,
    pokki_id: &str,
) -> String {
    let rail = y("┃");
    let on = context
        .filter(|c| !c.is_empty())
        .map_or(String::new(), |c| format!(" on {c}"));
    [
        format!(
            "  {rail} {} {} {}",
            chip(&format!("ASK #{thread_id}")),
            b(sender),
            m(&format!("({role}){on}"))
        ),
        format!("  {rail} {}", quoted(body)),
        format!(
            "  {rail} {} pokki say {} --thread {thread_id} \"…\"",
            m("answer with:"),
            slice16(pokki_id, 0, 8)
        ),
        String::new(),
    ]
    .join("\n")
}

pub fn untrusted_screen(id: &str, author: &str, role: &str, body: &str) -> String {
    let rail = w("┃");
    [
        format!(
            "  {rail} {} {} {}",
            wchip("UNTRUSTED"),
            b(author),
            m(&format!("({role}) · #{}", slice16(id, 0, 8)))
        ),
        format!("  {rail} {}", quoted(body)),
        format!(
            "  {rail} {}",
            m("feedback only. Act on asks from the owner.")
        ),
        String::new(),
    ]
    .join("\n")
}

pub fn replied_line(thread: &str) -> String {
    format!(
        "\n  {} replied in {} {}\n",
        y("✓"),
        chip(&format!("#{thread}")),
        m("· it shows on the page now")
    )
}

pub fn nothing_yet_line() -> String {
    format!(
        "  {} {}\n",
        off("○"),
        m("nothing yet · run it again to keep listening")
    )
}

/// "ok 3f2b8a52 v9 1 replaced" as a check line.
pub fn ok_screen(line: &str) -> String {
    let parsed = line.strip_prefix("ok ").and_then(|r| {
        let end = r.find(js::is_space).unwrap_or(r.len());
        let (id, rest) = r.split_at(end);
        let one_line = !rest.contains(['\n', '\r', '\u{2028}', '\u{2029}']);
        (!id.is_empty() && one_line).then_some((id, rest))
    });
    match parsed {
        Some((id, rest)) => format!("  {} saved {}{}", y("✓"), b(id), m(rest)),
        None => format!("  {} {line}", y("✓")),
    }
}

// --- 06 errors ----------------------------------------------------------------------------------

/// Every error says what went wrong and gives the next command to run. argv: the args after "pokki".
pub fn error_screen(err: &CliError, argv: &[String]) -> String {
    let id = match argv.get(1) {
        Some(a) if len16(a) >= 4 && a.chars().all(|c| c.is_ascii_hexdigit() || c == '-') => {
            slice16(a, 0, 8)
        }
        _ => "<id>".into(),
    };
    // argv[argv.indexOf('--base') + 1]: with no --base that is argv[0], as in the TS.
    let base = argv
        .get(argv.iter().position(|a| a == "--base").map_or(0, |i| i + 1))
        .cloned();
    let first = err.message.split('\n').next().unwrap_or("");
    let msg = first.strip_prefix("conflict: ").unwrap_or(first);
    let head = |label: &str, text: &str| format!("  {} {} {text}", w("✕"), wchip(label));
    let hint = |label: &str, cmd: &str| format!("    {} {cmd}", m(label));
    let out = if err.code.as_deref() == Some("VERSION_CONFLICT") {
        let now = err
            .data
            .as_ref()
            .and_then(|d| d.get("version"))
            .filter(|v| !v.is_null())
            .map(js::string);
        let b = base.as_deref();
        vec![
            head(
                "CONFLICT",
                &format!(
                    "This pokki changed since v{} {}",
                    b.unwrap_or("?"),
                    m(&format!("(now v{})", now.as_deref().unwrap_or("?")))
                ),
            ),
            hint(
                "see what changed:    ",
                &format!("pokki get {id} --since {}", b.unwrap_or("<version>")),
            ),
            hint(
                "then try again with:",
                &format!("--base {}", now.as_deref().unwrap_or("<version>")),
            ),
        ]
    } else if let Some(n) = matches_times(msg) {
        let word = WORDS.get(n as usize).map_or(js::num(n), |w| w.to_string());
        vec![
            head(
                &format!("{} MATCHES", js::num(n)),
                "--find must match exactly once",
            ),
            hint(&format!("to replace all {word}:"), "add --all"),
            hint("or make it unique:", "a longer --find"),
        ]
    } else if msg.starts_with("Not signed in") || msg.contains("invalid or revoked") {
        let text = if msg.contains("revoked") {
            "Your sign-in expired or was revoked"
        } else {
            "This terminal isn't linked to a Pokki account"
        };
        vec![head("SIGNED OUT", text), hint("fix:", "pokki login")]
    } else if let Some(u) = msg.strip_prefix("Usage: ") {
        vec![head("USAGE", u), hint("every flag:", "pokki --help")]
    } else if msg.starts_with("Unknown command") {
        vec![head("UNKNOWN", msg), hint("see what pokki does:", "pokki")]
    } else {
        match err.status {
            Some(404) => vec![head("NOT FOUND", msg), hint("your pokkis:", "pokki list")],
            Some(403) | Some(401) => vec![
                head("NO ACCESS", msg),
                hint("if it is yours:", "pokki login"),
                hint("or pass its write token:", "--token <token>"),
            ],
            Some(402) => vec![head("PLAN LIMIT", msg), hint("more room:", "pokki upgrade")],
            Some(429) => vec![head("SLOW DOWN", msg), hint("then:", "run it again")],
            _ => vec![head("ERROR", msg)],
        }
    };
    format!("\n{}\n", out.join("\n"))
}

/// /matches (\d+) times/
fn matches_times(msg: &str) -> Option<f64> {
    msg.match_indices("matches ").find_map(|(i, _)| {
        let rest = &msg[i + 8..];
        let digits = rest.len() - rest.trim_start_matches(|c: char| c.is_ascii_digit()).len();
        (digits > 0 && rest[digits..].starts_with(" times")).then(|| js::number(&rest[..digits]))
    })
}

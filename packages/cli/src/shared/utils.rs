//! Ports of packages/shared/src/utils.ts: applyBudget, flatLine, rowColToA1.

use crate::js::{len16, slice16};

/// Cuts a read to about budget tokens (4 characters each) at a line end, and says what was
/// left out and how to get it instead of cutting silently.
pub fn apply_budget(text: &str, budget: i64, hint: &str) -> String {
    let max = budget.max(1) as usize * 4;
    let total = len16(text);
    if total <= max {
        return text.to_string();
    }
    let lines: Vec<&str> = text.split('\n').collect();
    let (mut used, mut kept) = (0, 0);
    while kept < lines.len() && used + len16(lines[kept]) < max {
        used += len16(lines[kept]) + 1;
        kept += 1;
    }
    // Keep whole lines; a single line longer than the budget is cut mid-line.
    let head = if kept > 0 {
        lines[..kept].join("\n")
    } else {
        slice16(text, 0, max)
    };
    let left = (total - len16(&head)).div_ceil(4);
    let open = if fence_count(&head) % 2 == 1 {
        "\n\u{60}\u{60}\u{60}"
    } else {
        ""
    };
    format!("{head}{open}\n… cut at --budget {budget}: about {left} more tokens ({} lines) left out. {hint}\n", lines.len() - kept)
}

/// /^\u{60}{3,}/gm matches: lines (after any JS line terminator) that open with three backticks.
fn fence_count(s: &str) -> usize {
    let fence = "\u{60}\u{60}\u{60}";
    let mut n = usize::from(s.starts_with(fence));
    for (i, c) in s.char_indices() {
        if matches!(c, '\n' | '\r' | '\u{2028}' | '\u{2029}')
            && s[i + c.len_utf8()..].starts_with(fence)
        {
            n += 1;
        }
    }
    n
}

/// One terminal line from untrusted text: line breaks and control characters (incl. ANSI/C1
/// escapes and Unicode line separators) become spaces, so a field can never start a forged line.
pub fn flat_line(s: &str) -> String {
    let bad =
        |c: char| matches!(c, '\u{0}'..='\u{1f}' | '\u{7f}'..='\u{9f}' | '\u{2028}' | '\u{2029}');
    let mut out = String::with_capacity(s.len());
    let mut in_run = false;
    for c in s.chars() {
        if bad(c) {
            if !in_run {
                out.push(' ');
            }
            in_run = true;
        } else {
            out.push(c);
            in_run = false;
        }
    }
    out
}

pub fn row_col_to_a1(row: i64, col: i64) -> Result<String, String> {
    if row < 0 || col < 0 {
        return Err(format!("Invalid row/col: {row}, {col}"));
    }
    let mut c = col + 1;
    let mut letters = String::new();
    while c > 0 {
        letters.insert(0, (b'A' + ((c - 1) % 26) as u8) as char);
        c = (c - 1) / 26;
    }
    Ok(format!("{letters}{}", row + 1))
}

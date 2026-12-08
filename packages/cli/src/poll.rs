//! Pure decisions for the CLI's polling loops (port of poll.ts).

use serde::Serialize;
use serde_json::Value;

use crate::http::{CliError, Result};
use crate::js;

#[derive(Debug, Clone, PartialEq, Serialize)]
#[serde(tag = "next", rename_all = "lowercase")]
pub enum PollStep {
    Wait,
    Retry { why: String },
    Approved { body: Value },
    Fail { message: String },
}

const AGAIN: &str = "Run \u{60}pokki login\u{60} again.";

/// What one answer from POST /auth/device/poll means: keep waiting, retry a blip, sign in, or stop.
/// body: the parsed JSON, None when the answer was not JSON.
pub fn device_poll_step(status: u16, body: Option<&Value>) -> PollStep {
    let b = body.filter(|v| v.is_object() || v.is_array());
    let field = |k: &str| b.and_then(|b| b.get(k));
    let st = field("status").and_then(Value::as_str);
    if status >= 500 || status == 429 {
        return PollStep::Retry {
            why: format!("HTTP {status}"),
        };
    }
    if st == Some("consumed") {
        return PollStep::Fail {
            message: format!("This code was already used. {AGAIN}"),
        };
    }
    if status == 410 || st == Some("expired") {
        return PollStep::Fail {
            message: format!("Device code expired. {AGAIN}"),
        };
    }
    if status >= 400 {
        let why = field("error")
            .and_then(Value::as_str)
            .map_or(format!("HTTP {status}"), str::to_string);
        return PollStep::Fail {
            message: format!("Sign-in failed: {why}. {AGAIN}"),
        };
    }
    // A 2xx that is not JSON is a proxy or captive page in the way, not the server's answer.
    let Some(b) = b else {
        return PollStep::Retry {
            why: "the answer was not JSON".into(),
        };
    };
    match st {
        Some("pending") => PollStep::Wait,
        Some("denied") => PollStep::Fail {
            message: "Sign-in was denied in the browser.".into(),
        },
        Some("approved") => match b.get("token").and_then(Value::as_str) {
            Some(t) if !t.is_empty() => PollStep::Approved { body: b.clone() },
            _ => PollStep::Fail {
                message: format!("The sign-in was approved but no token came back. {AGAIN}"),
            },
        },
        _ => PollStep::Fail {
            message: format!(
                "Unexpected sign-in answer {}. {AGAIN}",
                js::stringify(field("status").unwrap_or(&Value::Null), 0)
            ),
        },
    }
}

/// Reconnect and retry delay: 2s, 4s, … up to 30s.
pub fn backoff_ms(attempt: i64) -> u64 {
    30_000.min(1000 * 2u64.pow(attempt.clamp(1, 5) as u32))
}

/// --interval for watch --tree: seconds, 1 or more (0 or NaN would poll in a hot loop).
pub fn interval_seconds(v: Option<&str>) -> Result<f64> {
    let Some(v) = v else { return Ok(5.0) };
    let n = js::number(v);
    if !n.is_finite() || n < 1.0 {
        return Err(CliError::new("--interval takes seconds, 1 or more"));
    }
    Ok(n)
}

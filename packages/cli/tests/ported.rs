//! Ported from the former TypeScript CLI tests (ui.test.ts, poll.test.ts).

use pokki::flags::{Flag, Flags};
use pokki::poll::{backoff_ms, device_poll_step, interval_seconds, PollStep};
use pokki::ui::{
    self, bytes_pair, confirm_mode, error_screen, expiry_text, is_styled_with, meter, strip_ansi,
    width, ConfirmMode,
};
use pokki::CliError;
use serde_json::json;

fn flags(pairs: &[(&str, Flag)]) -> Flags {
    pairs
        .iter()
        .cloned()
        .map(|(k, v)| (k.to_string(), v))
        .collect()
}
fn argv(a: &[&str]) -> Vec<String> {
    a.iter().map(|s| s.to_string()).collect()
}

#[test]
fn destructive_commands_need_yes_without_a_terminal() {
    assert_eq!(
        confirm_mode(&flags(&[("yes", Flag::On)]), false),
        ConfirmMode::Go
    );
    assert_eq!(confirm_mode(&flags(&[]), false), ConfirmMode::Refuse);
    assert_eq!(
        confirm_mode(&flags(&[("yes", Flag::Val("no".into()))]), false),
        ConfirmMode::Refuse
    );
    assert_eq!(confirm_mode(&flags(&[]), true), ConfirmMode::Ask);
}

#[test]
fn styled_only_for_a_person_at_a_terminal() {
    let none = |_: &str| None;
    assert!(is_styled_with(true, &argv(&["node", "pokki"]), none));
    assert!(!is_styled_with(false, &argv(&["node", "pokki"]), none));
    assert!(!is_styled_with(
        true,
        &argv(&["node", "pokki", "list", "--json"]),
        none
    ));
    assert!(!is_styled_with(true, &argv(&["node", "pokki"]), |k| (k
        == "NO_COLOR")
        .then(|| "1".into())));
    assert!(!is_styled_with(true, &argv(&["node", "pokki"]), |k| (k
        == "CI")
        .then(|| "true".into())));
}

#[test]
fn meter_is_30_cells_and_shows_any_use() {
    assert_eq!(width(&meter(23.0, 150.0)), 30);
    assert_eq!(width(&meter(1.0, 2000.0)), 30);
    assert!(meter(1.0, 2000.0).contains('●'));
    assert_eq!(width(&meter(999.0, 10.0)), 30);
}

#[test]
fn storage_pair_is_in_the_unit_of_the_limit() {
    let gb = 1024f64.powi(3);
    assert_eq!(bytes_pair(1.2 * gb, 5.0 * gb), "1.2 / 5 GB");
    assert_eq!(bytes_pair(0.0, 50.0 * gb), "0 / 50 GB");
}

#[test]
fn expiry_is_whole_days_rounded_up_then_expired() {
    let day = 86_400_000.0;
    assert_eq!(expiry_text(3.0 * day, 0.0), "3d");
    assert_eq!(expiry_text(2.1 * day, 0.0), "3d");
    assert_eq!(expiry_text(1000.0, 0.0), "1d");
    assert_eq!(expiry_text(0.0, 0.0), "expired");
    assert_eq!(expiry_text(-5.0 * day, 0.0), "expired");
}

#[test]
fn errors_name_the_next_command() {
    let plain = |e: CliError, a: &[&str]| strip_ansi(&error_screen(&e, &argv(a)));
    let signed_out = plain(
        CliError::new("Not signed in. Run \u{60}pokki login\u{60} first."),
        &["whoami"],
    );
    assert!(signed_out.contains("SIGNED OUT") && signed_out.contains("fix: pokki login"));
    let conflict = CliError {
        code: Some("VERSION_CONFLICT".into()),
        data: Some(Box::new(json!({ "version": 9 }))),
        ..CliError::new("conflict: x")
    };
    let conflict = plain(conflict, &["push", "3f2b8a52-aaaa", "--base", "7"]);
    assert!(conflict.contains("since v7 (now v9)"));
    assert!(conflict.contains("pokki get 3f2b8a52 --since 7"));
    let matches = plain(
        CliError::new("find text matches 3 times; pass --all"),
        &["patch"],
    );
    assert!(matches.contains("3 MATCHES") && matches.contains("all three: add --all"));
    let _ = ui::styled();
}

#[test]
fn device_poll_pending_waits_approved_signs_in_blips_retry() {
    assert_eq!(
        device_poll_step(200, Some(&json!({ "status": "pending" }))),
        PollStep::Wait
    );
    assert!(matches!(
        device_poll_step(200, Some(&json!({ "status": "approved", "token": "t" }))),
        PollStep::Approved { .. }
    ));
    assert!(matches!(
        device_poll_step(503, None),
        PollStep::Retry { .. }
    ));
    assert!(matches!(
        device_poll_step(429, Some(&json!({ "error": "slow" }))),
        PollStep::Retry { .. }
    ));
    assert!(matches!(
        device_poll_step(200, None),
        PollStep::Retry { .. }
    ));
}

#[test]
fn device_poll_terminal_answers_stop_with_a_clear_message() {
    let msg = |s: PollStep| match s {
        PollStep::Fail { message } => message,
        other => format!("{other:?}"),
    };
    assert!(msg(device_poll_step(
        410,
        Some(&json!({ "status": "consumed" }))
    ))
    .contains("already used"));
    assert!(msg(device_poll_step(410, Some(&json!({ "status": "expired" })))).contains("expired"));
    assert!(msg(device_poll_step(410, None)).contains("expired"));
    assert!(msg(device_poll_step(200, Some(&json!({ "status": "denied" })))).contains("denied"));
    assert!(msg(device_poll_step(
        200,
        Some(&json!({ "status": "approved" }))
    ))
    .contains("no token"));
    assert!(msg(device_poll_step(
        400,
        Some(&json!({ "error": "Missing deviceCode" }))
    ))
    .contains("Missing deviceCode"));
    assert!(msg(device_poll_step(200, Some(&json!({ "status": "weird" })))).contains("Unexpected"));
}

#[test]
fn watch_tree_interval_must_be_seconds_1_or_more() {
    assert_eq!(interval_seconds(None).unwrap(), 5.0);
    assert_eq!(interval_seconds(Some("2.5")).unwrap(), 2.5);
    for bad in ["0", "abc", "-3", "0.5"] {
        assert!(interval_seconds(Some(bad))
            .unwrap_err()
            .message
            .contains("1 or more"));
    }
}

#[test]
fn backoff_doubles_to_a_30s_cap() {
    let got: Vec<u64> = [0, 1, 2, 3, 5, 9].into_iter().map(backoff_ms).collect();
    assert_eq!(got, [2000, 2000, 4000, 8000, 30_000, 30_000]);
}

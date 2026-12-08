//! cli.ts helpers (not exported there, so no TS fixture); expected values taken from Node.

use pokki::flags::*;
use pokki::js;
use serde_json::json;

fn args(a: &[&str]) -> Vec<String> {
    a.iter().map(|s| s.to_string()).collect()
}

#[test]
fn parse_flags_like_the_ts() {
    let p = parse_flags(&args(&[
        "id1",
        "--title",
        "Spec",
        "--json",
        "--css=--x: 1",
        "--all",
        "--base",
        "7",
        "pos2",
        "--last",
    ]));
    assert_eq!(p.positionals, args(&["id1", "pos2"]));
    assert_eq!(str_flag(&p.flags, "title"), Some("Spec"));
    assert_eq!(str_flag(&p.flags, "css"), Some("--x: 1"));
    assert!(is_on(&p.flags, "json") && is_on(&p.flags, "all") && is_on(&p.flags, "last"));
    assert_eq!(base_version(&p.flags).unwrap(), Some(7));
    let e = parse_flags(&args(&["--title=", "--n", "x"]));
    assert!(!has(&e.flags, "title") && str_flag(&e.flags, "title") == Some(""));
    assert_eq!(
        num_flag(&e.flags, "n", 1.0).unwrap_err().message,
        "Flag --n must be a number"
    );
    assert_eq!(num_flag(&e.flags, "missing", 60.0).unwrap(), 60.0);
    let v = parse_flags(&args(&["--base", "v3"]));
    assert_eq!(base_version(&v.flags).unwrap(), Some(3));
    for bad in ["0", "1.5", "x"] {
        assert!(base_version(&parse_flags(&args(&["--base", bad])).flags).is_err());
    }
}

#[test]
fn js_number_and_formatting() {
    for (s, want) in [
        ("", "0"),
        (" 12 ", "12"),
        ("0x1f", "31"),
        ("1e3", "1000"),
        (".5", "0.5"),
        ("5.", "5"),
        ("+5", "5"),
        ("-Infinity", "-Infinity"),
        ("abc", "NaN"),
        ("1_0", "NaN"),
        ("0b101", "5"),
        ("-0x5", "NaN"),
        ("1.e2", "100"),
        ("inf", "NaN"),
        ("1e", "NaN"),
    ] {
        assert_eq!(js::num(js::number(s)), want, "Number({s:?})");
    }
    for (x, d, want) in [
        (1.25, 1, "1.3"),
        (1.35, 1, "1.4"),
        (0.125, 2, "0.13"),
        (2.5, 0, "3"),
        (-1.25, 1, "-1.3"),
        (1023.95, 1, "1024.0"),
        (0.0005, 3, "0.001"),
    ] {
        assert_eq!(js::to_fixed(x, d), want, "({x}).toFixed({d})");
    }
    assert_eq!(js::num(1e21), "1e+21");
    assert_eq!(js::num(1.5e-7), "1.5e-7");
    assert_eq!(js::num(0.1 + 0.2), "0.30000000000000004");
    assert_eq!(js::num(-0.0), "0");
    assert_eq!(js::round(-2.5), -2.0);
    assert_eq!(js::round(2.5), 3.0);
}

#[test]
fn stringify_orders_keys_like_js() {
    let v: serde_json::Value =
        serde_json::from_str(r#"{"b":1,"10":2,"a":[],"2":{},"01":1.0,"c":"é\u0001"}"#).unwrap();
    assert_eq!(
        js::stringify(&v, 0),
        r#"{"2":{},"10":2,"b":1,"a":[],"01":1,"c":"é\u0001"}"#
    );
    assert_eq!(
        js::stringify(&json!({"a": [1, {"b": null}]}), 2),
        "{\n  \"a\": [\n    1,\n    {\n      \"b\": null\n    }\n  ]\n}"
    );
}

#[test]
fn output_helpers() {
    for (s, want) in [
        ("a \n  b", "a b"),
        ("x\n", "x "),
        ("\n\ny", " y"),
        ("no", "no"),
    ] {
        assert_eq!(collapse_lines(s), want);
    }
    for (b, want) in [
        (0.0, "0 B"),
        (1023.0, "1023 B"),
        (1024.0, "1.0 KB"),
        (1536.0, "1.5 KB"),
        (1048576.0, "1.0 MB"),
        (1288490188.8, "1.20 GB"),
        (5368709120.0, "5.00 GB"),
    ] {
        assert_eq!(format_bytes(b), want);
    }
    assert_eq!(parse_duration("9m").unwrap(), 540_000.0);
    assert_eq!(parse_duration(" 1.5h ").unwrap(), 5_400_000.0);
    assert_eq!(parse_duration("30").unwrap(), 30_000.0);
    assert_eq!(parse_duration("250ms").unwrap(), 250.0);
    assert_eq!(
        parse_duration("1d").unwrap_err().message,
        "Bad duration \"1d\" (use e.g. 30s, 9m, 1h)"
    );
    assert!(parse_duration(".5s").is_err());
    assert_eq!(
        ok_line("3f2b8a52-aaaa", &json!({ "version": 8 }), "card c1"),
        "ok 3f2b8a52 v8 card c1"
    );
    assert_eq!(
        ok_line("3f2b", &json!({ "artifact": { "version": 2 } }), ""),
        "ok 3f2b v2"
    );
    assert_eq!(ok_line("3f2b", &json!({}), ""), "ok 3f2b");
    let c = json!({ "id": "c1", "author": "Uri", "role": "owner", "body": "two\n  lines", "resolved": true, "parentId": "c0", "mentions": [{ "name": "Ann" }] });
    assert_eq!(
        comment_line(&c),
        "c1 · Uri (owner) [resolved, reply to c0, mentions @Ann]: \"two lines\""
    );
    assert_eq!(guess_mime_type("dir.v2/Photo.JPG"), "image/jpeg");
    assert_eq!(guess_mime_type("dir/.bashrc"), "application/octet-stream");
    assert_eq!(
        positional_id(&args(&["--x"])).unwrap_err().message,
        "Missing Pokki ID"
    );
    assert_eq!(parse_ops("[1,2]").unwrap(), vec![json!(1), json!(2)]);
    assert_eq!(parse_ops("{\"ops\":[3]}").unwrap(), vec![json!(3)]);
    assert_eq!(
        parse_ops("{\"op\":\"set\"}\n\n{\"op\":\"remove\"}\n").unwrap(),
        vec![json!({"op": "set"}), json!({"op": "remove"})]
    );
    assert_eq!(
        parse_ops("{\"a\":1}\nnope").unwrap_err().message,
        "ops line 2 is not JSON"
    );
}

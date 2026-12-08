//! Config file round trip: same path rules, JSON shape and order, 0600, and POKKI_TOKEN never written.

use pokki::config::{cache_user, get_config_path, load_config, save_config};
use serde_json::json;

#[test]
fn config_round_trip_keeps_the_env_token_out_of_the_file() {
    let dir = std::env::temp_dir().join(format!("pokki-cfg-{}", std::process::id()));
    let path = dir.join("nested/config.json");
    std::env::set_var("POKKI_CONFIG_PATH", &path);
    std::env::remove_var("POKKI_URL");
    assert_eq!(get_config_path(), path.to_string_lossy());

    // No file yet: defaults, and the first save creates it 0600.
    std::env::remove_var("POKKI_TOKEN");
    let cfg = load_config();
    assert_eq!(cfg.url, "https://pokki.me");
    assert!(cfg.access_token.is_none() && cfg.tokens.is_empty());
    save_config(&cfg).unwrap();
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        assert_eq!(
            std::fs::metadata(&path).unwrap().permissions().mode() & 0o777,
            0o600
        );
    }
    assert_eq!(
        std::fs::read_to_string(&path).unwrap(),
        "{\n  \"url\": \"https://pokki.me\",\n  \"tokens\": {}\n}\n"
    );

    let stored = json!({
        "extra": 1,
        "tokens": { "3f2b": { "writeToken": "w", "editSecret": "e", "keep": true } },
        "user": { "id": "u1", "email": "a@b.c", "name": "Uri", "plan": "free" },
        "accessToken": "file-tok",
        "url": "https://x.test//",
    });
    std::fs::write(&path, stored.to_string()).unwrap();
    std::env::set_var("POKKI_TOKEN", "env-tok");
    let mut cfg = load_config();
    assert_eq!(cfg.url, "https://x.test");
    assert_eq!(cfg.access_token.as_deref(), Some("env-tok"));
    assert_eq!(cfg.write_token("3f2b"), Some("w"));
    // POKKI_TOKEN: the cached user is left alone and the file keeps its own token.
    cache_user(
        &mut cfg,
        Some(&json!({ "id": "u2", "email": "x", "name": "X", "plan": "pro" })),
        None,
    );
    save_config(&cfg).unwrap();
    let saved: serde_json::Value =
        serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
    assert_eq!(
        saved,
        json!({ "url": "https://x.test", "accessToken": "file-tok", "user": stored["user"], "tokens": stored["tokens"] })
    );
    let keys: Vec<&String> = saved.as_object().unwrap().keys().collect();
    assert_eq!(keys, ["url", "accessToken", "user", "tokens"]);

    std::env::remove_var("POKKI_TOKEN");
    let mut cfg = load_config();
    cache_user(
        &mut cfg,
        Some(&json!({ "id": "u2", "email": "x", "name": "X", "plan": "pro", "other": 1 })),
        Some("max"),
    );
    cfg.access_token = None;
    save_config(&cfg).unwrap();
    let saved: serde_json::Value =
        serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
    assert_eq!(
        saved["user"],
        json!({ "id": "u2", "email": "x", "name": "X", "plan": "max" })
    );
    assert!(saved.get("accessToken").is_none());

    // A guest file keeps its flag and pending claim through POKKI_TOKEN, which is never a guest.
    let guest = json!({ "url": "https://x.test", "accessToken": "g", "guest": true, "unclaimedToken": "old", "tokens": {} });
    std::fs::write(&path, guest.to_string()).unwrap();
    let cfg = load_config();
    assert!(cfg.is_guest());
    assert_eq!(cfg.unclaimed_token.as_deref(), Some("old"));
    std::env::set_var("POKKI_TOKEN", "env-tok");
    let cfg = load_config();
    assert!(!cfg.is_guest());
    save_config(&cfg).unwrap();
    std::env::remove_var("POKKI_TOKEN");
    let saved: serde_json::Value =
        serde_json::from_str(&std::fs::read_to_string(&path).unwrap()).unwrap();
    assert_eq!(saved, guest);
    let _ = std::fs::remove_dir_all(&dir);
}

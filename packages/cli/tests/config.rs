//! Config file round trip: same path rules, JSON shape and order, 0600, and POKKI_TOKEN never written.

use pokki::config::{
    cache_user, find_project_file, get_config_path, load_config, resolve_workspace, save_config,
    write_project_workspace, Config, WorkspaceSource,
};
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

#[test]
fn the_nearest_pokki_json_names_the_workspace() {
    let root = std::env::temp_dir().join(format!("pokki-ws-{}", std::process::id()));
    let (work, acme, deep) = (
        root.join("work"),
        root.join("work/acme"),
        root.join("work/acme/deep"),
    );
    let (notes, personal) = (root.join("work/notes"), root.join("personal"));
    for d in [&deep, &notes, &personal] {
        std::fs::create_dir_all(d).unwrap();
    }
    std::fs::write(work.join(".pokki.json"), r#"{"workspace":"ws_work"}"#).unwrap();
    std::fs::write(
        acme.join(".pokki.json"),
        r#"{"workspace":"ws_acme","name":"Acme"}"#,
    )
    .unwrap();
    // A file that names no workspace is skipped; the search goes on upward.
    std::fs::write(notes.join(".pokki.json"), r#"{"other":1}"#).unwrap();
    let mut cfg = Config::default();
    cfg.workspace = Some("ws_global".into());
    cfg.workspace_name = Some("Global".into());
    let at = |dir: &std::path::Path| resolve_workspace(&cfg, None, dir).unwrap();

    // The closest file wins, from the folder itself or any folder below it.
    let w = at(&deep);
    assert_eq!(
        (w.id.as_deref(), w.name.as_deref()),
        (Some("ws_acme"), Some("Acme"))
    );
    assert_eq!(w.source, WorkspaceSource::Project(acme.join(".pokki.json")));
    assert_eq!(at(&work).id.as_deref(), Some("ws_work"));
    assert_eq!(at(&notes).id.as_deref(), Some("ws_work"));
    // Outside any marked folder the global default applies.
    let g = at(&personal);
    assert_eq!(
        (g.id.as_deref(), g.source),
        (Some("ws_global"), WorkspaceSource::Global)
    );
    // --workspace beats the file and POKKI_WORKSPACE sits between the flag and the file.
    assert_eq!(
        resolve_workspace(&cfg, Some("ws_flag"), &deep)
            .unwrap()
            .source,
        WorkspaceSource::Flag
    );
    std::env::set_var("POKKI_WORKSPACE", "ws_env");
    let e = at(&deep);
    std::env::remove_var("POKKI_WORKSPACE");
    assert_eq!(
        (e.id.as_deref(), e.source),
        (Some("ws_env"), WorkspaceSource::Env)
    );

    // "personal" (any case) means no workspace, even under a global default.
    write_project_workspace(&personal, Some(("Personal", None))).unwrap();
    let p = at(&personal);
    assert!(p.id.is_none() && p.source == WorkspaceSource::Project(personal.join(".pokki.json")));
    // Writing keeps other keys; removing the last key deletes the file.
    std::fs::write(deep.join(".pokki.json"), r#"{"keep":true}"#).unwrap();
    write_project_workspace(&deep, Some(("ws_x", Some("X")))).unwrap();
    assert_eq!(
        std::fs::read_to_string(deep.join(".pokki.json")).unwrap(),
        "{\n  \"keep\": true,\n  \"workspace\": \"ws_x\",\n  \"name\": \"X\"\n}\n"
    );
    write_project_workspace(&deep, None).unwrap();
    assert_eq!(
        std::fs::read_to_string(deep.join(".pokki.json")).unwrap(),
        "{\n  \"keep\": true\n}\n"
    );
    write_project_workspace(&personal, None).unwrap();
    assert!(!personal.join(".pokki.json").exists());

    // A broken file is an error, not a silent fall back to another workspace.
    std::fs::write(personal.join(".pokki.json"), "{nope").unwrap();
    assert!(find_project_file(&personal).is_err());
    let _ = std::fs::remove_dir_all(&root);
}

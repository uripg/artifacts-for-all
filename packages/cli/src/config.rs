//! ~/.config/pokki/config.json (or POKKI_CONFIG_PATH): the sign-in, the cached user and saved write tokens,
//! plus the default workspace. A `.pokki.json` in a folder (or any folder above it) points that tree elsewhere.

use std::io::Write;
use std::path::{Path, PathBuf};

use serde_json::{Map, Value};

use crate::http::{CliError, Result};
use crate::js;

pub const DEFAULT_URL: &str = "https://pokki.me";

#[derive(Debug, Clone, Default)]
pub struct Config {
    pub url: String,
    pub access_token: Option<String>,
    /// {id, email, name, plan} as cached from the server.
    pub user: Option<Value>,
    /// pokki id -> {writeToken?, editSecret?}
    pub tokens: Map<String, Value>,
    /// The file's accessToken is an unclaimed guest's (never set for POKKI_TOKEN).
    pub guest: bool,
    /// A guest token whose claim failed at login: the next `pokki login` retries it.
    pub unclaimed_token: Option<String>,
    /// The default workspace id (`pokki workspace use <ws> --global`); none means personal.
    pub workspace: Option<String>,
    /// Its name, kept only to show it.
    pub workspace_name: Option<String>,
    /// The accessToken read from the file, written back when POKKI_TOKEN is the one in use.
    file_access_token: Option<Value>,
}

impl Config {
    /// A string field of the cached user, when set and non-empty.
    pub fn user_str(&self, key: &str) -> Option<&str> {
        self.user
            .as_ref()?
            .get(key)?
            .as_str()
            .filter(|s| !s.is_empty())
    }

    /// Signed in as an unclaimed guest (POKKI_TOKEN, when set, is the token in use instead).
    pub fn is_guest(&self) -> bool {
        self.guest && env("POKKI_TOKEN").is_none()
    }

    /// The saved write token of a pokki, when set and non-empty.
    pub fn write_token(&self, id: &str) -> Option<&str> {
        self.tokens
            .get(id)?
            .get("writeToken")?
            .as_str()
            .filter(|s| !s.is_empty())
    }
}

fn env(k: &str) -> Option<String> {
    std::env::var(k).ok().filter(|v| !v.is_empty())
}

/// os.homedir()
pub fn home() -> String {
    #[allow(deprecated)]
    env("HOME")
        .or_else(|| std::env::home_dir().map(|p| p.to_string_lossy().into_owned()))
        .unwrap_or_default()
}

pub fn get_config_path() -> String {
    env("POKKI_CONFIG_PATH").unwrap_or_else(|| format!("{}/.config/pokki/config.json", home()))
}

pub fn load_config() -> Config {
    let stored = std::fs::read_to_string(get_config_path())
        .ok()
        .and_then(|raw| serde_json::from_str::<Value>(&raw).ok());
    let mut stored = match stored {
        Some(Value::Object(o)) => o,
        _ => Map::new(),
    };
    let s = |v: Option<&Value>| {
        v.and_then(Value::as_str)
            .filter(|s| !s.is_empty())
            .map(str::to_string)
    };
    let url = env("POKKI_URL")
        .or_else(|| s(stored.get("url")))
        .unwrap_or_else(|| DEFAULT_URL.into());
    Config {
        url: url.trim_end_matches('/').to_string(),
        access_token: env("POKKI_TOKEN").or_else(|| s(stored.get("accessToken"))),
        user: stored.remove("user").filter(|u| !u.is_null()),
        tokens: match stored.remove("tokens") {
            Some(Value::Object(t)) => t,
            _ => Map::new(),
        },
        guest: stored.get("guest") == Some(&Value::Bool(true)),
        unclaimed_token: s(stored.get("unclaimedToken")),
        workspace: s(stored.get("workspace")),
        workspace_name: s(stored.get("workspaceName")),
        file_access_token: stored.remove("accessToken"),
    }
}

pub fn save_config(cfg: &Config) -> Result<()> {
    let path = get_config_path();
    if let Some(dir) = std::path::Path::new(&path).parent() {
        std::fs::create_dir_all(dir)?;
    }
    // POKKI_TOKEN signs in this process only: never write it into the file.
    let pokki_token = env("POKKI_TOKEN");
    let access = if pokki_token.is_some() && cfg.access_token == pokki_token {
        cfg.file_access_token.clone()
    } else {
        cfg.access_token.clone().map(Value::String)
    };
    let mut out = Map::new();
    out.insert("url".into(), Value::String(cfg.url.clone()));
    if let Some(a) = access {
        out.insert("accessToken".into(), a);
    }
    if cfg.guest {
        out.insert("guest".into(), Value::Bool(true));
    }
    if let Some(t) = &cfg.unclaimed_token {
        out.insert("unclaimedToken".into(), Value::String(t.clone()));
    }
    if let Some(u) = &cfg.user {
        out.insert("user".into(), u.clone());
    }
    if let Some(w) = &cfg.workspace {
        out.insert("workspace".into(), Value::String(w.clone()));
        if let Some(n) = &cfg.workspace_name {
            out.insert("workspaceName".into(), Value::String(n.clone()));
        }
    }
    out.insert("tokens".into(), Value::Object(cfg.tokens.clone()));
    let mut opts = std::fs::OpenOptions::new();
    opts.write(true).create(true).truncate(true);
    #[cfg(unix)]
    std::os::unix::fs::OpenOptionsExt::mode(&mut opts, 0o600);
    let mut f = opts.open(&path).map_err(|e| CliError::new(e.to_string()))?;
    f.write_all(format!("{}\n", js::stringify(&Value::Object(out), 2)).as_bytes())?;
    Ok(())
}

/// The plan shown on the home screen comes from this cache: refresh it on every profile fetch.
pub fn cache_user(cfg: &mut Config, user: Option<&Value>, plan: Option<&str>) {
    let Some(user) = user.filter(|u| js::truthy(u)) else {
        return;
    };
    if env("POKKI_TOKEN").is_some() {
        return;
    }
    let mut u = Map::new();
    for k in ["id", "email", "name"] {
        if let Some(v) = user.get(k) {
            u.insert(k.into(), v.clone());
        }
    }
    match plan {
        Some(p) => {
            u.insert("plan".into(), Value::String(p.into()));
        }
        None => {
            if let Some(p) = user.get("plan") {
                u.insert("plan".into(), p.clone());
            }
        }
    }
    cfg.user = Some(Value::Object(u));
}

/// The file that points a folder tree at a workspace: `{ "workspace": "<id or personal>", "name": "Acme" }`.
pub const PROJECT_FILE: &str = ".pokki.json";

/// Where the workspace in use came from, nearest first.
#[derive(Debug, Clone, PartialEq)]
pub enum WorkspaceSource {
    Flag,
    Env,
    Project(PathBuf),
    Global,
    Unset,
}

/// The workspace new pokkis go to: `id` is none for personal.
#[derive(Debug, Clone, PartialEq)]
pub struct WorkspaceChoice {
    pub id: Option<String>,
    pub name: Option<String>,
    pub source: WorkspaceSource,
}

impl WorkspaceChoice {
    pub fn label(&self) -> String {
        match (&self.name, &self.id) {
            (Some(n), _) => n.clone(),
            (None, Some(id)) => id.clone(),
            _ => "personal".into(),
        }
    }

    /// "--workspace", "POKKI_WORKSPACE", the file's path, or the global config.
    pub fn source_text(&self) -> String {
        match &self.source {
            WorkspaceSource::Flag => "--workspace".into(),
            WorkspaceSource::Env => "POKKI_WORKSPACE".into(),
            WorkspaceSource::Project(p) => p.display().to_string(),
            WorkspaceSource::Global => get_config_path(),
            WorkspaceSource::Unset => "nothing configured".into(),
        }
    }
}

fn choice(value: &str, name: Option<String>, source: WorkspaceSource) -> WorkspaceChoice {
    let personal = value.eq_ignore_ascii_case("personal");
    WorkspaceChoice {
        id: (!personal).then(|| value.to_string()),
        name: if personal { None } else { name },
        source,
    }
}

/// The nearest `.pokki.json` that names a workspace, looking in `start` and then every folder above it.
pub fn find_project_file(start: &Path) -> Result<Option<(PathBuf, Map<String, Value>)>> {
    for dir in start.ancestors() {
        let path = dir.join(PROJECT_FILE);
        let Ok(raw) = std::fs::read_to_string(&path) else {
            continue;
        };
        // A broken file must not quietly send pokkis to the wrong workspace.
        let Ok(Value::Object(o)) = serde_json::from_str::<Value>(&raw) else {
            return Err(CliError::new(format!(
                "{} is not a JSON object like {{\"workspace\": \"<id>\"}}",
                path.display()
            )));
        };
        if o.get("workspace")
            .and_then(Value::as_str)
            .is_some_and(|w| !w.is_empty())
        {
            return Ok(Some((path, o)));
        }
    }
    Ok(None)
}

/// --workspace, then POKKI_WORKSPACE, then the nearest .pokki.json, then the global default, else personal.
pub fn resolve_workspace(
    cfg: &Config,
    flag: Option<&str>,
    start: &Path,
) -> Result<WorkspaceChoice> {
    if let Some(f) = flag.filter(|f| !f.is_empty()) {
        return Ok(choice(f, None, WorkspaceSource::Flag));
    }
    if let Some(e) = env("POKKI_WORKSPACE") {
        return Ok(choice(&e, None, WorkspaceSource::Env));
    }
    if let Some((path, o)) = find_project_file(start)? {
        let id = o
            .get("workspace")
            .and_then(Value::as_str)
            .unwrap_or_default();
        let name = o
            .get("name")
            .and_then(Value::as_str)
            .filter(|n| !n.is_empty())
            .map(str::to_string);
        return Ok(choice(id, name, WorkspaceSource::Project(path)));
    }
    if let Some(g) = &cfg.workspace {
        return Ok(choice(
            g,
            cfg.workspace_name.clone(),
            WorkspaceSource::Global,
        ));
    }
    Ok(WorkspaceChoice {
        id: None,
        name: None,
        source: WorkspaceSource::Unset,
    })
}

/// Sets (or, with none, removes) the workspace in `dir/.pokki.json`, keeping any other keys; an emptied file is deleted.
pub fn write_project_workspace(dir: &Path, value: Option<(&str, Option<&str>)>) -> Result<PathBuf> {
    let path = dir.join(PROJECT_FILE);
    let mut o = match std::fs::read_to_string(&path) {
        Ok(raw) => match serde_json::from_str::<Value>(&raw) {
            Ok(Value::Object(o)) => o,
            _ => {
                return Err(CliError::new(format!(
                    "{} is not a JSON object; fix or delete it first",
                    path.display()
                )))
            }
        },
        Err(_) => Map::new(),
    };
    o.remove("workspace");
    o.remove("name");
    if let Some((id, name)) = value {
        o.insert("workspace".into(), Value::String(id.into()));
        if let Some(n) = name {
            o.insert("name".into(), Value::String(n.into()));
        }
    }
    if o.is_empty() {
        let _ = std::fs::remove_file(&path);
    } else {
        std::fs::write(&path, format!("{}\n", js::stringify(&Value::Object(o), 2)))?;
    }
    Ok(path)
}

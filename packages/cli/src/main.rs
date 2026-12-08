use pokki::config::{load_config, Config};
use pokki::flags::cli_version;
use pokki::http::{forget_gone_pokki, resolve_pokki_id};
use pokki::shared::{address::parse_address, types::ARTIFACT_TYPES};
use pokki::{commands, flags, ui, CliError, Ctx, Result, HELP};

/// Commands whose first argument is a pokki address: a full id, a 4+ character prefix of one of
/// your pokkis, and for get also an anchor (3f2b#card-c2 reads just that part).
const ID_COMMANDS: [&str; 16] = [
    "changes", "get", "push", "patch", "edit", "set", "listen", "say", "watch", "comments",
    "reply", "access", "delete", "db", "design", "rotate",
];

#[cfg(unix)]
fn default_sigpipe() {
    extern "C" {
        fn signal(sig: i32, handler: usize) -> usize;
    }
    // A closed pipe (pokki get … | head) ends the process quietly instead of a write error.
    unsafe {
        signal(13, 0);
    }
}

#[tokio::main(flavor = "current_thread")]
async fn main() {
    #[cfg(unix)]
    default_sigpipe();
    let argv: Vec<String> = std::env::args_os()
        .skip(1)
        .map(|a| a.to_string_lossy().into_owned())
        .collect();
    let mut ctx = None;
    let Err(err) = run(&argv, &mut ctx).await else {
        return;
    };
    if let Some(ctx) = ctx.as_mut() {
        forget_gone_pokki(&mut ctx.cfg, ctx.gone_id.as_deref(), &argv, &err).await;
    }
    if ui::stderr_styled() {
        eprintln!("{}", ui::error_screen(&err, &argv));
    } else if err.keep_lines {
        eprintln!("{}", err.message);
    } else {
        eprintln!("Error: {}", flags::collapse_lines(&err.message));
    }
    std::process::exit(1);
}

async fn run(argv: &[String], slot: &mut Option<Ctx>) -> Result<()> {
    // JS truthiness: an empty argument counts as missing.
    let cmd = argv.first().filter(|c| !c.is_empty());
    let mut subcmd = argv.get(1).filter(|s| !s.is_empty()).cloned();
    let mut rest: Vec<String> = argv.iter().skip(2).cloned().collect();
    let Some(cmd) = cmd else {
        if ui::styled() {
            let home: Config = load_config();
            let user = home
                .access_token
                .as_ref()
                .and(home.user.as_ref())
                .map(|u| (pokki::js::string(&u["name"]), pokki::js::string(&u["plan"])));
            println!(
                "{}",
                ui::home_screen(
                    cli_version(),
                    user.as_ref().map(|(n, p)| (n.as_str(), p.as_str())),
                    &ARTIFACT_TYPES
                )
            );
        } else {
            println!("{HELP}");
        }
        return Ok(());
    };
    if cmd == "--help" || cmd == "-h" {
        println!("{HELP}");
        return Ok(());
    }
    if cmd == "--version" || cmd == "-V" {
        println!("pokki {}", cli_version());
        return Ok(());
    }
    let ctx = slot.insert(Ctx {
        cfg: load_config(),
        gone_id: None,
    });

    if ID_COMMANDS.contains(&cmd.as_str()) {
        if let Some(sub) = subcmd.clone().filter(|s| !s.starts_with('-')) {
            let addr = parse_address(&sub)?;
            let Some(last) = addr.ids.last() else {
                return Err(CliError::new(format!(
                    "\"{sub}\" needs a pokki id before the #"
                )));
            };
            let id = resolve_pokki_id(&mut ctx.cfg, last).await?;
            ctx.gone_id = Some(id.clone());
            subcmd = Some(id);
            if let (true, Some(a)) = (cmd == "get", &addr.anchor) {
                if !rest.iter().any(|r| r == "--path") {
                    rest.extend(["--path".to_string(), format!("{}-{}", a.kind, a.key)]);
                }
            }
        }
    }

    let sub = subcmd.as_deref();
    if commands::account::run(ctx, cmd, sub, &rest)
        .await?
        .is_some()
        || commands::content::run(ctx, cmd, sub, &rest)
            .await?
            .is_some()
        || commands::types::run(ctx, cmd, sub, &rest).await?.is_some()
        || commands::live::run(ctx, cmd, sub, &rest).await?.is_some()
    {
        return Ok(());
    }
    Err(CliError::new(format!("Unknown command: {cmd}")))
}

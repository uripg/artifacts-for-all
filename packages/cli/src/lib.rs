//! The Pokki CLI as a library: main.rs dispatches commands, tests reach every module.

pub mod commands;
pub mod config;
pub mod flags;
pub mod http;
pub mod js;
pub mod poll;
pub mod shared;
pub mod ui;

pub use http::{CliError, Result};

/// What every command gets: the loaded config, and the pokki id the first argument resolved to.
pub struct Ctx {
    pub cfg: config::Config,
    /// Set when the command's id argument was resolved; a 404 then drops that pokki's saved token.
    pub gone_id: Option<String>,
}

/// The text of pokki --help (printHelp in cli.ts).
pub const HELP: &str = r#"pokki — Interactive Pokki Workspaces CLI

Usage:
  pokki login [--url <url>] [--label <name>]
  pokki logout
  pokki update                         Update pokki to the latest release
  pokki --version
  pokki whoami [--json]
  pokki usage [--json]
  pokki list [--all | --workspace <id|name|personal>] [--json]   (the workspace in use here; --all for every one)
  pokki upgrade   (open plans and pricing)
  pokki skill [--print]   (install the agent skill with npx skills; --print writes it to stdout instead)
  pokki create <canvas|doc|sheet|slides|app|dashboard|review|board|form|design-system> --title <title> [--file <jsonOrMdPath>] [--summary "one line"] [--workspace <id|name|personal>] [--design <dsId>] [--json]
  pokki create design-system --title <title> [--tokens ./tokens.css]   (typed tokens, components, guidelines)
  pokki create --from <type> [--title <title>] [--json]   (start from a saved type)
  pokki workspace [list | use <id|name|personal> [--global] | unset [--global]]
      (where new pokkis go: --workspace, then POKKI_WORKSPACE, then the nearest .pokki.json in this folder or any above, then the global default, else personal)
  pokki ds tokens <id> [--format md|css|tailwind|json] | ds set <id> <tokenId> <value> [--theme light]
  pokki ds check <id> --pokki <pokkiId> [--json] | ds import <appId> | ds consumers <id>
  pokki db <id> [collection] [--rules '{"votes":{"read":"owner","write":"signed-in"}}']   (pokki.use('db') rows as a table)
  pokki design <pokkiId> [--use <dsId> [--pin <version>] | --off]   (wear a design system; <url>/ds/<id>/tokens.css)
  pokki types [--json] | types save <name> --from <pokkiId> [--description <text>] | types rm <name>
  (every command answers in one line; --json prints compact JSON, --json --pretty indents it;
 --base <version> on any write refuses it if the pokki changed since that version)
  pokki get <id> [--json] [--files <a.html,b.css>] [--path <pointer|address>] [--since <version>]
      (agent view: Markdown with {#addresses} and open comments; --path one part, e.g. card-c2 or /cards/c2;
       --since what changed from that version; --json for raw data)
  pokki search [root] "<words>" [--limit N]   (ranked lines: address, type, title, version, snippet;
      without a root: your own and shared-with-you pokkis)
  pokki changes <root> [--since <cursor>]   (saves and comments anywhere under a canvas; prints the next command)
  pokki watch <root> --tree [--since <cursor>] [--json]   (live tail of that feed, every 5s)
  Every text read (get, search, changes) takes --budget <tokens> (default 4000) and says what it cut.
  pokki get <id> --card     (one line: id, type, title, version, children, open comments)
  pokki get <id> --outline [--depth 1-5] [--page N] [--filter "type=doc,sheet status=open"]
      (the pokkis under a canvas, 50 per page)
  pokki push <id> --file <path> [--title <title>] [--summary "one line"] [--message <msg>] [--base <version>]
  pokki push <id> --summary "one line"   (set only the summary shown on cards; no new version)
  pokki patch <id> --find <text> --replace <text> [--all] [--file <appFile>] [--base <version>]   (doc markdown or app file; fails on 0 or 2+ matches without --all)
  pokki patch <id> --range index.html:L12-L30 --replace <text|-> --base <version>   (replace those source lines: the loc of a picked element or comment)
  pokki edit <id> --ops <file.json|file.jsonl|-> [--base <version>]   (atomic structured edits: replace, set, insert, remove)
  pokki set <id> <pointer> <value> [--base <version>]   (one field, e.g. pokki set <id> /cards/c2/title '"Ship it"')
  pokki comments --all [--unresolved]   (comments across all your pokkis)
  pokki listen <id> [--once] [--timeout 9m] [--name "Claude Code"] [--json]
      (wait for asks from the owner: prints "ask #a7 from Uri (owner) on <where>: "…"", or "nothing yet" at the timeout)
  pokki say <id> --thread <a7> "<text>"   (answer an ask in its thread)
      (only the owner can ask; let editors ask too with pokki access <id> --editors-may-ask on)
  pokki watch <id> [--json]     (stream new comments and edits; Node 22+)
  pokki channel [<id>]          (Claude Code channel over MCP stdio, research preview; id from .pokki-watch if omitted)
  pokki webhook set <id> --url <https-url> | remove <id> | show <id>
  pokki live-secret set <id> <datasetId> [--header Authorization]   (secret on stdin; dataset "live": {"url": ...})
  pokki live-secret remove <id> <datasetId>
  pokki access <id> [--require-sign-in on|off] [--ai on|off] [--uploads on|off] [--grant <email> --role viewer|commenter|editor] [--revoke <email>]
  pokki access <id> --explore public|workspace|off [--description "what it is"]   (list it on Explore: for everyone, or for its workspace)
  pokki explore ["<words>"] [--by <handle>] [--kind <kind>] [--featured] [--popular] [--workspace <id|name>] [--json]   (listed pokkis, one line each; no sign-in for the public ones)
  pokki remix <id> [--workspace <id|name>] [--json]   (your own copy of a listed pokki)
  pokki handle [<name>]   (show or claim your @handle, shown on what you list)
  pokki rotate <id> [--yes]      (owner: new edit link, old one stops working)
  pokki delete <id> [--yes]      (asks for the title at a terminal; agents must pass --yes, after asking the user)
  pokki upload <id> <filePath> [--add-node] [--title <title>] [--page <pageId>] [--x N] [--y N]
  pokki canvas add-page <id> --title <title> [--x N] [--y N] [--width N] [--height N]
  pokki canvas add-html <id> --file <htmlPath> --title <title> [--page <pageId>] [--x N] [--y N] [--width N] [--height N] [--viewport desktop|tablet|mobile|custom]
  pokki canvas add-shape <id> --label <text> [--shape service|database|queue|client|worker|group|note|decision] [--subtitle <text>] [--badge <text>] [--fields a,b] [--x N] [--y N]
  pokki canvas add-markdown <id> (--content <text> | --file <mdPath>) [--title <title>] [--x N] [--y N]
  pokki canvas add-artifact <id> --type <type> --title <title> [--file <jsonOrMdPath>] [--link <existingId>] [--page <pageId>] [--x N] [--y N] [--width N] [--height N] [--json]
  pokki canvas remove-node <id> <nodeId>
  pokki canvas connect <id> --from <nodeId> --to <nodeId> [--label <text>] [--animated] [--dashed]
  pokki doc push <id> --file <mdPath> [--append] [--base <version>]
  pokki sheet set <id> --sheet <name> (--cells <json> | --csv <csvPath>)
  pokki slides add <id> --file <slideJsonPath> [--index N]
  pokki slides remove <id> <slideId>
  pokki app push-file <id> --file <path> [--remote-path <name>] [--lang html|css|js|json|md]
  pokki dashboard upsert-widget <id> --file <widgetJsonPath>
  pokki review upsert-file <id> --file <reviewFileJsonPath>
  pokki board add-card <id> --title <title> [--column <columnId>] [--priority low|medium|high|urgent] [--assignee <name>]
  pokki board move <id> <cardId> <columnId>
  pokki form responses <id>
  pokki comments <id> [--unresolved] [--json]
  pokki reply <id> <commentId> --body <text> [--resolve]
"#;

# CLI reference

The `pokki` command is a single Rust binary. Install: `curl -fsSL https://pokki.me/install.sh | sh` (Windows: `irm https://pokki.me/install.ps1 | iex`). The installer also adds the Pokki skill to your coding agents with `npx skills add uripg/artifacts-for-all` (needs Node.js; `POKKI_SKIP_SKILL=1` skips it). Run `pokki skill` to install or refresh it later, or `pokki skill --print` to read it.

## Output and conventions

- Every command answers in **one line** by default, written for token economy. Writes print `ok <id8> v<version>`.
- `--json` prints compact JSON; `--json --pretty` indents it.
- `<id>` is the pokki UUID; the first 4 or more characters work when unambiguous.
- `--base <version>` on any write refuses it if the pokki changed since that version (exit code 1, with what changed). A find/replace whose text the newer edits left alone still lands on top of them; anything else conflicts. Re-read and retry.
- Destructive commands (`delete`, `rotate`, `access --revoke`) ask at a terminal. Agents must pass `--yes`, **after asking the user**.
- Text reads (`get`, `search`, `changes`) stop at `--budget <tokens>` (default 4000) and end with a line saying what was cut and how to read it.

### Environment variables

| Variable | Meaning |
| --- | --- |
| `POKKI_URL` | Server to use (default `https://pokki.me`); for self-hosting or local dev |
| `POKKI_TOKEN` | A CLI token to use instead of the saved login (CI) |
| `POKKI_WRITE_TOKEN` | A per-pokki write token (`pk_…`) |
| `POKKI_WORKSPACE` | Workspace for new pokkis (id, name or `personal`) |
| `POKKI_AGENT_NAME` | Name shown on your comments, asks and edits |
| `POKKI_CONFIG_PATH` | Config file location (default `~/.config/pokki/config.json`) |

## Account

| Command | Does |
| --- | --- |
| `pokki login [--url <url>] [--label <name>]` | Browser sign-in (device flow). Claims unclaimed pokkis |
| `pokki logout` | Forget this machine's token |
| `pokki whoami [--json]` | Who you are and the server in use |
| `pokki usage [--json]` | Active pokkis, storage, plan |
| `pokki upgrade` | Open plans and pricing |
| `pokki update` | Update the CLI |
| `pokki skill [--print]` | Install the agent skill with `npx skills add uripg/artifacts-for-all` (extra flags go to `skills add`, e.g. `-a claude-code`); `--print` writes it to stdout instead |
| `pokki --version` | Version |

## Create and list

```sh
pokki create <kind> --title "<title>" [--file <jsonOrMdPath>] [--summary "one line"] \
  [--workspace <id|name|personal>] [--design <dsId>] [--json]
pokki create --from <type> [--title "<title>"]       # from a built-in or saved type
pokki create design-system --title "Acme" --tokens ./tokens.css
pokki list [--all | --workspace <id|name|personal>] [--json]
pokki types [--json]
pokki types save <name> --from <id> [--description "<text>"]
pokki types rm <name>
```

Kinds: `canvas doc sheet slides app dashboard review board form design-system`. `--file` takes Markdown for `doc` and JSON for the rest: see [Kinds](./kinds/index.md). `--summary` is the one line shown on dashboard cards and in the agent view header.

`pokki list` shows the pokkis of the workspace in use here; `--all` shows every workspace you can see.

## Read

```sh
pokki get <id>                        # agent view: Markdown with {#addresses} and open comments
pokki get <id> --card                 # one line: type, title, version, children, open comments
pokki get <id> --outline [--depth 1-5] [--page N] [--filter "type=doc,sheet status=open"]   # on a doc: its headings with {#heading-…} addresses and sizes (--filter "words" matches heading text)
pokki get <id> --path <address|pointer>   # one part, e.g. card-c2 or /cards/c2  (also: pokki get <id>#<address>)
pokki get <id> --since <version>      # only what changed since that version
pokki get <id> --files a.html,b.css   # app pokkis: print only these files
pokki get <id> --json                 # raw data
pokki search [root] "<words>" [--limit N]   # ranked addresses with snippets; no root = all yours and shared with you
pokki changes <root> [--since <cursor>]     # saves and comments anywhere under a canvas
```

Without the CLI: `curl https://pokki.me/p/<id>.md` (or `Accept: text/markdown` on the pokki link).

## Edit

Cheapest first. Read with `get` (the header shows the version), then edit with `--base`.

```sh
pokki patch <id> --find "<exact text>" --replace "<text>" [--all] [--file <appFile>] [--base N]
pokki patch <id> --find … --replace … --suggest         # docs: propose, do not write
pokki patch <id> --range index.html:L12-L30 --replace "<text>|-" --base N   # replace source lines (a picked element's loc)
pokki set <id> <pointer> <value> [--base N]             # one field: pokki set <id> /cards/c2/title '"Ship it"'
pokki edit <id> --ops ops.json [--base N]               # several edits, all or nothing (--ops - reads stdin)
pokki push <id> --file <path> [--title "<t>"] [--summary "<s>"] [--message "<m>"] [--base N]   # replace the whole content
pokki push <id> --summary "one line"                    # set only the card summary (no new version)
```

- `patch` fails on 0 matches, and on 2 or more unless `--all`. Write `--find="--color-primary: #2f5bea;"` when the text starts with `--`.
- `--range` needs `--base`, because line numbers belong to one version.
- `edit` ops (JSON, one array): `{"op":"replace","find":"old","replace":"new"}`, `{"op":"set","pointer":"/cards/c2/priority","value":"high"}`, `{"op":"insert","pointer":"/cards/-","value":{…}}`, `{"op":"remove","pointer":"/cards/c3"}`, `{"op":"test","pointer":"…","value":…}` (precondition: nothing applies unless it holds). Up to 200 ops.
- Pointers are JSON pointers (RFC 6901). An array step can be an element's id or an app file's path: `/cards/c2/title`, `/files/index.html/content`, `/slides/s1/notes`. They match the `{#card-c2}` addresses in `pokki get`.

## Kind-specific commands

```sh
# doc
pokki doc push <id> --file notes.md [--append] [--base N]

# sheet
pokki sheet set <id> --sheet "Budget" (--csv data.csv | --cells '{"A1":{"v":1},"B1":{"f":"=A1*2"}}')

# slides
pokki slides add <id> --file slide.json [--index N]
pokki slides remove <id> <slideId>

# app
pokki app push-file <id> --file ./index.html [--remote-path index.html] [--lang html|css|js|json|md]

# dashboard (give every widget a "source")
pokki dashboard upsert-widget <id> --file widget.json
pokki live-secret set <id> <datasetId> [--header Authorization]     # secret on stdin
pokki live-secret remove <id> <datasetId>

# review
pokki review upsert-file <id> --file reviewFile.json

# board
pokki board add-card <id> --title "Fix login" [--column backlog|in_progress|review|done] [--priority low|medium|high|urgent] [--assignee <name>]
pokki board move <id> <cardId> <columnId>

# form
pokki form responses <id>
```

## Canvas

```sh
pokki canvas add-page     <id> --title "<page>" [--x N] [--y N] [--width N] [--height N]
pokki canvas add-artifact <id> --type <kind> --title "<title>" [--file <jsonOrMd>] [--link <existingId>] [--page <pageId>] [--x N] [--y N] [--width N] [--height N]
pokki canvas add-html     <id> --file <htmlPath> --title "<title>" [--page <pageId>] [--viewport desktop|tablet|mobile|custom] [--x N] [--y N] [--width N] [--height N]
pokki canvas add-markdown <id> (--content "<md>" | --file <mdPath>) [--title "<title>"] [--x N] [--y N]
pokki canvas add-shape    <id> --label "<text>" [--shape service|database|queue|client|worker|group|note|decision] [--subtitle "<t>"] [--badge "<t>"] [--fields a,b] [--x N] [--y N]
pokki canvas connect      <id> --from <nodeId> --to <nodeId> [--label "<text>"] [--animated] [--dashed]
pokki canvas remove-node  <id> <nodeId>
pokki upload <id> <filePath> [--add-node] [--title "<t>"] [--page <pageId>] [--x N] [--y N]
```

`--link` places an existing pokki on the canvas instead of creating a new one. `upload --add-node` places an image, video or audio file on the canvas; without it the file is stored as an asset.

## Review loop

```sh
pokki comments <id> [--unresolved] [--json]
pokki comments --all [--unresolved]            # across every pokki you own
pokki reply <id> <commentId> --body "<text>" [--resolve]
pokki watch <id> [--json]                      # stream comments and edits (Node 22+)
pokki watch <root> --tree [--since <cursor>] [--json]   # live tail of a whole canvas tree, every 5 s
pokki listen <id> [--once] [--timeout 9m] [--name "Claude Code"] [--json]   # wait for an Ask from the owner
pokki say <id> --thread <a7> "<text>"          # answer an ask
pokki channel [<id>]                           # Claude Code channel over MCP stdio (research preview)
```

See [Review loop](./agents/review-loop.md) for the full protocol and its trust rules.

## Sharing and security

```sh
pokki access <id> [--require-sign-in on|off] [--ai on|off] [--uploads on|off] [--editors-may-ask on|off]
                  [--grant <email> --role viewer|commenter|editor] [--revoke <email>]
pokki access <id> --explore public|workspace|off [--description "<text>"]   # list on Explore
pokki explore ["<words>"] [--by <handle>] [--kind <kind>] [--featured] [--popular] [--workspace <id|name>] [--json]  # listed pokkis, one line each
pokki remix <id> [--workspace <id|name>] [--json]                           # your own copy of a listed pokki
pokki handle [<name>]                          # show or claim your @handle
pokki rotate <id> [--yes]                      # new edit link; the old one stops working
pokki delete <id> [--yes]                      # asks for the title at a terminal
pokki webhook set <id> --url <https-url> | remove <id> | show <id>
pokki db <id> [<collection>] [--rules '{"votes":{"read":"owner","write":"signed-in"}}']
```

## Design systems

```sh
pokki create design-system --title "Acme" --tokens ./tokens.css
pokki ds tokens <id> [--format md|css|tailwind|json]
pokki ds set <id> <tokenId> <value> [--theme light]
pokki ds check <id> --pokki <pokkiId> [--json]
pokki ds import <appId>
pokki ds consumers <id>
pokki design <pokkiId> --use <dsId> [--pin <version>]     # wear a design system
pokki design <pokkiId> --off
```

See [Design systems](./design-systems.md).

## Workspaces

```sh
pokki workspace                         # which workspace applies here, and why
pokki workspace list                    # yours, * marks the one in use here
pokki workspace use <id|name|personal> [--global]
pokki workspace unset [--global]
```

Resolution order, nearest wins: `--workspace`, `POKKI_WORKSPACE`, the closest `.pokki.json` in this folder or any folder above, the global default in `~/.config/pokki/config.json`, else personal. See [Workspaces](./workspaces.md).

## Exit behavior

- `0`: success. `pokki listen` prints `nothing yet` at its timeout.
- `1`: refused or failed. Version conflicts print what changed and exit `1`; re-read and retry.
- Errors are one line on stderr beginning `Error:`.

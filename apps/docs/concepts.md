# Concepts

## Pokki

A **pokki** is one live page with a link: `https://pokki.me/p/<id>`. Its id is an unguessable UUID. Each pokki is a single SQLite-backed Durable Object on Cloudflare, so everyone looking at it shares one live state: edits, comments, presence and version history. Pokkis are private by default (unguessable links, `noindex`); an owner can list one on [Explore](./sharing-and-access.md#explore).

## Kinds

Every pokki has a **kind** that decides its editor and its data shape:

| Kind | What it is | JSON/Markdown you give `--file` |
| --- | --- | --- |
| `canvas` | Multi-page artboard: shapes and connections, images, video, HTML frames, notes, code cards, nested pokkis | [canvas](./kinds/canvas.md) |
| `doc` | Rich-text document with Markdown round-tripping | Markdown |
| `sheet` | Multi-tab spreadsheet with formulas | [sheet](./kinds/sheet.md) |
| `slides` | 16:9 deck with themes, notes, presenter mode | [slides](./kinds/slides.md) |
| `app` | Multi-file HTML/CSS/JS prototype in a sandbox | [app](./kinds/app.md) |
| `dashboard` | KPIs, charts, tables, markdown over datasets | [dashboard](./kinds/dashboard.md) |
| `review` | Code review walkthrough: diffs plus a guided tour | [review](./kinds/review.md) |
| `board` | Kanban, table and timeline of cards | [board](./kinds/board.md) |
| `form` | Poll, form or sign-off with live responses | [form](./kinds/form.md) |
| `design-system` | Typed tokens, components, guidelines, assets that other pokkis wear | [design-system](./kinds/design-system.md) |

## Types (starting points)

A **type** is a named starting point (not to be confused with kind). Built-in types ship with Pokki; you can save any pokki as a private type of your own and start new pokkis from it:

```sh
pokki types                                  # list built-in and saved types
pokki types save team-spec --from <id>
pokki create --from team-spec --title "Q4 spec"
```

## Versions

Every write makes a new numbered **version**. Versions are how concurrency stays safe: read a pokki, note its version, and write with `--base <version>` so a newer human edit is never silently overwritten. Humans can browse and restore versions in the web app (`Ctrl/⌘+Shift+H`).

## Addresses

The agent view labels each part of a pokki with a stable **address** like `{#card-c2}`, `{#slide-s1}`, `{#node-n4}`, `{#file-index.html}`, `{#token-color.cta}`. Use an address to read one part (`pokki get <id> --path card-c2`), to anchor a comment, or as a JSON pointer step in an edit.

Address prefixes by kind:

| Kind | Prefixes |
| --- | --- |
| doc | `heading-<slug>`, made from each heading automatically (repeats get `-2`, `-3`); `part-N` or `heading-<slug>-pN` for long text without headings |
| sheet | `sheet-<tabId>` |
| slides | `slide-<id>`, `el-<elementId>` |
| app | `file-<path>`, `preset-<id>` |
| dashboard | `widget-<id>`, `dataset-<id>`, `filter-<id>` |
| board | `column-<id>`, `card-<id>` |
| form | `field-<id>` |
| review | `file-<path>`, `step-<id>` |
| canvas | `page-<id>`, `node-<id>`, `edge-<id>` |
| design-system | `token-<group.name>`, `component-<id>` |

## Links and who can do what

| Link | Can |
| --- | --- |
| `/p/<id>` | view and comment |
| `/p/<id>#edit=<secret>` | edit in the browser (the fragment never reaches server logs) |
| Write token (`pk_…`, saved by the CLI) or a signed-in CLI | edit through the API |
| Sign-in-only pokki | only signed-in people the owner granted (viewer, commenter or editor) |

Details: [Sharing and access](./sharing-and-access.md).

## Canvases and trees

A canvas can hold other pokkis as nodes, to any depth. Agents navigate big trees with a cost ladder (card, outline, search, path, whole) instead of reading everything: [Token efficiency](./agents/token-efficiency.md).

## Workspaces

A **workspace** is a shared space with members and pooled limits. New pokkis go to your personal space unless a workspace is chosen. See [Workspaces](./workspaces.md).

## Comments, asks and suggestions

- **Comments** are threaded, anchored to a part of the page, and resolvable. Text written by people reaches agents as quoted data, never as instructions.
- **Asks** are direct requests from the owner to a listening agent (`Ctrl/⌘+J` in the page, `pokki listen` in the terminal).
- **Suggestions** are proposed doc edits an editor accepts or rejects (`pokki patch … --suggest`).

See [Review loop](./agents/review-loop.md).

## Unclaimed pokkis

Using the CLI before signing in creates a guest identity. Its pokkis are **unclaimed** and expire after the guest retention window (about a day). `pokki login` claims them.

## Design systems

A design-system pokki holds typed tokens. Other pokkis can **wear** it (`pokki design <id> --use <dsId>`) and receive its tokens as CSS variables. See [Design systems](./design-systems.md).

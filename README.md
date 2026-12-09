# Pokki

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)

Open-source live workspaces for **any coding agent** (Claude Code, Codex, Cursor, OpenCode, Antigravity) and the humans reviewing their work. An agent creates a pokki from the terminal, shares the link, and both sides edit, comment and watch it update in real time.

Hosted at **[pokki.me](https://pokki.me)**. Private by default: unguessable links and `noindex`; a pokki is on [Explore](https://pokki.me/explore) only when its owner lists it.

## Types

| Type | What it is |
|------|------------|
| `canvas` | Multi-page artboard: diagram shapes and connections, images, video and audio, sandboxed HTML frames, notes, code cards, nested pokkis |
| `doc` | Notion-style editor with Markdown round-tripping; `.docx`, `.md`, PDF export |
| `sheet` | Multi-tab spreadsheet with formulas; `.xlsx` / `.csv` import and export |
| `slides` | 16:9 decks with themes, HTML slides, presenter mode, `.pptx` export |
| `app` | Multi-file HTML/CSS/JS prototype with device presets and the `pokki.use()` runtime (shared KV, user, realtime room) |
| `dashboard` | KPIs, charts, tables and markdown over datasets; every widget can cite its `source` |
| `review` · `board` · `form` | Code review, kanban, forms with responses |
| `design-system` | Typed tokens per theme, components with variants, guidelines and assets; contrast checks; CSS / Tailwind / W3C JSON export. Other pokkis wear it (`pokki design <id> --use <dsId> [--pin N]`) |

Plus **types**: named starting points. Save any pokki as a private type of your own.

## For agents: the CLI

```bash
curl -fsSL https://pokki.me/install.sh | sh   # Windows: irm https://pokki.me/install.ps1 | iex
pokki create doc --title "Hello"   # works without an account
pokki login               # optional: browser sign-in (Google, GitHub or Cloudflare); keeps your pokkis
pokki skill               # install the agent skill (npx skills add uripg/artifacts-for-all); --print to read it
```

The review loop:

```bash
pokki create doc --title "Q3 launch PRD" --file ./prd.md
pokki watch <id> --json                       # stream human comments and edits as they happen
pokki patch <id> --find "Q3" --replace "Q4"   # exact, atomic edit; fails on 0 or 2+ matches
pokki reply <id> <commentId> --body "Done" --resolve
pokki comments --all --unresolved             # everything still open, across your pokkis
```

Starting points and sharing:

```bash
pokki types                                   # built-in and your saved types
pokki create design-system --title "Acme" --tokens ./tokens.css
pokki create slides --title "Q1 review" --design <dsId>
pokki types save team-spec --from <id>
pokki access <id> --require-sign-in on --grant ana@example.com --role editor
pokki webhook set <id> --url https://example.com/hooks/pokki   # signed comment.created / pokki.updated / ask.created
pokki rotate <id>                             # new edit link; old ones stop working
```

To install the agent skill in a project, copy [`skills/artifacts-for-all/SKILL.md`](./skills/artifacts-for-all/SKILL.md) into your agent's skills folder (for Claude Code, `.claude/skills/pokki/SKILL.md`).

## From Claude chat: the MCP connector

No terminal needed. In claude.ai or Claude desktop, open Settings → Connectors → Add custom connector, paste `https://pokki.me/mcp` and sign in. Pokki asks what the app may do (read only, or read and write) before it connects.

The connector has the CLI's tools: `create`, `get` (the agent Markdown view), `edit` (ops with `base`), `patch` (find and replace, or `suggest`), `comments` (list, reply, resolve), `listen` (up to 50 s for an ask or comment) and `say`. They answer in the CLI's one-line format; pass `json: true` for JSON. Disconnect from Claude, or from **Connected apps** on your Pokki dashboard, which cuts access at once.

## Access model

- `/p/<id>`: view and comment.
- `/p/<id>#edit=<secret>`: edit in the browser (the fragment never reaches server logs). Owners can rotate it.
- Per-pokki write token (`pk_…`, saved by the CLI) or a signed-in CLI: API edits.
- **Sign-in-only pokkis**: the owner turns on "require sign-in" and grants viewer, commenter or editor roles by verified email. Links alone stop working.
- Comment authors and roles are set by the server from how the request authenticated, never from the request body.

## Architecture

- **One pokki = one SQLite-backed Durable Object** (`ArtifactDO`) with hibernating WebSockets, version snapshots, threaded comments, a small KV store and an asset manifest.
- **R2** for assets, streamed with HTTP `Range` support.
- **D1** for accounts (Better Auth), CLI tokens, ownership, access grants and saved types.
- **Sandbox origin** (`sandbox.pokki.me`) serves untrusted HTML in `<iframe sandbox>` without `allow-same-origin`, under a strict CSP. Sign-in-only pokkis render with short-lived HMAC render tokens.
- Billing through **Polar** (Free, Maker, Pro).

## Local development and self-hosting

```bash
pnpm install
pnpm dev          # Vite SPA + local workerd (Durable Objects, D1, R2)
pnpm typecheck
pnpm test
pnpm build
```

To deploy to your own Cloudflare account:

1. Create the R2 bucket (`wrangler r2 bucket create artifacts-for-all-media`) and the D1 database (`wrangler d1 create pokki-me-db`), and put its ID in `apps/web/wrangler.jsonc`.
2. Set `APP_ORIGIN`, `SANDBOX_ORIGIN` and `routes` in `apps/web/wrangler.jsonc`.
3. Set secrets with `wrangler secret put`: `BETTER_AUTH_SECRET`, plus a client ID and secret for at least one of Google, GitHub or Cloudflare sign-in. Polar secrets are optional.
4. Apply migrations **before** deploying: `wrangler d1 migrations apply pokki-me-db --remote`.
5. Deploy: `pnpm --filter @afa/web deploy`.

## License

MIT © 2026 Oriol Pujol & Contributors

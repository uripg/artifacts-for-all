# Artifacts for All

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)

An open-source, **Cloudflare Durable Objects + R2** artifact factory for **any coding agent** (Claude Code, Codex, Cursor, OpenCode, Antigravity) — giving agents a shared, live-updating surface for:

- **Infinite Canvas**: Multi-page artboards (moving a page moves its contents), sandboxed HTML iframes (`artifacts-sandbox.kedalen.dev`), R2 images & HTTP-Range-streamed videos, Markdown notes, code cards, live cursors, and standalone HTML/JSON export.
- **Document**: Tiptap v3 Notion-style collaborative editor with Markdown round-tripping, tables, checklists, code blocks, R2 images, `.docx` (`docx`), `.md`, and Print/PDF export.
- **Sheet**: Univer Sheets OSS multi-tab spreadsheet with 500+ Excel formulas, live sync, `.xlsx` (`exceljs`) & `.csv` import/export.
- **Slides**: 16:9 interactive slide studio with themes, drag/resize elements, R2 media, sandboxed HTML slides, speaker notes, fullscreen Presenter Mode, `.pptx` (`pptxgenjs`), and Print/PDF export.

Hosted at **`https://artifacts.kedalen.dev`** — **private by default** (UUIDv4 links, `noindex, nofollow`, no public gallery).

---

## Architecture

- **1 Artifact = 1 SQLite-backed Durable Object (`ArtifactDO`)** with WebSocket Hibernation (`$0` idle connection cost), incremental state persistence, full version snapshots, threaded comments, and R2 asset manifests.
- **Private Cloudflare R2 bucket** streamed via `/a/<uuid>/assets/<assetId>` with HTTP `Range` support for video playback.
- **Isolated HTML Sandbox (`artifacts-sandbox.kedalen.dev`)** serving untrusted HTML inside `<iframe sandbox="allow-scripts allow-forms allow-popups allow-modals">` (never `allow-same-origin`) with strict CSP headers.
- **Split Capabilities**:
  - `/a/<uuid>` — View + Comment by default
  - `/a/<uuid>#edit=<secret>` — Browser edit mode (URL fragment never hits server logs)
  - `afa_<writeToken>` — API & MCP mutations, R2 uploads, deletes

---

## Coding Agent Setup

### Remote Streamable HTTP MCP (16 tools)
```bash
claude mcp add artifacts-for-all --transport http https://artifacts.kedalen.dev/mcp \
  --header "Authorization: Bearer YOUR_FACTORY_API_KEY"
```

### `afa` CLI
```bash
pnpm install && pnpm build
node packages/cli/dist/cli.js config set --url https://artifacts.kedalen.dev --api-key YOUR_FACTORY_API_KEY
node packages/cli/dist/cli.js create canvas --title "UI Exploration"
node packages/cli/dist/cli.js doc push <id> --file ./rfc.md
node packages/cli/dist/cli.js sheet set <id> --sheet "Model" --csv ./data.csv
node packages/cli/dist/cli.js slides add <id> --file ./slide.json
```

See [skills/artifacts-for-all/SKILL.md](./skills/artifacts-for-all/SKILL.md) for the universal agent skill.

---

## Local Development & Self-Hosting

```bash
pnpm install
pnpm dev          # Runs Vite React SPA + local workerd (SQLite DO + local R2)
pnpm typecheck
pnpm test
pnpm build
```

To deploy to your own Cloudflare account:
1. Create an R2 bucket (`wrangler r2 bucket create artifacts-for-all-media`).
2. Update `APP_ORIGIN`, `SANDBOX_ORIGIN`, and `routes` in `apps/web/wrangler.jsonc`.
3. Optionally set `FACTORY_API_KEY` (`wrangler secret put FACTORY_API_KEY`).
4. Run `pnpm --filter @afa/web deploy`.

## License

MIT © 2026 Oriol Pujol & Contributors

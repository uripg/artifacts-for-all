# Artifacts for All

[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)

An open-source, **Cloudflare Durable Objects + R2** artifact factory for **any coding agent** (Claude Code, Codex, Cursor, OpenCode, Antigravity) — giving agents a shared, live-updating surface for:

- **Infinite Canvas** *(Phase 2 — Live)*: Multi-page artboards, sandboxed HTML iframes (`artifacts-sandbox.kedalen.dev`), R2 images & HTTP-Range-streamed videos, Markdown notes, code cards, real-time cursors, comments, and version history.
- **Document** *(Phase 3)*: Collaborative rich text & Markdown with `.docx` export.
- **Sheet** *(Phase 4)*: Multi-tab Univer OSS spreadsheets with 500+ formulas and `.xlsx` export.
- **Slides** *(Phase 5)*: 16:9 interactive slide studio with Presenter Mode and `.pptx` export.

Hosted at **`https://artifacts.kedalen.dev`** — **private by default** (UUIDv4 links, `noindex, nofollow`, no public gallery).

---

## Architecture

- **1 Artifact = 1 SQLite-backed Durable Object (`ArtifactDO`)** with WebSocket Hibernation (`$0` idle connection cost), incremental state persistence, full version snapshots, threaded comments, and R2 asset manifests.
- **Private Cloudflare R2 bucket** streamed via `/a/<uuid>/assets/<assetId>` with HTTP `Range` support for video playback.
- **Isolated HTML Sandbox (`artifacts-sandbox.kedalen.dev`)** serving untrusted HTML inside `<iframe sandbox="allow-scripts allow-forms allow-popups">` (never `allow-same-origin`) with strict CSP headers.
- **Split Capabilities**:
  - `/a/<uuid>` — View + Comment by default
  - `/a/<uuid>#edit=<secret>` — Browser edit mode (URL fragment never hits server logs)
  - `afa_<writeToken>` — API & MCP mutations, R2 uploads, deletes

---

## Coding Agent Setup

### Remote Streamable HTTP MCP
```bash
claude mcp add artifacts-for-all --transport http https://artifacts.kedalen.dev/mcp \
  --header "Authorization: Bearer YOUR_FACTORY_API_KEY"
```

### `afa` CLI
```bash
pnpm install && pnpm build
node packages/cli/dist/cli.js config set --url https://artifacts.kedalen.dev --api-key YOUR_FACTORY_API_KEY
node packages/cli/dist/cli.js create canvas --title "UI Exploration"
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
2. Update `APP_ORIGIN` and `SANDBOX_ORIGIN` in `apps/web/wrangler.jsonc`.
3. Optionally set `FACTORY_API_KEY` (`wrangler secret put FACTORY_API_KEY`).
4. Run `pnpm --filter @afa/web deploy`.

## License

MIT © 2026 Oriol Pujol & Contributors

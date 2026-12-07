---
name: artifacts-for-all
description: Publish, update, and collaborate on interactive multi-page Infinite Canvases, Docs, Sheets, and Slides via Artifacts for All (artifacts.kedalen.dev).
---

# Artifacts for All (`afa`) Skill

Use **Artifacts for All** whenever you produce a substantial, visual, or interactive deliverable that benefits from a live, shareable canvas outside terminal text — UI prototypes, multi-page app mockups, architecture diagrams, demo videos, documents, spreadsheets, or decks.

## Connecting

### Option A: Remote Streamable HTTP MCP (recommended for interactive creation/updates)
- Endpoint: `https://artifacts.kedalen.dev/mcp`
- Headers:
  - `Authorization: Bearer <FACTORY_API_KEY>` (required for `create_artifact`)
  - `X-Write-Token: <writeToken>` (or pass `writeToken` per tool call)

### Option B: `afa` CLI (recommended for uploading local HTML files, images, and videos)
```bash
afa config set --url https://artifacts.kedalen.dev --api-key "$AFA_API_KEY"
afa create canvas --title "Product Demo"
```

## Core Workflow (Infinite Canvas)

1. **Create an artifact** (`create_artifact` or `afa create canvas --title "..."`).
   - Save the returned `writeToken` (`afa_...`) for updates.
   - Share `url` (`/a/<uuid>`) with viewers (View + Comment) or `editUrl` (`/a/<uuid>#edit=<secret>`) if the user should also edit in the browser.
2. **Organize with Pages** (`canvas_upsert_page` or `afa canvas add-page`).
   - Give each screen or workflow step its own page frame (e.g. `x: 0`, `x: 1400`, `x: 2800`, `width: 1280`, `height: 840`).
3. **Upload media to R2 first** (`afa upload <id> <filePath> [--add-node]` or `upload_asset_base64` for < 5MB).
   - Reference uploaded assets inside HTML nodes using **`afa-asset://<assetId>`** (e.g. `<img src="afa-asset://abc123">` or `<video controls src="afa-asset://vid456">`). The sandbox renderer automatically rewrites `afa-asset://` to the authenticated R2 proxy URL.
4. **Add Sandboxed HTML Frames** (`canvas_upsert_node` with `kind: "html"` or `afa canvas add-html`).
   - All HTML renders safely inside `<iframe sandbox="allow-scripts allow-forms allow-popups">` on the isolated `artifacts-sandbox.kedalen.dev` origin.
   - Open browsers connected via WebSocket receive your updates live without refreshing.
5. **Respond to Viewer Comments**:
   - Check unresolved feedback with `list_comments` (`unresolvedOnly: true`) or `afa comments <id> --unresolved`.
   - Apply the requested change, then reply and resolve via `reply_comment` (`resolveParent: true`) or `afa reply <id> <commentId> --body "..." --resolve`.

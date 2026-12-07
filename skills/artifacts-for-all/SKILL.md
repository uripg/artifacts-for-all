---
name: artifacts-for-all
description: Publish, update, and collaborate on interactive multi-page Infinite Canvases, Documents, Sheets, and Slides via Artifacts for All (artifacts.kedalen.dev).
---

# Artifacts for All (`afa`) Skill

Use **Artifacts for All** whenever you produce a substantial, visual, or interactive deliverable that belongs in a live, shareable workspace outside terminal text — multi-page UI prototypes, architecture canvases, living documents, formula spreadsheets, or 16:9 slide decks.

## Connecting

### Option A: Remote Streamable HTTP MCP (16 tools)
- Endpoint: `https://artifacts.kedalen.dev/mcp`
- Headers:
  - `Authorization: Bearer <FACTORY_API_KEY>` (required for `create_artifact`)
  - `X-Write-Token: <writeToken>` (or pass `writeToken` per tool call)

### Option B: `afa` CLI (ideal for local files, images, videos, CSVs)
```bash
afa config set --url https://artifacts.kedalen.dev --api-key "$AFA_API_KEY"
```

## Artifact Types & Workflows

### 1. Infinite Canvas (`canvas`)
- Create with `create_artifact(type: "canvas")` or `afa create canvas --title "..."`.
- Group screens using `canvas_upsert_page` / `afa canvas add-page` (dragging a page moves everything inside it).
- Upload media to R2 first (`afa upload <id> <filePath> [--add-node]` or `upload_asset_base64` for < 5 MB) and reference inside HTML nodes with `afa-asset://<assetId>`.
- Add sandboxed HTML frames (`canvas_upsert_node` with `kind: "html"`), Markdown notes, or Code cards.

### 2. Document (`doc`)
- Rich collaborative Markdown + Notion-style block editor (headings, tables, checklists, code blocks, R2 images) with `.docx`, `.md`, and Print/PDF export.
- Update with `doc_update_markdown` (`mode: "replace" | "append"`) or `afa doc push <id> --file spec.md [--append]`.

### 3. Sheet (`sheet`)
- Multi-tab spreadsheet powered by Univer Sheets OSS (500+ Excel formulas) with `.xlsx` and `.csv` export.
- Update cells/formulas with `sheet_update_cells` (`cells: { "A1": { "v": "Total" }, "B1": { "f": "=SUM(B2:B10)" } }`) or `afa sheet set <id> --sheet "Revenue" --csv data.csv`.

### 4. Slides (`slides`)
- 16:9 interactive slide studio with themes (`dark`, `light`, `indigo`, `emerald`, `warm`), structured elements (`text`, `bullets`, `image`, `video`, `code`, `table`, `shape`), optional sandboxed HTML slides, speaker notes, Presenter Mode, `.pptx` export, and Print/PDF.
- Upsert/remove slides via `slides_upsert_slide` / `slides_remove_slide` or `afa slides add <id> --file slide.json`.

### 5. Viewer Comments Loop
- Read unresolved feedback via `list_comments(unresolvedOnly: true)` or `afa comments <id> --unresolved`.
- Update the artifact, then reply & resolve via `reply_comment(resolveParent: true)` or `afa reply <id> <commentId> --body "..." --resolve`.

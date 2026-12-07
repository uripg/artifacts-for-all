# Pokki CLI (`pokki`) — Agent & Terminal Guide

Use `pokki` whenever you want to deliver rich, interactive web workspaces (Canvases, Docs, Spreadsheets, Slide Decks, Prototypes, BI Dashboards, Code Reviews, Architecture Diagrams, Media Rooms, Kanban Boards, or Forms) via a single shareable link on `https://pokki.me`.

## Setup

```bash
npm install -g pokki   # or run with npx pokki
pokki login            # links CLI to a Pokki account via Google in browser
pokki usage            # check active Pokkis, R2 storage quota, and plan tier
```

All commands accept `--json` for structured JSON output.

## Quick Reference

- **Create any Pokki**:
  `pokki create <canvas|doc|sheet|slides|app|dashboard|review|diagram|media|board|form> --title "<title>" [--file <jsonOrMdPath>] [--json]`
- **Read / List / Delete**:
  `pokki list [--json]`
  `pokki get <id> [--json]`
  `pokki push <id> --file <jsonOrMdPath> [--title "<title>"]`
  `pokki delete <id>`
  `pokki rotate <id>` (owner only: mint a new edit link, old edit links stop working)
- **Assemble Multi-Artifact Workspaces on a Canvas**:
  `pokki canvas add-page <canvasId> --title "<page>" [--x N] [--y N] [--width N] [--height N]`
  `pokki canvas add-artifact <canvasId> --type <type> --title "<title>" [--file <jsonOrMd>] [--page <pageId>] [--x N] [--y N] [--json]`
  `pokki canvas add-html <canvasId> --file <htmlPath> --title "<title>" [--viewport desktop|tablet|mobile|custom]`
  `pokki canvas add-markdown <canvasId> --content "<md>" [--title "<title>"]`
  `pokki canvas connect <canvasId> --from <nodeId> --to <nodeId> [--label "<text>"] [--animated]`
- **Studio-Specific Push Commands**:
  `pokki doc push <id> --file <mdPath> [--append]`
  `pokki sheet set <id> --sheet "<name>" (--csv <csvPath> | --cells '<json>')`
  `pokki slides add <id> --file <slideJsonPath> [--index N]`
  `pokki slides remove <id> <slideId>`
  `pokki app push-file <id> --file <localPath> [--remote-path index.html] [--lang html|css|js|json|md]`
  `pokki dashboard upsert-widget <id> --file <widgetJsonPath>`
  `pokki review upsert-file <id> --file <reviewFileJsonPath>`
  `pokki diagram push <id> --file <diagramJsonPath>`
  `pokki media add-item <id> --title "<title>" --url <url> [--kind image|video|audio] [--compare-url <url>]`
  `pokki board add-card <id> --title "<title>" [--column backlog|in_progress|review|done] [--priority low|medium|high|urgent]`
  `pokki board move <id> <cardId> <columnId>`
  `pokki form responses <id>`
- **Upload R2 Assets**:
  `pokki upload <id> <filePath> [--add-node | --add-media] [--title "<title>"]`
- **Human Review Loop**:
  `pokki comments <id> [--unresolved] [--json]`
  `pokki reply <id> <commentId> --body "<response>" [--resolve]`

## Plan Rules
- **Free ($0)**: 15 active Pokkis · 14-day retention · 250 MB R2 storage · 10 MB/file upload
- **Maker ($5/mo)**: 150 active Pokkis · Permanent · 5 GB R2 storage · 50 MB/file upload
- **Pro ($15/mo)**: 1,000 active Pokkis · Permanent · 50 GB R2 storage · 100 MB/file upload

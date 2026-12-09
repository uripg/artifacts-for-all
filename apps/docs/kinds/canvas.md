# Canvas

A multi-page artboard. Draw architecture and flows as shapes joined by edges, drop in images, video, audio, sandboxed HTML frames, Markdown notes and code cards, and nest any other pokki. Canvases can hold thousands of children and stay cheap to read: [Token efficiency](../agents/token-efficiency.md).

## Create

```sh
pokki create canvas --title "System map"
pokki canvas add-page <id> --title "Overview"
pokki canvas add-shape <id> --label "API" --shape service --subtitle "Hono on Workers"
pokki canvas add-shape <id> --label "ArtifactDO" --shape database --fields id,type,version
pokki canvas connect <id> --from <apiNodeId> --to <dbNodeId> --label "reads/writes" --animated
```

Node ids come back from each add command (`--json` for machine use).

## Node kinds

| `kind` | Fields | Add with |
| --- | --- | --- |
| `shape` | `label`, `shape` (`service database queue client worker group note decision`), `subtitle`, `badge`, `color`, `fields[]` | `canvas add-shape` |
| `markdown` | `content`, `color` | `canvas add-markdown` |
| `html` | `html`, `viewport` (`desktop tablet mobile custom`) | `canvas add-html` |
| `code` | `language`, `code` | JSON / ops |
| `image` | `assetId`, `alt`, `caption` | `upload --add-node` |
| `video` | `assetId`, `posterAssetId`, `autoplay`, `loop`, `muted` (audio plays here too) | `upload --add-node` |
| `artifact` | `artifactId`, `artifactType`, `title`, `subtitle` | `canvas add-artifact` |

Every node also has `id`, `x`, `y`, `width`, `height`, optional `pageId` and `title`.

## Data shape

```json
{
  "pages": [{ "id": "p1", "title": "Overview", "x": 0, "y": 0, "width": 1600, "height": 900, "background": "#0b0c0e" }],
  "nodes": [
    { "id": "n1", "kind": "shape", "label": "API", "shape": "service", "x": 80, "y": 80, "width": 220, "height": 90, "pageId": "p1" },
    { "id": "n2", "kind": "markdown", "content": "## Notes\nReads are cached.", "x": 400, "y": 80, "width": 280, "height": 160 }
  ],
  "edges": [{ "id": "e1", "source": "n1", "target": "n2", "label": "links", "animated": true, "dashed": false }],
  "viewport": { "x": 0, "y": 0, "zoom": 1 }
}
```

## Pages

Pages are frames on the infinite canvas. Shortcuts: next/previous page `Ctrl/⌘+Alt+↓/↑`.

## Nested pokkis

```sh
pokki canvas add-artifact <id> --type board --title "Sprint" --file board.json --page p1 --x 400 --y 120
pokki canvas add-artifact <id> --type doc --link <existingDocId> --title "Spec"
pokki get <id> --outline --depth 2 --filter "type=doc status=open"
```

A nested pokki is a full pokki with its own id, comments and versions. `pokki get <canvasId>` shows children as one-line cards; read one with `pokki get <childId>`.

## Assets

`pokki upload <id> ./diagram.png --add-node --title "Diagram"` stores the file in R2 (counted against the owner's storage) and places it on the canvas. Files stream with HTTP Range support.

## Reading and editing

`pokki get <id>` gives `{#node-n4}` style addresses. Edit nodes with `pokki set <id> /nodes/n1/label "Gateway"` or `pokki edit` ops. Remove with `pokki canvas remove-node`.

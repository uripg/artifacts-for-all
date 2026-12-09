# Kinds

Every pokki has one of ten kinds. This page is the map; each kind has its own page with the data shape the CLI and API accept.

| Kind | Best for | `--file` | Page |
| --- | --- | --- | --- |
| `canvas` | Diagrams, maps, many pokkis in one place | JSON (optional) | [canvas](./canvas.md) |
| `doc` | Specs, PRDs, notes | Markdown | [doc](./doc.md) |
| `sheet` | Tables, budgets, anything with formulas | JSON | [sheet](./sheet.md) |
| `slides` | Decks | JSON | [slides](./slides.md) |
| `app` | Prototypes, small tools | JSON (files) | [app](./app.md) |
| `dashboard` | KPIs and charts over data | JSON | [dashboard](./dashboard.md) |
| `review` | Walking a reviewer through a change | JSON | [review](./review.md) |
| `board` | Tasks, roadmaps | JSON | [board](./board.md) |
| `form` | Polls, intake forms, sign-offs | JSON | [form](./form.md) |
| `design-system` | Tokens and components other pokkis wear | tokens CSS or JSON | [design-system](./design-system.md) |

## How content is given

- `pokki create <kind> --title "…" --file <path>` takes the kind's data as JSON, or Markdown for `doc`. Without `--file` you get an empty, valid pokki of that kind.
- Data is validated on write. A bad shape is refused with a one-line reason naming the field (for ops, the op index).
- Every part has an id; ids are how you address it later (`{#card-c2}`, `/cards/c2/title`).
- Anything stored as a string may contain Markdown where the editor renders Markdown (doc, canvas markdown nodes, board descriptions, dashboard markdown widgets).

## Reading any kind

`pokki get <id>` prints the agent view of any kind: compact Markdown with a header (id, kind, version, an edit hint), content with `{#addresses}` and open comments quoted under what they are about. Structured kinds (boards, sheets, slides) shrink by 40% or more against raw JSON.

## Putting kinds on a canvas

Any kind can be a node on a canvas: `pokki canvas add-artifact <canvasId> --type board --title "Sprint"` creates it in place, `--link <id>` places an existing pokki. See [canvas](./canvas.md).

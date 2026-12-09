# Pokki vs Claude artifacts

A head-to-head, measured on 2026-12-09 with the same agent driving both products: Pokki through its CLI on production (https://pokki.me), Claude artifacts through the artifact tools (`publish_version`, `publish_files`, `read_artifact`, `edit_version`). Raw numbers: [benchmarks/vs-claude-artifacts.json](./benchmarks/vs-claude-artifacts.json).

## Method

- **Tokens** = ceil(UTF-8 bytes of the call plus the answer ÷ 4), for what an agent sends and what it reads back. That approximates a real tokenizer, applied the same way to both sides.
- **Workload**: a 40-step "Launch plan" document (653 tokens as Markdown, 834 as the minimal valid HTML an artifact needs, including its required `<title>` and `claude:search` meta tags), and a 1,000-section page (about 507 KB as Markdown).
- **Runs**: 5 per task, median. Create, read, edit, and a stale-version edit ("conflict") on the same document.
- **Wall clock** is measured from the agent's side: the CLI includes its own start-up (about 170 ms); the artifact tools include the tool bridge. It is not server-side latency.
- Test artifacts and pokkis are private and named "bench".

## Results: a 40-step document

| Task | Claude artifacts | Pokki | Pokki uses |
| --- | ---: | ---: | ---: |
| Create, content sent inline | 1,055 | 52 | 5% |
| Create, from a file on disk | 230 | 52 | 23% |
| Read back | 1,249 | 722 | 58% |
| Edit one line (patch with a base version) | 275 | 29 | 11% |
| Edit with a stale base version | 149 | 51 | 34% |

Why the numbers look this way:

- **Create**: inline, the whole HTML passes through the agent (868 tokens in, 187 back). From a file, only the path does, which is Claude's best case; Pokki's answer is still a one-liner (`created <link>`).
- **Read**: both return the document; Claude's answer adds a JSON header and a safety wrapper (about 180 tokens) around the HTML, and HTML is wordier than Markdown.
- **Edit**: Claude has a real patch tool, `edit_version`, so an edit does not resend the page. Its answer returns the whole version record (about 235 tokens); Pokki answers `ok e0636478 v2 1 replaced`.
- **Conflict**: both refuse a stale write. Pokki's answer says what changed and shows the diff; Claude's says to re-read.

### Wall clock (median, milliseconds)

| Task | Claude artifacts | Pokki |
| --- | ---: | ---: |
| Create (inline / from file) | 521 / 1,252 | 1,208 |
| Read | 447 | 585 |
| Edit | 632 | 616 |
| Stale edit | 445 | 439 |

**Pokki is not faster.** Reads and edits are within noise of each other, and Pokki's create is slower than Claude's inline create. The advantage is in tokens and in what an agent can ask for, not in latency.

### One-time cost

Claude's guide (required before the first publish of a session) is 3,191 tokens; `pokki skill --print` is 4,159 (CLI 0.4.1, re-measured 2026-12-09), about 30% more. Neither is counted above.

## Results: a page of 1,000 sections

Same text on both sides: 1,000 sections (title, a one-line summary on every fourth, 60 words), one mention of a "quokka vendor renewal" and about twenty of "invoice disputes".

| Question | Claude artifacts | Pokki, one doc | Pokki, canvas of 1,000 pokkis* |
| --- | ---: | ---: | ---: |
| What is this? | 653 (first 12 lines) | 57 (`--card`) | 46 |
| What is in here? (first page) | 3,562 (first 100 lines) | 1,181 (`--outline`, 50 headings) | 2,029 (outline page) |
| Where are "invoice disputes" mentioned? | 142,268 (all six reads) | 432 (ten section addresses) | 497 |
| When does the quokka vendor renew? | 25,136 if the first read lands on it; up to 142,268 | 294 (search 59, then `--path` 235) | 85 |
| What changed since my last visit? | 142,268 (no diff; re-read it) | 348 (`get --since`) | 112 |
| Edit one sentence | 298 | 51 | n/a |
| Read the whole thing | 142,268 in six reads of about 25,000 each | 126,720 (or 4,024 cut at the budget) | 4,150 (bounded; links only) |

The single-doc column was measured on production on 2026-12-09, after headings became addressable automatically. An earlier run, before that change, could not find the quokka sentence and returned the whole doc for the invoice search.

\*The canvas column is from `scripts/bench-scale.mjs` on a local dev server on 2026-12-08: 5 real docs plus 995 synthetic ones, since production plans cap how many pokkis exist. Its questions match; its content does not.

A doc with **no headings at all** (400 paragraphs, about 34,000 tokens) is split into automatic `{#part-N}` parts: outline page 1,184, search 55, read the matching part 702, measured on production the same day.

What this says:

- A **single long doc is now navigable in Pokki**: every heading has an address, so an agent reads an outline (about 1,200 tokens for the first 50 sections), searches to a section and reads only it (about 300 tokens), where the artifact tools offer no search or outline, only line ranges you have to guess.
- The advantage grows when content is **structured as many pokkis under a canvas**: each has a card, an address and a search entry, so an agent reads about 46 to 2,000 tokens. The artifact tools have no equivalent of a canvas of separately addressable, searchable pieces.
- Pokki's `--since` and `changes` have no Claude equivalent here; the artifact tools have no diff between versions.

## What was not measured

- **Comments, asks and replies**: an agent cannot create a comment on a Claude artifact, so there was nothing to compare.
- **A well-structured Claude artifact**: the guide advises putting large datasets in separate `.csv`/`.json` files beside the page; read as files, they would cost less than the inlined page above.
- **Model quality or cost**: only token counts and times.
- **Production canvases of 1,000 pokkis**, sharing, workspaces and design systems.
- One agent, one document, 5 runs. Treat the ratios as an order of magnitude, not exact figures.

## Where Claude artifacts are the better fit

You live inside Claude chat, want zero setup, make single pages, and do not need other vendors' agents, review loops or many linked pieces. Its create-and-edit loop is already cheap: about 275 tokens per edit against Pokki's 29, which matters only if you make many.

## Feature comparison

| | Claude artifacts | Pokki |
| --- | --- | --- |
| Works with | Claude | Any coding agent (CLI, MCP, HTTP) |
| Source | Closed | Open source (MIT), self-hostable |
| Agent reads a page as | HTML | Markdown with addresses; cards, outlines, search, since-reads |
| Agent edits by | Exact text edits, or republishing | Exact patches, field sets, all-or-nothing ops, conflict checks |
| Kinds | Page/app | Canvas, doc, sheet, slides, app, dashboard, review, board, form, design system |
| Review loop | Comments | Anchored comments, asks to a listening agent, suggestions, webhooks |
| Many pieces | One page | A canvas holding thousands of pokkis |
| Sharing | Through Claude | Links with view, comment, edit levels; sign-in-only with email grants; workspaces |
| Data in pages | Per-artifact storage | `pokki.use` kv, db, room, assets, comments |

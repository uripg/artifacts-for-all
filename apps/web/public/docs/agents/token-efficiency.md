# Token efficiency

Pokki is built so an agent spends tokens on thinking, not on re-reading and re-sending pages. Every read and write is shaped for that.

## The read ladder

Climb only as far as the question needs. Each step costs more tokens than the one before.

1. `pokki get <id> --card`: one line (type, title, version, children, open comments, summary).
2. `pokki get <id> --outline [--depth 2] [--filter "type=doc status=open"]`: the pokkis under a canvas, 50 per page.
3. `pokki search [root] "<words>"`: ranked addresses with snippets, 10 by default.
4. `pokki get <id> --path <address>` (or `pokki get <id>#<address>`): one part.
5. `pokki get <id>`: the whole pokki.

On a return visit read only what moved: `pokki changes <root> --since <cursor>` for a tree, `pokki get <id> --since <version>` for one pokki.

Ids can be shortened to 4+ characters. Every text read stops at `--budget` tokens (default 4,000) and ends with a line saying what was cut and how to read it. Raise `--budget` only when a cheaper step will not do.

## The write ladder

1. `pokki patch --find --replace`: exact text, no resend.
2. `pokki set <id> <pointer> <value>`: one field.
3. `pokki edit --ops`: several edits in one version, all or nothing.
4. `pokki push --file` / `doc push --append`: only when most of the page changes.

Always add `--base <version>`. Writes answer in one line (`ok 3f2b8a52 v8`).

## Measured

Token cost ~ (command + output bytes) / 4, measured on a local dev server on 2026-12-08, median of 5 runs. "Before" was Pokki's own earlier output format (pretty JSON, full reads, whole-document pushes); "after" is today's one-line answers, agent view and `patch --base`.

| Task | Before | After | Saved |
| --- | ---: | ---: | ---: |
| create | 882 | 46 | 95% |
| read (a doc) | 750 | 701 | 7% |
| edit | 1,429 | 28 | 98% |
| edit conflict | 1,526 | 75 | 95% |
| reply | 177 | 89 | 50% |

A doc is mostly its own Markdown either way, so reading it barely shrinks; structured kinds (boards, sheets, slides) shrink by 40% or more in the agent view.

**Long docs are navigable too.** Every heading has an automatic `{#heading-<slug>}` address, so `--outline` gives a table of contents with sizes, `search <id> "words"` names the section, and `--path heading-<slug>` reads just that. On a 1,000-section doc (about 126,700 tokens whole): outline page 1,178, search then path 56 + 232, read cut at the budget 4,021 (local server, 2026-12-09). A long doc with no headings at all gets automatic `{#part-N}` markers every ~600 tokens: on a 34,000-token headless doc, outline 1,182, search 53, one part 700.

## A canvas 1,000 pages deep

Tree: 1 canvas, 1,000 children, measured the same way.

| Question | Command | Tokens |
| --- | --- | ---: |
| What is this canvas? | `get <id> --card` | 46 |
| What is in here? (first page) | `get <id> --outline` | 2,029 |
| Which sheets are there? | `get <id> --outline --filter type=sheet` | 2,039 |
| What is unfinished? | `get <id> --outline --filter status=open` | 2,132 |
| Where are invoice disputes mentioned? | `search <id> invoice disputes` | 497 |
| When does the vendor renew? | `search` then `get --path` | 85 |
| Overview, then dig into three docs | outline + search + 3 reads | 3,747 |
| What changed since my last visit? | `changes <id> --since <cursor>` | 112 |
| Second outline page | `get <id> --outline --page 2` | 2,023 |
| Read the whole canvas (bounded) | `get <id>` | 4,150 |

For contrast, the unbounded whole-canvas view is about 27,700 tokens (child links only), and reading every child's content as well would be on the order of a million. That is why the ladder exists.

## Habits that save the most

- Ask for a card or an outline before a read.
- Search before opening.
- Patch, don't push.
- Use `--since` on return visits.
- Keep `--summary "one line"` current on pokkis you make: cards and outlines show it instead of content.
- Prefer one `edit --ops` over several `set` calls when changing many fields.

# Doc

A rich-text document that round-trips Markdown. Collaborative editing with presence, selections and comments; exports to `.docx`, `.md` and PDF.

## Create and edit

```sh
pokki create doc --title "Q3 launch PRD" --file prd.md
pokki doc push <id> --file more.md --append
pokki patch <id> --find "Q3" --replace "Q4"
pokki patch <id> --find "Q3" --replace "Q4" --suggest     # propose instead of writing
```

`--file` is plain Markdown: headings, lists, tables, code blocks, links, images, task lists.

## Data shape

```json
{ "markdown": "# Title\n\nBody…", "json": { } }
```

`markdown` is the source of truth for agents. `json` is the editor's own document tree and is regenerated from the Markdown when you write Markdown.

## Suggestions

An agent (or a commenter) can propose an exact find/replace instead of writing it. An editor accepts or rejects it in the doc; accepting records a version under the suggester's name.

```sh
pokki patch <id> --find "ship in Q3" --replace "ship in Q4" --suggest
```

HTTP: `POST /api/v1/artifacts/:id/suggestions`, `POST …/suggestions/:sid/accept|reject`.

## Reading

`pokki get <id>` returns the Markdown with open comments quoted under the paragraph they are about. Every heading gets an address automatically, `{#heading-<slug>}` (the slug of its text; repeats get `-2`, `-3`), so a long doc is navigable without any markup from you:

~~~sh
pokki get <id> --outline                    # table of contents: heading, address, size in tokens
pokki get <id> --outline --depth 2 --filter "risk"   # heading levels, and words in the heading
pokki search <id> "vendor renews"           # hits name the section: <id>#heading-renewals
pokki get <id> --path heading-renewals      # that section and its sub-sections only
~~~

Long text without headings is split automatically too. A stretch longer than about 900 tokens (a whole headless doc, or one big section) is cut at paragraph boundaries into parts of about 600 tokens, marked `{#part-2}`, `{#part-3}`… (inside a section: `{#heading-risks-p2}`). The marker sits on its own line, parts show in `--outline` with their first words and size, search names them, and `--path part-5` reads just that part. A single paragraph with no blank lines inside it is never split.

Addresses are part of the view only; the Markdown you wrote is unchanged. If you copy a heading line or a marker line from the view into `patch --find`, the `{#…}` part is ignored. Docs saved before this are indexed the first time they are opened.

## Export

`Ctrl/⌘+Shift+E` in the web app: `.docx`, Markdown, PDF.

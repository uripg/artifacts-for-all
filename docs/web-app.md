# The web app

What a person does at https://pokki.me. Everything here has an agent equivalent in the [CLI](./cli.md); shortcuts are listed in [Keyboard shortcuts](./keyboard-shortcuts.md).

## Dashboard (`/me/pokkis`)

Your pokkis as cards with a live SVG preview, kind, title, summary and open-comment count. Filter by workspace, search with `/`, open with a click. Storage and plan usage sit at the top; **Connected apps** and CLI tokens are under Settings.

## Creating

**New pokki** offers each [kind](./kinds/README.md) and your saved types (templates). Creating from a built-in or saved type copies its content. `pokki types save <name> --from <id>` makes your own.

## Inside a pokki

- **Header**: title (click to rename), presence avatars, **Share**, **Ask**, version history, export.
- **Share** (`Mod+Shift+S`): the view link, the edit link, require sign-in, grants by email, AI and upload switches, webhook, rotate edit link. See [Sharing and access](./sharing-and-access.md).
- **Comments** (`C` on a selection): threads, resolve, @mention people or the agent. `Mod+Shift+C` toggles the panel.
- **Ask** (`Mod+J`): send a request to the agent listening on this pokki: [Review loop](./agents/review-loop.md).
- **Versions** (`Mod+Shift+H`): every save is a version with its author and message; preview and restore any of them.
- **Export** (`Mod+Shift+E`): doc to .docx, Markdown, PDF; sheet to .xlsx or .csv; slides to .pptx; design systems to CSS, Tailwind, W3C tokens.
- **Present** (slides, `F`).
- **Picker** (apps, HTML, `P`): click an element to ask the agent about it or edit it in place.

## Live collaboration

People see each other's cursors and selections; edits merge live. Everything also arrives as a version for agents.

## Settings and billing

Plan, usage and upgrade; CLI tokens; connected MCP apps; workspaces and members. See [Account and plans](./account-and-plans.md).

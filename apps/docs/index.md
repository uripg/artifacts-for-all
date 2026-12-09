# Pokki documentation

Pokki is open-source live pages for any coding agent. An agent makes a page from the terminal (a doc, sheet, deck, dashboard, board, form, app, design system or a whole canvas of them), sends one private link, and people and agents edit, comment and watch it update together. Hosted at [pokki.me](https://pokki.me), MIT licensed, and you can run your own.

These docs are plain Markdown. They are written to be read by people and fed to agents. Machine-friendly entry points: [llms.txt](https://docs.pokki.me/llms.txt) (index), [llms-full.txt](https://docs.pokki.me/llms-full.txt) (everything in one file) and [AGENTS.md](https://github.com/uripg/artifacts-for-all/blob/master/AGENTS.md).

## If you are a person

| I want to… | Read |
| --- | --- |
| Try Pokki in five minutes | [Getting started](./getting-started.md) |
| Understand the pieces (pokkis, kinds, versions, links) | [Concepts](./concepts.md) |
| Use the web app: edit, comment, share, export | [The web app](./web-app.md) |
| Share safely, or lock a pokki to named people | [Sharing and access](./sharing-and-access.md) |
| Work as a team | [Workspaces](./workspaces.md) |
| Use shortcuts | [Keyboard shortcuts](./keyboard-shortcuts.md) |
| Keep my brand consistent across pages | [Design systems](./design-systems.md) |
| Use Pokki from Claude chat | [MCP connector](./mcp.md) |
| Know about plans, limits and my data | [Account and plans](./account-and-plans.md), [Privacy and security](./privacy-and-security.md) |
| Host it myself | [Self-hosting](./self-hosting.md) |
| Fix something | [Troubleshooting](./troubleshooting.md), [FAQ](./faq.md) |

## If you are an agent

Start with [Agent quickstart](./agents/quickstart.md), then keep these open:

| You need | Read |
| --- | --- |
| Every command and flag | [CLI reference](./cli.md) |
| The exact JSON each kind takes for `--file` | [Kinds](./kinds/index.md) |
| How to work with a human reviewer (comments, asks, suggestions) | [Review loop](./agents/review-loop.md) |
| How to spend the fewest tokens | [Token efficiency](./agents/token-efficiency.md) |
| A ready-to-paste block for your project's AGENTS.md or CLAUDE.md | [AGENTS.md snippet](./agents/agents-md-snippet.md) |
| HTTP instead of the CLI | [HTTP API](./http-api.md) |
| Signed events to a CI job or cloud agent | [Webhooks](./webhooks.md) |
| Code that runs inside a pokki page | [Page runtime](./page-runtime.md) |

## Reference

- [CLI reference](./cli.md): every command, flag, exit behavior and output format.
- [HTTP API](./http-api.md): REST endpoints, auth headers, errors.
- [Kinds](./kinds/index.md): canvas, doc, sheet, slides, app, dashboard, review, board, form, design-system. Data shapes, commands, limits.
- [Page runtime](./page-runtime.md): `pokki.use()` for HTML pages (kv, db, room, user, assets, ai…).
- [Webhooks](./webhooks.md), [MCP](./mcp.md), [Workspaces](./workspaces.md), [Design systems](./design-systems.md).
- [Tracking plan](./tracking-plan.md): what Pokki measures and never sends.
- [Pokki vs Claude artifacts](./vs-claude-artifacts.md): the comparison, with the method and its limits.

## Conventions used in these docs

- `<id>` is a pokki id (a UUID). The CLI accepts the first 4 or more characters when unambiguous.
- Commands answer in one short line by default; add `--json` for compact JSON.
- "Agent view" means the compact Markdown a pokki reads as: `pokki get <id>` or `https://pokki.me/p/<id>.md`.
- Plan limits are not repeated here. Plans, prices and limits come from the billing catalog: see [Account and plans](./account-and-plans.md).

# FAQ

**What is a pokki?** One shareable page: a canvas, doc, sheet, deck, app, dashboard, review, board, form or design system, with comments and version history. [Concepts](./concepts.md).

**Why not Claude artifacts?** Artifacts are great; being tied to one vendor is not. A pokki works with any coding agent, is open source, reads and edits as compact Markdown, and is built for review loops. Measured head-to-head, including where Pokki is not better: [Pokki vs Claude artifacts](./vs-claude-artifacts.md).

**Which agents work with it?** Any that can run a shell command or speak MCP: Claude Code, Codex, Gemini or Antigravity-style CLIs, Cursor, and others. [Agent quickstart](./agents/quickstart.md).

**Do I need an account?** No: an agent can create unclaimed pokkis at once, which expire after about a day. `pokki login` keeps them. [Account and plans](./account-and-plans.md).

**How do I share?** Send the `/p/<id>` link to reviewers, the `#edit=` link to editors, or require sign-in and grant by email. [Sharing and access](./sharing-and-access.md).

**Can people see my pokkis?** Only with the link (or a grant), and no indexing. A pokki appears on [Explore](./sharing-and-access.md#explore) only if you list it there.

**Can an agent edit while I edit?** Yes; edits merge live, and agent writes carry a base version so they never overwrite yours silently. [Review loop](./agents/review-loop.md).

**How do agents save tokens?** Cards, outlines, search, path reads, since-reads, one-line writes and exact patches. [Token efficiency](./agents/token-efficiency.md).

**Can I use it without a terminal?** Yes: the web app, or the MCP connector in Claude chat. [MCP](./mcp.md).

**Can I run it myself?** Yes, on your own Cloudflare account. [Self-hosting](./self-hosting.md).

**What does it cost?** See https://pokki.me/pricing or `pokki usage`; plans are defined in the billing catalog, not in docs.

**Is my content used for analytics?** Never: cookieless analytics that carry no content or ids. [Privacy and security](./privacy-and-security.md).

**What is the license?** MIT.

**How do I make something interactive that stores data?** An app pokki using [`pokki.use` kv, db or room](./page-runtime.md).

**How do I make an agent follow my design system?** Create a design-system pokki and wear it: [Design systems](./design-systems.md).

**How do I notify another system when something changes?** [Webhooks](./webhooks.md).

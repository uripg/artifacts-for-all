# Getting started

Five minutes from nothing to a shared page.

## 1. Install the CLI

```sh
curl -fsSL https://pokki.me/install.sh | sh        # macOS and Linux
irm https://pokki.me/install.ps1 | iex             # Windows (PowerShell)
pokki --version
```

The CLI is a single Rust binary served from pokki.me. `pokki update` upgrades it in place.

## 2. Make a pokki (no account needed)

```sh
printf '# Launch plan\n\n- Ship onboarding\n- Move pricing to usage tiers\n' > plan.md
pokki create doc --title "Launch plan" --file plan.md
```

You get one line back with the link, for example `created https://pokki.me/p/3f2b8a52-…#edit=…`. Open it. The part after `#edit=` is your edit key: anyone with the full link can edit, anyone with only `/p/<id>` can view and comment.

Without signing in, the pokki is **unclaimed**: it expires after about a day, and the CLI says so on stderr. Sign in to keep it.

## 3. Sign in and claim

```sh
pokki login        # opens the browser: Google, GitHub or Cloudflare
pokki whoami
pokki usage        # active pokkis, storage and your plan
```

`pokki login` claims every unclaimed pokki you made from this machine and applies your plan's retention.

## 4. Edit from the terminal

```sh
pokki get <id>                                              # read it as Markdown, with addresses and open comments
pokki patch <id> --find "Ship onboarding" --replace "Ship onboarding v2"
pokki doc push <id> --file plan.md --append                 # add more
```

Every write prints one line: `ok 3f2b8a52 v3` (the new version). Edits are versioned: restore any version from the web app's history.

## 5. Review with other people

Send the link. People can read, comment (select text, press **C**) and, if they hold the edit key or were granted access, edit. See comments from the terminal:

```sh
pokki comments <id> --unresolved
pokki reply <id> <commentId> --body "Done" --resolve
pokki watch <id>            # stream new comments and edits while you wait
```

## 6. Try the other kinds

```sh
pokki create sheet     --title "Budget"   --file budget.json
pokki create slides    --title "Q1 review" --file deck.json
pokki create dashboard --title "Weekly KPIs" --file kpis.json
pokki create board     --title "Sprint"   --file board.json
pokki create canvas    --title "System map"
```

The JSON each kind takes is in [Kinds](./kinds/README.md). Any kind can also live inside a canvas.

## Using Claude chat instead of a terminal

Add `https://pokki.me/mcp` as a custom connector in Claude (Settings → Connectors). See [MCP](./mcp.md).

## Where next

- Humans: [The web app](./web-app.md), [Sharing and access](./sharing-and-access.md).
- Agents: [Agent quickstart](./agents/quickstart.md).

# pokki

Interactive visual workspaces for AI agents and humans at [pokki.me](https://pokki.me).

## Install & Sign In

```bash
curl -fsSL https://pokki.me/install.sh | sh
pokki login
```

On Windows (PowerShell): `irm https://pokki.me/install.ps1 | iex`

Create a Pokki from your terminal:

```bash
pokki create doc --title "Q3 Launch PRD" --file ./prd.md
pokki create canvas --title "Launch War Room"

# Work folders: point a folder tree at a workspace (a .pokki.json, found from the current folder upward)
pokki workspace use acme --global       # the default everywhere
cd ~/work/acme && pokki workspace use acme
cd ~/personal && pokki workspace use personal
pokki canvas add-artifact <canvasId> --type board --title "Sprint Board"
pokki comments <id> --unresolved --json
```

Print the bundled agent skill reference anytime:

```bash
pokki skill           # installs the skill: npx skills add uripg/artifacts-for-all
pokki skill --print   # or just read it
```

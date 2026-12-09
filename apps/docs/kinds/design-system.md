# Design system

A pokki of typed design tokens, components, Markdown guidelines and assets. Other pokkis wear it and receive the tokens as CSS variables. Full workflow: [Design systems](../design-systems.md).

## Create

```sh
pokki create design-system --title "Acme" --tokens ./tokens.css
pokki create design-system --title "Acme" --file ds.json
pokki ds import <appId>                 # build one from an existing app's tokens.css
```

`--tokens` reads CSS custom properties in `:root`. A `.dark` block or `prefers-color-scheme: dark` becomes the dark theme; `var(--x)` becomes an alias.

## Data shape

```json
{
  "themes": ["light", "dark"],
  "tokens": [
    { "id": "color.cta", "type": "color", "value": { "light": "#e4f222", "dark": "#e4f222" }, "description": "Primary action" },
    { "id": "space.4", "type": "dimension", "value": "16px" },
    { "id": "color.link", "alias": "color.cta" }
  ],
  "components": [
    { "id": "button", "title": "Button", "html": "<button class=\"btn {variant} {state}\">Save</button>", "css": ".btn{background:var(--color-cta)}", "variants": ["primary", "ghost"], "states": ["default", "hover"], "guidance": "Use one primary per view." }
  ],
  "guidelines": "# Voice\nPlain and direct.",
  "assets": [{ "assetId": "abc123", "role": "logo", "name": "Wordmark" }]
}
```

- **Token ids** are `group.name` (`color.cta`, `space.4`); the CSS variable is `--group-name`.
- **Token types**: `color dimension fontFamily fontWeight duration cubicBezier number shadow`.
- A token has either a `value` (one string, or one per theme) or an `alias` to another token, never both.
- **Colors** are validated: hex, `rgb()`, `hsl()`, `hwb()`, `lab()`, `lch()`, `oklab()`, `oklch()`, `color()`, `transparent`, `currentColor`. A typo like `#e4f2zz` is refused.
- **Components**: `{variant}` and `{state}` in the HTML are filled in for each preview. HTML and CSS are capped at 20,000 characters each.
- **Asset roles**: `logo font icon image other`.
- Up to 8 themes. Guidelines up to 200,000 characters.

## Export

`pokki ds tokens <id> --format css|tailwind|json|md` and the web app's export: CSS variables, Tailwind config, W3C design-tokens JSON (`tokens.json`).

## Addresses

`{#token-color.cta}` and `{#component-button}`; comments can anchor to either.

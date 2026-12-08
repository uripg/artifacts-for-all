import type { ArtifactType } from './types.js';

// A pokki type: a named starting point that `pokki create --from <name>` copies.
export interface PokkiTemplate {
  name: string;
  baseType: ArtifactType;
  description: string;
  title: string;
  data: unknown;
}

const DESIGN_SYSTEM_TOKENS = "/* Design tokens: the source of truth. Agents read and edit this file; every pokki you build should reuse these names. */\n:root {\n  /* Color */\n  --color-bg: #ffffff;\n  --color-surface: #f6f6f4;\n  --color-text: #1a1a18;\n  --color-text-muted: #6b6b66;\n  --color-border: #e3e3de;\n  --color-primary: #2f5bea;\n  --color-primary-text: #ffffff;\n  --color-success: #1f8a4c;\n  --color-warning: #b26b00;\n  --color-danger: #c8322b;\n\n  /* Type */\n  --font-sans: ui-sans-serif, system-ui, -apple-system, \"Segoe UI\", sans-serif;\n  --font-mono: ui-monospace, \"SF Mono\", Menlo, monospace;\n  --text-xs: 12px;\n  --text-sm: 14px;\n  --text-md: 16px;\n  --text-lg: 20px;\n  --text-xl: 28px;\n  --text-2xl: 40px;\n  --leading: 1.5;\n\n  /* Space, radius, shadow */\n  --space-1: 4px;\n  --space-2: 8px;\n  --space-3: 12px;\n  --space-4: 16px;\n  --space-6: 24px;\n  --space-8: 32px;\n  --radius-sm: 6px;\n  --radius-md: 10px;\n  --radius-lg: 16px;\n  --shadow-sm: 0 1px 2px rgb(0 0 0 / 0.06);\n  --shadow-md: 0 4px 16px rgb(0 0 0 / 0.08);\n}\n\n@media (prefers-color-scheme: dark) {\n  :root {\n    --color-bg: #141413;\n    --color-surface: #1e1e1c;\n    --color-text: #f0f0ec;\n    --color-text-muted: #a3a39c;\n    --color-border: #33332f;\n    --color-primary: #7d9bff;\n    --color-primary-text: #0d1330;\n  }\n}\n";

const DESIGN_SYSTEM_HTML = "<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\" />\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />\n<title>Design system</title>\n<style>\n  * { box-sizing: border-box; }\n  body { margin: 0; font: var(--text-md)/var(--leading) var(--font-sans); background: var(--color-bg); color: var(--color-text); }\n  main { max-width: 960px; margin: 0 auto; padding: var(--space-8) var(--space-6); }\n  h1 { font-size: var(--text-2xl); margin: 0 0 var(--space-2); letter-spacing: -0.02em; }\n  h2 { font-size: var(--text-lg); margin: var(--space-8) 0 var(--space-4); }\n  p.lead { color: var(--color-text-muted); margin: 0; }\n  code { font-family: var(--font-mono); font-size: var(--text-xs); color: var(--color-text-muted); }\n  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: var(--space-4); }\n  .swatch { border: 1px solid var(--color-border); border-radius: var(--radius-md); overflow: hidden; background: var(--color-surface); }\n  .swatch div { height: 64px; }\n  .swatch span { display: block; padding: var(--space-2) var(--space-3); }\n  .type-row { display: flex; align-items: baseline; gap: var(--space-4); padding: var(--space-2) 0; border-bottom: 1px solid var(--color-border); }\n  .type-row code { width: 90px; flex: none; }\n  .row { display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center; }\n  .btn { font: inherit; font-size: var(--text-sm); padding: var(--space-2) var(--space-4); border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-bg); color: var(--color-text); cursor: pointer; }\n  .btn:focus-visible, .input:focus-visible { outline: 2px solid var(--color-primary); outline-offset: 2px; }\n  .btn-primary { background: var(--color-primary); color: var(--color-primary-text); border-color: transparent; }\n  .btn-danger { background: var(--color-danger); color: #fff; border-color: transparent; }\n  .input { font: inherit; font-size: var(--text-sm); padding: var(--space-2) var(--space-3); border-radius: var(--radius-sm); border: 1px solid var(--color-border); background: var(--color-bg); color: var(--color-text); min-width: 240px; }\n  .card { background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: var(--space-6); box-shadow: var(--shadow-sm); max-width: 360px; }\n  .card h3 { margin: 0 0 var(--space-2); font-size: var(--text-md); }\n  .card p { margin: 0; color: var(--color-text-muted); font-size: var(--text-sm); }\n  .space { display: flex; align-items: flex-end; gap: var(--space-4); }\n  .space div { background: var(--color-primary); border-radius: 2px; }\n</style>\n</head>\n<body>\n<main>\n  <h1>Design system</h1>\n  <p class=\"lead\">Tokens live in <code>tokens.css</code>. Change them there and this page updates.</p>\n\n  <h2>Color</h2>\n  <div class=\"grid\" id=\"colors\"></div>\n\n  <h2>Type</h2>\n  <div id=\"type\"></div>\n\n  <h2>Space</h2>\n  <div class=\"space\" id=\"space\"></div>\n\n  <h2>Components</h2>\n  <div class=\"row\">\n    <button class=\"btn btn-primary\">Primary</button>\n    <button class=\"btn\">Secondary</button>\n    <button class=\"btn btn-danger\">Delete</button>\n    <label><span hidden>Email</span><input class=\"input\" placeholder=\"name@example.com\" aria-label=\"Email\" /></label>\n  </div>\n  <div style=\"height: var(--space-6)\"></div>\n  <div class=\"card\">\n    <h3>Card title</h3>\n    <p>Surfaces use --color-surface, --radius-lg and --shadow-sm.</p>\n  </div>\n</main>\n<script>\n  const css = getComputedStyle(document.documentElement);\n  const colors = ['bg', 'surface', 'text', 'text-muted', 'border', 'primary', 'success', 'warning', 'danger'];\n  document.getElementById('colors').innerHTML = colors\n    .map((n) => `<div class=\"swatch\"><div style=\"background: var(--color-${n})\"></div><span><code>--color-${n}</code><br>${css.getPropertyValue('--color-' + n).trim()}</span></div>`)\n    .join('');\n  document.getElementById('type').innerHTML = ['2xl', 'xl', 'lg', 'md', 'sm', 'xs']\n    .map((n) => `<div class=\"type-row\"><code>--text-${n}</code><span style=\"font-size: var(--text-${n})\">The quick brown fox</span></div>`)\n    .join('');\n  document.getElementById('space').innerHTML = [1, 2, 3, 4, 6, 8]\n    .map((n) => `<div title=\"--space-${n}\" style=\"width: var(--space-${n}); height: var(--space-${n})\"></div>`)\n    .join('');\n</script>\n</body>\n</html>\n";

export const TEMPLATE_NAME_RE = /^[a-z0-9][a-z0-9-]{1,39}$/;
export const TEMPLATE_MAX_BYTES = 512 * 1024;

// Built-in types live in code; owners add private ones with `pokki types save`.
export const BUILTIN_TEMPLATES: PokkiTemplate[] = [
  {
    name: 'design-system',
    baseType: 'app',
    title: 'Design system',
    description: 'Living style guide: color, type, space tokens in tokens.css plus core components',
    data: {
      entryFile: 'index.html',
      defaultViewport: 'desktop',
      presets: [],
      files: [
        { path: 'index.html', language: 'html', content: DESIGN_SYSTEM_HTML },
        { path: 'tokens.css', language: 'css', content: DESIGN_SYSTEM_TOKENS },
      ],
    },
  },
];

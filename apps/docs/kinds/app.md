# App

A multi-file HTML/CSS/JS prototype served from a sandbox origin, with a device switcher, state presets, a console stream and an element picker. Pages can keep data and talk to each other through [the page runtime](../page-runtime.md).

## Create and edit

```sh
pokki create app --title "Landing" --file app.json
pokki app push-file <id> --file ./index.html                       # or --remote-path pages/pricing.html
pokki patch <id> --find "Start free" --replace "Start now" --file index.html
pokki patch <id> --range index.html:L12-L30 --replace "<h1>New</h1>" --base 7
```

## Data shape

```json
{
  "files": [
    { "path": "index.html", "language": "html", "content": "<!doctype html><link rel=stylesheet href=style.css><h1>Hello</h1>" },
    { "path": "style.css", "language": "css", "content": "body{font:16px system-ui}" }
  ],
  "entryFile": "index.html",
  "presets": [{ "id": "empty", "name": "Empty cart", "state": { "items": [] } }],
  "defaultViewport": "desktop"
}
```

`language` is `html css js json md`. `defaultViewport` is `desktop tablet mobile`.

## Thumbnail

Dashboard cards draw a sketch of the page's headings and buttons (a publicly listed pokki shows a real screenshot on Explore instead). To show your own picture on the drawn cards, put a 640×400 image in the entry file's `<head>`:

```html
<meta name="pokki:thumbnail" content="data:image/jpeg;base64,…">
```

PNG, JPEG or WebP as a base64 data URI only.

## Sandbox

The page runs on `sandbox.pokki.me` inside an `<iframe sandbox>` **without** `allow-same-origin`, under a strict CSP. Sign-in-only pokkis render with short-lived HMAC render tokens. Never put secrets in the files.

## Element picker and asks

Press `P` in the page to pick an element; `Enter` asks the agent about it, `E` edits it in place. The pick carries its source location (`index.html:L42`), which an agent can patch directly with `--range`.

## Wearing a design system

`pokki create app --title "Landing" --design <dsId>` loads `/ds/<dsId>/tokens.css` first in `<head>`, so use `var(--color-cta)` and friends: [Design systems](../design-systems.md).

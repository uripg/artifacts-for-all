# Design systems

A design system is a pokki of typed tokens (colors per theme, type, space, radius, motion, aliases), components (an HTML snippet with variants and states), Markdown guidelines and assets. Other pokkis wear it, so a deck, an app and a canvas share one source of truth.

## Make one

```sh
pokki create design-system --title "Acme" --tokens ./tokens.css
```

`tokens.css` holds CSS custom properties in `:root`. A `.dark` block (or `prefers-color-scheme: dark`) becomes the dark theme, and `var(--x)` becomes an alias. An existing app with a `tokens.css` converts with `pokki ds import <appId>`. You can also give full JSON: see [design-system kind](./kinds/design-system.md).

## Wear it

```sh
pokki create app --title "Landing" --design <dsId>
pokki design <pokkiId> --use <dsId> [--pin 4]      # existing pokki; --pin freezes a version
pokki design <pokkiId> --off
```

The sandbox then serves `/ds/<dsId>/tokens.css` first in `<head>`, so write `var(--color-cta)` instead of literal values. Without `--pin` a pokki follows the latest version of the system.

## Read and change tokens

```sh
pokki ds tokens <dsId>                       # table; add --format css|tailwind|json|md
pokki ds set <dsId> color.cta "#d8ff3a" [--theme light]
pokki ds consumers <dsId>                    # which pokkis wear it
```

`ds set` refuses a bad color. The version note says how many pokkis the change affects.

Token ids are `group.name` (`color.cta`, `space.4`); the CSS variable is `--group-name`.

## Check for drift

```sh
pokki ds check <dsId> --pokki <pokkiId> [--json]
```

Lists off-system colors (with the nearest token), fonts missing from the tokens, and contrast pairs under WCAG AA.

## The agent routine

Before building UI pokkis (apps, slides, canvas HTML) for a project:

1. `pokki list`: if a `design-system` exists, read its tokens (`pokki ds tokens <id>`).
2. Otherwise create one from the project's tokens.
3. Wear it when creating: `--design <dsId>`.
4. Use `var(--…)`, not literals.
5. Run `pokki ds check` before handing over.

## Web app

Open a design-system pokki to see tokens swatches, live components with variants and states, contrast checks, guidelines and assets. Export CSS, Tailwind or W3C tokens JSON.

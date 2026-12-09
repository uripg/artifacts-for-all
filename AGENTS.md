# AGENTS.md

Guidance for coding agents working in this repository. (To *use* Pokki from your own project, see [apps/docs/agents/quickstart.md](apps/docs/agents/quickstart.md) and [apps/docs/agents/agents-md-snippet.md](apps/docs/agents/agents-md-snippet.md); machine index: https://docs.pokki.me/llms.txt.)

## What this is

Pokki: open-source live pages for any coding agent (MIT). A pnpm monorepo:

| Path | What |
| --- | --- |
| `apps/web/` | Cloudflare Worker (Hono, Durable Object per pokki, D1, R2) and the Vite + React SPA |
| `apps/web/worker/` | API routes (`routes/`), Durable Object (`do/ArtifactDO.ts`), libs |
| `apps/web/src/` | The SPA: pages, components, editors per kind, home page motion scenes (`motion/`) |
| `packages/shared/` | Zod schemas and types shared by worker, web and tests (`src/types.ts`), agent-view renderer |
| `packages/cli/` | The `pokki` CLI, Rust (installed from https://pokki.me/install.sh) |
| `skills/artifacts-for-all/SKILL.md` | The agent skill `pokki skill` installs (from skills.sh) and `pokki skill --print` prints |
| `apps/docs/` | User and agent documentation: Markdown pages built with VitePress, published at https://docs.pokki.me (pokki.me/docs redirects there) |
| `scripts/` | Benchmarks (`bench-tokens.mjs`, `bench-scale.mjs`) |

## Commands

```sh
pnpm install
pnpm dev            # SPA + local workerd
pnpm typecheck      # shared + web (tsc) + CLI clippy -D warnings
pnpm test           # shared + web (vitest) + CLI tests + CLI parity
pnpm build          # shared, web, CLI
pnpm docs:dev       # docs site on localhost
pnpm docs:build     # build apps/docs (checks links, writes llms-full.txt)
pnpm docs:deploy    # build and deploy to docs.pokki.me
```

Run typecheck and tests before calling work done.

## Conventions

- TypeScript, single quotes, no default Prettier reformatting of untouched code.
- Schemas live in `packages/shared/src/types.ts`; validate at the API boundary.
- Plans, prices and limits come from the billing catalog (Polar). Never hardcode them in code, UI copy or docs.
- Privacy: cookieless analytics only; never send content, titles, comments or ids to PostHog or Sentry ([apps/docs/tracking-plan.md](apps/docs/tracking-plan.md)).
- Agent-first: every UI capability needs a CLI, MCP or API path, and outputs should stay token-cheap (one-line writes, budgeted reads).
- Changing a CLI command or kind shape? Update the matching page in `apps/docs/`, `skills/artifacts-for-all/SKILL.md`, and run `pnpm docs:build`.
- Database changes need a D1 migration; apply before deploy (`wrangler d1 migrations apply pokki-me-db --remote`).
- Commit and push only when asked.

## Docs map

[apps/docs/index.md](apps/docs/index.md) is the index: getting started, concepts, CLI, kinds, review loop, token efficiency, HTTP API, MCP, webhooks, page runtime, workspaces, design systems, sharing, self-hosting, troubleshooting, FAQ.

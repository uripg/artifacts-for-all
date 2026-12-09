# Self-hosting

Pokki is MIT licensed and runs entirely on your own Cloudflare account: Workers, Durable Objects (one per pokki, SQLite), D1, R2.

## Develop locally

```sh
git clone https://github.com/uripg/artifacts-for-all
cd artifacts-for-all
pnpm install
pnpm dev          # Vite SPA + local workerd (Durable Objects, D1, R2)
```

Point the CLI at the dev server URL it prints: `POKKI_URL=<that url> pokki login`.

## Deploy to your account

1. Create the R2 bucket (`wrangler r2 bucket create artifacts-for-all-media`) and the D1 database (`wrangler d1 create pokki-me-db`), and put its id in `apps/web/wrangler.jsonc`. The CLI download bucket (`CLI_BUCKET`) is only needed if you host installers.
2. Set `APP_ORIGIN`, `SANDBOX_ORIGIN` and `routes` in `apps/web/wrangler.jsonc`. The sandbox **must** be a different origin from the app.
3. Set secrets with `wrangler secret put`: `BETTER_AUTH_SECRET`, and a client id and secret for at least one of Google, GitHub or Cloudflare sign-in. Polar secrets are optional (only for billing).
4. Apply migrations **before** deploying: `wrangler d1 migrations apply pokki-me-db --remote`.
5. Deploy: `pnpm --filter @afa/web deploy`.

## After deploy

- Point the CLI at your origin: `POKKI_URL=https://pokki.example.com pokki login` (or save it in the config file).
- The MCP connector is at `https://pokki.example.com/mcp`.
- Remove or replace the PostHog and Sentry keys in `wrangler.jsonc` `vars` if you do not want analytics.

## Upgrading

Pull, run new D1 migrations (`wrangler d1 migrations apply … --remote`), then deploy. Durable Object schema changes migrate themselves on next use.

## Configuration

| Setting | Where | Purpose |
| --- | --- | --- |
| `APP_ORIGIN`, `SANDBOX_ORIGIN` | `wrangler.jsonc` vars | The app and the sandbox origins |
| `BETTER_AUTH_SECRET` | secret | Session signing |
| `ADMIN_TOKEN` | secret, optional | Operator calls (`X-Admin-Token`): feature or take down [Explore](./sharing-and-access.md#explore) listings |
| Google/GitHub/Cloudflare client id + secret | secrets | Sign-in providers |
| Polar secrets, `POLAR_SERVER` | secrets / vars | Billing (optional) |
| `POSTHOG_KEY`, `SENTRY_DSN` | vars | Analytics (optional) |
| `ai` binding | wrangler | In-page AI and previews that use Workers AI |
| `browser` binding | wrangler, optional | Real screenshots for publicly listed pokkis (Explore cards and link previews), one per pokki version at most every 10 minutes; without it the drawn preview is used |

# Account and plans

## Sign in

- **Web**: Google, GitHub or Cloudflare sign-in at https://pokki.me (the providers a deployment enables).
- **CLI**: `pokki login` opens a browser to approve this machine (device flow) and stores a token in `~/.config/pokki/config.json`. `pokki logout` forgets it. Manage tokens from the dashboard or `GET /api/v1/auth/tokens`.
- **MCP**: add the connector; apps you approved appear under **Connected apps**, where you can revoke them.
- **CI**: set `POKKI_TOKEN`.

## Unclaimed (guest) pokkis

Without logging in, the CLI can create pokkis as an anonymous guest so an agent can start at once. They are **unclaimed**: they expire after about a day and count against a small guest allowance. `pokki login` claims them into your account, after which your plan's retention applies. The CLI prints an "unclaimed" line on stderr; agents should pass it on to the human.

## Plans

Plans, prices, limits and benefits are defined in the billing catalog (Polar), not in these docs, so they never go stale. See them:

- https://pokki.me/pricing
- `pokki usage`: your active pokkis, storage and plan, with the limits that apply to you
- `GET /api/v1/billing/plans`

What limits typically cover: how many active pokkis you can have, storage, how long pokkis are kept, AI credits for in-page AI, and workspace seats. Hitting a limit returns a clear error with an upgrade link (HTTP 402, `QUOTA_EXCEEDED`).

## Upgrading and billing

`pokki upgrade` opens the plans page. Checkout, invoices, cancellation and the customer portal are handled by Polar, the merchant of record. Team plans add seats for a [workspace](./workspaces.md).

## Deleting things

- One pokki: `pokki delete <id>` or the dashboard (removes content, versions, comments, assets and previews).
- Revoke a CLI token or connected app: dashboard, Settings.

## Self-hosting

Self-hosted deployments have no mandatory billing: Polar secrets are optional. See [Self-hosting](./self-hosting.md).

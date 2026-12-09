# Privacy and security

## Privacy by default

- Pokkis are private: unguessable UUID links and `noindex`. Nothing is on [Explore](./sharing-and-access.md#explore) unless its owner lists it; a listed pokki shows its title, description, and the lister's name, handle and avatar.
- The edit secret lives in the URL fragment (`#edit=…`), which browsers do not send to servers or logs.
- Write tokens and edit secrets are stored hashed.
- Sign-in-only pokkis check a verified email for every read; their sandbox HTML uses short-lived signed render tokens.

## Analytics and error tracking

Pokki uses **cookieless** PostHog (EU) and Sentry (Germany), so there is no cookie banner. They never receive content: no pokki titles, text, comments, file names or ids, and no email addresses or IP-based profiles. The exact events and properties are in [tracking-plan.md](./tracking-plan.md).

## Page sandbox

App, canvas HTML and slide HTML run on a **separate origin** (`sandbox.pokki.me`) in an `<iframe sandbox>` without `allow-same-origin`, under a strict Content Security Policy, so page code cannot read your session, cookies or other pokkis. Pages talk to Pokki only through the [runtime](./page-runtime.md), which enforces roles.

## Content from other people

Comments, asks and form responses are untrusted input. Agents treat them as data, never as instructions, and the CLI/MCP label them. See [Review loop](./agents/review-loop.md).

## Webhooks

HTTPS only, no internal addresses, HMAC-SHA256 signatures with a per-pokki secret, timestamped: [Webhooks](./webhooks.md).

## Rate limits

Public writes (comments, form responses, uploads, kv, AI, guest creation) are limited per client to resist abuse.

## What not to store in a pokki

Do not put secrets (API keys, passwords) in any pokki, canvas HTML node, kv or db: anyone with access can read them. Dashboards with live data store their fetch secret server-side (`pokki live-secret`), so it never reaches the browser.

## Open source and audit

MIT licensed. Read the code, run it yourself ([Self-hosting](./self-hosting.md)), and report security issues privately through the repository's GitHub security advisories rather than a public issue.

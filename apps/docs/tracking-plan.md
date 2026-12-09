# Tracking plan

What Pokki measures, where it goes, and what it must never send. The code follows this file:
server events in `apps/web/worker/lib/analytics.ts` (`RULES`), browser setup in
`apps/web/src/lib/observability.ts`, Sentry options in `apps/web/worker/instrument.server.ts`.
The public summary is the `/privacy` page (`apps/web/src/pages/PrivacyPage.tsx`); change both together.

## Legal basis and rules

- **No consent banner, so no cookies.** PostHog runs in `cookieless_mode: 'always'` with
  `person_profiles: 'never'`, no autocapture, no session replay, no surveys. Sentry sets no cookies
  and has no Session Replay (pokki URLs carry edit secrets in the fragment).
- **EU processing.** PostHog EU cloud (`eu.i.posthog.com`), Sentry organization `pokkigroup`
  on the DE region, IP storage turned off in both Sentry projects.
- **Legitimate interest**: reliability and product improvement, disclosed on `/privacy`.
- **Opt-out signals.** Global Privacy Control or Do Not Track switch off browser analytics.
- **Never send**: pokki content, titles, comment/ask/suggestion text, file names, emails, names,
  raw user or pokki ids, edit secrets, write tokens, OAuth codes, IP addresses, request headers,
  bodies or query strings.
- **Identity.** Signed-in actions use `u_` + the first 32 hex characters of SHA-256(user id). Anonymous calls use
  `distinct_id: "anonymous"` with `$process_person_profile: false`. A guest has its own hashed id; when
  `pokki login` claims its pokkis, a `$create_alias` event merges it into the account, so one person is counted once.
- **Local dev sends no analytics** (`POSTHOG_KEY=` in `.dev.vars`, localhost skipped); Sentry tags it
  `development`.

## Server events (PostHog)

Every server event carries `source` (`web`, `cli`, `mcp`, `link` for edit-link/write-token
callers, `anonymous`), `plan` when signed in, and `$geoip_disable: true`.

| Event | When | Extra properties |
| --- | --- | --- |
| `signed_up` | A new account is created | |
| `signed_in` | A session starts (web sign-in, CLI approval) | |
| `cli_linked` | `pokki login` approved in the browser | |
| `$create_alias` | An account claims a guest's pokkis; merges the two people | `alias` (the guest's hashed id) |
| `cli_token_revoked` | A CLI token is revoked from the dashboard | |
| `mcp_app_registered` | An MCP client registers (DCR) | |
| `mcp_consent_decided` | Approve or Deny on the consent page | `accepted` |
| `mcp_app_disconnected` | Disconnect in Connected apps | |
| `$mcp_tool_call` | Any MCP tool call, in PostHog MCP Analytics' format (sent by hand, not with their SDK) | `$mcp_tool_name`, `$mcp_duration_ms`, `$mcp_is_error`, `$mcp_error_type`, `$mcp_protocol_version`, `$mcp_client_user_agent`, `write_scope`. Never `$mcp_parameters`, `$mcp_response`, `$mcp_intent` or error text: they would carry pokki content |
| `pokki_created` | A pokki is made (any client), or a sub-pokki inside a canvas | `pokki_type`, `inside_canvas` |
| `pokki_edited` | A write through the API (ops, patch, kind helpers, canvas) | `via` |
| `pokki_deleted` / `pokki_version_restored` | Delete, restore | |
| `pokki_moved_to_workspace` | Moved into a workspace | |
| `pokki_listing_changed` / `pokki_remixed` | Explore listing or description changed; a listed pokki copied | |
| `handle_claimed` | A handle is claimed or changed (the handle itself is never sent) | |
| `comment_posted` / `comment_updated` | Comment or reply; edit or resolve | |
| `suggestion_created` / `suggestion_decided` | Suggested edit; accept or reject | `decision` |
| `ask_sent` / `ask_answered` / `ask_settings_changed` | Ask the agent; agent replies | |
| `access_granted` / `access_revoked` / `access_settings_changed` | Sharing changes | |
| `edit_link_rotated` | New edit link | |
| `design_linked` / `design_unlinked` | Design system worn or removed | |
| `webhook_set` / `webhook_removed` | Pokki webhook changes | |
| `form_response_submitted` | A form pokki gets a response | |
| `asset_uploaded` / `page_ai_used` / `page_db_written` | Page runtime features | |
| `type_saved` / `type_deleted` | Saved types | |
| `workspace_created` / `workspace_member_added` / `workspace_member_removed` | Teams | |
| `checkout_started` | Personal or team checkout opened | `team` |
| `subscription_started` / `subscription_canceled` / `subscription_ended` | Polar webhooks | `team` |
| `request_refused` | A call refused for a plan cap, sign-in wall or stale base | `code` |
| `rate_limited` | Any 429 | |

Reads (`get`, views, listen) are not tracked one by one; browser pageviews cover web views.

## Browser events (PostHog)

| Event | When | Properties |
| --- | --- | --- |
| `$pageview` / `$pageleave` | Navigation (history changes) | URL cut to origin + path, ids as `:id` |
| `copied` | A copy button (install command, connector URL, links) | `what` (the button's label key, never the text) |

Not tracked, on purpose: clicks (autocapture), session recordings, heatmaps, form inputs.

## Errors and performance (Sentry)

| Project | Covers | Settings |
| --- | --- | --- |
| `pokkigroup/pokki-app` | Worker routes (Hono), ArtifactDO, console warn/error as logs | traces 10% in production, 100% in development; `dataCollection` off for user info, cookies, headers, bodies, query, AI and MCP payloads, DB data; release = Cloudflare version id |
| `pokkigroup/pokki-frontend` | React app: uncaught and caught React errors, page loads and API spans | traces 10% / 100%; same `dataCollection`; `#edit=` and OAuth query values filtered from every event and breadcrumb |

Source maps: `pnpm run deploy` uploads both builds with the Sentry CLI (debug IDs), then deletes the
browser `.map` files so they are never served. It needs `sentry auth login` on the deploying machine.

## Possible later (needs a consent banner first)

Session Replay (PostHog or Sentry), autocapture/heatmaps, person profiles with plan and signup cohort,
feature-flag experiments, and in-CLI telemetry (would need an opt-in prompt).

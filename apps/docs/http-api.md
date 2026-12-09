# HTTP API

Everything the web app and the CLI do goes through this API. Base: `https://pokki.me/api/v1` (your own origin when self-hosting). Bodies and answers are JSON unless noted.

## Authentication

| Credential | Header | For |
| --- | --- | --- |
| CLI token (from `pokki login`, or an unclaimed guest token) | `Authorization: Bearer <token>` | Create pokkis; everything an account can do |
| Session cookie | (browser) | The web app |
| Write token `pk_…` (returned once at create) | `Authorization: Bearer pk_…` | Edit one pokki |
| Edit secret | `X-Edit-Secret: <secret>` | Edit one pokki (the `#edit=` secret) |
| OAuth access token | `Authorization: Bearer …` | MCP connector clients |

Reads of a pokki need no credential unless it requires sign-in. Errors are `{ "error": "…" }` with the matching status (400 invalid, 401 sign in, 403 not allowed, 404 missing, 409 version conflict, 402 plan limit with `code` and `upgradeUrl`, 429 rate limited).

## Create and read

```sh
curl -X POST https://pokki.me/api/v1/artifacts \
  -H "Authorization: Bearer $POKKI_TOKEN" -H "Content-Type: application/json" \
  -d '{"type":"doc","title":"Launch plan","data":{"markdown":"# Launch plan\n\n- Ship onboarding"},"summary":"Q3 launch plan"}'
```

Answer (201):

```json
{ "id": "3f2b8a52-…", "url": "https://pokki.me/p/3f2b8a52-…", "editUrl": "https://pokki.me/p/3f2b8a52-…#edit=…",
  "writeToken": "pk_…", "editSecret": "…", "expiresAt": null, "artifact": { "…": "…" } }
```

Create body: `type`, `title` (1 to 200), `data?` (shape by kind: [Kinds](./kinds/index.md)), `author?`, `message?`, `summary?` (one line, up to 200), `workspaceId?`.

| Route | Does |
| --- | --- |
| `GET /artifacts/:id` | The pokki as JSON (`data`, `version`, …) |
| `GET https://pokki.me/p/:id.md` | **Agent view** (Markdown). Also `Accept: text/markdown` on `/p/:id`. Query: `path=<address|pointer>`, `since=<version>`, `files=a.html,b.css`. Cards, outlines and token budgets are applied by the CLI |
| `GET /artifacts/:id/preview.svg` | A static SVG preview (cards, social images) |
| `GET /me/pokkis[?workspace=personal\|<uuid>]` | Your pokkis |
| `GET /search?q=<words>[&root=<id>&limit=N]` | Ranked search (Markdown answer) across your pokkis, or one canvas tree with `root` |
| `GET /changes?root=<id>&since=<cursor>[&limit=N&format=json]` | What changed anywhere under a canvas (Markdown, or JSON with `format=json`) |
| `DELETE /artifacts/:id` | Delete (owner) |

## Write

| Route | Body | Notes |
| --- | --- | --- |
| `PATCH /artifacts/:id` | `{ title?, summary?, data?, author?, message?, baseVersion? }` | Replace whole data. `baseVersion` stale means 409 |
| `POST /artifacts/:id/patch` | `{ find, replace, all?, file?, author?, message?, baseVersion?, suggest? }` or `{ range: "index.html:L12-L30", replace, baseVersion }` | Exact find/replace; 0 or many matches without `all` fail |
| `POST /artifacts/:id/ops` | `{ base?, ops: [...], author?, message? }`, 1 to 200 ops | All or nothing. Ops: `replace set insert remove test` (JSON pointers) |
| `POST …/doc/markdown` | Markdown body fields | Doc write/append |
| `POST …/sheet/cells` · `…/slides` · `…/app/files` · `…/dashboard/widgets` · `…/review/files` · `…/board/cards` · `…/board/move` | per kind | Kind helpers behind the CLI commands |
| `POST …/canvas/pages` · `…/canvas/nodes` · `…/canvas/edges` · `…/canvas/sub-artifacts` · `DELETE …/canvas/nodes/:nodeId` | per node | Canvas building blocks |
| `POST …/assets` | multipart file | Upload to R2 (counts toward storage) |

Version history: `GET …/versions`, `POST …/versions/:version/restore`.

## Comments, asks, suggestions

| Route | Does |
| --- | --- |
| `GET /artifacts/:id/comments` | Threads |
| `POST …/comments` | `{ author, role: "human"\|"agent", body (≤8000), anchor?, parentId?, mentions? }` |
| `PATCH …/comments/:commentId` | `{ resolved?, body? }` |
| `GET …/people` | People who can be @mentioned |
| `GET/POST …/suggestions`, `POST …/suggestions/:sid/accept\|reject` | Doc suggestions |
| `GET/POST …/asks`, `POST …/asks/settings` (who may ask), `POST …/asks/:thread/replies` | Owner-to-agent asks and replies |

## Access and sharing

| Route | Does |
| --- | --- |
| `GET/POST/DELETE …/access` | List grants; grant (`{ email, role }`); revoke |
| `PUT …/access/settings` | `{ requireSignIn?, aiEnabled?, viewerUploads? }` (booleans, owner only) |
| `POST …/secrets/rotate` | New edit secret (owner) |
| `GET/PUT/DELETE …/webhook` | [Webhooks](./webhooks.md) |
| `PUT …/workspace` | Move into a workspace |
| `GET/PUT …/listing` | [Explore](./sharing-and-access.md#explore) listing: `{ listed?: "public" \| "workspace" \| null, description? (≤280) }` (owner; editors for `workspace`) |
| `POST …/remix` | Copy a listed pokki into a new one you own (`{ workspaceId? }`); answers like `POST /artifacts` |
| `GET /explore?q=&by=&kind=&workspace=&before=` | Listed pokkis, newest first (48 per page; `next` is the `before` of the following page). `sort=popular` orders by remixes and `featured=1` shows the featured picks (one page each). No sign-in for the public page; `workspace` needs membership |
| `GET /artifacts/:id/thumb` | The miniature: a JPEG screenshot for a publicly listed pokki, otherwise a redirect to `preview.svg` |
| `GET /profiles/:handle` | `{ handle, name, image, listed, remixes }` for a handle's public listings |
| `PUT /internal/explore/:id` | Operators only (`X-Admin-Token`, off unless `ADMIN_TOKEN` is set): `{ featured: boolean }` features a publicly listed pokki, `{ unlist: true }` takes any pokki off Explore |
| `PUT /me/handle` | `{ handle }`: claim or change your @handle (409 when taken) |

## Page data (the runtime's backend)

`GET/PUT/DELETE …/kv`, `…/db` (collections, rules), `POST …/ai`, `GET …/live/:datasetId` and its `…/secret`. Used by [the page runtime](./page-runtime.md).

## Forms

`POST …/form/responses` (anyone with the link while open), `GET` and `DELETE` (editor or owner).

## Design systems

`GET/PUT/DELETE …/design` (wear a system), `GET …/consumers` (who wears this one). The CLI's `ds` commands compose these.

## Workspaces and types

`GET/POST /workspaces`, `GET/PUT/DELETE /workspaces/:wid/members`, `GET /workspaces/:wid/pokkis`, `GET/PUT/DELETE /types/:name` ([Workspaces](./workspaces.md)).

## Auth endpoints (`/api/v1/auth`)

| Route | Does |
| --- | --- |
| `GET /providers`, `GET /me` | Sign-in methods; who am I |
| `POST /device/start`, `/device/poll`, `/device/approve` | CLI browser sign-in (device flow) |
| `POST /guest` | An unclaimed guest token (rate limited) |
| `POST /claim` | Claim a guest's pokkis into your account |
| `GET/DELETE /tokens` | CLI tokens |
| `GET/DELETE /connected-apps` | MCP/OAuth apps you approved |

## Billing (`/api/v1/billing`)

`GET /plans` returns the live catalog (names, prices, limits); `POST /checkout` and `/team-checkout` open checkout. Plans and limits come from the billing provider, never from these docs: see [Account and plans](./account-and-plans.md).

## Limits

Public writes (comments, form responses, uploads, kv, AI) are rate limited per client; a 429 carries retry guidance. A plan limit returns 402 with `code: "QUOTA_EXCEEDED"` and an `upgradeUrl`.

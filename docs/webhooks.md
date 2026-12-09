# Webhooks

A pokki's owner can have Pokki POST signed events to an HTTPS endpoint, so a CI job or cloud agent can react without holding a connection open.

## Set up

```sh
pokki webhook set <id> --url https://example.com/hooks/pokki
pokki webhook show <id>
pokki webhook remove <id>
```

`set` prints the **signing secret once**; store it. The URL must be `https`, with no credentials, and not `localhost`, `*.localhost`, `*.internal`, a bare IP, or a name that spells an IP (`127.0.0.1.nip.io`). Only the owner can manage webhooks.

## Events

| Event (`X-Pokki-Event`) | When | `data` |
| --- | --- | --- |
| `comment.created` | Someone comments | the comment |
| `pokki.updated` | The pokki changed | `{ version, updatedAt, author, message }` |
| `ask.created` | The owner pressed **Ask** | `{ ask }`: the ask message (`id`, `threadId`, `sender`, `role`, `body`, `context`, `createdAt`) |

`pokki.updated` is throttled to one per 10 seconds; the last change in a window is sent when the window ends, so a receiver always sees the final state. `author` and `message` let you skip your own agent's edits.

## Payload

```json
{ "event": "pokki.updated", "pokkiId": "3f2b8a52-…", "sentAt": 1796817522000, "data": { "version": 8, "updatedAt": 1796817522000, "author": "Claude Code", "message": "Fix typo" } }
```

Headers: `Content-Type: application/json`, `User-Agent: pokki-webhooks/1`, `X-Pokki-Event`, `X-Pokki-Signature`.

## Verify the signature

`X-Pokki-Signature: t=<unix seconds>,v1=<base64>` where `v1` = base64 of HMAC-SHA256(`secret`, `"<t>.<raw body>"`).

```js
import { createHmac, timingSafeEqual } from 'node:crypto';

export function verify(secret, rawBody, header, toleranceSec = 300) {
  const parts = Object.fromEntries(header.split(',').map((p) => p.split('=', 2)));
  const age = Math.abs(Date.now() / 1000 - Number(parts.t));
  if (!(age <= toleranceSec)) return false;
  const expected = createHmac('sha256', secret).update(parts.t + '.' + rawBody).digest('base64');
  const given = (parts.v1 || '').replace(/ /g, '+');
  return given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
}
```

Always hash the **raw** body, not re-serialized JSON.

## Delivery

Best effort: one attempt, no retries. Treat webhooks as a wake-up and re-read the pokki (`pokki get <id> --since <version>`) for the truth.

## Answering an ask from a webhook

When `ask.created` arrives and no `pokki listen` is running, a job can read the ask, act on the pokki, and reply with `pokki say <id> --thread <threadId> "…"`. See [Review loop](./agents/review-loop.md).

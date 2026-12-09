# Sharing and access

Pokkis are **private by default**: unguessable UUID links, `noindex`, no public gallery. There is no way to browse other people's pokkis.

## The three kinds of link

| Link | Gives |
| --- | --- |
| `https://pokki.me/p/<id>` | View and comment |
| `https://pokki.me/p/<id>#edit=<secret>` | Edit in the browser. The secret is in the URL fragment, which browsers never send to servers, so it stays out of logs |
| A write token (`pk_…`) | Edit through the API or CLI. The CLI saves it when it creates a pokki |

Share the first link with reviewers; keep the second for people who should edit. If an edit link leaks, rotate it:

```sh
pokki rotate <id> --yes          # owner only: mints a new edit secret; old edit links stop working
```

## Sign-in-only pokkis

Turn on **require sign-in** and grant named people a role by verified email. Links alone then stop working.

```sh
pokki access <id> --require-sign-in on
pokki access <id> --grant ana@example.com --role editor      # viewer | commenter | editor
pokki access <id> --revoke ana@example.com --yes
```

No email is sent; tell the person the link. They sign in with the granted address (it must be verified on their account).

| Role | Can |
| --- | --- |
| viewer | read |
| commenter | read, comment, answer polls |
| editor | all of the above, edit |
| owner | all, plus share, rotate, webhooks, delete |

Comment authors and roles are set by the server from how the request authenticated, never from the request body. Sign-in-only pokkis render their HTML with short-lived HMAC render tokens, and their WebSockets cannot be promoted to editor by an in-band secret.

## Other owner settings

```sh
pokki access <id> --uploads on          # signed-in viewers may upload files into the pokki
pokki access <id> --ai on               # pages may call pokki.use('ai') (the owner's credits)
pokki access <id> --editors-may-ask on  # editors, not only the owner, may ask a listening agent
```

## Lifetime

Pokkis on plans with retention expire after the plan's window; unclaimed (guest) pokkis expire after about a day. See [Account and plans](./account-and-plans.md). The owner can delete any pokki: `pokki delete <id> --yes` (this removes versions, comments and assets, and its previews).

## What leaves Pokki

Page HTML runs on a separate sandbox origin without access to your session. Webhooks go only where the owner sets them. Analytics never include content: [Privacy and security](./privacy-and-security.md).

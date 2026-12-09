# Sharing and access

Pokkis are **private by default**: unguessable UUID links and `noindex`. Nobody can browse your pokkis unless you list one on [Explore](#explore).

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

## Explore

[pokki.me/explore](https://pokki.me/explore) shows pokkis their owners chose to list. Each card has the title, a description, and who listed it. Anyone can open a listed pokki, and anyone signed in can **remix** it: a copy of its current content in a new pokki they own.

```sh
pokki access <id> --explore public --description "Launch checklist with owners and dates"
pokki access <id> --explore workspace     # only members of its workspace see it, on their Explore page
pokki access <id> --explore off           # take it off Explore
pokki explore "launch" [--by <handle>] [--kind doc] [--popular] [--featured] [--workspace <id|name>]   # one line per listed pokki
pokki remix <id>                          # your own copy; its write token is saved like a created one's
```

| Listed for | Who finds it | Who may list it |
| --- | --- | --- |
| `public` | Everyone, signed in or not | The owner, and only while the pokki opens by link (not sign-in-only) |
| `workspace` | Members of the pokki's workspace | The owner or an editor |

The page filters by kind, orders by newest or most remixed, and shows each card's remix count. **Featured** picks sit on top; whoever runs the instance chooses them (see the [HTTP API](./http-api.md)) and can take a listing down. From an MCP client, use the `explore`, `remix` and `listing` [tools](./mcp.md).

A publicly listed pokki gets a real picture: a screenshot of its page, taken when it is listed and again after it changes (at most every 10 minutes). It is the Explore card and the image link previews show (`og:image`). Workspace listings and unlisted pokkis keep the drawn preview and the Pokki brand card.

Listing never widens access: turning on require sign-in, or moving a pokki out of its workspace, takes it off the matching page. A remix starts private and unlisted. Uploaded files and the sub-pokkis of a canvas are not copied; the remix points at the original's. Guests cannot list; sign in first.

### Handles

Claim a handle to list under `@you` instead of your account name, and to get a profile page at `pokki.me/u/<handle>` with everything you listed publicly. Handles are unique, 3 to 20 characters (`a-z`, `0-9`, `_`, `-`), and you can change yours; the old one becomes free.

```sh
pokki handle            # show yours
pokki handle ana        # claim or change it
```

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

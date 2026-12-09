# Workspaces

A workspace is a shared space for a team: members with roles, and pooled limits. Without one, pokkis live in your personal space.

## Roles

| Role | Can |
| --- | --- |
| owner | everything, including managing members; the workspace's pokkis belong to the owner, so removing a member takes their access with it |
| editor | create and edit pokkis in the workspace |
| commenter | read and comment |
| viewer | read |

Members are identified by verified email, and paid seats (from billing) cap how many there can be: inviting past the cap is refused with `SEATS_EXCEEDED` and an upgrade link. The owner always stays an editor-or-better member. Role changes apply to open sockets immediately. Creating in a workspace needs editor access and uses the workspace's pooled limits; the owner pays for pooled AI credits.

## From the terminal

```sh
pokki workspace list                         # yours, * marks the one in use here
pokki workspace use acme --global            # default everywhere (a name, an id, or a unique prefix)
cd ~/work/acme && pokki workspace use acme   # writes .pokki.json: this folder and everything below it
cd ~/personal && pokki workspace use personal   # opt a folder out of a global default
pokki workspace                              # which workspace applies here, and why
pokki create doc --title "Spec" --workspace acme
pokki list                                   # the workspace in use here
pokki list --all                             # every workspace you can see
```

### Which workspace applies

Nearest wins:

1. `--workspace <id|name|personal>`
2. `POKKI_WORKSPACE`
3. the closest `.pokki.json` in the current folder or any folder above it (`{"workspace":"<id>"}`; files without a `workspace` key are skipped; invalid JSON is an error)
4. the default in `~/.config/pokki/config.json`
5. personal

`personal` (any case) means no workspace. `pokki create` and `pokki list` print `workspace: <name> (from <source>)` on stderr when it did not come from a flag. A name or unique prefix works in `--workspace` and `POKKI_WORKSPACE`.

This lets you keep "work" folders pointing at one workspace, other folders at another, and personal projects at none.

## HTTP

```
GET    /api/v1/workspaces                      # yours, with role
POST   /api/v1/workspaces        { "name": "Acme" }
GET    /api/v1/workspaces/:wid/members
PUT    /api/v1/workspaces/:wid/members     { "email": "ana@example.com", "role": "editor" }   # owner only
DELETE /api/v1/workspaces/:wid/members?email=ana@example.com
GET    /api/v1/workspaces/:wid/pokkis
PUT    /api/v1/artifacts/:id/workspace         # move a pokki into a workspace
GET    /api/v1/me/pokkis?workspace=personal|<id>
```

See [HTTP API](./http-api.md).

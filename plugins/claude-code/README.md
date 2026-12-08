# Pokki plugin for Claude Code

The plugin lets Claude hear comments and edits on a Pokki while it keeps working.

## Monitor (listening)

1. Put the Pokki's id in `.pokki-watch` at the project root (`echo <id> > .pokki-watch`).
2. Start Claude Code with the plugin (`claude --plugin-dir plugins/claude-code`, or install it from a marketplace).

The `pokki-watch` monitor runs `pokki watch <id> --json`, and each JSON line reaches Claude as a notification. Without `.pokki-watch` the monitor exits quietly. `pokki` must be on PATH (`curl -fsSL https://pokki.me/install.sh | sh`) and signed in (`pokki login`).

Tested 2026-12-08 on Claude Code 2.1.339:
- An idle session wakes on each event and takes a turn.
- A new comment on the Pokki was answered about 3 seconds after it was posted.
- Claude treats the comment as someone else's request and asks before acting on it.
- Monitors run only in interactive sessions. They do not start with `-p`.

## Channel (two-way, research preview)

`pokki channel [<id>]` is an MCP stdio server that acts as a Claude Code channel. It reads the id from `.pokki-watch` when none is given.
- Each new comment reaches the session as a `<channel source="pokki">` message.
- The `reply` tool answers a comment, and resolves it with `resolve: true`.
- The agent's own replies are not echoed back.

Add it to the project's `.mcp.json`:

```json
{ "mcpServers": { "pokki": { "command": "pokki", "args": ["channel"] } } }
```

Then start Claude Code with `claude --dangerously-load-development-channels server:pokki`.

Custom channels are not on the approved list, so the development flag is required. It works only in interactive sessions, and Team and Enterprise orgs must enable channels.

Tested 2026-12-08 on Claude Code 2.1.339: a comment asking for a reply of "pong" was delivered to an idle session. Claude called `reply`, and the comment was answered and resolved in about 5 s.

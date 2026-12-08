# Pokki plugin for Claude Code

The plugin lets Claude hear comments and edits on a Pokki while it keeps working.

## Monitor (listening)

1. Put the Pokki's id in `.pokki-watch` at the project root (`echo <id> > .pokki-watch`).
2. Start Claude Code with the plugin (`claude --plugin-dir plugins/claude-code`, or install it from a marketplace).

The `pokki-watch` monitor runs `pokki watch <id> --json`, and each JSON line reaches Claude as a notification. Without `.pokki-watch` the monitor exits quietly. `pokki` must be on PATH and signed in (`pokki login`).

Tested 2026-12-08 on Claude Code 2.1.339:
- An idle session wakes on each event and takes a turn.
- A new comment on the Pokki was answered about 3 seconds after it was posted.
- Claude treats the comment as someone else's request and asks before acting on it.
- Monitors run only in interactive sessions. They do not start with `-p`.

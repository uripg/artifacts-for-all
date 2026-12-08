# pokki CLI snapshot suite

Pins down what the Rust `pokki` does, command by command. Every scenario runs on a mock API and the result is compared
with `snapshots/<scenario>.json`. The snapshots were recorded from the TypeScript CLI (the original spec), except
`help-noargs`, `help-flag`, `help-h`, `tty-home-no-color`, `tty-home-term-dumb`, `tty-home-ci` and `tty-help`, which
come from the Rust binary because its help also lists `pokki update` and `pokki --version`.

```sh
cargo build --release --manifest-path packages/cli/Cargo.toml
node packages/cli/parity/run.mjs --rust packages/cli/target/release/pokki                  # compare with the snapshots
node packages/cli/parity/run.mjs --rust packages/cli/target/release/pokki --only 'push-*,whoami'
node packages/cli/parity/run.mjs --rust packages/cli/target/release/pokki --update --only skill  # an intended change
```

`--update` rewrites the picked snapshots from the binary; review them with `git diff` before committing. A full
`--update` (no `--only`) also deletes snapshots of scenarios that no longer exist. `skill` prints `SKILL.md`, which the
binary embeds at build time, so editing that file needs `--update --only skill`.

The TypeScript CLI was removed on 2026-12-08 once every scenario matched. `--ts` and `--record` need it restored from git
(`git show e482e71:packages/cli/src/cli.ts`); day to day, the snapshots are the spec.

Flags: `--only a,b,prefix*` picks scenarios, `--list` names them, `--print` shows the snapshot's (or first CLI's) full
result, `--jobs N` sets parallelism. Exit code 1 when any scenario differs or has no snapshot. Paths resolve from this
directory, so the crate can move. Node 22+, no dependencies; Linux (`script` from util-linux gives the styled scenarios a
terminal).

## What is compared

Per scenario: exit code (or the signal it was stopped with), stdout and stderr byte for byte, the requests it
made in order (method, path, decoded query, the `authorization`, `content-type` and `x-*` headers, the JSON body with
keys sorted, multipart parts as name/filename/type/size/sha256, WebSocket frames it sent), and every file it left in HOME
and the working directory (path, mode, content; `~/.config/pokki/config.json` is the one that matters). A browser
"open" is a stub `xdg-open` on PATH that writes `~/browser.log`, so it shows up as a file.

Each run gets a fresh HOME and cwd, a fixed env (`LANG=C.UTF-8`, `TZ=UTC`, `COLUMNS=100`, `TERM=xterm-256color`,
no `CI`/`NO_COLOR` unless a scenario sets them) and a non-TTY stdin. `tty-*` scenarios put stdout and stderr on a
100x40 pty, so the styled screens render (stderr is merged into stdout there); their NO_COLOR, TERM=dumb, CI and
COLORTERM=truecolor variants check when styling turns off or changes.

Normalised before comparing: the temp HOME/cwd paths, `Date.now().toString(36)` ids (`page-…`, `card-…`, `edge-…`),
ISO timestamps (`watch --json`), the frames of the styled login spinner, the mock's port (`127.0.0.1:<PORT>`) and the
machine's hostname in the login device label (`<HOSTNAME> (linux)`).

A snapshot stores the normalised result with stdout, stderr, file contents and each request as arrays of lines, so a
change shows up as a readable diff.

## Files

- `mock.mjs`: the mock API on 127.0.0.1:<random>, shaped after `apps/web/worker/routes/*.ts` and the Durable Object:
  device login (approved, pending, denied, 404/409/410, 5xx and non-JSON blips), account, types, artifacts and every
  write route, version conflicts (any base other than v7), 401/403/404, design-system tokens.css, and a minimal RFC 6455
  server for `/ws/p/<id>` (init, auth, listen, asks, comments_sync, state_sync, close).
- `scenarios.mjs`: the scenarios (every branch of `main()` and its error paths). Options are documented at the top.
- `run.mjs`: runs, normalises, diffs (`diff -u`) against the snapshot or the other CLI, prints PASS/FAIL; writes snapshots.
- `snapshots/`: one normalised result per scenario.

## Not covered

- Typing the title to confirm `delete`/`rotate`/`access --revoke` at a terminal (stdin is never a TTY; the `--yes` and
  refusal paths are covered).
- Timers too long for a test run: the 30s WebSocket keepalive ping, the 10-minute login deadline, the default 9m listen
  timeout, `watch <id>` reconnecting (it is stopped right after it says it will reconnect; `listen` reconnect is covered).
- `open`/`cmd start` on macOS and Windows.
- Some expected output is Node's own wording, which the Rust port reproduces:
  `fetch failed` (`*-network-down`), `ENOENT: no such file or directory, open '…'` (`push-missing-file`,
  `upload-missing-file`) and zod's enum error JSON (`create-bad-type`, `canvas-add-artifact-bad-type`).

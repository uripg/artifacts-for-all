# Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| `Sign in required` (401) on create | No login. Run `pokki login`, or set `POKKI_TOKEN`. The CLI can create unclaimed guest pokkis without it |
| Pokki disappeared after a day | It was unclaimed. `pokki login` claims unclaimed pokkis made from this machine; ones already expired cannot be recovered |
| `409` / "changed since version N" | Someone edited after your read. `pokki get <id> --since N`, reapply, retry with the new `--base` |
| `patch`: 0 matches | The text differs (whitespace, line breaks). Read the part (`--path`) and copy it exactly |
| `patch`: several matches | Add context to `--find`, or `--all` |
| `--find "--color…"` is read as a flag | Write `--find="--color-primary: #2f5bea;"` |
| `--range` refused | It needs `--base` |
| `QUOTA_EXCEEDED` (402) | Plan limit. `pokki usage`, delete old pokkis, or `pokki upgrade` |
| `SEATS_EXCEEDED` (402) | The workspace has no free paid seat. Add seats or remove a member |
| 403 on a link that used to work | The pokki now requires sign-in, or the edit link was rotated. Ask the owner for access or the new link |
| Edit link does nothing on a sign-in-only pokki | By design: in-band secrets cannot upgrade a gated pokki. Ask for an editor grant |
| `pokki list` shows fewer pokkis than expected | It lists the workspace in use. `pokki list --all`, `pokki workspace` shows which one applies |
| Pokkis land in the wrong workspace | Nearest wins: flag, `POKKI_WORKSPACE`, closest `.pokki.json`, global config. `pokki workspace` explains which. `pokki workspace use personal` in a folder opts out |
| Output is cut with "…cut" | The `--budget` (default 4,000 tokens) applies. Use `--path`, `--outline` or raise `--budget` |
| `pokki watch` will not start | It needs Node 22+. Use `pokki comments --unresolved` or `listen` instead |
| `pokki listen` prints `nothing yet` | The timeout passed with no ask. Run it again |
| Webhook rejected | The URL must be https and public: no localhost, IP or `.internal`. `pokki webhook show <id>` |
| Signature check fails | Hash the raw body with `"<t>.<body>"`, base64, and compare constant-time. See [Webhooks](./webhooks.md) |
| App page cannot read cookies or localStorage | Intended: it runs sandboxed without same-origin. Use [`pokki.use('kv')` or `pokki.use('db')`](./page-runtime.md) |
| Downloads do nothing in an app | Use `pokki.use('downloads')` |
| Self-host: sign-in loops | `APP_ORIGIN` must match the URL you browse, and the sandbox must be a different origin |
| Self-host: D1 errors after upgrade | Run `wrangler d1 migrations apply … --remote` before deploying |

Still stuck? Open an issue at https://github.com/uripg/artifacts-for-all/issues with the command, the one-line error and the output of `pokki --version` and `pokki whoami` (without tokens).

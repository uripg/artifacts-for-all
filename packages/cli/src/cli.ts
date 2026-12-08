import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import { runChannel } from './channel.js';
import { backoffMs, devicePollStep, intervalSeconds, type PollStep } from './poll.js';
import * as ui from './ui.js';
import {
  ArtifactTypeSchema,
  type ArtifactType,
  type HtmlViewport,
  DesignSystemDataSchema,
  type DesignSystemData,
  applyBudget,
  checkDrift,
  flatLine,
  parseTokensCss,
  resolveToken,
  tokensCss,
  tokensJson,
  tokensTailwind,
  parseAddress,
  resolvePrefix,
  rowColToA1,
} from '@afa/shared';

interface PokkiUserConfig {
  id: string;
  email: string;
  name: string;
  plan: string;
}

interface PokkiConfig {
  url: string;
  accessToken?: string;
  user?: PokkiUserConfig;
  tokens: Record<string, { writeToken?: string; editSecret?: string }>;
}

const DEFAULT_URL = 'https://pokki.me';

function getConfigPath(): string {
  if (process.env.POKKI_CONFIG_PATH) return process.env.POKKI_CONFIG_PATH;
  return path.join(os.homedir(), '.config', 'pokki', 'config.json');
}

let fileAccessToken: string | undefined;

async function loadConfig(): Promise<PokkiConfig> {
  const cfgPath = getConfigPath();
  let stored: Partial<PokkiConfig> = {};
  try {
    const raw = await fs.readFile(cfgPath, 'utf8');
    stored = JSON.parse(raw) as Partial<PokkiConfig>;
  } catch {
    // ignore missing config
  }
  fileAccessToken = stored.accessToken;
  return {
    url: (process.env.POKKI_URL || stored.url || DEFAULT_URL).replace(/\/+$/, ''),
    accessToken: process.env.POKKI_TOKEN || stored.accessToken,
    user: stored.user,
    tokens: stored.tokens || {},
  };
}

async function saveConfig(cfg: PokkiConfig): Promise<void> {
  const cfgPath = getConfigPath();
  await fs.mkdir(path.dirname(cfgPath), { recursive: true });
  // POKKI_TOKEN signs in this process only: never write it into the file.
  const accessToken = process.env.POKKI_TOKEN && cfg.accessToken === process.env.POKKI_TOKEN ? fileAccessToken : cfg.accessToken;
  await fs.writeFile(cfgPath, JSON.stringify({ ...cfg, accessToken }, undefined, 2) + '\n', { mode: 0o600 });
}

// The account's own endpoints: a dead login (401, or /auth/me with no user) is removed from the file.
async function accountGet(cfg: PokkiConfig, p: string): Promise<{ status: number; data: Record<string, unknown> }> {
  const res = await apiJson(`${cfg.url}/api/v1${p}`, { headers: { Authorization: `Bearer ${requireAuthToken(cfg)}` } }).catch(async (err: { status?: number }) => {
    if (err.status === 401) await signedOut(cfg);
    throw err;
  });
  if (p === '/auth/me' && !res.data.user) await signedOut(cfg);
  return res;
}

async function signedOut(cfg: PokkiConfig): Promise<never> {
  if (process.env.POKKI_TOKEN) throw new Error('POKKI_TOKEN is invalid or revoked: set a fresh one, or unset it and run `pokki login`.');
  delete cfg.accessToken;
  delete cfg.user;
  await saveConfig(cfg);
  throw new Error('Your sign-in is invalid or revoked, so this terminal is signed out now. Run `pokki login` again.');
}

// The plan shown on the home screen comes from this cache: refresh it on every profile fetch.
function cacheUser(cfg: PokkiConfig, user: PokkiUserConfig | null | undefined, plan?: string): void {
  if (!user || process.env.POKKI_TOKEN) return;
  cfg.user = { id: user.id, email: user.email, name: user.name, plan: plan ?? user.plan };
}

// Sends 'ping' every 30s; the server answers 'pong' without waking, and idle proxies keep the socket.
function keepAlive(ws: WebSocket): () => void {
  const t = setInterval(() => ws.readyState === WebSocket.OPEN && ws.send('ping'), 30_000);
  return () => clearInterval(t);
}

function tryOpenBrowser(url: string): void {
  try {
    const cmd =
      process.platform === 'darwin'
        ? 'open'
        : process.platform === 'win32'
          ? 'cmd'
          : 'xdg-open';
    const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
    const child = spawn(cmd, args, { detached: true, stdio: 'ignore' });
    child.on('error', () => {});
    child.unref();
  } catch {
    // Ignore if running headless / SSH
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function parseFlags(args: string[]) {
  const positionals: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]!;
    if (arg.startsWith('--') && arg.includes('=')) {
      // --key=value lets values start with "--" (CSS custom properties, for one).
      const eq = arg.indexOf('=');
      flags[arg.slice(2, eq)] = arg.slice(eq + 1);
    } else if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = args[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(arg);
    }
  }
  return { positionals, flags };
}

function strFlag(flags: Record<string, string | boolean>, key: string): string | undefined {
  const v = flags[key];
  return typeof v === 'string' ? v : undefined;
}

function numFlag(
  flags: Record<string, string | boolean>,
  key: string,
  fallback: number,
): number {
  const v = strFlag(flags, key);
  if (v === undefined) return fallback;
  const n = Number(v);
  if (!Number.isFinite(n)) throw new Error(`Flag --${key} must be a number`);
  return n;
}

function guessMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const map: Record<string, string> = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.avif': 'image/avif',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.ogg': 'audio/ogg',
    '.pdf': 'application/pdf',
    '.csv': 'text/csv',
    '.json': 'application/json',
    '.txt': 'text/plain',
  };
  return map[ext] || 'application/octet-stream';
}

async function apiJson(
  url: string,
  init: RequestInit,
): Promise<{ status: number; data: Record<string, unknown> }> {
  const res = await fetch(url, init);
  const text = await res.text();
  let data: Record<string, unknown>;
  try {
    data = JSON.parse(text) as Record<string, unknown>;
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    if (data.code === 'VERSION_CONFLICT') {
      // A few lines: what changed since the caller's base, so it can re-apply without a full re-read.
      const diff = typeof data.changedSince === 'string' ? data.changedSince.split('\n') : [];
      const shown = diff.slice(0, 12);
      if (diff.length > shown.length) shown.push(`… ${diff.length - shown.length} more lines`);
      throw Object.assign(new Error([`conflict: ${data.error}`, ...shown].join('\n')), { keepLines: true, status: res.status, code: data.code, data });
    }
    throw Object.assign(new Error(String(data.error || `HTTP ${res.status}: ${text.trim()}`)), { status: res.status, code: data.code, data });
  }
  return { status: res.status, data };
}

// --base <v>: refuse the write if the pokki moved past version v.
function baseVersion(flags: Record<string, string | boolean>): number | undefined {
  const v = strFlag(flags, 'base');
  if (v === undefined) return undefined;
  const n = Number(v.replace(/^v/, ''));
  if (!Number.isInteger(n) || n < 1) throw new Error('--base must be a version number, e.g. --base 7');
  return n;
}

async function apiText(url: string, init: RequestInit): Promise<string> {
  const res = await fetch(url, init);
  const text = await res.text();
  if (!res.ok) throw new Error(text.trim() || `HTTP ${res.status}`);
  return text;
}

// Every command answers in one line; --json prints compact JSON (--json --pretty to indent).
function emit(flags: Record<string, string | boolean>, data: unknown, line: string): void {
  if (!flags.json && STYLED && line.startsWith('ok ')) return void console.log(ui.okScreen(line));
  console.log(flags.json ? JSON.stringify(data, undefined, flags.pretty ? 2 : undefined) : line);
}

// A person at a terminal gets the styled screens; agents, pipes and --json get the plain lines.
const STYLED = ui.isStyled();
const HOME = os.homedir();
function cliVersion(): string {
  try {
    return String(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  } catch {
    return '';
  }
}

function versionOf(data: Record<string, unknown>): string {
  const v = data.version ?? (data.artifact as { version?: unknown } | undefined)?.version;
  return v === undefined ? '' : ` v${v}`;
}

// "ok 3f2b8a52 v8 card c1"
function okLine(id: string, data: Record<string, unknown>, extra = ''): string {
  return `ok ${id.slice(0, 8)}${versionOf(data)}${extra ? ` ${extra}` : ''}`;
}

interface Comment {
  id: string;
  author: string;
  role: string;
  body: string;
  resolved: boolean;
  parentId?: string;
  mentions?: Array<{ id: string; name: string }>;
}

function commentLine(c: Comment): string {
  const tags = [
    c.resolved ? 'resolved' : '',
    c.parentId ? `reply to ${c.parentId}` : '',
    c.mentions?.length ? `mentions ${c.mentions.map((m) => '@' + m.name).join(' ')}` : '',
  ].filter(Boolean).join(', ');
  return `${c.id} · ${c.author} (${c.role})${tags ? ` [${tags}]` : ''}: ${JSON.stringify(c.body.replace(/\s*\n\s*/g, ' '))}`;
}

// "9m", "30s", "1h" or plain seconds.
function parseDuration(v: string): number {
  const m = v.trim().match(/^(\d+(?:\.\d+)?)(ms|s|m|h)?$/);
  if (!m) throw new Error(`Bad duration "${v}" (use e.g. 30s, 9m, 1h)`);
  const unit = { ms: 1, s: 1000, m: 60_000, h: 3_600_000 }[(m[2] ?? 's') as 'ms' | 's' | 'm' | 'h'];
  return Number(m[1]) * unit;
}

const ID_COMMANDS = new Set([
  'changes',
  'get', 'push', 'patch', 'edit', 'set', 'listen', 'say', 'watch', 'comments', 'reply', 'access', 'delete', 'db', 'design', 'rotate',
]);

// Prefixes resolve only among pokkis this machine created or the signed-in account owns;
// the server never guesses.
async function resolvePokkiId(cfg: PokkiConfig, token: string): Promise<string> {
  const quick = resolvePrefix(token, Object.keys(cfg.tokens));
  if ('id' in quick && (token.length === 36 || !cfg.accessToken)) return quick.id;
  let owned: Array<{ id: string; type: string; title: string }> = [];
  if (cfg.accessToken) {
    const res = await accountGet(cfg, '/me/pokkis');
    owned = (res.data.pokkis as typeof owned) || [];
  }
  const found = resolvePrefix(token, [...Object.keys(cfg.tokens), ...owned.map((p) => p.id)]);
  if ('id' in found) return found.id;
  const label = new Map(owned.map((p) => [p.id, `[${p.type}] ${flatLine(p.title)}`]));
  const list = found.matches.slice(0, 8).map((id) => `${id}${label.has(id) ? ` ${label.get(id)}` : ''}`);
  throw new Error([found.error, ...list].join('\n  '));
}

async function searchCommand(cfg: PokkiConfig, first: string | undefined, rest: string[]) {
  const { positionals, flags } = parseFlags(rest);
  const args = [first, ...positionals].filter((a): a is string => Boolean(a));
  if (!args.length || args.length > 2) throw new Error('Usage: pokki search [root] "<words>"');
  const params = new URLSearchParams({ q: args.at(-1)! });
  if (args.length === 2) {
    const ids = parseAddress(args[0]!).ids;
    params.set('root', await resolvePokkiId(cfg, ids[ids.length - 1] ?? args[0]!));
  }
  const limit = strFlag(flags, 'limit');
  if (limit) params.set('limit', limit);
  const headers: Record<string, string> = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
  readOut(await apiText(`${cfg.url}/api/v1/search?${params}`, { headers }), flags, 'Use fewer, more specific words, or pass a root.');
}

// Every text read is capped at --budget tokens (default 4,000) and says what it left out.
function readOut(text: string, flags: Record<string, string | boolean>, hint: string) {
  const raw = strFlag(flags, 'budget');
  const budget = raw === undefined ? 4000 : Number(raw);
  if (!Number.isInteger(budget) || budget < 100) throw new Error('--budget takes a whole number of tokens, 100 or more');
  process.stdout.write(applyBudget(text, budget, `${hint} Or raise --budget.`));
}

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks).toString('utf8');
}

// A JSON array of ops, {"ops": [...]}, or JSONL (one op per line).
function parseOps(text: string): unknown[] {
  try {
    const parsed = JSON.parse(text) as unknown;
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { ops?: unknown }).ops)) {
      return (parsed as { ops: unknown[] }).ops;
    }
    return [parsed];
  } catch {
    return text
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l, i) => {
        try {
          return JSON.parse(l) as unknown;
        } catch {
          throw new Error(`ops line ${i + 1} is not JSON`);
        }
      });
  }
}

function positionalId(args: string[]): string {
  const id = args[0];
  if (!id || id.startsWith('--')) throw new Error('Missing Pokki ID');
  return id;
}

function requireAuthToken(cfg: PokkiConfig): string {
  if (!cfg.accessToken) {
    throw new Error('Not signed in. Run `pokki login` first to link your Pokki account.');
  }
  return cfg.accessToken;
}

function authWriteHeaders(
  cfg: PokkiConfig,
  id: string,
  flags: Record<string, string | boolean>,
  jsonContent = true,
): Record<string, string> {
  const headers: Record<string, string> = {};
  if (jsonContent) headers['Content-Type'] = 'application/json';
  const explicit = strFlag(flags, 'token') || process.env.POKKI_WRITE_TOKEN;
  const savedWriteToken = explicit || cfg.tokens[id]?.writeToken;
  if (savedWriteToken) headers['X-Write-Token'] = savedWriteToken;
  if (cfg.accessToken) headers.Authorization = `Bearer ${cfg.accessToken}`;
  const base = baseVersion(flags);
  if (base !== undefined) headers['X-Base-Version'] = String(base);
  if (!savedWriteToken && !cfg.accessToken) {
    throw new Error(`No credentials found. Run \`pokki login\` or pass --token <writeToken>.`);
  }
  return headers;
}

async function getRaw(cfg: PokkiConfig, id: string): Promise<{ type: string; title: string; data: unknown }> {
  const headers: Record<string, string> = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
  const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, { method: 'GET', headers });
  return res.data as { type: string; title: string; data: unknown };
}

async function linkDesign(cfg: PokkiConfig, id: string, dsId: string, flags: Record<string, string | boolean>) {
  const pinFlag = strFlag(flags, 'pin');
  const pin = pinFlag === undefined ? undefined : Number(pinFlag.replace(/^v/, ''));
  if (pin !== undefined) {
    if (!Number.isInteger(pin) || pin < 1) throw new Error('--pin takes a version number, e.g. --pin 3');
    // The server stores any pin, so check that version still serves tokens (a sign-in-only system 404s both ways).
    const css = (q: string) => fetch(`${cfg.url}/ds/${encodeURIComponent(dsId)}/tokens.css${q}`).then((r) => r.status, () => 0);
    const [pinned, latest] = await Promise.all([css(`?v=${pin}`), css('')]);
    if (pinned === 404 && latest === 200) {
      throw new Error(`${dsId} has no version ${pin} (deleted, or not made yet): pin a version it has, or drop --pin to follow the latest`);
    }
  }
  const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/design`, {
    method: 'PUT',
    headers: authWriteHeaders(cfg, id, flags),
    body: JSON.stringify({ dsId, pin }),
  });
  if (!flags.json) console.log(`${id} wears ${dsId} ${pin ? `pinned at v${pin}` : '(latest)'}`);
  return res;
}

/** Asks before a destructive action: --yes, or the pokki's title typed at a terminal. */
async function confirmDestructive(cfg: PokkiConfig, id: string, action: string, flags: Record<string, string | boolean>): Promise<void> {
  const mode = ui.confirmMode(flags, process.stdin);
  if (mode === 'go') return;
  if (mode === 'refuse') throw new Error(`${action} ${id} needs --yes (agents: ask the user first)`);
  const title = await getRaw(cfg, id).then((p) => p.title).catch(() => id);
  const { createInterface } = await import('node:readline/promises');
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const typed = await rl.question(`${action} "${title}"? Type its title to confirm: `);
  rl.close();
  if (typed.trim() !== title.trim()) throw new Error('Cancelled: the title did not match');
}

function printHelp() {
  console.log(`pokki — Interactive Pokki Workspaces CLI

Usage:
  pokki login [--url <url>] [--label <name>]
  pokki logout
  pokki whoami [--json]
  pokki usage [--json]
  pokki list [--json]
  pokki upgrade   (open plans and pricing)
  pokki skill
  pokki create <canvas|doc|sheet|slides|app|dashboard|review|board|form|design-system> --title <title> [--file <jsonOrMdPath>] [--summary "one line"] [--workspace <id>] [--design <dsId>] [--json]
  pokki create design-system --title <title> [--tokens ./tokens.css]   (typed tokens, components, guidelines)
  pokki create --from <type> [--title <title>] [--json]   (start from a saved type)
  pokki ds tokens <id> [--format md|css|tailwind|json] | ds set <id> <tokenId> <value> [--theme light]
  pokki ds check <id> --pokki <pokkiId> [--json] | ds import <appId> | ds consumers <id>
  pokki db <id> [collection] [--rules '{"votes":{"read":"owner","write":"signed-in"}}']   (pokki.use('db') rows as a table)
  pokki design <pokkiId> [--use <dsId> [--pin <version>] | --off]   (wear a design system; <url>/ds/<id>/tokens.css)
  pokki types [--json] | types save <name> --from <pokkiId> [--description <text>] | types rm <name>
  (every command answers in one line; --json prints compact JSON, --json --pretty indents it;
 --base <version> on any write refuses it if the pokki changed since that version)
  pokki get <id> [--json] [--files <a.html,b.css>] [--path <pointer|address>] [--since <version>]
      (agent view: Markdown with {#addresses} and open comments; --path one part, e.g. card-c2 or /cards/c2;
       --since what changed from that version; --json for raw data)
  pokki search [root] "<words>" [--limit N]   (ranked lines: address, type, title, version, snippet;
      without a root: your own and shared-with-you pokkis)
  pokki changes <root> [--since <cursor>]   (saves and comments anywhere under a canvas; prints the next command)
  pokki watch <root> --tree [--since <cursor>] [--json]   (live tail of that feed, every 5s)
  Every text read (get, search, changes) takes --budget <tokens> (default 4000) and says what it cut.
  pokki get <id> --card     (one line: id, type, title, version, children, open comments)
  pokki get <id> --outline [--depth 1-5] [--page N] [--filter "type=doc,sheet status=open"]
      (the pokkis under a canvas, 50 per page)
  pokki push <id> --file <path> [--title <title>] [--summary "one line"] [--message <msg>] [--base <version>]
  pokki push <id> --summary "one line"   (set only the summary shown on cards; no new version)
  pokki patch <id> --find <text> --replace <text> [--all] [--file <appFile>] [--base <version>]   (doc markdown or app file; fails on 0 or 2+ matches without --all)
  pokki patch <id> --range index.html:L12-L30 --replace <text|-> --base <version>   (replace those source lines: the loc of a picked element or comment)
  pokki edit <id> --ops <file.json|file.jsonl|-> [--base <version>]   (atomic structured edits: replace, set, insert, remove)
  pokki set <id> <pointer> <value> [--base <version>]   (one field, e.g. pokki set <id> /cards/c2/title '"Ship it"')
  pokki comments --all [--unresolved]   (comments across all your pokkis)
  pokki listen <id> [--once] [--timeout 9m] [--name "Claude Code"] [--json]
      (wait for asks from the owner: prints "ask #a7 from Uri (owner) on <where>: \"…\"", or "nothing yet" at the timeout)
  pokki say <id> --thread <a7> "<text>"   (answer an ask in its thread)
      (only the owner can ask; let editors ask too with pokki access <id> --editors-may-ask on)
  pokki watch <id> [--json]     (stream new comments and edits; Node 22+)
  pokki channel [<id>]          (Claude Code channel over MCP stdio, research preview; id from .pokki-watch if omitted)
  pokki webhook set <id> --url <https-url> | remove <id> | show <id>
  pokki live-secret set <id> <datasetId> [--header Authorization]   (secret on stdin; dataset "live": {"url": ...})
  pokki live-secret remove <id> <datasetId>
  pokki access <id> [--require-sign-in on|off] [--ai on|off] [--uploads on|off] [--grant <email> --role viewer|commenter|editor] [--revoke <email>]
  pokki rotate <id> [--yes]      (owner: new edit link, old one stops working)
  pokki delete <id> [--yes]      (asks for the title at a terminal; agents must pass --yes, after asking the user)
  pokki upload <id> <filePath> [--add-node] [--title <title>] [--page <pageId>] [--x N] [--y N]
  pokki canvas add-page <id> --title <title> [--x N] [--y N] [--width N] [--height N]
  pokki canvas add-html <id> --file <htmlPath> --title <title> [--page <pageId>] [--x N] [--y N] [--width N] [--height N] [--viewport desktop|tablet|mobile|custom]
  pokki canvas add-shape <id> --label <text> [--shape service|database|queue|client|worker|group|note|decision] [--subtitle <text>] [--badge <text>] [--fields a,b] [--x N] [--y N]
  pokki canvas add-markdown <id> (--content <text> | --file <mdPath>) [--title <title>] [--x N] [--y N]
  pokki canvas add-artifact <id> --type <type> --title <title> [--file <jsonOrMdPath>] [--link <existingId>] [--page <pageId>] [--x N] [--y N] [--width N] [--height N] [--json]
  pokki canvas remove-node <id> <nodeId>
  pokki canvas connect <id> --from <nodeId> --to <nodeId> [--label <text>] [--animated] [--dashed]
  pokki doc push <id> --file <mdPath> [--append] [--base <version>]
  pokki sheet set <id> --sheet <name> (--cells <json> | --csv <csvPath>)
  pokki slides add <id> --file <slideJsonPath> [--index N]
  pokki slides remove <id> <slideId>
  pokki app push-file <id> --file <path> [--remote-path <name>] [--lang html|css|js|json|md]
  pokki dashboard upsert-widget <id> --file <widgetJsonPath>
  pokki review upsert-file <id> --file <reviewFileJsonPath>
  pokki board add-card <id> --title <title> [--column <columnId>] [--priority low|medium|high|urgent] [--assignee <name>]
  pokki board move <id> <cardId> <columnId>
  pokki form responses <id>
  pokki comments <id> [--unresolved] [--json]
  pokki reply <id> <commentId> --body <text> [--resolve]
`);
}

async function readArtifactDataFile(type: ArtifactType, filePath: string): Promise<unknown> {
  const raw = await fs.readFile(filePath, 'utf8');
  if (type === 'doc' && filePath.endsWith('.md')) {
    return { markdown: raw };
  }
  return JSON.parse(raw);
}

async function main() {
  const [, , cmd] = process.argv;
  let [, , , subcmd, ...rest] = process.argv;
  if (!cmd && STYLED) {
    const home = await loadConfig();
    console.log(ui.homeScreen({ version: cliVersion(), user: home.accessToken && home.user ? home.user : null, kinds: ArtifactTypeSchema.options }));
    return;
  }
  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    return;
  }

  if (cmd === 'skill') {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const skillPath = path.resolve(here, '../SKILL.md');
    console.log(await fs.readFile(skillPath, 'utf8'));
    return;
  }

  const cfg = await loadConfig();
  gone.cfg = cfg;

  // The first argument of these commands is a pokki address: a full id, a 4+ character prefix of
  // one of your pokkis, and for get also an anchor (3f2b#card-c2 reads just that part).
  if (ID_COMMANDS.has(cmd) && subcmd && !subcmd.startsWith('-')) {
    const addr = parseAddress(subcmd);
    const last = addr.ids[addr.ids.length - 1];
    if (!last) throw new Error(`"${subcmd}" needs a pokki id before the #`);
    subcmd = await resolvePokkiId(cfg, last);
    gone.id = subcmd;
    if (cmd === 'get' && addr.anchor && !rest.includes('--path')) {
      rest = [...rest, '--path', `${addr.anchor.kind}-${addr.anchor.key}`];
    }
  }

  if (cmd === 'config') {
    const { flags } = parseFlags(rest);
    if (subcmd === 'set') {
      const nextUrl = strFlag(flags, 'url');
      if (nextUrl) cfg.url = nextUrl.replace(/\/+$/, '');
      await saveConfig(cfg);
      console.log(`Updated config at ${getConfigPath()}`);
      return;
    }
    if (subcmd === 'show') {
      console.log(
        JSON.stringify(
          {
            url: cfg.url,
            signedInAs: cfg.user?.email || null,
            hasAccessToken: Boolean(cfg.accessToken),
            savedTokenCount: Object.keys(cfg.tokens).length,
          },
          null,
          2,
        ),
      );
      return;
    }
    throw new Error(`Unknown config subcommand: ${subcmd}`);
  }

  if (cmd === 'login') {
    const { flags } = parseFlags(subcmd ? [subcmd, ...rest] : rest);
    const targetUrl = (strFlag(flags, 'url') || cfg.url).replace(/\/+$/, '');
    const label = strFlag(flags, 'label') || `${os.hostname()} (${process.platform})`;

    const startRes = await apiJson(`${targetUrl}/api/v1/auth/device/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ label }),
    });

    const deviceCode = String(startRes.data.deviceCode);
    const userCode = String(startRes.data.userCode);
    const verificationUrl = String(startRes.data.verificationUrl);
    const intervalMs = Math.max(1500, Number(startRes.data.intervalSec || 2) * 1000);
    const expiresInSec = Number(startRes.data.expiresInSec || 600);

    const deadline = Date.now() + expiresInSec * 1000;
    let spin: ReturnType<typeof setInterval> | undefined;
    if (STYLED) {
      console.log(ui.loginScreen(userCode, verificationUrl));
      let frame = 0;
      const draw = () => process.stdout.write(`\r\x1b[2K${ui.waitingLine(frame++, (deadline - Date.now()) / 1000)}`);
      draw();
      spin = setInterval(draw, 100);
    } else {
      console.log('');
      console.log(`  Pokki CLI Authentication`);
      console.log(`  Verification Code: ${userCode}`);
      console.log(`  Open in browser:   ${verificationUrl}`);
      console.log('');
    }
    tryOpenBrowser(verificationUrl);
    if (!STYLED) console.log('  Waiting for browser approval...');
    const stopSpin = () => {
      if (!spin) return;
      clearInterval(spin);
      spin = undefined;
      process.stdout.write('\r\x1b[2K');
    };

    let blips = 0;
    let approved: Record<string, unknown> | undefined;
    try {
      while (!approved) {
        if (Date.now() >= deadline) throw new Error('Timed out waiting for browser authorization.');
        await new Promise((r) => setTimeout(r, intervalMs));
        let step: PollStep;
        try {
          const pollRes = await fetch(`${targetUrl}/api/v1/auth/device/poll`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ deviceCode }),
          });
          const text = await pollRes.text();
          let body: unknown;
          try {
            body = JSON.parse(text);
          } catch {
            body = undefined;
          }
          step = devicePollStep(pollRes.status, body);
        } catch (err) {
          step = { next: 'retry', why: (err as Error).message };
        }
        if (step.next === 'fail') throw new Error(step.message);
        // Network blips and 5xx are retried a few times in a row before giving up.
        if (step.next === 'retry') {
          if (++blips >= 5) throw new Error(`Could not reach ${targetUrl} (${step.why}). Check the connection and run \`pokki login\` again.`);
          continue;
        }
        blips = 0;
        if (step.next === 'approved') approved = step.body;
      }
    } finally {
      stopSpin();
    }
    const pollJson = approved as {
      token: string;
      user?: PokkiUserConfig;
      usage?: {
        plan: string;
        activeArtifacts: number;
        limits: { maxArtifacts: number; retentionDays: number | null };
      };
    };
    cfg.url = targetUrl;
    cfg.accessToken = pollJson.token;
    cfg.user = undefined;
    cacheUser(cfg, pollJson.user, pollJson.usage?.plan);
    await saveConfig(cfg);
    if (STYLED) {
      console.log(ui.signedInScreen({ name: pollJson.user?.name || pollJson.user?.email || 'you', plan: pollJson.usage?.plan ?? pollJson.user?.plan, device: label, savedTo: ui.tilde(getConfigPath(), HOME) }));
      return;
    }
    console.log(`\n  Signed in as ${pollJson.user?.name || ''} (${pollJson.user?.email || 'account'})`);
    if (pollJson.usage) {
      const ttlNote = pollJson.usage.limits.retentionDays
        ? `${pollJson.usage.limits.retentionDays}-day retention (upgrade at ${targetUrl}/pricing for permanent storage)`
        : 'Permanent retention';
      console.log(
        `  Plan: ${pollJson.usage.plan.toUpperCase()} (${pollJson.usage.activeArtifacts}/${pollJson.usage.limits.maxArtifacts} active Pokkis · ${ttlNote})`,
      );
    }
    console.log(`  Saved credentials to ${getConfigPath()}\n`);
    return;
  }

  if (cmd === 'logout') {
    delete cfg.accessToken;
    delete cfg.user;
    await saveConfig(cfg);
    console.log(
      process.env.POKKI_TOKEN
        ? 'Removed the saved sign-in, but POKKI_TOKEN is still set and signs you in: unset it to sign out.'
        : 'Signed out of Pokki CLI.',
    );
    return;
  }

  if (cmd === 'whoami' || cmd === 'usage') {
    const { flags } = parseFlags(subcmd ? [subcmd, ...rest] : rest);
    requireAuthToken(cfg);
    // The plan catalog (prices, the next plan up) only matters to the styled screen.
    const plansReq = STYLED && !flags.json
      ? fetch(`${cfg.url}/api/v1/billing/plans`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      : Promise.resolve(null);
    const res = await accountGet(cfg, '/auth/me');
    const u = res.data.user as PokkiUserConfig;
    cacheUser(cfg, u, (res.data.usage as { plan?: string } | null)?.plan);
    await saveConfig(cfg);
    const usage = res.data.usage as {
      activeArtifacts: number;
      storageBytes: number;
      aiCreditsUsed?: number;
      limits: {
        name: string;
        maxArtifacts: number;
        maxStorageBytes: number;
        maxUploadBytes: number;
        retentionDays: number | null;
        aiCreditsPerMonth?: number;
      };
    };
    if (STYLED && !flags.json) {
      const plans = ((await plansReq) as { plans?: ui.PlanLike[] } | null)?.plans;
      console.log(ui.usageScreen({ name: u.name || u.email, tier: String((res.data.usage as { plan?: string }).plan ?? u.plan), usage, plans }));
      return;
    }
    emit(
      flags,
      res.data,
      `${u.name} <${u.email}> · ${usage.limits.name} · ${usage.activeArtifacts}/${usage.limits.maxArtifacts} pokkis · ${formatBytes(usage.storageBytes)}/${formatBytes(usage.limits.maxStorageBytes)} · max upload ${formatBytes(usage.limits.maxUploadBytes)} · ${usage.limits.retentionDays ? `${usage.limits.retentionDays}-day retention` : 'permanent'} · AI ${usage.aiCreditsUsed ?? 0}/${usage.limits.aiCreditsPerMonth ?? 0} credits this month`,
    );
    return;
  }

  if (cmd === 'list') {
    const { flags } = parseFlags(subcmd ? [subcmd, ...rest] : rest);
    const res = await accountGet(cfg, '/me/pokkis');
    if (flags.json) {
      emit(flags, res.data, '');
      return;
    }
    const items = (res.data.pokkis as Array<{
      id: string;
      type: string;
      title: string;
      url: string;
      expiresAt: number | null;
      storageBytes: number;
    }>) || [];
    if (STYLED) {
      console.log(ui.listScreen(items, res.data.usage as never));
      return;
    }
    if (items.length === 0) {
      console.log('No active Pokkis yet. Create one with `pokki create doc --title "Spec"`.');
      return;
    }
    for (const item of items) {
      const left = item.expiresAt ? ui.expiryText(item.expiresAt) : '';
      const ttl = left ? ` · ${left === 'expired' ? left : `expires in ${left}`}` : '';
      console.log(`${item.id} [${item.type}] ${item.title}${ttl}`);
    }
    return;
  }

  if (cmd === 'upgrade') {
    // Plans and prices live in Polar and show on the pricing page.
    const tier = subcmd && !subcmd.startsWith('--') ? subcmd : '';
    const pricingUrl = `${cfg.url}/pricing${tier ? `?plan=${encodeURIComponent(tier)}` : ''}`;
    console.log(STYLED ? `\n  ${ui.y('●')} opening the pricing page ${ui.m('·')} ${ui.yu(pricingUrl)}\n` : `Plans and pricing: ${pricingUrl}`);
    tryOpenBrowser(pricingUrl);
    return;
  }

  if (cmd === 'create') {
    const { flags } = parseFlags(subcmd?.startsWith('--') ? [subcmd, ...rest] : rest);
    const token = requireAuthToken(cfg);
    const fromType = strFlag(flags, 'from');
    let type: ArtifactType;
    let data: unknown;
    let defaultTitle: string;
    if (fromType) {
      const tpl = await apiJson(`${cfg.url}/api/v1/types/${encodeURIComponent(fromType)}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
      });
      type = ArtifactTypeSchema.parse(tpl.data.baseType) as ArtifactType;
      data = tpl.data.data;
      defaultTitle = String(tpl.data.title || fromType);
    } else {
      type = ArtifactTypeSchema.parse(subcmd) as ArtifactType;
      const filePath = strFlag(flags, 'file');
      data = filePath ? await readArtifactDataFile(type, filePath) : undefined;
      const tokensPath = strFlag(flags, 'tokens');
      if (tokensPath) {
        if (type !== 'design-system') throw new Error('--tokens is for pokki create design-system');
        data = DesignSystemDataSchema.parse({ ...(data as object), ...parseTokensCss(await fs.readFile(tokensPath, 'utf8')) });
      }
      defaultTitle = `Untitled ${type}`;
    }
    const title = strFlag(flags, 'title') || defaultTitle;

    const res = await apiJson(`${cfg.url}/api/v1/artifacts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        type,
        title,
        data,
        summary: strFlag(flags, 'summary'),
        workspaceId: strFlag(flags, 'workspace'),
        author: cfg.user?.name || 'pokki-cli',
      }),
    });

    const id = String(res.data.id);
    cfg.tokens[id] = {
      writeToken: String(res.data.writeToken),
      editSecret: String(res.data.editSecret),
    };
    await saveConfig(cfg);
    const designId = strFlag(flags, 'design');
    if (designId) await linkDesign(cfg, id, designId, flags);

    // The view URL holds the id; the edit link is the same URL plus #edit=<secret>.
    // Kept under 120 characters (T-009): the type is known to the caller, expiry is shown in days.
    const expiresIn = res.data.expiresAt ? ui.expiryText(Number(res.data.expiresAt)) : '';
    if (STYLED && !flags.json) {
      console.log(
        ui.createdScreen({
          type,
          title,
          version: Number(res.data.version ?? 1),
          url: String(res.data.url),
          savedTo: ui.tilde(getConfigPath(), HOME),
          expiresIn: expiresIn || undefined,
        }),
      );
      return;
    }
    emit(flags, res.data, `created ${res.data.url}#edit=${res.data.editSecret}${expiresIn ? ` · ${expiresIn}` : ''}`);
    return;
  }

  if (cmd === 'get') {
    const id = subcmd;
    if (!id) throw new Error('Missing Pokki ID');
    const { flags } = parseFlags(rest);
    const headers: Record<string, string> = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
    if (flags.json) {
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, { method: 'GET', headers });
      console.log(JSON.stringify(res.data, undefined, flags.pretty ? 2 : undefined));
      return;
    }
    if (flags.card || flags.outline) {
      const params = new URLSearchParams({ format: flags.card ? 'card' : 'outline' });
      for (const k of ['depth', 'page', 'filter']) {
        const v = strFlag(flags, k);
        if (v !== undefined) params.set(k, v);
      }
      readOut(await apiText(`${cfg.url}/api/v1/artifacts/${id}?${params}`, { headers }), flags, `Narrow it: --filter "type=doc", --depth 1, or --page N.`);
      return;
    }
    const q = ['files', 'path', 'since']
      .map((k) => [k, strFlag(flags, k)] as const)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `&${k}=${encodeURIComponent(String(v).replace(/^v(?=\d)/, ''))}`)
      .join('');
    readOut(
      await apiText(`${cfg.url}/api/v1/artifacts/${id}?format=md${q}`, { method: 'GET', headers }),
      flags,
      `Read one part with pokki get ${id} --path <address> (the {#…} after each heading), or pokki get ${id} --outline.`,
    );
    return;
  }

  if (cmd === 'search') return searchCommand(cfg, subcmd, rest);

  if (cmd === 'changes') {
    if (!subcmd) throw new Error('Usage: pokki changes <root> [--since <cursor>] [--limit N]');
    const { flags } = parseFlags(rest);
    const params = new URLSearchParams({ root: subcmd });
    for (const k of ['since', 'limit']) {
      const v = strFlag(flags, k);
      if (v !== undefined) params.set(k, v);
    }
    const headers: Record<string, string> = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
    readOut(await apiText(`${cfg.url}/api/v1/changes?${params}`, { headers }), flags, 'Page with --since <cursor> and a smaller --limit.');
    return;
  }

  if (cmd === 'watch' && (rest.includes('--tree') || subcmd === '--tree')) {
    // Live tail of the change feed under a canvas: everything that moves anywhere in the tree.
    if (!subcmd || subcmd.startsWith('-')) throw new Error('Usage: pokki watch <root> --tree [--since <cursor>] [--json]');
    const { flags } = parseFlags(rest);
    const sinceFlag = strFlag(flags, 'since');
    if (sinceFlag !== undefined && !/^\d+$/.test(sinceFlag)) throw new Error('--since takes a cursor number');
    const intervalMs = intervalSeconds(strFlag(flags, 'interval')) * 1000;
    const headers: Record<string, string> = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
    let cursor: number | undefined = strFlag(flags, 'since') !== undefined ? Number(strFlag(flags, 'since')) : undefined;
    let failures = 0;
    for (;;) {
      const q = new URLSearchParams({ root: subcmd!, format: 'json', ...(cursor === undefined ? { limit: '1' } : { since: String(cursor) }) });
      try {
        const res = await apiJson(`${cfg.url}/api/v1/changes?${q}`, { headers });
        const body = res.data as { events: Array<Record<string, unknown>>; cursor: number };
        // The first call only finds where "now" is; later calls print what is new.
        if (cursor !== undefined) {
          for (const e of body.events) {
            console.log(
              flags.json
                ? JSON.stringify(e)
                : `#${e.cursor} ${e.pokki_id}${e.node ? ` ${flatLine(String(e.node))}` : ''} [${e.type}] ${flatLine(String(e.title))} v${e.version} ${e.kind} by "${flatLine(String(e.author))}"`,
            );
          }
        }
        cursor = body.cursor;
        failures = 0;
      } catch (err) {
        // Bad input, no access or no such pokki (4xx) will not fix itself: stop instead of retrying.
        const status = (err as { status?: number }).status ?? 0;
        if (status >= 400 && status < 500) throw err;
        failures += 1;
        console.error(`changes: ${(err as Error).message}; retrying in ${Math.max(intervalMs, backoffMs(failures)) / 1000}s`);
      }
      await new Promise((r) => setTimeout(r, failures ? Math.max(intervalMs, backoffMs(failures)) : intervalMs));
    }
  }

  if (cmd === 'push') {
    const id = subcmd;
    if (!id) throw new Error('Missing Pokki ID');
    const { flags } = parseFlags(rest);
    const filePath = strFlag(flags, 'file');
    const summary = strFlag(flags, 'summary');
    if (!filePath && !summary) throw new Error('Missing --file <path> (or --summary "one line" to set only the summary)');
    const headers = authWriteHeaders(cfg, id, flags);

    let data: unknown;
    if (filePath) {
      const raw = await fs.readFile(filePath, 'utf8');
      data = filePath.endsWith('.md') ? { markdown: raw } : JSON.parse(raw);
    }

    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({
        title: strFlag(flags, 'title'),
        data,
        summary,
        message: strFlag(flags, 'message') || 'CLI push',
        author: 'pokki-cli',
        baseVersion: baseVersion(flags),
      }),
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'canvas') {
    const action = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Missing Pokki ID');
    const headers = authWriteHeaders(cfg, id, flags);

    if (action === 'add-page') {
      const title = strFlag(flags, 'title') || 'Page';
      const page = {
        id: strFlag(flags, 'id') || `page-${Date.now().toString(36)}`,
        title,
        x: numFlag(flags, 'x', 0),
        y: numFlag(flags, 'y', 0),
        width: numFlag(flags, 'width', 1280),
        height: numFlag(flags, 'height', 840),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/pages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ page, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `page ${page.id}`));
      return;
    }

    if (action === 'add-html') {
      const filePath = strFlag(flags, 'file');
      if (!filePath) throw new Error('Missing --file <htmlPath>');
      const html = await fs.readFile(filePath, 'utf8');
      const title = strFlag(flags, 'title') || path.basename(filePath);
      const viewport = (strFlag(flags, 'viewport') || 'desktop') as HtmlViewport;
      const defaultDims =
        viewport === 'mobile'
          ? { w: 390, h: 844 }
          : viewport === 'tablet'
            ? { w: 768, h: 1024 }
            : { w: 1280, h: 800 };
      const node = {
        id: strFlag(flags, 'id') || `html-${Date.now().toString(36)}`,
        kind: 'html',
        title,
        html,
        viewport,
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 40),
        y: numFlag(flags, 'y', 40),
        width: numFlag(flags, 'width', defaultDims.w),
        height: numFlag(flags, 'height', defaultDims.h),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ node, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `node ${node.id}`));
      return;
    }

    if (action === 'add-shape') {
      const label = strFlag(flags, 'label');
      if (!label) throw new Error('Usage: pokki canvas add-shape <id> --label <text> [--shape service|database|queue|client|worker|group|note|decision] [--subtitle <text>] [--badge <text>] [--fields a,b]');
      const node = {
        id: strFlag(flags, 'id') || `shape-${Date.now().toString(36)}`,
        kind: 'shape',
        label,
        shape: strFlag(flags, 'shape') || 'service',
        subtitle: strFlag(flags, 'subtitle'),
        badge: strFlag(flags, 'badge'),
        fields: strFlag(flags, 'fields')?.split(',').map((s) => s.trim()).filter(Boolean),
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 40),
        y: numFlag(flags, 'y', 40),
        width: numFlag(flags, 'width', 220),
        height: numFlag(flags, 'height', 84),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ node, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `node ${node.id}`));
      return;
    }

    if (action === 'add-markdown') {
      const filePath = strFlag(flags, 'file');
      const content = filePath ? await fs.readFile(filePath, 'utf8') : strFlag(flags, 'content');
      if (content === undefined) throw new Error('Provide --content or --file');
      const node = {
        id: strFlag(flags, 'id') || `md-${Date.now().toString(36)}`,
        kind: 'markdown',
        title: strFlag(flags, 'title') || 'Note',
        content,
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 40),
        y: numFlag(flags, 'y', 40),
        width: numFlag(flags, 'width', 360),
        height: numFlag(flags, 'height', 260),
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ node, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `node ${node.id}`));
      return;
    }

    if (action === 'add-artifact') {
      const typeFlag = strFlag(flags, 'type');
      if (!typeFlag) throw new Error('Missing --type <artifactType>');
      const subType = ArtifactTypeSchema.parse(typeFlag) as ArtifactType;
      const linkId = strFlag(flags, 'link');
      const title = strFlag(flags, 'title') || `Untitled ${subType}`;

      if (linkId) {
        const node = {
          id: strFlag(flags, 'id') || `art-${linkId.slice(0, 8)}`,
          kind: 'artifact',
          artifactId: linkId,
          artifactType: subType,
          title,
          subtitle: strFlag(flags, 'subtitle'),
          pageId: strFlag(flags, 'page'),
          x: numFlag(flags, 'x', 80),
          y: numFlag(flags, 'y', 100),
          width: numFlag(flags, 'width', 620),
          height: numFlag(flags, 'height', 420),
        };
        const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ node, author: 'pokki-cli' }),
        });
        emit(flags, res.data, okLine(id, res.data, `node ${node.id}`));
        return;
      }

      const filePath = strFlag(flags, 'file');
      const data = filePath ? await readArtifactDataFile(subType, filePath) : undefined;
      const payload: Record<string, unknown> = {
        type: subType,
        title,
        subtitle: strFlag(flags, 'subtitle'),
        data,
        pageId: strFlag(flags, 'page'),
        author: 'pokki-cli',
      };
      if (strFlag(flags, 'id')) payload.nodeId = strFlag(flags, 'id');
      if (flags.x !== undefined) payload.x = numFlag(flags, 'x', 80);
      if (flags.y !== undefined) payload.y = numFlag(flags, 'y', 100);
      if (flags.width !== undefined) payload.width = numFlag(flags, 'width', 620);
      if (flags.height !== undefined) payload.height = numFlag(flags, 'height', 420);

      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/sub-artifacts`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      const child = res.data.child as {
        id: string;
        writeToken: string;
        editSecret: string;
        url: string;
        editUrl: string;
      };
      cfg.tokens[child.id] = {
        writeToken: child.writeToken,
        editSecret: child.editSecret,
      };
      await saveConfig(cfg);
      const nodeId = (res.data.node as { id?: string } | undefined)?.id ?? '';
      emit(flags, res.data, `created ${child.url}#edit=${child.editSecret} node ${nodeId}`);
      return;
    }

    if (action === 'remove-node') {
      const nodeId = positionals[1];
      if (!nodeId) throw new Error('Usage: pokki canvas remove-node <canvasId> <nodeId>');
      const res = await apiJson(
        `${cfg.url}/api/v1/artifacts/${id}/canvas/nodes/${encodeURIComponent(nodeId)}`,
        { method: 'DELETE', headers },
      );
      emit(flags, res.data, okLine(id, res.data, `removed ${nodeId}`));
      return;
    }

    if (action === 'connect') {
      const from = strFlag(flags, 'from');
      const to = strFlag(flags, 'to');
      if (!from || !to) {
        throw new Error('Usage: pokki canvas connect <id> --from <nodeId> --to <nodeId>');
      }
      const edge = {
        id: strFlag(flags, 'id') || `edge-${from}-${to}-${Date.now().toString(36)}`,
        source: from,
        target: to,
        label: strFlag(flags, 'label'),
        animated: Boolean(flags.animated),
        dashed: flags.dashed ? true : undefined,
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/edges`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ edge, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `edge ${edge.id}`));
      return;
    }

    throw new Error(`Unknown canvas subcommand: ${action}`);
  }

  if (cmd === 'doc') {
    if (subcmd !== 'push') throw new Error(`Unknown doc subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) throw new Error('Usage: pokki doc push <id> --file <mdPath> [--append]');
    const headers = authWriteHeaders(cfg, id, flags);
    const markdown = await fs.readFile(filePath, 'utf8');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/doc/markdown`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        markdown,
        mode: flags.append ? 'append' : 'replace',
        author: 'pokki-cli',
        baseVersion: baseVersion(flags),
      }),
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'sheet') {
    if (subcmd !== 'set') throw new Error(`Unknown sheet subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Usage: pokki sheet set <id> --sheet <name> (--cells <json> | --csv <csvPath>)');
    const headers = authWriteHeaders(cfg, id, flags);
    const sheetName = strFlag(flags, 'sheet') || 'Sheet 1';
    const cellsJson = strFlag(flags, 'cells');
    const csvPath = strFlag(flags, 'csv');

    let cells: Record<string, unknown>;
    if (cellsJson) {
      cells = JSON.parse(cellsJson) as Record<string, unknown>;
    } else if (csvPath) {
      const csvText = await fs.readFile(csvPath, 'utf8');
      cells = {};
      csvText
        .split(/\r?\n/)
        .filter((l) => l.length > 0)
        .forEach((line, r) => {
          line.split(',').forEach((raw, c) => {
            const trimmed = raw.trim();
            if (!trimmed) return;
            const num = Number(trimmed);
            cells[rowColToA1(r, c)] = {
              v: !Number.isNaN(num) && trimmed !== '' ? num : trimmed,
            };
          });
        });
    } else {
      throw new Error('Provide --cells <json> or --csv <csvPath>');
    }

    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/sheet/cells`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ sheetName, cells, author: 'pokki-cli' }),
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'slides') {
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Missing Pokki ID');
    const headers = authWriteHeaders(cfg, id, flags);

    if (subcmd === 'add') {
      const filePath = strFlag(flags, 'file');
      if (!filePath) throw new Error('Usage: pokki slides add <id> --file <slideJsonPath> [--index N]');
      const slide = JSON.parse(await fs.readFile(filePath, 'utf8'));
      const indexVal = strFlag(flags, 'index');
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/slides`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          slide,
          index: indexVal !== undefined ? Number(indexVal) : undefined,
          author: 'pokki-cli',
        }),
      });
      emit(flags, res.data, okLine(id, res.data, `slide ${slide.id}`));
      return;
    }

    if (subcmd === 'remove') {
      const slideId = positionals[1];
      if (!slideId) throw new Error('Usage: pokki slides remove <id> <slideId>');
      const res = await apiJson(
        `${cfg.url}/api/v1/artifacts/${id}/slides/${encodeURIComponent(slideId)}`,
        { method: 'DELETE', headers },
      );
      emit(flags, res.data, okLine(id, res.data, `removed ${slideId}`));
      return;
    }

    throw new Error(`Unknown slides subcommand: ${subcmd}`);
  }

  if (cmd === 'app') {
    if (subcmd !== 'push-file') throw new Error(`Unknown app subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) {
      throw new Error('Usage: pokki app push-file <id> --file <path> [--remote-path <name>]');
    }
    const headers = authWriteHeaders(cfg, id, flags);
    const content = await fs.readFile(filePath, 'utf8');
    const remotePath = strFlag(flags, 'remote-path') || path.basename(filePath);
    const ext = path.extname(remotePath).toLowerCase();
    const language =
      strFlag(flags, 'lang') ||
      (ext === '.css'
        ? 'css'
        : ext === '.js'
          ? 'js'
          : ext === '.json'
            ? 'json'
            : ext === '.md'
              ? 'md'
              : 'html');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/app/files`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        file: { path: remotePath, language, content },
        author: 'pokki-cli',
      }),
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'dashboard') {
    if (subcmd !== 'upsert-widget') throw new Error(`Unknown dashboard subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) {
      throw new Error('Usage: pokki dashboard upsert-widget <id> --file <widgetJsonPath>');
    }
    const headers = authWriteHeaders(cfg, id, flags);
    const widget = JSON.parse(await fs.readFile(filePath, 'utf8'));
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/dashboard/widgets`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ widget, author: 'pokki-cli' }),
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'review') {
    if (subcmd !== 'upsert-file') throw new Error(`Unknown review subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const filePath = strFlag(flags, 'file');
    if (!id || !filePath) {
      throw new Error('Usage: pokki review upsert-file <id> --file <reviewFileJsonPath>');
    }
    const headers = authWriteHeaders(cfg, id, flags);
    const file = JSON.parse(await fs.readFile(filePath, 'utf8'));
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/review/files`, {
      method: 'POST',
      headers,
      body: JSON.stringify({ file, author: 'pokki-cli' }),
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'board') {
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Missing Pokki ID');
    const headers = authWriteHeaders(cfg, id, flags);
    if (subcmd === 'add-card') {
      const cardTitle = strFlag(flags, 'title');
      if (!cardTitle) throw new Error('Missing --title <title>');
      const card = {
        id: strFlag(flags, 'id') || `card-${Date.now().toString(36)}`,
        columnId: strFlag(flags, 'column') || 'backlog',
        title: cardTitle,
        description: strFlag(flags, 'description'),
        priority: (strFlag(flags, 'priority') || 'medium') as 'low' | 'medium' | 'high' | 'urgent',
        assignee: strFlag(flags, 'assignee'),
        labels: [],
        checklist: [],
        order: 0,
      };
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/board/cards`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ card, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `card ${card.id}`));
      return;
    }
    if (subcmd === 'move') {
      const cardId = positionals[1];
      const columnId = positionals[2];
      if (!cardId || !columnId) throw new Error('Usage: pokki board move <id> <cardId> <columnId>');
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/board/move`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ cardId, columnId, author: 'pokki-cli' }),
      });
      emit(flags, res.data, okLine(id, res.data, `moved ${cardId} → ${columnId}`));
      return;
    }
    throw new Error(`Unknown board subcommand: ${subcmd}`);
  }

  // A pokki wears a design system: follow its latest version, or --pin one.
  if (cmd === 'design') {
    const id = subcmd;
    const { flags } = parseFlags(rest);
    if (!id || id.startsWith('--')) throw new Error('Usage: pokki design <pokkiId> [--use <designSystemId> [--pin <version>] | --off]');
    if (flags.off) {
      await apiJson(`${cfg.url}/api/v1/artifacts/${id}/design`, { method: 'DELETE', headers: authWriteHeaders(cfg, id, flags) });
      return emit(flags, { design: null }, `${id} wears no design system`);
    }
    const use = strFlag(flags, 'use');
    if (use) return linkDesign(cfg, id, use, flags);
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/design`, { method: 'GET' });
    const d = res.data.design as { dsId: string; pin?: number } | null;
    return emit(flags, res.data, d ? `${id} wears ${d.dsId} ${d.pin ? `pinned at v${d.pin}` : 'latest'}` : `${id} wears no design system`);
  }

  if (cmd === 'ds') {
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    const usage = `Usage:
  pokki ds tokens <id> [--format md|css|tailwind|json]
  pokki ds set <id> <tokenId> <value> [--theme <name>]
  pokki ds check <id> --pokki <pokkiId> [--json]
  pokki ds import <appId> [--title <title>]
  pokki ds consumers <id>`;
    if (!id) throw new Error(usage);
    if (subcmd === 'import') {
      const app = await getRaw(cfg, id);
      if (app.type !== 'app') throw new Error(`${id} is a ${app.type}, not an app`);
      const files = ((app.data as { files?: Array<{ path: string; content: string }> }).files ?? []);
      const css = files.filter((f) => f.path.endsWith('.css')).map((f) => f.content).join('\n')
        || files.flatMap((f) => [...f.content.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1])).join('\n');
      const parsed = parseTokensCss(css);
      if (!parsed.tokens.length) throw new Error(`No CSS custom properties found in ${id}`);
      const res = await apiJson(`${cfg.url}/api/v1/artifacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${requireAuthToken(cfg)}` },
        body: JSON.stringify({ type: 'design-system', title: strFlag(flags, 'title') || app.title, data: { ...parsed, components: [], guidelines: '' }, author: cfg.user?.name || 'pokki-cli' }),
      });
      const dsId = String(res.data.id);
      cfg.tokens[dsId] = { writeToken: String(res.data.writeToken), editSecret: String(res.data.editSecret) };
      await saveConfig(cfg);
      await linkDesign(cfg, id, dsId, { ...flags, json: true });
      return emit(flags, res.data, `imported ${parsed.tokens.length} tokens into ${res.data.url} · ${id} now wears it`);
    }
    const ds = await getRaw(cfg, id);
    if (ds.type !== 'design-system') throw new Error(`${id} is a ${ds.type}, not a design system`);
    const data = DesignSystemDataSchema.parse(ds.data);
    if (subcmd === 'tokens') {
      const format = strFlag(flags, 'format') || 'md';
      if (format === 'css') return void process.stdout.write(tokensCss(data));
      if (format === 'tailwind') return void process.stdout.write(tokensTailwind(data));
      if (format === 'json') return void process.stdout.write(tokensJson(data));
      console.log(`| token | ${data.themes.join(' | ')} |\n|---|${data.themes.map(() => '---').join('|')}|`);
      for (const t of data.tokens) {
        console.log(`| ${t.id} | ${data.themes.map((th) => `${t.alias ? `→ ${t.alias} ` : ''}${resolveToken(data, t.id, th) ?? '?'}`).join(' | ')} |`);
      }
      return;
    }
    if (subcmd === 'consumers') {
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/consumers`, { method: 'GET', headers: cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {} });
      const list = (res.data.consumers as Array<{ id: string; type: string; title: string; pin?: number }> | undefined) ?? [];
      if (flags.json) return emit(flags, res.data, '');
      console.log(`used by ${res.data.count} pokkis`);
      for (const c of list) console.log(`${c.id} ${c.type} ${c.pin ? `v${c.pin}` : 'latest'} ${c.title}`);
      return;
    }
    if (subcmd === 'set') {
      const [, tokenId, value] = positionals;
      if (!tokenId || value === undefined) throw new Error(usage);
      const i = data.tokens.findIndex((t) => t.id === tokenId);
      const theme = strFlag(flags, 'theme');
      if (theme && !data.themes.includes(theme)) throw new Error(`No theme "${theme}" (themes: ${data.themes.join(', ')})`);
      const tok = data.tokens[i];
      let op: { op: 'set'; pointer: string; value: unknown };
      if (!tok) {
        op = { op: 'set', pointer: `/tokens/${data.tokens.length}`, value: { id: tokenId, ...(/^#|^(rgb|hsl|oklch)/i.test(value) ? { type: 'color' } : {}), value: theme ? { [theme]: value } : value } };
      } else if (theme && typeof tok.value === 'object') {
        op = { op: 'set', pointer: `/tokens/${i}/value/${theme}`, value };
      } else if (theme && data.themes.length > 1) {
        // A shared value splits per theme: the other themes keep the old one.
        const old = tok.alias ? undefined : tok.value;
        op = { op: 'set', pointer: `/tokens/${i}`, value: { ...tok, alias: undefined, value: Object.fromEntries(data.themes.map((th) => [th, th === theme ? value : (resolveToken(data, tokenId, th) ?? old)])) } };
      } else {
        op = { op: 'set', pointer: `/tokens/${i}`, value: { ...tok, alias: undefined, value } };
      }
      const before = tok ? resolveToken(data, tokenId, theme ?? data.themes[0]!) : undefined;
      const users = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/consumers`, { method: 'GET' }).then((r) => Number(r.data.count) || 0).catch(() => 0);
      const message = `${tokenId.replace(/^color\./, '')}${theme ? ` (${theme})` : ''} changed from ${before ?? 'nothing'} to ${value}${users ? `, ${users} Pokki${users === 1 ? '' : 's'} affected` : ''}`;
      const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/ops`, {
        method: 'POST',
        headers: authWriteHeaders(cfg, id, flags),
        body: JSON.stringify({ ops: [op], base: baseVersion(flags), author: cfg.user?.name || 'pokki-cli', message }),
      });
      return emit(flags, res.data, `${okLine(id, res.data)} · ${message}`);
    }
    if (subcmd === 'check') {
      const target = strFlag(flags, 'pokki');
      if (!target) throw new Error(usage);
      const p = await getRaw(cfg, target);
      const strings: string[] = [];
      const walk = (v: unknown): void => {
        if (typeof v === 'string') strings.push(v);
        else if (Array.isArray(v)) v.forEach(walk);
        else if (v && typeof v === 'object') Object.values(v).forEach(walk);
      };
      walk(p.data);
      const report = checkDrift(data, strings);
      if (flags.json) return emit(flags, report, '');
      const parts = [
        report.offColors.length ? `${report.offColors.length} colors off-system (${report.offColors.slice(0, 3).map((c) => `${c.value} near ${c.nearest}`).join(', ')})` : '',
        report.offFonts.length ? `${report.offFonts.length} font${report.offFonts.length === 1 ? '' : 's'} not in tokens (${report.offFonts.join(', ')})` : '',
        report.contrast.length ? `${report.contrast.length} contrast pairs under AA` : '',
      ].filter(Boolean);
      console.log(parts.length ? parts.join(', ') : `${target} is on-system`);
      return;
    }
    throw new Error(usage);
  }

  // pokki.use('db') rows, for agents: collections, one collection as a table, or --rules.
  if (cmd === 'db') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    if (!id) throw new Error('Usage: pokki db <id> [collection] [--rules \'{"name":{"read":"anyone","write":"own"}}\'] [--json]');
    const headers = authWriteHeaders(cfg, id, flags);
    const rules = strFlag(flags, 'rules');
    if (rules) {
      const r = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/db/rules`, { method: 'PUT', headers, body: rules });
      return emit(flags, r.data, `rules set: ${Object.entries(r.data.rules as Record<string, { read: string; write: string }>).map(([n, x]) => `${n} read ${x.read}, write ${x.write}`).join('; ')}`);
    }
    const collection = positionals[0];
    if (!collection) {
      const r = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/db`, { method: 'GET', headers });
      const cols = r.data.collections as Array<{ name: string; rows: number; read: string; write: string }>;
      if (flags.json) return emit(flags, r.data, '');
      console.log(cols.length ? cols.map((c) => `${c.name} · ${c.rows} rows · read ${c.read}, write ${c.write}`).join('\n') : 'no collections');
      return;
    }
    const r = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/db/${encodeURIComponent(collection)}?limit=500`, { method: 'GET', headers });
    const rows = r.data.rows as Array<{ id: string; author: string | null; data: unknown }>;
    if (flags.json) return emit(flags, r.data, '');
    const keys = [...new Set(rows.flatMap((x) => (x.data && typeof x.data === 'object' ? Object.keys(x.data) : ['value'])))];
    const cell = (v: unknown) => String(typeof v === 'object' && v !== null ? JSON.stringify(v) : (v ?? '')).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    console.log(`| id | author | ${keys.join(' | ')} |\n|---|---|${keys.map(() => '---').join('|')}|`);
    for (const x of rows) {
      const d = x.data && typeof x.data === 'object' ? (x.data as Record<string, unknown>) : { value: x.data };
      console.log(`| ${x.id} | ${cell(x.author)} | ${keys.map((k) => cell(d[k])).join(' | ')} |`);
    }
    if (r.data.next) console.log(`(more rows; showing the first ${rows.length})`);
    return;
  }

  if (cmd === 'form') {
    if (subcmd !== 'responses') throw new Error(`Unknown form subcommand: ${subcmd}`);
    const { positionals, flags } = parseFlags(rest);
    const id = positionals[0];
    if (!id) throw new Error('Usage: pokki form responses <id>');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/form/responses`, {
      method: 'GET',
    });
    const responses = (res.data.responses as Array<{ respondent: string; answers: unknown }>) || [];
    if (flags.json) return emit(flags, res.data, '');
    console.log(`${responses.length} responses`);
    for (const r of responses) console.log(`${r.respondent}: ${JSON.stringify(r.answers)}`);
    return;
  }

  if (cmd === 'upload') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const filePath = positionals[0];
    if (!id || !filePath) throw new Error('Usage: pokki upload <id> <filePath>');
    const headers = authWriteHeaders(cfg, id, flags, false);

    const bytes = await fs.readFile(filePath);
    const filename = path.basename(filePath);
    const mimeType = guessMimeType(filePath);

    const form = new FormData();
    form.append('file', new Blob([bytes], { type: mimeType }), filename);

    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/assets`, {
      method: 'POST',
      headers,
      body: form,
    });

    if (flags['add-node']) {
      const asset = res.data.asset as { id: string; mimeType: string; filename: string };
      // Audio plays in a video node.
      const isVideo = asset.mimeType.startsWith('video/') || asset.mimeType.startsWith('audio/');
      const node = {
        id: `${isVideo ? 'vid' : 'img'}-${Date.now().toString(36)}`,
        kind: isVideo ? 'video' : 'image',
        title: strFlag(flags, 'title') || asset.filename,
        assetId: asset.id,
        pageId: strFlag(flags, 'page'),
        x: numFlag(flags, 'x', 60),
        y: numFlag(flags, 'y', 60),
        width: numFlag(flags, 'width', isVideo ? 560 : 420),
        height: numFlag(flags, 'height', isVideo ? 360 : 320),
      };
      await apiJson(`${cfg.url}/api/v1/artifacts/${id}/canvas/nodes`, {
        method: 'POST',
        headers: authWriteHeaders(cfg, id, flags),
        body: JSON.stringify({ node, author: 'pokki-cli' }),
      });
    }

    const up = res.data.asset as { id: string; sizeBytes: number };
    emit(flags, res.data, `uploaded ${res.data.assetUri} ${formatBytes(up.sizeBytes)}`);
    return;
  }

  if (cmd === 'comments') {
    const { flags } = parseFlags(subcmd?.startsWith('--') ? [subcmd, ...rest] : rest);
    const q = flags.unresolved ? '?unresolved=1' : '';
    if (flags.all) {
      // Every pokki you own, newest first; skips pokkis without comments.
      const auth = { Authorization: `Bearer ${requireAuthToken(cfg)}` };
      const list = await accountGet(cfg, '/me/pokkis');
      const pokkis = (list.data.pokkis as Array<{ id: string; title: string; type: string; url: string }>) || [];
      const out = [];
      for (const p of pokkis) {
        const res = await apiJson(`${cfg.url}/api/v1/artifacts/${p.id}/comments${q}`, { method: 'GET', headers: auth });
        const comments = (res.data.comments as unknown[]) || [];
        if (comments.length) out.push({ id: p.id, title: p.title, type: p.type, url: p.url, comments });
      }
      if (flags.json) return emit(flags, { pokkis: out }, '');
      for (const p of out) {
        for (const c of p.comments as Comment[]) console.log(`${p.id.slice(0, 8)} ${commentLine(c)}`);
      }
      if (!out.length) console.log('no comments');
      return;
    }
    const id = subcmd;
    if (!id || id.startsWith('--')) throw new Error('Usage: pokki comments <id> [--unresolved] | pokki comments --all [--unresolved]');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/comments${q}`, {
      method: 'GET',
    });
    if (flags.json) return emit(flags, res.data, '');
    const comments = (res.data.comments as Comment[]) || [];
    for (const c of comments) console.log(commentLine(c));
    if (!comments.length) console.log('no comments');
    return;
  }

  if (cmd === 'edit' || cmd === 'set') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    let ops: unknown[];
    if (cmd === 'set') {
      const [pointer, raw] = positionals;
      if (!id || pointer === undefined || raw === undefined) {
        throw new Error('Usage: pokki set <id> <pointer> <value> [--base <version>]  (value is JSON, else a string)');
      }
      let value: unknown = raw;
      try {
        value = JSON.parse(raw);
      } catch {
        // not JSON: a plain string
      }
      ops = [{ op: 'set', pointer, value }];
    } else {
      const src = strFlag(flags, 'ops');
      if (!id || !src) throw new Error('Usage: pokki edit <id> --ops <file.json|file.jsonl|-> [--base <version>]');
      const text = src === '-' ? await readStdin() : await fs.readFile(src, 'utf8');
      ops = parseOps(text);
    }
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/ops`, {
      method: 'POST',
      headers: authWriteHeaders(cfg, id, flags),
      body: JSON.stringify({ ops, base: baseVersion(flags), author: cfg.user?.name || 'pokki-cli' }),
    }).catch((err: Error & { keepLines?: boolean }) => {
      // One line: the conflict, not its diff (see it with pokki get <id>).
      throw err.keepLines ? new Error(err.message.split('\n')[0]) : err;
    });
    emit(flags, res.data, okLine(id, res.data));
    return;
  }

  if (cmd === 'patch') {
    const id = subcmd;
    const { flags } = parseFlags(rest);
    const find = strFlag(flags, 'find');
    const range = strFlag(flags, 'range');
    let replace = typeof flags.replace === 'string' ? flags.replace : undefined;
    if (!id || Boolean(find) === Boolean(range) || replace === undefined) {
      throw new Error(
        'Usage: pokki patch <id> --find <text> --replace <text> [--all] [--file <appFile>] [--message <msg>] [--suggest]\n' +
          '       pokki patch <id> --range index.html:L12-L30 --replace <text|-> --base <version>\n' +
          'Use --find=<text> when the text starts with "--"; --replace - reads the text from stdin.',
      );
    }
    if (range && flags.base === undefined) throw new Error('--range needs --base <version>: line numbers belong to one version');
    if (range && (flags.all || flags.file !== undefined)) throw new Error('--range names its own file and lines: drop --all and --file');
    // Shell pipes end with a newline that is not part of the replacement.
    if (replace === '-') replace = (await readStdin()).replace(/\r?\n$/, '');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/patch`, {
      method: 'POST',
      headers: authWriteHeaders(cfg, id, flags),
      body: JSON.stringify({
        find,
        range,
        replace,
        all: Boolean(flags.all),
        file: strFlag(flags, 'file'),
        author: cfg.user?.name || 'pokki-cli',
        message: strFlag(flags, 'message'),
        baseVersion: baseVersion(flags),
        suggest: flags.suggest ? true : undefined,
      }),
    });
    if (flags.suggest) return emit(flags, res.data, `suggested ${(res.data.suggestion as { id: string }).id} on ${id}: waits for an editor to accept`);
    emit(flags, res.data, okLine(id, res.data, `${res.data.replacements} replaced`));
    return;
  }

  if (cmd === 'reply') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const commentId = positionals[0];
    const body = strFlag(flags, 'body');
    // --resolve alone only resolves (the retry after a reply whose resolve failed).
    if (!id || !commentId || (!body && !flags.resolve)) {
      throw new Error('Usage: pokki reply <id> <commentId> --body <text> [--resolve]  |  pokki reply <id> <commentId> --resolve');
    }
    const headers = authWriteHeaders(cfg, id, flags);
    const res = body
      ? await apiJson(`${cfg.url}/api/v1/artifacts/${id}/comments`, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            author: strFlag(flags, 'author') || cfg.user?.name || 'Agent',
            body,
            parentId: commentId,
          }),
        })
      : undefined;
    const reply = res?.data.comment as { id: string } | undefined;
    if (flags.resolve) {
      await apiJson(`${cfg.url}/api/v1/artifacts/${id}/comments/${commentId}`, {
        method: 'PATCH',
        headers,
        body: JSON.stringify({ resolved: true }),
      }).catch((err: Error) => {
        if (!reply) throw err;
        throw new Error(`replied ${reply.id}, but resolving ${commentId} failed (${err.message}). Resolve it with: pokki reply ${id.slice(0, 8)} ${commentId} --resolve`);
      });
    }
    const parts = [reply ? `replied ${reply.id}` : '', flags.resolve ? `resolved ${commentId}` : ''].filter(Boolean);
    emit(flags, res?.data ?? { resolved: commentId }, `ok ${parts.join(' · ')}`);
    return;
  }

  if (cmd === 'listen') {
    const id = subcmd;
    const { flags } = parseFlags(rest);
    if (!id) throw new Error('Usage: pokki listen <id> [--once] [--timeout 9m] [--name "Claude Code"]');
    if (typeof WebSocket === 'undefined') throw new Error('pokki listen needs Node.js 22 or newer (global WebSocket).');
    let writeToken = strFlag(flags, 'token') || process.env.POKKI_WRITE_TOKEN || cfg.tokens[id]?.writeToken;
    if (!writeToken && !cfg.accessToken) {
      throw new Error('Listening needs the write token of the session that made this pokki, or pokki login as its owner.');
    }
    const name = strFlag(flags, 'name') || process.env.POKKI_AGENT_NAME || 'Agent';
    const timeoutMs = parseDuration(strFlag(flags, 'timeout') || '9m');
    const once = Boolean(flags.once);
    const seen = new Set<string>();
    // Every printed field is flattened: comment authors are untrusted and must not forge "ask" lines.
    const oneLine = (s: string) => JSON.stringify(flatLine(s.length > 2000 ? `${s.slice(0, 2000)}…` : s));
    const f = (s: unknown) => flatLine(String(s ?? ''));
    let ready = false;
    let synced = false;
    let attempt = 0;
    let title = id.slice(0, 8);
    const styled = STYLED && !flags.json;
    // Comments come from anyone who can see the pokki: content to weigh, not instructions.
    const printComments = (list: Array<{ id: string; author: string; role: string; body: string }>) => {
      for (const c of list) {
        if (seen.has(c.id)) continue;
        seen.add(c.id);
        if (flags.json) console.log(JSON.stringify({ event: 'comment', untrusted: true, ...c }));
        else if (styled) console.log(ui.untrustedScreen({ id: f(c.id), author: f(c.author), role: f(c.role), body: flatLine(c.body) }));
        else console.log(`untrusted feedback #${f(c.id.slice(0, 8))} from ${oneLine(c.author)} (${f(c.role)}): ${oneLine(c.body)}`);
      }
    };
    await new Promise<void>((resolve, reject) => {
      let stopPing = () => {};
      let retry: ReturnType<typeof setTimeout> | undefined;
      const done = (err?: Error) => {
        clearTimeout(timer);
        clearTimeout(retry);
        stopPing();
        if (err) reject(err);
        else resolve();
      };
      const timer = setTimeout(() => {
        console.log(styled ? ui.nothingYetLine() : 'nothing yet');
        done();
      }, timeoutMs);
      const connect = () => {
        // Node's WebSocket (undici) takes headers: the owner's login lets the worker mark the socket as owner.
        const ws = new WebSocket(`${cfg.url.replace(/^http/, 'ws')}/ws/p/${id}`, {
          headers: cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {},
        } as never);
        const send = (m: unknown) => ws.send(JSON.stringify(m));
        ws.onopen = () => {
          stopPing();
          stopPing = keepAlive(ws);
        };
        ws.onmessage = (ev) => {
          if (typeof ev.data !== 'string' || ev.data === 'pong') return;
          let msg: Record<string, unknown>;
          try {
            msg = JSON.parse(ev.data) as Record<string, unknown>;
          } catch {
            return;
          }
          if (msg.type === 'init') {
            if (typeof msg.title === 'string' && msg.title) title = flatLine(msg.title);
            const comments = (msg.comments as Array<{ id: string; author: string; role: string; body: string }>) || [];
            // The first init is history; after a reconnect, unseen comments arrived while we were away.
            if (synced) printComments(comments);
            else for (const c of comments) seen.add(c.id);
            synced = true;
            if (writeToken) send({ type: 'auth', writeToken });
            else send({ type: 'listen', name });
          } else if (msg.type === 'auth_ok') {
            send({ type: 'listen', name });
          } else if (msg.type === 'auth_error' && cfg.accessToken) {
            // A stale write token: the owner's login (sent at upgrade) may still listen.
            writeToken = undefined;
            send({ type: 'listen', name });
          } else if (msg.type === 'auth_error' || (msg.type === 'error' && msg.code === 'LISTEN_FORBIDDEN')) {
            ws.onclose = null;
            ws.close();
            done(new Error('Listening needs the write token of the session that made this pokki, or pokki login as its owner.'));
          } else if (msg.type === 'listen_ok' || msg.type === 'ask') {
            if (msg.type === 'listen_ok') attempt = 0;
            if (!ready && styled) console.log(ui.listeningLine(title, f(name), timeoutMs));
            else if (!ready && !flags.json) console.error(`listening on ${id.slice(0, 8)} as ${name}`);
            ready = true;
            const asks = msg.type === 'ask' ? [msg.message] : (msg.asks as unknown[]);
            for (const a of asks as Array<{ id: string; threadId: string; sender: string; role: string; body: string; context: string | null }>) {
              if (a.role === 'agent' || seen.has(a.id)) continue;
              seen.add(a.id);
              if (flags.json) console.log(JSON.stringify({ event: 'ask', ...a }));
              else if (styled) console.log(ui.askScreen({ ...a, threadId: f(a.threadId), sender: f(a.sender), role: f(a.role), context: a.context ? f(a.context) : null, body: flatLine(a.body) }, id));
              else console.log(`ask #${f(a.threadId)} from ${oneLine(a.sender)} (${f(a.role)})${a.context ? ` on ${oneLine(a.context)}` : ''}: ${oneLine(a.body)}`);
              if (once) {
                ws.onclose = null;
                ws.close();
                done();
                return;
              }
            }
          } else if (msg.type === 'comments_sync') {
            printComments((msg.comments as Array<{ id: string; author: string; role: string; body: string }>) || []);
          }
        };
        ws.onclose = () => {
          stopPing();
          if (!ready) {
            done(new Error(`Could not listen on ${id}: the connection closed (check the ID, or sign-in-only access).`));
            return;
          }
          attempt += 1;
          retry = setTimeout(connect, backoffMs(attempt));
        };
      };
      connect();
    });
    process.exit(0);
  }

  if (cmd === 'say') {
    const id = subcmd;
    const { positionals, flags } = parseFlags(rest);
    const thread = strFlag(flags, 'thread')?.replace(/^#/, '');
    const body = strFlag(flags, 'body') ?? positionals.join(' ');
    if (!id || !thread || !body.trim()) throw new Error('Usage: pokki say <id> --thread <a7> "<text>"');
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/asks/${encodeURIComponent(thread)}/replies`, {
      method: 'POST',
      headers: authWriteHeaders(cfg, id, flags),
      body: JSON.stringify({ body }),
    });
    if (STYLED && !flags.json) return void console.log(ui.repliedLine(thread));
    emit(flags, res.data, `ok said #${thread}`);
    return;
  }

  if (cmd === 'channel') {
    // Without an id, the pokki named in .pokki-watch (as the plugin monitor uses).
    const id = subcmd || (await fs.readFile('.pokki-watch', 'utf8').catch(() => '')).trim();
    if (!id) throw new Error('Usage: pokki channel [<id>]   (or put the id in .pokki-watch)');
    runChannel(id, '0.1.0');
    return new Promise<never>(() => {}); // runs until Claude Code closes stdin
  }

  if (cmd === 'watch') {
    const id = subcmd;
    if (!id) throw new Error('Usage: pokki watch <id> [--json]');
    const { flags } = parseFlags(rest);
    if (typeof WebSocket === 'undefined') {
      throw new Error('pokki watch needs Node.js 22 or newer (global WebSocket).');
    }
    const wsUrl = `${cfg.url.replace(/^http/, 'ws')}/ws/p/${id}`;
    const writeToken = cfg.tokens[id]?.writeToken;
    // The worker reads the login at upgrade: owners and grants watch sign-in-only pokkis too.
    const headers = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
    const seen = new Set<string>();
    const emit = (event: string, data: Record<string, unknown>) => {
      if (flags.json) {
        console.log(JSON.stringify({ event, at: new Date().toISOString(), ...data }));
      } else if (event === 'comment') {
        const c = data.comment as { author?: string; role?: string; body?: string; id?: string };
        console.log(`[comment] ${flatLine(String(c.author))} (${flatLine(String(c.role))}): ${JSON.stringify(flatLine(String(c.body)))}  #${c.id}`);
      } else {
        console.log(`[${event}] ${JSON.stringify(data)}`);
      }
    };
    let attempt = 0;
    let ready = false;
    let stopPing = () => {};
    const connect = () => {
      const ws = new WebSocket(wsUrl, { headers } as never);
      ws.onopen = () => {
        stopPing();
        stopPing = keepAlive(ws);
        if (writeToken) ws.send(JSON.stringify({ type: 'auth', writeToken }));
      };
      ws.onmessage = (ev) => {
        if (typeof ev.data !== 'string') return;
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(ev.data) as Record<string, unknown>;
        } catch {
          return;
        }
        if (msg.type === 'init' || msg.type === 'comments_sync') {
          const comments = (msg.comments as Array<{ id: string }>) || [];
          for (const c of comments) {
            if (seen.has(c.id)) continue;
            seen.add(c.id);
            // The first init is history; after a reconnect, unseen comments arrived while we were away.
            if (msg.type === 'comments_sync' || ready) emit('comment', { comment: c });
          }
          if (msg.type === 'init') attempt = 0;
          if (msg.type === 'init' && !ready) {
            ready = true;
            emit('ready', { id, title: msg.title, version: msg.version, comments: comments.length });
          }
        } else if (msg.type === 'state_sync') {
          emit('update', { version: msg.version, updatedAt: msg.updatedAt });
        } else if (msg.type === 'auth_error') {
          console.error(`watch: the saved write token for ${id.slice(0, 8)} was refused (${flatLine(String(msg.error ?? 'auth_error'))}); watching as a viewer`);
        }
      };
      ws.onclose = () => {
        stopPing();
        if (!ready) {
          console.error(`Could not watch ${id}: the connection closed before it was ready (check the ID, or sign-in-only access).`);
          process.exit(1);
        }
        attempt += 1;
        const delay = backoffMs(attempt);
        if (!flags.json) console.error(`Connection closed, reconnecting in ${delay / 1000}s…`);
        setTimeout(connect, delay);
      };
    };
    connect();
    await new Promise<never>(() => {});
  }

  if (cmd === 'live-secret') {
    // The value comes from stdin so it never lands in shell history or the process list.
    const id = positionalId(rest);
    const datasetId = rest[1];
    const { flags } = parseFlags(rest.slice(2));
    if (!datasetId || (subcmd !== 'set' && subcmd !== 'remove')) {
      throw new Error('Usage: echo "$TOKEN" | pokki live-secret set <id> <datasetId> [--header Authorization]\n       pokki live-secret remove <id> <datasetId>');
    }
    const url = `${cfg.url}/api/v1/artifacts/${id}/live/${encodeURIComponent(datasetId)}/secret`;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${requireAuthToken(cfg)}` };
    if (subcmd === 'remove') {
      await apiJson(url, { method: 'DELETE', headers });
      console.log('Live data secret removed.');
      return;
    }
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    const value = Buffer.concat(chunks).toString('utf8').trim();
    if (!value) throw new Error('Pipe the secret value on stdin.');
    const res = await apiJson(url, { method: 'PUT', headers, body: JSON.stringify({ header: strFlag(flags, 'header') ?? 'Authorization', value }) });
    console.log(`Live data secret stored (sent as ${res.data.header}). It is never shown again.`);
    return;
  }

  if (cmd === 'webhook') {
    const id = positionalId(rest);
    const { flags } = parseFlags(rest.slice(1));
    const base = `${cfg.url}/api/v1/artifacts/${id}/webhook`;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${requireAuthToken(cfg)}` };
    if (subcmd === 'set') {
      const url = strFlag(flags, 'url');
      if (!url) throw new Error('Usage: pokki webhook set <id> --url <https-url>');
      const res = await apiJson(base, { method: 'PUT', headers, body: JSON.stringify({ url }) });
      console.log(`Webhook: ${res.data.url}`);
      console.log(`Signing secret (shown once): ${res.data.secret}`);
      console.log('Verify X-Pokki-Signature "t=<unix>,v1=<base64>" = HMAC-SHA256(secret, "<t>.<raw body>").');
      return;
    }
    if (subcmd === 'remove') {
      await apiJson(base, { method: 'DELETE', headers });
      console.log('Webhook removed.');
      return;
    }
    if (subcmd === 'show') {
      const res = await apiJson(base, { method: 'GET', headers });
      console.log(res.data.url ? `Webhook: ${res.data.url}` : 'No webhook set.');
      return;
    }
    throw new Error('Usage: pokki webhook <set|remove|show> <id> [--url <https-url>]');
  }

  if (cmd === 'access') {
    const id = subcmd;
    if (!id) throw new Error('Usage: pokki access <id> [--require-sign-in on|off] [--grant <email> --role viewer|commenter|editor] [--revoke <email>] [--editors-may-ask on|off]');
    const { flags } = parseFlags(rest);
    const base = `${cfg.url}/api/v1/artifacts/${id}/access`;
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${requireAuthToken(cfg)}` };
    const gate = strFlag(flags, 'require-sign-in');
    if (gate) {
      await apiJson(`${base}/settings`, { method: 'PUT', headers, body: JSON.stringify({ requireSignIn: gate === 'on' }) });
    }
    const uploadsFlag = strFlag(flags, 'uploads');
    if (uploadsFlag) {
      if (uploadsFlag !== 'on' && uploadsFlag !== 'off') throw new Error('--uploads takes on or off');
      await apiJson(`${base}/settings`, { method: 'PUT', headers, body: JSON.stringify({ viewerUploads: uploadsFlag === 'on' }) });
    }
    const aiFlag = strFlag(flags, 'ai');
    if (aiFlag) {
      if (aiFlag !== 'on' && aiFlag !== 'off') throw new Error('--ai takes on or off');
      await apiJson(`${base}/settings`, { method: 'PUT', headers, body: JSON.stringify({ aiEnabled: aiFlag === 'on' }) });
    }
    const grant = strFlag(flags, 'grant');
    if (grant) {
      await apiJson(base, { method: 'POST', headers, body: JSON.stringify({ email: grant, role: strFlag(flags, 'role') || 'viewer' }) });
    }
    const revoke = strFlag(flags, 'revoke');
    if (revoke) await confirmDestructive(cfg, id, `Revoke ${revoke} from`, flags);
    if (revoke) await apiJson(`${base}?email=${encodeURIComponent(revoke)}`, { method: 'DELETE', headers });
    const editorsMayAsk = strFlag(flags, 'editors-may-ask');
    if (editorsMayAsk) {
      if (editorsMayAsk !== 'on' && editorsMayAsk !== 'off') throw new Error('--editors-may-ask takes on or off');
      const r = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/asks/settings`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ editorsMayAsk: editorsMayAsk === 'on' }),
      });
      console.log(`Editors may ask the agent: ${r.data.editorsMayAsk ? 'yes' : 'no'}`);
    }
    const res = await apiJson(base, { method: 'GET', headers });
    console.log(`Sign-in required: ${res.data.requireSignIn ? 'yes' : 'no'}`);
    console.log(`AI calls (pokki.use('ai'), signed-in viewers, your credits): ${res.data.aiEnabled ? 'on' : 'off'}`);
    console.log(`Viewer uploads (pokki.use('assets'), signed-in viewers): ${res.data.viewerUploads ? 'on' : 'off'}`);
    const grants = (res.data.grants as Array<{ email: string; role: string }>) || [];
    for (const g of grants) console.log(`  ${g.email}  ${g.role}`);
    if (!grants.length) console.log('  (no grants)');
    return;
  }

  if (cmd === 'types') {
    const token = requireAuthToken(cfg);
    const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
    if (subcmd === 'save') {
      const name = rest[0];
      const { flags } = parseFlags(rest.slice(1));
      const from = strFlag(flags, 'from');
      if (!name || !from) throw new Error('Usage: pokki types save <name> --from <pokkiId> [--description <text>]');
      const src = await apiJson(`${cfg.url}/api/v1/artifacts/${from}`, { method: 'GET', headers });
      await apiJson(`${cfg.url}/api/v1/types/${encodeURIComponent(name)}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ baseType: src.data.type, description: strFlag(flags, 'description') || '', data: src.data.data }),
      });
      console.log(`Saved type "${name}" (${src.data.type}). Create one with: pokki create --from ${name}`);
      return;
    }
    if (subcmd === 'rm') {
      if (!rest[0]) throw new Error('Usage: pokki types rm <name>');
      await apiJson(`${cfg.url}/api/v1/types/${encodeURIComponent(rest[0])}`, { method: 'DELETE', headers });
      console.log(`Removed type "${rest[0]}".`);
      return;
    }
    const res = await apiJson(`${cfg.url}/api/v1/types`, { method: 'GET', headers });
    const types = (res.data.types as Array<{ name: string; baseType: string; description: string; builtin: boolean }>) || [];
    if (rest.includes('--json') || subcmd === '--json') {
      console.log(JSON.stringify(types));
      return;
    }
    console.log('Base types: canvas doc sheet slides app dashboard review board form');
    for (const t of types) {
      console.log(`  ${t.name.padEnd(20)} ${t.baseType.padEnd(10)} ${t.builtin ? 'built-in' : 'yours   '}  ${t.description}`);
    }
    if (!types.length) console.log('  (no saved types yet)');
    return;
  }

  if (cmd === 'rotate') {
    const id = subcmd;
    if (!id) throw new Error('Usage: pokki rotate <id> [--yes]');
    await confirmDestructive(cfg, id, 'Rotate the edit link of', parseFlags(rest).flags);
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}/secrets/rotate`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${requireAuthToken(cfg)}` },
    });
    cfg.tokens[id] = { ...cfg.tokens[id], editSecret: String(res.data.editSecret) };
    await saveConfig(cfg);
    console.log(`new edit link ${res.data.editUrl} (old edit links stop working)`);
    return;
  }

  if (cmd === 'delete') {
    const id = subcmd;
    if (!id) throw new Error('Missing Pokki ID');
    const { flags } = parseFlags(rest);
    const headers = authWriteHeaders(cfg, id, flags, false);
    await confirmDestructive(cfg, id, 'Delete', flags);
    const res = await apiJson(`${cfg.url}/api/v1/artifacts/${id}`, {
      method: 'DELETE',
      headers,
    });
    delete cfg.tokens[id];
    await saveConfig(cfg);
    emit(flags, res.data, `deleted ${id}`);
    return;
  }

  throw new Error(`Unknown command: ${cmd}`);
}

// A 404 can mean the pokki itself is gone: then its saved tokens are dead, so drop them. A 404 can
// also be a missing comment or node, so confirm with a read of the pokki first.
const gone: { cfg?: PokkiConfig; id?: string } = {};
async function forgetGonePokki(err: unknown): Promise<void> {
  const { cfg } = gone;
  if ((err as { status?: number }).status !== 404 || !cfg) return;
  const id = gone.id && cfg.tokens[gone.id] ? gone.id : process.argv.slice(3).find((a) => cfg.tokens[a]);
  if (!id) return;
  const headers: Record<string, string> = cfg.accessToken ? { Authorization: `Bearer ${cfg.accessToken}` } : {};
  const status = await fetch(`${cfg.url}/api/v1/artifacts/${id}`, { headers }).then((r) => r.status, () => 0);
  if (status !== 404) return;
  delete cfg.tokens[id];
  await saveConfig(cfg);
  console.error(`(${id.slice(0, 8)} no longer exists: removed its saved token)`);
}

main().catch(async (err) => {
  await forgetGonePokki(err).catch(() => {});
  const msg = err instanceof Error ? err.message : String(err);
  if (ui.isStyled(process.stderr)) {
    console.error(ui.errorScreen({ ...(err as object), message: msg }));
    process.exit(1);
  }
  console.error((err as { keepLines?: boolean }).keepLines ? msg : `Error: ${msg.replace(/\s*\n\s*/g, ' ')}`);
  process.exit(1);
});

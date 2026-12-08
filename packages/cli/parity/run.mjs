#!/usr/bin/env node
// Snapshot suite for the pokki CLI: runs every scenario on a mock API and compares exit code, stdout, stderr,
// the requests made and the files left behind with snapshots/<scenario>.json (or with a second CLI).
// Usage: node parity/run.mjs --rust <bin> [--update] | --record | --ts --rust <bin>  [--only a,b*] [--jobs 6] [--list] [--print] [--build]
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startMock } from './mock.mjs';
import { scenarios } from './scenarios.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../..');
const TS_CLI = path.join(REPO, 'packages/cli/dist/cli.js');
const SNAPS = path.join(HERE, 'snapshots');
const STARTED = Date.now();

const sides = [];
let only = null;
let jobs = Math.max(2, Math.min(8, os.availableParallelism() - 1));
let listOnly = false;
let print = false;
let build = false;
let mode = 'compare';
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--ts') sides.push({ name: 'ts', cmd: [process.execPath, TS_CLI] });
  else if (a === '--rust' && argv[i + 1]) sides.push({ name: 'rust', cmd: [path.resolve(argv[++i])] });
  else if (a === '--only' && argv[i + 1]) only = argv[++i].split(',');
  else if (a === '--jobs' && argv[i + 1]) jobs = Number(argv[++i]);
  else if (a === '--list') listOnly = true;
  else if (a === '--print') print = true;
  else if (a === '--build') build = true;
  else if (a === '--record') { mode = 'write'; sides.push({ name: 'ts', cmd: [process.execPath, TS_CLI] }); }
  else if (a === '--update') mode = 'write';
  else {
    console.error('usage: node parity/run.mjs (--rust <path> [--update] | --record | --ts (--ts | --rust <path>)) [--only name,prefix*] [--jobs N] [--list] [--print] [--build]');
    process.exit(2);
  }
}

const picked = scenarios.filter((s) => !only || only.some((o) => (o.endsWith('*') ? s.name.startsWith(o.slice(0, -1)) : s.name === o)));
if (listOnly) {
  for (const s of picked) console.log(s.name + '  ' + s.args.join(' '));
  process.exit(0);
}
if (sides.length < 1 || sides.length > 2 || (mode === 'write' && sides.length !== 1)) {
  console.error('give one CLI (--rust <path> to compare with the snapshots, plus --update to rewrite them; --record to write them from the TS CLI), or two to compare them (--ts --rust <path>)');
  process.exit(2);
}
if (sides.length === 1 && mode === 'compare') sides.unshift({ name: 'snapshot' });
if (sides[0].name === sides[1]?.name) sides[1] = { ...sides[1], name: sides[1].name + '#2' };
for (const s of sides) if (s.cmd && !fs.existsSync(s.cmd.at(-1))) { console.error('not found: ' + s.cmd.at(-1)); if (s.name !== 'ts') process.exit(2); }
if (sides.some((s) => s.name.startsWith('ts')) && (build || stale())) {
  const r = spawnSync('pnpm', ['--filter', 'pokki', 'build'], { cwd: REPO, stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
}
if (!picked.length) { console.error('no scenario matches --only ' + only); process.exit(2); }

function stale() {
  if (!fs.existsSync(TS_CLI)) return true;
  const built = fs.statSync(TS_CLI).mtimeMs;
  return ['packages/cli/src', 'packages/shared/src'].some((d) => fs.readdirSync(path.join(REPO, d), { recursive: true }).some((f) => fs.statSync(path.join(REPO, d, f)).mtimeMs > built));
}

const q = (s) => "'" + String(s).replace(/'/g, "'\\''") + "'";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runOne(side, sc, mock) {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'pokki-parity-')));
  const home = path.join(tmp, 'home');
  const work = path.join(tmp, 'work');
  const bin = path.join(tmp, 'bin');
  for (const d of [home, work, bin]) fs.mkdirSync(d);
  // A browser "opens" by writing its argv here instead.
  fs.writeFileSync(path.join(bin, 'xdg-open'), '#!/bin/sh\nprintf "%s\\n" "$*" >> "$HOME/browser.log"\n', { mode: 0o755 });
  const sub = (v) => v.replaceAll('{URL}', mock.url).replaceAll('{DOWN}', 'http://127.0.0.1:1').replaceAll('{WORK}', work);
  if (sc.config !== undefined) {
    const dir = path.join(home, '.config', 'pokki');
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'config.json'), sub(typeof sc.config === 'string' ? sc.config : JSON.stringify(sc.config, undefined, 2) + '\n'), { mode: 0o600 });
  }
  for (const [name, content] of Object.entries(sc.files ?? {})) {
    fs.mkdirSync(path.dirname(path.join(work, name)), { recursive: true });
    fs.writeFileSync(path.join(work, name), typeof content === 'string' ? sub(content) : content);
  }
  const env = { PATH: bin + ':/usr/local/bin:/usr/bin:/bin', HOME: home, XDG_CONFIG_HOME: path.join(home, '.config'), XDG_DATA_HOME: path.join(home, '.local/share'), XDG_CACHE_HOME: path.join(home, '.cache'), LANG: 'C.UTF-8', LC_ALL: 'C.UTF-8', TZ: 'UTC', COLUMNS: '100', LINES: '40', TERM: 'xterm-256color', SHELL: '/bin/sh' };
  for (const [k, v] of Object.entries(sc.env ?? {})) if (v === null) delete env[k]; else env[k] = sub(v);
  const args = sc.args.map(sub);
  const [cmd, cmdArgs] = sc.tty
    // A pty for stdout and stderr (the styled screens), still a non-TTY stdin; fixed 100x40.
    ? ['script', ['-qefc', 'stty cols 100 rows 40; exec ' + [...side.cmd, ...args].map(q).join(' ') + ' </dev/null', '/dev/null']]
    : [side.cmd[0], [...side.cmd.slice(1), ...args]];
  const child = spawn(cmd, cmdArgs, { cwd: work, env, stdio: ['pipe', 'pipe', 'pipe'] });
  let out = '';
  let err = '';
  let timedOut = false;
  const waiters = [];
  const check = () => { for (const w of [...waiters]) if (w.re.test(out + err)) { waiters.splice(waiters.indexOf(w), 1); w.resolve(true); } };
  const waitFor = (re) => new Promise((resolve) => { waiters.push({ re, resolve }); check(); });
  child.stdout.on('data', (d) => { out += d; check(); });
  child.stderr.on('data', (d) => { err += d; check(); });
  child.stdin.on('error', () => {});
  const exited = new Promise((r) => child.on('close', (code, signal) => { waiters.forEach((w) => w.resolve(false)); r({ code, signal }); }));
  const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, sc.timeout ?? 25000);
  if (sc.until) waitFor(sc.until).then((hit) => hit && setTimeout(() => child.kill('SIGTERM'), sc.killDelay ?? 300));
  (async () => {
    for (const step of typeof sc.stdin === 'string' ? [sc.stdin] : sc.stdin ?? []) {
      if (typeof step === 'string') child.stdin.write(sub(step));
      else if (!(await waitFor(step))) return;
    }
    if (!sc.tty) child.stdin.end();
  })();
  if (sc.tty) child.stdin.end();
  const { code, signal } = await exited;
  clearTimeout(timer);
  const browser = path.join(home, 'browser.log');
  // The CLI spawns the opener detached and may exit first.
  for (let i = 0; sc.browser && i < 40 && !fs.existsSync(browser); i++) await sleep(50);
  if (sc.browser) await sleep(50);
  const files = [];
  for (const [root, label] of [[home, '~'], [work, '.']]) {
    for (const rel of fs.readdirSync(root, { recursive: true }).sort()) {
      const f = path.join(root, rel);
      const s = fs.statSync(f);
      // Input files the CLI left alone are not part of the result.
      if (s.isFile() && !(label === '.' && rel in (sc.files ?? {}) && fs.readFileSync(f).equals(Buffer.from(typeof sc.files[rel] === 'string' ? sub(sc.files[rel]) : sc.files[rel])))) files.push({ path: label + '/' + rel, mode: (s.mode & 0o777).toString(8), text: fs.readFileSync(f, 'utf8') });
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  return { exit: timedOut ? 'TIMEOUT' : code ?? signal, stdout: out, stderr: err, requests: structuredClone(mock.log), files, paths: { tmp, home, work, port: new URL(mock.url).port } };
}

function stable(v) {
  if (Array.isArray(v)) return '[' + v.map(stable).join(',') + ']';
  if (v && typeof v === 'object') return '{' + Object.keys(v).sort().map((k) => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}';
  return JSON.stringify(v);
}

function normalize(s, r) {
  const lo = STARTED - 3_600_000;
  const hi = Date.now() + 3_600_000;
  return s
    .replaceAll(r.paths.home, '<HOME>').replaceAll(os.hostname() + ' (', '<HOSTNAME> (')
    .replace(new RegExp('127\\.0\\.0\\.1:' + r.paths.port + '(?!\\d)', 'g'), '127.0.0.1:<PORT>').replaceAll(r.paths.work, '<WORK>').replaceAll(r.paths.tmp, '<TMP>')
    // Date.now().toString(36) in generated node/card/page ids.
    .replace(/(?<![0-9a-z])[0-9a-z]{8}(?![0-9a-z])/g, (t) => { const n = parseInt(t, 36); return n >= lo && n <= hi ? '<ts36>' : t; })
    .replace(/\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z/g, '<iso>')
    // Epoch-ms expiries the mock sets relative to the current hour; fixed past stamps (T0) are kept.
    .replace(/(?<!\d)1\d{12}(?!\d)/g, (t) => (+t >= STARTED - 3 * 86_400_000 && +t <= Date.now() + 31 * 86_400_000 ? '<ms>' : t))
    // The styled login spinner redraws every 100ms: keep none of its frames.
    .replace(/\r\x1b\[2K[^\r\n]*waiting for approval[^\r\n]*/g, '');
}

const visible = (s) => s.replace(/[\x00-\x08\x0b-\x1f\x7f]/g, (c) => '\\x' + c.charCodeAt(0).toString(16).padStart(2, '0'));
const block = (s) => (s === '' ? '' : visible(s) + (s.endsWith('\n') ? '' : '\n\\ no newline at end\n'));

// The normalised result, as stored in a snapshot: texts as arrays of lines so snapshot diffs stay readable.
function result(sc, r) {
  const n = (s) => normalize(s, r);
  const reqs = r.requests.map((x) => {
    const lines = [x.method + ' ' + x.path + (x.query ? '?' + [...new URLSearchParams(x.query)].map(([k, v]) => k + '=' + v).join('&') : '')];
    for (const [k, v] of Object.entries(x.headers)) lines.push('  ' + k + ': ' + v);
    if (x.body !== undefined) lines.push('  body' + (x.multipart ? '(multipart)' : '') + ': ' + stable(x.body));
    for (const f of x.frames ?? []) lines.push('  > ' + stable(f));
    return n(lines.join('\n'));
  });
  if (sc.unordered) reqs.sort();
  const split = (s) => n(s).split('\n');
  return { exit: r.exit, stdout: split(r.stdout), stderr: split(r.stderr), requests: reqs.map((s) => s.split('\n')), files: r.files.map((f) => ({ path: f.path, mode: f.mode, text: split(f.text) })) };
}

function render(o) {
  const join = (l) => block(l.join('\n'));
  const files = o.files.map((f) => f.path + ' (' + f.mode + ')\n' + join(f.text));
  return ['exit: ' + o.exit, '--- stdout', join(o.stdout), '--- stderr', join(o.stderr), '--- requests', ...o.requests.map((l) => visible(l.join('\n'))), '--- files', ...files].join('\n');
}

const snapPath = (sc) => path.join(SNAPS, sc.name + '.json');

async function runScenario(sc) {
  const mock = await startMock();
  try {
    const docs = [];
    for (const side of sides) {
      if (!side.cmd) { docs.push(fs.existsSync(snapPath(sc)) ? render(JSON.parse(fs.readFileSync(snapPath(sc), 'utf8'))) : '(no snapshot)\n'); continue; }
      mock.reset(sc.mock);
      const o = result(sc, await runOne(side, sc, mock));
      if (mode === 'write') fs.writeFileSync(snapPath(sc), JSON.stringify(o, undefined, 2) + '\n');
      docs.push(render(o));
    }
    return docs;
  } finally {
    await mock.close();
  }
}

function udiff(a, b) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pokki-parity-diff-'));
  fs.writeFileSync(path.join(dir, 'a'), a);
  fs.writeFileSync(path.join(dir, 'b'), b);
  const r = spawnSync('diff', ['-u', '--label', sides[0].name, '--label', sides[1].name, path.join(dir, 'a'), path.join(dir, 'b')], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return r.stdout;
}

let failed = 0;
let next = 0;
const results = new Array(picked.length);
let printed = 0;
const flush = () => {
  while (printed < picked.length && results[printed]) {
    const { sc, docs, error } = results[printed++];
    if (error) { failed++; console.log('FAIL ' + sc.name + '  (harness error: ' + error + ')'); continue; }
    if (mode === 'write') { console.log('WROTE ' + sc.name); if (print) console.log(docs[0].replace(/^/gm, '    | ')); continue; }
    const ok = docs[0] === docs[1];
    if (!ok) failed++;
    console.log((ok ? 'PASS ' : 'FAIL ') + sc.name);
    if (!ok) console.log(udiff(docs[0], docs[1]).replace(/^/gm, '    '));
    if (print) console.log(docs[0].replace(/^/gm, '    | '));
  }
};
if (mode === 'write') {
  fs.mkdirSync(SNAPS, { recursive: true });
  // A full run drops snapshots of scenarios that no longer exist.
  if (!only) for (const f of fs.readdirSync(SNAPS)) if (!scenarios.some((s) => s.name + '.json' === f)) fs.rmSync(path.join(SNAPS, f));
}
await Promise.all(Array.from({ length: jobs }, async () => {
  while (next < picked.length) {
    const i = next++;
    const sc = picked[i];
    try { results[i] = { sc, docs: await runScenario(sc) }; } catch (e) { results[i] = { sc, error: e.stack || String(e) }; }
    flush();
  }
}));
const secs = ((Date.now() - STARTED) / 1000).toFixed(1) + 's';
if (mode === 'write') console.log((picked.length - failed) + '/' + picked.length + ' snapshots written from ' + sides[0].name + ' (' + secs + ')');
else console.log((picked.length - failed) + '/' + picked.length + ' scenarios match (' + sides[0].name + ' vs ' + sides[1].name + ', ' + secs + ')');
process.exit(failed ? 1 : 0);

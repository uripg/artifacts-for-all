#!/usr/bin/env node
// Reading a canvas of 1,000 children: ten typical agent questions, tokens per question
// (~ (command + output bytes) / 4), against the estimates of the reading-at-scale note.
// Local dev only: 5 real child docs, 995 synthetic ones written straight into the local D1
// (bypassing plan caps), all linked from one real canvas.
// Usage: POKKI_URL=http://localhost:5199 POKKI_TOKEN=... node scripts/bench-scale.mjs [outDir]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(root, 'packages/cli/dist/cli.js');
const outDir = process.argv[2] || join(root, 'tickets/evidence/T-030');
const work = mkdtempSync(join(tmpdir(), 'pokki-scale-'));
const CHILDREN = 1000;
const REAL = 5;

const pokki = (args) => {
  try {
    return execFileSync('node', [cli, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  } catch (err) {
    return `${err.stdout || ''}${err.stderr || ''}`;
  }
};
const d1 = (sqlFile) =>
  execFileSync('npx', ['wrangler', 'd1', 'execute', 'pokki-me-db', '--local', '--file', sqlFile], {
    cwd: join(root, 'apps/web'),
    stdio: ['ignore', 'pipe', 'pipe'],
  });
const d1json = (sql) =>
  JSON.parse(
    execFileSync('npx', ['wrangler', 'd1', 'execute', 'pokki-me-db', '--local', '--json', '--command', sql], {
      cwd: join(root, 'apps/web'),
      encoding: 'utf8',
    }),
  )[0].results;
const tokens = (args, out) => Math.ceil((Buffer.byteLength(`pokki ${args.join(' ')}`) + Buffer.byteLength(out)) / 4);
const q = (s) => `'${String(s).replaceAll("'", "''")}'`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Deterministic words so runs compare.
let seed = 42;
const rand = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const VOCAB = 'roadmap pricing launch checklist retro hiring budget onboarding metrics churn api latency design review migration rollout copy support refund partner'.split(' ');
const words = (n) => Array.from({ length: n }, () => VOCAB[Math.floor(rand() * VOCAB.length)]).join(' ');
const TYPES = ['doc', 'doc', 'doc', 'doc', 'doc', 'sheet', 'sheet', 'board', 'board', 'form'];

// Synthetic rows carry edit_secret 'bench'; clear any left by an earlier run (they count toward plan caps).
const cleanup = () => {
  const f = join(work, 'cleanup.sql');
  writeFileSync(
    f,
    [
      "DELETE FROM search_nodes WHERE pokki_id IN (SELECT id FROM pokkis WHERE edit_secret = 'bench');",
      "DELETE FROM pokki_events WHERE pokki_id IN (SELECT id FROM pokkis WHERE edit_secret = 'bench');",
      "DELETE FROM pokki_edges WHERE child_id IN (SELECT id FROM pokkis WHERE edit_secret = 'bench');",
      "DELETE FROM pokkis WHERE edit_secret = 'bench';",
    ].join('\n'),
  );
  d1(f);
};
cleanup();

// 1. Real pieces: the canvas and five child docs.
const created = (out) => JSON.parse(out).id;
const realDocs = [];
for (let i = 0; i < REAL; i++) {
  const f = join(work, `doc${i}.md`);
  const body =
    i === 2
      ? '# Vendor contracts\n\n## Renewal terms\n\nThe quokka vendor renews on March 3 at 4% higher.\n\n## Owners\n\nAna owns renewals.\n'
      : `# Notes ${i}\n\n${words(60)}.\n\n## Details\n\n${words(120)}.\n`;
  writeFileSync(f, body);
  realDocs.push(created(pokki(['create', 'doc', '--title', `Real doc ${i}`, '--file', f, '--summary', `Real notes number ${i}`, '--json'])));
}
const canvas = created(pokki(['create', 'canvas', '--title', 'Scale bench: 1,000 children', '--json']));
const owner = d1json(`SELECT owner_id FROM pokkis WHERE id = ${q(canvas)}`)[0].owner_id;

// 2. Synthetic children straight into D1: card fields, search rows and feed events.
const kids = [];
const sql = [];
const now = Date.now();
for (let i = 0; i < CHILDREN - REAL; i++) {
  const id = crypto.randomUUID();
  const type = TYPES[i % TYPES.length];
  const title = `${type === 'doc' ? 'Spec' : type === 'sheet' ? 'Sheet' : type === 'board' ? 'Board' : 'Form'} ${i}: ${words(3)}`;
  const gated = i % 20 === 7 ? 1 : 0;
  const open = i % 10 === 3 ? 1 + (i % 3) : 0;
  const summary = i % 4 === 0 ? `Covers ${words(8)}` : null;
  kids.push({ id, type, title });
  sql.push(
    `INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in, version, open_comments, summary, summary_version, derived_summary) VALUES (${q(id)}, ${q(owner)}, ${q(type)}, ${q(title)}, 'bench', ${now}, ${now}, ${gated}, ${1 + (i % 7)}, ${open}, ${summary ? q(summary) : 'NULL'}, ${summary ? 1 : 'NULL'}, ${q(`${title}: ${words(10)}.`)});`,
    `INSERT INTO search_nodes (pokki_id, address, title, body, version) VALUES (${q(id)}, '', ${q(title)}, ${q(words(40) + (i % 50 === 9 ? ' invoice disputes' : ''))}, 1);`,
    `INSERT INTO search_nodes (pokki_id, address, title, body, version) VALUES (${q(id)}, 'heading-details', ${q(title)}, ${q(words(150))}, 1);`,
    `INSERT INTO pokki_events (pokki_id, node, version, author, kind, at) VALUES (${q(id)}, '', 1, 'seed', 'create', ${now - 86_400_000});`,
  );
}
const seedFile = join(work, 'seed.sql');
writeFileSync(seedFile, sql.join('\n'));
d1(seedFile);

// 3. The canvas links all 1,000 (its own save writes the edges).
const all = [...realDocs.map((id, i) => ({ id, type: 'doc', title: `Real doc ${i}` })), ...kids];
const nodes = all.map((k, i) => ({
  id: `art-${k.id.slice(0, 8)}`,
  kind: 'artifact',
  artifactId: k.id,
  artifactType: k.type,
  title: k.title,
  x: (i % 40) * 300,
  y: Math.floor(i / 40) * 200,
  width: 280,
  height: 180,
}));
const canvasFile = join(work, 'canvas.json');
writeFileSync(canvasFile, JSON.stringify({ pages: [], nodes, edges: [] }));
pokki(['push', canvas, '--file', canvasFile, '--summary', 'Bench tree of 1,000 pokkis']);
await sleep(2000);
const edges = d1json(`SELECT COUNT(*) AS n FROM pokki_edges WHERE parent_id = ${q(canvas)}`)[0].n;

// 4. The questions.
const results = [];
const ask = (question, estimate, steps) => {
  let total = 0;
  const outs = [];
  for (const args of steps) {
    const out = pokki(args);
    total += tokens(args, out);
    outs.push(`$ pokki ${args.join(' ')}\n${out}`);
  }
  results.push({ question, estimate, tokens: total, commands: steps.map((a) => `pokki ${a.join(' ')}`) });
  return outs.join('\n');
};
const logs = [];
logs.push(ask("What is this canvas?", '~25 (card)', [['get', canvas, '--card']]));
logs.push(ask("What's in here? (first page)", '1,500–2,500 (one outline page)', [['get', canvas, '--outline']]));
logs.push(ask('Which sheets are there?', '1,500–2,500', [['get', canvas, '--outline', '--filter', 'type=sheet']]));
logs.push(ask("What's unfinished (open comments)?", '1,500–2,500', [['get', canvas, '--outline', '--filter', 'status=open']]));
logs.push(ask('Where are invoice disputes mentioned?', '1,500–4,000 (search + reads)', [['search', canvas, 'invoice disputes']]));
logs.push(
  ask('When does the quokka vendor renew?', '1,500–4,000 (search + reads)', [
    ['search', canvas, 'quokka renews'],
    ['get', realDocs[2], '--path', 'heading-renewal-terms'],
  ]),
);
logs.push(
  ask('Overview, then dig into three docs', '3,000–8,000 (outline page + search + 3 reads)', [
    ['get', canvas, '--outline'],
    ['search', canvas, 'roadmap launch'],
    ['get', realDocs[0]],
    ['get', realDocs[1]],
    ['get', realDocs[3]],
  ]),
);
const before = pokki(['changes', canvas, '--limit', '1']);
const cursor = before.match(/--since (\d+)/)?.[1] ?? '0';
for (const id of [realDocs[0], realDocs[1], realDocs[4]]) {
  const f = join(work, `edit-${id}.md`);
  writeFileSync(f, `# Edited\n\n${words(30)}.\n`);
  pokki(['push', id, '--file', f]);
}
await sleep(1500);
logs.push(ask('What changed since my last visit?', '200–2,000 (change feed)', [['changes', canvas, '--since', cursor]]));
logs.push(ask('Second outline page', '1,500–2,500', [['get', canvas, '--outline', '--page', '2']]));
logs.push(
  ask('Read the whole canvas (bounded)', '≤ 4,000 (default budget)', [['get', canvas]]),
);
const everything = pokki(['get', canvas, '--budget', '1000000']);
const fullCanvas = tokens(['get', canvas], everything);

mkdirSync(outDir, { recursive: true });
const rows = results.map((r, i) => `| ${i + 1} | ${r.question} | ${r.tokens.toLocaleString('en-US')} | ${r.estimate} | \`${r.commands.join('\` + \`')}\` |`);
const md = [
  `# T-030 scale benchmark (${new Date().toISOString().slice(0, 10)})`,
  '',
  `Tree: 1 canvas, ${all.length} children (${REAL} real docs, ${CHILDREN - REAL} synthetic rows in local D1), ${edges} edges synced. Tokens ~ (command + output bytes) / 4.`,
  '',
  '| # | Question | Tokens | Scale note estimate | Commands |',
  '|---|---|---|---|---|',
  ...rows,
  '',
  `For contrast: the whole canvas view with no budget is ${fullCanvas.toLocaleString('en-US')} tokens (only its 1,000 child links, no child content); reading every child too would be ~1,000,000 (note's estimate).`,
  '',
].join('\n');
writeFileSync(join(outDir, 'results.md'), md);
writeFileSync(join(outDir, 'results.json'), JSON.stringify({ canvas, edges, results, fullCanvas }, null, 2));
writeFileSync(join(outDir, 'transcript.txt'), logs.join('\n\n'));
cleanup();
for (const id of [canvas, ...realDocs]) pokki(['delete', id]);
rmSync(work, { recursive: true, force: true });
console.log(md);

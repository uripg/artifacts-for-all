#!/usr/bin/env node
// Token cost of five common agent tasks, before (pretty JSON, full reads, whole pushes) and after
// (one-line answers, agent view, small edits). Tokens ~ (command + output bytes) / 4.
// Usage: POKKI_URL=... POKKI_TOKEN=... node scripts/bench-tokens.mjs [outDir]
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const cli = join(root, 'packages/cli/dist/cli.js');
const outDir = process.argv[2] || join(root, 'tickets/evidence/T-014');
const work = mkdtempSync(join(tmpdir(), 'pokki-bench-'));
const RUNS = 5;

async function seedComment(id) {
  const res = await fetch(`${process.env.POKKI_URL}/api/v1/artifacts/${id}/comments`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${process.env.POKKI_TOKEN}` },
    body: JSON.stringify({ body: 'Is step 3 dated?', author: 'Reviewer' }),
  });
  if (!res.ok) throw new Error(`seeding a comment failed: ${res.status} ${await res.text()}`);
}

function pokki(args, { input } = {}) {
  let out;
  try {
    out = execFileSync('node', [cli, ...args], { encoding: 'utf8', input, stdio: ['pipe', 'pipe', 'pipe'] });
  } catch (err) {
    out = `${err.stdout || ''}${err.stderr || ''}`; // conflicts exit 1; their text is still what the agent reads
  }
  return out;
}
const tokens = (args, out) => Math.ceil((Buffer.byteLength(`pokki ${args.join(' ')}`) + Buffer.byteLength(out)) / 4);
const run = (args) => {
  const out = pokki(args);
  return { out, tokens: tokens(args, out) };
};
const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];

const markdown = [
  '# Launch plan',
  '',
  ...Array.from({ length: 40 }, (_, i) => `- Step ${i + 1}: confirm the owner, the date and the risk for item ${i + 1}.`),
  '',
  'Status: draft',
].join('\n');
const mdPath = join(work, 'doc.md');
writeFileSync(mdPath, markdown);

function create(pretty) {
  const args = ['create', 'doc', '--title', 'Bench', '--file', mdPath, ...(pretty ? ['--json', '--pretty'] : [])];
  const r = run(args);
  const id = r.out.match(/[0-9a-f]{8}-[0-9a-f-]{27}/)[0];
  return { ...r, id };
}
const version = (id) => JSON.parse(pokki(['get', id, '--json'])).version;

const results = { before: {}, after: {} };
for (const mode of ['before', 'after']) {
  const pretty = mode === 'before';
  const fmt = pretty ? ['--json', '--pretty'] : [];
  const t = (results[mode] = { create: [], read: [], edit: [], conflict: [], reply: [] });
  for (let i = 0; i < RUNS; i++) {
    const c = create(pretty);
    t.create.push(c.tokens);
    const id = c.id;

    // read: the raw JSON vs the agent view
    t.read.push(run(['get', id, ...(pretty ? ['--json', '--pretty'] : [])]).tokens);

    // one-word edit: whole-file push vs a find/replace on the current base
    if (pretty) {
      writeFileSync(mdPath, markdown.replace('draft', 'ready'));
      t.edit.push(run(['push', id, '--file', mdPath, ...fmt]).tokens + Math.ceil(Buffer.byteLength(markdown) / 4));
      writeFileSync(mdPath, markdown);
    } else {
      t.edit.push(run(['patch', id, '--find', 'draft', '--replace', 'ready', '--base', String(version(id))]).tokens);
    }

    // conflict: a stale write. Before: no guard, the agent re-reads everything to notice.
    if (pretty) {
      t.conflict.push(run(['push', id, '--file', mdPath, ...fmt]).tokens + run(['get', id, '--json', '--pretty']).tokens);
    } else {
      const v = version(id);
      pokki(['patch', id, '--find', 'Step 1:', '--replace', 'Step one:']);
      t.conflict.push(run(['patch', id, '--find', 'ready', '--replace', 'done', '--base', String(v)]).tokens);
    }

    // comment reply: list open comments, reply to one
    await seedComment(id);
    const list = run(['comments', id, '--unresolved', ...fmt]);
    const cid = list.out.match(/"id":\s*"([^"]+)"/)?.[1] || list.out.match(/^(\S+)/)?.[1];
    t.reply.push(list.tokens + run(['reply', id, cid, '--body', 'Yes, 12 Dec.', '--resolve', ...fmt]).tokens);
  }
}

const rows = Object.keys(results.after).map((k) => {
  const b = median(results.before[k]);
  const a = median(results.after[k]);
  return { task: k, before: b, after: a, saved: `${Math.round((1 - a / b) * 100)}%` };
});
const editRoundTrip = median(results.after.edit);
const table = [
  '| task | before (tokens) | after (tokens) | saved |',
  '| --- | ---: | ---: | ---: |',
  ...rows.map((r) => `| ${r.task} | ${r.before} | ${r.after} | ${r.saved} |`),
].join('\n');
const report = `# Token cost of five agent tasks

Median of ${RUNS} runs each, tokens ~ (command + output bytes) / 4, measured ${new Date().toISOString().slice(0, 10)} against a local dev server.
Before: pretty JSON answers, full JSON reads, whole-document pushes, no stale-write guard. After: one-line answers, agent view, \`patch --base\`.

${table}

The read task uses a doc, which is mostly its own Markdown either way; structured types (boards, sheets, slides) shrink by 40% or more (agentView tests).

Median edit round trip: **${editRoundTrip} tokens** (target under 100: ${editRoundTrip < 100 ? 'met' : 'NOT met'}).
`;
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'results.md'), report);
writeFileSync(join(outDir, 'results.json'), JSON.stringify({ runs: RUNS, results, rows, editRoundTrip }, null, 2));
rmSync(work, { recursive: true, force: true });
console.log(report);
process.exit(editRoundTrip < 100 ? 0 : 1);

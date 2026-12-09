import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
vi.mock('../lib/auth.js', () => ({
  resolveAuthUser: async (req: Request) =>
    req.headers.get('x-test-user') === 'owner'
      ? { user: { id: 'u1', name: 'Uri', email: 'u1@x.dev', plan: 'pro' }, authMethod: 'session' }
      : null,
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS, makeDO, WRITE_TOKEN } = await import('./doHarness.js');

const MIGRATIONS = ALL_MIGRATIONS;
const seedOwner = (d1: ReturnType<typeof fakeD1>) =>
  d1.db.exec("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('u1', 'Uri', 'u1@x.dev', 1, 1, 1)");
const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ROOT = uid(0);

function tree(children: number) {
  const d1 = fakeD1(MIGRATIONS);
  seedOwner(d1);
  const pokki = d1.db.prepare(
    `INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in, version, open_comments)
     VALUES (?, 'u1', ?, ?, 's', 1, 1, ?, ?, ?)`,
  );
  const edge = d1.db.prepare('INSERT INTO pokki_edges (parent_id, child_id, created_at) VALUES (?, ?, ?)');
  pokki.run(ROOT, 'canvas', 'Launch board', 0, 7, 0);
  for (let i = 1; i <= children; i++) {
    pokki.run(uid(i), i % 3 ? 'doc' : 'sheet', `Child number ${i}`, i === 2 ? 1 : 0, 2, i === 5 ? 3 : 0);
    edge.run(ROOT, uid(i), i);
  }
  // A nested canvas with a grandchild and a cycle back to the root.
  d1.db.prepare("UPDATE pokkis SET type = 'canvas' WHERE id = ?").run(uid(1));
  pokki.run(uid(9001), 'doc', 'Grandchild', 0, 1, 0);
  edge.run(uid(1), uid(9001), 1);
  edge.run(uid(1), ROOT, 2);
  return { DB: d1, ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: async () => Response.json({}) }) } };
}

const get = async (env: object, query: string, user?: string) => {
  const res = await apiRouter.request(`/artifacts/${ROOT}?${query}`, { headers: user ? { 'x-test-user': user } : {} }, env);
  return { status: res.status, text: await res.text() };
};

describe('card and outline', () => {
  it('prints one card line', async () => {
    const { text } = await get(tree(3), 'format=card');
    expect(text).toBe(`${ROOT} [canvas] Launch board · v7 · 2 children\n`);
  });

  it('pages 50 lines with a next command, hiding sign-in-only children from those who cannot open them', async () => {
    const env = tree(150);
    const anon = await get(env, 'format=outline');
    const lines = anon.text.trim().split('\n');
    expect(lines[0]).toContain('outline ' + ROOT);
    expect(lines[0]).toContain('page 1/3');
    expect(lines.filter((l) => l.startsWith('- '))).toHaveLength(50);
    expect(lines.at(-1)).toBe(`… 99 more. Next: pokki get ${ROOT} --outline --page 2`);
    expect(anon.text).not.toContain(uid(2));
    expect(anon.text).toContain(`- ${uid(5)} [doc] Child number 5 · v2 · 3 open`);
    expect((await get(env, 'format=outline', 'owner')).text).toContain(uid(2));
    const page3 = await get(env, 'format=outline&page=3');
    expect(page3.text.trim().split('\n').filter((l) => l.startsWith('- '))).toHaveLength(49);
  });

  it('follows depth without looping on a cycle, and filters', async () => {
    const env = tree(4);
    const deep = await get(env, 'format=outline&depth=3', 'owner');
    // Child 1 has two children: the grandchild and (a cycle) the root, which is not listed again.
    expect(deep.text).toContain(`- ${uid(1)} [canvas] Child number 1 · v2 · 2 children`);
    expect(deep.text).toContain(`  - ${uid(9001)} [doc] Grandchild · v1`);
    expect(deep.text.split(ROOT)).toHaveLength(2); // the root appears only in the header
    expect((await get(env, 'format=outline&filter=type%3Dsheet')).text.match(/^- /gm)).toHaveLength(1);
    expect((await get(env, 'format=outline&filter=status%3Dopen')).text).toContain('(nothing matches the filter)');
  });

  it('outlines page 1 of a 1,000-child canvas in under ~2,500 tokens', async () => {
    const { text } = await get(tree(1000), 'format=outline');
    expect(Math.ceil(text.length / 4)).toBeLessThan(2500);
  });

  it('floors fractional pages, says when a page is past the end, and hides expired children', async () => {
    const env = tree(60);
    const db = (env.DB as ReturnType<typeof fakeD1>).db;
    expect((await get(env, 'format=outline&page=1.5')).text).toContain('page 1/2');
    expect((await get(env, 'format=outline&page=9')).text).toContain('(page 9 is past the last page, 2)');
    db.prepare('UPDATE pokkis SET expires_at = 5 WHERE id = ?').run(uid(3));
    expect((await get(env, 'format=outline&page=1')).text).not.toContain(uid(3));
  });

  it('refuses a sign-in-only root without access', async () => {
    const env = tree(2);
    (env.DB as ReturnType<typeof fakeD1>).db.prepare('UPDATE pokkis SET require_sign_in = 1 WHERE id = ?').run(ROOT);
    expect((await get(env, 'format=outline')).status).toBe(401);
  });
});

describe('summaries on cards', () => {
  it('shows written, stale and derived summaries', async () => {
    const env = tree(3);
    const db = (env.DB as ReturnType<typeof fakeD1>).db;
    db.prepare("UPDATE pokkis SET summary = 'Q3 plan', summary_version = 7 WHERE id = ?").run(ROOT);
    db.prepare("UPDATE pokkis SET summary = 'Old words', summary_version = 1, version = 9 WHERE id = ?").run(uid(3));
    db.prepare("UPDATE pokkis SET derived_summary = 'Intro: Hello.' WHERE id = ?").run(uid(1));
    expect((await get(env, 'format=card')).text).toBe(`${ROOT} [canvas] Launch board · v7 · 2 children · — Q3 plan\n`);
    const out = (await get(env, 'format=outline')).text;
    expect(out).toContain('Child number 3 · v9 · — summary from v1: Old words');
    expect(out).toContain('Child number 1 · v2 · 2 children · — Intro: Hello.');
    db.prepare("UPDATE pokkis SET derived_summary = ? WHERE id = ?").run(`Child number 2: ${'word '.repeat(30)}`, uid(2));
    const line = (await get(env, 'format=outline', 'owner')).text.split('\n').find((l) => l.includes(uid(2)))!;
    expect(line).toMatch(/· — word word .{40,}…$/);
    expect(line.split('— ')[1]!.length).toBe(60);
  });
});

describe('card stats mirror', () => {
  it('keeps title, version and open comments current in D1', async () => {
    const d1 = fakeD1(MIGRATIONS);
    seedOwner(d1);
    const id = uid(77);
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at) VALUES (?, 'u1', 'doc', 'Old', 's', 1, 1)").run(id);
    const d = await makeDO('doc', { markdown: 'x' }, { DB: d1 }, id);
    await d.write('/update', { title: 'New title', data: { markdown: 'y' } }, 'PATCH');
    await d.call('/comments', 'POST', { body: 'Fix this' }, { 'X-Write-Token': WRITE_TOKEN });
    await d.settle();
    expect(d1.db.prepare('SELECT title, version, open_comments, derived_summary FROM pokkis WHERE id = ?').get(id)).toEqual({ title: 'New title', version: 2, open_comments: 1, derived_summary: 'y' });
    // A summary alone is not a new version and is recorded against the current one.
    const res = await d.write('/update', { summary: 'What it is' }, 'PATCH');
    expect(((await res.json()) as { version: number; summary: string })).toMatchObject({ version: 2, summary: 'What it is' });
    await d.settle();
    expect(d1.db.prepare('SELECT summary, summary_version FROM pokkis WHERE id = ?').get(id)).toEqual({ summary: 'What it is', summary_version: 2 });
  });
});

describe('doc outline', () => {
  it('lists headings with addresses instead of children', async () => {
    const d1 = fakeD1(MIGRATIONS);
    seedOwner(d1);
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in, version, open_comments) VALUES (?, 'u1', 'doc', 'Spec', 's', 1, 1, 0, 4, 0)").run(ROOT);
    const markdown = '# Spec\n\n## Goals\n\nA\n\n## Risks\n\nB';
    const env = { DB: d1, ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: async () => Response.json({ type: 'doc', title: 'Spec', version: 4, data: { markdown } }) }) } };
    const { text } = await get(env, 'format=outline');
    const lines = text.trim().split('\n');
    expect(lines[0]).toContain(`outline ${ROOT} [doc] Spec`);
    expect(lines[0]).toContain('3 sections · page 1/1');
    expect(lines[2]).toMatch(/^  - Goals \{#heading-goals\} · ~\d+ tok$/);
    expect((await get(env, 'format=outline&filter=risk')).text).toContain('1 section');
  });
});

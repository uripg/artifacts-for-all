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

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ROOT = uid(0);
const CHILD = uid(1);
const GATED = uid(2);

const board = (title: string) => ({ columns: [{ id: 'todo', title: 'To do' }], cards: [{ id: 'c1', columnId: 'todo', title }] });

async function tree() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  const db = d1.db;
  db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('u1', 'Uri', 'u1@x.dev', 1, 1, 1)").run();
  const pokki = db.prepare(
    "INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in) VALUES (?, 'u1', ?, ?, 's', 1, 1, ?)",
  );
  pokki.run(ROOT, 'canvas', 'Launch', 0);
  pokki.run(CHILD, 'board', 'Tasks', 0);
  pokki.run(GATED, 'board', 'Secret tasks', 1);
  const edge = db.prepare('INSERT INTO pokki_edges (parent_id, child_id, created_at) VALUES (?, ?, 1)');
  edge.run(ROOT, CHILD);
  edge.run(ROOT, GATED);
  const env = { DB: d1 };
  const child = await makeDO('board', board('Fix login'), env, CHILD, { ownerId: 'u1' });
  const gated = await makeDO('board', board('Hidden'), env, GATED, { ownerId: 'u1' });
  await child.settle();
  await gated.settle();
  return { env, d1, child, gated };
}

const changes = async (env: object, query: string, user?: string) => {
  const res = await apiRouter.request(`/changes?root=${ROOT}&${query}`, { headers: user ? { 'x-test-user': user } : {} }, env);
  return { status: res.status, text: await res.text() };
};

describe('change feed', () => {
  it('lists saves and comments anywhere under a canvas, with a cursor to continue from', async () => {
    const { env, child, gated } = await tree();
    const first = await changes(env, '', 'owner');
    expect(first.text).toContain(`${CHILD} [board] Test · v1 create by "creator"\n`);
    expect(first.text).toContain(`${GATED} [board] Test · v1 create by "creator"\n`);
    const cursor = Number(first.text.match(/--since (\d+)/)![1]);

    await child.write('/update', { data: board('Fix the signup crash'), author: 'claude' }, 'PATCH');
    await child.call('/comments', 'POST', { body: 'Done?', anchor: { kind: 'card', cardId: 'c1' } }, { 'X-Write-Token': WRITE_TOKEN });
    await gated.write('/update', { data: board('Still hidden'), author: 'claude' }, 'PATCH');
    await child.settle();
    await gated.settle();

    const next = await changes(env, `since=${cursor}`);
    const lines = next.text.trim().split('\n');
    expect(lines[0]).toMatch(new RegExp(`^#\\d+ \\S+ ${CHILD}#card-c1 \\[board\\] Test · v2 edit by "claude"$`));
    expect(lines[1]).toContain(`${CHILD}`);
    expect(lines[1]).toContain(' comment by ');
    // Anonymous callers never see the sign-in-only child; the owner does.
    expect(next.text).not.toContain(GATED);
    expect((await changes(env, `since=${cursor}`, 'owner')).text).toContain(`${GATED}#card-c1 [board] Test · v2 edit`);
    expect(lines.at(-1)).toMatch(/^next: pokki changes \S+ --since \d+$/);
  });

  it('never lists changes from behind a sign-in-only canvas', async () => {
    const { env, d1 } = await tree();
    const LOCKED = uid(3);
    const BEHIND = uid(4);
    const pokki = d1.db.prepare(
      "INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in) VALUES (?, 'u1', ?, ?, 's', 1, 1, ?)",
    );
    pokki.run(LOCKED, 'canvas', 'Locked', 1);
    pokki.run(BEHIND, 'doc', 'Behind', 0);
    d1.db.prepare('INSERT INTO pokki_edges (parent_id, child_id, created_at) VALUES (?, ?, 1), (?, ?, 1)').run(ROOT, LOCKED, LOCKED, BEHIND);
    d1.db.prepare("INSERT INTO pokki_events (pokki_id, node, version, author, kind, at) VALUES (?, '', 1, 'x', 'create', 1)").run(BEHIND);
    expect((await changes(env, 'since=0')).text).not.toContain(BEHIND);
    expect((await changes(env, 'since=0', 'owner')).text).toContain(BEHIND);
  });

  it('the backfill refreshes cards and the index without writing feed events', async () => {
    const { d1, child } = await tree();
    d1.db.prepare('UPDATE pokkis SET version = 0, title = ? WHERE id = ?').run('stale', CHILD);
    d1.db.exec('DELETE FROM search_nodes');
    const before = d1.db.prepare('SELECT COUNT(*) AS n FROM pokki_events').get();
    await child.call('/edges/sync', 'POST');
    await child.settle();
    expect(d1.db.prepare('SELECT COUNT(*) AS n FROM pokki_events').get()).toEqual(before);
    expect(d1.db.prepare('SELECT version, title FROM pokkis WHERE id = ?').get(CHILD)).toEqual({ version: 1, title: 'Test' });
    expect(d1.db.prepare('SELECT COUNT(*) AS n FROM search_nodes WHERE pokki_id = ?').get(CHILD)).toEqual({ n: 3 }); // the pokki, its column and its card
  });

  it('records no edit event when nothing was saved, and validates input', async () => {
    const { env, d1 } = await tree();
    expect(d1.db.prepare('SELECT COUNT(*) AS n FROM pokki_events').get()).toEqual({ n: 2 });
    expect((await changes(env, 'since=abc')).status).toBe(400);
    const bad = await apiRouter.request('/changes?root=nope', {}, env);
    expect(bad.status).toBe(400);
  });
});

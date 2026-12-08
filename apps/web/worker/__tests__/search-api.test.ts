import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const USERS: Record<string, string> = { owner: 'u1', guest: 'u2', stranger: 'u3' };
vi.mock('../lib/auth.js', () => ({
  resolveAuthUser: async (req: Request) => {
    const id = USERS[req.headers.get('x-test-user') ?? ''];
    return id ? { user: { id, name: id, email: `${id}@x.dev`, plan: 'pro' }, authMethod: 'session' } : null;
  },
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ROOT = uid(0);
const OPEN = uid(1);
const GATED = uid(2);
const GRANTED = uid(3);
const DELETED = uid(4);
const FOREIGN = uid(5);
const GRANDCHILD = uid(6);
const GATED_CANVAS = uid(7);
const BEHIND = uid(8);
const EXPIRED = uid(9);

function seed() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  const db = d1.db;
  for (const u of ['u1', 'u2', 'u3']) {
    db.prepare('INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?, ?, ?, 1, 1, 1)').run(u, u, `${u}@x.dev`);
  }
  const pokki = db.prepare(
    `INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in, deleted_at)
     VALUES (?, ?, ?, ?, 's', 1, 1, ?, ?)`,
  );
  const node = db.prepare('INSERT INTO search_nodes (pokki_id, address, title, body, version) VALUES (?, ?, ?, ?, 1)');
  const edge = db.prepare('INSERT INTO pokki_edges (parent_id, child_id, created_at) VALUES (?, ?, 1)');
  pokki.run(ROOT, 'u1', 'canvas', 'Launch', 0, null);
  pokki.run(OPEN, 'u1', 'doc', 'Open plan', 0, null);
  pokki.run(GATED, 'u1', 'doc', 'Secret plan', 1, null);
  pokki.run(GRANTED, 'u1', 'doc', 'Shared plan', 1, null);
  pokki.run(DELETED, 'u1', 'doc', 'Gone plan', 0, 5);
  pokki.run(FOREIGN, 'u3', 'doc', 'Stranger plan', 0, null);
  pokki.run(GRANDCHILD, 'u1', 'sheet', 'Deep plan', 0, null);
  pokki.run(GATED_CANVAS, 'u1', 'canvas', 'Locked canvas', 1, null);
  pokki.run(BEHIND, 'u1', 'doc', 'Behind plan', 0, null); // open, but only reachable through the locked canvas
  pokki.run(EXPIRED, 'u1', 'doc', 'Expired plan', 0, null);
  db.prepare('UPDATE pokkis SET expires_at = 5 WHERE id = ?').run(EXPIRED);
  edge.run(ROOT, GATED_CANVAS);
  edge.run(GATED_CANVAS, BEHIND);
  edge.run(ROOT, EXPIRED);
  for (const c of [OPEN, GATED, GRANTED, DELETED]) edge.run(ROOT, c);
  edge.run(OPEN, GRANDCHILD);
  edge.run(OPEN, ROOT); // a cycle
  db.prepare("INSERT INTO pokki_grants (pokki_id, email, role, created_at) VALUES (?, 'u2@x.dev', 'viewer', 1)").run(GRANTED);
  node.run(ROOT, '', 'Launch', 'zebra overview');
  node.run(OPEN, 'heading-goals', 'Open plan', 'zebra crossing goals');
  node.run(GATED, '', 'Secret plan', 'zebra secret numbers');
  node.run(GRANTED, '', 'Shared plan', 'zebra shared notes');
  node.run(DELETED, '', 'Gone plan', 'zebra gone');
  node.run(FOREIGN, '', 'Stranger plan', 'zebra stranger');
  node.run(GRANDCHILD, 'cell-B4', 'Deep plan', 'zebra deep cell');
  node.run(BEHIND, '', 'Behind plan', 'zebra behind the lock');
  node.run(EXPIRED, '', 'Expired plan', 'zebra expired');
  return { DB: d1 };
}

const search = async (env: object, query: string, user?: string) => {
  const res = await apiRouter.request(`/search?${query}`, { headers: user ? { 'x-test-user': user } : {} }, env);
  return { status: res.status, text: await res.text() };
};
const ids = (text: string) => [...text.matchAll(/^(\S{36})/gm)].map((m) => m[1]).sort();

describe('search', () => {
  it('under a root: lists what the caller could open, including grandchildren, never gated or deleted ones', async () => {
    const env = seed();
    const anon = await search(env, `q=zebra&root=${ROOT}`);
    expect(ids(anon.text)).toEqual([ROOT, OPEN, GRANDCHILD].sort());
    expect(anon.text).not.toMatch(/Secret|secret|Shared|Gone|Stranger/);
    expect(anon.text).toContain(`${GRANDCHILD}#cell-B4 [sheet] Deep plan · v1 — [zebra] deep cell`);

    expect(ids((await search(env, `q=zebra&root=${ROOT}`, 'guest')).text)).toEqual([ROOT, OPEN, GRANTED, GRANDCHILD].sort());
    expect(ids((await search(env, `q=zebra&root=${ROOT}`, 'owner')).text)).toEqual([ROOT, OPEN, GATED, GRANTED, GRANDCHILD, BEHIND].sort());
  });

  it('never reaches through a sign-in-only canvas, and skips expired pokkis', async () => {
    const env = seed();
    const anon = await search(env, `q=zebra&root=${ROOT}&limit=50`);
    expect(anon.text).not.toContain(BEHIND);
    expect(anon.text).not.toContain(EXPIRED);
    expect(anon.text).not.toMatch(/Behind|Expired/);
    expect((await search(env, `q=zebra&root=${ROOT}&limit=50`, 'guest')).text).not.toContain(BEHIND);
  });

  it('without a root: only your own and granted pokkis, never a stranger\'s open one', async () => {
    const env = seed();
    expect((await search(env, 'q=zebra')).status).toBe(401);
    expect(ids((await search(env, 'q=zebra', 'guest')).text)).toEqual([GRANTED]);
    expect(ids((await search(env, 'q=zebra', 'stranger')).text)).toEqual([FOREIGN]);
    expect(ids((await search(env, 'q=zebra&limit=50', 'owner')).text)).not.toContain(FOREIGN);
  });

  it('refuses a gated root to a caller without access, and treats query syntax as text', async () => {
    const env = seed();
    expect((await search(env, `q=zebra&root=${GATED}`)).status).toBe(401);
    expect((await search(env, `q=${encodeURIComponent('zeb" OR NEAR(')}&root=${ROOT}`)).status).toBe(200);
    expect((await search(env, 'q=%22%22', 'owner')).status).toBe(400);
    const limited = await search(env, `q=zebra&root=${ROOT}&limit=2`, 'owner');
    expect(limited.text.trim().split('\n')).toHaveLength(3);
    expect(limited.text).toContain('(first 2;');
  });
});

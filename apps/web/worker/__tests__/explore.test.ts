import { describe, expect, it, vi } from 'vitest';

const USERS: Record<string, { id: string; name: string; email: string; plan: string; guest?: boolean }> = {
  u1: { id: 'u1', name: 'Owner', email: 'owner@x.dev', plan: 'free' },
  u2: { id: 'u2', name: 'Member', email: 'mem@x.dev', plan: 'free' },
  u3: { id: 'u3', name: 'Outsider', email: 'out@x.dev', plan: 'free' },
  g1: { id: 'g1', name: 'Guest', email: 'g1@guest.pokki.invalid', plan: 'free', guest: true },
};
vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async (req: Request) => {
    const u = USERS[req.headers.get('x-test-user') ?? ''];
    return u ? { user: u, authMethod: 'session' } : null;
  },
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const P = '00000000-0000-4000-8000-000000000001';

function setup() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  for (const u of Object.values(USERS)) {
    d1.db.prepare('INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?, ?, ?, 1, 1, 1)').run(u.id, u.name, u.email);
  }
  d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at) VALUES (?, 'u1', 'doc', 'Launch plan', 'sec', 1, 1)").run(P);
  const stub = { fetch: async () => Response.json({ data: { markdown: '# Plan' } }) };
  return { d1, env: { DB: d1, ARTIFACT_DO: { idFromName: (n: string) => n, get: () => stub } } };
}

const call = async (env: object, user: string, method: string, path: string, body?: unknown) => {
  const res = await apiRouter.request(
    path,
    { method, headers: { 'x-test-user': user, 'Content-Type': 'application/json' }, body: body === undefined ? undefined : JSON.stringify(body) },
    env,
  );
  return { status: res.status, json: (await res.json().catch(() => null)) as Record<string, any> };
};
const ids = (r: { json: Record<string, any> }) => r.json.pokkis.map((p: { id: string }) => p.id);

describe('explore', () => {
  it('shows a real screenshot only for a publicly listed pokki', async () => {
    const { env } = setup();
    const r2 = new Map<string, { body: unknown; customMetadata?: Record<string, string>; uploaded: Date }>();
    const shots: string[] = [];
    const full = {
      ...env,
      APP_ORIGIN: 'https://pokki.test',
      MEDIA_BUCKET: {
        head: async (k: string) => r2.get(k) ?? null,
        get: async (k: string) => r2.get(k) ?? null,
        put: async (k: string, body: unknown, o?: { customMetadata?: Record<string, string> }) => void r2.set(k, { body, customMetadata: o?.customMetadata, uploaded: new Date() }),
        delete: async (ks: string[]) => ks.forEach((k) => r2.delete(k)),
      },
      BROWSER: { quickAction: async (_a: string, o: { url: string }) => (shots.push(o.url), new Response('jpeg')) },
    };
    const waits: Promise<unknown>[] = [];
    const ctx = { waitUntil: (p: Promise<unknown>) => void waits.push(p), passThroughOnException() {}, props: {} };
    const get = () => apiRouter.request(`/artifacts/${P}/thumb`, { headers: { 'x-test-user': 'u1' } }, full, ctx as never);
    const put = (body: unknown) =>
      apiRouter.request(`/artifacts/${P}/listing`, { method: 'PUT', headers: { 'x-test-user': 'u1', 'Content-Type': 'application/json' }, body: JSON.stringify(body) }, full, ctx as never);

    const priv = await get(); // not listed: the drawn preview, and no browser time
    expect([priv.status, priv.headers.get('Location')]).toEqual([302, `/api/v1/artifacts/${P}/preview.svg?v=1`]);
    expect(shots).toEqual([]);

    expect((await put({ listed: 'public' })).status).toBe(200);
    await Promise.all(waits);
    expect(shots).toEqual([`https://pokki.test/p/${P}?embed=1`]);
    const shown = await get();
    expect([shown.status, shown.headers.get('Content-Type'), await shown.text()]).toEqual([200, 'image/jpeg', 'jpeg']);
    await Promise.all(waits);
    expect(shots.length).toBe(1); // same version: not taken again

    expect((await put({ listed: null })).status).toBe(200);
    await Promise.all(waits);
    expect(r2.size).toBe(0);
    expect((await get()).status).toBe(302);
  });

  it('lists a pokki publicly only when its owner says so and it opens by link', async () => {
    const { env } = setup();
    expect(ids(await call(env, '', 'GET', '/explore'))).toEqual([]); // private by default
    expect((await call(env, 'u3', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' })).status).toBe(403);
    expect((await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: 'workspace' })).status).toBe(409); // not in one
    expect((await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { description: 'x'.repeat(281) })).status).toBe(400);
    expect((await call(env, 'u1', 'PUT', '/me/handle', { handle: '@Owner_1' })).json).toEqual({ handle: 'owner_1' });

    const set = await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: 'public', description: 'How we ship' });
    expect(set.json).toMatchObject({ listed: 'public', description: 'How we ship', owner: true });
    const list = await call(env, '', 'GET', '/explore'); // signed out
    expect(list.json.pokkis[0]).toMatchObject({ id: P, title: 'Launch plan', description: 'How we ship', author: 'Owner', authorHandle: 'owner_1' });
    expect(ids(await call(env, '', 'GET', '/explore?q=SHIP'))).toEqual([P]);
    expect(ids(await call(env, '', 'GET', '/explore?q=nothing'))).toEqual([]);
    expect(ids(await call(env, '', 'GET', '/explore?by=@owner_1'))).toEqual([P]);
    expect(ids(await call(env, '', 'GET', '/explore?by=someone'))).toEqual([]);

    // Requiring sign-in takes it off the public page, and it cannot be listed publicly again until that is off.
    await call(env, 'u1', 'PUT', `/artifacts/${P}/access/settings`, { requireSignIn: true });
    expect(ids(await call(env, '', 'GET', '/explore'))).toEqual([]);
    await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: null });
    expect((await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' })).status).toBe(409);
  });

  it('keeps a workspace listing inside the workspace', async () => {
    const { d1, env } = setup();
    const wid = (await call(env, 'u1', 'POST', '/workspaces', { name: 'Team' })).json.id as string;
    d1.db.prepare('UPDATE workspaces SET seats = 2 WHERE id = ?').run(wid);
    await call(env, 'u1', 'PUT', `/workspaces/${wid}/members`, { email: 'mem@x.dev', role: 'editor' });
    await call(env, 'u1', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: wid });

    // An editor lists it for the workspace and is its author; only the owner could list it publicly.
    expect((await call(env, 'u2', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' })).status).toBe(403);
    expect((await call(env, 'u2', 'PUT', `/artifacts/${P}/listing`, { listed: 'workspace' })).status).toBe(200);
    const inside = await call(env, 'u1', 'GET', `/explore?workspace=${wid}`);
    expect(inside.json.pokkis[0]).toMatchObject({ id: P, author: 'Member' });
    expect((await call(env, 'u3', 'GET', `/explore?workspace=${wid}`)).status).toBe(403);
    expect(ids(await call(env, 'u3', 'GET', '/explore'))).toEqual([]);
    expect((await call(env, 'u3', 'POST', `/artifacts/${P}/remix`)).status).toBe(401); // sign-in only: not theirs to copy
    expect((await call(env, 'u2', 'POST', `/artifacts/${P}/remix`)).status).toBe(201);
  });

  it('remixes a listed pokki into one the caller owns', async () => {
    const { d1, env } = setup();
    expect((await call(env, 'u3', 'POST', `/artifacts/${P}/remix`)).status).toBe(403); // not listed
    await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' });
    expect((await call(env, '', 'POST', `/artifacts/${P}/remix`)).status).toBe(401);
    const copy = await call(env, 'u3', 'POST', `/artifacts/${P}/remix`);
    expect(copy.status).toBe(201);
    expect(copy.json.id).not.toBe(P);
    const row = d1.db.prepare('SELECT owner_id, title, listed FROM pokkis WHERE id = ?').get(copy.json.id);
    expect(row).toMatchObject({ owner_id: 'u3', title: 'Launch plan', listed: null }); // the copy starts private
    expect(d1.db.prepare('SELECT remixed_from FROM pokkis WHERE id = ?').get(copy.json.id)).toEqual({ remixed_from: P });
    expect((await call(env, '', 'GET', '/explore')).json.pokkis[0]).toMatchObject({ id: P, remixes: 1, featured: false });
  });

  it('filters by kind, orders by remixes, and shows a profile', async () => {
    const { d1, env } = setup();
    const Q = '00000000-0000-4000-8000-000000000002';
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at) VALUES (?, 'u1', 'sheet', 'Budget', 'sec', 1, 1)").run(Q);
    await call(env, 'u1', 'PUT', '/me/handle', { handle: 'ana' });
    await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' });
    await new Promise((r) => setTimeout(r, 2));
    await call(env, 'u1', 'PUT', `/artifacts/${Q}/listing`, { listed: 'public' });
    expect(ids(await call(env, '', 'GET', '/explore'))).toEqual([Q, P]); // newest first
    expect(ids(await call(env, '', 'GET', '/explore?kind=doc'))).toEqual([P]);
    await call(env, 'u3', 'POST', `/artifacts/${P}/remix`);
    expect(ids(await call(env, '', 'GET', '/explore?sort=popular'))).toEqual([P, Q]);

    expect((await call(env, '', 'GET', '/profiles/@Ana')).json).toEqual({ handle: 'ana', name: 'Owner', image: null, listed: 2, remixes: 1 });
    expect((await call(env, '', 'GET', '/profiles/nobody')).status).toBe(404);
  });

  it('featured picks and takedowns need the admin token', async () => {
    const { env } = setup();
    const admin = (id: string, body: unknown, token?: string) =>
      apiRouter.request(`/internal/explore/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...(token ? { 'X-Admin-Token': token } : {}) }, body: JSON.stringify(body) }, { ...env, ADMIN_TOKEN: 'top' });
    expect((await admin(P, { featured: true }, 'top')).status).toBe(404); // not listed
    await call(env, 'u1', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' });
    expect((await admin(P, { featured: true })).status).toBe(404);
    expect((await admin(P, { featured: true }, 'wrong')).status).toBe(404);
    expect(ids(await call(env, '', 'GET', '/explore?featured=1'))).toEqual([]);
    expect((await admin(P, { featured: true }, 'top')).status).toBe(200);
    expect(ids(await call(env, '', 'GET', '/explore?featured=1'))).toEqual([P]);
    expect((await admin(P, { unlist: true }, 'top')).status).toBe(200);
    expect(ids(await call(env, '', 'GET', '/explore'))).toEqual([]);
  });

  it('handles are unique, well formed, and not for guests', async () => {
    const { env } = setup();
    expect((await call(env, 'u1', 'PUT', '/me/handle', { handle: 'ana' })).status).toBe(200);
    expect((await call(env, 'u2', 'PUT', '/me/handle', { handle: 'Ana' })).status).toBe(409);
    expect((await call(env, 'u1', 'PUT', '/me/handle', { handle: 'ana' })).status).toBe(200); // your own again
    for (const bad of ['ab', 'has space', 'admin', '-lead', 'x'.repeat(21)]) {
      expect((await call(env, 'u2', 'PUT', '/me/handle', { handle: bad })).status).toBe(400);
    }
    expect((await call(env, 'g1', 'PUT', '/me/handle', { handle: 'guesty' })).status).toBe(403);
    expect((await call(env, 'g1', 'PUT', `/artifacts/${P}/listing`, { listed: 'public' })).status).toBe(403);
    expect((await call(env, '', 'PUT', '/me/handle', { handle: 'nobody' })).status).toBe(401);
  });
});

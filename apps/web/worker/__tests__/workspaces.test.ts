import { describe, expect, it, vi } from 'vitest';

const USERS: Record<string, { id: string; name: string; email: string; plan: string }> = {
  u1: { id: 'u1', name: 'Owner', email: 'owner@x.dev', plan: 'free' },
  u2: { id: 'u2', name: 'Member', email: 'Mem@x.dev', plan: 'free' },
  u3: { id: 'u3', name: 'Outsider', email: 'out@x.dev', plan: 'free' },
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
const { resolveAccess } = await import('../lib/access.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const P = '00000000-0000-4000-8000-000000000001';

function setup() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  for (const u of Object.values(USERS)) {
    d1.db.prepare('INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?, ?, ?, 1, 1, 1)').run(u.id, u.name, u.email);
  }
  d1.db.prepare(
    "INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at) VALUES (?, 'u1', 'doc', 'Plan', 'sec', 1, 1)",
  ).run(P);
  const stub = { fetch: async () => Response.json({}) };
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
const roleOf = async (env: object, user: string) =>
  (await resolveAccess(env as never, new Request('http://x/', { headers: { 'x-test-user': user } }), P)).role;

describe('workspaces and membership', () => {
  it('members reach workspace pokkis by role; non-members do not', async () => {
    const { d1, env } = setup();
    const ws = await call(env, 'u1', 'POST', '/workspaces', { name: 'Team' });
    expect(ws.status).toBe(201);
    const wid = ws.json.id as string;

    // No paid seats yet: the pool holds nothing and nobody else can join.
    expect((await call(env, 'u1', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: wid })).status).toBe(402);
    expect((await call(env, 'u1', 'PUT', `/workspaces/${wid}/members`, { email: 'mem@x.dev', role: 'viewer' })).status).toBe(402);
    d1.db.prepare('UPDATE workspaces SET seats = 2 WHERE id = ?').run(wid);

    expect((await call(env, 'u2', 'PUT', `/workspaces/${wid}/members`, { email: 'out@x.dev', role: 'editor' })).status).toBe(403);
    expect((await call(env, 'u1', 'PUT', `/workspaces/${wid}/members`, { email: 'mem@x.dev', role: 'viewer' })).status).toBe(201);
    expect((await call(env, 'u3', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: wid })).status).toBe(403);
    expect((await call(env, 'u1', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: wid })).status).toBe(200);

    expect(await roleOf(env, 'u2')).toBe('viewer');
    expect(await roleOf(env, 'u3')).toBe(null);
    expect((await call(env, 'u3', 'GET', `/artifacts/${P}`)).status).toBe(401); // moved in: sign-in only
    expect((await call(env, 'u2', 'PUT', `/artifacts/${P}`, { title: 'x' })).status).toBe(403); // viewer cannot edit

    await call(env, 'u1', 'PUT', `/workspaces/${wid}/members`, { email: 'mem@x.dev', role: 'editor' });
    expect(await roleOf(env, 'u2')).toBe('editor');
    expect((await resolveAccess(env as never, new Request('http://x/', { headers: { 'x-test-user': 'u2' } }), P)).editSecret).toBe('sec');

    const list = await call(env, 'u2', 'GET', `/workspaces/${wid}/pokkis`);
    expect(list.json.pokkis.map((p: { id: string }) => p.id)).toEqual([P]);
    expect((await call(env, 'u3', 'GET', `/workspaces/${wid}/pokkis`)).status).toBe(403);
    expect((await call(env, 'u2', 'GET', '/workspaces')).json.workspaces).toEqual([{ id: wid, name: 'Team', seats: 2, role: 'editor' }]);
    expect((await call(env, 'u3', 'GET', '/workspaces')).json.workspaces).toEqual([]);

    // The owner cannot leave; a member can, and loses access.
    expect((await call(env, 'u1', 'DELETE', `/workspaces/${wid}/members?email=owner@x.dev`)).status).toBe(403);
    expect((await call(env, 'u3', 'DELETE', `/workspaces/${wid}/members?email=mem@x.dev`)).status).toBe(403);
    expect((await call(env, 'u2', 'DELETE', `/workspaces/${wid}/members?email=mem@x.dev`)).status).toBe(200);
    expect(await roleOf(env, 'u2')).toBe(null);
  });

  it('pools workspace pokkis apart from personal usage, at Pro limits per seat', async () => {
    const { d1, env } = setup();
    const wid = (await call(env, 'u1', 'POST', '/workspaces', { name: 'Team' })).json.id as string;
    d1.db.prepare('UPDATE workspaces SET seats = 2 WHERE id = ?').run(wid);
    await call(env, 'u1', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: wid });
    const { getUserUsage, getWorkspaceUsage } = await import('../lib/auth.js');
    expect((await getUserUsage(env as never, USERS.u1 as never)).activeArtifacts).toBe(0);
    const pool = await getWorkspaceUsage(env as never, wid);
    expect(pool).toMatchObject({ activeArtifacts: 1, limits: { name: 'Team', maxArtifacts: 2000 } });
    // Creating in a workspace needs editor access there.
    expect((await call(env, 'u3', 'POST', '/artifacts', { type: 'doc', title: 'x', workspaceId: wid })).status).toBe(403);
  });

  it('workspace pokkis belong to the workspace owner, so a removed member keeps nothing', async () => {
    const { d1, env } = setup();
    const wid = (await call(env, 'u1', 'POST', '/workspaces', { name: 'Team' })).json.id as string;
    d1.db.prepare('UPDATE workspaces SET seats = 2 WHERE id = ?').run(wid);
    await call(env, 'u1', 'PUT', `/workspaces/${wid}/members`, { email: 'mem@x.dev', role: 'editor' });
    // The member moves their own pokki in: it becomes the workspace owner's.
    d1.db.prepare("UPDATE pokkis SET owner_id = 'u2' WHERE id = ?").run(P);
    expect((await call(env, 'u2', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: wid })).status).toBe(200);
    expect(d1.db.prepare('SELECT owner_id FROM pokkis WHERE id = ?').get(P)).toEqual({ owner_id: 'u1' });
    expect(await roleOf(env, 'u1')).toBe('owner');
    expect(await roleOf(env, 'u2')).toBe('editor');
    await call(env, 'u1', 'DELETE', `/workspaces/${wid}/members?email=mem@x.dev`);
    expect(await roleOf(env, 'u2')).toBe(null);
    expect((await call(env, 'u2', 'PUT', `/artifacts/${P}/workspace`, { workspaceId: null })).status).toBe(401); // the gate stops them
    // A lapsed workspace's pokkis count on the owner's own plan again.
    const { getUserUsage } = await import('../lib/auth.js');
    expect((await getUserUsage(env as never, USERS.u1 as never)).activeArtifacts).toBe(0);
    d1.db.prepare('UPDATE workspaces SET seats = 0 WHERE id = ?').run(wid);
    expect((await getUserUsage(env as never, USERS.u1 as never)).activeArtifacts).toBe(1);
  });
});

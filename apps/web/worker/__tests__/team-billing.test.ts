import { afterEach, describe, expect, it, vi } from 'vitest';

const USERS: Record<string, { id: string; name: string; email: string; plan: string }> = {
  u1: { id: 'u1', name: 'Owner', email: 'owner@x.dev', plan: 'free' },
  u2: { id: 'u2', name: 'Member', email: 'mem@x.dev', plan: 'free' },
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
const { billingRouter } = await import('../routes/billing.js');
const { applyTeamSubscription } = await import('../lib/teamBilling.js');
const { applyPolarPlanUpdate } = await import('../lib/betterAuth.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const W = '00000000-0000-4000-8000-0000000000aa';
function setup(seats = 0) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  for (const u of Object.values(USERS)) {
    d1.db.prepare('INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?, ?, ?, 1, 1, 1)').run(u.id, u.name, u.email);
  }
  d1.db.prepare("INSERT INTO workspaces (id, name, owner_id, seats, created_at, updated_at) VALUES (?, 'Team', 'u1', ?, 1, 1)").run(W, seats);
  d1.db.prepare("INSERT INTO workspace_members (workspace_id, email, role, created_at) VALUES (?, 'owner@x.dev', 'editor', 1)").run(W);
  const env = { DB: d1, ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: async () => Response.json({}) }) } };
  return { d1, env, seats: () => (d1.db.prepare('SELECT seats FROM workspaces WHERE id = ?').get(W) as { seats: number }).seats };
}
const req = (router: { request: Function }, env: object, user: string, method: string, path: string, body?: unknown) =>
  router.request(path, { method, headers: { 'x-test-user': user, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) }, env) as Promise<Response>;

afterEach(() => vi.unstubAllGlobals());

describe('Team plan seats (Polar)', () => {
  it('webhooks set the workspace seats; personal subscriptions are left to the plan code', async () => {
    const { env, seats } = setup();
    let t = 0;
    const sub = (s: Record<string, unknown>) =>
      applyTeamSubscription(env as never, {
        customer: { external_id: 'u1' },
        metadata: { workspace_id: W },
        modified_at: new Date(Date.UTC(2026, 11, 1, 0, ++t)).toISOString(),
        ...s,
      } as never);
    expect(await sub({ id: 's1', status: 'active', seats: 5, metadata: {} })).toBe(false);
    expect(await sub({ id: 's1', status: 'active', seats: 5 })).toBe(true);
    expect(seats()).toBe(5);
    await sub({ id: 's1', status: 'active', seats: 3 });
    expect(seats()).toBe(3); // seats changed in Polar
    await sub({ id: 'other', status: 'active', seats: 50 });
    expect(seats()).toBe(3); // a second subscription cannot overwrite a paying one
    await sub({ id: 's1', status: 'active', seats: 'many' });
    expect(seats()).toBe(3); // a malformed seat count is ignored, not stored
    await sub({ id: 's1', status: 'canceled', seats: 3, ended_at: '2026-12-08' });
    expect(seats()).toBe(0);
    // A late or replayed older event cannot revive it.
    await sub({ id: 's1', status: 'active', seats: 3, modified_at: '2026-11-01T00:00:00Z' });
    expect(seats()).toBe(0);
    // Only the workspace owner's own subscription can take it over.
    await sub({ id: 'evil', status: 'active', seats: 9, customer: { external_id: 'u2' } });
    expect(seats()).toBe(0);
    await sub({ id: 's2', status: 'active', seats: 2 });
    expect(seats()).toBe(2);
  });

  it('only seated members keep access: a shrink drops the newest, a lapse drops all but the owner', async () => {
    const { d1, env } = setup(3);
    const { workspaceRole } = await import('../lib/access.js');
    d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('u3', 'Late', 'late@x.dev', 1, 1, 1)").run();
    d1.db.prepare("INSERT INTO workspace_members (workspace_id, email, role, created_at) VALUES (?, 'mem@x.dev', 'editor', 2), (?, 'late@x.dev', 'editor', 3)").run(W, W);
    const role = (u: string) => workspaceRole(env as never, W, u);
    expect([await role('u1'), await role('u2'), await role('u3')]).toEqual(['owner', 'editor', 'editor']);
    d1.db.prepare('UPDATE workspaces SET seats = 2 WHERE id = ?').run(W);
    expect([await role('u1'), await role('u2'), await role('u3')]).toEqual(['owner', 'editor', null]);
    d1.db.prepare('UPDATE workspaces SET seats = 0 WHERE id = ?').run(W);
    expect([await role('u1'), await role('u2'), await role('u3')]).toEqual(['owner', null, null]);
  });

  it('seats cap membership; the owner holds one, role changes need none', async () => {
    const { env } = setup(2);
    const put = (email: string, role: string) => req(apiRouter, env, 'u1', 'PUT', `/workspaces/${W}/members`, { email, role });
    expect((await put('mem@x.dev', 'viewer')).status).toBe(201);
    const full = await put('third@x.dev', 'viewer');
    expect(full.status).toBe(402);
    expect(((await full.json()) as { code: string }).code).toBe('SEATS_EXCEEDED');
    expect((await put('mem@x.dev', 'editor')).status).toBe(201);
  });

  it('opens a seat checkout for the Team product from the Polar catalog, naming the workspace', async () => {
    const { env } = setup();
    const calls: Array<{ url: string; body?: unknown }> = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      return Response.json({ url: 'https://sandbox.polar.sh/checkout/abc' });
    });
    const benv = { ...env, POLAR_ACCESS_TOKEN: 'x', POLAR_SERVER: 'sandbox' };
    expect((await req(billingRouter, benv, 'u2', 'POST', '/team-checkout', { workspaceId: W, seats: 3, interval: 'year' })).status).toBe(403);
    const res = await req(billingRouter, benv, 'u1', 'POST', '/team-checkout', { workspaceId: W, seats: 3, interval: 'year' });
    expect(await res.json()).toEqual({ url: 'https://sandbox.polar.sh/checkout/abc' });
    expect(calls.at(-1)).toMatchObject({
      url: 'https://sandbox-api.polar.sh/v1/checkouts/',
      body: { products: ['prod-team-y'], seats: 3, external_customer_id: 'u1', metadata: { workspace_id: W } },
    });
  });
});

describe('webhook guards', () => {
  const at = (m: number) => new Date(Date.UTC(2026, 11, 1, 0, m)).toISOString();
  const withCalls = () => {
    const s = setup();
    const calls: string[] = [];
    const env = { ...s.env, ARTIFACT_DO: { idFromName: (n: string) => n, get: (n: string) => ({ fetch: async (u: string) => (calls.push(`${n} ${u}`), Response.json({})) }) } };
    s.d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, workspace_id) VALUES ('p1', 'u1', 'doc', 't', 'sec', 1, 1, ?)").run(W);
    return { ...s, env, calls };
  };
  const user = (d1: ReturnType<typeof setup>['d1']) =>
    d1.db.prepare("SELECT plan, plan_product_id, polar_subscription_id, subscription_status FROM user WHERE id = 'u1'").get();
  const personal = (env: object, s: Record<string, unknown>, forceFree = false) =>
    applyPolarPlanUpdate(env as never, { customer: { external_id: 'u1' }, product_id: 'prod-maker-m', ...s } as never, { forceFree });

  it('personal: newer events win, an old or other subscription cannot downgrade, incomplete is not paid', async () => {
    const { d1, env } = withCalls();
    await personal(env, { id: 's1', status: 'active', modified_at: at(2) });
    expect(user(d1)).toEqual({ plan: 'maker', plan_product_id: 'prod-maker-m', polar_subscription_id: 's1', subscription_status: 'active' });
    await personal(env, { id: 's1', status: 'canceled', ended_at: at(1), modified_at: at(1) }, true);
    expect(user(d1)).toMatchObject({ plan: 'maker' }); // an older event is ignored
    await personal(env, { id: 'old', status: 'canceled', ended_at: at(3), modified_at: at(3) }, true);
    expect(user(d1)).toMatchObject({ plan: 'maker', polar_subscription_id: 's1' }); // not the current subscription
    await personal(env, { id: 's1', status: 'active', modified_at: at(4) });
    await personal(env, { id: 's1', status: 'active' });
    expect(user(d1)).toMatchObject({ plan: 'maker' }); // no timestamp: cannot be ordered, ignored
    await personal(env, { id: 's1', status: 'incomplete', modified_at: at(5) });
    expect(user(d1)).toEqual({ plan: 'free', plan_product_id: null, polar_subscription_id: null, subscription_status: 'incomplete' });
  });

  it('personal: retention is resynced only when the plan changes', async () => {
    const { d1, env, calls } = withCalls();
    d1.db.prepare('UPDATE pokkis SET workspace_id = NULL').run();
    await personal(env, { id: 's1', status: 'active', modified_at: at(1) });
    expect(calls.filter((c) => c.endsWith('/retention'))).toHaveLength(1);
    await personal(env, { id: 's1', status: 'active', modified_at: at(2) });
    expect(calls.filter((c) => c.endsWith('/retention'))).toHaveLength(1);
  });

  it('personal checkout answers 409 while a subscription is paying', async () => {
    const { d1, env } = setup();
    vi.stubGlobal('fetch', async () => Response.json({ url: 'https://sandbox.polar.sh/checkout/x' }));
    const benv = { ...env, POLAR_ACCESS_TOKEN: 'x', POLAR_SERVER: 'sandbox' };
    d1.db.prepare("UPDATE user SET polar_subscription_id = 's1', subscription_status = 'active' WHERE id = 'u1'").run();
    expect((await req(billingRouter, benv, 'u1', 'POST', '/checkout', { productId: 'prod-pro-m' })).status).toBe(409);
    d1.db.prepare("UPDATE user SET subscription_status = 'incomplete' WHERE id = 'u1'").run();
    expect((await req(billingRouter, benv, 'u1', 'POST', '/checkout', { productId: 'prod-pro-m' })).status).toBe(200);
  });

  it('team: unordered or ownerless events are ignored; fewer seats close live sockets', async () => {
    const { env, seats, calls } = withCalls();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const team = (s: Record<string, unknown>) =>
      applyTeamSubscription(env as never, { id: 's1', status: 'active', customer: { external_id: 'u1' }, metadata: { workspace_id: W }, ...s } as never);
    expect(await team({ seats: 5 })).toBe(true);
    expect(seats()).toBe(0); // no modified_at
    expect(await team({ seats: 5, modified_at: at(1), customer: {} })).toBe(true);
    expect(seats()).toBe(0); // no customer to match the owner
    await team({ seats: 5, modified_at: at(2) });
    expect(seats()).toBe(5);
    expect(calls.filter((c) => c.endsWith('/sockets/close'))).toHaveLength(0);
    await team({ seats: 2, modified_at: at(3) });
    expect(calls.filter((c) => c.endsWith('/sockets/close'))).toEqual(['p1 https://do.internal/sockets/close']);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });
});

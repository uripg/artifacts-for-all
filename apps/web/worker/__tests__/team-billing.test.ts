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
    expect(await applyTeamSubscription(env as never, { id: 's1', status: 'active', seats: 5, metadata: {} })).toBe(false);
    expect(await applyTeamSubscription(env as never, { id: 's1', status: 'active', seats: 5, metadata: { workspace_id: W } })).toBe(true);
    expect(seats()).toBe(5);
    await applyTeamSubscription(env as never, { id: 's1', status: 'active', seats: 3, metadata: { workspace_id: W } });
    expect(seats()).toBe(3); // seats changed in Polar
    await applyTeamSubscription(env as never, { id: 'other', status: 'active', seats: 50, metadata: { workspace_id: W } });
    expect(seats()).toBe(3); // a second subscription cannot overwrite a paying one
    await applyTeamSubscription(env as never, { id: 's1', status: 'canceled', seats: 3, ended_at: '2026-12-08', metadata: { workspace_id: W } });
    expect(seats()).toBe(0);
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

  it('opens a seat checkout for the Polar Team product, naming the workspace', async () => {
    const { env } = setup();
    const calls: Array<{ url: string; body?: unknown }> = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      calls.push({ url, body: init?.body ? JSON.parse(String(init.body)) : undefined });
      if (url.includes('/v1/products/')) {
        return Response.json({ items: [
          { id: 'pro-m', is_archived: false, recurring_interval: 'month', metadata: { tier: 'pro' } },
          { id: 'team-y', is_archived: false, recurring_interval: 'year', metadata: { tier: 'team' } },
        ] });
      }
      return Response.json({ url: 'https://sandbox.polar.sh/checkout/abc' });
    });
    const benv = { ...env, POLAR_ACCESS_TOKEN: 'x', POLAR_SERVER: 'sandbox' };
    expect((await req(billingRouter, benv, 'u2', 'POST', '/team-checkout', { workspaceId: W, seats: 3, interval: 'year' })).status).toBe(403);
    const res = await req(billingRouter, benv, 'u1', 'POST', '/team-checkout', { workspaceId: W, seats: 3, interval: 'year' });
    expect(await res.json()).toEqual({ url: 'https://sandbox.polar.sh/checkout/abc' });
    expect(calls.at(-1)).toMatchObject({
      url: 'https://sandbox-api.polar.sh/v1/checkouts/',
      body: { products: ['team-y'], seats: 3, external_customer_id: 'u1', metadata: { workspace_id: W } },
    });
  });
});

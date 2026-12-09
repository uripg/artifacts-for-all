import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultArtifactData } from '@afa/shared';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { authRouter } = await import('../routes/auth.js');
const { apiRouter } = await import('../routes/api.js');
const { billingRouter } = await import('../routes/billing.js');
const { createCliToken } = await import('../lib/auth.js');
const { getCatalog, refreshCatalog } = await import('../lib/catalog.js');
const { fakeD1, ALL_MIGRATIONS, TEST_PRODUCTS } = await import('./doHarness.js');

afterEach(() => vi.unstubAllGlobals());

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const GUEST_META = { unclaimed_retention_hours: 24, unclaimed_max_pokkis: '2' };

async function setup(meta: Record<string, unknown> | null = GUEST_META, extra: Record<string, unknown> = {}) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  const products = TEST_PRODUCTS.map((p) => (p.id === 'prod-free' && meta ? { ...p, metadata: { ...p.metadata, ...meta } } : p));
  vi.stubGlobal('fetch', async () => Response.json({ items: products, pagination: { total_count: products.length, max_page: 1 } }));
  const retention: Array<{ id: string; expiresAt: number | null }> = [];
  const stub = (id: string) => ({
    fetch: async (url: string, init?: RequestInit) => {
      const path = new URL(url).pathname;
      if (path === '/retention') retention.push({ id, ...(JSON.parse(String(init?.body)) as { expiresAt: number | null }) });
      if (path === '/init') return Response.json({ id, data: defaultArtifactData('doc') });
      return Response.json({ id });
    },
  });
  const env = { DB: d1, POLAR_ACCESS_TOKEN: 'polar_test', POLAR_SERVER: 'sandbox', ARTIFACT_DO: { idFromName: (n: string) => n, get: stub }, ...extra };
  await refreshCatalog(env as never);
  vi.unstubAllGlobals();
  d1.db.exec(`INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES
    ('u1', 'Free U', 'u1@x.dev', 1, 1, 1, 'free'), ('u2', 'Pro U', 'u2@x.dev', 1, 1, 1, 'pro')`);
  const tokens = { u1: (await createCliToken(env as never, 'u1', 'cli')).token, u2: (await createCliToken(env as never, 'u2', 'cli')).token };
  return { d1, env, retention, tokens };
}

const call = async (router: { request: Function }, env: object, method: string, path: string, opts: { token?: string; body?: unknown; ip?: string } = {}) => {
  const res = (await router.request(
    path,
    {
      method,
      headers: {
        'Content-Type': 'application/json',
        'CF-Connecting-IP': opts.ip ?? '203.0.113.9',
        ...(opts.token ? { Authorization: `Bearer ${opts.token}` } : {}),
      },
      body: opts.body === undefined ? undefined : JSON.stringify(opts.body),
    },
    env,
  )) as Response;
  return { status: res.status, json: (await res.json().catch(() => null)) as Record<string, any> };
};
const newGuest = async (env: object) => (await call(authRouter, env, 'POST', '/guest', { body: { label: 'agent' } })).json as { token: string; user: { id: string } };

describe('unclaimed guests', () => {
  it('creates a guest with the unclaimed limits from the Free product, falling back to Free values', async () => {
    const { env, d1 } = await setup();
    const res = await call(authRouter, env, 'POST', '/guest', { body: {} });
    expect(res.status).toBe(201);
    expect(res.json.token).toMatch(/^pk_/);
    expect(res.json.user).toMatchObject({ name: 'Guest', email: null, plan: 'unclaimed', guest: true });
    expect(res.json.limits).toEqual({
      tier: 'unclaimed', name: 'Unclaimed', maxArtifacts: 2, maxChildrenPerPokki: 100,
      maxStorageBytes: 250 * 1024 * 1024, maxUploadBytes: 10 * 1024 * 1024, retentionDays: 1, aiCreditsPerMonth: 0,
    });
    const me = await call(authRouter, env, 'GET', '/me', { token: res.json.token });
    expect(me.json.user).toMatchObject({ id: res.json.user.id, guest: true });
    expect(me.json.usage.limits.tier).toBe('unclaimed');
    // The catalog round-trips through D1 with its unclaimed limits.
    const row = d1.db.prepare('SELECT json FROM plan_catalog').get() as { json: string };
    expect(JSON.parse(row.json).unclaimed).toMatchObject({ tier: 'unclaimed', retentionDays: 1 });
  });

  it('is off without unclaimed_retention_hours, and an old cached catalog reads as no guests', async () => {
    const { env } = await setup(null);
    expect(await call(authRouter, env, 'POST', '/guest')).toMatchObject({ status: 403, json: { code: 'GUESTS_DISABLED' } });
    expect((await getCatalog({ DB: fakeD1(ALL_MIGRATIONS) } as never)).unclaimed).toBeNull();
  });

  it('rate limits guest creation per IP', async () => {
    const counts = new Map<string, number>();
    const GUEST_LIMITER = { limit: async ({ key }: { key: string }) => ({ success: (counts.set(key, (counts.get(key) ?? 0) + 1).get(key) ?? 0) <= 5 }) };
    const { env } = await setup(GUEST_META, { GUEST_LIMITER });
    for (let i = 0; i < 5; i++) expect((await call(authRouter, env, 'POST', '/guest')).status).toBe(201);
    expect(await call(authRouter, env, 'POST', '/guest')).toMatchObject({ status: 429, json: { code: 'RATE_LIMITED' } });
    expect((await call(authRouter, env, 'POST', '/guest', { ip: '198.51.100.1' })).status).toBe(201);
  });

  it('guest pokkis expire on the unclaimed retention, count against its quota and show as unclaimed', async () => {
    const { env } = await setup();
    const guest = await newGuest(env);
    const before = Date.now();
    const made = await call(apiRouter, env, 'POST', '/artifacts', { token: guest.token, body: { type: 'doc', title: 'one' } });
    expect(made.status).toBe(201);
    expect(made.json.expiresAt).toBeGreaterThanOrEqual(before + DAY);
    expect(made.json.expiresAt).toBeLessThan(before + DAY + HOUR);
    expect((await call(apiRouter, env, 'POST', '/artifacts', { token: guest.token, body: { type: 'doc', title: 'two' } })).status).toBe(201);
    expect(await call(apiRouter, env, 'POST', '/artifacts', { token: guest.token, body: { type: 'doc', title: 'three' } })).toMatchObject({
      status: 402, json: { code: 'QUOTA_EXCEEDED' },
    });
    expect((await call(apiRouter, env, 'GET', `/artifacts/${made.json.id}`)).json.unclaimed).toBe(true);
  });

  it('claim moves pokkis to the account with its retention, removes the guest, and is idempotent', async () => {
    const { env, d1, tokens, retention } = await setup();
    const guest = await newGuest(env);
    const ids: string[] = [];
    for (const title of ['a', 'b']) ids.push((await call(apiRouter, env, 'POST', '/artifacts', { token: guest.token, body: { type: 'doc', title } })).json.id);
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, expires_at) VALUES ('gone', ?, 'doc', 't', 's', 1, 1, 1)").run(guest.user.id);

    expect(await call(authRouter, env, 'POST', '/claim', { token: guest.token, body: { guestToken: guest.token } })).toMatchObject({ status: 403, json: { code: 'GUEST' } });
    const before = Date.now();
    expect(await call(authRouter, env, 'POST', '/claim', { token: tokens.u1, body: { guestToken: guest.token } })).toEqual({ status: 200, json: { claimed: 2 } });
    const rows = d1.db.prepare('SELECT id, owner_id, expires_at FROM pokkis WHERE id IN (?, ?)').all(...ids) as Array<{ owner_id: string; expires_at: number }>;
    for (const r of rows) {
      expect(r.owner_id).toBe('u1');
      expect(r.expires_at).toBeGreaterThanOrEqual(before + 14 * DAY);
    }
    expect(retention.map((r) => r.id).sort()).toEqual([...ids].sort());
    expect(d1.db.prepare('SELECT 1 FROM user WHERE id = ?').get(guest.user.id)).toBeUndefined();
    expect(d1.db.prepare('SELECT COUNT(*) AS n FROM cli_tokens WHERE user_id = ?').get(guest.user.id)).toEqual({ n: 0 });
    expect((await call(authRouter, env, 'GET', '/me', { token: guest.token })).json.user).toBeNull();
    expect((await call(apiRouter, env, 'GET', `/artifacts/${ids[0]}`)).json.unclaimed).toBeUndefined();

    expect(await call(authRouter, env, 'POST', '/claim', { token: tokens.u1, body: { guestToken: guest.token } })).toEqual({ status: 200, json: { claimed: 0 } });
    expect(await call(authRouter, env, 'POST', '/claim', { token: tokens.u1, body: { guestToken: 'pk_nope' } })).toEqual({ status: 200, json: { claimed: 0 } });
    expect((await call(authRouter, env, 'POST', '/claim', { body: { guestToken: guest.token } })).status).toBe(401);
  });

  it('a paid account claiming keeps the pokkis for good; concurrent claims have one winner', async () => {
    const { env, d1, tokens } = await setup();
    const guest = await newGuest(env);
    const { id } = (await call(apiRouter, env, 'POST', '/artifacts', { token: guest.token, body: { type: 'doc', title: 'a' } })).json;
    const results = await Promise.all([
      call(authRouter, env, 'POST', '/claim', { token: tokens.u2, body: { guestToken: guest.token } }),
      call(authRouter, env, 'POST', '/claim', { token: tokens.u1, body: { guestToken: guest.token } }),
    ]);
    expect(results.map((r) => r.json.claimed).sort()).toEqual([0, 1]);
    const row = d1.db.prepare('SELECT owner_id, expires_at FROM pokkis WHERE id = ?').get(id) as { owner_id: string; expires_at: number | null };
    expect(row).toEqual(results[0]!.json.claimed ? { owner_id: 'u2', expires_at: null } : { owner_id: 'u1', expires_at: expect.any(Number) });
  });

  it('claim merges the guest into the account in PostHog once, by hashed ids only', async () => {
    const { analyticsId } = await import('../lib/analytics.js');
    const base = await setup();
    const env = { ...base.env, POSTHOG_KEY: 'phc_test' };
    const guest = await newGuest(env);
    await call(apiRouter, env, 'POST', '/artifacts', { token: guest.token, body: { type: 'doc', title: 'a' } });
    const sent: Array<{ event: string; distinct_id: string; properties: Record<string, unknown> }> = [];
    vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
      sent.push(JSON.parse(String(init.body)));
      return new Response('{}');
    });
    const claim = (token: string, guestToken = guest.token) => call(authRouter, env, 'POST', '/claim', { token, body: { guestToken } });
    const results = await Promise.all([claim(base.tokens.u2), claim(base.tokens.u1)]);
    await claim(base.tokens.u1); // repeat: the guest is gone
    await claim(base.tokens.u1, 'pk_nope');

    const aliases = sent.filter((e) => e.event === '$create_alias');
    expect(results.map((r) => r.json.claimed).sort()).toEqual([0, 1]);
    expect(aliases).toHaveLength(1);
    expect(aliases[0]!.distinct_id).toBe(await analyticsId(results[0]!.json.claimed ? 'u2' : 'u1'));
    expect(aliases[0]!.properties.alias).toBe(await analyticsId(guest.user.id));
    expect(JSON.stringify(aliases)).not.toContain(guest.user.id);
  });

  it('guests cannot buy, hold workspaces, approve devices or use AI', async () => {
    const { env, d1, tokens } = await setup(GUEST_META, { AI: { run: vi.fn(async () => ({ response: 'hi' })) } });
    const guest = await newGuest(env);
    expect(await call(billingRouter, env, 'POST', '/checkout', { token: guest.token, body: { productId: 'prod-pro-m' } })).toMatchObject({ status: 403, json: { code: 'GUEST' } });
    expect(await call(billingRouter, env, 'POST', '/team-checkout', { token: guest.token, body: {} })).toMatchObject({ status: 403, json: { code: 'GUEST' } });
    expect(await call(apiRouter, env, 'POST', '/workspaces', { token: guest.token, body: { name: 'W' } })).toMatchObject({ status: 403, json: { code: 'GUEST' } });
    expect((await call(apiRouter, env, 'GET', '/workspaces', { token: guest.token })).status).toBe(403);
    expect(await call(authRouter, env, 'POST', '/device/approve', { token: guest.token, body: { userCode: 'X' } })).toMatchObject({ status: 403, json: { code: 'GUEST' } });

    const P = '00000000-0000-4000-8000-0000000000a1';
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, ai_enabled) VALUES (?, ?, 'app', 't', 's', 1, 1, 1)").run(P, guest.user.id);
    expect(await call(apiRouter, env, 'POST', `/artifacts/${P}/ai`, { token: tokens.u1, body: { prompt: 'x' } })).toMatchObject({ status: 402, json: { code: 'AI_NOT_IN_PLAN' } });
    d1.db.prepare("UPDATE pokkis SET owner_id = 'u2' WHERE id = ?").run(P);
    expect(await call(apiRouter, env, 'POST', `/artifacts/${P}/ai`, { token: guest.token, body: { prompt: 'x' } })).toMatchObject({ status: 401, json: { code: 'SIGN_IN_REQUIRED' } });
  });

  it('removes stale guests with nothing live when a new guest is made', async () => {
    const { env, d1 } = await setup();
    const stale = await newGuest(env);
    const active = await newGuest(env);
    d1.db.prepare('UPDATE user SET created_at = ? WHERE id IN (?, ?)').run(Date.now() - 3 * DAY, stale.user.id, active.user.id);
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, expires_at) VALUES ('old', ?, 'doc', 't', 's', 1, 1, 1)").run(stale.user.id);
    d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, expires_at) VALUES ('live', ?, 'doc', 't', 's', 1, 1, ?)").run(active.user.id, Date.now() + HOUR);
    await newGuest(env);
    expect(d1.db.prepare('SELECT 1 FROM user WHERE id = ?').get(stale.user.id)).toBeUndefined();
    expect(d1.db.prepare('SELECT 1 FROM cli_tokens WHERE user_id = ?').get(stale.user.id)).toBeUndefined();
    expect(d1.db.prepare('SELECT 1 FROM user WHERE id = ?').get(active.user.id)).toBeDefined();
  });
});

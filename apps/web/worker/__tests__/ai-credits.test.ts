import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async (req: Request) =>
    req.headers.get('x-test-user') ? { user: { id: 'viewer', name: 'V', email: 'v@x.dev', plan: 'free' }, authMethod: 'session' } : null,
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const P = '00000000-0000-4000-8000-000000000044';
function setup(plan: string, ai: { run: (...a: unknown[]) => Promise<unknown> }, opts: { type?: string; enabled?: boolean; signedIn?: boolean } = {}) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES ('u1', 'U', 'u@x.dev', 1, 1, 1, ?)").run(plan);
  d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, ai_enabled) VALUES (?, 'u1', ?, 't', 's', 1, 1, ?)").run(P, opts.type ?? 'app', opts.enabled === false ? 0 : 1);
  const stub = { fetch: async () => Response.json({}) };
  const env = { DB: d1, AI: ai, ARTIFACT_DO: { idFromName: (n: string) => n, get: () => stub } };
  const ask = async (body: unknown) => {
    const res = await apiRouter.request(`/artifacts/${P}/ai`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(opts.signedIn === false ? {} : { 'x-test-user': '1' }) }, body: JSON.stringify(body) }, env);
    return { status: res.status, json: (await res.json()) as Record<string, any> };
  };
  return { d1, ask };
}

describe("pokki.use('ai') credits (T-044)", () => {
  it('charges one credit per call to the owner, from the plan in Polar, and stops hard at zero', async () => {
    const run = vi.fn(async () => ({ response: 'hi there' }));
    const { ask } = setup('maker', { run }); // Maker: 3 credits in the test catalog
    for (let i = 1; i <= 3; i++) {
      expect(await ask({ prompt: 'hello' })).toMatchObject({ status: 200, json: { text: 'hi there', credits: { used: i, limit: 3 } } });
    }
    const out = await ask({ prompt: 'hello' });
    expect(out).toMatchObject({ status: 402, json: { code: 'AI_CREDITS_EXHAUSTED' } });
    expect(run).toHaveBeenCalledTimes(3);
    expect((run.mock.calls[0] as unknown[])[1]).toMatchObject({ max_tokens: 1024, messages: [{ role: 'user', content: 'hello' }] });
  });

  it('gives no AI on a plan without credits, refunds failed calls, and bounds input', async () => {
    const free = setup('free', { run: vi.fn() });
    expect(await free.ask({ prompt: 'x' })).toMatchObject({ status: 402, json: { code: 'AI_NOT_IN_PLAN' } });

    const failing = setup('maker', { run: vi.fn(async () => { throw new Error('model down'); }) });
    expect((await failing.ask({ prompt: 'x' })).status).toBe(502);
    expect(failing.d1.db.prepare('SELECT used FROM ai_usage').get()).toEqual({ used: 0 });

    expect((await failing.ask({ prompt: 'x'.repeat(16_001) })).status).toBe(400);
    expect((await failing.ask({ messages: [{ role: 'assistant', content: 'no user turn' }] })).status).toBe(400);
  });

  it('runs only in app pokkis the owner turned AI on for, and only for signed-in viewers', async () => {
    const run = vi.fn(async () => ({ response: 'x' }));
    expect(await setup('pro', { run }, { enabled: false }).ask({ prompt: 'x' })).toMatchObject({ status: 403, json: { code: 'AI_DISABLED' } });
    expect(await setup('pro', { run }, { type: 'doc' }).ask({ prompt: 'x' })).toMatchObject({ status: 403, json: { code: 'AI_DISABLED' } });
    const anon = setup('pro', { run }, { signedIn: false });
    expect(await anon.ask({ prompt: 'x' })).toMatchObject({ status: 401, json: { code: 'SIGN_IN_REQUIRED' } });
    expect(run).not.toHaveBeenCalled();
    expect(anon.d1.db.prepare('SELECT COUNT(*) AS n FROM ai_usage').get()).toEqual({ n: 0 });
  });

  it('settles a race for the last credit with a single winner', async () => {
    const { ask, d1 } = setup('maker', { run: async () => ({ response: 'ok' }) });
    const codes = (await Promise.all(Array.from({ length: 6 }, () => ask({ prompt: 'go' })))).map((r) => r.status);
    expect(codes.filter((s) => s === 200)).toHaveLength(3);
    expect(d1.db.prepare('SELECT used FROM ai_usage').get()).toEqual({ used: 3 });
  });
});

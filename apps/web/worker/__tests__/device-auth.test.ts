import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async (req: Request) =>
    req.headers.get('x-test-user') || req.headers.get('Authorization') ? { user: { id: 'u1', name: 'U', email: 'u@x.dev' }, authMethod: 'session' } : null,
  getUserUsage: async () => null,
}));
const { authRouter } = await import('../routes/auth.js');
const { createCliToken } = await import('../lib/auth.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

function setup() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('u1', 'U', 'u@x.dev', 1, 1, 1)").run();
  return { d1, env: { DB: d1 } };
}
const post = (env: object, path: string, body: unknown, user = false) =>
  authRouter.request(path, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(user ? { 'x-test-user': 'u1' } : {}) }, body: JSON.stringify(body) }, env) as Promise<Response>;
const liveTokens = (d1: ReturnType<typeof fakeD1>) =>
  (d1.db.prepare('SELECT COUNT(*) AS n FROM cli_tokens WHERE revoked_at IS NULL').get() as { n: number }).n;

describe('CLI device login', () => {
  it('two concurrent approvals mint one token; the other gets 409', async () => {
    const { d1, env } = setup();
    const { userCode } = (await (await post(env, '/device/start', {})).json()) as { userCode: string };
    const statuses = (await Promise.all([post(env, '/device/approve', { userCode }, true), post(env, '/device/approve', { userCode }, true)])).map((r) => r.status);
    expect(statuses.sort()).toEqual([200, 409]);
    expect(liveTokens(d1)).toBe(1);
  });

  it('two concurrent polls: only one gets the token, later polls see consumed', async () => {
    const { env } = setup();
    const { userCode, deviceCode } = (await (await post(env, '/device/start', {})).json()) as { userCode: string; deviceCode: string };
    expect(((await (await post(env, '/device/poll', { deviceCode })).json()) as { status: string }).status).toBe('pending');
    await post(env, '/device/approve', { userCode }, true);
    const polls = await Promise.all([post(env, '/device/poll', { deviceCode }), post(env, '/device/poll', { deviceCode })]);
    const bodies = (await Promise.all(polls.map((r) => r.json()))) as Array<{ status: string; token?: string }>;
    expect(polls.map((r) => r.status).sort()).toEqual([200, 410]);
    expect(bodies.filter((b) => b.token)).toHaveLength(1);
    expect(bodies.map((b) => b.status).sort()).toEqual(['approved', 'consumed']);
    const again = await post(env, '/device/poll', { deviceCode });
    expect([again.status, await again.json()]).toEqual([410, { status: 'consumed' }]);
  });

  it('expired codes are removed and a token never picked up is revoked', async () => {
    const { d1, env } = setup();
    const { token } = await createCliToken(env as never, 'u1', 'Pokki CLI');
    d1.db.prepare("INSERT INTO device_codes (device_code, user_code, status, user_id, cli_token_plaintext, expires_at, created_at) VALUES ('old', 'OLD-1', 'approved', 'u1', ?, 1, 1)").run(token);
    expect(liveTokens(d1)).toBe(1);
    await post(env, '/device/start', {});
    expect(d1.db.prepare("SELECT 1 FROM device_codes WHERE device_code = 'old'").get()).toBeUndefined();
    expect(liveTokens(d1)).toBe(0);
  });
});

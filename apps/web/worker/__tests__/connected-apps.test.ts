import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async (req: Request) => {
    const id = req.headers.get('x-test-user');
    return id ? { user: { id, name: id, email: `${id}@x.dev`, plan: 'free' }, authMethod: 'session' } : null;
  },
}));
const { authRouter } = await import('../routes/auth.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

function setup() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  const u = d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES (?, ?, ?, 1, 1, 1)");
  u.run('ana', 'Ana', 'ana@x.dev');
  u.run('ben', 'Ben', 'ben@x.dev');
  d1.db.prepare("INSERT INTO session (id, expires_at, token, created_at, updated_at, user_id) VALUES ('s1', 9e12, 't1', 1, 1, 'ana')").run();
  d1.db.prepare(`INSERT INTO oauth_client (id, client_id, name, redirect_uris) VALUES ('c', 'claude', 'Claude', '["https://claude.ai/api/mcp/auth_callback"]')`).run();
  for (const [id, user] of [['k1', 'ana'], ['k2', 'ben']]) {
    d1.db.prepare(`INSERT INTO oauth_consent (id, client_id, user_id, scopes, created_at, updated_at) VALUES (?, 'claude', ?, '["pokki:read","offline_access"]', 5, 6)`).run(id, user);
    d1.db.prepare(`INSERT INTO oauth_refresh_token (id, token, client_id, user_id, scopes) VALUES (?, ?, 'claude', ?, '["pokki:read"]')`).run('r' + id, 'tok' + id, user);
  }
  const req = (path: string, user: string, method = 'GET') => authRouter.request(path, { method, headers: { 'x-test-user': user } }, { DB: d1 });
  return { d1, req };
}

describe('connected apps (T-057)', () => {
  it('lists the apps a person approved, and disconnecting one revokes only their grant', async () => {
    const { d1, req } = setup();
    const list = (await (await req('/connected-apps', 'ana')).json()) as { apps: Array<Record<string, unknown>> };
    expect(list.apps).toEqual([{ clientId: 'claude', name: 'Claude', host: 'claude.ai', scopes: ['pokki:read'], connectedAt: 5, lastUsedAt: 6 }]);

    expect((await req('/connected-apps/claude', 'ana', 'DELETE')).status).toBe(200);
    expect(((await (await req('/connected-apps', 'ana')).json()) as { apps: unknown[] }).apps).toEqual([]);
    const tokens = d1.db.prepare('SELECT user_id, revoked IS NOT NULL AS revoked FROM oauth_refresh_token ORDER BY user_id').all();
    expect(tokens).toEqual([{ user_id: 'ana', revoked: 1 }, { user_id: 'ben', revoked: 0 }]);
    // Ben's own connection is untouched.
    expect(((await (await req('/connected-apps', 'ben')).json()) as { apps: unknown[] }).apps).toHaveLength(1);
  });
});

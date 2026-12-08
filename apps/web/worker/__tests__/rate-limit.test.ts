import { describe, expect, it, vi } from 'vitest';

let signedInAs: string | null = null;
vi.mock('../lib/auth.js', () => ({
  resolveAuthUser: async () => (signedInAs ? { user: { id: signedInAs, name: 'U' }, authMethod: 'cli_token' } : null),
  createCliToken: async () => ({ token: 't', prefix: 'p' }),
  getUserUsage: async () => null,
}));

const { apiRouter } = await import('../routes/api.js');
const { authRouter } = await import('../routes/auth.js');

const ID = '3f2b8a52-1c4e-4d7a-9b1f-0a2c3d4e5f60';
const LIMIT = 3;

function bindings() {
  const counts = new Map<string, number>();
  const limiter = {
    limit: async ({ key }: { key: string }) => {
      const n = (counts.get(key) ?? 0) + 1;
      counts.set(key, n);
      return { success: n <= LIMIT };
    },
  };
  const stmt = {
    bind: () => stmt,
    first: async () => ({ owner_id: 'owner', edit_secret: 'secret', require_sign_in: 0 }),
    run: async () => ({ meta: { changes: 1 } }),
    all: async () => ({ results: [] }),
  };
  return {
    PUBLIC_WRITE_LIMITER: limiter,
    DEVICE_LIMITER: limiter,
    DB: { prepare: () => stmt },
    ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: async () => Response.json({ ok: true }) }) },
  };
}

const post = (body: unknown) => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', 'CF-Connecting-IP': '203.0.113.7' },
  body: JSON.stringify(body),
});

describe('public write rate limits', () => {
  const cases = [
    ['comments', apiRouter, `/artifacts/${ID}/comments`, { author: 'a', body: 'hi' }],
    ['form responses', apiRouter, `/artifacts/${ID}/form/responses`, { answers: {} }],
    ['device start', authRouter, '/device/start', {}],
    ['device approve', authRouter, '/device/approve', { userCode: 'X' }],
    ['device poll', authRouter, '/device/poll', { deviceCode: 'd' }],
  ] as const;
  for (const [name, router, path, body] of cases) {
    it(`returns 429 with Retry-After on request ${LIMIT + 1} to ${name}`, async () => {
      signedInAs = null;
      const env = bindings();
      for (let i = 0; i < LIMIT; i++) {
        expect((await router.request(path, post(body), env)).status).not.toBe(429);
      }
      const res = await router.request(path, post(body), env);
      expect(res.status).toBe(429);
      expect(res.headers.get('Retry-After')).toBe('60');
      expect(((await res.json()) as { code: string }).code).toBe('RATE_LIMITED');
    });
  }

  it('does not throttle the owner writing through the authenticated API', async () => {
    signedInAs = 'owner';
    const env = bindings();
    for (let i = 0; i < LIMIT + 2; i++) {
      const res = await apiRouter.request(`/artifacts/${ID}/comments`, post({ author: 'a', body: 'hi' }), env);
      expect(res.status).not.toBe(429);
    }
    signedInAs = null;
  });
});

import { describe, expect, it, vi } from 'vitest';

// Anonymous caller: no session, no CLI token.
vi.mock('../lib/auth.js', () => ({ resolveAuthUser: async () => null }));

const { apiRouter } = await import('../routes/api.js');

const ID = '3f2b8a52-1c4e-4d7a-9b1f-0a2c3d4e5f60';

function env(requireSignIn: number) {
  const doFetch = vi.fn(async () => Response.json({ id: ID, title: 'T' }));
  return {
    doFetch,
    bindings: {
      DB: {
        prepare: () => ({
          bind: () => ({
            first: async () => ({ owner_id: 'owner', edit_secret: 'secret', require_sign_in: requireSignIn }),
          }),
        }),
      },
      ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: doFetch }) },
    },
  };
}

describe('access gate', () => {
  for (const [method, path] of [
    ['GET', `/artifacts/${ID}`],
    ['GET', `/artifacts/${ID}/comments`],
    ['GET', `/artifacts/${ID}/versions`],
    ['GET', `/artifacts/${ID}/kv`],
    ['POST', `/artifacts/${ID}/comments`],
    ['PATCH', `/artifacts/${ID}`],
  ] as const) {
    it(`blocks anonymous ${method} ${path.replace(ID, ':id')} on a sign-in-only pokki`, async () => {
      const e = env(1);
      const res = await apiRouter.request(path, { method }, e.bindings);
      expect(res.status).toBe(401);
      expect(((await res.json()) as { code: string }).code).toBe('SIGN_IN_REQUIRED');
      expect(e.doFetch).not.toHaveBeenCalled();
    });
  }

  it('lets anonymous reads through when the pokki is link-shared', async () => {
    const e = env(0);
    const res = await apiRouter.request(`/artifacts/${ID}`, { method: 'GET' }, e.bindings);
    expect(res.status).toBe(200);
    expect(e.doFetch).toHaveBeenCalled();
  });
});

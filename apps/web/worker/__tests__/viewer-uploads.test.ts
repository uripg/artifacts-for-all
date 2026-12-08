import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async (req: Request) =>
    req.headers.get('x-test-user') ? { user: { id: 'viewer', name: 'V', email: 'v@x.dev', plan: 'free' }, authMethod: 'session' } : null,
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const P = '00000000-0000-4000-8000-000000000062';

function setup(viewerUploads: boolean) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES ('u1', 'U', 'u@x.dev', 1, 1, 1, 'free')").run();
  d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, viewer_uploads) VALUES (?, 'u1', 'canvas', 't', 'owner-edit-secret', 1, 1, ?)").run(P, viewerUploads ? 1 : 0);
  const registered: Array<{ editSecret: string | null }> = [];
  const stub = {
    fetch: async (url: string, init: RequestInit) => {
      if (url.endsWith('/get')) return Response.json({ canEdit: false });
      registered.push({ editSecret: new Headers(init.headers).get('X-Edit-Secret') });
      return Response.json({ ok: true });
    },
  };
  const puts: string[] = [];
  const env = {
    DB: d1,
    ARTIFACT_DO: { idFromName: (n: string) => n, get: () => stub },
    MEDIA_BUCKET: { put: async (k: string) => void puts.push(k), delete: async () => {} },
  };
  const upload = async (signedIn: boolean) => {
    const form = new FormData();
    form.append('file', new File([new Uint8Array([137, 80, 78, 71])], 'a.png', { type: 'image/png' }));
    const res = await apiRouter.request(`/artifacts/${P}/assets`, { method: 'POST', headers: signedIn ? { 'x-test-user': '1' } : {}, body: form }, env);
    return res.status;
  };
  return { upload, registered, puts };
}

describe("pokki.use('assets') viewer uploads (T-062)", () => {
  it('lets signed-in viewers upload only when the owner turned it on', async () => {
    const off = setup(false);
    expect(await off.upload(true)).toBe(403);
    expect(off.puts).toHaveLength(0);

    const on = setup(true);
    expect(await on.upload(false)).toBe(403);
    expect(on.puts).toHaveLength(0);
    expect(await on.upload(true)).toBe(201);
    expect(on.puts).toHaveLength(1);
    // The DO registers it with the pokki's edit rights, which the worker added.
    expect(on.registered[0]?.editSecret).toBe('owner-edit-secret');
  });
});

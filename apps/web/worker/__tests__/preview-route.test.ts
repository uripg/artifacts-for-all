import { describe, expect, it } from 'vitest';

const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const P = '00000000-0000-4000-8000-000000000071';

function setup(version = 3) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES ('u1', 'U', 'u@x.dev', 1, 1, 1, 'free')").run();
  d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, version) VALUES (?, 'u1', 'doc', 't', 's', 1, 1, ?)").run(P, version);
  let doCalls = 0;
  const stub = {
    fetch: async () => {
      doCalls++;
      return Response.json({ type: 'doc', version, data: { markdown: '# Hello' }, canEdit: false });
    },
  };
  const store = new Map<string, { body: string; customMetadata: { tag: string } }>();
  const env = {
    DB: d1,
    ARTIFACT_DO: { idFromName: (n: string) => n, get: () => stub },
    MEDIA_BUCKET: {
      get: async (k: string) => {
        const o = store.get(k);
        return o && { body: o.body, customMetadata: o.customMetadata };
      },
      put: async (k: string, body: string, o: { customMetadata: { tag: string } }) => void store.set(k, { body, customMetadata: o.customMetadata }),
    },
  };
  const get = (path = '', headers: Record<string, string> = {}) =>
    apiRouter.request(`/artifacts/${P}/preview.svg${path}`, { headers }, env, { waitUntil: (p: Promise<unknown>) => void p } as never);
  return { get, store, calls: () => doCalls };
}

describe('GET /artifacts/:id/preview.svg', () => {
  it('draws from the pokki once per version, then serves the stored thumbnail without waking the pokki', async () => {
    const t = setup();
    const first = await t.get('?v=3');
    expect(first.status).toBe(200);
    expect(first.headers.get('Content-Type')).toContain('image/svg+xml');
    expect(first.headers.get('Cache-Control')).toContain('immutable');
    expect(await first.text()).toContain('Hello');
    expect(t.calls()).toBe(1);
    await new Promise((r) => setTimeout(r, 0));
    expect(t.store.get(`previews/${P}.svg`)?.customMetadata.tag).toMatch(/-3"$/);

    const second = await t.get('?v=3');
    expect(await second.text()).toContain('Hello');
    expect(t.calls()).toBe(1);
  });

  it('answers 304 to a matching ETag, never caches an unversioned address for long, and 404s what does not exist', async () => {
    const t = setup();
    const etag = (await t.get()).headers.get('ETag')!;
    expect((await t.get('', { 'If-None-Match': etag })).status).toBe(304);
    expect((await t.get()).headers.get('Cache-Control')).toBe('private, no-cache');
    const gone = await apiRouter.request('/artifacts/00000000-0000-4000-8000-0000000000ff/preview.svg', {}, { DB: fakeD1(ALL_MIGRATIONS), ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({}) } });
    expect(gone.status).toBe(404);
  });
});

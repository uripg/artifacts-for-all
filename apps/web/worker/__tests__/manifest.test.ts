import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { default: app } = await import('../index.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const OPEN = '00000000-0000-4000-8000-000000000001';
const GATED = '00000000-0000-4000-8000-000000000002';

describe('installable pokkis (T-042)', () => {
  it('serves a manifest per pokki, scoped to its page, hiding sign-in-only titles', async () => {
    const d1 = fakeD1(ALL_MIGRATIONS);
    d1.db.exec("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('u1', 'U', 'u@x.dev', 1, 1, 1)");
    const ins = d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in) VALUES (?, 'u1', 'doc', ?, 's', 1, 1, ?)");
    ins.run(OPEN, 'Launch plan', 0);
    ins.run(GATED, 'Secret roadmap', 1);
    const get = (path: string) => app.request(path, {}, { DB: d1 });

    const res = await get(`/p/${OPEN}/manifest.webmanifest`);
    expect(res.headers.get('Content-Type')).toBe('application/manifest+json');
    expect(await res.json()).toMatchObject({
      name: 'Launch plan',
      start_url: `/p/${OPEN}`,
      scope: `/p/${OPEN}`,
      display: 'standalone',
      icons: [{ sizes: '192x192' }, { sizes: '512x512' }],
    });
    expect(((await (await get(`/p/${GATED}/manifest.webmanifest`)).json()) as { name: string }).name).toBe('Pokki');
    expect((await get('/p/not-a-uuid/manifest.webmanifest')).status).toBe(404);
  });
});

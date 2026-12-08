import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async () => ({ user: { id: 'u1', name: 'Uri', email: 'u1@x.dev', plan: 'free' }, authMethod: 'session' }),
}));
const { countTreeChildren, createCanvasSubArtifact } = await import('../routes/api.js');
const { getUserUsage } = await import('../lib/auth.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ROOT = uid(0);

function seed(children: number) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.exec("INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES ('u1', 'Uri', 'u1@x.dev', 1, 1, 1, 'free')");
  const pokki = d1.db.prepare(
    `INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, storage_bytes) VALUES (?, 'u1', ?, 't', 's', 1, 1, 10)`,
  );
  const edge = d1.db.prepare('INSERT INTO pokki_edges (parent_id, child_id, created_at) VALUES (?, ?, 1)');
  pokki.run(ROOT, 'canvas');
  pokki.run(uid(1), 'canvas');
  edge.run(ROOT, uid(1));
  for (let i = 2; i <= children; i++) {
    pokki.run(uid(i), 'doc');
    edge.run(i % 2 ? uid(1) : ROOT, uid(i));
  }
  edge.run(uid(1), ROOT); // a cycle must not double count
  pokki.run(uid(99999), 'doc'); // a second top-level pokki
  return d1;
}

describe('plan caps (D-01)', () => {
  it('counts only top-level pokkis toward the cap, but all storage', async () => {
    const d1 = seed(40);
    const usage = await getUserUsage({ DB: d1 } as never, { id: 'u1', plan: 'free' } as never);
    expect(usage.activeArtifacts).toBe(2);
    expect(usage.storageBytes).toBe(42 * 10);
    // Someone else's canvas, or a cycle, does not make a pokki free.
    d1.db.exec("INSERT INTO user (id, name, email, email_verified, created_at, updated_at) VALUES ('u2', 'B', 'b@x.dev', 1, 1, 1)");
    d1.db.exec(`INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at) VALUES ('other', 'u2', 'canvas', 't', 's', 0, 1)`);
    d1.db.exec(`INSERT INTO pokki_edges (parent_id, child_id, created_at) VALUES ('other', '${uid(99999)}', 1)`);
    expect((await getUserUsage({ DB: d1 } as never, { id: 'u1', plan: 'free' } as never)).activeArtifacts).toBe(2);
  });

  it('counts the whole tree from any node in it', async () => {
    const d1 = seed(40);
    expect(await countTreeChildren(d1 as never, ROOT)).toBe(40);
    expect(await countTreeChildren(d1 as never, uid(1))).toBe(40);
    d1.db.exec(`UPDATE pokkis SET deleted_at = 1 WHERE id = '${uid(2)}'`);
    expect(await countTreeChildren(d1 as never, uid(3))).toBe(39);
  });

  it('refuses a child past the Free ceiling of 100 with a clear 402', async () => {
    const make = (d1: ReturnType<typeof fakeD1>) =>
      createCanvasSubArtifact({
        env: {
          DB: d1,
          ARTIFACT_DO: {
            idFromName: (n: string) => n,
            get: () => ({
              fetch: async (url: string) =>
                new URL(url).pathname === '/get'
                  ? Response.json({ type: 'canvas', canEdit: true, data: { nodes: [], edges: [], pages: [] } })
                  : Response.json({ error: 'stop here' }, { status: 418 }),
            }),
          },
        } as never,
        request: new Request('http://localhost/api/v1/x'),
        parentId: ROOT,
        headers: new Headers(),
        input: { type: 'doc', title: 'Child' } as never,
      });
    const full = await make(seed(100));
    expect(full.status).toBe(402);
    expect(full.body).toMatchObject({ code: 'CHILD_LIMIT_EXCEEDED', error: expect.stringContaining('100/100 children') });
    // Under the ceiling it goes on to create the child (the fake DO stops it there).
    expect((await make(seed(99))).status).toBe(418);
  });
});

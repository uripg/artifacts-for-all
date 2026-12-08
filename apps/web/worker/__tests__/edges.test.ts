import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
vi.mock('../lib/auth.js', () => ({ resolveAuthUser: async () => null }));
const { makeDO, fakeD1, WRITE_TOKEN } = await import('./doHarness.js');
const { apiRouter } = await import('../routes/api.js');

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const node = (id: string, artifactId: string) => ({ id, kind: 'artifact', artifactId, artifactType: 'doc', title: id, x: 0, y: 0, width: 300, height: 200 });
const edges = (d1: ReturnType<typeof fakeD1>) =>
  d1.db.prepare('SELECT parent_id AS p, child_id AS c, created_at AS t FROM pokki_edges ORDER BY c').all() as Array<{ p: string; c: string; t: number }>;

describe('pokki_edges', () => {
  it('mirrors canvas artifact nodes on create, add and removal, keeping existing rows', async () => {
    const d1 = fakeD1(['0005_edges.sql']);
    const d = await makeDO('canvas', { nodes: [node('n1', A)], edges: [] }, { DB: d1 });
    await d.settle();
    expect(edges(d1).map((e) => e.c)).toEqual([A]);
    const firstAt = edges(d1)[0]!.t;

    await d.write('/ops', { ops: [{ op: 'insert', pointer: '/nodes/-', value: node('n2', B) }] });
    await d.settle();
    expect(edges(d1).map((e) => [e.p, e.c])).toEqual([[d.id, A], [d.id, B]]);
    expect(edges(d1)[0]!.t).toBe(firstAt);

    // A live browser edit removing a node (no new version) updates the table too.
    await d.live({ type: 'state_patch', data: { nodes: [node('n2', B)], edges: [] } });
    await d.settle();
    expect(edges(d1).map((e) => e.c)).toEqual([B]);
  });

  it('stores a cycle as data and ignores self-links', async () => {
    const d1 = fakeD1(['0005_edges.sql']);
    const a = await makeDO('canvas', { nodes: [node('to-b', B)], edges: [] }, { DB: d1 }, A);
    const b = await makeDO('canvas', { nodes: [node('to-a', A), node('self', B)], edges: [] }, { DB: d1 }, B);
    await Promise.all([a.settle(), b.settle()]);
    expect(edges(d1).map((e) => [e.p, e.c])).toEqual([[B, A], [A, B]]);
  });

  it('backfill sync rebuilds rows from canvas data', async () => {
    const d1 = fakeD1(['0005_edges.sql']);
    const d = await makeDO('canvas', { nodes: [node('n1', A)], edges: [] }, { DB: d1 });
    await d.settle();
    d1.db.exec('DELETE FROM pokki_edges');
    await d.call('/edges/sync', 'POST');
    expect(edges(d1).map((e) => e.c)).toEqual([A]);
  });

  it('deleting a pokki removes its edges both ways', async () => {
    const d1 = fakeD1(['0001_init.sql', '0002_better_auth.sql', '0003_access.sql', '0004_types.sql', '0005_edges.sql']);
    d1.db.exec(`INSERT INTO pokki_edges VALUES ('${A}', '${B}', 1), ('${B}', 'c3', 1), ('x', 'y', 1)`);
    const env = {
      DB: d1,
      ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: async () => Response.json({ ok: true }) }) },
    };
    const res = await apiRouter.request(`/artifacts/${B}`, { method: 'DELETE', headers: { 'X-Write-Token': WRITE_TOKEN } }, env);
    expect(res.status).toBe(200);
    expect(edges(d1).map((e) => [e.p, e.c])).toEqual([['x', 'y']]);
  });

  it('the backfill route is off without ADMIN_TOKEN and rejects a wrong token', async () => {
    const env = { DB: fakeD1(['0001_init.sql']) };
    expect((await apiRouter.request('/internal/backfill-edges', { method: 'POST', headers: { 'X-Admin-Token': 'x' } }, env)).status).toBe(404);
    const on = { ...env, ADMIN_TOKEN: 'right' };
    expect((await apiRouter.request('/internal/backfill-edges', { method: 'POST', headers: { 'X-Admin-Token': 'wrong' } }, on)).status).toBe(404);
    const ok = await apiRouter.request('/internal/backfill-edges', { method: 'POST', headers: { 'X-Admin-Token': 'right' } }, on);
    expect(await ok.json()).toEqual({ synced: 0, next: null });
  });
});

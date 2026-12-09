import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async () => ({ user: { id: 'u1', name: 'U', email: 'u@x.dev', plan: 'free' }, authMethod: 'session' }),
  getUserUsage: async () => ({ plan: 'free', limits: {}, activeArtifacts: 0, storageBytes: 0 }),
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const WS = '00000000-0000-4000-8000-0000000000a1';
const [P1, P2, P3] = ['1', '2', '3'].map((n) => `00000000-0000-4000-8000-00000000000${n}`);

function setup() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES ('u1', 'U', 'u@x.dev', 1, 1, 1, 'free')").run();
  d1.db.prepare("INSERT INTO workspaces (id, name, owner_id, seats, created_at, updated_at) VALUES (?, 'Acme', 'u1', 1, 1, 1)").run(WS);
  const ins = d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, workspace_id) VALUES (?, 'u1', 'doc', ?, 's', 1, 1, ?)");
  ins.run(P1, 'mine', null);
  ins.run(P2, 'work', WS);
  ins.run(P3, 'also mine', null);
  return async (query = '') => {
    const res = await apiRouter.request('/me/pokkis' + query, {}, { DB: d1, APP_ORIGIN: 'https://pokki.me' });
    return { status: res.status, body: (await res.json()) as { pokkis?: Array<{ id: string; workspaceId: string | null }> } };
  };
}

describe('GET /me/pokkis workspace scope', () => {
  it('lists everything by default and says where each pokki lives', async () => {
    const get = setup();
    const { body } = await get();
    expect(body.pokkis!.map((p) => [p.id, p.workspaceId]).sort()).toEqual([[P1, null], [P2, WS], [P3, null]]);
  });

  it('narrows to personal or to one workspace, and refuses anything else', async () => {
    const get = setup();
    expect((await get('?workspace=personal')).body.pokkis!.map((p) => p.id).sort()).toEqual([P1, P3]);
    expect((await get('?workspace=' + WS)).body.pokkis!.map((p) => p.id)).toEqual([P2]);
    expect((await get('?workspace=nope')).status).toBe(400);
  });
});

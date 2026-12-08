import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', async (orig) => ({
  ...(await orig<typeof import('../lib/auth.js')>()),
  resolveAuthUser: async (req: Request) => {
    const id = req.headers.get('x-test-user');
    return id ? { user: { id, name: id, email: `${id}@x.dev`, plan: 'free' }, authMethod: 'session' } : null;
  },
}));
const { apiRouter } = await import('../routes/api.js');
const { fakeD1, ALL_MIGRATIONS } = await import('./doHarness.js');

const P = '00000000-0000-4000-8000-000000000065';

function setup() {
  const d1 = fakeD1(ALL_MIGRATIONS);
  const addUser = d1.db.prepare("INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES (?, ?, ?, 1, 1, 1, 'free')");
  addUser.run('owner', 'Olga', 'owner@x.dev');
  addUser.run('ed', 'Eddie', 'ed@x.dev');
  addUser.run('stranger', 'Sam', 'stranger@x.dev');
  d1.db.prepare("INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at) VALUES (?, 'owner', 'doc', 't', 's', 1, 1)").run(P);
  d1.db.prepare("INSERT INTO pokki_grants (pokki_id, email, role, created_at) VALUES (?, 'ed@x.dev', 'editor', 1)").run(P);
  const forwarded: Array<{ mentions?: unknown }> = [];
  const stub = {
    fetch: async (url: string, init: RequestInit) => {
      if (url.endsWith('/comments')) forwarded.push(JSON.parse(String(init.body)));
      return Response.json({ canEdit: false, comment: {} }, { status: url.endsWith('/comments') ? 201 : 200 });
    },
  };
  const env = { DB: d1, ARTIFACT_DO: { idFromName: (n: string) => n, get: () => stub } };
  const req = (path: string, user: string | null, init: RequestInit = {}) =>
    apiRouter.request(path, { ...init, headers: { 'Content-Type': 'application/json', ...(user ? { 'x-test-user': user } : {}) } }, env);
  return { req, forwarded };
}

describe('@-mention access (T-065)', () => {
  it('suggests only people with access, and drops mentions of anyone else', async () => {
    const { req, forwarded } = setup();
    const people = (await (await req(`/artifacts/${P}/people`, 'ed')).json()) as { people: Array<{ id: string; name: string }> };
    expect(people.people.map((p) => p.id).sort()).toEqual(['agent', 'ed', 'owner']);
    expect(JSON.stringify(people)).not.toContain('@x.dev');
    expect((await req(`/artifacts/${P}/people`, 'stranger')).status).toBe(403);
    expect((await req(`/artifacts/${P}/people`, null)).status).toBe(403);

    const res = await req(`/artifacts/${P}/comments`, 'owner', {
      method: 'POST',
      body: JSON.stringify({ body: 'hi @Eddie @Sam', mentions: [{ id: 'ed', name: 'Fake' }, { id: 'stranger', name: 'Sam' }, { id: 'ed', name: 'Eddie' }] }),
    });
    expect(res.status).toBe(201);
    expect(forwarded[0]!.mentions).toEqual([{ id: 'ed', name: 'Eddie' }]);
  });
});

import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
// Callers identify themselves in tests with x-test-user; real auth is not under test here.
const USERS: Record<string, { id: string; name: string; method: 'session' | 'cli_token' }> = {
  owner: { id: 'u-owner', name: 'Uri', method: 'session' },
  ownerCli: { id: 'u-owner', name: 'Uri', method: 'cli_token' },
  editor: { id: 'u-editor', name: 'Ed', method: 'session' },
  commenter: { id: 'u-commenter', name: 'Cam', method: 'session' },
  viewer: { id: 'u-viewer', name: 'Vi', method: 'session' },
  stranger: { id: 'u-stranger', name: 'Sam', method: 'session' },
};
vi.mock('../lib/auth.js', () => ({
  resolveAuthUser: async (req: Request) => {
    const u = USERS[req.headers.get('x-test-user') ?? ''];
    return u ? { user: { id: u.id, name: u.name, email: `${u.id}@x.dev`, plan: 'pro' }, authMethod: u.method } : null;
  },
}));

const { apiRouter } = await import('../routes/api.js');
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');

const GRANTS: Record<string, string> = { 'u-editor': 'editor', 'u-commenter': 'commenter', 'u-viewer': 'viewer' };

async function setup() {
  const d = await makeDO('doc', { markdown: 'x' });
  const env = {
    DB: {
      prepare: (sql: string) => {
        let args: unknown[] = [];
        const stmt = {
          bind: (...a: unknown[]) => ((args = a), stmt),
          first: async () => ({ owner_id: 'u-owner', edit_secret: 'edit-secret', require_sign_in: 0, storage_bytes: 0 }),
          all: async () =>
            sql.includes('pokki_roles') && GRANTS[String(args[1])]
              ? { results: [{ role: GRANTS[String(args[1])] }] }
              : { results: [] },
          run: async () => ({}),
        };
        return stmt;
      },
    },
    ARTIFACT_DO: {
      idFromName: (n: string) => n,
      get: () => ({ fetch: (url: string, init?: RequestInit) => d.instance.fetch(new Request(url, init)) }),
    },
  };
  const req = (path: string, user: string | null, body?: unknown, extra: Record<string, string> = {}) =>
    apiRouter.request(
      `/artifacts/${d.id}${path}`,
      {
        method: body === undefined ? 'GET' : 'POST',
        headers: { 'Content-Type': 'application/json', ...(user ? { 'x-test-user': user } : {}), ...extra },
        body: body === undefined ? undefined : JSON.stringify(body),
      },
      env,
    );
  return { d, req };
}

describe('ask API: roles', () => {
  it('only the owner asks by default; editors once allowed; everyone else gets 403', async () => {
    const { req } = await setup();
    const own = await req('/asks', 'owner', { body: 'Make it shorter', context: 'index.html:L42' });
    expect(own.status).toBe(200);
    expect(await own.json()).toMatchObject({ message: { threadId: 'a1', sender: 'Uri', role: 'owner' } });

    for (const user of ['editor', 'commenter', 'viewer', 'stranger', null]) {
      expect((await req('/asks', user, { body: 'hi' })).status, String(user)).toBe(403);
    }
    // Link-only visitors (edit link, write token) and forged role headers do not count.
    expect((await req('/asks', null, { body: 'hi' }, { 'X-Edit-Secret': 'edit-secret' })).status).toBe(403);
    expect((await req('/asks', null, { body: 'hi' }, { 'X-Write-Token': WRITE_TOKEN })).status).toBe(403);
    expect((await req('/asks', 'viewer', { body: 'hi' }, { 'X-Pokki-Asker-Role': 'owner' })).status).toBe(403);

    expect((await req('/asks/settings', 'editor', { editorsMayAsk: true })).status).toBe(403);
    expect((await req('/asks/settings', 'owner', { editorsMayAsk: true })).status).toBe(200);
    expect((await req('/asks', 'editor', { body: 'hi' })).status).toBe(200);
    expect((await req('/asks', 'commenter', { body: 'hi' })).status).toBe(403);
  });

  it('labels replies by who sent them, ignoring client-supplied names', async () => {
    const { req } = await setup();
    await req('/asks', 'owner', { body: 'Q' });
    const agent = await req('/asks/a1/replies', null, { body: 'Done', sender: 'Uri', role: 'owner' }, { 'X-Write-Token': WRITE_TOKEN });
    expect(await agent.json()).toMatchObject({ message: { sender: 'Agent', role: 'agent' } });
    const cli = await req('/asks/a1/replies', 'ownerCli', { body: 'More' });
    expect(await cli.json()).toMatchObject({ message: { sender: 'Uri', role: 'agent' } });
    expect((await req('/asks/a1/replies', 'viewer', { body: 'x' })).status).toBe(403);
    const thread = await req('/asks?thread=a1', 'owner');
    expect(((await thread.json()) as { messages: unknown[] }).messages).toHaveLength(3);
    expect((await req('/asks?thread=a1', 'viewer')).status).toBe(403);
  });
});

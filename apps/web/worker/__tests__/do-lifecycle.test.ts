import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, fakeD1, ALL_MIGRATIONS, WRITE_TOKEN } = await import('./doHarness.js');
const { sha256Hex } = await import('../lib/crypto.js');

type DO = Awaited<ReturnType<typeof makeDO>>;
const count = (d: DO, table: string) =>
  Number((d.instance as unknown as { sql: { exec: (q: string) => { toArray: () => { n: number }[] } } }).sql.exec(`SELECT COUNT(*) AS n FROM ${table}`).toArray()[0]!.n);
const storage = (d: DO) => (d.instance as unknown as { ctx: { storage: { setAlarm: unknown } } }).ctx.storage;

afterEach(() => vi.restoreAllMocks());

// A D1 with the pokki's row, its owner on a plan, a grant and design links.
function d1For(id: string, plan: string) {
  const d1 = fakeD1(ALL_MIGRATIONS);
  d1.db.exec(`INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES ('u1', 'Uri', 'u1@x.dev', 1, 1, 1, '${plan}')`);
  d1.db
    .prepare(`INSERT INTO pokkis (id, owner_id, type, title, edit_secret, created_at, updated_at, require_sign_in, version, open_comments, expires_at)
      VALUES (?, 'u1', 'doc', 'Test', 's', 1, 1, 0, 1, 0, 1)`)
    .run(id);
  d1.db.prepare("INSERT INTO pokki_grants (pokki_id, email, role, created_at) VALUES (?, 'a@x.dev', 'viewer', 1)").run(id);
  d1.db.prepare("INSERT INTO design_links (pokki_id, ds_id, created_at) VALUES (?, 'ds', 1), ('other', ?, 1)").run(id, id);
  return d1;
}

describe('delete, expiry and init', () => {
  it('delete empties every content table, is idempotent, and a deleted pokki cannot be initialised again', async () => {
    const deleted: string[] = [];
    const d = await makeDO('doc', { markdown: 'hello world' }, { MEDIA_BUCKET: { delete: async (keys: string[]) => void deleted.push(...keys) } });
    await d.write('/suggestions', { find: 'hello', replace: 'hi' });
    await d.write('/comments', { body: 'hey @Ana', mentions: [{ id: 'u2', name: 'Ana' }] });
    await d.write('/db/notes', { data: { a: 1 } });
    for (const t of ['suggestions', 'comment_mentions', 'db_rows']) expect(count(d, t)).toBe(1);

    expect((await d.write('/delete', {})).status).toBe(200);
    expect(deleted).toContain(`previews/${d.id}.svg`); // the dashboard thumbnail goes with the pokki
    for (const t of ['state_json', 'versions', 'comments', 'comment_mentions', 'suggestions', 'db_rows', 'kv', 'asks']) {
      expect(count(d, t)).toBe(0);
    }
    expect(await (await d.call('/delete', 'POST', { ownerDelete: true })).json()).toEqual({ ok: true, alreadyDeleted: true });

    const again = await d.call('/init', 'POST', {
      id: d.id, type: 'doc', title: 'Reborn', writeTokenHash: await sha256Hex('x'), editSecretHash: await sha256Hex('y'),
    });
    expect(again.status).toBe(409);
    expect((await d.call('/get')).status).toBe(404);
  });

  it('mirrors the size of the saved content into the pokki row, so storage is not 0 for a doc without uploads', async () => {
    const id = crypto.randomUUID();
    const d1 = d1For(id, 'free');
    const d = await makeDO('doc', { markdown: 'x'.repeat(5000) }, { DB: d1, MEDIA_BUCKET: { delete: async () => {} } }, id, { ownerId: 'u1' });
    await d.call('/get');
    await new Promise((r) => setTimeout(r, 0)); // the D1 write runs in waitUntil
    const row = d1.db.prepare('SELECT storage_bytes FROM pokkis WHERE id = ?').get(id) as { storage_bytes: number };
    expect(row.storage_bytes).toBeGreaterThanOrEqual(5000);
  });

  it('expiry marks D1 deleted (and drops grants and design links) before wiping; a D1 failure leaves the DO to retry', async () => {
    const id = crypto.randomUUID();
    const d1 = d1For(id, 'free');
    const env = { DB: d1, MEDIA_BUCKET: { delete: async () => {} } };
    const d = await makeDO('doc', { markdown: 'x' }, env, id, { ownerId: 'u1' });
    await d.call('/retention', 'POST', { expiresAt: Date.now() - 1 });

    const batch = d1.batch;
    d1.batch = async () => {
      throw new Error('D1 down');
    };
    await expect(d.instance.alarm()).rejects.toThrow('D1 down');
    expect((await d.call('/get')).status).toBe(200);

    d1.batch = batch;
    await d.instance.alarm();
    expect((await d.call('/get')).status).toBe(404);
    expect(d1.db.prepare('SELECT deleted_at FROM pokkis WHERE id = ?').get(id)).toMatchObject({ deleted_at: expect.any(Number) });
    expect(d1.db.prepare('SELECT COUNT(*) AS n FROM pokki_grants').get()).toEqual({ n: 0 });
    expect(d1.db.prepare('SELECT COUNT(*) AS n FROM design_links').get()).toEqual({ n: 0 });
  });

  it('a keep-forever plan clears the expiry in D1 too', async () => {
    const id = crypto.randomUUID();
    const d1 = d1For(id, 'maker');
    const d = await makeDO('doc', { markdown: 'x' }, { DB: d1 }, id, { ownerId: 'u1' });
    await d.call('/retention', 'POST', { expiresAt: Date.now() - 1 });
    await d.instance.alarm();
    expect((await d.call('/get')).status).toBe(200);
    expect(d1.db.prepare('SELECT expires_at, deleted_at FROM pokkis WHERE id = ?').get(id)).toEqual({ expires_at: null, deleted_at: null });
  });
});

describe('websocket frames', () => {
  it('ignores binary frames: nothing stored, nothing relayed', async () => {
    const d = await makeDO('doc', { markdown: 'x' });
    const viewer = d.connect({ role: 'viewer', name: 'V', clientId: 'v' });
    const other = d.connect({ role: 'editor', name: 'E', clientId: 'e' });
    await d.instance.webSocketMessage(viewer as never, new Uint8Array([1, 2, 3]).buffer);
    expect(count(d, 'yjs_updates')).toBe(0);
    expect(other.sent).toEqual([]);
  });

  it('refuses a state_patch without a baseVersion and re-syncs the sender', async () => {
    const d = await makeDO('doc', { markdown: 'kept' });
    await d.live({ type: 'state_patch', data: { markdown: 'unguarded' } });
    expect(d.sent.map((m) => [m.type, m.code])).toEqual([['error', 'BAD_REQUEST'], ['state_sync', undefined]]);
    expect((await d.get()).data.markdown).toBe('kept');
  });

  it('rotating the edit secret demotes only sockets that used it, and clears writer', async () => {
    const d = await makeDO('doc', { markdown: 'x' });
    const bySecret = d.connect({ role: 'viewer', name: 'Viewer', clientId: 's' });
    const byToken = d.connect({ role: 'viewer', name: 'Viewer', clientId: 't' });
    await d.message(bySecret, { type: 'auth', editSecret: 'edit-secret' });
    await d.message(byToken, { type: 'auth', writeToken: WRITE_TOKEN });
    expect(byToken.att).toMatchObject({ role: 'editor', writer: true });
    await d.write('/secrets/rotate', { editSecretHash: await sha256Hex('new-secret') });
    expect(bySecret.att).toMatchObject({ role: 'viewer', writer: false });
    expect(byToken.att).toMatchObject({ role: 'editor', writer: true });
  });
});

describe('comments', () => {
  it('replies need a top-level parent, cannot be resolved, and do not count as open', async () => {
    const id = crypto.randomUUID();
    const d1 = d1For(id, 'free');
    const d = await makeDO('doc', { markdown: 'x' }, { DB: d1 }, id, { ownerId: 'u1' });
    const top = ((await (await d.write('/comments', { body: 'top' })).json()) as { comment: { id: string; role: string } }).comment;
    expect((await d.write('/comments', { body: 'orphan', parentId: 'nope' })).status).toBe(400);
    const reply = ((await (await d.write('/comments', { body: 'reply', parentId: top.id })).json()) as { comment: { id: string } }).comment;
    expect((await d.write('/comments', { body: 'nested', parentId: reply.id })).status).toBe(400);
    expect((await d.write(`/comments/${reply.id}`, { resolved: true }, 'PATCH')).status).toBe(400);
    await d.settle();
    expect(d1.db.prepare('SELECT open_comments FROM pokkis WHERE id = ?').get(id)).toEqual({ open_comments: 1 });
    // The role comes from how the caller authenticated, not from the body.
    const guest = await d.call('/comments', 'POST', { body: 'hi', author: 'Bot', role: 'agent' });
    expect(((await guest.json()) as { comment: { role: string } }).comment.role).toBe('human');
  });
});

describe('webhooks', () => {
  it('holds a throttled pokki.updated and sends the latest from the alarm', async () => {
    const fetchMock = vi.fn(async () => new Response('ok'));
    vi.stubGlobal('fetch', fetchMock);
    const d = await makeDO('doc', { markdown: 'a' });
    const setAlarm = vi.fn(async () => {});
    storage(d).setAlarm = setAlarm;
    expect((await d.write('/webhook', { url: 'https://hooks.example.com/p', secret: 's'.repeat(16) }, 'PUT')).status).toBe(200);

    let now = 1_000_000;
    vi.spyOn(Date, 'now').mockImplementation(() => now);
    await d.write('/update', { data: { markdown: 'b' } }, 'PATCH');
    now += 1000;
    await d.write('/update', { data: { markdown: 'c' } }, 'PATCH');
    await d.settle();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(setAlarm).toHaveBeenLastCalledWith(1_010_000);

    now = 1_010_000;
    await d.instance.alarm();
    await d.settle();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const body = JSON.parse((fetchMock.mock.calls[1] as unknown as [string, { body: string }])[1].body) as { data: { version: number } };
    expect(body.data.version).toBe(3);
    expect((await d.get()).data.markdown).toBe('c');
    vi.unstubAllGlobals();
  });
});

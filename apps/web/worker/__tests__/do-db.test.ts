import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');
const { VERIFIED_USER_HEADER, encodeVerifiedUser } = await import('../lib/commentIdentity.js');

const user = (id: string, name = id) => ({ [VERIFIED_USER_HEADER]: encodeVerifiedUser({ name, method: 'session', id }) });
const editor = { 'X-Write-Token': WRITE_TOKEN };
type Row = { id: string; author: string | null; authorId: string | null; data: Record<string, unknown> };

describe("pokki.use('db') rules (T-063)", () => {
  it('own rows only: people write their own rows, never someone else\'s; editors manage all', async () => {
    const d = await makeDO('app', undefined);
    const a = await d.call('/db/signups', 'POST', { data: { name: 'Ana', slot: 'mon' } }, user('uA', 'Ana'));
    expect(a.status).toBe(201);
    const row = ((await a.json()) as { row: Row }).row;
    expect(row).toMatchObject({ author: 'Ana', authorId: 'uA', data: { name: 'Ana', slot: 'mon' } });

    expect((await d.call('/db/signups', 'POST', { data: { name: 'anon' } })).status).toBe(403);
    expect((await d.call(`/db/signups/${row.id}`, 'PUT', { data: { name: 'hijack' } }, user('uB'))).status).toBe(403);
    expect((await d.call(`/db/signups/${row.id}`, 'DELETE', undefined, user('uB'))).status).toBe(403);
    expect((await d.call(`/db/signups/${row.id}`, 'PUT', { data: { name: 'Ana', slot: 'tue' } }, user('uA'))).status).toBe(200);

    await d.call('/db/signups', 'POST', { data: { name: 'Ben', slot: 'tue' } }, user('uB', 'Ben'));
    const tue = (await (await d.call('/db/signups?where=' + encodeURIComponent(JSON.stringify({ slot: 'tue' })))).json()) as { rows: Row[] };
    expect(tue.rows.map((r) => r.data.name).sort()).toEqual(['Ana', 'Ben']);

    expect((await d.call(`/db/signups/${row.id}`, 'DELETE', undefined, editor)).status).toBe(200);
    const left = (await (await d.call('/db/signups')).json()) as { rows: Row[] };
    expect(left.rows.map((r) => r.data.name)).toEqual(['Ben']);
  });

  it('owner-only reads and writes, rules set by editors only, and bounded rows', async () => {
    const d = await makeDO('app', undefined);
    expect((await d.call('/db/rules', 'PUT', { votes: { read: 'owner', write: 'signed-in' } }, user('uA'))).status).toBe(403);
    expect((await d.call('/db/rules', 'PUT', { votes: { read: 'everyone', write: 'own' } }, editor)).status).toBe(400);
    expect((await d.call('/db/rules', 'PUT', { votes: { read: 'owner', write: 'signed-in' } }, editor)).status).toBe(200);
    expect((await d.call('/db/votes', 'POST', { data: { pick: 1 } }, user('uA'))).status).toBe(201);
    expect((await d.call('/db/votes', 'GET', undefined, user('uA'))).status).toBe(403);
    expect((await d.call('/db/votes')).status).toBe(403);
    const seen = (await (await d.call('/db/votes', 'GET', undefined, editor)).json()) as { rows: Row[] };
    expect(seen.rows).toHaveLength(1);
    const cols = (await (await d.call('/db', 'GET', undefined, editor)).json()) as { collections: Array<{ name: string; rows: number }> };
    expect(cols.collections).toContainEqual(expect.objectContaining({ name: 'votes', rows: 1, read: 'owner' }));
    // Anyone sees only collections they may read.
    expect(((await (await d.call('/db')).json()) as { collections: unknown[] }).collections).toEqual([]);

    expect((await d.call('/db/votes', 'POST', { data: 'x'.repeat(17 * 1024) }, user('uA'))).status).toBe(400);
    expect((await d.call('/db/Bad Name', 'GET')).status).toBe(400);
  });
});

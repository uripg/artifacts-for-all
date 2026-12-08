import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');

describe('M2 gate fixes', () => {
  it('old versions are readable only with edit rights', async () => {
    const d = await makeDO('doc', { markdown: 'API key: secret' });
    expect((await d.call('/versions/1')).status).toBe(403);
    expect((await d.call('/versions/1', 'GET', undefined, { 'X-Write-Token': WRITE_TOKEN })).status).toBe(200);
  });

  it('X-Base-Version guards any write, including restore', async () => {
    const d = await makeDO('doc', { markdown: 'one' });
    await d.write('/update', { data: { markdown: 'two' } }, 'PATCH');
    const headers = { 'X-Write-Token': WRITE_TOKEN, 'X-Base-Version': '1' };
    const res = await d.call('/versions/1/restore', 'POST', {}, headers);
    expect(res.status).toBe(409);
    expect((await d.get()).data.markdown).toBe('two');
    expect((await d.call('/update', 'PATCH', { data: { markdown: 'x' } }, { ...headers, 'X-Base-Version': 'abc' })).status).toBe(400);
  });

  it('refuses a live browser edit based on a version older than an API write, and re-syncs it', async () => {
    const d = await makeDO('doc', { markdown: 'start' });
    const v1 = (await d.get()).version;
    await d.write('/ops', { ops: [{ op: 'replace', find: 'start', replace: 'agent' }] });
    await d.live({ type: 'state_patch', data: { markdown: 'stale browser copy' }, baseVersion: v1 });
    expect((await d.get()).data.markdown).toBe('agent');
    expect(d.sent.map((m) => m.type)).toEqual(['error', 'state_sync']);
    // Based on the current version, it goes through.
    await d.live({ type: 'state_patch', data: { markdown: 'fresh edit' }, baseVersion: v1 + 1 });
    expect((await d.get()).data.markdown).toBe('fresh edit');
  });

  it("a browser's own checkpoints and saved live edits never make its later edits stale", async () => {
    const d = await makeDO('doc', { markdown: 'a' });
    const v1 = (await d.get()).version;
    await d.live({ type: 'state_patch', data: { markdown: 'b' }, baseVersion: v1, checkpoint: true });
    expect(d.sent.at(-1)).toMatchObject({ type: 'version', version: v1 + 1 });
    await d.live({ type: 'state_patch', data: { markdown: 'c' }, baseVersion: v1 });
    expect((await d.get()).data.markdown).toBe('c');
  });

  it('an agent read saves pending live edits, so writing on the version it saw succeeds', async () => {
    const d = await makeDO('doc', { markdown: 'a' });
    await d.live({ type: 'state_patch', data: { markdown: 'typed' }, baseVersion: (await d.get()).version });
    const seen = (await (await d.call('/get?saveLive=1', 'GET', undefined, { 'X-Write-Token': WRITE_TOKEN })).json()) as { version: number };
    const res = await d.write('/doc/markdown', { markdown: 'typed + agent', baseVersion: seen.version });
    expect(res.status).toBe(200);
    // A reader without edit rights does not create versions.
    const before = (await d.get()).version;
    await d.live({ type: 'state_patch', data: { markdown: 'more' }, baseVersion: before });
    await d.call('/get?saveLive=1');
    expect((await d.get()).version).toBe(before);
  });

  it('ops cannot replace the root or duplicate an id', async () => {
    const d = await makeDO('board', { columns: [{ id: 'todo', title: 'To do' }], cards: [{ id: 'c1', columnId: 'todo', title: 'A' }] });
    expect((await d.write('/ops', { ops: [{ op: 'set', pointer: '', value: { foo: 1 } }] })).status).toBe(400);
    const dup = await d.write('/ops', { ops: [{ op: 'insert', pointer: '/cards/-', value: { id: 'c1', columnId: 'todo', title: 'B' } }] });
    expect(dup.status).toBe(400);
    expect(((await dup.json()) as { error: string }).error).toContain('duplicate id "c1" in /cards');
    expect(((await d.get()).data.cards as unknown[]).length).toBe(1);
  });
});

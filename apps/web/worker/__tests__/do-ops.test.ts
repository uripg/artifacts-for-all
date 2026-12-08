import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO } = await import('./doHarness.js');

const board = {
  columns: [{ id: 'todo', title: 'To do' }, { id: 'done', title: 'Done' }],
  cards: [
    { id: 'c1', columnId: 'todo', title: 'Ship', labels: ['a'] },
    { id: 'c2', columnId: 'todo', title: 'Test' },
  ],
};
type Board = typeof board & { cards: Array<Record<string, unknown>> };

describe('ops endpoint', () => {
  it('applies set, insert, remove and replace in one version and answers only the version', async () => {
    const d = await makeDO('board', board);
    const v1 = (await d.get()).version;
    const res = await d.write('/ops', {
      base: v1,
      ops: [
        { op: 'set', pointer: '/cards/c1/title', value: 'Ship it' },
        { op: 'insert', pointer: '/cards/-', value: { id: 'c3', columnId: 'done', title: 'Docs' } },
        { op: 'insert', pointer: '/cards/c1/labels/0', value: 'urgent' },
        { op: 'remove', pointer: '/cards/c2' },
        { op: 'replace', pointer: '/columns/1/title', find: 'Done', replace: 'Shipped' },
      ],
    });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ version: v1 + 1 });
    const data = (await d.get()).data as unknown as Board;
    expect(data.cards.map((c) => c.id)).toEqual(['c1', 'c3']);
    expect(data.cards[0]).toMatchObject({ title: 'Ship it', labels: ['urgent', 'a'] });
    expect(data.columns[1]!.title).toBe('Shipped');
  });

  it('replace defaults to the doc markdown and the app entry file', async () => {
    const doc = await makeDO('doc', { markdown: 'Hello world' });
    expect((await doc.write('/ops', { ops: [{ op: 'replace', find: 'world', replace: 'there' }] })).status).toBe(200);
    expect((await doc.get()).data.markdown).toBe('Hello there');
    const app = await makeDO('app', { entryFile: 'index.html', files: [{ path: 'index.html', language: 'html', content: '<h1>Hi</h1>' }] });
    expect((await app.write('/ops', { ops: [{ op: 'replace', find: 'Hi', replace: 'Yo' }] })).status).toBe(200);
    expect(((await app.get()).data as { files: Array<{ content: string }> }).files[0]!.content).toBe('<h1>Yo</h1>');
  });

  it('is all or nothing: a bad op or an invalid result leaves the pokki unchanged and names the op', async () => {
    const d = await makeDO('board', board);
    const before = await d.get();
    const bad = await d.write('/ops', {
      ops: [
        { op: 'set', pointer: '/cards/c1/title', value: 'Changed' },
        { op: 'remove', pointer: '/cards/nope' },
      ],
    });
    expect(bad.status).toBe(400);
    expect(((await bad.json()) as { error: string; opIndex: number })).toMatchObject({ opIndex: 1, error: expect.stringContaining('op 1 (remove)') });
    const invalid = await d.write('/ops', { ops: [{ op: 'set', pointer: '/cards/c1/priority', value: 'bogus' }] });
    expect(invalid.status).toBe(400);
    expect(((await invalid.json()) as { error: string }).error).toContain('not valid board data');
    const polluted = await d.write('/ops', { ops: [{ op: 'set', pointer: '/__proto__/x', value: 1 }] });
    expect(polluted.status).toBe(400);
    const after = await d.get();
    expect(after.version).toBe(before.version);
    expect(after.data).toEqual(before.data);
  });

  it('honours the base guard', async () => {
    const d = await makeDO('doc', { markdown: 'a' });
    const v1 = (await d.get()).version;
    await d.write('/ops', { base: v1, ops: [{ op: 'replace', find: 'a', replace: 'b' }] });
    const stale = await d.write('/ops', { base: v1, ops: [{ op: 'replace', find: 'b', replace: 'c' }] });
    expect(stale.status).toBe(409);
    expect((await d.get()).data.markdown).toBe('b');
  });
});

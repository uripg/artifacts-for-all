import { describe, expect, it } from 'vitest';
import { BoardCardSchema, CanvasNodeSchema } from '@afa/shared';
import { freshCopies, POKKI_CLIP_TYPE, readClip, shiftOrder, writeClip } from '../clipboard';

const dt = () => {
  const m = new Map<string, string>();
  return { setData: (k: string, v: string) => void m.set(k, v), getData: (k: string) => m.get(k) ?? '', m } as unknown as DataTransfer & { m: Map<string, string> };
};
const md = (id: string, x = 0) => ({ id, kind: 'markdown' as const, title: id, x, y: 0, width: 100, height: 80, content: `# ${id}` });

describe('pokki clipboard (T-049)', () => {
  it('round-trips items as typed JSON with a plain-text fallback', () => {
    const d = dt();
    writeClip(d, 'canvas-nodes', [md('a'), md('b')], '# a\n\n# b');
    expect(d.m.get('text/plain')).toBe('# a\n\n# b');
    expect(JSON.parse(d.m.get(POKKI_CLIP_TYPE)!)).toMatchObject({ pokki: 1, kind: 'canvas-nodes' });
    expect(readClip(d, 'canvas-nodes', CanvasNodeSchema)?.map((n) => n.id)).toEqual(['a', 'b']);
  });

  it('ignores another kind, foreign text, and items that fail the schema', () => {
    const d = dt();
    writeClip(d, 'canvas-nodes', [md('a')], 'a');
    expect(readClip(d, 'board-cards', BoardCardSchema)).toBeNull();
    const plain = dt();
    plain.setData('text/plain', 'hello');
    expect(readClip(plain, 'canvas-nodes', CanvasNodeSchema)).toBeNull();
    const bad = dt();
    bad.setData(POKKI_CLIP_TYPE, JSON.stringify({ pokki: 1, kind: 'canvas-nodes', items: [{ id: 'x', kind: 'script', src: 'evil' }, md('ok')] }));
    expect(readClip(bad, 'canvas-nodes', CanvasNodeSchema)?.map((n) => n.id)).toEqual(['ok']);
    bad.setData(POKKI_CLIP_TYPE, '{not json');
    expect(readClip(bad, 'canvas-nodes', CanvasNodeSchema)).toBeNull();
  });

  it('pastes copies with fresh unique ids and an offset, and reorders a selection', () => {
    const copies = freshCopies([md('a', 10), md('b')], ['a', 'b'], 32, 32);
    expect(new Set([...copies.map((c) => c.id), 'a', 'b']).size).toBe(4);
    expect(copies[0]).toMatchObject({ x: 42, y: 32, content: '# a' });
    const again = freshCopies(copies, [...copies.map((c) => c.id)], 0, 0);
    expect(again.every((c) => !c.id.includes('-copy-') || c.id.split('-copy-').length === 2)).toBe(true);
    const list = ['a', 'b', 'c', 'd'].map((id) => ({ id }));
    expect(shiftOrder(list, new Set(['b']), 1).map((x) => x.id)).toEqual(['a', 'c', 'b', 'd']);
    expect(shiftOrder(list, new Set(['a', 'b']), 1).map((x) => x.id)).toEqual(['c', 'a', 'b', 'd']);
    expect(shiftOrder(list, new Set(['a']), -1).map((x) => x.id)).toEqual(['a', 'b', 'c', 'd']);
  });
});

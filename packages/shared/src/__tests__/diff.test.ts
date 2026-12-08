import { describe, expect, it } from 'vitest';
import { describeChanges, lineDiff } from '../index.js';

describe('lineDiff', () => {
  it('is empty when nothing changed', () => {
    expect(lineDiff('a\nb', 'a\nb')).toBe('');
  });
  it('shows only changed lines, with the new line number', () => {
    expect(lineDiff('a\nb\nc\nd', 'a\nB\nc\nd\ne')).toBe('@@ L2\n-b\n+B\n@@ L5\n+e');
  });
  it('caps long diffs', () => {
    const a = Array.from({ length: 100 }, (_, i) => `l${i}`).join('\n');
    const b = Array.from({ length: 100 }, (_, i) => `L${i}`).join('\n');
    const out = lineDiff(a, b, 10).split('\n');
    // A hunk header plus 9 changed lines fill the 10-line budget; the rest is counted.
    expect(out.length).toBe(11);
    expect(out.at(-1)).toBe('… 191 more changed lines');
  });
  it('diffs pokkis through their agent view', () => {
    const before = { columns: [{ id: 'todo', title: 'To do' }], cards: [{ id: 'c1', columnId: 'todo', title: 'Ship' }] };
    const after = { columns: [{ id: 'todo', title: 'To do' }], cards: [{ id: 'c1', columnId: 'todo', title: 'Ship it' }] };
    expect(describeChanges('board', before, after)).toBe('@@ L2\n-- Ship {#card-c1}\n+- Ship it {#card-c1}');
  });
});

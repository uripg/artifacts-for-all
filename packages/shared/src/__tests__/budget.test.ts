import { describe, expect, it } from 'vitest';
import { applyBudget } from '../utils.js';

describe('applyBudget', () => {
  it('leaves a read under budget alone', () => {
    expect(applyBudget('a\nb\n', 10, 'hint')).toBe('a\nb\n');
  });

  it('cuts at a line end and says what was left out and how to get it', () => {
    const text = Array.from({ length: 100 }, (_, i) => `line ${i}`).join('\n');
    const out = applyBudget(text, 20, 'Read one part: pokki get X --path <address>');
    const lines = out.trimEnd().split('\n');
    expect(lines.at(-1)).toMatch(/^… cut at --budget 20: about \d+ more tokens \(\d+ lines\) left out\. Read one part: pokki get X --path <address>$/);
    expect(lines.slice(0, -1).every((l) => /^line \d+$/.test(l))).toBe(true);
    expect(lines.slice(0, -1).join('\n').length).toBeLessThanOrEqual(80);
  });

  it('closes a fence it cut open, and cuts one huge line mid-line', () => {
    const fenced = applyBudget('```js\n' + 'x = 1\n'.repeat(50) + '```\n', 10, 'h');
    expect(fenced.split('\n').filter((l) => l === '```')).toHaveLength(1);
    expect(applyBudget('y'.repeat(1000), 10, 'h').startsWith('y'.repeat(40) + '\n… cut')).toBe(true);
  });
});

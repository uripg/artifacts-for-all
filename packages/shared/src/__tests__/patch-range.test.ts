import { describe, expect, it } from 'vitest';
import { PatchRequestSchema } from '../types.js';
import { parseLoc, replaceLines } from '../utils.js';

describe('range patches', () => {
  it('parses a loc and replaces or deletes lines', () => {
    expect(parseLoc('src/index.html:L12-L30')).toEqual({ filePath: 'src/index.html', lineStart: 12, lineEnd: 30 });
    expect(parseLoc('index.html:12')).toBeNull();
    expect(replaceLines('a\nb\nc', 2, 2, 'B1\nB2')).toEqual({ ok: true, text: 'a\nB1\nB2\nc' });
    expect(replaceLines('a\nb\nc', 1, 2, '')).toEqual({ ok: true, text: 'c' });
    expect(replaceLines('a\r\nb\r\nc', 2, 2, 'B1\nB2')).toEqual({ ok: true, text: 'a\r\nB1\r\nB2\r\nc' });
    expect(replaceLines('a\r\nb', 2, 2, 'B')).toEqual({ ok: true, text: 'a\r\nB' });
    expect(replaceLines('a', 2, 3, 'x').ok).toBe(false);
  });

  it('needs find or range, and a base version with a range', () => {
    expect(PatchRequestSchema.safeParse({ range: 'a.html:L1-L2', replace: 'x' }).success).toBe(false);
    expect(PatchRequestSchema.safeParse({ range: 'a.html:L1-L2', replace: 'x', baseVersion: 3 }).success).toBe(true);
    expect(PatchRequestSchema.safeParse({ find: 'a', range: 'a.html:L1-L2', replace: 'x', baseVersion: 3 }).success).toBe(false);
    expect(PatchRequestSchema.safeParse({ replace: 'x' }).success).toBe(false);
  });
});

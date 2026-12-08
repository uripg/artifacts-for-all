import { describe, expect, it } from 'vitest';
import { scopedKey } from '../pageRuntime.js';

describe('page runtime scopes (T-061)', () => {
  it('keeps app keys as they are and prefixes node and slide keys', () => {
    expect(scopedKey('', 'count')).toBe('count');
    expect(scopedKey('node-n1', 'count')).toBe('node-n1/count');
    expect(scopedKey('slide-s2', 'count')).not.toBe(scopedKey('node-n1', 'count'));
  });
});

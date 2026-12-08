import { describe, expect, it } from 'vitest';
import { forwardableKey } from '../keyBridge.js';

const k = (key: string, m: Partial<{ ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean }> = {}) => ({
  key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...m,
});

describe('sandbox key allow-list (T-046)', () => {
  it('forwards undo, redo, the palette, Escape and ? but never plain typing', () => {
    for (const e of [k('z', { metaKey: true }), k('Z', { ctrlKey: true, shiftKey: true }), k('y', { ctrlKey: true }), k('k', { metaKey: true }), k('Escape'), k('?', { shiftKey: true })]) {
      expect(forwardableKey(e, false, false)).toBe(true);
    }
    for (const e of [k('a'), k('p'), k('Enter'), k(' '), k('Backspace'), k('Delete'), k('s', { metaKey: true }), k('w', { ctrlKey: true }), k('ArrowUp', { altKey: true }), k('z', { ctrlKey: true, altKey: true })]) {
      expect(forwardableKey(e, false, false)).toBe(false);
    }
  });

  it('adds the picker keys only while picking, and forwards nothing typed in a field', () => {
    for (const e of [k('p'), k('c'), k('e'), k('Enter'), k('ArrowUp', { altKey: true }), k('ArrowRight', { altKey: true })]) {
      expect(forwardableKey(e, false, true)).toBe(true);
    }
    expect(forwardableKey(k('z', { metaKey: true }), true, true)).toBe(false);
    expect(forwardableKey(k('Escape'), true, true)).toBe(false);
  });

  it('is self-contained, so the sandbox can inline its source', () => {
    const inlined = new Function(`return (${forwardableKey.toString()})`)() as typeof forwardableKey;
    expect(inlined(k('z', { ctrlKey: true }), false, false)).toBe(true);
  });
});

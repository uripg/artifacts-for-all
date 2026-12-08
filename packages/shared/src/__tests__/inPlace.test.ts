import { describe, expect, it } from 'vitest';
import { applyInPlaceEdit } from '../inPlace.js';

const src = ['<main>', '  <h1 class="t">Hello &amp; welcome</h1>', '  <p>One</p><p>Two</p>', '  <p>Same</p> <span>Same</span>', '</main>'].join('\n');
const base = { tag: 'h1', lineStart: 2, lineEnd: 2, oldHtml: 'Hello &amp; welcome', oldText: 'Hello & welcome' };

describe('applyInPlaceEdit', () => {
  it('retypes text on its source lines, escaping what the person typed', () => {
    const r = applyInPlaceEdit(src, { ...base, newText: 'Hi <you> & co' });
    expect(r).toEqual({ ok: true, text: src.replace('Hello &amp; welcome', 'Hi &lt;you&gt; &amp; co') });
  });

  it('sets inline style on the one start tag, merging what is there', () => {
    const r = applyInPlaceEdit(src, { ...base, newText: base.oldText, style: { color: '#d00' } });
    expect(r.ok && r.text.split('\n')[1]).toBe('  <h1 class="t" style="color: #d00">Hello &amp; welcome</h1>');
    const again = applyInPlaceEdit((r as { text: string }).text, { ...base, newText: base.oldText, style: { 'font-size': '20px' } });
    expect(again.ok && again.text.split('\n')[1]).toBe('  <h1 class="t" style="color: #d00; font-size: 20px">Hello &amp; welcome</h1>');
  });

  it('refuses what it cannot place exactly, with a hint', () => {
    const twice = applyInPlaceEdit(src, { tag: 'p', lineStart: 4, lineEnd: 4, oldHtml: 'Same', oldText: 'Same', newText: 'New' });
    expect(twice).toEqual({ ok: false, error: 'That text appears 2 times in its source lines; edit the source or ask the agent.' });
    const scripted = applyInPlaceEdit(src, { ...base, oldHtml: 'Made by JS', oldText: 'Made by JS', newText: 'x' });
    expect(scripted.ok).toBe(false);
    const style = applyInPlaceEdit(src, { tag: 'p', lineStart: 3, lineEnd: 3, oldHtml: 'One', oldText: 'One', newText: 'One', style: { color: 'red' } });
    expect(style).toMatchObject({ ok: false, error: expect.stringContaining('Several <p>') });
    expect(applyInPlaceEdit(src, { ...base, newText: 'x', lineStart: 9, lineEnd: 9 }).ok).toBe(false);
    expect(applyInPlaceEdit(src, { ...base, newText: base.oldText, style: { color: 'red;background:url(x)' } }).ok).toBe(false);
  });
});

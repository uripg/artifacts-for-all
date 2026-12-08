import { describe, expect, it } from 'vitest';
import { applyInPlaceEdit } from '../inPlace.js';

const src = ['<main>', '  <h1 class="t">Hello &amp; welcome</h1>', '  <p>One</p><p>Two</p>', '  <p>Same</p> <p>Same</p>', '</main>'].join('\n');
const base = { tag: 'h1', lineStart: 2, lineEnd: 2, oldHtml: 'Hello &amp; welcome', oldText: 'Hello & welcome' };
const line = (r: ReturnType<typeof applyInPlaceEdit>, n: number) => (r.ok ? r.text.split('\n')[n - 1] : r.error);

describe('applyInPlaceEdit', () => {
  it('retypes text on its source lines, escaping what the person typed', () => {
    const r = applyInPlaceEdit(src, { ...base, newText: 'Hi <you> & "co"' });
    expect(r).toEqual({ ok: true, text: src.replace('Hello &amp; welcome', 'Hi &lt;you&gt; &amp; "co"') });
  });

  it('places edits on the one element whose text matches, never in attributes', () => {
    const p = { tag: 'p', lineStart: 3, lineEnd: 3, oldHtml: 'Two', oldText: 'Two' };
    expect(line(applyInPlaceEdit(src, { ...p, newText: 'Deux' }), 3)).toBe('  <p>One</p><p>Deux</p>');
    expect(line(applyInPlaceEdit(src, { ...p, newText: 'Two', style: { color: 'red' } }), 3)).toBe('  <p>One</p><p style="color: red">Two</p>');
    const attr = '<p title="Hi">H&#105;</p>';
    expect(applyInPlaceEdit(attr, { tag: 'p', lineStart: 1, lineEnd: 1, oldHtml: 'Hi', oldText: 'Hi', newText: 'Bye' }).ok).toBe(false);
  });

  it('sets inline style, keeping what is there and replacing only plain earlier values', () => {
    const r = applyInPlaceEdit(src, { ...base, newText: base.oldText, style: { color: '#d00' } });
    expect(line(r, 2)).toBe('  <h1 class="t" style="color: #d00">Hello &amp; welcome</h1>');
    const again = applyInPlaceEdit((r as { text: string }).text, { ...base, newText: base.oldText, style: { color: '#00f', 'font-size': '20px' } });
    expect(line(again, 2)).toBe('  <h1 class="t" style="color: #00f; font-size: 20px">Hello &amp; welcome</h1>');
    const bg = `<p style="background:url('data:image/png;base64,AA');color:red">x</p>`;
    expect(line(applyInPlaceEdit(bg, { tag: 'p', lineStart: 1, lineEnd: 1, oldHtml: 'x', oldText: 'x', newText: 'x', style: { color: '#00f' } }), 1)).toBe(
      `<p style="background:url('data:image/png;base64,AA'); color: #00f">x</p>`,
    );
  });

  it('refuses what it cannot place exactly, with a hint', () => {
    const twice = applyInPlaceEdit(src, { tag: 'p', lineStart: 4, lineEnd: 4, oldHtml: 'Same', oldText: 'Same', newText: 'New' });
    expect(twice).toEqual({ ok: false, error: 'That text appears 2 times in its source lines; edit the source or ask the agent.' });
    expect(applyInPlaceEdit(src, { ...base, oldHtml: 'Made by JS', oldText: 'Made by JS', newText: 'x' }).ok).toBe(false);
    expect(applyInPlaceEdit(src, { ...base, newText: 'x', lineStart: 9, lineEnd: 9 }).ok).toBe(false);
    expect(applyInPlaceEdit(src, { ...base, newText: base.oldText, style: { color: 'red;background:url(x)' } }).ok).toBe(false);
    expect(applyInPlaceEdit(src, { ...base, tag: '(' , newText: 'x' }).ok).toBe(false);
    expect(applyInPlaceEdit('<p style=color:red>x</p>', { tag: 'p', lineStart: 1, lineEnd: 1, oldHtml: 'x', oldText: 'x', newText: 'x', style: { color: 'blue' } }).ok).toBe(false);
    // Implicitly closed elements have no end tag to anchor on.
    expect(applyInPlaceEdit('<ul>\n<li>one\n<li>two\n</ul>', { tag: 'li', lineStart: 2, lineEnd: 2, oldHtml: 'one\n', oldText: 'one\n', newText: 'x' }).ok).toBe(false);
  });
});

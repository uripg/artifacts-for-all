import { describe, expect, it } from 'vitest';
import { stampCached, stampSourceLocations } from '../lib/sourceLoc.js';

const strip = (s: string) => s.replace(/ data-pk-loc="[^"]*"/g, '');

describe('stampSourceLocations', () => {
  it('stamps written elements with their lines and changes nothing else', () => {
    const html = [
      '<!doctype html>',
      '<html><head><title>x</title><script>var a = "<p>";</script></head>',
      '<body>',
      '  <main class="m">',
      '    <h1>Hello <b>there</b></h1>',
      '    <img src="a.png" alt="">',
      '    <br/>',
      '  </main>',
      '</body></html>',
    ].join('\n');
    const out = stampSourceLocations(html, 'index.html');
    expect(strip(out)).toBe(html);
    expect(out).toContain('<main data-pk-loc="index.html:L4-L8" class="m">');
    expect(out).toContain('<h1 data-pk-loc="index.html:L5-L5">Hello <b data-pk-loc="index.html:L5-L5">there</b></h1>');
    expect(out).toContain('<img data-pk-loc="index.html:L6-L6" src="a.png" alt="">');
    expect(out).toContain('<br data-pk-loc="index.html:L7-L7"/>');
    expect(out).toContain('<body data-pk-loc="index.html:L3-L9">');
    // Strings inside scripts are not elements; head tags are skipped.
    expect(out).toContain('var a = "<p>";');
    expect(out).not.toMatch(/<(title|script|html|head)[^>]*data-pk-loc/);
  });

  it('works on fragments, skips invented elements, and keeps an existing stamp', () => {
    const out = stampSourceLocations('<div>\n  <tr><td>cell</td></tr>\n</div>\n<p data-pk-loc="keep">x</p>', 'node-n1');
    expect(out).toContain('<div data-pk-loc="node-n1:L1-L3">');
    expect(out).toContain('<p data-pk-loc="keep">');
    expect(strip(out)).toBe('<div>\n  <tr><td>cell</td></tr>\n</div>\n<p>x</p>');
  });

  it('never lands inside an unquoted attribute value', () => {
    expect(stampSourceLocations('<a href=x/>y</a>', 'f')).toBe('<a data-pk-loc="f:L1-L1" href=x/>y</a>');
    expect(stampSourceLocations('<DIV id=a>y</DIV>', 'f')).toBe('<DIV data-pk-loc="f:L1-L1" id=a>y</DIV>');
  });

  it('stamps only the start tag lines of elements closed implicitly', () => {
    const out = stampSourceLocations('<ul>\n<li>one\n<li>two\n</ul>', 'f');
    expect(out).toContain('<li data-pk-loc="f:L2-L2">one');
    expect(out).toContain('<ul data-pk-loc="f:L1-L4">');
  });

  it('re-stamps when a live edit bumps the view revision', () => {
    expect(stampCached('t@v1r1/f', '<p>a</p>', 'f')).toContain('>a<');
    expect(stampCached('t@v1r2/f', '<p>b</p>', 'f')).toContain('>b<');
  });

  it('escapes the file name', () => {
    expect(stampSourceLocations('<p>x</p>', 'a"b.html')).toBe('<p data-pk-loc="a&quot;b.html:L1-L1">x</p>');
  });

  it('stamps a large page in linear time (M5 re-check)', () => {
    const html = '<div><span>x</span></div>\n'.repeat(20_000);
    const t0 = performance.now();
    const out = stampSourceLocations(html, 'index.html');
    expect(performance.now() - t0).toBeLessThan(3000);
    expect(out.replace(/ data-pk-loc="[^"]*"/g, '')).toBe(html);
    expect(out).toContain('<span data-pk-loc="index.html:L20000-L20000">');
  });
});

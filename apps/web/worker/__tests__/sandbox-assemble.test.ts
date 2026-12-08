import { describe, expect, it } from 'vitest';
import { buildAppHtml } from '../routes/sandbox.js';

describe('app sandbox assembly', () => {
  it("keeps $' and $& in unlinked scripts and styles as written", () => {
    const js = "el.textContent = '$' + price; const all = '$&';";
    const css = ".a::before { content: '$'; }";
    const html = buildAppHtml({
      entryFile: 'index.html',
      files: [
        { path: 'index.html', content: '<!doctype html><html><head><title>x</title></head><body><p>hi</p></body></html>', language: 'html' },
        { path: 'app.js', content: js, language: 'js' },
        { path: 'styles.css', content: css, language: 'css' },
      ],
      presets: [],
    } as never);
    expect(html).toContain(js);
    expect(html).toContain(css);
    expect(html.match(/<\/body>/g)).toHaveLength(1);
    expect(html.match(/<\/head>/g)).toHaveLength(1);
  });
});

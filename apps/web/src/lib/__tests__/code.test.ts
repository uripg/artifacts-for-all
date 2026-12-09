import { describe, expect, it } from 'vitest';
import { highlightSegments } from '../code/highlight';
import { formatCode } from '../code/format';
import { loadLanguage, resolveLang } from '../code/languages';

describe('resolveLang', () => {
  it('takes names, extensions and paths', () => {
    expect(resolveLang('typescript')).toBe('ts');
    expect(resolveLang('src/a/Main.TSX')).toBe('tsx');
    expect(resolveLang('styles.css')).toBe('css');
    expect(resolveLang('yml')).toBe('yaml');
  });
  it('falls back to plain text', () => {
    expect(resolveLang('text')).toBe('text');
    expect(resolveLang('Makefile')).toBe('text');
    expect(resolveLang(undefined)).toBe('text');
  });
});

describe('highlightSegments', () => {
  it('classes tokens and keeps every character', async () => {
    const code = 'const n = 42; // hi\nreturn "x";';
    const support = await loadLanguage('js');
    const segs = highlightSegments(code, support!);
    expect(segs.map((s) => s.text).join('')).toBe(code);
    expect(segs.find((s) => s.text === 'const')?.cls).toContain('tok-keyword');
    expect(segs.find((s) => s.text === '42')?.cls).toContain('tok-number');
    expect(segs.find((s) => s.text.startsWith('// hi'))?.cls).toContain('tok-comment');
    expect(segs.find((s) => s.text === '"x"')?.cls).toContain('tok-string');
  });
  it('highlights css and html with embedded css', async () => {
    const css = highlightSegments('.a{color:red}', (await loadLanguage('css'))!);
    expect(css.map((s) => s.text).join('')).toBe('.a{color:red}');
    expect(css.some((s) => s.cls.includes('tok-propertyName'))).toBe(true);
    const html = '<style>.a{color:red}</style><p class="x">hi</p>';
    const segs = highlightSegments(html, (await loadLanguage('html'))!);
    expect(segs.map((s) => s.text).join('')).toBe(html);
    expect(segs.some((s) => s.cls.includes('tok-propertyName'))).toBe(true);
  });
});

describe('formatCode', () => {
  it('formats minified css, html, js and json', async () => {
    expect(await formatCode('.a{color:red;margin:0 auto}', 'css')).toBe('.a {\n  color: red;\n  margin: 0 auto;\n}\n');
    // html formatting reaches into embedded css and js
    expect(await formatCode('<style>.a{color:red}</style><script>let a=1</script>', 'html')).toBe('<style>\n  .a {\n    color: red;\n  }\n</style>\n<script>\n  let a = 1;\n</script>\n');
    expect(await formatCode('const a={b:1,c:[1,2]}', 'js')).toBe('const a = { b: 1, c: [1, 2] };\n');
    expect(await formatCode('{"a":1,"b":[1,2]}', 'json')).toBe('{ "a": 1, "b": [1, 2] }\n');
  });
  it('reports a one-line error with the line number when code does not parse', async () => {
    await expect(formatCode('const a = ;', 'js')).rejects.toThrow(/^Line 1: /);
  });
});

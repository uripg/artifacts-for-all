import { describe, expect, it } from 'vitest';
import { renderPreviewSvg } from '../lib/preview.js';

const SAMPLES: Record<string, unknown> = {
  doc: { markdown: '# Plan\n\nSome *text* here.\n\n- one\n- two\n\n```ts\nconst a = 1;\n```' },
  sheet: { sheets: [{ id: 's', name: 'S', cells: { A1: { v: 'Name' }, B1: { v: 12 }, C2: { f: '=B1*2' } } }] },
  slides: { theme: 'indigo', slides: [{ id: '1', elements: [{ id: 'a', kind: 'text', x: 5, y: 10, w: 80, h: 20, text: 'Hello', fontSize: 40 }, { id: 'b', kind: 'bullets', x: 5, y: 40, w: 80, h: 40, items: ['a', 'b'] }] }, { id: '2', title: 'Two', elements: [] }] },
  app: { entryFile: 'index.html', files: [{ path: 'index.html', content: '<title>T</title><h1>Counter</h1><p>Count things</p><button>Add</button><script>alert(1)</script>' }] },
  dashboard: { widgets: [{ id: 'k', kind: 'kpi', title: 'MRR', value: '$12k', delta: '+4%', trend: 'up' }, { id: 'c', kind: 'chart', title: 'Growth', chartType: 'line', datasetId: 'd', xKey: 'x', yKeys: ['y'] }], datasets: [{ id: 'd', name: 'd', rows: [{ x: 1, y: 2 }, { x: 2, y: 5 }, { x: 3, y: 3 }] }] },
  review: { summary: 'Fix', files: [{ path: 'src/a.ts', status: 'modified', oldContent: 'a\nb', newContent: 'a\nc' }] },
  board: { columns: [{ id: 'c1', title: 'Todo' }], cards: [{ id: 'k1', columnId: 'c1', title: 'Ship it', priority: 'high', labels: ['api'] }] },
  form: { mode: 'poll', description: 'Pick one', fields: [{ id: 'f', kind: 'single_choice', label: 'Color', options: ['Red', 'Blue'] }] },
  canvas: { nodes: [{ id: 'n1', kind: 'shape', x: 0, y: 0, width: 200, height: 80, label: 'API' }, { id: 'n2', kind: 'markdown', x: 300, y: 100, width: 200, height: 100, content: 'note' }], edges: [{ id: 'e', source: 'n1', target: 'n2' }] },
  'design-system': { tokens: [{ id: 'brand', type: 'color', value: '#4f46e5' }, { id: 'alias', alias: 'brand', type: 'color' }], components: [] },
};

describe('renderPreviewSvg', () => {
  for (const [type, data] of Object.entries(SAMPLES)) {
    it('draws a ' + type + ' as a standalone svg', () => {
      const svg = renderPreviewSvg(type as never, data);
      expect(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"')).toBe(true);
      expect(svg.endsWith('</svg>')).toBe(true);
      expect(svg).not.toMatch(/<script|onload=|javascript:/i);
    });
  }

  it('escapes what users wrote and drops unsafe colors', () => {
    const svg = renderPreviewSvg('doc', { markdown: '# <img src=x onerror=alert(1)> & "q"' });
    expect(svg).not.toContain('<img');
    expect(svg).toContain('&lt;img');
    const ds = renderPreviewSvg('design-system', { tokens: [{ id: 'x', type: 'color', value: 'red" onload="alert(1)' }] });
    expect(ds).not.toContain('onload');
  });

  it('uses an app\'s own thumbnail only when it is a base64 raster image', () => {
    const app = (content: string) => renderPreviewSvg('app', { entryFile: 'index.html', files: [{ path: 'index.html', content: '<meta name="pokki:thumbnail" content="' + content + '"><h1>Hi</h1>' }] });
    expect(app('data:image/jpeg;base64,aGVsbG8=')).toContain('<image href="data:image/jpeg;base64,aGVsbG8="');
    for (const bad of ['https://evil.test/x.png', 'data:image/svg+xml;base64,PHN2Zz4=']) expect(app(bad)).not.toContain('<image');
    expect(app('data:image/png;base64,aA" onload="alert(1)')).not.toContain('onload');
  });

  it('reads a doc saved only as editor JSON', () => {
    const json = { type: 'doc', content: [{ type: 'heading', attrs: { level: 1 }, content: [{ type: 'text', text: 'From JSON' }] }, { type: 'paragraph', content: [{ type: 'text', text: 'body line' }] }] };
    const svg = renderPreviewSvg('doc', { markdown: '', json });
    expect(svg).toContain('From JSON');
    expect(svg).toContain('body line');
  });

  it('does not throw on empty or odd data', () => {
    for (const type of Object.keys(SAMPLES)) {
      expect(() => renderPreviewSvg(type as never, {})).not.toThrow();
      expect(() => renderPreviewSvg(type as never, null)).not.toThrow();
      expect(() => renderPreviewSvg(type as never, { nodes: 'x', slides: 3, sheets: [null] })).not.toThrow();
    }
  });
});

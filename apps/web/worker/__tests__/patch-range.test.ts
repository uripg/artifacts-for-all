import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO } = await import('./doHarness.js');

const app = {
  entryFile: 'index.html',
  files: [{ path: 'index.html', language: 'html', content: '<body>\n<h1>Old title</h1>\n<p>Keep</p>\n</body>' }],
  presets: [],
};

describe('patch --range', () => {
  it('replaces the source lines of a picked element', async () => {
    const d = await makeDO('app', app);
    const res = await d.write('/patch', { range: 'index.html:L2-L2', replace: '<h1>New title</h1>', baseVersion: 1 });
    expect(res.status).toBe(200);
    const { data, version } = await d.get();
    expect(version).toBe(2);
    expect((data.files as Array<{ content: string }>)[0]!.content).toBe('<body>\n<h1>New title</h1>\n<p>Keep</p>\n</body>');
  });

  it('refuses a stale range with what changed since, and a range past the end', async () => {
    const d = await makeDO('app', app);
    await d.write('/patch', { find: 'Keep', replace: 'Kept', baseVersion: 1 });
    const stale = await d.write('/patch', { range: 'index.html:L2-L2', replace: '<h1>x</h1>', baseVersion: 1 });
    expect(stale.status).toBe(409);
    const body = (await stale.json()) as { code: string; changedSince: string };
    expect(body.code).toBe('VERSION_CONFLICT');
    expect(body.changedSince).toContain('Kept');
    const past = await d.write('/patch', { range: 'index.html:L9-L12', replace: 'x', baseVersion: 2 });
    expect(past.status).toBe(409);
    expect(((await past.json()) as { error: string }).error).toContain('outside the file (4 lines)');
  });

  it('patches canvas HTML nodes and HTML slides by their loc', async () => {
    const canvas = await makeDO('canvas', {
      pages: [],
      edges: [],
      nodes: [{ id: 'n1', kind: 'html', title: 'H', html: '<div>\n<b>a</b>\n</div>', x: 0, y: 0, width: 10, height: 10 }],
    });
    expect((await canvas.write('/patch', { range: 'node-n1:L2-L2', replace: '<b>b</b>', baseVersion: 1 })).status).toBe(200);
    expect(((await canvas.get()).data.nodes as Array<{ html: string }>)[0]!.html).toBe('<div>\n<b>b</b>\n</div>');

    const slides = await makeDO('slides', { slides: [{ id: 's1', title: 'S', layout: 'blank', elements: [], html: '<h2>one</h2>' }] });
    expect((await slides.write('/patch', { range: 'slide-s1:L1-L1', replace: '<h2>two</h2>', baseVersion: 1 })).status).toBe(200);
    expect(((await slides.get()).data.slides as Array<{ html: string }>)[0]!.html).toBe('<h2>two</h2>');
    expect((await slides.write('/patch', { range: 'slide-nope:L1-L1', replace: 'x', baseVersion: 2 })).status).toBe(404);
  });
});

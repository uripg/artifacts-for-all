import { describe, expect, it, vi } from 'vitest';
import { applyInPlaceEdit } from '@afa/shared';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');

const html = '<body>\n<h1>Old title</h1>\n<p>Body</p>\n</body>';
const app = (content: string) => ({ entryFile: 'index.html', files: [{ path: 'index.html', language: 'html', content }], presets: [] });
const retitle = (src: string) => {
  const r = applyInPlaceEdit(src, { lineStart: 2, lineEnd: 2, tag: 'h1', oldHtml: 'Old title', oldText: 'Old title', newText: 'New title' });
  if (!r.ok) throw new Error(r.error);
  return r.text;
};

describe('edit in place: the save path', () => {
  it('saves a retyped element as a new version with its own history line', async () => {
    const d = await makeDO('app', app(html));
    await d.live({ type: 'state_patch', data: app(retitle(html)), baseVersion: 1, checkpoint: true, message: 'Edited <h1> in index.html in place' });
    const after = await d.get();
    expect(after.version).toBe(2);
    expect((after.data.files as Array<{ content: string }>)[0]!.content).toContain('<h1>New title</h1>');
    const versions = (await (await d.call('/versions', 'GET', undefined, { 'X-Write-Token': WRITE_TOKEN })).json()) as {
      versions: Array<{ version: number; message: string }>;
    };
    expect(versions.versions.find((v) => v.version === 2)?.message).toBe('Edited <h1> in index.html in place');
  });

  it('conflicts cleanly with an agent edit: the stale edit is refused, the agent edit kept', async () => {
    const d = await makeDO('app', app(html));
    await d.write('/patch', { find: 'Body', replace: 'Agent body', baseVersion: 1 });
    d.sent.length = 0;
    await d.live({ type: 'state_patch', data: app(retitle(html)), baseVersion: 1, checkpoint: true, message: 'Edited in place' });
    const after = await d.get();
    expect(after.version).toBe(2);
    const content = (after.data.files as Array<{ content: string }>)[0]!.content;
    expect(content).toContain('Agent body');
    expect(content).toContain('Old title');
    // The editor is re-synced to the agent's version.
    expect(d.sent.some((m) => m.type === 'state_sync' || m.type === 'init')).toBe(true);
  });
});

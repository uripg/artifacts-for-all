import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO } = await import('./doHarness.js');

describe('live edits', () => {
  it('bump viewRev without a new version, so the cached agent view is replaced', async () => {
    const d = await makeDO('doc', { markdown: 'one' });
    const before = await d.get();
    await d.live({ type: 'state_patch', data: { markdown: 'two' }, title: 'Renamed', baseVersion: before.version });
    const after = await d.get();
    expect(after.version).toBe(before.version);
    expect(after.viewRev).toBeGreaterThan(before.viewRev);
    expect(after.data.markdown).toBe('two');
  });
});

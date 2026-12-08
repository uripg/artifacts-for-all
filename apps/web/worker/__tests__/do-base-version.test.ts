import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO } = await import('./doHarness.js');

type Conflict = { code: string; version: number; changedSince: string | null };

describe('base version guard', () => {
  for (const [route, method, body] of [
    ['/update', 'PATCH', { data: { markdown: 'agent text' } }],
    ['/doc/markdown', 'POST', { markdown: 'agent text' }],
    ['/patch', 'POST', { find: 'human', replace: 'agent' }],
  ] as const) {
    it(`${route}: current base writes, stale base is refused and writes nothing, no base works as before`, async () => {
      const d = await makeDO('doc', { markdown: 'human text' });
      const v1 = (await d.get()).version;

      const ok = await d.write(route, { ...body, baseVersion: v1 }, method);
      expect(ok.status).toBe(200);
      const v2 = (await d.get()).version;
      expect(v2).toBe(v1 + 1);

      // A human edits in between (v3); a write based on v2 must not clobber it.
      await d.write('/update', { data: { markdown: 'human text again' } }, 'PATCH');
      const stale = await d.write(route, { ...body, baseVersion: v2 }, method);
      expect(stale.status).toBe(409);
      const err = (await stale.json()) as Conflict;
      expect(err.code).toBe('VERSION_CONFLICT');
      expect(err.version).toBe(v2 + 1);
      expect(err.changedSince).toContain('+human text again');
      const after = await d.get();
      expect(after.version).toBe(v2 + 1);
      expect(after.data.markdown).toBe('human text again');

      const free = await d.write(route, body, method);
      expect(free.status).toBe(200);
    });
  }

  it('treats live browser edits as newer, saving them as a version first', async () => {
    const d = await makeDO('doc', { markdown: 'start' });
    const v1 = (await d.get()).version;
    await d.live({ type: 'state_patch', data: { markdown: 'typed by a person' }, baseVersion: v1 });
    const res = await d.write('/doc/markdown', { markdown: 'agent', baseVersion: v1 });
    expect(res.status).toBe(409);
    const err = (await res.json()) as Conflict;
    expect(err.version).toBe(v1 + 1);
    expect((await d.get()).data.markdown).toBe('typed by a person');
    // Re-read and retry against the saved version succeeds.
    expect((await d.write('/doc/markdown', { markdown: 'agent', baseVersion: err.version })).status).toBe(200);
  });
});

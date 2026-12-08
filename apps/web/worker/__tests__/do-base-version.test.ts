import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');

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

  describe('merging over edits that left the target alone', () => {
    const plan = 'Step 1: book the room\nStep 2: send the invite\nStatus: draft';

    it('patch: lands on the newer version when someone else changed other text', async () => {
      const d = await makeDO('doc', { markdown: plan });
      const v1 = (await d.get()).version;
      await d.write('/patch', { find: 'Step 1:', replace: 'Step one:' });
      const res = await d.write('/patch', { find: 'draft', replace: 'ready', baseVersion: v1 });
      expect(res.status).toBe(200);
      const body = (await res.json()) as { version: number; mergedOver?: number };
      expect(body).toMatchObject({ version: v1 + 2, mergedOver: v1 });
      expect((await d.get()).data.markdown).toBe('Step one: book the room\nStep 2: send the invite\nStatus: ready');
    });

    it('patch: still refuses when the other edit touched the same text, or the text is no longer unique', async () => {
      const d = await makeDO('doc', { markdown: plan });
      const v1 = (await d.get()).version;
      await d.write('/patch', { find: 'draft', replace: 'in review' });
      expect((await d.write('/patch', { find: 'draft', replace: 'ready', baseVersion: v1 })).status).toBe(409);

      const e = await makeDO('doc', { markdown: plan });
      const w1 = (await e.get()).version;
      await e.write('/patch', { find: 'Step 2: send the invite', replace: 'Step 2: send the invite (draft)' });
      expect((await e.write('/patch', { find: 'draft', replace: 'ready', baseVersion: w1 })).status).toBe(409);
      expect((await e.get()).data.markdown).toContain('Status: draft');
    });

    it('patch: merges when the base comes as the X-Base-Version header, as the CLI sends it', async () => {
      const d = await makeDO('doc', { markdown: plan });
      const v1 = (await d.get()).version;
      await d.write('/patch', { find: 'Step 1:', replace: 'Step one:' });
      const asCli = (body: unknown) => d.call('/patch', 'POST', body, { 'X-Write-Token': WRITE_TOKEN, 'X-Base-Version': String(v1) });
      const res = await asCli({ find: 'draft', replace: 'ready', baseVersion: v1 });
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({ mergedOver: v1 });
      // the same text again is gone now, so a stale header still refuses
      expect((await asCli({ find: 'draft', replace: 'done' })).status).toBe(409);
      // other routes keep the header guard
      expect((await d.call('/doc/markdown', 'POST', { markdown: 'x' }, { 'X-Write-Token': WRITE_TOKEN, 'X-Base-Version': String(v1) })).status).toBe(409);
    });

    it('patch: --all and line ranges never merge', async () => {
      const d = await makeDO('doc', { markdown: plan });
      const v1 = (await d.get()).version;
      await d.write('/patch', { find: 'Step 1:', replace: 'Step one:' });
      expect((await d.write('/patch', { find: 'draft', replace: 'ready', all: true, baseVersion: v1 })).status).toBe(409);
    });

    it('patch: merges inside an app file', async () => {
      const d = await makeDO('app', { entryFile: 'index.html', files: [{ path: 'index.html', content: '<h1>Hi</h1><p>draft</p>', language: 'html' }] });
      const v1 = (await d.get()).version;
      await d.write('/patch', { find: '<h1>Hi</h1>', replace: '<h1>Hello</h1>' });
      const res = await d.write('/patch', { find: 'draft', replace: 'ready', baseVersion: v1 });
      expect(res.status).toBe(200);
      expect(((await d.get()).data as { files: { content: string }[] }).files[0]!.content).toBe('<h1>Hello</h1><p>ready</p>');
    });

    it('ops: plain find/replace ops merge; any other op keeps the guard', async () => {
      const d = await makeDO('doc', { markdown: plan });
      const v1 = (await d.get()).version;
      await d.write('/patch', { find: 'Step 1:', replace: 'Step one:' });
      const ok = await d.write('/ops', { base: v1, ops: [{ op: 'replace', find: 'draft', replace: 'ready' }, { op: 'replace', find: 'send the invite', replace: 'send invites' }] });
      expect(ok.status).toBe(200);
      expect(await ok.json()).toMatchObject({ mergedOver: v1 });
      expect((await d.get()).data.markdown).toBe('Step one: book the room\nStep 2: send invites\nStatus: ready');

      const v3 = (await d.get()).version;
      await d.write('/patch', { find: 'Step one:', replace: 'Step 1:' });
      const mixed = await d.write('/ops', { base: v3, ops: [{ op: 'replace', find: 'ready', replace: 'done' }, { op: 'set', pointer: '/markdown', value: 'x' }] });
      expect(mixed.status).toBe(409);
    });
  });
});

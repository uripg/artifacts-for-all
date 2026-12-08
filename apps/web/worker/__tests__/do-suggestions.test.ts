import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');
const { ASKER_ROLE_HEADER, VERIFIED_USER_HEADER, encodeVerifiedUser } = await import('../lib/commentIdentity.js');

const person = (role: string, name: string) => ({ [ASKER_ROLE_HEADER]: role, [VERIFIED_USER_HEADER]: encodeVerifiedUser({ name, method: 'session', id: name }) });
const editor = { 'X-Write-Token': WRITE_TOKEN };
type S = { id: string; author: string; find: string; replace: string };

describe('suggested edits (T-066)', () => {
  it('commenters suggest, viewers cannot; accept writes a version naming the suggester; reject writes none', async () => {
    const d = await makeDO('doc', { markdown: 'The quick fox jumps. The end.' });
    expect((await d.call('/suggestions', 'POST', { find: 'quick', replace: 'slow' }, person('viewer', 'Vic'))).status).toBe(403);
    expect((await d.call('/suggestions', 'POST', { find: 'missing', replace: 'x' }, person('commenter', 'Cleo'))).status).toBe(409);
    const a = (await (await d.call('/suggestions', 'POST', { find: 'quick', replace: 'slow' }, person('commenter', 'Cleo'))).json()) as { suggestion: S };
    const b = (await (await d.call('/suggestions', 'POST', { find: 'The end.', replace: 'Fin.' }, person('commenter', 'Cleo'))).json()) as { suggestion: S };
    expect(a.suggestion).toMatchObject({ author: 'Cleo', find: 'quick', replace: 'slow' });
    // Survives: stored, listed to anyone.
    expect(((await (await d.call('/suggestions')).json()) as { suggestions: S[] }).suggestions).toHaveLength(2);

    expect((await d.call(`/suggestions/${a.suggestion.id}/accept`, 'POST', undefined, person('commenter', 'Cleo'))).status).toBe(403);
    const v0 = (await d.get()).version;
    expect((await d.call(`/suggestions/${a.suggestion.id}/accept`, 'POST', undefined, editor)).status).toBe(200);
    const after = await d.get();
    expect(after.version).toBe(v0 + 1);
    expect(after.data.markdown).toBe('The slow fox jumps. The end.');
    const versions = (await (await d.call('/versions')).json()) as { versions: Array<{ version: number; author: string; message: string }> };
    expect(versions.versions.find((v) => v.version === after.version)).toMatchObject({ author: 'Cleo', message: 'Accepted suggestion by Cleo' });

    expect((await d.call(`/suggestions/${b.suggestion.id}/reject`, 'POST', undefined, editor)).status).toBe(200);
    expect((await d.get()).version).toBe(after.version);
    expect(((await (await d.call('/suggestions')).json()) as { suggestions: S[] }).suggestions).toHaveLength(0);
  });

  it('refuses a suggestion whose text changed since, with the stale-base diff', async () => {
    const d = await makeDO('doc', { markdown: 'Alpha beta gamma.' });
    const s = (await (await d.call('/suggestions', 'POST', { find: 'beta', replace: 'BETA' }, person('editor', 'Eve'))).json()) as { suggestion: S };
    expect((await d.write('/patch', { find: 'beta', replace: 'delta' })).status).toBe(200);
    const res = await d.call(`/suggestions/${s.suggestion.id}/accept`, 'POST', undefined, editor);
    expect(res.status).toBe(409);
    const body = (await res.json()) as { code: string; changedSince: unknown };
    expect(body.code).toBe('VERSION_CONFLICT');
    expect(body.changedSince).toBeTruthy();
    expect((await d.get()).data.markdown).toBe('Alpha delta gamma.');
  });
});

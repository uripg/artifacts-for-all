import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO } = await import('./doHarness.js');
const { ASKER_ROLE_HEADER, VERIFIED_USER_HEADER, encodeVerifiedUser } = await import('../lib/commentIdentity.js');

const as = (role: string | null, name: string) => ({
  ...(role ? { [ASKER_ROLE_HEADER]: role } : {}),
  [VERIFIED_USER_HEADER]: encodeVerifiedUser({ name, method: 'session', id: name.toLowerCase() }),
});

describe('@-mentions (T-065)', () => {
  it('stores mentions on the comment and turns @agent into an ask for askers only', async () => {
    const d = await makeDO('doc', { markdown: 'x' });
    const agent = d.connect({ clientId: 'g', role: 'editor', name: 'Editor', writer: true });
    await d.message(agent, { type: 'listen', name: 'Claude Code' });
    const asks = () => agent.sent.filter((m) => m.type === 'ask') as unknown as Array<{ message: { body: string; role: string; sender: string } }>;

    const res = await d.call('/comments', 'POST', { body: '@Bea can you check? @agent tighten this', mentions: [{ id: 'bea', name: 'Bea' }, { id: 'agent', name: 'agent' }] }, as('owner', 'Uri'));
    expect(res.status).toBe(201);
    const { comment } = (await res.json()) as { comment: { mentions: unknown } };
    expect(comment.mentions).toEqual([{ id: 'bea', name: 'Bea' }, { id: 'agent', name: 'agent' }]);
    expect(asks()).toHaveLength(1);
    expect(asks()[0]!.message).toMatchObject({ role: 'owner', sender: 'Uri', body: '@Bea can you check? tighten this' });

    // A viewer cannot wake the agent through a mention.
    await d.call('/comments', 'POST', { body: '@agent do it', mentions: [{ id: 'agent', name: 'agent' }] }, as(null, 'Vic'));
    expect(asks()).toHaveLength(1);
    const all = (await (await d.call('/comments')).json()) as { comments: Array<{ mentions?: unknown }> };
    expect(all.comments.filter((c) => c.mentions)).toHaveLength(2);
  });
});

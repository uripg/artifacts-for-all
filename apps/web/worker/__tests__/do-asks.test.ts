import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');
const { ASKER_ROLE_HEADER, VERIFIED_USER_HEADER, encodeVerifiedUser } = await import('../lib/commentIdentity.js');

const as = (role: string | null, name = 'Uri', method: 'session' | 'cli_token' = 'session') => ({
  ...(role ? { [ASKER_ROLE_HEADER]: role } : {}),
  [VERIFIED_USER_HEADER]: encodeVerifiedUser({ name, method }),
});
type Msg = { message: { threadId: string; sender: string; role: string; body: string; context: string | null } };

describe('asks: who may ask (D-02)', () => {
  it('lets the owner ask, editors only when the owner allows it, and nobody else', async () => {
    const d = await makeDO('doc', { markdown: 'x' });
    const ok = await d.call('/asks', 'POST', { body: 'Tighten the intro', context: 'heading-1', sender: 'Mallory' }, as('owner'));
    expect(ok.status).toBe(200);
    expect(((await ok.json()) as Msg).message).toMatchObject({ threadId: 'a1', sender: 'Uri', role: 'owner', context: 'heading-1' });

    expect((await d.call('/asks', 'POST', { body: 'hi' }, as('editor', 'Ed'))).status).toBe(403);
    for (const role of ['commenter', 'viewer', null]) {
      expect((await d.call('/asks', 'POST', { body: 'hi' }, as(role, 'X'))).status).toBe(403);
    }
    // A write token alone (the agent) cannot ask itself.
    expect((await d.call('/asks', 'POST', { body: 'hi' }, { 'X-Write-Token': WRITE_TOKEN })).status).toBe(403);

    expect((await d.call('/asks/settings', 'POST', { editorsMayAsk: true }, as('editor', 'Ed'))).status).toBe(403);
    expect((await d.call('/asks/settings', 'POST', { editorsMayAsk: true }, as('owner'))).status).toBe(200);
    const ed = await d.call('/asks', 'POST', { body: 'hi' }, as('editor', 'Ed'));
    expect(((await ed.json()) as Msg).message).toMatchObject({ threadId: 'a2', sender: 'Ed', role: 'editor' });
  });

  it('labels replies server-side and keeps threads readable only to askers and the agent', async () => {
    const d = await makeDO('doc', { markdown: 'x' });
    await d.call('/asks', 'POST', { body: 'Q' }, as('owner'));
    const agent = await d.call('/asks/a1/replies', 'POST', { body: 'Done', role: 'owner' }, { 'X-Write-Token': WRITE_TOKEN });
    expect(((await agent.json()) as Msg).message).toMatchObject({ sender: 'Agent', role: 'agent' });
    const cli = await d.call('/asks/a1/replies', 'POST', { body: 'Also done' }, as('owner', 'Claude Code', 'cli_token'));
    expect(((await cli.json()) as Msg).message).toMatchObject({ sender: 'Claude Code', role: 'agent' });
    const human = await d.call('/asks/a1/replies', 'POST', { body: 'Thanks' }, as('owner'));
    expect(((await human.json()) as Msg).message.role).toBe('owner');
    expect((await d.call('/asks/a1/replies', 'POST', { body: 'x' }, { 'X-Edit-Secret': 'edit-secret' })).status).toBe(403);
    expect((await d.call('/asks/a9/replies', 'POST', { body: 'x' }, as('owner'))).status).toBe(404);

    expect((await d.call('/asks')).status).toBe(403);
    const list = await d.call('/asks?thread=a1', 'GET', undefined, { 'X-Write-Token': WRITE_TOKEN });
    expect(((await list.json()) as { messages: unknown[] }).messages).toHaveLength(4);
  });
});

describe('asks: listener presence', () => {
  it('shows a listener on connect, hides it on close, and sends asks only to askers and listeners', async () => {
    const d = await makeDO('doc', { markdown: 'x' });
    await d.call('/asks', 'POST', { body: 'Waiting ask' }, as('owner'));
    const owner = d.connect({ clientId: 'o', role: 'editor', name: 'Editor', askRole: 'owner' });
    const viewer = d.connect({ clientId: 'v', role: 'viewer', name: 'Viewer' });
    const linkEditor = d.connect({ clientId: 'e', role: 'editor', name: 'Editor' });
    const agent = d.connect({ clientId: 'g', role: 'editor', name: 'Editor', writer: true });

    await d.message(linkEditor, { type: 'listen', name: 'Impostor' });
    expect(linkEditor.sent.at(-1)).toMatchObject({ type: 'error', code: 'LISTEN_FORBIDDEN' });

    await d.message(agent, { type: 'listen', name: 'Claude Code' });
    expect(agent.sent.at(-1)).toMatchObject({ type: 'listen_ok', asks: [{ threadId: 'a1', body: 'Waiting ask' }] });
    for (const s of [owner, viewer]) {
      expect(s.sent.at(-1)).toMatchObject({ type: 'peer_updated', peer: { clientId: 'g', listener: 'Claude Code' } });
    }

    await d.call('/asks', 'POST', { body: 'Second' }, as('owner'));
    expect(agent.sent.at(-1)).toMatchObject({ type: 'ask', message: { threadId: 'a2' } });
    expect(owner.sent.at(-1)).toMatchObject({ type: 'ask' });
    expect(viewer.sent.some((m) => m.type === 'ask')).toBe(false);
    expect(linkEditor.sent.some((m) => m.type === 'ask')).toBe(false);

    await d.disconnect(agent);
    expect(owner.sent.at(-1)).toEqual({ type: 'peer_left', clientId: 'g' });
    const listeners = await d.call('/asks', 'GET', undefined, as('owner'));
    expect(((await listeners.json()) as { listeners: string[] }).listeners).toEqual([]);
  });
});

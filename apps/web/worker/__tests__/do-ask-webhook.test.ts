import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO, WRITE_TOKEN } = await import('./doHarness.js');
const { ASKER_ROLE_HEADER, VERIFIED_USER_HEADER, encodeVerifiedUser } = await import('../lib/commentIdentity.js');
const { signWebhook } = await import('../lib/webhooks.js');

const owner = { [ASKER_ROLE_HEADER]: 'owner', [VERIFIED_USER_HEADER]: encodeVerifiedUser({ name: 'Uri', method: 'session' }) };

afterEach(() => vi.unstubAllGlobals());

describe('ask.created webhook (T-060)', () => {
  it('sends a signed ask.created and says where the ask went', async () => {
    const posts: Array<{ url: string; headers: Headers; body: string }> = [];
    vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
      posts.push({ url, headers: new Headers(init.headers), body: String(init.body) });
      return new Response('ok');
    });
    const d = await makeDO('doc', { markdown: 'x' });
    const none = (await (await d.call('/asks', 'POST', { body: 'First' }, owner)).json()) as { delivery: string };
    expect(none.delivery).toBe('none');
    expect(posts).toHaveLength(0);

    expect((await d.call('/webhook', 'PUT', { url: 'https://hooks.example.com/p', secret: 'whsec_test_0123456789' }, { 'X-Write-Token': WRITE_TOKEN })).status).toBe(200);
    const sent = (await (await d.call('/asks', 'POST', { body: 'Tighten the intro', context: 'heading-1' }, owner)).json()) as { delivery: string };
    await d.settle();
    expect(sent.delivery).toBe('webhook');
    const hook = posts.find((p) => p.headers.get('X-Pokki-Event') === 'ask.created')!;
    const payload = JSON.parse(hook.body) as { event: string; sentAt: number; data: { ask: { body: string; role: string; context: string } } };
    expect(payload).toMatchObject({ event: 'ask.created', data: { ask: { body: 'Tighten the intro', role: 'owner', context: 'heading-1' } } });
    expect(hook.headers.get('X-Pokki-Signature')).toBe(await signWebhook('whsec_test_0123456789', hook.body, Math.floor(payload.sentAt / 1000)));

    // The agent's own reply does not wake the agent again.
    const asksSent = () => posts.filter((p) => p.headers.get('X-Pokki-Event') === 'ask.created').length;
    const before = asksSent();
    await d.call('/asks/a2/replies', 'POST', { body: 'Done' }, { 'X-Write-Token': WRITE_TOKEN });
    await d.settle();
    expect(asksSent()).toBe(before);

    // A live listener takes precedence in the reported delivery.
    const agent = d.connect({ clientId: 'g', role: 'editor', name: 'Editor', writer: true });
    await d.message(agent, { type: 'listen', name: 'Claude Code' });
    const live = (await (await d.call('/asks', 'POST', { body: 'Again' }, owner)).json()) as { delivery: string };
    expect(live.delivery).toBe('listener');
  });
});

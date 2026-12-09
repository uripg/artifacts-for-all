import { Hono } from 'hono';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/access.js', () => ({
  resolveAuthUserCached: async (req: Request) =>
    req.headers.get('x-test-user') ? { user: { id: req.headers.get('x-test-user'), name: 'Ana', email: 'ana@x.dev', plan: 'pro' }, authMethod: 'cli_token' } : null,
}));
const { trackApi, analyticsId } = await import('../lib/analytics.js');

const sent: Array<{ event: string; distinct_id: string; properties: Record<string, unknown> }> = [];
vi.stubGlobal('fetch', async (_url: string, init: RequestInit) => {
  sent.push(JSON.parse(String(init.body)));
  return new Response('{}');
});
afterEach(() => void (sent.length = 0));

const ID = '3f2b8a52-1111-4222-8333-444455556666';
function app() {
  const a = new Hono<{ Bindings: { POSTHOG_KEY?: string } }>();
  a.use('*', trackApi as never);
  a.post('/api/v1/artifacts', async (c) => c.json({ id: ID }, 201));
  a.post('/api/v1/artifacts/:id/patch', (c) => c.json({ ok: true }));
  a.post('/api/v1/artifacts/:id/ops', (c) => c.json({ error: 'stale', code: 'VERSION_CONFLICT' }, 409));
  a.post('/api/v1/artifacts/:id/suggestions/:sid/:action', (c) => c.json({ ok: true }));
  a.get('/api/v1/artifacts/:id', (c) => c.json({}));
  return a;
}
const call = (path: string, init: RequestInit & { user?: string } = {}, host = 'https://pokki.me', env: { POSTHOG_KEY?: string } = { POSTHOG_KEY: 'phc_test' }) =>
  app().request(`${host}${path}`, { method: 'POST', ...init, headers: { 'content-type': 'application/json', ...(init.user ? { 'x-test-user': init.user } : {}) } }, env);

describe('server product events (apps/docs/tracking-plan.md)', () => {
  it('maps API calls to events with labels only: no ids, content or names', async () => {
    await call('/api/v1/artifacts', { user: 'u-ana', body: JSON.stringify({ type: 'doc', title: 'Secret plan', data: { markdown: 'private' } }) });
    await call(`/api/v1/artifacts/${ID}/patch`, { user: 'u-ana', body: '{}' });
    await call(`/api/v1/artifacts/${ID}/suggestions/s1/accept`, { body: '{}' });
    await call(`/api/v1/artifacts/${ID}/ops`, { user: 'u-ana', body: '{}' });
    await call(`/api/v1/artifacts/${ID}`, { method: 'GET' });
    await new Promise((r) => setTimeout(r, 0));

    const hashed = await analyticsId('u-ana');
    expect(sent.map((e) => [e.event, e.distinct_id, e.properties.source])).toEqual([
      ['pokki_created', hashed, 'cli'],
      ['pokki_edited', hashed, 'cli'],
      ['suggestion_decided', 'anonymous', 'anonymous'],
      ['request_refused', hashed, 'cli'],
    ]);
    expect(sent[0]!.properties).toMatchObject({ pokki_type: 'doc', plan: 'pro', $process_person_profile: true, $geoip_disable: true });
    expect(sent[1]!.properties.via).toBe('patch');
    expect(sent[2]!.properties).toMatchObject({ decision: 'accept', $process_person_profile: false });
    expect(sent[3]!.properties.code).toBe('VERSION_CONFLICT');
    const all = JSON.stringify(sent);
    for (const leak of [ID, 'u-ana', 'Secret plan', 'private', 'ana@x.dev', 'Ana']) expect(all).not.toContain(leak);
  });

  it('sends nothing without a key or from localhost', async () => {
    await call('/api/v1/artifacts', { user: 'u-ana', body: '{}' }, 'https://pokki.me', {});
    await call('/api/v1/artifacts', { user: 'u-ana', body: '{}' }, 'http://localhost:5199');
    expect(sent).toEqual([]);
  });
});

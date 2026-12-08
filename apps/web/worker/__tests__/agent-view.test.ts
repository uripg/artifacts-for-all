import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', () => ({ resolveAuthUser: async () => null }));

const { apiRouter, renderAgentView } = await import('../routes/api.js');
const { agentViewLinks } = await import('../lib/og.js');

const ID = '3f2b8a52-1c4e-4d7a-9b1f-0a2c3d4e5f60';
const SECRET_TITLE = 'Acquisition plan';

function env(requireSignIn: number) {
  const doFetch = vi.fn(async (url: string) => {
    const path = new URL(url).pathname;
    if (path === '/comments') {
      return Response.json({ comments: [{ id: 'c1', author: 'Ana', role: 'human', body: 'Tighten this', anchor: { quote: 'Hello' }, resolved: false, createdAt: 1 }] });
    }
    return Response.json({ id: ID, type: 'doc', title: SECRET_TITLE, version: 2, data: { markdown: 'Hello world' } });
  });
  const stmt = { bind: () => stmt, first: async () => ({ owner_id: 'o', edit_secret: 's', require_sign_in: requireSignIn }) };
  return {
    doFetch,
    bindings: {
      DB: { prepare: () => stmt },
      ARTIFACT_DO: { idFromName: (n: string) => n, get: () => ({ fetch: doFetch }) },
    },
  };
}

describe('agent view endpoint', () => {
  it('serves an open pokki as Markdown with its comments', async () => {
    const e = env(0);
    const res = await apiRouter.request(`/artifacts/${ID}?format=md`, {}, e.bindings);
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toContain('text/markdown');
    const md = await res.text();
    expect(md).toContain(`pokki: ${ID}`);
    expect(md).toContain('Hello world\n> 💬 c1 · Ana (human)');
  });

  it('serves /p/:id.md through the same renderer', async () => {
    const e = env(0);
    const res = await renderAgentView(e.bindings as never, new Request(`https://pokki.me/p/${ID}.md`), ID);
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('type: doc');
  });

  it('refuses a sign-in-only pokki with a one-line hint and no content', async () => {
    for (const res of [
      await renderAgentView(env(1).bindings as never, new Request(`https://pokki.me/p/${ID}.md`), ID),
      await apiRouter.request(`/artifacts/${ID}?format=md`, {}, env(1).bindings),
    ]) {
      expect(res.status).toBe(401);
      const text = await res.text();
      expect(text).not.toContain(SECRET_TITLE);
      expect(text).not.toContain('Hello world');
      expect(text.trim().split('\n')).toHaveLength(1);
    }
  });

  it('adds an alternate link and a noscript hint to the shell, without the title', () => {
    const { head, body } = agentViewLinks(ID);
    expect(head).toBe(`<link rel="alternate" type="text/markdown" href="/p/${ID}.md" />`);
    expect(body).toContain(`/p/${ID}.md`);
    expect(body.startsWith('<noscript>')).toBe(true);
  });
});

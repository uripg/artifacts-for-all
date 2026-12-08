import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', () => ({ resolveAuthUser: async () => null }));
const render = vi.hoisted(() => ({ spy: undefined as unknown as ReturnType<typeof vi.fn> }));
vi.mock('@afa/shared', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@afa/shared')>();
  render.spy = vi.fn(orig.toAgentMarkdown);
  return { ...orig, toAgentMarkdown: render.spy };
});

// Workers Cache API stand-in.
const store = new Map<string, string>();
(globalThis as unknown as { caches: unknown }).caches = {
  default: {
    match: async (req: Request) => (store.has(req.url) ? new Response(store.get(req.url)) : undefined),
    put: async (req: Request, res: Response) => void store.set(req.url, await res.text()),
  },
};

const { renderAgentView } = await import('../routes/api.js');
const ID = '3f2b8a52-1c4e-4d7a-9b1f-0a2c3d4e5f60';

function env(state: { version: number; viewRev: number; gated?: boolean }) {
  const stmt = { bind: () => stmt, first: async () => ({ owner_id: 'o', edit_secret: 's', require_sign_in: state.gated ? 1 : 0 }) };
  return {
    DB: { prepare: () => stmt },
    ARTIFACT_DO: {
      idFromName: (n: string) => n,
      get: () => ({
        fetch: async (url: string) =>
          new URL(url).pathname === '/comments'
            ? Response.json({ comments: [] })
            : Response.json({ id: ID, type: 'doc', title: 'T', version: state.version, viewRev: state.viewRev, data: { markdown: `v${state.version}` } }),
      }),
    },
  } as never;
}

describe('agent view cache', () => {
  it('renders once per version, and again after a new comment or version', async () => {
    const state = { version: 3, viewRev: 0 };
    const read = () => renderAgentView(env(state), new Request(`https://pokki.me/p/${ID}.md`), ID).then((r) => r.text());
    const first = await read();
    expect(await read()).toBe(first);
    expect(render.spy).toHaveBeenCalledTimes(1);
    state.viewRev = 1; // a comment was added
    await read();
    expect(render.spy).toHaveBeenCalledTimes(2);
    state.version = 4;
    expect(await read()).toContain('v4');
    expect(render.spy).toHaveBeenCalledTimes(3);
  });
});

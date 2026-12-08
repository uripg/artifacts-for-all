import { describe, expect, it, vi } from 'vitest';

vi.mock('../lib/auth.js', () => ({
  resolveAuthUser: async () => ({ user: { id: 'u1', name: 'U' }, authMethod: 'cli_token' }),
}));

const { apiRouter } = await import('../routes/api.js');

function env() {
  const run = vi.fn(async () => ({ meta: { changes: 1 } }));
  return {
    run,
    bindings: { DB: { prepare: () => ({ bind: () => ({ run }) }) } },
  };
}

const put = (name: string, body: unknown, e: ReturnType<typeof env>) =>
  apiRouter.request(`/types/${name}`, { method: 'PUT', body: JSON.stringify(body) }, e.bindings);

describe('pokki types', () => {
  it('saves a valid private type', async () => {
    const e = env();
    const res = await put('team-spec', { baseType: 'doc', description: 'Spec', data: { markdown: '# Spec' } }, e);
    expect(res.status).toBe(200);
    expect(e.run).toHaveBeenCalled();
  });

  it('rejects bad names, unknown base types and invalid data', async () => {
    for (const [name, body] of [
      ['Bad Name', { baseType: 'doc', data: { markdown: '' } }],
      ['ok-name', { baseType: 'spreadsheet', data: {} }],
      ['ok-name', { baseType: 'doc', data: { markdown: 42 } }],
    ] as const) {
      const e = env();
      expect((await put(encodeURIComponent(name), body, e)).status).toBe(400);
      expect(e.run).not.toHaveBeenCalled();
    }
  });

  it('caps type size', async () => {
    const e = env();
    const res = await put('big', { baseType: 'doc', data: { markdown: 'x'.repeat(600 * 1024) } }, e);
    expect(res.status).toBe(413);
  });
});

import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { default: app } = await import('../index.js');

const to = async (path: string) => {
  const res = await app.request(path, {}, { ASSETS: { fetch: async () => new Response('spa') } });
  return [res.status, res.headers.get('Location')];
};

describe('docs moved to docs.pokki.me', () => {
  it('redirects the docs, llms.txt and llms-full.txt permanently, keeping the page path', async () => {
    expect(await to('/docs')).toEqual([301, 'https://docs.pokki.me/']);
    expect(await to('/docs/')).toEqual([301, 'https://docs.pokki.me/']);
    expect(await to('/docs/cli.md')).toEqual([301, 'https://docs.pokki.me/cli.md']);
    expect(await to('/docs/kinds/README.md')).toEqual([301, 'https://docs.pokki.me/kinds/index.md']);
    expect(await to('/llms.txt')).toEqual([301, 'https://docs.pokki.me/llms.txt']);
    expect(await to('/llms-full.txt')).toEqual([301, 'https://docs.pokki.me/llms-full.txt']);
  });
});

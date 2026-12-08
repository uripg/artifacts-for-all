import { describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { default: app } = await import('../index.js');

const objects: Record<string, string> = {
  latest: '0.2.0\n',
  'v0.2.0/pokki-linux-x64': 'ELF-binary',
  'v0.2.0/SHA256SUMS': 'abc  pokki-linux-x64\n',
};
const gets: string[] = [];
const CLI_BUCKET = {
  get: async (key: string) => {
    gets.push(key);
    const text = objects[key];
    if (text === undefined) return null;
    return { body: new Response(text).body, text: async () => text, size: text.length, httpEtag: '"e1"' };
  },
};
const get = (path: string) => app.request(path, {}, { CLI_BUCKET, ASSETS: { fetch: async () => new Response('<html>spa</html>', { headers: { 'Content-Type': 'text/html' } }) } });

describe('CLI distribution routes', () => {
  it('serves both install scripts as text, not the SPA', async () => {
    for (const [path, needle] of [['/install.sh', '#!/bin/sh'], ['/install.ps1', 'Get-FileHash']]) {
      const res = await get(path);
      expect(res.status).toBe(200);
      expect(res.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
      expect(res.headers.get('Cache-Control')).toBe('public, max-age=300');
      expect(await res.text()).toContain(needle);
    }
  });

  it('answers the latest version with a short cache', async () => {
    const res = await get('/cli/latest');
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('public, max-age=60');
    expect(await res.text()).toBe('0.2.0');
  });

  it('streams versioned files with an immutable cache', async () => {
    const bin = await get('/cli/v/0.2.0/pokki-linux-x64');
    expect(bin.status).toBe(200);
    expect(bin.headers.get('Content-Type')).toBe('application/octet-stream');
    expect(bin.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    expect(await bin.text()).toBe('ELF-binary');
    const sums = await get('/cli/v/0.2.0/SHA256SUMS');
    expect(sums.headers.get('Content-Type')).toBe('text/plain; charset=utf-8');
    expect(await sums.text()).toContain('pokki-linux-x64');
    expect((await get('/cli/v/0.2.0/pokki-darwin-arm64')).status).toBe(404);
  });

  it('404s on bad params without touching the bucket', async () => {
    gets.length = 0;
    for (const path of [
      '/cli/v/latest/pokki-linux-x64',
      '/cli/v/0.2/pokki-linux-x64',
      '/cli/v/v0.2.0/pokki-linux-x64',
      '/cli/v/0.2.0-../pokki-linux-x64',
      '/cli/v/0.2.0/pokki-linux-x64.exe',
      '/cli/v/0.2.0/pokki-windows-x64',
      '/cli/v/0.2.0/..%2Flatest',
      '/cli/v/0.2.0/sha256sums',
      '/cli/v/0.2.0/pokki-linux-x64%00',
    ]) {
      expect((await get(path)).status, path).toBe(404);
    }
    expect(gets).toEqual([]);
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { makeDO } = await import('./doHarness.js');
const { fetchLiveRows } = await import('../lib/liveData.js');

const SECRET = 'sk_live_super_secret_value_123';
const dash = (url: string) => ({
  datasets: [{ id: 'sales', name: 'Sales', columns: ['m'], rows: [{ m: 'saved' }], live: { url } }],
  widgets: [],
});

afterEach(() => vi.unstubAllGlobals());

describe('live dashboard data (T-043)', () => {
  it('refuses private and non-https addresses before any fetch', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    for (const url of ['http://example.com/x', 'https://localhost/x', 'https://127.0.0.1/x', 'https://10.0.0.5/x', 'https://[::1]/x', 'https://metadata.google.internal/x', 'https://u:p@example.com/x', 'https://localhost./x', 'https://metadata.google.internal./x', 'https://127.0.0.1.nip.io/x', 'https://169.254.169.254.nip.io/x', 'https://10-0-0-1.sslip.io/x']) {
      await expect(fetchLiveRows(url, null)).rejects.toMatchObject({ status: 400 });
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it('refuses redirects and oversize bodies', async () => {
    vi.stubGlobal('fetch', vi.fn(async (_u: string, init: RequestInit) => {
      expect(init.redirect).toBe('manual');
      return new Response(null, { status: 302, headers: { Location: 'https://10.0.0.1/' } });
    }));
    await expect(fetchLiveRows('https://api.example.com/x', null)).rejects.toThrow(/redirect/);
    vi.stubGlobal('fetch', vi.fn(async () => new Response('['.padEnd(1_100_000, ' '))));
    await expect(fetchLiveRows('https://api.example.com/x', null)).rejects.toThrow(/1 MB/);
  });

  it('sends the stored secret only to the source, stores it encrypted, and never returns it', async () => {
    const d = await makeDO('dashboard', dash('https://api.example.com/sales'), { BETTER_AUTH_SECRET: 'server-secret' });
    const seen: Record<string, string>[] = [];
    vi.stubGlobal('fetch', vi.fn(async (_u: string, init: RequestInit) => {
      seen.push(init.headers as Record<string, string>);
      return Response.json({ rows: [{ m: 'Jan', n: 3, tags: ['a'] }, { m: 'Feb', n: 5 }] });
    }));

    // Only an editor (edit secret) may set it.
    expect((await d.call('/live/sales/secret', 'PUT', { header: 'X-Api-Key', value: SECRET })).status).toBe(403);
    const put = await d.call('/live/sales/secret', 'PUT', { header: 'X-Api-Key', value: SECRET }, { 'X-Edit-Secret': 'edit-secret' });
    expect(put.status).toBe(200);
    expect(await put.text()).not.toContain(SECRET);
    expect((await d.call('/live/sales/secret', 'PUT', { header: 'Bad Header', value: 'x' }, { 'X-Edit-Secret': 'edit-secret' })).status).toBe(400);

    const stored = (d.instance as unknown as { sql: SqlStorage }).sql
      .exec<{ value: string }>("SELECT value FROM meta WHERE key = 'live_secret:sales'")
      .toArray()[0]!.value;
    expect(stored).not.toContain(SECRET);
    expect(atob(stored)).not.toContain(SECRET);

    const res = await d.call('/live/sales');
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(text).not.toContain(SECRET);
    expect(JSON.parse(text)).toMatchObject({ columns: ['m', 'n', 'tags'], rows: [{ m: 'Jan', n: 3, tags: '["a"]' }, { m: 'Feb', n: 5 }] });
    expect(seen[0]!['X-Api-Key']).toBe(SECRET);

    // An editor pointing the dataset at another origin does not get the secret sent there.
    await d.write('/update', { data: dash('https://attacker.example/steal') }, 'PATCH');
    seen.length = 0;
    const moved = await d.call('/live/sales');
    expect(moved.status).toBe(409);
    expect(seen).toHaveLength(0);

    // Neither the saved data nor the agent view carries the secret.
    expect(JSON.stringify(await d.get())).not.toContain(SECRET);
    expect((await d.call('/live/other')).status).toBe(404);
  });

  it('refuses a private live URL saved in the data', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const d = await makeDO('dashboard', dash('https://192.168.1.1/admin'), { BETTER_AUTH_SECRET: 's' });
    expect((await d.call('/live/sales')).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
});

import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(public ctx: unknown, public env: unknown) {} } }));
const { getCatalog, refreshCatalog } = await import('../lib/catalog.js');
const { getUserUsage } = await import('../lib/auth.js');
const { billingRouter } = await import('../routes/billing.js');
const { fakeD1, ALL_MIGRATIONS, TEST_PRODUCTS } = await import('./doHarness.js');

afterEach(() => vi.unstubAllGlobals());

const polarServes = (products: unknown[] | Error) =>
  vi.stubGlobal('fetch', async () => {
    if (products instanceof Error) throw products;
    return Response.json({ items: products, pagination: { total_count: products.length, max_page: 1 } });
  });
const envWith = () => ({ DB: fakeD1(ALL_MIGRATIONS), POLAR_ACCESS_TOKEN: 'polar_test', POLAR_SERVER: 'sandbox' as const });
const user = { id: 'u1', plan: 'free', planProductId: null } as never;

describe('plan catalog from Polar (T-055)', () => {
  it('a new tier in Polar shows on the plans list after one refresh, no deploy', async () => {
    const env = envWith();
    polarServes([
      ...TEST_PRODUCTS,
      { id: 'prod-studio', name: 'Studio (Monthly)', recurring_interval: 'month', prices: [{ amount_type: 'fixed', price_amount: 4000 }],
        metadata: { tier: 'studio', pokki_order: 9, pokki_max_pokkis: 5000, pokki_storage_mb: 200_000, pokki_upload_mb: 500, pokki_max_children: 10_000 },
        benefits: [{ description: 'Custom domain' }] },
    ]);
    await refreshCatalog(env as never);
    const res = await billingRouter.request('/plans', {}, env);
    const { plans } = (await res.json()) as { plans: Array<{ tier: string; benefits: string[] }> };
    expect(plans.map((p) => p.tier)).toEqual(['free', 'maker', 'pro', 'team', 'studio']);
    expect(plans.at(-1)!.benefits).toEqual(['Custom domain']);
  });

  it('a changed limit in Polar changes the enforced limit after one refresh', async () => {
    const env = envWith();
    expect((await getUserUsage(env as never, user)).limits.maxStorageBytes).toBe(250 * 1024 * 1024);
    polarServes(TEST_PRODUCTS.map((p) => (p.id === 'prod-free' ? { ...p, metadata: { ...p.metadata, pokki_storage_mb: 500 } } : p)));
    await refreshCatalog(env as never);
    expect((await getUserUsage(env as never, user)).limits.maxStorageBytes).toBe(500 * 1024 * 1024);
  });

  it('Polar down: the last good catalog is served and nothing fails', async () => {
    const env = envWith();
    env.DB.db.exec("UPDATE plan_catalog SET json = json_set(json, '$.fetchedAt', 0)"); // stale, so a refresh is tried
    polarServes(new Error('connect ECONNREFUSED'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const catalog = await getCatalog(env as never);
    expect(catalog.plans.map((p) => p.tier)).toEqual(['free', 'maker', 'pro', 'team']);
    expect(warn).toHaveBeenCalled();
    // A catalog without a $0 plan is refused too; the last good one stays.
    polarServes(TEST_PRODUCTS.filter((p) => p.id !== 'prod-free'));
    await expect(refreshCatalog(env as never)).rejects.toThrow(/no \$0 plan/);
    expect((await getUserUsage(env as never, user)).limits.tier).toBe('free');
    warn.mockRestore();
  });

  it("keeps the last good catalog when a paid plan's products all turn unusable (M6 re-check)", async () => {
    const env = envWith();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const pro = TEST_PRODUCTS.filter((p) => (p.metadata as { tier?: string }).tier === 'pro');
    expect(pro.length).toBeGreaterThan(0);
    polarServes(TEST_PRODUCTS.map((p) => (pro.includes(p) ? { ...p, metadata: { ...p.metadata, pokki_max_pokkis: 'lots' } } : p)));
    await expect(refreshCatalog(env as never)).rejects.toThrow(/pro plan/);
    // archiving them is a real removal
    polarServes(TEST_PRODUCTS.filter((p) => !pro.includes(p)));
    expect((await refreshCatalog(env as never))!.plans.map((p) => p.tier)).not.toContain('pro');
    warn.mockRestore();
  });
});

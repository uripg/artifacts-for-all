import { describe, expect, it } from 'vitest';
import { catalogFromProducts, freePlan, planFor, teamLimits, unclaimedFromProducts, type PolarProductLike } from '../plans.js';

const meta = { pokki_max_pokkis: 15, pokki_storage_mb: 250, pokki_upload_mb: 10, pokki_max_children: 100 };
const products: PolarProductLike[] = [
  { id: 'p-m', name: 'Pro (Monthly)', recurring_interval: 'month', metadata: { ...meta, tier: 'pro', pokki_max_pokkis: '1000' }, prices: [{ amount_type: 'fixed', price_amount: 1500 }], benefits: [{ description: 'Priority support' }] },
  { id: 'p-y', name: 'Pro (Yearly)', recurring_interval: 'year', metadata: { ...meta, tier: 'pro', pokki_max_pokkis: 1000 }, prices: [{ amount_type: 'fixed', price_amount: 14400 }], benefits: [{ description: 'Priority support' }] },
  { id: 'f', name: 'Free', recurring_interval: 'month', metadata: { ...meta, tier: 'free', pokki_retention_days: 14 }, prices: [{ amount_type: 'fixed', price_amount: 0 }] },
  { id: 't', name: 'Team (Yearly)', recurring_interval: 'year', metadata: { ...meta, tier: 'team', pokki_max_pokkis: 1000 }, prices: [{ amount_type: 'seat_based', tiers: { tiers: [{ unit_amount: '18000' }] } }] },
  { id: 'bad', name: 'Broken', recurring_interval: 'month', metadata: { tier: 'broken', pokki_max_pokkis: 'lots' }, prices: [{ amount_type: 'fixed', price_amount: 100 }] },
  { id: 'other', name: 'Not a plan', recurring_interval: null, metadata: {}, prices: [{ amount_type: 'fixed', price_amount: 900 }] },
];

describe('plan catalog from Polar products', () => {
  it('refuses products of one plan that disagree, instead of picking one', () => {
    const pro = products[0]!;
    const zeroPro = { ...pro, id: 'zero', recurring_interval: 'year', prices: [{ amount_type: 'fixed', price_amount: 0 }] };
    expect(() => catalogFromProducts([pro, zeroPro as PolarProductLike])).toThrow(/disagree/);
    const seatPro = { ...pro, id: 'seat', recurring_interval: 'year', prices: [{ amount_type: 'seat_based', tiers: { tiers: [{ unit_amount: '100' }] } }] };
    expect(() => catalogFromProducts([pro, seatPro as PolarProductLike])).toThrow(/disagree/);
    const biggerPro = { ...pro, id: 'big', recurring_interval: 'year', metadata: { ...pro.metadata, pokki_storage_mb: 999999 } };
    expect(() => catalogFromProducts([pro, biggerPro as PolarProductLike])).toThrow(/disagree/);
    expect(() => catalogFromProducts([pro, { ...pro, id: 'dup' }])).toThrow(/two monthly/);
  });

  it('groups products by tier into plans with prices, limits and benefits; skips bad metadata', () => {
    const warnings: string[] = [];
    const plans = catalogFromProducts(products, (w) => warnings.push(w));
    expect(plans.map((p) => p.tier)).toEqual(['free', 'pro', 'team']);
    const pro = plans[1]!;
    expect(pro).toMatchObject({ name: 'Pro', maxArtifacts: 1000, maxStorageBytes: 250 * 1024 * 1024, retentionDays: null, free: false, team: false, benefits: ['Priority support'] });
    expect(pro.prices).toEqual({ month: { productId: 'p-m', amount: 1500, currency: 'usd', perSeat: false }, year: { productId: 'p-y', amount: 14400, currency: 'usd', perSeat: false } });
    expect(plans[0]).toMatchObject({ free: true, retentionDays: 14 });
    expect(plans[2]).toMatchObject({ team: true, prices: { year: { amount: 18000, perSeat: true } } });
    expect(warnings).toEqual([expect.stringContaining('bad (Broken) skipped: pokki_max_pokkis')]);
  });

  it("'unlimited' removes the pokki cap, a number caps it again, a missing key skips the product", () => {
    const free = (m: Record<string, unknown>) => ({ ...products[2]!, metadata: { ...products[2]!.metadata, ...m } }) as PolarProductLike;
    expect(catalogFromProducts([free({ pokki_max_pokkis: 'unlimited' })])[0]!.maxArtifacts).toBeNull();
    expect(catalogFromProducts([free({ pokki_max_pokkis: 50 })])[0]!.maxArtifacts).toBe(50);
    const { pokki_max_pokkis: _gone, ...rest } = products[2]!.metadata as Record<string, unknown>;
    expect(catalogFromProducts([{ ...products[2]!, metadata: rest }])).toEqual([]);
    const team = { ...products[3]!, metadata: { ...products[3]!.metadata, pokki_max_pokkis: 'unlimited' } } as PolarProductLike;
    expect(teamLimits({ plans: catalogFromProducts([products[2]!, team]), unclaimed: null, fetchedAt: 0 }, 3).maxArtifacts).toBeNull();
  });

  it('reads seat prices in both Polar API shapes (2026-10 seat_tiers, 2027-01 tiers)', () => {
    const team2610 = { ...products[3]!, prices: [{ amount_type: 'seat_based', seat_tiers: { tiers: [{ min_seats: 1, max_seats: null, price_per_seat: 18000 }] } }] } as PolarProductLike;
    const plans = catalogFromProducts([products[2]!, team2610]);
    expect(plans.find((p) => p.tier === 'team')).toMatchObject({ team: true, prices: { year: { amount: 18000, perSeat: true } } });
  });

  it('skips weekly or daily products instead of showing them as monthly', () => {
    const warnings: string[] = [];
    const weekly = { ...products[0]!, id: 'w', recurring_interval: 'week' };
    expect(catalogFromProducts([products[2]!, weekly], (w) => warnings.push(w)).map((p) => p.tier)).toEqual(['free']);
    expect(warnings[0]).toMatch(/per week/);
  });

  it('resolves a user by product, then plan key, else Free; teams scale per seat', () => {
    const catalog = { plans: catalogFromProducts(products), unclaimed: null, fetchedAt: 0 };
    expect(planFor(catalog, { productId: 'p-y' }).tier).toBe('pro');
    expect(planFor(catalog, { plan: 'pro' }).tier).toBe('pro');
    expect(planFor(catalog, { plan: 'maker' }).tier).toBe('free'); // a plan no longer in Polar
    expect(planFor(catalog, { plan: 'team' }).tier).toBe('free'); // a person is never on the seat plan
    expect(teamLimits(catalog, 3)).toMatchObject({ maxArtifacts: 3000, maxStorageBytes: 3 * 250 * 1024 * 1024 });
    expect(() => freePlan({ plans: [], unclaimed: null, fetchedAt: 0 })).toThrow(/no free plan/);
  });

  it('reads guest limits from the Free product, falling back to Free values; none without retention hours', () => {
    const free = products[2]!;
    const withMeta = (m: Record<string, unknown>) => [{ ...free, metadata: { ...free.metadata, ...m } }, products[0]!];
    const of = (m: Record<string, unknown>, warn?: (w: string) => void) => {
      const ps = withMeta(m);
      return unclaimedFromProducts(ps, catalogFromProducts(ps), warn);
    };
    expect(of({ unclaimed_retention_hours: '36', unclaimed_max_pokkis: 3, unclaimed_ai_credits: 2 })).toEqual({
      tier: 'unclaimed', name: 'Unclaimed', maxArtifacts: 3, maxChildrenPerPokki: 100,
      maxStorageBytes: 250 * 1024 * 1024, maxUploadBytes: 10 * 1024 * 1024, retentionDays: 1.5, aiCreditsPerMonth: 2,
    });
    expect(of({ unclaimed_retention_hours: 24, unclaimed_storage_mb: 5, unclaimed_upload_mb: 1, unclaimed_max_children: 4 })).toMatchObject({
      maxStorageBytes: 5 * 1024 * 1024, maxUploadBytes: 1024 * 1024, maxChildrenPerPokki: 4, aiCreditsPerMonth: 0,
    });
    expect(of({})).toBeNull();
    const warnings: string[] = [];
    expect(of({ unclaimed_retention_hours: 'soon' }, (w) => warnings.push(w))).toBeNull();
    expect(warnings[0]).toMatch(/unclaimed_retention_hours/);
    // Only the Free product counts: metadata on a paid product gives no guests.
    const paid = { ...products[0]!, metadata: { ...products[0]!.metadata, unclaimed_retention_hours: 24 } };
    expect(unclaimedFromProducts([free, paid], catalogFromProducts([free, paid]))).toBeNull();
  });

  it("reserves the 'unclaimed' key and resolves guests to the unclaimed limits, or Free when there are none", () => {
    const warnings: string[] = [];
    const squatter = { ...products[0]!, id: 'sq', metadata: { ...products[0]!.metadata, tier: 'unclaimed' } };
    expect(catalogFromProducts([products[2]!, squatter], (w) => warnings.push(w)).map((p) => p.tier)).toEqual(['free']);
    expect(warnings[0]).toMatch(/sq .* skipped: tier/);
    const plans = catalogFromProducts(products);
    const unclaimed = { ...plans[0]!, tier: 'unclaimed', name: 'Unclaimed', retentionDays: 1 };
    expect(planFor({ plans, unclaimed, fetchedAt: 0 }, { plan: 'unclaimed' })).toBe(unclaimed);
    expect(planFor({ plans, unclaimed: null, fetchedAt: 0 }, { plan: 'unclaimed' }).tier).toBe('free');
  });
});

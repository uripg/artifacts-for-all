import { z } from 'zod';

// Plans come from Polar (T-055). Each Polar product carries metadata tier=<plan key> plus the limits
// below; products sharing a key are one plan's monthly and yearly prices. A $0 product is the Free
// plan, a seat-based one the Team plan (its limits are per seat). No plan number lives in code.

export interface PlanLimits {
  tier: string;
  name: string;
  maxArtifacts: number | null; // top-level pokkis (D-01); null: unlimited
  maxChildrenPerPokki: number; // fair-use ceiling under one top-level pokki (D-01)
  maxStorageBytes: number;
  maxUploadBytes: number;
  retentionDays: number | null; // null: kept for good
  aiCreditsPerMonth: number; // pokki.use('ai') calls per month (T-044); 0: no AI
}

export interface PlanPrice {
  productId: string;
  amount: number; // smallest currency unit, per seat when perSeat
  currency: string;
  perSeat: boolean;
}

export interface CatalogPlan extends PlanLimits {
  order: number;
  free: boolean;
  team: boolean;
  highlight: boolean;
  prices: { month?: PlanPrice; year?: PlanPrice };
  benefits: string[];
}

export interface PlanCatalog {
  plans: CatalogPlan[];
  unclaimed: PlanLimits | null; // guests (no account yet); null: guests are off
  fetchedAt: number;
}

// The reserved plan key of guest accounts; no Polar product may use it.
export const UNCLAIMED_TIER = 'unclaimed';

export interface PolarProductLike {
  id: string;
  name: string;
  is_archived?: boolean;
  recurring_interval?: string | null;
  metadata?: Record<string, unknown> | null;
  prices?: Array<{
    amount_type: string;
    is_archived?: boolean;
    price_amount?: number | null;
    price_currency?: string | null;
    tiers?: { tiers?: Array<{ unit_amount: number | string }> } | null; // API 2027-01
    seat_tiers?: { tiers?: Array<{ price_per_seat: number | string }> } | null; // API 2026-10 (what the worker sends)
  }>;
  benefits?: Array<{ description?: string | null }>;
}

const MB = 1024 * 1024;
const count = z.coerce.number().int().positive();
const MetaSchema = z.object({
  tier: z.string().trim().min(1).max(40).refine((t) => t !== UNCLAIMED_TIER, 'reserved'),
  pokki_name: z.string().trim().min(1).max(40).optional(),
  pokki_order: z.coerce.number().int().optional(),
  pokki_highlight: z.union([z.boolean(), z.enum(['true', 'false']).transform((v) => v === 'true')]).optional(),
  pokki_max_pokkis: z.union([z.literal('unlimited').transform(() => null), count]), // 'unlimited' is explicit; a missing key skips the product
  pokki_storage_mb: count,
  pokki_upload_mb: count,
  pokki_max_children: count,
  pokki_retention_days: count.optional(),
  pokki_ai_credits: z.coerce.number().int().min(0).optional(),
});

function priceOf(p: PolarProductLike): PlanPrice | null {
  const price = p.prices?.find((x) => !x.is_archived);
  if (!price) return null;
  const currency = price.price_currency ?? 'usd';
  if (price.amount_type === 'free') return { productId: p.id, amount: 0, currency, perSeat: false };
  if (price.amount_type === 'fixed') return { productId: p.id, amount: Number(price.price_amount ?? 0), currency, perSeat: false };
  if (price.amount_type === 'seat_based') {
    const unit = Number(price.tiers?.tiers?.[0]?.unit_amount ?? price.seat_tiers?.tiers?.[0]?.price_per_seat);
    return Number.isFinite(unit) ? { productId: p.id, amount: unit, currency, perSeat: true } : null;
  }
  return null; // pay-what-you-want and metered prices are not plans
}

// Builds plans from Polar products. A product whose metadata is missing or invalid is skipped and
// reported through warn, never enforced. Products of one tier that disagree (limits, free vs paid,
// per seat vs not) throw: the caller keeps the last good catalog rather than guess which is right.
export function catalogFromProducts(products: PolarProductLike[], warn: (msg: string) => void = () => {}): CatalogPlan[] {
  const plans = new Map<string, CatalogPlan>();
  for (const p of products) {
    if (p.is_archived || !p.metadata || p.metadata.tier === undefined) continue;
    const meta = MetaSchema.safeParse(p.metadata);
    const price = priceOf(p);
    if (!meta.success || !price) {
      warn(`Polar product ${p.id} (${p.name}) skipped: ${meta.success ? 'no usable price' : meta.error.issues.map((i) => i.path.join('.')).join(', ')}`);
      continue;
    }
    const m = meta.data;
    if (p.recurring_interval && p.recurring_interval !== 'month' && p.recurring_interval !== 'year') {
      warn(`Polar product ${p.id} (${p.name}) skipped: plans bill monthly or yearly, not per ${p.recurring_interval}`);
      continue;
    }
    const interval = p.recurring_interval === 'year' ? 'year' : 'month';
    let plan = plans.get(m.tier);
    if (plan) {
      const same =
        plan.maxArtifacts === m.pokki_max_pokkis &&
        plan.maxChildrenPerPokki === m.pokki_max_children &&
        plan.maxStorageBytes === m.pokki_storage_mb * MB &&
        plan.maxUploadBytes === m.pokki_upload_mb * MB &&
        plan.retentionDays === (m.pokki_retention_days ?? null) &&
        plan.aiCreditsPerMonth === (m.pokki_ai_credits ?? 0) &&
        plan.free === (price.amount === 0) &&
        plan.team === price.perSeat;
      if (!same) throw new Error(`Polar products for plan "${m.tier}" disagree (${p.id}): limits, free vs paid, or per seat must match`);
    } else {
      plan = {
        tier: m.tier,
        name: m.pokki_name ?? p.name.replace(/\s*\([^)]*\)\s*$/, ''),
        maxArtifacts: m.pokki_max_pokkis,
        maxChildrenPerPokki: m.pokki_max_children,
        maxStorageBytes: m.pokki_storage_mb * MB,
        maxUploadBytes: m.pokki_upload_mb * MB,
        retentionDays: m.pokki_retention_days ?? null,
        aiCreditsPerMonth: m.pokki_ai_credits ?? 0,
        order: m.pokki_order ?? 0,
        free: price.amount === 0,
        team: price.perSeat,
        highlight: m.pokki_highlight ?? false,
        prices: {},
        benefits: [],
      };
      plans.set(m.tier, plan);
    }
    if (plan.prices[interval]) throw new Error(`Polar has two ${interval}ly products for plan "${m.tier}" (${p.id})`);
    plan.prices[interval] = price;
    for (const b of p.benefits ?? []) if (b.description && !plan.benefits.includes(b.description)) plan.benefits.push(b.description);
  }
  const monthly = (p: CatalogPlan) => p.prices.month?.amount ?? (p.prices.year?.amount ?? 0) / 12;
  return [...plans.values()].sort((a, b) => a.order - b.order || monthly(a) - monthly(b) || a.name.localeCompare(b.name));
}

// Guest limits come from the Free product's unclaimed_* metadata; whatever is not given is Free's.
// Without unclaimed_retention_hours there are no guests.
const UnclaimedSchema = z.object({
  unclaimed_retention_hours: z.coerce.number().positive().max(24 * 365),
  unclaimed_max_pokkis: count.optional(),
  unclaimed_max_children: count.optional(),
  unclaimed_storage_mb: count.optional(),
  unclaimed_upload_mb: count.optional(),
  unclaimed_ai_credits: z.coerce.number().int().min(0).optional(),
});

export function unclaimedFromProducts(products: PolarProductLike[], plans: CatalogPlan[], warn: (msg: string) => void = () => {}): PlanLimits | null {
  const free = plans.find((p) => p.free);
  const ids = [free?.prices.month?.productId, free?.prices.year?.productId];
  const product = products.find((p) => ids.includes(p.id) && p.metadata?.unclaimed_retention_hours !== undefined);
  if (!free || !product) return null;
  const meta = UnclaimedSchema.safeParse(product.metadata);
  if (!meta.success) {
    warn(`Polar product ${product.id} (${product.name}): guests off, bad ${meta.error.issues.map((i) => i.path.join('.')).join(', ')}`);
    return null;
  }
  const m = meta.data;
  return {
    tier: UNCLAIMED_TIER,
    name: 'Unclaimed',
    maxArtifacts: m.unclaimed_max_pokkis ?? free.maxArtifacts,
    maxChildrenPerPokki: m.unclaimed_max_children ?? free.maxChildrenPerPokki,
    maxStorageBytes: m.unclaimed_storage_mb !== undefined ? m.unclaimed_storage_mb * MB : free.maxStorageBytes,
    maxUploadBytes: m.unclaimed_upload_mb !== undefined ? m.unclaimed_upload_mb * MB : free.maxUploadBytes,
    retentionDays: m.unclaimed_retention_hours / 24,
    aiCreditsPerMonth: m.unclaimed_ai_credits ?? 0,
  };
}

export function freePlan(catalog: PlanCatalog): CatalogPlan {
  const plan = catalog.plans.find((p) => p.free);
  if (!plan) throw new Error('The plan catalog has no free plan (a $0 Polar product).');
  return plan;
}

// The plan a user is on: guests get the unclaimed limits, else by the Polar product they pay for,
// else by plan key, else Free.
export function planFor(catalog: PlanCatalog, ref: { plan?: string | null; productId?: string | null }): PlanLimits {
  if (ref.plan === UNCLAIMED_TIER) return catalog.unclaimed ?? freePlan(catalog);
  return (
    (ref.productId && catalog.plans.find((p) => p.prices.month?.productId === ref.productId || p.prices.year?.productId === ref.productId)) ||
    (ref.plan && catalog.plans.find((p) => p.tier === ref.plan && !p.team)) ||
    freePlan(catalog)
  );
}

// A workspace's pooled limits: the Team plan's per-seat limits times its paid seats.
export function teamLimits(catalog: PlanCatalog, seats: number): PlanLimits {
  const team = catalog.plans.find((p) => p.team);
  const per = team ?? { tier: 'team', name: 'Team', maxArtifacts: 0, maxChildrenPerPokki: 0, maxStorageBytes: 0, maxUploadBytes: 0, retentionDays: null, aiCreditsPerMonth: 0 };
  return {
    tier: per.tier,
    name: per.name,
    maxArtifacts: per.maxArtifacts === null ? null : per.maxArtifacts * seats,
    maxChildrenPerPokki: per.maxChildrenPerPokki,
    maxStorageBytes: per.maxStorageBytes * seats,
    maxUploadBytes: per.maxUploadBytes,
    retentionDays: per.retentionDays,
    aiCreditsPerMonth: per.aiCreditsPerMonth * seats,
  };
}

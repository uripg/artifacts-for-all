import { catalogFromProducts, unclaimedFromProducts, type PlanCatalog, type PolarProductLike } from '@afa/shared';
import type { Env } from '../types.js';
import { polarRequest } from './teamBilling.js';

// The plan catalog (T-055): read from Polar, kept in D1, served from D1 for a few minutes, and
// served stale when Polar is unreachable. There is no built-in fallback: plans exist only in Polar.
const TTL_MS = 5 * 60_000;
const MEMO_MS = 30_000;
const memo = new WeakMap<object, { catalog: PlanCatalog; at: number }>();

// No plans to enforce: requests that need them answer 503 rather than guess limits.
export class CatalogUnavailableError extends Error {}

const inflight = new WeakMap<object, Promise<PlanCatalog | null>>();

// One refresh at a time per database: concurrent callers share the in-flight one.
export function refreshCatalog(env: Env): Promise<PlanCatalog | null> {
  const running = inflight.get(env.DB);
  if (running) return running;
  const p = fetchCatalog(env).finally(() => inflight.delete(env.DB));
  inflight.set(env.DB, p);
  return p;
}

// For webhooks: a failed refresh keeps the last good catalog and is logged, not thrown.
export async function refreshCatalogQuietly(env: Env): Promise<void> {
  try {
    await refreshCatalog(env);
  } catch (err) {
    console.warn('Plan catalog refresh failed; keeping the last good catalog.', err);
  }
}

async function fetchCatalog(env: Env): Promise<PlanCatalog | null> {
  if (!env.POLAR_ACCESS_TOKEN) return null;
  const products: PolarProductLike[] = [];
  for (let page = 1; page <= 5; page++) {
    const res = await polarRequest<{ items: PolarProductLike[]; pagination: { max_page: number } }>(
      env,
      `/v1/products/?is_archived=false&limit=100&page=${page}`,
    );
    products.push(...res.items);
    if (page >= res.pagination.max_page) break;
  }
  const plans = catalogFromProducts(products, (msg) => console.warn(msg));
  // A catalog without a free plan would leave signed-out and lapsed users without limits: keep the last good one.
  if (!plans.some((p) => p.free)) throw new Error('Polar has no $0 plan product with pokki metadata');
  // A plan we had whose products are all skipped now (bad metadata) would drop its paying users to Free:
  // keep the last good catalog. A plan whose products were archived is really gone and drops.
  const prev = await env.DB.prepare('SELECT json FROM plan_catalog WHERE id = 1').first<{ json: string }>();
  const lost = prev
    ? (JSON.parse(prev.json) as PlanCatalog).plans.find(
        (old) => !plans.some((x) => x.tier === old.tier) && products.some((p) => String(p.metadata?.tier ?? '').trim() === old.tier),
      )
    : undefined;
  if (lost) throw new Error(`Polar products for the ${lost.tier} plan are all unusable now; keeping the last good catalog`);
  const catalog: PlanCatalog = { plans, unclaimed: unclaimedFromProducts(products, plans, (msg) => console.warn(msg)), fetchedAt: Date.now() };
  await env.DB.prepare(
    'INSERT INTO plan_catalog (id, json, fetched_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json, fetched_at = excluded.fetched_at',
  )
    .bind(JSON.stringify(catalog), catalog.fetchedAt)
    .run();
  memo.set(env.DB, { catalog, at: Date.now() });
  return catalog;
}

export async function getCatalog(env: Env): Promise<PlanCatalog> {
  const hit = memo.get(env.DB);
  if (hit && Date.now() - hit.at < MEMO_MS) return hit.catalog;
  const row = await env.DB.prepare('SELECT json FROM plan_catalog WHERE id = 1').first<{ json: string }>();
  // A catalog cached before guests existed has no unclaimed field: no guests until the next refresh.
  let catalog = row ? ({ unclaimed: null, ...JSON.parse(row.json) } as PlanCatalog) : null;
  if (!catalog || Date.now() - catalog.fetchedAt > TTL_MS) {
    try {
      catalog = (await refreshCatalog(env)) ?? catalog;
    } catch (err) {
      console.warn('Plan catalog refresh failed; serving the last good catalog.', err);
    }
  }
  if (!catalog) {
    throw new CatalogUnavailableError(
      env.POLAR_ACCESS_TOKEN
        ? 'Plans are unavailable right now (Polar did not answer and none are cached). Try again shortly.'
        : 'Plans are not configured: set POLAR_ACCESS_TOKEN so plans can be read from Polar.',
    );
  }
  memo.set(env.DB, { catalog, at: Date.now() });
  return catalog;
}

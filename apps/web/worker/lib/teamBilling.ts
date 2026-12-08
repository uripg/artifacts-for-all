import { planFor, teamLimits, type PlanLimits } from '@afa/shared';
import type { Env } from '../types.js';
import { getCatalog } from './catalog.js';

// Pokkis in a workspace with paid seats use its pool; a lapsed workspace's pokkis fall back to the owner.
export const ACTIVE_WORKSPACE_SQL = `EXISTS (SELECT 1 FROM workspaces w WHERE w.id = pokkis.workspace_id AND w.seats > 0)`;

// Sets the expiry a plan gives on the matching pokkis, in D1 and in each pokki's object.
export async function setPokkiRetention(env: Env, where: string, binds: unknown[], plan: PlanLimits): Promise<void> {
  const expiresAt = plan.retentionDays ? Date.now() + plan.retentionDays * 86_400_000 : null;
  await env.DB.prepare(`UPDATE pokkis SET expires_at = ? WHERE deleted_at IS NULL AND ${where}`).bind(expiresAt, ...binds).run();
  const rows = await env.DB.prepare(`SELECT id FROM pokkis WHERE deleted_at IS NULL AND ${where}`).bind(...binds).all<{ id: string }>();
  await Promise.allSettled(
    (rows.results ?? []).map((row) =>
      env.ARTIFACT_DO.get(env.ARTIFACT_DO.idFromName(row.id)).fetch('https://do.internal/retention', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expiresAt }),
      }),
    ),
  );
}

// A workspace's pokkis keep the Team plan's retention while seats are paid, else the owner's plan's.
export async function syncWorkspaceRetention(env: Env, workspaceId: string): Promise<void> {
  const ws = await env.DB.prepare(
    'SELECT w.seats, u.plan, u.plan_product_id FROM workspaces w JOIN user u ON u.id = w.owner_id WHERE w.id = ?',
  )
    .bind(workspaceId)
    .first<{ seats: number; plan: string; plan_product_id: string | null }>();
  if (!ws) return;
  const catalog = await getCatalog(env);
  const plan = Number(ws.seats) > 0 ? teamLimits(catalog, Number(ws.seats)) : planFor(catalog, { plan: ws.plan, productId: ws.plan_product_id });
  await setPokkiRetention(env, 'workspace_id = ?', [workspaceId], plan);
}

// Team plan (T-038): a workspace's seats are a Polar seat-based subscription. The Team product and
// its price come from the Polar catalog (the seat-based plan), not from code.
const polarBase = (env: Env) => (env.POLAR_SERVER === 'sandbox' ? 'https://sandbox-api.polar.sh' : 'https://api.polar.sh');

export async function polarRequest<T>(env: Env, path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const res = await fetch(`${polarBase(env)}${path}`, {
    method: init?.method ?? 'GET',
    headers: {
      Authorization: `Bearer ${env.POLAR_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
      'Polar-Version': '2026-10',
    },
    body: init?.body === undefined ? undefined : JSON.stringify(init.body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Polar ${path} failed: ${res.status} ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) as T;
}

export async function findTeamProduct(env: Env, interval: 'month' | 'year'): Promise<string | null> {
  const catalog = await getCatalog(env);
  return catalog.plans.find((p) => p.team)?.prices[interval]?.productId ?? null;
}

export async function createPlanCheckout(
  env: Env,
  input: { productId: string; userId: string; email: string; successUrl: string },
): Promise<string> {
  const checkout = await polarRequest<{ url: string }>(env, '/v1/checkouts/', {
    method: 'POST',
    body: { products: [input.productId], external_customer_id: input.userId, customer_email: input.email, success_url: input.successUrl },
  });
  return checkout.url;
}

export async function createTeamCheckout(
  env: Env,
  input: { productId: string; seats: number; workspaceId: string; userId: string; email: string; successUrl: string },
): Promise<string> {
  const checkout = await polarRequest<{ url: string }>(env, '/v1/checkouts/', {
    method: 'POST',
    body: {
      products: [input.productId],
      seats: input.seats,
      external_customer_id: input.userId,
      customer_email: input.email,
      // Copied to the subscription, so its webhooks name the workspace they pay for.
      metadata: { workspace_id: input.workspaceId },
      success_url: input.successUrl,
    },
  });
  return checkout.url;
}

export interface TeamSubscription {
  id: string;
  status: string;
  seats?: number | null;
  metadata?: Record<string, unknown> | null;
  ended_at?: unknown;
  modified_at?: string | null;
  created_at?: string | null;
  customer?: { external_id?: string | null } | null;
}

const PAYING = new Set(['active', 'trialing', 'past_due']);

// Applies a subscription webhook to its workspace. Returns false for a personal subscription,
// which the caller handles as before. Seats drop to 0 once it is no longer paying.
export async function applyTeamSubscription(env: Env, sub: TeamSubscription): Promise<boolean> {
  const workspaceId = sub.metadata?.workspace_id;
  if (typeof workspaceId !== 'string' || !workspaceId) return false;
  const paid = Number(sub.seats ?? 0);
  if (!Number.isInteger(paid) || paid < 0) {
    console.warn(`Team subscription ${sub.id}: ignoring invalid seats ${String(sub.seats)}`);
    return true;
  }
  const seats = PAYING.has(sub.status) && !sub.ended_at ? paid : 0;
  const changedAt = Date.parse(String(sub.modified_at ?? sub.created_at ?? '')) || Date.now();
  // Only the workspace owner's own subscription counts (checkout sets them as the customer); a workspace
  // follows one subscription, and an older change than the last one applied is ignored.
  const res = await env.DB.prepare(
    `UPDATE workspaces SET seats = ?1, polar_subscription_id = ?2, polar_modified_at = ?5, updated_at = ?3
     WHERE id = ?4 AND owner_id = ?6
       AND (polar_subscription_id IS NULL OR polar_subscription_id = ?2 OR seats = 0)
       AND (polar_modified_at IS NULL OR polar_modified_at <= ?5)`,
  )
    .bind(seats, sub.id, Date.now(), workspaceId, changedAt, sub.customer?.external_id ?? null)
    .run();
  if (res.meta?.changes) await syncWorkspaceRetention(env, workspaceId);
  return true;
}

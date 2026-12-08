import type { Env } from '../types.js';
import { getCatalog } from './catalog.js';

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
}

const PAYING = new Set(['active', 'trialing', 'past_due']);

// Applies a subscription webhook to its workspace. Returns false for a personal subscription,
// which the caller handles as before. Seats drop to 0 once it is no longer paying.
export async function applyTeamSubscription(env: Env, sub: TeamSubscription): Promise<boolean> {
  const workspaceId = sub.metadata?.workspace_id;
  if (typeof workspaceId !== 'string' || !workspaceId) return false;
  const seats = PAYING.has(sub.status) && !sub.ended_at ? Math.max(0, Number(sub.seats ?? 0)) : 0;
  // A workspace follows one subscription: a stale or second one cannot overwrite its seats.
  await env.DB.prepare(
    `UPDATE workspaces SET seats = ?1, polar_subscription_id = ?2, updated_at = ?3
     WHERE id = ?4 AND (polar_subscription_id IS NULL OR polar_subscription_id = ?2 OR seats = 0)`,
  )
    .bind(seats, sub.id, Date.now(), workspaceId)
    .run();
  return true;
}

import { Hono } from 'hono';
import type { Env } from '../types.js';
import { resolveAuthUserCached, workspaceRole } from '../lib/access.js';
import { resolveAppOrigin } from '../lib/origin.js';
import { createPlanCheckout, createTeamCheckout, findTeamProduct, isPaying } from '../lib/teamBilling.js';
import { getCatalog } from '../lib/catalog.js';
import { planOfProduct } from '../lib/betterAuth.js';
import { GUEST_ERROR } from '../lib/auth.js';

export const billingRouter = new Hono<{ Bindings: Env }>();

// Plans, prices, limits and benefits as Polar has them (T-055), in catalog order.
billingRouter.get('/plans', async (c) => {
  const catalog = await getCatalog(c.env);
  return c.json({ plans: catalog.plans, polarConfigured: Boolean(c.env.POLAR_ACCESS_TOKEN) });
});

// Checkout for a personal plan; the product must be a paid, non-team plan in the catalog.
billingRouter.post('/checkout', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required.' }, 401);
  if (auth.user.guest) return c.json(GUEST_ERROR, 403);
  const body = (await c.req.json().catch(() => null)) as { productId?: unknown } | null;
  const productId = typeof body?.productId === 'string' ? body.productId : '';
  const plan = planOfProduct((await getCatalog(c.env)).plans, productId);
  const price = plan && [plan.prices.month, plan.prices.year].find((p) => p?.productId === productId);
  if (!plan || plan.free || plan.team || !price || price.amount <= 0) return c.json({ error: 'That is not a plan on sale' }, 400);
  if (!c.env.POLAR_ACCESS_TOKEN) return c.json({ error: 'Billing is not configured' }, 503);
  const me = await c.env.DB.prepare('SELECT polar_subscription_id, subscription_status FROM user WHERE id = ?')
    .bind(auth.user.id)
    .first<{ polar_subscription_id: string | null; subscription_status: string | null }>();
  // A second checkout would start a second subscription: plan changes go through the billing portal.
  if (me?.polar_subscription_id && isPaying({ status: me.subscription_status })) {
    return c.json({ error: 'You already have a subscription; change plans in the billing portal' }, 409);
  }
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const url = await createPlanCheckout(c.env, {
    productId,
    userId: auth.user.id,
    email: auth.user.email,
    successUrl: `${appOrigin}/dashboard?upgraded=1`,
  });
  return c.json({ url });
});

// Team plan checkout for a workspace (owner only). Seats and price come from Polar.
billingRouter.post('/team-checkout', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required.' }, 401);
  if (auth.user.guest) return c.json(GUEST_ERROR, 403);
  const body = (await c.req.json().catch(() => null)) as { workspaceId?: unknown; seats?: unknown; interval?: unknown } | null;
  const workspaceId = typeof body?.workspaceId === 'string' ? body.workspaceId : '';
  const seats = Number(body?.seats);
  const interval = body?.interval === 'year' ? 'year' : body?.interval === 'month' ? 'month' : null;
  if (!workspaceId || !interval || !Number.isInteger(seats) || seats < 1 || seats > 1000) {
    return c.json({ error: 'Provide workspaceId, seats (1-1000) and interval (month or year)' }, 400);
  }
  if ((await workspaceRole(c.env, workspaceId, auth.user.id)) !== 'owner') {
    return c.json({ error: 'Only the workspace owner can buy seats' }, 403);
  }
  const ws = await c.env.DB.prepare(
    `SELECT w.seats, w.polar_subscription_id, (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = w.id) AS used
     FROM workspaces w WHERE w.id = ?`,
  )
    .bind(workspaceId)
    .first<{ seats: number; polar_subscription_id: string | null; used: number }>();
  if (ws && Number(ws.seats) > 0 && ws.polar_subscription_id) {
    return c.json({ error: 'This workspace already has a subscription; change seats in the billing portal' }, 409);
  }
  if (ws && seats < Number(ws.used)) {
    return c.json({ error: `The workspace has ${ws.used} members: buy at least ${ws.used} seats` }, 400);
  }
  if (!c.env.POLAR_ACCESS_TOKEN) return c.json({ error: 'Billing is not configured' }, 503);
  const productId = await findTeamProduct(c.env, interval);
  if (!productId) return c.json({ error: `No Team plan is on sale for a ${interval}ly interval` }, 404);
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const url = await createTeamCheckout(c.env, {
    productId,
    seats,
    workspaceId,
    userId: auth.user.id,
    email: auth.user.email,
    successUrl: `${appOrigin}/dashboard?workspace=${workspaceId}&upgraded=1`,
  });
  return c.json({ url });
});

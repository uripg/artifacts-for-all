import { PLAN_LIMITS, type PlanTier, PlanTierSchema } from '@afa/shared';
import { polar, checkout, portal, webhooks } from '@polar-sh/better-auth';
import { createPolarCore } from '@polar-sh/sdk/2026-10';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { drizzle } from 'drizzle-orm/d1';
import { authSchema } from '../db/schema.js';
import type { Env } from '../types.js';
import { resolveAppOrigin } from './origin.js';
import { applyTeamSubscription } from './teamBilling.js';

export function normalizePlanTier(raw?: string | null): PlanTier {
  const parsed = PlanTierSchema.safeParse(raw);
  return parsed.success ? parsed.data : 'free';
}

export function inferTierFromProductId(env: Env, productId?: string | null): PlanTier | null {
  if (!productId) return null;
  if (
    productId === env.POLAR_PRO_MONTHLY_PRODUCT_ID ||
    productId === env.POLAR_PRO_YEARLY_PRODUCT_ID
  ) {
    return 'pro';
  }
  if (
    productId === env.POLAR_MAKER_MONTHLY_PRODUCT_ID ||
    productId === env.POLAR_MAKER_YEARLY_PRODUCT_ID
  ) {
    return 'maker';
  }
  return null;
}

export async function syncUserPokkiRetention(
  env: Env,
  userId: string,
  plan: PlanTier,
): Promise<void> {
  const limits = PLAN_LIMITS[plan];
  const nextExpiresAt = limits.retentionDays
    ? Date.now() + limits.retentionDays * 86_400_000
    : null;

  await env.DB.prepare(
    'UPDATE pokkis SET expires_at = ? WHERE owner_id = ? AND deleted_at IS NULL',
  )
    .bind(nextExpiresAt, userId)
    .run();

  const rows = await env.DB.prepare(
    'SELECT id FROM pokkis WHERE owner_id = ? AND deleted_at IS NULL',
  )
    .bind(userId)
    .all<{ id: string }>();

  const list = rows.results || [];
  await Promise.allSettled(
    list.map((row) => {
      const doId = env.ARTIFACT_DO.idFromName(row.id);
      const stub = env.ARTIFACT_DO.get(doId);
      return stub.fetch('https://do.internal/retention', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expiresAt: nextExpiresAt }),
      });
    }),
  );
}

export async function applyPolarPlanUpdate(
  env: Env,
  opts: {
    externalUserId?: string | null;
    polarCustomerId?: string | null;
    email?: string | null;
    subscriptionId?: string | null;
    subscriptionStatus?: string | null;
    productId?: string | null;
    productName?: string | null;
    metadataTier?: string | null;
    currentPeriodEndIso?: string | null;
    forcePlan?: PlanTier | null;
  },
): Promise<void> {
  let userRow: { id: string; plan: string } | null = null;
  if (opts.externalUserId) {
    userRow = await env.DB.prepare('SELECT id, plan FROM user WHERE id = ?')
      .bind(opts.externalUserId)
      .first<{ id: string; plan: string }>();
  }
  if (!userRow && opts.polarCustomerId) {
    userRow = await env.DB.prepare('SELECT id, plan FROM user WHERE polar_customer_id = ?')
      .bind(opts.polarCustomerId)
      .first<{ id: string; plan: string }>();
  }
  if (!userRow && opts.email) {
    userRow = await env.DB.prepare('SELECT id, plan FROM user WHERE email = ?')
      .bind(opts.email.trim().toLowerCase())
      .first<{ id: string; plan: string }>();
  }
  if (!userRow) return;

  let nextPlan: PlanTier = opts.forcePlan ?? normalizePlanTier(userRow.plan);
  if (!opts.forcePlan) {
    const inferred =
      inferTierFromProductId(env, opts.productId) ||
      (opts.metadataTier === 'pro' || opts.metadataTier === 'maker' ? opts.metadataTier : null) ||
      (opts.productName && /pro/i.test(opts.productName) ? 'pro' : opts.productName ? 'maker' : null);
    if (inferred) {
      nextPlan = inferred;
    }
  }

  const periodEndMs = opts.currentPeriodEndIso ? Date.parse(opts.currentPeriodEndIso) : null;
  const now = Date.now();

  await env.DB.prepare(
    `UPDATE user
     SET plan = ?,
         polar_customer_id = COALESCE(?, polar_customer_id),
         polar_subscription_id = COALESCE(?, polar_subscription_id),
         subscription_status = ?,
         current_period_end = ?,
         updated_at = ?
     WHERE id = ?`,
  )
    .bind(
      nextPlan,
      opts.polarCustomerId ?? null,
      opts.subscriptionId ?? null,
      opts.subscriptionStatus ?? null,
      periodEndMs && Number.isFinite(periodEndMs) ? periodEndMs : null,
      now,
      userRow.id,
    )
    .run();

  await syncUserPokkiRetention(env, userRow.id, nextPlan);
}

function getConfiguredPolarProducts(env: Env): Array<{ productId: string; slug: string }> {
  const list: Array<{ productId: string; slug: string }> = [];
  if (env.POLAR_MAKER_MONTHLY_PRODUCT_ID) {
    list.push({ productId: env.POLAR_MAKER_MONTHLY_PRODUCT_ID, slug: 'maker-monthly' });
  }
  if (env.POLAR_MAKER_YEARLY_PRODUCT_ID) {
    list.push({ productId: env.POLAR_MAKER_YEARLY_PRODUCT_ID, slug: 'maker-yearly' });
  }
  if (env.POLAR_PRO_MONTHLY_PRODUCT_ID) {
    list.push({ productId: env.POLAR_PRO_MONTHLY_PRODUCT_ID, slug: 'pro-monthly' });
  }
  if (env.POLAR_PRO_YEARLY_PRODUCT_ID) {
    list.push({ productId: env.POLAR_PRO_YEARLY_PRODUCT_ID, slug: 'pro-yearly' });
  }
  return list;
}

export function createBetterAuth(env: Env, request?: Request) {
  const db = drizzle(env.DB, { schema: authSchema });
  const baseURL = request
    ? resolveAppOrigin(request, env)
    : env.BETTER_AUTH_URL || env.APP_ORIGIN || 'https://pokki.me';

  const plugins = [];

  if (env.POLAR_ACCESS_TOKEN) {
    const polarCore = createPolarCore({
      accessToken: env.POLAR_ACCESS_TOKEN,
      environment: env.POLAR_SERVER === 'sandbox' ? 'sandbox' : 'production',
    });

    const products = getConfiguredPolarProducts(env);
    const polarPlugins = [];

    if (products.length > 0) {
      polarPlugins.push(
        checkout({
          products,
          successUrl: '/?upgraded=1&checkout_id={CHECKOUT_ID}',
          authenticatedUsersOnly: true,
          theme: 'dark',
        }),
      );
    }

    polarPlugins.push(portal({ returnUrl: baseURL, theme: 'dark' }));

    if (env.POLAR_WEBHOOK_SECRET) {
      polarPlugins.push(
        webhooks({
          secret: env.POLAR_WEBHOOK_SECRET,
          onSubscriptionActive: async (payload) => {
            const sub = payload.data;
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, {
              externalUserId: sub.customer?.external_id ?? null,
              polarCustomerId: sub.customer_id,
              email: sub.customer?.email ?? null,
              subscriptionId: sub.id,
              subscriptionStatus: sub.status,
              productId: sub.product_id,
              productName: sub.product?.name ?? null,
              metadataTier: typeof sub.metadata?.tier === 'string' ? sub.metadata.tier : null,
              currentPeriodEndIso: sub.current_period_end,
            });
          },
          onSubscriptionUpdated: async (payload) => {
            const sub = payload.data;
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            const downgraded =
              sub.status === 'canceled' || sub.status === 'unpaid' || Boolean(sub.ended_at);
            await applyPolarPlanUpdate(env, {
              externalUserId: sub.customer?.external_id ?? null,
              polarCustomerId: sub.customer_id,
              email: sub.customer?.email ?? null,
              subscriptionId: sub.id,
              subscriptionStatus: sub.status,
              productId: sub.product_id,
              productName: sub.product?.name ?? null,
              metadataTier: typeof sub.metadata?.tier === 'string' ? sub.metadata.tier : null,
              currentPeriodEndIso: sub.current_period_end,
              forcePlan: downgraded ? 'free' : null,
            });
          },
          onSubscriptionCanceled: async (payload) => {
            const sub = payload.data;
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, {
              externalUserId: sub.customer?.external_id ?? null,
              polarCustomerId: sub.customer_id,
              email: sub.customer?.email ?? null,
              subscriptionId: sub.id,
              subscriptionStatus: sub.status,
              productId: sub.product_id,
              currentPeriodEndIso: sub.current_period_end,
              forcePlan: sub.ended_at ? 'free' : null,
            });
          },
          onSubscriptionRevoked: async (payload) => {
            const sub = payload.data;
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, {
              externalUserId: sub.customer?.external_id ?? null,
              polarCustomerId: sub.customer_id,
              email: sub.customer?.email ?? null,
              subscriptionId: sub.id,
              subscriptionStatus: sub.status,
              productId: sub.product_id,
              currentPeriodEndIso: sub.current_period_end,
              forcePlan: 'free',
            });
          },
          onCustomerStateChanged: async (payload) => {
            const state = payload.data;
            // Team subscriptions pay for workspaces; the personal plan follows the others only.
            const activeSub = state.active_subscriptions?.find((s) => !s.metadata?.workspace_id) ?? null;
            await applyPolarPlanUpdate(env, {
              externalUserId: state.external_id ?? null,
              polarCustomerId: state.id,
              email: state.email ?? null,
              subscriptionId: activeSub?.id ?? null,
              subscriptionStatus: activeSub ? activeSub.status : 'none',
              productId: activeSub?.product_id ?? null,
              currentPeriodEndIso: activeSub?.current_period_end ?? null,
              forcePlan: activeSub ? null : 'free',
            });
          },
        }),
      );
    }

    const [firstPlugin, ...restPlugins] = polarPlugins;
    if (firstPlugin) {
      plugins.push(
        polar({
          client: polarCore,
          createCustomerOnSignUp: true,
          use: [firstPlugin, ...restPlugins],
        }),
      );
    }
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: 'sqlite',
      schema: authSchema,
    }),
    baseURL,
    basePath: '/api/auth',
    secret: env.BETTER_AUTH_SECRET || 'dev-only-pokki-better-auth-secret-32chars',
    trustedOrigins: [
      'https://pokki.me',
      'https://artifacts.kedalen.dev',
      'http://localhost:5173',
      'http://localhost:8787',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:8787',
    ],
    advanced: {
      ipAddress: {
        ipAddressHeaders: ['cf-connecting-ip'],
      },
    },
    user: {
      additionalFields: {
        plan: {
          type: 'string',
          required: false,
          defaultValue: 'free',
          input: false,
        },
        polarCustomerId: {
          type: 'string',
          required: false,
          input: false,
        },
        polarSubscriptionId: {
          type: 'string',
          required: false,
          input: false,
        },
        subscriptionStatus: {
          type: 'string',
          required: false,
          input: false,
        },
        currentPeriodEnd: {
          type: 'number',
          required: false,
          input: false,
        },
      },
    },
    socialProviders: {
      ...(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? { google: { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET } }
        : {}),
      ...(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET
        ? { github: { clientId: env.GITHUB_CLIENT_ID, clientSecret: env.GITHUB_CLIENT_SECRET } }
        : {}),
      ...(env.CLOUDFLARE_CLIENT_ID && env.CLOUDFLARE_CLIENT_SECRET
        ? {
            cloudflare: {
              clientId: env.CLOUDFLARE_CLIENT_ID,
              clientSecret: env.CLOUDFLARE_CLIENT_SECRET,
              // Cloudflare's /user API has no verified flag; we trust the account email (owner's
              // decision) so Cloudflare sign-ins can match per-pokki email grants.
              mapProfileToUser: () => ({ emailVerified: true }),
            },
          }
        : {}),
    },
    plugins,
  });
}

export type BetterAuthInstance = ReturnType<typeof createBetterAuth>;

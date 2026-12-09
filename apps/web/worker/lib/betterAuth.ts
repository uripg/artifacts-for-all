import { freePlan, type CatalogPlan, type PlanLimits } from '@afa/shared';
import { polar, portal, webhooks } from '@polar-sh/better-auth';
import { createPolarCore } from '@polar-sh/sdk/2026-10';
import { mcp } from '@better-auth/mcp';
import { betterAuth, type BetterAuthPlugin } from 'better-auth';
import { jwt } from 'better-auth/plugins';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { drizzle } from 'drizzle-orm/d1';
import { authSchema } from '../db/schema.js';
import type { Env } from '../types.js';
import { analyticsId, capture } from './analytics.js';
import { getCatalog, refreshCatalogQuietly } from './catalog.js';
import { resolveAppOrigin } from './origin.js';
import { applyTeamSubscription, ACTIVE_WORKSPACE_SQL, isPaying, setPokkiRetention, subscriptionChangedAt } from './teamBilling.js';

export async function syncUserPokkiRetention(env: Env, userId: string, plan: PlanLimits): Promise<void> {
  // Pokkis in a paid workspace follow the workspace's plan, not their owner's.
  await setPokkiRetention(env, `owner_id = ? AND NOT ${ACTIVE_WORKSPACE_SQL}`, [userId], plan);
}

// The catalog plan a Polar product belongs to (by its monthly or yearly price), if any.
export function planOfProduct(plans: CatalogPlan[], productId?: string | null): CatalogPlan | null {
  if (!productId) return null;
  return plans.find((p) => p.prices.month?.productId === productId || p.prices.year?.productId === productId) ?? null;
}

// A subscription webhook as the personal plan reads it (the Polar payload fields we use).
export interface PersonalSubscription {
  id: string;
  status: string;
  product_id?: string | null;
  customer_id?: string | null;
  current_period_end?: string | Date | null;
  ended_at?: unknown;
  modified_at?: string | Date | null;
  created_at?: string | Date | null;
  customer?: { external_id?: string | null; email?: string | null } | null;
}

const iso = (v: string | Date | null | undefined) => (v instanceof Date ? v.toISOString() : v ?? null);

// Applies a personal subscription webhook to its user. Paying (the same rule as team seats) gives
// the product's plan; anything else is Free. An event older than the last one applied is ignored,
// and a non-paying event for a subscription other than the user's current one cannot downgrade them.
export async function applyPolarPlanUpdate(env: Env, sub: PersonalSubscription, opts: { forceFree?: boolean } = {}): Promise<void> {
  const changedAt = subscriptionChangedAt({ modified_at: iso(sub.modified_at), created_at: iso(sub.created_at) });
  if (changedAt === null) {
    console.warn(`Subscription ${sub.id}: ignoring an event with no modified_at or created_at`);
    return;
  }
  let userRow: { id: string; plan: string; plan_product_id: string | null } | null = null;
  const pick = 'SELECT id, plan, plan_product_id FROM user WHERE';
  if (sub.customer?.external_id) {
    userRow = await env.DB.prepare(`${pick} id = ?`).bind(sub.customer.external_id).first();
  }
  if (!userRow && sub.customer_id) {
    userRow = await env.DB.prepare(`${pick} polar_customer_id = ?`).bind(sub.customer_id).first();
  }
  if (!userRow && sub.customer?.email) {
    userRow = await env.DB.prepare(`${pick} email = ?`).bind(sub.customer.email.trim().toLowerCase()).first();
  }
  if (!userRow) {
    console.warn(`Subscription ${sub.id}: no user matches its customer`);
    return;
  }

  // The plan is whatever the catalog says this product is; an unknown product keeps the current plan.
  const paying = !opts.forceFree && isPaying(sub);
  const catalog = await getCatalog(env);
  const bought = paying ? planOfProduct(catalog.plans, sub.product_id) : null;
  const plan = !paying
    ? freePlan(catalog)
    : bought ?? planOfProduct(catalog.plans, userRow.plan_product_id) ?? catalog.plans.find((p) => p.tier === userRow!.plan) ?? freePlan(catalog);
  const productId = !paying ? null : bought ? sub.product_id! : userRow.plan_product_id;

  const periodEndMs = sub.current_period_end ? Date.parse(String(iso(sub.current_period_end))) : null;

  const res = await env.DB.prepare(
    `UPDATE user
     SET plan = ?1,
         plan_product_id = ?2,
         polar_customer_id = COALESCE(?3, polar_customer_id),
         polar_subscription_id = ?4,
         subscription_status = ?5,
         current_period_end = ?6,
         polar_modified_at = ?7,
         updated_at = ?8
     WHERE id = ?9
       AND (polar_modified_at IS NULL OR polar_modified_at <= ?7)
       AND (?10 = 1 OR polar_subscription_id IS NULL OR polar_subscription_id = ?11)`,
  )
    .bind(
      plan.tier,
      productId,
      sub.customer_id ?? null,
      paying ? sub.id : null,
      sub.status ?? null,
      periodEndMs && Number.isFinite(periodEndMs) ? periodEndMs : null,
      changedAt,
      Date.now(),
      userRow.id,
      paying ? 1 : 0,
      sub.id,
    )
    .run();
  if (!res.meta?.changes) {
    console.warn(`Subscription ${sub.id}: not applied to user ${userRow.id} (an older event, or not their current subscription)`);
    return;
  }

  // Resetting retention pushes back every pokki's expiry, so only a real plan change does it.
  if (plan.tier !== userRow.plan) await syncUserPokkiRetention(env, userRow.id, plan);
}

export const MCP_SCOPES = ['pokki:read', 'pokki:write'] as const;
export const mcpResource = (origin: string) => `${origin.replace(/\/$/, '')}/mcp`;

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

    // Checkouts go through /api/v1/billing (products come from the catalog), so no checkout plugin here.
    const polarPlugins = [];

    polarPlugins.push(portal({ returnUrl: baseURL, theme: 'dark' }));

    if (env.POLAR_WEBHOOK_SECRET) {
      polarPlugins.push(
        webhooks({
          secret: env.POLAR_WEBHOOK_SECRET,
          onSubscriptionActive: async (payload) => {
            const sub = payload.data;
            if (sub.customer?.external_id) await capture(env, undefined, 'subscription_started', await analyticsId(sub.customer.external_id), { team: Boolean(sub.metadata?.workspace_id) });
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, sub);
          },
          onSubscriptionUpdated: async (payload) => {
            const sub = payload.data;
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, sub);
          },
          onSubscriptionCanceled: async (payload) => {
            const sub = payload.data;
            if (sub.customer?.external_id) await capture(env, undefined, 'subscription_canceled', await analyticsId(sub.customer.external_id), { team: Boolean(sub.metadata?.workspace_id) });
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            // Canceled at period end stays active (paying) until it ends.
            await applyPolarPlanUpdate(env, sub);
          },
          onSubscriptionRevoked: async (payload) => {
            const sub = payload.data;
            if (sub.customer?.external_id) await capture(env, undefined, 'subscription_ended', await analyticsId(sub.customer.external_id), { team: Boolean(sub.metadata?.workspace_id) });
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, sub, { forceFree: true });
          },
          // Plans, prices and benefits live in Polar: a change there refreshes the catalog now. A refresh
          // that fails (bad metadata, Polar down) keeps the last good catalog and must not fail the webhook.
          onProductCreated: async () => refreshCatalogQuietly(env),
          onProductUpdated: async () => refreshCatalogQuietly(env),
          onBenefitCreated: async () => refreshCatalogQuietly(env),
          onBenefitUpdated: async () => refreshCatalogQuietly(env),
          onCustomerStateChanged: async (payload) => {
            const state = payload.data;
            // Team subscriptions pay for workspaces; the personal plan follows the others only. With no
            // active one there is nothing to order the snapshot by: the subscription events downgrade.
            const activeSub = state.active_subscriptions?.find((s) => !s.metadata?.workspace_id);
            if (!activeSub) return;
            await applyPolarPlanUpdate(env, {
              ...activeSub,
              customer_id: state.id,
              customer: { external_id: state.external_id ?? null, email: state.email ?? null },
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

  // MCP connector (T-056): pokki.me is the OAuth 2.1 server for its own /mcp endpoint.
  // Dynamic client registration is open so Claude and other MCP clients can register themselves.
  // Typed as a plain plugin: its endpoint types reach into nested packages a composite build cannot name.
  const mcpPlugin: BetterAuthPlugin = mcp({
      loginPage: '/sign-in',
      consentPage: '/oauth/consent',
      resource: mcpResource(baseURL),
      scopes: ['openid', 'profile', 'email', 'offline_access', ...MCP_SCOPES],
      allowDynamicClientRegistration: true,
      allowUnauthenticatedClientRegistration: true,
      // Desktop and CLI clients (Claude Code, MCP Inspector) register http loopback redirects without
      // saying they are native apps (RFC 8252); allow exactly those, keep every other redirect https.
      allowInsecureRedirectUri: (url: URL) => url.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname),
  });
  const jwtPlugin: BetterAuthPlugin = jwt({ disableSettingJwtHeader: true });
  plugins.push(jwtPlugin, mcpPlugin);

  return betterAuth({
    disabledPaths: ['/token'],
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
    // Product analytics (apps/docs/tracking-plan.md): only a hash of the id, never the profile.
    databaseHooks: {
      user: { create: { after: async (user) => void (await capture(env, undefined, 'signed_up', await analyticsId(user.id))) } },
      session: { create: { after: async (session) => void (await capture(env, undefined, 'signed_in', await analyticsId(session.userId))) } },
    },
  });
}

export type BetterAuthInstance = ReturnType<typeof createBetterAuth>;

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
import { getCatalog, refreshCatalog } from './catalog.js';
import { resolveAppOrigin } from './origin.js';
import { applyTeamSubscription, ACTIVE_WORKSPACE_SQL, setPokkiRetention } from './teamBilling.js';

export async function syncUserPokkiRetention(env: Env, userId: string, plan: PlanLimits): Promise<void> {
  // Pokkis in a paid workspace follow the workspace's plan, not their owner's.
  await setPokkiRetention(env, `owner_id = ? AND NOT ${ACTIVE_WORKSPACE_SQL}`, [userId], plan);
}

// The catalog plan a Polar product belongs to (by its monthly or yearly price), if any.
export function planOfProduct(plans: CatalogPlan[], productId?: string | null): CatalogPlan | null {
  if (!productId) return null;
  return plans.find((p) => p.prices.month?.productId === productId || p.prices.year?.productId === productId) ?? null;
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
    currentPeriodEndIso?: string | null;
    forceFree?: boolean;
  },
): Promise<void> {
  let userRow: { id: string; plan: string; plan_product_id: string | null } | null = null;
  const pick = 'SELECT id, plan, plan_product_id FROM user WHERE';
  if (opts.externalUserId) {
    userRow = await env.DB.prepare(`${pick} id = ?`).bind(opts.externalUserId).first();
  }
  if (!userRow && opts.polarCustomerId) {
    userRow = await env.DB.prepare(`${pick} polar_customer_id = ?`).bind(opts.polarCustomerId).first();
  }
  if (!userRow && opts.email) {
    userRow = await env.DB.prepare(`${pick} email = ?`).bind(opts.email.trim().toLowerCase()).first();
  }
  if (!userRow) return;

  // The plan is whatever the catalog says this product is; an unknown product keeps the current plan.
  const catalog = await getCatalog(env);
  const bought = opts.forceFree ? null : planOfProduct(catalog.plans, opts.productId);
  const plan = opts.forceFree
    ? freePlan(catalog)
    : bought ?? planOfProduct(catalog.plans, userRow.plan_product_id) ?? catalog.plans.find((p) => p.tier === userRow!.plan) ?? freePlan(catalog);
  const productId = opts.forceFree ? null : bought ? opts.productId! : userRow.plan_product_id;

  const periodEndMs = opts.currentPeriodEndIso ? Date.parse(opts.currentPeriodEndIso) : null;
  const now = Date.now();

  await env.DB.prepare(
    `UPDATE user
     SET plan = ?,
         plan_product_id = ?,
         polar_customer_id = COALESCE(?, polar_customer_id),
         polar_subscription_id = COALESCE(?, polar_subscription_id),
         subscription_status = ?,
         current_period_end = ?,
         updated_at = ?
     WHERE id = ?`,
  )
    .bind(
      plan.tier,
      productId,
      opts.polarCustomerId ?? null,
      opts.subscriptionId ?? null,
      opts.subscriptionStatus ?? null,
      periodEndMs && Number.isFinite(periodEndMs) ? periodEndMs : null,
      now,
      userRow.id,
    )
    .run();

  await syncUserPokkiRetention(env, userRow.id, plan);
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
            if (await applyTeamSubscription(env, sub)) return; // a workspace's seats, not a personal plan
            await applyPolarPlanUpdate(env, {
              externalUserId: sub.customer?.external_id ?? null,
              polarCustomerId: sub.customer_id,
              email: sub.customer?.email ?? null,
              subscriptionId: sub.id,
              subscriptionStatus: sub.status,
              productId: sub.product_id,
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
              currentPeriodEndIso: sub.current_period_end,
              forceFree: downgraded,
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
              forceFree: Boolean(sub.ended_at),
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
              forceFree: true,
            });
          },
          // Plans, prices and benefits live in Polar: a change there refreshes the catalog now.
          onProductCreated: async () => void (await refreshCatalog(env)),
          onProductUpdated: async () => void (await refreshCatalog(env)),
          onBenefitCreated: async () => void (await refreshCatalog(env)),
          onBenefitUpdated: async () => void (await refreshCatalog(env)),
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
              forceFree: !activeSub,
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
  });
}

export type BetterAuthInstance = ReturnType<typeof createBetterAuth>;

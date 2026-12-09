import { planFor, teamLimits, type AccountUsage, type PlanLimits, type SubscriptionStatus, type UserProfile } from '@afa/shared';
import { ACTIVE_WORKSPACE_SQL } from './teamBilling.js';
import { aiCreditsUsed } from './aiCredits.js';
import type { Env } from '../types.js';
import { createBetterAuth, syncUserPokkiRetention } from './betterAuth.js';
import { getCatalog } from './catalog.js';
import { randomToken, sha256Hex } from './crypto.js';

export { syncUserPokkiRetention };

interface UserRow {
  id: string;
  email: string;
  name: string;
  image: string | null;
  handle?: string | null;
  provider_id?: string | null;
  plan: string;
  plan_product_id?: string | null;
  polar_customer_id: string | null;
  polar_subscription_id: string | null;
  subscription_status: SubscriptionStatus | null;
  current_period_end: number | null;
  created_at: number;
  updated_at: number;
}

function mapUserRow(row: UserRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    avatarUrl: row.image,
    provider: row.provider_id || 'google',
    plan: row.plan,
    planProductId: row.plan_product_id ?? null,
    subscriptionStatus: row.subscription_status,
    currentPeriodEnd: row.current_period_end,
    createdAt: Number(row.created_at),
    guest: row.email.endsWith(GUEST_EMAIL_SUFFIX),
    handle: row.handle ?? null,
  };
}

// Guests (T-unclaimed): user rows made by POST /auth/guest, with plan 'unclaimed' until claimed.
// The email never changes, so it marks a guest even mid-claim.
export const GUEST_EMAIL_SUFFIX = '@guest.pokki.invalid';
export const GUEST_ERROR = { error: 'Guests cannot do this. Run `pokki login` to sign in; your pokkis come with you.', code: 'GUEST' };

export interface AuthContext {
  user: UserProfile;
  authMethod: 'cli_token' | 'session' | 'mcp';
}

// Requests the worker makes to its own API for a caller it already verified (the MCP tools, T-058).
// Keyed by the Request object itself, so nothing a client sends can claim an identity here.
export const internalCallers = new WeakMap<Request, AuthContext>();

export async function loadUserProfile(env: Env, userId: string): Promise<UserProfile | null> {
  const row = await env.DB.prepare(
    `SELECT u.*,
            (SELECT a.provider_id FROM account a WHERE a.user_id = u.id LIMIT 1) AS provider_id
     FROM user u
     WHERE u.id = ?`,
  )
    .bind(userId)
    .first<UserRow>();
  return row ? mapUserRow(row) : null;
}

export async function resolveAuthUser(
  request: Request,
  env: Env,
): Promise<AuthContext | null> {
  if (!env.DB) return null;
  const internal = internalCallers.get(request);
  if (internal) return internal;
  const now = Date.now();

  const authHeader = request.headers.get('Authorization');
  if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer.startsWith('pk_')) {
      const tokenHash = await sha256Hex(bearer);
      const row = await env.DB.prepare(
        `SELECT u.*,
                t.id AS cli_token_id,
                (SELECT a.provider_id FROM account a WHERE a.user_id = u.id LIMIT 1) AS provider_id
         FROM cli_tokens t
         JOIN user u ON u.id = t.user_id
         WHERE t.token_hash = ? AND t.revoked_at IS NULL`,
      )
        .bind(tokenHash)
        .first<UserRow & { cli_token_id: string }>();

      if (row) {
        await env.DB.prepare('UPDATE cli_tokens SET last_used_at = ? WHERE id = ?')
          .bind(now, row.cli_token_id)
          .run();
        return { user: mapUserRow(row), authMethod: 'cli_token' };
      }
      return null;
    }
  }

  if (!request.headers.get('Cookie')) {
    return null;
  }

  const ba = createBetterAuth(env, request);
  const session = await ba.api.getSession({ headers: request.headers });
  const userId = session?.user?.id;
  if (!userId) return null;

  const user = await loadUserProfile(env, userId);
  return user ? { user, authMethod: 'session' } : null;
}

// A sub-pokki made inside a live canvas of the same owner and scope does not count toward the plan
// cap (D-01); its storage does. parent_id is set only at creation, so linking a pokki never frees it.
export const TOP_LEVEL_SQL = `NOT EXISTS (
  SELECT 1 FROM pokkis par
  WHERE par.id = pokkis.parent_id AND par.owner_id = pokkis.owner_id AND par.deleted_at IS NULL
    AND par.workspace_id IS pokkis.workspace_id)`;

export async function getUserUsage(env: Env, user: UserProfile): Promise<AccountUsage> {
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT COALESCE(SUM(CASE WHEN ${TOP_LEVEL_SQL} THEN 1 ELSE 0 END), 0) AS cnt, COALESCE(SUM(storage_bytes), 0) AS bytes
     FROM pokkis
     WHERE owner_id = ? AND NOT ${ACTIVE_WORKSPACE_SQL} AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?)`,
  )
    .bind(user.id, now)
    .first<{ cnt: number; bytes: number }>();

  const plan = planFor(await getCatalog(env), { plan: user.plan, productId: user.planProductId });
  return {
    plan: plan.tier,
    limits: plan,
    activeArtifacts: Number(row?.cnt ?? 0),
    storageBytes: Number(row?.bytes ?? 0),
    aiCreditsUsed: await aiCreditsUsed(env, `user:${user.id}`),
  };
}

// Workspace pokkis use pooled limits instead of their creator's plan: the Team plan's per-seat
// limits (from the Polar catalog) times the paid seats.
export async function workspaceLimits(env: Env, seats: number): Promise<PlanLimits> {
  return teamLimits(await getCatalog(env), seats);
}

export async function getWorkspaceUsage(
  env: Env,
  workspaceId: string,
): Promise<{ limits: PlanLimits; activeArtifacts: number; storageBytes: number; seats: number; ownerId: string } | null> {
  const row = await env.DB.prepare(
    `SELECT w.seats, w.owner_id,
       (SELECT COALESCE(SUM(CASE WHEN ${TOP_LEVEL_SQL} THEN 1 ELSE 0 END), 0) FROM pokkis
        WHERE workspace_id = w.id AND deleted_at IS NULL) AS cnt,
       (SELECT COALESCE(SUM(storage_bytes), 0) FROM pokkis WHERE workspace_id = w.id AND deleted_at IS NULL) AS bytes
     FROM workspaces w WHERE w.id = ?`,
  )
    .bind(workspaceId)
    .first<{ seats: number; owner_id: string; cnt: number; bytes: number }>();
  if (!row) return null;
  return {
    limits: await workspaceLimits(env, Number(row.seats)),
    activeArtifacts: Number(row.cnt),
    storageBytes: Number(row.bytes),
    seats: Number(row.seats),
    ownerId: row.owner_id,
  };
}

export async function createCliToken(
  env: Env,
  userId: string,
  name: string,
): Promise<{ id: string; token: string; prefix: string; name: string }> {
  const now = Date.now();
  const token = randomToken(24, 'pk_');
  const prefix = token.slice(0, 10);
  const tokenHash = await sha256Hex(token);
  const id = crypto.randomUUID();
  const safeName = name.trim().slice(0, 80) || 'Pokki CLI';

  await env.DB.prepare(
    `INSERT INTO cli_tokens (id, user_id, name, token_hash, prefix, created_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
  )
    .bind(id, userId, safeName, tokenHash, prefix, now)
    .run();

  return { id, token, prefix, name: safeName };
}

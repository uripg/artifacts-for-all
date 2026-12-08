import { planFor, teamLimits } from '@afa/shared';
import type { Env } from '../types.js';
import { getCatalog } from './catalog.js';

// pokki.use('ai') (T-044): one credit per call, bounded in size, charged to the pokki owner's account
// (or its paid workspace). Credits per month come from the plan in Polar; at zero calls stop.
export const AI_MAX_INPUT_CHARS = 16_000;
export const AI_MAX_OUTPUT_TOKENS = 1024;
// Overridable with the AI_MODEL var; Workers AI retires models, so check the catalog when it fails.
export const AI_DEFAULT_MODEL = '@cf/meta/llama-4-scout-17b-16e-instruct';

export const aiPeriod = (now = Date.now()) => new Date(now).toISOString().slice(0, 7);

export async function aiAccountFor(
  env: Env,
  pokkiId: string,
): Promise<{ account: string; limit: number; type: string; enabled: boolean } | null> {
  const row = await env.DB.prepare(
    `SELECT p.owner_id, p.workspace_id, p.type, p.ai_enabled, w.seats, u.plan, u.plan_product_id
     FROM pokkis p JOIN user u ON u.id = p.owner_id LEFT JOIN workspaces w ON w.id = p.workspace_id
     WHERE p.id = ? AND p.deleted_at IS NULL`,
  )
    .bind(pokkiId)
    .first<{ owner_id: string; workspace_id: string | null; type: string; ai_enabled: number; seats: number | null; plan: string; plan_product_id: string | null }>();
  if (!row) return null;
  const catalog = await getCatalog(env);
  const gate = { type: row.type, enabled: Number(row.ai_enabled) === 1 };
  if (row.workspace_id && Number(row.seats) > 0) {
    return { account: `ws:${row.workspace_id}`, limit: teamLimits(catalog, Number(row.seats)).aiCreditsPerMonth, ...gate };
  }
  return { account: `user:${row.owner_id}`, limit: planFor(catalog, { plan: row.plan, productId: row.plan_product_id }).aiCreditsPerMonth, ...gate };
}

/** Takes one credit if any are left this month; the check and the charge are one statement.
 * Returns the month charged (for a refund), or null when none are left. */
export async function chargeAiCredit(env: Env, account: string, limit: number): Promise<string | null> {
  if (limit <= 0) return null;
  const period = aiPeriod();
  const res = await env.DB.prepare(
    `INSERT INTO ai_usage (account, period, used) VALUES (?1, ?2, 1)
     ON CONFLICT(account, period) DO UPDATE SET used = used + 1 WHERE used < ?3`,
  )
    .bind(account, period, limit)
    .run();
  return res.meta?.changes ? period : null;
}

export async function refundAiCredit(env: Env, account: string, period: string): Promise<void> {
  await env.DB.prepare('UPDATE ai_usage SET used = MAX(0, used - 1) WHERE account = ? AND period = ?').bind(account, period).run();
}

export async function aiCreditsUsed(env: Env, account: string): Promise<number> {
  const row = await env.DB.prepare('SELECT used FROM ai_usage WHERE account = ? AND period = ?')
    .bind(account, aiPeriod())
    .first<{ used: number }>()
    .catch(() => null);
  return Number(row?.used ?? 0);
}

import { Hono } from 'hono';
import type { Env } from '../types.js';
import { planFor, UNCLAIMED_TIER, type PlanLimits } from '@afa/shared';
import {
  createCliToken,
  getUserUsage,
  GUEST_EMAIL_SUFFIX,
  GUEST_ERROR,
  resolveAuthUser,
} from '../lib/auth.js';
import { getCatalog } from '../lib/catalog.js';
import { setPokkiRetention } from '../lib/teamBilling.js';
import { randomHumanCode, randomToken, sha256Hex } from '../lib/crypto.js';
import { resolveAppOrigin } from '../lib/origin.js';
import { rateLimit } from '../lib/rateLimit.js';
import { analyticsId, capture } from '../lib/analytics.js';

export const authRouter = new Hono<{ Bindings: Env }>();

function getProviderAvailability(env: Env) {
  return {
    google: Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    github: Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
    cloudflare: Boolean(env.CLOUDFLARE_CLIENT_ID && env.CLOUDFLARE_CLIENT_SECRET),
    polar: Boolean(env.POLAR_ACCESS_TOKEN),
  };
}

authRouter.get('/providers', (c) => {
  return c.json(getProviderAvailability(c.env));
});

authRouter.get('/me', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  const providers = getProviderAvailability(c.env);
  if (!auth) {
    return c.json({ user: null, usage: null, providers });
  }
  const usage = await getUserUsage(c.env, auth.user);
  return c.json({ user: auth.user, usage, providers });
});

authRouter.get('/tokens', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Unauthorized' }, 401);
  const rows = await c.env.DB.prepare(
    `SELECT id, name, prefix, last_used_at, created_at
     FROM cli_tokens
     WHERE user_id = ? AND revoked_at IS NULL
     ORDER BY created_at DESC`,
  )
    .bind(auth.user.id)
    .all<{
      id: string;
      name: string;
      prefix: string;
      last_used_at: number | null;
      created_at: number;
    }>();

  return c.json({
    tokens: (rows.results || []).map((r) => ({
      id: r.id,
      name: r.name,
      prefix: r.prefix,
      lastUsedAt: r.last_used_at,
      createdAt: r.created_at,
    })),
  });
});

authRouter.delete('/tokens/:tokenId', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Unauthorized' }, 401);
  const tokenId = c.req.param('tokenId');
  await c.env.DB.prepare(
    'UPDATE cli_tokens SET revoked_at = ? WHERE id = ? AND user_id = ? AND revoked_at IS NULL',
  )
    .bind(Date.now(), tokenId, auth.user.id)
    .run();
  return c.json({ ok: true });
});

// --- Guests: the CLI works before sign-in; pokkis stay unclaimed until `pokki login` claims them ---

// Guests with nothing live left, past their retention plus a day, go. Bounded per call.
async function deleteStaleGuests(env: Env, unclaimed: PlanLimits, now: number): Promise<void> {
  const cutoff = now - ((unclaimed.retentionDays ?? 0) + 1) * 86_400_000;
  const { results } = await env.DB.prepare(
    `SELECT u.id FROM user u WHERE u.plan = ? AND u.created_at < ?
       AND NOT EXISTS (SELECT 1 FROM pokkis p WHERE p.owner_id = u.id AND p.deleted_at IS NULL AND (p.expires_at IS NULL OR p.expires_at > ?))
     LIMIT 20`,
  )
    .bind(UNCLAIMED_TIER, cutoff, now)
    .all<{ id: string }>();
  for (const { id } of results ?? []) {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM cli_tokens WHERE user_id = ?').bind(id),
      env.DB.prepare('DELETE FROM user WHERE id = ?').bind(id),
    ]);
  }
}

authRouter.post('/guest', rateLimit('GUEST_LIMITER', 'guest'), async (c) => {
  const { unclaimed } = await getCatalog(c.env);
  if (!unclaimed) {
    return c.json({ error: 'Sign in required. Run `pokki login` in your terminal or sign in on the web.', code: 'GUESTS_DISABLED' }, 403);
  }
  const body = (await c.req.json().catch(() => null)) as { label?: unknown } | null;
  const label = typeof body?.label === 'string' ? body.label : 'Pokki CLI (guest)';
  const now = Date.now();
  await deleteStaleGuests(c.env, unclaimed, now);
  const id = crypto.randomUUID();
  await c.env.DB.prepare(
    `INSERT INTO user (id, name, email, email_verified, created_at, updated_at, plan) VALUES (?, 'Guest', ?, 0, ?, ?, ?)`,
  )
    .bind(id, `guest-${id}${GUEST_EMAIL_SUFFIX}`, now, now, UNCLAIMED_TIER)
    .run();
  const { token } = await createCliToken(c.env, id, label);
  return c.json({ token, user: { id, name: 'Guest', email: null, plan: UNCLAIMED_TIER, guest: true }, limits: unclaimed }, 201);
});

// Moves a guest's pokkis to the signed-in caller, with the caller's retention, then removes the guest.
authRouter.post('/claim', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required. Run `pokki login`.' }, 401);
  if (auth.user.guest) return c.json(GUEST_ERROR, 403);
  const body = (await c.req.json().catch(() => null)) as { guestToken?: unknown } | null;
  if (typeof body?.guestToken !== 'string' || !body.guestToken.trim()) return c.json({ error: 'Provide { guestToken }' }, 400);
  const guest = await c.env.DB.prepare(
    `SELECT u.id FROM cli_tokens t JOIN user u ON u.id = t.user_id
     WHERE t.token_hash = ? AND t.revoked_at IS NULL AND u.email LIKE ?`,
  )
    .bind(await sha256Hex(body.guestToken.trim()), `%${GUEST_EMAIL_SUFFIX}`)
    .first<{ id: string }>();
  if (!guest) return c.json({ claimed: 0 });
  // Take the guest row first so two accounts cannot both claim it; a retry by the same account resumes.
  const marker = `claimed:${auth.user.id}`;
  const won = await c.env.DB.prepare('UPDATE user SET plan = ?1, updated_at = ?2 WHERE id = ?3 AND plan IN (?4, ?1)')
    .bind(marker, Date.now(), guest.id, UNCLAIMED_TIER)
    .run();
  if (won.meta?.changes !== 1) return c.json({ claimed: 0 });

  const now = Date.now();
  const live = `owner_id = ? AND (expires_at IS NULL OR expires_at > ?)`;
  const row = await c.env.DB.prepare(`SELECT COUNT(*) AS n FROM pokkis WHERE deleted_at IS NULL AND ${live}`)
    .bind(guest.id, now)
    .first<{ n: number }>();
  const plan = planFor(await getCatalog(c.env), { plan: auth.user.plan, productId: auth.user.planProductId });
  await setPokkiRetention(c.env, live, [guest.id, now], plan, auth.user.id);
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE pokkis SET owner_id = ? WHERE owner_id = ?').bind(auth.user.id, guest.id),
    c.env.DB.prepare('UPDATE OR IGNORE pokki_types SET owner_id = ? WHERE owner_id = ?').bind(auth.user.id, guest.id),
    c.env.DB.prepare('DELETE FROM pokki_types WHERE owner_id = ?').bind(guest.id),
    c.env.DB.prepare('DELETE FROM cli_tokens WHERE user_id = ?').bind(guest.id),
    c.env.DB.prepare('DELETE FROM user WHERE id = ?').bind(guest.id),
  ]);
  // One person in PostHog: the guest's events join the account's. The guest id goes in `alias`, the slot that must never have been identified.
  await capture(c.env, undefined, '$create_alias', await analyticsId(auth.user.id), { alias: await analyticsId(guest.id) });
  return c.json({ claimed: Number(row?.n ?? 0) });
});

// --- CLI Device Authorization Flow ---

authRouter.use('/device/*', rateLimit('DEVICE_LIMITER', 'device'));

// MCP connectors (T-057): clients the user approved, newest use first, and revoking one.
const scopeList = (raw: string | null): string[] => {
  if (!raw) return [];
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.map(String) : [];
  } catch {
    return raw.split(/[ ,]+/).filter(Boolean);
  }
};

authRouter.get('/connected-apps', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Unauthorized' }, 401);
  const { results } = await c.env.DB.prepare(
    `SELECT cs.client_id, cl.name, cl.uri, cl.redirect_uris, cs.scopes, cs.created_at, cs.updated_at
     FROM oauth_consent cs JOIN oauth_client cl ON cl.client_id = cs.client_id
     WHERE cs.user_id = ? ORDER BY cs.updated_at DESC`,
  )
    .bind(auth.user.id)
    .all<{ client_id: string; name: string | null; uri: string | null; redirect_uris: string; scopes: string; created_at: number; updated_at: number }>();
  return c.json({
    apps: results.map((r) => ({
      clientId: r.client_id,
      name: r.name || 'Unnamed app',
      host: (() => {
        try {
          return new URL(r.uri || scopeList(r.redirect_uris)[0] || '').host;
        } catch {
          return null;
        }
      })(),
      scopes: scopeList(r.scopes).filter((s) => s.startsWith('pokki:')),
      connectedAt: r.created_at,
      lastUsedAt: r.updated_at,
    })),
  });
});

authRouter.delete('/connected-apps/:clientId', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Unauthorized' }, 401);
  const clientId = c.req.param('clientId');
  const now = Date.now();
  // Removing the consent is what /mcp checks on every call; revoking the tokens stops refreshes too.
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM oauth_consent WHERE client_id = ? AND user_id = ?').bind(clientId, auth.user.id),
    c.env.DB.prepare('UPDATE oauth_refresh_token SET revoked = ? WHERE client_id = ? AND user_id = ? AND revoked IS NULL').bind(now, clientId, auth.user.id),
    c.env.DB.prepare('UPDATE oauth_access_token SET revoked = ? WHERE client_id = ? AND user_id = ? AND revoked IS NULL').bind(now, clientId, auth.user.id),
  ]);
  return c.json({ ok: true });
});

authRouter.post('/device/start', async (c) => {
  const now = Date.now();
  const expiresAt = now + 10 * 60 * 1000;
  const deviceCode = randomToken(32);
  const userCode = randomHumanCode();
  const body = (await c.req.json().catch(() => ({}))) as { label?: string };
  const label = typeof body.label === 'string' ? body.label.trim().slice(0, 80) : 'Pokki CLI';

  // Expired codes go; a token approved but never picked up is revoked so it does not stay live unseen.
  const stale = await c.env.DB.prepare(
    `SELECT cli_token_plaintext FROM device_codes WHERE expires_at < ? AND cli_token_plaintext IS NOT NULL`,
  )
    .bind(now)
    .all<{ cli_token_plaintext: string }>();
  for (const r of stale.results ?? []) {
    await c.env.DB.prepare('UPDATE cli_tokens SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL')
      .bind(now, await sha256Hex(r.cli_token_plaintext))
      .run();
  }
  await c.env.DB.prepare('DELETE FROM device_codes WHERE expires_at < ?').bind(now).run();

  await c.env.DB.prepare(
    `INSERT INTO device_codes (device_code, user_code, status, label, expires_at, created_at)
     VALUES (?, ?, 'pending', ?, ?, ?)`,
  )
    .bind(deviceCode, userCode, label || 'Pokki CLI', expiresAt, now)
    .run();

  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  return c.json({
    deviceCode,
    userCode,
    verificationUrl: `${appOrigin}/cli-auth?code=${encodeURIComponent(userCode)}`,
    intervalSec: 2,
    expiresInSec: 600,
  });
});

authRouter.post('/device/approve', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) {
    return c.json({ error: 'Sign in in the browser first before authorizing the CLI.' }, 401);
  }
  if (auth.user.guest) return c.json(GUEST_ERROR, 403);
  const body = (await c.req.json().catch(() => null)) as {
    userCode?: string;
    label?: string;
  } | null;
  const code = body?.userCode?.trim().toUpperCase();
  if (!code) {
    return c.json({ error: 'Missing device code.' }, 400);
  }

  const now = Date.now();
  const row = await c.env.DB.prepare(
    `SELECT device_code, status, label, expires_at
     FROM device_codes
     WHERE user_code = ?`,
  )
    .bind(code)
    .first<{ device_code: string; status: string; label: string | null; expires_at: number }>();

  if (!row || row.expires_at < now) {
    return c.json({ error: 'Code is invalid or expired. Re-run `pokki login`.' }, 410);
  }
  if (row.status !== 'pending') {
    return c.json({ error: 'Code has already been used.' }, 409);
  }

  const tokenLabel = body?.label?.trim() || row.label || 'Pokki CLI';
  // Claim the code before minting, so a concurrent approval cannot leave a second live token behind.
  const claim = await c.env.DB.prepare(
    `UPDATE device_codes SET status = 'approved', user_id = ?, label = ?
     WHERE device_code = ? AND status = 'pending' AND expires_at >= ?`,
  )
    .bind(auth.user.id, tokenLabel, row.device_code, now)
    .run();
  if (claim.meta?.changes !== 1) {
    return c.json({ error: 'Code has already been used.' }, 409);
  }

  let created: Awaited<ReturnType<typeof createCliToken>>;
  try {
    created = await createCliToken(c.env, auth.user.id, tokenLabel);
    await c.env.DB.prepare('UPDATE device_codes SET cli_token_plaintext = ? WHERE device_code = ?')
      .bind(created.token, row.device_code)
      .run();
  } catch (err) {
    // Release the claim so the user can approve again.
    await c.env.DB.prepare("UPDATE device_codes SET status = 'pending', user_id = NULL WHERE device_code = ?")
      .bind(row.device_code)
      .run();
    throw err;
  }

  return c.json({ ok: true, userCode: code, prefix: created.prefix });
});

authRouter.post('/device/poll', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { deviceCode?: string } | null;
  const deviceCode = body?.deviceCode?.trim();
  if (!deviceCode) {
    return c.json({ error: 'Missing deviceCode' }, 400);
  }

  const now = Date.now();
  const row = await c.env.DB.prepare(
    `SELECT device_code, status, user_id, cli_token_plaintext, expires_at
     FROM device_codes
     WHERE device_code = ?`,
  )
    .bind(deviceCode)
    .first<{
      device_code: string;
      status: string;
      user_id: string | null;
      cli_token_plaintext: string | null;
      expires_at: number;
    }>();

  if (row?.status === 'consumed') {
    return c.json({ status: 'consumed' }, 410);
  }
  if (!row || row.expires_at < now) {
    return c.json({ status: 'expired' }, 410);
  }
  // Approved but the token is not stored yet: the approval is still in flight.
  if (row.status === 'pending' || (row.status === 'approved' && !row.cli_token_plaintext)) {
    return c.json({ status: 'pending' });
  }
  if (row.status !== 'approved' || !row.cli_token_plaintext || !row.user_id) {
    return c.json({ status: 'expired' }, 410);
  }

  const token = row.cli_token_plaintext;
  // Only the poll whose UPDATE wins receives the token.
  const won = await c.env.DB.prepare(
    `UPDATE device_codes
     SET status = 'consumed', cli_token_plaintext = NULL
     WHERE device_code = ? AND status = 'approved' AND cli_token_plaintext = ?`,
  )
    .bind(deviceCode, token)
    .run();
  if (won.meta?.changes !== 1) {
    return c.json({ status: 'consumed' }, 410);
  }

  const syntheticReq = new Request(c.req.url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const auth = await resolveAuthUser(syntheticReq, c.env);
  const usage = auth ? await getUserUsage(c.env, auth.user) : null;

  return c.json({
    status: 'approved',
    token,
    user: auth?.user ?? null,
    usage,
  });
});

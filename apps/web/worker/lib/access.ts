import { UNCLAIMED_TIER } from '@afa/shared';
import type { Env } from '../types.js';
import { type AuthContext, resolveAuthUser } from './auth.js';
import { hmacSha256Base64, timingSafeEqualHex } from './crypto.js';

export type GrantRole = 'viewer' | 'commenter' | 'editor';

// Set only by the worker on WebSocket upgrades of sign-in-only pokkis: the socket may not
// be promoted to editor by an in-band edit secret or write token.
export const NO_UPGRADE_HEADER = 'X-Pokki-No-Editor-Upgrade';
export type AccessRole = GrantRole | 'owner';

const RANK: Record<AccessRole, number> = { viewer: 1, commenter: 2, editor: 3, owner: 4 };

export function isGrantRole(value: unknown): value is GrantRole {
  return value === 'viewer' || value === 'commenter' || value === 'editor';
}

export function roleAllows(role: AccessRole | null, needed: AccessRole): boolean {
  return role !== null && RANK[role] >= RANK[needed];
}

// What a request to /artifacts/:id[/...] needs on a sign-in-only pokki.
export function requiredLevel(method: string, path: string): AccessRole {
  const m = method.toUpperCase();
  if (m === 'GET' || m === 'HEAD') return 'viewer';
  if (/\/comments(\/[^/]+)?$/.test(path) && (m === 'POST' || m === 'PATCH')) return 'commenter';
  if (/\/form\/responses$/.test(path) && m === 'POST') return 'commenter';
  if (/\/kv$/.test(path) && (m === 'PUT' || m === 'DELETE')) return 'commenter';
  // AI inside a page is used by whoever views it (the owner pays; credits and opt-in still apply).
  if (/\/ai$/.test(path) && m === 'POST') return 'viewer';
  // A remix copies what the caller can already read into a pokki of their own.
  if (/\/remix$/.test(path) && m === 'POST') return 'viewer';
  return 'editor';
}

export function normalizeEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254 ? email : null;
}

export interface PokkiAccess {
  exists: boolean;
  gated: boolean;
  role: AccessRole | null;
  unclaimed?: boolean; // the owner is a guest
  // Set for owners and editor grants: lets the worker act with edit rights on their behalf.
  editSecret?: string;
}

const authCache = new WeakMap<Request, Promise<AuthContext | null>>();
export function resolveAuthUserCached(request: Request, env: Env): Promise<AuthContext | null> {
  let p = authCache.get(request);
  if (!p) {
    p = resolveAuthUser(request, env);
    authCache.set(request, p);
  }
  return p;
}

export async function resolveAccess(env: Env, request: Request, id: string): Promise<PokkiAccess> {
  if (!env.DB) return { exists: false, gated: false, role: null };
  const row = await env.DB.prepare(
    `SELECT owner_id, edit_secret, require_sign_in, (SELECT plan FROM user WHERE id = pokkis.owner_id) AS owner_plan
     FROM pokkis WHERE id = ? AND deleted_at IS NULL`,
  )
    .bind(id)
    .first<{ owner_id: string; edit_secret: string; require_sign_in: number; owner_plan: string | null }>();
  if (!row) return { exists: false, gated: false, role: null };
  const gated = Number(row.require_sign_in) === 1;
  const unclaimed = row.owner_plan === UNCLAIMED_TIER;
  const auth = await resolveAuthUserCached(request, env);
  if (!auth) return { exists: true, gated, unclaimed, role: null };
  if (auth.user.id === row.owner_id) {
    return { exists: true, gated, unclaimed, role: 'owner', editSecret: row.edit_secret };
  }
  // Grants and workspace membership match the account's verified email only; the highest role wins.
  const roles = await env.DB.prepare('SELECT role FROM pokki_roles WHERE pokki_id = ? AND user_id = ?')
    .bind(id, auth.user.id)
    .all<{ role: string }>();
  const role = (roles.results ?? [])
    .map((r) => r.role)
    .filter(isGrantRole)
    .reduce<GrantRole | null>((best, r) => (best && RANK[best] >= RANK[r] ? best : r), null);
  return {
    exists: true,
    gated,
    unclaimed,
    role,
    editSecret: role === 'editor' ? row.edit_secret : undefined,
  };
}

// The caller's role in a workspace: 'owner' manages it; members hold a grant role.
export async function workspaceRole(env: Env, workspaceId: string, userId: string): Promise<AccessRole | null> {
  const row = await env.DB.prepare(
    `SELECT w.owner_id, (SELECT m.role FROM active_workspace_members m JOIN user u
       ON u.id = ?2 AND u.email_verified = 1 AND lower(u.email) = m.email WHERE m.workspace_id = w.id) AS role
     FROM workspaces w WHERE w.id = ?1`,
  )
    .bind(workspaceId, userId)
    .first<{ owner_id: string; role: string | null }>();
  if (!row) return null;
  if (row.owner_id === userId) return 'owner';
  return isGrantRole(row.role) ? row.role : null;
}

// Render tokens let the sandbox host (which never sees the session cookie) serve HTML of a
// sign-in-only pokki: "<expSec>.<base64 HMAC-SHA256(secret, "render:<id>:<expSec>")>".
async function renderSig(secret: string, id: string, expSec: number): Promise<string> {
  return hmacSha256Base64(new TextEncoder().encode(secret), `render:${id}:${expSec}`);
}

export async function signRenderToken(secret: string, id: string, expSec: number): Promise<string> {
  return `${expSec}.${await renderSig(secret, id, expSec)}`;
}

export async function verifyRenderToken(
  secret: string | undefined,
  id: string,
  token: string | null | undefined,
  nowSec: number,
): Promise<boolean> {
  if (!secret || !token) return false;
  const dot = token.indexOf('.');
  const expSec = Number(token.slice(0, dot));
  if (dot <= 0 || !Number.isInteger(expSec) || expSec < nowSec) return false;
  const expected = await renderSig(secret, id, expSec);
  const toHex = (s: string) =>
    Array.from(s, (ch) => ch.charCodeAt(0).toString(16).padStart(2, '0')).join('');
  const given = token.slice(dot + 1);
  return given.length === expected.length && timingSafeEqualHex(toHex(given), toHex(expected));
}

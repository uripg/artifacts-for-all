import type { Context, Next } from 'hono';
import type { Env } from '../types.js';
import { resolveAuthUserCached } from './access.js';
import { sha256Hex } from './crypto.js';
import { isLocalHost } from './origin.js';

// Product analytics, sent from the server to PostHog (EU). See apps/docs/tracking-plan.md.
// Privacy rules: events carry no content, titles, names, emails, IPs, pokki ids or secrets.
// People are keyed by a hash of their internal id; visitors who are not signed in are not profiled.
export const POSTHOG_HOST = 'https://eu.i.posthog.com';

type Props = Record<string, string | number | boolean | undefined>;
type Rule = [method: string, path: RegExp, event: string, props?: (m: RegExpExecArray) => Props];

const P = '/artifacts/[^/]+';
// One line per tracked API call; matched against the path without its /api/v1 prefix.
export const RULES: Rule[] = [
  ['POST', /^\/artifacts$/, 'pokki_created'],
  ['POST', new RegExp(`^${P}/canvas/sub-artifacts$`), 'pokki_created', () => ({ inside_canvas: true })],
  ['POST', new RegExp(`^${P}/(ops|patch|doc/markdown|sheet/cells|slides|app/files|dashboard/widgets|review/files|board/cards|board/move|canvas/pages|canvas/nodes|canvas/edges)$`), 'pokki_edited', (m) => ({ via: m[1]!.replace('/', '_') })],
  ['DELETE', new RegExp(`^${P}$`), 'pokki_deleted'],
  ['POST', new RegExp(`^${P}/versions/\\d+/restore$`), 'pokki_version_restored'],
  ['POST', new RegExp(`^${P}/comments$`), 'comment_posted'],
  ['PATCH', new RegExp(`^${P}/comments/[^/]+$`), 'comment_updated'],
  ['POST', new RegExp(`^${P}/suggestions$`), 'suggestion_created'],
  ['POST', new RegExp(`^${P}/suggestions/[^/]+/(accept|reject)$`), 'suggestion_decided', (m) => ({ decision: m[1] })],
  ['POST', new RegExp(`^${P}/asks$`), 'ask_sent'],
  ['POST', new RegExp(`^${P}/asks/[^/]+/replies$`), 'ask_answered'],
  ['POST', new RegExp(`^${P}/asks/settings$`), 'ask_settings_changed'],
  ['POST', new RegExp(`^${P}/access$`), 'access_granted'],
  ['DELETE', new RegExp(`^${P}/access$`), 'access_revoked'],
  ['PUT', new RegExp(`^${P}/access/settings$`), 'access_settings_changed'],
  ['POST', new RegExp(`^${P}/secrets/rotate$`), 'edit_link_rotated'],
  ['PUT', new RegExp(`^${P}/design$`), 'design_linked'],
  ['DELETE', new RegExp(`^${P}/design$`), 'design_unlinked'],
  ['PUT', new RegExp(`^${P}/webhook$`), 'webhook_set'],
  ['DELETE', new RegExp(`^${P}/webhook$`), 'webhook_removed'],
  ['PUT', new RegExp(`^${P}/workspace$`), 'pokki_moved_to_workspace'],
  ['PUT', new RegExp(`^${P}/listing$`), 'pokki_listing_changed'],
  ['POST', new RegExp(`^${P}/remix$`), 'pokki_remixed'],
  ['POST', new RegExp(`^${P}/form/responses$`), 'form_response_submitted'],
  ['POST', new RegExp(`^${P}/assets$`), 'asset_uploaded'],
  ['POST', new RegExp(`^${P}/ai$`), 'page_ai_used'],
  ['POST', new RegExp(`^${P}/db/`), 'page_db_written'],
  ['PUT', /^\/types\/[^/]+$/, 'type_saved'],
  ['DELETE', /^\/types\/[^/]+$/, 'type_deleted'],
  ['PUT', /^\/me\/handle$/, 'handle_claimed'],
  ['POST', /^\/workspaces$/, 'workspace_created'],
  ['PUT', /^\/workspaces\/[^/]+\/members$/, 'workspace_member_added'],
  ['DELETE', /^\/workspaces\/[^/]+\/members$/, 'workspace_member_removed'],
  ['POST', /^\/auth\/device\/approve$/, 'cli_linked'],
  ['DELETE', /^\/auth\/tokens\/[^/]+$/, 'cli_token_revoked'],
  ['DELETE', /^\/auth\/connected-apps\/[^/]+$/, 'mcp_app_disconnected'],
  ['POST', /^\/billing\/(team-)?checkout$/, 'checkout_started', (m) => ({ team: Boolean(m[1]) })],
  ['POST', /^\/oauth2\/register$/, 'mcp_app_registered'],
  ['POST', /^\/oauth2\/consent$/, 'mcp_consent_decided'],
];

// Error codes worth counting when a call is refused (plan caps, sign-in walls, stale writes).
const REFUSAL_CODES = new Set(['QUOTA_EXCEEDED', 'STORAGE_QUOTA_EXCEEDED', 'SEATS_EXCEEDED', 'CHILD_LIMIT_EXCEEDED', 'AI_DISABLED', 'SIGN_IN_REQUIRED', 'VERSION_CONFLICT']);

export const analyticsId = async (userId: string) => `u_${(await sha256Hex(userId)).slice(0, 32)}`;

/** Sends one event; never throws, never blocks the response (runs in waitUntil when given). */
export function capture(env: Env, ctx: { waitUntil(p: Promise<unknown>): void } | undefined, event: string, distinctId: string | null, props: Props = {}) {
  if (!env.POSTHOG_KEY) return;
  const send = fetch(`${POSTHOG_HOST}/i/v0/e/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      api_key: env.POSTHOG_KEY,
      event,
      distinct_id: distinctId ?? 'anonymous',
      properties: { ...props, $process_person_profile: distinctId !== null, $geoip_disable: true, $lib: 'pokki-worker' },
    }),
  }).catch(() => undefined);
  if (ctx) ctx.waitUntil(send);
  return send;
}

function waitUntilOf(c: Context): { waitUntil(p: Promise<unknown>): void } | undefined {
  try {
    return c.executionCtx;
  } catch {
    return undefined; // tests and internal calls have no ExecutionContext
  }
}

/** Hono middleware: after a successful call that matches RULES, records its event. */
export async function trackApi(c: Context<{ Bindings: Env }>, next: Next) {
  await next();
  const env = c.env;
  if (!env?.POSTHOG_KEY || isLocalHost(new URL(c.req.url).hostname)) return;
  const method = c.req.method;
  const path = c.req.path.replace(/^\/api\/(v1|auth)(?=\/)/, '');
  const status = c.res.status;
  let event: string | null = null;
  let props: Props = {};
  if (status < 400) {
    for (const [m, re, name, fn] of RULES) {
      const hit = m === method ? re.exec(path) : null;
      if (hit) {
        event = name;
        props = fn ? fn(hit) : {};
        break;
      }
    }
    if (!event) return;
    if (event === 'pokki_created') {
      const body = (await c.req.json().catch(() => null)) as { type?: unknown } | null;
      if (typeof body?.type === 'string') props.pokki_type = body.type;
    }
    if (event === 'mcp_consent_decided') {
      const res = (await c.res.clone().json().catch(() => null)) as { url?: string } | null;
      props.accepted = !String(res?.url ?? '').includes('error=access_denied');
    }
  } else if (status === 429) {
    event = 'rate_limited';
  } else if (status >= 400 && status < 500) {
    const res = (await c.res.clone().json().catch(() => null)) as { code?: unknown } | null;
    if (typeof res?.code !== 'string' || !REFUSAL_CODES.has(res.code)) return;
    event = 'request_refused';
    props = { code: res.code };
  } else {
    return;
  }
  const auth = await resolveAuthUserCached(c.req.raw, env).catch(() => null);
  const source = auth ? { cli_token: 'cli', session: 'web', mcp: 'mcp' }[auth.authMethod] : c.req.header('X-Edit-Secret') || c.req.header('X-Write-Token') ? 'link' : 'anonymous';
  const distinctId = auth ? await analyticsId(auth.user.id) : null;
  capture(env, waitUntilOf(c), event, distinctId, { ...props, source, plan: auth?.user.plan });
}

import { type Context, type MiddlewareHandler, Hono } from 'hono';
import { opsPayloadError,
  type ArtifactType,
  type CanvasCreateSubArtifactRequest,
  AppUpsertFileRequestSchema,
  BoardMoveCardRequestSchema,
  BoardUpsertCardRequestSchema,
  CanvasCreateSubArtifactRequestSchema,
  CanvasDataSchema,
  CanvasUpsertEdgeRequestSchema,
  CanvasUpsertNodeRequestSchema,
  CanvasUpsertPageRequestSchema,
  CreateArtifactRequestSchema,
  ListingRequestSchema,
  HandleSchema,
  HANDLE_RULE,
  type Listing,
  CreateCommentRequestSchema,
  CreateSuggestionRequestSchema,
  DesignLinkSchema,
  DashboardUpsertWidgetRequestSchema,
  DocUpdateMarkdownRequestSchema,
  FormSubmitResponseRequestSchema,
  freePlan,
  planFor,
  type PlanLimits,
  ReviewUpsertFileRequestSchema,
  SheetUpdateCellsRequestSchema,
  SlidesUpsertSlideRequestSchema,
  UpdateArtifactRequestSchema,
  UpdateCommentRequestSchema,
  buildArtifactUrls,
  isValidUuid,
  ArtifactTypeSchema,
  BUILTIN_TEMPLATES,
  TEMPLATE_NAME_RE,
  TEMPLATE_MAX_BYTES,
  parseArtifactData,
  PatchRequestSchema,
  OpsRequestSchema,
  toAgentMarkdown,
  docOutline,
  flatLine,
  deriveSummary,
  cardSummary,
  agentViewHeader,
  agentViewSection,
  describeChanges,
  getPointer,
  pointerToAddress,
  fence,
  type ArtifactComment,
  type ArtifactView,
  type FormResponse,
} from '@afa/shared';
import type { Env } from '../types.js';
import { trackApi } from '../lib/analytics.js';
import {
  GUEST_ERROR,
  getUserUsage,
  getWorkspaceUsage,
  resolveAuthUser,
  workspaceLimits,
} from '../lib/auth.js';
import {
  ASKER_ROLE_HEADER,
  VERIFIED_USER_HEADER,
  encodeVerifiedUser,
  isPokkiOwner,
} from '../lib/commentIdentity.js';
import { validateWebhookUrl } from '../lib/webhooks.js';
import { ACTIVE_WORKSPACE_SQL, closeWorkspaceSockets } from '../lib/teamBilling.js';
import { AI_DEFAULT_MODEL, AI_MAX_INPUT_CHARS, AI_MAX_OUTPUT_TOKENS, aiAccountFor, aiPeriod, aiCreditsUsed, chargeAiCredit, refundAiCredit } from '../lib/aiCredits.js';
import { getCatalog } from '../lib/catalog.js';
import {
  isGrantRole,
  normalizeEmail,
  requiredLevel,
  resolveAccess,
  resolveAuthUserCached,
  roleAllows,
  signRenderToken,
  verifyRenderToken,
  workspaceRole,
} from '../lib/access.js';

// Headers built by withOwnerHeaders; only these may carry a verified identity to the DO.
const trustedHeaders = new WeakSet<Headers>();
import { randomToken, sha256Hex, timingSafeEqualHex } from '../lib/crypto.js';
import { rateLimit } from '../lib/rateLimit.js';
import { resolveAppOrigin } from '../lib/origin.js';
import { PREVIEW_REV, renderPreviewSvg } from '../lib/preview.js';

function isAllowedMimeType(mime: string): boolean {
  const normalized = mime.split(';')[0].trim().toLowerCase();
  return (
    normalized.startsWith('image/') ||
    normalized.startsWith('video/') ||
    normalized.startsWith('audio/') ||
    normalized === 'application/pdf' ||
    normalized === 'text/csv' ||
    normalized === 'application/json' ||
    normalized === 'text/plain'
  );
}

export function getArtifactStub(env: Env, id: string): DurableObjectStub | null {
  if (!isValidUuid(id)) return null;
  const doId = env.ARTIFACT_DO.idFromName(id);
  return env.ARTIFACT_DO.get(doId);
}

function forwardAuthHeaders(headers: Headers): Headers {
  const out = new Headers();
  out.set('Content-Type', 'application/json');
  const writeToken = headers.get('X-Write-Token');
  if (writeToken) out.set('X-Write-Token', writeToken);
  const auth = headers.get('Authorization');
  if (auth) out.set('Authorization', auth);
  const editSecret = headers.get('X-Edit-Secret');
  if (editSecret) out.set('X-Edit-Secret', editSecret);
  const baseVersion = headers.get('X-Base-Version');
  if (baseVersion) out.set('X-Base-Version', baseVersion);
  const verified = trustedHeaders.has(headers) ? headers.get(VERIFIED_USER_HEADER) : null;
  if (verified) out.set(VERIFIED_USER_HEADER, verified);
  const askerRole = trustedHeaders.has(headers) ? headers.get(ASKER_ROLE_HEADER) : null;
  if (askerRole) out.set(ASKER_ROLE_HEADER, askerRole);
  return out;
}

export async function forwardToDo(
  stub: DurableObjectStub,
  path: string,
  method: string,
  headers: Headers,
  body?: unknown,
): Promise<Response> {
  const init: RequestInit = {
    method,
    headers: forwardAuthHeaders(headers),
  };
  if (body !== undefined) {
    init.body = JSON.stringify(body);
  }
  return stub.fetch(`https://do.internal${path}`, init);
}

async function getPokkiRow(
  env: Env,
  id: string,
): Promise<{ owner_id: string; edit_secret: string; storage_bytes: number; workspace_id: string | null } | null> {
  if (!env.DB) return null;
  return await env.DB.prepare(
    'SELECT owner_id, edit_secret, storage_bytes, workspace_id FROM pokkis WHERE id = ? AND deleted_at IS NULL',
  )
    .bind(id)
    .first<{ owner_id: string; edit_secret: string; storage_bytes: number; workspace_id: string | null }>();
}

async function withOwnerHeaders(env: Env, request: Request, id: string): Promise<Headers> {
  const out = new Headers(request.headers);
  // Only the worker may assert who the caller is; never trust a client-sent copy.
  out.delete(VERIFIED_USER_HEADER);
  out.delete(ASKER_ROLE_HEADER);
  trustedHeaders.add(out);
  const auth = await resolveAuthUserCached(request, env);
  if (auth) {
    out.set(
      VERIFIED_USER_HEADER,
      encodeVerifiedUser({ name: auth.user.name, method: auth.authMethod, id: auth.user.id }),
    );
  }
  if (!auth || out.get('X-Edit-Secret') || out.get('X-Write-Token')) return out;
  // Owners and editor grants act with the pokki's edit rights.
  const access = await resolveAccess(env, request, id);
  if (access.editSecret) out.set('X-Edit-Secret', access.editSecret);
  return out;
}

async function resolveOwnerForQuota(
  env: Env,
  request: Request,
  id?: string,
): Promise<{ ownerId: string; limits: PlanLimits } | null> {
  const auth = await resolveAuthUser(request, env);
  if (id && env.DB) {
    const row = await env.DB.prepare(
      `SELECT u.id, u.plan, u.plan_product_id
       FROM pokkis p
       JOIN user u ON u.id = p.owner_id
       WHERE p.id = ? AND p.deleted_at IS NULL`,
    )
      .bind(id)
      .first<{ id: string; plan: string; plan_product_id: string | null }>();
    if (row) {
      return { ownerId: row.id, limits: planFor(await getCatalog(env), { plan: row.plan, productId: row.plan_product_id }) };
    }
  }
  if (auth) {
    return { ownerId: auth.user.id, limits: planFor(await getCatalog(env), { plan: auth.user.plan, productId: auth.user.planProductId }) };
  }
  return null;
}

// Live pokkis under the top-level pokki above id. parent_id is set only at creation, so there are no
// cycles; the depth cap is only a guard (a 10-level cap let deeper chains escape the ceiling).
export async function countTreeChildren(db: D1Database, id: string): Promise<number> {
  const row = await db
    .prepare(
      `WITH RECURSIVE up(id, d) AS (
         SELECT ?1, 0
         UNION
         SELECT p.parent_id, up.d + 1 FROM pokkis p JOIN up ON p.id = up.id WHERE p.parent_id IS NOT NULL AND up.d < 1000
       ),
       root(id) AS (SELECT id FROM up ORDER BY d DESC LIMIT 1),
       down(id, d) AS (
         SELECT id, 0 FROM root
         UNION
         SELECT p.id, down.d + 1 FROM pokkis p JOIN down ON p.parent_id = down.id WHERE down.d < 1000
       )
       SELECT COUNT(DISTINCT p.id) AS n FROM down JOIN pokkis p ON p.id = down.id AND ${LIVE_SQL}
       WHERE down.id NOT IN (SELECT id FROM root)`,
    )
    .bind(id)
    .first<{ n: number }>();
  return Number(row?.n ?? 0);
}

const SUB_ARTIFACT_DEFAULT_SIZES: Record<ArtifactType, { width: number; height: number }> = {
  doc: { width: 520, height: 420 },
  sheet: { width: 640, height: 420 },
  slides: { width: 620, height: 400 },
  app: { width: 680, height: 480 },
  dashboard: { width: 680, height: 440 },
  review: { width: 640, height: 440 },
  'design-system': { width: 640, height: 440 },
  board: { width: 680, height: 440 },
  form: { width: 500, height: 440 },
  canvas: { width: 440, height: 260 },
};

export async function createCanvasSubArtifact(params: {
  env: Env;
  request: Request;
  parentId: string;
  headers: Headers;
  input: CanvasCreateSubArtifactRequest;
}): Promise<{ status: number; body: Record<string, unknown> }> {
  const { env, request, parentId, headers, input } = params;
  const parentStub = getArtifactStub(env, parentId);
  if (!parentStub) {
    return { status: 400, body: { error: 'Invalid canvas artifact ID' } };
  }

  const effectiveHeaders = await withOwnerHeaders(env, new Request(request.url, { headers }), parentId);
  const parentRes = await forwardToDo(parentStub, '/get', 'GET', effectiveHeaders);
  if (!parentRes.ok) {
    const err = (await parentRes.json().catch(() => ({ error: 'Failed to load canvas' }))) as Record<
      string,
      unknown
    >;
    return { status: parentRes.status, body: err };
  }

  const parent = (await parentRes.json()) as {
    type?: string;
    canEdit?: boolean;
    data?: unknown;
  };
  if (parent.type !== 'canvas') {
    return { status: 400, body: { error: 'Parent artifact is not a canvas' } };
  }
  if (!parent.canEdit) {
    return { status: 403, body: { error: 'Unauthorized: canvas edit credentials required' } };
  }

  const appOrigin = resolveAppOrigin(request, env);
  const ownerInfo = await resolveOwnerForQuota(env, request, parentId);
  let childExpiresAt: number | null = null;
  if (ownerInfo) {
    // Children do not use the plan cap; a fair-use ceiling per top-level pokki holds instead (D-01).
    const ws = await env.DB.prepare('SELECT w.seats FROM pokkis p JOIN workspaces w ON w.id = p.workspace_id WHERE p.id = ? AND w.seats > 0')
      .bind(parentId)
      .first<{ seats: number }>();
    const limits = ws ? await workspaceLimits(env, Number(ws.seats)) : ownerInfo.limits;
    const now = Date.now();
    const children = await countTreeChildren(env.DB, parentId);
    if (children >= limits.maxChildrenPerPokki) {
      return {
        status: 402,
        body: {
          error: `Fair-use ceiling reached: ${children}/${limits.maxChildrenPerPokki.toLocaleString('en-US')} children under one top-level pokki on ${limits.name}. Remove some, start a new top-level pokki, or upgrade at ${appOrigin}/pricing.`,
          code: 'CHILD_LIMIT_EXCEEDED',
          upgradeUrl: `${appOrigin}/pricing`,
        },
      };
    }
    childExpiresAt = limits.retentionDays ? now + limits.retentionDays * 86_400_000 : null;
  }

  const defaults = SUB_ARTIFACT_DEFAULT_SIZES[input.type];
  const width = input.width ?? defaults.width;
  const height = input.height ?? defaults.height;
  const parentCanvas = CanvasDataSchema.parse(parent.data);
  const idx = parentCanvas.nodes.length;
  const x = input.x ?? 80 + (idx % 2) * 740;
  const y = input.y ?? 100 + Math.floor(idx / 2) * 520;

  const childId = crypto.randomUUID();
  const childWriteToken = randomToken(24, 'pk_');
  const childEditSecret = randomToken(18);
  const [writeTokenHash, editSecretHash] = await Promise.all([
    sha256Hex(childWriteToken),
    sha256Hex(childEditSecret),
  ]);

  const childStub = getArtifactStub(env, childId)!;
  const childRes = await childStub.fetch('https://do.internal/init', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: childId,
      type: input.type,
      title: input.title,
      data: input.data,
      writeTokenHash,
      editSecretHash,
      ownerId: ownerInfo?.ownerId ?? null,
      expiresAt: childExpiresAt,
      author: input.author || 'human',
      message: input.message,
    }),
  });
  if (!childRes.ok) {
    const err = (await childRes.json().catch(() => ({ error: 'Failed to create sub-artifact' }))) as Record<
      string,
      unknown
    >;
    return { status: childRes.status, body: err };
  }

  if (ownerInfo && env.DB) {
    const now = Date.now();
    const child = (await childRes.clone().json().catch(() => ({}))) as { data?: unknown };
    await env.DB.prepare(
      // A sub-pokki keeps its canvas's scope and sign-in requirement, so it is never more open than its canvas.
      `INSERT INTO pokkis (id, owner_id, type, title, edit_secret, storage_bytes, expires_at, created_at, updated_at, derived_summary,
         parent_id, workspace_id, require_sign_in)
       SELECT ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, par.id, par.workspace_id, par.require_sign_in FROM pokkis par WHERE par.id = ?`,
    )
      .bind(childId, ownerInfo.ownerId, input.type, input.title, childEditSecret, childExpiresAt, now, now,
        deriveSummary(input.type, child.data) || null, parentId)
      .run();
  }

  await forwardToDo(parentStub, '/canvas/sub-secret', 'POST', effectiveHeaders, {
    childId,
    editSecret: childEditSecret,
    writeToken: childWriteToken,
  });

  const nodeId = input.nodeId || `art-${childId.slice(0, 8)}`;
  const node = {
    id: nodeId,
    kind: 'artifact' as const,
    artifactId: childId,
    artifactType: input.type,
    title: input.title,
    subtitle: input.subtitle,
    x,
    y,
    width,
    height,
    pageId: input.pageId,
  };

  const nodeRes = await forwardToDo(parentStub, '/canvas/node', 'POST', effectiveHeaders, {
    node,
    author: input.author || 'human',
    message: input.message || `Added ${input.type} sub-artifact "${input.title}"`,
  });
  if (!nodeRes.ok) {
    const err = (await nodeRes.json().catch(() => ({ error: 'Failed to place sub-artifact node' }))) as Record<
      string,
      unknown
    >;
    return { status: nodeRes.status, body: err };
  }

  const nodeJson = (await nodeRes.json()) as { artifact?: unknown };
  const childUrls = buildArtifactUrls(appOrigin, childId, childEditSecret);

  return {
    status: 201,
    body: {
      node,
      child: {
        id: childId,
        type: input.type,
        title: input.title,
        url: childUrls.url,
        editUrl: childUrls.editUrl,
        writeToken: childWriteToken,
        editSecret: childEditSecret,
      },
      artifact: nodeJson.artifact,
    },
  };
}

function parseByteRange(
  rangeHeader: string,
  totalSize: number,
): { offset: number; length: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return null;
  const [, startStr, endStr] = match;
  if (!startStr && !endStr) return null;

  let start: number;
  let end: number;

  if (!startStr && endStr) {
    const suffix = Number(endStr);
    if (!Number.isFinite(suffix) || suffix <= 0) return null;
    start = Math.max(0, totalSize - suffix);
    end = totalSize - 1;
  } else {
    start = Number(startStr);
    end = endStr ? Math.min(Number(endStr), totalSize - 1) : totalSize - 1;
  }

  if (
    !Number.isInteger(start) ||
    !Number.isInteger(end) ||
    start < 0 ||
    start >= totalSize ||
    end < start
  ) {
    return null;
  }

  return { offset: start, length: end - start + 1, end };
}

export const apiRouter = new Hono<{ Bindings: Env }>();
apiRouter.use('*', trackApi); // product events, apps/docs/tracking-plan.md

// Sign-in-only pokkis: every /artifacts/:id route needs a signed-in owner or grant.
const accessGate: MiddlewareHandler<{ Bindings: Env }> = async (c, next) => {
  const id = c.req.param('id');
  if (!id || !isValidUuid(id)) return next();
  const access = await resolveAccess(c.env, c.req.raw, id);
  if (!access.gated) return next();
  if (!roleAllows(access.role, requiredLevel(c.req.method, c.req.path))) {
    return access.role
      ? c.json({ error: 'Your access to this Pokki does not allow this', code: 'FORBIDDEN' }, 403)
      : c.json(
          { error: 'This Pokki requires sign-in with an invited account', code: 'SIGN_IN_REQUIRED' },
          401,
        );
  }
  return next();
};
apiRouter.use('/artifacts/:id', accessGate);
apiRouter.use('/artifacts/:id/*', accessGate);

// Guests (no account yet) cannot hold workspaces; they run pokki login first.
const noGuests: MiddlewareHandler<{ Bindings: Env }> = async (c, next) =>
  (await resolveAuthUserCached(c.req.raw, c.env))?.user.guest ? c.json(GUEST_ERROR, 403) : next();
apiRouter.use('/workspaces', noGuests);
apiRouter.use('/workspaces/*', noGuests);
apiRouter.use('/artifacts/:id/workspace', noGuests);
apiRouter.use('/artifacts/:id/listing', noGuests); // a guest has no name to list under

// Public writes are throttled; owners and editors signed in through the API are not.
const publicWriteLimit = (scope: string) =>
  rateLimit('PUBLIC_WRITE_LIMITER', scope, async (c) =>
    roleAllows((await resolveAccess(c.env, c.req.raw, c.req.param('id') ?? '')).role, 'editor'),
  );

// Claim or change your handle (@name): unique, shown as the author of what you list on Explore.
apiRouter.use('/me/handle', noGuests);
apiRouter.put('/me/handle', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required.' }, 401);
  const body = (await c.req.json().catch(() => null)) as { handle?: unknown } | null;
  const parsed = HandleSchema.safeParse(body?.handle);
  if (!parsed.success) return c.json({ error: HANDLE_RULE }, 400);
  try {
    await c.env.DB.prepare('UPDATE user SET handle = ? WHERE id = ?').bind(parsed.data, auth.user.id).run();
  } catch (err) {
    if (!String(err).includes('UNIQUE')) throw err;
    return c.json({ error: `@${parsed.data} is taken`, code: 'HANDLE_TAKEN' }, 409);
  }
  return c.json({ handle: parsed.data });
});

apiRouter.get('/me/pokkis', async (c) => {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) {
    return c.json({ error: 'Sign in required.' }, 401);
  }
  const now = Date.now();
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  // ?workspace=personal or a workspace id: only the pokkis made there (the CLI's default scope).
  const scope = c.req.query('workspace');
  if (scope !== undefined && scope !== 'personal' && !isValidUuid(scope)) return c.json({ error: 'workspace is personal or a workspace id' }, 400);
  const rows = await c.env.DB.prepare(
    `SELECT id, type, title, edit_secret, storage_bytes, expires_at, created_at, updated_at, version, workspace_id
     FROM pokkis
     WHERE owner_id = ? AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?)
       ${scope === 'personal' ? 'AND workspace_id IS NULL' : scope ? 'AND workspace_id = ?3' : ''}
     ORDER BY updated_at DESC`,
  )
    .bind(auth.user.id, now, ...(scope && scope !== 'personal' ? [scope] : []))
    .all<{
      id: string;
      type: ArtifactType;
      title: string;
      edit_secret: string;
      storage_bytes: number;
      expires_at: number | null;
      created_at: number;
      updated_at: number;
      version: number;
      workspace_id: string | null;
    }>();

  const usage = await getUserUsage(c.env, auth.user);
  const pokkis = (rows.results || []).map((row) => {
    const { url, editUrl } = buildArtifactUrls(appOrigin, row.id, row.edit_secret);
    return {
      id: row.id,
      type: row.type,
      title: row.title,
      url,
      editUrl: editUrl!,
      storageBytes: row.storage_bytes,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      version: row.version,
      workspaceId: row.workspace_id,
    };
  });
  return c.json({ pokkis, usage });
});

// The dashboard thumbnail of a pokki: its saved data drawn as an SVG, kept in R2 per version so that
// opening the dashboard does not wake every Durable Object. Same access rules as the pokki (accessGate).
apiRouter.get('/artifacts/:id/preview.svg', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  const row = stub && c.env.DB
    ? await c.env.DB.prepare('SELECT version FROM pokkis WHERE id = ? AND deleted_at IS NULL').bind(id).first<{ version: number }>()
    : null;
  if (!stub || !row) return c.text('Not found', 404);
  const etag = `"${PREVIEW_REV}-${row.version}"`;
  // The dashboard asks for ?v=<version>: that URL never changes content, so the browser keeps it.
  const headers: Record<string, string> = {
    'Content-Type': 'image/svg+xml; charset=utf-8',
    'Cache-Control': c.req.query('v') ? 'private, max-age=31536000, immutable' : 'private, no-cache',
    ETag: etag,
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
    'X-Content-Type-Options': 'nosniff',
  };
  if (c.req.header('If-None-Match') === etag) return new Response(null, { status: 304, headers });
  const key = `previews/${id}.svg`;
  const hit = await c.env.MEDIA_BUCKET.get(key);
  if (hit && hit.customMetadata?.tag === etag) return new Response(hit.body, { headers });
  const res = await forwardToDo(stub, '/get', 'GET', await withOwnerHeaders(c.env, c.req.raw, id));
  if (!res.ok) return c.text('Not found', res.status === 404 ? 404 : 502);
  const view = (await res.json()) as ArtifactView;
  const svg = renderPreviewSvg(view.type, view.data);
  // Tagged with the version the data really is, which can be newer than D1's copy for a moment.
  const tag = `"${PREVIEW_REV}-${view.version}"`;
  c.executionCtx.waitUntil(c.env.MEDIA_BUCKET.put(key, svg, { customMetadata: { tag } }).catch((err: unknown) => console.error('preview put failed', err)));
  return new Response(svg, { headers: { ...headers, ETag: tag } });
});

// The Explore miniature and link-preview image of a publicly listed pokki: a real screenshot of its page, taken
// by Cloudflare's browser (BROWSER binding) and kept in R2. Everything else, or no binding, gets the drawn preview.
const THUMB_RETRY_MS = 10 * 60_000;
/** Bump when the capture changes, so stored screenshots are taken again. */
const THUMB_REV = '3';
const thumbTag = (version: number) => `${THUMB_REV}-${version}`;
async function captureThumb(env: Env, id: string, version: number): Promise<void> {
  if (!env.BROWSER) return;
  // One attempt per pokki per 10 minutes, whatever the outcome: a busy or broken page cannot run up browser time.
  const tryKey = `thumbs/${id}.try`;
  const last = await env.MEDIA_BUCKET.head(tryKey);
  if (last && Date.now() - last.uploaded.getTime() < THUMB_RETRY_MS) return;
  await env.MEDIA_BUCKET.put(tryKey, '');
  const res = await env.BROWSER.quickAction('screenshot', {
    url: `${env.APP_ORIGIN}/p/${id}?embed=1`,
    viewport: { width: 1280, height: 800 },
    screenshotOptions: { type: 'jpeg', quality: 70 },
    gotoOptions: { waitUntil: 'networkidle2', timeout: 20_000 },
    // The page marks itself once the pokki is on screen (ArtifactPage); then a beat for frames, fonts and charts.
    waitForSelector: { selector: '[data-pokki-ready]', timeout: 15_000 },
    waitForTimeout: 1500,
    // The picture is the pokki, not the editor around it.
    addStyleTag: [{ content: '[data-chrome]{display:none!important}' }],
  });
  if (!res.ok) throw new Error(`screenshot answered ${res.status}`);
  await env.MEDIA_BUCKET.put(`thumbs/${id}.jpg`, await res.arrayBuffer(), { customMetadata: { version: thumbTag(version) } });
}
const thumbLater = (c: Context<{ Bindings: Env }>, id: string, version: number) =>
  c.executionCtx.waitUntil(captureThumb(c.env, id, version).catch((err: unknown) => console.error('thumb capture failed', err)));

apiRouter.get('/artifacts/:id/thumb', async (c) => {
  const id = c.req.param('id');
  const row = isValidUuid(id) && c.env.DB
    ? await c.env.DB.prepare(`SELECT p.version, p.listed, p.require_sign_in FROM pokkis p WHERE p.id = ? AND ${LIVE_SQL}`)
        .bind(id)
        .first<{ version: number; listed: Listing; require_sign_in: number }>()
    : null;
  if (!row) return c.text('Not found', 404);
  const drawn = () => new Response(null, { status: 302, headers: { Location: `/api/v1/artifacts/${id}/preview.svg?v=${row.version}`, 'Cache-Control': 'no-store' } });
  if (!c.env.BROWSER || row.listed !== 'public' || Number(row.require_sign_in) === 1) return drawn();
  const hit = await c.env.MEDIA_BUCKET.get(`thumbs/${id}.jpg`);
  const fresh = hit?.customMetadata?.version === thumbTag(row.version);
  // An older screenshot is still shown while the new one is taken.
  if (!fresh) thumbLater(c, id, row.version);
  if (!hit) return drawn();
  return new Response(hit.body, {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': fresh ? 'public, max-age=3600' : 'public, max-age=60', 'X-Content-Type-Options': 'nosniff' },
  });
});

// Pokki types: built-ins from code plus the caller's private types.
apiRouter.get('/types', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  const mine = auth
    ? (
        await c.env.DB.prepare(
          'SELECT name, base_type, description FROM pokki_types WHERE owner_id = ? ORDER BY name',
        )
          .bind(auth.user.id)
          .all<{ name: string; base_type: string; description: string }>()
      ).results
    : [];
  return c.json({
    types: [
      ...BUILTIN_TEMPLATES.map((t) => ({ name: t.name, baseType: t.baseType, description: t.description, builtin: true })),
      ...mine.map((t) => ({ name: t.name, baseType: t.base_type, description: t.description, builtin: false })),
    ],
  });
});

apiRouter.get('/types/:name', async (c) => {
  const name = c.req.param('name');
  const builtin = BUILTIN_TEMPLATES.find((t) => t.name === name);
  if (builtin) return c.json({ ...builtin, builtin: true });
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  const row = auth
    ? await c.env.DB.prepare(
        'SELECT name, base_type, description, data_json FROM pokki_types WHERE owner_id = ? AND name = ?',
      )
        .bind(auth.user.id, name)
        .first<{ name: string; base_type: string; description: string; data_json: string }>()
    : null;
  if (!row) return c.json({ error: `Unknown type "${name}". Run \`pokki types\` to list them.` }, 404);
  return c.json({
    name: row.name,
    baseType: row.base_type,
    description: row.description,
    title: row.name,
    data: JSON.parse(row.data_json),
    builtin: false,
  });
});

apiRouter.put('/types/:name', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required. Run `pokki login`.' }, 401);
  const name = c.req.param('name');
  if (!TEMPLATE_NAME_RE.test(name) || BUILTIN_TEMPLATES.some((t) => t.name === name)) {
    return c.json({ error: 'Type names are 2-40 chars of a-z, 0-9 and "-", and cannot reuse a built-in name' }, 400);
  }
  const body = (await c.req.json().catch(() => null)) as
    | { baseType?: unknown; description?: unknown; data?: unknown }
    | null;
  const baseType = ArtifactTypeSchema.safeParse(body?.baseType);
  if (!baseType.success) return c.json({ error: 'Invalid baseType' }, 400);
  let dataJson: string;
  try {
    dataJson = JSON.stringify(parseArtifactData(baseType.data, body?.data));
  } catch {
    return c.json({ error: `data is not valid ${baseType.data} data` }, 400);
  }
  if (dataJson.length > TEMPLATE_MAX_BYTES) {
    return c.json({ error: `Type data is over ${TEMPLATE_MAX_BYTES / 1024} KB` }, 413);
  }
  const description = typeof body?.description === 'string' ? body.description.slice(0, 300) : '';
  const now = Date.now();
  await c.env.DB.prepare(
    `INSERT INTO pokki_types (owner_id, name, base_type, description, data_json, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(owner_id, name) DO UPDATE SET base_type = excluded.base_type,
       description = excluded.description, data_json = excluded.data_json, updated_at = excluded.updated_at`,
  )
    .bind(auth.user.id, name, baseType.data, description, dataJson, now, now)
    .run();
  return c.json({ name, baseType: baseType.data, description });
});

apiRouter.delete('/types/:name', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required. Run `pokki login`.' }, 401);
  const res = await c.env.DB.prepare('DELETE FROM pokki_types WHERE owner_id = ? AND name = ?')
    .bind(auth.user.id, c.req.param('name'))
    .run();
  if (!res.meta.changes) return c.json({ error: 'No such type' }, 404);
  return c.json({ ok: true });
});

apiRouter.post('/artifacts', async (c) => createArtifact(c, await c.req.json().catch(() => null)));

async function createArtifact(c: Context<{ Bindings: Env }>, rawBody: unknown) {
  const auth = await resolveAuthUser(c.req.raw, c.env);
  if (!auth) {
    return c.json(
      { error: 'Sign in required. Run `pokki login` in your terminal or sign in on the web.' },
      401,
    );
  }

  const parsed = CreateArtifactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid request body', details: parsed.error.flatten() }, 400);
  }

  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const workspaceId = parsed.data.workspaceId ?? null;
  if (workspaceId && !roleAllows(await workspaceRole(c.env, workspaceId, auth.user.id), 'editor')) {
    return c.json({ error: 'You need editor access to that workspace' }, 403);
  }
  const usage = workspaceId ? await getWorkspaceUsage(c.env, workspaceId) : await getUserUsage(c.env, auth.user);
  if (!usage) return c.json({ error: 'No such workspace' }, 404);
  if (usage.limits.maxArtifacts !== null && usage.activeArtifacts >= usage.limits.maxArtifacts) {
    return c.json(
      {
        error: `Plan limit reached (${usage.activeArtifacts}/${usage.limits.maxArtifacts} Pokkis on ${usage.limits.name}). Upgrade at ${appOrigin}/pricing.`,
        code: 'QUOTA_EXCEEDED',
        upgradeUrl: `${appOrigin}/pricing`,
      },
      402,
    );
  }

  const now = Date.now();
  const expiresAt = usage.limits.retentionDays
    ? now + usage.limits.retentionDays * 86_400_000
    : null;
  // Workspace pokkis belong to the workspace owner, so removing a member takes their access with it.
  const ownerId = 'ownerId' in usage ? usage.ownerId : auth.user.id;

  const id = crypto.randomUUID();
  const writeToken = randomToken(24, 'pk_');
  const editSecret = randomToken(18);
  const [writeTokenHash, editSecretHash] = await Promise.all([
    sha256Hex(writeToken),
    sha256Hex(editSecret),
  ]);

  const stub = getArtifactStub(c.env, id)!;
  const doRes = await stub.fetch('https://do.internal/init', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id,
      type: parsed.data.type,
      title: parsed.data.title,
      data: parsed.data.data,
      writeTokenHash,
      editSecretHash,
      ownerId,
      expiresAt,
      author: parsed.data.author || auth.user.name,
      message: parsed.data.message,
      summary: parsed.data.summary,
    }),
  });

  if (!doRes.ok) {
    const err = await doRes.json().catch(() => ({ error: 'Failed to create Pokki' }));
    return c.json(err, doRes.status as 400 | 409 | 500);
  }

  const artifact = (await doRes.json()) as ArtifactView;
  // The row is written after the object's own card sync ran (no row yet), so it carries the card fields.
  await c.env.DB.prepare(
    `INSERT INTO pokkis (id, owner_id, type, title, edit_secret, storage_bytes, expires_at, created_at, updated_at,
       summary, summary_version, derived_summary, workspace_id, require_sign_in)
     VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(
      id, ownerId, parsed.data.type, parsed.data.title, editSecret, expiresAt, now, now,
      parsed.data.summary ? flatLine(parsed.data.summary) : null,
      parsed.data.summary ? 1 : null,
      deriveSummary(parsed.data.type, artifact.data) || null,
      workspaceId,
      workspaceId ? 1 : 0,
    )
    .run();
  const { url, editUrl } = buildArtifactUrls(appOrigin, id, editSecret);

  return c.json(
    {
      id,
      url,
      editUrl,
      writeToken,
      editSecret,
      expiresAt,
      artifact,
    },
    201,
  );
}

const markdown = (text: string, status = 200) =>
  new Response(text, { status, headers: { 'Content-Type': 'text/markdown; charset=utf-8', Vary: 'Accept' } });

// The agent view: compact Markdown of a pokki with its open comments. Same access rules as the API.
export async function renderAgentView(env: Env, request: Request, id: string): Promise<Response> {
  const stub = getArtifactStub(env, id);
  if (!stub) return markdown('Invalid Pokki ID.\n', 400);
  const access = await resolveAccess(env, request, id);
  if (access.gated && !roleAllows(access.role, 'viewer')) {
    return markdown('This Pokki requires sign-in with an invited account. Run `pokki login`, then `pokki get <id>`.\n', 401);
  }
  const headers = await withOwnerHeaders(env, request, id);
  const params = new URL(request.url).searchParams;
  const since = params.get('since');
  if (since !== null && !/^\d+$/.test(since)) return markdown('--since takes a version number.\n', 400);
  if (since !== null && params.has('path')) return markdown('Use --path or --since, not both.\n', 400);
  const res = await forwardToDo(stub, '/get?saveLive=1', 'GET', headers);
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    return markdown(`${err.error ?? 'Could not load this Pokki'}\n`, res.status);
  }
  const view = (await res.json()) as ArtifactView;
  const files = params.get('files')?.split(',').filter(Boolean);

  // ?since=<v>: only what changed from that version to now.
  if (since !== null) {
    const old = await forwardToDo(stub, `/versions/${since}`, 'GET', headers);
    if (old.status === 403) return markdown('Reading changes needs edit rights on this Pokki.\n', 403);
    if (!old.ok) return markdown(`No version ${since} of this Pokki.\n`, 404);
    const before = ((await old.json()) as { data: unknown }).data;
    const diff = describeChanges(view.type, before, view.data, 200);
    return markdown(`${agentViewHeader(view)}\n\nchanges since v${since}: ${diff ? `\n${fence(diff, 'diff')}` : 'no changes'}\n`);
  }

  // Rendered once per version and comment/response revision; sign-in-only pokkis are never cached.
  const cache = !access.gated && typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(
    new URL(`/__agent-view/a3/${id}@v${view.version}+${view.viewRev ?? 0}?files=${encodeURIComponent(files?.join(',') ?? '')}`, request.url),
  );
  // ?path=<pointer|address>: one part of the view (a pointer resolves to its element's address).
  const path = params.get('path');
  const pick = (md: string): Response => {
    if (path === null) return markdown(md);
    let address: string | null = path;
    if (path.startsWith('/')) {
      try {
        address = pointerToAddress(view.data, path);
        if (!address) return markdown(`${agentViewHeader(view)}\n\n${path}:\n${fence(JSON.stringify(getPointer(view.data, path)), 'json')}\n`);
      } catch (err) {
        return markdown(`${err instanceof Error ? err.message : 'Bad path'}\n`, 404);
      }
    }
    const section = agentViewSection(md, address);
    return section ? markdown(section) : markdown(`Nothing at ${path} in this Pokki.\n`, 404);
  };
  const hit = await cache?.match(cacheKey);
  if (hit) return pick(await hit.text());
  const commentsRes = await forwardToDo(stub, '/comments', 'GET', headers);
  const comments = commentsRes.ok
    ? (((await commentsRes.json()) as { comments?: ArtifactComment[] }).comments ?? [])
    : [];
  let responses: FormResponse[] | undefined;
  if (view.type === 'form') {
    const r = await forwardToDo(stub, '/form/responses', 'GET', headers);
    responses = r.ok ? (((await r.json()) as { responses?: FormResponse[] }).responses ?? []) : [];
  }
  const md = toAgentMarkdown({ ...view, comments, responses, files });
  await cache?.put(cacheKey, new Response(md, { headers: { 'Cache-Control': 'max-age=86400' } }));
  return pick(md);
}

// Cards and outlines read D1 only (pokkis + pokki_edges), so a tree of 1,000 children costs a
// few queries. Every listed pokki passes the same check as opening it: open, owned, or granted.
const VISIBLE_SQL = `(p.require_sign_in = 0 OR p.owner_id = ?1 OR EXISTS (
  SELECT 1 FROM pokki_roles r WHERE r.pokki_id = p.id AND r.user_id = ?1))`;
// 50 cards (~38 tokens each with a full id) keep a page near 2,000 tokens, inside the default
// 4,000-token read budget, so a page is never cut short of its "next" line.
const OUTLINE_PAGE = 50;
// Not deleted and not expired, even before the expiry alarm has run.
const LIVE_SQL = `p.deleted_at IS NULL AND (p.expires_at IS NULL OR p.expires_at > CAST(strftime('%s', 'now') AS INTEGER) * 1000)`;
// Everything under ?2 (depth 10) reached only through pokkis the caller ?1 can open: a sign-in-only
// canvas hides its whole subtree, as the outline does. The root itself is checked by the caller.
const TREE_CTE = `WITH RECURSIVE tree(id, d) AS (
  SELECT ?2, 0
  UNION
  SELECT e.child_id, t.d + 1 FROM pokki_edges e
  JOIN tree t ON e.parent_id = t.id
  JOIN pokkis p ON p.id = e.child_id AND ${LIVE_SQL}
  WHERE t.d < 10 AND ${VISIBLE_SQL}
)`;

interface CardRow {
  id: string;
  type: string;
  title: string;
  version: number;
  open_comments: number;
  summary?: string | null;
  summary_version?: number | null;
  derived_summary?: string | null;
  parent_id?: string;
}
const CARD_COLS = 'p.id, p.type, p.title, p.version, p.open_comments, p.summary, p.summary_version, p.derived_summary';

// Outline lines carry a short summary (60 chars) to keep a page near 2,000 tokens;
// a derived summary that starts by repeating the title drops it.
function cardLine(row: CardRow, children?: number, short = false): string {
  let summary = flatLine(
    cardSummary({
      version: row.version,
      summary: row.summary,
      summaryVersion: row.summary_version,
      derived: row.derived_summary,
    }),
  );
  const title = flatLine(row.title);
  if (summary.startsWith(title)) summary = summary.slice(title.length).replace(/^[\s:.\-–—]+/, '');
  if (short && summary.length > 60) summary = `${summary.slice(0, 59)}…`;
  return [
    `${row.id} [${row.type}] ${flatLine(row.title)}`,
    `v${row.version}`,
    children ? `${children} ${children === 1 ? 'child' : 'children'}` : '',
    row.open_comments ? `${row.open_comments} open` : '',
    summary ? `— ${summary}` : '',
  ]
    .filter(Boolean)
    .join(' · ');
}

async function visibleChildren(env: Env, parents: string[], caller: string): Promise<CardRow[]> {
  if (!parents.length) return [];
  const res = await env.DB.prepare(
    `SELECT e.parent_id, ${CARD_COLS}
     FROM pokki_edges e JOIN pokkis p ON p.id = e.child_id AND ${LIVE_SQL}
     WHERE e.parent_id IN (SELECT value FROM json_each(?2)) AND ${VISIBLE_SQL}
     ORDER BY e.created_at, p.title, p.id`,
  )
    .bind(caller, JSON.stringify(parents))
    .all<CardRow>();
  return res.results ?? [];
}

async function childCounts(env: Env, parents: string[], caller: string): Promise<Map<string, number>> {
  if (!parents.length) return new Map();
  const res = await env.DB.prepare(
    `SELECT e.parent_id AS id, COUNT(*) AS n
     FROM pokki_edges e JOIN pokkis p ON p.id = e.child_id AND ${LIVE_SQL}
     WHERE e.parent_id IN (SELECT value FROM json_each(?2)) AND ${VISIBLE_SQL}
     GROUP BY e.parent_id`,
  )
    .bind(caller, JSON.stringify(parents))
    .all<{ id: string; n: number }>();
  return new Map((res.results ?? []).map((r) => [r.id, Number(r.n)]));
}

// ?format=card: one line. ?format=outline&depth=&page=&filter=: the tree under a pokki, 50 per page.
export async function renderOutline(env: Env, request: Request, id: string): Promise<Response> {
  if (!isValidUuid(id)) return markdown('Invalid Pokki ID.\n', 400);
  const access = await resolveAccess(env, request, id);
  if (access.gated && !roleAllows(access.role, 'viewer')) {
    return markdown('This Pokki requires sign-in with an invited account. Run `pokki login` first.\n', 401);
  }
  const params = new URL(request.url).searchParams;
  const caller = (await resolveAuthUserCached(request, env))?.user.id ?? '';
  let root = await env.DB.prepare(`SELECT ${CARD_COLS} FROM pokkis p WHERE p.id = ? AND ${LIVE_SQL}`)
    .bind(id)
    .first<CardRow>();
  if (!root) {
    // Pokkis made without an account have no D1 row: ask the object itself.
    const stub = getArtifactStub(env, id);
    const res = stub ? await forwardToDo(stub, '/get', 'GET', await withOwnerHeaders(env, request, id)) : null;
    if (!res?.ok) return markdown('No such Pokki.\n', 404);
    const v = (await res.json()) as ArtifactView & { unresolvedCommentCount?: number };
    root = { id, type: v.type, title: v.title, version: v.version, open_comments: v.unresolvedCommentCount ?? 0, summary: v.summary };
  }
  if (params.get('format') === 'card') {
    const n = (await childCounts(env, [id], caller)).get(id);
    return markdown(`${cardLine(root, n)}\n`);
  }

  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  const filter = params.get('filter') ?? '';
  if (root.type === 'doc') {
    // A doc has no child pokkis: its outline is its headings, each with the address and size of --path.
    const stub = getArtifactStub(env, id);
    const res = stub ? await forwardToDo(stub, '/get', 'GET', await withOwnerHeaders(env, request, id)) : null;
    if (!res?.ok) return markdown('No such Pokki.\n', 404);
    const md = ((await res.json()) as ArtifactView).data as { markdown?: string };
    const depth = Number(params.get('depth')) || undefined;
    const rows = docOutline(md?.markdown ?? '', { depth, filter, page, pageSize: OUTLINE_PAGE });
    const next = rows.at(-1)?.startsWith('… ') ? [rows.pop()!.replace(/Next: .*/, `Next: pokki get ${id} --outline${depth ? ` --depth ${depth}` : ''} --page ${page + 1}${filter ? ` --filter "${flatLine(filter)}"` : ''}`)] : [];
    const head = `outline ${cardLine(root)} · ${rows[0]}`;
    const body = rows.slice(1);
    return markdown(`${[head, ...(body.length ? body : [filter ? '(no heading matches the filter)' : '(no headings: read it whole, or edit with patch --find)']), ...next].join('\n')}\n`);
  }
  const depth = Math.min(5, Math.max(1, Number(params.get('depth')) || 1));
  const types = filter.match(/type=([\w,-]+)/)?.[1]?.split(',');
  const openOnly = /status=open/.test(filter);

  // Breadth-first by level; the visited set means a cycle is never followed twice.
  const visited = new Set([id]);
  const kids = new Map<string, CardRow[]>();
  let level = [id];
  for (let d = 0; d < depth && level.length; d++) {
    const rows = await visibleChildren(env, level, caller);
    const next: string[] = [];
    for (const r of rows) {
      if (visited.has(r.id)) continue;
      visited.add(r.id);
      next.push(r.id);
      kids.set(r.parent_id!, [...(kids.get(r.parent_id!) ?? []), r]);
    }
    level = next;
  }
  const counts = await childCounts(env, [...visited], caller);

  const flat: Array<{ row: CardRow; depth: number }> = [];
  const walk = (parent: string, d: number) => {
    for (const r of kids.get(parent) ?? []) {
      flat.push({ row: r, depth: d });
      walk(r.id, d + 1);
    }
  };
  walk(id, 0);
  const shown = flat.filter(({ row }) => (!types || types.includes(row.type)) && (!openOnly || row.open_comments > 0));
  const pages = Math.max(1, Math.ceil(shown.length / OUTLINE_PAGE));
  const slice = shown.slice((page - 1) * OUTLINE_PAGE, page * OUTLINE_PAGE);
  const lines = [
    `outline ${cardLine(root, counts.get(id))} · page ${page}/${pages}${filter ? ` · filter ${flatLine(filter)}` : ''}`,
    ...slice.map(({ row, depth: d }) => `${'  '.repeat(d)}- ${cardLine(row, counts.get(row.id), true)}`),
  ];
  const left = shown.length - page * OUTLINE_PAGE;
  if (left > 0) {
    const f = filter ? ` --filter "${flatLine(filter)}"` : '';
    lines.push(`… ${left} more. Next: pokki get ${id} --outline${depth > 1 ? ` --depth ${depth}` : ''} --page ${page + 1}${f}`);
  }
  if (!shown.length) lines.push(filter ? '(nothing matches the filter)' : '(no children you can open)');
  else if (page > pages) lines.push(`(page ${page} is past the last page, ${pages})`);
  return markdown(`${lines.join('\n')}\n`);
}

// Search: ranked node lines. With a root, the tree under it (the root must be openable); without
// one, only the caller's own and granted pokkis: an open pokki is reached by knowing its id, so
// strangers' open pokkis never appear. Every hit passes VISIBLE_SQL at query time.
apiRouter.get('/search', async (c) => {
  const words = (c.req.query('q') ?? '').match(/[\p{L}\p{N}_]+/gu)?.slice(0, 8) ?? [];
  if (!words.length) return markdown('search needs words to look for.\n', 400);
  // Each word quoted, so FTS5 syntax in the query is just text; the last one matches as a prefix.
  const match = words.map((w, i) => `"${w}"${i === words.length - 1 ? '*' : ''}`).join(' ');
  const limit = Math.min(50, Math.max(1, Number(c.req.query('limit')) || 10));
  const root = c.req.query('root');
  const caller = (await resolveAuthUserCached(c.req.raw, c.env))?.user.id ?? '';
  if (root) {
    if (!isValidUuid(root)) return markdown('Invalid Pokki ID.\n', 400);
    const access = await resolveAccess(c.env, c.req.raw, root);
    if (!access.exists) return markdown('No such Pokki.\n', 404);
    if (access.gated && !roleAllows(access.role, 'viewer')) {
      return markdown('This Pokki requires sign-in with an invited account. Run `pokki login` first.\n', 401);
    }
  } else if (!caller) {
    return markdown('Sign in (pokki login) to search your pokkis, or pass a root pokki to search under it.\n', 401);
  }
  const scope = root
    ? `n.pokki_id IN (SELECT id FROM tree)`
    : `(p.owner_id = ?1 OR EXISTS (SELECT 1 FROM pokki_roles r WHERE r.pokki_id = p.id AND r.user_id = ?1))`;
  const res = await c.env.DB.prepare(
    `${TREE_CTE}
     SELECT n.pokki_id, n.address, n.version, p.type, p.title,
       snippet(pokki_search, 1, '[', ']', '…', 12) AS snip
     FROM pokki_search
     JOIN search_nodes n ON n.rowid = pokki_search.rowid
     JOIN pokkis p ON p.id = n.pokki_id AND ${LIVE_SQL}
     WHERE pokki_search MATCH ?3 AND ${scope} AND ${VISIBLE_SQL}
     ORDER BY rank LIMIT ?4`,
  )
    .bind(caller, root ?? '', match, limit)
    .all<{ pokki_id: string; address: string; version: number; type: string; title: string; snip: string }>();
  const rows = res.results ?? [];
  const lines = rows.map(
    (r) => `${r.pokki_id}${r.address ? `#${r.address}` : ''} [${r.type}] ${flatLine(r.title)} · v${r.version} — ${flatLine(r.snip)}`,
  );
  if (!lines.length) lines.push('(no matches)');
  else if (rows.length === limit) lines.push(`(first ${limit}; narrow the words or pass --limit up to 50)`);
  return markdown(`${lines.join('\n')}\n`);
});

// Change feed under a root: saved versions and new comments anywhere in the tree the caller can
// open, oldest first after ?since=<cursor>; without since, the latest ones.
apiRouter.get('/changes', async (c) => {
  const root = c.req.query('root') ?? '';
  if (!isValidUuid(root)) return markdown('changes needs a root pokki id.\n', 400);
  const since = c.req.query('since');
  if (since !== undefined && !/^\d+$/.test(since)) return markdown('--since takes a cursor number.\n', 400);
  const access = await resolveAccess(c.env, c.req.raw, root);
  if (!access.exists) return markdown('No such Pokki.\n', 404);
  if (access.gated && !roleAllows(access.role, 'viewer')) {
    return markdown('This Pokki requires sign-in with an invited account. Run `pokki login` first.\n', 401);
  }
  const limit = Math.min(200, Math.max(1, Number(c.req.query('limit')) || 50));
  const caller = (await resolveAuthUserCached(c.req.raw, c.env))?.user.id ?? '';
  const res = await c.env.DB.prepare(
    `${TREE_CTE}
     SELECT ev.cursor, ev.pokki_id, ev.node, ev.version, ev.author, ev.kind, ev.at, p.type, p.title
     FROM pokki_events ev JOIN pokkis p ON p.id = ev.pokki_id AND ${LIVE_SQL}
     WHERE ev.pokki_id IN (SELECT id FROM tree) AND ev.cursor > ?3 AND ${VISIBLE_SQL}
     ORDER BY ev.cursor ${since === undefined ? 'DESC' : 'ASC'} LIMIT ?4`,
  )
    .bind(caller, root, Number(since ?? 0), limit)
    .all<{ cursor: number; pokki_id: string; node: string; version: number; author: string; kind: string; at: number; type: string; title: string }>();
  const events = res.results ?? [];
  if (since === undefined) events.reverse();
  // An empty tree has no history to replay, so a tail can start at 0.
  const cursor = events.at(-1)?.cursor ?? Number(since ?? 0);
  if (c.req.query('format') === 'json') return c.json({ events, cursor });
  const lines = events.map((e) => {
    const one = e.node && !/[, ]/.test(e.node); // one node: an address; several: listed after
    return `#${e.cursor} ${new Date(e.at).toISOString().slice(0, 16)}Z ${e.pokki_id}${one ? `#${e.node}` : ''} [${e.type}] ${flatLine(e.title)} · v${e.version} ${e.kind} by "${flatLine(e.author)}"${e.node && !one ? ` (${e.node})` : ''}`;
  });
  if (!lines.length) lines.push('(no changes)');
  lines.push(`next: pokki changes ${root} --since ${cursor}`);
  return markdown(`${lines.join('\n')}\n`);
});

apiRouter.get('/artifacts/:id', async (c) => {
  const id = c.req.param('id');
  const format = c.req.query('format');
  if (format === 'md') return renderAgentView(c.env, c.req.raw, id);
  if (format === 'card' || format === 'outline') return renderOutline(c.env, c.req.raw, id);
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  const res = await forwardToDo(stub, '/get', 'GET', headers);
  const access = await resolveAccess(c.env, c.req.raw, id);
  const secret = access.gated ? c.env.BETTER_AUTH_SECRET : undefined;
  if (!res.ok || (!secret && !access.unclaimed)) return res;
  const body = (await res.json()) as Record<string, unknown>;
  if (access.unclaimed) body.unclaimed = true;
  if (secret) {
    // The sandbox host never sees the session cookie, so HTML renders carry a short-lived token.
    const expSec = Math.floor(Date.now() / 1000) + 12 * 3600;
    body.requireSignIn = true;
    body.renderToken = await signRenderToken(secret, id, expSec);
  }
  return c.json(body);
});

// Workspaces (Team plan): the workspace owner manages members by verified email; members reach the
// workspace's pokkis with their role (through the pokki_roles view), non-members do not.

apiRouter.post('/workspaces', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required.' }, 401);
  const body = (await c.req.json().catch(() => null)) as { name?: unknown } | null;
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name || name.length > 80) return c.json({ error: 'Provide a name (1-80 characters)' }, 400);
  const id = crypto.randomUUID();
  const now = Date.now();
  await c.env.DB.batch([
    c.env.DB.prepare('INSERT INTO workspaces (id, name, owner_id, seats, created_at, updated_at) VALUES (?, ?, ?, 0, ?, ?)')
      .bind(id, name, auth.user.id, now, now),
    c.env.DB.prepare('INSERT INTO workspace_members (workspace_id, email, role, created_at) VALUES (?, ?, ?, ?)')
      .bind(id, auth.user.email.trim().toLowerCase(), 'editor', now),
  ]);
  return c.json({ id, name, seats: 0, role: 'owner' }, 201);
});

apiRouter.get('/workspaces', async (c) => {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth) return c.json({ error: 'Sign in required.' }, 401);
  const rows = await c.env.DB.prepare(
    `SELECT w.id, w.name, w.seats, w.owner_id, m.role,
       (SELECT used FROM ai_usage WHERE account = 'ws:' || w.id AND period = ?2) AS ai_used
     FROM workspaces w
     LEFT JOIN workspace_members m ON m.workspace_id = w.id
       AND m.email = (SELECT lower(email) FROM user WHERE id = ?1 AND email_verified = 1)
     WHERE w.owner_id = ?1 OR m.role IS NOT NULL
     ORDER BY w.created_at`,
  )
    .bind(auth.user.id, aiPeriod())
    .all<{ id: string; name: string; seats: number; owner_id: string; role: string | null; ai_used: number | null }>();
  return c.json({
    workspaces: (rows.results ?? []).map((w) => ({
      id: w.id,
      name: w.name,
      seats: Number(w.seats),
      role: w.owner_id === auth.user.id ? 'owner' : w.role,
      // The pool's AI credits used this month, for the owner who pays for them.
      ...(w.owner_id === auth.user.id ? { aiCreditsUsed: Number(w.ai_used ?? 0) } : {}),
    })),
  });
});

apiRouter.get('/workspaces/:wid/members', async (c) => {
  const wid = c.req.param('wid');
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth || !isValidUuid(wid) || !(await workspaceRole(c.env, wid, auth.user.id))) {
    return c.json({ error: 'Not a member of this workspace' }, 403);
  }
  const rows = await c.env.DB.prepare(
    'SELECT email, role, created_at FROM workspace_members WHERE workspace_id = ? ORDER BY created_at',
  )
    .bind(wid)
    .all<{ email: string; role: string; created_at: number }>();
  const owner = await c.env.DB.prepare('SELECT lower(u.email) AS email FROM workspaces w JOIN user u ON u.id = w.owner_id WHERE w.id = ?')
    .bind(wid)
    .first<{ email: string }>();
  return c.json({
    members: (rows.results ?? []).map((m) => ({ email: m.email, role: m.role, createdAt: m.created_at, owner: m.email === owner?.email })),
  });
});

apiRouter.put('/workspaces/:wid/members', async (c) => {
  const wid = c.req.param('wid');
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth || !isValidUuid(wid) || (await workspaceRole(c.env, wid, auth.user.id)) !== 'owner') {
    return c.json({ error: 'Only the workspace owner can manage members' }, 403);
  }
  const body = (await c.req.json().catch(() => null)) as { email?: unknown; role?: unknown } | null;
  const email = normalizeEmail(body?.email);
  if (!email || !isGrantRole(body?.role)) {
    return c.json({ error: 'Provide a valid email and role (viewer, commenter or editor)' }, 400);
  }
  if (email === auth.user.email.trim().toLowerCase() && body.role !== 'editor') {
    return c.json({ error: 'The workspace owner stays an editor' }, 400);
  }
  // Paid seats (from Polar) cap membership; the owner holds one. A role change needs no new seat.
  const seat = await c.env.DB.prepare(
    `SELECT w.seats, (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = w.id) AS used,
       EXISTS (SELECT 1 FROM workspace_members WHERE workspace_id = w.id AND email = ?2) AS member
     FROM workspaces w WHERE w.id = ?1`,
  )
    .bind(wid, email)
    .first<{ seats: number; used: number; member: number }>();
  if (seat && !Number(seat.member) && Number(seat.used) >= Number(seat.seats)) {
    const appOrigin = resolveAppOrigin(c.req.raw, c.env);
    return c.json(
      {
        error: `All ${seat.seats} paid seats are in use (${seat.used} members). Add seats to invite more.`,
        code: 'SEATS_EXCEEDED',
        upgradeUrl: `${appOrigin}/pricing`,
      },
      402,
    );
  }
  // The seat check repeats inside the write, so two invites racing for the last seat cannot both land.
  const added = await c.env.DB.prepare(
    `INSERT INTO workspace_members (workspace_id, email, role, created_at)
     SELECT ?1, ?2, ?3, ?4 FROM workspaces w WHERE w.id = ?1
       AND (EXISTS (SELECT 1 FROM workspace_members WHERE workspace_id = ?1 AND email = ?2)
            OR (SELECT COUNT(*) FROM workspace_members WHERE workspace_id = ?1) < w.seats)
     ON CONFLICT(workspace_id, email) DO UPDATE SET role = excluded.role`,
  )
    .bind(wid, email, body.role, Date.now())
    .run();
  if (!added.meta?.changes) return c.json({ error: 'All paid seats are in use. Add seats to invite more.', code: 'SEATS_EXCEEDED' }, 402);
  await closeWorkspaceSockets(c.env, wid); // a role change applies to open sockets too
  return c.json({ email, role: body.role }, 201);
});

apiRouter.delete('/workspaces/:wid/members', async (c) => {
  const wid = c.req.param('wid');
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  const email = normalizeEmail(c.req.query('email'));
  if (!email) return c.json({ error: 'Provide ?email=' }, 400);
  const own = auth?.user.email.trim().toLowerCase();
  const role = auth && isValidUuid(wid) ? await workspaceRole(c.env, wid, auth.user.id) : null;
  // A member without a seat has no role but may still leave.
  const listed = !role && email === own && isValidUuid(wid)
    ? await c.env.DB.prepare('SELECT 1 FROM workspace_members WHERE workspace_id = ? AND email = ?').bind(wid, email).first()
    : null;
  // The owner removes anyone but themselves; a member may leave.
  if (role === 'owner' ? email === own : !(role || listed) || email !== own) {
    return c.json({ error: role === 'owner' ? 'The workspace owner cannot leave' : 'Only the workspace owner can remove members' }, 403);
  }
  await c.env.DB.prepare('DELETE FROM workspace_members WHERE workspace_id = ? AND email = ?').bind(wid, email).run();
  await closeWorkspaceSockets(c.env, wid);
  return c.json({ ok: true });
});

apiRouter.get('/workspaces/:wid/pokkis', async (c) => {
  const wid = c.req.param('wid');
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth || !isValidUuid(wid) || !(await workspaceRole(c.env, wid, auth.user.id))) {
    return c.json({ error: 'Not a member of this workspace' }, 403);
  }
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const rows = await c.env.DB.prepare(
    `SELECT p.id, p.type, p.title, p.updated_at, u.name AS owner_name FROM pokkis p LEFT JOIN user u ON u.id = p.owner_id
     WHERE p.workspace_id = ? AND ${LIVE_SQL} ORDER BY p.updated_at DESC, p.id LIMIT 500`,
  )
    .bind(wid)
    .all<{ id: string; type: string; title: string; updated_at: number; owner_name: string | null }>();
  return c.json({
    pokkis: (rows.results ?? []).map((p) => ({
      id: p.id,
      type: p.type,
      title: p.title,
      updatedAt: p.updated_at,
      ownerName: p.owner_name,
      url: `${appOrigin}/p/${p.id}`,
    })),
  });
});

// Explore: pokkis listed by their owner, with a description, for everyone ('public') or for the pokki's
// workspace. Listing never widens access: the public page shows only pokkis that open by link.
const EXPLORE_PAGE = 48;
apiRouter.get('/explore', async (c) => {
  const wid = c.req.query('workspace');
  if (wid !== undefined) {
    const auth = await resolveAuthUserCached(c.req.raw, c.env);
    if (!auth || !isValidUuid(wid) || !(await workspaceRole(c.env, wid, auth.user.id))) {
      return c.json({ error: 'Not a member of this workspace' }, 403);
    }
  }
  const q = (c.req.query('q') ?? '').trim().toLowerCase().slice(0, 80);
  const before = Number(c.req.query('before')) || 0;
  const featured = c.req.query('featured') === '1';
  const popular = c.req.query('sort') === 'popular';
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  // shortcut: a substring scan over listed pokkis, move to the FTS index when Explore holds thousands.
  const rows = await c.env.DB.prepare(
    `SELECT p.id, p.type, p.title, p.description, p.version, p.listed_at, u.name AS author, u.image AS author_image, u.handle AS author_handle, p.remixes, p.featured_at
     FROM pokkis p LEFT JOIN user u ON u.id = p.listed_by
     WHERE ${LIVE_SQL} AND ${wid ? 'p.listed IS NOT NULL AND p.workspace_id = ?1' : "p.listed = 'public' AND p.require_sign_in = 0 AND ?1 = ''"}
       AND (?2 = '' OR instr(lower(p.title || ' ' || COALESCE(p.description, '')), ?2) > 0)
       AND (?3 = 0 OR p.listed_at < ?3) AND (?4 = '' OR u.handle = ?4) AND (?5 = '' OR p.type = ?5)
       ${featured ? 'AND p.featured_at IS NOT NULL' : ''}
     ORDER BY ${featured ? 'p.featured_at DESC,' : popular ? 'p.remixes DESC,' : ''} p.listed_at DESC LIMIT ${EXPLORE_PAGE}`,
  )
    .bind(wid ?? '', q, before, (c.req.query('by') ?? '').replace(/^@/, '').toLowerCase(), c.req.query('kind') ?? '')
    .all<{ id: string; type: string; title: string; description: string | null; version: number; listed_at: number; author: string | null; author_image: string | null; author_handle: string | null; remixes: number; featured_at: number | null }>();
  const list = rows.results ?? [];
  return c.json({
    pokkis: list.map((p) => ({
      id: p.id,
      type: p.type,
      title: p.title,
      description: p.description,
      version: p.version,
      listedAt: p.listed_at,
      author: p.author,
      authorImage: p.author_image,
      authorHandle: p.author_handle,
      remixes: p.remixes,
      featured: p.featured_at !== null,
      url: `${appOrigin}/p/${p.id}`,
    })),
    // Only the newest-first order pages by time; featured and most-remixed are one page of the top ones.
    next: !featured && !popular && list.length === EXPLORE_PAGE ? list[list.length - 1]!.listed_at : null,
  });
});

// A person's public profile: who is behind a handle, and what they have on the public Explore page.
apiRouter.get('/profiles/:handle', async (c) => {
  const row = await c.env.DB.prepare(
    `SELECT u.handle, u.name, u.image,
       (SELECT COUNT(*) FROM pokkis p WHERE p.listed_by = u.id AND p.listed = 'public' AND p.require_sign_in = 0 AND ${LIVE_SQL}) AS listed,
       (SELECT COALESCE(SUM(p.remixes), 0) FROM pokkis p WHERE p.listed_by = u.id AND p.listed = 'public' AND p.require_sign_in = 0 AND ${LIVE_SQL}) AS remixes
     FROM user u WHERE u.handle = ?`,
  )
    .bind(c.req.param('handle').replace(/^@/, '').toLowerCase())
    .first<{ handle: string; name: string; image: string | null; listed: number; remixes: number }>();
  return row ? c.json(row) : c.json({ error: 'No such handle' }, 404);
});

// Where a pokki is listed and its description. Editors may describe it and list it for its workspace;
// only the owner lists it publicly, and only while it opens by link.
apiRouter.on(['GET', 'PUT'], '/artifacts/:id/listing', async (c) => {
  const id = c.req.param('id');
  const access = isValidUuid(id) ? await resolveAccess(c.env, c.req.raw, id) : null;
  if (!access || !roleAllows(access.role, 'editor')) {
    return c.json({ error: 'Only the owner or an editor can list this Pokki' }, 403);
  }
  const row = (await c.env.DB.prepare('SELECT version, listed, description, listed_at, listed_by, workspace_id, require_sign_in FROM pokkis WHERE id = ?')
    .bind(id)
    .first<{ version: number; listed: Listing; description: string | null; listed_at: number | null; listed_by: string | null; workspace_id: string | null; require_sign_in: number }>())!;
  if (c.req.method === 'PUT') {
    const parsed = ListingRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "Provide { listed?: 'public' | 'workspace' | null, description?: string (up to 280) | null }" }, 400);
    const { listed, description } = parsed.data;
    if (listed === 'public' && access.role !== 'owner') return c.json({ error: 'Only the owner can list a Pokki publicly' }, 403);
    if (listed === 'public' && Number(row.require_sign_in) === 1) {
      return c.json({ error: 'This Pokki requires sign-in, so it cannot be listed publicly. Turn that off first, or list it for its workspace.' }, 409);
    }
    if (listed === 'workspace' && !row.workspace_id) return c.json({ error: 'This Pokki is not in a workspace' }, 409);
    if (description !== undefined) row.description = description || null;
    if (listed !== undefined && listed !== row.listed) {
      row.listed = listed;
      row.listed_at = listed ? Date.now() : null;
      row.listed_by = listed ? (await resolveAuthUserCached(c.req.raw, c.env))!.user.id : null;
    }
    await c.env.DB.prepare('UPDATE pokkis SET listed = ?, description = ?, listed_at = ?, listed_by = ? WHERE id = ?')
      .bind(row.listed, row.description, row.listed_at, row.listed_by, id)
      .run();
    if (c.env.BROWSER) {
      if (row.listed === 'public') thumbLater(c, id, row.version);
      else c.executionCtx.waitUntil(c.env.MEDIA_BUCKET.delete([`thumbs/${id}.jpg`, `thumbs/${id}.try`]));
    }
  }
  return c.json({
    listed: row.listed,
    description: row.description,
    workspaceId: row.workspace_id,
    requireSignIn: Number(row.require_sign_in) === 1,
    owner: access.role === 'owner',
  });
});

// Your own copy of a listed pokki: its current content in a new pokki you own (same limits as creating one).
// shortcut: uploaded files and a canvas's sub-pokkis are not copied, the copy points at the original's; copy them when remixes of those kinds matter.
apiRouter.post('/artifacts/:id/remix', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  const row = stub
    ? await c.env.DB.prepare(`SELECT p.type, p.title, p.listed FROM pokkis p WHERE p.id = ? AND ${LIVE_SQL}`)
        .bind(id)
        .first<{ type: string; title: string; listed: Listing }>()
    : null;
  if (!stub || !row?.listed) return c.json({ error: 'Only Pokkis listed on Explore can be remixed' }, 403);
  // No caller headers: the copy holds what any viewer sees, never more.
  const res = await forwardToDo(stub, '/get', 'GET', new Headers());
  if (!res.ok) return res;
  const source = (await res.json()) as { data?: unknown };
  const body = (await c.req.json().catch(() => null)) as { workspaceId?: unknown } | null;
  const made = await createArtifact(c, { type: row.type, title: row.title, data: source.data, workspaceId: body?.workspaceId ?? undefined, message: 'Remixed from Explore' });
  if (made.status === 201) {
    const copy = (await made.clone().json()) as { id: string };
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE pokkis SET remixes = remixes + 1 WHERE id = ?').bind(id),
      c.env.DB.prepare('UPDATE pokkis SET remixed_from = ? WHERE id = ?').bind(id, copy.id),
    ]);
  }
  return made;
});

// Move a pokki into a workspace (it then needs sign-in and uses the pooled limits) or back out.
// shortcut: children of a moved canvas keep their own workspace_id; move them one by one if needed.
apiRouter.put('/artifacts/:id/workspace', async (c) => {
  const id = c.req.param('id');
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  if (!auth || !isValidUuid(id) || !(await requireOwner(c, id))) {
    return c.json({ error: 'Only the owner can move a Pokki' }, 403);
  }
  const body = (await c.req.json().catch(() => null)) as { workspaceId?: unknown } | null;
  const wid = body?.workspaceId ?? null;
  if (wid !== null && (typeof wid !== 'string' || !isValidUuid(wid))) {
    return c.json({ error: 'workspaceId must be a workspace id or null' }, 400);
  }
  const row = (await getPokkiRow(c.env, id))!;
  if (row.workspace_id === wid) return c.json({ id, workspaceId: wid });
  const usage = wid ? await getWorkspaceUsage(c.env, wid) : await getUserUsage(c.env, auth.user);
  if (!usage) return c.json({ error: 'No such workspace' }, 404);
  const newOwner = 'ownerId' in usage ? usage.ownerId : auth.user.id;
  if (wid && !roleAllows(await workspaceRole(c.env, wid, auth.user.id), 'editor')) {
    return c.json({ error: 'You need editor access to that workspace' }, 403);
  }
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  if ((usage.limits.maxArtifacts !== null && usage.activeArtifacts >= usage.limits.maxArtifacts) || usage.storageBytes + Number(row.storage_bytes) > usage.limits.maxStorageBytes) {
    return c.json(
      {
        error: `Not enough room on ${usage.limits.name}${usage.limits.maxArtifacts === null ? '' : ` (${usage.activeArtifacts}/${usage.limits.maxArtifacts} Pokkis)`}. Upgrade at ${appOrigin}/pricing.`,
        code: 'QUOTA_EXCEEDED',
        upgradeUrl: `${appOrigin}/pricing`,
      },
      402,
    );
  }
  const expiresAt = usage.limits.retentionDays ? Date.now() + usage.limits.retentionDays * 86_400_000 : null;
  // Moving in makes it sign-in only, so the workspace decides who sees it; moving out keeps the setting.
  await c.env.DB.prepare(
    `UPDATE pokkis SET workspace_id = ?, owner_id = ?, expires_at = ?, updated_at = ?,
       require_sign_in = CASE WHEN ? IS NULL THEN require_sign_in ELSE 1 END WHERE id = ?`,
  )
    .bind(wid, newOwner, expiresAt, Date.now(), wid, id)
    .run();
  await getArtifactStub(c.env, id)?.fetch('https://do.internal/retention', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ expiresAt }),
  });
  await closeSockets(c.env, id);
  return c.json({ id, workspaceId: wid });
});

// Per-person access (owner only): grants by verified email, plus the sign-in requirement.
// Drop live sockets so every client reconnects through the access gate.
async function closeSockets(env: Env, id: string) {
  const row = await getPokkiRow(env, id);
  const stub = getArtifactStub(env, id);
  if (!row || !stub) return;
  await stub.fetch('https://do.internal/sockets/close', {
    method: 'POST',
    headers: { 'X-Edit-Secret': row.edit_secret },
  });
}

async function requireOwner(c: Context<{ Bindings: Env }>, id: string) {
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  const row = auth ? await getPokkiRow(c.env, id) : null;
  return row && isPokkiOwner(auth?.user.id, row);
}

apiRouter.get('/artifacts/:id/access', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id) || !(await requireOwner(c, id))) {
    return c.json({ error: 'Only the owner can manage access' }, 403);
  }
  const [settings, grants] = await Promise.all([
    c.env.DB.prepare('SELECT require_sign_in, ai_enabled, viewer_uploads FROM pokkis WHERE id = ?')
      .bind(id)
      .first<{ require_sign_in: number; ai_enabled: number; viewer_uploads: number }>(),
    c.env.DB.prepare(
      'SELECT email, role, created_at FROM pokki_grants WHERE pokki_id = ? ORDER BY created_at',
    )
      .bind(id)
      .all<{ email: string; role: string; created_at: number }>(),
  ]);
  return c.json({
    requireSignIn: Number(settings?.require_sign_in) === 1,
    aiEnabled: Number(settings?.ai_enabled) === 1,
    viewerUploads: Number(settings?.viewer_uploads) === 1,
    grants: grants.results.map((g) => ({ email: g.email, role: g.role, createdAt: g.created_at })),
  });
});

apiRouter.post('/artifacts/:id/access', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id) || !(await requireOwner(c, id))) {
    return c.json({ error: 'Only the owner can manage access' }, 403);
  }
  const body = (await c.req.json().catch(() => null)) as { email?: unknown; role?: unknown } | null;
  const email = normalizeEmail(body?.email);
  if (!email || !isGrantRole(body?.role)) {
    return c.json({ error: 'Provide a valid email and role (viewer, commenter or editor)' }, 400);
  }
  await c.env.DB.prepare(
    `INSERT INTO pokki_grants (pokki_id, email, role, created_at) VALUES (?, ?, ?, ?)
     ON CONFLICT(pokki_id, email) DO UPDATE SET role = excluded.role`,
  )
    .bind(id, email, body.role, Date.now())
    .run();
  await closeSockets(c.env, id); // a role change (e.g. editor to viewer) applies to open sockets too
  return c.json({ email, role: body.role }, 201);
});

apiRouter.delete('/artifacts/:id/access', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id) || !(await requireOwner(c, id))) {
    return c.json({ error: 'Only the owner can manage access' }, 403);
  }
  const email = normalizeEmail(c.req.query('email'));
  if (!email) return c.json({ error: 'Provide ?email=' }, 400);
  await c.env.DB.prepare('DELETE FROM pokki_grants WHERE pokki_id = ? AND email = ?')
    .bind(id, email)
    .run();
  await closeSockets(c.env, id);
  return c.json({ ok: true });
});

apiRouter.put('/artifacts/:id/access/settings', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id) || !(await requireOwner(c, id))) {
    return c.json({ error: 'Only the owner can manage access' }, 403);
  }
  const body = (await c.req.json().catch(() => null)) as { requireSignIn?: unknown; aiEnabled?: unknown; viewerUploads?: unknown } | null;
  const flag = (v: unknown) => (typeof v === 'boolean' ? (v ? 1 : 0) : null);
  const gate = flag(body?.requireSignIn);
  const ai = flag(body?.aiEnabled);
  const uploads = flag(body?.viewerUploads);
  if (gate === null && ai === null && uploads === null) {
    return c.json({ error: 'Provide { requireSignIn?: boolean, aiEnabled?: boolean, viewerUploads?: boolean }' }, 400);
  }
  await c.env.DB.prepare(
    `UPDATE pokkis SET require_sign_in = COALESCE(?, require_sign_in), ai_enabled = COALESCE(?, ai_enabled),
       viewer_uploads = COALESCE(?, viewer_uploads), updated_at = ? WHERE id = ?`,
  )
    .bind(gate, ai, uploads, Date.now(), id)
    .run();
  if (gate !== null) {
    // Sub-pokkis follow their canvas's sign-in requirement, so a child is never more open than its canvas.
    // Only the owner's own pokkis: a canvas can show anyone's pokki, and must not change its access.
    const kids = await c.env.DB.prepare(
      `WITH RECURSIVE d(id) AS (
         SELECT e.child_id FROM pokki_edges e JOIN pokkis p ON p.id = e.child_id
         WHERE e.parent_id = ?1 AND p.owner_id = (SELECT owner_id FROM pokkis WHERE id = ?1)
         UNION SELECT e.child_id FROM pokki_edges e JOIN d ON e.parent_id = d.id JOIN pokkis p ON p.id = e.child_id
         WHERE p.owner_id = (SELECT owner_id FROM pokkis WHERE id = ?1))
       SELECT id FROM d`,
    )
      .bind(id)
      .all<{ id: string }>();
    const kidIds = (kids.results ?? []).map((k) => k.id);
    if (kidIds.length) {
      await c.env.DB.batch(
        kidIds.map((k) => c.env.DB.prepare('UPDATE pokkis SET require_sign_in = ?, updated_at = ? WHERE id = ?').bind(gate, Date.now(), k)),
      );
    }
    if (gate) await Promise.allSettled([id, ...kidIds].map((k) => closeSockets(c.env, k)));
  }
  const row = await c.env.DB.prepare('SELECT require_sign_in, ai_enabled, viewer_uploads FROM pokkis WHERE id = ?')
    .bind(id)
    .first<{ require_sign_in: number; ai_enabled: number; viewer_uploads: number }>();
  return c.json({ requireSignIn: Number(row?.require_sign_in) === 1, aiEnabled: Number(row?.ai_enabled) === 1, viewerUploads: Number(row?.viewer_uploads) === 1 });
});

apiRouter.patch('/artifacts/:id', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = UpdateArtifactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid update payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  const res = await forwardToDo(stub, '/update', 'PATCH', headers, parsed.data);
  if (res.ok && c.env.DB) {
    const now = Date.now();
    if (parsed.data.title) {
      await c.env.DB.prepare('UPDATE pokkis SET title = ?, updated_at = ? WHERE id = ?')
        .bind(parsed.data.title, now, id)
        .run();
    } else {
      await c.env.DB.prepare('UPDATE pokkis SET updated_at = ? WHERE id = ?')
        .bind(now, id)
        .run();
    }
  }
  return res;
});

// Page runtime storage (pokki.use('kv')): readable and writable by anyone who can open the pokki.
apiRouter.get('/artifacts/:id/kv', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const key = c.req.query('key');
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, key === undefined ? '/kv' : `/kv?key=${encodeURIComponent(key)}`, 'GET', headers);
});

// Apps save state often, so KV has its own, higher limit than the other public writes.
apiRouter.on(
  ['PUT', 'DELETE'],
  '/artifacts/:id/kv',
  rateLimit('KV_LIMITER', 'kv', async (c) =>
    roleAllows((await resolveAccess(c.env, c.req.raw, c.req.param('id') ?? '')).role, 'editor'),
  ),
  async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const body = await c.req.json().catch(() => null);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/kv', c.req.method, headers, body);
  },
);

// pokki.use('db') (T-063): rows per collection; the DO enforces the owner's rules with the verified viewer.
apiRouter.get('/artifacts/:id/db/*', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const rest = new URL(c.req.url).pathname.split('/db')[1] ?? '';
  return forwardToDo(stub, `/db${rest}${new URL(c.req.url).search}`, 'GET', await withOwnerHeaders(c.env, c.req.raw, id));
});
apiRouter.get('/artifacts/:id/db', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  return forwardToDo(stub, '/db', 'GET', await withOwnerHeaders(c.env, c.req.raw, id));
});
apiRouter.on(
  ['POST', 'PUT', 'DELETE'],
  '/artifacts/:id/db/*',
  rateLimit('KV_LIMITER', 'db', async (c) =>
    roleAllows((await resolveAccess(c.env, c.req.raw, c.req.param('id') ?? '')).role, 'editor'),
  ),
  async (c) => {
    const id = c.req.param('id');
    const stub = getArtifactStub(c.env, id);
    if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
    const rest = new URL(c.req.url).pathname.split('/db')[1] ?? '';
    const body = c.req.method === 'DELETE' ? undefined : await c.req.json().catch(() => null);
    return forwardToDo(stub, `/db${rest}`, c.req.method, await withOwnerHeaders(c.env, c.req.raw, id), body);
  },
);

// pokki.use('ai') (T-044): only in app pokkis whose owner turned AI on, only for signed-in viewers;
// the owner's account pays one credit per call, and calls stop when the month's credits are gone.
apiRouter.post('/artifacts/:id/ai', publicWriteLimit('ai'), async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id)) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const body = (await c.req.json().catch(() => null)) as { prompt?: unknown; system?: unknown; messages?: unknown } | null;
  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [];
  if (typeof body?.system === 'string') messages.push({ role: 'system', content: body.system });
  if (Array.isArray(body?.messages)) {
    for (const m of body.messages.slice(0, 50) as { role?: unknown; content?: unknown }[]) {
      if ((m?.role === 'user' || m?.role === 'assistant' || m?.role === 'system') && typeof m.content === 'string') {
        messages.push({ role: m.role, content: m.content });
      }
    }
  }
  if (typeof body?.prompt === 'string') messages.push({ role: 'user', content: body.prompt });
  const size = messages.reduce((n, m) => n + m.content.length, 0);
  if (!messages.some((m) => m.role === 'user') || size > AI_MAX_INPUT_CHARS) {
    return c.json({ error: `Send a prompt (or user messages) of at most ${AI_MAX_INPUT_CHARS} characters` }, 400);
  }
  if (!c.env.AI) return c.json({ error: 'AI is not configured on this server' }, 503);
  const acct = await aiAccountFor(c.env, id);
  if (!acct) return c.json({ error: 'Not found' }, 404);
  if (!['app', 'canvas', 'slides'].includes(acct.type) || !acct.enabled) {
    return c.json({ error: 'AI is off for this pokki. Its owner can turn it on (pokki access <id> --ai on).', code: 'AI_DISABLED' }, 403);
  }
  const viewer = await resolveAuthUser(c.req.raw, c.env);
  if (!viewer || viewer.user.guest) {
    return c.json({ error: 'Sign in to use AI on this page.', code: 'SIGN_IN_REQUIRED' }, 401);
  }
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const period = await chargeAiCredit(c.env, acct.account, acct.limit);
  if (!period) {
    return c.json(
      {
        error: acct.limit > 0
          ? `This pokki's AI credits for the month are used up (${acct.limit}). They renew on the 1st, or upgrade at ${appOrigin}/pricing.`
          : `AI is not included in this pokki's plan. Upgrade at ${appOrigin}/pricing.`,
        code: acct.limit > 0 ? 'AI_CREDITS_EXHAUSTED' : 'AI_NOT_IN_PLAN',
        upgradeUrl: `${appOrigin}/pricing`,
      },
      402,
    );
  }
  try {
    const out = (await c.env.AI.run((c.env.AI_MODEL ?? AI_DEFAULT_MODEL) as never, {
      messages,
      max_tokens: AI_MAX_OUTPUT_TOKENS,
    } as never)) as { response?: string };
    return c.json({ text: out.response ?? '', credits: { used: await aiCreditsUsed(c.env, acct.account), limit: acct.limit } });
  } catch (err) {
    // A failed call costs nothing.
    await refundAiCredit(c.env, acct.account, period);
    console.error('AI call failed', err);
    return c.json({ error: 'The AI call failed; no credit was used. Try again.' }, 502);
  }
});

// Live dashboard data (T-043): anyone who can view the pokki gets the rows, never the secret.
apiRouter.get('/artifacts/:id/live/:datasetId', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  return forwardToDo(stub, `/live/${encodeURIComponent(c.req.param('datasetId'))}`, 'GET', await withOwnerHeaders(c.env, c.req.raw, id));
});

// The secret for a live source: owner only, write-only (no route ever reads it back).
apiRouter.on(['PUT', 'DELETE'], '/artifacts/:id/live/:datasetId/secret', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const auth = await resolveAuthUser(c.req.raw, c.env);
  const row = auth ? await getPokkiRow(c.env, id) : null;
  if (!row || !isPokkiOwner(auth?.user.id, row)) {
    return c.json({ error: 'Only the owner can manage live data secrets' }, 403);
  }
  const body = c.req.method === 'PUT' ? await c.req.json().catch(() => null) : undefined;
  return stub.fetch(`https://do.internal/live/${encodeURIComponent(c.req.param('datasetId'))}/secret`, {
    method: c.req.method,
    headers: { 'Content-Type': 'application/json', 'X-Edit-Secret': row.edit_secret },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
});

// Outbound webhooks for comments and edits: owner only, https only, HMAC-signed.
apiRouter.on(['GET', 'PUT', 'DELETE'], '/artifacts/:id/webhook', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const auth = await resolveAuthUser(c.req.raw, c.env);
  const row = auth ? await getPokkiRow(c.env, id) : null;
  if (!row || !isPokkiOwner(auth?.user.id, row)) {
    return c.json({ error: 'Only the owner can manage webhooks' }, 403);
  }
  const headers = { 'Content-Type': 'application/json', 'X-Edit-Secret': row.edit_secret };
  if (c.req.method !== 'PUT') {
    return stub.fetch('https://do.internal/webhook', { method: c.req.method, headers });
  }
  const body = (await c.req.json().catch(() => null)) as { url?: unknown } | null;
  const url = validateWebhookUrl(body?.url);
  if (!url) return c.json({ error: 'Webhook URL must be a public https:// URL' }, 400);
  const secret = randomToken(24, 'whsec_');
  const res = await stub.fetch('https://do.internal/webhook', {
    method: 'PUT',
    headers,
    body: JSON.stringify({ url, secret }),
  });
  if (!res.ok) return res;
  return c.json({ url, secret });
});

apiRouter.post('/artifacts/:id/secrets/rotate', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);
  const auth = await resolveAuthUser(c.req.raw, c.env);
  const row = auth ? await getPokkiRow(c.env, id) : null;
  // Owner only: a link holder must never be able to mint (and receive) a new secret.
  if (!row || !isPokkiOwner(auth?.user.id, row)) {
    return c.json({ error: 'Only the owner can rotate the edit link' }, 403);
  }
  const editSecret = randomToken(18);
  const doRes = await stub.fetch('https://do.internal/secrets/rotate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Edit-Secret': row.edit_secret },
    body: JSON.stringify({ editSecretHash: await sha256Hex(editSecret) }),
  });
  if (!doRes.ok) {
    const err = await doRes.json().catch(() => ({ error: 'Rotation failed' }));
    return c.json(err, doRes.status as 400 | 403 | 404);
  }
  try {
    await c.env.DB.prepare('UPDATE pokkis SET edit_secret = ?, updated_at = ? WHERE id = ?')
      .bind(editSecret, Date.now(), id)
      .run();
  } catch (err) {
    // The object already has the new secret; a retry rotates both again.
    console.error('Edit secret rotation: D1 write failed after the object rotated', id, err);
    return c.json({ error: 'Rotation did not finish. Rotate the edit link again to fix it.' }, 503);
  }
  const { url, editUrl } = buildArtifactUrls(resolveAppOrigin(c.req.raw, c.env), id, editSecret);
  return c.json({ id, url, editUrl, editSecret });
});

apiRouter.delete('/artifacts/:id', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);

  let ownerDelete = false;
  if (!c.req.header('X-Write-Token')) {
    const auth = await resolveAuthUser(c.req.raw, c.env);
    if (auth) {
      const row = await getPokkiRow(c.env, id);
      if (row && row.owner_id === auth.user.id) {
        ownerDelete = true;
      }
    }
  }

  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  const res = await forwardToDo(stub, '/delete', 'POST', headers, { ownerDelete });
  if (res.ok && c.env.DB) {
    await c.env.DB.batch([
      c.env.DB.prepare('UPDATE pokkis SET deleted_at = ?, storage_bytes = 0 WHERE id = ?').bind(Date.now(), id),
      c.env.DB.prepare('DELETE FROM pokki_edges WHERE parent_id = ? OR child_id = ?').bind(id, id),
      c.env.DB.prepare('DELETE FROM search_nodes WHERE pokki_id = ?').bind(id),
      c.env.DB.prepare('DELETE FROM pokki_grants WHERE pokki_id = ?').bind(id),
      c.env.DB.prepare('DELETE FROM design_links WHERE pokki_id = ?').bind(id),
    ]);
  }
  return res;
});

apiRouter.post('/artifacts/:id/canvas/pages', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CanvasUpsertPageRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid page payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/canvas/page', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/canvas/nodes', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CanvasUpsertNodeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid node payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/canvas/node', 'POST', headers, parsed.data);
});

apiRouter.delete('/artifacts/:id/canvas/nodes/:nodeId', async (c) => {
  const id = c.req.param('id');
  const nodeId = c.req.param('nodeId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(
    stub,
    `/canvas/node/${encodeURIComponent(nodeId)}`,
    'DELETE',
    headers,
  );
});

apiRouter.post('/artifacts/:id/canvas/edges', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CanvasUpsertEdgeRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid edge payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/canvas/edge', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/canvas/sub-artifacts', async (c) => {
  const id = c.req.param('id');
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CanvasCreateSubArtifactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid sub-artifact payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  const result = await createCanvasSubArtifact({
    env: c.env,
    request: c.req.raw,
    parentId: id,
    headers,
    input: parsed.data,
  });
  return c.json(result.body, result.status as 201 | 400 | 403 | 404 | 500);
});

apiRouter.get('/artifacts/:id/canvas/sub-secrets', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/canvas/sub-secrets', 'GET', headers);
});

// Exact find/replace inside a doc's markdown or an app file, applied atomically in the DO.
apiRouter.post('/artifacts/:id/patch', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const parsed = PatchRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ error: 'Invalid patch payload', details: parsed.error.flatten() }, 400);
  }
  if (parsed.data.suggest) {
    const { find, replace, author } = parsed.data;
    return forwardToDo(stub, '/suggestions', 'POST', await roleHeaders(c.env, c.req.raw, id), { find, replace, author });
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/patch', 'POST', headers, parsed.data);
});

apiRouter.get('/artifacts/:id/suggestions', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/suggestions', 'GET', await withOwnerHeaders(c.env, c.req.raw, id));
});

apiRouter.post('/artifacts/:id/suggestions', publicWriteLimit('comment'), async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const parsed = CreateSuggestionRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Invalid suggestion', details: parsed.error.flatten() }, 400);
  return forwardToDo(stub, '/suggestions', 'POST', await roleHeaders(c.env, c.req.raw, id), parsed.data);
});

apiRouter.post('/artifacts/:id/suggestions/:sid/:action{accept|reject}', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const path = `/suggestions/${encodeURIComponent(c.req.param('sid'))}/${c.req.param('action')}`;
  return forwardToDo(stub, path, 'POST', await withOwnerHeaders(c.env, c.req.raw, id));
});

// One-off maintenance: rebuild the D1 mirrors (edges, card, search index) for existing pokkis,
// 100 per call. Writes no change-feed events.
// Off unless ADMIN_TOKEN is set; callers page with ?after=<id> until next is null.
async function isAdmin(c: Context<{ Bindings: Env }>): Promise<boolean> {
  const token = c.req.header('X-Admin-Token');
  if (!c.env.ADMIN_TOKEN || !token) return false;
  const [a, b] = await Promise.all([sha256Hex(token), sha256Hex(c.env.ADMIN_TOKEN)]);
  return timingSafeEqualHex(a, b);
}

// Curating Explore (off unless ADMIN_TOKEN is set): feature a publicly listed pokki, or take any pokki off Explore.
apiRouter.put('/internal/explore/:id', async (c) => {
  if (!(await isAdmin(c))) return c.json({ error: 'Not found' }, 404);
  const body = (await c.req.json().catch(() => null)) as { featured?: unknown; unlist?: unknown } | null;
  if (typeof body?.featured !== 'boolean' && body?.unlist !== true) return c.json({ error: 'Provide { featured?: boolean, unlist?: true }' }, 400);
  const res = await c.env.DB.prepare(
    body.unlist === true
      ? 'UPDATE pokkis SET listed = NULL, listed_at = NULL, listed_by = NULL, featured_at = NULL WHERE id = ?1'
      : "UPDATE pokkis SET featured_at = ?2 WHERE id = ?1 AND listed = 'public'",
  )
    .bind(...(body.unlist === true ? [c.req.param('id')] : [c.req.param('id'), body.featured ? Date.now() : null]))
    .run();
  return res.meta.changes ? c.json({ ok: true }) : c.json({ error: 'No such publicly listed Pokki' }, 404);
});

apiRouter.post('/internal/backfill-edges', async (c) => {
  if (!(await isAdmin(c))) return c.json({ error: 'Not found' }, 404);
  const after = c.req.query('after') ?? '';
  const rows = await c.env.DB.prepare(
    'SELECT id FROM pokkis WHERE deleted_at IS NULL AND id > ? ORDER BY id LIMIT 100',
  )
    .bind(after)
    .all<{ id: string }>();
  const ids = rows.results ?? [];
  for (const { id } of ids) {
    const stub = getArtifactStub(c.env, id);
    if (stub) await stub.fetch('https://do.internal/edges/sync', { method: 'POST' });
  }
  return c.json({ synced: ids.length, next: ids.length === 100 ? ids[ids.length - 1]!.id : null });
});

// Listener mode: the owner (or editors, if allowed) asks the agent session listening on a pokki.
// The DO decides who may ask from the role the worker resolves here; the client's claims are ignored.
// The caller's role (owner, editor, commenter, viewer) for the DO: asks need owner or editor,
// suggestions need commenter and up.
async function roleHeaders(env: Env, request: Request, id: string): Promise<Headers> {
  const headers = await withOwnerHeaders(env, request, id);
  const access = await resolveAccess(env, request, id);
  if (access.role) headers.set(ASKER_ROLE_HEADER, access.role);
  return headers;
}

apiRouter.get('/artifacts/:id/asks', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const thread = c.req.query('thread');
  const path = thread ? `/asks?thread=${encodeURIComponent(thread)}` : '/asks';
  return forwardToDo(stub, path, 'GET', await roleHeaders(c.env, c.req.raw, id));
});

apiRouter.post('/artifacts/:id/asks', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const body = await c.req.json().catch(() => null);
  return forwardToDo(stub, '/asks', 'POST', await roleHeaders(c.env, c.req.raw, id), body);
});

apiRouter.post('/artifacts/:id/asks/settings', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const body = await c.req.json().catch(() => null);
  return forwardToDo(stub, '/asks/settings', 'POST', await roleHeaders(c.env, c.req.raw, id), body);
});

apiRouter.post('/artifacts/:id/asks/:thread/replies', async (c) => {
  const id = c.req.param('id');
  const thread = c.req.param('thread');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  if (!/^[a-z0-9]{1,20}$/.test(thread)) return c.json({ error: 'Invalid thread' }, 400);
  const body = await c.req.json().catch(() => null);
  return forwardToDo(stub, `/asks/${thread}/replies`, 'POST', await roleHeaders(c.env, c.req.raw, id), body);
});

// Structured edits applied atomically in one version; answers { version } only.
apiRouter.post('/artifacts/:id/ops', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const parsed = OpsRequestSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) {
    return c.json({ ...opsPayloadError(parsed.error), details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/ops', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/doc/markdown', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = DocUpdateMarkdownRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid doc markdown payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/doc/markdown', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/sheet/cells', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = SheetUpdateCellsRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid sheet cells payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/sheet/cells', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/slides', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = SlidesUpsertSlideRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid slide payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/slides', 'POST', headers, parsed.data);
});

apiRouter.delete('/artifacts/:id/slides/:slideId', async (c) => {
  const id = c.req.param('id');
  const slideId = c.req.param('slideId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(
    stub,
    `/slides/${encodeURIComponent(slideId)}`,
    'DELETE',
    headers,
  );
});

apiRouter.post('/artifacts/:id/app/files', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = AppUpsertFileRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid app file payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/app/file', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/dashboard/widgets', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = DashboardUpsertWidgetRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid dashboard widget payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/dashboard/widget', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/review/files', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = ReviewUpsertFileRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid review file payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/review/file', 'POST', headers, parsed.data);
});

// --- Design system links: a pokki wears a design system, following its latest version or a pinned one ---

apiRouter.get('/artifacts/:id/design', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id)) return c.json({ error: 'Invalid artifact ID' }, 400);
  const row = await c.env.DB.prepare('SELECT ds_id, pin FROM design_links WHERE pokki_id = ?').bind(id).first<{ ds_id: string; pin: number | null }>();
  return c.json({ design: row ? { dsId: row.ds_id, pin: row.pin ?? undefined } : null });
});

apiRouter.put('/artifacts/:id/design', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const parsed = DesignLinkSchema.safeParse(await c.req.json().catch(() => null));
  if (!parsed.success) return c.json({ error: 'Give dsId (a design system id) and optionally pin (a version)', details: parsed.error.flatten() }, 400);
  const { dsId, pin } = parsed.data;
  if (dsId === id) return c.json({ error: 'A design system cannot wear itself' }, 400);
  const ds = await c.env.DB.prepare('SELECT type, version FROM pokkis WHERE id = ? AND deleted_at IS NULL')
    .bind(dsId)
    .first<{ type: string; version: number }>();
  if (!ds || ds.type !== 'design-system') return c.json({ error: `${dsId} is not a design system` }, 404);
  if (pin !== undefined && pin > Number(ds.version)) return c.json({ error: `${dsId} has no version ${pin} (latest is ${ds.version})` }, 404);
  const allowed = await forwardToDo(stub, '/can-edit', 'POST', await withOwnerHeaders(c.env, c.req.raw, id), {});
  if (!allowed.ok) return allowed;
  await c.env.DB.prepare(
    'INSERT INTO design_links (pokki_id, ds_id, pin, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(pokki_id) DO UPDATE SET ds_id = excluded.ds_id, pin = excluded.pin',
  )
    .bind(id, dsId, pin ?? null, Date.now())
    .run();
  return c.json({ design: { dsId, pin } });
});

apiRouter.delete('/artifacts/:id/design', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const allowed = await forwardToDo(stub, '/can-edit', 'POST', await withOwnerHeaders(c.env, c.req.raw, id), {});
  if (!allowed.ok) return allowed;
  await c.env.DB.prepare('DELETE FROM design_links WHERE pokki_id = ?').bind(id).run();
  return c.json({ design: null });
});

// Who wears a design system: the count for anyone, the list for its owner.
apiRouter.get('/artifacts/:id/consumers', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id)) return c.json({ error: 'Invalid artifact ID' }, 400);
  const { results } = await c.env.DB.prepare(
    `SELECT p.id, p.type, p.title, l.pin FROM design_links l JOIN pokkis p ON p.id = l.pokki_id
     WHERE l.ds_id = ? AND p.deleted_at IS NULL ORDER BY p.updated_at DESC LIMIT 500`,
  )
    .bind(id)
    .all<{ id: string; type: string; title: string; pin: number | null }>();
  const auth = await resolveAuthUserCached(c.req.raw, c.env);
  const owner = auth
    ? await c.env.DB.prepare('SELECT 1 AS ok FROM pokkis WHERE id = ? AND owner_id = ?').bind(id, auth.user.id).first()
    : null;
  return c.json({
    count: results.length,
    consumers: owner ? results.map((r) => ({ id: r.id, type: r.type, title: r.title, pin: r.pin ?? undefined })) : undefined,
  });
});

apiRouter.post('/artifacts/:id/board/cards', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = BoardUpsertCardRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid board card payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/board/card', 'POST', headers, parsed.data);
});

apiRouter.post('/artifacts/:id/board/move', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = BoardMoveCardRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid board move payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/board/move', 'POST', headers, parsed.data);
});

apiRouter.get('/artifacts/:id/form/responses', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/form/responses', 'GET', headers);
});

apiRouter.post('/artifacts/:id/form/responses', publicWriteLimit('form'), async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = FormSubmitResponseRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid form response payload', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/form/responses', 'POST', headers, parsed.data);
});

apiRouter.delete('/artifacts/:id/form/responses', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/form/responses', 'DELETE', headers);
});

apiRouter.post('/artifacts/:id/assets', publicWriteLimit('assets'), async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid Pokki ID' }, 400);

  const effectiveHeaders = await withOwnerHeaders(c.env, c.req.raw, id);
  // Verify edit capability before writing anything to R2.
  const authCheck = await forwardToDo(stub, '/get', 'GET', effectiveHeaders);
  if (!authCheck.ok) {
    return authCheck;
  }
  const summary = (await authCheck.json()) as { canEdit?: boolean };
  if (!summary.canEdit) {
    // pokki.use('assets') (T-062): signed-in viewers may upload when the owner turned it on.
    const row = c.env.DB
      ? await c.env.DB.prepare('SELECT viewer_uploads, edit_secret FROM pokkis WHERE id = ? AND deleted_at IS NULL').bind(id).first<{ viewer_uploads: number; edit_secret: string }>()
      : null;
    if (!row || Number(row.viewer_uploads) !== 1 || !(await resolveAuthUserCached(c.req.raw, c.env))) {
      return c.json({ error: 'Unauthorized: writeToken or editSecret required' }, 403);
    }
    effectiveHeaders.set('X-Edit-Secret', row.edit_secret);
  }

  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const ownerInfo = await resolveOwnerForQuota(c.env, c.req.raw, id);
  const wsId = (await getPokkiRow(c.env, id))?.workspace_id ?? null;
  const ws = wsId ? await getWorkspaceUsage(c.env, wsId) : null;
  // A lapsed workspace (no seats) falls back to its owner's plan.
  const pool = ws && ws.seats > 0 ? ws : null;
  const limits = pool?.limits ?? ownerInfo?.limits ?? freePlan(await getCatalog(c.env));
  let usedBytes = pool?.storageBytes ?? 0;
  if (!pool && ownerInfo && c.env.DB) {
    const now = Date.now();
    const row = await c.env.DB.prepare(
      `SELECT COALESCE(SUM(storage_bytes), 0) AS bytes FROM pokkis WHERE owner_id = ? AND NOT ${ACTIVE_WORKSPACE_SQL} AND deleted_at IS NULL AND (expires_at IS NULL OR expires_at > ?)`,
    )
      .bind(ownerInfo.ownerId, now)
      .first<{ bytes: number }>();
    usedBytes = Number(row?.bytes ?? 0);
  }

  const contentTypeHeader = c.req.header('Content-Type') || '';
  let filename = c.req.header('X-Filename') || 'upload.bin';
  let mimeType = 'application/octet-stream';
  let bytes: ArrayBuffer;

  if (contentTypeHeader.includes('multipart/form-data')) {
    const form = await c.req.raw.formData();
    const file = form.get('file') as unknown as File | string | null;
    if (!file || typeof file === 'string' || typeof file.arrayBuffer !== 'function') {
      return c.json({ error: 'Multipart form must include a "file" field' }, 400);
    }
    filename = file.name || filename;
    mimeType = file.type || mimeType;
    if (file.size > limits.maxUploadBytes) {
      return c.json(
        {
          error: `File exceeds ${limits.name} plan max upload size (${Math.round(limits.maxUploadBytes / (1024 * 1024))} MB).`,
        },
        413,
      );
    }
    bytes = await file.arrayBuffer();
  } else {
    mimeType = contentTypeHeader.split(';')[0].trim() || mimeType;
    bytes = await c.req.raw.arrayBuffer();
    if (bytes.byteLength > limits.maxUploadBytes) {
      return c.json(
        {
          error: `File exceeds ${limits.name} plan max upload size (${Math.round(limits.maxUploadBytes / (1024 * 1024))} MB).`,
        },
        413,
      );
    }
  }

  if (bytes.byteLength === 0) {
    return c.json({ error: 'Empty upload' }, 400);
  }
  if (!isAllowedMimeType(mimeType)) {
    return c.json(
      { error: `Unsupported MIME type "${mimeType}". Allowed: image/*, video/*, audio/*, application/pdf` },
      415,
    );
  }
  if ((pool || ownerInfo) && usedBytes + bytes.byteLength > limits.maxStorageBytes) {
    return c.json(
      {
        error: `Storage quota exceeded on ${limits.name} plan. Upgrade at ${appOrigin}/pricing.`,
        code: 'STORAGE_QUOTA_EXCEEDED',
        upgradeUrl: `${appOrigin}/pricing`,
      },
      402,
    );
  }

  const assetId = randomToken(10);
  const r2Key = `artifacts/${id}/${assetId}`;
  const sha256 = await sha256Hex(bytes);
  const createdAt = Date.now();

  await c.env.MEDIA_BUCKET.put(r2Key, bytes, {
    httpMetadata: {
      contentType: mimeType,
    },
    customMetadata: {
      artifactId: id,
      assetId,
      filename,
    },
  });

  const regRes = await forwardToDo(stub, '/assets', 'POST', effectiveHeaders, {
    id: assetId,
    r2Key,
    filename,
    mimeType,
    sizeBytes: bytes.byteLength,
    sha256,
    createdAt,
  });

  if (!regRes.ok) {
    await c.env.MEDIA_BUCKET.delete(r2Key);
    return regRes;
  }

  if (c.env.DB) {
    await c.env.DB.prepare(
      'UPDATE pokkis SET storage_bytes = storage_bytes + ?, updated_at = ? WHERE id = ?',
    )
      .bind(bytes.byteLength, createdAt, id)
      .run();
  }

  return c.json(
    {
      asset: {
        id: assetId,
        filename,
        mimeType,
        sizeBytes: bytes.byteLength,
        sha256,
        createdAt,
      },
      assetUrl: `${appOrigin}/p/${id}/assets/${assetId}`,
      assetUri: `pokki-asset://${assetId}`,
    },
    201,
  );
});

apiRouter.get('/artifacts/:id/versions', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(stub, '/versions', 'GET', headers);
});

apiRouter.post('/artifacts/:id/versions/:version/restore', async (c) => {
  const id = c.req.param('id');
  const version = c.req.param('version');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  const body = await c.req.json().catch(() => ({}));
  return forwardToDo(
    stub,
    `/versions/${encodeURIComponent(version)}/restore`,
    'POST',
    headers,
    body,
  );
});

apiRouter.get('/artifacts/:id/comments', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  const unresolved = c.req.query('unresolved') === '1' ? '?unresolved=1' : '';
  return forwardToDo(stub, `/comments${unresolved}`, 'GET', headers);
});

apiRouter.post('/artifacts/:id/comments', publicWriteLimit('comment'), async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CreateCommentRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid comment payload', details: parsed.error.flatten() }, 400);
  }
  const body = { ...parsed.data };
  if (body.mentions?.length) {
    // Only people with access can be mentioned, under the names their accounts hold; 'agent' asks the agent.
    const people = new Map((await mentionablePeople(c.env, id)).map((p) => [p.id, p.name]));
    body.mentions = body.mentions
      .filter((m, i, all) => all.findIndex((x) => x.id === m.id) === i)
      .flatMap((m) => (m.id === 'agent' ? [{ id: 'agent', name: 'agent' }] : people.has(m.id) ? [{ id: m.id, name: people.get(m.id)! }] : []));
  }
  return forwardToDo(stub, '/comments', 'POST', await roleHeaders(c.env, c.req.raw, id), body);
});

// Who can be @-mentioned on a pokki: its owner and everyone with a role (grants, workspace members).
async function mentionablePeople(env: Env, id: string): Promise<Array<{ id: string; name: string }>> {
  if (!env.DB) return [];
  const { results } = await env.DB.prepare(
    `SELECT u.id, u.name FROM pokkis p JOIN user u ON u.id = p.owner_id WHERE p.id = ?
     UNION SELECT u.id, u.name FROM pokki_roles r JOIN user u ON u.id = r.user_id WHERE r.pokki_id = ?`,
  )
    .bind(id, id)
    .all<{ id: string; name: string }>();
  return results;
}

// People to suggest after "@": signed-in callers with access only; no emails.
apiRouter.get('/artifacts/:id/people', async (c) => {
  const id = c.req.param('id');
  if (!isValidUuid(id)) return c.json({ error: 'Invalid artifact ID' }, 400);
  const access = await resolveAccess(c.env, c.req.raw, id);
  if (!access.role) return c.json({ error: 'Sign in with access to this pokki to mention people', code: 'SIGN_IN_REQUIRED' }, 403);
  return c.json({ people: [...(await mentionablePeople(c.env, id)), { id: 'agent', name: 'agent' }] });
});

apiRouter.patch('/artifacts/:id/comments/:commentId', async (c) => {
  const id = c.req.param('id');
  const commentId = c.req.param('commentId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = UpdateCommentRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid comment update', details: parsed.error.flatten() }, 400);
  }
  const headers = await withOwnerHeaders(c.env, c.req.raw, id);
  return forwardToDo(
    stub,
    `/comments/${encodeURIComponent(commentId)}`,
    'PATCH',
    headers,
    parsed.data,
  );
});

export async function serveArtifactAsset(
  request: Request,
  env: Env,
  id: string,
  assetId: string,
): Promise<Response> {
  const stub = getArtifactStub(env, id);
  if (!stub || !/^[a-zA-Z0-9_-]+$/.test(assetId)) {
    return new Response('Not found', { status: 404 });
  }
  const access = await resolveAccess(env, request, id);
  if (
    access.gated &&
    !roleAllows(access.role, 'viewer') &&
    !(await verifyRenderToken(
      env.BETTER_AUTH_SECRET,
      id,
      new URL(request.url).searchParams.get('t'),
      Math.floor(Date.now() / 1000),
    ))
  ) {
    return new Response('This Pokki requires sign-in', { status: 401 });
  }

  const metaRes = await stub.fetch(`https://do.internal/assets/${encodeURIComponent(assetId)}`);
  if (!metaRes.ok) {
    return new Response('Asset not found', { status: 404 });
  }
  const meta = (await metaRes.json()) as {
    r2Key: string;
    mimeType: string;
    sizeBytes: number;
    filename: string;
  };

  const rangeHeader = request.headers.get('Range');
  const range = rangeHeader ? parseByteRange(rangeHeader, meta.sizeBytes) : null;
  if (rangeHeader && !range) {
    return new Response('Range Not Satisfiable', {
      status: 416,
      headers: {
        'Content-Range': `bytes */${meta.sizeBytes}`,
      },
    });
  }

  const object = range
    ? await env.MEDIA_BUCKET.get(meta.r2Key, {
        range: { offset: range.offset, length: range.length },
      })
    : await env.MEDIA_BUCKET.get(meta.r2Key);

  if (!object) {
    return new Response('Asset missing in R2', { status: 404 });
  }

  const headers = new Headers();
  headers.set('Content-Type', meta.mimeType);
  headers.set('Accept-Ranges', 'bytes');
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  headers.set('Referrer-Policy', 'no-referrer');
  headers.set('Cache-Control', 'private, max-age=31536000, immutable');
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Content-Security-Policy', 'sandbox');

  if (range) {
    headers.set('Content-Range', `bytes ${range.offset}-${range.end}/${meta.sizeBytes}`);
    headers.set('Content-Length', String(range.length));
    return new Response(object.body, { status: 206, headers });
  }

  headers.set('Content-Length', String(meta.sizeBytes));
  return new Response(object.body, { status: 200, headers });
}

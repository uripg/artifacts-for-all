import { Hono } from 'hono';
import {
  type ArtifactType,
  AppUpsertFileRequestSchema,
  BoardMoveCardRequestSchema,
  BoardUpsertCardRequestSchema,
  type CanvasCreateSubArtifactRequest,
  CanvasCreateSubArtifactRequestSchema,
  CanvasDataSchema,
  CanvasUpsertEdgeRequestSchema,
  CanvasUpsertNodeRequestSchema,
  CanvasUpsertPageRequestSchema,
  CreateArtifactRequestSchema,
  CreateCommentRequestSchema,
  DashboardUpsertWidgetRequestSchema,
  DiagramPatchRequestSchema,
  DocUpdateMarkdownRequestSchema,
  FormSubmitResponseRequestSchema,
  MediaUpsertItemRequestSchema,
  ReviewUpsertFileRequestSchema,
  SheetUpdateCellsRequestSchema,
  SlidesUpsertSlideRequestSchema,
  UpdateArtifactRequestSchema,
  UpdateCommentRequestSchema,
  buildArtifactUrls,
  isValidUuid,
} from '@afa/shared';
import type { Env } from '../types.js';
import {
  extractBearerOrHeader,
  randomToken,
  sha256Hex,
  timingSafeEqualHex,
} from '../lib/crypto.js';
import { resolveAppOrigin } from '../lib/origin.js';

const MAX_ASSET_BYTES = 50 * 1024 * 1024; // 50 MB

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

export async function verifyFactoryApiKey(
  request: Request,
  env: Env,
): Promise<boolean> {
  const configured = env.FACTORY_API_KEY?.trim();
  if (!configured) {
    console.warn('[afa] FACTORY_API_KEY is not set; allowing open artifact creation');
    return true;
  }
  const provided = extractBearerOrHeader(request.headers, 'X-Factory-Key', true);
  if (!provided) return false;
  const [a, b] = await Promise.all([sha256Hex(provided), sha256Hex(configured)]);
  return timingSafeEqualHex(a, b);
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

const SUB_ARTIFACT_DEFAULT_SIZES: Record<ArtifactType, { width: number; height: number }> = {
  doc: { width: 520, height: 420 },
  sheet: { width: 640, height: 420 },
  slides: { width: 620, height: 400 },
  app: { width: 680, height: 480 },
  dashboard: { width: 680, height: 440 },
  review: { width: 640, height: 440 },
  diagram: { width: 620, height: 420 },
  media: { width: 560, height: 400 },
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

  const parentRes = await forwardToDo(parentStub, '/get', 'GET', headers);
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

  const defaults = SUB_ARTIFACT_DEFAULT_SIZES[input.type];
  const width = input.width ?? defaults.width;
  const height = input.height ?? defaults.height;
  const parentCanvas = CanvasDataSchema.parse(parent.data);
  const idx = parentCanvas.nodes.length;
  const x = input.x ?? 80 + (idx % 2) * 740;
  const y = input.y ?? 100 + Math.floor(idx / 2) * 520;

  const childId = crypto.randomUUID();
  const childWriteToken = randomToken(24, 'afa_');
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
      author: input.author || 'agent',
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

  await forwardToDo(parentStub, '/canvas/sub-secret', 'POST', headers, {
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

  const nodeRes = await forwardToDo(parentStub, '/canvas/node', 'POST', headers, {
    node,
    author: input.author || 'agent',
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
  const childUrls = buildArtifactUrls(resolveAppOrigin(request, env), childId, childEditSecret);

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

apiRouter.post('/artifacts', async (c) => {
  if (!(await verifyFactoryApiKey(c.req.raw, c.env))) {
    return c.json({ error: 'Invalid or missing Factory API key' }, 401);
  }

  const rawBody = await c.req.json().catch(() => null);
  const parsed = CreateArtifactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid request body', details: parsed.error.flatten() }, 400);
  }

  const id = crypto.randomUUID();
  const writeToken = randomToken(24, 'afa_');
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
      author: parsed.data.author,
      message: parsed.data.message,
    }),
  });

  if (!doRes.ok) {
    const err = await doRes.json().catch(() => ({ error: 'Failed to create artifact' }));
    return c.json(err, doRes.status as 400 | 409 | 500);
  }

  const artifact = await doRes.json();
  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const { url, editUrl } = buildArtifactUrls(appOrigin, id, editSecret);

  return c.json(
    {
      id,
      url,
      editUrl,
      writeToken,
      editSecret,
      artifact,
    },
    201,
  );
});

apiRouter.get('/artifacts/:id', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/get', 'GET', c.req.raw.headers);
});

apiRouter.patch('/artifacts/:id', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = UpdateArtifactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid update payload', details: parsed.error.flatten() }, 400);
  }
  return forwardToDo(stub, '/update', 'PATCH', c.req.raw.headers, parsed.data);
});

apiRouter.delete('/artifacts/:id', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/delete', 'POST', c.req.raw.headers, {});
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
  return forwardToDo(stub, '/canvas/page', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/canvas/node', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.delete('/artifacts/:id/canvas/nodes/:nodeId', async (c) => {
  const id = c.req.param('id');
  const nodeId = c.req.param('nodeId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(
    stub,
    `/canvas/node/${encodeURIComponent(nodeId)}`,
    'DELETE',
    c.req.raw.headers,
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
  return forwardToDo(stub, '/canvas/edge', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.post('/artifacts/:id/canvas/sub-artifacts', async (c) => {
  const id = c.req.param('id');
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CanvasCreateSubArtifactRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid sub-artifact payload', details: parsed.error.flatten() }, 400);
  }
  const result = await createCanvasSubArtifact({
    env: c.env,
    request: c.req.raw,
    parentId: id,
    headers: c.req.raw.headers,
    input: parsed.data,
  });
  return c.json(result.body, result.status as 201 | 400 | 403 | 404 | 500);
});

apiRouter.get('/artifacts/:id/canvas/sub-secrets', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/canvas/sub-secrets', 'GET', c.req.raw.headers);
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
  return forwardToDo(stub, '/doc/markdown', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/sheet/cells', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/slides', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.delete('/artifacts/:id/slides/:slideId', async (c) => {
  const id = c.req.param('id');
  const slideId = c.req.param('slideId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(
    stub,
    `/slides/${encodeURIComponent(slideId)}`,
    'DELETE',
    c.req.raw.headers,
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
  return forwardToDo(stub, '/app/file', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/dashboard/widget', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/review/file', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.post('/artifacts/:id/diagram/patch', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = DiagramPatchRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid diagram patch payload', details: parsed.error.flatten() }, 400);
  }
  return forwardToDo(stub, '/diagram/patch', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.post('/artifacts/:id/media/items', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = MediaUpsertItemRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid media item payload', details: parsed.error.flatten() }, 400);
  }
  return forwardToDo(stub, '/media/item', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/board/card', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(stub, '/board/move', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.get('/artifacts/:id/form/responses', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/form/responses', 'GET', c.req.raw.headers);
});

apiRouter.post('/artifacts/:id/form/responses', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = FormSubmitResponseRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid form response payload', details: parsed.error.flatten() }, 400);
  }
  return forwardToDo(stub, '/form/responses', 'POST', c.req.raw.headers, parsed.data);
});

apiRouter.delete('/artifacts/:id/form/responses', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/form/responses', 'DELETE', c.req.raw.headers);
});

apiRouter.post('/artifacts/:id/assets', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);

  // Verify edit capability before writing anything to R2.
  const authCheck = await forwardToDo(stub, '/get', 'GET', c.req.raw.headers);
  if (!authCheck.ok) {
    return authCheck;
  }
  const summary = (await authCheck.json()) as { canEdit?: boolean };
  if (!summary.canEdit) {
    return c.json({ error: 'Unauthorized: writeToken or editSecret required' }, 403);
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
    if (file.size > MAX_ASSET_BYTES) {
      return c.json({ error: `Asset exceeds max size (${MAX_ASSET_BYTES} bytes)` }, 413);
    }
    bytes = await file.arrayBuffer();
  } else {
    mimeType = contentTypeHeader.split(';')[0].trim() || mimeType;
    bytes = await c.req.raw.arrayBuffer();
    if (bytes.byteLength > MAX_ASSET_BYTES) {
      return c.json({ error: `Asset exceeds max size (${MAX_ASSET_BYTES} bytes)` }, 413);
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

  const regRes = await forwardToDo(stub, '/assets', 'POST', c.req.raw.headers, {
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

  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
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
      assetUrl: `${appOrigin}/a/${id}/assets/${assetId}`,
      assetUri: `afa-asset://${assetId}`,
    },
    201,
  );
});

apiRouter.get('/artifacts/:id/versions', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  return forwardToDo(stub, '/versions', 'GET', c.req.raw.headers);
});

apiRouter.post('/artifacts/:id/versions/:version/restore', async (c) => {
  const id = c.req.param('id');
  const version = c.req.param('version');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const body = await c.req.json().catch(() => ({}));
  return forwardToDo(
    stub,
    `/versions/${encodeURIComponent(version)}/restore`,
    'POST',
    c.req.raw.headers,
    body,
  );
});

apiRouter.get('/artifacts/:id/comments', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const unresolved = c.req.query('unresolved') === '1' ? '?unresolved=1' : '';
  return forwardToDo(stub, `/comments${unresolved}`, 'GET', c.req.raw.headers);
});

apiRouter.post('/artifacts/:id/comments', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) return c.json({ error: 'Invalid artifact ID' }, 400);
  const rawBody = await c.req.json().catch(() => null);
  const parsed = CreateCommentRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return c.json({ error: 'Invalid comment payload', details: parsed.error.flatten() }, 400);
  }
  return forwardToDo(stub, '/comments', 'POST', c.req.raw.headers, parsed.data);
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
  return forwardToDo(
    stub,
    `/comments/${encodeURIComponent(commentId)}`,
    'PATCH',
    c.req.raw.headers,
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

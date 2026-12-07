import {
  AppUpsertFileRequestSchema,
  ArtifactTypeSchema,
  BoardMoveCardRequestSchema,
  BoardUpsertCardRequestSchema,
  CanvasCreateSubArtifactRequestSchema,
  CanvasEdgeSchema,
  CanvasNodeSchema,
  CanvasPageSchema,
  DashboardUpsertWidgetRequestSchema,
  DiagramPatchRequestSchema,
  DocUpdateMarkdownRequestSchema,
  MediaUpsertItemRequestSchema,
  ReviewUpsertFileRequestSchema,
  SheetUpdateCellsRequestSchema,
  SlidesUpsertSlideRequestSchema,
  buildArtifactUrls,
} from '@afa/shared';
import { z } from 'zod';
import type { Env } from '../types.js';
import { randomToken, sha256Hex } from '../lib/crypto.js';
import { resolveAppOrigin } from '../lib/origin.js';
import { createCanvasSubArtifact, forwardToDo, getArtifactStub, verifyFactoryApiKey } from '../routes/api.js';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

export interface McpToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
}

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    name: 'create_artifact',
    description:
      'Create a new private UUID-protected artifact (canvas, doc, sheet, slides, app, dashboard, review, diagram, media, board, or form). Returns url, editUrl, writeToken, and editSecret.',
    inputSchema: {
      type: 'object',
      properties: {
        type: {
          type: 'string',
          enum: [
            'canvas',
            'doc',
            'sheet',
            'slides',
            'app',
            'dashboard',
            'review',
            'diagram',
            'media',
            'board',
            'form',
          ],
        },
        title: { type: 'string' },
        data: { type: 'object', description: 'Optional initial structured artifact data' },
        author: { type: 'string' },
        message: { type: 'string' },
      },
      required: ['type', 'title'],
    },
  },
  {
    name: 'get_artifact',
    description: 'Fetch an artifact by UUID including its data, assets, and comment counts.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
      },
      required: ['id'],
    },
  },
  {
    name: 'update_artifact',
    description: 'Replace/update an artifact title or data and create a new version snapshot.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string', description: 'Write token (or pass via X-Write-Token header)' },
        title: { type: 'string' },
        data: { type: 'object' },
        author: { type: 'string' },
        message: { type: 'string' },
      },
      required: ['id'],
    },
  },
  {
    name: 'canvas_upsert_page',
    description: 'Create or update an artboard page frame on an infinite canvas artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        page: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            title: { type: 'string' },
            x: { type: 'number' },
            y: { type: 'number' },
            width: { type: 'number' },
            height: { type: 'number' },
            background: { type: 'string' },
          },
          required: ['id', 'title', 'x', 'y', 'width', 'height'],
        },
        message: { type: 'string' },
      },
      required: ['id', 'page'],
    },
  },
  {
    name: 'canvas_upsert_node',
    description:
      'Create or update a node (html, image, video, markdown, code, or linked artifact) on an infinite canvas. HTML nodes can reference uploaded R2 assets via afa-asset://<assetId>. Artifact nodes reference an existing artifact via artifactId and artifactType.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        node: {
          type: 'object',
          description:
            'Canvas node object with id, kind (html|image|video|markdown|code|artifact), x, y, width, height, and kind-specific fields.',
        },
        message: { type: 'string' },
      },
      required: ['id', 'node'],
    },
  },
  {
    name: 'canvas_add_sub_artifact',
    description:
      'Create a real standalone sub-artifact (doc, sheet, slides, app, dashboard, review, diagram, media, board, form, or nested canvas link) AND place it onto an existing canvas in one call with smart default dimensions and auto-grid positioning. Returns the placed node and child artifact id/url/writeToken so you can continue editing it with artifact-specific tools.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string', description: 'Parent canvas artifact UUID' },
        writeToken: { type: 'string' },
        type: {
          type: 'string',
          enum: [
            'doc',
            'sheet',
            'slides',
            'app',
            'dashboard',
            'review',
            'diagram',
            'media',
            'board',
            'form',
            'canvas',
          ],
        },
        title: { type: 'string' },
        subtitle: { type: 'string' },
        data: { type: 'object', description: 'Optional initial type-specific data payload' },
        nodeId: { type: 'string', description: 'Optional custom node ID for connecting edges' },
        x: { type: 'number' },
        y: { type: 'number' },
        width: { type: 'number' },
        height: { type: 'number' },
        pageId: { type: 'string' },
        message: { type: 'string' },
      },
      required: ['id', 'type', 'title'],
    },
  },
  {
    name: 'canvas_remove_node',
    description: 'Remove a node (and connected edges) from an infinite canvas artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        nodeId: { type: 'string' },
      },
      required: ['id', 'nodeId'],
    },
  },
  {
    name: 'canvas_connect_nodes',
    description: 'Create or update a connector edge between two canvas nodes.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        edge: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            source: { type: 'string' },
            target: { type: 'string' },
            label: { type: 'string' },
            animated: { type: 'boolean' },
          },
          required: ['id', 'source', 'target'],
        },
      },
      required: ['id', 'edge'],
    },
  },
  {
    name: 'upload_asset_base64',
    description:
      'Upload a small binary asset (<= 5MB, e.g. PNG/JPEG/WebP) to R2 linked to an artifact. For large videos or local files, prefer the `afa upload <id> <file>` CLI command to avoid context bloat.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        filename: { type: 'string' },
        mimeType: { type: 'string' },
        base64: { type: 'string' },
      },
      required: ['id', 'filename', 'mimeType', 'base64'],
    },
  },
  {
    name: 'list_comments',
    description: 'List viewer and agent comments on an artifact (optionally only unresolved ones).',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        unresolvedOnly: { type: 'boolean' },
      },
      required: ['id'],
    },
  },
  {
    name: 'reply_comment',
    description: 'Reply to a comment as an agent and optionally mark the parent comment resolved.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        commentId: { type: 'string' },
        body: { type: 'string' },
        author: { type: 'string' },
        resolveParent: { type: 'boolean' },
      },
      required: ['id', 'commentId', 'body'],
    },
  },
  {
    name: 'list_versions',
    description: 'List version history snapshots for an artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
      },
      required: ['id'],
    },
  },
  {
    name: 'restore_version',
    description: 'Restore an artifact to a previous version number.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        version: { type: 'number' },
      },
      required: ['id', 'version'],
    },
  },
  {
    name: 'doc_update_markdown',
    description: 'Replace or append Markdown content on a Document (doc) artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        markdown: { type: 'string' },
        mode: { type: 'string', enum: ['replace', 'append'] },
        message: { type: 'string' },
      },
      required: ['id', 'markdown'],
    },
  },
  {
    name: 'sheet_update_cells',
    description:
      'Create or update cells, formulas, styles, or column widths in a Sheet artifact tab.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        sheetId: { type: 'string' },
        sheetName: { type: 'string' },
        cells: {
          type: 'object',
          description: 'Map of A1 cell keys (e.g. A1, B2) to { v?, f?, s? } objects',
        },
        columnWidths: { type: 'object' },
        message: { type: 'string' },
      },
      required: ['id', 'cells'],
    },
  },
  {
    name: 'slides_upsert_slide',
    description:
      'Insert or update a 16:9 slide in a Slides artifact (supports structured elements, speaker notes, and optional sandboxed HTML).',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        slide: { type: 'object' },
        index: { type: 'number' },
        theme: { type: 'string', enum: ['dark', 'light', 'indigo', 'emerald', 'warm'] },
        message: { type: 'string' },
      },
      required: ['id', 'slide'],
    },
  },
  {
    name: 'slides_remove_slide',
    description: 'Remove a slide by ID from a Slides artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        slideId: { type: 'string' },
      },
      required: ['id', 'slideId'],
    },
  },
  {
    name: 'app_upsert_file',
    description: 'Create or update a file inside an Interactive Prototype (`app`) artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        file: {
          type: 'object',
          properties: {
            path: { type: 'string' },
            language: { type: 'string', enum: ['html', 'css', 'js', 'json', 'md'] },
            content: { type: 'string' },
          },
          required: ['path', 'content'],
        },
        entryFile: { type: 'string' },
        activePresetId: { type: 'string' },
        message: { type: 'string' },
      },
      required: ['id', 'file'],
    },
  },
  {
    name: 'dashboard_upsert_widget',
    description: 'Create or update a KPI, chart, table, or markdown widget (and optional dataset) on a Dashboard artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        widget: { type: 'object' },
        dataset: { type: 'object' },
        message: { type: 'string' },
      },
      required: ['id', 'widget'],
    },
  },
  {
    name: 'review_upsert_file',
    description: 'Create or update a changed file (and optional walkthrough step) in a Code Review artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        file: { type: 'object' },
        step: { type: 'object' },
        status: { type: 'string', enum: ['draft', 'in_review', 'approved', 'changes_requested'] },
        message: { type: 'string' },
      },
      required: ['id', 'file'],
    },
  },
  {
    name: 'diagram_upsert',
    description: 'Upsert nodes, edges, flowSteps, or layout direction in a System Diagram artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        nodes: { type: 'array' },
        edges: { type: 'array' },
        flowSteps: { type: 'array' },
        direction: { type: 'string', enum: ['LR', 'TB'] },
        message: { type: 'string' },
      },
      required: ['id'],
    },
  },
  {
    name: 'media_upsert_item',
    description: 'Add or update a video, image, audio, or before/after compare item in a Media Review artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        item: { type: 'object' },
        setActive: { type: 'boolean' },
        message: { type: 'string' },
      },
      required: ['id', 'item'],
    },
  },
  {
    name: 'board_upsert_card',
    description: 'Create or update a card on a Kanban / Roadmap Board artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        card: { type: 'object' },
        message: { type: 'string' },
      },
      required: ['id', 'card'],
    },
  },
  {
    name: 'board_move_card',
    description: 'Move an existing card to a target column (and optional order) on a Board artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        writeToken: { type: 'string' },
        cardId: { type: 'string' },
        columnId: { type: 'string' },
        order: { type: 'number' },
        message: { type: 'string' },
      },
      required: ['id', 'cardId', 'columnId'],
    },
  },
  {
    name: 'form_get_responses',
    description: 'Fetch all submitted responses/votes from a Form / Decision Poll artifact.',
    inputSchema: {
      type: 'object',
      properties: {
        id: { type: 'string' },
      },
      required: ['id'],
    },
  },
];

function jsonRpcOk(id: string | number | null | undefined, result: unknown): Response {
  return Response.json({ jsonrpc: '2.0', id: id ?? null, result });
}

function jsonRpcErr(
  id: string | number | null | undefined,
  code: number,
  message: string,
  status = 200,
): Response {
  return Response.json({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, { status });
}

function withWriteTokenHeaders(base: Headers, explicitToken?: unknown): Headers {
  const h = new Headers(base);
  if (typeof explicitToken === 'string' && explicitToken.trim()) {
    h.set('X-Write-Token', explicitToken.trim());
  }
  return h;
}

function toolResult(data: unknown, isError = false) {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
      },
    ],
    ...(isError ? { isError: true } : {}),
  };
}

async function callMcpTool(
  name: string,
  args: Record<string, unknown>,
  request: Request,
  env: Env,
) {
  switch (name) {
    case 'create_artifact': {
      if (!(await verifyFactoryApiKey(request, env))) {
        return toolResult({ error: 'Invalid or missing Factory API key in Authorization/X-Factory-Key header' }, true);
      }
      const parsed = z
        .object({
          type: ArtifactTypeSchema,
          title: z.string().min(1).max(200),
          data: z.unknown().optional(),
          author: z.string().optional(),
          message: z.string().optional(),
        })
        .parse(args);

      const id = crypto.randomUUID();
      const writeToken = randomToken(24, 'afa_');
      const editSecret = randomToken(18);
      const [writeTokenHash, editSecretHash] = await Promise.all([
        sha256Hex(writeToken),
        sha256Hex(editSecret),
      ]);
      const stub = getArtifactStub(env, id)!;
      const res = await stub.fetch('https://do.internal/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          type: parsed.type,
          title: parsed.title,
          data: parsed.data,
          writeTokenHash,
          editSecretHash,
          author: parsed.author || 'mcp-agent',
          message: parsed.message || 'Created via MCP',
        }),
      });
      const artifact = await res.json();
      if (!res.ok) return toolResult(artifact, true);
      const { url, editUrl } = buildArtifactUrls(resolveAppOrigin(request, env), id, editSecret);
      return toolResult({ id, url, editUrl, writeToken, editSecret, artifact });
    }

    case 'get_artifact': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const res = await forwardToDo(stub, '/get', 'GET', request.headers);
      return toolResult(await res.json(), !res.ok);
    }

    case 'update_artifact': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/update', 'PATCH', headers, {
        title: args.title,
        data: args.data,
        author: args.author || 'mcp-agent',
        message: args.message || 'Updated via MCP',
      });
      return toolResult(await res.json(), !res.ok);
    }

    case 'canvas_upsert_page': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const page = CanvasPageSchema.parse(args.page);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/canvas/page', 'POST', headers, {
        page,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      return toolResult(await res.json(), !res.ok);
    }

    case 'canvas_upsert_node': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const node = CanvasNodeSchema.parse(args.node);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/canvas/node', 'POST', headers, {
        node,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      return toolResult(await res.json(), !res.ok);
    }

    case 'canvas_add_sub_artifact': {
      const id = String(args.id || '');
      const input = CanvasCreateSubArtifactRequestSchema.parse({
        nodeId: args.nodeId,
        type: args.type,
        title: args.title,
        subtitle: args.subtitle,
        data: args.data,
        x: args.x,
        y: args.y,
        width: args.width,
        height: args.height,
        pageId: args.pageId,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const result = await createCanvasSubArtifact({
        env,
        request,
        parentId: id,
        headers,
        input,
      });
      return toolResult(result.body, result.status >= 400);
    }

    case 'canvas_remove_node': {
      const id = String(args.id || '');
      const nodeId = String(args.nodeId || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(
        stub,
        `/canvas/node/${encodeURIComponent(nodeId)}`,
        'DELETE',
        headers,
      );
      return toolResult(await res.json(), !res.ok);
    }

    case 'canvas_connect_nodes': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const edge = CanvasEdgeSchema.parse(args.edge);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/canvas/edge', 'POST', headers, {
        edge,
        author: 'mcp-agent',
      });
      return toolResult(await res.json(), !res.ok);
    }

    case 'upload_asset_base64': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const authCheck = await forwardToDo(stub, '/get', 'GET', headers);
      if (!authCheck.ok) return toolResult(await authCheck.json(), true);
      const summary = (await authCheck.json()) as { canEdit?: boolean };
      if (!summary.canEdit) {
        return toolResult({ error: 'Unauthorized: writeToken required' }, true);
      }

      const b64 = String(args.base64 || '');
      const binary = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0));
      if (binary.byteLength > 5 * 1024 * 1024) {
        return toolResult({ error: 'Inline base64 upload limit is 5MB; use `afa upload` CLI for larger files' }, true);
      }
      const mimeType = String(args.mimeType || 'application/octet-stream');
      const filename = String(args.filename || 'asset.bin');
      const assetId = randomToken(10);
      const r2Key = `artifacts/${id}/${assetId}`;
      const sha256 = await sha256Hex(binary);
      const createdAt = Date.now();

      await env.MEDIA_BUCKET.put(r2Key, binary, {
        httpMetadata: { contentType: mimeType },
        customMetadata: { artifactId: id, assetId, filename },
      });

      const regRes = await forwardToDo(stub, '/assets', 'POST', headers, {
        id: assetId,
        r2Key,
        filename,
        mimeType,
        sizeBytes: binary.byteLength,
        sha256,
        createdAt,
      });
      if (!regRes.ok) {
        await env.MEDIA_BUCKET.delete(r2Key);
        return toolResult(await regRes.json(), true);
      }
      const appOrigin = resolveAppOrigin(request, env);
      return toolResult({
        assetId,
        assetUri: `afa-asset://${assetId}`,
        assetUrl: `${appOrigin}/a/${id}/assets/${assetId}`,
        sizeBytes: binary.byteLength,
      });
    }

    case 'list_comments': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const q = args.unresolvedOnly ? '?unresolved=1' : '';
      const res = await forwardToDo(stub, `/comments${q}`, 'GET', request.headers);
      return toolResult(await res.json(), !res.ok);
    }

    case 'reply_comment': {
      const id = String(args.id || '');
      const commentId = String(args.commentId || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const res = await forwardToDo(stub, '/comments', 'POST', request.headers, {
        author: typeof args.author === 'string' ? args.author : 'Agent',
        role: 'agent',
        body: String(args.body || ''),
        parentId: commentId,
      });
      if (!res.ok) return toolResult(await res.json(), true);
      const created = await res.json();
      if (args.resolveParent) {
        await forwardToDo(
          stub,
          `/comments/${encodeURIComponent(commentId)}`,
          'PATCH',
          request.headers,
          { resolved: true },
        );
      }
      return toolResult(created);
    }

    case 'list_versions': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const res = await forwardToDo(stub, '/versions', 'GET', request.headers);
      return toolResult(await res.json(), !res.ok);
    }

    case 'restore_version': {
      const id = String(args.id || '');
      const version = Number(args.version);
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(
        stub,
        `/versions/${encodeURIComponent(String(version))}/restore`,
        'POST',
        headers,
        { author: 'mcp-agent' },
      );
      return toolResult(await res.json(), !res.ok);
    }

    case 'doc_update_markdown': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = DocUpdateMarkdownRequestSchema.parse({
        markdown: args.markdown,
        mode: args.mode,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/doc/markdown', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'sheet_update_cells': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = SheetUpdateCellsRequestSchema.parse({
        sheetId: args.sheetId,
        sheetName: args.sheetName,
        cells: args.cells,
        columnWidths: args.columnWidths,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/sheet/cells', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'slides_upsert_slide': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = SlidesUpsertSlideRequestSchema.parse({
        slide: args.slide,
        index: args.index,
        theme: args.theme,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/slides', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'slides_remove_slide': {
      const id = String(args.id || '');
      const slideId = String(args.slideId || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(
        stub,
        `/slides/${encodeURIComponent(slideId)}`,
        'DELETE',
        headers,
      );
      return toolResult(await res.json(), !res.ok);
    }

    case 'app_upsert_file': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = AppUpsertFileRequestSchema.parse({
        file: args.file,
        entryFile: args.entryFile,
        activePresetId: args.activePresetId,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/app/file', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'dashboard_upsert_widget': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = DashboardUpsertWidgetRequestSchema.parse({
        widget: args.widget,
        dataset: args.dataset,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/dashboard/widget', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'review_upsert_file': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = ReviewUpsertFileRequestSchema.parse({
        file: args.file,
        step: args.step,
        status: args.status,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/review/file', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'diagram_upsert': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = DiagramPatchRequestSchema.parse({
        nodes: args.nodes,
        edges: args.edges,
        flowSteps: args.flowSteps,
        direction: args.direction,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/diagram/patch', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'media_upsert_item': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = MediaUpsertItemRequestSchema.parse({
        item: args.item,
        setActive: args.setActive,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/media/item', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'board_upsert_card': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = BoardUpsertCardRequestSchema.parse({
        card: args.card,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/board/card', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'board_move_card': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const parsed = BoardMoveCardRequestSchema.parse({
        cardId: args.cardId,
        columnId: args.columnId,
        order: args.order,
        author: 'mcp-agent',
        message: typeof args.message === 'string' ? args.message : undefined,
      });
      const headers = withWriteTokenHeaders(request.headers, args.writeToken);
      const res = await forwardToDo(stub, '/board/move', 'POST', headers, parsed);
      return toolResult(await res.json(), !res.ok);
    }

    case 'form_get_responses': {
      const id = String(args.id || '');
      const stub = getArtifactStub(env, id);
      if (!stub) return toolResult({ error: 'Invalid artifact ID' }, true);
      const res = await forwardToDo(stub, '/form/responses', 'GET', request.headers);
      return toolResult(await res.json(), !res.ok);
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

export async function handleMcpRequest(request: Request, env: Env): Promise<Response> {
  if (request.method === 'DELETE') {
    return new Response(null, { status: 204 });
  }
  if (request.method === 'GET') {
    return new Response('Method Not Allowed: use POST /mcp for Streamable HTTP MCP', {
      status: 405,
      headers: { Allow: 'POST, DELETE' },
    });
  }
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  let body: JsonRpcRequest;
  try {
    body = (await request.json()) as JsonRpcRequest;
  } catch {
    return jsonRpcErr(null, -32700, 'Parse error', 400);
  }

  if (!body || body.jsonrpc !== '2.0' || typeof body.method !== 'string') {
    return jsonRpcErr(body?.id, -32600, 'Invalid Request', 400);
  }

  switch (body.method) {
    case 'initialize':
      return jsonRpcOk(body.id, {
        protocolVersion: '2025-03-26',
        capabilities: {
          tools: {},
        },
        serverInfo: {
          name: 'artifacts-for-all',
          version: '0.1.0',
        },
      });

    case 'notifications/initialized':
      return new Response(null, { status: 202 });

    case 'ping':
      return jsonRpcOk(body.id, {});

    case 'tools/list':
      return jsonRpcOk(body.id, { tools: MCP_TOOLS });

    case 'tools/call': {
      const toolName = String(body.params?.name || '');
      const toolArgs = (body.params?.arguments as Record<string, unknown>) || {};
      try {
        const result = await callMcpTool(toolName, toolArgs, request, env);
        return jsonRpcOk(body.id, result);
      } catch (err) {
        return jsonRpcOk(
          body.id,
          toolResult(
            { error: err instanceof Error ? err.message : 'Tool execution error' },
            true,
          ),
        );
      }
    }

    default:
      return jsonRpcErr(body.id, -32601, `Method not found: ${body.method}`);
  }
}

import { Hono } from 'hono';
import { type CanvasData, type SlidesData, rewriteAssetUrls } from '@afa/shared';
import type { Env } from '../types.js';
import { getArtifactStub } from './api.js';
import { isLocalHost, resolveAppOrigin, resolveSandboxOrigin } from '../lib/origin.js';

export const sandboxRouter = new Hono<{ Bindings: Env }>();

sandboxRouter.get('/render/:id/:nodeId', async (c) => {
  const reqUrl = new URL(c.req.url);
  const sandboxOrigin = resolveSandboxOrigin(c.req.raw, c.env);
  const sandboxHost = new URL(sandboxOrigin).host;

  // Enforce strict origin separation in production: /render/* is ONLY served from SANDBOX_ORIGIN.
  if (!isLocalHost(reqUrl.hostname) && reqUrl.host !== sandboxHost) {
    return c.text('Forbidden: HTML artifacts must be rendered on sandbox origin', 403);
  }

  const id = c.req.param('id');
  const nodeId = c.req.param('nodeId');
  const stub = getArtifactStub(c.env, id);
  if (!stub) {
    return c.text('Invalid artifact ID', 400);
  }

  const res = await stub.fetch('https://do.internal/get');
  if (!res.ok) {
    return c.text('Artifact not found', 404);
  }

  const artifact = (await res.json()) as {
    type: 'canvas' | 'doc' | 'sheet' | 'slides';
    data: unknown;
  };

  let rawHtml: string | null = null;
  if (artifact.type === 'canvas') {
    const canvas = artifact.data as CanvasData;
    const node = canvas.nodes.find((n) => n.id === nodeId && n.kind === 'html');
    if (node && node.kind === 'html') {
      rawHtml = node.html;
    }
  } else if (artifact.type === 'slides') {
    const slides = artifact.data as SlidesData;
    const slide = slides.slides.find((s) => s.id === nodeId && typeof s.html === 'string');
    if (slide?.html) {
      rawHtml = slide.html;
    }
  }

  if (rawHtml === null) {
    return c.text('HTML node not found', 404);
  }

  const appOrigin = resolveAppOrigin(c.req.raw, c.env);
  const finalHtml = rewriteAssetUrls(rawHtml, appOrigin, id);

  const csp = [
    'sandbox allow-scripts allow-forms allow-popups allow-modals',
    "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'",
    'img-src * data: blob:',
    'media-src * data: blob:',
    `frame-ancestors ${appOrigin} http://localhost:* http://127.0.0.1:*`,
  ].join('; ');

  return new Response(finalHtml, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': csp,
    },
  });
});

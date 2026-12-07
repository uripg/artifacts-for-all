import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { Env } from './types.js';
import { apiRouter, getArtifactStub, serveArtifactAsset } from './routes/api.js';
import { sandboxRouter } from './routes/sandbox.js';
import { handleMcpRequest } from './mcp/server.js';
import { isLocalHost, resolveSandboxOrigin } from './lib/origin.js';

export { ArtifactDO } from './do/ArtifactDO.js';

const app = new Hono<{ Bindings: Env }>();

app.use('/api/*', cors());
app.use('/mcp', cors());

app.use('*', async (c, next) => {
  await next();
  if (!c.res || c.res.status === 101) return;
  const path = new URL(c.req.url).pathname;
  if (path.startsWith('/a/') || path.startsWith('/api/') || path.startsWith('/render/')) {
    const headers = new Headers(c.res.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    headers.set('Referrer-Policy', 'no-referrer');
    c.res = new Response(c.res.body, {
      status: c.res.status,
      statusText: c.res.statusText,
      headers,
    });
  }
});

app.get('/health', (c) => {
  return c.json({
    ok: true,
    service: 'artifacts-for-all',
    time: Date.now(),
  });
});

app.route('/', sandboxRouter);
app.route('/api/v1', apiRouter);

app.all('/mcp', (c) => handleMcpRequest(c.req.raw, c.env));

app.get('/ws/a/:id', (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub) {
    return c.json({ error: 'Invalid artifact ID' }, 400);
  }
  return stub.fetch(new Request('https://do.internal/ws', c.req.raw));
});

app.get('/a/:id/assets/:assetId', (c) => {
  return serveArtifactAsset(c.req.raw, c.env, c.req.param('id'), c.req.param('assetId'));
});

app.all('*', async (c) => {
  const reqUrl = new URL(c.req.url);
  const sandboxOrigin = resolveSandboxOrigin(c.req.raw, c.env);
  const sandboxHost = new URL(sandboxOrigin).host;

  // Never serve the main SPA on the isolated sandbox domain in production.
  if (!isLocalHost(reqUrl.hostname) && reqUrl.host === sandboxHost) {
    return c.text('Not found on sandbox host', 404);
  }

  if (c.env.ASSETS) {
    const assetRes = await c.env.ASSETS.fetch(c.req.raw);
    return new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers: new Headers(assetRes.headers),
    });
  }
  return c.text('Not found', 404);
});

export default app;

import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { CatalogUnavailableError } from './lib/catalog.js';
import type { Env } from './types.js';
import { apiRouter, getArtifactStub, renderAgentView, serveArtifactAsset } from './routes/api.js';
import { authRouter } from './routes/auth.js';
import { billingRouter } from './routes/billing.js';
import { cliRouter } from './routes/cli.js';
import { mcpRouter } from './routes/mcp.js';
import { sandboxRouter } from './routes/sandbox.js';
import { createBetterAuth } from './lib/betterAuth.js';
import { isLocalHost, resolveAppOrigin } from './lib/origin.js';
import { agentViewLinks, buildOgTags, pokkiOgMeta } from './lib/og.js';
import { NO_UPGRADE_HEADER, resolveAccess, roleAllows } from './lib/access.js';
import { ASKER_ROLE_HEADER } from './lib/commentIdentity.js';
import { isValidUuid } from '@afa/shared';
import { trackApi } from './lib/analytics.js';

export { ArtifactDO } from './do/ArtifactDO.js';

const app = new Hono<{ Bindings: Env }>();

app.onError((err, c) => {
  if (err instanceof CatalogUnavailableError) return c.json({ error: err.message, code: 'PLANS_UNAVAILABLE' }, 503);
  console.error(err);
  return c.text('Internal Server Error', 500);
});

app.use('*', async (c, next) => {
  const url = new URL(c.req.url);
  if (url.hostname === 'www.pokki.me') {
    url.hostname = 'pokki.me';
    url.protocol = 'https:';
    const status = c.req.method === 'GET' || c.req.method === 'HEAD' ? 301 : 308;
    return c.redirect(url.toString(), status);
  }
  return next();
});

// The docs live at docs.pokki.me (apps/docs); old links and machine entry points keep working.
const DOCS_ORIGIN = 'https://docs.pokki.me';
app.on(['GET', 'HEAD'], ['/docs', '/docs/*', '/llms.txt', '/llms-full.txt'], (c) => {
  const path = new URL(c.req.url).pathname;
  const rest = path.startsWith('/docs') ? path.slice('/docs'.length).replace(/README\.md$/, 'index.md') : path;
  return c.redirect(DOCS_ORIGIN + (rest || '/'), 301);
});

app.use('/api/v1/*', cors());
app.use('/api/auth/*', async (c, next) => {
  const mw = cors({
    origin: (origin) => origin || resolveAppOrigin(c.req.raw, c.env),
    allowHeaders: ['Content-Type', 'Authorization'],
    allowMethods: ['POST', 'GET', 'OPTIONS'],
    exposeHeaders: ['Content-Length'],
    maxAge: 600,
    credentials: true,
  });
  return mw(c, next);
});

app.use('*', async (c, next) => {
  await next();
  if (!c.res || c.res.status === 101) return;
  const path = new URL(c.req.url).pathname;
  if (
    path.startsWith('/p/') ||
    path.startsWith('/a/') ||
    path.startsWith('/api/') ||
    path.startsWith('/render/')
  ) {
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
    service: 'pokki',
    time: Date.now(),
  });
});

// Product events (apps/docs/tracking-plan.md); apiRouter registers the same middleware for /api/v1/*.
app.use('/api/auth/*', trackApi);
app.use('/api/v1/auth/*', trackApi);
app.use('/api/v1/billing/*', trackApi);

app.on(['POST', 'GET'], '/api/auth/*', (c) => {
  const auth = createBetterAuth(c.env, c.req.raw);
  return auth.handler(c.req.raw);
});

app.route('/', cliRouter);
app.route('/', mcpRouter);
app.route('/', sandboxRouter);
app.route('/api/v1/auth', authRouter);
app.route('/api/v1/billing', billingRouter);
app.route('/api/v1', apiRouter);

const handleWs = async (id: string, request: Request, env: Env) => {
  const stub = getArtifactStub(env, id);
  if (!stub) {
    return new Response(JSON.stringify({ error: 'Invalid Pokki ID' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  const access = await resolveAccess(env, request, id);
  if (access.gated && !roleAllows(access.role, 'viewer')) {
    return new Response(JSON.stringify({ error: 'This Pokki requires sign-in', code: 'SIGN_IN_REQUIRED' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  // Owners and editor grants join as editors without needing the edit link.
  const headers = new Headers(request.headers);
  headers.delete('X-Edit-Secret');
  headers.delete(NO_UPGRADE_HEADER);
  headers.delete(ASKER_ROLE_HEADER);
  if (access.editSecret) headers.set('X-Edit-Secret', access.editSecret);
  if (access.role === 'owner' || access.role === 'editor') headers.set(ASKER_ROLE_HEADER, access.role);
  // On gated pokkis only the gate decides who edits; links and tokens can't promote a socket.
  if (access.gated) {
    headers.delete('X-Write-Token');
    headers.delete('Authorization');
    if (!access.editSecret) headers.set(NO_UPGRADE_HEADER, '1');
  }
  return stub.fetch(new Request('https://do.internal/ws', { method: request.method, headers }));
};

app.get('/ws/p/:id', (c) => handleWs(c.req.param('id'), c.req.raw, c.env));
app.get('/ws/a/:id', (c) => handleWs(c.req.param('id'), c.req.raw, c.env));

// Agent view: /p/<id>.md, or the pokki link itself with Accept: text/markdown.
for (const prefix of ['/p', '/a']) {
  app.use(`${prefix}/:id`, async (c, next) => {
    const raw = c.req.param('id');
    if (c.req.method !== 'GET') return next();
    if (raw.endsWith('.md')) return renderAgentView(c.env, c.req.raw, raw.slice(0, -3));
    if (c.req.header('Accept')?.includes('text/markdown')) return renderAgentView(c.env, c.req.raw, raw);
    return next();
  });
}

// A design system's tokens as CSS, for pages that wear it: latest, or ?v=<version> when pinned.
app.get('/ds/:id/tokens.css', async (c) => {
  const id = c.req.param('id');
  const stub = getArtifactStub(c.env, id);
  if (!stub || !c.env.DB) return c.text('/* not found */', 404);
  const row = await c.env.DB.prepare('SELECT type, require_sign_in FROM pokkis WHERE id = ? AND deleted_at IS NULL')
    .bind(id)
    .first<{ type: string; require_sign_in: number }>();
  // shortcut: sign-in-only design systems are not served (stylesheets carry no session); serve them with a render token if needed.
  if (!row || row.type !== 'design-system' || Number(row.require_sign_in) === 1) return c.text('/* not found */', 404);
  const v = c.req.query('v');
  const res = await stub.fetch(`https://do.internal/tokens-css${v && /^\d+$/.test(v) ? `?v=${v}` : ''}`);
  if (!res.ok) return c.text('/* not found */', 404);
  return new Response(await res.text(), {
    headers: {
      'Content-Type': 'text/css; charset=utf-8',
      'Access-Control-Allow-Origin': '*',
      // A pinned version never changes; the latest one may change any minute.
      'Cache-Control': v ? 'public, max-age=86400, immutable' : 'public, max-age=30',
      'X-Content-Type-Options': 'nosniff',
    },
  });
});

app.get('/p/:id/assets/:assetId', (c) => {
  return serveArtifactAsset(c.req.raw, c.env, c.req.param('id'), c.req.param('assetId'));
});
app.get('/a/:id/assets/:assetId', (c) => {
  return serveArtifactAsset(c.req.raw, c.env, c.req.param('id'), c.req.param('assetId'));
});

// Any pokki installs as its own app (T-042): one manifest per pokki, scoped to its page.
for (const prefix of ['/p', '/a']) {
  app.get(`${prefix}/:id/manifest.webmanifest`, async (c) => {
    const id = c.req.param('id');
    if (!isValidUuid(id) || !c.env.DB) return c.text('Not found', 404);
    const row = await c.env.DB.prepare('SELECT title, require_sign_in FROM pokkis WHERE id = ? AND deleted_at IS NULL')
      .bind(id)
      .first<{ title: string; require_sign_in: number }>();
    if (!row) return c.text('Not found', 404);
    // A sign-in-only pokki's title stays private, as in link previews.
    const name = Number(row.require_sign_in) === 1 ? 'Pokki' : row.title.slice(0, 60);
    const page = `${prefix}/${id}`;
    return c.body(
      JSON.stringify({
        id: page,
        name,
        short_name: name.slice(0, 24),
        start_url: page,
        scope: page,
        display: 'standalone',
        background_color: '#08090a',
        theme_color: '#08090a',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        ],
      }),
      200,
      { 'Content-Type': 'application/manifest+json', 'Cache-Control': 'no-cache' },
    );
  });
}

app.all('*', async (c) => {
  const reqUrl = new URL(c.req.url);

  // Never serve the main SPA on sandbox domains in production.
  if (
    !isLocalHost(reqUrl.hostname) &&
    (reqUrl.hostname === 'sandbox.pokki.me' ||
      reqUrl.hostname === 'artifacts-sandbox.kedalen.dev')
  ) {
    return c.text('Not found on sandbox host', 404);
  }

  if (c.env.ASSETS) {
    // Link previews: title and type of the pokki for /p/:id and /a/:id, a generic card elsewhere.
    // The lookup starts now, beside the asset fetch, instead of after it.
    const match = reqUrl.pathname.match(/^\/(?:p|a)\/([^/]+)\/?$/);
    const rowLookup =
      match && isValidUuid(match[1]) && c.env.DB
        ? c.env.DB.prepare('SELECT title, type, require_sign_in, listed, description FROM pokkis WHERE id = ? AND deleted_at IS NULL')
            .bind(match[1])
            .first<{ title: string; type: string; require_sign_in: number; listed: string | null; description: string | null }>()
            .catch(() => null)
        : null;
    const assetRes = await c.env.ASSETS.fetch(c.req.raw);
    const res = new Response(assetRes.body, {
      status: assetRes.status,
      statusText: assetRes.statusText,
      headers: new Headers(assetRes.headers),
    });
    if (!res.headers.get('Content-Type')?.includes('text/html')) return res;
    // A build file that is gone (a page from the previous deploy asking for it) must fail as a 404, not load the SPA as JS.
    if (reqUrl.pathname.startsWith('/assets/')) {
      return new Response('Not found', { status: 404, headers: { 'Cache-Control': 'no-store' } });
    }

    const found = await rowLookup;
    // Never leak the title of a sign-in-only pokki into a link preview.
    const row = found && Number(found.require_sign_in) !== 1 ? found : null;
    const tags = buildOgTags(
      pokkiOgMeta(row, `${reqUrl.origin}${reqUrl.pathname}`, c.env.BROWSER && match ? `${reqUrl.origin}/api/v1/artifacts/${match[1]}/thumb` : undefined),
    );
    const agent = match && isValidUuid(match[1]) ? agentViewLinks(match[1]) : null;
    const manifest = agent
      ? `<link rel="manifest" href="${reqUrl.pathname.replace(/\/$/, '')}/manifest.webmanifest"><meta name="theme-color" content="#08090a">`
      : '';
    return new HTMLRewriter()
      .on('head', {
        element(el) {
          el.append(tags + (agent?.head ?? '') + manifest, { html: true });
        },
      })
      .on('body', {
        element(el) {
          if (agent) el.prepend(agent.body, { html: true });
        },
      })
      .transform(res);
  }
  return c.text('Not found', 404);
});

export default app;

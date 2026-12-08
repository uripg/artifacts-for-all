import { requireMcpAuth } from '@better-auth/mcp';
import { oauthProviderAuthServerMetadata, oauthProviderOpenIdConfigMetadata } from '@better-auth/oauth-provider';
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { createBetterAuth, mcpResource } from '../lib/betterAuth.js';
import { resolveAppOrigin } from '../lib/origin.js';
import type { Env } from '../types.js';

// The MCP connector: OAuth discovery at the site root, and the MCP endpoint itself (T-056).
export const mcpRouter = new Hono<{ Bindings: Env }>();

// MCP clients (Inspector, browser-based hosts) call these cross-origin with a bearer token, never cookies.
const open = cors({ origin: '*', allowHeaders: ['Authorization', 'Content-Type', 'Mcp-Protocol-Version', 'Mcp-Session-Id'], exposeHeaders: ['WWW-Authenticate', 'Mcp-Session-Id'], allowMethods: ['GET', 'POST', 'OPTIONS'] });
mcpRouter.use('/.well-known/*', open);
mcpRouter.use('/mcp', open);

const auth = (c: { env: Env; req: { raw: Request } }) => createBetterAuth(c.env, c.req.raw);
// The mcp() plugin adds getOAuthServerConfig at runtime; its types are hidden in betterAuth.ts.
const withOAuth = (a: ReturnType<typeof auth>) => a as typeof a & { api: { getOAuthServerConfig: (...args: never[]) => unknown; getOpenIdConfig: (...args: never[]) => unknown } };

mcpRouter.get('/.well-known/oauth-authorization-server', (c) => oauthProviderAuthServerMetadata(withOAuth(auth(c)))(c.req.raw));
mcpRouter.get('/.well-known/oauth-authorization-server/*', (c) => oauthProviderAuthServerMetadata(withOAuth(auth(c)))(c.req.raw));
mcpRouter.get('/.well-known/openid-configuration', (c) => oauthProviderOpenIdConfigMetadata(withOAuth(auth(c)))(c.req.raw));
// The mcp() plugin answers RFC 9728 protected-resource metadata itself, at the root and under /mcp.
mcpRouter.get('/.well-known/oauth-protected-resource', (c) => auth(c).handler(c.req.raw));
mcpRouter.get('/.well-known/oauth-protected-resource/*', (c) => auth(c).handler(c.req.raw));

type Caller = { id: string; name: string; email: string; scopes: string[] };

function pokkiServer(caller: Caller): McpServer {
  const server = new McpServer({ name: 'pokki', version: '1.0.0' }, { capabilities: { tools: {} } });
  server.registerTool(
    'whoami',
    { description: 'Who this connection acts as on pokki.me, and what it may do (pokki:read, pokki:write).' },
    async () => ({ content: [{ type: 'text', text: `${caller.name} <${caller.email}> · scopes: ${caller.scopes.join(' ') || 'none'}` }] }),
  );
  return server;
}

mcpRouter.post('/mcp', async (c) => {
  const env = c.env;
  const handler = requireMcpAuth(
    auth(c),
    async (request: Request, claims: { sub?: string; scope?: unknown; client_id?: unknown; azp?: unknown }) => {
      const userId = String(claims.sub ?? '');
      const clientId = String(claims.client_id ?? claims.azp ?? '');
      // Access tokens are JWTs checked offline, so a revoked connection is caught here: no consent row,
      // no access. The same write records when the connection was last used.
      const consent = await env.DB.prepare('UPDATE oauth_consent SET updated_at = ? WHERE client_id = ? AND user_id = ?')
        .bind(Date.now(), clientId, userId)
        .run();
      const user = consent.meta.changes
        ? await env.DB.prepare('SELECT id, name, email FROM user WHERE id = ?').bind(userId).first<{ id: string; name: string; email: string }>()
        : null;
      if (!user) {
        return Response.json(
          { jsonrpc: '2.0', error: { code: -32001, message: 'This connection was revoked; connect again' }, id: null },
          { status: 401, headers: { 'WWW-Authenticate': `Bearer error="invalid_token", resource_metadata="${resolveAppOrigin(c.req.raw, env)}/.well-known/oauth-protected-resource/mcp"` } },
        );
      }
      const scopes = String(claims.scope ?? '').split(' ').filter(Boolean);
      return createMcpHandler(() => pokkiServer({ ...user, scopes })).fetch(request);
    },
    { resource: mcpResource(resolveAppOrigin(c.req.raw, env)) },
  );
  return handler(c.req.raw);
});

// Streamable HTTP over POST only: no server-initiated streams or sessions.
mcpRouter.on(['GET', 'DELETE'], '/mcp', (c) => c.json({ error: 'Use POST' }, 405, { Allow: 'POST' }));

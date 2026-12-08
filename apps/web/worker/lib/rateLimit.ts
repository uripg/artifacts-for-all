import type { Context, MiddlewareHandler } from 'hono';
import type { Env } from '../types.js';

// Must match "period" of the ratelimits bindings in wrangler.jsonc.
export const RATE_LIMIT_PERIOD_SEC = 60;

export function tooManyRequests(): Response {
  return new Response(
    JSON.stringify({
      error: `Too many requests. Try again in ${RATE_LIMIT_PERIOD_SEC}s.`,
      code: 'RATE_LIMITED',
    }),
    {
      status: 429,
      headers: { 'Content-Type': 'application/json', 'Retry-After': String(RATE_LIMIT_PERIOD_SEC) },
    },
  );
}

type Ctx = Context<{ Bindings: Env }>;

// Keyed by caller IP plus the pokki id (when the route has one). A missing binding (unit tests,
// older local setups) means no limit.
export function rateLimit(
  binding: 'PUBLIC_WRITE_LIMITER' | 'DEVICE_LIMITER' | 'KV_LIMITER' | 'GUEST_LIMITER',
  scope: string,
  skip?: (c: Ctx) => Promise<boolean>,
): MiddlewareHandler<{ Bindings: Env }> {
  return async (c, next) => {
    const limiter = c.env[binding];
    if (!limiter || (skip && (await skip(c)))) return next();
    const ip = c.req.header('CF-Connecting-IP') || 'unknown';
    const { success } = await limiter.limit({ key: `${scope}:${ip}:${c.req.param('id') ?? ''}` });
    return success ? next() : tooManyRequests();
  };
}

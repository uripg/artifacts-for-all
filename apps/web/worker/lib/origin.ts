import type { Env } from '../types.js';

export function isLocalHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

export function resolveAppOrigin(request: Request, env: Env): string {
  const reqUrl = new URL(request.url);
  if (isLocalHost(reqUrl.hostname)) {
    return reqUrl.origin;
  }
  return (env.APP_ORIGIN || reqUrl.origin).replace(/\/+$/, '');
}

export function resolveSandboxOrigin(request: Request, env: Env): string {
  const reqUrl = new URL(request.url);
  if (isLocalHost(reqUrl.hostname)) {
    return reqUrl.origin;
  }
  return (env.SANDBOX_ORIGIN || env.APP_ORIGIN || reqUrl.origin).replace(/\/+$/, '');
}

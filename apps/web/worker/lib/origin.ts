import type { Env } from '../types.js';

export function isLocalHost(hostname: string): boolean {
  return hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]';
}

export function resolveAppOrigin(request: Request, env: Env): string {
  const reqUrl = new URL(request.url);
  if (isLocalHost(reqUrl.hostname)) {
    return reqUrl.origin;
  }
  if (reqUrl.hostname === 'pokki.me' || reqUrl.hostname === 'sandbox.pokki.me') {
    return 'https://pokki.me';
  }
  if (
    reqUrl.hostname === 'artifacts.kedalen.dev' ||
    reqUrl.hostname === 'artifacts-sandbox.kedalen.dev'
  ) {
    return 'https://artifacts.kedalen.dev';
  }
  return (env.APP_ORIGIN || reqUrl.origin).replace(/\/+$/, '');
}

export function resolveSandboxOrigin(request: Request, env: Env): string {
  const reqUrl = new URL(request.url);
  if (isLocalHost(reqUrl.hostname)) {
    return reqUrl.origin;
  }
  if (reqUrl.hostname.endsWith('pokki.me')) {
    return 'https://sandbox.pokki.me';
  }
  if (reqUrl.hostname.endsWith('kedalen.dev')) {
    return 'https://artifacts-sandbox.kedalen.dev';
  }
  return (env.SANDBOX_ORIGIN || env.APP_ORIGIN || reqUrl.origin).replace(/\/+$/, '');
}

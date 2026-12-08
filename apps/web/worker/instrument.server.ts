import { consoleLoggingIntegration, defineCloudflareOptions } from '@sentry/cloudflare';
import type { Env } from './types.js';

// Sentry for the Worker and ArtifactDO; the Vite plugin wraps both with these options.
// Pokki content, cookies, headers (edit secrets, write tokens), bodies and query strings never leave.
export default defineCloudflareOptions((env: Env) => {
  const environment = env.SENTRY_ENVIRONMENT || 'production';
  return {
    dsn: env.SENTRY_DSN,
    environment,
    release: env.CF_VERSION_METADATA?.id,
    tracesSampleRate: environment === 'production' ? 0.1 : 1.0,
    // Logs are on by default; this also forwards the worker's console.warn/error calls.
    integrations: [consoleLoggingIntegration({ levels: ['warn', 'error'] })],
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
      databaseQueryData: false,
    },
  };
});

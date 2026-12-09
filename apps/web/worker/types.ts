export interface Env {
  ARTIFACT_DO: DurableObjectNamespace;
  MEDIA_BUCKET: R2Bucket;
  // pokki-cli: CLI binaries for /install.sh (keys: latest, v<version>/<file>).
  CLI_BUCKET?: R2Bucket;
  DB: D1Database;
  // Cloudflare's browser, for real screenshots of publicly listed pokkis; unset: the drawn preview stands in.
  BROWSER?: { quickAction(action: 'screenshot', options: Record<string, unknown>): Promise<Response> };
  ASSETS: Fetcher;
  PUBLIC_WRITE_LIMITER?: RateLimit;
  KV_LIMITER?: RateLimit;
  DEVICE_LIMITER?: RateLimit;
  GUEST_LIMITER?: RateLimit;
  APP_ORIGIN: string;
  SANDBOX_ORIGIN: string;
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GITHUB_CLIENT_ID?: string;
  GITHUB_CLIENT_SECRET?: string;
  CLOUDFLARE_CLIENT_ID?: string;
  CLOUDFLARE_CLIENT_SECRET?: string;
  POLAR_ACCESS_TOKEN?: string;
  POLAR_WEBHOOK_SECRET?: string;
  POLAR_SERVER?: 'production' | 'sandbox';
  // Workers AI for pokki.use('ai') (T-044); unset: AI calls answer 503.
  AI?: Ai;
  AI_MODEL?: string;
  // Enables one-off maintenance routes (/api/v1/internal/*); unset in normal operation.
  ADMIN_TOKEN?: string;
  // Observability (apps/docs/tracking-plan.md). Public keys, set as vars; empty in .dev.vars turns PostHog off locally.
  POSTHOG_KEY?: string;
  SENTRY_DSN?: string;
  SENTRY_ENVIRONMENT?: string;
  CF_VERSION_METADATA?: WorkerVersionMetadata;
}

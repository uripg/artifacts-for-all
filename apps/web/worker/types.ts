export interface Env {
  ARTIFACT_DO: DurableObjectNamespace;
  MEDIA_BUCKET: R2Bucket;
  DB: D1Database;
  ASSETS: Fetcher;
  PUBLIC_WRITE_LIMITER?: RateLimit;
  DEVICE_LIMITER?: RateLimit;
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
  POLAR_MAKER_MONTHLY_PRODUCT_ID?: string;
  POLAR_MAKER_YEARLY_PRODUCT_ID?: string;
  POLAR_PRO_MONTHLY_PRODUCT_ID?: string;
  POLAR_PRO_YEARLY_PRODUCT_ID?: string;
  POLAR_SERVER?: 'production' | 'sandbox';
  // Enables one-off maintenance routes (/api/v1/internal/*); unset in normal operation.
  ADMIN_TOKEN?: string;
}

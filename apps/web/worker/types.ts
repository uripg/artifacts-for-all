export interface Env {
  ARTIFACT_DO: DurableObjectNamespace;
  MEDIA_BUCKET: R2Bucket;
  ASSETS: Fetcher;
  APP_ORIGIN: string;
  SANDBOX_ORIGIN: string;
  FACTORY_API_KEY?: string;
}

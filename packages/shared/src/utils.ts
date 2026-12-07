const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;
const ASSET_URI_RE = /afa-asset:\/\/([a-zA-Z0-9_-]+)/g;
const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string): boolean {
  return UUID_V4_RE.test(id);
}

export function isSafeIdentifier(value: string): boolean {
  return SAFE_ID_RE.test(value);
}

/**
 * Rewrites `afa-asset://<assetId>` references in HTML artifacts to authenticated
 * factory asset URLs while rejecting unsafe/path-traversal asset identifiers.
 */
export function rewriteAssetUrls(
  html: string,
  appOrigin: string,
  artifactId: string,
): string {
  if (!isValidUuid(artifactId)) {
    throw new Error('Invalid artifactId');
  }
  const cleanOrigin = appOrigin.replace(/\/+$/, '');
  return html.replace(/afa-asset:\/\/([^\s"'`<>)]+)/g, (_match, rawId: string) => {
    if (!SAFE_ID_RE.test(rawId)) {
      return 'about:blank';
    }
    return `${cleanOrigin}/a/${artifactId}/assets/${rawId}`;
  });
}

export function extractAssetIds(html: string): string[] {
  const ids = new Set<string>();
  let match: RegExpExecArray | null;
  ASSET_URI_RE.lastIndex = 0;
  while ((match = ASSET_URI_RE.exec(html)) !== null) {
    ids.add(match[1]);
  }
  return Array.from(ids);
}

export function buildArtifactUrls(
  appOrigin: string,
  id: string,
  editSecret?: string,
): { url: string; editUrl?: string } {
  const cleanOrigin = appOrigin.replace(/\/+$/, '');
  const url = `${cleanOrigin}/a/${id}`;
  return editSecret ? { url, editUrl: `${url}#edit=${editSecret}` } : { url };
}

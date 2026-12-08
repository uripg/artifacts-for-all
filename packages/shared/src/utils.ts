const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;
const ASSET_URI_RE = /(?:pokki-asset|afa-asset):\/\/([a-zA-Z0-9_-]+)/g;
const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string): boolean {
  return UUID_V4_RE.test(id);
}

export function isSafeIdentifier(value: string): boolean {
  return SAFE_ID_RE.test(value);
}

/**
 * Rewrites `pokki-asset://<assetId>` and legacy `afa-asset://<assetId>` references
 * in HTML frames to authenticated Pokki asset URLs while rejecting path-traversal attempts.
 */
export function rewriteAssetUrls(
  html: string,
  appOrigin: string,
  artifactId: string,
  query = '',
): string {
  if (!isValidUuid(artifactId)) {
    throw new Error('Invalid artifactId');
  }
  const cleanOrigin = appOrigin.replace(/\/+$/, '');
  return html.replace(/(?:pokki-asset|afa-asset):\/\/([^\s"'`<>)]+)/g, (_match, rawId: string) => {
    if (!SAFE_ID_RE.test(rawId)) {
      return 'about:blank';
    }
    return `${cleanOrigin}/p/${artifactId}/assets/${rawId}${query}`;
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
  const url = `${cleanOrigin}/p/${id}`;
  return editSecret ? { url, editUrl: `${url}#edit=${editSecret}` } : { url };
}

// Exact-string find/replace for `pokki patch`: refuses 0 matches, and more than 1 unless `all`.
export function applyTextPatch(
  text: string,
  find: string,
  replace: string,
  all = false,
): { ok: true; text: string; count: number } | { ok: false; count: number; error: string } {
  if (!find) return { ok: false, count: 0, error: 'find must not be empty' };
  const count = text.split(find).length - 1;
  if (count === 0) return { ok: false, count, error: 'find text not found' };
  if (count > 1 && !all) {
    return { ok: false, count, error: `find text matches ${count} times; pass --all or a longer --find` };
  }
  return { ok: true, text: text.split(find).join(replace), count };
}

export function a1ToRowCol(a1: string): { row: number; col: number } | null {
  const match = /^\s*\$?([A-Za-z]+)\$?(\d+)\s*$/.exec(a1);
  if (!match) return null;
  const colLetters = match[1].toUpperCase();
  const rowNum = Number(match[2]);
  if (!Number.isInteger(rowNum) || rowNum < 1) return null;
  let col = 0;
  for (let i = 0; i < colLetters.length; i++) {
    col = col * 26 + (colLetters.charCodeAt(i) - 64);
  }
  return { row: rowNum - 1, col: col - 1 };
}

export function rowColToA1(row: number, col: number): string {
  if (row < 0 || col < 0) {
    throw new Error(`Invalid row/col: ${row}, ${col}`);
  }
  let c = col + 1;
  let letters = '';
  while (c > 0) {
    const rem = (c - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    c = Math.floor((c - 1) / 26);
  }
  return `${letters}${row + 1}`;
}

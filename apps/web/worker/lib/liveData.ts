import { validateWebhookUrl } from './webhooks.js';

// Live dashboard data (T-043): fetch rows server-side with an encrypted, per-pokki secret.

const MAX_BYTES = 1_000_000;
const MAX_ROWS = 5000;
const TIMEOUT_MS = 8000;
export const LIVE_HEADER_RE = /^[A-Za-z0-9-]{1,64}$/;

export type LiveSecret = { header: string; value: string; origin?: string; url?: string };
type Cell = string | number | boolean | null;

const b64 = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes));
const unb64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));

async function aesKey(material: string): Promise<CryptoKey> {
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`pokki-live-secret:${material}`));
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

/** AES-GCM with a key derived from the server secret; the stored form is base64(iv || ciphertext). */
export async function sealSecret(material: string, secret: LiveSecret): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(material), new TextEncoder().encode(JSON.stringify(secret))),
  );
  const out = new Uint8Array(iv.length + ct.length);
  out.set(iv);
  out.set(ct, iv.length);
  return b64(out);
}

export async function openSecret(material: string, sealed: string): Promise<LiveSecret> {
  const bytes = unb64(sealed);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, await aesKey(material), bytes.slice(12));
  return JSON.parse(new TextDecoder().decode(pt)) as LiveSecret;
}

export class LiveDataError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

const cell = (v: unknown): Cell =>
  v === null || typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean' ? v : JSON.stringify(v ?? null);

/** Fetch a JSON array of objects (or {rows: [...]}) from a public https URL, refusing private hosts and redirects. */
export async function fetchLiveRows(rawUrl: string, secret: LiveSecret | null): Promise<{ columns: string[]; rows: Record<string, Cell>[] }> {
  const url = validateWebhookUrl(rawUrl);
  if (!url) throw new LiveDataError('Live data URL must be a public https:// URL', 400);
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: 'application/json', ...(secret ? { [secret.header]: secret.value } : {}) },
      // A redirect could point at a private address the URL check never saw.
      redirect: 'manual',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new LiveDataError('Live data source did not answer in time', 504);
  }
  if (res.status >= 300 && res.status < 400) throw new LiveDataError('Live data source redirected; redirects are refused', 502);
  if (!res.ok) throw new LiveDataError(`Live data source answered ${res.status}`, 502);
  const reader = res.body?.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new LiveDataError('Live data is larger than 1 MB', 502);
    }
    chunks.push(value);
  }
  let json: unknown;
  try {
    const all = new Uint8Array(size);
    let at = 0;
    for (const c of chunks) {
      all.set(c, at);
      at += c.byteLength;
    }
    json = JSON.parse(new TextDecoder().decode(all));
  } catch {
    throw new LiveDataError('Live data is not JSON', 502);
  }
  const list = Array.isArray(json) ? json : Array.isArray((json as { rows?: unknown })?.rows) ? (json as { rows: unknown[] }).rows : null;
  if (!list) throw new LiveDataError('Live data must be a JSON array of objects, or {"rows": [...]}', 502);
  const columns: string[] = [];
  const rows = list
    .slice(0, MAX_ROWS)
    .filter((r): r is Record<string, unknown> => !!r && typeof r === 'object' && !Array.isArray(r))
    .map((r) => {
      const row: Record<string, Cell> = {};
      for (const [k, v] of Object.entries(r)) {
        if (!columns.includes(k)) columns.push(k);
        row[k] = cell(v);
      }
      return row;
    });
  return { columns, rows };
}

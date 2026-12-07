export function randomToken(bytes = 24, prefix = ''): string {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  let hex = '';
  for (let i = 0; i < buf.length; i++) {
    hex += buf[i].toString(16).padStart(2, '0');
  }
  return prefix ? `${prefix}${hex}` : hex;
}

export function randomHumanCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const buf = new Uint8Array(8);
  crypto.getRandomValues(buf);
  let raw = '';
  for (let i = 0; i < 8; i++) {
    raw += alphabet[buf[i]! % alphabet.length];
  }
  return `${raw.slice(0, 4)}-${raw.slice(4)}`;
}

export async function sha256Hex(input: string | ArrayBuffer | Uint8Array): Promise<string> {
  const data =
    typeof input === 'string'
      ? new TextEncoder().encode(input)
      : input instanceof Uint8Array
        ? input
        : new Uint8Array(input);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const view = new Uint8Array(digest);
  let hex = '';
  for (let i = 0; i < view.length; i++) {
    hex += view[i].toString(16).padStart(2, '0');
  }
  return hex;
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function extractBearerOrHeader(
  headers: Headers,
  headerName: string,
  allowBearer = true,
): string | null {
  const direct = headers.get(headerName);
  if (direct && direct.trim()) return direct.trim();
  if (allowBearer) {
    const auth = headers.get('Authorization');
    if (auth && auth.toLowerCase().startsWith('bearer ')) {
      const token = auth.slice(7).trim();
      if (token) return token;
    }
  }
  return null;
}

export async function hmacSha256Base64(secretBytes: Uint8Array, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(message));
  const bytes = new Uint8Array(sig);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  return btoa(binary);
}

function decodeBase64Bytes(b64: string): Uint8Array | null {
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export async function verifyStandardWebhookSignature(params: {
  payload: string;
  webhookId: string | null;
  webhookTimestamp: string | null;
  webhookSignature: string | null;
  secret: string;
  nowSec?: number;
}): Promise<boolean> {
  const { payload, webhookId, webhookTimestamp, webhookSignature, secret } = params;
  if (!webhookId || !webhookTimestamp || !webhookSignature || !secret) {
    return false;
  }
  const ts = Number(webhookTimestamp);
  const nowSec = params.nowSec ?? Math.floor(Date.now() / 1000);
  if (!Number.isFinite(ts) || Math.abs(nowSec - ts) > 300) {
    return false;
  }

  const signedContent = `${webhookId}.${webhookTimestamp}.${payload}`;
  const candidateSecrets: Uint8Array[] = [];
  if (secret.startsWith('whsec_')) {
    const decoded = decodeBase64Bytes(secret.slice(6));
    if (decoded) candidateSecrets.push(decoded);
  }
  candidateSecrets.push(new TextEncoder().encode(secret));

  const signatures = webhookSignature
    .split(/\s+/)
    .map((part) => part.trim())
    .filter((part) => part.startsWith('v1,'))
    .map((part) => part.slice(3));

  if (signatures.length === 0) return false;

  for (const keyBytes of candidateSecrets) {
    const expected = await hmacSha256Base64(keyBytes, signedContent);
    for (const sig of signatures) {
      if (timingSafeEqualHex(expected, sig)) {
        return true;
      }
    }
  }
  return false;
}

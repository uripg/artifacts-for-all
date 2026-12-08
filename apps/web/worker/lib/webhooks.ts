import { hmacSha256Base64 } from './crypto.js';

// Outbound webhooks: https only, no localhost or bare IP hosts.
export function validateWebhookUrl(raw: unknown): string | null {
  if (typeof raw !== 'string' || raw.length > 2048) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== 'https:' || url.username || url.password) return null;
  let host: string;
  try {
    // "localhost." and "localhost%2e" name the same host as "localhost".
    host = decodeURIComponent(url.hostname).toLowerCase().replace(/\.+$/, '');
  } catch {
    return null;
  }
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.internal')) return null;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.startsWith('[')) return null;
  // Names that spell an IP (127.0.0.1.nip.io, 10.0.0.1.sslip.io) resolve to it.
  if (/(^|\.)\d{1,3}(\.\d{1,3}){3}\./.test(`${host}.`) || /(^|[.-])\d{1,3}(-\d{1,3}){3}\./.test(host)) return null;
  return url.toString();
}

// Header value: t=<unix seconds>,v1=<base64 HMAC-SHA256 of "<t>.<body>">
export async function signWebhook(secret: string, body: string, nowSec: number): Promise<string> {
  const sig = await hmacSha256Base64(new TextEncoder().encode(secret), `${nowSec}.${body}`);
  return `t=${nowSec},v1=${sig}`;
}

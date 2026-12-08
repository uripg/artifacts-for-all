import { describe, expect, it } from 'vitest';
import { inferTierFromProductId, normalizePlanTier } from '../lib/betterAuth.js';
import {
  hmacSha256Base64,
  randomHumanCode,
  randomToken,
  sha256Hex,
  timingSafeEqualHex,
  verifyStandardWebhookSignature,
} from '../lib/crypto.js';
import { resolveAppOrigin, resolveSandboxOrigin } from '../lib/origin.js';
import { signWebhook, validateWebhookUrl } from '../lib/webhooks.js';
import { normalizeEmail, requiredLevel, roleAllows, signRenderToken, verifyRenderToken } from '../lib/access.js';
import { buildOgTags, escapeAttr, pokkiOgMeta } from '../lib/og.js';
import { KV_MAX_VALUE_BYTES, serializeKvValue, validateKvKey } from '../lib/runtime.js';
import {
  decodeVerifiedUser,
  encodeVerifiedUser,
  isPokkiOwner,
  resolveCommentIdentity,
} from '../lib/commentIdentity.js';
import type { Env } from '../types.js';

function createMockEnv(): Env {
  return {
    ARTIFACT_DO: {} as DurableObjectNamespace,
    MEDIA_BUCKET: {} as R2Bucket,
    DB: {} as D1Database,
    ASSETS: { fetch: async () => new Response('ok') } as unknown as Fetcher,
    APP_ORIGIN: 'https://pokki.me',
    SANDBOX_ORIGIN: 'https://sandbox.pokki.me',
  };
}

describe('worker crypto, origin routing, & Polar webhook verification', () => {
  it('generates pk_ tokens, human device codes, and constant-time hash comparisons', async () => {
    const token = randomToken(16, 'pk_');
    expect(token.startsWith('pk_')).toBe(true);
    expect(token.length).toBe(35);

    const code = randomHumanCode();
    expect(code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);

    const h1 = await sha256Hex(token);
    const h2 = await sha256Hex(token);
    const h3 = await sha256Hex('different');
    expect(timingSafeEqualHex(h1, h2)).toBe(true);
    expect(timingSafeEqualHex(h1, h3)).toBe(false);
  });

  it('verifies Polar Standard Webhooks HMAC-SHA256 signatures and rejects tampering/replay', async () => {
    const secret = 'whsec_' + btoa('super-secret-signing-key-32bytes');
    const webhookId = 'msg_12345';
    const nowSec = 1796680000;
    const payload = JSON.stringify({ type: 'subscription.active', data: { id: 'sub_1' } });
    const signed = `${webhookId}.${nowSec}.${payload}`;
    const rawKey = Uint8Array.from(atob(secret.slice(6)), (c) => c.charCodeAt(0));
    const sigB64 = await hmacSha256Base64(rawKey, signed);

    expect(
      await verifyStandardWebhookSignature({
        payload,
        webhookId,
        webhookTimestamp: String(nowSec),
        webhookSignature: `v1,${sigB64}`,
        secret,
        nowSec,
      }),
    ).toBe(true);

    expect(
      await verifyStandardWebhookSignature({
        payload: '{"tampered":true}',
        webhookId,
        webhookTimestamp: String(nowSec),
        webhookSignature: `v1,${sigB64}`,
        secret,
        nowSec,
      }),
    ).toBe(false);

    expect(
      await verifyStandardWebhookSignature({
        payload,
        webhookId,
        webhookTimestamp: String(nowSec - 600),
        webhookSignature: `v1,${sigB64}`,
        secret,
        nowSec,
      }),
    ).toBe(false);
  });

  it('resolves multi-domain origins cleanly for pokki.me, legacy host, and localhost', () => {
    const env = createMockEnv();
    expect(resolveAppOrigin(new Request('https://pokki.me/p/123'), env)).toBe('https://pokki.me');
    expect(resolveSandboxOrigin(new Request('https://pokki.me/p/123'), env)).toBe(
      'https://sandbox.pokki.me',
    );
    expect(resolveAppOrigin(new Request('https://artifacts.kedalen.dev/a/123'), env)).toBe(
      'https://artifacts.kedalen.dev',
    );
    expect(resolveSandboxOrigin(new Request('https://artifacts.kedalen.dev/a/123'), env)).toBe(
      'https://artifacts-sandbox.kedalen.dev',
    );
    expect(resolveAppOrigin(new Request('http://localhost:5173/'), env)).toBe(
      'http://localhost:5173',
    );
  });

  it('derives comment identity server-side and never trusts the client role', () => {
    const base = { hasWriteToken: false, hasEditSecret: false, requestedAuthor: 'Agent' };
    expect(resolveCommentIdentity({ ...base, verified: null })).toEqual({
      author: 'Agent (guest)',
      role: 'human',
    });
    expect(resolveCommentIdentity({ ...base, verified: null, hasEditSecret: true }).role).toBe(
      'human',
    );
    expect(resolveCommentIdentity({ ...base, verified: null, hasWriteToken: true }).role).toBe(
      'agent',
    );
    const cli = decodeVerifiedUser(encodeVerifiedUser({ name: 'Uri Ü', method: 'cli_token' }));
    expect(resolveCommentIdentity({ ...base, verified: cli })).toEqual({
      author: 'Uri Ü',
      role: 'agent',
    });
    expect(decodeVerifiedUser('%7B%22name%22%3A%22x%22%2C%22method%22%3A%22root%22%7D')).toBeNull();
    expect(decodeVerifiedUser('not json')).toBeNull();
  });

  it('only lets the owner rotate secrets, never an edit-link holder', () => {
    const row = { owner_id: 'u1' };
    expect(isPokkiOwner('u1', row)).toBe(true);
    expect(isPokkiOwner('u2', row)).toBe(false);
    expect(isPokkiOwner(undefined, row)).toBe(false);
    expect(isPokkiOwner('u1', null)).toBe(false);
  });

  it('caps page-runtime kv keys and values', () => {
    expect(validateKvKey('votes')).toBe('votes');
    expect(validateKvKey('')).toBeNull();
    expect(validateKvKey('k'.repeat(129))).toBeNull();
    expect(validateKvKey(42)).toBeNull();
    expect(serializeKvValue({ yes: 3 })).toEqual({ ok: true, json: '{"yes":3}' });
    expect(serializeKvValue(undefined).ok).toBe(false);
    expect(serializeKvValue('x'.repeat(KV_MAX_VALUE_BYTES)).ok).toBe(false);
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    expect(serializeKvValue(cyclic).ok).toBe(false);
  });

  it('escapes user titles in Open Graph tags', () => {
    expect(escapeAttr('"><script>x</script>&\'')).toBe('&quot;&gt;&lt;script&gt;x&lt;/script&gt;&amp;&#39;');
    const tags = buildOgTags(pokkiOgMeta({ title: '"/><script>alert(1)</script>', type: 'doc' }, 'https://pokki.me/p/x'));
    expect(tags).not.toContain('<script>');
    expect(tags).toContain('content="Doc on Pokki');
    expect(buildOgTags(pokkiOgMeta(null, 'https://pokki.me/'))).toContain('og:title" content="Pokki"');
  });

  it('accepts only public https webhook URLs and signs payloads', async () => {
    expect(validateWebhookUrl('https://hooks.example.com/pokki')).toBe('https://hooks.example.com/pokki');
    expect(validateWebhookUrl('http://hooks.example.com/')).toBeNull();
    expect(validateWebhookUrl('https://localhost/x')).toBeNull();
    expect(validateWebhookUrl('https://10.0.0.1/x')).toBeNull();
    expect(validateWebhookUrl('https://user:pw@example.com/')).toBeNull();
    const a = await signWebhook('whsec_test_secret_1234', '{"a":1}', 1796680000);
    expect(a).toMatch(/^t=1796680000,v1=[A-Za-z0-9+/]+=*$/);
    expect(await signWebhook('whsec_test_secret_1234', '{"a":2}', 1796680000)).not.toBe(a);
  });

  it('gates sign-in-only pokkis by role and render token', async () => {
    expect(requiredLevel('GET', '/api/v1/artifacts/x/versions')).toBe('viewer');
    expect(requiredLevel('POST', '/api/v1/artifacts/x/comments')).toBe('commenter');
    expect(requiredLevel('PATCH', '/api/v1/artifacts/x/comments/c1')).toBe('commenter');
    expect(requiredLevel('PATCH', '/api/v1/artifacts/x')).toBe('editor');
    expect(requiredLevel('POST', '/api/v1/artifacts/x/canvas/page')).toBe('editor');
    expect(roleAllows(null, 'viewer')).toBe(false);
    expect(roleAllows('commenter', 'editor')).toBe(false);
    expect(roleAllows('owner', 'editor')).toBe(true);
    expect(normalizeEmail(' Ana@Example.COM ')).toBe('ana@example.com');
    expect(normalizeEmail('nope')).toBeNull();
    const now = 1796680000;
    const t = await signRenderToken('secret', 'pokki-a', now + 60);
    expect(await verifyRenderToken('secret', 'pokki-a', t, now)).toBe(true);
    expect(await verifyRenderToken('secret', 'pokki-b', t, now)).toBe(false);
    expect(await verifyRenderToken('other', 'pokki-a', t, now)).toBe(false);
    expect(await verifyRenderToken('secret', 'pokki-a', t, now + 61)).toBe(false);
    expect(await verifyRenderToken('secret', 'pokki-a', 'garbage', now)).toBe(false);
  });

  it('infers Maker and Pro tiers from Polar product IDs', () => {
    const env: Env = {
      ...createMockEnv(),
      POLAR_MAKER_MONTHLY_PRODUCT_ID: 'prod_maker_m',
      POLAR_MAKER_YEARLY_PRODUCT_ID: 'prod_maker_y',
      POLAR_PRO_MONTHLY_PRODUCT_ID: 'prod_pro_m',
      POLAR_PRO_YEARLY_PRODUCT_ID: 'prod_pro_y',
    };
    expect(inferTierFromProductId(env, 'prod_maker_m')).toBe('maker');
    expect(inferTierFromProductId(env, 'prod_maker_y')).toBe('maker');
    expect(inferTierFromProductId(env, 'prod_pro_m')).toBe('pro');
    expect(inferTierFromProductId(env, 'prod_pro_y')).toBe('pro');
    expect(inferTierFromProductId(env, 'prod_unknown')).toBeNull();
    expect(normalizePlanTier('maker')).toBe('maker');
    expect(normalizePlanTier('invalid')).toBe('free');
  });
});

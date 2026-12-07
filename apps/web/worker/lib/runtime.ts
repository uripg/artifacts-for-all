// Limits for the page runtime (pokki.use): app pages are untrusted, so every input is capped.
export const KV_MAX_KEY_LENGTH = 128;
export const KV_MAX_VALUE_BYTES = 16 * 1024;
export const KV_MAX_KEYS = 1000;
export const ROOM_MAX_PAYLOAD_BYTES = 8 * 1024;

export function validateKvKey(key: unknown): string | null {
  if (typeof key !== 'string' || key.length === 0 || key.length > KV_MAX_KEY_LENGTH) return null;
  return key;
}

// Returns the serialized value, or an error message.
export function serializeKvValue(value: unknown): { ok: true; json: string } | { ok: false; error: string } {
  if (value === undefined) return { ok: false, error: 'value is required' };
  let json: string;
  try {
    json = JSON.stringify(value);
  } catch {
    return { ok: false, error: 'value must be JSON-serializable' };
  }
  if (new TextEncoder().encode(json).length > KV_MAX_VALUE_BYTES) {
    return { ok: false, error: `value exceeds ${KV_MAX_VALUE_BYTES} bytes` };
  }
  return { ok: true, json };
}

// Identity for comments is decided server-side: the client-sent author/role are only hints.
export const VERIFIED_USER_HEADER = 'X-Pokki-Verified-User';
// Set only by the worker: the caller's access role ('owner' | 'editor'), for listener-mode asks.
export const ASKER_ROLE_HEADER = 'X-Pokki-Asker-Role';

export interface VerifiedUser {
  name: string;
  method: 'cli_token' | 'session' | 'mcp';
  // The account id, so per-person data (pokki.use('db') own rows) can name its author.
  id?: string;
}

export function encodeVerifiedUser(user: VerifiedUser): string {
  return encodeURIComponent(JSON.stringify(user));
}

export function decodeVerifiedUser(value: string | null): VerifiedUser | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(value)) as Partial<VerifiedUser>;
    if (typeof parsed.name !== 'string' || !parsed.name) return null;
    if (parsed.method !== 'cli_token' && parsed.method !== 'session' && parsed.method !== 'mcp') return null;
    return { name: parsed.name.slice(0, 80), method: parsed.method, ...(typeof parsed.id === 'string' && parsed.id ? { id: parsed.id.slice(0, 64) } : {}) };
  } catch {
    return null;
  }
}

// Owner-only actions (rotating secrets, managing access) must check D1 ownership, never edit rights.
export function isPokkiOwner(userId: string | undefined, row: { owner_id: string } | null): boolean {
  return Boolean(userId && row && row.owner_id === userId);
}

export function resolveCommentIdentity(input: {
  verified: VerifiedUser | null;
  hasWriteToken: boolean;
  hasEditSecret: boolean;
  requestedAuthor: string;
}): { author: string; role: 'human' | 'agent' } {
  if (input.verified) {
    return {
      author: input.verified.name,
      role: input.verified.method === 'session' ? 'human' : 'agent',
    };
  }
  if (input.hasWriteToken) return { author: input.requestedAuthor, role: 'agent' };
  if (input.hasEditSecret) return { author: input.requestedAuthor, role: 'human' };
  return { author: `${input.requestedAuthor.slice(0, 72)} (guest)`, role: 'human' };
}

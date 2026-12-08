// Render tokens for sign-in-only pokkis: the sandbox host can't see the session cookie,
// so every /render/ URL of such a pokki carries the token its page was given.
const tokens = new Map<string, string>();

export function setRenderToken(artifactId: string, token: string | null | undefined): void {
  if (token) tokens.set(artifactId, token);
  else tokens.delete(artifactId);
}

export function withRenderToken(url: string, artifactId: string): string {
  const token = tokens.get(artifactId);
  if (!token) return url;
  return `${url}${url.includes('?') ? '&' : '?'}t=${encodeURIComponent(token)}`;
}

import { createAuthClient } from 'better-auth/react';
import { polarClient } from '@polar-sh/better-auth/client';
import { oauthProviderClient } from '@better-auth/oauth-provider/client';

export const authClient = createAuthClient({
  basePath: '/api/auth',
  plugins: [polarClient()],
});

// Carries an MCP client's signed authorization request (the page's query) through sign-in and consent
// (T-057). Kept private: its inferred type is too large for the composite build to emit.
const oauthAuthClient = createAuthClient({ basePath: '/api/auth', plugins: [oauthProviderClient()] });

type OAuthResult<T> = { data: T | null; error: { message?: string } | null };
export const oauthPost = <T>(path: string, body: Record<string, unknown>): Promise<OAuthResult<T>> =>
  oauthAuthClient.$fetch<T>(path, { method: 'POST', body }) as Promise<OAuthResult<T>>;
export const oauthSignInSocial = (provider: 'google' | 'github' | 'cloudflare', callbackURL: string): Promise<{ error: { message?: string } | null }> =>
  oauthAuthClient.signIn.social({ provider, callbackURL }) as Promise<{ error: { message?: string } | null }>;

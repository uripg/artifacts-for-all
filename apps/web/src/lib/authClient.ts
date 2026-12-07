import { createAuthClient } from 'better-auth/react';
import { polarClient } from '@polar-sh/better-auth/client';

export const authClient = createAuthClient({
  basePath: '/api/auth',
  plugins: [polarClient()],
});

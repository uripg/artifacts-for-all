/// <reference types="vite/client" />
import { Hono } from 'hono';
import type { Env } from '../types.js';
import installSh from '../../../../packages/cli/install/install.sh?raw';
import installPs1 from '../../../../packages/cli/install/install.ps1?raw';

// CLI distribution: install scripts from the repo, binaries from the pokki-cli R2 bucket.
export const cliRouter = new Hono<{ Bindings: Env }>();

const VERSION = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z]+(?:\.[0-9A-Za-z]+)*)?$/;
const FILE = /^(?:pokki-(?:linux-x64|linux-arm64|darwin-x64|darwin-arm64|windows-x64\.exe)|SHA256SUMS)$/;
const script = (body: string) =>
  new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });

cliRouter.get('/install.sh', () => script(installSh));
cliRouter.get('/install.ps1', () => script(installPs1));

cliRouter.get('/cli/latest', async (c) => {
  const obj = await c.env.CLI_BUCKET?.get('latest');
  if (!obj) return c.text('Not found', 404);
  return c.text((await obj.text()).trim(), 200, { 'Cache-Control': 'public, max-age=60' });
});

cliRouter.get('/cli/v/:version/:file', async (c) => {
  const { version, file } = c.req.param();
  if (!VERSION.test(version) || !FILE.test(file)) return c.text('Not found', 404);
  const obj = await c.env.CLI_BUCKET?.get(`v${version}/${file}`);
  if (!obj) return c.text('Not found', 404);
  return new Response(obj.body, {
    headers: {
      'Content-Type': file === 'SHA256SUMS' ? 'text/plain; charset=utf-8' : 'application/octet-stream',
      ETag: obj.httpEtag,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
});

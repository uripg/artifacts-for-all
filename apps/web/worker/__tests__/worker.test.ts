import { describe, expect, it } from 'vitest';
import { randomToken, sha256Hex, timingSafeEqualHex } from '../lib/crypto.js';
import { MCP_TOOLS, handleMcpRequest } from '../mcp/server.js';
import type { Env } from '../types.js';

function createMockEnv(): Env {
  return {
    ARTIFACT_DO: {} as DurableObjectNamespace,
    MEDIA_BUCKET: {} as R2Bucket,
    ASSETS: { fetch: async () => new Response('ok') } as unknown as Fetcher,
    APP_ORIGIN: 'http://localhost:5173',
    SANDBOX_ORIGIN: 'http://localhost:5173',
    FACTORY_API_KEY: 'secret-key',
  };
}

describe('worker crypto & MCP dispatch', () => {
  it('generates prefixed tokens and performs constant-time hash comparisons', async () => {
    const token = randomToken(16, 'afa_');
    expect(token.startsWith('afa_')).toBe(true);
    expect(token.length).toBe(36);

    const h1 = await sha256Hex(token);
    const h2 = await sha256Hex(token);
    const h3 = await sha256Hex('different');
    expect(timingSafeEqualHex(h1, h2)).toBe(true);
    expect(timingSafeEqualHex(h1, h3)).toBe(false);
  });

  it('handles MCP initialize, tools/list, and invalid methods', async () => {
    const env = createMockEnv();

    const initRes = await handleMcpRequest(
      new Request('http://localhost:5173/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize' }),
      }),
      env,
    );
    expect(initRes.status).toBe(200);
    const initJson = (await initRes.json()) as { result: { serverInfo: { name: string } } };
    expect(initJson.result.serverInfo.name).toBe('artifacts-for-all');

    const listRes = await handleMcpRequest(
      new Request('http://localhost:5173/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 2, method: 'tools/list' }),
      }),
      env,
    );
    const listJson = (await listRes.json()) as { result: { tools: Array<{ name: string }> } };
    expect(listJson.result.tools).toHaveLength(25);
    expect(listJson.result.tools).toHaveLength(MCP_TOOLS.length);
    expect(listJson.result.tools.map((t) => t.name)).toEqual(
      expect.arrayContaining([
        'canvas_add_sub_artifact',
        'doc_update_markdown',
        'sheet_update_cells',
        'slides_upsert_slide',
        'slides_remove_slide',
        'app_upsert_file',
        'dashboard_upsert_widget',
        'review_upsert_file',
        'diagram_upsert',
        'media_upsert_item',
        'board_upsert_card',
        'board_move_card',
        'form_get_responses',
      ]),
    );

    const errRes = await handleMcpRequest(
      new Request('http://localhost:5173/mcp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 3, method: 'unknown/method' }),
      }),
      env,
    );
    const errJson = (await errRes.json()) as { error: { code: number } };
    expect(errJson.error.code).toBe(-32601);
  });
});

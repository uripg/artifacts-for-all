import { DatabaseSync } from 'node:sqlite';
import { sha256Hex } from '../lib/crypto.js';

// Runs the real ArtifactDO in Node: SqlStorage over node:sqlite, no sockets, no alarms.
// Test files must mock 'cloudflare:workers' before importing this (see do-*.test.ts).
export const WRITE_TOKEN = 'pk_test_write_token';

function fakeSql(db: DatabaseSync) {
  return {
    exec(query: string, ...params: unknown[]) {
      let rows: Record<string, unknown>[] = [];
      if (!params.length && query.split(';').filter((s) => s.trim()).length > 1) {
        db.exec(query);
      } else {
        const stmt = db.prepare(query);
        if (stmt.columns().length) rows = stmt.all(...(params as never[])) as Record<string, unknown>[];
        else stmt.run(...(params as never[]));
      }
      return { toArray: () => rows, one: () => rows[0] };
    },
  };
}

export async function makeDO(type: string, data?: unknown) {
  const { ArtifactDO } = await import('../do/ArtifactDO.js');
  const db = new DatabaseSync(':memory:');
  const ctx = {
    storage: { sql: fakeSql(db), setAlarm: async () => {}, deleteAlarm: async () => {} },
    blockConcurrencyWhile: async (fn: () => Promise<unknown>) => fn(),
    waitUntil: () => {},
    getWebSockets: () => [],
    acceptWebSocket: () => {},
  };
  const instance = new ArtifactDO(ctx as never, {} as never);
  const id = crypto.randomUUID();
  const call = (path: string, method = 'GET', body?: unknown, headers: Record<string, string> = {}) =>
    instance.fetch(
      new Request(`https://do.internal${path}`, {
        method,
        headers: { 'Content-Type': 'application/json', ...headers },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    );
  const write = (path: string, body: unknown, method = 'POST') => call(path, method, body, { 'X-Write-Token': WRITE_TOKEN });
  const init = await call('/init', 'POST', {
    id,
    type,
    title: 'Test',
    data,
    writeTokenHash: await sha256Hex(WRITE_TOKEN),
    editSecretHash: await sha256Hex('edit-secret'),
  });
  if (!init.ok) throw new Error(`init failed: ${await init.text()}`);
  const get = async () => (await (await call('/get')).json()) as { version: number; viewRev: number; title: string; data: Record<string, unknown> };
  // An editor's socket, for live-edit messages; what the DO sends it lands in `sent`.
  const sent: Record<string, unknown>[] = [];
  const socket = {
    deserializeAttachment: () => ({ role: 'editor', name: 'Ana', clientId: 'c1' }),
    send: (m: string) => sent.push(JSON.parse(m) as Record<string, unknown>),
  };
  const live = (msg: unknown) => instance.webSocketMessage(socket as never, JSON.stringify(msg));
  return { instance, id, call, write, get, live, sent };
}

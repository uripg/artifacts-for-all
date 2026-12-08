import { readFileSync, readdirSync } from 'node:fs';
import { catalogFromProducts, type PolarProductLike } from '@afa/shared';
import { DatabaseSync } from 'node:sqlite';
import { sha256Hex } from '../lib/crypto.js';

// Runs the real ArtifactDO in Node: SqlStorage over node:sqlite, no sockets, no alarms.
// Test files must mock 'cloudflare:workers' before importing this (see do-*.test.ts).
export const WRITE_TOKEN = 'pk_test_write_token';

export function fakeSql(db: DatabaseSync) {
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

// D1 over node:sqlite with the real migrations applied (enough of the API for worker code).
// Every migration in order: a D1 shaped like production.
export const ALL_MIGRATIONS = readdirSync(new URL('../../migrations/', import.meta.url).pathname)
  .filter((f) => f.endsWith('.sql'))
  .sort();

// Polar products as the plan catalog reads them (T-055); tests change these to change plans.
const seat = (amount: number) => [{ amount_type: 'seat_based', price_currency: 'usd', tiers: { type: 'volume', tiers: [{ bound: null, unit_amount: amount }] } }];
const fixed = (amount: number) => [{ amount_type: 'fixed', price_amount: amount, price_currency: 'usd' }];
const meta = (tier: string, pokkis: number, mb: number, upload: number, children: number, retention?: number) => ({
  tier, pokki_max_pokkis: pokkis, pokki_storage_mb: mb, pokki_upload_mb: upload, pokki_max_children: children,
  ...(retention ? { pokki_retention_days: retention } : {}),
  ...(tier === 'free' ? {} : { pokki_ai_credits: tier === 'maker' ? 3 : 1000 }),
});
export const TEST_PRODUCTS: PolarProductLike[] = [
  { id: 'prod-free', name: 'Free', recurring_interval: 'month', metadata: meta('free', 15, 250, 10, 100, 14), prices: fixed(0) },
  { id: 'prod-maker-m', name: 'Maker (Monthly)', recurring_interval: 'month', metadata: meta('maker', 150, 5120, 50, 10_000), prices: fixed(500) },
  { id: 'prod-maker-y', name: 'Maker (Yearly)', recurring_interval: 'year', metadata: meta('maker', 150, 5120, 50, 10_000), prices: fixed(4800) },
  { id: 'prod-pro-m', name: 'Pro (Monthly)', recurring_interval: 'month', metadata: meta('pro', 1000, 51_200, 100, 10_000), prices: fixed(1500) },
  { id: 'prod-pro-y', name: 'Pro (Yearly)', recurring_interval: 'year', metadata: meta('pro', 1000, 51_200, 100, 10_000), prices: fixed(14_400) },
  { id: 'prod-team-m', name: 'Team (Monthly)', recurring_interval: 'month', metadata: meta('team', 1000, 51_200, 100, 10_000), prices: seat(1800) },
  { id: 'prod-team-y', name: 'Team (Yearly)', recurring_interval: 'year', metadata: meta('team', 1000, 51_200, 100, 10_000), prices: seat(18_000) },
];

export function fakeD1(migrations: string[] = []) {
  const db = new DatabaseSync(':memory:');
  for (const m of migrations) {
    db.exec(readFileSync(new URL(`../../migrations/${m}`, import.meta.url).pathname, 'utf8'));
  }
  if (migrations.includes('0012_plan_catalog.sql')) {
    const catalog = { plans: catalogFromProducts(TEST_PRODUCTS), fetchedAt: Date.now() };
    db.prepare('INSERT INTO plan_catalog (id, json, fetched_at) VALUES (1, ?, ?)').run(JSON.stringify(catalog), catalog.fetchedAt);
  }
  const stmt = (sql: string, args: unknown[] = []) => ({
    sql,
    args,
    bind: (...a: unknown[]) => stmt(sql, a),
    run: async () => {
      const r = db.prepare(sql).run(...(args as never[]));
      return { success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } };
    },
    all: async <T>() => ({ results: db.prepare(sql).all(...(args as never[])) as T[] }),
    first: async <T>() => (db.prepare(sql).get(...(args as never[])) ?? null) as T | null,
  });
  return {
    db,
    prepare: (sql: string) => stmt(sql),
    batch: async (stmts: Array<ReturnType<typeof stmt>>) => {
      db.exec('BEGIN');
      try {
        const out = stmts.map((s) => db.prepare(s.sql).run(...(s.args as never[])));
        db.exec('COMMIT');
        return out;
      } catch (err) {
        db.exec('ROLLBACK');
        throw err;
      }
    },
  };
}

export async function makeDO(
  type: string,
  data?: unknown,
  env: Record<string, unknown> = {},
  id = crypto.randomUUID(),
  opts: { ownerId?: string } = {},
) {
  const { ArtifactDO } = await import('../do/ArtifactDO.js');
  const db = new DatabaseSync(':memory:');
  const sockets: unknown[] = [];
  const pending: Promise<unknown>[] = [];
  const ctx = {
    storage: { sql: fakeSql(db), setAlarm: async () => {}, deleteAlarm: async () => {} },
    blockConcurrencyWhile: async (fn: () => Promise<unknown>) => fn(),
    waitUntil: (p: Promise<unknown>) => void pending.push(p),
    getWebSockets: () => sockets,
    acceptWebSocket: () => {},
  };
  const instance = new ArtifactDO(ctx as never, env as never);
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
    ownerId: opts.ownerId,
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
  // Hibernatable sockets the DO can see: attachment as the worker/DO would set it.
  type Peer = { sent: Record<string, unknown>[]; att: Record<string, unknown> };
  const connect = (attachment: Record<string, unknown>) => {
    const s = {
      att: { color: '#000', ...attachment } as Record<string, unknown>,
      sent: [] as Record<string, unknown>[],
      deserializeAttachment: () => s.att,
      serializeAttachment: (a: Record<string, unknown>) => {
        s.att = a;
      },
      send: (m: string) => s.sent.push(JSON.parse(m) as Record<string, unknown>),
    };
    sockets.push(s);
    return s as Peer;
  };
  const message = (s: Peer, msg: unknown) => instance.webSocketMessage(s as never, JSON.stringify(msg));
  const disconnect = async (s: Peer) => {
    sockets.splice(sockets.indexOf(s), 1);
    await instance.webSocketClose(s as never);
  };
  // Background work (waitUntil) the DO started.
  const settle = () => Promise.all(pending.splice(0));
  return { instance, id, call, write, get, live, sent, connect, message, disconnect, settle };
}

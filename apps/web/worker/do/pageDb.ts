// pokki.use('db') (T-063): named collections of JSON rows in the pokki's own SQLite, with per-collection
// rules the owner sets. Callers are: an editor (owner, editors, the agent), a signed-in person, or anyone.

export type ReadRule = 'anyone' | 'signed-in' | 'owner';
export type WriteRule = 'anyone' | 'signed-in' | 'own' | 'owner';
export type DbRules = Record<string, { read: ReadRule; write: WriteRule }>;
export type DbCaller = { editor: boolean; userId: string | null; name: string | null };
export type DbRow = { id: string; author: string | null; authorId: string | null; data: unknown; createdAt: number; updatedAt: number };

export const DEFAULT_RULE = { read: 'anyone', write: 'own' } as const;
// shortcut: rows are capped (count and size) instead of counted in plan storage; count them when rows grow large.
export const DB_MAX_ROWS = 10_000;
export const DB_MAX_ROW_BYTES = 16 * 1024;
const COLLECTION_RE = /^[a-z][a-z0-9_-]{0,39}$/;

type Sql = SqlStorage;

export const validCollection = (name: string) => COLLECTION_RE.test(name);

export function parseRules(raw: unknown): DbRules | null {
  if (!raw || typeof raw !== 'object') return null;
  const out: DbRules = {};
  for (const [name, r] of Object.entries(raw as Record<string, { read?: unknown; write?: unknown }>)) {
    if (!validCollection(name) || !r) return null;
    if (!['anyone', 'signed-in', 'owner'].includes(String(r.read))) return null;
    if (!['anyone', 'signed-in', 'own', 'owner'].includes(String(r.write))) return null;
    out[name] = { read: r.read as ReadRule, write: r.write as WriteRule };
  }
  return out;
}

export const ruleFor = (rules: DbRules, collection: string) => rules[collection] ?? DEFAULT_RULE;

export function mayRead(rule: { read: ReadRule }, c: DbCaller): boolean {
  if (c.editor) return true;
  if (rule.read === 'anyone') return true;
  if (rule.read === 'signed-in') return Boolean(c.userId);
  return false;
}

/** For an insert (row undefined) or a change to an existing row. */
export function mayWrite(rule: { write: WriteRule }, c: DbCaller, row?: { authorId: string | null }): boolean {
  if (c.editor) return true;
  if (rule.write === 'anyone') return true;
  if (rule.write === 'signed-in') return Boolean(c.userId);
  if (rule.write === 'own') return Boolean(c.userId) && (!row || row.authorId === c.userId);
  return false;
}

const toRow = (r: { id: string; author_id: string | null; author_name: string | null; data: string; created_at: number; updated_at: number }): DbRow => ({
  id: r.id,
  author: r.author_name,
  authorId: r.author_id,
  data: JSON.parse(r.data),
  createdAt: r.created_at,
  updatedAt: r.updated_at,
});

export function getRow(sql: Sql, collection: string, id: string): DbRow | undefined {
  const r = sql
    .exec<Parameters<typeof toRow>[0]>('SELECT * FROM db_rows WHERE collection = ? AND id = ?', collection, id)
    .toArray()[0];
  return r ? toRow(r) : undefined;
}

export function listRows(sql: Sql, collection: string, opts: { after?: string; limit?: number; where?: Record<string, unknown> }) {
  const limit = Math.min(Math.max(opts.limit ?? 100, 1), 500);
  const rows = sql
    .exec<Parameters<typeof toRow>[0]>(
      'SELECT * FROM db_rows WHERE collection = ? AND id > ? ORDER BY id LIMIT ?',
      collection,
      opts.after ?? '',
      limit + 1,
    )
    .toArray()
    .map(toRow);
  // shortcut: equality filters run after the page is read, so a filtered page may hold fewer than limit rows; move to json_extract when collections grow.
  const where = opts.where ? Object.entries(opts.where) : [];
  const page = rows.slice(0, limit);
  return {
    rows: page.filter((r) => where.every(([k, v]) => (r.data as Record<string, unknown> | null)?.[k] === v)),
    next: rows.length > limit ? page[page.length - 1]!.id : null,
  };
}

export function serializeRow(data: unknown): { ok: true; json: string } | { ok: false; error: string } {
  if (data === undefined) return { ok: false, error: 'Give data' };
  const json = JSON.stringify(data);
  if (new TextEncoder().encode(json).length > DB_MAX_ROW_BYTES) return { ok: false, error: `A row is at most ${DB_MAX_ROW_BYTES / 1024} KB` };
  return { ok: true, json };
}

export function collections(sql: Sql, rules: DbRules) {
  const counts = sql.exec<{ collection: string; n: number }>('SELECT collection, COUNT(*) AS n FROM db_rows GROUP BY collection').toArray();
  const names = new Set([...counts.map((c) => c.collection), ...Object.keys(rules)]);
  return [...names].sort().map((name) => ({ name, rows: Number(counts.find((c) => c.collection === name)?.n ?? 0), ...ruleFor(rules, name) }));
}

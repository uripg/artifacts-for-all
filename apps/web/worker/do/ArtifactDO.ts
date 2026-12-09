import { DurableObject } from 'cloudflare:workers';
import { signWebhook, validateWebhookUrl } from '../lib/webhooks.js';
import { fetchLiveRows, LIVE_HEADER_RE, LiveDataError, openSecret, sealSecret } from '../lib/liveData.js';
import { NO_UPGRADE_HEADER } from '../lib/access.js';
import { getCatalog } from '../lib/catalog.js';
import {
  KV_MAX_KEYS,
  ROOM_MAX_PAYLOAD_BYTES,
  serializeKvValue,
  validateKvKey,
} from '../lib/runtime.js';
import {
  ASKER_ROLE_HEADER,
  VERIFIED_USER_HEADER,
  decodeVerifiedUser,
  resolveCommentIdentity,
} from '../lib/commentIdentity.js';
import { opsPayloadError,
  planFor, teamLimits,
  type AppData,
  type DocData,
  type ArtifactComment,
  type Suggestion,
  type ArtifactData,
  type ArtifactType,
  type AssetMeta,
  type BoardData,
  type CanvasData,
  type DashboardData,
  type FormData,
  type FormResponse,
  type PeerPresence,
  type ReviewData,
  type SheetData,
  type SlidesData,
  type VersionSummary,
  AppDataSchema,
  AppUpsertFileRequestSchema,
  BoardDataSchema,
  BoardMoveCardRequestSchema,
  BoardUpsertCardRequestSchema,
  CanvasDataSchema,
  CanvasEdgeSchema,
  CanvasNodeSchema,
  CanvasPageSchema,
  CreateCommentRequestSchema,
  CreateSuggestionRequestSchema,
  DashboardDataSchema,
  DashboardUpsertWidgetRequestSchema,
  DesignSystemDataSchema,
  tokensCss,
  DocDataSchema,
  DocUpdateMarkdownRequestSchema,
  FormDataSchema,
  FormSubmitResponseRequestSchema,
  ReviewDataSchema,
  ReviewUpsertFileRequestSchema,
  SheetDataSchema,
  SheetUpdateCellsRequestSchema,
  SlidesDataSchema,
  SlidesUpsertSlideRequestSchema,
  UpdateCommentRequestSchema,
  defaultArtifactData,
  parseArtifactData,
  PatchRequestSchema,
  applyTextPatch,
  describeChanges,
  applyEditOps,
  OpsRequestSchema,
  type AskMessage,
  type AskRole,
  AskSettingsRequestSchema,
  CreateAskRequestSchema,
  ReplyAskRequestSchema,
  cardSummary,
  deriveSummary,
  flatLine,
  renderAgentBody,
  searchSections,
  anchorAddress,
  parseLoc,
  replaceLines,
} from '@afa/shared';
import type { Env } from '../types.js';
import { sha256Hex, timingSafeEqualHex } from '../lib/crypto.js';
import * as pageDb from './pageDb.js';

interface WsAttachment {
  clientId: string;
  role: 'viewer' | 'editor';
  // From the worker at upgrade: who may ask (owner, editor grant).
  askRole?: 'owner' | 'editor';
  // Authenticated with the pokki's write token (the agent session that made it).
  writer?: boolean;
  // How it got edit rights: a rotated edit secret demotes only 'secret' sockets.
  editVia?: 'token' | 'secret';
  // Set by a 'listen' message: the agent's name, shown as "Ask <name>".
  listener?: string;
  noUpgrade?: boolean;
  name: string;
  color: string;
  cursor?: PeerPresence['cursor'];
  docSelection?: PeerPresence['docSelection'];
  sheetSelection?: PeerPresence['sheetSelection'];
  slideState?: PeerPresence['slideState'];
  focus?: PeerPresence['focus'];
}

const PEER_COLORS = [
  '#6366f1',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#06b6d4',
  '#8b5cf6',
  '#ef4444',
  '#14b8a6',
];

// pokki.updated webhooks: at most one per window; the last change in a window is sent when it ends.
const WEBHOOK_THROTTLE_MS = 10_000;

function pickColor(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return PEER_COLORS[Math.abs(hash) % PEER_COLORS.length];
}

/** The X-Base-Version header (checked as digits where it is read first), for routes that take the base in the body too. */
function headerBase(request: Request): number | undefined {
  const h = request.headers.get('X-Base-Version');
  return h !== null && /^\d+$/.test(h) ? Number(h) : undefined;
}

/** The text a find/replace edits by default: a doc's markdown or an app file (the entry file unless named). */
function editableText(type: string | null | undefined, data: unknown, file?: string): string | undefined {
  if (type === 'doc') return (data as DocData).markdown;
  if (type !== 'app') return undefined;
  const app = data as AppData;
  const path = (file || app.entryFile).replace(/^\.\//, '');
  return app.files.find((f) => f.path.replace(/^\.\//, '') === path)?.content;
}

export class ArtifactDO extends DurableObject<Env> {
  private sql: SqlStorage;
  // Live dashboard rows, kept briefly so many viewers opening at once fetch the source once.
  private liveCache = new Map<string, { at: number; body: unknown }>();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    // Keep-alive pings from listeners are answered without waking the object from hibernation.
    if (typeof WebSocketRequestResponsePair !== 'undefined') {
      ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    }

    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(`
        CREATE TABLE IF NOT EXISTS meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS state_json (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          data TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS yjs_updates (
          seq INTEGER PRIMARY KEY AUTOINCREMENT,
          update_blob BLOB NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS versions (
          version INTEGER PRIMARY KEY,
          message TEXT NOT NULL,
          author TEXT NOT NULL,
          state_json TEXT NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS comments (
          id TEXT PRIMARY KEY,
          author TEXT NOT NULL,
          role TEXT NOT NULL,
          body TEXT NOT NULL,
          anchor_json TEXT,
          parent_id TEXT,
          resolved INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS assets (
          id TEXT PRIMARY KEY,
          r2_key TEXT NOT NULL,
          filename TEXT NOT NULL,
          mime_type TEXT NOT NULL,
          size_bytes INTEGER NOT NULL,
          sha256 TEXT NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS form_responses (
          id TEXT PRIMARY KEY,
          respondent TEXT NOT NULL,
          answers_json TEXT NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sub_artifact_secrets (
          child_id TEXT PRIMARY KEY,
          edit_secret TEXT NOT NULL,
          write_token TEXT NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS kv (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS suggestions (
          id TEXT PRIMARY KEY,
          author TEXT NOT NULL,
          role TEXT NOT NULL,
          find TEXT NOT NULL,
          replace TEXT NOT NULL,
          base_version INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE TABLE IF NOT EXISTS comment_mentions (
          comment_id TEXT PRIMARY KEY,
          mentions_json TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS db_rows (
          collection TEXT NOT NULL, id TEXT NOT NULL, author_id TEXT, author_name TEXT,
          data TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL,
          PRIMARY KEY (collection, id)
        );
        CREATE TABLE IF NOT EXISTS search_hashes (
          address TEXT PRIMARY KEY,
          hash TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS asks (
          id TEXT PRIMARY KEY,
          thread_id TEXT NOT NULL,
          sender TEXT NOT NULL,
          role TEXT NOT NULL,
          body TEXT NOT NULL,
          context TEXT,
          created_at INTEGER NOT NULL
        );
      `);
    });
  }

  private getMeta(key: string): string | null {
    const rows = this.sql
      .exec<{ value: string }>('SELECT value FROM meta WHERE key = ?', key)
      .toArray();
    return rows.length > 0 ? rows[0].value : null;
  }

  private setMeta(key: string, value: string): void {
    this.sql.exec(
      'INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      key,
      value,
    );
  }

  // One change-feed row; about 1 write in 100 also prunes rows older than 90 days.
  private eventStatements(kind: string, node: string, author: string, version: number): D1PreparedStatement[] {
    const db = this.env.DB;
    const now = Date.now();
    return [
      db
        .prepare('INSERT INTO pokki_events (pokki_id, node, version, author, kind, at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(this.getMeta('id'), node, version, flatLine(author).slice(0, 80), kind, now),
      ...(Math.random() < 0.01 ? [db.prepare('DELETE FROM pokki_events WHERE at < ?').bind(now - 90 * 86_400_000)] : []),
    ];
  }

  private logEvent(kind: string, node: string, author: string): void {
    if (!this.env.DB || !this.getMeta('owner_id')) return;
    const version = Number(this.getMeta('current_version') || '1');
    this.ctx.waitUntil(
      this.env.DB.batch(this.eventStatements(kind, node, author, version)).catch((err: unknown) =>
        console.error('change feed write failed', err),
      ),
    );
  }

  // Re-indexes only the nodes whose text changed since the last index, after the save returns.
  // Chained so two quick versions never write out of order.
  private searchChain: Promise<void> = Promise.resolve();
  private indexSearch(): Promise<void> | undefined {
    const id = this.getMeta('id');
    // Search is per account; pokkis made without one have no D1 row to check access against.
    if (!this.env.DB || !id || !this.getMeta('owner_id')) return;
    this.searchChain = this.searchChain.then(async () => {
      if (this.getMeta('deleted') === '1') return;
      this.sql.exec("DELETE FROM meta WHERE key = 'search_dirty'");
      const type = this.getMeta('type') as ArtifactType;
      const title = this.getMeta('title') || 'Untitled';
      const version = Number(this.getMeta('current_version') || '1');
      let body: string;
      try {
        body = renderAgentBody({ type, data: this.getCurrentState().data });
      } catch {
        return;
      }
      const hash = (s: string) => {
        let h = 0x811c9dc5;
        for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
        return (h >>> 0).toString(36) + s.length.toString(36);
      };
      const sections = searchSections(body).map((s) => ({ ...s, hash: hash(`${title}\n${s.text}`) }));
      const old = new Map(
        this.sql.exec<{ address: string; hash: string }>('SELECT address, hash FROM search_hashes').toArray().map((r) => [r.address, r.hash]),
      );
      const changed = sections.filter((s) => old.get(s.address) !== s.hash);
      const keep = new Set(sections.map((s) => s.address));
      const gone = [...old.keys()].filter((a) => !keep.has(a));
      const db = this.env.DB;
      const fresh = version > Number(this.getMeta('feed_version') || '0');
      if (!changed.length && !gone.length && !fresh) return;
      // A new pokki touched everything; listing every node says nothing.
      const touched = version === 1 ? [] : [...changed.map((s) => s.address), ...gone].filter(Boolean);
      const node = touched.slice(0, 5).join(',') + (touched.length > 5 ? ` +${touched.length - 5}` : '');
      const author =
        this.sql.exec<{ author: string }>('SELECT author FROM versions WHERE version = ?', version).toArray()[0]?.author ?? 'unknown';
      try {
        await db.batch([
          ...(fresh ? this.eventStatements(version === 1 ? 'create' : 'edit', node, author, version) : []),
          ...(gone.length
            ? [db.prepare('DELETE FROM search_nodes WHERE pokki_id = ? AND address IN (SELECT value FROM json_each(?))').bind(id, JSON.stringify(gone))]
            : []),
          ...changed.map((s) =>
            db
              .prepare(
                `INSERT INTO search_nodes (pokki_id, address, title, body, version) VALUES (?, ?, ?, ?, ?)
                 ON CONFLICT (pokki_id, address) DO UPDATE SET title = excluded.title, body = excluded.body, version = excluded.version`,
              )
              .bind(id, s.address, title, s.text, version),
          ),
        ]);
        if (fresh) this.setMeta('feed_version', String(version));
        for (const a of gone) this.sql.exec('DELETE FROM search_hashes WHERE address = ?', a);
        for (const s of changed) this.sql.exec('INSERT OR REPLACE INTO search_hashes (address, hash) VALUES (?, ?)', s.address, s.hash);
      } catch (err) {
        // Forget what was indexed so the next save (or read, see retryDirtySyncs) sends every node again.
        this.sql.exec('DELETE FROM search_hashes');
        this.setMeta('search_dirty', '1');
        console.error('search index failed', err);
      }
    });
    this.ctx.waitUntil(this.searchChain);
    return this.searchChain;
  }

  // Mirrors this canvas's artifact nodes into D1 pokki_edges, only when the set of children changes.
  private syncEdges(data: ArtifactData): Promise<void> | undefined {
    const id = this.getMeta('id')?.toLowerCase();
    if (this.getMeta('type') !== 'canvas' || !this.env.DB || !id) return;
    const children = [
      ...new Set(
        (data as CanvasData).nodes
          .filter((n) => n.kind === 'artifact')
          .map((n) => (n as { artifactId: string }).artifactId.toLowerCase())
          .filter((c) => c !== id),
      ),
    ].sort();
    const key = JSON.stringify(children);
    if (this.getMeta('edges_synced') === key) return;
    this.setMeta('edges_synced', key);
    const db = this.env.DB;
    const now = Date.now();
    const done = db
      .batch([
        db.prepare('DELETE FROM pokki_edges WHERE parent_id = ? AND child_id NOT IN (SELECT value FROM json_each(?))').bind(id, key),
        ...children.map((c) =>
          db.prepare('INSERT OR IGNORE INTO pokki_edges (parent_id, child_id, created_at) VALUES (?, ?, ?)').bind(id, c, now),
        ),
      ])
      .then(() => undefined)
      .catch((err: unknown) => {
        // Retry on the next change or sync.
        this.setMeta('edges_synced', '');
        console.error('pokki_edges sync failed', err);
      });
    this.ctx.waitUntil(done);
    return done;
  }

  private setSummary(summary: string | undefined, version: number): void {
    if (!summary?.trim()) return;
    this.setMeta('summary', flatLine(summary).slice(0, 200));
    this.setMeta('summary_version', String(version));
  }

  // Mirrors title, version and open comments into the D1 pokkis row (cards and outlines read it).
  private syncCard(): void {
    const id = this.getMeta('id');
    if (!this.env.DB || !id) return;
    const version = Number(this.getMeta('current_version') || '1');
    const title = this.getMeta('title') || 'Untitled';
    const open = Number(
      this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM comments WHERE resolved = 0 AND parent_id IS NULL').toArray()[0]?.n ?? 0,
    );
    const summary = this.getMeta('summary') || null;
    const summaryVersion = summary ? Number(this.getMeta('summary_version') || version) : null;
    const derived = deriveSummary(this.getMeta('type') as ArtifactType, this.getCurrentState().data) || null;
    // What the dashboard calls storage: the saved content plus uploaded files (it used to be uploads only, so a doc read 0 KB).
    const bytes =
      Number(this.sql.exec<{ n: number }>('SELECT COALESCE(SUM(LENGTH(CAST(data AS BLOB))), 0) AS n FROM state_json').toArray()[0]?.n ?? 0) +
      Number(this.sql.exec<{ n: number }>('SELECT COALESCE(SUM(size_bytes), 0) AS n FROM assets').toArray()[0]?.n ?? 0);
    const key = JSON.stringify([version, open, title, summary, summaryVersion, derived, bytes]);
    if (this.getMeta('card_synced') === key) return;
    this.setMeta('card_synced', key);
    this.setMeta('storage_synced', '1');
    this.ctx.waitUntil(
      this.env.DB.prepare(
        'UPDATE pokkis SET title = ?, version = ?, open_comments = ?, summary = ?, summary_version = ?, derived_summary = ?, storage_bytes = ? WHERE id = ?',
      )
        .bind(title, version, open, summary, summaryVersion, derived, bytes, id)
        .run()
        .catch((err: unknown) => {
          this.setMeta('card_synced', '');
          console.error('pokkis card sync failed', err);
        }),
    );
  }

  // Saves live browser edits that are not in a version yet; returns the current version.
  private saveLiveEdits(): number {
    const current = Number(this.getMeta('current_version') || '1');
    const live = this.sql.exec<{ data: string }>('SELECT data FROM state_json WHERE id = 1').toArray()[0]?.data;
    if (live === undefined || live === this.versionState(current)) return current;
    const { version, updatedAt } = this.persistNextVersion(
      JSON.parse(live) as ArtifactData,
      'live edits',
      'Saved live edits',
      Date.now(),
      true,
    );
    this.broadcastJson({ type: 'version', version, updatedAt });
    return version;
  }

  private versionState(v: number): string | undefined {
    return this.sql.exec<{ state_json: string }>('SELECT state_json FROM versions WHERE version = ?', v).toArray()[0]
      ?.state_json;
  }

  /** A find/replace written against an older version still lands when the edits since left every target
   *  alone: each find text occurs exactly once in the version the agent read and once now. */
  private targetsUntouched(baseVersion: number | undefined, finds: string[], textOf: (data: unknown) => string | undefined): boolean {
    if (baseVersion === undefined || finds.length === 0) return false;
    if (baseVersion === this.saveLiveEdits()) return false;
    const before = this.versionState(baseVersion);
    if (!before) return false;
    const was = textOf(JSON.parse(before));
    const now = textOf(this.getCurrentState().data);
    const once = (t: string | undefined, f: string) => t !== undefined && t.split(f).length === 2;
    return finds.every((f) => once(was, f) && once(now, f));
  }

  // Optimistic concurrency for writes that name the version they were based on. Live browser
  // edits not yet in a version count as newer: they are saved as a version first, so a stale write
  // can never overwrite them and the caller can re-read and retry.
  private staleBase(baseVersion: number | undefined): Response | null {
    if (baseVersion === undefined) return null;
    const current = this.saveLiveEdits();
    if (baseVersion === current) return null;
    const before = this.versionState(baseVersion);
    const now = this.versionState(current);
    const changedSince =
      before && now
        ? describeChanges(this.getMeta('type') as ArtifactType, JSON.parse(before), JSON.parse(now))
        : null;
    return Response.json(
      {
        error: `Pokki changed since v${baseVersion} (now v${current}); re-read it and retry with --base ${current}`,
        code: 'VERSION_CONFLICT',
        version: current,
        changedSince,
      },
      { status: 409 },
    );
  }

  // Who may ask (D-02): the owner, and editor grants when the owner allows it. The role comes from
  // the worker (ASKER_ROLE_HEADER / socket attachment), never from the client.
  private mayAsk(role: string | null | undefined): role is 'owner' | 'editor' {
    return role === 'owner' || (role === 'editor' && this.getMeta('ask_editors') === '1');
  }

  private getAsks(threadId?: string): AskMessage[] {
    const rows = this.sql
      .exec<{ id: string; thread_id: string; sender: string; role: string; body: string; context: string | null; created_at: number }>(
        threadId
          ? 'SELECT * FROM asks WHERE thread_id = ? ORDER BY created_at, rowid'
          : 'SELECT * FROM asks ORDER BY created_at, rowid',
        ...(threadId ? [threadId] : []),
      )
      .toArray();
    return rows.map((r) => ({
      id: r.id,
      threadId: r.thread_id,
      sender: r.sender,
      role: r.role as AskRole,
      body: r.body,
      context: r.context,
      createdAt: r.created_at,
    }));
  }

  // The latest message of each thread still waiting on the agent.
  private pendingAsks(): AskMessage[] {
    const last = new Map<string, AskMessage>();
    for (const m of this.getAsks()) last.set(m.threadId, m);
    // Editor threads stop waiting once the owner turns editor asks off, so listeners are not handed them again.
    const editorsMayAsk = this.getMeta('ask_editors') === '1';
    return [...last.values()].filter((m) => m.role !== 'agent' && (m.role !== 'editor' || editorsMayAsk));
  }

  private addAsk(threadId: string, sender: string, role: AskRole, body: string, context: string | null): AskMessage {
    const message: AskMessage = { id: crypto.randomUUID(), threadId, sender, role, body, context, createdAt: Date.now() };
    this.sql.exec(
      'INSERT INTO asks (id, thread_id, sender, role, body, context, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      message.id,
      threadId,
      sender,
      role,
      body,
      context,
      message.createdAt,
    );
    // Asks are between the owner and their agent: only askers and listeners receive them.
    const payload = JSON.stringify({ type: 'ask', message });
    for (const ws of this.ctx.getWebSockets()) {
      const att = ws.deserializeAttachment() as WsAttachment | null;
      if (!att || !(att.listener || this.mayAsk(att.askRole))) continue;
      try {
        ws.send(payload);
      } catch {
        // closing socket
      }
    }
    return message;
  }

  // Changes whenever comments or form responses change; keys the agent-view cache with the version.
  private bumpViewRev(): void {
    this.setMeta('view_rev', String(Number(this.getMeta('view_rev') || '0') + 1));
    this.syncCard();
  }

  // A failed D1 mirror leaves its marker dirty; reads and connections retry it, not only the next change.
  private retryDirtySyncs(): void {
    // Pokkis made before storage counted content recompute it once, the next time they are opened.
    if (this.getMeta('storage_synced') !== '1') this.setMeta('card_synced', '');
    if (this.getMeta('card_synced') === '') this.syncCard();
    if (this.getMeta('edges_synced') === '') this.syncEdges(this.getCurrentState().data);
    // Docs gained a search node per heading: index the ones saved before that, once.
    if (this.getMeta('type') === 'doc' && this.getMeta('search_fmt') !== '3') {
      this.setMeta('search_fmt', '3');
      this.setMeta('search_dirty', '1');
    }
    if (this.getMeta('search_dirty') === '1') this.indexSearch();
  }

  // Every table init, delete and expiry must empty (meta too).
  private wipe(): void {
    for (const table of [
      'state_json', 'versions', 'comments', 'comment_mentions', 'suggestions', 'assets', 'yjs_updates',
      'form_responses', 'kv', 'db_rows', 'asks', 'search_hashes', 'sub_artifact_secrets', 'meta',
    ]) {
      this.sql.exec(`DELETE FROM ${table}`);
    }
    this.liveCache.clear();
  }

  // One alarm serves expiry and a held-back pokki.updated webhook: set it to whichever is due first.
  private async scheduleAlarm(): Promise<void> {
    const due = [
      Number(this.getMeta('expires_at') || NaN),
      this.getMeta('webhook_pending') ? Number(this.getMeta('webhook_last_update_at') || '0') + WEBHOOK_THROTTLE_MS : NaN,
    ].filter(Number.isFinite);
    if (due.length) await this.ctx.storage.setAlarm(Math.min(...due));
    else await this.ctx.storage.deleteAlarm();
  }

  // A live secret goes with its dataset.
  private dropOrphanLiveSecrets(data: ArtifactData): void {
    if (this.getMeta('type') !== 'dashboard') return;
    const keep = new Set((data as DashboardData).datasets.map((d) => `live_secret:${d.id}`));
    for (const { key } of this.sql.exec<{ key: string }>("SELECT key FROM meta WHERE key LIKE 'live_secret:%'").toArray()) {
      if (!keep.has(key)) this.sql.exec('DELETE FROM meta WHERE key = ?', key);
    }
    this.liveCache.clear();
  }

  private isInitializedAndActive(): boolean {
    const initialized = this.getMeta('initialized');
    const deleted = this.getMeta('deleted');
    return initialized === '1' && deleted !== '1';
  }

  private async checkWriteToken(request: Request): Promise<boolean> {
    const storedHash = this.getMeta('write_token_hash');
    if (!storedHash) return false;
    const candidate =
      request.headers.get('X-Write-Token') ||
      (request.headers.get('Authorization')?.toLowerCase().startsWith('bearer ')
        ? request.headers.get('Authorization')!.slice(7).trim()
        : null);
    if (!candidate) return false;
    const candidateHash = await sha256Hex(candidate);
    return timingSafeEqualHex(candidateHash, storedHash);
  }

  private async checkEditSecret(secret: string | null): Promise<boolean> {
    if (!secret) return false;
    const storedHash = this.getMeta('edit_secret_hash');
    if (!storedHash) return false;
    const candidateHash = await sha256Hex(secret);
    return timingSafeEqualHex(candidateHash, storedHash);
  }

  private async canEditRequest(request: Request): Promise<boolean> {
    if (await this.checkWriteToken(request)) return true;
    const editSecret = request.headers.get('X-Edit-Secret');
    return this.checkEditSecret(editSecret);
  }

  private getCurrentState(): { data: ArtifactData; updatedAt: number } {
    const rows = this.sql
      .exec<{ data: string; updated_at: number }>(
        'SELECT data, updated_at FROM state_json WHERE id = 1',
      )
      .toArray();
    if (rows.length === 0) {
      const type = (this.getMeta('type') || 'canvas') as ArtifactType;
      return { data: defaultArtifactData(type), updatedAt: Date.now() };
    }
    return {
      data: JSON.parse(rows[0].data) as ArtifactData,
      updatedAt: rows[0].updated_at,
    };
  }

  private getAllAssets(): AssetMeta[] {
    return this.sql
      .exec<{
        id: string;
        filename: string;
        mime_type: string;
        size_bytes: number;
        sha256: string;
        created_at: number;
      }>(
        'SELECT id, filename, mime_type, size_bytes, sha256, created_at FROM assets ORDER BY created_at DESC',
      )
      .toArray()
      .map((row) => ({
        id: row.id,
        filename: row.filename,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        sha256: row.sha256,
        createdAt: row.created_at,
      }));
  }

  private getSuggestions(): Suggestion[] {
    return this.sql
      .exec<{ id: string; author: string; role: string; find: string; replace: string; base_version: number; created_at: number }>(
        'SELECT * FROM suggestions ORDER BY created_at ASC',
      )
      .toArray()
      .map((r) => ({ id: r.id, author: r.author, role: r.role === 'agent' ? 'agent' : 'human', find: r.find, replace: r.replace, baseVersion: r.base_version, createdAt: r.created_at }));
  }

  private syncSuggestions(): Suggestion[] {
    const suggestions = this.getSuggestions();
    this.broadcastJson({ type: 'suggestions_sync', suggestions });
    return suggestions;
  }

  private getAllComments(): ArtifactComment[] {
    const mentions = new Map(
      this.sql.exec<{ comment_id: string; mentions_json: string }>('SELECT comment_id, mentions_json FROM comment_mentions').toArray().map((r) => [r.comment_id, JSON.parse(r.mentions_json) as Array<{ id: string; name: string }>]),
    );
    return this.sql
      .exec<{
        id: string;
        author: string;
        role: string;
        body: string;
        anchor_json: string | null;
        parent_id: string | null;
        resolved: number;
        created_at: number;
      }>('SELECT * FROM comments ORDER BY created_at ASC')
      .toArray()
      .map((row) => ({
        id: row.id,
        author: row.author,
        role: (row.role === 'agent' ? 'agent' : 'human') as 'human' | 'agent',
        body: row.body,
        anchor: row.anchor_json ? JSON.parse(row.anchor_json) : undefined,
        parentId: row.parent_id ?? undefined,
        resolved: row.resolved === 1,
        createdAt: row.created_at,
        ...(mentions.has(row.id) ? { mentions: mentions.get(row.id) } : {}),
      }));
  }

  private getAllFormResponses(): FormResponse[] {
    return this.sql
      .exec<{
        id: string;
        respondent: string;
        answers_json: string;
        created_at: number;
      }>('SELECT id, respondent, answers_json, created_at FROM form_responses ORDER BY created_at DESC')
      .toArray()
      .map((row) => ({
        id: row.id,
        respondent: row.respondent,
        answers: JSON.parse(row.answers_json) as FormResponse['answers'],
        createdAt: row.created_at,
      }));
  }

  private persistNextVersion(
    data: ArtifactData,
    author: string,
    message: string,
    now = Date.now(),
    live = false,
  ): { version: number; updatedAt: number } {
    const currentVersion = Number(this.getMeta('current_version') || '1');
    const nextVersion = currentVersion + 1;
    const serialized = JSON.stringify(data);

    this.sql.exec(
      'INSERT INTO state_json (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at',
      serialized,
      now,
    );
    this.sql.exec(
      'INSERT INTO versions (version, message, author, state_json, created_at) VALUES (?, ?, ?, ?, ?)',
      nextVersion,
      message,
      author,
      serialized,
      now,
    );
    this.setMeta('current_version', String(nextVersion));
    this.dropOrphanLiveSecrets(data);
    this.syncEdges(data);
    this.syncCard();
    this.indexSearch();
    // Live browser edits are refused when based on a version older than the last API write.
    if (!live) this.setMeta('api_version', String(nextVersion));
    return { version: nextVersion, updatedAt: now };
  }

  // Where a person's ask went: a live listener, the webhook (so a CI job or cloud agent can wake), or nowhere yet.
  private deliverAsk(message: unknown): 'listener' | 'webhook' | 'none' {
    if (this.getMeta('webhook_url')) this.fireWebhook('ask.created', { ask: message });
    if (this.getPeers().some((p) => p.listener)) return 'listener';
    return this.getMeta('webhook_url') ? 'webhook' : 'none';
  }

  // Fire-and-forget signed webhook; pokki.updated is throttled to one per 10 s, the last one held for alarm().
  private fireWebhook(event: 'comment.created' | 'pokki.updated' | 'ask.created', data: unknown): void {
    const url = this.getMeta('webhook_url');
    const secret = this.getMeta('webhook_secret');
    if (!url || !secret) return;
    const now = Date.now();
    if (event === 'pokki.updated') {
      const last = Number(this.getMeta('webhook_last_update_at') || '0');
      if (now - last < WEBHOOK_THROTTLE_MS) {
        // Held, not dropped: receivers must still see the final state once the window ends.
        this.setMeta('webhook_pending', JSON.stringify(data));
        this.ctx.waitUntil(this.scheduleAlarm());
        return;
      }
      this.setMeta('webhook_last_update_at', String(now));
      this.sql.exec("DELETE FROM meta WHERE key = 'webhook_pending'");
    }
    const body = JSON.stringify({ event, pokkiId: this.getMeta('id'), sentAt: now, data });
    this.ctx.waitUntil(
      (async () => {
        try {
          await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'User-Agent': 'pokki-webhooks/1',
              'X-Pokki-Event': event,
              'X-Pokki-Signature': await signWebhook(secret, body, Math.floor(now / 1000)),
            },
            body,
          });
        } catch {
          // Delivery is best effort in v0.
        }
      })(),
    );
  }

  private broadcastJson(payload: unknown, excludeWs?: WebSocket): void {
    const msg = JSON.stringify(payload);
    const p = payload as { type?: string; version?: number; updatedAt?: number } | null;
    if (p?.type === 'state_sync' && this.getMeta('webhook_url')) {
      // Author and message let receivers skip their own agent's edits.
      const last = this.sql
        .exec<{ author: string; message: string }>(
          'SELECT author, message FROM versions ORDER BY version DESC LIMIT 1',
        )
        .toArray()[0];
      this.fireWebhook('pokki.updated', {
        version: p.version,
        updatedAt: p.updatedAt,
        author: last?.author ?? null,
        message: last?.message ?? null,
      });
    }
    for (const ws of this.ctx.getWebSockets()) {
      if (excludeWs && ws === excludeWs) continue;
      try {
        ws.send(msg);
      } catch {
        // Ignore broken sockets; they will close shortly.
      }
    }
  }

  private getPeers(excludeWs?: WebSocket): PeerPresence[] {
    const peers: PeerPresence[] = [];
    for (const ws of this.ctx.getWebSockets()) {
      if (excludeWs && ws === excludeWs) continue;
      const att = ws.deserializeAttachment() as WsAttachment | null;
      if (att) {
        peers.push({
          clientId: att.clientId,
          name: att.name,
          color: att.color,
          role: att.role,
          listener: att.listener,
          cursor: att.cursor,
          docSelection: att.docSelection,
          sheetSelection: att.sheetSelection,
          slideState: att.slideState,
          focus: att.focus,
        });
      }
    }
    return peers;
  }

  private buildSummary(canEdit: boolean) {
    const id = this.getMeta('id')!;
    const type = this.getMeta('type') as ArtifactType;
    const title = this.getMeta('title') || 'Untitled';
    const createdAt = Number(this.getMeta('created_at') || '0');
    const version = Number(this.getMeta('current_version') || '1');
    const ownerId = this.getMeta('owner_id');
    const expiresAtRaw = this.getMeta('expires_at');
    const expiresAt = expiresAtRaw ? Number(expiresAtRaw) : null;
    const { data, updatedAt } = this.getCurrentState();
    const assets = this.getAllAssets();
    const comments = this.getAllComments();
    const unresolvedCommentCount = comments.filter((c) => !c.resolved && !c.parentId).length;
    const summary = cardSummary({
      version,
      summary: this.getMeta('summary'),
      summaryVersion: Number(this.getMeta('summary_version') || version),
      derived: deriveSummary(type, data),
    });

    return {
      id,
      type,
      title,
      summary,
      version,
      createdAt,
      updatedAt,
      data,
      assets,
      commentCount: comments.length,
      unresolvedCommentCount,
      canEdit,
      viewRev: Number(this.getMeta('view_rev') || '0'),
      expiresAt: expiresAt && Number.isFinite(expiresAt) ? expiresAt : null,
      ownerId: ownerId ?? null,
    };
  }

  async alarm(): Promise<void> {
    if (!this.isInitializedAndActive()) return;
    const expiresRaw = this.getMeta('expires_at');
    const expiresAt = Number(expiresRaw);
    if (expiresRaw && Number.isFinite(expiresAt) && Date.now() >= expiresAt && (await this.expire())) return;
    // A pokki.updated the throttle held back: send the latest state now.
    const pending = this.getMeta('webhook_pending');
    if (pending && Date.now() >= Number(this.getMeta('webhook_last_update_at') || '0') + WEBHOOK_THROTTLE_MS) {
      this.sql.exec("DELETE FROM meta WHERE key = 'webhook_pending'");
      this.fireWebhook('pokki.updated', JSON.parse(pending));
    }
    await this.scheduleAlarm();
  }

  // Deletes an expired pokki; false when its owner's plan now keeps pokkis for good.
  private async expire(): Promise<boolean> {
    const id = this.getMeta('id');
    if (id && this.env.DB) {
      // The current owner (D1 knows moves into workspaces) and the workspace's paid seats, if any.
      const row = await this.env.DB.prepare(
        `SELECT u.plan, u.plan_product_id, w.seats FROM pokkis p JOIN user u ON u.id = p.owner_id
         LEFT JOIN workspaces w ON w.id = p.workspace_id WHERE p.id = ?`,
      )
        .bind(id)
        .first<{ plan: string; plan_product_id: string | null; seats: number | null }>();
      // A plan that keeps pokkis for good (per the Polar catalog): drop the expiry instead.
      const catalog = row ? await getCatalog(this.env) : null;
      const plan = !row || !catalog
        ? null
        : Number(row.seats) > 0
          ? teamLimits(catalog, Number(row.seats))
          : planFor(catalog, { plan: row.plan, productId: row.plan_product_id });
      if (plan && plan.retentionDays === null) {
        await this.env.DB.prepare('UPDATE pokkis SET expires_at = NULL WHERE id = ?').bind(id).run();
        this.sql.exec('DELETE FROM meta WHERE key = ?', 'expires_at');
        return false;
      }
      // D1 first: if it fails the alarm throws and retries with the DO still intact.
      await this.env.DB.batch([
        this.env.DB.prepare('UPDATE pokkis SET deleted_at = ? WHERE id = ?').bind(Date.now(), id),
        this.env.DB.prepare('DELETE FROM pokki_edges WHERE parent_id = ? OR child_id = ?').bind(id, id),
        this.env.DB.prepare('DELETE FROM search_nodes WHERE pokki_id = ?').bind(id),
        this.env.DB.prepare('DELETE FROM pokki_grants WHERE pokki_id = ?').bind(id),
        this.env.DB.prepare('DELETE FROM design_links WHERE pokki_id = ? OR ds_id = ?').bind(id, id),
      ]);
    }

    const assetRows = this.sql.exec<{ r2_key: string }>('SELECT r2_key FROM assets').toArray();
    await this.env.MEDIA_BUCKET.delete([...assetRows.map((r) => r.r2_key), `previews/${id}.svg`]);
    for (const ws of this.ctx.getWebSockets()) {
      try {
        ws.close(1000, 'Pokki expired');
      } catch {
        // ignore
      }
    }
    this.wipe();
    this.setMeta('deleted', '1');
    return true;
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.headers.get('Upgrade')?.toLowerCase() === 'websocket' || path === '/ws') {
      return this.handleWebSocketUpgrade(request);
    }

    if (path !== '/init' && this.isInitializedAndActive()) {
      // --base on any write (X-Base-Version): refuse if the pokki moved past that version.
      const baseHeader = request.headers.get('X-Base-Version');
      if (baseHeader !== null && request.method !== 'GET' && (await this.canEditRequest(request))) {
        if (!/^\d+$/.test(baseHeader)) {
          return Response.json({ error: 'X-Base-Version must be a version number' }, { status: 400 });
        }
        // /patch and /ops check the base themselves: a find/replace the newer edits left alone still lands.
        const stale = path === '/patch' || path === '/ops' ? null : this.staleBase(Number(baseHeader));
        if (stale) return stale;
      }
      // Agent reads save pending live edits first, so the version they see includes them.
      if (path === '/get' && url.searchParams.get('saveLive') === '1' && (await this.canEditRequest(request))) {
        this.saveLiveEdits();
      }
    }

    if (path === '/init' && request.method === 'POST') {
      if (this.getMeta('initialized') === '1' || this.getMeta('deleted') === '1') {
        // A deleted pokki stays deleted: its id is never reused.
        return Response.json({ error: this.getMeta('deleted') === '1' ? 'Artifact was deleted' : 'Artifact already initialized' }, { status: 409 });
      }
      const body = (await request.json()) as {
        id: string;
        type: ArtifactType;
        title: string;
        data?: unknown;
        writeTokenHash: string;
        editSecretHash: string;
        ownerId?: string | null;
        expiresAt?: number | null;
        author?: string;
        message?: string;
        summary?: string;
      };

      const now = Date.now();
      const parsedData =
        body.data !== undefined
          ? parseArtifactData(body.type, body.data)
          : defaultArtifactData(body.type);
      const serialized = JSON.stringify(parsedData);

      this.wipe();

      this.setMeta('initialized', '1');
      this.setMeta('deleted', '0');
      this.setMeta('id', body.id);
      this.setMeta('type', body.type);
      this.setMeta('title', body.title);
      this.setSummary(body.summary, 1);
      this.setMeta('created_at', String(now));
      this.setMeta('current_version', '1');
      this.setMeta('write_token_hash', body.writeTokenHash);
      this.setMeta('edit_secret_hash', body.editSecretHash);
      if (body.ownerId) this.setMeta('owner_id', body.ownerId);
      if (typeof body.expiresAt === 'number' && Number.isFinite(body.expiresAt)) {
        this.setMeta('expires_at', String(body.expiresAt));
      }
      await this.scheduleAlarm();

      this.sql.exec(
        'INSERT INTO state_json (id, data, updated_at) VALUES (1, ?, ?)',
        serialized,
        now,
      );
      this.sql.exec(
        'INSERT INTO versions (version, message, author, state_json, created_at) VALUES (1, ?, ?, ?, ?)',
        body.message || 'Initial version',
        body.author || 'creator',
        serialized,
        now,
      );
      this.syncEdges(parsedData);
      this.syncCard();
      this.indexSearch();

      return Response.json(this.buildSummary(true), { status: 201 });
    }

    // Deleting twice is fine (C3): the worker still marks D1 deleted.
    if (path === '/delete' && request.method === 'POST' && this.getMeta('deleted') === '1') {
      return Response.json({ ok: true, alreadyDeleted: true });
    }

    if (!this.isInitializedAndActive()) {
      return Response.json({ error: 'Artifact not found' }, { status: 404 });
    }

    if (path === '/retention' && request.method === 'POST') {
      const body = (await request.json().catch(() => null)) as {
        expiresAt?: number | null;
      } | null;
      if (typeof body?.expiresAt === 'number' && Number.isFinite(body.expiresAt)) {
        this.setMeta('expires_at', String(body.expiresAt));
      } else {
        this.sql.exec('DELETE FROM meta WHERE key = ?', 'expires_at');
      }
      await this.scheduleAlarm();
      return Response.json({ ok: true, expiresAt: body?.expiresAt ?? null });
    }

    if (path === '/get' && request.method === 'GET') {
      this.retryDirtySyncs();
      const canEdit = await this.canEditRequest(request);
      return Response.json(this.buildSummary(canEdit));
    }

    if (path === '/update' && request.method === 'PATCH') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized: write token or edit secret required' }, { status: 403 });
      }
      const body = (await request.json()) as {
        title?: string;
        data?: unknown;
        author?: string;
        message?: string;
        baseVersion?: number;
        summary?: string;
      };
      const stale = this.staleBase(typeof body.baseVersion === 'number' ? body.baseVersion : undefined);
      if (stale) return stale;
      if (body.summary && body.data === undefined && !body.title) {
        // A summary describes the content; setting one alone is not a new version.
        this.setSummary(body.summary, Number(this.getMeta('current_version') || '1'));
        this.bumpViewRev(); // the cached agent view header shows the summary
        return Response.json(this.buildSummary(true));
      }
      const type = this.getMeta('type') as ArtifactType;
      const current = this.getCurrentState();
      const nextTitle = body.title?.trim() || this.getMeta('title') || 'Untitled';
      const nextData =
        body.data !== undefined ? parseArtifactData(type, body.data) : current.data;

      if (type === 'canvas') {
        const selfId = this.getMeta('id');
        if (
          selfId &&
          (nextData as CanvasData).nodes.some(
            (n) => n.kind === 'artifact' && n.artifactId.toLowerCase() === selfId.toLowerCase(),
          )
        ) {
          return Response.json({ error: 'Cannot link a canvas artifact to itself' }, { status: 400 });
        }
      }

      this.setMeta('title', nextTitle);
      if (body.summary) this.setSummary(body.summary, Number(this.getMeta('current_version') || '1') + 1);
      const { version, updatedAt } = this.persistNextVersion(
        nextData,
        body.author || 'agent',
        body.message || 'Updated artifact',
      );

      this.broadcastJson({
        type: 'state_sync',
        title: nextTitle,
        data: nextData,
        version,
        updatedAt,
      });

      return Response.json(this.buildSummary(true));
    }

    if (path === '/canvas/page' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'canvas') {
        return Response.json({ error: 'Not a canvas artifact' }, { status: 400 });
      }
      const body = (await request.json()) as { page: unknown; author?: string; message?: string };
      const page = CanvasPageSchema.parse(body.page);
      const canvas = CanvasDataSchema.parse(this.getCurrentState().data);
      const idx = canvas.pages.findIndex((p) => p.id === page.id);
      if (idx >= 0) {
        canvas.pages[idx] = page;
      } else {
        canvas.pages.push(page);
      }

      const { version, updatedAt } = this.persistNextVersion(
        canvas,
        body.author || 'agent',
        body.message || `Upsert page "${page.title}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: canvas,
        version,
        updatedAt,
      });
      return Response.json({ page, artifact: this.buildSummary(true) });
    }

    if (path === '/canvas/node' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'canvas') {
        return Response.json({ error: 'Not a canvas artifact' }, { status: 400 });
      }
      const body = (await request.json()) as { node: unknown; author?: string; message?: string };
      const node = CanvasNodeSchema.parse(body.node);
      const selfId = this.getMeta('id');
      if (
        node.kind === 'artifact' &&
        selfId &&
        node.artifactId.toLowerCase() === selfId.toLowerCase()
      ) {
        return Response.json({ error: 'Cannot link a canvas artifact to itself' }, { status: 400 });
      }
      const canvas = CanvasDataSchema.parse(this.getCurrentState().data);
      const idx = canvas.nodes.findIndex((n) => n.id === node.id);
      if (idx >= 0) {
        canvas.nodes[idx] = node;
      } else {
        canvas.nodes.push(node);
      }

      const { version, updatedAt } = this.persistNextVersion(
        canvas,
        body.author || 'agent',
        body.message || `Upsert ${node.kind} node "${node.title || node.id}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: canvas,
        version,
        updatedAt,
      });
      return Response.json({ node, artifact: this.buildSummary(true) });
    }

    if (path.startsWith('/canvas/node/') && request.method === 'DELETE') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'canvas') {
        return Response.json({ error: 'Not a canvas artifact' }, { status: 400 });
      }
      const nodeId = decodeURIComponent(path.slice('/canvas/node/'.length));
      const canvas = CanvasDataSchema.parse(this.getCurrentState().data);
      const before = canvas.nodes.length;
      canvas.nodes = canvas.nodes.filter((n) => n.id !== nodeId);
      canvas.edges = canvas.edges.filter((e) => e.source !== nodeId && e.target !== nodeId);
      if (canvas.nodes.length === before) {
        return Response.json({ error: 'Node not found' }, { status: 404 });
      }
      const { version, updatedAt } = this.persistNextVersion(
        canvas,
        'agent',
        `Remove node ${nodeId}`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: canvas,
        version,
        updatedAt,
      });
      return Response.json({ ok: true, artifact: this.buildSummary(true) });
    }

    if (path === '/canvas/edge' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'canvas') {
        return Response.json({ error: 'Not a canvas artifact' }, { status: 400 });
      }
      const body = (await request.json()) as { edge: unknown; author?: string; message?: string };
      const edge = CanvasEdgeSchema.parse(body.edge);
      const canvas = CanvasDataSchema.parse(this.getCurrentState().data);
      const idx = canvas.edges.findIndex((e) => e.id === edge.id);
      if (idx >= 0) {
        canvas.edges[idx] = edge;
      } else {
        canvas.edges.push(edge);
      }

      const { version, updatedAt } = this.persistNextVersion(
        canvas,
        body.author || 'agent',
        body.message || `Connect ${edge.source} -> ${edge.target}`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: canvas,
        version,
        updatedAt,
      });
      return Response.json({ edge, artifact: this.buildSummary(true) });
    }

    if (path === '/canvas/sub-secret' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'canvas') {
        return Response.json({ error: 'Not a canvas artifact' }, { status: 400 });
      }
      const body = (await request.json().catch(() => null)) as {
        childId?: string;
        editSecret?: string;
        writeToken?: string;
      } | null;
      if (!body?.childId || !body.editSecret || !body.writeToken) {
        return Response.json({ error: 'Missing sub-artifact secret payload' }, { status: 400 });
      }
      this.sql.exec(
        'INSERT INTO sub_artifact_secrets (child_id, edit_secret, write_token, created_at) VALUES (?, ?, ?, ?) ON CONFLICT(child_id) DO UPDATE SET edit_secret = excluded.edit_secret, write_token = excluded.write_token',
        body.childId,
        body.editSecret,
        body.writeToken,
        Date.now(),
      );
      return Response.json({ ok: true });
    }

    if (path === '/canvas/sub-secrets' && request.method === 'GET') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'canvas') {
        return Response.json({ error: 'Not a canvas artifact' }, { status: 400 });
      }
      const rows = this.sql
        .exec<{ child_id: string; edit_secret: string }>(
          'SELECT child_id, edit_secret FROM sub_artifact_secrets',
        )
        .toArray();
      const secrets: Record<string, string> = {};
      for (const row of rows) {
        secrets[row.child_id] = row.edit_secret;
      }
      return Response.json({ secrets });
    }

    if (path === '/doc/markdown' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'doc') {
        return Response.json({ error: 'Not a doc artifact' }, { status: 400 });
      }
      const parsed = DocUpdateMarkdownRequestSchema.parse(await request.json());
      const stale = this.staleBase(parsed.baseVersion);
      if (stale) return stale;
      const doc = DocDataSchema.parse(this.getCurrentState().data);
      const nextMarkdown =
        parsed.mode === 'append' && doc.markdown
          ? `${doc.markdown.replace(/\s+$/, '')}\n\n${parsed.markdown}`
          : parsed.markdown;
      const nextDoc: typeof doc = { markdown: nextMarkdown };
      const { version, updatedAt } = this.persistNextVersion(
        nextDoc,
        parsed.author || 'agent',
        parsed.message || (parsed.mode === 'append' ? 'Appended markdown' : 'Updated document'),
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: nextDoc,
        version,
        updatedAt,
      });
      return Response.json({ artifact: this.buildSummary(true) });
    }

    // Backfill (and repair) of this canvas's rows in pokki_edges; reached only via the admin route.
    if (path === '/edges/sync' && request.method === 'POST') {
      if (this.getMeta('type') === 'canvas') {
        this.setMeta('edges_synced', '');
        await this.syncEdges(this.getCurrentState().data);
      }
      // The same backfill refreshes the card and fills the search index (and rebuilds it after an
      // export). It is not a change, so it must not write a feed event.
      this.setMeta('card_synced', '');
      this.syncCard();
      this.setMeta('feed_version', this.getMeta('current_version') || '1');
      this.sql.exec('DELETE FROM search_hashes');
      await this.indexSearch();
      return Response.json({ ok: true });
    }

    if (path === '/asks' && request.method === 'GET') {
      const role = request.headers.get(ASKER_ROLE_HEADER);
      if (!this.mayAsk(role) && !(await this.checkWriteToken(request))) {
        return Response.json({ error: 'Only the owner and their agent can read asks' }, { status: 403 });
      }
      const thread = url.searchParams.get('thread') || undefined;
      return Response.json({
        messages: this.getAsks(thread),
        editorsMayAsk: this.getMeta('ask_editors') === '1',
        listeners: this.getPeers().filter((p) => p.listener).map((p) => p.listener),
      });
    }

    if (path === '/asks' && request.method === 'POST') {
      const role = request.headers.get(ASKER_ROLE_HEADER);
      if (!this.mayAsk(role)) {
        return Response.json(
          { error: 'Only the owner (or editors, when the owner allows it) can ask the agent', code: 'ASK_FORBIDDEN' },
          { status: 403 },
        );
      }
      const parsed = CreateAskRequestSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return Response.json({ error: 'Invalid ask', details: parsed.error.flatten() }, { status: 400 });
      const verified = decodeVerifiedUser(request.headers.get(VERIFIED_USER_HEADER));
      const seq = Number(this.getMeta('ask_seq') || '0') + 1;
      this.setMeta('ask_seq', String(seq));
      const message = this.addAsk(
        `a${seq}`,
        verified?.name ?? (role === 'owner' ? 'Owner' : 'Editor'),
        role,
        parsed.data.body,
        parsed.data.context || null,
      );
      return Response.json({ message, delivery: this.deliverAsk(message) });
    }

    const replyMatch = path.match(/^\/asks\/([a-z0-9]+)\/replies$/);
    if (replyMatch && request.method === 'POST') {
      const threadId = replyMatch[1]!;
      const verified = decodeVerifiedUser(request.headers.get(VERIFIED_USER_HEADER));
      const role = request.headers.get(ASKER_ROLE_HEADER);
      // People reply as themselves; the agent replies with the write token or the owner's CLI login.
      let label: AskRole | null = null;
      if (verified?.method === 'session') label = this.mayAsk(role) ? role : null;
      else if (await this.checkWriteToken(request)) label = 'agent';
      else if (verified && role === 'owner') label = 'agent'; // CLI login or MCP connector
      if (!label) return Response.json({ error: 'Not allowed to reply in this thread' }, { status: 403 });
      // Checked after access, so outsiders cannot probe which threads exist.
      if (!this.getAsks(threadId).length) return Response.json({ error: `No ask thread ${threadId}` }, { status: 404 });
      const parsed = ReplyAskRequestSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return Response.json({ error: 'Invalid reply', details: parsed.error.flatten() }, { status: 400 });
      const sender = verified?.name ?? 'Agent';
      const reply = this.addAsk(threadId, sender, label, parsed.data.body, null);
      return Response.json({ message: reply, delivery: label === 'agent' ? undefined : this.deliverAsk(reply) });
    }

    if (path === '/asks/settings' && request.method === 'POST') {
      if (request.headers.get(ASKER_ROLE_HEADER) !== 'owner') {
        return Response.json({ error: 'Only the owner can change who may ask' }, { status: 403 });
      }
      const parsed = AskSettingsRequestSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return Response.json({ error: 'Invalid settings' }, { status: 400 });
      this.setMeta('ask_editors', parsed.data.editorsMayAsk ? '1' : '0');
      // Connected pages show or hide the Ask button without a reload.
      for (const ws of this.ctx.getWebSockets()) {
        const att = ws.deserializeAttachment() as WsAttachment | null;
        if (att?.askRole !== 'editor') continue;
        try {
          ws.send(JSON.stringify({ type: 'may_ask', mayAsk: parsed.data.editorsMayAsk }));
        } catch {
          // closing socket
        }
      }
      return Response.json({ editorsMayAsk: parsed.data.editorsMayAsk });
    }

    if (path === '/ops' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      const parsed = OpsRequestSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) {
        return Response.json({ ...opsPayloadError(parsed.error), details: parsed.error.flatten() }, { status: 400 });
      }
      const type = this.getMeta('type') as ArtifactType;
      const finds = parsed.data.ops.every((o) => o.op === 'replace' && !o.all && !o.pointer)
        ? parsed.data.ops.map((o) => (o as { find: string }).find)
        : [];
      const base = parsed.data.base ?? headerBase(request);
      const mergedOver = this.targetsUntouched(base, finds, (d) => editableText(type, d)) ? base : undefined;
      const stale = mergedOver ? null : this.staleBase(base);
      if (stale) return stale;
      const current = this.getCurrentState().data;
      const escapeToken = (s: string) => s.replace(/~/g, '~0').replace(/\//g, '~1');
      const textPointer =
        type === 'doc' ? '/markdown' : type === 'app' ? `/files/${escapeToken((current as AppData).entryFile)}/content` : undefined;
      const applied = applyEditOps(current, parsed.data.ops, textPointer);
      if (!applied.ok) {
        const at = applied.index === null ? '' : `op ${applied.index} (${parsed.data.ops[applied.index]!.op}): `;
        return Response.json({ error: `${at}${applied.error}`, opIndex: applied.index }, { status: 400 });
      }
      let next: ArtifactData;
      try {
        next = parseArtifactData(type, applied.data);
      } catch (err) {
        const issue = (err as { errors?: Array<{ path: (string | number)[]; message: string }> }).errors?.[0];
        const where = issue ? `/${issue.path.join('/')}: ${issue.message}` : 'invalid';
        return Response.json({ error: `the result is not valid ${type} data (${where})` }, { status: 400 });
      }
      const selfId = this.getMeta('id')?.toLowerCase();
      if (type === 'canvas' && (next as CanvasData).nodes.some((n) => n.kind === 'artifact' && n.artifactId.toLowerCase() === selfId)) {
        return Response.json({ error: 'Cannot link a canvas artifact to itself' }, { status: 400 });
      }
      if (type === 'canvas') {
        // An edit may not leave an edge pointing at a node it removed (older data may already have some).
        const dangling = (d: CanvasData) => {
          const ids = new Set(d.nodes.map((x) => x.id));
          return new Set(d.edges.filter((e) => !ids.has(e.source) || !ids.has(e.target)).map((e) => e.id));
        };
        const before = dangling(current as CanvasData);
        const added = [...dangling(next as CanvasData)].filter((id) => !before.has(id));
        if (added.length) {
          return Response.json({ error: `edge ${added[0]} would point at a removed node; remove the edge too` }, { status: 400 });
        }
      }
      const n = parsed.data.ops.length;
      const { version, updatedAt } = this.persistNextVersion(
        next,
        parsed.data.author || 'agent',
        parsed.data.message || `Applied ${n} edit${n === 1 ? '' : 's'}`,
      );
      this.broadcastJson({ type: 'state_sync', title: this.getMeta('title'), data: next, version, updatedAt });
      return Response.json({ version, mergedOver });
    }

    if (path === '/suggestions' && request.method === 'GET') {
      return Response.json({ suggestions: this.getSuggestions() });
    }

    if (path === '/suggestions' && request.method === 'POST') {
      // Commenters and up (role set by the worker), or anyone holding edit rights (agents' write tokens).
      const role = request.headers.get(ASKER_ROLE_HEADER);
      const hasWriteToken = await this.checkWriteToken(request);
      const hasEditSecret = await this.checkEditSecret(request.headers.get('X-Edit-Secret'));
      if (!hasWriteToken && !hasEditSecret && !['owner', 'editor', 'commenter'].includes(role ?? '')) {
        return Response.json({ error: 'Only commenters and editors can suggest edits', code: 'SUGGEST_FORBIDDEN' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'doc') return Response.json({ error: 'Suggestions work on doc pokkis' }, { status: 400 });
      const parsed = CreateSuggestionRequestSchema.safeParse(await request.json().catch(() => null));
      if (!parsed.success) return Response.json({ error: 'Invalid suggestion', details: parsed.error.flatten() }, { status: 400 });
      const baseVersion = this.saveLiveEdits();
      const doc = DocDataSchema.parse(this.getCurrentState().data);
      const check = applyTextPatch(doc.markdown, parsed.data.find, parsed.data.replace);
      if (!check.ok) return Response.json({ error: check.error, matches: check.count }, { status: 409 });
      const identity = resolveCommentIdentity({
        verified: decodeVerifiedUser(request.headers.get(VERIFIED_USER_HEADER)),
        hasWriteToken,
        hasEditSecret,
        requestedAuthor: parsed.data.author,
      });
      const suggestion: Suggestion = { id: crypto.randomUUID(), author: identity.author, role: identity.role, find: parsed.data.find, replace: parsed.data.replace, baseVersion, createdAt: Date.now() };
      this.sql.exec(
        'INSERT INTO suggestions (id, author, role, find, replace, base_version, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        suggestion.id, suggestion.author, suggestion.role, suggestion.find, suggestion.replace, baseVersion, suggestion.createdAt,
      );
      this.syncSuggestions();
      return Response.json({ suggestion }, { status: 201 });
    }

    const suggestionAction = /^\/suggestions\/([^/]+)\/(accept|reject)$/.exec(path);
    if (suggestionAction && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) return Response.json({ error: 'Only editors can accept or reject suggestions' }, { status: 403 });
      const s = this.getSuggestions().find((x) => x.id === decodeURIComponent(suggestionAction[1]!));
      if (!s) return Response.json({ error: 'Suggestion not found' }, { status: 404 });
      if (suggestionAction[2] === 'reject') {
        this.sql.exec('DELETE FROM suggestions WHERE id = ?', s.id);
        return Response.json({ suggestions: this.syncSuggestions() });
      }
      this.saveLiveEdits();
      const doc = DocDataSchema.parse(this.getCurrentState().data);
      const res = applyTextPatch(doc.markdown, s.find, s.replace);
      // The suggested text changed since it was made: show what changed, like any stale write.
      if (!res.ok) return this.staleBase(s.baseVersion) ?? Response.json({ error: `Suggested text is gone: ${res.error}`, code: 'VERSION_CONFLICT' }, { status: 409 });
      const next = { markdown: res.text };
      const { version, updatedAt } = this.persistNextVersion(next, s.author, `Accepted suggestion by ${s.author}`);
      this.sql.exec('DELETE FROM suggestions WHERE id = ?', s.id);
      this.broadcastJson({ type: 'state_sync', title: this.getMeta('title'), data: next, version, updatedAt });
      return Response.json({ version, suggestions: this.syncSuggestions() });
    }

    if (path === '/patch' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      const parsed = PatchRequestSchema.parse(await request.json());
      const type = this.getMeta('type');
      const base = parsed.baseVersion ?? headerBase(request);
      const mergedOver =
        parsed.find && !parsed.all && !parsed.range && !parsed.suggest &&
        this.targetsUntouched(base, [parsed.find], (d) => editableText(type, d, parsed.file))
          ? base
          : undefined;
      const stale = mergedOver ? null : this.staleBase(base);
      if (stale) return stale;
      let next: ArtifactData;
      let count: number;
      let target: string;
      if (parsed.range) {
        // A picked element's source lines (data-pk-loc): an app file, a canvas HTML node or an HTML slide.
        const loc = parseLoc(parsed.range)!;
        const data = structuredClone(this.getCurrentState().data) as ArtifactData;
        let holder: { get: () => string; set: (s: string) => void } | null = null;
        if (type === 'app') {
          const file = (data as AppData).files.find((f) => f.path.replace(/^\.\//, '') === loc.filePath.replace(/^\.\//, ''));
          if (file) holder = { get: () => file.content, set: (s) => (file.content = s) };
        } else if (type === 'canvas' && loc.filePath.startsWith('node-')) {
          const node = (data as CanvasData).nodes.find((n) => n.id === loc.filePath.slice(5) && n.kind === 'html');
          if (node && node.kind === 'html') holder = { get: () => node.html, set: (s) => (node.html = s) };
        } else if (type === 'slides' && loc.filePath.startsWith('slide-')) {
          const slide = (data as SlidesData).slides.find((s) => s.id === loc.filePath.slice(6) && typeof s.html === 'string');
          if (slide) holder = { get: () => slide.html!, set: (s) => (slide.html = s) };
        }
        if (!holder) return Response.json({ error: `No HTML source "${loc.filePath}" in this pokki` }, { status: 404 });
        const res = replaceLines(holder.get(), loc.lineStart, loc.lineEnd, parsed.replace);
        if (!res.ok) return Response.json({ error: res.error }, { status: 409 });
        holder.set(res.text);
        next = data;
        count = 1;
        target = parsed.range;
      } else if (type === 'doc') {
        const doc = DocDataSchema.parse(this.getCurrentState().data);
        const res = applyTextPatch(doc.markdown, parsed.find!, parsed.replace, parsed.all);
        if (!res.ok) return Response.json({ error: res.error, matches: res.count }, { status: 409 });
        next = { markdown: res.text };
        count = res.count;
        target = 'document';
      } else if (type === 'app') {
        const app = AppDataSchema.parse(this.getCurrentState().data);
        target = (parsed.file || app.entryFile).replace(/^\.\//, '');
        const idx = app.files.findIndex((f) => f.path.replace(/^\.\//, '') === target);
        if (idx < 0) return Response.json({ error: `No file "${target}"` }, { status: 404 });
        const res = applyTextPatch(app.files[idx]!.content, parsed.find!, parsed.replace, parsed.all);
        if (!res.ok) return Response.json({ error: res.error, matches: res.count }, { status: 409 });
        app.files[idx] = { ...app.files[idx]!, content: res.text };
        next = app;
        count = res.count;
      } else {
        return Response.json({ error: 'patch works on doc and app pokkis' }, { status: 400 });
      }
      const { version, updatedAt } = this.persistNextVersion(
        next,
        parsed.author || 'agent',
        parsed.message || `Patched ${target} (${count} replacement${count === 1 ? '' : 's'})`,
      );
      this.broadcastJson({ type: 'state_sync', title: this.getMeta('title'), data: next, version, updatedAt });
      return Response.json({ replacements: count, version, mergedOver, artifact: this.buildSummary(true) });
    }

    if (path === '/sheet/cells' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'sheet') {
        return Response.json({ error: 'Not a sheet artifact' }, { status: 400 });
      }
      const parsed = SheetUpdateCellsRequestSchema.parse(await request.json());
      const sheetData: SheetData = SheetDataSchema.parse(this.getCurrentState().data);
      let tab = sheetData.sheets.find(
        (s) =>
          (parsed.sheetId && s.id === parsed.sheetId) ||
          s.name.toLowerCase() === parsed.sheetName.toLowerCase(),
      );
      if (!tab) {
        tab = {
          id: parsed.sheetId || `sheet-${Date.now().toString(36)}`,
          name: parsed.sheetName,
          cells: {},
        };
        sheetData.sheets.push(tab);
      } else if (parsed.sheetName) {
        tab.name = parsed.sheetName;
      }
      for (const [cellKey, cellVal] of Object.entries(parsed.cells)) {
        const cleanKey = cellKey.trim().toUpperCase();
        if (cellVal.v === undefined && cellVal.f === undefined && !cellVal.s) {
          delete tab.cells[cleanKey];
        } else {
          tab.cells[cleanKey] = cellVal;
        }
      }
      if (parsed.columnWidths) {
        tab.columnWidths = { ...(tab.columnWidths || {}), ...parsed.columnWidths };
      }

      const { version, updatedAt } = this.persistNextVersion(
        sheetData,
        parsed.author || 'agent',
        parsed.message || `Updated ${Object.keys(parsed.cells).length} cell(s) in "${tab.name}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: sheetData,
        version,
        updatedAt,
      });
      return Response.json({ sheet: tab, artifact: this.buildSummary(true) });
    }

    if (path === '/slides' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'slides') {
        return Response.json({ error: 'Not a slides artifact' }, { status: 400 });
      }
      const parsed = SlidesUpsertSlideRequestSchema.parse(await request.json());
      const slidesData: SlidesData = SlidesDataSchema.parse(this.getCurrentState().data);
      if (parsed.theme) {
        slidesData.theme = parsed.theme;
      }
      const idx = slidesData.slides.findIndex((s) => s.id === parsed.slide.id);
      if (idx >= 0) {
        slidesData.slides[idx] = parsed.slide;
      } else if (parsed.index !== undefined && parsed.index <= slidesData.slides.length) {
        slidesData.slides.splice(parsed.index, 0, parsed.slide);
      } else {
        slidesData.slides.push(parsed.slide);
      }

      const { version, updatedAt } = this.persistNextVersion(
        slidesData,
        parsed.author || 'agent',
        parsed.message || `Upsert slide "${parsed.slide.title || parsed.slide.id}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: slidesData,
        version,
        updatedAt,
      });
      return Response.json({ slide: parsed.slide, artifact: this.buildSummary(true) });
    }

    if (path.startsWith('/slides/') && request.method === 'DELETE') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'slides') {
        return Response.json({ error: 'Not a slides artifact' }, { status: 400 });
      }
      const slideId = decodeURIComponent(path.slice('/slides/'.length));
      const slidesData: SlidesData = SlidesDataSchema.parse(this.getCurrentState().data);
      const before = slidesData.slides.length;
      slidesData.slides = slidesData.slides.filter((s) => s.id !== slideId);
      if (slidesData.slides.length === before) {
        return Response.json({ error: 'Slide not found' }, { status: 404 });
      }
      const { version, updatedAt } = this.persistNextVersion(
        slidesData,
        'agent',
        `Remove slide ${slideId}`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: slidesData,
        version,
        updatedAt,
      });
      return Response.json({ ok: true, artifact: this.buildSummary(true) });
    }

    if (path === '/app/file' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'app') {
        return Response.json({ error: 'Not an app artifact' }, { status: 400 });
      }
      const parsed = AppUpsertFileRequestSchema.parse(await request.json());
      const appData: AppData = AppDataSchema.parse(this.getCurrentState().data);
      const idx = appData.files.findIndex((f) => f.path === parsed.file.path);
      if (idx >= 0) {
        appData.files[idx] = parsed.file;
      } else {
        appData.files.push(parsed.file);
      }
      if (parsed.entryFile) appData.entryFile = parsed.entryFile;
      if (parsed.activePresetId) appData.activePresetId = parsed.activePresetId;
      const { version, updatedAt } = this.persistNextVersion(
        appData,
        parsed.author || 'agent',
        parsed.message || `Upsert app file "${parsed.file.path}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: appData,
        version,
        updatedAt,
      });
      return Response.json({ file: parsed.file, artifact: this.buildSummary(true) });
    }

    if (path === '/dashboard/widget' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'dashboard') {
        return Response.json({ error: 'Not a dashboard artifact' }, { status: 400 });
      }
      const parsed = DashboardUpsertWidgetRequestSchema.parse(await request.json());
      const dash: DashboardData = DashboardDataSchema.parse(this.getCurrentState().data);
      if (parsed.dataset) {
        const dsIdx = dash.datasets.findIndex((d) => d.id === parsed.dataset!.id);
        if (dsIdx >= 0) dash.datasets[dsIdx] = parsed.dataset;
        else dash.datasets.push(parsed.dataset);
      }
      const wIdx = dash.widgets.findIndex((w) => w.id === parsed.widget.id);
      if (wIdx >= 0) dash.widgets[wIdx] = parsed.widget;
      else dash.widgets.push(parsed.widget);
      const { version, updatedAt } = this.persistNextVersion(
        dash,
        parsed.author || 'agent',
        parsed.message || `Upsert dashboard widget "${parsed.widget.title || parsed.widget.id}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: dash,
        version,
        updatedAt,
      });
      return Response.json({ widget: parsed.widget, artifact: this.buildSummary(true) });
    }

    if (path === '/review/file' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'review') {
        return Response.json({ error: 'Not a review artifact' }, { status: 400 });
      }
      const parsed = ReviewUpsertFileRequestSchema.parse(await request.json());
      const rev: ReviewData = ReviewDataSchema.parse(this.getCurrentState().data);
      const fIdx = rev.files.findIndex((f) => f.path === parsed.file.path);
      const filesChanged = fIdx < 0 || JSON.stringify(rev.files[fIdx]) !== JSON.stringify(parsed.file);
      if (fIdx >= 0) rev.files[fIdx] = parsed.file;
      else rev.files.push(parsed.file);
      if (parsed.step) {
        const sIdx = rev.steps.findIndex((s) => s.id === parsed.step!.id);
        if (sIdx >= 0) rev.steps[sIdx] = parsed.step;
        else rev.steps.push(parsed.step);
      }
      if (parsed.status) rev.status = parsed.status;
      // An approval covers the files that were approved; new or changed files need review again.
      else if (rev.status === 'approved' && filesChanged) rev.status = 'in_review';
      const { version, updatedAt } = this.persistNextVersion(
        rev,
        parsed.author || 'agent',
        parsed.message || `Upsert review file "${parsed.file.path}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: rev,
        version,
        updatedAt,
      });
      return Response.json({ file: parsed.file, artifact: this.buildSummary(true) });
    }

    // Edit rights only, for worker routes that write elsewhere (a design system link lives in D1).
    if (path === '/can-edit' && request.method === 'POST') {
      return (await this.canEditRequest(request))
        ? Response.json({ ok: true })
        : Response.json({ error: 'Unauthorized: edit rights required' }, { status: 403 });
    }

    if (path === '/board/card' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'board') {
        return Response.json({ error: 'Not a board artifact' }, { status: 400 });
      }
      const parsed = BoardUpsertCardRequestSchema.parse(await request.json());
      const board: BoardData = BoardDataSchema.parse(this.getCurrentState().data);
      const idx = board.cards.findIndex((c) => c.id === parsed.card.id);
      if (idx >= 0) board.cards[idx] = parsed.card;
      else board.cards.push(parsed.card);
      const { version, updatedAt } = this.persistNextVersion(
        board,
        parsed.author || 'agent',
        parsed.message || `Upsert board card "${parsed.card.title}"`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: board,
        version,
        updatedAt,
      });
      return Response.json({ card: parsed.card, artifact: this.buildSummary(true) });
    }

    if (path === '/board/move' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'board') {
        return Response.json({ error: 'Not a board artifact' }, { status: 400 });
      }
      const parsed = BoardMoveCardRequestSchema.parse(await request.json());
      const board: BoardData = BoardDataSchema.parse(this.getCurrentState().data);
      const card = board.cards.find((c) => c.id === parsed.cardId);
      if (!card) {
        return Response.json({ error: 'Card not found' }, { status: 404 });
      }
      card.columnId = parsed.columnId;
      if (parsed.order !== undefined) card.order = parsed.order;
      const { version, updatedAt } = this.persistNextVersion(
        board,
        parsed.author || 'agent',
        parsed.message || `Moved card "${card.title}" to ${parsed.columnId}`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: board,
        version,
        updatedAt,
      });
      return Response.json({ card, artifact: this.buildSummary(true) });
    }

    if (path === '/form/responses' && request.method === 'GET') {
      if (this.getMeta('type') !== 'form') {
        return Response.json({ error: 'Not a form artifact' }, { status: 400 });
      }
      return Response.json({ responses: this.getAllFormResponses() });
    }

    if (path === '/form/responses' && request.method === 'POST') {
      if (this.getMeta('type') !== 'form') {
        return Response.json({ error: 'Not a form artifact' }, { status: 400 });
      }
      const formData: FormData = FormDataSchema.parse(this.getCurrentState().data);
      if (formData.closed) {
        return Response.json({ error: 'This form is closed to new responses' }, { status: 403 });
      }
      const parsed = FormSubmitResponseRequestSchema.parse(await request.json());
      const respondent = parsed.respondent.trim() || 'Anonymous';
      // A sign-off is one per named person; names are typed, so Anonymous is never deduplicated.
      if (
        formData.mode === 'signoff' &&
        respondent !== 'Anonymous' &&
        this.sql.exec('SELECT 1 FROM form_responses WHERE lower(respondent) = lower(?)', respondent).toArray().length
      ) {
        return Response.json({ error: `${respondent} already responded`, code: 'ALREADY_RESPONDED' }, { status: 409 });
      }
      const id = crypto.randomUUID();
      const createdAt = Date.now();
      this.sql.exec(
        'INSERT INTO form_responses (id, respondent, answers_json, created_at) VALUES (?, ?, ?, ?)',
        id,
        respondent,
        JSON.stringify(parsed.answers),
        createdAt,
      );
      this.bumpViewRev();
      const responses = this.getAllFormResponses();
      const created = responses.find((r) => r.id === id)!;
      this.broadcastJson({ type: 'form_responses_sync', responses });
      return Response.json({ response: created, responses }, { status: 201 });
    }

    if (path === '/form/responses' && request.method === 'DELETE') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (this.getMeta('type') !== 'form') {
        return Response.json({ error: 'Not a form artifact' }, { status: 400 });
      }
      this.sql.exec('DELETE FROM form_responses');
      this.bumpViewRev();
      this.broadcastJson({ type: 'form_responses_sync', responses: [] });
      return Response.json({ ok: true, responses: [] });
    }

    if (path === '/assets' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      const asset = (await request.json()) as AssetMeta & { r2Key: string };
      this.sql.exec(
        'INSERT INTO assets (id, r2_key, filename, mime_type, size_bytes, sha256, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        asset.id,
        asset.r2Key,
        asset.filename,
        asset.mimeType,
        asset.sizeBytes,
        asset.sha256,
        asset.createdAt,
      );
      return Response.json({ asset }, { status: 201 });
    }

    if (path.startsWith('/assets/') && request.method === 'GET') {
      const assetId = decodeURIComponent(path.slice('/assets/'.length));
      const rows = this.sql
        .exec<{
          id: string;
          r2_key: string;
          filename: string;
          mime_type: string;
          size_bytes: number;
          sha256: string;
          created_at: number;
        }>('SELECT * FROM assets WHERE id = ?', assetId)
        .toArray();
      if (rows.length === 0) {
        return Response.json({ error: 'Asset not found' }, { status: 404 });
      }
      const row = rows[0];
      return Response.json({
        id: row.id,
        r2Key: row.r2_key,
        filename: row.filename,
        mimeType: row.mime_type,
        sizeBytes: row.size_bytes,
        sha256: row.sha256,
        createdAt: row.created_at,
      });
    }

    if (path === '/versions' && request.method === 'GET') {
      const versions = this.sql
        .exec<VersionSummary>(
          'SELECT version, message, author, created_at as createdAt FROM versions ORDER BY version DESC',
        )
        .toArray();
      return Response.json({ versions });
    }

    // A design system's tokens as CSS, latest or one version: only the token export, which is what
    // consumers wear, never the rest of an old version.
    if (path === '/tokens-css' && request.method === 'GET') {
      if (this.getMeta('type') !== 'design-system') return Response.json({ error: 'Not a design system' }, { status: 404 });
      const pinned = url.searchParams.get('v');
      let state: unknown = this.getCurrentState().data;
      if (pinned) {
        const v = Number(pinned);
        const json = Number.isInteger(v) && v > 0 ? this.versionState(v) : undefined;
        if (!json) return Response.json({ error: `No version ${pinned}` }, { status: 404 });
        state = JSON.parse(json);
      }
      const ds = DesignSystemDataSchema.safeParse(state);
      if (!ds.success) return Response.json({ error: 'Stored tokens do not parse' }, { status: 500 });
      return new Response(tokensCss(ds.data), { headers: { 'Content-Type': 'text/css; charset=utf-8' } });
    }

    if (path.startsWith('/versions/') && request.method === 'GET') {
      // Old versions can hold content that was since removed: only editors may read them.
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Reading old versions needs edit rights' }, { status: 403 });
      }
      const v = Number(path.slice('/versions/'.length));
      const row = Number.isInteger(v)
        ? this.sql.exec<{ state_json: string }>('SELECT state_json FROM versions WHERE version = ?', v).toArray()[0]
        : undefined;
      if (!row) return Response.json({ error: `No version ${path.slice('/versions/'.length)}` }, { status: 404 });
      return Response.json({ version: v, data: JSON.parse(row.state_json) });
    }

    if (path.startsWith('/versions/') && path.endsWith('/restore') && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      const verStr = path.slice('/versions/'.length, -'/restore'.length);
      const targetVersion = Number(verStr);
      if (!Number.isInteger(targetVersion) || targetVersion < 1) {
        return Response.json({ error: 'Invalid version' }, { status: 400 });
      }
      const rows = this.sql
        .exec<{ state_json: string }>(
          'SELECT state_json FROM versions WHERE version = ?',
          targetVersion,
        )
        .toArray();
      if (rows.length === 0) {
        return Response.json({ error: 'Version not found' }, { status: 404 });
      }
      const body = (await request.json().catch(() => ({}))) as { author?: string };
      const restoredData = JSON.parse(rows[0].state_json) as ArtifactData;
      const { version, updatedAt } = this.persistNextVersion(
        restoredData,
        body.author || 'user',
        `Restored from v${targetVersion}`,
      );
      this.broadcastJson({
        type: 'state_sync',
        title: this.getMeta('title'),
        data: restoredData,
        version,
        updatedAt,
      });
      return Response.json(this.buildSummary(true));
    }

    if (path === '/comments' && request.method === 'GET') {
      const unresolvedOnly = url.searchParams.get('unresolved') === '1';
      let comments = this.getAllComments();
      if (unresolvedOnly) {
        comments = comments.filter((c) => !c.resolved);
      }
      return Response.json({ comments });
    }

    if (path === '/comments' && request.method === 'POST') {
      const parsed = CreateCommentRequestSchema.parse(await request.json());
      if (parsed.parentId) {
        const parent = this.sql.exec<{ parent_id: string | null }>('SELECT parent_id FROM comments WHERE id = ?', parsed.parentId).toArray()[0];
        if (!parent || parent.parent_id) {
          return Response.json({ error: 'parentId must name an existing top-level comment' }, { status: 400 });
        }
      }
      const identity = resolveCommentIdentity({
        verified: decodeVerifiedUser(request.headers.get(VERIFIED_USER_HEADER)),
        hasWriteToken: await this.checkWriteToken(request),
        hasEditSecret: await this.checkEditSecret(request.headers.get('X-Edit-Secret')),
        requestedAuthor: parsed.author,
      });
      const id = crypto.randomUUID();
      const now = Date.now();
      this.sql.exec(
        'INSERT INTO comments (id, author, role, body, anchor_json, parent_id, resolved, created_at) VALUES (?, ?, ?, ?, ?, ?, 0, ?)',
        id,
        identity.author,
        identity.role,
        parsed.body,
        parsed.anchor ? JSON.stringify(parsed.anchor) : null,
        parsed.parentId ?? null,
        now,
      );
      // The worker checked mentions against the people with access; 'agent' asks the listening agent too.
      if (parsed.mentions?.length) {
        this.sql.exec('INSERT INTO comment_mentions (comment_id, mentions_json) VALUES (?, ?)', id, JSON.stringify(parsed.mentions));
        const role = request.headers.get(ASKER_ROLE_HEADER);
        if (parsed.mentions.some((m) => m.id === 'agent') && this.mayAsk(role)) {
          const seq = Number(this.getMeta('ask_seq') || '0') + 1;
          this.setMeta('ask_seq', String(seq));
          this.deliverAsk(this.addAsk(`a${seq}`, identity.author, role, parsed.body.replace(/@agent\b\s*/gi, '').trim() || parsed.body, anchorAddress(parsed.anchor) ?? null));
        }
      }
      const comments = this.getAllComments();
      const created = comments.find((c) => c.id === id)!;
      this.bumpViewRev();
      this.broadcastJson({ type: 'comments_sync', comments });
      this.fireWebhook('comment.created', { comment: created });
      this.logEvent(parsed.parentId ? 'reply' : 'comment', anchorAddress(parsed.anchor) ?? '', identity.author);
      return Response.json({ comment: created }, { status: 201 });
    }

    if (path.startsWith('/comments/') && request.method === 'PATCH') {
      const commentId = decodeURIComponent(path.slice('/comments/'.length));
      const parsed = UpdateCommentRequestSchema.parse(await request.json());
      const existing = this.sql
        .exec<{ id: string; parent_id: string | null }>('SELECT id, parent_id FROM comments WHERE id = ?', commentId)
        .toArray();
      if (existing.length === 0) {
        return Response.json({ error: 'Comment not found' }, { status: 404 });
      }
      if (parsed.resolved !== undefined && !(await this.canEditRequest(request))) {
        return Response.json({ error: 'Only editors can resolve comments' }, { status: 403 });
      }
      if (parsed.resolved !== undefined && existing[0].parent_id) {
        return Response.json({ error: 'Resolve the thread, not a reply' }, { status: 400 });
      }
      if (parsed.resolved !== undefined) {
        this.sql.exec(
          'UPDATE comments SET resolved = ? WHERE id = ?',
          parsed.resolved ? 1 : 0,
          commentId,
        );
      }
      if (parsed.body !== undefined) {
        if (!(await this.canEditRequest(request))) {
          return Response.json({ error: 'Unauthorized to edit comment body' }, { status: 403 });
        }
        this.sql.exec('UPDATE comments SET body = ? WHERE id = ?', parsed.body, commentId);
      }
      this.bumpViewRev();
      const comments = this.getAllComments();
      const updated = comments.find((c) => c.id === commentId)!;
      this.broadcastJson({ type: 'comments_sync', comments });
      return Response.json({ comment: updated });
    }

    // pokki.use('db') (T-063): rows per collection, under the owner's per-collection rules.
    if (path === '/db' || path === '/db/rules' || path.startsWith('/db/')) {
      const rules = (pageDb.parseRules(JSON.parse(this.getMeta('db_rules') || '{}')) ?? {}) as pageDb.DbRules;
      const verified = decodeVerifiedUser(request.headers.get(VERIFIED_USER_HEADER));
      const caller: pageDb.DbCaller = { editor: await this.canEditRequest(request), userId: verified?.id ?? null, name: verified?.name ?? null };
      if (path === '/db' && request.method === 'GET') {
        const list = pageDb.collections(this.sql, rules).filter((c) => pageDb.mayRead(c, caller));
        return Response.json({ collections: list });
      }
      if (path === '/db/rules' && request.method === 'PUT') {
        if (!caller.editor) return Response.json({ error: 'Only editors set rules' }, { status: 403 });
        const next = pageDb.parseRules(await request.json().catch(() => null));
        if (!next) return Response.json({ error: 'Rules look like { "signups": { "read": "anyone", "write": "own" } }' }, { status: 400 });
        this.setMeta('db_rules', JSON.stringify({ ...rules, ...next }));
        return Response.json({ rules: { ...rules, ...next } });
      }
      const m = path.match(/^\/db\/([^/]+)(?:\/([^/]+))?$/);
      if (!m || !pageDb.validCollection(m[1]!)) return Response.json({ error: 'Collection names are lowercase letters, digits, - and _' }, { status: 400 });
      const collection = m[1]!;
      const rowId = m[2] ? decodeURIComponent(m[2]) : undefined;
      const rule = pageDb.ruleFor(rules, collection);
      if (request.method === 'GET') {
        if (!pageDb.mayRead(rule, caller)) return Response.json({ error: `Reading ${collection} needs ${rule.read === 'owner' ? 'edit rights' : 'sign-in'}` }, { status: 403 });
        if (rowId) {
          const row = pageDb.getRow(this.sql, collection, rowId);
          return row ? Response.json({ row }) : Response.json({ error: `No row ${rowId}` }, { status: 404 });
        }
        let where: Record<string, unknown> | undefined;
        try {
          where = url.searchParams.get('where') ? (JSON.parse(url.searchParams.get('where')!) as Record<string, unknown>) : undefined;
        } catch {
          return Response.json({ error: 'where must be JSON' }, { status: 400 });
        }
        return Response.json(pageDb.listRows(this.sql, collection, { after: url.searchParams.get('after') ?? undefined, limit: Number(url.searchParams.get('limit')) || undefined, where }));
      }
      const existing = rowId ? pageDb.getRow(this.sql, collection, rowId) : undefined;
      if (request.method === 'DELETE') {
        if (!existing) return Response.json({ error: `No row ${rowId}` }, { status: 404 });
        if (!pageDb.mayWrite(rule, caller, existing)) return Response.json({ error: 'Not your row' }, { status: 403 });
        this.sql.exec('DELETE FROM db_rows WHERE collection = ? AND id = ?', collection, rowId);
        return Response.json({ ok: true });
      }
      if (request.method === 'POST' || request.method === 'PUT') {
        if (!pageDb.mayWrite(rule, caller, existing)) {
          return Response.json({ error: existing ? 'Not your row' : `Writing ${collection} needs ${rule.write === 'owner' ? 'edit rights' : 'sign-in'}` }, { status: 403 });
        }
        const body = (await request.json().catch(() => null)) as { data?: unknown } | null;
        const ser = pageDb.serializeRow(body?.data);
        if (!ser.ok) return Response.json({ error: ser.error }, { status: 400 });
        const now = Date.now();
        if (existing) {
          this.sql.exec('UPDATE db_rows SET data = ?, updated_at = ? WHERE collection = ? AND id = ?', ser.json, now, collection, existing.id);
          return Response.json({ row: pageDb.getRow(this.sql, collection, existing.id) });
        }
        if (request.method === 'PUT' && rowId) return Response.json({ error: `No row ${rowId}` }, { status: 404 });
        const total = Number(this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM db_rows').toArray()[0]?.n ?? 0);
        if (total >= pageDb.DB_MAX_ROWS) return Response.json({ error: `A pokki holds at most ${pageDb.DB_MAX_ROWS} rows` }, { status: 413 });
        const id = rowId ?? `r${now.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
        this.sql.exec(
          'INSERT INTO db_rows (collection, id, author_id, author_name, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          collection, id, caller.userId, caller.name ?? (caller.editor ? 'Editor' : null), ser.json, now, now,
        );
        return Response.json({ row: pageDb.getRow(this.sql, collection, id) }, { status: 201 });
      }
    }

    if (path === '/kv' && request.method === 'GET') {
      const key = url.searchParams.get('key');
      if (key !== null) {
        const rows = this.sql
          .exec<{ value: string; updated_at: number }>('SELECT value, updated_at FROM kv WHERE key = ?', key)
          .toArray();
        if (rows.length === 0) return Response.json({ key, value: null, exists: false });
        return Response.json({ key, value: JSON.parse(rows[0].value), exists: true, updatedAt: rows[0].updated_at });
      }
      const entries = this.sql
        .exec<{ key: string; value: string; updated_at: number }>('SELECT key, value, updated_at FROM kv ORDER BY key')
        .toArray()
        .map((r) => ({ key: r.key, value: JSON.parse(r.value), updatedAt: r.updated_at }));
      return Response.json({ entries });
    }

    if (path === '/kv' && (request.method === 'PUT' || request.method === 'DELETE')) {
      const body = (await request.json().catch(() => null)) as { key?: unknown; value?: unknown } | null;
      const key = validateKvKey(body?.key);
      if (!key) return Response.json({ error: 'Invalid key' }, { status: 400 });
      if (request.method === 'DELETE') {
        this.sql.exec('DELETE FROM kv WHERE key = ?', key);
        return Response.json({ ok: true });
      }
      const serialized = serializeKvValue(body?.value);
      if (!serialized.ok) return Response.json({ error: serialized.error }, { status: 400 });
      const exists = this.sql.exec('SELECT 1 FROM kv WHERE key = ?', key).toArray().length > 0;
      const count = Number(this.sql.exec<{ n: number }>('SELECT COUNT(*) AS n FROM kv').toArray()[0]?.n ?? 0);
      if (!exists && count >= KV_MAX_KEYS) {
        return Response.json({ error: `Key limit reached (${KV_MAX_KEYS})` }, { status: 413 });
      }
      this.sql.exec(
        'INSERT INTO kv (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at',
        key,
        serialized.json,
        Date.now(),
      );
      return Response.json({ ok: true });
    }

    if (path === '/sockets/close' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      for (const ws of this.ctx.getWebSockets()) {
        try {
          ws.close(4001, 'Access changed');
        } catch {
          // Already closing.
        }
      }
      return Response.json({ ok: true });
    }

    const liveMatch = path.match(/^\/live\/([^/]{1,200})(\/secret)?$/);
    if (liveMatch) {
      const datasetId = decodeURIComponent(liveMatch[1]!);
      const material = this.env.BETTER_AUTH_SECRET;
      const key = `live_secret:${datasetId}`;
      if (liveMatch[2]) {
        if (!(await this.canEditRequest(request))) return Response.json({ error: 'Unauthorized' }, { status: 403 });
        if (request.method === 'DELETE') {
          this.sql.exec('DELETE FROM meta WHERE key = ?', key);
          this.liveCache.clear();
          return Response.json({ ok: true });
        }
        if (request.method !== 'PUT') return Response.json({ error: 'Method not allowed' }, { status: 405 });
        const body = (await request.json().catch(() => null)) as { header?: unknown; value?: unknown } | null;
        const header = typeof body?.header === 'string' ? body.header : 'Authorization';
        const value = body?.value;
        if (!LIVE_HEADER_RE.test(header) || typeof value !== 'string' || !value || value.length > 4096 || /[\r\n]/.test(value)) {
          return Response.json({ error: 'Invalid secret header or value' }, { status: 400 });
        }
        if (!material) return Response.json({ error: 'Secrets are not configured on this server' }, { status: 500 });
        // The secret is bound to the source's exact URL: if anyone later points the dataset elsewhere
        // (another host, or another path or query on the same host), it is not sent there.
        const target = (this.getCurrentState().data as { datasets?: { id: string; live?: { url: string } }[] }).datasets?.find(
          (d) => d.id === datasetId,
        )?.live?.url;
        let origin: string;
        try {
          origin = new URL(String(target)).origin;
        } catch {
          return Response.json({ error: 'Set the dataset\'s live URL before its secret' }, { status: 400 });
        }
        this.setMeta(key, await sealSecret(material, { header, value, origin, url: String(target) }));
        this.liveCache.clear();
        return Response.json({ ok: true, header, origin });
      }
      if (request.method !== 'GET') return Response.json({ error: 'Method not allowed' }, { status: 405 });
      const state = this.getCurrentState().data as { datasets?: { id: string; live?: { url: string } }[] };
      const live = this.getMeta('type') === 'dashboard' ? state.datasets?.find((d) => d.id === datasetId)?.live : undefined;
      if (!live) return Response.json({ error: 'No live source for this dataset' }, { status: 404 });
      const cacheKey = `${datasetId}|${live.url}`;
      const cached = this.liveCache.get(cacheKey);
      if (cached && Date.now() - cached.at < 30_000) return Response.json(cached.body);
      try {
        const sealed = this.getMeta(key);
        const secret = sealed && material ? await openSecret(material, sealed) : null;
        // Secrets sealed before URL binding (origin only) must be set again too.
        if (secret && secret.url !== live.url) {
          return Response.json(
            { error: 'The live URL changed since its secret was set; the owner must set the secret again', code: 'LIVE_SECRET_ORIGIN' },
            { status: 409 },
          );
        }
        const body = { ...(await fetchLiveRows(live.url, secret)), fetchedAt: Date.now() };
        this.liveCache.set(cacheKey, { at: Date.now(), body });
        return Response.json(body);
      } catch (err) {
        if (err instanceof LiveDataError) return Response.json({ error: err.message }, { status: err.status });
        return Response.json({ error: 'Could not load live data' }, { status: 502 });
      }
    }

    if (path === '/webhook') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      if (request.method === 'GET') {
        return Response.json({ url: this.getMeta('webhook_url') });
      }
      if (request.method === 'DELETE') {
        this.sql.exec("DELETE FROM meta WHERE key IN ('webhook_url', 'webhook_secret', 'webhook_last_update_at', 'webhook_pending')");
        return Response.json({ ok: true });
      }
      if (request.method === 'PUT') {
        const body = (await request.json().catch(() => null)) as { url?: unknown; secret?: unknown } | null;
        const url = validateWebhookUrl(body?.url);
        if (!url || typeof body?.secret !== 'string' || body.secret.length < 16) {
          return Response.json({ error: 'Invalid webhook url or secret' }, { status: 400 });
        }
        this.setMeta('webhook_url', url);
        this.setMeta('webhook_secret', body.secret);
        return Response.json({ url });
      }
    }

    if (path === '/secrets/rotate' && request.method === 'POST') {
      if (!(await this.canEditRequest(request))) {
        return Response.json({ error: 'Unauthorized' }, { status: 403 });
      }
      const body = (await request.json().catch(() => null)) as { editSecretHash?: string } | null;
      if (!body?.editSecretHash || !/^[0-9a-f]{64}$/.test(body.editSecretHash)) {
        return Response.json({ error: 'Invalid secret hash' }, { status: 400 });
      }
      this.setMeta('edit_secret_hash', body.editSecretHash);
      // Sockets authenticated with the old secret lose edit rights; they must re-auth.
      for (const peer of this.ctx.getWebSockets()) {
        const att = peer.deserializeAttachment() as WsAttachment | null;
        // A still-valid write token keeps its rights; sockets from before editVia existed are demoted.
        if (att?.role !== 'editor' || att.editVia === 'token') continue;
        att.role = 'viewer';
        att.writer = false;
        delete att.editVia;
        peer.serializeAttachment(att);
        try {
          peer.send(JSON.stringify({ type: 'auth_revoked' }));
        } catch {
          // ignore closed sockets
        }
      }
      return Response.json({ ok: true });
    }

    if (path === '/delete' && request.method === 'POST') {
      const body = (await request.json().catch(() => null)) as { ownerDelete?: boolean } | null;
      if (!body?.ownerDelete && !(await this.checkWriteToken(request))) {
        return Response.json({ error: 'Unauthorized: owner or writeToken required to delete' }, { status: 403 });
      }
      await this.ctx.storage.deleteAlarm();
      const assetRows = this.sql.exec<{ r2_key: string }>('SELECT r2_key FROM assets').toArray();
      await this.env.MEDIA_BUCKET.delete([...assetRows.map((r) => r.r2_key), `previews/${this.getMeta('id')}.svg`]);
      for (const ws of this.ctx.getWebSockets()) {
        try {
          ws.close(1000, 'Artifact deleted');
        } catch {
          // ignore
        }
      }
      this.wipe();
      this.setMeta('deleted', '1');
      return Response.json({ ok: true });
    }

    return Response.json({ error: 'Not found' }, { status: 404 });
  }

  private async handleWebSocketUpgrade(request: Request): Promise<Response> {
    if (!this.isInitializedAndActive()) {
      return Response.json({ error: 'Artifact not found' }, { status: 404 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.retryDirtySyncs();
    const viaToken = await this.checkWriteToken(request);
    const canEdit = viaToken || (await this.checkEditSecret(request.headers.get('X-Edit-Secret')));
    const clientId = crypto.randomUUID().slice(0, 8);
    const askRole = request.headers.get(ASKER_ROLE_HEADER);
    const attachment: WsAttachment = {
      clientId,
      askRole: askRole === 'owner' || askRole === 'editor' ? askRole : undefined,
      noUpgrade: request.headers.get(NO_UPGRADE_HEADER) === '1',
      role: canEdit ? 'editor' : 'viewer',
      editVia: canEdit ? (viaToken ? 'token' : 'secret') : undefined,
      name: canEdit ? 'Editor' : 'Viewer',
      color: pickColor(clientId),
    };

    this.ctx.acceptWebSocket(server);
    server.serializeAttachment(attachment);

    const { data, updatedAt } = this.getCurrentState();
    const initPayload = {
      type: 'init',
      clientId,
      title: this.getMeta('title') || 'Untitled',
      artifactType: this.getMeta('type'),
      data,
      version: Number(this.getMeta('current_version') || '1'),
      updatedAt,
      comments: this.getAllComments(),
      suggestions: this.getSuggestions(),
      assets: this.getAllAssets(),
      role: attachment.role,
      // Shows the "Ask <agent>" button to the owner (and allowed editors) only.
      mayAsk: this.mayAsk(attachment.askRole),
      peers: this.getPeers(server),
      formResponses:
        this.getMeta('type') === 'form' ? this.getAllFormResponses() : undefined,
    };
    server.send(JSON.stringify(initPayload));

    this.broadcastJson(
      {
        type: 'peer_joined',
        peer: {
          clientId: attachment.clientId,
          name: attachment.name,
          color: attachment.color,
          role: attachment.role,
        },
      },
      server,
    );

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer): Promise<void> {
    if (!this.isInitializedAndActive()) {
      ws.close(1000, 'Artifact deleted');
      return;
    }

    // No client sends binary frames and nothing reads them: ignore them rather than store or relay them.
    if (typeof message !== 'string') return;

    let msg: Record<string, unknown>;
    try {
      msg = JSON.parse(message) as Record<string, unknown>;
    } catch {
      return;
    }

    const att = (ws.deserializeAttachment() as WsAttachment | null) ?? {
      clientId: crypto.randomUUID().slice(0, 8),
      role: 'viewer' as const,
      name: 'Viewer',
      color: '#6366f1',
    };

    if (msg.type === 'auth') {
      const secret = typeof msg.editSecret === 'string' ? msg.editSecret : null;
      const writeToken = typeof msg.writeToken === 'string' ? msg.writeToken : null;
      const viaSecret = !att.noUpgrade && (await this.checkEditSecret(secret));
      let valid = viaSecret;
      if (!valid && !att.noUpgrade && writeToken) {
        const storedHash = this.getMeta('write_token_hash');
        if (storedHash) {
          valid = timingSafeEqualHex(await sha256Hex(writeToken), storedHash);
        }
      }
      if (valid) {
        att.role = 'editor';
        if (!viaSecret) att.writer = true;
        att.editVia = viaSecret && att.editVia !== 'token' ? 'secret' : 'token';
        if (att.name === 'Viewer') att.name = 'Editor';
        ws.serializeAttachment(att);
        ws.send(JSON.stringify({ type: 'auth_ok', role: 'editor' }));
        this.broadcastJson(
          {
            type: 'peer_updated',
            peer: {
              clientId: att.clientId,
              name: att.name,
              color: att.color,
              role: att.role,
            },
          },
          ws,
        );
      } else {
        ws.send(JSON.stringify({ type: 'auth_error', error: 'Invalid edit secret' }));
      }
      return;
    }

    if (msg.type === 'room') {
      // Ephemeral fan-out for app pages (pokki.use('room')); nothing is stored.
      const payload = JSON.stringify(msg.payload ?? null);
      if (new TextEncoder().encode(payload).length > ROOM_MAX_PAYLOAD_BYTES) return;
      this.broadcastJson({ type: 'room', from: att.clientId, payload: msg.payload ?? null }, ws);
      return;
    }

    if (msg.type === 'listen') {
      // Only the agent session that made the pokki (write token) or the owner's own login may listen.
      if (!att.writer && att.askRole !== 'owner') {
        ws.send(JSON.stringify({ type: 'error', code: 'LISTEN_FORBIDDEN', error: 'Listening needs the write token or the owner' }));
        return;
      }
      att.listener = (typeof msg.name === 'string' && msg.name.trim().slice(0, 40)) || 'Agent';
      att.name = att.listener;
      ws.serializeAttachment(att);
      ws.send(JSON.stringify({ type: 'listen_ok', asks: this.pendingAsks() }));
      this.broadcastJson(
        { type: 'peer_updated', peer: { clientId: att.clientId, name: att.name, color: att.color, role: att.role, listener: att.listener } },
        ws,
      );
      return;
    }

    if (msg.type === 'presence') {
      if (typeof msg.name === 'string' && msg.name.trim()) {
        att.name = msg.name.trim().slice(0, 40);
      }
      if ('cursor' in msg) {
        att.cursor =
          msg.cursor && typeof msg.cursor === 'object'
            ? (msg.cursor as PeerPresence['cursor'])
            : undefined;
      }
      if ('docSelection' in msg) {
        att.docSelection = msg.docSelection as PeerPresence['docSelection'];
      }
      if ('sheetSelection' in msg) {
        att.sheetSelection = msg.sheetSelection as PeerPresence['sheetSelection'];
      }
      if ('slideState' in msg) {
        att.slideState = msg.slideState as PeerPresence['slideState'];
      }
      if ('focus' in msg) {
        att.focus = msg.focus as PeerPresence['focus'];
      }
      ws.serializeAttachment(att);
      this.broadcastJson(
        {
          type: 'presence',
          peer: {
            clientId: att.clientId,
            name: att.name,
            color: att.color,
            role: att.role,
            cursor: att.cursor,
            docSelection: att.docSelection,
            sheetSelection: att.sheetSelection,
            slideState: att.slideState,
            focus: att.focus,
          },
        },
        ws,
      );
      return;
    }

    if (msg.type === 'state_patch') {
      if (att.role !== 'editor') {
        ws.send(JSON.stringify({ type: 'error', error: 'Read-only viewer cannot mutate state' }));
        return;
      }
      // An agent or API write landed after this edit's base: refuse it rather than overwrite that
      // write, and re-sync the sender. shortcut: the person's last unsent keystrokes are dropped
      // (an 80 ms window); merge them instead if that proves too lossy.
      // A patch must name its base version (C2); without one the guard cannot run, so it is refused too.
      const noBase = typeof msg.baseVersion !== 'number';
      if (noBase || (msg.baseVersion as number) < Number(this.getMeta('api_version') || '0')) {
        const current = this.getCurrentState();
        ws.send(
          JSON.stringify(
            noBase
              ? { type: 'error', code: 'BAD_REQUEST', error: 'state_patch needs a numeric baseVersion; your last change was not saved.' }
              : { type: 'error', code: 'VERSION_CONFLICT', error: 'This Pokki changed while you were editing; your last change was not saved.' },
          ),
        );
        ws.send(
          JSON.stringify({
            type: 'state_sync',
            title: this.getMeta('title'),
            data: current.data,
            version: Number(this.getMeta('current_version') || '1'),
            updatedAt: current.updatedAt,
          }),
        );
        return;
      }

      const artifactType = this.getMeta('type') as ArtifactType;
      let nextTitle = this.getMeta('title') || 'Untitled';
      if (typeof msg.title === 'string' && msg.title.trim()) {
        nextTitle = msg.title.trim().slice(0, 200);
        this.setMeta('title', nextTitle);
      }

      let nextData = this.getCurrentState().data;
      if (msg.data !== undefined) {
        try {
          nextData = parseArtifactData(artifactType, msg.data);
        } catch (err) {
          ws.send(
            JSON.stringify({
              type: 'error',
              error: err instanceof Error ? err.message : 'Invalid state payload',
            }),
          );
          return;
        }
      }

      const now = Date.now();
      const checkpoint = msg.checkpoint === true;
      let version = Number(this.getMeta('current_version') || '1');

      if (checkpoint) {
        const res = this.persistNextVersion(
          nextData,
          att.name,
          typeof msg.message === 'string' && msg.message.trim()
            ? msg.message.trim().slice(0, 200)
            : 'Saved checkpoint',
          now,
          true,
        );
        version = res.version;
        ws.send(JSON.stringify({ type: 'version', version, updatedAt: now }));
      } else {
        this.sql.exec(
          'INSERT INTO state_json (id, data, updated_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at',
          JSON.stringify(nextData),
          now,
        );
        this.dropOrphanLiveSecrets(nextData);
        this.syncEdges(nextData);
      }
      // Live edits change content without a new version; this keeps the agent-view cache honest.
      this.bumpViewRev();

      this.broadcastJson(
        {
          type: 'state_sync',
          title: nextTitle,
          data: nextData,
          version,
          updatedAt: now,
          byClientId: att.clientId,
        },
        ws,
      );
    }
  }

  async webSocketClose(ws: WebSocket): Promise<void> {
    const att = ws.deserializeAttachment() as WsAttachment | null;
    if (att) {
      this.broadcastJson({ type: 'peer_left', clientId: att.clientId }, ws);
    }
  }

  async webSocketError(ws: WebSocket): Promise<void> {
    const att = ws.deserializeAttachment() as WsAttachment | null;
    if (att) {
      this.broadcastJson({ type: 'peer_left', clientId: att.clientId }, ws);
    }
  }
}

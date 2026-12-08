import { createContext, useContext, useEffect, type RefObject } from 'react';
import type { CommentAnchor } from '@afa/shared';
import { askAi, getMe, kvRequest, listComments, postComment, uploadAsset } from './api.js';

// The page runtime host (T-061..T-064): answers pokki.use() calls from one sandboxed frame. Apps, canvas
// HTML nodes and HTML slides all use it; a scope keeps a node's KV keys and room messages its own.
// Never pass secrets or emails to the frame.

export interface PageRuntimeHost {
  artifactId: string;
  canEdit: boolean;
  editSecret?: string | null;
  sendRoom?: (payload: unknown) => boolean;
  subscribeRoom?: (fn: (payload: unknown, from: string) => void) => () => void;
}

export const PageRuntimeContext = createContext<PageRuntimeHost | null>(null);

type ScopedRoom = { __pk: string; payload: unknown };
const isScoped = (v: unknown): v is ScopedRoom => Boolean(v && typeof v === 'object' && '__pk' in (v as object));

/** The KV key a frame's key maps to: apps use the key itself, nodes and slides a "<scope>/" prefix. */
export const scopedKey = (scope: string, key: string) => (scope ? `${scope}/${key}` : key);

async function dbFetch(host: PageRuntimeHost, path: string, method = 'GET', body?: unknown) {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (host.editSecret) headers['X-Edit-Secret'] = host.editSecret;
  const res = await fetch(`/api/v1/artifacts/${host.artifactId}/db/${path}`, {
    method,
    credentials: 'same-origin',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) throw new Error(String(data.error || `db ${method} failed`));
  return data;
}

function download(name: string, data: unknown, mime?: string) {
  const blob = data instanceof Blob ? data : new Blob([typeof data === 'string' ? data : JSON.stringify(data, null, 2)], { type: mime || 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(name || 'download').replace(/[\\/]/g, '_').slice(0, 120);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return true;
}

function listen(lang?: unknown): Promise<string> {
  const W = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
  const Rec = W.SpeechRecognition ?? W.webkitSpeechRecognition;
  if (!Rec) return Promise.reject(new Error('dictation is not supported in this browser'));
  return new Promise((resolve, reject) => {
    const rec = new Rec();
    rec.lang = typeof lang === 'string' ? lang : navigator.language;
    rec.interimResults = false;
    rec.onresult = (e) => resolve(Array.from(e.results).map((r) => r[0]?.transcript ?? '').join(' ').trim());
    rec.onerror = (e) => reject(new Error(`dictation: ${e.error}`));
    rec.start();
  });
}
type SpeechRec = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: { error: string }) => void;
  start(): void;
};

function speak(args: Record<string, unknown>): Promise<boolean> {
  if (!window.speechSynthesis) return Promise.reject(new Error('speech is not supported in this browser'));
  return new Promise((resolve, reject) => {
    const u = new SpeechSynthesisUtterance(String(args.text ?? '').slice(0, 5000));
    if (typeof args.lang === 'string') u.lang = args.lang;
    if (typeof args.rate === 'number') u.rate = Math.min(Math.max(args.rate, 0.5), 2);
    u.onend = () => resolve(true);
    u.onerror = (e) => reject(new Error(`tts: ${e.error}`));
    window.speechSynthesis.speak(u);
  });
}

export async function runPageOp(
  host: PageRuntimeHost,
  scope: string,
  anchor: CommentAnchor | undefined,
  op: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const id = host.artifactId;
  const key = typeof args.key === 'string' ? scopedKey(scope, args.key) : undefined;
  const c = typeof args.c === 'string' ? encodeURIComponent(args.c) : '';
  switch (op) {
    case 'kv.get':
      return ((await kvRequest(id, 'GET', { key })) as { value: unknown }).value;
    case 'kv.list': {
      const { entries } = (await kvRequest(id, 'GET')) as { entries: Array<{ key: string; value: unknown; updatedAt: number }> };
      if (!scope) return entries.filter((e) => !/^(node|slide)-[^/]+\//.test(e.key));
      return entries.filter((e) => e.key.startsWith(`${scope}/`)).map((e) => ({ ...e, key: e.key.slice(scope.length + 1) }));
    }
    case 'kv.set':
      await kvRequest(id, 'PUT', { key, value: args.value });
      return true;
    case 'kv.delete':
      await kvRequest(id, 'DELETE', { key });
      return true;
    case 'user.get': {
      const me = await getMe();
      return { signedIn: Boolean(me.user), name: me.user?.name ?? null, role: host.canEdit ? 'editor' : 'viewer' };
    }
    case 'ai.ask':
      return askAi(id, args);
    case 'room.send':
      if (!host.sendRoom?.({ __pk: scope, payload: args.payload ?? null } satisfies ScopedRoom)) throw new Error('room is not connected');
      return true;
    case 'assets.upload': {
      if (!(args.blob instanceof Blob)) throw new Error('assets.upload takes a Blob or File');
      const file = new File([args.blob], String(args.name || 'upload').slice(0, 120), { type: args.blob.type || 'application/octet-stream' });
      const res = await uploadAsset(id, file, host.editSecret);
      return { id: res.asset.id, url: new URL(res.assetUrl, window.location.origin).href, mimeType: res.asset.mimeType, sizeBytes: res.asset.sizeBytes };
    }
    case 'downloads.save':
      return download(String(args.name ?? 'download'), args.data, typeof args.mime === 'string' ? args.mime : undefined);
    case 'db.list': {
      const opts = (args.opts ?? {}) as { where?: unknown; after?: unknown; limit?: unknown };
      const q = new URLSearchParams();
      if (opts.where) q.set('where', JSON.stringify(opts.where));
      if (typeof opts.after === 'string') q.set('after', opts.after);
      if (typeof opts.limit === 'number') q.set('limit', String(opts.limit));
      return dbFetch(host, `${c}?${q}`);
    }
    case 'db.get':
      return (await dbFetch(host, `${c}/${encodeURIComponent(String(args.id))}`)).row;
    case 'db.insert':
      return (await dbFetch(host, c, 'POST', { data: args.data })).row;
    case 'db.update':
      return (await dbFetch(host, `${c}/${encodeURIComponent(String(args.id))}`, 'PUT', { data: args.data })).row;
    case 'db.delete':
      await dbFetch(host, `${c}/${encodeURIComponent(String(args.id))}`, 'DELETE');
      return true;
    case 'comments.list':
      return (await listComments(id)).map((m) => ({ id: m.id, author: m.author, body: m.body, parentId: m.parentId ?? null, resolved: m.resolved, createdAt: m.createdAt }));
    case 'comments.post': {
      const me = await getMe().catch(() => null);
      const comment = await postComment(
        id,
        { author: me?.user?.name ?? 'Viewer', body: String(args.body ?? '').slice(0, 5000), anchor, parentId: typeof args.parentId === 'string' ? args.parentId : undefined },
        host.editSecret,
      );
      return { id: comment.id, author: comment.author, body: comment.body };
    }
    case 'dictation.listen':
      return listen(args.lang);
    case 'tts.speak':
      return speak(args);
    default:
      throw new Error(`unknown op ${op}`);
  }
}

/** Serve pokki.use() for one frame. Scope '' is the app itself; nodes and slides pass "node-<id>" / "slide-<id>". */
export function usePageRuntime(iframeRef: RefObject<HTMLIFrameElement | null>, scope: string, anchor?: CommentAnchor) {
  const host = useContext(PageRuntimeContext);
  const anchorKey = JSON.stringify(anchor ?? null);
  useEffect(() => {
    if (!host) return;
    const reply = (rid: unknown, result?: unknown, error?: string) =>
      iframeRef.current?.contentWindow?.postMessage({ source: 'afa-app-host', kind: 'rpc-result', id: rid, result, error }, '*');
    const onRpc = (ev: MessageEvent) => {
      if (!iframeRef.current || ev.source !== iframeRef.current.contentWindow) return;
      const msg = ev.data;
      if (!msg || typeof msg !== 'object' || msg.source !== 'afa-app-sandbox' || msg.kind !== 'rpc') return;
      const args = msg.args && typeof msg.args === 'object' ? (msg.args as Record<string, unknown>) : {};
      runPageOp(host, scope, JSON.parse(anchorKey) ?? undefined, String(msg.op), args).then(
        (result) => reply(msg.id, result),
        (err: unknown) => reply(msg.id, undefined, err instanceof Error ? err.message : String(err)),
      );
    };
    window.addEventListener('message', onRpc);
    const unsubscribe = host.subscribeRoom?.((payload, from) => {
      const mine = isScoped(payload) ? payload.__pk === scope : scope === '';
      if (!mine) return;
      iframeRef.current?.contentWindow?.postMessage(
        { source: 'afa-app-host', kind: 'room-message', payload: isScoped(payload) ? payload.payload : payload, from },
        '*',
      );
    });
    return () => {
      window.removeEventListener('message', onRpc);
      unsubscribe?.();
    };
  }, [host, iframeRef, scope, anchorKey]);
}

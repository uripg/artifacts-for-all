import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type AppData,
  type ArtifactComment,
  type Suggestion,
  type ArtifactData,
  type ArtifactView,
  type AskMessage,
  type BoardData,
  type CanvasData,
  type CommentAnchor,
  type DashboardData,
  type DesignSystemData,
  type DocData,
  type FormData,
  type FormResponse,
  type PeerPresence,
  type ReviewData,
  type SheetData,
  type SlidesData,
  applyEditOps,
  rewriteAssetUrls,
  tokensCss,
  tokensJson,
} from '@afa/shared';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { useIdleChrome } from '../lib/useIdleChrome.js';
import { useUndoHistory } from '../lib/history.js';

// Undo covers every field of every type (view state aside), except doc and sheet: TipTap and
// Univer keep their own undo inside the editor, and two histories would fight.
const NATIVE_UNDO: ReadonlySet<ArtifactView['type']> = new Set(['doc', 'sheet']);
import { AlertCircleIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DotIcon, PokkiLogo } from '@/components/brand/dots';
import { ProviderButtons } from '@/components/brand/providers';
import { type ExportOption, TopBar } from '../components/TopBar.js';
import { ShareModal } from '../components/ShareModal.js';
import { CommentsDrawer, formatAnchorLabel } from '../components/CommentsDrawer.js';
import { AskPanel } from '../components/AskPanel.js';
import { VersionDrawer } from '../components/VersionDrawer.js';
import { applyArtifactOps, getArtifact, listFormResponses, signInWith, updateArtifact } from '../lib/api.js';
import { setRenderToken, withRenderToken } from '../lib/renderToken.js';
import { PageRuntimeContext } from '../lib/pageRuntime.js';
import {
  clearEditSecretForArtifact,
  getEditSecretForArtifact,
  setEditSecretForArtifact,
  upsertRecentArtifact,
} from '../lib/storage.js';

function parseEditSecretFromHash(): string | null {
  const match = /edit=([^&]+)/.exec(window.location.hash);
  return match ? decodeURIComponent(match[1]) : null;
}

const REPLACED_NOTE = 'Your last edit was replaced by a newer version of this Pokki.';
const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err));

const CanvasStudio = lazy(() =>
  import('../studios/canvas/CanvasStudio.js').then((m) => ({ default: m.CanvasStudio })),
);
const DocStudio = lazy(() =>
  import('../studios/doc/DocStudio.js').then((m) => ({ default: m.DocStudio })),
);
const SheetStudio = lazy(() =>
  import('../studios/sheet/SheetStudio.js').then((m) => ({ default: m.SheetStudio })),
);
const SlidesStudio = lazy(() =>
  import('../studios/slides/SlidesStudio.js').then((m) => ({ default: m.SlidesStudio })),
);
const AppStudio = lazy(() =>
  import('../studios/app/AppStudio.js').then((m) => ({ default: m.AppStudio })),
);
const DashboardStudio = lazy(() =>
  import('../studios/dashboard/DashboardStudio.js').then((m) => ({ default: m.DashboardStudio })),
);
const ReviewStudio = lazy(() =>
  import('../studios/review/ReviewStudio.js').then((m) => ({ default: m.ReviewStudio })),
);
const BoardStudio = lazy(() =>
  import('../studios/board/BoardStudio.js').then((m) => ({ default: m.BoardStudio })),
);
const FormStudio = lazy(() =>
  import('../studios/form/FormStudio.js').then((m) => ({ default: m.FormStudio })),
);
const DesignSystemStudio = lazy(() =>
  import('../studios/design/DesignSystemStudio.js').then((m) => ({ default: m.DesignSystemStudio })),
);

interface ArtifactPageProps {
  artifactId: string;
  theme: 'dark' | 'light';
  embed?: boolean;
  onToggleTheme: () => void;
  onNavigateHome: () => void;
}

function downloadBlob(filename: string, content: Blob | string, mime = 'application/octet-stream') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function buildStandaloneCanvasHtml(title: string, artifactId: string, data: CanvasData): string {
  const origin = window.location.origin;
  const htmlNodes = data.nodes.filter((n) => n.kind === 'html');
  const sections = htmlNodes
    .map((n, idx) => {
      if (n.kind !== 'html') return '';
      const safeHtml = rewriteAssetUrls(n.html, origin, artifactId);
      const srcDoc = safeHtml.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
      return `<section class="panel" data-idx="${idx}" style="display:${idx === 0 ? 'block' : 'none'}">
        <iframe sandbox="allow-scripts allow-forms allow-popups" srcdoc="${srcDoc}"></iframe>
      </section>`;
    })
    .join('\n');

  const tabs = htmlNodes
    .map(
      (n, idx) =>
        `<button onclick="showTab(${idx})" class="tab ${idx === 0 ? 'active' : ''}">${n.title || `Frame ${idx + 1}`}</button>`,
    )
    .join('');

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${title.replace(/</g, '&lt;')}</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #09090b; color: #f4f4f5; display: flex; flex-direction: column; height: 100vh; }
    header { display: flex; gap: 8px; align-items: center; padding: 10px 16px; border-bottom: 1px solid #27272a; }
    .tab { background: #18181b; color: #a1a1aa; border: 1px solid #27272a; border-radius: 8px; padding: 6px 12px; cursor: pointer; }
    .tab.active { background: #4f46e5; color: #fff; border-color: #4f46e5; }
    main { flex: 1; position: relative; }
    .panel, iframe { width: 100%; height: 100%; border: 0; background: #fff; }
  </style>
</head>
<body>
  <header><strong>${title.replace(/</g, '&lt;')}</strong>${tabs}</header>
  <main>${sections || '<div style="padding:2rem;color:#a1a1aa">No HTML frames in this canvas.</div>'}</main>
  <script>
    function showTab(i) {
      document.querySelectorAll('.panel').forEach((el, idx) => el.style.display = idx === i ? 'block' : 'none');
      document.querySelectorAll('.tab').forEach((el, idx) => el.classList.toggle('active', idx === i));
    }
  </script>
</body>
</html>`;
}

export function ArtifactPage({
  artifactId,
  theme,
  embed = false,
  onToggleTheme,
  onNavigateHome,
}: ArtifactPageProps) {
  const [editSecret, setEditSecret] = useState<string | null>(() => {
    const secret = parseEditSecretFromHash();
    if (secret) setEditSecretForArtifact(artifactId, secret);
    return secret ?? getEditSecretForArtifact(artifactId);
  });

  useEffect(() => {
    const onHashChange = () => {
      const secret = parseEditSecretFromHash();
      if (secret) setEditSecretForArtifact(artifactId, secret);
      setEditSecret(secret ?? getEditSecretForArtifact(artifactId));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [artifactId]);

  const [artifact, setArtifact] = useState<ArtifactView | null>(null);
  const [comments, setComments] = useState<ArtifactComment[]>([]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [formResponses, setFormResponses] = useState<FormResponse[]>([]);
  const [peers, setPeers] = useState<PeerPresence[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<{ message: string; signIn?: boolean } | null>(null);
  const needsSignIn = Boolean(error?.signIn);
  const [note, setNote] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<'none' | 'comments' | 'history' | 'ask'>('none');
  // Toolbars step aside while the pointer rests, unless a side panel is open.
  const chromeIdle = useIdleChrome(!embed && drawer === 'none');
  const [mayAsk, setMayAsk] = useState(false);
  const [asks, setAsks] = useState<AskMessage[]>([]);
  const [lastAgentName, setLastAgentName] = useState<string | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [selectedAnchor, setSelectedAnchor] = useState<CommentAnchor | null>(null);
  const [jumpTarget, setJumpTarget] = useState<{ anchor: CommentAnchor; seq: number } | null>(null);
  const [focusComposerSeq, setFocusComposerSeq] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  // The socket has sent init (and accepted the edit secret, when there is one): edits go over it.
  const liveRef = useRef(false);
  const lastCursorSentRef = useRef(0);
  const pendingPatchTimerRef = useRef<number | null>(null);
  const pendingPatchRef = useRef<ArtifactData | null>(null);
  const editSecretRef = useRef(editSecret);
  editSecretRef.current = editSecret;
  // The version a live edit was based on: the server refuses it if an agent wrote after that.
  const versionRef = useRef(0);
  useEffect(() => {
    versionRef.current = artifact?.version ?? 0;
  }, [artifact?.version]);

  const saveOverHttp = useCallback(async (data: ArtifactData, message?: string) => {
    // The API takes baseVersion (UpdateArtifactRequestSchema); updateArtifact's payload type predates it.
    const payload = { data, message, baseVersion: versionRef.current || undefined };
    const res = await updateArtifact(artifactId, payload, editSecretRef.current);
    versionRef.current = res.version;
    // Only the version: the data in the reply may be older than what was typed since.
    setArtifact((prev) => (prev ? { ...prev, version: res.version, updatedAt: res.updatedAt } : prev));
  }, [artifactId]);
  const noteSaveError = useCallback((err: unknown) => {
    const message = errorText(err);
    setNote(/changed since/.test(message) ? REPLACED_NOTE : `Could not save your edit: ${message}`);
  }, []);
  const cancelPendingPatch = useCallback(() => {
    if (pendingPatchTimerRef.current) clearTimeout(pendingPatchTimerRef.current);
    pendingPatchTimerRef.current = null;
    pendingPatchRef.current = null;
  }, []);
  // Sends the queued live edit with the version current now. 'auto' holds it while the socket
  // connects (it goes out once live), 'now' never holds it (closing), 'http' awaits a PATCH.
  const flushPatch = useCallback(async (mode: 'auto' | 'now' | 'http' = 'auto') => {
    const data = pendingPatchRef.current;
    const ws = wsRef.current;
    if (!data) return;
    if (mode !== 'http' && ws?.readyState === WebSocket.OPEN && liveRef.current) {
      cancelPendingPatch();
      ws.send(JSON.stringify({ type: 'state_patch', data, baseVersion: versionRef.current }));
      return;
    }
    if (mode === 'auto' && ws && ws.readyState <= WebSocket.OPEN) return;
    cancelPendingPatch();
    if (mode === 'http') return saveOverHttp(data);
    await saveOverHttp(data).catch(noteSaveError);
  }, [cancelPendingPatch, saveOverHttp, noteSaveError]);

  useEffect(() => {
    setSelectedAnchor(null);
    setJumpTarget(null);
    setFormResponses([]);
  }, [artifactId]);

  useEffect(() => {
    let active = true;
    getArtifact(artifactId, editSecret)
      .then((res) => {
        if (!active) return;
        setError(null);
        setRenderToken(res.id, res.renderToken);
        setArtifact(res);
        if (res.type === 'form') {
          void listFormResponses(artifactId)
            .then((rows) => {
              if (active) setFormResponses(rows);
            })
            .catch((err: unknown) => {
              if (active) setNote(`Could not load form responses: ${errorText(err)}`);
            });
        }
        if (!embed) {
          upsertRecentArtifact({
            id: res.id,
            type: res.type,
            title: res.title,
            url: `${window.location.origin}/p/${res.id}`,
            editUrl:
              res.canEdit && editSecret
                ? `${window.location.origin}/p/${res.id}#edit=${editSecret}`
                : undefined,
            updatedAt: res.updatedAt,
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError({
          message: err instanceof Error ? err.message : 'Failed to load artifact',
          signIn: (err as { code?: string })?.code === 'SIGN_IN_REQUIRED',
        });
      });
    return () => {
      active = false;
    };
  }, [artifactId, editSecret, embed]);

  // No socket while the page shows its error (sign-in, deleted): it would only retry in vain.
  const blocked = Boolean(error);
  useEffect(() => {
    if (blocked) return;
    let closed = false;
    let reconnectTimer: number | undefined;
    let attempt = 0;

    const connect = () => {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${proto}//${window.location.host}/ws/p/${artifactId}`);
      wsRef.current = ws;
      liveRef.current = false;
      let gotInit = false;
      let authed = !editSecret;
      const markLive = () => {
        if (!gotInit || !authed || wsRef.current !== ws) return;
        liveRef.current = true;
        attempt = 0;
        setConnected(true);
        void flushPatch(); // an edit queued while connecting
      };

      ws.onopen = () => {
        if (editSecret) {
          ws.send(JSON.stringify({ type: 'auth', editSecret }));
        }
      };

      ws.onmessage = (event) => {
        if (typeof event.data !== 'string') return;
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(event.data) as Record<string, unknown>;
        } catch {
          return;
        }
        if (msg.type === 'init') {
          // A queued local edit is newer than this state; it goes out once live.
          const keepLocal = pendingPatchRef.current !== null;
          setMayAsk(msg.mayAsk === true);
          setComments((msg.comments as ArtifactComment[]) || []);
          setSuggestions((msg.suggestions as Suggestion[]) || []);
          setPeers((msg.peers as PeerPresence[]) || []);
          if (Array.isArray(msg.formResponses)) {
            setFormResponses(msg.formResponses as FormResponse[]);
          }
          setArtifact((prev) =>
            prev
              ? {
                  ...prev,
                  title: String(msg.title || prev.title),
                  data: keepLocal ? prev.data : (msg.data as ArtifactData),
                  version: Number(msg.version || prev.version),
                  // With an edit secret the role is settled by auth_ok / auth_error, which follow.
                  canEdit: msg.role === 'editor' || (Boolean(editSecret) && prev.canEdit),
                }
              : prev,
          );
          gotInit = true;
          markLive();
        } else if (msg.type === 'may_ask') {
          setMayAsk(msg.mayAsk === true);
        } else if (msg.type === 'ask') {
          const message = msg.message as AskMessage;
          setAsks((prev) => (prev.some((m) => m.id === message.id) ? prev : [...prev, message]));
        } else if (msg.type === 'version') {
          setArtifact((prev) =>
            prev ? { ...prev, version: Number(msg.version), updatedAt: Number(msg.updatedAt || Date.now()) } : prev,
          );
        } else if (msg.type === 'auth_ok') {
          setArtifact((prev) => (prev ? { ...prev, canEdit: true } : prev));
          authed = true;
          markLive();
        } else if (msg.type === 'auth_error') {
          // Forget the bad secret everywhere it is kept, so a reload does not try it again.
          cancelPendingPatch();
          clearEditSecretForArtifact(artifactId);
          if (parseEditSecretFromHash()) {
            window.history.replaceState(null, '', window.location.pathname + window.location.search);
          }
          setNote('This edit link no longer works; you can view and comment.');
          setEditSecret(null);
        } else if (msg.type === 'error') {
          setNote(msg.code === 'VERSION_CONFLICT' ? REPLACED_NOTE : String(msg.error || 'The server refused that change'));
        } else if (msg.type === 'auth_revoked') {
          setArtifact((prev) => (prev ? { ...prev, canEdit: false } : prev));
        } else if (msg.type === 'state_sync') {
          setArtifact((prev) =>
            prev
              ? {
                  ...prev,
                  title: String(msg.title || prev.title),
                  data: msg.data as ArtifactData,
                  version: Number(msg.version || prev.version),
                  updatedAt: Number(msg.updatedAt || Date.now()),
                }
              : prev,
          );
        } else if (msg.type === 'room') {
          for (const fn of roomListenersRef.current) fn(msg.payload, String(msg.from || ''));
        } else if (msg.type === 'comments_sync') {
          setComments((msg.comments as ArtifactComment[]) || []);
        } else if (msg.type === 'suggestions_sync') {
          setSuggestions((msg.suggestions as Suggestion[]) || []);
        } else if (msg.type === 'form_responses_sync') {
          setFormResponses((msg.responses as FormResponse[]) || []);
        } else if (msg.type === 'peer_joined') {
          const peer = msg.peer as PeerPresence;
          setPeers((prev) => [...prev.filter((p) => p.clientId !== peer.clientId), peer]);
        } else if (msg.type === 'peer_left') {
          const cid = String(msg.clientId);
          setPeers((prev) => prev.filter((p) => p.clientId !== cid));
        } else if (msg.type === 'presence' || msg.type === 'peer_updated') {
          const peer = msg.peer as PeerPresence;
          setPeers((prev) => {
            const exists = prev.some((p) => p.clientId === peer.clientId);
            return exists
              ? prev.map((p) =>
                  p.clientId === peer.clientId
                    ? msg.type === 'presence'
                      ? peer
                      : { ...p, ...peer }
                    : p,
                )
              : [...prev, peer];
          });
        }
      };

      ws.onclose = (ev) => {
        if (wsRef.current === ws) {
          liveRef.current = false;
          setConnected(false);
        }
        if (closed) return;
        if (/deleted|expired/i.test(ev.reason)) {
          setError({ message: /expired/i.test(ev.reason) ? 'This Pokki has expired.' : 'This Pokki was deleted.' });
          return;
        }
        // Exponential backoff, capped at 30 s; a good init resets it.
        reconnectTimer = window.setTimeout(connect, Math.min(30_000, 1000 * 2 ** attempt++));
      };
    };

    connect();
    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      void flushPatch('now'); // land a queued edit before this socket goes
      liveRef.current = false;
      setConnected(false);
      wsRef.current?.close();
    };
  }, [artifactId, editSecret, blocked, flushPatch, cancelPendingPatch]);

  const listenerName = peers.find((p) => p.listener)?.listener ?? null;
  useEffect(() => {
    if (listenerName) setLastAgentName(listenerName);
  }, [listenerName]);

  // Undo and redo of your own edits (T-047, T-048), in the studios with id-keyed lists. Doc, sheet,
  // app and the rest keep their editors' own undo.
  const dataRef = useRef<ArtifactData | null>(null);
  useEffect(() => {
    dataRef.current = artifact?.data ?? null;
  }, [artifact?.data]);
  const undoEnabled = Boolean(artifact && !NATIVE_UNDO.has(artifact.type) && artifact.canEdit);
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), 4000);
    return () => clearTimeout(t);
  }, [note]);
  const history = useUndoHistory({
    colls: '*',
    getData: () => dataRef.current,
    onNote: setNote,
    apply: async (ops, label) => {
      // Land a pending live edit first, over HTTP and awaited, so the guarded ops see it.
      await flushPatch('http');
      const { version } = await applyArtifactOps(artifactId, ops, editSecret, label);
      versionRef.current = version;
      const local = applyEditOps(dataRef.current, ops);
      if (local.ok) {
        dataRef.current = local.data as ArtifactData;
        setArtifact((prev) => (prev ? { ...prev, data: local.data as ArtifactData, version } : prev));
      }
    },
  });
  // Steps recorded with edit rights can't be replayed without them.
  useEffect(() => {
    if (!undoEnabled) history.reset();
  }, [undoEnabled, history.reset]);
  useEffect(() => {
    if (!mayAsk) setDrawer((d) => (d === 'ask' ? 'none' : d));
  }, [mayAsk]);
  const hk = useAppHotkeys();
  const undoOpts = { enabled: undoEnabled, ignoreInputs: true } as const; // fields keep their own undo
  useHotkey(hk['edit.undo'], () => void history.undo(), undoOpts);
  useHotkey(hk['edit.redo'], () => void history.redo(), undoOpts);
  useHotkey(hk['edit.redoAlt'], () => void history.redo(), undoOpts);

  // App commands (T-052); each also has its button in the top bar. Handlers defined further down.
  const handleDataChangeRef = useRef<((d: ArtifactData, o?: { checkpoint?: boolean; message?: string }) => void) | null>(null);
  const handleOpenCommentsRef = useRef<(() => void) | null>(null);
  const canEditNow = Boolean(artifact?.canEdit);
  useHotkey(
    hk['pokki.save'],
    () => {
      if (!dataRef.current) return;
      handleDataChangeRef.current?.(dataRef.current, { checkpoint: true, message: 'Saved version' });
      setNote('Version saved');
    },
    { enabled: canEditNow },
  );
  // Not from inside editor content: TipTap and Univer have their own Mod+Shift chords (T-045).
  const notInEditors = { enabled: Boolean(artifact), ignoreInputs: true } as const;
  useHotkey(hk['pokki.share'], () => setShareOpen(true), notInEditors);
  useHotkey(hk['pokki.history'], () => setDrawer((d) => (d === 'history' ? 'none' : 'history')), notInEditors);
  useHotkey(hk['comments.toggle'], () => setDrawer((d) => (d === 'comments' ? 'none' : 'comments')), notInEditors);
  useHotkey(hk['comments.new'], () => handleOpenCommentsRef.current?.(), { enabled: Boolean(artifact) });
  const askAgentName = mayAsk ? (listenerName ?? lastAgentName) : null;
  useHotkey(hk['agent.ask'], () => setDrawer((d) => (d === 'ask' ? 'none' : 'ask')), { enabled: Boolean(askAgentName), ignoreInputs: true });

  const handleDataChange = useCallback(
    (nextData: ArtifactData, opts?: { checkpoint?: boolean; message?: string }) => {
      if (undoEnabled) history.record(dataRef.current, nextData);
      dataRef.current = nextData;
      setArtifact((prev) => (prev ? { ...prev, data: nextData } : prev));

      if (opts?.checkpoint) {
        cancelPendingPatch(); // the checkpoint carries the whole state
        const ws = wsRef.current;
        if (ws?.readyState === WebSocket.OPEN && liveRef.current) {
          ws.send(
            JSON.stringify({
              type: 'state_patch',
              data: nextData,
              baseVersion: versionRef.current,
              checkpoint: true,
              message: opts.message || 'Updated canvas',
            }),
          );
        } else {
          void saveOverHttp(nextData, opts.message).catch(noteSaveError);
        }
        return;
      }
      // One send per burst of edits: the latest data, with the version current when it goes out.
      pendingPatchRef.current = nextData;
      if (pendingPatchTimerRef.current) clearTimeout(pendingPatchTimerRef.current);
      pendingPatchTimerRef.current = window.setTimeout(() => void flushPatch(), liveRef.current ? 80 : 800);
    },
    [undoEnabled, history.record, cancelPendingPatch, saveOverHttp, noteSaveError, flushPatch],
  );

  const handleRenameTitle = async (nextTitle: string) => {
    if (!artifact?.canEdit) return;
    try {
      const updated = await updateArtifact(
        artifactId,
        { title: nextTitle, message: `Renamed to "${nextTitle}"` },
        editSecret,
      );
      setArtifact(updated);
    } catch (err) {
      setNote(`Could not rename: ${errorText(err)}`);
    }
  };

  const handlePresenceUpdate = useCallback(
    (patch: Partial<Omit<PeerPresence, 'clientId' | 'color' | 'role'>>) => {
      const hasOnlyCursor =
        patch.cursor !== undefined &&
        patch.cursor !== null &&
        patch.docSelection === undefined &&
        patch.sheetSelection === undefined &&
        patch.slideState === undefined;

      if (hasOnlyCursor) {
        const now = performance.now();
        if (now - lastCursorSentRef.current < 45) return;
        lastCursorSentRef.current = now;
      }

      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'presence', ...patch }));
      }
    },
    [],
  );

  const roomListenersRef = useRef(new Set<(payload: unknown, from: string) => void>());
  const subscribeRoom = useCallback((fn: (payload: unknown, from: string) => void) => {
    roomListenersRef.current.add(fn);
    return () => {
      roomListenersRef.current.delete(fn);
    };
  }, []);
  const sendRoom = useCallback((payload: unknown) => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify({ type: 'room', payload }));
    return true;
  }, []);

  const runtimeHost = useMemo(
    () => (artifact ? { artifactId: artifact.id, canEdit: artifact.canEdit, editSecret, sendRoom, subscribeRoom } : null),
    [artifact?.id, artifact?.canEdit, editSecret, sendRoom, subscribeRoom], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handleCursorMove = useCallback(
    (cursor: { x: number; y: number }) => handlePresenceUpdate({ cursor }),
    [handlePresenceUpdate],
  );

  const handleOpenComments = useCallback(() => {
    setDrawer('comments');
    setFocusComposerSeq((n) => n + 1);
  }, []);
  handleOpenCommentsRef.current = handleOpenComments;
  handleDataChangeRef.current = handleDataChange;

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center bg-background bg-dots p-6 text-foreground">
        <div className="flex w-full max-w-[440px] flex-col items-center gap-5 rounded-[28px] border border-border bg-background p-8 text-center dark:bg-card">
          <PokkiLogo className="size-14 text-foreground dark:text-cta" />
          <h1 className="font-display text-[34px] leading-none font-black">{needsSignIn ? 'SIGN IN TO VIEW' : "CAN'T OPEN THIS"}</h1>
          <Alert variant="destructive" className="text-left">
            <AlertCircleIcon />
            <AlertDescription>{error.message}</AlertDescription>
          </Alert>
          {needsSignIn && (
            <div className="flex w-full flex-col gap-3">
              <p className="text-[14px] text-muted-foreground">Sign in with the email the owner invited.</p>
              <ProviderButtons
                size="lg"
                enabled={{ google: true, github: true }}
                onPick={(provider) => void signInWith(provider, window.location.pathname)}
              />
            </div>
          )}
          <Button variant={needsSignIn ? 'ghost' : 'default'} onClick={onNavigateHome}>Back to home</Button>
        </div>
      </div>
    );
  }

  if (!artifact) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background bg-dots font-mono text-[12px] text-muted-foreground">
        <PokkiLogo className="size-14 animate-pulse text-dot-on" />
        Opening your Pokki...
      </div>
    );
  }

  const unresolvedCount = comments.filter((c) => !c.resolved).length;
  const slug = artifact.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'artifact';

  const exportOptions: ExportOption[] = (() => {
    const jsonOption: ExportOption = {
      label: 'Export JSON Snapshot',
      onClick: () =>
        downloadBlob(`${slug}.json`, JSON.stringify(artifact.data, null, 2), 'application/json'),
    };
    switch (artifact.type) {
      case 'canvas':
        return [
          {
            label: 'Export Standalone HTML',
            onClick: () =>
              downloadBlob(
                `${slug}.html`,
                buildStandaloneCanvasHtml(
                  artifact.title,
                  artifact.id,
                  artifact.data as CanvasData,
                ),
                'text/html',
              ),
          },
          ...((artifact.data as CanvasData).nodes.some((n) => n.kind === 'shape')
            ? [
                {
                  label: 'Export Mermaid (.mmd)',
                  onClick: () => {
                    const canvas = artifact.data as CanvasData;
                    const lines = [
                      'flowchart LR',
                      ...canvas.nodes.flatMap((n) =>
                        n.kind === 'shape' ? [`  ${n.id}["${n.label.replace(/"/g, "'")}"]`] : [],
                      ),
                      ...canvas.edges.map(
                        (e) => `  ${e.source} ${e.dashed ? '-.->' : '-->'}${e.label ? `|"${e.label.replace(/"/g, "'")}"|` : ''} ${e.target}`,
                      ),
                    ];
                    downloadBlob(`${slug}.mmd`, lines.join('\n'), 'text/plain');
                  },
                },
              ]
            : []),
          jsonOption,
        ];
      case 'doc':
        return [
          {
            label: 'Export Word (.docx)',
            onClick: async () => {
              const doc = artifact.data as DocData;
              const { exportDocToDocxBlob } = await import('../studios/doc/exportDocx.js');
              const blob = await exportDocToDocxBlob(
                artifact.title,
                doc.json as Record<string, unknown> | undefined,
                doc.markdown || '',
              );
              downloadBlob(`${slug}.docx`, blob);
            },
          },
          {
            label: 'Export Markdown (.md)',
            onClick: () => {
              const doc = artifact.data as DocData;
              downloadBlob(`${slug}.md`, doc.markdown || '', 'text/markdown');
            },
          },
          {
            label: 'Print / Save as PDF',
            onClick: () => window.print(),
          },
          jsonOption,
        ];
      case 'sheet':
        return [
          {
            label: 'Export Excel (.xlsx)',
            onClick: async () => {
              const { exportSheetToXlsxBlob } = await import('../studios/sheet/exportExcel.js');
              const blob = await exportSheetToXlsxBlob(artifact.data as SheetData);
              downloadBlob(`${slug}.xlsx`, blob);
            },
          },
          {
            label: 'Export CSV (.csv)',
            onClick: async () => {
              const { exportSheetToCsvString } = await import('../studios/sheet/exportExcel.js');
              const csv = exportSheetToCsvString(artifact.data as SheetData);
              downloadBlob(`${slug}.csv`, csv, 'text/csv');
            },
          },
          jsonOption,
        ];
      case 'slides':
        return [
          {
            label: 'Export PowerPoint (.pptx)',
            onClick: async () => {
              const { exportSlidesToPptxBlob } = await import('../studios/slides/exportPptx.js');
              const blob = await exportSlidesToPptxBlob(
                artifact.id,
                artifact.title,
                artifact.data as SlidesData,
              );
              downloadBlob(`${slug}.pptx`, blob);
            },
          },
          {
            label: 'Print / Save as PDF',
            onClick: () => window.print(),
          },
          jsonOption,
        ];
      case 'app':
        return [
          {
            label: 'Open Sandbox Preview',
            onClick: () => {
              window.open(withRenderToken(`/render/${artifact.id}/app`, artifact.id), '_blank', 'noopener,noreferrer');
            },
          },
          jsonOption,
        ];
      case 'dashboard':
        return [
          {
            label: 'Export Dataset (.csv)',
            onClick: () => {
              const dash = artifact.data as DashboardData;
              const ds = dash.datasets[0];
              if (!ds) return;
              const header = ds.columns.join(',');
              const lines = ds.rows.map((r) =>
                ds.columns.map((c) => JSON.stringify(r[c] ?? '')).join(','),
              );
              downloadBlob(`${slug}.csv`, [header, ...lines].join('\n'), 'text/csv');
            },
          },
          jsonOption,
        ];
      case 'review':
        return [
          {
            label: 'Export Summary (.md)',
            onClick: () => {
              const rev = artifact.data as ReviewData;
              const md = [
                `# ${artifact.title}`,
                rev.summary,
                ...rev.files.map(
                  (f) => `## ${f.path} (${f.status})\n\`\`\`\n${f.newContent}\n\`\`\``,
                ),
              ].join('\n\n');
              downloadBlob(`${slug}.md`, md, 'text/markdown');
            },
          },
          jsonOption,
        ];
      case 'design-system':
        return [
          { label: 'Export tokens.css', onClick: () => downloadBlob(`${slug}.tokens.css`, tokensCss(artifact.data as DesignSystemData), 'text/css') },
          { label: 'Export tokens.json (W3C)', onClick: () => downloadBlob(`${slug}.tokens.json`, tokensJson(artifact.data as DesignSystemData), 'application/json') },
          jsonOption,
        ];
      case 'board':
        return [
          {
            label: 'Export Board (.md)',
            onClick: () => {
              const board = artifact.data as BoardData;
              const md = board.columns
                .map((col) => {
                  const cards = board.cards.filter((c) => c.columnId === col.id);
                  return `## ${col.title}\n${cards.map((c) => `- [${c.priority}] ${c.title}`).join('\n')}`;
                })
                .join('\n\n');
              downloadBlob(`${slug}.md`, md, 'text/markdown');
            },
          },
          jsonOption,
        ];
      case 'form':
        return [
          {
            label: 'Export Responses (.csv)',
            onClick: () => {
              const form = artifact.data as FormData;
              const cols = ['respondent', 'createdAt', ...form.fields.map((f) => f.id)];
              const header = ['Respondent', 'Submitted', ...form.fields.map((f) => f.label)]
                .map((s) => JSON.stringify(s))
                .join(',');
              const lines = formResponses.map((r) =>
                [
                  JSON.stringify(r.respondent),
                  JSON.stringify(new Date(r.createdAt).toISOString()),
                  ...cols.slice(2).map((fid) => JSON.stringify(r.answers[fid] ?? '')),
                ].join(','),
              );
              downloadBlob(`${slug}-responses.csv`, [header, ...lines].join('\n'), 'text/csv');
            },
          },
          jsonOption,
        ];
    }
  })();

  return (
    <div
      data-chrome-idle={chromeIdle || undefined}
      className="relative flex h-screen flex-col overflow-hidden bg-background text-foreground print:h-auto print:overflow-visible"
    >
      {!embed && (
        <div data-chrome>
        <TopBar
          title={artifact.title}
          type={artifact.type}
          version={artifact.version}
          expiresAt={artifact.expiresAt}
          canEdit={artifact.canEdit}
          connected={connected}
          peers={peers}
          unresolvedComments={unresolvedCount}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onNavigateHome={onNavigateHome}
          onRenameTitle={handleRenameTitle}
          onToggleHistory={() => setDrawer((d) => (d === 'history' ? 'none' : 'history'))}
          onToggleComments={() => setDrawer((d) => (d === 'comments' ? 'none' : 'comments'))}
          askAgent={askAgentName}
          askAgentOnline={Boolean(listenerName)}
          onToggleAsk={() => setDrawer((d) => (d === 'ask' ? 'none' : 'ask'))}
          onOpenShare={() => setShareOpen(true)}
          exportOptions={exportOptions}
        />
        </div>
      )}
      <div
        className="relative flex min-h-0 flex-1 overflow-hidden print:overflow-visible"
        data-chrome-pane={embed ? undefined : drawer === 'none' ? '' : 'drawer'}
      >
        <main className="min-w-0 flex-1 print:overflow-visible">
          <PageRuntimeContext.Provider value={runtimeHost}>
          <Suspense
            fallback={
              <div className="flex h-full flex-col items-center justify-center gap-3 font-mono text-[12px] text-muted-foreground">
                <DotIcon kind={artifact.type} grid className="size-10 animate-pulse text-dot-on" />
                Loading {artifact.type} editor...
              </div>
            }
          >
            {artifact.type === 'canvas' && (
              <CanvasStudio
                artifactId={artifact.id}
                data={artifact.data as CanvasData}
                canEdit={artifact.canEdit}
                editSecret={editSecret}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onCursorMove={handleCursorMove}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'doc' && (
              <DocStudio
                artifactId={artifact.id}
                data={artifact.data as DocData}
                canEdit={artifact.canEdit}
                editSecret={editSecret}
                peers={peers}
                suggestions={suggestions}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onPresenceUpdate={handlePresenceUpdate}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'sheet' && (
              <SheetStudio
                artifactId={artifact.id}
                title={artifact.title}
                data={artifact.data as SheetData}
                canEdit={artifact.canEdit}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onPresenceUpdate={handlePresenceUpdate}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'slides' && (
              <SlidesStudio
                artifactId={artifact.id}
                data={artifact.data as SlidesData}
                canEdit={artifact.canEdit}
                editSecret={editSecret}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onPresenceUpdate={handlePresenceUpdate}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'app' && (
              <AppStudio
                artifactId={artifact.id}
                data={artifact.data as AppData}
                canEdit={artifact.canEdit}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'dashboard' && (
              <DashboardStudio
                artifactId={artifact.id}
                data={artifact.data as DashboardData}
                canEdit={artifact.canEdit}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'review' && (
              <ReviewStudio
                data={artifact.data as ReviewData}
                canEdit={artifact.canEdit}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'board' && (
              <BoardStudio
                data={artifact.data as BoardData}
                canEdit={artifact.canEdit}
                peers={peers}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'form' && (
              <FormStudio
                artifactId={artifact.id}
                data={artifact.data as FormData}
                canEdit={artifact.canEdit}
                editSecret={editSecret}
                peers={peers}
                responses={formResponses}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onResponsesChange={setFormResponses}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
            {artifact.type === 'design-system' && (
              <DesignSystemStudio
                artifactId={artifact.id}
                data={artifact.data as DesignSystemData}
                canEdit={artifact.canEdit}
                jumpAnchor={jumpTarget}
                onChange={handleDataChange}
                onSelectionAnchorChange={setSelectedAnchor}
                onOpenComments={handleOpenComments}
              />
            )}
          </Suspense>
          </PageRuntimeContext.Provider>
        </main>

        {drawer === 'comments' && (
          <CommentsDrawer
            artifactId={artifact.id}
            comments={comments}
            selectedAnchor={selectedAnchor}
            focusComposerSeq={focusComposerSeq}
            onClose={() => setDrawer('none')}
            onJumpToAnchor={(anchor) =>
              setJumpTarget((prev) => ({ anchor, seq: (prev?.seq ?? 0) + 1 }))
            }
            onCommentsUpdated={setComments}
            editSecret={editSecret}
            canResolve={artifact.canEdit}
          />
        )}

        {drawer === 'ask' && mayAsk && (
          <AskPanel
            artifactId={artifact.id}
            agentName={listenerName}
            lastAgentName={lastAgentName}
            messages={asks}
            onMessages={setAsks}
            contextLabel={selectedAnchor ? formatAnchorLabel(selectedAnchor) : null}
            onClose={() => setDrawer('none')}
          />
        )}

        {drawer === 'history' && (
          <VersionDrawer
            artifactId={artifact.id}
            currentVersion={artifact.version}
            canEdit={artifact.canEdit}
            editSecret={editSecret}
            onClose={() => setDrawer('none')}
            onBeforeRestore={cancelPendingPatch}
            onRestored={(updated) => {
              history.reset();
              versionRef.current = updated.version;
              setArtifact(updated);
            }}
          />
        )}
      </div>
      {!embed && artifact.unclaimed && <UnclaimedBanner expiresAt={artifact.expiresAt} />}

      {note && (
        <div role="status" className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
          {note}
        </div>
      )}

      {shareOpen && (
        <ShareModal
          artifactId={artifact.id}
          editSecret={artifact.canEdit ? editSecret : null}
          canEdit={artifact.canEdit}
          onEditSecretRotated={(secret) => {
            setEditSecretForArtifact(artifactId, secret);
            // Keep the address bar's edit link working after a reload.
            if (parseEditSecretFromHash()) window.history.replaceState(null, '', `#edit=${encodeURIComponent(secret)}`);
            setEditSecret(secret);
          }}
          onClose={() => setShareOpen(false)}
        />
      )}
    </div>
  );
}

// A guest made this pokki (no account yet): everyone who opens it sees when it goes.
function UnclaimedBanner({ expiresAt }: { expiresAt?: number | null }) {
  const left = expiresAt ? Math.max(0, expiresAt - Date.now()) : null;
  const inTime = left === null ? '' : left >= 3_600_000 ? ` · expires in ${Math.floor(left / 3_600_000)} h` : ` · expires in ${Math.max(1, Math.ceil(left / 60_000))} min`;
  return (
    <div role="status" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 border-t border-dotted border-warn-dot px-4 py-1.5 font-mono text-[11px] print:hidden">
      <span className="inline-flex items-center gap-1.5 text-warn">
        <span className="size-1.5 rounded-full bg-warn-dot" aria-hidden="true" />
        Unclaimed{inTime}
      </span>
      <span className="text-muted-foreground">The person who made it can keep it by running pokki login.</span>
    </div>
  );
}

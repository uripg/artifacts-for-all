import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { applyInPlaceEdit, parseLoc, type CommentAnchor } from '@afa/shared';

export interface Picked {
  selector: string;
  tag: string;
  text: string;
  loc?: string;
}

// The sandbox element picker for one iframe: toggle it, get the picked element back.
export function usePicker(iframeRef: RefObject<HTMLIFrameElement | null>, onPicked: (p: Picked) => void) {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const m = ev.data;
      if (!m || typeof m !== 'object' || m.source !== 'afa-app-sandbox' || m.kind !== 'picked') return;
      setActive(false);
      onPicked({
        selector: String(m.selector || 'body'),
        tag: String(m.tag || 'el'),
        text: String(m.text || ''),
        loc: typeof m.loc === 'string' ? m.loc : undefined,
      });
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [iframeRef, onPicked]);
  const setPicking = useCallback(
    (enabled: boolean) => {
      setActive(enabled);
      iframeRef.current?.contentWindow?.postMessage({ source: 'afa-app-host', kind: 'set-picker', enabled }, '*');
    },
    [iframeRef],
  );
  return { active, setPicking };
}

export interface InPlaceMessage {
  loc: string;
  tag: string;
  oldHtml: string;
  oldText: string;
  newText: string;
  style: Record<string, string>;
}

// Edit-in-place mode for one iframe. onEdited saves the change and returns an error to show on
// the page, or null; the page shows refusals itself.
export function useEditInPlace(
  iframeRef: RefObject<HTMLIFrameElement | null>,
  onEdited: (m: InPlaceMessage) => string | null,
) {
  const [active, setActive] = useState(false);
  const activeRef = useRef(false);
  activeRef.current = active;
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const m = ev.data;
      if (!m || typeof m !== 'object' || m.source !== 'afa-app-sandbox') return;
      // A reloaded frame (after a save) starts with editing off: turn it back on.
      if (m.kind === 'ready' && activeRef.current) {
        iframeRef.current?.contentWindow?.postMessage({ source: 'afa-app-host', kind: 'set-edit', enabled: true }, '*');
        return;
      }
      // Only while the person has edit mode on: the page itself must not be able to save.
      if (m.kind !== 'edited' || !activeRef.current) return;
      const error = onEdited({
        loc: String(m.loc ?? ''),
        tag: String(m.tag ?? ''),
        oldHtml: String(m.oldHtml ?? ''),
        oldText: String(m.oldText ?? ''),
        newText: String(m.newText ?? ''),
        style: m.style && typeof m.style === 'object' ? (m.style as Record<string, string>) : {},
      });
      iframeRef.current?.contentWindow?.postMessage({ source: 'afa-app-host', kind: 'edit-result', ok: !error, error }, '*');
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [iframeRef, onEdited]);
  const setEditing = useCallback(
    (enabled: boolean) => {
      setActive(enabled);
      iframeRef.current?.contentWindow?.postMessage({ source: 'afa-app-host', kind: 'set-edit', enabled }, '*');
    },
    [iframeRef],
  );
  return { active, setEditing };
}

// Applies an in-place edit to the source it came from; file must match the stamp's file.
export function editSource(
  source: string,
  file: string,
  m: InPlaceMessage,
): { ok: true; text: string } | { ok: false; error: string } {
  const loc = parseLoc(m.loc);
  if (!loc || loc.filePath !== file) return { ok: false, error: 'That element is not in this source; reload and try again.' };
  return applyInPlaceEdit(source, { ...m, lineStart: loc.lineStart, lineEnd: loc.lineEnd });
}

// Anchor fields for a pick: the selector (fallback) plus its source lines when stamped.
export function pickedAnchor(p: Picked): CommentAnchor {
  const loc = parseLoc(p.loc);
  const where = loc ? `${loc.filePath}:L${loc.lineStart}-L${loc.lineEnd}` : p.selector;
  return { selector: p.selector, label: p.text ? `${p.text} (${where})` : where, ...(loc ?? {}) };
}

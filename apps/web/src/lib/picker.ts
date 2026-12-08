import { useCallback, useEffect, useState, type RefObject } from 'react';
import { parseLoc, type CommentAnchor } from '@afa/shared';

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

// Anchor fields for a pick: the selector (fallback) plus its source lines when stamped.
export function pickedAnchor(p: Picked): CommentAnchor {
  const loc = parseLoc(p.loc);
  const where = loc ? `${loc.filePath}:L${loc.lineStart}-L${loc.lineEnd}` : p.selector;
  return { selector: p.selector, label: p.text ? `${p.text} (${where})` : where, ...(loc ?? {}) };
}

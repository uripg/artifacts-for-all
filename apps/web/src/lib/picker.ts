import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { applyInPlaceEdit, parseLoc, type CommentAnchor } from '@afa/shared';
import { runHotkey } from './hotkeys.js';
import { pickingFrames } from './keyBridge.js';

/** Marks a frame as picking (or holding a pick), so the key bridge accepts its picker keys. */
export function useMarkPicking(iframeRef: RefObject<HTMLIFrameElement | null>, on: boolean) {
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !on) return;
    pickingFrames.add(win);
    return () => void pickingFrames.delete(win);
  }, [iframeRef, on]);
}

export type PickDir = 'parent' | 'child' | 'prev' | 'next';

/**
 * Picker keys (T-053) for the picker that has focus: P toggles it, Escape leaves it, Alt+arrows walk
 * the DOM, Enter asks the agent about the pick, E edits it in place. C (comment on the selection)
 * is the app's comments key; a pick is the selection. The frame forwards these keys while it picks.
 */
export function usePickerKeys(o: {
  enabled: boolean;
  active: boolean;
  hasPick: boolean;
  setPicking: (on: boolean) => void;
  move: (dir: PickDir) => void;
  onEdit?: () => void;
}) {
  const keys = useAppHotkeys();
  const ask = keys['agent.ask']?.hotkey as string | string[] | null | undefined;
  const live = { enabled: o.enabled && (o.active || o.hasPick), ignoreInputs: true } as const;
  useHotkey(keys['picker.toggle'], () => o.setPicking(!o.active), { enabled: o.enabled });
  useHotkey(keys['picker.exit'], () => o.setPicking(false), live);
  useHotkey(keys['picker.parent'], () => o.move('parent'), live);
  useHotkey(keys['picker.child'], () => o.move('child'), live);
  useHotkey(keys['picker.prev'], () => o.move('prev'), live);
  useHotkey(keys['picker.next'], () => o.move('next'), live);
  useHotkey(keys['picker.ask'], () => ask && runHotkey(ask), { enabled: o.enabled && o.hasPick && Boolean(ask), ignoreInputs: true });
  useHotkey(keys['picker.edit'], () => o.onEdit?.(), { enabled: o.enabled && o.hasPick && Boolean(o.onEdit) });
}

export const postToFrame = (frame: HTMLIFrameElement | null | undefined, msg: Record<string, unknown>) =>
  frame?.contentWindow?.postMessage({ source: 'afa-app-host', ...msg }, '*');

export interface Picked {
  selector: string;
  tag: string;
  text: string;
  loc?: string;
}

// The sandbox element picker for one iframe: toggle it, get the picked element back.
export function usePicker(
  iframeRef: RefObject<HTMLIFrameElement | null>,
  onPicked: (p: Picked) => void,
  opts: { keys?: boolean; onEdit?: () => void; onPickingChange?: (on: boolean) => void } = {},
) {
  const [active, setActive] = useState(false);
  const [hasPick, setHasPick] = useState(false);
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const m = ev.data;
      if (!m || typeof m !== 'object' || m.source !== 'afa-app-sandbox') return;
      // A reloaded frame starts with no picker and no pick; dropping both also unmarks it in pickingFrames.
      if (m.kind === 'ready') {
        setActive(false);
        setHasPick(false);
        return;
      }
      if (m.kind !== 'picked') return;
      setActive(false);
      setHasPick(true);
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
      setHasPick(false);
      iframeRef.current?.contentWindow?.postMessage({ source: 'afa-app-host', kind: 'set-picker', enabled }, '*');
    },
    [iframeRef],
  );
  useMarkPicking(iframeRef, active || hasPick);
  usePickerKeys({
    enabled: Boolean(opts.keys),
    active,
    hasPick,
    setPicking: (on) => {
      opts.onPickingChange?.(on);
      setPicking(on);
    },
    move: (dir) => postToFrame(iframeRef.current, { kind: 'pick-move', dir }),
    onEdit: opts.onEdit,
  });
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
  // E on a pick: turn editing on and open the picked element's editor.
  const editPicked = useCallback(() => {
    setActive(true);
    postToFrame(iframeRef.current, { kind: 'edit-picked' });
  }, [iframeRef]);
  return { active, setEditing, editPicked };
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

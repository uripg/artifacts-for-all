import { useEffect, useRef } from 'react';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';

// Selection commands shared by the canvas, slides and board (T-049). A studio passes the commands
// that make sense for it; keys for missing commands stay unbound. Text fields keep their own keys.
export type SelectionCommands = {
  enabled: boolean;
  hasSelection: boolean;
  selectAll?: () => void;
  clear?: () => void;
  remove?: () => void;
  duplicate?: () => void;
  nudge?: (dx: number, dy: number) => void;
  step?: (dir: 1 | -1) => void;
  reorder?: (dir: 1 | -1) => void;
  /** Writes the selection to the clipboard; false lets the browser copy as usual. */
  copy?: (dt: DataTransfer) => boolean;
  /** Pastes a pokki clip; false lets the browser paste as usual. */
  paste?: (dt: DataTransfer) => boolean;
};

const editable = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
// Text selected on the page is the user's to copy.
const textSelected = () => {
  const s = window.getSelection();
  return Boolean(s && !s.isCollapsed && s.toString().trim());
};

export function useSelectionCommands(c: SelectionCommands): void {
  const ref = useRef(c);
  ref.current = c;
  const hk = useAppHotkeys();
  const on = (has: unknown, needsSelection = true) => ({
    enabled: c.enabled && Boolean(has) && (!needsSelection || c.hasSelection),
    ignoreInputs: true,
  });
  const nudge = (dx: number, dy: number) => () => ref.current.nudge?.(dx, dy);
  useHotkey(hk['sel.all'], () => ref.current.selectAll?.(), on(c.selectAll, false));
  useHotkey(hk['sel.clear'], () => ref.current.clear?.(), on(c.clear));
  useHotkey(hk['sel.delete'], () => ref.current.remove?.(), on(c.remove));
  useHotkey(hk['sel.deleteAlt'], () => ref.current.remove?.(), on(c.remove));
  useHotkey(hk['sel.duplicate'], () => ref.current.duplicate?.(), on(c.duplicate));
  useHotkey(hk['sel.up'], nudge(0, -1), on(c.nudge));
  useHotkey(hk['sel.down'], nudge(0, 1), on(c.nudge));
  useHotkey(hk['sel.left'], nudge(-1, 0), on(c.nudge));
  useHotkey(hk['sel.right'], nudge(1, 0), on(c.nudge));
  useHotkey(hk['sel.upBig'], nudge(0, -10), on(c.nudge));
  useHotkey(hk['sel.downBig'], nudge(0, 10), on(c.nudge));
  useHotkey(hk['sel.leftBig'], nudge(-10, 0), on(c.nudge));
  useHotkey(hk['sel.rightBig'], nudge(10, 0), on(c.nudge));
  useHotkey(hk['sel.next'], () => ref.current.step?.(1), on(c.step));
  useHotkey(hk['sel.prev'], () => ref.current.step?.(-1), on(c.step));
  useHotkey(hk['sel.forward'], () => ref.current.reorder?.(1), on(c.reorder));
  useHotkey(hk['sel.backward'], () => ref.current.reorder?.(-1), on(c.reorder));

  useEffect(() => {
    const onCopy = (e: ClipboardEvent, cut: boolean) => {
      const cur = ref.current;
      if (!cur.enabled || !cur.hasSelection || !cur.copy || !e.clipboardData) return;
      if (editable(e.target) || editable(document.activeElement) || textSelected()) return;
      if (!cur.copy(e.clipboardData)) return;
      e.preventDefault();
      if (cut) cur.remove?.();
    };
    const copy = (e: ClipboardEvent) => onCopy(e, false);
    const cut = (e: ClipboardEvent) => onCopy(e, true);
    const paste = (e: ClipboardEvent) => {
      const cur = ref.current;
      if (!cur.enabled || !cur.paste || !e.clipboardData) return;
      if (editable(e.target) || editable(document.activeElement)) return;
      if (cur.paste(e.clipboardData)) e.preventDefault();
    };
    document.addEventListener('copy', copy);
    document.addEventListener('cut', cut);
    document.addEventListener('paste', paste);
    return () => {
      document.removeEventListener('copy', copy);
      document.removeEventListener('cut', cut);
      document.removeEventListener('paste', paste);
    };
  }, []);
}

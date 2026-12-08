import { defineAppHotkeys, formatForDisplay, useAppHotkeys } from '@tanstack/react-hotkeys';

// Every app shortcut, declared once (T-045). Bindings use Mod (Cmd on macOS, Ctrl elsewhere); physical
// [Code] keys only where position matters. Later tickets add commands here; the cheat sheet,
// palette and rebinding read this list.
const definitions = {
  'menu.close': { hotkey: 'Escape', meta: { name: 'Close the menu', group: 'General' } },
  'doc.dismiss': { hotkey: 'Escape', meta: { name: 'Hide the selection toolbar', group: 'General' } },
  'present.next': { hotkey: 'ArrowRight', meta: { name: 'Next slide', group: 'View' } },
  'present.prev': { hotkey: 'ArrowLeft', meta: { name: 'Previous slide', group: 'View' } },
  'present.grid': { hotkey: 'G', meta: { name: 'Toggle slide grid', group: 'View' } },
  'present.notes': { hotkey: 'N', meta: { name: 'Toggle speaker notes', group: 'View' } },
  'present.exit': { hotkey: 'Escape', meta: { name: 'Leave the presentation', group: 'View' } },
  'edit.undo': { hotkey: 'Mod+Z', meta: { name: 'Undo', group: 'Edit' } },
  'edit.redo': { hotkey: 'Mod+Shift+Z', meta: { name: 'Redo', group: 'Edit' } },
  'edit.redoAlt': { hotkey: 'Mod+Y', meta: { name: 'Redo (alternative)', group: 'Edit' } },
} as const;
// shortcut: defineAppHotkeys validates its input only on TypeScript 6+; this repo is on TS 5, so the
// check is skipped with a cast (keys and bindings stay typed). Drop the cast after upgrading TypeScript.
export const appHotkeys = defineAppHotkeys<typeof definitions>(definitions as never);
export type AppHotkeyId = keyof typeof appHotkeys;

// Chords the browser keeps for itself: never bind them.
export const RESERVED_CHORDS = ['Mod+W', 'Mod+T', 'Mod+N', 'Mod+L', 'Mod+R', 'Mod+Q'];

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** The aria-keyshortcuts value for a hotkey ("Meta+K", "Control+Shift+Z", sequences space-separated). */
export function ariaKeys(hotkey: string | readonly string[], mac = isMac()): string {
  const one = (h: string) => h.replace(/\bMod\b/g, mac ? 'Meta' : 'Control').replace(/\[(?:Key|Digit)?([^\]]+)\]/g, '$1');
  return typeof hotkey === 'string' ? one(hotkey) : hotkey.map(one).join(' ');
}

/** The current binding of an app hotkey as a label and as aria-keyshortcuts, for the button it triggers. */
export function useHotkeyLabel(id: AppHotkeyId): { label: string; aria: string } | null {
  const hotkey = useAppHotkeys()[id]?.hotkey as string | string[] | null | undefined;
  if (!hotkey) return null;
  const label = formatForDisplay(hotkey as never);
  return { label: Array.isArray(label) ? label.flat().join(' ') : label, aria: ariaKeys(hotkey) };
}

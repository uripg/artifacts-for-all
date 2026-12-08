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
  'sel.all': { hotkey: 'Mod+A', meta: { name: 'Select all', group: 'Selection' } },
  'sel.clear': { hotkey: 'Escape', meta: { name: 'Clear the selection', group: 'Selection' } },
  'sel.delete': { hotkey: 'Delete', meta: { name: 'Delete the selection', group: 'Selection' } },
  'sel.deleteAlt': { hotkey: 'Backspace', meta: { name: 'Delete the selection (alternative)', group: 'Selection' } },
  'sel.duplicate': { hotkey: 'Mod+D', meta: { name: 'Duplicate', group: 'Selection' } },
  'sel.up': { hotkey: 'ArrowUp', meta: { name: 'Nudge up', group: 'Selection' } },
  'sel.down': { hotkey: 'ArrowDown', meta: { name: 'Nudge down', group: 'Selection' } },
  'sel.left': { hotkey: 'ArrowLeft', meta: { name: 'Nudge left', group: 'Selection' } },
  'sel.right': { hotkey: 'ArrowRight', meta: { name: 'Nudge right', group: 'Selection' } },
  'sel.upBig': { hotkey: 'Shift+ArrowUp', meta: { name: 'Nudge up 10', group: 'Selection' } },
  'sel.downBig': { hotkey: 'Shift+ArrowDown', meta: { name: 'Nudge down 10', group: 'Selection' } },
  'sel.leftBig': { hotkey: 'Shift+ArrowLeft', meta: { name: 'Nudge left 10', group: 'Selection' } },
  'sel.rightBig': { hotkey: 'Shift+ArrowRight', meta: { name: 'Nudge right 10', group: 'Selection' } },
  'sel.next': { hotkey: 'Tab', meta: { name: 'Select the next item', group: 'Selection' } },
  'sel.prev': { hotkey: 'Shift+Tab', meta: { name: 'Select the previous item', group: 'Selection' } },
  'sel.forward': { hotkey: 'Mod+[BracketRight]', meta: { name: 'Bring forward', group: 'Selection' } },
  'sel.backward': { hotkey: 'Mod+[BracketLeft]', meta: { name: 'Send backward', group: 'Selection' } },
  // Physical keys for zoom, so they match on every layout and never reach the browser's zoom.
  'view.zoomIn': { hotkey: 'Mod+[Equal]', meta: { name: 'Zoom in', group: 'View' } },
  'view.zoomOut': { hotkey: 'Mod+[Minus]', meta: { name: 'Zoom out', group: 'View' } },
  'view.zoomReset': { hotkey: 'Mod+[Digit0]', meta: { name: 'Zoom to 100%', group: 'View' } },
  'view.fitAll': { hotkey: 'Shift+[Digit1]', meta: { name: 'Fit everything', group: 'View' } },
  'view.fitSelection': { hotkey: 'Shift+[Digit2]', meta: { name: 'Zoom to the selection', group: 'View' } },
  'view.hand': { hotkey: 'H', meta: { name: 'Hand tool (drag to pan)', group: 'View' } },
  'view.select': { hotkey: 'V', meta: { name: 'Select tool', group: 'View' } },
  'view.nextPage': { hotkey: 'Mod+Alt+ArrowDown', meta: { name: 'Next canvas page', group: 'View' } },
  'view.prevPage': { hotkey: 'Mod+Alt+ArrowUp', meta: { name: 'Previous canvas page', group: 'View' } },
  'slides.next': { hotkey: 'ArrowRight', meta: { name: 'Next slide', group: 'Slides' } },
  'slides.prev': { hotkey: 'ArrowLeft', meta: { name: 'Previous slide', group: 'Slides' } },
  'slides.pageDown': { hotkey: 'PageDown', meta: { name: 'Next slide', group: 'Slides' } },
  'slides.pageUp': { hotkey: 'PageUp', meta: { name: 'Previous slide', group: 'Slides' } },
  'slides.first': { hotkey: 'Home', meta: { name: 'First slide', group: 'Slides' } },
  'slides.last': { hotkey: 'End', meta: { name: 'Last slide', group: 'Slides' } },
  'slides.present': { hotkey: 'F', meta: { name: 'Present', group: 'Slides' } },
  'slides.presentAlt': { hotkey: 'Mod+Enter', meta: { name: 'Present (alternative)', group: 'Slides' } },
  'go.home': { hotkey: ['G', 'H'], meta: { name: 'Go home', group: 'Navigation' } },
  'go.dashboard': { hotkey: ['G', 'D'], meta: { name: 'Go to your pokkis', group: 'Navigation' } },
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

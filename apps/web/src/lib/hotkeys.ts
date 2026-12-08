import { defineAppHotkeys, formatForDisplay, useAppHotkeys } from '@tanstack/react-hotkeys';

// Every app shortcut, declared once (T-045). Bindings use Mod (Cmd on macOS, Ctrl elsewhere); physical
// [Code] keys only where position matters. Later tickets add commands here; the cheat sheet,
// palette and rebinding read this list.
const definitions = {
  'app.palette': { hotkey: 'Mod+K', meta: { name: 'Open the command palette', group: 'General' } },
  'app.cheatsheet': { hotkey: '?', meta: { name: 'Show keyboard shortcuts', group: 'General' } },
  'pokki.save': { hotkey: 'Mod+S', meta: { name: 'Save a version', group: 'Pokki' } },
  'pokki.share': { hotkey: 'Mod+Shift+S', meta: { name: 'Share', group: 'Pokki' } },
  'pokki.export': { hotkey: 'Mod+Shift+E', meta: { name: 'Export', group: 'Pokki' } },
  'pokki.history': { hotkey: 'Mod+Shift+H', meta: { name: 'Version history', group: 'Pokki' } },
  'comments.new': { hotkey: 'C', meta: { name: 'Comment on the selection', group: 'Comments' } },
  'comments.toggle': { hotkey: 'Mod+Shift+C', meta: { name: 'Show or hide comments', group: 'Comments' } },
  'comments.submit': { hotkey: 'Mod+Enter', meta: { name: 'Post the comment (in the comment box)', group: 'Comments' } },
  'agent.ask': { hotkey: 'Mod+J', meta: { name: 'Ask the agent', group: 'Agent' } },
  'nav.search': { hotkey: '/', meta: { name: 'Search your pokkis', group: 'Navigation' } },
  'picker.toggle': { hotkey: 'P', meta: { name: 'Pick an element', group: 'Picker' } },
  'picker.exit': { hotkey: 'Escape', meta: { name: 'Leave the picker', group: 'Picker' } },
  'picker.parent': { hotkey: 'Alt+ArrowUp', meta: { name: 'Pick the parent element', group: 'Picker' } },
  'picker.child': { hotkey: 'Alt+ArrowDown', meta: { name: 'Pick the first child', group: 'Picker' } },
  'picker.prev': { hotkey: 'Alt+ArrowLeft', meta: { name: 'Pick the previous sibling', group: 'Picker' } },
  'picker.next': { hotkey: 'Alt+ArrowRight', meta: { name: 'Pick the next sibling', group: 'Picker' } },
  'picker.ask': { hotkey: 'Enter', meta: { name: 'Ask the agent about the pick', group: 'Picker' } },
  'picker.edit': { hotkey: 'E', meta: { name: 'Edit the pick in place', group: 'Picker' } },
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
export const RESERVED_CHORDS = ['Mod+W', 'Mod+T', 'Mod+N', 'Mod+L', 'Mod+R', 'Mod+Q', 'Mod+Shift+W', 'Mod+Shift+T', 'Mod+Shift+N'];

/** True for a binding the browser keeps (physical or not: Mod+[KeyW] is Mod+W). */
export function isReservedChord(hotkey: string | readonly string[]): boolean {
  const label = displayHotkey(hotkey);
  return RESERVED_CHORDS.some((r) => displayHotkey(r) === label);
}

// The user's own bindings (T-054), saved in this browser; only differences from the defaults.
const CUSTOM_KEY = 'pokki.hotkeys';
type Custom = Record<string, string | string[] | null>;

/** Saved bindings, dropping anything that is not a known command or a binding (stored data is untrusted). */
export function loadCustomHotkeys(storage: Pick<Storage, 'getItem'> = localStorage): Custom {
  let raw: unknown;
  try {
    raw = JSON.parse(storage.getItem(CUSTOM_KEY) ?? '{}');
  } catch {
    return {};
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Custom = {};
  for (const [id, v] of Object.entries(raw)) {
    if (!(id in definitions)) continue;
    const ok = v === null || (typeof v === 'string' && v.length < 64) || (Array.isArray(v) && v.length <= 4 && v.every((s) => typeof s === 'string' && s.length < 64));
    if (ok) out[id] = v as Custom[string];
  }
  return out;
}

export function saveCustomHotkeys(custom: object, storage: Pick<Storage, 'setItem'> = localStorage): void {
  try {
    storage.setItem(CUSTOM_KEY, JSON.stringify(custom));
  } catch {
    // storage full or blocked: the change still applies for this session
  }
}

const isMac = () => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);

/** The aria-keyshortcuts value for a hotkey ("Meta+K", "Control+Shift+Z", sequences space-separated). */
export function ariaKeys(hotkey: string | readonly string[], mac = isMac()): string {
  const one = (h: string) => h.replace(/\bMod\b/g, mac ? 'Meta' : 'Control').replace(/\[(?:Key|Digit)?([^\]]+)\]/g, '$1');
  return typeof hotkey === 'string' ? one(hotkey) : hotkey.map(one).join(' ');
}

/** A binding as people read it ("⌘ K", "G then H"). */
export function displayHotkey(hotkey: string | readonly string[]): string {
  const label = formatForDisplay(hotkey as never) as string | string[];
  return Array.isArray(label) ? label.flat().join(' then ') : label;
}

/** The current binding of an app hotkey as a label and as aria-keyshortcuts, for the button it triggers. */
export function useHotkeyLabel(id: AppHotkeyId): { label: string; aria: string } | null {
  const hotkey = useAppHotkeys()[id]?.hotkey as string | string[] | null | undefined;
  if (!hotkey) return null;
  return { label: displayHotkey(hotkey), aria: ariaKeys(hotkey) };
}

const CODE_CHARS: Record<string, string> = { Equal: '=', Minus: '-', BracketLeft: '[', BracketRight: ']', Slash: '/', Period: '.', Comma: ',' };
const SHIFTED_DIGITS = ')!@#$%^&*(';

/** The keydown a binding step stands for, so a command can be run by replaying its keys. */
export function chordEvent(chord: string, mac = isMac()): KeyboardEventInit {
  const parts = chord.split('+');
  const last = parts.pop() || '+';
  const mods = new Set(parts);
  const shift = mods.has('Shift');
  const phys = /^\[(.+)\]$/.exec(last)?.[1];
  let key = last;
  let code = phys;
  if (phys) {
    const digit = /^Digit(\d)$/.exec(phys)?.[1];
    key = /^Key(.)$/.exec(phys)?.[1]?.toLowerCase() ?? (digit !== undefined ? (shift ? SHIFTED_DIGITS[+digit]! : digit) : CODE_CHARS[phys] ?? phys);
  } else if (key.length === 1) {
    key = shift ? key.toUpperCase() : key.toLowerCase();
    if (/^[a-z]$/i.test(key)) code = `Key${key.toUpperCase()}`;
  }
  return {
    key,
    code: code ?? key,
    ctrlKey: mods.has('Control') || (mods.has('Mod') && !mac),
    metaKey: mods.has('Meta') || (mods.has('Mod') && mac),
    shiftKey: shift || key === '?',
    altKey: mods.has('Alt'),
    bubbles: true,
    cancelable: true,
  };
}

/** Runs a command by replaying its binding on the page (each step of a sequence in turn). */
export function runHotkey(hotkey: string | readonly string[]): void {
  for (const step of typeof hotkey === 'string' ? [hotkey] : hotkey) {
    document.body.dispatchEvent(new KeyboardEvent('keydown', chordEvent(step)));
  }
}

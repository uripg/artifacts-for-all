// Shortcuts that may leave the sandboxed iframe for the app (T-046): undo/redo, the palette, Escape,
// the cheat sheet, and the picker keys. Plain typing never leaves, and nothing typed in a field does.
// Kept free of closures and imports: the sandbox inlines this function's source.
export function forwardableKey(
  e: { key: string; ctrlKey: boolean; metaKey: boolean; altKey: boolean; shiftKey: boolean },
  editable: boolean,
  picking: boolean,
): boolean {
  if (editable) return false;
  var k = String(e.key).toLowerCase();
  var mod = e.ctrlKey || e.metaKey;
  if (mod && !e.altKey) return k === 'z' || k === 'y' || k === 'k';
  if (e.altKey && !mod) return picking && (k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright');
  if (mod || e.altKey) return false;
  if (k === 'escape' || k === '?') return true;
  return picking && (k === 'p' || k === 'c' || k === 'e' || k === 'enter');
}

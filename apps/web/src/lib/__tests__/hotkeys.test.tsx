// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { formatForDisplay, HotkeysProvider, useHotkey } from '@tanstack/react-hotkeys';
import { OverlayScope } from '../../components/ui/overlay-scope';
import { appHotkeys, ariaKeys, RESERVED_CHORDS } from '../hotkeys';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function DialogKeys({ onEsc }: { onEsc: () => void }) {
  useHotkey('Escape', onEsc);
  return null;
}
function Page({ onG, onEsc, dialog }: { onG: () => void; onEsc: () => void; dialog: boolean }) {
  useHotkey('G', onG);
  return (
    <>
      <input aria-label="field" />
      {dialog && (
        <OverlayScope>
          <DialogKeys onEsc={onEsc} />
        </OverlayScope>
      )}
    </>
  );
}

const press = (key: string, target: EventTarget = document.body) =>
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, code: key.length === 1 ? `Key${key.toUpperCase()}` : key, bubbles: true }));
  });

describe('app hotkeys (T-045)', () => {
  it('pauses page shortcuts while an overlay is open, and leaves text fields alone', async () => {
    const onG = vi.fn();
    const onEsc = vi.fn();
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    const render = (dialog: boolean) =>
      act(() =>
        root.render(
          <HotkeysProvider appHotkeys={appHotkeys}>
            <Page onG={onG} onEsc={onEsc} dialog={dialog} />
          </HotkeysProvider>,
        ),
      );
    await render(false);
    await press('g');
    expect(onG).toHaveBeenCalledTimes(1);

    // Typing in a field never triggers app shortcuts.
    const input = host.querySelector('input')!;
    input.focus();
    await press('g', input);
    expect(onG).toHaveBeenCalledTimes(1);
    input.blur();

    await render(true);
    await press('g');
    expect(onG).toHaveBeenCalledTimes(1);
    await press('Escape');
    expect(onEsc).toHaveBeenCalledTimes(1);

    await render(false);
    await press('g');
    expect(onG).toHaveBeenCalledTimes(2);
    await act(() => root.unmount());
  });

  it('labels bindings per platform and never binds a browser-reserved chord', () => {
    expect(formatForDisplay('Mod+K', { platform: 'mac' })).toBe('⌘ K');
    expect(formatForDisplay('Mod+K', { platform: 'windows' })).toBe('Ctrl+K');
    expect(ariaKeys('Mod+Shift+Z', true)).toBe('Meta+Shift+Z');
    expect(ariaKeys('Mod+[BracketLeft]', false)).toBe('Control+BracketLeft');
    expect(ariaKeys(['G', 'H'])).toBe('G H');
    const bound = Object.values(appHotkeys).map((h) => (h as { hotkey: unknown }).hotkey);
    for (const chord of RESERVED_CHORDS) expect(bound).not.toContain(chord);
  });
});

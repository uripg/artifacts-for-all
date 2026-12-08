// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { HotkeysProvider, useHotkey } from '@tanstack/react-hotkeys';
import { CheatSheetList } from '../CommandCenter';
import { appHotkeys, chordEvent, displayHotkey, runHotkey } from '../../lib/hotkeys';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('cheat sheet and palette (T-051)', () => {
  it('lists every registered command with its current binding', async () => {
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(<HotkeysProvider appHotkeys={appHotkeys}><CheatSheetList /></HotkeysProvider>));
    const rows = [...host.querySelectorAll('li[data-id]')];
    const ids = Object.keys(appHotkeys);
    // Grouped by area, so compare as sets.
    expect(rows.map((r) => r.getAttribute('data-id')).sort()).toEqual([...ids].sort());
    for (const row of rows) {
      const def = (appHotkeys as Record<string, { hotkey: string | string[]; meta: { name: string } }>)[row.getAttribute('data-id')!]!;
      expect(row.textContent).toContain(def.meta.name);
      expect(row.querySelector('kbd')!.textContent).toBe(displayHotkey(def.hotkey));
    }
    await act(async () => root.unmount());
  });

  it('runs a command by replaying its binding, physical keys and sequences included', async () => {
    expect(chordEvent('Mod+[Equal]', false)).toMatchObject({ key: '=', code: 'Equal', ctrlKey: true, metaKey: false });
    expect(chordEvent('Shift+[Digit1]', true)).toMatchObject({ key: '!', code: 'Digit1', shiftKey: true });
    expect(chordEvent('Mod+Shift+Z', true)).toMatchObject({ key: 'Z', code: 'KeyZ', metaKey: true, shiftKey: true });
    const seen = vi.fn();
    const zoom = vi.fn();
    function Keys() {
      useHotkey(['G', 'H'], seen);
      useHotkey('Mod+[Equal]', zoom);
      return null;
    }
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(<HotkeysProvider><Keys /></HotkeysProvider>));
    await act(async () => {
      runHotkey(['G', 'H']);
      runHotkey('Mod+[Equal]');
    });
    expect(seen).toHaveBeenCalledTimes(1);
    expect(zoom).toHaveBeenCalledTimes(1);
    await act(async () => root.unmount());
  });
});

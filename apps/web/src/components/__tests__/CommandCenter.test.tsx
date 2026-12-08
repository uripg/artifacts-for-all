// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { HotkeysProvider, useAppHotkeys, useCustomHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { CheatSheetList } from '../CommandCenter';
import { appHotkeys, chordEvent, displayHotkey, isReservedChord, loadCustomHotkeys, runHotkey, saveCustomHotkeys } from '../../lib/hotkeys';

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

  it('keeps a rebinding across a reload, works at once, and drops junk from storage (T-054)', async () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    const zoom = vi.fn();
    let api: ReturnType<typeof useCustomHotkeys> | null = null;
    let label = '';
    function Probe() {
      api = useCustomHotkeys();
      const keys = useAppHotkeys();
      label = displayHotkey(keys['view.zoomIn'].hotkey as string);
      useHotkey(keys['view.zoomIn'], zoom);
      return null;
    }
    const mount = async (custom: object) => {
      const host = document.createElement('div');
      document.body.append(host);
      const root = createRoot(host);
      await act(async () =>
        root.render(
          <HotkeysProvider appHotkeys={appHotkeys} customHotkeys={custom as never} onCustomHotkeysChange={(c) => saveCustomHotkeys(c, storage)}>
            <Probe />
          </HotkeysProvider>,
        ),
      );
      return root;
    };
    let root = await mount(loadCustomHotkeys(storage));
    await act(async () => void api!.setCustomHotkey('view.zoomIn', 'Mod+Shift+[KeyU]'));
    expect(label).toBe(displayHotkey('Mod+Shift+[KeyU]'));
    await act(async () => runHotkey('Mod+Shift+[KeyU]'));
    expect(zoom).toHaveBeenCalledTimes(1);
    expect(JSON.parse(store.get('pokki.hotkeys')!)).toEqual({ 'view.zoomIn': 'Mod+Shift+[KeyU]' });
    await act(async () => root.unmount());
    // "Reload": a fresh provider from storage has the new binding.
    root = await mount(loadCustomHotkeys(storage));
    expect(label).toBe(displayHotkey('Mod+Shift+[KeyU]'));
    await act(async () => void api!.resetCustomHotkeys());
    expect(label).toBe(displayHotkey('Mod+[Equal]'));
    await act(async () => root.unmount());

    store.set('pokki.hotkeys', JSON.stringify({ 'view.zoomIn': 'Mod+J', 'no.such': 'X', 'view.zoomOut': { evil: 1 }, 'go.home': ['G', 'J'] }));
    expect(loadCustomHotkeys(storage)).toEqual({ 'view.zoomIn': 'Mod+J', 'go.home': ['G', 'J'] });
    store.set('pokki.hotkeys', '{broken');
    expect(loadCustomHotkeys(storage)).toEqual({});
    expect(isReservedChord('Mod+[KeyW]')).toBe(true);
    expect(isReservedChord('Mod+K')).toBe(false);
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

// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useIdleChrome } from '../useIdleChrome';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let seen: boolean[] = [];
function Probe({ enabled }: { enabled: boolean }) {
  seen.push(useIdleChrome(enabled, 1000));
  return <div data-chrome>toolbar</div>;
}

function mount(enabled: boolean) {
  const host = document.createElement('div');
  document.body.append(host);
  const root = createRoot(host);
  act(() => root.render(<Probe enabled={enabled} />));
  return () => act(() => root.unmount());
}

describe('useIdleChrome', () => {
  afterEach(() => {
    vi.useRealTimers();
    seen = [];
  });

  it('goes idle after the pointer rests, wakes on movement and on a frame relaying activity', () => {
    vi.useFakeTimers();
    window.matchMedia = (() => ({ matches: true })) as never;
    const unmount = mount(true);
    expect(seen.at(-1)).toBe(false);
    act(() => vi.advanceTimersByTime(1100));
    expect(seen.at(-1)).toBe(true);
    const move = (x: number) => window.dispatchEvent(Object.assign(new Event('pointermove'), { screenX: x, screenY: 10 }));
    act(() => move(5));
    expect(seen.at(-1)).toBe(false);
    act(() => vi.advanceTimersByTime(1100));
    expect(seen.at(-1)).toBe(true);
    // a layout shift under a resting pointer sends a move at the same spot: stays idle
    act(() => move(5));
    expect(seen.at(-1)).toBe(true);
    act(() => move(6));
    expect(seen.at(-1)).toBe(false);
    act(() => vi.advanceTimersByTime(1100));
    expect(seen.at(-1)).toBe(true);
    act(() => window.dispatchEvent(new MessageEvent('message', { data: { source: 'afa-app-sandbox', kind: 'activity' } })));
    expect(seen.at(-1)).toBe(false);
    unmount();
  });

  it('stays visible on touch screens and when disabled', () => {
    vi.useFakeTimers();
    window.matchMedia = (() => ({ matches: false })) as never;
    const a = mount(true);
    act(() => vi.advanceTimersByTime(5000));
    expect(seen.at(-1)).toBe(false);
    a();
    window.matchMedia = (() => ({ matches: true })) as never;
    const b = mount(false);
    act(() => vi.advanceTimersByTime(5000));
    expect(seen.at(-1)).toBe(false);
    b();
  });
});

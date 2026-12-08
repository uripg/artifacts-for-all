import { useEffect } from 'react';
import { forwardableKey } from '@afa/shared';
import { resolveClientSandboxOrigin } from './origin.js';

/** Frames whose picker is on or holds a pick (T-053): only they may send picker keys. */
export const pickingFrames = new Set<Window>();

// Forwarded keys are replayed with the viewer's rights, so a page that posts them without a key
// press must not get far: they need a recent user gesture and are capped per frame.
const MAX_KEYS_PER_SECOND = 8;
const recent = new WeakMap<object, number[]>();
function underRate(source: object, now = Date.now()): boolean {
  const times = (recent.get(source) ?? []).filter((t) => now - t < 1000);
  if (times.length >= MAX_KEYS_PER_SECOND) return false;
  recent.set(source, [...times, now]);
  return true;
}

type KeyMessage = { source: 'afa-app-sandbox'; kind: 'key'; key: string; code: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean };

/** A key forwarded by one of our sandbox frames: from a frame on this page whose src is the sandbox
 * origin (its documents are opaque, so origin is "null" or the sandbox origin), and on the allow-list. */
export function sandboxKey(
  ev: MessageEvent,
  sandboxOrigin: string,
  frames: Iterable<HTMLIFrameElement>,
  focused: Element | null = document.activeElement,
): KeyMessage | null {
  const d = ev.data as KeyMessage | null;
  if (!d || typeof d !== 'object' || d.source !== 'afa-app-sandbox' || d.kind !== 'key' || typeof d.key !== 'string') return null;
  if (ev.origin !== 'null' && ev.origin !== sandboxOrigin) return null;
  let ours: HTMLIFrameElement | null = null;
  for (const f of frames) {
    let origin = '';
    try {
      origin = new URL(f.src).origin;
    } catch {
      // no src: not ours
    }
    if (f.contentWindow && f.contentWindow === ev.source && origin === sandboxOrigin) ours = f;
  }
  // The key must have been pressed in that frame: it holds focus. A page posting fake keys while the
  // person works elsewhere (typing on the host, or in another frame) is ignored.
  if (!ours || focused !== ours) return null;
  // The frame runs untrusted HTML: enforce the allow-list here too.
  const k = { key: d.key, ctrlKey: !!d.ctrlKey, metaKey: !!d.metaKey, altKey: !!d.altKey, shiftKey: !!d.shiftKey };
  const picking = pickingFrames.has(ev.source as Window);
  if (!forwardableKey(k, false, picking)) return null;
  const activation = (navigator as { userActivation?: { isActive: boolean } }).userActivation;
  if (activation && !activation.isActive) return null;
  if (!underRate(ev.source as object)) return null;
  return { ...d, ...k, code: String(d.code ?? '') };
}

/** Replays allowed shortcuts pressed inside sandbox frames into the app's hotkeys (mount once). */
export function useSandboxKeyBridge(): void {
  useEffect(() => {
    const origin = resolveClientSandboxOrigin();
    const onMessage = (ev: MessageEvent) => {
      const k = sandboxKey(ev, origin, document.querySelectorAll('iframe'));
      if (!k) return;
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: k.key, code: k.code, ctrlKey: k.ctrlKey, metaKey: k.metaKey, shiftKey: k.shiftKey, altKey: k.altKey, bubbles: true, cancelable: true }),
      );
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);
}

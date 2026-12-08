import { useEffect } from 'react';
import { forwardableKey } from '@afa/shared';
import { resolveClientSandboxOrigin } from './origin.js';

type KeyMessage = { source: 'afa-app-sandbox'; kind: 'key'; key: string; code: string; ctrlKey: boolean; metaKey: boolean; shiftKey: boolean; altKey: boolean };

/** A key forwarded by one of our sandbox frames: from a frame on this page whose src is the sandbox
 * origin (its documents are opaque, so origin is "null" or the sandbox origin), and on the allow-list. */
export function sandboxKey(ev: MessageEvent, sandboxOrigin: string, frames: Iterable<HTMLIFrameElement>): KeyMessage | null {
  const d = ev.data as KeyMessage | null;
  if (!d || typeof d !== 'object' || d.source !== 'afa-app-sandbox' || d.kind !== 'key' || typeof d.key !== 'string') return null;
  if (ev.origin !== 'null' && ev.origin !== sandboxOrigin) return null;
  let ours = false;
  for (const f of frames) {
    if (f.contentWindow && f.contentWindow === ev.source && (f.src || '').startsWith(sandboxOrigin)) ours = true;
  }
  if (!ours) return null;
  // The frame runs untrusted HTML: enforce the allow-list here too.
  const k = { key: d.key, ctrlKey: !!d.ctrlKey, metaKey: !!d.metaKey, altKey: !!d.altKey, shiftKey: !!d.shiftKey };
  return forwardableKey(k, false, true) ? { ...d, ...k, code: String(d.code ?? '') } : null;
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

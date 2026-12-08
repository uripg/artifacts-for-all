import { useEffect, useState } from 'react';

/** True once the pointer has rested for `ms`: pages hide elements marked data-chrome so the pokki gets the room.
 *  Pointer movement (also inside sandboxed frames, which relay it) shows them again. Off for touch screens,
 *  and never while the pointer or focus is on the chrome or a menu or dialog is open. */
export function useIdleChrome(enabled: boolean, ms = 2500): boolean {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    setIdle(false);
    if (!enabled || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) return;
    let timer = 0;
    let lastX = -1;
    let lastY = -1;
    const busy = () =>
      Boolean(document.querySelector('[data-chrome]:hover, [data-chrome]:focus-within, [role="menu"], [role="dialog"], [role="listbox"]'));
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => (busy() ? wake() : setIdle(true)), ms);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.data && typeof e.data === 'object' && e.data.kind === 'activity') wake();
    };
    // Browsers send a pointermove when the layout shifts under a resting pointer (as hiding the chrome does): skip those.
    const onMove = (e: PointerEvent) => {
      if (e.screenX === lastX && e.screenY === lastY) return;
      lastX = e.screenX;
      lastY = e.screenY;
      wake();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('message', onMessage);
    wake();
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('message', onMessage);
    };
  }, [enabled, ms]);
  return idle;
}

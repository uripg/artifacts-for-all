import { useEffect } from 'react';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import type { ReactFlowInstance } from '@xyflow/react';

/** Zoom and fit keys for a React Flow studio (canvas, diagram): the flow zooms, never the page (T-050). */
export function useFlowViewKeys(rf: Pick<ReactFlowInstance, 'zoomIn' | 'zoomOut' | 'zoomTo' | 'fitView'>, fitSelection?: () => void): void {
  const keys = useAppHotkeys();
  const anyInput = { ignoreInputs: false } as const; // the flow owns zoom, even from a field
  useHotkey(keys['view.zoomIn'], () => void rf.zoomIn({ duration: 150 }), anyInput);
  useHotkey(keys['view.zoomOut'], () => void rf.zoomOut({ duration: 150 }), anyInput);
  useHotkey(keys['view.zoomReset'], () => void rf.zoomTo(1, { duration: 150 }), anyInput);
  useHotkey(keys['view.fitAll'], () => void rf.fitView({ padding: 0.12, duration: 300 }));
  useHotkey(keys['view.fitSelection'], () => fitSelection?.(), { enabled: Boolean(fitSelection) });
  // The other keys browsers zoom with (Mod+Shift+=, numpad).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const act =
        e.code === 'NumpadAdd' || (e.code === 'Equal' && e.shiftKey) ? 'in'
        : e.code === 'NumpadSubtract' || (e.code === 'Minus' && e.shiftKey) ? 'out'
        : e.code === 'Numpad0' ? 'reset'
        : null;
      if (!act) return;
      e.preventDefault();
      if (act === 'in') void rf.zoomIn({ duration: 150 });
      else if (act === 'out') void rf.zoomOut({ duration: 150 });
      else void rf.zoomTo(1, { duration: 150 });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [rf]);
}

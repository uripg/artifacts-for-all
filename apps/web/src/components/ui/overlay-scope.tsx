import { HotkeysProvider } from '@tanstack/react-hotkeys';
import type { ReactNode } from 'react';

// While an overlay (dialog, sheet, popover, menu) is open it owns the keyboard: page shortcuts pause.
export function OverlayScope({ children }: { children?: ReactNode }) {
  return (
    <HotkeysProvider scope="overlay" exclusive>
      {children}
    </HotkeysProvider>
  );
}

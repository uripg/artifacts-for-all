import { initObservability } from './lib/observability.js';
import * as Sentry from '@sentry/react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HotkeysProvider } from '@tanstack/react-hotkeys';
import './index.css';
import { App } from './App.js';
import { CommandCenter } from './components/CommandCenter.js';
import { appHotkeys, loadCustomHotkeys, saveCustomHotkeys } from './lib/hotkeys.js';

initObservability();

// Read once: the provider replaces its bindings whenever this value changes.
const savedHotkeys = loadCustomHotkeys();

createRoot(document.getElementById('root')!, {
  onUncaughtError: Sentry.reactErrorHandler(),
  onCaughtError: Sentry.reactErrorHandler(),
  onRecoverableError: Sentry.reactErrorHandler(),
}).render(
  <StrictMode>
    <HotkeysProvider appHotkeys={appHotkeys} customHotkeys={savedHotkeys as never} onCustomHotkeysChange={saveCustomHotkeys}>
      <App />
      <CommandCenter />
    </HotkeysProvider>
  </StrictMode>,
);

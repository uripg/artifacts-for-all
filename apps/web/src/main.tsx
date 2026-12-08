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

// After a deploy, an open tab asks for lazy chunks that no longer exist (the SPA fallback answers them with HTML)
// and the studio stays blank. Reload once to pick up the new build; the 30 s guard stops a loop if a chunk is truly broken.
window.addEventListener('vite:preloadError', (event) => {
  const last = Number(sessionStorage.getItem('afa:chunk-reload') || 0);
  if (Date.now() - last < 30_000) return;
  sessionStorage.setItem('afa:chunk-reload', String(Date.now()));
  event.preventDefault();
  window.location.reload();
});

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

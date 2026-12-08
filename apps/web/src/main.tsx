import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HotkeysProvider } from '@tanstack/react-hotkeys';
import './index.css';
import { App } from './App.js';
import { CommandCenter } from './components/CommandCenter.js';
import { appHotkeys, loadCustomHotkeys, saveCustomHotkeys } from './lib/hotkeys.js';

// Read once: the provider replaces its bindings whenever this value changes.
const savedHotkeys = loadCustomHotkeys();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HotkeysProvider appHotkeys={appHotkeys} customHotkeys={savedHotkeys as never} onCustomHotkeysChange={saveCustomHotkeys}>
      <App />
      <CommandCenter />
    </HotkeysProvider>
  </StrictMode>,
);

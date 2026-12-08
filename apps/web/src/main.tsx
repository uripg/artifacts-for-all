import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HotkeysProvider } from '@tanstack/react-hotkeys';
import './index.css';
import { App } from './App.js';
import { appHotkeys } from './lib/hotkeys.js';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HotkeysProvider appHotkeys={appHotkeys}>
      <App />
    </HotkeysProvider>
  </StrictMode>,
);

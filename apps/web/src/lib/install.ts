import { useState } from 'react';

export type Os = 'macos' | 'linux' | 'windows';
export const OS_LABEL: Record<Os, string> = { macos: 'macOS', linux: 'Linux', windows: 'Windows' };
export const OS_LIST: Os[] = ['macos', 'linux', 'windows'];
// The scripts are served by the worker (routes/cli.ts) and verify the binary's checksum.
export const INSTALL: Record<Os, string> = {
  macos: 'curl -fsSL https://pokki.me/install.sh | sh',
  linux: 'curl -fsSL https://pokki.me/install.sh | sh',
  windows: 'irm https://pokki.me/install.ps1 | iex',
};

export function detectOs(): Os {
  if (typeof navigator === 'undefined') return 'macos';
  const p = navigator.platform || navigator.userAgent;
  if (/Win/i.test(p)) return 'windows';
  if (/Mac|iPhone|iPad/i.test(p)) return 'macos';
  return 'linux';
}

/** The visitor's OS to start with; they can switch. */
export function useInstallOs() {
  return useState<Os>(detectOs);
}

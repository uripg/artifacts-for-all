import type { ArtifactType } from '@afa/shared';

export interface RecentArtifactItem {
  id: string;
  type: ArtifactType;
  title: string;
  url: string;
  editUrl?: string;
  updatedAt: number;
}

const THEME_KEY = 'afa:theme';
const API_KEY_STORAGE = 'afa:factory_api_key';
const RECENT_KEY = 'afa:recent_artifacts';

export function getStoredTheme(): 'dark' | 'light' {
  const val = localStorage.getItem(THEME_KEY);
  return val === 'light' ? 'light' : 'dark';
}

export function setStoredTheme(theme: 'dark' | 'light'): void {
  localStorage.setItem(THEME_KEY, theme);
  document.documentElement.classList.toggle('dark', theme === 'dark');
}

const SIGNED_IN_KEY = 'afa:signed-in';

/** Last known sign-in state (a bare flag), so a page can paint the right nav before /me answers; null = never seen. */
export function getSignedInHint(): boolean | null {
  const val = localStorage.getItem(SIGNED_IN_KEY);
  return val === null ? null : val === '1';
}

export function setSignedInHint(signedIn: boolean): void {
  localStorage.setItem(SIGNED_IN_KEY, signedIn ? '1' : '0');
}

export function getStoredFactoryKey(): string {
  return localStorage.getItem(API_KEY_STORAGE) || '';
}

export function setStoredFactoryKey(key: string): void {
  if (key.trim()) {
    localStorage.setItem(API_KEY_STORAGE, key.trim());
  } else {
    localStorage.removeItem(API_KEY_STORAGE);
  }
}

export function getEditSecretForArtifact(id: string): string | null {
  return sessionStorage.getItem(`afa:edit:${id}`);
}

export function setEditSecretForArtifact(id: string, secret: string): void {
  sessionStorage.setItem(`afa:edit:${id}`, secret);
}

export function clearEditSecretForArtifact(id: string): void {
  sessionStorage.removeItem(`afa:edit:${id}`);
}

export function getRecentArtifacts(): RecentArtifactItem[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function upsertRecentArtifact(item: RecentArtifactItem): void {
  const list = getRecentArtifacts().filter((x) => x.id !== item.id);
  list.unshift(item);
  localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 25)));
}

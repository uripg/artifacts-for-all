import { useCallback, useRef, useState, type ReactNode } from 'react';
import { MoonIcon, SunIcon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { track } from '@/lib/observability';

/** Signal's ink card: black on light, raised surface on dark. */
export const INK_CARD = 'rounded-3xl bg-[#08090a] text-[#f2f3f5] dark:border dark:border-border dark:bg-card';
export const INK_MUTED = 'text-[#b4b8bf] dark:text-muted-foreground';
export const INK_CHIP = 'bg-[#1d1f23] text-cta dark:bg-[#0d0e10]';

export function ThemeToggle({ theme, onToggle }: { theme: 'dark' | 'light'; onToggle: () => void }) {
  return (
    <Button variant="ghost" size="icon" onClick={onToggle} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </Button>
  );
}

export function SectionHead({
  label,
  title,
  children,
  className,
}: {
  label: string;
  title: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex max-w-3xl flex-col gap-3', className)}>
      <div className="font-display text-[22px] font-black tracking-[0.04em] text-foreground dark:text-cta">{label}</div>
      <h2 className="text-[32px] leading-[1.05] font-semibold tracking-[-0.02em] text-balance sm:text-[40px]">{title}</h2>
      {children && <p className="text-[16px] leading-[25px] text-muted-foreground">{children}</p>}
    </div>
  );
}

export function CodeChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code className={cn('inline-block rounded-xl bg-code px-3.5 py-2.5 font-mono text-[13px] leading-5 [overflow-wrap:anywhere] text-code-foreground', className)}>
      {children}
    </code>
  );
}

/** Copy to clipboard and remember which key was copied for 1.5 s. */
export function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const copy = useCallback(async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      track('copied', { what: key });
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(null), 1500);
    } catch {
      setCopied(null);
    }
  }, []);
  return { copied, copy };
}

export function formatBytesShort(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(0, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${+(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${+(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function daysLeft(expiresAt: number | null | undefined): number | null {
  if (!expiresAt) return null;
  return Math.max(0, Math.ceil((expiresAt - Date.now()) / 86_400_000));
}

export function timeAgo(ms: number | null | undefined): string {
  if (!ms) return 'Never';
  const s = Math.max(0, Math.round((Date.now() - ms) / 1000));
  if (s < 60) return 'Just now';
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d === 1) return 'Yesterday';
  if (d < 30) return `${d} days ago`;
  return new Date(ms).toLocaleDateString();
}

export function initials(name: string | null | undefined, email?: string | null): string {
  const src = (name || email || '?').trim();
  const parts = src.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? '')).toUpperCase();
}

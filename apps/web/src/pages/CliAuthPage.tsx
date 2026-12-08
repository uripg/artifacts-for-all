import { useEffect, useState } from 'react';
import { AlertCircleIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DotIcon, PokkiWordmark } from '@/components/brand/dots';
import { ProviderButtons } from '@/components/brand/providers';
import { CodeChip, ThemeToggle, initials } from '@/components/brand/site';
import { approveDeviceCode, getMe, signInWith, type AuthMeResponse } from '../lib/api.js';

/** Normalizes a typed device code to the XXXX-XXXX form the worker issues (crypto.ts randomHumanCode), or null. */
export function normalizeDeviceCode(raw: string): string | null {
  const s = raw.trim().toUpperCase().replace(/[\s-]/g, '');
  return /^[A-HJ-NP-Z2-9]{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4)}` : null;
}

interface CliAuthPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

export function CliAuthPage({ theme, onToggleTheme, onNavigate }: CliAuthPageProps) {
  const initialCode = (new URLSearchParams(window.location.search).get('code') || '').toUpperCase();

  const [code, setCode] = useState(initialCode);
  const [label, setLabel] = useState('Pokki CLI');
  const [authState, setAuthState] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<{ ok: true } | { ok: false; error: string } | null>(null);
  const approved = outcome?.ok === true;
  const error = outcome && !outcome.ok ? outcome.error : null;

  useEffect(() => {
    getMe()
      .then((res) => setAuthState(res))
      .catch(() => setOutcome({ ok: false, error: 'Could not check your session. Reload the page to try again.' }))
      .finally(() => setLoading(false));
  }, []);

  const returnTo = `/cli-auth${code ? `?code=${encodeURIComponent(code)}` : ''}`;

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = normalizeDeviceCode(code);
    if (!normalized) return setOutcome({ ok: false, error: 'Enter the 8-character code from your terminal, like ABCD-2345.' });
    setOutcome(null);
    setSubmitting(true);
    try {
      await approveDeviceCode(normalized, label);
      setOutcome({ ok: true });
    } catch (err) {
      setOutcome({ ok: false, error: err instanceof Error ? err.message : 'Authorization failed' });
    } finally {
      setSubmitting(false);
    }
  };

  const user = authState?.user;

  return (
    <div className="flex min-h-screen flex-col bg-background bg-dots text-foreground">
      <nav className="flex items-center justify-between px-6 py-5 sm:px-10">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          aria-label="Pokki home"
        >
          <PokkiWordmark />
        </a>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </nav>

      <main className="flex flex-1 items-center justify-center px-5 pb-16">
        <div className="flex w-full max-w-[460px] flex-col gap-6 rounded-[28px] border border-border bg-card p-9">
          {loading ? (
            <div className="py-12 text-center font-mono text-[12px] text-muted-foreground">Checking your session...</div>
          ) : approved ? (
            <div className="flex flex-col gap-5">
              <DotIcon kind="check" grid className="size-14 text-dot-on" label="Linked" />
              <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.02em]">CLI linked</h1>
              <p className="text-[15px] leading-[23px] text-muted-foreground">
                Signed in as {user?.email} on {label || 'this device'}. Close this tab and go back to your terminal.
              </p>
              <CodeChip className="w-full">$ pokki create doc --title "Spec"</CodeChip>
              <a
                href="/dashboard"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/dashboard');
                }}
                className="w-fit text-[14px] font-semibold underline underline-offset-4"
              >
                Go to your dashboard →
              </a>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-2.5">
                <div className="font-display text-[20px] font-black tracking-[0.04em] dark:text-cta">
                  {user ? 'STEP 2 OF 2' : 'STEP 1 OF 2'}
                </div>
                <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.02em]">Link the pokki CLI</h1>
                <p className="text-[15px] leading-[23px] text-muted-foreground">
                  {user
                    ? 'Your terminal showed a code after you ran pokki login. Enter it here.'
                    : 'Sign in first. Your code will be waiting on the next step.'}
                </p>
              </div>

              {!user ? (
                <>
                  {code && <CodeDisplay code={code} />}
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircleIcon />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <ProviderButtons
                    size="lg"
                    enabled={authState?.providers ?? null}
                    onPick={(p) => void signInWith(p, returnTo)}
                  />
                  {!authState?.providers.google && !authState?.providers.github && !authState?.providers.cloudflare && (
                    <p className="text-center font-mono text-[12px] text-muted-foreground">
                      No sign-in provider is set up. Add Google, GitHub or Cloudflare OAuth secrets to the worker.
                    </p>
                  )}
                </>
              ) : (
                <form onSubmit={handleApprove} className="flex flex-col gap-5">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="cli-code" className="font-mono text-[12px] font-bold text-muted-foreground">DEVICE CODE</label>
                    <input
                      id="cli-code"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="XXXX-XXXX"
                      autoComplete="one-time-code"
                      spellCheck={false}
                      className="h-[70px] w-full rounded-[16px] border-2 border-foreground bg-background text-center font-display text-[40px] font-black tracking-[0.12em] uppercase outline-none placeholder:text-muted-foreground/40 focus-visible:ring-4 focus-visible:ring-cta/60"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="cli-label" className="font-mono text-[12px] font-bold text-muted-foreground">DEVICE NAME</label>
                    <Input id="cli-label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="MacBook Pro / CI Runner" className="h-12" />
                  </div>

                  <div className="flex items-center gap-3 rounded-[16px] border-[1.5px] border-dashed border-border px-4 py-3">
                    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-[13px] font-semibold text-primary-foreground">
                      {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="size-full object-cover" /> : initials(user.name, user.email)}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-[14px] font-semibold">{user.name}</span>
                      <span className="truncate font-mono text-[12px] text-muted-foreground">
                        {user.email} · <span className="capitalize">{user.plan}</span>
                      </span>
                    </span>
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircleIcon />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" size="xl" disabled={submitting}>
                    {submitting ? 'Linking...' : 'Link this device'}
                  </Button>
                  <p className="text-[13px] text-muted-foreground">You can unlink this device any time from your dashboard.</p>
                </form>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function CodeDisplay({ code }: { code: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 rounded-[18px] bg-code px-4 py-4">
      <span className="font-mono text-[11px] font-bold tracking-[0.06em] text-[#9aa0a8]">CODE FROM YOUR TERMINAL</span>
      <span className="font-mono text-[26px] font-bold tracking-[0.2em] text-code-foreground">{code}</span>
    </div>
  );
}

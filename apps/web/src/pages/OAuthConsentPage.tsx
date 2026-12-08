import { useEffect, useState } from 'react';
import { AlertCircleIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PokkiWordmark } from '@/components/brand/dots';
import { ProviderButtons } from '@/components/brand/providers';
import { ThemeToggle, initials } from '@/components/brand/site';
import { getMe, oauthClientInfo, oauthDecide, signInWith, type AuthMeResponse } from '../lib/api.js';

// What each scope lets the app do, in the words the person decides on.
const SCOPE_TEXT: Record<string, string> = {
  'pokki:read': 'Read your pokkis, their comments and asks',
  'pokki:write': 'Create and change pokkis, and reply to comments',
  offline_access: 'Stay connected until you disconnect it',
  email: 'See your email address',
  profile: 'See your name',
};

interface OAuthConsentPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

/** An MCP client (Claude, an IDE) asks to act as the signed-in person (T-057). */
export function OAuthConsentPage({ theme, onToggleTheme, onNavigate }: OAuthConsentPageProps) {
  const params = new URLSearchParams(window.location.search);
  const clientId = params.get('client_id') || '';
  const scopes = (params.get('scope') || '').split(' ').filter((s) => SCOPE_TEXT[s]);
  const redirectHost = (() => {
    try {
      return new URL(params.get('redirect_uri') || '').host;
    } catch {
      return '';
    }
  })();
  const [auth, setAuth] = useState<AuthMeResponse | null>(null);
  // null while loading, false when the lookup failed: then the request can't be shown, so nothing is approved.
  const [clientName, setClientName] = useState<string | false | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState<'approve' | 'deny' | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMe().then(setAuth, () => setLoadError('Could not check your session. Reload the page to try again.'));
    oauthClientInfo(clientId).then(
      (c) => setClientName(c ? c.client_name || 'An unnamed app' : false),
      () => setClientName(false),
    );
  }, [clientId]);

  const decide = async (accept: boolean) => {
    setError(null);
    setBusy(accept ? 'approve' : 'deny');
    try {
      window.location.href = await oauthDecide(accept);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
      setBusy(null);
    }
  };

  const user = auth?.user;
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
          {loadError ? (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{loadError}</AlertDescription>
            </Alert>
          ) : !auth || clientName === null ? (
            <div className="py-12 text-center font-mono text-[12px] text-muted-foreground">Checking the request...</div>
          ) : (
            <>
              <div className="flex flex-col gap-2.5">
                <div className="font-display text-[20px] font-black tracking-[0.04em] dark:text-cta">CONNECT AN APP</div>
                <h1 className="text-[30px] leading-[1.1] font-semibold tracking-[-0.02em]">
                  {clientName || 'An app'} wants to use your Pokki account
                </h1>
                {redirectHost && (
                  <p className="text-[15px] leading-[23px] text-muted-foreground">
                    It will send you back to <span className="font-mono text-foreground">{redirectHost}</span>.
                  </p>
                )}
              </div>
              {!user ? (
                <ProviderButtons size="lg" enabled={auth.providers} onPick={(p) => void signInWith(p, window.location.pathname + window.location.search)} />
              ) : clientName === false ? (
                <Alert variant="destructive">
                  <AlertCircleIcon />
                  <AlertDescription>We could not look up this app, so it can't be approved. Start the connection again from the app.</AlertDescription>
                </Alert>
              ) : (
                <>
                  <ul className="flex flex-col gap-2.5" aria-label="What it can do">
                    {scopes.map((s) => (
                      <li key={s} className="flex items-baseline gap-3 text-[15px] leading-[23px]">
                        <span className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-cta" aria-hidden="true" />
                        {SCOPE_TEXT[s]}
                      </li>
                    ))}
                  </ul>
                  <div className="flex items-center gap-3 rounded-[16px] border-[1.5px] border-dashed border-border px-4 py-3">
                    <span className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-[13px] font-semibold text-primary-foreground">
                      {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="size-full object-cover" /> : initials(user.name, user.email)}
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-[14px] font-semibold">{user.name}</span>
                      <span className="truncate font-mono text-[12px] text-muted-foreground">{user.email}</span>
                    </span>
                  </div>
                  {error && (
                    <Alert variant="destructive">
                      <AlertCircleIcon />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <div className="flex flex-col gap-2.5">
                    <Button size="xl" disabled={busy !== null} onClick={() => void decide(true)}>
                      {busy === 'approve' ? 'Connecting...' : 'Approve'}
                    </Button>
                    <Button size="xl" variant="outline" disabled={busy !== null} onClick={() => void decide(false)}>
                      Deny
                    </Button>
                  </div>
                  <p className="text-[13px] text-muted-foreground">You can disconnect it any time from your dashboard.</p>
                </>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

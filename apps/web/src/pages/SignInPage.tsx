import { useEffect, useState } from 'react';
import { AlertCircleIcon } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { PokkiWordmark } from '@/components/brand/dots';
import { ProviderButtons, type Provider } from '@/components/brand/providers';
import { CodeChip, ThemeToggle } from '@/components/brand/site';
import { getMe, hasOAuthRequest, oauthContinue, signInWith, type AuthMeResponse } from '../lib/api.js';


const FACTS = [
  'A Pokki is a live page your coding agent makes: a doc, sheet, canvas, dashboard and more.',
  'Free accounts get 15 Pokkis, each kept for 14 days.',
  'Links are private by default. You choose who sees them.',
];

/** Only same-site paths are allowed back, so ?next= can't send people elsewhere. */
export function safeNext(raw: string | null): string {
  return raw && raw.startsWith('/') && !raw.startsWith('//') ? raw : '/dashboard';
}

interface SignInPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

export function SignInPage({ theme, onToggleTheme, onNavigate }: SignInPageProps) {
  const next = safeNext(new URLSearchParams(window.location.search).get('next'));
  const [auth, setAuth] = useState<AuthMeResponse | null>(null);
  const [busy, setBusy] = useState<Provider | null>(null);
  const [error, setError] = useState<string | null>(null);

  // An MCP client's authorization request (signed query) resumes after sign-in instead of going to ?next=.
  const oauth = hasOAuthRequest();
  const here = window.location.pathname + window.location.search;

  useEffect(() => {
    getMe().then(
      (me) => {
        if (!me.user) return setAuth(me);
        if (!oauth) return onNavigate(next);
        oauthContinue().then(
          (url) => void (window.location.href = url),
          (err: Error) => {
            // Signed in already: offering the buttons again would only loop back here.
            setAuth(me);
            setError(`${err.message}. You are signed in; start the connection again from the app.`);
          },
        );
      },
      () => setError('Could not reach Pokki. Reload the page to try again.'),
    );
  }, [next, oauth, onNavigate]);

  const start = async (provider: Provider) => {
    setError(null);
    setBusy(provider);
    try {
      await signInWith(provider, oauth ? here : next);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed');
      setBusy(null);
    }
  };

  const none = auth && !auth.providers.google && !auth.providers.github && !auth.providers.cloudflare;

  return (
    <div className="flex min-h-screen flex-wrap bg-background text-foreground">
      <section className="flex min-w-0 flex-[1_1_560px] flex-col justify-between gap-12 bg-dots-signal p-8 sm:p-14 dark:border-r dark:border-border">
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          aria-label="Pokki home"
          className="w-fit"
        >
          <PokkiWordmark />
        </a>
        <div className="flex max-w-[560px] flex-col gap-7">
          <h2 className="font-display text-[48px] leading-[0.98] font-black text-signal-foreground sm:text-[72px]">
            Sign in to keep your Pokkis.
          </h2>
          <ul className="flex flex-col gap-3.5">
            {FACTS.map((f) => (
              <li key={f} className="flex items-baseline gap-3 text-[17px] leading-[26px] text-foreground/80">
                <span className="size-2 shrink-0 -translate-y-0.5 rounded-full bg-signal-foreground" aria-hidden="true" />
                {f}
              </li>
            ))}
          </ul>
        </div>
        <div className="font-mono text-[12px] text-foreground/70">pokki.me</div>
      </section>

      {/* Stacked (phones, tablets): the sign-in buttons come first, the pitch after. */}
      <section className="relative flex min-w-0 flex-[1_1_520px] items-center justify-center px-6 py-14 max-lg:order-first">
        <div className="absolute top-6 right-6">
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
        <div className="flex w-full max-w-[400px] flex-col gap-7">
          <div className="flex flex-col gap-2">
            <h1 className="text-[36px] font-semibold tracking-[-0.02em]">Sign in</h1>
            <p className="text-[15px] leading-[23px] text-muted-foreground">New here? Signing in creates your free account.</p>
          </div>
          {!auth?.user && <ProviderButtons enabled={auth?.providers ?? null} busy={busy} onPick={(p) => void start(p)} />}
          {none && (
            <p className="text-center font-mono text-[12px] text-muted-foreground">
              No sign-in provider is set up. Add Google, GitHub or Cloudflare OAuth secrets to the worker.
            </p>
          )}
          {error && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="flex items-center gap-3 font-mono text-[12px] text-muted-foreground">
            <span className="flex-1 border-t-[3px] border-dotted border-border" />
            or from your terminal
            <span className="flex-1 border-t-[3px] border-dotted border-border" />
          </div>
          <div className="flex flex-col gap-2">
            <CodeChip>curl -fsSL https://pokki.me/install.sh | sh</CodeChip>
            <span className="text-[13px] leading-5 text-muted-foreground">The CLI opens this page to link your account.</span>
          </div>
        </div>
      </section>
    </div>
  );
}

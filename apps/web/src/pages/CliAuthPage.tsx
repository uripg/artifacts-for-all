import { useEffect, useState } from 'react';
import {
  CheckCircle2Icon,
  ShieldCheckIcon,
  TerminalIcon,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
  approveDeviceCode,
  getMe,
  signInWith,
  type AuthMeResponse,
} from '../lib/api.js';

interface CliAuthPageProps {
  onNavigateHome: () => void;
}

export function CliAuthPage({ onNavigateHome }: CliAuthPageProps) {
  const initialCode =
    typeof window !== 'undefined'
      ? (new URLSearchParams(window.location.search).get('code') || '').toUpperCase()
      : '';

  const [code, setCode] = useState(initialCode);
  const [label, setLabel] = useState('Pokki CLI');
  const [authState, setAuthState] = useState<AuthMeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [approved, setApproved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMe()
      .then((res) => setAuthState(res))
      .finally(() => setLoading(false));
  }, []);

  const returnTo = `/cli-auth${code ? `?code=${encodeURIComponent(code)}` : ''}`;

  const handleApprove = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await approveDeviceCode(code, label);
      setApproved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authorization failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-md rounded-[12px] border border-border bg-card p-6 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-[8px] border border-border bg-muted/40">
              <TerminalIcon className="size-4 text-cta" />
            </div>
            <div>
              <h1 className="text-[15px] font-[510] tracking-[-0.011em] text-foreground">
                Authorize Pokki CLI
              </h1>
              <p className="font-mono text-[11px] text-muted-foreground">pokki.me · Device Flow</p>
            </div>
          </div>
          <Button type="button" variant="ghost" size="xs" onClick={onNavigateHome}>
            Home
          </Button>
        </div>

        {loading ? (
          <div className="py-10 text-center text-xs text-muted-foreground">
            Checking session...
          </div>
        ) : approved ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center">
            <CheckCircle2Icon className="size-10 text-[#27a644]" />
            <div className="text-sm font-[510] text-foreground">CLI Authorized</div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Your terminal has been linked to{' '}
              <span className="font-mono text-foreground">{authState?.user?.email}</span>. You can
              close this tab and return to your terminal.
            </p>
            <Button type="button" variant="outline" size="sm" onClick={onNavigateHome}>
              Open Pokki Dashboard
            </Button>
          </div>
        ) : !authState?.user ? (
          <div className="flex flex-col gap-4">
            {code && (
              <div className="rounded-[8px] border border-border bg-muted/30 p-3 text-center">
                <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                  Device Code
                </div>
                <div className="mt-1 font-mono text-xl font-[510] tracking-widest text-foreground">
                  {code}
                </div>
              </div>
            )}

            <p className="text-xs leading-relaxed text-muted-foreground">
              Sign in to link the <code className="text-foreground">pokki</code> CLI to your
              account. Free accounts include 15 active Pokkis with 14-day auto-expiry.
            </p>

            <div className="flex flex-col gap-2">
              <Button
                type="button"
                disabled={!authState?.providers.google}
                onClick={() => void signInWith('google', returnTo)}
                className="h-9 w-full bg-[#ffffff] text-[13px] font-[510] text-[#08090a] hover:bg-[#e5e5e6]"
              >
                Continue with Google
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!authState?.providers.github}
                onClick={() => void signInWith('github', returnTo)}
                className="h-9 w-full text-[13px] font-[510]"
              >
                Continue with GitHub
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={!authState?.providers.cloudflare}
                onClick={() => void signInWith('cloudflare', returnTo)}
                className="h-9 w-full text-[13px] font-[510]"
              >
                Continue with Cloudflare
              </Button>
              {!authState?.providers.google && !authState?.providers.github && !authState?.providers.cloudflare && (
                <p className="text-center font-mono text-[11px] text-muted-foreground">
                  Configure Google, GitHub or Cloudflare OAuth to enable sign-in.
                </p>
              )}
            </div>
          </div>
        ) : (
          <form onSubmit={handleApprove} className="flex flex-col gap-4">
            <div className="flex items-center justify-between rounded-[8px] border border-border bg-muted/25 px-3 py-2 text-xs">
              <div className="min-w-0">
                <div className="truncate font-[510] text-foreground">{authState.user.name}</div>
                <div className="truncate font-mono text-[11px] text-muted-foreground">
                  {authState.user.email}
                </div>
              </div>
              <Badge variant="secondary" className="font-mono uppercase">
                {authState.user.plan}
              </Badge>
            </div>

            <Field>
              <FieldLabel>Device Verification Code</FieldLabel>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX"
                className="text-center font-mono text-base tracking-widest uppercase"
                required
              />
            </Field>

            <Field>
              <FieldLabel>Device Label</FieldLabel>
              <Input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="MacBook Pro / CI Runner"
              />
            </Field>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex items-center justify-between gap-2 pt-1">
              <span className="flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground">
                <ShieldCheckIcon className="size-3.5 text-[#27a644]" />
                Scoped API Token
              </span>
              <Button type="submit" variant="cta" disabled={submitting}>
                {submitting ? 'Authorizing...' : 'Authorize CLI'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

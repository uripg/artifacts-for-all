import { useEffect, useState } from 'react';
import { PLAN_LIMITS, type PlanTier, type UserProfile } from '@afa/shared';
import { AlertCircleIcon, ArrowUpRightIcon, CheckIcon, CopyIcon } from 'lucide-react';
import { cn } from 'cn';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DotIcon, PokkiWordmark } from '@/components/brand/dots';
import {
  INK_CARD,
  INK_CHIP,
  INK_MUTED,
  SectionHead,
  ThemeToggle,
  formatBytesShort,
  useCopy,
} from '@/components/brand/site';
import { KINDS } from '../lib/kinds.js';
import { createBillingCheckout, createBillingPortal, getMe } from '../lib/api.js';
import { getRecentArtifacts } from '../lib/storage.js';

interface HomePageProps {
  theme: 'dark' | 'light';
  initialSection?: 'pricing';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

const INSTALL = 'npm i -g pokki && pokki login';

const STEPS = [
  { n: '01', title: 'Install once', code: INSTALL, text: 'For you, or for agents like Claude Code, Codex and Cursor.' },
  {
    n: '02',
    title: 'Your agent makes a Pokki',
    code: 'pokki create doc --title "Q3 Launch PRD" --file ./prd.md',
    text: 'Its output becomes a live doc, sheet, canvas or any of the 11 kinds.',
  },
  {
    n: '03',
    title: 'Share the link',
    code: 'pokki.me/p/<uuid>',
    text: 'Private by default. Anyone you send it to sees changes live and can comment.',
  },
];

export function HomePage({ theme, initialSection, onToggleTheme, onNavigate }: HomePageProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [billingInterval, setBillingInterval] = useState<'month' | 'year'>('month');
  const [checkoutBusyTier, setCheckoutBusyTier] = useState<string | null>(null);
  const [billingMsg, setBillingMsg] = useState<string | null>(null);
  const [recents] = useState(() => getRecentArtifacts());
  const { copied, copy } = useCopy();

  useEffect(() => {
    void getMe().then((me) => setUser(me.user));
    if (initialSection === 'pricing') {
      setTimeout(() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }), 150);
    }
  }, [initialSection]);

  const go = (path: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(path);
  };

  const startCreate = () =>
    onNavigate(user ? '/dashboard?new=1' : `/sign-in?next=${encodeURIComponent('/dashboard?new=1')}`);

  const handleCheckout = async (tier: 'maker' | 'pro') => {
    setBillingMsg(null);
    if (!user) {
      onNavigate(`/sign-in?next=${encodeURIComponent('/pricing')}`);
      return;
    }
    setCheckoutBusyTier(tier);
    try {
      window.location.href = await createBillingCheckout(tier, billingInterval);
    } catch (err) {
      setBillingMsg(err instanceof Error ? err.message : 'Could not open checkout');
    } finally {
      setCheckoutBusyTier(null);
    }
  };

  const handleOpenPortal = async () => {
    setBillingMsg(null);
    try {
      window.location.href = await createBillingPortal();
    } catch (err) {
      setBillingMsg(err instanceof Error ? err.message : 'Could not open billing portal');
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-24 px-5 sm:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 py-6">
          <a href="/" onClick={go('/')} aria-label="Pokki home">
            <PokkiWordmark />
          </a>
          <div className="flex flex-wrap items-center gap-1 text-[14px] sm:gap-5">
            <a href="#how" className="hidden px-1 hover:text-muted-foreground sm:inline">How it works</a>
            <a href="#kinds" className="hidden px-1 hover:text-muted-foreground sm:inline">Kinds</a>
            <a href="#cli" className="hidden px-1 hover:text-muted-foreground md:inline">CLI</a>
            <a href="/pricing" onClick={(e) => { e.preventDefault(); onNavigate('/pricing'); }} className="hidden px-1 hover:text-muted-foreground md:inline">Pricing</a>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            {user ? (
              <Button size="lg" onClick={() => onNavigate('/dashboard')}>Dashboard</Button>
            ) : (
              <Button size="lg" variant="outline" className="border-2 border-foreground" onClick={() => onNavigate('/sign-in')}>
                Sign in
              </Button>
            )}
          </div>
        </nav>

        <section className="-mt-16 flex flex-col gap-7 rounded-[32px] bg-dots-signal p-7 sm:p-14 dark:border dark:border-border">
          <div className="flex flex-wrap gap-2">
            <HeroBadge dot>FOR CODING AGENTS &amp; PEOPLE</HeroBadge>
            <HeroBadge>11 KINDS OF LIVE PAGE</HeroBadge>
          </div>
          <h1 className="font-display text-[52px] leading-[0.98] font-black tracking-[-0.01em] text-signal-foreground sm:text-[92px]">
            Turn your agent's work into a live page.
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-7">
            <p className="max-w-[580px] min-w-0 flex-[1_1_420px] text-[18px] leading-[28px] text-foreground/85">
              A Pokki is a shareable page your coding agent makes from the terminal: a doc, sheet, slide deck,
              dashboard, task board, poll and more. Send the private link and everyone sees changes live.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="xl" onClick={startCreate}>Create a Pokki</Button>
              <div className="flex h-[52px] items-center gap-3 rounded-full bg-background py-0 pr-2 pl-5 font-mono text-[14px] dark:bg-secondary">
                npm i -g pokki
                <Button size="sm" variant="paper" onClick={() => void copy('hero', INSTALL)}>
                  {copied === 'hero' ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="flex scroll-mt-8 flex-col gap-7">
          <SectionHead label="HOW IT WORKS" title="What's a Pokki?">
            A live page, made by your coding agent and shared with a link.
          </SectionHead>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4">
            {STEPS.map((s) => (
              <div key={s.n} className={cn(INK_CARD, 'flex min-w-0 flex-col gap-3 p-6')}>
                <div className="font-display text-[32px] font-black text-cta">{s.n}</div>
                <div className="text-[18px] font-semibold">{s.title}</div>
                <code className={cn('rounded-xl px-3 py-2.5 font-mono text-[13px] leading-5 break-all', INK_CHIP)}>{s.code}</code>
                <p className={cn('text-[14px] leading-[21px]', INK_MUTED)}>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="kinds" className="flex scroll-mt-8 flex-col gap-7">
          <SectionHead label="KINDS" title="11 kinds of Pokki">
            Each kind is a live page with its own editor, and any of them can sit inside a canvas.
          </SectionHead>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-4">
            {KINDS.map((k) => (
              <div key={k.type} className={cn(INK_CARD, 'flex min-w-0 flex-col gap-3.5 p-6')}>
                <DotIcon kind={k.type} grid className="size-10 text-cta [--dot-off:#2a2c31]" />
                <div className="text-[16px] font-semibold">{k.label}</div>
                <p className={cn('text-[14px] leading-[21px]', INK_MUTED)}>{k.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="cli" className="flex scroll-mt-8 flex-wrap items-center gap-10">
          <SectionHead label="CLI" title="One npm CLI for terminals & AI agents" className="min-w-0 flex-[1_1_380px]">
            Zero MCP overhead. Link your account once with pokki login, then run any command with --json or print
            pokki skill for agent instructions.
          </SectionHead>
          <div className={cn(INK_CARD, 'min-w-0 flex-[1_1_480px] p-6 font-mono text-[14px] leading-[26px]')}>
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex gap-[7px]" aria-hidden="true">
                <span className="size-[9px] rounded-full bg-[#3a3d44]" />
                <span className="size-[9px] rounded-full bg-[#3a3d44]" />
                <span className="size-[9px] rounded-full bg-warn-dot" />
              </div>
              <button
                type="button"
                onClick={() => void copy('cli', INSTALL)}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[12px] font-semibold text-[#b4b8bf] hover:text-white"
              >
                {copied === 'cli' ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                {copied === 'cli' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="overflow-x-auto whitespace-nowrap">
              <div><span className="text-cta">$</span> npm i -g pokki</div>
              <div><span className="text-cta">$</span> pokki login</div>
              <div><span className="text-cta">$</span> pokki create doc --title "Q3 Launch PRD"</div>
              <div className={INK_MUTED}>→ pokki.me/p/&lt;uuid&gt;</div>
            </div>
          </div>
        </section>


        {/* The reference landing links to Pricing but shows no plans; they live at /pricing. */}
        {initialSection === 'pricing' && (
        <section id="pricing" className="flex scroll-mt-8 flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead label="PRICING" title="Keep your Pokkis for good">
              Start free with 14-day automatic pruning, or upgrade through Polar for permanent Pokkis and more storage.
            </SectionHead>
            <BillingToggle value={billingInterval} onChange={setBillingInterval} />
          </div>
          {billingMsg && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{billingMsg}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 md:grid-cols-3">
            {(['free', 'maker', 'pro'] as PlanTier[]).map((tierKey) => (
              <PlanCard
                key={tierKey}
                tier={tierKey}
                interval={billingInterval}
                current={user?.plan === tierKey}
                busy={checkoutBusyTier === tierKey}
                onFree={() => !user && onNavigate('/sign-in')}
                onUpgrade={() => void handleCheckout(tierKey as 'maker' | 'pro')}
                onManage={() => void handleOpenPortal()}
              />
            ))}
          </div>
        </section>
        )}

        {!user && recents.length > 0 && (
          <section className="flex flex-col gap-5">
            <SectionHead label="RECENT" title="Opened in this browser" />
            <div className="overflow-hidden rounded-3xl border border-border bg-card">
              {recents.map((item) => {
                const target = item.editUrl ? new URL(item.editUrl).pathname + new URL(item.editUrl).hash : `/p/${item.id}`;
                return (
                  <a
                    key={item.id}
                    href={target}
                    onClick={go(target)}
                    className="flex items-center justify-between gap-4 border-t border-border px-5 py-3.5 first:border-t-0 hover:bg-accent"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <DotIcon kind={item.type} className="size-7 text-dot-on" />
                      <span className="truncate text-[15px] font-semibold">{item.title}</span>
                      <span className="hidden font-mono text-[12px] text-muted-foreground sm:inline">{item.id.slice(0, 8)}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-3 text-[13px] text-muted-foreground">
                      {item.editUrl ? 'Editor' : 'Viewer'}
                      <ArrowUpRightIcon className="size-4" />
                    </span>
                  </a>
                );
              })}
            </div>
          </section>
        )}

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t-[3px] border-dotted border-border py-10">
          <PokkiWordmark />
          <span className="font-mono text-[12px] text-muted-foreground">pokki.me · private by default</span>
        </footer>
      </div>
    </div>
  );
}

function HeroBadge({ children, dot = false }: { children: React.ReactNode; dot?: boolean }) {
  return (
    <span className="inline-flex h-8 items-center gap-2 rounded-full bg-[#08090a] px-3.5 font-mono text-[12px] text-white dark:bg-secondary dark:text-foreground">
      {dot && <span className="size-[7px] rounded-full bg-cta" />}
      {children}
    </span>
  );
}

function PlanRow({ k, v }: { k: string; v: string }) {
  return (
    <li className="flex items-center justify-between gap-3">
      <span>{k}</span>
      <span className="font-mono text-foreground">{v}</span>
    </li>
  );
}

/** One plan, with the right action for who's looking: sign in, upgrade, or manage billing. */
export function PlanCard({
  tier,
  interval,
  current,
  busy,
  onFree,
  onUpgrade,
  onManage,
  onUpgradeYearly,
  compact = false,
}: {
  onUpgradeYearly?: () => void;
  compact?: boolean;
  tier: PlanTier;
  interval: 'month' | 'year';
  current: boolean;
  busy: boolean;
  onFree: () => void;
  onUpgrade: () => void;
  onManage: () => void;
}) {
  const limits = PLAN_LIMITS[tier];
  const price =
    tier === 'free' ? '$0' : interval === 'year' ? `$${limits.priceYearlyUsd}/yr` : `$${limits.priceMonthlyUsd}/mo`;
  const highlighted = compact ? current : current || tier === 'maker';
  const kept = limits.retentionDays ? `kept ${limits.retentionDays} days` : 'kept for good';
  const summary = [
    `${limits.maxArtifacts.toLocaleString()} Pokkis`,
    `${formatBytesShort(limits.maxStorageBytes)} storage`,
    `${formatBytesShort(limits.maxUploadBytes)} uploads`,
    kept,
  ].filter(Boolean).join(' · ');
  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-6 rounded-3xl border bg-card p-6',
        highlighted ? 'border-2 border-foreground' : 'border-border',
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[16px] font-semibold">{limits.name}</span>
          {current ? (
            <span className="font-mono text-[11px] font-bold text-muted-foreground">CURRENT</span>
          ) : (
            tier === 'maker' && !compact && (
              <span className="rounded-full bg-cta px-2.5 py-0.5 font-mono text-[11px] font-bold text-cta-foreground">
                POPULAR
              </span>
            )
          )}
        </div>
        <div className="font-display text-[40px] leading-none font-black">{price}</div>
        {compact ? (
          <p className="text-[14px] leading-[21px] text-muted-foreground">
            {tier !== 'free' && interval === 'month' && (
              <>
                {onUpgradeYearly && !current ? (
                  <button type="button" onClick={onUpgradeYearly} className="font-semibold text-foreground underline underline-offset-2">
                    or ${limits.priceYearlyUsd}/yr
                  </button>
                ) : (
                  <>or ${limits.priceYearlyUsd}/yr</>
                )}
                {' · '}
              </>
            )}
            {summary}
          </p>
        ) : (
        <ul className="flex flex-col gap-2 text-[14px] text-muted-foreground">
          <PlanRow k="Active Pokkis" v={limits.maxArtifacts.toLocaleString()} />
          <PlanRow k="Kept for" v={limits.retentionDays ? `${limits.retentionDays} days` : 'For good'} />
          <PlanRow k="Storage" v={formatBytesShort(limits.maxStorageBytes)} />
          <PlanRow k="Max upload" v={formatBytesShort(limits.maxUploadBytes)} />
        </ul>
        )}
      </div>
      {tier === 'free' ? (
        compact ? null : <Button size="lg" variant="outline" disabled={current} onClick={onFree}>
          {current ? 'Current plan' : 'Start free'}
        </Button>
      ) : (
        <Button
          size="lg"
          className={compact ? 'self-start' : undefined}
          variant={compact ? (current ? 'outline' : 'default') : tier === 'maker' && !current ? 'default' : 'outline'}
          disabled={busy}
          onClick={current ? onManage : onUpgrade}
        >
          {busy ? 'Opening Polar...' : current ? 'Manage billing' : `Upgrade to ${limits.name}`}
        </Button>
      )}
    </div>
  );
}

export function BillingToggle({ value, onChange }: { value: 'month' | 'year'; onChange: (v: 'month' | 'year') => void }) {
  return (
    <div role="group" aria-label="Billing interval" className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
      {(['month', 'year'] as const).map((v) => (
        <Button
          key={v}
          size="sm"
          variant={value === v ? 'default' : 'ghost'}
          aria-pressed={value === v}
          onClick={() => onChange(v)}
        >
          {v === 'month' ? 'Monthly' : 'Yearly (20% off)'}
        </Button>
      ))}
    </div>
  );
}

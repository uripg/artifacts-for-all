import { useEffect, useState } from 'react';
import type { CatalogPlan, UserProfile } from '@afa/shared';
import { AlertCircleIcon, ArrowUpRightIcon, CheckIcon, CopyIcon } from 'lucide-react';
import { cn } from 'cn';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { DotIcon, PokkiWordmark } from '@/components/brand/dots';
import {
  INK_CARD,
  INK_CHIP,
  INK_MUTED,
  OsPicker,
  SectionHead,
  ThemeToggle,
  formatBytesShort,
  useCopy,
} from '@/components/brand/site';
import { MotionStage } from '@/components/MotionStage';
import { INSTALL, useInstallOs } from '../lib/install.js';
import { KINDS } from '../lib/kinds.js';
import { createBillingCheckout, createBillingPortal, getMe, listPlans } from '../lib/api.js';
import { getRecentArtifacts, getSignedInHint } from '../lib/storage.js';

interface HomePageProps {
  theme: 'dark' | 'light';
  initialSection?: 'pricing';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

const WHY = [
  {
    label: '01 · NO LOCK-IN',
    scene: 1,
    title: 'Artifacts are great. Lock-in isn\'t.',
    text: 'Claude Code, Codex, Cursor, OpenCode and Antigravity all make the same link from the terminal. The code is MIT licensed, and you can run the whole thing on your own Cloudflare account.',
  },
  {
    label: '02 · EFFICIENCY, DEEP CANVASES',
    scene: 2,
    title: 'A canvas 1,000 pages deep, still cheap to read',
    text: 'An agent asks a 1,000-child canvas what it is for 46 tokens, searches it for 497, and never reads past a token budget. A Claude artifact is one page with no search: the same 1,000 sections took 142,268 tokens to read, in six reads.',
  },
  {
    label: '03 · EFFICIENCY, MARKDOWN',
    scene: 3,
    title: 'Every pokki reads as Markdown',
    text: 'Run pokki get or fetch /p/<id>.md: compact Markdown with stable addresses and comments quoted where they were made. Agents read and edit it directly, without wading through HTML.',
  },
  {
    label: '04 · EFFICIENCY, TOKEN SAVINGS',
    scene: 4,
    title: 'Change one line for 29 tokens',
    text: 'pokki patch swaps a line and answers in one line. The same edit with the artifact tools costs 275 tokens, about 9 times as much, because the version record comes back with it.',
  },
  {
    label: '05 · MORE OPTIONS',
    scene: 5,
    title: `${KINDS.length} kinds of page, not one`,
    text: 'Docs, sheets, decks, apps, dashboards, boards, forms, reviews and design systems, each with its own editor. Any of them can sit inside a canvas.',
  },
  {
    label: '06 · EASIER TO SHARE',
    scene: 6,
    title: 'A private link, edited together',
    text: 'The same command that makes the page makes its link. Send it and viewers see every change as it happens, and can comment right on the page.',
  },
];

const STEPS = [
  { n: '01', title: 'Install once', code: '', text: 'For you, or for agents like Claude Code, Codex and Cursor.' },
  {
    n: '02',
    title: 'Your agent makes a Pokki',
    code: 'pokki create doc --title "Q3 Launch PRD" --file ./prd.md',
    text: `Its output becomes a live doc, sheet, canvas or any of the ${KINDS.length} kinds.`,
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
  // null until /me answers and nothing was remembered: the nav button waits (invisible) so no wrong state ever shows.
  const [signedIn, setSignedIn] = useState<boolean | null>(getSignedInHint);
  const [billingInterval, setBillingInterval] = useState<'month' | 'year'>('month');
  const [checkoutBusyTier, setCheckoutBusyTier] = useState<string | null>(null);
  const [plans, setPlans] = useState<CatalogPlan[] | null>(null);
  useEffect(() => {
    if (initialSection === 'pricing') void listPlans().then(setPlans).catch(() => setPlans([]));
  }, [initialSection]);
  const freePlan = plans?.find((p) => p.free);
  const [billingMsg, setBillingMsg] = useState<string | null>(null);
  const [recents] = useState(() => getRecentArtifacts());
  const { copied, copy } = useCopy();
  const [os, setOs] = useInstallOs();

  useEffect(() => {
    void getMe()
      .then((me) => {
        setUser(me.user);
        setSignedIn(!!me.user);
      })
      .catch(() => setSignedIn((s) => s ?? false));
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

  const handleCheckout = async (plan: CatalogPlan) => {
    const price = plan.prices[billingInterval] ?? plan.prices.month ?? plan.prices.year;
    if (!price || checkoutBusyTier) return;
    setBillingMsg(null);
    if (!user) {
      onNavigate(`/sign-in?next=${encodeURIComponent('/pricing')}`);
      return;
    }
    setCheckoutBusyTier(plan.tier);
    try {
      window.location.href = await createBillingCheckout(price.productId);
    } catch (err) {
      setBillingMsg(err instanceof Error ? err.message : 'Could not open checkout');
      setCheckoutBusyTier(null); // only on error: the page stays busy until the redirect lands
    }
  };

  const handleOpenPortal = async () => {
    if (checkoutBusyTier) return;
    setBillingMsg(null);
    setCheckoutBusyTier('portal');
    try {
      window.location.href = await createBillingPortal();
    } catch (err) {
      setBillingMsg(err instanceof Error ? err.message : 'Could not open billing portal');
      setCheckoutBusyTier(null);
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
            <a href="/explore" onClick={go('/explore')} className="px-1 hover:text-muted-foreground">Explore</a>
            <a href="https://docs.pokki.me" className="px-1 hover:text-muted-foreground">Docs</a>
            <a href="/pricing" onClick={(e) => { e.preventDefault(); onNavigate('/pricing'); }} className="hidden px-1 hover:text-muted-foreground md:inline">Pricing</a>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            {signedIn ? (
              <Button size="lg" onClick={() => onNavigate('/dashboard')}>Dashboard</Button>
            ) : (
              <Button
                size="lg"
                variant="outline"
                className={cn('border-2 border-foreground', signedIn === null && 'invisible')}
                onClick={() => onNavigate('/sign-in')}
              >
                Sign in
              </Button>
            )}
          </div>
        </nav>

        <section className="-mt-16 flex flex-col gap-7 rounded-[32px] bg-dots-signal p-7 sm:p-14 dark:border dark:border-border">
          <div className="flex flex-wrap gap-2">
            <HeroBadge dot>FULLY OPEN SOURCE · MIT</HeroBadge>
            <HeroBadge>ANY CODING AGENT</HeroBadge>
            <HeroBadge>{KINDS.length} KINDS OF LIVE PAGE</HeroBadge>
          </div>
          <h1 className="sr-only">Artifacts are great. Lock-in is not.</h1>
          <div className="overflow-hidden rounded-3xl border border-border bg-[#0b0c0e]">
            <MotionStage index={0} />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-7">
            <p className="max-w-[580px] min-w-0 flex-[1_1_420px] text-[18px] leading-[28px] text-foreground/85">
              Open-source live pages for any coding agent. One command makes a doc, sheet, deck, dashboard or canvas, edits
              cost a fraction of the tokens, and everyone with the private link sees changes as they happen.
            </p>
            <div className="flex max-w-full flex-wrap gap-3">
              <Button size="xl" onClick={startCreate}>Create a Pokki</Button>
              <div className="flex min-h-[52px] min-w-0 max-w-full flex-wrap items-center gap-x-3 gap-y-1 rounded-[26px] bg-background py-1.5 pr-2 pl-5 font-mono text-[14px] dark:bg-secondary">
                <span className="min-w-0 truncate">{INSTALL[os]}</span>
                <OsPicker os={os} onChange={setOs} />
                <Button size="sm" variant="paper" onClick={() => void copy('hero', INSTALL[os])}>
                  {copied === 'hero' ? 'Copied' : 'Copy'}
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="why" className="flex scroll-mt-8 flex-col gap-10">
          <SectionHead label="WHY POKKI" title="Efficiency first. Open all the way." />
          {WHY.map((w, i) => (
            <div key={w.title} className="grid items-center gap-6 md:grid-cols-2 md:gap-12">
              <div className={cn('flex min-w-0 flex-col gap-3', i % 2 === 1 && 'md:order-2')}>
                <div className="font-mono text-[12px] text-muted-foreground">{w.label}</div>
                <h3 className="text-[28px] leading-[1.1] font-semibold tracking-[-0.01em]">{w.title}</h3>
                <p className="max-w-[460px] text-[16px] leading-[25px] text-foreground/80">{w.text}</p>
              </div>
              <div className="min-w-0 overflow-hidden rounded-3xl border border-border bg-[#0b0c0e]">
                <MotionStage index={w.scene} />
              </div>
            </div>
          ))}
          <p className="font-mono text-[12px] leading-5 text-muted-foreground">
            Both sides measured on 2026-12-09: the call plus its answer, tokens ≈ bytes ÷ 4, median of 5 runs. The canvas of 1,000
            children ran on a local dev server. Method and limits: docs.pokki.me/vs-claude-artifacts. Wall-clock time is about the same.
          </p>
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
                <code className={cn('rounded-xl px-3 py-2.5 font-mono text-[13px] leading-5 break-all', INK_CHIP)}>{s.n === '01' ? INSTALL[os] : s.code}</code>
                <p className={cn('text-[14px] leading-[21px]', INK_MUTED)}>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="kinds" className="flex scroll-mt-8 flex-col gap-7">
          <SectionHead label="KINDS" title={`${KINDS.length} kinds of Pokki`}>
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
          <SectionHead label="CLI" title="One CLI for terminals & AI agents" className="min-w-0 flex-[1_1_380px]">
            Link your account once with pokki login, then run any command with --json or run pokki skill to install the
            agent skill.
          </SectionHead>
          <div className={cn(INK_CARD, 'min-w-0 flex-[1_1_480px] p-6 font-mono text-[14px] leading-[26px]')}>
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex gap-[7px]" aria-hidden="true">
                <span className="size-[9px] rounded-full bg-[#3a3d44]" />
                <span className="size-[9px] rounded-full bg-[#3a3d44]" />
                <span className="size-[9px] rounded-full bg-warn-dot" />
              </div>
              <OsPicker os={os} onChange={setOs} ink />
              <button
                type="button"
                onClick={() => void copy('cli', INSTALL[os])}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[12px] font-semibold text-[#b4b8bf] hover:text-white"
              >
                {copied === 'cli' ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
                {copied === 'cli' ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="overflow-x-auto whitespace-nowrap">
              <div><span className="text-cta">{os === 'windows' ? '>' : '$'}</span> {INSTALL[os]}</div>
              <div><span className="text-cta">$</span> pokki login</div>
              <div><span className="text-cta">$</span> pokki create doc --title "Q3 Launch PRD"</div>
              <div className={INK_MUTED}>→ pokki.me/p/&lt;uuid&gt;</div>
            </div>
          </div>
        </section>

        <section id="claude" className="flex scroll-mt-8 flex-wrap items-center gap-10">
          <SectionHead label="NO TERMINAL" title="Use from Claude" className="min-w-0 flex-[1_1_380px]">
            In Claude, open Settings, then Connectors, add a custom connector with this URL and sign in. Claude can then
            create, read and edit your pokkis and answer comments from any chat. Disconnect it any time from your dashboard.
          </SectionHead>
          <div className={cn(INK_CARD, 'flex min-w-0 flex-[1_1_480px] items-center justify-between gap-4 p-6 font-mono text-[14px]')}>
            <span className="truncate text-cta">{`${window.location.origin}/mcp`}</span>
            <button
              type="button"
              onClick={() => void copy('mcp', `${window.location.origin}/mcp`)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[12px] font-semibold text-[#b4b8bf] hover:text-white"
            >
              {copied === 'mcp' ? <CheckIcon className="size-3.5" /> : <CopyIcon className="size-3.5" />}
              {copied === 'mcp' ? 'Copied' : 'Copy'}
            </button>
          </div>
        </section>


        {/* The reference landing links to Pricing but shows no plans; they live at /pricing. */}
        {initialSection === 'pricing' && (
        <section id="pricing" className="flex scroll-mt-8 flex-col gap-7">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead label="PRICING" title="Keep your Pokkis for good">
              {freePlan?.retentionDays
                ? `Start free with ${freePlan.retentionDays}-day automatic pruning, or upgrade through Polar for more room.`
                : 'Start free, or upgrade through Polar for more room.'}
            </SectionHead>
            <BillingToggle value={billingInterval} onChange={setBillingInterval} plans={plans ?? []} />
          </div>
          {billingMsg && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{billingMsg}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 md:grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
            {(plans ?? []).map((plan) => (
              <PlanCard
                key={plan.tier}
                plan={plan}
                interval={billingInterval}
                current={user?.plan === plan.tier}
                busy={checkoutBusyTier === plan.tier || (checkoutBusyTier === 'portal' && user?.plan === plan.tier)}
                onFree={() => !user && onNavigate('/sign-in')}
                onUpgrade={() => (plan.team ? onNavigate(user ? '/dashboard' : '/sign-in') : void handleCheckout(plan))}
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
          <span className="font-mono text-[12px] text-muted-foreground">
            pokki.me · private by default ·{' '}
            <a href="/privacy" className="underline underline-offset-2 hover:text-foreground">
              privacy
            </a>{' '}
            ·{' '}
            <a href="https://github.com/uripg/artifacts-for-all" className="underline underline-offset-2 hover:text-foreground">
              github
            </a>
          </span>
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

const money = (cents: number, currency: string) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);

/** A plan's price for an interval as Polar has it, e.g. "$15/mo" or "$180/yr per seat". */
export function planPrice(plan: CatalogPlan, interval: 'month' | 'year', withSeat = true): string {
  if (plan.free) return money(0, plan.prices.month?.currency ?? 'usd');
  const price = plan.prices[interval] ?? plan.prices.month ?? plan.prices.year;
  if (!price) return '';
  const unit = (price === plan.prices.year ? '/yr' : '/mo') + (price.perSeat && withSeat ? ' per seat' : '');
  return money(price.amount, price.currency) + unit;
}

/** One plan, with the right action for who's looking: sign in, upgrade, or manage billing. */
export function PlanCard({
  plan,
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
  plan: CatalogPlan;
  interval: 'month' | 'year';
  current: boolean;
  busy: boolean;
  onFree: () => void;
  onUpgrade: () => void;
  onManage: () => void;
}) {
  const price = planPrice(plan, interval, false);
  const highlighted = compact ? current : current || plan.highlight;
  const kept = plan.retentionDays ? `kept ${plan.retentionDays} days` : 'kept for good';
  const perSeat = plan.team ? ' per seat' : '';
  const summary = [
    `${plan.maxArtifacts === null ? 'Unlimited' : plan.maxArtifacts.toLocaleString()} Pokkis${perSeat}`,
    `${formatBytesShort(plan.maxStorageBytes)} storage${perSeat}`,
    `${formatBytesShort(plan.maxUploadBytes)} uploads`,
    kept,
    ...(plan.aiCreditsPerMonth ? [`${plan.aiCreditsPerMonth.toLocaleString()} AI credits/mo${perSeat}`] : []),
    ...plan.benefits,
  ].join(' · ');
  return (
    <div
      className={cn(
        'flex flex-col justify-between gap-6 rounded-3xl border bg-card p-6',
        highlighted ? 'border-2 border-foreground' : 'border-border',
      )}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[16px] font-semibold">{plan.name}</span>
          {current ? (
            <span className="font-mono text-[11px] font-bold text-muted-foreground">CURRENT</span>
          ) : (
            plan.highlight && !compact && (
              <span className="rounded-full bg-cta px-2.5 py-0.5 font-mono text-[11px] font-bold text-cta-foreground">
                POPULAR
              </span>
            )
          )}
        </div>
        <div className="flex flex-col gap-1">
          <div className="font-display text-[40px] leading-none font-black">{price}</div>
          {plan.team && <span className="text-[13px] text-muted-foreground">per seat</span>}
        </div>
        {compact ? (
          <p className="text-[14px] leading-[21px] text-muted-foreground">
            {!plan.free && interval === 'month' && plan.prices.year && (
              <>
                {onUpgradeYearly && !current ? (
                  <button type="button" onClick={onUpgradeYearly} className="font-semibold text-foreground underline underline-offset-2">
                    or {planPrice(plan, 'year')}
                  </button>
                ) : (
                  <>or {planPrice(plan, 'year')}</>
                )}
                {' · '}
              </>
            )}
            {summary}
          </p>
        ) : (
        <ul className="flex flex-col gap-2 text-[14px] text-muted-foreground">
          <PlanRow k={`Active Pokkis${perSeat}`} v={plan.maxArtifacts === null ? 'Unlimited' : plan.maxArtifacts.toLocaleString()} />
          <PlanRow k="Kept for" v={plan.retentionDays ? `${plan.retentionDays} days` : 'For good'} />
          <PlanRow k={`Storage${perSeat}`} v={formatBytesShort(plan.maxStorageBytes)} />
          <PlanRow k="Max upload" v={formatBytesShort(plan.maxUploadBytes)} />
          <PlanRow k={`AI credits / month${perSeat}`} v={plan.aiCreditsPerMonth ? plan.aiCreditsPerMonth.toLocaleString() : '—'} />
          {plan.benefits.map((b) => (
            <li key={b} className="flex items-center gap-2">
              <CheckIcon className="size-4 shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
        )}
      </div>
      {plan.free ? (
        compact ? null : <Button size="lg" variant="outline" disabled={current} onClick={onFree}>
          {current ? 'Current plan' : 'Start free'}
        </Button>
      ) : (
        <Button
          size="lg"
          className={compact ? 'self-start' : undefined}
          variant={compact ? (current ? 'outline' : 'default') : plan.highlight && !current ? 'default' : 'outline'}
          disabled={busy}
          onClick={current ? onManage : onUpgrade}
        >
          {busy ? 'Opening Polar...' : current ? 'Manage billing' : plan.team ? 'Start a team' : `Upgrade to ${plan.name}`}
        </Button>
      )}
    </div>
  );
}

export function BillingToggle({
  value,
  onChange,
  plans,
}: {
  value: 'month' | 'year';
  onChange: (v: 'month' | 'year') => void;
  plans: CatalogPlan[];
}) {
  // The best yearly saving any plan offers, from Polar's prices.
  const save = Math.max(
    0,
    ...plans.map((p) =>
      p.prices.month && p.prices.year && p.prices.month.amount > 0 ? Math.round((1 - p.prices.year.amount / (12 * p.prices.month.amount)) * 100) : 0,
    ),
  );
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
          {v === 'month' ? 'Monthly' : save > 0 ? `Yearly (save up to ${save}%)` : 'Yearly'}
        </Button>
      ))}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import type { AccountUsage, ArtifactType, CatalogPlan, CliTokenSummary, OwnedPokkiSummary, UserProfile } from '@afa/shared';
import { AlertCircleIcon, CopyIcon, LayoutGridIcon, ListIcon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { DotIcon, DotMeter, PokkiLogo, PokkiWordmark } from '@/components/brand/dots';
import {
  CodeChip,
  InstallChip,
  ThemeToggle,
  daysLeft,
  formatBytesShort,
  initials,
  timeAgo,
  useCopy,
} from '@/components/brand/site';
import { KINDS, KIND_MAP } from '../lib/kinds.js';
import {
  createArtifact,
  createBillingCheckout,
  createBillingPortal,
  deletePokki,
  getMe,
  listCliTokens,
  listConnectedApps,
  revokeConnectedApp,
  type ConnectedApp,
  createWorkspace,
  listMyPokkis,
  listPlans,
  listWorkspaces,
  logout,
  type WorkspaceSummary,
  revokeCliToken,
} from '../lib/api.js';
import { setEditSecretForArtifact, upsertRecentArtifact } from '../lib/storage.js';
import { PokkiCard } from '../components/PokkiCard.js';
import { PlanCard } from './HomePage.js';
import { WorkspaceView } from './WorkspaceView.js';

interface DashboardPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

type SortKey = 'updated' | 'expires' | 'size';

const EXPIRY_WARN_DAYS = 3;

/** Drops ?name=1 from a query string and says whether it was there (Polar checkout returns with ?upgraded=1). */
export function takeFlag(search: string, name: string): { on: boolean; search: string } {
  const params = new URLSearchParams(search);
  const on = params.get(name) === '1';
  params.delete(name);
  const rest = params.toString();
  return { on, search: rest ? `?${rest}` : '' };
}

export function DashboardPage({ theme, onToggleTheme, onNavigate }: DashboardPageProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [usage, setUsage] = useState<AccountUsage | null>(null);
  const [pokkis, setPokkis] = useState<OwnedPokkiSummary[] | null>(null);
  const [tokens, setTokens] = useState<CliTokenSummary[] | null>(null);
  const [apps, setApps] = useState<ConnectedApp[]>([]);
  useEffect(() => {
    void listConnectedApps().then(setApps);
  }, []);
  const [kind, setKind] = useState<ArtifactType | 'all'>('all');
  const [query, setQuery] = useState('');
  // "/" jumps to search (T-052); typing "/" in a field still types it.
  useHotkey(useAppHotkeys()['nav.search'], () => document.getElementById('pokki-search')?.focus());
  const [sort, setSort] = useState<SortKey>('updated');
  // Tiles with thumbnails, like a file browser, unless the table was picked last time.
  const [view, setView] = useState<'grid' | 'list'>(() => (localStorage.getItem('afa:dashboard-view') === 'list' ? 'list' : 'grid'));
  const pickView = (v: 'grid' | 'list') => {
    setView(v);
    localStorage.setItem('afa:dashboard-view', v);
  };
  const [newOpen, setNewOpen] = useState(false);
  const [toDelete, setToDelete] = useState<OwnedPokkiSummary | null>(null);
  const [busyTier, setBusyTier] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<WorkspaceSummary[]>([]);
  const [plans, setPlans] = useState<CatalogPlan[]>([]);
  const [wsId, setWsId] = useState<string | null>(() => new URLSearchParams(window.location.search).get('workspace'));
  const [newWsOpen, setNewWsOpen] = useState(false);
  const [newWsName, setNewWsName] = useState('');
  const { copied, copy } = useCopy();
  const workspace = workspaces.find((w) => w.id === wsId) ?? null;
  const switchTo = (id: string | null) => {
    setWsId(id);
    window.history.replaceState(null, '', id ? `/dashboard?workspace=${id}` : '/dashboard');
  };

  const load = async () => {
    const me = await getMe();
    if (!me.user) {
      onNavigate(`/sign-in?next=${encodeURIComponent('/dashboard')}`);
      return;
    }
    setUser(me.user);
    setUsage(me.usage);
    const [list, toks, wss] = await Promise.all([
      listMyPokkis().catch(() => null),
      listCliTokens().catch(() => []),
      listWorkspaces().catch(() => []),
    ]);
    setWorkspaces(wss);
    void listPlans().then(setPlans).catch(() => setPlans([]));
    if (list) {
      setPokkis(list.pokkis);
      setUsage(list.usage);
    } else {
      setPokkis([]);
    }
    setTokens(toks);
  };

  useEffect(() => {
    void load();
    const timers: ReturnType<typeof setTimeout>[] = [];
    const upgraded = takeFlag(window.location.search, 'upgraded');
    if (upgraded.on) {
      window.history.replaceState(null, '', window.location.pathname + upgraded.search);
      setNote('Payment processing. Your plan updates in a moment.');
      // Polar's webhook can land after the redirect, so look at the plan and seats again shortly.
      timers.push(setTimeout(() => void load(), 4000), setTimeout(() => void load().finally(() => setNote(null)), 12000));
    }
    const params = new URLSearchParams(window.location.search);
    if (params.get('new') === '1') {
      setNewOpen(true);
      window.history.replaceState(null, '', window.location.pathname + (wsId ? `?workspace=${wsId}` : ''));
    }
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(() => {
    const c = new Map<ArtifactType, number>();
    for (const p of pokkis ?? []) c.set(p.type, (c.get(p.type) ?? 0) + 1);
    return c;
  }, [pokkis]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = (pokkis ?? []).filter(
      (p) => (kind === 'all' || p.type === kind) && (!q || p.title.toLowerCase().includes(q) || p.id.startsWith(q)),
    );
    const exp = (p: OwnedPokkiSummary) => p.expiresAt ?? Number.POSITIVE_INFINITY;
    return list.sort((a, b) =>
      sort === 'expires' ? exp(a) - exp(b) : sort === 'size' ? b.storageBytes - a.storageBytes : b.updatedAt - a.updatedAt,
    );
  }, [pokkis, kind, query, sort]);

  const expiringSoon = (pokkis ?? []).filter((p) => {
    const d = daysLeft(p.expiresAt);
    return d !== null && d <= EXPIRY_WARN_DAYS;
  }).length;

  const checkout = async (plan: CatalogPlan, interval: 'month' | 'year' = 'month') => {
    const price = plan.prices[interval] ?? plan.prices.month ?? plan.prices.year;
    if (!price || busyTier) return;
    setMsg(null);
    setBusyTier(plan.tier);
    try {
      window.location.href = await createBillingCheckout(price.productId);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Could not open checkout');
      setBusyTier(null); // only on error: the page stays busy until the redirect lands
    }
  };

  const portal = async () => {
    if (busyTier) return;
    setMsg(null);
    setBusyTier('portal');
    try {
      window.location.href = await createBillingPortal();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Could not open billing portal');
      setBusyTier(null);
    }
  };

  const revoke = async (id: string, fn: () => Promise<void>, fallback: string) => {
    if (revoking) return;
    setMsg(null);
    setRevoking(id);
    try {
      await fn();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : fallback);
    } finally {
      setRevoking(null);
    }
  };

  const openPokki = (p: OwnedPokkiSummary) => {
    const u = new URL(p.editUrl);
    onNavigate(u.pathname + u.hash);
  };

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

  if (!user || !usage || pokkis === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background bg-dots">
        <PokkiLogo className="size-16 animate-pulse text-dot-on" label="Loading" />
      </div>
    );
  }

  const limits = usage.limits;
  const pokkiDots = 15;
  const storageDots = 16;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-10 px-5 pb-20 sm:px-10">
        <nav className="flex flex-wrap items-center justify-between gap-4 py-5">
          <div className="flex flex-wrap items-center gap-8">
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
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Switch workspace"
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-[14px] font-semibold"
                  />
                }
              >
                {workspace?.name ?? 'Personal'}
                <span aria-hidden className="text-muted-foreground">▾</span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => switchTo(null)}>Personal</DropdownMenuItem>
                  {workspaces.map((w) => (
                    <DropdownMenuItem key={w.id} onClick={() => switchTo(w.id)}>
                      <span className="mr-auto truncate">{w.name}</span>
                      <span className="text-[12px] text-muted-foreground">{w.role}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setNewWsOpen(true)}>New workspace…</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="flex flex-wrap gap-1.5 text-[14px]">
              {[
                ['pokkis', 'Pokkis'],
                ['devices', 'CLI devices'],
                ['plan', 'Plan'],
              ].map(([id, label], i) => (
                <a
                  key={id}
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo(id!);
                  }}
                  className={cn(
                    'inline-flex h-9 items-center rounded-full px-3.5',
                    i === 0 ? 'bg-primary font-semibold text-primary-foreground' : 'hover:bg-accent',
                  )}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="/explore"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/explore');
              }}
              className="px-2 text-[14px] font-semibold text-muted-foreground hover:text-foreground"
            >
              Explore
            </a>
            <a href="https://docs.pokki.me" target="_blank" rel="noreferrer" className="px-2 text-[14px] font-semibold text-muted-foreground hover:text-foreground">Docs</a>
            <Button size="lg" onClick={() => setNewOpen(true)}>New Pokki</Button>
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label={`Account: ${user.name || user.email}`}
                    className="flex size-11 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-border bg-card text-[14px] font-semibold"
                  />
                }
              >
                {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="size-full object-cover" /> : initials(user.name, user.email)}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-foreground">{user.name}</span>
                    {user.handle && <span className="font-mono text-[12px] font-normal text-muted-foreground">@{user.handle}</span>}
                    <span className="font-mono text-[12px] font-normal text-muted-foreground">{user.email}</span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => onNavigate('/')}>Home</DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={async () => {
                      await logout();
                      onNavigate('/');
                    }}
                  >
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </nav>

        {note && (
          <Alert>
            <AlertDescription>{note}</AlertDescription>
          </Alert>
        )}

        {workspace ? (
          <WorkspaceView
            workspace={workspace}
            ownEmail={user.email}
            onNavigate={onNavigate}
            onLeft={() => {
              switchTo(null);
              void load();
            }}          />
        ) : (
        <>

        {pokkis.length > 0 && (<>
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[44px] leading-none font-black text-foreground sm:text-[56px] dark:text-cta">MY POKKIS</h1>
            <p className="text-[16px] text-muted-foreground">Everything you and your agents have made.</p>
          </div>
          <CodeChip>pokki create doc --title "Spec"</CodeChip>
        </header>

        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
          <Tile label="POKKIS" big={limits.maxArtifacts === null ? `${usage.activeArtifacts}` : `${usage.activeArtifacts} / ${limits.maxArtifacts}`}>
            {limits.maxArtifacts === null ? (
              <span className="font-mono text-[12px] text-muted-foreground">unlimited</span>
            ) : (
              <DotMeter
                total={pokkiDots}
                value={(usage.activeArtifacts / limits.maxArtifacts) * pokkiDots}
                warn={usage.activeArtifacts >= limits.maxArtifacts}
                label={`${usage.activeArtifacts} of ${limits.maxArtifacts} Pokkis used`}
              />
            )}
          </Tile>
          <Tile label="STORAGE" big={formatBytesShort(usage.storageBytes)}>
            <DotMeter
              total={storageDots}
              value={Math.ceil((usage.storageBytes / limits.maxStorageBytes) * storageDots)}
              label={`${formatBytesShort(usage.storageBytes)} of ${formatBytesShort(limits.maxStorageBytes)} used`}
            />
            <span className="font-mono text-[12px] text-muted-foreground">of {formatBytesShort(limits.maxStorageBytes)}</span>
          </Tile>
          <Tile label="KEPT FOR" big={limits.retentionDays ? `${limits.retentionDays} days` : 'For good'}>
            <span className="text-[14px] leading-[21px] text-muted-foreground">
              {limits.retentionDays
                ? `On ${limits.name}, each Pokki is deleted ${limits.retentionDays} days after it's made.`
                : 'Your plan keeps every Pokki until you delete it.'}
            </span>
          </Tile>
          <Tile label="PLAN" big={limits.name}>
            {plans.length === 0 ? null : plans.find((p) => p.tier === usage.plan)?.free !== false ? (
              <Button className="self-start" onClick={() => scrollTo('plan')}>Upgrade</Button>
            ) : (
              <Button variant="outline" className="self-start" disabled={busyTier !== null} onClick={() => void portal()}>Manage billing</Button>
            )}
          </Tile>
        </div>

        {expiringSoon > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[18px] border-2 border-dotted border-warn-dot px-5 py-4">
            <div className="flex items-center gap-3 text-[15px]">
              <span className="size-2.5 shrink-0 rounded-full bg-warn-dot" aria-hidden="true" />
              <span>
                <b>
                  {expiringSoon === 1 ? '1 Pokki expires' : `${expiringSoon} Pokkis expire`} in the next {EXPIRY_WARN_DAYS} days.
                </b>{' '}
                <span className="text-muted-foreground">Upgrade to keep them for good.</span>
              </span>
            </div>
            <Button variant="outline" onClick={() => scrollTo('plan')}>See plans</Button>
          </div>
        )}

        </>)}

        {msg && (
          <Alert variant="destructive">
            <AlertCircleIcon />
            <AlertDescription>{msg}</AlertDescription>
          </Alert>
        )}

        <section id="pokkis" className="flex scroll-mt-6 flex-col gap-4">
          {pokkis.length === 0 ? (
            <EmptyState onCreate={() => setNewOpen(true)} onLinkCli={() => scrollTo('devices')} />
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by kind">
                  <Chip active={kind === 'all'} onClick={() => setKind('all')} label="All" count={pokkis.length} />
                  {KINDS.filter((k) => counts.has(k.type)).map((k) => (
                    <Chip
                      key={k.type}
                      active={kind === k.type}
                      onClick={() => setKind(k.type)}
                      label={k.short}
                      count={counts.get(k.type)!}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <label htmlFor="pokki-search" className="font-mono text-[12px] font-bold text-muted-foreground">SEARCH</label>
                  <Input
                    id="pokki-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Title or id"
                    className="h-10 w-56 rounded-full"
                  />
                  <label htmlFor="pokki-sort" className="font-mono text-[12px] font-bold text-muted-foreground">SORT</label>
                  <select
                    id="pokki-sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className="h-10 rounded-full border-[1.5px] border-border bg-background px-3 text-[14px]"
                  >
                    <option value="updated">Last updated</option>
                    <option value="expires">Expires soonest</option>
                    <option value="size">Largest</option>
                  </select>
                  <div role="group" aria-label="View" className="flex gap-1">
                    <Button variant={view === 'grid' ? 'default' : 'outline'} size="icon" aria-pressed={view === 'grid'} aria-label="Grid view" onClick={() => pickView('grid')}>
                      <LayoutGridIcon />
                    </Button>
                    <Button variant={view === 'list' ? 'default' : 'outline'} size="icon" aria-pressed={view === 'list'} aria-label="List view" onClick={() => pickView('list')}>
                      <ListIcon />
                    </Button>
                  </div>
                </div>
              </div>
              {view === 'grid' ? (
                shown.length === 0 ? (
                  <p className="rounded-[22px] border border-border bg-card p-8 text-center text-[14px] text-muted-foreground">
                    No Pokkis match. Try another kind or search.
                  </p>
                ) : (
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-x-4 gap-y-6">
                    {shown.map((p) => {
                      const d = daysLeft(p.expiresAt);
                      return (
                        <PokkiCard
                          key={p.id}
                          pokki={p}
                          expiryWarn={d !== null && d <= EXPIRY_WARN_DAYS}
                          copied={copied === p.id}
                          onOpen={() => openPokki(p)}
                          onCopy={() => void copy(p.id, p.url)}
                          onDelete={() => setToDelete(p)}
                        />
                      );
                    })}
                  </div>
                )
              ) : (
              <div className="overflow-x-auto rounded-[22px] border border-border bg-card px-2 pt-4 pb-1">
                {/* Phones keep the title, the age and the actions; kind, expiry and size need a wider screen. */}
                <table className="w-full border-collapse sm:min-w-[900px]">
                  <thead>
                    <tr>
                      <Th>POKKI</Th>
                      <Th className="max-sm:hidden">KIND</Th>
                      <Th className="max-sm:hidden">UPDATED</Th>
                      <Th className="max-sm:hidden">EXPIRES</Th>
                      <Th className="max-sm:hidden">SIZE</Th>
                      <Th><span className="sr-only">Actions</span></Th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.map((p) => {
                      const d = daysLeft(p.expiresAt);
                      const warn = d !== null && d <= EXPIRY_WARN_DAYS;
                      return (
                        <tr key={p.id} className="border-t border-border">
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <DotIcon kind={p.type} grid className="size-7 text-dot-on" />
                              <div className="flex min-w-0 flex-col gap-0.5">
                                <a
                                  href={p.editUrl}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    openPokki(p);
                                  }}
                                  className="truncate text-[15px] font-semibold hover:underline max-sm:line-clamp-2 max-sm:whitespace-normal max-sm:[overflow-wrap:anywhere]"
                                >
                                  {p.title}
                                </a>
                                <span className="font-mono text-[12px] text-muted-foreground">
                                  {p.id.slice(0, 8)}
                                  <span className="sm:hidden"> · {timeAgo(p.updatedAt)}</span>
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-3.5 text-[14px] text-muted-foreground max-sm:hidden">{KIND_MAP[p.type]?.short ?? p.type}</td>
                          <td className="p-3.5 text-[14px] whitespace-nowrap text-muted-foreground max-sm:hidden">{timeAgo(p.updatedAt)}</td>
                          <td className="p-3.5 max-sm:hidden">
                            {d === null ? (
                              <span className="font-mono text-[12px] text-muted-foreground">Kept</span>
                            ) : (
                              <div className="flex flex-col gap-1.5">
                                <DotMeter total={14} value={Math.min(14, d)} warn={warn} label={`${d} days left`} />
                                <span className={cn('font-mono text-[12px]', warn ? 'text-warn' : 'text-muted-foreground')}>
                                  {d === 0 ? 'Expires today' : `${d}d left`}
                                </span>
                              </div>
                            )}
                          </td>
                          <td className="p-3.5 font-mono text-[13px] whitespace-nowrap text-muted-foreground max-sm:hidden">
                            {formatBytesShort(p.storageBytes)}
                          </td>
                          <td className="p-3.5">
                            <div className="flex justify-end gap-1.5">
                              <Button variant="outline" onClick={() => void copy(p.id, p.url)} aria-label="Copy link">
                                <CopyIcon className="sm:hidden" />
                                <span className="max-sm:hidden">{copied === p.id ? 'Copied' : 'Copy link'}</span>
                              </Button>
                              <Button
                                variant="outline"
                                size="icon"
                                aria-label={`Delete ${p.title}`}
                                className="text-muted-foreground hover:text-destructive"
                                onClick={() => setToDelete(p)}
                              >
                                <Trash2Icon />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {shown.length === 0 && (
                      <tr className="border-t border-border">
                        <td colSpan={6} className="p-8 text-center text-[14px] text-muted-foreground">
                          No Pokkis match. Try another kind or search.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              )}
            </>
          )}
        </section>

        <section id="devices" className="flex scroll-mt-6 flex-col gap-4">
          <SubHead title="CLI devices" text="Each pokki login links a device. Unlink one to sign it out." />
          <div className="overflow-x-auto rounded-[22px] border border-border bg-card px-2 pt-4 pb-1">
            {tokens && tokens.length > 0 ? (
              <table className="w-full border-collapse sm:min-w-[700px]">
                <thead>
                  <tr>
                    <Th>DEVICE</Th>
                    <Th className="max-sm:hidden">TOKEN</Th>
                    <Th>LAST USED</Th>
                    <Th className="max-sm:hidden">LINKED</Th>
                    <Th><span className="sr-only">Actions</span></Th>
                  </tr>
                </thead>
                <tbody>
                  {tokens.map((t) => (
                    <tr key={t.id} className="border-t border-border">
                      <td className="p-3.5 text-[15px] font-semibold">{t.name}</td>
                      <td className="p-3.5 font-mono text-[13px] text-muted-foreground max-sm:hidden">{t.prefix}…</td>
                      <td className="p-3.5 text-[14px] text-muted-foreground">{timeAgo(t.lastUsedAt)}</td>
                      <td className="p-3.5 text-[14px] text-muted-foreground max-sm:hidden">{new Date(t.createdAt).toLocaleDateString()}</td>
                      <td className="p-3.5 text-right">
                        <Button
                          variant="outline"
                          disabled={revoking !== null}
                          onClick={() =>
                            void revoke(t.id, async () => {
                              await revokeCliToken(t.id);
                              setTokens((prev) => (prev ?? []).filter((x) => x.id !== t.id));
                            }, 'Could not unlink the device')
                          }
                        >
                          Unlink
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-start gap-3 px-4 pb-5">
                <p className="text-[14px] text-muted-foreground">No devices linked yet. Run this in a terminal:</p>
                <InstallChip />
              </div>
            )}
          </div>
        </section>

        <section id="connected-apps" className="flex scroll-mt-6 flex-col gap-4">
          <SubHead title="Connected apps" text="Apps like Claude that use your Pokki account over MCP. Disconnect one to cut it off now." />
          <div className="overflow-x-auto rounded-[22px] border border-border bg-card px-2 pt-4 pb-1">
            {apps.length > 0 ? (
              <table className="w-full border-collapse sm:min-w-[700px]">
                <thead>
                  <tr>
                    <Th>APP</Th>
                    <Th className="max-sm:hidden">CAN</Th>
                    <Th>LAST USED</Th>
                    <Th className="max-sm:hidden">CONNECTED</Th>
                    <Th><span className="sr-only">Actions</span></Th>
                  </tr>
                </thead>
                <tbody>
                  {apps.map((a) => (
                    <tr key={a.clientId} className="border-t border-border">
                      <td className="p-3.5">
                        <div className="text-[15px] font-semibold">{a.name}</div>
                        {a.host && <div className="font-mono text-[12px] text-muted-foreground">{a.host}</div>}
                      </td>
                      <td className="p-3.5 text-[14px] text-muted-foreground max-sm:hidden">
                        {a.scopes.includes('pokki:write') ? 'Read and write' : a.scopes.includes('pokki:read') ? 'Read only' : 'Sign-in only'}
                      </td>
                      <td className="p-3.5 text-[14px] text-muted-foreground">{timeAgo(a.lastUsedAt)}</td>
                      <td className="p-3.5 text-[14px] text-muted-foreground max-sm:hidden">{new Date(a.connectedAt).toLocaleDateString()}</td>
                      <td className="p-3.5 text-right">
                        <Button
                          variant="outline"
                          disabled={revoking !== null}
                          onClick={() =>
                            void revoke(a.clientId, async () => {
                              await revokeConnectedApp(a.clientId);
                              setApps((prev) => prev.filter((x) => x.clientId !== a.clientId));
                            }, 'Could not disconnect the app')
                          }
                        >
                          Disconnect
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="flex flex-col items-start gap-3 px-4 pb-5">
                <p className="text-[14px] text-muted-foreground">No apps connected. Add Pokki to Claude as a custom connector with this URL:</p>
                <CodeChip>{window.location.origin}/mcp</CodeChip>
              </div>
            )}
          </div>
        </section>

        <section id="plan" className="flex scroll-mt-6 flex-col gap-4">
          <SubHead title="Plan" text="Upgrade or change plans through Polar. Paid Pokkis are kept for good." />
          <div className="grid gap-3.5 md:grid-cols-3">
            {plans.filter((p) => !p.team).map((plan) => (
              <PlanCard
                key={plan.tier}
                plan={plan}
                interval="month"
                compact
                onUpgradeYearly={plan.free ? undefined : () => void checkout(plan, 'year')}
                current={usage.plan === plan.tier}
                busy={busyTier === plan.tier || (busyTier === 'portal' && usage.plan === plan.tier)}
                onFree={() => void portal()}
                onUpgrade={() => void checkout(plan)}
                onManage={() => void portal()}
              />
            ))}
          </div>
        </section>
        </>
        )}
      </div>

      <Dialog open={newWsOpen} onOpenChange={setNewWsOpen}>
        <DialogContent className="max-w-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle>New workspace</DialogTitle>
            <DialogDescription>A shared space for your team's Pokkis. Members join with seats on the Team plan.</DialogDescription>
          </DialogHeader>
          <form
            className="flex flex-col gap-4"
            onSubmit={async (e) => {
              e.preventDefault();
              try {
                const ws = await createWorkspace(newWsName.trim());
                setNewWsOpen(false);
                setNewWsName('');
                setWorkspaces((prev) => [...prev, ws]);
                switchTo(ws.id);
              } catch (err) {
                setMsg(err instanceof Error ? err.message : 'Could not create the workspace');
                setNewWsOpen(false);
              }
            }}
          >
            <Input
              autoFocus
              required
              maxLength={80}
              placeholder="Acme design"
              value={newWsName}
              onChange={(e) => setNewWsName(e.target.value)}
              aria-label="Workspace name"
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setNewWsOpen(false)}>Cancel</Button>
              <Button type="submit">Create</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <NewPokkiDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        onCreated={(path) => onNavigate(path)}
        onQuota={() => {
          setNewOpen(false);
          scrollTo('plan');
        }}
      />

      <Dialog open={toDelete !== null} onOpenChange={(o) => !o && setToDelete(null)}>
        <DialogContent className="max-w-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete “{toDelete?.title}”?</DialogTitle>
            <DialogDescription>Everyone with the link loses it. This can't be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>Cancel</Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!toDelete) return;
                const id = toDelete.id;
                setToDelete(null);
                try {
                  await deletePokki(id);
                } catch (err) {
                  return setMsg(err instanceof Error ? err.message : 'Could not delete the Pokki');
                }
                await load();
              }}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Tile({ label, big, children }: { label: string; big: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-[20px] border border-border bg-card p-[22px]">
      <div className="font-mono text-[12px] font-bold tracking-[0.04em] text-muted-foreground">{label}</div>
      <div className="font-display text-[34px] leading-none font-black">{big}</div>
      {children}
    </div>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <th className={cn('px-3.5 pb-3 text-left font-mono text-[11px] font-bold tracking-[0.06em] text-muted-foreground', className)}>{children}</th>
  );
}

function SubHead({ title, text }: { title: string; text: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <h2 className="text-[26px] font-semibold tracking-[-0.02em]">{title}</h2>
      <p className="text-[15px] text-muted-foreground">{text}</p>
    </div>
  );
}

function Chip({ active, onClick, label, count }: { active: boolean; onClick: () => void; label: string; count: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'h-9 rounded-full border-[1.5px] px-3.5 text-[13px] font-semibold transition',
        active ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:bg-accent',
      )}
    >
      {label} <span className="font-mono font-normal">{count}</span>
    </button>
  );
}

function EmptyState({ onCreate, onLinkCli }: { onCreate: () => void; onLinkCli: () => void }) {
  return (
    <div className="flex flex-col items-center gap-5 rounded-[28px] border-2 border-dotted border-border bg-card bg-dots px-8 py-[72px] text-center">
      <PokkiLogo className="size-24 text-foreground dark:text-cta" />
      <h2 className="font-display text-[40px] leading-none font-black sm:text-[48px]">NO POKKIS YET</h2>
      <p className="max-w-[520px] text-[16px] leading-[25px] text-muted-foreground">
        A Pokki is a live page: a doc, sheet, canvas, dashboard and more. Ask your coding agent to make one, or run:
      </p>
      <CodeChip>pokki create doc --title "Spec"</CodeChip>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button size="lg" onClick={onCreate}>Create a Pokki</Button>
        <Button size="lg" variant="outline" onClick={onLinkCli}>Link the CLI</Button>
      </div>
    </div>
  );
}

function NewPokkiDialog({
  open,
  onOpenChange,
  onCreated,
  onQuota,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (path: string) => void;
  onQuota: () => void;
}) {
  const [type, setType] = useState<ArtifactType>('canvas');
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kind = KIND_MAP[type];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await createArtifact({ type, title: title.trim() || `Untitled ${kind.short.toLowerCase()}` });
      setEditSecretForArtifact(res.id, res.editSecret);
      upsertRecentArtifact({
        id: res.id,
        type,
        title: res.artifact.title,
        url: res.url,
        editUrl: res.editUrl,
        updatedAt: Date.now(),
      });
      onCreated(`/p/${res.id}#edit=${res.editSecret}`);
    } catch (err) {
      const m = err instanceof Error ? err.message : 'Could not create the Pokki';
      if (/quota|limit/i.test(m)) onQuota();
      setError(m);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New Pokki</DialogTitle>
          <DialogDescription>Pick a kind. You can rename it any time.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-5">
          <div role="radiogroup" aria-label="Kind" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {KINDS.map((k) => (
              <button
                key={k.type}
                type="button"
                role="radio"
                aria-checked={type === k.type}
                onClick={() => setType(k.type)}
                className={cn(
                  'flex items-center gap-3 rounded-[14px] border-[1.5px] p-3 text-left transition',
                  type === k.type ? 'border-foreground bg-accent' : 'border-border hover:bg-accent',
                )}
              >
                <DotIcon kind={k.type} grid className="size-7 text-dot-on" />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[14px] font-semibold">{k.short}</span>
                  <span className="truncate text-[12px] text-muted-foreground">{k.hint}</span>
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="new-pokki-title" className="font-mono text-[12px] font-bold text-muted-foreground">TITLE</label>
            <Input
              id="new-pokki-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`e.g. ${kind.label} exploration`}
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={creating}>{creating ? 'Creating...' : `Create ${kind.short.toLowerCase()}`}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

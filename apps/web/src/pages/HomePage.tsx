import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PLAN_LIMITS,
  type AccountUsage,
  type ArtifactType,
  type CliTokenSummary,
  type OwnedPokkiSummary,
  type PlanTier,
  type UserProfile,
} from '@afa/shared';
import {
  AlertCircleIcon,
  AppWindowIcon,
  ArrowUpRightIcon,
  BarChart3Icon,
  CheckIcon,
  ClipboardListIcon,
  ClockIcon,
  CopyIcon,
  CreditCardIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FilmIcon,
  GitPullRequestIcon,
  KanbanIcon,
  KeyRoundIcon,
  LayersIcon,
  LogOutIcon,
  MoonIcon,
  PlusIcon,
  PresentationIcon,
  ShieldIcon,
  SparklesIcon,
  SunIcon,
  TerminalIcon,
  Trash2Icon,
  WorkflowIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  createArtifact,
  createBillingCheckout,
  createBillingPortal,
  deletePokki,
  getMe,
  listCliTokens,
  listMyPokkis,
  logout,
  revokeCliToken,
  signInWith,
} from '../lib/api.js';
import {
  type RecentArtifactItem,
  getRecentArtifacts,
  setEditSecretForArtifact,
  upsertRecentArtifact,
} from '../lib/storage.js';

interface HomePageProps {
  theme: 'dark' | 'light';
  initialSection?: 'pricing';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

interface StudioDefinition {
  type: ArtifactType;
  label: string;
  tier: 'core' | 'interactive';
  desc: string;
  highlights: string[];
  badge?: string;
  icon: typeof LayersIcon;
}

const ARTIFACT_TYPES: StudioDefinition[] = [
  {
    type: 'canvas',
    label: 'Infinite Canvas',
    tier: 'core',
    desc: 'Multi-page artboards embedding docs, sheets, dashboards, boards, and sandboxed HTML as live connected sub-Pokkis.',
    highlights: ['Nested sub-Pokkis', 'Sandboxed HTML', 'Live multiplayer'],
    icon: LayersIcon,
  },
  {
    type: 'doc',
    label: 'Document',
    tier: 'core',
    desc: 'Collaborative rich-text & Markdown editor with real-time presence, selections, and .docx export.',
    highlights: ['Tiptap v3', 'Word (.docx) & PDF', 'Inline comments'],
    icon: FileTextIcon,
  },
  {
    type: 'sheet',
    label: 'Sheet',
    tier: 'core',
    desc: 'Multi-tab spreadsheet powered by 500+ formulas, cell styles, live cursors, and Excel export.',
    highlights: ['Univer OSS', '500+ Excel formulas', '.xlsx & .csv'],
    icon: FileSpreadsheetIcon,
  },
  {
    type: 'slides',
    label: 'Slides',
    tier: 'core',
    desc: '16:9 interactive presentation studio with speaker notes, presenter grid, and PowerPoint export.',
    highlights: ['5 built-in themes', 'Presenter mode', '.pptx export'],
    icon: PresentationIcon,
  },
  {
    type: 'app',
    label: 'Interactive App',
    tier: 'interactive',
    desc: 'Multi-file HTML/CSS/JS sandbox with viewport switcher, state presets, console stream, and DOM picker.',
    highlights: ['Isolated sandbox origin', 'Preset states', 'Selector comments'],
    icon: AppWindowIcon,
  },
  {
    type: 'dashboard',
    label: 'BI Dashboard',
    tier: 'interactive',
    desc: 'KPI cards, interactive SVG charts (area, bar, line, pie, scatter), global filters, and sortable tables.',
    highlights: ['Filterable datasets', 'SVG charts', 'CSV export'],
    icon: BarChart3Icon,
  },
  {
    type: 'review',
    label: 'Code Review',
    tier: 'interactive',
    desc: 'Guided PR diff walkthrough combining unified/split diffs, narrative tour steps, and line-range comments.',
    highlights: ['Unified / Split diff', 'Guided tour', 'Line-anchored feedback'],
    icon: GitPullRequestIcon,
  },
  {
    type: 'diagram',
    label: 'System Diagram',
    tier: 'interactive',
    desc: 'Auto-layouted architecture, ERD, and state graphs with animated Play Flow tracing and Mermaid export.',
    highlights: ['Auto-Layout (LR/TB)', 'Play Flow', 'Mermaid (.mmd)'],
    icon: WorkflowIcon,
  },
  {
    type: 'media',
    label: 'Media Room',
    tier: 'interactive',
    desc: 'Frame-accurate video/audio scrubber backed by R2 HTTP 206 streams, A/B compare slider, and spatial pins.',
    highlights: ['R2 206 streaming', 'A/B compare slider', '(x, y) + timecode pins'],
    icon: FilmIcon,
  },
  {
    type: 'board',
    label: 'Task Board',
    tier: 'interactive',
    desc: 'Linear-grade Kanban board, grouped list table, and roadmap timeline with quick-add & checklists.',
    highlights: ['Kanban / List / Timeline', 'Checklists', 'Card comments'],
    icon: KanbanIcon,
  },
  {
    type: 'form',
    label: 'Form & Poll',
    tier: 'interactive',
    desc: 'Shareable decision poll or sign-off form persisting responses inside the Pokki Durable Object in real time.',
    highlights: ['Viewer submissions', 'Live WS results', 'CSV & CLI query'],
    icon: ClipboardListIcon,
  },
];

const ECOSYSTEM_MARKS = [
  'pokki CLI (npm)',
  'Claude Code',
  'OpenAI Codex',
  'Cursor',
  'Cloudflare Workers',
  'Durable Objects',
  'Polar.sh',
];

function formatBytesShort(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(0, Math.round(bytes / 1024))} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function formatDaysLeft(expiresAt: number | null): string | null {
  if (!expiresAt) return null;
  const days = Math.max(0, Math.ceil((expiresAt - Date.now()) / 86_400_000));
  return days === 0 ? 'Expires today' : `${days}d left`;
}

export function HomePage({ theme, initialSection, onToggleTheme, onNavigate }: HomePageProps) {
  const [selectedType, setSelectedType] = useState<ArtifactType>('canvas');
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recents, setRecents] = useState<RecentArtifactItem[]>(() => getRecentArtifacts());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [usage, setUsage] = useState<AccountUsage | null>(null);
  const [providers, setProviders] = useState({ google: true, github: true, cloudflare: true, polar: false });
  const [myPokkis, setMyPokkis] = useState<OwnedPokkiSummary[]>([]);
  const [signInOpen, setSignInOpen] = useState(false);
  const [signInReason, setSignInReason] = useState<string | null>(null);
  const [tokensOpen, setTokensOpen] = useState(false);
  const [cliTokens, setCliTokens] = useState<CliTokenSummary[]>([]);
  const [billingInterval, setBillingInterval] = useState<'month' | 'year'>('month');
  const [checkoutBusyTier, setCheckoutBusyTier] = useState<string | null>(null);
  const [billingMsg, setBillingMsg] = useState<string | null>(null);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const refreshAccount = async () => {
    const me = await getMe();
    setUser(me.user);
    setUsage(me.usage);
    setProviders(me.providers);
    if (me.user) {
      const list = await listMyPokkis().catch(() => null);
      if (list) {
        setMyPokkis(list.pokkis);
        setUsage(list.usage);
      }
    } else {
      setMyPokkis([]);
    }
  };

  useEffect(() => {
    void refreshAccount();
    if (initialSection === 'pricing') {
      setTimeout(() => {
        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    }
  }, [initialSection]);

  const activeStudio = useMemo(
    () => ARTIFACT_TYPES.find((a) => a.type === selectedType) || ARTIFACT_TYPES[0]!,
    [selectedType],
  );
  const ActiveIcon = activeStudio.icon;
  const coreStudios = useMemo(() => ARTIFACT_TYPES.filter((a) => a.tier === 'core'), []);
  const interactiveStudios = useMemo(
    () => ARTIFACT_TYPES.filter((a) => a.tier === 'interactive'),
    [],
  );

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!user) {
      setSignInReason(
        'Sign in to create your Pokki. Free accounts get 15 active Pokkis kept for 14 days.',
      );
      setSignInOpen(true);
      return;
    }
    setCreating(true);
    try {
      const res = await createArtifact({
        type: selectedType,
        title: title.trim() || `Untitled ${selectedType}`,
      });
      setEditSecretForArtifact(res.id, res.editSecret);
      const item: RecentArtifactItem = {
        id: res.id,
        type: selectedType,
        title: res.artifact.title,
        url: res.url,
        editUrl: res.editUrl,
        updatedAt: Date.now(),
      };
      upsertRecentArtifact(item);
      setRecents(getRecentArtifacts());
      onNavigate(`/p/${res.id}#edit=${res.editSecret}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create Pokki';
      setError(msg);
      if (/quota|limit/i.test(msg)) {
        document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
      }
    } finally {
      setCreating(false);
    }
  };

  const handleCheckout = async (tier: 'maker' | 'pro') => {
    setBillingMsg(null);
    if (!user) {
      setSignInReason(`Sign in first to upgrade to ${tier === 'pro' ? 'Pro' : 'Maker'}.`);
      setSignInOpen(true);
      return;
    }
    setCheckoutBusyTier(tier);
    try {
      const url = await createBillingCheckout(tier, billingInterval);
      window.location.href = url;
    } catch (err) {
      setBillingMsg(err instanceof Error ? err.message : 'Could not open checkout');
    } finally {
      setCheckoutBusyTier(null);
    }
  };

  const handleOpenPortal = async () => {
    setBillingMsg(null);
    try {
      const url = await createBillingPortal();
      window.location.href = url;
    } catch (err) {
      setBillingMsg(err instanceof Error ? err.message : 'Could not open billing portal');
    }
  };

  const openCliTokensModal = async () => {
    setTokensOpen(true);
    const list = await listCliTokens().catch(() => []);
    setCliTokens(list);
  };

  const installSnippet = 'npm i -g pokki && pokki login';
  const createSnippet = `pokki create ${selectedType} --title "Exploration"`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Precision Sticky Top Navigation */}
      <header className="sticky top-0 z-40 h-12 border-b border-border bg-card/90 backdrop-blur-md">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="flex items-center gap-2 text-[15px] font-[510] tracking-[-0.011em] text-foreground"
            >
              <svg
                viewBox="0 0 20 20"
                className="size-4 shrink-0 text-foreground"
                fill="none"
                aria-hidden="true"
              >
                <rect x="2" y="2" width="7" height="7" rx="1.5" fill="currentColor" />
                <rect x="11" y="2" width="7" height="7" rx="1.5" fill="#e4f222" />
                <rect x="2" y="11" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                <rect x="11" y="11" width="7" height="7" rx="1.5" fill="currentColor" fillOpacity="0.35" />
              </svg>
              <span>Pokki</span>
              <span className="font-mono text-[11px] font-normal text-muted-foreground">.me</span>
            </a>

            <nav className="hidden items-center gap-1 md:flex">
              <a
                href="#studios"
                className="px-3 py-1.5 text-[13px] font-normal text-card-foreground transition hover:text-foreground hover:underline underline-offset-4"
              >
                Studios
              </a>
              <a
                href="#cli"
                className="px-3 py-1.5 text-[13px] font-normal text-card-foreground transition hover:text-foreground hover:underline underline-offset-4"
              >
                CLI
              </a>
              <a
                href="#pricing"
                className="px-3 py-1.5 text-[13px] font-normal text-card-foreground transition hover:text-foreground hover:underline underline-offset-4"
              >
                Pricing
              </a>
              <a
                href="#pokkis"
                className="px-3 py-1.5 text-[13px] font-normal text-card-foreground transition hover:text-foreground hover:underline underline-offset-4"
              >
                {user ? `My Pokkis (${myPokkis.length})` : `Recent (${recents.length})`}
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {user && usage ? (
              <>
                <span className="hidden rounded-[4px] border border-border bg-muted/30 px-2 py-0.5 font-mono text-[11px] text-muted-foreground lg:inline-flex">
                  {usage.activeArtifacts}/{usage.limits.maxArtifacts} Pokkis ·{' '}
                  {formatBytesShort(usage.storageBytes)}/{formatBytesShort(usage.limits.maxStorageBytes)}
                </span>
                <Button type="button" variant="outline" size="xs" onClick={openCliTokensModal}>
                  <KeyRoundIcon data-icon="inline-start" />
                  <span className="hidden sm:inline">CLI Tokens</span>
                </Button>
                {user.plan === 'free' ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() =>
                      document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' })
                    }
                  >
                    <SparklesIcon data-icon="inline-start" className="text-cta" />
                    Upgrade
                  </Button>
                ) : (
                  <Button type="button" variant="outline" size="xs" onClick={handleOpenPortal}>
                    <CreditCardIcon data-icon="inline-start" />
                    <span className="uppercase">{user.plan}</span>
                  </Button>
                )}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={async () => {
                    await logout();
                    await refreshAccount();
                  }}
                  title={`Sign out (${user.email})`}
                  aria-label="Sign out"
                >
                  <LogOutIcon />
                </Button>
              </>
            ) : (
              <span className="hidden items-center gap-1.5 font-mono text-[11px] text-muted-foreground sm:inline-flex">
                <ShieldIcon className="size-3 text-[#27a644]" />
                UUID · noindex
              </span>
            )}

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={onToggleTheme}
                    aria-label="Toggle theme"
                  />
                }
              >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </TooltipTrigger>
              <TooltipContent>Toggle theme</TooltipContent>
            </Tooltip>

            {user ? (
              <Button
                variant="paper"
                size="sm"
                onClick={() => {
                  document.getElementById('studios')?.scrollIntoView({ behavior: 'smooth' });
                  setTimeout(() => titleInputRef.current?.focus(), 200);
                }}
              >
                New Pokki
              </Button>
            ) : (
              <Button
                variant="paper"
                size="sm"
                onClick={() => {
                  setSignInReason(null);
                  setSignInOpen(true);
                }}
              >
                Sign In
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-20 px-6 py-14 sm:py-16">
        {/* Hero Band */}
        <section className="grid items-end gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="font-mono">
                POKKI.ME · EDGE NATIVE
              </Badge>
              <Badge variant="outline" className="font-mono">
                11 REAL-TIME STUDIOS
              </Badge>
            </div>
            <h1 className="text-[40px] leading-[1.02] font-[510] tracking-[-0.022em] text-foreground sm:text-[56px]">
              Rich Pokkis shipped straight from your CLI.
            </h1>
          </div>

          <div className="flex flex-col gap-3 lg:col-span-5">
            <p className="text-[15px] leading-[1.6] tracking-[-0.011em] text-muted-foreground">
              Let coding agents or makers output live canvases, docs, spreadsheets, dashboards,
              diffs, boards, and polls as private <code>pokki.me/p/&lt;uuid&gt;</code> links
              backed by Durable Objects and R2.
            </p>
            <div className="flex items-center gap-3 font-mono text-[12px] text-muted-foreground">
              <span>npm i -g pokki</span>
              <span className="text-border">·</span>
              <span>pokki login</span>
              <span className="text-border">·</span>
              <span>pokki.me/p/&lt;uuid&gt;</span>
            </div>
          </div>
        </section>

        {/* Atmospheric Floor + Command Center Product Frame */}
        <section id="studios" className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-x-6 -bottom-10 top-12 rounded-2xl bg-linear-to-b from-transparent via-foreground/[0.03] to-foreground/[0.06] dark:via-[#d0d6e0]/[0.03] dark:to-[#d0d6e0]/[0.08]"
          />

          <div className="relative overflow-hidden rounded-[12px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
            <div className="flex h-10 items-center justify-between border-b border-border px-4">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-cta" />
                <span className="font-[510] text-card-foreground">Create Pokki Workbench</span>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                pokki-do · {selectedType.toUpperCase()}
              </span>
            </div>

            <div className="grid lg:grid-cols-12">
              <div className="border-b border-border p-3 lg:col-span-5 lg:border-r lg:border-b-0">
                <ToggleGroup
                  value={[selectedType]}
                  onValueChange={(vals) => {
                    const next = vals[vals.length - 1];
                    if (next) setSelectedType(next as ArtifactType);
                  }}
                  orientation="vertical"
                  className="flex w-full flex-col gap-3"
                >
                  <div className="flex w-full flex-col gap-1">
                    <div className="px-2 py-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                      Core Studios (4)
                    </div>
                    {coreStudios.map((item) => {
                      const Icon = item.icon;
                      const active = selectedType === item.type;
                      return (
                        <ToggleGroupItem
                          key={item.type}
                          value={item.type}
                          variant="default"
                          className={cn(
                            'h-8 w-full justify-between rounded-[6px] px-2.5 text-left text-[13px] font-normal transition',
                            active
                              ? 'bg-accent text-foreground shadow-[inset_0_0_0_1px_var(--ring)] font-[510]'
                              : 'text-card-foreground hover:bg-accent/50',
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Icon
                              className={cn(
                                'size-3.5 shrink-0',
                                active ? 'text-foreground' : 'text-muted-foreground',
                              )}
                            />
                            <span>{item.label}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-muted-foreground">
                              {item.type}
                            </span>
                            {active && <span className="size-1.5 rounded-full bg-cta" />}
                          </span>
                        </ToggleGroupItem>
                      );
                    })}
                  </div>

                  <div className="flex w-full flex-col gap-1 border-t border-border pt-2">
                    <div className="px-2 py-1 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                      Interactive &amp; Review Studios (7)
                    </div>
                    {interactiveStudios.map((item) => {
                      const Icon = item.icon;
                      const active = selectedType === item.type;
                      return (
                        <ToggleGroupItem
                          key={item.type}
                          value={item.type}
                          variant="default"
                          className={cn(
                            'h-8 w-full justify-between rounded-[6px] px-2.5 text-left text-[13px] font-normal transition',
                            active
                              ? 'bg-accent text-foreground shadow-[inset_0_0_0_1px_var(--ring)] font-[510]'
                              : 'text-card-foreground hover:bg-accent/50',
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Icon
                              className={cn(
                                'size-3.5 shrink-0',
                                active ? 'text-foreground' : 'text-muted-foreground',
                              )}
                            />
                            <span>{item.label}</span>
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="font-mono text-[11px] text-muted-foreground">
                              {item.type}
                            </span>
                            {active && <span className="size-1.5 rounded-full bg-cta" />}
                          </span>
                        </ToggleGroupItem>
                      );
                    })}
                  </div>
                </ToggleGroup>
              </div>

              <div className="flex flex-col justify-between gap-6 p-6 lg:col-span-7">
                <div className="flex flex-col gap-4 rounded-[8px] border border-border bg-foreground/[0.02] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex size-8 items-center justify-center rounded-[6px] border border-border bg-secondary text-foreground">
                        <ActiveIcon className="size-4" />
                      </div>
                      <div>
                        <div className="text-[15px] font-[510] tracking-[-0.011em] text-foreground">
                          {activeStudio.label}
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                          type: "{activeStudio.type}"
                        </div>
                      </div>
                    </div>
                  </div>

                  <p className="text-[13px] leading-[1.55] text-muted-foreground">
                    {activeStudio.desc}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {activeStudio.highlights.map((tag) => (
                      <Badge key={tag} variant="secondary" className="font-mono text-[11px]">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleCreate} className="flex flex-col gap-4">
                  <Field>
                    <FieldLabel htmlFor="artifact-title" className="text-xs font-normal text-card-foreground">
                      Pokki Title
                    </FieldLabel>
                    <Input
                      ref={titleInputRef}
                      id="artifact-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={`e.g. ${activeStudio.label} Exploration`}
                    />
                  </Field>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircleIcon />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {user
                        ? `Linked to ${user.email} (${usage?.limits.retentionDays ? '14d Free TTL' : 'Permanent'})`
                        : 'Sign in with Google · Free includes 15 Pokkis (14d)'}
                    </span>
                    <Button type="submit" variant="cta" size="lg" disabled={creating} className="sm:w-auto">
                      <PlusIcon data-icon="inline-start" />
                      {creating
                        ? 'Provisioning Pokki...'
                        : user
                          ? 'Create Pokki'
                          : 'Sign In & Create'}
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>

        {/* Monochrome Ecosystem Strip */}
        <section className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 border-y border-border py-6">
          {ECOSYSTEM_MARKS.map((name) => (
            <span
              key={name}
              className="text-[13px] font-[510] tracking-[-0.011em] text-muted-foreground/80"
            >
              {name}
            </span>
          ))}
        </section>

        {/* Pokki CLI Section */}
        <section id="cli" className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-[24px] font-[510] tracking-[-0.012em] text-foreground">
              One npm CLI for terminals &amp; AI agents
            </h2>
            <p className="text-[14px] text-muted-foreground">
              Zero MCP overhead. Link your account once with <code>pokki login</code>, then run
              any command with <code>--json</code> or print <code>pokki skill</code> for agent instructions.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-[12px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[13px] font-[510] text-foreground">
                  <TerminalIcon className="size-3.5 text-muted-foreground" />
                  1. Install &amp; Interactive Sign In
                </span>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => handleCopy('install', installSnippet)}
                >
                  {copiedId === 'install' ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  {copiedId === 'install' ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <code className="block overflow-x-auto rounded-[6px] border border-border bg-background/60 px-3 py-2 font-mono text-[12px] text-card-foreground">
                {installSnippet}
              </code>
            </div>

            <div className="flex flex-col gap-3 rounded-[12px] bg-card p-5 shadow-[inset_0_0_0_1px_var(--border)]">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-[13px] font-[510] text-foreground">
                  <TerminalIcon className="size-3.5 text-muted-foreground" />
                  2. Ship a {activeStudio.label} Pokki
                </span>
                <Button
                  variant="outline"
                  size="xs"
                  onClick={() => handleCopy('cli', createSnippet)}
                >
                  {copiedId === 'cli' ? (
                    <CheckIcon data-icon="inline-start" />
                  ) : (
                    <CopyIcon data-icon="inline-start" />
                  )}
                  {copiedId === 'cli' ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <code className="block overflow-x-auto rounded-[6px] border border-border bg-background/60 px-3 py-2 font-mono text-[12px] text-card-foreground">
                {createSnippet}
              </code>
            </div>
          </div>
        </section>

        {/* Pricing Section (Polar.sh) */}
        <section id="pricing" className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="text-[24px] font-[510] tracking-[-0.012em] text-foreground">
                Simple, transparent storage &amp; retention
              </h2>
              <p className="text-[14px] text-muted-foreground">
                Start free with 14-day automatic pruning, or upgrade via Polar.sh for permanent Pokkis and generous R2 storage.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-[8px] border border-border bg-card p-1">
              <Button
                type="button"
                size="xs"
                variant={billingInterval === 'month' ? 'paper' : 'ghost'}
                onClick={() => setBillingInterval('month')}
              >
                Monthly
              </Button>
              <Button
                type="button"
                size="xs"
                variant={billingInterval === 'year' ? 'paper' : 'ghost'}
                onClick={() => setBillingInterval('year')}
              >
                Yearly (20% off)
              </Button>
            </div>
          </div>

          {billingMsg && (
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{billingMsg}</AlertDescription>
            </Alert>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            {(['free', 'maker', 'pro'] as PlanTier[]).map((tierKey) => {
              const limits = PLAN_LIMITS[tierKey];
              const isCurrent = user?.plan === tierKey;
              const priceDisplay =
                tierKey === 'free'
                  ? '$0'
                  : billingInterval === 'year'
                    ? `$${limits.priceYearlyUsd}/yr`
                    : `$${limits.priceMonthlyUsd}/mo`;

              return (
                <div
                  key={tierKey}
                  className={cn(
                    'flex flex-col justify-between gap-6 rounded-[12px] bg-card p-6 shadow-[inset_0_0_0_1px_var(--border)]',
                    tierKey === 'maker' && 'shadow-[inset_0_0_0_1px_rgba(228,242,34,0.35)]',
                  )}
                >
                  <div className="flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-[510] text-foreground">
                        {limits.name}
                      </span>
                      {tierKey === 'maker' && (
                        <Badge className="bg-cta font-mono text-[10px] font-[510] text-cta-foreground">
                          POPULAR
                        </Badge>
                      )}
                      {isCurrent && (
                        <Badge variant="outline" className="font-mono text-[10px]">
                          CURRENT
                        </Badge>
                      )}
                    </div>

                    <div className="text-[32px] font-[510] tracking-[-0.02em] text-foreground">
                      {priceDisplay}
                    </div>

                    <ul className="space-y-2 text-[13px] text-muted-foreground">
                      <li className="flex items-center justify-between">
                        <span>Active Pokkis</span>
                        <span className="font-mono text-foreground">{limits.maxArtifacts}</span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Retention</span>
                        <span className="font-mono text-foreground">
                          {limits.retentionDays ? `${limits.retentionDays} days` : 'Permanent'}
                        </span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>R2 Storage</span>
                        <span className="font-mono text-foreground">
                          {formatBytesShort(limits.maxStorageBytes)}
                        </span>
                      </li>
                      <li className="flex items-center justify-between">
                        <span>Max Upload</span>
                        <span className="font-mono text-foreground">
                          {formatBytesShort(limits.maxUploadBytes)}
                        </span>
                      </li>
                    </ul>
                  </div>

                  {tierKey === 'free' ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isCurrent}
                      onClick={() => {
                        if (!user) {
                          setSignInReason(null);
                          setSignInOpen(true);
                        }
                      }}
                    >
                      {isCurrent ? 'Current Plan' : 'Start Free'}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant={tierKey === 'maker' ? 'cta' : 'paper'}
                      disabled={isCurrent || checkoutBusyTier === tierKey}
                      onClick={() =>
                        isCurrent ? handleOpenPortal() : handleCheckout(tierKey)
                      }
                    >
                      {checkoutBusyTier === tierKey
                        ? 'Opening Polar...'
                        : isCurrent
                          ? 'Active Plan'
                          : `Upgrade to ${limits.name}`}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* My Pokkis / Recent Local */}
        <section id="pokkis" className="flex flex-col gap-4 pb-8">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[20px] font-[510] tracking-[-0.012em] text-foreground">
              {user ? 'My Pokkis' : 'Recent Pokkis'}
            </h2>
            <span className="font-mono text-[11px] text-muted-foreground">
              {user ? `Account cloud index · ${user.email}` : 'Browser local · Sign in to sync CLI Pokkis'}
            </span>
          </div>

          <div className="overflow-hidden rounded-[12px] bg-card shadow-[inset_0_0_0_1px_var(--border)]">
            {user ? (
              myPokkis.length === 0 ? (
                <div className="px-6 py-10 text-center text-[13px] text-muted-foreground">
                  No Pokkis created under your account yet. Create one above or via <code>pokki create</code>.
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {myPokkis.map((item) => {
                    const ttlLabel = formatDaysLeft(item.expiresAt);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-4 px-4 py-2.5 text-[13px] transition hover:bg-foreground/[0.03]"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            const u = new URL(item.editUrl);
                            onNavigate(u.pathname + u.hash);
                          }}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <span className="w-20 shrink-0 font-mono text-[11px] text-muted-foreground">
                            {item.id.slice(0, 8)}
                          </span>
                          <Badge variant="secondary" className="shrink-0 uppercase">
                            <span className="truncate">{item.type}</span>
                          </Badge>
                          <span className="truncate font-[510] text-foreground">{item.title}</span>
                        </button>
                        <div className="flex shrink-0 items-center gap-3 text-[12px] text-muted-foreground">
                          {ttlLabel && (
                            <Badge variant="outline" className="gap-1 font-mono text-[10px]">
                              <ClockIcon className="size-3 text-amber-400" />
                              {ttlLabel}
                            </Badge>
                          )}
                          <span className="hidden font-mono text-[11px] sm:inline">
                            {formatBytesShort(item.storageBytes)}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            onClick={async () => {
                              await deletePokki(item.id);
                              await refreshAccount();
                            }}
                            aria-label={`Delete ${item.title}`}
                            className="hover:text-destructive"
                          >
                            <Trash2Icon className="size-3.5" />
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            ) : recents.length === 0 ? (
              <div className="px-6 py-10 text-center text-[13px] text-muted-foreground">
                No Pokkis opened in this browser yet. Sign in to create or run <code>pokki login</code>.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {recents.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      const target = item.editUrl
                        ? new URL(item.editUrl).pathname + new URL(item.editUrl).hash
                        : `/p/${item.id}`;
                      onNavigate(target);
                    }}
                    className="flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left text-[13px] transition hover:bg-foreground/[0.03]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-20 shrink-0 font-mono text-[11px] text-muted-foreground">
                        {item.id.slice(0, 8)}
                      </span>
                      <Badge variant="secondary" className="shrink-0 uppercase">
                        <span className="truncate">{item.type}</span>
                      </Badge>
                      <span className="truncate font-[510] text-foreground">{item.title}</span>
                    </div>
                    <div className="flex shrink-0 items-center gap-3 text-[12px] text-muted-foreground">
                      <span className="hidden sm:inline">
                        {item.editUrl ? 'Editor' : 'Viewer'}
                      </span>
                      <span className="font-mono text-[11px]">
                        {new Date(item.updatedAt).toLocaleDateString()}
                      </span>
                      <ArrowUpRightIcon className="size-3.5 text-muted-foreground" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Sign In Dialog */}
      <Dialog open={signInOpen} onOpenChange={setSignInOpen}>
        <DialogContent className="max-w-sm sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Sign in to Pokki</DialogTitle>
            <DialogDescription>
              {signInReason ||
                'Sign in with Google, GitHub or Cloudflare to sync your workspaces, quotas, and `pokki` CLI.'}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              type="button"
              disabled={!providers.google}
              onClick={() => void signInWith('google', '/')}
              className="h-9 w-full bg-[#ffffff] text-[13px] font-[510] text-[#08090a] hover:bg-[#e5e5e6]"
            >
              Continue with Google
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!providers.github}
              onClick={() => void signInWith('github', '/')}
              className="h-9 w-full text-[13px] font-[510]"
            >
              Continue with GitHub
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!providers.cloudflare}
              onClick={() => void signInWith('cloudflare', '/')}
              className="h-9 w-full text-[13px] font-[510]"
            >
              Continue with Cloudflare
            </Button>
            {!providers.google && !providers.github && !providers.cloudflare && (
              <p className="text-center font-mono text-[11px] text-muted-foreground">
                Configure Google, GitHub or Cloudflare OAuth worker secrets to enable sign-in.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* CLI Tokens Dialog */}
      <Dialog open={tokensOpen} onOpenChange={setTokensOpen}>
        <DialogContent className="max-w-md sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Linked CLI Devices</DialogTitle>
            <DialogDescription>
              Tokens created by running <code>pokki login</code>. Revoke any token anytime.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-2">
            {cliTokens.length === 0 ? (
              <div className="rounded-[8px] border border-border bg-muted/20 p-4 text-center text-xs text-muted-foreground">
                No CLI devices linked yet. Run <code>npm i -g pokki &amp;&amp; pokki login</code>.
              </div>
            ) : (
              cliTokens.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center justify-between gap-2 rounded-[8px] border border-border bg-muted/20 px-3 py-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="truncate font-[510] text-foreground">{t.name}</div>
                    <div className="font-mono text-[10.5px] text-muted-foreground">
                      {t.prefix}… · Created {new Date(t.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={async () => {
                      await revokeCliToken(t.id);
                      setCliTokens((prev) => prev.filter((x) => x.id !== t.id));
                    }}
                    className="text-destructive hover:text-destructive"
                  >
                    Revoke
                  </Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState } from 'react';
import type { ArtifactType } from '@afa/shared';
import {
  AlertCircleIcon,
  AppWindowIcon,
  BarChart3Icon,
  CheckIcon,
  ClipboardListIcon,
  CopyIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FilmIcon,
  GitPullRequestIcon,
  KanbanIcon,
  KeyRoundIcon,
  LayersIcon,
  MoonIcon,
  PlusIcon,
  PresentationIcon,
  ShieldIcon,
  SunIcon,
  TerminalIcon,
  WorkflowIcon,
} from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { createArtifact } from '../lib/api.js';
import {
  type RecentArtifactItem,
  getRecentArtifacts,
  getStoredFactoryKey,
  setEditSecretForArtifact,
  setStoredFactoryKey,
  upsertRecentArtifact,
} from '../lib/storage.js';

interface HomePageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (path: string) => void;
}

const ARTIFACT_TYPES: Array<{
  type: ArtifactType;
  label: string;
  desc: string;
  badge?: string;
  icon: typeof LayersIcon;
}> = [
  {
    type: 'canvas',
    label: 'Infinite Canvas',
    desc: 'Multi-page artboards, sandboxed HTML, R2 media, notes & code.',
    icon: LayersIcon,
  },
  {
    type: 'doc',
    label: 'Document',
    desc: 'Collaborative Markdown & rich text with .docx export.',
    icon: FileTextIcon,
  },
  {
    type: 'sheet',
    label: 'Sheet',
    desc: 'Multi-tab spreadsheet with 500+ formulas & .xlsx export.',
    icon: FileSpreadsheetIcon,
  },
  {
    type: 'slides',
    label: 'Slides',
    desc: '16:9 interactive presentation studio & .pptx export.',
    icon: PresentationIcon,
  },
  {
    type: 'app',
    label: 'Interactive App',
    desc: 'Multi-file sandbox prototype, presets, console & DOM picker.',
    badge: 'New',
    icon: AppWindowIcon,
  },
  {
    type: 'dashboard',
    label: 'BI Dashboard',
    desc: 'KPIs, SVG charts, filters & sortable data tables.',
    badge: 'New',
    icon: BarChart3Icon,
  },
  {
    type: 'review',
    label: 'Code Review',
    desc: 'Guided PR diff walkthrough with line-anchored comments.',
    badge: 'New',
    icon: GitPullRequestIcon,
  },
  {
    type: 'diagram',
    label: 'System Diagram',
    desc: 'Auto-layouted architecture & ERD with Play Flow steps.',
    badge: 'New',
    icon: WorkflowIcon,
  },
  {
    type: 'media',
    label: 'Media Room',
    desc: 'Frame-accurate video/image pins & A/B compare slider.',
    badge: 'New',
    icon: FilmIcon,
  },
  {
    type: 'board',
    label: 'Task Board',
    desc: 'Kanban, table & timeline roadmap with checklists.',
    badge: 'New',
    icon: KanbanIcon,
  },
  {
    type: 'form',
    label: 'Form & Poll',
    desc: 'Shareable decision poll or form with live DO results.',
    badge: 'New',
    icon: ClipboardListIcon,
  },
];

export function HomePage({ theme, onToggleTheme, onNavigate }: HomePageProps) {
  const [selectedType, setSelectedType] = useState<ArtifactType>('canvas');
  const [title, setTitle] = useState('');
  const [factoryKey, setFactoryKey] = useState(() => getStoredFactoryKey());
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recents, setRecents] = useState<RecentArtifactItem[]>(() => getRecentArtifacts());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://artifacts.kedalen.dev';

  const handleCopy = async (id: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      setStoredFactoryKey(factoryKey);
      const res = await createArtifact({
        type: selectedType,
        title: title.trim() || `Untitled ${selectedType}`,
        factoryKey: factoryKey.trim() || undefined,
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
      onNavigate(`/a/${res.id}#edit=${res.editSecret}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create artifact');
    } finally {
      setCreating(false);
    }
  };

  const mcpSnippet = `claude mcp add artifacts-for-all --transport http ${origin}/mcp`;
  const cliSnippet = `npx @afa/cli create canvas --title "Architecture & Demo"`;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <LayersIcon className="size-5" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Artifacts for All</div>
              <div className="text-xs text-muted-foreground">
                Open-source Durable Object &amp; R2 artifact factory
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <ShieldIcon data-icon="inline-start" className="text-emerald-500" />
              Private by default (UUID)
            </Badge>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={onToggleTheme}
                    aria-label="Toggle theme"
                  />
                }
              >
                {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
              </TooltipTrigger>
              <TooltipContent>Toggle theme</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-10">
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-4">
            <Badge variant="outline" className="w-fit">
              MIT Licensed · Edge Native · Real-Time
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Artifacts for every coding agent.
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Give Claude Code, Codex, Cursor, OpenCode, or any agent a shared infinite canvas,
              living documents, spreadsheets, and slide decks — backed by isolated Cloudflare Durable
              Objects and R2 media storage.
            </p>

            <div className="flex flex-col gap-3 pt-2">
              <Card size="sm">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <TerminalIcon className="size-3.5" /> Remote Streamable HTTP MCP
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => handleCopy('mcp', mcpSnippet)}
                  >
                    {copiedId === 'mcp' ? (
                      <CheckIcon data-icon="inline-start" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    {copiedId === 'mcp' ? 'Copied' : 'Copy'}
                  </Button>
                </CardHeader>
                <CardContent>
                  <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-foreground">
                    {mcpSnippet}
                  </code>
                </CardContent>
              </Card>

              <Card size="sm">
                <CardHeader className="flex flex-row items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    <TerminalIcon className="size-3.5" /> CLI (<code>afa</code>)
                  </CardTitle>
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={() => handleCopy('cli', cliSnippet)}
                  >
                    {copiedId === 'cli' ? (
                      <CheckIcon data-icon="inline-start" />
                    ) : (
                      <CopyIcon data-icon="inline-start" />
                    )}
                    {copiedId === 'cli' ? 'Copied' : 'Copy'}
                  </Button>
                </CardHeader>
                <CardContent>
                  <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-foreground">
                    {cliSnippet}
                  </code>
                </CardContent>
              </Card>
            </div>
          </div>

          <Card className="lg:col-span-8">
            <CardHeader>
              <CardTitle>Create a new Artifact</CardTitle>
              <CardDescription>
                Generates a private UUID URL (<code>/a/uuid</code>) plus an{' '}
                <code>#edit=...</code> secret link for your browser.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreate} className="flex flex-col gap-5">
                <ToggleGroup
                  value={[selectedType]}
                  onValueChange={(vals) => {
                    const next = vals[vals.length - 1];
                    if (next) setSelectedType(next as ArtifactType);
                  }}
                  className="grid w-full grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3"
                >
                  {ARTIFACT_TYPES.map((item) => {
                    const Icon = item.icon;
                    return (
                      <ToggleGroupItem
                        key={item.type}
                        value={item.type}
                        variant="outline"
                        className="h-auto flex-col items-start gap-1 rounded-2xl p-3 text-left whitespace-normal aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:ring-1 aria-pressed:ring-primary"
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs font-semibold">
                            <Icon className="size-3.5 shrink-0 text-primary" />
                            {item.label}
                          </span>
                          {item.badge && (
                            <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                              {item.badge}
                            </Badge>
                          )}
                        </div>
                        <span className="text-[11px] leading-snug font-normal text-muted-foreground">
                          {item.desc}
                        </span>
                      </ToggleGroupItem>
                    );
                  })}
                </ToggleGroup>

                <FieldGroup className="grid gap-3 sm:grid-cols-2">
                  <Field>
                    <FieldLabel htmlFor="artifact-title">Title</FieldLabel>
                    <Input
                      id="artifact-title"
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Landing Page Exploration"
                    />
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="factory-key">
                      <KeyRoundIcon className="size-3" /> Factory API Key (if required)
                    </FieldLabel>
                    <Input
                      id="factory-key"
                      type="password"
                      value={factoryKey}
                      onChange={(e) => setFactoryKey(e.target.value)}
                      placeholder="Optional in local dev"
                    />
                  </Field>
                </FieldGroup>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircleIcon />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" size="lg" disabled={creating} className="w-full">
                  <PlusIcon data-icon="inline-start" />
                  {creating ? 'Provisioning Durable Object...' : 'Create Artifact'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>

        <Separator />

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Recent Artifacts (Browser Local)
            </h2>
            <span className="text-xs text-muted-foreground">
              Stored only in your browser — there is no public gallery.
            </span>
          </div>

          {recents.length === 0 ? (
            <Card className="border border-dashed bg-transparent shadow-none">
              <CardContent className="py-8 text-center text-sm text-muted-foreground">
                No artifacts opened in this browser yet. Create one above or open a UUID link.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recents.map((item) => (
                <Card
                  key={item.id}
                  size="sm"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    const target = item.editUrl
                      ? new URL(item.editUrl).pathname + new URL(item.editUrl).hash
                      : `/a/${item.id}`;
                    onNavigate(target);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      const target = item.editUrl
                        ? new URL(item.editUrl).pathname + new URL(item.editUrl).hash
                        : `/a/${item.id}`;
                      onNavigate(target);
                    }
                  }}
                  className="cursor-pointer transition hover:ring-primary/50"
                >
                  <CardHeader className="flex flex-row items-center justify-between gap-2">
                    <Badge variant="secondary" className="uppercase">
                      {item.type}
                    </Badge>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {item.id.slice(0, 8)}
                    </span>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-1.5">
                    <div className="line-clamp-1 font-medium">{item.title}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.editUrl ? 'Editor link saved' : 'Viewer link'} ·{' '}
                      {new Date(item.updatedAt).toLocaleString()}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

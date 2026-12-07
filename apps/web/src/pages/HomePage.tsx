import { useState } from 'react';
import type { ArtifactType } from '@afa/shared';
import {
  Check,
  Copy,
  FileSpreadsheet,
  FileText,
  KeyRound,
  Layers,
  Moon,
  Plus,
  Presentation,
  Shield,
  Sun,
  Terminal,
} from 'lucide-react';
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
  icon: typeof Layers;
}> = [
  {
    type: 'canvas',
    label: 'Infinite Canvas',
    desc: 'Multi-page artboards, sandboxed HTML apps, R2 images/videos, Markdown & code.',
    icon: Layers,
  },
  {
    type: 'doc',
    label: 'Document',
    desc: 'Collaborative Markdown & rich text with .docx export.',
    badge: 'Phase 3',
    icon: FileText,
  },
  {
    type: 'sheet',
    label: 'Sheet',
    desc: 'Multi-tab spreadsheet with 500+ formulas & .xlsx export.',
    badge: 'Phase 4',
    icon: FileSpreadsheet,
  },
  {
    type: 'slides',
    label: 'Slides',
    desc: '16:9 interactive presentation studio & .pptx export.',
    badge: 'Phase 5',
    icon: Presentation,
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

  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://artifacts.kedalen.dev';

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
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <header className="border-b border-zinc-200 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold tracking-tight">Artifacts for All</div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                Open-source Durable Object & R2 artifact factory
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <Shield className="h-3.5 w-3.5" />
              Private by default (UUID)
            </span>
            <button
              onClick={onToggleTheme}
              className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
              title="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-10 px-6 py-10">
        <section className="grid gap-8 lg:grid-cols-5">
          <div className="space-y-4 lg:col-span-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
              MIT Licensed · Edge Native · Real-Time
            </div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Artifacts for every coding agent.
            </h1>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Give Claude Code, Codex, Cursor, OpenCode, or any agent a shared infinite canvas,
              living documents, spreadsheets, and slide decks — backed by isolated Cloudflare Durable
              Objects and R2 media storage.
            </p>

            <div className="space-y-3 pt-2">
              <div className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" /> Remote Streamable HTTP MCP
                  </span>
                  <button
                    onClick={() => handleCopy('mcp', mcpSnippet)}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {copiedId === 'mcp' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === 'mcp' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-zinc-800 dark:text-zinc-200">
                  {mcpSnippet}
                </code>
              </div>

              <div className="rounded-xl border border-zinc-200 bg-white p-3.5 dark:border-zinc-800 dark:bg-zinc-900/70">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  <span className="flex items-center gap-1.5">
                    <Terminal className="h-3.5 w-3.5" /> CLI (`afa`)
                  </span>
                  <button
                    onClick={() => handleCopy('cli', cliSnippet)}
                    className="inline-flex items-center gap-1 text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {copiedId === 'cli' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === 'cli' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <code className="block overflow-x-auto whitespace-nowrap font-mono text-xs text-zinc-800 dark:text-zinc-200">
                  {cliSnippet}
                </code>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleCreate}
            className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-3"
          >
            <div>
              <h2 className="text-base font-semibold">Create a new Artifact</h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Generates a private UUID URL (`/a/uuid`) plus an `#edit=...` secret link for your browser.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {ARTIFACT_TYPES.map((item) => {
                const Icon = item.icon;
                const active = selectedType === item.type;
                return (
                  <button
                    type="button"
                    key={item.type}
                    onClick={() => setSelectedType(item.type)}
                    className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-indigo-500 bg-indigo-500/10 ring-1 ring-indigo-500'
                        : 'border-zinc-200 hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700'
                    }`}
                  >
                    <div className="mb-1 flex w-full items-center justify-between">
                      <span className="flex items-center gap-2 text-sm font-semibold">
                        <Icon className="h-4 w-4 text-indigo-500" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="rounded bg-zinc-200 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400">{item.desc}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Landing Page Exploration"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  <KeyRound className="h-3 w-3" /> Factory API Key (if required)
                </label>
                <input
                  type="password"
                  value={factoryKey}
                  onChange={(e) => setFactoryKey(e.target.value)}
                  placeholder="Optional in local dev"
                  className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-600 dark:text-red-400">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={creating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              {creating ? 'Provisioning Durable Object...' : 'Create Artifact'}
            </button>
          </form>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Recent Artifacts (Browser Local)
            </h2>
            <span className="text-xs text-zinc-500">
              Stored only in your browser — there is no public gallery.
            </span>
          </div>

          {recents.length === 0 ? (
            <div className="rounded-xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
              No artifacts opened in this browser yet. Create one above or open a UUID link.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recents.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    const target = item.editUrl
                      ? new URL(item.editUrl).pathname + new URL(item.editUrl).hash
                      : `/a/${item.id}`;
                    onNavigate(target);
                  }}
                  className="flex flex-col items-start justify-between rounded-xl border border-zinc-200 bg-white p-4 text-left transition hover:border-indigo-500/50 dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="mb-2 flex w-full items-center justify-between">
                    <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
                      {item.type}
                    </span>
                    <span className="font-mono text-[11px] text-zinc-400">
                      {item.id.slice(0, 8)}
                    </span>
                  </div>
                  <div className="line-clamp-1 font-medium">{item.title}</div>
                  <div className="mt-2 text-xs text-zinc-500">
                    {item.editUrl ? 'Editor link saved' : 'Viewer link'} ·{' '}
                    {new Date(item.updatedAt).toLocaleString()}
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

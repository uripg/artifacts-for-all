import { useState } from 'react';
import type { ArtifactType, PeerPresence } from '@afa/shared';
import {
  Check,
  Download,
  Eye,
  History,
  Home,
  Layers,
  MessageSquare,
  Moon,
  Pencil,
  Share2,
  Sun,
  Wifi,
  WifiOff,
} from 'lucide-react';

export interface ExportOption {
  label: string;
  onClick: () => void | Promise<void>;
}

interface TopBarProps {
  title: string;
  type: ArtifactType;
  version: number;
  canEdit: boolean;
  connected: boolean;
  peers: PeerPresence[];
  unresolvedComments: number;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigateHome: () => void;
  onRenameTitle: (nextTitle: string) => void;
  onToggleHistory: () => void;
  onToggleComments: () => void;
  onOpenShare: () => void;
  exportOptions: ExportOption[];
}

export function TopBar({
  title,
  type,
  version,
  canEdit,
  connected,
  peers,
  unresolvedComments,
  theme,
  onToggleTheme,
  onNavigateHome,
  onRenameTitle,
  onToggleHistory,
  onToggleComments,
  onOpenShare,
  exportOptions,
}: TopBarProps) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(title);
  const [exportOpen, setExportOpen] = useState(false);

  const commitTitle = () => {
    setEditingTitle(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== title) {
      onRenameTitle(trimmed);
    }
  };

  return (
    <header className="print:hidden relative z-30 flex h-13 shrink-0 items-center justify-between border-b border-zinc-200 bg-white/95 px-3 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          onClick={onNavigateHome}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          title="Home"
        >
          <Home className="h-4 w-4" />
        </button>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-indigo-500/15 px-2 py-0.5 text-[11px] font-semibold uppercase text-indigo-600 dark:text-indigo-400">
          <Layers className="h-3 w-3" />
          {type}
        </span>

        {editingTitle && canEdit ? (
          <div className="flex items-center gap-1">
            <input
              autoFocus
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitTitle();
                if (e.key === 'Escape') setEditingTitle(false);
              }}
              className="rounded-md border border-indigo-500 bg-transparent px-2 py-0.5 text-sm font-semibold outline-none"
            />
            <button
              onClick={commitTitle}
              className="rounded p-1 text-emerald-500 hover:bg-zinc-800"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => {
              if (!canEdit) return;
              setDraftTitle(title);
              setEditingTitle(true);
            }}
            className={`truncate text-sm font-semibold ${canEdit ? 'hover:underline' : 'cursor-default'}`}
            title={canEdit ? 'Click to rename' : title}
          >
            {title}
          </button>
        )}

        <span className="hidden rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[11px] text-zinc-500 sm:inline dark:bg-zinc-900 dark:text-zinc-400">
          v{version}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <div
          className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium md:flex ${
            canEdit
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-900 dark:text-zinc-400'
          }`}
        >
          {canEdit ? <Pencil className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
          {canEdit ? 'Editing' : 'View & Comment'}
        </div>

        <div
          className="hidden items-center gap-1.5 rounded-full border border-zinc-200 px-2.5 py-1 text-xs sm:flex dark:border-zinc-800"
          title={connected ? 'Live Durable Object WebSocket connected' : 'Reconnecting...'}
        >
          {connected ? (
            <Wifi className="h-3.5 w-3.5 text-emerald-500" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-amber-500" />
          )}
          <span className="text-zinc-600 dark:text-zinc-300">{peers.length + 1}</span>
          {peers.length > 0 && (
            <div className="ml-0.5 flex -space-x-1">
              {peers.slice(0, 5).map((p) => {
                const detail = p.sheetSelection
                  ? `${p.sheetSelection.a1}${p.sheetSelection.sheetName ? ` · ${p.sheetSelection.sheetName}` : ''}`
                  : p.slideState
                    ? `Slide ${p.slideState.slideId}`
                    : p.docSelection
                      ? `Doc pos ${p.docSelection.to}`
                      : 'Active';
                return (
                  <span
                    key={p.clientId}
                    className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold text-white ring-1 ring-white dark:ring-zinc-950"
                    style={{ backgroundColor: p.color }}
                    title={`${p.name} (${p.role}) — ${detail}`}
                  >
                    {p.name.slice(0, 1).toUpperCase()}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <button
          onClick={onToggleHistory}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
          title="Version history"
        >
          <History className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">History</span>
        </button>

        <button
          onClick={onToggleComments}
          className="relative inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
          title="Comments"
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Comments</span>
          {unresolvedComments > 0 && (
            <span className="rounded-full bg-indigo-600 px-1.5 py-0.2 text-[10px] font-bold text-white">
              {unresolvedComments}
            </span>
          )}
        </button>

        <div className="relative">
          <button
            onClick={() => setExportOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
          {exportOpen && (
            <div
              onMouseLeave={() => setExportOpen(false)}
              className="absolute right-0 mt-1 w-52 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
            >
              {exportOptions.map((opt) => (
                <button
                  key={opt.label}
                  onClick={() => {
                    setExportOpen(false);
                    void opt.onClick();
                  }}
                  className="block w-full rounded-lg px-3 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onOpenShare}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          <Share2 className="h-3.5 w-3.5" />
          Share
        </button>

        <button
          onClick={onToggleTheme}
          className="rounded-lg border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}

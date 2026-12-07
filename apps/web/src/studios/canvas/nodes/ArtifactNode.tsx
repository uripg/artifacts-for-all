import { useEffect, useMemo, useRef, useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import type {
  AppData,
  ArtifactType,
  ArtifactView,
  BoardData,
  CanvasData,
  DashboardData,
  DiagramData,
  DocData,
  FormData,
  MediaData,
  ReviewData,
  SheetData,
  SlidesData,
} from '@afa/shared';
import {
  AppWindowIcon,
  BarChart3Icon,
  ClipboardListIcon,
  ExternalLinkIcon,
  FileSpreadsheetIcon,
  FileTextIcon,
  FilmIcon,
  GitPullRequestIcon,
  KanbanIcon,
  LayersIcon,
  Maximize2Icon,
  MousePointerClickIcon,
  MoveIcon,
  PresentationIcon,
  Trash2Icon,
  WorkflowIcon,
  type LucideIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getArtifact } from '../../../lib/api.js';

export interface ArtifactTypeMeta {
  type: ArtifactType;
  label: string;
  hint: string;
  accentClass: string;
  Icon: LucideIcon;
}

export const ARTIFACT_TYPE_CATALOG: ArtifactTypeMeta[] = [
  { type: 'doc', label: 'Doc', hint: 'Structured markdown spec', accentClass: 'text-emerald-400', Icon: FileTextIcon },
  { type: 'sheet', label: 'Sheet', hint: 'Formulas & live grid', accentClass: 'text-teal-400', Icon: FileSpreadsheetIcon },
  { type: 'slides', label: 'Slides', hint: 'Visual deck & notes', accentClass: 'text-amber-400', Icon: PresentationIcon },
  { type: 'app', label: 'App Prototype', hint: 'Sandboxed HTML/JS app', accentClass: 'text-cyan-400', Icon: AppWindowIcon },
  { type: 'dashboard', label: 'Dashboard', hint: 'KPIs & SVG charts', accentClass: 'text-sky-400', Icon: BarChart3Icon },
  { type: 'review', label: 'Code Review', hint: 'Diffs & inline critique', accentClass: 'text-violet-400', Icon: GitPullRequestIcon },
  { type: 'diagram', label: 'Diagram', hint: 'Flow & architecture map', accentClass: 'text-indigo-400', Icon: WorkflowIcon },
  { type: 'media', label: 'Media Room', hint: 'A/B frames & timeline', accentClass: 'text-pink-400', Icon: FilmIcon },
  { type: 'board', label: 'Board', hint: 'Kanban & priority list', accentClass: 'text-orange-400', Icon: KanbanIcon },
  { type: 'form', label: 'Form', hint: 'Intake & live responses', accentClass: 'text-lime-400', Icon: ClipboardListIcon },
  { type: 'canvas', label: 'Canvas Link', hint: 'Portal to nested board', accentClass: 'text-zinc-300', Icon: LayersIcon },
];

export const ARTIFACT_TYPE_MAP: Record<ArtifactType, ArtifactTypeMeta> = Object.fromEntries(
  ARTIFACT_TYPE_CATALOG.map((item) => [item.type, item]),
) as Record<ArtifactType, ArtifactTypeMeta>;

export interface ArtifactNodeData extends Record<string, unknown> {
  nodeId: string;
  artifactId: string;
  artifactType: ArtifactType;
  title: string;
  subtitle?: string;
  childEditSecret?: string | null;
  canEdit: boolean;
  refreshTick: number;
  onFullscreen: (nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

const COLS = ['A', 'B', 'C', 'D', 'E'] as const;

function renderDocPreview(doc: DocData) {
  const lines = doc.markdown.split('\n');
  const headingCount = lines.filter((l) => /^#{1,6}\s/.test(l)).length;
  const words = doc.markdown.trim() ? doc.markdown.trim().split(/\s+/).length : 0;
  const plainLines = lines
    .map((l) => l.replace(/^#{1,6}\s+/, '').replace(/^[-*]\s+/, '• ').replace(/[`*_]/g, '').trim())
    .filter(Boolean)
    .slice(0, 8);

  return (
    <div className="flex h-full flex-col justify-between gap-3">
      <div className="space-y-1.5 overflow-hidden text-xs leading-relaxed text-card-foreground/90">
        {plainLines.length > 0 ? (
          plainLines.map((line, i) => (
            <p
              key={i}
              className={cn(
                'line-clamp-1',
                i === 0 && 'text-[13px] font-[510] text-foreground',
              )}
            >
              {line}
            </p>
          ))
        ) : (
          <p className="text-muted-foreground">Empty document.</p>
        )}
      </div>
      <div className="flex items-center gap-2 border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
        <span className="font-mono">{words} words</span>
        <span>·</span>
        <span className="font-mono">{headingCount} headings</span>
      </div>
    </div>
  );
}

function renderSheetPreview(sheet: SheetData) {
  const activeTab = sheet.sheets[0];
  const cells = activeTab?.cells || {};
  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div className="overflow-hidden rounded-[6px] border border-border bg-[#0b0c0d]">
        <table className="w-full border-collapse text-[11px]">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-muted-foreground">
              <th className="w-7 border-r border-border px-1.5 py-1 text-center font-mono text-[10px]" />
              {COLS.map((col) => (
                <th key={col} className="border-r border-border px-2 py-1 text-left font-mono text-[10px] last:border-r-0">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((row) => (
              <tr key={row} className="border-b border-border/70 last:border-b-0">
                <td className="border-r border-border bg-muted/20 px-1.5 py-1 text-center font-mono text-[10px] text-muted-foreground">
                  {row}
                </td>
                {COLS.map((col) => {
                  const cell = cells[`${col}${row}`];
                  const val = cell?.f ?? cell?.v;
                  return (
                    <td
                      key={col}
                      className={cn(
                        'max-w-[84px] truncate border-r border-border/60 px-2 py-1 last:border-r-0',
                        row === 1 && 'font-[510] text-foreground',
                        row > 1 && 'text-muted-foreground',
                      )}
                    >
                      {val !== undefined ? String(val) : ''}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="truncate font-mono">{activeTab?.name || 'Sheet 1'}</span>
        <span className="font-mono">{sheet.sheets.length} tab{sheet.sheets.length === 1 ? '' : 's'}</span>
      </div>
    </div>
  );
}

function renderSlidesPreview(deck: SlidesData) {
  const first = deck.slides[0];
  const bulletsEl = first?.elements?.find((el) => el.kind === 'bullets');
  const textEl = first?.elements?.find((el) => el.kind === 'text');
  const bullets = bulletsEl && bulletsEl.kind === 'bullets' ? bulletsEl.items.slice(0, 3) : [];
  const headline = first?.title || (textEl && textEl.kind === 'text' ? textEl.text : 'Untitled Slide');

  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div className="flex flex-1 flex-col justify-center rounded-[8px] border border-border bg-[#161718] p-4">
        <span className="mb-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
          Slide 01
        </span>
        <h4 className="line-clamp-2 text-[15px] font-[510] tracking-[-0.015em] text-foreground">
          {headline}
        </h4>
        {first?.subtitle && (
          <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{first.subtitle}</p>
        )}
        {bullets.length > 0 && (
          <ul className="mt-2.5 space-y-1 text-xs text-card-foreground/85">
            {bullets.map((b, i) => (
              <li key={i} className="line-clamp-1">
                • {b}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-mono">Theme: {deck.theme || 'dark'}</span>
        <span className="font-mono">{deck.slides.length} slides</span>
      </div>
    </div>
  );
}

function renderAppPreview(app: AppData) {
  const entry = app.files.find((f) => f.path === app.entryFile) || app.files[0];
  const snippet = entry?.content.split('\n').slice(0, 7).join('\n') || '// Empty app';
  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div className="flex flex-wrap gap-1.5">
        {app.files.slice(0, 4).map((f) => (
          <Badge key={f.path} variant="outline" className="font-mono text-[10px]">
            {f.path}
          </Badge>
        ))}
        {app.presets.slice(0, 2).map((p) => (
          <Badge key={p.id} variant="secondary" className="text-[10px]">
            Preset: {p.name}
          </Badge>
        ))}
      </div>
      <pre className="min-h-0 flex-1 overflow-hidden rounded-[6px] border border-border bg-[#0b0c0d] p-2.5 font-mono text-[10.5px] leading-relaxed text-card-foreground/85">
        {snippet}
      </pre>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-mono">Entry: {app.entryFile}</span>
        <span className="font-mono">{app.files.length} files · {app.presets.length} presets</span>
      </div>
    </div>
  );
}

function renderDashboardPreview(dash: DashboardData) {
  const kpis = dash.widgets.filter((w) => w.kind === 'kpi').slice(0, 4);
  const nonKpis = dash.widgets.filter((w) => w.kind !== 'kpi').slice(0, 4);

  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      {kpis.length > 0 ? (
        <div className="grid grid-cols-2 gap-2">
          {kpis.map((w) => (
            <div
              key={w.id}
              className="rounded-[8px] border border-border bg-[#161718] p-2.5"
            >
              <div className="truncate text-[10.5px] text-muted-foreground">{w.title}</div>
              <div className="mt-1 truncate text-base font-[510] tracking-[-0.015em] text-foreground">
                {w.kind === 'kpi' ? String(w.value ?? '—') : '—'}
              </div>
              {w.kind === 'kpi' && w.delta && (
                <div className="mt-0.5 truncate font-mono text-[10px] text-emerald-400">
                  {w.delta}
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {nonKpis.map((w) => (
            <div key={w.id} className="rounded-[8px] border border-border bg-[#161718] p-2.5">
              <div className="truncate text-xs font-[510] text-foreground">{w.title}</div>
              <div className="mt-0.5 font-mono text-[10px] uppercase text-muted-foreground">{w.kind}</div>
            </div>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
        <span className="font-mono">{dash.widgets.length} widgets</span>
        <span className="font-mono">{dash.datasets.length} datasets</span>
      </div>
    </div>
  );
}

function renderReviewPreview(review: ReviewData) {
  const dotColor: Record<'added' | 'modified' | 'deleted' | 'renamed', string> = {
    added: 'bg-emerald-500',
    modified: 'bg-amber-400',
    deleted: 'bg-rose-500',
    renamed: 'bg-sky-400',
  };
  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      {review.summary && (
        <p className="line-clamp-2 text-xs text-muted-foreground">{review.summary}</p>
      )}
      <div className="space-y-1.5 overflow-hidden">
        {review.files.slice(0, 5).map((f) => {
          const oldLines = f.oldContent.split('\n').length;
          const newLines = f.newContent.split('\n').length;
          const delta = newLines - oldLines;
          return (
            <div
              key={f.path}
              className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-[#161718] px-2.5 py-1.5 text-xs"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span className={cn('size-2 shrink-0 rounded-full', dotColor[f.status])} />
                <span className="truncate font-mono text-[11px] text-foreground">{f.path}</span>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                {delta >= 0 ? `+${delta}` : delta} lines
              </span>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
        <span className="font-mono uppercase">{review.status}</span>
        <span className="font-mono">{review.files.length} files</span>
      </div>
    </div>
  );
}

function renderDiagramPreview(diagram: DiagramData) {
  const nodes = diagram.nodes;
  if (nodes.length === 0) {
    return <div className="text-xs text-muted-foreground">Empty diagram.</div>;
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    const w = n.width ?? 160;
    const h = n.height ?? 60;
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + w > maxX) maxX = n.x + w;
    if (n.y + h > maxY) maxY = n.y + h;
  }
  const pad = 28;
  const vbX = minX - pad;
  const vbY = minY - pad;
  const vbW = Math.max(120, maxX - minX + pad * 2);
  const vbH = Math.max(80, maxY - minY + pad * 2);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));

  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="min-h-0 flex-1 overflow-hidden rounded-[8px] border border-border bg-[#0b0c0d] p-2">
        <svg viewBox={`${vbX} ${vbY} ${vbW} ${vbH}`} className="h-full w-full">
          {diagram.edges.map((e) => {
            const s = nodeMap.get(e.source);
            const t = nodeMap.get(e.target);
            if (!s || !t) return null;
            const sx = s.x + (s.width ?? 160) / 2;
            const sy = s.y + (s.height ?? 60) / 2;
            const tx = t.x + (t.width ?? 160) / 2;
            const ty = t.y + (t.height ?? 60) / 2;
            return (
              <line
                key={e.id}
                x1={sx}
                y1={sy}
                x2={tx}
                y2={ty}
                stroke="#383b3f"
                strokeWidth={2}
                strokeDasharray={e.dashed ? '5 4' : undefined}
              />
            );
          })}
          {nodes.map((n) => {
            const w = n.width ?? 160;
            const h = n.height ?? 60;
            return (
              <g key={n.id}>
                <rect
                  x={n.x}
                  y={n.y}
                  width={w}
                  height={h}
                  rx={8}
                  fill="#161718"
                  stroke="#383b3f"
                  strokeWidth={1.5}
                />
                <text
                  x={n.x + w / 2}
                  y={n.y + h / 2 + 4}
                  textAnchor="middle"
                  fill="#e5e5e6"
                  fontSize="12"
                  fontFamily="Inter, system-ui, sans-serif"
                >
                  {n.label.length > 22 ? `${n.label.slice(0, 20)}…` : n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-mono">Flow {diagram.direction}</span>
        <span className="font-mono">{nodes.length} nodes · {diagram.edges.length} edges</span>
      </div>
    </div>
  );
}

function renderMediaPreview(artifactId: string, media: MediaData) {
  const item = media.items.find((i) => i.id === media.activeItemId) || media.items[0];
  const src = item?.assetId ? `/a/${artifactId}/assets/${item.assetId}` : item?.url;
  const hasCompare = Boolean(item?.compareAssetId || item?.compareUrl);
  return (
    <div className="flex h-full flex-col justify-between gap-2">
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-[8px] border border-border bg-black">
        {src && item?.kind === 'image' ? (
          <img src={src} alt={item.title} className="h-full w-full object-contain" />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
            {item ? `${item.kind.toUpperCase()}: ${item.title}` : 'No media items'}
          </div>
        )}
        {hasCompare && (
          <Badge variant="secondary" className="absolute top-2 right-2 border border-border bg-background/85 font-mono text-[10px]">
            A/B
          </Badge>
        )}
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="truncate">{item?.title || 'Media Room'}</span>
        <span className="font-mono">{media.items.length} items</span>
      </div>
    </div>
  );
}

function renderBoardPreview(board: BoardData) {
  const priorityDot: Record<'low' | 'medium' | 'high' | 'urgent', string> = {
    low: 'bg-zinc-400',
    medium: 'bg-sky-400',
    high: 'bg-amber-400',
    urgent: 'bg-rose-500',
  };
  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div className="grid min-h-0 flex-1 grid-cols-3 gap-2">
        {board.columns.slice(0, 3).map((col) => {
          const colCards = board.cards.filter((c) => c.columnId === col.id);
          return (
            <div key={col.id} className="flex flex-col gap-1.5 rounded-[8px] border border-border bg-[#161718] p-2">
              <div className="flex items-center justify-between gap-1 text-[10.5px] font-[510] text-foreground">
                <span className="truncate">{col.title}</span>
                <span className="font-mono text-[10px] text-muted-foreground">{colCards.length}</span>
              </div>
              <div className="space-y-1">
                {colCards.slice(0, 2).map((card) => (
                  <div
                    key={card.id}
                    className="flex items-center gap-1.5 rounded-[4px] border border-border/70 bg-card px-1.5 py-1 text-[10.5px] text-card-foreground"
                  >
                    <span className={cn('size-1.5 shrink-0 rounded-full', priorityDot[card.priority])} />
                    <span className="truncate">{card.title}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-mono">{board.columns.length} columns</span>
        <span className="font-mono">{board.cards.length} cards</span>
      </div>
    </div>
  );
}

function renderFormPreview(form: FormData) {
  return (
    <div className="flex h-full flex-col justify-between gap-2.5">
      <div className="space-y-1.5 overflow-hidden">
        {form.fields.slice(0, 5).map((f) => (
          <div
            key={f.id}
            className="flex items-center justify-between gap-2 rounded-[6px] border border-border bg-[#161718] px-2.5 py-1.5 text-xs"
          >
            <span className="truncate text-foreground">
              {f.label}
              {f.required && <span className="ml-1 text-rose-400">*</span>}
            </span>
            <Badge variant="outline" className="shrink-0 font-mono text-[10px]">
              {f.kind}
            </Badge>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-border/70 pt-2 text-[11px] text-muted-foreground">
        <span className="font-mono">{form.fields.length} fields</span>
        <Badge className="bg-cta text-[10px] font-[510] text-cta-foreground">
          {form.submitLabel || 'Submit'}
        </Badge>
      </div>
    </div>
  );
}

function renderCanvasPortalPreview(canvas: CanvasData, standaloneUrl: string) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 rounded-[8px] border border-dashed border-border bg-[#161718] p-4 text-center">
      <LayersIcon className="size-7 text-zinc-300" />
      <div>
        <p className="text-xs font-[510] text-foreground">Nested Canvas Workspace</p>
        <p className="mt-1 font-mono text-[11px] text-muted-foreground">
          {canvas.pages.length} pages · {canvas.nodes.length} nodes · {canvas.edges.length} edges
        </p>
      </div>
      <a
        href={standaloneUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="inline-flex items-center gap-1.5 rounded-[6px] border border-border bg-card px-3 py-1.5 text-xs font-[510] text-foreground transition-colors hover:bg-accent"
      >
        Open Canvas <ExternalLinkIcon className="size-3" />
      </a>
    </div>
  );
}

export function ArtifactNode({ data, selected }: NodeProps) {
  const d = data as ArtifactNodeData;
  const meta = ARTIFACT_TYPE_MAP[d.artifactType] || ARTIFACT_TYPE_MAP.doc;
  const TypeIcon = meta.Icon;
  const isNestedCanvas = d.artifactType === 'canvas';

  const [interact, setInteract] = useState(false);
  const [artifact, setArtifact] = useState<ArtifactView | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const prevInteractRef = useRef(interact);

  const secretSuffix = d.childEditSecret ? `#edit=${encodeURIComponent(d.childEditSecret)}` : '';
  const standaloneUrl = `/a/${d.artifactId}${secretSuffix}`;
  const embedUrl = `/a/${d.artifactId}?embed=1${secretSuffix}`;

  const refreshKey = useMemo(() => {
    const returnedFromInteract = prevInteractRef.current && !interact;
    prevInteractRef.current = interact;
    return `${d.artifactId}:${d.childEditSecret ?? ''}:${d.refreshTick}:${returnedFromInteract ? 'r' : ''}`;
  }, [d.artifactId, d.childEditSecret, d.refreshTick, interact]);

  useEffect(() => {
    let active = true;
    setLoading((prev) => (artifact ? prev : true));
    setLoadError(null);
    getArtifact(d.artifactId, d.childEditSecret)
      .then((res) => {
        if (!active) return;
        setArtifact(res);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : 'Failed to load sub-artifact');
        setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const displayTitle = artifact?.title || d.title;

  const renderPreviewBody = () => {
    if (loading && !artifact) {
      return (
        <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
          Loading {meta.label.toLowerCase()} preview...
        </div>
      );
    }
    if (loadError || !artifact) {
      return (
        <div className="flex h-full items-center justify-center text-xs text-destructive">
          {loadError || 'Sub-artifact unavailable'}
        </div>
      );
    }

    switch (artifact.type) {
      case 'doc':
        return renderDocPreview(artifact.data as DocData);
      case 'sheet':
        return renderSheetPreview(artifact.data as SheetData);
      case 'slides':
        return renderSlidesPreview(artifact.data as SlidesData);
      case 'app':
        return renderAppPreview(artifact.data as AppData);
      case 'dashboard':
        return renderDashboardPreview(artifact.data as DashboardData);
      case 'review':
        return renderReviewPreview(artifact.data as ReviewData);
      case 'diagram':
        return renderDiagramPreview(artifact.data as DiagramData);
      case 'media':
        return renderMediaPreview(artifact.id, artifact.data as MediaData);
      case 'board':
        return renderBoardPreview(artifact.data as BoardData);
      case 'form':
        return renderFormPreview(artifact.data as FormData);
      case 'canvas':
        return renderCanvasPortalPreview(artifact.data as CanvasData, standaloneUrl);
    }
  };

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-border bg-card text-card-foreground',
        selected ? 'border-primary ring-2 ring-primary/30' : 'border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={320}
        minHeight={220}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />

      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/40 px-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-1.5 font-[510] text-card-foreground">
          <TypeIcon className={cn('size-3.5 shrink-0', meta.accentClass)} />
          <span className="truncate">{displayTitle}</span>
          <Badge variant="outline" className="shrink-0 font-mono text-[9.5px] uppercase">
            {d.artifactType}
          </Badge>
          {artifact && (
            <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
              v{artifact.version}
            </span>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {!isNestedCanvas && (
            <Button
              type="button"
              variant={interact ? 'paper' : 'outline'}
              size="xs"
              onClick={(e) => {
                e.stopPropagation();
                setInteract((v) => !v);
              }}
              className="h-6 px-1.5 text-[11px]"
              title={interact ? 'Switch to Move mode' : 'Switch to Interact mode'}
            >
              {interact ? (
                <>
                  <MousePointerClickIcon data-icon="inline-start" /> Interact
                </>
              ) : (
                <>
                  <MoveIcon data-icon="inline-start" /> Move
                </>
              )}
            </Button>
          )}

          {!isNestedCanvas && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                d.onFullscreen(d.nodeId);
              }}
              title="Expand fullscreen"
              aria-label={`Expand ${displayTitle}`}
            >
              <Maximize2Icon />
            </Button>
          )}

          <a
            href={standaloneUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex size-6 items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            title="Open standalone tab"
            aria-label={`Open ${displayTitle} in new tab`}
          >
            <ExternalLinkIcon className="size-3" />
          </a>

          {d.canEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                d.onDeleteNode(d.nodeId);
              }}
              className="hover:text-destructive"
              title="Delete node"
              aria-label={`Delete ${displayTitle}`}
            >
              <Trash2Icon />
            </Button>
          )}
        </div>
      </div>

      {interact && !isNestedCanvas ? (
        <div className="nodrag nopan nowheel relative min-h-0 flex-1 overflow-hidden bg-background">
          <iframe
            src={embedUrl}
            title={displayTitle}
            className="h-full w-full border-0"
          />
        </div>
      ) : (
        <div
          onDoubleClick={(e) => {
            e.stopPropagation();
            if (isNestedCanvas) {
              window.open(standaloneUrl, '_blank', 'noopener,noreferrer');
            } else {
              d.onFullscreen(d.nodeId);
            }
          }}
          className="flex min-h-0 flex-1 cursor-grab flex-col overflow-hidden p-3.5"
          title={
            isNestedCanvas
              ? 'Double-click to open nested canvas'
              : 'Double-click to expand or click Interact to edit inline'
          }
        >
          {d.subtitle && (
            <div className="mb-2 truncate font-mono text-[10.5px] text-muted-foreground">
              {d.subtitle}
            </div>
          )}
          <div className="min-h-0 flex-1">{renderPreviewBody()}</div>
        </div>
      )}

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
      <Handle id="top" type="target" position={Position.Top} />
      <Handle id="bottom" type="source" position={Position.Bottom} />
    </div>
  );
}

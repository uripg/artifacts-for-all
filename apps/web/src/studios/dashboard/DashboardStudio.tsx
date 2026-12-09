import { useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type {
  CommentAnchor,
  DashboardData,
  DashboardDataset,
  DashboardWidget,
  PeerPresence,
} from '@afa/shared';
import {
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  BarChart3Icon,
  CopyIcon,
  DatabaseIcon,
  InfoIcon,
  MessageSquareIcon,
  MinusIcon,
  PlusIcon,
  SaveIcon,
  SearchIcon,
  Trash2Icon,
  TrendingDownIcon,
  TrendingUpIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CodeEditor } from '@/components/code/CodeEditor';
import { fetchLiveDataset } from '../../lib/api.js';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';

interface DashboardStudioProps {
  artifactId: string;
  data: DashboardData;
  canEdit: boolean;
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: DashboardData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

const DEFAULT_PALETTE = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
];

function SvgChart({
  chartType,
  rows,
  xKey,
  yKeys,
  colors,
}: {
  chartType: 'line' | 'bar' | 'area' | 'pie' | 'scatter';
  rows: DashboardDataset['rows'];
  xKey: string;
  yKeys: string[];
  colors?: string[];
}) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const palette = colors && colors.length > 0 ? colors : DEFAULT_PALETTE;

  if (rows.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center text-xs text-muted-foreground">
        No rows match active filters.
      </div>
    );
  }

  if (chartType === 'pie') {
    const yKey = yKeys[0];
    const items = rows.map((r, i) => ({
      label: String(r[xKey] ?? `Item ${i + 1}`),
      val: Math.max(0, Number(r[yKey] ?? 0)),
      color: palette[i % palette.length],
    }));
    const total = items.reduce((a, b) => a + b.val, 0) || 1;
    let acc = 0;
    const radius = 58;
    const circumference = 2 * Math.PI * radius;

    return (
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
        <svg viewBox="0 0 160 160" className="size-40 shrink-0">
          {items.map((item, idx) => {
            const frac = item.val / total;
            const dash = `${frac * circumference} ${circumference}`;
            const offset = -acc * circumference;
            acc += frac;
            return (
              <circle
                key={item.label}
                cx={80}
                cy={80}
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth={22}
                strokeDasharray={dash}
                strokeDashoffset={offset}
                transform="rotate(-90 80 80)"
                className="cursor-pointer transition-opacity"
                opacity={hoverIdx === null || hoverIdx === idx ? 1 : 0.45}
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx(null)}
              />
            );
          })}
          <text
            x="80"
            y="84"
            textAnchor="middle"
            className="fill-foreground text-xs font-semibold"
          >
            {hoverIdx !== null ? items[hoverIdx]?.val.toLocaleString() : total.toLocaleString()}
          </text>
        </svg>
        <div className="flex flex-col gap-1.5 text-xs">
          {items.map((item) => (
            <div key={item.label} className="flex items-center gap-2">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-muted-foreground">{item.label}:</span>
              <span className="font-mono font-medium">{item.val.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  const width = 520;
  const height = 210;
  const padL = 44;
  const padR = 16;
  const padT = 16;
  const padB = 30;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const allValues = yKeys.flatMap((k) => rows.map((r) => Number(r[k] ?? 0)));
  const maxVal = Math.max(1, ...allValues);
  const minVal = Math.min(0, ...allValues);
  const span = maxVal - minVal || 1;

  const getY = (val: number) => padT + innerH - ((val - minVal) / span) * innerH;
  const getX = (idx: number) =>
    rows.length === 1
      ? padL + innerW / 2
      : chartType === 'bar'
        ? padL + (idx + 0.5) * (innerW / rows.length)
        : padL + (idx / (rows.length - 1)) * innerW;

  const gridTicks = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="flex flex-col gap-2">
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full overflow-visible">
          {gridTicks.map((t) => {
            const val = minVal + span * t;
            const y = getY(val);
            return (
              <g key={t}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="var(--border)"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 6}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-muted-foreground text-[9px] font-mono"
                >
                  {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : Math.round(val)}
                </text>
              </g>
            );
          })}

          {chartType === 'bar' &&
            rows.map((r, rIdx) => {
              const groupW = (innerW / rows.length) * 0.72;
              const barW = Math.max(4, groupW / yKeys.length - 2);
              const startX = padL + (rIdx + 0.5) * (innerW / rows.length) - groupW / 2;
              return yKeys.map((k, kIdx) => {
                const val = Number(r[k] ?? 0);
                const y = getY(Math.max(val, 0));
                const zeroY = getY(0);
                const h = Math.max(2, Math.abs(zeroY - y));
                return (
                  <rect
                    key={`${rIdx}-${k}`}
                    x={startX + kIdx * (barW + 2)}
                    y={Math.min(y, zeroY)}
                    width={barW}
                    height={h}
                    rx={4}
                    fill={palette[kIdx % palette.length]}
                    opacity={hoverIdx === null || hoverIdx === rIdx ? 0.92 : 0.45}
                    onMouseEnter={() => setHoverIdx(rIdx)}
                    onMouseLeave={() => setHoverIdx(null)}
                  />
                );
              });
            })}

          {(chartType === 'line' || chartType === 'area') &&
            yKeys.map((k, kIdx) => {
              const color = palette[kIdx % palette.length];
              const pts = rows.map((r, i) => `${getX(i)},${getY(Number(r[k] ?? 0))}`).join(' ');
              const areaPts = `${getX(0)},${getY(0)} ${pts} ${getX(rows.length - 1)},${getY(0)}`;
              return (
                <g key={k}>
                  {chartType === 'area' && (
                    <polygon points={areaPts} fill={color} opacity={0.14} />
                  )}
                  <polyline
                    fill="none"
                    stroke={color}
                    strokeWidth={2.2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    points={pts}
                  />
                  {rows.map((r, i) => (
                    <circle
                      key={i}
                      cx={getX(i)}
                      cy={getY(Number(r[k] ?? 0))}
                      r={hoverIdx === i ? 5 : 3}
                      fill={color}
                      onMouseEnter={() => setHoverIdx(i)}
                      onMouseLeave={() => setHoverIdx(null)}
                    />
                  ))}
                </g>
              );
            })}

          {chartType === 'scatter' &&
            yKeys.map((k, kIdx) => {
              const color = palette[kIdx % palette.length];
              return rows.map((r, i) => (
                <circle
                  key={`${k}-${i}`}
                  cx={getX(i)}
                  cy={getY(Number(r[k] ?? 0))}
                  r={hoverIdx === i ? 6 : 4.5}
                  fill={color}
                  opacity={0.85}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                />
              ));
            })}

          {rows.map((r, idx) => (
            <text
              key={idx}
              x={getX(idx)}
              y={height - 8}
              textAnchor="middle"
              className="fill-muted-foreground text-[9px]"
            >
              {String(r[xKey] ?? '')}
            </text>
          ))}
        </svg>

        {hoverIdx !== null && rows[hoverIdx] && (
          <div className="pointer-events-none absolute top-1 right-2 rounded-lg border border-border bg-popover/95 px-2.5 py-1.5 text-[11px] shadow-md">
            <div className="font-semibold">{String(rows[hoverIdx][xKey] ?? '')}</div>
            {yKeys.map((k, i) => (
              <div key={k} className="flex items-center gap-1.5">
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: palette[i % palette.length] }}
                />
                <span className="text-muted-foreground">{k}:</span>
                <span className="font-mono font-medium">
                  {Number(rows[hoverIdx][k] ?? 0).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
        {yKeys.map((k, idx) => (
          <span key={k} className="flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: palette[idx % palette.length] }}
            />
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DashboardStudio({
  artifactId,
  data,
  canEdit,
  jumpAnchor,
  onChange,
  onSelectionAnchorChange,
  onOpenComments,
}: DashboardStudioProps) {
  const [filterValues, setFilterValues] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const f of data.filters) out[f.column] = f.selected || 'All';
    return out;
  });
  const [search, setSearch] = useState('');
  const [selectedWidgetId, setSelectedWidgetId] = useState<string | null>(null);
  const [sortState, setSortState] = useState<{
    widgetId: string;
    col: string;
    dir: 'asc' | 'desc';
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    widgetId: string;
  } | null>(null);
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);
  const [newWidgetKind, setNewWidgetKind] = useState<'kpi' | 'chart' | 'table'>('kpi');
  const [newWidgetTitle, setNewWidgetTitle] = useState('');
  const [newWidgetValue, setNewWidgetValue] = useState('$12,400');
  const [newWidgetChartType, setNewWidgetChartType] = useState<'bar' | 'line' | 'area' | 'pie'>('bar');
  const [datasetsOpen, setDatasetsOpen] = useState(false);
  const [editingDatasetJson, setEditingDatasetJson] = useState(() =>
    JSON.stringify(data.datasets, null, 2),
  );

  const selectedWidget = data.widgets.find((w) => w.id === selectedWidgetId) || null;

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    if (jumpAnchor.anchor.widgetId) {
      setSelectedWidgetId(jumpAnchor.anchor.widgetId);
      document
        .getElementById(`dash-widget-${jumpAnchor.anchor.widgetId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [jumpAnchor]);

  const selectWidget = (w: DashboardWidget | null) => {
    setSelectedWidgetId(w?.id || null);
    if (!w) {
      onSelectionAnchorChange?.(null);
      return;
    }
    onSelectionAnchorChange?.({
      widgetId: w.id,
      label: w.title || w.id,
    });
  };

  // Live sources are fetched on open; their rows replace the saved ones in this view only.
  const [liveData, setLiveData] = useState<Record<string, { columns: string[]; rows: DashboardDataset['rows'] } | { error: string }>>({});
  const liveKey = data.datasets.map((d) => (d.live ? `${d.id}=${d.live.url}` : '')).join('|');
  useEffect(() => {
    for (const d of data.datasets) {
      if (!d.live) continue;
      void fetchLiveDataset(artifactId, d.id)
        .then((r) => setLiveData((prev) => ({ ...prev, [d.id]: r })))
        .catch((err: Error) => setLiveData((prev) => ({ ...prev, [d.id]: { error: err.message } })));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artifactId, liveKey]);

  const getFilteredRows = (datasetId: string) => {
    const saved = data.datasets.find((d) => d.id === datasetId);
    const live = liveData[datasetId];
    const ds = saved && live && 'rows' in live ? { ...saved, columns: live.columns, rows: live.rows } : saved;
    if (!ds) return { dataset: null, rows: [] as DashboardDataset['rows'] };
    const q = search.trim().toLowerCase();
    const filtered = ds.rows.filter((row) => {
      for (const [col, selected] of Object.entries(filterValues)) {
        if (selected && selected !== 'All' && col in row && String(row[col]) !== selected) {
          return false;
        }
      }
      if (q) {
        return Object.values(row).some((v) => String(v ?? '').toLowerCase().includes(q));
      }
      return true;
    });
    return { dataset: ds, rows: filtered };
  };

  const handleDuplicateWidget = (widget: DashboardWidget) => {
    if (!canEdit) return;
    const copy: DashboardWidget = {
      ...widget,
      id: `${widget.kind}-${Date.now().toString(36)}`,
      title: widget.title ? `${widget.title} (Copy)` : 'Widget Copy',
    };
    onChange(
      { ...data, widgets: [...data.widgets, copy] },
      { checkpoint: true, message: `Duplicated widget "${widget.title || widget.id}"` },
    );
  };

  const handleDeleteWidget = (id: string) => {
    if (!canEdit) return;
    onChange(
      { ...data, widgets: data.widgets.filter((w) => w.id !== id) },
      { checkpoint: true, message: 'Removed dashboard widget' },
    );
    if (selectedWidgetId === id) selectWidget(null);
  };

  const handleAddWidget = () => {
    const id = `${newWidgetKind}-${Date.now().toString(36)}`;
    const firstDs = data.datasets[0];
    let widget: DashboardWidget;
    if (newWidgetKind === 'kpi') {
      widget = {
        id,
        kind: 'kpi',
        title: newWidgetTitle.trim() || 'New KPI',
        value: newWidgetValue || '0',
        delta: '+0.0%',
        trend: 'up',
        span: 1,
      };
    } else if (newWidgetKind === 'chart' && firstDs) {
      const xKey = firstDs.columns[0] || Object.keys(firstDs.rows[0] || {})[0] || 'label';
      const yKey =
        firstDs.columns.find((c) => typeof firstDs.rows[0]?.[c] === 'number') ||
        firstDs.columns[1] ||
        xKey;
      widget = {
        id,
        kind: 'chart',
        title: newWidgetTitle.trim() || 'New Chart',
        chartType: newWidgetChartType,
        datasetId: firstDs.id,
        xKey,
        yKeys: [yKey],
        span: 2,
      };
    } else {
      widget = {
        id,
        kind: 'table',
        title: newWidgetTitle.trim() || 'Data Table',
        datasetId: firstDs?.id || 'default',
        span: 4,
      };
    }
    onChange(
      { ...data, widgets: [...data.widgets, widget] },
      { checkpoint: true, message: `Added ${widget.kind} widget` },
    );
    setAddWidgetOpen(false);
    setNewWidgetTitle('');
  };

  const buildMenuItems = (w: DashboardWidget): ContextMenuEntry[] => [
    {
      label: `Comment on ${w.title || w.id}`,
      icon: <MessageSquareIcon className="size-3.5 text-primary" />,
      onSelect: () => {
        selectWidget(w);
        onOpenComments?.();
      },
    },
    {
      label: 'Copy Widget Title',
      icon: <CopyIcon className="size-3.5 text-muted-foreground" />,
      onSelect: () => void navigator.clipboard.writeText(w.title || w.id),
    },
    ...(canEdit
      ? [
          { type: 'separator' } as const,
          {
            label: 'Duplicate Widget',
            icon: <CopyIcon className="size-3.5 text-muted-foreground" />,
            onSelect: () => handleDuplicateWidget(w),
          },
          {
            label: 'Delete Widget',
            icon: <Trash2Icon className="size-3.5" />,
            danger: true,
            onSelect: () => handleDeleteWidget(w.id),
          },
        ]
      : []),
  ];

  const spanClass = (span?: number) => {
    switch (span) {
      case 4:
        return 'lg:col-span-4';
      case 3:
        return 'lg:col-span-3';
      case 2:
        return 'lg:col-span-2';
      default:
        return 'lg:col-span-1';
    }
  };

  return (
    <div className="relative flex h-full flex-col bg-background text-foreground">
      <ScrollArea className="min-h-0 flex-1">
      {/* Toolbar & Filters: first in the scroll (chrome-flow), so it never covers the top rows. */}
      <div data-chrome className="afa-toolbar chrome-flow sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-background px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter rows..."
              className="h-8 w-44 pl-8 text-xs"
            />
          </div>

          {data.filters.map((f) => (
            <Select
              key={f.id}
              value={filterValues[f.column] || 'All'}
              onValueChange={(v) => {
                if (!v) return;
                setFilterValues((prev) => ({ ...prev, [f.column]: v }));
              }}
            >
              <SelectTrigger size="sm" className="min-w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {f.options.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {f.label}: {opt}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ))}

          {selectedWidget && (
            <SelectionActionBar className="afa-dashboard-selection-actions">
              <Badge variant="secondary" className="max-w-44 justify-start">
                <span className="truncate">{selectedWidget.title || selectedWidget.id}</span>
              </Badge>
              <SelectionActionButton
                icon={<MessageSquareIcon className="size-3 text-primary" />}
                label="Comment"
                onClick={() => onOpenComments?.()}
              />
              {canEdit && (
                <SelectionActionButton
                  icon={<Trash2Icon className="size-3" />}
                  label="Delete"
                  danger
                  onClick={() => handleDeleteWidget(selectedWidget.id)}
                />
              )}
            </SelectionActionBar>
          )}
        </div>

        <div className="flex items-center gap-2">
          {canEdit && (
            <>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingDatasetJson(JSON.stringify(data.datasets, null, 2));
                  setDatasetsOpen(true);
                }}
              >
                <DatabaseIcon data-icon="inline-start" />
                Datasets
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setAddWidgetOpen(true)}
              >
                <PlusIcon data-icon="inline-start" />
                Add Widget
              </Button>
              <Button
                type="button"
                variant="cta"
                size="sm"
                onClick={() => onChange(data, { checkpoint: true, message: 'Saved dashboard' })}
              >
                <SaveIcon data-icon="inline-start" />
                Save Version
              </Button>
            </>
          )}
        </div>
      </div>

        <div className="mx-auto flex max-w-7xl flex-col gap-5 p-5">
          {data.subtitle && (
            <p className="text-xs text-muted-foreground">{data.subtitle}</p>
          )}
          {Object.entries(liveData).map(([id, r]) =>
            'error' in r ? (
              <p key={id} role="status" className="text-xs text-destructive">
                Live data for {data.datasets.find((d) => d.id === id)?.name ?? id} could not load: {r.error}. Showing saved rows.
              </p>
            ) : null,
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {data.widgets.map((widget) => {
              const selected = selectedWidgetId === widget.id;
              return (
                <Card
                  key={widget.id}
                  id={`dash-widget-${widget.id}`}
                  onClick={() => selectWidget(widget)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectWidget(widget);
                    setContextMenu({ x: e.clientX, y: e.clientY, widgetId: widget.id });
                  }}
                  className={cn(
                    'relative cursor-pointer transition',
                    spanClass(widget.span),
                    selected && 'ring-2 ring-primary',
                  )}
                >
                  {widget.source && (
                    <Tooltip>
                      <TooltipTrigger
                        render={
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Data source: ${widget.source}`}
                            className="absolute right-1.5 bottom-1.5 text-muted-foreground"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <InfoIcon />
                          </Button>
                        }
                      />
                      <TooltipContent className="max-w-xs whitespace-pre-wrap">
                        Source: {widget.source}
                      </TooltipContent>
                    </Tooltip>
                  )}
                  {widget.kind === 'kpi' && (
                    <>
                      <CardHeader className="pb-1">
                        <CardDescription>{widget.title}</CardDescription>
                        <CardTitle className="font-display text-[34px] leading-none font-black text-foreground tabular-nums">
                          {widget.value}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="flex items-center gap-2 text-xs">
                        {widget.delta && (
                          <Badge
                            variant={widget.trend === 'down' ? 'destructive' : 'secondary'}
                            className="gap-1 text-[11px]"
                          >
                            {widget.trend === 'up' ? (
                              <TrendingUpIcon className="size-3 text-foreground" />
                            ) : widget.trend === 'down' ? (
                              <TrendingDownIcon className="size-3" />
                            ) : (
                              <MinusIcon className="size-3" />
                            )}
                            {widget.delta}
                          </Badge>
                        )}
                        {widget.subtitle && (
                          <span className="text-muted-foreground">{widget.subtitle}</span>
                        )}
                      </CardContent>
                    </>
                  )}

                  {widget.kind === 'chart' && (
                    <>
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle className="flex items-center gap-2 text-sm">
                            <BarChart3Icon className="size-4 text-primary" />
                            {widget.title}
                          </CardTitle>
                          <Badge variant="outline" className="uppercase text-[10px]">
                            {widget.chartType}
                          </Badge>
                        </div>
                        {widget.subtitle && <CardDescription>{widget.subtitle}</CardDescription>}
                      </CardHeader>
                      <CardContent>
                        <SvgChart
                          chartType={widget.chartType}
                          rows={getFilteredRows(widget.datasetId).rows}
                          xKey={widget.xKey}
                          yKeys={widget.yKeys}
                          colors={widget.colors}
                        />
                      </CardContent>
                    </>
                  )}

                  {widget.kind === 'table' && (() => {
                    const { dataset, rows } = getFilteredRows(widget.datasetId);
                    const cols =
                      widget.columns ||
                      dataset?.columns ||
                      Object.keys(rows[0] || {});
                    const activeSort = sortState?.widgetId === widget.id ? sortState : null;
                    const sortedRows = [...rows].sort((a, b) => {
                      if (!activeSort) return 0;
                      const av = a[activeSort.col];
                      const bv = b[activeSort.col];
                      const mul = activeSort.dir === 'asc' ? 1 : -1;
                      if (typeof av === 'number' && typeof bv === 'number') {
                        return (av - bv) * mul;
                      }
                      return String(av ?? '').localeCompare(String(bv ?? '')) * mul;
                    });
                    return (
                      <>
                        <CardHeader>
                          <CardTitle className="text-sm">{widget.title}</CardTitle>
                          {widget.subtitle && <CardDescription>{widget.subtitle}</CardDescription>}
                        </CardHeader>
                        <CardContent>
                          <Table>
                            <TableHeader>
                              <TableRow>
                                {cols.map((col) => {
                                  const isSorted = activeSort?.col === col;
                                  return (
                                    <TableHead key={col}>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="xs"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSortState((prev) =>
                                            prev?.widgetId === widget.id && prev.col === col
                                              ? {
                                                  widgetId: widget.id,
                                                  col,
                                                  dir: prev.dir === 'asc' ? 'desc' : 'asc',
                                                }
                                              : { widgetId: widget.id, col, dir: 'desc' },
                                          );
                                        }}
                                        className="-ml-2 h-7 font-semibold"
                                      >
                                        {col}
                                        {isSorted ? (
                                          activeSort.dir === 'asc' ? (
                                            <ArrowUpIcon data-icon="inline-end" />
                                          ) : (
                                            <ArrowDownIcon data-icon="inline-end" />
                                          )
                                        ) : (
                                          <ArrowUpDownIcon
                                            data-icon="inline-end"
                                            className="opacity-40"
                                          />
                                        )}
                                      </Button>
                                    </TableHead>
                                  );
                                })}
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {sortedRows.map((row, idx) => (
                                <TableRow key={idx}>
                                  {cols.map((col) => (
                                    <TableCell key={col} className="font-mono text-xs">
                                      {String(row[col] ?? '')}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </CardContent>
                      </>
                    );
                  })()}

                  {widget.kind === 'markdown' && (
                    <>
                      {widget.title && (
                        <CardHeader>
                          <CardTitle className="text-sm">{widget.title}</CardTitle>
                        </CardHeader>
                      )}
                      <CardContent className="prose prose-sm max-w-none dark:prose-invert">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {widget.content}
                        </ReactMarkdown>
                      </CardContent>
                    </>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </ScrollArea>

      {/* Add Widget Dialog */}
      <Dialog open={addWidgetOpen} onOpenChange={setAddWidgetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Dashboard Widget</DialogTitle>
            <DialogDescription>
              Bind a KPI, chart, or sortable table to your dashboard dataset.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Widget Type</FieldLabel>
              <Select
                value={newWidgetKind}
                onValueChange={(v) => setNewWidgetKind(v as typeof newWidgetKind)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="kpi">KPI Card</SelectItem>
                    <SelectItem value="chart">SVG Chart</SelectItem>
                    <SelectItem value="table">Data Table</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input
                value={newWidgetTitle}
                onChange={(e) => setNewWidgetTitle(e.target.value)}
                placeholder="Widget title"
              />
            </Field>
            {newWidgetKind === 'kpi' && (
              <Field>
                <FieldLabel>Value</FieldLabel>
                <Input
                  value={newWidgetValue}
                  onChange={(e) => setNewWidgetValue(e.target.value)}
                />
              </Field>
            )}
            {newWidgetKind === 'chart' && (
              <Field>
                <FieldLabel>Chart Style</FieldLabel>
                <Select
                  value={newWidgetChartType}
                  onValueChange={(v) => setNewWidgetChartType(v as typeof newWidgetChartType)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="bar">Bar</SelectItem>
                      <SelectItem value="line">Line</SelectItem>
                      <SelectItem value="area">Area</SelectItem>
                      <SelectItem value="pie">Donut / Pie</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddWidgetOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddWidget}>Add Widget</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Datasets JSON Dialog */}
      <Dialog open={datasetsOpen} onOpenChange={setDatasetsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Dashboard Datasets (JSON)</DialogTitle>
            <DialogDescription>
              Edit structured datasets consumed by charts and tables.
            </DialogDescription>
          </DialogHeader>
          <CodeEditor lang="json" ariaLabel="Datasets JSON" value={editingDatasetJson} onChange={setEditingDatasetJson} className="h-[50dvh]" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDatasetsOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                try {
                  const parsed = JSON.parse(editingDatasetJson) as DashboardDataset[];
                  onChange(
                    { ...data, datasets: parsed },
                    { checkpoint: true, message: 'Updated dashboard datasets' },
                  );
                  setDatasetsOpen(false);
                } catch {
                  // Ignore invalid JSON
                }
              }}
            >
              Apply Datasets
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {contextMenu && (() => {
        const w = data.widgets.find((x) => x.id === contextMenu.widgetId);
        if (!w) return null;
        return (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            items={buildMenuItems(w)}
            onClose={() => setContextMenu(null)}
          />
        );
      })()}
    </div>
  );
}

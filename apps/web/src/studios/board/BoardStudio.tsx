import { useEffect, useMemo, useState } from 'react';
import { BoardCardSchema } from '@afa/shared';
import { freshCopies, readClip, writeClip } from '../../lib/clipboard.js';
import { useSelectionCommands } from '../../lib/selectionKeys.js';
import type {
  BoardCard,
  BoardColumn,
  BoardData,
  CommentAnchor,
  PeerPresence,
} from '@afa/shared';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckSquareIcon,
  CopyIcon,
  ExternalLinkIcon,
  FlagIcon,
  GanttChartIcon,
  KanbanIcon,
  MessageSquareIcon,
  PencilIcon,
  PlusIcon,
  SaveIcon,
  SearchIcon,
  TableIcon,
  Trash2Icon,
  XIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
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
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';

interface BoardStudioProps {
  data: BoardData;
  canEdit: boolean;
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: BoardData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

type ColumnKind = 'backlog' | 'in_progress' | 'review' | 'done' | 'custom';

interface ColumnTheme {
  kind: ColumnKind;
  accentHex: string;
  barBgClass: string;
  barEdgeClass: string;
}

const COLUMN_THEMES: Record<ColumnKind, ColumnTheme> = {
  backlog: {
    kind: 'backlog',
    accentHex: 'var(--muted-foreground)',
    barBgClass: 'bg-muted/80 dark:bg-secondary text-foreground',
    barEdgeClass: 'bg-muted-foreground',
  },
  in_progress: {
    kind: 'in_progress',
    accentHex: 'var(--dot-on)',
    barBgClass: 'bg-accent text-foreground',
    barEdgeClass: 'bg-dot-on',
  },
  review: {
    kind: 'review',
    accentHex: 'var(--muted-foreground)',
    barBgClass: 'bg-accent text-foreground',
    barEdgeClass: 'bg-foreground/50',
  },
  done: {
    kind: 'done',
    accentHex: 'var(--cta)',
    barBgClass: 'bg-cta/35 text-foreground dark:bg-cta/15 dark:text-cta',
    barEdgeClass: 'bg-cta',
  },
  custom: {
    kind: 'custom',
    accentHex: 'var(--muted-foreground)',
    barBgClass: 'bg-muted text-foreground',
    barEdgeClass: 'bg-muted-foreground',
  },
};

function getColumnTheme(col?: BoardColumn | null): ColumnTheme {
  const key = `${col?.id || ''} ${col?.title || ''}`.toLowerCase();
  if (/done|shipped|complete|closed|launch/.test(key)) return COLUMN_THEMES.done;
  if (/review|qa|verify|audit/.test(key)) return COLUMN_THEMES.review;
  if (/progress|doing|active|wip|build/.test(key)) return COLUMN_THEMES.in_progress;
  if (/backlog|todo|queue|triage|idea/.test(key)) return COLUMN_THEMES.backlog;
  return COLUMN_THEMES.custom;
}

function ColumnStatusGlyph({ col }: { col: BoardColumn }) {
  const { kind } = getColumnTheme(col);
  if (kind === 'done') {
    return (
      <svg className="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6.5" fill="var(--cta)" />
        <path
          d="M5.2 8.1L7.1 10L10.9 6.2"
          stroke="#08090a"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === 'review') {
    return (
      <svg className="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="var(--dot-on)" strokeWidth="1.5" opacity="0.35" />
        <path
          d="M8 2 A6 6 0 1 1 2 8 L8 8 Z"
          fill="var(--dot-on)"
        />
      </svg>
    );
  }
  if (kind === 'in_progress') {
    return (
      <svg className="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6" stroke="var(--dot-on)" strokeWidth="1.5" />
        <path d="M8 2 A6 6 0 0 0 8 14 Z" fill="var(--dot-on)" />
      </svg>
    );
  }
  if (kind === 'backlog') {
    return (
      <svg className="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <circle
          cx="8"
          cy="8"
          r="6"
          stroke="var(--muted-foreground)"
          strokeWidth="1.5"
          strokeDasharray="2.5 2.5"
        />
      </svg>
    );
  }
  return (
    <svg className="size-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="var(--muted-foreground)" strokeWidth="1.5" />
    </svg>
  );
}

const PRIORITY_LABEL: Record<BoardCard['priority'], string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

function PriorityGlyph({
  priority,
  showLabel = false,
}: {
  priority: BoardCard['priority'];
  showLabel?: boolean;
}) {
  const icon =
    priority === 'urgent' ? (
      <span
        className="inline-flex size-3.5 items-center justify-center rounded-[3px] bg-warn-dot/20 text-[9.5px] font-bold leading-none text-warn"
        title="Priority: Urgent"
      >
        !
      </span>
    ) : (
      <svg
        className="size-3.5 shrink-0"
        viewBox="0 0 14 14"
        fill="none"
        aria-label={`Priority: ${PRIORITY_LABEL[priority]}`}
      >
        <rect
          x="1.5"
          y="8.5"
          width="2.5"
          height="4"
          rx="0.6"
          fill={priority === 'high' ? 'var(--warn-dot)' : priority === 'medium' ? 'var(--muted-foreground)' : 'var(--muted-foreground)'}
        />
        <rect
          x="5.75"
          y="5.5"
          width="2.5"
          height="7"
          rx="0.6"
          fill={priority === 'high' ? 'var(--warn-dot)' : priority === 'medium' ? 'var(--muted-foreground)' : 'currentColor'}
          opacity={priority === 'low' ? 0.25 : 1}
        />
        <rect
          x="10"
          y="2"
          width="2.5"
          height="10.5"
          rx="0.6"
          fill={priority === 'high' ? 'var(--warn-dot)' : 'currentColor'}
          opacity={priority === 'high' ? 1 : 0.25}
        />
      </svg>
    );

  if (!showLabel) return icon;
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      {icon}
      <span>{PRIORITY_LABEL[priority]}</span>
    </span>
  );
}

function getIssueKey(card: BoardCard, allCards: BoardCard[]): string {
  const match = /(\d+)$/.exec(card.id);
  if (match) {
    return `AFA-${match[1]!.padStart(2, '0')}`;
  }
  const idx = allCards.findIndex((c) => c.id === card.id);
  return `AFA-${String(Math.max(1, idx + 1)).padStart(2, '0')}`;
}

const DOT_PALETTE = ['var(--dot-on)', 'var(--warn-dot)', 'var(--muted-foreground)'];

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function LabelPill({ label }: { label: string }) {
  const dotColor = DOT_PALETTE[hashString(label) % DOT_PALETTE.length]!;
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-2 py-0.5 text-[10.5px] leading-none text-foreground/85 dark:bg-white/[0.03]">
      <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: dotColor }} />
      <span className="truncate">{label}</span>
    </span>
  );
}

const AVATAR_TONES = [
  'bg-primary text-primary-foreground',
  'bg-cta text-cta-foreground',
  'bg-secondary text-secondary-foreground',
  'bg-foreground/15 text-foreground',
];

function AssigneeAvatar({ name, showName = false }: { name: string; showName?: boolean }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const initials =
    parts.length >= 2
      ? `${parts[0]![0]}${parts[1]![0]}`.toUpperCase()
      : name.trim().slice(0, 2).toUpperCase();
  const tone = AVATAR_TONES[hashString(name) % AVATAR_TONES.length]!;

  return (
    <span className="inline-flex min-w-0 items-center gap-1.5" title={name}>
      <span
        className={cn(
          'inline-flex size-5 shrink-0 items-center justify-center rounded-full font-mono text-[9.5px] font-[510] ring-1 ring-border',
          tone,
        )}
      >
        {initials}
      </span>
      {showName && <span className="truncate text-xs text-muted-foreground">{name}</span>}
    </span>
  );
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatShortDate(iso?: string): string {
  if (!iso) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
  if (m) {
    const mon = MONTHS[Math.max(0, Math.min(11, Number(m[2]) - 1))];
    return `${mon} ${Number(m[3])}`;
  }
  const ts = Date.parse(iso);
  if (Number.isFinite(ts)) {
    const d = new Date(ts);
    return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
  }
  return iso;
}

/** The card dialog's changes on top of the latest card: only fields the person changed replace what others changed meanwhile. */
export function mergeCardEdits(latest: BoardCard, original: BoardCard, edited: BoardCard): BoardCard {
  const next: Record<string, unknown> = { ...latest };
  for (const key of Object.keys(edited) as (keyof BoardCard)[]) {
    if (JSON.stringify(edited[key]) !== JSON.stringify(original[key])) next[key] = edited[key];
  }
  return next as BoardCard;
}

export function BoardStudio({
  data,
  canEdit,
  jumpAnchor,
  onChange,
  onSelectionAnchorChange,
  onOpenComments,
}: BoardStudioProps) {
  const [view, setView] = useState<'kanban' | 'table' | 'timeline'>(data.defaultView || 'kanban');
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [editingCard, setEditingCard] = useState<BoardCard | null>(null);
  const [editingOriginal, setEditingOriginal] = useState<BoardCard | null>(null);
  const [labelsInput, setLabelsInput] = useState('');
  const [dragCardId, setDragCardId] = useState<string | null>(null);
  const [dragOverColId, setDragOverColId] = useState<string | null>(null);
  const [quickAddColId, setQuickAddColId] = useState<string | null>(null);
  const [quickAddTitle, setQuickAddTitle] = useState('');
  const [newCheckItem, setNewCheckItem] = useState('');
  const [addColOpen, setAddColOpen] = useState(false);
  const [newColTitle, setNewColTitle] = useState('');
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    cardId: string;
  } | null>(null);

  const selectedCard = data.cards.find((c) => c.id === selectedCardId) || null;

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    if (jumpAnchor.anchor.cardId) {
      setSelectedCardId(jumpAnchor.anchor.cardId);
      document
        .getElementById(`board-card-${jumpAnchor.anchor.cardId}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [jumpAnchor]);

  const selectCard = (card: BoardCard | null) => {
    setSelectedCardId(card?.id || null);
    onSelectionAnchorChange?.(
      card ? { cardId: card.id, columnId: card.columnId, label: card.title } : null,
    );
  };

  const openEditCard = (card: BoardCard) => {
    setLabelsInput(card.labels.join(', '));
    setNewCheckItem('');
    setEditingOriginal(card);
    setEditingCard(card);
  };

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.cards
      .filter((c) => {
        if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.assignee || '').toLowerCase().includes(q) ||
          c.labels.some((l) => l.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => a.order - b.order);
  }, [data.cards, search, priorityFilter]);

  const doneCountTotal = useMemo(
    () =>
      filteredCards.filter((card) => {
        const col = data.columns.find((c) => c.id === card.columnId);
        return getColumnTheme(col).kind === 'done';
      }).length,
    [filteredCards, data.columns],
  );

  const moveCardToColumn = (cardId: string, columnId: string) => {
    if (!canEdit) return;
    const cards = data.cards.map((c) => (c.id === cardId ? { ...c, columnId } : c));
    onChange(
      { ...data, cards },
      { checkpoint: true, message: `Moved card to ${columnId}` },
    );
  };

  const setCardPriority = (cardId: string, priority: BoardCard['priority']) => {
    if (!canEdit) return;
    const cards = data.cards.map((c) => (c.id === cardId ? { ...c, priority } : c));
    onChange(
      { ...data, cards },
      { checkpoint: true, message: `Set priority to ${priority}` },
    );
  };

  const addCardToColumn = (columnId: string, title = 'New Issue', openModal = false) => {
    if (!canEdit) return;
    const trimmed = title.trim();
    if (!trimmed) return;
    const card: BoardCard = {
      id: `card-${Date.now().toString(36)}`,
      columnId,
      title: trimmed,
      description: '',
      priority: 'medium',
      labels: [],
      checklist: [],
      order: data.cards.filter((c) => c.columnId === columnId).length,
    };
    onChange(
      { ...data, cards: [...data.cards, card] },
      { checkpoint: true, message: `Added "${trimmed}"` },
    );
    selectCard(card);
    if (openModal) openEditCard(card);
  };

  const submitQuickAdd = (columnId: string) => {
    const trimmed = quickAddTitle.trim();
    if (!trimmed) return;
    addCardToColumn(columnId, trimmed, false);
    setQuickAddTitle('');
  };

  const saveCardEdits = (updated: BoardCard) => {
    if (!canEdit) return;
    const parsedLabels = labelsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const edited: BoardCard = { ...updated, labels: parsedLabels };
    const original = editingOriginal ?? updated;
    onChange(
      {
        ...data,
        cards: data.cards.map((c) => (c.id === edited.id ? mergeCardEdits(c, original, edited) : c)),
      },
      { checkpoint: true, message: `Updated "${edited.title}"` },
    );
    setEditingCard(null);
  };

  const deleteCard = (cardId: string) => {
    if (!canEdit) return;
    onChange(
      { ...data, cards: data.cards.filter((c) => c.id !== cardId) },
      { checkpoint: true, message: 'Deleted board card' },
    );
    if (selectedCardId === cardId) selectCard(null);
    if (editingCard?.id === cardId) setEditingCard(null);
  };

  // Selection commands (T-049). Cards are selected one at a time and have no position, so select
  // all, nudge and stacking order do not apply; new cards go to the end of their column.
  const columnOrder = (cards: BoardCard[]) =>
    data.columns.flatMap((col) => cards.filter((c) => c.columnId === col.id).sort((a, b) => a.order - b.order));
  const placeCopies = (items: BoardCard[]) => {
    const cols = new Set(data.columns.map((c) => c.id));
    const fallback = selectedCard?.columnId ?? data.columns[0]?.id;
    const counts = new Map<string, number>();
    return freshCopies(items, data.cards.map((c) => c.id)).flatMap((c) => {
      const columnId = cols.has(c.columnId) ? c.columnId : fallback;
      if (!columnId) return [];
      const order = (counts.get(columnId) ?? data.cards.filter((x) => x.columnId === columnId).length);
      counts.set(columnId, order + 1);
      return [{ ...c, columnId, order }];
    });
  };
  const addCopies = (copies: BoardCard[], message: string) => {
    if (!copies.length) return;
    onChange({ ...data, cards: [...data.cards, ...copies] }, { checkpoint: true, message });
    selectCard(copies[0]!);
  };
  useSelectionCommands({
    enabled: canEdit && !editingCard,
    hasSelection: Boolean(selectedCard),
    clear: () => selectCard(null),
    remove: () => selectedCard && deleteCard(selectedCard.id),
    duplicate: () => selectedCard && addCopies(placeCopies([selectedCard]), `Duplicated "${selectedCard.title}"`),
    step: (dir) => {
      const ordered = columnOrder(filteredCards);
      if (!ordered.length) return;
      const at = ordered.findIndex((c) => c.id === selectedCardId);
      const next = ordered[(at + dir + ordered.length) % ordered.length]!;
      selectCard(next);
      document.getElementById(`board-card-${next.id}`)?.scrollIntoView({ block: 'nearest' });
    },
    copy: (dt) => {
      if (!selectedCard) return false;
      writeClip(dt, 'board-cards', [selectedCard], [selectedCard.title, selectedCard.description].filter(Boolean).join('\n\n'));
      return true;
    },
    paste: (dt) => {
      const items = readClip(dt, 'board-cards', BoardCardSchema);
      if (!items) return false;
      addCopies(placeCopies(items), `Pasted ${items.length} card${items.length === 1 ? '' : 's'}`);
      return true;
    },
  });

  const buildMenuItems = (card: BoardCard): ContextMenuEntry[] => [
    {
      label: `Comment on "${card.title}"`,
      icon: <MessageSquareIcon className="size-3.5 text-primary" />,
      onSelect: () => {
        selectCard(card);
        onOpenComments?.();
      },
    },
    ...(canEdit
      ? [
          {
            label: 'Edit Issue',
            icon: <PencilIcon className="size-3.5 text-muted-foreground" />,
            onSelect: () => openEditCard(card),
          },
          { type: 'separator' } as const,
          ...data.columns
            .filter((col) => col.id !== card.columnId)
            .map((col) => ({
              label: `Move to ${col.title}`,
              icon: <ArrowRightIcon className="size-3.5 text-muted-foreground" />,
              onSelect: () => moveCardToColumn(card.id, col.id),
            })),
          { type: 'separator' } as const,
          ...(['urgent', 'high', 'medium', 'low'] as const)
            .filter((p) => p !== card.priority)
            .map((p) => ({
              label: `Priority: ${PRIORITY_LABEL[p]}`,
              icon: <FlagIcon className="size-3.5 text-muted-foreground" />,
              onSelect: () => setCardPriority(card.id, p),
            })),
          { type: 'separator' } as const,
          {
            label: 'Duplicate',
            icon: <CopyIcon className="size-3.5 text-muted-foreground" />,
            onSelect: () => {
              const dup: BoardCard = {
                ...card,
                id: `card-${Date.now().toString(36)}`,
                title: `${card.title} (Copy)`,
              };
              onChange(
                { ...data, cards: [...data.cards, dup] },
                { checkpoint: true, message: `Duplicated "${card.title}"` },
              );
            },
          },
          {
            label: 'Delete Issue',
            icon: <Trash2Icon className="size-3.5" />,
            danger: true,
            onSelect: () => deleteCard(card.id),
          },
        ]
      : []),
  ];

  const timelineBounds = useMemo(() => {
    const dated = filteredCards.filter((c) => c.startDate || c.dueDate);
    if (dated.length === 0) return null;
    const ms = dated.flatMap((c) => {
      const arr: number[] = [];
      if (c.startDate) arr.push(Date.parse(c.startDate));
      if (c.dueDate) arr.push(Date.parse(c.dueDate));
      return arr.filter(Number.isFinite);
    });
    if (ms.length === 0) return null;
    const min = Math.min(...ms);
    const max = Math.max(...ms, min + 86_400_000);
    const span = max - min || 1;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((pct) => {
      const d = new Date(min + span * pct);
      return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
    });
    return { min, max, span, ticks };
  }, [filteredCards]);

  return (
    <div className="relative flex h-full flex-col bg-background text-foreground">
      {/* Toolbar */}
      <div data-chrome className="afa-toolbar chrome-flow flex min-h-11 flex-wrap items-center justify-between gap-2 border-b border-border bg-background/95 px-4 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            value={[view]}
            onValueChange={(vals) => {
              const v = vals[vals.length - 1] as typeof view | undefined;
              if (v) setView(v);
            }}
          >
            <ToggleGroupItem value="kanban" variant="outline" size="sm">
              <KanbanIcon data-icon="inline-start" />
              Kanban
            </ToggleGroupItem>
            <ToggleGroupItem value="table" variant="outline" size="sm">
              <TableIcon data-icon="inline-start" />
              Table
            </ToggleGroupItem>
            <ToggleGroupItem value="timeline" variant="outline" size="sm">
              <GanttChartIcon data-icon="inline-start" />
              Timeline
            </ToggleGroupItem>
          </ToggleGroup>

          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter issues..."
              className="h-7 w-44 pl-7 text-xs"
            />
          </div>

          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v || 'all')}>
            <SelectTrigger size="sm" className="h-7 w-32 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">All priorities</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>

          <span className="hidden rounded-[4px] border border-border/80 bg-muted/30 px-2 py-0.5 font-mono text-[11px] text-muted-foreground xl:inline-flex">
            {filteredCards.length} issues · {doneCountTotal} done
          </span>

          {selectedCard && (
            <SelectionActionBar className="afa-board-selection-actions">
              <Badge variant="secondary" className="max-w-48 justify-start gap-1.5">
                <span className="font-mono text-[10px] text-muted-foreground">
                  {getIssueKey(selectedCard, data.cards)}
                </span>
                <span className="truncate">{selectedCard.title}</span>
              </Badge>
              {canEdit && (
                <SelectionActionButton
                  icon={<PencilIcon className="size-3 text-muted-foreground" />}
                  label="Edit"
                  onClick={() => openEditCard(selectedCard)}
                />
              )}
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
                  onClick={() => deleteCard(selectedCard.id)}
                />
              )}
            </SelectionActionBar>
          )}
        </div>

        {canEdit && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAddColOpen(true)}
            >
              <PlusIcon data-icon="inline-start" />
              Column
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => addCardToColumn(data.columns[0]?.id || 'backlog', 'New Issue', true)}
            >
              <PlusIcon data-icon="inline-start" />
              Issue
            </Button>
            <Button
              type="button"
              variant="cta"
              size="sm"
              onClick={() => onChange(data, { checkpoint: true, message: 'Saved board' })}
            >
              <SaveIcon data-icon="inline-start" />
              Save Version
            </Button>
          </div>
        )}
      </div>

      {/* Kanban View */}
      {view === 'kanban' && (
        <div className="flex min-h-0 flex-1 gap-3.5 overflow-x-auto bg-background p-4">
          {data.columns.map((col) => {
            const cards = filteredCards.filter((c) => c.columnId === col.id);
            const isOver = dragOverColId === col.id && dragCardId !== null;
            const overLimit = Boolean(col.limit && cards.length > col.limit);

            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  if (!canEdit) return;
                  e.preventDefault();
                  if (dragOverColId !== col.id) setDragOverColId(col.id);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setDragOverColId((cur) => (cur === col.id ? null : cur));
                  }
                }}
                onDrop={() => {
                  if (dragCardId) moveCardToColumn(dragCardId, col.id);
                  setDragCardId(null);
                  setDragOverColId(null);
                }}
                className={cn(
                  'flex w-[312px] shrink-0 flex-col rounded-[12px] border transition-colors',
                  isOver
                    ? 'border-foreground/30 bg-muted/45 dark:border-white/25 dark:bg-secondary'
                    : 'border-border/75 bg-muted/25 dark:bg-card/60',
                )}
              >
                {/* Column Header */}
                <div className="flex items-center justify-between px-3 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <ColumnStatusGlyph col={col} />
                    <span className="truncate text-[13px] font-[510] tracking-[-0.01em] text-foreground">
                      {col.title}
                    </span>
                    <span
                      className={cn(
                        'font-mono text-[11px]',
                        overLimit ? 'text-warn' : 'text-muted-foreground',
                      )}
                    >
                      {cards.length}
                      {col.limit ? `/${col.limit}` : ''}
                    </span>
                  </div>
                  {canEdit && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => {
                        setQuickAddColId(col.id);
                        setQuickAddTitle('');
                      }}
                      aria-label={`Add card to ${col.title}`}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <PlusIcon />
                    </Button>
                  )}
                </div>

                {/* Cards Scroll List */}
                <ScrollArea className="min-h-0 flex-1">
                  <div className="flex flex-col gap-2 px-2 pb-2">
                    {cards.map((card) => {
                      const doneCount = card.checklist.filter((i) => i.done).length;
                      const totalCount = card.checklist.length;
                      const selected = selectedCardId === card.id;
                      const issueKey = getIssueKey(card, data.cards);
                      const checkPct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

                      return (
                        <div
                          key={card.id}
                          id={`board-card-${card.id}`}
                          draggable={canEdit}
                          onDragStart={() => setDragCardId(card.id)}
                          onDragEnd={() => {
                            setDragCardId(null);
                            setDragOverColId(null);
                          }}
                          onClick={() => selectCard(card)}
                          onDoubleClick={() => {
                            if (canEdit) openEditCard(card);
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            selectCard(card);
                            setContextMenu({ x: e.clientX, y: e.clientY, cardId: card.id });
                          }}
                          className={cn(
                            'group relative cursor-pointer rounded-[10px] border bg-card p-3 text-left transition-all dark:bg-card dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]',
                            selected
                              ? 'border-foreground/45 ring-1 ring-foreground/15 dark:border-white/35 dark:bg-secondary'
                              : 'border-border/90 hover:border-foreground/25 dark:hover:border-muted-foreground/40 dark:hover:bg-secondary',
                            dragCardId === card.id && 'opacity-45',
                          )}
                        >
                          {card.priority === 'urgent' && (
                            <span
                              aria-hidden="true"
                              className="absolute top-2.5 bottom-2.5 left-0 w-[2px] rounded-r bg-warn-dot"
                            />
                          )}

                          {/* Row 1: Issue Key + Priority + Assignee */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10.5px] tracking-[-0.01em] text-muted-foreground">
                              {issueKey}
                            </span>
                            <div className="flex items-center gap-2">
                              <PriorityGlyph priority={card.priority} />
                              {card.assignee && <AssigneeAvatar name={card.assignee} />}
                            </div>
                          </div>

                          {/* Row 2: Title + Optional 2-line Description */}
                          <div className="mt-1.5 text-[13px] font-[510] leading-[1.35] tracking-[-0.01em] text-foreground">
                            {card.title}
                          </div>
                          {card.description && (
                            <p className="mt-1 line-clamp-2 text-[11.5px] leading-[1.45] text-muted-foreground">
                              {card.description}
                            </p>
                          )}

                          {/* Row 3: Chromatic Dot Label Pills */}
                          {card.labels.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {card.labels.map((lbl) => (
                                <LabelPill key={lbl} label={lbl} />
                              ))}
                            </div>
                          )}

                          {/* Row 4: Micro-Checklist & Dates Footer */}
                          {(totalCount > 0 || card.dueDate || card.linkedArtifactUrl) && (
                            <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-border/50 pt-2 text-[10.5px] text-muted-foreground">
                              <div className="flex items-center gap-2">
                                {totalCount > 0 && (
                                  <span className="inline-flex items-center gap-1.5">
                                    <CheckSquareIcon
                                      className={cn(
                                        'size-3',
                                        doneCount === totalCount
                                          ? 'text-foreground'
                                          : 'text-muted-foreground',
                                      )}
                                    />
                                    <span className="font-mono text-[10.5px]">
                                      {doneCount}/{totalCount}
                                    </span>
                                    <span className="h-[3px] w-12 overflow-hidden rounded-full bg-border">
                                      <span
                                        className={cn(
                                          'block h-full rounded-full transition-all',
                                          doneCount === totalCount
                                            ? 'bg-dot-on'
                                            : 'bg-muted-foreground',
                                        )}
                                        style={{ width: `${checkPct}%` }}
                                      />
                                    </span>
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center gap-2">
                                {card.dueDate && (
                                  <span className="inline-flex items-center gap-1 font-mono text-[10.5px]">
                                    <CalendarIcon className="size-3" />
                                    {formatShortDate(card.dueDate)}
                                  </span>
                                )}
                                {card.linkedArtifactUrl && (
                                  <a
                                    href={card.linkedArtifactUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-muted-foreground transition-colors hover:text-foreground"
                                    title="Open linked artifact"
                                  >
                                    <ExternalLinkIcon className="size-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {isOver && (
                      <div className="flex h-11 items-center justify-center rounded-[10px] border border-dashed border-foreground/25 bg-foreground/[0.03] font-mono text-[11px] text-muted-foreground">
                        Drop issue here
                      </div>
                    )}
                  </div>
                </ScrollArea>

                {/* Inline Quick-Add Footer */}
                {canEdit && (
                  <div className="border-t border-border/50 p-2">
                    {quickAddColId === col.id ? (
                      <div className="flex flex-col gap-1.5 rounded-[8px] border border-border bg-card p-2 dark:bg-card">
                        <Input
                          autoFocus
                          value={quickAddTitle}
                          onChange={(e) => setQuickAddTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              submitQuickAdd(col.id);
                            } else if (e.key === 'Escape') {
                              setQuickAddColId(null);
                              setQuickAddTitle('');
                            }
                          }}
                          placeholder="Issue title (Enter to add)..."
                          className="h-7 text-xs"
                        />
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() => {
                              setQuickAddColId(null);
                              setQuickAddTitle('');
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="button"
                            variant="paper"
                            size="xs"
                            onClick={() => submitQuickAdd(col.id)}
                          >
                            Add
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setQuickAddColId(col.id);
                          setQuickAddTitle('');
                        }}
                        className="flex w-full items-center gap-1.5 rounded-[6px] px-2 py-1.5 text-[11.5px] text-muted-foreground transition-colors hover:bg-accent/50 hover:text-foreground"
                      >
                        <PlusIcon className="size-3.5" />
                        <span>Add issue</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Grouped List (Table) View */}
      {view === 'table' && (
        <ScrollArea className="min-h-0 flex-1 bg-background">
          <div className="mx-auto flex max-w-6xl flex-col gap-4 p-5">
            {data.columns.map((col) => {
              const colCards = filteredCards.filter((c) => c.columnId === col.id);
              return (
                <div
                  key={col.id}
                  className="overflow-hidden rounded-[12px] border border-border bg-card dark:bg-card"
                >
                  <div className="flex items-center justify-between border-b border-border bg-muted/35 px-3.5 py-2 dark:bg-secondary">
                    <div className="flex items-center gap-2">
                      <ColumnStatusGlyph col={col} />
                      <span className="text-[13px] font-[510] tracking-[-0.01em] text-foreground">
                        {col.title}
                      </span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {colCards.length}
                      </span>
                    </div>
                    {canEdit && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={() => addCardToColumn(col.id, 'New Issue', true)}
                        aria-label={`Add card to ${col.title}`}
                      >
                        <PlusIcon />
                      </Button>
                    )}
                  </div>

                  {colCards.length === 0 ? (
                    <div className="px-3.5 py-4 text-xs text-muted-foreground">
                      No issues in {col.title}.
                    </div>
                  ) : (
                    <div>
                      {colCards.map((card) => {
                        const doneCount = card.checklist.filter((i) => i.done).length;
                        const totalCount = card.checklist.length;
                        const selected = selectedCardId === card.id;
                        return (
                          <div
                            key={card.id}
                            onClick={() => selectCard(card)}
                            onDoubleClick={() => {
                              if (canEdit) openEditCard(card);
                            }}
                            onContextMenu={(e) => {
                              e.preventDefault();
                              selectCard(card);
                              setContextMenu({ x: e.clientX, y: e.clientY, cardId: card.id });
                            }}
                            className={cn(
                              'flex min-h-10 cursor-pointer items-center gap-3 border-b border-border/60 px-3.5 py-2 text-xs transition-colors last:border-b-0 hover:bg-accent/35',
                              selected && 'bg-accent/50',
                            )}
                          >
                            <PriorityGlyph priority={card.priority} />
                            <span className="w-14 shrink-0 font-mono text-[11px] text-muted-foreground">
                              {getIssueKey(card, data.cards)}
                            </span>
                            <span className="min-w-0 flex-1 truncate text-[13px] font-[510] text-foreground">
                              {card.title}
                            </span>

                            <div className="hidden items-center gap-1.5 md:flex">
                              {card.labels.slice(0, 2).map((lbl) => (
                                <LabelPill key={lbl} label={lbl} />
                              ))}
                            </div>

                            {totalCount > 0 && (
                              <span className="hidden items-center gap-1 rounded-[4px] border border-border/70 px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground sm:inline-flex">
                                {doneCount}/{totalCount}
                              </span>
                            )}

                            <div
                              onClick={(e) => e.stopPropagation()}
                              className="w-32 shrink-0"
                            >
                              {canEdit ? (
                                <Select
                                  value={card.columnId}
                                  onValueChange={(v) => {
                                    if (v) moveCardToColumn(card.id, v);
                                  }}
                                >
                                  <SelectTrigger size="sm" className="h-7 w-full text-xs">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      {data.columns.map((c) => (
                                        <SelectItem key={c.id} value={c.id}>
                                          {c.title}
                                        </SelectItem>
                                      ))}
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              ) : (
                                <Badge variant="outline">{col.title}</Badge>
                              )}
                            </div>

                            <div className="hidden w-28 shrink-0 lg:block">
                              {card.assignee ? (
                                <AssigneeAvatar name={card.assignee} showName />
                              ) : (
                                <span className="text-xs text-muted-foreground">—</span>
                              )}
                            </div>

                            <span className="w-28 shrink-0 text-right font-mono text-[11px] text-muted-foreground">
                              {card.startDate || card.dueDate
                                ? `${formatShortDate(card.startDate) || '?'} → ${formatShortDate(card.dueDate) || '?'}`
                                : '—'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      )}

      {/* Roadmap Timeline View */}
      {view === 'timeline' && (
        <ScrollArea className="min-h-0 flex-1 bg-background">
          <div className="mx-auto max-w-6xl p-5">
            <div className="overflow-hidden rounded-[12px] border border-border bg-card dark:bg-card">
              <div className="flex items-center justify-between border-b border-border bg-muted/35 px-4 py-2.5 dark:bg-secondary">
                <div className="flex items-center gap-2">
                  <GanttChartIcon className="size-3.5 text-muted-foreground" />
                  <span className="text-[13px] font-[510] tracking-[-0.01em] text-foreground">
                    Roadmap Timeline
                  </span>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">
                  {filteredCards.length} scheduled
                </span>
              </div>

              {!timelineBounds ? (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  Add start or due dates to cards to visualize the roadmap timeline.
                </div>
              ) : (
                <div>
                  {/* Date Axis Header */}
                  <div className="grid grid-cols-12 items-center border-b border-border/80 bg-muted/20 px-4 py-2 text-[10.5px] text-muted-foreground dark:bg-secondary/60">
                    <div className="col-span-4 font-mono uppercase tracking-wider">Issue</div>
                    <div className="col-span-8 flex items-center justify-between font-mono">
                      {timelineBounds.ticks.map((tick, idx) => (
                        <span key={idx}>{tick}</span>
                      ))}
                    </div>
                  </div>

                  {/* Timeline Rows */}
                  <div className="divide-y divide-border/60">
                    {filteredCards.map((card) => {
                      const sMs = card.startDate ? Date.parse(card.startDate) : timelineBounds.min;
                      const eMs = card.dueDate ? Date.parse(card.dueDate) : sMs + 86_400_000;
                      const leftPct = Math.max(
                        0,
                        Math.min(88, ((sMs - timelineBounds.min) / timelineBounds.span) * 100),
                      );
                      const widthPct = Math.max(
                        12,
                        Math.min(100 - leftPct, ((eMs - sMs) / timelineBounds.span) * 100),
                      );
                      const col = data.columns.find((c) => c.id === card.columnId);
                      const theme = getColumnTheme(col);
                      const selected = selectedCardId === card.id;

                      return (
                        <div
                          key={card.id}
                          onClick={() => selectCard(card)}
                          onDoubleClick={() => {
                            if (canEdit) openEditCard(card);
                          }}
                          className={cn(
                            'grid cursor-pointer grid-cols-12 items-center gap-3 px-4 py-2.5 transition-colors hover:bg-accent/30',
                            selected && 'bg-accent/45',
                          )}
                        >
                          <div className="col-span-4 flex min-w-0 items-center gap-2.5">
                            {col && <ColumnStatusGlyph col={col} />}
                            <div className="min-w-0 flex-1">
                              <div className="truncate text-[12.5px] font-[510] text-foreground">
                                {card.title}
                              </div>
                              <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-muted-foreground">
                                <span className="font-mono">{getIssueKey(card, data.cards)}</span>
                                {card.assignee && <span>· {card.assignee}</span>}
                              </div>
                            </div>
                            <PriorityGlyph priority={card.priority} />
                          </div>

                          <div className="relative col-span-8 h-7 rounded-[6px] border border-border/50 bg-muted/25 dark:bg-background">
                            {/* Subtle Quarter Gridlines */}
                            <span className="pointer-events-none absolute top-0 bottom-0 left-1/4 border-l border-border/35" />
                            <span className="pointer-events-none absolute top-0 bottom-0 left-1/2 border-l border-border/35" />
                            <span className="pointer-events-none absolute top-0 bottom-0 left-3/4 border-l border-border/35" />

                            <div
                              className={cn(
                                'absolute top-1 bottom-1 flex items-center overflow-hidden rounded-[5px] border border-border/70 px-2 text-[10.5px] font-[510]',
                                theme.barBgClass,
                              )}
                              style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                            >
                              <span
                                className={cn(
                                  'mr-2 h-3.5 w-[2.5px] shrink-0 rounded-full',
                                  theme.barEdgeClass,
                                )}
                              />
                              <span className="truncate font-mono">
                                {formatShortDate(card.startDate) || '—'} →{' '}
                                {formatShortDate(card.dueDate) || '—'}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>
      )}

      {/* Edit Issue Dialog */}
      <Dialog open={Boolean(editingCard)} onOpenChange={(open) => !open && setEditingCard(null)}>
        <DialogContent className="max-w-lg sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {editingCard && (
                <Badge variant="outline" className="font-mono text-[10.5px]">
                  {getIssueKey(editingCard, data.cards)}
                </Badge>
              )}
              <span>Edit Issue</span>
            </DialogTitle>
          </DialogHeader>
          {editingCard && (
            <div className="flex flex-col gap-3">
              <Field>
                <FieldLabel>Title</FieldLabel>
                <Input
                  value={editingCard.title}
                  onChange={(e) => setEditingCard({ ...editingCard, title: e.target.value })}
                />
              </Field>
              <Field>
                <FieldLabel>Description</FieldLabel>
                <Textarea
                  rows={3}
                  value={editingCard.description || ''}
                  onChange={(e) => setEditingCard({ ...editingCard, description: e.target.value })}
                />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Column</FieldLabel>
                  <Select
                    value={editingCard.columnId}
                    onValueChange={(v) => v && setEditingCard({ ...editingCard, columnId: v })}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {data.columns.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.title}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Priority</FieldLabel>
                  <Select
                    value={editingCard.priority}
                    onValueChange={(v) =>
                      v && setEditingCard({ ...editingCard, priority: v as BoardCard['priority'] })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
                <Field>
                  <FieldLabel>Assignee</FieldLabel>
                  <Input
                    value={editingCard.assignee || ''}
                    onChange={(e) => setEditingCard({ ...editingCard, assignee: e.target.value })}
                    placeholder="e.g. Uri"
                  />
                </Field>
                <Field>
                  <FieldLabel>Labels (comma-separated)</FieldLabel>
                  <Input
                    value={labelsInput}
                    onChange={(e) => setLabelsInput(e.target.value)}
                    placeholder="infra, ui-sdk, q4"
                  />
                </Field>
                <Field>
                  <FieldLabel>Start date</FieldLabel>
                  <Input
                    type="date"
                    value={editingCard.startDate || ''}
                    onChange={(e) => setEditingCard({ ...editingCard, startDate: e.target.value })}
                  />
                </Field>
                <Field>
                  <FieldLabel>Due date</FieldLabel>
                  <Input
                    type="date"
                    value={editingCard.dueDate || ''}
                    onChange={(e) => setEditingCard({ ...editingCard, dueDate: e.target.value })}
                  />
                </Field>
              </div>
              <Field>
                <FieldLabel>Linked Artifact URL</FieldLabel>
                <Input
                  value={editingCard.linkedArtifactUrl || ''}
                  onChange={(e) =>
                    setEditingCard({
                      ...editingCard,
                      linkedArtifactUrl: e.target.value || undefined,
                    })
                  }
                  placeholder="https://pokki.me/p/..."
                  className="font-mono text-xs"
                />
              </Field>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-[510]">Checklist</span>
                {editingCard.checklist.map((item) => (
                  <div key={item.id} className="flex items-center gap-2 text-xs">
                    <Checkbox
                      checked={item.done}
                      onCheckedChange={(checked) =>
                        setEditingCard({
                          ...editingCard,
                          checklist: editingCard.checklist.map((c) =>
                            c.id === item.id ? { ...c, done: Boolean(checked) } : c,
                          ),
                        })
                      }
                    />
                    <span
                      className={cn(
                        'flex-1',
                        item.done && 'text-muted-foreground line-through',
                      )}
                    >
                      {item.text}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() =>
                        setEditingCard({
                          ...editingCard,
                          checklist: editingCard.checklist.filter((c) => c.id !== item.id),
                        })
                      }
                      aria-label={`Remove checklist item ${item.text}`}
                    >
                      <XIcon className="size-3 text-muted-foreground" />
                    </Button>
                  </div>
                ))}
                <div className="flex gap-1.5 pt-1">
                  <Input
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && newCheckItem.trim()) {
                        e.preventDefault();
                        setEditingCard({
                          ...editingCard,
                          checklist: [
                            ...editingCard.checklist,
                            {
                              id: `chk-${Date.now().toString(36)}`,
                              text: newCheckItem.trim(),
                              done: false,
                            },
                          ],
                        });
                        setNewCheckItem('');
                      }
                    }}
                    placeholder="Add checklist step..."
                    className="h-7 text-xs"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      if (!newCheckItem.trim()) return;
                      setEditingCard({
                        ...editingCard,
                        checklist: [
                          ...editingCard.checklist,
                          {
                            id: `chk-${Date.now().toString(36)}`,
                            text: newCheckItem.trim(),
                            done: false,
                          },
                        ],
                      });
                      setNewCheckItem('');
                    }}
                  >
                    Add
                  </Button>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingCard(null)}>
              Cancel
            </Button>
            {editingCard && (
              <Button variant="cta" onClick={() => saveCardEdits(editingCard)}>
                Save Issue
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Column Dialog */}
      <Dialog open={addColOpen} onOpenChange={setAddColOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Board Column</DialogTitle>
          </DialogHeader>
          <Field>
            <FieldLabel>Column Title</FieldLabel>
            <Input
              value={newColTitle}
              onChange={(e) => setNewColTitle(e.target.value)}
              placeholder="e.g. QA Verified"
            />
          </Field>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddColOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="cta"
              onClick={() => {
                const title = newColTitle.trim();
                if (!title) return;
                const col: BoardColumn = {
                  id: title.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
                  title,
                };
                onChange(
                  { ...data, columns: [...data.columns, col] },
                  { checkpoint: true, message: `Added column "${title}"` },
                );
                setNewColTitle('');
                setAddColOpen(false);
              }}
            >
              Add Column
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {contextMenu && (() => {
        const card = data.cards.find((c) => c.id === contextMenu.cardId);
        if (!card) return null;
        return (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            items={buildMenuItems(card)}
            onClose={() => setContextMenu(null)}
          />
        );
      })()}
    </div>
  );
}

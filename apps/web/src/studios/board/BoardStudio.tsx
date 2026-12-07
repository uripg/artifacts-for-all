import { useEffect, useMemo, useState } from 'react';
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
  GanttChartIcon,
  KanbanIcon,
  MessageSquareIcon,
  PlusIcon,
  SaveIcon,
  SearchIcon,
  TableIcon,
  Trash2Icon,
  UserIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Progress } from '@/components/ui/progress';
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

const PRIORITY_BADGE_VARIANT: Record<
  BoardCard['priority'],
  'destructive' | 'default' | 'secondary' | 'outline'
> = {
  urgent: 'destructive',
  high: 'default',
  medium: 'secondary',
  low: 'outline',
};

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
  const [dragCardId, setDragCardId] = useState<string | null>(null);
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

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.cards
      .filter((c) => {
        if (priorityFilter !== 'all' && c.priority !== priorityFilter) return false;
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          (c.description || '').toLowerCase().includes(q) ||
          (c.assignee || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.order - b.order);
  }, [data.cards, search, priorityFilter]);

  const moveCardToColumn = (cardId: string, columnId: string) => {
    if (!canEdit) return;
    const cards = data.cards.map((c) => (c.id === cardId ? { ...c, columnId } : c));
    onChange(
      { ...data, cards },
      { checkpoint: true, message: `Moved card to ${columnId}` },
    );
  };

  const addCardToColumn = (columnId: string) => {
    if (!canEdit) return;
    const card: BoardCard = {
      id: `card-${Date.now().toString(36)}`,
      columnId,
      title: 'New Task',
      description: '',
      priority: 'medium',
      labels: [],
      checklist: [],
      order: data.cards.filter((c) => c.columnId === columnId).length,
    };
    onChange(
      { ...data, cards: [...data.cards, card] },
      { checkpoint: true, message: 'Added board card' },
    );
    selectCard(card);
    setEditingCard(card);
  };

  const saveCardEdits = (updated: BoardCard) => {
    if (!canEdit) return;
    onChange(
      {
        ...data,
        cards: data.cards.map((c) => (c.id === updated.id ? updated : c)),
      },
      { checkpoint: true, message: `Updated "${updated.title}"` },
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
            label: 'Edit Details',
            icon: <CheckSquareIcon className="size-3.5 text-muted-foreground" />,
            onSelect: () => setEditingCard(card),
          },
          ...data.columns
            .filter((col) => col.id !== card.columnId)
            .map((col) => ({
              label: `Move to ${col.title}`,
              icon: <ArrowRightIcon className="size-3.5 text-muted-foreground" />,
              onSelect: () => moveCardToColumn(card.id, col.id),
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
            label: 'Delete Card',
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
    return { min, max, span: max - min || 1 };
  }, [filteredCards]);

  return (
    <div className="flex h-full flex-col bg-background text-foreground">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2">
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
              placeholder="Search cards..."
              className="h-8 w-40 pl-8 text-xs"
            />
          </div>

          <Select value={priorityFilter} onValueChange={(v) => setPriorityFilter(v || 'all')}>
            <SelectTrigger size="sm" className="w-32">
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

          {selectedCard && (
            <SelectionActionBar className="afa-board-selection-actions">
              <Badge variant="secondary" className="max-w-44 justify-start">
                <span className="truncate">{selectedCard.title}</span>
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
              onClick={() => addCardToColumn(data.columns[0]?.id || 'backlog')}
            >
              <PlusIcon data-icon="inline-start" />
              Card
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

      {/* Main Content */}
      {view === 'kanban' && (
        <div className="flex min-h-0 flex-1 gap-4 overflow-x-auto p-4">
          {data.columns.map((col) => {
            const cards = filteredCards.filter((c) => c.columnId === col.id);
            return (
              <div
                key={col.id}
                onDragOver={(e) => {
                  if (canEdit) e.preventDefault();
                }}
                onDrop={() => {
                  if (dragCardId) moveCardToColumn(dragCardId, col.id);
                  setDragCardId(null);
                }}
                className="flex w-76 shrink-0 flex-col rounded-[12px] border border-border bg-card/60 p-2.5"
              >
                <div className="mb-2 flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold">{col.title}</span>
                    <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                      {cards.length}
                      {col.limit ? `/${col.limit}` : ''}
                    </Badge>
                  </div>
                  {canEdit && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => addCardToColumn(col.id)}
                      aria-label={`Add card to ${col.title}`}
                    >
                      <PlusIcon />
                    </Button>
                  )}
                </div>

                <ScrollArea className="min-h-0 flex-1">
                  <div className="flex flex-col gap-2 pr-1">
                    {cards.map((card) => {
                      const doneCount = card.checklist.filter((i) => i.done).length;
                      const totalCount = card.checklist.length;
                      const selected = selectedCardId === card.id;
                      return (
                        <Card
                          key={card.id}
                          id={`board-card-${card.id}`}
                          size="sm"
                          draggable={canEdit}
                          onDragStart={() => setDragCardId(card.id)}
                          onClick={() => selectCard(card)}
                          onDoubleClick={() => {
                            if (canEdit) setEditingCard(card);
                          }}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            selectCard(card);
                            setContextMenu({ x: e.clientX, y: e.clientY, cardId: card.id });
                          }}
                          className={cn(
                            'cursor-pointer transition hover:ring-1 hover:ring-primary/50',
                            selected && 'ring-2 ring-primary',
                          )}
                        >
                          <CardContent className="flex flex-col gap-2 py-2.5 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <span className="font-medium leading-snug">{card.title}</span>
                              <Badge
                                variant={PRIORITY_BADGE_VARIANT[card.priority]}
                                className="h-4 shrink-0 px-1.5 text-[9px] uppercase"
                              >
                                {card.priority}
                              </Badge>
                            </div>

                            {card.description && (
                              <p className="line-clamp-2 text-[11px] text-muted-foreground">
                                {card.description}
                              </p>
                            )}

                            {card.labels.length > 0 && (
                              <div className="flex flex-wrap gap-1">
                                {card.labels.map((lbl) => (
                                  <Badge
                                    key={lbl}
                                    variant="outline"
                                    className="h-4 px-1.5 text-[10px]"
                                  >
                                    {lbl}
                                  </Badge>
                                ))}
                              </div>
                            )}

                            {totalCount > 0 && (
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                                  <span>Checklist</span>
                                  <span>
                                    {doneCount}/{totalCount}
                                  </span>
                                </div>
                                <Progress value={(doneCount / totalCount) * 100} />
                              </div>
                            )}

                            {(card.assignee || card.dueDate || card.linkedArtifactUrl) && (
                              <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] text-muted-foreground">
                                <span className="flex items-center gap-1 truncate">
                                  {card.assignee && (
                                    <>
                                      <UserIcon className="size-3" />
                                      {card.assignee}
                                    </>
                                  )}
                                </span>
                                <span className="flex items-center gap-2">
                                  {card.dueDate && (
                                    <span className="flex items-center gap-1 font-mono">
                                      <CalendarIcon className="size-3" />
                                      {card.dueDate}
                                    </span>
                                  )}
                                  {card.linkedArtifactUrl && (
                                    <a
                                      href={card.linkedArtifactUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      onClick={(e) => e.stopPropagation()}
                                      className="text-primary hover:underline"
                                    >
                                      <ExternalLinkIcon className="size-3" />
                                    </a>
                                  )}
                                </span>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </ScrollArea>
              </div>
            );
          })}
        </div>
      )}

      {view === 'table' && (
        <ScrollArea className="min-h-0 flex-1">
          <div className="mx-auto max-w-6xl p-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">All Cards ({filteredCards.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Column</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Assignee</TableHead>
                      <TableHead>Dates</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCards.map((card) => {
                      const col = data.columns.find((c) => c.id === card.columnId);
                      return (
                        <TableRow
                          key={card.id}
                          onClick={() => selectCard(card)}
                          onContextMenu={(e) => {
                            e.preventDefault();
                            selectCard(card);
                            setContextMenu({ x: e.clientX, y: e.clientY, cardId: card.id });
                          }}
                          className="cursor-pointer"
                        >
                          <TableCell className="font-medium">{card.title}</TableCell>
                          <TableCell>
                            {canEdit ? (
                              <Select
                                value={card.columnId}
                                onValueChange={(v) => {
                                  if (v) moveCardToColumn(card.id, v);
                                }}
                              >
                                <SelectTrigger size="sm" className="h-7 w-32 text-xs">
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
                              <Badge variant="outline">{col?.title || card.columnId}</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={PRIORITY_BADGE_VARIANT[card.priority]}>
                              {card.priority}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {card.assignee || '—'}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {card.startDate || card.dueDate
                              ? `${card.startDate || '?'} → ${card.dueDate || '?'}`
                              : '—'}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      )}

      {view === 'timeline' && (
        <ScrollArea className="min-h-0 flex-1">
          <div className="mx-auto max-w-6xl p-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Roadmap Timeline</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {!timelineBounds ? (
                  <div className="py-10 text-center text-xs text-muted-foreground">
                    Add start or due dates to cards to visualize the roadmap timeline.
                  </div>
                ) : (
                  filteredCards.map((card) => {
                    const sMs = card.startDate ? Date.parse(card.startDate) : timelineBounds.min;
                    const eMs = card.dueDate ? Date.parse(card.dueDate) : sMs + 86_400_000;
                    const leftPct = Math.max(
                      0,
                      Math.min(92, ((sMs - timelineBounds.min) / timelineBounds.span) * 100),
                    );
                    const widthPct = Math.max(
                      8,
                      Math.min(100 - leftPct, ((eMs - sMs) / timelineBounds.span) * 100),
                    );
                    const col = data.columns.find((c) => c.id === card.columnId);
                    return (
                      <div
                        key={card.id}
                        onClick={() => selectCard(card)}
                        className="grid cursor-pointer grid-cols-12 items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-muted/40"
                      >
                        <div className="col-span-4 min-w-0">
                          <div className="truncate text-xs font-medium">{card.title}</div>
                          <div className="text-[10px] text-muted-foreground">
                            {col?.title} · {card.assignee || 'Unassigned'}
                          </div>
                        </div>
                        <div className="relative col-span-8 h-6 rounded-full bg-muted/50">
                          <div
                            className="absolute top-1 bottom-1 flex items-center rounded-full bg-primary px-2.5 text-[10px] font-medium text-primary-foreground shadow-sm"
                            style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                          >
                            <span className="truncate font-mono">
                              {card.startDate || ''} → {card.dueDate || ''}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </ScrollArea>
      )}

      {/* Edit Card Dialog */}
      <Dialog open={Boolean(editingCard)} onOpenChange={(open) => !open && setEditingCard(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Task Card</DialogTitle>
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
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium">Checklist</span>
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
                    <span className={cn('flex-1', item.done && 'line-through text-muted-foreground')}>
                      {item.text}
                    </span>
                  </div>
                ))}
                <div className="flex gap-1.5 pt-1">
                  <Input
                    value={newCheckItem}
                    onChange={(e) => setNewCheckItem(e.target.value)}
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
            {editingCard && <Button onClick={() => saveCardEdits(editingCard)}>Save Card</Button>}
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

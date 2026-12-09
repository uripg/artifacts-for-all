import { useEffect, useMemo, useState } from 'react';
import type {
  CommentAnchor,
  PeerPresence,
  ReviewData,
  ReviewFile,
  ReviewStep,
} from '@afa/shared';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Columns2Icon,
  CopyIcon,
  FileCode2Icon,
  GitBranchIcon,
  MessageSquareIcon,
  PlusIcon,
  Rows3Icon,
  SaveIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { Separator } from '@/components/ui/separator';
import { CodeEditor } from '@/components/code/CodeEditor';
import { CodeText } from '@/components/code/CodeText';
import { resolveLang } from '@/lib/code/languages';

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';


const langOf = (f: { path: string; language?: string }) => (resolveLang(f.path) === 'text' ? f.language : f.path);

interface ReviewStudioProps {
  data: ReviewData;
  canEdit: boolean;
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: ReviewData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

interface DiffLine {
  kind: 'context' | 'add' | 'remove';
  oldNum: number | null;
  newNum: number | null;
  text: string;
}

function computeLineDiff(oldText: string, newText: string): DiffLine[] {
  const a = oldText === '' ? [] : oldText.split('\n');
  const b = newText === '' ? [] : newText.split('\n');
  const m = a.length;
  const n = b.length;

  // Guard huge diffs gracefully
  if (m * n > 200_000) {
    return [
      ...a.map((text, idx) => ({ kind: 'remove' as const, oldNum: idx + 1, newNum: null, text })),
      ...b.map((text, idx) => ({ kind: 'add' as const, oldNum: null, newNum: idx + 1, text })),
    ];
  }

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      dp[i][j] =
        a[i] === b[j] ? 1 + dp[i + 1][j + 1] : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldNum = 1;
  let newNum = 1;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      lines.push({ kind: 'context', oldNum: oldNum++, newNum: newNum++, text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ kind: 'remove', oldNum: oldNum++, newNum: null, text: a[i] });
      i++;
    } else {
      lines.push({ kind: 'add', oldNum: null, newNum: newNum++, text: b[j] });
      j++;
    }
  }
  while (i < m) {
    lines.push({ kind: 'remove', oldNum: oldNum++, newNum: null, text: a[i++] });
  }
  while (j < n) {
    lines.push({ kind: 'add', oldNum: null, newNum: newNum++, text: b[j++] });
  }
  return lines;
}

export function ReviewStudio({
  data,
  canEdit,
  jumpAnchor,
  onChange,
  onSelectionAnchorChange,
  onOpenComments,
}: ReviewStudioProps) {
  const [activeFilePath, setActiveFilePath] = useState<string>(
    () => data.files[0]?.path || '',
  );
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [diffMode, setDiffMode] = useState<'unified' | 'split'>('unified');
  const [selectedLines, setSelectedLines] = useState<{
    filePath: string;
    start: number;
    end: number;
    quote: string;
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [addFileOpen, setAddFileOpen] = useState(false);
  const [draftFilePath, setDraftFilePath] = useState('src/newFile.ts');
  const [draftOld, setDraftOld] = useState('');
  const [draftNew, setDraftNew] = useState('');

  const activeFile = useMemo(
    () => data.files.find((f) => f.path === activeFilePath) || data.files[0] || null,
    [data.files, activeFilePath],
  );

  const diffLines = useMemo(
    () => (activeFile ? computeLineDiff(activeFile.oldContent, activeFile.newContent) : []),
    [activeFile],
  );

  const activeStep = data.steps[activeStepIdx] || null;

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    const { anchor } = jumpAnchor;
    if (anchor.stepId) {
      const idx = data.steps.findIndex((s) => s.id === anchor.stepId);
      if (idx >= 0) setActiveStepIdx(idx);
    }
    if (anchor.filePath) {
      setActiveFilePath(anchor.filePath);
    }
    if (anchor.filePath && typeof anchor.lineStart === 'number') {
      const start = anchor.lineStart;
      const end = anchor.lineEnd ?? anchor.lineStart;
      setSelectedLines({
        filePath: anchor.filePath,
        start,
        end,
        quote: anchor.quote || '',
      });
      setTimeout(() => {
        document
          .getElementById(`review-line-${start}`)
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }, [jumpAnchor, data.steps]);

  const applyTourStep = (idx: number) => {
    const step = data.steps[idx];
    if (!step) return;
    setActiveStepIdx(idx);
    if (step.filePath) {
      setActiveFilePath(step.filePath);
      if (step.lineStart) {
        setSelectedLines({
          filePath: step.filePath,
          start: step.lineStart,
          end: step.lineEnd || step.lineStart,
          quote: '',
        });
        setTimeout(() => {
          document
            .getElementById(`review-line-${step.lineStart}`)
            ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 50);
      }
    }
  };

  const handleLineClick = (lineNum: number, lineText: string, shiftKey: boolean) => {
    if (!activeFile) return;
    const start =
      shiftKey && selectedLines && selectedLines.filePath === activeFile.path
        ? Math.min(selectedLines.start, lineNum)
        : lineNum;
    const end =
      shiftKey && selectedLines && selectedLines.filePath === activeFile.path
        ? Math.max(selectedLines.start, lineNum)
        : lineNum;
    const quote = lineText.trim().slice(0, 120);
    setSelectedLines({ filePath: activeFile.path, start, end, quote });
    const rangeLabel = start === end ? `L${start}` : `L${start}-${end}`;
    onSelectionAnchorChange?.({
      filePath: activeFile.path,
      lineStart: start,
      lineEnd: end,
      side: 'new',
      quote,
      label: `${activeFile.path}:${rangeLabel}`,
    });
  };

  const buildMenuItems = (): ContextMenuEntry[] => {
    const targetFile = activeFile?.path || '';
    const ref = selectedLines
      ? `${selectedLines.filePath}:L${selectedLines.start}${selectedLines.end !== selectedLines.start ? `-${selectedLines.end}` : ''}`
      : targetFile;
    return [
      {
        label: selectedLines ? `Comment on ${ref}` : `Comment on ${targetFile || 'Review'}`,
        icon: <MessageSquareIcon className="size-3.5 text-primary" />,
        onSelect: () => {
          if (!selectedLines && activeFile) {
            onSelectionAnchorChange?.({
              filePath: activeFile.path,
              label: activeFile.path,
            });
          }
          onOpenComments?.();
        },
      },
      {
        label: 'Copy Reference',
        icon: <CopyIcon className="size-3.5 text-muted-foreground" />,
        onSelect: () => void navigator.clipboard.writeText(ref),
      },
    ];
  };

  const handleAddFile = () => {
    const clean = draftFilePath.trim();
    if (!clean) return;
    const newFile: ReviewFile = {
      path: clean,
      status: draftOld ? 'modified' : 'added',
      oldContent: draftOld,
      newContent: draftNew,
    };
    const files = [...data.files.filter((f) => f.path !== clean), newFile];
    onChange({ ...data, files }, { checkpoint: true, message: `Updated diff for ${clean}` });
    setActiveFilePath(clean);
    setAddFileOpen(false);
  };

  const handleDeleteStep = (step: ReviewStep) => {
    if (!canEdit) return;
    onChange(
      { ...data, steps: data.steps.filter((s) => s.id !== step.id) },
      { checkpoint: true, message: `Removed tour step "${step.title}"` },
    );
  };

  return (
    <div className="flex h-full bg-background text-foreground stack:flex-col">
      {/* Left Sidebar: Tour Steps & Files */}
      <aside className="flex w-72 shrink-0 flex-col border-r border-border bg-muted/20 stack:max-h-[38%] stack:w-full stack:border-r-0 stack:border-b">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold">
            <GitBranchIcon className="size-3.5 text-primary" />
            <span>{data.baseRef || 'main'}</span>
            <span className="text-muted-foreground">←</span>
            <span className="truncate font-mono">{data.headRef || 'feature'}</span>
          </div>
          {canEdit ? (
            <Select
              value={data.status}
              onValueChange={(val) => {
                if (!val) return;
                onChange(
                  { ...data, status: val as ReviewData['status'] },
                  { checkpoint: true, message: `Review status -> ${val}` },
                );
              }}
            >
              <SelectTrigger size="sm" className="h-6 px-2 text-[10px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="in_review">In Review</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="changes_requested">Changes Requested</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : (
            <Badge variant="outline" className="text-[10px] capitalize">
              {data.status.replace('_', ' ')}
            </Badge>
          )}
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-4 p-3">
            {data.steps.length > 0 && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Guided Tour ({data.steps.length})
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      disabled={activeStepIdx <= 0}
                      onClick={() => applyTourStep(Math.max(0, activeStepIdx - 1))}
                      aria-label="Previous step"
                    >
                      <ChevronLeftIcon />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon-xs"
                      disabled={activeStepIdx >= data.steps.length - 1}
                      onClick={() =>
                        applyTourStep(Math.min(data.steps.length - 1, activeStepIdx + 1))
                      }
                      aria-label="Next step"
                    >
                      <ChevronRightIcon />
                    </Button>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  {data.steps.map((step, idx) => (
                    <Card
                      key={step.id}
                      size="sm"
                      onClick={() => applyTourStep(idx)}
                      className={cn(
                        'cursor-pointer transition',
                        idx === activeStepIdx && 'ring-1 ring-primary bg-accent/40',
                      )}
                    >
                      <CardContent className="flex flex-col gap-1 py-2 text-xs">
                        <div className="flex items-center justify-between gap-1 font-medium">
                          <span className="truncate">{step.title}</span>
                          {canEdit && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteStep(step);
                              }}
                              aria-label="Delete step"
                            >
                              <Trash2Icon className="text-muted-foreground" />
                            </Button>
                          )}
                        </div>
                        <p className="text-[11px] leading-snug text-muted-foreground">
                          {step.body}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            <Separator />

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Files Changed ({data.files.length})
                </span>
                {canEdit && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setAddFileOpen(true)}
                    aria-label="Add diff file"
                  >
                    <PlusIcon />
                  </Button>
                )}
              </div>
              {data.files.map((f) => {
                const selected = activeFile?.path === f.path;
                return (
                  <Button
                    key={f.path}
                    type="button"
                    variant={selected ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setActiveFilePath(f.path)}
                    className="h-auto justify-between px-2 py-1.5 text-left text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <FileCode2Icon className="size-3.5 shrink-0 text-muted-foreground" />
                      <span className="truncate font-mono text-[11px]">{f.path}</span>
                    </span>
                    <Badge
                      variant={
                        f.status === 'added'
                          ? 'secondary'
                          : f.status === 'deleted'
                            ? 'destructive'
                            : 'outline'
                      }
                      className="h-4 px-1 text-[9px] uppercase"
                    >
                      {f.status.slice(0, 3)}
                    </Badge>
                  </Button>
                );
              })}
            </div>
          </div>
        </ScrollArea>
      </aside>

      {/* Main Diff Pane */}
      <div
        className="relative flex min-w-0 flex-1 flex-col"
        onContextMenu={(e) => {
          e.preventDefault();
          setContextMenu({ x: e.clientX, y: e.clientY });
        }}
      >
        <div data-chrome className="afa-toolbar chrome-flow flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2">
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-medium">{data.summary || 'Code review'}</div>
            {activeStep && (
              <div className="truncate text-[11px] text-primary">
                Step {activeStepIdx + 1}/{data.steps.length}: {activeStep.title}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {selectedLines && (
              <SelectionActionBar className="afa-review-selection-actions">
                <Badge variant="secondary" className="max-w-44 justify-start font-mono text-[11px]">
                  <span className="truncate">
                    {selectedLines.filePath}:L{selectedLines.start}
                    {selectedLines.end !== selectedLines.start ? `-${selectedLines.end}` : ''}
                  </span>
                </Badge>
                <SelectionActionButton
                  icon={<MessageSquareIcon className="size-3 text-primary" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<CopyIcon className="size-3 text-muted-foreground" />}
                  label="Copy"
                  onClick={() => void navigator.clipboard.writeText(selectedLines.quote)}
                />
              </SelectionActionBar>
            )}

            <ToggleGroup
              value={[diffMode]}
              onValueChange={(vals) => {
                const v = vals[vals.length - 1] as 'unified' | 'split' | undefined;
                if (v) setDiffMode(v);
              }}
            >
              <ToggleGroupItem value="unified" variant="outline" size="sm">
                <Rows3Icon data-icon="inline-start" />
                Unified
              </ToggleGroupItem>
              <ToggleGroupItem value="split" variant="outline" size="sm">
                <Columns2Icon data-icon="inline-start" />
                Split
              </ToggleGroupItem>
            </ToggleGroup>

            {canEdit && (
              <Button
                type="button"
                variant="cta"
                size="sm"
                onClick={() => onChange(data, { checkpoint: true, message: 'Saved review' })}
              >
                <SaveIcon data-icon="inline-start" />
                Save Version
              </Button>
            )}
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1">
          {!activeFile ? (
            <div className="py-12 text-center text-xs text-muted-foreground">
              No files in this review yet.
            </div>
          ) : (
            <div className="p-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border py-2.5">
                  <div>
                    <CardTitle className="font-mono text-xs">{activeFile.path}</CardTitle>
                    {activeFile.summary && (
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {activeFile.summary}
                      </p>
                    )}
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    Click any line (Shift+click for range) to comment
                  </span>
                </CardHeader>
                <CardContent className="p-0">
                  {diffMode === 'unified' ? (
                    <div className="divide-y divide-border/40 font-mono text-xs">
                      {diffLines.map((line, idx) => {
                        const targetNum = line.newNum ?? line.oldNum ?? idx + 1;
                        const isSelected =
                          selectedLines?.filePath === activeFile.path &&
                          targetNum >= selectedLines.start &&
                          targetNum <= selectedLines.end;
                        return (
                          <div
                            key={idx}
                            id={line.newNum ? `review-line-${line.newNum}` : undefined}
                            onClick={(e) => handleLineClick(targetNum, line.text, e.shiftKey)}
                            className={cn(
                              'flex cursor-pointer items-stretch px-2 py-0.5 transition-colors hover:bg-muted/60',
                              line.kind === 'add' && 'bg-cta/20 dark:bg-cta/10',
                              line.kind === 'remove' && 'bg-destructive/10',
                              isSelected && 'bg-primary/15 ring-1 ring-inset ring-primary/50',
                            )}
                          >
                            <span className="w-9 shrink-0 select-none pr-2 text-right text-[11px] text-muted-foreground">
                              {line.oldNum ?? ''}
                            </span>
                            <span className="w-9 shrink-0 select-none pr-2 text-right text-[11px] text-muted-foreground">
                              {line.newNum ?? ''}
                            </span>
                            <span className={cn('w-4 shrink-0 select-none text-center', line.kind === 'add' && 'text-foreground dark:text-cta', line.kind === 'remove' && 'text-destructive', line.kind === 'context' && 'opacity-70')}>
                              {line.kind === 'add' ? '+' : line.kind === 'remove' ? '-' : ' '}
                            </span>
                            <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                              <CodeText code={line.text || ' '} lang={langOf(activeFile)} />
                            </pre>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="divide-y divide-border/40 font-mono text-xs">
                      {diffLines.map((line, idx) => {
                        const targetNum = line.newNum ?? line.oldNum ?? idx + 1;
                        const isSelected =
                          selectedLines?.filePath === activeFile.path &&
                          targetNum >= selectedLines.start &&
                          targetNum <= selectedLines.end;
                        return (
                          <div
                            key={idx}
                            id={line.newNum ? `review-line-${line.newNum}` : undefined}
                            onClick={(e) => handleLineClick(targetNum, line.text, e.shiftKey)}
                            className={cn(
                              'grid cursor-pointer grid-cols-2 divide-x divide-border/50 hover:bg-muted/40',
                              isSelected && 'ring-1 ring-inset ring-primary/50',
                            )}
                          >
                            <div
                              className={cn(
                                'flex items-stretch px-2 py-0.5',
                                line.kind === 'remove' && 'bg-destructive/10',
                              )}
                            >
                              <span className="w-8 shrink-0 select-none pr-2 text-right text-[11px] text-muted-foreground">
                                {line.oldNum ?? ''}
                              </span>
                              <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                                {line.kind === 'add' ? '' : <CodeText code={line.text} lang={langOf(activeFile)} />}
                              </pre>
                            </div>
                            <div
                              className={cn(
                                'flex items-stretch px-2 py-0.5',
                                line.kind === 'add' && 'bg-cta/20 dark:bg-cta/10',
                              )}
                            >
                              <span className="w-8 shrink-0 select-none pr-2 text-right text-[11px] text-muted-foreground">
                                {line.newNum ?? ''}
                              </span>
                              <pre className="min-w-0 flex-1 whitespace-pre-wrap break-all">
                                {line.kind === 'remove' ? '' : <CodeText code={line.text} lang={langOf(activeFile)} />}
                              </pre>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </ScrollArea>
      </div>

      {/* Add File Dialog */}
      <Dialog open={addFileOpen} onOpenChange={setAddFileOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add / Update Review File Diff</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>File path</FieldLabel>
              <Input
                value={draftFilePath}
                onChange={(e) => setDraftFilePath(e.target.value)}
                placeholder="src/module.ts"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field>
                <FieldLabel>Old content</FieldLabel>
                <CodeEditor lang={draftFilePath} ariaLabel="Old content" value={draftOld} onChange={setDraftOld} className="h-48" />
              </Field>
              <Field>
                <FieldLabel>New content</FieldLabel>
                <CodeEditor lang={draftFilePath} ariaLabel="New content" value={draftNew} onChange={setDraftNew} className="h-48" />
              </Field>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddFileOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddFile}>Save File Diff</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

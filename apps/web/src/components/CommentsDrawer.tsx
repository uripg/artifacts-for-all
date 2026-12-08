import { useEffect, useRef, useState } from 'react';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import type { ArtifactComment, CommentAnchor } from '@afa/shared';
import {
  BotIcon,
  CheckCircle2Icon,
  CircleIcon,
  CrosshairIcon,
  GlobeIcon,
  Link2Icon,
  SendIcon,
  UserIcon,
  XIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { postComment, toggleCommentResolved } from '../lib/api.js';

interface CommentsDrawerProps {
  artifactId: string;
  comments: ArtifactComment[];
  selectedAnchor?: CommentAnchor | null;
  focusComposerSeq?: number;
  onClose: () => void;
  onJumpToAnchor?: (anchor: CommentAnchor) => void;
  onCommentsUpdated: (comments: ArtifactComment[]) => void;
  editSecret?: string | null;
  canResolve?: boolean;
}

function hasAnchor(anchor?: CommentAnchor | null): boolean {
  if (!anchor) return false;
  return Boolean(
    anchor.nodeId ||
      anchor.pageId ||
      anchor.slideId ||
      anchor.elementId ||
      anchor.cell ||
      anchor.sheetId ||
      typeof anchor.from === 'number' ||
      anchor.blockId ||
      anchor.selector ||
      anchor.presetId ||
      anchor.widgetId ||
      anchor.filePath ||
      anchor.stepId ||
      anchor.edgeId ||
      anchor.mediaId ||
      anchor.cardId ||
      anchor.columnId ||
      anchor.fieldId ||
      anchor.label ||
      anchor.quote,
  );
}

function formatTimecodeShort(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(1).padStart(4, '0');
  return `${m}:${s}`;
}

export function formatAnchorLabel(anchor?: CommentAnchor | null): string {
  if (!anchor) return 'General';
  if (anchor.label) return anchor.label;
  if (anchor.sheetName && anchor.cell) return `${anchor.sheetName} · ${anchor.cell}`;
  if (anchor.cell) return anchor.cell;
  if (anchor.filePath) {
    if (typeof anchor.lineStart === 'number') {
      const range =
        anchor.lineEnd && anchor.lineEnd !== anchor.lineStart
          ? `L${anchor.lineStart}-${anchor.lineEnd}`
          : `L${anchor.lineStart}`;
      return `${anchor.filePath}:${range}`;
    }
    return anchor.filePath;
  }
  if (anchor.selector) return anchor.selector;
  if (anchor.mediaId) {
    return typeof anchor.timecodeSec === 'number'
      ? `Frame @ ${formatTimecodeShort(anchor.timecodeSec)}`
      : anchor.mediaId;
  }
  if (anchor.quote) {
    return anchor.quote.length > 36 ? `“${anchor.quote.slice(0, 33)}...”` : `“${anchor.quote}”`;
  }
  if (anchor.slideId && anchor.elementId) return `Element (${anchor.elementId})`;
  if (anchor.slideId) return anchor.slideId;
  if (anchor.widgetId) return anchor.widgetId;
  if (anchor.cardId) return anchor.cardId;
  if (anchor.fieldId) return anchor.fieldId;
  if (anchor.edgeId) return anchor.edgeId;
  if (anchor.nodeId) return anchor.nodeId;
  if (anchor.pageId) return anchor.pageId;
  if (typeof anchor.from === 'number') return `Chars ${anchor.from}–${anchor.to ?? anchor.from}`;
  return 'Selection';
}

export function CommentsDrawer({
  artifactId,
  comments,
  selectedAnchor,
  focusComposerSeq,
  onClose,
  onJumpToAnchor,
  onCommentsUpdated,
  editSecret,
  canResolve = false,
}: CommentsDrawerProps) {
  const [author, setAuthor] = useState('Reviewer');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<'all' | 'selection' | 'general'>('all');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  // Mod+Enter posts, from inside the comment box only (T-052).
  useHotkey(
    useAppHotkeys()['comments.submit'],
    () => {
      if (document.activeElement === textareaRef.current) textareaRef.current?.form?.requestSubmit();
    },
    { ignoreInputs: false },
  );
  const anchorKey = hasAnchor(selectedAnchor) ? JSON.stringify(selectedAnchor) : '';
  const [linkToSelection, setLinkToSelection] = useState(Boolean(anchorKey));

  useEffect(() => {
    setLinkToSelection(Boolean(anchorKey));
  }, [anchorKey]);

  useEffect(() => {
    if (!focusComposerSeq) return;
    textareaRef.current?.focus();
  }, [focusComposerSeq]);

  const activeAnchor = linkToSelection && hasAnchor(selectedAnchor) ? selectedAnchor! : undefined;

  const selectionCount = comments.filter((c) => hasAnchor(c.anchor)).length;
  const generalCount = comments.length - selectionCount;
  const visibleComments = comments.filter((c) => {
    const anchored = hasAnchor(c.anchor);
    if (filter === 'selection') return anchored;
    if (filter === 'general') return !anchored;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;
    setBody('');
    setSubmitting(true);
    try {
      const created = await postComment(artifactId, {
        author: author.trim() || 'Viewer',
        body: trimmed,
        anchor: activeAnchor,
      }, editSecret);
      onCommentsUpdated([...comments, created]);
    } catch (err) {
      setBody((prev) => prev || trimmed);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleResolve = async (comment: ArtifactComment) => {
    const updated = await toggleCommentResolved(
      artifactId,
      comment.id,
      !comment.resolved,
      editSecret,
    );
    onCommentsUpdated(comments.map((c) => (c.id === comment.id ? updated : c)));
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-border bg-card">
      <div className="flex items-center justify-between px-4 py-3">
        <div>
          <h3 className="text-sm font-[510] tracking-[-0.011em] text-foreground">
            Comments ({comments.length})
          </h3>
          <p className="text-[11px] text-muted-foreground">
            Agents can read &amp; reply via MCP / CLI
          </p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={onClose} aria-label="Close comments">
          <XIcon />
        </Button>
      </div>

      <Separator />

      <div className="px-3 py-2">
        <Tabs
          value={filter}
          onValueChange={(val) => {
            if (val) setFilter(val as 'all' | 'selection' | 'general');
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="all" className="text-[11px]">
              All ({comments.length})
            </TabsTrigger>
            <TabsTrigger value="selection" className="text-[11px]">
              Selection ({selectionCount})
            </TabsTrigger>
            <TabsTrigger value="general" className="text-[11px]">
              General ({generalCount})
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <Separator />

      <ScrollArea className="min-h-0 flex-1">
        <div className="flex flex-col gap-3 p-3">
          {visibleComments.length === 0 ? (
            <div className="py-10 text-center text-xs text-muted-foreground">
              {comments.length === 0
                ? 'No comments yet. Leave feedback for collaborators or your coding agent.'
                : 'No comments match this filter.'}
            </div>
          ) : (
            visibleComments.map((c) => {
              const anchored = hasAnchor(c.anchor);
              return (
                <Card
                  key={c.id}
                  size="sm"
                  className={cn(c.resolved && 'opacity-65')}
                >
                  <CardContent className="flex flex-col gap-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-semibold">
                        {c.role === 'agent' ? (
                          <BotIcon className="size-3.5 text-primary" />
                        ) : (
                          <UserIcon className="size-3.5 text-muted-foreground" />
                        )}
                        {c.author}
                        {c.role === 'agent' && (
                          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                            Agent
                          </Badge>
                        )}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={!canResolve}
                        onClick={() => handleToggleResolve(c)}
                        title={c.resolved ? 'Reopen' : 'Resolve'}
                        aria-label={c.resolved ? 'Reopen comment' : 'Resolve comment'}
                      >
                        {c.resolved ? (
                          <CheckCircle2Icon className="text-foreground" />
                        ) : (
                          <CircleIcon className="text-muted-foreground" />
                        )}
                      </Button>
                    </div>

                    {anchored ? (
                      <div className="flex flex-wrap items-center gap-1">
                        <Button
                          type="button"
                          variant="secondary"
                          size="xs"
                          onClick={() => onJumpToAnchor?.(c.anchor!)}
                          className="h-5 max-w-full rounded-[4px] px-2 text-[10px]"
                          title="Jump to selection"
                        >
                          <CrosshairIcon data-icon="inline-start" />
                          <span className="truncate">{formatAnchorLabel(c.anchor)}</span>
                        </Button>
                      </div>
                    ) : (
                      <Badge variant="outline" className="h-5 text-[10px] text-muted-foreground">
                        <GlobeIcon data-icon="inline-start" />
                        General
                      </Badge>
                    )}

                    {c.anchor?.quote && (
                      <div className="border-l-2 border-primary/40 pl-2 text-[11px] italic text-muted-foreground">
                        “{c.anchor.quote}”
                      </div>
                    )}

                    <p className="whitespace-pre-wrap leading-relaxed text-foreground">
                      {c.body}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{new Date(c.createdAt).toLocaleTimeString()}</span>
                      {anchored && onJumpToAnchor && (
                        <Button
                          type="button"
                          variant="link"
                          size="xs"
                          onClick={() => onJumpToAnchor(c.anchor!)}
                          className="h-auto p-0 text-[10px]"
                        >
                          Jump
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </ScrollArea>

      <Separator />

      <form onSubmit={handleSubmit} className="flex flex-col gap-2 p-3">
        {hasAnchor(selectedAnchor) ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1 text-[11px]">
              <Button
                type="button"
                variant={linkToSelection ? 'secondary' : 'outline'}
                size="xs"
                onClick={() => setLinkToSelection(true)}
                className="min-w-0 flex-1 justify-start rounded-[6px] border-border"
                title={formatAnchorLabel(selectedAnchor)}
              >
                <Link2Icon data-icon="inline-start" />
                <span className="truncate">Linked: {formatAnchorLabel(selectedAnchor)}</span>
              </Button>
              <Button
                type="button"
                variant={!linkToSelection ? 'secondary' : 'outline'}
                size="xs"
                onClick={() => setLinkToSelection(false)}
                className="shrink-0 rounded-[6px]"
              >
                <GlobeIcon data-icon="inline-start" />
                General
              </Button>
            </div>
            {linkToSelection && selectedAnchor?.quote && (
              <div className="truncate rounded-r-[6px] border-l-2 border-cta bg-muted/70 px-2.5 py-1 text-[11px] italic text-muted-foreground">
                “{selectedAnchor.quote}”
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 rounded-[6px] border border-border bg-muted/50 px-2.5 py-1.5 text-[11px] text-muted-foreground">
            <GlobeIcon className="size-3 shrink-0" />
            <span className="truncate">General comment (select something to link)</span>
          </div>
        )}
        <Input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className="h-7 text-xs"
        />
        <div className="flex gap-1.5">
          <Textarea
            ref={textareaRef}
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a comment..."
            className="min-h-14 flex-1 text-xs"
          />
          <Button
            type="submit"
            variant="cta"
            size="icon"
            disabled={submitting || !body.trim()}
            aria-label="Send comment"
            className="self-stretch"
          >
            <SendIcon />
          </Button>
        </div>
      </form>
    </aside>
  );
}

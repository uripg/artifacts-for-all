import { useEffect, useRef, useState } from 'react';
import type { ArtifactComment, CommentAnchor } from '@afa/shared';
import { Bot, CheckCircle2, Circle, Crosshair, Globe, Link2, Send, User, X } from 'lucide-react';
import { postComment, toggleCommentResolved } from '../lib/api.js';

interface CommentsDrawerProps {
  artifactId: string;
  comments: ArtifactComment[];
  selectedAnchor?: CommentAnchor | null;
  focusComposerSeq?: number;
  onClose: () => void;
  onJumpToAnchor?: (anchor: CommentAnchor) => void;
  onCommentsUpdated: (comments: ArtifactComment[]) => void;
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
      anchor.label ||
      anchor.quote,
  );
}

function formatAnchorLabel(anchor?: CommentAnchor | null): string {
  if (!anchor) return 'General';
  if (anchor.label) return anchor.label;
  if (anchor.sheetName && anchor.cell) return `${anchor.sheetName} · ${anchor.cell}`;
  if (anchor.cell) return anchor.cell;
  if (anchor.quote) {
    return anchor.quote.length > 36 ? `“${anchor.quote.slice(0, 33)}...”` : `“${anchor.quote}”`;
  }
  if (anchor.slideId && anchor.elementId) return `Element (${anchor.elementId})`;
  if (anchor.slideId) return anchor.slideId;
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
}: CommentsDrawerProps) {
  const [author, setAuthor] = useState('Reviewer');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState<'all' | 'selection' | 'general'>('all');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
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
      });
      onCommentsUpdated([...comments, created]);
    } catch (err) {
      setBody((prev) => prev || trimmed);
      throw err;
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleResolve = async (comment: ArtifactComment) => {
    const updated = await toggleCommentResolved(artifactId, comment.id, !comment.resolved);
    onCommentsUpdated(comments.map((c) => (c.id === comment.id ? updated : c)));
  };

  return (
    <aside className="flex h-full w-80 shrink-0 flex-col border-l border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
        <div>
          <h3 className="text-sm font-semibold">Comments ({comments.length})</h3>
          <p className="text-[11px] text-zinc-500">Agents can read & reply via MCP / CLI</p>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-1 border-b border-zinc-200 px-3 py-2 text-[11px] dark:border-zinc-800">
        {(
          [
            { key: 'all', label: `All (${comments.length})` },
            { key: 'selection', label: `Selection (${selectionCount})` },
            { key: 'general', label: `General (${generalCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-full px-2.5 py-0.5 font-medium transition ${
              filter === tab.key
                ? 'bg-indigo-600 text-white'
                : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {visibleComments.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-500">
            {comments.length === 0
              ? 'No comments yet. Leave feedback for collaborators or your coding agent.'
              : 'No comments match this filter.'}
          </div>
        ) : (
          visibleComments.map((c) => {
            const anchored = hasAnchor(c.anchor);
            return (
              <div
                key={c.id}
                className={`rounded-xl border p-3 text-xs ${
                  c.resolved
                    ? 'border-zinc-200/60 bg-zinc-50 opacity-65 dark:border-zinc-800/60 dark:bg-zinc-900/40'
                    : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                }`}
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 font-semibold">
                    {c.role === 'agent' ? (
                      <Bot className="h-3.5 w-3.5 text-indigo-500" />
                    ) : (
                      <User className="h-3.5 w-3.5 text-zinc-400" />
                    )}
                    {c.author}
                    {c.role === 'agent' && (
                      <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] text-indigo-500">
                        Agent
                      </span>
                    )}
                  </span>
                  <button
                    onClick={() => handleToggleResolve(c)}
                    className="text-zinc-400 hover:text-emerald-500"
                    title={c.resolved ? 'Reopen' : 'Resolve'}
                  >
                    {c.resolved ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <Circle className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {anchored ? (
                  <div className="mb-1.5 flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onJumpToAnchor?.(c.anchor!)}
                      className="inline-flex max-w-full items-center gap-1 rounded-md bg-indigo-500/10 px-1.5 py-0.5 text-[10px] font-medium text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-400"
                      title="Jump to selection"
                    >
                      <Crosshair className="h-3 w-3 shrink-0" />
                      <span className="truncate">{formatAnchorLabel(c.anchor)}</span>
                    </button>
                  </div>
                ) : (
                  <div className="mb-1.5">
                    <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                      <Globe className="h-2.5 w-2.5" />
                      General
                    </span>
                  </div>
                )}

                {c.anchor?.quote && (
                  <div className="mb-1.5 border-l-2 border-indigo-400/60 pl-2 text-[11px] italic text-zinc-500 dark:text-zinc-400">
                    “{c.anchor.quote}”
                  </div>
                )}

                <p className="whitespace-pre-wrap leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {c.body}
                </p>
                <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400">
                  <span>{new Date(c.createdAt).toLocaleTimeString()}</span>
                  {anchored && onJumpToAnchor && (
                    <button
                      type="button"
                      onClick={() => onJumpToAnchor(c.anchor!)}
                      className="text-indigo-500 hover:underline"
                    >
                      Jump
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
      >
        {hasAnchor(selectedAnchor) ? (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-[11px]">
              <button
                type="button"
                onClick={() => setLinkToSelection(true)}
                className={`inline-flex min-w-0 flex-1 items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
                  linkToSelection
                    ? 'bg-indigo-600 text-white'
                    : 'border border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900'
                }`}
                title={formatAnchorLabel(selectedAnchor)}
              >
                <Link2 className="h-3 w-3 shrink-0" />
                <span className="truncate">Linked: {formatAnchorLabel(selectedAnchor)}</span>
              </button>
              <button
                type="button"
                onClick={() => setLinkToSelection(false)}
                className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-medium transition ${
                  !linkToSelection
                    ? 'bg-zinc-800 text-white dark:bg-zinc-200 dark:text-zinc-900'
                    : 'border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900'
                }`}
              >
                <Globe className="h-3 w-3" />
                General
              </button>
            </div>
            {linkToSelection && selectedAnchor?.quote && (
              <div className="truncate rounded-md border-l-2 border-indigo-500 bg-zinc-50 px-2 py-1 text-[11px] italic text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
                “{selectedAnchor.quote}”
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5 rounded-lg bg-zinc-50 px-2 py-1 text-[11px] text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
            <Globe className="h-3 w-3 shrink-0" />
            <span className="truncate">General comment (select something to link)</span>
          </div>
        )}
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <div className="flex gap-1.5">
          <textarea
            ref={textareaRef}
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write a comment..."
            className="flex-1 resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
          />
          <button
            type="submit"
            disabled={submitting || !body.trim()}
            className="flex items-center justify-center rounded-lg bg-indigo-600 px-3 text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}

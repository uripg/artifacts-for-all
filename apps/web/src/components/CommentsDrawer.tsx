import { useState } from 'react';
import type { ArtifactComment } from '@afa/shared';
import { Bot, CheckCircle2, Circle, Send, User, X } from 'lucide-react';
import { postComment, toggleCommentResolved } from '../lib/api.js';

interface CommentsDrawerProps {
  artifactId: string;
  comments: ArtifactComment[];
  onClose: () => void;
  onFocusNode?: (nodeId: string) => void;
  onCommentsUpdated: (comments: ArtifactComment[]) => void;
}

export function CommentsDrawer({
  artifactId,
  comments,
  onClose,
  onFocusNode,
  onCommentsUpdated,
}: CommentsDrawerProps) {
  const [author, setAuthor] = useState('Reviewer');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSubmitting(true);
    try {
      const created = await postComment(artifactId, {
        author: author.trim() || 'Viewer',
        body: body.trim(),
      });
      onCommentsUpdated([...comments, created]);
      setBody('');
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

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {comments.length === 0 ? (
          <div className="py-10 text-center text-xs text-zinc-500">
            No comments yet. Leave feedback for collaborators or your coding agent.
          </div>
        ) : (
          comments.map((c) => (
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
              <p className="whitespace-pre-wrap leading-relaxed text-zinc-700 dark:text-zinc-300">
                {c.body}
              </p>
              <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400">
                <span>{new Date(c.createdAt).toLocaleTimeString()}</span>
                {c.anchor?.nodeId && onFocusNode && (
                  <button
                    onClick={() => onFocusNode(c.anchor!.nodeId!)}
                    className="text-indigo-500 hover:underline"
                  >
                    Jump to node
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
      >
        <input
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Your name"
          className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <div className="flex gap-1.5">
          <textarea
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

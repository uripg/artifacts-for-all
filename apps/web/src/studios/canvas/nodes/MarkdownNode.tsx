import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, Pencil, Trash2 } from 'lucide-react';

export interface MarkdownNodeData extends Record<string, unknown> {
  nodeId: string;
  title?: string;
  content: string;
  color?: string;
  canEdit: boolean;
  onUpdateMarkdown: (nodeId: string, content: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

export function MarkdownNode({ data, selected }: NodeProps) {
  const d = data as MarkdownNodeData;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(d.content);

  const commit = () => {
    setEditing(false);
    if (draft !== d.content) {
      d.onUpdateMarkdown(d.nodeId, draft);
    }
  };

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-white shadow-md dark:bg-zinc-900 ${
        selected
          ? 'border-indigo-500 ring-2 ring-indigo-500/30'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
      style={d.color ? { backgroundColor: d.color } : undefined}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={200}
        minHeight={140}
        lineClassName="border-indigo-500"
        handleClassName="h-2.5 w-2.5 rounded-full bg-indigo-500 border border-white"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-zinc-200 bg-zinc-50 px-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
        <span className="flex min-w-0 items-center gap-1.5 font-medium">
          <FileText className="h-3.5 w-3.5 shrink-0 text-amber-500" />
          <span className="truncate">{d.title || 'Note'}</span>
        </span>
        {d.canEdit && (
          <div className="flex items-center gap-1">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setDraft(d.content);
                setEditing((v) => !v);
              }}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title="Edit Markdown"
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                d.onDeleteNode(d.nodeId);
              }}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-red-500 dark:hover:bg-zinc-800"
              title="Delete note"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>

      <div
        onDoubleClick={() => {
          if (!d.canEdit) return;
          setDraft(d.content);
          setEditing(true);
        }}
        className={`flex-1 overflow-y-auto p-3 text-xs ${editing ? 'nodrag nowheel' : ''}`}
      >
        {editing ? (
          <textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            className="h-full w-full resize-none bg-transparent font-mono text-xs outline-none"
          />
        ) : (
          <div className="space-y-2 leading-relaxed text-zinc-700 dark:text-zinc-200 [&_h1]:text-base [&_h1]:font-bold [&_h2]:text-sm [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1 dark:[&_code]:bg-zinc-800">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {d.content || '_Empty note_'}
            </ReactMarkdown>
          </div>
        )}
      </div>

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Check, Code, Copy, Pencil, Trash2 } from 'lucide-react';

export interface CodeNodeData extends Record<string, unknown> {
  nodeId: string;
  title?: string;
  language: string;
  code: string;
  canEdit: boolean;
  onUpdateCode: (nodeId: string, code: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

export function CodeNode({ data, selected }: NodeProps) {
  const d = data as CodeNodeData;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(d.code);
  const [copied, setCopied] = useState(false);

  const commit = () => {
    setEditing(false);
    if (draft !== d.code) {
      d.onUpdateCode(d.nodeId, draft);
    }
  };

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-zinc-950 text-zinc-100 shadow-lg ${
        selected ? 'border-indigo-500 ring-2 ring-indigo-500/30' : 'border-zinc-800'
      }`}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={220}
        minHeight={140}
        lineClassName="border-indigo-500"
        handleClassName="h-2.5 w-2.5 rounded-full bg-indigo-500 border border-white"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900 px-2.5 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 font-medium">
          <Code className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
          <span className="truncate">{d.title || 'Code'}</span>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            {d.language}
          </span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={async (e) => {
              e.stopPropagation();
              await navigator.clipboard.writeText(d.code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            title="Copy code"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
          </button>
          {d.canEdit && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDraft(d.code);
                  setEditing((v) => !v);
                }}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
                title="Edit code"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  d.onDeleteNode(d.nodeId);
                }}
                className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-red-500"
                title="Delete code node"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className={`flex-1 overflow-auto p-3 ${editing ? 'nodrag nowheel' : ''}`}>
        {editing ? (
          <textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            className="h-full w-full resize-none bg-transparent font-mono text-xs outline-none"
          />
        ) : (
          <pre className="font-mono text-xs leading-relaxed text-zinc-200">
            <code>{d.code}</code>
          </pre>
        )}
      </div>

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

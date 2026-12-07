import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { CheckIcon, CodeIcon, CopyIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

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
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-border bg-zinc-950 text-zinc-100',
        selected ? 'border-primary ring-2 ring-primary/30' : 'border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={220}
        minHeight={140}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-900 px-2.5 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 font-medium">
          <CodeIcon className="size-3.5 shrink-0 text-cyan-400" />
          <span className="truncate">{d.title || 'Code'}</span>
          <Badge variant="secondary" className="h-4 px-1.5 font-mono text-[10px]">
            {d.language}
          </Badge>
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={async (e) => {
              e.stopPropagation();
              await navigator.clipboard.writeText(d.code);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
            title="Copy code"
            className="text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
          >
            {copied ? <CheckIcon className="text-emerald-400" /> : <CopyIcon />}
          </Button>
          {d.canEdit && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  setDraft(d.code);
                  setEditing((v) => !v);
                }}
                title="Edit code"
                className="text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <PencilIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  d.onDeleteNode(d.nodeId);
                }}
                title="Delete code node"
                className="text-zinc-300 hover:bg-zinc-800 hover:text-destructive"
              >
                <Trash2Icon />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className={cn('flex-1 overflow-auto p-3', editing && 'nodrag nowheel')}>
        {editing ? (
          <Textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            className="h-full min-h-full w-full resize-none rounded-none border-0 bg-transparent p-0 font-mono text-xs text-zinc-100 shadow-none focus-visible:ring-0"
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

import { useEffect, useRef, useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { CheckIcon, CopyIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CodeEditor } from '@/components/code/CodeEditor';
import { CodeText } from '@/components/code/CodeText';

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
  const copyTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const commit = () => {
    setEditing(false);
    if (draft !== d.code) {
      d.onUpdateCode(d.nodeId, draft);
    }
  };

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[16px] border-[1.5px] bg-background text-card-foreground dark:bg-card',
        selected ? 'border-foreground ring-[3px] ring-dot-on ring-offset-2 ring-offset-background' : 'border-foreground/80 dark:border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={220}
        minHeight={140}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-dotted border-border px-3 font-mono text-[11px] font-bold">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full bg-warn-dot dark:bg-cta" aria-hidden="true" />
          <span className="shrink-0 uppercase">Code</span>
          <span className="text-muted-foreground">·</span>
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
              window.clearTimeout(copyTimer.current);
              copyTimer.current = window.setTimeout(() => setCopied(false), 1200);
            }}
            title="Copy code"
            className="text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            {copied ? <CheckIcon className="text-foreground dark:text-cta" /> : <CopyIcon />}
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
                className="text-muted-foreground hover:bg-accent hover:text-foreground"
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
                className="text-muted-foreground hover:bg-accent hover:text-destructive"
              >
                <Trash2Icon />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className={cn('flex-1 overflow-auto p-3', editing && 'nodrag nowheel')}>
        {editing ? (
          <CodeEditor
            autoFocus
            bare
            lang={d.language}
            value={draft}
            onChange={setDraft}
            onBlur={commit}
            className="h-full min-h-full w-full"
          />
        ) : (
          <pre className="font-mono text-xs leading-relaxed text-foreground">
            <code><CodeText code={d.code} lang={d.language} /></code>
          </pre>
        )}
      </div>

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { PencilIcon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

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
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[16px] border-[1.5px] bg-background text-card-foreground dark:bg-card',
        selected ? 'border-foreground ring-[3px] ring-dot-on ring-offset-2 ring-offset-background' : 'border-foreground/80 dark:border-border',
      )}
      style={d.color ? { backgroundColor: d.color } : undefined}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={200}
        minHeight={140}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-dotted border-border px-3 font-mono text-[11px] font-bold">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full bg-warn-dot dark:bg-cta" aria-hidden="true" />
          <span className="shrink-0 uppercase">Markdown</span>
          <span className="text-muted-foreground">·</span>
          <span className="truncate">{d.title || 'Note'}</span>
        </span>
        {d.canEdit && (
          <div className="flex items-center gap-0.5">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                setDraft(d.content);
                setEditing((v) => !v);
              }}
              title="Edit Markdown"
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
              className="hover:text-destructive"
              title="Delete note"
            >
              <Trash2Icon />
            </Button>
          </div>
        )}
      </div>

      <div
        onDoubleClick={() => {
          if (!d.canEdit) return;
          setDraft(d.content);
          setEditing(true);
        }}
        className={cn('flex-1 overflow-y-auto p-3 text-xs', editing && 'nodrag nowheel')}
      >
        {editing ? (
          <Textarea
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            className="h-full min-h-full w-full resize-none rounded-none border-0 bg-transparent p-0 font-mono text-xs shadow-none focus-visible:ring-0"
          />
        ) : (
          <div className="flex flex-col gap-2 leading-relaxed text-card-foreground [&_h1]:text-base [&_h1]:font-bold [&_h2]:text-sm [&_h2]:font-semibold [&_ul]:list-disc [&_ul]:pl-4 [&_ol]:list-decimal [&_ol]:pl-4 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1">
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

import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';

export interface PageFrameData extends Record<string, unknown> {
  pageId: string;
  title: string;
  background?: string;
  canEdit: boolean;
  onDeletePage: (pageId: string) => void;
  onRenamePage: (pageId: string, title: string) => void;
}

export function PageFrameNode({ data, selected }: NodeProps) {
  const d = data as PageFrameData;

  return (
    <div
      className={cn(
        'group relative h-full w-full rounded-[24px] border-[3px] border-dotted transition',
        selected ? 'border-foreground bg-card/60' : 'border-border bg-card/40',
      )}
      style={d.background ? { background: d.background } : undefined}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={320}
        minHeight={240}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="absolute -top-9 left-0 flex h-7 items-center gap-1.5 rounded-full bg-primary px-3 text-xs font-semibold text-primary-foreground">
        <span className="font-mono text-[11px] font-bold uppercase">Page frame</span>
        <span aria-hidden="true">·</span>
        <span>{d.title}</span>
        {d.canEdit && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              d.onDeletePage(d.pageId);
            }}
            className="size-4 border-0 text-primary-foreground opacity-0 transition group-hover:opacity-100 hover:bg-transparent hover:text-warn-dot"
            title="Remove page frame"
          >
            <Trash2Icon />
          </Button>
        )}
      </div>
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
}

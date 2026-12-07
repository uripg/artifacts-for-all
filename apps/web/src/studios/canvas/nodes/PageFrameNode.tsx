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
        'group relative h-full w-full rounded-[12px] border-2 border-dashed transition',
        selected ? 'border-primary bg-primary/[0.03]' : 'border-border bg-muted/25',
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
      <div className="absolute -top-7 left-0 flex items-center gap-1.5 rounded-t-xl border border-b-0 border-border bg-card px-2.5 py-1 text-xs font-semibold text-card-foreground shadow-xs">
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
            className="size-4 opacity-0 transition group-hover:opacity-100 hover:text-destructive"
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

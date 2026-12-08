import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Maximize2Icon, Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';

export interface ImageNodeData extends Record<string, unknown> {
  artifactId: string;
  nodeId: string;
  assetId: string;
  title?: string;
  alt?: string;
  caption?: string;
  canEdit: boolean;
  onPreviewImage: (url: string, title: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

export function ImageNode({ data, selected }: NodeProps) {
  const d = data as ImageNodeData;
  const src = `/p/${d.artifactId}/assets/${d.assetId}`;
  const label = d.title || d.alt || 'Image';

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[16px] border-[1.5px] bg-background text-card-foreground dark:bg-card',
        selected ? 'border-foreground ring-[3px] ring-dot-on ring-offset-2 ring-offset-background' : 'border-foreground/80 dark:border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={160}
        minHeight={120}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-dotted border-border px-3 font-mono text-[11px] font-bold">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full bg-warn-dot dark:bg-cta" aria-hidden="true" />
          <span className="shrink-0 uppercase">Image</span>
          <span className="text-muted-foreground">·</span>
          <span className="truncate">{label}</span>
        </span>
        <div className="flex items-center gap-0.5">
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              d.onPreviewImage(src, label);
            }}
            title="Preview"
          >
            <Maximize2Icon />
          </Button>
          {d.canEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                d.onDeleteNode(d.nodeId);
              }}
              className="hover:text-destructive"
              title="Delete image"
            >
              <Trash2Icon />
            </Button>
          )}
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden bg-muted/30">
        <img
          src={src}
          alt={d.alt || label}
          className="h-full w-full select-none object-contain"
          draggable={false}
        />
      </div>

      {d.caption && (
        <div className="border-t border-border px-2.5 py-1.5 text-[11px] text-muted-foreground">
          {d.caption}
        </div>
      )}

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

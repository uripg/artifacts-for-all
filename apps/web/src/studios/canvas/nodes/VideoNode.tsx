import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Trash2Icon } from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';

export interface VideoNodeData extends Record<string, unknown> {
  artifactId: string;
  nodeId: string;
  assetId: string;
  posterAssetId?: string;
  title?: string;
  autoplay?: boolean;
  loop?: boolean;
  muted?: boolean;
  canEdit: boolean;
  onDeleteNode: (nodeId: string) => void;
}

export function VideoNode({ data, selected }: NodeProps) {
  const d = data as VideoNodeData;
  const src = `/p/${d.artifactId}/assets/${d.assetId}`;
  const poster = d.posterAssetId ? `/p/${d.artifactId}/assets/${d.posterAssetId}` : undefined;

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[16px] border-[1.5px] bg-background text-card-foreground dark:bg-card',
        selected ? 'border-foreground ring-[3px] ring-dot-on ring-offset-2 ring-offset-background' : 'border-foreground/80 dark:border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={240}
        minHeight={160}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-dotted border-border px-3 font-mono text-[11px] font-bold">
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="size-2 shrink-0 rounded-full bg-warn-dot dark:bg-cta" aria-hidden="true" />
          <span className="shrink-0 uppercase">Video</span>
          <span className="text-muted-foreground">·</span>
          <span className="truncate">{d.title || 'Video'}</span>
        </span>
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
            title="Delete video"
          >
            <Trash2Icon />
          </Button>
        )}
      </div>

      <div className="nodrag relative flex-1 bg-black">
        <video
          src={src}
          poster={poster}
          controls
          playsInline
          preload="metadata"
          autoPlay={d.autoplay}
          loop={d.loop}
          muted={d.muted}
          className="h-full w-full object-contain"
        />
      </div>

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

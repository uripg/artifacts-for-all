import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { FilmIcon, Trash2Icon } from 'lucide-react';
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
        'flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-border bg-card text-card-foreground',
        selected ? 'border-primary ring-2 ring-primary/30' : 'border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={240}
        minHeight={160}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-border bg-muted/40 px-2.5 text-xs">
        <span className="flex min-w-0 items-center gap-1.5 font-medium">
          <FilmIcon className="size-3.5 shrink-0 text-pink-500" />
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

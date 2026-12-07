import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Film, Trash2 } from 'lucide-react';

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
  const src = `/a/${d.artifactId}/assets/${d.assetId}`;
  const poster = d.posterAssetId ? `/a/${d.artifactId}/assets/${d.posterAssetId}` : undefined;

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-zinc-950 shadow-lg ${
        selected
          ? 'border-indigo-500 ring-2 ring-indigo-500/30'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={240}
        minHeight={160}
        lineClassName="border-indigo-500"
        handleClassName="h-2.5 w-2.5 rounded-full bg-indigo-500 border border-white"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-zinc-800 bg-zinc-950 px-2.5 text-xs text-zinc-200">
        <span className="flex min-w-0 items-center gap-1.5 font-medium">
          <Film className="h-3.5 w-3.5 shrink-0 text-pink-500" />
          <span className="truncate">{d.title || 'Video'}</span>
        </span>
        {d.canEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              d.onDeleteNode(d.nodeId);
            }}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-red-500"
            title="Delete video"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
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

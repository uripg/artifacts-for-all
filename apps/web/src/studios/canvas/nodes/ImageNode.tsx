import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Image as ImageIcon, Maximize2, Trash2 } from 'lucide-react';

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
  const src = `/a/${d.artifactId}/assets/${d.assetId}`;
  const label = d.title || d.alt || 'Image';

  return (
    <div
      className={`flex h-full w-full flex-col overflow-hidden rounded-xl border bg-white shadow-lg dark:bg-zinc-900 ${
        selected
          ? 'border-indigo-500 ring-2 ring-indigo-500/30'
          : 'border-zinc-200 dark:border-zinc-800'
      }`}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={160}
        minHeight={120}
        lineClassName="border-indigo-500"
        handleClassName="h-2.5 w-2.5 rounded-full bg-indigo-500 border border-white"
      />
      <div className="flex h-8 shrink-0 items-center justify-between border-b border-zinc-200 bg-zinc-50 px-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
        <span className="flex min-w-0 items-center gap-1.5 font-medium">
          <ImageIcon className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
          <span className="truncate">{label}</span>
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={(e) => {
              e.stopPropagation();
              d.onPreviewImage(src, label);
            }}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            title="Preview"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
          {d.canEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                d.onDeleteNode(d.nodeId);
              }}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-red-500 dark:hover:bg-zinc-800"
              title="Delete image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="relative flex-1 overflow-hidden bg-zinc-950/20">
        <img
          src={src}
          alt={d.alt || label}
          className="h-full w-full object-contain select-none"
          draggable={false}
        />
      </div>

      {d.caption && (
        <div className="border-t border-zinc-200 px-2.5 py-1.5 text-[11px] text-zinc-500 dark:border-zinc-800">
          {d.caption}
        </div>
      )}

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

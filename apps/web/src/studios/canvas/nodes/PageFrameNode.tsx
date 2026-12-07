import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Trash2 } from 'lucide-react';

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
      className={`group relative h-full w-full rounded-2xl border-2 border-dashed transition ${
        selected
          ? 'border-indigo-500 bg-indigo-500/[0.03]'
          : 'border-zinc-300 bg-zinc-100/40 dark:border-zinc-700/80 dark:bg-zinc-900/25'
      }`}
      style={d.background ? { background: d.background } : undefined}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={320}
        minHeight={240}
        lineClassName="border-indigo-500"
        handleClassName="h-2.5 w-2.5 rounded-full bg-indigo-500 border border-white"
      />
      <div className="absolute -top-7 left-0 flex items-center gap-2 rounded-t-lg bg-zinc-200/90 px-2.5 py-1 text-xs font-semibold text-zinc-700 dark:bg-zinc-800/95 dark:text-zinc-200">
        <span>{d.title}</span>
        {d.canEdit && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              d.onDeletePage(d.pageId);
            }}
            className="opacity-0 transition group-hover:opacity-100 text-zinc-400 hover:text-red-500"
            title="Remove page frame"
          >
            <Trash2 className="h-3 w-3" />
          </button>
        )}
      </div>
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
}

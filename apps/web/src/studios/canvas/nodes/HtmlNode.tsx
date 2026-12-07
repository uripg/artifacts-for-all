import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import type { HtmlViewport } from '@afa/shared';
import {
  Code2,
  Globe,
  Maximize2,
  Monitor,
  MousePointerClick,
  Move,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';

export interface HtmlNodeData extends Record<string, unknown> {
  artifactId: string;
  nodeId: string;
  title: string;
  html: string;
  viewport?: HtmlViewport;
  sandboxOrigin: string;
  canEdit: boolean;
  onEditHtml: (nodeId: string) => void;
  onFullscreen: (nodeId: string) => void;
  onChangeViewport: (nodeId: string, viewport: HtmlViewport, width: number, height: number) => void;
  onDeleteNode: (nodeId: string) => void;
}

function hashString(str: string): string {
  let h = 5381;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33) ^ str.charCodeAt(i);
  }
  return (h >>> 0).toString(36);
}

export function HtmlNode({ data, selected }: NodeProps) {
  const d = data as HtmlNodeData;
  const [interact, setInteract] = useState(false);

  const iframeSrc = `${d.sandboxOrigin}/render/${d.artifactId}/${encodeURIComponent(d.nodeId)}?h=${hashString(d.html)}`;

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
        minWidth={280}
        minHeight={220}
        lineClassName="border-indigo-500"
        handleClassName="h-2.5 w-2.5 rounded-full bg-indigo-500 border border-white"
      />

      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-2.5 text-xs dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex min-w-0 items-center gap-1.5 font-medium text-zinc-700 dark:text-zinc-200">
          <Globe className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
          <span className="truncate">{d.title}</span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {d.canEdit && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  d.onChangeViewport(d.nodeId, 'desktop', 1280, 800);
                }}
                className={`rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800 ${
                  d.viewport === 'desktop' ? 'text-indigo-500' : 'text-zinc-400'
                }`}
                title="Desktop 1280x800"
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  d.onChangeViewport(d.nodeId, 'tablet', 768, 1024);
                }}
                className={`rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800 ${
                  d.viewport === 'tablet' ? 'text-indigo-500' : 'text-zinc-400'
                }`}
                title="Tablet 768x1024"
              >
                <Tablet className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  d.onChangeViewport(d.nodeId, 'mobile', 390, 844);
                }}
                className={`rounded p-1 hover:bg-zinc-200 dark:hover:bg-zinc-800 ${
                  d.viewport === 'mobile' ? 'text-indigo-500' : 'text-zinc-400'
                }`}
                title="Mobile 390x844"
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>
            </>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              setInteract((v) => !v);
            }}
            className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium ${
              interact
                ? 'bg-emerald-500/15 text-emerald-500'
                : 'bg-zinc-200/80 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300'
            }`}
            title={interact ? 'Switch to Move mode' : 'Switch to Interact mode'}
          >
            {interact ? (
              <>
                <MousePointerClick className="h-3 w-3" /> Interact
              </>
            ) : (
              <>
                <Move className="h-3 w-3" /> Move
              </>
            )}
          </button>

          {d.canEdit && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                d.onEditHtml(d.nodeId);
              }}
              className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              title="Edit HTML source"
            >
              <Code2 className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            onClick={(e) => {
              e.stopPropagation();
              d.onFullscreen(d.nodeId);
            }}
            className="rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            title="Fullscreen preview"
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
              title="Delete node"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="relative flex-1 bg-white">
        <iframe
          key={iframeSrc}
          src={iframeSrc}
          title={d.title}
          sandbox="allow-scripts allow-forms allow-popups allow-modals"
          className="h-full w-full border-0"
        />
        {!interact && (
          <div
            onDoubleClick={() => setInteract(true)}
            className="nodrag-disabled absolute inset-0 cursor-grab bg-transparent"
            title="Move mode (double-click or click Move/Interact to interact with HTML)"
          />
        )}
      </div>

      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />
    </div>
  );
}

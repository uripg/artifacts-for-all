import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import type { HtmlViewport } from '@afa/shared';
import { withRenderToken } from '../../../lib/renderToken.js';
import {
  Code2Icon,
  GlobeIcon,
  Maximize2Icon,
  MonitorIcon,
  MousePointerClickIcon,
  MoveIcon,
  SmartphoneIcon,
  TabletIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';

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

  const iframeSrc = withRenderToken(
    `${d.sandboxOrigin}/render/${d.artifactId}/${encodeURIComponent(d.nodeId)}?h=${hashString(d.html)}`,
    d.artifactId,
  );

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-border bg-card text-card-foreground',
        selected ? 'border-primary ring-2 ring-primary/30' : 'border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={280}
        minHeight={220}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />

      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted/40 px-2.5 text-xs">
        <div className="flex min-w-0 items-center gap-1.5 font-medium text-card-foreground">
          <GlobeIcon className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">{d.title}</span>
        </div>

        <div className="flex shrink-0 items-center gap-0.5">
          {d.canEdit && (
            <>
              <Button
                type="button"
                variant={d.viewport === 'desktop' ? 'secondary' : 'ghost'}
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  d.onChangeViewport(d.nodeId, 'desktop', 1280, 800);
                }}
                title="Desktop 1280x800"
              >
                <MonitorIcon />
              </Button>
              <Button
                type="button"
                variant={d.viewport === 'tablet' ? 'secondary' : 'ghost'}
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  d.onChangeViewport(d.nodeId, 'tablet', 768, 1024);
                }}
                title="Tablet 768x1024"
              >
                <TabletIcon />
              </Button>
              <Button
                type="button"
                variant={d.viewport === 'mobile' ? 'secondary' : 'ghost'}
                size="icon-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  d.onChangeViewport(d.nodeId, 'mobile', 390, 844);
                }}
                title="Mobile 390x844"
              >
                <SmartphoneIcon />
              </Button>
            </>
          )}

          <Button
            type="button"
            variant={interact ? 'secondary' : 'outline'}
            size="xs"
            onClick={(e) => {
              e.stopPropagation();
              setInteract((v) => !v);
            }}
            className={cn('h-6 rounded-lg px-1.5 text-[11px]', interact && 'text-emerald-500')}
            title={interact ? 'Switch to Move mode' : 'Switch to Interact mode'}
          >
            {interact ? (
              <>
                <MousePointerClickIcon data-icon="inline-start" /> Interact
              </>
            ) : (
              <>
                <MoveIcon data-icon="inline-start" /> Move
              </>
            )}
          </Button>

          {d.canEdit && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              onClick={(e) => {
                e.stopPropagation();
                d.onEditHtml(d.nodeId);
              }}
              title="Edit HTML source"
            >
              <Code2Icon />
            </Button>
          )}

          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={(e) => {
              e.stopPropagation();
              d.onFullscreen(d.nodeId);
            }}
            title="Fullscreen preview"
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
              title="Delete node"
            >
              <Trash2Icon />
            </Button>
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

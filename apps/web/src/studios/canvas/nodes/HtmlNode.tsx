import { useCallback, useRef, useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import type { HtmlViewport } from '@afa/shared';
import { withRenderToken } from '../../../lib/renderToken.js';
import { usePicker, useEditInPlace, type InPlaceMessage, type Picked } from '../../../lib/picker.js';
import { usePageRuntime } from '../../../lib/pageRuntime.js';
import {
  Code2Icon,
  CrosshairIcon,
  PencilIcon,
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
  onPick?: (nodeId: string, picked: Picked) => void;
  onEditInPlace?: (nodeId: string, m: InPlaceMessage) => string | null;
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
  const iframeRef = useRef<HTMLIFrameElement>(null);
  usePageRuntime(iframeRef, `node-${d.nodeId}`, { nodeId: d.nodeId });
  const onInPlace = useCallback((m: InPlaceMessage) => d.onEditInPlace?.(d.nodeId, m) ?? 'Editing is off.', [d]);
  const inPlace = useEditInPlace(iframeRef, onInPlace);
  const onPicked = useCallback((p: Picked) => d.onPick?.(d.nodeId, p), [d]);
  // Picker keys go to the selected HTML node only.
  const picker = usePicker(iframeRef, onPicked, {
    keys: Boolean(selected && d.onPick),
    onPickingChange: (on) => on && inPlace.active && inPlace.setEditing(false), // never both on
    onEdit: d.canEdit && d.onEditInPlace ? inPlace.editPicked : undefined,
  });
  // Picking and editing need clicks to reach the page, only while they last.
  const live = interact || picker.active || inPlace.active;

  const iframeSrc = withRenderToken(
    `${d.sandboxOrigin}/render/${d.artifactId}/${encodeURIComponent(d.nodeId)}?h=${hashString(d.html)}`,
    d.artifactId,
  );

  return (
    <div
      className={cn(
        'flex h-full w-full flex-col overflow-hidden rounded-[16px] border-[1.5px] bg-background text-card-foreground dark:bg-card',
        selected ? 'border-foreground ring-[3px] ring-dot-on ring-offset-2 ring-offset-background' : 'border-foreground/80 dark:border-border',
      )}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={280}
        minHeight={220}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />

      <div className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-dotted border-border px-3 font-mono text-[11px] font-bold">
        <div className="flex min-w-0 items-center gap-1.5 text-card-foreground">
          <span className="size-2 shrink-0 rounded-full bg-warn-dot dark:bg-cta" aria-hidden="true" />
          <span className="shrink-0 uppercase">HTML</span>
          <span className="text-muted-foreground">·</span>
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

          {d.canEdit && d.onEditInPlace && (
            <Button
              type="button"
              variant={inPlace.active ? 'secondary' : 'ghost'}
              size="icon-xs"
              aria-pressed={inPlace.active}
              onClick={(e) => {
                e.stopPropagation();
                if (!inPlace.active && picker.active) picker.setPicking(false);
                inPlace.setEditing(!inPlace.active);
              }}
              title={inPlace.active ? 'Done editing text' : 'Edit text on the page'}
            >
              <PencilIcon />
            </Button>
          )}

          {d.onPick && (
            <Button
              type="button"
              variant={picker.active ? 'secondary' : 'ghost'}
              size="icon-xs"
              aria-pressed={picker.active}
              onClick={(e) => {
                e.stopPropagation();
                if (!picker.active && inPlace.active) inPlace.setEditing(false);
                picker.setPicking(!picker.active);
              }}
              title={picker.active ? 'Cancel picking' : 'Pick an element to comment on'}
            >
              <CrosshairIcon />
            </Button>
          )}

          <Button
            type="button"
            variant={live ? 'secondary' : 'outline'}
            size="xs"
            onClick={(e) => {
              e.stopPropagation();
              // Move mode also ends picking and editing, which would otherwise keep the page live.
              if (picker.active) picker.setPicking(false);
              if (inPlace.active) inPlace.setEditing(false);
              setInteract(!live);
            }}
            className={cn('h-6 rounded-lg px-1.5 text-[11px]', live && 'text-foreground')}
            title={live ? 'Switch to Move mode' : 'Switch to Interact mode'}
          >
            {live ? (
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
          ref={iframeRef}
          key={iframeSrc}
          src={iframeSrc}
          title={d.title}
          sandbox="allow-scripts allow-forms allow-popups allow-modals"
          className="h-full w-full border-0"
        />
        {!live && (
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

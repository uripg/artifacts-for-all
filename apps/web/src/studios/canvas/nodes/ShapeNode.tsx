import { useState } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import type { ShapeKind } from '@afa/shared';
import {
  CpuIcon,
  DatabaseIcon,
  DiamondIcon,
  GlobeIcon,
  LayersIcon,
  LayoutGridIcon,
  ServerIcon,
  StickyNoteIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export interface ShapeNodeData extends Record<string, unknown> {
  nodeId: string;
  label: string;
  subtitle?: string;
  shape: ShapeKind;
  color?: string;
  badge?: string;
  fields?: string[];
  canEdit: boolean;
  onRename: (nodeId: string, label: string) => void;
  onDeleteNode: (nodeId: string) => void;
}

const ICONS: Record<ShapeKind, typeof ServerIcon> = {
  service: ServerIcon,
  database: DatabaseIcon,
  queue: LayersIcon,
  client: GlobeIcon,
  worker: CpuIcon,
  group: LayoutGridIcon,
  note: StickyNoteIcon,
  decision: DiamondIcon,
};

/** A diagram box: an icon for what it is, a label, and optional subtitle, badge and fields. */
export function ShapeNode({ data, selected }: NodeProps) {
  const d = data as ShapeNodeData;
  const Icon = ICONS[d.shape] ?? ServerIcon;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(d.label);
  const commit = () => {
    setEditing(false);
    const next = draft.trim();
    if (next && next !== d.label) d.onRename(d.nodeId, next);
    else setDraft(d.label);
  };
  return (
    <div
      className={cn(
        'group flex h-full w-full flex-col justify-center gap-1 rounded-[12px] border-[1.5px] bg-card px-3.5 py-2.5 text-card-foreground',
        d.shape === 'group' && 'border-dashed bg-transparent',
        selected ? 'border-foreground ring-[3px] ring-dot-on ring-offset-2 ring-offset-background' : 'border-foreground/80 dark:border-border',
      )}
      style={d.color ? { borderColor: d.color } : undefined}
      onDoubleClick={() => d.canEdit && setEditing(true)}
    >
      <NodeResizer
        isVisible={Boolean(selected && d.canEdit)}
        minWidth={120}
        minHeight={56}
        lineClassName="border-primary"
        handleClassName="size-2.5 rounded-full bg-primary border border-background"
      />
      <Handle type="target" position={Position.Left} />
      <Handle type="target" position={Position.Top} id="top" />
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        {editing ? (
          <Input
            autoFocus
            value={draft}
            aria-label="Shape label"
            className="nodrag h-7 text-sm"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              if (e.key === 'Escape') {
                setDraft(d.label);
                setEditing(false);
              }
            }}
          />
        ) : (
          <span className="truncate text-sm font-semibold">{d.label}</span>
        )}
        {d.badge && (
          <span className="ml-auto shrink-0 rounded-full border border-border px-1.5 font-mono text-[10px] uppercase text-muted-foreground">
            {d.badge}
          </span>
        )}
        {d.canEdit && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            className={cn('shrink-0 opacity-0 group-hover:opacity-100 hover:text-destructive', !d.badge && 'ml-auto')}
            onClick={(e) => {
              e.stopPropagation();
              d.onDeleteNode(d.nodeId);
            }}
            title="Delete shape"
          >
            <Trash2Icon />
          </Button>
        )}
      </div>
      {d.subtitle && <span className="truncate text-xs text-muted-foreground">{d.subtitle}</span>}
      {d.fields?.length ? (
        <ul className="mt-1 border-t border-dotted border-border pt-1 font-mono text-[11px] text-muted-foreground">
          {d.fields.map((f) => (
            <li key={f} className="truncate">
              {f}
            </li>
          ))}
        </ul>
      ) : null}
      <Handle type="source" position={Position.Right} />
      <Handle type="source" position={Position.Bottom} id="bottom" />
    </div>
  );
}

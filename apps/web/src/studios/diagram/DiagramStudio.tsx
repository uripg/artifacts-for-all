import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  type Edge,
  Handle,
  MarkerType,
  MiniMap,
  type Node,
  type NodeChange,
  type NodeProps,
  Panel,
  Position,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useViewport,
} from '@xyflow/react';
import type {
  CommentAnchor,
  DiagramData,
  DiagramEdge,
  DiagramNode,
  PeerPresence,
} from '@afa/shared';
import {
  ArrowLeftRightIcon,
  CopyIcon,
  CpuIcon,
  DatabaseIcon,
  DiamondIcon,
  GlobeIcon,
  LayersIcon,
  LayoutGridIcon,
  Maximize2Icon,
  MessageSquareIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SaveIcon,
  ServerIcon,
  SkipBackIcon,
  SkipForwardIcon,
  StickyNoteIcon,
  Trash2Icon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field, FieldLabel } from '@/components/ui/field';
import { useFlowViewKeys } from '../../lib/viewKeys.js';
import { useSelectionCommands } from '../../lib/selectionKeys.js';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';

interface DiagramStudioProps {
  data: DiagramData;
  canEdit: boolean;
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: DiagramData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onCursorMove?: (pos: { x: number; y: number }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

interface DiagramNodePayload extends Record<string, unknown> {
  diagramNode: DiagramNode;
  highlighted: boolean;
  dimmed: boolean;
}

const NODE_ICONS: Record<DiagramNode['kind'], typeof ServerIcon> = {
  service: ServerIcon,
  database: DatabaseIcon,
  queue: LayersIcon,
  client: GlobeIcon,
  worker: CpuIcon,
  group: LayoutGridIcon,
  note: StickyNoteIcon,
  decision: DiamondIcon,
};

function DiagramNodeCard({ data, selected }: NodeProps<Node<DiagramNodePayload>>) {
  const dn = data.diagramNode;
  const Icon = NODE_ICONS[dn.kind] || ServerIcon;
  return (
    <div
      className={cn(
        'min-w-44 rounded-[12px] border border-border bg-card px-3.5 py-2.5 text-card-foreground transition-all',
        selected && 'border-foreground ring-2 ring-foreground/20',
        data.highlighted && 'border-cta shadow-sm ring-2 ring-cta/40',
        data.dimmed && 'opacity-45',
      )}
    >
      <Handle type="target" position={Position.Left} className="size-2 bg-primary" />
      <Handle type="target" position={Position.Top} className="size-2 bg-primary" id="top" />

      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-xl bg-muted text-primary">
            <Icon className="size-3.5" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold">{dn.label}</div>
            {dn.subtitle && (
              <div className="truncate text-[10px] text-muted-foreground">{dn.subtitle}</div>
            )}
          </div>
        </div>
        {dn.badge && (
          <Badge variant="secondary" className="h-4 shrink-0 px-1.5 text-[9px] uppercase">
            {dn.badge}
          </Badge>
        )}
      </div>

      {dn.fields && dn.fields.length > 0 && (
        <div className="mt-2 flex flex-col gap-0.5 border-t border-border/70 pt-1.5 font-mono text-[10px] text-muted-foreground">
          {dn.fields.map((f) => (
            <div key={f} className="truncate">
              · {f}
            </div>
          ))}
        </div>
      )}

      <Handle type="source" position={Position.Right} className="size-2 bg-primary" />
      <Handle type="source" position={Position.Bottom} className="size-2 bg-primary" id="bottom" />
    </div>
  );
}

const nodeTypes = { diagram: DiagramNodeCard };

function RemoteCursors({ peers }: { peers: PeerPresence[] }) {
  const { x, y, zoom } = useViewport();
  const withCursor = peers.filter((p) => p.cursor);
  if (withCursor.length === 0) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {withCursor.map((peer) => {
        const sx = peer.cursor!.x * zoom + x;
        const sy = peer.cursor!.y * zoom + y;
        return (
          <div
            key={peer.clientId}
            className="afa-diagram-cursor absolute top-0 left-0 flex items-center gap-1 transition-transform duration-75"
            style={{ transform: `translate3d(${sx}px, ${sy}px, 0)` }}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M2 2L14 7L8 9L6 14L2 2Z"
                fill={peer.color}
                stroke="white"
                strokeWidth="1.2"
              />
            </svg>
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-medium text-white shadow"
              style={{ backgroundColor: peer.color }}
            >
              {peer.name}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function autoLayoutNodes(
  nodes: DiagramNode[],
  edges: DiagramEdge[],
  direction: 'LR' | 'TB',
): DiagramNode[] {
  const depth = new Map<string, number>();
  for (const n of nodes) depth.set(n.id, 0);
  for (let pass = 0; pass < nodes.length; pass++) {
    let changed = false;
    for (const e of edges) {
      const s = depth.get(e.source) ?? 0;
      const t = depth.get(e.target) ?? 0;
      if (s + 1 > t) {
        depth.set(e.target, s + 1);
        changed = true;
      }
    }
    if (!changed) break;
  }

  const byLayer = new Map<number, DiagramNode[]>();
  for (const n of nodes) {
    const l = depth.get(n.id) ?? 0;
    const list = byLayer.get(l) || [];
    list.push(n);
    byLayer.set(l, list);
  }

  const out: DiagramNode[] = [];
  for (const [layer, list] of byLayer.entries()) {
    list.forEach((n, idx) => {
      const gapPrimary = 300;
      const gapSecondary = 150;
      const offset = idx - (list.length - 1) / 2;
      out.push({
        ...n,
        x: direction === 'LR' ? 60 + layer * gapPrimary : 400 + offset * gapPrimary,
        y: direction === 'LR' ? 240 + offset * gapSecondary : 60 + layer * gapSecondary,
      });
    });
  }
  return out;
}

function DiagramCanvasInner({
  data,
  canEdit,
  peers,
  jumpAnchor,
  onChange,
  onCursorMove,
  onSelectionAnchorChange,
  onOpenComments,
}: DiagramStudioProps) {
  const rf = useReactFlow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [flowIdx, setFlowIdx] = useState<number>(-1);
  const [playing, setPlaying] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    nodeId?: string;
    edgeId?: string;
  } | null>(null);
  const [addNodeOpen, setAddNodeOpen] = useState(false);
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [newNodeKind, setNewNodeKind] = useState<DiagramNode['kind']>('service');
  const [newNodeSubtitle, setNewNodeSubtitle] = useState('');

  const activeFlow = flowIdx >= 0 ? data.flowSteps[flowIdx] || null : null;

  useEffect(() => {
    if (!playing || data.flowSteps.length === 0) return;
    const id = window.setInterval(() => {
      setFlowIdx((i) => (i + 1 >= data.flowSteps.length ? 0 : i + 1));
    }, 2200);
    return () => clearInterval(id);
  }, [playing, data.flowSteps.length]);

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    const { anchor } = jumpAnchor;
    if (anchor.nodeId) {
      const target = data.nodes.find((n) => n.id === anchor.nodeId);
      setSelectedNodeId(anchor.nodeId);
      setSelectedEdgeId(null);
      if (target) {
        rf.fitBounds(
          {
            x: target.x,
            y: target.y,
            width: target.width || 220,
            height: target.height || 90,
          },
          { padding: 0.35, duration: 350 },
        );
      }
    } else if (anchor.edgeId) {
      setSelectedEdgeId(anchor.edgeId);
      setSelectedNodeId(null);
    }
  }, [jumpAnchor, data.nodes, rf]);

  const rfNodes = useMemo<Node<DiagramNodePayload>[]>(() => {
    const activeSet = new Set(activeFlow?.activeNodeIds || []);
    return data.nodes.map((n) => ({
      id: n.id,
      type: 'diagram',
      position: { x: n.x, y: n.y },
      selected: n.id === selectedNodeId,
      data: {
        diagramNode: n,
        highlighted: Boolean(activeFlow && activeSet.has(n.id)),
        dimmed: Boolean(activeFlow && !activeSet.has(n.id)),
      },
    }));
  }, [data.nodes, selectedNodeId, activeFlow]);

  const rfEdges = useMemo<Edge[]>(() => {
    const activeSet = new Set(activeFlow?.activeEdgeIds || []);
    return data.edges.map((e) => {
      const active = Boolean(activeFlow && activeSet.has(e.id));
      return {
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.protocol ? `${e.label || ''} (${e.protocol})`.trim() : e.label,
        animated: Boolean(e.animated || active),
        selected: e.id === selectedEdgeId,
        labelStyle: {
          fill: 'var(--popover-foreground)',
          fontSize: 10,
          fontWeight: 500,
        },
        labelBgStyle: {
          fill: 'var(--popover)',
          fillOpacity: 0.94,
          stroke: 'var(--border)',
          strokeWidth: 1,
        },
        labelBgPadding: [6, 3] as [number, number],
        labelBgBorderRadius: 6,
        style: {
          stroke: active || e.id === selectedEdgeId ? 'var(--primary)' : 'var(--border)',
          strokeWidth: active ? 2.5 : 1.5,
          strokeDasharray: e.dashed ? '5 4' : undefined,
        },
        markerEnd: { type: MarkerType.ArrowClosed },
      };
    });
  }, [data.edges, selectedEdgeId, activeFlow]);

  const handleNodesChange = useCallback(
    (changes: NodeChange<Node<DiagramNodePayload>>[]) => {
      if (!canEdit) return;
      const moved = changes.filter(
        (c): c is Extract<NodeChange<Node<DiagramNodePayload>>, { type: 'position' }> =>
          c.type === 'position' && Boolean(c.position),
      );
      if (moved.length === 0) return;
      const posMap = new Map(moved.map((c) => [c.id, c.position!]));
      const nextNodes = data.nodes.map((n) => {
        const p = posMap.get(n.id);
        return p ? { ...n, x: Math.round(p.x), y: Math.round(p.y) } : n;
      });
      onChange({ ...data, nodes: nextNodes });
    },
    [canEdit, data, onChange],
  );

  const selectedNode = data.nodes.find((n) => n.id === selectedNodeId) || null;
  const selectedEdge = data.edges.find((e) => e.id === selectedEdgeId) || null;

  const selectNode = (n: DiagramNode | null) => {
    setSelectedNodeId(n?.id || null);
    setSelectedEdgeId(null);
    onSelectionAnchorChange?.(n ? { nodeId: n.id, x: n.x, y: n.y, label: n.label } : null);
  };

  const selectEdge = (e: DiagramEdge | null) => {
    setSelectedEdgeId(e?.id || null);
    setSelectedNodeId(null);
    onSelectionAnchorChange?.(
      e ? { edgeId: e.id, label: e.label || `${e.source} → ${e.target}` } : null,
    );
  };

  const handleDeleteSelection = () => {
    if (!canEdit) return;
    if (selectedNode) {
      onChange(
        {
          ...data,
          nodes: data.nodes.filter((n) => n.id !== selectedNode.id),
          edges: data.edges.filter(
            (e) => e.source !== selectedNode.id && e.target !== selectedNode.id,
          ),
        },
        { checkpoint: true, message: `Deleted node ${selectedNode.label}` },
      );
      selectNode(null);
    } else if (selectedEdge) {
      onChange(
        { ...data, edges: data.edges.filter((e) => e.id !== selectedEdge.id) },
        { checkpoint: true, message: 'Deleted diagram edge' },
      );
      selectEdge(null);
    }
  };

  const handleAddNode = () => {
    const label = newNodeLabel.trim() || 'New Service';
    const node: DiagramNode = {
      id: `node-${Date.now().toString(36)}`,
      label,
      subtitle: newNodeSubtitle.trim() || undefined,
      kind: newNodeKind,
      x: 180 + (data.nodes.length % 4) * 260,
      y: 120 + Math.floor(data.nodes.length / 4) * 140,
      badge: newNodeKind,
    };
    onChange(
      { ...data, nodes: [...data.nodes, node] },
      { checkpoint: true, message: `Added diagram node ${label}` },
    );
    setNewNodeLabel('');
    setNewNodeSubtitle('');
    setAddNodeOpen(false);
  };

  // Keys (T-049/T-050), as on the canvas: zoom and fit, Escape, Delete, duplicate, arrows nudge, Tab steps.
  useFlowViewKeys(
    rf,
    selectedNode
      ? () => rf.fitBounds({ x: selectedNode.x, y: selectedNode.y, width: selectedNode.width || 220, height: selectedNode.height || 90 }, { padding: 0.35, duration: 350 })
      : undefined,
  );
  useSelectionCommands({
    enabled: canEdit,
    hasSelection: Boolean(selectedNode || selectedEdge),
    clear: () => selectNode(null),
    remove: handleDeleteSelection,
    duplicate: () => {
      if (!selectedNode) return;
      const copy: DiagramNode = { ...selectedNode, id: `node-${Date.now().toString(36)}`, x: selectedNode.x + 40, y: selectedNode.y + 40 };
      onChange({ ...data, nodes: [...data.nodes, copy] }, { checkpoint: true, message: `Duplicated ${selectedNode.label}` });
      selectNode(copy);
    },
    nudge: (dx, dy) => {
      if (!selectedNode) return;
      onChange({ ...data, nodes: data.nodes.map((n) => (n.id === selectedNode.id ? { ...n, x: n.x + dx, y: n.y + dy } : n)) });
    },
    step: (dir) => {
      if (!data.nodes.length) return;
      const at = data.nodes.findIndex((n) => n.id === selectedNodeId);
      selectNode(data.nodes[(at + dir + data.nodes.length) % data.nodes.length]!);
    },
  });

  const buildMenuItems = (): ContextMenuEntry[] => {
    const label = selectedNode
      ? selectedNode.label
      : selectedEdge
        ? selectedEdge.label || `${selectedEdge.source} → ${selectedEdge.target}`
        : 'Diagram';
    return [
      {
        label: `Comment on ${label}`,
        icon: <MessageSquareIcon className="size-3.5 text-primary" />,
        onSelect: () => {
          if (!selectedNode && !selectedEdge) {
            onSelectionAnchorChange?.({ label: 'System Diagram' });
          }
          onOpenComments?.();
        },
      },
      ...(selectedNode
        ? [
            {
              label: 'Zoom to Node',
              icon: <Maximize2Icon className="size-3.5 text-muted-foreground" />,
              onSelect: () =>
                rf.fitBounds(
                  { x: selectedNode.x, y: selectedNode.y, width: 240, height: 100 },
                  { padding: 0.35, duration: 350 },
                ),
            },
          ]
        : []),
      ...(canEdit && (selectedNode || selectedEdge)
        ? [
            { type: 'separator' } as const,
            {
              label: 'Delete Selected',
              icon: <Trash2Icon className="size-3.5" />,
              danger: true,
              onSelect: handleDeleteSelection,
            },
          ]
        : []),
    ];
  };

  return (
    <div
      ref={wrapperRef}
      className="relative h-full w-full bg-background"
      onPointerMove={(e) => {
        if (!onCursorMove || !wrapperRef.current) return;
        const rect = wrapperRef.current.getBoundingClientRect();
        const pt = rf.screenToFlowPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
        onCursorMove({ x: Math.round(pt.x), y: Math.round(pt.y) });
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({
          x: e.clientX,
          y: e.clientY,
          nodeId: selectedNodeId || undefined,
          edgeId: selectedEdgeId || undefined,
        });
      }}
    >
      <ReactFlow
        nodes={rfNodes}
        edges={rfEdges}
        disableKeyboardA11y // arrows nudge through the app's keys; React Flow's own would move nodes twice
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onNodeClick={(_e, n) => {
          const dn = data.nodes.find((x) => x.id === n.id) || null;
          selectNode(dn);
        }}
        onNodeContextMenu={(e, n) => {
          e.preventDefault();
          e.stopPropagation();
          const dn = data.nodes.find((x) => x.id === n.id) || null;
          selectNode(dn);
          setContextMenu({ x: e.clientX, y: e.clientY, nodeId: n.id });
        }}
        onEdgeClick={(_e, edge) => {
          const de = data.edges.find((x) => x.id === edge.id) || null;
          selectEdge(de);
        }}
        onConnect={(params) => {
          if (!canEdit || !params.source || !params.target) return;
          const nextEdge: DiagramEdge = {
            id: `edge-${Date.now().toString(36)}`,
            source: params.source,
            target: params.target,
          };
          onChange(
            { ...data, edges: [...data.edges, nextEdge] },
            { checkpoint: true, message: 'Connected diagram nodes' },
          );
        }}
        onPaneClick={() => {
          selectNode(null);
        }}
        fitView
        nodesDraggable={canEdit}
        nodesConnectable={canEdit}
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
        <Controls />
        <MiniMap zoomable pannable />

        {/* Top-left layout & edit tools */}
        <Panel position="top-left">
          <div className="flex items-center gap-1.5 rounded-[8px] border border-border bg-popover/95 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur">
            <Badge variant="outline" className="uppercase text-[10px]">
              {data.diagramKind}
            </Badge>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                const laidOut = autoLayoutNodes(data.nodes, data.edges, data.direction);
                if (canEdit) {
                  onChange(
                    { ...data, nodes: laidOut },
                    { checkpoint: true, message: 'Auto-layouted diagram' },
                  );
                }
                setTimeout(() => rf.fitView({ padding: 0.2, duration: 300 }), 40);
              }}
            >
              <LayoutGridIcon data-icon="inline-start" />
              Auto-Layout
            </Button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => {
                const nextDir = data.direction === 'LR' ? 'TB' : 'LR';
                const laidOut = autoLayoutNodes(data.nodes, data.edges, nextDir);
                if (canEdit) {
                  onChange(
                    { ...data, direction: nextDir, nodes: laidOut },
                    { checkpoint: true, message: `Direction -> ${nextDir}` },
                  );
                }
                setTimeout(() => rf.fitView({ padding: 0.2, duration: 300 }), 40);
              }}
            >
              <ArrowLeftRightIcon data-icon="inline-start" />
              {data.direction}
            </Button>
            {canEdit && (
              <>
                <Button type="button" variant="outline" size="xs" onClick={() => setAddNodeOpen(true)}>
                  <PlusIcon data-icon="inline-start" />
                  Node
                </Button>
                <Button
                  type="button"
                  variant="cta"
                  size="xs"
                  onClick={() => onChange(data, { checkpoint: true, message: 'Saved diagram' })}
                >
                  <SaveIcon data-icon="inline-start" />
                  Save Version
                </Button>
              </>
            )}
          </div>
        </Panel>

        {/* Top-center Selection Action Bar */}
        {(selectedNode || selectedEdge) && (
          <Panel position="top-center">
            <SelectionActionBar className="afa-diagram-selection-actions">
              <Badge variant="secondary" className="max-w-44 justify-start">
                <span className="truncate">
                  {selectedNode
                    ? selectedNode.label
                    : selectedEdge?.label || `${selectedEdge?.source} → ${selectedEdge?.target}`}
                </span>
              </Badge>
              <SelectionActionButton
                icon={<MessageSquareIcon className="size-3 text-primary" />}
                label="Comment"
                onClick={() => onOpenComments?.()}
              />
              <SelectionActionButton
                icon={<CopyIcon className="size-3 text-muted-foreground" />}
                label="Copy ID"
                onClick={() =>
                  void navigator.clipboard.writeText(selectedNode?.id || selectedEdge?.id || '')
                }
              />
              {canEdit && (
                <SelectionActionButton
                  icon={<Trash2Icon className="size-3" />}
                  label="Delete"
                  danger
                  onClick={handleDeleteSelection}
                />
              )}
            </SelectionActionBar>
          </Panel>
        )}

        {/* Bottom-center Play Flow Walkthrough Bar */}
        {data.flowSteps.length > 0 && (
          <Panel position="bottom-center">
            <div className="flex max-w-xl flex-col gap-1.5 rounded-[12px] border border-border bg-popover/95 p-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.55)] backdrop-blur">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() =>
                      setFlowIdx((i) =>
                        i <= 0 ? data.flowSteps.length - 1 : i - 1,
                      )
                    }
                    aria-label="Previous flow step"
                  >
                    <SkipBackIcon />
                  </Button>
                  <Button
                    type="button"
                    variant={playing || flowIdx >= 0 ? 'default' : 'outline'}
                    size="xs"
                    onClick={() => {
                      if (flowIdx < 0) setFlowIdx(0);
                      setPlaying((p) => !p);
                    }}
                  >
                    {playing ? (
                      <PauseIcon data-icon="inline-start" />
                    ) : (
                      <PlayIcon data-icon="inline-start" />
                    )}
                    {playing ? 'Pause' : flowIdx >= 0 ? 'Resume Flow' : 'Play Flow'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-xs"
                    onClick={() =>
                      setFlowIdx((i) =>
                        i + 1 >= data.flowSteps.length ? 0 : i + 1,
                      )
                    }
                    aria-label="Next flow step"
                  >
                    <SkipForwardIcon />
                  </Button>
                  {flowIdx >= 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        setPlaying(false);
                        setFlowIdx(-1);
                      }}
                    >
                      Reset
                    </Button>
                  )}
                </div>
                <Badge variant="secondary" className="text-[10px]">
                  {flowIdx >= 0 ? `${flowIdx + 1} / ${data.flowSteps.length}` : `${data.flowSteps.length} steps`}
                </Badge>
              </div>
              {activeFlow && (
                <div className="px-1 text-xs">
                  <div className="font-semibold">{activeFlow.title}</div>
                  <div className="text-[11px] text-muted-foreground">
                    {activeFlow.description}
                  </div>
                </div>
              )}
            </div>
          </Panel>
        )}
      </ReactFlow>

      <RemoteCursors peers={peers} />

      <Dialog open={addNodeOpen} onOpenChange={setAddNodeOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Diagram Node</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Label</FieldLabel>
              <Input
                value={newNodeLabel}
                onChange={(e) => setNewNodeLabel(e.target.value)}
                placeholder="e.g. Queue Consumer"
              />
            </Field>
            <Field>
              <FieldLabel>Kind</FieldLabel>
              <Select
                value={newNodeKind}
                onValueChange={(v) => setNewNodeKind(v as DiagramNode['kind'])}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="service">Service</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="queue">Queue / Stream</SelectItem>
                    <SelectItem value="worker">Worker</SelectItem>
                    <SelectItem value="client">Client</SelectItem>
                    <SelectItem value="decision">Decision</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Subtitle (optional)</FieldLabel>
              <Input
                value={newNodeSubtitle}
                onChange={(e) => setNewNodeSubtitle(e.target.value)}
                placeholder="e.g. Cloudflare Queue + DO"
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddNodeOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddNode}>Add Node</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

export function DiagramStudio(props: DiagramStudioProps) {
  return (
    <ReactFlowProvider>
      <DiagramCanvasInner {...props} />
    </ReactFlowProvider>
  );
}

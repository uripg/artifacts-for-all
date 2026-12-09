import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Background,
  BackgroundVariant,
  type Connection,
  Controls,
  type Edge,
  MiniMap,
  type Node,
  type NodeChange,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  applyNodeChanges,
  useReactFlow,
  useViewport,
} from '@xyflow/react';
import { CanvasNodeSchema } from '@afa/shared';
import type {
  ArtifactType,
  CanvasData,
  CanvasNode,
  CanvasPage,
  CommentAnchor,
  HtmlViewport,
  PeerPresence,
} from '@afa/shared';
import {
  ArrowUp,
  Code,
  Copy,
  ExternalLink,
  FileText,
  Frame,
  Globe,
  ImagePlus,
  Layers,
  LayoutGrid,
  Maximize2,
  MessageSquare,
  MousePointer2,
  PanelLeft,
  Pencil,
  Save,
  Shapes,
  Workflow,
  Trash2,
  X,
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
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { CodeEditor } from '@/components/code/CodeEditor';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import {
  createCanvasSubArtifact,
  getArtifact,
  getCanvasSubSecrets,
  uploadAsset,
} from '../../lib/api.js';
import { resolveClientSandboxOrigin } from '../../lib/origin.js';
import { withRenderToken } from '../../lib/renderToken.js';
import { PageFrameNode } from './nodes/PageFrameNode.js';
import { HtmlNode } from './nodes/HtmlNode.js';
import { ImageNode } from './nodes/ImageNode.js';
import { VideoNode } from './nodes/VideoNode.js';
import { MarkdownNode } from './nodes/MarkdownNode.js';
import { ShapeNode } from './nodes/ShapeNode.js';
import { CodeNode } from './nodes/CodeNode.js';
import { ARTIFACT_TYPE_CATALOG, ArtifactNode } from './nodes/ArtifactNode.js';
import { DotIcon } from '@/components/brand/dots';
import { editSource, pickedAnchor, type InPlaceMessage, type Picked } from '../../lib/picker.js';
import { freshCopies, readClip, shiftOrder, writeClip } from '../../lib/clipboard.js';
import { useFlowViewKeys } from '../../lib/viewKeys.js';
import { useSelectionCommands } from '../../lib/selectionKeys.js';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { KeyHint } from '../../components/CommandCenter.js';

export interface JumpAnchorTarget {
  anchor: CommentAnchor;
  seq: number;
}

interface CanvasStudioProps {
  artifactId: string;
  data: CanvasData;
  canEdit: boolean;
  editSecret: string | null;
  peers: PeerPresence[];
  jumpAnchor?: JumpAnchorTarget | null;
  onChange: (nextData: CanvasData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onCursorMove?: (cursor: { x: number; y: number }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

const NODE_TYPES = {
  page: PageFrameNode,
  html: HtmlNode,
  image: ImageNode,
  video: VideoNode,
  markdown: MarkdownNode,
  code: CodeNode,
  shape: ShapeNode,
  artifact: ArtifactNode,
};

function isNodeInsidePage(node: CanvasNode, page: CanvasPage): boolean {
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  return (
    cx >= page.x &&
    cx <= page.x + page.width &&
    cy >= page.y &&
    cy <= page.y + page.height
  );
}

function RemoteCursors({ peers }: { peers: PeerPresence[] }) {
  const { x, y, zoom } = useViewport();
  const withCursor = peers.filter((p) => p.cursor);
  if (withCursor.length === 0) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {withCursor.map((peer) => {
        const sx = peer.cursor!.x * zoom + x;
        const sy = peer.cursor!.y * zoom + y;
        return (
          <div
            key={peer.clientId}
            className="absolute flex items-center gap-1 transition-transform duration-75"
            style={{ transform: `translate(${sx}px, ${sy}px)` }}
          >
            <MousePointer2
              className="h-4 w-4 drop-shadow"
              style={{ color: peer.color, fill: peer.color }}
            />
            <span
              className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow"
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

function CanvasInner({
  artifactId,
  data,
  canEdit,
  editSecret,
  peers,
  jumpAnchor,
  onChange,
  onCursorMove,
  onSelectionAnchorChange,
  onOpenComments,
}: CanvasStudioProps) {
  const rf = useReactFlow();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(() => typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [editingHtmlNode, setEditingHtmlNode] = useState<{
    id: string;
    title: string;
    html: string;
  } | null>(null);
  const [fullscreenNodeId, setFullscreenNodeId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);
  const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null);
  // Hand tool (H): dragging pans everywhere and nodes stay put; V returns to select.
  const [tool, setTool] = useState<'select' | 'hand'>('select');
  const [subSecrets, setSubSecrets] = useState<Record<string, string>>({});
  const [subRefreshTick, setSubRefreshTick] = useState(0);
  const [addArtifactOpen, setAddArtifactOpen] = useState(false);
  const [addArtifactTab, setAddArtifactTab] = useState<'create' | 'link'>('create');
  const [draftSubType, setDraftSubType] = useState<ArtifactType>('doc');
  const [draftSubTitle, setDraftSubTitle] = useState('');
  const [draftLinkInput, setDraftLinkInput] = useState('');
  const [draftSpawnPos, setDraftSpawnPos] = useState<{ x: number; y: number } | null>(null);
  const [creatingSubArtifact, setCreatingSubArtifact] = useState(false);
  const [addArtifactError, setAddArtifactError] = useState<string | null>(null);
  // Bumped when the add dialog closes, so a submit still in flight drops its late result.
  const addArtifactRunRef = useRef(0);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    target: 'pane' | 'node' | 'page';
    id?: string;
    flowPos?: { x: number; y: number };
  } | null>(null);

  const missingSubSecretKey = useMemo(
    () =>
      data.nodes
        .filter((n) => n.kind === 'artifact' && !subSecrets[n.artifactId])
        .map((n) => (n.kind === 'artifact' ? n.artifactId : ''))
        .join(','),
    [data.nodes, subSecrets],
  );

  useEffect(() => {
    if (!canEdit || !editSecret) return;
    let active = true;
    getCanvasSubSecrets(artifactId, editSecret).then((secrets) => {
      if (active && Object.keys(secrets).length > 0) {
        setSubSecrets((prev) => ({ ...secrets, ...prev }));
      }
    });
    return () => {
      active = false;
    };
  }, [artifactId, canEdit, editSecret, missingSubSecretKey]);

  const sandboxOrigin = useMemo(() => resolveClientSandboxOrigin(), []);
  const dataRef = useRef(data);
  dataRef.current = data;
  const onSelectionAnchorRef = useRef(onSelectionAnchorChange);
  onSelectionAnchorRef.current = onSelectionAnchorChange;

  const handleSelectionChange = useCallback(({ nodes }: { nodes: Node[] }) => {
    if (!nodes || nodes.length === 0) {
      setSelectedFlowId(null);
      onSelectionAnchorRef.current?.(null);
      return;
    }
    const first = nodes[0]!;
    setSelectedFlowId(first.id);
    if (first.id.startsWith('page:')) {
      const pageId = first.id.slice(5);
      const page = dataRef.current.pages.find((p) => p.id === pageId);
      onSelectionAnchorRef.current?.({
        pageId,
        x: page?.x,
        y: page?.y,
        label: page?.title || 'Page',
      });
      return;
    }
    const node = dataRef.current.nodes.find((n) => n.id === first.id);
    onSelectionAnchorRef.current?.({
      nodeId: first.id,
      x: node?.x,
      y: node?.y,
      label: node?.title || node?.kind || first.id,
    });
  }, []);

  useEffect(() => {
    if (!jumpAnchor) return;
    const { anchor } = jumpAnchor;
    if (anchor.nodeId) {
      const node = dataRef.current.nodes.find((n) => n.id === anchor.nodeId);
      if (node) {
        setSelectedFlowId(node.id);
        setRfNodes((prev) => prev.map((item) => ({ ...item, selected: item.id === node.id })));
        rf.fitBounds(
          { x: node.x, y: node.y, width: node.width, height: node.height },
          { padding: 0.2, duration: 400 },
        );
        return;
      }
    }
    if (anchor.pageId) {
      const page = dataRef.current.pages.find((p) => p.id === anchor.pageId);
      if (page) {
        setSelectedFlowId(`page:${page.id}`);
        setRfNodes((prev) =>
          prev.map((item) => ({ ...item, selected: item.id === `page:${page.id}` })),
        );
        rf.fitBounds(
          { x: page.x, y: page.y, width: page.width, height: page.height },
          { padding: 0.12, duration: 400 },
        );
        return;
      }
    }
    if (typeof anchor.x === 'number' && typeof anchor.y === 'number') {
      rf.setCenter(anchor.x, anchor.y, { zoom: 1, duration: 400 });
    }
  }, [jumpAnchor, rf]);

  const handleDeletePage = useCallback(
    (pageId: string) => {
      const cur = dataRef.current;
      onChange(
        {
          ...cur,
          pages: cur.pages.filter((p) => p.id !== pageId),
        },
        { checkpoint: true, message: 'Removed page frame' },
      );
    },
    [onChange],
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      const cur = dataRef.current;
      onChange(
        {
          ...cur,
          nodes: cur.nodes.filter((n) => n.id !== nodeId),
          edges: cur.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
        },
        { checkpoint: true, message: 'Removed canvas node' },
      );
    },
    [onChange],
  );

  const handleRenameShape = useCallback(
    (nodeId: string, label: string) => {
      const cur = dataRef.current;
      onChange(
        { ...cur, nodes: cur.nodes.map((n) => (n.id === nodeId && n.kind === 'shape' ? { ...n, label } : n)) },
        { checkpoint: true, message: 'Renamed shape' },
      );
    },
    [onChange],
  );

  const handleUpdateMarkdown = useCallback(
    (nodeId: string, content: string) => {
      const cur = dataRef.current;
      onChange(
        {
          ...cur,
          nodes: cur.nodes.map((n) =>
            n.id === nodeId && n.kind === 'markdown' ? { ...n, content } : n,
          ),
        },
        { checkpoint: true, message: 'Updated markdown note' },
      );
    },
    [onChange],
  );

  const handleUpdateCode = useCallback(
    (nodeId: string, code: string) => {
      const cur = dataRef.current;
      onChange(
        {
          ...cur,
          nodes: cur.nodes.map((n) =>
            n.id === nodeId && n.kind === 'code' ? { ...n, code } : n,
          ),
        },
        { checkpoint: true, message: 'Updated code card' },
      );
    },
    [onChange],
  );

  const handleChangeViewport = useCallback(
    (nodeId: string, viewport: HtmlViewport, width: number, height: number) => {
      const cur = dataRef.current;
      onChange(
        {
          ...cur,
          nodes: cur.nodes.map((n) =>
            n.id === nodeId && n.kind === 'html' ? { ...n, viewport, width, height } : n,
          ),
        },
        { checkpoint: true, message: `Switched HTML viewport to ${viewport}` },
      );
    },
    [onChange],
  );

  const handleEditHtml = useCallback((nodeId: string) => {
    const node = dataRef.current.nodes.find((n) => n.id === nodeId && n.kind === 'html');
    if (node && node.kind === 'html') {
      setEditingHtmlNode({ id: node.id, title: node.title, html: node.html });
    }
  }, []);

  const pendingSelectRef = useRef<Set<string> | null>(null);
  const buildFlowNodes = useCallback(
    (prevNodes: Node[], pending: Set<string> | null = null): Node[] => {
      const prevMap = new Map(prevNodes.map((n) => [n.id, n]));

      const pageNodes: Node[] = data.pages.map((p) => {
        const prev = prevMap.get(`page:${p.id}`);
        return {
          id: `page:${p.id}`,
          type: 'page',
          position: { x: p.x, y: p.y },
          width: p.width,
          height: p.height,
          initialWidth: p.width,
          initialHeight: p.height,
          style: { width: p.width, height: p.height },
          zIndex: -1,
          draggable: canEdit && tool === 'select',
          selectable: true,
          selected: prev?.selected,
          measured: prev?.measured,
          data: {
            pageId: p.id,
            title: p.title,
            background: p.background,
            canEdit,
            onDeletePage: handleDeletePage,
            onRenamePage: () => {},
          },
        };
      });

      const contentNodes: Node[] = data.nodes.map((n) => {
        const prev = prevMap.get(n.id);
        const common = {
          id: n.id,
          position: { x: n.x, y: n.y },
          width: n.width,
          height: n.height,
          initialWidth: n.width,
          initialHeight: n.height,
          style: { width: n.width, height: n.height },
          zIndex: 1,
          draggable: canEdit && tool === 'select',
          selectable: true,
          // Nodes just pasted or duplicated arrive selected.
          selected: pending ? pending.has(n.id) : prev?.selected,
          measured: prev?.measured,
        };

        switch (n.kind) {
          case 'html':
            return {
              ...common,
              type: 'html',
              data: {
                artifactId,
                nodeId: n.id,
                title: n.title,
                html: n.html,
                viewport: n.viewport,
                sandboxOrigin,
                canEdit,
                onEditHtml: handleEditHtml,
                onFullscreen: (id: string) => setFullscreenNodeId(id),
                onChangeViewport: handleChangeViewport,
                onDeleteNode: handleDeleteNode,
                onPick: (nodeId: string, p: Picked) =>
                  onSelectionAnchorRef.current?.({ nodeId, ...pickedAnchor(p) }),
                onEditInPlace: (nodeId: string, m: InPlaceMessage) => {
                  const cur = dataRef.current;
                  const node = cur.nodes.find((x) => x.id === nodeId && x.kind === 'html');
                  if (!node || node.kind !== 'html') return 'That node is gone; reload and try again.';
                  const res = editSource(node.html, `node-${nodeId}`, m);
                  if (!res.ok) return res.error;
                  onChange(
                    { ...cur, nodes: cur.nodes.map((x) => (x.id === nodeId && x.kind === 'html' ? { ...x, html: res.text } : x)) },
                    { checkpoint: true, message: `Edited <${m.tag}> in ${node.title || 'HTML node'} in place` },
                  );
                  return null;
                },
              },
            };
          case 'image':
            return {
              ...common,
              type: 'image',
              data: {
                artifactId,
                nodeId: n.id,
                assetId: n.assetId,
                title: n.title,
                alt: n.alt,
                caption: n.caption,
                canEdit,
                onPreviewImage: (url: string, title: string) => setLightbox({ url, title }),
                onDeleteNode: handleDeleteNode,
              },
            };
          case 'video':
            return {
              ...common,
              type: 'video',
              data: {
                artifactId,
                nodeId: n.id,
                assetId: n.assetId,
                posterAssetId: n.posterAssetId,
                title: n.title,
                autoplay: n.autoplay,
                loop: n.loop,
                muted: n.muted,
                canEdit,
                onDeleteNode: handleDeleteNode,
              },
            };
          case 'shape':
            return {
              ...common,
              type: 'shape',
              data: {
                nodeId: n.id,
                label: n.label,
                subtitle: n.subtitle,
                shape: n.shape,
                color: n.color,
                badge: n.badge,
                fields: n.fields,
                canEdit,
                onRename: handleRenameShape,
                onDeleteNode: handleDeleteNode,
              },
            };
          case 'markdown':
            return {
              ...common,
              type: 'markdown',
              data: {
                nodeId: n.id,
                title: n.title,
                content: n.content,
                color: n.color,
                canEdit,
                onUpdateMarkdown: handleUpdateMarkdown,
                onDeleteNode: handleDeleteNode,
              },
            };
          case 'code':
            return {
              ...common,
              type: 'code',
              data: {
                nodeId: n.id,
                title: n.title,
                language: n.language,
                code: n.code,
                canEdit,
                onUpdateCode: handleUpdateCode,
                onDeleteNode: handleDeleteNode,
              },
            };
          case 'artifact':
            return {
              ...common,
              type: 'artifact',
              data: {
                nodeId: n.id,
                artifactId: n.artifactId,
                artifactType: n.artifactType,
                title: n.title,
                subtitle: n.subtitle,
                childEditSecret: subSecrets[n.artifactId] ?? null,
                canEdit,
                refreshTick: subRefreshTick,
                onFullscreen: (id: string) => setFullscreenNodeId(id),
                onDeleteNode: handleDeleteNode,
              },
            };
        }
      });

      return [...pageNodes, ...contentNodes];
    },
    [
      artifactId,
      canEdit,
      tool,
      data.nodes,
      data.pages,
      handleChangeViewport,
      handleDeleteNode,
      handleDeletePage,
      handleEditHtml,
      handleUpdateCode,
      handleUpdateMarkdown,
      sandboxOrigin,
      subRefreshTick,
      subSecrets,
    ],
  );

  const [rfNodes, setRfNodes] = useState<Node[]>(() => buildFlowNodes([]));
  const hasFitInitialRef = useRef(false);
  const draggingPageRef = useRef<{
    pageId: string;
    startX: number;
    startY: number;
    childStarts: Map<string, { x: number; y: number }>;
  } | null>(null);

  useEffect(() => {
    // Once pasted or duplicated nodes are in the data, they arrive selected.
    const pending = pendingSelectRef.current;
    const ready = pending && [...pending].every((id) => dataRef.current.nodes.some((n) => n.id === id)) ? pending : null;
    if (ready) pendingSelectRef.current = null;
    setRfNodes((prev) => buildFlowNodes(prev, ready));
  }, [buildFlowNodes]);

  useEffect(() => {
    if (rfNodes.length > 0 && !hasFitInitialRef.current) {
      hasFitInitialRef.current = true;
      requestAnimationFrame(() => {
        rf.fitView({ padding: 0.12 });
      });
    }
  }, [rfNodes.length, rf]);

  const flowEdges = useMemo<Edge[]>(
    () =>
      data.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        label: e.label,
        animated: e.animated,
        style: e.dashed ? { strokeDasharray: '6 4' } : undefined,
      })),
    [data.edges],
  );

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      if (!canEdit) {
        setRfNodes((prev) => applyNodeChanges(changes, prev));
        return;
      }

      const augmentedChanges: NodeChange[] = [...changes];
      const movingIds = new Set(
        changes
          .filter((ch): ch is Extract<NodeChange, { type: 'position' }> => ch.type === 'position')
          .map((ch) => ch.id),
      );

      let mutated = false;
      const nextPages = [...dataRef.current.pages];
      const nextNodes = [...dataRef.current.nodes];

      for (const ch of changes) {
        if (ch.type === 'position' && ch.id.startsWith('page:')) {
          const pid = ch.id.slice(5);
          if (ch.dragging === true && ch.position) {
            if (!draggingPageRef.current || draggingPageRef.current.pageId !== pid) {
              const page = dataRef.current.pages.find((p) => p.id === pid);
              if (page) {
                const childStarts = new Map<string, { x: number; y: number }>();
                for (const node of dataRef.current.nodes) {
                  if (isNodeInsidePage(node, page)) {
                    childStarts.set(node.id, { x: node.x, y: node.y });
                  }
                }
                draggingPageRef.current = {
                  pageId: pid,
                  startX: page.x,
                  startY: page.y,
                  childStarts,
                };
              }
            }

            const drag = draggingPageRef.current;
            if (drag && drag.pageId === pid) {
              const dx = ch.position.x - drag.startX;
              const dy = ch.position.y - drag.startY;
              for (const [childId, start] of drag.childStarts.entries()) {
                if (movingIds.has(childId)) continue;
                const nx = start.x + dx;
                const ny = start.y + dy;
                augmentedChanges.push({
                  id: childId,
                  type: 'position',
                  position: { x: nx, y: ny },
                  dragging: true,
                });
                const nIdx = nextNodes.findIndex((n) => n.id === childId);
                if (nIdx >= 0) {
                  mutated = true;
                  nextNodes[nIdx] = { ...nextNodes[nIdx], x: nx, y: ny };
                }
              }
            }
          } else if (ch.dragging === false) {
            const drag = draggingPageRef.current;
            if (drag && drag.pageId === pid) {
              for (const [childId, start] of drag.childStarts.entries()) {
                if (movingIds.has(childId)) continue;
                if (ch.position) {
                  const dx = ch.position.x - drag.startX;
                  const dy = ch.position.y - drag.startY;
                  const nx = start.x + dx;
                  const ny = start.y + dy;
                  augmentedChanges.push({
                    id: childId,
                    type: 'position',
                    position: { x: nx, y: ny },
                    dragging: false,
                  });
                  const nIdx = nextNodes.findIndex((n) => n.id === childId);
                  if (nIdx >= 0) {
                    mutated = true;
                    nextNodes[nIdx] = { ...nextNodes[nIdx], x: nx, y: ny };
                  }
                } else {
                  augmentedChanges.push({
                    id: childId,
                    type: 'position',
                    dragging: false,
                  });
                }
              }
            }
            draggingPageRef.current = null;
          }
        }
      }

      setRfNodes((prev) => applyNodeChanges(augmentedChanges, prev));

      for (const ch of changes) {
        if (ch.type === 'position' && ch.dragging !== undefined) {
          if (ch.id.startsWith('page:')) {
            if (ch.position) {
              mutated = true;
              const pid = ch.id.slice(5);
              const idx = nextPages.findIndex((p) => p.id === pid);
              if (idx >= 0) {
                nextPages[idx] = { ...nextPages[idx], x: ch.position.x, y: ch.position.y };
              }
            }
          } else {
            const idx = nextNodes.findIndex((n) => n.id === ch.id);
            if (idx >= 0) {
              let updatedNode = nextNodes[idx];
              if (ch.position) {
                mutated = true;
                updatedNode = { ...updatedNode, x: ch.position.x, y: ch.position.y };
              }
              if (ch.dragging === false) {
                const parentPage = nextPages.find((p) => isNodeInsidePage(updatedNode, p));
                const nextPageId = parentPage?.id;
                if (updatedNode.pageId !== nextPageId) {
                  mutated = true;
                  updatedNode = { ...updatedNode, pageId: nextPageId };
                }
              }
              nextNodes[idx] = updatedNode;
            }
          }
        } else if (
          ch.type === 'dimensions' &&
          ch.dimensions &&
          (ch.resizing === true || ch.setAttributes === true)
        ) {
          mutated = true;
          if (ch.id.startsWith('page:')) {
            const pid = ch.id.slice(5);
            const idx = nextPages.findIndex((p) => p.id === pid);
            if (idx >= 0) {
              nextPages[idx] = {
                ...nextPages[idx],
                width: Math.max(200, ch.dimensions.width),
                height: Math.max(160, ch.dimensions.height),
              };
            }
          } else {
            const idx = nextNodes.findIndex((n) => n.id === ch.id);
            if (idx >= 0) {
              nextNodes[idx] = {
                ...nextNodes[idx],
                width: Math.max(120, ch.dimensions.width),
                height: Math.max(100, ch.dimensions.height),
              };
            }
          }
        }
      }

      if (mutated) {
        onChange({ ...dataRef.current, pages: nextPages, nodes: nextNodes });
      }
    },
    [canEdit, onChange],
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      if (!canEdit || !connection.source || !connection.target) return;
      const cur = dataRef.current;
      const edge = {
        id: `e_${Date.now()}`,
        source: connection.source,
        target: connection.target,
      };
      onChange(
        { ...cur, edges: [...cur.edges, edge] },
        { checkpoint: true, message: 'Connected nodes' },
      );
    },
    [canEdit, onChange],
  );

  const centerFlowPosition = () => {
    const vp = rf.getViewport();
    const w = window.innerWidth;
    const h = window.innerHeight;
    return {
      x: Math.round((-vp.x + w * 0.45) / vp.zoom),
      y: Math.round((-vp.y + h * 0.35) / vp.zoom),
    };
  };

  const addPage = (pos?: { x: number; y: number }) => {
    const cur = dataRef.current;
    const idx = cur.pages.length;
    const page: CanvasPage = {
      id: `page-${Date.now().toString(36)}`,
      title: `Page ${idx + 1}`,
      x: pos ? Math.round(pos.x) : idx * 1400,
      y: pos ? Math.round(pos.y) : 0,
      width: 1280,
      height: 840,
    };
    onChange(
      { ...cur, pages: [...cur.pages, page] },
      { checkpoint: true, message: `Added ${page.title}` },
    );
    setTimeout(() => {
      rf.fitBounds({ x: page.x, y: page.y, width: page.width, height: page.height }, { padding: 0.15, duration: 350 });
    }, 50);
  };

  const addHtmlFrame = (origin?: { x: number; y: number }) => {
    const pos = origin || centerFlowPosition();
    const node: CanvasNode = {
      id: `html-${Date.now().toString(36)}`,
      kind: 'html',
      title: 'Interactive HTML',
      x: pos.x - (origin ? 0 : 320),
      y: pos.y - (origin ? 0 : 220),
      width: 640,
      height: 440,
      viewport: 'custom',
      html: `<!doctype html>
<html>
<head>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; background: #08090a; color: #f2f3f5; }
    .card { padding: 2rem; border-radius: 1rem; background: rgba(255,255,255,0.08); backdrop-filter: blur(8px); text-align: center; }
    button { margin-top: 1rem; padding: 0.5rem 1rem; border-radius: 999px; border: 0; background: #e4f222; color: #08090a; font-weight: 600; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Hello from Sandboxed HTML</h1>
    <p>Edit this HTML or ask your coding agent to update it live.</p>
    <button onclick="this.textContent = 'Clicked!'">Click me</button>
  </div>
</body>
</html>`,
    };
    const cur = dataRef.current;
    onChange(
      { ...cur, nodes: [...cur.nodes, node] },
      { checkpoint: true, message: 'Added HTML frame' },
    );
  };

  const addMarkdownNote = (origin?: { x: number; y: number }) => {
    const pos = origin || centerFlowPosition();
    const node: CanvasNode = {
      id: `md-${Date.now().toString(36)}`,
      kind: 'markdown',
      title: 'Markdown Note',
      x: pos.x - (origin ? 0 : 160),
      y: pos.y - (origin ? 0 : 120),
      width: 320,
      height: 240,
      content: '## Design Notes\n\nDouble-click to edit Markdown.',
    };
    const cur = dataRef.current;
    onChange(
      { ...cur, nodes: [...cur.nodes, node] },
      { checkpoint: true, message: 'Added Markdown note' },
    );
  };

  const addShape = (origin?: { x: number; y: number }) => {
    const pos = origin || centerFlowPosition();
    const node: CanvasNode = {
      id: `shape-${Date.now().toString(36)}`,
      kind: 'shape',
      label: 'Service',
      shape: 'service',
      x: pos.x - (origin ? 0 : 110),
      y: pos.y - (origin ? 0 : 42),
      width: 220,
      height: 84,
    };
    const cur = dataRef.current;
    onChange({ ...cur, nodes: [...cur.nodes, node] }, { checkpoint: true, message: 'Added shape' });
  };

  // Lays shapes out in layers that follow their edges, left to right.
  const tidyShapes = () => {
    const cur = dataRef.current;
    const shapes = cur.nodes.filter((n) => n.kind === 'shape');
    if (!shapes.length) return;
    const ids = new Set(shapes.map((n) => n.id));
    const edges = cur.edges.filter((e) => ids.has(e.source) && ids.has(e.target));
    const depth = new Map(shapes.map((n) => [n.id, 0]));
    for (let pass = 0; pass < shapes.length; pass++) {
      let changed = false;
      for (const e of edges) {
        const next = (depth.get(e.source) ?? 0) + 1;
        if (next > (depth.get(e.target) ?? 0) && next < shapes.length) {
          depth.set(e.target, next);
          changed = true;
        }
      }
      if (!changed) break;
    }
    const layers = new Map<number, string[]>();
    for (const n of shapes) layers.set(depth.get(n.id) ?? 0, [...(layers.get(depth.get(n.id) ?? 0) ?? []), n.id]);
    const x0 = Math.min(...shapes.map((n) => n.x));
    const y0 = Math.min(...shapes.map((n) => n.y));
    const place = new Map<string, { x: number; y: number }>();
    for (const [layer, list] of layers) list.forEach((id, i) => place.set(id, { x: x0 + layer * 300, y: y0 + i * 150 }));
    onChange(
      { ...cur, nodes: cur.nodes.map((n) => (place.has(n.id) ? { ...n, ...place.get(n.id)! } : n)) },
      { checkpoint: true, message: 'Tidied shapes' },
    );
  };

  const addCodeCard = (origin?: { x: number; y: number }) => {
    const pos = origin || centerFlowPosition();
    const node: CanvasNode = {
      id: `code-${Date.now().toString(36)}`,
      kind: 'code',
      title: 'Snippet',
      language: 'typescript',
      x: pos.x - (origin ? 0 : 200),
      y: pos.y - (origin ? 0 : 120),
      width: 400,
      height: 240,
      code: 'export function hello(name: string) {\n  return `Hello, ${name}!`;\n}',
    };
    const cur = dataRef.current;
    onChange(
      { ...cur, nodes: [...cur.nodes, node] },
      { checkpoint: true, message: 'Added code card' },
    );
  };

  const duplicateNode = (nodeId: string) => {
    if (!canEdit) return;
    const cur = dataRef.current;
    const src = cur.nodes.find((n) => n.id === nodeId);
    if (!src) return;
    const copy: CanvasNode = {
      ...src,
      id: `${src.kind}-${Date.now().toString(36)}`,
      title: `${src.title || src.kind} (Copy)`,
      x: src.x + 32,
      y: src.y + 32,
    };
    onChange(
      { ...cur, nodes: [...cur.nodes, copy] },
      { checkpoint: true, message: `Duplicated ${src.title || src.kind}` },
    );
  };

  const bringNodeToFront = (nodeId: string) => {
    if (!canEdit) return;
    const cur = dataRef.current;
    const target = cur.nodes.find((n) => n.id === nodeId);
    if (!target) return;
    onChange({
      ...cur,
      nodes: [...cur.nodes.filter((n) => n.id !== nodeId), target],
    });
  };

  const handleUploadFiles = async (files: FileList | File[], dropPos?: { x: number; y: number }) => {
    if (!canEdit) return;
    setUploading(true);
    setUploadError(null);
    try {
      const basePos = dropPos || centerFlowPosition();
      let offset = 0;
      const newNodes: CanvasNode[] = [];

      for (const file of Array.from(files)) {
        const isImage = file.type.startsWith('image/');
        // Audio plays in a video node.
        const isVideo = file.type.startsWith('video/') || file.type.startsWith('audio/');
        if (!isImage && !isVideo) continue;

        let uploaded: Awaited<ReturnType<typeof uploadAsset>>;
        try {
          uploaded = await uploadAsset(artifactId, file, editSecret);
        } catch (err) {
          // Keep the files that already made it, so they don't sit unreferenced in storage.
          setUploadError(`${file.name}: ${err instanceof Error ? err.message : 'upload failed'}`);
          break;
        }
        newNodes.push({
          id: `${isImage ? 'img' : 'vid'}-${Date.now().toString(36)}-${offset}`,
          kind: isImage ? 'image' : 'video',
          title: file.name,
          x: basePos.x + offset * 30,
          y: basePos.y + offset * 30,
          width: isVideo ? 560 : 420,
          height: isVideo ? 360 : 320,
          assetId: uploaded.asset.id,
        });
        offset++;
      }

      if (newNodes.length > 0) {
        const cur = dataRef.current;
        onChange(
          { ...cur, nodes: [...cur.nodes, ...newNodes] },
          { checkpoint: true, message: `Uploaded ${newNodes.length} media asset(s) to R2` },
        );
      }
    } finally {
      setUploading(false);
    }
  };

  const openAddSubArtifact = (pos?: { x: number; y: number }) => {
    setDraftSpawnPos(pos ?? null);
    setAddArtifactError(null);
    setDraftSubTitle('');
    setDraftLinkInput('');
    setAddArtifactOpen(true);
  };

  const handleSubmitSubArtifact = async () => {
    if (!canEdit) return;
    const run = ++addArtifactRunRef.current;
    const stale = () => run !== addArtifactRunRef.current;
    setCreatingSubArtifact(true);
    setAddArtifactError(null);
    try {
      const pos = draftSpawnPos || centerFlowPosition();
      if (addArtifactTab === 'create') {
        const title = draftSubTitle.trim() || `Untitled ${draftSubType}`;
        const created = await createCanvasSubArtifact(
          artifactId,
          {
            type: draftSubType,
            title,
            x: pos.x - (draftSpawnPos ? 0 : 280),
            y: pos.y - (draftSpawnPos ? 0 : 200),
          },
          editSecret,
        );
        setSubSecrets((prev) => ({
          ...prev,
          [created.child.id]: created.child.editSecret,
        }));
        if (stale()) return;
        setAddArtifactOpen(false);
        setTimeout(() => {
          rf.fitBounds(
            {
              x: created.node.x,
              y: created.node.y,
              width: created.node.width,
              height: created.node.height,
            },
            { padding: 0.25, duration: 350 },
          );
        }, 120);
      } else {
        const raw = draftLinkInput.trim();
        const uuidMatch = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(raw);
        if (!uuidMatch) {
          throw new Error('Paste a valid /p/<uuid> or /a/<uuid> URL or Pokki UUID.');
        }
        const targetId = uuidMatch[1]!;
        if (targetId.toLowerCase() === artifactId.toLowerCase()) {
          throw new Error("You can't link a canvas to itself.");
        }
        const secretMatch = /edit=([^&]+)/.exec(raw);
        const pastedSecret = secretMatch ? decodeURIComponent(secretMatch[1]!) : null;
        const targetArt = await getArtifact(targetId, pastedSecret);
        if (stale()) return;
        if (pastedSecret) {
          setSubSecrets((prev) => ({ ...prev, [targetId]: pastedSecret }));
        }
        const node: CanvasNode = {
          id: `art-${targetId.slice(0, 8)}-${Date.now().toString(36)}`,
          kind: 'artifact',
          artifactId: targetId,
          artifactType: targetArt.type,
          title: targetArt.title,
          x: pos.x - (draftSpawnPos ? 0 : 280),
          y: pos.y - (draftSpawnPos ? 0 : 200),
          width: targetArt.type === 'canvas' ? 440 : 620,
          height: targetArt.type === 'canvas' ? 260 : 420,
        };
        const cur = dataRef.current;
        onChange(
          { ...cur, nodes: [...cur.nodes, node] },
          { checkpoint: true, message: `Linked ${targetArt.type} "${targetArt.title}"` },
        );
        setAddArtifactOpen(false);
        setTimeout(() => {
          rf.fitBounds(
            { x: node.x, y: node.y, width: node.width, height: node.height },
            { padding: 0.25, duration: 350 },
          );
        }, 80);
      }
    } catch (err) {
      if (!stale()) setAddArtifactError(err instanceof Error ? err.message : 'Failed to add sub-artifact');
    } finally {
      if (!stale()) setCreatingSubArtifact(false);
    }
  };

  const fullscreenNode = fullscreenNodeId
    ? data.nodes.find((n) => n.id === fullscreenNodeId && (n.kind === 'html' || n.kind === 'artifact'))
    : null;

  // Selection commands (T-049); every change goes through onChange, so each is one undo step.
  const selectedFlowIds = rfNodes.filter((n) => n.selected).map((n) => n.id);
  const selectAfterChange = (ids: Set<string>) => {
    pendingSelectRef.current = ids;
    // If the nodes never arrive (the change was rejected), stop waiting so a later rebuild doesn't select them.
    setTimeout(() => {
      if (pendingSelectRef.current === ids) pendingSelectRef.current = null;
    }, 5000);
    setSelectedFlowId([...ids][0] ?? null);
  };
  const selectFlow = (ids: Set<string>) => {
    setRfNodes((prev) => prev.map((item) => ({ ...item, selected: ids.has(item.id) })));
    if (!ids.size) setSelectedFlowId(null);
  };
  const selectedNodeIds = () => new Set(selectedFlowIds.filter((id) => !id.startsWith('page:')));
  useSelectionCommands({
    enabled: canEdit,
    hasSelection: selectedFlowIds.length > 0,
    selectAll: () => {
      // Inside a selected page frame: its nodes; otherwise every node.
      const cur = dataRef.current;
      const page = selectedFlowIds.length === 1 && selectedFlowIds[0]!.startsWith('page:')
        ? cur.pages.find((p) => `page:${p.id}` === selectedFlowIds[0])
        : undefined;
      selectFlow(new Set(cur.nodes.filter((n) => !page || isNodeInsidePage(n, page)).map((n) => n.id)));
    },
    clear: () => selectFlow(new Set()),
    remove: () => {
      const cur = dataRef.current;
      const ids = new Set(selectedFlowIds);
      onChange(
        {
          ...cur,
          pages: cur.pages.filter((p) => !ids.has(`page:${p.id}`)),
          nodes: cur.nodes.filter((n) => !ids.has(n.id)),
          edges: cur.edges.filter((e) => !ids.has(e.source) && !ids.has(e.target)),
        },
        { checkpoint: true, message: `Deleted ${ids.size} item${ids.size === 1 ? '' : 's'}` },
      );
      selectFlow(new Set());
    },
    duplicate: () => {
      const cur = dataRef.current;
      const ids = selectedNodeIds();
      const copies = freshCopies(cur.nodes.filter((n) => ids.has(n.id)), cur.nodes.map((n) => n.id), 32, 32);
      if (!copies.length) return;
      selectAfterChange(new Set(copies.map((n) => n.id)));
      onChange({ ...cur, nodes: [...cur.nodes, ...copies] }, { checkpoint: true, message: `Duplicated ${copies.length} node${copies.length === 1 ? '' : 's'}` });
    },
    nudge: (dx, dy) => {
      const cur = dataRef.current;
      const ids = selectedNodeIds();
      if (!ids.size) return;
      onChange({ ...cur, nodes: cur.nodes.map((n) => (ids.has(n.id) ? { ...n, x: n.x + dx, y: n.y + dy } : n)) });
    },
    step: (dir) => {
      const nodes = dataRef.current.nodes;
      if (!nodes.length) return;
      const at = nodes.findIndex((n) => n.id === selectedFlowIds[selectedFlowIds.length - 1]);
      const next = nodes[(at + dir + nodes.length) % nodes.length]!;
      selectFlow(new Set([next.id]));
      setSelectedFlowId(next.id);
      rf.setCenter(next.x + next.width / 2, next.y + next.height / 2, { zoom: rf.getZoom(), duration: 200 });
    },
    reorder: (dir) => {
      const cur = dataRef.current;
      onChange({ ...cur, nodes: shiftOrder(cur.nodes, selectedNodeIds(), dir) });
    },
    copy: (dt) => {
      const ids = selectedNodeIds();
      const nodes = dataRef.current.nodes.filter((n) => ids.has(n.id));
      if (!nodes.length) return false;
      const text = nodes
        .map((n) => [n.title, 'content' in n ? n.content : 'url' in n ? n.url : ''].filter(Boolean).join('\n'))
        .join('\n\n');
      writeClip(dt, 'canvas-nodes', nodes, text);
      return true;
    },
    paste: (dt) => {
      const items = readClip(dt, 'canvas-nodes', CanvasNodeSchema);
      if (!items) return false;
      const cur = dataRef.current;
      const copies = freshCopies(items, cur.nodes.map((n) => n.id), 32, 32);
      selectAfterChange(new Set(copies.map((n) => n.id)));
      onChange({ ...cur, nodes: [...cur.nodes, ...copies] }, { checkpoint: true, message: `Pasted ${copies.length} node${copies.length === 1 ? '' : 's'}` });
      return true;
    },
  });

  // View keys (T-050).
  const viewKeys = useAppHotkeys();
  const goPage = (dir: 1 | -1) => {
    const pages = dataRef.current.pages;
    if (!pages.length) return;
    const at = pages.findIndex((p) => selectedFlowIds.includes(`page:${p.id}`));
    const page = pages[at < 0 ? (dir === 1 ? 0 : pages.length - 1) : (at + dir + pages.length) % pages.length]!;
    selectFlow(new Set([`page:${page.id}`]));
    setSelectedFlowId(`page:${page.id}`);
    rf.fitBounds({ x: page.x, y: page.y, width: page.width, height: page.height }, { padding: 0.12, duration: 400 });
  };
  useFlowViewKeys(
    rf,
    selectedFlowIds.length ? () => void rf.fitView({ nodes: selectedFlowIds.map((id) => ({ id })), padding: 0.2, duration: 300 }) : undefined,
  );
  useHotkey(viewKeys['view.hand'], () => setTool('hand'));
  useHotkey(viewKeys['view.select'], () => setTool('select'));
  useHotkey(viewKeys['view.nextPage'], () => goPage(1), { enabled: data.pages.length > 0, ignoreInputs: true });
  useHotkey(viewKeys['view.prevPage'], () => goPage(-1), { enabled: data.pages.length > 0, ignoreInputs: true });

  const selectedPage =
    selectedFlowId?.startsWith('page:')
      ? data.pages.find((p) => p.id === selectedFlowId.slice(5)) ?? null
      : null;
  const selectedNode =
    selectedFlowId && !selectedFlowId.startsWith('page:')
      ? data.nodes.find((n) => n.id === selectedFlowId) ?? null
      : null;

  const buildCanvasMenuItems = (): ContextMenuEntry[] => {
    if (!contextMenu) return [];
    if (contextMenu.target === 'page' && contextMenu.id) {
      const page = dataRef.current.pages.find((p) => p.id === contextMenu.id);
      if (!page) return [];
      const items: ContextMenuEntry[] = [
        {
          label: `Comment on ${page.title || 'Page'}`,
          icon: <MessageSquare className="size-3.5 text-primary" />,
          onSelect: () => onOpenComments?.(),
        },
        {
          label: 'Fit page to view',
          icon: <Maximize2 className="size-3.5 text-muted-foreground" />,
          onSelect: () =>
            rf.fitBounds(
              { x: page.x, y: page.y, width: page.width, height: page.height },
              { padding: 0.12, duration: 350 },
            ),
        },
      ];
      if (canEdit) {
        items.push(
          { type: 'separator' },
          {
            label: 'Delete page frame',
            icon: <Trash2 className="h-3.5 w-3.5 text-destructive" />,
            danger: true,
            onSelect: () => handleDeletePage(page.id),
          },
        );
      }
      return items;
    }

    if (contextMenu.target === 'node' && contextMenu.id) {
      const node = dataRef.current.nodes.find((n) => n.id === contextMenu.id);
      if (!node) return [];
      const copyPayload =
        node.kind === 'markdown'
          ? node.content
          : node.kind === 'code'
            ? node.code
            : node.kind === 'html'
              ? node.html
              : node.kind === 'shape'
                ? node.label
                : node.title || node.id;
      const items: ContextMenuEntry[] = [
        {
          label: `Comment on ${node.title || node.kind}`,
          icon: <MessageSquare className="size-3.5 text-primary" />,
          onSelect: () => onOpenComments?.(),
        },
        {
          label: 'Fit to view',
          icon: <Maximize2 className="size-3.5 text-muted-foreground" />,
          onSelect: () =>
            rf.fitBounds(
              { x: node.x, y: node.y, width: node.width, height: node.height },
              { padding: 0.25, duration: 350 },
            ),
        },
        ...(node.kind === 'artifact'
          ? [
              ...(node.artifactType !== 'canvas'
                ? [
                    {
                      label: 'Expand studio',
                      icon: <Maximize2 className="size-3.5 text-primary" />,
                      onSelect: () => setFullscreenNodeId(node.id),
                    },
                  ]
                : []),
              {
                label: 'Open in new tab',
                icon: <ExternalLink className="size-3.5 text-muted-foreground" />,
                onSelect: () => {
                  const sec = subSecrets[node.artifactId];
                  const href = `/p/${node.artifactId}${sec ? `#edit=${encodeURIComponent(sec)}` : ''}`;
                  window.open(href, '_blank', 'noopener,noreferrer');
                },
              },
            ]
          : []),
        {
          label: 'Copy content',
          icon: <Copy className="size-3.5 text-muted-foreground" />,
          onSelect: () => void navigator.clipboard?.writeText(copyPayload),
        },
      ];
      if (canEdit) {
        items.push({ type: 'separator' });
        if (node.kind === 'html') {
          items.push({
            label: 'Edit HTML',
            icon: <Pencil className="size-3.5 text-foreground" />,
            onSelect: () => handleEditHtml(node.id),
          });
        }
        items.push(
          {
            label: 'Duplicate',
            icon: <Copy className="size-3.5 text-muted-foreground" />,
            onSelect: () => duplicateNode(node.id),
          },
          {
            label: 'Bring to front',
            icon: <ArrowUp className="size-3.5 text-muted-foreground" />,
            onSelect: () => bringNodeToFront(node.id),
          },
          { type: 'separator' },
          {
            label: 'Delete',
            icon: <Trash2 className="h-3.5 w-3.5 text-destructive" />,
            danger: true,
            onSelect: () => handleDeleteNode(node.id),
          },
        );
      }
      return items;
    }

    const pos = contextMenu.flowPos || centerFlowPosition();
    const items: ContextMenuEntry[] = [
      {
        label: 'Comment on canvas',
        icon: <MessageSquare className="size-3.5 text-primary" />,
        onSelect: () => onOpenComments?.(),
      },
      {
        label: 'Fit all in view',
        icon: <Maximize2 className="size-3.5 text-muted-foreground" />,
        onSelect: () => rf.fitView({ padding: 0.12, duration: 350 }),
      },
    ];
    if (canEdit) {
      items.push(
        { type: 'separator' },
        {
          label: 'Add Page frame here',
          icon: <Frame className="size-3.5 text-primary" />,
          onSelect: () => addPage(pos),
        },
        {
          label: 'Add HTML frame here',
          icon: <Globe className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () => addHtmlFrame(pos),
        },
        {
          label: 'Add Markdown note here',
          icon: <FileText className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () => addMarkdownNote(pos),
        },
        {
          label: 'Add Shape here',
          icon: <Shapes className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () => addShape(pos),
        },
        {
          label: 'Add Code snippet here',
          icon: <Code className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () => addCodeCard(pos),
        },
        {
          label: 'Add Sub-Artifact…',
          icon: <Layers className="size-3.5 text-primary" />,
          onSelect: () => openAddSubArtifact(pos),
        },
      );
    }
    return items;
  };

  return (
    <div
      className="relative flex h-full w-full overflow-hidden bg-muted/30"
      onContextMenu={(e) => e.preventDefault()}
      onDragOver={(e) => {
        if (canEdit && e.dataTransfer.types.includes('Files')) {
          e.preventDefault();
        }
      }}
      onDrop={(e) => {
        if (!canEdit || e.dataTransfer.files.length === 0) return;
        e.preventDefault();
        const pos = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
        void handleUploadFiles(e.dataTransfer.files, pos);
      }}
      onPointerMove={(e) => {
        if (!onCursorMove) return;
        const pos = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
        onCursorMove(pos);
      }}
    >
      {sidebarOpen && (
        <aside className="z-20 flex h-full w-60 shrink-0 flex-col border-r border-border bg-background/95 backdrop-blur">
          <div className="flex items-center justify-between px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <LayoutGrid className="size-3.5" />
              Pages &amp; Nodes
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close sidebar"
            >
              <X />
            </Button>
          </div>

          <Separator />

          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-4 p-2.5 text-xs">
              <div className="flex flex-col gap-1">
                <div className="px-1.5 text-[11px] font-semibold text-muted-foreground">
                  Pages ({data.pages.length})
                </div>
                {data.pages.length === 0 ? (
                  <div className="px-1.5 text-[11px] text-muted-foreground">No pages yet</div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {data.pages.map((p) => (
                      <Button
                        key={p.id}
                        type="button"
                        variant={selectedFlowId === `page:${p.id}` ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => {
                          setSelectedFlowId(`page:${p.id}`);
                          setRfNodes((prev) =>
                            prev.map((item) => ({ ...item, selected: item.id === `page:${p.id}` })),
                          );
                          rf.fitBounds(
                            { x: p.x, y: p.y, width: p.width, height: p.height },
                            { padding: 0.12, duration: 350 },
                          );
                          onSelectionAnchorRef.current?.({
                            pageId: p.id,
                            x: p.x,
                            y: p.y,
                            label: p.title || 'Page',
                          });
                        }}
                        className="w-full justify-start rounded-xl px-2 text-xs"
                      >
                        <Frame data-icon="inline-start" className="text-primary" />
                        <span className="truncate font-medium">{p.title}</span>
                      </Button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-1">
                <div className="px-1.5 text-[11px] font-semibold text-muted-foreground">
                  Nodes ({data.nodes.length})
                </div>
                <div className="flex flex-col gap-0.5">
                  {data.nodes.map((n) => (
                    <Button
                      key={n.id}
                      type="button"
                      variant={selectedFlowId === n.id ? 'secondary' : 'ghost'}
                      size="sm"
                      onClick={() => {
                        setSelectedFlowId(n.id);
                        setRfNodes((prev) =>
                          prev.map((item) => ({ ...item, selected: item.id === n.id })),
                        );
                        rf.fitBounds(
                          { x: n.x, y: n.y, width: n.width, height: n.height },
                          { padding: 0.25, duration: 350 },
                        );
                        onSelectionAnchorRef.current?.({
                          nodeId: n.id,
                          x: n.x,
                          y: n.y,
                          label: n.title || n.kind,
                        });
                      }}
                      className="w-full justify-between rounded-xl px-2 text-xs font-normal"
                    >
                      <span className="truncate">{n.kind === 'shape' ? n.label : n.title || n.id}</span>
                      <Badge variant="secondary" className="h-4 px-1.5 font-mono text-[10px] uppercase">
                        {n.kind === 'artifact' ? n.artifactType : n.kind}
                      </Badge>
                    </Button>
                  ))}
                </div>
              </div>
            </div>
          </ScrollArea>
        </aside>
      )}

      <div className="relative flex-1">
        <ReactFlow
          nodes={rfNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onSelectionChange={handleSelectionChange}
          disableKeyboardA11y
          onNodeContextMenu={(e, node) => {
            e.preventDefault();
            e.stopPropagation();
            setSelectedFlowId(node.id);
            setRfNodes((prev) =>
              prev.map((item) => ({ ...item, selected: item.id === node.id })),
            );
            if (node.id.startsWith('page:')) {
              const pageId = node.id.slice(5);
              const page = dataRef.current.pages.find((p) => p.id === pageId);
              onSelectionAnchorRef.current?.({
                pageId,
                x: page?.x,
                y: page?.y,
                label: page?.title || 'Page',
              });
              setContextMenu({ x: e.clientX, y: e.clientY, target: 'page', id: pageId });
            } else {
              const n = dataRef.current.nodes.find((it) => it.id === node.id);
              onSelectionAnchorRef.current?.({
                nodeId: node.id,
                x: n?.x,
                y: n?.y,
                label: n?.title || n?.kind || node.id,
              });
              setContextMenu({ x: e.clientX, y: e.clientY, target: 'node', id: node.id });
            }
          }}
          onPaneContextMenu={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const flowPos = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
            setContextMenu({ x: e.clientX, y: e.clientY, target: 'pane', flowPos });
          }}
          onNodeDragStop={() => {
            draggingPageRef.current = null;
          }}
          onConnect={onConnect}
          fitView
          minZoom={0.1}
          maxZoom={2.5}
          deleteKeyCode={null}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1.2} />
          {/* Below lg the bottom toolbar spans the width, so the zoom controls sit above it. */}
          <Controls className="max-lg:!bottom-20" />
          <MiniMap pannable zoomable className="max-md:!hidden" />
          <RemoteCursors peers={peers} />
          {tool === 'hand' && (
            <Panel position="bottom-center">
              <div role="status" className="rounded-md border bg-popover px-2 py-1 text-xs text-popover-foreground shadow-sm">
                Hand tool: drag to pan. Press V to select.
              </div>
            </Panel>
          )}

          {!sidebarOpen && (
            <Panel position="top-left">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="bg-popover/95 shadow-md backdrop-blur"
              >
                <PanelLeft data-icon="inline-start" />
                Pages
              </Button>
            </Panel>
          )}

          {(selectedNode || selectedPage) && (
            // Full width, so the bar wraps inside a narrow pane instead of being clipped on both sides.
            <Panel
              position="top-center"
              className="!right-0 !left-0 flex justify-center ![transform:none] !pointer-events-none"
            >
              <SelectionActionBar className="afa-canvas-selection-actions max-w-full flex-wrap justify-center">
                <Badge variant="secondary" className="max-w-44 justify-start">
                  <span className="truncate">
                    {selectedNode
                      ? selectedNode.title || selectedNode.kind
                      : selectedPage?.title || 'Page'}
                  </span>
                </Badge>
                <SelectionActionButton
                  icon={<MessageSquare className="size-3 text-primary" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<Maximize2 className="size-3 text-muted-foreground" />}
                  label="Zoom"
                  onClick={() => {
                    const target = selectedNode || selectedPage;
                    if (!target) return;
                    rf.fitBounds(
                      { x: target.x, y: target.y, width: target.width, height: target.height },
                      { padding: selectedNode ? 0.25 : 0.12, duration: 350 },
                    );
                  }}
                />
                {canEdit && selectedNode?.kind === 'html' && (
                  <SelectionActionButton
                    icon={<Pencil className="size-3 text-foreground" />}
                    label="Edit HTML"
                    onClick={() => handleEditHtml(selectedNode.id)}
                  />
                )}
                {selectedNode?.kind === 'artifact' && (
                  <>
                    {selectedNode.artifactType !== 'canvas' && (
                      <SelectionActionButton
                        icon={<Maximize2 className="size-3 text-primary" />}
                        label="Expand"
                        onClick={() => setFullscreenNodeId(selectedNode.id)}
                      />
                    )}
                    <SelectionActionButton
                      icon={<ExternalLink className="size-3 text-muted-foreground" />}
                      label="Open"
                      onClick={() => {
                        const sec = subSecrets[selectedNode.artifactId];
                        const href = `/p/${selectedNode.artifactId}${sec ? `#edit=${encodeURIComponent(sec)}` : ''}`;
                        window.open(href, '_blank', 'noopener,noreferrer');
                      }}
                    />
                  </>
                )}
                {canEdit && selectedNode && (
                  <SelectionActionButton
                    icon={<Copy className="size-3 text-muted-foreground" />}
                    label="Duplicate"
                    hint={<KeyHint id="sel.duplicate" />}
                    onClick={() => duplicateNode(selectedNode.id)}
                  />
                )}
                {canEdit && (
                  <SelectionActionButton
                    icon={<Trash2 className="size-3" />}
                    label="Delete"
                    danger
                    onClick={() => {
                      if (selectedNode) handleDeleteNode(selectedNode.id);
                      else if (selectedPage) handleDeletePage(selectedPage.id);
                    }}
                  />
                )}
              </SelectionActionBar>
            </Panel>
          )}

          {canEdit && (
            <Panel position="bottom-center">
              <div className="flex max-w-[calc(100vw-1.5rem)] flex-nowrap items-center gap-1 overflow-x-auto whitespace-nowrap rounded-[8px] border border-border bg-popover/95 p-1.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md">
                <Button variant="ghost" size="sm" onClick={() => addPage()}>
                  <Frame data-icon="inline-start" className="text-primary" /> Page
                </Button>
                <Button variant="ghost" size="sm" onClick={() => addHtmlFrame()}>
                  <Globe data-icon="inline-start" className="text-foreground" /> HTML
                </Button>
                <Button variant="ghost" size="sm" onClick={() => addMarkdownNote()}>
                  <FileText data-icon="inline-start" className="text-foreground" /> Note
                </Button>
                <Button variant="ghost" size="sm" onClick={() => addShape()}>
                  <Shapes data-icon="inline-start" className="text-foreground" /> Shape
                </Button>
                {data.nodes.some((n) => n.kind === 'shape') && (
                  <Button variant="ghost" size="sm" onClick={tidyShapes} title="Lay shapes out along their connections">
                    <Workflow data-icon="inline-start" className="text-foreground" /> Tidy
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => addCodeCard()}>
                  <Code data-icon="inline-start" className="text-foreground" /> Code
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus data-icon="inline-start" className="text-foreground" />
                  {uploading ? 'Uploading...' : 'Media'}
                </Button>
                {uploadError && (
                  <span role="alert" className="max-w-56 truncate text-xs text-destructive" title={uploadError}>
                    {uploadError}
                  </span>
                )}
                <Button variant="ghost" size="sm" onClick={() => openAddSubArtifact()}>
                  <Layers data-icon="inline-start" className="text-foreground" /> Sub-Artifact
                </Button>
                <Separator orientation="vertical" className="mx-1 h-4" />
                <Button
                  variant="cta"
                  size="sm"
                  onClick={() =>
                    onChange(dataRef.current, { checkpoint: true, message: 'Manual checkpoint' })
                  }
                  title="Save version snapshot"
                >
                  <Save data-icon="inline-start" /> Save Version
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      void handleUploadFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
              </div>
            </Panel>
          )}
        </ReactFlow>
      </div>

      <Dialog
        open={Boolean(editingHtmlNode)}
        onOpenChange={(open) => {
          if (!open) setEditingHtmlNode(null);
        }}
      >
        {editingHtmlNode && (
          <DialogContent className="flex h-[80dvh] max-w-4xl flex-col gap-3 sm:max-w-4xl">
            <DialogHeader>
              <DialogTitle className="sr-only">Edit HTML Node Source</DialogTitle>
              <Input
                value={editingHtmlNode.title}
                onChange={(e) =>
                  setEditingHtmlNode({ ...editingHtmlNode, title: e.target.value })
                }
                className="max-w-sm font-semibold"
              />
            </DialogHeader>
            <CodeEditor
              lang="html"
              ariaLabel="HTML source"
              value={editingHtmlNode.html}
              onChange={(html) => setEditingHtmlNode({ ...editingHtmlNode, html })}
              className="min-h-0 flex-1"
            />
            <DialogFooter>
              <Button variant="outline" onClick={() => setEditingHtmlNode(null)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const cur = dataRef.current;
                  onChange(
                    {
                      ...cur,
                      nodes: cur.nodes.map((n) =>
                        n.id === editingHtmlNode.id && n.kind === 'html'
                          ? {
                              ...n,
                              title: editingHtmlNode.title,
                              html: editingHtmlNode.html,
                            }
                          : n,
                      ),
                    },
                    { checkpoint: true, message: `Updated HTML "${editingHtmlNode.title}"` },
                  );
                  setEditingHtmlNode(null);
                }}
              >
                Apply &amp; Save
              </Button>
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      <Dialog
        open={addArtifactOpen}
        onOpenChange={(open) => {
          setAddArtifactOpen(open);
          if (!open) {
            addArtifactRunRef.current++;
            setCreatingSubArtifact(false);
            setAddArtifactError(null);
          }
        }}
      >
        <DialogContent className="max-w-lg sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Sub-Artifact to Canvas</DialogTitle>
          </DialogHeader>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={addArtifactTab === 'create' ? 'paper' : 'outline'}
              onClick={() => {
                setAddArtifactTab('create');
                setAddArtifactError(null);
              }}
            >
              Create New
            </Button>
            <Button
              type="button"
              size="sm"
              variant={addArtifactTab === 'link' ? 'paper' : 'outline'}
              onClick={() => {
                setAddArtifactTab('link');
                setAddArtifactError(null);
              }}
            >
              Link Existing
            </Button>
          </div>

          {addArtifactTab === 'create' ? (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-1.5">
                {ARTIFACT_TYPE_CATALOG.map((item) => {
                  const active = draftSubType === item.type;
                  return (
                    <button
                      key={item.type}
                      type="button"
                      onClick={() => setDraftSubType(item.type)}
                      className={cn(
                        'flex items-start gap-2.5 rounded-[12px] border-[1.5px] px-2.5 py-2 text-left transition-colors',
                        active
                          ? 'border-foreground bg-accent'
                          : 'border-border bg-card hover:bg-accent/50',
                      )}
                    >
                      <DotIcon kind={item.type} grid className="size-6 shrink-0 text-dot-on" />
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-[510] text-foreground">
                          {item.label}
                        </span>
                        <span className="block truncate text-[11px] text-muted-foreground">
                          {item.hint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <Field>
                <FieldLabel>Title</FieldLabel>
                <Input
                  value={draftSubTitle}
                  onChange={(e) => setDraftSubTitle(e.target.value)}
                  placeholder={`e.g. ${draftSubType === 'sheet' ? 'Q3 Financial Model' : 'Architecture Spec'}`}
                />
              </Field>
            </div>
          ) : (
            <Field>
              <FieldLabel>Artifact URL or UUID</FieldLabel>
              <Input
                value={draftLinkInput}
                onChange={(e) => setDraftLinkInput(e.target.value)}
                placeholder="https://pokki.me/p/<uuid> or raw UUID"
                className="font-mono text-xs"
              />
            </Field>
          )}

          {addArtifactError && (
            <p className="text-xs text-destructive">{addArtifactError}</p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddArtifactOpen(false)}
              disabled={creatingSubArtifact}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="cta"
              onClick={() => void handleSubmitSubArtifact()}
              disabled={creatingSubArtifact}
            >
              {creatingSubArtifact
                ? 'Placing...'
                : addArtifactTab === 'create'
                  ? 'Create & Place'
                  : 'Link & Place'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(fullscreenNode)}
        onOpenChange={(open) => {
          if (!open) {
            if (fullscreenNode?.kind === 'artifact') {
              setSubRefreshTick((t) => t + 1);
            }
            setFullscreenNodeId(null);
          }
        }}
      >
        {fullscreenNode && fullscreenNode.kind === 'html' && (
          <DialogContent className="flex h-[90vh] max-w-6xl flex-col gap-3 sm:max-w-6xl">
            <DialogHeader>
              <DialogTitle>{fullscreenNode.title}</DialogTitle>
            </DialogHeader>
            <iframe
              src={withRenderToken(
                `${sandboxOrigin}/render/${artifactId}/${encodeURIComponent(fullscreenNode.id)}`,
                artifactId,
              )}
              title={fullscreenNode.title}
              sandbox="allow-scripts allow-forms allow-popups allow-modals"
              className="min-h-0 flex-1 rounded-xl border border-border bg-white"
            />
          </DialogContent>
        )}
        {fullscreenNode && fullscreenNode.kind === 'artifact' && (
          <DialogContent className="flex h-[90vh] max-w-6xl flex-col gap-3 sm:max-w-6xl">
            <DialogHeader className="flex flex-row items-center justify-between gap-3 pr-8">
              <div className="flex min-w-0 items-center gap-2">
                <Badge variant="outline" className="font-mono text-[10px] uppercase">
                  {fullscreenNode.artifactType}
                </Badge>
                <DialogTitle className="truncate">{fullscreenNode.title}</DialogTitle>
              </div>
              <a
                href={`/p/${fullscreenNode.artifactId}${subSecrets[fullscreenNode.artifactId] ? `#edit=${encodeURIComponent(subSecrets[fullscreenNode.artifactId]!)}` : ''}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] border border-border px-2.5 text-xs font-[510] text-foreground transition-colors hover:bg-accent"
              >
                Open in Tab <ExternalLink className="size-3" />
              </a>
            </DialogHeader>
            <iframe
              src={`/p/${fullscreenNode.artifactId}?embed=1${subSecrets[fullscreenNode.artifactId] ? `#edit=${encodeURIComponent(subSecrets[fullscreenNode.artifactId]!)}` : ''}`}
              title={fullscreenNode.title}
              className="min-h-0 flex-1 rounded-[10px] border border-border bg-background"
            />
          </DialogContent>
        )}
      </Dialog>

      <Dialog
        open={Boolean(lightbox)}
        onOpenChange={(open) => {
          if (!open) setLightbox(null);
        }}
      >
        {lightbox && (
          <DialogContent className="max-w-5xl sm:max-w-5xl">
            <DialogHeader>
              <DialogTitle>{lightbox.title}</DialogTitle>
            </DialogHeader>
            <div className="flex items-center justify-center overflow-hidden rounded-xl bg-black/40 p-2">
              <img
                src={lightbox.url}
                alt={lightbox.title}
                className="max-h-[75vh] max-w-full rounded-lg object-contain"
              />
            </div>
          </DialogContent>
        )}
      </Dialog>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildCanvasMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

export function CanvasStudio(props: CanvasStudioProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}

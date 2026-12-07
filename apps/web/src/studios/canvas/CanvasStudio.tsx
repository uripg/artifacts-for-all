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
import type {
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
  FileText,
  Frame,
  Globe,
  ImagePlus,
  LayoutGrid,
  Maximize2,
  MessageSquare,
  MousePointer2,
  PanelLeft,
  Pencil,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { uploadAsset } from '../../lib/api.js';
import { PageFrameNode } from './nodes/PageFrameNode.js';
import { HtmlNode } from './nodes/HtmlNode.js';
import { ImageNode } from './nodes/ImageNode.js';
import { VideoNode } from './nodes/VideoNode.js';
import { MarkdownNode } from './nodes/MarkdownNode.js';
import { CodeNode } from './nodes/CodeNode.js';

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

function resolveClientSandboxOrigin(): string {
  if (typeof window === 'undefined') return 'https://artifacts-sandbox.kedalen.dev';
  const h = window.location.hostname;
  if (h === 'localhost' || h === '127.0.0.1' || h === '[::1]') {
    return window.location.origin;
  }
  return 'https://artifacts-sandbox.kedalen.dev';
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [editingHtmlNode, setEditingHtmlNode] = useState<{
    id: string;
    title: string;
    html: string;
  } | null>(null);
  const [fullscreenNodeId, setFullscreenNodeId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<{ url: string; title: string } | null>(null);
  const [selectedFlowId, setSelectedFlowId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    target: 'pane' | 'node' | 'page';
    id?: string;
    flowPos?: { x: number; y: number };
  } | null>(null);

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

  const buildFlowNodes = useCallback(
    (prevNodes: Node[]): Node[] => {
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
          draggable: canEdit,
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
          draggable: canEdit,
          selectable: true,
          selected: prev?.selected,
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
        }
      });

      return [...pageNodes, ...contentNodes];
    },
    [
      artifactId,
      canEdit,
      data.nodes,
      data.pages,
      handleChangeViewport,
      handleDeleteNode,
      handleDeletePage,
      handleEditHtml,
      handleUpdateCode,
      handleUpdateMarkdown,
      sandboxOrigin,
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
    setRfNodes((prev) => buildFlowNodes(prev));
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
    body { margin: 0; font-family: system-ui, sans-serif; display: grid; place-items: center; min-height: 100vh; background: linear-gradient(135deg, #1e1b4b, #312e81); color: #fff; }
    .card { padding: 2rem; border-radius: 1rem; background: rgba(255,255,255,0.08); backdrop-filter: blur(8px); text-align: center; }
    button { margin-top: 1rem; padding: 0.5rem 1rem; border-radius: 0.5rem; border: 0; background: #6366f1; color: #fff; font-weight: 600; cursor: pointer; }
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
    try {
      const basePos = dropPos || centerFlowPosition();
      let offset = 0;
      const newNodes: CanvasNode[] = [];

      for (const file of Array.from(files)) {
        const isImage = file.type.startsWith('image/');
        const isVideo = file.type.startsWith('video/');
        if (!isImage && !isVideo) continue;

        const uploaded = await uploadAsset(artifactId, file, editSecret);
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

  const fullscreenNode = fullscreenNodeId
    ? data.nodes.find((n) => n.id === fullscreenNodeId && n.kind === 'html')
    : null;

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
          icon: <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />,
          onSelect: () => onOpenComments?.(),
        },
        {
          label: 'Fit page to view',
          icon: <Maximize2 className="h-3.5 w-3.5 text-zinc-500" />,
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
            icon: <Trash2 className="h-3.5 w-3.5 text-red-500" />,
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
              : node.title || node.id;
      const items: ContextMenuEntry[] = [
        {
          label: `Comment on ${node.title || node.kind}`,
          icon: <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />,
          onSelect: () => onOpenComments?.(),
        },
        {
          label: 'Fit to view',
          icon: <Maximize2 className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () =>
            rf.fitBounds(
              { x: node.x, y: node.y, width: node.width, height: node.height },
              { padding: 0.25, duration: 350 },
            ),
        },
        {
          label: 'Copy content',
          icon: <Copy className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () => void navigator.clipboard?.writeText(copyPayload),
        },
      ];
      if (canEdit) {
        items.push({ type: 'separator' });
        if (node.kind === 'html') {
          items.push({
            label: 'Edit HTML',
            icon: <Pencil className="h-3.5 w-3.5 text-emerald-500" />,
            onSelect: () => handleEditHtml(node.id),
          });
        }
        items.push(
          {
            label: 'Duplicate',
            icon: <Copy className="h-3.5 w-3.5 text-zinc-500" />,
            onSelect: () => duplicateNode(node.id),
          },
          {
            label: 'Bring to front',
            icon: <ArrowUp className="h-3.5 w-3.5 text-zinc-500" />,
            onSelect: () => bringNodeToFront(node.id),
          },
          { type: 'separator' },
          {
            label: 'Delete',
            icon: <Trash2 className="h-3.5 w-3.5 text-red-500" />,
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
        icon: <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />,
        onSelect: () => onOpenComments?.(),
      },
      {
        label: 'Fit all in view',
        icon: <Maximize2 className="h-3.5 w-3.5 text-zinc-500" />,
        onSelect: () => rf.fitView({ padding: 0.12, duration: 350 }),
      },
    ];
    if (canEdit) {
      items.push(
        { type: 'separator' },
        {
          label: 'Add Page frame here',
          icon: <Frame className="h-3.5 w-3.5 text-indigo-500" />,
          onSelect: () => addPage(pos),
        },
        {
          label: 'Add HTML frame here',
          icon: <Globe className="h-3.5 w-3.5 text-emerald-500" />,
          onSelect: () => addHtmlFrame(pos),
        },
        {
          label: 'Add Markdown note here',
          icon: <FileText className="h-3.5 w-3.5 text-amber-500" />,
          onSelect: () => addMarkdownNote(pos),
        },
        {
          label: 'Add Code snippet here',
          icon: <Code className="h-3.5 w-3.5 text-cyan-500" />,
          onSelect: () => addCodeCard(pos),
        },
      );
    }
    return items;
  };

  return (
    <div
      className="relative flex h-full w-full overflow-hidden bg-zinc-100 dark:bg-zinc-950"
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
        <aside className="z-20 flex h-full w-60 shrink-0 flex-col border-r border-zinc-200 bg-white/95 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/95">
          <div className="flex items-center justify-between border-b border-zinc-200 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:border-zinc-800">
            <span className="flex items-center gap-1.5">
              <LayoutGrid className="h-3.5 w-3.5" />
              Pages & Nodes
            </span>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded p-1 hover:bg-zinc-100 dark:hover:bg-zinc-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-2.5 text-xs">
            <div>
              <div className="mb-1.5 px-1.5 text-[11px] font-semibold text-zinc-400">
                Pages ({data.pages.length})
              </div>
              {data.pages.length === 0 ? (
                <div className="px-1.5 text-[11px] text-zinc-500">No pages yet</div>
              ) : (
                <div className="space-y-1">
                  {data.pages.map((p) => (
                    <button
                      key={p.id}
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
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-900"
                    >
                      <Frame className="h-3.5 w-3.5 shrink-0 text-indigo-500" />
                      <span className="truncate font-medium">{p.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="mb-1.5 px-1.5 text-[11px] font-semibold text-zinc-400">
                Nodes ({data.nodes.length})
              </div>
              <div className="space-y-1">
                {data.nodes.map((n) => (
                  <button
                    key={n.id}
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
                    className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-zinc-100 dark:hover:bg-zinc-900"
                  >
                    <span className="truncate">{n.title || n.id}</span>
                    <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] uppercase text-zinc-500 dark:bg-zinc-900">
                      {n.kind}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>
      )}

      <div className="relative flex-1">
        <ReactFlow
          nodes={rfNodes}
          edges={flowEdges}
          nodeTypes={NODE_TYPES}
          onNodesChange={onNodesChange}
          onSelectionChange={handleSelectionChange}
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
          <Controls />
          <MiniMap pannable zoomable />
          <RemoteCursors peers={peers} />

          {!sidebarOpen && (
            <Panel position="top-left">
              <button
                onClick={() => setSidebarOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white/95 px-3 py-1.5 text-xs font-medium shadow-md backdrop-blur hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900/95"
              >
                <PanelLeft className="h-3.5 w-3.5" />
                Pages
              </button>
            </Panel>
          )}

          {(selectedNode || selectedPage) && (
            <Panel position="top-center">
              <SelectionActionBar className="afa-canvas-selection-actions">
                <span className="max-w-44 truncate rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                  {selectedNode
                    ? selectedNode.title || selectedNode.kind
                    : selectedPage?.title || 'Page'}
                </span>
                <SelectionActionButton
                  icon={<MessageSquare className="h-3 w-3 text-indigo-500" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<Maximize2 className="h-3 w-3 text-zinc-500" />}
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
                    icon={<Pencil className="h-3 w-3 text-emerald-500" />}
                    label="Edit HTML"
                    onClick={() => handleEditHtml(selectedNode.id)}
                  />
                )}
                {canEdit && selectedNode && (
                  <SelectionActionButton
                    icon={<Copy className="h-3 w-3 text-zinc-500" />}
                    label="Duplicate"
                    onClick={() => duplicateNode(selectedNode.id)}
                  />
                )}
                {canEdit && (
                  <SelectionActionButton
                    icon={<Trash2 className="h-3 w-3" />}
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
              <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white/95 p-1.5 shadow-xl backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95">
                <button
                  onClick={() => addPage()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Frame className="h-3.5 w-3.5 text-indigo-500" /> Page
                </button>
                <button
                  onClick={() => addHtmlFrame()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Globe className="h-3.5 w-3.5 text-emerald-500" /> HTML
                </button>
                <button
                  onClick={() => addMarkdownNote()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <FileText className="h-3.5 w-3.5 text-amber-500" /> Note
                </button>
                <button
                  onClick={() => addCodeCard()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Code className="h-3.5 w-3.5 text-cyan-500" /> Code
                </button>
                <button
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 disabled:opacity-50 dark:hover:bg-zinc-800"
                >
                  <ImagePlus className="h-3.5 w-3.5 text-pink-500" />
                  {uploading ? 'Uploading...' : 'Media'}
                </button>
                <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
                <button
                  onClick={() =>
                    onChange(dataRef.current, { checkpoint: true, message: 'Manual checkpoint' })
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                  title="Save version snapshot"
                >
                  <Save className="h-3.5 w-3.5" /> Save Version
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*"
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

      {editingHtmlNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
          <div className="flex h-[80vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <input
                value={editingHtmlNode.title}
                onChange={(e) =>
                  setEditingHtmlNode({ ...editingHtmlNode, title: e.target.value })
                }
                className="rounded-lg border border-zinc-200 bg-transparent px-2.5 py-1 text-sm font-semibold outline-none focus:border-indigo-500 dark:border-zinc-800"
              />
              <div className="flex items-center gap-2">
                <button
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
                  className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                >
                  Apply & Save
                </button>
                <button
                  onClick={() => setEditingHtmlNode(null)}
                  className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <textarea
              value={editingHtmlNode.html}
              onChange={(e) =>
                setEditingHtmlNode({ ...editingHtmlNode, html: e.target.value })
              }
              className="flex-1 resize-none bg-zinc-950 p-4 font-mono text-xs text-zinc-100 outline-none"
            />
          </div>
        </div>
      )}

      {fullscreenNode && fullscreenNode.kind === 'html' && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/80 p-4 backdrop-blur-xs">
          <div className="mb-2 flex items-center justify-between text-white">
            <span className="text-sm font-semibold">{fullscreenNode.title}</span>
            <button
              onClick={() => setFullscreenNodeId(null)}
              className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium hover:bg-zinc-700"
            >
              Close Fullscreen
            </button>
          </div>
          <iframe
            src={`${sandboxOrigin}/render/${artifactId}/${encodeURIComponent(fullscreenNode.id)}`}
            title={fullscreenNode.title}
            sandbox="allow-scripts allow-forms allow-popups allow-modals"
            className="flex-1 rounded-xl border border-zinc-700 bg-white"
          />
        </div>
      )}

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-6 backdrop-blur-xs"
        >
          <div className="mb-3 text-sm font-medium text-white">{lightbox.title}</div>
          <img
            src={lightbox.url}
            alt={lightbox.title}
            className="max-h-[85vh] max-w-[90vw] rounded-xl shadow-2xl"
          />
        </div>
      )}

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

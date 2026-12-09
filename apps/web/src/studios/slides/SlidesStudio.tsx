import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { SlideElementSchema } from '@afa/shared';
import { freshCopies, readClip, shiftOrder, writeClip } from '../../lib/clipboard.js';
import { useSelectionCommands } from '../../lib/selectionKeys.js';
import { KeyHint } from '../../components/CommandCenter.js';
import type {
  CommentAnchor,
  PeerPresence,
  SlideElement,
  SlideItem,
  SlidesData,
  SlidesTheme,
} from '@afa/shared';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Code,
  Copy,
  Crosshair,
  Grid,
  ImagePlus,
  List,
  MessageSquare,
  MousePointer2,
  Palette,
  Pencil,
  Play,
  Plus,
  Save,
  StickyNote,
  Table as TableIcon,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { CodeEditor } from '@/components/code/CodeEditor';
import { CodeText } from '@/components/code/CodeText';
import { Toggle } from '@/components/ui/toggle';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { uploadAsset } from '../../lib/api.js';
import { resolveClientSandboxOrigin } from '../../lib/origin.js';
import { withRenderToken } from '../../lib/renderToken.js';
import { HotkeysProvider, useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { useHotkeyLabel } from '../../lib/hotkeys.js';
import { editSource, pickedAnchor, useEditInPlace, usePicker, type InPlaceMessage, type Picked } from '../../lib/picker.js';
import { usePageRuntime } from '../../lib/pageRuntime.js';

interface SlidesStudioProps {
  artifactId: string;
  data: SlidesData;
  canEdit: boolean;
  editSecret: string | null;
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (nextData: SlidesData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onPresenceUpdate?: (patch: Partial<Omit<PeerPresence, 'clientId' | 'color' | 'role'>>) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

const THEMES: Record<
  SlidesTheme,
  { label: string; bg: string; text: string; muted: string; card: string; border: string }
> = {
  dark: {
    label: 'Dark',
    bg: '#09090b',
    text: '#f4f4f5',
    muted: '#a1a1aa',
    card: '#18181b',
    border: '#27272a',
  },
  light: {
    label: 'Light',
    bg: '#f8fafc',
    text: '#0f172a',
    muted: '#64748b',
    card: '#ffffff',
    border: '#e2e8f0',
  },
  indigo: {
    label: 'Indigo',
    bg: '#1e1b4b',
    text: '#f8fafc',
    muted: '#a5b4fc',
    card: '#312e81',
    border: '#4338ca',
  },
  emerald: {
    label: 'Emerald',
    bg: '#022c22',
    text: '#ecfdf5',
    muted: '#6ee7b7',
    card: '#064e3b',
    border: '#047857',
  },
  warm: {
    label: 'Warm',
    bg: '#1c1917',
    text: '#fafaf9',
    muted: '#d6d3d1',
    card: '#292524',
    border: '#44403c',
  },
};

function makeTemplateSlide(kind: 'title' | 'content' | 'two-col' | 'code' | 'blank'): SlideItem {
  const id = `slide-${Date.now().toString(36)}`;
  switch (kind) {
    case 'title':
      return {
        id,
        layout: 'title',
        title: 'Section Title',
        subtitle: 'Subtitle or key takeaway',
        elements: [],
      };
    case 'two-col':
      return {
        id,
        layout: 'two-col',
        title: 'Comparison',
        elements: [
          {
            id: `el-${Date.now().toString(36)}-1`,
            kind: 'bullets',
            x: 6,
            y: 24,
            w: 42,
            h: 64,
            items: ['Left column point 1', 'Left column point 2'],
          },
          {
            id: `el-${Date.now().toString(36)}-2`,
            kind: 'bullets',
            x: 52,
            y: 24,
            w: 42,
            h: 64,
            items: ['Right column point 1', 'Right column point 2'],
          },
        ],
      };
    case 'code':
      return {
        id,
        layout: 'code',
        title: 'Code Walkthrough',
        elements: [
          {
            id: `el-${Date.now().toString(36)}-1`,
            kind: 'code',
            x: 6,
            y: 24,
            w: 88,
            h: 64,
            language: 'typescript',
            code: 'export async function publishArtifact() {\n  return { ok: true };\n}',
          },
        ],
      };
    case 'blank':
      return { id, layout: 'blank', elements: [] };
    default:
      return {
        id,
        layout: 'content',
        title: 'Key Takeaways',
        elements: [
          {
            id: `el-${Date.now().toString(36)}-1`,
            kind: 'bullets',
            x: 7,
            y: 24,
            w: 86,
            h: 64,
            items: ['First key insight', 'Second key insight', 'Next steps'],
          },
        ],
      };
  }
}

function SlideStage({
  artifactId,
  slide,
  themeKey,
  sandboxOrigin,
  editable,
  selectedElementId,
  peers = [],
  onSelectElement,
  onChangeSlide,
  onCursorMove,
  onElementContextMenu,
  onStageContextMenu,
  onOpenComments,
  onCopyElement,
  onDuplicateElement,
  onBringElementFront,
  onDeleteElement,
  onPickElement,
  onEditInPlace,
}: {
  artifactId: string;
  slide: SlideItem;
  themeKey: SlidesTheme;
  sandboxOrigin: string;
  editable: boolean;
  selectedElementId: string | null;
  peers?: PeerPresence[];
  onSelectElement?: (id: string | null) => void;
  onChangeSlide?: (nextSlide: SlideItem, checkpoint?: boolean) => void;
  onCursorMove?: (cursor: { x: number; y: number }) => void;
  onElementContextMenu?: (e: React.MouseEvent, el: SlideElement) => void;
  onStageContextMenu?: (e: React.MouseEvent) => void;
  onOpenComments?: () => void;
  onCopyElement?: (el: SlideElement) => void;
  onDuplicateElement?: (elId: string) => void;
  onBringElementFront?: (elId: string) => void;
  onDeleteElement?: (elId: string) => void;
  onPickElement?: (picked: Picked) => void;
  onEditInPlace?: (m: InPlaceMessage) => string | null;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const htmlFrameRef = useRef<HTMLIFrameElement>(null);
  usePageRuntime(htmlFrameRef, `slide-${slide.id}`, { slideId: slide.id });
  const onInPlace = useCallback((m: InPlaceMessage) => onEditInPlace?.(m) ?? 'Editing is off.', [onEditInPlace]);
  const inPlace = useEditInPlace(htmlFrameRef, onInPlace);
  const onPicked = useCallback((p: Picked) => onPickElement?.(p), [onPickElement]);
  const picker = usePicker(htmlFrameRef, onPicked, {
    keys: Boolean(onPickElement),
    onEdit: editable && onEditInPlace ? inPlace.editPicked : undefined,
  });
  const [editingElId, setEditingElId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState(false);

  const theme = THEMES[themeKey] || THEMES.dark;
  const bgStyle = slide.background || theme.bg;

  const startDrag = (e: React.PointerEvent, el: SlideElement, mode: 'move' | 'resize') => {
    if (!editable || !onChangeSlide || !stageRef.current) return;
    if (editingElId === el.id) return;
    e.stopPropagation();
    onSelectElement?.(el.id);

    const rect = stageRef.current.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const orig = { x: el.x, y: el.y, w: el.w, h: el.h };

    const onMove = (ev: PointerEvent) => {
      const dxPct = ((ev.clientX - startX) / rect.width) * 100;
      const dyPct = ((ev.clientY - startY) / rect.height) * 100;
      const nextElements = slide.elements.map((item) => {
        if (item.id !== el.id) return item;
        if (mode === 'move') {
          return {
            ...item,
            x: Math.max(0, Math.min(100 - item.w, Math.round((orig.x + dxPct) * 10) / 10)),
            y: Math.max(0, Math.min(100 - item.h, Math.round((orig.y + dyPct) * 10) / 10)),
          };
        }
        return {
          ...item,
          w: Math.max(8, Math.min(100 - item.x, Math.round((orig.w + dxPct) * 10) / 10)),
          h: Math.max(8, Math.min(100 - item.y, Math.round((orig.h + dyPct) * 10) / 10)),
        };
      });
      onChangeSlide({ ...slide, elements: nextElements });
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const stagePeers = peers.filter((p) => p.slideState?.slideId === slide.id);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!onCursorMove) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    onCursorMove({
      x: Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100)),
    });
  };

  const renderRemoteCursors = () => (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {stagePeers
        .filter((p) => p.cursor)
        .map((peer) => (
          <div
            key={peer.clientId}
            className="afa-slide-cursor absolute flex items-center gap-1 transition-all duration-75"
            style={{ left: `${peer.cursor!.x}%`, top: `${peer.cursor!.y}%` }}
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
        ))}
    </div>
  );

  if (slide.html) {
    return (
      <div
        onPointerMove={handleStagePointerMove}
        onContextMenu={(e) => {
          e.preventDefault();
          onStageContextMenu?.(e);
        }}
        className="relative aspect-video w-full overflow-hidden rounded-xl border shadow-2xl"
        style={{ background: bgStyle, borderColor: theme.border }}
      >
        <iframe
          ref={htmlFrameRef}
          key={slide.html} // the frame renders the saved HTML: reload it when that changes
          src={withRenderToken(
            `${sandboxOrigin}/render/${artifactId}/${encodeURIComponent(slide.id)}`,
            artifactId,
          )}
          title={slide.title || slide.id}
          sandbox="allow-scripts allow-forms allow-popups allow-modals"
          className="h-full w-full border-0"
        />
        {renderRemoteCursors()}
        {editable && onEditInPlace && (
          <Button
            type="button"
            variant={inPlace.active ? 'secondary' : 'outline'}
            size="icon-sm"
            aria-pressed={inPlace.active}
            onClick={() => inPlace.setEditing(!inPlace.active)}
            className="absolute top-2 right-12 z-40"
            title={inPlace.active ? 'Done editing text' : 'Edit text on the slide'}
          >
            <Pencil />
          </Button>
        )}
        {onPickElement && (
          <Button
            type="button"
            variant={picker.active ? 'secondary' : 'outline'}
            size="icon-sm"
            aria-pressed={picker.active}
            onClick={() => picker.setPicking(!picker.active)}
            className="absolute top-2 right-2 z-40"
            title={picker.active ? 'Cancel picking' : 'Pick an element to comment on'}
          >
            <Crosshair />
          </Button>
        )}
      </div>
    );
  }

  const isTitleLayout = slide.layout === 'title';
  const selectedEl = selectedElementId
    ? slide.elements.find((item) => item.id === selectedElementId) ?? null
    : null;

  return (
    <div
      ref={stageRef}
      onClick={() => onSelectElement?.(null)}
      onPointerMove={handleStagePointerMove}
      onContextMenu={(e) => {
        e.preventDefault();
        onStageContextMenu?.(e);
      }}
      className="relative aspect-video w-full select-none overflow-hidden rounded-xl border shadow-2xl"
      style={{ background: bgStyle, color: theme.text, borderColor: theme.border }}
    >
      {(slide.title !== undefined || editable) && (
        <div
          className={`absolute left-[6%] right-[6%] ${
            isTitleLayout ? 'top-[32%] text-center' : 'top-[6%]'
          }`}
        >
          {editingTitle && editable && onChangeSlide ? (
            <input
              autoFocus
              value={slide.title || ''}
              onChange={(e) => onChangeSlide({ ...slide, title: e.target.value })}
              onBlur={() => setEditingTitle(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setEditingTitle(false);
              }}
              className={`w-full bg-transparent font-bold outline-none ${
                isTitleLayout ? 'text-center text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
              }`}
            />
          ) : (
            <h2
              onDoubleClick={(e) => {
                if (!editable) return;
                e.stopPropagation();
                setEditingTitle(true);
              }}
              className={`font-bold tracking-tight ${
                isTitleLayout ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'
              }`}
            >
              {slide.title || (editable ? 'Double-click to add title' : '')}
            </h2>
          )}

          {slide.subtitle !== undefined && (
            <p
              className="mt-2 text-sm sm:text-base"
              style={{ color: theme.muted }}
              onDoubleClick={(e) => {
                if (!editable || !onChangeSlide) return;
                e.stopPropagation();
                const next = window.prompt('Edit subtitle:', slide.subtitle || '');
                if (next !== null) onChangeSlide({ ...slide, subtitle: next });
              }}
            >
              {slide.subtitle}
            </p>
          )}
        </div>
      )}

      {slide.elements.map((el) => {
        const selected = selectedElementId === el.id;
        const editing = editable && editingElId === el.id;
        const remoteSelector = stagePeers.find((p) => p.slideState?.elementId === el.id);

        return (
          <div
            key={el.id}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              if (e.button !== 0) return;
              if (!editable) {
                e.stopPropagation();
                onSelectElement?.(el.id);
                return;
              }
              startDrag(e, el, 'move');
            }}
            onContextMenu={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onSelectElement?.(el.id);
              onElementContextMenu?.(e, el);
            }}
            onDoubleClick={(e) => {
              if (!editable) return;
              e.stopPropagation();
              setEditingElId(el.id);
            }}
            style={{
              left: `${el.x}%`,
              top: `${el.y}%`,
              width: `${el.w}%`,
              height: `${el.h}%`,
              ...(remoteSelector && !selected
                ? { outline: `2px dashed ${remoteSelector.color}`, outlineOffset: '2px' }
                : {}),
            }}
            className={cn(
              'absolute rounded-lg p-2 transition-shadow',
              selected ? 'ring-2 ring-primary' : editable && 'hover:ring-1 hover:ring-primary/40',
            )}
          >
            {remoteSelector && (
              <span
                className="afa-slide-peer-el-tag pointer-events-none absolute -top-5 left-0 z-20 rounded px-1.5 py-0.5 text-[10px] font-semibold text-white shadow"
                style={{ backgroundColor: remoteSelector.color }}
              >
                {remoteSelector.name}
              </span>
            )}
            {el.kind === 'text' &&
              (editing && onChangeSlide ? (
                <textarea
                  autoFocus
                  value={el.text}
                  onChange={(e) =>
                    onChangeSlide({
                      ...slide,
                      elements: slide.elements.map((it) =>
                        it.id === el.id && it.kind === 'text' ? { ...it, text: e.target.value } : it,
                      ),
                    })
                  }
                  onBlur={() => setEditingElId(null)}
                  className="h-full w-full resize-none bg-transparent text-sm outline-none"
                />
              ) : (
                <div
                  style={{
                    fontSize: el.fontSize ? `${el.fontSize}px` : undefined,
                    fontWeight: el.bold ? 700 : 400,
                    color: el.color || theme.text,
                    textAlign: el.align || 'left',
                  }}
                  className="h-full w-full whitespace-pre-wrap text-sm sm:text-base"
                >
                  {el.text}
                </div>
              ))}

            {el.kind === 'bullets' &&
              (editing && onChangeSlide ? (
                <textarea
                  autoFocus
                  value={el.items.join('\n')}
                  onChange={(e) =>
                    onChangeSlide({
                      ...slide,
                      elements: slide.elements.map((it) =>
                        it.id === el.id && it.kind === 'bullets'
                          ? { ...it, items: e.target.value.split('\n') }
                          : it,
                      ),
                    })
                  }
                  onBlur={() => setEditingElId(null)}
                  className="h-full w-full resize-none bg-transparent text-sm outline-none"
                />
              ) : (
                <ul
                  style={{
                    fontSize: el.fontSize ? `${el.fontSize}px` : undefined,
                    color: el.color || theme.text,
                  }}
                  className="flex list-disc flex-col gap-1.5 pl-5 text-sm sm:text-base"
                >
                  {el.items.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ))}

            {el.kind === 'code' &&
              (editing && onChangeSlide ? (
                <CodeEditor
                  autoFocus
                  lang={el.language}
                  ariaLabel="Slide code"
                  toolbar={false} // a slide box is too short to spare a row; Shift+Alt+F still formats
                  value={el.code}
                  onChange={(code) =>
                    onChangeSlide({
                      ...slide,
                      elements: slide.elements.map((it) =>
                        it.id === el.id && it.kind === 'code' ? { ...it, code } : it,
                      ),
                    })
                  }
                  onBlur={() => setEditingElId(null)}
                  className="syn-dark h-full w-full rounded-lg bg-code text-white/90"
                />
              ) : (
                <pre className="syn-dark h-full w-full overflow-auto rounded-lg border border-white/10 bg-code p-3 font-mono text-xs text-white/90">
                  <code><CodeText code={el.code} lang={el.language} /></code>
                </pre>
              ))}

            {el.kind === 'table' && (
              <div className="h-full w-full overflow-auto rounded-lg border" style={{ borderColor: theme.border }}>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr style={{ backgroundColor: theme.card }}>
                      {el.headers.map((h, i) => (
                        <th key={i} className="border-b px-3 py-2 text-left font-semibold" style={{ borderColor: theme.border }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {el.rows.map((row, ri) => (
                      <tr key={ri}>
                        {row.map((cell, ci) => (
                          <td key={ci} className="border-b px-3 py-1.5" style={{ borderColor: theme.border }}>
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {el.kind === 'shape' && (
              <div
                className="flex h-full w-full items-center justify-center rounded-xl border p-2 text-center text-sm"
                style={{
                  backgroundColor: el.fill || theme.card,
                  borderColor: el.stroke || theme.border,
                }}
              >
                {el.text}
              </div>
            )}

            {el.kind === 'image' && (
              <img
                src={`/p/${artifactId}/assets/${el.assetId}`}
                alt={el.alt || 'Slide asset'}
                draggable={false}
                className="h-full w-full rounded-lg object-contain"
              />
            )}

            {el.kind === 'video' && (
              <video
                src={`/p/${artifactId}/assets/${el.assetId}`}
                controls
                playsInline
                autoPlay={el.autoplay}
                loop={el.loop}
                muted={el.muted}
                className="h-full w-full rounded-lg bg-black object-contain"
              />
            )}

            {editable && selected && (
              <div
                onPointerDown={(e) => startDrag(e, el, 'resize')}
                className="absolute -bottom-1.5 -right-1.5 size-3.5 cursor-nwse-resize rounded-full border border-background bg-primary shadow"
                title="Drag to resize"
              />
            )}
          </div>
        );
      })}

      {selectedEl && onOpenComments && (
        <div
          className="pointer-events-none absolute z-30"
          style={
            selectedEl.y < 12
              ? { left: '50%', top: '10px', transform: 'translateX(-50%)' }
              : {
                  left: `${Math.min(82, Math.max(18, selectedEl.x + selectedEl.w / 2))}%`,
                  top: `${Math.max(2, selectedEl.y - 8)}%`,
                  transform: 'translateX(-50%)',
                }
          }
        >
          <SelectionActionBar className="afa-slides-selection-actions">
            <SelectionActionButton
              icon={<MessageSquare className="size-3 text-primary" />}
              label="Comment"
              onClick={onOpenComments}
            />
            {onCopyElement && (
              <SelectionActionButton
                icon={<Copy className="size-3 text-muted-foreground" />}
                label="Copy"
                onClick={() => onCopyElement(selectedEl)}
              />
            )}
            {editable && selectedEl.kind === 'text' && (
              <SelectionActionButton
                icon={<Pencil className="size-3 text-foreground" />}
                label="Edit"
                onClick={() => setEditingElId(selectedEl.id)}
              />
            )}
            {editable && onDuplicateElement && (
              <SelectionActionButton
                icon={<Copy className="size-3 text-muted-foreground" />}
                label="Duplicate"
                onClick={() => onDuplicateElement(selectedEl.id)}
              />
            )}
            {editable && onBringElementFront && (
              <SelectionActionButton
                icon={<ArrowUp className="size-3 text-muted-foreground" />}
                label="Front"
                onClick={() => onBringElementFront(selectedEl.id)}
              />
            )}
            {editable && onDeleteElement && (
              <SelectionActionButton
                icon={<Trash2 className="h-3 w-3" />}
                label="Delete"
                danger
                onClick={() => onDeleteElement(selectedEl.id)}
              />
            )}
          </SelectionActionBar>
        </div>
      )}

      {renderRemoteCursors()}
    </div>
  );
}

export function SlidesStudio({
  artifactId,
  data,
  canEdit,
  editSecret,
  peers,
  jumpAnchor,
  onChange,
  onPresenceUpdate,
  onSelectionAnchorChange,
  onOpenComments,
}: SlidesStudioProps) {
  const slides = useMemo(
    () =>
      data.slides.length > 0
        ? data.slides
        : [{ id: 'slide-1', title: 'Title Slide', layout: 'title', elements: [] }],
    [data.slides],
  );

  const [activeIdx, setActiveIdx] = useState(0);
  const [selectedElId, setSelectedElId] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(true);
  const [presenterOpen, setPresenterOpen] = useState(false);
  const [presenterGrid, setPresenterGrid] = useState(false);
  const [presenterNotes, setPresenterNotes] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    target: 'stage' | 'element' | 'thumb';
    elementId?: string;
    slideIdx?: number;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sandboxOrigin = useMemo(() => resolveClientSandboxOrigin(), []);

  const safeIdx = Math.min(activeIdx, slides.length - 1);
  // Slides removed by someone else: bring the index back in range, so prev/next step from what is shown.
  useEffect(() => {
    if (activeIdx > 0 && activeIdx > slides.length - 1) setActiveIdx(Math.max(0, slides.length - 1));
  }, [activeIdx, slides.length]);
  // Every presenter entry starts on the slide, without the grid or notes left from last time.
  const openPresenter = () => {
    setPresenterGrid(false);
    setPresenterNotes(false);
    setPresenterOpen(true);
  };
  const activeSlide = slides[safeIdx];
  const themeKey = (
    data.theme && data.theme in THEMES ? data.theme : 'dark'
  ) as SlidesTheme;

  const onPresenceRef = useRef(onPresenceUpdate);
  onPresenceRef.current = onPresenceUpdate;
  const onSelectionAnchorRef = useRef(onSelectionAnchorChange);
  onSelectionAnchorRef.current = onSelectionAnchorChange;

  useEffect(() => {
    onPresenceRef.current?.({
      slideState: { slideId: activeSlide.id, elementId: selectedElId },
    });
  }, [activeSlide.id, selectedElId]);

  useEffect(() => {
    if (!jumpAnchor) return;
    const { anchor } = jumpAnchor;
    if (anchor.slideId) {
      const idx = slides.findIndex((s) => s.id === anchor.slideId);
      if (idx >= 0) setActiveIdx(idx);
    }
    setSelectedElId(anchor.elementId ?? null);
  }, [jumpAnchor, slides]);

  const handleSelectElement = (elId: string | null) => {
    setSelectedElId(elId);
    if (!elId) {
      onSelectionAnchorRef.current?.(null);
      return;
    }
    const el = activeSlide.elements.find((item) => item.id === elId);
    const prefix = `Slide ${safeIdx + 1}`;
    let label = `${prefix} · ${el?.kind || 'element'}`;
    if (el?.kind === 'text') {
      const snippet = el.text.replace(/\s+/g, ' ').trim();
      if (snippet) {
        label = `${prefix} · “${snippet.length > 24 ? `${snippet.slice(0, 21)}...` : snippet}”`;
      }
    }
    onSelectionAnchorRef.current?.({
      slideId: activeSlide.id,
      elementId: elId,
      label,
    });
  };

  const gridKey = useHotkeyLabel('present.grid');
  const notesKey = useHotkeyLabel('present.notes');
  const exitKey = useHotkeyLabel('present.exit');

  const updateSlide = (nextSlide: SlideItem, checkpoint = false) => {
    const nextSlides = slides.map((s, i) => (i === safeIdx ? nextSlide : s));
    onChange(
      { ...data, slides: nextSlides },
      checkpoint ? { checkpoint: true, message: `Updated slide ${safeIdx + 1}` } : undefined,
    );
  };

  const addSlide = (kind: 'title' | 'content' | 'two-col' | 'code' | 'blank') => {
    const created = makeTemplateSlide(kind);
    const nextSlides = [...slides];
    nextSlides.splice(safeIdx + 1, 0, created);
    onChange(
      { ...data, slides: nextSlides },
      { checkpoint: true, message: `Added ${kind} slide` },
    );
    setActiveIdx(safeIdx + 1);
  };

  const duplicateSlide = (idx: number) => {
    const clone: SlideItem = {
      ...structuredClone(slides[idx]),
      id: `slide-${Date.now().toString(36)}`,
    };
    const nextSlides = [...slides];
    nextSlides.splice(idx + 1, 0, clone);
    onChange({ ...data, slides: nextSlides }, { checkpoint: true, message: 'Duplicated slide' });
    setActiveIdx(idx + 1);
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const nextSlides = [...slides];
    const [removed] = nextSlides.splice(idx, 1);
    nextSlides.splice(target, 0, removed);
    onChange({ ...data, slides: nextSlides }, { checkpoint: true, message: 'Reordered slides' });
    setActiveIdx(target);
  };

  const deleteSlide = (idx: number) => {
    if (slides.length <= 1) return;
    const nextSlides = slides.filter((_, i) => i !== idx);
    onChange({ ...data, slides: nextSlides }, { checkpoint: true, message: 'Deleted slide' });
    setActiveIdx(Math.max(0, idx - 1));
  };

  const addElement = (el: SlideElement) => {
    updateSlide({ ...activeSlide, elements: [...activeSlide.elements, el] }, true);
    setSelectedElId(el.id);
  };

  const getElementText = (el: SlideElement): string => {
    if (el.kind === 'text') return el.text;
    if (el.kind === 'bullets') return el.items.join('\n');
    if (el.kind === 'code') return el.code;
    if (el.kind === 'table') {
      return [el.headers.join('\t'), ...el.rows.map((r) => r.join('\t'))].join('\n');
    }
    return activeSlide.title || el.kind;
  };

  const copyElementText = (el: SlideElement) => {
    void navigator.clipboard?.writeText(getElementText(el));
  };

  const duplicateElement = (elId: string) => {
    if (!canEdit) return;
    const src = activeSlide.elements.find((e) => e.id === elId);
    if (!src) return;
    const copy: SlideElement = {
      ...structuredClone(src),
      id: `el-${Date.now().toString(36)}`,
      x: Math.min(85, src.x + 4),
      y: Math.min(85, src.y + 4),
    };
    updateSlide({ ...activeSlide, elements: [...activeSlide.elements, copy] }, true);
    handleSelectElement(copy.id);
  };

  const bringElementToFront = (elId: string) => {
    if (!canEdit) return;
    const target = activeSlide.elements.find((e) => e.id === elId);
    if (!target) return;
    updateSlide({
      ...activeSlide,
      elements: [...activeSlide.elements.filter((e) => e.id !== elId), target],
    });
  };

  const sendElementToBack = (elId: string) => {
    if (!canEdit) return;
    const target = activeSlide.elements.find((e) => e.id === elId);
    if (!target) return;
    updateSlide({
      ...activeSlide,
      elements: [target, ...activeSlide.elements.filter((e) => e.id !== elId)],
    });
  };

  const deleteElement = (elId: string) => {
    if (!canEdit) return;
    updateSlide(
      { ...activeSlide, elements: activeSlide.elements.filter((el) => el.id !== elId) },
      true,
    );
    handleSelectElement(null);
  };

  // Selection commands (T-049). Slides select one element at a time, so there is no select all;
  // positions are percents of the slide, and one nudge step is 0.1% (about a pixel).
  const selEl = selectedElId ? activeSlide.elements.find((e) => e.id === selectedElId) ?? null : null;
  const clampPct = (v: number) => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
  useSelectionCommands({
    enabled: canEdit && !presenterOpen,
    hasSelection: Boolean(selEl),
    clear: () => handleSelectElement(null),
    remove: () => selEl && deleteElement(selEl.id),
    duplicate: () => selEl && duplicateElement(selEl.id),
    nudge: (dx, dy) =>
      selEl &&
      updateSlide({
        ...activeSlide,
        elements: activeSlide.elements.map((e) =>
          e.id === selEl.id ? { ...e, x: clampPct(e.x + dx * 0.1), y: clampPct(e.y + dy * 0.1) } : e,
        ),
      }),
    step: (dir) => {
      const els = activeSlide.elements;
      if (!els.length) return;
      const at = els.findIndex((e) => e.id === selectedElId);
      handleSelectElement(els[(at + dir + els.length) % els.length]!.id);
    },
    reorder: (dir) => selEl && updateSlide({ ...activeSlide, elements: shiftOrder(activeSlide.elements, new Set([selEl.id]), dir) }),
    copy: (dt) => {
      if (!selEl) return false;
      writeClip(dt, 'slide-elements', [selEl], getElementText(selEl));
      return true;
    },
    paste: (dt) => {
      const items = readClip(dt, 'slide-elements', SlideElementSchema);
      if (!items) return false;
      const copies = freshCopies(items, activeSlide.elements.map((e) => e.id), 4, 4).map((e) => ({ ...e, x: clampPct(e.x), y: clampPct(e.y) }));
      updateSlide({ ...activeSlide, elements: [...activeSlide.elements, ...copies] }, true);
      handleSelectElement(copies[0]!.id);
      return true;
    },
  });

  // Slide navigation (T-050); arrows move between slides only when no element is selected (else they nudge).
  const navKeys = useAppHotkeys();
  const goSlide = (i: number) => {
    setActiveIdx(Math.max(0, Math.min(slides.length - 1, i)));
    handleSelectElement(null);
  };
  const navOn = { enabled: !presenterOpen, ignoreInputs: true } as const;
  const arrowsOn = { enabled: !presenterOpen && !selEl, ignoreInputs: true } as const;
  useHotkey(navKeys['slides.next'], () => goSlide(safeIdx + 1), arrowsOn);
  useHotkey(navKeys['slides.prev'], () => goSlide(safeIdx - 1), arrowsOn);
  useHotkey(navKeys['slides.pageDown'], () => goSlide(safeIdx + 1), navOn);
  useHotkey(navKeys['slides.pageUp'], () => goSlide(safeIdx - 1), navOn);
  useHotkey(navKeys['slides.first'], () => goSlide(0), navOn);
  useHotkey(navKeys['slides.last'], () => goSlide(slides.length - 1), navOn);
  useHotkey(navKeys['slides.present'], openPresenter, navOn);
  useHotkey(navKeys['slides.presentAlt'], openPresenter, navOn);

  const buildSlidesMenuItems = (): ContextMenuEntry[] => {
    if (!contextMenu) return [];
    if (contextMenu.target === 'element' && contextMenu.elementId) {
      const el = activeSlide.elements.find((item) => item.id === contextMenu.elementId);
      if (!el) return [];
      const items: ContextMenuEntry[] = [
        {
          label: `Comment on Slide ${safeIdx + 1} ${el.kind}`,
          icon: <MessageSquare className="size-3.5 text-primary" />,
          onSelect: () => onOpenComments?.(),
        },
        {
          label: 'Copy content',
          icon: <Copy className="size-3.5 text-muted-foreground" />,
          onSelect: () => copyElementText(el),
        },
      ];
      if (canEdit) {
        items.push(
          { type: 'separator' },
          {
            label: 'Duplicate element',
            icon: <Copy className="size-3.5 text-muted-foreground" />,
            onSelect: () => duplicateElement(el.id),
          },
          {
            label: 'Bring to front',
            icon: <ArrowUp className="size-3.5 text-muted-foreground" />,
            onSelect: () => bringElementToFront(el.id),
          },
          {
            label: 'Send to back',
            icon: <ArrowDown className="size-3.5 text-muted-foreground" />,
            onSelect: () => sendElementToBack(el.id),
          },
          { type: 'separator' },
          {
            label: 'Delete element',
            icon: <Trash2 className="h-3.5 w-3.5 text-destructive" />,
            danger: true,
            onSelect: () => deleteElement(el.id),
          },
        );
      }
      return items;
    }

    if (contextMenu.target === 'thumb' && typeof contextMenu.slideIdx === 'number') {
      const idx = contextMenu.slideIdx;
      const items: ContextMenuEntry[] = [
        {
          label: `Comment on Slide ${idx + 1}`,
          icon: <MessageSquare className="size-3.5 text-primary" />,
          onSelect: () => onOpenComments?.(),
        },
        {
          label: 'Present from here',
          icon: <Play className="size-3.5 text-foreground" />,
          onSelect: () => {
            setActiveIdx(idx);
            openPresenter();
          },
        },
      ];
      if (canEdit) {
        items.push(
          { type: 'separator' },
          {
            label: 'Duplicate slide',
            icon: <Copy className="size-3.5 text-muted-foreground" />,
            onSelect: () => duplicateSlide(idx),
          },
          {
            label: 'Move up',
            icon: <ArrowUp className="size-3.5 text-muted-foreground" />,
            disabled: idx === 0,
            onSelect: () => moveSlide(idx, -1),
          },
          {
            label: 'Move down',
            icon: <ArrowDown className="size-3.5 text-muted-foreground" />,
            disabled: idx === slides.length - 1,
            onSelect: () => moveSlide(idx, 1),
          },
          { type: 'separator' },
          {
            label: 'Delete slide',
            icon: <Trash2 className="size-3.5 text-destructive" />,
            danger: true,
            disabled: slides.length <= 1,
            onSelect: () => deleteSlide(idx),
          },
        );
      }
      return items;
    }

    const items: ContextMenuEntry[] = [
      {
        label: `Comment on Slide ${safeIdx + 1}`,
        icon: <MessageSquare className="size-3.5 text-primary" />,
        onSelect: () => onOpenComments?.(),
      },
      {
        label: 'Present from here',
        icon: <Play className="size-3.5 text-foreground" />,
        onSelect: () => {
          openPresenter();
        },
      },
    ];
    if (canEdit) {
      items.push(
        { type: 'separator' },
        {
          label: 'Add Text',
          icon: <Type className="size-3.5 text-primary" />,
          onSelect: () =>
            addElement({
              id: `el-${Date.now().toString(36)}`,
              kind: 'text',
              x: 12,
              y: 28,
              w: 70,
              h: 20,
              text: 'New text block',
              fontSize: 24,
            }),
        },
        {
          label: 'Add Bullets',
          icon: <List className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () =>
            addElement({
              id: `el-${Date.now().toString(36)}`,
              kind: 'bullets',
              x: 10,
              y: 25,
              w: 75,
              h: 45,
              items: ['Key point 1', 'Key point 2'],
            }),
        },
        {
          label: 'Add Code',
          icon: <Code className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () =>
            addElement({
              id: `el-${Date.now().toString(36)}`,
              kind: 'code',
              x: 10,
              y: 25,
              w: 75,
              h: 45,
              language: 'typescript',
              code: 'console.log("Artifacts for All");',
            }),
        },
        {
          label: 'Add Table',
          icon: <TableIcon className="h-3.5 w-3.5 text-foreground" />,
          onSelect: () =>
            addElement({
              id: `el-${Date.now().toString(36)}`,
              kind: 'table',
              x: 10,
              y: 25,
              w: 80,
              h: 45,
              headers: ['Metric', 'Value', 'Notes'],
              rows: [
                ['Latency', '14 ms', 'Cloudflare Edge'],
                ['Storage', 'SQLite + R2', 'Isolated per UUID'],
              ],
            }),
        },
      );
    }
    return items;
  };

  const handleMediaUpload = async (file: File) => {
    if (!canEdit) return;
    setUploading(true);
    try {
      const res = await uploadAsset(artifactId, file, editSecret);
      const isVideo = file.type.startsWith('video/');
      addElement(
        isVideo
          ? { id: `el-${Date.now().toString(36)}`, kind: 'video', x: 18, y: 22, w: 64, h: 64, assetId: res.asset.id }
          : { id: `el-${Date.now().toString(36)}`, kind: 'image', x: 18, y: 22, w: 64, h: 64, assetId: res.asset.id, alt: file.name },
      );
    } finally {
      setUploading(false);
    }
  };

  const themeItems = useMemo(
    () => Object.entries(THEMES).map(([value, v]) => ({ value, label: v.label })),
    [],
  );

  return (
    <div
      className="relative flex h-full w-full overflow-hidden bg-muted/30 stack:flex-col"
      onContextMenu={(e) => e.preventDefault()}
    >
      <aside data-chrome="side" className="print:hidden flex w-56 shrink-0 flex-col border-r border-border bg-background stack:w-full stack:border-r-0 stack:border-b">
        <div className="flex items-center justify-between px-3 py-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Slides ({slides.length})
          </span>
          {canEdit && (
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button size="xs" />}>
                <Plus data-icon="inline-start" /> New
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuGroup>
                  {(
                    [
                      ['title', 'Title Slide'],
                      ['content', 'Bullets Slide'],
                      ['two-col', 'Two Columns'],
                      ['code', 'Code Slide'],
                      ['blank', 'Blank Slide'],
                    ] as const
                  ).map(([kind, label]) => (
                    <DropdownMenuItem key={kind} onClick={() => addSlide(kind)}>
                      {label}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <Separator />

        <ScrollArea className="min-h-0 flex-1 stack:flex-none">
          {/* Phones: the slide list is a strip of thumbnails above the slide. */}
          <div className="flex flex-col gap-2.5 p-2.5 stack:flex-row stack:overflow-x-auto stack:pt-0 stack:[&>*]:w-32 stack:[&>*]:shrink-0">
            {slides.map((s, idx) => {
              const active = idx === safeIdx;
              const t = THEMES[themeKey] || THEMES.dark;
              return (
                <div
                  key={s.id}
                  onClick={() => {
                    setActiveIdx(idx);
                    setSelectedElId(null);
                    onSelectionAnchorRef.current?.({
                      slideId: s.id,
                      label: s.title ? `Slide ${idx + 1} · ${s.title}` : `Slide ${idx + 1}`,
                    });
                  }}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setActiveIdx(idx);
                    setSelectedElId(null);
                    onSelectionAnchorRef.current?.({
                      slideId: s.id,
                      label: s.title ? `Slide ${idx + 1} · ${s.title}` : `Slide ${idx + 1}`,
                    });
                    setContextMenu({ x: e.clientX, y: e.clientY, target: 'thumb', slideIdx: idx });
                  }}
                  className={cn(
                    'group relative cursor-pointer rounded-[12px] border p-1.5 transition',
                    active
                      ? 'border-foreground ring-1 ring-foreground/40'
                      : 'border-border hover:border-foreground/30',
                  )}
                >
                  <div
                    className="flex aspect-video w-full flex-col justify-between overflow-hidden rounded-xl p-2 text-[10px]"
                    style={{ background: s.background || t.bg, color: t.text }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono opacity-50">{idx + 1}</span>
                      <div className="flex items-center gap-1">
                        {peers
                          .filter((p) => p.slideState?.slideId === s.id)
                          .map((p) => (
                            <span
                              key={p.clientId}
                              className="afa-slide-thumb-dot inline-block size-2 rounded-full ring-1 ring-white/80"
                              style={{ backgroundColor: p.color }}
                              title={`${p.name} is viewing slide ${idx + 1}`}
                            />
                          ))}
                      </div>
                    </div>
                    <span className="truncate font-semibold">
                      {s.title || (s.html ? 'HTML Slide' : 'Untitled')}
                    </span>
                  </div>

                  {canEdit && (
                    <div className="mt-1 hidden items-center justify-end gap-0.5 group-hover:flex">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(idx, -1);
                        }}
                        title="Move up"
                      >
                        <ArrowUp />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          moveSlide(idx, 1);
                        }}
                        title="Move down"
                      >
                        <ArrowDown />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          duplicateSlide(idx);
                        }}
                        title="Duplicate"
                      >
                        <Copy />
                      </Button>
                      {slides.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSlide(idx);
                          }}
                          className="hover:text-destructive"
                          title="Delete"
                        >
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </aside>

      <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
        <div data-chrome className="afa-toolbar print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-4 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            {canEdit && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    addElement({
                      id: `el-${Date.now().toString(36)}`,
                      kind: 'text',
                      x: 10,
                      y: 25,
                      w: 45,
                      h: 15,
                      text: 'Double-click to edit text',
                    })
                  }
                >
                  <Type data-icon="inline-start" className="text-primary" /> <span className="max-xl:sr-only">Text</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    addElement({
                      id: `el-${Date.now().toString(36)}`,
                      kind: 'bullets',
                      x: 10,
                      y: 25,
                      w: 75,
                      h: 45,
                      items: ['Key point 1', 'Key point 2'],
                    })
                  }
                >
                  <List data-icon="inline-start" className="text-foreground" /> <span className="max-xl:sr-only">Bullets</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    addElement({
                      id: `el-${Date.now().toString(36)}`,
                      kind: 'code',
                      x: 10,
                      y: 25,
                      w: 75,
                      h: 45,
                      language: 'typescript',
                      code: 'console.log("Artifacts for All");',
                    })
                  }
                >
                  <Code data-icon="inline-start" className="text-foreground" /> <span className="max-xl:sr-only">Code</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    addElement({
                      id: `el-${Date.now().toString(36)}`,
                      kind: 'table',
                      x: 10,
                      y: 25,
                      w: 80,
                      h: 45,
                      headers: ['Metric', 'Value', 'Notes'],
                      rows: [
                        ['Latency', '14 ms', 'Cloudflare Edge'],
                        ['Storage', 'SQLite + R2', 'Isolated per UUID'],
                      ],
                    })
                  }
                >
                  <TableIcon data-icon="inline-start" className="text-foreground" /> <span className="max-xl:sr-only">Table</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImagePlus data-icon="inline-start" className="text-foreground" />
                  <span className="max-xl:sr-only">{uploading ? 'Uploading...' : 'Media'}</span>
                </Button>

                <Separator orientation="vertical" className="mx-0.5 h-4" />

                <Select
                  items={themeItems}
                  value={themeKey}
                  onValueChange={(val) => {
                    if (!val) return;
                    onChange(
                      { ...data, theme: val as SlidesTheme },
                      { checkpoint: true, message: `Theme -> ${val}` },
                    );
                  }}
                >
                  <SelectTrigger size="sm" className="w-36 text-xs">
                    <Palette className="size-3.5 text-primary" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {themeItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

                {selectedElId && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => {
                      updateSlide(
                        {
                          ...activeSlide,
                          elements: activeSlide.elements.filter((el) => el.id !== selectedElId),
                        },
                        true,
                      );
                      setSelectedElId(null);
                    }}
                  >
                    <Trash2 data-icon="inline-start" /> Delete Element
                  </Button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleMediaUpload(f);
                    e.target.value = '';
                  }}
                />
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Toggle
              variant="outline"
              size="sm"
              pressed={notesOpen}
              onPressedChange={() => setNotesOpen((v) => !v)}
            >
              <StickyNote data-icon="inline-start" /> Notes
            </Toggle>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => {
                openPresenter();
              }}
            >
              <Play data-icon="inline-start" className="text-foreground" /> Present
              <KeyHint id="slides.presentAlt" />
            </Button>
            {canEdit && (
              <Button
                type="button"
                variant="cta"
                size="sm"
                onClick={() =>
                  onChange(
                    { ...data, slides },
                    { checkpoint: true, message: 'Saved slides checkpoint' },
                  )
                }
              >
                <Save data-icon="inline-start" /> Save Version
              </Button>
            )}
          </div>
        </div>

        <div className="print:hidden flex flex-1 items-center justify-center overflow-auto p-6">
          <div className="w-full max-w-5xl">
            <SlideStage
              artifactId={artifactId}
              slide={activeSlide}
              themeKey={themeKey}
              sandboxOrigin={sandboxOrigin}
              editable={canEdit}
              onPickElement={(p) => onSelectionAnchorRef.current?.({ slideId: activeSlide.id, ...pickedAnchor(p) })}
              onEditInPlace={(m) => {
                if (typeof activeSlide.html !== 'string') return 'This slide has no HTML.';
                const res = editSource(activeSlide.html, `slide-${activeSlide.id}`, m);
                if (!res.ok) return res.error;
                onChange(
                  { ...data, slides: slides.map((s) => (s.id === activeSlide.id ? { ...s, html: res.text } : s)) },
                  { checkpoint: true, message: `Edited <${m.tag}> on slide ${safeIdx + 1} in place` },
                );
                return null;
              }}
              selectedElementId={selectedElId}
              peers={peers}
              onSelectElement={handleSelectElement}
              onChangeSlide={(next, ckpt) => updateSlide(next, ckpt)}
              onCursorMove={(cursor) => onPresenceUpdate?.({ cursor })}
              onElementContextMenu={(e, el) =>
                setContextMenu({
                  x: e.clientX,
                  y: e.clientY,
                  target: 'element',
                  elementId: el.id,
                })
              }
              onStageContextMenu={(e) => {
                if (!selectedElId) {
                  onSelectionAnchorRef.current?.({
                    slideId: activeSlide.id,
                    label: activeSlide.title
                      ? `Slide ${safeIdx + 1} · ${activeSlide.title}`
                      : `Slide ${safeIdx + 1}`,
                  });
                }
                setContextMenu({ x: e.clientX, y: e.clientY, target: 'stage' });
              }}
              onOpenComments={() => onOpenComments?.()}
              onCopyElement={copyElementText}
              onDuplicateElement={duplicateElement}
              onBringElementFront={bringElementToFront}
              onDeleteElement={deleteElement}
            />
          </div>
        </div>

        {notesOpen && (
          <div className="print:hidden h-24 shrink-0 border-t border-border bg-background px-4 py-2">
            <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Speaker Notes (Slide {safeIdx + 1})
            </div>
            {canEdit ? (
              <Textarea
                value={activeSlide.notes || ''}
                onChange={(e) => updateSlide({ ...activeSlide, notes: e.target.value })}
                placeholder="Add speaker notes..."
                className="h-12 min-h-12 w-full rounded-none border-0 bg-transparent p-0 text-xs shadow-none focus-visible:ring-0"
              />
            ) : (
              <div className="text-xs text-muted-foreground">
                {activeSlide.notes || 'No speaker notes for this slide.'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Print-only view renders every slide at 16:9 */}
      <div className="hidden print:block print:w-full">
        {slides.map((s) => (
          <div key={s.id} className="mb-4 break-after-page">
            <SlideStage
              artifactId={artifactId}
              slide={s}
              themeKey={themeKey}
              sandboxOrigin={sandboxOrigin}
              editable={false}
              selectedElementId={null}
            />
          </div>
        ))}
      </div>

      {presenterOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black p-4 text-white">
          <HotkeysProvider scope="presenter" exclusive>
            <PresenterKeys
              next={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
              prev={() => setActiveIdx((i) => Math.max(0, i - 1))}
              grid={() => setPresenterGrid((v) => !v)}
              notes={() => setPresenterNotes((v) => !v)}
              exit={() => setPresenterOpen(false)}
            />
          </HotkeysProvider>
          <div className="mb-3 flex items-center justify-between text-xs">
            <Badge variant="secondary" className="font-mono">
              Slide {safeIdx + 1} / {slides.length}
            </Badge>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPresenterGrid((v) => !v)}
                aria-keyshortcuts={gridKey?.aria}
              >
                <Grid data-icon="inline-start" /> Overview{gridKey && ` (${gridKey.label})`}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPresenterNotes((v) => !v)}
                aria-keyshortcuts={notesKey?.aria}
              >
                <StickyNote data-icon="inline-start" /> Notes{notesKey && ` (${notesKey.label})`}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPresenterOpen(false)}
                aria-keyshortcuts={exitKey?.aria}
              >
                <X data-icon="inline-start" /> Exit{exitKey && ` (${exitKey.label})`}
              </Button>
            </div>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center">
            {presenterGrid ? (
              <div className="grid max-h-full w-full max-w-6xl gap-4 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
                {slides.map((s, i) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setActiveIdx(i);
                      setPresenterGrid(false);
                    }}
                    className={cn(
                      'rounded-xl border p-1 text-left transition',
                      i === safeIdx ? 'border-primary ring-2 ring-primary/40' : 'border-white/10',
                    )}
                  >
                    <SlideStage
                      artifactId={artifactId}
                      slide={s}
                      themeKey={themeKey}
                      sandboxOrigin={sandboxOrigin}
                      editable={false}
                      selectedElementId={null}
                    />
                  </button>
                ))}
              </div>
            ) : (
              <div className="w-full max-w-6xl">
                <SlideStage
                  artifactId={artifactId}
                  slide={activeSlide}
                  themeKey={themeKey}
                  sandboxOrigin={sandboxOrigin}
                  editable={false}
                  selectedElementId={null}
                />
              </div>
            )}
          </div>

          {presenterNotes && activeSlide.notes && (
            <div className="mx-auto mt-3 max-w-4xl rounded-xl border border-white/10 bg-[#141518]/90 px-4 py-2 text-xs text-[#f2f3f5]">
              {activeSlide.notes}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={safeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft data-icon="inline-start" /> Prev
            </Button>
            <div className="mx-6 h-1 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${((safeIdx + 1) / slides.length) * 100}%` }}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={safeIdx === slides.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(slides.length - 1, i + 1))}
            >
              Next <ArrowRight data-icon="inline-end" />
            </Button>
          </div>
        </div>
      )}

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildSlidesMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

// Presenting owns the keyboard (an exclusive scope): arrows, Space and Page keys move, G/N toggle, Escape leaves.
function PresenterKeys(p: { next: () => void; prev: () => void; grid: () => void; notes: () => void; exit: () => void }) {
  const hk = useAppHotkeys();
  useHotkey(hk['present.next'], p.next);
  useHotkey('Space', p.next);
  useHotkey('PageDown', p.next);
  useHotkey(hk['present.prev'], p.prev);
  useHotkey('PageUp', p.prev);
  useHotkey(hk['present.grid'], p.grid);
  useHotkey(hk['present.notes'], p.notes);
  useHotkey(hk['present.exit'], p.exit);
  return null;
}

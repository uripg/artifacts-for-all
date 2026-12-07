import { useEffect, useMemo, useRef, useState } from 'react';
import type {
  ArtifactComment,
  CommentAnchor,
  MediaData,
  MediaItem,
  PeerPresence,
} from '@afa/shared';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Columns2Icon,
  CopyIcon,
  FilmIcon,
  ImageIcon,
  MapPinIcon,
  MessageSquareIcon,
  MusicIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  SaveIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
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
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { uploadAsset } from '../../lib/api.js';

interface MediaStudioProps {
  artifactId: string;
  data: MediaData;
  canEdit: boolean;
  editSecret: string | null;
  peers: PeerPresence[];
  comments: ArtifactComment[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: MediaData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

function formatTimecode(sec: number): string {
  const safe = Math.max(0, sec);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const frames = Math.floor((safe % 1) * 30);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(frames).padStart(2, '0')}`;
}

export function MediaStudio({
  artifactId,
  data,
  canEdit,
  editSecret,
  comments,
  jumpAnchor,
  onChange,
  onSelectionAnchorChange,
  onOpenComments,
}: MediaStudioProps) {
  const [activeId, setActiveId] = useState<string>(
    () => data.activeItemId || data.items[0]?.id || '',
  );
  const [compareMode, setCompareMode] = useState<'single' | 'compare'>('single');
  const [splitPct, setSplitPct] = useState(50);
  const [pinMode, setPinMode] = useState(false);
  const [draggingSplit, setDraggingSplit] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState('1');
  const [pin, setPin] = useState<{ x: number; y: number; timecodeSec?: number } | null>(null);
  const [uploading, setUploading] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    clientX: number;
    clientY: number;
  } | null>(null);
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftUrl, setDraftUrl] = useState('');
  const [draftCompareUrl, setDraftCompareUrl] = useState('');
  const [draftKind, setDraftKind] = useState<MediaItem['kind']>('image');

  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const activeItem = useMemo(
    () => data.items.find((i) => i.id === activeId) || data.items[0] || null,
    [data.items, activeId],
  );

  const resolveMediaSrc = (item: MediaItem, compare = false) => {
    const assetId = compare ? item.compareAssetId : item.assetId;
    if (assetId) return `/p/${artifactId}/assets/${assetId}`;
    return (compare ? item.compareUrl : item.url) || '';
  };

  const activeSrc = activeItem ? resolveMediaSrc(activeItem, false) : '';
  const compareSrc = activeItem ? resolveMediaSrc(activeItem, true) : '';
  const hasCompare = Boolean(activeItem && compareSrc);
  const isCompareActive = Boolean(activeItem?.kind === 'image' && compareMode === 'compare' && hasCompare);

  const itemComments = useMemo(
    () =>
      comments.filter(
        (c) =>
          c.anchor &&
          (!c.anchor.mediaId || c.anchor.mediaId === activeItem?.id) &&
          (typeof c.anchor.x === 'number' || typeof c.anchor.timecodeSec === 'number'),
      ),
    [comments, activeItem?.id],
  );

  useEffect(() => {
    if (!hasCompare && compareMode === 'compare') {
      setCompareMode('single');
    }
  }, [hasCompare, compareMode]);

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    const { anchor } = jumpAnchor;
    if (anchor.mediaId) setActiveId(anchor.mediaId);
    if (typeof anchor.timecodeSec === 'number') {
      const targetEl = videoRef.current || audioRef.current;
      if (targetEl) {
        targetEl.currentTime = anchor.timecodeSec;
        setCurrentTime(anchor.timecodeSec);
      }
    }
    if (typeof anchor.x === 'number' && typeof anchor.y === 'number') {
      setPin({ x: anchor.x, y: anchor.y, timecodeSec: anchor.timecodeSec });
    }
  }, [jumpAnchor]);

  const dropPinAtEvent = (clientX: number, clientY: number) => {
    if (!activeItem || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = Math.round(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)) * 10) / 10;
    const y = Math.round(Math.max(0, Math.min(100, ((clientY - rect.top) / rect.height) * 100)) * 10) / 10;
    const mediaEl = videoRef.current || audioRef.current;
    const tc =
      mediaEl && (activeItem.kind === 'video' || activeItem.kind === 'audio')
        ? Math.round(mediaEl.currentTime * 100) / 100
        : undefined;
    setPin({ x, y, timecodeSec: tc });
    const label =
      tc !== undefined
        ? `${activeItem.title} @ ${formatTimecode(tc)} (${Math.round(x)}%, ${Math.round(y)}%)`
        : `${activeItem.title} (${Math.round(x)}%, ${Math.round(y)}%)`;
    onSelectionAnchorChange?.({
      mediaId: activeItem.id,
      timecodeSec: tc,
      x,
      y,
      label,
    });
  };

  const updateSplitAtClientX = (clientX: number) => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = Math.round(Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100)));
    setSplitPct(pct);
  };

  const togglePlay = () => {
    const el = videoRef.current || audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
      setPlaying(true);
    } else {
      el.pause();
      setPlaying(false);
    }
  };

  const stepFrame = (deltaFrames: number) => {
    const el = videoRef.current || audioRef.current;
    if (!el) return;
    el.pause();
    setPlaying(false);
    el.currentTime = Math.max(0, Math.min(el.duration || 9999, el.currentTime + deltaFrames / 30));
    setCurrentTime(el.currentTime);
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files?.[0] || !canEdit) return;
    setUploading(true);
    try {
      const f = files[0];
      const uploaded = await uploadAsset(artifactId, f, editSecret);
      const kind: MediaItem['kind'] = uploaded.asset.mimeType.startsWith('video/')
        ? 'video'
        : uploaded.asset.mimeType.startsWith('audio/')
          ? 'audio'
          : 'image';
      const item: MediaItem = {
        id: `media-${Date.now().toString(36)}`,
        title: f.name,
        kind,
        assetId: uploaded.asset.id,
        version: `v${data.items.length + 1}`,
      };
      onChange(
        { ...data, items: [...data.items, item], activeItemId: item.id },
        { checkpoint: true, message: `Uploaded ${f.name} to R2` },
      );
      setActiveId(item.id);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteItem = (itemId: string) => {
    if (!canEdit) return;
    const nextItems = data.items.filter((i) => i.id !== itemId);
    onChange(
      { ...data, items: nextItems, activeItemId: nextItems[0]?.id },
      { checkpoint: true, message: 'Removed media item' },
    );
    if (activeId === itemId) setActiveId(nextItems[0]?.id || '');
  };

  const buildMenuItems = (): ContextMenuEntry[] => [
    {
      label: pin
        ? `Comment at (${Math.round(pin.x)}%, ${Math.round(pin.y)}%)`
        : 'Pin & Comment Here',
      icon: <MessageSquareIcon className="size-3.5 text-primary" />,
      onSelect: () => {
        if (!pin && contextMenu) {
          dropPinAtEvent(contextMenu.clientX, contextMenu.clientY);
        } else if (!pin && activeItem) {
          onSelectionAnchorChange?.({
            mediaId: activeItem.id,
            label: activeItem.title,
          });
        }
        onOpenComments?.();
      },
    },
    ...(pin
      ? [
          {
            label: 'Clear Frame Pin',
            icon: <XIcon className="size-3.5 text-muted-foreground" />,
            onSelect: () => {
              setPin(null);
              onSelectionAnchorChange?.(null);
            },
          },
        ]
      : []),
    ...(hasCompare
      ? [
          {
            label: compareMode === 'compare' ? 'Switch to Single View' : 'Open A/B Compare Slider',
            icon: <Columns2Icon className="size-3.5 text-primary" />,
            onSelect: () => setCompareMode((m) => (m === 'compare' ? 'single' : 'compare')),
          },
        ]
      : []),
  ];

  return (
    <div className="flex h-full bg-background text-foreground">
      {/* Left Media Reel */}
      <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-muted/20">
        <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Media Reel ({data.items.length})
          </span>
          {canEdit && (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                title="Upload image/video/audio to R2"
                aria-label="Upload media"
              >
                <UploadIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                onClick={() => setAddItemOpen(true)}
                aria-label="Add media URL"
              >
                <PlusIcon />
              </Button>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*,audio/*"
            className="hidden"
            onChange={(e) => void handleUpload(e.target.files)}
          />
        </div>

        <ScrollArea className="min-h-0 flex-1">
          <div className="flex flex-col gap-1.5 p-2">
            {data.items.map((item) => {
              const Icon =
                item.kind === 'video'
                  ? FilmIcon
                  : item.kind === 'audio'
                    ? MusicIcon
                    : ImageIcon;
              const active = activeItem?.id === item.id;
              return (
                <div key={item.id} className="group flex items-center gap-1">
                  <Button
                    type="button"
                    variant={active ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => {
                      setActiveId(item.id);
                      setPin(null);
                      setPlaying(false);
                      setCurrentTime(0);
                    }}
                    className="h-auto min-w-0 flex-1 justify-start px-2.5 py-2 text-left"
                  >
                    <Icon data-icon="inline-start" className="text-primary" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-medium">{item.title}</div>
                      <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                        <span className="uppercase">{item.kind}</span>
                        {item.version && <span>· {item.version}</span>}
                        {(item.compareAssetId || item.compareUrl) && <span>· A/B</span>}
                      </div>
                    </div>
                  </Button>
                  {canEdit && data.items.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => handleDeleteItem(item.id)}
                      className="opacity-0 group-hover:opacity-100"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2Icon className="text-destructive" />
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </aside>

      {/* Main Media Stage */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-xs font-semibold">
              {activeItem?.title || 'No media item'}
            </span>
            {activeItem?.version && (
              <Badge variant="outline" className="font-mono text-[10px]">
                {activeItem.version}
              </Badge>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeItem && (
              <Button
                type="button"
                variant={pinMode ? 'paper' : 'outline'}
                size="sm"
                aria-pressed={pinMode}
                onClick={() => setPinMode((m) => !m)}
              >
                <MapPinIcon data-icon="inline-start" />
                {pinMode ? 'Pinning Active' : 'Pin Comment'}
              </Button>
            )}

            {hasCompare && (
              <ToggleGroup
                value={[compareMode]}
                onValueChange={(vals) => {
                  const v = vals[vals.length - 1] as 'single' | 'compare' | undefined;
                  if (v) setCompareMode(v);
                }}
              >
                <ToggleGroupItem value="single" variant="outline" size="sm">
                  Single
                </ToggleGroupItem>
                <ToggleGroupItem value="compare" variant="outline" size="sm">
                  <Columns2Icon data-icon="inline-start" />
                  A/B Compare
                </ToggleGroupItem>
              </ToggleGroup>
            )}

            {canEdit && (
              <Button
                type="button"
                variant="cta"
                size="sm"
                onClick={() => onChange(data, { checkpoint: true, message: 'Saved media room' })}
              >
                <SaveIcon data-icon="inline-start" />
                Save Version
              </Button>
            )}
          </div>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-auto bg-muted/30 p-6">
          {pin && activeItem && (
            <div className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2">
              <SelectionActionBar className="afa-media-selection-actions">
                <Badge variant="secondary" className="font-mono text-[11px]">
                  Pin {Math.round(pin.x)}%, {Math.round(pin.y)}%
                  {pin.timecodeSec !== undefined ? ` · ${formatTimecode(pin.timecodeSec)}` : ''}
                </Badge>
                <SelectionActionButton
                  icon={<MessageSquareIcon className="size-3 text-primary" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<CopyIcon className="size-3 text-muted-foreground" />}
                  label="Copy"
                  onClick={() =>
                    void navigator.clipboard.writeText(
                      `x=${Math.round(pin.x)}%, y=${Math.round(pin.y)}%${pin.timecodeSec !== undefined ? `, t=${pin.timecodeSec}s` : ''}`,
                    )
                  }
                />
                <SelectionActionButton
                  icon={<XIcon className="size-3 text-muted-foreground" />}
                  title="Clear pin"
                  onClick={() => {
                    setPin(null);
                    onSelectionAnchorChange?.(null);
                  }}
                />
              </SelectionActionBar>
            </div>
          )}

          {!activeItem ? (
            <div className="text-xs text-muted-foreground">Upload an image or video to begin review.</div>
          ) : (
            <div className="flex w-full max-w-4xl flex-col gap-3">
              <div
                ref={stageRef}
                onPointerDown={(e) => {
                  if (e.button !== 0) return;
                  if (isCompareActive && !pinMode) {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    setDraggingSplit(true);
                    updateSplitAtClientX(e.clientX);
                  }
                }}
                onPointerMove={(e) => {
                  if (draggingSplit && isCompareActive) {
                    updateSplitAtClientX(e.clientX);
                  }
                }}
                onPointerUp={(e) => {
                  if (draggingSplit) {
                    setDraggingSplit(false);
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  }
                }}
                onPointerCancel={() => setDraggingSplit(false)}
                onClick={(e) => {
                  if (pinMode) {
                    dropPinAtEvent(e.clientX, e.clientY);
                  }
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setContextMenu({ x: e.clientX, y: e.clientY, clientX: e.clientX, clientY: e.clientY });
                }}
                className={cn(
                  'relative w-full overflow-hidden rounded-[12px] border border-border bg-black',
                  pinMode
                    ? 'cursor-crosshair'
                    : isCompareActive
                      ? 'cursor-ew-resize'
                      : 'cursor-default',
                )}
              >
                {isCompareActive ? (
                  <div className="relative aspect-video w-full select-none">
                    <img
                      src={activeSrc}
                      alt={activeItem.title}
                      className="h-full w-full object-contain"
                      draggable={false}
                    />
                    <div
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    >
                      <img
                        src={compareSrc}
                        alt={activeItem.compareLabel || 'Before'}
                        className="h-full w-full object-contain"
                        draggable={false}
                      />
                    </div>
                    <div
                      role="separator"
                      aria-orientation="vertical"
                      aria-label="Drag to adjust A/B compare split"
                      onPointerDown={(e) => {
                        if (e.button !== 0) return;
                        e.stopPropagation();
                        stageRef.current?.setPointerCapture?.(e.pointerId);
                        setDraggingSplit(true);
                        updateSplitAtClientX(e.clientX);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="absolute top-0 bottom-0 z-10 -ml-3 flex w-6 cursor-ew-resize items-center justify-center"
                      style={{ left: `${splitPct}%` }}
                    >
                      <div className="h-full w-0.5 bg-white/90 shadow-[0_0_8px_rgba(0,0,0,0.6)]" />
                      <div className="absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/20 bg-[#ffffff] text-[11px] font-semibold text-[#08090a] shadow-md">
                        ↔
                      </div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="pointer-events-none absolute top-3 left-3 border border-border bg-background/85 text-[10px] text-foreground backdrop-blur-sm"
                    >
                      {activeItem.compareLabel || 'Before'}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="pointer-events-none absolute top-3 right-3 border border-border bg-background/85 text-[10px] text-foreground backdrop-blur-sm"
                    >
                      {activeItem.version || 'Current'}
                    </Badge>
                  </div>
                ) : activeItem.kind === 'image' ? (
                  <img
                    src={activeSrc}
                    alt={activeItem.title}
                    className="max-h-[64vh] w-full object-contain"
                    draggable={false}
                  />
                ) : activeItem.kind === 'video' ? (
                  <video
                    ref={videoRef}
                    src={activeSrc}
                    onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                    onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                    onEnded={() => setPlaying(false)}
                    className="max-h-[62vh] w-full bg-black object-contain"
                    playsInline
                  />
                ) : (
                  <div className="flex h-48 flex-col items-center justify-center gap-3 p-6 text-white">
                    <MusicIcon className="size-10 text-primary" />
                    <span className="text-sm font-medium">{activeItem.title}</span>
                    <audio
                      ref={audioRef}
                      src={activeSrc}
                      onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                      onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
                      onEnded={() => setPlaying(false)}
                    />
                  </div>
                )}

                {/* Existing spatial comment pins */}
                {itemComments.map((c, idx) => {
                  if (typeof c.anchor?.x !== 'number' || typeof c.anchor?.y !== 'number') {
                    return null;
                  }
                  return (
                    <button
                      key={c.id}
                      type="button"
                      title={`${c.author}: ${c.body}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        setPin({
                          x: c.anchor!.x!,
                          y: c.anchor!.y!,
                          timecodeSec: c.anchor!.timecodeSec,
                        });
                        if (typeof c.anchor!.timecodeSec === 'number') {
                          const el = videoRef.current || audioRef.current;
                          if (el) {
                            el.currentTime = c.anchor!.timecodeSec;
                            setCurrentTime(c.anchor!.timecodeSec);
                          }
                        }
                      }}
                      className={cn(
                        'absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white text-[10px] font-bold text-white shadow-md transition hover:scale-110',
                        c.resolved ? 'bg-emerald-500' : 'bg-primary',
                      )}
                      style={{ left: `${c.anchor.x}%`, top: `${c.anchor.y}%` }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}

                {/* Active draft pin */}
                {pin && (
                  <div
                    className="pointer-events-none absolute z-10 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#08090a] bg-cta ring-4 ring-cta/30"
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                  />
                )}
              </div>

              {/* A/B Split Slider Control */}
              {compareMode === 'compare' && hasCompare && (
                <div className="flex items-center gap-3 rounded-[8px] border border-border bg-card px-4 py-2 text-xs">
                  <span className="font-medium text-muted-foreground">A/B Split</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={splitPct}
                    onChange={(e) => setSplitPct(Number(e.target.value))}
                    className="flex-1 accent-primary"
                    aria-label="A/B compare slider"
                  />
                  <span className="w-10 text-right font-mono">{splitPct}%</span>
                </div>
              )}

              {/* Video / Audio Frame-Accurate Transport Bar */}
              {(activeItem.kind === 'video' || activeItem.kind === 'audio') && (
                <div className="flex flex-col gap-2 rounded-[12px] border border-border bg-card px-4 py-2.5">
                  <div className="relative flex items-center">
                    <input
                      type="range"
                      min={0}
                      max={duration || 1}
                      step={0.01}
                      value={currentTime}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        const el = videoRef.current || audioRef.current;
                        if (el) el.currentTime = val;
                        setCurrentTime(val);
                      }}
                      className="w-full accent-primary"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        onClick={() => stepFrame(-1)}
                        title="Previous frame"
                        aria-label="Previous frame"
                      >
                        <ChevronLeftIcon />
                      </Button>
                      <Button type="button" size="xs" onClick={togglePlay}>
                        {playing ? (
                          <PauseIcon data-icon="inline-start" />
                        ) : (
                          <PlayIcon data-icon="inline-start" />
                        )}
                        {playing ? 'Pause' : 'Play'}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        onClick={() => stepFrame(1)}
                        title="Next frame"
                        aria-label="Next frame"
                      >
                        <ChevronRightIcon />
                      </Button>
                      <span className="ml-2 font-mono text-xs text-muted-foreground">
                        {formatTimecode(currentTime)} / {formatTimecode(duration)}
                      </span>
                    </div>

                    <Select
                      value={playbackRate}
                      onValueChange={(v) => {
                        if (!v) return;
                        setPlaybackRate(v);
                        const el = videoRef.current || audioRef.current;
                        if (el) el.playbackRate = Number(v);
                      }}
                    >
                      <SelectTrigger size="sm" className="h-7 w-20 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="0.5">0.5x</SelectItem>
                          <SelectItem value="1">1x</SelectItem>
                          <SelectItem value="1.5">1.5x</SelectItem>
                          <SelectItem value="2">2x</SelectItem>
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              <p className="text-center text-xs text-muted-foreground">
                {pinMode
                  ? 'Pin mode active — click anywhere on the frame to drop a spatial review marker.'
                  : isCompareActive
                    ? 'Drag anywhere on the frame or the ↔ handle to compare Before vs After, or toggle Pin Comment to annotate.'
                    : activeItem.description ||
                      'Toggle Pin Comment or right-click the frame to drop a spatial review pin.'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Add URL Media Dialog */}
      <Dialog open={addItemOpen} onOpenChange={setAddItemOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Media Item</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input
                value={draftTitle}
                onChange={(e) => setDraftTitle(e.target.value)}
                placeholder="e.g. Onboarding Flow Clip"
              />
            </Field>
            <Field>
              <FieldLabel>Kind</FieldLabel>
              <Select value={draftKind} onValueChange={(v) => setDraftKind(v as MediaItem['kind'])}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="image">Image</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
            <Field>
              <FieldLabel>Media URL (or upload to R2)</FieldLabel>
              <Input
                value={draftUrl}
                onChange={(e) => setDraftUrl(e.target.value)}
                placeholder="https://..."
              />
            </Field>
            {draftKind === 'image' && (
              <Field>
                <FieldLabel>Before / Compare URL (optional)</FieldLabel>
                <Input
                  value={draftCompareUrl}
                  onChange={(e) => setDraftCompareUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddItemOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!draftUrl.trim()) return;
                const item: MediaItem = {
                  id: `media-${Date.now().toString(36)}`,
                  title: draftTitle.trim() || 'Media Item',
                  kind: draftKind,
                  url: draftUrl.trim(),
                  compareUrl: draftCompareUrl.trim() || undefined,
                  version: 'v1',
                };
                onChange(
                  { ...data, items: [...data.items, item], activeItemId: item.id },
                  { checkpoint: true, message: `Added media "${item.title}"` },
                );
                setActiveId(item.id);
                setDraftTitle('');
                setDraftUrl('');
                setDraftCompareUrl('');
                setAddItemOpen(false);
              }}
            >
              Add Item
            </Button>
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

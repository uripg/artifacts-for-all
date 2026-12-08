import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  AppData,
  AppFile,
  AppPreset,
  CommentAnchor,
  PeerPresence,
} from '@afa/shared';
import { editSource, pickedAnchor, postToFrame, useEditInPlace, useMarkPicking, usePickerKeys, type InPlaceMessage } from '../../lib/picker.js';
import {
  Code2Icon,
  CopyIcon,
  CrosshairIcon,
  PencilIcon,
  EyeIcon,
  FileCode2Icon,
  LaptopIcon,
  MessageSquareIcon,
  PlusIcon,
  RefreshCwIcon,
  SaveIcon,
  SmartphoneIcon,
  SplitSquareHorizontalIcon,
  TabletIcon,
  TerminalIcon,
  Trash2Icon,
  XIcon,
} from 'lucide-react';
import { cn } from 'cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { resolveClientSandboxOrigin } from '../../lib/origin.js';
import { askAi, getMe, kvRequest } from '../../lib/api.js';
import { withRenderToken } from '../../lib/renderToken.js';

interface AppStudioProps {
  artifactId: string;
  data: AppData;
  canEdit: boolean;
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (next: AppData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
  sendRoom?: (payload: unknown) => boolean;
  subscribeRoom?: (fn: (payload: unknown, from: string) => void) => () => void;
}

interface ConsoleEntry {
  id: string;
  level: 'log' | 'info' | 'warn' | 'error';
  text: string;
  ts: number;
}

function hashFiles(files: AppFile[]): string {
  let h = 2166136261;
  for (const f of files) {
    for (let i = 0; i < f.path.length; i++) {
      h = Math.imul(h ^ f.path.charCodeAt(i), 16777619);
    }
    for (let i = 0; i < f.content.length; i++) {
      h = Math.imul(h ^ f.content.charCodeAt(i), 16777619);
    }
  }
  return (h >>> 0).toString(36);
}

export function AppStudio({
  artifactId,
  data,
  canEdit,
  jumpAnchor,
  onChange,
  onSelectionAnchorChange,
  onOpenComments,
  sendRoom,
  subscribeRoom,
}: AppStudioProps) {
  const [selectedFilePath, setSelectedFilePath] = useState<string>(
    () => data.entryFile || data.files[0]?.path || 'index.html',
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    () => data.activePresetId || data.presets[0]?.id || '',
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    data.defaultViewport || 'desktop',
  );
  const [viewMode, setViewMode] = useState<'preview' | 'split' | 'code'>('preview');
  const [pickerActive, setPickerActive] = useState(false);
  const [hasPick, setHasPick] = useState(false);
  const [pickedSelector, setPickedSelector] = useState<{
    selector: string;
    label: string;
    presetId?: string;
  } | null>(null);
  const [consoleOpen, setConsoleOpen] = useState(true);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('component.js');
  const [newFileLang, setNewFileLang] = useState<'html' | 'css' | 'js' | 'json' | 'md'>('js');
  const [newPresetOpen, setNewPresetOpen] = useState(false);
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetJson, setNewPresetJson] = useState('{\n  "status": "custom"\n}');

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const activeFile = useMemo(
    () => data.files.find((f) => f.path === selectedFilePath) || data.files[0] || null,
    [data.files, selectedFilePath],
  );

  const sandboxOrigin = resolveClientSandboxOrigin();
  const contentHash = useMemo(() => hashFiles(data.files), [data.files]);
  const iframeSrc = withRenderToken(
    `${sandboxOrigin}/render/${artifactId}/app?preset=${encodeURIComponent(
      activePresetId,
    )}&h=${contentHash}&n=${reloadNonce}`,
    artifactId,
  );

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const msg = ev.data;
      if (!msg || typeof msg !== 'object' || msg.source !== 'afa-app-sandbox') return;
      if (msg.kind === 'console') {
        const level =
          msg.level === 'warn' || msg.level === 'error' || msg.level === 'info'
            ? msg.level
            : 'log';
        setLogs((prev) => [
          ...prev.slice(-199),
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            level,
            text: String(msg.text || ''),
            ts: Number(msg.ts || Date.now()),
          },
        ]);
      } else if (msg.kind === 'picked') {
        setPickerActive(false);
        setHasPick(true);
        const anchor = pickedAnchor({
          selector: String(msg.selector || 'body'),
          tag: String(msg.tag || 'el'),
          text: String(msg.text || ''),
          loc: typeof msg.loc === 'string' ? msg.loc : undefined,
        });
        setPickedSelector({ selector: anchor.selector!, label: anchor.label!, presetId: activePresetId || undefined });
        onSelectionAnchorChange?.({ ...anchor, presetId: activePresetId || undefined });
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [activePresetId, onSelectionAnchorChange]);

  // Page runtime host: answers pokki.use() calls from this iframe only. Never pass secrets or emails.
  useEffect(() => {
    const reply = (id: unknown, result?: unknown, error?: string) =>
      iframeRef.current?.contentWindow?.postMessage(
        { source: 'afa-app-host', kind: 'rpc-result', id, result, error },
        '*',
      );
    const run = async (op: string, args: Record<string, unknown>): Promise<unknown> => {
      const key = typeof args.key === 'string' ? args.key : undefined;
      if (op === 'kv.get') {
        const res = (await kvRequest(artifactId, 'GET', { key })) as { value: unknown };
        return res.value;
      }
      if (op === 'kv.list') {
        const res = (await kvRequest(artifactId, 'GET')) as { entries: unknown[] };
        return res.entries;
      }
      if (op === 'kv.set') {
        await kvRequest(artifactId, 'PUT', { key, value: args.value });
        return true;
      }
      if (op === 'kv.delete') {
        await kvRequest(artifactId, 'DELETE', { key });
        return true;
      }
      if (op === 'user.get') {
        const me = await getMe();
        return {
          signedIn: Boolean(me.user),
          name: me.user?.name ?? null,
          role: canEdit ? 'editor' : 'viewer',
        };
      }
      if (op === 'ai.ask') return askAi(artifactId, args);
      if (op === 'room.send') {
        if (!sendRoom?.(args.payload ?? null)) throw new Error('room is not connected');
        return true;
      }
      throw new Error(`unknown op ${op}`);
    };
    const onRpc = (ev: MessageEvent) => {
      if (ev.source !== iframeRef.current?.contentWindow) return;
      const msg = ev.data;
      if (!msg || typeof msg !== 'object' || msg.source !== 'afa-app-sandbox' || msg.kind !== 'rpc') return;
      const args = msg.args && typeof msg.args === 'object' ? (msg.args as Record<string, unknown>) : {};
      run(String(msg.op), args).then(
        (result) => reply(msg.id, result),
        (err: unknown) => reply(msg.id, undefined, err instanceof Error ? err.message : String(err)),
      );
    };
    window.addEventListener('message', onRpc);
    return () => window.removeEventListener('message', onRpc);
  }, [artifactId, canEdit, sendRoom]);

  useEffect(() => {
    if (!subscribeRoom) return;
    return subscribeRoom((payload, from) => {
      iframeRef.current?.contentWindow?.postMessage(
        { source: 'afa-app-host', kind: 'room-message', payload, from },
        '*',
      );
    });
  }, [subscribeRoom]);

  // Edit in place: the change lands on the element's source lines as a new version.
  const onInPlace = useCallback(
    (m: InPlaceMessage) => {
      const path = m.loc.replace(/:L\d+-L\d+$/, '');
      const idx = data.files.findIndex((f) => f.path.replace(/^\.\//, '') === path.replace(/^\.\//, ''));
      if (idx < 0) return 'That element is not in this app\'s files; reload and try again.';
      const res = editSource(data.files[idx]!.content, path, m);
      if (!res.ok) return res.error;
      const files = data.files.map((f, i) => (i === idx ? { ...f, content: res.text } : f));
      onChange({ ...data, files }, { checkpoint: true, message: `Edited <${m.tag}> in ${path} in place` });
      return null;
    },
    [data, onChange],
  );
  const inPlace = useEditInPlace(iframeRef, onInPlace);

  const sendPickerToIframe = useCallback((enabled: boolean) => {
    setPickerActive(enabled);
    setHasPick(false);
    iframeRef.current?.contentWindow?.postMessage(
      { source: 'afa-app-host', kind: 'set-picker', enabled },
      '*',
    );
  }, []);

  useMarkPicking(iframeRef, pickerActive || hasPick);
  usePickerKeys({
    enabled: true,
    active: pickerActive,
    hasPick,
    setPicking: sendPickerToIframe,
    move: (dir) => postToFrame(iframeRef.current, { kind: 'pick-move', dir }),
    onEdit: canEdit ? inPlace.editPicked : undefined,
  });

  useEffect(() => {
    if (!jumpAnchor?.seq) return;
    const { anchor } = jumpAnchor;
    if (anchor.presetId) setActivePresetId(anchor.presetId);
    if (anchor.selector) {
      setPickedSelector({
        selector: anchor.selector,
        label: anchor.label || anchor.selector,
        presetId: anchor.presetId,
      });
    }
    if (anchor.filePath) {
      setSelectedFilePath(anchor.filePath);
      if (viewMode === 'preview') setViewMode('split');
    }
  }, [jumpAnchor, viewMode]);

  const handleFileEdit = (content: string) => {
    if (!canEdit || !activeFile) return;
    const files = data.files.map((f) => (f.path === activeFile.path ? { ...f, content } : f));
    onChange({ ...data, files });
  };

  const handleAddFile = () => {
    const clean = newFileName.trim();
    if (!clean) return;
    const nextFile: AppFile = { path: clean, language: newFileLang, content: '' };
    onChange(
      {
        ...data,
        files: [...data.files.filter((f) => f.path !== clean), nextFile],
      },
      { checkpoint: true, message: `Added file ${clean}` },
    );
    setSelectedFilePath(clean);
    setViewMode('split');
    setNewFileOpen(false);
  };

  const handleDeleteFile = (filePath: string) => {
    if (!canEdit || data.files.length <= 1) return;
    const files = data.files.filter((f) => f.path !== filePath);
    onChange({ ...data, files }, { checkpoint: true, message: `Deleted ${filePath}` });
    if (selectedFilePath === filePath) setSelectedFilePath(files[0]?.path || '');
  };

  const handleAddPreset = () => {
    const clean = newPresetName.trim();
    if (!clean) return;
    let parsedState: Record<string, unknown> = {};
    try {
      parsedState = JSON.parse(newPresetJson) as Record<string, unknown>;
    } catch {
      parsedState = {};
    }
    const preset: AppPreset = {
      id: clean.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: clean,
      state: parsedState,
    };
    const presets = [...data.presets.filter((p) => p.id !== preset.id), preset];
    onChange(
      { ...data, presets, activePresetId: preset.id },
      { checkpoint: true, message: `Added preset ${clean}` },
    );
    setActivePresetId(preset.id);
    setNewPresetOpen(false);
  };

  const handleContextMenuAction = (): ContextMenuEntry[] => [
    {
      label: pickerActive ? 'Cancel Element Picker' : 'Pick Element to Comment',
      icon: <CrosshairIcon className="size-3.5 text-primary" />,
      onSelect: () => sendPickerToIframe(!pickerActive),
    },
    {
      label: pickedSelector ? `Comment on ${pickedSelector.selector}` : 'Comment on Prototype',
      icon: <MessageSquareIcon className="size-3.5 text-primary" />,
      onSelect: () => {
        if (!pickedSelector) {
          onSelectionAnchorChange?.({
            presetId: activePresetId || undefined,
            label: activePresetId ? `Preset: ${activePresetId}` : 'App Prototype',
          });
        }
        onOpenComments?.();
      },
    },
    {
      label: 'Reload Sandbox Preview',
      icon: <RefreshCwIcon className="size-3.5 text-muted-foreground" />,
      onSelect: () => {
        setLogs([]);
        setReloadNonce((n) => n + 1);
      },
    },
  ];

  const viewportWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div
      className="flex h-full flex-col bg-background text-foreground"
      onContextMenu={(e) => {
        e.preventDefault();
        setContextMenu({ x: e.clientX, y: e.clientY });
      }}
    >
      {/* Studio Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-background px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            value={[viewMode]}
            onValueChange={(vals) => {
              const v = vals[vals.length - 1] as 'preview' | 'split' | 'code' | undefined;
              if (v) setViewMode(v);
            }}
          >
            <ToggleGroupItem value="preview" variant="outline" size="sm">
              <EyeIcon data-icon="inline-start" />
              Preview
            </ToggleGroupItem>
            <ToggleGroupItem value="split" variant="outline" size="sm">
              <SplitSquareHorizontalIcon data-icon="inline-start" />
              Split
            </ToggleGroupItem>
            <ToggleGroupItem value="code" variant="outline" size="sm">
              <Code2Icon data-icon="inline-start" />
              Code
            </ToggleGroupItem>
          </ToggleGroup>

          <Separator orientation="vertical" className="h-5" />

          <ToggleGroup
            value={[viewport]}
            onValueChange={(vals) => {
              const v = vals[vals.length - 1] as 'desktop' | 'tablet' | 'mobile' | undefined;
              if (v) setViewport(v);
            }}
          >
            <ToggleGroupItem value="desktop" variant="outline" size="sm" aria-label="Desktop">
              <LaptopIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="tablet" variant="outline" size="sm" aria-label="Tablet">
              <TabletIcon />
            </ToggleGroupItem>
            <ToggleGroupItem value="mobile" variant="outline" size="sm" aria-label="Mobile">
              <SmartphoneIcon />
            </ToggleGroupItem>
          </ToggleGroup>

          {data.presets.length > 0 && (
            <Select
              value={activePresetId}
              onValueChange={(val) => {
                if (!val) return;
                setActivePresetId(val);
                setLogs([]);
                onSelectionAnchorChange?.({
                  presetId: val,
                  label: `Preset: ${val}`,
                });
              }}
            >
              <SelectTrigger size="sm" className="min-w-44">
                <SelectValue placeholder="State preset" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {data.presets.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )}

          {canEdit && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setNewPresetOpen(true)}
            >
              <PlusIcon data-icon="inline-start" />
              Preset
            </Button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={pickerActive ? 'default' : 'outline'}
            size="sm"
            onClick={() => sendPickerToIframe(!pickerActive)}
          >
            <CrosshairIcon data-icon="inline-start" />
            {pickerActive ? 'Click an element...' : 'Pick Element'}
          </Button>
          {canEdit && (
            <Button
              type="button"
              variant={inPlace.active ? 'default' : 'outline'}
              size="sm"
              aria-pressed={inPlace.active}
              onClick={() => inPlace.setEditing(!inPlace.active)}
              title="Click text on the page to retype it, or change its colour and size"
            >
              <PencilIcon data-icon="inline-start" />
              {inPlace.active ? 'Done editing' : 'Edit text'}
            </Button>
          )}

          <Button
            type="button"
            variant={consoleOpen ? 'secondary' : 'outline'}
            size="sm"
            onClick={() => setConsoleOpen((v) => !v)}
          >
            <TerminalIcon data-icon="inline-start" />
            Console
            {logs.length > 0 && (
              <Badge variant="secondary" className="ml-0.5 h-4 px-1.5 text-[10px]">
                {logs.length}
              </Badge>
            )}
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Reload preview"
            onClick={() => {
              setLogs([]);
              setReloadNonce((n) => n + 1);
            }}
          >
            <RefreshCwIcon />
          </Button>

          {canEdit && (
            <Button
              type="button"
              variant="cta"
              size="sm"
              onClick={() => onChange(data, { checkpoint: true, message: 'Saved prototype' })}
            >
              <SaveIcon data-icon="inline-start" />
              Save Version
            </Button>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {viewMode !== 'preview' && (
          <aside className="flex w-52 shrink-0 flex-col border-r border-border bg-muted/20">
            <div className="flex items-center justify-between border-b border-border px-3 py-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Files ({data.files.length})
              </span>
              {canEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setNewFileOpen(true)}
                  aria-label="New file"
                >
                  <PlusIcon />
                </Button>
              )}
            </div>
            <ScrollArea className="min-h-0 flex-1">
              <div className="flex flex-col gap-0.5 p-2">
                {data.files.map((f) => {
                  const active = activeFile?.path === f.path;
                  return (
                    <div key={f.path} className="group flex items-center gap-1">
                      <Button
                        type="button"
                        variant={active ? 'secondary' : 'ghost'}
                        size="sm"
                        onClick={() => setSelectedFilePath(f.path)}
                        className="h-7 min-w-0 flex-1 justify-start px-2 text-xs"
                      >
                        <FileCode2Icon data-icon="inline-start" />
                        <span className="truncate">{f.path}</span>
                      </Button>
                      {canEdit && data.files.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() => handleDeleteFile(f.path)}
                          className="opacity-0 group-hover:opacity-100"
                          aria-label={`Delete ${f.path}`}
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
        )}

        {viewMode !== 'preview' && activeFile && (
          <div className="flex min-w-0 flex-1 flex-col border-r border-border bg-background">
            <div className="flex items-center justify-between border-b border-border px-3 py-1.5 text-xs">
              <span className="font-mono font-medium">{activeFile.path}</span>
              <Badge variant="outline" className="uppercase text-[10px]">
                {activeFile.language}
              </Badge>
            </div>
            <Textarea
              value={activeFile.content}
              readOnly={!canEdit}
              onChange={(e) => handleFileEdit(e.target.value)}
              spellCheck={false}
              className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent p-3 font-mono text-xs leading-relaxed shadow-none focus-visible:ring-0"
            />
          </div>
        )}

        {viewMode !== 'code' && (
          <div className="relative flex min-w-0 flex-1 flex-col bg-muted/30">
            {pickedSelector && (
              <div className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2">
                <SelectionActionBar className="afa-app-selection-actions">
                  <Badge variant="secondary" className="max-w-80 justify-start font-mono text-[11px]" title={pickedSelector.selector}>
                    <span className="truncate">{pickedSelector.label}</span>
                  </Badge>
                  <SelectionActionButton
                    icon={<MessageSquareIcon className="size-3 text-primary" />}
                    label="Comment"
                    onClick={() => onOpenComments?.()}
                  />
                  <SelectionActionButton
                    icon={<CopyIcon className="size-3 text-muted-foreground" />}
                    label="Copy"
                    onClick={() => void navigator.clipboard.writeText(pickedSelector.selector)}
                  />
                  <SelectionActionButton
                    icon={<XIcon className="size-3 text-muted-foreground" />}
                    title="Clear selection"
                    onClick={() => {
                      setPickedSelector(null);
                      onSelectionAnchorChange?.(null);
                    }}
                  />
                </SelectionActionBar>
              </div>
            )}

            <div className="flex min-h-0 flex-1 items-stretch justify-center overflow-auto p-4">
              <div
                className={cn(
                  'flex h-full w-full flex-col overflow-hidden rounded-[12px] border border-border bg-background transition-all',
                  viewportWidthClass,
                )}
              >
                <div className="flex h-8 shrink-0 items-center justify-between border-b border-border bg-muted/40 px-3 text-[11px] text-muted-foreground">
                  <span className="flex items-center gap-1.5 font-mono">
                    <span className="size-2 rounded-full bg-dot-on" />
                    {sandboxOrigin}/render/{artifactId.slice(0, 8)}
                  </span>
                  <span>
                    {viewport} {activePresetId ? `· ${activePresetId}` : ''}
                  </span>
                </div>
                <iframe
                  ref={iframeRef}
                  key={iframeSrc}
                  src={iframeSrc}
                  sandbox="allow-scripts allow-forms allow-popups allow-modals"
                  title="App prototype sandbox"
                  className="min-h-0 flex-1 w-full border-0 bg-background"
                />
              </div>
            </div>

            {consoleOpen && (
              <div className="flex h-36 shrink-0 flex-col border-t border-border bg-background">
                <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
                  <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                    <TerminalIcon className="size-3" /> Sandbox Console ({logs.length})
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setLogs([])}
                  >
                    Clear
                  </Button>
                </div>
                <ScrollArea className="min-h-0 flex-1">
                  <div className="flex flex-col gap-1 p-2 font-mono text-[11px]">
                    {logs.length === 0 ? (
                      <span className="px-1 text-muted-foreground">
                        No console output yet. Interact with the prototype to stream logs.
                      </span>
                    ) : (
                      logs.map((entry) => (
                        <div
                          key={entry.id}
                          className={cn(
                            'flex items-start gap-2 rounded-md px-2 py-0.5',
                            entry.level === 'error' && 'bg-destructive/10 text-destructive',
                            entry.level === 'warn' && 'bg-warn-dot/10 text-warn',
                          )}
                        >
                          <span className="shrink-0 uppercase opacity-60">[{entry.level}]</span>
                          <span className="break-all">{entry.text}</span>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add File Dialog */}
      <Dialog open={newFileOpen} onOpenChange={setNewFileOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Prototype File</DialogTitle>
            <DialogDescription>
              Files are bundled cleanly inside the isolated sandbox preview.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>File path</FieldLabel>
              <Input
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="e.g. widgets.js"
              />
            </Field>
            <Field>
              <FieldLabel>Language</FieldLabel>
              <Select
                value={newFileLang}
                onValueChange={(v) => setNewFileLang(v as typeof newFileLang)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="html">HTML</SelectItem>
                    <SelectItem value="css">CSS</SelectItem>
                    <SelectItem value="js">JavaScript</SelectItem>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="md">Markdown</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewFileOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddFile}>Add File</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Preset Dialog */}
      <Dialog open={newPresetOpen} onOpenChange={setNewPresetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add State Preset</DialogTitle>
            <DialogDescription>
              Passed to the sandbox as <code>window.__AFA_STATE__</code>.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3">
            <Field>
              <FieldLabel>Preset name</FieldLabel>
              <Input
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder="e.g. Empty Cart"
              />
            </Field>
            <Field>
              <FieldLabel>JSON state</FieldLabel>
              <Textarea
                rows={4}
                value={newPresetJson}
                onChange={(e) => setNewPresetJson(e.target.value)}
                className="font-mono text-xs"
              />
            </Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewPresetOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddPreset}>Save Preset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={handleContextMenuAction()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

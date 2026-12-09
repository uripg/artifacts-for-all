import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import CodeBlockLowlight from '@tiptap/extension-code-block-lowlight';
import { codeLowlight } from '@/lib/code/lowlight';
import { Markdown } from '@tiptap/markdown';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import type { CommentAnchor, DocData, PeerPresence, Suggestion } from '@afa/shared';
import {
  Bold,
  CheckSquare,
  Code,
  Copy,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  MessageSquare,
  Minus,
  MousePointer2,
  PencilLine,
  Plus,
  Quote,
  Redo,
  Save,
  Strikethrough,
  Table as TableIcon,
  Undo,
} from 'lucide-react';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { Toggle } from '@/components/ui/toggle';
import { createSuggestion, decideSuggestion, getMe, uploadAsset } from '../../lib/api.js';
import { SuggestionsExtension, suggestionsKey } from './SuggestionsExtension.js';
import { useAppHotkeys, useHotkey } from '@tanstack/react-hotkeys';
import { RemotePresenceExtension, remotePresenceKey } from './RemotePresenceExtension.js';

interface DocStudioProps {
  artifactId: string;
  data: DocData;
  canEdit: boolean;
  editSecret: string | null;
  peers: PeerPresence[];
  suggestions?: Suggestion[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (nextData: DocData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onPresenceUpdate?: (patch: Partial<Omit<PeerPresence, 'clientId' | 'color' | 'role'>>) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

export function DocStudio({
  artifactId,
  data,
  canEdit,
  editSecret,
  peers,
  suggestions = [],
  jumpAnchor,
  onChange,
  onPresenceUpdate,
  onSelectionAnchorChange,
  onOpenComments,
}: DocStudioProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pageCardRef = useRef<HTMLDivElement>(null);
  const lastEmittedMdRef = useRef<string>(data.markdown || '');
  const isApplyingRemoteRef = useRef(false);
  const debounceRef = useRef<number | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  // Sends the debounced local edit now, read from the editor at send time.
  const emitLocalRef = useRef<(() => void) | null>(null);
  const onPresenceRef = useRef(onPresenceUpdate);
  onPresenceRef.current = onPresenceUpdate;
  const onSelectionAnchorRef = useRef(onSelectionAnchorChange);
  onSelectionAnchorRef.current = onSelectionAnchorChange;
  const [uploading, setUploading] = useState(false);
  // Suggest mode: a proposed replacement for the selected text, waiting for an editor.
  const [suggestDraft, setSuggestDraft] = useState<{ find: string; replace: string; error?: string } | null>(null);
  const submitSuggestion = async () => {
    if (!suggestDraft) return;
    try {
      const me = await getMe().catch(() => null);
      await createSuggestion(artifactId, suggestDraft.find, suggestDraft.replace, me?.user?.name || 'Viewer');
      setSuggestDraft(null);
    } catch (err) {
      setSuggestDraft((d) => (d ? { ...d, error: err instanceof Error ? err.message : String(err) } : d));
    }
  };
  const [decideError, setDecideError] = useState<string | null>(null);
  // Decided ids stay marked until the suggestion leaves the list: a second click would answer 404.
  const decidedRef = useRef(new Set<string>());
  const [deciding, setDeciding] = useState<ReadonlySet<string>>(new Set());
  const decide = async (id: string, action: 'accept' | 'reject') => {
    if (decidedRef.current.has(id)) return;
    decidedRef.current.add(id);
    setDeciding(new Set(decidedRef.current));
    try {
      await decideSuggestion(artifactId, id, action, editSecret);
      setDecideError(null);
    } catch (err) {
      decidedRef.current.delete(id);
      setDeciding(new Set(decidedRef.current));
      setDecideError(err instanceof Error ? err.message : String(err));
    }
  };
  const [selectionBubble, setSelectionBubble] = useState<{
    left: number;
    top: number;
    text: string;
  } | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    selectedText: string;
  } | null>(null);

  const computeBubbleCoords = (rawText: string, fromPos?: number, toPos?: number) => {
    const card = pageCardRef.current;
    if (!card) return;
    const cardRect = card.getBoundingClientRect();
    if (cardRect.width <= 0) return;

    let rect: { left: number; right: number; top: number } | null = null;
    const domSel = typeof window !== 'undefined' ? window.getSelection() : null;
    if (domSel && domSel.rangeCount > 0 && card.contains(domSel.anchorNode)) {
      const r = domSel.getRangeAt(0).getBoundingClientRect();
      if (r.width > 0 || r.height > 0) {
        rect = { left: r.left, right: r.right, top: r.top };
      }
    }
    if (!rect && editor && typeof fromPos === 'number' && typeof toPos === 'number') {
      try {
        const c1 = editor.view.coordsAtPos(fromPos);
        const c2 = editor.view.coordsAtPos(toPos);
        rect = {
          left: Math.min(c1.left, c2.left),
          right: Math.max(c1.right, c2.right),
          top: Math.min(c1.top, c2.top),
        };
      } catch {
        rect = null;
      }
    }

    const midX = rect ? (rect.left + rect.right) / 2 - cardRect.left : cardRect.width / 2;
    const topY = rect ? rect.top - cardRect.top - 44 : 12;
    const halfPad = Math.min(130, cardRect.width / 2);
    setSelectionBubble({
      left: Math.max(halfPad, Math.min(cardRect.width - halfPad, midX)),
      top: Math.max(8, topY),
      text: rawText,
    });
  };

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ codeBlock: false }),
      CodeBlockLowlight.configure({ lowlight: codeLowlight }),
      Markdown,
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
      Image.configure({ inline: false }),
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({
        placeholder: 'Start writing, or use Markdown shortcuts (#, -, [ ], ```)...',
      }),
      RemotePresenceExtension,
      SuggestionsExtension,
    ],
    editable: canEdit,
    content: data.markdown || '',
    contentType: 'markdown',
    editorProps: {
      attributes: {
        class:
          'focus:outline-none min-h-[65vh] text-sm leading-7 text-card-foreground ' +
          '[&_h1]:text-3xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:mt-6 [&_h1]:mb-3 ' +
          '[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-5 [&_h2]:mb-2.5 ' +
          '[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 ' +
          '[&_p]:my-2.5 ' +
          '[&_.afa-sugg-del]:line-through [&_.afa-sugg-del]:bg-destructive/10 [&_.afa-sugg-del]:text-destructive ' +
          '[&_.afa-sugg-ins]:ml-0.5 [&_.afa-sugg-ins]:no-underline [&_.afa-sugg-ins]:bg-emerald-500/15 [&_.afa-sugg-ins]:text-emerald-600 ' +
          '[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 ' +
          '[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 ' +
          '[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-1 ' +
          '[&_ul[data-type=taskList]_li]:flex [&_ul[data-type=taskList]_li]:items-start [&_ul[data-type=taskList]_li]:gap-2 ' +
          '[&_ul[data-type=taskList]_li>label]:mt-1 ' +
          '[&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-muted-foreground [&_blockquote]:my-3 ' +
          '[&_pre]:rounded-xl [&_pre]:bg-code [&_pre]:text-white/90 [&_pre]:p-4 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:font-mono [&_pre]:text-xs ' +
          '[&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs ' +
          '[&_pre_code]:bg-transparent [&_pre_code]:p-0 ' +
          '[&_table]:w-full [&_table]:border-collapse [&_table]:my-4 ' +
          '[&_th]:border [&_th]:border-border [&_th]:bg-muted [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold ' +
          '[&_td]:border [&_td]:border-border [&_td]:px-3 [&_td]:py-2 ' +
          '[&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-4 [&_img]:border [&_img]:border-border ' +
          '[&_hr]:my-6 [&_hr]:border-border',
      },
    },
    onUpdate({ editor: ed }) {
      // setContent of a remote change emits an update too: that is not a local edit to send back.
      if (!ed.isEditable || isApplyingRemoteRef.current) return;
      lastEmittedMdRef.current = ed.getMarkdown();
      emitLocalRef.current = () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = null;
        emitLocalRef.current = null;
        if (ed.isDestroyed) return;
        const md = ed.getMarkdown();
        lastEmittedMdRef.current = md;
        onChangeRef.current({ markdown: md, json: ed.getJSON() as Record<string, unknown> });
      };
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => emitLocalRef.current?.(), 220);
    },
    onSelectionUpdate({ editor: ed }) {
      if (isApplyingRemoteRef.current) return;
      const { from, to } = ed.state.selection;
      onPresenceRef.current?.({ docSelection: { from, to } });
      if (from !== to) {
        const raw = ed.state.doc.textBetween(from, to, ' ').replace(/\s+/g, ' ').trim();
        if (raw) {
          const quote = raw.length > 140 ? `${raw.slice(0, 137)}...` : raw;
          const label = raw.length > 36 ? `“${raw.slice(0, 33)}...”` : `“${raw}”`;
          onSelectionAnchorRef.current?.({ from, to, quote, label });
          computeBubbleCoords(raw, from, to);
        }
      } else {
        const domSel = typeof window !== 'undefined' ? window.getSelection() : null;
        const inDoc = Boolean(
          domSel?.anchorNode && pageCardRef.current?.contains(domSel.anchorNode),
        );
        if (ed.isFocused || inDoc) {
          onSelectionAnchorRef.current?.(null);
          setSelectionBubble(null);
        }
      }
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (editor.isEditable !== canEdit) {
      editor.setEditable(canEdit);
    }
  }, [editor, canEdit]);

  useEffect(() => () => emitLocalRef.current?.(), []); // unmount: send what is still in the debounce

  useEffect(() => {
    if (!editor) return;
    // A local edit still in its debounce wins: it goes out next and becomes the shared state.
    if (emitLocalRef.current) return;
    const incoming = data.markdown || '';
    if (incoming !== lastEmittedMdRef.current && incoming !== editor.getMarkdown()) {
      lastEmittedMdRef.current = incoming;
      isApplyingRemoteRef.current = true;
      try {
        editor.commands.setContent(incoming, { contentType: 'markdown' });
      } finally {
        isApplyingRemoteRef.current = false;
      }
    }
  }, [editor, data.markdown]);

  useEffect(() => {
    if (!editor) return;
    const tr = editor.state.tr.setMeta(remotePresenceKey, peers);
    editor.view.dispatch(tr);
  }, [editor, peers]);

  useEffect(() => {
    if (!editor) return;
    editor.view.dispatch(editor.state.tr.setMeta(suggestionsKey, suggestions));
  }, [editor, suggestions]);

  useEffect(() => {
    if (!editor || !jumpAnchor) return;
    const { anchor } = jumpAnchor;
    if (typeof anchor.from === 'number' && typeof anchor.to === 'number') {
      const max = editor.state.doc.content.size;
      const from = Math.max(0, Math.min(anchor.from, max));
      const to = Math.max(from, Math.min(anchor.to, max));
      editor.chain().setTextSelection({ from, to }).scrollIntoView().run();
      try {
        const domInfo = editor.view.domAtPos(from);
        const el =
          domInfo.node instanceof Element ? domInfo.node : domInfo.node.parentElement;
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } catch {
        // ignore invalid DOM position
      }
    }
  }, [editor, jumpAnchor]);

  const handleImageUpload = async (file: File) => {
    if (!editor || !canEdit) return;
    setUploading(true);
    try {
      const res = await uploadAsset(artifactId, file, editSecret);
      editor.chain().focus().setImage({ src: `/p/${artifactId}/assets/${res.asset.id}`, alt: file.name }).run();
    } finally {
      setUploading(false);
    }
  };

  const handleSaveCheckpoint = () => {
    if (!editor || !canEdit) return;
    const md = editor.getMarkdown();
    lastEmittedMdRef.current = md;
    onChange(
      { markdown: md, json: editor.getJSON() as Record<string, unknown> },
      { checkpoint: true, message: 'Saved document checkpoint' },
    );
  };

  // Escape hides the selection toolbar, also while typing in the editor (opts in to inputs).
  useHotkey(useAppHotkeys()['doc.dismiss'], () => setSelectionBubble(null), {
    enabled: Boolean(selectionBubble),
    ignoreInputs: false,
    stopPropagation: false,
  });

  if (!editor) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
        Loading Document Studio...
      </div>
    );
  }

  const buildDocMenuItems = (): ContextMenuEntry[] => {
    const selectedText = contextMenu?.selectedText || '';
    const items: ContextMenuEntry[] = [
      {
        label: selectedText ? 'Comment on selection' : 'Comment on document',
        icon: <MessageSquare className="size-3.5 text-primary" />,
        onSelect: () => onOpenComments?.(),
      },
      {
        label: selectedText ? 'Copy selection' : 'Copy Markdown',
        icon: <Copy className="size-3.5 text-muted-foreground" />,
        onSelect: () =>
          void navigator.clipboard?.writeText(selectedText || editor.getMarkdown()),
      },
    ];
    if (canEdit && selectedText) {
      items.push(
        { type: 'separator' },
        {
          label: 'Bold',
          icon: <Bold className="size-3.5 text-foreground" />,
          onSelect: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: 'Italic',
          icon: <Italic className="size-3.5 text-foreground" />,
          onSelect: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: 'Strikethrough',
          icon: <Strikethrough className="size-3.5 text-foreground" />,
          onSelect: () => editor.chain().focus().toggleStrike().run(),
        },
        {
          label: 'Inline Code',
          icon: <Code className="size-3.5 text-foreground" />,
          onSelect: () => editor.chain().focus().toggleCode().run(),
        },
      );
    }
    if (canEdit) {
      items.push(
        { type: 'separator' },
        {
          label: 'Heading 2',
          icon: <Heading2 className="size-3.5 text-muted-foreground" />,
          onSelect: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: 'Bullet List',
          icon: <List className="size-3.5 text-muted-foreground" />,
          onSelect: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: 'Checklist',
          icon: <CheckSquare className="size-3.5 text-muted-foreground" />,
          onSelect: () => editor.chain().focus().toggleTaskList().run(),
        },
        {
          label: 'Quote',
          icon: <Quote className="size-3.5 text-muted-foreground" />,
          onSelect: () => editor.chain().focus().toggleBlockquote().run(),
        },
        {
          label: 'Code Block',
          icon: <Code className="size-3.5 text-muted-foreground" />,
          onSelect: () => editor.chain().focus().toggleCodeBlock().run(),
        },
        {
          label: 'Insert Table',
          icon: <TableIcon className="size-3.5 text-muted-foreground" />,
          onSelect: () =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
        },
      );
    }
    return items;
  };

  const inTable = editor.isActive('table');

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-muted/30">
      {canEdit && (
        <div data-chrome className="afa-toolbar print:hidden flex flex-wrap items-center gap-1 border-b border-border bg-background px-4 py-2">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" size="sm" />}>
              <Plus data-icon="inline-start" className="text-primary" /> Insert
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}>
                  <Heading1 /> Heading 1
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
                  <Heading2 /> Heading 2
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleTaskList().run()}>
                  <CheckSquare /> Checklist
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
                  }
                >
                  <TableIcon /> Table (3×3)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
                  <Code /> Code Block
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => editor.chain().focus().setHorizontalRule().run()}>
                  <Minus /> Divider
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                  <ImagePlus /> Image (R2)
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>

          <Separator orientation="vertical" className="mx-1 h-4" />

          {[
            {
              icon: Heading1,
              label: 'H1',
              active: editor.isActive('heading', { level: 1 }),
              run: () => editor.chain().focus().toggleHeading({ level: 1 }).run(),
            },
            {
              icon: Heading2,
              label: 'H2',
              active: editor.isActive('heading', { level: 2 }),
              run: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
            },
            {
              icon: Heading3,
              label: 'H3',
              active: editor.isActive('heading', { level: 3 }),
              run: () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
            },
            {
              icon: Bold,
              label: 'Bold',
              active: editor.isActive('bold'),
              run: () => editor.chain().focus().toggleBold().run(),
            },
            {
              icon: Italic,
              label: 'Italic',
              active: editor.isActive('italic'),
              run: () => editor.chain().focus().toggleItalic().run(),
            },
            {
              icon: Strikethrough,
              label: 'Strike',
              active: editor.isActive('strike'),
              run: () => editor.chain().focus().toggleStrike().run(),
            },
            {
              icon: Code,
              label: 'Inline Code',
              active: editor.isActive('code'),
              run: () => editor.chain().focus().toggleCode().run(),
            },
            {
              icon: List,
              label: 'Bullets',
              active: editor.isActive('bulletList'),
              run: () => editor.chain().focus().toggleBulletList().run(),
            },
            {
              icon: ListOrdered,
              label: 'Numbered',
              active: editor.isActive('orderedList'),
              run: () => editor.chain().focus().toggleOrderedList().run(),
            },
            {
              icon: CheckSquare,
              label: 'Checklist',
              active: editor.isActive('taskList'),
              run: () => editor.chain().focus().toggleTaskList().run(),
            },
            {
              icon: Quote,
              label: 'Quote',
              active: editor.isActive('blockquote'),
              run: () => editor.chain().focus().toggleBlockquote().run(),
            },
          ].map((btn) => {
            const Icon = btn.icon;
            return (
              <Toggle
                key={btn.label}
                size="sm"
                pressed={btn.active}
                onPressedChange={btn.run}
                title={btn.label}
                aria-label={btn.label}
              >
                <Icon />
              </Toggle>
            );
          })}

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            title="Insert Table"
            aria-label="Insert Table"
          >
            <TableIcon />
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            title="Upload Image to R2"
            aria-label="Upload Image"
          >
            <ImagePlus />
          </Button>

          {inTable && (
            <>
              <Separator orientation="vertical" className="mx-1 h-4" />
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => editor.chain().focus().addRowAfter().run()}
              >
                +Row
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => editor.chain().focus().addColumnAfter().run()}
              >
                +Col
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="xs"
                onClick={() => editor.chain().focus().deleteTable().run()}
              >
                Del Table
              </Button>
            </>
          )}

          <div className="ml-auto flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              title="Undo"
              aria-label="Undo"
            >
              <Undo />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              title="Redo"
              aria-label="Redo"
            >
              <Redo />
            </Button>
            <Button type="button" variant="cta" size="sm" onClick={handleSaveCheckpoint} className="ml-1">
              <Save data-icon="inline-start" /> Save Version
            </Button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImageUpload(f);
              e.target.value = '';
            }}
          />
        </div>
      )}

      <div
        className="flex-1 overflow-y-auto px-2 py-3 sm:px-4 sm:py-8 print:overflow-visible print:p-0"
        onContextMenu={(e) => {
          e.preventDefault();
          const domSel = typeof window !== 'undefined' ? window.getSelection() : null;
          const domText =
            domSel && pageCardRef.current?.contains(domSel.anchorNode)
              ? domSel.toString().replace(/\s+/g, ' ').trim()
              : '';
          const selectedText = domText || selectionBubble?.text || '';
          setContextMenu({ x: e.clientX, y: e.clientY, selectedText });
        }}
      >
        {(suggestDraft || suggestions.length > 0) && (
          <div className="print:hidden mx-auto mb-3 flex max-w-3xl flex-col gap-2" aria-label="Suggested edits">
            {suggestDraft && (
              <form
                className="flex flex-col gap-2 rounded-[10px] border border-border bg-card p-3 text-xs"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitSuggestion();
                }}
              >
                <span className="text-muted-foreground">
                  Suggest a replacement for <del className="text-destructive">{suggestDraft.find}</del>
                </span>
                <textarea
                  autoFocus
                  aria-label="Suggested text"
                  rows={2}
                  value={suggestDraft.replace}
                  onChange={(e) => setSuggestDraft({ ...suggestDraft, replace: e.target.value, error: undefined })}
                  className="rounded-[6px] border border-border bg-background p-2"
                />
                {suggestDraft.error && <span role="alert" className="text-destructive">{suggestDraft.error}</span>}
                <div className="flex justify-end gap-1.5">
                  <Button type="button" variant="ghost" size="xs" onClick={() => setSuggestDraft(null)}>Cancel</Button>
                  <Button type="submit" variant="cta" size="xs" disabled={suggestDraft.replace === suggestDraft.find}>Suggest</Button>
                </div>
              </form>
            )}
            {suggestions.map((s) => (
              <div key={s.id} className="flex items-start gap-2 rounded-[10px] border border-border bg-card p-3 text-xs">
                <PencilLine className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold">{s.author} suggests</div>
                  <del className="whitespace-pre-wrap bg-destructive/10 text-destructive">{s.find}</del>{' '}
                  <ins className="whitespace-pre-wrap bg-emerald-500/15 text-emerald-600 no-underline">{s.replace}</ins>
                </div>
                {canEdit && (
                  <div className="flex shrink-0 gap-1">
                    <Button size="xs" variant="secondary" disabled={deciding.has(s.id)} onClick={() => void decide(s.id, 'accept')}>Accept</Button>
                    <Button size="xs" variant="ghost" disabled={deciding.has(s.id)} onClick={() => void decide(s.id, 'reject')}>Reject</Button>
                  </div>
                )}
              </div>
            ))}
            {decideError && <span role="alert" className="text-xs text-destructive">{decideError}</span>}
          </div>
        )}
        <div
          ref={pageCardRef}
          onMouseUp={() => {
            if (!editor || !pageCardRef.current) return;
            const domSel = typeof window !== 'undefined' ? window.getSelection() : null;
            if (!domSel || domSel.rangeCount === 0) return;
            if (!pageCardRef.current.contains(domSel.anchorNode)) return;
            const raw = domSel.toString().replace(/\s+/g, ' ').trim();
            if (!raw) {
              if (editor.state.selection.from === editor.state.selection.to) {
                onSelectionAnchorRef.current?.(null);
                setSelectionBubble(null);
              }
              return;
            }
            try {
              const range = domSel.getRangeAt(0);
              const from = editor.view.posAtDOM(range.startContainer, range.startOffset);
              const to = editor.view.posAtDOM(range.endContainer, range.endOffset);
              const lo = Math.min(from, to);
              const hi = Math.max(from, to);
              if (hi > lo) {
                const quote = raw.length > 140 ? `${raw.slice(0, 137)}...` : raw;
                const label = raw.length > 36 ? `“${raw.slice(0, 33)}...”` : `“${raw}”`;
                onPresenceRef.current?.({ docSelection: { from: lo, to: hi } });
                onSelectionAnchorRef.current?.({ from: lo, to: hi, quote, label });
                computeBubbleCoords(raw, lo, hi);
              }
            } catch {
              // ignore out-of-editor DOM selection
            }
          }}
          onPointerMove={(e) => {
            if (!onPresenceRef.current || !pageCardRef.current) return;
            const rect = pageCardRef.current.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
            const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
            onPresenceRef.current({ cursor: { x, y } });
          }}
          className="relative mx-auto max-w-3xl rounded-[12px] border border-border bg-card px-4 py-6 text-card-foreground sm:px-8 sm:py-10 print:border-0 print:shadow-none"
        >
          <EditorContent editor={editor} />

          {selectionBubble && (
            <div
              className="print:hidden pointer-events-none absolute z-30"
              style={{
                left: `${selectionBubble.left}px`,
                top: `${selectionBubble.top}px`,
                transform: 'translateX(-50%)',
              }}
            >
              <SelectionActionBar className="afa-doc-selection-actions">
                {canEdit && (
                  <>
                    <SelectionActionButton
                      icon={<Bold className="h-3 w-3" />}
                      title="Bold"
                      active={editor.isActive('bold')}
                      onClick={() => editor.chain().focus().toggleBold().run()}
                    />
                    <SelectionActionButton
                      icon={<Italic className="h-3 w-3" />}
                      title="Italic"
                      active={editor.isActive('italic')}
                      onClick={() => editor.chain().focus().toggleItalic().run()}
                    />
                    <SelectionActionButton
                      icon={<Strikethrough className="h-3 w-3" />}
                      title="Strikethrough"
                      active={editor.isActive('strike')}
                      onClick={() => editor.chain().focus().toggleStrike().run()}
                    />
                    <SelectionActionButton
                      icon={<Code className="h-3 w-3" />}
                      title="Inline code"
                      active={editor.isActive('code')}
                      onClick={() => editor.chain().focus().toggleCode().run()}
                    />
                    <Separator orientation="vertical" className="mx-0.5 h-3.5" />
                  </>
                )}
                <SelectionActionButton
                  icon={<MessageSquare className="size-3 text-primary" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<PencilLine className="size-3 text-muted-foreground" />}
                  label="Suggest"
                  onClick={() => setSuggestDraft({ find: selectionBubble.text, replace: selectionBubble.text })}
                />
                <SelectionActionButton
                  icon={<Copy className="size-3 text-muted-foreground" />}
                  label="Copy"
                  onClick={() => void navigator.clipboard?.writeText(selectionBubble.text)}
                />
              </SelectionActionBar>
            </div>
          )}

          <div className="print:hidden pointer-events-none absolute inset-0 z-20 overflow-hidden">
            {peers
              .filter((p) => p.cursor)
              .map((peer) => (
                <div
                  key={peer.clientId}
                  className="afa-doc-cursor absolute flex items-center gap-1 transition-all duration-75"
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
        </div>
      </div>

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildDocMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

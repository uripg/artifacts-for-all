import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from '@tiptap/markdown';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import type { CommentAnchor, DocData, PeerPresence } from '@afa/shared';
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
import { uploadAsset } from '../../lib/api.js';
import { RemotePresenceExtension, remotePresenceKey } from './RemotePresenceExtension.js';

interface DocStudioProps {
  artifactId: string;
  data: DocData;
  canEdit: boolean;
  editSecret: string | null;
  peers: PeerPresence[];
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
  const onPresenceRef = useRef(onPresenceUpdate);
  onPresenceRef.current = onPresenceUpdate;
  const onSelectionAnchorRef = useRef(onSelectionAnchorChange);
  onSelectionAnchorRef.current = onSelectionAnchorChange;
  const [uploading, setUploading] = useState(false);
  const [insertOpen, setInsertOpen] = useState(false);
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
      StarterKit,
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
    ],
    editable: canEdit,
    content: data.markdown || '',
    contentType: 'markdown',
    editorProps: {
      attributes: {
        class:
          'focus:outline-none min-h-[65vh] text-sm leading-7 text-zinc-800 dark:text-zinc-200 ' +
          '[&_h1]:text-3xl [&_h1]:font-bold [&_h1]:tracking-tight [&_h1]:mt-6 [&_h1]:mb-3 ' +
          '[&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:mt-5 [&_h2]:mb-2.5 ' +
          '[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mt-4 [&_h3]:mb-2 ' +
          '[&_p]:my-2.5 ' +
          '[&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-2 ' +
          '[&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-2 ' +
          '[&_ul[data-type=taskList]]:list-none [&_ul[data-type=taskList]]:pl-1 ' +
          '[&_ul[data-type=taskList]_li]:flex [&_ul[data-type=taskList]_li]:items-start [&_ul[data-type=taskList]_li]:gap-2 ' +
          '[&_ul[data-type=taskList]_li>label]:mt-1 ' +
          '[&_blockquote]:border-l-4 [&_blockquote]:border-indigo-500 [&_blockquote]:pl-4 [&_blockquote]:italic [&_blockquote]:text-zinc-500 [&_blockquote]:my-3 ' +
          '[&_pre]:rounded-xl [&_pre]:bg-zinc-900 [&_pre]:text-zinc-100 [&_pre]:p-4 [&_pre]:my-3 [&_pre]:overflow-x-auto [&_pre]:font-mono [&_pre]:text-xs ' +
          '[&_code]:rounded [&_code]:bg-zinc-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs dark:[&_code]:bg-zinc-800 ' +
          '[&_pre_code]:bg-transparent [&_pre_code]:p-0 ' +
          '[&_table]:w-full [&_table]:border-collapse [&_table]:my-4 ' +
          '[&_th]:border [&_th]:border-zinc-300 [&_th]:bg-zinc-100 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold dark:[&_th]:border-zinc-700 dark:[&_th]:bg-zinc-800 ' +
          '[&_td]:border [&_td]:border-zinc-300 [&_td]:px-3 [&_td]:py-2 dark:[&_td]:border-zinc-700 ' +
          '[&_img]:max-w-full [&_img]:rounded-xl [&_img]:my-4 [&_img]:border [&_img]:border-zinc-200 dark:[&_img]:border-zinc-800 ' +
          '[&_hr]:my-6 [&_hr]:border-zinc-200 dark:[&_hr]:border-zinc-800',
      },
    },
    onUpdate({ editor: ed }) {
      if (!ed.isEditable) return;
      const md = ed.getMarkdown();
      lastEmittedMdRef.current = md;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => {
        onChange({
          markdown: md,
          json: ed.getJSON() as Record<string, unknown>,
        });
      }, 220);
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

  useEffect(() => {
    if (!editor) return;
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
      editor.chain().focus().setImage({ src: `/a/${artifactId}/assets/${res.asset.id}`, alt: file.name }).run();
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

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectionBubble(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!editor) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-zinc-500">
        Loading Document Studio...
      </div>
    );
  }

  const buildDocMenuItems = (): ContextMenuEntry[] => {
    const selectedText = contextMenu?.selectedText || '';
    const items: ContextMenuEntry[] = [
      {
        label: selectedText ? 'Comment on selection' : 'Comment on document',
        icon: <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />,
        onSelect: () => onOpenComments?.(),
      },
      {
        label: selectedText ? 'Copy selection' : 'Copy Markdown',
        icon: <Copy className="h-3.5 w-3.5 text-zinc-500" />,
        onSelect: () =>
          void navigator.clipboard?.writeText(selectedText || editor.getMarkdown()),
      },
    ];
    if (canEdit && selectedText) {
      items.push(
        { type: 'separator' },
        {
          label: 'Bold',
          icon: <Bold className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" />,
          onSelect: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: 'Italic',
          icon: <Italic className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" />,
          onSelect: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: 'Strikethrough',
          icon: <Strikethrough className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" />,
          onSelect: () => editor.chain().focus().toggleStrike().run(),
        },
        {
          label: 'Inline Code',
          icon: <Code className="h-3.5 w-3.5 text-zinc-600 dark:text-zinc-300" />,
          onSelect: () => editor.chain().focus().toggleCode().run(),
        },
      );
    }
    if (canEdit) {
      items.push(
        { type: 'separator' },
        {
          label: 'Heading 2',
          icon: <Heading2 className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
        },
        {
          label: 'Bullet List',
          icon: <List className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: 'Checklist',
          icon: <CheckSquare className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () => editor.chain().focus().toggleTaskList().run(),
        },
        {
          label: 'Quote',
          icon: <Quote className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () => editor.chain().focus().toggleBlockquote().run(),
        },
        {
          label: 'Code Block',
          icon: <Code className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () => editor.chain().focus().toggleCodeBlock().run(),
        },
        {
          label: 'Insert Table',
          icon: <TableIcon className="h-3.5 w-3.5 text-zinc-500" />,
          onSelect: () =>
            editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
        },
      );
    }
    return items;
  };

  const inTable = editor.isActive('table');

  return (
    <div className="flex h-full flex-col overflow-hidden bg-zinc-50 dark:bg-zinc-950">
      {canEdit && (
        <div className="print:hidden flex flex-wrap items-center gap-1 border-b border-zinc-200 bg-white px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="relative">
            <button
              onClick={() => setInsertOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900"
            >
              <Plus className="h-3.5 w-3.5 text-indigo-500" /> Insert
            </button>
            {insertOpen && (
              <div
                onMouseLeave={() => setInsertOpen(false)}
                className="absolute left-0 z-30 mt-1 w-48 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl dark:border-zinc-800 dark:bg-zinc-900"
              >
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    editor.chain().focus().toggleHeading({ level: 1 }).run();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Heading1 className="h-3.5 w-3.5" /> Heading 1
                </button>
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    editor.chain().focus().toggleHeading({ level: 2 }).run();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Heading2 className="h-3.5 w-3.5" /> Heading 2
                </button>
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    editor.chain().focus().toggleTaskList().run();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <CheckSquare className="h-3.5 w-3.5" /> Checklist
                </button>
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <TableIcon className="h-3.5 w-3.5" /> Table (3×3)
                </button>
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    editor.chain().focus().toggleCodeBlock().run();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Code className="h-3.5 w-3.5" /> Code Block
                </button>
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    editor.chain().focus().setHorizontalRule().run();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <Minus className="h-3.5 w-3.5" /> Divider
                </button>
                <button
                  onClick={() => {
                    setInsertOpen(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <ImagePlus className="h-3.5 w-3.5" /> Image (R2)
                </button>
              </div>
            )}
          </div>

          <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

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
              <button
                key={btn.label}
                onClick={btn.run}
                title={btn.label}
                className={`rounded-lg p-1.5 transition ${
                  btn.active
                    ? 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                    : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}

          <button
            onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
            title="Insert Table"
            className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <TableIcon className="h-3.5 w-3.5" />
          </button>

          <button
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            title="Upload Image to R2"
            className="rounded-lg p-1.5 text-zinc-600 hover:bg-zinc-100 disabled:opacity-50 dark:text-zinc-300 dark:hover:bg-zinc-900"
          >
            <ImagePlus className="h-3.5 w-3.5" />
          </button>

          {inTable && (
            <>
              <div className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />
              <button
                onClick={() => editor.chain().focus().addRowAfter().run()}
                className="rounded px-2 py-1 text-[11px] hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                +Row
              </button>
              <button
                onClick={() => editor.chain().focus().addColumnAfter().run()}
                className="rounded px-2 py-1 text-[11px] hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                +Col
              </button>
              <button
                onClick={() => editor.chain().focus().deleteTable().run()}
                className="rounded px-2 py-1 text-[11px] text-red-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                Del Table
              </button>
            </>
          )}

          <div className="ml-auto flex items-center gap-1">
            <button
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              title="Undo"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-900"
            >
              <Undo className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              title="Redo"
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 disabled:opacity-30 dark:hover:bg-zinc-900"
            >
              <Redo className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleSaveCheckpoint}
              className="ml-1 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Save className="h-3.5 w-3.5" /> Save Version
            </button>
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
        className="flex-1 overflow-y-auto px-4 py-8 print:overflow-visible print:p-0"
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
          className="relative mx-auto max-w-3xl rounded-2xl border border-zinc-200 bg-white px-8 py-10 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 print:border-0 print:shadow-none"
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
                    <div className="mx-0.5 h-3.5 w-px bg-zinc-200 dark:bg-zinc-700" />
                  </>
                )}
                <SelectionActionButton
                  icon={<MessageSquare className="h-3 w-3 text-indigo-500" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<Copy className="h-3 w-3 text-zinc-500" />}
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

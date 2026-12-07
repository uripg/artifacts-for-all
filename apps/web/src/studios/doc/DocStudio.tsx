import { useEffect, useRef, useState } from 'react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Markdown } from '@tiptap/markdown';
import { Table, TableCell, TableHeader, TableRow } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Placeholder from '@tiptap/extension-placeholder';
import type { DocData } from '@afa/shared';
import {
  Bold,
  CheckSquare,
  Code,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Minus,
  Plus,
  Quote,
  Redo,
  Save,
  Strikethrough,
  Table as TableIcon,
  Undo,
} from 'lucide-react';
import { uploadAsset } from '../../lib/api.js';

interface DocStudioProps {
  artifactId: string;
  data: DocData;
  canEdit: boolean;
  editSecret: string | null;
  onChange: (nextData: DocData, opts?: { checkpoint?: boolean; message?: string }) => void;
}

export function DocStudio({
  artifactId,
  data,
  canEdit,
  editSecret,
  onChange,
}: DocStudioProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastEmittedMdRef = useRef<string>(data.markdown || '');
  const debounceRef = useRef<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [insertOpen, setInsertOpen] = useState(false);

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
      editor.commands.setContent(incoming, { contentType: 'markdown' });
    }
  }, [editor, data.markdown]);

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

  if (!editor) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-zinc-500">
        Loading Document Studio...
      </div>
    );
  }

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

      <div className="flex-1 overflow-y-auto px-4 py-8 print:overflow-visible print:p-0">
        <div className="mx-auto max-w-3xl rounded-2xl border border-zinc-200 bg-white px-8 py-10 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 print:border-0 print:shadow-none">
          <EditorContent editor={editor} />
        </div>
      </div>
    </div>
  );
}

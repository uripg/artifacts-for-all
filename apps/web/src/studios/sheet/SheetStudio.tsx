import { useEffect, useRef, useState } from 'react';
import { LocaleType, createUniver, mergeLocales } from '@univerjs/presets';
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import UniverPresetSheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import '@univerjs/preset-sheets-core/lib/index.css';
import type { SheetData } from '@afa/shared';
import { Save, Upload } from 'lucide-react';
import { importSpreadsheetFile } from './exportExcel.js';
import {
  type UniverWorkbookSnapshot,
  sheetDataToUniverWorkbook,
  univerWorkbookToSheetData,
} from './univerAdapter.js';

interface SheetStudioProps {
  artifactId: string;
  title: string;
  data: SheetData;
  canEdit: boolean;
  onChange: (nextData: SheetData, opts?: { checkpoint?: boolean; message?: string }) => void;
}

const READ_ONLY_MUTATION_KEYWORDS = [
  'insert-sheet',
  'remove-sheet',
  'copy-sheet',
  'move-sheet',
  'set-worksheet-name',
  'set-worksheet-order',
  'set-worksheet-hide',
  'set-tab-color',
  'set-range-values',
  'clear-selection',
  'delete-range',
  'insert-row',
  'insert-col',
  'remove-row',
  'remove-col',
  'set-style',
  'set-border',
  'set-col-width',
  'set-row-height',
  'merge-cell',
  'unmerge-cell',
  'set-frozen',
];

function isMutatingSheetCommand(cmdId: string): boolean {
  const lower = cmdId.toLowerCase();
  if (READ_ONLY_MUTATION_KEYWORDS.some((kw) => lower.includes(kw))) return true;
  if (lower.startsWith('sheet.command.') || lower.startsWith('doc.command.')) {
    return (
      !lower.includes('set-worksheet-active') &&
      !lower.includes('selection') &&
      !lower.includes('scroll') &&
      !lower.includes('zoom') &&
      !lower.includes('copy')
    );
  }
  return false;
}

function applyWorkbookMode(
  wb: ReturnType<ReturnType<typeof createUniver>['univerAPI']['createWorkbook']> | null | undefined,
  editable: boolean,
): void {
  if (!wb || editable) return;
  wb.setEditable(false);
  void wb.getWorkbookPermission().setReadOnly();
}

export function SheetStudio({
  artifactId,
  title,
  data,
  canEdit,
  onChange,
}: SheetStudioProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiRef = useRef<ReturnType<typeof createUniver>['univerAPI'] | null>(null);
  const isApplyingRemoteRef = useRef(false);
  const lastSerializedRef = useRef<string>(JSON.stringify(data));
  const debounceRef = useRef<number | null>(null);
  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const { univer, univerAPI } = createUniver({
      locale: LocaleType.EN_US,
      locales: {
        [LocaleType.EN_US]: mergeLocales(UniverPresetSheetsCoreEnUS),
      },
      presets: [
        UniverSheetsCorePreset({
          container: el,
          header: true,
          toolbar: canEdit,
          contextMenu: canEdit,
          formulaBar: true,
          footer: { sheetBar: true, statisticBar: true },
        }),
      ],
    });

    apiRef.current = univerAPI;
    const initialWb = sheetDataToUniverWorkbook(data, title, `wb-${artifactId}`);
    isApplyingRemoteRef.current = true;
    const wb = univerAPI.createWorkbook(initialWb as unknown as Record<string, unknown>);
    applyWorkbookMode(wb, canEdit);
    isApplyingRemoteRef.current = false;

    const beforeDisposable = univerAPI.addEvent(
      univerAPI.Event.BeforeCommandExecute,
      (event) => {
        if (isApplyingRemoteRef.current || canEditRef.current) return;
        const cmdId = String((event as { id?: string }).id || '');
        if (isMutatingSheetCommand(cmdId)) {
          (event as { cancel?: boolean }).cancel = true;
        }
      },
    );

    const disposable = univerAPI.addEvent(univerAPI.Event.CommandExecuted, (event) => {
      if (isApplyingRemoteRef.current || !canEditRef.current) return;
      const cmdId = String((event as { id?: string }).id || '');
      if (
        cmdId.includes('selection') ||
        cmdId.includes('scroll') ||
        cmdId.includes('hover') ||
        cmdId.includes('context-menu')
      ) {
        return;
      }

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(() => {
        const wb = univerAPI.getActiveWorkbook();
        if (!wb) return;
        const snapshot = wb.save() as unknown as UniverWorkbookSnapshot;
        const nextSheetData = univerWorkbookToSheetData(snapshot);
        const serialized = JSON.stringify(nextSheetData);
        if (serialized !== lastSerializedRef.current) {
          lastSerializedRef.current = serialized;
          onChangeRef.current(nextSheetData);
        }
      }, 300);
    });

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      beforeDisposable.dispose();
      disposable.dispose();
      apiRef.current = null;
      univer.dispose();
    };
  }, [artifactId, canEdit]);

  useEffect(() => {
    const univerAPI = apiRef.current;
    if (!univerAPI) return;
    const incomingJson = JSON.stringify(data);
    if (incomingJson === lastSerializedRef.current) return;

    lastSerializedRef.current = incomingJson;
    isApplyingRemoteRef.current = true;
    try {
      const active = univerAPI.getActiveWorkbook();
      if (active) {
        univerAPI.disposeUnit(active.getId());
      }
      const nextWb = sheetDataToUniverWorkbook(data, title, `wb-${artifactId}`);
      const wb = univerAPI.createWorkbook(nextWb as unknown as Record<string, unknown>);
      applyWorkbookMode(wb, canEditRef.current);
    } finally {
      isApplyingRemoteRef.current = false;
    }
  }, [artifactId, data, title]);

  const handleSaveCheckpoint = () => {
    const wb = apiRef.current?.getActiveWorkbook();
    if (!wb || !canEdit) return;
    const nextData = univerWorkbookToSheetData(wb.save() as unknown as UniverWorkbookSnapshot);
    lastSerializedRef.current = JSON.stringify(nextData);
    onChange(nextData, { checkpoint: true, message: 'Saved spreadsheet checkpoint' });
  };

  const handleImport = async (file: File) => {
    if (!canEdit) return;
    setImporting(true);
    try {
      const nextData = await importSpreadsheetFile(file);
      onChange(nextData, { checkpoint: true, message: `Imported ${file.name}` });
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-white dark:bg-zinc-950">
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-zinc-200 bg-zinc-50 px-3 text-xs dark:border-zinc-800 dark:bg-zinc-900">
        <span className="text-zinc-500 dark:text-zinc-400">
          Univer Sheets OSS · 500+ Excel formulas · Multi-tab
        </span>
        {canEdit && (
          <div className="flex items-center gap-2">
            <button
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1 font-medium text-zinc-700 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200 dark:hover:bg-zinc-700"
            >
              <Upload className="h-3.5 w-3.5" />
              {importing ? 'Importing...' : 'Import .xlsx / .csv'}
            </button>
            <button
              onClick={handleSaveCheckpoint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-500"
            >
              <Save className="h-3.5 w-3.5" /> Save Version
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImport(f);
                e.target.value = '';
              }}
            />
          </div>
        )}
      </div>

      <div ref={containerRef} className="min-h-0 flex-1" />
    </div>
  );
}

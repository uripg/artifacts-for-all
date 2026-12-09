import { useCallback, useEffect, useRef, useState } from 'react';
import { LocaleType, createUniver, defaultTheme, mergeLocales } from '@univerjs/presets';

// Signal palette for Univer: ink accents on light, lime accents on dark.
const SIGNAL_PRIMARY_LIGHT = { 50: '#f5f6f1', 100: '#eceee6', 200: '#d5d7d0', 300: '#9aa0a8', 400: '#55595f', 500: '#08090a', 600: '#08090a', 700: '#08090a', 800: '#08090a', 900: '#08090a' };
const SIGNAL_PRIMARY_DARK = { 50: '#2a2c18', 100: '#3b3f14', 200: '#5c6416', 300: '#a4ae1c', 400: '#d1de20', 500: '#e4f222', 600: '#e4f222', 700: '#eef77a', 800: '#f6fbb8', 900: '#fbfde0' };
import { UniverSheetsCorePreset } from '@univerjs/preset-sheets-core';
import UniverPresetSheetsCoreEnUS from '@univerjs/preset-sheets-core/locales/en-US';
import '@univerjs/preset-sheets-core/lib/index.css';
import { type CommentAnchor, type PeerPresence, type SheetData, rowColToA1 } from '@afa/shared';
import {
  Bold,
  Columns3,
  Copy,
  Eraser,
  Italic,
  MessageSquare,
  MousePointer2,
  Rows3,
  Save,
  Upload,
} from 'lucide-react';
import {
  ContextMenu,
  type ContextMenuEntry,
  SelectionActionBar,
  SelectionActionButton,
} from '../../components/ContextMenu.js';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
  peers: PeerPresence[];
  jumpAnchor?: { anchor: CommentAnchor; seq: number } | null;
  onChange: (nextData: SheetData, opts?: { checkpoint?: boolean; message?: string }) => void;
  onPresenceUpdate?: (patch: Partial<Omit<PeerPresence, 'clientId' | 'color' | 'role'>>) => void;
  onSelectionAnchorChange?: (anchor: CommentAnchor | null) => void;
  onOpenComments?: () => void;
}

interface ViewportRangeRect {
  left: number;
  top: number;
  width: number;
  height: number;
  clipLeft: number;
  clipTop: number;
  clipWidth: number;
  clipHeight: number;
}

interface SheetTag {
  clientId: string;
  name: string;
  color: string;
  a1: string;
  rect: ViewportRangeRect;
}

interface LocalSheetSelection {
  sheetId: string;
  sheetName: string;
  startRow: number;
  endRow: number;
  startCol: number;
  endCol: number;
  a1: string;
  rect: ViewportRangeRect | null;
}

function getMainGridCanvas(container: HTMLElement): HTMLCanvasElement | null {
  const canvases = Array.from(container.querySelectorAll('canvas'));
  let best: HTMLCanvasElement | null = null;
  let bestArea = 0;
  for (const c of canvases) {
    const r = c.getBoundingClientRect();
    const area = r.width * r.height;
    if (area > bestArea) {
      bestArea = area;
      best = c;
    }
  }
  return best;
}

function computeRangeViewportRect(
  activeSheet: {
    getRange: (
      row: number,
      col: number,
      numRows?: number,
      numCols?: number,
    ) => { getCellRect: () => { left: number; top: number; right: number; bottom: number } };
    getScrollState?: () => {
      offsetX?: number;
      offsetY?: number;
      sheetViewStartRow?: number;
      sheetViewStartColumn?: number;
    };
    getZoomRatio?: () => number;
  },
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number,
  wrap: HTMLElement,
  container: HTMLElement,
): ViewportRangeRect | null {
  const mainCanvas = getMainGridCanvas(container);
  if (!mainCanvas) return null;
  const wrapRect = wrap.getBoundingClientRect();
  const canvasRect = mainCanvas.getBoundingClientRect();
  if (canvasRect.width <= 0 || canvasRect.height <= 0) return null;

  const offsetLeft = canvasRect.left - wrapRect.left;
  const offsetTop = canvasRect.top - wrapRect.top;

  const originCell = activeSheet.getRange(0, 0, 1, 1).getCellRect();
  const topLeft = activeSheet.getRange(startRow, startCol, 1, 1).getCellRect();
  const bottomRight = activeSheet.getRange(endRow, endCol, 1, 1).getCellRect();

  const scroll = activeSheet.getScrollState?.() || {
    offsetX: 0,
    offsetY: 0,
    sheetViewStartRow: 0,
    sheetViewStartColumn: 0,
  };
  const zoom = activeSheet.getZoomRatio?.() || 1;
  const scrollTopCell = activeSheet
    .getRange(scroll.sheetViewStartRow || 0, scroll.sheetViewStartColumn || 0, 1, 1)
    .getCellRect();

  const scrollPxX = scrollTopCell.left - originCell.left + (scroll.offsetX || 0);
  const scrollPxY = scrollTopCell.top - originCell.top + (scroll.offsetY || 0);

  const left = offsetLeft + (topLeft.left - scrollPxX) * zoom;
  const top = offsetTop + (topLeft.top - scrollPxY) * zoom;
  const width = Math.max(4, (bottomRight.right - topLeft.left) * zoom);
  const height = Math.max(4, (bottomRight.bottom - topLeft.top) * zoom);

  const clipLeft = offsetLeft + originCell.left * zoom;
  const clipTop = offsetTop + originCell.top * zoom;
  const clipWidth = Math.max(0, canvasRect.width - originCell.left * zoom);
  const clipHeight = Math.max(0, canvasRect.height - originCell.top * zoom);

  if (
    left + width <= clipLeft ||
    top + height <= clipTop ||
    left >= clipLeft + clipWidth ||
    top >= clipTop + clipHeight
  ) {
    return null;
  }

  return { left, top, width, height, clipLeft, clipTop, clipWidth, clipHeight };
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

function isSameSheet(
  sheetId: string | undefined,
  sheetName: string | undefined,
  current: { id: string; name: string } | null,
): boolean {
  if (!current) return false;
  if (sheetId && sheetId === current.id) return true;
  if (sheetName && sheetName.toLowerCase() === current.name.toLowerCase()) return true;
  return false;
}

function getPeerSheetLocation(
  p: PeerPresence,
): { sheetId?: string; sheetName?: string; a1?: string } | null {
  if (p.cursor?.sheetId || p.cursor?.sheetName) {
    const matchesSelection =
      p.sheetSelection &&
      isSameSheet(p.cursor.sheetId, p.cursor.sheetName, {
        id: p.sheetSelection.sheetId,
        name: p.sheetSelection.sheetName || '',
      });
    return {
      sheetId: p.cursor.sheetId,
      sheetName: p.cursor.sheetName,
      a1: matchesSelection ? p.sheetSelection?.a1 : undefined,
    };
  }
  if (p.sheetSelection) {
    return {
      sheetId: p.sheetSelection.sheetId,
      sheetName: p.sheetSelection.sheetName,
      a1: p.sheetSelection.a1,
    };
  }
  return null;
}

export function SheetStudio({
  artifactId,
  title,
  data,
  canEdit,
  peers,
  jumpAnchor,
  onChange,
  onPresenceUpdate,
  onSelectionAnchorChange,
  onOpenComments,
}: SheetStudioProps) {
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const apiRef = useRef<ReturnType<typeof createUniver>['univerAPI'] | null>(null);
  const isApplyingRemoteRef = useRef(false);
  const lastSerializedRef = useRef<string>(JSON.stringify(data));
  const debounceRef = useRef<number | null>(null);
  const highlightDisposablesRef = useRef<Array<{ dispose: () => void }>>([]);
  const readySheetsRef = useRef<Set<string>>(new Set());

  const canEditRef = useRef(canEdit);
  canEditRef.current = canEdit;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const onPresenceRef = useRef(onPresenceUpdate);
  onPresenceRef.current = onPresenceUpdate;
  const onSelectionAnchorRef = useRef(onSelectionAnchorChange);
  onSelectionAnchorRef.current = onSelectionAnchorChange;
  const peersRef = useRef(peers);
  peersRef.current = peers;

  const [importing, setImporting] = useState(false);
  const [peerTags, setPeerTags] = useState<SheetTag[]>([]);
  const [activeSheetInfo, setActiveSheetInfo] = useState<{ id: string; name: string } | null>(null);
  const [localSelection, setLocalSelection] = useState<LocalSheetSelection | null>(null);
  const localSelectionRef = useRef<LocalSheetSelection | null>(null);
  localSelectionRef.current = localSelection;
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);

  const syncRemoteHighlights = useCallback(() => {
    for (const d of highlightDisposablesRef.current) {
      try {
        d.dispose();
      } catch {
        // ignore
      }
    }
    highlightDisposablesRef.current = [];

    const univerAPI = apiRef.current;
    const wrap = stageWrapRef.current;
    const container = containerRef.current;
    if (!univerAPI || !wrap || !container) {
      setPeerTags([]);
      return;
    }

    const wb = univerAPI.getActiveWorkbook();
    const activeSheet = wb?.getActiveSheet();
    if (!activeSheet) {
      setPeerTags([]);
      return;
    }

    const activeId = activeSheet.getSheetId();
    const activeName = activeSheet.getSheetName();
    setActiveSheetInfo({ id: activeId, name: activeName });

    if (!readySheetsRef.current.has(activeId)) {
      setPeerTags([]);
      return;
    }

    const curLocal = localSelectionRef.current;
    if (curLocal && isSameSheet(curLocal.sheetId, curLocal.sheetName, { id: activeId, name: activeName })) {
      try {
        const nextLocalRect = computeRangeViewportRect(
          activeSheet as Parameters<typeof computeRangeViewportRect>[0],
          curLocal.startRow,
          curLocal.startCol,
          curLocal.endRow,
          curLocal.endCol,
          wrap,
          container,
        );
        setLocalSelection((prev) => (prev ? { ...prev, rect: nextLocalRect } : prev));
      } catch {
        // ignore
      }
    }

    const nextTags: SheetTag[] = [];

    for (const peer of peersRef.current) {
      const sel = peer.sheetSelection;
      if (!sel) continue;
      const sameSheet = isSameSheet(sel.sheetId, sel.sheetName, {
        id: activeId,
        name: activeName,
      });
      if (!sameSheet) continue;

      try {
        const rect = computeRangeViewportRect(
          activeSheet as Parameters<typeof computeRangeViewportRect>[0],
          sel.startRow,
          sel.startCol,
          sel.endRow,
          sel.endCol,
          wrap,
          container,
        );
        if (rect) {
          nextTags.push({
            clientId: peer.clientId,
            name: peer.name,
            color: peer.color,
            a1: sel.a1,
            rect,
          });
        }
      } catch {
        // Ignore out-of-bounds or mid-dispose ranges
      }
    }

    setPeerTags(nextTags);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // shortcut: theme is read once at mount, so toggling light/dark recolours the grid only after reopening the sheet.
    const dark = document.documentElement.classList.contains('dark');
    const { univer, univerAPI } = createUniver({
      theme: { ...defaultTheme, primary: dark ? SIGNAL_PRIMARY_DARK : SIGNAL_PRIMARY_LIGHT },
      darkMode: dark,
      locale: LocaleType.EN_US,
      locales: {
        [LocaleType.EN_US]: mergeLocales(UniverPresetSheetsCoreEnUS),
      },
      presets: [
        UniverSheetsCorePreset({
          container: el,
          header: true,
          toolbar: canEdit,
          contextMenu: false,
          formulaBar: true,
          footer: { sheetBar: true, statisticBar: true },
        }),
      ],
    });

    apiRef.current = univerAPI;
    const initialWb = sheetDataToUniverWorkbook(data, title, `wb-${artifactId}`);
    readySheetsRef.current.clear();
    const skeletonDisposable = univerAPI.addEvent(
      univerAPI.Event.SheetSkeletonChanged,
      (params) => {
        const sid =
          (params as { worksheet?: { getSheetId?: () => string } })?.worksheet?.getSheetId?.() ||
          univerAPI.getActiveWorkbook()?.getActiveSheet()?.getSheetId();
        if (sid) {
          readySheetsRef.current.add(sid);
        }
        syncRemoteHighlights();
      },
    );

    isApplyingRemoteRef.current = true;
    const wb = univerAPI.createWorkbook(initialWb as unknown as Record<string, unknown>);
    applyWorkbookMode(wb, canEdit);
    const initialSheet = wb?.getActiveSheet();
    if (initialSheet) {
      setActiveSheetInfo({
        id: initialSheet.getSheetId(),
        name: initialSheet.getSheetName(),
      });
    }
    isApplyingRemoteRef.current = false;

    // Sends the workbook as it is now, if it differs from what was last sent or received.
    const emitLocal = () => {
      debounceRef.current = null;
      const activeWb = univerAPI.getActiveWorkbook();
      if (!activeWb) return;
      const snapshot = activeWb.save() as unknown as UniverWorkbookSnapshot;
      const nextSheetData = univerWorkbookToSheetData(snapshot);
      const serialized = JSON.stringify(nextSheetData);
      if (serialized !== lastSerializedRef.current) {
        lastSerializedRef.current = serialized;
        onChangeRef.current(nextSheetData);
      }
    };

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

    const emitSelectionRange = (
      ws: { getSheetId: () => string; getSheetName: () => string },
      sel: { startRow: number; endRow: number; startColumn: number; endColumn: number },
    ) => {
      const startRow = Math.min(sel.startRow, sel.endRow);
      const endRow = Math.max(sel.startRow, sel.endRow);
      const startCol = Math.min(sel.startColumn, sel.endColumn);
      const endCol = Math.max(sel.startColumn, sel.endColumn);
      const a1 =
        startRow === endRow && startCol === endCol
          ? rowColToA1(startRow, startCol)
          : `${rowColToA1(startRow, startCol)}:${rowColToA1(endRow, endCol)}`;
      const sheetId = ws.getSheetId();
      const sheetName = ws.getSheetName();
      readySheetsRef.current.add(sheetId);

      onPresenceRef.current?.({
        sheetSelection: {
          sheetId,
          sheetName,
          startRow,
          endRow,
          startCol,
          endCol,
          a1,
        },
      });
      onSelectionAnchorRef.current?.({
        sheetId,
        sheetName,
        cell: a1,
        label: `${sheetName} · ${a1}`,
      });
      let rect: ViewportRangeRect | null = null;
      if (stageWrapRef.current && containerRef.current) {
        try {
          rect = computeRangeViewportRect(
            ws as unknown as Parameters<typeof computeRangeViewportRect>[0],
            startRow,
            startCol,
            endRow,
            endCol,
            stageWrapRef.current,
            containerRef.current,
          );
        } catch {
          rect = null;
        }
      }
      setLocalSelection({
        sheetId,
        sheetName,
        startRow,
        endRow,
        startCol,
        endCol,
        a1,
        rect,
      });
    };

    const selectionDisposable = univerAPI.addEvent(
      univerAPI.Event.SelectionChanged,
      (params) => {
        const ws = params.worksheet;
        const sel = params.selections?.[params.selections.length - 1];
        if (!ws || !sel) return;
        emitSelectionRange(ws, sel);
      },
    );

    const scrollDisposable = univerAPI.addEvent(univerAPI.Event.Scroll, () => {
      const sid = univerAPI.getActiveWorkbook()?.getActiveSheet()?.getSheetId();
      if (sid) readySheetsRef.current.add(sid);
      syncRemoteHighlights();
    });

    const zoomDisposable = univerAPI.addEvent(univerAPI.Event.SheetZoomChanged, () => {
      const sid = univerAPI.getActiveWorkbook()?.getActiveSheet()?.getSheetId();
      if (sid) readySheetsRef.current.add(sid);
      syncRemoteHighlights();
    });

    const disposable = univerAPI.addEvent(univerAPI.Event.CommandExecuted, (event) => {
      const cmdId = String((event as { id?: string }).id || '');
      if (cmdId.includes('set-worksheet-active')) {
        onPresenceRef.current?.({ cursor: null });
        window.setTimeout(() => {
          syncRemoteHighlights();
          const ws = univerAPI.getActiveWorkbook()?.getActiveSheet();
          if (ws) {
            setActiveSheetInfo({ id: ws.getSheetId(), name: ws.getSheetName() });
            const rng = ws.getSelection()?.getActiveRange()?.getRange();
            if (rng) emitSelectionRange(ws, rng);
          }
        }, 30);
        return;
      }

      if (cmdId.includes('set-selections')) {
        const ws = univerAPI.getActiveWorkbook()?.getActiveSheet();
        const rng = ws?.getSelection()?.getActiveRange()?.getRange();
        if (ws && rng) emitSelectionRange(ws, rng);
        return;
      }

      if (isApplyingRemoteRef.current || !canEditRef.current) return;
      if (
        cmdId.includes('selection') ||
        cmdId.includes('scroll') ||
        cmdId.includes('hover') ||
        cmdId.includes('context-menu')
      ) {
        return;
      }

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = window.setTimeout(emitLocal, 300);
    });

    window.setTimeout(syncRemoteHighlights, 120);

    return () => {
      // Send an edit still in its debounce before the workbook goes (unless edit rights just went).
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
        if (canEditRef.current) emitLocal();
        debounceRef.current = null;
      }
      for (const d of highlightDisposablesRef.current) {
        try {
          d.dispose();
        } catch {
          // ignore
        }
      }
      highlightDisposablesRef.current = [];
      beforeDisposable.dispose();
      skeletonDisposable.dispose();
      selectionDisposable.dispose();
      scrollDisposable.dispose();
      zoomDisposable.dispose();
      disposable.dispose();
      readySheetsRef.current.clear();
      apiRef.current = null;
      univer.dispose();
    };
  }, [artifactId, canEdit, syncRemoteHighlights]);

  useEffect(() => {
    const univerAPI = apiRef.current;
    if (!univerAPI) return;
    // A local edit still in its debounce wins: it goes out next and becomes the shared state.
    if (debounceRef.current) return;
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
      window.setTimeout(syncRemoteHighlights, 60);
    } finally {
      isApplyingRemoteRef.current = false;
    }
  }, [artifactId, data, title, syncRemoteHighlights]);

  useEffect(() => {
    syncRemoteHighlights();
  }, [peers, syncRemoteHighlights]);

  useEffect(() => {
    if (!jumpAnchor) return;
    const wb = apiRef.current?.getActiveWorkbook();
    if (!wb) return;
    const { anchor } = jumpAnchor;
    const sheets = wb.getSheets();
    const targetSheet =
      (anchor.sheetName ? wb.getSheetByName(anchor.sheetName) : null) ||
      sheets.find((s) => anchor.sheetId && s.getSheetId() === anchor.sheetId) ||
      wb.getActiveSheet();
    if (!targetSheet) return;
    try {
      wb.setActiveSheet(targetSheet);
    } catch {
      // ignore if already active
    }
    if (anchor.cell) {
      try {
        targetSheet.getRange(anchor.cell).activate();
      } catch {
        // ignore invalid cell reference
      }
    }
    window.setTimeout(() => syncRemoteHighlights(), 40);
  }, [jumpAnchor, syncRemoteHighlights]);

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

  const copySelectedCells = () => {
    const sel = localSelection;
    const ws = apiRef.current?.getActiveWorkbook()?.getActiveSheet();
    if (!sel || !ws) return;
    const rows = Math.max(1, sel.endRow - sel.startRow + 1);
    const cols = Math.max(1, sel.endCol - sel.startCol + 1);
    const range = ws.getRange(sel.startRow, sel.startCol, rows, cols) as unknown as {
      getValues?: () => unknown[][];
    };
    const values = range.getValues?.() || [];
    const tsv = values
      .map((row) => row.map((v) => (v === null || v === undefined ? '' : String(v))).join('\t'))
      .join('\n');
    void navigator.clipboard?.writeText(tsv || sel.a1);
  };

  const applySelectionFormat = (kind: 'bold' | 'italic' | 'clear') => {
    const sel = localSelection;
    const ws = apiRef.current?.getActiveWorkbook()?.getActiveSheet();
    if (!canEdit || !sel || !ws) return;
    const rows = Math.max(1, sel.endRow - sel.startRow + 1);
    const cols = Math.max(1, sel.endCol - sel.startCol + 1);
    const range = ws.getRange(sel.startRow, sel.startCol, rows, cols) as unknown as {
      setFontWeight?: (w: 'bold' | 'normal') => unknown;
      setFontStyle?: (s: 'italic' | 'normal') => unknown;
      clearContent?: () => unknown;
    };
    if (kind === 'bold') range.setFontWeight?.('bold');
    if (kind === 'italic') range.setFontStyle?.('italic');
    if (kind === 'clear') range.clearContent?.();
  };

  const insertAroundSelection = (kind: 'row' | 'col') => {
    const sel = localSelection;
    const ws = apiRef.current?.getActiveWorkbook()?.getActiveSheet() as unknown as
      | {
          insertRowBefore?: (row: number) => unknown;
          insertColumnBefore?: (col: number) => unknown;
        }
      | undefined;
    if (!canEdit || !sel || !ws) return;
    if (kind === 'row') ws.insertRowBefore?.(sel.startRow);
    if (kind === 'col') ws.insertColumnBefore?.(sel.startCol);
  };

  const buildSheetMenuItems = (): ContextMenuEntry[] => {
    const sel = localSelection;
    const label = sel ? `${sel.sheetName} · ${sel.a1}` : activeSheetInfo?.name || 'Sheet';
    const items: ContextMenuEntry[] = [
      {
        label: sel ? `Comment on ${label}` : 'Comment on sheet',
        icon: <MessageSquare className="size-3.5 text-primary" />,
        onSelect: () => onOpenComments?.(),
      },
      {
        label: 'Copy cell(s)',
        icon: <Copy className="size-3.5 text-muted-foreground" />,
        disabled: !sel,
        onSelect: copySelectedCells,
      },
      {
        label: sel ? `Copy reference (${sel.a1})` : 'Copy reference',
        icon: <Copy className="size-3.5 text-muted-foreground" />,
        disabled: !sel,
        onSelect: () => {
          if (sel) void navigator.clipboard?.writeText(`${sel.sheetName}!${sel.a1}`);
        },
      },
    ];
    if (canEdit && sel) {
      items.push(
        { type: 'separator' },
        {
          label: 'Bold',
          icon: <Bold className="size-3.5 text-foreground" />,
          onSelect: () => applySelectionFormat('bold'),
        },
        {
          label: 'Italic',
          icon: <Italic className="size-3.5 text-foreground" />,
          onSelect: () => applySelectionFormat('italic'),
        },
        {
          label: 'Clear cell(s)',
          icon: <Eraser className="size-3.5 text-destructive" />,
          danger: true,
          onSelect: () => applySelectionFormat('clear'),
        },
        { type: 'separator' },
        {
          label: 'Insert row above',
          icon: <Rows3 className="size-3.5 text-muted-foreground" />,
          onSelect: () => insertAroundSelection('row'),
        },
        {
          label: 'Insert column left',
          icon: <Columns3 className="size-3.5 text-muted-foreground" />,
          onSelect: () => insertAroundSelection('col'),
        },
      );
    }
    return items;
  };

  const otherTabPeers = peers
    .map((peer) => ({ peer, loc: getPeerSheetLocation(peer) }))
    .filter(
      (entry): entry is { peer: PeerPresence; loc: { sheetId?: string; sheetName?: string; a1?: string } } =>
        Boolean(entry.loc && activeSheetInfo && !isSameSheet(entry.loc.sheetId, entry.loc.sheetName, activeSheetInfo)),
    );

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-background text-foreground">
      <div data-chrome className="afa-toolbar chrome-flow flex h-10 shrink-0 items-center justify-between gap-2 border-b border-border bg-muted px-3 text-xs">
        <div className="flex min-w-0 items-center gap-3">
          <span className="truncate text-muted-foreground max-sm:hidden">
            Univer Sheets OSS · 500+ Excel formulas · Multi-tab
          </span>
          {otherTabPeers.map(({ peer: p, loc }) => (
            <Badge
              key={p.clientId}
              className="afa-sheet-other-tab-badge shrink-0 text-[11px] text-white"
              style={{ backgroundColor: p.color }}
            >
              {p.name} on {loc.sheetName || 'other tab'}
              {loc.a1 ? ` · ${loc.a1}` : ''}
            </Badge>
          ))}
        </div>
        {canEdit && (
          <div className="flex shrink-0 items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={importing}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload data-icon="inline-start" />
              {importing ? 'Importing...' : 'Import .xlsx / .csv'}
            </Button>
            <Button type="button" variant="cta" size="sm" onClick={handleSaveCheckpoint}>
              <Save data-icon="inline-start" /> Save Version
            </Button>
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

      <div
        ref={stageWrapRef}
        onContextMenuCapture={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setContextMenu({ x: e.clientX, y: e.clientY });
        }}
        onPointerMove={(e) => {
          if (!onPresenceRef.current || !stageWrapRef.current) return;
          const rect = stageWrapRef.current.getBoundingClientRect();
          if (rect.width <= 0 || rect.height <= 0) return;
          const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
          const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
          const activeSheet = apiRef.current?.getActiveWorkbook()?.getActiveSheet();
          onPresenceRef.current({
            cursor: {
              x,
              y,
              sheetId: activeSheet?.getSheetId(),
              sheetName: activeSheet?.getSheetName(),
            },
          });
        }}
        onPointerLeave={() => onPresenceRef.current?.({ cursor: null })}
        className="relative min-h-0 flex-1"
      >
        <div ref={containerRef} className="h-full w-full" />

        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          {peerTags.map((tag) => {
            const { rect } = tag;
            return (
              <div
                key={tag.clientId}
                className="pointer-events-none absolute overflow-hidden"
                style={{
                  left: `${rect.clipLeft}px`,
                  top: `${rect.clipTop}px`,
                  width: `${rect.clipWidth}px`,
                  height: `${rect.clipHeight}px`,
                }}
              >
                <div
                  className="afa-sheet-peer-box pointer-events-none absolute"
                  style={{
                    left: `${rect.left - rect.clipLeft}px`,
                    top: `${rect.top - rect.clipTop}px`,
                    width: `${rect.width}px`,
                    height: `${rect.height}px`,
                    border: `2px solid ${tag.color}`,
                    backgroundColor: `${tag.color}20`,
                  }}
                />
                <div
                  className="afa-sheet-peer-tag pointer-events-none absolute whitespace-nowrap rounded px-1.5 py-0.5 text-[10px] font-semibold text-white shadow"
                  style={{
                    backgroundColor: tag.color,
                    left: `${Math.max(2, rect.left - rect.clipLeft)}px`,
                    top: `${Math.max(2, rect.top - rect.clipTop - 20)}px`,
                  }}
                >
                  {tag.name} · {tag.a1}
                </div>
              </div>
            );
          })}

          {localSelection?.rect && (
            <div
              className="pointer-events-none absolute z-20"
              style={{
                left: `${Math.max(localSelection.rect.clipLeft + 4, localSelection.rect.left)}px`,
                // No room above (first rows): sit under the selection instead of over the column headers.
                top: `${localSelection.rect.top - 40 >= localSelection.rect.clipTop ? localSelection.rect.top - 40 : localSelection.rect.top + localSelection.rect.height + 8}px`,
              }}
            >
              <SelectionActionBar className="afa-sheet-selection-actions">
                <Badge variant="secondary" className="font-mono text-[10px]">
                  {localSelection.a1}
                </Badge>
                <SelectionActionButton
                  icon={<MessageSquare className="size-3 text-primary" />}
                  label="Comment"
                  onClick={() => onOpenComments?.()}
                />
                <SelectionActionButton
                  icon={<Copy className="size-3 text-muted-foreground" />}
                  label="Copy"
                  onClick={copySelectedCells}
                />
                {canEdit && (
                  <>
                    <SelectionActionButton
                      icon={<Bold className="size-3" />}
                      title="Bold"
                      onClick={() => applySelectionFormat('bold')}
                    />
                    <SelectionActionButton
                      icon={<Eraser className="size-3" />}
                      title="Clear cell(s)"
                      danger
                      onClick={() => applySelectionFormat('clear')}
                    />
                  </>
                )}
              </SelectionActionBar>
            </div>
          )}

          {peers
            .filter((p) => {
              if (!p.cursor) return false;
              const cSheetId = p.cursor.sheetId ?? p.sheetSelection?.sheetId;
              const cSheetName = p.cursor.sheetName ?? p.sheetSelection?.sheetName;
              return isSameSheet(cSheetId, cSheetName, activeSheetInfo);
            })
            .map((peer) => (
              <div
                key={`cursor-${peer.clientId}`}
                className="afa-sheet-cursor absolute flex items-center gap-1 transition-all duration-75"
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

      {contextMenu && (
        <ContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          items={buildSheetMenuItems()}
          onClose={() => setContextMenu(null)}
        />
      )}
    </div>
  );
}

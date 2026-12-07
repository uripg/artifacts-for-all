import {
  type SheetCell,
  type SheetCellStyle,
  type SheetData,
  type SheetTab,
  a1ToRowCol,
  rowColToA1,
} from '@afa/shared';

interface UniverStyle {
  bl?: number;
  it?: number;
  bg?: { rgb: string };
  cl?: { rgb: string };
  ht?: number;
  n?: { pattern: string };
}

interface UniverCell {
  v?: string | number | boolean | null;
  f?: string | null;
  s?: UniverStyle | string | null;
}

interface UniverSheet {
  id: string;
  name: string;
  rowCount?: number;
  columnCount?: number;
  cellData?: Record<number, Record<number, UniverCell>>;
  columnData?: Record<number, { w?: number }>;
}

export interface UniverWorkbookSnapshot {
  id: string;
  name: string;
  sheetOrder: string[];
  sheets: Record<string, UniverSheet>;
  styles?: Record<string, UniverStyle | null>;
}

function toUniverStyle(style?: SheetCellStyle): UniverStyle | undefined {
  if (!style) return undefined;
  const out: UniverStyle = {};
  if (style.bold) out.bl = 1;
  if (style.italic) out.it = 1;
  if (style.bg) out.bg = { rgb: style.bg };
  if (style.color) out.cl = { rgb: style.color };
  if (style.numFmt) out.n = { pattern: style.numFmt };
  if (style.align === 'left') out.ht = 1;
  else if (style.align === 'center') out.ht = 2;
  else if (style.align === 'right') out.ht = 3;
  return Object.keys(out).length > 0 ? out : undefined;
}

function fromUniverStyle(
  raw: UniverStyle | string | null | undefined,
  stylesMap?: Record<string, UniverStyle | null>,
): SheetCellStyle | undefined {
  const s = typeof raw === 'string' ? stylesMap?.[raw] : raw;
  if (!s) return undefined;
  const out: SheetCellStyle = {};
  if (s.bl === 1) out.bold = true;
  if (s.it === 1) out.italic = true;
  if (s.bg?.rgb) out.bg = s.bg.rgb;
  if (s.cl?.rgb) out.color = s.cl.rgb;
  if (s.n?.pattern) out.numFmt = s.n.pattern;
  if (s.ht === 1) out.align = 'left';
  else if (s.ht === 2) out.align = 'center';
  else if (s.ht === 3) out.align = 'right';
  return Object.keys(out).length > 0 ? out : undefined;
}

function colLetterToIndex(col: string): number | null {
  const clean = col.trim().toUpperCase();
  if (!/^[A-Z]+$/.test(clean)) return null;
  let idx = 0;
  for (let i = 0; i < clean.length; i++) {
    idx = idx * 26 + (clean.charCodeAt(i) - 64);
  }
  return idx - 1;
}

export function sheetDataToUniverWorkbook(
  data: SheetData,
  title: string,
  workbookId = 'afa-workbook',
): UniverWorkbookSnapshot {
  const tabs: SheetTab[] =
    data.sheets.length > 0
      ? data.sheets
      : [{ id: 'sheet-1', name: 'Sheet 1', cells: {} }];

  const sheetOrder: string[] = [];
  const sheets: Record<string, UniverSheet> = {};

  for (const tab of tabs) {
    sheetOrder.push(tab.id);
    const cellData: Record<number, Record<number, UniverCell>> = {};
    let maxRow = 50;
    let maxCol = 20;

    for (const [a1, cell] of Object.entries(tab.cells || {})) {
      const coords = a1ToRowCol(a1);
      if (!coords) continue;
      maxRow = Math.max(maxRow, coords.row + 10);
      maxCol = Math.max(maxCol, coords.col + 5);
      if (!cellData[coords.row]) cellData[coords.row] = {};

      const uCell: UniverCell = {};
      if (cell.v !== undefined) uCell.v = cell.v;
      if (cell.f !== undefined) {
        uCell.f = cell.f.startsWith('=') ? cell.f : `=${cell.f}`;
      }
      const style = toUniverStyle(cell.s);
      if (style) uCell.s = style;
      cellData[coords.row][coords.col] = uCell;
    }

    const columnData: Record<number, { w?: number }> = {};
    if (tab.columnWidths) {
      for (const [colKey, width] of Object.entries(tab.columnWidths)) {
        const colIdx = /^\d+$/.test(colKey) ? Number(colKey) : colLetterToIndex(colKey);
        if (colIdx !== null && colIdx >= 0) {
          columnData[colIdx] = { w: width };
        }
      }
    }

    sheets[tab.id] = {
      id: tab.id,
      name: tab.name,
      rowCount: maxRow,
      columnCount: maxCol,
      cellData,
      ...(Object.keys(columnData).length > 0 ? { columnData } : {}),
    };
  }

  return {
    id: workbookId,
    name: title,
    sheetOrder,
    sheets,
    styles: {},
  };
}

export function univerWorkbookToSheetData(snapshot: UniverWorkbookSnapshot): SheetData {
  const order = snapshot.sheetOrder?.length
    ? snapshot.sheetOrder
    : Object.keys(snapshot.sheets || {});

  const sheets: SheetTab[] = [];

  for (const sheetId of order) {
    const rawSheet = snapshot.sheets?.[sheetId];
    if (!rawSheet) continue;

    const cells: Record<string, SheetCell> = {};
    const matrix = rawSheet.cellData || {};

    for (const [rKey, rowObj] of Object.entries(matrix)) {
      const row = Number(rKey);
      if (!Number.isInteger(row) || row < 0 || !rowObj) continue;
      for (const [cKey, uCell] of Object.entries(rowObj)) {
        const col = Number(cKey);
        if (!Number.isInteger(col) || col < 0 || !uCell) continue;

        const style = fromUniverStyle(uCell.s, snapshot.styles);
        const hasFormula = typeof uCell.f === 'string' && uCell.f.length > 0;
        const hasVal = uCell.v !== undefined && uCell.v !== null && uCell.v !== '';

        if (!hasFormula && !hasVal && !style) continue;

        const cell: SheetCell = {};
        if (hasVal) cell.v = uCell.v as string | number | boolean;
        if (hasFormula) cell.f = uCell.f!;
        if (style) cell.s = style;
        cells[rowColToA1(row, col)] = cell;
      }
    }

    const columnWidths: Record<string, number> = {};
    if (rawSheet.columnData) {
      for (const [cKey, colInfo] of Object.entries(rawSheet.columnData)) {
        const col = Number(cKey);
        if (Number.isInteger(col) && col >= 0 && typeof colInfo?.w === 'number') {
          const a1Col = rowColToA1(0, col).replace(/1$/, '');
          columnWidths[a1Col] = colInfo.w;
        }
      }
    }

    sheets.push({
      id: rawSheet.id || sheetId,
      name: rawSheet.name || 'Sheet',
      cells,
      ...(Object.keys(columnWidths).length > 0 ? { columnWidths } : {}),
    });
  }

  return { sheets };
}

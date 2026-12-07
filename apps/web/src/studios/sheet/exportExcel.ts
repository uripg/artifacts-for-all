import ExcelJS from 'exceljs';
import { type SheetData, type SheetTab, a1ToRowCol, rowColToA1 } from '@afa/shared';

function normalizeHexArgb(hex?: string): string | undefined {
  if (!hex) return undefined;
  const clean = hex.replace('#', '').trim();
  if (clean.length === 6) return `FF${clean.toUpperCase()}`;
  if (clean.length === 8) return clean.toUpperCase();
  return undefined;
}

export async function exportSheetToXlsxBlob(data: SheetData): Promise<Blob> {
  const wb = new ExcelJS.Workbook();
  const tabs = data.sheets.length > 0 ? data.sheets : [{ id: 's1', name: 'Sheet 1', cells: {} }];

  for (const tab of tabs) {
    const ws = wb.addWorksheet(tab.name.slice(0, 31) || 'Sheet');
    if (tab.columnWidths) {
      for (const [colLetter, px] of Object.entries(tab.columnWidths)) {
        const coords = a1ToRowCol(`${colLetter}1`);
        if (coords) {
          ws.getColumn(coords.col + 1).width = Math.max(8, Math.round(px / 7));
        }
      }
    }

    for (const [a1, cellData] of Object.entries(tab.cells || {})) {
      const cell = ws.getCell(a1);
      if (cellData.f) {
        const formula = cellData.f.startsWith('=') ? cellData.f.slice(1) : cellData.f;
        cell.value = {
          formula,
          result: cellData.v as string | number | undefined,
        };
      } else if (cellData.v !== undefined) {
        cell.value = cellData.v;
      }

      if (cellData.s) {
        const fgArgb = normalizeHexArgb(cellData.s.color);
        if (cellData.s.bold || cellData.s.italic || fgArgb) {
          cell.font = {
            bold: cellData.s.bold,
            italic: cellData.s.italic,
            ...(fgArgb ? { color: { argb: fgArgb } } : {}),
          };
        }
        const bgArgb = normalizeHexArgb(cellData.s.bg);
        if (bgArgb) {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: bgArgb },
          };
        }
        if (cellData.s.numFmt) {
          cell.numFmt = cellData.s.numFmt;
        }
        if (cellData.s.align) {
          cell.alignment = { horizontal: cellData.s.align };
        }
      }
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}

function escapeCsvField(val: unknown): string {
  const s = val === undefined || val === null ? '' : String(val);
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportSheetToCsvString(data: SheetData, sheetIndex = 0): string {
  const tab = data.sheets[sheetIndex] || data.sheets[0];
  if (!tab) return '';

  let maxRow = 0;
  let maxCol = 0;
  const grid = new Map<string, string>();

  for (const [a1, cell] of Object.entries(tab.cells || {})) {
    const coords = a1ToRowCol(a1);
    if (!coords) continue;
    maxRow = Math.max(maxRow, coords.row);
    maxCol = Math.max(maxCol, coords.col);
    const val = cell.v !== undefined ? cell.v : cell.f || '';
    grid.set(`${coords.row}:${coords.col}`, escapeCsvField(val));
  }

  const lines: string[] = [];
  for (let r = 0; r <= maxRow; r++) {
    const rowCols: string[] = [];
    for (let c = 0; c <= maxCol; c++) {
      rowCols.push(grid.get(`${r}:${c}`) || '');
    }
    lines.push(rowCols.join(','));
  }
  return lines.join('\n');
}

function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

export async function importSpreadsheetFile(file: File): Promise<SheetData> {
  if (file.name.toLowerCase().endsWith('.csv')) {
    const text = await file.text();
    const rows = parseCsvRows(text);
    const cells: SheetTab['cells'] = {};
    rows.forEach((cols, r) => {
      cols.forEach((raw, c) => {
        if (raw === '') return;
        const num = Number(raw);
        cells[rowColToA1(r, c)] = {
          v: raw.trim() !== '' && !Number.isNaN(num) ? num : raw,
        };
      });
    });
    return {
      sheets: [{ id: 'sheet-1', name: file.name.replace(/\.csv$/i, '') || 'Sheet 1', cells }],
    };
  }

  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(await file.arrayBuffer());
  const sheets: SheetTab[] = [];
  wb.eachSheet((ws, sheetId) => {
    const cells: SheetTab['cells'] = {};
    ws.eachRow((row, rowNumber) => {
      row.eachCell((cell, colNumber) => {
        const a1 = rowColToA1(rowNumber - 1, colNumber - 1);
        const val = cell.value;
        if (val && typeof val === 'object' && 'formula' in val) {
          const fVal = val as { formula?: string; result?: unknown };
          cells[a1] = {
            f: fVal.formula ? `=${fVal.formula}` : undefined,
            v:
              typeof fVal.result === 'string' ||
              typeof fVal.result === 'number' ||
              typeof fVal.result === 'boolean'
                ? fVal.result
                : undefined,
          };
        } else if (
          typeof val === 'string' ||
          typeof val === 'number' ||
          typeof val === 'boolean'
        ) {
          cells[a1] = { v: val };
        }
      });
    });
    sheets.push({
      id: `sheet-${sheetId}`,
      name: ws.name,
      cells,
    });
  });

  return { sheets: sheets.length > 0 ? sheets : [{ id: 'sheet-1', name: 'Sheet 1', cells: {} }] };
}

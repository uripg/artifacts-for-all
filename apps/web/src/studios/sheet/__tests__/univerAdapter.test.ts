import { describe, expect, it } from 'vitest';
import type { SheetData } from '@afa/shared';
import { sheetDataToUniverWorkbook, univerWorkbookToSheetData } from '../univerAdapter.js';

describe('univerAdapter', () => {
  it('round-trips multi-tab workbooks, formulas, styles, and column widths', () => {
    const input: SheetData = {
      sheets: [
        {
          id: 'rev',
          name: 'Revenue',
          cells: {
            A1: { v: 'Plan', s: { bold: true, bg: '#1e1b4b', color: '#ffffff' } },
            B1: { v: 'MRR', s: { bold: true, align: 'right' } },
            A2: { v: 'Pro' },
            B2: { v: 49, s: { numFmt: '$#,##0' } },
            B3: { f: 'SUM(B2:B2)', v: 49 },
          },
          columnWidths: { A: 200 },
        },
        {
          id: 'summary',
          name: 'Summary',
          cells: {
            A1: { v: 'Total MRR' },
            B1: { f: '=Revenue!B3' },
          },
        },
      ],
    };

    const workbook = sheetDataToUniverWorkbook(input, 'Model');
    expect(workbook.sheetOrder).toEqual(['rev', 'summary']);
    expect(workbook.sheets.rev.cellData?.[2]?.[1]?.f).toBe('=SUM(B2:B2)');
    expect(workbook.sheets.rev.columnData?.[0]?.w).toBe(200);

    const roundTripped = univerWorkbookToSheetData(workbook);
    expect(roundTripped.sheets).toHaveLength(2);
    expect(roundTripped.sheets[0].cells.A1.s?.bold).toBe(true);
    expect(roundTripped.sheets[0].cells.A1.s?.bg).toBe('#1e1b4b');
    expect(roundTripped.sheets[0].cells.B3.f).toBe('=SUM(B2:B2)');
    expect(roundTripped.sheets[0].columnWidths?.A).toBe(200);
    expect(roundTripped.sheets[1].cells.B1.f).toBe('=Revenue!B3');
  });
});

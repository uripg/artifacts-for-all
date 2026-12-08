import { describe, expect, it } from 'vitest';
import { type AgentViewInput, toAgentMarkdown } from '../index.js';

const ID = '3f2b8a52-1c4e-4d7a-9b1f-0a2c3d4e5f60';

const docMd = '# Launch plan\n\nWe ship on **Friday**.\n\n- Write the post\n- Record the demo\n\n| Owner | Task |\n|---|---|\n| Ana | Post |';
const tiptap = {
  type: 'doc',
  content: [
    { type: 'heading', attrs: { level: 1, textAlign: null }, content: [{ type: 'text', text: 'Launch plan' }] },
    { type: 'paragraph', attrs: { textAlign: null }, content: [{ type: 'text', text: 'We ship on ' }, { type: 'text', marks: [{ type: 'bold' }], text: 'Friday' }, { type: 'text', text: '.' }] },
    { type: 'bulletList', content: ['Write the post', 'Record the demo'].map((t) => ({ type: 'listItem', content: [{ type: 'paragraph', attrs: { textAlign: null }, content: [{ type: 'text', text: t }] }] })) },
    { type: 'table', content: [['Owner', 'Task'], ['Ana', 'Post']].map((r) => ({ type: 'tableRow', content: r.map((t) => ({ type: 'tableCell', attrs: { colspan: 1, rowspan: 1, colwidth: null }, content: [{ type: 'paragraph', content: [{ type: 'text', text: t }] }] })) })) },
  ],
};

const fixtures: Record<string, AgentViewInput> = {
  doc: { id: ID, type: 'doc', title: 'Launch plan', version: 3, data: { markdown: docMd, json: tiptap } },
  sheet: {
    id: ID,
    type: 'sheet',
    title: 'Budget',
    version: 7,
    data: {
      sheets: [
        {
          id: 'tab1',
          name: 'Q1',
          columnWidths: { A: 140, B: 90, C: 90 },
          cells: {
            A1: { v: 'Item', s: { bold: true, bg: '#1f2937', color: '#ffffff', align: 'center' } },
            B1: { v: 'Cost', s: { bold: true, bg: '#1f2937', color: '#ffffff', align: 'center' } },
            C1: { v: 'Qty', s: { bold: true, bg: '#1f2937', color: '#ffffff', align: 'center' } },
            A2: { v: 'Hosting', s: { align: 'left' } },
            B2: { v: 120, s: { numFmt: '$#,##0.00', align: 'right' } },
            C2: { v: 2, s: { align: 'right' } },
            A3: { v: 'Design | brand', s: { align: 'left' } },
            B3: { v: 900, s: { numFmt: '$#,##0.00', align: 'right' } },
            C3: { v: 1, s: { align: 'right' } },
            A4: { v: 'Total', s: { bold: true } },
            B4: { v: 1020, f: '=SUM(B2:B3)', s: { bold: true, numFmt: '$#,##0.00', align: 'right' } },
          },
        },
      ],
    },
  },
  slides: {
    id: ID,
    type: 'slides',
    title: 'Pitch',
    version: 2,
    data: {
      theme: 'dark',
      slides: [
        {
          id: 's1',
          title: 'Why now',
          layout: 'title',
          background: '#0b0b0b',
          notes: 'Pause after the number.',
          elements: [
            { id: 'e1', kind: 'text', x: 8, y: 12, w: 84, h: 14, text: 'Agents write most new code', fontSize: 44, bold: true, color: '#fafafa', align: 'left' },
            { id: 'e2', kind: 'bullets', x: 8, y: 32, w: 84, h: 40, items: ['Reviews pile up', 'Links beat screenshots'], fontSize: 24, color: '#d4d4d4' },
            { id: 'e3', kind: 'shape', x: 70, y: 70, w: 20, h: 10, shape: 'pill', fill: '#e5ff00', stroke: '#000000' },
          ],
        },
        { id: 's2', title: 'Demo', elements: [], html: '<h1 style="font-size:64px;color:#fff">Live demo</h1>' },
      ],
    },
  },
  board: {
    id: ID,
    type: 'board',
    title: 'Sprint',
    version: 5,
    data: {
      defaultView: 'kanban',
      columns: [
        { id: 'todo', title: 'To do', color: '#64748b' },
        { id: 'doing', title: 'Doing', color: '#eab308', limit: 3 },
        { id: 'done', title: 'Done', color: '#22c55e' },
      ],
      cards: [
        { id: 'c1', columnId: 'todo', title: 'Write launch post', priority: 'medium', labels: [], checklist: [], order: 0 },
        { id: 'c2', columnId: 'doing', title: 'Fix sign-in', priority: 'urgent', assignee: 'ana', labels: ['auth'], checklist: [{ id: 'k1', text: 'repro', done: true }, { id: 'k2', text: 'patch', done: false }], description: 'Safari only.', order: 0, dueDate: '2026-12-12' },
        { id: 'c3', columnId: 'done', title: 'Pricing page', priority: 'medium', labels: [], checklist: [], order: 0 },
      ],
    },
  },
};

describe('agent view: doc, sheet, slides, board', () => {
  for (const [type, input] of Object.entries(fixtures)) {
    it(`${type}: header, no layout, and at least 40% smaller than JSON`, () => {
      const md = toAgentMarkdown(input);
      expect(md).toContain(`pokki: ${ID}`);
      expect(md).toContain(`type: ${type}`);
      expect(md).toContain(`version: ${input.version}`);
      expect(md).toMatch(/^summary: /m);
      expect(md).toMatch(/^edit: pokki /m);
      expect(md).not.toMatch(/#(?:1f2937|0b0b0b|e5ff00|64748b|fafafa)|fontSize|columnWidths|"x":|kanban/);
      const json = JSON.stringify({ id: input.id, type: input.type, title: input.title, version: input.version, data: input.data });
      expect(new TextEncoder().encode(md).length).toBeLessThanOrEqual(0.6 * new TextEncoder().encode(json).length);
    });
  }

  it('doc is the Markdown itself', () => {
    expect(toAgentMarkdown(fixtures.doc)).toContain(docMd);
  });

  it('sheet: used range as a table with A1 refs and formulas next to values', () => {
    const md = toAgentMarkdown(fixtures.sheet);
    expect(md).toContain('## Sheet: Q1 {#sheet-tab1}');
    expect(md).toContain('range: A1:C4');
    expect(md).toContain('|  | A | B | C |');
    expect(md).toContain('| 4 | Total | 1020 `=SUM(B2:B3)` |  |');
    expect(md).toContain('Design \\| brand');
  });

  it('slides: one section per slide with addresses, notes, and HTML fenced', () => {
    const md = toAgentMarkdown(fixtures.slides);
    expect(md).toContain('## Slide 1: Why now {#slide-s1}');
    expect(md).toContain('Agents write most new code {#el-e1}');
    expect(md).toContain('{#el-e2}\n- Reviews pile up');
    expect(md).toContain('Notes: Pause after the number.');
    expect(md).toContain('## Slide 2: Demo {#slide-s2}');
    expect(md).toContain('```html\n<h1');
  });

  it('board: columns as headings, cards with ids, defaults left out', () => {
    const md = toAgentMarkdown(fixtures.board);
    for (const a of ['{#column-todo}', '{#column-doing}', '{#column-done}', '{#card-c1}', '{#card-c2}', '{#card-c3}']) {
      expect(md).toContain(a);
    }
    expect(md).toContain('## Doing {#column-doing} (limit 3)');
    expect(md).toContain('- Fix sign-in {#card-c2} · urgent · @ana · #auth · due 2026-12-12');
    expect(md).toContain('  - [x] repro');
    expect(md).not.toContain('medium');
  });
});

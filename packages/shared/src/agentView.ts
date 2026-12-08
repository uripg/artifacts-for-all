import {
  type ArtifactType,
  type BoardData,
  type DocData,
  type SheetData,
  type SlideElement,
  type SlidesData,
  parseArtifactData,
} from './types.js';
import { a1ToRowCol, rowColToA1 } from './utils.js';

// Compact Markdown view of a pokki for agents: a short header, then content with stable
// {#kind-id} addresses. Never layout (coordinates, sizes, colours) or schema defaults.

export interface AgentViewInput {
  id: string;
  type: ArtifactType;
  title: string;
  version: number;
  data: unknown;
}

const EDIT_HINTS: Partial<Record<ArtifactType, string>> = {
  doc: 'pokki patch <id> --find "old" --replace "new"',
  sheet: 'pokki sheet set <id> --sheet <name> --cells \'{"B2":42}\'',
  slides: 'pokki slides add <id> --file slide.json',
  board: 'pokki board move <id> <cardId> <columnId>',
};

// Table cells: one line, pipes escaped.
export function mdCell(value: unknown): string {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function mdTable(header: string[], rows: string[][]): string {
  return [
    `| ${header.map(mdCell).join(' | ')} |`,
    `|${header.map(() => '---').join('|')}|`,
    ...rows.map((r) => `| ${r.map(mdCell).join(' | ')} |`),
  ].join('\n');
}

export function fence(body: string, lang = ''): string {
  // A fence longer than any backtick run inside, so content can never close it early.
  const longest = Math.max(2, ...(body.match(/`+/g) ?? []).map((m) => m.length));
  const f = '`'.repeat(longest + 1);
  return `${f}${lang}\n${body.replace(/\n$/, '')}\n${f}`;
}

function renderDoc(data: DocData): string {
  return data.markdown.trim();
}

function renderSheet(data: SheetData): string {
  return data.sheets
    .map((tab) => {
      const head = `## Sheet: ${tab.name} {#sheet-${tab.id}}`;
      const cells = Object.entries(tab.cells)
        .map(([key, cell]) => ({ pos: a1ToRowCol(key), cell }))
        .filter((c): c is typeof c & { pos: { row: number; col: number } } =>
          Boolean(c.pos && (c.cell.v !== undefined || c.cell.f)),
        );
      if (!cells.length) return `${head}\n(empty)`;
      const rows = cells.map((c) => c.pos.row);
      const cols = cells.map((c) => c.pos.col);
      const [r0, r1, c0, c1] = [Math.min(...rows), Math.max(...rows), Math.min(...cols), Math.max(...cols)];
      const grid = new Map(cells.map((c) => [`${c.pos.row}:${c.pos.col}`, c.cell]));
      const header = ['', ...Array.from({ length: c1 - c0 + 1 }, (_, i) => rowColToA1(0, c0 + i).replace(/\d+$/, ''))];
      const body: string[][] = [];
      for (let r = r0; r <= r1; r++) {
        const line = [String(r + 1)];
        for (let c = c0; c <= c1; c++) {
          const cell = grid.get(`${r}:${c}`);
          const v = cell?.v === undefined ? '' : String(cell.v);
          line.push(cell?.f ? `${v} \`=${cell.f.replace(/^=/, '')}\``.trim() : v);
        }
        body.push(line);
      }
      return `${head}\nrange: ${rowColToA1(r0, c0)}:${rowColToA1(r1, c1)}\n\n${mdTable(header, body)}`;
    })
    .join('\n\n');
}

function renderSlideElement(el: SlideElement): string {
  const addr = `{#el-${el.id}}`;
  switch (el.kind) {
    case 'text':
      return `${el.text} ${addr}`;
    case 'bullets':
      return `${addr}\n${el.items.map((i) => `- ${i}`).join('\n')}`;
    case 'image':
      return `![${el.alt ?? ''}](pokki-asset://${el.assetId}) ${addr}`;
    case 'video':
      return `video: pokki-asset://${el.assetId} ${addr}`;
    case 'code':
      return `${addr}\n${fence(el.code, el.language)}`;
    case 'table':
      return `${addr}\n${mdTable(el.headers, el.rows)}`;
    case 'shape':
      return el.text ? `${el.text} ${addr}` : '';
  }
}

function renderSlides(data: SlidesData): string {
  return data.slides
    .map((s, i) => {
      const parts = [`## Slide ${i + 1}${s.title ? `: ${s.title}` : ''} {#slide-${s.id}}`];
      if (s.subtitle) parts.push(s.subtitle);
      for (const el of s.elements) {
        const out = renderSlideElement(el);
        if (out) parts.push(out);
      }
      if (s.html) parts.push(fence(s.html, 'html'));
      if (s.notes) parts.push(`Notes: ${s.notes}`);
      return parts.join('\n\n');
    })
    .join('\n\n');
}

function renderBoard(data: BoardData): string {
  const cardsIn = (columnId: string) =>
    data.cards.filter((c) => c.columnId === columnId).sort((a, b) => a.order - b.order);
  return data.columns
    .map((col) => {
      const cards = cardsIn(col.id);
      const head = `## ${col.title} {#column-${col.id}}${col.limit ? ` (limit ${col.limit})` : ''}`;
      const lines = cards.map((c) => {
        const meta = [
          c.priority !== 'medium' ? c.priority : '',
          c.assignee ? `@${c.assignee}` : '',
          ...c.labels.map((l) => `#${l}`),
          c.startDate ? `start ${c.startDate}` : '',
          c.dueDate ? `due ${c.dueDate}` : '',
          c.linkedArtifactUrl ?? '',
        ].filter(Boolean);
        const out = [`- ${c.title} {#card-${c.id}}${meta.length ? ` · ${meta.join(' · ')}` : ''}`];
        if (c.description) out.push(...c.description.split('\n').map((l) => `  ${l}`));
        for (const item of c.checklist) out.push(`  - [${item.done ? 'x' : ' '}] ${item.text}`);
        return out.join('\n');
      });
      return [head, ...(lines.length ? lines : ['(no cards)'])].join('\n');
    })
    .join('\n\n');
}

type Renderer = (data: never) => string;
const RENDERERS: Partial<Record<ArtifactType, Renderer>> = {
  doc: renderDoc,
  sheet: renderSheet,
  slides: renderSlides,
  board: renderBoard,
};

export function agentViewHeader(input: AgentViewInput, extra: string[] = []): string {
  return [
    '---',
    `pokki: ${input.id}`,
    `type: ${input.type}`,
    `version: ${input.version}`,
    'summary: -',
    ...extra,
    `edit: ${EDIT_HINTS[input.type] ?? 'pokki push <id> --file data.json'}`,
    '---',
    `# ${input.title}`,
  ].join('\n');
}

export function toAgentMarkdown(input: AgentViewInput): string {
  const data = parseArtifactData(input.type, input.data);
  const render = RENDERERS[input.type];
  const body = render ? render(data as never) : fence(JSON.stringify(data), 'json');
  return `${agentViewHeader(input)}\n\n${body}\n`;
}

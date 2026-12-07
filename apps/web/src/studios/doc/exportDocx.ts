import type { JSONContent } from '@tiptap/react';
import {
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

function inlineRuns(nodes?: JSONContent[]): TextRun[] {
  if (!nodes || nodes.length === 0) return [new TextRun('')];
  const runs: TextRun[] = [];

  for (const node of nodes) {
    if (node.type === 'hardBreak') {
      runs.push(new TextRun({ break: 1 }));
      continue;
    }
    if (node.type !== 'text') continue;
    const marks = node.marks || [];
    const bold = marks.some((m) => m.type === 'bold');
    const italics = marks.some((m) => m.type === 'italic');
    const strike = marks.some((m) => m.type === 'strike');
    const code = marks.some((m) => m.type === 'code');

    runs.push(
      new TextRun({
        text: node.text || '',
        bold,
        italics,
        strike,
        font: code ? 'Courier New' : undefined,
      }),
    );
  }

  return runs.length > 0 ? runs : [new TextRun('')];
}

function headingLevelFor(level?: number) {
  switch (level) {
    case 1:
      return HeadingLevel.HEADING_1;
    case 2:
      return HeadingLevel.HEADING_2;
    case 3:
      return HeadingLevel.HEADING_3;
    default:
      return HeadingLevel.HEADING_4;
  }
}

function convertBlocks(
  nodes: JSONContent[] | undefined,
  out: Array<Paragraph | Table>,
  listDepth = 0,
): void {
  if (!nodes) return;

  for (const node of nodes) {
    switch (node.type) {
      case 'heading':
        out.push(
          new Paragraph({
            heading: headingLevelFor(Number(node.attrs?.level || 1)),
            spacing: { before: 220, after: 100 },
            children: inlineRuns(node.content),
          }),
        );
        break;

      case 'paragraph':
        out.push(
          new Paragraph({
            spacing: { after: 120 },
            children: inlineRuns(node.content),
          }),
        );
        break;

      case 'blockquote':
        for (const child of node.content || []) {
          out.push(
            new Paragraph({
              indent: { left: 480 },
              border: {
                left: { style: BorderStyle.SINGLE, size: 12, color: '6366f1' },
              },
              spacing: { after: 120 },
              children: inlineRuns(child.content),
            }),
          );
        }
        break;

      case 'codeBlock': {
        const text = (node.content || []).map((c) => c.text || '').join('');
        for (const line of text.split('\n')) {
          out.push(
            new Paragraph({
              shading: { type: ShadingType.CLEAR, fill: 'F4F4F5' },
              spacing: { after: 40 },
              children: [new TextRun({ text: line || ' ', font: 'Courier New', size: 20 })],
            }),
          );
        }
        break;
      }

      case 'bulletList':
        for (const item of node.content || []) {
          for (const child of item.content || []) {
            if (child.type === 'paragraph') {
              out.push(
                new Paragraph({
                  bullet: { level: listDepth },
                  spacing: { after: 60 },
                  children: inlineRuns(child.content),
                }),
              );
            } else {
              convertBlocks([child], out, listDepth + 1);
            }
          }
        }
        break;

      case 'orderedList':
        (node.content || []).forEach((item, idx) => {
          for (const child of item.content || []) {
            if (child.type === 'paragraph') {
              out.push(
                new Paragraph({
                  indent: { left: 360 * (listDepth + 1) },
                  spacing: { after: 60 },
                  children: [new TextRun({ text: `${idx + 1}. `, bold: true }), ...inlineRuns(child.content)],
                }),
              );
            } else {
              convertBlocks([child], out, listDepth + 1);
            }
          }
        });
        break;

      case 'taskList':
        for (const item of node.content || []) {
          const checked = Boolean(item.attrs?.checked);
          for (const child of item.content || []) {
            if (child.type === 'paragraph') {
              out.push(
                new Paragraph({
                  indent: { left: 360 * (listDepth + 1) },
                  spacing: { after: 60 },
                  children: [
                    new TextRun({ text: checked ? '☑ ' : '☐ ' }),
                    ...inlineRuns(child.content),
                  ],
                }),
              );
            }
          }
        }
        break;

      case 'table': {
        const rows = (node.content || []).map((rowNode) => {
          const cells = (rowNode.content || []).map((cellNode) => {
            const isHeader = cellNode.type === 'tableHeader';
            const cellParagraphs: Paragraph[] = [];
            for (const c of cellNode.content || []) {
              cellParagraphs.push(
                new Paragraph({
                  children: inlineRuns(c.content).map((r) => r),
                }),
              );
            }
            return new TableCell({
              shading: isHeader ? { type: ShadingType.CLEAR, fill: 'EEF2FF' } : undefined,
              children: cellParagraphs.length > 0 ? cellParagraphs : [new Paragraph('')],
            });
          });
          return new TableRow({ children: cells });
        });
        if (rows.length > 0) {
          out.push(
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows,
            }),
          );
          out.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
        }
        break;
      }

      case 'horizontalRule':
        out.push(
          new Paragraph({
            border: {
              bottom: { style: BorderStyle.SINGLE, size: 6, color: 'D4D4D8' },
            },
            spacing: { before: 120, after: 120 },
            children: [],
          }),
        );
        break;

      case 'image': {
        const alt = String(node.attrs?.alt || node.attrs?.src || 'Image');
        out.push(
          new Paragraph({
            spacing: { after: 120 },
            children: [new TextRun({ text: `[Image: ${alt}]`, italics: true, color: '71717A' })],
          }),
        );
        break;
      }

      default:
        if (node.content) convertBlocks(node.content, out, listDepth);
        break;
    }
  }
}

export async function exportDocToDocxBlob(
  title: string,
  json: JSONContent | undefined,
  markdownFallback: string,
): Promise<Blob> {
  const blocks: Array<Paragraph | Table> = [
    new Paragraph({
      heading: HeadingLevel.TITLE,
      spacing: { after: 240 },
      children: [new TextRun(title)],
    }),
  ];

  if (json?.content && json.content.length > 0) {
    convertBlocks(json.content, blocks);
  } else {
    for (const line of (markdownFallback || '').split('\n')) {
      blocks.push(new Paragraph({ children: [new TextRun(line)] }));
    }
  }

  const doc = new Document({
    sections: [{ children: blocks }],
  });

  return Packer.toBlob(doc);
}

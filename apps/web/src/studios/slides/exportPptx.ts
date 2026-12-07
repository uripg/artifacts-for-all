import PptxGenJS from 'pptxgenjs';
import type { SlidesData } from '@afa/shared';

const W = 13.333;
const H = 7.5;

function themeColors(theme?: string) {
  switch (theme) {
    case 'light':
      return { bg: 'F8FAFC', text: '0F172A', muted: '64748B', accent: '4F46E5', card: 'E2E8F0' };
    case 'indigo':
      return { bg: '1E1B4B', text: 'F8FAFC', muted: 'A5B4FC', accent: '818CF8', card: '312E81' };
    case 'emerald':
      return { bg: '022C22', text: 'ECFDF5', muted: '6EE7B7', accent: '10B981', card: '064E3B' };
    case 'warm':
      return { bg: '1C1917', text: 'FAFAF9', muted: 'D6D3D1', accent: 'F59E0B', card: '292524' };
    default:
      return { bg: '09090B', text: 'F4F4F5', muted: 'A1A1AA', accent: '6366F1', card: '18181B' };
  }
}

async function fetchAssetAsDataUri(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(typeof reader.result === 'string' ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

export async function exportSlidesToPptxBlob(
  artifactId: string,
  title: string,
  data: SlidesData,
): Promise<Blob> {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.title = title;

  const t = themeColors(data.theme);

  for (const s of data.slides) {
    const slide = pptx.addSlide();
    const bgHex = s.background?.startsWith('#') ? s.background.slice(1) : t.bg;
    slide.background = { color: bgHex };

    if (s.title) {
      slide.addText(s.title, {
        x: 0.7,
        y: s.layout === 'title' ? 2.2 : 0.45,
        w: W - 1.4,
        h: 0.9,
        fontSize: s.layout === 'title' ? 38 : 26,
        bold: true,
        color: t.text,
        align: s.layout === 'title' ? 'center' : 'left',
      });
    }

    if (s.subtitle) {
      slide.addText(s.subtitle, {
        x: 0.7,
        y: s.layout === 'title' ? 3.3 : 1.2,
        w: W - 1.4,
        h: 0.6,
        fontSize: s.layout === 'title' ? 18 : 14,
        color: t.muted,
        align: s.layout === 'title' ? 'center' : 'left',
      });
    }

    for (const el of s.elements || []) {
      const x = (el.x / 100) * W;
      const y = (el.y / 100) * H;
      const w = (el.w / 100) * W;
      const h = (el.h / 100) * H;

      switch (el.kind) {
        case 'text':
          slide.addText(el.text, {
            x,
            y,
            w,
            h,
            fontSize: el.fontSize || 18,
            bold: el.bold,
            color: (el.color || t.text).replace('#', ''),
            align: el.align || 'left',
            valign: 'top',
          });
          break;

        case 'bullets':
          slide.addText(
            el.items.map((item) => ({ text: item, options: { bullet: true, breakLine: true } })),
            {
              x,
              y,
              w,
              h,
              fontSize: el.fontSize || 17,
              color: (el.color || t.text).replace('#', ''),
              valign: 'top',
            },
          );
          break;

        case 'code':
          slide.addShape(pptx.ShapeType.roundRect, {
            x,
            y,
            w,
            h,
            fill: { color: '111827' },
            line: { color: '374151', width: 1 },
          });
          slide.addText(el.code, {
            x: x + 0.15,
            y: y + 0.15,
            w: w - 0.3,
            h: h - 0.3,
            fontFace: 'Courier New',
            fontSize: 11,
            color: 'E5E7EB',
            valign: 'top',
          });
          break;

        case 'table': {
          const rows = [
            el.headers.map((hdr) => ({
              text: hdr,
              options: { bold: true, fill: { color: t.accent }, color: 'FFFFFF' },
            })),
            ...el.rows.map((row) =>
              row.map((cell) => ({
                text: cell,
                options: { color: t.text, fill: { color: t.card } },
              })),
            ),
          ];
          slide.addTable(rows, {
            x,
            y,
            w,
            border: { type: 'solid', pt: 0.5, color: '3F3F46' },
            fontSize: 12,
          });
          break;
        }

        case 'shape':
          slide.addShape(
            el.shape === 'rect' ? pptx.ShapeType.rect : pptx.ShapeType.roundRect,
            {
              x,
              y,
              w,
              h,
              fill: { color: (el.fill || t.card).replace('#', '') },
              line: { color: (el.stroke || t.accent).replace('#', ''), width: 1.5 },
            },
          );
          if (el.text) {
            slide.addText(el.text, {
              x,
              y,
              w,
              h,
              color: t.text,
              align: 'center',
              valign: 'middle',
              fontSize: 15,
            });
          }
          break;

        case 'image': {
          const dataUri = await fetchAssetAsDataUri(`/p/${artifactId}/assets/${el.assetId}`);
          if (dataUri && !dataUri.startsWith('data:image/svg')) {
            slide.addImage({ data: dataUri, x, y, w, h });
          } else {
            slide.addText(`[Asset: ${el.alt || el.assetId}]`, {
              x,
              y,
              w,
              h,
              color: t.muted,
              align: 'center',
              valign: 'middle',
              fontSize: 13,
            });
          }
          break;
        }

        case 'video':
          slide.addText(`[Video Asset: ${el.assetId}]`, {
            x,
            y,
            w,
            h,
            color: t.muted,
            align: 'center',
            valign: 'middle',
            fontSize: 13,
          });
          break;
      }
    }

    if (s.notes) {
      slide.addNotes(s.notes);
    }
  }

  const out = (await pptx.write({ outputType: 'blob' })) as Blob;
  return out;
}

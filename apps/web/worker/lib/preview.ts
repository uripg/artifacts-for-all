import type { ArtifactType } from '@afa/shared';

// Dashboard thumbnails: a pokki's saved data drawn as a small SVG (16:10), one drawing per kind.
// Pure and dependency-free so it runs in the worker; the result is cached per version (routes/api.ts).
// shortcut: an app's or html node's real page is not rendered (needs a browser); a wireframe of its text stands in.

/** Bump when a drawing changes, so cached thumbnails are drawn again. */
export const PREVIEW_REV = '3';

const W = 640;
const H = 400;
const SANS = 'Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const STAGE = '#ececea';
const INK = '#18181b';
const MUTED = '#71717a';
const LINE = '#d4d4d8';

type Any = Record<string, any>; // stored data may be partial or old: every read below is defensive

// Everything user-written goes through esc(); colors through color().
// eslint-disable-next-line no-control-regex
const CTRL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g;
const esc = (s: unknown) =>
  String(s ?? '')
    .replace(CTRL, '')
    .replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const color = (c: unknown, fallback: string) =>
  typeof c === 'string' && /^(#[0-9a-f]{3,8}|(rgb|hsl)a?\([\d\s.,%/-]+\)|[a-z]{3,20})$/i.test(c.trim()) ? c.trim() : fallback;
const num = (n: unknown, fallback = 0) => (typeof n === 'number' && Number.isFinite(n) ? n : fallback);
const arr = <T = Any>(a: unknown): T[] => (Array.isArray(a) ? (a as T[]) : []);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const plain = (s: string) =>
  s
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~>]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Clips a one-line string to roughly px wide at the given font size. */
const fit = (s: string, px: number, size: number, mono = false) => {
  const t = s.replace(/\s+/g, ' ').trim();
  const n = Math.max(1, Math.floor(px / (size * (mono ? 0.6 : 0.54))));
  return t.length > n ? t.slice(0, n - 1) + '…' : t;
};

interface TextOpts {
  w?: number;
  bold?: boolean;
  anchor?: 'start' | 'middle' | 'end';
  mono?: boolean;
  opacity?: number;
}
const text = (x: number, y: number, s: string, size: number, fill: string, o: TextOpts = {}) => {
  const body = fit(s, o.w ?? 400, size, o.mono);
  if (!body) return '';
  return '<text x="' + r(x) + '" y="' + r(y) + '" font-size="' + r(size) + '" fill="' + fill + '"' +
    (o.bold ? ' font-weight="600"' : '') +
    (o.anchor ? ' text-anchor="' + o.anchor + '"' : '') +
    (o.mono ? ' font-family="' + MONO + '"' : '') +
    (o.opacity ? ' opacity="' + o.opacity + '"' : '') +
    '>' + esc(body) + '</text>';
};
const r = (n: number) => Math.round(n * 10) / 10;
const box = (x: number, y: number, w: number, h: number, fill: string, o: { rx?: number; stroke?: string; opacity?: number } = {}) =>
  '<rect x="' + r(x) + '" y="' + r(y) + '" width="' + r(Math.max(0, w)) + '" height="' + r(Math.max(0, h)) + '" rx="' + (o.rx ?? 0) + '" fill="' + fill + '"' +
  (o.stroke ? ' stroke="' + o.stroke + '"' : '') + (o.opacity !== undefined ? ' opacity="' + o.opacity + '"' : '') + '/>';
const hline = (x1: number, x2: number, y: number, stroke = LINE) =>
  '<path d="M' + r(x1) + ' ' + r(y) + 'H' + r(x2) + '" stroke="' + stroke + '" stroke-width="1"/>';
const vline = (x: number, y1: number, y2: number, stroke = LINE) =>
  '<path d="M' + r(x) + ' ' + r(y1) + 'V' + r(y2) + '" stroke="' + stroke + '" stroke-width="1"/>';
const paper = (x: number, y: number, w: number, h: number, fill = '#fff') => box(x, y, w, h, fill, { rx: 6, stroke: '#00000018' });

const frame = (body: string, bg = STAGE) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="' + SANS + '">' +
  box(0, 0, W, H, bg) + body + '</svg>';

// The editor's JSON as markdown-ish lines, for docs saved without markdown.
function jsonLines(node: Any, out: string[] = [], depth = 0): string[] {
  if (!node || typeof node !== 'object' || depth > 12 || out.length > 80) return out;
  const children = arr(node.content);
  const own = children.filter((c) => c.type === 'text').map((c) => String(c.text ?? '')).join('');
  const t = String(node.type);
  if (t === 'heading') out.push('#'.repeat(clamp(num(node.attrs?.level, 1), 1, 3)) + ' ' + own);
  else if (t === 'paragraph' || t === 'codeBlock') out.push(own);
  else if (t === 'listItem' || t === 'taskItem') out.push('- ' + children.map((c) => jsonLines(c, [], depth + 1).join(' ')).join(' ').trim());
  else for (const c of children) jsonLines(c, out, depth + 1);
  return out;
}

// --- doc: the first lines of the markdown, as a page ---
function doc(d: Any): string {
  const out = [paper(150, 20, 340, H)];
  let y = 54;
  let fenced = false;
  const lines = String(d.markdown ?? '').trim() ? String(d.markdown).split('\n') : jsonLines(d.json);
  for (const raw of lines) {
    if (y > H - 8) break;
    const line = raw.trimEnd();
    if (/^\s*```/.test(line)) { fenced = !fenced; y += 4; continue; }
    if (!line.trim()) { y += 6; continue; }
    if (fenced) { out.push(text(172, y, line, 7.5, '#52525b', { w: 296, mono: true })); y += 11; continue; }
    const h = /^(#{1,3})\s+(.*)/.exec(line);
    if (h) {
      const size = [0, 17, 13, 11][h[1]!.length]!;
      y += h[1]!.length === 1 ? 0 : 6;
      out.push(text(172, y, plain(h[2]!), size, INK, { w: 296, bold: true }));
      y += size + 7;
      continue;
    }
    const li = /^\s*(?:[-*+]|\d+[.)])\s+(.*)/.exec(line);
    if (li) {
      out.push('<circle cx="177" cy="' + r(y - 3) + '" r="1.4" fill="#71717a"/>' + text(185, y, plain(li[1]!), 8.5, '#3f3f46', { w: 282 }));
    } else {
      out.push(text(172, y, plain(line.replace(/\|/g, '  ')), 8.5, '#52525b', { w: 296 }));
    }
    y += 13;
  }
  return frame(out.join(''));
}

// --- sheet: the first tab's top-left cells ---
function sheet(d: Any): string {
  const tab = arr(d.sheets)[0];
  const cells: Any = tab?.cells ?? {};
  const cols = 'ABCDEFGH'.split('');
  const X = 24, Y = 24, RH = 22, CW = 70, GUT = 30, ROWS = 16;
  const out = [paper(X, Y, W - 2 * X, H)];
  out.push(box(X + 1, Y + 1, W - 2 * X - 2, RH, '#f4f4f5'));
  out.push(box(X + 1, Y + RH, GUT, H, '#f4f4f5'));
  cols.forEach((c, i) => out.push(text(X + GUT + i * CW + CW / 2, Y + 15, c, 8, MUTED, { anchor: 'middle' })));
  for (let i = 0; i <= ROWS; i++) out.push(hline(X, W - X, Y + RH + i * RH));
  for (let i = 0; i <= cols.length; i++) out.push(vline(X + GUT + i * CW, Y, H));
  out.push(vline(X + GUT, Y, H));
  for (let ri = 1; ri <= ROWS; ri++) {
    const cy = Y + RH + (ri - 1) * RH + 15;
    out.push(text(X + GUT / 2, cy, String(ri), 8, MUTED, { anchor: 'middle' }));
    cols.forEach((c, ci) => {
      const cell: Any | undefined = cells[c + ri];
      const v = cell?.v ?? (cell?.f ? String(cell.f) : undefined);
      if (v === undefined || v === '') return;
      const isNum = typeof v === 'number';
      const x = X + GUT + ci * CW + (isNum ? CW - 6 : 6);
      out.push(text(x, cy, String(v), 8.5, INK, { w: CW - 10, anchor: isNum ? 'end' : 'start' }));
    });
  }
  return frame(out.join(''));
}

// --- slides: the first slide, with the next ones peeking out behind it ---
const SLIDE_THEMES: Record<string, [string, string]> = {
  dark: ['#0f172a', '#f8fafc'],
  light: ['#ffffff', '#18181b'],
  indigo: ['#312e81', '#eef2ff'],
  emerald: ['#064e3b', '#ecfdf5'],
  warm: ['#fef3c7', '#451a03'],
};
function slides(d: Any): string {
  const list = arr(d.slides);
  const s = list[0];
  const [defBg, fg] = SLIDE_THEMES[String(d.theme)] ?? SLIDE_THEMES.dark!;
  const bg = color(s?.background, defBg);
  const PX = 60, PY = 44, PW = 520, PH = 292.5, k = PW / 960;
  const out: string[] = [];
  if (list.length > 2) out.push(box(PX + 14, PY + 14, PW, PH, bg, { rx: 8, opacity: 0.35 }));
  if (list.length > 1) out.push(box(PX + 7, PY + 7, PW, PH, bg, { rx: 8, opacity: 0.6 }));
  out.push(box(PX, PY, PW, PH, bg, { rx: 8, stroke: '#00000022' }));
  const els = arr(s?.elements);
  if (els.length === 0) {
    out.push(text(PX + PW / 2, PY + PH / 2, String(s?.title ?? ''), 26, fg, { anchor: 'middle', bold: true, w: PW - 60 }));
    out.push(text(PX + PW / 2, PY + PH / 2 + 24, String(s?.subtitle ?? ''), 13, fg, { anchor: 'middle', w: PW - 60, opacity: 0.7 }));
  }
  for (const e of els.slice(0, 30)) {
    const x = PX + (num(e.x) / 100) * PW, y = PY + (num(e.y) / 100) * PH, w = (num(e.w, 40) / 100) * PW, h = (num(e.h, 20) / 100) * PH;
    const size = clamp(num(e.fontSize, 24) * k, 6, 36);
    if (e.kind === 'text') {
      const anchor = e.align === 'center' ? 'middle' : e.align === 'right' ? 'end' : 'start';
      const ax = e.align === 'center' ? x + w / 2 : e.align === 'right' ? x + w : x;
      out.push(text(ax, y + size, String(e.text ?? '').split('\n')[0]!, size, color(e.color, fg), { w, anchor, bold: !!e.bold }));
    } else if (e.kind === 'bullets') {
      arr<string>(e.items).slice(0, 7).forEach((it, i) => {
        const ly = y + size + i * size * 1.55;
        out.push('<circle cx="' + r(x + 3) + '" cy="' + r(ly - size * 0.3) + '" r="1.6" fill="' + fg + '"/>' + text(x + 10, ly, it, size, color(e.color, fg), { w: w - 10 }));
      });
    } else if (e.kind === 'shape') {
      out.push(box(x, y, w, h, color(e.fill, '#6366f1'), { rx: e.shape === 'rect' ? 0 : e.shape === 'pill' ? h / 2 : 8, stroke: e.stroke ? color(e.stroke, 'none') : undefined }));
      if (e.text) out.push(text(x + w / 2, y + h / 2 + 3, String(e.text), 9, '#fff', { anchor: 'middle', w: w - 8 }));
    } else if (e.kind === 'code') {
      out.push(box(x, y, w, h, '#0b1020', { rx: 4 }));
      String(e.code ?? '').split('\n').slice(0, Math.floor(h / 9)).forEach((l, i) => out.push(text(x + 6, y + 11 + i * 9, l, 6.5, '#cbd5e1', { w: w - 10, mono: true })));
    } else if (e.kind === 'table') {
      out.push(box(x, y, w, Math.min(h, 14 + arr(e.rows).length * 12), fg, { rx: 3, opacity: 0.12 }));
      arr<string>(e.headers).slice(0, 5).forEach((hd, i) => out.push(text(x + 5 + i * (w / Math.max(1, arr(e.headers).length)), y + 10, hd, 7, fg, { bold: true, w: w / 5 })));
    } else {
      out.push(box(x, y, w, h, fg, { rx: 4, opacity: 0.14 })); // image / video
      out.push('<circle cx="' + r(x + w / 2) + '" cy="' + r(y + h / 2) + '" r="' + r(Math.min(w, h) * 0.12) + '" fill="' + fg + '" opacity="0.25"/>');
    }
  }
  if (list.length > 1) out.push(text(W - 24, H - 14, list.length + ' slides', 9, MUTED, { anchor: 'end' }));
  return frame(out.join(''));
}

// --- app: a browser window with the page's own headings, text and buttons ---
const tagText = (html: string, re: RegExp, max: number) =>
  [...html.matchAll(re)]
    .map((m) => decodeEntities(m[1]!.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .slice(0, max);
const decodeEntities = (s: string) =>
  s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
// An app may bring its own thumbnail: <meta name="pokki:thumbnail" content="data:image/jpeg;base64,…">.
// Only a base64 raster data URI gets through, so nothing in it can run or load anything.
const THUMB = /<meta name="pokki:thumbnail" content="(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})"/;
function app(d: Any): string {
  const files = arr(d.files);
  const entry = files.find((f) => f.path === d.entryFile) ?? files[0];
  const source = String(entry?.content ?? '');
  const thumb = THUMB.exec(source)?.[1];
  if (thumb) return frame('<image href="' + thumb + '" width="' + W + '" height="' + H + '" preserveAspectRatio="xMidYMid slice"/>');
  const html = source
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
  const heads = tagText(html, /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/gi, 4);
  const paras = tagText(html, /<(?:p|li)[^>]*>([\s\S]*?)<\/(?:p|li)>/gi, 6);
  const buttons = tagText(html, /<(?:button|a)[^>]*>([\s\S]*?)<\/(?:button|a)>/gi, 3);
  const title = tagText(html, /<title[^>]*>([\s\S]*?)<\/title>/gi, 1)[0];
  const X = 60, Y = 34, WW = 520, HH = 340;
  const out = [paper(X, Y, WW, HH), box(X + 1, Y + 1, WW - 2, 30, '#f4f4f5', { rx: 5 }), hline(X, X + WW, Y + 31)];
  ['#f87171', '#fbbf24', '#4ade80'].forEach((c, i) => out.push('<circle cx="' + (X + 16 + i * 14) + '" cy="' + (Y + 16) + '" r="4" fill="' + c + '"/>'));
  out.push(box(X + 80, Y + 7, WW - 160, 18, '#fff', { rx: 9, stroke: LINE }));
  out.push(text(X + WW / 2, Y + 19, String(entry?.path ?? 'index.html'), 8.5, MUTED, { anchor: 'middle', w: WW - 190 }));
  let y = Y + 70;
  const shown = heads.length ? heads : title ? [title] : [];
  shown.forEach((h, i) => {
    out.push(text(X + 28, y, h, i === 0 ? 22 : 13, INK, { bold: true, w: WW - 56 }));
    y += i === 0 ? 30 : 22;
  });
  if (shown.length === 0) {
    out.push(box(X + 28, y - 16, 220, 18, '#e4e4e7', { rx: 4 }));
    y += 26;
  }
  if (paras.length === 0 && shown.length === 0) [300, 360, 250].forEach((w) => { out.push(box(X + 28, y, w, 7, '#e4e4e7', { rx: 3 })); y += 16; });
  paras.forEach((p) => { if (y < Y + HH - 70) { out.push(text(X + 28, y, p, 10, '#52525b', { w: WW - 56 })); y += 17; } });
  let bx = X + 28;
  buttons.forEach((b, i) => {
    const bw = clamp(b.length * 6 + 24, 54, 150);
    out.push(box(bx, Y + HH - 56, bw, 28, i === 0 ? '#4f46e5' : '#fff', { rx: 14, stroke: i === 0 ? undefined : LINE }));
    out.push(text(bx + bw / 2, Y + HH - 38, b, 10, i === 0 ? '#fff' : INK, { anchor: 'middle', w: bw - 12 }));
    bx += bw + 10;
  });
  return frame(out.join(''));
}

// --- dashboard: KPI tiles and the first charts ---
const TREND: Record<string, string> = { up: '#16a34a', down: '#dc2626', flat: MUTED };
function chart(w: Any, d: Any, x: number, y: number, cw: number, ch: number): string {
  const out = [paper(x, y, cw, ch), text(x + 14, y + 22, String(w.title ?? ''), 10, INK, { bold: true, w: cw - 28 })];
  const ds = arr(d.datasets).find((s) => s.id === w.datasetId);
  const key = arr<string>(w.yKeys)[0];
  let vals = arr(ds?.rows).map((row) => Number(row?.[key ?? ''])).filter((n) => Number.isFinite(n)).slice(0, 18);
  if (vals.length < 2) vals = [4, 7, 5, 9, 6, 11, 8, 12]; // live or empty dataset: a placeholder shape
  const px = x + 16, py = y + 38, pw = cw - 32, ph = ch - 56;
  const max = Math.max(...vals, 1), min = Math.min(0, ...vals);
  const fill = color(arr<string>(w.colors)[0], '#6366f1');
  const sx = (i: number) => px + (vals.length === 1 ? 0 : (i / (vals.length - 1)) * pw);
  const sy = (v: number) => py + ph - ((v - min) / (max - min || 1)) * ph;
  if (w.chartType === 'bar') {
    const bw = pw / vals.length;
    vals.forEach((v, i) => out.push(box(px + i * bw + bw * 0.15, sy(v), bw * 0.7, py + ph - sy(v), fill, { rx: 2 })));
  } else if (w.chartType === 'pie') {
    const total = vals.reduce((a, b) => a + Math.abs(b), 0) || 1;
    const cx = px + pw / 2, cy = py + ph / 2, rad = Math.min(pw, ph) / 2;
    let a0 = -Math.PI / 2;
    vals.slice(0, 8).forEach((v, i) => {
      const a1 = a0 + (Math.abs(v) / total) * Math.PI * 2;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      out.push('<path d="M' + r(cx) + ' ' + r(cy) + 'L' + r(cx + rad * Math.cos(a0)) + ' ' + r(cy + rad * Math.sin(a0)) + 'A' + r(rad) + ' ' + r(rad) + ' 0 ' + big + ' 1 ' + r(cx + rad * Math.cos(a1)) + ' ' + r(cy + rad * Math.sin(a1)) + 'Z" fill="' + fill + '" opacity="' + r(1 - i * 0.11) + '" stroke="#fff"/>');
      a0 = a1;
    });
  } else if (w.chartType === 'scatter') {
    vals.forEach((v, i) => out.push('<circle cx="' + r(sx(i)) + '" cy="' + r(sy(v)) + '" r="3" fill="' + fill + '" opacity="0.8"/>'));
  } else {
    const pts = vals.map((v, i) => r(sx(i)) + ' ' + r(sy(v))).join('L');
    if (w.chartType === 'area') out.push('<path d="M' + r(sx(0)) + ' ' + r(py + ph) + 'L' + pts + 'L' + r(sx(vals.length - 1)) + ' ' + r(py + ph) + 'Z" fill="' + fill + '" opacity="0.18"/>');
    out.push('<path d="M' + pts + '" fill="none" stroke="' + fill + '" stroke-width="2" stroke-linejoin="round"/>');
  }
  return out.join('');
}
function dashboard(d: Any): string {
  const widgets = arr(d.widgets);
  const kpis = widgets.filter((w) => w.kind === 'kpi').slice(0, 4);
  const charts = widgets.filter((w) => w.kind === 'chart').slice(0, 2);
  const out: string[] = [];
  const TW = (W - 64 - 36) / 4;
  kpis.forEach((k, i) => {
    const x = 32 + i * (TW + 12);
    out.push(paper(x, 28, TW, 76));
    out.push(text(x + 12, 46, String(k.title ?? ''), 8.5, MUTED, { w: TW - 24 }));
    out.push(text(x + 12, 72, String(k.value ?? ''), 22, INK, { bold: true, w: TW - 24 }));
    if (k.delta) out.push(text(x + 12, 93, String(k.delta), 8.5, TREND[k.trend] ?? MUTED, { w: TW - 24 }));
  });
  const top = kpis.length ? 118 : 28;
  if (charts.length === 0) {
    const tbl = widgets.find((w) => w.kind === 'table' || w.kind === 'markdown');
    out.push(paper(32, top, W - 64, H - top - 24));
    if (tbl) out.push(text(46, top + 24, String(tbl.title ?? ''), 10, INK, { bold: true }));
    for (let i = 0; i < 9; i++) out.push(hline(46, W - 46, top + 44 + i * 26, '#e4e4e7'));
  }
  const cw = charts.length === 1 ? W - 64 : (W - 64 - 12) / 2;
  charts.forEach((c, i) => out.push(chart(c, d, 32 + i * (cw + 12), top, cw, H - top - 24)));
  return frame(out.join(''));
}

// --- review: files on the left, the first file's changed lines on the right ---
const FILE_DOT: Record<string, string> = { added: '#16a34a', deleted: '#dc2626', modified: '#d97706', renamed: '#2563eb' };
function review(d: Any): string {
  const files = arr(d.files);
  const out = [paper(24, 24, W - 48, H), box(25, 25, 180, H, '#fafafa', { rx: 5 }), vline(205, 24, H)];
  files.slice(0, 11).forEach((f, i) => {
    const y = 52 + i * 24;
    out.push('<circle cx="42" cy="' + (y - 3) + '" r="3.5" fill="' + (FILE_DOT[f.status] ?? MUTED) + '"/>');
    out.push(text(54, y, String(f.path ?? '').split('/').slice(-2).join('/'), 9, INK, { w: 142 }));
  });
  out.push(text(222, 46, String(d.summary ?? 'Review'), 11, INK, { bold: true, w: 280 }));
  const f = files[0];
  if (f) {
    const oldL = String(f.oldContent ?? '').split('\n'), newL = String(f.newContent ?? '').split('\n');
    const oldSet = new Set(oldL), newSet = new Set(newL);
    const rows: Array<[string, string]> = [];
    for (const l of oldL) if (!newSet.has(l) && l.trim()) rows.push(['-', l]);
    for (const l of newL) rows.push([oldSet.has(l) ? ' ' : '+', l]);
    rows.slice(0, 22).forEach(([m, l], i) => {
      const y = 70 + i * 14;
      if (m !== ' ') out.push(box(206, y - 10, W - 48 - 183, 14, m === '+' ? '#dcfce7' : '#fee2e2'));
      out.push(text(214, y, m + ' ' + l, 8, m === '+' ? '#166534' : m === '-' ? '#991b1b' : '#52525b', { w: 380, mono: true }));
    });
  }
  return frame(out.join(''));
}

// --- board: columns of cards ---
const PRIORITY: Record<string, string> = { urgent: '#ef4444', high: '#f97316', medium: '#eab308', low: '#94a3b8' };
function board(d: Any): string {
  const cols = arr(d.columns).slice(0, 4);
  const cards = arr(d.cards);
  const CW = (W - 64 - (cols.length - 1) * 10) / Math.max(cols.length, 1);
  const out: string[] = [];
  cols.forEach((c, i) => {
    const x = 32 + i * (CW + 10);
    out.push(box(x, 28, CW, H, '#e4e4e2', { rx: 8 }));
    out.push(text(x + 10, 48, String(c.title ?? ''), 9.5, INK, { bold: true, w: CW - 44 }));
    const mine = cards.filter((k) => k.columnId === c.id).sort((a, b) => num(a.order) - num(b.order));
    out.push(text(x + CW - 10, 48, String(mine.length), 9, MUTED, { anchor: 'end' }));
    mine.slice(0, 5).forEach((k, j) => {
      const y = 62 + j * 62;
      out.push(paper(x + 8, y, CW - 16, 54));
      out.push(box(x + 8, y + 8, 3, 38, PRIORITY[k.priority] ?? '#94a3b8', { rx: 1.5 }));
      out.push(text(x + 18, y + 20, String(k.title ?? ''), 8.5, INK, { w: CW - 36, bold: true }));
      if (k.labels?.[0]) out.push(box(x + 18, y + 31, clamp(String(k.labels[0]).length * 5 + 10, 20, CW - 40), 12, '#e0e7ff', { rx: 6 }) + text(x + 23, y + 40, String(k.labels[0]), 7, '#3730a3', { w: CW - 50 }));
    });
  });
  return frame(out.join(''));
}

// --- form: the fields of the form, as a form ---
function form(d: Any): string {
  const out = [paper(150, 20, 340, H)];
  const mode = { poll: 'POLL', signoff: 'SIGN-OFF', form: 'FORM' }[String(d.mode) as 'poll'] ?? 'FORM';
  out.push(text(172, 46, mode, 7.5, '#4f46e5', { bold: true }));
  out.push(text(172, 64, String(d.description ?? ''), 11, INK, { bold: true, w: 296 }));
  let y = 94;
  for (const f of arr(d.fields).slice(0, 5)) {
    if (y > H - 50) break;
    out.push(text(172, y, String(f.label ?? '') + (f.required ? ' *' : ''), 9, INK, { bold: true, w: 296 }));
    y += 10;
    const kind = String(f.kind);
    if (kind === 'single_choice' || kind === 'multi_choice') {
      for (const o of arr<string>(f.options).slice(0, 3)) {
        out.push(kind === 'single_choice' ? '<circle cx="178" cy="' + (y + 7) + '" r="4.5" fill="#fff" stroke="#a1a1aa"/>' : box(173.5, y + 2.5, 9, 9, '#fff', { rx: 2, stroke: '#a1a1aa' }));
        out.push(text(190, y + 10, o, 8.5, '#3f3f46', { w: 270 }));
        y += 17;
      }
    } else if (kind === 'rating') {
      for (let i = 0; i < 5; i++) out.push('<circle cx="' + (180 + i * 22) + '" cy="' + (y + 9) + '" r="8" fill="' + (i < 3 ? '#fbbf24' : '#e4e4e7') + '"/>');
      y += 22;
    } else if (kind === 'boolean') {
      out.push(box(172, y + 2, 30, 16, '#4f46e5', { rx: 8 }) + '<circle cx="194" cy="' + (y + 10) + '" r="6" fill="#fff"/>');
      y += 24;
    } else {
      const h = kind === 'textarea' ? 40 : 20;
      out.push(box(172, y + 2, 296, h, '#fff', { rx: 4, stroke: LINE }));
      y += h + 8;
    }
    y += 12;
  }
  if (y < H - 36) {
    const label = String(d.submitLabel ?? 'Submit');
    out.push(box(172, y, clamp(label.length * 6.5 + 28, 70, 200), 26, INK, { rx: 13 }) + text(172 + clamp(label.length * 6.5 + 28, 70, 200) / 2, y + 17, label, 9, '#fff', { anchor: 'middle', w: 180 }));
  }
  return frame(out.join(''));
}

// --- canvas: the nodes where they sit, scaled to fit ---
function canvas(d: Any): string {
  const nodes = arr(d.nodes).slice(0, 150);
  const out: string[] = [];
  if (nodes.length === 0) {
    for (let x = 40; x < W; x += 24) for (let y = 40; y < H; y += 24) out.push('<circle cx="' + x + '" cy="' + y + '" r="1" fill="#a1a1aa"/>');
    return frame(out.join(''));
  }
  const x0 = Math.min(...nodes.map((n) => num(n.x))), y0 = Math.min(...nodes.map((n) => num(n.y)));
  const x1 = Math.max(...nodes.map((n) => num(n.x) + num(n.width, 200))), y1 = Math.max(...nodes.map((n) => num(n.y) + num(n.height, 120)));
  const M = 28;
  const sc = Math.min((W - 2 * M) / (x1 - x0 || 1), (H - 2 * M) / (y1 - y0 || 1), 1.2);
  const ox = (W - (x1 - x0) * sc) / 2, oy = (H - (y1 - y0) * sc) / 2;
  const at = (n: Any) => ({ x: ox + (num(n.x) - x0) * sc, y: oy + (num(n.y) - y0) * sc, w: num(n.width, 200) * sc, h: num(n.height, 120) * sc });
  const byId = new Map(nodes.map((n) => [n.id, at(n)] as const));
  for (const e of arr(d.edges).slice(0, 300)) {
    const a = byId.get(e.source), b = byId.get(e.target);
    if (a && b) out.push('<path d="M' + r(a.x + a.w / 2) + ' ' + r(a.y + a.h / 2) + 'L' + r(b.x + b.w / 2) + ' ' + r(b.y + b.h / 2) + '" stroke="#94a3b8" stroke-width="1.3"' + (e.dashed ? ' stroke-dasharray="4 3"' : '') + '/>');
  }
  const KIND_FILL: Record<string, string> = { image: '#bfdbfe', video: '#ddd6fe' };
  for (const n of nodes) {
    const p = at(n);
    const label = String(n.label ?? n.title ?? n.content ?? n.code ?? n.caption ?? '').split('\n')[0]!;
    const size = clamp(11 * sc, 5, 14);
    if (n.kind === 'code') out.push(box(p.x, p.y, p.w, p.h, '#0b1020', { rx: 4 }));
    else if (n.kind === 'markdown') out.push(box(p.x, p.y, p.w, p.h, color(n.color, '#fef9c3'), { rx: 4, stroke: '#00000018' }));
    else if (n.kind === 'shape') out.push(box(p.x, p.y, p.w, p.h, color(n.color, '#fff'), { rx: n.shape === 'decision' || n.shape === 'queue' ? p.h / 2 : 6, stroke: '#64748b' }));
    else if (n.kind === 'html') out.push(box(p.x, p.y, p.w, p.h, '#fff', { rx: 4, stroke: LINE }) + box(p.x, p.y, p.w, Math.min(10, p.h), '#f4f4f5', { rx: 3 }));
    else if (n.kind === 'artifact') out.push(box(p.x, p.y, p.w, p.h, '#fff', { rx: 6, stroke: '#a5b4fc' }) + box(p.x, p.y, p.w, Math.min(16 * sc + 4, p.h), '#e0e7ff', { rx: 5 }));
    else out.push(box(p.x, p.y, p.w, p.h, KIND_FILL[n.kind] ?? '#e4e4e7', { rx: 4 }));
    if (p.w > 44 && p.h > 12 && label) {
      const dark = n.kind === 'code';
      const head = n.kind === 'artifact' || n.kind === 'html';
      out.push(text(p.x + 6, p.y + (head ? Math.min(14, p.h * 0.5) : p.h / 2 + size / 3), label, size, dark ? '#cbd5e1' : INK, { w: p.w - 10, mono: dark, bold: n.kind === 'shape' }));
    }
  }
  return frame(out.join(''));
}

// --- design system: the color tokens as swatches ---
function design(d: Any): string {
  const tokens = arr(d.tokens);
  const byId = new Map(tokens.map((t) => [t.id, t] as const));
  const resolve = (t: Any | undefined, hops = 0): string | undefined => {
    if (t?.alias && hops < 4) return resolve(byId.get(t.alias), hops + 1);
    const v = t?.value;
    return typeof v === 'string' ? v : v && typeof v === 'object' ? (Object.values(v)[0] as string | undefined) : undefined;
  };
  const sw = tokens.filter((t) => t.type === 'color').map((t) => ({ id: String(t.id), c: color(resolve(t), '') })).filter((s) => s.c).slice(0, 12);
  const out: string[] = [];
  const CW = (W - 64 - 3 * 14) / 4;
  sw.forEach((s, i) => {
    const x = 32 + (i % 4) * (CW + 14), y = 30 + Math.floor(i / 4) * 104;
    out.push(box(x, y, CW, 70, s.c, { rx: 10, stroke: '#00000022' }));
    out.push(text(x + 2, y + 86, s.id, 8.5, INK, { w: CW - 4 }));
  });
  if (sw.length === 0) out.push(text(W / 2, H / 2, 'Aa', 64, INK, { anchor: 'middle', bold: true }));
  out.push(text(W - 32, H - 14, tokens.length + ' tokens · ' + arr(d.components).length + ' components', 9, MUTED, { anchor: 'end' }));
  return frame(out.join(''));
}

const DRAW: Record<ArtifactType, (d: Any) => string> = { doc, sheet, slides, app, dashboard, review, board, form, canvas, 'design-system': design };

/** The thumbnail of a pokki's data. Never throws: odd stored data gets a plain tile. */
export function renderPreviewSvg(type: ArtifactType, data: unknown): string {
  try {
    return (DRAW[type] ?? (() => frame('')))((data ?? {}) as Any);
  } catch {
    return frame(text(W / 2, H / 2, type, 16, MUTED, { anchor: 'middle' }));
  }
}

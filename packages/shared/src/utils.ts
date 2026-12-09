import type { EditOp } from './types.js';

const SAFE_ID_RE = /^[a-zA-Z0-9_-]+$/;
const ASSET_URI_RE = /(?:pokki-asset|afa-asset):\/\/([a-zA-Z0-9_-]+)/g;
const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isValidUuid(id: string): boolean {
  return UUID_V4_RE.test(id);
}

export function isSafeIdentifier(value: string): boolean {
  return SAFE_ID_RE.test(value);
}

/**
 * Rewrites `pokki-asset://<assetId>` and legacy `afa-asset://<assetId>` references
 * in HTML frames to authenticated Pokki asset URLs while rejecting path-traversal attempts.
 */
export function rewriteAssetUrls(
  html: string,
  appOrigin: string,
  artifactId: string,
  query = '',
): string {
  if (!isValidUuid(artifactId)) {
    throw new Error('Invalid artifactId');
  }
  const cleanOrigin = appOrigin.replace(/\/+$/, '');
  return html.replace(/(?:pokki-asset|afa-asset):\/\/([^\s"'`<>)]+)/g, (_match, rawId: string) => {
    if (!SAFE_ID_RE.test(rawId)) {
      return 'about:blank';
    }
    return `${cleanOrigin}/p/${artifactId}/assets/${rawId}${query}`;
  });
}

export function extractAssetIds(html: string): string[] {
  const ids = new Set<string>();
  let match: RegExpExecArray | null;
  ASSET_URI_RE.lastIndex = 0;
  while ((match = ASSET_URI_RE.exec(html)) !== null) {
    ids.add(match[1]);
  }
  return Array.from(ids);
}

export function buildArtifactUrls(
  appOrigin: string,
  id: string,
  editSecret?: string,
): { url: string; editUrl?: string } {
  const cleanOrigin = appOrigin.replace(/\/+$/, '');
  const url = `${cleanOrigin}/p/${id}`;
  return editSecret ? { url, editUrl: `${url}#edit=${editSecret}` } : { url };
}

// Exact-string find/replace for `pokki patch`: refuses 0 matches, and more than 1 unless `all`.
export function applyTextPatch(
  text: string,
  find: string,
  replace: string,
  all = false,
): { ok: true; text: string; count: number } | { ok: false; count: number; error: string } {
  if (!find) return { ok: false, count: 0, error: 'find must not be empty' };
  const count = text.split(find).length - 1;
  // A doc's agent view prints {#heading-…} after each heading; an agent that copies a heading line
  // keeps the address by mistake, so retry without it (and never write one into the doc).
  // Long text also carries {#part-N} / {#heading-…-pN} markers on lines of their own.
  const ADDR = /^\{#(?:part-\d+|heading-[^}\s]+-p\d+)\}\n|[ \t]*\{#heading-[^}\s]+\}/gm;
  if (count === 0 && find.search(ADDR) >= 0) {
    const clean = find.replace(ADDR, '');
    if (clean) return applyTextPatch(text, clean, replace.replace(ADDR, ''), all);
  }
  if (count === 0) return { ok: false, count, error: 'find text not found' };
  if (count > 1 && !all) {
    return { ok: false, count, error: `find text matches ${count} times; pass --all or a longer --find` };
  }
  return { ok: true, text: text.split(find).join(replace), count };
}

export function a1ToRowCol(a1: string): { row: number; col: number } | null {
  const match = /^\s*\$?([A-Za-z]+)\$?(\d+)\s*$/.exec(a1);
  if (!match) return null;
  const colLetters = match[1].toUpperCase();
  const rowNum = Number(match[2]);
  if (!Number.isInteger(rowNum) || rowNum < 1) return null;
  let col = 0;
  for (let i = 0; i < colLetters.length; i++) {
    col = col * 26 + (colLetters.charCodeAt(i) - 64);
  }
  return { row: rowNum - 1, col: col - 1 };
}

export function rowColToA1(row: number, col: number): string {
  if (row < 0 || col < 0) {
    throw new Error(`Invalid row/col: ${row}, ${col}`);
  }
  let c = col + 1;
  let letters = '';
  while (c > 0) {
    const rem = (c - 1) % 26;
    letters = String.fromCharCode(65 + rem) + letters;
    c = Math.floor((c - 1) / 26);
  }
  return `${letters}${row + 1}`;
}

// Cuts a read to about `budget` tokens (4 characters each) at a line end, and says what was
// left out and how to get it instead of cutting silently.
export function applyBudget(text: string, budget: number, hint: string): string {
  const max = Math.max(1, budget) * 4;
  if (text.length <= max) return text;
  const lines = text.split('\n');
  let used = 0;
  let kept = 0;
  while (kept < lines.length && used + lines[kept]!.length + 1 <= max) used += lines[++kept - 1]!.length + 1;
  // Keep whole lines; a single line longer than the budget is cut mid-line.
  const head = kept ? lines.slice(0, kept).join('\n') : text.slice(0, max);
  const left = Math.ceil((text.length - head.length) / 4);
  const open = (head.match(/^`{3,}/gm) ?? []).length % 2 === 1 ? '\n```' : '';
  return `${head}${open}\n… cut at --budget ${budget}: about ${left} more tokens (${lines.length - kept} lines) left out. ${hint}\n`;
}

// "index.html:L12-L30" (a data-pk-loc stamp) as comment-anchor fields.
export function parseLoc(loc: unknown): { filePath: string; lineStart: number; lineEnd: number } | null {
  const m = typeof loc === 'string' ? loc.match(/^(.+):L(\d+)-L(\d+)$/) : null;
  return m ? { filePath: m[1]!, lineStart: Number(m[2]), lineEnd: Number(m[3]) } : null;
}

// Replaces lines start..end (1-based, inclusive); an empty replacement deletes them.
export function replaceLines(
  text: string,
  start: number,
  end: number,
  replacement: string,
): { ok: true; text: string } | { ok: false; error: string } {
  const lines = text.split('\n');
  if (start < 1 || end < start || end > lines.length) {
    return { ok: false, error: `range L${start}-L${end} is outside the file (${lines.length} lines)` };
  }
  // Keep a CRLF file CRLF: split lines still end in \r, so the new ones get it too (but not a last line that had none).
  const cr = text.includes('\r\n') ? '\r' : '';
  const rep = replacement === '' ? [] : replacement.split(/\r?\n/).map((l) => l + cr);
  if (cr && rep.length && end === lines.length && !lines[end - 1]!.endsWith('\r')) rep[rep.length - 1] = rep.at(-1)!.slice(0, -1);
  lines.splice(start - 1, end - start + 1, ...rep);
  return { ok: true, text: lines.join('\n') };
}

// One terminal line from untrusted text: line breaks and control characters (incl. ANSI/C1
// escapes and Unicode line separators) become spaces, so a field can never start a forged line.
export function flatLine(s: string): string {
  // eslint-disable-next-line no-control-regex
  return s.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g, ' ');
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function parsePointer(pointer: string): string[] {
  if (pointer === '') return [];
  const tokens = pointer.slice(1).split('/').map((t) => t.replace(/~1/g, '/').replace(/~0/g, '~'));
  for (const t of tokens) if (FORBIDDEN_KEYS.has(t)) throw new Error(`"${t}" is not allowed in a pointer`);
  return tokens;
}

type Container = Record<string, unknown> | unknown[];

function isContainer(v: unknown): v is Container {
  return typeof v === 'object' && v !== null;
}

// An array segment: the id (or path) of an element, else a numeric index. Ids win, so an item whose
// id is "1" is found by its id wherever it sits (undo and agents address items by id).
function arrayIndex(arr: unknown[], token: string): number {
  const byId = arr.findIndex(
    (el) => isContainer(el) && !Array.isArray(el) && (el.id === token || el.path === token),
  );
  if (byId >= 0 || !/^(0|[1-9]\d*)$/.test(token)) return byId;
  return Number(token) < arr.length ? Number(token) : -1;
}

function walk(root: unknown, tokens: string[], pointer: string): Container {
  let cur = root;
  for (const t of tokens) {
    if (Array.isArray(cur)) {
      const i = arrayIndex(cur, t);
      if (i < 0) throw new Error(`no such path ${pointer}`);
      cur = cur[i];
    } else if (isContainer(cur) && Object.prototype.hasOwnProperty.call(cur, t)) {
      cur = (cur as Record<string, unknown>)[t];
    } else {
      throw new Error(`no such path ${pointer}`);
    }
  }
  if (!isContainer(cur)) throw new Error(`no such path ${pointer}`);
  return cur;
}

// The value at a pointer (same rules as edit ops); throws "no such path".
export function getPointer(data: unknown, pointer: string): unknown {
  const tokens = parsePointer(pointer);
  if (!tokens.length) return data;
  const parent = walk(data, tokens.slice(0, -1), pointer);
  const key = tokens[tokens.length - 1]!;
  if (Array.isArray(parent)) {
    const i = arrayIndex(parent, key);
    if (i < 0) throw new Error(`no such path ${pointer}`);
    return parent[i];
  }
  if (!Object.prototype.hasOwnProperty.call(parent, key)) throw new Error(`no such path ${pointer}`);
  return parent[key];
}

// The {#kind-id} address of the deepest addressed element on a pointer's path, if any.
const COLLECTION_ADDRESS: Record<string, string> = {
  cards: 'card', columns: 'column', slides: 'slide', elements: 'el', nodes: 'node', pages: 'page',
  widgets: 'widget', fields: 'field', files: 'file', sheets: 'sheet', edges: 'edge', steps: 'step',
  tokens: 'token', components: 'component', datasets: 'dataset', filters: 'filter', presets: 'preset',
};
export function pointerToAddress(data: unknown, pointer: string): string | null {
  const tokens = parsePointer(pointer);
  let cur: unknown = data;
  let found: string | null = null;
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (Array.isArray(cur)) {
      const idx = arrayIndex(cur, t);
      if (idx < 0) return found;
      const el = cur[idx] as Record<string, unknown>;
      const kind = COLLECTION_ADDRESS[tokens[i - 1] ?? ''];
      const key = el && (el.id ?? el.path);
      if (kind && typeof key === 'string') found = `{#${kind}-${key}}`;
      cur = el;
    } else if (isContainer(cur) && Object.prototype.hasOwnProperty.call(cur, t)) {
      cur = (cur as Record<string, unknown>)[t];
    } else {
      return found;
    }
  }
  return found;
}

// JSON with sorted keys, so equal values compare equal whatever their key order.
function canonical(v: unknown): string {
  return JSON.stringify(v, (_k, x: unknown) =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(Object.entries(x as Record<string, unknown>).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
      : x,
  );
}

function applyOne(root: { v: unknown }, op: EditOp, textPointer?: string): void {
  const pointer = op.op === 'replace' ? (op.pointer ?? textPointer) : op.pointer;
  if (pointer === undefined) throw new Error('replace needs a pointer on this type');
  const tokens = parsePointer(pointer);
  if ((op.op === 'set' || op.op === 'insert' || op.op === 'test') && op.value === undefined) throw new Error('value is required');
  if (op.op === 'test') {
    if (canonical(getPointer(root.v, pointer)) !== canonical(op.value)) throw new Error(`${pointer} has changed`);
    return;
  }
  if (!tokens.length) throw new Error(`${op.op} needs a pointer below the root (use pokki push to replace everything)`);
  const parent = walk(root.v, tokens.slice(0, -1), pointer);
  const key = tokens[tokens.length - 1]!;
  if (Array.isArray(parent)) {
    if (op.op === 'insert') {
      const at = key === '-' ? parent.length : /^\d+$/.test(key) && Number(key) <= parent.length ? Number(key) : -1;
      if (at < 0) throw new Error(`insert into an array needs an index up to ${parent.length} or "-"`);
      parent.splice(at, 0, op.value);
      return;
    }
    const i = arrayIndex(parent, key);
    if (i < 0) throw new Error(`no such path ${pointer}`);
    if (op.op === 'remove') parent.splice(i, 1);
    else if (op.op === 'set') parent[i] = op.value;
    else parent[i] = replaceText(parent[i], op, pointer);
    return;
  }
  const has = Object.prototype.hasOwnProperty.call(parent, key);
  if (op.op === 'insert') {
    if (has) throw new Error(`${pointer} already exists; use set`);
    parent[key] = op.value;
  } else if (op.op === 'set') {
    parent[key] = op.value;
  } else if (!has) {
    throw new Error(`no such path ${pointer}`);
  } else if (op.op === 'remove') {
    delete parent[key];
  } else {
    parent[key] = replaceText(parent[key], op, pointer);
  }
}

function replaceText(value: unknown, op: Extract<EditOp, { op: 'replace' }>, pointer: string): string {
  if (typeof value !== 'string') throw new Error(`${pointer} is not text`);
  const res = applyTextPatch(value, op.find, op.replace, op.all);
  if (!res.ok) throw new Error(res.error);
  return res.text;
}

// Element ids must stay unique within each array, or addresses and id pointers become ambiguous.
function duplicateId(value: unknown, path = ''): string | null {
  if (Array.isArray(value)) {
    const seen = new Set<unknown>();
    for (const [i, el] of value.entries()) {
      const id = isContainer(el) && !Array.isArray(el) ? el.id : undefined;
      if (typeof id === 'string') {
        if (seen.has(id)) return `duplicate id "${id}" in ${path || '/'}`;
        seen.add(id);
      }
      const inner = duplicateId(el, `${path}/${i}`);
      if (inner) return inner;
    }
  } else if (isContainer(value)) {
    for (const [k, v] of Object.entries(value)) {
      const inner = duplicateId(v, `${path}/${k}`);
      if (inner) return inner;
    }
  }
  return null;
}

// Applies every op to a copy, or none: the first failing op is reported by index.
export function applyEditOps(
  data: unknown,
  ops: EditOp[],
  textPointer?: string,
): { ok: true; data: unknown } | { ok: false; index: number | null; error: string } {
  const root = { v: structuredClone(data) };
  for (let i = 0; i < ops.length; i++) {
    try {
      applyOne(root, ops[i]!, textPointer);
    } catch (err) {
      return { ok: false, index: i, error: err instanceof Error ? err.message : String(err) };
    }
  }
  const dup = duplicateId(root.v);
  if (dup) return { ok: false, index: null, error: dup };
  return { ok: true, data: root.v };
}

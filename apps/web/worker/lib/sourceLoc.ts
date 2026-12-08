import { parse } from 'parse5';

// Head-only and non-rendered tags are not stamped: nothing there can be picked.
const SKIP = new Set(['html', 'head', 'meta', 'link', 'script', 'style', 'title', 'base', 'template']);

interface Loc {
  startLine: number;
  endLine: number;
  startOffset: number;
  endOffset: number;
  startTag?: { startLine: number; endLine: number; startOffset: number; endOffset: number };
  endTag?: unknown;
}
interface Node {
  nodeName: string;
  tagName?: string;
  attrs?: Array<{ name: string }>;
  childNodes?: Node[];
  content?: Node;
  sourceCodeLocation?: Loc | null;
}

const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Adds data-pk-loc="<file>:L<start>-L<end>" to every element written in the source, by inserting
// into the original string (never re-serialising), so the page renders exactly as before.
// Elements the parser invents (implicit <body>, tbody) or scripts create later get no stamp.
export function stampSourceLocations(html: string, file: string): string {
  const inserts: Array<{ at: number; text: string }> = [];
  const walk = (node: Node) => {
    const loc = node.sourceCodeLocation;
    if (node.tagName && loc && !SKIP.has(node.tagName) && !node.attrs?.some((a) => a.name === 'data-pk-loc')) {
      const tag = loc.startTag ?? loc; // void elements: the whole location is the start tag
      // Right after "<tagname": never inside an attribute value, whatever the quoting.
      const at = tag.startOffset + 1 + node.tagName.length;
      if (html.slice(tag.startOffset + 1, at).toLowerCase() === node.tagName) {
        // No end tag (void, or closed implicitly by the next element): only the start tag's lines,
        // so a range patch from this loc never reaches into the next element.
        const end = loc.endTag ? loc.endLine : (loc.startTag ?? loc).endLine;
        inserts.push({ at, text: ` data-pk-loc="${attr(file)}:L${loc.startLine}-L${end}"` });
      }
    }
    for (const c of node.childNodes ?? []) walk(c);
    if (node.content) walk(node.content);
  };
  walk(parse(html, { sourceCodeLocationInfo: true }) as unknown as Node);
  if (!inserts.length) return html;
  // One pass in ascending order: splicing into the whole string per element was quadratic.
  inserts.sort((a, b) => a.at - b.at);
  const parts: string[] = [];
  let from = 0;
  for (const { at, text } of inserts) {
    parts.push(html.slice(from, at), text);
    from = at;
  }
  parts.push(html.slice(from));
  return parts.join('');
}

// Stamped HTML per pokki version and view revision (live edits bump the revision); bounded, per isolate.
const cache = new Map<string, string>();
const MAX_CACHED_CHARS = 2_000_000;
const MAX_CACHE_CHARS = 16_000_000;
let cachedChars = 0;
export function stampCached(key: string, html: string, file: string): string {
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  let out: string;
  try {
    out = stampSourceLocations(html, file);
  } catch {
    out = html; // a parser failure must never break rendering
  }
  // Bounded by size too: stamping can make a page several times larger.
  if (out.length > MAX_CACHED_CHARS) return out;
  while (cache.size >= 200 || (cache.size && cachedChars + out.length > MAX_CACHE_CHARS)) {
    const oldest = cache.keys().next().value!;
    cachedChars -= cache.get(oldest)!.length;
    cache.delete(oldest);
  }
  cache.set(key, out);
  cachedChars += out.length;
  return out;
}

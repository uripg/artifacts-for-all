// Edit in place: a person retypes one element's text or tweaks its inline style on the rendered
// page; this maps the change back onto the source lines the element was stamped with
// (data-pk-loc) and refuses anything it cannot place exactly, with a hint.

export interface InPlaceEdit {
  lineStart: number;
  lineEnd: number;
  tag: string;
  // The element's innerHTML and text before editing, and the new text (plain text).
  oldHtml: string;
  oldText: string;
  newText: string;
  // Inline style properties to set, e.g. { color: '#d00', 'font-size': '20px' }.
  style?: Record<string, string>;
}

const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ASK = 'edit the source or ask the agent';
const STYLE_ATTR = /\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/i;

export function applyInPlaceEdit(source: string, e: InPlaceEdit): { ok: true; text: string } | { ok: false; error: string } {
  if (!/^[a-z][a-z0-9-]*$/i.test(e.tag)) return { ok: false, error: 'That element cannot be edited here.' };
  const lines = source.split('\n');
  if (e.lineStart < 1 || e.lineEnd < e.lineStart || e.lineEnd > lines.length) {
    return { ok: false, error: 'The page changed since it was loaded; reload and try again.' };
  }
  const segment = lines.slice(e.lineStart - 1, e.lineEnd).join('\n');

  // The element as written: <tag ...>text</tag> with no child elements, its text exactly as the
  // page had it. Matching the whole element (never a bare string) keeps edits out of attributes and
  // off a neighbour when lines have moved since the page was rendered.
  const elRe = new RegExp(`<${e.tag}\\b((?:[^>"']|"[^"]*"|'[^']*')*)>([^<]*)</${e.tag}\\s*>`, 'gi');
  const known = new Set([e.oldHtml, escapeText(e.oldText)]);
  const hits = [...segment.matchAll(elRe)].filter((m) => known.has(m[2]!));
  if (hits.length !== 1) {
    return {
      ok: false,
      error: hits.length
        ? `That text appears ${hits.length} times in its source lines; ${ASK}.`
        : `That element is not written in the source as shown (a script may make it, or it changed); ${ASK}.`,
    };
  }
  const m = hits[0]!;
  let attrs = m[1]!;

  if (e.style && Object.keys(e.style).length) {
    for (const [k, v] of Object.entries(e.style)) {
      if (!/^[a-z-]+$/.test(k) || /[;"'<>{}\\]/.test(v)) return { ok: false, error: `Unsupported style value for ${k}.` };
    }
    const sm = attrs.match(STYLE_ATTR);
    if (sm && sm[3] !== undefined) return { ok: false, error: `That element's style is not quoted; ${ASK}.` };
    const quote = sm && sm[2] !== undefined ? "'" : '"';
    let decls = (sm?.[1] ?? sm?.[2] ?? '').trim();
    // Drop only plain earlier declarations of the same property; anything else is kept as written,
    // and the new value is appended so it wins either way.
    for (const k of Object.keys(e.style)) {
      decls = decls.replace(new RegExp(`(^|;)\\s*${k}\\s*:[^;"'()/]*(?=;|$)`, 'gi'), '$1');
    }
    decls = decls.replace(/;(\s*;)+/g, ';').replace(/^\s*;|;\s*$/g, '').trim();
    const add = Object.entries(e.style).map(([k, v]) => `${k}: ${v}`).join('; ');
    const style = ` style=${quote}${decls ? `${decls}; ` : ''}${add}${quote}`;
    attrs = sm ? attrs.replace(sm[0], () => style) : `${attrs.replace(/\s*\/$/, '')}${style}`;
  }

  const text = e.newText !== e.oldText ? escapeText(e.newText) : m[2]!;
  const next = `<${m[0].slice(1, 1 + e.tag.length)}${attrs}>${text}</${e.tag}>`;
  const at = m.index!;
  const out = segment.slice(0, at) + next + segment.slice(at + m[0].length);
  lines.splice(e.lineStart - 1, e.lineEnd - e.lineStart + 1, ...out.split('\n'));
  return { ok: true, text: lines.join('\n') };
}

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
const count = (hay: string, needle: string) => (needle ? hay.split(needle).length - 1 : 0);
const ASK = 'edit the source or ask the agent';

export function applyInPlaceEdit(source: string, e: InPlaceEdit): { ok: true; text: string } | { ok: false; error: string } {
  const lines = source.split('\n');
  if (e.lineStart < 1 || e.lineEnd < e.lineStart || e.lineEnd > lines.length) {
    return { ok: false, error: 'The page changed since it was loaded; reload and try again.' };
  }
  let segment = lines.slice(e.lineStart - 1, e.lineEnd).join('\n');

  if (e.newText !== e.oldText) {
    // The source may spell the text as the browser serialises it, or as plain escaped text.
    const old = [e.oldHtml, escapeText(e.oldText), e.oldText].find((s) => s && count(segment, s) === 1);
    if (!old) {
      const n = Math.max(count(segment, e.oldHtml), count(segment, escapeText(e.oldText)));
      return {
        ok: false,
        error: n > 1 ? `That text appears ${n} times in its source lines; ${ASK}.` : `That text is not written in the source as shown (a script may make it); ${ASK}.`,
      };
    }
    segment = segment.replace(old, () => escapeText(e.newText));
  }

  if (e.style && Object.keys(e.style).length) {
    const first = segment.split('\n')[0]!;
    const tagRe = new RegExp(`<${e.tag}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi');
    const tags = first.match(tagRe) ?? [];
    if (tags.length !== 1) {
      return { ok: false, error: `Several <${e.tag}> start on that source line, so the style cannot be placed; ${ASK}.` };
    }
    const open = tags[0]!;
    const m = open.match(/\sstyle\s*=\s*("([^"]*)"|'([^']*)')/i);
    const props = new Map<string, string>();
    for (const decl of (m?.[2] ?? m?.[3] ?? '').split(';')) {
      const i = decl.indexOf(':');
      if (i > 0) props.set(decl.slice(0, i).trim().toLowerCase(), decl.slice(i + 1).trim());
    }
    for (const [k, v] of Object.entries(e.style)) {
      if (!/^[a-z-]+$/.test(k) || /[;"'<>{}]/.test(v)) return { ok: false, error: `Unsupported style value for ${k}.` };
      props.set(k, v);
    }
    const style = [...props].map(([k, v]) => `${k}: ${v}`).join('; ');
    const nextOpen = m
      ? open.replace(m[0], () => ` style="${style}"`)
      : open.replace(/\s*(\/?)>$/, (_, slash: string) => ` style="${style}"${slash}>`);
    const at = segment.indexOf(open);
    segment = segment.slice(0, at) + nextOpen + segment.slice(at + open.length);
  }

  lines.splice(e.lineStart - 1, e.lineEnd - e.lineStart + 1, ...segment.split('\n'));
  return { ok: true, text: lines.join('\n') };
}

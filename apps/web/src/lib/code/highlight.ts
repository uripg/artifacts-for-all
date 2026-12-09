import { highlightCode, classHighlighter } from '@lezer/highlight';
import type { LanguageSupport } from '@codemirror/language';

export interface Seg {
  text: string;
  cls: string;
}

/** Splits code into text runs with the same tok-* classes the editor uses, so read-only code matches it. */
export function highlightSegments(code: string, support: LanguageSupport): Seg[] {
  const tree = support.language.parser.parse(code);
  const out: Seg[] = [];
  highlightCode(
    code,
    tree,
    classHighlighter,
    (text, cls) => out.push({ text, cls }),
    () => out.push({ text: '\n', cls: '' }),
  );
  return out;
}

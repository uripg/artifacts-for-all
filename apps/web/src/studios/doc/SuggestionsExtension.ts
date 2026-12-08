import { Extension } from '@tiptap/react';
import type { Node as PmNode } from '@tiptap/pm/model';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { Suggestion } from '@afa/shared';

export const suggestionsKey = new PluginKey<Suggestion[]>('afaSuggestions');

/** Document positions of each match of `text` inside one textblock. */
export function findInDoc(doc: PmNode, text: string): Array<{ from: number; to: number }> {
  const out: Array<{ from: number; to: number }> = [];
  if (!text) return out;
  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true;
    // shortcut: offsets assume the block holds only text; inline atoms (images, breaks) shift them.
    const content = node.textContent;
    for (let i = content.indexOf(text); i >= 0; i = content.indexOf(text, i + text.length)) {
      out.push({ from: pos + 1 + i, to: pos + 1 + i + text.length });
    }
    return false;
  });
  return out;
}

// Pending suggestions drawn in place: the old text struck through, the new text after it.
export const SuggestionsExtension = Extension.create({
  name: 'afaSuggestions',
  addProseMirrorPlugins() {
    return [
      new Plugin<Suggestion[]>({
        key: suggestionsKey,
        state: {
          init: () => [],
          apply: (tr, prev) => (tr.getMeta(suggestionsKey) as Suggestion[] | undefined) ?? prev,
        },
        props: {
          decorations(state) {
            const list = suggestionsKey.getState(state) ?? [];
            const decos: Decoration[] = [];
            for (const s of list) {
              // Markdown syntax in find (agents' suggestions) may not match the rendered text; the list still shows it.
              const hit = findInDoc(state.doc, s.find)[0];
              if (!hit) continue;
              decos.push(Decoration.inline(hit.from, hit.to, { class: 'afa-sugg-del', title: `Suggested by ${s.author}` }));
              decos.push(
                Decoration.widget(hit.to, () => {
                  const ins = document.createElement('ins');
                  ins.className = 'afa-sugg-ins';
                  ins.textContent = s.replace;
                  ins.title = `Suggested by ${s.author}`;
                  return ins;
                }, { side: 1, key: `sugg-${s.id}` }),
              );
            }
            return DecorationSet.create(state.doc, decos);
          },
        },
      }),
    ];
  },
});

import { Extension } from '@tiptap/react';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet } from '@tiptap/pm/view';
import type { PeerPresence } from '@afa/shared';

export const remotePresenceKey = new PluginKey<PeerPresence[]>('afaRemotePresence');

export const RemotePresenceExtension = Extension.create({
  name: 'afaRemotePresence',

  addProseMirrorPlugins() {
    return [
      new Plugin<PeerPresence[]>({
        key: remotePresenceKey,
        state: {
          init: () => [],
          apply(tr, prev) {
            const next = tr.getMeta(remotePresenceKey) as PeerPresence[] | undefined;
            return next !== undefined ? next : prev;
          },
        },
        props: {
          decorations(state) {
            const peers = remotePresenceKey.getState(state) || [];
            if (peers.length === 0) return DecorationSet.empty;

            const docSize = state.doc.content.size;
            const decos: Decoration[] = [];

            for (const peer of peers) {
              if (!peer.docSelection) continue;
              const rawFrom = Math.max(0, Math.min(docSize, peer.docSelection.from));
              const rawTo = Math.max(0, Math.min(docSize, peer.docSelection.to));
              const from = Math.min(rawFrom, rawTo);
              const to = Math.max(rawFrom, rawTo);

              if (from !== to) {
                decos.push(
                  Decoration.inline(from, to, {
                    class: 'afa-remote-selection',
                    style: `background-color: ${peer.color}33; border-bottom: 2px solid ${peer.color};`,
                  }),
                );
              }

              decos.push(
                Decoration.widget(
                  rawTo,
                  () => {
                    const wrap = document.createElement('span');
                    wrap.className = 'afa-remote-caret relative inline-block w-0 align-baseline select-none pointer-events-none';
                    wrap.style.borderLeft = `2px solid ${peer.color}`;
                    wrap.style.height = '1.15em';
                    wrap.style.marginLeft = '-1px';
                    wrap.style.marginRight = '-1px';

                    const badge = document.createElement('span');
                    badge.textContent = peer.name;
                    badge.style.backgroundColor = peer.color;
                    badge.style.color = '#ffffff';
                    badge.style.position = 'absolute';
                    badge.style.top = '-1.35em';
                    badge.style.left = '-1px';
                    badge.style.fontSize = '10px';
                    badge.style.lineHeight = '1.2';
                    badge.style.fontWeight = '600';
                    badge.style.padding = '1px 5px';
                    badge.style.borderRadius = '4px';
                    badge.style.whiteSpace = 'nowrap';
                    badge.style.zIndex = '20';
                    badge.style.pointerEvents = 'none';
                    wrap.appendChild(badge);
                    return wrap;
                  },
                  { side: 1, key: `caret-${peer.clientId}` },
                ),
              );
            }

            return DecorationSet.create(state.doc, decos);
          },
        },
      }),
    ];
  },
});

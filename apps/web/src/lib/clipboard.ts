import type { ZodType, ZodTypeDef } from 'zod';

// Copy and paste of pokki items (T-049): a JSON envelope under our own type, plus plain text for other
// apps. Clipboard data is untrusted (any page or pokki can write it), so items are checked against
// the studio's schema before use.

export const POKKI_CLIP_TYPE = 'application/x-pokki+json';
export type ClipKind = 'canvas-nodes' | 'slide-elements' | 'board-cards';
type Item = { id: string } & Record<string, unknown>;

export function writeClip(dt: DataTransfer, kind: ClipKind, items: readonly Item[], text: string): void {
  const json = JSON.stringify({ pokki: 1, kind, items });
  dt.setData(POKKI_CLIP_TYPE, json);
  dt.setData('text/plain', text);
}

/** The items of a pokki clip of this kind, each parsed by schema; null when the clipboard holds none. */
export function readClip<T extends { id: string }>(dt: DataTransfer, kind: ClipKind, schema: ZodType<T, ZodTypeDef, unknown>): T[] | null {
  const raw = dt.getData(POKKI_CLIP_TYPE);
  if (!raw) return null;
  let env: unknown;
  try {
    env = JSON.parse(raw);
  } catch {
    return null;
  }
  const e = env as { pokki?: unknown; kind?: unknown; items?: unknown };
  if (!e || e.pokki !== 1 || e.kind !== kind || !Array.isArray(e.items)) return null;
  const items = e.items.slice(0, 200).flatMap((it) => {
    const r = schema.safeParse(it);
    return r.success ? [r.data] : [];
  });
  return items.length ? items : null;
}

/** Copies with fresh ids (unique among `taken`), shifted by dx/dy where items have x/y. */
export function freshCopies<T extends { id: string }>(items: readonly T[], taken: Iterable<string>, dx = 0, dy = 0): T[] {
  const used = new Set(taken);
  const stamp = Date.now().toString(36);
  return items.map((it, i) => {
    let id = `${it.id.replace(/-copy-[a-z0-9]+(-\d+)?$/, '')}-copy-${stamp}`;
    if (used.has(id)) id = `${id}-${i}`;
    used.add(id);
    const copy = { ...structuredClone(it), id } as T & { x?: unknown; y?: unknown };
    if (typeof copy.x === 'number') copy.x += dx;
    if (typeof copy.y === 'number') copy.y += dy;
    return copy;
  });
}

/** Moves the chosen items one place later (dir 1) or earlier (-1) in the list, past unchosen neighbours. */
export function shiftOrder<T extends { id: string }>(list: readonly T[], ids: ReadonlySet<string>, dir: 1 | -1): T[] {
  const out = [...list];
  const order = dir === 1 ? [...out.keys()].reverse() : [...out.keys()];
  for (const i of order) {
    const j = i + dir;
    if (ids.has(out[i]!.id) && j >= 0 && j < out.length && !ids.has(out[j]!.id)) [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

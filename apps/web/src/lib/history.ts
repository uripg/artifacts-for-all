import { useCallback, useRef } from 'react';
import type { EditOp } from '@afa/shared';

// Undo and redo for structured studios (T-047). A step is what one local edit changed, entity by
// entity (by id, in id-keyed collections like canvas nodes); undo turns it into id-addressed ops for
// POST /ops, each guarded by a test op so it never overwrites someone else's newer change.

type Entity = { id: string } & Record<string, unknown>;
type Collections = Record<string, Entity[] | undefined>;
export type Change = { coll: string; id: string; before?: Entity; after?: Entity; index: number };
export type Step = { changes: Change[]; at: number };

const esc = (s: string) => s.replace(/~/g, '~0').replace(/\//g, '~1');

/** JSON equality that ignores key order (undefined fields count as absent). */
export function sameJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === (b as unknown[]).length && a.every((x, i) => sameJson(x, (b as unknown[])[i]));
  const ka = Object.keys(a).filter((k) => (a as Record<string, unknown>)[k] !== undefined);
  const kb = Object.keys(b).filter((k) => (b as Record<string, unknown>)[k] !== undefined);
  return ka.length === kb.length && ka.every((k) => sameJson((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

/** What changed between two states, per entity of the given collections; null when nothing did. */
export function diffStep(prev: unknown, next: unknown, colls: readonly string[], at = Date.now()): Step | null {
  const p = (prev ?? {}) as Collections;
  const n = (next ?? {}) as Collections;
  const changes: Change[] = [];
  for (const coll of colls) {
    const before = p[coll] ?? [];
    const after = n[coll] ?? [];
    // A reorder (a card or slide moved) is recorded as the whole list; conflicts then cover the list.
    const ids = new Set(after.map((e) => e.id));
    const kept = before.filter((e) => ids.has(e.id)).map((e) => e.id);
    const keptAfter = after.filter((e) => kept.includes(e.id)).map((e) => e.id);
    if (kept.join('\u0000') !== keptAfter.join('\u0000')) {
      changes.push({ coll, id: '*', before: before as never, after: after as never, index: 0 });
      continue;
    }
    const byId = new Map(after.map((e, i) => [e.id, { e, i }]));
    before.forEach((b, i) => {
      const a = byId.get(b.id);
      if (!a) changes.push({ coll, id: b.id, before: b, index: i });
      else if (!sameJson(a.e, b)) changes.push({ coll, id: b.id, before: b, after: a.e, index: a.i });
      byId.delete(b.id);
    });
    for (const { e, i } of byId.values()) changes.push({ coll, id: e.id, after: e, index: i });
  }
  return changes.length ? { changes, at } : null;
}

/** Folds a quick follow-up edit of the same entities (a drag, typing) into the previous step. */
export function mergeSteps(older: Step, newer: Step, windowMs = 600): Step | null {
  if (newer.at - older.at > windowMs) return null;
  const key = (c: Change) => `${c.coll}/${c.id}`;
  const a = older.changes.map(key).sort().join('|');
  if (a !== newer.changes.map(key).sort().join('|')) return null;
  // Only a true continuation merges: if anything changed in between (someone else's edit), the
  // newer step starts from a different state and must stay separate.
  const next = (c: Change) => newer.changes.find((x) => key(x) === key(c))!;
  if (!older.changes.every((c) => sameJson(c.after, next(c).before))) return null;
  const changes = older.changes.map((c) => ({ ...c, after: next(c).after, index: next(c).index }));
  return { changes: changes.filter((c) => c.before || c.after), at: newer.at };
}

/**
 * Ops that move `current` from a step's "after" back to its "before" (direction 'undo') or forward
 * again ('redo'). Returns the ids that someone else has changed since; then the step must be skipped.
 */
export function stepOps(step: Step, current: unknown, direction: 'undo' | 'redo'): { ops: EditOp[]; conflicts: string[] } {
  const cur = (current ?? {}) as Collections;
  const ops: EditOp[] = [];
  const conflicts: string[] = [];
  const list = direction === 'undo' ? [...step.changes].reverse() : step.changes;
  const inserts: { c: Change; to: Entity }[] = [];
  const removing = new Set(list.filter((c) => (direction === 'undo' ? !c.before : !c.after)).map((c) => `${c.coll}/${c.id}`));
  for (const c of list) {
    const from = direction === 'undo' ? c.after : c.before;
    const to = direction === 'undo' ? c.before : c.after;
    const whole = c.id === '*';
    const now = whole ? (cur[c.coll] ?? []) : (cur[c.coll] ?? []).find((e) => e.id === c.id);
    if (!sameJson(now, from)) {
      conflicts.push(whole ? c.coll : c.id);
      continue;
    }
    // Removing a canvas node that someone has since connected would leave their edge dangling.
    if (from && !to && c.coll === 'nodes') {
      const dangling = (cur.edges ?? []).find(
        (e) => (e.source === c.id || e.target === c.id) && !removing.has(`edges/${e.id}`),
      );
      if (dangling) {
        conflicts.push(String(dangling.id));
        continue;
      }
    }
    const ptr = whole ? `/${esc(c.coll)}` : `/${esc(c.coll)}/${esc(c.id)}`;
    if (from && to) ops.push({ op: 'test', pointer: ptr, value: from }, { op: 'set', pointer: ptr, value: to });
    else if (from) ops.push({ op: 'test', pointer: ptr, value: from }, { op: 'remove', pointer: ptr });
    else if (to) inserts.push({ c, to });
  }
  // Re-inserts go last, in ascending index order per list, so a multi-item delete comes back in
  // its original order (inserting at a later index first would shift the earlier ones).
  const colls = [...new Set(step.changes.map((c) => c.coll))];
  inserts.sort((x, y) => colls.indexOf(x.c.coll) - colls.indexOf(y.c.coll) || x.c.index - y.c.index);
  const lens = new Map<string, number>();
  for (const { c, to } of inserts) {
    const removed = ops.filter((o) => o.op === 'remove' && o.pointer.startsWith(`/${esc(c.coll)}/`)).length;
    const len = lens.get(c.coll) ?? (cur[c.coll] ?? []).length - removed;
    ops.push({ op: 'insert', pointer: `/${esc(c.coll)}/${c.index <= len ? c.index : '-'}`, value: to });
    lens.set(c.coll, len + 1);
  }
  return { ops, conflicts };
}

const MAX_STEPS = 100;

/**
 * Per-session undo history. record() each local edit; undo()/redo() send the step's ops through
 * apply() (one guarded write) and report skipped steps through onNote. Remote edits are not recorded.
 */
export function useUndoHistory(opts: {
  colls: readonly string[];
  getData: () => unknown;
  apply: (ops: EditOp[], label: string) => Promise<void>;
  onNote: (message: string) => void;
}) {
  const past = useRef<Step[]>([]);
  const future = useRef<Step[]>([]);
  const busy = useRef(false);
  const o = useRef(opts);
  o.current = opts;

  const record = useCallback((prev: unknown, next: unknown) => {
    const step = diffStep(prev, next, o.current.colls);
    if (!step) return;
    const last = past.current[past.current.length - 1];
    const merged = last ? mergeSteps(last, step) : null;
    if (merged && !merged.changes.length) past.current = past.current.slice(0, -1); // added then removed: nothing left
    else if (merged) past.current[past.current.length - 1] = merged;
    else past.current = [...past.current, step].slice(-MAX_STEPS);
    future.current = [];
  }, []);

  const run = useCallback(async (direction: 'undo' | 'redo') => {
    if (busy.current) return;
    const from = direction === 'undo' ? past : future;
    const to = direction === 'undo' ? future : past;
    const step = from.current.pop();
    if (!step) return;
    busy.current = true;
    try {
      const { ops, conflicts } = stepOps(step, o.current.getData(), direction);
      if (conflicts.length) {
        o.current.onNote(`Skipped an ${direction}: someone else changed that since`);
        return;
      }
      if (!ops.length) return;
      await o.current.apply(ops, direction === 'undo' ? 'Undo' : 'Redo');
      to.current.push(step);
    } catch (err) {
      const changed = /has changed|already exists|duplicate id/.test(err instanceof Error ? err.message : '');
      // A conflict drops the step; any other failure (network, auth) keeps it to try again.
      if (!changed) from.current.push(step);
      o.current.onNote(changed ? `Skipped an ${direction}: someone else changed that since` : `Could not ${direction}: ${(err as Error).message}`);
    } finally {
      busy.current = false;
    }
  }, []);

  return { record, undo: useCallback(() => run('undo'), [run]), redo: useCallback(() => run('redo'), [run]) };
}

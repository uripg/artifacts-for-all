// @vitest-environment happy-dom
import { createElement } from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it, vi } from 'vitest';
import { applyEditOps, type EditOp } from '@afa/shared';
import { diffStep, mergeSteps, stepOps, useUndoHistory, type Step } from '../history';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const C = ['pages', 'nodes', 'edges'] as const;
const node = (id: string, x = 0, extra: Record<string, unknown> = {}) => ({ id, kind: 'markdown', x, y: 0, width: 100, height: 80, content: id, ...extra });
const apply = (data: unknown, ops: ReturnType<typeof stepOps>['ops']) => {
  const r = applyEditOps(data, ops);
  if (!r.ok) throw new Error(r.error);
  return r.data;
};

describe('undo history (T-047)', () => {
  it('ten undos then ten redos return to the same state', () => {
    let data: unknown = { pages: [], nodes: [node('a'), node('b')], edges: [] };
    const start = structuredClone(data);
    const steps: Step[] = [];
    const edits = [
      (d: any) => ({ ...d, nodes: d.nodes.map((n: any) => (n.id === 'a' ? { ...n, x: 50 } : n)) }), // move
      (d: any) => ({ ...d, nodes: [...d.nodes, node('c')] }), // add
      (d: any) => ({ ...d, edges: [...d.edges, { id: 'e1', source: 'a', target: 'c' }] }),
      (d: any) => ({ ...d, nodes: d.nodes.map((n: any) => (n.id === 'b' ? { ...n, width: 300 } : n)) }), // resize
      (d: any) => ({ ...d, nodes: d.nodes.map((n: any) => (n.id === 'c' ? { ...n, content: 'hi' } : n)) }), // edit
      (d: any) => ({ ...d, nodes: d.nodes.filter((n: any) => n.id !== 'b') }), // delete from the middle
      (d: any) => ({ ...d, nodes: [...d.nodes, node('d', 9)] }),
      (d: any) => ({ ...d, nodes: d.nodes.map((n: any) => (n.id === 'd' ? { ...n, y: 70 } : n)) }),
      (d: any) => ({ ...d, nodes: d.nodes.filter((n: any) => n.id !== 'c'), edges: [] }), // delete a node and its edge
      (d: any) => ({ ...d, pages: [{ id: 'p1', name: 'P', x: 0, y: 0, width: 10, height: 10 }] }),
    ];
    edits.forEach((f, i) => {
      const next = f(data);
      steps.push(diffStep(data, next, C, i * 10_000)!);
      data = next;
    });
    const end = structuredClone(data);
    for (const s of [...steps].reverse()) data = apply(data, stepOps(s, data, 'undo').ops);
    expect(data).toEqual(start);
    for (const s of steps) data = apply(data, stepOps(s, data, 'redo').ops);
    expect(data).toEqual(end);
  });

  it('skips a step that someone else has changed since, and the server refuses it too', () => {
    const before = { nodes: [node('a')] };
    const after = { nodes: [node('a', 50)] };
    const step = diffStep(before, after, C)!;
    const theirs = { nodes: [node('a', 50, { content: 'their edit' })] };
    const { ops, conflicts } = stepOps(step, theirs, 'undo');
    expect(conflicts).toEqual(['a']);
    expect(ops).toEqual([]);
    // Even if the local view was stale, the guarded ops fail on the server's newer state.
    const guarded = stepOps(step, after, 'undo').ops;
    const r = applyEditOps(theirs, guarded);
    expect(r).toMatchObject({ ok: false, error: '/nodes/a has changed' });
  });

  it('undoes a reorder (a card moved) as the whole list', () => {
    const before = { cards: [node('a'), node('b'), node('c')] };
    const after = { cards: [node('c'), node('a', 5), node('b')] };
    const step = diffStep(before, after, ['cards'])!;
    expect(step.changes).toHaveLength(1);
    expect(apply(after, stepOps(step, after, 'undo').ops)).toEqual(before);
    expect(stepOps(step, { cards: [node('c'), node('a', 5)] }, 'undo').conflicts).toEqual(['cards']);
  });

  it('records nothing for changes outside the tracked collections, and folds a drag into one step', () => {
    expect(diffStep({ nodes: [node('a')], viewport: { x: 0 } }, { nodes: [node('a')], viewport: { x: 9 } }, C)).toBeNull();
    const s1 = diffStep({ nodes: [node('a')] }, { nodes: [node('a', 1)] }, C, 1000)!;
    const s2 = diffStep({ nodes: [node('a', 1)] }, { nodes: [node('a', 2)] }, C, 1200)!;
    const merged = mergeSteps(s1, s2)!;
    expect(merged.changes[0]).toMatchObject({ before: { x: 0 }, after: { x: 2 } });
    expect(mergeSteps(s1, { ...s2, at: 5000 })).toBeNull();
  });

  it('M8 gate: does not merge across someone else\'s edit, restores a multi-delete in order, and refuses to strand an edge', () => {
    // someone renames n between two drag steps: the steps stay separate, so undo only reverts ours
    const a = { nodes: [{ id: 'n', x: 0, title: 'mine' }] };
    const b = { nodes: [{ id: 'n', x: 5, title: 'mine' }] };
    const theirs = { nodes: [{ id: 'n', x: 5, title: 'THEIRS' }] };
    const c = { nodes: [{ id: 'n', x: 9, title: 'THEIRS' }] };
    const s1 = diffStep(a, b, C, 1000)!;
    const s2 = diffStep(theirs, c, C, 1200)!;
    expect(mergeSteps(s1, s2)).toBeNull();
    expect(apply(c, stepOps(s2, c, 'undo').ops)).toEqual(theirs);

    // delete items 0, 2 and 4 of six, then undo: original order
    const six = { nodes: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id })) };
    const left = { nodes: [{ id: 'b' }, { id: 'd' }, { id: 'f' }] };
    const del = diffStep(six, left, C)!;
    expect(apply(left, stepOps(del, left, 'undo').ops)).toEqual(six);
    expect(apply(six, stepOps(del, six, 'redo').ops)).toEqual(left);

    // undoing an added node that someone has since connected is a conflict, not a dangling edge
    const before = { nodes: [{ id: 'a' }], edges: [] };
    const added = { nodes: [{ id: 'a' }, { id: 'b' }], edges: [] };
    const add = diffStep(before, added, C)!;
    const linked = { ...added, edges: [{ id: 'e1', source: 'a', target: 'b' }] };
    expect(stepOps(add, linked, 'undo')).toEqual({ ops: [], conflicts: ['e1'] });
  });

  it('covers every field of any type: plain fields, files by path, view state left out', () => {
    // a form: mode is a plain field, fields by id
    const d0 = { mode: 'poll', fields: [{ id: 'n1', label: 'a' }] };
    const d1 = { ...d0, mode: 'form', fields: [{ id: 'n1', label: 'b' }] };
    const s = diffStep(d0, d1, '*')!;
    expect(s.changes.map((c) => `${c.coll}/${c.id}`).sort()).toEqual(['fields/n1', 'mode/*']);
    expect(apply(d1, stepOps(s, d1, 'undo').ops)).toEqual(d0);
    expect(apply(d0, stepOps(s, d0, 'redo').ops)).toEqual(d1);
    // an app: files keyed by path; the active preset is view state
    const a0 = { files: [{ path: 'index.html', language: 'html', content: 'a' }], entryFile: 'index.html', activePresetId: 'p1' };
    const a1 = { ...a0, files: [...a0.files, { path: 'x.css', language: 'css', content: 'b' }], activePresetId: 'p2' };
    const sa = diffStep(a0, a1, '*')!;
    expect(sa.changes.map((c) => `${c.coll}/${c.id}`)).toEqual(['files/x.css']);
    expect(apply(a1, stepOps(sa, a1, 'undo').ops)).toEqual({ ...a0, activePresetId: 'p2' });
    // a review summary typed while someone else changed it: skipped, not overwritten
    const r0 = { summary: 'a', status: 'draft' };
    const sr = diffStep(r0, { ...r0, summary: 'ab' }, '*')!;
    expect(stepOps(sr, { ...r0, summary: 'THEIRS' }, 'undo').conflicts).toEqual(['summary']);
    // a field that did not exist before is removed again; falsy values still count
    const f0 = { fields: [], closed: false };
    const f1 = { fields: [], closed: true, submitLabel: '' };
    const sf = diffStep(f0, f1, '*')!;
    expect(apply(f1, stepOps(sf, f1, 'undo').ops)).toEqual(f0);
  });
});

describe('undo history hook ordering', () => {
  // apply() waits until release(), so the test can edit while an undo or redo is in flight.
  async function setup() {
    let data: Record<string, unknown> = { a: 0, b: 0, c: 0 };
    let release = () => {};
    const apply = vi.fn((ops: EditOp[]) => new Promise<void>((done) => {
      release = () => {
        data = apply_(data, ops) as Record<string, unknown>;
        done();
      };
    }));
    const apply_ = (d: unknown, ops: EditOp[]) => {
      const r = applyEditOps(d, ops);
      if (!r.ok) throw new Error(r.error);
      return r.data;
    };
    let h!: ReturnType<typeof useUndoHistory>;
    const Probe = () => {
      h = useUndoHistory({ colls: '*', getData: () => data, apply, onNote: () => {} });
      return null;
    };
    const root = createRoot(document.createElement('div'));
    await act(async () => root.render(createElement(Probe)));
    const edit = (k: string) => {
      const next = { ...data, [k]: 1 };
      h.record(data, next);
      data = next;
    };
    return { h: () => h, edit, apply, release: () => release(), data: () => data };
  }

  it('an edit made while an undo is in flight keeps redo empty and stays undoable', async () => {
    const t = await setup();
    t.edit('a');
    t.edit('b');
    const undo = t.h().undo();
    t.edit('c'); // lands while the undo of b is still in flight
    t.release();
    await undo;
    await t.h().redo();
    expect(t.apply).toHaveBeenCalledTimes(1); // nothing stale to redo
    const next = t.h().undo();
    expect(t.apply.mock.calls[1]![0].some((op) => op.pointer === '/c')).toBe(true);
    t.release();
    await next;
    expect(t.data()).toEqual({ a: 1, b: 0, c: 0 });
  });

  it('reset() drops both stacks, also a redo that was in flight', async () => {
    const t = await setup();
    t.edit('a');
    t.edit('b');
    const undo = t.h().undo();
    t.release();
    await undo;
    const redo = t.h().redo();
    t.h().reset();
    t.release();
    await redo;
    await t.h().undo();
    await t.h().redo();
    expect(t.apply).toHaveBeenCalledTimes(2);
  });
});

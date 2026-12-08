import { describe, expect, it } from 'vitest';
import { applyEditOps, OpsRequestSchema, opsPayloadError } from '../index.js';

describe('edit ops (re-check findings)', () => {
  it('finds an item by its id before reading the segment as a position', () => {
    const data = { cards: [{ id: '2', t: 'b' }, { id: '1', t: 'a' }] };
    const r = applyEditOps(data, [
      { op: 'test', pointer: '/cards/1', value: { id: '1', t: 'a' } },
      { op: 'set', pointer: '/cards/1/t', value: 'A' },
    ]);
    expect(r.ok && r.data).toEqual({ cards: [{ id: '2', t: 'b' }, { id: '1', t: 'A' }] });
    // still a position when no id matches
    const p = applyEditOps({ list: [{ id: 'x' }, { id: 'y' }] }, [{ op: 'remove', pointer: '/list/0' }]);
    expect(p.ok && p.data).toEqual({ list: [{ id: 'y' }] });
  });

  it('names the op in a rejected payload', () => {
    const parsed = OpsRequestSchema.safeParse({ ops: [{ op: 'remove', pointer: '/a' }, { op: 'bogus' }] });
    expect(parsed.success).toBe(false);
    if (!parsed.success) expect(opsPayloadError(parsed.error)).toMatchObject({ opIndex: 1, error: expect.stringMatching(/^Invalid ops payload \(op 1: /) });
  });
});

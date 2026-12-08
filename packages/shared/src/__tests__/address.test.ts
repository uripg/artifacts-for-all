import { describe, expect, it } from 'vitest';
import { formatAddress, parseAddress, resolvePrefix } from '../index.js';

const ID = '3f2b8a52-1c4e-4d7a-9b1f-0a2c3d4e5f60';

describe('addresses', () => {
  it.each([
    [ID, { ids: [ID] }],
    ['3f2b', { ids: ['3f2b'] }],
    ['3f2b/9c1d', { ids: ['3f2b', '9c1d'] }],
    ['#page-p1', { ids: [], anchor: { kind: 'page', key: 'p1' } }],
    ['3f2b#node-n1', { ids: ['3f2b'], anchor: { kind: 'node', key: 'n1' } }],
    ['3f2b/9c1d#card-c-2', { ids: ['3f2b', '9c1d'], anchor: { kind: 'card', key: 'c-2' } }],
    ['3f2b#file-src/app.ts:L12-L30', { ids: ['3f2b'], anchor: { kind: 'file', key: 'src/app.ts' }, lines: { start: 12, end: 30 } }],
    ['3f2b#file-index.html:L7', { ids: ['3f2b'], anchor: { kind: 'file', key: 'index.html' }, lines: { start: 7, end: 7 } }],
    ['3f2b#sheet-s1!B4', { ids: ['3f2b'], anchor: { kind: 'sheet', key: 's1' }, cell: 'B4' }],
    ['3f2b#sheet-s1!B4:C9', { ids: ['3f2b'], anchor: { kind: 'sheet', key: 's1' }, cell: 'B4:C9' }],
    ['3f2b:L3-L9', { ids: ['3f2b'], lines: { start: 3, end: 9 } }],
  ])('round-trips %s', (text, parsed) => {
    expect(parseAddress(text)).toEqual(parsed);
    expect(formatAddress(parseAddress(text))).toBe(text);
  });

  it('accepts agent-view {#kind-key} addresses and lower-cases ids', () => {
    expect(formatAddress(parseAddress('3F2B{#card-c2}'))).toBe('3f2b#card-c2');
    expect(parseAddress('3f2b#sheet-s1!b4').cell).toBe('B4');
  });

  it.each(['xyz', 'ab', '#nokind', '3f2b:L5-L2', '3f2b#node-n1!B4', '', '3f2b/zz'])('rejects %j', (bad) => {
    expect(() => parseAddress(bad)).toThrow();
  });
});

describe('prefix resolution', () => {
  const mine = [ID, '3f2c0000-0000-4000-8000-000000000000', '9c1d0000-0000-4000-8000-000000000000'];
  it('passes full ids through and resolves a unique prefix', () => {
    expect(resolvePrefix(ID.toUpperCase(), [])).toEqual({ id: ID });
    expect(resolvePrefix('9c1d', mine)).toEqual({ id: mine[2] });
    expect(resolvePrefix('3f2b8', mine)).toEqual({ id: ID });
  });
  it('errors with the candidates when ambiguous, and when nothing or too little matches', () => {
    expect(resolvePrefix('3f2', mine)).toMatchObject({ error: expect.stringContaining('too short') });
    const amb = resolvePrefix('3f2b', [...mine, '3f2b9999-0000-4000-8000-000000000000']);
    expect(amb).toMatchObject({ error: expect.stringContaining('matches 2 pokkis'), matches: [ID, '3f2b9999-0000-4000-8000-000000000000'] });
    expect(resolvePrefix('aaaa', mine)).toMatchObject({ error: expect.stringContaining('No pokki of yours'), matches: [] });
  });
});

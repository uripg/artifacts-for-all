// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import { normalizeDeviceCode } from '../CliAuthPage';
import { takeFlag } from '../DashboardPage';

describe('normalizeDeviceCode', () => {
  it('accepts the XXXX-XXXX form the worker issues, however it was typed', () => {
    expect(normalizeDeviceCode('abcd-2345')).toBe('ABCD-2345');
    expect(normalizeDeviceCode(' ABCD2345 ')).toBe('ABCD-2345');
    expect(normalizeDeviceCode('ab cd 23 45')).toBe('ABCD-2345');
  });

  it('rejects codes the worker can never issue', () => {
    expect(normalizeDeviceCode('')).toBeNull();
    expect(normalizeDeviceCode('ABCD-234')).toBeNull();
    expect(normalizeDeviceCode('ABCD-23450')).toBeNull();
    // 0, 1, I and O are left out of the alphabet.
    expect(normalizeDeviceCode('ABCD-0I1O')).toBeNull();
  });
});

describe('takeFlag', () => {
  it('strips ?upgraded=1 and keeps the other params', () => {
    expect(takeFlag('?workspace=w1&upgraded=1', 'upgraded')).toEqual({ on: true, search: '?workspace=w1' });
    expect(takeFlag('?upgraded=1', 'upgraded')).toEqual({ on: true, search: '' });
  });

  it('is off when the flag is missing', () => {
    expect(takeFlag('?workspace=w1', 'upgraded')).toEqual({ on: false, search: '?workspace=w1' });
    expect(takeFlag('', 'upgraded')).toEqual({ on: false, search: '' });
  });
});

import { describe, expect, it } from 'vitest';
import { sandboxKey } from '../keyBridge';

const SANDBOX = 'https://sandbox.pokki.me';
const msg = (data: unknown, origin: string, source: unknown) => ({ data, origin, source }) as MessageEvent;
const key = (key: string, extra: Record<string, unknown> = {}) => ({ source: 'afa-app-sandbox', kind: 'key', key, code: '', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...extra });

describe('sandbox key bridge, host side (T-046)', () => {
  it('accepts allowed keys only from our sandbox frames, and ignores every other origin', () => {
    const ours = { src: `${SANDBOX}/render/x/y`, contentWindow: {} } as HTMLIFrameElement;
    const theirs = { src: 'https://evil.example/frame', contentWindow: {} } as HTMLIFrameElement;
    const frames = [ours, theirs];

    expect(sandboxKey(msg(key('Escape'), 'null', ours.contentWindow), SANDBOX, frames, ours)?.key).toBe('Escape');
    expect(sandboxKey(msg(key('z', { metaKey: true }), SANDBOX, ours.contentWindow), SANDBOX, frames, ours)?.key).toBe('z');
    expect(sandboxKey(msg(key('Escape'), 'https://evil.example', ours.contentWindow), SANDBOX, frames, ours)).toBeNull();
    expect(sandboxKey(msg(key('Escape'), 'null', theirs.contentWindow), SANDBOX, frames, ours)).toBeNull();
    expect(sandboxKey(msg(key('Escape'), 'null', {}), SANDBOX, frames, ours)).toBeNull();
    // A frame cannot smuggle keys past the allow-list.
    expect(sandboxKey(msg(key('Delete'), 'null', ours.contentWindow), SANDBOX, frames, ours)).toBeNull();
    // Only while that frame holds focus: fake keys posted while the person works on the host are ignored.
    expect(sandboxKey(msg(key('z', { ctrlKey: true }), 'null', ours.contentWindow), SANDBOX, frames, null)).toBeNull();
    expect(sandboxKey(msg(key('z', { ctrlKey: true }), 'null', ours.contentWindow), SANDBOX, frames, theirs)).toBeNull();
    expect(sandboxKey(msg({ ...key('Escape'), kind: 'rpc' }, 'null', ours.contentWindow), SANDBOX, frames, ours)).toBeNull();
  });
});

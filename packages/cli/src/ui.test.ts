import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bytesPair, confirmMode, errorScreen, expiryText, isStyled, meter, width } from './ui.ts';

test('destructive commands need --yes without a terminal', () => {
  assert.equal(confirmMode({ yes: true }, { isTTY: false }), 'go');
  assert.equal(confirmMode({}, { isTTY: false }), 'refuse');
  assert.equal(confirmMode({ yes: 'no' }, { isTTY: false }), 'refuse');
  assert.equal(confirmMode({}, { isTTY: true }), 'ask');
});

test('styled only for a person at a terminal', () => {
  assert.equal(isStyled({ isTTY: true }, ['node', 'pokki'], {}), true);
  assert.equal(isStyled({ isTTY: false }, ['node', 'pokki'], {}), false);
  assert.equal(isStyled({ isTTY: true }, ['node', 'pokki', 'list', '--json'], {}), false);
  assert.equal(isStyled({ isTTY: true }, ['node', 'pokki'], { NO_COLOR: '1' }), false);
  assert.equal(isStyled({ isTTY: true }, ['node', 'pokki'], { CI: 'true' }), false);
});

test('meter is 30 cells and shows any use', () => {
  assert.equal(width(meter(23, 150)), 30);
  assert.equal(width(meter(1, 2000)).valueOf(), 30);
  assert.match(meter(1, 2000), /●/);
  assert.equal(width(meter(999, 10)), 30);
});

test('storage pair is in the unit of the limit', () => {
  assert.equal(bytesPair(1.2 * 1024 ** 3, 5 * 1024 ** 3), '1.2 / 5 GB');
  assert.equal(bytesPair(0, 50 * 1024 ** 3), '0 / 50 GB');
});

test('expiry is whole days rounded up, then "expired"', () => {
  const day = 86_400_000;
  assert.equal(expiryText(3 * day, 0), '3d');
  assert.equal(expiryText(2.1 * day, 0), '3d');
  assert.equal(expiryText(1000, 0), '1d');
  assert.equal(expiryText(0, 0), 'expired');
  assert.equal(expiryText(-5 * day, 0), 'expired');
});

test('errors name the next command', () => {
  const plain = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '');
  assert.match(plain(errorScreen({ message: 'Not signed in. Run `pokki login` first.' }, ['whoami'])), /SIGNED OUT[\s\S]*fix: pokki login/);
  const conflict = plain(errorScreen({ message: 'conflict: x', code: 'VERSION_CONFLICT', data: { version: 9 } }, ['push', '3f2b8a52-aaaa', '--base', '7']));
  assert.match(conflict, /since v7 \(now v9\)/);
  assert.match(conflict, /pokki get 3f2b8a52 --since 7/);
  assert.match(plain(errorScreen({ message: 'find text matches 3 times; pass --all' }, ['patch'])), /3 MATCHES[\s\S]*all three: add --all/);
});

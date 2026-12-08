import assert from 'node:assert/strict';
import { test } from 'node:test';
import { backoffMs, devicePollStep, intervalSeconds } from './poll.ts';

test('device poll: pending waits, approved signs in, blips retry', () => {
  assert.deepEqual(devicePollStep(200, { status: 'pending' }), { next: 'wait' });
  assert.equal(devicePollStep(200, { status: 'approved', token: 't' }).next, 'approved');
  assert.equal(devicePollStep(503, undefined).next, 'retry');
  assert.equal(devicePollStep(429, { error: 'slow' }).next, 'retry');
  assert.equal(devicePollStep(200, undefined).next, 'retry');
});

test('device poll: terminal answers stop with a clear message', () => {
  const msg = (s: ReturnType<typeof devicePollStep>) => (s.next === 'fail' ? s.message : s.next);
  assert.match(msg(devicePollStep(410, { status: 'consumed' })), /already used/);
  assert.match(msg(devicePollStep(410, { status: 'expired' })), /expired/);
  assert.match(msg(devicePollStep(410, undefined)), /expired/);
  assert.match(msg(devicePollStep(200, { status: 'denied' })), /denied/);
  assert.match(msg(devicePollStep(200, { status: 'approved' })), /no token/);
  assert.match(msg(devicePollStep(400, { error: 'Missing deviceCode' })), /Missing deviceCode/);
  assert.match(msg(devicePollStep(200, { status: 'weird' })), /Unexpected/);
});

test('watch --tree interval must be a number of seconds, 1 or more', () => {
  assert.equal(intervalSeconds(undefined), 5);
  assert.equal(intervalSeconds('2.5'), 2.5);
  for (const bad of ['0', 'abc', '-3', '0.5']) assert.throws(() => intervalSeconds(bad), /1 or more/);
});

test('backoff doubles to a 30s cap', () => {
  assert.deepEqual([0, 1, 2, 3, 5, 9].map(backoffMs), [2000, 2000, 4000, 8000, 30_000, 30_000]);
});

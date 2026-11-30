import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newRound, nextPad, advance, hitPad, pauseRound, resumeRound } from '../dist/arcade-state.js';

test('a signal scores once and moves to a different valid pad', () => {
  const round = newRound(0, false, () => 0);
  assert.equal(hitPad(round, 4, 10).score, 0);
  const hit = hitPad(round, 0, 20, () => 0);
  assert.equal(hit.score, 1);
  assert.notEqual(hit.target, 0);
  assert.equal(hitPad(hit, 0, 21).score, 1);
  for (let pad = 0; pad < 9; pad++) {
    for (let pick = 0; pick < 8; pick++) {
      const next = nextPad(pad, () => pick / 8);
      assert.ok(next >= 0 && next <= 8);
      assert.notEqual(next, pad);
    }
  }
});

test('the monotonic deadline blocks a late score even before a timer tick', () => {
  const round = newRound(100, false, () => 0);
  assert.equal(advance(round, 20099).phase, 'running');
  const late = hitPad(round, 0, 20100);
  assert.equal(late.phase, 'finished');
  assert.equal(late.remaining, 0);
  assert.equal(late.score, 0);
});

test('pausing preserves the remainder and blocks scoring', () => {
  const round = newRound(100, false, () => 0);
  const paused = pauseRound(round, 5100);
  assert.equal(paused.phase, 'paused');
  assert.equal(paused.remaining, 15000);
  assert.equal(hitPad(paused, 0, 100000).score, 0);
  const resumed = resumeRound(paused, 100000);
  assert.equal(resumed.deadline, 115000);
  assert.equal(advance(resumed, 114999).phase, 'running');
  assert.equal(advance(resumed, 115000).phase, 'finished');
});

test('practice remains untimed and can pause and resume', () => {
  const round = newRound(0, true, () => .5);
  const advanced = advance(round, 1000000);
  assert.equal(advanced.phase, 'running');
  assert.equal(hitPad(advanced, 4, 1000000, () => 0).score, 1);
  assert.equal(resumeRound(pauseRound(advanced, 1000000), 2000000).phase, 'running');
});

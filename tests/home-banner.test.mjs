import test from 'node:test';
import assert from 'node:assert/strict';
import { cursorPose, createMoonwalkEgg } from '../dist/home-banner.js';

test('a cursor in front keeps the walker facing right and tracks vertical position', () => {
  const up = cursorPose(300, 70);
  const down = cursorPose(300, 190);
  assert.equal(up.facing, 1);
  assert.equal(down.facing, 1);
  assert.ok(up.pitch < 0);
  assert.ok(down.pitch > 0);
});

test('head tracking continues after the walker turns to face a cursor behind', () => {
  const up = cursorPose(100, 70);
  const down = cursorPose(100, 190, up.facing);
  assert.equal(up.facing, -1);
  assert.equal(down.facing, -1);
  assert.ok(up.pitch < 0);
  assert.ok(down.pitch > 0);
  assert.equal(up.pitch, cursorPose(300, 70).pitch);
});

test('the turn buffer holds the previous direction and pitch stays within a natural range', () => {
  assert.equal(cursorPose(200, 100, 1).facing, 1);
  assert.equal(cursorPose(200, 100, -1).facing, -1);
  assert.equal(cursorPose(220, 134, -1).facing, 1);
  assert.equal(cursorPose(180, 134, 1).facing, -1);
  assert.ok(Math.abs(cursorPose(200, -10000).pitch) <= 0.42);
  assert.ok(Math.abs(cursorPose(200, 10000, -1).pitch) <= 0.42);
});

test('the moonwalk needs five continuous seconds and turning forward resets the hold', () => {
  const egg = createMoonwalkEgg();
  assert.equal(egg(10, false), '');
  assert.equal(egg(4.9, true), '');
  assert.equal(egg(0.1, false), '');
  assert.equal(egg(4.9, true), '');
  assert.equal(egg(0.1, true), 'hee hee');
});

test('continued moonwalking cycles through different brief ad-libs with quiet gaps', () => {
  const egg = createMoonwalkEgg();
  assert.equal(egg(5, true), 'hee hee');
  assert.equal(egg(1, true), 'hee hee');
  assert.equal(egg(1, true), '');
  assert.equal(egg(5.9, true), '');
  assert.equal(egg(0.2, true), 'shamone!');
  assert.equal(egg(8, true), 'ow!');
  assert.equal(egg(8, true), 'woo!');
  assert.equal(egg(8, true), 'hee hee');
});

test('turning forward dismisses a bubble and the next streak still needs a full hold', () => {
  const egg = createMoonwalkEgg();
  assert.equal(egg(5, true), 'hee hee');
  assert.equal(egg(0.5, false), '');
  assert.equal(egg(4.9, true), '');
  assert.equal(egg(0.1, true), '');
  assert.equal(egg(2.5, true), 'shamone!');
});

test('paused time does not advance the hold, bubble or repeat interval', () => {
  const egg = createMoonwalkEgg();
  assert.equal(egg(4, true), '');
  assert.equal(egg(0, true), '');
  assert.equal(egg(1, true), 'hee hee');
  assert.equal(egg(0, true), 'hee hee');
  assert.equal(egg(2, true), '');
  assert.equal(egg(0, true), '');
  assert.equal(egg(6, true), 'shamone!');
});

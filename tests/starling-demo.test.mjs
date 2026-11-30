import test from 'node:test';
import assert from 'node:assert/strict';
import { createStarlingExample } from '../dist/starling-demo.js';

test('the example starts on Hooks and prefers the final complete take', () => {
  const example = createStarlingExample();
  assert.equal(example.view.mode, 'hooks');
  assert.equal(example.view.step, 0);
  assert.equal(example.view.take, 3);
});
test('a manual complete take and trim choice survive through the WAV handoff', () => {
  const example = createStarlingExample();
  example.move(1); example.chooseTake(2); example.move(1); example.toggleTrim(); example.move(1);
  assert.equal(example.view.output, 'WAV');
  assert.equal(example.view.take, 2);
  assert.equal(example.view.duration, 4.8);
  example.toggleTrim();
  assert.equal(example.view.duration, 3.2);
});
test('an incomplete sample cannot replace the complete take', () => {
  const example = createStarlingExample();
  example.chooseTake(1); assert.equal(example.view.take, 3);
});
test('navigation is bounded and restarting retains the chosen workflow', () => {
  const example = createStarlingExample();
  example.move(-1); assert.equal(example.view.step, 0);
  example.selectMode('tours'); example.move(10);
  assert.equal(example.view.step, 3); assert.equal(example.view.output, 'RPP');
  assert.equal(example.view.next, undefined);
  example.reset(); assert.equal(example.view.mode, 'tours'); assert.equal(example.view.step, 0);
});
test('switching workflows resets the example and rejects unknown modes', () => {
  const example = createStarlingExample();
  example.chooseTake(2); example.toggleTrim(); example.move(2); example.selectMode('tours');
  assert.equal(example.view.step, 0); assert.equal(example.view.take, 3); assert.equal(example.view.trimmed, true);
  example.selectMode('other'); assert.equal(example.view.mode, 'tours');
  example.move(3); example.selectMode('hooks'); assert.equal(example.view.output, 'WAV'); assert.equal(example.view.step, 0);
});

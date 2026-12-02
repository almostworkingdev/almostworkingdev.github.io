import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { STEPS, CHAPTERS, createWalkthrough } from '../gym-walkthrough.js';

test('every step has a screenshot on disk', () => {
  for (const step of STEPS) assert.ok(existsSync(new URL('../assets/gym-buddy/' + step.image + '.webp', import.meta.url)), step.image);
});
test('chapters keep the order a person goes through the app', () => {
  assert.deepEqual(CHAPTERS, ['Setup', 'Home', 'Train', 'Food', 'Progress', 'Goal']);
});
test('navigation stays inside the tour', () => {
  const tour = createWalkthrough();
  tour.move(-1); assert.equal(tour.view.index, 0); assert.equal(tour.view.first, true);
  tour.go(999); assert.equal(tour.view.index, STEPS.length - 1); assert.equal(tour.view.last, true);
  tour.go(1.5); assert.equal(tour.view.index, STEPS.length - 1);
});
test('a chapter jumps to its first screen and ignores unknown names', () => {
  const tour = createWalkthrough();
  tour.chapter('Food'); assert.equal(tour.view.chapter, 'Food'); assert.equal(STEPS[tour.view.index - 1].chapter, 'Train');
  tour.chapter('Nope'); assert.equal(tour.view.chapter, 'Food');
});

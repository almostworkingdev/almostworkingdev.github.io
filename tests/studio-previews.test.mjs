import test from 'node:test';
import assert from 'node:assert/strict';
import { previewPosition, nextPreviewIndex } from '../dist/studio-previews.js';

test('scrubbing maps the waveform bounds and clamps a pointer outside the art', () => {
  const rect = { left: 120, width: 200 };
  assert.equal(previewPosition(120, rect), 0);
  assert.equal(previewPosition(220, rect), 50);
  assert.equal(previewPosition(320, rect), 100);
  assert.equal(previewPosition(-100, rect), 0);
  assert.equal(previewPosition(900, rect), 100);
});
test('a temporarily hidden waveform keeps a safe centre position', () => {
  assert.equal(previewPosition(120, { left: 120, width: 0 }), 50);
});
test('sentence, beat and field buttons loop through their displayed samples', () => {
  let index = 0;
  index = nextPreviewIndex(index, 3); assert.equal(index, 1);
  index = nextPreviewIndex(index, 3); assert.equal(index, 2);
  index = nextPreviewIndex(index, 3); assert.equal(index, 0);
  assert.equal(nextPreviewIndex(0, 1), 0);
  assert.equal(nextPreviewIndex(0, 0), 0);
});

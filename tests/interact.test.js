const test = require('node:test'); const assert = require('node:assert');
const { nearestIndex, progress } = require('../js/interact.js');
test('nearestIndex exact hit', () => assert.strictEqual(nearestIndex([0, 1, 2, 3], 2), 2));
test('nearestIndex picks nearer between points', () => {
  assert.strictEqual(nearestIndex([0, 10, 20], 4), 0);
  assert.strictEqual(nearestIndex([0, 10, 20], 6), 1);
});
test('nearestIndex clamps ends', () => {
  assert.strictEqual(nearestIndex([5, 6, 7], -100), 0);
  assert.strictEqual(nearestIndex([5, 6, 7], 100), 2);
});
test('nearestIndex empty', () => { assert.strictEqual(nearestIndex([], 1), -1); assert.strictEqual(nearestIndex(null, 1), -1); });
test('progress top, bottom, clamp, zero', () => {
  assert.strictEqual(progress(0, 2000, 800), 0);
  assert.strictEqual(progress(1200, 2000, 800), 1);
  assert.strictEqual(progress(600, 2000, 800), 0.5);
  assert.strictEqual(progress(5000, 2000, 800), 1);
  assert.strictEqual(progress(-50, 2000, 800), 0);
  assert.strictEqual(progress(0, 800, 800), 0);
  assert.strictEqual(progress(0, 0, 800), 0);
});

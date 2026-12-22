// Unit tests for the picture comparison behind app/tools/page_shots.py (app/tools/pixel_diff.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOLERANCE, diffPixels } from '../tools/pixel_diff.mjs';

const plain = (width: number, height: number, value = 100) => {
  const data = new Uint8ClampedArray(width * height * 4).fill(value);
  for (let i = 3; i < data.length; i += 4) data[i] = 255;
  return { width, height, data };
};
const isRed = (p: { width: number; data: Uint8ClampedArray }, x: number, y: number) => p.data[(y * p.width + x) * 4 + 1] === 0;

test('two equal pictures have no changed pixel', () => {
  const { changed, total, picture } = diffPixels(plain(4, 3), plain(4, 3));
  assert.deepEqual([changed, total], [0, 12]);
  assert.deepEqual([picture.width, picture.height], [4, 3]);
});

test('a changed pixel is counted once and drawn in red at its own place', () => {
  const after = plain(4, 3);
  after.data.set([0, 0, 0], (2 * 4 + 1) * 4); // x 1, y 2
  const { changed, picture } = diffPixels(plain(4, 3), after);
  assert.equal(changed, 1);
  assert.equal(isRed(picture, 1, 2), true);
  assert.equal(isRed(picture, 2, 1), false);
});

test('a difference counts only when it is larger than the tolerance', () => {
  assert.equal(diffPixels(plain(2, 2, 100), plain(2, 2, 100 + TOLERANCE)).changed, 0);
  assert.equal(diffPixels(plain(2, 2, 100), plain(2, 2, 100 + TOLERANCE + 1)).changed, 4);
});

test('the part by which one page is longer counts as changed, in both directions', () => {
  const longer = diffPixels(plain(4, 3), plain(4, 5));
  assert.deepEqual([longer.changed, longer.total], [8, 20]);
  assert.equal(isRed(longer.picture, 0, 3), true);
  assert.deepEqual(diffPixels(plain(4, 5), plain(4, 3)).changed, 8);
});

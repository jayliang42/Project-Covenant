// Steps between the stops of a scene, and the names in the view from above.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { covers, spread, stopAfter, stopBefore } from '../src/scripts/scene-steps.ts';

test('back passes over a stop that the reader has left out', () => {
  assert.equal(stopBefore(6, new Set([5])), 4);
  assert.equal(stopBefore(6, new Set()), 5);
  assert.equal(stopBefore(5, new Set([5])), 4);
  assert.equal(stopBefore(1, new Set([0])), -1);
  assert.equal(stopBefore(0, new Set()), -1);
});

test('go on passes over a stop that the reader has left out', () => {
  assert.equal(stopAfter(4, new Set([5])), 6);
  assert.equal(stopAfter(4, new Set()), 5);
  assert.equal(stopAfter(5, new Set([5])), 6);
  assert.equal(stopAfter(3, new Set([4, 5])), 6);
});

test('names that are clear stay where they are', () => {
  const names = [{ x: 4, y: 80, w: 100, h: 36 }, { x: 200, y: 90, w: 100, h: 36 }];
  assert.deepEqual(spread(names, [{ x: 150, y: 100, r: 10 }, { x: 160, y: 130, r: 4 }], 60, 400), names);
});

test('names move off each other and off the places on the map', () => {
  const names = [{ x: 4, y: 80, w: 150, h: 40 }, { x: 140, y: 84, w: 150, h: 36 }, { x: 180, y: 150, w: 130, h: 36 }];
  const places = [{ x: 60, y: 90, r: 12 }, { x: 100, y: 140, r: 4 }, { x: 240, y: 160, r: 12 }];
  const out = spread(names, places, 60, 400);
  out.forEach((a, i) => {
    assert.ok(a.y >= 60 && a.y + a.h <= 400);
    assert.ok(places.every((p) => !covers(a, p)));
    assert.ok(out.slice(i + 1).every((b) => a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y));
  });
});

test('the names are put so that no line runs through the place of another name', () => {
  // three places close together near the right edge, the lowest one with a ring
  const names = [{ x: 330, y: 280, w: 56, h: 36 }, { x: 266, y: 324, w: 120, h: 36 }, { x: 296, y: 368, w: 90, h: 36 }];
  const places = [{ x: 245, y: 322, r: 4 }, { x: 252, y: 328, r: 4 }, { x: 272, y: 357, r: 19 }];
  const out = spread(names, places, 62, 600);
  assert.ok(out[1].y + out[1].h < 357 && out[2].y > 357, 'the second name goes above the ring, the third below it');
});

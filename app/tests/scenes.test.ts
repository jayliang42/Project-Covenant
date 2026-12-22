import { readFileSync, readdirSync } from 'node:fs';
// Walk-through scenes: text joined with the scripture lock, and the link from a lesson to a stop.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScenes, sceneForLesson } from '../src/lib/scenes.mjs';

test('every stop has its verses in both languages', () => {
  for (const scene of loadScenes()) {
    assert.ok(scene.stations.length > 1, scene.slug);
    for (const s of scene.stations) for (const v of s.verses) assert.ok(v.zh && v.en && v.ref, `${scene.slug}.${s.id}`);
  }
});

test('a lesson opens the scene at its own stop', () => {
  const link = sceneForLesson('deeper/385-the-ark-thread');
  assert.equal(link?.scene.slug, 'tabernacle');
  assert.equal(link?.station.id, 'ark');
  assert.equal(sceneForLesson('deeper/none'), undefined);
});

// Both mistakes look right in a software renderer and wrong on a phone.
test('scene shaders avoid what the GLSL rules leave undefined', () => {
  const dir = new URL('../src/scripts/scenes/', import.meta.url);
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.js'))) {
    const code = readFileSync(new URL(file, dir), 'utf8');
    for (const [all, a, b] of code.matchAll(/\bsmoothstep\(\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,/g)) {
      assert.ok(Number(a) < Number(b), `${file}: ${all} needs the smaller edge first`);
    }
    const parts = code.split(/\nexport (?:function|class|const) /);
    for (const part of parts.filter((x) => x.includes('gl_PointCoord'))) {
      assert.match(part, /new T\.Points\(/, `${file}: gl_PointCoord only has a value in T.Points`);
    }
  }
});

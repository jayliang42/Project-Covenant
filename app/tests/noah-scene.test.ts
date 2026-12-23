// The Noah's ark scene: its numbers, its stops and its see-through layers. The drawing itself is checked by eye.
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScenes } from '../src/lib/scenes.mjs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const code = read('../src/scripts/scenes/noah.js');
const number = (name: string) => Number(code.match(new RegExp(`\\b${name} = (-?[\\d.]+)`))?.[1]);

test('the drawn stops are the written stops, in the same order', () => {
  const names = [...code.match(/const NAMES = \[([^\]]+)\]/)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.deepEqual(names, loadScenes().find((s) => s.engine === 'noah')?.stations.map((s) => s.id));
  assert.deepEqual([...read('../src/scripts/scenes/noah.d.ts').match(/type SceneName = ([^;]+);/)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]), names);
  assert.match(read('../src/scripts/scene-page.ts'), /noah: \(\) => import\('\.\/scenes\/noah\.js'\)/, 'the scene loads only when its page asks for it');
});

test('the ark keeps the measures of Genesis 6:15: 300 by 50 by 30 cubits', () => {
  const cubit = 0.45;
  assert.equal(number('HALF') * 2, 300 * cubit);
  assert.equal(number('BEAM') * 2, 50 * cubit);
  assert.equal(number('RIDGE'), 30 * cubit);
  assert.ok(Math.abs(number('EAVE') - number('WALL') - cubit) < 1e-9, 'one cubit is open under the roof (6:16)');
  assert.equal(code.match(/const DECKS = \[([^\]]+)\]/)![1].split(',').length, 3);
  assert.equal([...code.match(/const EIGHT = \[(.+)\];/)![1].matchAll(/\['/g)].length, 8);
});

// A layer whose edge does not fade to nothing shows as a hard square on some phones. EDGE marks each fade, so that it can be switched off and looked at.
test('every see-through layer of this scene marks its edge', () => {
  const layers = code.split('new T.ShaderMaterial({ transparent: true').slice(1).map((part) => part.slice(0, part.indexOf('const o = ') + 1 || 3000));
  const soft = layers.filter((l) => !/uniform float uA;|uHigh/.test(l)); // the dark curtain fills the screen and the water of the relief is a solid shape
  assert.ok(soft.length >= 4);
  for (const l of soft) assert.match(l, /EDGE\(|\.\.\.DROPS/, l.slice(0, 160));
  assert.match(code.slice(code.indexOf('const DROPS')), /EDGE\(/);
});

test('the scene module loads', async () => {
  const module = await import('../src/scripts/scenes/noah.js');
  assert.equal(typeof module.mountNoah, 'function');
});

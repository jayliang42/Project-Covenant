// The house in Capernaum: its stops, its measures and its see-through layers. The drawing itself is checked by eye.
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScenes } from '../src/lib/scenes.mjs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const code = read('../src/scripts/scenes/capernaum.js');
const pair = (name: string, keys: string[]) => keys.map((k) => Number(code.match(new RegExp(`const [^;]*\\b${name} = \\{[^}]*\\b${k}: (-?[\\d.]+)`))?.[1]));

test('the drawn stops are the written stops, in the same order', () => {
  const names = [...code.match(/\bNAMES = \[([^\]]+)\]/)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]);
  assert.deepEqual(names, loadScenes().find((s) => s.engine === 'capernaum')?.stations.map((s) => s.id));
  assert.deepEqual([...read('../src/scripts/scenes/capernaum.d.ts').match(/type SceneName = ([^;]+);/)![1].matchAll(/'(\w+)'/g)].map((m) => m[1]), names);
  assert.match(read('../src/scripts/scene-page.ts'), /capernaum: \(\) => import\('\.\/scenes\/capernaum\.js'\)/, 'the scene loads only when its page asks for it');
});

test('the opening is as large as the text says, and the mat fits through it', () => {
  const [x0, x1, z0, z1] = pair('HOLE', ['x0', 'x1', 'z0', 'z1']);
  assert.ok(Math.abs(x1 - x0 - 2) < 1e-9 && Math.abs(z1 - z0 - 0.85) < 1e-9);
  const [l, w] = pair('MAT', ['l', 'w']);
  assert.ok(l < x1 - x0 && w < z1 - z0);
  const beams = code.match(/\bBEAMS = \[([^\]]+)\]/)![1].split(',').map(Number);
  assert.ok(beams.every((z) => z + 0.11 < z0 || z - 0.11 > z1), 'no beam was cut');
});

test('four people carry the mat at every stop where it is carried', () => {
  for (const [name, end] of [['atGate', '].map'], ['onStairs', '].map'], ['atHole', '].map']]) {
    const list = code.slice(code.indexOf(`${name} = () => [`));
    assert.equal([...list.slice(0, list.indexOf(end)).matchAll(/'#\w{6}'(?:, '#\w{6}')?\]/g)].length, 4, name);
  }
});

test('every see-through layer fades to nothing at its edge', () => {
  const layers = code.split('new T.ShaderMaterial({ transparent: true').slice(1);
  assert.equal(layers.length, 4, 'the lake, the shaft of light, the dust and the soft shadows');
  for (const l of layers) assert.match(l.slice(0, 3200), /sunAt\(|1\. - length\(vUv\)|smoothstep\([^;]*deep/);
});

test('the scene module loads', async () => {
  const module = await import('../src/scripts/scenes/capernaum.js');
  assert.equal(typeof module.mountCapernaum, 'function');
});

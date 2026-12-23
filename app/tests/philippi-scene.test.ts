// The night in Philippi: its stops, its measures and its see-through layers. The drawing itself is checked by eye.
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadScenes } from '../src/lib/scenes.mjs';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const code = read('../src/scripts/scenes/philippi.js');
const page = read('../src/scripts/scene-page.ts');
const scene = loadScenes().find((s) => s.engine === 'philippi')!;
const words = (text: string) => [...text.matchAll(/'(\w+)'/g)].map((m) => m[1]);
const value = (name: string, key: string) => Number(code.match(new RegExp(`const [^;]*\\b${name} = \\{[^}]*\\b${key}: (-?[\\d.]+)`))?.[1]);
const part = (start: string, end: string) => code.slice(code.indexOf(start), code.indexOf(end, code.indexOf(start)));

test('the drawn stops are the written stops, in the same order', () => {
  const names = words(code.match(/\bNAMES = \[([^\]]+)\]/)![1]);
  assert.deepEqual(names, scene.stations.map((s) => s.id));
  assert.deepEqual(words(read('../src/scripts/scenes/philippi.d.ts').match(/type SceneName = ([^;]+);/)![1]), names);
  assert.match(page, /philippi: \(\) => import\('\.\/scenes\/philippi\.js'\)/, 'the scene loads only when its page asks for it');
});

test('a stop has a slider in the drawing when its text has one', () => {
  const drawn = [...code.match(/\bDIAL = \{([^}]+)\}/)![1].matchAll(/(\w+): \[/g)].map((m) => m[1]);
  assert.deepEqual(drawn, scene.stations.filter((s) => s.dial).map((s) => s.id));
});

test('the bronze line and the square have the size that the text gives', () => {
  assert.equal(value('LINE', 'len'), 20);
  assert.match(code, /h \* 0\.62/, 'each sign is 62 cm high');
  assert.ok(value('FORUM', 'x') * 2 < 112 && value('FORUM', 'z') * 2 < 62, 'smaller than the square of today');
});

test('nobody carries an axe or a sword, and the stop after the call begins with everybody there', () => {
  assert.doesNotMatch(code.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*\*.*?\*\//gs, ''), /\b(sword|axe|blade)\b/i);
  assert.match(code, /show: 'cell others called lamps'/);
});

test('the note before a hard stop can be passed', () => {
  assert.match(page, /all\('\.care-next'\)/);
  assert.match(page, /dataset\.stop === b\.dataset\.skip/);
});

test('the shaking rises to its resting value and never above it, and the lamp stays alight', async () => {
  const { quakeRise } = await import('../src/scripts/scenes/philippi.js');
  let before = 0;
  for (let t = 0; t < 8; t += 0.05) {
    const v = quakeRise(t, 0.3);
    assert.ok(v >= before && v <= 0.3, `${v} after ${t} s`);
    before = v;
  }
  assert.equal(before, 0.3);
  assert.ok(Number(code.match(/\(1 - ([\d.]+) \* night\.dip\)/)?.[1]) <= 0.5, 'the light sinks by half at most');
});

test('every see-through layer fades to nothing at its edge', () => {
  const layers = code.split('new T.ShaderMaterial({ transparent: true').slice(1);
  assert.equal(layers.length, 3, 'the soft shadows, the trickling dust and the falling grains');
  for (const l of layers) assert.match(l.slice(0, 2600), /1\. - length\(vUv\)|1\. - abs\(x\)|1\. - 2\. \* length\(gl_PointCoord/);
});

test('at the river Paul and those with him sit, as Acts 16:13 says', () => {
  const men = [...part('const atRiver', 'at(9.0, -1.75').matchAll(/at\([\d.]+, -?[\d.]+, '(\w+)', '(?:man|plain)'/g)].map((m) => m[1]);
  assert.ok(men.length >= 3 && men.every((p) => ['sit', 'sitTalk', 'hug', 'side'].includes(p)));
});

test('the scene module loads', async () => {
  const module = await import('../src/scripts/scenes/philippi.js');
  assert.equal(typeof module.mountPhilippi, 'function');
});

// A scene is built in parts, so that the page can be used meanwhile.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../src/scripts/scenes/', import.meta.url);
const engines = readdirSync(dir).filter((f) => f.endsWith('.js') && f !== 'kit.js');

test('every scene is built with pauses and prepares its shaders before the first picture', () => {
  assert.ok(engines.length >= 6);
  for (const f of engines) {
    const code = readFileSync(new URL(f, dir), 'utf8');
    assert.match(code, /^export async function mount/m, f);
    assert.match(code, /await breathe\(\)/, f);
    assert.match(code, /await prepare3d\(renderer, scene, cam, bloom\); ready = true; start\(\)/, f);
  }
});

// The three drawings of src/data/figures/acts5.ts: they follow the verses, and they leave out
// what a later question of the lesson asks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById, type Sheet } from '../src/data/figures/index.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };
const words = (f: Sheet) => JSON.stringify([f.title, f.lead, f.note, f.facts]);

test('the dry bones do not say who they are', () => {
  const f = sheet('dry-bones');
  assert.doesNotMatch(words(f), /37:1[1-4]|以色列|Israel|被杀|slain/);
  assert.match(f.facts[3].text.zh, /只是还没有气息/);
  // On the screen every bone goes to its own place; on paper the four stages stand side by side.
  assert.equal([...f.art.matchAll(/class="a5-b"/g)].length, 55);
  assert.equal([...f.art.matchAll(/--x:/g)].length, 55);
});

test('the writing on the wall is read word by word, as Daniel 5:25-28 has it', () => {
  const f = sheet('wall-writing');
  assert.deepEqual(f.facts.map((x) => x.refs), [['Daniel 5:25'], ['Daniel 5:26'], ['Daniel 5:27'], ['Daniel 5:28']]);
  assert.deepEqual(f.labels.filter((l) => l.kind === 'note').map((l) => l.text.en), ['MENE', 'MENE', 'TEKEL', 'UPHARSIN']);
  // The words run from right to left.
  const xs = f.labels.filter((l) => l.kind === 'note').map((l) => l.x);
  assert.deepEqual(xs, [...xs].sort((a, b) => b - a));
  // The order question that follows asks about the feast and the fingers.
  assert.doesNotMatch(words(f), /器皿|vessels|指头|fingers|被杀|slain/);
});

test('each turn in Esther shows what was and what came after, and nobody is killed in the picture', () => {
  const f = sheet('esther-turns');
  assert.equal(f.facts.length, 5);
  for (const x of f.facts) { assert.match(x.text.zh, /后来/); assert.match(x.text.en, /Later|Esther begged/); assert.equal(x.refs.length, 2); }
  assert.doesNotMatch(words(f), /木架|gallows|挂|hang/);
  assert.match(f.note!.en, /that is not drawn/);
});

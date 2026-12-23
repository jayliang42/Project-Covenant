// The five drawings of src/data/figures/acts7.ts: the numbers are those of the text, and no answer is given away.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById, type Sheet } from '../src/data/figures/index.ts';
import { RANKS } from '../src/data/figures/acts7.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };
const words = (id: string) => JSON.stringify({ ...figureById(id), art: '', scenes: undefined });

test('each test in Matthew 4 goes with its own verse of Deuteronomy, and the threads wait until the reader has looked', () => {
  const f = sheet('three-answers');
  assert.deepEqual(f.facts.map((x) => x.refs[1]), ['Deuteronomy 8:3', 'Deuteronomy 6:16', 'Deuteronomy 6:13']);
  assert.deepEqual(f.tasks!.map((x) => x.refs[0]), f.facts.map((x) => x.refs[1]));
  for (const [i, task] of f.tasks!.entries()) assert.deepEqual(f.labels.find((l) => l.text.en === task.tap)!.facts, [i + 1]);
  assert.match(f.art, /<g class="clue/);
  assert.doesNotMatch(words('three-answers'), /暂时|离开|for a time|Luke 4/);
});

test('the day in Capernaum goes through Mark 1:21-38 in order', () => {
  const f = figureById('capernaum-day');
  assert.ok(f.kind === 'scroll');
  assert.deepEqual(f.scenes.map((s) => s.refs[0]), ['Mark 1:21-22', 'Mark 1:23-27', 'Mark 1:29-31', 'Mark 1:32-34', 'Mark 1:35', 'Mark 1:36-38']);
});

test('the nine windows go from Matthew 5:3 to 7:27, three for each chapter, and leave the questions open', () => {
  const f = sheet('sermon-parts');
  assert.deepEqual(f.facts.map((x) => x.refs[0].slice(0, 9)), [5, 5, 5, 6, 6, 6, 7, 7, 7].map((n) => `Matthew ${n}`));
  for (let n = 1; n <= 9; n++) assert.ok(f.art.includes(`data-torn="${n}"`) && f.art.includes(`data-whole="${n}"`));
  assert.doesNotMatch(words('sermon-parts'), /弟兄和好|得安慰|去行|磐石|reconcile|comforted|on the rock/);
});

test('the man is let down as far as Mark 2:5; the four are not called friends, and nobody else’s thoughts are told', () => {
  const f = sheet('through-the-roof');
  assert.equal(f.facts.at(-1)!.refs[0], 'Mark 2:5');
  assert.doesNotMatch(words('through-the-roof'), /朋友|friend|文士|scribe|僭妄|blasphem/);
});

test('five loaves, two fish, five thousand marks and twelve baskets', () => {
  const f = sheet('loaves-count');
  assert.equal(RANKS.flat().reduce((a, b) => a + b, 0), 5000);
  // As many groups are drawn as are counted, and a group of a hundred has a hundred marks.
  for (const n of [100, 50]) {
    assert.equal([...f.art.matchAll(new RegExp(`href="#a7-${n}-`, 'g'))].length, RANKS.flat().filter((x) => x === n).length);
    assert.equal(f.art.match(new RegExp(`id="a7-${n}-0" d="([^"]*)"`))![1].split('h.01').length - 1, n);
  }
  assert.equal([...f.art.matchAll(/href="#a7-basket"/g)].length, 12);
  assert.match(f.note!.en, /do not describe how the bread became enough/);
});

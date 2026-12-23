// The three drawings of src/data/figures/acts3.ts: numbers and speakers follow the Bible text,
// and the drawings leave out what a later question of the lesson asks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { figureById, type Sheet } from '../src/data/figures/index.ts';
import { CUBIT, PER_LINE, SPEECHES, linesOf } from '../src/data/figures/acts3.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };

test('the speeches of Job run from chapter 3 to 37 without a gap, and Zophar has two', () => {
  let next = 3;
  for (const s of SPEECHES) { assert.equal(s.from, next); next = s.to + 1; }
  assert.equal(next, 38);
  const count = (who: string) => SPEECHES.filter((s) => s.who === who).length;
  assert.deepEqual([count('eliphaz'), count('bildad'), count('zophar'), count('elihu')], [3, 3, 2, 1]);
});

test('the lines of writing in Job are as many as the verses give', () => {
  const books: number[][] = Object.values(JSON.parse(readFileSync(new URL('../tools/verse-counts.json', import.meta.url), 'utf8')).books);
  const job = books[17];
  assert.equal(job.length, 42);
  for (const s of SPEECHES) assert.equal(linesOf(s.from, s.to), Math.round(job.slice(s.from - 1, s.to).reduce((a, b) => a + b, 0) / PER_LINE), `${s.from}`);
  const drawn = [...sheet('job-rounds').art.matchAll(/href="#a3-w\d"/g)].length;
  assert.equal(drawn, SPEECHES.reduce((n, s) => n + linesOf(s.from, s.to), 0));
});

test('Job waits: God answers in chapter 38, and the drawing does not say what he says', () => {
  const f = sheet('job-rounds');
  assert.deepEqual(f.facts.filter((x) => x.text.en.startsWith('Not yet.')).map((x) => x.mark), ['4', '15', '22', '28', '29', '32']);
  assert.deepEqual(f.facts.filter((x) => x.text.zh.startsWith('还没有。')).length, 6);
  assert.doesNotMatch(JSON.stringify([f.facts, f.lead, f.note]), /根基|foundation|42:7|怒气|not spoken|议论/);
});

test('Goliath is six cubits and a span, and shekels stay shekels', () => {
  const f = sheet('goliath-gear');
  assert.equal(CUBIT * 6.5, 208);
  assert.match(f.note!.en, /four cubits and a span/);
  assert.match(f.note!.zh, /四肘零一虎口/);
  assert.match(f.facts[1].text.en, /five thousand shekels/);
  assert.match(f.facts[3].text.en, /six hundred shekels/);
  // Weights in kilograms only in the note, with "about".
  assert.doesNotMatch(JSON.stringify(f.facts), /kg|公斤/);
  assert.doesNotMatch(JSON.stringify(f.facts), /17:4[1-9]|17:5\d/);
});

test('the climb at Michmash is not numbered and leaves out what the order question asks', () => {
  const f = sheet('michmash-pass');
  for (const x of f.facts) assert.doesNotMatch(x.mark!, /\d/);
  assert.ok(!f.labels.some((l) => l.knot));
  assert.doesNotMatch(JSON.stringify(f.facts), /14:1[12]|洞穴|caves|holes/);
});

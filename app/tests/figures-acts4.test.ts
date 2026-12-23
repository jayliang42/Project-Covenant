// The three drawings of src/data/figures/acts4.ts: they follow the verses, and they leave out
// what a later question of the lesson asks.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById, type Sheet } from '../src/data/figures/index.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };

test('Naaman goes down seven times, and only the seventh time he is clean', () => {
  const f = sheet('naaman-seven');
  assert.equal(f.facts.length, 7);
  f.facts.forEach((x, i) => {
    if (i < 6) assert.match(x.text.zh, new RegExp(`还差${'六五四三两一'[i]}回`));
    assert.equal(/洁净|clean/.test(x.text.zh + x.text.en), i === 6, x.name.en);
  });
  // The man without patches belongs to the seventh time alone; each earlier man goes when the next comes.
  assert.equal([...f.art.matchAll(/href="#a4-well"/g)].length, 1);
  assert.deepEqual([...f.art.matchAll(/data-gone="(\d)"/g)].map((m) => m[1]), ['1', '2', '3', '4', '5', '6', '7']);
  // The text does not say how his skin was in between, and the note says so.
  assert.match(f.note!.en, /does not say how his skin was/);
  // The order question of the lesson: his anger, his servants’ advice, the gifts.
  assert.doesNotMatch(JSON.stringify([f.facts, f.lead, f.note]), /发怒|angry|礼物|gift/);
});

test('the chariots of fire come last, and the drawing does not say what the army does next', () => {
  const f = sheet('who-sees');
  const words = JSON.stringify([f.facts, f.lead, f.note, f.title]);
  assert.doesNotMatch(words, /昏迷|blind|撒马利亚|Samaria|6:1[89]|6:2\d/);
  f.facts.forEach((x, i) => assert.equal(/火车/.test(x.text.zh), i === 4));
  assert.match(f.facts[4].text.zh, /满山有火车火马围绕以利沙/);
});

test('the two reforms keep to the verses and do not tell how it ended', () => {
  const f = sheet('two-reforms');
  const words = JSON.stringify([f.facts, f.lead, f.note]);
  assert.doesNotMatch(words, /23:26|怒气|anger|玛拿西|Manasseh/);
  assert.match(f.note!.zh, /没有叫今天的人照样做/);
  assert.match(f.note!.en, /does not tell people today to do the same/);
});

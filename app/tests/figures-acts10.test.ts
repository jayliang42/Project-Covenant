import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById } from '../src/data/figures/index.ts';
import { TOWN } from '../src/data/figures/acts10.ts';
import type { Sheet } from '../src/data/figures/types.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f && f.kind === 'sheet', id); return f as Sheet; };
const words = (id: string) => JSON.stringify({ ...sheet(id), art: '' });

test('Paul: three turns, and he goes on calling himself a Jew', () => {
  const f = sheet('paul-turns');
  assert.equal(f.facts.filter((x) => / turn: /.test(x.name.en)).length, 3);
  assert.deepEqual(f.facts.at(-1)!.refs, ['Acts 22:3', 'Romans 11:1']);
  // The question after the drawing asks about 2 Corinthians 11:28.
  assert.doesNotMatch(words('paul-turns'), /Corinthians|anxiety|concern|挂心|众教会/);
  // A year stands only beside the words that call it a reckoning.
  for (const x of f.facts) if (/\bAD\b/.test(x.text.en)) { assert.match(x.text.en, /reckoning/); assert.match(x.text.zh, /推算/); }
});

test('the first journey: the way back goes through the same towns', () => {
  const f = sheet('paul-first-way');
  const at = (n: number) => f.labels.filter((l) => l.facts?.includes(n)).map((l) => l.text.en).sort();
  assert.deepEqual(at(9), ['Antioch in Pisidia', 'Iconium', 'Lystra']);
  assert.deepEqual(at(1), at(11));
  assert.deepEqual(f.labels.filter((l) => l.unsure).map((l) => l.text.en), ['Derbe']);
  assert.ok(TOWN.derbe[0] > TOWN.lystra[0] && TOWN.lystra[1] < TOWN.iconium[1]);
});

// The two drawings of src/data/figures/acts6.ts follow their chapters in order and say what the text leaves open.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById, type Sheet } from '../src/data/figures/index.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };

test('the speech in Athens runs from the altar to the three answers, in the order of Acts 17', () => {
  const f = sheet('athens-speech');
  assert.deepEqual(f.facts.map((x) => x.refs[0]), ['Acts 17:23', 'Acts 17:24-25', 'Acts 17:26-27', 'Acts 17:28-29', 'Acts 17:30', 'Acts 17:31', 'Acts 17:32-34']);
  assert.match(f.note!.en, /Paul does not mention a tomb/);
});

test('the letter to Philemon opens in its own order and does not say what Philemon did', () => {
  const f = sheet('philemon-letter');
  const starts = f.facts.map((x) => Number(x.refs[0].match(/1:(\d+)/)![1]));
  assert.deepEqual(starts, [...starts].sort((a, b) => a - b));
  assert.equal([...f.art.matchAll(/class="a6-f"/g)].length, f.facts.length);
  assert.match(f.note!.en, /does not tell what Philemon did/);
  assert.match(f.note!.en, /This was a cruel evil/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { figureById } from '../src/data/figures/index.ts';
import { MARKS } from '../src/data/figures/acts9.ts';
import type { Sheet } from '../src/data/figures/types.ts';

const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f && f.kind === 'sheet', id); return f as Sheet; };
const words = (id: string) => JSON.stringify({ ...sheet(id), art: '' });

test('two sons: the father goes out to each of them, and the end stays open', () => {
  const f = sheet('two-sons');
  assert.deepEqual(f.tasks?.map((k) => k.tap), ['on the road', 'outside']);
  // The question after the drawing asks who said what.
  assert.doesNotMatch(words('two-sons'), /worthy|不配|goat|山羊羔|all that is mine|都是你的|your brother|你兄弟|dead|死而复活/);
  assert.match(f.facts.at(-1)!.text.en, /will not go in/);
});

test('the last week: each day has its mark, and nobody is blamed as a people', () => {
  const f = sheet('last-week-days');
  assert.deepEqual(f.labels.flatMap((l) => (typeof l.knot === 'string' ? [l.knot] : [])), MARKS);
  assert.doesNotMatch(words('last-week-days'), /the Jews|犹太人/);
  const supper = f.facts.find((x) => x.name.en === 'The Last Supper');
  assert.ok(supper?.refs.some((r) => r.startsWith('Mark')) && supper.refs.some((r) => r.startsWith('John')));
});

test('seven sayings: each on the line of its own books', () => {
  const f = sheet('seven-words');
  const book = (n: number) => f.labels.filter((l) => !l.knot && l.facts?.includes(n)).map((l) => l.text.en).sort();
  assert.equal(f.facts.length, 7);
  f.facts.forEach((x, i) => assert.deepEqual(book(i + 1), x.refs.map((r) => r.split(' ')[0]).sort(), x.name.en));
  // The question after the drawing asks for the words of the centurion.
  assert.doesNotMatch(words('seven-words'), /centurion|百夫长|义人|righteous/);
});

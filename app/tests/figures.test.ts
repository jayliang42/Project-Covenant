// The lesson drawings (src/data/figures): ids, both languages, Bible references, and the numbers in Genesis 5.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BOOK_ROWS } from '../src/lib/bible-books.mjs';
import { FIGURES, figureById, refZh, type Figure, type Text } from '../src/data/figures/index.ts';

// verse-counts.json lists the same 66 books in the same order, with some older English names.
const counts: number[][] = Object.values(JSON.parse(readFileSync(new URL('../tools/verse-counts.json', import.meta.url), 'utf8')).books);
const verses = Object.fromEntries((BOOK_ROWS as [string, ...unknown[]][]).map(([name], i) => [name, counts[i]]));
const factsOf = (f: Figure) => (f.kind === 'sheet' ? f.facts : f.kind === 'scroll' ? f.scenes : f.lives);

/** Every { zh, en } pair anywhere in a drawing. */
function texts(v: unknown): Text[] {
  if (Array.isArray(v)) return v.flatMap(texts);
  if (!v || typeof v !== 'object') return [];
  if ('zh' in v || 'en' in v) return [v as Text];
  return Object.values(v).flatMap(texts);
}

/** Drawings of the second batch. */
const LATER = ['joseph-road', 'exodus-road', 'wilderness-road', 'into-canaan', 'ruth-road', 'david-runs', 'kingdom-splits', 'elijah-road', 'kings-line', 'jonah-turns', 'way-home', 'paul-second-way', 'rome-voyage', 'seven-letters', 'birth-roads', 'around-the-lake', 'jericho-road', 'trial-stations', 'risen-meetings', 'pentecost-peoples', 'two-dreams', 'text-journey', 'find-a-verse'];

test('the drawings are there, each with its own id', () => {
  const ids = FIGURES.map((f) => f.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ['abraham-journey', 'broken-bonds', 'cain-to-babel', 'enoch-generations', 'family-of-promise', 'hagar-road', 'jacob-journey', 'lot-and-sodom', 'one-story-line', 'rebekah-journey', 'sodom-count', ...LATER]) assert.ok(ids.includes(id), `no drawing with the id ${id}`);
});

test('an unknown id stops the build and names the ids that exist', () => {
  assert.throws(() => figureById('no-such-map'), /No drawing with the id "no-such-map".*abraham-journey/);
});

test('every word on a drawing is in Chinese and in English', () => {
  for (const f of FIGURES) for (const t of texts(f)) {
    assert.match(t.zh || '', /[\u4e00-\u9fff]/, `${f.id}: ${JSON.stringify(t)}`);
    assert.match(t.en || '', /[A-Za-z]/, `${f.id}: ${JSON.stringify(t)}`);
    assert.doesNotMatch(t.en, /[\u4e00-\u9fff]/, `${f.id}: ${JSON.stringify(t)}`);
  }
});

test('every fact has a reference to verses that exist', () => {
  for (const f of FIGURES) for (const fact of factsOf(f)) {
    assert.ok(fact.refs.length, `${f.id}: ${fact.name.en}`);
    for (const ref of fact.refs) {
      const m = /^(.+) (\d+)(?:-(\d+)|:(\d+)(?:-(\d+))?)?$/.exec(ref);
      assert.ok(m, `${f.id}: ${ref}`);
      const count = verses[m[1]]?.[Number(m[2]) - 1];
      assert.ok(count, `${f.id}: ${ref}`);
      const [from, to] = [Number(m[4] || 1), Number(m[5] || m[4] || 1)];
      assert.ok(from <= to && to <= count, `${f.id}: ${ref}`);
      assert.ok(refZh(ref));
    }
  }
  assert.equal(refZh('Genesis 12:6-7'), '创 12:6–7');
  assert.throws(() => refZh('Genisis 1:1'), /not a Bible reference/);
});

test('words on a sheet point at facts that exist, and every fact can be opened from the drawing', () => {
  for (const f of FIGURES) if (f.kind === 'sheet') {
    const opened = new Set(f.labels.flatMap((l) => l.facts || []));
    // Where no word on the drawing opens a fact, the buttons do (figures-seeking.test.ts walks through them).
    if (f.asks && !opened.size) continue;
    assert.deepEqual([...opened].sort((a, b) => a - b), f.facts.map((_, i) => i + 1), f.id);
    for (const l of f.labels) assert.ok(l.x >= 0 && l.x <= f.w && l.y >= 0 && l.y <= f.h, `${f.id}: ${l.text.en}`);
    for (const [, n] of f.art.matchAll(/data-step="(\d+)"/g)) assert.ok(Number(n) <= f.facts.length, f.id);
  }
});

test('a thing to look for has its answer on the drawing, and only once', () => {
  let n = 0;
  for (const f of FIGURES) if (f.kind === 'sheet') for (const k of f.tasks || []) {
    n++;
    assert.equal(f.labels.filter((l) => l.facts && l.text.en === k.tap).length, 1, `${f.id}: ${k.tap}`);
    assert.ok(k.refs.length);
    for (const ref of k.refs) assert.ok(refZh(ref));
  }
  assert.ok(n >= 2);
});

test('the people in the Sodom drawing are the numbers of Genesis 18:24-32', () => {
  const f = figureById('sodom-count');
  assert.ok(f.kind === 'sheet');
  const groups = [...f.art.matchAll(/<g( data-gone="(\d)")?>((?:<g transform="[^"]+">(?:<path [^>]+>)+<\/g>){5,})<\/g>/g)].map((m) => ({ gone: Number(m[2] || 99), people: [...m[3].matchAll(/<g transform/g)].length }));
  const left = (n: number) => groups.filter((g) => g.gone > n).reduce((s, g) => s + g.people, 0);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map(left), [50, 45, 40, 30, 20, 10]);
  assert.deepEqual(f.facts.slice(0, 6).map((x) => x.mark), ['50', '45', '40', '30', '20', '10']);
  for (const x of f.facts) assert.ok(x.ask);
});

test('each of the four threads is drawn whole and frayed', () => {
  const f = figureById('broken-bonds');
  assert.ok(f.kind === 'sheet');
  for (const n of [1, 2, 3, 4]) for (const what of ['tap', 'whole', 'torn']) assert.equal(f.art.split(`data-${what}="${n}"`).length, 2, `${what} ${n}`);
});

test('the art is complete: no broken numbers in a path', () => {
  for (const f of FIGURES) assert.doesNotMatch(JSON.stringify(f), /NaN|undefined|Infinity/, f.id);
});

test('the years in Genesis 5 add up: age when the son was born, plus the years after', () => {
  // The "after" years as Genesis 5:4-30 and 9:28 give them. Noah: 600 at the flood (7:6) and 350 after it.
  const after: Record<string, number> = { Adam: 800, Seth: 807, Enosh: 815, Kenan: 840, Mahalalel: 830, Jared: 800, Enoch: 300, Methuselah: 782, Lamech: 595 };
  const f = figureById('enoch-generations');
  assert.ok(f.kind === 'lives');
  for (const l of f.lives) assert.equal(l.years, l.name.en === 'Noah' ? 600 + 350 : l.sonAt + after[l.name.en], l.name.en);
});

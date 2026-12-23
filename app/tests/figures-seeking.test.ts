// The three drawings of the path `seeking`: the vineyard (Matthew 20), the road home (Luke 15) and the tower (Luke 14).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { figureById, waysOn } from '../src/data/figures/index.ts';
import { COURSES, HIRED, MONEY, PLANNED, SAID } from '../src/data/figures/seeking.ts';
import type { Sheet } from '../src/data/figures/types.ts';

const IDS = ['vineyard-day', 'road-home', 'tower-cost'];
const sheet = (id: string): Sheet => { const f = figureById(id); assert.ok(f.kind === 'sheet', id); return f; };
const words = (id: string) => JSON.stringify({ ...sheet(id), art: '' });
const count = (art: string, what: string) => art.split(what).length - 1;
const lesson = (name: string) => readFileSync(new URL(`../src/content/lessons/seeking/${name}.md`, import.meta.url), 'utf8');

/** What is drawn at one stop: every group whose class the drawing shows there. */
function seen(f: Sheet, stop: number): string[] {
  return [...f.art.matchAll(/\.(k\d+)\{display:inline;opacity:0[^}]*\}([^{]*)\{opacity:1\}/g)].filter((m) => m[2].includes(`[data-now="${stop}"]`)).map((m) => m[1]);
}
/** The art of one class, up to the end of its group. */
function group(art: string, cls: string): string {
  const from = art.indexOf(`<g class="${cls}">`);
  if (from < 0) return '';
  let depth = 0;
  for (const m of art.slice(from).matchAll(/<g[ >]|<\/g>/g)) {
    depth += m[0] === '</g>' ? -1 : 1;
    if (!depth) return art.slice(from, from + m.index);
  }
  return '';
}
const drawn = (f: Sheet, stop: number) => seen(f, stop).map((c) => group(f.art, c)).join('');

test('the vineyard: hours of work and pay agree with Matthew 20', () => {
  const f = sheet('vineyard-day');
  // Early, the third, sixth, ninth and eleventh hour (20:1-6); the last worked one hour (20:12).
  assert.deepEqual(HIRED, [0, 3, 6, 9, 11]);
  const vines = HIRED.map((_, row) => [...f.art.matchAll(new RegExp(`<g data-vines="${row + 1}">((?:<use[^>]+>)+)</g>`, 'g'))].reduce((n, m) => n + count(m[1], '<use'), 0));
  assert.deepEqual(vines, [12, 9, 6, 3, 1]);
  assert.deepEqual(vines, HIRED.map((h) => 12 - h));
  // The last are paid at stop 5 and the first at stop 6. The text speaks of these two groups only.
  assert.ok(f.art.indexOf('data-paid="5"') > f.art.indexOf('<g data-step="5"><g data-paid'), 'the last are paid at stop 5');
  assert.deepEqual([...f.art.matchAll(/data-paid="(\d)"/g)].map((m) => m[1]).sort(), ['1', '5']);
  assert.match(f.facts[4].refs[0], /20:8-9/);
  assert.match(f.facts[5].refs[0], /20:10/);
  assert.match(f.facts[5].text.en, /Dashed: the text does not say/);
  // The owner has the last word, and it is about his goodness (20:15).
  assert.match(f.facts.at(-1)!.text.zh, /因为我作好人，你就红了眼吗？”$/);
});

test('the vineyard leaves the match question after it to the reader', () => {
  // That question asks who says “I give to this last just as much as to you”.
  assert.doesNotMatch(words('vineyard-day'), /我给那后来的|just as much/);
  assert.match(lesson('12-grace'), /figures: \[\{ id: vineyard-day, section: 3 \}\]/);
  assert.match(lesson('12-grace'), /（太 20:9）？[^]*?section: 2\n/);
});

test('the road home: three sentences planned, two said, and the father comes before the son speaks', () => {
  const f = sheet('road-home');
  assert.deepEqual([PLANNED, SAID], [3, 2]);
  assert.equal(count(drawn(f, 2), 'data-said='), PLANNED);
  assert.equal(count(drawn(f, 5), 'data-said='), SAID);
  assert.equal(count(drawn(f, 4), 'data-said='), 0);
  const stop = (ref: string) => f.facts.findIndex((x) => x.refs.includes(ref));
  assert.ok(f.facts.findIndex((x) => /father runs/.test(x.name.en)) < stop('Luke 15:21'));
  // Both sides at each stop on the way: the son in the text, and the father, or that the text is silent about him.
  for (const x of f.facts.slice(0, 4)) { assert.match(x.text.zh, /父亲/); assert.match(x.text.en, /father/); }
  assert.match(f.note!.en, /The father in the drawing is a man in the story/);
  // The order question after section 2 asks for the same events.
  assert.match(lesson('30-what-is-repentance'), /type: order[^]*?section: 2\n/);
  assert.match(lesson('30-what-is-repentance'), /figures: \[\{ id: road-home, section: 4 \}\]/);
});

test('the tower: the drawing has the numbers that the words give, and says that they are ours', () => {
  const f = sheet('tower-cost');
  const layers = (stop: number) => count(drawn(f, stop), 'data-course=');
  const coins = (stop: number) => count(drawn(f, stop), 'data-coin=');
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(layers), [0, 0, COURSES, 1, MONEY, MONEY]);
  assert.deepEqual([1, 2].map(coins), [MONEY, COURSES]);
  assert.ok(MONEY < COURSES);
  // Two ways: A when he counts first, B when he does not.
  assert.deepEqual(f.facts.map((x) => x.mark), ['A1', 'A2', 'B1', 'B2', 'B3']);
  assert.deepEqual(f.go!.map((g) => f.facts[g.to - 1].mark), ['A1', 'B1']);
  // Luke tells of the man who cannot finish. That he has enough is our case, and the text says so.
  assert.match(f.facts[1].text.en, /The parable does not tell this case/);
  assert.match(f.lead.en, /the numbers are ours/);
  assert.match(f.note!.en, /The parable gives no numbers.*are ours/);
  assert.match(f.note!.zh, /比喻里没有数字.*我们定的/);
  // Question 1 asks what Jesus wanted the crowd to do.
  assert.match(lesson('13-counting-the-cost'), /（路 14:25-30）[^]*?section: 1\n/);
  assert.match(lesson('13-counting-the-cost'), /figures: \[\{ id: tower-cost, section: 2 \}\]/);
});

test('every stop can be reached with the buttons, and every stop leads on', () => {
  for (const id of ['vineyard-day', 'tower-cost']) {
    const f = sheet(id);
    const found = new Set([0]);
    for (const n of found) {
      const ways = waysOn(f, n);
      assert.ok(ways.length, `${id}: stop ${n} has no button`);
      for (const w of ways) { assert.ok(w.to >= 0 && w.to <= f.facts.length && w.to !== n, `${id}: ${n} to ${w.to}`); found.add(w.to); }
    }
    assert.equal(found.size, f.facts.length + 1, id);
  }
});

test('without the script and on paper there is one still picture, and motion stops when the reader asks for less', () => {
  for (const id of IDS) {
    const { art } = sheet(id);
    const css = art.slice(0, art.indexOf('</style>'));
    const [still, live] = [css.slice(0, css.indexOf('@media screen')), css.slice(css.indexOf('@media screen'))];
    assert.match(still, /\{display:none\}/, id);
    assert.doesNotMatch(still, /is-live/, id);
    for (const m of css.matchAll(/transition:transform/g)) assert.ok(m.index > css.indexOf('(prefers-reduced-motion:no-preference)'), id);
    assert.match(live, /prefers-reduced-motion:reduce/, id);
  }
});

test('plain words: no dash, no contrast frame, and nobody is asked what he believes', () => {
  for (const id of IDS) {
    assert.doesNotMatch(words(id), /—|不是[^？”]*而是|不只|not just|not only|\bbut\b/, id);
    assert.doesNotMatch(words(id), /你信|相信吗|do you believe/i, id);
  }
});

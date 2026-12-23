// The drawing to sort with (lesson 82 of the path `seeking`): six cards, three trays, and two cards that fit two trays.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIGURES, figureById } from '../src/data/figures/index.ts';
import { CARDS, TRAYS } from '../src/data/figures/sorting.ts';

const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
const f = figureById('three-trays');
assert.ok(f.kind === 'sheet');
const css = f.art.slice(0, f.art.indexOf('</style>'));

test('six cards and three trays, and every tray can be reached by its word', () => {
  assert.equal(CARDS.length, 6);
  assert.equal(f.tasks!.length, 6);
  assert.deepEqual(f.labels.map((l) => l.text.en), TRAYS.map((x) => x.en));
  assert.deepEqual(f.labels.map((l) => l.facts), [[1], [2], [3]]);
  for (const n of [1, 2, 3]) assert.ok(f.art.includes(`data-tap="${n}"`), `tray ${n} cannot be tapped`);
});

test('a card that fits two trays has two answers, and each names the other tray', () => {
  const words = (en: string) => TRAYS.find((x) => x.en === en)!;
  const both = f.tasks!.filter((k) => k.also);
  assert.equal(both.length, 2);
  assert.match(f.lead.zh, /两张卡片/);
  assert.match(f.lead.en, /Two of the cards/);
  for (const k of both) {
    assert.notEqual(k.tap, k.also!.tap);
    for (const [answer, other] of [[k.yes, words(k.also!.tap)], [k.also!.yes, words(k.tap)]]) {
      assert.ok(answer.en.includes(`“${other.en}”`), `${k.ask.en}: ${answer.en}`);
      assert.ok(answer.zh.includes(`“${other.zh}”`), `${k.ask.en}: ${answer.zh}`);
    }
  }
  // Each tray has a card, and nothing is said to fit all three.
  for (const x of TRAYS) assert.ok(CARDS.some((c) => c.trays[0] === x.en), x.en);
  assert.ok(CARDS.every((c) => c.trays.length < 3));
});

test('a card for two trays lies on the rim between them, the others in their tray', () => {
  for (const [i, c] of CARDS.entries()) {
    const y = Number(new RegExp(`data-card="${i + 1}"[^>]*><g transform="translate\\([-\\d.]+ ([-\\d.]+)\\)`).exec(f.art)![1]);
    const mid = c.trays.map((x) => f.labels.find((l) => l.text.en === x)!.y);
    assert.equal(y, mid.reduce((a, b) => a + b, 0) / mid.length, c.ask.en);
  }
});

test('without the script and on paper every card is in its tray; on the screen it waits for the reader', () => {
  const still = css.slice(0, css.indexOf('@media screen'));
  assert.doesNotMatch(still, /sort-|opacity|display:none/);
  for (const [i] of CARDS.entries()) assert.ok(css.includes(`.is-live:not(.is-walking):not(:has([data-n="${i + 1}"][data-reply="yes"])) .sort-${i + 1}`));
  assert.match(css, /prefers-reduced-motion:reduce/);
  // The list under the drawing speaks of each card.
  const list = f.facts.map((x) => x.text.en).join(' ');
  for (const word of [/medicine/, /moon/, /forged letter/, /Pilate/, /long leave/, /broken promise/]) assert.match(list, word);
  // It also says which picture stands for which question.
  for (const word of ['bottle', 'moon', 'pillar', 'chair', 'two envelopes', 'clock']) assert.ok(list.includes(`(the ${word})`), word);
  for (const word of ['药瓶', '月亮', '石柱', '椅子', '两封信', '钟']) assert.ok(f.facts.some((x) => x.text.zh.includes(`（${word}）`)), word);
  assert.doesNotMatch(list, /Here lies?/);
});

test('the component takes the second answer, and hides the answers until the reader wants them', () => {
  const page = read('components/Figure.astro');
  assert.match(page, /const right = also \|\| a\.dataset\.word === task!\.dataset\.task/);
  assert.match(page, /\.fig-sorts:not\(\.is-walking\) \.fig-arrows \{ display: none; \}/);
  // In all the other drawings a thing to look for has one answer.
  for (const g of FIGURES) if (g.kind === 'sheet' && g.id !== f.id) { assert.equal(g.sorts, undefined, g.id); for (const k of g.tasks || []) assert.equal(k.also, undefined, g.id); }
});

test('an open card shows its picture and says what to do', () => {
  assert.deepEqual(f.sorts!.tap, { zh: '点一个盘子。', en: 'Tap a tray.' });
  for (const k of f.tasks!) assert.ok(k.art && f.art.includes(k.art), k.ask.en);
});

test('it stands after section 5, behind the question about the forged letter', () => {
  const lesson = read('content/lessons/seeking/82-what-science-can-answer.md');
  assert.match(lesson, /figures: \[\{ id: three-trays, section: 5 \}\]/);
  assert.match(lesson, /section: 4\n[^]*?forgery/);
});

test('plain words: no dash, no contrast frame, and nobody is asked what he believes', () => {
  const words = JSON.stringify({ ...f, art: '' });
  assert.doesNotMatch(words, /—|不是[^？”]*而是|不只|not just|not only|\bbut\b/);
  assert.doesNotMatch(words, /你信|相信吗|do you believe/i);
});

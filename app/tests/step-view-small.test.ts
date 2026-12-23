// Small things of the step view that a later change could undo without anyone seeing it: the strip under
// "Read step by step", drawings and questions on paper, and matching by tapping cards in the course review.
// The rules live in style sheets and in scripts that need a browser, so these tests read the source.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FIGURES } from '../src/data/figures/index.ts';

const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8');
const css = read('styles/lesson-steps.css');
const globalCss = read('styles/global.css');
const figure = read('components/Figure.astro');
const app = read('scripts/app.ts');

/** The first rule for a selector: what stands between its braces. */
const rule = (source: string, selector: string) => {
  const at = source.indexOf(`${selector} {`);
  assert.ok(at >= 0, `no rule for ${selector}`);
  return source.slice(at, source.indexOf('}', at));
};

test('the button of the whole-lesson view stands on a strip, so it never lies on a line of text', () => {
  const strip = rule(css, '.step-switch');
  assert.match(strip, /position: sticky/);
  assert.match(strip, /background: var\(--bg\)/);
  assert.match(css, /data-view-steps\]:not\(\[hidden\]\)\) \{ scroll-padding-bottom/);
});

test('a drawing on paper is at most 17 cm high and at least as wide as on a phone, unless it is very tall', () => {
  assert.match(figure, /--ratio:\$\{/, 'the print rule needs the shape of the drawing');
  const print = /\.fig-stage \{ width: max\(min\(100%, 30rem, ([\d.]+)cm \/ var\(--ratio\)\), min\(([\d.]+)cm, ([\d.]+)cm \/ var\(--ratio\)\)\) !important/.exec(css);
  assert.ok(print, 'the print width of a drawing is gone');
  const [usual, phone, most] = print.slice(1).map(Number);
  for (const f of FIGURES) {
    if (f.kind !== 'sheet') continue;
    const ratio = f.h / f.w;
    const width = Math.max(Math.min(12.7, usual / ratio), Math.min(phone, most / ratio));
    assert.ok(width * ratio <= most + 0.01, `${f.id} is ${width * ratio} cm high`);
    if (ratio <= most / phone) assert.ok(width >= phone, `${f.id} is ${width} cm wide`);
  }
});

test('the last screen of a lesson adds no empty page to a printed lesson', () => {
  const paper = css.slice(css.indexOf('@media print'), css.indexOf('@media screen'));
  assert.match(paper, /\.step\[data-step="finish"\] \{ display: none; \}/);
});

test('the course review matches by tapping cards, after the quizzes are set up', () => {
  assert.match(app, /\$\$\('\.unit-review \[data-quiz\]'\)\.forEach\(\(quiz\) => \{\s+setupTapCards\(quiz\)/);
  assert.match(app, /\nsetupQuizzes\(\);\nsetupReviewCards\(\);/);
  assert.match(read('pages/review/[track]/[unit].astro'), /class="lesson unit-review"/);
  // The drop-down lists go away only when the script has put the cards in their place.
  assert.match(globalCss, /\.tap-cards \.quiz-pair select \{ display: none; \}/);
  assert.doesNotMatch(globalCss, /\.unit-review[^{]*select/);
});

test('the cards do not move while a finger is on them', () => {
  assert.doesNotMatch(globalCss, /:focus-within[^{]*\.pair-tray/);
});

test('each match question on a page gets its own ids', () => {
  // The course review does not number its questions, so an id made from the question number would repeat.
  assert.doesNotMatch(read('scripts/tap-match.ts'), /id[:=][^;]*dataset\.qi/);
});

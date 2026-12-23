// Unit tests for the step view of a lesson (src/lib/steps.ts) and its part in the quiz version.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countSections, hashOfStep, planSteps, sectionProblems, splitSections, stepOfHash } from '../src/lib/steps.ts';
import { quizVersion } from '../src/lib/quiz.ts';

test('sections are counted by their ## headings, outside code blocks', () => {
  assert.equal(countSections('Intro\n\n## A | 甲\n\ntext\n\n### small\n\n## B | 乙\n'), 2);
  assert.equal(countSections('## A\n\n```\n## not a heading\n```\n\n## B\r\n'), 2);
  assert.equal(countSections('No headings. A # sign and ##no space.'), 0);
});

test('a rendered body is cut at each h2 and nothing is lost', () => {
  const html = '<p>前言</p>\n<h2 id="a">A</h2>\n<p>one</p><h3>s</h3>\n<h2>B</h2>\n<p>two</p>';
  const { intro, sections } = splitSections(html);
  assert.equal(intro, '<p>前言</p>\n');
  assert.deepEqual(sections.map((s) => s.heading), ['<h2 id="a">A</h2>', '<h2>B</h2>']);
  assert.equal(intro + sections.map((s) => s.heading + s.body).join(''), html);
});

test('a body that starts with a heading has no intro', () => {
  const { intro, sections } = splitSections('<h2>A</h2><p>one</p>');
  assert.equal(intro, '');
  assert.equal(sections.length, 1);
  assert.deepEqual(splitSections('<p>only</p>'), { intro: '<p>only</p>', sections: [] });
});

test('each question follows its section and keeps its index in check', () => {
  const plan = planSteps(3, [{}, { section: 3 }, { section: 1 }, { section: 1 }], true);
  assert.deepEqual(plan, [
    { kind: 'open' },
    { kind: 'passage' },
    { kind: 'section', at: 1 },
    { kind: 'question', at: 2 },
    { kind: 'question', at: 3 },
    { kind: 'section', at: 2 },
    { kind: 'section', at: 3 },
    { kind: 'question', at: 1 },
    { kind: 'question', at: 0 },
    { kind: 'more' },
    { kind: 'finish' },
  ]);
});

test('a drawing is its own screen, after the text of its section and before the questions', () => {
  const plan = planSteps(2, [{ section: 1 }, { section: 2 }], false, [{ section: 2 }, { section: 1 }, { section: 2 }]);
  assert.deepEqual(plan.map((s) => `${s.kind} ${s.at ?? ''}`.trim()), ['open', 'section 1', 'figure 1', 'question 0', 'section 2', 'figure 0', 'figure 2', 'question 1', 'more', 'finish']);
});

test('a lesson without passages has no passage screen', () => {
  assert.deepEqual(planSteps(1, [], false).map((s) => s.kind), ['open', 'section', 'more', 'finish']);
});

test('a section number past the last section is reported', () => {
  assert.deepEqual(sectionProblems(4, [{ section: 4 }, {}], [{ id: 'map', section: 1 }]), []);
  const found = sectionProblems(4, [{ section: 1 }, { section: 5 }], [{ id: 'map', section: 9 }]);
  assert.equal(found.length, 2);
  assert.match(found[0], /check #2: section 5 does not exist, the lesson has 4/);
  assert.match(found[1], /figure "map": section 9/);
});

test('an address names a screen, and other hashes are left alone', () => {
  for (const i of [0, 1, 7]) assert.equal(stepOfHash(hashOfStep(i), 8), i);
  assert.equal(stepOfHash('#step-9', 8), null);
  assert.equal(stepOfHash('#step-0', 8), null);
  assert.equal(stepOfHash('#main', 8), null);
});

test('moving a question to another section keeps the quiz version, changing it does not', () => {
  const q = { q: { zh: '谁？' }, options: [{ zh: '甲' }, { zh: '乙' }], answer: 1 };
  assert.equal(quizVersion([{ ...q, section: 2 }]), quizVersion([q]));
  assert.equal(quizVersion([{ ...q, section: 2 }]), quizVersion([{ ...q, section: 3 }]));
  assert.notEqual(quizVersion([q]), quizVersion([{ ...q, answer: 0 }]));
});

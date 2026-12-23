// Unit tests for quiz questions (src/lib/quiz.ts): shapes, grading, markup.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gradeChoice, gradeMatch, gradeOrder, prepare, problems, quizHtml, quizVersion, shuffled } from '../src/lib/quiz.ts';

const t = (zh: string, en?: string) => ({ zh, en });
const verse = { ref: '可 10:14', refEn: 'Mark 10:14', text: t('让小孩子到我这里来，不要禁止他们', 'Allow the little children to come to me! Don’t forbid them') };

test('an order question is right only when every item is tapped in the written order', () => {
  assert.equal(gradeOrder([0, 1, 2, 3], 4), true);
  assert.equal(gradeOrder([0, 2, 1, 3], 4), false);
  assert.equal(gradeOrder([0, 1, 2], 4), false);
});

test('a match question is right only when every left item has its own pair', () => {
  assert.equal(gradeMatch([0, 1, 2], 3), true);
  assert.equal(gradeMatch([1, 0, 2], 3), false);
  assert.equal(gradeMatch([0, 1], 3), false);
});

test('a choice is right when it is the answer', () => {
  assert.equal(gradeChoice(2, 2), true);
  assert.equal(gradeChoice(0, 2), false);
});

test('shuffled keeps every index once and never leaves the original order', () => {
  for (const random of [() => 0, () => 0.999, Math.random]) {
    for (let n = 2; n <= 5; n++) {
      const order = shuffled(n, random);
      assert.deepEqual([...order].sort(), Array.from({ length: n }, (_, i) => i));
      assert.notDeepEqual(order, Array.from({ length: n }, (_, i) => i));
    }
  }
  assert.deepEqual(shuffled(1), [0]);
});

test('a question with no type is a choice question and keeps its fields', () => {
  const q = prepare({ q: t('谁？'), options: [t('甲'), t('乙')], answer: 1, explain: t('因为乙。') });
  assert.equal(q.type, 'choice');
  assert.equal(q.answer, 1);
  assert.equal(q.options.length, 2);
});

test('a cloze question becomes a verse with a gap and the missing words as the first option', () => {
  const q = prepare({ type: 'cloze', verse: 'Mark 10:14', blank: t('小孩子', 'little children'), options: [t('门徒', 'disciples'), t('众人', 'crowds')] }, [verse]);
  assert.equal(q.answer, 0);
  assert.equal(q.options[0].zh, '小孩子');
  assert.equal(q.options.length, 3);
  assert.ok(q.q.zh.includes('让＿＿＿到我这里来'));
  assert.ok(q.q.zh.includes('可 10:14'));
  assert.ok(q.q.en!.includes('Allow the ＿＿＿ to come to me'));
});

test('shape problems are reported for each type', () => {
  assert.deepEqual(problems({ q: t('谁？'), options: [t('甲'), t('乙')], answer: 1 }), []);
  assert.equal(problems({ q: t('谁？'), options: [t('甲'), t('乙')], answer: 2 }).length, 1);
  assert.equal(problems({ type: 'order', items: [t('一'), t('二')] }).length, 1);
  assert.deepEqual(problems({ type: 'order', items: [t('一'), t('二'), t('三')] }), []);
  assert.equal(problems({ type: 'match', pairs: [{ left: t('甲'), right: t('乙') }] }).length, 1);
  assert.deepEqual(problems({ type: 'cloze', verse: 'Mark 10:14', blank: t('小孩子', 'little children'), options: [t('甲'), t('乙')] }, [verse]), []);
  assert.equal(problems({ type: 'cloze', verse: 'Mark 10:14', blank: t('大人'), options: [t('甲'), t('乙')] }, [verse]).length, 1);
  assert.equal(problems({ type: 'cloze', verse: 'Mark 1:1', blank: t('小孩子'), options: [t('甲'), t('乙')] }, [verse]).length, 1);
});

test('markup carries what the page script needs, and escapes text', () => {
  const choice = quizHtml(prepare({ q: t('<b>谁？'), options: [t('甲'), t('乙')], answer: 1 }), { n: 1, lessonId: 'new/01', qi: 0 });
  assert.ok(choice.includes('data-type="choice"') && choice.includes('data-answer="1"') && choice.includes('data-qi="0"'));
  assert.ok(choice.includes('&lt;b&gt;谁？') && !choice.includes('<b>谁'));
  const order = quizHtml(prepare({ type: 'order', items: [t('一'), t('二'), t('三')] }), { n: 2, lessonId: 'new/01' });
  assert.ok(order.includes('data-type="order"') && order.includes('data-item="2"') && !order.includes('data-answer') && !order.includes('data-qi'));
  const match = quizHtml(prepare({ type: 'match', pairs: [1, 2, 3].map((i) => ({ left: t(`左${i}`), right: t(`右${i}`, `R${i}`) })) }), { n: 3, lessonId: 'new/01', qi: 2 });
  assert.equal(match.split('<select').length - 1, 3);
  assert.ok(match.includes('右2 / R2') && match.includes('data-quiz-check'));
});

test('the lesson a question comes from is a link above it, and a wrong answer is named', () => {
  const html = quizHtml(prepare({ q: t('谁？'), options: [t('甲'), t('乙')], answer: 1 }), { n: 1, lessonId: 'new/01', from: { title: t('<课>'), url: '/learn/new/01/' } });
  assert.ok(html.indexOf('href="/learn/new/01/"') < html.indexOf('quiz-q') && html.includes('&lt;课&gt;'));
  assert.match(html, /wrong-msg.*答案是.*乙/s);
});

test('the quiz version changes when a question changes', () => {
  const a = [{ q: t('谁？'), options: [t('甲'), t('乙')], answer: 1 }];
  const b = [{ q: t('谁？'), options: [t('甲'), t('丙')], answer: 1 }];
  assert.equal(quizVersion(a), quizVersion(JSON.parse(JSON.stringify(a))));
  assert.notEqual(quizVersion(a), quizVersion(b));
});

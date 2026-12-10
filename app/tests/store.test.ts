// Unit tests for the local learning state (src/scripts/store.ts).
// Run with `npm test`: Node's own test runner, no extra package.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const mem = new Map<string, string>();
(globalThis as any).localStorage = {
  getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
  setItem: (k: string, v: string) => void mem.set(k, v),
  removeItem: (k: string) => void mem.delete(k),
};

const store = await import('../src/scripts/store.ts');

const day = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

beforeEach(() => {
  store.reset();
  store.update((s) => {
    s.review = {};
    s.verses = {};
  });
});

test('a right answer comes back after 1, 3, 7 and 21 days, then rests', () => {
  const key = 'deeper/521-mark-10#0';
  const gaps = [1, 3, 7, 21];
  for (let i = 0; i < gaps.length; i++) {
    store.recordQuiz('deeper/521-mark-10', 0, true);
    assert.deepEqual(store.get().review![key], { step: i + 1, due: day(gaps[i]) });
  }
  store.recordQuiz('deeper/521-mark-10', 0, true);
  assert.equal(store.get().review![key].due, '9999-12-31');
});

test('a wrong answer starts the question again and brings it back tomorrow', () => {
  store.recordQuiz('new/50-grief', 1, true);
  store.recordQuiz('new/50-grief', 1, true);
  store.recordQuiz('new/50-grief', 1, false);
  assert.deepEqual(store.get().review!['new/50-grief#1'], { step: 0, due: day(1) });
});

test('only questions that are due are offered, oldest first', () => {
  store.update((s) => {
    s.review = {
      'a#0': { step: 1, due: day(-2) },
      'b#0': { step: 1, due: day(3) },
      'c#0': { step: 2, due: day(-5) },
      'd#0': { step: 1, due: day(0) },
    };
  });
  assert.deepEqual(store.dueQuestions(), ['c#0', 'a#0', 'd#0']);
});

test('a saved verse is due the next day and follows the same gaps', () => {
  store.toggleVerse({ ref: '约 3:16', refEn: 'John 3:16', zh: '神爱世人', lesson: 'curious/01' });
  assert.equal(store.get().verses!['John 3:16'].due, day(1));
  store.recordVerse('John 3:16', true);
  assert.equal(store.get().verses!['John 3:16'].due, day(1));
  store.recordVerse('John 3:16', true);
  assert.equal(store.get().verses!['John 3:16'].due, day(3));
  store.toggleVerse({ ref: '约 3:16', refEn: 'John 3:16', zh: '神爱世人', lesson: 'curious/01' });
  assert.equal(store.get().verses!['John 3:16'], undefined);
});

test('a backup made before review existed still imports, and keeps settings whole', () => {
  store.importJson(JSON.stringify({ v: 1, completed: { 'new/01-start': '2026-01-01T00:00:00.000Z' }, days: ['2026-01-01'], settings: { lang: 'en' } }));
  const s = store.get();
  assert.equal(Object.keys(s.completed).length, 1);
  assert.deepEqual(s.notes, {});
  assert.equal(s.settings.lang, 'en');
  assert.equal(s.settings.theme, 'system');
  assert.throws(() => store.importJson('{"v":2}'));
});

test('export and import give back the same state', () => {
  store.setComplete('new/01-start', true);
  store.setNote('new/01-start', '一条笔记');
  store.recordQuiz('new/01-start', 0, true);
  const saved = store.exportJson();
  store.reset();
  assert.equal(Object.keys(store.get().completed).length, 0);
  store.importJson(saved);
  assert.equal(store.exportJson(), saved);
});

test('completing a lesson queues its unanswered questions for tomorrow; undoing takes them back', () => {
  store.recordQuiz('deeper/260-psalm-1', 1, true);
  const answered = store.get().review!['deeper/260-psalm-1#1'];
  assert.equal(store.setComplete('deeper/260-psalm-1', true, 4), 3);
  const r = store.get().review!;
  for (const i of [0, 2, 3]) assert.deepEqual(r[`deeper/260-psalm-1#${i}`], { due: day(1), step: 0, queued: true });
  assert.deepEqual(r['deeper/260-psalm-1#1'], answered);
  store.setComplete('deeper/260-psalm-1', false, 4);
  assert.deepEqual(Object.keys(store.get().review!), ['deeper/260-psalm-1#1']);
});

test('a queued question that is answered becomes an ordinary record', () => {
  store.setComplete('new/50-grief', true, 2);
  store.recordQuiz('new/50-grief', 0, true);
  assert.deepEqual(store.get().review!['new/50-grief#0'], { step: 1, due: day(1) });
  store.setComplete('new/50-grief', false, 2);
  assert.deepEqual(Object.keys(store.get().review!), ['new/50-grief#0']);
});

test('when a lesson quiz changes, only that lesson loses its old records, and a read lesson is queued again', () => {
  store.setQuizInfo({ 'a/x': { count: 2, version: 'v1' }, 'a/y': { count: 1, version: 'w1' } });
  store.recordQuiz('a/x', 0, true);
  store.recordQuiz('a/x', 1, true);
  store.recordQuiz('a/y', 0, true);
  store.setComplete('a/x', true, 2);
  assert.deepEqual(store.setQuizInfo({ 'a/x': { count: 3, version: 'v1' }, 'a/y': { count: 1, version: 'w1' } }), []);
  assert.deepEqual(store.setQuizInfo({ 'a/x': { count: 3, version: 'v2' }, 'a/y': { count: 1, version: 'w1' } }), ['a/x']);
  const r = store.get().review!;
  for (const i of [0, 1, 2]) assert.deepEqual(r[`a/x#${i}`], { due: day(1), step: 0, queued: true });
  assert.deepEqual(r['a/y#0'], { step: 1, due: day(1) });
  assert.equal(store.get().quiz!['a/x'], 'v2');
});

test('records saved before version codes existed are treated as old once', () => {
  store.update((s) => {
    s.review = { 'b/z#0': { step: 2, due: day(3) } };
    delete s.quiz;
  });
  assert.deepEqual(store.setQuizInfo({ 'b/z': { count: 1, version: 'k' } }), ['b/z']);
  assert.deepEqual(store.get().review, {});
  assert.deepEqual(store.setQuizInfo({ 'b/z': { count: 1, version: 'k' } }), []);
});

test('a question is remembered after three right answers in a row', () => {
  assert.equal(store.questionState(undefined), 'new');
  assert.equal(store.questionState({ due: day(1), step: 0, queued: true }), 'new');
  for (let i = 0; i < 2; i++) store.recordQuiz('c/m', 0, true);
  assert.equal(store.questionState(store.get().review!['c/m#0']), 'learning');
  store.recordQuiz('c/m', 0, true);
  assert.equal(store.questionState(store.get().review!['c/m#0']), 'remembered');
  store.setComplete('c/m', true, 1);
  store.setComplete('c/n', true, 2);
  assert.deepEqual(store.mastery(['c/m', 'c/n', 'c/o']), { read: 2, remembered: 1 });
});

test('a backup made before these fields existed still imports', () => {
  const old = { v: 1, completed: { 'curious/01': '2026-01-01T00:00:00Z' }, notes: { 'curious/01': 'hi' }, days: ['2026-01-01'], settings: { lang: 'both' }, review: { 'curious/01#0': { due: '2026-01-02', step: 1 } } };
  store.importJson(JSON.stringify(old));
  const s = store.get();
  assert.equal(s.settings.lang, 'both');
  assert.equal(s.settings.theme, 'system');
  assert.deepEqual(s.review, old.review);
  assert.equal(s.quiz, undefined);
  const back = JSON.parse(store.exportJson());
  assert.deepEqual(back.completed, old.completed);
});

test('importing a backup or clearing progress leaves nothing from before behind', () => {
  store.recordQuiz('d/q', 0, true);
  store.toggleVerse({ ref: '诗 23:1', refEn: 'Psalm 23:1', zh: '耶和华是我的牧者', lesson: 'd/q' });
  store.startPlan('p1', true);
  store.update((s) => (s.settings.size = 'l'));
  store.importJson(JSON.stringify({ v: 1, completed: {}, days: [] }));
  assert.equal(store.get().review, undefined);
  assert.equal(store.get().verses, undefined);
  assert.equal(store.get().plans, undefined);
  store.recordQuiz('d/q', 0, true);
  store.update((s) => (s.settings.size = 'xl'));
  store.reset();
  assert.equal(store.get().review, undefined);
  assert.equal(store.get().settings.size, 'xl');
});

test('words of a completed lesson come up the next day, follow the verse gaps, and leave with an undo', () => {
  store.setComplete('e/w', true, 0, ['grace', 'faith']);
  store.setComplete('e/v', true, 0, ['faith', 'church']);
  const w = store.get().words!;
  assert.deepEqual(w.grace, { lesson: 'e/w', due: day(1), step: 0, queued: true });
  assert.equal(w.faith.lesson, 'e/w');
  assert.equal(w.church.lesson, 'e/v');
  store.recordWord('grace', true);
  assert.deepEqual(store.get().words!.grace, { lesson: 'e/w', step: 1, due: day(1) });
  store.recordWord('grace', true);
  assert.equal(store.get().words!.grace.due, day(3));
  store.setComplete('e/w', false, 0);
  assert.deepEqual(Object.keys(store.get().words!).sort(), ['church', 'grace']);
  store.update((s) => (s.words!.church.due = day(-1)));
  assert.deepEqual(store.dueWords(), ['church']);
});

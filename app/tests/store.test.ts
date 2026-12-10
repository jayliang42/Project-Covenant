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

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

// Time is moved by hand: every test starts on 2027-03-01.
let now = '2027-03-01';
store.clock.today = () => now;
const day = (n: number) => store.addDays(n, '2027-03-01');
const go = (n: number) => (now = day(n));
const card = (key: string) => store.get().cards[key];

beforeEach(() => {
  now = '2027-03-01';
  store.reset();
});

// ---------- the four grades ----------

test('answered right each time it is due, a card comes back after 1, 3, 7 and 21 days, then rests', () => {
  const key = 'q:deeper/521-mark-10#0';
  let t = 0;
  for (const gap of [1, 3, 7, 21]) {
    store.rate(key, 3);
    assert.equal(card(key).due, day(t + gap));
    t += gap;
    go(t);
  }
  store.rate(key, 3);
  assert.equal(card(key).due, '9999-12-31');
});

test('"not yet" starts the card again tomorrow and counts misses in a row', () => {
  const key = 'v:John 3:16';
  store.rate(key, 3);
  go(1);
  store.rate(key, 3);
  go(4);
  store.rate(key, 1);
  assert.deepEqual(card(key), { step: 0, due: day(5), last: day(4), miss: 1 });
  go(5);
  store.rate(key, 1);
  assert.equal(card(key).miss, 2);
  assert.equal(store.struggling(card(key)), true);
  go(6);
  store.rate(key, 3);
  assert.equal(card(key).miss, undefined);
  // Back on time the day after a miss: one rung, no extra rung for the gap.
  assert.equal(card(key).step, 1);
});

test('"partly" keeps the card on its rung and brings it back after the same gap', () => {
  const key = 'w:grace';
  store.rate(key, 3);
  go(1);
  store.rate(key, 3);
  assert.equal(card(key).step, 2);
  for (const t of [4, 7, 10]) {
    go(t);
    store.rate(key, 2);
    assert.equal(card(key).step, 2);
    assert.equal(card(key).due, day(t + 3));
  }
});

test('"without thinking" climbs two rungs, at most', () => {
  store.rate('b:Genesis', 4);
  assert.deepEqual(card('b:Genesis'), { step: 2, due: day(3), last: day(0) });
  go(3);
  store.rate('b:Genesis', 4);
  assert.equal(card('b:Genesis').step, 4);
  assert.equal(card('b:Genesis').due, day(24));
});

// ---------- answers outside the schedule ----------

test('answering right again before the card is due does not move it up', () => {
  const key = 'q:new/50-grief#1';
  store.recordQuiz('new/50-grief', 1, true);
  store.recordQuiz('new/50-grief', 1, true);
  store.recordQuiz('new/50-grief', 1, true);
  assert.deepEqual(card(key), { step: 1, due: day(1), last: day(0) });
  store.rate(key, 4);
  assert.equal(card(key).step, 1);
});

test('a wrong answer before the card is due still starts it again', () => {
  const key = 'q:new/50-grief#1';
  store.rate(key, 3);
  go(1);
  store.rate(key, 3);
  store.rate(key, 1);
  assert.deepEqual(card(key), { step: 0, due: day(2), last: day(1), miss: 1 });
});

test('a card answered right long after it was due climbs one rung more', () => {
  const key = 'v:Psalm 23:1';
  store.rate(key, 3);
  go(5);
  store.rate(key, 3);
  assert.equal(card(key).step, 3);
  assert.equal(card(key).due, day(12));
});

test('a long gap and "without thinking" together still climb only two rungs', () => {
  const key = 'v:Psalm 23:1';
  store.rate(key, 3);
  go(30);
  store.rate(key, 4);
  assert.equal(card(key).step, 3);
});

// ---------- flags and word cards ----------

test('a card marked easy to mix up uses shorter gaps and climbs one rung at a time', () => {
  const key = 'w:mercy';
  store.setFlag(key, true);
  store.rate(key, 4);
  assert.equal(card(key).step, 1);
  assert.equal(card(key).due, day(1));
  go(1);
  store.rate(key, 3, 'explain');
  assert.equal(card(key).due, day(2));
  store.setFlag(key, false);
  assert.equal(card(key).flag, undefined);
});

test('a word stops at rung 2 until it has been explained in the reader\'s own words', () => {
  const key = 'w:grace';
  store.rate(key, 4);
  assert.equal(card(key).step, 2);
  go(3);
  store.rate(key, 4);
  assert.equal(card(key).step, 2);
  go(6);
  store.rate(key, 3, 'explain');
  assert.equal(card(key).step, 3);
  // Other kinds of card are not held back.
  store.rate('v:John 1:1', 4);
  assert.equal(card('v:John 1:1').step, 2);
  store.rate('b:Ruth', 3);
  go(7);
  store.rate('b:Ruth', 4);
  assert.equal(card('b:Ruth').step, 3);
});

test('a preview shows what each grade would do and saves nothing', () => {
  store.rate('q:a/b#0', 3);
  go(1);
  const before = store.exportJson();
  assert.equal(store.preview('q:a/b#0', 1).due, day(2));
  assert.equal(store.preview('q:a/b#0', 2).due, day(2));
  assert.equal(store.preview('q:a/b#0', 3).due, day(4));
  assert.equal(store.preview('q:a/b#0', 4).due, day(8));
  assert.equal(store.exportJson(), before);
});

// ---------- what is due ----------

test('due cards come flagged first, then oldest first, and can be asked for by kind', () => {
  store.update((s) => {
    s.cards = {
      'q:a#0': { step: 1, due: day(-2) },
      'q:b#0': { step: 1, due: day(3) },
      'w:faith': { step: 2, due: day(-5) },
      'v:John 3:16': { step: 1, due: day(0), flag: true },
      'q:d#0': { step: 1, due: day(0) },
    };
  });
  assert.deepEqual(store.dueCards(), ['v:John 3:16', 'w:faith', 'q:a#0', 'q:d#0']);
  assert.deepEqual(store.dueCards(undefined, undefined, 'q'), ['q:a#0', 'q:d#0']);
});

test('a card is remembered from rung 3, and a course counts its remembered questions', () => {
  assert.equal(store.cardState(undefined), 'new');
  assert.equal(store.cardState({ due: day(1), step: 0, queued: true }), 'new');
  store.recordQuiz('c/m', 0, true);
  go(1);
  store.recordQuiz('c/m', 0, true);
  assert.equal(store.cardState(card('q:c/m#0')), 'learning');
  go(4);
  store.recordQuiz('c/m', 0, true);
  assert.equal(store.cardState(card('q:c/m#0')), 'remembered');
  store.setComplete('c/m', true, 1);
  store.setComplete('c/n', true, 2);
  assert.deepEqual(store.mastery(['c/m', 'c/n', 'c/o']), { read: 2, remembered: 1 });
});

// ---------- lessons, words and verses ----------

test('completing a lesson queues its unanswered questions and words for tomorrow; undoing takes them back', () => {
  store.recordQuiz('deeper/260-psalm-1', 1, true);
  const answered = card('q:deeper/260-psalm-1#1');
  assert.equal(store.setComplete('deeper/260-psalm-1', true, 4, ['psalm', 'grace']), 3);
  for (const i of [0, 2, 3]) assert.deepEqual(card(`q:deeper/260-psalm-1#${i}`), { step: 0, due: day(1), queued: true });
  assert.deepEqual(card('q:deeper/260-psalm-1#1'), answered);
  assert.deepEqual(card('w:psalm'), { step: 0, due: day(1), queued: true, from: 'deeper/260-psalm-1' });
  store.rate('w:grace', 3);
  store.setComplete('deeper/260-psalm-1', false, 4);
  assert.deepEqual(Object.keys(store.get().cards).sort(), ['q:deeper/260-psalm-1#1', 'w:grace']);
});

test('a word already brought in by another lesson keeps its first lesson', () => {
  store.setComplete('e/w', true, 0, ['faith']);
  store.setComplete('e/v', true, 0, ['faith', 'church']);
  assert.equal(card('w:faith').from, 'e/w');
  assert.equal(card('w:church').from, 'e/v');
});

test('a queued question answered the same day counts as new and climbs', () => {
  store.setComplete('new/50-grief', true, 2);
  store.recordQuiz('new/50-grief', 0, true);
  assert.deepEqual(card('q:new/50-grief#0'), { step: 1, due: day(1), last: day(0) });
});

test('a saved verse is due the next day; removing it removes its card', () => {
  store.toggleVerse({ ref: '约 3:16', refEn: 'John 3:16', zh: '神爱世人', lesson: 'curious/01' });
  assert.equal(store.get().saved['John 3:16'].added, day(0));
  assert.deepEqual(card('v:John 3:16'), { step: 0, due: day(1), queued: true });
  go(1);
  store.rate('v:John 3:16', 3);
  assert.equal(card('v:John 3:16').due, day(2));
  store.toggleVerse({ ref: '约 3:16', refEn: 'John 3:16', zh: '神爱世人', lesson: 'curious/01' });
  assert.equal(store.get().saved['John 3:16'], undefined);
  assert.equal(card('v:John 3:16'), undefined);
});

// ---------- quiz versions ----------

test('when a lesson quiz changes, only that lesson loses its question cards, and a read lesson is queued again', () => {
  store.setQuizInfo({ 'a/x': { count: 2, version: 'v1' }, 'a/y': { count: 1, version: 'w1' } });
  store.recordQuiz('a/x', 0, true);
  store.recordQuiz('a/x', 1, true);
  store.recordQuiz('a/y', 0, true);
  store.setComplete('a/x', true, 2);
  assert.deepEqual(store.setQuizInfo({ 'a/x': { count: 3, version: 'v1' }, 'a/y': { count: 1, version: 'w1' } }), []);
  assert.deepEqual(store.setQuizInfo({ 'a/x': { count: 3, version: 'v2' }, 'a/y': { count: 1, version: 'w1' } }), ['a/x']);
  for (const i of [0, 1, 2]) assert.deepEqual(card(`q:a/x#${i}`), { step: 0, due: day(1), queued: true });
  assert.equal(card('q:a/y#0').step, 1);
  assert.equal(store.get().quiz['a/x'], 'v2');
});

// ---------- saving, backups and the old format ----------

test('export and import give back the same state', () => {
  store.setComplete('new/01-start', true);
  store.setNote('new/01-start', '一条笔记');
  store.recordQuiz('new/01-start', 0, true);
  store.setFlag('w:grace', true);
  const saved = store.exportJson();
  store.reset();
  assert.equal(Object.keys(store.get().completed).length, 0);
  store.importJson(saved);
  assert.equal(store.exportJson(), saved);
});

test('a version 1 backup is refused', () => {
  assert.throws(() => store.importJson(JSON.stringify({ v: 1, completed: {}, days: [] })));
  assert.throws(() => store.importJson('{"v":2}'));
});

test('a version 1 state on the device is dropped; its language, theme and path are kept', () => {
  mem.clear();
  mem.set('covenant-learn:v1', JSON.stringify({ v: 1, track: 'seeking', completed: { 'a/b': 'x' }, settings: { lang: 'en', theme: 'dark' }, review: { 'a/b#0': { step: 1, due: '2027-01-01' } } }));
  const s = store.load();
  assert.equal(s.v, 2);
  assert.equal(s.track, 'seeking');
  assert.equal(s.settings.lang, 'en');
  assert.equal(s.settings.theme, 'dark');
  assert.deepEqual(s.completed, {});
  assert.deepEqual(s.cards, {});
  assert.equal(mem.has('covenant-learn:v1'), false);
  assert.equal(JSON.parse(mem.get('covenant-learn:v2')!).v, 2);
});

test('importing a backup or clearing progress leaves nothing from before behind', () => {
  store.recordQuiz('d/q', 0, true);
  store.toggleVerse({ ref: '诗 23:1', refEn: 'Psalm 23:1', zh: '耶和华是我的牧者', lesson: 'd/q' });
  store.startPlan('p1', true);
  store.update((s) => (s.settings.size = 'l'));
  store.importJson(JSON.stringify({ v: 2, completed: {}, days: [] }));
  assert.deepEqual(store.get().cards, {});
  assert.deepEqual(store.get().saved, {});
  assert.equal(store.get().plans, undefined);
  store.recordQuiz('d/q', 0, true);
  store.update((s) => (s.settings.size = 'xl'));
  store.reset();
  assert.deepEqual(store.get().cards, {});
  assert.equal(store.get().settings.size, 'xl');
});

test('a round holds at most twelve due cards, flagged first, and leaves out cards the page cannot show', () => {
  store.update((s) => {
    for (let i = 0; i < 20; i++) s.cards[`q:a/l${String(i).padStart(2, '0')}#0`] = { step: 1, due: day(-i) };
    s.cards['w:gone'] = { step: 1, due: day(-30) };
    s.cards['w:grace'] = { step: 1, due: day(0), flag: true };
  });
  const round = store.planRound(undefined, undefined, (k) => k !== 'w:gone', ['b:Ruth']).keys;
  assert.equal(round.length, store.ROUND_SIZE);
  assert.equal(round[0], 'w:grace');
  assert.equal(round[1], 'q:a/l19#0');
  assert.equal(round.includes('w:gone'), false);
  assert.equal(round.includes('b:Ruth'), false);
});

test('new pack cards fill the room left in a round, at most five a day, and skip cards already met', () => {
  store.update((s) => (s.cards['q:a/x#0'] = { step: 1, due: day(0) }));
  store.rate('b:Ruth', 3);
  const keys = ['b:Genesis', 'b:Exodus', 'b:Ruth', 'b:Leviticus', 'b:Numbers', 'b:Deuteronomy', 'b:Joshua', 'b:Judges'];
  const r = store.planRound(undefined, undefined, undefined, keys);
  assert.deepEqual(r.keys, ['q:a/x#0', 'b:Genesis', 'b:Exodus', 'b:Leviticus', 'b:Numbers', 'b:Deuteronomy']);
  assert.deepEqual([...r.fresh], ['b:Genesis', 'b:Exodus', 'b:Leviticus', 'b:Numbers', 'b:Deuteronomy']);
  for (let i = 0; i < 3; i++) store.noteNew();
  assert.equal(store.newLeft(), 2);
  assert.equal(store.planRound(undefined, undefined, undefined, keys).fresh.size, 2);
  go(1);
  assert.equal(store.newLeft(), 5);
});

test('starting and stopping a pack, and counting its cards', () => {
  store.setPack('books-law', true);
  assert.equal(store.get().packs['books-law'], day(0));
  go(2);
  store.setPack('books-law', true);
  assert.equal(store.get().packs['books-law'], day(0));
  store.rate('b:Genesis', 3);
  store.update((s) => (s.cards['b:Exodus'] = { step: 3, due: day(9), last: day(2) }));
  assert.deepEqual(store.packNumbers(['b:Genesis', 'b:Exodus', 'b:Leviticus']), { met: 2, remembered: 1, total: 3 });
  store.setPack('books-law', false);
  assert.equal(store.get().packs['books-law'], undefined);
});

test('a half-read lesson: where to go on, and which lesson was last', () => {
  const s = (reading: object, completed = {}) => ({ ...store.get(), reading, completed }) as ReturnType<typeof store.get>;
  assert.equal(store.resumeStep('a', s({})), 0);
  assert.equal(store.resumeStep('a', s({ a: { step: 5, total: 18 } })), 5);
  assert.equal(store.resumeStep('a', s({ a: { step: 17, total: 18 } })), 0); // the last screen
  assert.equal(store.resumeStep('a', s({ a: { step: 5, total: 18 } }, { a: '2027-03-01' })), 0);
  assert.equal(store.halfRead(s({ a: { step: 5, total: 18, at: '2027-03-01T08:00' }, b: { step: 2, total: 9, at: '2027-03-02T08:00' } })), 'b');
  assert.equal(store.halfRead(s({})), undefined);
});

test('answers are kept for one version of the questions', () => {
  store.saveStep('a', 3, 10);
  store.saveAnswer('a', 0, { first: false, pick: [2] }, 'v1');
  store.saveAnswer('a', 1, { first: true, pick: [0] }, 'v1');
  assert.deepEqual(Object.keys(store.answersOf('a', 'v1')), ['0', '1']);
  assert.deepEqual(store.answersOf('a', 'v2'), {});
  store.saveAnswer('a', 1, { first: true, pick: [0] }, 'v2');
  assert.deepEqual(Object.keys(store.answersOf('a', 'v2')), ['1']);
  store.clearAnswers('a');
  assert.deepEqual(store.answersOf('a', 'v2'), {});
  assert.equal(store.get().reading.a.again, 'v2');
  assert.equal(store.get().reading.a.step, 3);
});

// Local-only learning state. Nothing leaves the device; there are no accounts.
// The same key is read by the inline boot script in AppLayout.astro.

export const KEY = 'covenant-learn:v1';

export type LangMode = 'zh' | 'en' | 'both';
export interface State {
  v: 1;
  track?: string;
  /** lessonId -> ISO date completed */
  completed: Record<string, string>;
  /** lessonId -> private reflection note (stored locally only) */
  notes: Record<string, string>;
  /** last opened lesson id */
  last?: string;
  /** distinct local dates (YYYY-MM-DD) with any completed lesson */
  days: string[];
  settings: { lang: LangMode; theme: 'system' | 'light' | 'dark'; size: 'm' | 'l' | 'xl'; pair?: 'sentence' | 'paragraph' };
  /**
   * Spaced review of quiz questions: "lessonId#index" -> next due date and how many times in a row it was right.
   * `queued` marks a question the reader has not answered yet: it was put here when the lesson was marked complete.
   */
  review?: Record<string, ReviewRecord>;
  /** lessonId -> version code of the quiz its review records were made for (see quizVersion in lib/quiz.ts). */
  quiz?: Record<string, string>;
  /** Verses the reader saved, keyed by English reference. Reviewed the same way. */
  verses?: Record<string, SavedVerse>;
  /** Glossary words from lessons the reader completed: term id -> the lesson that brought it in, and its schedule. */
  words?: Record<string, WordRecord>;
  /** The add-to-home-screen hint (iPhone and iPad Safari only): when it was shown after a lesson, and whether the reader closed it. */
  homeHint?: { shown?: string; closed?: string };
  /** Reading plans the reader started: plan id -> start date and finished day numbers. */
  plans?: Record<string, { start: string; done: number[] }>;
}
export interface ReviewRecord { due: string; step: number; queued?: true }
export interface WordRecord { lesson: string; due: string; step: number; queued?: true }
export interface SavedVerse { ref: string; refEn: string; zh: string; en?: string; lesson: string; added: string; due: string; step: number }

const fresh = (): State => ({
  v: 1,
  completed: {},
  notes: {},
  days: [],
  settings: { lang: 'zh', theme: 'system', size: 'm' },
});

export function load(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.v === 1) {
      return {
        ...fresh(),
        ...raw,
        notes: raw.notes && typeof raw.notes === 'object' ? raw.notes : {},
        settings: { ...fresh().settings, ...raw.settings },
      };
    }
  } catch {
    /* storage unavailable or corrupted: start fresh */
  }
  return fresh();
}

let state = load();
const listeners = new Set<(s: State) => void>();

export const get = () => state;
export function update(fn: (s: State) => void) {
  fn(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* private mode etc.: keep working in memory */
  }
  listeners.forEach((l) => l(state));
}
/** Re-read after another tab changed storage (no write back, so tabs never ping-pong). */
export function refresh() {
  state = load();
  listeners.forEach((l) => l(state));
}
export const subscribe = (fn: (s: State) => void) => (listeners.add(fn), () => listeners.delete(fn));

export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Mark a lesson complete or not. On completing, the questions the reader has not answered go into
 * tomorrow's review, so a lesson that was only read still comes back. Taking the mark off removes
 * those unanswered questions again; answered ones stay. Returns how many questions were queued.
 */
export function setComplete(id: string, done: boolean, questions = quizInfo[id]?.count || 0, words: string[] = []): number {
  let queued = 0;
  update((s) => {
    if (done) {
      s.completed[id] = new Date().toISOString();
      const t = today();
      if (!s.days.includes(t)) s.days = [...s.days, t].slice(-400);
      queued = queueUnanswered(s, id, questions);
      const all = { ...(s.words || {}) };
      for (const w of words) if (!all[w]) all[w] = { lesson: id, due: addDays(1), step: 0, queued: true };
      if (words.length) s.words = all;
    } else {
      if (s.words) s.words = Object.fromEntries(Object.entries(s.words).filter(([, w]) => !(w.lesson === id && w.queued)));
      delete s.completed[id];
      const review = { ...(s.review || {}) };
      for (const key of Object.keys(review)) if (lessonOf(key) === id && review[key].queued) delete review[key];
      s.review = review;
    }
  });
  return queued;
}

export function setNote(id: string, text: string) {
  update((s) => {
    if (text.trim()) s.notes[id] = text;
    else delete s.notes[id];
  });
}

/** Days studied in the current week (Mon–Sun). Gentle stat; no streak pressure. */
export function daysThisWeek(s = state) {
  const now = new Date();
  const monday = new Date(now);
  monday.setHours(0, 0, 0, 0);
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  return s.days.filter((d) => new Date(`${d}T00:00:00`) >= monday).length;
}

export function exportJson() {
  return JSON.stringify(state, null, 2);
}
export function importJson(text: string) {
  const data = JSON.parse(text);
  if (!data || data.v !== 1 || typeof data.completed !== 'object') throw new Error('not a Covenant Learn backup');
  update((s) =>
    replace(s, {
      ...fresh(),
      ...data,
      notes: data.notes && typeof data.notes === 'object' ? data.notes : {},
      settings: { ...fresh().settings, ...data.settings },
    }),
  );
}
/** Clears everything except the reading settings: lessons, notes, review records, saved verses and plans. */
export function reset() {
  update((s) => replace(s, { ...fresh(), settings: s.settings }));
}
/** Swap the whole state in place, so no field from before survives (listeners keep the same object). */
function replace(s: State, next: State) {
  for (const k of Object.keys(s)) delete (s as unknown as Record<string, unknown>)[k];
  Object.assign(s, next);
}

// ---------- spaced review (all on this device) ----------
/** Days until a question or verse comes back after 1, 2, 3, 4 right answers in a row. After that it rests. */
const GAPS = [1, 3, 7, 21];
const addDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const nextStep = (step: number, right: boolean) => {
  const s = right ? step + 1 : 0;
  return { step: s, due: s > GAPS.length ? '9999-12-31' : addDays(GAPS[Math.max(0, s - 1)]) };
};
export function recordQuiz(lessonId: string, index: number, right: boolean) {
  update((s) => {
    const key = `${lessonId}#${index}`;
    s.review = { ...(s.review || {}), [key]: nextStep(s.review?.[key]?.step || 0, right) };
    stamp(s, lessonId);
  });
}

// ---------- questions that come back, quiz versions, mastery ----------
const lessonOf = (key: string) => key.slice(0, key.lastIndexOf('#'));
/** What the pages told us about each lesson's quiz: how many questions, and the version code of the current set. */
let quizInfo: Record<string, { count: number; version?: string }> = {};
const stamp = (s: State, id: string) => {
  const v = quizInfo[id]?.version;
  if (v && s.quiz?.[id] !== v) s.quiz = { ...(s.quiz || {}), [id]: v };
};
function queueUnanswered(s: State, id: string, count: number): number {
  const review = { ...(s.review || {}) };
  let n = 0;
  for (let i = 0; i < count; i++) {
    const key = `${id}#${i}`;
    if (!review[key]) {
      review[key] = { due: addDays(1), step: 0, queued: true };
      n += 1;
    }
  }
  if (n) {
    s.review = review;
    stamp(s, id);
  }
  return n;
}
/**
 * Tell the store about lessons' quizzes (the lesson page does this for itself, the course map for all).
 * Review records are kept per "lesson, question number", so when a lesson's questions are rewritten its
 * old records would land on different questions. For every lesson whose stored version code differs from
 * the current one, the old records are dropped; if the lesson was read, its questions are queued again.
 * Records made before version codes existed count as old. Nothing else in the reader's data is touched.
 * Returns the ids of the lessons that were reset.
 */
export function setQuizInfo(lessons: Record<string, { count: number; version?: string }>): string[] {
  quizInfo = { ...quizInfo, ...lessons };
  const withRecords = new Set(Object.keys(state.review || {}).map(lessonOf));
  const stale = [...withRecords].filter((id) => lessons[id]?.version && state.quiz?.[id] !== lessons[id].version);
  if (!stale.length) return [];
  update((s) => {
    const review = { ...(s.review || {}) };
    for (const key of Object.keys(review)) if (stale.includes(lessonOf(key))) delete review[key];
    s.review = review;
    for (const id of stale) {
      if (s.completed[id]) queueUnanswered(s, id, lessons[id].count);
      stamp(s, id);
    }
  });
  return stale;
}
/** A question is remembered after three right answers in a row: by then it has come back after 1 day and after 3 days. */
export const REMEMBERED_STEP = 3;
export const questionState = (r?: ReviewRecord): 'new' | 'learning' | 'remembered' => (!r || r.queued ? 'new' : r.step >= REMEMBERED_STEP ? 'remembered' : 'learning');
/** For a set of lessons (a course): how many were read, and how many of their questions are remembered. */
export function mastery(lessonIds: string[], s = state) {
  const ids = new Set(lessonIds);
  let remembered = 0;
  for (const [key, r] of Object.entries(s.review || {})) if (ids.has(lessonOf(key)) && questionState(r) === 'remembered') remembered += 1;
  return { read: lessonIds.filter((id) => s.completed[id]).length, remembered };
}
export const dueQuestions = (s = state) => Object.entries(s.review || {}).filter(([, v]) => v.due <= today()).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([k]) => k);
export function toggleVerse(v: Omit<SavedVerse, 'added' | 'due' | 'step'>) {
  update((s) => {
    const all = { ...(s.verses || {}) };
    if (all[v.refEn]) delete all[v.refEn];
    else all[v.refEn] = { ...v, added: today(), due: addDays(1), step: 0 };
    s.verses = all;
  });
}
export function recordVerse(refEn: string, right: boolean) {
  update((s) => {
    const v = s.verses?.[refEn];
    if (v) s.verses = { ...s.verses, [refEn]: { ...v, ...nextStep(v.step, right) } };
  });
}
export const dueVerses = (s = state) => Object.values(s.verses || {}).filter((v) => v.due <= today());
/** Word cards follow the same gaps as verses. */
export function recordWord(id: string, right: boolean) {
  update((s) => {
    const w = s.words?.[id];
    if (w) s.words = { ...s.words, [id]: { lesson: w.lesson, ...nextStep(w.step, right) } };
  });
}
export const dueWords = (s = state) => Object.entries(s.words || {}).filter(([, w]) => w.due <= today()).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([id]) => id);
export function startPlan(id: string, on: boolean) {
  update((s) => {
    const all = { ...(s.plans || {}) };
    if (on) all[id] = all[id] || { start: today(), done: [] };
    else delete all[id];
    s.plans = all;
  });
}
export function togglePlanDay(id: string, day: number) {
  update((s) => {
    const p = s.plans?.[id] || { start: today(), done: [] };
    const done = p.done.includes(day) ? p.done.filter((d) => d !== day) : [...p.done, day];
    s.plans = { ...(s.plans || {}), [id]: { ...p, done } };
  });
}
/** All notes as plain text, for people who want them outside the app. */
export function notesAsText(titleOf: (id: string) => string) {
  return Object.entries(state.notes || {})
    .filter(([, t]) => t.trim())
    .map(([id, t]) => `# ${titleOf(id)}\n\n${t.trim()}\n`)
    .join('\n');
}

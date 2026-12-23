// Local-only learning state. Nothing leaves the device; there are no accounts.
// The same key is read by the inline boot script in AppLayout.astro.

export const KEY = 'covenant-learn:v2';
/** The first version of the state. Only its reading settings and chosen path are carried over, once. */
const OLD_KEY = 'covenant-learn:v1';

export type LangMode = 'zh' | 'en' | 'both';

/**
 * One schedule for every kind of card. The key says what the card is:
 * `q:<lessonId>#<index>` a quiz question, `w:<glossary id>` a word, `v:<English reference>` a verse,
 * `b:<English book name>` a Bible book, `p:<slug of the English name>` a person,
 * `l:<anchor on the library's places page>` a place, `t:<anchor of a stop on the First Steps page>` a story stop.
 */
export interface Card {
  /** How many rungs up the ladder the card is. 0 = starting again; above GAPS.length = resting. */
  step: number;
  /** Local date (YYYY-MM-DD) the card is next due. */
  due: string;
  /** Local date of the last answer. Absent until the card is first answered. */
  last?: string;
  /** The reader marked this card as easy to mix up. */
  flag?: true;
  /** Put here unanswered, when a lesson was marked complete or a verse was saved. Counts as new. */
  queued?: true;
  /** How many times in a row the reader could not recall it. */
  miss?: number;
  /** For word cards: the lesson that brought the word in, so undoing that lesson can take it out again. */
  from?: string;
}

/** A verse the reader saved. Its schedule is the card `v:<refEn>`. */
export interface SavedVerse { ref: string; refEn: string; zh: string; en?: string; lesson: string; added: string }

/** What the reader gave as the final answer to a lesson question, so the page can show it again. */
export interface Answer {
  /** Right at the first try. */
  first: boolean;
  /** The first answer, when it was wrong. */
  wrong?: number[];
  /** Option, order or matches chosen last. Missing while the second try is still open. */
  pick?: number[];
}
/** A lesson read step by step: where the reader is, and the answers so far. */
export interface Reading { step?: number; total?: number; at?: string; quiz?: string; again?: string; answers?: Record<string, Answer> }

export interface State {
  v: 2;
  track?: string;
  /** lessonId -> ISO date completed */
  completed: Record<string, string>;
  /** lessonId -> private reflection note (stored locally only) */
  notes: Record<string, string>;
  /** last opened lesson id */
  last?: string;
  /** distinct local dates (YYYY-MM-DD) with any completed lesson */
  days: string[];
  settings: { lang: LangMode; theme: 'system' | 'light' | 'dark'; size: 'm' | 'l' | 'xl'; pair?: 'sentence' | 'paragraph'; listen?: boolean; /** lessons with a step view: 'whole' shows them as one page */ lesson?: 'whole'; /** daily review reminder time "HH:MM" (apps only) */ remind?: string };
  /** Every scheduled card, keyed as described on Card. */
  cards: Record<string, Card>;
  /** lessonId -> version code of the quiz its question cards were made for (see quizVersion in lib/quiz.ts). */
  quiz: Record<string, string>;
  /** Verses the reader saved, keyed by English reference. */
  saved: Record<string, SavedVerse>;
  /** Card packs the reader started: pack id -> start date. */
  packs: Record<string, string>;
  /** How many new cards from packs the reader has met today, so a day brings at most NEW_PER_DAY. */
  introduced?: { day: string; n: number };
  /** The add-to-home-screen hint (iPhone and iPad Safari only): when it was shown after a lesson, and whether the reader closed it. */
  homeHint?: { shown?: string; closed?: string };
  /** lessonId -> place and answers in a lesson read step by step. */
  reading: Record<string, Reading>;
  /** Reading plans the reader started: plan id -> start date and finished day numbers. */
  plans?: Record<string, { start: string; done: number[] }>;
}

const fresh = (): State => ({
  v: 2,
  completed: {},
  notes: {},
  days: [],
  settings: { lang: 'zh', theme: 'system', size: 'm' },
  cards: {},
  quiz: {},
  saved: {},
  packs: {},
  reading: {},
});

const obj = <T>(x: unknown): Record<string, T> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, T>) : {});

/** Fill in any missing part of a saved state, so older or partial copies of version 2 still load. */
function normalise(raw: Partial<State>): State {
  return {
    ...fresh(),
    ...raw,
    v: 2,
    completed: obj(raw.completed),
    notes: obj(raw.notes),
    days: Array.isArray(raw.days) ? raw.days : [],
    settings: { ...fresh().settings, ...obj(raw.settings) },
    cards: obj(raw.cards),
    quiz: obj(raw.quiz),
    saved: obj(raw.saved),
    packs: obj(raw.packs),
    reading: obj(raw.reading),
    introduced: raw.introduced && typeof raw.introduced.day === 'string' ? raw.introduced : undefined,
  };
}

export function load(): State {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (raw && raw.v === 2) return normalise(raw);
    // A version 1 state is not converted. The reader keeps the language, theme and path they chose.
    const old = JSON.parse(localStorage.getItem(OLD_KEY) || 'null');
    if (old && typeof old === 'object') {
      const next = fresh();
      next.settings = { ...next.settings, ...obj(old.settings) };
      if (typeof old.track === 'string') next.track = old.track;
      localStorage.removeItem(OLD_KEY);
      localStorage.setItem(KEY, JSON.stringify(next));
      return next;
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

// ---------- dates ----------
const pad = (n: number) => String(n).padStart(2, '0');
/** The clock. Tests replace `clock.today` to move time. */
export const clock = {
  today: () => {
    const d = new Date();
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  },
};
export const today = () => clock.today();
const dayNumber = (d: string) => Math.round(Date.parse(`${d}T00:00:00Z`) / 864e5);
const fromDayNumber = (n: number) => new Date(n * 864e5).toISOString().slice(0, 10);
export const addDays = (n: number, from = today()) => fromDayNumber(dayNumber(from) + n);
/** Whole days from `a` to `b`. */
export const daysBetween = (a: string, b: string) => dayNumber(b) - dayNumber(a);

/**
 * Mark a lesson complete or not. On completing, the questions the reader has not answered go into
 * tomorrow's review, so a lesson that was only read still comes back, and so do the lesson's words.
 * Taking the mark off removes those unanswered cards again; answered ones stay.
 * Returns how many questions were queued.
 */
export function setComplete(id: string, done: boolean, questions = quizInfo[id]?.count || 0, words: string[] = []): number {
  let queued = 0;
  update((s) => {
    if (done) {
      s.completed[id] = new Date().toISOString();
      const t = today();
      if (!s.days.includes(t)) s.days = [...s.days, t].slice(-400);
      queued = queueUnanswered(s, id, questions);
      for (const w of words) if (!s.cards[`w:${w}`]) s.cards[`w:${w}`] = { step: 0, due: addDays(1), queued: true, from: id };
    } else {
      delete s.completed[id];
      for (const [key, c] of Object.entries(s.cards)) {
        if (!c.queued) continue;
        if ((key.startsWith('q:') && lessonOf(key) === id) || (key.startsWith('w:') && c.from === id)) delete s.cards[key];
      }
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
  if (!data || data.v !== 2 || typeof data.completed !== 'object') throw new Error('not a Covenant Learn backup');
  update((s) => replace(s, normalise(data)));
}
/** Clears everything except the reading settings: lessons, notes, cards, saved verses, packs and plans. */
export function reset() {
  update((s) => replace(s, { ...fresh(), settings: s.settings }));
}
/** Swap the whole state in place, so no field from before survives (listeners keep the same object). */
function replace(s: State, next: State) {
  for (const k of Object.keys(s)) delete (s as unknown as Record<string, unknown>)[k];
  Object.assign(s, next);
}

// ---------- grading and the schedule (all on this device) ----------
/**
 * Days until a card comes back once it has climbed 1, 2, 3 or 4 rungs. Rung 0 comes back the next day.
 * A card above the last rung rests and is not shown again.
 */
export const GAPS = [1, 3, 7, 21];
/** A card marked "easy to mix up" uses gaps one rung shorter. */
export const FLAG_GAPS = [1, 1, 3, 7];
const REST = '9999-12-31';
/** A card is remembered from rung 3: by then it was answered right after 1 day and again after 3 days. */
export const REMEMBERED_STEP = 3;
/** Word cards are recalled on rungs 0 and 1 and explained in the reader's own words from rung 2. */
export const EXPLAIN_STEP = 2;

/** The four answers a reader can give. 1 no, 2 partly, 3 yes, 4 without thinking. A quiz question gives 3 or 1. */
export type Grade = 1 | 2 | 3 | 4;
export type Mode = 'recall' | 'explain' | 'listen';

export const kindOf = (key: string) => key.slice(0, key.indexOf(':')) as 'q' | 'w' | 'v' | 'b' | 'p' | 'l' | 't';
const lessonOf = (key: string) => key.slice(2, key.lastIndexOf('#'));

/** Days until the card comes back from this rung. */
export const gapFor = (step: number, flag = false) => {
  if (step <= 0) return 1;
  const gaps = flag ? FLAG_GAPS : GAPS;
  return step > gaps.length ? Infinity : gaps[step - 1];
};
const dueFrom = (step: number, flag: boolean, on: string) => (step > GAPS.length ? REST : addDays(gapFor(step, flag), on));

/** Due today or earlier, or never answered yet. Only a due card can climb. */
export const isDue = (c: Card | undefined, on = today()) => !c || Boolean(c.queued) || c.due <= on;

/**
 * What a grade would do to a card, without saving it. Used to print on each button when the card comes back.
 * The rules are written out in app/REVIEW_RULES.md.
 */
export function preview(key: string, grade: Grade, mode: Mode = 'recall', s = state, on = today()): Card {
  const c = s.cards[key];
  const flag = Boolean(c?.flag);
  const step = c && !c.queued ? c.step : 0;
  const base: Card = { step, due: c?.due || on, last: on };
  if (flag) base.flag = true;
  if (c?.from) base.from = c.from;

  if (grade === 1) {
    return { ...base, step: 0, due: addDays(1, on), miss: (c?.miss || 0) + 1 };
  }
  // A card answered before it is due keeps its place: answering it again the same day cannot push it up.
  if (!isDue(c, on)) return { ...base, due: c!.due };
  if (grade === 2) return { ...base, due: addDays(gapFor(step, flag), on) };

  let next = step + (grade === 4 && !flag ? 2 : 1);
  // Answered right after a long gap: the card was held longer than planned, and as long as the next
  // rung's gap, so it climbs one rung more.
  const held = c?.last && !c.queued ? daysBetween(c.last, on) : 0;
  if (held > gapFor(step, flag) && held >= gapFor(next, flag)) next += 1;
  next = Math.min(next, step + 2);
  // A word is not counted as known until the reader has explained it in their own words once.
  if (kindOf(key) === 'w' && mode !== 'explain') next = Math.min(next, Math.max(step, EXPLAIN_STEP));
  return { ...base, step: next, due: dueFrom(next, flag, on) };
}

/** Record an answer. Returns the card as saved. */
export function rate(key: string, grade: Grade, mode: Mode = 'recall'): Card {
  let saved!: Card;
  update((s) => {
    saved = preview(key, grade, mode, s);
    s.cards[key] = saved;
    if (kindOf(key) === 'q') stamp(s, lessonOf(key));
  });
  return saved;
}

/** Mark or unmark a card as easy to mix up. A flagged card comes first in a round and uses shorter gaps. */
export function setFlag(key: string, on: boolean) {
  update((s) => {
    const c = s.cards[key] || { step: 0, due: today(), queued: true as const };
    if (on) c.flag = true;
    else delete c.flag;
    s.cards[key] = c;
  });
}

/** Two misses in a row: the review shows the way back to the lesson or glossary entry. */
export const struggling = (c?: Card) => (c?.miss || 0) >= 2;

/** Grade for a quiz question the app marked right or wrong. */
export function recordQuiz(lessonId: string, index: number, right: boolean) {
  return rate(`q:${lessonId}#${index}`, right ? 3 : 1);
}

// ---------- lessons read step by step ----------
/** Remember the screen the reader is on (0 is the opening). */
export function saveStep(id: string, step: number, total: number) {
  update((s) => {
    s.reading[id] = { ...s.reading[id], step, total, at: new Date().toISOString() };
  });
}
/** The answers given in a lesson, by question index. Answers to an older set of questions are not returned. */
export const answersOf = (id: string, version = '', s = state): Record<string, Answer> => {
  const r = s.reading[id];
  return r?.answers && (r.quiz || '') === version ? r.answers : {};
};
export function saveAnswer(id: string, index: number, answer: Answer, version = '') {
  const answers = { ...answersOf(id, version), [index]: answer };
  update((s) => {
    s.reading[id] = { ...s.reading[id], quiz: version, answers };
  });
}
/** Let the reader answer a lesson's questions again. `again` keeps the review schedule on the first answers. */
export function clearAnswers(id: string) {
  update((s) => {
    if (!s.reading[id]) return;
    delete s.reading[id].answers;
    s.reading[id].again = s.reading[id].quiz;
  });
}
/** The screen to go back to in a lesson, or 0: past the opening, before the end, and not marked complete. */
export const resumeStep = (id: string, s = state) => {
  const { step = 0, total = 0 } = s.reading[id] || {};
  return !s.completed[id] && step > 0 && step < total - 1 ? step : 0;
};
/** The lesson the reader left half-read most recently. */
export const halfRead = (s = state) =>
  Object.keys(s.reading).filter((id) => resumeStep(id, s)).sort((a, b) => (s.reading[b].at || '').localeCompare(s.reading[a].at || ''))[0];

// ---------- quiz versions and mastery ----------
/** What the pages told us about each lesson's quiz: how many questions, and the version code of the current set. */
let quizInfo: Record<string, { count: number; version?: string }> = {};
const stamp = (s: State, id: string) => {
  const v = quizInfo[id]?.version;
  if (v && s.quiz[id] !== v) s.quiz[id] = v;
};
function queueUnanswered(s: State, id: string, count: number): number {
  let n = 0;
  for (let i = 0; i < count; i++) {
    const key = `q:${id}#${i}`;
    if (!s.cards[key]) {
      s.cards[key] = { step: 0, due: addDays(1), queued: true };
      n += 1;
    }
  }
  if (n) stamp(s, id);
  return n;
}
/**
 * Tell the store about lessons' quizzes (the lesson page does this for itself, the course map for all).
 * Question cards are kept per "lesson, question number", so when a lesson's questions are rewritten its
 * old cards would land on different questions. For every lesson whose stored version code differs from
 * the current one, the old question cards are dropped; if the lesson was read, its questions are queued again.
 * Returns the ids of the lessons that were reset.
 */
export function setQuizInfo(lessons: Record<string, { count: number; version?: string }>): string[] {
  quizInfo = { ...quizInfo, ...lessons };
  const withCards = new Set(Object.keys(state.cards).filter((k) => k.startsWith('q:')).map(lessonOf));
  const stale = [...withCards].filter((id) => lessons[id]?.version && state.quiz[id] !== lessons[id].version);
  if (!stale.length) return [];
  update((s) => {
    for (const key of Object.keys(s.cards)) if (key.startsWith('q:') && stale.includes(lessonOf(key))) delete s.cards[key];
    for (const id of stale) {
      if (s.completed[id]) queueUnanswered(s, id, lessons[id].count);
      stamp(s, id);
    }
  });
  return stale;
}
export const cardState = (c?: Card): 'new' | 'learning' | 'remembered' => (!c || c.queued ? 'new' : c.step >= REMEMBERED_STEP ? 'remembered' : 'learning');
/** For a set of lessons (a course): how many were read, and how many of their questions are remembered. */
export function mastery(lessonIds: string[], s = state) {
  const ids = new Set(lessonIds);
  let remembered = 0;
  for (const [key, c] of Object.entries(s.cards)) if (key.startsWith('q:') && ids.has(lessonOf(key)) && cardState(c) === 'remembered') remembered += 1;
  return { read: lessonIds.filter((id) => s.completed[id]).length, remembered };
}
/** Keys of the cards due today: flagged cards first, then the longest overdue. */
export function dueCards(s = state, on = today(), kind?: 'q' | 'w' | 'v' | 'b' | 'p' | 'l' | 't') {
  return Object.entries(s.cards)
    .filter(([k, c]) => (!kind || kindOf(k) === kind) && c.due <= on)
    .sort((a, b) => Number(Boolean(b[1].flag)) - Number(Boolean(a[1].flag)) || a[1].due.localeCompare(b[1].due) || a[0].localeCompare(b[0]))
    .map(([k]) => k);
}

/** At most this many cards in one round of the daily review. */
export const ROUND_SIZE = 12;
/** At most this many new cards from packs in one day. */
export const NEW_PER_DAY = 5;
/** New pack cards the reader can still meet today. */
export const newLeft = (s = state, on = today()) => Math.max(0, NEW_PER_DAY - (s.introduced?.day === on ? s.introduced.n : 0));
/** Count one new pack card as met today. */
export function noteNew() {
  update((s) => {
    const on = today();
    s.introduced = { day: on, n: (s.introduced?.day === on ? s.introduced.n : 0) + 1 };
  });
}
/**
 * The cards for one round: due cards first, flagged and then the longest overdue; then, if there is
 * room, cards from the reader's packs that they have not met, up to what is left of today's new cards.
 * `canShow` leaves out cards the page cannot draw (for example a word that is no longer in the glossary).
 * Returns the keys, and which of them are new.
 */
export function planRound(s = state, on = today(), canShow: (key: string) => boolean = () => true, packKeys: string[] = [], size = ROUND_SIZE) {
  const due = dueCards(s, on).filter(canShow).slice(0, size);
  const room = Math.min(size - due.length, newLeft(s, on));
  const fresh = room > 0 ? [...new Set(packKeys)].filter((k) => !s.cards[k] && canShow(k)).slice(0, room) : [];
  return { keys: [...due, ...fresh], fresh: new Set(fresh) };
}

// ---------- packs ----------
export function setPack(id: string, on: boolean) {
  update((s) => {
    if (on) s.packs[id] = s.packs[id] || today();
    else delete s.packs[id];
  });
}
/** For a pack's cards: how many the reader has met, and how many are remembered. */
export function packNumbers(keys: string[], s = state) {
  let met = 0;
  let remembered = 0;
  for (const k of keys) {
    const st = cardState(s.cards[k]);
    if (st !== 'new') met += 1;
    if (st === 'remembered') remembered += 1;
  }
  return { met, remembered, total: keys.length };
}

// ---------- saved verses ----------
export function toggleVerse(v: Omit<SavedVerse, 'added'>) {
  update((s) => {
    const key = `v:${v.refEn}`;
    if (s.saved[v.refEn]) {
      delete s.saved[v.refEn];
      delete s.cards[key];
    } else {
      s.saved[v.refEn] = { ...v, added: today() };
      if (!s.cards[key]) s.cards[key] = { step: 0, due: addDays(1), queued: true };
    }
  });
}

// ---------- reading plans ----------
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

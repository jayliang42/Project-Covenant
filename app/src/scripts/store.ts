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
  /** Spaced review of quiz questions: "lessonId#index" -> next due date and how many times in a row it was right. */
  review?: Record<string, { due: string; step: number }>;
  /** Verses the reader saved, keyed by English reference. Reviewed the same way. */
  verses?: Record<string, SavedVerse>;
  /** Reading plans the reader started: plan id -> start date and finished day numbers. */
  plans?: Record<string, { start: string; done: number[] }>;
}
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

export function setComplete(id: string, done: boolean) {
  update((s) => {
    if (done) {
      s.completed[id] = new Date().toISOString();
      const t = today();
      if (!s.days.includes(t)) s.days = [...s.days, t].slice(-400);
    } else delete s.completed[id];
  });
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
    Object.assign(s, fresh(), data, {
      notes: data.notes && typeof data.notes === 'object' ? data.notes : {},
      settings: { ...fresh().settings, ...data.settings },
    }),
  );
}
export function reset() {
  update((s) => Object.assign(s, fresh(), { settings: s.settings }));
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
  });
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

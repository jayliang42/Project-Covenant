// The step view of a lesson (front matter `steps: true`): shows one screen at a time.
// The page is complete without this file. An inline script in the lesson page sets
// html[data-lesson-view="steps"] before the first paint, and src/styles/lesson-steps.css
// hides every screen except `.step.is-now`, on screen only, so printing gives the whole lesson.
import { hashOfStep, stepOfHash } from '../lib/steps';
import * as store from './store';

const root = document.documentElement;
const all = <T extends HTMLElement = HTMLElement>(sel: string, from: ParentNode = document) => Array.from(from.querySelectorAll<T>(sel));
const active = () => root.dataset.lessonView === 'steps';

let steps: HTMLElement[] = [];
let now = 0;

/** The heading a screen reader should land on: the first one on the screen that is shown. */
const headingOf = (step: HTMLElement) => all('h1, h2', step).find((h) => h.offsetParent !== null);

function paint() {
  const step = steps[now];
  const kind = step.dataset.step!;
  const quiz = step.querySelector<HTMLElement>('[data-quiz]');
  const answered = Boolean(quiz?.matches('.answered-right, .answered-wrong'));
  if (active()) root.dataset.step = kind;
  steps.forEach((s, i) => s.classList.toggle('is-now', i === now));
  all('.step-seg').forEach((seg, i) => {
    seg.classList.toggle('done', i < now);
    seg.classList.toggle('now', i === now);
    seg.classList.toggle('answered', Boolean(steps[i].querySelector('.answered-right, .answered-wrong')));
  });
  const bar = document.querySelector('[data-step-progress]');
  bar?.setAttribute('aria-valuenow', String(now + 1));
  bar?.setAttribute('aria-valuetext', `${now + 1} / ${steps.length}`);
  const count = document.querySelector('[data-step-count]');
  if (count) count.textContent = `${now + 1} / ${steps.length}`;
  const label = quiz ? (answered ? 'go' : 'skip') : 'next';
  all('[data-next-label]').forEach((el) => (el.hidden = el.dataset.nextLabel !== label));
}

interface Move { push?: boolean; focus?: boolean }
function show(i: number, { push = false, focus = true }: Move = {}) {
  if (i < 0 || i >= steps.length) return;
  const from = now;
  if (i !== from) {
    document.dispatchEvent(new Event('read-aloud-stop'));
    now = i;
    root.dataset.stepDir = i > from ? 'on' : 'back';
    paint();
  }
  if (push && i !== from) history.pushState({ stepFrom: from }, '', location.pathname + location.search + hashOfStep(i));
  if (!active() || !focus) return;
  window.scrollTo(0, 0);
  headingOf(steps[i])?.focus({ preventScroll: true });
}

/** Next or back. Going back over the step the reader just came from uses the browser's own history. */
function go(by: number) {
  const to = now + by;
  if (to < 0 || to >= steps.length) return;
  if (by < 0 && history.state?.stepFrom === to) history.back();
  else show(to, { push: true });
}

/** For the arrow keys: false when there is no step to go to, so the caller can do its usual thing. */
export function moveStep(by: number): boolean {
  if (!steps.length || !active() || now + by < 0 || now + by >= steps.length) return false;
  go(by);
  return true;
}

/** Bring the screen that holds an element into view (keyboard shortcuts, links to a heading). */
export function revealStep(el: Element) {
  const i = steps.findIndex((s) => s.contains(el));
  if (i >= 0 && active()) show(i, { push: true, focus: false });
}

/** Follow the address: a step, a heading inside a step, or nothing (the opening screen). */
function followHash(first = false) {
  const i = stepOfHash(location.hash, steps.length);
  if (i !== null) return show(i, { focus: !first && i !== now });
  let target: HTMLElement | null = null;
  try {
    target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  } catch {
    /* a hash that is not valid: stay where we are */
  }
  const at = steps.findIndex((s) => target && s.contains(target));
  if (at < 0 || !active()) return;
  show(at, { focus: false });
  target!.closest('details')?.setAttribute('open', '');
  if (target !== headingOf(steps[at])) target!.scrollIntoView();
  else window.scrollTo(0, 0);
  target!.focus({ preventScroll: true });
}

function setView(whole: boolean) {
  store.update((s) => {
    if (whole) s.settings.lesson = 'whole';
    else delete s.settings.lesson;
  });
  applyView(whole);
  if (whole) {
    history.replaceState(history.state, '', location.pathname + location.search);
    if (now) steps[now].scrollIntoView();
    else window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('[data-view-steps]')?.focus({ preventScroll: true });
  } else show(now);
}

function applyView(whole: boolean) {
  if (whole) {
    delete root.dataset.lessonView;
    delete root.dataset.step;
  } else root.dataset.lessonView = 'steps';
  all('[data-view-steps]').forEach((b) => (b.hidden = !whole));
  paint();
}

// ---------- matching by tapping ----------
// The drop-down lists of a match question stay the source of truth (app.ts grades them).
// In the step view the reader sees a row of cards instead: tap a card and it goes into the open row.
function tapMatch(quiz: HTMLElement) {
  const box = quiz.querySelector<HTMLElement>('.quiz-match');
  const selects = all<HTMLSelectElement>('select[data-left]', quiz);
  if (!box || !selects.length) return;
  let open = 0;
  let mine: string[] = []; // what the reader chose, kept for the answer: grading fills in the right matches
  const text = (o: HTMLOptionElement) => {
    const make = (lang: string, value: string) => Object.assign(document.createElement('span'), { textContent: value, className: lang === 'zh' ? 'bi-zh' : 'bi-en' });
    const zh = make('zh', o.dataset.zh || '');
    if (!o.dataset.en || o.dataset.en === o.dataset.zh) return [zh];
    const en = make('en', o.dataset.en);
    zh.dataset.lang = 'zh';
    en.dataset.lang = en.lang = 'en';
    return [zh, en];
  };
  const set = (sel: HTMLSelectElement, value: string) => {
    sel.value = value;
    sel.dispatchEvent(new Event('change'));
  };
  const slots = selects.map((sel, i) => {
    const slot = Object.assign(document.createElement('button'), { type: 'button', className: 'pair-slot', id: `slot-${quiz.dataset.qi}-${i}` });
    const left = sel.closest('.quiz-pair')!.querySelector<HTMLElement>('.quiz-left')!;
    left.id = `left-${quiz.dataset.qi}-${i}`;
    slot.setAttribute('aria-labelledby', `${left.id} ${slot.id}`);
    slot.addEventListener('click', () => {
      open = i;
      if (sel.value) set(sel, '');
      else draw();
    });
    sel.after(slot);
    return slot;
  });
  const pool = Object.assign(document.createElement('div'), { className: 'pair-pool' });
  const cards = Array.from(selects[0].options).slice(1).map((o) => {
    const card = Object.assign(document.createElement('button'), { type: 'button', className: 'pair-card' });
    card.dataset.value = o.value;
    card.append(...text(o));
    card.addEventListener('click', () => {
      const sel = selects[open];
      if (!sel) return;
      set(sel, o.value);
      const free = selects.findIndex((x) => !x.value);
      open = free;
      draw();
      // The tapped card is gone from the pool, so give the keyboard a new place.
      if (free < 0) quiz.querySelector<HTMLElement>('[data-quiz-check]')?.focus();
      else pool.querySelector<HTMLElement>('.pair-card:not([hidden])')?.focus({ preventScroll: true });
    });
    pool.append(card);
    return card;
  });
  box.after(pool);
  const draw = () => {
    const done = quiz.matches('.answered-right, .answered-wrong');
    if (!done && (open < 0 || selects[open].value)) open = selects.findIndex((x) => !x.value);
    if (!done) mine = selects.map((x) => x.value);
    slots.forEach((slot, i) => {
      const o = selects[i].value ? selects[i].selectedOptions[0] : undefined;
      slot.replaceChildren(...(o ? text(o) : []));
      const wrong = done && mine[i] !== selects[i].value ? selects[i].querySelector<HTMLOptionElement>(`option[value="${mine[i]}"]`) : null;
      if (wrong) {
        const was = document.createElement('s');
        was.append(...text(wrong));
        slot.prepend(was);
      }
      if (!o) slot.innerHTML = '<span class="visually-hidden">空 / empty</span>';
      slot.classList.toggle('filled', Boolean(o));
      slot.classList.toggle('open', !done && i === open);
      slot.disabled = done;
    });
    cards.forEach((c) => (c.hidden = done || selects.some((x) => x.value === c.dataset.value)));
    pool.hidden = cards.every((c) => c.hidden);
  };
  selects.forEach((sel) => sel.addEventListener('change', draw));
  quiz.addEventListener('quiz-answered', draw);
  draw();
}

// ---------- start ----------
/** Call after the quizzes are set up: a match question must already be shuffled. */
export function setupLessonSteps() {
  steps = all('[data-steps] .step');
  if (!steps.length) return;
  steps.forEach((s) => all('h1, h2', s).forEach((h) => (h.tabIndex = -1)));
  all('[data-step-next]').forEach((b) => b.addEventListener('click', () => go(1)));
  all('[data-step-back]').forEach((b) => b.addEventListener('click', () => go(-1)));
  all('[data-view-whole]').forEach((b) => b.addEventListener('click', () => setView(true)));
  all('[data-view-steps]').forEach((b) => b.addEventListener('click', () => setView(false)));
  steps.forEach((s) =>
    all('[data-quiz]', s).forEach((quiz) => {
      if (quiz.dataset.type === 'match') tapMatch(quiz);
      quiz.addEventListener('quiz-answered', () => {
        paint();
        const result = quiz.querySelector<HTMLElement>('[data-quiz-result]');
        if (!active() || !result) return;
        // The answer buttons are now disabled. Move on to the explanation, so it is read out and in view.
        result.tabIndex = -1;
        result.focus({ preventScroll: true });
        result.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }),
  );
  applyView(store.get().settings.lesson === 'whole');
  followHash(true);
  window.addEventListener('popstate', () => followHash());
  window.addEventListener('hashchange', () => followHash());
}

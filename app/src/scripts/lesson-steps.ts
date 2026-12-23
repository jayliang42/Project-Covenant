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
let lessonId = '';

/** The heading a screen reader should land on: the first one on the screen that is shown. */
const headingOf = (step: HTMLElement) => all('h1, h2', step).find((h) => h.offsetParent !== null);

function paint() {
  const step = steps[now];
  const kind = step.dataset.step!;
  const quiz = step.querySelector<HTMLElement>('[data-quiz]');
  const answered = Boolean(quiz?.matches('.answered-right, .answered-wrong'));
  if (active()) {
    root.dataset.step = kind;
    root.dataset.ask = step.dataset.ask || '';
  }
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
  if (kind === 'finish') paintScore();
  const label = quiz ? (answered ? 'go' : 'skip') : 'next';
  all('[data-next-label]').forEach((el) => (el.hidden = el.dataset.nextLabel !== label));
}

// ---------- the last screen ----------
const both = (zh: string, en: string) => `<span data-ui="zh">${zh}</span><span data-ui="en" lang="en">${en}</span>`;
/** Which questions were right at the first try. */
function paintScore() {
  const quizzes = all('.step [data-quiz]');
  const stateOf = (q: HTMLElement) => (q.matches('.first-try') ? 'first' : q.matches('.answered-right') ? 'second' : q.matches('.answered-wrong') ? 'missed' : 'open');
  const words = {
    first: both('第一次就答对', 'right the first time'),
    second: both('第二次答对', 'right the second time'),
    missed: both('没答对', 'not right yet'),
    open: both('还没答', 'not answered'),
  };
  let first = 0;
  let answered = 0;
  quizzes.forEach((q) => {
    const state = stateOf(q);
    first += Number(state === 'first');
    answered += Number(state !== 'open');
    document.querySelector(`[data-knot="${q.dataset.qi}"]`)?.classList.toggle('first', state === 'first');
    const row = document.querySelector<HTMLElement>(`[data-score-of="${q.dataset.qi}"]`);
    if (!row) return;
    row.dataset.state = state;
    row.querySelector('[data-score-state]')!.innerHTML = words[state];
  });
  const line = document.querySelector('[data-score-line]');
  if (line) {
    line.innerHTML = answered
      ? `<strong>${first}<span aria-hidden="true"> / </span><span class="visually-hidden"> / </span>${quizzes.length}</strong> ${words.first}`
      : both('这一课的题还没有答。', 'You have not answered the questions yet.');
  }
  document.querySelector('[data-answer-again]')?.toggleAttribute('hidden', !answered);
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
    if (active() && i > 0) store.saveStep(lessonId, i, steps.length);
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
    delete root.dataset.ask;
  } else root.dataset.lessonView = 'steps';
  all('[data-view-steps]').forEach((b) => (b.hidden = !whole));
  paint();
}

/** A short instruction, only for the step view. */
const how = (zh: string, en: string) => Object.assign(document.createElement('p'), { className: 'step-ui step-how', innerHTML: both(zh, en) });

// ---------- matching by tapping ----------
// The drop-down lists of a match question stay the source of truth (app.ts grades them).
// In the step view the reader sees a row of cards instead: tap a card and it goes into the open row.
function tapMatch(quiz: HTMLElement) {
  const box = quiz.querySelector<HTMLElement>('.quiz-match');
  const selects = all<HTMLSelectElement>('select[data-left]', quiz);
  if (!box || !selects.length) return;
  let open = 0;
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
  const tray = Object.assign(document.createElement('div'), { className: 'pair-tray' });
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
      if (slots[free]) {
        slots[free].style.scrollMarginBottom = `${tray.offsetHeight + 90}px`;
        slots[free].scrollIntoView({ block: 'nearest' });
      }
      // The tapped card is gone from the pool, so give the keyboard a new place.
      if (free < 0) quiz.querySelector<HTMLElement>('[data-quiz-check]')?.focus();
      else pool.querySelector<HTMLElement>('.pair-card:not([hidden])')?.focus({ preventScroll: true });
    });
    pool.append(card);
    return card;
  });
  // The cards and the check button share a tray that stays above the bottom bar.
  const tools = quiz.querySelector<HTMLElement>('.quiz-tools')!;
  box.after(tray);
  const ask = how('', '');
  tray.append(ask, pool, tools);
  const draw = () => {
    const done = quiz.matches('.answered-right, .answered-wrong');
    if (!done && (open < 0 || selects[open].value)) open = selects.findIndex((x) => !x.value);
    // Grading fills in the right matches; what the reader chose is kept on the question.
    const mine = (quiz.dataset.pick || '').split(',');
    slots.forEach((slot, i) => {
      const o = selects[i].value ? selects[i].selectedOptions[0] : undefined;
      slot.replaceChildren(...(o ? text(o) : []));
      const wrong = done && mine[i] && mine[i] !== selects[i].value ? selects[i].querySelector<HTMLOptionElement>(`option[value="${mine[i]}"]`) : null;
      if (wrong) {
        const was = document.createElement('s');
        was.append(...text(wrong));
        slot.prepend(was);
      }
      if (!o) slot.innerHTML = '<span class="visually-hidden">空 / empty</span>';
      slot.classList.toggle('filled', Boolean(o));
      slot.classList.toggle('open', !done && i === open);
      slot.disabled = done || selects[i].disabled;
    });
    cards.forEach((c) => (c.hidden = done || selects.some((x) => x.value === c.dataset.value)));
    // Names the open row, because on a short screen the row itself can be under the tray.
    const left = selects[open]?.closest('.quiz-pair')!.querySelector('.quiz-left');
    const name = (lang: string) => (left?.querySelector(`[data-lang="${lang}"]`) || left)?.textContent?.trim() || '';
    ask.replaceChildren(...how(`点一张卡片，配给：${name('zh')}`, `Tap a card for: ${name('en')}`).childNodes);
    pool.hidden = cards.every((c) => c.hidden);
    tray.classList.toggle('empty', done);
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
      if (quiz.dataset.type === 'order') quiz.querySelector('.quiz-order')?.before(how('从最早的一件开始，一件一件点。', 'Tap them one by one, starting with the earliest.'));
      quiz.addEventListener('quiz-retry', () => {
        const note = quiz.querySelector<HTMLElement>('[data-quiz-retry]')!;
        quiz.querySelector('.pair-tray')?.prepend(note);
        note.focus({ preventScroll: true });
        note.scrollIntoView({ block: 'nearest' });
      });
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
  lessonId = document.querySelector<HTMLElement>('[data-steps]')!.dataset.lessonId!;
  document.querySelector('[data-answer-again]')?.addEventListener('click', () => {
    store.clearAnswers(lessonId);
    location.href = location.pathname + location.search;
  });
  // Half-read last time, with the same screens as now: offer to go on from there.
  const at = store.get().reading[lessonId]?.total === steps.length ? store.resumeStep(lessonId) : 0;
  const resume = document.querySelector<HTMLElement>('[data-step-resume]');
  if (at && resume) {
    resume.hidden = false;
    resume.querySelector('[data-resume-n]')!.textContent = String(at + 1);
    resume.addEventListener('click', () => show(at, { push: true }));
    document.querySelector<HTMLElement>('[data-start-label]')!.hidden = true;
    document.querySelector<HTMLElement>('[data-restart-label]')!.hidden = false;
  }
  applyView(store.get().settings.lesson === 'whole');
  followHash(true);
  window.addEventListener('popstate', () => followHash());
  window.addEventListener('hashchange', () => followHash());
}

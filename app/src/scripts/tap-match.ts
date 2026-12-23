// Two helpers that the step view of a lesson, the daily review and the course review share:
// matching by tapping cards, and the short instruction above an order question.
const all = <T extends HTMLElement = HTMLElement>(sel: string, from: ParentNode) => Array.from(from.querySelectorAll<T>(sel));
const both = (zh: string, en: string) => `<span data-ui="zh">${zh}</span><span data-ui="en" lang="en">${en}</span>`;

/** A short instruction. */
const how = (zh: string, en: string) => Object.assign(document.createElement('p'), { className: 'step-ui step-how', innerHTML: both(zh, en) });

// The drop-down lists of a match question stay the source of truth (app.ts grades them).
// In the step view and in both reviews the reader sees a row of cards instead: tap a card and it goes into the open row.
let matches = 0; // a page can hold several match questions, and each needs its own ids
function tapMatch(quiz: HTMLElement) {
  const box = quiz.querySelector<HTMLElement>('.quiz-match');
  const selects = all<HTMLSelectElement>('select[data-left]', quiz);
  if (!box || !selects.length) return;
  let open = 0;
  const name = `match-${++matches}`;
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
    const slot = Object.assign(document.createElement('button'), { type: 'button', className: 'pair-slot', id: `${name}-slot-${i}` });
    const left = sel.closest('.quiz-pair')!.querySelector<HTMLElement>('.quiz-left')!;
    left.id = `${name}-left-${i}`;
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
    const nameIn = (lang: string) => (left?.querySelector(`[data-lang="${lang}"]`) || left)?.textContent?.trim() || '';
    ask.replaceChildren(...how(`点一张卡片，配给：${nameIn('zh')}`, `Tap a card for: ${nameIn('en')}`).childNodes);
    pool.hidden = cards.every((c) => c.hidden);
    tray.classList.toggle('empty', done);
  };
  // After a reload the question may already wait for its second try.
  const waiting = quiz.querySelector('[data-quiz-retry]');
  if (waiting) tray.prepend(waiting);
  selects.forEach((sel) => sel.addEventListener('change', draw));
  quiz.addEventListener('quiz-answered', draw);
  draw();
}

/** Call after the quiz is set up: a match question must already be shuffled. */
export function setupTapping(quiz: HTMLElement) {
  if (quiz.dataset.type === 'match') tapMatch(quiz);
  if (quiz.dataset.type === 'order') quiz.querySelector('.quiz-order')?.before(how('从最早的一件开始，一件一件点。', 'Tap them one by one, starting with the earliest.'));
}

/** The same outside the step view: in the daily review and in the course review. */
export function setupTapCards(quiz: HTMLElement) {
  quiz.classList.add('tap-cards');
  setupTapping(quiz);
}

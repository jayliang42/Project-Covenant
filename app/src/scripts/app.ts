// Progressive enhancement for every page. Pages are fully readable without it;
// this adds language switching, local progress, quizzes and settings.
import * as store from './store';
import type { LangMode, State } from './store';
import { GAP, gradeChoice, gradeMatch, gradeOrder, shuffled } from '../lib/quiz';
import { setupTrainer } from './trainer';
import { moveStep, revealStep, setupLessonSteps } from './lesson-steps';
import { setupTapCards } from './tap-match';

type Text = { zh: string; en?: string };
interface LessonInfo { id: string; title: Text; summary?: Text; unit: string; minutes: number; url: string; questions: number; version: string }
interface TrackInfo { id: string; color: string; title: Text; url: string; lessons: LessonInfo[]; units: { id: string; title: Text; lessons: string[] }[] }


type Bridge = { id: string; reason: Text };
const BASE = document.documentElement.dataset.base || '/';
/** Course map: fetched once from data/course.json (HTTP- and service-worker-cached), not embedded in each page. */
let data: { tracks: TrackInfo[] } = { tracks: [] };
type RawTrack = { id: string; color: string; title: Text; units: { id: string; title: Text }[]; lessons: [string, string, string, number, number, number?, string?][] };
async function loadCourse() {
  const res = await fetch(`${BASE}data/course.json`);
  const raw: { tracks: RawTrack[] } = await res.json();
  data = {
    tracks: raw.tracks.map((t) => {
      const lessons: LessonInfo[] = t.lessons.map(([slug, zh, en, u, minutes, questions = 0, version = '']) => ({
        id: `${t.id}/${slug}`,
        title: en ? { zh, en } : { zh },
        unit: t.units[u]?.id || '',
        minutes,
        url: `${BASE}learn/${t.id}/${slug}/`,
        questions,
        version,
      }));
      return {
        id: t.id,
        color: t.color,
        title: t.title,
        url: `${BASE}tracks/${t.id}/`,
        lessons,
        units: t.units.map((u) => ({ id: u.id, title: u.title, lessons: lessons.filter((l) => l.unit === u.id).map((l) => l.id) })),
      };
    }),
  };
}
const jsonCache = new Map<string, Promise<unknown>>();
function getJson<T>(path: string): Promise<T> {
  if (!jsonCache.has(path)) jsonCache.set(path, fetch(BASE + path).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
  return jsonCache.get(path) as Promise<T>;
}
const trackOf = (id: string) => id.split('/')[0];
const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => Array.from(root.querySelectorAll<T & Element>(sel)) as T[];
const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const ui = (zh: string, en: string) => `<span data-ui="zh">${esc(zh)}</span><span data-ui="en" lang="en">${esc(en)}</span>`;
const bi = (t: Text) =>
  t.en ? `<span data-lang="zh" class="bi-zh">${esc(t.zh)}</span><span data-lang="en" lang="en" class="bi-en">${esc(t.en)}</span>` : `<span data-lang="both">${esc(t.zh)}</span>`;
const trackById = (id?: string) => data.tracks.find((t) => t.id === id);
const doneIn = (t: TrackInfo, s: State) => t.lessons.filter((l) => s.completed[l.id]).length;
const nextIn = (t: TrackInfo, s: State) => t.lessons.find((l) => !s.completed[l.id]);
/** A course (a unit of a path): lessons read and questions remembered, out of how many. */
function courseNumbers(t: TrackInfo, unitId: string, s: State) {
  const lessons = t.lessons.filter((l) => l.unit === unitId);
  const m = store.mastery(lessons.map((l) => l.id), s);
  return { ...m, lessons: lessons.length, questions: lessons.reduce((a, l) => a + l.questions, 0) };
}
const numbersHtml = (n: ReturnType<typeof courseNumbers>) =>
  ui(`读过 ${n.read} / ${n.lessons} 课，记住 ${n.remembered} / ${n.questions} 题`, `Read ${n.read} / ${n.lessons} lessons, remembered ${n.remembered} / ${n.questions} questions`);
/** Tell the store every lesson's quiz size and version. Lessons whose questions changed get their old review records replaced. */
function syncQuizVersions() {
  const info: Record<string, { count: number; version?: string }> = {};
  for (const l of data.tracks.flatMap((t) => t.lessons)) if (l.questions) info[l.id] = { count: l.questions, version: l.version || undefined };
  const reset = store.setQuizInfo(info);
  if (reset.length) toast(reset.length === 1 ? '有 1 课的测验改过了，这一课的题会重新出现在复习里。' : `有 ${reset.length} 课的测验改过了，这几课的题会重新出现在复习里。`, `The quizzes of ${reset.length} lesson${reset.length === 1 ? '' : 's'} changed. Their questions will come up in review again.`);
}

// ---------- toast ----------
let toastTimer: number | undefined;
function toast(zh: string, en: string) {
  const el = document.querySelector<HTMLElement>('[data-toast]');
  if (!el) return;
  el.innerHTML = ui(zh, en);
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------- settings ----------
const LANG_LABEL: Record<LangMode, string> = { zh: '中文', both: '中英', en: 'EN' };
function applySettings(s: State) {
  const d = document.documentElement;
  d.dataset.langMode = s.settings.lang;
  d.dataset.theme = s.settings.theme;
  d.dataset.size = s.settings.size;
  d.dataset.pair = s.settings.pair || 'sentence';
  d.dataset.hasTrack = s.track ? 'yes' : 'no';
  if (s.track) d.dataset.track = s.track;
  else delete d.dataset.track;
  d.lang = s.settings.lang === 'en' ? 'en' : 'zh-Hans';
  $$<HTMLTextAreaElement>('[data-placeholder-zh]').forEach((el) => (el.placeholder = (s.settings.lang === 'en' ? el.dataset.placeholderEn : el.dataset.placeholderZh) || ''));
  $$('[data-lang-label]').forEach((el) => (el.textContent = LANG_LABEL[s.settings.lang]));
  $$('[data-set-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === s.settings.lang)));
  $$('[data-set-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === s.settings.theme)));
  $$('[data-set-size]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setSize === s.settings.size)));
  $$('[data-set-pair]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setPair === (s.settings.pair || 'sentence'))));
}

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  const lang = target.closest<HTMLElement>('[data-set-lang]');
  if (lang) store.update((s) => (s.settings.lang = lang.dataset.setLang as LangMode));
  if (target.closest('[data-cycle-lang]')) {
    const order: LangMode[] = ['zh', 'both', 'en'];
    store.update((s) => (s.settings.lang = order[(order.indexOf(s.settings.lang) + 1) % 3]));
  }
  const theme = target.closest<HTMLElement>('[data-set-theme]');
  if (theme) store.update((s) => (s.settings.theme = theme.dataset.setTheme as State['settings']['theme']));
  const size = target.closest<HTMLElement>('[data-set-size]');
  if (size) store.update((s) => (s.settings.size = size.dataset.setSize as State['settings']['size']));
  const pair = target.closest<HTMLElement>('[data-set-pair]');
  if (pair) store.update((s) => (s.settings.pair = pair.dataset.setPair as 'sentence' | 'paragraph'));

  const startPack = target.closest<HTMLElement>('[data-start-pack]');
  if (startPack) {
    store.setPack(startPack.dataset.startPack || '', true);
    toast('已加入。这些经文会出现在“今日复习”里，每天最多 5 张新卡。', 'Added. These verses will come up in your review, at most 5 new cards a day.');
  }
  const choose = target.closest<HTMLElement>('[data-choose-track], [data-set-track]');
  if (choose) {
    const id = choose.dataset.chooseTrack || choose.dataset.setTrack!;
    store.update((s) => (s.track = id));
    if (choose.dataset.setTrack) toast('已设为我的路径', 'Set as my path');
  }
});

// ---------- progress everywhere ----------
let openedCurrent = false;
function renderProgress(s: State) {
  for (const t of data.tracks) {
    const done = doneIn(t, s);
    const total = t.lessons.length;
    $$(`[data-track-progress="${t.id}"]`).forEach((ring) => {
      const fg = ring.querySelector<SVGCircleElement>('.ring-fg');
      const c = Number(fg?.dataset.circ || 0);
      fg?.setAttribute('stroke-dashoffset', String(total ? c * (1 - done / total) : c));
      const label = ring.querySelector('[data-ring-label]');
      if (label) label.textContent = `${done}/${total}`;
    });
    $$(`[data-track-count="${t.id}"]`).forEach((el) => (el.textContent = done ? `${done}/${total}` : ''));
    const next = nextIn(t, s);
    for (const u of t.units) {
      const ud = u.lessons.filter((id) => s.completed[id]).length;
      $$(`[data-unit-mastery="${t.id}:${u.id}"]`).forEach((el) => (el.innerHTML = ud ? numbersHtml(courseNumbers(t, u.id, s)) : ''));
      // A finished unit offers its verses as a card pack, until the reader adds it.
      $$(`[data-unit-key="${t.id}:${u.id}"]`).forEach((el) => el.toggleAttribute('hidden', !(u.lessons.length && ud === u.lessons.length) || Boolean(s.packs[el.dataset.unitPack || ''])));
      $$(`[data-unit-progress="${t.id}:${u.id}"]`).forEach((el) => {
        el.style.setProperty('--p', u.lessons.length ? String(ud / u.lessons.length) : '0');
        const label = el.querySelector('[data-unit-label]');
        if (label) label.textContent = `${ud}/${u.lessons.length}`;
      });
    }
    for (const l of t.lessons) {
      $$(`[data-lesson-node="${l.id}"]`).forEach((el) => {
        el.classList.toggle('done', Boolean(s.completed[l.id]));
        el.classList.toggle('current', next?.id === l.id);
        if (next?.id === l.id && !openedCurrent) el.closest<HTMLDetailsElement>('details.unit-body')?.setAttribute('open', '');
      });
    }
  }
  if (data.tracks.length) openedCurrent = true;
  const lessons = data.tracks.flatMap((x) => x.lessons).filter((l) => s.completed[l.id]);
  const noteKeys = Object.keys(s.notes || {}).filter((k) => s.notes[k]?.trim());
  const stat = (k: string, v: number) => $$(`[data-stat="${k}"]`).forEach((el) => (el.textContent = String(v)));
  stat('week', store.daysThisWeek(s));
  stat('done', lessons.length);
  stat('minutes', lessons.reduce((a, l) => a + l.minutes, 0));
  stat('notes', noteKeys.length);
  $$('[data-track-card]').forEach((el) => el.classList.toggle('is-mine', el.dataset.trackCard === s.track));
  $$('[data-set-track]').forEach((el) => el.toggleAttribute('hidden', el.dataset.setTrack === s.track));
  $$('[data-is-my-track]').forEach((el) => el.toggleAttribute('hidden', el.dataset.isMyTrack !== s.track));
  renderMyNotes(s);
  renderMyCourses(s);
  renderCourseEnd(s);
}

/** Me page: every course the reader has started, with its two numbers. */
function renderMyCourses(s: State) {
  const box = document.querySelector<HTMLElement>('[data-my-courses]');
  if (!box) return;
  const rows = data.tracks.flatMap((t) =>
    t.units.map((u) => ({ t, u, n: courseNumbers(t, u.id, s) })).filter((x) => x.n.read > 0),
  );
  box.innerHTML = rows.length
    ? `<ul class="course-list">${rows
        .map(({ t, u, n }) => `<li><a href="${t.url}"><span class="note-track" style="--accent:${esc(t.color)}">${bi(t.title)}</span> <strong>${bi(u.title)}</strong></a><small class="muted">${numbersHtml(n)}</small></li>`)
        .join('')}</ul>`
    : `<p class="muted small">${ui('读完第一课以后，这里会显示每门课读过几课、记住几题。', 'After your first lesson, each course you start shows here with lessons read and questions remembered.')}</p>`;
}

/** Unit review page: once every lesson of the course is read, show the course-end block at the top. */
function renderCourseEnd(s: State) {
  const box = document.querySelector<HTMLElement>('[data-course-end]');
  if (!box) return;
  const t = trackById(box.dataset.track);
  const unit = t?.units.find((u) => u.id === box.dataset.unit);
  if (!t || !unit || !unit.lessons.length) return;
  const n = courseNumbers(t, unit.id, s);
  const finished = n.read === n.lessons;
  box.hidden = !finished;
  const nums = box.querySelector<HTMLElement>('[data-course-numbers]');
  if (nums && finished) nums.innerHTML = numbersHtml(n);
}

function renderMyNotes(s: State) {
  const box = document.querySelector<HTMLElement>('[data-my-notes]');
  if (!box) return;
  const allLessons = data.tracks.flatMap((t) => t.lessons.map((l) => ({ track: t, lesson: l })));
  const all = Object.entries(s.notes || {})
    .filter(([, text]) => text && text.trim())
    .map(([id, text]) => {
      const [lessonId, q] = id.split('#q');
      return { id, q, text: text.trim(), found: allLessons.find((x) => x.lesson.id === lessonId) };
    });
  const query = (document.querySelector<HTMLInputElement>('[data-notes-filter]')?.value || '').trim().toLowerCase();
  const entries = query
    ? all.filter(({ text, found }) => [text, found?.lesson.title.zh, found?.lesson.title.en].some((x) => (x || '').toLowerCase().includes(query)))
    : all;
  if (all.length && !entries.length) {
    box.innerHTML = `<p class="muted">${ui('没有符合的笔记。', 'No notes match.')}</p>`;
    return;
  }
  if (!entries.length) {
    box.innerHTML = `<div class="notes-empty">
      <p>${ui('还没有保存的思考笔记。', 'No reflection notes saved yet.')}</p>
      <p class="muted small">${ui('在任意一课的「我的笔记」或「查经问题」下方写下你的体会，会自动保存在本机浏览器中，并随备份文件一起导出。', 'Write your thoughts under "My notes" or "Study questions" in any lesson. They stay in this browser and are included when you export a backup.')}</p>
    </div>`;
    return;
  }
  box.innerHTML = `<ul class="notes-list">${entries
    .map(({ id, q, text, found }) => {
      const title = (found ? bi(found.lesson.title) : esc(id)) + (q ? ` · ${ui(`第 ${esc(q)} 题`, `Question ${esc(q)}`)}` : '');
      const href = found ? found.lesson.url : '#';
      const trackBadge = found ? `<span class="note-track" style="--accent:${esc(found.track.color)}">${bi(found.track.title)}</span>` : '';
      return `<li class="note-card">
        <div class="note-head">
          <a class="note-lesson-link" href="${href}">${title}</a>
          ${trackBadge}
        </div>
        <p class="note-body">${esc(text)}</p>
      </li>`;
    })
    .join('')}</ul>`;
}

// ---------- home dashboard ----------
function renderHome(s: State) {
  const box = document.querySelector<HTMLElement>('[data-continue]');
  if (!box) return;
  const t = trackById(s.track);
  if (!t) return;
  const next = nextIn(t, s);
  const done = doneIn(t, s);
  document.documentElement.style.setProperty('--accent', t.color);
  $$('[data-home-track]').forEach((el) => (el.innerHTML = bi(t.title)));
  $$('[data-home-track-link]').forEach((el) => el.setAttribute('href', t.url));
  if (next) {
    const unit = t.units.find((u) => u.id === next.unit);
    const step = store.resumeStep(next.id, s);
    box.innerHTML = `
      <p class="eyebrow">${step || done ? ui('继续学习', 'Continue') : ui('从这里开始', 'Start here')}</p>
      <h2 class="continue-title">${bi(next.title)}</h2>
      <p class="muted">${unit ? bi(unit.title) : ''} · ${ui(`约 ${next.minutes} 分钟`, `${next.minutes} min`)}</p>
      <a class="btn btn-primary" href="${next.url}${step ? `#step-${step + 1}` : ''}">${step ? ui(`继续读第 ${step + 1} 屏`, `Continue from screen ${step + 1}`) : done ? ui('继续', 'Continue') : ui('开始第一课', 'Start lesson 1')}</a>`;
  } else if (t.lessons.length) {
    box.innerHTML = `
      <p class="eyebrow">${ui('这条路径已完成', 'Path complete')}</p>
      <h2 class="continue-title">${ui('你已经读完了目前的所有课程', "You've finished every lesson so far")}</h2>
      <p class="muted">${ui('新课程会陆续加入。也可以看看下一条路径。', 'New lessons are on the way. Or explore the next path.')}</p>
      <a class="btn btn-primary" href="${t.url}">${ui('回顾这条路径', 'Review this path')}</a>`;
  }
  renderForYou(s, next?.id);
}

let forYouRun = 0;
async function renderForYou(s: State, primaryNextId?: string) {
  const wrap = document.querySelector<HTMLElement>('[data-for-you-wrap]');
  const grid = document.querySelector<HTMLElement>('[data-for-you]');
  if (!wrap || !grid) return;
  const run = ++forYouRun;

  const all = data.tracks.flatMap((t) => t.lessons.map((l) => ({ track: t, lesson: l })));
  const byId = new Map(all.map((x) => [x.lesson.id, x]));

  const recentDoneId = Object.entries(s.completed || {})
    .sort((a, b) => String(b[1] || '').localeCompare(String(a[1] || '')))
    .map(([id]) => id)[0];
  const anchorId = s.last || recentDoneId || primaryNextId;

  // Curated links live in data/related/<track>/<course>.json; only the courses we need are fetched.
  const course = (id: string) => `${trackOf(id)}/${byId.get(id)?.lesson.unit || ''}`;
  const anchors = [anchorId, recentDoneId !== anchorId ? recentDoneId : undefined].filter(Boolean) as string[];
  const bridgeSets = await Promise.all(
    anchors.map((id) => getJson<Record<string, Bridge[]>>(`data/related/${course(id)}.json`).then((m) => m[id] || [])),
  );
  if (run !== forYouRun) return;

  const picks: { track: TrackInfo; lesson: LessonInfo; reason: Text }[] = [];
  const seen = new Set<string>();
  if (primaryNextId) seen.add(primaryNextId);

  const pushPick = (id: string, reason: Text) => {
    if (picks.length >= 3 || seen.has(id) || s.completed[id]) return;
    const found = byId.get(id);
    if (!found) return;
    seen.add(id);
    picks.push({ ...found, reason });
  };

  for (const set of bridgeSets) for (const b of set) pushPick(b.id, b.reason);

  for (const t of data.tracks) {
    if (t.id === s.track) continue;
    const cand = nextIn(t, s);
    if (cand) {
      pushPick(cand.id, {
        zh: `另一条路径 · ${t.title.zh}`,
        en: `Another path · ${t.title.en || t.title.zh}`,
      });
    }
  }

  if (!picks.length) {
    wrap.setAttribute('hidden', '');
    return;
  }
  const sums = await Promise.all(
    [...new Set(picks.map((p) => course(p.lesson.id)))].map((c) => getJson<Record<string, Text>>(`data/summaries/${c}.json`)),
  );
  if (run !== forYouRun) return;
  const summary = Object.assign({}, ...sums) as Record<string, Text>;
  wrap.removeAttribute('hidden');
  grid.innerHTML = picks
    .map(
      ({ track, lesson, reason }) => `
      <a class="question-card" href="${lesson.url}">
        <span class="question-tag">${bi(reason)}</span>
        <strong class="question-title">${bi(lesson.title)}</strong>
        ${summary[lesson.id] ? `<p class="muted small">${bi(summary[lesson.id])}</p>` : ''}
        <span class="question-cta">${bi(track.title)} · ${ui(`约 ${lesson.minutes} 分钟`, `${lesson.minutes} min`)}</span>
      </a>`,
    )
    .join('');
}

// ---------- lesson page ----------
function setupLesson() {
  const passing = toast;
  const article = document.querySelector<HTMLElement>('[data-lesson-id]');
  if (!article) return;
  const id = article.dataset.lessonId!;
  if (store.get().last !== id) store.update((s) => (s.last = id));
  const quizCount = Number(article.dataset.quizCount || 0);
  const words = (article.dataset.words || '').split(' ').filter(Boolean);
  if (quizCount) store.setQuizInfo({ [id]: { count: quizCount, version: article.dataset.quizVersion } });
  const btn = document.querySelector<HTMLButtonElement>('[data-complete]');
  const after = document.querySelector<HTMLElement>('[data-after-complete]');
  const noteInput = document.querySelector<HTMLTextAreaElement>('[data-lesson-note]');
  const noteStatus = document.querySelector<HTMLElement>('[data-note-saved]');
  if (noteInput) {
    noteInput.value = store.get().notes?.[id] || '';
    let noteTimer: number | undefined;
    noteInput.addEventListener('input', () => {
      clearTimeout(noteTimer);
      noteTimer = window.setTimeout(() => {
        store.setNote(id, noteInput.value);
        if (noteStatus) {
          noteStatus.removeAttribute('hidden');
          window.setTimeout(() => noteStatus.setAttribute('hidden', ''), 1800);
        }
      }, 250);
    });
  }
  document.querySelectorAll<HTMLTextAreaElement>('[data-q-note]').forEach((ta) => {
    const key = ta.dataset.qNote!;
    const saved = store.get().notes?.[key] || '';
    ta.value = saved;
    if (saved.trim()) ta.closest('details')?.setAttribute('open', '');
    let t: number | undefined;
    ta.addEventListener('input', () => {
      clearTimeout(t);
      t = window.setTimeout(() => store.setNote(key, ta.value), 250);
    });
  });
  const paint = (s: State) => {
    const done = Boolean(s.completed[id]);
    btn?.classList.toggle('is-done', done);
    btn?.setAttribute('aria-pressed', String(done));
    after?.toggleAttribute('hidden', !done);
    if (noteInput && document.activeElement !== noteInput) {
      noteInput.value = s.notes?.[id] || '';
    }
  };
  btn?.addEventListener('click', () => {
    const done = !store.get().completed[id];
    const queued = store.setComplete(id, done, quizCount, words);
    if (done) {
      const n = Object.keys(store.get().completed).length;
      const line = document.querySelector<HTMLElement>('[data-finish-note]');
      // The last screen of the step view has a line for this. Elsewhere it is a passing message.
      const toast = line && document.documentElement.dataset.lessonView === 'steps' ? (zh: string, en: string) => (line.innerHTML = ui(zh, en)) : passing;
      if (n > 0 && n % 10 === 0) toast(`已经完成 ${n} 课。建议到“我的”页面导出一次备份。`, `${n} lessons done. Consider exporting a backup from the Me page.`);
      else if (queued) toast(`完成了。这一课的 ${queued} 道题明天会出现在复习里。`, `Lesson complete. ${queued === 1 ? 'Its 1 question' : `Its ${queued} questions`} will come up in tomorrow's review.`);
      else toast('完成了！做得好', 'Lesson complete. Well done.');
      maybeShowHomeHint();
      after?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
  store.subscribe(paint);
  paint(store.get());
}

// ---------- quick check ----------
/** What each question type does with an answer. An answer is a list of numbers: see `Answer.pick` in store.ts. */
interface QuizKind {
  /** What to say before the second try. */
  hint: (pick: number[]) => string;
  /** Get ready for the second try: keep what was right, show what was wrong. */
  again: (pick: number[]) => void;
  /** Show the finished question. */
  settle: (pick: number[]) => void;
}
type Submit = (pick: number[]) => void;

export function setupQuizzes(root: ParentNode = document) {
  $$('[data-quiz]', root).forEach((quiz) => {
    if (quiz.dataset.ready) return;
    quiz.dataset.ready = '1';
    const { lesson = '', qi, type = 'choice' } = quiz.dataset;
    // In a lesson with a step view the answers are kept, and a wrong answer gets one more try.
    const article = quiz.closest<HTMLElement>('[data-steps]');
    const version = article?.dataset.quizVersion;
    const keep = (a: store.Answer) => {
      if (article && qi !== undefined) store.saveAnswer(lesson, Number(qi), a, version);
    };
    let wrong: number[] | undefined; // the first answer, when it was not right
    const retry = (pick: number[]) => {
      wrong = pick;
      quiz.classList.add('try-again');
      const note = Object.assign(document.createElement('p'), { className: 'quiz-retry', innerHTML: kind.hint(pick), tabIndex: -1 });
      note.dataset.quizRetry = '';
      quiz.querySelector('[data-quiz-result]')?.before(note);
      kind.again(pick);
    };
    const close = (pick: number[]) => {
      const right = isRight(quiz, pick);
      quiz.dataset.pick = pick.join(',');
      kind.settle(pick);
      quiz.querySelector('[data-quiz-retry]')?.remove();
      quiz.classList.remove('try-again');
      quiz.classList.add(right ? 'answered-right' : 'answered-wrong');
      quiz.classList.toggle('first-try', right && !wrong);
      if (right && wrong) quiz.querySelector('.right-msg')!.innerHTML = ui('这次对了。', 'Right this time.');
      quiz.querySelector('[data-quiz-result]')?.removeAttribute('hidden');
      quiz.dispatchEvent(new CustomEvent('quiz-answered', { detail: { right } }));
    };
    const submit: Submit = (pick) => {
      const right = isRight(quiz, pick);
      // Only the first answer counts for the daily review.
      if (!wrong && lesson && qi !== undefined && !quiz.dataset.recorded) {
        quiz.dataset.recorded = '1';
        if (!article || store.get().reading[lesson]?.again !== version) store.recordQuiz(lesson, Number(qi), right);
      }
      if (!right && !wrong && article && canRetry(quiz) && document.documentElement.dataset.lessonView === 'steps') {
        keep({ first: false, wrong: pick });
        retry(pick);
        quiz.dispatchEvent(new CustomEvent('quiz-retry'));
        return;
      }
      keep({ first: right && !wrong, pick, ...(wrong && { wrong }) });
      close(pick);
    };
    const kind = (type === 'order' ? setupOrder : type === 'match' ? setupMatch : setupChoice)(quiz, submit);
    const before = article && qi !== undefined ? store.answersOf(lesson, version)[qi] : undefined;
    if (!before) return;
    quiz.dataset.recorded = '1';
    if (before.wrong) retry(before.wrong);
    else if (!before.first) wrong = [];
    if (before.pick) close(before.pick);
  });
}

/** With two options the second try would answer itself. */
const canRetry = (quiz: HTMLElement) => !quiz.dataset.answer || $$('[data-option]', quiz).length > 2;

function isRight(quiz: HTMLElement, pick: number[]) {
  const n = Number(quiz.querySelector<HTMLElement>('[data-count]')?.dataset.count);
  if (quiz.dataset.type === 'order') return gradeOrder(pick, n);
  if (quiz.dataset.type === 'match') return gradeMatch(pick, n);
  return gradeChoice(pick[0], Number(quiz.dataset.answer));
}

function setupChoice(quiz: HTMLElement, submit: Submit): QuizKind {
  const answer = Number(quiz.dataset.answer);
  const options = $$<HTMLButtonElement>('[data-option]', quiz);
  // Shuffle the display order so the position of the right answer carries no hint.
  const holder = options[0]?.parentElement;
  if (holder && options.every((o) => o.parentElement === holder)) shuffled(options.length).forEach((i) => holder.appendChild(options[i]));
  options.forEach((opt) => opt.addEventListener('click', () => submit([Number(opt.dataset.option)])));
  const again = ([pick]: number[]) => {
    const opt = options.find((o) => Number(o.dataset.option) === pick);
    opt?.classList.add('wrong');
    if (opt) opt.disabled = true;
  };
  const settle = ([pick]: number[]) => {
    options.forEach((o) => {
      const i = Number(o.dataset.option);
      o.disabled = true;
      o.classList.toggle('correct', i === answer);
      if (i === pick && i !== answer) o.classList.add('wrong');
    });
    if (quiz.dataset.type === 'cloze') fillGap(quiz, options.find((o) => Number(o.dataset.option) === answer));
  };
  return { hint: () => ui('不对。再选一次。', 'Not quite. Choose once more.'), again, settle };
}

/** Put the right words into the gap of a verse. */
function fillGap(quiz: HTMLElement, answer?: HTMLElement) {
  if (!answer) return;
  $$('.quiz-q [data-lang]', quiz).forEach((seg) => {
    const words = (answer.querySelector(`[data-lang="${seg.dataset.lang}"]`) || answer).textContent || '';
    const [head, ...tail] = (seg.textContent || '').split(GAP);
    if (!tail.length) return;
    const mark = Object.assign(document.createElement('mark'), { className: 'quiz-fill', textContent: words });
    seg.replaceChildren(head, mark, tail.join(GAP));
  });
}

// Order: the reader taps the items one by one; each tap takes the next number. Nothing is checked until the button is pressed.
function setupOrder(quiz: HTMLElement, submit: Submit): QuizKind {
  const list = quiz.querySelector<HTMLElement>('.quiz-order')!;
  const rows = $$<HTMLLIElement>('li', list);
  const buttons = rows.map((li) => li.querySelector<HTMLButtonElement>('[data-item]')!);
  const undo = quiz.querySelector<HTMLButtonElement>('[data-quiz-undo]')!;
  const check = quiz.querySelector<HTMLButtonElement>('[data-quiz-check]')!;
  shuffled(rows.length).forEach((i) => list.appendChild(rows[i]));
  let picked: number[] = [];
  const paint = () => {
    buttons.forEach((b) => {
      const at = picked.indexOf(Number(b.dataset.item));
      b.querySelector('.quiz-pick')!.textContent = at < 0 ? '' : String(at + 1);
      b.classList.toggle('picked', at >= 0);
      b.setAttribute('aria-pressed', String(at >= 0));
    });
    undo.hidden = picked.length === 0;
    check.hidden = picked.length < rows.length;
  };
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const i = Number(b.dataset.item);
      if (picked.includes(i)) return;
      picked.push(i);
      paint();
    }),
  );
  undo.addEventListener('click', () => {
    picked.pop();
    paint();
  });
  check.addEventListener('click', () => submit(picked));
  /** How many items from the start are in the right place. */
  const kept = (pick: number[]) => Math.max(0, pick.findIndex((v, i) => v !== i));
  const hint = (pick: number[]) => {
    const n = kept(pick);
    return n
      ? ui(`前 ${n} 项对了。从第 ${n + 1} 项起再排一次。`, `${n === 1 ? 'Number 1 is' : `The first ${n} are`} right. Try again from number ${n + 1}.`)
      : ui('第 1 项不对。再排一次。', 'Number 1 is not right yet. Try the order once more.');
  };
  const again = (pick: number[]) => {
    picked = pick.slice(0, kept(pick));
    paint();
  };
  paint();
  const settle = (pick: number[]) => {
    buttons.forEach((b, item) => {
      const at = pick.indexOf(item);
      b.disabled = true;
      b.classList.remove('picked');
      b.classList.add(at === item ? 'correct' : 'moved');
      b.querySelector('.quiz-pick')!.textContent = String(item + 1);
      if (at !== item && at >= 0) b.insertAdjacentHTML('beforeend', `<small class="quiz-was">${ui(`你排第 ${at + 1}`, `You: ${at + 1}`)}</small>`);
    });
    rows.forEach((li) => list.appendChild(li)); // show the right order
    undo.hidden = check.hidden = true;
  };
  return { hint, again, settle };
}

// Match: one drop-down list for each item on the left.
function setupMatch(quiz: HTMLElement, submit: Submit): QuizKind {
  const selects = $$<HTMLSelectElement>('select[data-left]', quiz);
  const check = quiz.querySelector<HTMLButtonElement>('[data-quiz-check]')!;
  const lang = () => document.documentElement.dataset.langMode || 'zh';
  selects.forEach((sel) => {
    const opts = Array.from(sel.options).slice(1);
    // Each option carries both languages as "中文 / English"; show the one the reader is using.
    opts.forEach((o) => {
      const [zh, en] = (o.textContent || '').split(' / ');
      o.dataset.zh = zh;
      o.dataset.en = en || zh;
    });
    shuffled(opts.length).forEach((i) => sel.appendChild(opts[i]));
    sel.addEventListener('change', () => (check.disabled = selects.some((x) => x.value === '')));
  });
  const label = () =>
    selects.forEach((sel) =>
      Array.from(sel.options)
        .slice(1)
        .forEach((o) => (o.textContent = lang() === 'en' ? o.dataset.en! : lang() === 'both' ? `${o.dataset.zh} / ${o.dataset.en}` : o.dataset.zh!)),
    );
  label();
  store.subscribe(label);
  check.addEventListener('click', () => submit(selects.map((x) => Number(x.value))));
  const hint = (chosen: number[]) => {
    const good = chosen.filter((v, i) => v === i).length;
    return ui(`配对了 ${good} 个。把空出来的再配一次。`, `${good} matched. Fill the empty ones once more.`);
  };
  const again = (chosen: number[]) => {
    selects.forEach((sel, i) => {
      sel.disabled = chosen[i] === i;
      sel.value = sel.disabled ? String(i) : '';
    });
    selects[0].dispatchEvent(new Event('change'));
  };
  const settle = (chosen: number[]) => {
    selects.forEach((sel, i) => {
      sel.closest('.quiz-pair')?.classList.add(chosen[i] === i ? 'correct' : 'wrong');
      sel.value = String(i);
      sel.disabled = true;
    });
    check.hidden = true;
  };
  return { hint, again, settle };
}


// ---------- search ----------
function setupSearch() {
  const input = document.querySelector<HTMLInputElement>('[data-search-input]');
  const list = document.querySelector<HTMLElement>('[data-search-results]');
  const status = document.querySelector<HTMLElement>('[data-search-status]');
  if (!input || !list) return;
  document.querySelector('[data-search-form]')?.addEventListener('submit', (e) => e.preventDefault());
  type Row = [string, string, string, string];
  let rows: Map<string, Row> | undefined;
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim();
  const run = async () => {
    const q = norm(input.value);
    history.replaceState(null, '', q ? `?q=${encodeURIComponent(input.value.trim())}` : location.pathname);
    if (!q) {
      list.innerHTML = '';
      if (status) status.textContent = '';
      return;
    }
    rows ??= new Map((await getJson<Row[]>('data/search.json')).map((r) => [r[0], r]));
    if (norm(input.value) !== q) return;
    const terms = q.split(' ');
    const hits: { l: LessonInfo; t: TrackInfo; score: number; sum: Text }[] = [];
    for (const t of data.tracks) {
      for (const l of t.lessons) {
        const r = rows.get(l.id);
        const title = norm(`${l.title.zh} ${l.title.en || ''}`);
        const refs = norm(r?.[3] || '');
        const body = norm(`${r?.[1] || ''} ${r?.[2] || ''}`);
        let score = 0;
        for (const term of terms) {
          const s = title.includes(term) ? 5 : refs.includes(term) ? 3 : body.includes(term) ? 1 : 0;
          if (!s) { score = 0; break; }
          score += s;
        }
        if (title.includes(q) || refs.includes(q)) score += 4;
        if (score) hits.push({ l, t, score, sum: { zh: r?.[1] || '', en: r?.[2] || '' } });
      }
    }
    hits.sort((a, b) => b.score - a.score);
    if (status) status.innerHTML = hits.length ? ui(`找到 ${hits.length} 课${hits.length > 60 ? '，显示前 60 课' : ''}`, `${hits.length} lessons${hits.length > 60 ? ', showing the first 60' : ''}`) : ui('没有找到。换一个词试试，或者按书卷找。', 'Nothing found. Try another word, or browse by book.');
    list.innerHTML = hits
      .slice(0, 60)
      .map(
        ({ l, t, sum }) => `<li><a class="search-hit" href="${l.url}">
          <strong>${bi(l.title)}</strong>
          <small class="muted">${bi(sum)}</small>
          <span class="question-cta" style="--accent:${esc(t.color)}">${bi(t.title)} · ${ui(`约 ${l.minutes} 分钟`, `${l.minutes} min`)}</span>
        </a></li>`,
      )
      .join('');
  };
  let timer: number | undefined;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = window.setTimeout(run, 160);
  });
  const initial = new URLSearchParams(location.search).get('q');
  if (initial) input.value = initial;
  if (input.value) run();
  else input.focus();
}

// ---------- unit review: a short random set instead of every question ----------
function setupReviewSample() {
  const box = document.querySelector<HTMLElement>('[data-review-sample]');
  if (!box) return;
  const size = Number(box.dataset.reviewSample) || 10;
  const all = $$('[data-quiz]', box);
  if (all.length <= size) return;
  const draw = () => {
    const done = store.get().completed;
    const pool = all.slice().sort(() => Math.random() - 0.5);
    // Questions from lessons the reader has finished come first.
    pool.sort((a, b) => Number(Boolean(done[b.dataset.lesson || ''])) - Number(Boolean(done[a.dataset.lesson || ''])));
    const pick = new Set(pool.slice(0, size));
    let n = 0;
    all.forEach((q) => {
      q.hidden = !pick.has(q);
      // Multiple-choice questions start again; an order or match question keeps the answer already given.
      if (!['order', 'match'].includes(q.dataset.type || '')) {
        q.classList.remove('answered-right', 'answered-wrong');
        $$<HTMLButtonElement>('[data-option]', q).forEach((o) => { o.disabled = false; o.classList.remove('correct', 'wrong'); });
        q.querySelector('[data-quiz-result]')?.setAttribute('hidden', '');
        $$('.quiz-fill', q).forEach((m) => m.replaceWith(GAP));
      }
      if (pick.has(q)) { const num = q.querySelector('.quiz-n'); if (num) num.textContent = String(++n); }
    });
  };
  draw();
  document.querySelector('[data-review-again]')?.addEventListener('click', () => { draw(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
}

/** The course review matches by tapping cards, as the lessons do. Call after the quizzes are set up. */
function setupReviewCards() {
  $$('.unit-review [data-quiz]').forEach((quiz) => {
    setupTapCards(quiz);
    if (!['order', 'match'].includes(quiz.dataset.type || '')) return;
    quiz.addEventListener('quiz-answered', () => {
      // The check button is gone. Move on to the explanation, so it is read out and in view.
      const result = quiz.querySelector<HTMLElement>('[data-quiz-result]')!;
      result.tabIndex = -1;
      result.focus({ preventScroll: true });
      result.scrollIntoView({ block: 'nearest' });
    });
  });
}

// ---------- saved verses, daily review, reading plans, print ----------
function setupVerses() {
  const buttons = $$<HTMLButtonElement>('[data-save-verse]');
  const paint = (s: State) => buttons.forEach((b) => b.setAttribute('aria-pressed', String(Boolean(s.saved[b.dataset.refEn || '']))));
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      const d = b.dataset;
      store.toggleVerse({ ref: d.ref || '', refEn: d.refEn || '', zh: d.zh || '', en: d.en || undefined, lesson: d.lesson || '' });
      if (store.get().saved[d.refEn || '']) toast('已收藏，明天会出现在“今日复习”里', 'Saved. It will appear in your review tomorrow.');
    }),
  );
  if (buttons.length) {
    store.subscribe(paint);
    paint(store.get());
  }
  document.querySelector('[data-print]')?.addEventListener('click', () => window.print());
}

function renderReviewCount(s: State) {
  const n = store.dueCards(s).length;
  $$('[data-review-count]').forEach((el) => (el.textContent = n ? String(n) : ''));
  $$('[data-review-card]').forEach((el) => el.toggleAttribute('hidden', !n));
  $$('[data-review-card-n]').forEach((el) => (el.textContent = String(n)));
}

/** The packs page: each pack's buttons and numbers. */
async function setupPacks() {
  const rows = $$('[data-pack]');
  if (!rows.length) return;
  const catalog = await getJson<{ id: string; keys: string[] }[]>('data/packs.json');
  const keys = new Map((Array.isArray(catalog) ? catalog : []).map((p) => [p.id, p.keys]));
  const paint = (s: State) =>
    rows.forEach((row) => {
      const id = row.dataset.pack || '';
      const on = Boolean(s.packs[id]);
      row.querySelector('[data-pack-toggle]')?.setAttribute('aria-pressed', String(on));
      const k = keys.get(id);
      const el = row.querySelector<HTMLElement>('[data-pack-numbers]');
      if (!k || !el) return;
      const n = store.packNumbers(k, s);
      el.innerHTML = n.met
        ? ui(`练过 ${n.met} / ${n.total} 张，记住 ${n.remembered} 张`, `Practised ${n.met} / ${n.total}, remembered ${n.remembered}`)
        : ui(`${n.total} 张`, `${n.total} cards`);
    });
  rows.forEach((row) =>
    row.querySelector('[data-pack-toggle]')?.addEventListener('click', () => {
      const id = row.dataset.pack || '';
      const on = !store.get().packs[id];
      store.setPack(id, on);
      if (on) toast('已加入。新卡会出现在“今日复习”里，每天最多 5 张。', 'Added. New cards will come up in your review, at most 5 a day.');
      else toast('已移出。练过的记录还在。', 'Removed. What you practised is kept.');
    }),
  );
  store.subscribe(paint);
  paint(store.get());
}

function renderSavedVerses(s: State) {
  const box = document.querySelector<HTMLElement>('[data-my-verses]');
  if (!box) return;
  const list = Object.values(s.saved).sort((a, b) => b.added.localeCompare(a.added));
  if (!list.length) {
    box.innerHTML = `<p class="muted small">${ui('还没有收藏的经文。在任意一课“今天读的经文”下面点“收藏这节经文”。', 'No saved verses yet. Tap "Save this verse" under "Read today" in any lesson.')}</p>`;
    return;
  }
  box.innerHTML = `<ul class="notes-list">${list
    .map(
      (v) => `<li class="note-card"><div class="note-head"><a class="note-lesson-link" href="${BASE}learn/${esc(v.lesson)}/">${bi({ zh: v.ref, en: v.refEn })}</a>
      <button type="button" class="btn btn-ghost" data-drop-verse="${esc(v.refEn)}">${ui('移除', 'Remove')}</button></div>
      <p class="note-text">${bi({ zh: v.zh, en: v.en })}</p></li>`,
    )
    .join('')}</ul>`;
  $$<HTMLButtonElement>('[data-drop-verse]', box).forEach((b) =>
    b.addEventListener('click', () => {
      const v = store.get().saved[b.dataset.dropVerse || ''];
      if (v) store.toggleVerse(v);
    }),
  );
}

function setupOffline() {
  const buttons = $$<HTMLButtonElement>('[data-offline-unit]');
  if (!buttons.length || !('serviceWorker' in navigator)) return;
  navigator.serviceWorker.ready.then((reg) => {
    buttons.forEach((b) => {
      b.hidden = false;
      b.addEventListener('click', () => {
        const unit = b.closest('details');
        const status = unit?.querySelector<HTMLElement>('[data-offline-status]');
        const lessons = $$<HTMLAnchorElement>('[data-lesson-node] a', unit || document).map((a) => a.href);
        // Also what the daily review needs offline: its page, this course's quiz data, the glossary for word cards,
        // and this course's review page.
        const course = unit?.querySelector<HTMLElement>('[data-unit-progress]')?.dataset.unitProgress?.replace(':', '/');
        const extra = [
          `${BASE}review/`,
          `${BASE}data/glossary.json`,
          `${BASE}data/packs.json`,
          ...$$<HTMLElement>('[data-unit-pack]', unit || document).map((el) => `${BASE}data/packs/${el.dataset.unitPack}.json`),
          ...Object.keys(store.get().packs).map((id) => `${BASE}data/packs/${id}.json`),
          ...(course ? [`${BASE}data/quiz/${course}.json`] : []),
          ...$$<HTMLAnchorElement>('.review-node a', unit || document).map((a) => a.href),
        ];
        const urls = [...lessons, ...extra];
        const id = String(Date.now());
        const onMsg = (e: MessageEvent) => {
          if (e.data?.type !== 'cache-progress' || e.data.id !== id || !status) return;
          const { done, total, failed } = e.data;
          status.innerHTML = done < total
            ? ui(` 正在保存 ${done}/${total}`, ` Saving ${done}/${total}`)
            : failed
              ? ui(` 有 ${failed} 个文件没有保存成功，稍后再试`, ` ${failed} file${failed === 1 ? '' : 's'} could not be saved; try again later`)
              : ui(` 已保存 ${lessons.length} 课和复习要用的内容，可以离线读和复习`, ` ${lessons.length} lessons and what the review needs are saved for offline use`);
          if (done >= total) navigator.serviceWorker.removeEventListener('message', onMsg);
        };
        navigator.serviceWorker.addEventListener('message', onMsg);
        reg.active?.postMessage({ type: 'cache-urls', id, urls });
      });
    });
  });
}

function setupReadAloud() {
  if (!('speechSynthesis' in window)) return;
  // A lesson page has one button for the whole lesson. The step view adds one for the current step.
  $$<HTMLButtonElement>('[data-read-aloud]').forEach(readAloudButton);
}

function readAloudButton(btn: HTMLButtonElement) {
  const oneStep = btn.dataset.readAloud === 'step';
  btn.hidden = false;
  btn.setAttribute('aria-pressed', 'false');
  const stop = () => {
    speechSynthesis.cancel();
    btn.setAttribute('aria-pressed', 'false');
  };
  btn.addEventListener('click', () => {
    if (btn.getAttribute('aria-pressed') === 'true') return stop();
    document.dispatchEvent(new Event('read-aloud-stop')); // the other button may still be reading
    const en = store.get().settings.lang === 'en';
    const want = en ? 'en' : 'zh';
    const scope = oneStep ? '.step.is-now ' : '';
    const pick = ['.lesson h1', '.scripture blockquote', '.prose h2', '.prose p', '.prose li', ...(oneStep ? ['.lead', '.fig-title', '.fig-panel.is-now .fig-text', '.quiz-q', '.quiz [data-option]', '.quiz [data-item]', '.quiz-left', '.hard-spot p'] : [])];
    const parts = $$(pick.map((x) => scope + x).join(', '))
      .map((el) => {
        const seg = $$(`[data-lang="${want}"]`, el);
        return (seg.length ? seg.map((s) => s.textContent || '').join(' ') : $$('[data-lang]', el).length ? '' : el.textContent || '').trim();
      })
      .filter(Boolean);
    if (!parts.length) return;
    btn.setAttribute('aria-pressed', 'true');
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = en ? 'en-US' : 'zh-CN';
      if (i === parts.length - 1) u.onend = () => btn.setAttribute('aria-pressed', 'false');
      speechSynthesis.speak(u);
    });
  });
  window.addEventListener('pagehide', stop);
  document.addEventListener('read-aloud-stop', () => {
    if (btn.getAttribute('aria-pressed') === 'true') stop();
  });
}

function setupPlans() {
  const plans = $$<HTMLDetailsElement>('[data-plan]');
  if (!plans.length) return;
  const paint = (s: State) =>
    plans.forEach((el) => {
      const id = el.dataset.plan!;
      const p = s.plans?.[id];
      el.classList.toggle('is-on', Boolean(p));
      el.querySelector('[data-plan-start]')?.setAttribute('aria-pressed', String(Boolean(p)));
      const total = Number(el.dataset.planDays);
      const count = el.querySelector('[data-plan-count]');
      if (count) count.textContent = p ? `${p.done.length}/${total}` : '';
      $$<HTMLButtonElement>('[data-plan-toggle]', el).forEach((b) => {
        const on = Boolean(p?.done.includes(Number(b.dataset.planToggle)));
        b.setAttribute('aria-pressed', String(on));
        b.closest('li')?.classList.toggle('done', on);
      });
    });
  plans.forEach((el) => {
    const id = el.dataset.plan!;
    el.querySelector('[data-plan-start]')?.addEventListener('click', () => store.startPlan(id, !store.get().plans?.[id]));
    $$<HTMLButtonElement>('[data-plan-toggle]', el).forEach((b) => b.addEventListener('click', () => store.togglePlanDay(id, Number(b.dataset.planToggle))));
    el.querySelector('[data-plan-ics]')?.addEventListener('click', () => {
      // A calendar file the reader imports into their own calendar. Nothing is sent anywhere.
      const total = Number(el.dataset.planDays);
      const step = Number(el.dataset.planStep) || 1;
      const start = new Date();
      const stamp = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
      const fold = (t: string) => t.replace(/[,;\\]/g, (c) => `\\${c}`);
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Covenant Learn//Reading plan//ZH'];
      for (let i = 0; i < total; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i * step);
        const next = new Date(day);
        next.setDate(day.getDate() + 1);
        const refs = $$('.plan-ref', el.querySelector(`[data-plan-day="${i + 1}"]`) || el).map((r) => (r.querySelector('[data-ui="zh"]')?.textContent || '').trim()).filter(Boolean).join('、');
        lines.push('BEGIN:VEVENT', `UID:${id}-${i + 1}-${stamp(start)}@covenant-learn`, `DTSTAMP:${stamp(start)}T000000Z`, `DTSTART;VALUE=DATE:${stamp(day)}`, `DTEND;VALUE=DATE:${stamp(next)}`, `SUMMARY:${fold(`${el.dataset.planTitle}：${refs}`)}`, `URL:${location.origin}${location.pathname}`, 'END:VEVENT');
      }
      lines.push('END:VCALENDAR');
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' })), download: `${id}.ics` });
      a.click();
      URL.revokeObjectURL(a.href);
    });
  });
  store.subscribe(paint);
  paint(store.get());
  const mine = plans.find((el) => store.get().plans?.[el.dataset.plan!]);
  (mine || plans[0]).open = true;
}

// ---------- add to home screen (iPhone and iPad Safari) ----------
const WEBKIT_NOTE = 'https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/';
/** True only in Safari on iPhone or iPad, and not when the site was opened from the home screen. */
function homeHintApplies() {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const safari = /Safari\//.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|MicroMessenger|DuckDuckGo|Line\//.test(ua);
  const standalone = (navigator as Navigator & { standalone?: boolean }).standalone === true || matchMedia('(display-mode: standalone)').matches;
  // The iOS app keeps its data as an app does; the hint is for the website in Safari.
  return ios && safari && !standalone && !import.meta.env.PUBLIC_NATIVE;
}
const homeHintHtml = (closeLabel: [string, string]) => `
  <h2>${ui('把圣约学堂添加到主屏幕', 'Add Covenant Learn to your Home Screen')}</h2>
  <p>${ui('如果你连续七天用 Safari 却没有打开本站，Safari 会删掉本站存在这台设备上的数据，学习记录也在其中。添加到主屏幕的网页应用单独计算天数，每次使用都重新计数。', 'If you use Safari for seven days without opening this site, Safari deletes the data this site keeps on this device, including your progress. A web app added to the Home Screen keeps its own count of days, which starts over each time you use it.')}
  <a href="${WEBKIT_NOTE}" target="_blank" rel="noopener">${ui('WebKit 的说明', 'WebKit’s explanation')}</a></p>
  <p>${ui('做法：点 Safari 底部的分享按钮，选“添加到主屏幕”。另外也请不时在“我的”页面导出一份备份。', 'How: tap the Share button in Safari, then choose “Add to Home Screen”. Also export a backup from the Me page from time to time.')}</p>
  <p><button type="button" class="btn" data-home-hint-close>${ui(...closeLabel)}</button></p>`;
/** After the third completed lesson, once. */
function maybeShowHomeHint() {
  const s = store.get();
  if (!homeHintApplies() || s.homeHint?.shown || s.homeHint?.closed || Object.keys(s.completed).length < 3) return;
  const after = document.querySelector<HTMLElement>('[data-after-complete]');
  if (!after) return;
  const card = Object.assign(document.createElement('div'), { className: 'card home-hint', innerHTML: homeHintHtml(['知道了', 'Got it']) });
  after.prepend(card);
  store.update((x) => (x.homeHint = { ...(x.homeHint || {}), shown: store.today() }));
  card.querySelector('[data-home-hint-close]')?.addEventListener('click', () => card.remove());
}
/** Me page: stays until the reader closes it. */
function setupHomeHintCard() {
  const card = document.querySelector<HTMLElement>('[data-home-hint-card]');
  if (!card || !homeHintApplies() || store.get().homeHint?.closed) return;
  card.innerHTML = homeHintHtml(['关掉这条提示', 'Close this hint']);
  card.hidden = false;
  card.querySelector('[data-home-hint-close]')?.addEventListener('click', () => {
    store.update((x) => (x.homeHint = { ...(x.homeHint || {}), closed: store.today() }));
    card.hidden = true;
  });
}

// ---------- me page ----------
function setupMe() {
  document.querySelector('[data-notes-filter]')?.addEventListener('input', () => renderMyNotes(store.get()));
  setupHomeHintCard();
  document.querySelector('[data-export-notes]')?.addEventListener('click', () => {
    const all = data.tracks.flatMap((t) => t.lessons);
    const text = store.notesAsText((id) => { const [lid, q] = id.split('#q'); const title = all.find((l) => l.id === lid)?.title.zh || lid; return q ? `${title} · 第 ${q} 题` : title; });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([text || ''], { type: 'text/plain;charset=utf-8' })), download: `covenant-notes-${store.today()}.txt` });
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.querySelector('[data-export]')?.addEventListener('click', () => {
    const blob = new Blob([store.exportJson()], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `covenant-learn-${store.today()}.json` });
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.querySelector<HTMLInputElement>('[data-import]')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    try {
      store.importJson(await file.text());
      toast('已恢复学习记录', 'Progress restored');
    } catch {
      toast('这不是有效的备份文件', 'That is not a valid backup file');
    }
  });
  const reset = document.querySelector<HTMLButtonElement>('[data-reset]');
  reset?.addEventListener('click', () => {
    if (reset.dataset.armed) {
      store.reset();
      delete reset.dataset.armed;
      reset.classList.remove('armed');
      toast('学习记录已清除', 'Progress cleared');
    } else {
      reset.dataset.armed = '1';
      reset.classList.add('armed');
      setTimeout(() => (delete reset.dataset.armed, reset.classList.remove('armed')), 4000);
    }
  });
}

function setupKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.matches('input, textarea, select') || target.isContentEditable)) {
      if (e.key === 'Escape') target.blur();
      return;
    }
    if (e.key === 'l' || e.key === 'L') {
      const order: LangMode[] = ['zh', 'both', 'en'];
      let nextLang: LangMode = 'zh';
      store.update((s) => {
        nextLang = order[(order.indexOf(s.settings.lang) + 1) % 3];
        s.settings.lang = nextLang;
      });
      const msg: Record<LangMode, [string, string]> = {
        zh: ['显示语言：中文', 'Language: Chinese'],
        both: ['显示语言：中英对照', 'Language: Bilingual'],
        en: ['显示语言：English', 'Language: English'],
      };
      toast(msg[nextLang][0], msg[nextLang][1]);
    } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && moveStep(e.key === 'ArrowLeft' ? -1 : 1)) {
      // In the step view the arrows turn the page; past the first or last step they change lesson, as below.
      e.preventDefault();
    } else if (e.key === 'ArrowLeft' || e.key === '[') {
      const prev = document.querySelector<HTMLAnchorElement>('[data-prev-lesson]');
      if (prev) window.location.href = prev.href;
    } else if (e.key === 'ArrowRight' || e.key === ']') {
      const next = document.querySelector<HTMLAnchorElement>('[data-next-lesson]');
      if (next) window.location.href = next.href;
    } else if (e.key === 'n' || e.key === 'N') {
      const note = document.querySelector<HTMLTextAreaElement>('[data-lesson-note]');
      if (note) {
        e.preventDefault();
        revealStep(note);
        note.focus();
        note.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } else if (e.key === 'c' || e.key === 'C') {
      const btn = document.querySelector<HTMLButtonElement>('[data-complete]');
      if (btn) {
        revealStep(btn);
        btn.click();
      }
    }
  });
}

/** The next unread lesson after the one finished last: in the same course, or else further on in its path. */
function lessonAfter(s: State) {
  const last = Object.entries(s.completed).sort((a, b) => String(b[1]).localeCompare(String(a[1])))[0]?.[0];
  const track = data.tracks.find((t) => t.lessons.some((l) => l.id === last));
  if (!track) return undefined;
  const at = track.lessons.findIndex((l) => l.id === last);
  const open = track.lessons.slice(at + 1).filter((l) => !s.completed[l.id]);
  return open.find((l) => l.unit === track.lessons[at].unit) || open[0];
}

/** Home: one link back to the lesson left half-read. */
function renderHalfRead(s: State) {
  const link = document.querySelector<HTMLAnchorElement>('[data-half-read]');
  if (!link) return;
  const id = store.halfRead(s);
  const lesson = id && data.tracks.flatMap((t) => t.lessons).find((l) => l.id === id);
  // The card for the reader's own path already goes to the same place.
  const track = trackById(s.track);
  link.hidden = !lesson || Boolean(track && nextIn(track, s)?.id === id);
  const first = document.querySelector<HTMLElement>('[data-first-lesson]');
  // No path chosen, and the reader has finished a lesson: offer the one after it.
  const after = !lesson && !track ? lessonAfter(s) : undefined;
  if (first) first.hidden = Boolean(after);
  if (after) {
    link.hidden = false;
    link.href = after.url;
    link.innerHTML = `<span>${ui('下一课', 'Next lesson')}</span><strong>${bi(after.title)}</strong><small>${ui(`约 ${after.minutes} 分钟`, `${after.minutes} min`)}</small>`;
    return;
  }
  if (!lesson || link.hidden) return;
  const n = store.resumeStep(id, s) + 1;
  link.href = `${lesson.url}#step-${n}`;
  link.innerHTML = `<span>${ui('继续读', 'Continue')}</span><strong>${bi(lesson.title)}</strong><small>${ui(`第 ${n} 屏，共 ${s.reading[id].total} 屏`, `Screen ${n} of ${s.reading[id].total}`)}</small>`;
}

function renderAll(s: State) {
  applySettings(s);
  renderProgress(s);
  renderHome(s);
  renderHalfRead(s);
  renderReviewCount(s);
  renderSavedVerses(s);
}

applySettings(store.get());
store.subscribe((s) => applySettings(s));
loadCourse()
  .catch(() => undefined)
  .then(() => {
    syncQuizVersions();
    store.subscribe(renderAll);
    renderAll(store.get());
    setupSearch();
    void setupTrainer({
      base: BASE,
      lessons: () => data.tracks.flatMap((t) => t.lessons),
      getJson,
      setupQuizzes,
      toast,
    });
    if (!document.querySelector('details.unit-body[open]')) document.querySelector('details.unit-body')?.setAttribute('open', '');
  });
setupReviewSample();
setupVerses();
void setupPacks();
setupPlans();
setupOffline();
setupReadAloud();
setupLesson();
setupQuizzes();
setupReviewCards();
setupLessonSteps();
setupMe();
setupKeyboard();
// The iOS and Android apps add the daily review reminder; the website never loads the plugin.
if (import.meta.env.PUBLIC_NATIVE) void import('./native');

// Keep tabs in sync if progress changes in another tab/window.
window.addEventListener('storage', (e) => {
  if (e.key === store.KEY) store.refresh();
});

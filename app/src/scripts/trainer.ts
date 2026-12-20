// The daily review as a trainer: one card at a time. The reader recalls, reveals the back,
// then picks one of four answers; each answer button says when the card comes back.
// Quiz questions are answered on the card and graded by the app.
// Rules for the schedule live in store.ts and are written out in app/REVIEW_RULES.md.
import * as store from './store';
import type { Grade, Mode } from './store';
import { quizHtml, type Question } from '../lib/quiz';

type Text = { zh: string; en?: string };
export interface TrainerLesson { id: string; title: Text; unit: string; url: string }
export interface TrainerDeps {
  base: string;
  lessons: () => TrainerLesson[];
  getJson: <T>(path: string) => Promise<T>;
  setupQuizzes: (root: ParentNode) => void;
  toast: (zh: string, en: string) => void;
}

const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const ui = (zh: string, en: string) => `<span data-ui="zh">${esc(zh)}</span><span data-ui="en" lang="en">${esc(en)}</span>`;
const bi = (t: Text) =>
  t.en ? `<span data-lang="zh" class="bi-zh">${esc(t.zh)}</span><span data-lang="en" lang="en" class="bi-en">${esc(t.en)}</span>` : `<span data-lang="both">${esc(t.zh)}</span>`;

type VerseText = { ref: string; refEn: string; zh: string; en?: string };
/** [Chinese, English, Chinese definition, English definition, example verse, easy-to-mix-up ids] (data/glossary.json). */
type Term = [string, string, string, string, VerseText | null, string[], [string, string] | null];
/** Glossary definitions may hold Markdown links to other entries; a card shows only their words. */
const plain = (s = '') => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
interface Item { key: string; practice: boolean; fresh?: boolean }
interface PackBook { en: string; zh: string; group: string; prev?: Text; next?: Text }
interface PackPerson { zh: string; en: string; verse: VerseText; lessons: { id: string; title: Text }[]; more: number }
interface PackPlace { id: string; zh: string; en: string; read: Text; about: Text }
interface PackStop { id: string; zh: string; en: string; read: Text; about: Text; n: number; prev?: Text; next?: Text }
interface PackData { id: string; kind: string; title: Text; cards: { key: string; verse?: VerseText & { lesson: string }; book?: PackBook; person?: PackPerson; place?: PackPlace; stop?: PackStop }[] }

// ---------- reading verses aloud (the browser's own speech, nothing is downloaded) ----------
const speechLang = () => (store.get().settings.lang === 'en' ? 'en' : 'zh');
function voiceFor(lang: 'zh' | 'en') {
  if (!('speechSynthesis' in window)) return undefined;
  return speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang));
}
/** Listening is offered only where the device has a voice for the reading language. */
const canListen = () => Boolean(voiceFor(speechLang()));
function speak(text: string, slow = false) {
  const lang = speechLang();
  const voice = voiceFor(lang);
  if (!voice) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  u.rate = slow ? 0.8 : 1;
  speechSynthesis.speak(u);
}
const stopSpeaking = () => ('speechSynthesis' in window ? speechSynthesis.cancel() : undefined);

/** When a card comes back, in words: tomorrow, in 7 days, or not again. */
export function whenLabel(due: string, on = store.today()): [string, string] {
  if (due.startsWith('9999')) return ['不再出现', 'Not again'];
  const n = store.daysBetween(on, due);
  if (n <= 1) return ['明天', 'Tomorrow'];
  return [`${n} 天后`, `In ${n} days`];
}

/**
 * Situations for explaining a word in your own words. One is picked per word and day, so the same word
 * comes back in a different setting. The last one is used only for words with an easy-to-mix-up partner.
 */
const SITUATIONS: ((zh: string, en: string) => [string, string])[] = [
  (zh, en) => [`一起读经时，有人问“${zh}”是什么意思。你用一两句话怎么说？`, `While reading the Bible together, someone asks what “${en}” means. How would you say it in a sentence or two?`],
  (zh, en) => [`一位第一次来教会的朋友听到“${zh}”，问你是什么意思。你怎么回答？`, `A friend at church for the first time hears “${en}” and asks what it means. What do you say?`],
  (zh, en) => [`一个孩子问你“${zh}”是什么。你用孩子听得懂的话怎么说？`, `A child asks you what “${en}” is. How would you say it in words a child understands?`],
  (zh, en) => [`一位不读圣经的同事问你“${zh}”是什么意思。你怎么说？`, `A coworker who does not read the Bible asks what “${en}” means. What do you say?`],
  (zh, en) => [`你在经文里读到“${zh}”。先不看释义，用自己的话说它是什么意思。`, `You meet “${en}” in a passage. Before looking it up, say in your own words what it means.`],
];
const mixUp = (zh: string, en: string, oz: string, oe: string): [string, string] => [
  `有人把“${zh}”和“${oz}”当成一回事。你怎么说明“${zh}”是什么意思？`,
  `Someone treats “${en}” and “${oe}” as the same thing. How would you explain what “${en}” means?`,
];

const GRADES: { g: Grade; zh: string; en: string }[] = [
  { g: 1, zh: '没想起来', en: 'Not yet' },
  { g: 2, zh: '想起一部分', en: 'Partly' },
  { g: 3, zh: '想起来了', en: 'Yes' },
  { g: 4, zh: '脱口而出', en: 'At once' },
];

export async function setupTrainer(d: TrainerDeps) {
  const box = document.querySelector<HTMLElement>('[data-trainer]');
  if (!box) return;
  const stage = box.querySelector<HTMLElement>('[data-trainer-stage]')!;
  const empty = box.querySelector<HTMLElement>('[data-review-empty]');

  const terms = await d.getJson<Record<string, Term>>('data/glossary.json');
  // Packs: the list says which pack holds which card; a pack's own file holds what its cards show.
  const listed = await d.getJson<{ id: string; keys: string[] }[]>('data/packs.json');
  const catalog = Array.isArray(listed) ? listed : [];
  const packsOf = new Map<string, string[]>();
  for (const p of catalog) for (const k of p.keys) packsOf.set(k, [...(packsOf.get(k) || []), p.id]);
  const verseByRef = new Map<string, VerseText & { lesson: string }>();
  const bookByName = new Map<string, PackBook>();
  const personByKey = new Map<string, PackPerson>();
  const placeByKey = new Map<string, PackPlace>();
  const stopByKey = new Map<string, PackStop>();
  const groups = new Map<string, { title: Text; books: PackBook[] }>();
  const loadedPacks = new Set<string>();
  async function loadPacks(ids: string[]) {
    const todo = [...new Set(ids)].filter((id) => !loadedPacks.has(id));
    const got = await Promise.all(todo.map((id) => d.getJson<PackData | null>(`data/packs/${id}.json`)));
    for (const p of got) {
      if (!p || !Array.isArray(p.cards)) continue;
      loadedPacks.add(p.id);
      for (const c of p.cards) {
        if (c.verse) verseByRef.set(c.verse.refEn, c.verse);
        if (c.person) personByKey.set(c.key, c.person);
        if (c.place) placeByKey.set(c.key, c.place);
        if (c.stop) stopByKey.set(c.key, c.stop);
        if (c.book) {
          bookByName.set(c.book.en, c.book);
          const g = groups.get(c.book.group) || { title: p.title, books: [] };
          if (!g.books.some((b) => b.en === c.book!.en)) g.books.push(c.book);
          groups.set(c.book.group, g);
        }
      }
    }
  }
  const verseOf = (refEn: string) => store.get().saved[refEn] || verseByRef.get(refEn);
  const lessons = d.lessons();
  const lessonById = new Map(lessons.map((l) => [l.id, l]));
  const trackOf = (id: string) => id.split('/')[0];

  // Quiz data is fetched per course, only for the courses the round needs.
  const sets: Record<string, Question[]> = {};
  async function loadQuestions(keys: string[]) {
    const ids = [...new Set(keys.filter((k) => k.startsWith('q:')).map((k) => k.slice(2, k.lastIndexOf('#'))))].filter((id) => !sets[id]);
    const courses = [...new Set(ids.map((id) => `${trackOf(id)}/${lessonById.get(id)?.unit || ''}`))];
    const got = await Promise.all(courses.map((c) => d.getJson<Record<string, Question[]>>(`data/quiz/${c}.json`)));
    Object.assign(sets, ...got);
  }
  const question = (key: string) => {
    const id = key.slice(2, key.lastIndexOf('#'));
    return { id, qi: Number(key.slice(key.lastIndexOf('#') + 1)), q: sets[id]?.[Number(key.slice(key.lastIndexOf('#') + 1))], lesson: lessonById.get(id) };
  };
  const canShow = (key: string) => {
    const k = store.kindOf(key);
    if (k === 'w') return Boolean(terms[key.slice(2)]);
    if (k === 'v') return Boolean(verseOf(key.slice(2)));
    if (k === 'b') return bookByName.has(key.slice(2));
    if (k === 'p') return personByKey.has(key);
    if (k === 'l') return placeByKey.has(key);
    if (k === 't') return stopByKey.has(key);
    if (k === 'q') return lessonById.has(key.slice(2, key.lastIndexOf('#')));
    return false;
  };

  let queue: Item[] = [];
  let pos = 0;
  let total = 0;
  let revealed = false;
  let missedAgain = new Set<string>();
  let packKeys: string[] = [];

  async function startRound() {
    const s = store.get();
    // The reader's packs, oldest first, give the new cards; due cards from packs need their pack's file too.
    const started = Object.entries(s.packs).sort((a, b) => a[1].localeCompare(b[1])).map(([id]) => id).filter((id) => catalog.some((p) => p.id === id));
    const forDue = store.dueCards(s).filter((k) => (store.kindOf(k) === 'v' && !s.saved[k.slice(2)]) || ['b', 'p', 'l', 't'].includes(store.kindOf(k))).map((k) => packsOf.get(k)?.[0]);
    await loadPacks([...started, ...forDue.filter((x): x is string => Boolean(x))]);
    // New cards take turns between the reader's packs, so one large pack does not hold back the others.
    const lists = started.map((id) => catalog.find((p) => p.id === id)!.keys);
    packKeys = [];
    for (let i = 0; lists.some((l) => i < l.length); i++) for (const l of lists) if (i < l.length) packKeys.push(l[i]);
    const plan = store.planRound(s, undefined, canShow, packKeys);
    await loadQuestions(plan.keys);
    queue = plan.keys.filter((k) => store.kindOf(k) !== 'q' || question(k).q).map((key) => ({ key, practice: false, fresh: plan.fresh.has(key) }));
    pos = 0;
    total = queue.length;
    missedAgain = new Set();
    if (!queue.length) {
      stage.innerHTML = '';
      empty?.removeAttribute('hidden');
      return;
    }
    empty?.setAttribute('hidden', '');
    show();
  }

  const listening = () => Boolean(store.get().settings.listen) && canListen();
  const modeOf = (key: string): Mode => {
    const kind = store.kindOf(key);
    if (kind === 'w' && (store.get().cards[key]?.step || 0) >= store.EXPLAIN_STEP) return 'explain';
    if (kind === 'v' && listening()) return 'listen';
    return 'recall';
  };

  function front(item: Item): { kind: Text; html: string; reveal: boolean } {
    const { key } = item;
    const kind = store.kindOf(key);
    const card = store.get().cards[key];
    if (kind === 'w') {
      const id = key.slice(2);
      const [zh, en, defZh, defEn, example, confuse = [], own = null] = terms[id];
      const others = confuse.filter((o) => terms[o]);
      const explain = modeOf(key) === 'explain';
      let h = 0;
      for (const c of id + store.today()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      // A reader who reads in Chinese only is asked for the meaning, not for the English word.
      const zhOnly = store.get().settings.lang === 'zh';
      const zhFirst = zhOnly || h % 2 === 0;
      // Explaining: a situation picked by word and day; a word with a partner sometimes gets the mix-up one,
      // and a word with a hand-written situation gets that one on every other day.
      const other = others.length ? terms[others[h % others.length]] : undefined;
      const situation: [string, string] = other && h % 3 === 0
        ? mixUp(zh, en, other[0], other[1])
        : own && (h >> 1) % 2 === 0 ? [own[0], own[1]] : SITUATIONS[h % SITUATIONS.length](zh, en);
      const ask = explain
        ? ui(situation[0], situation[1])
        : zhOnly
          ? ui(`“${zh}”是什么意思？`, `What does “${en}” mean?`)
          : zhFirst
          ? ui(`“${zh}”的英文是什么？它是什么意思？`, `What is “${zh}” in English, and what does it mean?`)
          : ui(`“${en}”的中文是什么？它是什么意思？`, `What is “${en}” in Chinese, and what does it mean?`);
      return {
        kind: explain ? { zh: '词语 · 用自己的话讲', en: 'Word · In your own words' } : { zh: '词语 · 回想', en: 'Word · Recall' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${ask}</h2>
          <div class="trainer-back" hidden>
            <p class="trainer-term"><strong>${esc(zh)} · <span lang="en">${esc(en)}</span></strong></p>
            <p>${bi({ zh: plain(defZh), en: plain(defEn) })}</p>
            ${example ? `<figure class="trainer-example"><figcaption class="muted small">${ui('例句', 'Example')} · ${bi({ zh: example.ref, en: example.refEn })}</figcaption><blockquote>${bi({ zh: example.zh, en: example.en })}</blockquote></figure>` : ''}
            ${others.length ? `<div class="trainer-confuse"><p class="muted small">${ui('容易和它混淆的词', 'Easy to mix up with')}</p><dl>${others.map((o) => `<dt>${esc(terms[o][0])} · <span lang="en">${esc(terms[o][1])}</span></dt><dd>${bi({ zh: plain(terms[o][2]), en: plain(terms[o][3]) })}</dd>`).join('')}</dl></div>` : ''}
            ${store.struggling(card) ? `<p class="small"><a href="${d.base}glossary/#${esc(id)}">${ui('这个词连着两次没想起来，到词汇表再看一遍', 'Missed twice in a row. Read it again in the glossary')}</a></p>` : ''}
          </div>`,
      };
    }
    if (kind === 't') {
      const t = stopByKey.get(key)!;
      let h = 0;
      for (const c of key + store.today()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      // Two questions, alternating by day: what the stop is about, or which stop comes next.
      const askNext = Boolean(t.next) && h % 2 === 1;
      return {
        kind: { zh: '故事主线', en: 'Story line' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${askNext
          ? ui(`故事主线上，“${t.zh}”的下一站是什么？`, `On the story line, which stop comes after “${t.en}”?`)
          : ui(`故事主线的第 ${t.n} 站是“${t.zh}”。这一站讲什么？`, `Stop ${t.n} on the story line is “${t.en}”. What is it about?`)}</h2>
          <div class="trainer-back" hidden>
            ${askNext && t.next ? `<p class="trainer-term"><strong>${ui(`下一站：${t.next.zh}`, `Next: ${t.next.en}`)}</strong></p>` : ''}
            <p class="trainer-term"><strong>${t.n}. ${esc(t.zh)} · <span lang="en">${esc(t.en)}</span></strong></p>
            <p>${bi(t.about)}</p>
            <p class="muted small">${ui('该读', 'Read')}：${bi(t.read)}</p>
            <p class="small"><a href="${d.base}ref/first-steps/#${esc(t.id)}">${ui('在“圣经故事线第一步”一页里看', 'See it on the First Steps page')}</a></p>
          </div>`,
      };
    }
    if (kind === 'l') {
      const p = placeByKey.get(key)!;
      return {
        kind: { zh: '地名', en: 'Place' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${ui(`“${p.zh}”：在圣经故事里，那里发生过什么？`, `${p.en}: what happened there in the Bible story?`)}</h2>
          <div class="trainer-back" hidden>
            <p class="trainer-term"><strong>${esc(p.zh)} · <span lang="en">${esc(p.en)}</span></strong></p>
            <p>${bi(p.about)}</p>
            <p class="muted small">${ui('该读', 'Read')}：${bi(p.read)}</p>
            <p class="small"><a href="${d.base}ref/places/#${esc(p.id)}">${ui('在“圣经地名”一页里看', 'See it on the Places of the Bible page')}</a></p>
          </div>`,
      };
    }
    if (kind === 'p') {
      const p = personByKey.get(key)!;
      const slug = p.en.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
      return {
        kind: { zh: '人物', en: 'Person' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${ui(`“${p.zh}”是谁？你记得哪些事？`, `Who is ${p.en}? What do you remember?`)}</h2>
          <div class="trainer-back" hidden>
            <p class="trainer-term"><strong>${esc(p.zh)} · <span lang="en">${esc(p.en)}</span></strong></p>
            <figure class="trainer-example"><figcaption class="muted small">${bi({ zh: p.verse.ref, en: p.verse.refEn })}</figcaption><blockquote>${bi({ zh: p.verse.zh, en: p.verse.en })}</blockquote></figure>
            ${p.lessons.length ? `<p class="muted small">${ui('讲到这个人的课', 'Lessons about this person')}</p>
            <ul class="trainer-lessons">${p.lessons.map((l) => `<li><a href="${d.base}learn/${esc(l.id)}/">${bi(l.title)}</a></li>`).join('')}</ul>
            ${p.more ? `<p class="small"><a href="${d.base}topics/#${esc(slug)}">${ui(`还有 ${p.more} 课`, `${p.more} more`)}</a></p>` : ''}` : ''}
          </div>`,
      };
    }
    if (kind === 'b') {
      const b = bookByName.get(key.slice(2))!;
      const g = groups.get(b.group);
      let h = 0;
      for (const c of key + store.today()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
      // Two questions about a book, alternating by day: its group, or the book after it.
      const askNext = Boolean(b.next) && h % 2 === 1;
      return {
        kind: { zh: '书卷', en: 'Book' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${askNext
          ? ui(`《${b.zh}》后面是哪一卷书？`, `Which book comes after ${b.en}?`)
          : ui(`《${b.zh}》属于哪一组书卷？`, `Which group of books is ${b.en} in?`)}</h2>
          <div class="trainer-back" hidden>
            ${askNext && b.next ? `<p class="trainer-term"><strong>${bi({ zh: `《${b.next.zh}》`, en: b.next.en })}</strong></p>` : ''}
            ${g ? `<p class="trainer-term"><strong>${bi(g.title)}</strong></p>
            <ol class="trainer-books">${g.books.map((x) => `<li${x.en === b.en ? ' aria-current="true"' : ''}>${bi({ zh: x.zh, en: x.en })}</li>`).join('')}</ol>` : ''}
          </div>`,
      };
    }
    if (kind === 'v' && modeOf(key) === 'listen') {
      const v = verseOf(key.slice(2))!;
      return {
        kind: { zh: '经文 · 听', en: 'Verse · Listen' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${ui('听这节经文。它说了什么？出自哪一卷书？', 'Listen to this verse. What does it say, and which book is it from?')}</h2>
          <p class="trainer-play">
            <button type="button" class="btn" data-play>${ui('▶ 播放', '▶ Play')}</button>
            <button type="button" class="btn btn-ghost" data-play-slow>${ui('慢速', 'Slower')}</button>
          </p>
          <div class="trainer-back" hidden>
            <p class="trainer-term"><strong>${bi({ zh: v.ref, en: v.refEn })}</strong></p>
            <blockquote class="trainer-verse">${bi({ zh: v.zh, en: v.en })}</blockquote>
            <p class="small"><a href="${d.base}learn/${esc(v.lesson)}/">${store.struggling(card) ? ui('这节经文连着两次没想起来，回到这一课再读一遍', 'Missed twice in a row. Read the lesson again') : ui('讲这节经文的课', 'The lesson on this verse')}</a></p>
          </div>`,
      };
    }
    if (kind === 'v') {
      const v = verseOf(key.slice(2))!;
      const cut = Math.max(4, Math.floor(v.zh.length / 2));
      const en = v.en || '';
      const cutEn = en.indexOf(' ', Math.floor(en.length / 2));
      return {
        kind: { zh: '经文 · 接下半句', en: 'Verse · Finish it' },
        reveal: true,
        html: `<h2 class="trainer-ask" tabindex="-1">${bi({ zh: v.ref, en: v.refEn })}</h2>
          <blockquote class="trainer-verse"><span data-lang="zh" class="bi-zh">${esc(v.zh.slice(0, cut))}<span class="cloze">${esc(v.zh.slice(cut))}</span></span>${en && cutEn > 0 ? `<span data-lang="en" lang="en" class="bi-en">${esc(en.slice(0, cutEn))}<span class="cloze">${esc(en.slice(cutEn))}</span></span>` : ''}</blockquote>
          <div class="trainer-back" hidden>
            <p class="small"><a href="${d.base}learn/${esc(v.lesson)}/">${store.struggling(card) ? ui('这节经文连着两次没想起来，回到这一课再读一遍', 'Missed twice in a row. Read the lesson again') : ui('讲这节经文的课', 'The lesson on this verse')}</a></p>
          </div>`,
      };
    }
    const { id, qi, q, lesson } = question(key);
    return {
      kind: { zh: '测验题', en: 'Quiz question' },
      reveal: false,
      html: `<h2 class="visually-hidden trainer-ask" tabindex="-1">${ui('测验题', 'Quiz question')}</h2>` +
        quizHtml(q!, {
          n: pos + 1,
          lessonId: id,
          qi: item.practice ? undefined : qi,
          after: lesson ? ` <a class="review-back" href="${lesson.url}">${ui('回到这一课', 'Back to this lesson')}：${bi(lesson.title)}</a>` : '',
        }),
    };
  }

  function show() {
    const item = queue[pos];
    if (!item) return finish();
    revealed = false;
    const f = front(item);
    const flagged = Boolean(store.get().cards[item.key]?.flag);
    stage.innerHTML = `<article class="trainer-card" data-kind="${store.kindOf(item.key)}">
      <p class="trainer-meta muted small">${ui(`第 ${pos + 1} 张，共 ${queue.length} 张`, `Card ${pos + 1} of ${queue.length}`)} · ${bi(f.kind)}${item.fresh ? ` · ${ui('新卡', 'New')}` : ''}${item.practice ? ` · ${ui('再看一次，不影响排期', 'One more look; the schedule does not change')}` : ''}</p>
      ${f.html}
      <div class="trainer-actions">
        ${f.reveal ? `<button type="button" class="btn btn-primary trainer-reveal" data-reveal>${ui('先回想，再点开', 'Recall, then reveal')}</button>` : ''}
        <div class="trainer-after" hidden>
          ${f.reveal && !item.practice ? `<button type="button" class="btn btn-ghost trainer-flag" data-flag aria-pressed="${flagged}">${ui('容易混淆', 'Easy to mix up')}</button>` : ''}
          ${f.reveal && !item.practice ? gradeButtons(item.key) : `<button type="button" class="btn btn-primary" data-next>${ui('下一张', 'Next card')}</button>`}
        </div>
      </div>
    </article>`;
    stage.querySelector<HTMLElement>('.trainer-ask')?.focus({ preventScroll: true });
    stage.querySelector('[data-reveal]')?.addEventListener('click', reveal);
    stopSpeaking();
    if (store.kindOf(item.key) === 'v' && modeOf(item.key) === 'listen') {
      const v = verseOf(item.key.slice(2))!;
      const text = speechLang() === 'en' && v.en ? v.en : v.zh;
      stage.querySelector('[data-play]')?.addEventListener('click', () => speak(text));
      stage.querySelector('[data-play-slow]')?.addEventListener('click', () => speak(text, true));
    }
    stage.querySelector('[data-next]')?.addEventListener('click', next);
    stage.querySelector('[data-flag]')?.addEventListener('click', (e) => {
      const b = e.currentTarget as HTMLButtonElement;
      const on = b.getAttribute('aria-pressed') !== 'true';
      store.setFlag(item.key, on);
      b.setAttribute('aria-pressed', String(on));
      stage.querySelector('.trainer-grades')!.outerHTML = gradeButtons(item.key);
      bindGrades(item);
    });
    bindGrades(item);
    if (!f.reveal) {
      d.setupQuizzes(stage);
      stage.querySelector('[data-quiz]')?.addEventListener('quiz-answered', (e) => {
        revealed = true;
        stage.querySelector('.trainer-after')?.removeAttribute('hidden');
        if (!(e as CustomEvent<{ right: boolean }>).detail.right && !item.practice) again(item.key);
        stage.querySelector<HTMLElement>('[data-next]')?.focus({ preventScroll: true });
      });
    }
  }

  function gradeButtons(key: string) {
    const mode = modeOf(key);
    return `<div class="trainer-grades" role="group" aria-label="${esc('How did it go? / 想得怎样')}">${GRADES.map(({ g, zh, en }) => {
      const [wz, we] = whenLabel(store.preview(key, g, mode).due);
      return `<button type="button" class="btn trainer-grade" data-grade="${g}"><strong>${ui(zh, en)}</strong><small>${ui(wz, we)}</small></button>`;
    }).join('')}</div>`;
  }
  function bindGrades(item: Item) {
    stage.querySelectorAll<HTMLButtonElement>('[data-grade]').forEach((b) => b.addEventListener('click', () => grade(item, Number(b.dataset.grade) as Grade)));
  }

  function reveal() {
    if (revealed) return;
    revealed = true;
    const card = stage.querySelector('.trainer-card');
    card?.classList.add('shown');
    stage.querySelector('.trainer-back')?.removeAttribute('hidden');
    stage.querySelector('[data-reveal]')?.setAttribute('hidden', '');
    stage.querySelector('.trainer-after')?.removeAttribute('hidden');
    stage.querySelector<HTMLElement>('[data-grade="3"], [data-next]')?.focus({ preventScroll: true });
  }

  /** A card the reader missed comes once more at the end of the round, as practice. */
  function again(key: string) {
    if (missedAgain.has(key)) return;
    missedAgain.add(key);
    queue.push({ key, practice: true });
  }

  function grade(item: Item, g: Grade) {
    const saved = store.rate(item.key, g, modeOf(item.key));
    if (item.fresh) store.noteNew();
    if (g === 1) again(item.key);
    const [wz, we] = whenLabel(saved.due);
    d.toast(`已记录，${wz}再出现`, `Saved. Back ${we.toLowerCase()}.`);
    next();
  }

  function next() {
    pos += 1;
    show();
  }

  function finish() {
    stopSpeaking();
    const left = store.planRound(store.get(), undefined, canShow, packKeys).keys.length;
    stage.innerHTML = `<article class="trainer-card trainer-end">
      <h2 class="trainer-ask" tabindex="-1">${ui('今天到这里', 'That is all for now')}</h2>
      <p>${ui(`这一轮复习了 ${total} 张卡。`, `You went through ${total} card${total === 1 ? '' : 's'} in this round.`)}</p>
      ${left ? `<p><button type="button" class="btn btn-primary" data-again>${ui(`还有 ${left} 张可以练，再来一轮`, `${left} more to practise. Another round`)}</button></p>` : ''}
    </article>`;
    stage.querySelector<HTMLElement>('.trainer-ask')?.focus({ preventScroll: true });
    stage.querySelector('[data-again]')?.addEventListener('click', () => void startRound());
  }

  // The listen switch shows only where the device can read aloud in the reading language.
  const tools = box.querySelector<HTMLElement>('[data-trainer-tools]');
  const listenBtn = box.querySelector<HTMLButtonElement>('[data-listen]');
  const paintTools = () => {
    tools?.toggleAttribute('hidden', !canListen());
    listenBtn?.setAttribute('aria-pressed', String(listening()));
  };
  listenBtn?.addEventListener('click', () => {
    store.update((s) => (s.settings.listen = !s.settings.listen));
    paintTools();
    if (queue[pos] && !revealed) show();
  });
  if ('speechSynthesis' in window) speechSynthesis.addEventListener?.('voiceschanged', paintTools);
  paintTools();
  window.addEventListener('pagehide', stopSpeaking);

  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.matches('input, textarea, select, button, a') || t.isContentEditable)) {
      if (!(t.matches('button, a') && /^[1-4]$/.test(e.key))) return;
    }
    if (!stage.querySelector('.trainer-card')) return;
    if ((e.key === ' ' || e.key === 'Enter') && !revealed && stage.querySelector('[data-reveal]')) {
      e.preventDefault();
      reveal();
    } else if (/^[1-4]$/.test(e.key) && revealed) {
      const b = stage.querySelector<HTMLButtonElement>(`[data-grade="${e.key}"]`);
      if (b) {
        e.preventDefault();
        b.click();
      }
    }
  });

  await startRound();
}

// One place for quiz questions: the shapes a lesson may write, the markup every
// page shows, and the grading. The lesson page, the unit review and the daily
// review all call quizHtml(), so a new question type works in all three.
// No DOM and no Astro here: the build and the browser both import this file.

export type Text = { zh: string; en?: string };

/** A question as a lesson's front matter writes it. `type` defaults to a multiple-choice question. */
export interface RawQuestion {
  type?: 'choice' | 'order' | 'match' | 'cloze';
  q?: Text;
  options?: Text[];
  answer?: number;
  /** order: three to five items, written in the right order. */
  items?: Text[];
  /** match: three or four pairs. */
  pairs?: { left: Text; right: Text }[];
  /** cloze: English reference of one of the lesson's scripture blocks, and the words taken out of it. */
  verse?: string;
  blank?: Text;
  explain?: Text;
  /** In a lesson with `steps: true`: the `## ` section this question follows. */
  section?: number;
}

export interface ScriptureBlock { ref: string; refEn: string; text?: Text }

/** A question ready to show. A cloze question has become a choice question about a verse with a gap. */
export interface Question {
  type: 'choice' | 'order' | 'match' | 'cloze';
  q: Text;
  options: Text[];
  answer: number;
  items: Text[];
  pairs: { left: Text; right: Text }[];
  explain?: Text;
}

export const GAP = '＿＿＿';
const PROMPT: Record<string, Text> = {
  order: { zh: '按经文里的先后，依次点下面各项。', en: 'Tap the items in the order the passage gives them.' },
  match: { zh: '给每一项选出对应的一项。', en: 'Choose the match for each item.' },
  cloze: { zh: '空着的地方是哪几个字？', en: 'Which words are missing?' },
};

export function prepare(raw: RawQuestion, scripture: ScriptureBlock[] = []): Question {
  const type = raw.type || 'choice';
  const base = { options: [] as Text[], answer: 0, items: [] as Text[], pairs: [] as { left: Text; right: Text }[], explain: raw.explain };
  if (type === 'order') return { ...base, type, q: raw.q || PROMPT.order, items: raw.items || [] };
  if (type === 'match') return { ...base, type, q: raw.q || PROMPT.match, pairs: raw.pairs || [] };
  if (type === 'cloze') {
    const block = scripture.find((s) => s.refEn === raw.verse);
    const blank = raw.blank || { zh: '' };
    const zh = (block?.text?.zh || '').replace(blank.zh, GAP);
    const en = block?.text?.en && blank.en ? block.text.en.replace(blank.en, GAP) : undefined;
    const ask = raw.q || PROMPT.cloze;
    return {
      ...base,
      type,
      q: { zh: `${ask.zh}${block ? `（${block.ref}）` : ''}${zh}`, en: en ? `${ask.en || ''}${block ? ` (${block.refEn})` : ''} ${en}`.trim() : undefined },
      options: [blank, ...(raw.options || [])],
      answer: 0,
    };
  }
  return { ...base, type: 'choice', q: raw.q || { zh: '' }, options: raw.options || [], answer: raw.answer ?? 0 };
}

/** Problems in a question's shape, for the build to report. */
export function problems(raw: RawQuestion, scripture: ScriptureBlock[] = []): string[] {
  const type = raw.type || 'choice';
  const out: string[] = [];
  if (type === 'choice') {
    if (!raw.q) out.push('needs q');
    if (!raw.options || raw.options.length < 2) out.push('needs at least two options');
    else if (raw.answer === undefined || raw.answer < 0 || raw.answer >= raw.options.length) out.push(`answer ${raw.answer} is out of range (options start at 0)`);
  } else if (type === 'order') {
    if (!raw.items || raw.items.length < 3 || raw.items.length > 5) out.push('an order question needs 3 to 5 items');
  } else if (type === 'match') {
    if (!raw.pairs || raw.pairs.length < 3 || raw.pairs.length > 4) out.push('a match question needs 3 or 4 pairs');
  } else if (type === 'cloze') {
    const block = scripture.find((s) => s.refEn === raw.verse);
    if (!block?.text) out.push(`cloze verse "${raw.verse}" is not a scripture block with text in this lesson`);
    else if (!raw.blank?.zh || !block.text.zh.includes(raw.blank.zh)) out.push('the cloze blank is not in the Chinese verse');
    else if (raw.blank.en && !(block.text.en || '').includes(raw.blank.en)) out.push('the cloze blank is not in the English verse');
    if ((raw.options || []).length !== 2) out.push('a cloze question needs two wrong options');
  }
  return out;
}

// ---------- grading ----------

/** order: `picked` holds item indexes in the order the reader tapped them; items are written in the right order. */
export const gradeOrder = (picked: number[], count: number) => picked.length === count && picked.every((v, i) => v === i);

/** match: `chosen[i]` is the index of the right-hand item picked for left item i. */
export const gradeMatch = (chosen: number[], count: number) => chosen.length === count && chosen.every((v, i) => v === i);

export const gradeChoice = (picked: number, answer: number) => picked === answer;

/** A new order for 0..n-1. With n > 1 it is never the original order, so an order question cannot start out solved. */
export function shuffled(n: number, random: () => number = Math.random): number[] {
  const order = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (n > 1 && order.every((v, i) => v === i)) order.push(order.shift()!);
  return order;
}

/**
 * A short code that changes whenever a lesson's questions change. Old review records are dropped when it differs.
 * `section` is left out: moving a question to another place in the lesson does not change the question.
 */
export function quizVersion(questions: RawQuestion[]): string {
  const s = JSON.stringify(questions.map(({ section, ...q }) => q));
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

// ---------- markup ----------

const esc = (s = '') => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
const ui = (zh: string, en: string) => `<span data-ui="zh">${esc(zh)}</span><span data-ui="en" lang="en">${esc(en)}</span>`;
export const bi = (t: Text) =>
  t.en
    ? `<span data-lang="zh" class="bi-zh">${esc(t.zh)}</span><span data-lang="en" lang="en" class="bi-en">${esc(t.en)}</span>`
    : `<span data-lang="both" class="bi-zh">${esc(t.zh)}</span>`;

export interface QuizHtmlOptions {
  /** Number shown in the round badge. */
  n: number;
  lessonId: string;
  /** Index of the question in its lesson. Leave out when the answer should not be recorded. */
  qi?: number;
  /** Trusted HTML placed after the explanation (a verse quotation, a link back to the lesson). */
  after?: string;
  /** The lesson the question comes from, shown as a link above it (daily review, course review). */
  from?: { title: Text; url: string };
}

export function quizHtml(q: Question, o: QuizHtmlOptions): string {
  const attrs = `data-quiz data-type="${q.type}" data-lesson="${esc(o.lessonId)}"${o.qi === undefined ? '' : ` data-qi="${o.qi}"`}`;
  let body: string;
  let wrong = q.options[q.answer] ? `${ui('不对。答案是：', 'Not quite. The answer is: ')}${bi(q.options[q.answer])}` : '';
  if (q.type === 'order') {
    body =
      `<ol class="quiz-order" data-count="${q.items.length}">` +
      q.items.map((t, i) => `<li><button type="button" data-item="${i}"><span class="quiz-pick" aria-hidden="true"></span><span>${bi(t)}</span></button></li>`).join('') +
      `</ol><p class="quiz-tools"><button type="button" class="btn btn-ghost" data-quiz-undo hidden>${ui('撤销上一步', 'Undo the last tap')}</button><button type="button" class="btn" data-quiz-check hidden>${ui('核对', 'Check')}</button></p>`;
    wrong = ui('顺序不对。上面已经换成正确的顺序，也写着你排的位置。', 'Not this order. The list above now shows the right order, with the place you gave each item.');
  } else if (q.type === 'match') {
    body =
      `<div class="quiz-match" data-count="${q.pairs.length}">` +
      q.pairs
        .map(
          (p, i) =>
            `<label class="quiz-pair"><span class="quiz-left">${bi(p.left)}</span><select data-left="${i}"><option value="">${'…'}</option>` +
            q.pairs.map((r, ri) => `<option value="${ri}">${esc(r.right.zh)}${r.right.en ? ` / ${esc(r.right.en)}` : ''}</option>`).join('') +
            `</select></label>`,
        )
        .join('') +
      `</div><p class="quiz-tools"><button type="button" class="btn" data-quiz-check disabled>${ui('核对', 'Check')}</button></p>`;
    wrong = ui('有配错的。正确的配对写在上面。', 'Some are not matched. The right matches are shown above.');
  } else {
    body = `<div class="quiz-options">${q.options.map((t, i) => `<button type="button" data-option="${i}">${bi(t)}</button>`).join('')}</div>`;
  }
  return (
    `<div class="quiz" ${attrs}${q.type === 'order' || q.type === 'match' ? '' : ` data-answer="${q.answer}"`}>` +
    (o.from ? `<p class="quiz-from"><a href="${esc(o.from.url)}">${bi(o.from.title)}</a></p>` : '') +
    `<p class="quiz-q"><span class="quiz-n">${o.n}</span><span>${bi(q.q)}</span></p>` +
    body +
    `<p class="quiz-result" data-quiz-result hidden><strong class="right-msg">${ui('答对了。', 'Correct.')}</strong><strong class="wrong-msg">${wrong}</strong>` +
    `${q.explain ? ` ${bi(q.explain)}` : ''}${o.after || ''}</p></div>`
  );
}

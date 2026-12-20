// The first time a lesson uses a glossary word, the word becomes a link to the
// glossary with the plain-language definition as its tooltip. One link per word
// per lesson, so the page does not fill up with underlines.
import { loadGlossary } from './glossary.mjs';
import { BOOK_ROWS } from './bible-books.mjs';

const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const SKIP = new Set(['a', 'pre', 'code', 'script', 'style', 'h1', 'h2', 'h3', 'h4', 'blockquote']);
const CJK = /[一-鿿]/;
// Words whose everyday sense (or a second biblical sense, such as Judas for 犹大) would make the tooltip wrong.
const NO_ZH = new Set(['犹大', '归回', '智慧', '创造', '祝福']);
const NO_EN = new Set(['fall', 'return', 'cross', 'lord', 'exodus', 'judah', 'wisdom', 'psalm', 'creation', 'blessing', 'promise', 'church', 'elder', 'vision', 'clean', 'giving', 'chosen', 'inspiration', 'last day', 'glory', 'faithfulness', 'offspring', 'fulfillment', 'throne', 'rock', 'conscience', 'crown', 'counselor', 'helper']);
/**
 * A word is not linked inside a longer name: a Bible book (使徒 in 使徒行传, 福音 in 马太福音, 士师 in 士师记)
 * or a church name (公会 in 圣公会 and 大公会议, 长老 in 长老会), or a personal name (巴力 in 耶路巴力, 拉比 in 拉比多).
 */
const LONGER = [...BOOK_ROWS.map((r) => r[1]), '圣公会', '卫理公会', '公会议', '长老会', '长老制', '长老宗', '耶路巴力', '拉比多'];
function insideLonger(text, i, word) {
  for (const w of LONGER) {
    if (w.length <= word.length) continue;
    for (let k = w.indexOf(word); k >= 0; k = w.indexOf(word, k + 1)) if (k <= i && text.startsWith(w, i - k)) return true;
  }
  return false;
}
/**
 * Other senses the glossary entry does not cover: 永生 before 神 or 的耶和华 means "living" (永生神,
 * 指着永生的耶和华); 人子啊 is how God addresses Ezekiel, not the title Jesus used; 节的末日 is the last
 * day of a feast (住棚节的末日); 禁食节期 is a season of the church year, not one of Israel's festivals.
 */
const livingSense = (text, i, word) =>
  (word === '永生' && /^(神|的(神|耶和华|主|上帝))/.test(text.slice(i + 2))) ||
  (word === '人子' && text[i + 2] === '啊') ||
  (word === '末日' && /节期?的?$/.test(text.slice(Math.max(0, i - 3), i))) ||
  (word === '节期' && text.slice(Math.max(0, i - 2), i) === '禁食');
/**
 * 新约 is also "the new covenant" (Jeremiah 31:31, Luke 22:20), and the glossary entry defines the New Testament.
 * Leave it unlinked where the covenant is meant: after 立 or 这 ("另立新约", "所立的新约", "这新约"), before
 * 的执事 / 的中保 / 之杯 / 的杯 / 的应许, as a bare label in brackets ("31 章（新约）"), and after 的 unless a word about books follows ("列出的新约书卷", "新约里").
 * A passage that says 立新约, 立的新约, 新约…立的, 前约 or 新约的中保 / 新约的执事 anywhere means the covenant throughout.
 * A missing link costs little; a wrong definition misleads.
 */
function covenantSense(text, i, word) {
  if (word !== '新约') return false;
  if (/立(的)?新约|新约[^。]{0,12}立的|前约|新约的(中保|执事)/.test(text)) return true;
  const prev = text[i - 1] || '';
  const next = text.slice(i + 2, i + 5);
  if (prev === '立' || prev === '这') return true;
  if (/^(的执事|的中保|之杯|的杯|的应许)/.test(next)) return true;
  if (prev === '（' && next[0] === '）') return true;
  return prev === '的' && !/^[书里圣作正残卷时]/.test(next);
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

let matchers;
function build() {
  if (matchers) return matchers;
  const zh = [];
  const en = [];
  for (const t of loadGlossary().terms) {
    for (const f of t.zhForms) if (!NO_ZH.has(f)) zh.push([f, t]);
    for (const f of t.enForms) if (!NO_EN.has(f.toLowerCase())) en.push([f, t]);
  }
  zh.sort((a, b) => b[0].length - a[0].length);
  en.sort((a, b) => b[0].length - a[0].length);
  matchers = {
    zh: { re: new RegExp(zh.map(([f]) => esc(f)).join('|'), 'g'), map: new Map(zh) },
    en: { re: new RegExp('\\b(' + en.map(([f]) => esc(f)).join('|') + ')\\b', 'gi'), map: new Map(en.map(([f, t]) => [f.toLowerCase(), t])) },
  };
  return matchers;
}

function split(value, seen) {
  const lang = CJK.test(value) ? 'zh' : 'en';
  const { re, map } = build()[lang];
  const out = [];
  let last = 0;
  re.lastIndex = 0;
  for (const m of value.matchAll(re)) {
    const term = map.get(lang === 'zh' ? m[0] : m[0].toLowerCase());
    if (!term) continue;
    const key = term.id + lang;
    if (seen.has(key)) continue;
    if (lang === 'zh' && (insideLonger(value, m.index, m[0]) || livingSense(value, m.index, m[0]))) continue;
    if (lang === 'zh' && covenantSense(value, m.index, m[0])) continue;
    seen.add(key);
    if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
    out.push({
      type: 'element',
      tagName: 'a',
      properties: { href: `${base}glossary/#${term.id}`, className: ['term'], title: lang === 'zh' ? term.defZh : term.defEn },
      children: [{ type: 'text', value: m[0] }],
    });
    last = m.index + m[0].length;
  }
  if (!out.length) return null;
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function walk(node, seen) {
  if (!node.children) return;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text') {
      const parts = split(child.value, seen);
      if (parts) next.push(...parts);
      else next.push(child);
    } else {
      if (child.type === 'element' && !SKIP.has(child.tagName)) walk(child, seen);
      next.push(child);
    }
  }
  node.children = next;
}

/**
 * Glossary terms a lesson's text uses, in the order they first appear, at most `max`.
 * Only the Chinese lines are read (each term has one Chinese and one English name), with the same
 * exclusions as the links, so "this lesson's words" and the underlined words always agree.
 */
export function termsIn(markdown, max = 5) {
  const { re, map } = build().zh;
  const ids = [];
  for (const line of markdown.split(/\r?\n/)) {
    if (!CJK.test(line) || /^#/.test(line)) continue;
    re.lastIndex = 0;
    for (const m of line.matchAll(re)) {
      if (insideLonger(line, m.index, m[0]) || livingSense(line, m.index, m[0])) continue;
      if (covenantSense(line, m.index, m[0])) continue;
      const t = map.get(m[0]);
      if (t && !ids.includes(t.id)) ids.push(t.id);
      if (ids.length >= max) return ids;
    }
  }
  return ids;
}

export default function rehypeGlossary() {
  return (tree) => walk(tree, new Set());
}

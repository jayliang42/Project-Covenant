// The first time a lesson uses a glossary word, the word becomes a link to the
// glossary with the plain-language definition as its tooltip. One link per word
// per lesson, so the page does not fill up with underlines.
import { loadGlossary } from './glossary.mjs';

const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const SKIP = new Set(['a', 'pre', 'code', 'script', 'style', 'h1', 'h2', 'h3', 'h4', 'blockquote']);
const CJK = /[一-鿿]/;
// Words whose everyday sense (or a second biblical sense, such as Judas for 犹大) would make the tooltip wrong.
const NO_ZH = new Set(['犹大', '归回', '智慧', '创造', '祝福']);
const NO_EN = new Set(['fall', 'return', 'cross', 'lord', 'exodus', 'judah', 'wisdom', 'psalm', 'creation', 'blessing', 'promise', 'church']);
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
    if (lang === 'zh' && m[0] === '出埃及' && value[m.index + 3] === '记') continue;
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

export default function rehypeGlossary() {
  return (tree) => walk(tree, new Set());
}

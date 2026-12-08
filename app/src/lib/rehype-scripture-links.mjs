// Links Scripture references in lesson text to the chapter pages:
//   Chinese, inside brackets:  （尼 4:14） （罗 1:17；加 3:11）
//   English, anywhere:         (Nehemiah 4:14)  Romans 8:1
// A reference needs chapter:verse, so ordinary words are never linked by mistake.
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BOOK_ROWS, slugOf } from './bible-books.mjs';

// The chapter pages exist only when build_bible.py has written the text files.
const TEXT_DIR = fileURLToPath(new URL('../data/bible/', import.meta.url));
const hasText = existsSync(TEXT_DIR) && readdirSync(TEXT_DIR).filter((f) => f.endsWith('.json')).length >= 66;

const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const byAbbr = new Map(BOOK_ROWS.map(([en, , abbr]) => [abbr, slugOf(en)]));
const byEn = new Map(BOOK_ROWS.map(([en]) => [en, slugOf(en)]));
byEn.set('Psalm', 'psalms');
const abbrs = [...byAbbr.keys()].sort((a, b) => b.length - a.length).join('|');
const names = [...byEn.keys()].sort((a, b) => b.length - a.length).map((n) => n.replace(/ /g, ' ')).join('|');
const ZH = new RegExp(`(${abbrs}) ?(\\d+):(\\d+)(?:[-–]\\d+)?`, 'g');
const EN = new RegExp(`\\b(${names}) (\\d+):(\\d+)(?:[-–]\\d+)?`, 'g');
const BRACKET = /（[^（）]*）/g;
const SKIP = new Set(['a', 'pre', 'code', 'script', 'style', 'h1', 'h2', 'h3', 'h4']);

const link = (slug, ch, v, text) => ({
  type: 'element',
  tagName: 'a',
  properties: { href: `${base}bible/${slug}/${ch}/#v${v}`, className: ['ref-link'] },
  children: [{ type: 'text', value: text }],
});

function matches(value) {
  const found = [];
  for (const b of value.matchAll(BRACKET)) {
    for (const m of b[0].matchAll(ZH)) found.push({ at: b.index + m.index, text: m[0], slug: byAbbr.get(m[1]), ch: m[2], v: m[3] });
  }
  for (const m of value.matchAll(EN)) found.push({ at: m.index, text: m[0], slug: byEn.get(m[1]), ch: m[2], v: m[3] });
  return found.sort((a, b) => a.at - b.at);
}

function split(value) {
  const found = matches(value);
  if (!found.length) return null;
  const out = [];
  let last = 0;
  for (const f of found) {
    if (f.at < last) continue;
    if (f.at > last) out.push({ type: 'text', value: value.slice(last, f.at) });
    out.push(link(f.slug, f.ch, f.v, f.text));
    last = f.at + f.text.length;
  }
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function walk(node) {
  if (!node.children) return;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text') next.push(...(split(child.value) || [child]));
    else {
      if (child.type === 'element' && !SKIP.has(child.tagName)) walk(child);
      next.push(child);
    }
  }
  node.children = next;
}

export default function rehypeScriptureLinks() {
  return (tree, file) => {
    if (!hasText) return;
    if (!/content\/lessons\//.test(String(file?.path || '').replace(/\\/g, '/'))) return;
    walk(tree);
  };
}

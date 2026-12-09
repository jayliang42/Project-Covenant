// Library documents read inside the app (src/data/reference.mjs) were written
// for the library site, so their links are relative repository paths such as
// ../Glossary/README.md#covenant or ./Bible_People_Bilingual.md. This step
// rewrites them for the app:
//   - another in-app document      → <base>ref/<slug>/#hash
//   - the glossary                 → <base>glossary/#hash
//   - shared art, illustrations, maps → <base>repo-assets/...
//   - any other library page       → the library site, opened in a new tab
// It also drops the document's own title (the app page prints it) and the
// library's "Status" and "Language status" notes (the app page shows its own).
// The library writes its two languages in a few ways the lesson pipeline does
// not read, so this step also marks them for the 中文/EN/中英 switch:
//   - "English | 中文" or "English / 中文" inside a link, bold or italic
//   - an English line and a Chinese line joined by a plain line break
//   - a table with one English column and one Chinese column
// Only Markdown files outside app/ are touched; lessons are left alone.

import { dirname, join, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REFERENCE_BY_PATH } from '../data/reference.mjs';
import { detectLang } from './rehype-bilingual.mjs';

const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const LIBRARY_BASE_URL = 'https://jayliang42.github.io/Project-Covenant/';
const libraryBase = base.endsWith('/learn/') ? base.slice(0, -'learn/'.length) : LIBRARY_BASE_URL;
const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const SHARED = /^assets\/(art|illustrations|maps)\//;

function rewrite(target, fromDir) {
  if (!target || /^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/')) return null;
  const [pathPart, hash] = target.split('#');
  const repoPath = posix.normalize(posix.join(fromDir, decodeURI(pathPart)));
  if (repoPath.startsWith('..')) return null;
  const h = hash ? `#${hash}` : '';
  const slug = REFERENCE_BY_PATH.get(repoPath);
  if (slug) return { href: `${base}ref/${slug}/${h}` };
  if (repoPath === 'Glossary/README.md') return { href: `${base}glossary/${h}` };
  if (SHARED.test(repoPath)) return { href: `${base}repo-${repoPath}${h}` };
  const html = repoPath.replace(/(^|\/)README\.md$/, '$1index.html').replace(/\.md$/, '.html');
  return { href: libraryBase + encodeURI(html) + h, external: true };
}

const textOf = (n) => (n.type === 'text' ? n.value : (n.children || []).map(textOf).join(''));
const NOTE = /^\s*(Status|Language status)\b/;

function dropHeader(tree) {
  tree.children = (tree.children || []).filter((c) => {
    if (c.type !== 'element') return true;
    if (c.tagName === 'h1') return false;
    if (c.tagName === 'blockquote' && NOTE.test(textOf(c))) return false;
    return true;
  });
}


const seg = (lang, value) => ({
  type: 'element',
  tagName: 'span',
  properties: lang === 'en' ? { dataLang: 'en', lang: 'en', className: ['lang-seg'] } : { dataLang: lang, className: ['lang-seg'] },
  children: [{ type: 'text', value }],
});
const INLINE = new Set(['a', 'strong', 'em', 'b', 'i']);
const BLOCK = new Set(['p', 'li', 'td', 'th', 'h2', 'h3', 'h4', 'h5', 'h6']);

// "Section | 章节" inside a link or emphasis → two language spans.
function splitInline(el) {
  if (!el.children.every((c) => c.type === 'text')) return false;
  const m = /^(.+?)\s+[|/]\s+(.+)$/s.exec(textOf(el));
  if (!m) return false;
  const a = detectLang(m[1]);
  const b = detectLang(m[2]);
  if (!a || !b || a === b) return false;
  el.children = [seg(a, m[1]), seg(b, m[2])];
  return true;
}

// English line + Chinese line with only a newline between them → put a <br>
// there, the form rehypeBilingual already splits.
function breakLines(el) {
  if (el.children.some((c) => c.type === 'element' && (c.tagName === 'br' || c.tagName === 'p' || c.tagName === 'ul' || c.tagName === 'ol'))) return;
  const out = [];
  for (const c of el.children) {
    if (c.type !== 'text' || !c.value.includes('\n')) { out.push(c); continue; }
    const lines = c.value.split('\n');
    lines.forEach((line, i) => {
      if (i) out.push({ type: 'element', tagName: 'br', properties: {}, children: [] });
      if (line) out.push({ type: 'text', value: line });
    });
  }
  if (out.length === el.children.length) return;
  // keep the breaks only when the lines are in different languages
  const parts = [[]];
  for (const n of out) (n.type === 'element' && n.tagName === 'br' ? parts.push([]) : parts[parts.length - 1].push(n));
  const langs = new Set(parts.map((p) => detectLang(p.map(textOf).join(''))).filter(Boolean));
  if (langs.size > 1) el.children = out;
}

function tagTableColumns(table) {
  const rows = [];
  const collect = (n) => (n.children || []).forEach((c) => (c.type === 'element' && c.tagName === 'tr' ? rows.push(c) : c.type === 'element' && collect(c)));
  collect(table);
  const cells = rows.map((r) => r.children.filter((c) => c.type === 'element' && (c.tagName === 'td' || c.tagName === 'th')));
  const width = cells[0]?.length;
  if (!width || cells.some((r) => r.length !== width)) return;
  const cols = [];
  for (let j = 0; j < width; j++) {
    const langs = new Set(cells.map((r) => detectLang(textOf(r[j]))).filter(Boolean));
    cols.push(langs.size === 1 ? [...langs][0] : null);
  }
  if (!cols.includes('zh') || !cols.includes('en') || cols.includes(null)) return;
  cells.forEach((r) => r.forEach((c, j) => (c.properties = { ...c.properties, dataLang: cols[j], ...(cols[j] === 'en' ? { lang: 'en' } : {}) })));
}

function prepBilingual(node, parentBlock) {
  for (const child of node.children || []) {
    if (child.type !== 'element') continue;
    if (child.tagName === 'table') tagTableColumns(child);
    if (child.tagName === 'p' || child.tagName === 'li') breakLines(child);
    const block = BLOCK.has(child.tagName) ? child : parentBlock;
    if (INLINE.has(child.tagName) && splitInline(child) && block && !block.properties?.dataLang) {
      // the block is only this pair (plus punctuation or another pair): show it in every mode
      const rest = (block.children || []).filter((c) => !(c.type === 'element' && c.children?.some((x) => x.properties?.className?.includes?.('lang-seg'))));
      const leftover = rest.map(textOf).join('');
      if (!detectLang(leftover)) block.properties = { ...block.properties, dataLang: 'both' };
    }
    prepBilingual(child, block);
  }
}

function walk(node, fromDir) {
  for (const child of node.children || []) {
    if (child.type !== 'element') continue;
    const p = child.properties || {};
    if (child.tagName === 'a' && typeof p.href === 'string') {
      const r = rewrite(p.href, fromDir);
      if (r) {
        p.href = r.href;
        if (r.external) {
          p.target = '_blank';
          p.rel = ['noopener'];
        }
      }
    } else if (child.tagName === 'img' && typeof p.src === 'string') {
      const r = rewrite(p.src, fromDir);
      if (r) p.src = r.href;
    }
    walk(child, fromDir);
  }
}

export default function rehypeLibraryLinks() {
  return (tree, file) => {
    const path = file?.path || file?.history?.[0];
    if (!path) return;
    const rel = relative(repoRoot, path).split('\\').join('/');
    if (rel.startsWith('app/') || rel.startsWith('..')) return;
    dropHeader(tree);
    walk(tree, posix.dirname(rel));
    prepBilingual(tree, null);
  };
}

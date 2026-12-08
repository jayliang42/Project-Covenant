// Turns “课名” in lesson text into a link when the quoted words are exactly the
// Chinese title of another lesson. Lessons already refer to each other this way
// ("“某某”一课讲了……"), so the links need no extra markup from writers.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../content/lessons/', import.meta.url));
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');

let titles;
function loadTitles() {
  if (titles) return titles;
  titles = new Map();
  for (const track of readdirSync(ROOT, { withFileTypes: true })) {
    if (!track.isDirectory()) continue;
    for (const file of readdirSync(join(ROOT, track.name))) {
      if (!file.endsWith('.md')) continue;
      const head = readFileSync(join(ROOT, track.name, file), 'utf8').slice(0, 600);
      const m = /^title:\s*\n\s+zh:\s*(.+)$/m.exec(head);
      if (!m) continue;
      let zh = m[1].trim();
      try {
        if (zh.startsWith('"')) zh = JSON.parse(zh);
        else if (zh.startsWith("'")) zh = zh.slice(1, -1).replace(/''/g, "'");
      } catch {
        continue;
      }
      titles.set(zh, `${base}learn/${track.name}/${file.replace(/\.md$/, '')}/`);
    }
  }
  return titles;
}

const QUOTED = /“([^“”]{2,80}(?:“[^“”]*”[^“”]*)*)”/g;
const SKIP = new Set(['a', 'pre', 'code', 'script', 'style', 'h1', 'h2', 'h3', 'h4']);

function linkText(value, map, self) {
  const out = [];
  let last = 0;
  for (const m of value.matchAll(QUOTED)) {
    const href = map.get(m[1]);
    if (!href || href === self) continue;
    if (m.index > last) out.push({ type: 'text', value: value.slice(last, m.index) });
    out.push({ type: 'text', value: '“' });
    out.push({ type: 'element', tagName: 'a', properties: { href, className: ['lesson-link'] }, children: [{ type: 'text', value: m[1] }] });
    out.push({ type: 'text', value: '”' });
    last = m.index + m[0].length;
  }
  if (!out.length) return null;
  if (last < value.length) out.push({ type: 'text', value: value.slice(last) });
  return out;
}

function walk(node, map, self) {
  if (!node.children) return;
  const next = [];
  for (const child of node.children) {
    if (child.type === 'text') {
      const linked = linkText(child.value, map, self);
      if (linked) next.push(...linked);
      else next.push(child);
    } else {
      if (child.type === 'element' && !SKIP.has(child.tagName)) walk(child, map, self);
      next.push(child);
    }
  }
  node.children = next;
}

export default function rehypeLessonLinks() {
  return (tree, file) => {
    const path = String(file?.path || '').replace(/\\/g, '/');
    const m = /content\/lessons\/([^/]+)\/([^/]+)\.md$/.exec(path);
    if (!m) return;
    walk(tree, loadTitles(), `${base}learn/${m[1]}/${m[2]}/`);
  };
}

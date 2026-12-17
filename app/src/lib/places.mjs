// Reads Maps/Bible_Places_Bilingual.md so the review can ask about each place.
// Only the page's own words are used: the heading, the "Read" line and the first paragraph pair.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const FILE = ['../Maps/Bible_Places_Bilingual.md', 'Maps/Bible_Places_Bilingual.md'].map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p));
const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').trim();

let cache;
/** @returns {{ id: string, en: string, zh: string, read: { en: string, zh: string }, about: { en: string, zh: string } }[]} */
export function loadPlaces() {
  if (cache) return cache;
  cache = [];
  if (!FILE) return cache;
  const lines = readFileSync(FILE, 'utf8').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const anchor = /^<a id="([a-z0-9-]+)"><\/a>$/.exec(lines[i]);
    const head = anchor && /^### (.+?) \| (.+)$/.exec(lines[i + 1] || '');
    if (!anchor || !head) continue;
    let read;
    let about;
    for (let j = i + 2; j < lines.length && !/^<a id=|^#{2,3} /.test(lines[j]); j++) {
      const r = /^\*\*Read \| 阅读：\*\*\s*(.+?)\s+\/\s+(.+)$/.exec(lines[j]);
      if (r) read = { en: plain(r[1]), zh: plain(r[2]) };
      else if (!about && lines[j].endsWith('<br>') && lines[j + 1]?.trim()) about = { en: plain(lines[j].slice(0, -4)), zh: plain(lines[j + 1]) };
    }
    if (read && about) cache.push({ id: anchor[1], en: head[1].trim(), zh: head[2].trim(), read, about });
  }
  return cache;
}

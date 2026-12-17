// Reads the ten story stops from Bible_Timeline/First_Steps_Bilingual.md, in the page's order,
// so the review can ask what a stop is about and which stop comes next. Only the page's own words are used.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const FILE = ['../Bible_Timeline/First_Steps_Bilingual.md', 'Bible_Timeline/First_Steps_Bilingual.md'].map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p));
const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\*\*/g, '').trim();

let cache;
/** @returns {{ id: string, en: string, zh: string, read: { en: string, zh: string }, about: { en: string, zh: string } }[]} */
export function loadStoryStops() {
  if (cache) return cache;
  cache = [];
  if (!FILE) return cache;
  const lines = readFileSync(FILE, 'utf8').split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const anchor = /^<a id="(stop-[a-z0-9-]+)"><\/a>$/.exec(lines[i]);
    const head = anchor && /^### (.+?) \| (.+)$/.exec(lines[i + 1] || '');
    if (!anchor || !head) continue;
    let read;
    let about;
    for (let j = i + 2; j < lines.length && !/^<a id=|^#{2,3} /.test(lines[j]); j++) {
      const r = /^\*\*Read \| 阅读：\*\*\s*(.+?)。?$/.exec(lines[j]);
      if (r) {
        // Usually "English / 中文"; one stop reads "Background / 背景：1 Maccabees 2:42–70 / 马加比一书2:42–70".
        const parts = r[1].split(' / ').map(plain);
        if (parts.length === 3 && parts[1].includes('：')) {
          const [label, ref] = parts[1].split('：');
          read = { en: `${parts[0]}: ${ref}`, zh: `${label}：${parts[2]}` };
        } else read = { en: parts[0], zh: parts.slice(1).join(' / ') };
      }
      else if (!about && lines[j].endsWith('<br>') && lines[j + 1]?.trim()) about = { en: plain(lines[j].slice(0, -4)), zh: plain(lines[j + 1]) };
    }
    if (read && about) cache.push({ id: anchor[1], en: head[1].trim(), zh: head[2].trim(), read, about });
  }
  return cache;
}

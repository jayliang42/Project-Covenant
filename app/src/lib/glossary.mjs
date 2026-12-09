// Reads the library glossary (Glossary/README.md at the repository root) so the
// app can show it as a page and explain a term the first time a lesson uses it.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// The build runs from app/; the glossary lives one level up, at the repository root.
const FILE = ['../Glossary/README.md', 'Glossary/README.md'].map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p));

let cache;
/** @returns {{groups: {en:string, zh:string, terms: any[]}[], terms: {id:string,en:string,zh:string,defEn:string,defZh:string,zhForms:string[],enForms:string[]}[]}} */
export function loadGlossary() {
  if (cache) return cache;
  const lines = readFileSync(FILE, 'utf8').split(/\r?\n/);
  const groups = [];
  const terms = [];
  let group = null;
  let id = null;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const anchor = /^<a id="([a-z0-9-]+)"><\/a>$/.exec(line);
    if (anchor) { id = anchor[1]; continue; }
    const h2 = /^## (.+?) \| (.+)$/.exec(line);
    if (h2) {
      group = /^terms-/.test(id || '') ? { en: h2[1], zh: h2[2], terms: [] } : null;
      if (group) groups.push(group);
      continue;
    }
    const h3 = /^### (.+?) \| (.+)$/.exec(line);
    if (!h3 || !group || !id) continue;
    const body = [];
    for (let j = i + 1; j < lines.length && body.length < 2; j++) {
      const t = lines[j].trim();
      if (!t) continue;
      if (/^(<a |#|\[|!)/.test(t)) break;
      body.push(t.replace(/<br>$/, ''));
    }
    if (body.length < 2) continue;
    const zh = h3[2].trim();
    const en = h3[1].trim();
    const zhForms = zh.split(/[（）()、\/]/).map((s) => s.trim()).filter((s) => s.length >= 2);
    const enForms = en.split(/ or |\//).map((s) => s.trim()).filter((s) => s.length >= 4);
    const term = { id, en, zh, defEn: body[0], defZh: body[1], zhForms, enForms };
    terms.push(term);
    group.terms.push(term);
  }
  cache = { groups, terms };
  return cache;
}

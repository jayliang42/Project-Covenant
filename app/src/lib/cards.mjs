// Hand-written extras for review cards (src/data/cards/), joined with the scripture lock.
// Checked by tools/check_cards.py. Used at build time only.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { BOOK_ROWS } from './bible-books.mjs';

const find = (...paths) => paths.map((p) => resolve(process.cwd(), p)).find((p) => existsSync(p));
const CARDS = find('src/data/cards', 'app/src/data/cards');
const LOCK = find('tools/scripture-lock.json', 'app/tools/scripture-lock.json');

/** "1 Corinthians 15:21" -> "I Corinthians 15:21", the way the lock names verses. */
export function lockKey(refEn) {
  const m = /^(.+?) (\d+):(\d+)$/.exec(refEn.trim());
  if (!m) throw new Error(`not a single verse: ${refEn}`);
  let name = m[1].replace(/^([123]) /, (_, d) => `${['I', 'II', 'III'][Number(d) - 1]} `);
  if (name === 'Revelation') name = 'Revelation of John';
  return `${name} ${m[2]}:${m[3]}`;
}

let lock;
/** One verse in both public-domain texts, with its Chinese reference: { ref, refEn, zh, en }. */
export function verse(refEn) {
  lock ??= JSON.parse(readFileSync(LOCK, 'utf8')).verses;
  const pair = lock[lockKey(refEn)];
  if (!pair) throw new Error(`not in scripture-lock.json: ${refEn}`);
  const [, book, cv] = /^(.+?) (\d+:\d+)$/.exec(refEn.trim());
  const row = BOOK_ROWS.find((r) => r[0] === book);
  if (!row) throw new Error(`unknown book: ${book}`);
  const zh = pair[1].replace(/「/g, '“').replace(/」/g, '”').replace(/『/g, '‘').replace(/』/g, '’');
  return { ref: `${row[2]} ${cv}`, refEn: refEn.trim(), zh, en: pair[0] };
}

let words;
/** id -> { verse?: { ref, refEn, zh, en }, confuse?: string[], situation?: { zh, en } } */
export function loadWordCards() {
  if (words) return words;
  const raw = CARDS && existsSync(resolve(CARDS, 'words.yaml')) ? parse(readFileSync(resolve(CARDS, 'words.yaml'), 'utf8')) || {} : {};
  words = Object.fromEntries(
    Object.entries(raw).map(([id, e]) => [id, { ...(e.verse ? { verse: verse(String(e.verse)) } : {}), ...(e.confuse?.length ? { confuse: e.confuse } : {}), ...(e.situation ? { situation: { zh: String(e.situation.zh), en: String(e.situation.en) } } : {}) }]),
  );
  return words;
}

let people;
/** People cards in story order: { name, verse, testament, not } from src/data/cards/people.yaml. */
export function loadPeopleCards() {
  if (people) return people;
  const raw = CARDS && existsSync(resolve(CARDS, 'people.yaml')) ? parse(readFileSync(resolve(CARDS, 'people.yaml'), 'utf8')) || [] : [];
  people = raw.map((e) => ({ name: String(e.name), verse: verse(String(e.verse)), testament: e.testament === 'nt' ? 'nt' : 'ot', not: e.not || [] }));
  return people;
}

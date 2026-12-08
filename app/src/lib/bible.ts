// Bible book list and the index that connects lessons to books and chapters.
// Used by the book pages, the scripture index and the lesson page.
import type { LessonEntry, TrackNode } from './content';

import { BOOK_ROWS, slugOf } from './bible-books.mjs';

export interface Book { slug: string; en: string; zh: string; abbr: string; chapters: number; group: string }
export const GROUPS: { id: string; zh: string; en: string }[] = [
  { id: 'law', zh: '摩西五经', en: 'The Law' },
  { id: 'history', zh: '历史书', en: 'History' },
  { id: 'wisdom', zh: '诗歌智慧书', en: 'Poetry and Wisdom' },
  { id: 'major', zh: '大先知书', en: 'Major Prophets' },
  { id: 'minor', zh: '小先知书', en: 'Minor Prophets' },
  { id: 'gospels', zh: '福音书和使徒行传', en: 'Gospels and Acts' },
  { id: 'paul', zh: '保罗书信', en: "Paul's Letters" },
  { id: 'general', zh: '普通书信和启示录', en: 'General Letters and Revelation' },
];
export const BOOKS: Book[] = (BOOK_ROWS as [string, string, string, number, string][]).map(([en, zh, abbr, chapters, group]) => ({
  slug: slugOf(en), en, zh, abbr, chapters, group,
}));
const ALIAS: Record<string, string> = { Psalm: 'Psalms', 'Song of Songs': 'Song of Solomon' };
const BY_EN = new Map(BOOKS.map((b) => [b.en, b]));
export const bookBySlug = (slug: string) => BOOKS.find((b) => b.slug === slug);

/** "John 3:16-18" → { book, chapter: 3 }. One-chapter books ("Jude 3") count as chapter 1. */
export function parseRef(refEn: string): { book: Book; chapter: number } | undefined {
  const m = /^((?:[123] )?[A-Za-z][A-Za-z ]*?) (\d+)/.exec(refEn.trim());
  if (!m) return undefined;
  const book = BY_EN.get(ALIAS[m[1]] || m[1]);
  if (!book) return undefined;
  const n = Number(m[2]);
  return { book, chapter: book.chapters === 1 ? 1 : Math.min(n, book.chapters) };
}

/** Chapters a "Reading <Book> <n>[–<m>]" lesson reads through, from its English title. */
export function readingScope(lesson: LessonEntry): { book: Book; from: number; to: number } | undefined {
  const t = lesson.data.title.en || '';
  const m = /^Reading ((?:[123] )?[A-Za-z][A-Za-z ]*?) (\d+)(?:[–-](\d+))?[:,]/.exec(t);
  if (m) {
    const book = BY_EN.get(ALIAS[m[1]] || m[1]);
    if (book) return { book, from: Number(m[2]), to: Math.min(Number(m[3] || m[2]), book.chapters) };
  }
  const whole = /^Reading ((?:[123] )?[A-Za-z][A-Za-z ]*?):/.exec(t);
  const wb = whole && BY_EN.get(whole[1]);
  if (wb && wb.chapters === 1) return { book: wb, from: 1, to: 1 };
  return undefined;
}

const MINOR = BOOKS.filter((b) => b.group === 'minor');
/** Books an overview lesson ("逐卷导读：…", "马可福音（一）…") is about, from its Chinese title. */
export function overviewBooks(lesson: LessonEntry): Book[] {
  const zh = lesson.data.title.zh;
  const head = zh.split(/[：:]/)[0];
  const isGuide = head === '逐卷导读';
  const isPart = /^[一-鿿]+(?:（[一二三四]）)?$/.test(head) && ['gospel', 'letter', 'john'].includes(lesson.data.unit);
  if (!isGuide && !isPart) return [];
  const subject = isGuide ? zh.slice(zh.indexOf('：') + 1) : head;
  if (subject.includes('十二小先知书')) return MINOR;
  return BOOKS.filter((b) => {
    if (subject.includes(b.zh)) return true;
    const base = b.zh.replace(/(上|下|前书|后书)$/, '');
    return base !== b.zh && new RegExp(`${base}(记|纪|志)?(前后书|上下)?($|和|、|（)`).test(subject) && !subject.includes(base + '前书') && !subject.includes(base + '后书');
  });
}

export interface BookIndex {
  book: Book;
  guides: LessonEntry[];
  parts: LessonEntry[];
  /** chapter → lessons that read that chapter */
  readings: Map<number, LessonEntry[]>;
  /** chapter → other lessons whose "read today" passages come from it */
  cited: Map<number, LessonEntry[]>;
}
let memo: Map<string, BookIndex> | undefined;
export function buildBookIndex(tracks: TrackNode[]): Map<string, BookIndex> {
  if (memo) return memo;
  const out = new Map<string, BookIndex>(BOOKS.map((b) => [b.slug, { book: b, guides: [], parts: [], readings: new Map(), cited: new Map() }]));
  const push = (m: Map<number, LessonEntry[]>, ch: number, l: LessonEntry) => {
    const list = m.get(ch) || [];
    if (!list.includes(l)) list.push(l);
    m.set(ch, list);
  };
  for (const t of tracks) {
    for (const l of t.path) {
      const scope = readingScope(l);
      if (scope) for (let c = scope.from; c <= scope.to; c++) push(out.get(scope.book.slug)!.readings, c, l);
      for (const b of overviewBooks(l)) (l.data.unit === 'book-guides' ? out.get(b.slug)!.guides : out.get(b.slug)!.parts).push(l);
      for (const s of l.data.scripture) {
        const r = parseRef(s.refEn);
        if (!r) continue;
        if (scope && scope.book === r.book && r.chapter >= scope.from && r.chapter <= scope.to) continue;
        push(out.get(r.book.slug)!.cited, r.chapter, l);
      }
    }
  }
  memo = out;
  return out;
}
/** Books a lesson belongs to (what it reads, or what its passages come from), most relevant first. */
export function booksOfLesson(lesson: LessonEntry): Book[] {
  const seen: Book[] = [];
  const add = (b?: Book) => { if (b && !seen.includes(b)) seen.push(b); };
  add(readingScope(lesson)?.book);
  overviewBooks(lesson).forEach(add);
  lesson.data.scripture.forEach((s) => add(parseRef(s.refEn)?.book));
  return seen;
}

// ---------- the Bible text itself (public domain: CUV 1919 simplified, WEB) ----------
const texts = import.meta.glob<{ zh: string[][]; en: string[][] }>('../data/bible/*.json', { import: 'default' });
/** False when build_bible.py has not been run; the site then builds without chapter pages. */
export const hasBibleText = Object.keys(texts).length >= 66;
export async function bookText(slug: string) {
  const load = texts[`../data/bible/${slug}.json`];
  if (!load) throw new Error(`no Bible text for ${slug}`);
  return load();
}
export const chapterUrlPath = (slug: string, chapter: number, verse?: number) => `bible/${slug}/${chapter}/${verse ? `#v${verse}` : ''}`;
/** "John 3:16-18" → site path of that chapter, at the first verse. */
export function refPath(refEn: string): string | undefined {
  const r = hasBibleText ? parseRef(refEn) : undefined;
  if (!r) return undefined;
  const v = /:(\d+)/.exec(refEn);
  return chapterUrlPath(r.book.slug, r.chapter, v ? Number(v[1]) : undefined);
}

/**
 * A quiz explanation that only says "见尼希米记 4:9。" gets the verse itself shown under it.
 * Returns the text for a single reference of up to three verses; anything else returns undefined.
 */
export async function quoteForExplain(explainZh?: string): Promise<{ ref: Book; chapter: number; zh: string; en?: string } | undefined> {
  if (!hasBibleText || !explainZh) return undefined;
  const m = /^见(.+?) ?(\d+):(\d+)(?:[-–](\d+))?。?$/.exec(explainZh.trim());
  if (!m) return undefined;
  const book = BOOKS.find((b) => b.zh === m[1].replace(/^《|》$/g, ''));
  if (!book) return undefined;
  const chapter = Number(m[2]);
  const from = Number(m[3]);
  const to = Math.min(Number(m[4] || m[3]), from + 2);
  const text = await bookText(book.slug);
  const zh = (text.zh[chapter - 1] || []).slice(from - 1, to).filter(Boolean).join('');
  const en = (text.en[chapter - 1] || []).slice(from - 1, to).filter(Boolean).join(' ');
  return zh ? { ref: book, chapter, zh, en: en || undefined } : undefined;
}

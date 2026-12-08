// Bible book list and the index that connects lessons to books and chapters.
// Used by the book pages, the scripture index and the lesson page.
import type { LessonEntry, TrackNode } from './content';

export interface Book { slug: string; en: string; zh: string; chapters: number; group: string }
const B = (en: string, zh: string, chapters: number, group: string): Book => ({
  slug: en.toLowerCase().replace(/ /g, '-'), en, zh, chapters, group,
});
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
export const BOOKS: Book[] = [
  B('Genesis', '创世记', 50, 'law'), B('Exodus', '出埃及记', 40, 'law'), B('Leviticus', '利未记', 27, 'law'), B('Numbers', '民数记', 36, 'law'), B('Deuteronomy', '申命记', 34, 'law'),
  B('Joshua', '约书亚记', 24, 'history'), B('Judges', '士师记', 21, 'history'), B('Ruth', '路得记', 4, 'history'), B('1 Samuel', '撒母耳记上', 31, 'history'), B('2 Samuel', '撒母耳记下', 24, 'history'),
  B('1 Kings', '列王纪上', 22, 'history'), B('2 Kings', '列王纪下', 25, 'history'), B('1 Chronicles', '历代志上', 29, 'history'), B('2 Chronicles', '历代志下', 36, 'history'),
  B('Ezra', '以斯拉记', 10, 'history'), B('Nehemiah', '尼希米记', 13, 'history'), B('Esther', '以斯帖记', 10, 'history'),
  B('Job', '约伯记', 42, 'wisdom'), B('Psalms', '诗篇', 150, 'wisdom'), B('Proverbs', '箴言', 31, 'wisdom'), B('Ecclesiastes', '传道书', 12, 'wisdom'), B('Song of Solomon', '雅歌', 8, 'wisdom'),
  B('Isaiah', '以赛亚书', 66, 'major'), B('Jeremiah', '耶利米书', 52, 'major'), B('Lamentations', '耶利米哀歌', 5, 'major'), B('Ezekiel', '以西结书', 48, 'major'), B('Daniel', '但以理书', 12, 'major'),
  B('Hosea', '何西阿书', 14, 'minor'), B('Joel', '约珥书', 3, 'minor'), B('Amos', '阿摩司书', 9, 'minor'), B('Obadiah', '俄巴底亚书', 1, 'minor'), B('Jonah', '约拿书', 4, 'minor'), B('Micah', '弥迦书', 7, 'minor'),
  B('Nahum', '那鸿书', 3, 'minor'), B('Habakkuk', '哈巴谷书', 3, 'minor'), B('Zephaniah', '西番雅书', 3, 'minor'), B('Haggai', '哈该书', 2, 'minor'), B('Zechariah', '撒迦利亚书', 14, 'minor'), B('Malachi', '玛拉基书', 4, 'minor'),
  B('Matthew', '马太福音', 28, 'gospels'), B('Mark', '马可福音', 16, 'gospels'), B('Luke', '路加福音', 24, 'gospels'), B('John', '约翰福音', 21, 'gospels'), B('Acts', '使徒行传', 28, 'gospels'),
  B('Romans', '罗马书', 16, 'paul'), B('1 Corinthians', '哥林多前书', 16, 'paul'), B('2 Corinthians', '哥林多后书', 13, 'paul'), B('Galatians', '加拉太书', 6, 'paul'), B('Ephesians', '以弗所书', 6, 'paul'),
  B('Philippians', '腓立比书', 4, 'paul'), B('Colossians', '歌罗西书', 4, 'paul'), B('1 Thessalonians', '帖撒罗尼迦前书', 5, 'paul'), B('2 Thessalonians', '帖撒罗尼迦后书', 3, 'paul'),
  B('1 Timothy', '提摩太前书', 6, 'paul'), B('2 Timothy', '提摩太后书', 4, 'paul'), B('Titus', '提多书', 3, 'paul'), B('Philemon', '腓利门书', 1, 'paul'),
  B('Hebrews', '希伯来书', 13, 'general'), B('James', '雅各书', 5, 'general'), B('1 Peter', '彼得前书', 5, 'general'), B('2 Peter', '彼得后书', 3, 'general'),
  B('1 John', '约翰一书', 5, 'general'), B('2 John', '约翰二书', 1, 'general'), B('3 John', '约翰三书', 1, 'general'), B('Jude', '犹大书', 1, 'general'), B('Revelation', '启示录', 22, 'general'),
];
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

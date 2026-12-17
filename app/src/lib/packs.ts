// Card packs for the daily review. Every pack is built from content the site already has:
// the glossary groups, the 66 books in their groups, and the single verses each unit quotes.
// Nothing here is written by hand except the short descriptions of each kind of pack.
import { loadGlossary } from './glossary.mjs';
import { BOOKS, GROUPS } from './bible';
import { loadTracks, type Text } from './content';

export type PackKind = 'words' | 'books' | 'verses';
/** A verse on a card: the lesson's scripture block, already checked against the two texts. */
export interface PackVerse { ref: string; refEn: string; zh: string; en?: string; lesson: string }
/** A Bible book on a card: its group, and the books just before and after it in the canon. */
export interface PackBook { en: string; zh: string; group: string; prev?: Text; next?: Text }
export interface PackCard { key: string; verse?: PackVerse; book?: PackBook }
export interface Pack { id: string; kind: PackKind; title: Text; section: Text; cards: PackCard[] }

export const KIND_TEXT: Record<PackKind, { title: Text; about: Text }> = {
  words: {
    title: { zh: '基础词语', en: 'Key words' },
    about: { zh: '词汇表里的词，按词汇表的五组分开。卡片背面是词汇表的释义。', en: 'Words from the glossary, in its five groups. The back of each card shows the glossary definition.' },
  },
  books: {
    title: { zh: '圣经书卷', en: 'Books of the Bible' },
    about: { zh: '66 卷书，按八组分开。卡片问一卷书属于哪一组，或者它后面是哪一卷。', en: 'The 66 books in eight groups. A card asks which group a book belongs to, or which book comes next.' },
  },
  verses: {
    title: { zh: '各单元的经文', en: 'Verses by unit' },
    about: { zh: '一个单元里各课引用的单节经文。读完一个单元以后再加进来最合适。', en: 'The single verses the lessons of one unit quote. They fit best once you have read the unit.' },
  },
};

/** "Psalm 23:1" is one verse; "Psalm 23:1-3" and "John 1:1, 14" are not. */
const isSingleVerse = (refEn: string) => /^.+ \d+:\d+$/.test(refEn.trim());

let cache: Promise<Pack[]> | undefined;
export function loadPacks(): Promise<Pack[]> {
  cache ??= (async () => {
    const packs: Pack[] = [];
    const glossary = loadGlossary();
    glossary.groups.forEach((g, i) =>
      packs.push({
        id: `words-${i + 1}`,
        kind: 'words',
        title: { zh: g.zh, en: g.en },
        section: KIND_TEXT.words.title,
        cards: g.terms.map((t) => ({ key: `w:${t.id}` })),
      }),
    );

    for (const g of GROUPS) {
      const books = BOOKS.filter((b) => b.group === g.id);
      if (!books.length) continue;
      packs.push({
        id: `books-${g.id}`,
        kind: 'books',
        title: { zh: g.zh, en: g.en },
        section: KIND_TEXT.books.title,
        cards: books.map((b) => {
          const i = BOOKS.indexOf(b);
          const name = (x?: (typeof BOOKS)[number]) => (x ? { zh: x.zh, en: x.en } : undefined);
          return { key: `b:${b.en}`, book: { en: b.en, zh: b.zh, group: g.id, prev: name(BOOKS[i - 1]), next: name(BOOKS[i + 1]) } };
        }),
      });
    }

    for (const t of await loadTracks()) {
      for (const u of t.units) {
        const seen = new Map<string, PackCard>();
        for (const l of u.lessons) {
          if (l.data.status !== 'published') continue;
          for (const s of l.data.scripture) {
            if (!s.text || !isSingleVerse(s.refEn) || seen.has(s.refEn)) continue;
            seen.set(s.refEn, { key: `v:${s.refEn}`, verse: { ref: s.ref, refEn: s.refEn, zh: s.text.zh, en: s.text.en, lesson: l.id } });
          }
        }
        if (seen.size)
          packs.push({ id: `unit-${t.id}-${u.id}`, kind: 'verses', title: u.title, section: t.data.title, cards: [...seen.values()] });
      }
    }
    return packs;
  })();
  return cache;
}

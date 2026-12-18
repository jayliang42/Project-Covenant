// Card packs for the daily review. Every pack is built from content the site already has:
// the glossary groups, the 66 books in their groups, and the single verses each unit quotes.
// Nothing here is written by hand except the short descriptions of each kind of pack.
import { loadGlossary } from './glossary.mjs';
import { loadPeopleCards } from './cards.mjs';
import { loadPlaces } from './places.mjs';
import { loadStoryStops } from './story.mjs';
import { PEOPLE } from '../data/topics';
import { BOOKS, GROUPS } from './bible';
import { loadTracks, type Text } from './content';

export type PackKind = 'story' | 'words' | 'books' | 'people' | 'places' | 'verses';
/** A verse on a card: the lesson's scripture block, already checked against the two texts. */
export interface PackVerse { ref: string; refEn: string; zh: string; en?: string; lesson: string }
/** A Bible book on a card: its group, and the books just before and after it in the canon. */
export interface PackBook { en: string; zh: string; group: string; prev?: Text; next?: Text }
/** A person on a card: a verse that names them, and the lessons whose titles name them. */
export interface PackPerson { zh: string; en: string; verse: { ref: string; refEn: string; zh: string; en?: string }; lessons: { id: string; title: Text }[]; more: number }
/** A place on a card, as the library's places page describes it. */
export interface PackPlace { id: string; zh: string; en: string; read: Text; about: Text }
/** A stop on the story line, as the First Steps page gives it, with the stops on either side. */
export interface PackStop { id: string; zh: string; en: string; read: Text; about: Text; n: number; prev?: Text; next?: Text }
export interface PackCard { key: string; verse?: PackVerse; book?: PackBook; person?: PackPerson; place?: PackPlace; stop?: PackStop }
export interface Pack { id: string; kind: PackKind; title: Text; section: Text; cards: PackCard[] }

export const KIND_TEXT: Record<PackKind, { title: Text; about: Text }> = {
  story: {
    title: { zh: '故事主线', en: 'The story line' },
    about: { zh: '资料库“圣经故事线第一步”一页的十站，按故事的先后。卡片问一站讲什么，或者它后面是哪一站。', en: 'The ten stops on the library page “First Steps in the Bible Story”, in story order. A card asks what a stop is about, or which stop comes next.' },
  },
  words: {
    title: { zh: '词语', en: 'Words' },
    about: { zh: '词汇表里的词，按词汇表的分组；最后一组是“继续研读”。卡片背面是词汇表的释义。', en: 'Words from the glossary, in its groups; the last group is “Further Study”. The back of each card shows the glossary definition.' },
  },
  books: {
    title: { zh: '圣经书卷', en: 'Books of the Bible' },
    about: { zh: '66 卷书，按八组分开。卡片问一卷书属于哪一组，或者它后面是哪一卷。', en: 'The 66 books in eight groups. A card asks which group a book belongs to, or which book comes next.' },
  },
  people: {
    title: { zh: '圣经人物', en: 'People in the Bible' },
    about: { zh: '卡片问你记得这个人的哪些事。背面是一节提到这个人的经文，以及讲到这个人的课。', en: 'A card asks what you remember about a person. The back shows a verse that names them and the lessons about them.' },
  },
  places: {
    title: { zh: '圣经地名', en: 'Places of the Bible' },
    about: { zh: '资料库“圣经地名”一页里的 25 个地方。卡片问那里发生过什么，背面是那一页的说明和该读的章节。', en: 'The 25 places on the library page “Places of the Bible”. A card asks what happened there; the back shows that page’s note and the chapters to read.' },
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
    const stops = loadStoryStops();
    const name = (x?: { zh: string; en: string }) => (x ? { zh: x.zh, en: x.en } : undefined);
    if (stops.length)
      packs.push({
        id: 'story',
        kind: 'story',
        title: KIND_TEXT.story.title,
        section: KIND_TEXT.story.title,
        cards: stops.map((x, i) => ({ key: `t:${x.id}`, stop: { ...x, n: i + 1, prev: name(stops[i - 1]), next: name(stops[i + 1]) } })),
      });
    const glossary = loadGlossary();
    // Pack ids come from the group's English name, so adding a group later does not move the others.
    const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
    [...glossary.groups, ...(glossary.further ? [glossary.further] : [])].forEach((g) =>
      packs.push({
        id: `words-${slug(g.en)}`,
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

    const tracks = await loadTracks();
    const lessons = tracks.flatMap((t) => t.path);
    const people = loadPeopleCards();
    for (const [testament, title] of [['ot', { zh: '旧约人物', en: 'Old Testament people' }], ['nt', { zh: '新约人物', en: 'New Testament people' }]] as const) {
      const cards: PackCard[] = [];
      for (const p of people.filter((x: { testament: string }) => x.testament === testament)) {
        const listed = PEOPLE.find((x) => x.zh === p.name);
        if (!listed) continue;
        const words = listed.match ?? [listed.zh];
        const names = (t: string) => words.some((w) => (p.not as string[]).reduce((acc: string, x: string) => acc.split(x).join(''), t).includes(w));
        const about = lessons.filter((l) => names(l.data.title.zh));
        const slug = listed.en.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
        cards.push({
          key: `p:${slug}`,
          person: { zh: listed.zh, en: listed.en, verse: p.verse, lessons: about.slice(0, 5).map((l) => ({ id: l.id, title: l.data.title })), more: Math.max(0, about.length - 5) },
        });
      }
      if (cards.length) packs.push({ id: `people-${testament}`, kind: 'people', title, section: KIND_TEXT.people.title, cards });
    }

    const places = loadPlaces();
    if (places.length)
      packs.push({
        id: 'places',
        kind: 'places',
        title: KIND_TEXT.places.title,
        section: KIND_TEXT.places.title,
        cards: places.map((p) => ({ key: `l:${p.id}`, place: { id: p.id, zh: p.zh, en: p.en, read: p.read, about: p.about } })),
      });

    for (const t of tracks) {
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

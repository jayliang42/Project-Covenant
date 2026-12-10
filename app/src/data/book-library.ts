// Which library documents go with each book of the Bible. Chapter-reading lessons and book guides
// show these under "Go deeper", after any further reading written into the lesson itself.
// Every path must be in publication/site-content.txt and every anchor must exist in its file
// (tests/book-library.test.ts checks both).
type Text = { zh: string; en: string };
export interface LibraryDoc { path: string; label: Text }

const doc = (path: string, zh: string, en: string): LibraryDoc => ({ path, label: { zh, en } });
const PEOPLE = 'Bible_Timeline/Bible_People_Bilingual.md';
const PLACES = 'Maps/Bible_Places_Bilingual.md';

const people = {
  beginnings: doc(`${PEOPLE}#beginnings`, '圣经人物：起初', 'People of the Bible: Beginnings'),
  promise: doc(`${PEOPLE}#family-of-promise`, '圣经人物：应许之家', 'People of the Bible: The Family of Promise'),
  covenant: doc(`${PEOPLE}#rescue-and-covenant`, '圣经人物：拯救与立约', 'People of the Bible: Rescue and Covenant'),
  kings: doc(`${PEOPLE}#judges-and-kings`, '圣经人物：士师与君王', 'People of the Bible: Judges and Kings'),
  exile: doc(`${PEOPLE}#prophets-exile-return`, '圣经人物：先知、被掳与归回', 'People of the Bible: Prophets, Exile, and Return'),
  jesus: doc(`${PEOPLE}#jesus-and-followers`, '圣经人物：耶稣与最早的跟随者', 'People of the Bible: Jesus and His First Followers'),
  church: doc(`${PEOPLE}#church-goes-out`, '圣经人物：教会走向万民', 'People of the Bible: The Church Goes Out'),
};
const places = {
  exodus: doc(`${PLACES}#patriarchs-and-exodus`, '圣经地名：列祖的旅程与出埃及', 'Places of the Bible: Journeys of the Patriarchs and the Exodus'),
  kingdom: doc(`${PLACES}#land-and-kingdom`, '圣经地名：应许之地与王国', 'Places of the Bible: The Land and the Kingdom'),
  exile: doc(`${PLACES}#empires-and-exile`, '圣经地名：帝国与被掳', 'Places of the Bible: Empires and Exile'),
  jesus: doc(`${PLACES}#land-of-jesus`, '圣经地名：耶稣的家乡与事工之地', 'Places of the Bible: The Land of Jesus'),
  nations: doc(`${PLACES}#gospel-to-nations`, '圣经地名：福音传到万民', 'Places of the Bible: The Good News Reaches the Nations'),
};
const background = {
  law: doc('Bible_Timeline/摩西五经_历史背景与证据边界.md', '摩西五经：历史背景、考古旁证与证据边界', 'Pentateuch: Historical Background and Evidence Boundaries'),
  conquest: doc('Bible_Timeline/约书亚至王国形成_考古模型与证据边界.md', '约书亚至王国形成：考古模型与证据边界', 'Joshua to Kingdom Formation: Archaeological Models and Evidence Boundaries'),
  divided: doc('Bible_Timeline/分裂王国至归回_帝国史料与逐事件对照.md', '分裂王国至归回：帝国史料与逐事件对照', 'Divided Kingdom to Return: Imperial Sources and Event Comparison'),
  wisdom: doc('Bible_Timeline/智慧与诗歌书_古代文本与敬拜背景.md', '智慧与诗歌书：古代文本、敬拜背景与证据边界', 'Wisdom and Poetry: Ancient Texts, Worship, and Evidence Boundaries'),
  psalms: doc('Bible_Timeline/诗篇五卷结构与新约引用导航.md', '诗篇五卷结构与新约引用导航', 'Psalms in Five Books and New Testament Citation Guide'),
  gospels: doc('Bible_Timeline/两约之间至四福音_第二圣殿与罗马背景.md', '两约之间至四福音：第二圣殿、希腊化与罗马世界', 'From the Intertestamental Period to the Gospels: Second Temple and Roman World'),
  acts: doc('Bible_Timeline/使徒行传与保罗书信_旅程年代与城市史料对照.md', '使徒行传与保罗书信：旅程、年代与城市史料对照', 'Acts and Paul: Journeys, Chronology, and Urban Evidence'),
  later: doc('Bible_Timeline/希伯来书至启示录_晚期新约与七教会背景.md', '希伯来书至启示录：晚期新约、普通书信与七教会背景', 'Hebrews to Revelation: Later New Testament and the Seven Churches'),
};

/** Book slug (as in lib/bible-books.mjs) -> documents, most specific first. */
const BY_BOOK: Record<string, LibraryDoc[]> = {
  genesis: [background.law, people.beginnings, people.promise, places.exodus],
  exodus: [background.law, people.covenant, places.exodus],
  leviticus: [background.law, people.covenant],
  numbers: [background.law, people.covenant, places.exodus],
  deuteronomy: [background.law, people.covenant],
  joshua: [background.conquest, people.kings, places.kingdom],
  judges: [background.conquest, people.kings, places.kingdom],
  ruth: [background.conquest, people.kings],
  '1-samuel': [background.conquest, people.kings, places.kingdom],
  '2-samuel': [background.conquest, people.kings, places.kingdom],
  '1-kings': [background.conquest, background.divided, people.kings, places.kingdom],
  '2-kings': [background.divided, people.kings, places.exile],
  '1-chronicles': [background.divided, people.kings],
  '2-chronicles': [background.divided, people.kings, places.exile],
  ezra: [background.divided, people.exile, places.exile],
  nehemiah: [background.divided, people.exile, places.exile],
  esther: [background.divided, people.exile, places.exile],
  job: [background.wisdom],
  psalms: [background.psalms, background.wisdom],
  proverbs: [background.wisdom],
  ecclesiastes: [background.wisdom],
  'song-of-solomon': [background.wisdom],
  ...Object.fromEntries(
    ['isaiah', 'jeremiah', 'lamentations', 'ezekiel', 'daniel', 'hosea', 'joel', 'amos', 'obadiah', 'jonah', 'micah', 'nahum', 'habakkuk', 'zephaniah', 'haggai', 'zechariah', 'malachi'].map((b) => [
      b,
      [background.divided, people.exile, places.exile],
    ]),
  ),
  ...Object.fromEntries(['matthew', 'mark', 'luke', 'john'].map((b) => [b, [background.gospels, people.jesus, places.jesus]])),
  acts: [background.acts, people.church, places.nations],
  ...Object.fromEntries(
    ['romans', '1-corinthians', '2-corinthians', 'galatians', 'ephesians', 'philippians', 'colossians', '1-thessalonians', '2-thessalonians', '1-timothy', '2-timothy', 'titus', 'philemon'].map((b) => [
      b,
      [background.acts, people.church, places.nations],
    ]),
  ),
  ...Object.fromEntries(['hebrews', 'james', '1-peter', '2-peter', '1-john', '2-john', '3-john', 'jude', 'revelation'].map((b) => [b, [background.later, people.church]])),
};

/** The Bible By Book document names the Song of Songs differently from the app. */
const BY_BOOK_ANCHOR: Record<string, string> = { 'song-of-solomon': 'song-of-songs' };

export function libraryForBook(book: { slug: string; zh: string; en: string }, withOverview = true): LibraryDoc[] {
  if (!withOverview) return BY_BOOK[book.slug] || [];
  const overview = doc(`Bible_Timeline/Bible_By_Book_Bilingual.md#${BY_BOOK_ANCHOR[book.slug] || book.slug}`, `按书卷梳理圣经：${book.zh}`, `Bible by book: ${book.en}`);
  return [overview, ...(BY_BOOK[book.slug] || [])];
}
export const BOOK_LIBRARY = BY_BOOK;

/** The Bible By Book section that covers the twelve Minor Prophets together. */
export const MINOR_PROPHETS_OVERVIEW = doc('Bible_Timeline/Bible_By_Book_Bilingual.md#hosea-to-malachi', '按书卷梳理圣经：何西阿书到玛拉基书', 'Bible by book: Hosea to Malachi');

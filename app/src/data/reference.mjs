// Library documents that are read inside the app, at /ref/<slug>/, with the
// same layout, language switch, glossary hints and scripture links as the
// lessons. `path` is the Markdown file in the repository; the text is not
// copied, so the library and the app always show the same version.
// Every other library document stays on the library site.

/** @typedef {{slug: string, path: string, zh: string, en: string}} RefDoc */
/** @typedef {{zh: string, en: string, docs: RefDoc[]}} RefGroup */

/** @type {RefGroup[]} */
export const REFERENCE_GROUPS = [
  {
    zh: '圣经故事线',
    en: 'The storyline',
    docs: [
      { slug: 'first-steps', path: 'Bible_Timeline/First_Steps_Bilingual.md', zh: '圣经故事线第一步', en: 'First Steps in the Bible Story' },
      { slug: 'timeline', path: 'Bible_Timeline/Bible_Timeline_Bilingual.md', zh: '圣经时间线', en: 'Bible Timeline' },
      { slug: 'timeline-cheat-sheet', path: 'Bible_Timeline/Bible_Timeline_Cheat_Sheet.md', zh: '圣经时间线一页式速查', en: 'Bible Timeline Cheat Sheet' },
      { slug: 'old-testament-timeline', path: 'Bible_Timeline/Old_Testament_Timeline_Bilingual.md', zh: '旧约时间线', en: 'Old Testament Timeline' },
      { slug: 'new-testament-timeline', path: 'Bible_Timeline/New_Testament_Timeline_Bilingual.md', zh: '新约时间线', en: 'New Testament Timeline' },
      { slug: 'by-book', path: 'Bible_Timeline/Bible_By_Book_Bilingual.md', zh: '按书卷梳理圣经', en: 'Bible by Book' },
      { slug: 'how-the-bible-came-to-us', path: 'Bible_Timeline/How_the_Bible_Came_to_Us_Bilingual.md', zh: '圣经是怎样传到我们手中的', en: 'How the Bible Came to Us' },
    ],
  },
  {
    zh: '人物、地方与约',
    en: 'People, places and covenants',
    docs: [
      { slug: 'people', path: 'Bible_Timeline/Bible_People_Bilingual.md', zh: '圣经人物', en: 'People of the Bible' },
      { slug: 'places', path: 'Maps/Bible_Places_Bilingual.md', zh: '圣经地名', en: 'Places of the Bible' },
      { slug: 'covenants', path: 'Bible_Timeline/Bible_Covenants_Bilingual.md', zh: '圣经中的约', en: 'Covenants of the Bible' },
      { slug: 'names-of-god', path: 'Bible_Timeline/Names_of_God_Bilingual.md', zh: '神的名字与称号', en: 'Names and Titles of God' },
      { slug: 'feasts', path: 'Bible_Timeline/Feasts_of_the_Bible_Bilingual.md', zh: '圣经中的节期', en: 'Feasts of the Bible' },
    ],
  },
  {
    zh: '耶稣的教导与作为',
    en: 'The teaching and works of Jesus',
    docs: [
      { slug: 'parables', path: 'Bible_Timeline/Parables_of_Jesus_Bilingual.md', zh: '耶稣的比喻', en: 'Parables of Jesus' },
      { slug: 'miracles', path: 'Bible_Timeline/Miracles_of_Jesus_Bilingual.md', zh: '耶稣的神迹', en: 'Miracles of Jesus' },
      { slug: 'sermon-on-the-mount', path: 'Bible_Timeline/Sermon_on_the_Mount_Bilingual.md', zh: '登山宝训概览', en: 'The Sermon on the Mount at a Glance' },
      { slug: 'lords-prayer', path: 'Bible_Timeline/Lords_Prayer_Bilingual.md', zh: '主祷文逐句读', en: "The Lord's Prayer, Line by Line" },
    ],
  },
  {
    zh: '信仰与读经',
    en: 'Faith and reading',
    docs: [
      { slug: 'apostles-creed', path: 'Bible_Timeline/Apostles_Creed_Bilingual.md', zh: '使徒信经逐句读', en: "The Apostles' Creed, Phrase by Phrase" },
      { slug: 'ten-commandments', path: 'Bible_Timeline/Ten_Commandments_Bilingual.md', zh: '十诫', en: 'The Ten Commandments' },
      { slug: 'key-passages', path: 'Bible_Timeline/Key_Passages_Bilingual.md', zh: '值得熟悉的经文', en: 'Key Passages to Know' },
      { slug: 'prayers', path: 'Bible_Timeline/Prayers_in_the_Bible_Bilingual.md', zh: '圣经中的祷告', en: 'Prayers in the Bible' },
      { slug: 'psalms-for-different-times', path: 'Bible_Timeline/Psalms_for_Different_Times_Bilingual.md', zh: '不同处境中的诗篇', en: 'Psalms for Different Times' },
      { slug: 'reading-toolkit', path: 'Bible_Timeline/Bible_Reading_Toolkit_Bilingual.md', zh: '读经工具箱', en: 'Bible Reading Toolkit' },
    ],
  },
  {
    zh: '推荐书单',
    en: 'Reading lists',
    docs: [
      { slug: 'reading-list-bible', path: 'Book_Studies/Reading_List_1_Starting_the_Bible_Bilingual.md', zh: '开始读圣经', en: 'Starting to Read the Bible' },
      { slug: 'reading-list-jesus', path: 'Book_Studies/Reading_List_2_Jesus_and_the_Gospels_Bilingual.md', zh: '认识耶稣和四福音', en: 'Meeting Jesus in the Four Gospels' },
      { slug: 'reading-list-questions', path: 'Book_Studies/Reading_List_3_Hard_Questions_Bilingual.md', zh: '信仰里的难题', en: 'Hard Questions about Faith' },
      { slug: 'reading-list-beliefs', path: 'Book_Studies/Reading_List_4_Beliefs_and_Traditions_Bilingual.md', zh: '基督徒信什么，各传统有什么不同', en: 'What Christians Believe, and Where the Traditions Differ' },
      { slug: 'reading-list-history', path: 'Book_Studies/Reading_List_5_Church_History_and_China_Bilingual.md', zh: '教会的历史和福音来到中国', en: 'Church History, and How the Gospel Came to China' },
      { slug: 'reading-list-prayer', path: 'Book_Studies/Reading_List_6_Prayer_and_Daily_Life_Bilingual.md', zh: '祷告和每天的生活', en: 'Prayer and Everyday Life' },
    ],
  },
];

/** @type {RefDoc[]} */
export const REFERENCE_DOCS = REFERENCE_GROUPS.flatMap((g) => g.docs);

/** Repository path (no #hash) → in-app slug. */
export const REFERENCE_BY_PATH = new Map(REFERENCE_DOCS.map((d) => [d.path, d.slug]));

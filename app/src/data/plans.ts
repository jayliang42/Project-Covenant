// Reading plans. Each day is a list of [book slug, chapter]. Plain data; the page renders it.
import { BOOKS } from '../lib/bible';

export interface Plan { id: string; title: { zh: string; en: string }; blurb: { zh: string; en: string }; unit: { zh: string; en: string }; days: [string, number][][] }

const wholeBook = (slug: string): [string, number][][] => {
  const b = BOOKS.find((x) => x.slug === slug)!;
  return Array.from({ length: b.chapters }, (_, i) => [[slug, i + 1] as [string, number]]);
};
// Thirty psalms that each have a chapter-reading lesson, in an order that moves from trust and praise to lament and back.
const PSALMS_30 = [1, 8, 19, 23, 27, 16, 34, 46, 62, 63, 84, 91, 100, 103, 104, 121, 139, 145, 13, 22, 32, 42, 51, 73, 77, 86, 90, 130, 116, 146];
const NT = BOOKS.slice(39).flatMap((b) => Array.from({ length: b.chapters }, (_, i) => [b.slug, i + 1] as [string, number]));
const weeks = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

export const PLANS: Plan[] = [
  {
    id: 'mark-16',
    title: { zh: '16 天读马可福音', en: 'Mark in 16 days' },
    blurb: { zh: '最短的一卷福音书，每天一章。第一次读圣经可以从这里开始。', en: 'The shortest Gospel, a chapter a day. A good place for a first reading.' },
    unit: { zh: '天', en: 'Day' },
    days: wholeBook('mark'),
  },
  {
    id: 'john-21',
    title: { zh: '21 天读约翰福音', en: 'John in 21 days' },
    blurb: { zh: '每天一章，三个星期读完。多数章节有对应的逐章读经课。', en: 'A chapter a day for three weeks. Most chapters have a chapter-reading lesson.' },
    unit: { zh: '天', en: 'Day' },
    days: wholeBook('john'),
  },
  {
    id: 'psalms-30',
    title: { zh: '30 天读诗篇选篇', en: 'Thirty psalms in 30 days' },
    blurb: { zh: '三十篇诗篇，每篇都有一课带读：信靠、赞美、哀告、悔改都在里面。', en: 'Thirty psalms, each with a lesson: trust, praise, lament and repentance.' },
    unit: { zh: '天', en: 'Day' },
    days: PSALMS_30.map((n) => [['psalms', n] as [string, number]]),
  },
  {
    id: 'nt-year',
    title: { zh: '一年读完新约', en: 'The New Testament in a year' },
    blurb: { zh: '新约 260 章，每周 5 章，52 周读完。漏了几天不用补，从这一周接着读。', en: 'The 260 chapters of the New Testament, five a week for 52 weeks. If you miss days, pick up with the current week.' },
    unit: { zh: '周', en: 'Week' },
    days: weeks(NT, 5),
  },
];

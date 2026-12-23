// The family tree from Terah to the twelve sons. Red is the line that leads to them.
import type { Label, Sheet, Text } from './types.ts';
import { at, dot, ink, step, thread, wash, type P } from './pen.ts';
import { oak, tent } from './motifs.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
type Who = [x: number, y: number, zh: string, en: string, facts: number[]];
const WHO: Record<string, Who> = {
  terah: [160, 26, '他拉', 'Terah', [1]],
  nahor: [40, 96, '拿鹤', 'Nahor', [1, 2]], haran: [116, 96, '哈兰', 'Haran', [1, 2]], abraham: [220, 96, '亚伯拉罕', 'Abraham', [1, 3]],
  milcah: [40, 164, '密迦', 'Milcah', [2]], lot: [98, 164, '罗得', 'Lot', [2]],
  hagar: [156, 164, '夏甲', 'Hagar', [3]], sarah: [220, 164, '撒拉', 'Sarah', [3]], keturah: [284, 164, '基土拉', 'Keturah', [3]],
  bethuel: [40, 232, '彼土利', 'Bethuel', [4]], ishmael: [156, 232, '以实玛利', 'Ishmael', [3]], isaac: [220, 232, '以撒', 'Isaac', [3, 5]], six: [284, 232, '六个儿子', 'six sons', [3]],
  laban: [40, 304, '拉班', 'Laban', [4, 6]], rebekah: [134, 304, '利百加', 'Rebekah', [4, 5]],
  jacob: [184, 376, '雅各', 'Jacob', [5, 7]], esau: [262, 376, '以扫', 'Esau', [5]],
  leah: [40, 452, '利亚', 'Leah', [6, 7]], zilpah: [200, 452, '悉帕', 'Zilpah', [6, 7]], rachel: [120, 452, '拉结', 'Rachel', [6, 7]], bilhah: [280, 452, '辟拉', 'Bilhah', [6, 7]],
};
/** Sons under their mothers, as Genesis 35:23-26 lists them. */
export const SONS: Record<string, [string, string][]> = {
  leah: [['流便', 'Reuben'], ['西缅', 'Simeon'], ['利未', 'Levi'], ['犹大', 'Judah'], ['以萨迦', 'Issachar'], ['西布伦', 'Zebulun']],
  zilpah: [['迦得', 'Gad'], ['亚设', 'Asher']],
  rachel: [['约瑟', 'Joseph'], ['便雅悯', 'Benjamin']],
  bilhah: [['但', 'Dan'], ['拿弗他利', 'Naphtali']],
};
const FIRST = 520;
const GAP = 41;
const WOMEN = ['milcah', 'hagar', 'sarah', 'keturah', 'rebekah', 'leah', 'zilpah', 'rachel', 'bilhah'];

export function family(): Sheet {
  const p = (k: string): P => [WHO[k][0], WHO[k][1]];
  const drop = 17; // room for the name above and below a line
  /** From one name down to another, with a bend halfway like a branch. */
  const branch = (a: string, b: string, from = drop + 4, to = drop): P[] => {
    const [ax, ay] = p(a);
    const [bx, by] = p(b);
    const top = ay + from;
    const end = by - to;
    return Math.abs(ax - bx) < 2 ? [[ax, top], [ax + 1.2, (top + end) / 2], [bx, end]] : [[ax, top], [ax + (bx - ax) * 0.1, top + (end - top) * 0.34], [bx - (bx - ax) * 0.1, top + (end - top) * 0.66], [bx, end]];
  };
  /** Two short lines for a marriage. */
  const wed = (a: P, b: P) => { const across = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]); const o = 1.9; return across ? ink([[a[0], a[1] - o], [b[0], b[1] - o]], 1.2) + ink([[a[0], a[1] + o], [b[0], b[1] + o]], 1.2) : ink([[a[0] - o, a[1]], [b[0] - o, b[1]]], 1.2) + ink([[a[0] + o, a[1]], [b[0] + o, b[1]]], 1.2); };
  const mothers = ['leah', 'rachel', 'zilpah', 'bilhah'];
  const sons = mothers.map((m) => {
    const [x] = p(m);
    return thread([[x, 452 + drop + 4], [x + 0.8, 490], [x, FIRST - 16]], { w: 2.6 }) + SONS[m].slice(1).map((_, i) => thread([[x, FIRST + i * GAP + 14], [x, FIRST + (i + 1) * GAP - 14]], { w: 2.2, taper: 0.1 })).join('');
  }).join('');
  const patch = (k: string) => { const [x, y] = p(k); return wash('ochre', [[x - 24, y - 2], [x - 13, y - 14], [x + 10, y - 13], [x + 25, y - 3], [x + 15, y + 13], [x - 12, y + 14]], true, [0, 0]); };
  const art = [
    WOMEN.map(patch).join(''),
    step(1, thread(branch('terah', 'abraham')) + ink(branch('terah', 'haran'), 1.6) + ink(branch('terah', 'nahor'), 1.6)),
    step(2, wed([40, 116], [40, 146]) + ink([[104, 116], [92, 130], [70, 136], [52, 146]], 1.5) + ink(branch('haran', 'lot'), 1.5)),
    step(3, wed([204, 114], [168, 147]) + wed([220, 116], [220, 146]) + wed([236, 114], [272, 147]) + ink(branch('hagar', 'ishmael'), 1.6) + thread(branch('sarah', 'isaac')) + ink(branch('keturah', 'six'), 1.6)),
    step(4, ink(branch('milcah', 'bethuel'), 1.6) + ink(branch('bethuel', 'laban'), 1.6) + ink(branch('bethuel', 'rebekah'), 1.6)),
    step(5, wed([160, 296], [208, 250]) + thread([[186, 274], [194, 300], [188, 330], [184, 358]]) + ink([[192, 318], [214, 336], [248, 344], [261, 358]], 1.6)),
    step(6, ink(branch('laban', 'leah'), 1.6) + ink([[46, 325], [52, 370], [84, 400], [112, 416], [119, 434]], 1.6)),
    step(7, [40, 120, 200, 280].map((x) => thread([[184, 395], [184 + (x - 184) * 0.14, 407], [x - (x - 184) * 0.12, 421], [x, 435]], { w: 2.6 })).join('') + sons),
    dot(160, 46, 2.4, 'thread'),
    at(228, 722, tent(), 1.9), at(140, 722, oak(), 1.15), at(294, 722, oak(), 0.8), ink([[84, 723], [150, 724.4], [230, 722.6], [316, 724]], 1.6),
  ].join('');
  const labels: Label[] = Object.entries(WHO).map(([, [x, y, zh, en, facts]]) => ({ x, y, text: t(zh, en), side: 'c', kind: 'person', facts }));
  mothers.forEach((m) => SONS[m].forEach(([zh, en], i) => labels.push({ x: p(m)[0], y: FIRST + i * GAP, text: t(zh, en), side: 'c', kind: 'person', facts: [7] })));
  return {
    id: 'family-of-promise', kind: 'sheet', w: 320, h: FIRST + 5 * GAP + 24, art, labels,
    walk: t('点一个名字，或者一代一代往下看。', 'Tap a name, or go down the generations.'), next: t('往下看', 'Next'),
    title: t('从他拉到十二个儿子', 'From Terah to the twelve sons'),
    lead: t('红线是应许传下来的一支。双线是婚姻，底色标出作妻子和作母亲的人。', 'The red line is the branch the promise follows. A double line is a marriage. The shaded names are the wives and mothers.'),
    note: t('图上没有画出每一个孩子。撒莱后来改名叫撒拉，亚伯兰改名叫亚伯拉罕（创 17 章）。', 'Not every child is drawn. Abram and Sarai were later renamed Abraham and Sarah (Genesis 17).'),
    facts: [
      { name: t('他拉的三个儿子', 'Terah’s three sons'), text: t('他拉生了亚伯兰、拿鹤、哈兰。', 'Terah is the father of Abram, Nahor and Haran.'), refs: ['Genesis 11:26-27'] },
      { name: t('哈兰的孩子', 'Haran’s children'), text: t('哈兰是罗得和密迦的父亲。密迦嫁给了拿鹤。', 'Haran is the father of Lot and Milcah. Milcah marries Nahor.'), refs: ['Genesis 11:27-29'] },
      { name: t('亚伯拉罕的孩子', 'Abraham’s children'), text: t('夏甲生了以实玛利，撒拉生了以撒，基土拉生了六个儿子。', 'Hagar bears Ishmael, Sarah bears Isaac, and Keturah bears six sons.'), refs: ['Genesis 16:15', 'Genesis 21:3', 'Genesis 25:1-2'] },
      { name: t('拿鹤这一支', 'Nahor’s side'), text: t('拿鹤和密迦生了彼土利。彼土利是拉班和利百加的父亲。', 'Nahor and Milcah have a son, Bethuel. He is the father of Laban and Rebekah.'), refs: ['Genesis 22:20-23', 'Genesis 24:29', 'Genesis 25:20'] },
      { name: t('以撒和利百加', 'Isaac and Rebekah'), text: t('他们生了双胞胎，先是以扫，然后是雅各。', 'They have twins: Esau first, then Jacob.'), refs: ['Genesis 25:20-26'] },
      { name: t('拉班的两个女儿', 'Laban’s two daughters'), text: t('利亚和拉结都嫁给了雅各。悉帕是利亚的使女，辟拉是拉结的使女，她们也给雅各生了儿子。', 'Leah and Rachel both marry Jacob. Zilpah is Leah’s servant and Bilhah is Rachel’s. They bear him sons too.'), refs: ['Genesis 29:16-29', 'Genesis 30:1-13'] },
      { name: t('雅各的十二个儿子', 'Jacob’s twelve sons'), text: t('利亚生了流便、西缅、利未、犹大、以萨迦、西布伦。悉帕生了迦得、亚设。拉结生了约瑟、便雅悯。辟拉生了但、拿弗他利。利亚还有一个女儿，叫底拿。', 'Leah: Reuben, Simeon, Levi, Judah, Issachar, Zebulun. Zilpah: Gad, Asher. Rachel: Joseph, Benjamin. Bilhah: Dan, Naphtali. Leah also has a daughter, Dinah.'), refs: ['Genesis 35:22-26', 'Genesis 30:21'] },
    ],
  };
}

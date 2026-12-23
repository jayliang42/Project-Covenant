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
  jacob: [184, 376, '雅各', 'Jacob', [5]], esau: [262, 376, '以扫', 'Esau', [5]],
  leah: [60, 452, '利亚', 'Leah', [6, 7]], zilpah: [218, 452, '悉帕', 'Zilpah', [6, 8]], rachel: [149, 452, '拉结', 'Rachel', [6, 8]], bilhah: [284, 452, '辟拉', 'Bilhah', [6, 8]],
};
/** Sons under their mothers, as Genesis 35:23-26 lists them. */
export const SONS: Record<string, [string, string][]> = {
  leah: [['流便', 'Reuben'], ['西缅', 'Simeon'], ['利未', 'Levi'], ['犹大', 'Judah'], ['以萨迦', 'Issachar'], ['西布伦', 'Zebulun']],
  zilpah: [['迦得', 'Gad'], ['亚设', 'Asher']],
  rachel: [['约瑟', 'Joseph'], ['便雅悯', 'Benjamin']],
  bilhah: [['但', 'Dan'], ['拿弗他利', 'Naphtali']],
};
const FIRST = 514;
const GAP = 40;
/** Leah's six sons stand two by two, so that they fit in one view with her. */
const sonAt = (m: string, i: number): P => (m === 'leah' ? [i % 2 ? 94 : 32, FIRST + (i >> 1) * GAP] : [WHO[m][0], FIRST + i * GAP]);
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
  const sons = (of: string[]) => of.map((m) => {
    const [x] = p(m);
    const kids = SONS[m].map((_, k) => sonAt(m, k));
    const tops = [...new Set(kids.map(([kx]) => kx))];
    return tops.map((kx) => thread([[x, 452 + drop + 4], [x + (kx - x) * 0.25 + 0.8, 484], [kx, FIRST - 16]], { w: 2.6 })).join('')
      + kids.filter(([, y]) => y > FIRST).map(([kx, y]) => thread([[kx, y - GAP + 14], [kx, y - 14]], { w: 2.2, taper: 0.1 })).join('');
  }).join('');
  const patch = (k: string) => { const [x, y] = p(k); return wash('ochre', [[x - 24, y - 2], [x - 13, y - 14], [x + 10, y - 13], [x + 25, y - 3], [x + 15, y + 13], [x - 12, y + 14]], true, [0, 0]); };
  const art = [
    WOMEN.map(patch).join(''),
    step(1, thread(branch('terah', 'abraham')) + ink(branch('terah', 'haran'), 1.6) + ink(branch('terah', 'nahor'), 1.6)),
    step(2, wed([40, 116], [40, 146]) + ink([[104, 116], [92, 130], [70, 136], [52, 146]], 1.5) + ink(branch('haran', 'lot'), 1.5)),
    step(3, wed([204, 114], [168, 147]) + wed([220, 116], [220, 146]) + wed([236, 114], [272, 147]) + ink(branch('hagar', 'ishmael'), 1.6) + thread(branch('sarah', 'isaac')) + ink(branch('keturah', 'six'), 1.6)),
    step(4, ink(branch('milcah', 'bethuel'), 1.6) + ink(branch('bethuel', 'laban'), 1.6) + ink(branch('bethuel', 'rebekah'), 1.6)),
    step(5, wed([160, 296], [208, 250]) + thread([[186, 274], [194, 300], [188, 330], [184, 358]]) + ink([[192, 318], [214, 336], [248, 344], [261, 358]], 1.6)),
    step(6, mothers.map((m) => p(m)[0]).map((x) => wed([184 + (x - 184) * 0.1, 394], [x + (184 - x) * 0.08, 435])).join('') + ink(branch('laban', 'leah'), 1.6) + ink([[46, 325], [52, 370], [86, 402], [138, 418], [148, 434]], 1.6)),
    step(7, sons(['leah'])), step(8, sons(mothers.slice(1))),
    dot(160, 46, 2.4, 'thread'),
    at(250, 611, tent(), 1.1), at(192, 611, oak(), 0.8), ink([[150, 611.6], [230, 612.4], [316, 611]], 1.5),
  ].join('');
  const labels: Label[] = Object.entries(WHO).map(([, [x, y, zh, en, facts]]) => ({ x, y, text: t(zh, en), side: 'c', kind: 'person', facts }));
  mothers.forEach((m) => SONS[m].forEach(([zh, en], i) => labels.push({ x: sonAt(m, i)[0], y: sonAt(m, i)[1], text: t(zh, en), side: 'c', kind: 'person', facts: [m === 'leah' ? 7 : 8] })));
  return {
    id: 'family-of-promise', kind: 'sheet', w: 320, h: FIRST + 2 * GAP + 20, art, labels,
    walk: t('点名字，或按箭头', 'Tap a name or an arrow'),
    tasks: [
      { ask: t('雅各和以扫是双胞胎。点一点他们母亲的名字。', 'Jacob and Esau were twins. Tap their mother’s name.'), tap: 'Rebekah', refs: ['Genesis 25:21-26'], view: [214, 394],
        yes: t('对，是利百加。以撒为她祷告，神就让她怀了孕。', 'Yes, Rebekah. Isaac prayed for her, and God let her conceive.'),
        no: t('不对。从雅各的名字顺着红线往上看。', 'is not the one. Follow the red line up from Jacob.') },
    ],
    title: t('从他拉到十二个儿子', 'From Terah to the twelve sons'),
    lead: t('红线是应许传下来的一支。双线是婚姻。底色标出妻子和母亲。', 'Red line: the branch the promise follows. Double line: a marriage. Shaded: wives and mothers.'),
    note: t('图上没有画出每一个孩子。撒莱后来改名叫撒拉，亚伯兰改名叫亚伯拉罕（创 17 章）。', 'Not every child is drawn. Abram and Sarai were later renamed Abraham and Sarah (Genesis 17).'),
    facts: [
      { name: t('他拉的三个儿子', 'Terah’s three sons'), text: t('他拉生了亚伯兰、拿鹤、哈兰。', 'Terah is the father of Abram, Nahor and Haran.'), refs: ['Genesis 11:26-27'] },
      { name: t('哈兰的孩子', 'Haran’s children'), text: t('哈兰是罗得和密迦的父亲。密迦嫁给了拿鹤。', 'Haran is the father of Lot and Milcah. Milcah marries Nahor.'), refs: ['Genesis 11:27-29'] },
      { name: t('亚伯拉罕的孩子', 'Abraham’s children'), text: t('夏甲生了以实玛利，撒拉生了以撒，基土拉生了六个儿子。', 'Hagar bears Ishmael, Sarah bears Isaac, and Keturah bears six sons.'), refs: ['Genesis 16:15', 'Genesis 21:3', 'Genesis 25:1-2'] },
      { name: t('拿鹤这一支', 'Nahor’s side'), text: t('拿鹤和密迦生了彼土利。彼土利是拉班和利百加的父亲。', 'Nahor and Milcah have a son, Bethuel. He is the father of Laban and Rebekah.'), refs: ['Genesis 22:20-23', 'Genesis 24:29', 'Genesis 25:20'] },
      { name: t('以撒和利百加', 'Isaac and Rebekah'), text: t('他们生了双胞胎，先是以扫，然后是雅各。', 'They have twins: Esau first, then Jacob.'), refs: ['Genesis 25:20-26'] },
      { name: t('拉班的两个女儿', 'Laban’s two daughters'), text: t('利亚和拉结都嫁给了雅各。悉帕是利亚的使女，辟拉是拉结的使女，她们也给雅各生了儿子。', 'Leah and Rachel both marry Jacob. Zilpah is Leah’s servant and Bilhah is Rachel’s. They bear him sons too.'), refs: ['Genesis 29:16-29', 'Genesis 30:1-13'] },
      { name: t('利亚的六个儿子', 'Leah’s six sons'), text: t('流便、西缅、利未、犹大、以萨迦、西布伦。她还有一个女儿，叫底拿。', 'Reuben, Simeon, Levi, Judah, Issachar and Zebulun. She also has a daughter, Dinah.'), refs: ['Genesis 35:23', 'Genesis 30:21'] },
      { name: t('另外六个儿子', 'The other six sons'), text: t('拉结生了约瑟、便雅悯。悉帕生了迦得、亚设。辟拉生了但、拿弗他利。', 'Rachel: Joseph and Benjamin. Zilpah: Gad and Asher. Bilhah: Dan and Naphtali.'), refs: ['Genesis 35:24-26'] },
    ],
  };
}

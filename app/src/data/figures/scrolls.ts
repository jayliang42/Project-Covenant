// The two picture scrolls and the ten lives of Genesis 5.
import type { Lives, Scroll, Text } from './types.ts';
import { at, dot, ink, thread, wash, type P } from './pen.ts';
import { altar, house, lamb, oak, sheaf, star, tent, thorn } from './motifs.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
const arc = (cx: number, cy: number, r: number, from: number, to: number, n = 9): P[] => Array.from({ length: n }, (_, i): P => { const a = ((from + ((to - from) * i) / (n - 1)) * Math.PI) / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
const wave = (x0: number, x1: number, y: number, high: number, long: number): P[] => Array.from({ length: Math.round(((x1 - x0) / long) * 2) + 1 }, (_, i): P => [x0 + (i * long) / 2, y + (i % 2 ? -high : high * 0.4)]);

// ---------- six acts: the thread comes in at the top (55, 0) and leaves at the bottom (55, 120) ----------
const acts = [
  // Creation: the thread begins as a dot inside the sun, over sea, land and a tree.
  [wash('ochre', arc(55, 32, 17, 0, 330, 10)), ink(arc(55, 32, 17, -80, 280, 14), 1.5),
    ...[200, 235, 270, 305, 340].map((a) => ink(arc(55, 32, 1, a, a, 2).map(([x, y], i): P => [55 + (x - 55) * (i ? 28 : 22), 32 + (y - 32) * (i ? 28 : 22)]), 1.3)),
    wash('water', [[2, 82], [26, 80], [50, 82], [48, 98], [22, 100], [3, 96]]), ink(wave(2, 46, 84, 2, 11), 1.2), ink(wave(6, 44, 92, 1.8, 11), 1),
    ink([[46, 88], [62, 80], [84, 78], [108, 82]], 1.5), at(86, 79, oak(), 0.78), ink([[66, 80], [65, 74]], 1), ink([[69, 80], [71, 73]], 1),
    dot(55, 32, 4.4, 'thread'), thread([[55, 33], [54, 56], [57, 80], [55, 121]])],
  // Fall: the thread knots up and the ground splits.
  [ink([[4, 98], [20, 95], [38, 97], [45, 96]], 1.5), ink([[45, 96], [42, 104], [48, 110]], 1.2), ink([[67, 96], [70, 103], [64, 111]], 1.2), ink([[67, 96], [84, 94], [106, 97]], 1.5),
    at(18, 96, thorn(), 1), at(94, 95, thorn(), 1.15), at(30, 97, thorn(), 0.6), ink([[78, 95], [80, 89], [77, 85]], 1),
    thread([[55, -1], [54, 16], [68, 30], [82, 44], [66, 60], [38, 56], [30, 38], [48, 26], [74, 34], [72, 58], [48, 68], [34, 50], [50, 36], [66, 46], [58, 66], [54, 84], [55, 121]], { w: 3 })],
  // Promise: a tent under the stars of Genesis 15:5.
  [...([[14, 16], [30, 34], [22, 54], [40, 12], [74, 10], [92, 24], [80, 40], [102, 46], [97, 8], [8, 38], [70, 26]] as P[]).map(([x, y], i) => star(x, y, 2.4 + (i % 3))),
    ink([[2, 100], [30, 97], [54, 99], [80, 97], [108, 100]], 1.5), at(80, 98, tent(), 0.96), at(22, 98, altar(), 0.8),
    thread([[55, -1], [58, 22], [50, 46], [44, 70], [50, 96], [55, 121]])],
  // Jesus: the thread runs through the cross, and the stone is rolled away.
  [wash('shade', [[2, 104], [18, 88], [40, 82], [55, 80], [72, 84], [92, 92], [108, 104]]), ink([[2, 103], [18, 89], [40, 82.6], [55, 81]], 1.6), ink([[55, 81], [74, 85], [92, 93], [108, 103]], 1.6),
    ink([[50, 10], [50.4, 48], [49.4, 82]], 1.6), ink([[60, 10], [59.6, 48], [60.4, 82]], 1.6), ink([[50, 10], [60, 10]], 1.5), ink([[30, 26], [49, 25.4]], 1.6), ink([[30, 35], [49, 34.8]], 1.6), ink([[30, 26], [30, 35]], 1.5), ink([[61, 25.4], [80, 26]], 1.6), ink([[61, 34.8], [80, 35]], 1.6), ink([[80, 26], [80, 35]], 1.5),
    wash('paper', [[66, 103], [67, 92], [75, 87], [83, 92], [84, 103]], true, [0, 0]), `<path class="door" d="M68 103C67 92 71 88.6 75.4 88.4C80 88.6 83 92 82.4 103Z"/>`, wash('ochre', arc(96, 96, 8, 0, 330, 10)), ink(arc(96, 96, 8, -60, 300, 12), 1.5),
    thread([[55, -1], [55.6, 30], [54.4, 70], [55, 121]], { w: 3.8 })],
  // The church: the thread divides and goes out to many houses, and joins again.
  [thread([[55, -1], [54, 14], [55, 28]]),
    ...([[14, 62], [35, 72], [76, 72], [97, 62]] as P[]).map(([x, y]) => thread([[55, 26], [55 + (x - 55) * 0.55, 34], [x, y - 14]], { w: 2 }) + thread([[x, y + 2], [55 + (x - 55) * 0.6, 98], [55, 110]], { w: 2 }) + at(x, y, house(), 0.95)),
    thread([[55, 26], [56, 66], [55, 121]])],
  // New creation: the thread closes into a ring round the city, the river and the tree.
  [thread([[55, -1], [54, 8], [46, 14], [24, 26], [12, 54], [22, 86], [52, 103], [86, 90], [99, 58], [86, 25], [56, 13]], { taper: 0.1 }),
    wash('water', [[52, 60], [58, 60], [60, 76], [70, 94], [46, 97], [52, 78]]), ink([[52, 60], [53, 74], [46, 94]], 1.3), ink([[58, 60], [60, 74], [68, 92]], 1.3),
    ink([[27, 60], [27, 44], [37, 44], [37, 34], [47, 34], [47, 26], [62, 26], [62, 34], [73, 34], [73, 44], [84, 44], [84, 60]].flatMap((p, i, all): P[] => (i && i < all.length - 1 ? [p as P, p as P] : [p as P])), { w: 1.4, step: 2 }),
    ink([[24, 60], [54, 61], [87, 60]], 1.6), ink([[50, 60], [50, 50], [55, 46], [60, 50], [60, 60]], 1.3), at(34, 82, oak(), 0.55), at(78, 82, oak(), 0.55),
    ink([[33, 54], [36, 54]], 1), ink([[74, 53], [77, 53]], 1), ink([[53, 32], [56, 32]], 1)],
].map((a) => a.join(''));

export const story = (): Scroll => ({
  id: 'one-story-line', kind: 'scroll', layout: 'beside', w: 110, h: 120,
  title: t('一条线，六幕', 'One line, six acts'),
  lead: t('红线从头走到尾，就是整本圣经的故事。', 'Follow the red line from top to bottom: it is the story of the whole Bible.'),
  scenes: [
    { name: t('创造', 'Creation'), text: t('神造了世界。人按神的形像被造。', 'God makes the world. Humans are made in his image.'), refs: ['Genesis 1-2'], art: acts[0] },
    { name: t('失落', 'Fall'), text: t('人不信任神，自己定善恶。人和神、和自己、和别人、和大地的关系都坏了。', 'Humans stop trusting God and decide good and evil for themselves. Things go wrong with God, within themselves, with each other and with the earth.'), refs: ['Genesis 3-11'], art: acts[1] },
    { name: t('应许与以色列', 'Promise and Israel'), text: t('神呼召亚伯拉罕，应许万族要因他的后裔得福。以色列等候一位君王。', 'God calls Abraham and promises that all families will be blessed through his descendants. Israel waits for a king.'), refs: ['Genesis 12:1-3', 'Genesis 22:18'], art: acts[2] },
    { name: t('耶稣', 'Jesus'), text: t('等候的那一位来了。他死在十字架上，第三天复活。', 'The one they waited for comes. He dies on the cross and rises on the third day.'), refs: ['1 Corinthians 15:3-4'], art: acts[3] },
    { name: t('教会与万国', 'The church and the nations'), text: t('门徒把好消息带到万国。今天跟随耶稣的人就在这一幕里。', 'His followers take the good news to all nations. People who follow Jesus today are in this act.'), refs: ['Acts 1:8'], art: acts[4] },
    { name: t('新创造', 'New creation'), text: t('天地更新，神与人同住，不再有死亡。', 'Heaven and earth are made new. God lives with people, and there is no more death.'), refs: ['Revelation 21:1-4', 'Revelation 22:1-2'], art: acts[5] },
  ],
});

// ---------- five scenes: the thread comes in at the left edge and leaves at the right ----------
const G = 92; // the ground
const tower: P[] = [[126, G], [126, 74], [136, 74], [136, 57], [146, 57], [146, 41], [155, 41], [155, 27], [175, 27]];
const corner = (pts: P[]) => pts.flatMap((p, i): P[] => (i && i < pts.length - 1 ? [p, [p[0] + 0.01, p[1]]] : [p]));
const scenes = [
  // Cain and Abel: two gifts, and a line that breaks between the brothers.
  [thread([[-2, G], [40, G - 2], [96, G + 1], [142, G - 1], [150, G - 5], [146, G + 8]]), thread([[176, G + 9], [172, G - 5], [182, G - 1], [240, G - 3], [322, G]]),
    at(78, G - 22, sheaf(), 0.95), wash('shade', [[54, G - 3], [58, G - 19], [98, G - 20], [102, G - 3]]), ink([[52, G - 3], [57, G - 19], [79, G - 21], [99, G - 19], [104, G - 3]], 1.6), ink([[60, G - 11], [72, G - 12]], 1), ink([[84, G - 9], [96, G - 10]], 1),
    wash('shade', [[218, G - 4], [222, G - 20], [262, G - 21], [266, G - 4]]), ink([[216, G - 4], [221, G - 20], [243, G - 22], [263, G - 20], [268, G - 4]], 1.6), ink([[224, G - 11], [234, G - 12]], 1), ink([[246, G - 12], [259, G - 11]], 1),
    at(241, G - 22, lamb(), 0.95),
    ...([12, 24, 36, 120, 132, 184, 196, 286, 298, 310] as number[]).map((x, i) => ink([[x, G], [x + (i % 2 ? 1 : -1), G - 12], [x + (x > 100 && x < 200 ? (x < 160 ? 9 : -9) : 2), G - 24 - (i % 3) * 3]], 1.1) + ink([[x - 3, G - 15], [x + 0.5, G - 10]], 0.9) + ink([[x + 4, G - 17], [x + 0.6, G - 12]], 0.9))],
  // The flood: the thread is the top of the water, and the ark rides on it.
  [wash('water', [[-6, 62], [60, 66], [130, 62], [200, 66], [270, 62], [330, 64], [330, 112], [-6, 112]], true, [0, 3]),
    wash('ochre', [[112, 62], [114, 40], [208, 38], [212, 60], [196, 70], [126, 71]]), ink([[106, 50], [116, 66], [134, 71], [190, 71], [208, 64], [218, 48]], 1.8), ink([[106, 50], [162, 52], [218, 48]], 1.5), ink([[122, 50], [122, 34], [202, 32], [203, 49]], 1.6), ink([[114, 36], [138, 24], [162, 21], [188, 23], [211, 34]], 1.7), ink([[114, 36], [162, 34.6], [211, 34]], 1.2),
    ink([[154, 50], [154, 40], [170, 39.6], [170, 50]], 1.2), ink([[134, 41], [140, 41]], 1.2), ink([[184, 40.4], [190, 40]], 1.2), ink([[120, 58], [160, 60], [204, 57]], 0.9), ink([[128, 65], [160, 66], [196, 64]], 0.9),
    ...([[10, 14], [36, 30], [60, 8], [84, 26], [22, 44], [68, 46], [238, 10], [262, 30], [288, 12], [308, 36], [246, 48], [284, 50]] as P[]).map(([x, y]) => ink([[x, y], [x - 4, y + 11]], 1.1)),
    thread(wave(-6, 330, 66, 4.4, 24)), ink(wave(4, 318, 80, 3, 21), 1.1), ink(wave(-4, 326, 92, 2.6, 26), 1), ink(wave(20, 300, 103, 2.2, 23), 0.9)],
  // The rainbow: the thread itself is the bow.
  [thread([[-2, G], [34, G - 1], [62, G], ...arc(160, 101, 88, 187, 353, 13), [258, G], [288, G - 1], [322, G]], { w: 4 }),
    ink(arc(160, 100, 76, 188, 352, 15), 1.3), ink(arc(160, 101, 66, 190, 350, 15), 1.2), wash('ochre', [...arc(160, 100, 75, 188, 352, 15), ...arc(160, 101, 67, 350, 190, 15)], false, [0, 0]),
    ink([[78, G + 6], [110, G - 6], [150, G - 16], [186, G - 13], [222, G - 2], [244, G + 6]], 1.6), ink([[128, G - 8], [134, G - 2]], 0.9), ink([[196, G - 8], [204, G]], 0.9),
    at(159, G - 15, altar(), 0.8), at(204, G - 7, oak(), 0.5), at(116, G - 8, lamb(), 0.6),
    ink([[34, 34], [30, 26], [40, 22], [46, 14], [58, 18], [66, 26], [60, 33], [34, 34]], 1.3), ink([[262, 26], [266, 16], [278, 16], [286, 22], [294, 26], [286, 32], [262, 30]], 1.3)],
  // Babel: the thread climbs the tower and then flies apart.
  [wash('ochre', [...tower, [185, 41], [194, 41], [194, 57], [204, 57], [204, 74], [214, 74], [214, G]], false),
    ...([[136, 74, 204], [146, 57, 194], [155, 41, 185]]).map(([a, y, b]) => ink([[a - 2, y], [(a + b) / 2, y + 0.6], [b + 2, y - 0.2]], 1.4)),
    ink([[175, 27], [175, 41]], 1.5), ink([[185, 41], [185, 41.2], [194, 41.4], [194, 57]], 1.5), ink([[194, 57], [204, 57.2], [204, 74]], 1.5), ink([[204, 74], [214, 74.2], [214, G]], 1.5),
    ...([[133, 83], [150, 81], [166, 84], [184, 81], [202, 84], [144, 66], [162, 65], [180, 67], [154, 50], [172, 49], [165, 34]] as P[]).map(([x, y]) => ink([[x - 4, y], [x + 4, y - 0.4]], 0.9)),
    thread(corner([[-2, G], [60, G - 1.5], [126, G]])), thread(corner(tower.slice(0, 9)), { w: 3, step: 2 }),
    thread([[174, 27], [190, 12], [214, 14], [232, 6]], { w: 2.4 }), thread([[176, 27], [204, 26], [236, 34], [262, 22], [300, 26]], { w: 2.4 }), thread([[176, 28], [214, 44], [246, 52], [284, 48], [312, 56]], { w: 2.4 }), thread([[205, 57], [236, 70], [268, 72], [306, 80]], { w: 2.2 }), thread([[214, 78], [244, 90], [284, G], [322, G - 2]], { w: 3 }),
    ink([[84, G - 3], [84, G - 14], [92, G - 14], [92, G - 3]], 1.2), ink([[93, G - 3], [93, G - 9], [101, G - 9], [101, G - 3]], 1.2), ink([[70, G - 3], [70, G - 8], [78, G - 8], [78, G - 3]], 1.2)],
  // Abraham: one strand goes on, and turns into the outline of a tent.
  [...([[20, 20], [52, 38], [84, 16], [118, 30], [150, 14], [262, 18], [286, 40], [304, 14], [232, 12], [34, 56], [106, 52]] as P[]).map(([x, y], i) => star(x, y, 2.6 + (i % 3))),
    wash('shade', [[150, G], [172, 62], [204, 46], [236, 62], [260, G]], false), thread([[-2, G - 2], [60, G - 1], [120, G + 1], [148, G - 1], [170, 64], [203, 46], [236, 63], [262, G - 1], [290, G], [322, G - 1]], { w: 3.8 }),
    ink([[203, 38], [203, 66], [204, G]], 1.6), ink([[203, 50], [190, 72], [186, G]], 1.4), ink([[204, 50], [216, 72], [221, G]], 1.4), ink([[172, 66], [168, 80], [160, G]], 1), ink([[235, 66], [240, 80], [249, G]], 1),
    at(288, G - 1, oak(), 0.95)],
].map((a) => a.join(''));

export const spread = (): Scroll => ({
  id: 'cain-to-babel', kind: 'scroll', layout: 'under', w: 320, h: 108,
  title: t('从该隐到巴别', 'From Cain to Babel'),
  lead: t('五个场景，按经文的次序。红线到巴别塔散开，又从一个家庭接着往前走。', 'Five scenes in the order of the text. The red line flies apart at Babel and goes on with one family.'),
  scenes: [
    { name: t('该隐和亚伯', 'Cain and Abel'), text: t('兄弟两人都献上供物。该隐大大地发怒，在田间杀了弟弟。神立了记号保护该隐。', 'Both brothers bring a gift. Cain is very angry and kills his brother in the field. God puts a mark on Cain to protect him.'), refs: ['Genesis 4:3-8', 'Genesis 4:15'], art: scenes[0] },
    { name: t('洪水', 'The flood'), text: t('地上满了罪恶，神心中忧伤。挪亚一家和各样的动物进了方舟。', 'The earth is full of evil, and God is grieved. Noah’s family and every kind of animal go into the ark.'), refs: ['Genesis 6:5-8', 'Genesis 7:13-18'], art: scenes[1] },
    { name: t('虹的约', 'The covenant of the rainbow'), text: t('神和一切活物立约，水不再毁坏一切有血肉的物。', 'God makes a covenant with every living creature. A flood will never again destroy all flesh.'), refs: ['Genesis 8:20', 'Genesis 9:13-15'], art: scenes[2] },
    { name: t('巴别塔', 'The tower of Babel'), text: t('人要造塔传扬自己的名。神变乱他们的言语，使他们分散在全地上。', 'People build a tower to make a name for themselves. God confuses their language and scatters them over the earth.'), refs: ['Genesis 11:4', 'Genesis 11:7-9'], art: scenes[3] },
    { name: t('亚伯兰', 'Abram'), text: t('神呼召一个人，说要叫他的名为大，地上的万族都要因他得福。', 'God calls one man. He says he will make his name great and that all the families of the earth will be blessed through him.'), refs: ['Genesis 12:1-3'], art: scenes[4] },
  ],
});

// ---------- ten lives ----------
const DIED = t('就死了', 'then he died');
const life = (zh: string, en: string, years: number, sonAt: number, sonZh: string, sonEn: string, ref: string) => ({ name: t(zh, en), years, sonAt, son: t(`${sonAt} 岁生${sonZh}`, `at ${sonAt}, father of ${sonEn}`), end: DIED, refs: [ref] });
export const lives = (): Lives => ({
  id: 'enoch-generations', kind: 'lives', max: 969,
  title: t('从亚当到挪亚，十代人', 'Ten generations, Adam to Noah'),
  lead: t('每条线是一个人的一生，线越长，年岁越大。竖线停在“就死了”。以诺的线没有停住。', 'Each line is one life. A longer line means more years. The bar at the end is where “he died.” Enoch’s line has no bar.'),
  note: t('线上的圆点是下一个名字出生的年岁。挪亚的圆点是五百岁，圣经在那里写他生了三个儿子。数字照创世记 5 章的写法；基督徒对这些年岁有不同的理解。挪亚的总年岁在创世记 9:29。', 'The dot on each line marks the age at which the next person was born. Noah’s dot stands at 500, where the Bible names his three sons. The numbers are the ones Genesis 5 gives, and Christians understand them in different ways. Noah’s total comes from Genesis 9:29.'),
  lives: [
    life('亚当', 'Adam', 930, 130, '塞特', 'Seth', 'Genesis 5:3-5'),
    life('塞特', 'Seth', 912, 105, '以挪士', 'Enosh', 'Genesis 5:6-8'),
    life('以挪士', 'Enosh', 905, 90, '该南', 'Kenan', 'Genesis 5:9-11'),
    life('该南', 'Kenan', 910, 70, '玛勒列', 'Mahalalel', 'Genesis 5:12-14'),
    life('玛勒列', 'Mahalalel', 895, 65, '雅列', 'Jared', 'Genesis 5:15-17'),
    life('雅列', 'Jared', 962, 162, '以诺', 'Enoch', 'Genesis 5:18-20'),
    { ...life('以诺', 'Enoch', 365, 65, '玛土撒拉', 'Methuselah', 'Genesis 5:21-24'), end: t('与神同行，神将他取去', 'he walked with God, and God took him'), taken: true },
    life('玛土撒拉', 'Methuselah', 969, 187, '拉麦', 'Lamech', 'Genesis 5:25-27'),
    life('拉麦', 'Lamech', 777, 182, '挪亚', 'Noah', 'Genesis 5:28-31'),
    { ...life('挪亚', 'Noah', 950, 500, '闪、含、雅弗', 'Shem, Ham, Japheth', 'Genesis 5:32'), son: t('500 岁生闪、含、雅弗', 'at 500, father of Shem, Ham and Japheth'), refs: ['Genesis 5:32', 'Genesis 9:29'] },
  ],
});
/** Pen lines for the lives, drawn once and stretched to the length of each life. */
export const lifeLine = (i: number) => ink([[0, 7], [60 + i * 9, 6.2 + (i % 3) * 0.6], [170, 7.6 - (i % 2)], [300, 7]], { w: 2.4, taper: 0.15, step: 8 });
export const takenLine = () => thread([[0, 7], [80, 6.6], [190, 7.6], [300, 7]], { w: 3.6, taper: 0, step: 8 });
export const takenRise = () => thread([[0, 49], [14, 48.6], [30, 43], [42, 30], [50, 14], [64, 5], [70, 1]], { w: 3.6, taper: 0.5 });
export const lifeEnd = () => ink([[2, 1], [2.4, 7], [1.8, 13]], { w: 2.6, taper: 0.2 });

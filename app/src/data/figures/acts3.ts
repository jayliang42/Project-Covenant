// Three drawings for the unit story-kings in which the reader does something: climb the crag at Michmash,
// lay out what Goliath and David carry, and read down the speeches of Job until God answers.
// God is never drawn. People have no faces.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, curve, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { BODY, again, armed, edges, flip, oval, person, solid, spread, store } from './acts-kit.ts';

const t = (zh: string, en: string): Text => ({ zh, en });

// ==================== the pass of Michmash ====================
/** On the rock, facing right: one arm up, one knee up. */
const climber = () => [
  solid([[-5, 1], [-5, -7], [-2, -17], [2, -22.4], [8, -22], [9, -15], [6, -6], [4, 1]]), dot(8.4, -28, 3.6),
  ink([[5, -20], [12, -28], [16, -39]], { w: 3, taper: 0.1 }), ink([[7, -18], [13, -15], [18, -20]], { w: 2.8, taper: 0.1 }),
  ink([[2, -3], [11, -8], [12, 0], [16, 1.6]], { w: 3.8, taper: 0.1 }), ink([[-2, -2], [-1, 8], [1, 17], [6, 18.6]], { w: 3.8, taper: 0.1 }),
].join('');
/** The one who carries the armor: a pack on his back. */
const pack = () => wash('ochre', oval(-6.6, -14, 5, 7, 0, 320, 9), true, [0, 0]) + ink(oval(-6.6, -14, 5, 7, 0, 330, 10), 1.3) + ink([[-11, -1], [-3, -32]], { w: 1.4, taper: 0.1 });

export function michmash(): Sheet {
  const far: P[] = [[-4, 96], [18, 82], [40, 74], [58, 56], [72, 44], [84, 52], [88, 74], [97, 92], [96, 118], [106, 138], [108, 166], [118, 188], [122, 214], [130, 238]];
  const near: P[] = [[324, 62], [296, 60], [268, 58], [246, 50], [230, 52], [222, 66], [226, 82], [214, 98], [217, 118], [204, 136], [207, 156], [195, 174], [198, 194], [186, 212], [184, 238]];
  /** Cracks in the rock, running back from its edge. */
  const cracks = (line: P[], back: 1 | -1) => line.slice(3, -1).map(([x, y], i) => ink([[x + back * 5, y + 5], [x + back * (15 + (i % 3) * 7), y + 10], [x + back * (20 + (i % 3) * 9), y + 22]], 1.1) + (i % 2 ? ink([[x + back * 34, y + 14], [x + back * 46, y + 20], [x + back * 48, y + 32]], 1) : '')).join('');
  // Three places to hold on. The one who follows takes the same holds, so on paper he stands in for the first.
  const on = (k: number, who: string) => at([176, 193, 203][k], [215, 161, 107][k], who, 1.1);
  const mate = climber() + pack();
  /** The road up lies on the edge of the rock. */
  const up = (from: number, to: number) => near.filter(([, y]) => y <= from && y >= to).reverse();
  const wait = (gone: string, art: string) => `<g data-gone="${gone}">${art}</g>`;
  const art = [
    wash('shade', [...far, [-4, 238]], false, [0, 0]), wash('ochre', [...near, [324, 238]], false, [0, 0]),
    edges(far, 2), edges(near, 2), cracks(far, -1), cracks(near, 1), ink([[-4, 239], [60, 241], [160, 240], [250, 241], [324, 239]], 1.7),
    ...[[120, 250], [150, 253], [206, 250], [238, 254], [90, 254]].map(([x, y]) => ink([[x, y], [x + 7, y - 2], [x + 12, y + 1]], 1)),
    // The garrison: men on the height.
    ...[[262, 57], [277, 59], [292, 60], [308, 61]].map(([x, y], i) => at(x, y, armed(), 1.1 + (i % 2) * 0.1)),
    // The road comes round the first crag to the foot of the other.
    thread([[-4, 226], [24, 232], [70, 246], [120, 244], [160, 242], [184, 238]], { w: 3.4 }),
    `<g data-gone="4">${at(146, 241, person(), 1.25)}</g><g data-gone="6">${at(122, 241, person() + pack(), 1.2)}</g>`,
    step(2, `<g data-gone="3">${ink([[108, 204], [134, 203], [162, 204]], { w: 3, taper: 0.1 })}</g>`),
    step(3, `<g data-gone="4">${stitches([[176, 226], [177, 196], [186, 164], [194, 138], [204, 108], [212, 66]], 2.6, 7, 6)}${arrow([[204, 108], [212, 66], [214, 58]], 0.9, 11)}</g>`),
    step(4, thread(up(238, 170), { w: 3.6, taper: 0.1 }) + wait('5', on(0, climber()))),
    step(5, thread(up(180, 117), { w: 3.6, taper: 0.1 }) + wait('6', on(1, climber()))),
    step(6, thread(up(120, 80), { w: 3.6, taper: 0.1 }) + wait('7', on(2, climber()) + on(0, mate))),
    step(7, thread([...up(84, 51), [238, 49]], { w: 3.6, taper: 0.2 }) + at(236, 50, person(), 1.25) + on(1, mate)),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, ...facts: number[]): Label => ({ x, y, text: t(zh, en), side: 'c', bare: true, facts });
  return {
    id: 'michmash-pass', kind: 'sheet', w: 320, h: 262, whole: true, asks: true, art,
    labels: [
      word(78, 60, '山峰', 'a crag', 1), word(142, 220, '在下面等', 'waiting below', 2), word(196, 150, '往上的路', 'the way up', 3),
      word(186, 196, '手', 'hands', 4), word(196, 150, '脚', 'feet', 5), word(180, 190, '拿兵器的人', 'the armor bearer', 6), word(232, 40, '上面', 'the top', 7),
      { x: 32, y: 172, text: t('朝迦巴', 'towards Geba'), side: 'c', kind: 'note', narrow: true }, { x: 281, y: 172, text: t('朝密抹', 'towards Michmash'), side: 'c', kind: 'note', narrow: true },
    ],
    walk: t('跟着他们爬上去', 'Climb with them'),
    title: t('两座山峰中间', 'Between two crags'),
    lead: t('约拿单和替他拿兵器的少年人，要过到非利士人的防营那里去。防营在上面。', 'Jonathan and the young man who carries his armor want to go over to the Philistine garrison. It is up above.'),
    note: t('经文没有写山峰有多高，也没有说明哪个名字是哪一座。图上的样子是示意。“用手用脚”出自希伯来文，和合本只写“爬上去”（撒上 14:13）。', 'The text does not say how high the crags were, or which name belongs to which. The drawing only gives an idea. “On his hands and on his feet” is in the Hebrew text; the Chinese Union Version says only that he climbed (1 Samuel 14:13).'),
    facts: [
      { name: t('播薛和西尼', 'Bozez and Seneh'), text: t('隘口两边各有一个山峰，叫播薛和西尼。北边的与密抹相对，南边的与迦巴相对。', 'A crag stands on each side of the pass: Bozez and Seneh. The one on the north faces Michmash, the one on the south Geba.'), refs: ['1 Samuel 14:4-5'], ask: t('看隘口', 'Look at the pass'), mark: '∧' },
      { name: t('不上去', 'Stay below'), text: t('约拿单先定一个记号。防兵若说：“你们站住，等我们到你们那里去”，他们就不上去。', 'Jonathan sets a sign. If the men say, “Wait until we come to you!” the two will not go up.'), refs: ['1 Samuel 14:8-9'], ask: t('怎样定记号？', 'What is the sign?'), mark: '‖' },
      { name: t('上去', 'Go up'), text: t('防兵若说：“你们上到我们这里来”，他们就上去。那就表示耶和华把敌人交在他们手里了。', 'If the men say, “Come up to us!” they will go up. It will mean that Yahweh has given the enemy into their hand.'), refs: ['1 Samuel 14:10'], ask: t('另一句呢？', 'The other answer?'), mark: '↑' },
      { name: t('用手', 'Hands'), text: t('防兵叫他们上去。约拿单就往上爬，用手攀。', 'The men call them up. So Jonathan climbs, and he uses his hands.'), refs: ['1 Samuel 14:12-13'], ask: t('用手攀', 'Reach up'), mark: '·' },
      { name: t('用脚', 'Feet'), text: t('他也用脚蹬。', 'He uses his feet too.'), refs: ['1 Samuel 14:13'], ask: t('用脚蹬', 'Push up'), mark: '·' },
      { name: t('两个人', 'The two of them'), text: t('拿兵器的人跟随他。他说过：“我必跟随你，与你同心。”', 'His armor bearer comes after him. He had said, “I am with you according to your heart.”'), refs: ['1 Samuel 14:13', '1 Samuel 14:7'], ask: t('回头看', 'Look back'), mark: '·' },
      { name: t('到了上面', 'At the top'), text: t('约拿单到了防营，拿兵器的人在他后面。', 'Jonathan reaches the garrison, and his armor bearer is behind him.'), refs: ['1 Samuel 14:13'], ask: t('再往上', 'Higher'), mark: '·' },
    ],
  };
}

// ==================== what Goliath and David carry ====================
/** A cubit in drawing units: Goliath is six and a half of them, with a span as half a cubit. */
export const CUBIT = 32;
const giant = () => [
  // Legs, tunic, arms, neck and head.
  ink([[-13, -84], [-17, -48], [-19, -4]], { w: 15, taper: 0.05 }), ink([[13, -84], [17, -48], [18, -4]], { w: 15, taper: 0.05 }),
  solid([[-26, -2], [-12, -4], [-8, 1], [-30, 1]]), solid([[11, -4], [22, -4], [34, 1], [10, 1]]),
  solid([[-27, -72], [-26, -120], [-30, -164], [-12, -172], [12, -172], [30, -164], [26, -120], [27, -72], [0, -69]]),
  ink([[-28, -160], [-41, -132], [-38, -106]], { w: 12, taper: 0.1 }) + dot(-37.4, -101, 7), ink([[28, -160], [43, -136], [50, -112]], { w: 12, taper: 0.1 }),
  ink([[0, -170], [0, -182]], { w: 13, taper: 0 }), solid(oval(0, -193, 11, 14, 0, 330, 12)),
].join('');
/** Rows of small scales on a shirt between two heights. */
const scales = (half: number, top: number, bottom: number, size: number) => Array.from({ length: Math.floor((bottom - top) / size) }, (_, r) => {
  const y = top + r * size;
  const n = Math.floor((half * 2) / size);
  return Array.from({ length: n + (r % 2) }, (_, i) => { const x = -((n + (r % 2) - 1) * size) / 2 + i * size; return ink([[x - size / 2, y], [x, y + size * 0.72], [x + size / 2, y]], { w: 1, step: 4 }); }).join('');
}).join('');
const mail = (k = 1, size = 9) => { const s = (p: P[]) => p.map(([x, y]): P => [x * k, y * k]); const shirt = s([[-30, -78], [-28, -120], [-33, -163], [-14, -174], [0, -169], [14, -174], [33, -163], [28, -120], [30, -78]]); return wash('ochre', shirt, false, [0, 0]) + edges([...shirt, shirt[0]], 1.7) + scales(24 * k, -160 * k, -84 * k, size); };
const helmet = (k = 1) => { const s = (p: P[]) => p.map(([x, y]): P => [x * k, y * k]); return wash('ochre', s([[-13, -188], [-14, -202], [0, -213], [14, -202], [13, -188], [0, -194]]), true, [0, 0]) + ink(s([[-13, -186], [-14.6, -202], [0, -213.6], [14.6, -202], [13, -186]]), 1.8) + ink(s([[-14, -190], [0, -195], [14, -190]]), 1.6); };
/** A man of common size, about 118 units high, facing left. */
const man = () => [
  ink([[-6, -48], [-9, -26], [-11, -2]], { w: 8, taper: 0.05 }), ink([[6, -48], [9, -26], [10, -2]], { w: 8, taper: 0.05 }), solid([[-19, 0.6], [-14, -4], [-6, -4], [-6, 0.6]]), solid([[2, 0.6], [6, -4], [14, -4], [14, 0.6]]),
  solid([[-16, -36], [-14, -66], [-16, -92], [-6, -98], [6, -98], [16, -92], [14, -66], [17, -36], [0, -33]]), ink([[0, -96], [0, -104]], { w: 7, taper: 0 }), solid(oval(0, -110, 6.6, 8.4, 0, 330, 12)),
].join('');
const arm = (pts: P[]) => ink(pts, { w: 7, taper: 0.1 });

export function gear(): Sheet {
  const G = 246;
  const [gx, sx, ax, dx] = [70, 151, 212, 276];
  const top = G - CUBIT * 6.5;
  const ruler = ink([[9, G], [9, G - 100], [9, top]], { w: 1.4, taper: 0 }) + Array.from({ length: 7 }, (_, i) => ink([[5, G - CUBIT * i], [15, G - CUBIT * i]], { w: 1.4, taper: 0 })).join('') + ink([[5, top], [15, top]], { w: 1.8, taper: 0 }) + stitchesInk([[15, top], [gx - 12, top]]);
  const spear = ink([[122, G], [121, G - 110], [120, 32]], { w: 5.4, taper: 0 }) + wash('shade', [[120, 0], [128, 18], [123, 36], [117, 36], [112, 18]], false, [0, 0]) + edges([[117, 36], [112, 18], [120, 0], [128, 18], [123, 36], [117, 36]], 1.7) + ink([[120, 6], [120, 34]], 1) + solid(oval(121.4, 134, 6, 5, 0, 330, 9));
  const javelin = wash('ochre', [[-34, -170], [-28, -178], [20, -118], [14, -112]], false, [0, 0]) + ink([[-46, -196], [-20, -162]], { w: 2.4, taper: 0.1 }) + solid([[-46, -196], [-53, -211], [-39, -202]], 'wash ochre') + edges([[-46, -194], [-53, -211], [-39, -202], [-46, -194]], 1.4);
  const greave = (x: number) => { const p: P[] = [[x - 9, -50], [x, -55], [x + 9, -50], [x + 8, -12], [x - 7, -12]]; return wash('ochre', p, false, [0, 0]) + edges([...p, p[0]], 1.6) + ink([[x, -52], [x + 0.6, -14]], 0.9); };
  const shield = wash('ochre', oval(0, -66, 24, 46, 0, 340, 16), true, [0, 0]) + ink(oval(0, -66, 24, 46, 0, 340, 16), { w: 2, closed: true }) + ink(oval(0, -66, 18, 38, 0, 340, 14), { w: 1, closed: true }) + solid(oval(0, -66, 5, 6, 0, 320, 9));
  const small = 0.565;
  const stones = [[-6, 0], [0, 1.4], [6, 0], [-3, -4.4], [3.4, -4.2]].map(([x, y]) => wash('paper', oval(x, y, 3.5, 2.7, 0, 320, 8), true, [0, 0]) + ink(oval(x, y, 3.5, 2.7, 0, 330, 9), 1)).join('');
  const bag = wash('ochre', [[-10, -14], [10, -14], [12, 0], [6, 7], [-6, 7], [-12, 0]], true, [0, 0]) + ink([[-10, -14], [-12, 0], [-6, 7], [6, 7], [12, 0], [10, -14]], 1.5) + ink([[-11, -14], [0, -12.4], [11, -14]], 1.6);
  const art = [
    ink([[-4, G + 1], [80, G + 2.4], [170, G + 1], [250, G + 2.6], [324, G + 1]], 1.7),
    step(1, ruler),
    // The javelin is behind his shoulders, so it is drawn first.
    step(3, at(gx, G, javelin)), at(gx, G, giant()),
    step(2, at(gx, G, mail() + helmet())), step(3, at(gx, G, greave(-18) + greave(17.6))),
    step(4, spear),
    step(5, at(sx, G, man() + arm([[12, -88], [16, -70], [6, -60]])) + at(sx + 14, G, shield)),
    // David in Saul’s armor; then the armor on the ground; then David as he goes.
    step(6, `<g data-gone="7">${at(ax, G, man() + arm([[-14, -88], [-22, -72], [-20, -54]]) + arm([[14, -88], [22, -72], [18, -54]]) + mail(small, 7) + helmet(small * 1.02) + ink([[17, -52], [23, -30], [28, -8]], { w: 4, taper: 0.1 }) + ink([[11, -54], [23, -57]], 2.4))}</g>`),
    step(7, at(ax + 1, G, wash('ochre', [[-25, 0], [-21, -14], [-6, -19], [12, -17], [23, -8], [25, 0]]) + ink([[-26, 0], [-21, -14], [-6, -19.6], [12, -17.6], [23, -8], [26, 0]], 1.7) + scales(16, -13, 0, 7) + at(9, 99, helmet(0.56)) + ink([[-31, 1], [-8, -4], [22, -26]], { w: 3.4, taper: 0.1 }) + ink([[11, -26], [18, -16]], 2.2))),
    step(8, at(dx, G, man() + arm([[-14, -88], [-25, -74], [-29, -62]]) + ink([[-31, 0], [-29.4, -60], [-31, -122]], { w: 3.2, taper: 0.1 }) + ink([[-14, -94], [2, -70], [15, -48]], 2) + at(17, -42, bag) + at(17, -58, stones, 0.9))),
    step(9, at(dx, G, arm([[14, -88], [25, -76], [27, -92]])) + thread([[dx + 27, G - 94], [dx + 33, G - 74], [dx + 34, G - 50], [dx + 29, G - 34], [dx + 24.6, G - 46], [dx + 25, G - 72], [dx + 27, G - 92]], { w: 2.8, taper: 0.1 }) + solid(oval(dx + 29.4, G - 35, 5.6, 4, 0, 320, 9), 'thread')),
  ].join('');
  const knot = (x: number, y: number, n: number, zh: string, en: string): Label => ({ x, y, text: t(zh, en), side: 'c', knot: true, bare: true, facts: [n] });
  return {
    id: 'goliath-gear', kind: 'sheet', w: 320, h: 256, whole: true, asks: true, art,
    labels: [
      knot(28, 26, 1, '身高', 'height'), knot(gx + 26, 62, 2, '铜盔和铠甲', 'helmet and coat of mail'), knot(gx, 218, 3, '铜护膝和铜戟', 'shin armor and javelin'), knot(138, 22, 4, '枪', 'spear'), knot(sx + 14, 116, 5, '拿盾牌的人', 'the shield bearer'),
      knot(ax, 112, 6, '扫罗的战衣', 'Saul’s armor'), knot(ax - 14, 212, 7, '摘脱了', 'taken off'), knot(dx - 30, 112, 8, '杖和石子', 'staff and stones'), knot(dx + 28, 134, 9, '机弦', 'the sling'),
    ],
    walk: t('看他们带着什么', 'See what they carry'),
    title: t('两个人带的东西', 'What the two men carry'),
    lead: t('歌利亚带着什么？大卫带着什么？一样一样来看。', 'What does Goliath carry? What does David carry? Look at one thing after another.'),
    note: t('图照希伯来文的“六肘零一虎口”画。希腊文译本、一份昆兰抄本和约瑟夫写的是四肘零一虎口（见 NET 圣经的脚注）。舍客勒的重量不能准确换算。NIV 圣经的脚注把铠甲算作约 58 公斤，枪头约 6.9 公斤。别人的身高，经文没有写。歌利亚还有一把刀，经文后面才提到（撒上 17:45、51）。', 'The drawing follows the Hebrew text, “six cubits and a span.” The old Greek translation, a scroll from Qumran and Josephus have four cubits and a span (see the footnote in the NET Bible). Shekels cannot be converted exactly. The footnotes of the NIV make the coat about 58 kg and the spear’s head about 6.9 kg. The text does not give the height of the others. Goliath also has a sword, which the text mentions later (1 Samuel 17:45, 51).'),
    facts: [
      { name: t('歌利亚', 'Goliath'), text: t('歌利亚是迦特人，从非利士营中出来讨战。他身高六肘零一虎口。', 'Goliath of Gath comes out of the Philistine camp as their champion. He is six cubits and a span tall.'), refs: ['1 Samuel 17:4'], ask: t('他有多高？', 'How tall is he?') },
      { name: t('铜盔和铠甲', 'Helmet and coat of mail'), text: t('他头戴铜盔，身穿铠甲。甲重五千舍客勒。', 'He has a bronze helmet and a coat of mail. The coat weighs five thousand shekels.'), refs: ['1 Samuel 17:5'], ask: t('他穿什么？', 'What does he wear?') },
      { name: t('铜护膝和铜戟', 'Shin armor and javelin'), text: t('他腿上有铜护膝，两肩之中背负铜戟。', 'He has bronze armor on his shins and a bronze javelin between his shoulders.'), refs: ['1 Samuel 17:6'], ask: t('还有呢？', 'What else?') },
      { name: t('枪', 'Spear'), text: t('枪杆粗如织布的机轴，铁枪头重六百舍客勒。', 'The staff of his spear is like a weaver’s beam. Its iron head weighs six hundred shekels.'), refs: ['1 Samuel 17:7'], ask: t('还有呢？', 'What else?') },
      { name: t('盾牌', 'Shield'), text: t('有一个拿盾牌的人在他前面走。', 'A man goes in front of him and carries his shield.'), refs: ['1 Samuel 17:7'], ask: t('还有呢？', 'What else?') },
      { name: t('扫罗的战衣', 'Saul’s armor'), text: t('扫罗把自己的战衣给大卫穿上，又给他铜盔和铠甲。大卫把刀跨在战衣外。', 'Saul dresses David in his own clothing, with a bronze helmet and a coat of mail. David straps a sword on over it.'), refs: ['1 Samuel 17:38-39'], ask: t('大卫呢？', 'And David?') },
      { name: t('都摘脱了', 'All taken off'), text: t('大卫没有穿惯，穿着不能走。他就摘脱了。', 'David has not tested them and can’t go in them. He takes them off.'), refs: ['1 Samuel 17:39'], ask: t('能走吗？', 'Can he walk?') },
      { name: t('杖和五块石子', 'A staff and five stones'), text: t('他手中拿杖。他在溪中挑选五块光滑石子，放在牧人的囊里。', 'He takes his staff. He chooses five smooth stones from the brook and puts them in his shepherd’s bag.'), refs: ['1 Samuel 17:40'], ask: t('他拿什么？', 'What does he take?') },
      { name: t('机弦', 'A sling'), text: t('他手中拿着甩石的机弦，去迎那非利士人。', 'With his sling in his hand he goes to meet the Philistine.'), refs: ['1 Samuel 17:40'], ask: t('还有呢？', 'What else?') },
    ],
  };
}
/** A thin broken line in ink. */
function stitchesInk(pts: P[]) { const line = curve(pts, false, 6); return line.slice(0, -1).filter((_, i) => i % 2 === 0).map(([x, y]) => ink([[x, y], [x + 5, y]], { w: 1.1, taper: 0 })).join(''); }

// ==================== the rounds of Job ====================
/** Verses in each chapter of Job. */
const VERSES = [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 30, 24, 34, 17];
/** One line of writing stands for this many verses. */
export const PER_LINE = 4;
type Who = 'eliphaz' | 'bildad' | 'zophar' | 'job' | 'elihu' | 'poem';
/** Who speaks in which chapters. `fact` is the stop on the drawing. */
export const SPEECHES: { who: Who; from: number; to: number; fact: number }[] = [
  { who: 'job', from: 3, to: 3, fact: 2 },
  { who: 'eliphaz', from: 4, to: 5, fact: 3 }, { who: 'job', from: 6, to: 7, fact: 3 }, { who: 'bildad', from: 8, to: 8, fact: 3 }, { who: 'job', from: 9, to: 10, fact: 3 }, { who: 'zophar', from: 11, to: 11, fact: 3 }, { who: 'job', from: 12, to: 14, fact: 3 },
  { who: 'eliphaz', from: 15, to: 15, fact: 4 }, { who: 'job', from: 16, to: 17, fact: 4 }, { who: 'bildad', from: 18, to: 18, fact: 4 }, { who: 'job', from: 19, to: 19, fact: 4 }, { who: 'zophar', from: 20, to: 20, fact: 4 }, { who: 'job', from: 21, to: 21, fact: 4 },
  { who: 'eliphaz', from: 22, to: 22, fact: 5 }, { who: 'job', from: 23, to: 24, fact: 5 }, { who: 'bildad', from: 25, to: 25, fact: 5 }, { who: 'job', from: 26, to: 27, fact: 5 },
  { who: 'poem', from: 28, to: 28, fact: 6 }, { who: 'job', from: 29, to: 31, fact: 7 }, { who: 'elihu', from: 32, to: 37, fact: 8 },
];
const NAMES: Record<Who, Text> = { eliphaz: t('以利法', 'Eliphaz'), bildad: t('比勒达', 'Bildad'), zophar: t('琐法', 'Zophar'), job: t('约伯', 'Job'), elihu: t('以利户', 'Elihu'), poem: t('智慧的诗', 'On wisdom') };
export const linesOf = (from: number, to: number) => Math.round(VERSES.slice(from - 1, to).reduce((a, b) => a + b, 0) / PER_LINE);

/** Sitting on the ground, facing right. */
const sitting = () => solid([[-8, 0], [-8, -8], [-5, -15], [0, -17], [3, -13], [4, -7], [12, -9], [14, -1], [15, 0], [3, 1]]) + dot(0.6, -20.6, 3.1);
const ashes = () => wash('shade', [[-17, 1], [-11, -4], [2, -6], [14, -4], [20, 1]], true, [0, 0]) + ink([[-18, 1.4], [-10, -3.4], [2, -5.4], [14, -3.6], [21, 1.4]], 1.2);

export function job(): Sheet {
  const LINE = 4.8;
  const W = 112;
  /** Writing that nobody can read: words of uneven length on one line. */
  const writing = (k: number) => { let x = 0; let i = k * 5; const out: string[] = []; while (x < W - 5) { const w = Math.min(W - x, 5 + ((i * 37 + k * 11) % 13)); out.push(ink([[x, 0], [x + w * 0.35, i % 3 ? -0.9 : 0.7], [x + w * 0.7, i % 2 ? 0.8 : -0.5], [x + w, 0]], { w: 1.35, step: 6 })); x += w + 3.2; i++; } return out.join(''); };
  const labels: Label[] = [];
  const mark = (fact: number, y: number, knot: string, zh: string, en: string) => labels.push({ x: 160, y, text: t(zh, en), side: 'c', knot, bare: true, facts: [fact] });
  const parts: string[] = [];
  const road: Record<number, P[]> = {};
  const range = (a: number, b: number) => (a === b ? `${a}` : `${a}–${b}`);

  // The opening: Job on the ground, and three friends who sit with him and say nothing.
  mark(1, 14, '1–2', '开头', 'the opening');
  parts.push(at(214, 84, ashes() + flip(sitting()), 1.7) + ink([[30, 88], [140, 90], [260, 88]], 1.4) + step(1, [[60, 85], [92, 88], [124, 84]].map(([x, y]) => at(x, y, sitting(), 1.45)).join('')));
  road[1] = [[160, 4], [160, 40], [166, 70], [160, 108]];

  let y = 122;
  let fact = 1;
  const first: Record<number, number> = {};
  const titles: Record<number, [string, string, string]> = { 2: ['3', '约伯开口', 'Job speaks'], 3: ['4–14', '第一轮', 'the first round'], 4: ['15–21', '第二轮', 'the second round'], 5: ['22–27', '第三轮', 'the third round'], 6: ['28', '智慧的诗', 'the poem on wisdom'], 7: ['29–31', '约伯', 'Job'], 8: ['32–37', '以利户', 'Elihu'] };
  for (const s of SPEECHES) {
    if (s.fact !== fact) { fact = s.fact; if (fact > 2) y += 8; first[fact] = y; mark(fact, y, ...titles[fact]); y += 20; }
    const n = linesOf(s.from, s.to);
    const side = s.who === 'job' ? 'r' : s.who === 'poem' ? 'c' : 'l';
    const x = side === 'l' ? 38 : side === 'r' ? 170 : 104;
    const lines = Array.from({ length: n }, (_, i) => again(`a3-w${(i * 3 + s.from) % 7}`, x, y + 4 + i * LINE)).join('');
    const who = side === 'c' ? '' : side === 'l' ? again(s.who === 'elihu' ? 'a3-up' : 'a3-sit', 18, y + 26, 1.05) : again('a3-job', 300, y + 26, 1.05);
    parts.push(step(s.fact, lines + who));
    if (side === 'c') labels.push({ x: 160, y: y - 42, text: NAMES.poem, side: 'c', bare: true, facts: [s.fact] });
    else labels.push({ x: side === 'l' ? 174 : 146, y: y + 16, text: t(`${NAMES[s.who].zh} ${range(s.from, s.to)}`, `${NAMES[s.who].en} ${range(s.from, s.to)}`), side: side === 'l' ? 'r' : 'l', kind: 'note', facts: [s.fact] });
    y += Math.max(side === 'l' ? 50 : 32, n * LINE + 4) + (side === 'l' ? 7 : 13);
  }
  // The thread goes down between the speakers and leans towards the one who is silent.
  for (let f = 2; f <= 8; f++) { const [a, b] = [f === 2 ? 108 : first[f], f === 8 ? y + 8 : first[f + 1]]; const n = Math.max(2, Math.round((b - a) / 46)); road[f] = Array.from({ length: n + 1 }, (_, i): P => [160 + (i % n ? (i % 2 ? 2.6 : -2.6) : 0), a + ((b - a) * i) / n]); }

  road[6] = [[160, first[6]], [156, first[6] + 14], [98, first[6] + 24], [94, (first[6] + first[7]) / 2 + 4], [104, first[7] - 12], [160, first[7]]];

  // The whirlwind. Nobody is drawn in it.
  const storm = y + 14;
  mark(9, storm, '38–41', '旋风', 'the whirlwind');
  const rings = Array.from({ length: 15 }, (_, i) => { const f = i / 14; const ry = 20 - f * 14; const rx = 146 - Math.pow(f, 0.72) * 122; const cy = storm + 42 + f * 122; const cx = 160 + Math.sin(f * 5) * 9; return { rx, ry, cx, cy, f, i }; });
  const wind = [
    ...rings.filter((r) => r.i % 3 === 0).map((r) => wash('shade', oval(r.cx, r.cy, r.rx * 0.96, r.ry, 0, 342, 18), true, [0, 0])),
    ...rings.flatMap((r) => [ink(oval(r.cx, r.cy, r.rx, r.ry, -20 + r.i * 31, 150 + r.i * 31, 14), { w: 2.6 - r.f * 0.8, step: 7 }), ink(oval(r.cx, r.cy, r.rx * 0.93, r.ry * 0.86, 170 + r.i * 31, 300 + r.i * 31, 11), { w: 1.6, step: 7 })]),
    ...spread(34, 20, storm + 40, 280, 130).map(([x, yy], i) => again('a3-speck', x, yy, 0.8 + (i % 4) * 0.4)),
  ].join('');
  const foot = storm + 186;
  parts.push(step(9, wind + at(236, foot, ashes() + flip(sitting()), 1.5)));
  labels.push({ x: 236, y: foot, text: t('约伯', 'Job'), side: 'c', bare: true, facts: [9] });
  road[9] = [[160, y + 8], [172, storm + 40], [148, storm + 76], [170, storm + 110], [153, storm + 142], [164, storm + 170], [160, foot + 14]];

  // The end: Job, and his children’s children to four generations.
  const end = foot + 28;
  mark(10, end, '42', '结尾', 'the end');
  const family = [1.35, 1.1, 0.9, 0.7].flatMap((s, g) => [0, 1].map((k) => at(168 + g * 34 + k * 14, end + 62, person(), s)));
  parts.push(step(10, at(122, end + 62, person(), 1.7) + family.join('') + ink([[60, end + 63], [180, end + 65], [316, end + 63]], 1.4)));
  road[10] = [[160, foot + 14], [160, end + 12], [150, end + 40], [138, end + 66]];

  const thr = Object.entries(road).map(([f, pts]) => step(Number(f), thread(pts, { w: 3.4, taper: Number(f) === 1 || Number(f) === 10 ? 0.3 : 0.05 }))).join('');
  const defs = `<defs>${Array.from({ length: 7 }, (_, k) => store(`a3-w${k}`, writing(k))).join('')}${store('a3-sit', sitting())}${store('a3-job', ashes() + flip(sitting()))}${store('a3-up', person())}${store('a3-speck', dot(0, 0, 1))}</defs>`;
  // The list has room for one number: the chapter where this part begins.
  const not = (zh: string, en: string, zhName: string, enName: string, mk: string, askZh: string, askEn: string, ...refs: string[]): Fact => ({ name: t(zhName, enName), text: t(zh, en), refs, ask: t(askZh, askEn), mark: mk.split('–')[0] });
  const wait: [string, string] = ['神回答了吗？', 'Does God answer?'];
  return {
    id: 'job-rounds', kind: 'sheet', w: 320, h: Math.round(end + 74), asks: true, art: defs + thr + parts.join(''), labels,
    walk: t('一章一章往下看', 'Go down the chapters'),
    title: t('约伯要等多久？', 'How long does Job wait?'),
    lead: t('约伯记有 42 章，大部分是人说的话。约伯求神回答他。你也来等一等。', 'The book of Job has 42 chapters, and most of it is people talking. Job asks God to answer him. Wait with him.'),
    note: t(`图上一行字大约是 ${PER_LINE} 节经文。左边是朋友和以利户的话，右边是约伯的话。第 28 章的诗没有写明换了人说话，所以画在中间。旋风的大小和节数无关。第 1 到 2 章里，神对撒但说话。`, `One line of writing stands for about ${PER_LINE} verses. The words of the friends and Elihu are on the left, Job’s on the right. The text names no new speaker for the poem in chapter 28, so it stands in the middle. The size of the whirlwind does not count verses. In chapters 1 and 2 God speaks to Satan.`),
    facts: [
      not('约伯失去儿女，全身长了毒疮。三个朋友来了，同他坐在地上七天七夜，不说一句话。', 'Job loses his children, and painful sores cover him. Three friends come and sit on the ground with him for seven days and nights. No one speaks.', '开头', 'The opening', '1–2', '翻开这卷书', 'Open the book', 'Job 1:18-19', 'Job 2:7-13'),
      not('约伯先开口。他咒诅自己的生日。', 'Job speaks first. He curses the day of his birth.', '约伯开口', 'Job speaks', '3', '然后呢？', 'And then?', 'Job 3:1'),
      not('还没有。以利法、比勒达、琐法一个一个说话。约伯每次都回答。', 'Not yet. Eliphaz, Bildad and Zophar speak in turn. Job answers each of them.', '第一轮', 'The first round', '4–14', ...wait, 'Job 4-14'),
      not('还没有。三个朋友又一个一个说话，约伯又每次都回答。', 'Not yet. The three friends speak again, and Job answers each of them again.', '第二轮', 'The second round', '15–21', ...wait, 'Job 15-21'),
      not('还没有。以利法说了一章，比勒达只说了几句。琐法没有再说话。', 'Not yet. Eliphaz speaks for a chapter, and Bildad says only a little. Zophar does not speak again.', '第三轮', 'The third round', '22–27', ...wait, 'Job 22-27'),
      not('还没有。这里有一首诗，它问：“智慧有何处可寻？”', 'Not yet. Here is a poem. It asks, “But where will wisdom be found?”', '智慧的诗', 'A poem on wisdom', '28', ...wait, 'Job 28:12'),
      not('还没有。约伯又说了三章。他愿全能者回答他。然后，“约伯的话说完了”。', 'Not yet. Job speaks for three more chapters. He wants the Almighty to answer him. Then “the words of Job are ended.”', '约伯说完了', 'Job has finished', '29–31', ...wait, 'Job 31:35-40'),
      not('还没有。年轻的以利户一直等着。现在他说话，一连说到第 37 章。', 'Not yet. Elihu is younger and has been waiting. Now he speaks, and goes on to chapter 37.', '以利户', 'Elihu', '32–37', ...wait, 'Job 32-37'),
      not('第 3 到 37 章都是人在说话。这时，耶和华从旋风中回答约伯。约伯只回答了几句。', 'In chapters 3 to 37 people talk. Then Yahweh answers Job out of the whirlwind. Job says only a few words in reply.', '耶和华回答', 'Yahweh answers', '38–41', ...wait, 'Job 38:1', 'Job 40:3-5'),
      not('约伯回答耶和华。后来他又活了一百四十年，得见他的儿孙，直到四代。', 'Job answers Yahweh. After that he lives a hundred and forty years and sees his sons and his sons’ sons, to four generations.', '结尾', 'The end', '42', '后来呢？', 'And then?', 'Job 42:1', 'Job 42:16'),
    ],
  };
}

export const acts3 = (): Figure[] => [michmash(), gear(), job()];

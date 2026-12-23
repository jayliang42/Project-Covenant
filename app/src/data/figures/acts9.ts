// Three drawings: a whole parable in one picture, where the same people are met again and again; the last week
// as a way in and out of the city; and the seven sayings on the lines of the four Gospels. Jesus is drawn like
// everyone else, small and without a face. The crosses are empty.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, dot, ink, step, thread, wash, type P } from './pen.ts';
import { oak, sheaf, star } from './motifs.ts';
import { calling, edges, flip, oval, person, solid } from './acts-kit.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
const fact = (name: Text, text: Text, ...refs: string[]): Fact => ({ name, text, refs });
type Paint = 'paper' | 'shade' | 'ochre' | 'water';
const box = (cls: Paint, pts: P[], w = 1.4) => wash(cls, pts, false, [0, 0]) + edges([...pts, pts[0]], w);
const rect = (cls: Paint, x: number, y: number, w: number, h: number, pen = 1.4) => box(cls, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], pen);
const frame = (x: number, y: number, w: number, h: number, pen = 1.4) => edges([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], pen);
const door = (x: number, y: number, w: number, h: number) => `<path class="door" d="M${x} ${y}L${x} ${y - h}L${x + w} ${y - h}L${x + w} ${y}Z"/>`;
/** Someone in a long robe, about 50 units high. */
const robe = (arms: P[][]) => solid([[-9, 0], [-8, -18], [-7, -36], [-3, -41], [3, -41], [7, -36], [8, -18], [9, 0], [0, 1]]) + dot(0, -47, 5.6) + arms.map((a) => ink(a, { w: 3.6, taper: 0.15 })).join('');
const LOW: P[] = [[-6, -35], [-10, -25], [-6, -17]];
const DOWN: P[] = [[6, -35], [10, -26], [7, -18]];
const OUT: P[] = [[5, -35], [14, -32], [22, -34]];
const seated = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
/** People side by side: where each one stands, and how large he is. */
const row = (list: [number, number][], y: number, who = person) => list.map(([x, s]) => at(x, y, who(), s)).join('');

// ==================== the parable in one picture ====================
export function sons(): Sheet {
  const G = 212; // the floor of the house
  /** The father, with a light sash, so that he can be found again. */
  const father = (arms: P[][]) => robe(arms) + wash('paper', [[-6.6, -35], [-3.4, -37.6], [7.6, -15.6], [7.9, -10.4]], false, [0, 0]);
  const pig = () => solid([[-9, -3], [-8, -8.4], [-1, -10], [6, -9], [9, -7], [13, -4.6], [12.6, -2.4], [8, -2.6], [4, -2], [-6, -2]]) + [-6, -3, 3, 6].map((x) => ink([[x, -3], [x, 0]], 1.6)).join('') + solid([[6, -9], [9, -11.6], [9.4, -7]]) + ink([[-9, -6], [-11.4, -7.4], [-10, -9]], 0.9);
  const town = () => box('ochre', [[-15, 0], [-15, -13], [-9, -13], [-9, -20], [-2, -20], [-2, -11], [4, -11], [4, -17], [12, -17], [12, 0]], 1.4) + door(-7, -1, 4, 7) + door(6, -1, 3.6, 6);
  const far: P[] = [[-4, 60], [30, 56], [70, 58], [112, 53], [150, 57], [196, 52], [240, 55], [324, 50]];
  const road = (d: number): P[] => [[86 + d * 0.5, 66], [118 + d, 80], [112 + d, 104], [66 + d * 1.2, 122], [34 + d * 1.5, 146], [52 + d * 1.2, 176], [104, 196 + d * 0.9]];
  const [out1, out2]: P[][] = [[[118, 209], [96, 201], [70, 184], [62, 170]], [[228, 209], [240, 215], [252, 216], [262, 214]]];
  const house = rect('ochre', 116, 158, 122, G - 158, 1.7) + rect('paper', 122, 164, 48, G - 164, 1.1) + rect('paper', 176, 164, 56, G - 164, 1.1) + ink([[108, 157], [246, 156.4]], { w: 5, taper: 0.05 });
  const heap = (x: number) => ([[0, 0], [4, 0], [2, -3.2]] as P[]).map(([a, b]) => dot(x + a, G - 2 + b, 2)).join('');
  const furrow = (y: number, a: number, b: number) => ink([[a, y], [(a + b) / 2, y - 2.4], [b, y + 1]], 1);
  const art = [
    ink(far, 1.3), ink(road(0), 1.2), ink(road(11), 1.2), ink([[-4, G + 1], [100, G + 2], [220, G], [324, G + 2]], 1.6), house,
    // The father divides what he has between the two.
    step(1, at(146, G, father([LOW, DOWN]), 0.84) + at(130, G, person(), 1.3) + at(162, G, person(), 1.5) + heap(135.4) + heap(152)),
    step(2, at(28, 58, town(), 1.1) + at(64, 62, solid([[-7, 0], [-7, -8], [-3, -15], [2, -15], [6, -7], [8, 0], [0, 1]]) + dot(4, -17, 3.1), 1.15) + at(86, 60, pig(), 0.9) + at(108, 66, flip(pig()), 0.85) + at(92, 74, pig(), 0.8)),
    // He runs to him on the road, and his arms are round him.
    step(3, `<g class="clue">${thread(out1, { w: 3, taper: 0.2 })}${arrow(out1, 0.55, 8)}</g>` + at(62, 164, father([[[4, -35], [-6, -30], [-17, -31]], [[6, -33], [-4, -24], [-15, -26]]]), 0.94) + at(47, 164, solid([[-6, 0], [-5, -13], [-3, -25], [1, -28], [5, -25], [6, -12], [6, 0], [0, 1]]) + dot(4.4, -31, 4) + ink([[2, -23], [9, -25], [14, -23]], { w: 2.6, taper: 0.2 }))),
    step(4, row([[186, 1.2], [198, 1.3], [211, 1.25], [224, 1.2]], G - 10, calling) + rect('paper', 182, G - 9, 44, 4, 1.2) + [188, 220].map((x) => ink([[x, G - 5], [x, G]], 1.4)).join('') + [193, 203, 214].map((x) => dot(x, G - 11, 2.4)).join('')),
    step(5, wash('ochre', [[214, 104], [256, 98], [324, 102], [324, 128], [262, 132], [208, 126]], false, [0, 0]) + furrow(108, 216, 322) + furrow(116, 212, 322) + furrow(125, 214, 322) + at(300, 114, sheaf(), 0.8) + at(282, 124, sheaf(), 0.8) + at(246, 122, person() + ink([[2, -13], [7, -12], [10, -15]], 1.8) + ink([[14, 0], [7, -26]], { w: 1.4, taper: 0.1 }) + ink([[14, 0], [18, -3]], 2), 1.5)),
    // The older son stands outside. The father has come out to him.
    step(6, `<g class="clue">${thread(out2, { w: 3, taper: 0.2 })}</g>` + at(268, G, father([LOW, OUT]), 0.94) + at(301, G, person(), 1.6)),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, ...facts: number[]): Label => ({ x, y, text: t(zh, en), side: 'c', facts });
  const view: [number, number] = [0, 222];
  return {
    id: 'two-sons', kind: 'sheet', w: 320, h: 222, whole: true, art,
    labels: [word(177, 137, '家里', 'in the house', 1, 4), word(54, 18, '远方', 'far country', 2), word(47, 94, '路上', 'on the road', 3), word(170, 96, '田里', 'in the field', 5), word(286, 146, '门外', 'outside', 6)],
    walk: t('父亲在哪里？', 'Where is the father?'),
    title: t('一张图，整个故事', 'The whole story in one picture'),
    lead: t('故事里的人在图上不止出现一次。父亲身上斜着一条带子。', 'People in the story appear more than once. The father wears a sash.'),
    note: t('这是耶稣讲的比喻。房子、田地、道路和人的样子都是猜的，父亲的带子是为了容易认出他。经文没有写家里有几个房间，也没有写大儿子站在哪一边。图上把不同时候的事画在一起。按箭头一步一步看，就是故事的先后。', 'This is a parable that Jesus told. The look of the house, the field, the road and the people is a guess, and the father has a sash only so that you can find him. The text does not say how many rooms the house had, or on which side of it the older son stood. The picture shows different moments together. Use the arrows to follow them in order.'),
    tasks: [
      { ask: t('小儿子走回来，离家还远。父亲在哪里抱住他？', 'The younger son is coming, still far off. Where does his father embrace him?'), tap: 'on the road', refs: ['Luke 15:20'], view,
        no: t('不是父亲抱住小儿子的地方。', 'is not where he embraces his younger son.'), yes: t('对。父亲看见他，就跑出去了。', 'Yes. The father saw him and ran out to him.') },
      { ask: t('大儿子生气。父亲在哪里劝他？', 'The older son is angry. Where does his father plead with him?'), tap: 'outside', refs: ['Luke 15:28'], view,
        no: t('不是父亲劝大儿子的地方。', 'is not where he pleads with his older son.'), yes: t('对。父亲又从家里出来了。', 'Yes. The father has come out of the house again.') },
    ],
    facts: [
      fact(t('分家业', 'The property is divided'), t('小儿子要他应得的那一份。父亲把产业分给他们。', 'The younger son asks for his share. The father divides his property between them.'), 'Luke 15:11-12'),
      fact(t('在远方', 'In a far country'), t('小儿子把钱花光了，又遇上饥荒。他替人放猪，没有人给他吃的。', 'The younger son spends everything, and a famine comes. He feeds pigs, and no one gives him food.'), 'Luke 15:13-16'),
      fact(t('在路上', 'On the road'), t('他离家还远，父亲看见他，就跑去抱着他，与他亲嘴。', 'While he is still far off, his father sees him, runs to him, embraces him and kisses him.'), 'Luke 15:20'),
      fact(t('家里快乐起来', 'Joy in the house'), t('父亲叫仆人拿来袍子、戒指和鞋，又宰了肥牛犊。', 'The father has the servants bring a robe, a ring and sandals, and kill the fattened calf.'), 'Luke 15:22-24'),
      fact(t('在田里', 'In the field'), t('那时大儿子在田里。他回来，离家不远，听见作乐跳舞的声音。', 'The older son has been in the field. As he comes near the house, he hears music and dancing.'), 'Luke 15:25-26'),
      fact(t('在门外', 'Outside'), t('大儿子生气，不肯进去。父亲出来劝他。', 'The older son is angry and will not go in. His father comes out and pleads with him.'), 'Luke 15:28'),
    ],
  };
}

// ==================== a week in and out of the city ====================
/** The three marks: the day of the week is named, it is not named, the books seem to differ. */
export const MARKS = ['?', '≠', '?', '?', '≠', '✓', '✓', '✓'];
export function week(): Sheet {
  // The feet of the people in each row, from the first day down to the last.
  const Y = [84, 154, 224, 294, 366, 494, 562, 634];
  const [WALL, H] = [184, 652];
  const night = (y: number, xs = [52, 120, 214, 290]) => wash('shade', [[34, y - 13], [140, y - 11], [324, y - 13], [324, y + 11], [180, y + 13], [36, y + 11]], false, [0, 0]) + xs.map((x, i) => star(x, y + (i % 2 ? 3 : -4), 2.4)).join('');
  // The city wall, with a gate wherever the red line goes through.
  const gates = [90, 118, 142, 188, 212, 249, 328, 392, 434, 478];
  const wall = [18, ...gates.map((g) => g + 10)].map((y, i) => [y, i < gates.length ? gates[i] - 10 : 512]).filter(([a, b]) => b - a > 4)
    .map(([a, b]) => rect('ochre', WALL - 5, a, 10, b - a, 1.3) + Array.from({ length: Math.floor((b - a - 3) / 9) }, (_, k) => ink([[WALL - 4, a + 7 + k * 9], [WALL + 4, a + 7 + k * 9]], 0.8)).join('')).join('');
  const ground = (y: number, a: number, b: number) => ink([[a, y + 1], [(a + b) / 2, y + 2], [b, y + 1]], 1.2);
  const teaches = () => robe([LOW, OUT]);
  const colt = () => solid([[-12, -8], [-11, -15], [-2, -15.6], [8, -15], [13, -22], [17, -24], [23, -18], [21, -15], [15, -14], [11, -8], [0, -7]]) + [-10, -6.4, 7, 10.4].map((x) => ink([[x, -9], [x, 0]], { w: 2, taper: 0.1 })).join('') + ink([[14, -22], [12.6, -28]], 1.7) + ink([[17, -23], [17, -29]], 1.7) + ink([[-12, -13], [-15, -7]], 1.3);
  const rides = () => colt() + solid([[-5, -14], [-5, -26], [-2, -31], [3, -31], [6, -25], [7, -9], [3, -8], [1, -14]]) + dot(1, -36, 4.2) + ink([[3, -26], [9, -23], [13, -21]], { w: 2.4, taper: 0.2 });
  const homes = (y: number, list: [number, number, number, Paint][]) => list.map(([x, w, h, cls]) => rect(cls, x, y - h, w, h, 1.2) + door(x + w / 2 - 3, y, 6, Math.min(11, h * 0.5))).join('');
  const temple = (y: number) => rect('ochre', 206, y - 46, 104, 46, 1.6) + ink([[200, y - 47.4], [316, y - 48]], { w: 4.4, taper: 0.05 }) + [216, 300].map((x) => rect('paper', x - 3.4, y - 39, 6.8, 38, 1.1)).join('');
  const trees = (y: number, ...xs: number[]) => xs.map((x, i) => at(x, y, oak(), 0.72 + (i % 2) * 0.12)).join('');
  const fallen = () => box('paper', [[-12, 2], [-4, -14], [0, -13], [-8, 4]], 1.2) + ink([[-3, -9], [7, -6]], 1.7) + ink([[-8, 0], [2, 3]], 1.7);
  const cross = (x: number, y: number, h: number) => ink([[x, y], [x, y - h]], { w: 3.2, taper: 0.05 }) + ink([[x - h * 0.27, y - h * 0.74], [x + h * 0.27, y - h * 0.75]], { w: 3, taper: 0.05 });
  const rock = (y: number): P[] => [[44, y], [47, y - 22], [58, y - 37], [78, y - 40], [96, y - 32], [104, y - 14], [105, y]];
  const tomb = (y: number, open: boolean) => wash('shade', rock(y), false, [0, 0]) + ink(rock(y), 1.6) + `<path class="door" d="M66 ${y}L66 ${y - 16}L72 ${y - 23}L80 ${y - 23}L86 ${y - 16}L86 ${y}Z"/>` + at(open ? 108 : 76, y - 12, wash('paper', oval(0, 0, 13, 12.6, 0, 340, 16), true, [0, 0]) + ink(oval(0, 0, 13, 12.6, 0, 360, 17), { w: 1.6, taper: 0 }));
  const line = (...p: P[]) => thread(p, { w: 3, taper: 0.03 });
  /** The way where the text leaves it open. */
  const broken = (...p: P[]) => p.slice(1).flatMap(([x, y], i) => [0, 1, 2].map((k) => { const [a, b] = p[i]; const q = (u: number): P => [a + (x - a) * u, b + (y - b) * u]; return thread([q((k + 0.12) / 3), q((k + 0.72) / 3)], { w: 2.8, taper: 0.1 }); })).join('');
  const table = (y: number) => rect('paper', 206, y - 62, 108, 62, 1.5) + ink([[200, y - 63], [318, y - 63.6]], { w: 4, taper: 0.05 }) + Array.from({ length: 13 }, (_, i) => (i === 6 ? at(260, y - 12, robe([LOW, OUT]), 0.72) : at(214 + i * 7.7, y - (i % 2 ? 12 : 15), person(), 0.98))).join('') + rect('ochre', 209, y - 15, 102, 5, 1.2) + [214, 306].map((x) => ink([[x, y - 10], [x, y]], 1.6)).join('') + [230, 246, 262, 276, 292].map((x) => dot(x, y - 17, 2)).join('');
  const dawn = (x: number, y: number) => wash('ochre', oval(x, y - 1, 17, 17, 180, 360, 14), false, [0, 0]) + ink(oval(x, y - 1, 17, 17, 180, 360, 14), 1.5) + [200, 230, 270, 310, 340].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return ink([[x + c * 21, y + s * 21], [x + c * 27, y + s * 27]], 1.2); }).join('');
  const kneels = () => solid([[-11, 0], [-11, -9], [-6, -19], [1, -22], [6, -18], [8, -8], [13, -3], [13, 0], [0, 1]]) + dot(4, -27, 4.6) + ink([[3, -18], [10, -17], [13, -23]], { w: 3, taper: 0.2 });
  const art = [
    '<style>@media print{[data-figure="last-week-days"] .fig-stage{max-width:17rem}}</style>',
    night(119, [160]) + night(189, [52, 84]) + night(259, [150, 290]) + night(329) + night(424, [230, 296]) + night(527, [130, 160, 306]) + night(595, [130, 230]), wall,
    // In on a colt, and out again in the evening.
    step(1, ground(Y[0], 36, 172) + ground(Y[0], 196, 324) + homes(Y[0], [[212, 26, 30, 'shade'], [240, 30, 42, 'ochre'], [273, 34, 26, 'shade']]) + homes(122, [[82, 20, 17, 'ochre'], [104, 17, 13, 'ochre']])
      + [[92, 8], [108, 9], [124, 7], [140, 9]].map(([x, r]) => ink([[x - r, Y[0] + 5], [x, Y[0] + 3.4], [x + r, Y[0] + 5.4]], { w: 3, taper: 0.4 })).join('') + row([[120, 1.15], [134, 1.25], [148, 1.15], [161, 1.2]], Y[0] - 2, calling) + row([[42, 1.2], [53, 1.25]], Y[0])
      + line([-6, 92], [60, 93], [130, 92], [184, 90], [198, 92], [203, 104], [198, 115], [184, 118], [150, 123], [126, 122]) + at(84, Y[0], rides())),
    step(2, ground(Y[1], 196, 324) + temple(Y[1]) + at(238, Y[1], teaches(), 0.78) + at(268, Y[1] - 5, fallen()) + row([[284, 1.1], [292, 1.15]], Y[1]) + ([[262, 2], [272, 4], [280, 1]] as P[]).map(([x, d]) => dot(x, Y[1] - d, 1.5)).join('')
      + line([126, 122], [142, 131], [162, 141], [184, 142], [198, 146], [202, 164], [198, 182], [184, 188], [150, 193], [122, 192])),
    // Day after day; nobody has written how many.
    step(3, ground(Y[2], 196, 324) + temple(Y[2]) + at(236, Y[2], teaches(), 0.78) + row([[259, 1], [271, 1.1], [284, 1]], Y[2], seated) + trees(268, 60, 84, 106) + broken([122, 192], [150, 204], [184, 212], [200, 226], [198, 242], [184, 249], [156, 260], [126, 262])),
    step(4, ground(Y[3], 196, 324) + row([[262, 1.5], [280, 1.6], [298, 1.5]], Y[3]) + at(230, Y[3], person() + ink([[2, -14], [7, -14], [12, -17]], { w: 2, taper: 0.2 }), 1.5) + broken([126, 262], [120, 284], [128, 308], [152, 322], [184, 328])),
    step(5, table(Y[4]) + line([184, 328], [199, 338], [200, 356], [200, 372])),
    step(6, trees(426, 52, 76, 152) + at(112, 424, kneels(), 0.9) + line([200, 372], [198, 386], [184, 392], [150, 398], [130, 412], [142, 430], [184, 434], [206, 440], [222, 450])),
    // Pilate gives the order. The crosses stand outside the wall, and they are empty.
    step(7, ground(Y[5], 196, 324) + rect('paper', 262, Y[5] - 12, 44, 12, 1.4) + at(284, Y[5] - 12, seated(), 1.35) + row([[312, 1.3]], Y[5]) + ink([[317, Y[5]], [317, Y[5] - 40]], 1.4) + ink([[116, Y[5] + 1], [126, Y[5] - 8], [146, Y[5] - 12], [164, Y[5] - 8], [174, Y[5] + 1]], 1.5) + cross(129, Y[5] - 8, 26) + cross(163, Y[5] - 8, 26) + cross(146, Y[5] - 11, 34) + ground(Y[5], 36, 176) + tomb(Y[5], false)
      + line([222, 450], [250, 462], [252, 480], [226, 487], [202, 480], [184, 478], [174, 490], [160, 500], [120, 502], [92, 499], [82, 490])),
    step(8, ground(Y[6], 36, 324) + tomb(Y[6], false) + frame(210, Y[6] - 38, 78, 38) + ink([[204, Y[6] - 39], [294, Y[6] - 39.4]], { w: 4, taper: 0.05 }) + row([[232, 1.1], [250, 1.2], [268, 1.1]], Y[6], seated)),
    // Early in the morning: the stone lies at the side, and no one is in the tomb.
    step(9, ground(Y[7], 36, 324) + dawn(282, Y[7]) + tomb(Y[7], true) + row([[150, 1.4], [166, 1.5], [182, 1.4]], Y[7], () => flip(person() + solid([[4, -13], [9, -13], [8, -8], [5, -8]]))) + line([76, 624], [77, 634], [90, 641], [150, 643], [220, 644], [330, 639])),
  ].join('');
  const mark = (i: number, y: number, n: number, zh: string, en: string): Label => ({ x: 16, y, text: t(zh, en), side: 'c', bare: true, knot: MARKS[i], unsure: MARKS[i] !== '✓', facts: [n] });
  const place = (x: number, y: number, zh: string, en: string): Label => ({ x, y, text: t(zh, en), side: 'c', kind: 'note' });
  return {
    id: 'last-week-days', kind: 'sheet', w: 320, h: H, art,
    labels: [
      mark(0, 68, 1, '进城', 'into the city'), mark(1, 138, 2, '圣殿里', 'in the temple'), mark(2, 194, 3, '天天教训人', 'teaching every day'), mark(3, 284, 4, '犹大', 'Judas'), mark(4, 346, 5, '晚餐', 'the supper'),
      { x: 74, y: 380, text: t('客西马尼', 'Gethsemane'), side: 'c', facts: [6] }, mark(5, 476, 7, '安息日的前一天', 'the day before the Sabbath'), mark(6, 546, 8, '安息日', 'the Sabbath'), mark(7, 618, 9, '七日的第一日', 'the first day of the week'),
      place(108, 16, '城外', 'outside the city'), place(256, 16, '耶路撒冷', 'Jerusalem'), place(58, 116, '伯大尼', 'Bethany'), place(80, 218, '橄榄山', 'Mount of Olives'),
    ],
    walk: t('往下走，过完这一周', 'Go down through the week'),
    title: t('进城，出城', 'Into the city and out again'),
    lead: t('红线是耶稣走的路。✓ 写明是星期几；? 没有写明是星期几；≠ 几卷书看起来不同。', 'The red line is the way of Jesus. ✓ the day of the week is named; ? it is not named; ≠ the books seem to differ.'),
    note: t('红线到坟墓就停了，安息日那一行没有线；第九步从打开的坟墓再画起，往哪里去图上没有说。虚线的那一段，经文没有说有几天，也没有写他每一天走的路。城墙、房子、圣殿、坟墓的样子，路的样子、人数和妇女休息的地方都是猜的。马可只说耶稣每天晚上出城（可 11:19），路加说他在橄榄山过夜（路 21:37）；伯大尼是第一个晚上去的（可 11:11）。约翰说钉十字架的地方与城相近（约 19:20）。十字架上没有画人。图的左边只表示城外，不表示方向。', 'The red line stops at the tomb, and the row of the Sabbath has none. At step 9 it starts again at the open tomb; the drawing does not say where it goes. Where the line is broken, the text does not say how many days there were, or where he went on each of them. The look of the wall, the houses, the temple and the tomb, the way itself, the number of people and the place where the women rest are guesses. Mark says only that Jesus left the city each evening (Mark 11:19), and Luke that he spent the nights on the Mount of Olives (Luke 21:37); Bethany is where he went on the first evening (Mark 11:11). John says that the place of the cross was near the city (John 19:20). No one is drawn on the crosses.'),
    facts: [
      fact(t('进城', 'Into the city'), t('耶稣骑着驴驹进城，晚上往伯大尼去。约翰说，他在逾越节前六日来到伯大尼，第二天进城。', 'Jesus rides in on a colt, and in the evening he goes out to Bethany. John says that he had come to Bethany six days before the Passover and entered the city the next day.'), 'Mark 11:7-11', 'John 12:1', 'John 12:12'),
      fact(t('在圣殿里', 'In the temple'), t('他赶出做买卖的人。马可说，这是第二天。马太接着进城写这件事，没有说换了一天。', 'He drives out the traders. Mark says that this was the next day. Matthew tells it right after the entry and names no other day.'), 'Mark 11:12-15', 'Matthew 21:10-12'),
      fact(t('天天教训人', 'Teaching every day'), t('他白天在殿里教训人，夜里在橄榄山过夜。路加没有说一共有几天。', 'By day he teaches in the temple. He spends the nights on the Mount of Olives. Luke does not say how many days.'), 'Luke 21:37-38'),
      fact(t('犹大', 'Judas'), t('犹大去见祭司长，要把耶稣交给他们。马可没有说是哪一天。', 'Judas goes to the chief priests to hand Jesus over to them. Mark does not say on which day.'), 'Mark 14:10-11'),
      fact(t('最后的晚餐', 'The Last Supper'), t('按马可，这是逾越节的筵席。按约翰，第二天早晨还有人等着吃这筵席。', 'In Mark this is the Passover meal. In John, some people were still waiting to eat it the next morning.'), 'Mark 14:12-17', 'John 18:28'),
      fact(t('那一夜', 'That night'), t('饭后，耶稣在客西马尼祷告。犹大带人来，他们捉拿了耶稣。', 'After the meal Jesus prays in Gethsemane. Judas comes with a crowd, and they arrest him.'), 'Mark 14:32', 'Mark 14:43-46'),
      fact(t('安息日的前一天', 'The day before the Sabbath'), t('这是星期五。彼拉多下令把耶稣钉十字架。下午他死了，当天就葬了。', 'This is Friday. Pilate gives the order to crucify Jesus. He dies in the afternoon and is buried the same day.'), 'Mark 15:15', 'Mark 15:34-46'),
      fact(t('安息日', 'The Sabbath'), t('跟随耶稣的妇女在这一天休息。', 'The women who had followed Jesus rest on this day.'), 'Luke 23:55-56'),
      fact(t('七日的第一日', 'The first day of the week'), t('清早，妇女来到坟墓。石头已经滚开了，耶稣的身体不在里面。', 'Early in the morning the women come to the tomb. The stone is rolled away, and the body of Jesus is not there.'), 'Luke 24:1-3'),
    ],
  };
}

// ==================== the seven sayings on four lines ====================
export function sayings(): Sheet {
  const X = { luke: 40, matthew: 122, mark: 194, john: 280 };
  const [TOP, END] = [66, 213];
  const knots: P[] = [[X.luke, 86], [X.luke, 116], [X.john, 118], [X.matthew, 146], [X.john, 164], [X.john, 194], [X.luke, 194]];
  const mount: P[] = [[-6, 64], [40, 60], [92, 50], [128, 41], [192, 41], [230, 50], [282, 60], [326, 64]];
  const cross = (x: number, y: number, h: number, w: number) => ink([[x, y], [x, y - h]], { w, taper: 0.04 }) + ink([[x - h * 0.28, y - h * 0.73], [x + h * 0.28, y - h * 0.74]], { w, taper: 0.04 });
  const roll = (x: number) => rect('paper', x - 31, END, 62, 39, 1.2) + [END, END + 39].map((y) => ink([[x - 34, y], [x + 34, y + 0.4]], { w: 4.4, taper: 0.05 })).join('');
  const strand = (x: number) => ink([[160 + (x - 160) * 0.12, 46], [160 + (x - 160) * 0.6, 56], [x, TOP + 6], [x, TOP + 30], [x, END]], { w: 1.6, taper: 0.05, step: 5 });
  // The red line, from the first saying to the last.
  const way: P[][] = [
    [[40, 86], [32, 101], [40, 116]], [[40, 116], [90, 123], [180, 112], [280, 118]], [[280, 118], [256, 138], [194, 146], [122, 146]],
    [[122, 146], [170, 162], [234, 156], [280, 164]], [[280, 164], [289, 179], [280, 194]], [[280, 194], [220, 206], [120, 184], [40, 194]],
  ];
  const art = [
    wash('shade', [[12, 130], [110, 127], [222, 130], [224, 160], [120, 163], [13, 160]], false, [0, 0]),
    wash('shade', mount, false, [0, 0]), ink(mount, 1.6), cross(118, 44, 26, 3), cross(202, 44, 26, 3), ink([[160, 42], [160, 2]], { w: 3.8, taper: 0.04 }), ink([[148, 17], [172, 16.6]], { w: 3.8, taper: 0.04 }), rect('paper', 153, 4, 14, 6, 1),
    // Those who stand near.
    row([[234, 0.8], [243, 0.88], [252, 0.8], [261, 0.86], [271, 0.9]], 57), row([[74, 0.8], [64, 0.86], [54, 0.8]], 59),
    ...Object.values(X).map((x) => strand(x) + roll(x)), ...way.map((p, i) => step(i + 2, thread(p, { w: 3, taper: 0.03 }))),
  ].join('');
  const facts = [
    fact(t('“赦免他们”', '“Forgive them”'), t('“父啊！赦免他们；因为他们所做的，他们不晓得。”有些早期的抄本没有这一句。', '“Father, forgive them, for they don’t know what they are doing.” Some early manuscripts do not have this sentence.'), 'Luke 23:34'),
    fact(t('“在乐园里”', '“In Paradise”'), t('他对同钉的一个犯人说：“我实在告诉你，今日你要同我在乐园里了。”', 'He says to a criminal beside him, “Assuredly I tell you, today you will be with me in Paradise.”'), 'Luke 23:43'),
    fact(t('“看，你的母亲”', '“Behold, your mother”'), t('他对母亲说：“看，你的儿子！”又对他所爱的那门徒说：“看，你的母亲！”', 'He says to his mother, “behold, your son!” and to the disciple whom he loved, “Behold, your mother!”'), 'John 19:26-27'),
    fact(t('“我的神！”', '“My God, my God”'), t('大约下午三点，耶稣大声喊着说：“我的神！我的神！为什么离弃我？”', 'At about three in the afternoon Jesus cries with a loud voice, “My God, my God, why have you forsaken me?”'), 'Matthew 27:46', 'Mark 15:34'),
    fact(t('“我渴了”', '“I am thirsty”'), t('“我渴了。”有人用海绒蘸了醋，送到他口边。', '“I am thirsty.” A sponge full of vinegar is held to his mouth.'), 'John 19:28-29'),
    fact(t('“成了”', '“It is finished”'), t('耶稣受了那醋，就说：“成了！”', 'When Jesus has received the vinegar, he says, “It is finished.”'), 'John 19:30'),
    fact(t('“交在你手里”', '“Into your hands”'), t('“父啊！我将我的灵魂交在你手里。”说了这话，他就断了气。', '“Father, into your hands I commit my spirit!” When he has said this, he dies.'), 'Luke 23:46'),
  ];
  const book = (x: number, zh: string, en: string, ...n: number[]): Label => ({ x, y: END + 19.5, text: t(zh, en), side: 'c', facts: n });
  const label = (i: number, side: 'l' | 'r', x = knots[i][0]): Label => ({ x, y: knots[i][1], text: facts[i].name, side, bare: true, knot: String(i + 1), facts: [i + 1] });
  return {
    id: 'seven-words', kind: 'sheet', w: 320, h: 255, whole: true, art,
    labels: [label(0, 'r'), label(1, 'r'), label(2, 'l'), label(3, 'l'), label(3, 'r', X.mark), label(4, 'l'), label(5, 'l'), label(6, 'r'), book(X.luke, '路加', 'Luke', 1, 2, 7), book(X.matthew, '马太', 'Matthew', 4), book(X.mark, '马可', 'Mark', 4), book(X.john, '约翰', 'John', 3, 5, 6)],
    walk: t('点一个数字，或者点一卷书', 'Tap a number or a book'),
    title: t('七句话，四卷书', 'Seven sayings, four books'),
    lead: t('每一条竖线通到一卷福音书。红线把耶稣在十字架上说的七句话连起来。', 'Each upright line leads to one Gospel. The red line joins the seven things that Jesus said on the cross.'),
    note: t('没有一卷书写了全部七句，也没有一卷书说明各卷的话合在一起怎样排先后；1 到 7 是这一课的先后。约翰福音 19:26 和 19:27 的话这里算一句。灰色的一段是正午到下午三点的黑暗，马太、马可和路加写了，约翰没有写。十字架的样子和站在旁边的人数是猜的。图上没有画耶稣。', 'No book has all seven, and none says how the sayings of the different books fit together; the order 1 to 7 is that of this lesson. The words in John 19:26 and 19:27 count as one saying here. The grey part is the darkness from noon until three in the afternoon. Matthew, Mark and Luke tell of it; John does not. The look of the crosses and the number of people standing by are guesses. Jesus is not drawn.'),
    facts,
  };
}

export const acts9 = (): Figure[] => [sons(), week(), sayings()];

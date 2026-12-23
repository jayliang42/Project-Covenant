// Two drawings for Paul: his life as one line with three turns, and his first journey, out and back again.
// He wears a light sash in the first, so that he can be found. No faces; no one is drawn being hurt.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ground, sheet } from './geo.ts';
import { put, t, TAP } from './maps.ts';
import { edges, flip, oval, person, solid } from './acts-kit.ts';
import { star, tent } from './motifs.ts';

const fact = (name: Text, text: Text, ...refs: string[]): Fact => ({ name, text, refs });
type Paint = 'paper' | 'shade' | 'ochre' | 'water';
const box = (cls: Paint, pts: P[], w = 1.4) => wash(cls, pts, false, [0, 0]) + edges([...pts, pts[0]], w);
const rect = (cls: Paint, x: number, y: number, w: number, h: number, pen = 1.4) => box(cls, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], pen);
const door = (x: number, y: number, w: number, h: number) => `<path class="door" d="M${x} ${y}L${x} ${y - h}L${x + w} ${y - h}L${x + w} ${y}Z"/>`;
const row = (list: [number, number][], y: number, who = person) => list.map(([x, s]) => at(x, y, who(), s)).join('');
const seated = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
/** A small sailing ship, about 40 units high. */
const ship = () => wash('ochre', [[-20, -8], [20, -8], [14, 2], [-14, 2]], false, [0, 0]) + ink([[-23, -12], [-15, 1], [0, 3], [15, 1], [23, -12]], 1.8) + ink([[-20, -8], [0, -7], [20, -8]], 1.3) + ink([[0, -8], [0, -38]], 1.7) + box('paper', [[-12, -34], [12, -34], [10, -15], [-10, -15]], 1.2);

// ==================== a life with three turns ====================
export function turns(): Sheet {
  const Y = [74, 162, 246, 330]; // the line in each of its four rows
  const [L, R] = [38, 290];
  /** Paul: a robe with a light sash. */
  const paul = (arms: P[][] = []) => solid([[-7, 0], [-6.4, -13], [-5.4, -25], [-2, -29], [2, -29], [5.4, -25], [6.4, -13], [7, 0], [0, 0.8]]) + dot(0, -33.4, 4.2) + arms.map((a) => ink(a, { w: 2.7, taper: 0.15 })).join('') + wash('paper', [[-5.4, -24], [-3, -26.4], [6.2, -10.6], [6.5, -6.6]], false, [0, 0]);
  const OUT: P[] = [[4, -24], [10, -23], [16, -25]];
  const loop = (cx: number, cy: number, r: number): P[] => oval(cx, cy, r, r * 0.82, 90, -270, 11);
  // One path for his whole way; the cord runs beside it.
  const path: P[][] = [
    [[20, Y[0] + 2], [70, Y[0]], [120, Y[0] + 1]],
    [[120, Y[0] + 1], [170, Y[0]], [214, Y[0]]],
    [[214, Y[0]], [262, Y[0]], [R + 4, Y[0] + 10], [R + 14, Y[0] + 38], [R + 2, Y[1] - 8], [262, Y[1]]],
    [[262, Y[1]], [236, Y[1] + 1], [196, Y[1]]],
    [[196, Y[1]], [160, Y[1] + 1], [124, Y[1]]],
    [[124, Y[1]], [96, Y[1] + 1], [62, Y[1]]],
    [[62, Y[1]], [L - 6, Y[1] + 8], [L - 18, Y[1] + 40], [L - 6, Y[2] - 8], [66, Y[2]], [104, Y[2]]],
    [[104, Y[2]], ...loop(134, Y[2] - 16, 17), ...loop(172, Y[2] - 19, 21), ...loop(214, Y[2] - 21, 24), [240, Y[2]]],
    [[240, Y[2]], [262, Y[2]], [R + 6, Y[2] + 10], [R + 14, Y[2] + 40], [R + 4, Y[3] - 8], [264, Y[3]]],
    [[264, Y[3]], [200, Y[3] + 2], [140, Y[3]], [66, Y[3]]],
  ];
  const beside = (pts: P[]): P[] => pts.map((p, i) => { const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - ((b[1] - a[1]) / d) * 6, p[1] + ((b[0] - a[0]) / d) * 6]; });
  const cord = path.flatMap((p, i) => (i ? p.slice(1) : p));
  const line = (n: number) => thread(path[n - 1], { w: 3.4, taper: 0.03 });
  const glow = [205, 230, 255].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return ink([[284 + c * 12, 30 - s * 12], [284 + c * 22, 30 - s * 22]], 1.3); }).join('');
  const kneels = () => solid([[-10, 0], [-10, -8], [-5, -17], [1, -20], [6, -16], [8, -7], [12, -3], [12, 0], [0, 1]]) + dot(4, -24, 4.2) + ink([[3, -16], [9, -17], [12, -22]], { w: 2.7, taper: 0.2 }) + wash('paper', [[-6, -13], [-3.6, -16], [6.6, -4], [5.4, -1]], false, [0, 0]);
  const shed = (x: number, y: number, w: number, h: number) => ink([[x, y], [x, y - h]], 1.6) + ink([[x + w, y], [x + w, y - h]], 1.6) + ink([[x - 5, y - h], [x + w + 5, y - h - 0.5]], { w: 3.6, taper: 0.05 });
  const wall = (x: number, y: number, w: number, h: number) => rect('ochre', x, y - h, w, h, 1.5) + Array.from({ length: Math.floor(w / 9) }, (_, i) => rect('ochre', x + 1 + i * 9, y - h - 4, 5, 4, 1)).join('');
  const waves = (y: number, ...xs: number[]) => xs.map((x) => ink([[x - 9, y], [x - 4, y - 2.4], [x, y], [x + 4, y - 2.4], [x + 9, y]], 1.1)).join('');
  const chain = (x: number, y: number, n: number) => Array.from({ length: n }, (_, i) => ink(oval(x + i * 5, y + Math.sin((i / (n - 1)) * Math.PI) * 4, 3.4, 2.1, 0, 360, 9), { w: 1.1, taper: 0 })).join('');
  const art = [
    // At the last stop the thin line comes forward.
    '<style>@media screen{.is-live:not(.is-walking) .a10-cord,.is-live .is-ahead .a10-cord{opacity:0}}@media print{.a10-cord{display:none}}</style>',
    ink(beside(cord), { w: 1.7, taper: 0.02 }), step(11, `<g class="a10-cord">${ink(beside(cord), { w: 3.6, taper: 0.02 })}</g>`),
    // Born in Tarsus, taught in Jerusalem.
    step(1, line(1) + wash('ochre', [[18, 72], [18, 54], [26, 54], [26, 46], [36, 46], [36, 56], [44, 56], [44, 72]], false, [0, 0]) + edges([[18, 72], [18, 54], [26, 54], [26, 46], [36, 46], [36, 56], [44, 56], [44, 72]], 1.4) + door(28, 71, 5, 9)
      + shed(68, Y[0] - 2, 56, 38) + at(84, Y[0] - 2, seated(), 1.5) + at(112, Y[0] - 2, flip(seated()), 1.15) + at(100, Y[0] - 2, flip(seated()), 1)),
    // He goes into the houses.
    step(2, line(2) + rect('shade', 180, Y[0] - 36, 34, 34, 1.4) + door(190, Y[0] - 2, 12, 21) + at(160, Y[0] - 2, paul([OUT]), 0.98) + row([[208, 1.05], [219, 1]], Y[0] - 2)),
    // The light, and the first turn.
    step(3, wash('ochre', [[284, 30], [234, 76], [280, 76]], false, [0, 0]) + dot(284, 30, 7.5, 'wash ochre') + ink(oval(284, 30, 7.5, 7.5, 0, 360, 12), 1.3) + glow + line(3) + arrow(path[2], 0.52, 9) + at(250, Y[0] - 2, kneels(), 0.95)),
    step(4, line(4) + shed(196, Y[1] - 2, 56, 40) + at(234, Y[1] - 2, person() + ink([[-2, -14], [-8, -15], [-13, -16]], { w: 2, taper: 0.2 }), 1.6) + at(210, Y[1] - 2, seated() + wash('paper', [[-4.6, -12], [-2.6, -14.4], [5.6, -4], [5.6, -1.4]], false, [0, 0]), 1.25)),
    // Night: the basket on the outside of the wall.
    step(5, line(5) + wall(146, Y[1] - 2, 34, 40) + row([[156, 0.8], [166, 0.85]], Y[1] - 46) + ink([[154, Y[1] - 57], [139, Y[1] - 55], [136, Y[1] - 34]], 1.2) + wash('paper', [[128, Y[1] - 26], [144, Y[1] - 26], [141, Y[1] - 14], [131, Y[1] - 14]], false, [0, 0]) + ink([[128, Y[1] - 26], [131, Y[1] - 14], [141, Y[1] - 14], [144, Y[1] - 26]], 1.4) + ink([[128, Y[1] - 26], [136, Y[1] - 36], [144, Y[1] - 26]], 1.1) + dot(136, Y[1] - 30, 3.4) + solid([[131, Y[1] - 22], [133, Y[1] - 27], [139, Y[1] - 27], [141, Y[1] - 22]]) + ink([[128, Y[1] - 25], [136, Y[1] - 24], [144, Y[1] - 25]], 1.3) + star(188, Y[1] - 46, 2.6) + star(186, Y[1] - 26, 2)),
    step(6, line(6) + at(98, Y[1] - 2, flip(paul()), 0.95) + at(84, Y[1] - 2, person() + ink([[-2, -14], [-8, -15], [-12, -17]], { w: 2, taper: 0.2 }), 1.62) + row([[52, 1.3], [62, 1.4]], Y[1] - 2)),
    // Barnabas comes for him: the second turn.
    step(7, line(7) + arrow(path[6], 0.42, 9) + at(56, Y[2] - 2, person() + ink([[2, -14], [7, -14], [11, -16]], { w: 2, taper: 0.2 }), 1.62) + at(78, Y[2] - 2, paul(), 0.95)),
    step(8, line(8) + at(252, Y[2] - 2, tent(), 0.62) + at(134, Y[2] - 9, person(), 0.72) + at(168, Y[2] - 11, person(), 0.78) + at(177, Y[2] - 11, person(), 0.72) + row([[205, 0.78], [214, 0.86], [223, 0.78]], Y[2] - 11)),
    // The third turn: two chains, and a soldier.
    step(9, line(9) + arrow(path[8], 0.46, 9) + rect('ochre', 224, Y[3] - 44, 20, 42, 1.4) + door(230, Y[3] - 2, 8, 13) + at(256, Y[3] - 2, paul([OUT]), 0.98) + at(282, Y[3] - 2, flip(person() + ink([[2, -12], [6.4, -12.6]], 1.8)), 1.5) + ink([[272, Y[3] - 2], [272, Y[3] - 48]], 1.3) + chain(260, Y[3] - 18, 4)),
    step(10, line(10) + waves(Y[3] - 5, 150, 172, 194) + at(170, Y[3] - 9, flip(ship()), 0.8) + shed(28, Y[3] - 2, 76, 39) + at(48, Y[3] - 2, paul([OUT]), 0.98) + row([[74, 1.1], [86, 1.15], [97, 1.05]], Y[3] - 2, () => flip(seated()))),
  ].join('');
  const label = (x: number, y: number, zh: string, en: string, n: number): Label => ({ x, y, text: t(zh, en), side: 'c', facts: [n] });
  return {
    id: 'paul-turns', kind: 'sheet', w: 320, h: 352, art,
    labels: [
      label(31, 30, '大数', 'Tarsus', 1), label(98, 18, '耶路撒冷', 'Jerusalem', 1), label(192, 19, '抓捕信徒', 'arrests', 2), label(248, 19, '光', 'a light', 3), label(220, 99, '亚拿尼亚', 'Ananias', 4), label(118, 98, '筐子', 'a basket', 5),
      label(48, 98, '耶路撒冷', 'Jerusalem', 6), label(60, 188, '巴拿巴', 'Barnabas', 7), label(172, 187, '几次远行', 'journeys', 8), label(262, 269, '被捕', 'arrested', 9), label(66, 268, '罗马', 'Rome', 10),
      label(125, 263, '细线', 'the thin line', 11), label(175, 269, '船', 'a ship', 10),
    ],
    walk: t('跟着红线走', 'Follow the red line'),
    title: t('转了三次弯的路', 'A way with three turns'),
    lead: t('红线是保罗的一生。旁边那条细线从头到尾没有断，它是什么？走到最后就知道。', 'The red line is Paul’s life. What is the thin line beside it, which never breaks? The last stop tells you.'),
    note: t('图只画了使徒行传讲的一部分事。房子、城墙、船和人的样子，还有人数，都是猜的。三个圈表示他几次出远门，不是路线。保罗身上的带子是为了容易认出他。年份是一种推算，圣经没有写。', 'The drawing shows only some of what Acts tells. The look of the houses, the wall, the ship and the people, and the number of people, are guesses. The three loops stand for his long journeys; they are not routes. Paul has a sash only so that you can find him. The years are one reckoning; the Bible does not give them.'),
    facts: [
      fact(t('年轻的时候', 'As a young man'), t('他叫扫罗，也叫保罗，生在大数，在耶路撒冷长大，跟迦玛列学律法。他是法利赛人。', 'Saul, also called Paul, is born in Tarsus and grows up in Jerusalem. He learns the law from Gamaliel. He is a Pharisee.'), 'Acts 22:3', 'Acts 26:5'),
      fact(t('抓捕信徒', 'He arrests believers'), t('他进到各人的家，把信耶稣的男女拉去关在监里。', 'He goes into house after house and drags off men and women who believe in Jesus to prison.'), 'Acts 8:3'),
      fact(t('第一个弯：光', 'First turn: a light'), t('快到大马士革，有光照着他。有声音说：“我就是你所逼迫的耶稣。”有人推算，这是主后 33 年前后。', 'Near Damascus a light shines around him. A voice says, “I am Jesus, whom you are persecuting.” By one reckoning this is about AD 33.'), 'Acts 9:3-5'),
      fact(t('“兄弟扫罗”', '“Brother Saul”'), t('亚拿尼亚按手在他身上，他又能看见了，就受了洗。他在各会堂里讲耶稣。', 'Ananias lays his hands on him. He can see again and is baptized. In the synagogues he speaks about Jesus.'), 'Acts 9:17-20'),
      fact(t('夜里的筐子', 'A basket at night'), t('大马士革有些犹太人商议要杀他。门徒夜里用筐子把他从城墙上缒下去。', 'Some of the Jewish people in Damascus plan to kill him. At night the disciples let him down the wall in a basket.'), 'Acts 9:23-25'),
      fact(t('又到耶路撒冷', 'Jerusalem again'), t('耶路撒冷的门徒怕他，巴拿巴却领他去见使徒。后来又有人要杀他，弟兄们就送他往大数去。', 'In Jerusalem the disciples are afraid of him, but Barnabas brings him to the apostles. When his life is in danger again, the believers send him to Tarsus.'), 'Acts 9:26-30'),
      fact(t('第二个弯：巴拿巴来找他', 'Second turn: Barnabas'), t('巴拿巴到大数找到他，带他到安提阿。两人在那里教导许多人，足有一年。', 'Barnabas goes to Tarsus, finds him and brings him to Antioch. For a whole year the two teach many people there.'), 'Acts 11:25-26'),
      fact(t('几次远行', 'Long journeys'), t('大约从主后 47 年到 57 年（一种推算），他在许多城里讲耶稣。在哥林多，他做帐棚养活自己。', 'From about AD 47 to 57, by one reckoning, he tells people about Jesus in many cities. In Corinth he works as a tent maker.'), 'Acts 13:2-5', 'Acts 18:1-3'),
      fact(t('第三个弯：两条铁链', 'Third turn: two chains'), t('在耶路撒冷，罗马的千夫长拿住他，用两条铁链捆他。', 'In Jerusalem a Roman commander arrests him and has him bound with two chains.'), 'Acts 21:33'),
      fact(t('罗马', 'Rome'), t('他坐船被押到罗马，在租的房子里住了两年，接待所有来见他的人。使徒行传写到这里为止。', 'He is taken to Rome by ship. For two years he lives in a rented house and welcomes all who come. Acts ends here.'), 'Acts 27:1', 'Acts 28:30-31'),
      fact(t('没有断的线', 'The line that never breaks'), t('保罗一直说自己是自己民族的人：“我原是犹太人”，“我也是以色列人”。', 'Paul goes on saying to which people he belongs: “I am indeed a Jew”, “I also am an Israelite”.'), 'Acts 22:3', 'Romans 11:1'),
    ],
  };
}

// ==================== the first journey ====================
/** Longitude and latitude: OpenBible.info's current data (openbible.info/geo), the site with the most support. */
export const TOWN = {
  antioch: [36.226691, 36.171743] as P, seleucia: [35.922, 36.124] as P, salamis: [33.901944, 35.184944] as P, paphos: [32.404167, 34.755667] as P,
  perga: [30.853686, 36.960353] as P, attalia: [30.703614, 36.881272] as P, pisidia: [31.189167, 38.306111] as P, iconium: [32.492331, 37.872202] as P,
  lystra: [32.3384, 37.6017] as P,
  derbe: [33.361453, 37.348569] as P, // Kerti Höyük, the most likely site of several
};
export function firstWay(): Sheet {
  const s = sheet(4, 4, 312, 29.4, 36.95, 34.3, 39.2);
  const G = (...p: P[]) => p.map(s.to);
  const { antioch, seleucia, salamis, paphos, perga, attalia, pisidia, iconium, lystra, derbe } = TOWN;
  const legs: [number, P[]][] = [
    [2, G(antioch, seleucia, [35.2, 35.75], [34.4, 35.3], salamis)], [3, G(salamis, [33.4, 34.98], [32.9, 34.78], paphos)], [4, G(paphos, [31.7, 35.1], [31.0, 35.9], [30.95, 36.7], perga)],
    [5, G(perga, [30.95, 37.45], [30.85, 37.95], pisidia)], [6, G(pisidia, [31.7, 38.22], [32.15, 37.97], iconium)], [7, G(iconium, [32.5, 37.72], lystra)], [8, G(lystra, [32.7, 37.36], [33.0, 37.28], derbe)],
  ];
  // The way back keeps to the other side of the way out.
  const back = G([33.36, 37.42], [33.0, 37.5], [32.6, 37.62], [32.62, 37.85], [32.25, 38.2], [31.75, 38.44], [31.3, 38.42]);
  const down = G([31.12, 38.2], [31.18, 37.9], [31.2, 37.45], [31.05, 37.1], perga, attalia);
  const home = G(attalia, [31.0, 36.4], [32.4, 35.9], [33.8, 35.9], [35.1, 36.05], seleucia, antioch);
  const mark = G(perga, [31.3, 36.35], [31.55, 35.6], [31.5, 34.9], [31.9, 34.2]);
  const h = Math.round(s.y + s.h + 6);
  const town = (p: P) => dot(...s.to(p), 3.1);
  const art = [
    ground('first-way-map', s, { detail: true, gap: 2.4 }),
    '<g clip-path="url(#first-way-map)">',
    ...legs.map(([n, l]) => step(n, thread(l, { w: 3 }) + arrow(l, 0.55, 6.5))),
    step(4, `<g class="clue">${stitches(mark, 1.8, 4, 4).replace(/class="thread"/g, 'class="ink"')}</g>`),
    step(9, `<g class="clue">${stitches(back, 2.7, 6, 4)}${arrow(back, 0.3, 6.5)}</g>`), step(10, `<g class="clue">${stitches(down, 2.7, 6, 4)}</g>`), step(11, `<g class="clue">${stitches(home, 2.7, 7, 4)}${arrow(home, 0.62, 6.5)}</g>`),
    at(...s.to([35.05, 34.72]), ship(), 0.55), town(perga), town(attalia), town(iconium), town(seleucia),
    '</g>',
  ].join('');
  const view: [number, number] = [20, 210];
  return {
    id: 'paul-first-way', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: TAP,
    title: t('走出去，又走回来', 'Out and back again'),
    lead: t('红线是去的路，红色针脚是回来的路。有人推算，这是主后 47 至 48 年。', 'The red line is the way out, and the red stitches are the way back. By one reckoning this was about AD 47 to 48.'),
    note: t('使徒行传写了去过的地方和先后。中间的路和航线都是猜的，不是准确的路。虚线圈表示地点不确定：特庇一般认为是凯尔蒂土丘，也有人提出别处。另一条针脚是约翰·马可回耶路撒冷的方向，他走哪条路，经文没有说。回来的时候，经文没有提塞浦路斯。', 'Acts gives the places and their order. The roads and the ways by sea between them are guesses; they are not exact. A dashed ring means that the site is not certain: Derbe is usually placed at Kerti Höyük, but other sites have been proposed. The other stitches show the direction in which John Mark went back to Jerusalem; the text does not say by which way. For the way home the text does not mention Cyprus.'),
    tasks: [
      { ask: t('约翰·马可在哪里离开他们？点一点。', 'Where did John Mark leave them? Tap it.'), tap: 'Perga', refs: ['Acts 13:13'], view: [90, h], yes: t('对，是别加。', 'Yes, Perga.'), no: t('不对。找他们离开帕弗以后的那一站。', 'is not the place. Look for the stop after Paphos.') },
      { ask: t('他们在哪座城转身往回走？点一点。', 'In which city did they turn round and go back? Tap it.'), tap: 'Derbe', refs: ['Acts 14:20-21'], view, yes: t('对，是特庇。', 'Yes, Derbe.'), no: t('不对。找路司得以后的那一站。', 'is not the place. Look for the stop after Lystra.') },
    ],
    labels: [
      put(s, antioch, t('叙利亚的安提阿', 'Antioch in Syria'), { side: 't', dx: -13, knot: true, facts: [1, 11] }), put(s, salamis, t('撒拉米', 'Salamis'), { side: 'b', knot: true, facts: [2] }), put(s, paphos, t('帕弗', 'Paphos'), { side: 'l', knot: true, facts: [3] }),
      put(s, perga, t('别加', 'Perga'), { side: 'r', facts: [4, 10] }), put(s, attalia, t('亚大利', 'Attalia'), { side: 'b', dx: -6, facts: [10] }),
      put(s, pisidia, t('彼西底的安提阿', 'Antioch in Pisidia'), { side: 't', knot: true, facts: [5, 9] }), put(s, [32.55, 38.03], t('以哥念', 'Iconium'), { side: 'r', facts: [6, 9] }), put(s, lystra, t('路司得', 'Lystra'), { side: 'l', knot: true, facts: [7, 9] }), put(s, derbe, t('特庇', 'Derbe'), { side: 'r', knot: true, unsure: true, facts: [8] }),
      put(s, [32.9, 35.62], t('塞浦路斯', 'Cyprus'), { side: 'c', kind: 'note' }),
    ],
    facts: [
      fact(t('叙利亚的安提阿', 'Antioch in Syria'), t('教会照圣灵说的，打发巴拿巴和扫罗出去。他们下到海边的西流基，坐船往塞浦路斯，约翰·马可作帮手。', 'At the word of the Holy Spirit the church sends out Barnabas and Saul. They go down to Seleucia on the coast and sail for Cyprus, with John Mark as their helper.'), 'Acts 13:2-5'),
      fact(t('撒拉米', 'Salamis'), t('他们在犹太人的各会堂里讲神的道。塞浦路斯是巴拿巴出生的地方。', 'They speak God’s word in the synagogues of the Jews. Cyprus is where Barnabas was born.'), 'Acts 13:5', 'Acts 4:36'),
      fact(t('帕弗', 'Paphos'), t('方伯士求·保罗请他们来，要听神的道，后来就信了。经文在这里说，扫罗又名保罗。', 'The proconsul Sergius Paulus asks to hear God’s word, and he comes to believe. Here the text says that Saul is also called Paul.'), 'Acts 13:6-12'),
      fact(t('别加', 'Perga'), t('约翰·马可离开他们，回耶路撒冷去。经文没有说为什么。', 'John Mark leaves them and goes back to Jerusalem. The text does not say why.'), 'Acts 13:13'),
      fact(t('彼西底的安提阿', 'Antioch in Pisidia'), t('保罗在会堂里讲耶稣，许多人跟从。城里有些犹太人说动了有名望的人，二人就被赶走。', 'Paul speaks about Jesus in the synagogue, and many follow. Some of the Jewish people of the city win over its leading people, and the two are driven out.'), 'Acts 13:14-50'),
      fact(t('以哥念', 'Iconium'), t('许多犹太人和希腊人信了。有些外邦人和犹太人，同他们的官长，要用石头打二人。二人就逃走。', 'Many Jews and Greeks believe. Some of the Gentiles and Jews, with their rulers, want to stone the two, so they flee.'), 'Acts 14:1-6'),
      fact(t('路司得', 'Lystra'), t('一个从来没有走过路的人起来行走。后来，从彼西底的安提阿和以哥念来的一些犹太人说动众人，保罗被石头打，又起来了。', 'A man who has never walked gets up and walks. Then some Jews from Antioch in Pisidia and Iconium win over the crowd. Paul is stoned, but he gets up again.'), 'Acts 14:8-20'),
      fact(t('特庇', 'Derbe'), t('许多人作了门徒。二人转身，回到先前去过的城。', 'Many become disciples. Here the two turn round and go back to the cities they have come from.'), 'Acts 14:20-21'),
      fact(t('再走一遍', 'The same cities again'), t('他们又到路司得、以哥念和安提阿，坚固门徒的心，在各教会选立长老。', 'They visit Lystra, Iconium and Antioch again. They strengthen the disciples and appoint elders in every church.'), 'Acts 14:21-23'),
      fact(t('别加和亚大利', 'Perga and Attalia'), t('他们在别加讲道，又下到亚大利，从那里坐船。', 'They speak the word in Perga and go down to Attalia. From there they sail.'), 'Acts 14:24-26'),
      fact(t('回到安提阿', 'Home in Antioch'), t('他们聚集教会，讲神怎样为外邦人开了信道的门。外邦人就是犹太人以外的人。', 'They gather the church and tell how God has opened a door of faith to the Gentiles, people who are not Jews.'), 'Acts 14:26-27'),
    ],
  };
}

export const acts10 = (): Figure[] => [turns(), firstWay()];

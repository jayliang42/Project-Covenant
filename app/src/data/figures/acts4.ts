// Three drawings for the unit story-divided in which the reader does something: go down into the Jordan
// seven times with Naaman, look again with Elisha’s servant, and see what two kings take away and restore.
// God is never drawn. People have no faces.
import type { Figure, Label, Sheet, Text } from './types.ts';
import { at, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { RAD, again, edges, oval, person, solid, store } from './acts-kit.ts';
import { altar, jar, star } from './motifs.ts';

const t = (zh: string, en: string): Text => ({ zh, en });

// ==================== seven times in the Jordan ====================
/** A man seen from behind, 0 at the waist: head at −86, feet at 84. Bare skin above a linen cloth. */
const bather = (ill: boolean) => {
  const back: P[] = [[-17, 6], [-18, -14], [-20, -34], [-12, -54], [-6, -58], [6, -58], [12, -54], [20, -34], [18, -14], [17, 6]];
  const left: P[] = [[-14, -54], [-26, -51], [-32, -40], [-35, -20], [-38, 2], [-37, 14], [-31, 14], [-28, 0], [-25, -18], [-20, -33]];
  const right = left.map(([x, y]): P => [-x, y]);
  const cloth: P[] = [[-18, 2], [18, 2], [23, 38], [0, 41], [-23, 38]];
  const spots: P[][] = [
    [[-12, -44], [-5, -48], [-1, -42], [-5, -35], [-12, -37]], [[5, -31], [12, -33], [14, -25], [8, -20], [4, -25]], [[-13, -20], [-7, -22], [-4, -15], [-9, -9], [-14, -13]],
    [[-32, -36], [-27, -38], [-25, -30], [-29, -25], [-33, -29]], [[27, -20], [31, -22], [34, -14], [32, -7], [28, -11]], [[9, -50], [15, -50], [17, -45], [11, -43]], [[3, -10], [8, -11], [8, -5], [3, -4]],
  ];
  return [
    ink([[-9, 36], [-10, 58], [-10, 82]], { w: 11, taper: 0 }), ink([[9, 36], [10, 58], [10, 82]], { w: 11, taper: 0 }), solid([[-17, 84], [-15, 79], [-5, 79], [-4, 84]]), solid([[17, 84], [15, 79], [5, 79], [4, 84]]),
    wash('ochre', left, true, [0, 0]), wash('ochre', right, true, [0, 0]), wash('ochre', back, false, [0, 0]), wash('ochre', [[-6, -56], [-6, -68], [6, -68], [6, -56]], false, [0, 0]),
    wash('paper', cloth, false, [0, 0]), edges([...cloth, cloth[0]], 1.7), ink([[-6, 6], [-8, 36]], 1), ink([[7, 6], [9, 36]], 1),
    ink(left, 1.8), ink(right, 1.8), ink([[-18, 2], [-18, -14], [-20, -32]], 1.5), ink([[18, 2], [18, -14], [20, -32]], 1.5), ink([[-14, -54], [-7, -58], [-6, -64]], 1.8), ink([[14, -54], [7, -58], [6, -64]], 1.8),
    ink([[0, -46], [1, -24], [0, -2]], 1.1), ink([[-13, -40], [-9, -32], [-5, -30]], 0.9), ink([[13, -40], [9, -33], [5, -30]], 0.9),
    solid([[-9, -62], [-11, -74], [-7, -84], [0, -87], [7, -84], [11, -74], [9, -62], [4, -59], [-4, -59]]),
    ill ? spots.map((s) => wash('paper', s, true, [0, 0]) + ink(s, { w: 0.9, closed: true })).join('') : '',
  ].join('');
};
const reed = (h: number, lean = 2) => ink([[0, 0], [lean * 0.3, -h * 0.5], [lean, -h]], 1.3) + solid([[lean - 1.6, -h + 2], [lean, -h - 8], [lean + 1.8, -h + 2]]);
type Pen = 'ink' | 'thread';
const draw = (pen: Pen, p: P[], w: number, taper = 0.3) => (pen === 'ink' ? ink(p, { w, taper }) : thread(p, { w, taper }));
/** A horse with a chariot behind it, facing left, about 34 units high: in dark ink, or in the red of fire. */
const chariot = (pen: Pen) => [
  solid([[-28, -21], [-26, -26], [-20, -31], [-18, -35.6], [-15.4, -31], [-9, -25], [-4, -20.6], [5, -19.6], [13, -20.6], [16.4, -15], [13, -9.6], [4, -9], [-5, -9], [-10.6, -13], [-14, -21], [-19, -22.6], [-25, -19.4]], pen),
  draw(pen, [[-8, -11], [-15, -8], [-14, -2]], 2.6), draw(pen, [[-5, -10], [-6, -5], [-9, 0]], 2.6), draw(pen, [[9, -11], [8, -5], [11, 0]], 2.6), draw(pen, [[13, -12], [17, -7], [19, 0]], 2.6), draw(pen, [[15, -18], [21, -15], [22, -7]], 2.4),
  draw(pen, [[-6, -14.6], [14, -13.6], [32, -11]], 1.6, 0.1), draw(pen, oval(43, -8.6, 8.6, 8.6, 0, 345, 16), 2, 0.1),
  ...[0, 45, 90, 135].map((a) => draw(pen, oval(43, -8.6, 8, 8, a, a + 180, 2), 1.1, 0.1)),
  solid([[29, -10], [28, -24], [33, -22], [40, -17], [52, -16], [52, -11]], pen),
].join('');

export function naaman(): Sheet {
  const [CX, CY] = [160, 146];
  // One thread runs outward from him in seven turns, like the rings on the water after each time.
  const ringAt = (turns: number): P => { const a = (90 + turns * 360) * RAD; const r = 32 + turns * 16.4; return [CX + Math.cos(a) * r, CY + Math.sin(a) * r * 0.42]; };
  const ring = (k: number) => thread(Array.from({ length: 34 }, (_, i) => ringAt(k - 1 + i / 33)), { w: 2.9, taper: k === 1 || k === 7 ? 0.4 : 0.05 });
  /** What is under the water cannot be seen, also while he goes down. */
  const body = (ill: boolean) => `<g clip-path="url(#a4-over)"><g class="a4-dip">${at(CX, CY, again(ill ? 'a4-ill' : 'a4-well', 0, 0))}</g></g>`;
  const lap = ink([[CX - 45, CY + 2], [CX - 30, CY + 6], [CX, CY + 8], [CX + 30, CY + 6], [CX + 45, CY + 2]], 1.5);
  const bank: P[] = [[-4, 84], [30, 88], [70, 83], [120, 87], [170, 82], [230, 87], [280, 83], [324, 86]];
  const rise: P[] = [[-4, 60], [50, 52], [120, 58], [200, 50], [270, 57], [324, 52]];
  // Each time he goes under and comes up again. Who asks for less motion sees him standing in the water.
  const live = '.is-walking.is-live [data-step]:not(.is-ahead)>';
  const motion = `<style>@media screen{.is-live .a4-one.is-gone{opacity:0;transition:none}}@media screen and (prefers-reduced-motion:no-preference){${live}.a4-one:not(.is-gone) .a4-dip{animation:a4-dip 1.5s ease-in-out}${live}.a4-one:not(.is-gone) .a4-new{animation:a4-new 1.5s step-end}${live}.a4-one:not(.is-gone) .a4-old{animation:a4-old 1.5s step-end}${live}.a4-ring{animation:a4-ring 1.7s ease-out}}@keyframes a4-dip{0%,100%{transform:translateY(0)}42%,60%{transform:translateY(98px)}}@keyframes a4-new{0%{opacity:0}50%,100%{opacity:1}}@keyframes a4-old{0%{opacity:1}50%,100%{opacity:0}}@keyframes a4-ring{0%,55%{opacity:0}100%{opacity:1}}</style>`;
  const art = [
    `<defs>${store('a4-ill', bather(true))}${store('a4-well', bather(false))}<clipPath id="a4-over"><rect x="0" y="-20" width="320" height="${CY + 27}"/></clipPath></defs>`, motion,
    wash('water', [[-4, 84], [324, 84], [324, 238], [-4, 238]], false, [0, 0]),
    wash('shade', [...rise, ...bank.slice().reverse()], false, [0, 0]), ink(bank, 1.7), ink(rise, 1.2),
    ...[[96, 86, 20], [102, 87, 26], [109, 86, 17], [214, 87, 22], [220, 87, 16], [306, 86, 22], [312, 86, 17]].map(([x, y, h], i) => at(x, y, reed(h, i % 2 ? 3 : -2))),
    // Those who came with him wait on the bank.
    at(236, 74, chariot('ink'), 0.82), at(296, 76, person(), 1.1), at(190, 72, person(), 1.05), at(204, 74, person(), 1.15),
    // Before he goes down.
    `<g data-gone="1" class="a4-one">${at(48, 50, again('a4-ill', 0, 0), 0.43)}</g>`,
    ...[[20, 112], [262, 108], [22, 214], [288, 210], [70, 100], [226, 226], [96, 228]].map(([x, y]) => ink([[x, y], [x + 8, y - 2.4], [x + 16, y], [x + 25, y - 2]], 1.1)),
    // The rings lie on the water, and he stands in the middle of them.
    ...Array.from({ length: 7 }, (_, i) => step(i + 1, `<g class="a4-ring">${ring(i + 1)}</g>`)),
    ...Array.from({ length: 6 }, (_, i) => step(i + 1, `<g data-gone="${i + 2}" class="a4-one">${body(true)}${lap}</g>`)),
    step(7, `<g class="a4-one"><g class="a4-new">${body(false)}</g><g class="a4-old" style="opacity:0">${body(true)}</g>${lap}</g>`),
  ].join('');
  // The first number is in front of him, then one to the left and one to the right, so that none covers another.
  const knots = [0.98, 0.2, 0.8, 0.2, 0.8, 0.2, 0.8].map((share, i): Label => { const [x, y] = ringAt(i + share); return { x, y, text: t(`第 ${i + 1} 回`, `time ${i + 1}`), side: 'c', knot: true, bare: true, facts: [i + 1] }; });
  const down = t('再下去一回', 'Down again');
  const refs = ['2 Kings 5:14'];
  return {
    id: 'naaman-seven', kind: 'sheet', w: 320, h: 236, whole: true, asks: true, art, labels: knots,
    walk: t('和他一起下水', 'Go down with him'),
    title: t('约旦河里七回', 'Seven times in the Jordan'),
    lead: t('先知叫乃缦在约旦河里沐浴七回，就必洁净。乃缦来到河边。', 'The prophet has told Naaman to wash in the Jordan seven times, and he will be clean. Naaman comes to the river.'),
    note: t('经文写他沐浴七回，然后写他洁净了。前六回以后他的皮肤怎样，经文没有写，图上画成没有变化。这一节也没有描写他的皮肤，斑点只是示意。岸上的人和车马有多少，乃缦穿什么，经文也没有写。这是神那一次医治乃缦的方式，不是治皮肤病的方法。生病的人仍然应当看医生。', 'The text says that he dipped himself seven times, and then that he was clean. It does not say how his skin was after the first six times; the drawing shows no change. This verse does not describe his skin either, so the patches only give an idea. The text does not say how many people, horses and chariots were on the bank, or what Naaman wore. This was how God healed Naaman that time. It is not a treatment for skin disease. People who are ill should still see a doctor.'),
    facts: [
      { name: t('第一回', 'Once'), text: t('他照着神人的话下到河里。还差六回。', 'He goes down, as the man of God said. Six more to go.'), refs: ['2 Kings 5:10-14'], ask: t('下到水里', 'Go down') },
      { name: t('第二回', 'Twice'), text: t('还差五回。', 'Five more to go.'), refs, ask: down },
      { name: t('第三回', 'Three times'), text: t('还差四回。', 'Four more to go.'), refs, ask: down },
      { name: t('第四回', 'Four times'), text: t('还差三回。经文没有写他在水里想什么。', 'Three more to go. The text does not say what he is thinking in the water.'), refs, ask: down },
      { name: t('第五回', 'Five times'), text: t('还差两回。', 'Two more to go.'), refs, ask: down },
      { name: t('第六回', 'Six times'), text: t('还差一回。', 'One more to go.'), refs, ask: down },
      { name: t('第七回', 'Seven times'), text: t('“他的肉复原，好像小孩子的肉，他就洁净了。”', '“His flesh was restored like the flesh of a little child, and he was clean.”'), refs, ask: down },
    ],
  };
}

// ==================== what the servant sees ====================
/** Someone seen from behind, about 80 units high: a robe and a covered head. */
const robed = (arms: P[][]) => {
  const robe: P[] = [[-15, 0], [-13, -26], [-13, -48], [-6, -57], [6, -57], [13, -48], [13, -26], [15, 0]];
  const head: P[] = [[-9, -50], [-10, -66], [-6, -76], [0, -79], [6, -76], [10, -66], [9, -50], [0, -46]];
  // A pale edge keeps him clear of the army behind him.
  const pale = (p: P[], k: number) => wash('paper', p.map(([x, y]): P => [x * k, y * (1 + (k - 1) * 0.35)]), true, [0, 0]);
  const folds: P[][] = [[[-5, -38], [-6, -20], [-7, -5]], [[5, -34], [6, -18], [7, -5]]];
  return pale(robe, 1.12) + pale(head, 1.16) + arms.map((a) => ink(a, { w: 10.5, taper: 0 }).replace('class="ink"', 'class="wash paper"')).join('') + arms.map((a) => ink(a, { w: 6.4, taper: 0.2 })).join('') + solid(robe) + solid(head)
    + folds.map((f) => solid([f[0], [f[1][0] - 0.6, f[1][1]], f[2], [f[1][0] + 0.7, f[1][1]]], 'wash paper')).join('');
};
const flame = (h: number) => solid([[-h * 0.2, 0], [-h * 0.26, -h * 0.32], [-h * 0.02, -h * 0.62], [h * 0.04, -h], [h * 0.26, -h * 0.5], [h * 0.22, -h * 0.14], [h * 0.1, 0]], 'thread');
/** The same horse and chariot in red, with flames along the mane, the back and the chariot. */
const fiery = () => chariot('thread') + [[-15, -31, 9], [-9, -26, 10], [-2, -20, 9], [6, -19, 10], [13, -20, 9], [29, -22, 11], [36, -18, 10], [44, -16, 12], [51, -14, 9]].map(([x, y, h]) => at(x, y, flame(h))).join('');

export function dothan(): Sheet {
  const ridge: P[] = [[-4, 78], [26, 58], [58, 48], [88, 30], [122, 34], [150, 18], [186, 26], [214, 20], [246, 40], [280, 46], [324, 70]];
  const foot = 150;
  const onTheHill: [number, number, number][] = [
    [104, 52, 0.42], [148, 44, 0.42], [194, 48, 0.42], [232, 58, 0.42],
    [32, 82, 0.5], [80, 78, 0.5], [129, 73, 0.5], [179, 74, 0.5], [229, 79, 0.5], [277, 83, 0.5],
    [22, 111, 0.6], [81, 108, 0.6], [142, 104, 0.6], [203, 106, 0.6], [264, 111, 0.6],
    [26, 142, 0.72], [89, 139, 0.72], [152, 137, 0.72], [215, 139, 0.72], [277, 142, 0.72],
  ];
  const men: P[] = [[8, 170], [24, 174], [84, 168], [96, 172], [150, 168], [161, 172], [216, 170], [228, 173], [292, 170], [306, 174], [14, 198], [70, 200], [82, 197], [150, 200], [226, 199], [240, 196], [300, 200]];
  const cars: [number, number, number][] = [[34, 176, 0.8], [104, 178, 0.8], [172, 176, 0.8], [240, 178, 0.8], [28, 206, 0.95], [98, 208, 0.95], [178, 207, 0.95], [252, 207, 0.95]];
  const wall = 222;
  const top: P[] = [[-4, wall]];
  for (let x = -4; x < 324; x += 41) top.push([x + 24, wall], [x + 24, wall + 9], [x + 41, wall + 9], [x + 41, wall]);
  const joints = [0, 1, 2].map((r) => ink([[-4, wall + 17 + r * 11], [160, wall + 18 + r * 11], [324, wall + 17 + r * 11]], 1) + Array.from({ length: 8 }, (_, i) => ink([[10 + i * 42 + (r % 2) * 20, wall + 17 + r * 11], [10.4 + i * 42 + (r % 2) * 20, wall + 28 + r * 11]], 1)).join('')).join('');
  const soldier = person() + ink([[6, 0], [6, -31]], { w: 1.3, taper: 0.1 }) + solid([[6, -36], [7.8, -31], [6, -29], [4.2, -31]]);
  const art = [
    `<defs>${store('a4-fire', fiery())}${store('a4-car', chariot('ink'))}${store('a4-man', soldier)}</defs>`,
    // The night is over when the servant goes out.
    `<g data-gone="2">${[[24, 22], [62, 12], [120, 10], [252, 12], [296, 26]].map(([x, y]) => star(x, y, 3.4)).join('')}</g>`,
    wash('ochre', [...ridge, [324, foot + 6], [-4, foot + 6]], false, [0, 0]), ink(ridge, 1.9),
    ...[[40, 66], [72, 92], [128, 56], [168, 88], [204, 58], [262, 72], [112, 120], [214, 122], [28, 120], [284, 112]].map(([x, y]) => ink([[x, y], [x + 7, y - 5], [x + 14, y - 1]], 1) + ink([[x + 8, y - 4], [x + 10, y + 3]], 0.8)),
    ink([[-4, foot + 7], [90, foot + 4], [200, foot + 7], [324, foot + 4]], 1.3),
    step(5, onTheHill.map(([x, y, s]) => again('a4-fire', x, y, s)).join('')),
    step(1, cars.map(([x, y, s]) => again('a4-car', x, y, s)).join('') + men.map(([x, y]) => again('a4-man', x, y, y > 185 ? 1.1 : 0.9)).join('')),
    wash('shade', [...top, [324, 262], [-4, 262]], false, [0, 0]), edges(top, 1.9), joints,
    step(2, at(206, 244, robed([[[-11, -50], [-18, -36], [-15, -22]], [[11, -50], [18, -36], [15, -22]]]))),
    step(3, at(126, 246, robed([]), 1.06)),
    step(4, at(126, 246, robed([[[-11, -50], [-24, -62], [-28, -84]], [[11, -50], [24, -62], [28, -84]]]), 1.06)),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, ...facts: number[]): Label => ({ x, y, text: t(zh, en), side: 'c', bare: true, facts });
  return {
    id: 'who-sees', kind: 'sheet', w: 320, h: 262, whole: true, asks: true, art,
    labels: [word(60, 190, '亚兰军', 'the Syrian army', 1), word(206, 200, '仆人', 'the servant', 2), word(126, 200, '以利沙', 'Elisha', 3), word(126, 170, '祷告', 'the prayer', 4), word(160, 90, '火车火马', 'horses and chariots of fire', 5)],
    walk: t('看城外有什么', 'Look out from the city'),
    title: t('仆人看见什么？', 'What does the servant see?'),
    lead: t('亚兰王要捉拿先知以利沙。以利沙在多坍城里。', 'The king of Syria wants to seize the prophet Elisha. Elisha is in the city of Dothan.'),
    note: t('图上只画了城的一边。敌军围着整座城，火车火马围绕以利沙。火车火马是火的战车和马，经文没有说有多少。经文也没有说两个人站在哪里。敌军的人数、山的样子和祷告的姿势都是猜的。', 'The drawing shows only one side of the city. The army was all around it, and the chariots of fire were around Elisha. The text does not say how many chariots of fire there were, or where the two men stood. The size of the army, the shape of the hill and the way Elisha prays are guesses.'),
    facts: [
      { name: t('夜间', 'By night'), text: t('亚兰王打发车马和大军来。他们夜间到了，围困那城。', 'The king sends horses, chariots and a great army. They come by night and surround the city.'), refs: ['2 Kings 6:14'], ask: t('夜里', 'That night') },
      { name: t('清早', 'Early in the morning'), text: t('仆人出去，看见车马军兵围困了城。他说：“哀哉！我主啊，我们怎样行才好呢？”', 'The servant goes out and sees the army around the city. He says, “Alas, my master! What shall we do?”'), refs: ['2 Kings 6:15'], ask: t('天亮了', 'Morning comes') },
      { name: t('以利沙回答', 'Elisha answers'), text: t('“不要惧怕！与我们同在的比与他们同在的更多。”仆人还看不见与他们同在的是谁。', '“Don’t be afraid; for those who are with us are more than those who are with them.” The servant does not yet see who is with them.'), refs: ['2 Kings 6:16'], ask: t('怎么办？', 'What shall they do?') },
      { name: t('以利沙祷告', 'Elisha prays'), text: t('“耶和华啊，求你开这少年人的眼目，使他能看见。”', '“Yahweh, please open his eyes, that he may see.”'), refs: ['2 Kings 6:17'], ask: t('他们在哪里？', 'Where are they?') },
      { name: t('仆人看见了', 'The servant sees'), text: t('耶和华开他的眼目，他就看见满山有火车火马围绕以利沙。', 'Yahweh opens his eyes. He sees the mountain full of horses and chariots of fire around Elisha.'), refs: ['2 Kings 6:17'], ask: t('再看一次', 'Look again') },
    ],
  };
}

// ==================== what two kings take away and restore ====================
/** A stone set up on end, and a wooden pole: the pillars and the Asherah of the high places. */
const pillar = () => wash('shade', [[-6, 0], [-6.6, -20], [-2, -28], [4, -26], [6.6, -18], [6, 0]], true, [0, 0]) + ink([[-6, 0], [-6.8, -19], [-2, -28.6], [4, -26.6], [6.8, -18], [6, 0]], 1.6) + ink([[-2, -20], [0, -12], [-1, -5]], 0.9);
const pole = () => ink([[0, 0], [0.4, -20], [0, -38]], { w: 3.4, taper: 0.1 }) + [[-31, 8], [-23, 9.5], [-15, 8]].map(([y, r]) => ink([[-r, y - 5], [-r * 0.5, y], [0, y + 0.6], [r * 0.5, y], [r, y - 5]], 1.7)).join('');
/** The bronze serpent on its pole. */
const serpent = () => {
  const s: P[] = [[8, -16], [-6, -20], [-7, -27], [7, -30], [8, -37], [-6, -40], [-8, -47], [-2, -54], [6, -56], [11, -60]];
  return ink([[0, 0], [0.6, -28], [0, -56]], { w: 3, taper: 0.05 }) + ink([[-13, -49], [13, -50]], { w: 2.8, taper: 0.1 }) + ink(s, { w: 5.4, taper: 0.25 }) + ink(s, { w: 3, taper: 0.4 }).replace('class="ink"', 'class="wash ochre"') + dot(11.4, -60.4, 3);
};
const king = (arms: P[][]) => {
  const crown: P[] = [[-6.6, -55], [-7.4, -64], [-3.4, -60], [0, -66], [3.4, -60], [7.4, -64], [6.6, -55]];
  return solid([[-12, 0], [-10, -20], [-9, -38], [-4, -44], [4, -44], [9, -38], [10, -20], [12, 0]]) + dot(0, -51.4, 6.6) + wash('ochre', crown, false, [0, 0]) + edges([...crown, crown[0]], 1.3) + arms.map((a) => ink(a, { w: 4.6, taper: 0.1 })).join('');
};
/** Shaphan, facing left, with both hands forward. */
const robedMan = () => solid([[-9, 0], [-8, -16], [-7, -32], [-3, -37], [3, -37], [7, -32], [8, -16], [9, 0]]) + dot(0, -42.6, 5.4) + ink([[-5, -32], [-11, -26], [-15, -25]], { w: 3.6, taper: 0.1 });
const tablets = () => [-7, 7].map((x) => { const p: P[] = [[x - 6.4, 0], [x - 6.4, -13], [x - 3, -18], [x + 3, -18], [x + 6.4, -13], [x + 6.4, 0]]; return wash('paper', p, false, [0, 0]) + edges([...p, p[0]], 1.4) + [-12, -8, -4].map((y) => ink([[x - 3.6, y], [x + 3.4, y + 0.3]], 0.9)).join(''); }).join('');
/** An open scroll. */
const book = () => wash('paper', [[-15, -9], [15, -9], [15, 9], [-15, 9]], false, [0, 0]) + ink([[-15, -9], [15, -9.4]], 1.3) + ink([[-15, 9], [15, 9.4]], 1.3) + [-5, -1.6, 1.8, 5.2].map((y, i) => ink([[-10, y], [10 - (i % 2) * 5, y + 0.3]], 1)).join('') + [-16, 16].map((x) => ink([[x, -13], [x, 13]], { w: 4.4, taper: 0.15 })).join('');
const temple = () => {
  const front: P[] = [[-34, 0], [-34, -62], [34, -62], [34, 0]];
  const post = (x: number) => wash('paper', [[x - 4, 0], [x - 4, -50], [x + 4, -50], [x + 4, 0]], false, [0, 0]) + ink([[x - 4, 0], [x - 4, -50]], 1.4) + ink([[x + 4, 0], [x + 4, -50]], 1.4) + ink([[x - 6.4, -52], [x, -57], [x + 6.4, -52], [x, -49.6], [x - 6.4, -52]], 1.4);
  return wash('ochre', front, false, [0, 0]) + edges(front, 1.8) + ink([[-38, -62], [0, -63], [38, -62]], 2.2) + ink([[-38, -67], [0, -68], [38, -67]], 1.5) + '<path class="door" d="M-13 0L-13 -42L13 -42L13 0Z"/>' + post(-23) + post(23) + ink([[-42, 0.6], [0, 1.4], [42, 0.6]], 1.6);
};
/** A family on the ground around a cloth with bread. */
const sits = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
const cloth = () => wash('paper', [[-17, 0], [0, -5], [17, 0], [0, 5]], true, [0, 0]) + ink([[-17, 0], [0, -5], [17, 0], [0, 5]], { w: 1.1, closed: true }) + [[-5, 0], [5, 0.4]].map(([x, y]) => solid(oval(x, y, 3.8, 1.9, 0, 330, 9), 'wash ochre') + ink(oval(x, y, 3.8, 1.9, 0, 330, 9), 0.9)).join('');
const family = () => at(-9, -4, sits()) + at(9, -4, sits(), 0.8) + cloth() + at(-23, 3, sits()) + at(23, 3, sits(), 0.9);

export function reforms(): Sheet {
  const [A, B] = [100, 220];
  const hill = (y: number) => { const p: P[] = [[-4, y - 8], [10, y - 24], [40, y - 33], [80, y - 34], [112, y - 22], [134, y]]; return wash('ochre', [...p, [-4, y]], false, [0, 0]) + ink(p, 1.7) + ink([[30, y - 14], [40, y - 18], [52, y - 15]], 0.9) + ink([[74, y - 12], [84, y - 16], [94, y - 12]], 0.9); };
  const high = (y: number) => at(30, y - 30, altar(), 1.1) + at(62, y - 33, pillar(), 1.05) + at(92, y - 30, pole(), 1.05);
  const ground = (y: number) => ink([[-4, y], [100, y + 1.4], [220, y], [324, y + 1]], 1.6);
  const crowd = [[281, 0, 1.15], [294, 2, 1.25], [308, 0, 1.15], [287, 10, 1.3], [301, 12, 0.9], [312, 11, 1.25]].map(([x, y, s]) => at(x, B + y, person(), s)).join('');
  const art = [
    `<defs>${store('a4-kin', family())}</defs>`,
    hill(A), ground(A), `<g data-gone="1">${high(A)}</g>`, `<g data-gone="2">${at(144, A, serpent(), 1.1)}</g>`,
    at(260, A, king([[[-8, -38], [-13, -26], [-9, -18]], [[8, -38], [16, -30], [24, -31]]]), 1.12),
    thread([[-4, A + 7], [60, A + 9], [140, A + 7], [240, A + 9], [300, A + 8]], { w: 3 }),
    step(3, at(299, A - 24, tablets(), 1.1) + ink([[282, A - 35], [290, A - 28], [294, A - 24]], { w: 4.4, taper: 0.2 })),
    // The years between the two kings: the thread is sewn in stitches.
    step(4, stitches([[298, A + 8], [315, A + 12], [306, A + 18], [220, A + 19], [100, A + 18], [14, A + 21], [4, A + 38], [6, B - 60], [2, B + 4]], 2.6, 7, 6) + hill(B) + ground(B) + at(178, B, temple())),
    step(4, `<g data-gone="8">${high(B)}</g><g data-gone="7">${at(184, B - 1, pole().replace(/class="ink"/g, 'style="fill:#e9dfca"'), 0.75)}${at(171, B - 1, jar(), 0.72)}${at(204, B + 4, altar(), 0.7)}</g>`),
    step(5, thread([[-2, B + 7], [60, B + 9], [150, B + 8], [226, B + 9]], { w: 3 }) + at(234, B + 5, king([[[-8, -38], [-13, -28], [-8, -24]], [[8, -38], [13, -28], [8, -24]]]), 1.12) + at(265, B + 5, robedMan(), 1) + `<g data-gone="6">${at(256, B - 20, book(), 0.6)}</g>`),
    step(6, thread([[222, B + 9], [270, B + 17], [324, B + 16]], { w: 3 }) + at(234, B - 24, book(), 0.8) + crowd),
    step(9, [[42, 32], [120, 34], [198, 32], [276, 35]].map(([x, y]) => again('a4-kin', x, B + y)).join('')),
  ].join('');
  const knot = (x: number, y: number, n: number, zh: string, en: string): Label => ({ x, y, text: t(zh, en), side: 'c', knot: true, bare: true, facts: [n] });
  return {
    id: 'two-reforms', kind: 'sheet', w: 320, h: 264, whole: true, asks: true, art,
    labels: [
      knot(117, 60, 1, '邱坛', 'the high places'), knot(143, 18, 2, '铜蛇', 'the bronze serpent'), knot(299, 40, 3, '诫命', 'the commandments'), knot(24, 142, 4, '又有了', 'back again'), knot(234, 140, 5, '一卷书', 'a book'), knot(298, 185, 6, '百姓', 'the people'), knot(178, 140, 7, '圣殿里', 'in the temple'), knot(118, 164, 8, '邱坛', 'the high places'), knot(81, 226, 9, '逾越节', 'the Passover'),
      { x: 195, y: 58, text: t('希西家', 'Hezekiah'), side: 'c', kind: 'note' }, { x: 288, y: 143, text: t('约西亚', 'Josiah'), side: 'c', kind: 'note', facts: [5] },
    ],
    walk: t('一步一步看两位王', 'Look at the two kings step by step'),
    title: t('除掉的和恢复的', 'Taken away and restored'),
    lead: t('希西家和约西亚都作犹大王。这是希西家的时候：山上有邱坛，百姓向铜蛇烧香。', 'Hezekiah and Josiah were both kings of Judah. This is Hezekiah’s time: there are high places on the hills, and people burn incense to a bronze serpent.'),
    note: t('图上的先后照列王纪下。历代志下 34:3-8 说，约西亚在得书以前已经开始除掉邱坛和偶像。历代志还写，希西家修理圣殿，又叫百姓守逾越节（代下 29:3；30:1）。约西亚也杀了撒马利亚各城邱坛的祭司（王下 23:19-20），图上没有画。经文记下这些事，没有叫今天的人照样做。柱像、亚舍拉像、圣殿的样子和人数都是猜的。经文没有说那时铜蛇还挂在杆子上。希西家手里的两块石版只代表诫命。逾越节是在耶路撒冷守的，图上只画了几家人和饼。', 'The order follows 2 Kings. 2 Chronicles 34:3-8 says that Josiah had begun to remove the high places and idols before the book was found. Chronicles also tells that Hezekiah repaired the temple and called the people to keep the Passover (2 Chronicles 29:3; 30:1). Josiah also killed the priests of the high places in the cities of Samaria (2 Kings 23:19-20); that is not drawn. The text records these events and does not tell people today to do the same. The shapes of the pillars, the Asherah and the temple, and the number of people, are guesses. The text does not say that the serpent was still on a pole. The two tablets in Hezekiah’s hand only stand for the commandments. The Passover was kept in Jerusalem; the drawing shows only a few families and bread.'),
    facts: [
      { name: t('邱坛', 'The high places'), text: t('希西家废去邱坛，毁坏柱像，砍下亚舍拉的木像。', 'Hezekiah removes the high places, breaks the pillars and cuts down the Asherah.'), refs: ['2 Kings 18:4'], ask: t('他除掉什么？', 'What does he remove?') },
      { name: t('铜蛇', 'The bronze serpent'), text: t('他打碎摩西所造的铜蛇，因为百姓向它烧香。', 'He breaks in pieces the bronze serpent that Moses had made, because the people burn incense to it.'), refs: ['2 Kings 18:4'], ask: t('还有呢？', 'What else?') },
      { name: t('诫命', 'The commandments'), text: t('他倚靠耶和华，谨守耶和华所吩咐摩西的诫命。', 'He trusts Yahweh and keeps the commandments that Yahweh gave Moses.'), refs: ['2 Kings 18:5-6'], ask: t('他谨守什么？', 'What does he keep?') },
      { name: t('又有了', 'Back again'), text: t('下一个王重新建筑邱坛，又在耶和华的殿里筑坛，立亚舍拉像。', 'The next king builds the high places again. He puts altars and an image of Asherah in Yahweh’s house.'), refs: ['2 Kings 21:3-7'], ask: t('他死了以后呢？', 'After he dies?') },
      { name: t('一卷书', 'A book'), text: t('大祭司在殿里得了律法书。书记沙番读给约西亚听，约西亚就撕裂衣服。', 'The high priest finds the book of the law in the temple. Shaphan the scribe reads it to Josiah, and he tears his clothes.'), refs: ['2 Kings 22:8-11'], ask: t('约西亚呢？', 'And Josiah?') },
      { name: t('念给众人听', 'Read to everyone'), text: t('王把约书念给百姓听，无论大小。他在耶和华面前立约，众民都服从这约。', 'He reads the book to all the people, small and great. He makes a covenant before Yahweh, and they all agree to it.'), refs: ['2 Kings 23:2-3'], ask: t('他怎样做？', 'What does he do?') },
      { name: t('圣殿里', 'In the temple'), text: t('他叫人把别神巴力和亚舍拉的器皿搬出圣殿，又搬出亚舍拉，拆了院中的坛。', 'He clears out the vessels of the other gods Baal and Asherah, and the Asherah too. He breaks down the altars in the courts.'), refs: ['2 Kings 23:4-12'], ask: t('殿里的呢？', 'In the temple?') },
      { name: t('各处的邱坛', 'The high places again'), text: t('他从迦巴到别是巴污秽邱坛，使人不能再用。他又打碎柱像，砍下亚舍拉的木像。', 'From Geba to Beersheba he defiles the high places, so that no one can use them. He breaks the pillars and cuts down the Asherah poles.'), refs: ['2 Kings 23:8-14'], ask: t('山上的呢？', 'On the hills?') },
      { name: t('逾越节', 'The Passover'), text: t('王吩咐众民，照约书上所写的守逾越节。', 'The king tells all the people to keep the Passover, as it is written in the book of the covenant.'), refs: ['2 Kings 23:21-23'], ask: t('恢复什么？', 'What is restored?') },
    ],
  };
}

export const acts4 = (): Figure[] => [naaman(), dothan(), reforms()];

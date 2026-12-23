// Five drawings for the lessons on Jesus, and in each the reader does another thing: find the words that answer,
// follow the sun through one day, open nine windows in any order, let a mat down through a roof, and go down
// through a crowd of five thousand. Jesus is drawn like everyone else: small, without a face and without a halo.
// God the Father is never drawn.
import type { Fact, Figure, Label, Scroll, Sheet, Text } from './types.ts';
import { arrow, at, dot, ink, step, thread, wash, type P } from './pen.ts';
import { hill, house, star } from './motifs.ts';
import { again, bowed, calling, edges, flip, n1, oval, person, solid, spread, store, turn } from './acts-kit.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
type Paint = 'paper' | 'shade' | 'ochre' | 'water';
/** A flat colour with straight sides and a pen edge. */
const box = (cls: Paint, pts: P[], w = 1.4) => wash(cls, pts, false, [0, 0]) + edges([...pts, pts[0]], w);
const rect = (cls: Paint, x: number, y: number, w: number, h: number, pen = 1.4) => box(cls, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], pen);
/** Someone in a long robe, about 50 units high. */
const robe = (arms: P[][]) => solid([[-9, 0], [-8, -18], [-7, -36], [-3, -41], [3, -41], [7, -36], [8, -18], [9, 0], [0, 1]]) + dot(0, -47, 5.6) + arms.map((a) => ink(a, { w: 3.6, taper: 0.15 })).join('');
const LOW: P[] = [[-6, -35], [-10, -25], [-6, -17]];
const DOWN: P[] = [[6, -35], [10, -26], [7, -18]];
const OUT: P[] = [[5, -35], [14, -32], [22, -34]];
const seated = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
const loaf = (r = 6) => wash('ochre', oval(0, 0, r, r * 0.62, 0, 340, 12), true, [0, 0]) + ink(oval(0, 0, r, r * 0.62, 0, 360, 13), { w: 1.2, taper: 0 }) + ink([[-r * 0.4, -r * 0.1], [r * 0.3, -r * 0.2]], 0.8);
const boulder = (r: number, cls: Paint = 'shade') => { const p: P[] = [[-r, 0], [-r * 0.8, -r * 0.6], [-r * 0.1, -r * 0.86], [r * 0.7, -r * 0.6], [r, 0]]; return wash(cls, p, true, [0, 0]) + ink(p, 1.4) + ink([[-r, 0.4], [r, 0.4]], 1); };

// ==================== three tests, three answers ====================
export function answers(): Sheet {
  const row = [40, 118, 196];
  const G = 26; // the ground of each picture, below the middle of its row
  const ground = ink([[4, G], [60, G + 1], [122, G]], 1.4);
  const stones = ground + at(30, G, robe([LOW, DOWN]), 0.98) + ([[56, 7], [74, 9], [94, 7.4], [110, 6]] as P[]).map(([x, r]) => at(x, G, boulder(r))).join('');
  const temple = ground + rect('ochre', 18, G - 46, 82, 46, 1.7) + ink([[13, G - 47.5], [105, G - 48]], { w: 4.4, taper: 0.05 }) + '<path class="door" d="M50 26L50 -6L68 -6L68 26Z"/>'
    + [30, 42, 76, 88].map((x) => rect('paper', x - 3, G - 38, 6, 37, 1.2) + ink([[x - 5, G - 39], [x + 5, G - 39.4]], 2)).join('');
  const peak: P[] = [[2, G], [18, 4], [32, -18], [44, -26], [56, -14], [68, 6], [82, G]];
  const town = () => box('ochre', [[-14, 0], [-14, -16], [-8, -16], [-8, -11], [-3, -11], [-3, -22], [3, -22], [3, -11], [8, -11], [8, -16], [14, -16], [14, 0]], 1.8);
  const lands = wash('shade', peak, false, [0, 0]) + ink(peak, 1.7) + ink([[38, -14], [42, -4]], 0.9) + ink([[52, -4], [58, 6]], 0.9) + ground + ([[82, G, 0.5], [104, G, 0.66], [92, G - 15, 0.4], [114, G - 17, 0.4]] as [number, number, number][]).map(([x, y, s]) => at(x, y, town(), s)).join('');
  // The roll of Deuteronomy, with the three sentences in the order of the book.
  const [X0, X1] = [166, 315];
  const roll = wash('paper', [[X0, 8], [X1, 8], [X1, 230], [X0, 230]], false, [0, 0]) + ink([[X0, 8], [X0 + 0.6, 230]], 1.4) + ink([[X1, 8], [X1 - 0.6, 230]], 1.4)
    + [8, 230].map((y) => ink([[X0 - 5, y], [X1 + 5, y + 0.4]], { w: 7, taper: 0.05 })).join('') + [80, 157].map((y) => ink([[X0 + 12, y], [X1 - 12, y + 0.4]], 0.8)).join('');
  // The threads give the answers, so on the screen each one comes only with its own step.
  const css = '<style>@media screen{.is-live:not(.is-walking) .a7-clue{opacity:0}.is-live.is-walking .a7-clue [data-step].is-ahead{opacity:0}}</style>';
  const line = (from: number, to: number) => { const p: P[] = [[124, from], [136, from], [150, to], [162, to]]; return thread(p, { w: 3, taper: 0.2 }) + arrow(p, 0.98, 8); };
  const art = [css, roll, at(0, row[0], stones), at(0, row[1], temple), at(0, row[2], lands), `<g class="clue a7-clue">${step(1, line(row[0], row[2]))}${step(2, line(row[1] + 4, row[1]))}${step(3, line(row[2], row[0]))}</g>`].join('');
  const verse = (y: number, zh: string, en: string, fact: number): Label => ({ x: 240.5, y, text: t(zh, en), side: 'c', facts: [fact] });
  const view: [number, number] = [0, 238];
  const no = t('是另一次的回答。', 'is his answer to another test.');
  return {
    id: 'three-answers', kind: 'sheet', w: 320, h: 238, whole: true, art,
    labels: [verse(row[0], '事奉他', 'serve him', 3), verse(row[1], '不可试探神', 'do not test God', 2), verse(row[2], '不是单靠食物', 'not bread alone', 1), { x: 44, y: 22, text: t('耶稣', 'Jesus'), side: 'r', kind: 'note' }],
    walk: t('用哪一句回答？', 'Which words answer?'),
    title: t('三次试探，三句回答', 'Three tests, three answers'),
    lead: t('右边是申命记的书卷，上面有摩西说过的三句话。', 'On the right is the roll of Deuteronomy, with three things that Moses said.'),
    note: t('先后照马太福音 4 章。图上没有画魔鬼，也没有画人站在殿顶上。石头、圣殿、高山和书卷的样子都是猜的，经文也没有描写耶稣的样子。书卷上的三句话是缩短的。', 'The order follows Matthew 4. The drawing does not show the devil, and it shows no one on the roof of the temple. The look of the stones, the temple, the mountain and the roll is a guess, and the text does not describe how Jesus looked. The three sentences on the roll are shortened.'),
    tasks: [
      { ask: t('魔鬼叫耶稣把石头变成食物。耶稣用哪一句回答？', 'The devil tells Jesus to turn stones into bread. Which words does Jesus answer with?'), tap: 'not bread alone', refs: ['Deuteronomy 8:3'], view, no,
        yes: t('对。摩西说这句话的时候，讲到吗哪。', 'Yes. Moses said this when he spoke of the manna.') },
      { ask: t('在殿顶上，魔鬼引用诗篇。耶稣用哪一句回答？', 'On the temple roof the devil quotes a psalm. Which words does Jesus answer with?'), tap: 'do not test God', refs: ['Deuteronomy 6:16'], view, no,
        yes: t('对。摩西提到玛撒，百姓在那里试探过神。', 'Yes. Moses speaks of Massah, where the people had tested God.') },
      { ask: t('魔鬼说，拜他就得万国。耶稣用哪一句回答？', 'The devil offers all the kingdoms if Jesus worships him. Which words answer him?'), tap: 'serve him', refs: ['Deuteronomy 6:13'], view, no,
        yes: t('对。三句话都出自申命记。', 'Yes. All three sentences are from Deuteronomy.') },
    ],
    facts: [
      { name: t('石头', 'Stones'), text: t('魔鬼叫耶稣把石头变成食物。耶稣说：“人活着，不是单靠食物。”', 'The devil tells Jesus to make stones into bread. Jesus says, “Man shall not live by bread alone.”'), refs: ['Matthew 4:3-4', 'Deuteronomy 8:3'] },
      { name: t('殿顶', 'The temple roof'), text: t('魔鬼也引用圣经。耶稣没有照他的话做，说：“不可试探主你的神。”', 'The devil quotes Scripture too. Jesus does not do what he says. He answers, “You shall not test the Lord, your God.”'), refs: ['Matthew 4:5-7', 'Deuteronomy 6:16'] },
      { name: t('世上的万国', 'All the kingdoms'), text: t('魔鬼说，拜他就得万国。耶稣说：“当拜主你的神，单要事奉他。”', 'The devil offers them if Jesus worships him. Jesus says, “You shall worship the Lord your God, and you shall serve him only.”'), refs: ['Matthew 4:8-10', 'Deuteronomy 6:13'] },
    ],
  };
}

// ==================== one day in Capernaum ====================
export function day(): Scroll {
  const [W, H, G] = [320, 116, 90];
  // One picture, six screens long. The red thread is the way of the sun: down at evening, under the earth, up again.
  const sun: P[] = [[-20, 30], [80, 20], [250, 13], [430, 12], [620, 13], [800, 19], [890, 36], [950, 60], [990, G], [1040, 102], [1180, 104], [1330, 104], [1470, 103], [1630, 101], [1716, G], [1746, 62], [1800, 38], [1860, 24], [1945, 13]];
  const disc = (x: number, y: number) => wash('ochre', oval(x, y, 11, 11, 0, 340, 16), true, [0, 0]) + ink(oval(x, y, 11, 11, 0, 360, 17), { w: 1.6, taper: 0 }) + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return ink([[x + c * 14.5, y + s * 14.5], [x + c * 19, y + s * 19]], 1.2); }).join('');
  const hall = (x: number, w: number) => rect('shade', x, 38, w, G - 38, 1.6) + ink([[x - 6, 37], [x + w + 6, 36.6]], { w: 5, taper: 0.04 }) + [x + 14, x + w - 14].map((p) => rect('paper', p - 4, 46, 8, G - 46, 1.2) + ink([[p - 7, 44], [p + 7, 44]], 2.4)).join('');
  const home = (x: number, w = 116) => rect('ochre', x, 38, w, G - 38, 1.6) + ink([[x - 5, 37], [x + w + 5, 36.6]], { w: 5, taper: 0.04 });
  const jesus = (arm = OUT) => at(0, 0, robe([LOW, arm]), 0.92);
  const lies = () => ink([[-7, 0], [0, -1], [15, -0.6]], { w: 5, taper: 0.2 }) + dot(-11, -2, 3.2) + ink([[-16, 3], [18, 3.4]], { w: 2.4, taper: 0.1 });
  const row = (list: [number, number][], who: () => string, y = (_: number) => G) => list.map(([x, s], i) => at(x, y(i), who(), s)).join('');
  const six = [
    // Teaching in the synagogue.
    hall(66, 200) + at(118, G, jesus()) + row([[152, 1.05], [168, 1.15], [185, 1.05], [203, 1.15], [221, 1.05]], seated),
    // The man who is set free sits quietly, and the others look at each other.
    hall(66, 200) + at(134, G, jesus()) + at(176, G, seated(), 1.25) + row([[98, 1.2], [206, 1.25], [222, 1.1], [238, 1.2]], calling),
    // In Simon’s house: he takes her by the hand, and she sits up on the bed.
    home(108) + rect('paper', 168, G - 9, 44, 6, 1.3) + ink([[170, G - 3], [170, G]], 2) + ink([[210, G - 3], [210, G]], 2) + at(142, G, jesus([[5, -35], [14, -28], [23, -25]]))
      + at(180, G - 9, solid([[-7, 0], [-6, -13], [-2, -18], [3, -18], [7, -10], [16, -4], [26, 0]]) + dot(0, -22.6, 3.6) + ink([[-4, -15], [-10, -14], [-17, -14]], { w: 2.6, taper: 0.2 })) + row([[78, 1.2], [92, 1.3], [242, 1.25], [256, 1.15]], person),
    // The whole town at the door. The sun has set and lies under the ground.
    home(8, 78) + '<path class="door" d="M58 90L58 52L78 52L78 90Z"/>' + at(98, G, jesus()) + at(142, G - 2, lies(), 1.15) + row([[126, 1.05], [166, 1.2], [180, 1.05], [236, 1.2], [248, 1.05], [261, 1.2], [274, 1.1], [286, 1.2], [299, 1.05], [312, 1.2]], person, (i) => G + (i % 3) * 1.5),
    // Alone in a deserted place, before the day.
    at(150, G, solid([[-11, 0], [-11, -9], [-6, -19], [1, -22], [6, -18], [8, -8], [13, -3], [13, 0], [0, 1]]) + dot(4, -27, 4.6) + ink([[3, -18], [10, -17], [13, -23]], { w: 3, taper: 0.2 }), 1.05) + ([[34, 9], [62, 6], [246, 8], [292, 11]] as P[]).map(([x, r]) => at(x, G, boulder(r, 'shade'))).join('') + ink([[206, G], [204, G - 8]], 1.1) + ink([[206, G], [210, G - 7]], 1.1),
    // The day comes, and the road goes on to the next towns.
    ink([[126, G - 1], [154, 82], [184, 76], [226, 70], [256, 67]], 1.2) + ink([[140, G], [168, 84], [200, 78], [236, 71], [258, 68]], 1.2) + at(64, G, jesus([[5, -35], [15, -37], [24, -42]])) + row([[24, 1.25], [38, 1.35], [11, 1.15]], person)
      + ([[176, 72, 0.9], [192, 73, 0.8], [246, 64, 0.62], [258, 65, 0.7], [272, 64, 0.6]] as [number, number, number][]).map(([x, y, s]) => at(x, y, house(), s)).join(''),
  ];
  const stars = ([[1290, 18, 3.2], [1330, 34, 2.4], [1372, 14, 3], [1416, 26, 2.4], [1462, 12, 3.2], [1508, 30, 2.6], [1552, 16, 3], [1236, 14, 2.6], [1588, 36, 2.2]] as [number, number, number][]).map(([x, y, r]) => star(x, y, r)).join('');
  const night = (x0: number, x1: number) => wash('shade', [[x0, -10], [x0 + 5, 30], [x0 - 3, 70], [x0 + 4, G + 30], [x1, G + 30], [x1 - 5, 66], [x1 + 4, 28], [x1 - 2, -10]], false, [0, 0]);
  // Night darkens the sky from the sunset to the dawn, above the ground and below it.
  const sky = [`<g opacity=".5">${night(985, 1700)}</g>`, night(1212, 1640), stars, ink([[1270, 66], [1310, 52], [1360, 62], [1410, 46], [1470, 60], [1530, 50], [1580, 66]], 1.3), ink([[1660, 74], [1710, 62], [1770, 68], [1830, 54], [1900, 62], [1960, 56]], 1.1), thread(sun, { w: 3, taper: 0.02 }), disc(200, 15), disc(518, 14), disc(800, 19)].join('');
  // At evening the sun is already under the ground; at dawn half of it has come up.
  const under = wash('ochre', oval(1174, 104, 8.6, 8.6, 0, 340, 16), true, [0, 0]) + ink(oval(1174, 104, 8.6, 8.6, 0, 360, 17), { w: 1.5, taper: 0 });
  const half = disc(1716, G);
  const earth = ink(Array.from({ length: 27 }, (_, i): P => [-10 + i * 76, G + [0, 1.4, 0.4, -0.8][i % 4]]), 1.6);
  const scene = (i: number, f: Omit<Fact, 'ask'>) => {
    const move = (art: string) => `<g transform="translate(${-i * W} 0)">${near(art, i * W - 30, (i + 1) * W + 30)}</g>`;
    return { ...f, art: `<defs><clipPath id="a7-w${i}"><rect x="0" y="-8" width="${W}" height="${H + 8}"/></clipPath><clipPath id="a7-g${i}"><rect x="0" y="-8" width="${W}" height="${G + 8}"/></clipPath></defs><g clip-path="url(#a7-w${i})">${move(sky)}<g clip-path="url(#a7-g${i})">${move(half)}</g>${move(earth + under)}${six[i]}</g>` };
  };
  return {
    id: 'capernaum-day', kind: 'scroll', layout: 'under', w: W, h: H,
    title: t('迦百农的一天', 'One day in Capernaum'),
    lead: t('红线是太阳走的路。往旁边滑，跟着它从安息日走到第二天清早。', 'The red line is the way of the sun. Swipe, and follow it from the Sabbath to the next morning.'),
    note: t('马可写了安息日、日落和天未亮，没有写其他的钟点，所以图上太阳的高低是猜的。会堂、房子和人数也是猜的。图上没有画污鬼。', 'Mark names the Sabbath, the sunset and the time before dawn. He gives no other hours, so the height of the sun is a guess. The look of the synagogue and the house and the number of people are guesses too. The unclean spirit is not drawn.'),
    scenes: [
      scene(0, { name: t('在会堂里', 'In the synagogue'), text: t('安息日，耶稣进会堂教训人。众人很希奇，因为他说话像有权柄的人。', 'On the Sabbath Jesus teaches in the synagogue. The people are astonished, because he teaches with authority.'), refs: ['Mark 1:21-22'] }),
      scene(1, { name: t('一个人得了自由', 'A man is set free'), text: t('会堂里有一个被污鬼附着的人。耶稣吩咐污鬼出来，污鬼就出来了。', 'A man in the synagogue has an unclean spirit. Jesus tells the spirit to come out of him, and it comes out.'), refs: ['Mark 1:23-27'] }),
      scene(2, { name: t('西门的家', 'Simon’s house'), text: t('他们一出会堂就到这里。耶稣拉着西门岳母的手，扶她起来，热就退了。', 'They go there straight from the synagogue. Jesus takes Simon’s mother-in-law by the hand and raises her up, and the fever leaves her.'), refs: ['Mark 1:29-31'] }),
      scene(3, { name: t('日落以后', 'After sunset'), text: t('有人把一切害病的都带来。合城的人聚在门前，耶稣治好了许多人。', 'People bring all who are sick. The whole town gathers at the door, and Jesus heals many.'), refs: ['Mark 1:32-34'] }),
      scene(4, { name: t('天未亮', 'Still dark'), text: t('第二天清早，天未亮，耶稣起来，到旷野地方去，在那里祷告。', 'Early the next morning, while it is still dark, Jesus gets up, goes to a deserted place and prays there.'), refs: ['Mark 1:35'] }),
      scene(5, { name: t('往别处去', 'On to other towns'), text: t('西门找到他，说：“众人都找你。”耶稣说：“我们可以往别处去，到邻近的乡村。”', 'Simon finds him and says, “Everyone is looking for you.” Jesus says, “Let’s go elsewhere into the next towns.”'), refs: ['Mark 1:36-38'] }),
    ],
  };
}
/** Of a long picture, only the strokes that can be seen between two edges. */
const near = (art: string, from: number, to: number) => art.replace(/<path[^>]*>/g, (p) => {
  const xs = [...p.matchAll(/[MLQC ](-?[\d.]+)[ ,]-?[\d.]+/g)].map((m) => Number(m[1]));
  return !xs.length || (Math.max(...xs) > from && Math.min(...xs) < to) ? p : '';
});

// ==================== the sermon behind nine windows ====================
export function sermon(): Sheet {
  const [CX, CY, TW, TH] = [[106, 186, 266], [90, 150, 210], 74, 54];
  const [HX, HY] = [TW / 2, TH / 2];
  const leaf = (s: number) => box('ochre', [[0, -HY], [s * HX, -HY], [s * HX, HY], [0, HY]], 1.6) + [-15, 0, 15].map((y) => ink([[s * 8, y], [s * (HX - 7), y + 0.4]], 0.9)).join('') + dot(s * 4.4, 0, 2);
  const B = 21; // the ground in each window
  const floor = ink([[-33, B], [0, B + 0.8], [33, B]], 1.1);
  const bird = (x: number, y: number, s = 1) => at(x, y, solid([[-7, 0], [-3, -3], [3, -3], [7, -1], [11, -3], [9, 1], [3, 3], [-3, 2.4]]) + ink([[-1, -2], [2, -9], [7, -11]], { w: 2.4, taper: 0.3 }) + ink([[1, -2], [-3, -8], [-9, -9]], { w: 2.2, taper: 0.3 }), s);
  const lily = (x: number, h: number) => { const y = B - h; return ink([[x, B], [x + 1, B - h * 0.5], [x, y]], 1.2) + ink([[x, B - 4], [x - 6, B - 10]], 1.1) + ink([[x, B - 6], [x + 6, B - 12]], 1.1) + box('paper', [[x - 1, y], [x - 6, y - 8], [x - 2, y - 6], [x, y - 11], [x + 2, y - 6], [x + 6, y - 8], [x + 1, y]], 1.2); };
  const home = (x: number, y: number) => rect('ochre', x - 9, y - 15, 18, 15, 1.3) + ink([[x - 11, y - 16], [x + 11, y - 16.4]], { w: 3, taper: 0.05 }) + `<path class="door" d="M${x - 3} ${y}L${x - 3} ${y - 8}L${x + 3} ${y - 8}L${x + 3} ${y}Z"/>`;
  const tablet = (x: number) => box('shade', [[x - 6, B], [x - 6, B - 24], [x - 3, B - 29], [x + 3, B - 29], [x + 6, B - 24], [x + 6, B]], 1.3) + [-20, -15, -10, -5].map((y) => ink([[x - 3.4, B + y], [x + 3.4, B + y + 0.3]], 0.9)).join('');
  const heap: P[] = [[-32, B], [-26, B - 8], [-20, B - 9], [-13, B]];
  const sand: P[] = [[2, B + 3], [8, B - 4], [28, B - 5], [35, B + 3]];
  const pictures = [
    // Someone mourning, someone bent low, someone standing.
    floor + at(-20, B, solid([[-8, 0], [-8, -8], [-4, -13], [3, -12], [8, -5], [9, 0], [0, 1]]) + dot(6, -15, 3.2), 1.15) + at(4, B, bowed(), 0.62) + at(23, B, person(), 1.25),
    // Salt, and a lamp on a stand.
    floor + ink([[6, B], [6, -4]], 2.4) + ink([[-3, B], [6, B - 5], [15, B]], 1.8) + solid([[-5, -8], [18, -8], [12, -2], [1, -2]]) + solid([[4, -10], [5, -16], [8, -21], [10, -14], [8.4, -10]], 'thread') + [[-7, -18], [19, -23], [21, -17], [-5, -23]].map(([x, y]) => ink([[x, y], [x + (x < 0 ? -4 : 4), y - 2.6]], 1.2)).join('') + wash('paper', heap, true, [0, 0]) + ink(heap, 1.2) + [[-26, B - 4], [-21, B - 3], [-23, B - 6]].map(([x, y]) => dot(x, y, 0.7)).join(''),
    // The tablets of the law, and a thread to the heart.
    floor + tablet(-22) + tablet(-9) + at(20, B, person(), 1.5) + thread([[0, B - 16], [9, B - 22], [15, B - 17]], { w: 2, taper: 0.3 }) + dot(20, B - 15, 3, 'thread'),
    // Praying in a room with the door shut.
    rect('shade', -25, -18, 50, B + 18, 1.5) + ink([[-29, -19], [29, -19.4]], { w: 3.4, taper: 0.05 }) + floor + at(-4, B, bowed(), 0.86) + rect('ochre', 14, -5, 9, B + 5, 1.3) + dot(16.6, 9, 1),
    // A chest, and a moth.
    floor + box('ochre', [[-24, B], [-24, 3], [12, 3], [12, B]], 1.5) + box('shade', [[-24, 3], [-28, -12], [8, -12], [12, 3]], 1.4) + [[-17, 1], [-10, -1], [-3, 1], [4, 0]].map(([x, y]) => dot(x, y, 3) + dot(x, y, 2, 'wash ochre')).join('') + ink([[-6, 9], [-6, 15]], 1.8) + at(25, -8, solid([[0, 0], [-6, -5], [-7, 0], [-1, 2]]) + solid([[0, 0], [6, -5], [7, 0], [1, 2]]) + ink([[0, -3], [0, 4]], 1.2)),
    floor + bird(-18, -10, 1.1) + bird(8, -17, 0.8) + lily(-6, 13) + lily(11, 19) + lily(25, 12),
    // One has a beam in the eye, the other a speck.
    floor + at(-18, B, person(), 1.5) + at(22, B, flip(person()), 1.5) + box('ochre', [[-17, B - 30], [6, B - 34], [7, B - 29], [-16, B - 25]], 1.4) + dot(19.6, B - 28.6, 1.3, 'wash paper'),
    floor + box('ochre', [[2, B], [2, -20], [30, -20], [30, B]], 1.5) + rect('shade', 8, -12, 16, B + 12, 1.4) + dot(11.6, 6, 1.2) + at(-10, B, person() + ink([[2, -13.6], [7, -15.4], [12, -14.6]], { w: 1.9, taper: 0.2 }), 1.45),
    // Two houses in the rain.
    [[-28, -20], [-16, -23], [-4, -19], [8, -23], [20, -20], [31, -22], [-30, -6], [1, -9], [32, -8]].map(([x, y]) => ink([[x, y], [x - 3, y + 7]], 1)).join('') + box('shade', [[-34, B + 3], [-31, 9], [-6, 8], [-3, B + 3]], 1.4) + home(-18, 8) + wash('ochre', sand, true, [0, 0]) + ink(sand, 1.2) + home(18, B - 4),
  ];
  const place = (i: number): P => [CX[i % 3], CY[Math.floor(i / 3)]];
  // Each window is shut until the reader has opened it. On paper all are open.
  const windows = pictures.map((p, i) => { const [x, y] = place(i); return `<g data-tap="${i + 1}"><g data-torn="${i + 1}">${at(x, y, rect('paper', -HX, -HY, TW, TH, 1.6) + p)}</g><g data-whole="${i + 1}">${at(x, y, '<use href="#a7-lid"/>')}</g></g>`; }).join('');
  const top: P[] = [[44, 59], [78, 48], [120, 35], [150, 28], [196, 29], [226, 40], [270, 50], [318, 59]];
  const mount = wash('shade', top, false, [0, 0]) + ink(top, 1.7) + at(172, 29, solid([[-9, 0], [-9, -8], [-6, -17], [0, -20], [6, -17], [9, -8], [9, 0], [0, 1]]) + dot(0, -24.4, 3.8) + ink([[5, -15], [11, -14], [15, -18]], { w: 2.4, taper: 0.2 }), 0.92)
    + ([[112, 39], [126, 35], [98, 43], [84, 48], [218, 38], [233, 44], [248, 47], [263, 50]] as P[]).map(([x, y]) => at(x, y, seated(), 0.78)).join('') + ([[150, 47], [200, 50]] as P[]).map(([x, y]) => at(x, y, hill(), 0.7)).join('');
  const art = `<defs>${store('a7-lid', leaf(-1) + leaf(1))}</defs>${mount}${windows}`;
  const part = (name: Text, text: Text, ref: string): Fact => ({ name, text, refs: [ref] });
  const facts = [
    part(t('有福的人', 'Who is blessed'), t('耶稣先说什么人有福。他说到虚心的人、哀恸的人、温柔的人，还有别的人。', 'Jesus first says who is blessed: the poor in spirit, those who mourn, the gentle, and others.'), 'Matthew 5:3-12'),
    part(t('盐和光', 'Salt and light'), t('“你们是世上的盐。”“你们是世上的光。”', '“You are the salt of the earth.” “You are the light of the world.”'), 'Matthew 5:13-16'),
    part(t('律法和人的心', 'The law and the heart'), t('他来不是要废掉律法。他讲到怒气、淫念和起誓，也讲到爱仇敌。', 'He has not come to destroy the law. He speaks of anger, lust and oaths, and of love for enemies.'), 'Matthew 5:17-48'),
    part(t('在暗中', 'In secret'), t('施舍、祷告、禁食，都不要故意叫人看见。他也教门徒怎样祷告。', 'Do not give, pray or fast in order to be seen. He also teaches them how to pray.'), 'Matthew 6:1-18'),
    part(t('财宝', 'Treasure'), t('“不要为自己积攒财宝在地上。”人不能又事奉神，又事奉财利。', '“Don’t lay up treasures for yourselves on the earth.” No one can serve both God and money.'), 'Matthew 6:19-24'),
    part(t('飞鸟和百合花', 'Birds and lilies'), t('不要为吃什么、穿什么忧虑。看看天上的飞鸟和野地里的百合花。', 'Do not be anxious about food and clothing. Look at the birds of the sky and the lilies of the field.'), 'Matthew 6:25-34'),
    part(t('刺和梁木', 'The speck and the beam'), t('先去掉自己眼中的梁木，然后才能去掉弟兄眼中的刺。', 'First take the beam out of your own eye. Then you can take the speck out of your brother’s eye.'), 'Matthew 7:1-5'),
    part(t('叩门', 'Knock'), t('“你们祈求，就给你们；寻找，就寻见；叩门，就给你们开门。”', '“Ask, and it will be given you. Seek, and you will find. Knock, and it will be opened for you.”'), 'Matthew 7:7-11'),
    part(t('两座房子', 'Two houses'), t('最后，他讲两个人各盖了一座房子，后来风雨和大水来了。', 'At the end he tells of two men who each build a house. Then come rain, floods and wind.'), 'Matthew 7:24-27'),
  ];
  return {
    id: 'sermon-parts', kind: 'sheet', w: 320, h: 242, whole: true, art,
    labels: [...facts.map((f, i): Label => { const [x, y] = place(i); return { x, y, text: f.name, side: 'c', bare: true, facts: [i + 1] }; }), ...[5, 6, 7].map((n): Label => ({ x: 28, y: CY[n - 5], text: t(`第 ${n} 章`, `chapter ${n}`), side: 'c', kind: 'note', narrow: true }))],
    walk: t('随便打开一扇窗', 'Open any window'),
    title: t('登山宝训的九扇窗', 'Nine windows into the sermon'),
    lead: t('耶稣坐在山上教导门徒。马太福音 5 到 7 章，每章有三扇窗。', 'Jesus sits on the mountain and teaches his disciples. There are three windows for each chapter of Matthew 5 to 7.'),
    note: t('九扇窗没有包括整篇讲论，例如窄门（太 7:13-14）和好树坏树（太 7:15-20）就没有画。分成九段是为了容易看，经文没有这样分。山的样子、听的人有多少，都是猜的。', 'The nine windows do not hold the whole sermon. The narrow gate (Matthew 7:13-14) and the good and bad trees (Matthew 7:15-20), for example, are not drawn. The nine parts are there to make it easier to see; the text is not divided like this. The look of the mountain and the number of hearers are guesses.'),
    facts,
  };
}

// ==================== down through the roof ====================
export function roof(): Sheet {
  const [R, G, M] = [66, 190, 217]; // the top of the roof, the floor, the middle of the opening
  const [H0, H1] = [M - 29, M + 29];
  const mat = () => box('paper', [[-25, 0], [25, 0], [25, 4.4], [-25, 4.4]]) + [-14, -4, 6, 16].map((x) => ink([[x, 0.8], [x, 3.8]], 0.8)).join('') + solid([[-13, 0], [-12, -5.6], [-4, -7], [8, -5.4], [21, -3], [22, 0]]) + dot(-17.6, -4, 4.4);
  const bearer = (x: number, y: number, back = false) => { const who = person() + ink([[2, -14], [6, -10], [8, -6]], { w: 2, taper: 0.2 }); return at(x, y, back ? flip(who) : who, 1.42); };
  /** Four people with the mat between them. */
  const carry = (x: number, y: number) => bearer(x - 27, y) + bearer(x + 27, y, true) + at(x, y - 14, mat()) + bearer(x - 14, y + 4) + bearer(x + 14, y + 4, true);
  const ropes = (y: number) => [[H0 + 1, -23], [H0 + 6, -17], [H1 - 6, 17], [H1 - 1, 23]].map(([x, d]) => thread([[x, R - 9], [x, R + 8], [M + d, y]], { w: 1.9, taper: 0.02 })).join('');
  const people = (list: [number, number, number][]) => list.map(([x, y, s]) => at(x, y, person(), s)).join('');
  const css = `<style>@media screen{.is-live .a7-out.is-gone{opacity:0;transition:none}[data-figure="through-the-roof"].is-live .fig-facts .fig-text{padding-bottom:6px}}@media screen and (prefers-reduced-motion:no-preference){.is-walking.is-live [data-step]:not(.is-ahead)>.a7-low{animation:a7-low 1.3s ease-in-out}.is-walking.is-live [data-step]:not(.is-ahead)>.a7-rope{animation:a7-rope 1.3s ease-in-out}.is-walking.is-live [data-step]:not(.is-ahead)>.a7-more{animation-name:a7-more}}@keyframes a7-low{0%{transform:translateY(-56px)}}@keyframes a7-rope{0%{transform:scaleY(.19)}}@keyframes a7-more{0%{transform:scaleY(.57)}}.a7-rope{transform-origin:${M}px ${R - 9}px}[data-figure="through-the-roof"]:not(.is-live) :is(.a7-slab,.a7-way){display:none}@media print{.a7-slab,.a7-way{display:none}}</style>`;
  const slab = (x0: number, x1: number) => rect('ochre', x0, R, x1 - x0, 11, 1.6) + Array.from({ length: Math.floor((x1 - x0) / 13) }, (_, i) => ink([[x0 + 6 + i * 13, R + 3], [x0 + 8 + i * 13, R + 8]], 0.9)).join('');
  const until = (n: number, art: string, more = '') => `<g data-gone="${n}" class="a7-out${more}">${art}</g>`;
  const turned: P[] = [[40, 144], [66, 132], [92, 133], [101, 124], [92, 115], [66, 116]];
  const up: P[] = [[34, 150], [36, 110], [50, 76], [76, 56], [104, 50]];
  const crumb = (x: number, y: number, r: number) => dot(x, y, r);
  const art = [
    css, wash('shade', [[114, R + 6], [312, R + 6], [312, G], [114, G]], false, [0, 0]), ink([[-4, G + 1], [100, G + 2], [220, G + 1], [324, G + 2]], 1.6),
    // The walls; the door is on the left, and people stand in it and before it.
    rect('ochre', 108, R + 11, 10, 46), rect('ochre', 306, R + 11, 10, G - R - 11), slab(102, H0), slab(H1, 320), until(3, slab(H0, H1), ' a7-slab'),
    people([[84, G, 1.5], [97, G + 2, 1.35], [109, G, 1.5], [122, G + 2, 1.4], [135, G, 1.5], [149, G + 2, 1.35], [163, G, 1.45], [176, G + 2, 1.4], [187, G, 1.42], [90, G + 7, 1.45], [116, G + 8, 1.5], [142, G + 8, 1.5], [168, G + 8, 1.45], [277, G + 1, 1.4], [288, G, 1.5], [299, G + 4, 1.45]]),
    // No room is left. Only when the roof is opened does the place under it come free.
    until(3, people([[200, G + 2, 1.35], [213, G, 1.5], [226, G + 2, 1.4], [239, G, 1.45], [194, G + 8, 1.5], [220, G + 8, 1.45], [246, G + 8, 1.35]]), ' a7-way'),
    until(6, at(260, G, robe([LOW, DOWN]), 1.02)), until(2, carry(36, G + 1)),
    // The red thread is their way: to the crowd and back, and then up.
    step(1, until(2, thread(turned, { w: 3, taper: 0.3 }) + arrow(turned, 0.98, 8), ' a7-way')), step(2, until(3, thread(up, { w: 3, taper: 0.3 }) + arrow(up, 0.98, 8))),
    step(2, until(3, carry(146, R), ' a7-way')),
    // The roof is open; four stand round the opening, two and two.
    step(3, until(4, at(130, R - 5, mat()), ' a7-way') + bearer(H0 - 24, R) + bearer(H0 - 9, R) + bearer(H1 + 9, R, true) + bearer(H1 + 24, R, true) + edges([[H0, R - 1], [H0 - 3, R + 4], [H0 + 2, R + 7], [H0 - 1, R + 12]], 2) + edges([[H1, R - 1], [H1 + 3, R + 4], [H1 - 2, R + 8], [H1 + 1, R + 12]], 2) + crumb(206, G - 1, 2.6) + crumb(233, G, 3) + crumb(219, G + 1, 2)),
    step(4, `${until(5, ropes(126), ' a7-way a7-rope')}${until(5, at(M, 126, mat()), ' a7-way a7-low')}`),
    step(5, `<g class="a7-rope a7-more">${ropes(G - 4)}</g><g class="a7-low">${at(M, G - 4, mat())}</g>`),
    step(6, at(260, G, flip(robe([LOW, [[5, -35], [15, -27], [24, -20]]])), 1.02)),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, fact: number): Label => ({ x, y, text: t(zh, en), side: 'c', bare: true, facts: [fact] });
  return {
    id: 'through-the-roof', kind: 'sheet', w: 320, h: 202, whole: true, asks: true, art,
    labels: [word(98, 150, '门口', 'the door', 1), word(146, 46, '房顶', 'the roof', 2), word(M, 72, '拆通的地方', 'the opening', 3), word(M, 120, '褥子', 'the mat', 4), word(M, 178, '到了耶稣面前', 'in front of Jesus', 5), { x: 270, y: 112, text: t('耶稣', 'Jesus'), side: 'c', kind: 'note' }, word(260, 160, '耶稣说话', 'Jesus speaks', 6)],
    walk: t('你来把他缒下去', 'Let him down yourself'),
    title: t('从房顶缒下来', 'Down through the roof'),
    lead: t('耶稣在房子里讲道。有四个人抬来一个瘫痪的人。', 'Jesus is speaking in the house. Four people come, carrying a man who is paralysed.'),
    note: t('图只画到马可福音 2:5，后面的事课文会讲。经文没有写四个人是谁，没有写他们怎样上房顶，也没有写用什么把他缒下去；绳子是猜的。房子、房顶的样子和人数也是猜的。经文没有说他瘫痪是因为犯罪。', 'The drawing goes as far as Mark 2:5; the lesson tells what comes next. The text does not say who the four were, how they got onto the roof, or what they used to let him down. The ropes are a guess. The look of the house and the roof, and the number of people, are guesses too. The text does not say that he was paralysed because of sin.'),
    facts: [
      { name: t('门口', 'At the door'), text: t('人太多，连门前都没有空地。他们到不了耶稣跟前。', 'No room is left, not even around the door. They cannot get near Jesus.'), refs: ['Mark 2:2-4'], ask: t('从门进去', 'Go in by the door') },
      { name: t('房顶上', 'On the roof'), text: t('他们把他抬到房顶上，在耶稣所在的地方上面。', 'They bring him up on the roof, above the place where Jesus is.'), refs: ['Mark 2:4', 'Luke 5:19'], ask: t('上房顶', 'Go up on the roof') },
      { name: t('拆通了', 'An opening'), text: t('他们把房顶拆通了。', 'They break through the roof.'), refs: ['Mark 2:4'], ask: t('拆开房顶', 'Open the roof') },
      { name: t('往下放', 'On the way down'), text: t('他们把他连褥子一起往下放。', 'They let him down, together with the mat he is lying on.'), refs: ['Mark 2:4'], ask: t('放下去', 'Let him down') },
      { name: t('到了耶稣面前', 'In front of Jesus'), text: t('现在他躺在耶稣面前。耶稣看见他们的信心。', 'Now he lies in front of Jesus. Jesus sees their faith.'), refs: ['Mark 2:4-5'], ask: t('再放一点', 'A little more') },
      { name: t('耶稣说', 'Jesus speaks'), text: t('“小子，你的罪赦了。”那个人还躺在褥子上。', '“Son, your sins are forgiven you.” The man is still lying on his mat.'), refs: ['Mark 2:5'], ask: t('他说什么？', 'What does he say?') },
    ],
  };
}

// ==================== five loaves and five thousand men ====================
/** How the men sit: six columns of hundreds and fifties, together 5000. */
export const RANKS = ['hfhffhfhffhf', 'fhhfhffhffhf', 'hfhfhffhfhff', 'fhffhhfhffhf', 'hhffhfhfhf', 'fhfhffhfhhff'].map((r) => [...r].map((c) => (c === 'h' ? 100 : 50)));

export function crowd(): Sheet {
  const [TOP, PITCH, GAP] = [148, 4.15, 9];
  // One mark for one man. The marks are not quite in line, as people are not.
  const men = (id: string, count: number, k: number) => {
    const shake = spread(100, k, 0, 1, 1);
    const d = Array.from({ length: count }, (_, i) => { const [a, b] = shake[i]; return `M${n1((i % 10) * PITCH - 18.7 + (a - 0.5) * 1.3)} ${n1(Math.floor(i / 10) * PITCH + 2 + (b - 0.5) * 1.3)}h.01`; }).join('');
    return `<path id="${id}" d="${d}" style="fill:none;stroke:var(--fig-ink);stroke-width:2.7;stroke-linecap:round"/>`;
  };
  const spots: { x: number; y: number; n: number }[] = [];
  let low = 0;
  const ends: number[] = [];
  const blocks = RANKS.map((rank, c) => {
    const x = 30 + c * 52;
    let y = TOP + [0, 5, 2, 6, 1, 4][c];
    const col = rank.map((n, i) => {
      spots.push({ x, y, n });
      const out = `<use href="#a7-${n}-${(i + c) % 2}" x="${x}" y="${n1(y)}"/>`;
      y += (n / 10) * PITCH + GAP;
      low = Math.max(low, y);
      return out;
    }).join('');
    ends.push(y);
    return col;
  }).join('');
  const END = Math.ceil(low);
  const fish = () => solid([[-13, 0], [-7, -4], [2, -4.4], [9, 0], [2, 4.4], [-7, 4]]) + solid([[7, 0], [14, -4.6], [13, 0], [14, 4.6]]) + dot(-8.4, -0.8, 0.9, 'wash paper');
  // A piece broken off a loaf: round on one side, torn on the other.
  const piece = (deg: number) => { const p: P[] = [...oval(0, 0, 6.4, 5.4, 180, 360, 9), [3.4, 1.8], [1.6, -0.6], [-1, 2], [-3.4, 0.2]]; return turn(deg, wash('ochre', p, false, [0, 0]) + edges([...p, p[0]], 1.2)); };
  const basket = () => ([[-10, -12, -20], [0, -16, 14], [10, -12, 200], [-4, -11, 160], [5, -11, -8]] as [number, number, number][]).map(([x, y, a]) => at(x, y, piece(a))).join('') + box('ochre', [[-17, -11], [17, -11], [13, 8], [-13, 8]], 1.6) + [-5, 1].map((y) => ink([[-15 - y * 0.2, y], [15 + y * -0.2, y + 0.3]], 1)).join('') + [-9, -3, 3, 9].map((x) => ink([[x * 1.1, -10], [x, 7]], 0.9)).join('');
  const [G, UP] = [118, 12];
  // Beside the men, an open place without a number: the women and the children.
  const [OX, OY] = [238, (ends[4] + END) / 2 - 3];
  const open = Array.from({ length: 16 }, (_, i): [P, P] => { const p = (a: number): P => [OX + Math.cos(a) * 20, OY + Math.sin(a) * 25]; const a = (i / 16) * Math.PI * 2; return [p(a), p(a + 0.24)]; });
  const cloth: P[] = [[72, 104], [150, 92], [226, 104], [150, 118]];
  const art = [
    '<style>@media print{[data-figure="loaves-count"] .fig-stage{max-width:19rem}}</style>',
    `<defs>${[0, 1].map((k) => men(`a7-100-${k}`, 100, k) + men(`a7-50-${k}`, 50, k + 2)).join('')}${store('a7-basket', basket())}</defs>`,
    ink([[-4, G + 1], [90, G + 2], [200, G], [324, G + 2]], 1.4), ...[12, 66, 120, 214, 308].map((x) => ink([[x, G], [x - 2, G - 6]], 1) + ink([[x + 2, G], [x + 4, G - 7]], 1)),
    // The boy, Jesus and two of the disciples; between them everything there is to eat.
    at(44, G, person(), 1.5), at(258, G, flip(robe([LOW, [[5, -35], [14, -35], [21, -41]]])), 1.2), at(290, G, person(), 1.95), at(308, G + 1, person(), 1.85),
    wash('paper', cloth, true, [0, 0]), ink(cloth, { w: 1.3, closed: true }), ...[[100, 104], [120, 100], [122, 109], [142, 104], [160, 99]].map(([x, y]) => at(x, y, loaf(9))), at(186, 101, fish(), 1.05), at(182, 109, fish(), 1.05),
    // The bread goes out along the ways between the ranks, and what is left comes together in the baskets.
    ...[56, 108, 160, 212, 264].map((x, i) => thread([[150 + (x - 160) * 0.18, G + 3], [150 + (x - 160) * 0.5, 132], [x, 150], [x + (i % 2 ? 1 : -1), (TOP + END) / 2], [x, END + 4], [x + (160 - x) * 0.3, END + 38]], { w: 2.2, taper: 0.1 })),
    blocks, ...open.map(([a, b]) => ink([a, b], { w: 1.4, taper: 0.1 })), ...Array.from({ length: 12 }, (_, i) => again('a7-basket', 34 + (i % 6) * 50.4, END + 66 + Math.floor(i / 6) * 42)),
  ].join('');
  // A hundred and a fifty, side by side and high up, to compare.
  const [big, small] = [spots.find((s) => s.n === 100 && s.x === 134)!, spots.find((s) => s.n === 50 && s.x === 186)!];
  const knot = (x: number, y: number, k: string, zh: string, en: string, fact: number): Label => ({ x, y, text: t(zh, en), side: 'c', knot: k, bare: true, facts: [fact] });
  return {
    id: 'loaves-count', kind: 'sheet', w: 320, h: END + 126 - UP, art: `<g transform="translate(0 ${-UP})">${art}</g>`,
    labels: [knot(150, 70, '5 + 2', '五个饼和两条鱼', 'five loaves and two fish', 1), knot(big.x, big.y + 19, '100', '一百人', 'a hundred', 2), knot(small.x, small.y + 9, '50', '五十人', 'fifty', 2),
      knot(160, TOP + (END - TOP) * 0.52, '5000', '约有五千', 'about five thousand', 3), knot(OX, OY, '?', '妇女和孩子', 'women and children', 4), knot(160, END + 80, '12', '十二个篮子', 'twelve baskets', 5),
      { x: 258, y: 32, text: t('耶稣', 'Jesus'), side: 'c', kind: 'note' }, { x: 44, y: 63, text: t('孩童', 'the boy'), side: 'c', kind: 'note' }].map((l): Label => ({ ...(l as Label), y: l.y - UP })),
    walk: t('往下滑，走过人群', 'Go down through the crowd'),
    title: t('五个饼和五千人', 'Five loaves and five thousand'),
    lead: t('每一点是一个男人。看看五个饼要分给多少人。', 'Each mark is one man. See how many people the five loaves are for.'),
    note: t('图上正好有 5000 点。经文说“约有五千”，也没有说一百一排和五十一排的各有多少，图上的数目是猜的。马太说另外还有妇女和孩子，经文没有写他们有多少，所以没有点出来，经文也没有写他们坐在哪里。红线代表分出去的饼和鱼。人和篮子的样子也是猜的。', 'There are exactly 5000 marks. The text says “about five thousand”. It does not say how many groups were hundreds and how many were fifties; the numbers here are a guess. Matthew says that there were women and children as well. The text does not say how many, so they have no marks. Nor does it say where they sat. The red lines stand for the bread and the fish as they are given out. The look of the people and the baskets is a guess too.'),
    facts: [
      { name: t('五个饼，两条鱼', 'Five loaves, two fish'), text: t('一个孩童带着五个大麦饼、两条鱼。安得烈说：“分给这许多人还算什么呢？”', 'A boy has five barley loaves and two fish. Andrew asks, “What are these among so many?”'), refs: ['John 6:8-9'] },
      { name: t('一百和五十', 'Hundreds and fifties'), text: t('众人坐在草地上，有一百一排的，有五十一排的。数一数：图上每行有十点。', 'The people sit on the grass, by hundreds and by fifties. Count them: there are ten marks in a line.'), refs: ['Mark 6:39-40'] },
      { name: t('约有五千', 'About five thousand'), text: t('耶稣祝谢了，饼就分给坐着的人，鱼也是这样。他们都吃饱了。', 'Jesus gives thanks, and the bread is given to those who are sitting, and the fish too. They are all filled.'), refs: ['John 6:10-12'] },
      { name: t('没有算在内', 'Not in the number'), text: t('马太说，五千是男人的数目，除此以外还有妇女和孩子。', 'Matthew says that five thousand is the number of the men, and that there were women and children as well.'), refs: ['Matthew 14:21'] },
      { name: t('十二个篮子', 'Twelve baskets'), text: t('门徒收拾剩下的零碎，装满了十二个篮子。', 'The disciples gather up the pieces that are left, and fill twelve baskets.'), refs: ['John 6:12-13'] },
    ],
  };
}

export const acts7 = (): Figure[] => [answers(), day(), sermon(), roof(), crowd()];

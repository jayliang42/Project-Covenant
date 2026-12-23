// Four drawings about people whom Jesus met: the same twelve men in four queues, one line that draws seven
// pictures, a ring of people who ask one man, and two places in the same days. Jesus is drawn like everyone
// else: small, without a face and without a halo.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { arrow, at, curve, dot, ink, step, thread, wash, type P } from './pen.ts';
import { calling, edges, flip, n1, oval, person, solid } from './acts-kit.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
const fact = (name: Text, text: Text, refs: string[], ask?: Text): Fact => ({ name, text, refs, ...(ask ? { ask } : {}) });
type Paint = 'paper' | 'shade' | 'ochre' | 'water';
const box = (cls: Paint, pts: P[], w = 1.4) => wash(cls, pts, false, [0, 0]) + edges([...pts, pts[0]], w);
const rect = (cls: Paint, x: number, y: number, w: number, h: number, pen = 1.4) => box(cls, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], pen);
/** Someone in a long robe, about 50 units high. */
const robe = (arms: P[][]) => solid([[-9, 0], [-8, -18], [-7, -36], [-3, -41], [3, -41], [7, -36], [8, -18], [9, 0], [0, 1]]) + dot(0, -47, 5.6) + arms.map((a) => ink(a, { w: 3.6, taper: 0.15 })).join('');
/** Someone who sits. */
const sits = () => solid([[-7, 0], [-7, -8], [-4, -14], [0, -16], [4, -14], [7, -8], [7, 0], [0, 1]]) + dot(0, -19.4, 3);
const LOW: P[] = [[-6, -35], [-10, -25], [-6, -17]];
const DOWN: P[] = [[6, -35], [10, -26], [7, -18]];
const OUT: P[] = [[5, -35], [14, -32], [22, -34]];
/** People side by side: where each one stands, and how large he is. */
const row = (list: [number, number][], y: number, who = person) => list.map(([x, s]) => at(x, y, who(), s)).join('');

// ==================== the twelve in four queues ====================
/** Each list in its own order. A number is the man’s place in Matthew’s list. */
export const LISTS: { ref: string; name: Text; men: number[] }[] = [
  { ref: 'Matthew 10:2-4', name: t('马太', 'Matthew'), men: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { ref: 'Mark 3:16-19', name: t('马可', 'Mark'), men: [1, 3, 4, 2, 5, 6, 8, 7, 9, 10, 11, 12] },
  { ref: 'Luke 6:14-16', name: t('路加', 'Luke'), men: [1, 2, 3, 4, 5, 6, 8, 7, 9, 11, 10, 12] },
  { ref: 'Acts 1:13', name: t('使徒行传', 'Acts'), men: [1, 4, 3, 2, 5, 7, 6, 8, 9, 11, 10] },
];
export function twelve(): Sheet {
  const [FOOT, PITCH, S] = [34, 59, 1.22];
  const X = (place: number) => 76 + place * 19.8 + Math.floor(place / 4) * 7;
  const Y = (list: number) => FOOT + list * PITCH;
  const where = (n: number): P[] => LISTS.flatMap(({ men }, l): P[] => { const i = men.indexOf(n); return i < 0 ? [] : [[X(i), Y(l)]]; });
  // From below a man’s number to the head of the same man in the next queue.
  const way = (n: number, w: number, draw: (pts: P[], o: { w: number; taper: number }) => string) => where(n).slice(1).map(([x, y], i) => { const [a, b] = where(n)[i]; return draw([[a, b + 14], [a + (x - a) * 0.12, b + 17.5], [a + (x - a) * 0.88, y - 34.5], [x, y - 31]], { w, taper: 0.1 }); }).join('');
  const bands = (['water', 'ochre', 'shade'] as Paint[]).map((c, g) => { const [a, b] = [X(g * 4) - 11.4, X(g * 4 + 3) + 11.4]; return wash(c, [[a, 0], [b, -1], [b + 1, 120], [b, 228], [a + 1, 227], [a - 1, 110]], false, [0, 0]); }).join('');
  const digit = (n: number, x: number, y: number, cls: string) => `<text x="${n1(x)}" y="${n1(y + 11.6)}" class="${cls} a8-n">${n}</text>`;
  const red = person().replace(/class="ink"/g, 'class="thread"');
  const empty = oval(X(11), Y(3) - 13, 7, 14, 0, 360, 25);
  // On paper one of the threads is shown: number 10, the man with two names.
  const css = '<style>.a8-n{font:700 12.5px var(--font);text-anchor:middle}.a8-one{opacity:0}@media screen{.is-live.is-walking [data-step]:not(.is-ahead)>.a8-one:not(.is-gone){opacity:1}.is-live .a8-one{transition:none}}[data-figure="twelve-names"]:not(.is-live) .a8-ten{opacity:1}@media print{.a8-ten{opacity:1!important}}</style>';
  const names = [
    fact(t('彼得', 'Peter'), t('每一份名单都从他开始。他本来叫西门，耶稣给他起名叫彼得。', 'Every list begins with him. His name was Simon, and Jesus gave him the name Peter.'), ['Mark 3:16']),
    fact(t('安得烈', 'Andrew'), t('彼得的兄弟，也打鱼。他领彼得去见耶稣。', 'Peter’s brother, a fisherman too. He brought Peter to Jesus.'), ['Mark 1:16', 'John 1:40-42']),
    fact(t('雅各', 'James'), t('西庇太的儿子，约翰的兄弟，也打鱼。后来希律用刀杀了他。', 'The son of Zebedee and brother of John, a fisherman too. Later Herod killed him with the sword.'), ['Mark 1:19-20', 'Acts 12:1-2']),
    fact(t('约翰', 'John'), t('雅各的兄弟，也打鱼。耶稣给他们两个人起名叫“雷子”。', 'The brother of James, a fisherman too. Jesus called the two of them “Sons of Thunder.”'), ['Mark 1:19-20', 'Mark 3:17']),
    fact(t('腓力', 'Philip'), t('他是伯赛大人。他对拿但业讲到耶稣，说：“你来看！”', 'He came from Bethsaida. He told Nathanael about Jesus and said, “Come and see.”'), ['John 1:44-46']),
    fact(t('巴多罗买', 'Bartholomew'), t('新约只在这四份名单里写到这个名字。', 'The New Testament has this name only in these four lists.'), ['Matthew 10:3']),
    fact(t('多马', 'Thomas'), t('他说，不看见钉痕就不信。后来他对耶稣说：“我的主！我的神！”', 'He would not believe without seeing the print of the nails. Later he said to Jesus, “My Lord and my God!”'), ['John 20:24-28']),
    fact(t('马太', 'Matthew'), t('他是税吏。耶稣叫他的时候，他正坐在税关上。', 'A tax collector. He was sitting at the tax office when Jesus called him.'), ['Matthew 9:9', 'Matthew 10:3']),
    fact(t('另一个雅各', 'The other James'), t('他是亚勒腓的儿子。看他父亲的名字，就知道他不是 3 号的雅各。', 'The son of Alphaeus. His father’s name shows that he is not James, number 3.'), ['Mark 3:17-18']),
    fact(t('达太，或犹大', 'Thaddaeus, or Judas'), t('马太和马可写达太，路加和使徒行传写雅各的儿子犹大。许多人认为这是同一个人。', 'Matthew and Mark have Thaddaeus. Luke and Acts have Judas the son of James. Many take them for one man.'), ['Mark 3:18', 'Luke 6:16']),
    fact(t('另一个西门', 'The other Simon'), t('他叫奋锐党的西门。“奋锐党”可以指热心的人，也可以指反对罗马的一群人。', 'He is called the Zealot. That can mean a zealous person, or a member of a movement against Rome.'), ['Luke 6:15']),
    fact(t('加略人犹大', 'Judas Iscariot'), t('他出卖了耶稣。使徒行传的名单没有他，因为那时他已经死了。', 'He betrayed Jesus. He is not in the list in Acts, because he had died by then.'), ['Matthew 10:4', 'Acts 1:16-18']),
  ];
  const all = names.map((_, i) => i + 1);
  const art = [
    css, bands, ...all.map((n) => way(n, 0.9, ink)), ...Array.from({ length: 6 }, (_, i) => ink(empty.slice(i * 4, i * 4 + 3), { w: 1.1, taper: 0.1 })),
    ...all.map((n) => where(n).map(([x, y]) => at(x, y, person(), S) + digit(n, x, y, 'ink')).join('')),
    ...all.map((n) => step(n, `<g data-gone="${n + 1}" class="a8-one${n === 10 ? ' a8-ten' : ''}">${way(n, 3, thread)}${where(n).map(([x, y]) => at(x, y, red, S * 1.08) + digit(n, x, y, 'thread')).join('')}</g>`)),
    ...all.map((n) => `<g data-tap="${n}">${where(n).map(([x, y]) => `<rect x="${n1(x - 9.9)}" y="${y - 34}" width="19.8" height="${PITCH}" style="fill:transparent"/>`).join('')}</g>`),
  ].join('');
  return {
    id: 'twelve-names', kind: 'sheet', w: 320, h: 228, whole: true, art,
    labels: [...names.map((f, i): Label => { const [x, y] = where(i + 1)[0]; return { x, y: y - 12, text: f.name, side: 'c', bare: true, facts: [i + 1] }; }), ...LISTS.map((l, i): Label => ({ x: 32, y: Y(i) - 12, text: l.name, side: 'c', kind: 'note' }))],
    walk: t('点一个人', 'Tap one of the men'),
    title: t('十二个人，四份名单', 'Twelve men, four lists'),
    lead: t('每一行是一份名单。看看哪几个人总是站在同一种颜色里。', 'Each row is one list. See which men always stand on the same colour.'),
    note: t('四份名单在马太福音 10:2-4、马可福音 3:16-19、路加福音 6:14-16 和使徒行传 1:13。名单先写谁，谁就站在左边。人下面的数字是他在马太福音里的位置。颜色是画图的时候加的：在每份名单里，头四个、中间四个和后面几个都是同样的人，先后有些不同。10 号有两个名字。许多人认为这是同一个人，经文没有这样说。英文译本 WEB 在马太福音 10:3 还写了 Lebbaeus 这个名字。使徒行传少了加略人犹大。', 'The four lists are in Matthew 10:2-4, Mark 3:16-19, Luke 6:14-16 and Acts 1:13. The man who is named first stands on the left. The number under a man is his place in Matthew. The colours were added for the drawing: in every list the first four, the next four and the last ones are the same men, in a somewhat different order. Number 10 has two names. Many take them for one man, but the text does not say so. In Matthew 10:3 the World English Bible also gives him the name Lebbaeus. Acts leaves out Judas Iscariot.'),
    facts: names,
  };
}

// ==================== seven pictures in one line ====================
export function seven(): Sheet {
  const [A, B, C] = [66, 140, 218]; // the ground of the three rows
  // The line never leaves the paper: each picture begins where the one before it ends.
  const lines: P[][] = [
    // A loaf on a dish, with three cuts in the crust.
    [[-6, A], [40, A + 0.6], [74, A], [82, 56], [78, 42], [66, 34], [62, 33], [59, 46], [55, 32], [48, 31], [45, 45], [41, 31], [34, 32], [31, 46], [27, 34], [14, 42], [9, 56], [12, A + 4], [40, A + 6], [80, A + 5], [98, A], [112, A]],
    // A lamp on its stand, with the flame.
    [[112, A], [138, A], [146, 62], [147, 48], [133, 43], [125, 31], [146, 34], [167, 31], [161, 22], [168, 4], [175, 21], [169, 31], [164, 41], [153, 48], [154, 62], [162, A], [196, A]],
    // A door that stands open.
    [[196, A], [212, A], [214.5, A - 3], [214, 17], [216, 14.6], [246, 14], [248.6, 16.6], [249, 40], [249, A - 2], [251, A + 1], [268, A + 7], [270.6, A + 5], [270, 26], [268, 23], [252, 17], [251.6, 20], [252, 40], [254, A - 6], [262, A], [300, A], [314, 74], [317, 100], [316, 126], [306, B]],
    // A shepherd’s staff and a sheep.
    [[306, B], [299, B - 2], [298, 112], [296, 94], [289, 83], [279, 84], [277, 94], [282, 96], [284, 90], [289, 93], [292, 112], [292, B - 2], [286, B], [272, B], [267, B - 3], [266, 128], ...[[263, 116], [254, 110], [243, 107.5], [232, 107.5], [222, 109.5]].flatMap(([x, y], i): P[] => oval(x, y, 6, 7.5, i ? -20 : 40, -165, 8)), [214, 101], [205, 106], [200, 114], [205, 118], [215, 117], [220, 126], [222, B - 1], [227, B - 1], [229, 128], [243, 130], [257, 128], [258, B - 1], [254, B + 4], [230, B + 5], [196, B]],
    // The mouth of a tomb, open, and the round stone beside it.
    [[196, B], [178, B], [176, 113], [166, 95], [150, 90], [134, 97], [127, 114], [125, B - 1], [112, B], [98, 136], [91, 124], [97, 111], [110, 108], [119, 118], [117, 131], [105, B - 1], [84, B], [52, B]],
    // A road that runs out to the hills.
    [[52, B], [16, B + 2], [5, 152], [4, 167], [13, 176], [26, 168], [38, 175], [49, 179], [37, 185], [42, 192], [34, 203], [10, C], [32, C + 1], [56, C], [64, 204], [62, 193], [49, 187], [56, 179], [68, 169], [80, 176], [92, 167], [106, 180], [113, 200], [118, C]],
    // A vine with its branches.
    [[118, C], [146, C], [158, 208], [164, 193], [178, 182], [201, 179], [194, 168], [204, 154], [214, 168], [207, 180], [226, 183], [246, 179], [239, 167], [249, 153], [259, 167], [252, 180], [272, 183], [290, 179], [283, 167], [293, 154], [302, 167], [296, 180], [312, 184]],
  ];
  const css = '<style>@media screen and (prefers-reduced-motion:no-preference){.is-walking.is-live [data-step]:not(.is-ahead) .a8-pull{stroke-dasharray:1 1;animation:a8-pull 1.8s ease-in-out}}@keyframes a8-pull{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}</style>';
  // The line comes out from under a mask, so on the screen a hand seems to draw it.
  const pull = (p: P[], n: number) => `<mask id="a8-m${n}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="360" height="280"><path class="a8-pull" d="M${curve(p).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}" pathLength="1" style="fill:none;stroke:#fff;stroke-width:10;stroke-linecap:round;stroke-linejoin:round"/></mask><g mask="url(#a8-m${n})">${thread(p, { w: 3, taper: 0, step: 2 })}</g>`;
  const grapes = (x: number, y: number) => ([[0, 0], [6, 0], [12, 0], [3, 5], [9, 5], [6, 10]] as P[]).map(([a, b]) => dot(x + a, y + b, 3.3)).join('');
  // Flat colour under the line, and those who hear it: a crowd, a few, one woman, one man, the eleven.
  const under = [
    wash('ochre', [[10, 60], [12, 45], [28, 34], [55, 32], [77, 42], [82, 56], [76, A], [16, A]]) + row([[90, 0.95], [100, 1.05], [110, 0.95], [120, 1.05]], A),
    wash('ochre', [[162, 22], [168, 6], [174, 21], [168, 30]]) + wash('shade', [[127, 33], [146, 35], [166, 33], [160, 42], [147, 48], [135, 43]]) + row([[176, 1], [187, 1.1], [198, 1]], A),
    wash('ochre', [[251, 18], [269, 25], [270, A + 5], [251, A]], false) + row([[282, 1], [293, 1.1], [304, 1]], A),
    wash('paper', [[222, 110], [234, 104], [250, 105], [264, 113], [268, 122], [256, 129], [226, 128]]) + ink([[214, 107], [218, 113]], 1.4) + dot(207, 110.5, 1.2),
    wash('shade', [[127, B], [128, 113], [136, 97], [150, 91], [165, 96], [175, 114], [177, B]], false) + wash('paper', oval(105, 123, 13, 15, 0, 340, 14)) + row([[72, 1.25]], B),
    wash('ochre', [[12, C], [35, 203], [43, 192], [38, 185], [49, 180], [54, 180], [49, 187], [62, 193], [63, 204], [55, C]], false) + row([[92, 1.35]], C),
    [204, 249, 293].map((x) => wash('ochre', [[x - 4, 178], [x - 9, 167], [x, 155], [x + 9, 167], [x + 3, 178]])).join('') + grapes(221, 187) + grapes(266, 187) + row(Array.from({ length: 11 }, (_, i): [number, number] => [196 + i * 11, i % 2 ? 0.78 : 0.72]), C + 6),
  ];
  const facts = [
    fact(t('粮', 'Bread'), t('“我就是生命的粮。”他对吃过饼又来找他的众人说。', '“I am the bread of life.” He says it to the people who ate the loaves and came to look for him again.'), ['John 6:26-35']),
    fact(t('光', 'Light'), t('“我是世界的光。”他在耶路撒冷的圣殿里，对众人说。', '“I am the light of the world.” He says it to the people in the temple in Jerusalem.'), ['John 8:12-20']),
    fact(t('门', 'A door'), t('“我就是门；凡从我进来的，必然得救。”他对一些法利赛人讲到羊圈。', '“I am the door. If anyone enters in by me, he will be saved.” He is telling some Pharisees about a sheepfold.'), ['John 9:40', 'John 10:1-9']),
    fact(t('牧人', 'A shepherd'), t('“我是好牧人；好牧人为羊舍命。”听的还是那些人。', '“I am the good shepherd. The good shepherd lays down his life for the sheep.” The same people are listening.'), ['John 10:11-15']),
    fact(t('复活和生命', 'Resurrection and life'), t('“复活在我，生命也在我。”他对马大说。她的兄弟拉撒路死了。', '“I am the resurrection and the life.” He says it to Martha, whose brother Lazarus has died.'), ['John 11:21-25']),
    fact(t('道路', 'The way'), t('“我就是道路、真理、生命。”多马问，怎么知道那条路。这是耶稣被捕的那个晚上。', '“I am the way, the truth, and the life.” Thomas has asked how they can know the way. It is the night of the arrest.'), ['John 14:5-6']),
    fact(t('葡萄树', 'A vine'), t('“我是葡萄树，你们是枝子。”同一个晚上，他对门徒说。', '“I am the vine. You are the branches.” He says it to his disciples on the same night.'), ['John 15:1-5']),
  ];
  const spots: [number, number, string][] = [[44, 12, '6:35'], [134, 14, '8:12'], [293, 25, '10:9'], [238, 84, '10:11'], [151, 118, '11:25'], [34, 153, '14:6'], [168, 158, '15:5']];
  return {
    id: 'seven-i-am', kind: 'sheet', w: 320, h: 226, whole: true, art: css + lines.map((p, i) => step(i + 1, under[i] + pull(p, i + 1))).join(''),
    labels: spots.map(([x, y, knot], i): Label => ({ x, y, text: facts[i].name, side: 'c', bare: true, knot, facts: [i + 1] })),
    walk: t('跟着红线走', 'Follow the red line'),
    title: t('一条线，七幅画', 'One line, seven pictures'),
    lead: t('红线从头到尾没有断。它画出耶稣讲自己的七句话。数字是约翰福音的章和节。', 'The red line never breaks. It draws seven things that Jesus says of himself. The numbers are chapter and verse in John.'),
    note: t('有几句他说了不止一次，例如“生命的粮”也在 6:48，“好牧人”也在 10:14；每一句图上只写一处。约翰福音 11:25 的中文没有“我是”两个字，原文的开头是“我是”。约翰没有写这些东西是什么样子，也没有写每次有多少人在听，这些都是猜的。最后一幅画了十一个门徒，因为犹大已经出去了（约 13:30）。', 'Some of these he says more than once: “the bread of life” is also in 6:48, and “the good shepherd” in 10:14. The drawing gives one place for each. John does not say how these things looked, or how many people were listening each time; that is a guess. The last picture has eleven disciples, because Judas had gone out (John 13:30).'),
    facts,
  };
}

// ==================== the man who is asked again and again ====================
export function asked(): Sheet {
  const [CX, CY, RX, RY] = [160, 150, 118, 40]; // the ring on the ground, seen from a little above
  const flat = RY / RX;
  // In a long robe with one light hem.
  const learned = () => robe([LOW, DOWN]) + wash('paper', [[-8.5, -8], [8.5, -8], [8.8, -4.4], [-8.8, -4.4]], false, [0, 0]);
  const three = () => at(-17, -2, learned(), 0.66) + at(17, -2, learned(), 0.68) + at(0, 2, learned(), 0.72);
  const groups = [
    row([[-21, 1.4], [21, 1.45]], -2) + row([[-7, 1.5], [8, 1.4]], 2), three(), row([[-8, 1.6], [9, 1.5]], 0), three(), at(0, 0, robe([LOW, OUT]), 0.98),
  ];
  // The ring turns under the reader’s hand, and everyone on it stays upright.
  const place = (i: number): P => { const a = ((180 + i * 72) * Math.PI) / 180; return [Math.cos(a) * RX, Math.sin(a) * RX]; };
  const ring = groups.map((art, i) => {
    const [x, y] = place(i);
    const who = `<g transform="translate(${n1(x)} ${n1(y)})"><g class="a8-up"><g transform="scale(1 ${1 / flat})">${art}</g></g></g>`;
    // The far side is drawn first. When Jesus comes, the others are gone; until then his place is empty.
    return { y, who: i < 4 ? `<g data-gone="5" class="a8-away">${who}</g>` : `<g class="a8-late">${who}</g>` };
  }).sort((a, b) => a.y - b.y).map((g) => g.who).join('');
  const round = Array.from({ length: 48 }, (_, i): string => { const p = (d: number): P => [CX + Math.cos(((i * 7.5 + d) * Math.PI) / 180) * RX, CY + Math.sin(((i * 7.5 + d) * Math.PI) / 180) * RY]; return thread([p(0), p(4.2)], { w: 1.8, taper: 0.1 }); }).join('');
  const on = (n: number) => `.is-live.is-walking [data-step="${n}"]:not(.is-ahead)~.a8-ring`;
  const turns = [2, 3, 4, 5].map((n) => `${on(n)} .a8-wheel{transform:rotate(${-72 * (n - 1)}deg)}${on(n)} .a8-up{transform:rotate(${72 * (n - 1)}deg)}`).join('');
  // On the screen the words always stand above the middle; on paper each answer stands by those who asked.
  const css = `<style>@media screen{${turns}.is-live .a8-late{opacity:0}${on(5)} .a8-late{opacity:1}[data-figure="who-asked"].is-live .fig-facts .fig-text{padding-bottom:6px}.is-live .a8-away.is-gone{opacity:0}[data-figure="who-asked"].is-live a.fig-label{left:50%!important;top:10%!important}[data-figure="who-asked"].is-live a.fig-label:not(.is-now){visibility:hidden}[data-figure="who-asked"]:not(.is-live) .a8-say{display:none}}@media print{.a8-say{display:none}}@media screen and (prefers-reduced-motion:no-preference){.is-live .a8-wheel,.is-live .a8-up{transition:transform 1.1s ease-in-out}.is-live .a8-late{transition:opacity .5s .7s}}</style>`;
  const his = thread([[165, 96], [172, 86], [170, 72], [162, 46]], { w: 2.8, taper: 0.35 });
  const theirs = thread([[52, 106], [58, 86], [82, 62], [124, 42]], { w: 2.8, taper: 0.35 });
  const say = (n: number, art: string) => step(n, `<g data-gone="${n + 1}" class="a8-away a8-say">${art}</g>`);
  const art = [
    css, [1, 2, 3, 4, 5].map((n) => step(n, '')).join(''), `<g data-gone="5" class="a8-away">${round}</g>`,
    `<g class="a8-ring" transform="translate(${CX} ${CY}) scale(1 ${n1(flat * 1000)}e-3)"><g class="a8-wheel">${ring}</g></g>`,
    at(CX, CY, person(), 2.25), say(1, his), say(2, his), say(3, theirs), say(4, his), say(5, his),
  ].join('');
  const said = (x: number, y: number, zh: string, en: string, n: number): Label => ({ x, y, text: t(zh, en), side: 'c', facts: [n] });
  return {
    id: 'who-asked', kind: 'sheet', w: 320, h: 198, whole: true, asks: true, art,
    labels: [said(56, 92, '“名叫耶稣”', '“a man called Jesus”', 1), said(110, 56, '“是个先知”', '“a prophet”', 2), said(256, 66, '“问他吧”', '“Ask him”', 3), said(264, 190, '“如今能看见了”', '“now I see”', 4), said(172, 172, '“主啊，我信！”', '“Lord, I believe!”', 5)],
    walk: t('你来问', 'You ask the questions'),
    title: t('一次又一次被问', 'Asked again and again'),
    lead: t('中间的人生来看不见，现在能看见了。别人轮流来问他，也问他的父母。', 'The man in the middle was born blind. Now he can see. Others take turns to ask him, and they question his parents too.'),
    note: t('约翰没有说他们站成一圈；画成一圈，是为了看出他们一个接一个出场。人的样子和多少是猜的。约翰福音 9:18 和 9:22 说问父母的是“犹太人”，这里指一些有权的人；这个人和他父母也都是犹太人。短的红线从说话的人那里出来，上面的话是缩短的。', 'John does not say that they stood in a ring. The ring shows that they come one after another. How the people look, and how many there are, is a guess. In John 9:18 and 9:22 it is “the Jews” who question the parents; here that means some people in power. The man and his parents were Jews too. The short red line comes from the one who speaks, and the words above it are shortened.'),
    facts: [
      fact(t('邻舍', 'The neighbors'), t('他说，有一个人名叫耶稣，和泥抹他的眼睛。他去一洗，就看见了。', 'He says that “a man called Jesus” made mud and put it on his eyes. He washed, and then he could see.'), ['John 9:8-11'], t('眼睛怎么开的？', 'How were your eyes opened?')),
      fact(t('法利赛人', 'The Pharisees'), t('他们说到耶稣，起了纷争，就问他怎样看。他说：“是个先知。”', 'They do not agree about Jesus, and they ask the man. He says, “He is a prophet.”'), ['John 9:13-17'], t('他是怎样的人？', 'What do you say?')),
      fact(t('他的父母', 'His parents'), t('他们说，他是他们的儿子，生来看不见。是谁开了他的眼睛，他们说不知道。', 'They say that he is their son and was born blind. They say that they do not know who opened his eyes.'), ['John 9:18-23'], t('问他的父母', 'Ask his parents')),
      fact(t('第二次', 'A second time'), t('他说：“从前我是眼瞎的，如今能看见了。”后来他们把他赶出去。', 'He says that one thing he does know: “though I was blind, now I see.” In the end they throw him out.'), ['John 9:24-34'], t('再问他一次', 'Ask him again')),
      fact(t('耶稣', 'Jesus'), t('耶稣听说他被赶出去，就找到他，问：“你信神的儿子吗？”', 'Jesus hears that they have thrown him out, and finds him. He asks, “Do you believe in the Son of God?”'), ['John 9:35-38'], t('谁来找他？', 'Who finds him?')),
    ],
  };
}

// ==================== two places in the same days ====================
export function bethany(): Sheet {
  const [N, S] = [66, 174]; // the ground beyond the Jordan, and the ground at Bethany
  const jesus = (arm = DOWN) => robe([LOW, arm]);
  const sun = (x: number, y: number) => wash('ochre', oval(x, y, 6, 6, 0, 340, 12), true, [0, 0]) + ink(oval(x, y, 6, 6, 0, 360, 13), { w: 1.2, taper: 0 }) + [0, 60, 120, 180, 240, 300].map((a) => { const [c, s] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)]; return ink([[x + c * 8.4, y + s * 8.4], [x + c * 11, y + s * 11]], 1); }).join('');
  const weeping = () => solid([[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]]) + dot(2.4, -20, 3) + ink([[1, -14], [6, -13], [5, -19]], { w: 2, taper: 0.2 });
  const kneels = () => solid([[-9, 0], [-9, -6], [-7, -13], [-2, -18], [3, -17], [5, -10], [10, -3], [10, 0], [0, 1]]) + dot(7.4, -20.6, 3.7) + ink([[1, -14], [8, -11], [11.6, -17]], { w: 2.3, taper: 0.2 });
  const river = wash('water', [[-4, 82], [60, 78], [130, 84], [200, 79], [270, 84], [324, 80], [324, 100], [260, 104], [190, 99], [120, 105], [50, 99], [-4, 103]], false, [0, 0]) + [[20, 91], [120, 94], [250, 92]].map(([x, y]) => ink([[x, y], [x + 8, y - 2], [x + 16, y], [x + 24, y - 1.6]], 1)).join('');
  const home = box('ochre', [[10, S], [10, S - 36], [52, S - 36], [52, S]], 1.6) + ink([[5, S - 37], [57, S - 37.4]], { w: 4, taper: 0.05 }) + `<path class="door" d="M25 ${S}L25 ${S - 21}L36 ${S - 21}L36 ${S}Z"/>`;
  const rock: P[] = [[258, S], [261, S - 26], [273, S - 46], [293, S - 51], [313, S - 41], [324, S - 14], [324, S]];
  const cave = wash('shade', rock, false, [0, 0]) + ink(rock, 1.7) + `<path class="door" d="M279 ${S}L280 ${S - 23}L287 ${S - 32}L297 ${S - 32}L304 ${S - 23}L305 ${S}Z"/>`;
  const stone = (x: number) => wash('paper', oval(x, S - 15, 16, 15.6, 0, 340, 16), true, [0, 0]) + ink(oval(x, S - 15, 16, 15.6, 0, 360, 17), { w: 1.7, taper: 0 }) + ink([[x - 6, S - 21], [x + 2, S - 23]], 1);
  const paths: P[][] = [
    [[52, S - 6], [72, 146], [79, 108], [82, 80], [92, 62]], [[92, 62], [116, 71], [146, 70], [178, 71]], [[178, 71], [188, 76], [186, 92], [178, 108], [174, 126]], [[174, 126], [173, 142], [176, 158], [180, S - 4]],
  ];
  const line = (i: number) => thread(paths[i], { w: 3, taper: 0.05 });
  const until = (n: number, art: string, more = ' a8-pass') => `<g data-gone="${n}" class="a8-off${more}">${art}</g>`;
  // On paper and without JavaScript stands the last hour, with the whole way of the red line.
  const css = '<style>@media screen{.is-live .a8-off.is-gone{opacity:0;transition:none}[data-figure="bethany-days"].is-live .fig-facts .fig-text{padding-bottom:6px}}@media print{.a8-pass{display:none}}[data-figure="bethany-days"]:not(.is-live) .a8-pass{display:none}</style>';
  const wrapped: P[] = [[-7, 1], [-6, -22], [0, -27], [6, -22], [7, 1]];
  const art = [
    css, river, ink([[-4, N + 1], [90, N], [200, N + 1.4], [324, N]], 1.4), ink([[-4, S + 1], [100, S + 2], [220, S], [324, S + 1.4]], 1.6), home, cave,
    until(3, stone(246)),
    // Beyond the Jordan: Jesus and those with him. When he has gone, no one is left there.
    until(3, at(128, N, jesus(), 0.84) + row([[147, 1.2], [159, 1.3], [171, 1.2]], N)),
    until(4, row([[70, 1.45], [83, 1.4]], S)),
    step(1, line(0) + until(3, at(92, N, person(), 1.2))), step(2, line(1) + sun(30, 15) + sun(58, 15)),
    step(3, line(2) + arrow(paths[2], 0.8, 8) + until(4, at(194, 148, flip(jesus()), 0.74) + row([[211, 1.05], [222, 1.1], [233, 1]], 148)) + until(6, stone(292))),
    step(4, line(3) + [62, 92, 194, 224].map((x) => sun(x, S + 27)).join('') + until(5, at(180, S, flip(jesus(OUT)), 0.92) + row([[204, 1.35], [217, 1.25]], S) + at(144, S, person(), 1.5) + rect('paper', 25, S - 21, 11, 21, 1.2) + at(30.5, S, sits(), 0.86))),
    // Mary at his feet, and those who came with her. He weeps too.
    step(5, until(6, at(180, S, flip(jesus([[5, -35], [10, -38], [4.6, -45]])), 0.92) + at(153, S, kneels(), 1.15) + row([[112, 1.3], [127, 1.4]], S, weeping) + row([[204, 1.35], [217, 1.25]], S))),
    step(6, stone(246) + until(7, at(200, S, jesus(OUT), 0.92) + at(292, S - 1, wash('paper', wrapped, true, [0, 0]) + ink(wrapped, 1.3) + [-17, -11, -5].map((y) => ink([[-6.2, y], [6.2, y - 2.2]], 0.9)).join('') + dot(0, -31, 4.4)) + row([[124, 1.35], [138, 1.45], [154, 1.4], [170, 1.35]], S))),
    // Lazarus stands outside between two others. Some lift up their hands; others go away and tell it.
    step(7, at(182, S, jesus(), 0.92) + row([[203, 1.4], [214, 1.55], [225, 1.4]], S) + row([[108, 1.25], [123, 1.35], [138, 1.25], [154, 1.3]], S, calling) + row([[70, 1.3], [84, 1.35]], S, () => flip(person()))),
  ].join('');
  const word = (x: number, y: number, zh: string, en: string, f: number): Label => ({ x, y, text: t(zh, en), side: 'c', bare: true, facts: [f] });
  return {
    id: 'bethany-days', kind: 'sheet', w: 320, h: 220, whole: true, asks: true, art,
    labels: [
      word(66, 120, '口信', 'the message', 1), { x: 44, y: 44, text: t('两天', 'two days'), side: 'c', kind: 'note', facts: [2] }, word(176, 112, '路上', 'on the way', 3), { x: 143, y: S + 27, text: t('四天', 'four days'), side: 'c', kind: 'note', facts: [4] },
      word(153, 156, '马利亚', 'Mary', 5), word(292, 150, '坟墓', 'the tomb', 6), word(144, 144, '那日以后', 'after that day', 7),
      { x: 250, y: 44, text: t('约旦河外', 'beyond the Jordan'), side: 'c', kind: 'note' }, { x: 30, y: 118, text: t('伯大尼', 'Bethany'), side: 'c', kind: 'note' },
    ],
    walk: t('一条线，连着两个地方', 'One line between two places'),
    title: t('河的那边和伯大尼', 'Across the river, and in Bethany'),
    lead: t('上面是耶稣所在的地方，下面是伯大尼。拉撒路住在那里，他病了。', 'Above is the place where Jesus is. Below is Bethany, where Lazarus lives. He is ill.'),
    note: t('经文写了两个数目：耶稣又住了两天；他到的时候，拉撒路在坟墓里已经四天。经文没有写口信和耶稣在路上各走了几天，也没有写拉撒路是哪一天死的，图上什么时候挡上石头也是猜的。路、房子、坟墓的样子，地方的远近和人数都是猜的。画人举手，是表示他们信了，经文没有写他们举手。', 'The text gives two numbers: Jesus stayed two more days, and when he came, Lazarus had been in the tomb four days. It does not say how long the message or Jesus was on the way, or on which day Lazarus died, so the moment when the stone closes the tomb is a guess. The look of the road, the house and the tomb, the distances and the number of people are guesses too. Lifted hands stand for those who believed; the text does not mention hands.'),
    facts: [
      fact(t('口信', 'The message'), t('他的两个姊妹打发人去告诉耶稣：“主啊，你所爱的人病了。”', 'His two sisters send word to Jesus: “Lord, behold, he for whom you have great affection is sick.”'), ['John 11:1-3'], t('送信去', 'Send word')),
      fact(t('又住了两天', 'Two more days'), t('约翰说，耶稣爱马大、马利亚和拉撒路。他在所在的地方又住了两天。', 'John says that Jesus loved Martha, Mary and Lazarus. He stayed two more days where he was.'), ['John 11:5-6'], t('他来吗？', 'Is he coming?')),
      fact(t('往犹太去', 'Back to Judea'), t('耶稣说，再往犹太去。他告诉门徒，拉撒路死了。', 'Jesus says that they will go to Judea again. He tells his disciples that Lazarus is dead.'), ['John 11:7-15'], t('两天以后', 'After two days')),
      fact(t('已经四天', 'Four days already'), t('拉撒路在坟墓里已经四天。马大出来迎接耶稣。耶稣说：“你兄弟必然复活。”', 'Lazarus has been in the tomb four days. Martha goes out to meet Jesus. He says, “Your brother will rise again.”'), ['John 11:17-23'], t('快到伯大尼', 'Near Bethany')),
      fact(t('耶稣哭了', 'Jesus wept'), t('马利亚俯伏在他脚前。她哭，和她同来的人也哭。耶稣也哭了。', 'Mary falls down at his feet. She weeps, and those who came with her weep. Jesus weeps too.'), ['John 11:32-35'], t('马利亚来了', 'Mary comes')),
      fact(t('“拉撒路出来！”', '“Lazarus, come out!”'), t('石头挪开了。耶稣大声叫他，他就出来了，手脚裹着布。耶稣说：“解开，叫他走！”', 'The stone is taken away. Jesus calls him, and he comes out, wrapped in cloths. Jesus says, “Free him, and let him go.”'), ['John 11:41-44'], t('到坟墓去', 'To the tomb')),
      fact(t('那日以后', 'After that day'), t('来看马利亚的犹太人，有许多信了耶稣。祭司长和法利赛人却商议要杀他。', 'Many of the Jews who had come to Mary believed in Jesus. The chief priests and the Pharisees planned to put him to death.'), ['John 11:45-53'], t('以后呢？', 'And then?')),
    ],
  };
}

export const acts8 = (): Figure[] => [twelve(), seven(), asked(), bethany()];

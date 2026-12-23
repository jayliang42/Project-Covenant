// The lands of the people who heard at Pentecost, the two visions of Acts 10, the way of the text from the first
// scrolls to a book in the hand, and a Bible to look a verse up in. Four different things to do.
import type { Figure, Label, Scroll, Sheet as SheetFigure, Text } from './types.ts';
import { arrow, at, dot, ink, step, stitches, thread, wash, type P } from './pen.ts';
import { ground, PLACE, sheet, type Sheet } from './geo.ts';
import { jar, lamb, star } from './motifs.ts';
import { t } from './maps.ts';

const word = ([x, y]: P, zh: string, en: string, o: Partial<Label> = {}): Label => ({ x, y, text: t(zh, en), kind: 'note', side: 'c', ...o });
const inInk = (art: string) => art.replaceAll('class="thread"', 'class="ink"');
const disc = (x: number, y: number, r: number, n = 10): P[] => Array.from({ length: n }, (_, i): P => [x + Math.cos((i * 2 * Math.PI) / n) * r, y + Math.sin((i * 2 * Math.PI) / n) * r]);
const line = (pts: P[]) => 'M' + pts.map(([x, y]) => `${x} ${y}`).join('L');
/** A thing we do not have, or do not know: its outline in dashes. */
const missing = (pts: P[]) => `<path class="unsure" d="${line(pts)}Z"/>`;

// ==================== Where they came from ====================
/** The lands of Acts 2:9-11 in the order of the list. Edges by hand, from the descriptions named in CREDITS.md. */
const LANDS: { stop: number; tone: 'ochre' | 'shade'; edge: P[]; from: P }[] = [
  { stop: 1, tone: 'ochre', edge: [[53.6, 36.2], [55.2, 37.7], [58, 38.3], [61, 37.4], [61, 35.2], [56, 34.9], [53.6, 35.3]], from: [56, 36] },
  { stop: 1, tone: 'shade', edge: [[45.4, 37.8], [48, 38.2], [49.6, 37], [52.6, 35.8], [52, 33.9], [49.6, 33.3], [47, 34.2], [45.2, 36]], from: [48.6, 35.4] },
  { stop: 1, tone: 'ochre', edge: [[47, 33], [49, 33], [51, 31.6], [52.4, 29.6], [50.6, 29.4], [48.8, 30.6], [47.4, 31.6]], from: [49.2, 31.4] },
  { stop: 1, tone: 'ochre', edge: [[38.2, 37.2], [41, 37.3], [43.2, 36], [44.5, 33.8], [47, 31.4], [45.2, 31.5], [43, 33.4], [40.5, 35], [38.5, 36]], from: [41.4, 35.2] },
  { stop: 2, tone: 'ochre', edge: [[34.5, 31.3], [34.9, 32.1], [35.5, 32.1], [35.6, 31.3], [35.1, 31]], from: [35.23, 31.78] },
  { stop: 7, tone: 'ochre', edge: [[35.4, 30.8], [36.6, 32.2], [39, 31.8], [43, 30.4], [44, 27], [34.6, 27], [34.8, 29.4]], from: [39.4, 29.8] },
  { stop: 3, tone: 'ochre', edge: [[33.7, 39.4], [36, 39.9], [38.2, 39.6], [38.4, 38], [36, 37.6], [34, 37.3]], from: [36, 38.6] },
  { stop: 3, tone: 'shade', edge: [[34.4, 41.4], [36, 42], [41, 41.6], [40.6, 40.4], [37, 40.1], [34.8, 40.3]], from: [36.9, 41] },
  { stop: 3, tone: 'ochre', edge: [[26, 39.8], [28, 40.4], [29.4, 39.7], [29.3, 38], [29, 36.8], [27.2, 36.6], [26, 38.2]], from: [28, 38.4] },
  { stop: 3, tone: 'shade', edge: [[29.6, 39.8], [31.2, 40.1], [32.4, 39.4], [31.9, 38.2], [30, 37.7], [29.5, 38.1]], from: [31, 38.9] },
  { stop: 3, tone: 'ochre', edge: [[30.2, 37.5], [31.6, 37.6], [32.5, 36.7], [32.2, 35.8], [30.3, 36.4]], from: [31.2, 37] },
  { stop: 4, tone: 'ochre', edge: [[28.6, 31.4], [31, 32], [32.4, 31.6], [32.7, 30], [31.6, 28], [28.4, 28]], from: [31, 30.6] },
  { stop: 4, tone: 'ochre', edge: [[19.2, 30.2], [19.8, 32.8], [21.8, 33.4], [23.4, 32.8], [25.2, 32], [25.2, 29.6], [19.2, 29.6]], from: [22.6, 31.8] },
  { stop: 5, tone: 'ochre', edge: disc(12.6, 41.9, 0.8, 8), from: [12.5, 41.9] },
  { stop: 6, tone: 'ochre', edge: [[23, 36], [27, 36], [27, 34.6], [23, 34.6]], from: [24.9, 35.2] },
];

function peoples(): SheetFigure {
  const east = sheet(4, 6, 312, 32, 59, 28, 40.4);
  const west = sheet(4, east.y + east.h + 24, 312, 11.3, 38.2, 30.2, 43.2);
  const h = Math.ceil(west.y + west.h + 6);
  /** The lands of one map, on the land only, each with a line to Jerusalem; the rivers run over them. */
  const lands = (id: string, s: Sheet, base: string, on: (l: (typeof LANDS)[number]) => boolean) => {
    const coast = /<path class="land" d="([^"]*)"/.exec(base)![1];
    const [jx, jy] = s.to(PLACE.jerusalem);
    return `<clipPath id="${id}-land"><path d="${coast}"/></clipPath><g clip-path="url(#${id})">` + LANDS.filter(on).map((l) => {
      const [x, y] = s.to(l.from);
      const far = Math.hypot(jx - x, jy - y);
      const way: P[] = [[x, y], [(x + jx) / 2 + (jy - y) * 0.07, (y + jy) / 2 - (jx - x) * 0.07], [jx, jy]];
      return step(l.stop, `<g clip-path="url(#${id}-land)">${wash(l.tone, l.edge.map(s.to), true, [0, 0])}</g>` + (far > 20 ? thread(way, { w: 1.9, taper: 0.5 }) : ''));
    }).join('') + [...base.matchAll(/<path class="river"[^>]*>/g)].join('') + '</g>' + dot(jx, jy, 4.6) + dot(jx, jy, 2.4, 'thread');
  };
  const [eastBase, westBase] = [ground('peoples-east', east, { rivers: ['euphrates', 'tigris'], lakes: false }), ground('peoples-west', west, { detail: true, gap: 1.8, rivers: ['nile', 'nileEast'], lakes: false })];
  const north = (l: (typeof LANDS)[number]) => [3, 4, 5, 6].includes(l.stop);
  const art = eastBase + lands('peoples-east', east, eastBase, (l) => !north(l)) + westBase + lands('peoples-west', west, westBase, north) + (() => { const [x, y] = west.to([21.86, 32.82]); return step(4, dot(x, y, 2.4)); })();
  const name = (s: Sheet, stop: number, p: P, zh: string, en: string): Label => { const [x, y] = s.to(p); return { x, y, text: t(zh, en), kind: 'land', side: 'c', facts: [stop] }; };
  const plain = (s: Sheet, p: P, zh: string, en: string, o: Partial<Label>): Label => { const [x, y] = s.to(p); return { x, y, text: t(zh, en), kind: 'land', ...o }; };
  const view = (s: Sheet): [number, number] => [s.y - 5, s.y + s.h + 5];
  return {
    id: 'pentecost-peoples', kind: 'sheet', w: 320, h, art, mapCredit: true, walk: t('点一个名字，或按箭头', 'Tap a name or an arrow'),
    title: t('他们从哪里来', 'Where they came from'),
    lead: t('使徒行传 2:9-11 说出十五处的人。箭头照经文的次序走。', 'Acts 2:9-11 names people of fifteen lands. The arrow follows the order of the text.'),
    note: t('上面的图是东边，下面的图是西边和北边，两张图上都有耶路撒冷。颜色只标出这些地方大概在哪里，边界是用手画的，不准确，当时的边界也常常改变。经文没有说阿拉伯人从阿拉伯的哪一部分来。红线只表示人从哪里来，路没有画出来。使徒行传 2:5 说，这些人是住在耶路撒冷的犹太人。', 'The upper map shows the east, the lower map the west and the north. Jerusalem is on both. The colors show only roughly where these lands were. Their edges are drawn by hand and are not exact, and the borders of that time often changed. The text does not say which part of Arabia the Arabians came from. The red lines show only where people came from. No roads are drawn. Acts 2:5 calls these people Jews who were living in Jerusalem.'),
    tasks: [
      { ask: t('哪些人从一个海岛来？点一点。', 'Who came from an island? Tap the name.'), tap: 'Cretans', refs: ['Acts 2:11'], view: view(west),
        yes: t('对，克里特是一个岛。', 'Yes, Crete is an island.'),
        no: t('不对。找四面都是海的地方。', 'is not the answer. Look for land with sea all around it.') },
      { ask: t('谁从最西边来？点一点。', 'Who came from farthest west? Tap the name.'), tap: 'Rome', refs: ['Acts 2:10'], view: view(west),
        yes: t('对，是从罗马来的客旅。', 'Yes, the visitors from Rome.'),
        no: t('不对。找图上最左边的名字。', 'is not the answer. Look for the name farthest to the left.') },
      { ask: t('哪个地方在两条大河中间？点一点。', 'Which land lies between two long rivers? Tap it.'), tap: 'Mesopotamia', refs: ['Acts 2:9'], view: view(east),
        yes: t('对，是美索不达米亚。', 'Yes, Mesopotamia.'),
        no: t('不对。在图上找两条蓝色的河。', 'is not the answer. Look for the two blue rivers.') },
    ],
    labels: [
      name(east, 1, [56.2, 36.6], '帕提亚人', 'Parthians'), name(east, 1, [49, 35.6], '米底亚人', 'Medes'), name(east, 1, [50, 31.2], '以拦人', 'Elamites'), name(east, 1, [41.4, 35.6], '美索不达米亚', 'Mesopotamia'),
      name(east, 2, [35.2, 33.6], '犹太', 'Judea'), name(east, 7, [41.4, 29.6], '阿拉伯人', 'Arabians'),
      plain(east, PLACE.jerusalem, '耶路撒冷', 'Jerusalem', { side: 'b' }), plain(west, PLACE.jerusalem, '耶路撒冷', 'Jerusalem', { side: 't', dx: 1 }),
      name(west, 3, [34.8, 38], '加帕多家', 'Cappadocia'), name(west, 3, [36.2, 41.3], '本都', 'Pontus'), name(west, 3, [25.9, 38.2], '亚细亚', 'Asia'), name(west, 3, [30.4, 40.2], '弗吕家', 'Phrygia'), name(west, 3, [29.8, 35.8], '旁非利亚', 'Pamphylia'),
      name(west, 4, [30.6, 31.2], '埃及', 'Egypt'), name(west, 4, [22.6, 31.3], '利比亚', 'Libya'), plain(west, [21.86, 32.82], '古利奈', 'Cyrene', { side: 'l' }),
      name(west, 5, [15, 41.3], '罗马', 'Rome'), name(west, 6, [23.9, 34.1], '克里特人', 'Cretans'),
    ],
    facts: [
      { name: t('从东边来', 'From the east'), text: t('帕提亚人、米底亚人、以拦人，还有住在美索不达米亚的人。前三个地方大多在今天的伊朗。', 'Parthians, Medes, Elamites, and people from Mesopotamia. The first three lands lay mostly in what is now Iran.'), refs: ['Acts 2:9'] },
      { name: t('犹太', 'Judea'), text: t('名单里也有犹太，就是耶路撒冷四周的地方。', 'Judea is on the list too. It is the land around Jerusalem.'), refs: ['Acts 2:9'] },
      { name: t('从北边来', 'From the north'), text: t('加帕多家、本都、亚细亚、弗吕家、旁非利亚，都在今天的土耳其。这里的亚细亚是罗马的一个省。', 'Cappadocia, Pontus, Asia, Phrygia and Pamphylia, all in what is now Turkey. Asia here is a Roman province.'), refs: ['Acts 2:9-10'] },
      { name: t('埃及和利比亚', 'Egypt and Libya'), text: t('有人从埃及来，也有人从利比亚靠近古利奈的地方来。', 'Some are from Egypt, and some from the parts of Libya around Cyrene.'), refs: ['Acts 2:10'] },
      { name: t('罗马', 'Rome'), text: t('有从罗马来的客旅。他们有的是犹太人，有的是进犹太教的人。', 'There are visitors from Rome. Some are Jews, and others have joined the Jewish faith.'), refs: ['Acts 2:10'] },
      { name: t('克里特', 'Crete'), text: t('克里特人住在海中的一个岛上。', 'The Cretans come from an island in the sea.'), refs: ['Acts 2:11'] },
      { name: t('阿拉伯', 'Arabia'), text: t('名单最后是阿拉伯人。他们都听见门徒用他们的乡谈，讲说神的大作为。', 'The Arabians come last on the list. All these people hear in their own languages about the mighty works of God.'), refs: ['Acts 2:11'] },
    ],
  };
}

// ==================== Two visions and one door ====================
function dreams(): SheetFigure {
  const [w, h] = [320, 524];
  const [L, R] = [66, 252];
  const ray = (x: number, y: number, r: number, n = 12) => wash('ochre', disc(x, y, r), true, [0, 0]) + Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n + 0.2; return ink([[x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25], [x + Math.cos(a) * r * (i % 2 ? 1.5 : 1.75), y + Math.sin(a) * r * (i % 2 ? 1.5 : 1.75)]], 1.4); }).join('');
  /** A night between two days. */
  const night = (y: number) => wash('shade', [[4, y - 9], [160, y - 10], [316, y - 9], [316, y + 9], [160, y + 10], [4, y + 9]], false, [0, 0]) + [30, 118, 206, 290].map((x, i) => star(x, y + (i % 2 ? 2 : -2), 3)).join('');
  // A flat roof with a low wall, a door and one window.
  const home = (lit = false) => wash('paper', [[-36, 0], [-35, -44], [35, -45], [36, 0]], false, [0, 0]) + ink([[-36, 0], [-35.6, -22], [-35, -44]], 1.7) + ink([[36, 0], [35.6, -22], [35, -45]], 1.7) + ink([[-39, -44], [0, -45.6], [39, -45]], 2)
    + ink([[-39, -44], [-39, -52]], 1.4) + ink([[39, -45], [39, -53]], 1.4) + ink([[-39, -52], [0, -53], [39, -53]], 1.3) + ink([[-44, 0.6], [0, 1.2], [44, 0.4]], 1.4) + (lit ? '' : ink([[14, -32], [24, -32.4], [24, -22], [14, -22]], { w: 1.2, closed: true }));
  const shut = '<path class="door" d="M-8 0L-7.6 -25L7.6 -25.4L8 0Z"/>';
  // The great cloth of verse 11, held by four corners.
  const bird = ink([[-7, -1], [-2, -5], [3, -4], [7, -7]], 1.4) + ink([[3, -4], [4, 0], [-2, 1], [-7, -1]], 1.3) + ink([[-1, -4], [-4, -10], [2, -5]], 1.2) + ink([[0, 1], [0, 5]], 1);
  const lizard = ink([[-12, 1], [-6, -2], [2, -1], [8, -3], [12, -2]], 2.2) + ink([[-4, -2], [-6, 3]], 1.1) + ink([[4, -2], [5, 3]], 1.1) + ink([[-2, -1], [-1, -6]], 1) + ink([[-12, 1], [-18, -1], [-21, 3]], 1.2);
  const cloth = ink([[-52, -30], [-47, -66]], 1.1) + ink([[52, -31], [47, -66]], 1.1) + ink([[-34, -36], [-33, -66]], 0.9) + ink([[34, -37], [33, -66]], 0.9)
    + wash('paper', [[-52, -30], [-34, -36], [0, -28], [34, -37], [52, -31], [40, -6], [0, 4], [-40, -5]], true, [0, 0]) + at(-20, -8, lamb(), 0.95) + at(15, -21, bird, 1.15) + at(18, -7, lizard, 0.9)
    + ink([[-52, -30], [-44, -8], [-20, 2], [0, 4], [22, 2], [44, -8], [52, -31]], 1.8) + ink([[-52, -30], [-34, -20], [0, -14.6]], 0.8) + ink([[52, -31], [36, -21], [4, -14.6]], 0.8);
  // Time runs down the page and the way lies across it, so each day has its height and each town its side.
  const [day1, noon, dusk] = [92, 306, 322];
  const go: P[] = [[L + 34, day1 + 12], [122, 132], [146, 190], [170, 260], [198, noon]];
  const stay = (a: number, b: number): P[] => [[24, a], [26, (a + b) / 2], [24, b]];
  const back: P[] = [[R - 30, dusk + 30], [206, 372], [164, 400], [124, 424], [96, 474]];
  const beside = back.map(([x, y]): P => [x + 10, y + 8]);
  const wait: P[] = [[24, 364], [26, 430], [50, 474]];
  const door = [70, 512] as P;
  const leaf = wash('paper', [[-30, 0], [-29, -62], [29, -63], [30, 0]], false, [0, 0]) + ink([[-31, 0], [-30.6, -32], [-30, -63]], 2.4) + ink([[31, 0], [30.6, -32], [30, -64]], 2.4) + ink([[-34, -63], [0, -65], [34, -64]], 2.4) + ink([[-44, 0.6], [0, 1.2], [60, 0.4]], 1.5);
  const open = wash('ochre', [[-29, 0], [-28, -61], [28, -62], [29, 0]], false, [0, 0]) + wash('paper', [[30, -62], [50, -56], [50, 6], [30, 0]], false, [0, 0]) + ink([[30, -62], [50, -56], [50, 6], [30, 0]], 1.6) + ink([[45, -26], [46, -22]], 2);
  const closed = wash('paper', [[-29, 0], [-28, -61], [28, -62], [29, 0]], false, [0, 0]) + [-10, 10].map((x) => ink([[x, -60], [x, -2]], 0.9)).join('') + ink([[20, -30], [20, -25]], 2.4);
  const art = `<clipPath id="dreams-page"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath><g clip-path="url(#dreams-page)">` + [
    night(158), night(356), night(416),
    at(L, day1, home(true)), at(R, noon, home()), at(R - 16, noon, shut, 0.8),
    step(1, ray(L - 14, day1 - 25, 8.5) + at(L + 16, day1, shut, 0.8)),
    step(2, thread(stay(98, 160), { w: 3 }) + inInk(stitches(go, 2.2, 7, 5) + arrow(go, 0.5, 6.5))),
    step(3, thread(stay(158, 366), { w: 3 }) + at(R, 238, cloth)),
    step(4, [0, 1, 2].map((i) => ink([[R - 74 - i * 6, 196 - i * 3], [R - 79 - i * 7, 206], [R - 74 - i * 6, 216 + i * 3]], 1.6)).join('')),
    step(5, dot(204, noon - 5, 2.6) + dot(212, noon - 2, 2.6) + dot(208, noon - 12, 2.6)),
    step(6, thread(back.slice(0, 4), { w: 3 }) + arrow(back.slice(0, 4), 0.5, 7) + inInk(stitches(beside.slice(0, 4), 2.2, 7, 5))),
    step(7, at(...door, leaf + `<g data-gone="8">${closed}</g>`) + thread(wait, { w: 3 }) + thread(back.slice(3), { w: 3 }) + inInk(stitches(beside.slice(3), 2.2, 7, 5))),
    step(8, at(...door, open) + thread([[44, 482], [62, 490], [72, 482], [66, 474], [60, 484], [76, 492], [98, 480]], { w: 3 })),
  ].join('') + '</g>';
  const spot = ([x, y]: P, zh: string, en: string, o: Partial<Label>): Label => ({ x, y, text: t(zh, en), kind: 'place', knot: true, side: 'r', ...o });
  return {
    id: 'two-dreams', kind: 'sheet', w, h, art, asks: true, walk: t('按问题往下看', 'Press a question to go on'),
    title: t('两个异象，一个门口', 'Two visions, one door'),
    lead: t('左边是凯撒利亚，右边是约帕。从上往下，一天一天地过去。', 'Caesarea is on the left and Joppa on the right. The days run from top to bottom.'),
    note: t('这不是地图。左右是两个城，上下是时间，深色的横条是夜里。天数从哥尼流看见异象那天算起，经文写的是“第二天”“次日”“又次日”。红线是哥尼流和彼得，黑针脚是哥尼流差来的人和同行的弟兄。使者没有画出来，只画了光；经文说那人穿着光明的衣裳（徒 10:30）。房子、门和布上的动物是照想象画的。', 'This is not a map. The two towns stand left and right, and time runs down the page. The dark bands are nights. The days are counted from the day of Cornelius’s vision. The text says “the next day” each time. The red lines are Cornelius and Peter. The dark stitches are the men Cornelius sent and the brothers who went along. The angel is not drawn, only light. The text speaks of bright clothing (Acts 10:30). The houses, the door and the animals on the sheet are imagined.'),
    labels: [
      word([66, 14], '凯撒利亚', 'Caesarea', { kind: 'land' }), word([252, 14], '约帕', 'Joppa', { kind: 'land' }),
      spot([124, 62], '第一天，申初', 'Day 1, ninth hour', { facts: [1] }),
      spot([146, 190], '三个人', 'Three men', { side: 'l', facts: [2] }),
      spot([150, 236], '第二天，午正', 'Day 2, noon', { side: 'l', facts: [3] }),
      spot([R - 62, 178], '声音', 'A voice', { side: 't', facts: [4] }),
      spot([180, 322], '门外', 'At the gate', { side: 'l', facts: [5] }),
      spot([164, 392], '第三天', 'Day 3', { side: 'l', facts: [6] }),
      spot([142, 460], '第四天', 'Day 4', { side: 'r', facts: [7] }),
      spot([146, 498], '在门里', 'Inside', { side: 'r', facts: [8] }),
    ],
    facts: [
      { ask: t('谁先看见异象？', 'Who sees a vision first?'), mark: '1', name: t('哥尼流，第一天', 'Cornelius, day 1'), text: t('约在申初，就是下午。哥尼流看见神的使者来，叫他打发人往约帕去请彼得。', 'At about the ninth hour, in the afternoon, Cornelius sees an angel of God come. He is told to send men to Joppa for Peter.'), refs: ['Acts 10:3-5'] },
      { ask: t('他怎么做？', 'What does he do?'), mark: '2', name: t('三个人上路', 'Three men set out'), text: t('他叫来两个家人和一个兵，把事情都告诉他们，打发他们往约帕去。', 'He calls two servants and a soldier, explains everything to them and sends them to Joppa.'), refs: ['Acts 10:7-8'] },
      { ask: t('约帕那边呢？', 'And in Joppa?'), mark: '3', name: t('彼得，第二天', 'Peter, day 2'), text: t('约在午正，彼得上房顶祷告。他看见一块大布从天上缒下来，里面有走兽、昆虫和飞鸟。', 'At about noon Peter goes up on the housetop to pray. He sees a great sheet let down from heaven, with animals, reptiles and birds in it.'), refs: ['Acts 10:9-12'] },
      { ask: t('他听见什么？', 'What does he hear?'), mark: '4', name: t('一连三次', 'Three times'), text: t('有声音叫他宰了吃，他不肯。声音说：“神所洁净的，你不可当作俗物。”', 'A voice tells him to kill and eat, and he will not. The voice says, “What God has cleansed, you must not call unclean.”'), refs: ['Acts 10:13-16'] },
      { ask: t('这时谁来了？', 'Who comes then?'), mark: '5', name: t('有人站在门外', 'Men at the gate'), text: t('彼得还不明白那异象，哥尼流差来的人已经到了门外。圣灵叫他和他们同去。彼得请他们进去，住了一宿。', 'Peter does not yet understand the vision, and the men from Cornelius are at the gate. The Spirit tells him to go with them. He calls them in, and they stay the night.'), refs: ['Acts 10:17-20', 'Acts 10:23'] },
      { ask: t('接着呢？', 'And then?'), mark: '6', name: t('第三天，同去', 'Day 3, together'), text: t('次日，彼得和他们一同上路。约帕的几个弟兄也同去。', 'On the next day Peter sets out with them. Some of the brothers from Joppa go too.'), refs: ['Acts 10:23'] },
      { ask: t('谁在等他们？', 'Who is waiting?'), mark: '7', name: t('第四天，门口', 'Day 4, at the door'), text: t('又次日，他们到了凯撒利亚。哥尼流请了亲属和密友，正在等他们。彼得一进去，他就迎接。', 'On the next day they come to Caesarea. Cornelius is waiting with his relatives and near friends. He meets Peter as he enters.'), refs: ['Acts 10:24-25'] },
      { ask: t('彼得说什么？', 'What does he say?'), mark: '8', name: t('彼得现在明白了', 'Peter understands'), text: t('彼得说：“神已经指示我，无论什么人都不可看作俗而不洁净的。”', 'Peter says, “God has shown me that I shouldn’t call any man unholy or unclean.”'), refs: ['Acts 10:28'] },
    ],
  };
}

// ==================== From the first scrolls to a book in the hand ====================
/** The words of the strip, together in one place so that they are easy to change with the lesson. */
const JOURNEY: Record<'title' | 'lead' | 'note', Text> & { steps: { name: Text; text: Text; refs: string[] }[] } = {
  title: t('从书卷到手里的书', 'From a scroll to your book'),
  lead: t('虚线：失传的、不知道的，或不一样的。', 'Dashed lines: lost, not known, or not the same.'),
  note: t('这些是示意图，不是真书卷或真书的样子。第 4 幅的书架上正好有 27 本。红线把六步连起来，长短和年数没有关系。第 4 幅的两处经文是新约头一卷和末一卷的开头。第 5 幅的经文讲到有人念律法书，又讲明意思，让百姓明白。', 'These are sketches. The real scrolls and books looked different. The shelf in picture 4 holds exactly 27 books. The red line joins the six steps, and its length does not stand for years. The two passages with picture 4 are the openings of the first and the last New Testament book. The passage with picture 5 tells how the law was read and explained so that people understood.'),
  steps: [
    { name: t('写在书卷上', 'Written on a scroll'), refs: ['Jeremiah 36:4'],
      text: t('知道的：巴录替先知耶利米写过一卷。旧约大多用希伯来文写，新约用希腊文写。不知道的：有些书没有写明作者，例如《希伯来书》。', 'Known: Baruch wrote a scroll for Jeremiah. Most of the Old Testament is in Hebrew, and the New is in Greek. Not known: some books, such as Hebrews, do not name their writer.') },
    { name: t('一份一份地抄', 'Copied one by one'), refs: ['Proverbs 25:1'],
      text: t('知道的：许多古抄本还在，可以互相比较。圣经里也写到抄书的人。失传的：新约各书的原稿。', 'Known: many old copies are still here to compare. The Bible itself speaks of people who copied. Lost: the originals of the New Testament books.') },
    { name: t('山洞里的一卷', 'A scroll in a cave'), refs: ['Isaiah 1:1'],
      text: t('知道的：1947 年，在死海边的山洞里发现了一卷《以赛亚书》，文字和后来的抄本很接近。不知道的：抄写的年份，大约在两千一百年前。', 'Known: a scroll of Isaiah was found in a cave by the Dead Sea in 1947. Its wording is close to that of later copies. Not known: the exact year it was copied, about 2,100 years ago.') },
    { name: t('27 卷的名单', 'A list of 27 books'), refs: ['Matthew 1:1', 'Revelation 1:1'],
      text: t('知道的：367 年，主教亚他那修在信里列出新约 27 卷。今天几乎所有的教会都用这 27 卷。不一样的：各教会旧约的卷数。', 'Known: in 367 Athanasius, a bishop, listed the 27 New Testament books in a letter. Nearly all churches use them today. Not the same: the number of Old Testament books.') },
    { name: t('印成书', 'In print'), refs: ['Nehemiah 8:8'],
      text: t('知道的：谷登堡在德国用活字印出圣经。中文的和合本在 1919 年出版。不知道的：谷登堡印完的日子，大约在 1455 年。', 'Known: Gutenberg printed the Bible in Germany with movable type. The Chinese Union Version came out in 1919. Not known: the exact day Gutenberg finished, in about 1455.') },
    { name: t('在你手里', 'In your hand'), refs: ['John 7:53', 'John 8:1-11'],
      text: t('知道的：早期的希腊文抄本没有约翰福音 7:53–8:11，有的圣经在这里加一个注。不一样的：有几处经文，古抄本并不一致。', 'Known: the early Greek copies do not have John 7:53–8:11, and some Bibles put a note there. Not the same: in some places the old copies do not agree.') },
  ],
};

function journey(): Scroll {
  const Y = 92;
  /** Rows of writing: short strokes, uneven like words. */
  const rows = (x: number, X: number, ys: number[], w = 1) => ys.map((y, k) => {
    const out: string[] = [];
    for (let a = x, i = 0; a < X - 3; i++) { const b = Math.min(X, a + 7 + ((i * 5 + k * 3) % 9)); out.push(ink([[a, y], [b, y + 0.3]], w)); a = b + 3; }
    return out.join('');
  }).join('');
  const leafOf = (x: number, y: number, s = 1) => at(x, y, wash('paper', [[-17, 0], [-16, -46], [16, -47], [17, -1]], false, [0, 0]) + ink([[-17, 0], [-16.4, -23], [-16, -46]], 1.4) + ink([[17, -1], [16.4, -24], [16, -47]], 1.4) + ink([[-16, -46], [0, -47], [16, -47]], 1.4) + ink([[-17, 0], [0, -0.4], [17, -1]], 1.4) + rows(-11, 11, [-39, -32, -25, -18, -11]), s);
  const roll = (x: number, y: number, X: number, Yb: number) => ink([[x, y], [x + 1, (y + Yb) / 2], [x, Yb]], 1.5) + ink([[X, y], [X + 1, (y + Yb) / 2], [X, Yb]], 1.5) + ink([[x, y], [(x + X) / 2, y - 3], [X, y], [(x + X) / 2, y + 2.6], [x, y]], 1.3) + ink([[x, Yb], [(x + X) / 2, Yb + 3], [X, Yb]], 1.5);
  /** A tag with nothing on it: a name or a date that nobody can fill in. */
  const tag = (x: number, y: number) => missing([[x, y], [x + 32, y - 2], [x + 33, y + 20], [x + 1, y + 22]]);
  const run = (from: P[], to: P[]) => thread([[-6, Y + 6], ...from], { w: 3 }) + thread([...to, [326, Y + 6]], { w: 3 });
  const spine = (x: number, y: number, tall: number, tone: string) => wash('ochre', [[x, y], [x, y - tall], [x + 6, y - tall], [x + 6, y]], false, [0, 0]).replace('wash ochre', tone) + ink([[x, y], [x, y - tall], [x + 6, y - tall], [x + 6, y]], 1.1);
  const scenes = [
    // The writer's place: a scroll open in the middle, a reed pen and ink, and a tag with no name on it.
    wash('paper', [[82, 24], [222, 22], [222, 78], [82, 80]], false, [0, 0]) + ink([[82, 24], [150, 22], [222, 22]], 1.5) + ink([[82, 80], [150, 78], [222, 78]], 1.5) + rows(98, 146, [36, 44, 52, 60, 68], 1.1) + rows(160, 206, [36, 44, 52], 1.1)
      + wash('ochre', [[70, 20], [84, 20], [84, 84], [70, 84]], false) + roll(70, 20, 84, 84) + wash('ochre', [[220, 18], [234, 18], [234, 82], [220, 82]], false) + roll(220, 18, 234, 82)
      + ink([[206, 62], [218, 44], [240, 12]], { w: 2.4, taper: 0.7 }) + at(268, 84, jar(), 1.1) + tag(24, 34) + ink([[56, 40], [64, 36], [71, 40]], 1) + thread([[-6, Y + 6], [60, 98], [130, 96], [200, 98], [326, Y + 6]], { w: 3 }),
    // The first page is gone; the copies of it are here.
    missing([[24, 78], [25, 30], [58, 29], [59, 77]]) + leafOf(112, 82) + leafOf(182, 80, 1.04) + leafOf(254, 82, 0.98) + [[64, 90], [132, 160], [204, 232]].map(([a, b]) => inInk(arrow([[a, 54], [(a + b) / 2, 52], [b, 54]], 0.92, 6)) + ink([[a + 2, 54], [(a + b) / 2, 52], [b - 1, 54]], 1.4)).join('') + run([[80, 98], [160, 95]], [[160, 95], [240, 98]]),
    // Cliffs by the sea, a cave, and the scroll in it.
    wash('shade', [[18, 84], [30, 44], [66, 18], [120, 12], [160, 26], [186, 58], [204, 84]], false) + ink([[14, 85], [30, 45], [48, 32], [66, 18], [94, 16], [120, 11], [160, 26], [174, 44], [186, 58], [208, 85]], 1.8) + ink([[66, 20], [60, 40], [66, 54]], 1) + ink([[150, 24], [156, 44], [150, 60]], 1)
      + '<path class="door" d="M80 84C76 50 94 38 112 40C132 42 140 58 136 84Z"/>' + at(108, 74, wash('ochre', [[-20, -7], [20, -8], [20, 6], [-20, 7]], false, [0, 0]) + ink([[-20, -7], [0, -8.4], [20, -8], [22, -1], [20, 6], [0, 7.4], [-20, 7], [-22, 0]], { w: 1.4, closed: true }) + wash('paper', disc(20, -1, 5)) + ink([...disc(20, -1, 6, 8), [22, -1]], 1.1) + ink([[-20, 2], [14, 1.4]], 0.9))
      + wash('water', [[214, 78], [319, 71], [319, 96], [206, 92]], false, [0, 0]) + [76, 82, 88].map((y, i) => ink([[224 + i * 12, y + 2], [248 + i * 12, y], [270 + i * 9, y + 2], [300, y]], 1.1)).join('') + tag(222, 34) + ink([[222, 46], [180, 56], [134, 72]], 0.9) + run([[60, 97], [140, 92]], [[140, 92], [206, 99]]),
    // A letter, and a shelf with 27 books. Beside them, places for books that some churches have and others do not.
    at(40, 76, wash('paper', [[-28, 0], [-27, -36], [27, -37], [28, 0]], false, [0, 0]) + ink([[-28, 0], [-27.6, -18], [-27, -36], [0, -37], [27, -37], [28, -18], [28, 0], [0, 1], [-28, 0]], 1.5) + rows(-20, 20, [-29, -22, -15, -8]))
      + Array.from({ length: 27 }, (_, i) => spine(82 + i * 7.1, 76, 34 + ((i * 7) % 5) * 2.4, [0, 1, 2, 3].includes(i) || i === 26 ? 'wash ochre' : i % 2 ? 'wash paper' : 'wash shade')).join('') + ink([[76, 77], [180, 78], [316, 77]], 2.2)
      + [0, 1, 2].map((i) => missing([[280 + i * 11, 76], [280 + i * 11, 38 + i * 3], [288 + i * 11, 38 + i * 3], [288 + i * 11, 76]])).join('') + run([[70, 99], [160, 95]], [[160, 95], [250, 98]]),
    // A press with a screw, printed sheets on a line, and a book.
    [[34, 0], [124, 0]].map(([x]) => ink([[x, 86], [x + 0.6, 46], [x, 8]], 3)).join('') + ink([[26, 9], [80, 7.6], [132, 9]], 3.4) + ink([[34, 30], [80, 29], [124, 30]], 2.6) + ink([[79, 8], [80, 34], [79, 52]], 4) + [14, 19, 24, 36, 42].map((y) => ink([[75, y + 2], [84, y - 1]], 1)).join('') + ink([[60, 40], [80, 38], [112, 34]], 2.2)
      + wash('ochre', [[48, 52], [110, 52], [110, 60], [48, 60]], false) + ink([[48, 52], [110, 52], [110, 60], [48, 60]], { w: 1.5, closed: true }) + wash('paper', [[42, 66], [118, 65], [118, 70], [42, 71]], false, [0, 0]) + ink([[42, 66], [80, 65], [118, 65]], 1.3) + ink([[36, 73], [80, 72], [122, 73]], 2.6)
      + ink([[142, 20], [186, 26], [228, 19]], 1) + [[160, 24], [204, 24]].map(([x, y]) => at(x, y, wash('paper', [[-15, 0], [15, 0], [15, 36], [-15, 36]], false, [0, 0]) + ink([[-15, 0], [-15, 36], [15, 36], [15, 0], [-15, 0]], { w: 1.2 }) + rows(-10, 10, [7, 14, 21, 28]))).join('')
      + at(272, 84, wash('ochre', [[-24, 0], [-24, -58], [22, -58], [22, 0]], false) + ink([[-24, 0], [-24, -58], [22, -58], [22, 0], [-24, 0]], 1.8) + ink([[-18, 0], [-18, -58]], 1) + wash('paper', [[4, -50], [14, -50], [14, -18], [4, -18]], false, [0, 0]) + ink([[4, -50], [14, -50], [14, -18], [4, -18]], { w: 1.1, closed: true }) + [-44, -36, -28].map((y) => ink([[7, y], [11, y]], 1.4) + ink([[9, y - 2], [9, y + 3]], 1.2)).join('')) + tag(2, 24) + ink([[33, 32], [44, 40], [52, 52]], 0.9) + run([[80, 98], [170, 95]], [[170, 95], [250, 98]]),
    // An open book. One passage stands between dashes, and a small note at the foot belongs to it.
    wash('paper', [[74, 24], [116, 16], [160, 24], [204, 16], [246, 24], [246, 82], [204, 75], [160, 83], [116, 75], [74, 82]], false, [0, 0]) + ink([[74, 24], [96, 17], [130, 17], [160, 25]], 1.7) + ink([[160, 25], [190, 17], [224, 17], [246, 24]], 1.7) + ink([[74, 82], [96, 75], [130, 75], [160, 84]], 1.7) + ink([[160, 84], [190, 75], [224, 75], [246, 82]], 1.7) + ink([[74, 24], [73.4, 54], [74, 82]], 1.6) + ink([[246, 24], [246.6, 54], [246, 82]], 1.6) + ink([[160, 25], [159.4, 54], [160, 84]], 1.4)
      + ink([[70, 28], [69.6, 56], [70, 86], [116, 80], [160, 88], [204, 80], [250, 86], [250.4, 56], [250, 28]], 1.3) + rows(84, 150, [29, 36, 43, 50, 57, 64], 1.1) + missing([[170, 34], [238, 34], [238, 54], [170, 54]]) + rows(174, 234, [40, 47], 1.1) + rows(172, 236, [27, 60], 1.1) + ink([[170, 66], [196, 66]], 0.8) + ink([[171, 71], [176, 71]], 1.3) + rows(180, 226, [71], 0.8)
      + thread([[-6, Y + 6], [60, 99], [120, 95], [158, 92], [164, 70], [160, 40], [156, 12]], { w: 3 }),
  ];
  return { id: 'text-journey', kind: 'scroll', layout: 'under', w: 320, h: 108, title: JOURNEY.title, lead: JOURNEY.lead, note: JOURNEY.note, scenes: scenes.map((art, i) => ({ ...JOURNEY.steps[i], art })) };
}

// ==================== Look it up ====================
function lookUp(): SheetFigure {
  const [w, h] = [320, 562];
  const [A, B, C] = [4, 190, 376];
  const H = 178;
  /** An open book: two pages, and the edges of the pages under them. */
  const book = (y: number) => wash('paper', [[8, y + 8], [84, y + 2], [160, y + 8], [236, y + 2], [312, y + 8], [312, y + H - 4], [236, y + H - 9], [160, y + H - 3], [84, y + H - 9], [8, y + H - 4]], false, [0, 0])
    + [[8, 160], [160, 312]].map(([a, b]) => ink([[a, y + 8], [a + 40, y + 2.6], [b - 40, y + 2.6], [b, y + 8]], 1.6) + ink([[a, y + H - 4], [a + 40, y + H - 9], [b - 40, y + H - 9], [b, y + H - 4]], 1.6)).join('')
    + [8, 160, 312].map((x) => ink([[x, y + 8], [x + 0.6, y + H / 2], [x, y + H - 4]], x === 160 ? 1.2 : 1.6)).join('') + ink([[4, y + 12], [4, y + H], [82, y + H - 5], [160, y + H + 1], [238, y + H - 5], [316, y + H], [316, y + 12]], 1.2);
  /** Lines of print, with room left for the numbers in them. */
  const print = (x: number, X: number, y: number, gaps: [number, number][] = []) => {
    const out: string[] = [];
    for (let a = x, i = 0; a < X - 4; i++) {
      let b = Math.min(X, a + 9 + ((i * 7 + Math.round(y)) % 11));
      const gap = gaps.find(([from, to]) => a < to && b > from);
      if (gap) { b = gap[0]; if (b - a > 3) out.push(ink([[a, y], [b, y]], 1.5)); a = gap[1]; continue; }
      out.push(ink([[a, y], [b, y + 0.3]], 1.5)); a = b + 4;
    }
    return `<g opacity="0.5">${out.join('')}</g>`;
  };
  const row = (i: number) => A + 62 + i * 44;
  const [col1, col2] = [16, 170];
  const list: [P, string, string, boolean?][] = [
    [[col1, row(0)], '马可福音', 'Mark'], [[col1, row(1)], '路加福音', 'Luke'], [[col1, row(2)], '约翰福音', 'John', true],
    [[col2, row(0)], '使徒行传', 'Acts'], [[col2, row(1)], '约翰一书', '1 John'], [[col2, row(2)], '启示录', 'Revelation'],
  ];
  const leaders = list.map(([[x, y]]) => Array.from({ length: 6 }, (_, i) => dot(x + 88 + i * 6, y + 3, 0.8)).join('') + ink([[x + 125, y + 2], [x + 134, y + 2.4]], 1.5)).join('');
  // Numbers on the pages: where each stands, in the book and in the chapter.
  const chapters: [P, string][] = [[[32, B + 48], '2'], [[184, B + 58], '3'], [[184, B + 134], '4']];
  const small: P = [100, B + 112];
  const verses: [P, string][] = [[[86, C + 62], '14'], [[218, C + 62], '15'], [[118, C + 98], '16'], [[246, C + 116], '17'], [[70, C + 146], '18']];
  const lines = (from: number, to: number) => Array.from({ length: Math.floor((to - from) / 12) + 1 }, (_, i) => from + i * 12);
  const holes = (y: number, all: [P, number][]) => all.filter(([[, ny]]) => Math.abs(ny - y) < 9).map(([[nx], r]): [number, number] => [nx - r, nx + r]);
  const pageB = lines(B + 34, B + 162).map((y) => {
    const big = chapters.map(([[x, cy]]): [P, number] => [[x, cy], 20]);
    return print(18, 148, y, holes(y, [...big, [small, 10]]).concat(Math.abs(y - B - 58) < 9 ? [[12, 52]] : [])) + print(170, 302, y, holes(y, big).filter(([a]) => a > 158));
  }).join('');
  const pageC = [...lines(C + 26, C + 158)].map((y) => print(y < C + 48 ? 62 : 22, 298, y + 0.4, holes(y, verses.map(([p]): [P, number] => [p, 12])))).join('');
  const [x16, y16] = verses[2][0];
  const [x3, y3] = chapters[1][0];
  const [bx, by] = [col1 + 40, row(2)];
  const art = `<clipPath id="look-up"><rect x="0" y="0" width="${w}" height="${h}"/></clipPath><g clip-path="url(#look-up)">` + [
    book(A), leaders, [[col1, row(0) - 23], [col2, row(0) + 22], [col2, row(1) + 22]].map(([x, y]) => [0, 1, 2].map((i) => dot(x + i * 7, y, 1.1)).join('')).join(''),
    book(B), pageB,
    // One page of chapter 3, near.
    wash('paper', [[8, C + 6], [160, C + 3], [312, C + 6], [312, C + H - 6], [160, C + H - 3], [8, C + H - 6]], false, [0, 0]), ink([[8, C + 6], [160, C + 3], [312, C + 6]], 1.6), ink([[8, C + 6], [7.4, C + 90], [8, C + H - 6]], 1.6), ink([[312, C + 6], [312.6, C + 90], [312, C + H - 6]], 1.6), ink([[8, C + H - 6], [160, C + H - 3], [312, C + H - 6]], 1.6), pageC,
    `<g class="trail">${step(2, thread([[bx, by + 14], [70, B - 6], [150, B + 16], [x3 - 20, y3 - 8]], { w: 3 }) + arrow([[bx, by + 14], [70, B - 6], [150, B + 16], [x3 - 20, y3 - 8]], 0.95, 7))}${step(3, thread([[x3, y3 + 20], [158, B + 140], [136, C + 30], [x16 + 2, y16 - 15]], { w: 3 }) + arrow([[x3, y3 + 20], [158, B + 140], [136, C + 30], [x16 + 2, y16 - 15]], 0.95, 7))}</g>`,
  ].join('') + '</g>';
  const number = ([x, y]: P, n: string, kind: 'chapter' | 'verse', stop: number, zh: string, en: string, right: boolean): Label => ({ x, y, text: t(zh, en), kind, side: 'c', knot: n, bare: true, facts: [stop], also: right ? undefined : true });
  return {
    id: 'find-a-verse', kind: 'sheet', w, h, art, walk: t('自己动手找', 'Try it yourself'),
    title: t('找到“约 3:16”', 'Find John 3:16'),
    lead: t('先找书，再找章，最后找节。来试一次。', 'First the book, then the chapter, last the verse. Try it once.'),
    note: t('这是示意图。目录里只写了新约 27 卷中的 6 卷，也没有写页码，因为各种圣经的页码不同。你的圣经里，数字的大小和位置会有些不一样。第三页没有画出第 1 至 13 节。', 'This is a sketch. The table of contents shows only 6 of the 27 books of the New Testament. It has no page numbers, because they differ from Bible to Bible. In your Bible the numbers may look a little different. The third page leaves out verses 1 to 13.'),
    tasks: [
      { ask: t('先找书：“约 3:16”的“约”是哪一卷？点一点。', 'First, the book: tap the “John” of John 3:16.'), tap: 'John', refs: ['John 1:1'], view: [A - 4, A + H + 4], go: t('翻开这一卷', 'Open the book'),
        yes: t('对，“约”就是约翰福音。在你的圣经里，书名后面的数字是页码，翻到那一页。', 'Yes, that is the Gospel of John. In your Bible, the number after the name is the page to turn to.'),
        no: t('不对。“约”是约翰福音，约翰一书写作“约壹”。', 'is another book. Look for “John” with no number.') },
      { ask: t('再找章：冒号前面的 3。点一点。', 'Next, the chapter: the 3 before the colon.'), tap: 'Chapter 3', refs: ['John 3:1'], view: [B - 4, B + H + 4], go: t('看这一章', 'Look closer'),
        yes: t('对。大的数字是章。', 'Yes. The big numbers are chapters.'),
        no: t('不对。找大的 3。', 'is not it. Look for the big 3.') },
      { ask: t('最后找节：16。点一点。', 'Last, the verse: 16. Tap it.'), tap: 'Verse 16', refs: ['John 3:16'], view: [C - 2, C + H + 4],
        yes: t('找到了：“神爱世人，甚至将他的独生子赐给他们，叫一切信他的，不致灭亡，反得永生。”', 'You found it: “For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.”'),
        no: t('不对。找小的 16。', 'is not it. Look for the small 16.') },
    ],
    labels: [
      word([84, A + 18], '新约', 'New Testament'), word([236, A + 18], '目录', 'Contents'),
      ...list.map(([[x, y], zh, en, right]): Label => ({ x: x - 10, y, text: t(zh, en), kind: 'person', side: 'r', facts: [1], also: right ? undefined : true })),
      word([84, B + 18], '约翰福音', 'John'),
      ...chapters.map(([p, n]) => number(p, n, 'chapter', 2, `第 ${n} 章`, `Chapter ${n}`, n === '3')), number(small, '3', 'verse', 2, '第 2 章第 3 节', 'Verse 3 of chapter 2', false),
      number([36, C + 34], '3', 'chapter', 3, '章的数字 3', 'The chapter number', false),
      ...verses.map(([p, n]) => number(p, n, 'verse', 3, `第 ${n} 节`, `Verse ${n}`, n === '16')),
    ],
    facts: [
      { name: t('书', 'The book'), text: t('“约”是《约翰福音》的缩写。在目录里找到书名，再翻到那一卷。《约翰一书》是另一卷，是一封信。', 'Find “John” in the table of contents, and turn to that book. “1 John” is another book. It is a letter.'), refs: ['John 1:1'] },
      { name: t('章', 'The chapter'), text: t('冒号前面的 3 是章。章是大的数字。', 'The 3 before the colon is the chapter. Chapters have big numbers.'), refs: ['John 3:1'] },
      { name: t('节', 'The verse'), text: t('冒号后面的 16 是节。节是小的数字，夹在字里行间。', 'The 16 after the colon is the verse. Verses have small numbers, set in among the words.'), refs: ['John 3:16'] },
    ],
  };
}

export const bookSheets = (): Figure[] => [peoples(), dreams(), journey(), lookUp()];

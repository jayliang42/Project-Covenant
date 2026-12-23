// The opening pictures of the path for new believers (new), unit "living-suffering". The rules are at the top of openings.ts.
// Many readers of these lessons mourn, are ill or are in danger. No picture shows a dead body, a wound or a threat, and none
// answers a question of its lesson. God and Jesus are not drawn.
import { type P } from './pen.ts';
import { blot, box, corner, ink, line, moon, move, ring, slab, shape, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { far, folds, on, reach, rock, soft, stands, strides, type At } from './openings19.ts';
import { TALL_X, WIDE_X, house, lamp, rests, sits, sky, veil, wound } from './openings22.ts';
import { chest, jar, rest } from './openings24.ts';

type Pair = [number, number];
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);

// ---------- Psalm 13: at night somebody sits awake on the ground beside the open door of a house, a lamp at the feet; the thread is the hem of the blanket round the shoulders ----------
const howLong = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], ground: number, bottom: number, home: [number, number, number, number], door: [number, number, number], win: [number, number, number], a: At, light0: [number, number, number], mond: [number, number, number], grass: [number, number][], k: number, w: number) => { const put = on(a);
    return [flat('night', ...X, -140, hills[0][1] + 30), sky(X[0], X[1], hills[0][1] - 20, 60, k, (x, y) => Math.hypot(x - mond[0], y - mond[1]) < mond[2] * 2), moon(...mond), far('deeper', hills, ground + 6), ...homes.map((o) => house(...o)), level('deep', X, ground, bottom), house(...home, 'shade'), slab(box(...door, door[2] * 1.9), 'ochre', 2), slab(box(...win, win[2]), 'ochre', 1.9), tufts(grass, k),
      rests(a, 1, 'water'), wound(a, 'paper', 0.6, 5),
      soft(put([[-4.2, -12.2], [-1, -13.4], [2.4, -12], [3.6, -8.6], [1.6, -5.4], [-0.6, -1.4], [-6, -0.2], [-6, -6]]), 'ochre', 1.9, 6), thread(put([[2.4, -12], [3.6, -8.6], [1.6, -5.4], [-0.6, -1.4], [-6, -0.2]]), { w, taper: 0.1 }),
      lamp(...light0, 'glow')].join(''); };
  return {
    ref: 'Psalm 13:1-2',
    wide: draw(WIDE_X, [[-130, 156], [0, 138], [110, 150], [230, 130], [360, 146], [520, 132]], [[-60, 200, 70, 46, 'deep'], [306, 200, 60, 58, 'deeper'], [364, 200, 70, 40, 'deep']], 200, 289, [40, 204, 176, 124], [66, 204, 44], [158, 150, 28], [226, 264, 160], [300, 264, 0.86], [334, 58, 19], [[30, 262], [350, 236], [130, 276]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 380], [0, 350], [120, 372], [250, 340], [400, 364], [600, 344]], [[-80, 470, 110, 90, 'deep'], [350, 470, 90, 112, 'deeper'], [434, 470, 110, 80, 'deep']], 470, 689, [40, 478, 270, 226], [76, 478, 72], [218, 380, 46], [236, 636, 240], [346, 636, 1.3], [354, 130, 30], [[40, 600], [400, 540], [140, 670]], 1.6, 5.6),
  };
};

// ---------- Isaiah 38: on a table by the window stand a dish of figs, a jug of water and a roll of clean cloth with a loose end; the thread ties the roll ----------
const cakeOfFigs = (): Opening => {
  const fig = (x: number, y: number, s: number, cls: string) => soft(move([[0, -30], [4, -22], [13, -12], [14, -2], [6, 4], [-6, 4], [-14, -2], [-13, -12], [-4, -22]], x, y, s), cls, 1.8, 5) + folds([move([[-5, -14], [-7, -3]], x, y, s), move([[3, -16], [5, -4]], x, y, s)], 1.3);
  const draw = (X: Pair, table: number, bottom: number, win: [number, number, number, number], jug: [number, number, number], [dx, dy, s]: [number, number, number], [rx, ry, rs]: [number, number, number], k: number, w: number) => { const put = (o: P[]) => move(o, dx, dy, s); const r = (o: P[]) => move(turn(o, -5), rx, ry, rs); const [x, y, a, b] = win;
    return [flat('glow', ...X, -140, table + 4), shape('wash day', box(x, y, a, b), false), sun(x + a * 0.7, y - b * 0.66, 11 * k), shape('wash water', [[x, y - b * 0.3], [x + a * 0.4, y - b * 0.46], [x + a, y - b * 0.28], [x + a, y], [x, y]], false), folds([[[x, y - b * 0.3], [x + a * 0.4, y - b * 0.46], [x + a, y - b * 0.28]]], 1.4), line([...box(x, y, a, b), [x, y]], 2.4 * k), slab(box(x - 7 * k, y + 8 * k, a + 14 * k, 8 * k), 'paper', 1.8), level('ochre', X, table, bottom),
      jar(...jug, 'water'),
      soft(put(ring(0, -10, 74, 17, 18)), 'paper', 2, 6), fig(...put([[-34, -14]])[0], s, 'deeper'), fig(...put([[32, -15]])[0], s, 'deeper'), fig(...put([[-1, -20]])[0], s * 1.05, 'deep'), fig(...put([[-17, -6]])[0], s, 'deep'), fig(...put([[17, -5]])[0], s, 'deeper'), soft(put([[-76, -9], [-54, 3], [0, 8], [54, 3], [76, -9], [56, 16], [26, 24], [-26, 24], [-56, 16]]), 'shade', 2, 6),
      soft(r([[40, 12], [58, 16], [76, 12], [98, 18], [100, 25], [78, 21], [58, 25], [38, 18]]), 'paper', 1.8, 5), soft(r([...corner(-44, -17), ...corner(40, -17), ...corner(40, 17), ...corner(-44, 17)]), 'paper', 2, 6), soft(r(ring(42, 0, 9, 17, 14)), 'paper', 1.9, 5), ink(r([[42, 4], [38, 0], [42, -7], [47, 0], [43, 11], [36, 2], [41, -12]]), 1.4 * k), folds([r([[-36, -8], [-14, -9]]), r([[10, 8], [30, 7]])], 1.3), thread(r([[-6, -18], [-2, 0], [-6, 18]]), { w, taper: 0 }), thread(r([[-4, -1], [-14, -9], [-17, -2], [-4, 1], [8, -9], [12, -2], [-3, 1]]), { w: w * 0.7, taper: 0.1 })].join(''); };
  return {
    ref: 'Isaiah 38:21',
    wide: draw(WIDE_X, 158, 289, [238, 112, 104, 84], [70, 196, 2.1], [186, 226, 1], [306, 250, 0.95], 1, 4),
    tall: draw(TALL_X, 392, 689, [236, 296, 150, 156], [96, 474, 3.3], [220, 540, 1.6], [306, 628, 1.45], 1.6, 6),
  };
};

// ---------- Psalm 92: an old palm full of fruit in a court, and in its shade an old woman on a seat talks with a child; the thread is the stalks of the dates ----------
const oldPalm = (): Opening => {
  const palmTree = (x: number, y: number, s: number, w: number) => { const put = (o: P[]) => move(o, x, y, s);
    const frond = (deg: number, len: number) => { const mid = turn([[0, 0], [len * 0.4, -len * 0.16], [len * 0.75, -len * 0.06], [len, len * 0.2]], deg); const wide = turn([[0, 3], [len * 0.4, -len * 0.02], [len * 0.72, len * 0.1], [len, len * 0.2], [len * 0.78, -len * 0.17], [len * 0.4, -len * 0.28], [0, -4]], deg); return soft(put(wide.map(([a, b]): P => [a - 6, b - 190])), 'deeper', 1.7, 7) + ink(put(mid.map(([a, b]): P => [a - 6, b - 190])), 1.4); };
    const mirror = (deg: number, len: number) => { const o = turn([[0, 3], [len * 0.4, -len * 0.02], [len * 0.72, len * 0.1], [len, len * 0.2], [len * 0.78, -len * 0.17], [len * 0.4, -len * 0.28], [0, -4]], deg).map(([a, b]): P => [-a - 6, b - 190]); return soft(put(o), 'deeper', 1.7, 7); };
    const bunch = (u: number, v: number) => thread(put([[-6, -188], [u * 0.6 - 6, -186], [u - 6, v]]), { w, taper: 0 }) + [[-5, 2], [4, 3], [-1, 9], [-7, 11], [6, 12], [0, 18]].map(([a, b]) => soft(put(ring(u - 6 + a, v + b, 4.6, 6, 8)), 'ochre', 1.3, 3)).join('');
    return soft(put([[-13, 3], [-9, -40], [-12, -100], [-13, -150], [-11, -192], [0, -192], [1, -150], [3, -100], [8, -40], [14, 3]]), 'shade', 2, 6) + folds(Array.from({ length: 11 }, (_, i): P[] => put([[-9 - i * 0.2, -14 - i * 16], [-1, -9 - i * 16], [6 - i * 0.6, -15 - i * 16]])), 1.3) + frond(-62, 74) + mirror(-62, 74) + frond(-28, 92) + mirror(-28, 92) + bunch(20, -158) + bunch(-20, -160) + frond(8, 88) + mirror(8, 88) + frond(38, 66) + mirror(38, 66); };
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, wall: [number, number, number, number], stem: [number, number, number], old: At, child: At, seat: [number, number, number, number], grass: [number, number][], k: number, w: number) => [flat('day', ...X, -140, ground), sun(X[1] * 0.62, ground * 0.34, 20 * k), far('water', hills, ground + 4), house(...wall, 'paper'), level('glow', X, ground, bottom), tufts(grass, k), palmTree(...stem, w),
    slab(box(...seat), 'ochre', 1.9), sits(old, 1, 'water'), veil(old, 'paper', -1, 0.6), reach(old, 1, [[2.4, -14], [5.6, -11.4], [8.8, -13]], 2.1), stands(child, 'ochre', -0.4), rest(child, 1)].join('');
  return {
    ref: 'Psalm 92:12-14',
    wide: draw(WIDE_X, [[-130, 176], [0, 158], [140, 172], [280, 150], [520, 168]], 206, 289, [-60, 208, 120, 74], [118, 256, 0.98], [216, 268, 120], [288, 270, 84], [188, 268, 38, 30], [[40, 270], [340, 236], [166, 282]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 452], [0, 420], [160, 446], [320, 408], [600, 436]], 494, 689, [-90, 498, 170, 130], [140, 612, 1.95], [248, 648, 186], [366, 654, 128], [204, 648, 60, 47], [[36, 640], [400, 540], [170, 674]], 1.6, 5.4),
  };
};

// ---------- Galatians 6: two people carry a large bundle on a pole between them along a road; the thread is the rope round the bundle ----------
const oneAnothersBurdens = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, road: [P[], P[]], rear: string, [one, two]: [At, At], [bx, by, s]: [number, number, number], grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, bx, by, s); const p = on(one)([[-9, -15.4]])[0]; const q = on(two)([[9, -15.4]])[0];
    return [flat('day', ...X, -140, ground[0][1] + 8), far('water', hills, bottom), rear, far('ochre', ground, bottom), path('paper', ...road), tufts(grass, k), strides(two, 1, 'glow', 0.8), wound(two, 'water', 0.8), strides(one, 1, 'deeper', 0.8), veil(one, 'paper', -1, 0.8),
      slab([[p[0], p[1] - 2.6 * k], [q[0], q[1] - 2.6 * k], [q[0], q[1] + 2.6 * k], [p[0], p[1] + 2.6 * k]], 'shade', 1.8),
      soft(put([[-36, 8], [-40, 36], [-30, 58], [0, 64], [30, 58], [40, 36], [36, 8], [18, -2], [-18, -2]]), 'glow', 2.1, 6), folds([put([[-28, 22], [-31, 42]]), put([[26, 40], [22, 54]]), put([[4, 14], [6, 28]])], 1.5), thread(put([[-16, -30], [-19, 0], [-20, 30], [-15, 62]]), { w, taper: 0 }), thread(put([[16, -30], [19, 0], [20, 30], [15, 62]]), { w, taper: 0 }), thread(put([[-39, 32], [0, 38], [39, 32]]), { w, taper: 0 }),
      reach(one, 1, [[2.2, -13.4], [5.2, -11.2], [6.6, -14.8]], 2.1), reach(two, 1, [[2.2, -13.4], [5.2, -11.2], [6.6, -14.8]], 2.1)].join(''); };
  return {
    ref: 'Galatians 6:2',
    wide: draw(WIDE_X, [[-130, 134], [0, 112], [120, 130], [260, 102], [400, 122], [520, 106]], [[-130, 184], [100, 178], [300, 184], [520, 176]], 289, [[[-130, 230], [160, 226], [520, 214]], [[-130, 286], [160, 284], [520, 276]]], tree(338, 184, 0.72, 4) + house(30, 184, 50, 34, 'paper'), [[96, 262, 134], [272, 258, 134]], [184, 198, 0.9], [[30, 214], [350, 208], [226, 212]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 352], [0, 316], [140, 344], [300, 300], [460, 330], [600, 306]], [[-150, 462], [120, 452], [340, 462], [600, 448]], 689, [[[-150, 566], [200, 560], [600, 540]], [[-150, 676], [200, 672], [600, 658]]], tree(372, 462, 1.25, 4) + house(26, 462, 90, 64, 'paper'), [[90, 632, 206], [342, 626, 206]], [216, 530, 1.3], [[40, 520], [400, 526], [250, 536]], 1.6, 5.8),
  };
};

// ---------- Hebrews 6: a boat rides on high waves, and it holds; the thread is the rope that runs from the bow down to the anchor in the dark water ----------
/** An anchor that hangs from its ring at (x, y), about 46 units high. */
const anchor = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, s); return ink(put(ring(0, 4, 4, 4, 9)), { w: 2.2 * s, closed: true }) + line(put([[0, 8], [0, 44]]), 3.6 * s) + line(put([[-10, 14], [10, 14]]), 3.2 * s) + ink(put([[-19, 28], [-14, 39], [0, 45], [14, 39], [19, 28]]), { w: 3.6 * s, taper: 0.1 }) + blot(put([[-24, 33], [-20, 22], [-13, 31]]), false) + blot(put([[24, 33], [20, 22], [13, 31]]), false); };
const ropeOfTheAnchor = (): Opening => {
  const wave = (L: number, R: number, y: number, by: number, len: number, off: number): P[] => Array.from({ length: Math.ceil((R - L) / len) + 1 }, (_, i): P => [L + i * len, y + (i % 2 ? -by : by) + Math.sin(i * 1.7 + off) * by * 0.4]);
  const draw = ([L, R]: Pair, sea: number, bottom: number, [x, y, s]: [number, number, number], clouds: [number, number, number][], rope: P[], by: number, len: number, k: number, w: number) => { const put = (o: P[]) => move(turn(o, -7), x, y, s);
    return [flat('shade', L, R, -140, sea + 20), ...clouds.map(([a, b, c]) => soft(move([[-60, 8], [-44, -8], [-18, -10], [4, -22], [30, -14], [54, -4], [62, 8], [0, 13]], a, b, c), 'paper', 1.6, 7)), far('water', wave(L, R, sea, by * 0.7, len, 1), bottom),
      line(put([[4, -6], [4, -150]]), 4.4 * s), soft(put([[-52, -142], [0, -147], [62, -142], [56, -133], [0, -136], [-48, -133]]), 'paper', 1.9, 6), folds([-34, -14, 24, 44].map((u) => put([[u, -145], [u + 2, -133]])), 1.6), line(put([[4, -150], [84, -36]]), 1.5 * k), line(put([[4, -150], [-80, -32]]), 1.5 * k),
      soft(put([[-94, -40], [-60, -28], [0, -24], [60, -28], [98, -46], [88, -10], [62, 16], [-58, 16], [-82, -8]]), 'ochre', 2.2, 6), folds([put([[-84, -20], [0, -8], [88, -24]]), put([[-72, -4], [0, 5], [76, -6]])], 1.6),
      far('deep', wave(L, R, sea + 26 * k, by, len * 1.16, 2), bottom), far('deeper', wave(L, R, sea + 62 * k, by * 0.8, len * 1.3, 4), bottom), thread(rope, { w, taper: 0 }), anchor(...rope[rope.length - 1], k)].join(''); };
  return {
    ref: 'Hebrews 6:19',
    wide: draw(WIDE_X, 178, 289, [178, 190, 0.98], [[70, 50, 0.9], [330, 40, 1.1], [-80, 66, 1]], [[268, 136], [300, 156], [318, 188], [324, 226]], 9, 46, 1, 4),
    tall: draw(TALL_X, 436, 689, [196, 458, 1.5], [[110, 120, 1.5], [360, 190, 1.4], [-90, 220, 1.4]], [[334, 372], [370, 414], [388, 480], [392, 566]], 15, 72, 1.6, 6),
  };
};

// ---------- Psalm 126: early in the day a sower walks over a bare field with a bag of seed; the thread is the strap of the bag ----------
const sowInTears = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, furrows: P[][], a: At, seeds: [number, number][], disc: [number, number, number], bare: string, k: number, w: number) => { const put = on(a);
    return [flat('glow', ...X, -140, ground[0][1] + 8), sun(...disc), far('water', hills, bottom), bare, far('ochre', ground, bottom), folds(furrows, 2 * k), strides(a, 1, 'deeper', 0.8), wound(a, 'paper', 0.8), thread(put([[2.8, -16.4], [0.6, -12.4], [-3.4, -8.6]]), { w, taper: 0 }), soft(put([[-7.4, -9.4], [-3, -10.2], [0.4, -8.8], [0.6, -4.4], [-3, -2.8], [-7, -4.4]]), 'paper', 1.9, 6), reach(a, 1, [[2.8, -14.4], [6.6, -12], [10.4, -13.6]], 2.2), ...seeds.map(([x, y]) => blot(ring(x, y, 1.7 * k, 1.3 * k, 6)))].join(''); };
  const rows = (L: number, R: number, y0: number, y1: number, n: number, k: number): P[][] => Array.from({ length: n }, (_, i): P[] => { const y = y0 + (y1 - y0) * ((i + 1) / (n + 1)) ** 1.3; return [[L, y + 4 * k], [(L + R) / 2 - 60, y - 2 * k], [(L + R) / 2 + 90, y + 1.5 * k], [R, y - 3 * k]]; });
  return {
    ref: 'Psalm 126:5',
    wide: draw(WIDE_X, [[-130, 146], [0, 126], [130, 142], [270, 118], [520, 138]], [[-130, 180], [100, 174], [300, 180], [520, 172]], 289, rows(-130, 520, 180, 284, 6, 1), [158, 264, 160], [[246, 178], [256, 190], [268, 184], [262, 206], [278, 202], [272, 224], [288, 222], [282, 242]], [318, 82, 22], '', 1, 3.8),
    tall: draw(TALL_X, [[-150, 380], [0, 346], [150, 372], [310, 330], [600, 362]], [[-150, 454], [120, 444], [340, 454], [600, 440]], 689, rows(-150, 600, 454, 680, 7, 1.6), [176, 636, 252], [[312, 500], [326, 520], [344, 508], [336, 546], [360, 540], [350, 576], [376, 572], [364, 606]], [340, 210, 36], '', 1.6, 5.8),
  };
};

// ---------- Psalm 130: before dawn a watchman stands on the wall of a sleeping town and looks out; the thread is the first line of light over the hills ----------
const untilMorning = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], bottom: number, [wy, wx]: Pair, tooth: number, a: At, k: number, w: number) => { const teeth: P[] = [[X[0], bottom]]; for (let x = X[0]; x < wx; x += tooth * 2) teeth.push([x, wy], [x, wy - tooth * 0.8], [Math.min(x + tooth, wx), wy - tooth * 0.8], [Math.min(x + tooth, wx), wy]); teeth.push([wx, wy], [wx, bottom]);
    return [flat('night', ...X, -140, hills[0][1] + 40), sky(X[0], X[1], hills[0][1] - 90 * k, 60, k, () => false), thread(hills.map(([x, y]): P => [x, y - 1.4 * k]), { w: w * 1.5, taper: 0 }), far('deeper', hills, bottom), ...homes.map((o) => house(...o)),
      stands(a, 'water', 0.4), wound(a, 'ochre', 0.7), line(on(a)([[8, 0], [8, -27]]), 2.6 * k), reach(a, 1, [[2.8, -14.4], [5.4, -12], [8, -13.6]], 2.1), rest(a, -1),
      slab(teeth, 'shade', 2.1), folds([0.18, 0.34, 0.5, 0.66, 0.8, 0.94].map((u, i): P[] => { const x = X[0] + (wx - X[0]) * u; const y = wy + (24 + ((i * 37) % 60)) * k; return [[x, y], [x + 18 * k, y]]; }), 1.5)].join(''); };
  return {
    ref: 'Psalm 130:6',
    wide: draw(WIDE_X, [[-130, 158], [0, 146], [130, 156], [250, 136], [380, 150], [520, 138]], [[262, 289, 60, 58, 'deep'], [318, 289, 50, 84, 'deeper'], [366, 289, 80, 62, 'deep']], 289, [212, 232], 20, [144, 214, 150], 1, 3.8),
    tall: draw(TALL_X, [[-150, 392], [0, 372], [140, 388], [290, 356], [430, 378], [600, 358]], [[300, 689, 90, 116, 'deep'], [376, 689, 70, 170, 'deeper'], [440, 689, 110, 130, 'deep']], 689, [500, 274], 30, [168, 503, 236], 1.6, 5.8),
  };
};

// ---------- John 11: after the burial somebody sits on a bench in the house, and a friend sits beside her and lays a hand on her arm; outside it is evening; the thread is the hem of her shawl ----------
const satInTheHouse = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, [x, y, a, b]: [number, number, number, number], [one, two]: [At, At], bench: [number, number, number, number], pot0: [number, number, number], lampAt: [number, number, number], shelf: [number, number, number], k: number, w: number) => { const p = on(one);
    return [flat('glow', ...X, -140, floor + 4), shape('wash deep', box(x, y, a, b), false), shape('wash deeper', [[x, y - b * 0.24], [x + a * 0.5, y - b * 0.36], [x + a, y - b * 0.22], [x + a, y], [x, y]], false), line([...box(x, y, a, b), [x, y]], 2.4 * k), slab(box(x - 7 * k, y + 8 * k, a + 14 * k, 8 * k), 'paper', 1.8), level('ochre', X, floor, bottom),
      slab(box(...shelf, 9 * k), 'shade', 1.8), lamp(...lampAt, 'water'), jar(...pot0, 'water'),
      slab(box(...bench), 'shade', 2), sits(two, -1, 'deep'), sits(one, 1, 'water'), veil(one, 'paper', -1, 0.7),
      soft(p([[-5.4, -8.6], [-4.9, -13.4], [-2.6, -17], [0.4, -17.8], [3.2, -16], [4, -12], [2.2, -8.8], [-1.6, -7.6]]), 'ochre', 2, 6), thread(p([[4, -12], [2.2, -8.8], [-1.6, -7.6], [-5.4, -8.6]]), { w, taper: 0.05 }), reach(two, -1, [[2.6, -14], [6.4, -11.6], [11.4, -12.4]], 2.1)].join(''); };
  return {
    ref: 'John 11:19-20',
    wide: draw(WIDE_X, 206, 289, [250, 128, 84, 84], [[128, 266, 136], [230, 266, 140]], [92, 266, 176, 40], [334, 252, 1.5], [70, 104, 1], [40, 114, 66], 1, 4),
    tall: draw(TALL_X, 490, 689, [240, 300, 134, 158], [[122, 640, 206], [276, 640, 212]], [66, 640, 268, 60], [388, 604, 2.3], [94, 256, 1.5], [44, 272, 110], 1.6, 5.8),
  };
};

// ---------- Ecclesiastes 7: in the evening three neighbours come along the road to a house where somebody waits in the lit door, and one brings a covered basket; the thread is the hem of its cloth ----------
const toTheHouseOfMourning = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, road: [P[], P[]], home: [number, number, number, number], door: [number, number, number], win: [number, number, number], [a, b, c]: [At, At, At], grass: [number, number][], k: number, w: number) => { const [bx, by] = on(a)([[6.6, -9.8]])[0]; const s = a[2] / 150; const put = (o: P[]) => move(o, bx, by, s);
    return [flat('deep', ...X, -140, ground + 4), sky(X[0], X[1], hills[0][1] - 50 * k, 26, k, () => false), far('deeper', hills, ground + 6), tree(home[0] - 40 * k, ground + 2, 0.7 * k, 3), level('ochre', X, ground, bottom), path('paper', ...road), house(...home, 'shade'), slab(box(...door, door[2] * 1.9), 'ochre', 2), slab(box(...win, win[2]), 'ochre', 1.9), stands([door[0] + door[2] * 0.5, door[1], door[2] * 1.62], 'water'), veil([door[0] + door[2] * 0.5, door[1], door[2] * 1.62], 'paper', 1, 0.2), tufts(grass, k),
      strides(c, 1, 'water', 0.6), wound(c, 'paper', 0.6), chest(c, 1), strides(b, 1, 'glow', 0.6), veil(b, 'water', -1, 0.6), rest(b, 1), strides(a, 1, 'deeper', 0.7), veil(a, 'paper', -1, 0.7), reach(a, 1, [[2.8, -14.4], [4.4, -11.2], [6.4, -10.8]], 2.1),
      soft(put([...corner(-22, 0), ...corner(24, 0), [19, 19], [0, 22], [-17, 19]]), 'ochre', 1.9, 6), folds([put([[-14, 9], [16, 9]]), put([[-12, 15], [14, 15]])], 1.3), soft(put([[-25, 1], [-14, -9], [2, -12], [18, -8], [27, 1], [20, 6], [8, 3], [-4, 7], [-14, 3]]), 'paper', 1.8, 5), thread(put([[-25, 1], [-14, 4], [-4, 7.6], [8, 3.6], [20, 6.6], [27, 1]]), { w: w * 0.9, taper: 0 })].join(''); };
  return {
    ref: 'Ecclesiastes 7:2',
    wide: draw(WIDE_X, [[-130, 140], [0, 120], [130, 136], [260, 112], [520, 128]], 196, 289, [[[-130, 236], [120, 232], [250, 216], [300, 200]], [[-130, 284], [160, 282], [310, 250], [334, 200]]], [260, 200, 170, 112], [300, 200, 34], [366, 160, 24], [[190, 266, 124], [120, 270, 120], [54, 272, 126]], [[20, 222], [360, 240], [240, 280]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 350], [0, 316], [150, 342], [310, 304], [600, 330]], 460, 689, [[[-150, 570], [120, 556], [250, 510], [292, 466]], [[-150, 680], [180, 672], [340, 590], [346, 466]]], [226, 466, 300, 206], [290, 466, 58], [388, 390, 40], [[278, 638, 188], [170, 650, 184], [66, 656, 194]], [[30, 510], [404, 560], [360, 676]], 1.6, 5.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/20-when-suffering-comes': howLong,
  'new/72-when-you-are-ill': cakeOfFigs,
  'new/89-growing-old': oldPalm,
  'new/91-caregiving': oneAnothersBurdens,
  'new/47-hope': ropeOfTheAnchor,
  'new/83-joy': sowInTears,
  'new/65-waiting-on-god': untilMorning,
  'new/50-grief': satInTheHouse,
  'new/82-funerals': toTheHouseOfMourning,
};
/** The pictures of the unit "living-suffering" for new believers, by lesson id. */
export const NEW_SUFFERING = slimmed(DRAWN);

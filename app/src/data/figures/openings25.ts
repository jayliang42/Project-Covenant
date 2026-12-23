// The opening pictures of the path for new believers (new), unit "church". The rules are at the top of openings.ts.
// Jesus is not drawn. No picture says that the custom of one church is right, and none answers a question of its lesson.
import { type P } from './pen.ts';
import { blot, box, corner, ink, line, move, ring, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path } from './openings13.ts';
import { face, far, folds, on, reach, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, house, lamp, sky, veil, wound } from './openings22.ts';
import { chest, gives, jar, rest } from './openings24.ts';

type Pair = [number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** A window with a view of hills under the sky. */
const view = (x: number, y: number, a: number, b: number, k: number) => shape('wash day', box(x, y, a, b), false) + shape('wash ochre', [[x, y - b * 0.34], [x + a * 0.3, y - b * 0.46], [x + a * 0.66, y - b * 0.3], [x + a, y - b * 0.4], [x + a, y], [x, y]], false) + folds([[[x, y - b * 0.34], [x + a * 0.3, y - b * 0.46], [x + a * 0.66, y - b * 0.3], [x + a, y - b * 0.4]]], 1.4) + line([...box(x, y, a, b), [x, y]], 2.2 * k) + slab(box(x - 6 * k, y + 7 * k, a + 12 * k, 7 * k), 'paper', 1.7);

// ---------- Acts 2: on a table in a house lies one flat round loaf that has been torn in two, with crumbs between the halves; the thread is woven into the cloth on the table ----------
const theBrokenLoaf = (): Opening => {
  /** Half of a flat round loaf, about 90 wide, seen a little from above: the scored crust, its rim, and the light side where it was torn. */
  const half = (x: number, y: number, s: number, dir: Side) => { const put = (o: P[]) => move(turn(o, 7), x, y, dir * s, s); const crust: P[] = [[-2, -41], [-26, -42], [-54, -36], [-76, -24], [-87, -6], [-84, 11], [-68, 24], [-42, 32], [-6, 35]]; const tear: P[] = [[3, 40], [3, 25], [15, 18], [9, 9], [19, 3], [12, -6], [20, -14], [11, -21], [15, -30], [5, -35]]; const inner: P[] = [[-14, 24], [-9, 10], [-13, -4], [-7, -18], [-11, -31]];
    return soft(put([...crust.map(([a, b]): P => [a, b + 11]), ...corner(-1, 45), [0, 20], [0, -20]]), 'glow', 2, 5) + soft(put([...crust, [4, 20], [4, -26]]), 'ochre', 2.1, 5) + folds([[[-24, -28], [-46, -31]], [[-30, -14], [-68, -20]], [[-30, 2], [-78, 4]], [[-26, 15], [-58, 22]]].map((o) => put(o as P[])), 2.2) + lit(slab(put([[-10, 34], [-3, 45], [9, 40], ...tear.slice(1), [-2, -41], ...[...inner].reverse()]), 'paper', 1.9) + folds([[[-4, 18], [0, 19]], [[2, 6], [7, 5]], [[-3, -8], [1, -7]], [[3, -20], [7, -21]], [[3, 30], [6, 31]]].map((o) => put(o as P[])), 1.6)); };
  const draw = (X: Pair, table: number, bottom: number, win: [number, number, number, number], cloth: P[], band: P[], [x, y, s, gap]: [number, number, number, number], jug: [number, number, number], bowl: [number, number, number], crumbs: [number, number, number][], k: number, w: number) => [flat('water', ...X, -140, table + 4), view(...win, k), level('ochre', X, table, bottom), slab(cloth, 'glow', 1.9), thread(band, { w, taper: 0 }),
    jar(...jug, 'deeper'), soft(move([[-24, -17], [24, -17], [16, -2], [8, 1], [-8, 1], [-16, -2]], ...bowl), 'shade', 1.9, 6), soft(ring(bowl[0], bowl[1] - 17 * bowl[2], 24 * bowl[2], 6 * bowl[2], 12), 'deeper', 1.7, 6),
    half(x - gap, y, s, 1), half(x + gap, y + 2 * k, s, -1), lit(crumbs.map(([a, b, r]) => slab(move([[-4, 1], [-3, -3], [1, -4], [4, -1], [2, 2]], a, b, r), 'paper', 1.2)).join(''))].join('');
  return {
    ref: 'Acts 2:42',
    wide: draw(WIDE_X, 152, 289, [250, 104, 92, 70], [[34, 172], [356, 172], [404, 282], [-14, 282]], [[-4, 262], [120, 263.4], [270, 261.6], [394, 262]], [196, 210, 0.95, 25], [66, 182, 1.6], [350, 190, 0.8], [[194, 236, 1.2], [205, 246, 1], [186, 249, 0.8], [198, 220, 0.8]], 1, 4.4),
    tall: draw(TALL_X, 392, 689, [262, 268, 132, 124], [[28, 428], [422, 428], [474, 664], [-24, 664]], [[-15, 624], [140, 626], [310, 623.6], [466, 624]], [224, 536, 1.52, 40], [96, 452, 2.5], [372, 462, 1.4], [[220, 574, 1.8], [240, 590, 1.5], [206, 594, 1.2], [226, 548, 1.2]], 1.6, 6.4),
  };
};

// ---------- Acts 8: beside the desert road lies water; the official of the queen of Ethiopia has got down, holds out his hand to it and asks, and Philip looks with him; the thread is the border of the sunshade on the chariot, which waits empty on the road ----------
const hereIsWater = (): Opening => {
  const chariot = (x: number, y: number, s: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); const q = Math.sqrt(s);
    const leg = (a: number, b: number) => slab(put([[a - 7, -66], [a + 7, -66], [a + 4, -34], [b + 5, -4], [b + 6, 0], [b - 5, 0], [b - 3, -6], [a - 4, -34]]), 'shade', 1.5);
    const spokes = [0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 4 + 0.2; return put([[Math.cos(a) * 32, -32 + Math.sin(a) * 32], [-Math.cos(a) * 32, -32 - Math.sin(a) * 32]]); });
    return leg(120, 117) + leg(196, 198) + soft(put([[104, -82], [112, -92], [140, -92], [168, -95], [186, -106], [198, -128], [206, -142], [210, -152], [216, -143], [228, -134], [244, -118], [240, -111], [228, -113], [217, -115], [212, -98], [206, -76], [194, -60], [162, -54], [122, -56], [108, -62]]), 'shade', 1.8, 5) + leg(132, 133) + leg(184, 184) + blot(put([[106, -88], [98, -70], [100, -40], [106, -36], [110, -60], [112, -80]])) + blot(put([[206, -142], [196, -128], [184, -106], [178, -96], [184, -94], [194, -106], [204, -124], [210, -138]]))
      + line(put([[60, -44], [120, -64], [190, -72]]), 4 * q) + line(put([[-70, -50], [-68, -190]]), 4 * q) + line(put([[72, -50], [70, -190]]), 4 * q)
      + slab(put([[-78, -30], [-86, -84], [-74, -84], [-66, -58], [66, -58], [74, -78], [86, -78], [78, -30]]), 'deeper', 1.9) + soft(put(ring(0, -32, 32, 32, 16)), 'glow', 2, 5) + strokes(spokes, 2.6 * q) + blot(put(ring(0, -32, 5, 5, 8)))
      + soft(put([...corner(-92, -180), [-60, -202], [0, -210], [60, -202], ...corner(92, -180), [0, -184]]), 'glow', 1.9, 5) + thread(put([[-92, -178], [0, -182], [92, -178]]), { w, taper: 0 }); };
  const reeds = (x: number, y: number, s: number) => strokes([[[-8, 0], [-10, -26], [-15, -44]], [[0, 0], [1, -30], [0, -56]], [[7, 0], [10, -24], [16, -40]]].map((o) => move(o as P[], x, y, s)), 2.2 * Math.sqrt(s)) + [[-15.4, -46], [0, -58], [16.6, -42]].map(([a, b]) => soft(move([[-3, 4], [-3, -9], [0, -13], [3, -9], [3, 4]], x + a * s, y + b * s, s), 'ochre', 1.4, 5)).join('');
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, road: [P[], P[]], cart: [number, number, number], pool: P[], waves: P[][], [him, philip]: [At, At], plants: [number, number, number][], grass: [number, number][], k: number, w: number) => [flat('day', ...X, -140, ground[0][1] + 6), far('glow', hills, bottom), far('ochre', ground, bottom), path('paper', ...road), chariot(...cart, w), soft(pool, 'deeper', 2), folds(waves, 1.7 * k), ...plants.map((o) => reeds(...o)), tufts(grass, k),
    stands(philip, 'glow', 0.3), wound(philip, 'water', 0.5), rest(philip, -1), chest(philip, 1),
    stands(him, 'water', 0.4), soft(on(him)([[-3.6, -15], [-1.4, -17.8], [2.2, -17.8], [4.2, -15], [2.8, -12.8], [0.4, -12], [-2.2, -12.8]]), 'shade', 1.7, 5), soft(on(him)([[-2.6, -20.8], [-2.6, -25], [0.7, -25.8], [4, -25], [4, -20.8], [0.7, -21.8]]), 'paper', 1.7, 5), rest(him, -1), gives(him, 1, 0.4)].join('');
  return {
    ref: 'Acts 8:36',
    wide: draw(WIDE_X, [[-130, 112], [-20, 92], [90, 108], [220, 80], [350, 98], [520, 78]], [[-130, 150], [60, 144], [240, 148], [520, 140]], 289, [[[-130, 168], [120, 162], [520, 158]], [[-130, 200], [120, 194], [520, 188]]], [236, 186, 0.6], [[196, 254], [226, 228], [290, 214], [380, 212], [520, 206], [520, 276], [390, 276], [270, 274]], [[[254, 246], [282, 247]], [[318, 234], [352, 235]], [[296, 260], [330, 261]], [[362, 254], [384, 255]]], [[150, 274, 140], [84, 270, 138]], [[366, 220, 0.8]], [[24, 226], [30, 280], [202, 282]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 300], [-20, 260], [100, 286], [240, 238], [380, 270], [600, 232]], [[-150, 386], [60, 374], [240, 382], [600, 368]], 689, [[[-150, 414], [120, 402], [600, 394]], [[-150, 468], [120, 458], [600, 446]]], [236, 446, 0.8], [[222, 624], [250, 562], [330, 530], [440, 524], [600, 514], [600, 660], [440, 662], [290, 656]], [[[290, 598], [330, 600]], [[372, 572], [420, 574]], [[330, 632], [380, 634]], [[408, 612], [440, 613]]], [[158, 658, 192], [66, 650, 188]], [[414, 542, 1.3]], [[30, 510], [200, 676], [240, 500]], 1.6, 5.6),
  };
};

// ---------- 1 Corinthians 11: the table is laid with one loaf and one cup, the lamp burns and the door is open, but the stools are still empty; the thread is the cord on which the lamp hangs over the table ----------
const waitForOneAnother = (): Opening => {
  const stool = (x: number, y: number, s: number) => strokes([[[-15, -26], [-19, 0]], [[15, -26], [19, 0]], [[-17, -10], [17, -10]]].map((o) => move(o as P[], x, y, s)), 4.4 * s) + soft(move(ring(0, -29, 25, 7, 12), x, y, s), 'glow', 1.9, 6);
  const draw = (X: Pair, floor: number, bottom: number, [dx, dy, da, db]: [number, number, number, number], [tx, ty, ts]: [number, number, number], hang: [number, number, number], back: [number, number, number][], front: [number, number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, ts); const [hx, hy, hs] = hang;
    return [flat('deep', ...X, -140, floor + 4), level('shade', X, floor, bottom),
      // The open door, with the evening outside.
      shape('wash glow', box(dx, dy, da, db), false), shape('wash ochre', [[dx, dy - db * 0.44], [dx + da * 0.5, dy - db * 0.47], [dx + da, dy - db * 0.43], [dx + da, dy], [dx, dy]], false), path('paper', [[dx + 1, dy], [dx + da * 0.3, dy - db * 0.13], [dx + da * 0.34, dy - db * 0.24], [dx + da * 0.2, dy - db * 0.32], [dx + da * 0.36, dy - db * 0.44]], [[dx + da - 1, dy], [dx + da * 0.86, dy - db * 0.13], [dx + da * 0.7, dy - db * 0.24], [dx + da * 0.4, dy - db * 0.33], [dx + da * 0.46, dy - db * 0.44]]), folds([[[dx, dy - db * 0.44], [dx + da * 0.5, dy - db * 0.47], [dx + da, dy - db * 0.43]]], 1.4),
      slab([[dx - 8 * k, dy + 2], [dx - 8 * k, dy - db - 8 * k], [dx + da + 8 * k, dy - db - 8 * k], [dx + da + 8 * k, dy + 2], [dx + da, dy + 2], [dx + da, dy - db], [dx, dy - db], [dx, dy + 2]], 'ochre', 1.8), slab([[dx + da + 6 * k, dy], [dx + da + 6 * k, dy - db], [dx + da + 32 * k, dy - db + 9 * k], [dx + da + 32 * k, dy + 13 * k]], 'ochre', 1.9),
      ...back.map((o) => stool(...o)), strokes([put([[-92, -56], [-96, 0]]), put([[92, -56], [96, 0]])], 7 * ts), slab(put([[-94, -76], [94, -76], [112, -54], [-112, -54]]), 'paper', 2), slab(put([[-112, -54], [112, -54], [112, -30], [-112, -30]]), 'water', 1.9),
      soft(put([[-72, -67], [-68, -76], [-50, -81], [-24, -81], [-6, -76], [-2, -67], [-18, -61], [-56, -61]]), 'ochre', 2, 5), folds([[[-52, -77], [-46, -72]], [[-37, -78], [-37, -72]], [[-22, -77], [-28, -72]], [[-69, -68], [-37, -65], [-5, -68]]].map((o) => put(o as P[])), 1.7),
      soft(put([[20, -98], [58, -98], [54, -82], [45, -75], [45, -71], [53, -65], [25, -65], [33, -71], [33, -75], [24, -82]]), 'deeper', 1.9, 5), ...front.map((o) => stool(...o)),
      folds([-15, 2, 18].map((u): P[] => [[hx + u * hs, hy - 10 * hs], [hx + 2 * hs, hy - 32 * hs]]), 1.5), thread([[hx + 2 * hs, -140], [hx + 2.6 * hs, hy / 2 - 90], [hx + 2 * hs, hy - 31 * hs]], { w: w * 0.5, taper: 0 }), lamp(hx, hy, hs, 'ochre')].join(''); };
  return {
    ref: '1 Corinthians 11:28, 33',
    wide: draw(WIDE_X, 206, 289, [314, 208, 42, 122], [146, 252, 1], [146, 118, 1.05], [[25, 228, 0.88], [268, 230, 0.88]], [[90, 279, 1], [202, 280, 1]], 1, 3.8),
    tall: draw(TALL_X, 478, 689, [338, 480, 74, 210], [206, 590, 1.6], [200, 320, 1.7], [[58, 512, 1.3], [150, 504, 1.3], [246, 504, 1.3]], [[118, 666, 1.6], [290, 668, 1.6]], 1.6, 5.6),
  };
};

// ---------- Colossians 4: the assembly meets in a house, its door stands open, and somebody from the house holds out a hand to an old man, a mother and her child who arrive; the thread is the hem of the cloth over the basket that she brings ----------
const theHouseIsOpen = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], ground: number, bottom: number, trail: [P[], P[]], [hx, hy, ha, hb]: [number, number, number, number], [dx, da, db]: [number, number, number], win: [number, number, number][], [host, old, mother, child]: [At, At, At, At], grass: [number, number][], k: number, w: number) => { const y = hy - db; const basket = (a: At) => { const [bx, by] = on(a, -1)([[5, -7.6]])[0]; const put = (o: P[]) => move(o, bx, by, a[2] / 150); return ink(put([[-17, 18], [-13, 5], [0, -1], [13, 5], [17, 18]]), 3 * k) + soft(put([...corner(-20, 17), ...corner(20, 17), [16, 35], [0, 37], [-16, 35]]), 'ochre', 1.8, 6) + soft(put([[-22, 18], [-12, 11], [2, 9], [14, 12], [22, 18], [20, 25], [8, 23], [-4, 27], [-14, 23], [-21, 25]]), 'paper', 1.7, 5) + thread(put([[-21, 24], [-14, 22], [-4, 26], [8, 22], [20, 24]]), { w: w * 0.8, taper: 0 }); };
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), ...homes.map((o) => house(...o)), level('ochre', X, ground, bottom), path('paper', ...trail), house(hx, hy, ha, hb, 'shade'),
      ...win.map(([a, b, c]) => slab(box(a, b, c, c * 1.15), 'deeper', 1.8)),
      // Inside: a lit room with a lamp.
      lit(shape('wash paper', box(dx, hy, da, db), false)), folds([-14, 16].map((u): P[] => [[dx + da * 0.46 + u * k, y + 27 * k], [dx + da * 0.5, y + 2]]), 1.4), lamp(dx + da * 0.46, y + 34 * k, 0.7 * k, 'ochre'), line([[dx, hy], [dx, y], [dx + da, y], [dx + da, hy]], 2.4 * k), slab([[dx, hy], [dx, y], [dx - 20 * k, y + 8 * k], [dx - 20 * k, hy + 11 * k]], 'ochre', 1.9),
      slab(box(dx - 8 * k, y, da + 16 * k, 10 * k), 'paper', 1.9), tufts(grass, k),
      stands(host, 'deeper', -0.4), wound(host, 'ochre', -0.3), rest(host, 1), gives(host, -1, 0.6),
      line(on(old)([[7.6, -10.4], [8.2, 0]]), 2.6 * k), strides(old, 1, 'glow', 1), wound(old, 'paper', 1), rest(old, 1), reach(old, 1, [[2.8, -14.2], [5, -10.8], [7.6, -10.6]], 2.1),
      strides(child, 1, 'ochre', 0.6), strides(mother, 1, 'water', 0.7), veil(mother, 'glow', -1, 0.7), basket(mother), reach(mother, -1, [[2.8, -14.2], [4.6, -10.8], [5, -7.6]], 2.1), reach(child, -1, [[2.6, -14.2], [4.4, -15], [6, -17.4]], 2.4), ink([on(mother)([[2.6, -14.4]])[0], on(mother)([[4.6, -11.4]])[0], on(child, -1)([[6, -17.4]])[0]], { w: (2.1 * mother[2]) / 24, taper: 0.05 })].join(''); };
  return {
    ref: 'Colossians 4:15',
    wide: draw(WIDE_X, [[-130, 124], [-10, 100], [90, 118], [220, 92], [340, 106], [520, 90]], [[-40, 192, 62, 48, 'paper'], [34, 192, 44, 62, 'glow']], 192, 289, [[[-130, 250], [40, 244], [160, 226], [234, 206]], [[-130, 300], [120, 298], [262, 270], [286, 206]]], [186, 206, 250, 148], [234, 52, 100], [[328, 112, 22], [362, 112, 22]], [[352, 264, 126], [168, 262, 126], [62, 272, 132], [112, 276, 88]], [[20, 214], [312, 282]], 1, 4),
    tall: draw(TALL_X, [[-150, 306], [-10, 262], [90, 290], [220, 250], [340, 274], [600, 244]], [[-60, 430, 90, 76, 'paper'], [44, 430, 72, 104, 'glow']], 430, 689, [[[-150, 590], [40, 574], [170, 530], [238, 458]], [[-150, 720], [180, 700], [330, 610], [328, 458]]], [170, 458, 420, 258], [238, 90, 166], [[376, 288, 34], [424, 288, 34]], [[392, 616, 192], [214, 596, 178], [84, 652, 196], [156, 658, 130]], [[24, 500], [404, 662], [290, 676]], 1.6, 5.8),
  };
};

// ---------- Acts 9: Saul has come to Jerusalem and stands at the shut door of the disciples, and two inside are afraid and do not open: one hides behind the shutter, the other draws back with a hand at the mouth; the thread is the strap of the roll that he has put down ----------
const doorStillShut = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], ground: number, bottom: number, wall: Pair, [dx, da, db]: [number, number, number], [wx, wy, wa, wb]: [number, number, number, number], shutters: [number, number, number, number][], [saul, one, two]: [At, At, At], [bx, by, bs]: [number, number, number], marks: P[], k: number, w: number) => { const [hx, ht] = wall; const y = ground + 2 * k; const put = (o: P[]) => move(o, bx, by, bs);
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), ...homes.map((o) => house(...o)), level('ochre', X, ground, bottom), slab([[hx, y], [hx, ht], [X[1], ht], [X[1], y]], 'shade', 2.2), slab([[hx - 6 * k, ht + 1], [hx - 6 * k, ht - 10 * k], [X[1], ht - 10 * k], [X[1], ht + 1]], 'paper', 1.9), folds(marks.map(([a, b]): P[] => [[a, b], [a + 14 * k, b]]), 1.4),
      // The door is shut; the window above it is lit, and one of the two hides behind the shutter.
      slab([[dx - 10 * k, y], [dx - 10 * k, y - db - 10 * k], [dx + da + 10 * k, y - db - 10 * k], [dx + da + 10 * k, y], [dx + da, y], [dx + da, y - db], [dx, y - db], [dx, y]], 'paper', 1.9), slab(box(dx, y, da, db), 'ochre', 2), folds([0.25, 0.5, 0.75].map((u): P[] => [[dx + da * u, y - db + 3], [dx + da * u, y - 3]]), 1.6), ...[0.2, 0.74].map((u) => slab(box(dx + 2, y - db * u, da - 4, 8 * k), 'shade', 1.6)), slab(box(dx - 16 * k, y + 8 * k, da + 32 * k, 9 * k), 'paper', 1.8),
      slab(box(wx, wy, wa, wb), 'glow', 1.9), ...[one, two].map((a, i) => { const u = i ? 1.4 : -0.4; return soft(on(a)([[-5, -10.2], [-4.4, -13], [-3.2 + u * 0.5, -15.8], [-1.2 + u, -17.6], [1.4 + u, -17.6], [3.4 + u * 0.5, -15.8], [4.4, -13], [5, -10.2]]), i ? 'water' : 'deeper', 1.7, 5) + face(a, 0.2 + u * 1.2, -20.6) + (i ? veil(a, 'paper', 1, 1.8) + reach(a, -1, [[2, -13.6], [2.4, -11], [-1, -17.2]], 1.7) : wound(a, 'ochre', -0.2)); }), slab(box(wx, wy, wa * 0.42, wb), 'ochre', 1.9), folds([0.25, 0.5, 0.75].map((u): P[] => [[wx + 3 * k, wy - wb * u], [wx + wa * 0.42 - 3 * k, wy - wb * u]]), 1.4), slab(box(wx - 6 * k, wy + 8 * k, wa + 12 * k, 9 * k), 'paper', 1.8), line([[wx, wy], [wx, wy - wb], [wx + wa, wy - wb], [wx + wa, wy]], 2.4 * k),
      ...shutters.map(([a, b, c, d]) => slab(box(a, b, c, d), 'ochre', 1.8) + folds([[[a + c / 2, b], [a + c / 2, b - d]], ...[0.25, 0.5, 0.75].map((u): P[] => [[a + 3 * k, b - d * u], [a + c - 3 * k, b - d * u]])], 1.4)),
      // His travelling roll, with the strap to carry it.
      thread(put([[-20, -24], [-17, -38], [0, -45], [17, -38], [20, -24]]), { w, taper: 0 }), soft(put([...corner(-36, -25), ...corner(36, -25), ...corner(36, 0), ...corner(-36, 0)]), 'glow', 2, 6), soft(put(ring(36, -12.5, 7, 12.5, 12)), 'paper', 1.8, 5), folds([put(ring(36, -12.5, 3, 6, 8)), put([[-30, -8], [-6, -7]]), put([[2, -16], [14, -16]])], 1.3), ...[-20, 20].map((u) => thread(put([[u, -25.6], [u + 2.4, -12], [u, 0.6]]), { w, taper: 0 })),
      stands(saul, 'deeper', 0.5), rest(saul, -1), reach(saul, 1, [[2.8, -14.4], [6.2, -11.8], [8.6, -16.4]], 2.1)].join(''); };
  return {
    ref: 'Acts 9:26',
    wide: draw(WIDE_X, [[-130, 110], [-20, 92], [80, 106], [170, 88], [520, 96]], [[-30, 222, 58, 66, 'glow'], [40, 222, 70, 92, 'paper']], 222, 289, [144, 26], [214, 62, 116], [208, 74, 74, 42], [[318, 76, 36, 44], [162, 76, 26, 44]], [[160, 274, 150], [239, 100, 60], [267, 101, 60]], [64, 270, 1], [[164, 116], [308, 118], [340, 176], [296, 140], [360, 98]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 330], [-10, 300], [80, 322], [180, 296], [600, 310]], [[-70, 520, 94, 104, 'glow'], [36, 520, 98, 160, 'paper']], 520, 689, [156, 130], [262, 100, 210], [250, 236, 126, 76], [[398, 238, 48, 80], [180, 238, 44, 80]], [[180, 646, 232], [303, 280, 104], [350, 282, 104]], [62, 650, 1.15], [[176, 300], [390, 330], [400, 440], [180, 400], [406, 170]], 1.6, 5.6),
  };
};

// ---------- Acts 20: at night a town is dark, but large lamps burn in the upper room on the third floor, and two more people climb the outside stairs to it, one with a lamp in the hand; the thread is the cord on which each lamp hangs ----------
const manyLamps = (): Opening => {
  const draw = (X: Pair, stars: number, dark: [number, number, number, number, string][], ground: number, bottom: number, [hx, ha, fl]: [number, number, number], foot: number, land: number, wins: number[], [ww, wh]: Pair, climbers: [number, number][], h: number, k: number, w: number) => { const top = ground - fl * 3; const up = ground - fl * 2; const n = 10; const run = (land - foot) / n; const rise = (ground - up) / n;
    const step = (i: number): P => [foot + run * (i + 0.5), ground - rise * (i + 1)];
    const stairs: P[] = [[foot, ground], ...Array.from({ length: n }, (_, i): P[] => [[foot + run * i, ground - rise * (i + 1)], [foot + run * (i + 1), ground - rise * (i + 1)]]).flat(), [land + 46 * k, up], [land + 46 * k, ground]];
    const small = (x: number, y: number, s: number) => slab(move([[-13, -8], [15, -10], [9, 0], [-7, 0]], x, y, s), 'ochre', 1.3) + soft(move([[13, -10], [9.6, -17], [13, -27], [16.6, -17]], x, y, s), 'ochre', 1.3, 4);
    return [flat('night', ...X, -140, ground), sky(X[0], X[1], ground - fl * 2.2, stars, k, (x, y) => x > hx - 14 && x < hx + ha + 14 && y > top - 30 * k), ...dark.map(([a, b, c, d, cls]) => slab(box(a, b, c, d), cls, 1.7)), level('deeper', X, ground, bottom),
      slab(box(hx, ground, ha, fl * 3), 'deep', 2.2), slab(box(hx - 7 * k, top + 1, ha + 14 * k, 10 * k), 'shade', 1.9), folds([[[hx, up], [hx + ha, up]], [[hx, ground - fl], [hx + ha, ground - fl]]], 1.8),
      ...wins.slice(1).map((x) => slab(box(x + ww * 0.14, ground - fl * 1.26, ww * 0.6, wh * 0.62), 'night', 1.6)), slab(box(wins[wins.length - 1] - 2 * k, ground, ww * 0.8, fl * 0.68), 'night', 1.8),
      // The upper room: an open door at the top of the stairs, and windows full of light.
      lit(slab(box(land + 8 * k, up, 26 * k, fl * 0.76), 'paper', 2) + wins.map((x, i) => slab(box(x, up - fl * 0.2, ww, wh), 'paper', 2) + [0.44].map((u) => { const a = x + ww * u; const b = up - fl * 0.2 - wh * 0.42; const s = Math.min(ww * 0.0165, wh * 0.0185); return thread([[a, b - 8 * s], [a + 0.4, up - fl * 0.2 - wh + 1]], { w: w * 0.55, taper: 0 }) + small(a, b, s); }).join('') + [[0.2, 0.4], [i % 2 ? 0.5 : 0.8, 0.36]].map(([u, v]) => { const a = x + ww * u; const b = up - fl * 0.2; const r = Math.min(ww, wh) * 0.12; return blot([[a - r * 1.7, b], [a - r * 1.2, b - r * 1.2 * v * 2], [a, b - r * 1.7 * v * 2], [a + r * 1.2, b - r * 1.2 * v * 2], [a + r * 1.7, b]]) + blot(ring(a, b - r * 2.7 * v * 2, r, r, 9)); }).join('')).join('')),
      slab(stairs, 'shade', 2),
      ...climbers.map(([i, t], j) => { const [x, y] = step(i); const a: At = [x, y + 1, h - t]; return strides(a, 1, j ? 'glow' : 'ochre', 1, 1) + (j ? veil(a, 'paper', -1, 1) : wound(a, 'paper', 1)) + rest(a, -1) + (j ? chest(a, 1) : lamp(...on(a)([[8.2, -12.2]])[0], 0.4 * k, 'glow') + reach(a, 1, [[2.8, -14.4], [4.8, -11], [7.4, -11.6]], 2.2)); })].join(''); };
  return {
    ref: 'Acts 20:7-8',
    wide: draw(WIDE_X, 60, [[-60, 250, 70, 84, 'deeper'], [16, 250, 60, 60, 'deep'], [376, 250, 90, 96, 'deeper']], 250, 289, [146, 222, 66], 24, 148, [192, 250, 308], [51, 43], [[2, 0], [6, 2]], 72, 1, 3.8),
    tall: draw(TALL_X, 90, [[-90, 590, 110, 170, 'deeper'], [30, 590, 90, 120, 'deep'], [432, 590, 120, 210, 'deeper']], 590, 689, [148, 278, 122], 24, 150, [222, 289, 356], [60, 78], [[2, 0], [6, 2]], 118, 1.6, 5.6),
  };
};

// ---------- Colossians 4: Paul, who wears a chain at his wrist, writes the greeting at the end of the letter with his own hand, larger than the lines above it; the thread ties the letter that lies ready beside it ----------
const withMyOwnHand = (): Opening => {
  const draw = (X: Pair, table: number, bottom: number, win: [number, number, number, number], sheet: [number, number, number, number, number], [tx, ty, s]: [number, number, number], chain: P[], roll: [number, number, number, number], pot: [number, number, number], light: [number, number, number], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, s); const [px, py, pw, ph, deg] = sheet; const page = (o: P[]) => move(turn(o, deg), px, py); const [rx, ry, rs, rd] = roll; const r = (o: P[]) => move(turn(o, rd), rx, ry, rs); const slit = (a: P, b: P, c: P) => shape('wash paper', put([a, b, c, [b[0] + 0.8, b[1] + 2.4]]));
    const e = pw * 0.84;
    // Another hand wrote the letter in small, even lines; Paul adds the greeting in large, uneven strokes.
    const greets = (a: number, b: number, y: number): P[] => Array.from({ length: Math.round((b - a) / (pw * 0.055)) + 1 }, (_, i): P => [a + i * pw * 0.055, y + (i % 2 ? -1 : 1) * ph * (0.05 + ((i * 7) % 5) * 0.011)]);
    return [flat('water', ...X, -140, table + 4), view(...win, k), level('ochre', X, table, bottom), lamp(...light, 'shade'),
      slab(page([[-pw, -ph], [pw, -ph], [pw, ph], [-pw, ph]]), 'paper', 2), folds(Array.from({ length: 5 }, (_, i): P[][] => { const y = -ph * 0.8 + i * ph * 0.15; return [[[-e, y], [-e * (0.3 + (i % 3) * 0.12), y + 1]], [[-e * (0.14 + (i % 3) * 0.12), y], [e * (0.3 + (i % 2) * 0.2), y + 1]], [[e * (0.46 + (i % 2) * 0.2), y], [e, y + 1]]]; }).flat().map(page), 1.4 * k), strokes([greets(-e, -e * 0.5, ph * 0.12), greets(-e * 0.36, e * 0.1, ph * 0.12), greets(-e, -e * 0.42, ph * 0.4)].map(page), 2.3 * k),
      slab(r([[-46, -13], [46, -13], [46, 13], [-46, 13]]), 'paper', 1.9), soft(r(ring(46, 0, 6, 13, 12)), 'shade', 1.8, 5), thread(r([[-3, -14], [0, 0], [-3, 14]]), { w, taper: 0 }), thread(r([[-2, 13], [5, 19], [1, 25], [7, 30]]), { w: w * 0.8, taper: 0.15 }),
      soft(move([[-15, 0], [-19, -14], [-13, -26], [13, -26], [19, -14], [15, 0]], ...pot), 'deeper', 1.9, 6), blot(ring(pot[0], pot[1] - 26 * pot[2], 12 * pot[2], 4 * pot[2], 10)),
      // The reed pen, the hand that holds it, the sleeve, and the ring with its chain.
      slab(put([[0, 0], [4, -9], [112, -118], [118, -112], [9, -4]]), 'glow', 1.8), blot(put([[0, 0], [4, -9], [12, -16], [15, -11], [9, -4]]), false),
      blot(put([[13, -19], [20, -34], [38, -48], [62, -57], [90, -56], [118, -45], [150, -38], [260, -34], [260, 18], [150, 8], [120, 6], [100, 13], [78, 16], [56, 15], [42, 9], [38, -2], [26, -5], [16, -10]])), slit([20, -13], [40, -20], [66, -26]), slit([42, -1], [54, -5], [74, -8]), slit([52, 8], [64, 5], [80, 3]),
      soft(put([...corner(172, -52), [240, -58], [420, -62], [420, 48], [240, 36], ...corner(170, 26), [176, -14]]), 'deeper', 2.2), folds([put([[192, -34], [260, -30]]), put([[190, 8], [270, 16]])], 1.6),
      ...chain.map(([a, b], i) => { const [c, d] = chain[Math.min(i + 1, chain.length - 1)]; const [e, f] = chain[Math.max(i - 1, 0)]; const at = (Math.atan2(d - f, c - e) * 180) / Math.PI; return ink(move(turn(ring(0, 0, 11, i % 2 ? 3 : 6.4, 12), at), a, b, k), { w: 3.4 * k, closed: true }); }), slab(put([[126, -47], [140, -45], [143, 9], [128, 11]]), 'shade', 2)].join(''); };
  /** Points at one distance along a sagging line, one for each link. */
  const links = (o: P[], gap: number) => { const out: P[] = [o[0]]; let [x, y] = o[0]; for (const [a, b] of o.slice(1)) { let d = Math.hypot(a - x, b - y); while (d >= gap) { x += ((a - x) / d) * gap; y += ((b - y) / d) * gap; out.push([x, y]); d = Math.hypot(a - x, b - y); } } return out; };
  return {
    ref: 'Colossians 4:18',
    wide: draw(WIDE_X, 96, 289, [262, 62, 76, 50], [132, 190, 88, 76, -3], [104, 222, 1.12], links([[256, 240], [262, 262], [284, 274], [320, 276], [400, 270], [520, 262]], 17), [330, 126, 0.86, 6], [264, 126, 0.86], [44, 96, 0.95], 1, 4),
    tall: draw(TALL_X, 262, 689, [268, 206, 110, 118], [152, 470, 122, 152, -3], [110, 540, 1.34], links([[292, 562], [298, 596], [326, 622], [370, 632], [460, 628], [600, 616]], 27), [356, 362, 1.24, 6], [306, 316, 1.3], [70, 262, 1.5], 1.6, 5.8),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/05-baptism-and-communion': theBrokenLoaf,
  'new/76-preparing-for-baptism': hereIsWater,
  'new/71-preparing-for-communion': waitForOneAnother,
  'new/10-finding-a-church': theHouseIsOpen,
  'new/146-joining-a-church': doorStillShut,
  'new/28-why-gather-every-week': manyLamps,
  'new/79-online-and-in-person': withMyOwnHand,
};
/** The pictures of the unit "church" for new believers, by lesson id. */
export const NEW_CHURCH = slimmed(DRAWN);

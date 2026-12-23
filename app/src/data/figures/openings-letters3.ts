// The opening pictures of the path for new believers (new), unit "letter": 1 and 2 Corinthians, Galatians, 1 Thessalonians, 2 Timothy and Hebrews.
// The rules are at the top of openings.ts. God and Jesus are not drawn, and no picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { blot, box, corner, ink, line, move, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, tree } from './openings13.ts';
import { face, far, folds, on, reach, shoulder, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, block, flame, lamp, sits, sky, veil, wound } from './openings22.ts';
import { chest, jar, rest } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
type Rect = [number, number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** Points on a hand: they start at the wrist and follow the forearm, or turn by `bend` degrees. */
const held = (pts: P[], o: P[], bend: number, thumb: Side) => { const [p, q] = pts.slice(-2); return move(turn(o.map(([u, v]): P => [u, v * thumb]), (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + bend), ...q); };
const PALM: P[] = [[-0.7, -0.95], [0.6, -1.1], [1, -2.2], [1.7, -2.7], [2, -2.1], [1.8, -1.1], [3.4, -0.9], [4.2, -0.3], [4.1, 0.4], [3.2, 0.8], [1, 1.05], [-0.7, 0.95]];
/** An arm with a real hand: a palm, a thumb and fingers. The points are on the 24-unit person. */
const hand = (a: At, dir: Side, pts: P[], bend = 0, thumb: Side = 1, w = 2.1) => shoulder(a, dir, ...pts[0], w) + ink(on(a, dir)(pts), { w: (w * a[2]) / 24, taper: 0.05 }) + blot(on(a, dir)(held(pts, PALM, bend, thumb)))
  + (a[2] > 140 ? strokes([[[2.3, -0.3], [4.2, 0]], [[2.2, 0.35], [3.9, 0.45]]].map((o) => on(a, dir)(held(pts, o as P[], bend, thumb))), a[2] / 150, 'wash paper') : '');
/** A flat round loaf. */
const bread = (x: number, y: number, s: number) => soft(move([[-17, 0], [-15, -8], [-6, -12], [6, -12], [15, -8], [17, 0], [0, 2]], x, y, s), 'ochre', 1.7, 6) + folds([[-7, -8], [0, -9], [7, -8]].map(([a, b]): P[] => move([[a - 1.6, b], [a + 1.6, b + 4]], x, y, s)), 1.4);
/** A bowl seen a little from above, about 44 wide at s = 1. What it holds stands between its two rims. */
const bowl = (x: number, y: number, s: number, cls: string, holds = '') => { const put = (o: P[]) => move(o, x, y, s); return soft(put(ring(0, -17, 22, 7, 14)), 'deeper', 1.8, 5) + holds + soft(put([...corner(-22, -17), [-13, -11.4], [0, -9.8], [13, -11.4], ...corner(22, -17), [18, -5], [9, 1.4], [-9, 1.4], [-18, -5]]), cls, 1.9, 5); };
/** An empty bowl: its inside is seen down to the bottom. */
const empty = (x: number, y: number, s: number, cls: string) => { const put = (o: P[]) => move(o, x, y, s); return soft(put([...corner(-23, -15), [-18, -4], [-9, 2], [9, 2], [18, -4], ...corner(23, -15)]), cls, 1.9, 5) + soft(put(ring(0, -15, 23, 9.4, 16)), 'shade', 1.9, 5) + folds([put([[-11, -14], [-4, -11], [5, -11], [12, -14]])], 1.4); };
/** A stool about 34 high at s = 1. */
const stool = (x: number, y: number, s: number, cls = 'glow') => strokes([[[-15, -26], [-19, 0]], [[15, -26], [19, 0]], [[-17, -10], [17, -10]]].map((o) => move(o as P[], x, y, s)), 4.4 * s) + soft(move(ring(0, -29, 25, 7, 12), x, y, s), cls, 1.9, 6);
/** A house with a flat roof. */
const house = (x: number, y: number, a: number, b: number, cls: string) => block(x, y, a, b, cls) + block(x - a * 0.04, y - b, a * 1.08, b * 0.1, 'shade');
/** A window with a view of land under the sky. */
const view = (x: number, y: number, a: number, b: number, k: number, sea = false) => shape('wash day', box(x, y, a, b), false) + shape(`wash ${sea ? 'deeper' : 'ochre'}`, [[x, y - b * 0.42], [x + a, y - b * 0.42], [x + a, y], [x, y]], false) + folds([[[x, y - b * 0.42], [x + a, y - b * 0.42]]], 1.4) + line([...box(x, y, a, b), [x, y]], 2.2 * k) + slab(box(x - 6 * k, y + 7 * k, a + 12 * k, 7 * k), 'shade', 1.7);

// ---------- 1 Corinthians 3: seen from close by, two hands tip a clay jar, and water runs on one of the young plants in a row; the thread is the painted band round the jar ----------
const apollosWatered = (): Opening => {
  const sprout = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, s); return soft(put([[-20, 3], [-12, -4], [0, -6], [12, -4], [20, 3], [0, 6]]), 'shade', 1.6, 5) + strokes([put([[0, -3], [1, -20], [0, -38]])], 3.4 * s) + [[-1, -14, 1], [1, -22, -1], [0, -36, 1], [0, -36, -1]].map(([u, v, d], i) => soft(put([[u, v], [u - d * 9, v - 9], [u - d * (i > 1 ? 19 : 25), v - (i > 1 ? 19 : 8)], [u - d * 16, v - (i > 1 ? 3 : -1)]]), 'deeper', 1.7, 5) + folds([put([[u - d * 3, v - 2], [u - d * 14, v - (i > 1 ? 10 : 5)]])], 1.3)).join(''); };
  const draw = (X: Pair, hills: P[], field: number, bottom: number, trees: Spot[], [x, y, s]: Spot, plants: Spot[], wet: number, edge: number, k: number, w: number) => { const j = (o: P[]) => move(turn(o, -68), x, y, s); const put = (o: P[]) => move(o, x, y, s); const lip = j([[-14, -96]])[0];
    const sleeve = (o: P[]) => soft(o, 'glow', 2.1, 7); const R = (edge - x) / s;
    return [flat('day', ...X, -140, field + 4), far('water', hills, field + 6), ...trees.map((o) => tree(...o)), level('ochre', X, field, bottom), folds([[[X[0], field + 26 * k], [X[1], field + 24 * k]]], 1.4), ...plants.map((o) => sprout(...o)),
      // The water: one stream, with drops beside its end.
      (() => { const [a, b] = lip; const m = a - 12 * s; return soft([...corner(a - 3 * s, b - 5 * s), [a - 9 * s, b + 8 * s], [m - 5 * s, b + 34 * s], [m - 8 * s, wet - 5 * k], [m - 5 * s, wet + 2 * k], [m + 3 * s, wet + 3 * k], [m + 6 * s, wet - 4 * k], [m + 3 * s, b + 34 * s], [a - 1 * s, b + 16 * s], ...corner(a + 5 * s, b + 9 * s)], 'day', 1.7, 6) + folds([[[a - 5 * s, b + 9 * s], [m - 1 * s, b + 36 * s], [m - 2 * s, wet - 24 * k]]], 1.3) + [[-17, 6], [14, 9], [-13, -16], [11, -14]].map(([u, v]) => soft(move([[0, -6], [3, 0], [0, 3], [-3, 0]], m + u * s, wet + v * k, k), 'day', 1.3, 3)).join(''); })(),
      soft(j([[-8, 0], [-22, -14], [-29, -36], [-23, -58], [-12, -72], [-11, -86], [-17, -97], [0, -100], [17, -97], [11, -86], [12, -72], [23, -58], [29, -36], [22, -14], [8, 0]]), 'ochre', 2.3, 6), soft(j(ring(0, -97, 17, 4.6, 12)), 'deeper', 1.8, 5), thread(j([[-24.6, -55], [0, -48], [24.6, -55]]), { w, taper: 0 }), thread(j([[-27.6, -44], [0, -37], [27.6, -44]]), { w: w * 0.6, taper: 0 }),
      // One hand lies on the foot of the jar, the other under its belly, with the thumb in front.
      ink(put([[R + 60, -34], [R * 0.6, -20], [22, -4]]), { w: 17 * s, taper: 0 }), blot(put([[34, -18], [18, -21], [2, -27], [-14, -33], [-20, -31], [-18, -25], [-5, -18], [-14, -16], [-15, -11], [-4, -8], [2, -3], [6, 5], [18, 7], [36, 2]])), strokes([put([[-2, -21], [-16, -28]]), put([[4, -11], [-10, -13]])], 1.3 * s, 'wash paper'), sleeve(put([[50, -26], [R * 0.6 + 40, -44], [R + 60, -58], [R + 60, 0], [R * 0.6 + 36, 4], [52, 8]])),
      ink(put([[R + 60, 66], [R * 0.6, 52], [-8, 24]]), { w: 17 * s, taper: 0 }), blot(put([[4, 18], [-10, 12], [-16, 2], [-20, -7], [-26, -11], [-30, -7], [-28, 3], [-31, 10], [-50, 9], [-68, 1], [-75, 2], [-74, 8], [-60, 16], [-44, 23], [-24, 31], [2, 36]])), strokes([put([[-40, 15], [-68, 6]]), put([[-36, 20], [-56, 14]])], 1.3 * s, 'wash paper'), sleeve(put([[34, 26], [R * 0.6 + 30, 34], [R + 60, 44], [R + 60, 98], [R * 0.6 + 20, 80], [28, 52]])),
    ].join(''); };
  return {
    ref: '1 Corinthians 3:6',
    wide: draw(WIDE_X, [[-130, 96], [-20, 74], [90, 94], [220, 66], [350, 88], [520, 70]], 132, 289, [[36, 136, 0.5]], [262, 108, 1.06], [[34, 250, 0.9], [139, 264, 1.1], [232, 254, 0.95], [334, 262, 1.05]], 226, 390, 1, 4.6),
    tall: draw(TALL_X, [[-150, 300], [-20, 262], [100, 292], [240, 246], [380, 280], [600, 250]], 356, 689, [[56, 362, 0.9]], [292, 330, 1.6], [[36, 500, 1], [116, 614, 1.7], [264, 520, 1.1], [340, 630, 1.7]], 560, 450, 1.6, 7),
  };
};

// ---------- 1 Corinthians 11: at one long table the bowls at one end are heaped and the bowls at the other end are empty; the thread is the border of the one cloth that runs from end to end ----------
const oneIsHungry = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Rect, [L, R, t0, t1, t2, feet]: [number, number, number, number, number, number], [a, b, c, d]: [At, At, At, At], full: Spot[], pitcher: Spot, bare: Spot[], k: number, w: number) => { const m = 14 * k; const y3 = t1 + (t2 - t1) * 0.62; const heap = ([x, y, s]: Spot) => bowl(x, y, s, 'shade', bread(x - 9 * s, y - 17 * s, 0.62 * s) + bread(x + 9 * s, y - 17 * s, 0.62 * s) + bread(x, y - 23 * s, 0.68 * s));
    return [flat('water', ...X, -140, floor + 4), view(...win, k), level('shade', X, floor, bottom), 
      stands(a, 'glow', 0.2), wound(a, 'deeper', 0.2), stands(b, 'ochre', -0.4), wound(b, 'shade', -0.4), stands(c, 'glow', -0.5), veil(c, 'ochre', 1, -0.6), stands(d, 'shade', -0.5), wound(d, 'ochre', -0.6),
      // The two who have nothing keep their hands in their laps.
      rest(a, 1), rest(b, -1), ...[c, d].flatMap((o) => [rest(o, 1), rest(o, -1)]),
      strokes([[[L + 20 * k, t2 - 4], [L + 18 * k, feet]], [[R - 20 * k, t2 - 4], [R - 18 * k, feet]]], 8 * k), slab([[L + m, t0], [R - m, t0], [R, t1], [L, t1]], 'glow', 2.1), slab([[L, t1], [R, t1], [R, t2], [L, t2]], 'ochre', 2.1), thread([[L + 1, y3], [(L + R) / 2, y3 + 1], [R - 1, y3]], { w, taper: 0 }),
      jar(...pitcher, 'deeper'), ...full.map(heap), ...bare.map((o, i) => empty(...o, i ? 'water' : 'deeper')),
      hand(a, -1, [[2.8, -14], [5, -11.2], [4.2, -9.4]], 34, -1), hand(b, 1, [[2.8, -14], [5.4, -11.2], [4.4, -9.4]], 34, -1)].join(''); };
  return {
    ref: '1 Corinthians 11:21',
    wide: draw(WIDE_X, 214, 289, [166, 88, 58, 48], [10, 380, 172, 219, 252, 281], [[56, 246, 152], [134, 246, 152], [256, 246, 152], [336, 246, 152]], [[62, 214, 1.06], [130, 214, 1.06]], [96, 197, 0.94], [[256, 213, 1.06], [334, 213, 1.06]], 1, 4.4),
    tall: draw(TALL_X, 480, 689, [170, 150, 110, 110], [8, 442, 446, 518, 574, 652], [[62, 562, 214], [156, 562, 214], [294, 562, 214], [388, 562, 214]], [[70, 510, 1.26], [150, 510, 1.26]], [110, 486, 1.14], [[294, 509, 1.26], [386, 509, 1.26]], 1.5, 6.4),
  };
};

// ---------- 2 Corinthians 4: on a shelf stands one plain clay jar; the rim is chipped, and from there a crack runs down through the neck and opens a little; the thread is the cord round its neck ----------
const clayVessel = (): Opening => {
  const draw = (X: Pair, [sy, sl, sr]: Spot, bottom: number, sunny: P[], [x, y, s]: Spot, k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s);
    return [flat('water', ...X, -140, bottom - 40), field2('water', X, bottom), shape('wash glow', sunny, false),
      ...[sl, sr].map((u) => slab([[u - 11 * k, sy + 12 * k], [u + 11 * k, sy + 12 * k], [u + 8 * k, sy + 30 * k], [u, sy + 38 * k], [u - 8 * k, sy + 30 * k]], 'shade', 1.8)), slab(box(X[0], sy + 15 * k, X[1] - X[0], 15 * k), 'ochre', 2.2), folds([[[sl - 20 * k, sy + 7 * k], [sl + 50 * k, sy + 8 * k]], [[sr - 60 * k, sy + 10 * k], [sr + 10 * k, sy + 9 * k]]], 1.4),
      ...[-1, 1].map((d) => soft(put([[d * 18, -150], [d * 36, -151], [d * 53, -141], [d * 57, -120], [d * 47, -96], [d * 38, -100], [d * 46, -120], [d * 43, -136], [d * 34, -141], [d * 18, -140]]), 'ochre', 2.3, 5)),
      soft(put([[-26, 0], [-42, -22], [-54, -58], [-50, -92], [-32, -118], [-20, -130], [-20, -150], [-28, -164], ...corner(-28, -166), [0, -160], ...corner(28, -166), [28, -164], [20, -150], [20, -130], [32, -118], [50, -92], [54, -58], [42, -22], [26, 0]]), 'ochre', 2.6, 7), soft(put(ring(0, -165, 28, 6.4, 16)), 'deeper', 2.1, 5),
      folds([put([[-44, -50], [-42, -34], [-34, -16]]), put([[-49, -76], [-49, -64]])], 1.8),
      // A chip in the rim, and the crack that starts there. It is only a line in the neck and opens a little in the belly.
      soft(put([...corner(2, -160.6), [5, -155], [9, -150], [12, -154], ...corner(18, -161.6), [10, -160]]), 'deeper', 1.8, 3), slab(put([[9.6, -151], [7.4, -142], [10, -131], [7.8, -120], [11.6, -109], [11, -99], [17, -88], [15.6, -77], [21.6, -66], [18.6, -55], [20.6, -38], [16, -54], [18, -65], [12, -76], [13, -87], [7.4, -98], [8.4, -108], [5.4, -120], [8, -131], [6, -142]]), 'glow', 1.6),
      folds([put([[20, -38], [16, -28], [19, -17], [15, -9]]), put([[7, -108], [-4, -103], [-11, -93], [-23, -89], [-29, -79]]), put([[-11, -93], [-13, -83], [-9, -76]]), put([[17.6, -86], [28, -83], [35, -73], [44, -71]]), put([[16, -52], [5, -45], [2, -34], [-9, -27]])], 2.1),
      ...[-137, -143].map((v) => thread(put([[-20.4, v], [0, v + 5], [20.4, v]]), { w, taper: 0 }))].join(''); };
  const field2 = (cls: string, X: Pair, bottom: number) => shape(`wash ${cls}`, [[X[0], bottom - 44], [X[1], bottom - 44], ...curve([[X[1], bottom], [300, bottom - 3], [180, bottom + 3], [60, bottom - 2], [X[0], bottom]], false, 8)], false);
  return {
    ref: '2 Corinthians 4:7',
    wide: draw(WIDE_X, [234, 62, 328], 289, [[252, -140], [440, -140], [212, 234], [70, 234]], [195, 233, 1.2], 1, 4.4),
    tall: draw(TALL_X, [522, 68, 382], 689, [[310, -140], [540, -140], [230, 521], [40, 521]], [225, 521, 2.1], 1.6, 7),
  };
};

// ---------- Galatians 2: people eat at a table in Antioch, one stool has been pushed back and is empty, and a bowl and a torn loaf still lie at that place; the thread is the border of the cushion on the empty stool ----------
const heDrewBack = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Rect, [tx, ty, ts]: Spot, [near, back, back2]: [At, At, At], left: Spot, gone: Spot, k: number, w: number) => { const t = (o: P[]) => move(o, tx, ty, ts); const [gx, gy, gs] = gone;
    return [flat('glow', ...X, -140, floor + 4), view(...win, k), level('shade', X, floor, bottom),
      stands(back, 'ochre', 0.5), veil(back, 'shade', -1, 0.6), stands(back2, 'water', 0.5), wound(back2, 'ochre', 0.6), rest(back, 1), rest(back, -1), rest(back2, 1),
      strokes([t([[-84, -54], [-88, 0]]), t([[84, -54], [88, 0]])], 7 * ts), slab(t([[-88, -74], [88, -74], [104, -52], [-104, -52]]), 'shade', 2.1), slab(t([[-104, -52], [104, -52], [104, -40], [-104, -40]]), 'ochre', 2),
      // The dishes: the one on the right is still half full.
      bowl(...t([[-58, -57]])[0], 0.62 * ts, 'deeper'), jar(...t([[-28, -64]])[0], 0.66 * ts, 'deeper'), bread(...t([[12, -56]])[0], 0.72 * ts), bowl(...t([[76, -55]])[0], 0.72 * ts, 'deeper', bread(...t([[76, -66]])[0], 0.44 * ts)), soft(t([[38, -54], [37, -61], [45, -67], [54, -65], [51, -61], [56, -58], [53, -53], [45, -51]]), 'ochre', 1.8, 4),
      hand(back2, -1, [[2.8, -14], [5, -11.6], [4, -10.2]], 44, -1),
      stool(...left), sits(near, 1, 'water'), wound(near, 'deeper', 0.7), hand(near, 1, [[1.8, -14.4], [4.8, -11.6], [8, -12]], 0, 1),
      stool(gx, gy, gs, 'shade'), soft(move([[-24, -31], [-22, -40], [0, -43], [22, -40], [24, -31], [0, -28]], gx, gy, gs), 'deeper', 1.9, 5), thread(move([[-23, -33], [0, -30.6], [23, -33]], gx, gy, gs), { w, taper: 0 })].join(''); };
  return {
    ref: 'Galatians 2:12',
    wide: draw(WIDE_X, 206, 289, [264, 112, 78, 60], [178, 266, 1], [[58, 272, 146], [126, 262, 150], [196, 262, 150]], [54, 272, 1.1], [338, 276, 1.14], 1, 4.2),
    tall: draw(TALL_X, 486, 689, [286, 300, 112, 104], [204, 610, 1.24], [[62, 632, 196], [146, 596, 198], [240, 596, 198]], [56, 632, 1.46], [394, 646, 1.4], 1.6, 6),
  };
};

// ---------- Galatians 5: one long branch bears nine fruits, small ones at its tip and ripe ones near the trunk; the thread ties it to the prop that helps it to bear them ----------
const nineFruits = (): Opening => {
  const fruit = (x: number, y: number, r: number, cls: string) => { const put = (o: P[]) => move(o, x, y, r / 20); return `<g data-c="fruit">${strokes([put([[0, -30], [0, -18]])], 2.6)}${soft(put([[0, -20], [13, -16], [20, -3], [16, 12], [6, 19], [-6, 19], [-16, 12], [-20, -3], [-13, -16]]), cls, 2, 5)}${slab(put([[-6, 18], [-8, 28], [-2.6, 24], [0, 29], [2.6, 24], [8, 28], [6, 18]]), cls, 1.6)}${folds([put([[-13, -4], [-11, 6]])], 1.6)}</g>`; };
  const leaf = (x: number, y: number, s: number, deg: number) => { const put = (o: P[]) => move(turn(o, deg), x, y, s); return soft(put([[0, 0], [8, -7], [22, -8], [34, 0], [22, 7], [8, 6]]), 'deeper', 1.7, 5) + folds([put([[3, 0], [26, -0.4]])], 1.2); };
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, trunk: P[], bough: P[], fat: Pair, bark: number, fruits: [number, number, string][], leaves: [number, number, number, number][], [px, py, pb]: Spot, grass: Pair[], k: number, w: number) => {
    const run = curve(bough, false, 8); const n = run.length - 1; const wide = (i: number) => fat[0] + (fat[1] - fat[0]) * Math.sqrt(i / n); const up = run.map(([a, b], i): P => [a, b - wide(i)]); const low = run.map(([a, b], i): P => [a, b + wide(i)]); const free = (o: P[]) => o.filter(([a]) => a > bark - 5);
    // Each fruit hangs by its short stalk right under the branch.
    const under = (a: number) => { const i = low.findIndex(([u]) => u >= a); return low[i < 0 ? n : i][1]; };
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), level('ochre', X, ground, bottom), tufts(grass, k), soft(trunk, 'shade', 2.3, 8),
      ...leaves.filter((_, i) => i % 2 === 0).map((l) => leaf(...l)), ...['paper', 'shade'].map((c) => shape(`wash ${c}`, [...free(up), ...free(low).reverse()], false)), ink([...free(up), ...free(low).reverse()], { w: 2.1, step: 9 }), ...fruits.map(([a, r, cls]) => { const f = fruit(a, under(a) + r * 1.32, r, cls); return cls === 'ochre' ? f : lit(f); }), ...leaves.filter((_, i) => i % 2).map((l) => leaf(...l)),
      // A forked prop carries the branch.
      slab([[px - 5 * k, pb], [px - 5 * k, py + 26 * k], [px - 17 * k, py - 8 * k], [px - 10 * k, py - 10 * k], [px, py + 12 * k], [px + 10 * k, py - 10 * k], [px + 17 * k, py - 8 * k], [px + 5 * k, py + 26 * k], [px + 5 * k, pb]], 'glow', 1.9), ...[-3, 2, 7].map((v) => thread([[px - 13 * k, py + v * k], [px, py + (v + 4) * k], [px + 13 * k, py + v * k]], { w, taper: 0 }))].join(''); };
  return {
    ref: 'Galatians 5:22-23',
    wide: draw(WIDE_X, [[-130, 176], [-10, 154], [100, 172], [230, 142], [360, 166], [520, 148]], 218, 289, [[-60, -140], [22, -140], [26, -20], [22, 60], [28, 130], [38, 200], [58, 262], [-10, 268], [-60, 262]], [[4, 100], [70, 86], [140, 82], [220, 92], [300, 84], [386, 60]], [15, 3], 25, [[56, 21, 'ochre'], [106, 23, 'ochre'], [154, 21, 'ochre'], [198, 19, 'ochre'], [262, 17, 'shade'], [298, 15, 'shade'], [330, 12, 'shade'], [357, 9, 'shade'], [380, 7, 'shade']], [[60, 76, 1.2, -72], [82, 96, 1.1, 24], [116, 72, 1.2, -58], [132, 94, 1.1, 40], [170, 76, 1.1, -78], [180, 96, 1, 30], [246, 84, 1, -66], [282, 90, 0.9, 40], [306, 78, 0.95, -70], [326, 76, 0.8, -62], [346, 70, 0.8, -60], [386, 60, 0.7, -20]], [230, 84, 272], [[96, 268], [300, 262], [350, 240]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 440], [0, 404], [120, 432], [260, 388], [600, 412]], 500, 689, [[-80, -140], [36, -140], [40, 80], [32, 220], [42, 380], [60, 520], [92, 640], [-10, 652], [-80, 640]], [[10, 240], [90, 216], [170, 210], [250, 224], [340, 210], [444, 168]], [23, 4], 38, [[74, 27, 'ochre'], [128, 28, 'ochre'], [182, 25, 'ochre'], [230, 20, 'ochre'], [308, 23, 'shade'], [350, 18, 'shade'], [384, 14, 'shade'], [411, 11, 'shade'], [434, 8, 'shade']], [[70, 200, 1.9, -72], [112, 232, 1.7, 30], [140, 192, 1.9, -58], [180, 226, 1.6, 40], [204, 198, 1.7, -78], [292, 208, 1.6, -60], [330, 204, 1.4, -66], [360, 192, 1.5, -70], [388, 184, 1.2, -62], [410, 174, 1.3, -60], [444, 168, 1.1, -30]], [268, 214, 640], [[130, 640], [350, 630], [410, 560]], 1.6, 5.4),
  };
};

// ---------- Acts 17: at night Paul and Silas leave Thessalonica by a gate, one has a lamp and both have a bundle, and somebody of the believers stands at the gate and raises a hand; the thread is the strap of each bundle ----------
const sentAwayByNight = (): Opening => {
  const draw = (X: Pair, stars: number, moonAt: Spot, hills: P[], ground: number, bottom: number, road: [P[], P[]], [gx, gt, gw, gh]: Rect, homes: Rect[], [silas, paul, friend]: [At, At, At], grass: Pair[], k: number, w: number) => { const y = ground + 4 * k; const [mx, my, mr] = moonAt;
    const bundle = (a: At) => soft(on(a)([[-8.4, -13], [-7.4, -15.6], [-3.6, -15.8], [-2.2, -13], [-2.8, -8.6], [-5.4, -7.4], [-8.2, -9]]), 'glow', 1.9, 5) + folds([on(a)([[-8, -11.6], [-5.4, -10.6], [-2.6, -11.6]])], 1.4); const strap = (a: At) => thread(on(a)([[-2.8, -15.6], [0.6, -14.6], [2.6, -11.4], [1.2, -8.4], [-2.6, -8.8]]), { w, taper: 0 });
    return [flat('night', ...X, -140, ground + 4), sky(X[0], X[1], hills[1][1] - 12, stars, k, (a, b) => Math.hypot(a - mx, b - my) < mr * 1.7 || (a < gx + gw + 50 * k && b > gt - 90 * k)), lit(shape('wash paper', ring(mx, my, mr, mr, 14))), far('deeper', hills, ground + 6),
      // The houses of the town look over the wall, with light in some windows.
      ...homes.map(([a, b, c, d], i) => house(a, b, c, d, 'deep') + (i % 2 ? '' : lit(slab(box(a + c * 0.54, b - d * 0.56, c * 0.22, d * 0.24), 'paper', 1.5)))),
      level('deep', X, ground, bottom), path('water', ...road), slab([[X[0], y], [X[0], gt], [gx + gw + 26 * k, gt], [gx + gw + 26 * k, y]], 'shade', 2.2), slab([[X[0], gt + 2], ...Array.from({ length: 9 }, (_, i): P[] => { const e = gx + gw + 30 * k - (8 - i) * 34 * k; return [[e - 34 * k, gt - 4 * k], [e - 34 * k, gt - 16 * k], [e - 14 * k, gt - 16 * k], [e - 14 * k, gt - 4 * k]]; }).flat().filter(([a]) => a > X[0]), [gx + gw + 30 * k, gt - 4 * k], [gx + gw + 30 * k, gt + 2]], 'shade', 2),
      folds([[0.1, 0.3], [0.5, 0.18], [0.02, 0.62], [0.12, 0.86]].map(([u, v]): P[] => { const a = gx * u + 4; const b = gt + (y - gt) * v; return [[a, b], [a + 16 * k, b]]; }), 1.5),
      // The gate: a square opening on a street of the town, with one wooden leaf open.
      shape('wash night', box(gx, y, gw, gh), false), shape('wash water', [[gx, y], [gx + gw * 0.36, y - gh * 0.34], [gx + gw * 0.6, y - gh * 0.34], [gx + gw, y]], false), slab([[gx, y - gh * 0.14], [gx, y - gh * 0.78], [gx + gw * 0.34, y - gh * 0.72], [gx + gw * 0.34, y - gh * 0.32]], 'deep', 1.6), slab(box(gx + gw * 0.56, y - gh * 0.3, gw * 0.44, gh * 0.4), 'deeper', 1.6), lit(slab(box(gx + gw * 0.1, y - gh * 0.46, gw * 0.13, gh * 0.13), 'paper', 1.4) + slab(box(gx + gw * 0.72, y - gh * 0.46, gw * 0.12, gh * 0.11), 'paper', 1.4)), line([[gx, y], [gx, y - gh], [gx + gw, y - gh], [gx + gw, y]], 2.6 * k), slab(box(gx - 8 * k, y - gh + 1, gw + 16 * k, 11 * k), 'glow', 1.9),
      slab([[gx + gw, y], [gx + gw, y - gh], [gx + gw + 30 * k, y - gh + 8 * k], [gx + gw + 30 * k, y + 12 * k]], 'ochre', 2), folds([0.34, 0.67].map((u): P[] => [[gx + gw + 30 * k * u, y - gh + 8 * k * u + 3], [gx + gw + 30 * k * u, y + 12 * k * u - 3]]), 1.4), tufts(grass, k),
      stands(friend, 'ochre', 0.3), veil(friend, 'glow', -1, 0.3), rest(friend, -1), hand(friend, 1, [[2.8, -14.4], [6, -14], [6.8, -17.6]], 0, -1),
      `<g data-c="leaves">${bundle(silas)}${strides(silas, 1, 'water', 0.8)}${wound(silas, 'ochre', 0.8)}${strap(silas)}${chest(silas, 1)}</g>`,
      `<g data-c="leaves">${bundle(paul)}${strides(paul, 1, 'glow', 0.8)}${wound(paul, 'deeper', 0.8)}${strap(paul)}${lamp(...on(paul)([[9.6, -12]])[0], paul[2] / 190, 'ochre')}${reach(paul, 1, [[2.8, -14.4], [5, -10.6], [8.6, -11.2]], 2.1)}</g>`].join(''); };
  return {
    ref: 'Acts 17:10',
    wide: draw(WIDE_X, 70, [336, 44, 15], [[-130, 130], [60, 118], [200, 132], [300, 102], [400, 118], [520, 96]], 196, 289, [[[92, 200], [170, 226], [300, 238], [520, 230]], [[36, 200], [90, 268], [260, 292], [520, 290]]], [34, 84, 62, 100], [[-30, 96, 46, 40], [24, 96, 40, 54], [70, 96, 44, 34]], [[222, 270, 128], [306, 272, 134], [146, 244, 116]], [[356, 214], [172, 210]], 1, 3.4),
    tall: draw(TALL_X, 120, [384, 110, 24], [[-150, 340], [80, 320], [220, 344], [340, 296], [600, 320]], 450, 689, [[[120, 456], [210, 500], [360, 524], [600, 510]], [[50, 456], [110, 610], [300, 680], [600, 676]]], [40, 246, 90, 170], [[-50, 262, 70, 70], [30, 262, 60, 100], [104, 262, 66, 58]], [[204, 640, 186], [316, 648, 194], [134, 556, 162]], [[400, 480], [250, 476]], 1.6, 5),
  };
};

// ---------- 2 Timothy 4: at Troas a cloak hangs on a peg, and on a bench beside it are an open scroll, a closed one and a pile of parchments; the thread ties up the parchments ----------
const cloakAndBooks = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Rect, [x, y, s]: Spot, cloak: Spot, k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); const c = (o: P[]) => move(o, ...cloak);
    /** A roll of l long on its rod, with a knob at each end; it lies, or it stands upright. */
    const roll = (a: number, b: number, l: number, r: number, cls: string, up = false) => { const q = (o: P[]) => put(o.map(([u, v]): P => (up ? [a + v, b - u] : [a + u, b + v]))); return soft(q([[-17, 0], [-14, -3.8], [-10.6, -1.8], [0, -1.8], [l, -1.8], [l + 10.6, -1.8], [l + 14, -3.8], [l + 17, 0], [l + 14, 3.8], [l + 10.6, 1.8], [0, 1.8], [-10.6, 1.8], [-14, 3.8]]), 'shade', 1.6, 3) + slab(q([[0, -r], [l, -r], [l, r], [0, r]]), cls, 1.9); };
    return [flat('water', ...X, -140, floor + 4), view(...win, k, true), level('ochre', X, floor, bottom),
      strokes([put([[-16, -58], [-20, 0]]), put([[152, -58], [156, 0]])], 9 * s), strokes([put([[-18, -24], [154, -24]])], 5 * s), slab(put([[-32, -70], [168, -70], [168, -57], [-32, -57]]), 'glow', 2.2),
      // Two scrolls: one stands open against the wall, with writing on the sheet between its rolls, and a closed one lies in front of it.
      lit(slab(put([[4, -128], [66, -128], [66, -86], [4, -86]]), 'paper', 1.9) + strokes([[-121, 0.4], [-114, 0.62], [-107, 0.3], [-100, 0.55], [-93, 0.7]].flatMap(([v, cut]): P[][] => [put([[16, v], [16 + 38 * cut, v]]), put([[20 + 38 * cut, v], [54, v]])]), 2.1 * k)), roll(4, -84, 46, 5, 'glow', true), roll(66, -84, 46, 7, 'glow', true), roll(-2, -76, 58, 5.6, 'ochre'),
      // The parchments: flat sheets, one on the other.
      lit([0, 1, 2, 3, 4].map((i) => slab(put([[92 + (i % 2) * 3, -71 - i * 5], [154 - (i % 3) * 2, -71 - i * 5], [154 - (i % 3) * 2, -76 - i * 5], [92 + (i % 2) * 3, -76 - i * 5]]), i % 2 ? 'shade' : 'paper', 1.6)).join('') + slab(put([[94, -96], [108, -112], [160, -112], [152, -96]]), 'paper', 1.8) + strokes([[107, -107.5, 12], [138, -107.5, 13], [101, -99, 13], [131, -99, 15]].map(([a, b, l]): P[] => put([[a, b], [a + l, b]])), 1.7 * k)), thread(put([[120, -71], [120, -96], [132, -112]]), { w, taper: 0 }), thread(put([[97, -103.4], [156, -104]]), { w, taper: 0 }),
      // The cloak hangs on a peg: it has no sleeves, a clasp holds it at the neck, and it is open in front, so that its lining shows.
      slab(c([[-34, -4], [34, -4], [34, 6], [-34, 6]]), 'ochre', 1.9), soft(c([[-15, 14], [0, 10], [15, 14], [22, 60], [24, 176], [0, 180], [-24, 176], [-22, 60]]), 'night', 1.9, 7),
      ...([1, -1] as Side[]).map((d) => soft(c([[0, 30], [8, 25], [13, 13], [20, 10], [38, 20], [52, 48], [64, 104], [72, 176], [62, 190], [50, 183], [38, 192], [24, 187], [13, 182], [8, 120], [5, 66]].map(([a, b]): P => [a * d, b])), 'deeper', 2.3, 6) + folds([c([[28 * d, 34], [36 * d, 90], [38 * d, 178]]), c([[42 * d, 50], [52 * d, 110], [57 * d, 176]]), c([[20 * d, 28], [22 * d, 60]])], 1.7)),
      soft(c([[-20, 11], [-12, 4], [0, 2], [12, 4], [20, 11], [14, 25], [0, 32], [-14, 25]]), 'deeper', 2.1, 5), folds([c([[-12, 12], [0, 20], [12, 12]])], 1.6), soft(c(ring(0, 33, 7, 7, 10)), 'ochre', 1.9, 4), blot(c([[-3, -8], [3, -8], [3, 6], [-3, 6]]), false)].join(''); };
  return {
    ref: '2 Timothy 4:13',
    wide: draw(WIDE_X, 212, 289, [236, 90, 100, 62], [196, 268, 1.1], [88, 42, 1.06], 1, 4),
    tall: draw(TALL_X, 480, 689, [262, 290, 140, 130], [230, 620, 1.28], [110, 236, 1.42], 1.5, 5.6),
  };
};

// ---------- Hebrews 6: a ship lies still in a bay with its sail tied up; under the water its anchor holds in the ground; the thread is the rope from the ship to the anchor ----------
const anchorHolds = (): Opening => {
  const ship = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return line(put([[0, -36], [1, -170]]), 6 * s) + strokes([put([[1, -166], [-60, -36]]), put([[1, -166], [60, -34]])], 1.6) + soft(put([[-66, -140], [-40, -144], [0, -146], [40, -144], [66, -140], [58, -128], [36, -124], [18, -130], [0, -122], [-20, -130], [-38, -124], [-58, -128]]), 'glow', 1.9, 6) + strokes([-44, -20, 20, 44].map((q) => put([[q, -146], [q + 1, -127]])), 1.6) + ink(put([[-74, -143], [0, -148], [74, -143]]), { w: 4 * s })
    + slab(put([[-86, -46], [-86, -68], [-56, -64], [-56, -34]]), 'glow', 1.8) + soft(put([[-104, -58], [-96, -42], [-60, -34], [0, -32], [58, -34], [82, -40], [100, -54], [108, -54], [104, -36], [92, -12], [66, 12], [0, 18], [-64, 12], [-92, -12]]), 'ochre', 2.3, 7) + strokes([put([[-97, -28], [-60, -20], [0, -18], [58, -20], [97, -30]]), put([[-87, -8], [-56, -3], [0, -1], [56, -3], [86, -9]])], 1.5) + ink(put([[-104, -58], [-114, -70], [-108, -82], [-98, -78]]), { w: 3.8 * s }); };
  const draw = (X: Pair, hills: P[], [cl, cr]: [P[], P[]], homes: Spot[], sea: number, bed: P[], bottom: number, boat: Spot, [ax, ay, as]: Spot, rope: P[], stones: Spot[], weeds: Spot[], fish: [number, number, number, Side][], k: number, w: number) => { const an = (o: P[]) => move(turn(o, -24), ax, ay, as); const wet = curve([[X[0], sea], [-60, sea - 2], [20, sea + 2], [100, sea - 2], [190, sea + 2], [290, sea - 2], [380, sea + 2], [460, sea - 2], [X[1], sea]], false, 7);
    return [flat('day', ...X, -140, sea + 4), far('water', hills, sea + 6), ...[cl, cr].map((o) => soft([...o], 'ochre', 1.9, 8)), ...homes.map(([a, b, c]) => house(a, b, 24 * c, 18 * c, 'glow')), ship(...boat),
      // The water covers the lower part of the hull, and the ground of the sea shows below.
      shape('wash deeper', [...wet, [X[1], bottom - 20], [X[0], bottom - 20]], false), ink(wet, { w: 2 }), strokes(Array.from({ length: 12 }, (_, i): P[] => { const u = X[0] + ((i + rnd(i)) / 12) * (X[1] - X[0]); const v = sea + (12 + rnd(i + 40) * 16) * k; return [[u, v], [u + 9 * k, v - 3 * k], [u + 18 * k, v]]; }), 1.4),
      ...fish.map(([a, b, c, d]) => soft(move([[-16, 0], [-6, -7], [8, -5], [15, 0], [8, 5], [-6, 7]], a, b, c * d, c), 'glow', 1.6, 4) + soft(move([[-14, 0], [-25, -7], [-22, 0], [-25, 7]], a, b, c * d, c), 'glow', 1.6, 4) + blot(move(ring(8, -1.4, 1.5, 1.5, 6), a, b, c * d, c))),
      // An old anchor: a shank of wood, two arms, and a stock across the top. One arm is in the ground.
      thread(rope, { w, taper: 0 }), slab(an([[-4, -2], [-3.4, -74], [3.4, -74], [4, -2]]), 'glow', 1.9), slab(an([[-24, -62], [24, -62], [24, -53], [-24, -53]]), 'shade', 1.9), soft(an([[-44, -26], [-50, -14], ...corner(-46, -12), [-34, -2], [-16, 7], [0, 10], [16, 7], [34, -2], ...corner(46, -12), [50, -14], [44, -26], [32, -13], [16, -4], [0, -2], [-16, -4], [-32, -13]]), 'glow', 2.1, 5), line(an(ring(0, -80, 6, 6, 9)), 3 * as),
      far('ochre', bed, bottom), ...stones.map(([a, b, c]) => soft(move([[-12, 1], [-9, -8], [1, -11], [10, -7], [13, 1]], a, b, c), 'shade', 1.6)), ...weeds.map(([a, b, c]) => strokes([[[0, 0], [-5, -12], [2, -24], [-3, -36]], [[6, 0], [10, -11], [5, -20], [10, -29]]].map((o) => move(o as P[], a, b, c)), 2.4 * k))].join(''); };
  return {
    ref: 'Hebrews 6:19',
    wide: draw(WIDE_X, [[-130, 78], [0, 56], [110, 80], [240, 62], [360, 82], [520, 58]], [[[-140, 152], [-140, 84], [-60, 78], [10, 92], [54, 118], [84, 152]], [[330, 152], [356, 122], [410, 96], [530, 88], [530, 152]]], [[8, 104, 1.2], [-30, 98, 1.2]], 136, [[-130, 250], [60, 244], [180, 252], [300, 240], [520, 246]], 289, [222, 128, 0.72], [92, 246, 0.86], [[148, 98], [128, 128], [108, 160], [66.5, 185]], [[250, 268, 1], [336, 262, 1.2]], [[356, 250, 1], [30, 258, 0.9]], [[262, 196, 0.9, 1], [312, 212, 0.7, 1]], 1, 4.4),
    tall: draw(TALL_X, [[-150, 246], [0, 206], [120, 240], [260, 212], [400, 244], [600, 210]], [[[-160, 366], [-160, 262], [-60, 250], [20, 270], [70, 312], [104, 366]], [[372, 366], [400, 322], [470, 288], [610, 274], [610, 366]]], [[-4, 294, 1.5], [34, 306, 1.2]], 344, [[-150, 606], [60, 594], [200, 610], [330, 592], [600, 600]], 689, [250, 332, 1.12], [128, 602, 1.5], [[136, 286], [100, 340], [88, 430], [82, 494]], [[290, 636, 1.7], [392, 624, 1.9]], [[340, 612, 1.7], [36, 622, 1.4]], [[300, 460, 1.5, 1], [372, 500, 1.1, 1]], 1.6, 6.6),
  };
};

// ---------- Hebrews 9: in the first part of the tent the seven lamps burn, the table with twelve loaves stands opposite, and the curtain behind them is closed; the thread is the scarlet yarn woven into the curtain ----------
const firstTent = (): Opening => {
  const draw = (X: Pair, [cl, cr, ct]: Spot, floor: number, bottom: number, [lx, ly, ls]: Spot, [tx, ty, ts]: Spot, k: number, w: number) => { const l = (o: P[]) => move(o, lx, ly, ls); const t = (o: P[]) => move(o, tx, ty, ts); const n = 11; const da = (cr - cl) / n; const hem = floor + 3 * k;
    const wave = (v: number, d: number): P[] => Array.from({ length: n * 2 + 1 }, (_, i): P => [cl + (da * i) / 2, v + (i % 2 ? d : -d)]);
    const arms = [15, 31, 47]; const rod = ls * 6.4;
    return [flat('deep', ...X, -140, floor + 4), level('shade', X, floor, bottom),
      // The side walls: boards that stand close together.
      ...[[X[0], cl], [cr, X[1]]].map(([a, b]) => slab([[a, floor + 4], [a, -140], [b, -140], [b, floor + 4]], 'ochre', 2) + folds(Array.from({ length: Math.floor((b - a) / (30 * k)) }, (_, i): P[] => { const u = a < cl ? b - (i + 1) * 30 * k : a + (i + 1) * 30 * k; return [[u, -140], [u, floor + 2]]; }), 1.5)),
      // The curtain in even folds, closed from side to side.
      shape('wash deeper', [[cl, ct], [cr, ct], ...wave(hem, 3 * k).reverse()], false), folds([wave(hem, 3 * k)], 2), folds(Array.from({ length: n - 1 }, (_, i): P[] => [[cl + da * (i + 1), ct + 4 * k], [cl + da * (i + 1) + (rnd(i) - 0.5) * 3, (ct + floor) / 2], [cl + da * (i + 1), hem - 4 * k]]), 1.6), ...[0.86, 0.9].map((u) => thread(wave(ct + (hem - ct) * u, 2.4 * k), { w: u === 0.86 ? w : w * 0.6, taper: 0 })), thread(wave(ct + (hem - ct) * 0.1, 2 * k), { w, taper: 0 }),
      slab(box(cl - 8 * k, ct + 4 * k, cr - cl + 16 * k, 9 * k), 'glow', 2),
      // The lampstand: one shaft, three branches on each side, seven lamps.
      ...arms.map((r) => { const top = -122; const o: P[] = [[-r, top], [-r, top + 18], [-r * 0.78, top + 18 + r * 0.72], [0, top + 22 + r * 1.06], [r * 0.78, top + 18 + r * 0.72], [r, top + 18], [r, top]]; return ink(l(o), { w: rod + 3.4, taper: 0 }) + lit(ink(l(o), { w: rod, taper: 0 }).replace('class="ink"', 'class="wash glow"')); }), slab(l([[-3.6, -122], [3.6, -122], [3.6, -12], [18, -7], [22, 0], [-22, 0], [-18, -7], [-3.6, -12]]), 'glow', 1.8), soft(l(ring(0, -42, 7, 4.6, 10)), 'glow', 1.7, 4), soft(l(ring(0, -28, 7, 4.6, 10)), 'glow', 1.7, 4),
      ...[-47, -31, -15, 0, 15, 31, 47].map((u) => `<g data-c="lamp">${soft(l([[u - 7, -129], [u + 7, -129], [u + 4, -121], [u - 4, -121]]), 'glow', 1.6, 4)}${flame(...l([[u, -128]])[0], 0.92 * ls)}</g>`),
      // The table with two rows of six loaves.
      strokes([t([[-54, -56], [-54, 0]]), t([[54, -56], [54, 0]])], 6.4 * ts), slab(t([[-54, -88], [54, -88], [66, -58], [-66, -58]]), 'deeper', 2), slab(t([[-66, -58], [66, -58], [66, -46], [-66, -46]]), 'glow', 1.9), ...[[-75, 16.6, 0.62], [-61, 19.6, 0.72]].flatMap(([v, gap, c]) => Array.from({ length: 6 }, (_, i) => `<g data-c="loaf">${soft(t([[-17, -3], [-13, -7.6], [0, -9.4], [13, -7.6], [17, -3], [13, 0.6], [0, 2], [-13, 0.6]].map(([p, q]): P => [(i - 2.5) * gap + p * c, v + q * c])), 'glow', 1.6, 9)}${folds([t([[-9, -2.6], [8, -5.4]].map(([p, q]): P => [(i - 2.5) * gap + p * c, v + q * c]))], 1.4)}</g>`))].join(''); };
  return {
    ref: 'Hebrews 9:2-3',
    wide: draw(WIDE_X, [36, 354, 14], 214, 289, [122, 268, 1.36], [272, 268, 1.1], 1, 4),
    tall: draw(TALL_X, [28, 422, 96], 490, 689, [138, 634, 2], [324, 636, 1.44], 1.6, 6),
  };
};

// ---------- Hebrews 12: beside a running track a heavy sack has been left, and far ahead one runs on without it; the thread is the cord that ties the sack ----------
const layAsideTheWeight = (): Opening => {
  /** Someone in full stride to the right: the front knee is high and the back leg is stretched out. */
  const sprints = (a: At) => { const put = on(a); const s = a[2] / 24; const limb = (o: P[], w: number) => ink(put(o), { w: w * s, taper: 0.08 }); return limb([[0.4, -14.6], [-3.6, -12], [-6.4, -13.6]], 1.6) + limb([[-0.4, -9], [-5.4, -5.6], [-10.6, -2.4]], 2.4) + limb([[-10.8, -3], [-10.4, -0.6], [-8.8, 0.4]], 1.7) + limb([[0.8, -9], [5.4, -8.8], [7, -7.4], [7, -5], [6.8, -2.8]], 2.3) + limb([[6.4, -2.6], [9.6, -2.6]], 1.7) + soft(put([[-3.4, -7.6], [-1.6, -12], [0, -16], [2.4, -17.4], [4.4, -15.4], [4, -11], [4.4, -7], [0, -6.6]]), 'glow', 1.6, 3) + limb([[2.8, -14.8], [5.2, -11.6], [9, -13.6]], 1.6) + face(a, 4.6, -20.8); };
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, near: P[], off: P[], posts: Spot[], man: Spot, [x, y, s]: Spot, trees: Spot[], grass: Pair[], k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); const mix = (u: number): P[] => near.map(([a, b], i): P => [a + (off[i][0] - a) * u, b + (off[i][1] - b) * u]);
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), ...trees.map((o) => tree(...o)), level('ochre', X, ground, bottom), tufts(grass, k), path('glow', near, off), ...[0.25, 0.5, 0.75].map((u) => ink(mix(u), { w: 1.5 * k })),
      ...posts.map(([a, b, c]) => slab(move([[-5, 0], [-5, -52], [5, -52], [5, 0]], a, b, c), 'shade', 1.8) + soft(move([[-6, -51], [-4, -60], [0, -63], [4, -60], [6, -51]], a, b, c), 'shade', 1.7, 4)), sprints(man),
      // A sack full of hard, uneven things leans to one side; the strap to carry it lies on the ground.
      soft(put([[34, -68], [60, -62], [76, -42], [78, -18], [68, 2], [46, 9], [26, 7], [26, 2], [44, 3], [62, -3], [71, -19], [69, -39], [56, -55], [34, -61]]), 'ochre', 1.7, 5),
      soft(put([[18, -72], [2, -73], [-14, -62], [-30, -61], [-42, -48], [-52, -42], [-57, -24], [-64, -12], [-58, 1], [-38, 4], [-16, 2], [8, 5], [32, 3], [46, 3], [55, -9], [51, -24], [54, -38], [46, -52], [42, -64]]), 'deeper', 2.5, 5), soft(put([[17, -71], [19, -82], [14, -93], [25, -97], [35, -104], [44, -96], [57, -93], [50, -81], [43, -64], [30, -65]]), 'deeper', 2.2, 5), slab(put([[-22, -36], [-2, -41], [3, -21], [-17, -16]]), 'shade', 1.6),
      folds([[[20, -66], [10, -52], [8, -40]], [[30, -62], [30, -48], [36, -38]], [[39, -60], [44, -48]], [[-42, -46], [-34, -36], [-36, -26]], [[-56, -20], [-46, -16], [-42, -6]], [[20, -4], [24, -14], [34, -18]], ...[[-24, -31, -19, -32.6], [-23, -23, -17, -24.6], [-13, -41, -12, -35], [-7, -21.4, -6, -15.6], [-1, -32, 4, -33.4]].map(([a, b, c, d]): P[] => [[a, b], [c, d]]), [[30, -94], [31, -82]], [[42, -91], [38, -80]]].map((o) => put(o as P[])), 2), ...[[17, -75, 45, -69], [18, -70, 43, -64]].map(([a, b, c, d]) => thread(put([[a, b], [(a + c) / 2, (b + d) / 2 + 4], [c, d]]), { w, taper: 0 }))].join(''); };
  return {
    ref: 'Hebrews 12:1',
    wide: draw(WIDE_X, [[-130, 100], [-20, 76], [90, 96], [220, 70], [350, 90], [520, 74]], 128, 289, [[212, 300], [190, 254], [196, 216], [238, 186], [330, 168], [520, 160]], [[-40, 300], [-10, 252], [44, 206], [122, 172], [250, 146], [520, 136]], [[150, 170, 0.7], [366, 143, 0.46]], [300, 164, 54], [296, 268, 0.9], [[40, 136, 0.56]], [[20, 186], [226, 276]], 1, 4),
    tall: draw(TALL_X, [[-150, 290], [-20, 250], [100, 280], [250, 236], [380, 270], [600, 240]], 350, 689, [[240, 700], [206, 610], [206, 530], [250, 466], [360, 426], [600, 408]], [[-60, 700], [-30, 590], [30, 490], [120, 422], [270, 378], [600, 356]], [[150, 420, 1.2], [412, 370, 0.7]], [326, 422, 90], [326, 646, 1.3], [[60, 362, 1]], [[20, 440], [390, 510], [240, 664]], 1.6, 6.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/143-1-corinthians-part-1': apollosWatered,
  'new/144-1-corinthians-part-2': oneIsHungry,
  'new/147-2-corinthians': clayVessel,
  'new/135-galatians-part-1': heDrewBack,
  'new/136-galatians-part-2': nineFruits,
  'new/137-1-thessalonians': sentAwayByNight,
  'new/138-2-timothy': cloakAndBooks,
  'new/139-hebrews-part-1': anchorHolds,
  'new/140-hebrews-part-2': firstTent,
  'new/141-hebrews-part-3': layAsideTheWeight,
};
/** The pictures of 1 and 2 Corinthians, Galatians, 1 Thessalonians, 2 Timothy and Hebrews for new believers, by lesson id. */
export const NEW_LETTERS_3 = slimmed(DRAWN);

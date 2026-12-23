// The opening pictures of the path for new believers (new), units "gospel" (Mark) and "john". The rules are at the top of openings.ts.
// Jesus is not drawn. Nobody here walks in front of a crowd, nobody is followed or chased, and no picture answers a question of its lesson.
import { type P } from './pen.ts';
import { box, corner, line, move, ring, shape, slab, strokes, thread, tufts, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, tree } from './openings13.ts';
import { face, far, folds, on, palm, reach, soft, stands, strides, type At, type Side } from './openings19.ts';
import { OPEN, TALL_X, WIDE_X, hat, house, veil, wound } from './openings22.ts';
import { kneels } from './openings23.ts';

/** An open hand that is held out low, on an arm that hangs a little. */
export const gives = (a: At, dir: Side, up = 0) => palm(a, dir, [[2.8, -14.4], [5.2, -11 - up * 0.4], [8.6, -11.6 - up]], OPEN.map(([p, q]): P => [p, q - up]), 2.1);
/** An arm at the side with the hand at the belt. */
export const rest = (a: At, dir: Side) => reach(a, dir, [[2.8, -14.4], [4.2, -10.6], [1.8, -8.8]], 2.1);
/** An arm with the hand before the chest, as someone does who listens. */
export const chest = (a: At, dir: Side) => reach(a, dir, [[2.8, -14.4], [4.5, -11.4], [3.4, -9.8], [0.6, -11.2]], 2.1);
/** A staff in the hand on the side dir, with the arm that holds it. */
const leans = (a: At, dir: Side) => strokes([on(a, dir)([[8, -19], [7.6, 0]])], Math.max(2, a[2] / 34)) + reach(a, dir, [[2.8, -14.4], [5, -10.6], [7.8, -12.6]], 2.1);
/** An earthen jar with two handles, about 40 units high. */
export const jar = (x: number, y: number, s: number, cls = 'ochre') => strokes([[[-8, -36], [-15, -33], [-13, -24]], [[8, -36], [15, -33], [13, -24]]].map((o) => move(o as P[], x, y, s)), 2.4 * s) + soft(move([[-7, 0], [-14, -11], [-14.6, -22], [-8, -31], [-6, -35], [-8.6, -40], [8.6, -40], [6, -35], [8, -31], [14.6, -22], [14, -11], [7, 0]], x, y, s), cls, 1.9, 5);

// ---------- Mark 5: the man who was ill comes home in clean clothes, a woman holds out her arms to him before the house, a friend stands behind her, and far out on the lake a boat sails away; the thread is the line on which the washing hangs ----------
const homeToHisFriends = (): Opening => {
  const boat = (x: number, y: number, s: number) => line(move([[2, -8], [2, -50]], x, y, s), 2.6 * s) + soft(move([[5, -47], [20, -32], [26, -14], ...corner(5, -13)], x, y, s), 'paper', 1.5, 5) + soft(move([[-26, -10], [0, -7], [28, -11], [20, 1], [-18, 1]], x, y, s), 'ochre', 1.6, 6);
  const tunic = (x: number, y: number, s: number, cls: string) => slab(move([[-25, 1], [-25, 14], [-12, 16], [-15, 56], [15, 56], [12, 16], [25, 14], [25, 1], [5, 0], [0, 5], [-5, 0]], x, y, s), cls, 1.7);
  const draw = ([L, R]: [number, number], hills: P[], lake: number, shore: P[], bottom: number, ship: [number, number, number], trail: [P[], P[]], home: [number, number, number, number], door: [number, number, number], cord: P[], wash: [number, number, number, string][], [man, a, b]: [At, At, At], grass: [number, number][], k: number, w: number) => {
    return [flat('day', L, R, -140, lake + 4), far('water', hills, lake + 8), far('deep', [[L, lake], [(L + R) / 2, lake + 0.6], [R, lake]], bottom), folds([[0.02, 0.4], [0.2, 0.62], [0.34, 0.3], [0.5, 0.56]].map(([p, q]): P[] => { const x = p * 420 * Math.sqrt(k); const y = lake + (shore[1][1] - lake) * q; return [[x, y], [x + 26 * k, y]]; }), 1.4), boat(...ship), far('ochre', shore, bottom), path('paper', ...trail),
      house(...home, 'shade'), slab(box(door[0], home[1], door[1], door[2]), 'deeper', 1.8), ...[cord[0], cord[2]].filter(([x]) => x < home[0] - 6).map(([x, y]) => line([[x, y - 5 * k], [x, shore[2][1] + 6 * k]], 4.4 * k)), ...wash.map((o) => tunic(...o)), thread(cord, { w, taper: 0 }), tufts(grass, k),
      strides(man, 1, 'ochre', 0.8), rest(man, 1), reach(man, 1, [[2.8, -14.4], [5.2, -11.2], [8.4, -12]], 2.1), stands(b, 'shade', -0.2), wound(b, 'water', -0.2), rest(b, 1), chest(b, -1), stands(a, 'deeper', -0.5), veil(a, 'paper', 1, -0.6), reach(a, -1, [[2, -13.6], [5, -9.8], [8.4, -9.8]], 2.1), reach(a, -1, [[2.8, -14.6], [5.8, -12.4], [9.2, -14]], 2.1)].join(''); };
  return {
    ref: 'Mark 5:18-20',
    wide: draw(WIDE_X, [[-130, 116], [-20, 96], [80, 112], [190, 92], [300, 108], [520, 98]], 126, [[-130, 180], [40, 174], [170, 182], [520, 176]], 289, [40, 152, 0.8], [[[-130, 246], [60, 240], [180, 222], [292, 214]], [[-130, 300], [120, 298], [280, 274], [342, 214]]], [268, 214, 180, 118], [292, 50, 84], [[134, 112], [168, 117], [202, 112]], [[168, 116, 0.86, 'glow']], [[88, 268, 140], [250, 268, 138], [326, 262, 134]], [[24, 214], [150, 204], [370, 270]], 1, 3.4),
    tall: draw(TALL_X, [[-150, 318], [-20, 284], [90, 310], [220, 278], [350, 302], [600, 288]], 336, [[-150, 446], [40, 436], [200, 450], [600, 440]], 689, [84, 396, 1.4], [[[-150, 590], [60, 580], [200, 540], [320, 504]], [[-150, 720], [180, 716], [330, 640], [392, 504]]], [286, 504, 200, 196], [326, 68, 140], [[172, 330], [226, 340], [286, 328]], [[206, 337, 1.22, 'glow'], [256, 337, 1.02, 'paper']], [[88, 656, 206], [284, 656, 200], [390, 640, 194]], [[40, 500], [160, 520], [420, 670]], 1.6, 4.8),
  };
};

// ---------- Mark 10: the disciples walk in twos up the long road to Jerusalem, with wide gaps between them; the thread is the handle of the basket with their food ----------
const onTheWayUp = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], rise: P[], ground: P[], bottom: number, [cx, cy, cs]: [number, number, number], upper: [P[], P[]], lower: [P[], P[]], pairs: [At, At][], trees: [number, number, number][], grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, cx, cy, cs); const [[a, b], [c, d], [e, f]] = pairs; const [hx, hy] = on(a, -1)([[5.6, -8.4]])[0]; const s = a[2] / 124;
    return [flat('day', L, R, -140, hills[0][1] + 40), far('water', hills, bottom), slab(put([[-46, 6], [-46, -28], [-34, -28], [-34, -22], [-14, -22], [-14, -52], [-9, -52], [-9, -58], [15, -58], [15, -52], [20, -52], [20, -22], [38, -22], [38, -36], [52, -36], [52, 6]]), 'paper', 1.8), slab(put([[-4, 6], [-4, -8], [2, -14], [8, -8], [8, 6]]), 'deeper', 1.5), folds([[-40, -14], [24, -10], [-26, -12], [-4, -40], [6, -32]].map(([p, q]) => put([[p, q], [p + 7, q]])), 1.3), far('deep', rise, bottom), path('paper', ...upper), far('ochre', ground, bottom), path('paper', ...lower), ...trees.map(([x, y, s], i) => tree(x, y, s, i + 2)), tufts(grass, k),
      strides(f, 1, 'shade', 0.7), rest(f, 1), strides(e, 1, 'deeper', 0.7), wound(e, 'paper', 0.8), rest(e, 1),
      strides(d, 1, 'glow', 0.7), wound(d, 'deeper', 0.8), rest(d, 1), strides(c, 1, 'water', 0.7), chest(c, 1),
      // One short stick with a round end.
      line(on(b)([[7.2, -9.6], [7.8, 0]]), 5 * s), strides(b, 1, 'shade', 0.7), wound(b, 'ochre', 0.8), reach(b, 1, [[2.8, -14.2], [4.8, -10.8], [7.2, -10]], 2.1),
      strides(a, 1, 'deeper', 0.7), rest(a, 1), thread(move([[-15, 17], [-13, 6], [-6, 0], [6, 0], [13, 6], [15, 17]], hx, hy, s), { w, taper: 0 }), soft(move([...corner(-19, 16), ...corner(19, 16), [15, 32], [0, 34], [-15, 32]], hx, hy, s), 'glow', 1.8, 6), folds([move([[-17, 24], [0, 26], [17, 24]], hx, hy, s), ...[-7, 7].map((u) => move([[u, 17], [u * 0.8, 33]], hx, hy, s))], 1.4), reach(a, -1, [[2.8, -14.2], [4.6, -11], [5.6, -8.4]], 2.1)].join(''); };
  return {
    ref: 'Mark 10:32',
    wide: draw(WIDE_X, [[-130, 124], [0, 110], [130, 116], [250, 86], [340, 70], [520, 84]], [[-130, 166], [40, 160], [170, 146], [280, 116], [400, 122], [520, 112]], [[-130, 214], [40, 206], [180, 186], [310, 158], [400, 150], [520, 146]], 289, [330, 82, 1.02], [[[334, 156], [308, 142], [318, 128], [326, 118]], [[364, 154], [334, 142], [338, 128], [342, 118]]], [[[-130, 262], [40, 250], [160, 224], [262, 190], [334, 154]], [[-130, 306], [110, 296], [220, 258], [316, 214], [364, 153]]], [[[60, 278, 120], [114, 272, 118]], [[194, 246, 92], [232, 238, 90]], [[288, 208, 66], [314, 200, 65]]], [[26, 162, 0.36], [352, 278, 0.6]], [[250, 280], [306, 262], [376, 200]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 300], [0, 280], [140, 288], [260, 230], [360, 200], [600, 226]], [[-150, 400], [40, 388], [180, 360], [310, 296], [440, 306], [600, 290]], [[-150, 500], [40, 488], [200, 462], [340, 424], [600, 400]], 689, [346, 226, 1.4], [[[366, 420], [300, 390], [310, 340], [334, 296]], [[404, 416], [348, 384], [342, 342], [356, 296]]], [[[-150, 640], [60, 610], [200, 560], [310, 490], [366, 418]], [[-150, 730], [180, 710], [330, 610], [428, 510], [408, 414]]], [[[84, 664, 184], [164, 652, 180]], [[264, 574, 136], [318, 560, 134]], [[364, 484, 94], [400, 472, 92]]], [[52, 402, 0.7], [408, 680, 0.8]], [[330, 666], [440, 560], [30, 540]], 1.6, 5),
  };
};

// ---------- Mark 13: at the foot of the temple wall one of the disciples, very small, points up at the huge stones; the thread is the plumb line of the builders, which hangs along the wall ----------
const whatStones = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], homes: [number, number, number, number, string][], floor: number, bottom: number, wall: number, [bw, bh]: [number, number], steps: P[], beam: [number, number], drop: number, folk: At[], k: number, w: number) => { const [a, b, c] = folk; const rows = Math.ceil((floor + 140) / bh); const cols = Math.ceil((R - wall) / bw) + 1;
    const spots = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j): [number, number, number, number, number] => { const x = wall + (j - (i % 2) * 0.5) * bw; return [Math.max(wall, x), Math.min(R, x + bw), floor - i * bh, i, j]; })).flat().filter(([p, q]) => q - p > 4);
    return [flat('day', L, R, -140, floor), far('water', hills, floor + 4), ...homes.map((o) => house(...o)), far('ochre', [[L, floor], [(L + R) / 2, floor + 0.6], [R, floor]], bottom), slab([[wall, floor], [wall, -140], [R, -140], [R, floor]], 'glow', 2.2),
      ...spots.filter(([, , , i, j]) => (i * 5 + j * 3) % 4 < 2).map(([p, q, y, i, j]) => shape(`wash ${(i + j) % 3 ? 'paper' : 'shade'}`, [[p, y], [p, y - bh], [q, y - bh], [q, y]], false)),
      folds([...Array.from({ length: rows }, (_, i): P[] => [[wall, floor - i * bh], [(wall + R) / 2, floor - i * bh + 1], [R, floor - i * bh]]), ...spots.filter(([p]) => p > wall + 2).map(([p, , y]): P[] => [[p, y - 1], [p + 0.8, y - bh + 1]])], 2 * Math.sqrt(k)),
      // Every stone has a smooth margin; one corner of it is enough.
      folds(spots.filter(([p, q]) => q - p > bw * 0.7).map(([p, , y]): P[] => [[p + 7 * k, y - bh * 0.4], ...corner(p + 7 * k, y - bh + 7 * k), [p + bw * 0.5, y - bh + 7 * k]]), 1.1),
      slab(steps, 'shade', 1.9), slab(box(beam[0], beam[1], 44 * k, 8 * k), 'ochre', 1.9), thread([[beam[0] + 34 * k, beam[1] - 3 * k], [beam[0] + 34.4 * k, (beam[1] + drop) / 2], [beam[0] + 34 * k, drop]], { w: w * 0.7, taper: 0 }), slab(move([[-7, 0], [7, 0], [7, 9], [0, 22], [-7, 9]], beam[0] + 34 * k, drop, k), 'deeper', 1.8),
      stands(b, 'shade'), wound(b, 'ochre'), rest(b, 1), rest(b, -1), stands(c, 'water', -0.2), rest(c, 1), rest(c, -1), stands(a, 'deeper', 0.3), wound(a, 'paper', 0.5), rest(a, -1), palm(a, 1, [[2.8, -14.8], [6.4, -17.4], [9.4, -21.6]], [[8.6, -21.2], [9, -23], [12, -26.2], [12.8, -25.6], [11, -22.4], [10, -20.6]], 2.1)].join(''); };
  return {
    ref: 'Mark 13:1',
    wide: draw(WIDE_X, [[-130, 146], [-40, 130], [30, 142], [110, 128]], [[-30, 226, 34, 34, 'shade'], [12, 226, 38, 46, 'paper']], 226, 289, 78, [92, 56], [[78, 240], [78, 226], [520, 226], [520, 240]], [288, 34], 146, [[152, 272, 74], [198, 274, 72], [234, 272, 70]], 1, 3.4),
    tall: draw(TALL_X, [[-150, 446], [-40, 420], [40, 440], [130, 416]], [[-54, 566, 56, 52, 'shade'], [14, 566, 56, 74, 'paper']], 566, 689, 100, [136, 90], [[100, 588], [100, 566], [600, 566], [600, 588]], [312, 150], 400, [[180, 654, 118], [250, 656, 114], [308, 654, 112]], 1.6, 5),
  };
};

// ---------- Mark 14: in a street in Jerusalem two disciples meet the man with the jar of water, and he shows them the open door of a house with a large upper room; the thread is the border of the rug that airs at the upper window ----------
const theManWithTheJar = (): Opening => {
  const draw = ([L, R]: [number, number], back: P[], homes: [number, number, number, number, string][], floor: number, bottom: number, [hx, ht]: [number, number], door: [number, number, number], win: [number, number, number, number], [man, a, b]: [At, At, At], trail: [P[], P[]], lift: number, k: number, w: number) => { const [wx, wy, ww, wh] = win; const s = man[2] / 24; const [jx, jy] = on(man)([[-6.4, -14.6]])[0];
    return [flat('day', L, R, -140, floor), far('water', back, floor + 4), ...homes.map((o) => house(...o)), far('ochre', [[L, floor], [(L + R) / 2, floor + 0.6], [R, floor]], bottom), path('paper', ...trail), slab([[hx, floor], [hx, ht], [R, ht], [R, floor]], 'paper', 2.1), slab([[hx - 5 * k, ht + 1], [hx - 5 * k, ht - 9 * k], [R, ht - 9 * k], [R, ht + 1]], 'shade', 1.9), folds([[0.06, 0.62], [0.2, 0.86], [0.9, 0.3], [0.62, 0.12], [0.44, 0.56]].map(([p, q]): P[] => { const x = hx + p * (420 * Math.sqrt(k) - hx); const y = ht + q * (floor - ht); return [[x, y], [x + 14 * k, y]]; }), 1.4),
      ...[wx, wx + ww * 1.7].map((x) => slab(box(x, wy, ww, wh), 'deeper', 1.9)), slab([[wx - 4 * k, wy], [wx - 4 * k, wy - 6 * k], [wx + ww * 2.7 + 4 * k, wy - 6 * k], [wx + ww * 2.7 + 4 * k, wy]], 'shade', 1.7), slab([[wx + 3 * k, wy - 7 * k], [wx + ww - 3 * k, wy - 7 * k], [wx + ww - 4 * k, wy + 28 * k], [wx + 4 * k, wy + 28 * k]], 'water', 1.8), thread([[wx + 4 * k, wy + 21 * k], [wx + ww * 0.5, wy + 22.6 * k], [wx + ww - 4 * k, wy + 21 * k]], { w, taper: 0 }),
      slab([[door[0] - 7 * k, floor], [door[0] - 7 * k, floor - door[2] - 7 * k], [door[0] + door[1] + 7 * k, floor - door[2] - 7 * k], [door[0] + door[1] + 7 * k, floor]], 'ochre', 1.8), slab(box(door[0], floor, door[1], door[2]), 'glow', 1.8), slab([[door[0] + door[1], floor], [door[0] + door[1], floor - door[2]], [door[0] + door[1] - 14 * k, floor - door[2] + 7 * k], [door[0] + door[1] - 14 * k, floor - 5 * k]], 'ochre', 1.6),
      `<g data-c="disciple">${stands(a, 'shade', 0.2)}</g>`, wound(a, 'ochre', 0.4), rest(a, -1), rest(a, 1), `<g data-c="disciple">${stands(b, 'glow', 0.3)}</g>`, rest(b, -1), chest(b, 1),
      stands(man, 'deeper', 0.2), wound(man, 'glow', 0.4), jar(jx, jy, s * 0.24), reach(man, -1, [[2.8, -14], [8.4, -10.6], [9.4, -16.8]], 2.1), gives(man, 1, lift)].join(''); };
  return {
    ref: 'Mark 14:13-15',
    wide: draw(WIDE_X, [[-130, 130], [-20, 116], [80, 128], [200, 112]], [[-20, 214, 74, 92, 'shade'], [70, 214, 62, 70, 'glow']], 214, 289, [176, 18], [300, 46, 94], [222, 88, 34, 44], [[244, 268, 142], [48, 268, 138], [112, 270, 140]], [[[-130, 228], [60, 224], [220, 222], [298, 215]], [[-130, 300], [160, 300], [310, 262], [350, 215]]], 0.8, 1, 3.6),
    tall: draw(TALL_X, [[-150, 330], [-20, 300], [90, 322], [240, 296]], [[-60, 490, 110, 170, 'shade'], [68, 490, 92, 124, 'glow']], 490, 689, [196, 150], [336, 74, 156], [246, 276, 52, 74], [[290, 642, 212], [58, 640, 202], [150, 648, 206]], [[[-150, 540], [60, 530], [250, 510], [332, 492]], [[-150, 720], [260, 716], [400, 610], [416, 492]]], 6, 1.6, 5),
  };
};

// ---------- John 4: the jar still stands right by the well, and the woman has gone up to the houses of her town, where she tells two of the people about it and points back along the path; the thread is the painted band round the jar ----------
const theJarLeftBehind = (): Opening => {
  const well = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, s); return soft(put([...corner(-40, -26), [-38, 0], [-20, 9], [0, 11], [20, 9], [38, 0], ...corner(40, -26)]), 'shade', 2, 6) + folds([put([[-39, -12], [0, -2], [39, -12]]), put([[-14, -14], [-14, -3]]), put([[14, -14], [14, -3]]), put([[-26, -6], [-25, 6]]), put([[2, -1], [2, 10]]), put([[27, -7], [26, 6]])], 1.5) + soft(ring(...put([[0, -26]])[0], 40 * s, 13 * s, 16), 'paper', 2, 6) + soft(ring(...put([[0, -25]])[0], 26 * s, 7.6 * s, 14), 'deeper', 1.7, 6); };
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, homes: [number, number, number, number, string][], doors: [number, number, number, number][], trail: [P[], P[]], spring: [number, number, number], pot: [number, number, number], [woman, a, b]: [At, At, At], trees: [number, number, number][], grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, ...pot);
    return [flat('day', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), far('ochre', ground, bottom), ...homes.map((o) => house(...o)), ...doors.map((o) => slab(box(...o), 'deeper', 1.7)), path('paper', ...trail), ...trees.map(([x, y, s], i) => tree(x, y, s, i + 4)), tufts(grass, k), well(...spring), jar(...pot), thread(put([[-13.6, -20], [0, -17.4], [13.6, -20]]), { w, taper: 0 }),
      stands(b, 'shade', -0.2), veil(b, 'ochre', 1, -0.2), rest(b, 1), rest(b, -1), stands(a, 'deeper', -0.3), wound(a, 'paper', -0.3), rest(a, 1), chest(a, -1), stands(woman, 'glow', 0.2), veil(woman, 'water', -1, 0.2), rest(woman, 1), gives(woman, -1, 1)].join(''); };
  return {
    ref: 'John 4:28-30',
    wide: draw(WIDE_X, [[-130, 108], [-10, 78], [90, 98], [210, 66], [320, 90], [520, 78]], [[-130, 156], [60, 150], [220, 154], [520, 146]], 289, [[222, 178, 48, 62, 'paper'], [280, 182, 58, 86, 'glow'], [348, 178, 60, 66, 'shade']], [[234, 178, 16, 32], [322, 182, 14, 36]], [[[136, 256], [180, 234], [222, 220], [262, 180]], [[140, 276], [200, 260], [262, 248], [340, 246], [386, 230], [394, 180]]], [60, 252, 1.16], [124, 268, 1.14], [[252, 236, 104], [310, 238, 106], [354, 232, 100]], [[40, 168, 0.62], [150, 162, 0.46]], [[20, 284], [210, 286], [368, 276], [108, 196]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 306], [-10, 250], [110, 284], [250, 236], [380, 276], [600, 254]], [[-150, 400], [60, 390], [240, 400], [600, 386]], 689, [[190, 426, 76, 96, 'paper'], [280, 432, 88, 132, 'glow'], [382, 424, 80, 98, 'shade']], [[208, 426, 26, 50], [340, 432, 24, 58]], [[[204, 618], [226, 570], [238, 500], [256, 430]], [[212, 660], [268, 602], [312, 560], [404, 552], [440, 504], [434, 424]]], [96, 626, 1.7], [190, 652, 1.72], [[262, 530, 150], [344, 534, 154], [408, 522, 144]], [[54, 424, 1], [142, 412, 0.7]], [[30, 684], [330, 676], [120, 510]], 1.6, 5.4),
  };
};

// ---------- John 6: on the trampled grass by the lake disciples gather what is left of the bread into twelve baskets, and two carry a full one between them; the thread is the cord by which they carry it ----------
const nothingIsLost = (): Opening => {
  /** Half a loaf: a round crust, and the light torn side. */
  const torn = (x: number, y: number, s: number, dir: Side = 1) => slab(move([[6, -13], [11, -11], [16, -5], [13, 1], [4, 2]], x, y, dir * s, s), 'paper', 1.5) + slab(move([[-14, 1], [-15, -5], [-11, -11], [-3, -14], [6, -13], [3, -9], [8, -6], [3, -3], [7, 2]], x, y, dir * s, s), 'ochre', 1.6);
  const basket = (x: number, y: number, s: number) => (s < 0.9 ? soft(move([[-18, -19], [-14, -27], [-6, -26], [0, -32], [7, -26], [14, -27], [18, -19]], x, y, s), 'glow', 1.4, 5) : [-10, 10].map((a) => soft(ring(x + a * s, y - 21 * s, 10 * s, 7 * s, 9), 'ochre', 1.4, 6)).join('') + torn(x, y - 25 * s, s)) + `<g data-c="basket">${soft(move([...corner(-22, -20), ...corner(22, -20), [17, 0], [0, 2], [-17, 0]], x, y, s), 'shade', 1.7, 7)}</g>` + folds([move([[-20, -10], [0, -8], [20, -10]], x, y, s), ...(s < 0.9 ? [] : [-8, 8]).map((a) => move([[a, -19], [a * 0.8, 0]], x, y, s))], 1.2);
  const draw = ([L, R]: [number, number], hills: P[], lake: number, grass: P[], bottom: number, full: [number, number, number][], near: [number, number, number][], [ka, kb, a, b]: [At, At, At, At], big: [number, number, number], left: [number, number, number][], blades: [number, number][], k: number, w: number) => { const [bx, by, bs] = big; const [ha] = on(a, 1)([[7.6, -10.4]]); const [hb] = on(b, -1)([[7.6, -10.4]]);
    return [flat('day', L, R, -140, lake + 4), far('water', hills, lake + 8), far('deeper', [[L, lake], [(L + R) / 2, lake + 0.6], [R, lake]], bottom), far('ochre', grass, bottom), ...full.map((o) => basket(...o)), tufts(blades, k * 0.8),,
      strides(b, 1, 'deeper', 0.4), wound(b, 'glow', 0.5), strides(a, 1, 'water', 0.4), wound(a, 'paper', 0.5), basket(bx, by, bs), thread([ha, [bx - 21 * bs, by - 19 * bs]], { w, taper: 0 }), thread([hb, [bx + 21 * bs, by - 19 * bs]], { w, taper: 0 }), reach(a, 1, [[2.6, -14.4], [5, -11], [7.6, -10.4]], 2.1), reach(b, -1, [[2.6, -14.4], [5, -11], [7.6, -10.4]], 2.1),
      ...left.map(([x, y, s], i) => torn(x, y, s, i % 2 ? 1 : -1)), kneels(ka, 'glow'), wound(ka, 'deeper', 1.4, 0.4), kneels(kb, 'shade', -1), veil(kb, 'ochre', 1, -1.3, -20.4), ...near.map((o) => basket(...o)), ...([[ka, 1], [kb, -1]] as [At, Side][]).map(([p, dir]) => reach(p, dir, [[2.4, -13.8], [6, -10], [10, -8.8]], 2.1))].join(''); };
  return {
    ref: 'John 6:12-13',
    wide: draw(WIDE_X, [[-130, 110], [0, 92], [120, 108], [240, 86], [360, 104], [520, 92]], 120, [[-130, 158], [60, 152], [220, 158], [520, 150]], 289, [[18, 170, 0.56], [18, 196, 0.6], [107, 170, 0.56], [107, 196, 0.6], [189, 172, 0.56], [217, 172, 0.56], [290, 170, 0.56], [290, 196, 0.6], [372, 184, 0.6]], [[118, 276, 0.9], [276, 280, 0.9]], [[60, 270, 126], [332, 274, 120], [152, 246, 118], [252, 244, 118]], [202, 244, 1.02], [[156, 284, 1], [240, 284, 1], [198, 276, 1]], [[12, 224], [378, 222], [120, 226]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 270], [0, 238], [130, 264], [270, 230], [400, 258], [600, 240]], 290, [[-150, 372], [60, 362], [240, 372], [600, 360]], 689, [[28, 408, 0.84], [80, 408, 0.84], [28, 450, 0.88], [80, 450, 0.88], [204, 408, 0.84], [250, 408, 0.84], [360, 408, 0.84], [416, 408, 0.84], [410, 452, 0.88]], [[176, 654, 1.36], [286, 660, 1.36]], [[92, 646, 188], [364, 652, 178], [150, 546, 176], [302, 544, 176]], [226, 542, 1.54], [[230, 676, 1.5], [232, 624, 1.4], [346, 678, 1.4]], [[24, 490], [410, 500], [226, 590]], 1.6, 5),
  };
};

// ---------- John 12: at the feast, in the court of the temple, two Greeks in travelling cloaks speak to Philip, and Andrew stands beside him; the thread ties the water gourd to the staff of one of them ----------
const theGreeksAsk = (): Opening => {
  const cloak = (a: At, cls: string) => soft(on(a)([[-3.4, -15.6], [-0.6, -17], [2.6, -15.4], [0.8, -10], [-1.4, -4.6], [-4.8, -3], [-5.6, -7], [-4.6, -11.6]]), cls, 1.8, 6);
  const draw = ([L, R]: [number, number], hills: P[], floor: number, bottom: number, beam: number, posts: number[], pw: number, away: [At, string][], [g, h, p, q]: [At, At, At, At], k: number, w: number) => { const [sx, sy] = on(g, -1)([[7.8, -18.6]])[0]; const s = g[2] / 140;
    return [flat('day', L, R, -140, floor), far('water', hills, floor + 4), far('glow', [[L, floor], [(L + R) / 2, floor + 0.6], [R, floor]], bottom), folds([0.3, 0.62].map((e): P[] => [[L, floor + (bottom - floor) * e], [(L + R) / 2, floor + (bottom - floor) * e + 1], [R, floor + (bottom - floor) * e]]), 1.1), ...away.map(([a, cls], i) => soft(on(a)([[-4.8, 0], [-4, -9], [-3, -15.6], [0, -17.6], [3, -15.6], [4, -9], [5, 0]]), cls, 1.7, 7) + face(a, 0.2, -20.6) + (i % 2 ? '' : wound(a, 'ochre'))),
      ...posts.map((x) => slab([[x, floor + 3 * k], [x + 1.6 * k, beam], [x + pw - 1.6 * k, beam], [x + pw, floor + 3 * k]], 'paper', 1.9) + slab(box(x - 4 * k, floor + 7 * k, pw + 8 * k, 8 * k), 'shade', 1.7) + slab(box(x - 5 * k, beam + 5 * k, pw + 10 * k, 9 * k), 'shade', 1.7)), slab([[L, beam], [L, beam - 26 * k], [R, beam - 26 * k], [R, beam]], 'ochre', 2), folds([[[L, beam - 9 * k], [0, beam - 9 * k], [R, beam - 9 * k]]], 1.3),
      stands(g, 'water', 0.2), cloak(g, 'ochre'), hat(g, 1), leans(g, -1), thread([[sx, sy + 3 * s], [sx - 7 * s, sy + 12 * s], [sx - 9 * s, sy + 24 * s]], { w, taper: 0 }), soft(move([[-3, 0], [3, 0], [4, 7], [10, 16], [9, 27], [0, 32], [-9, 27], [-10, 16], [-4, 7]], sx - 9 * s, sy + 23 * s, s), 'ochre', 1.7, 5), rest(g, 1),
      stands(h, 'shade', 0.3), cloak(h, 'deeper'), hat(h, 1), rest(h, -1), gives(h, 1), stands(q, 'water', -0.2), wound(q, 'ochre', -0.2), rest(q, 1), rest(q, -1), stands(p, 'ochre', -0.3), wound(p, 'paper', -0.3), rest(p, 1), chest(p, -1)].join(''); };
  return {
    ref: 'John 12:20-21',
    wide: draw(WIDE_X, [[-130, 140], [0, 120], [130, 136], [260, 116], [520, 128]], 206, 289, 44, [-26, 188, 402], 20, [[[350, 220, 66], 'deeper'], [[374, 224, 70], 'glow']], [[76, 270, 138], [142, 272, 140], [250, 272, 140], [314, 268, 138]], 1, 3.4),
    tall: draw(TALL_X, [[-150, 330], [0, 300], [140, 324], [300, 290], [600, 312]], 474, 689, 170, [-20, 112, 244, 376], 32, [[[166, 500, 112], 'deeper'], [[204, 504, 116], 'glow'], [[300, 500, 112], 'shade'], [[340, 504, 110], 'deeper'], [[66, 500, 110], 'glow']], [[102, 652, 184], [180, 660, 186], [334, 660, 188], [406, 650, 178]], 1.6, 4.8),
  };
};

// ---------- John 20: at daybreak two disciples run through a garden to the tomb, one well ahead, and the stone is aside; the thread is the first light along the hills ----------
const theyBothRan = (): Opening => {
  const runs = (a: At, cls: string) => { const put = on(a); return strokes([put([[-1.6, -6], [-6.4, -4], [-9.4, -6.4]]), put([[2, -6], [6.4, -5.4], [6.6, -1], [8.8, -0.8]])], a[2] / 12) + soft(put([[-6.4, -5.4], [-4, -10.4], [-1.8, -15.8], [1.6, -18], [4.8, -16.2], [5.2, -10.4], [6.2, -5.2], [0, -3.6]]), cls, 2) + folds([put([[-1, -10], [-3.2, -5.6]]), put([[2.4, -10], [3.4, -5.4]])], 1.3) + face(a, 4.2, -20.9); };
  const arms = (a: At) => reach(a, 1, [[0, -14.6], [-3.2, -11.4], [-6.4, -12.8]], 2) + reach(a, 1, [[3.2, -14.4], [6, -11], [9.4, -13]], 2.1);
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, homes: [number, number, number, number, string][], cliff: P[], mouth: [number, number, number, number], stone: [number, number, number], trail: [P[], P[]], [first, second]: [At, At], trees: [number, number, number][], grass: [number, number][], k: number, w: number) => { const [mx, my, mw, mh] = mouth; const [sx, sy, sr] = stone;
    return [flat('glow', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), thread(hills, { w: w * 0.8, taper: 0 }), far('ochre', ground, bottom), ...homes.map((o) => house(...o)), ...trees.map(([x, y, s], i) => tree(x, y, s, i + 3)), soft(cliff, 'shade', 2.2), folds(cliff.slice(1, 5).map(([x, y], i): P[] => [[x + 16 * k, y + (18 + i * 5) * k], [x + (30 + i * 5) * k, y + (15 + i * 5) * k]]), 1.5), path('paper', ...trail),
      soft([...corner(mx, my), [mx, my - mh * 0.6], [mx + mw * 0.24, my - mh * 0.92], [mx + mw * 0.5, my - mh], [mx + mw * 0.76, my - mh * 0.92], [mx + mw, my - mh * 0.6], ...corner(mx + mw, my)], 'deeper', 2.1, 6), soft(ring(sx, sy, sr * 0.94, sr, 16), 'paper', 2.2, 6), folds([[[sx - sr * 0.4, sy - sr * 0.4], [sx - sr * 0.1, sy - sr * 0.5]], [[sx + sr * 0.1, sy + sr * 0.4], [sx + sr * 0.4, sy + sr * 0.3]]], 1.5), tufts(grass, k),
      `<g data-c="runner">${runs(second, 'deeper')}</g>`, wound(second, 'ochre', 4, -0.3), arms(second), `<g data-c="runner">${runs(first, 'water')}</g>`, arms(first)].join(''); };
  return {
    ref: 'John 20:3-4',
    wide: draw(WIDE_X, [[-130, 130], [-10, 112], [100, 126], [210, 104], [330, 118], [520, 106]], [[-130, 176], [60, 170], [220, 176], [520, 170]], 289, [[-20, 178, 34, 34, 'shade'], [22, 177, 40, 46, 'paper']], [[270, 222], [264, 150], [288, 104], [336, 82], [400, 74], [520, 60], [520, 230], [390, 232]], [298, 222, 44, 76], [366, 194, 34], [[[-130, 236], [80, 232], [220, 226], [300, 222]], [[-130, 292], [120, 288], [270, 270], [344, 223]]], [[222, 260, 120], [66, 272, 130]], [[146, 180, 0.56], [178, 175, 0.38]], [[24, 214], [176, 208], [360, 262], [150, 284]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 310], [-10, 278], [110, 302], [230, 266], [360, 290], [600, 270]], [[-150, 424], [60, 414], [240, 424], [600, 412]], 689, [[-20, 428, 52, 54, 'shade'], [44, 426, 62, 76, 'paper']], [[292, 500], [282, 390], [306, 306], [356, 258], [440, 240], [600, 220], [600, 520], [430, 516]], [312, 500, 62, 118], [412, 458, 48], [[[-150, 640], [40, 610], [180, 550], [300, 502]], [[-150, 720], [140, 716], [310, 620], [366, 502]]], [[238, 562, 150], [82, 668, 186]], [[168, 436, 0.96], [128, 426, 0.7]], [[40, 520], [400, 580], [300, 680], [200, 500]], 1.6, 5),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/21-mark-1-who-is-this': homeToHisFriends,
  'new/22-mark-2-the-way-of-the-cross': onTheWayUp,
  'new/23-mark-3-jerusalem': whatStones,
  'new/24-mark-4-cross-and-empty-tomb': theManWithTheJar,
  'new/111-john-part-1': theJarLeftBehind,
  'new/112-john-part-2': nothingIsLost,
  'new/113-john-part-3': theGreeksAsk,
  'new/114-john-part-4': theyBothRan,
};
export const NEW_GOSPELS = slimmed(DRAWN);

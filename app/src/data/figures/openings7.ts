// The opening pictures on the life of Jesus, from his birth to the widow of Nain. The rules are at the
// top of openings.ts. Jesus is drawn like everyone else, or the picture shows only the others and the thread.
import { curve, dot, type P } from './pen.ts';
import { star } from './motifs.ts';
import { arm, blot, corner, crowd, edges, field, head, ink, line, move, n1, person, ring, rnd, shape, strokes, thread, town, tufts, turn, type Opening } from './openings-kit.ts';

/** A box from its lower left corner. */
const box = (x: number, y: number, a: number, b: number): P[] => [[x, y], [x + 0.6, y - b], [x + a, y - b - 0.8], [x + a, y]];
/** Something solid: paper under the colour, so that no line shows through. */
const solid = (o: P[], cls: string, w = 1.9, smooth = false) => shape('wash paper', o, smooth) + shape(`wash ${cls}`, o, smooth) + (smooth ? ink(o, { w, closed: true }) : edges(o, w));
const flat = (cls: string, x0: number, x1: number, y0: number, y1: number) => shape(`wash ${cls}`, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], false);
/** Someone with a cloth over the head. */
const veiled = (x: number, y: number, h: number, lean = 0) => { const s = h / 24; return person(x, y, h, lean) + blot(move([[-3.5 + lean, -20], [-2.6 + lean, -23.6], [lean, -24.8], [2.6 + lean, -23.6], [3.5 + lean, -20], [3.7 + lean, -15.5], [3.9 + lean * 0.4, -10.6], [0, -9.6], [-3.9 + lean * 0.4, -10.6], [-3.7 + lean, -15.5]], x, y, s)); };
/** Someone who sits on the ground with the knees up, and faces right (dir 1) or left. */
const sits = (x: number, y: number, h: number, dir: 1 | -1 = 1) => { const s = h / 24; return blot(move([[-7, 0.4], [-7.4, -4], [-5.6, -10.4], [-2, -13], [1.2, -11.4], [2.4, -7.4], [6, -9.4], [8, -8.4], [10.6, -1], [10, 0.6]], x, y, dir * s, s)) + head(x - dir * 1 * s, y - 16.2 * s, 3 * s); };
/** Someone who sits, seen from behind. */
const back = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-6.4, 0], [-5.6, -5], [-4, -10], [0, -12.4], [4, -10], [5.6, -5], [6.4, 0], [0, 0.8]], x, y, s)) + head(x, y - 15.4 * s, 3 * s); };
/** Someone who stands in water to the waist: only what is above it. */
const bust = (x: number, y: number, h: number, lean = 0) => { const s = h / 24; const l = lean * 0.7; const out = move([[-4.2, -7.4], [-4, -8.6], [-3.6 + l * 0.5, -12.4], [-3 + l, -15.4], [-1.6 + l, -17], [lean, -17.6], [1.6 + l, -17], [3 + l, -15.4], [3.6 + l * 0.5, -12.4], [4, -8.6], [4.2, -7.4]], x, y, s); return shape('ink', curve(out, false, 3), false) + head(x + lean * 1.25 * s, y - 20.8 * s, 3 * s) + strokes([move([[-6.6, -7], [-3, -6.2], [2, -6.4], [6.8, -7.2]], x, y, s)], 1.5, 'depth'); };
const hooded = (x: number, y: number, h: number, lean = 0) => bust(x, y, h, lean) + blot(move([[-3.5 + lean, -20], [-2.6 + lean, -23.6], [lean, -24.8], [2.6 + lean, -23.6], [3.5 + lean, -20], [3.7 + lean, -15.5], [3.8, -10.6], [0, -9.6], [-3.8, -10.6], [-3.7 + lean, -15.5]], x, y, h / 24));
/** Someone with a cloth over the head who kneels and leans over, facing right. */
const kneels = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-9, 0], [-9, -3], [-5.6, -6], [-5, -12], [-1, -16.6], [3, -15.6], [4.6, -10], [5, -4], [7, 0]], x, y, s)) + head(x + 4 * s, y - 19 * s, 3 * s) + blot(move([[1.2, -20.6], [3.4, -22.8], [6.4, -22], [6.4, -20], [4, -17.6], [4.4, -13], [-2, -11], [-1.4, -16]], x, y, s)); };
const lamp = (x: number, y: number, s: number) => solid(move([[-8, 0], [-10, -4], [-5, -6], [6, -6], [12, -7], [9, -2], [5, 1]], x, y, s), 'ochre', 1.3, true) + blot(move([[11, -8], [9.6, -11], [12, -16], [13.6, -11]], x, y, s));

// ---------- Who is Jesus: on the road the disciples answer, and the thread leaves the drawing of him open ----------
const who = (): Opening => {
  const outline: P[] = [[-5, 0], [-4.5, -7], [-3.9, -12.6], [-3.1, -15.8], [-1.2, -17.4], [-0.9, -18.1], [-2.5, -19.2], [-3.1, -21.2], [-2.3, -23.2], [0, -24.1], [2.3, -23.2], [3.1, -21.2], [2.5, -19.2], [0.9, -18.1], [1.2, -17.4], [3.1, -15.8], [3.9, -12.6], [4.4, -8]];
  const draw = (hills: P[], ground: P[], bottom: number, towns: string, x: number, y: number, h: number, road: P[], people: string, w: number) =>
    [ink(hills, 1.5), towns, field('glow', ground, bottom, 5), ink(ground, 1.8), thread([...road, ...move(outline, x, y, h / 24)], { w, taper: 0.4 }), people].join('');
  return {
    ref: 'Mark 8:27-29',
    wide: draw([[-130, 118], [-40, 92], [50, 108], [120, 70], [200, 40], [270, 66], [350, 98], [430, 82], [520, 104]], [[-130, 196], [0, 190], [200, 194], [400, 188], [520, 194]], 289, town(40, 110, 0.5) + town(340, 98, 0.45), 200, 264, 176, [[-130, 246], [-60, 252], [20, 246], [90, 256], [140, 264]],
      person(30, 252, 100) + person(66, 262, 104, 0.4) + arm(66, 262, 104, [[2.4, -14.4], [6, -14], [9.4, -17]], 1.9) + person(108, 272, 108, 0.4) + person(286, 272, 106, -0.4) + arm(286, 272, 106, [[-2.4, -14.4], [-5.6, -11.6], [-8.6, -13.4]], 1.9) + person(326, 262, 102, -0.4) + person(364, 254, 100) + arm(364, 254, 100, [[-2.4, -14.4], [-4.4, -18], [-2.4, -20.4]], 1.8), 4.2),
    tall: draw([[-150, 250], [-40, 206], [60, 230], [150, 150], [236, 96], [310, 150], [400, 210], [480, 180], [600, 220]], [[-150, 430], [0, 422], [220, 428], [450, 420], [600, 428]], 689, town(60, 232, 0.8) + town(392, 208, 0.7), 226, 566, 350, [[-150, 520], [-60, 530], [30, 516], [90, 540], [120, 566]],
      person(42, 500, 132) + person(408, 498, 132, -0.3) + arm(408, 498, 132, [[-2.4, -14.4], [-4.4, -18], [-2.4, -20.4]], 1.8) + person(104, 596, 152, 0.4) + arm(104, 596, 152, [[2.4, -14.4], [5.4, -12.4], [7.6, -14.8]], 1.9) + person(346, 592, 152, -0.4) + arm(346, 592, 152, [[-2.4, -14.4], [-5.6, -11.6], [-8.6, -13.4]], 1.9) + person(38, 676, 164, 0.3) + person(414, 674, 164, -0.3), 5.6),
  };
};

// ---------- The birth of Jesus: a feeding trough for a bed, and the thread is the cloth he is wrapped in ----------
const wrapped = (): Opening => {
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, inn: string, x: number, y: number, s: number, mother: string, father: string, hand: P, end: P[], light: P[], w: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const hay = Array.from({ length: 34 }, (_, i): P[] => { const a = -60 + i * 3.6 + rnd(i) * 3; const up = -46 - rnd(i + 9) * 9; return put([[a, -40], [a + (rnd(i + 3) - 0.5) * 12, up]]); });
    const babe = put([[-34, -52], [-30, -61], [-14, -65], [8, -62], [30, -56], [40, -51], [36, -46], [10, -43], [-18, -43], [-32, -46]]);
    const bands: P[] = [[34, -54], [27, -46], [18, -60], [10, -44], [0, -64], [-7, -43], [-16, -65], [-24, -45], [-30, -61]];
    return [flat('deep', L, R, top, floor + 4), inn, field('shade', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [(L + R) / 2, floor + 1.5], [R, floor]], 1.7), shape('wash glow', light), father,
      strokes(hay, 1.6, 'wash ochre'), strokes(hay.filter((_, i) => i % 2).map(([a, b]): P[] => [[a[0] + 2, a[1]], [b[0] + 3, b[1] + 2]]), 1.1), shape('wash paper', babe), ink(babe, { w: 1.7, closed: true }), head(...put([[-41, -56]])[0], 9.4 * s),
      thread([...put(bands), ...end, hand], { w, taper: 0.3 }),
      solid(put([[-74, -42], [-66, 0], [66, 0], [74, -42]]), 'ochre', 2.2), strokes([put([[-60, -30], [-20, -29]]), put([[10, -14], [52, -15]]), put([[-40, -10], [-22, -11]])], 1.2), mother].join('');
  };
  const houses = (all: [number, number, number, number, [number, number][]][]) => all.map(([x, y, a, b, lit]) => { const o = box(x, y, a, b); return shape('wash deeper', o, false) + edges(o, 1.6) + lit.map(([u, v]) => { const g = box(x + u, y - v, 11, 14); return shape('wash paper', g, false) + shape('wash ochre', g, false) + edges(g, 1.2); }).join(''); }).join('');
  return {
    ref: 'Luke 2:7',
    wide: draw(-130, 520, -60, 178, 289, houses([[-130, 178, 90, 92, [[20, 60]]], [-40, 178, 70, 120, [[14, 84], [42, 84]]], [286, 178, 84, 132, [[16, 92], [52, 92]]], [370, 178, 110, 104, [[18, 64], [56, 64]]]]), 216, 262, 1, kneels(92, 266, 116) + arm(92, 266, 116, [[2, -14], [7, -11.4], [11.4, -13.4]], 2), person(322, 252, 138, -0.5) + arm(322, 252, 138, [[-2.4, -14.4], [-5.6, -12.6], [-8, -14.4]], 1.8) + lamp(276, 172, 1.1), [147, 202], [[166, 196]], [[110, 262], [84, 200], [120, 130], [200, 100], [280, 116], [330, 180], [318, 262], [214, 274]], 3.6),
    tall: draw(-150, 600, -130, 416, 689, houses([[-150, 416, 140, 170, [[60, 110]]], [-10, 416, 108, 250, [[20, 190], [62, 190], [20, 140]]], [318, 416, 122, 286, [[24, 222], [70, 222], [70, 168]]], [440, 416, 150, 210, [[30, 150]]]]), 256, 616, 1.42, kneels(84, 626, 176) + arm(84, 626, 176, [[2, -14], [7, -11.4], [11.4, -13.4]], 2), person(372, 560, 218, -0.5) + arm(372, 560, 218, [[-2.4, -14.4], [-5.6, -12.6], [-8, -14.4]], 1.8) + lamp(300, 434, 1.6), [168, 528], [[190, 522]], [[90, 610], [60, 490], [110, 360], [220, 300], [340, 330], [410, 440], [400, 600], [240, 640]], 4.8),
  };
};

// ---------- Zechariah: the people pray outside, and one old priest goes in alone to burn the incense ----------
const incense = (): Opening => {
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, door: [number, number], step: number, altar: [number, number, number], priest: [number, number, number], smoke: P[], people: string, w: number) => {
    const [a, b] = door; const [x, y, s] = altar; const mid = (a + b) / 2; const put = (pts: P[]) => move(pts, x, y, s);
    const post = (p: number, q: number) => { const o: P[] = [[p, floor], [p, top], [q, top], [q, floor]]; return shape('wash shade', o, false) + line([[p, floor], [p, top]], 2) + line([[q, floor], [q, top]], 2); };
    const g = (b - a) * 0.13;
    const courses = Array.from({ length: 5 }, (_, i) => floor - (i + 1) * (floor + 40) / 5.4).flatMap((v, i): P[][] => [[[L, v], [a - g, v + 1]], [[b + g, v], [R, v + 1]], [[a - g - 30 - (i % 2) * 34, v], [a - g - 30 - (i % 2) * 34, v + (floor + 40) / 5.4]], [[b + g + 34 + (i % 2) * 30, v], [b + g + 34 + (i % 2) * 30, v + (floor + 40) / 5.4]]]);
    return [flat('glow', a, b, top, floor), strokes(courses, 1.1), post(a - g, a), post(b, b + g),
      solid(put([[-15, 0], [-15, -30], [-18, -30], [-18, -42], [-13, -36], [13, -36], [18, -42], [18, -30], [15, -30], [15, 0]]), 'ochre', 1.8), thread(smoke, { w, taper: 0.5 }), person(...priest, 0.5), arm(...priest, [[2.4, -14.4], [6, -12.6], [9.4, -14]], 1.9),
      ...[0, 1, 2].map((i) => { const o: P[] = [[mid - (b - a) * (0.9 + i * 0.2), floor + step * (i + 1)], [mid - (b - a) * (0.9 + i * 0.2), floor + step * i], [mid + (b - a) * (0.9 + i * 0.2), floor + step * i], [mid + (b - a) * (0.9 + i * 0.2), floor + step * (i + 1)]]; return solid(o, i % 2 ? 'glow' : 'paper', 1.6); }),
      field('ochre', [[L, floor + step * 3], [R, floor + step * 3]], bottom, 5), ink([[L, floor + step * 3], [mid, floor + step * 3 + 1], [R, floor + step * 3]], 1.6), people].join('');
  };
  /** Someone from behind who prays with open hands held up. */
  const prays = (x: number, y: number, h: number) => person(x, y, h) + arm(x, y, h, [[-2.6, -14], [-5.8, -14.6], [-6.2, -19.4]], 1.8) + arm(x, y, h, [[2.6, -14], [5.8, -14.6], [6.2, -19.4]], 1.8);
  return {
    ref: 'Luke 1:8-10',
    wide: draw(-130, 520, -60, 168, 289, [146, 254], 9, [208, 168, 1.05], [172, 168, 70], [[208, 124], [205, 100], [211, 72], [206, 40], [210, 6], [207, -60]],
      prays(-60, 262, 74) + person(-22, 262, 72) + prays(16, 256, 70) + veiled(110, 262, 72) + veiled(292, 262, 72) + prays(386, 256, 70) + veiled(426, 262, 74) + person(462, 262, 74) + prays(62, 278, 80) + prays(340, 278, 80) + person(-4, 284, 80) + veiled(-50, 286, 80) + person(420, 286, 80), 4),
    tall: draw(-150, 600, -130, 430, 689, [140, 310], 16, [240, 430, 1.75], [178, 430, 118], [[240, 357], [235, 310], [245, 250], [237, 180], [243, 100], [238, 20], [242, -130]],
      prays(-40, 550, 112) + veiled(30, 552, 112) + prays(106, 560, 114) + prays(344, 560, 114) + person(420, 550, 112) + prays(496, 552, 112) + person(62, 676, 122) + prays(156, 684, 124) + veiled(256, 680, 122) + person(330, 686, 124) + prays(416, 676, 122) + veiled(-40, 670, 120) + person(500, 672, 120), 5.2),
  };
};

// ---------- Joseph: a straight red line along the beam, and a boy who holds the other end ----------
const straight = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, wall: string, beam: [number, number, number, number], legs: [number, number][], man: [number, number, number], boy: [number, number, number], h1: P, h2: P, bits: string, w: number) => {
    const [x0, x1, y, t] = beam;
    const wood: P[] = [[x0, y], [x1, y - 1], [x1 + 1, y + t], [x0 - 1, y + t + 1]];
    const grain = Array.from({ length: 6 }, (_, i): P[] => { const a = x0 + 18 + i * (x1 - x0 - 60) / 5.4; const v = y + t * (0.3 + (i % 3) * 0.22); return [[a, v], [a + 14 + rnd(i) * 26, v + 1], [a + 36 + rnd(i) * 18, v - 0.4]]; });
    const trestle = ([x, k]: [number, number]) => line([[x - k, floor + k * 1.7], [x, y + t]], 3.4) + line([[x + k, floor + k * 1.7], [x, y + t]], 3.4) + line([[x - k * 0.55, (floor + k * 1.7 + y + t) / 2], [x + k * 0.55, (floor + k * 1.7 + y + t) / 2]], 2.2);
    const hold = ([x, v, h]: [number, number, number], hand: P, dir: 1 | -1) => ink([[x + dir * h * 0.1, v - h * 0.6], [(x + dir * h * 0.1 + hand[0]) / 2, Math.max(v - h * 0.5, hand[1] - h * 0.02)], hand], { w: 1.9 * Math.sqrt(h / 24) });
    return [wall, field('glow', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [(L + R) / 2, floor + 1.4], [R, floor]], 1.7), person(...man, 0.4), person(...boy, -0.5), ...legs.map(trestle), solid(wood, 'ochre', 2), strokes(grain, 1.1), thread([h1, h2], { w, taper: 0.05, step: 8 }), hold(man, h1, 1), hold(boy, h2, -1), bits].join('');
  };
  const planks = (x: number, y: number, h: number, k: number) => [0, 1, 2].map((i) => solid(move([[0, 0], [10 + i, -h * (1 - i * 0.12)], [20 + i, -h * (1 - i * 0.12)], [10, 0]], x + i * 14 * k, y + i * 2, k, 1), i === 1 ? 'shade' : 'ochre', 1.6)).join('');
  const curl = (x: number, y: number, s: number) => ink(move([[-8, 0], [-2, -1], [3, -4], [1, -8], [-3, -6], [-1, -3]], x, y, s), 1.3);
  const wall = (L: number, R: number, floor: number, win: P[], rack: number, y: number, k: number) => ink([[L, y - 34 * k], [(L + R) / 2, y - 35 * k], [R, y - 33 * k]], 1.5) + shape('wash water', win, false) + edges(win, 1.8) + line([[rack, y], [rack + 78 * k, y]], 2.2) + ink(move([[8, 0], [8, 26]], rack, y, k), 2.6) + blot(move([[2, 24], [14, 23], [15, 31], [3, 32]], rack, y, k), false) + ink(move([[32, 0], [32, 30]], rack, y, k), 2.2) + blot(move([[32, 24], [44, 29], [45, 33], [32, 33]], rack, y, k), false) + ink(move([[58, 0], [57, 22]], rack, y, k), 1.6) + blot(move([[54, 20], [60, 20], [59, 40], [55, 40]], rack, y, k), false);
  return {
    ref: 'Matthew 13:55; 1:19',
    wide: draw(-130, 520, 222, 289, wall(-130, 520, 222, box(236, 112, 56, 56), 104, 62, 1) + planks(334, 222, 168, 1), [104, 300, 176, 20], [[142, 17], [262, 17]], [52, 256, 152], [348, 254, 98], [90, 173], [313, 172], curl(178, 262, 1.3) + curl(214, 272, 1.1) + curl(120, 276, 1.1) + curl(248, 256, 1), 3.4),
    tall: draw(-150, 600, 520, 689, wall(-150, 600, 520, box(214, 262, 92, 104), 44, 170, 1.6) + planks(346, 520, 380, 1.7), [132, 340, 440, 32], [[176, 28], [296, 28]], [66, 588, 262], [402, 586, 168], [112, 435], [354, 434], curl(200, 612, 2) + curl(256, 640, 1.8) + curl(150, 652, 1.8) + curl(300, 610, 1.6), 4.6),
  };
};

// ---------- Simeon and Anna: two long waits come from two sides, and end at the same child ----------
const waited = (): Opening => {
  const babe0: P[] = [[-13, -3], [-8, -6.6], [2, -7], [11, -4.6], [15, 0], [11, 4], [2, 6.4], [-8, 6.4], [-13, 4]];
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, cols: [number, number][], far: string, left: P[], right: P[], babe: [number, number, number], who: string, front: string, w: number) => {
    const col = ([x, k]: [number, number]) => { const o: P[] = [[x - k, floor - k * 0.9], [x - k * 0.86, top], [x + k * 0.86, top], [x + k, floor - k * 0.9]]; const foot = box(x - k * 1.4, floor + k * 0.3, k * 2.8, k * 1.1); return solid(o, 'shade', 1.8) + strokes([[[x - k * 0.4, floor - k * 2], [x - k * 0.36, top]], [[x + k * 0.36, floor - k * 2.6], [x + k * 0.34, top]]], 1.1) + solid(foot, 'shade', 1.8); };
    const [bx, by, s] = babe;
    return [field('glow', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [(L + R) / 2, floor + 1], [R, floor]], 1.6), far, ...cols.map(col), thread(left, { w, taper: 0.3 }), thread(right, { w, taper: 0.3 }), who,
      shape('wash paper', move(babe0, bx, by, s)), ink(move(babe0, bx, by, s), { w: 1.8, closed: true }), strokes([move([[-6, -6.4], [-3, 0], [-5, 6.4]], bx, by, s), move([[1, -6.6], [4, 0], [2, 6]], bx, by, s), move([[8, -5], [10.4, 0], [8.6, 4]], bx, by, s)], 1.4), head(bx - 14 * s, by - 2 * s, 5 * s), front].join('');
  };
  return {
    ref: 'Luke 2:25-28, 36-38',
    wide: draw(-130, 520, -60, 206, 289, [[-70, 17], [30, 17], [130, 17], [260, 17], [360, 17], [460, 17]], crowd([[62, 204, 34], [76, 206, 32], [300, 205, 34], [312, 204, 31], [410, 206, 34], [-20, 205, 33]]),
      [[-130, 262], [-70, 256], [0, 266], [60, 258], [104, 270], [138, 244], [158, 204]], [[520, 246], [440, 254], [370, 264], [330, 276], [270, 280], [220, 272], [190, 244], [176, 206]], [166, 184, 1.5],
      person(108, 262, 128, 0.6) + person(272, 256, 128) + veiled(236, 260, 118, -0.5) + veiled(350, 268, 104, -1.2) + line([[326, 270], [329, 206]], 2.4), arm(108, 262, 128, [[2.4, -14.6], [5.6, -11.4], [10.6, -11.2], [14, -12.6]], 2) + arm(236, 260, 118, [[-2.4, -14], [-5, -12.4], [-7.6, -14.6]], 2) + arm(350, 268, 104, [[-2.6, -13.6], [-4.6, -12], [-5, -13.6]], 1.8), 3.8),
    tall: draw(-150, 600, -130, 440, 689, [[-60, 28], [84, 28], [236, 28], [388, 28], [540, 28]], crowd([[46, 440, 60], [20, 440, 58], [454, 438, 60]]),
      [[-150, 560], [-60, 580], [30, 566], [110, 600], [160, 570], [182, 510], [194, 446]], [[600, 520], [500, 560], [470, 640], [400, 676], [290, 668], [232, 610], [224, 520], [218, 446]], [204, 414, 2.4],
      person(104, 540, 214, 0.6) + person(360, 500, 206) + veiled(306, 522, 194, -0.5) + veiled(398, 672, 164, -1.2) + line([[358, 676], [362, 574]], 3), arm(104, 540, 214, [[2.4, -14.6], [5.6, -11.8], [10.6, -11.6], [14, -13]], 2) + arm(306, 522, 194, [[-2.4, -14], [-5, -12.4], [-7.6, -14.6]], 2) + arm(398, 672, 164, [[-2.6, -13.6], [-4.4, -12.4], [-4.6, -14.2]], 1.8), 5),
  };
};

// ---------- John the Baptist: he stands in the river and points along a road on which someone comes ----------
const road = (): Opening => {
  const draw = (L: number, R: number, hills: P[], shore: P[], near: P[], bottom: number, way: P[], man: [number, number, number], comes: [number, number, number], others: string, waves: [number, number, number][], art: string, w: number) => {
    const [x, y, h] = man;
    const coat = strokes(Array.from({ length: 16 }, (_, i): P[] => { const u = (rnd(i) - 0.5) * 5.6; const v = -14 + rnd(i + 30) * 5; return move([[u, v], [u + 0.5, v + 1.3]], x, y, h / 24); }), 1.2, 'wash ochre');
    return [ink(hills, 1.5), field('glow', shore, bottom, 5), ink(shore, 1.7), art, thread(way, { w, taper: 0.55 }), person(...comes), field('water', near, bottom, 5), ink(near, 1.6),
      strokes(waves.map(([a, b, l]): P[] => [[a, b], [a + l * 0.25, b - 2.4], [a + l * 0.5, b + 0.6], [a + l * 0.75, b - 2], [a + l, b + 0.4]]), 1.3, 'depth'),
      bust(x, y, h) + coat + line(move([[-3.7, -10.6], [3.7, -10.6]], x, y, h / 24), 3.4).replace('class="ink"', 'class="wash ochre"') + arm(x, y, h, [[2.6, -14.4], [6.4, -15.6], [11, -17.4]], 2) + arm(x, y, h, [[-2.6, -14.2], [-5.2, -10.8], [-4.2, -8]], 2), others,
    ].join('');
  };
  return {
    ref: 'Mark 1:4-8; John 1:23',
    wide: draw(-130, 520, [[-130, 92], [-30, 60], [60, 84], [150, 50], [230, 74], [320, 44], [410, 72], [520, 56]], [[-130, 130], [0, 124], [120, 118], [240, 106], [340, 96], [430, 100], [520, 104]], [[-130, 196], [-20, 190], [90, 196], [200, 186], [310, 192], [410, 182], [520, 188]], 289,
      [[214, 186], [250, 170], [236, 154], [264, 142], [290, 132], [282, 120], [304, 110], [322, 100], [318, 92]], [168, 292, 170], [297, 125, 25],
      bust(20, 246, 84, 0.3) + bust(74, 270, 104, 0.4) + arm(74, 270, 104, [[2.4, -14.2], [5, -12], [6, -14.4]], 1.8) + hooded(290, 270, 98, -0.4) + bust(346, 280, 104, -0.5), [[60, 212, 40], [340, 214, 44], [208, 214, 30], [90, 284, 36], [360, 250, 40], [-70, 230, 50], [420, 240, 60], [208, 282, 36]],
      person(22, 174, 46) + person(42, 178, 48) + veiled(64, 174, 45) + person(-20, 172, 44) + person(-44, 176, 45) + tufts([[110, 150], [180, 142], [380, 130], [350, 160]], 0.8), 4),
    tall: draw(-150, 600, [[-150, 220], [-30, 160], [70, 200], [170, 130], [260, 170], [360, 110], [460, 160], [600, 130]], [[-150, 290], [0, 278], [140, 264], [270, 236], [370, 218], [480, 226], [600, 232]], [[-150, 440], [-20, 430], [110, 440], [230, 424], [350, 434], [470, 420], [600, 430]], 689,
      [[270, 424], [330, 396], [310, 360], [352, 330], [388, 306], [370, 276], [388, 250], [396, 226], [390, 208]], [188, 674, 320], [391, 290, 46],
      bust(50, 610, 180, 0.4) + arm(50, 610, 180, [[2.4, -14.2], [5, -12], [6, -14.4]], 1.8) + hooded(394, 580, 160, -0.4) + bust(344, 670, 190, -0.5), [[40, 474, 70], [380, 470, 60], [270, 640, 50], [90, 668, 70], [300, 480, 50], [-90, 540, 80], [500, 540, 80]],
      person(46, 404, 84) + person(82, 410, 88) + veiled(122, 404, 82) + person(-10, 402, 82) + tufts([[200, 330], [240, 390], [440, 320], [30, 316]], 1.4), 5.2),
  };
};

// ---------- Forty days: forty small arcs of the sun over an empty land, and one man who is hungry ----------
const forty = (): Opening => {
  const draw = (rows: [number, number][], a: number, up: number, gap: number, hills: P[][], bottom: number, stones: [number, number, number][], man: string, w: number) => {
    const days = rows.flatMap(([x, y], r) => Array.from({ length: 10 }, (_, i) => { const u = x + i * (a + gap); const lift = up * (0.86 + rnd(i + r * 11) * 0.28); return `<g data-c="day">${thread([[u, y + (rnd(i + r * 5) - 0.5) * 2], [u + a * 0.22, y - lift * 0.8], [u + a / 2, y - lift], [u + a * 0.78, y - lift * 0.8], [u + a, y + (rnd(i + r * 7) - 0.5) * 2]], { w, taper: 0.45 })}</g>`; }));
    const rock = ([x, y, s]: [number, number, number], i: number) => { const o = move([[-16, -1], [-17, -8], [-9, -14], [3, -15], [14, -11], [17, -4], [12, 1], [-4, 2]], x, y, s * (i % 2 ? -1 : 1), s * (0.86 + rnd(i) * 0.2)); return solid(o, i % 3 === 1 ? 'shade' : 'ochre', 1.8, true) + strokes([move([[-6, -10], [0, -11.4], [6, -10]], x, y, s)], 1.2); };
    return [...days, ...hills.map((h, i) => field(i ? 'glow' : 'shade', h, bottom, 5) + ink(h, 1.7)), man, ...stones.sort((p, q) => p[1] - q[1]).map(rock)].join('');
  };
  return {
    ref: 'Matthew 4:1-4',
    wide: draw([[14, 28], [22, 54], [16, 80], [24, 106]], 28, 15, 8, [[[-130, 168], [-60, 140], [10, 158], [90, 132], [170, 156], [250, 136], [340, 158], [430, 130], [520, 150]], [[-130, 206], [0, 198], [130, 206], [270, 196], [400, 204], [520, 198]]], 289,
      [[74, 258, 1.2], [120, 274, 1.5], [300, 262, 1.4], [346, 246, 0.9], [36, 276, 1], [262, 280, 1], [376, 278, 1.3], [20, 236, 0.7], [150, 236, 0.6], [330, 222, 0.5], [-50, 262, 1.2], [440, 252, 1.1]], sits(204, 256, 96, -1), 3.2),
    tall: draw([[26, 66], [34, 122], [22, 178], [32, 234]], 32, 26, 9, [[[-150, 380], [-60, 326], [30, 360], [130, 306], [220, 350], [320, 312], [420, 356], [510, 310], [600, 340]], [[-150, 450], [0, 436], [160, 450], [320, 434], [460, 446], [600, 438]]], 689,
      [[86, 570, 2], [140, 640, 2.6], [350, 610, 2.4], [404, 556, 1.4], [44, 660, 1.6], [270, 668, 1.7], [410, 668, 2], [40, 500, 1.1], [150, 500, 0.9], [360, 486, 0.8], [-60, 600, 2], [520, 600, 2]], sits(240, 570, 178, -1), 4.4),
  };
};

// ---------- Nazareth: in the synagogue a line is read from the scroll, and everyone looks at the reader ----------
const read = (): Opening => {
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, benches: [number, number, number, number][], pillars: number[], table: [number, number, number], reader: [number, number, number], rows: [number, number, number, 1 | -1][], over: P[], w: number) => {
    const [x, y, s] = table; const put = (pts: P[]) => move(pts, x, y, s);
    const page = put([[-64, -58], [-30, -61], [0, -57], [32, -61], [64, -58], [66, -18], [34, -21], [0, -16], [-32, -21], [-66, -18]]);
    const text = [0, 1, 3, 4].flatMap((r) => [-52, -16, 20].map((a, c): P[] => put([[a, -51 + r * 7.4 + (c === 1 ? 2 : 0)], [a + 15, -52 + r * 7.4 + (c === 1 ? 3 : 0)], [a + 30 - rnd(r * 3 + c) * 8, -51 + r * 7.4 + (c === 1 ? 2 : 0)]])));
    const roll = (a: number) => solid(put([[a - 5, -66], [a + 5, -66], [a + 5, -11], [a - 5, -11]]), 'ochre', 1.8) + strokes([put([[a, -73], [a, -66]]), put([[a, -11], [a, -4]])], 3.4);
    return [flat('glow', L, R, top, floor), ...pillars.map((p) => { const o: P[] = [[p - 11 * s, floor], [p - 10 * s, top], [p + 10 * s, top], [p + 11 * s, floor]]; return shape('wash paper', o, false) + shape('wash shade', o, false) + line([[p - 11 * s, floor], [p - 10 * s, top]], 1.7) + line([[p + 11 * s, floor], [p + 10 * s, top]], 1.7); }),
      field('ochre', [[L, floor], [R, floor]], bottom, 5), ...benches.map(([a, b, c, d]) => solid(box(a, b, c, d), 'shade', 1.7)), ...rows.map((r) => sits(...r)), person(...reader),
      thread(over, { w, taper: 0.4 }), shape('wash paper', page), ink(page, { w: 1.9, closed: true }), strokes(text, 1.6), thread(put([[-52, -34], [-30, -36], [-8, -32], [16, -36], [48, -34]]), { w, taper: 0.2 }), roll(-66), roll(66),
      solid(put([[-50, -3], [50, -3], [46, 4], [-46, 4]]), 'ochre', 1.8), line(put([[-34, 4], [-38, 44]]), 3), line(put([[34, 4], [38, 44]]), 3)].join('');
  };
  return {
    ref: 'Luke 4:16-20',
    wide: draw(-130, 520, -60, 208, 289, [[-130, 208, 216, 26], [-130, 182, 186, 26], [304, 208, 216, 26], [334, 182, 190, 26]], [-60, 84, 306, 440], [195, 240, 0.94], [195, 252, 166], [[74, 184, 56, 1], [30, 184, 58, 1], [-12, 184, 56, 1], [42, 158, 54, 1], [2, 158, 55, 1], [-40, 158, 54, 1], [-80, 184, 56, 1], [318, 184, 56, -1], [362, 184, 58, -1], [404, 184, 56, -1], [350, 158, 54, -1], [390, 158, 55, -1], [440, 158, 54, -1], [456, 184, 56, -1]],
      [[-130, 96], [-60, 108], [4, 96], [60, 112], [110, 138], [138, 176], [146, 206]], 3.6),
    tall: draw(-150, 600, -130, 440, 689, [[-150, 440, 232, 44], [-150, 396, 180, 44], [368, 440, 232, 44], [420, 396, 180, 44]], [-70, 96, 354, 520], [225, 580, 1.5], [225, 596, 286], [[54, 400, 92, 1], [-12, 400, 92, 1], [8, 356, 88, 1], [-60, 356, 88, 1], [396, 400, 92, -1], [462, 400, 92, -1], [440, 356, 88, -1], [510, 356, 88, -1], [44, 560, 110, 1], [22, 660, 124, 1], [412, 560, 110, -1], [432, 660, 124, -1]],
      [[-150, 230], [-60, 250], [20, 236], [70, 270], [100, 340], [120, 440], [146, 526]], 5),
  };
};

// ---------- Capernaum: before dawn one man is awake, and the thread is the first light over the lake ----------
const dawn = (): Opening => {
  const draw = (L: number, R: number, top: number, sea: number, bottom: number, light: P[], hill: P[], shoreTown: string, man: string, stars: [number, number, number][], waves: [number, number, number][], boats: string, w: number) => [
    flat('deeper', L, R, top, sea), shape('wash deep', [[L, sea - 26], [(L + R) / 2, sea - 34], [R, sea - 24], [R, sea], [L, sea]], false), stars.map(([x, y, r]) => star(x, y, r)).join(''), ink([[L, sea - 12], [L + 90, sea - 26], [L + 190, sea - 16], [L + 300, sea - 30], [L + 420, sea - 18], [L + 520, sea - 28], [R, sea - 14]], 1.4),
    field('water', [[L, sea], [R, sea]], bottom, 5), strokes(waves.map(([a, b, l]): P[] => [[a, b], [a + l * 0.25, b - 2], [a + l * 0.5, b + 0.6], [a + l * 0.75, b - 2], [a + l, b + 0.4]]), 1.3, 'depth'), boats, thread(light, { w, taper: 0.6, step: 7 }), field('shade', hill, bottom, 5), ink(hill, 1.9), shoreTown, man].join('');
  const homes = (all: [number, number, number, number][]) => all.map(([x, y, a, b]) => solid(box(x, y, a, b), 'deep', 1.6) + solid(box(x + a * 0.36, y, a * 0.26, b * 0.56), 'deeper', 1.2)).join('');
  const boat = (x: number, y: number, s: number) => solid(move([[-26, -8], [-18, 0], [16, 0], [26, -9], [0, -6]], x, y, s), 'ochre', 1.6) + line(move([[2, -6], [2, -34]], x, y, s), 1.8);
  /** Someone who kneels to pray, facing left, with the hands held up. */
  const kneel = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[8, 0], [8, -2.6], [4.4, -5], [3.8, -11], [1.6, -14.6], [-1.6, -14.6], [-3.4, -10], [-3.8, -3], [-4.6, 0]], x, y, s)) + head(x - 0.4 * s, y - 18 * s, 3 * s) + arm(x, y, h, [[-1.6, -13], [-5.4, -13.4], [-7.6, -17.4]], 1.9); };
  return {
    ref: 'Mark 1:35',
    wide: draw(-130, 520, -60, 128, 289, [[-130, 129], [-40, 127], [60, 129], [160, 126], [260, 128], [380, 127]], [[-130, 262], [-40, 256], [40, 250], [120, 244], [190, 222], [240, 178], [290, 150], [350, 142], [430, 138], [520, 132]], homes([[14, 254, 26, 20], [-30, 262, 34, 26], [38, 264, 36, 30], [80, 262, 30, 24], [2, 276, 34, 28], [116, 268, 32, 26], [62, 282, 34, 26]]), kneel(322, 148, 62) + tufts([[262, 200], [300, 240], [370, 190], [214, 262], [350, 262], [420, 220]], 0.8), [[30, 30, 2.4], [90, 56, 2], [150, 22, 2.4], [212, 60, 2], [260, 24, 2.4], [330, 48, 2], [368, 16, 2.4], [-40, 44, 2.4], [440, 40, 2.2], [120, 84, 1.8], [-90, 12, 2]],
      [[40, 156, 50], [130, 176, 44], [-60, 170, 50], [190, 150, 40], [20, 200, 40], [96, 214, 40], [-100, 206, 44]], boat(72, 238, 0.7) + boat(126, 232, 0.6), 4),
    tall: draw(-150, 600, -130, 290, 689, [[-150, 291], [-40, 288], [80, 291], [200, 287], [330, 290], [480, 288]], [[-150, 590], [-40, 580], [70, 570], [160, 548], [230, 480], [290, 410], [350, 380], [430, 372], [600, 360]], homes([[20, 586, 46, 36], [-40, 600, 58, 46], [74, 604, 60, 50], [140, 592, 52, 42], [10, 634, 60, 50], [206, 612, 56, 46], [108, 654, 62, 50], [186, 662, 56, 46]]), kneel(384, 376, 116) + tufts([[320, 470], [400, 450], [270, 540], [370, 560], [420, 640], [320, 610]], 1.4), [[40, 60, 3.8], [120, 130, 3.2], [200, 50, 3.8], [280, 120, 3.2], [350, 40, 3.8], [420, 110, 3.2], [70, 200, 3], [240, 190, 3], [390, 190, 3], [-50, 100, 3.6], [520, 70, 3.6], [160, 20, 3]],
      [[60, 340, 80], [200, 370, 70], [-80, 380, 80], [30, 420, 70], [150, 440, 60], [60, 490, 60], [340, 330, 60]], boat(120, 530, 1.15) + boat(40, 548, 1), 5.4),
  };
};

// ---------- What Jesus taught: a son among the pigs, and the long road that goes back to a small house ----------
const farAway = (): Opening => {
  const pig = (x: number, y: number, s: number, dir: 1 | -1) => {
    const put = (pts: P[]) => move(pts, x, y, dir * s, s);
    const body = put([[-26, -16], [-24, -27], [-10, -33], [8, -32], [20, -28], [28, -20], [38, -14], [40, -8], [34, -6], [26, -8], [16, -8], [-6, -7], [-20, -8]]);
    const leg = (a: number) => { const o = put([[a, -11], [a + 1, 0], [a + 5, 0], [a + 7, -11]]); return shape('wash paper', o, false) + shape('wash shade', o, false) + line(o, 1.4); };
    return [-20, -12, 8, 15].map(leg).join('') + solid(body, 'shade', 1.8, true) + solid(put([[18, -28], [15, -36], [25, -33], [26, -25]]), 'shade', 1.4, true) + dot(...put([[28, -17]])[0], 1.2 * s) + ink(put([[-26, -20], [-31, -24], [-28, -27], [-32, -30]]), 1.3);
  };
  const draw = (hills: P[][], bottom: number, home: [number, number, number], way: P[], son: string, pigs: [number, number, number, 1 | -1][], husks: [number, number][], k: number, w: number) => {
    const [x, y, s] = home;
    return [...hills.map((h, i) => field(['glow', 'shade', 'glow', 'ochre'][i], h, bottom, 5) + ink(h, 1.6)), solid(move([[-16, 0], [-16, -16], [12, -16], [12, 0]], x, y, s), 'paper', 1.4), solid(move([[-5, 0], [-5, -9], [2, -9], [2, 0]], x, y, s), 'ochre', 1.1), thread(way, { w, taper: 0.7 }),
      ...pigs.sort((a, b) => a[1] - b[1]).map((q) => pig(...q)), son, strokes(husks.map(([a, b]): P[] => [[a, b], [a + 5 * k, b - 3 * k], [a + 11 * k, b - 2 * k], [a + 14 * k, b + 2 * k]]), 2.4 * k)].join('');
  };
  return {
    ref: 'Luke 15:13-18',
    wide: draw([[[-130, 84], [-30, 66], [60, 82], [170, 58], [280, 46], [360, 40], [440, 48], [520, 60]], [[-130, 116], [-30, 128], [80, 104], [190, 118], [300, 88], [400, 100], [520, 90]], [[-130, 150], [0, 140], [110, 158], [230, 138], [340, 146], [520, 130]], [[-130, 194], [0, 188], [150, 196], [300, 186], [520, 192]]], 289, [338, 43, 0.9],
      [[126, 226], [170, 214], [238, 208], [262, 190], [200, 176], [120, 172], [96, 154], [160, 138], [262, 130], [324, 116], [318, 100], [270, 90], [266, 76], [306, 66], [334, 54], [336, 46]], sits(88, 262, 96, 1), [[196, 258, 1, -1], [262, 242, 0.85, 1], [320, 266, 1.1, -1], [236, 282, 1.05, 1], [22, 246, 0.8, 1], [372, 236, 0.8, -1], [450, 264, 1, -1]], [[136, 272], [152, 280], [340, 280], [150, 264], [54, 278]], 1, 3.8),
    tall: draw([[[-150, 190], [-40, 160], [70, 186], [180, 144], [290, 122], [370, 116], [460, 130], [600, 150]], [[-150, 260], [-20, 280], [100, 236], [230, 262], [350, 206], [460, 226], [600, 212]], [[-150, 350], [0, 330], [130, 360], [280, 322], [400, 338], [600, 316]], [[-150, 450], [0, 438], [170, 452], [340, 434], [600, 446]]], 689, [352, 120, 1.5],
      [[170, 530], [230, 490], [320, 470], [350, 430], [270, 404], [140, 400], [96, 366], [170, 330], [300, 312], [370, 280], [360, 244], [290, 218], [282, 184], [324, 158], [350, 140], [351, 124]], sits(110, 600, 170, 1), [[290, 560, 1.7, -1], [390, 602, 1.7, -1], [262, 660, 1.9, 1], [388, 676, 1.8, -1], [50, 500, 1.2, 1], [406, 508, 1.2, -1], [530, 620, 1.6, -1]], [[186, 616], [200, 636], [60, 650], [150, 640], [320, 636], [96, 664]], 1.6, 5.2),
  };
};

// ---------- The Sermon on the Mount: one line draws the flowers of the field, and behind them people sit and listen ----------
const lilies = (): Opening => {
  const draw = (L: number, R: number, mount: P[], bottom: number, base: number, blooms: [number, number, number, number][], listeners: [number, number, number][], speaker: [number, number, number], birds: [number, number, number][], grass: string, w: number) => {
    const flower = ([x, h, q, lean]: [number, number, number, number]): P[] => {
      const c: P = [x + lean, base - h];
      const petals = Array.from({ length: 5 }, (_, i) => (90 + i * 72 + 36) * Math.PI / 180).flatMap((a): P[] => [[c[0] + Math.cos(a - 0.5) * q * 0.62, c[1] + Math.sin(a - 0.5) * q * 0.62], [c[0] + Math.cos(a - 0.3) * q, c[1] + Math.sin(a - 0.3) * q], [c[0] + Math.cos(a + 0.3) * q, c[1] + Math.sin(a + 0.3) * q], [c[0] + Math.cos(a + 0.5) * q * 0.62, c[1] + Math.sin(a + 0.5) * q * 0.62], [c[0] + Math.cos(a + 0.62) * q * 0.2, c[1] + Math.sin(a + 0.62) * q * 0.2]]);
      return [[x - q * 0.5, base + 3], [x - 3, base - h * 0.12], [x + lean * 0.4 - 1.5, base - h * 0.5], [c[0] - 1, c[1] + q * 0.4], ...petals, [c[0] + 2, c[1] + q * 0.5], [x + lean * 0.4 + 2.5, base - h * 0.5], [x + 3, base - h * 0.12], [x + q * 0.6, base + 2]];
    };
    return [field('glow', mount, bottom, 5), ink(mount, 1.7), strokes(birds.map(([x, y, s]): P[] => [[x - 8 * s, y - 3 * s], [x - 3 * s, y - 4 * s], [x, y], [x + 3 * s, y - 4 * s], [x + 8 * s, y - 2 * s]]), 1.6), ...listeners.sort((a, b) => a[1] - b[1]).map((q) => back(...q)), sits(...speaker, -1),
      field('ochre', [[L, base], [(L + R) / 2, base - 4], [R, base]], bottom, 5), grass, blooms.map(([x, h, q, lean]) => dot(x + lean, base - h, q * 0.2, 'wash ochre')).join(''), thread([[L, base + 2], ...blooms.flatMap(flower), [R, base + 1]], { w, taper: 0, step: 3 })].join('');
  };
  return {
    ref: 'Matthew 5:1-2; 6:28',
    wide: draw(-130, 520, [[-130, 176], [-40, 168], [40, 150], [120, 104], [190, 72], [240, 66], [290, 78], [360, 122], [440, 160], [520, 172]], 289, 250, [[-60, 90, 20, 3], [32, 84, 21, 4], [92, 122, 25, -5], [160, 72, 19, 5], [222, 108, 23, 4], [292, 82, 21, -4], [352, 126, 25, 3], [440, 90, 20, -3]],
      [[176, 118, 28], [204, 122, 28], [234, 120, 28], [262, 124, 28], [290, 126, 28], [140, 138, 31], [172, 144, 31], [262, 150, 32], [318, 148, 31], [122, 162, 33], [206, 158, 32], [292, 170, 33]], [226, 68, 40], [[60, 60, 1], [84, 44, 0.8], [318, 40, 0.9], [118, 66, 0.7]], tufts([[60, 274], [130, 268], [190, 276], [262, 270], [320, 276]], 0.9), 3.2),
    tall: draw(-150, 600, [[-150, 360], [-40, 340], [60, 290], [140, 214], [220, 166], [280, 158], [340, 182], [420, 260], [500, 320], [600, 340]], 689, 606, [[-70, 200, 40, 4], [44, 170, 38, 6], [124, 282, 46, -8], [204, 160, 36, 6], [288, 238, 43, 6], [384, 168, 40, -4], [520, 220, 42, -4]],
      [[196, 250, 48], [240, 256, 48], [288, 252, 48], [334, 262, 48], [150, 296, 53], [208, 306, 53], [268, 302, 53], [330, 312, 53], [386, 318, 53], [190, 362, 58], [256, 356, 58], [340, 372, 58], [60, 360, 56]], [262, 162, 70], [[70, 120, 1.8], [118, 90, 1.4], [372, 96, 1.6], [160, 134, 1.2]], tufts([[70, 654], [160, 640], [250, 660], [340, 646], [410, 664]], 1.6), 4.4),
  };
};

// ---------- The miracles of Jesus: a question leaves the prison, and two men carry it to where the sick are ----------
const question = (): Opening => {
  const crutch = (x: number, y: number, h: number) => person(x, y, h, 0.8) + arm(x, y, h, [[2.6, -14], [5.4, -12.6], [7, -12.8]], 1.8) + arm(x, y, h, [[7.4, 0.4], [7, -14]], 1.7) + arm(x, y, h, [[5.2, -14], [8.8, -14.2]], 1.7);
  /** Someone who feels the way with a stick, and is led by the hand. */
  const led = (x: number, y: number, h: number) => { const g = h * 0.5; return person(x, y, h) + person(x + g, y - h * 0.03, h * 1.03, 0.4) + ink([[x + h * 0.1, y - h * 0.58], [x + g * 0.5, y - h * 0.42], [x + g - h * 0.1, y - h * 0.58]], 1.8 * Math.sqrt(h / 24)) + arm(x, y, h, [[-2.4, -14], [-5, -11.6], [-6, -12.4]], 1.8) + arm(x, y, h, [[-5.4, -13.4], [-8.6, 0.4]], 1.2); };
  /** Two people carry someone who sits up on a mat between them. */
  const mat = (x: number, y: number, h: number) => { const g = h * 0.72; const v = y - h * 0.36; return person(x - g, y, h) + person(x + g, y, h) + ink([[x - g + h * 0.08, y - h * 0.58], [x - g * 0.66, v]], 1.8 * Math.sqrt(h / 24)) + ink([[x + g - h * 0.08, y - h * 0.58], [x + g * 0.66, v]], 1.8 * Math.sqrt(h / 24)) + solid([[x - g * 0.72, v - 2], [x + g * 0.72, v - 2], [x + g * 0.7, v + h * 0.06], [x - g * 0.7, v + h * 0.06]], 'ochre', 1.5) + sits(x - g * 0.12, v - 1, h * 0.62, 1); };
  const draw = (L: number, floor: P[], bottom: number, edge: number, top: number, win: P[], foot: number, hills: P[], ask: P[], two: string, sick: string, w: number) => {
    const wall: P[] = [[L, top], [edge, top + 2], [edge + 3, foot], [L, foot]];
    const [a, b, c] = win; const d = (c[0] - a[0]) / 4;
    const h = (foot - top) / 6;
    const joints = Array.from({ length: 5 }, (_, i) => top + h * (i + 1)).flatMap((v, i): P[][] => [[[L, v], [edge + 1, v + 0.6]], ...[0, 1, 2].map((j): P[] => { const u = edge - 26 - j * 52 - (i % 2) * 24; return [[u, v], [u, v + h]]; })]).filter((s) => !(s[0][0] > a[0] - 3 && s[0][0] < c[0] + 3 && s[1][1] > b[1] && s[0][1] < a[1]) || s.length === 0);
    return [ink(hills, 1.5), field('glow', floor, bottom, 5), ink(floor, 1.7), solid(wall, 'shade', 2), strokes(joints, 1.1), shape('wash deeper', win, false), edges(win, 2), thread(ask, { w, taper: 0.35 }), ...[1, 2, 3].map((i) => line([[a[0] + d * i, a[1]], [a[0] + d * i, b[1]]], 2.6)), sick, two].join('');
  };
  return {
    ref: 'Luke 7:18-21',
    wide: draw(-130, [[-130, 206], [0, 204], [200, 200], [400, 206], [520, 202]], 289, 92, 34, box(30, 118, 38, 40), 214, [[60, 122], [130, 92], [210, 116], [300, 82], [400, 108], [520, 90]], [[48, 100], [82, 128], [104, 170], [96, 222], [118, 256], [170, 266], [230, 262], [276, 256]],
      person(126, 262, 88, 0.5) + person(162, 270, 90, 0.5), mat(322, 212, 52) + crutch(232, 218, 54) + led(286, 276, 62) + person(370, 276, 64, -0.4) + veiled(420, 222, 54) + person(450, 270, 66), 4),
    tall: draw(-150, [[-150, 430], [0, 424], [220, 420], [450, 428], [600, 420]], 689, 160, 96, box(50, 262, 72, 76), 446, [[130, 250], [210, 200], [310, 236], [420, 180], [600, 204]], [[86, 226], [146, 290], [184, 380], [150, 470], [90, 540], [110, 610], [190, 634], [260, 610]],
      person(92, 604, 170, 0.5) + person(154, 624, 174, 0.5), mat(330, 440, 96) + crutch(214, 456, 104) + led(290, 566, 118) + person(414, 568, 120, -0.4) + veiled(408, 684, 110, -0.4) + person(340, 688, 110, -0.4), 5.4),
  };
};

// ---------- The wedding at Cana: six stone jars, and a thread that runs along every brim ----------
const brims = (): Opening => {
  const jar = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); const o = put([...corner(-24, -92), [-23, -60], [-20, -34], [-12, -20], [-8, -14], ...corner(-15, 0), ...corner(15, 0), [8, -14], [12, -20], [20, -34], [23, -60], ...corner(24, -92)]);
    return `<g data-c="jar">${solid(o, 'shade', 2, true)}${shape('wash deep', put(ring(0, -92, 24, 6, 14)))}${ink(put(ring(0, -92, 24, 6, 14)), { w: 1.8, closed: true })}${strokes([put([[-22, -76], [0, -71], [22, -76]]), put([[-21.6, -72], [0, -67], [21.6, -72]]), put([[-17, -28], [0, -24], [17, -28]])], 1.2)}</g>`; };
  const brim = (x: number, y: number, s: number): P[] => move([[-27, -95], [-22, -90], [0, -85.6], [22, -90], [27, -95]], x, y, s);
  /** A servant who tips a jug to the right (dir 1) or to the left; the water ends at (u, v). */
  const pours = (x: number, y: number, h: number, dir: 1 | -1, u: number, v: number) => { const s = h / 24; const jug = move(turn([[-2.2, 3.8], [-3.6, 1.4], [-3.5, -1.4], [-1.9, -3.6], [-1.2, -5.2], [-2, -6.8], [2, -6.8], [1.2, -5.2], [1.9, -3.6], [3.5, -1.4], [3.6, 1.4], [2.2, 3.8]], 118 * dir), x + dir * 9.4 * s, y - 16.6 * s, s * 0.74); const grip = move(turn([[-1.4, -4.6], [-4.4, -4.6], [-5.4, -1.6], [-3.6, 0.8]].map(([a, b]): P => [a * dir, b]), 118 * dir), x + dir * 9.4 * s, y - 16.6 * s, s * 0.74); return person(x, y, h) + strokes([[[x + dir * 13.6 * s, y - 15 * s], [(x + dir * 14.4 * s + u) / 2, (y - 14 * s + v) / 2 - 4], [u, v]]], 4.6, 'depth') + ink(grip, 2.4) + solid(jug, 'paper', 1.6, true) + arm(x, y, h, [[dir * 2.4, -14.6], [dir * 5.4, -13], [dir * 8.4, -14.6]], 1.9) + arm(x, y, h, [[dir * 1.4, -16], [dir * 5, -18.6], [dir * 8.6, -19.4]], 1.9); };
  const feast = (x0: number, x1: number, y: number, h: number, guests: number[]) => guests.map((x) => person(x, y, h)).join('') + solid([[x0, y - h * 0.3], [x1, y - h * 0.31], [x1 - 2, y + 2], [x0 + 2, y + 2]], 'paper', 1.7) + guests.slice(1).map((x, i) => lamp((x + guests[i]) / 2, y - h * 0.32, h / 74)).join('');
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, room: P[], behind: string, rows: { jars: [number, number, number][]; people: string }[], line0: (rows: P[][]) => P[][], w: number) => [
    flat('deep', L, R, top, floor), shape('wash paper', room, false), shape('wash glow', room, false), behind, line(room, 2), field('ochre', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [(L + R) / 2, floor + 1], [R, floor]], 1.7),
    ...rows.map(({ jars, people }, i) => people + jars.map((j) => jar(...j)).join('') + thread(line0(rows.map((q) => q.jars.flatMap((j) => brim(...j))))[i], { w, taper: 0.1 }))].join('');
  return {
    ref: 'John 2:1-2, 6-7',
    wide: draw(-130, 520, -60, 190, 289, [[106, 190], [106, 36], [284, 34], [284, 190]], feast(116, 274, 188, 66, [130, 162, 195, 228, 260]), [{ jars: [[34, 272, 0.98], [98, 276, 1], [162, 273, 0.98], [226, 276, 1], [290, 273, 0.98], [354, 276, 1]], people: pours(30, 246, 128, 1, 100, 182) + pours(358, 246, 128, -1, 288, 180) }], ([a]) => [[[-130, 196], [-50, 210], [4, 190], ...a, [400, 196], [450, 208], [520, 196]]], 3.8),
    tall: draw(-150, 600, -130, 380, 689, [[90, 380], [90, 90], [360, 88], [360, 380]], feast(106, 344, 378, 120, [128, 176, 225, 274, 322]), [{ jars: [[128, 552, 1.12], [225, 555, 1.14], [322, 552, 1.12]], people: pours(24, 566, 196, 1, 134, 448) + pours(426, 566, 196, -1, 316, 448) }, { jars: [[80, 678, 1.12], [225, 682, 1.14], [370, 678, 1.12]], people: '' }], ([a, b]) => [[[-150, 450], [-40, 466], [60, 444], ...a, [390, 444], [500, 466], [600, 446]], [[-150, 550], [-60, 590], [20, 574], ...b, [434, 574], [520, 592], [600, 570]]], 5),
  };
};

// ---------- The temple cleared: sheep and oxen run for the gate, and the thread is a loose cord in the air ----------
const cord = (): Opening => {
  const ox = (x: number, y: number, s: number) => {
    // It runs to the left.
    const put = (pts: P[]) => move(pts, x, y, -s, s);
    const body = put([[44, -66], [54, -62], [66, -46], [64, -39], [54, -42], [46, -36], [38, -26], [18, -24], [-20, -27], [-38, -28], [-47, -42], [-44, -60], [-28, -66], [0, -63], [24, -72], [36, -70]]);
    const leg = (a: number, b: number) => solid(put([[a - 5, -30], [(a + b) / 2 - 3, -14], [b - 3, 0], [b + 3.6, 0], [(a + b) / 2 + 3.6, -14], [a + 6, -30]]), 'ochre', 1.5);
    return leg(-26, -38) + leg(32, 48) + leg(-36, -24) + leg(24, 18) + solid(body, 'ochre', 2, true) + ink(put([[46, -66], [48, -78], [58, -82]]), 2.6 * Math.sqrt(s)) + ink(put([[41, -67], [36, -78], [40, -86]]), 2.6 * Math.sqrt(s)) + ink(put([[40, -62], [32, -60], [30, -54]]), 2) + dot(...put([[54, -54]])[0], 1.7 * s) + ink(put([[-46, -56], [-58, -60], [-66, -50]]), 1.8);
  };
  const sheep = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, -s, s); const wool = put([[-13, -9], [-15, -15], [-10, -20], [-3, -19], [3, -21], [9, -18], [12, -13], [9, -7], [2, -6], [-7, -6]]); return `<g class="salt">${strokes([put([[-9, -8], [-14, 0]]), put([[-5, -7], [-3, 0]]), put([[5, -8], [3, 0]]), put([[8, -8], [14, -1]])], 2 * Math.sqrt(s)) + shape('wash paper', wool) + ink(wool, { w: 1.6, closed: true }) + blot(put([[10, -18], [15, -20], [21, -14], [19, -11], [12, -11]]))}</g>`; };
  const cage = (x: number, y: number, s: number) => { const o = move([[0, 0], [0, -26], [34, -26], [34, 0]], x, y, s); const dove = move([[7, -3], [6, -8], [11, -11], [18, -9], [21, -13], [25, -12], [24, -8], [19, -3]], x, y, s); return solid(o, 'glow', 1.7) + shape('wash paper', dove) + ink(dove, { w: 1.2, closed: true }) + strokes([6, 12, 18, 24, 30].map((a): P[] => move([[a - 1.4, 0], [a - 1.4, -26]], x, y, s)), 1); };
  const table = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(turn(pts, -38), x, y, s); return line(put([[-26, -4], [-30, -32]]), 3) + line(put([[24, -4], [28, -32]]), 3) + solid(put([[-38, -4], [-38, 4], [38, 4], [38, -4]]), 'ochre', 1.8); };
  const coins = (all: [number, number][], q: number) => all.map(([x, y], i) => { const o = ring(x, y, q, q * (0.45 + rnd(i) * 0.4), 8); return shape('wash ochre', o) + ink(o, { w: 1.2, closed: true }); }).join('');
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, gate: [number, number, number], cols: number[], k: number, herd: string, man: [number, number, number], lash: P[], art: string, w: number) => {
    const [x, half, high] = gate;
    const arch: P[] = [[x - half, floor], [x - half, high + half * 0.8], [x - half * 0.7, high + half * 0.24], [x, high], [x + half * 0.7, high + half * 0.24], [x + half, high + half * 0.8], [x + half, floor]];
    return [flat('shade', L, R, top, floor), ...cols.map((c) => { const o: P[] = [[c - 11 * k, floor], [c - 10 * k, top], [c + 10 * k, top], [c + 11 * k, floor]]; return shape('wash paper', o, false) + line([[c - 11 * k, floor], [c - 10 * k, top]], 1.7) + line([[c + 11 * k, floor], [c + 10 * k, top]], 1.7); }), shape('wash glow', arch, false), line(arch, 2.2),
      field('glow', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [(L + R) / 2, floor + 1], [R, floor]], 1.7), herd, art, thread(lash, { w, taper: 0.6 }), person(...man, -0.7), arm(...man, [[-2.6, -14.6], [-6, -16.4], [-8.4, -20.4]], 2.1)].join('');
  };
  return {
    ref: 'John 2:14-16',
    wide: draw(-130, 520, -60, 176, 289, [52, 46, 50], [-60, 150, 236, 330, 430], 1, sheep(46, 186, 1) + sheep(150, 190, 1.1) + sheep(14, 200, 1.1) + ox(96, 236, 0.86) + sheep(196, 202, 1.2) + ox(186, 268, 1) + sheep(52, 268, 1.4) + sheep(16, 246, 1.3) + sheep(112, 280, 1.4), [318, 256, 142], [[268, 136], [244, 100], [262, 70], [292, 76], [286, 108], [244, 122], [196, 104], [168, 74], [130, 66], [104, 82]], table(250, 262, 0.8) + cage(352, 258, 1) + cage(354, 231, 0.9) + coins([[238, 276], [252, 284], [222, 282], [292, 282], [310, 276], [264, 278]], 4), 3.8),
    tall: draw(-150, 600, -130, 400, 689, [112, 88, 160], [-80, 236, 340, 444, 550], 1.6, sheep(66, 420, 1.7) + sheep(200, 430, 1.9) + ox(120, 500, 1.3) + sheep(262, 456, 2) + ox(200, 606, 1.7) + sheep(60, 560, 2.2) + sheep(80, 660, 2.4) + sheep(170, 676, 2.4), [352, 590, 236], [[269, 388], [226, 336], [250, 278], [300, 280], [300, 336], [240, 360], [180, 330], [140, 262], [90, 230], [50, 250]], table(306, 666, 1.4) + cage(386, 620, 1.6) + cage(390, 577, 1.4) + coins([[232, 672], [340, 676], [360, 660], [256, 646], [250, 686], [380, 684]], 6.4), 5),
  };
};

// ---------- The official's son: he has only a word to go on, and it reaches the child before him ----------
const word = (): Opening => {
  const draw = (ranges: P[][], bottom: number, cana: string, sick: [number, number, number], from: P, man: [number, number, number], lake: P[], low: number, w: number) => {
    const [x, y, s] = sick; const put = (pts: P[]) => move(pts, x, y, s);
    const child = [solid(put([[-40, -4], [-40, -12], [34, -12], [34, -4]]), 'ochre', 1.6), line(put([[-37, -4], [-37, 2]]), 2.6), line(put([[31, -4], [31, 2]]), 2.6), head(...put([[-29, -18]])[0], 5 * s), solid(put([[-23, -12], [-20, -20], [-4, -22], [16, -20], [32, -16], [33, -12]]), 'paper', 1.6, true)].join('');
    const room = put([[-56, 2], [-56, -66], [62, -66], [62, 2]]);
    return [field('water', lake, low, 4), ...ranges.map((h, i) => field(i ? 'glow' : 'shade', h, bottom, 5) + ink(h, 1.7)), cana,
      shape('wash paper', room, false), shape('wash glow', room, false), line([...room, room[0]], 2.2), child, veiled(...put([[46, 2]])[0], 52 * s, -0.6), arm(...put([[46, 2]])[0], 52 * s, [[-2.4, -13.6], [-5, -10.6], [-7.4, -9.6]], 1.8), thread([from, put([[-29, -25]])[0]], { w, taper: 0.2, step: 9 }), person(...man, 0.5), arm(...man, [[2.6, -14], [5.2, -11.4], [7.2, -12.2]], 1.8), arm(...man, [[7.4, 1.4], [7, -16]], 1.3)].join('');
  };
  const home = (x: number, y: number, s: number) => solid(move([[-20, 0], [-20, -26], [18, -26], [18, 0]], x, y, s), 'ochre', 1.7) + solid(move([[2, 0], [2, -15], [11, -15], [11, 0]], x, y, s), 'paper', 1.4) + solid(move([[-44, 2], [-44, -18], [-22, -18], [-22, 2]], x, y, s), 'shade', 1.5);
  return {
    ref: 'John 4:46-50',
    wide: draw([[[-130, 40], [-40, 60], [40, 82], [110, 100], [180, 128], [260, 134], [340, 150], [520, 160]], [[-130, 120], [-20, 116], [50, 130], [120, 166], [200, 200], [270, 232], [350, 240], [520, 246]]], 289, home(44, 128, 1), [312, 262, 1.02], [52, 118], [172, 194, 62], [[240, 118], [320, 112], [420, 116], [520, 112]], 200, 3.6),
    tall: draw([[[-150, 140], [-40, 160], [70, 200], [170, 240], [270, 280], [380, 300], [600, 330]], [[-150, 270], [-20, 262], [80, 290], [170, 360], [240, 440], [300, 530], [390, 560], [600, 570]]], 689, home(82, 288, 1.6), [320, 644, 1.62], [96, 274], [166, 384, 116], [[250, 262], [360, 250], [480, 256], [600, 250]], 400, 5),
  };
};

// ---------- Jairus and the woman: a crowd of robes, and one hand that reaches for a hem ----------
const hem = (): Opening => {
  const draw = (top: number, ground: number, bottom: number, L: number, R: number, robes: [number, number, number, string][], his: [number, number, number], woman: [number, number, number], reach: P[], k: number, w: number) => {
    const robe = ([x, half, low, cls]: [number, number, number, string]) => { const o: P[] = [[x - half * 0.7, top], [x - half * 0.8, (top + low) / 2], [x - half, low - 6 * k], [x - half * 0.5, low], [x, low - 2 * k], [x + half * 0.5, low + 1], [x + half, low - 6 * k], [x + half * 0.8, (top + low) / 2], [x + half * 0.7, top]];
      const foot = (a: number) => blot(move([[-6, 0], [-6, -7], [4, -7], [12, -3], [12, 1], [-5, 1]], a, low + 8 * k, k));
      return foot(x - half * 0.4) + foot(x + half * 0.35) + shape('wash paper', curve(o, false, 8), false) + shape(`wash ${cls}`, curve(o, false, 8), false) + ink(o, 2) + strokes([-0.45, 0.05, 0.5].map((u, i): P[] => [[x + half * u, low - 10 * k], [x + half * u * 0.86, low - (50 + rnd(x + i) * 60) * k], [x + half * u * 0.8, low - (90 + rnd(x + i) * 80) * k]]), 1.3); };
    const [x, half, low] = his;
    const edge: P[] = [[x - half * 1.02, low - 7 * k], [x - half * 0.5, low - 1 * k], [x, low - 3 * k], [x + half * 0.5, low], [x + half * 1.02, low - 7 * k]];
    const fringe = Array.from({ length: 13 }, (_, i): P[] => { const u = -0.92 + i * 0.153; const a = x + half * u; const b = low - 2 * k - Math.abs(u) * 3 * k; return [[a, b], [a + (rnd(i) - 0.5) * 3, b + 9 * k]]; });
    return [field('ochre', [[L, ground], [R, ground]], bottom, 5), ...robes.filter((q) => q[2] < low).map(robe), robe([x, half, low, 'paper']), strokes(fringe, 1.9 * k, 'thread'), thread(edge, { w, taper: 0.1 }), ...robes.filter((q) => q[2] >= low).map(robe), kneels(...woman), ink(reach, { w: 5.4 * k, taper: 0.4 })].join('');
  };
  return {
    ref: 'Mark 5:24-29',
    wide: draw(-60, 170, 289, -130, 520, [[14, 30, 196, 'deep'], [82, 32, 204, 'shade'], [150, 28, 192, 'deeper'], [310, 34, 200, 'deep'], [378, 32, 206, 'shade'], [-60, 34, 204, 'shade'], [446, 34, 198, 'deeper'], [508, 30, 206, 'deep'], [-120, 30, 198, 'deep']], [232, 46, 226], [108, 280, 124], [[128, 212], [146, 234], [166, 238], [182, 226], [190, 219]], 0.9, 5),
    tall: draw(-130, 420, 689, -150, 600, [[6, 50, 470, 'deep'], [112, 50, 486, 'shade'], [424, 54, 480, 'deeper'], [-100, 52, 484, 'shade'], [530, 52, 486, 'shade'], [200, 44, 462, 'deeper']], [300, 78, 540], [108, 672, 226], [[140, 546], [166, 584], [194, 586], [216, 552], [228, 532]], 1.7, 7.4),
  };
};

// ---------- The paralysed man: four people on the roof, and four ropes that hold ----------
const ropes = (): Opening => {
  const draw = (x0: number, x1: number, roof: number, thick: number, floor: number, bottom: number, L: number, R: number, gap: [number, number], up: [number, number, number, 1 | -1, number][], bed: [number, number, number], inside: string, outside: string, hills: P[], k: number, w: number) => {
    const [a, b] = gap; const [x, y, s] = bed; const put = (pts: P[]) => move(pts, x, y, s);
    const slab = (p: number, q: number) => solid([[p, roof], [q, roof + 1], [q - 2 * k, roof + thick], [p + 2 * k, roof + thick]], 'ochre', 2);
    const man = [solid(put([[-46, 0], [46, 0], [44, 6], [-44, 6]]), 'ochre', 1.8), blot(put([[-27, 0], [-28, -8], [-16, -12], [2, -11], [22, -8], [41, -6], [42, 0]])), head(...put([[-35, -8]])[0], 7 * s)].join('');
    const rope = ([px, py, h, dir, end]: [number, number, number, 1 | -1, number]) => thread([[px + (dir * 7.4 * h) / 24, py - (9.4 * h) / 24], put([[end, 0]])[0]], { w, taper: 0.1 });
    return [ink(hills, 1.5), field('glow', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [(L + R) / 2, floor + 1], [R, floor]], 1.7), outside, shape('wash paper', [[x0, roof + thick], [x1, roof + thick], [x1, floor], [x0, floor]], false), shape('wash shade', [[x0, roof + thick], [x1, roof + thick], [x1, floor], [x0, floor]], false),
      shape('wash paper', [[a, roof + thick], [b, roof + thick], [b + 34 * k, floor], [a - 34 * k, floor]], false), shape('wash glow', [[a, roof + thick], [b, roof + thick], [b + 34 * k, floor], [a - 34 * k, floor]], false), line([[x0, roof], [x0, floor]], 2.4), line([[x1, roof], [x1, floor]], 2.4), slab(x0 - 8 * k, a), slab(b, x1 + 8 * k), ...up.map(rope), man,
      ...up.map(([px, py, h, dir]) => `<g data-c="carrier">${person(px, py, h, dir * 0.8)}${arm(px, py, h, [[dir * 2.6, -14.4], [dir * 5.6, -11], [dir * 7.6, -9.2]], 2)}</g>`), inside].join('');
  };
  const steps = (x: number, y: number, k: number, n: number, up: number) => solid([[x, y], [x, y - up], ...Array.from({ length: n }, (_, i): P[] => [[x + k * (i + 1), y - up * (1 - i / n)], [x + k * (i + 1), y - up * (1 - (i + 1) / n)]]).flat()], 'shade', 1.8);
  const all = (list: [number, number, number][]) => list.sort((p, q) => p[1] - q[1]).map(([x, y, h], i) => (i % 3 === 1 ? veiled(x, y, h) : person(x, y, h))).join('');
  return {
    ref: 'Mark 2:1-4',
    wide: draw(36, 330, 104, 13, 262, 289, -130, 520, [138, 232], [[88, 106, 66, 1, -44], [124, 109, 70, 1, -16], [282, 106, 66, -1, 44], [246, 109, 70, -1, 16]], [185, 176, 0.92], all([[60, 254, 66], [88, 260, 70], [116, 254, 66], [140, 262, 68], [232, 262, 68], [258, 254, 66], [284, 260, 70], [310, 254, 66], [186, 262, 66]]), steps(331, 262, 13, 9, 156) + all([[8, 264, 66], [-20, 268, 68], [-48, 262, 66], [22, 274, 70]]), [[-130, 70], [-40, 50], [40, 62], [200, 40], [330, 56], [430, 34], [520, 48]], 1, 3.2),
    tall: draw(34, 396, 300, 22, 632, 689, -150, 600, [150, 282], [[74, 302, 124, 1, -44], [130, 308, 130, 1, -16], [358, 302, 124, -1, 44], [302, 308, 130, -1, 16]], [216, 446, 1.36], all([[64, 622, 116], [112, 630, 120], [160, 622, 116], [280, 622, 116], [328, 630, 120], [372, 622, 116], [220, 640, 120]]), steps(397, 632, 22, 9, 330) + all([[0, 640, 124], [-50, 634, 122], [-100, 642, 124]]), [[-150, 180], [-30, 136], [90, 166], [220, 110], [340, 148], [460, 96], [600, 130]], 1.6, 4.2),
  };
};

// ---------- Lord of the Sabbath: hungry people walk through the grain, and a hand closes round one stalk ----------
const stalk = (): Opening => {
  const ear = (x: number, y: number, s: number, lean: number): P[][] => { const put = (pts: P[]) => move(turn(pts, lean), x, y, s); return [...[0, 1, 2, 3].flatMap((i): P[][] => [put([[0, -i * 5], [-4.4, -3 - i * 5], [-3.4, -8 - i * 5]]), put([[0, -i * 5], [4.4, -3 - i * 5], [3.4, -8 - i * 5]])]), put([[0, 4], [0, -18], [0, -26]])]; };
  /** A short bent stroke with a point at both ends, in four points: there are hundreds of them. */
  const quills = (all: P[][], w: number) => `<path class="ink" d="${all.map(([a, b, c]) => { const [u, v] = [c[0] - a[0], c[1] - a[1]]; const l = (Math.hypot(u, v) || 1) / (w * 0.7); return `M${[a, [b[0] - v / l, b[1] + u / l] as P, c, [b[0] + v / l, b[1] - u / l] as P].map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`; }).join('')}"/>`;
  const draw = (L: number, edge: number, R: number, high: number, base: number, bottom: number, hills: P[], walkers: string, n: number, s: number, picker: [number, number, number], one: [P[], number], watch: string, w: number) => {
    const top: P[] = Array.from({ length: n }, (_, i): P => [L + ((edge - L) * i) / (n - 1), high + (rnd(i) - 0.5) * 16 * s]);
    const grain: P[] = [...top, [edge + 7 * s, high + 30 * s], [edge + 9 * s, base], [L, base]];
    const more = Array.from({ length: n * 2 }, (_, i): [P, number] => [[L + 6 + ((i % n) + 0.5 + (rnd(i + 50) - 0.5) * 0.5) * ((edge - L - 12) / n), high + (i < n ? 34 : 62) * s + rnd(i + 90) * 12 * s], (rnd(i + 5) - 0.5) * 24]);
    const [x, y, h] = picker; const [stem, tilt] = one; const tip = stem[stem.length - 1];
    return [ink(hills, 1.5), field('glow', [[L, base - 14 * s], [R, base - 12 * s]], bottom, 5), ink([[edge, base - 12 * s], [R, base - 12 * s]], 1.7), walkers, person(x, y, h, 0.6), shape('wash paper', grain, false), shape('wash ochre', grain, false),
      quills(top.flatMap(([a, b], i) => ear(a, b, s, (rnd(i + 20) - 0.5) * 26)), 1.6), strokes(top.map(([a, b], i): P[] => [[a, b + 4 * s], [a + (rnd(i) - 0.5) * 8, b + (46 + rnd(i + 2) * 40) * s]]), 1.1), quills(more.flatMap(([[a, b], d]) => ear(a, b, s * 0.8, d)), 1.2),
      thread(stem, { w, taper: 0.3 }), strokes(ear(tip[0], tip[1], s * 1.7, tilt), w * 0.8, 'thread'), ink([[x + h * 0.11, y - h * 0.58], [x + h * 0.26, y - h * 0.47], [stem[2][0], stem[2][1]]], 2 * Math.sqrt(h / 24)), dot(stem[2][0], stem[2][1], h * 0.045), watch].join('');
  };
  return {
    ref: 'Mark 2:23-24',
    wide: draw(-130, 296, 520, 176, 264, 289, [[-130, 92], [-30, 74], [70, 88], [180, 60], [290, 78], [400, 58], [520, 74]], person(238, 252, 140, -0.3) + person(58, 252, 138, 0.5) + person(8, 252, 142, 0.5) + person(-50, 252, 138, 0.5), 27, 1, [124, 252, 144], [[[196, 266], [192, 226], [184, 186], [186, 164]], 14], person(334, 264, 124, -0.4) + arm(334, 264, 124, [[-2.4, -14.4], [-5.6, -13.6], [-8.6, -15.6]], 1.9) + person(372, 268, 126, -0.4), 4),
    tall: draw(-150, 322, 600, 440, 628, 689, [[-150, 210], [-30, 170], [90, 200], [200, 140], [320, 180], [440, 136], [600, 170]], person(284, 606, 280, -0.3) + person(34, 606, 276, 0.5) + person(-70, 606, 280, 0.5), 20, 1.8, [134, 606, 300], [[[250, 632], [246, 540], [224, 462], [222, 400]], 10], person(378, 632, 224, -0.4) + arm(378, 632, 224, [[-2.4, -14.4], [-4.6, -12.6], [-6.4, -15]], 1.9) + person(438, 654, 228, -0.4), 5.4),
  };
};

// ---------- Five loaves and two fish: a boy's small basket, and a hillside of people ----------
const basket = (): Opening => {
  /** People who sit together in rows, far away: each a body and a head. */
  const group = (x: number, y: number, cols: number, rows: number, h: number) => Array.from({ length: cols * rows }, (_, i) => { const a = x + (i % cols) * h * 0.92 + (Math.floor(i / cols) % 2) * h * 0.4 + (rnd(i + x) - 0.5) * h * 0.2; const b = y + Math.floor(i / cols) * h * 0.86; const q = n1(h * 0.19); return `M${n1(a)} ${n1(b)}q${n1(h * 0.36)} ${n1(-h)} ${n1(h * 0.72)} 0zm${n1(h * 0.36 - Number(q))} ${n1(-h * 0.68)}a${q} ${q} 0 1 0 0.1-0.4z`.replace(/ -/g, '-').replace(/\b0\./g, '.'); }).join('');
  const draw = (hill: P[], back: P[], sun: [number, number, number], bottom: number, groups: [number, number, number, number, number][], way: P[], boy: [number, number, number], at: [number, number, number], grass: string, w: number) => {
    const [x, y, s] = at; const put = (pts: P[]) => move(pts, x, y, s); const [bx, by, h] = boy;
    const loaf = (a: number, b: number) => { const o = put(ring(a, b, 10, 5.6, 10)); return `<g data-c="loaf">${shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.6, closed: true })}</g>` + strokes([put([[a - 5, b - 1.4], [a, b - 2.8], [a + 5, b - 1.4]])], 1.1); };
    const fish = (a: number, b: number, deg: number) => { const f = (pts: P[]) => put(turn(pts, deg).map(([u, v]): P => [u + a, v + b])); const o = f([[-15, 0], [-8, -4.2], [3, -4], [10, -0.8], [17, -4.4], [16, 4.4], [10, 0.8], [3, 4], [-8, 4.2]]); return `<g data-c="fish">${shape('wash paper', o) + shape('wash water', o) + ink(o, { w: 1.6, closed: true })}</g>` + dot(...f([[-11, -1]])[0], 1.1 * s); };
    const dish = [solid(put([[-52, 0], [-44, 14], [-24, 24], [0, 28], [24, 24], [44, 14], [52, 0], [0, -6]]), 'ochre', 2, true), strokes([-38, -26, -13, 0, 13, 26, 38].map((a): P[] => put([[a * 1.1, 6 + 14 * Math.sqrt(1 - (a / 50) ** 2)], [a, 1 + 24 * Math.sqrt(1 - (a / 50) ** 2)]])), 1.2), solid(put(ring(0, 0, 52, 19, 16)), 'paper', 2, true)].join('');
    return [ink(back, 1.5), shape('wash ochre', ring(sun[0], sun[1], sun[2], sun[2], 14)), field('glow', hill, bottom, 5), ink(hill, 1.7), `<path class="ink" d="${groups.map((g) => group(...g)).join('')}"/>`, thread(way, { w, taper: 0.85, step: 5 }), grass,
      person(bx, by, h, 0.5), dish, loaf(-32, -4), loaf(-12, -10), loaf(10, -10.6), loaf(31, -5), loaf(-20, 6), fish(8, 1.6, 4), fish(17, 10.4, -7),
      ink([[bx + h * 0.1, by - h * 0.6], [(bx + x) / 2 - 8 * s, y + 12 * s], put([[-34, 18]])[0]], 2 * Math.sqrt(h / 24))].join('');
  };
  return {
    ref: 'John 6:5-10; Mark 6:39-40',
    wide: draw([[-130, 124], [-30, 104], [60, 76], [150, 54], [240, 46], [330, 58], [420, 86], [520, 100]], [[-130, 70], [-20, 84], [60, 76]], [30, 62, 15], 289,
      [[214, 60, 8, 4, 5], [274, 66, 8, 4, 5], [150, 74, 8, 4, 5.4], [212, 90, 9, 4, 5.8], [282, 96, 9, 4, 5.8], [346, 88, 8, 4, 5.6], [98, 106, 9, 4, 6.4], [172, 124, 10, 4, 6.8], [260, 130, 10, 4, 6.8], [344, 124, 9, 4, 6.6], [214, 168, 10, 4, 7.8], [308, 172, 10, 4, 7.8], [-10, 118, 9, 4, 6.6]],
      [[208, 226], [240, 230], [290, 222], [302, 196], [294, 160], [240, 156], [180, 160], [150, 142], [166, 116], [204, 108], [264, 122], [276, 100], [272, 82], [264, 58], [252, 46]], [66, 280, 136], [146, 224, 1.24], tufts([[250, 262], [330, 252], [300, 278], [370, 276], [14, 270]], 0.9), 4.2),
    tall: draw([[-150, 300], [-40, 262], [70, 200], [180, 150], [280, 130], [370, 156], [460, 210], [600, 250]], [[-150, 180], [-20, 210], [70, 200]], [64, 180, 28], 689,
      [[236, 152, 8, 4, 8], [150, 180, 8, 4, 8.6], [240, 204, 8, 4, 9], [326, 202, 8, 4, 9], [70, 232, 9, 4, 9.8], [180, 256, 9, 4, 10], [300, 260, 9, 4, 10], [30, 306, 9, 4, 11], [156, 326, 10, 4, 11.4], [292, 330, 10, 4, 11.4], [200, 402, 10, 4, 13], [334, 406, 8, 4, 13]],
      [[374, 562], [414, 544], [424, 484], [360, 470], [250, 476], [178, 456], [150, 390], [130, 350], [146, 300], [260, 308], [282, 270], [288, 240], [318, 190], [300, 150], [284, 130]], [88, 672, 262], [252, 566, 2.4], tufts([[20, 470], [390, 600], [340, 664], [420, 660], [14, 610], [200, 660]], 1.6), 5.6),
  };
};

/** Uneven waves from left to right, as pen strokes. */
const swell = (all: [number, number, number][], w = 1.6) => strokes(all.map(([x, y, l]): P[] => [[x - l / 2, y], [x - l * 0.2, y - l * 0.16], [x + l * 0.06, y - l * 0.24], [x + l * 0.2, y - l * 0.14], [x + l * 0.12, y - l * 0.05]]), w);
/** An open fishing boat, about 150 long, that lies on the water at (x, y). The people in it are drawn between its two sides. */
const boat = (x: number, y: number, s: number, deg: number, people: string, mast = true) => {
  const put = (pts: P[]) => move(turn(pts, deg), x, y, s);
  const hull = put([[-78, -36], [-60, -8], [-40, 4], [38, 4], [60, -8], [80, -42], [56, -26], [0, -20], [-54, -24]]);
  return (mast ? line(put([[4, -20], [4, -120]]), 3 * Math.sqrt(s)) + line(put([[-34, -98], [44, -106]]), 2.4 * Math.sqrt(s)) + solid(put([[-32, -98], [42, -106], [40, -98], [18, -95], [0, -98], [-18, -92], [-32, -92]]), 'paper', 1.4, true) : '') + people + solid(hull, 'ochre', 2, true) + strokes([put([[-62, -16], [0, -10], [64, -20]]), put([[-48, -4], [0, 0], [46, -5]])], 1.3);
};

// ---------- Walking on the sea: wind and waves against the boat, and one still line that comes across the water ----------
const across = (): Opening => {
  const draw = (L: number, R: number, top: number, sea: number, bottom: number, shore: P[], still: P[], comes: [number, number, number], ship: [number, number, number, number], waves: [number, number, number][], near: P[], more: [number, number, number][], gusts: P[][], w: number) => {
    const [x, y, s, deg] = ship; const put = (pts: P[]) => move(turn(pts, deg), x, y, s);
    const men = [-50, -30, -10, 12, 32, 52].map((a, i) => { const [u, v] = put([[a, -14]])[0]; return person(u, v, 46 * s, i % 2 ? -0.9 : -1.4); }).join('');
    const oars = strokes([-34, -12, 10, 32].map((a): P[] => put([[a + 12, -34], [a, -14], [a - 20, 22]])), 2.6 * Math.sqrt(s));
    return [flat('deeper', L, R, top, sea + 2), field('deep', [[L, sea], [R, sea]], bottom, 5), solid(shore, 'shade', 1.7), strokes(gusts, 1.3), swell(waves), thread(still, { w, taper: 0.75, step: 6 }), person(...comes), boat(x, y, s, deg, men), oars, field('water', near, bottom, 5), ink(near, 1.8), swell(more, 1.8)].join('');
  };
  return {
    ref: 'Matthew 14:24-27',
    wide: draw(-130, 520, -60, 112, 289, [[-130, 113], [-130, 74], [-80, 60], [-30, 72], [20, 88], [62, 104], [80, 113]], [[30, 116], [70, 124], [110, 142], [150, 160], [196, 184]], [104, 142, 42], [276, 224, 0.92, -9], [[40, 150, 40], [180, 136, 34], [250, 130, 30], [330, 134, 34], [370, 160, 40], [60, 190, 48], [130, 200, 44], [150, 126, 24], [-60, 160, 46], [440, 150, 40], [10, 128, 26]],
      [[-130, 236], [-70, 214], [-20, 232], [40, 238], [90, 216], [130, 234], [200, 246], [250, 226], [300, 238], [356, 212], [400, 230], [460, 236], [520, 214]], [[30, 268, 54], [120, 272, 56], [200, 272, 50], [290, 268, 56], [360, 266, 50], [-60, 262, 50], [450, 268, 54]], [[[390, 40], [340, 36], [300, 46], [250, 40]], [[380, 66], [330, 70], [290, 62]], [[250, 22], [200, 26], [160, 18]], [[230, 58], [190, 54], [150, 62]], [[340, 14], [310, 18], [280, 12]], [[480, 30], [440, 36], [410, 28]]], 4),
    tall: draw(-150, 600, -130, 250, 689, [[-150, 252], [-150, 170], [-80, 136], [-10, 160], [60, 196], [130, 232], [160, 252]], [[80, 256], [130, 276], [164, 306], [184, 334], [196, 366]], [172, 324, 84], [272, 556, 1.5, -10], [[60, 320, 70], [250, 290, 56], [340, 284, 60], [400, 330, 70], [40, 400, 84], [110, 440, 76], [280, 340, 60], [30, 278, 44], [-80, 340, 80], [500, 320, 70]],
      [[-150, 580], [-70, 546], [0, 578], [70, 590], [130, 560], [190, 586], [260, 604], [330, 572], [390, 590], [450, 552], [530, 556], [600, 530]], [[50, 636, 90], [170, 652, 94], [290, 646, 90], [400, 634, 84], [-70, 620, 90], [510, 620, 90]], [[[450, 90], [380, 82], [310, 98], [240, 88]], [[430, 140], [360, 148], [300, 136]], [[260, 40], [190, 48], [120, 34]], [[230, 130], [170, 122], [110, 136]], [[420, 30], [370, 38], [320, 28]], [[560, 80], [510, 90], [460, 76]]], 5.4),
  };
};

// ---------- The storm: the thread is the edge of a wave, and in the stern someone is asleep ----------
const crest = (): Opening => {
  const draw = (L: number, R: number, top: number, sky: P[], wave: P[], lip: P[], inner: P[][], ship: [number, number, number, number], near: P[], bottom: number, drops: [number, number, number][], far: string, w: number) => {
    const [x, y, s, deg] = ship; const put = (pts: P[]) => move(turn(pts, deg), x, y, s);
    const man = (a: number, lean: number, h: number) => { const [u, v] = put([[a, -10]])[0]; return person(u, v, h * s, lean); };
    const reach = (a: number, h: number, pts: P[]) => { const [u, v] = put([[a, -10]])[0]; return arm(u, v, h * s, pts, 1.8); };
    const sleeper = solid(put([[-76, -38], [-72, -50], [-58, -50], [-54, -36]]), 'paper', 1.4, true) + blot(put([[-56, -36], [-52, -45], [-38, -46], [-20, -38], [-14, -28], [-30, -22], [-52, -26]])) + head(...put([[-60, -47]])[0], 7 * s);
    const men = man(4, 0.9, 52) + reach(4, 52, [[-2.4, -14.4], [-5.6, -11.6], [-9, -10.6]]) + man(26, -1.2, 54) + reach(26, 54, [[-2.4, -14.4], [-5.4, -17.4], [-6.4, -21.4]]) + man(46, 0.6, 50) + reach(46, 50, [[2.4, -14.4], [6, -12], [8.4, -9]]) + man(62, 0.8, 46);
    return [shape('wash shade', sky, false), field('water', [[L, sky[2][1]], [R, sky[2][1]]], bottom, 5), far, shape('wash deeper', wave, false), strokes(inner, 1.5), thread(lip, { w, taper: 0.35 }), drops.map((d) => dot(...d)).join(''), boat(x, y, s, deg, men + sleeper, false), field('deep', near, bottom, 5), ink(near, 1.9)].join('');
  };
  const sail = (x: number, y: number, s: number, deg: number) => blot(move(turn([[-16, -5], [-10, 2], [10, 2], [16, -6]], deg), x, y, s), false) + line(move(turn([[0, -4], [0, -30]], deg), x, y, s), 1.8);
  return {
    ref: 'Mark 4:36-38',
    wide: draw(-130, 520, -60, [[-130, -60], [520, -60], [520, 176], [-130, 176]], [[-130, 270], ...curve([[-130, 150], [-60, 130], [0, 90], [60, 46], [130, 18], [200, 24], [246, 52], [258, 86], [240, 108]], false, 8), ...curve([[240, 108], [222, 88], [190, 76], [158, 92], [140, 132], [152, 184], [200, 226], [280, 214], [380, 196], [520, 186]], false, 8), [520, 270]], [[-130, 150], [-60, 130], [0, 90], [60, 46], [130, 18], [200, 24], [246, 52], [258, 86], [240, 108], [220, 102], [220, 86]],
      [[[-60, 180], [0, 138], [50, 92], [110, 58]], [[-30, 220], [30, 168], [70, 124], [120, 82]], [[40, 240], [76, 196], [104, 148], [122, 112]], [[96, 236], [112, 196], [122, 166]]], [272, 240, 0.98, -13], [[-130, 262], [-50, 246], [30, 258], [110, 238], [180, 250], [250, 258], [320, 240], [400, 250], [520, 238]], 289, [[270, 100, 2.4], [286, 84, 1.8], [252, 118, 2], [276, 124, 1.6], [234, 114, 1.8], [292, 108, 1.5]], sail(334, 176, 0.8, 12) + sail(376, 178, 0.6, -10), 4.6),
    tall: draw(-150, 600, -130, [[-150, -130], [600, -130], [600, 400], [-150, 400]], [[-150, 660], ...curve([[-150, 380], [-70, 330], [0, 240], [60, 140], [140, 70], [236, 58], [310, 102], [338, 170], [316, 216]], false, 9), ...curve([[316, 216], [286, 180], [236, 156], [186, 184], [156, 260], [160, 360], [210, 450], [320, 440], [440, 400], [600, 380]], false, 9), [600, 660]], [[-150, 380], [-70, 330], [0, 240], [60, 140], [140, 70], [236, 58], [310, 102], [338, 170], [316, 216], [280, 208], [280, 178]],
      [[[-60, 440], [10, 350], [60, 240], [130, 140]], [[-20, 540], [50, 430], [90, 320], [140, 210]], [[60, 540], [100, 460], [124, 370], [136, 300]], [[120, 540], [140, 480], [146, 430]]], [262, 560, 1.55, -13], [[-150, 620], [-50, 586], [50, 612], [140, 574], [230, 596], [320, 606], [400, 576], [500, 600], [600, 580]], 689, [[350, 220, 4], [372, 190, 3], [330, 250, 3.2], [362, 262, 2.6], [306, 244, 3], [386, 236, 2.4]], sail(380, 404, 1.3, 12) + sail(432, 392, 1, -10), 6),
  };
};

// ---------- The man among the tombs: he stands far off and alone, and the line of a boat comes to land below ----------
const shoreLine = (): Opening => {
  const tomb = (x: number, y: number, s: number) => solid(move([[-13, 0], [-13, -17], [-8, -25], [0, -28], [8, -25], [13, -17], [13, 0]], x, y, s), 'deeper', 1.8) + ink(move([[-19, 1], [-19, -19], [-11, -31], [0, -34], [11, -31], [19, -19], [19, 1]], x, y, s), 1.4);
  const draw = (far: P[], place: string, hill: P[], sea: P[], bottom: number, tombs: [number, number, number][], man: [number, number, number], line0: P[], ship: [number, number, number, number], crew: number[], ashore: string, waves: [number, number, number][], rocks: P[][], grass: string, w: number) => {
    const [x, y, s, deg] = ship;
    const men = crew.map((a) => { const [u, v] = move(turn([[a, -12]], deg), x, y, s)[0]; return person(u, v, 48 * s); }).join('');
    return [ink(far, 1.4), place, field('shade', hill, bottom, 5), ink(hill, 2), strokes(rocks, 1.3), ...tombs.map((q) => tomb(...q)), grass, field('water', sea, bottom, 5), ink(sea, 1.7), strokes(waves.map(([a, b, l]): P[] => [[a, b], [a + l * 0.25, b - 2.4], [a + l * 0.5, b + 0.6], [a + l * 0.75, b - 2], [a + l, b + 0.4]]), 1.3, 'depth'), thread(line0, { w, taper: 0.4 }), person(...man), ashore, boat(x, y, s, deg, men)].join('');
  };
  return {
    ref: 'Mark 5:1-6',
    wide: draw([[-130, 60], [-20, 48], [100, 62], [220, 78], [320, 70], [430, 76], [520, 66]], town(352, 72, 0.6), [[-130, 40], [-50, 34], [30, 30], [100, 40], [170, 76], [230, 128], [290, 172], [360, 196], [440, 204], [520, 200]], [[-130, 268], [-40, 262], [60, 262], [140, 254], [210, 232], [290, 216], [400, 212], [520, 210]], 289, [[-30, 104, 1.1], [30, 88, 1.1], [92, 100, 1.2], [22, 156, 1.25], [100, 172, 1.35], [-60, 170, 1.2]], [152, 168, 44],
      [[260, 236], [236, 226], [214, 210], [222, 194], [204, 182], [180, 180], [160, 172]], [316, 256, 0.72, 3], [-14, 14, 36], person(214, 232, 46) + person(234, 226, 45), [[120, 274, 40], [200, 270, 40], [370, 240, 34], [10, 276, 40], [360, 274, 40], [-80, 278, 40]], [[[60, 60], [70, 74], [66, 88]], [[130, 80], [142, 98], [138, 112]], [[56, 190], [70, 206], [64, 222]], [[180, 120], [194, 142], [190, 152]], [[140, 206], [154, 220]], [[4, 200], [14, 214], [8, 230]]], tufts([[250, 178], [140, 232], [44, 238], [300, 200], [176, 210]], 0.8), 4),
    tall: draw([[-150, 170], [-20, 150], [130, 166], [260, 190], [370, 178], [480, 190], [600, 172]], town(392, 180, 0.9), [[-150, 110], [-50, 100], [40, 96], [130, 116], [210, 180], [280, 270], [350, 350], [430, 392], [600, 410]], [[-150, 600], [-40, 590], [80, 586], [170, 560], [250, 520], [340, 494], [460, 486], [600, 480]], 689, [[-10, 230, 1.8], [84, 196, 1.8], [172, 260, 2], [60, 346, 2.1], [190, 392, 2.2], [40, 480, 2.3], [-70, 380, 2]], [284, 398, 84],
      [[270, 560], [236, 530], [240, 492], [292, 470], [330, 446], [320, 418], [292, 404]], [320, 628, 1.12, 3], [-14, 14, 36], person(196, 560, 82) + person(232, 546, 80), [[60, 630, 70], [140, 656, 70], [380, 540, 56], [20, 668, 60], [360, 668, 60], [-80, 640, 70]], [[[130, 140], [146, 166], [138, 190]], [[240, 250], [262, 284], [254, 310]], [[110, 270], [130, 296], [120, 320]], [[120, 440], [140, 470], [132, 500]], [[340, 380], [360, 404], [354, 424]], [[10, 280], [24, 304], [16, 330]]], tufts([[400, 430], [140, 540], [100, 566], [360, 460], [200, 480], [250, 450]], 1.4), 5.4),
  };
};

// ---------- Two outsiders: a line lies on the ground, and an officer and a mother call from the other side of it ----------
const border = (): Opening => {
  /** A Roman officer from behind: a helmet with a crest from side to side, a cloak, and a staff. */
  const officer = (x: number, y: number, h: number) => { const s = h / 24; const helm = move([[-3.6, -18.8], [-3.9, -21.4], [-2.8, -24], [0, -25], [2.8, -24], [3.9, -21.4], [3.5, -18.8], [3.7, -17.4], [0, -16.9], [-3.7, -17.4]], x, y, s); const crest = move([[-3.6, -21.4], [-5.1, -22.6], [-4.7, -25.6], [-2.7, -27.6], [0, -28.3], [2.7, -27.6], [4.7, -25.6], [5.1, -22.6], [3.6, -21.4], [0, -20]], x, y, s); const cloak = move([[-3.6, -16.4], [0, -15], [3.6, -16.4], [4.8, -9], [5.4, -3], [0, -2.2], [-5.4, -3], [-4.8, -9]], x, y, s); return strokes([move([[-1.8, -4], [-2, 0]], x, y, s), move([[1.8, -4], [2, 0]], x, y, s)], 2.6 * s) + person(x, y - 1.4 * s, h) + shape('wash paper', cloak) + shape('wash deep', cloak) + ink(cloak, { w: 1.9, closed: true }) + strokes([move([[-2, -14], [-2.6, -4]], x, y, s), move([[1.8, -14], [2.4, -4]], x, y, s)], 1.3) + solid(crest, 'deeper', 1.7, true) + strokes([-46, -23, 0, 23, 46].map((d): P[] => move([[0, -4], [0, -6.6]].map(([a, b]): P => { const [u, v] = turn([[a, b]], d)[0]; return [u, v - 21.4]; }), x, y, s)), 1.2) + solid(helm, 'ochre', 1.8, true) + ink(move([[-3.9, -20], [0, -19.4], [3.9, -20]], x, y, s), 1.4); };
  const draw = (hills: P[], ground: P[], bottom: number, places: string, group: string, rope: P[], man: string, woman: string, grass: string, w: number) => [ink(hills, 1.5), places, field('glow', ground, bottom, 5), ink(ground, 1.7), grass, group, thread(rope, { w, taper: 0.1 }), man, woman].join('');
  return {
    ref: 'Matthew 8:5-9; 15:21-25',
    wide: draw([[-130, 96], [-30, 72], [70, 90], [170, 62], [260, 80], [350, 56], [430, 74], [520, 60]], [[-130, 134], [0, 130], [200, 134], [390, 128], [520, 132]], 289, town(48, 88, 0.6) + town(330, 66, 0.55), person(160, 168, 62) + person(184, 172, 64) + person(209, 168, 62, 0.2) + person(232, 171, 63) + person(138, 164, 60), [[-130, 214], [-50, 206], [30, 212], [110, 204], [190, 210], [270, 203], [350, 210], [430, 204], [520, 211]],
      officer(72, 278, 148) + arm(72, 278, 148, [[2.6, -14.4], [6.4, -13.4], [9.4, -16.4]], 2.1) + arm(72, 278, 148, [[-6.6, 0], [-6.4, -17]], 1.4), veiled(318, 280, 150, -0.3) + arm(318, 280, 150, [[-2.6, -14.4], [-6.4, -14.6], [-9, -18.4]], 2.1) + arm(318, 280, 150, [[2.6, -14.4], [5.8, -14.4], [6.8, -18.6]], 2.1), tufts([[150, 250], [220, 262], [186, 236], [20, 160], [270, 156], [364, 160]], 0.9), 4.2),
    tall: draw([[-150, 200], [-30, 156], [80, 190], [190, 130], [290, 172], [390, 120], [500, 160], [600, 130]], [[-150, 270], [0, 262], [220, 270], [450, 260], [600, 268]], 689, town(66, 184, 1) + town(360, 134, 0.9), person(176, 372, 124) + person(222, 380, 128) + person(270, 372, 124, 0.2) + person(312, 378, 126) + person(134, 366, 120), [[-150, 466], [-50, 452], [40, 464], [140, 450], [230, 462], [320, 450], [410, 462], [510, 450], [600, 464]],
      officer(110, 664, 252) + arm(110, 664, 252, [[2.6, -14.4], [6, -13.4], [8.4, -17]], 2.1) + arm(110, 664, 252, [[-6.6, 0], [-6.4, -17]], 1.4), veiled(338, 670, 256, -0.3) + arm(338, 670, 256, [[-2.6, -14.4], [-6, -14.6], [-8, -18.6]], 2.1) + arm(338, 670, 256, [[2.6, -14.4], [5.8, -14.4], [6.8, -18.6]], 2.1), tufts([[216, 560], [190, 640], [240, 610], [40, 340], [400, 330], [380, 420], [50, 420]], 1.5), 5.4),
  };
};

// ---------- The deaf man: the voices of the crowd go up and down, and near him the line lies flat ----------
const quiet = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, noise: [number, number, number, number, number], ease: P[], crowd0: string, man: string, right: string, w: number) => {
    const [x0, x1, y, high, step0] = noise;
    const n = Math.round((x1 - x0) / step0);
    const voices: P[] = Array.from({ length: n + 1 }, (_, i): P => [x0 + ((x1 - x0) * i) / n + (rnd(i + 60) - 0.5) * step0 * 0.5, y + (i % 2 ? -1 : 1) * high * (0.35 + rnd(i + 8) * 0.65) * Math.min(1, 0.25 + ((n - i) / n) * 2.6)]);
    return [ink(hills, 1.5), field('glow', ground, bottom, 5), ink(ground, 1.7), thread([...voices, ...ease], { w, taper: 0.3, step: 4 }), crowd0, right, man].join('');
  };
  const talk = (x: number, y: number, h: number, dir: 1 | -1, up: number, art = person(x, y, h, dir * 0.4)) => art + arm(x, y, h, [[dir * 2.4, -14.4], [dir * 5.4, -13 - up * 0.3], [dir * 6.8, -14 - up]], 1.9);
  return {
    ref: 'Mark 7:31-32',
    wide: draw([[-130, 74], [-20, 58], [90, 72], [200, 46], [300, 62], [410, 40], [520, 56]], [[-130, 220], [40, 216], [240, 220], [520, 216]], 289, [-130, 176, 122, 34, 13], [[190, 140], [208, 152], [226, 156], [244, 156]],
      talk(-40, 262, 98, 1, 5) + talk(6, 256, 96, 1, 3, veiled(6, 256, 96, 0.4)) + talk(48, 268, 102, 1, 6) + talk(98, 258, 98, -1, 2) + talk(136, 270, 104, 1, 4) + person(180, 258, 98, 0.4) + arm(180, 258, 98, [[2.4, -14.2], [7, -10.6], [15, -12.6]], 1.9), person(262, 262, 106), person(344, 260, 106, -0.4) + arm(344, 260, 106, [[-2.4, -14.4], [-5.6, -12.4], [-8.4, -13.8]], 1.9) + person(382, 256, 100, -0.3) + person(424, 262, 102, -0.3), 4),
    tall: draw([[-150, 160], [-20, 120], [110, 150], [230, 96], [340, 132], [460, 90], [600, 120]], [[-150, 440], [40, 432], [260, 440], [600, 432]], 689, [-150, 196, 268, 76, 19], [[216, 330], [238, 350], [258, 356], [276, 357]],
      talk(30, 492, 138, 1, 5) + talk(100, 488, 134, 1, 3, veiled(100, 488, 134, 0.4)) + talk(56, 664, 164, 1, 6) + talk(130, 676, 166, -1, 3) + talk(-50, 600, 156, 1, 4) + person(188, 562, 176, 0.4) + arm(188, 562, 176, [[2.4, -14.2], [6.4, -10.6], [12, -12.4]], 1.9), person(306, 566, 190), person(400, 640, 196, -0.4) + arm(400, 640, 196, [[-2.4, -14.4], [-5.6, -12.4], [-7.6, -14.8]], 1.9) + person(420, 436, 112, -0.3) + person(384, 432, 108, -0.3), 5.4),
  };
};

// ---------- The widow of Nain: outside the gate a covered bier is carried, and the mother holds the end of its cloth ----------
const pall = (): Opening => {
  const draw = (L: number, foot: number, bottom: number, R: number, hills: P[], wall: [number, number, number], arch: [number, number, number], bier: [number, number, number, number], from: P[], carriers: [number, number, number, 1 | -1][], mother: [number, number, number], townsfolk: string, others: string, grass: string, w: number) => {
    const [edge, top, lip] = wall; const [ax, half, high] = arch; const [x, y, len, k] = bier;
    const gate: P[] = [[ax - half, foot], [ax - half, high + half * 0.7], [ax - half * 0.6, high + half * 0.18], [ax, high], [ax + half * 0.6, high + half * 0.18], [ax + half, high + half * 0.7], [ax + half, foot]];
    const teeth: P[] = [[L, top], ...Array.from({ length: 12 }, (_, i): P[] => { const a = L + ((edge - L) * i) / 12; const d = (edge - L) / 24; return [[a, top - lip], [a + d, top - lip], [a + d, top], [a + d * 2, top]]; }).flat(), [edge, foot], [L, foot]];
    const over: P[] = [[x - len, y + 18 * k], [x - len, y - 2 * k], [x - len * 0.7, y - 7 * k], [x - len * 0.2, y - 8 * k], [x + len * 0.4, y - 7 * k], [x + len * 0.8, y - 7 * k], [x + len, y - 1 * k], [x + len, y + 18 * k]];
    const seam: P[] = Array.from({ length: 9 }, (_, i): P => [x - len + (len * i) / 4, y + (i % 2 ? 22 : 18) * k]);
    const [mx, my, mh] = mother; const hand: P = [mx + mh * 0.2, y - 8 * k];
    const carry = ([a, b, c, dir]: [number, number, number, 1 | -1]) => person(a, b, c, dir * 0.4) + ink([[a + dir * c * 0.1, b - c * 0.6], [a + dir * c * 0.17, b - c * 0.45], [x - dir * (len + 7 * k), y + 7 * k]], 2 * Math.sqrt(c / 24));
    return [ink(hills, 1.5), solid(teeth, 'ochre', 2), shape('wash paper', gate, false), shape('wash shade', gate, false), line(gate, 2), field('glow', [[L, foot], [R, foot]], bottom, 5), ink([[L, foot], [(L + R) / 2, foot + 1], [R, foot]], 1.7), grass, townsfolk, ...carriers.slice(0, 2).map((q) => carry(q).replaceAll('class="ink"', 'class="wash shade"')), veiled(mx, my, mh, 1),
      line([[x - len - 13 * k, y + 7 * k], [x + len + 13 * k, y + 6 * k]], 4 * k), shape('wash paper', [...over, ...curve([...seam].reverse(), false, 5)], false), shape('wash water', [...over, ...curve([...seam].reverse(), false, 5)], false), ink(over.slice(1, -1), 1.9), line([over[0], over[1]], 1.8), line([over[7], over[6]], 1.8), strokes([-0.62, -0.2, 0.24, 0.66].map((u): P[] => [[x + len * u, y - 2 * k], [x + len * u + 2 * k, y + 8 * k], [x + len * u, y + 17 * k]]), 1.2),
      thread([...from, ...seam], { w, taper: 0.3 }), ink([[mx + mh * 0.1, my - mh * 0.58], [mx + mh * 0.2, my - mh * 0.52], hand, [hand[0] + 12 * k, hand[1] + 5 * k]], 1.9 * Math.sqrt(mh / 24)), ...carriers.slice(2).map(carry), others].join('');
  };
  return {
    ref: 'Luke 7:11-13',
    wide: draw(-130, 222, 289, 520, [[60, 116], [130, 100], [210, 112], [300, 82], [400, 100], [520, 86]], [86, 56, 13], [36, 27, 118], [160, 226, 46, 1], [[-130, 262], [-60, 270], [0, 264], [60, 272], [98, 262]], [[104, 252, 88, 1], [216, 252, 88, -1], [86, 270, 96, 1], [234, 270, 96, -1]], [148, 256, 102], person(36, 246, 78) + veiled(12, 252, 80) + person(-14, 246, 78), person(330, 252, 88, -0.3) + person(358, 262, 92, -0.3) + person(384, 250, 86, -0.3) + person(410, 260, 90, -0.3) + person(440, 252, 88, -0.3), tufts([[290, 280], [300, 240], [160, 280], [30, 284]], 0.9), 4),
    tall: draw(-150, 420, 689, 600, [[90, 250], [170, 212], [260, 240], [350, 180], [450, 214], [600, 190]], [170, 150, 24], [72, 50, 248], [220, 526, 80, 1.7], [[-150, 600], [-60, 616], [20, 604], [80, 616], [130, 590]], [[120, 566, 150, 1], [320, 566, 150, -1], [90, 604, 168, 1], [350, 604, 168, -1]], [200, 570, 178], person(72, 446, 96) + veiled(36, 452, 98) + person(-10, 450, 98), person(330, 420, 92, -0.3) + person(360, 428, 96, -0.3) + person(390, 418, 92, -0.3) + person(420, 428, 96, -0.3) + person(462, 422, 94, -0.3), tufts([[380, 650], [280, 660], [170, 640], [40, 650], [230, 624], [420, 520]], 1.6), 5.2),
  };
};

/** Leaves out the points of an outline that lie on a straight line between their neighbours (within 0.12
 *  units, which nobody can see). It keeps the page small. */
const slim = (art: string) => art.replace(/M([-\d. L]+)Z/g, (whole: string, d: string) => {
  const pts = d.split('L').map((q) => q.split(' ').map(Number) as P);
  if (pts.length < 5) return whole;
  const keep = new Set([0, pts.length - 1]);
  const todo: [number, number][] = [[0, pts.length - 1]];
  while (todo.length) {
    const [i, j] = todo.pop()!; const [a, b] = [pts[i], pts[j]]; const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const len = Math.hypot(dx, dy);
    let [worst, at] = [0.12, 0];
    for (let k = i + 1; k < j; k++) { const off = len < 0.5 ? Math.hypot(pts[k][0] - a[0], pts[k][1] - a[1]) : Math.abs(dx * (pts[k][1] - a[1]) - dy * (pts[k][0] - a[0])) / len; if (off > worst) [worst, at] = [off, k]; }
    if (at) { keep.add(at); todo.push([i, at], [at, j]); }
  }
  return `M${pts.filter((_, k) => keep.has(k)).map(([x, y]) => `${x} ${y}`).join('L')}Z`;
});

const DRAWN: Record<string, () => Opening> = {
  'curious/06-who-is-jesus': who,
  'curious/16-the-birth-of-jesus': wrapped,
  'curious/99-zechariah-and-elizabeth': incense,
  'curious/97-joseph-of-nazareth': straight,
  'curious/98-simeon-and-anna': waited,
  'curious/37-john-the-baptist': road,
  'curious/49-temptation-in-the-wilderness': forty,
  'curious/147-the-synagogue-at-nazareth': read,
  'curious/151-a-day-in-capernaum': dawn,
  'curious/07-what-jesus-taught': farAway,
  'curious/34-sermon-on-the-mount': lilies,
  'curious/17-miracles-of-jesus': question,
  'curious/118-wedding-at-cana': brims,
  'curious/124-cleansing-the-temple': cord,
  'curious/135-the-officials-son': word,
  'curious/103-jairus-and-the-woman': hem,
  'curious/119-the-paralysed-man': ropes,
  'curious/148-lord-of-the-sabbath': stalk,
  'curious/125-feeding-the-five-thousand': basket,
  'curious/104-walking-on-the-water': across,
  'curious/126-calming-the-storm': crest,
  'curious/123-the-man-among-the-tombs': shoreLine,
  'curious/94-outsiders-faith': border,
  'curious/139-ephphatha': quiet,
  'curious/131-widow-of-nain': pall,
};
/** The pictures on the life of Jesus, by lesson id. */
export const JESUS: Record<string, () => Opening> = Object.fromEntries(Object.entries(DRAWN).map(([id, draw]) => [id, () => { const { ref, wide, tall } = draw(); return { ref, wide: slim(wide), tall: slim(tall) }; }]));

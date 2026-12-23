// The opening pictures of the path for guests (seeking), unit "big questions". The rules are at the top of openings.ts.
// A reader may be ill, or may have lost someone. No picture here punishes, accuses or gives an easy comfort.
// God and Jesus are not drawn.
import { type P } from './pen.ts';
import { arm, blot, box, corner, field, floorLine, head, ink, line, moon, move, person, pot, ring, rnd, shape, slab, staff, strokes, thread, town, tufts, type Opening } from './openings-kit.ts';
import { back, flat, slimmed, solid } from './openings7.ts';
import { far, path, sun, tree } from './openings13.ts';

type At = [number, number, number];
/** Someone who sits upright on a seat 6.4 units high, and faces right (dir 1) or left; (x, y) is on the floor under the seat. */
const seated = (x: number, y: number, h: number, dir: 1 | -1, bow = 0) => { const s = h / 24; return blot(move([[-4.4, -6.4], [-4.4, -12], [-3.4, -17], [-0.4 + bow * 0.5, -18.8], [2.4 + bow * 0.5, -17.6], [3.4, -12.4], [8.6, -11.8], [10.2, -9.6], [9.8, -1.6], [11.6, 0], [6.4, 0.2], [6.2, -6.4]], x, y, dir * s, s)) + head(x + dir * (0.2 + bow) * s, y - (21.6 - bow * 0.3) * s, 3 * s); };
/** Someone who sits on the ground with the knees up; `bow` brings the head down towards the knees. */
const low = (x: number, y: number, h: number, dir: 1 | -1, bow: number) => { const s = h / 24; return blot(move([[-7, 0.4], [-7.4, -4], [-5.8, -10], [-2.4 + bow * 0.3, -13], [1.4 + bow * 0.4, -11.8], [3, -8.6], [6, -9.4], [8, -8.4], [10.6, -1], [10, 0.6]], x, y, dir * s, s)) + head(x + dir * (-1 + bow) * s, y - (16.2 - bow * 0.45) * s, 3 * s); };
/** A small lamp with its flame, about 14 units wide at s = 1; (x, y) is where it stands. */
export const lampAt = (x: number, y: number, s: number) => `<g class="salt">${solid(move([[-7, -5], [6, -5.4], [10, -6.6], [6, 0], [-4, 0]], x, y, s), 'paper', 1.5, true)}${solid(move([[-2, -6], [-1.6, -10], [1.4, -15], [4, -10], [3.4, -6]], x, y, s), 'paper', 1.3, true)}</g>`;

// ---------- John 1: Philip has come along the road and finds Nathanael, who sits under a fig tree ----------
const underTheFig = (): Opening => {
  /** A wide tree with big leaves and a few figs; (x, y) is the foot of its trunk. */
  const fig = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); const crown = put(Array.from({ length: 15 }, (_, i): P => { const a = (i / 15) * Math.PI * 2; const r = 1 + (i % 2) * 0.13 + (rnd(i + 2) - 0.5) * 0.1; return [Math.cos(a) * 108 * r, -176 + Math.sin(a) * 58 * r]; }));
    const leaf = (a: number, b: number, t: number) => strokes([put([[a - 6, b + 2 * t], [a, b - 5], [a + 6, b + 2 * t]])], 1.4); const fruit = (a: number, b: number) => solid(put([[a, b - 7], [a + 5, b + 1], [a, b + 6], [a - 5, b + 1]]), 'ochre', 1.5, true);
    return solid(put([[-20, 3], [-11, -28], [-12, -74], [-34, -120], [-24, -124], [-3, -92], [4, -128], [14, -127], [11, -92], [34, -122], [42, -115], [14, -70], [13, -26], [23, 3]]), 'shade', 2, true) + solid(crown, 'deeper', 2.1, true) + [[-74, -170, 1], [-46, -204, 1], [-18, -166, 1], [10, -210, 1], [34, -172, 1], [66, -198, 1], [82, -160, 1], [-50, -146, 1], [0, -190, 1]].map(([a, b, t]) => leaf(a, b, t)).join('') + [[-62, -188], [-30, -186], [-4, -146], [24, -190], [56, -154], [60, -180]].map(([a, b]) => fruit(a, b)).join(''); };
  const draw = (hills: P[], ground: P[], bottom: number, places: string, road: [P[], P[]], way: P[], wood: string, stone: P[], sits: At, comes: At, grass: string, w: number) => { const [x, y, h] = sits; const [a, b, k] = comes;
    return [far('water', hills, bottom), far('glow', ground, bottom), places, path('paper', ...road), grass, wood, solid(stone, 'shade', 1.9), thread(way, { w, taper: 0.3 }), seated(x, y, h, -1), arm(x, y, h, [[-1, -16], [-5, -13], [-8.4, -12.4]], 2.6), person(a, b, k, 0.3), arm(a, b, k, [[2.4, -14.4], [6.4, -12.4], [10.4, -13.8]], 2.6)].join(''); };
  return {
    ref: 'John 1:45-48',
    wide: draw([[-130, 100], [-20, 78], [90, 92], [210, 70], [330, 88], [520, 68]], [[-130, 152], [60, 144], [240, 150], [520, 142]], 289, town(60, 146, 0.9), [[[52, 148], [30, 172], [14, 206], [40, 244], [110, 262], [210, 270]], [[64, 148], [56, 174], [50, 202], [82, 228], [140, 240], [214, 246]]], [[58, 150], [40, 178], [32, 206], [66, 240], [130, 256], [204, 262]], fig(296, 246, 1), [[238, 272], [240, 244], [252, 236], [284, 237], [294, 246], [296, 272]], [266, 270, 128], [112, 262, 130], tufts([[180, 190], [350, 270], [366, 200], [-40, 220]], 0.9), 4),
    tall: draw([[-150, 226], [-20, 190], [100, 214], [230, 178], [360, 204], [600, 172]], [[-150, 320], [60, 312], [240, 320], [600, 308]], 689, town(76, 314, 1.4), [[[60, 318], [30, 370], [16, 440], [30, 530], [80, 620], [130, 691]], [[84, 318], [72, 372], [74, 430], [110, 500], [190, 580], [260, 691]]], [[70, 322], [50, 372], [44, 436], [70, 520], [130, 604], [250, 640]], fig(322, 590, 1.72), [[282, 652], [284, 610], [302, 596], [346, 597], [362, 612], [364, 652]], [322, 650, 200], [116, 632, 210], tufts([[180, 400], [380, 660], [160, 460], [30, 640]], 1.5), 5.4),
  };
};

// ---------- Job 2: three friends sit on the ground with Job, nobody speaks, and one line on the ground runs along beside them ----------
const besideHim = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, ash: P[], back2: string, front: string, way: P[], more: string, w: number) => [far('shade', hills, bottom), far('glow', ground, bottom), more, solid(ash, 'shade', 1.6, true), back2, front, thread(way, { w, taper: 0.2 })].join('');
  return {
    ref: 'Job 2:11-13',
    wide: draw([[-130, 124], [-10, 104], [110, 120], [230, 98], [350, 114], [520, 96]], [[-130, 170], [60, 162], [240, 168], [520, 160]], 289, [[186, 262], [202, 246], [250, 240], [292, 248], [308, 264], [250, 270]], low(142, 236, 104, 1, 1.2) + low(344, 242, 108, -1, 1), low(60, 254, 112, 1, 1.4) + low(252, 256, 112, -1, 4.2), [[-140, 270], [-40, 262], [70, 268], [128, 258], [172, 262], [230, 272], [300, 266], [400, 256], [530, 264]], tufts([[24, 188], [200, 186], [262, 192], [-40, 220], [430, 230]], 0.9), 4),
    tall: draw([[-150, 270], [-10, 234], [110, 262], [230, 222], [350, 252], [600, 220]], [[-150, 350], [60, 340], [240, 350], [600, 336]], 689, [[176, 620], [200, 596], [280, 586], [350, 598], [376, 622], [280, 634]], low(136, 456, 168, 1, 1.2) + low(336, 466, 168, -1, 1), low(96, 632, 188, 1, 1.4) + low(280, 612, 188, -1, 4.2), [[-160, 646], [0, 652], [100, 646], [190, 648], [280, 654], [380, 642], [480, 644], [610, 634]], tufts([[30, 372], [410, 370], [230, 390], [200, 500], [404, 520]], 1.5), 5.4),
  };
};

// ---------- Prayer: someone sits at a sick bed; both have folded their hands, and the thread is a stripe woven into the blanket ----------
const atTheBed = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, wall: string, bed: At, visitor: At, more: string, w: number) => { const [x, y, s] = bed; const put = (pts: P[]) => move(pts, x, y, s); const [a, b, h] = visitor; const k = h / 24;
    const blanket = put([[34, -62], [60, -66], [92, -78], [126, -82], [150, -68], [186, -60], [226, -58], [230, -40], [228, -14], [180, -17], [120, -13], [70, -17], [32, -13]]);
    return [flat('glow', L, R, -140, floor + 3), field('ochre', [[L, floor], [(L + R) / 2, floor], [R, floor]], bottom), floorLine(floor), wall, more, slab(put([[-12, 0], [-12, -104], [0, -104], [0, 0]]), 'shade', 2), slab(put([[228, 0], [228, -62], [238, -62], [238, 0]]), 'shade', 2), slab(put([[0, -18], [0, -40], [228, -40], [228, -18]]), 'shade', 1.9), solid(put([[2, -40], [0, -66], [6, -92], [20, -94], [30, -70], [40, -42]]), 'paper', 1.8, true),
      blot(put([[22, -40], [20, -66], [24, -88], [38, -98], [52, -90], [60, -70], [66, -52], [60, -40]])), head(x + 48 * s, y - 109 * s, 15.6 * s), solid(blanket, 'water', 2.1, true), strokes([put([[92, -76], [98, -46], [94, -24]]), put([[132, -80], [138, -50], [134, -22]]), put([[190, -58], [194, -36], [190, -20]])], 1.3), thread(put([[33, -29], [70, -33], [120, -29], [180, -33], [229, -29]]), { w: w * 1.2, taper: 0 }), ink(put([[40, -80], [54, -68], [70, -76]]), { w: 11 * s, taper: 0.2 }), blot(put([[64, -72], [66, -84], [74, -92], [80, -88], [79, -76], [72, -68]])),
      slab(box(a - 5 * k, b, 9.6 * k, 6.4 * k), 'ochre', 1.9), seated(a, b, h, -1, 3.4), arm(a, b, h, [[-1.6, -14.6], [-4.4, -11.6], [-7, -13]], 3), blot(move([[-6, -12], [-6.4, -14.2], [-7.8, -15.8], [-9, -15], [-8.8, -12.8], [-7.6, -11.4]], a, b, k))].join(''); };
  const pane = (x: number, y: number, a: number) => slab(box(x, y, a, a * 1.15), 'day', 2.1) + slab([[x + a, y], [x + a, y - a * 1.15], [x + a * 1.36, y - a * 1.25], [x + a * 1.36, y + a * 0.12]], 'ochre', 1.8);
  const table = (x: number, y: number, s: number) => slab(box(x, y, 46 * s, 6 * s), 'ochre', 1.8) + strokes([[[x + 6 * s, y], [x + 5 * s, y + 42 * s]], [[x + 40 * s, y], [x + 41 * s, y + 42 * s]]], 3 * s) + pot(x + 16 * s, y - 6 * s, 0.5 * s, 'water') + solid(move([[-6, -13], [6, -13], [4.4, 0], [-4.4, 0]], x + 36 * s, y - 6 * s, s), 'paper', 1.5);
  return {
    ref: 'Matthew 6:7-8',
    wide: draw(-130, 520, 196, 289, pane(196, 104, 62), [44, 258, 1.04], [262, 272, 134], table(330, 178, 1), 3.6),
    tall: draw(-150, 600, 440, 689, pane(200, 260, 104), [34, 586, 1.36], [300, 646, 214], table(366, 420, 1.5), 5),
  };
};

// ---------- Ecclesiastes 2: an old man looks over all that he has built and planted, and one line goes from house to house to him ----------
const allHeMade = (): Opening => {
  const house = (x: number, y: number, s: number, cls: string) => slab(box(x - 30 * s, y, 60 * s, 44 * s), cls, 1.9) + slab(box(x - 34 * s, y - 43 * s, 68 * s, 7 * s), 'paper', 1.6) + slab(box(x - 8 * s, y, 16 * s, 27 * s), 'deeper', 1.5) + slab(box(x + 14 * s, y - 18 * s, 9 * s, 11 * s), 'deeper', 1.2) + slab(box(x - 24 * s, y - 18 * s, 9 * s, 11 * s), 'deeper', 1.2);
  const hall = (x: number, y: number, s: number) => slab(box(x - 56 * s, y, 112 * s, 58 * s), 'ochre', 2) + slab(box(x - 26 * s, y - 56 * s, 52 * s, 30 * s), 'shade', 1.8) + slab(box(x - 61 * s, y - 55 * s, 122 * s, 8 * s), 'paper', 1.7) + slab(box(x - 9 * s, y, 18 * s, 36 * s), 'deeper', 1.6) + [-46, -28, 20, 38].map((a) => slab(box(x + a * s, y, 8 * s, 54 * s), 'paper', 1.4)).join('') + slab(box(x - 7 * s, y - 64 * s, 14 * s, 13 * s), 'deeper', 1.3);
  /** Rows of vines, each on its own stake, between two sides of a slope. */
  const vines = (a: P, b: P, c: P, d: P, rows: number, n: number, r: number) => Array.from({ length: rows }, (_, i) => { const v = i / (rows - 1); const p: P = [a[0] + (d[0] - a[0]) * v, a[1] + (d[1] - a[1]) * v]; const q: P = [b[0] + (c[0] - b[0]) * v, b[1] + (c[1] - b[1]) * v]; const k = r * (0.75 + v * 0.5);
    return Array.from({ length: n }, (_, j) => { const u = (j + 0.5) / n; const x = p[0] + (q[0] - p[0]) * u; const y = p[1] + (q[1] - p[1]) * u; const put = (pts: P[]) => move(pts, x, y, k); return strokes([put([[0, 0.1], [0.06, -1.2]])], 1.6 + k * 0.05) + solid(put([[-1.2, -0.95], [-1.3, -1.6], [-0.75, -1.8], [-0.3, -2.2], [0.3, -2.15], [0.8, -1.75], [1.3, -1.6], [1.15, -0.95], [0, -1.05]]), 'deeper', 1.4, true) + shape('wash ochre', put([[-0.96, -0.98], [-0.34, -0.98], [-0.62, -0.12]]), false); }).join(''); }).join('');
  const draw = (hills: P[], ground: P[], bottom: number, near: P[], estate: string, way: P[], man: At, grass: string, w: number) => { const [x, y, h] = man; return [far('water', hills, bottom), far('glow', ground, bottom), estate, far('ochre', near, bottom), grass, thread(way, { w, taper: 0.3 }), person(x, y, h, 0.7), staff(x, y, h, 1)].join(''); };
  return {
    ref: 'Ecclesiastes 2:4-11',
    wide: draw([[-130, 84], [-20, 62], [90, 78], [210, 56], [330, 74], [520, 54]], [[-130, 118], [60, 108], [200, 114], [340, 104], [520, 110]], 289, [[-130, 226], [20, 220], [120, 230], [240, 256], [360, 272], [520, 276]], house(150, 134, 0.66, 'shade') + hall(238, 142, 0.86) + house(346, 134, 0.7, 'ochre') + vines([156, 188], [404, 180], [424, 256], [174, 236], 3, 5, 14.5) + tree(10, 168, 0.5, 3), [[346, 137], [318, 152], [282, 150], [240, 146], [196, 154], [152, 140], [138, 162], [142, 196], [128, 226], [94, 252]], [70, 262, 142], tufts([[14, 246], [150, 262], [-40, 250], [214, 276]], 0.9), 3.8),
    tall: draw([[-150, 150], [-20, 114], [100, 138], [230, 100], [360, 130], [600, 96]], [[-150, 210], [60, 198], [200, 206], [340, 194], [600, 202]], 689, [[-150, 520], [20, 512], [130, 520], [260, 556], [380, 580], [600, 590]], house(80, 262, 1.1, 'shade') + hall(224, 300, 1.36) + house(376, 262, 1.1, 'ochre') + vines([150, 400], [456, 384], [480, 530], [196, 496], 3, 4, 26) + tree(40, 350, 0.8, 3), [[376, 266], [350, 312], [290, 322], [226, 308], [150, 316], [84, 270], [62, 330], [48, 420], [40, 520], [52, 600], [92, 640]], [146, 650, 226], tufts([[16, 640], [250, 600], [330, 640], [210, 670]], 1.5), 5.2),
  };
};

// ---------- Psalm 22: at night someone sits in an open field with a small lamp, under a wide sky; the thread is the way that person came ----------
const underTheSky = (): Opening => {
  const draw = (L: number, R: number, top: number, ground: P[], bottom: number, n: number, r: number, places: string, way: P[], who: At, lamp: At, grass: string, w: number) => { const [x, y, s] = lamp; const h = ground[0][1];
    return [flat('night', L, R, -140, h + 14), Array.from({ length: n }, (_, i) => moon(L + rnd(i + 5) * (R - L), top + rnd(i + 170) ** 0.9 * (h - top - 26), r * (0.7 + rnd(i + 90) * 1.1))).join(''), places, far('deep', ground, bottom), grass, thread(way, { w, taper: 0.4 }), shape('wash ochre', ring(x, y - 8 * s, 27 * s, 25 * s, 20)), back(...who), lampAt(x, y, s)].join(''); };
  return {
    ref: 'Psalm 22:2',
    wide: draw(-130, 520, -50, [[-130, 206], [20, 198], [180, 194], [340, 200], [520, 208]], 289, 100, 1.3, tree(40, 202, 0.36, 3) + tree(66, 200, 0.28, 6), [[-130, 276], [-20, 268], [60, 262], [110, 244], [150, 242], [196, 254]], [236, 264, 104], [292, 264, 1], tufts([[90, 226], [340, 236], [180, 222], [370, 274], [24, 240]], 0.9), 4),
    tall: draw(-150, 600, -110, [[-150, 516], [20, 502], [200, 494], [380, 504], [600, 518]], 689, 120, 2, tree(60, 508, 0.7, 3) + tree(108, 504, 0.54, 6), [[-150, 668], [0, 650], [80, 616], [70, 572], [130, 566], [190, 600]], [246, 622, 170], [336, 624, 1.6], tufts([[60, 546], [380, 560], [300, 540], [400, 660], [150, 660]], 1.5), 5.4),
  };
};

/** A sparrow that faces right (dir 1) or left, about 57 units high at s = 1, with its feet on (x, y). */
export const sparrow = (x: number, y: number, s: number, dir: 1 | -1) => { const put = (pts: P[]) => move(pts, x, y, dir * s, s); return `<g data-c="sparrow">${strokes([put([[2, -8], [0, 1], [5, 2]]), put([[10, -8], [10, 1], [15, 2]])], 1.8)}${solid(put([[-50, -8], [-47, -16], [-24, -25], [-8, -42], [4, -52], [16, -55], [26, -50], [30, -42], [28, -32], [25, -18], [14, -7], [-2, -5], [-18, -11], [-34, -11]]), 'paper', 2.1, true)}${solid(put([[-2, -47], [4, -52], [16, -55], [26, -50], [27, -46], [14, -45], [6, -40]]), 'ochre', 1.6, true)}${solid(put([[-44, -12], [-24, -25], [-6, -36], [10, -30], [8, -17], [-8, -12], [-24, -13]]), 'ochre', 1.8, true)}${strokes([put([[-28, -20], [-8, -20]]), put([[-14, -28], [4, -25]])], 1.5)}${blot(put([[28, -45], [38, -40.6], [28.6, -37]]))}${blot(put([[27, -37], [21, -35], [20, -29], [25, -27]]))}${blot(ring(...put([[20, -44]])[0], 2.2 * s, 2.2 * s, 7))}</g>`; };

// ---------- Matthew 10: two sparrows on a market stall, and the one small coin that buys them; the thread is a strand of the basket ----------
const twoSparrows = (): Opening => {
  const basket = (x: number, y: number, a: number, b: number, w: number) => { const at = (u: number, v: number): P => [x + u * a * (1 - v * 0.2), y - b * (1 - v) + (1 - u * u) * b * 0.16]; const row = (v: number) => [-1, -0.5, 0, 0.5, 1].map((u) => at(u, v)); return shape('wash deeper', ring(x, y - b, a, b * 0.2, 24)) + ink(ring(x, y - b, a, b * 0.2, 24), { w: 1.8, closed: true }) + solid([...row(0), ...row(1).reverse()], 'ochre', 2.1) + strokes([row(0.24), row(0.76)], 1.4) + strokes(Array.from({ length: 9 }, (_, i): P[] => { const u = -0.88 + i * 0.22; return [at(u, 0.04), at(u, 0.96)]; }), 1.4) + thread(row(0.5), { w: w * 1.3, taper: 0 }); };
  const awning = (L: number, R: number, y: number, n: number, h: number) => { const c = (R - L) / n; return Array.from({ length: n }, (_, i) => { const x = L + i * c; return solid([[x, y - h], [x, y], [x + c * 0.2, y + c * 0.28], [x + c * 0.5, y + c * 0.38], [x + c * 0.8, y + c * 0.28], [x + c, y], [x + c, y - h]], i % 2 ? 'paper' : 'water', 1.8); }).join(''); };
  const fruit = (x: number, y: number, r: number) => [[-1, 0], [1, 0], [3, 0], [0, -1.6], [2, -1.6], [1, -3.2]].map(([a, b]) => solid(ring(x + a * r, y - r + b * r, r, r * 0.95, 10), 'ochre', 1.5, true)).join('');
  const draw = (L: number, R: number, hills: P[], ground: number, bottom: number, street: string, roof: string, poles: string, seller: At, table: [number, number], tray: [number, number, number, number], birds: [At, At], coin: At, goods: string, w: number) => { const [ty, tb] = table; const [cx, cy, r] = coin;
    return [far('water', hills, bottom), far('glow', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), street, poles, roof, person(...seller), field('shade', [[L, tb], [(L + R) / 2, tb], [R, tb]], bottom, 5), slab(box(L, tb, R - L, tb - ty), 'ochre', 2.1), strokes([0.1, 0.28, 0.46, 0.64, 0.82].map((u): P[] => [[L + (R - L) * u, tb + 4], [L + (R - L) * u + 1, bottom - 8]]), 1.4), goods, basket(...tray, w), sparrow(...birds[0], 1), sparrow(...birds[1], -1), solid(ring(cx, cy, r, r * 0.5, 14), 'paper', 1.8, true), ink(ring(cx, cy, r * 0.6, r * 0.28, 10), { w: 1.2, closed: true })].join(''); };
  const pole = (x: number, y0: number, y1: number, b: number) => slab([[x, y1], [x, y0], [x + b, y0], [x + b, y1]], 'shade', 1.8);
  return {
    ref: 'Matthew 10:29',
    wide: draw(-130, 520, [[-130, 112], [0, 96], [130, 108], [260, 92], [400, 104], [520, 94]], 150, 289, slab(box(36, 158, 60, 54), 'ochre', 1.6) + slab(box(56, 158, 16, 28), 'deeper', 1.4), awning(-130, 520, 34, 13, 100), pole(18, 20, 214, 9) + pole(366, 20, 214, 9), [322, 272, 172], [212, 232], [176, 226, 86, 56], [[138, 168, 0.98], [216, 168, 0.98]], [282, 222, 11], fruit(22, 222, 9), 3.8),
    tall: draw(-150, 600, [[-150, 260], [0, 230], [130, 252], [260, 222], [400, 244], [600, 226]], 330, 689, slab(box(40, 346, 100, 92), 'ochre', 1.8) + slab(box(72, 346, 26, 46), 'deeper', 1.5), awning(-150, 600, 100, 10, 180), pole(18, 70, 500, 14) + pole(418, 70, 500, 14), [372, 640, 310], [496, 530], [178, 520, 124, 88], [[122, 430, 1.4], [234, 430, 1.4]], [350, 514, 17], fruit(24, 512, 10), 5),
  };
};

// ---------- John 9: a man kneels at the pool of Siloam and washes his eyes; the thread goes along the edge of the pool ----------
const washes = (): Opening => {
  const draw = (L: number, R: number, ground: number, bottom: number, sky: string, wall: string, pool: [P, P, P], edge: number, man: At, folk: string, stick: P[], drops: P[], w: number) => { const [a, b, d] = pool; const [x, y, h] = man; const s = h / 24;
    const ripple = (p: P, r: number) => ink(ring(p[0], p[1], r, r * 0.26, 16), { w: 1.3, closed: true }); const under = drops[drops.length - 1];
    return [flat('glow', L, R, -140, ground + 4), sky, wall, far('glow', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), folk, field('shade', [[d[0] - edge * 1.3, d[1]], ...corner(a[0] - edge, a[1] - edge * 0.7), [b[0], b[1] - edge * 0.7]], bottom, 5), ink([[d[0] - edge * 1.3, d[1]], ...corner(a[0] - edge, a[1] - edge * 0.7), [b[0], b[1] - edge * 0.7]], 1.9), field('deeper', [d, ...corner(...a), b], bottom, 5), ripple(under, 8 * s / 6), ripple(under, 16 * s / 6), ripple(under, 25 * s / 6), strokes([[0.2, 0.42], [0.36, 0.3], [0.5, 0.6], [0.66, 0.26], [0.3, 0.78], [0.8, 0.8], [0.88, 0.5], [0.6, 0.86]].map(([v, u]): P[] => { const q: P = [a[0] + (b[0] - a[0]) * v, a[1] + (d[1] - a[1]) * u]; const e = s / 6; return [q, [q[0] + 8 * e, q[1] - 3 * e], [q[0] + 17 * e, q[1]], [q[0] + 26 * e, q[1] - 3 * e], [q[0] + 34 * e, q[1]]]; }), 1.5),
      thread([b, ...corner(...a), d], { w, taper: 0 }), line(stick, 3.4 * Math.sqrt(s / 6)),
      blot(move([[-9.6, 0], [-9.8, -3.2], [-6.4, -6], [-5, -11], [-1, -14.8], [4, -15.4], [7, -13], [6.4, -9], [4.4, -4], [6, 0]], x, y, s)), head(x + 9.6 * s, y - 16.4 * s, 3 * s), ...drops.slice(0, -1).map(([p, q]) => solid(move([[0, -1], [0.55, 0.1], [0, 0.6], [-0.55, 0.1]], p, q, s), 'water', 1.4, true)), arm(x, y, h, [[4.4, -12.6], [8, -8.4], [12.6, -9.4]], 3.2), solid(move([[11.6, -11.4], [16.6, -11.8], [16.2, -9.6], [14.4, -8.5], [12.4, -8.9]], x, y, s), 'water', 1.9, true)].join(''); };
  const steps = (x: number, y: number, n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => slab(box(x + i * a * 0.5, y - i * b, a * n - i * a * 0.5, b), i % 2 ? 'paper' : 'shade', 1.5)).join('');
  return {
    ref: 'John 9:7',
    wide: draw(-130, 520, 164, 289, sun(60, 44, 22), slab(box(-140, 168, 670, 70), 'ochre', 1.9) + strokes([[[-60, 120], [20, 120]], [[120, 144], [180, 144]], [[60, 146], [90, 146]], [[150, 118], [196, 118]], [[-20, 148], [10, 148]]], 1.2) + steps(280, 170, 5, 34, 14), [[146, 196], [520, 196], [100, 284]], 11, [62, 264, 150], pot(346, 182, 0.42), [[4, 282], [80, 274]], [[150, 219], [155, 232], [166, 246]], 4),
    tall: draw(-150, 600, 392, 689, sun(80, 120, 38), slab(box(-160, 400, 770, 170), 'ochre', 2) + strokes([[[-60, 280], [60, 280]], [[90, 330], [180, 330]], [[20, 360], [70, 360]], [[120, 270], [200, 270]]], 1.4) + steps(290, 404, 6, 46, 26), [[180, 452], [600, 452], [110, 684]], 17, [84, 632, 222], pot(384, 426, 0.7), [[14, 668], [104, 654]], [[214, 566], [221, 585], [236, 610]], 5.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'seeking/01-questions-are-welcome': underTheFig,
  'seeking/02-why-is-there-suffering': besideHim,
  'seeking/17-does-prayer-work': atTheBed,
  'seeking/31-what-is-life-for': allHeMade,
  'seeking/32-why-does-god-seem-hidden': underTheSky,
  'seeking/63-does-god-care-about-small-things': twoSparrows,
  'seeking/74-is-god-punishing-me': washes,
};
/** The pictures of the unit "big questions", by lesson id. */
export const ASKING = slimmed(DRAWN);

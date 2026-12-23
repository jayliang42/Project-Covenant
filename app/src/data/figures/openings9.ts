// The opening pictures on the last week of Jesus. The rules are at the top of openings.ts. Jesus is drawn
// like everyone else. No picture gives away the answer to a question of its lesson.
import { curve, type P } from './pen.ts';
import { arm, beast, blot, bows, edges, field, head, ink, line, moon, move, person, ring, rnd, rough, shape, strokes, thread, town, tufts, turn, type Opening } from './openings-kit.ts';
import { back, box, flat, sits, slimmed, solid, veiled } from './openings7.ts';

const land = (cls: string, L: number, R: number, y: number, bottom: number) => field(cls, [[L, y], [R, y]], bottom, 5) + ink([[L, y], [(L + R) / 2, y + 1], [R, y]], 1.7);
const bowl = (x: number, y: number, s: number, cls = 'paper') => solid(move([[-15, -9], [15, -9], [10, 0], [-10, 0]], x, y, s), cls, 1.5, true);
const bread = (x: number, y: number, s: number) => solid(move(ring(0, -5, 11, 5.4, 9), x, y, s), 'ochre', 1.4, true);
/** A cloak, which is a square cloth with stripes and a fringe, spread flat on the ground. */
const garment = (x: number, y: number, s: number, cls: string, slant = 0.5) => { const at = (u: number, v: number): P => [x + (u * 30 + v * 13 * slant) * s, y + (v * 11 - u * slant * 5) * s]; const wavy = (v: number) => [-1, -0.5, 0, 0.5, 1].map((u, i): P => { const [a, b] = at(u, v); return [a, b + (i % 2 ? 1.6 : -0.8) * s]; }); return solid([...wavy(-1), ...wavy(1).reverse()], cls, 1.7) + strokes([-0.7, -0.5, 0.6].map((u): P[] => [at(u, -0.96), at(u + 0.02, 0.96)]), 1.6) + strokes([-1, 1].flatMap((e) => [-0.7, 0, 0.7].map((v): P[] => [at(e, v), at(e * 1.13, v + 0.06)])), 1.2); };
/** An old olive tree with a hollow, twisted trunk. */
const olive = (x: number, y: number, s: number, seed: number) => {
  const put = (pts: P[]) => move(pts, x, y, s); const crown = put(Array.from({ length: 13 }, (_, i): P => { const a = (i / 13) * Math.PI * 2; const r = 1 + (rnd(i + seed) - 0.5) * 0.24 + (i % 2) * 0.13; return [Math.cos(a) * 60 * r, -98 + Math.sin(a) * 34 * r]; }));
  return solid(put([[-20, 2], [-12, -14], [-15, -34], [-10, -52], [-26, -78], [-18, -80], [-4, -62], [2, -84], [9, -84], [8, -60], [22, -78], [28, -74], [14, -48], [12, -28], [15, -12], [24, 2], [8, -2], [0, 3], [-8, -2]]), 'shade', 1.9, true) + strokes([put([[-6, -8], [-7, -28], [-2, -44]]), put([[4, -10], [5, -26]]), put([[1, -34], [6, -48]])], 1.4) + shape('wash paper', crown) + shape('wash deeper', crown) + ink(crown, { w: 1.8, closed: true }) + strokes(Array.from({ length: 8 }, (_, i): P[] => { const a = rnd(i + seed) * Math.PI * 2; const q = Math.sqrt(rnd(i + seed + 40)) * 0.82; const c: P = [Math.cos(a) * 46 * q, -100 + Math.sin(a) * 26 * q]; return put([c, [c[0] + 5 * (rnd(i) > 0.5 ? 1 : -1), c[1] - 4]]); }), 1.5);
};
/** A road between two lines, with the colour up to both lines. */
const path = (cls: string, a: P[], b: P[]) => { const o = [...curve(a, false, 5), ...curve(b, false, 5).reverse()]; return shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + ink(a, 1.4) + ink(b, 1.4); };
/** Someone in a coloured robe, h units high, standing on (x, y). */
const robed = (x: number, y: number, h: number, cls: string) => { const s = h / 24; const o = move([[-5.4, 0], [-4.8, -8], [-4, -14], [-2.6, -17], [0, -17.8], [2.6, -17], [4, -14], [4.8, -8], [5.4, 0]], x, y, s); return shape('wash paper', o) + shape(`wash ${cls}`, o) + ink(o, { w: 1.9, closed: true }) + strokes([move([[-2, -11], [-2.6, -1]], x, y, s), move([[1.4, -12], [2, -1]], x, y, s)], 1.3) + head(x, y - 20.8 * s, 3 * s); };

// ---------- John 13: his robe is laid aside, and the thread goes from it to the towel round his waist ----------
const towel = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, wall: string, meal: string, cloak: [number, number, number], man: [number, number, number], basin: [number, number, number], w: number) => {
    const [x, y, h] = man; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const [bx, by, k] = basin; const pan = (pts: P[]) => move(pts, bx, by, k); const [cx, cy, c] = cloak; const lay = (pts: P[]) => move(pts, cx, cy, c);
    const jug = put(turn([[-2.6, -3], [-1.4, -3.2], [-1.6, -4.6], [1.6, -4.6], [1.4, -3.2], [2.8, -1.6], [2.8, 1.4], [1.4, 3], [-1.4, 3], [-2.8, 1.4]], 112).map(([a, b]): P => [a + 11, b - 13.6]));
    const lip = put([[15.4, -11.6]])[0];
    return [flat('glow', L, R, -140, floor + 4), wall, land('ochre', L, R, floor, bottom), meal,
      solid(lay([[-24, 4], [-24, -26], [24, -26], [24, 4]]), 'ochre', 1.9), solid(lay([[-28, -28], [-10, -33], [12, -32], [27, -28], [30, -16], [27, -5], [18, -9], [12, -14], [2, -9], [-8, -13], [-13, -2], [-26, -1], [-30, -14]]), 'deep', 2, true), strokes([lay([[-24, -25], [-8, -27], [10, -26], [25, -24]]), lay([[-18, -20], [-19, -6]]), lay([[20, -20], [21, -11]]), lay([[0, -23], [1, -13]])], 1.3),
      solid(pan([[-34, -14], [34, -14], [24, 6], [-24, 6]]), 'paper', 2.1, true), solid(move(ring(0, -14, 34, 7.4, 16), bx, by, k), 'water', 1.9, true),
      shape('wash deeper', [[lip[0] - 1.6 * k, lip[1]], [lip[0] + 3 * k, lip[1] + 1], [bx + 5 * k, by - 13 * k], [bx - 1 * k, by - 13 * k]], false), strokes([[[lip[0] - 1.6 * k, lip[1]], [bx - 1 * k, by - 13 * k]], [[lip[0] + 3 * k, lip[1] + 1], [bx + 5 * k, by - 13 * k]]], 1.3), strokes([move(ring(2, -13.4, 11, 2.6, 9), bx, by, k)], 1.3, 'depth'),
      blot(put([[-4.8, 0], [-4.4, -7], [-3.4, -12.4], [-0.8, -17.2], [1.8, -18.2], [4.2, -16.4], [4.4, -11], [4.6, -6], [5, 0], [0, 0.8]])), head(...put([[4.4, -20.6]])[0], 3 * s),
      ink(put([[2.6, -16], [6, -11.8], [10, -11.6]]), { w: s * 1.7, taper: 0.3 }), solid(jug, 'shade', 1.9, true), ink(put([[3.4, -16], [7.4, -14.6], [10.4, -15.8]]), { w: s * 1.7, taper: 0.3 }),
      solid(put([[-4.3, -10.6], [0, -9.8], [4.7, -10.4], [5, -5], [4.9, -3.2], [0, -2.6], [-4.9, -3.4], [-4.8, -6]]), 'paper', 1.8, true), strokes([put([[-2.4, -8.6], [-2.8, -4]]), put([[1.8, -8.4], [2, -3.8]])], 1.2),
      thread([[cx + 26 * c, cy - 6 * c], [cx + 31 * c, cy + 3 * c], [cx + 38 * c, cy + 5 * c], ...put([[-7.4, -2.2], [-6.6, -7], [-4.6, -10.4], [0, -9.7], [4.8, -10.4]])], { w, taper: 0.3 })].join('');
  };
  /** Twelve at one low table: six behind it and six in front. */
  const twelve = (x: number, y: number, step: number, h: number) => { const at = (i: number) => x + i * step; const one = (a: string) => `<g data-c="guest">${a}</g>`; return Array.from({ length: 6 }, (_, i) => one(person(at(i), y, h * 1.05, [0.5, -0.4, 0.3, 0.4, -0.5, -0.4][i]))).join('') + solid([[x - step * 0.7, y - h * 0.3], [at(5) + step * 0.7, y - h * 0.3], [at(5) + step * 0.8, y - h * 0.08], [x - step * 0.8, y - h * 0.08]], 'paper', 1.8) + [0.5, 1.5, 2.5, 3.5, 4.5].map((i) => (i % 2 === 0.5 ? bowl : bread)(at(i), y - h * 0.3, h / 90)).join('') + Array.from({ length: 6 }, (_, i) => one(back(at(i) + step * 0.06, y + h * 0.5, h * 1.02))).join(''); };
  return {
    ref: 'John 13:4-5',
    wide: draw(-130, 520, 128, 289, solid(box(20, 92, 40, 54), 'deeper', 1.8), twelve(212, 134, 30, 66), [34, 258, 1], [138, 272, 168], [232, 272, 0.94], 4),
    tall: draw(-150, 600, 270, 689, solid(box(28, 118, 62, 84), 'deeper', 2), twelve(110, 284, 50, 116), [64, 630, 1.6], [212, 652, 262], [350, 646, 1.35], 5.6),
  };
};

// ---------- Mark 14: the jar is broken over his head, and the thread goes out by the door as far as the story is told ----------
const poured = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, door: [number, number, number, number], way: P[], man: [number, number, number], her: [number, number, number], guests: string, top: number, front: string, w: number) => {
    const [dx, dy, dw, dh] = door; const [mx, my, mh] = man; const [x, y, h] = her; const s = h / 24; const k = mh / 24; const put = (pts: P[]) => move(pts, x, y, s); const crown: P = [mx, my - 20.8 * k]; const r = 3 * k;
    const jx = crown[0] - r * 1.35; const jy = crown[1] - r * 3; const jar = (pts: P[]) => move(turn(pts, 112), jx, jy, r * 0.075);
    const lip = jar([[0, -27]])[0];
    return [flat('glow', L, R, -140, floor + 4), solid(box(dx, dy, dw, dh), 'paper', 2.1), shape('wash ochre', [[dx + 1, dy - dh * 0.36], [dx + dw * 0.5, dy - dh * 0.46], [dx + dw - 1, dy - dh * 0.4], [dx + dw - 1, dy - 1], [dx + 1, dy - 1]], false), ink([[dx + 1, dy - dh * 0.36], [dx + dw * 0.5, dy - dh * 0.46], [dx + dw - 1, dy - dh * 0.4]], 1.4), town(dx + dw * 0.62, dy - dh * 0.44, dw / 130), land('ochre', L, R, floor, bottom), guests,
      thread([...way, put([[-3.4, -8]])[0], put([[0, -13]])[0]], { w, taper: 0.3 }), veiled(x, y, h, 0.5), person(mx, my, mh),
      ...[4.2, 0].map((g) => { const o = ink([lip, [lip[0] + r * 0.2, lip[1] + r * 0.4], [crown[0] + r * 0.02, crown[1] - r * 0.96]], { w: r * 0.24 + g, taper: 0.05 }); return g ? o : o.replace('class="ink"', 'class="wash ochre"'); }),
      ...([[-0.62, -1.3], [0.62, -1.42], [0.94, -0.92]] as P[]).map(([a, b]) => solid(ring(crown[0] + a * r, crown[1] + b * r, r * 0.1, r * 0.15, 7), 'ochre', 1.1, true)),
      ink([put([[1, -16]])[0], [(x + jx) / 2 - s, jy + r * 0.5], jar([[-12, 8]])[0]], { w: s * 1.7, taper: 0.3 }),
      solid(jar([[-5, -26], [-5, -10], [5, -10], [5, -28], [2, -23], [-1, -28]]), 'paper', 1.9), solid(jar([[-5, -16], [-13, -10], [-17, 2], [-13, 15], [0, 21], [13, 15], [17, 2], [13, -10], [5, -16], [0, -16.6]]), 'paper', 1.9, true), strokes([jar([[-15, -2], [0, 1], [15, -2]]), jar([[-16, 4], [0, 7], [16, 4]])], 1.2),
      ink([put([[2.6, -14.6]])[0], [jx - r * 0.3, jy + r * 2.5], jar([[17, 2]])[0]], { w: s * 1.7, taper: 0.3 }),
      solid([[L, top], [R, top], [R, top + h * 0.07], [L, top + h * 0.07]], 'paper', 2), front].join('');
  };
  const shard = (x: number, y: number, s: number) => solid(move([[-15, 1], [-13, -5], [-15, -12], [-10, -9], [6, -9], [10, -7], [6, -5], [10, -3], [5, -1], [-10, -1]], x, y, s), 'paper', 1.6);
  const cloth = (L: number, R: number, y: number, b: number, n: number) => field('deep', [[L, y], [R, y]], b, 5) + strokes(Array.from({ length: n }, (_, i): P[] => { const x = L + ((i + 0.5) * (R - L)) / n; return [[x, y + 6], [x + 3 * (rnd(i) - 0.5), y + (b - y) * (0.4 + rnd(i + 7) * 0.4)]]; }), 1.3);
  return {
    ref: 'Mark 14:3-9',
    wide: draw(-130, 520, 190, 289, [4, 190, 62, 140], [[40, 126], [26, 142], [36, 160], [28, 180], [50, 206]], [188, 262, 150], [106, 262, 204], person(264, 260, 138, 0.5) + person(334, 260, 142, -0.5) + arm(334, 260, 142, [[-2.4, -14.4], [-6, -13.4], [-6.8, -20.4]], 3) + person(386, 260, 138, -0.5) + person(446, 260, 138), 206, cloth(-130, 520, 220, 289, 17) + shard(150, 206, 0.9) + bowl(232, 209, 1) + bread(300, 209, 1) + bowl(360, 209, 1), 4),
    tall: draw(-150, 600, 420, 689, [20, 420, 96, 260], [[80, 302], [54, 330], [74, 366], [58, 400], [84, 446]], [262, 600, 226], [152, 600, 330], person(410, 590, 208, -0.5) + arm(410, 590, 208, [[-2.4, -14.4], [-6, -13.4], [-6.8, -20.4]], 3) + person(500, 590, 206), 512, cloth(-150, 600, 534, 689, 17) + shard(196, 512, 1.5) + bowl(336, 516, 1.5) + bread(404, 516, 1.5), 5.4),
  };
};

// ---------- Mark 11: clothes on the road, a colt, and a line that goes in at the gate and on over the hill ----------
const entry = (): Opening => {
  const bough = (x: number, y: number, s: number, deg: number) => { const put = (pts: P[]) => move(turn(pts, deg), x, y, s); return strokes([put([[0, 0], [10, -2], [24, 0]]), ...Array.from({ length: 5 }, (_, i): P[] => put([[4 + i * 4, -1], [8 + i * 4, -7]])), ...Array.from({ length: 5 }, (_, i): P[] => put([[4 + i * 4, -1], [8 + i * 4, 5]]))], 1.7 * Math.sqrt(s)); };
  const wave = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; return person(x, y, h) + arm(x, y, h, [[dir * 2.4, -14.4], [dir * 5.6, -16], [dir * 6.4, -21]], 1.9) + bough(x + dir * 6.4 * s, y - 20.6 * s, h / 80, dir > 0 ? -70 : -110); };
  const draw = (hills: P[], beyond: P[], ground: P[], bottom: number, city: string, wall: [number, number, number, number], gate: [number, number, number], folk: string, road: P[], roadLow: P[], clothes: string, way: P[], colt: [number, number, number], front: string, w: number) => {
    const [x0, x1, y0, y1] = wall; const [gx, gw, gh] = gate; const n = Math.round((x1 - x0) / 22); const teeth = Array.from({ length: n }, (_, i): P[] => { const a = x0 + (i * (x1 - x0)) / n; const t = (x1 - x0) / n; return [[a, y0], [a, y0 - 9], [a + t * 0.56, y0 - 9], [a + t * 0.56, y0]]; }).flat();
    const door: P[] = [[gx - gw / 2, y1 + 1], [gx - gw / 2, y1 - gh * 0.62], [gx - gw * 0.3, y1 - gh * 0.92], [gx, y1 - gh], [gx + gw * 0.3, y1 - gh * 0.92], [gx + gw / 2, y1 - gh * 0.62], [gx + gw / 2, y1 + 1]];
    const [cx, cy, k] = colt; const seat = move([[-20, -66], [-4, -68], [10, -65], [12, -42], [-4, -38], [-22, -42]], cx, cy, k); const h = 104 * k; const rx = cx - 5 * k; const ry = cy - 50 * k;
    return [field('glow', hills, bottom, 5), ink(hills, 1.5), thread(beyond, { w: w * 0.7, taper: 0.4 }), city, field('glow', ground, bottom, 5), ink(ground, 1.7), solid([[x0, y1], ...teeth, [x1, y0], [x1, y1]], 'shade', 2), strokes([0.3, 0.55, 0.8].flatMap((v, i): P[][] => Array.from({ length: 5 }, (_, j): P[] => { const a = x0 + ((j + 0.2 + rnd(i * 5 + j) * 0.5) * (x1 - x0)) / 5; return [[a, y0 + (y1 - y0) * v], [a + 13, y0 + (y1 - y0) * v]]; }).filter(([[a]]) => Math.abs(a + 6 - gx) > gw * 0.9)), 1.2), folk,
      path('ochre', road, roadLow), solid(door, 'deeper', 2), clothes, thread(way, { w, taper: 0.2 }),
      beast(cx, cy, k), solid(seat, 'deep', 1.7, true), person(rx, ry, h * 0.86, 0.2), blot(move([[-1, -9], [4, -8], [8, -3], [9, 5], [5, 6], [3, 0], [-3, -1]], rx, ry, h / 24 * 0.86)), arm(rx, ry, h * 0.86, [[2.4, -14], [6, -11], [9, -11.4]], 1.9), front].join('');
  };
  return {
    ref: 'Mark 11:7-11',
    wide: draw([[-130, 84], [-20, 66], [90, 74], [200, 50], [300, 34], [400, 44], [520, 30]], [[352, 90], [340, 66], [312, 52], [286, 46], [250, 44], [214, 48]], [[-130, 150], [40, 142], [200, 146], [330, 152], [520, 156]], 289, solid(box(300, 104, 30, 34), 'ochre', 1.5) + solid(box(362, 104, 44, 58), 'paper', 1.7) + solid(box(334, 104, 26, 26), 'ochre', 1.5) + solid(box(410, 104, 40, 36), 'ochre', 1.5), [280, 520, 100, 176], [326, 36, 56], wave(20, 196, 62, 1) + person(48, 194, 60) + veiled(74, 196, 60) + wave(102, 193, 60, -1) + veiled(196, 192, 60) + wave(222, 193, 62, 1) + person(252, 191, 58), [[-130, 202], [60, 202], [200, 200], [290, 188], [310, 177]], [[-130, 268], [60, 268], [220, 262], [330, 222], [343, 177]], garment(216, 241, 0.9, 'deep', 0.4) + garment(272, 226, 0.76, 'paper', 1) + garment(312, 200, 0.5, 'water', 1.2) + bough(230, 212, 0.9, -14) + bough(40, 256, 1, 8), [[-130, 240], [-40, 246], [60, 238], [150, 246], [220, 236], [276, 222], [312, 200], [326, 174]], [130, 244, 0.86], person(360, 268, 78) + arm(360, 268, 78, [[-2.4, -14.4], [-6, -10], [-10, -8.6]], 1.9) + person(-20, 292, 74, 0.3), 4),
    tall: draw([[-150, 160], [-20, 130], [100, 146], [230, 100], [340, 76], [460, 92], [600, 66]], [[372, 200], [352, 150], [316, 120], [270, 102], [214, 98], [160, 112]], [[-150, 340], [40, 330], [200, 338], [360, 346], [600, 350]], 689, solid(box(270, 220, 48, 56), 'ochre', 1.7) + solid(box(364, 220, 64, 98), 'paper', 1.9) + solid(box(322, 220, 38, 42), 'ochre', 1.6), [244, 600, 214, 366], [322, 62, 104], wave(34, 414, 108, 1) + person(82, 408, 104) + veiled(126, 412, 104) + wave(174, 404, 104, 1) + veiled(218, 398, 98), [[-150, 440], [60, 436], [190, 424], [270, 396], [292, 367]], [[-150, 640], [60, 640], [250, 620], [360, 500], [352, 367]], garment(272, 572, 1.4, 'paper', 0.8) + garment(306, 500, 1.2, 'deep', 0.9) + garment(312, 430, 0.9, 'water', 0.5) + bough(222, 486, 1.4, -20) + bough(40, 628, 1.6, 8), [[-150, 590], [-40, 602], [80, 584], [190, 596], [276, 556], [308, 490], [302, 430], [322, 362]], [140, 592, 1.3], person(408, 600, 144) + arm(408, 600, 144, [[-2.4, -14.4], [-6, -10], [-10, -8.6]], 1.9) + veiled(424, 500, 116), 5.4),
  };
};

// ---------- Mark 12: people come to him from three sides; one line is twisted, one has a bend, and one is straight ----------
// Mark speaks of a trap only for the Pharisees and Herodians (12:13), so only their line is twisted.
const questions = (): Opening => {
  /** A line from a to b that turns over itself n times on the way. */
  const twisted = (a: P, b: P, n: number, r: number): P[] => Array.from({ length: n * 12 + 1 }, (_, i): P => { const t = i / (n * 12); const e = Math.min(1, t * 5, (1 - t) * 5); const q = t * n * Math.PI * 2; return [a[0] + (b[0] - a[0]) * t + Math.sin(q) * r * e * Math.sign(b[0] - a[0]), a[1] + (b[1] - a[1]) * t - (1 - Math.cos(q)) * r * 0.62 * e]; });
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, cols: number[], cw: number, far: string, man: [number, number, number], left: [number, number, number][], right: [number, number, number][], one: [number, number, number], a: P, b: P, loops: [number, number], w: number) => {
    const [x, y, h] = man; const cx = (L + R) / 2;
    const paving = [...Array.from({ length: 13 }, (_, i): P[] => { const u = (i - 6) / 6; return [[cx + u * (R - L) * 0.36, floor + 3], [cx + u * (R - L) * 0.95, bottom - 4]]; }), ...[0.12, 0.3, 0.56].map((v): P[] => [[L, floor + (bottom - floor) * v], [R, floor + (bottom - floor) * v]])];
    return [flat('shade', L, R, top, floor + 3), ...cols.map((c) => solid([[c - cw / 2, floor], [c - cw / 2, top], [c + cw / 2, top], [c + cw / 2, floor]], 'paper', 1.9) + strokes([[[c - cw * 0.18, top], [c - cw * 0.18, floor - 8]], [[c + cw * 0.18, top], [c + cw * 0.18, floor - 8]]], 1.1) + solid([[c - cw * 0.72, floor + 1], [c - cw * 0.72, floor - cw * 0.3], [c + cw * 0.72, floor - cw * 0.3], [c + cw * 0.72, floor + 1]], 'paper', 1.7)), far, land('glow', L, R, floor, bottom), strokes(paving, 1, 'wash ochre'),
      thread(twisted(a, [x - h * 0.17, y - 1], loops[0], loops[1]), { w, taper: 0.3 }), thread([b, [b[0] - (b[0] - x) * 0.3, b[1] + h * 0.1], [b[0] - (b[0] - x) * 0.62, y + (b[1] - y) * 0.3], [x + h * 0.17, y - 1]], { w, taper: 0.3 }), thread([[one[0] - one[2] * 0.17, one[1] - 2], [x + h * 0.05, y + 2]], { w, taper: 0.3 }),
      person(x, y, h), arm(x, y, h, [[2.4, -14.4], [5.4, -12], [7.4, -13.4]], 2), ...left.map(([p, q, r]) => person(p, q, r, 0.3)), ...right.map(([p, q, r]) => person(p, q, r, -0.3)), person(...one, -0.3)].join('');
  };
  return {
    ref: 'Mark 12:13-34',
    wide: draw(-130, 520, -60, 92, 289, [-94, -20, 54, 128, 202, 276, 350, 424, 498], 26, '', [204, 166, 84], [[12, 162, 74], [50, 180, 80], [90, 202, 86], [-34, 186, 80]], [[388, 164, 75], [344, 190, 83], [430, 188, 82]], [262, 282, 94], [106, 198], [328, 188], [2, 16], 3.6) ,
    tall: draw(-150, 600, -130, 236, 689, [-96, 0, 96, 192, 288, 384, 480], 40, '', [230, 392, 150], [[20, 384, 128], [68, 430, 140], [116, 484, 152], [-46, 440, 140]], [[430, 390, 130], [380, 446, 144], [492, 450, 146]], [316, 672, 176], [140, 480], [354, 442], [2, 22], 5),
  };
};

// ---------- Mark 12: he sits opposite the treasury, and between all the robes the line finds one hand ----------
const treasury = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, top: number, chests: [number, number, number][], her: [number, number, number], chest: number, rich: string, near: string, man: [number, number, number], look: P[], w: number) => {
    const rows = [0.2, 0.42, 0.64, 0.86]; const [x, y, h] = her; const s = h / 24; const [mx, my, mh] = man; const m = mh / 24; const [bx, , bw] = chests[chest];
    const coin = (a: number, b: number) => `<g data-c="coin">${solid(ring(a, b, s * 0.86, s * 0.86, 8), 'ochre', 1.3, true)}</g>`;
    const hand: P = [x + 8.4 * s, y - 17.4 * s];
    return [flat('shade', L, R, top, floor + 3), strokes(rows.flatMap((v, i): P[][] => { const q = top + (floor - top) * v; const g = (floor - top) * 0.22; return [[[L, q], [R, q]], ...Array.from({ length: 9 }, (_, j): P[] => { const a = L + ((j + (i % 2 ? 0.2 : 0.7)) * (R - L)) / 9; return [[a, q], [a, q + g]]; })]; }), 1), land('glow', L, R, floor, bottom),
      ...chests.map(([a, b, c]) => solid([[a, b], [a, b - c * 0.4], [a + c, b - c * 0.4], [a + c, b]], 'ochre', 2) + solid([[a - c * 0.06, b - c * 0.38], [a, b - c * 0.58], [a + c, b - c * 0.58], [a + c * 1.06, b - c * 0.38]], 'ochre', 1.8) + blot([[a + c * 0.3, b - c * 0.51], [a + c * 0.7, b - c * 0.51], [a + c * 0.72, b - c * 0.44], [a + c * 0.28, b - c * 0.44]], false) + strokes([[[a + c * 0.12, b - c * 0.18], [a + c * 0.88, b - c * 0.18]]], 1.2)), rich,
      veiled(x, y, h), arm(x, y, h, [[2.4, -13.6], [5.6, -14.8], [8.4, -17.4]], 2.2), coin(bx + bw * 0.42, y - 14.6 * s), coin(bx + bw * 0.55, y - 12.4 * s),
      thread([...look, [hand[0] - s * 0.4, hand[1] - s]], { w, taper: 0.3 }), near, solid(move([[-10, 0.6], [-10, -5], [10, -5], [10, 0.6]], mx, my, m), 'shade', 2), blot(move([[-6.6, -4], [-6, -8], [-4.4, -14.6], [0, -17.4], [4.4, -14.6], [6, -8], [6.6, -4], [0, -3.4]], mx, my, m)), head(mx + 0.6 * m, my - 20.6 * m, 3 * m)].join('');
  };
  const gives = (x: number, y: number, h: number, cls: string, dir: 1 | -1) => { const s = h / 24; return robed(x, y, h, cls) + arm(x, y, h, [[dir * 3, -14], [dir * 6, -13.4], [dir * 8.4, -14.4]], 2.2) + solid(move([[-0.6, 0.9], [-2.4, -0.8], [-2.6, -3], [-0.8, -4], [1, -2.8], [1.8, 0]], x + dir * 8.8 * s, y - 13.6 * s, dir * s, s), 'glow', 1.6, true) + Array.from({ length: 5 }, (_, i) => solid(ring(x + dir * (9.4 + rnd(i) * 1.6) * s, y - (12.2 - i * 0.9) * s, s * 0.6, s * 0.6, 7), 'ochre', 1, true)).join(''); };
  return {
    ref: 'Mark 12:41-42',
    wide: draw(-130, 520, 142, 289, -60, [[26, 160, 58], [214, 160, 58], [368, 160, 58]], [200, 174, 84], 1, gives(4, 172, 100, 'deep', 1) + gives(346, 176, 100, 'ochre', 1), robed(148, 196, 108, 'paper') + robed(306, 214, 114, 'deep') + robed(-50, 196, 108, 'water'), [70, 290, 146], [[76, 164], [98, 116], [140, 84], [200, 78]], 4),
    tall: draw(-150, 600, 306, 689, -130, [[66, 340, 86], [234, 340, 90], [404, 340, 90]], [212, 368, 146], 1, gives(20, 376, 170, 'deep', 1) + gives(364, 372, 170, 'water', 1), robed(368, 540, 204, 'paper') + robed(66, 500, 192, 'ochre'), [186, 690, 240], [[180, 482], [146, 420], [140, 330], [164, 238], [214, 204], [250, 222]], 5.4),
  };
};

// ---------- John 13: the table as Jesus sees it: twelve alike, and a line that goes past them all and out into the night ----------
const oneOfYou = (): Opening => {
  const draw = (L: number, R: number, top: number, bottom: number, cx: number, floor: number, room: number, ceiling: number, door: [number, number], table: [number, number, number, number], side: [number, number, number][], food: string, night: string, way: P[], w: number) => {
    const [dw, dh] = door; const [ta, tb, ya, yb] = table; const turnTo = [0.5, -0.6, 0.6, -0.4, 0.6, -0.5];
    const row = (dir: 1 | -1) => side.map(([off, y, h], i) => `<g data-c="guest">${person(cx + dir * off, y, h, turnTo[(i + (dir > 0 ? 1 : 0)) % 6])}</g>`).join('');
    return [flat('glow', L, R, top, floor + 90), shape('wash ochre', [[cx - room, floor], [cx + room, floor], [R, floor + (R - cx - room) * 0.6], ...rough(L, R, bottom, 3.5, 46, 5).reverse(), [L, floor + (cx - room - L) * 0.6]], false), strokes([[[cx - room, floor], [cx + room, floor]], [[cx - room, floor], [cx - room, ceiling]], [[cx + room, floor], [cx + room, ceiling]], [[cx - room, ceiling], [cx + room, ceiling]], [[cx - room, floor], [L, floor + (cx - room - L) * 0.6]], [[cx + room, floor], [R, floor + (R - cx - room) * 0.6]], [[cx - room, ceiling], [L, ceiling - room * 0.6]], [[cx + room, ceiling], [R, ceiling - room * 0.6]]], 1.6),
      solid([[cx - dw / 2, floor], [cx - dw / 2, floor - dh], [cx + dw / 2, floor - dh], [cx + dw / 2, floor]], 'deeper', 2.2), shape('wash deep', [[cx - dw / 2 + 1, floor - dh * 0.36], [cx, floor - dh * 0.42], [cx + dw / 2 - 1, floor - dh * 0.38], [cx + dw / 2 - 1, floor - 1], [cx - dw / 2 + 1, floor - 1]], false), ink([[cx - dw / 2 + 1, floor - dh * 0.36], [cx, floor - dh * 0.42], [cx + dw / 2 - 1, floor - dh * 0.38]], 1.4), night, row(-1), row(1), solid([[cx - tb, yb], [cx - ta, ya], [cx + ta, ya], [cx + tb, yb]], 'paper', 2), food, thread(way, { w, taper: 0.35 })].join('');
  };
  const spark = (all: P[]) => all.map(([x, y]) => `<g class="salt">${shape('wash paper', ring(x, y, 1.5, 1.5, 6))}</g>`).join('');
  const lit = (x: number, y: number, s: number) => solid(move([[-8, 0], [-10, -4], [-5, -6], [6, -6], [12, -7], [9, -2], [5, 1]], x, y, s), 'ochre', 1.3, true) + solid(move([[12, -8], [9.6, -12], [12.4, -19], [15, -12]], x, y, s), 'glow', 1.2, true);
  return {
    ref: 'John 13:21-30',
    wide: draw(-130, 520, -60, 289, 195, 140, 150, 26, [58, 92], [40, 200, 156, 296], [[46, 154, 62], [66, 166, 70], [90, 181, 80], [116, 200, 92], [141, 224, 103], [169, 254, 114]], bowl(178, 172, 0.5) + bread(212, 180, 0.6) + lit(176, 200, 0.8) + bowl(228, 212, 0.8) + bread(150, 232, 1) + bowl(250, 250, 1.1), spark([[176, 62], [212, 58], [204, 76]]), [[186, 280], [206, 244], [190, 210], [202, 180], [194, 156], [196, 140], [206, 128], [194, 116], [201, 103]], 4),
    tall: draw(-150, 600, -130, 689, 225, 300, 196, 70, [96, 172], [52, 214, 326, 692], [[62, 326, 104], [86, 366, 116], [112, 414, 130], [140, 470, 146], [164, 536, 160], [186, 612, 174]], bowl(204, 366, 0.9) + bread(252, 384, 1.1) + lit(192, 430, 1.4) + bowl(270, 462, 1.4) + bread(164, 510, 1.8) + bowl(292, 566, 1.9), spark([[194, 150], [250, 144], [236, 172], [206, 184]]), [[214, 664], [246, 590], [214, 510], [240, 430], [220, 360], [226, 304], [242, 276], [216, 252], [232, 231]], 5.4),
  };
};

// ---------- Matthew 26: three stay behind under the trees, and the line between them and him does not break ----------
const garden = (): Opening => {
  const prays = (x: number, y: number, h: number) => { const s = h / 24; return bows(x, y, h, 1) + ink(move([[1, -7], [6.4, -1.6], [14.6, -0.7]], x, y, s), { w: 1.9 * s, taper: 0.3 }); };
  const draw = (L: number, R: number, top: number, hills: P[], ground: P[], bottom: number, sky: string, trees: string, three: string, way: P[], him: string, front: string, w: number) =>
    [flat('deeper', L, R, top, bottom - 8), sky, field('deep', hills, bottom, 5), ink(hills, 1.5), field('deep', ground, bottom, 5), ink(ground, 1.6), trees, him, three, thread(way, { w, taper: 0.3 }), front].join('');
  return {
    ref: 'Matthew 26:36-39',
    wide: draw(-130, 520, -64, [[-130, 90], [0, 70], [120, 84], [240, 58], [380, 74], [520, 60]], [[-130, 150], [60, 144], [240, 148], [520, 142]], 289, moon(226, 30, 14), olive(56, 176, 1, 1) + olive(152, 164, 0.8, 5) + olive(356, 168, 0.95, 9) + olive(-60, 190, 1.05, 3) + olive(460, 190, 1.1, 7), sits(40, 274, 84, 1) + sits(92, 282, 86, 1) + sits(140, 270, 82, 1), [[8, 284], [50, 280], [100, 289], [150, 277], [200, 262], [232, 230], [258, 212]], prays(290, 210, 70), tufts([[210, 262], [372, 246], [12, 220]], 0.9), 4),
    tall: draw(-150, 600, -140, [[-150, 210], [0, 176], [150, 200], [280, 150], [430, 176], [600, 150]], [[-150, 320], [80, 312], [260, 318], [600, 308]], 689, moon(236, 76, 23), olive(70, 380, 1.7, 1) + olive(388, 372, 1.6, 9) + olive(236, 340, 0.9, 5) + olive(-70, 420, 1.8, 3) + olive(540, 420, 1.8, 7), sits(90, 640, 150, 1) + sits(196, 660, 154, 1) + sits(298, 636, 148, 1), [[30, 654], [100, 648], [200, 672], [300, 650], [384, 600], [372, 536], [260, 502], [196, 470], [202, 446]], prays(252, 440, 112), tufts([[60, 500], [400, 520], [386, 650], [30, 560]], 1.5), 5.4),
  };
};

/** A Roman soldier: a plain helmet with cheek pieces, a shield and a spear. */
const soldier = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, dir * s, s); return ink(put([[7, 0], [6.8, -28]]), { w: 0.6 * s, taper: 0 }) + blot(put([[6.1, -27.6], [6.8, -31.6], [7.5, -27.6]]), false) + person(x, y, h) + ink(put([[2.6, -14.4], [5, -12], [7, -13.6]]), { w: 1.4 * s, taper: 0.3 }) + solid(put([[-3.4, -17.6], [-2, -18], [-1.9, -20.7], [1.9, -20.7], [2, -18], [3.4, -17.6], [3.9, -21], [2.9, -23.8], [1.4, -24.9], [-1.4, -24.9], [-2.9, -23.8], [-3.9, -21]]), 'shade', 1.6) + ink(put([[-3.8, -21.6], [0, -22], [3.8, -21.6]]), 1.4) + solid(put([[-6.4, -13.6], [-3.4, -14.6], [-0.4, -13.6], [-0.4, -5], [-3.4, -3.6], [-6.4, -5]]), 'deep', 1.7, true) + solid(ring(x - dir * 3.4 * s, y - 9.2 * s, 1 * s, 1.2 * s, 8), 'shade', 1.2, true); };

// ---------- John 19: the governor sits on the judgment seat, and the thread is the order that goes out from his hand ----------
const order = (): Opening => {
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, steps: [number, number, number][], back: string, seat: [number, number, number], men: string, way: P[], w: number) => {
    const [x, y, h] = seat; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s);
    return [flat('glow', L, R, top, floor + 3), back, land('ochre', L, R, floor, bottom), ...steps.map(([a, t, b]) => solid([[a, b], [a, t], [R + 8, t], [R + 8, b]], 'shade', 2)),
      solid(put([[-4, 0], [-4, -6.4], [6, -6.4], [6, -21], [9.4, -21], [9.4, 0]]), 'paper', 2.1), strokes([put([[-3, -3.2], [8.4, -3.2]]), put([[7.7, -19], [7.7, -5]])], 1.3),
      blot(put([[5.4, -6], [5.4, -14], [3, -18.6], [-1, -18.6], [-3.6, -13], [-4.8, -9.4], [-9.6, -8.6], [-10.6, 0], [-6.4, 0], [-5.6, -4.6]])), head(...put([[0.8, -22]])[0], 3 * s), ink(put([[-1.6, -16], [-6.4, -14.6], [-11.4, -16]]), { w: 1.5 * s, taper: 0.3 }), thread([put([[-11.8, -15.6]])[0], ...way], { w, taper: 0.3 }), men].join('');
  };
  const pillar = (x: number, y0: number, y1: number, b: number) => solid([[x, y1], [x + 1, y0], [x + b - 1, y0], [x + b, y1]], 'paper', 1.9) + solid([[x - b * 0.2, y1 + 1], [x - b * 0.2, y1 - b * 0.3], [x + b * 1.2, y1 - b * 0.3], [x + b * 1.2, y1 + 1]], 'paper', 1.7) + strokes([[[x + b * 0.34, y0], [x + b * 0.34, y1 - b * 0.4]], [[x + b * 0.67, y0], [x + b * 0.67, y1 - b * 0.4]]], 1.1);
  return {
    ref: 'John 19:13-16',
    wide: draw(-130, 520, -60, 168, 289, [[252, 206, 232], [226, 230, 256]], pillar(-70, -60, 168, 28) + pillar(30, -60, 168, 28) + pillar(204, -60, 168, 28) + pillar(440, -60, 168, 28), [340, 206, 122], soldier(70, 266, 112, -1) + person(132, 270, 116) + soldier(194, 266, 112, 1), [[272, 156], [268, 184], [246, 198], [240, 220], [218, 236], [222, 264], [204, 282], [150, 280], [70, 278], [-20, 282], [-130, 274]], 4),
    tall: draw(-150, 600, -130, 330, 689, [[222, 386, 422], [186, 420, 458]], pillar(-60, -130, 330, 42) + pillar(60, -130, 330, 42) + pillar(200, -130, 330, 42) + pillar(480, -130, 330, 42), [350, 386, 200], soldier(76, 640, 188, -1) + person(178, 648, 194) + soldier(282, 640, 188, 1), [[222, 300], [226, 342], [200, 378], [176, 402], [130, 432], [60, 422], [-20, 434], [-150, 424]], 5.4),
  };
};

// ---------- Luke 23: a dark noon, the hill far off, the people who stay, and a voice that comes to them seven times ----------
// The crosses are bare on purpose. The lesson tells of the death soberly, and a reader in despair may open it, so
// the picture shows no body. The thread is his voice, and it ends among the people who stay.
const sayings = (): Opening => {
  const cross = (x: number, y: number, h: number) => ink([[x, y + 3], [x + 0.6, y - h]], { w: h * 0.075, taper: 0 }) + ink([[x - h * 0.27, y - h * 0.74], [x + h * 0.28, y - h * 0.75]], { w: h * 0.07, taper: 0 });
  const draw = (L: number, R: number, top: number, hills: P[], hill: P[], near: P[], bottom: number, three: [number, number, number][], from: P, bend: P, to: P, r: number, people: string, w: number) => {
    // Seven waves along a bow that leaves the middle cross, passes over the others and comes down to the people.
    const voice = Array.from({ length: 57 }, (_, i): P => { const v = i / 56; const q = 1 - v; const on = (k: 0 | 1) => q * q * from[k] + 2 * q * v * bend[k] + v * v * to[k]; const go = (k: 0 | 1) => 2 * q * (bend[k] - from[k]) + 2 * v * (to[k] - bend[k]); const l = Math.hypot(go(0), go(1)); const up = Math.abs(Math.sin(v * Math.PI * 7)) * r * (1.1 - v * 0.6); return [on(0) - (go(1) / l) * up, on(1) + (go(0) / l) * up]; });
    return [flat('deeper', L, R, top, hills[0][1] + 60), field('deep', hills, bottom, 5), ink(hills, 1.4), field('shade', hill, bottom, 5), ink(hill, 1.8), ...three.map((c) => cross(...c)), field('ochre', near, bottom, 5), ink(near, 1.7), thread(voice, { w, taper: 0.3 }), people].join('');
  };
  return {
    ref: 'Luke 23:33, 49',
    wide: draw(-130, 520, -60, [[-130, 150], [-20, 130], [90, 144], [200, 132], [400, 140], [520, 124]], [[-130, 214], [60, 206], [150, 178], [220, 128], [280, 104], [330, 110], [380, 140], [440, 176], [520, 194]], [[-130, 236], [60, 230], [220, 238], [380, 230], [520, 236]], 289, [[246, 118, 48], [292, 106, 58], [340, 116, 48]], [280, 54], [92, 46], [84, 192], 13, veiled(16, 288, 122) + veiled(60, 292, 130) + person(106, 290, 126) + veiled(150, 288, 118) + veiled(-34, 290, 120), 4),
    tall: draw(-150, 600, -130, [[-150, 380], [-20, 350], [110, 372], [240, 350], [460, 366], [600, 340]], [[-150, 500], [40, 484], [140, 420], [220, 336], [290, 304], [350, 316], [420, 370], [500, 430], [600, 456]], [[-150, 560], [60, 546], [240, 560], [420, 546], [600, 558]], 689, [[224, 340, 88], [296, 308, 108], [368, 336, 88]], [280, 206], [130, 190], [160, 528], 21, veiled(44, 676, 196) + veiled(116, 690, 208) + person(194, 684, 202) + veiled(268, 676, 192), 5.4),
  };
};

// ---------- One window with four views: the bars are the cross, and each pane shows one of the pictures ----------
const window4 = (): Opening => {
  const coins = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return solid(put([[-26, 14], [-30, 0], [-22, -12], [-13, -18], [-18, -27], [-4, -27], [-7, -18], [2, -11], [8, 2], [4, 14]]), 'ochre', 1.8, true) + ink(put([[-15, -18], [-10, -16.6], [-5, -18]]), 1.8) + ([[14, 11], [25, 13], [19, 4]] as P[]).map(([a, b]) => solid(ring(x + a * s, y + b * s, 6.4 * s, 4.6 * s, 10), 'ochre', 1.4, true)).join(''); };
  const sheep = (x: number, y: number, s: number) => solid(move([[-15, 6], [-18, -2], [-13, -10], [-4, -12], [6, -11], [12, -4], [11, 6], [0, 9]], x, y, s), 'paper', 1.8, true) + strokes([[[-9, 8], [-9, 19]], [[-4, 9], [-4, 19]], [[4, 9], [4, 19]], [[8, 7], [8, 19]]].map((l) => move(l as P[], x, y, s)), 2.2 * Math.sqrt(s)) + blot(move([[9, -11], [14, -14], [21, -8], [19, -3], [11, -4]], x, y, s)) + blot(move([[11, -12], [6, -10], [8, -7]], x, y, s)) + tufts([[x - 26 * s, y + 20 * s], [x + 20 * s, y + 20 * s]], 0.7 * s);
  /** A prison door that stands open. */
  const freed = (x: number, y: number, s: number) => solid(box(x - 24 * s, y + 24 * s, 28 * s, 48 * s), 'paper', 2.4) + strokes([move([[-23, 14], [3, 14]], x, y, s)], 1.3) + edges(move([[4, -24], [26, -17], [26, 34], [4, 24]], x, y, s), 2.6) + strokes([[[9.5, -22], [9.5, 26]], [[15, -20], [15, 29]], [[20.5, -18.6], [20.5, 31]], [[4, -2], [26, 6]]].map((l) => move(l as P[], x, y, s)), 2.2);
  const steps = (x: number, y: number, s: number) => ([[-26, 20, 40], [-8, 18, 40], [-13, 2, 38], [5, 0, 38], [1, -14, 36], [17, -15, 36]] as P3[]).map(([a, b, d], i) => { const k = s * 0.86 * (1 - i * 0.07); const put = (pts: P[]) => move(turn(pts, d), x + a * s, y + b * s, k); return blot(put([[-3, 7], [-3.6, 1], [-4, -5], [0, -8], [4, -5], [3, 1], [3, 7], [0, 8.4]])); }).join('');
  type P3 = [number, number, number];
  const draw = (L: number, R: number, bottom: number, frame: [number, number, number, number], s: number, people: string, w: number) => {
    const [x0, y0, x1, y1] = frame; const mx = (x0 + x1) / 2; const my = y0 + (y1 - y0) * 0.46; const e = 9 * s; const pane = (cls: string, a: number, b: number, c: number, d: number) => shape(`wash ${cls}`, [[a, b], [c, b], [c, d], [a, d]], false);
    const at = (i: number, j: number): P => [(i ? mx + x1 : x0 + mx) / 2, (j ? my + y1 : y0 + my) / 2 + 2 * s];
    return [flat('shade', L, R, -140, bottom), solid([[x0 - e, y1 + e], [x0 - e, y0 - e], [x1 + e, y0 - e], [x1 + e, y1 + e]], 'ochre', 2.1), shape('wash paper', [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], false), pane('glow', x0, y0, mx, my), pane('water', mx, y0, x1, my), pane('deep', x0, my, mx, y1), pane('glow', mx, my, x1, y1), line([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 2),
      coins(...at(0, 0), s * 1.1), sheep(...at(1, 0), s * 1.15), freed(...at(0, 1), s * 1.2), steps(...at(1, 1), s * 1.15),
      thread([[mx + 1, y0 - 1], [mx - 1, (y0 + my) / 2], [mx + 1, my], [mx, (my + y1) / 2], [mx + 1, y1 + 1]], { w: w * 1.5, taper: 0 }), thread([[x0 - 1, my + 1], [(x0 + mx) / 2, my - 1], [mx, my + 1], [(mx + x1) / 2, my], [x1 + 1, my + 1]], { w: w * 1.5, taper: 0 }), people].join('');
  };
  return {
    ref: 'Mark 10:45; John 1:29; Hebrews 2:14-15; 1 Peter 2:21',
    wide: draw(-130, 520, 300, [92, 14, 298, 204], 1, person(40, 316, 112, 0.3) + veiled(120, 322, 112) + person(216, 320, 114, -0.2) + veiled(290, 324, 112) + person(356, 316, 112, -0.3), 4),
    tall: draw(-150, 600, 700, [62, 56, 388, 446], 1.7, person(66, 712, 206, 0.3) + veiled(176, 724, 206) + person(284, 716, 208, -0.2) + veiled(392, 712, 200), 5.4),
  };
};

/** A tomb cut in the rock: a dark door, and the round stone that closes it stands beside it. */
const rock = (face: P[], doorway: [number, number, number, number], stone: [number, number, number], cracks: P[][]) => { const [x, y, a, b] = doorway; const [sx, sy, r] = stone; const o: P[] = [[x, y], [x, y - b * 0.7], [x + a * 0.2, y - b * 0.95], [x + a * 0.5, y - b], [x + a * 0.8, y - b * 0.95], [x + a, y - b * 0.7], [x + a, y]]; return solid(face, 'shade', 2.1, true) + strokes(cracks, 1.5) + solid(o, 'deeper', 2.2) + solid(ring(sx, sy, r * 0.94, r, 18), 'ochre', 2.2, true) + strokes([[[sx - r * 0.5, sy - r * 0.3], [sx - r * 0.1, sy - r * 0.5]], [[sx + r * 0.1, sy + r * 0.4], [sx + r * 0.5, sy + r * 0.2]], [[sx - r * 0.3, sy + r * 0.5], [sx - r * 0.1, sy + r * 0.6]]], 1.4); };
const lowSun = (x: number, y: number, r: number) => shape('wash ochre', ring(x, y, r, r, 18));

// ---------- John 19: at evening two men come to a new tomb, one with linen and one with spices ----------
const burial = (): Opening => {
  const draw = (hills: P[], sun: string, ground: P[], bottom: number, tomb: string, women: string, garden: string, joseph: [number, number, number], nicodemus: [number, number, number], before: P[], after: P[], w: number) => {
    const [x, y, h] = joseph; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const [a, b, c] = nicodemus; const k = c / 24; const pot = (pts: P[]) => move(pts, a, b, k);
    return [sun, field('glow', hills, bottom, 5), ink(hills, 1.5), field('deep', ground, bottom, 5), ink(ground, 1.7), tomb, women, garden, thread([...before, put([[-6, 0.6]])[0], put([[4, 1]])[0], ...after], { w, taper: 0.3 }),
      person(a, b, c, 0.4), solid(pot([[3.6, -16.6], [3.4, -14.6], [1.6, -12], [1.4, -8.4], [3.6, -5.6], [7.6, -5.6], [9.8, -8.4], [9.6, -12], [7.8, -14.6], [7.6, -16.6]]), 'ochre', 1.9, true), strokes([pot([[1.8, -10.4], [5.6, -9.8], [9.6, -10.4]])], 1.3), ink(pot([[2, -14.6], [2.4, -7.6], [6.4, -6.4]]), { w: 1.5 * k, taper: 0.3 }),
      person(x, y, h, 0.4), solid(put([[1.4, -13.2], [9.4, -13.6], [10.8, -12.4], [10.6, -8.6], [9.2, -7.8], [1.2, -7.6]]), 'paper', 1.9, true), strokes([put([[2, -11.6], [10.2, -11.8]]), put([[2, -9.6], [10.2, -9.8]])], 1.2), ink(put([[2, -14.8], [2.4, -8], [8.4, -7]]), { w: 1.5 * s, taper: 0.3 })].join('');
  };
  return {
    ref: 'John 19:38-42',
    wide: draw([[-130, 118], [-20, 100], [80, 112], [180, 92], [300, 104], [520, 96]], lowSun(52, 104, 26), [[-130, 184], [60, 176], [220, 180], [380, 176], [520, 182]], 289, rock([[232, 214], [236, 150], [256, 96], [300, 56], [372, 34], [440, 40], [540, 20], [560, 220], [400, 226]], [274, 214, 52, 82], [362, 178, 40], [[[270, 104], [288, 88]], [[330, 78], [360, 70]], [[404, 100], [420, 118]]]), veiled(20, 200, 44) + veiled(40, 203, 46), tufts([[232, 246], [350, 250], [14, 250], [370, 270], [150, 196], [-60, 230]], 1), [176, 272, 122], [88, 276, 122], [[-130, 280], [-40, 284], [40, 280], [100, 283]], [[230, 268], [276, 246], [296, 224], [300, 196]], 4),
    tall: draw([[-150, 260], [-20, 226], [90, 250], [200, 210], [330, 236], [600, 220]], lowSun(70, 236, 42), [[-150, 390], [60, 380], [240, 386], [420, 380], [600, 390]], 689, rock([[176, 450], [178, 330], [206, 210], [270, 130], [360, 80], [450, 90], [620, 50], [640, 470], [420, 476]], [226, 448, 88, 146], [380, 384, 66], [[[220, 230], [246, 200]], [[300, 176], [350, 160]], [[420, 220], [436, 256]]]), veiled(50, 430, 80) + veiled(88, 436, 84), tufts([[320, 520], [410, 560], [30, 520], [400, 660], [140, 480]], 1.6), [226, 650, 204], [92, 662, 204], [[-150, 672], [-60, 678], [40, 670], [110, 676]], [[300, 640], [352, 590], [330, 530], [280, 480], [270, 416]], 5.4),
  };
};

// ---------- Luke 24: early in the morning the stone is aside, and the news leaves the tomb with the women ----------
// Luke 24:10 names three women "and the other women with them", so there are more than three on the road.
const morning = (): Opening => {
  const draw = (L: number, R: number, hills: P[], sun: string, city: string, ground: P[], bottom: number, road: P[], roadLow: P[], tomb: string, linen: string, women: string, way: P[], grass: string, w: number) => [flat('glow', L, R, -140, hills[0][1] + 30), sun, field('paper', hills, bottom, 5), field('shade', hills, bottom, 5), ink(hills, 1.5), city, field('glow', ground, bottom, 5), ink(ground, 1.7), path('ochre', road, roadLow), tomb, linen, thread(way, { w, taper: 0.3 }), women, grass].join('');
  const goes = (x: number, y: number, h: number, lean: number) => `<g data-c="woman">${veiled(x, y, h, lean)}</g>`;
  const cloths = (x: number, y: number, s: number) => solid(move([[-16, 0], [-17, -4], [-6, -6], [4, -5], [15, -6], [17, -1], [6, 1], [-6, 2]], x, y, s), 'paper', 1.6, true) + strokes([move([[-11, -2], [0, -1.6], [11, -3]], x, y, s)], 1.2);
  return {
    ref: 'Luke 24:1-10',
    wide: draw(-130, 520, [[-130, 96], [0, 84], [120, 92], [230, 78], [330, 70], [420, 78], [520, 66]], lowSun(196, 84, 28), town(330, 74, 1), [[-130, 142], [60, 136], [200, 140], [360, 132], [520, 140]], 289, [[170, 256], [226, 250], [268, 230], [282, 204], [290, 176], [312, 152], [324, 133]], [[180, 292], [262, 284], [314, 256], [324, 214], [318, 184], [328, 156], [334, 133]], rock([[-150, 300], [-150, 90], [-60, 74], [30, 88], [104, 120], [150, 178], [178, 250], [190, 300]], [36, 270, 66, 104], [142, 236, 42], [[[-6, 122], [16, 112]], [[64, 130], [84, 144]], [[4, 190], [12, 214]]]), cloths(68, 262, 1), goes(319, 157, 38, 0.2) + goes(308, 221, 56, 0.2) + goes(286, 250, 68, 0.4) + goes(250, 268, 78, 0.5) + goes(210, 280, 84, 0.5), [[62, 254], [84, 266], [130, 286], [200, 282], [262, 268], [304, 238], [306, 204], [306, 176], [322, 150], [329, 132], [334, 104], [330, 76]], tufts([[240, 176], [370, 210], [360, 270], [230, 170], [430, 180]], 0.9), 4),
    tall: draw(-150, 600, [[-150, 206], [0, 184], [120, 200], [240, 172], [340, 156], [440, 172], [600, 150]], lowSun(150, 186, 44), town(326, 166, 1.5), [[-150, 290], [60, 280], [220, 288], [380, 274], [600, 286]], 689, [[200, 630], [280, 606], [322, 550], [320, 480], [296, 410], [304, 340], [318, 277]], [[210, 694], [340, 668], [406, 580], [388, 480], [344, 410], [334, 340], [334, 277]], rock([[-170, 710], [-170, 380], [-60, 350], [60, 368], [150, 420], [206, 510], [232, 620], [240, 710]], [34, 646, 104, 172], [190, 594, 62], [[[0, 420], [36, 404]], [[110, 440], [136, 466]], [[-4, 530], [8, 566]]]), cloths(86, 634, 1.6), goes(318, 368, 70, 0.1) + goes(350, 462, 90, -0.2) + goes(378, 562, 110, -0.2) + goes(330, 630, 128, 0.2) + goes(270, 668, 142, 0.4), [[78, 624], [116, 644], [170, 672], [260, 660], [340, 622], [366, 552], [352, 480], [318, 410], [320, 340], [326, 276], [334, 220], [326, 170]], tufts([[236, 400], [410, 420], [70, 330], [410, 670], [180, 350]], 1.5), 5.4),
  };
};

// ---------- Luke 24: two walk to Emmaus, and the line of a third comes up beside them ----------
const emmaus = (): Opening => {
  const draw = (L: number, R: number, hills: P[], sun: string, village: string, ground: P[], bottom: number, road: P[], roadLow: P[], trees: string, ahead: P[], men: string, beside: P[], w: number) => [flat('glow', L, R, -140, hills[0][1] + 30), sun, field('paper', hills, bottom, 5), field('water', hills, bottom, 5), ink(hills, 1.5), field('glow', ground, bottom, 5), ink(ground, 1.7), village, path('paper', road, roadLow), trees, thread([...beside, ...ahead], { w, taper: 0.3 }), men].join('');
  const homes = (x: number, y: number, s: number) => solid(box(x - 34 * s, y, 26 * s, 20 * s), 'ochre', 1.5) + solid(box(x + 10 * s, y, 28 * s, 22 * s), 'ochre', 1.5) + solid(box(x - 12 * s, y + 3 * s, 26 * s, 30 * s), 'paper', 1.6) + solid(box(x - 3 * s, y + 3 * s, 8 * s, 14 * s), 'deeper', 1.2);
  return {
    ref: 'Luke 24:13-17',
    wide: draw(-130, 520, [[-130, 92], [-20, 70], [80, 84], [200, 60], [300, 72], [400, 52], [520, 66]], lowSun(96, 74, 26), homes(262, 128, 1), [[-130, 136], [60, 128], [240, 126], [400, 130], [520, 124]], 289, [[60, 300], [140, 240], [214, 190], [236, 160], [250, 131]], [[340, 300], [320, 240], [286, 190], [268, 160], [264, 131]], olive(44, 184, 0.62, 2) + olive(352, 176, 0.56, 6) + olive(-56, 226, 0.9, 3) + tufts([[90, 200], [370, 230], [20, 250], [420, 260]], 0.9), [[262, 170], [250, 150], [258, 131]], person(142, 262, 128, 0.4) + arm(142, 262, 128, [[2.4, -14.4], [5.6, -12.4], [7.4, -14.6]], 2.1) + person(196, 256, 124, -0.4) + arm(196, 256, 124, [[2.4, -14], [4.8, -11], [4.2, -7.6]], 2.1) + person(252, 262, 128, -0.4), [[520, 268], [440, 282], [360, 268], [310, 278], [272, 266], [290, 220]], 4),
    tall: draw(-150, 600, [[-150, 190], [-20, 150], [90, 176], [220, 130], [330, 156], [440, 120], [600, 146]], lowSun(92, 160, 42), homes(300, 264, 1.6), [[-150, 276], [60, 264], [270, 260], [440, 268], [600, 258]], 689, [[10, 710], [110, 560], [220, 430], [264, 340], [288, 270]], [[430, 710], [400, 560], [340, 430], [316, 340], [310, 270]], olive(66, 420, 1, 2) + olive(406, 386, 0.9, 6) + olive(-70, 520, 1.3, 3) + tufts([[130, 440], [420, 480], [400, 420], [50, 610]], 1.5), [[312, 420], [286, 360], [304, 310], [298, 271]], person(118, 624, 220, 0.4) + arm(118, 624, 220, [[2.4, -14.4], [5.4, -12.4], [7, -14.6]], 2.1) + person(214, 610, 214, -0.4) + arm(214, 610, 214, [[2.4, -14], [4.8, -11], [4.2, -7.6]], 2.1) + person(316, 624, 220, -0.4), [[600, 640], [500, 668], [420, 640], [384, 668], [340, 640], [372, 540]], 5.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'curious/113-jesus-washes-feet': towel,
  'curious/164-anointing-at-bethany': poured,
  'curious/20-the-last-week': entry,
  'curious/149-questions-in-the-temple': questions,
  'curious/169-the-widows-offering': treasury,
  'curious/153-judas-iscariot': oneOfYou,
  'curious/141-gethsemane': garden,
  'curious/158-jesus-on-trial': order,
  'curious/138-sayings-from-the-cross': sayings,
  'curious/12-why-the-cross': window4,
  'curious/168-joseph-and-nicodemus': burial,
  'curious/13-the-empty-tomb': morning,
  'curious/59-after-the-resurrection': emmaus,
};
/** The pictures on the last week, by lesson id. */
export const WEEK = slimmed(DRAWN);

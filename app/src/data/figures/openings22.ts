// The opening pictures of the path for new believers (new), units "core" and "daily". The rules are at the top of openings.ts.
// Some readers mourn, have been hurt by a father, or feel guilty without end. No picture here threatens or accuses anyone.
// God and Jesus are not drawn, and no picture answers a question of its lesson.
import { type P } from './pen.ts';
import { arm, blot, box, corner, ink, line, moon, move, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { scarf } from './openings17.ts';
import { face, far, folds, on, palm, reach, rock, shoulder, sleeve, soft, solid, stands, strides, type At, type Side } from './openings19.ts';

export const WIDE_X: [number, number] = [-130, 520];
export const TALL_X: [number, number] = [-150, 600];
/** An open hand at the end of an arm; the points are on the 24-unit person. */
export const OPEN: P[] = [[8.2, -10.4], [10.2, -10.8], [12.4, -11.2], [12.4, -12.3], [10.4, -12.6], [9.6, -13.8], [8.8, -13.3], [8, -12]];
export const offers = (a: At, dir: Side) => palm(a, dir, [[2.8, -14.4], [5.4, -11], [8.6, -11.6]], OPEN);
/** A raised open hand. */
const waves = (a: At, dir: Side) => palm(a, dir, [[2.8, -14.6], [5.8, -14.6], [6.8, -18.4]], [[5.9, -17.8], [5.3, -19.2], [4.4, -20], [4.7, -20.9], [5.7, -20.4], [5.9, -22.2], [6.7, -23], [7.8, -22.9], [8.4, -22], [8.4, -19.8], [7.8, -17.8]], 2);
/** Somebody who sits on a seat 7 units high; dir 1 looks to the right. */
export const sits = (a: At, dir: Side, cls: string) => { const put = on(a, dir); return soft(put([[-4.6, -6], [-4.6, -12], [-3.4, -16.4], [-0.6, -17.8], [2.4, -16.4], [3.4, -11.4], [8.6, -9.4], [9.8, -6], [9.6, 0], [5.4, 0.2], [4.8, -4.6], [-1, -4.6]]), cls, 2) + folds([put([[3, -10.6], [-0.6, -7.4]]), put([[7.6, -7.4], [7.4, -1]])], 1.3) + face(a, 0.7 * dir, -20.8); };
/** Somebody who sits on the ground with the knees up. */
export const rests = (a: At, dir: Side, cls: string) => { const put = on(a, dir); return soft(put([[-5, 0], [-5.2, -5], [-4, -10.4], [-1, -12.4], [2, -11.2], [3.4, -7.6], [6.8, -8.6], [8.6, -6.4], [9.4, 0], [2, 0.6]]), cls, 2) + folds([put([[3.2, -7], [0.6, -2.4]]), put([[7, -5.6], [7, -1]])], 1.3) + face(a, 0.6 * dir, -15.6); };
export const wound = (a: At, cls: string, u = 0.2, v = 0) => soft(on(a)(([[u - 3.4, -20.8], [u - 3.8, -22.8], [u - 2, -24.8], [u + 0.6, -25.2], [u + 3, -24.2], [u + 3.8, -22.4], [u + 3.4, -20.8], [u, -21.8]] as P[]).map(([p, q]): P => [p, q + v])), cls, 1.6);
export const veil = (a: At, cls: string, side: Side, u = 0, v = -20.8) => scarf(a[0] + (u * a[2]) / 24, a[1] + (v * a[2]) / 24, a[2], cls, side);
/** A travelling hat with a wide brim. */
export const hat = (a: At, dir: Side) => { const put = on(a); const u = 0.4 * dir; return soft(put([[u - 5.6, -21.6], [u - 3, -22.6], [u - 2.4, -25], [u, -25.8], [u + 2.4, -25], [u + 3, -22.6], [u + 5.6, -21.6], [u, -20.9]]), 'ochre', 1.8, 6); };
/** Lights that stay light at night. */
const stars = (all: [number, number, number][]) => `<g class="salt">${all.map(([x, y, r]) => shape('wash paper', ring(x, y, r, r, 6))).join('')}</g>`;
export const sky = (L: number, R: number, low: number, n: number, k: number, skip: (x: number, y: number) => boolean) => stars(Array.from({ length: n }, (_, i): [number, number, number] => [L + rnd(i + 11) * (R - L), -130 + rnd(i + 70) * (low + 130), (1.1 + rnd(i + 31) * 1.5) * k]).filter(([x, y]) => !skip(x, y)));
export const flame = (x: number, y: number, s: number) => `<g class="salt">${soft(move([[0, -16], [4.4, -6], [0, 0], [-4.4, -6]], x, y, s), 'paper', 1.2, 4)}</g>`;
/** A flat clay lamp, about 44 units long, with a small flame at its spout. */
export const lamp = (x: number, y: number, s: number, cls = 'glow') => soft(move([[-20, -9], [-10, -11], [12, -10], [24, -12], [26, -8], [14, 0], [-14, 0]], x, y, s), cls, 1.9) + flame(x + 24 * s, y - 11 * s, s);
/** An open scroll, about 40 wide and 28 high, round its middle. */
export const scroll = (x: number, y: number, s: number, deg = 0) => { const put = (o: P[]) => move(turn(o, deg), x, y, s); return slab(put([[-16, -11], [16, -11], [16, 11], [-16, 11]]), 'paper', 1.5) + folds([-7, -2.4, 2.4, 7].map((v) => put([[-11, v], [10, v + 0.3]])), 1.3) + [-17, 17].map((u) => soft(put([[u - 3, -14], [u + 3, -14], [u + 3, 14], [u - 3, 14]]), 'ochre', 1.6)).join(''); };
export const block = (x: number, y: number, a: number, b: number, cls: string) => slab(box(x, y, a, b), cls, 1.7);
/** A house with a flat roof. */
export const house = (x: number, y: number, a: number, b: number, cls: string) => block(x, y, a, b, cls) + block(x - a * 0.04, y - b, a * 1.08, b * 0.1, 'paper');

// ---------- Core 1. Genesis 1:1: a wide night sky over hills, water and a tree; the thread is one small red star ----------
const heavenAndEarth = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], land: P[], bottom: number, pond: P[], stem: [number, number, number], star: P, light: [number, number, number], n: number, k: number, w: number) => { const [x, y, s] = stem;
    return [flat('night', L, R, -140, hills[0][1] + 40), sky(L, R, 40 + (hills[0][1] - 60) * 0.92, n, k, (p, q) => Math.hypot(p - light[0], q - light[1]) < light[2] * 2), moon(...light), thread([...ring(...star, w * 0.24, w * 0.24, 7), [star[0] + w * 0.24, star[1]]], { w: w * 0.6, taper: 0 }), far('deeper', hills, bottom), tree(x - 236 * s, land[1][1] + 1, 0.3 * s, 6), tree(x - 206 * s, land[1][1] + 3, 0.24 * s, 2), far('deep', land, bottom), soft(pond, 'water', 1.6), folds([[0.2, 0.5], [0.5, 0.36], [0.44, 0.74]].map(([a, b]) => { const u = pond[0][0] + (pond[4][0] - pond[0][0]) * a; const v = pond[2][1] + (pond[6][1] - pond[2][1]) * b; return [[u, v], [u + 26 * k, v]]; }), 1.4),
      tree(x, y, s, 4, 'deeper'), rock(x + 52 * s, y + 10 * s, 0.8 * s), tufts([[x - 40 * s, y + 8 * s], [x - 84 * s, y - 14 * s], [x + 24 * s, y + 26 * s]], k)].join(''); };
  return {
    ref: 'Genesis 1:1',
    wide: draw(WIDE_X, [[-130, 178], [-30, 164], [70, 176], [170, 158], [280, 174], [390, 160], [520, 172]], [[-130, 218], [0, 214], [120, 222], [250, 208], [390, 212], [520, 204]], 289, [[28, 254], [48, 246], [84, 243], [122, 247], [142, 256], [128, 266], [88, 271], [46, 266]], [296, 246, 1.12], [212, 74], [78, 58, 17], 120, 1, 5.4),
    tall: draw(TALL_X, [[-150, 452], [-20, 430], [100, 448], [220, 420], [340, 442], [460, 424], [600, 440]], [[-150, 524], [0, 516], [140, 530], [300, 508], [460, 514], [600, 504]], 689, [[36, 630], [66, 616], [118, 610], [176, 616], [206, 632], [184, 650], [122, 658], [62, 650]], [322, 592, 1.72], [290, 216], [104, 150, 27], 170, 1.5, 8.4),
  };
};

// ---------- Core 2. Mark 4: the lake lies still in the evening; at the stern of the boat is an empty cushion, and the disciples look at the water and at each other; the sail is rolled up on its yard, and the thread is the rope from the yard to the stern ----------
const theCushion = (): Opening => {
  const draw = ([L, R]: [number, number], shore: number, hills: P[], bottom: number, [x, y, s]: [number, number, number], h: number, evening: [number, number, number], w: number) => { const put = (o: P[]) => move(o, x, y, s); const man = (u: number, v: number, q = 1): At => [...put([[u, v]])[0], h * q] as At;
    const men: [At, string][] = [[man(-112, 6, 0.96), 'ochre'], [man(-70, 14), 'water'], [man(-26, 16, 1.04), 'glow'], [man(21, 14, 0.98), 'shade']];
    return [flat('glow', L, R, -140, shore), sun(...evening), far('water', hills, shore + 4), far('deep', [[L, shore], [(L + R) / 2, shore + 0.8], [R, shore]], bottom),
      strokes([[-168, 50, 40], [128, 46, 60], [150, 12, 60], [-250, 16, 60], [-150, -40, 40]].map(([u, v, a]) => put([[u, v], [u + a, v + 0.6]])), 1.4),
      line(put([[-6, 20], [-4, -182]]), 6.4 * s), line(put([[-116, -178], [112, -182]]), 5 * s), soft(put([[-100, -176], [-98, -186], [-50, -189], [0, -189], [50, -190], [94, -188], [97, -178], [50, -175], [0, -174], [-52, -173]]), 'glow', 1.9), folds([-74, -44, -14, 18, 48, 76].map((u) => put([[u - 2, -190], [u + 2, -173]])), 2.2),
      ...men.map(([a, c], i) => stands(a, c, i < 2 ? 0.4 : 0.1)), wound(men[1][0], 'paper', 0.5), wound(men[3][0], 'ochre', 0.2), offers(men[0][0], -1), reach(men[0][0], 1, [[2.8, -14.4], [4, -11], [1.2, -9.8]], 2), reach(men[1][0], -1, [[2.8, -14.4], [4, -10.8], [1.4, -9.6]], 2), reach(men[2][0], -1, [[2.8, -14.4], [4, -11], [1, -9.8]], 2), offers(men[3][0], 1), reach(men[3][0], -1, [[2.8, -14.4], [4, -10.8], [1.2, -9.4]], 2),
      solid(put([...corner(-156, -34), [-124, -14], [-40, -4], [40, -5], [92, -14], ...corner(152, -56), [146, -8], [118, 30], [60, 44], [-70, 44], [-124, 24]]), 'ochre', 2.3, true), folds([put([[-140, -6], [-60, 12], [50, 12], [140, -16]]), put([[-128, 14], [-60, 27], [56, 27], [128, 10]])], 1.6),
      slab(put([[74, -24], [146, -30], [146, -21], [74, -14]]), 'shade', 1.8), `<g class="salt">${soft(put([[80, -26], [79, -37], [84, -43], [98, -44], [106, -39], [114, -38], [122, -41], [132, -47], [143, -46], [146, -40], [146, -31], [112, -27]]), 'paper', 2, 5)}</g>`,
      thread(put([[110, -181], [131, -119], [151, -58]]), { w, taper: 0 })].join(''); };
  return {
    ref: 'Mark 4:38-41',
    wide: draw(WIDE_X, 150, [[-130, 134], [-20, 118], [90, 132], [210, 114], [330, 128], [520, 112]], 289, [192, 226, 1.12], 116, [262, 92, 18], 4),
    tall: draw(TALL_X, 382, [[-150, 356], [-10, 328], [110, 350], [240, 322], [380, 344], [600, 318]], 689, [230, 548, 1.22], 156, [300, 290, 28], 5.4),
  };
};

// ---------- Core 3. Luke 24: they go back to Jerusalem, glad; the road leads to the open gate, and the first lifts both arms for joy; the thread is the evening light along the top of the city wall ----------
const withGreatJoy = (): Opening => {
  const top: P[] = [[0, -58], [10, -58], [10, -92], [64, -92], [64, -58], [118, -58], [118, -78], [150, -78], [150, -58], [330, -58]];
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, [x, y, s]: [number, number, number], road: [P[], P[]], folk: [At, string][], evening: [number, number, number], grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); const [a, b, c, d, e] = folk.map(([p]) => p);
    const up = (p: At, dir: Side) => palm(p, dir, [[2.6, -14.8], [5.6, -17.6], [6.2, -22]], [[5.5, -21.6], [5.2, -23.4], [5.8, -25.2], [6.8, -25.4], [7.5, -24], [7.4, -22], [6.6, -21]], 2);
    return [flat('glow', L, R, -140, ground[0][1] + 8), sun(...evening), far('water', hills, bottom), far('ochre', ground, bottom), block(x + 74 * s, y - 58 * s, 34 * s, 22 * s, 'shade'), slab(put([[0, 4], ...top, [330, 4]]), 'paper', 1.8), thread(put(top.slice(0, -1).flatMap(([u, v]) => corner(u, v)).concat([[330, -58]])), { w, taper: 0 }), slab(put([[20, 4], [20, -36], [28, -48], [46, -48], [54, -36], [54, 4]]), 'night', 1.8), strokes([[14, -70], [44, -66], [66, -30], [78, -14], [104, -40]].map(([u, v]) => put([[u, v], [u + 11, v]])), 1.3),
      path('paper', ...road), tufts(grass, k),
      ...folk.map(([p, cls]) => strides(p, 1, cls, 0.8)), wound(a, 'ochre', 0.8), veil(b, 'shade', -1, 0.8), veil(e, 'ochre', -1, 0.8),
      up(a, 1), up(a, -1), reach(b, 1, [[2.4, -14.4], [4.4, -11.6], [6.6, -12.4]], 2), reach(c, 1, [[2.6, -14.4], [4, -11.2], [6, -12]], 2), reach(d, 1, [[2.4, -14.4], [3.8, -10.8], [1.8, -9.4]], 2), reach(e, 1, [[2.4, -14.4], [3.6, -10.8], [5.6, -9.4]], 2)].join(''); };
  return {
    ref: 'Luke 24:52',
    wide: draw(WIDE_X, [[-130, 108], [-20, 92], [90, 104], [200, 112], [340, 100], [520, 106]], [[-130, 164], [0, 158], [120, 168], [240, 160], [520, 154]], 289, [286, 236, 1.1], [[[-130, 240], [80, 238], [200, 240], [306, 238]], [[-130, 296], [120, 294], [290, 284], [348, 262], [347, 238]]], [[[248, 264, 106], 'water'], [[190, 270, 106], 'ochre'], [[138, 272, 110], 'shade'], [[84, 274, 112], 'deeper'], [[32, 274, 106], 'glow']], [84, 92, 20], [[24, 204], [120, 196], [212, 208]], 1, 3),
    tall: draw(TALL_X, [[-150, 300], [-10, 264], [120, 288], [240, 304], [400, 274], [600, 292]], [[-150, 400], [0, 388], [150, 408], [300, 392], [600, 378]], 689, [246, 468, 1.72], [[[-150, 540], [40, 536], [180, 506], [280, 470]], [[-150, 720], [200, 716], [380, 640], [396, 540], [340, 470]]], [[[262, 536, 130], 'water'], [[190, 550, 130], 'ochre'], [[126, 564, 134], 'shade'], [[236, 688, 144], 'deeper'], [[72, 684, 144], 'glow']], [100, 252, 32], [[40, 456], [170, 440], [410, 640]], 1.6, 4.2),
  };
};

// ---------- Core 4. Galatians 5: people pick ripe fruit together, one reaches into the tree and one holds the basket; the thread is the rim of the basket ----------
const theFruit = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, [x, y, s]: [number, number, number], picks: At, holds: At, child: At, k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s);
    const crown = put([[-128, -120], [-138, -150], [-116, -178], [-92, -204], [-50, -214], [-6, -226], [44, -216], [82, -200], [96, -168], [86, -138], [54, -120], [20, -126], [-16, -114], [-54, -118], [-92, -106]]); const fruits: P[] = [[-112, -140], [-96, -172], [-74, -130], [-58, -188], [-40, -150], [-10, -196], [0, -150], [28, -178], [52, -146], [70, -178]];
    const fruit = ([a, b]: P, r: number) => soft(ring(a, b, r, r * 0.94, 9), 'ochre', 1.6, 3); const m = on(holds); const [bx, by] = m([[6.6, -9.6]])[0]; const u = holds[2] / 24;
    return [flat('day', L, R, -140, ground[0][1] + 6), far('water', hills, bottom), far('ochre', ground, bottom), soft(put([[-14, 2], [-9, -30], [-14, -70], [-46, -112], [-34, -120], [-4, -88], [8, -120], [22, -118], [10, -72], [10, -28], [18, 3]]), 'shade', 2), soft(crown, 'deeper', 2.1, 12), folds([[-120, -160], [-80, -150], [-66, -170], [-24, -172], [14, -164], [40, -200], [-30, -204], [60, -164], [-20, -132], [30, -140]].map(([a, b]) => put([[a, b], [a + 7, b - 5]])), 1.5), ...fruits.map(([a, b]) => fruit(put([[a, b]])[0], 7.6 * s)),
      tufts([[x + 40 * s, y + 14 * s], [holds[0] - 40 * k, holds[1] - 26 * k], [x - 70 * s, y + 20 * s]], k),
      stands(picks, 'glow', 0.3), veil(picks, 'shade', -1, 0.6), fruit(on(picks)([[10, -27.4]])[0], 7.2 * k), reach(picks, 1, [[2.8, -14.8], [7, -18.8], [9.4, -26]], 2.1), reach(picks, -1, [[2.6, -14.4], [4.6, -11.6], [8, -11]], 2.1),
      stands(child, 'deep'), reach(child, 1, [[2.8, -14.4], [4.6, -11.2], [2.6, -9.4]], 2), reach(child, -1, [[2.8, -14.4], [4.2, -10.6], [1.6, -9.2]], 2), fruit(on(child)([[1.8, -9.8]])[0], 7 * k),
      stands(holds, 'water', 0.3), wound(holds, 'ochre', 0.6),
      ...[[-3.6, -3], [-0.8, -3.6], [2, -3.4], [4.2, -2.8], [-2.2, -4.8], [1, -5.6], [3, -4.8]].map(([a, b]) => fruit([bx + a * u, by + (b + 0.6) * u], 1.55 * u)), solid([[-6, -2.2], [6, -2.2], [4.6, 3.6], [-4.6, 3.6]].map(([a, b]): P => [bx + a * u, by + b * u]), 'ochre', 1.9), folds([[-3.4, 0], [-0.4, 0], [2.4, 0]].flatMap(([a]): P[][] => [[[bx + a * u, by - 1 * u], [bx + (a + 0.8) * u, by + 3 * u]]]).concat([[[bx - 5 * u, by + 1 * u], [bx + 5 * u, by + 1 * u]]]), 1.3), thread([[bx - 6.4 * u, by - 2.1 * u], [bx, by - 1.8 * u], [bx + 6.4 * u, by - 2.1 * u]], { w, taper: 0 }),
      reach(holds, -1, [[2.6, -14.4], [3.8, -10.4], [-1.6, -7.4]], 2.1), reach(holds, 1, [[2.6, -14.4], [4.2, -10.4], [6.8, -6.6]], 2.1)].join(''); };
  return {
    ref: 'Galatians 5:22-23',
    wide: draw(WIDE_X, [[-130, 134], [-20, 116], [90, 130], [220, 112], [360, 128], [520, 114]], [[-130, 196], [60, 188], [220, 194], [520, 184]], 289, [336, 232, 1.06], [184, 270, 142], [62, 272, 148], [258, 278, 88], 1, 4),
    tall: draw(TALL_X, [[-150, 348], [-10, 316], [120, 340], [260, 312], [420, 336], [600, 314]], [[-150, 480], [70, 466], [240, 476], [600, 460]], 689, [374, 578, 1.5], [214, 650, 216], [66, 656, 226], [322, 664, 134], 1.6, 5.4),
  };
};

// ---------- Core 5. Romans 15: two travellers from Greece have reached Jerusalem and hand over, in a covered basket, what the churches there collected for the poor; the thread is the border of the cloth over the basket ----------
const theCollection = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, homes: string, road: [P[], P[]], gives: At, second: At, takes: At, old: At, more: string, w: number) => { const g = on(gives, -1); const [x, y] = [(gives[0] + takes[0]) / 2, gives[1] - gives[2] * 0.42]; const s = gives[2] / 150; const put = (o: P[]) => move(o, x, y, s);
    const hold = (a: At, dir: Side, dx: number, dy: number) => { const p = on(a, dir)([[2.8, -14.4], [4.6, -10.4]]); const end: P = put([[dx, dy]])[0]; return sleeve(a, dir, [[2.8, -14.4], [4.6, -10.4]], 2.2) + ink([p[1], [(p[1][0] + end[0]) / 2, Math.max(p[1][1], end[1]) + 1], end], { w: (2.2 * a[2]) / 24, taper: 0.05 }) + blot(ring(...end, 0.056 * a[2], 0.05 * a[2], 9)); };
    return [flat('day', L, R, -140, ground[0][1] + 6), far('water', hills, bottom), far('ochre', ground, bottom), homes, path('paper', ...road), more,
      arm(...second, [[-7, 0.4], [-6.6, -19]], 1.5), stands(second, 'deeper', -0.3), hat(second, -1), reach(second, 1, [[2.8, -14.4], [4.2, -10.8], [1.4, -9.6]], 2), reach(second, -1, [[2.8, -14.4], [5.2, -11.6], [6.7, -12.4]], 2),
      stands(gives, 'shade', -0.4), soft(g([[-3.4, -15.4], [-1.2, -17.8], [1.6, -17.8], [0.4, -12], [-2.6, -4], [-5, -5], [-4.6, -11]]), 'glow', 1.8), hat(gives, -1),
      stands(old, 'water'), veil(old, 'glow', -1), arm(...old, [[-5.8, 0.4], [-5.6, -12.4]], 1.5), reach(old, -1, [[2.8, -14.4], [4.4, -11.4], [5.7, -11.8]], 2), offers(old, 1),
      stands(takes, 'ochre', 0.4), wound(takes, 'paper', 0.6),
      soft(put([...corner(-29, -10), ...corner(29, -10), [25, 20], [0, 22], [-25, 20]]), 'ochre', 2, 6), folds([put([[-27, 4], [0, 6], [27, 4]]), put([[-26, 13], [0, 15], [26, 13]]), ...[-18, -6, 6, 18].map((u) => put([[u, -4], [u * 0.88, 20]]))], 1.4),
      // The cloth lies flat over the basket, and one corner hangs down in front.
      soft(put([...corner(-32, -9), [-26, -15], [0, -17], [26, -15], ...corner(32, -9), ...corner(16, -8), ...corner(0, 9), ...corner(-16, -8)]), 'paper', 2, 6), thread(put([[-10.6, -6.6], [0, 4], [10.6, -6.6]].flatMap(([a, b]) => corner(a, b))), { w: w * 0.8, taper: 0 }), hold(gives, -1, 13, 21), hold(takes, 1, -13, 21)].join(''); };
  return {
    ref: 'Romans 15:25-26',
    wide: draw(WIDE_X, [[-130, 124], [-20, 106], [100, 118], [230, 96], [370, 116], [520, 98]], [[-130, 172], [60, 166], [240, 172], [520, 158]], 289, house(-60, 176, 90, 86, 'glow') + house(36, 172, 62, 58, 'shade') + block(2, 176, 20, 40, 'night') + block(56, 142, 13, 14, 'deeper'), [[[520, 196], [400, 200], [240, 224], [60, 232], [-130, 236]], [[520, 214], [430, 226], [330, 290], [100, 296], [-130, 296]]], [262, 268, 146], [342, 262, 142], [132, 270, 146], [50, 266, 134], tufts([[284, 196], [372, 188], [176, 200]], 1), 4),
    tall: draw(TALL_X, [[-150, 330], [-10, 294], [120, 316], [260, 276], [420, 310], [600, 282]], [[-150, 424], [70, 412], [260, 424], [600, 400]], 689, house(-40, 430, 140, 146, 'glow') + house(112, 424, 92, 96, 'shade') + block(48, 430, 32, 66, 'night') + block(142, 374, 20, 22, 'deeper'), [[[600, 470], [460, 476], [280, 510], [60, 530], [-150, 540]], [[600, 510], [500, 540], [420, 700], [100, 720], [-150, 720]]], [312, 650, 210], [394, 602, 200], [138, 654, 210], [54, 606, 190], tufts([[330, 456], [420, 446], [240, 468]], 1.6), 5.6),
  };
};

// ---------- Core 6. 1 Corinthians 15: at sunrise bare grains lie in the soil, and from them come root, blade and ear; the thread is the one stalk from the grain up into the ear ----------
const bareGrain = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], soil: P[], bottom: number, rise: [number, number, number], xs: number[], g: number, s: number, back: number[], w: number) => { const at = (x: number) => (o: P[]) => move(o, x, g, s);
    const grain = (x: number) => soft(at(x)([[-9, 34], [-5, 28.6], [3, 28.4], [9, 33], [5, 38.6], [-4, 39]]), 'glow', 1.9, 4) + strokes([at(x)([[-5, 34], [5, 33.6]])], 1.3); const roots = (x: number, n: number) => strokes([[[-2, 38], [-6, 50], [-14, 58 + n * 2]], [[1, 39], [1, 54], [3, 64 + n * 5]], [[4, 38], [10, 49], [17, 55 + n * 3]]].slice(0, n + 1).map((o) => at(x)(o as P[])), 1.7);
    const leaf = (o: P[]) => soft(o, 'deeper', 1.7, 6);
    const ear = (put: (o: P[]) => P[], u: number, v: number) => [0, 1, 2, 3, 4].flatMap((i) => [-1, 1].map((d) => soft(put([[u, v - i * 11], [u + d * 9, v - 6 - i * 11], [u + d * 9.4, v - 14 - i * 11], [u + d * 2, v - 11 - i * 11]]), 'ochre', 1.5, 6))).join('') + soft(put([[u - 4, v - 55], [u, v - 68], [u + 4, v - 55], [u, v - 50]]), 'ochre', 1.5, 6) + strokes([-14, -7, 0, 7, 14].map((d) => put([[u + d * 0.5, v - 56], [u + d, v - 90 + Math.abs(d)]])), 1.2);
    return [flat('glow', L, R, -140, soil[0][1] + 8), sun(...rise), far('water', hills, soil[0][1] + 20),
      // Ripe wheat far behind.
      far('ochre', hills.map(([a, b]): P => [a, g - 40 * s + (b - hills[0][1]) * 0.3]), soil[0][1] + 20), folds(back.flatMap((x, i): P[][] => { const v = g - (6 + rnd(i + 5) * 22) * s; return [[[x, v + 5 * s], [x + s, v - 6 * s]]]; }), 1.2), folds(back.map((x, i): P[] => { const v = g - (6 + rnd(i + 5) * 22) * s; return [[x + s, v - 5 * s], [x + 2.6 * s, v - 15 * s]]; }), 3.4 * s),
      far('shade', soil, bottom), ...Array.from({ length: 22 }, (_, i) => { const x = L + rnd(i + 200) * (R - L); const y = g + (58 + rnd(i + 230) * 60) * s; return y < bottom - 12 ? [[x, y], [x + 8 * s, y + 1]] as P[] : [[x, g + 74 * s], [x + 6 * s, g + 75 * s]] as P[]; }).map((o) => strokes([o], 1.4)),
      ...xs.map(grain), roots(xs[1], 0), roots(xs[2], 1), roots(xs[3], 2), roots(xs[4], 2),
      ink(at(xs[2])([[2, 29], [4, 14], [2, -4], [4, -14]]), { w: 3 * s, taper: 0.4 }), leaf(at(xs[2])([[3, -8], [0, -20], [6, -30], [8, -18]])),
      ink(at(xs[3])([[1, 29], [2, 0], [1, -48]]), { w: 3 * s, taper: 0.4 }), leaf(at(xs[3])([[1, -18], [-10, -38], [-22, -42], [-12, -28]])), leaf(at(xs[3])([[1, -34], [8, -56], [18, -66], [12, -46]])), leaf(at(xs[3])([[1, -44], [-3, -62], [0, -80], [5, -62]])),
      thread(at(xs[4])([[0, 29], [1, 0], [-1, -50], [0, -104]]), { w, taper: 0 }), leaf(at(xs[4])([[0, -30], [-14, -56], [-28, -58], [-16, -42]])), leaf(at(xs[4])([[0, -56], [12, -80], [24, -80], [14, -64]])), ear(at(xs[4]), 0, -92)].join(''); };
  return {
    ref: '1 Corinthians 15:36-38',
    wide: draw(WIDE_X, [[-130, 158], [-20, 146], [90, 156], [220, 142], [360, 154], [520, 144]], [[-130, 200], [60, 199], [230, 201], [390, 199], [520, 200]], 289, [84, 116, 22], [40, 112, 186, 262, 338], 200, 1, Array.from({ length: 34 }, (_, i) => -124 + i * 19), 4.2),
    tall: draw(TALL_X, [[-150, 366], [-10, 344], [120, 362], [280, 338], [440, 358], [600, 342]], [[-150, 456], [80, 454], [260, 457], [440, 454], [600, 456]], 689, [104, 290, 36], [48, 132, 218, 304, 388], 456, 1.6, Array.from({ length: 32 }, (_, i) => -144 + i * 24), 6),
  };
};

// ---------- Core 7. Matthew 3: morning at the Jordan; the clouds have parted, and light and rings lie on the water; the thread is one stem among the reeds ----------
const atTheJordan = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], land: P[], bottom: number, river: [P[], P[]], clouds: P[][], [cx, cy, cs]: [number, number, number], red: number, reeds: [number, number, number][], k: number, w: number) => {
    const reed = ([a, b, h]: [number, number, number], i: number) => { const d = (rnd(i + 3) - 0.5) * 0.16 * h; const q: P[] = [[a, b], [a + d * 0.3, b - h * 0.55], [a + d, b - h]]; return (i === red ? thread(q, { w, taper: 0.1 }) : ink(q, { w: 2.4 * k, taper: 0.2 })) + (i % 3 ? soft([[a + d - 3 * k, b - h + 2], [a + d - 2.4 * k, b - h - 18 * k], [a + d + 2.6 * k, b - h - 18 * k], [a + d + 3.2 * k, b - h + 2]], 'ochre', 1.5, 6) : '') + soft([[a, b], [a + 6 * k, b - h * 0.34], [a + 15 * k, b - h * 0.62], [a + 9 * k, b - h * 0.26]], 'deeper', 1.4, 9); };
    return [flat('glow', L, R, -140, hills[0][1] + 24), ...clouds.map((o) => soft(o, 'day', 1.7, 12)), far('water', hills, bottom), far('ochre', land, bottom), path('deep', ...river), folds([1, 1.9, 2.9].flatMap((r) => { const o = ring(cx, cy, 22 * cs * r, 6.4 * cs * r, 16); return [[...o.slice(9, 16), o[0]], o.slice(1, 8)]; }), 1.6), strokes([[[cx - 40 * cs, cy - 34 * cs], [cx - 12 * cs, cy - 34 * cs]], [[cx + 6 * cs, cy - 46 * cs], [cx + 26 * cs, cy - 46 * cs]]], 1.4),
      `<g class="salt">${strokes([-78, -64, -52, -22, 30, 44].map((v, i): P[] => { const a = (6 + i * 5) * cs; return [[cx + (8 - i * 1.4) * cs - a, cy + v * cs * 0.8], [cx + (8 - i * 1.4) * cs + a, cy + v * cs * 0.8 + 0.6]]; }), 2.6 * k, 'wash paper')}</g>`,
      ...reeds.map(reed)].join(''); };
  return {
    ref: 'Matthew 3:16',
    wide: draw(WIDE_X, [[-130, 128], [-20, 112], [80, 124], [180, 132], [290, 114], [400, 124], [520, 110]], [[-130, 156], [60, 152], [190, 156], [340, 150], [520, 152]], 289, [[[208, 152], [170, 172], [90, 204], [40, 246], [24, 300]], [[232, 152], [250, 176], [300, 200], [330, 246], [336, 300]]], [[[-130, 40], [-60, 14], [10, 22], [60, 6], [116, 24], [132, 48], [100, 62], [40, 58], [-20, 72], [-130, 70]], [[520, 28], [450, 6], [380, 18], [320, 4], [270, 26], [262, 48], [300, 60], [360, 54], [430, 70], [520, 62]]], [186, 236, 1], 2, [[12, 286, 124], [30, 290, 150], [48, 288, 118], [64, 292, 84], [350, 290, 76], [366, 288, 108], [380, 292, 88]], 1, 4),
    tall: draw(TALL_X, [[-150, 330], [-10, 296], [110, 320], [220, 334], [340, 300], [460, 322], [600, 296]], [[-150, 392], [80, 384], [230, 392], [400, 380], [600, 384]], 689, [[[238, 386], [190, 420], [100, 480], [40, 570], [20, 700]], [[268, 386], [290, 424], [352, 480], [380, 570], [390, 700]]], [[[-150, 110], [-60, 66], [20, 80], [80, 54], [140, 86], [154, 126], [116, 148], [50, 140], [-20, 164], [-150, 160]], [[600, 100], [520, 60], [440, 80], [370, 56], [312, 90], [304, 126], [346, 146], [420, 136], [500, 162], [600, 150]]], [212, 556, 1.5], 2, [[20, 676, 226], [48, 684, 278], [76, 680, 214], [100, 688, 150], [402, 688, 140], [420, 682, 196], [438, 690, 160]], 1.7, 5.6),
  };
};

// ---------- Daily 1. Psalm 1: beside a stream stands a tree with fresh leaves, and somebody sits on the bank and reads; the thread is the cord of the scroll, untied ----------
const byTheStream = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, water: [P[], P[]], stem: [number, number, number], reader: At, grass: [number, number][], k: number, w: number) => { const put = on(reader); const [x, y] = put([[8.4, -11.4]])[0]; const s = reader[2] / 100;
    return [flat('day', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), far('ochre', ground, bottom), path('deeper', ...water), strokes(water[0].slice(1, -1).map(([a, b]): P[] => [[a + 14 * k, b + 14 * k], [a + 38 * k, b + 16 * k]]), 1.5), tree(...stem, 7, 'deep'), folds([[-26, -116], [-30, -84], [-10, -100], [4, -74], [26, -104], [30, -80], [-18, -72], [14, -94]].map(([a, b]) => move([[a, b], [a + 5, b - 5]], ...stem)), 1.5), strokes([[[-6, 0], [-22, 6], [-38, 14]], [[4, 2], [14, 10], [16, 20]]].map((o) => move(o as P[], ...stem)), 2.4 * k), tufts(grass, k),
      rests(reader, 1, 'glow'), wound(reader, 'ochre', 0.6, 5), thread([[x + 17 * s, y + 13 * s], [x + 21 * s, y + 24 * s], [x + 16 * s, y + 34 * s], [x + 23 * s, y + 44 * s]], { w, taper: 0 }), scroll(x, y, s, 8), reach(reader, 1, [[1.6, -9.6], [2.6, -6.4], [5, -8.4]], 2)].join(''); };
  return {
    ref: 'Psalm 1:2-3',
    wide: draw(WIDE_X, [[-130, 130], [-20, 112], [100, 126], [220, 106], [350, 124], [520, 108]], [[-130, 168], [60, 162], [240, 168], [520, 156]], 289, [[[520, 178], [420, 184], [330, 214], [200, 250], [110, 300]], [[520, 214], [440, 226], [380, 254], [330, 300], [300, 320]]], [276, 208, 1.42], [88, 236, 150], [[24, 206], [160, 190], [352, 280], [32, 268]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 344], [-10, 310], [120, 334], [260, 302], [400, 328], [600, 304]], [[-150, 430], [80, 418], [260, 430], [600, 408]], 689, [[[600, 452], [480, 462], [380, 510], [230, 590], [130, 700]], [[600, 520], [500, 540], [430, 590], [370, 700], [340, 720]]], [306, 500, 2.16], [104, 584, 226], [[40, 500], [190, 470], [410, 660], [40, 650]], 1.6, 5.2),
  };
};

// ---------- Daily 2. Matthew 6: a small room in the evening, its door is shut and light comes in under it; somebody sits on the edge of the bed with open hands; the thread is the hem of the blanket ----------
const theDoorShut = (): Opening => {
  const draw = ([L, R]: [number, number], floor: number, bottom: number, door: [number, number, number, number], bed: [number, number, number, number], who: At, shelf: [number, number, number], k: number, w: number) => { const [x, y, a, b] = door; const [p, q, c, d] = bed; const [u, v, s] = shelf;
    return [flat('deep', L, R, -140, floor + 4), far('shade', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom),
      // The light under the door, and where it falls on the floor.
      `<g class="salt">${shape('wash paper', [[x + 4 * k, y - 1], [x + a - 4 * k, y - 1], [x + a + 16 * k, y + 30 * k], [x - 4 * k, y + 30 * k]], false)}</g>`,
      slab([[x - 8 * k, y + 2], [x - 8 * k, y - b - 9 * k], [x + a + 8 * k, y - b - 9 * k], [x + a + 8 * k, y + 2], [x + a, y + 2], [x + a, y - b], [x, y - b], [x, y + 2]], 'shade', 1.8), slab(box(x, y - 7 * k, a, b - 7 * k), 'ochre', 1.9), folds([0.26, 0.5, 0.74].map((e): P[] => [[x + a * e, y - b + 3], [x + a * e, y - 9 * k]]), 1.5), slab(box(x - 5 * k, y - b * 0.48, a * 0.46, 7 * k), 'shade', 1.7), strokes([[[x + a * 0.2, y - b * 0.48 - 13 * k], [x + a * 0.2, y - b * 0.48 + 6 * k]]], 3 * k), `<g class="salt">${shape('wash paper', [[x + 2, y - 5.4 * k], [x + a - 2, y - 5.4 * k], [x + a - 2, y + 0.6], [x + 2, y + 0.6]], false)}</g>`,
      slab(box(u, v, 74 * s, 6 * s), 'ochre', 1.7), soft(move([[-8, 0], [-14, -10], [-13, -24], [-6, -31], [-7, -37], [7, -37], [6, -31], [13, -24], [14, -10], [8, 0]], u + 20 * s, v - 6 * s, s), 'water', 1.8, 6), soft(move([[-11, -13], [11, -13], [7, 0], [-7, 0]], u + 52 * s, v - 6 * s, s), 'paper', 1.6, 6),
      strokes([[[p + 10 * k, q - d * 0.3], [p + 10 * k, q + 6 * k]], [[p + c - 10 * k, q - d * 0.3], [p + c - 10 * k, q + 6 * k]]], 6 * k), slab(box(p, q - d * 0.24, c, d * 0.4), 'ochre', 1.9), soft([...corner(p + 2, q - d * 0.6), [p + c * 0.4, q - d * 1.04], ...corner(p + c - 2, q - d), ...corner(p + c + 1, q - d * 0.16), [p + c * 0.5, q - d * 0.1], ...corner(p + c * 0.16, q - d * 0.16)], 'water', 2), thread([[p + c * 0.17, q - d * 0.24], [p + c * 0.5, q - d * 0.19], [p + c, q - d * 0.25]], { w, taper: 0 }), `<g class="salt">${soft([...corner(p + 1 * k, q - d * 0.62), [p, q - d * 0.8], ...corner(p + 2 * k, q - d * 0.96), [p + c * 0.14, q - d * 1.02], ...corner(p + c * 0.29, q - d * 0.98), [p + c * 0.3, q - d * 0.82], ...corner(p + c * 0.29, q - d * 0.64), [p + c * 0.14, q - d * 0.6]], 'paper', 1.9, 5)}</g>`,
      sits(who, 1, 'glow'), veil(who, 'ochre', -1, 0.7), sleeve(who, 1, [[1, -14.4], [2, -10.2], [6.2, -10.6]], 2.2), blot(on(who)([[5.6, -9.7], [8, -10], [10.6, -11.3], [10.4, -12.3], [8.2, -11.9], [7.2, -13], [6.4, -12.6], [5.6, -11.6]]))].join(''); };
  return {
    ref: 'Matthew 6:6',
    wide: draw(WIDE_X, 214, 289, [276, 216, 72, 142], [16, 258, 176, 50], [146, 262, 168], [26, 96, 1], 1, 3.8),
    tall: draw(TALL_X, 480, 689, [300, 484, 112, 250], [18, 610, 226, 86], [168, 620, 262], [36, 250, 1.6], 1.6, 5.4),
  };
};

// ---------- Daily 3. Luke 22: it is still night over the courtyard, the rooster has crowed, and Peter weeps and goes out at the open gate, where the road is light, while the others stay by the low fire and do not look at him; the thread is the comb and the tail of the rooster ----------
const beforeDay = (): Opening => {
  const rooster = (x: number, y: number, s: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); return strokes([put([[-2, -13], [-3, 0], [4, 0.4]]), put([[5, -13], [6, 0], [13, 0.4]])], 2.2 * s) + `<g class="salt">` + soft(put([[-16, -26], [-10, -32], [2, -34], [9, -46], [13, -58], [20, -62], [26, -58], [25, -48], [21, -36], [17, -22], [8, -12], [-4, -12], [-14, -18]]), 'paper', 2) + blot(ring(...put([[20, -57]])[0], 1.3 * s, 1.3 * s, 6)) + folds([put([[-6, -25], [4, -21], [11, -26]])], 1.6) + '</g>' + [[[-14, -27], [-26, -42], [-40, -38], [-45, -24]], [[-15, -25], [-29, -32], [-38, -24], [-39, -13]], [[-15, -22], [-25, -23], [-31, -14], [-30, -7]]].map((o) => thread(put(o as P[]), { w, taper: 0.3 })).join('') + soft(put([[24.6, -60], [35, -61], [27, -57]]), 'ochre', 1.4, 5) + soft(put([[25, -55], [33, -51], [24.4, -52]]), 'ochre', 1.4, 5) + thread(put([[12, -60], [13, -68], [17, -63], [20, -71], [22, -64], [27, -68], [26, -60]]), { w: w * 0.9, taper: 0 }); };
  /** Peter walks with a bent head and one hand at his face. */
  const weeps = (a: At) => { const put = on(a); return strokes([put([[-2, -4], [-4, -0.5], [-2, 0.2]]), put([[2, -4], [3.8, -0.2], [6, 0.2]])], a[2] / 12) + soft(put([[-5.6, -2.4], [-4.8, -8], [-3.6, -14], [-1.4, -16.8], [2, -16.6], [4.2, -13.6], [4.6, -8], [5.4, -2.6], [0, -1.8]]), 'ochre', 2) + folds([put([[-1.6, -9], [-2.4, -3.4]]), put([[1.8, -8], [2.4, -3.6]])], 1.3) + face(a, 3, -18.2) + sleeve(a, 1, [[0.6, -13.6], [3.8, -9.8], [7, -14.6]], 2.1) + blot(ring(...put([[6.9, -15.8]])[0], a[2] * 0.056, a[2] * 0.07, 9)); };
  const draw = ([L, R]: [number, number], hills: P[], top: number, floor: number, bottom: number, gate: [number, number], bird: [number, number, number], fire: [number, number, number], peter: At, warm: [At, Side, string][], k: number, w: number) => { const [g0, g1] = gate; const [x, y, s] = fire; const put = (o: P[]) => move(o, x, y, s); const t = 14 * k;
    return [flat('night', L, R, -140, floor), sky(L, R, top - 40 * k, 60, k, (p, q) => Math.hypot(p - bird[0], q - bird[1] + 36 * bird[2]) < 46 * bird[2]), far('deeper', hills, floor + 6), far('ochre', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom), path('paper', [[g0 + 6 * k, floor + 1], [g0 - 14 * k, floor + 30 * k], [g0 - 80 * k, bottom + 12]], [[g1 - 6 * k, floor + 1], [g1 - 4 * k, floor + 30 * k], [g1 - 10 * k, bottom + 12]]),
      slab([[L, floor], [L, top], [g0, top], [g0, floor]], 'deep', 2), slab([[g1, floor], [g1, top], [R, top], [R, floor]], 'deep', 2), slab([[L, top], [L, top - t * 0.7], [g0 + 5 * k, top - t * 0.7], [g0 + 5 * k, top]], 'shade', 1.8), slab([[g1 - 5 * k, top], [g1 - 5 * k, top - t * 0.7], [R, top - t * 0.7], [R, top]], 'shade', 1.8), strokes([[0.12, 0.3], [0.5, 0.24], [0.74, 0.6], [0.28, 0.72], [0.9, 0.36]].map(([a, b]): P[] => [[a * g0, top + b * (floor - top)], [a * g0 + 22 * k, top + b * (floor - top)]]), 1.4), slab([[g1, floor], [g1, top + 8 * k], [g1 + 26 * k, top + 20 * k], [g1 + 26 * k, floor + 14 * k]], 'ochre', 1.8),
      rooster(...bird, w), weeps(peter),
      strokes([put([[-20, 2], [18, -6]]), put([[-18, -6], [20, 2]])], 5 * s), `<g class="salt">${shape('wash paper', put([[-9, -5], [-7, -14], [-2, -10], [1, -21], [5, -11], [9, -13], [9, -5], [0, -2]]))}</g>`, strokes([put([[2, -32], [6, -42], [2, -52]]), put([[-6, -30], [-9, -37]])], 1.4),
      ...warm.map(([a, dir, cls]) => rests(a, dir, cls) + reach(a, dir, [[1.6, -9.8], [3, -6.8], [6.8, -8.8]], 2)), veil(warm[0][0], 'shade', -warm[0][1] as Side, 0.6 * warm[0][1], -15.8)].join(''); };
  return {
    ref: 'Luke 22:55, 60-62',
    wide: draw(WIDE_X, [[-130, 130], [60, 116], [200, 128], [300, 108], [400, 122], [520, 110]], 126, 214, 289, [252, 336], [84, 119, 1], [112, 268, 1.2], [288, 256, 128], [[[36, 274, 130], 1, 'glow'], [[188, 274, 128], -1, 'shade']], 1, 3.6),
    tall: draw(TALL_X, [[-150, 330], [70, 306], [220, 326], [350, 296], [460, 318], [600, 300]], 316, 484, 689, [282, 400], [110, 306, 1.7], [142, 652, 1.8], [330, 568, 196], [[[46, 660, 180], 1, 'glow'], [[238, 662, 178], -1, 'shade']], 1.6, 5.4),
  };
};

// ---------- Daily 4. Matthew 11: John is in prison and has a question; two of his disciples set out with it, and one waves back to the window; the thread ties the bag with their food ----------
const twoSetOut = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, tower: [number, number, number, number], win: [number, number, number], road: [P[], P[]], first: At, second: At, more: string, k: number, w: number) => { const [x, y, a, b] = tower; const [u, v, s] = win; const put = (o: P[]) => move(o, u, v, s); const bag = on(first, 1); const [bx, by] = bag([[5.8, -8]])[0]; const q = first[2] / 24;
    return [flat('day', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), far('ochre', ground, bottom), slab([[x, y], [x, y - b], [x + a, y - b], [x + a, y]], 'shade', 2.1), ...[0.02, 0.3, 0.58, 0.86].map((e) => slab(box(x + a * e, y - b, a * 0.14, 15 * k), 'shade', 1.8)), strokes(Array.from({ length: 13 }, (_, i): P[] => { const p = x + a * (0.05 + rnd(i + 8) * 0.8); const r = y - b * (0.06 + (i / 13) * 0.88); return Math.abs(p + 9 * k - u) < 38 * s && Math.abs(r - v) < 34 * s ? [[x + 6, r], [x + 6 + 14 * k, r]] : [[p, r], [p + 18 * k, r]]; }), 1.4),
      slab(put([[-24, 24], [-24, -24], [24, -24], [24, 24]]), 'night', 2.1), blot(ring(...put([[2, 6]])[0], 11.4 * s, 12 * s, 12)), line(put([[-12, -23], [-12, 23]]), 3.4 * s), line(put([[16, -23], [16, 23]]), 3.4 * s), slab(put([[-29, 24], [29, 24], [29, 31], [-29, 31]]), 'paper', 1.8), blot(ring(...put([[-12, 17]])[0], 5 * s, 4 * s, 9)), blot(ring(...put([[16, 17]])[0], 5 * s, 4 * s, 9)),
      path('paper', ...road), more,
      '<g data-c="messenger">', strides(first, 1, 'deeper', 1), wound(first, 'paper', 1), arm(...first, [[-4.4, 0.6], [-4.8, -13.4]], 1.4), reach(first, -1, [[2.2, -14.4], [4.2, -11.4], [4.8, -12.4]], 2.1), soft([[-1.4, 0], [-3.2, 2], [-3.4, 4.8], [0, 6], [3.4, 4.8], [3.2, 2], [1.4, 0]].map(([c, d]): P => [bx + c * q, by + d * q]), 'glow', 1.9, 5), soft([[-1.4, 0.2], [-2.4, -2], [0, -1.2], [2.4, -2.2], [1.4, 0.2]].map(([c, d]): P => [bx + c * q, by + d * q]), 'glow', 1.7, 5), thread([[bx - 1.9 * q, by + 0.1 * q], [bx, by + 0.5 * q], [bx + 1.9 * q, by + 0.1 * q], [bx + 2.8 * q, by + 1.8 * q]], { w, taper: 0 }), reach(first, 1, [[2.4, -14.4], [4, -11.4], [5.6, -9.4]], 2.1),
      '</g><g data-c="messenger">', strides(second, 1, 'ochre', 0), reach(second, 1, [[2.4, -14.4], [4, -11], [2.6, -8.8]], 2.1), waves(second, -1), '</g>'].join(''); };
  return {
    ref: 'Matthew 11:2-4',
    wide: draw(WIDE_X, [[-130, 140], [100, 128], [220, 116], [330, 130], [520, 112]], [[-130, 200], [80, 198], [250, 186], [520, 176]], 289, [-110, 238, 226, 196], [62, 112, 1], [[[-130, 256], [140, 250], [280, 228], [380, 200], [520, 186]], [[-130, 300], [180, 298], [340, 270], [440, 222], [520, 204]]], [310, 266, 142], [212, 272, 140], tufts([[150, 226], [260, 206], [372, 284]], 1), 1, 3.8),
    tall: draw(TALL_X, [[-150, 340], [120, 316], [250, 290], [390, 314], [600, 280]], [[-150, 480], [90, 472], [280, 450], [600, 430]], 689, [-120, 540, 300, 390], [90, 270, 1.6], [[[-150, 590], [160, 570], [320, 520], [440, 470], [600, 446]], [[-150, 720], [240, 700], [420, 620], [510, 520], [600, 480]]], [348, 616, 210], [202, 652, 214], tufts([[208, 510], [330, 480], [410, 670]], 1.6), 1.6, 5.4),
  };
};

// ---------- Daily 5. John 10: in the evening the sheep lie close together inside a stone fold that is closed all round; in its one narrow opening a lamp burns, and the staff and the bag of the shepherd are there; the thread is the strap of the bag ----------
const inTheFold = (): Opening => {
  const sheep = ([x, y, s]: At, dir: Side) => { const put = (o: P[]) => move(o, x, y, dir * s, s); const wool = put([[-20, 0], [-24, -8], [-18, -17], [-8, -19], [2, -21], [12, -17], [18, -9], [16, 0], [0, 2]]); return `<g class="salt">${soft(wool, 'paper', 1.8, 9)}${folds([[-14, -13], [-4, -15], [5, -13], [-10, -5], [1, -6]].map(([a, b]) => put([[a, b], [a - 2.6, b + 1.6], [a - 1, b + 4]])), 1.4)}</g>` + blot(put([[11, -17], [18, -23], [26, -17], [27, -11], [21, -8], [14, -10]])) + blot(put([[16, -20], [9, -19], [8, -15], [14, -16]])); };
  const draw = ([L, R]: [number, number], hills: P[], slope: P[], bottom: number, fold: { c: P; rx: number; ry: number; s: number }, flock: [At, Side][], staff: [number, number, number], light: [number, number, number], k: number, w: number) => { const { c: [cx, cy], rx, ry, s } = fold; const [x, y, q] = staff; const put = (o: P[]) => move(o, x, y, q);
    const stone = (a: number, i: number) => { const p: P = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; const z = s * (0.88 + rnd(i + 2) * 0.3); return soft(move([[-15, 6], [-16, -5], [-7, -11], [8, -10], [16, -4], [14, 7]], ...p, z), i % 3 ? 'shade' : 'glow', 1.6, 9); };
    const back = Array.from({ length: 13 }, (_, i) => Math.PI * (1.0 + i / 12)); const front = [0.06, 0.13, 0.95, 0.88, 0.8, 0.71, 0.61, 0.51, 0.41].map((e) => e * Math.PI); const [u, v, z] = light; const flare = move([[24, -17]], u, v, z)[0];
    return [flat('deeper', L, R, -140, hills[0][1] + 24), sky(L, R, hills[0][1] - 30, 34, k, () => false), far('deep', hills, bottom), far('ochre', slope, bottom), shape('wash glow', ring(cx, cy, rx, ry, 18)), ...back.map(stone), ...flock.map(([a, d]) => sheep(a, d)), ...front.map((a, i) => stone(a, i + 20)),
      ink(put([[0, 4], [-3, -60], [-6, -112], [-3, -126], [7, -128], [11, -119], [7, -112]]), { w: 4.4 * q, taper: 0.05 }), thread(put([[-16, -52], [-11, -80], [-4.6, -92], [2, -80], [9, -52]]), { w, taper: 0 }), soft(put([[-19, -52], [12, -52], [14, -28], [8, -21], [-15, -21], [-21, -28]]), 'ochre', 2, 6), folds([put([[-18, -44], [-4, -38], [12, -44]])], 1.6), lamp(u, v, z), `<g class="salt">${strokes([-150, -118, -90, -62, -30].map((e) => { const d = (e * Math.PI) / 180; return [[flare[0] + Math.cos(d) * 12 * z, flare[1] + Math.sin(d) * 12 * z], [flare[0] + Math.cos(d) * 19 * z, flare[1] + Math.sin(d) * 19 * z]] as P[]; }), 2 * z, 'wash paper')}</g>`, tufts([[x + 44 * q, y - 34 * q], [cx - rx * 1.16, cy - ry * 0.4], [cx - rx * 0.8, cy + ry * 1.42]], k)].join(''); };
  return {
    ref: 'John 10:27-28',
    wide: draw(WIDE_X, [[-130, 116], [-10, 96], [110, 112], [240, 88], [370, 106], [520, 90]], [[-130, 168], [60, 150], [220, 138], [390, 152], [520, 166]], 289, { c: [164, 210], rx: 138, ry: 48, s: 1 }, [[[92, 194, 0.92], 1], [[152, 188, 0.9], -1], [[212, 194, 0.92], 1], [[70, 216, 0.96], 1], [[132, 216, 1], 1], [[206, 218, 1], -1], [[160, 240, 1], 1]], [312, 256, 1.02], [250, 262, 1], 1, 3.6),
    tall: draw(TALL_X, [[-150, 300], [-10, 262], [130, 292], [270, 250], [410, 282], [600, 254]], [[-150, 420], [80, 388], [250, 370], [440, 394], [600, 420]], 689, { c: [184, 520], rx: 160, ry: 92, s: 1.36 }, [[[116, 474, 1.12], 1], [[192, 462, 1.1], -1], [[256, 484, 1.14], 1], [[82, 520, 1.24], 1], [[166, 522, 1.26], 1], [[238, 540, 1.3], -1], [[156, 578, 1.32], 1]], [368, 612, 1.56], [286, 622, 1.4], 1.6, 5.2),
  };
};

// ---------- Daily 6. 2 Corinthians 7: in Corinth three people read the letter from Paul together, close beside each other at one table; it is day, and there are three cups; the thread is the cord of the letter, untied ----------
const theLetterRead = (): Opening => {
  const draw = ([L, R]: [number, number], floor: number, bottom: number, win: [number, number, number, number], table: P[], leg: number, [px, py, s]: [number, number, number], [a, b, c]: [At, At, At], cups: [number, number, number][], k: number, w: number) => { const [x, y, u, v] = win; const [, , br, bl] = table; const put = (o: P[]) => move(o, px, py, s);
    /** An arm that lies on the table; the last point is on the picture. */
    const lies = (p: At, dir: Side, end: P) => { const [from, m] = on(p, dir)([[2.8, -14.4], [4.8, -10.6]]); const to = [m, [(m[0] * 2 + end[0]) / 3, (m[1] + end[1] * 2) / 3] as P, end]; return shoulder(p, dir, 2.8, -14.4, 2.1) + ink([from, ...to], { w: (2.1 * p[2]) / 24, taper: 0.05 }) + blot(ring(...end, p[2] * 0.056, p[2] * 0.046, 9)); };
    return [flat('water', L, R, -140, floor + 4), far('shade', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom), slab(box(x, y, u, v), 'day', 2.1), soft([...corner(x + 1, y - 1), ...corner(x + 1, y - v * 0.3), [x + u * 0.4, y - v * 0.42], ...corner(x + u - 1, y - v * 0.3), ...corner(x + u - 1, y - 2)], 'ochre', 1.5), slab(box(x - u * 0.08, y + 7 * k, u * 1.16, 7 * k), 'paper', 1.8),
      stands(a, 'ochre', 0.4), wound(a, 'glow', 0.9), stands(c, 'deeper', -0.4), stands(b, 'glow'), veil(b, 'shade', 1), reach(c, -1, [[2.6, -14.8], [5, -14], [8.4, -14.6]], 2.1),
      ...[bl[0] + 14 * k, br[0] - 26 * k].map((e) => slab(box(e, leg, 12 * k, leg - bl[1]), 'ochre', 1.9)), slab(table, 'ochre', 2.1), slab([bl, br, [br[0], br[1] + 9 * k], [bl[0], bl[1] + 9 * k]], 'ochre', 2),
      `<g class="salt">${soft(put([...corner(-58, -20), [0, -22], ...corner(54, -20), ...corner(64, 20), [0, 18], ...corner(-68, 20)]), 'paper', 2)}${folds([-12, -5, 2, 9].map((d) => put([[-46 - d * 0.28, d], [d === 9 ? 4 : 44 + d * 0.2, d]])), 1.7)}</g>`, soft(put([[-64, -21], [-55, -23], [-65, 22], [-76, 20]]), 'glow', 1.7), soft(put([[51, -23], [60, -21], [72, 20], [61, 22]]), 'glow', 1.7), thread(put([[68, 12], [84, 14], [93, 25], [92, 40], [96, 54]]), { w, taper: 0 }),
      lies(a, -1, put([[-96, -4]])[0]), lies(a, 1, put([[-50, -14]])[0]), lies(b, 1, put([[16, -20]])[0]), lies(b, -1, put([[-14, -20]])[0]), lies(c, 1, put([[104, -8]])[0]),
      ...cups.map(([m, n, q]) => soft(move([[-11, -22], [11, -22], [8, 0], [-8, 0]], m, n, q), 'deeper', 1.7, 6))].join(''); };
  return {
    ref: '2 Corinthians 7:9-10',
    wide: draw(WIDE_X, 208, 289, [22, 102, 58, 60], [[50, 182], [344, 182], [368, 240], [26, 240]], 286, [192, 213, 0.94], [[126, 238, 150], [194, 236, 142], [266, 238, 152]], [[70, 208, 0.9], [316, 206, 0.86], [330, 228, 0.9]], 1, 3.6),
    tall: draw(TALL_X, 486, 689, [36, 226, 92, 100], [[46, 440], [406, 440], [434, 546], [18, 546]], 668, [222, 494, 1.24], [[134, 542, 224], [226, 540, 214], [326, 542, 228]], [[60, 488, 1.3], [386, 478, 1.24], [400, 524, 1.3]], 1.6, 5.2),
  };
};

// ---------- Daily 7. Acts 27: grey morning on the deck after the storm; a loaf lies on a crate, and tired people sit round it; Paul, with grey hair and a short travelling cloak, sits among them and invites a soldier and the others to eat; the thread is the rope round the crate ----------
const onDeck = (): Opening => {
  /** A bronze helmet with an upright brush. */
  const helmet = (a: At, dir: Side) => { const put = (o: P[]) => on(a, dir)(o.map(([p, q]): P => [p + 0.6, q])); return soft(put([[3.2, -18.8], [4.4, -21.4], [2.4, -24.2], [-1.4, -24.8], [-4.8, -22.8], [-6.2, -18.6], [-5.8, -15.6], [-3.6, -17], [-2, -19.4], [0.6, -20.2]]), 'night', 1.7, 6) + folds([[2.4, -19.8, 3.4, -22.4], [1, -20.4, 1.4, -24], [-0.6, -20.4, -1.2, -24.2], [-2, -19.8, -3.6, -23], [-3, -18.6, -5.2, -20.6], [-3.8, -17.4, -5.6, -18]].map(([p, q, e, f]) => put([[p, q], [e, f]])), 1.2) + soft(put([[-4.8, -13.8], [-3.9, -17.4], [-2, -19.6], [0.8, -20.2], [3, -18.8], [3.6, -17], [1.2, -16.8], [0.4, -15.4], [0.8, -13.2], [-0.6, -12.6], [-1.8, -14.6], [-3.2, -13]]), 'ochre', 1.8, 5); };
  /** A round shield with its boss. */
  const shield = (x: number, y: number, r: number) => soft(ring(x, y, r, r, 14), 'deeper', 2.1, 5) + ink(ring(x, y, r * 0.74, r * 0.74, 12), { w: 1.4, closed: true }) + soft(ring(x, y, r * 0.26, r * 0.26, 9), 'ochre', 1.7, 4);
  const draw = ([L, R]: [number, number], sea: number, deck: number, bottom: number, mast: [number, number], crate: [number, number, number], guard: [number, number, number], paul: At, folk: [At, Side, string][], k: number, w: number) => { const [x, y, s] = crate; const put = (o: P[]) => move(o, x, y, s);
    return [flat('shade', L, R, -140, sea), flat('glow', L, R, sea - 22 * k, sea + 2), folds([[-60, 50, 120], [90, 34, 90], [250, 58, 130], [380, 26, 90]].map(([a, b, c]): P[] => [[a * k, sea - b * k - 30 * k], [(a + c / 2) * k, sea - (b + 5) * k - 30 * k], [(a + c) * k, sea - b * k - 30 * k]]), 1.4), far('deep', Array.from({ length: 16 }, (_, i): P => [L + ((R - L) * i) / 15, sea + (i % 2 ? 4 : -3) * k]), deck + 12),
      far('ochre', [[L, deck], [(L + R) / 2, deck + 3 * k], [R, deck]], bottom), folds([0.24, 0.5, 0.78].map((e): P[] => { const v = deck + (bottom - deck) * e; return [[L, v], [(L + R) / 2, v + 3 * k], [R, v]]; }), 1.3),
      ...Array.from({ length: 11 }, (_, i) => slab(box(L + 14 + i * ((R - L) / 11), deck + 1, 8 * k, 26 * k), 'ochre', 1.6)), slab([[L, deck - 24 * k], [(L + R) / 2, deck - 23 * k], [R, deck - 24 * k], [R, deck - 34 * k], [(L + R) / 2, deck - 33 * k], [L, deck - 34 * k]], 'ochre', 1.8),
      slab([[mast[0] - 8 * k, mast[1]], [mast[0] - 6 * k, -140], [mast[0] + 6 * k, -140], [mast[0] + 8 * k, mast[1]]], 'ochre', 2), strokes([[[mast[0], -60], [L + 60, deck - 30 * k]], [[mast[0], -60], [R - 40, deck - 30 * k]]], 1.8),
      shield(...guard), rests(paul, 1, 'deeper'), soft(on(paul)([[-1, -12.8], [-4.4, -10.6], [-5.8, -5.4], [-3, -4.4], [0.4, -4.8], [2.6, -6], [2.8, -10.8], [1.2, -12.8]]), 'glow', 1.9), folds([on(paul)([[-1.6, -11], [-3, -5.4]])], 1.4), soft(on(paul)([[-2.2, -17.2], [-3, -15], [-2, -12.8], [0.2, -11.9], [0.6, -13.2], [-0.6, -14.2], [-1, -16.4]]), 'shade', 1.5, 5), palm(paul, 1, [[2, -9.8], [5.2, -7.6], [8.4, -9.6]], OPEN.map(([p, q]): P => [p, q + 2.2]), 2.1),
      slab(put(box(-38, 0, 76, 44)), 'glow', 2), folds([put([[-36, -15], [37, -15]]), put([[-36, -30], [37, -30]])], 1.5), thread(put([[-38, -23], [0, -22.4], [38, -23]]), { w, taper: 0 }), thread(put([[16, -23], [20, -14], [17, -6]]), { w: w * 0.8, taper: 0.1 }), soft(put([[-25, -46], [-24, -57], [-10, -65], [10, -65], [24, -57], [25, -46], [0, -43.6]]), 'ochre', 2.1, 5), strokes([-12, 0, 12].map((d) => put([[d - 3, -61], [d + 2, -53]])), 1.7),
      ...folk.map(([a, d, c], i) => rests(a, d, c) + (i === 0 ? wound(a, 'ochre', 0.6 * d, 5) : i === 1 ? helmet(a, d) : i === 2 ? veil(a, 'water', -d as Side, 0.6 * d, -15.8) : '') + reach(a, d, [[1.6, -9.8], [3, -6.8], [6.8, -8.8]], 2))].join(''); };
  return {
    ref: 'Acts 27:33-36',
    wide: draw(WIDE_X, 118, 178, 289, [352, 196], [204, 264, 0.94], [246, 176, 20], [116, 256, 138], [[[42, 284, 126], 1, 'shade'], [[297, 262, 130], -1, 'water'], [[354, 284, 124], -1, 'glow']], 1, 3.8),
    tall: draw(TALL_X, 326, 436, 689, [404, 470], [240, 604, 1.44], [286, 474, 30], [122, 570, 204], [[[56, 668, 186], 1, 'shade'], [[352, 588, 184], -1, 'water'], [[390, 670, 186], -1, 'glow']], 1.6, 5.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/03-i-believe-in-god-the-father': heavenAndEarth,
  'new/04-jesus-christ-his-only-son': theCushion,
  'new/41-ascended-and-coming-again': withGreatJoy,
  'new/08-i-believe-in-the-holy-spirit': theFruit,
  'new/13-the-church-and-the-communion-of-saints': theCollection,
  'new/14-forgiveness-resurrection-and-life-everlasting': bareGrain,
  'new/09-one-god-three-persons': atTheJordan,
  'new/01-reading-every-day': byTheStream,
  'new/02-learning-to-pray': theDoorShut,
  'new/06-when-i-fail': beforeDay,
  'new/07-doubt-and-temptation': twoSetOut,
  'new/15-assurance': inTheFold,
  'new/96-when-guilt-lingers': theLetterRead,
  'new/110-thanks-at-meals': onDeck,
};
export const NEW_LIFE = slimmed(DRAWN);

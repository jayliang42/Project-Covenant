// The opening pictures of the path for guests (seeking), unit "big questions", third part. The rules are at the top of openings.ts.
// Some readers mourn, and some know other religions from home. No picture here answers for them, and none looks down on anyone.
// God and Jesus are not drawn.
import { type P } from './pen.ts';
import { arm, blot, box, corner, head, ink, line, move, n1, person, pot, ring, rnd, shape, slab, strokes, thread, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed, solid } from './openings7.ts';
import { far, sun, tree } from './openings13.ts';
import { lampAt } from './openings14.ts';
import { stars, strewn } from './openings15.ts';

type At = [number, number, number];

// ---------- Acts 17: on a rock above Athens Paul talks with a few people; the thread is the edge of the rock they all stand on, and the steps down from it ----------
const onTheRock = (): Opening => {
  /** A small temple with six columns, about 100 wide at s = 1. */
  const temple = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return slab(put([[-56, 0], [-56, -6], [56, -6], [56, 0]]), 'paper', 1.5) + slab(put([[-50, -6], [-50, -40], [50, -40], [50, -6]]), 'deep', 1.5) + [-50, -32, -14, 5, 23, 41].map((a) => slab(put([[a, -6], [a, -40], [a + 9, -40], [a + 9, -6]]), 'paper', 1.3)).join('') + slab(put([[-54, -39], [-54, -46], [54, -46], [54, -39]]), 'ochre', 1.5) + slab(put([[-56, -46], [0, -64], [56, -46]]), 'paper', 1.6); };
  /** Someone who sits on the bench and leans in towards the speaker on the left, chin in hand or with the hands on the knees. */
  const hears = ([x, y, h]: At, bow: number, cls: string, chin: boolean) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, -s, s); const o = put([[-4.4, -6.4], [-4.6, -11], [-2.6, -15.6], [0.4 + bow * 0.6, -18.2], [3 + bow * 0.6, -17], [4.2, -12.2], [8.8, -11.6], [10.2, -9.6], [9.6, -1.6], [10.6, 0], [6.2, 0.2], [5.6, -6.2]]);
    return (cls ? solid(o, cls, 2, true) : blot(o)) + head(x - (1.4 + bow * 1.2) * s, y - (21 - bow * 0.35) * s, 3 * s) + arm(x, y, h, chin ? [[-1.6 - bow * 0.5, -15.4], [-7.6, -11.6], [-3.6 - bow * 1.2, -17.6 + bow * 0.2]] : [[-1.4 - bow * 0.5, -15.4], [-4.4, -11], [-8.4, -12.4]], 2.4); };
  /** Someone who walks away to the right and laughs: the head thrown back, one hand on the belly and one flung up behind. */
  const laughs = (x: number, y: number, h: number, drop: number) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); return strokes([put([[-1, -6], [-3, -2.8], [-5, 0], [-2.4, 0.2]]), put([[2.4, -6], [5, -2.6], [5, drop / s], [8, drop / s + 0.2]])], 2 * s) + blot(put([[-4, -4.4], [-3.4, -9], [-3.6, -14], [-2.2, -17.2], [0.6, -17.6], [3, -15.4], [5, -11], [5.2, -4.8], [0.6, -3.6]])) + head(x - 1.8 * s, y - 20.6 * s, 3 * s) + arm(x, y, h, [[-2, -15.4], [-7, -13], [-10.4, -16.4]], 2.3) + strokes([put([[-10.2, -16.2], [-12.4, -17]]), put([[-10.2, -16.2], [-11.8, -18.6]]), put([[-10.2, -16.2], [-10, -19]])], 1.1 * s) + arm(x, y, h, [[1.6, -15.4], [8, -12], [4.4, -8.8]], 2.3); };
  const draw = (L: number, R: number, bottom: number, hills: P[], rock: P[], shrine: At, top: number, steps: [number, number, number, number], bench: At, paul: At, near: [At, At], stands: At, away: At, cracks: P[][], w: number) => { const [x, y, h] = paul; const [x0, a, b, n] = steps; const [q, r, k] = stands;
    const edge: P[] = [[L, top], [x0, top], ...Array.from({ length: n }, (_, i): P[] => [[x0 + i * a, top + (i + 1) * b], [x0 + (i + 1) * a, top + (i + 1) * b]]).flat(), [R, top + n * b]];
    return [flat('day', L, R, -140, hills[0][1] + 30), far('water', hills, top + 30), far('shade', rock, top + 40), temple(...shrine), shape('wash paper', [...edge, [R, bottom], [L, bottom]], false), shape('wash glow', [...edge, [R, bottom - 5], [L, bottom - 5]], false), strokes(cracks, 1.5), slab(box(bench[0], top - 1, bench[1], bench[2]), 'shade', 1.9),
      person(q, r, k, -1.5), veil(q, r, k, -1.5), arm(q, r, k, [[-3.6, -14.6], [-6, -11.6], [-3, -10]], 2), hears(near[1], 1.6, 'ochre', false), hears(near[0], 2.6, '', true), person(x, y, h, 0.5), arm(x, y, h, [[2.6, -14.6], [6, -11.4], [10, -12.6]], 2.7), arm(x, y, h, [[10, -12.6], [11.6, -13.8]], 1.6), arm(x, y, h, [[10, -12.4], [12.2, -12.2]], 1.6), arm(x, y, h, [[-2.6, -14.4], [-4.8, -10.8], [-1, -9.6]], 2.2), laughs(...away, b), thread(edge.flatMap(([u, v]) => corner(u, v)), { w, taper: 0, step: 12 })].join(''); };
  const veil = (x: number, y: number, h: number, lean: number) => blot(move([[-1 + lean, -23.8], [2 + lean, -24], [4 + lean, -21], [4.4 + lean, -14], [2 + lean, -11], [0, -14]], x, y, h / 24));
  return {
    ref: 'Acts 17:22, 32',
    wide: draw(-130, 520, 292, [[-130, 120], [0, 104], [140, 116], [300, 100], [520, 112]], [[14, 176], [28, 146], [46, 134], [52, 104], ...corner(66, 84), ...corner(188, 82), [198, 110], [218, 120], [226, 148], [256, 172]], [127, 83, 0.86], 234, [304, 28, 12, 3], [130, 96, 29], [30, 234, 132], [[134, 234, 114], [198, 234, 112]], [246, 234, 116], [338, 246, 122], [[[30, 252], [44, 268], [38, 282]], [[150, 250], [140, 270]], [[236, 254], [250, 276]], [[300, 262], [292, 280]], [[-60, 256], [-50, 276]]], 4),
    tall: draw(-150, 600, 692, [[-150, 300], [0, 270], [160, 292], [320, 262], [600, 286]], [[-10, 440], [16, 372], [44, 340], [50, 274], [66, 252], ...corner(76, 220), ...corner(318, 216), [330, 256], [356, 278], [364, 340], [396, 370], [420, 440]], [198, 218, 1.75], 566, [340, 34, 22, 4], [152, 112, 38], [36, 566, 172], [[156, 566, 146], [232, 566, 143]], [288, 566, 150], [386, 588, 158], [[[40, 596], [62, 630], [52, 668]], [[170, 590], [154, 626]], [[260, 600], [282, 650]], [[330, 616], [322, 660]], [[120, 640], [136, 672]]], 5.4),
  };
};

// ---------- Galatians 6: early in the day somebody walks over a ploughed field and sows; the thread is the strap of the bag with the grain ----------
const sows = (): Opening => {
  const draw = (L: number, R: number, bottom: number, light: At, hills: P[], ground: number, eye: P, feet: number[], man: At, grains: number, spread: [number, number], more: string, w: number) => { const [x, y, h] = man; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const low = bottom + 40;
    const at = (u: number, v: number): P => [eye[0] + (u - eye[0]) * ((v - eye[1]) / (low - eye[1])), v]; const hand = put([[13.4, -14.2]])[0]; const g = s / 6;
    const furrow = (u: number, half: number) => shape('wash ochre', [at(u - half, ground + 2), at(u + half, ground + 2), at(u + half, bottom - 5), at(u - half, bottom - 5)], false);
    /** The grain flies forward from the open hand in a wide bow and spreads on its way down. */
    const falls = Array.from({ length: grains }, (_, i): P => { const u = (i + 0.7) / grains; const off = (((i * 0.618) % 1) - 0.5) * 2; return [hand[0] + u ** 0.8 * spread[0] - off * u * 9 * g, hand[1] - Math.sin(u * 2.2) * 9 * g + u ** 2 * spread[1] + off * (3 + u * 17) * g]; });
    /** One grain: a small plump oval, dark round the edge. */
    const grain = ([a, b]: P, i: number, k = 1) => { const o = (k2: number) => move(turn(ring(0, 0, 2 * k2, 3.1 * k2, 8), 25 + rnd(i + 3) * 130), a, b, g * k); return shape('ink', o(1.24), false) + shape('wash ochre', o(0.82), false); };
    return [flat('glow', L, R, -140, ground), sun(...light), far('water', hills, ground + 6), far('glow', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), ...feet.map((u) => furrow(u, (feet[1] - feet[0]) * 0.24)), strokes(feet.flatMap((u): P[][] => [-0.24, 0.24].map((d): P[] => [at(u + d * (feet[1] - feet[0]), ground + 3), at(u + d * (feet[1] - feet[0]), bottom - 8)])), 1.3), more,
      strokes([put([[-1.6, -7.4], [-3.2, -3.8], [-6, -0.6], [-3.4, 0]]), put([[2, -7.4], [4.4, -3.8], [4.6, 0], [7.6, 0.2]])], 2.3 * s), blot(put([[-5, -6], [-4.6, -11], [-3, -16], [0.4, -18.2], [3.6, -16.6], [4.4, -12], [5, -6.2], [0, -5.2]])), head(x + 2.6 * s, y - 21 * s, 3 * s), ...[[-5.4, -11.4], [-4, -12], [-2.6, -11.6]].map(([u, v], i) => grain(put([[u, v]])[0], i + 40, 1.3)), solid(put([[-7, -10.6], [-1, -11], [0, -8], [-1.6, -5.2], [-5.6, -5], [-7.6, -7.6]]), 'ochre', 1.9, true), thread(put([[2.6, -17.7], [0.6, -15], [-1.2, -10.6]]), { w: w * 1.3, taper: 0 }), thread(put([[-7, -10.4], [-4, -9.7], [-1, -10.6]]), { w: w * 0.9, taper: 0 }),
      arm(x, y, h, [[2.6, -15.6], [7, -12.4], [11.6, -14]], 2.7), blot(put([[11, -14.8], [12.6, -15.2], [14, -14.8], [14.1, -14], [12.6, -13.3], [11.2, -13.2]])), blot(put([[11.6, -14.6], [12, -16.4], [12.8, -16.2], [12.6, -14.8]])), ...falls.map((q, i) => grain(q, i))].join(''); };
  return {
    ref: 'Galatians 6:7',
    wide: draw(-130, 520, 289, [312, 84, 24], [[-130, 118], [-20, 98], [90, 112], [210, 92], [330, 108], [520, 88]], 140, [212, 96], [-560, -425, -290, -155, -20, 115, 250, 385, 520, 655, 790, 925, 1060], [94, 270, 176], 46, [150, 84], tree(366, 146, 0.4, 3), 4.6),
    tall: draw(-150, 600, 689, [330, 190, 42], [[-150, 270], [-20, 232], [100, 262], [230, 222], [360, 252], [600, 214]], 330, [300, 250], [-560, -400, -240, -80, 80, 240, 400, 560, 720, 880, 1040, 1200], [112, 650, 290], 46, [160, 170], tree(410, 344, 0.7, 3), 6.4),
  };
};

// ---------- Psalm 13: the town sleeps, and at one window somebody sits awake by a small lamp; the thread is the frame of that window ----------
const awake = (): Opening => {
  const home = (x: number, y: number, a: number, b: number, cls: string, panes: At[]) => slab(box(x, y, a, b), cls, 1.7) + slab(box(x - a * 0.03, y - b, a * 1.06, b * 0.07), 'deep', 1.5) + panes.map(([u, v, r]) => slab(box(x + a * u, y - b * v, r, r * 1.15), 'night', 1.4)).join('');
  const draw = (L: number, R: number, sky: string, ground: number, bottom: number, places: string, wall: [number, number], win: [number, number, number, number], who: At, light: At, stones: [number, number], w: number) => { const [wx, wt] = wall; const [x, y, a, b] = win; const [p, q, s] = who; const put = (pts: P[]) => move(pts, p, q, s); const e = a * 0.05;
    const bricks = Array.from({ length: stones[0] }, (_, i): P[] => { const u = wx + 12 + rnd(i + 3) * (R - wx - 40); const v = wt + 14 + rnd(i + 40) * (bottom - wt - 30); return [[u, v], [u + stones[1], v]]; }).filter(([c, d]) => d[0] < x - a * 0.12 || c[0] > x + a * 1.5 || c[1] < y - b * 1.1 || c[1] > y + b * 0.2);
    return [flat('night', L, R, -140, ground + 6), sky, far('deep', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), places, slab([[wx, bottom - 4], [wx, wt], [R, wt], [R, bottom - 4]], 'deeper', 2.2), slab([[wx - 5, wt + 2], [wx - 5, wt - stones[1] * 0.5], [R, wt - stones[1] * 0.5], [R, wt + 2]], 'deep', 1.9), strokes(bricks, 1.3), slab(box(x, y, a, b), 'ochre', 1.6), shape('wash glow', ring(light[0] + light[2], light[1] - 13 * light[2], a * 0.16, a * 0.16, 24)),
      blot(put([[-10, 2], [-11, -12], [-10, -23], [-4, -28.6], [5, -27.6], [12, -21], [15, -8], [15, 2]])), head(p - 3 * s, q - 39.4 * s, 9.6 * s), ink(put([[-8, -23], [-18, -13], [-26, -3], [-19, -18], [-14, -31]]), { w: 5.4 * s, taper: 0 }), blot(put([[-17, -28], [-15.4, -36], [-11, -38], [-9, -33], [-11.4, -27]])), ink(put([[10, -18], [15, -3], [3, -2.4]]), { w: 6 * s, taper: 0.1 }),
      thread([[x + e / 2, y], [x + e / 2, y - b], [x + a - e / 2, y - b], [x + a - e / 2, y], [x + e / 2, y]].flatMap(([u, v]) => corner(u, v)), { w: w * 1.5, taper: 0, step: 9 }), slab([[x + a + 3, y + 2], [x + a + 3, y - b - 2], [x + a * 1.36, y - b * 1.1], [x + a * 1.36, y + b * 0.12]], 'shade', 1.9), strokes([[[x + a + 6, y - b * 0.5], [x + a * 1.35, y - b * 0.5]]], 1.5), slab(box(x - a * 0.07, y + b * 0.1, a * 1.14, b * 0.1), 'shade', 1.9), lampAt(...light)].join(''); };
  return {
    ref: 'Psalm 13:1-2',
    wide: draw(-130, 520, stars(strewn(-130, 520, -50, 130, 44, 1.5)), 250, 289, home(-90, 268, 84, 88, 'deeper', [[0.5, 0.5, 13]]) + home(44, 268, 92, 120, 'deeper', [[0.2, 0.6, 14]]) + home(-24, 286, 96, 92, 'deeper', [[0.2, 0.5, 14], [0.62, 0.5, 14]]), [150, 46], [194, 218, 120, 126], [257, 218, 1.95], [293, 217, 1.2], [40, 14], 4),
    tall: draw(-150, 600, stars(strewn(-150, 600, -110, 400, 70, 2.3)), 620, 689, home(-130, 640, 130, 170, 'deeper', [[0.5, 0.6, 22]]) + home(20, 640, 110, 250, 'deeper', [[0.24, 0.7, 24]]) + home(-60, 684, 150, 150, 'deeper', [[0.52, 0.56, 24]]), [104, 210], [160, 540, 178, 208], [252, 540, 2.95], [306, 538, 1.8], [44, 24], 5.6),
  };
};

// ---------- John 11: friends have come and sit with Martha and Mary; the thread is the edge of the daylight that falls in at the door ----------
const sitWith = (): Opening => {
  /** Someone who sits on a bench and faces us; `cls` gives the robe a colour, and `scarf` ties a coloured cloth close over the hair, with one end on the shoulder. */
  const facing = (x: number, y: number, h: number, lean: number, cls = '', scarf = '', bow = 0) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const o = put([[-5.2, 0], [-5, -7], [-4.6 + lean * 0.4, -12], [-3 + lean, -16.6], [lean, -17.6], [3 + lean, -16.6], [4.6 + lean * 0.4, -12], [5, -7], [5.2, 0], [0, 0.8]]); const hx = 1.8 * lean; const hy = -20.6 + bow;
    const side = cls ? -1 : 1; const cap = move([[-3.3, 0.1], [-3.2, -1.9], [-1.8, -3.5], [0, -3.9], [1.8, -3.5], [3.2, -1.9], [3.3, 0.1], [1.7, -1.2], [0, -1.6], [-1.7, -1.2]], x + hx * s, y + hy * s, s); const end = move([[-3.3, -0.4], [-2.5, 0.2], [-2.3, 2.6], [-2.6, 5.6], [-4.4, 5.4], [-4, 2.4]], x + hx * s, y + hy * s, side * s, s);
    return (cls ? solid(o, cls, 2, true) + strokes([put([[-2.2, -6.4], [-2.6, -0.8]]), put([[2.2, -6.4], [2.6, -0.8]]), put([[-4.2, -7.6], [0, -6.8], [4.2, -7.6]])], 1.4) : blot(o)) + head(x + hx * s, y + hy * s, 3 * s) + (scarf ? solid(end, scarf, 1.6, true) + solid(cap, scarf, 1.7, true) : ''); };
  /** Someone who sits on the floor in a coloured robe; a light rim keeps the head apart from the people behind. */
  const onFloor = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; return solid(move([[-7, 0.4], [-7.4, -4], [-5.8, -10], [-2, -13], [1.8, -11.8], [3.2, -8.6], [6, -9.4], [8, -8.4], [10.6, -1], [10, 0.6]], x, y, dir * s, s), 'water', 2.1, true) + ink(move([[1, -9.6], [4.4, -6.4], [8.4, -8.8]], x, y, dir * s, s), { w: 1.9 * s, taper: 0.1 }) + shape('wash paper', ring(x, y - 16 * s, 3.5 * s, 3.6 * s, 14)) + head(x, y - 16 * s, 3 * s); };
  const draw = (L: number, R: number, floor: number, bottom: number, door: [number, number, number, number], shelf: string, bench: [number, number, number], sisters: [At, At], by: [At, At, At, At], front: string, light: [P, P], w: number) => { const [dx, a, b, t] = door; const [m, n] = sisters; const [, i, j] = by; const s = m[2] / 24; const edge: P[] = [[dx, floor + 2], light[0], light[1], [dx + a, floor + 2]]; const high = floor - b;
    const outside = shape('wash day', [[dx + 1, floor - b * 0.4], [dx + 1, high + 1], [dx + a - 1, high + 1], [dx + a - 1, floor - b * 0.4]], false) + shape('wash glow', [[dx + 1, floor], [dx + 1, floor - b * 0.4], [dx + a * 0.5, floor - b * 0.45], [dx + a - 1, floor - b * 0.4], [dx + a - 1, floor]], false) + ink([[dx + 1, floor - b * 0.4], [dx + a * 0.5, floor - b * 0.45], [dx + a - 1, floor - b * 0.4]], 1.4) + tree(dx + a * 0.56, floor - b * 0.3, t, 4);
    return [flat('water', L, R, -140, floor + 3), shelf, slab(box(dx, floor + 1, a, b), 'paper', 1.6), outside, slab([[dx, floor], [dx, high], [dx + a, high], [dx + a, floor], [dx + a * 1.12, floor], [dx + a * 1.12, high - a * 0.12], [dx - a * 0.12, high - a * 0.12], [dx - a * 0.12, floor]], 'ochre', 1.9), far('shade', [[L, floor], [(L + R) / 2, floor + 0.8], [R, floor]], bottom), shape('wash paper', edge, false), shape('wash glow', edge, false), thread(edge.flatMap(([x, y]) => corner(x, y)), { w, taper: 0.1, step: 10 }), slab(box(...bench, 6 * s), 'shade', 1.9),
      facing(...by[0], 0.5, 'shade'), facing(...by[3], -0.5, 'shade'), facing(...i, 0.5, '', 'shade'), facing(...j, -0.5), `<g data-c="sister">${facing(...m, 0.3, 'ochre', 'deeper', 1.2)}</g>`, `<g data-c="sister">${facing(...n, -0.3, 'deeper', 'ochre', 0.9)}</g>`,
      ink([[i[0] + 3 * s, i[1] - 14.6 * s], [(i[0] + m[0]) / 2 + 0.4 * s, i[1] - 13.4 * s], [m[0] - 2.6 * s, m[1] - 13.4 * s]], { w: 2.4 * s, taper: 0.1 }), blot(ring(m[0] - 2.3 * s, m[1] - 13.4 * s, 1.7 * s, 1.35 * s, 9)), ink([[j[0] - 3 * s, j[1] - 14.4 * s], [j[0] - 5 * s, j[1] - 10 * s], [n[0] + 0.8 * s, n[1] - 8.4 * s]], { w: 2.3 * s, taper: 0.1 }), blot(ring(n[0] + 0.7 * s, n[1] - 8.4 * s, 1.6 * s, 1.3 * s, 9)), front].join(''); };
  const shelf = (x: number, y: number, s: number) => slab(box(x, y, 92 * s, 5 * s), 'ochre', 1.7) + pot(x + 20 * s, y - 5 * s, 0.5 * s, 'shade') + pot(x + 46 * s, y - 5 * s, 0.38 * s, 'paper') + pot(x + 72 * s, y - 5 * s, 0.46 * s, 'shade');
  return {
    ref: 'John 11:19',
    wide: draw(-130, 520, 178, 289, [322, 54, 124, 0.4], shelf(112, 74, 1), [20, 224, 262], [[135, 224, 114], [181, 224, 114]], [[42, 224, 118], [88, 224, 112], [228, 224, 118], [272, 224, 110]], onFloor(66, 283, 96, 1) + onFloor(248, 283, 96, -1), [[272, 280], [352, 280]], 3.8),
    tall: draw(-150, 600, 390, 689, [344, 84, 214, 0.7], shelf(100, 210, 1.7), [6, 540, 388], [[167, 540, 174], [237, 540, 174]], [[30, 540, 180], [96, 540, 172], [308, 540, 182], [372, 540, 170]], onFloor(92, 664, 156, 1) + onFloor(312, 668, 156, -1), [[352, 676], [440, 676]], 5.4),
  };
};

// ---------- Isaiah 65: people build a house, and in the vineyard beside it someone holds out a bunch of grapes to a child; the thread is the cord from stake to stake ----------
const theyBuild = (): Opening => {
  /** Many closed shapes with straight sides in one path, which keeps the page small. */
  const flock = (cls: string, all: P[][]) => `<path class="${cls}" d="${all.map((o) => `M${o.map(([u, v]) => `${n1(u)} ${n1(v)}`).join('L')}Z`).join('')}"/>`;
  /** A young vine at its stake, about 60 units high at s = 1. Each leaf is a dark shape with a smaller coloured one on it. */
  const vine = (x: number, y: number, s: number, seed: number) => { const put = (pts: P[]) => move(pts, x, y, s); const k = rnd(seed) * 4; const all: [number, number, number, number][] = [[3, -16 - k, 9, 1], [-3, -28, 10, -1], [3, -39 - k * 0.5, 9.4, 1], [-2, -53, 8, -1]];
    const leaves = (grow: number) => all.map(([a, b, r, d]) => put(([[0, 0.1], [0.3, -0.7], [0.85, -0.75], [1.2, -1.15], [1.6, -0.7], [2.15, -0.35], [1.95, 0.25], [1.7, 0.85], [1.1, 0.72], [0.5, 0.8]] as P[]).map(([u, v]): P => [a + d * (1.1 * r + (u - 1.1) * (r + grow)), b + v * (r + grow)])));
    return line(put([[0, 1], [0, -62]]), 3 * Math.sqrt(s)) + ink(put([[4, 0], [-4, -14], [4, -27], [-4, -40], [3, -52]]), { w: 2 * Math.sqrt(s), taper: 0.6, step: 5 }) + flock('ink', leaves(0.8 / s)) + flock('wash deeper', leaves(-0.8 / s)); };
  const row = (x0: number, x1: number, y0: number, y1: number, n: number, s: number, seed: number) => Array.from({ length: n }, (_, i): [number, number, number, number] => { const u = i / (n - 1); return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, s, seed + i]; });
  const draw = (light: At, hills: P[], ground: P[], bottom: number, wall: [number, number, number, number, number[]], door: [number, number, number], rear: ReturnType<typeof row>, near: ReturnType<typeof row>, folk: string, front: string, w: number) => { const [x, y, a, b, tops] = wall; const c = a / 6;
    /** Each course of stones lies half a stone further than the one under it, and the top courses are not finished. */
    const stone = tops.flatMap((t, i) => Array.from({ length: Math.ceil(t) + 1 }, (_, k): [number, number, number, number] => { const from = Math.max(0, k - (i % 2) * 0.5); return [x + from * c, y - i * b, (Math.min(t, k + 1 - (i % 2) * 0.5) - from) * c, b]; })).filter(([u, , p]) => p > 1 && u < x + a).flatMap(([u, v, p, q]): [number, number, number, number][] => { const [d0, d1] = [door[0], door[0] + door[1]]; if (y - v >= door[2] - 2 || u + p <= d0 + 1 || u >= d1 - 1) return [[u, v, p, q]]; return ([[u, v, d0 - u, q], [d1, v, u + p - d1, q]] as [number, number, number, number][]).filter(([, , e]) => e > 2); });
    return [sun(...light), far('water', hills, bottom), far('glow', ground, bottom), slab(box(door[0], y, door[1], door[2]), 'deeper', 1.6), flock('wash paper', stone.map((o) => box(...o))), flock('wash ochre', stone.filter((_, i) => rnd(i + 4) <= 0.8).map((o) => box(...o))), flock('wash shade', stone.filter((_, i) => rnd(i + 4) > 0.8).map((o) => box(...o))), strokes(stone.flatMap(([u, v, p, q]): P[][] => [[[u, v], [u + 0.6, v - q]], [[u, v - q], [u + p, v - q - 0.6]], ...(stone.some(([e, f]) => f === v && Math.abs(e - u - p) < 0.1) ? [] : [[[u + p, v], [u + p, v - q]] as P[]]), ...(v === y ? [[[u, v], [u + p, v]] as P[]] : [])]), 1.4), folk, ...rear.map((v) => vine(...v)), ...near.map((v) => vine(...v)), thread(near.flatMap(([u, v, s], i): P[] => (i ? [[(u + near[i - 1][0]) / 2, v - 42 * s] as P] : []).concat([[u, v - 47 * s]])), { w, taper: 0 }), front].join(''); };
  /** Someone who stands upright and holds a block in front, ready to lay it. */
  const lays = (x: number, y: number, h: number) => { const s = h / 24; return person(x, y, h) + slab(box(x - 11.6 * s, y - 11.6 * s, 8.4 * s, 4.4 * s), 'ochre', 1.6) + arm(x, y, h, [[-2.4, -15], [-5, -10.6], [-9, -11]], 2); };
  /** Someone who brings a block on the shoulder and raises the other hand to the one on the wall. */
  const brings = (x: number, y: number, h: number) => { const s = h / 24; return person(x, y, h) + arm(x, y, h, [[2.4, -14.8], [7.2, -14.4], [6.6, -18]], 2) + slab(box(x + 3.2 * s, y - 17.6 * s, 8.6 * s, 4.6 * s), 'ochre', 1.7) + arm(x, y, h, [[-2.2, -15], [-6, -16.6], [-8, -22]], 2) + arm(x, y, h, [[-8, -21.6], [-9.4, -23.4]], 1.1) + arm(x, y, h, [[-8, -21.6], [-7.8, -24]], 1.1); };
  /** Bunches of grapes, each hanging from (x, y): dark round berries with a lighter one on each. */
  const grapes = (all: At[]) => { const berries = (k: number) => all.flatMap(([x, y, g]) => [[-1, 1], [0, 0.8], [1, 1], [-1.5, 2.5], [-0.5, 2.4], [0.5, 2.5], [1.5, 2.4], [-1, 3.9], [0, 3.9], [1, 3.9], [-0.5, 5.3], [0.5, 5.3], [0, 6.6]].map(([u, v]) => ring(x + u * g, y + v * g, k * g, k * g, 7))); return flock('ink', berries(1.06)) + flock('wash deeper', berries(0.66)); };
  /** A grown-up beside the vines holds out a bunch of grapes, and a child reaches for it. */
  const share = (x: number, y: number, h: number, a: number, b: number, k: number) => { const s = h / 24; const g = k / 24; const at: P = [x + 8.6 * s, y - 14.4 * s]; return person(x, y, h) + person(a, b, k) + arm(x, y, h, [[2.2, -15], [5.4, -12.8], [8.6, -14.8]], 2.1) + arm(a, b, k, [[-2.2, -14.8], [-6, -16.4], [(at[0] + 2.4 * s - a) / g, (at[1] + 4.6 * s - b) / g]], 2) + grapes([[at[0], at[1], 0.92 * s]]); };
  return {
    ref: 'Isaiah 65:21',
    wide: draw([214, 48, 20], [[-130, 104], [-20, 82], [90, 96], [210, 76], [330, 92], [520, 72]], [[-130, 150], [60, 142], [240, 148], [520, 140]], 289, [14, 210, 156, 14, [6, 6, 6, 6, 6, 4, 2.5, 1.5]], [80, 34, 56], row(262, 502, 194, 194, 7, 0.68, 3), [[236, 276, 1.16, 20], [396, 276, 1.16, 21], [500, 276, 1.16, 22]], lays(150, 140, 64) + brings(203, 224, 94), share(284, 284, 112, 350, 285, 72), 3.8),
    tall: draw([300, 120, 36], [[-150, 220], [-20, 180], [100, 206], [230, 166], [360, 196], [600, 160]], [[-150, 320], [60, 308], [240, 318], [600, 304]], 689, [14, 430, 276, 24, [6, 6, 6, 6, 6, 4, 2.5, 1.5]], [130, 60, 96], row(-120, 590, 540, 540, 10, 1.05, 3), [[54, 664, 1.8, 20], [352, 664, 1.8, 21], [510, 664, 1.8, 22]], lays(250, 310, 106) + brings(338, 456, 158), share(138, 676, 184, 262, 678, 118), 5.4),
  };
};

// ---------- James 2: somebody at a door gives a loaf with one hand and a coat with the other; the thread is the border of the coat ----------
const atTheDoor = (): Opening => {
  const draw = (L: number, R: number, street: string, ground: number, bottom: number, wall: number, door: [number, number, number], gives: At, takes: At, w: number) => { const [dx, a, top] = door; const [x, y, s] = gives; const [p, q, k] = takes; const put = (pts: P[]) => move(pts, x, y, s); const his = (pts: P[]) => move(pts, p, q, k); const cut = (bottom - 6 - y) / s; const low = (bottom - 6 - q) / k;
    const loaf = put([[-88, -16], [-84, -25], [-72, -29], [-58, -26], [-52, -17], [-58, -9], [-72, -7], [-84, -9]]);
    /** The coat hangs from her hand by the collar: two wide sleeves and a long skirt. */
    const coat = put([[-66, 22], [-60, 26], [-53, 22], [-42, 26], [-30, 48], [-24, 66], [-37, 72], [-44, 58], [-42, 84], [-38, 112], [-59, 116], [-80, 112], [-76, 84], [-75, 58], [-82, 72], [-95, 66], [-89, 48], [-77, 26]]);
    return [flat('deep', L, R, -140, ground + 4), street, far('deeper', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), slab([[wall, bottom - 5], [wall, -140], [R, -140], [R, bottom - 5]], 'shade', 2.1), slab([[dx, bottom - 5], [dx, top], [dx + a, top], [dx + a, bottom - 5]], 'glow', 2), slab([[dx - a * 0.1, bottom - 5], [dx - a * 0.1, top - a * 0.1], [dx + a * 1.1, top - a * 0.1], [dx + a * 1.1, bottom - 5], [dx + a, bottom - 5], [dx + a, top], [dx, top], [dx, bottom - 5]], 'ochre', 2),
      solid(his([...corner(-32, low), [-31, 30], [-26, 6], [-10, -6], [8, -5], [20, 6], [25, 30], ...corner(27, low)]), 'shade', 2.1, true), slab(his([[-20, 66], [-19, 50], [-3, 51], [-4, 68]]), 'paper', 1.5), strokes([his([[12, 40], [13, 90]]), his([[-24, 80], [-25, 100]])], 1.4), head(p + 4 * k, q - 28 * k, 19 * k), ink(his([[12, 10], [32, 26], [56, 6]]), { w: 11 * k, taper: 0.1 }), blot(his([[52, 9], [58, -2], [68, -8], [71, -3], [66, 6], [58, 14]])), ink(his([[-14, 12], [2, 48], [42, 54]]), { w: 11 * k, taper: 0.1 }), blot(his([[38, 50], [52, 46], [60, 50], [56, 58], [40, 60]])),
      blot(put([...corner(-28, cut), [-27, 40], [-24, 10], [-10, -6], [8, -7], [24, 6], [30, 34], ...corner(33, cut)])), head(x - 5 * s, y - 28 * s, 19 * s), ink(put([[-12, 8], [-36, 16], [-62, -4]]), { w: 11 * s, taper: 0.1 }), blot(put([[-58, 2], [-54, -8], [-60, -10], [-76, -9], [-80, -5], [-72, 0]])), solid(loaf, 'ochre', 2.1, true), strokes([put([[-80, -21], [-76, -14]]), put([[-72, -24], [-68, -15]]), put([[-64, -22], [-61, -15]])], 1.7), solid(coat, 'water', 2.1, true), strokes([put([[-68, 40], [-70, 104]]), put([[-58, 44], [-58, 108]]), put([[-50, 40], [-48, 104]])], 1.4), thread(put([[-78.5, 106], [-66, 109.5], [-52, 109.5], [-39.5, 106]]), { w: w * 1.3, taper: 0 }), ink(put([[-8, 20], [-26, 32], [-52, 23]]), { w: 11 * s, taper: 0.1 }), blot(put([[-54, 28], [-48, 17], [-60, 15], [-67, 20], [-64, 28]]))].join(''); };
  return {
    ref: 'James 2:15-16',
    wide: draw(-130, 520, slab(box(-60, 206, 78, 108), 'deeper', 1.7) + stars([[40, 40, 1.8], [96, 24, 1.8], [150, 60, 1.8], [-60, 30, 1.8], [128, 96, 1.6]]), 204, 289, 214, [250, 112, 20], [306, 116, 1.2], [70, 136, 1.12], 4),
    tall: draw(-150, 600, slab(box(-80, 460, 130, 220), 'deeper', 1.9) + stars([[40, 80, 2.6], [120, 40, 2.6], [180, 130, 2.6], [-60, 90, 2.6], [90, 170, 2.4], [160, 230, 2.4]]), 456, 689, 262, [300, 150, 150], [362, 360, 1.8], [74, 392, 1.7], 5.6),
  };
};

// ---------- Isaiah 66: outside the house a mother holds her child close; the thread is the string of the toy horse, still in the child's hand ----------
const comforts = (): Opening => {
  const horse = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); const wheel = (a: number, b: number) => solid(ring(...put([[a, b]])[0], 7 * s, 7 * s, 12), 'shade', 1.7, true) + shape('ink', ring(...put([[a, b]])[0], 1.6 * s, 1.6 * s, 6)); return slab(put([[-26, -8], [-26, -12], [26, -12], [26, -8]]), 'shade', 1.6) + solid(put([[-18, -12], [-19, -30], [-14, -36], [6, -36], [12, -46], [20, -54], [32, -48], [31, -43], [22, -42], [19, -30], [18, -12], [12, -12], [10, -24], [-10, -24], [-12, -12]]), 'paper', 1.9) + strokes([put([[12, -46], [16, -56]]), put([[-19, -34], [-26, -22]])], 2 * s) + wheel(-18, -7) + wheel(18, -7); };
  const draw = (L: number, R: number, ground: number, bottom: number, yard: string, seat: [number, number, number], who: At, toy: At, string: P[], w: number) => { const [x, y, s] = who; const put = (pts: P[]) => move(pts, x, y, s); const hand = put([[-60, -60]])[0]; const nose = move([[32, -46]], ...toy)[0];
    return [flat('day', L, R, -140, ground + 3), yard, far('glow', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), slab(box(...seat, 46 * s), 'shade', 2),
      solid(put([[24, -44], [26, -74], [20, -100], [4, -110], [-10, -104], [-16, -80], [-20, -62], [-50, -56], [-56, -46], [-52, -20], [-56, 0], [-24, 2], [-18, -30]]), 'ochre', 2.1, true), strokes([put([[-8, -40], [-26, -36], [-34, -4]]), put([[14, -56], [6, -44]])], 1.4), head(x - 4 * s, y - 126 * s, 15 * s), blot(ring(x + 13 * s, y - 131 * s, 7 * s, 7 * s, 9)),
      strokes([put([[-34, -54], [-46, -34], [-44, -14], [-52, -12]]), put([[-28, -52], [-36, -30], [-32, -10], [-40, -7]])], 7 * s), solid(put([[-6, -54], [-22, -46], [-42, -48], [-44, -60], [-36, -80], [-24, -92], [-10, -88], [-4, -74]]), 'deep', 2, true), ink(put([[-33, -84], [-48, -76], [-60, -61]]), { w: 5.4 * s, taper: 0.1 }), shape('wash paper', ring(x - 22 * s, y - 104 * s, 13.4 * s, 13.4 * s, 14)), head(x - 22 * s, y - 104 * s, 11.6 * s), strokes([put([[-31, -109], [-39, -103], [-38, -92]])], 4.4 * s), ink(put([[-24, -86], [-8, -98], [8, -104]]), { w: 5.4 * s, taper: 0.1 }),
      solid(put([[18, -98], [15, -70], [2, -60], [-20, -59], [-21, -69], [-2, -73], [4, -96]]), 'ochre', 1.9, true), blot(put([[-19, -69], [-30, -70], [-35, -65], [-30, -60], [-19, -60]])), thread([hand, ...string, nose], { w, taper: 0.1 }), horse(...toy)].join(''); };
  const wall = (x: number, y: number, a: number, b: number, door: [number, number, number]) => slab(box(x, y, a, b), 'shade', 2) + slab(box(x - a * 0.03, y - b, a * 1.06, b * 0.07), 'paper', 1.8) + slab(box(door[0], y, door[1], door[2]), 'deeper', 1.8);
  return {
    ref: 'Isaiah 66:13',
    wide: draw(-130, 520, 176, 289, tree(40, 186, 1.24, 4) + wall(196, 177, 340, 150, [322, 54, 104]), [212, 262, 96], [258, 262, 1.5], [70, 268, 1.2], [[166, 222], [148, 262], [124, 250]], 3.6),
    tall: draw(-150, 600, 420, 689, tree(80, 440, 2.3, 4) + wall(232, 421, 380, 300, [356, 100, 220]), [246, 640, 150], [318, 640, 2.4], [78, 654, 1.7], [[172, 560], [162, 636], [142, 616]], 5),
  };
};

// ---------- John 13: a basin with water, a jug and a towel stand ready beside the table, and nobody is there; the thread is woven into the towel ----------
const madeReady = (): Opening => {
  const lerp = (p: P, q: P, u: number): P => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
  const cup = (x: number, y: number, s: number) => solid(move([[-6, -14], [6, -14], [4.6, 0], [-4.6, 0]], x, y, s), 'shade', 1.6);
  const bread = (x: number, y: number, s: number) => solid(ring(x, y - 7 * s, 17 * s, 8 * s, 14), 'ochre', 1.8, true) + strokes([-8, 0, 8].map((u): P[] => [[x + (u - 2) * s, y - 11 * s], [x + (u + 2) * s, y - 5 * s]]), 1.5);
  const draw = (L: number, R: number, floor: number, bottom: number, wall: string, table: [number, number, number, number, number], halo: At, things: string, basin: At, jug: At, cloth: [P, P, P, P], w: number) => { const [tx, ty, a, d, leg] = table; const [x, y, s] = basin; const put = (pts: P[]) => move(pts, x, y, s); const [u, v, k] = jug; const his = (pts: P[]) => move(pts, u, v, k); const [c0, c1, c2, c3] = cloth; const on = (i: number, j: number) => lerp(lerp(c0, c1, i), lerp(c3, c2, i), j);
    const top: P[] = [[tx + d, ty - d * 0.62], [tx + a - d, ty - d * 0.62], [tx + a, ty], [tx, ty]];
    return [flat('deep', L, R, -140, floor + 3), wall, far('ochre', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom), shape('wash ochre', ring(...halo, halo[2] * 0.96, 24)), ...[0.05, 0.88].map((q) => slab(box(tx + a * q, ty + leg, a * 0.07, leg), 'shade', 1.8)), slab(top, 'paper', 2), slab(box(tx, ty + leg * 0.3, a, leg * 0.3), 'shade', 2), things,
      ink(his([[13, -48], [27, -46], [29, -32], [18, -22]]), { w: 4.4 * k, taper: 0.1 }), solid(his([[-10, 0], [-19, -13], [-20, -28], [-12, -42], [-9, -52], [-17, -60], [-7, -62], [9, -61], [10, -50], [13, -42], [21, -28], [19, -13], [10, 0], [0, 2]]), 'water', 2.1, true), ink(his([[-16, -36], [0, -33], [16.4, -36]]), 1.4),
      solid(put([[-58, -32], [-52, -13], [-34, 0], [34, 0], [52, -13], [58, -32]]), 'shade', 2.2, true), solid(ring(x, y - 32 * s, 58 * s, 14 * s, 26), 'shade', 2.1, true), solid(ring(x, y - 30.6 * s, 49 * s, 9.6 * s, 24), 'deeper', 1.5, true), strokes([put([[-20, -31], [-8, -33], [4, -31]]), put([[8, -27], [20, -29], [30, -27]])], 1.4),
      solid([on(0, 0), on(0.5, -0.04), on(1, 0), on(0.97, 0.5), on(1, 1), on(0.5, 1.03), on(0, 1), on(0.03, 0.5)], 'paper', 2.1), strokes([[on(0.3, 0.06), on(0.32, 0.72)], [on(0.7, 0.1), on(0.68, 0.7)], ...Array.from({ length: 9 }, (_, i): P[] => [on(0.04 + i * 0.115, 1.01), on(0.03 + i * 0.117, 1.12)])], 1.4), thread([on(0.01, 0.82), on(0.5, 0.85), on(0.99, 0.82)], { w: w * 1.4, taper: 0 })].join(''); };
  const pane = (x: number, y: number, a: number, r: number) => slab(box(x, y, a, a * 1.05), 'night', 2.1) + stars([[x + a * 0.3, y - a * 0.7, r], [x + a * 0.68, y - a * 0.4, r], [x + a * 0.6, y - a * 0.8, r * 0.9]]) + slab(box(x - a * 0.1, y + a * 0.13, a * 1.2, a * 0.13), 'shade', 1.8);
  return {
    ref: 'John 13:4-5',
    wide: draw(-130, 520, 132, 289, pane(296, 82, 48, 1.6), [36, 146, 246, 26, 36], [152, 117, 22], lampAt(150, 134, 1.5) + bread(92, 142, 1) + cup(200, 141, 1) + cup(232, 142, 1), [226, 266, 1.24], [328, 264, 1.65], [[120, 222], [178, 218], [166, 262], [96, 268]], 4),
    tall: draw(-150, 600, 330, 689, pane(300, 200, 84, 2.4), [30, 360, 360, 44, 66], [199, 309, 36], lampAt(196, 336, 2.4) + bread(108, 352, 1.6) + cup(270, 350, 1.6) + cup(322, 352, 1.6), [230, 628, 1.7], [366, 600, 2.4], [[90, 560], [176, 556], [160, 640], [60, 650]], 5.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'seeking/07-are-all-religions-the-same': onTheRock,
  'seeking/25-what-happens-after-death': sitWith,
  'seeking/37-why-does-god-want-worship': madeReady,
  'seeking/41-is-god-male': comforts,
  'seeking/54-body-and-soul': atTheDoor,
  'seeking/69-what-will-heaven-be-like': theyBuild,
  'seeking/70-reincarnation-and-karma': sows,
  'seeking/80-buddhism-and-suffering': awake,
};
/** The third part of the pictures of the unit "big questions", by lesson id. */
export const COMPARING = slimmed(DRAWN);

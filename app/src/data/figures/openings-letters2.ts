// The opening pictures of the path for new believers (new), unit "letter": Ephesians, Colossians and Romans. The rules are at the top of openings.ts.
// God and Jesus are not drawn. In Romans 11 it is God who grafts the branches in, so nobody stands at the olive tree. No picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { blot, box, corner, ink, line, move, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, tree } from './openings13.ts';
import { face, far, folds, on, reach, shoulder, sleeve, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, flame, hat, sky, veil, wound } from './openings22.ts';
import { jar } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** Light lines between the fingers. */
const gaps = (all: P[][], w: number) => strokes(all, w, 'wash paper');
/** Points on a hand: they start at the wrist and follow the forearm, or turn by `bend` degrees. */
const held = (pts: P[], o: P[], bend: number, thumb: Side) => { const [p, q] = pts.slice(-2); return move(turn(o.map(([u, v]): P => [u, v * thumb]), (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + bend), ...q); };
const PALM: P[] = [[-0.7, -0.95], [0.6, -1.1], [1, -2.2], [1.7, -2.7], [2, -2.1], [1.8, -1.1], [3.4, -0.9], [4.2, -0.3], [4.1, 0.4], [3.2, 0.8], [1, 1.05], [-0.7, 0.95]];
/** An arm with a real hand: a palm, a thumb and fingers. The points are on the 24-unit person. */
const hand = (a: At, dir: Side, pts: P[], bend = 0, thumb: Side = 1, w = 2.1) => shoulder(a, dir, ...pts[0], w) + ink(on(a, dir)(pts), { w: (w * a[2]) / 24, taper: 0.05 }) + blot(on(a, dir)(held(pts, PALM, bend, thumb)))
  + (a[2] > 150 ? gaps([[[2.3, -0.3], [4.2, 0]], [[2.2, 0.35], [3.9, 0.45]]].map((o) => on(a, dir)(held(pts, o as P[], bend, thumb))), a[2] / 150) : '');
/** An arm to the left with the back of the hand up: the thumb and two fingers meet, there is a gap between them, and they let a pinch of something fall. It returns the art and the finger tips. */
const sprinkles = (a: At, pts: P[], over: string): [string, P] => { const [p, q] = pts.slice(-2); const down = 60 - (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI; const put = (o: P[]) => on(a, -1)(held(pts, o.map(([u, v]): P => [u * 1.2, v * 1.2]), down, 1));
  return [sleeve(a, -1, pts) + blot(put([[-1, -0.6], [0.2, -1.7], [1.5, -2.1], [2.7, -1.9], [3.7, -1.1], [4.6, 0.1], [4.7, 0.7], [4.1, 0.9], [3, 1.5], [1.9, 1.7], [0.7, 1.3], [-0.6, 0.9]])) + shape(`wash ${over}`, put([[1.9, 0.2], [2.4, -0.5], [3.1, -0.4], [4, 0.45], [3, 0.8], [2.2, 0.8]])) + gaps([put([[1.7, -1.2], [2.9, -1.15], [4, -0.2]])], a[2] / 190), put([[4.8, 0.6]])[0]]; };
/** An arm that hangs at the side. */
const hangs = (a: At, dir: Side) => { const pts: P[] = [[2.8, -14.4], [4.6, -11], [4.7, -8.2]]; return sleeve(a, dir, pts) + blot(on(a, dir)(held(pts, PALM, 0, 1))); };
/** A root or a bough: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 9); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; });
  const [l, r] = [side(1), side(-1)]; return shape(`wash ${cls}`, [...l, ...[...r].reverse()], false) + ink(l, { w, step: 9, taper: 0.1 }) + ink(r, { w, step: 9, taper: 0.1 }) + ink([l[l.length - 1], r[r.length - 1]], { w, taper: 0 }); };

/** Two people take each other's hand midway between them: one clear clasp, with a thumb on top and the fingers of the other hand round it. */
const clasp = (a: At, b: At) => { const s = a[2] / 24; const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 11.6 * s]; const put = (o: P[]) => move(o, x, y, s); const to = (p: At, dir: Side) => sleeve(p, dir, [[2.8, -14.4], [4.6, -11.2], [(Math.abs(x - p[0]) / s) - 1.5, (y - p[1]) / s]], 1.9);
  return to(a, 1) + to(b, -1) + blot(put([[-1.9, -0.9], [-1, -1.3], [-0.3, -2.1], [0.6, -2.2], [0.8, -1.5], [1.9, -0.9], [2, 0.8], [0.9, 1.5], [-0.6, 1.6], [-1.9, 0.9]])) + gaps([[[-1.2, -0.5], [0.4, -0.9]], [[-1.2, 0.3], [0.6, 0]], [[-0.9, 1], [0.6, 0.8]]].map((o) => put(o as P[])), s / 5); };

// ---------- Ephesians 2: a long stone wall has a wide gap, and in the gap two people from its two sides have taken each other's hand; the thread is the belt that both of them wear ----------
const throughTheWall = (): Opening => {
  const draw = (X: Pair, hills: P[], back: P[], foot: number, bottom: number, [bw, bh, rows]: Spot, gap: Pair, trail: [P[], P[]], [a, b, c, d]: [At, At, At, At], woods: Spot[], rubble: [number, number, number, string][], grass: [number, number][], k: number, w: number) => { const [L, R] = X;
    const cut = (i: number, d: Side) => (d > 0 ? gap[1] + [0, 14, 8, 30, 22, 46, 40][i] * k : gap[0] - [0, 10, 20, 14, 38, 30, 52][i] * k);
    const half = (d: Side) => { const end = d > 0 ? R : L; const top = foot - rows * bh; const edge = Array.from({ length: rows }, (_, i): P[] => [[cut(i, d), foot - i * bh], [cut(i, d), foot - (i + 1) * bh]]).flat(); const cols = Math.ceil(Math.abs(end - gap[0]) / bw) + 1;
      const spots = Array.from({ length: rows }, (_, i) => Array.from({ length: cols }, (_, j) => ({ i, j, x: cut(i, d) + d * (j + 0.6 + (i % 2) * 0.35) * bw }))).flat().filter(({ x }) => (d > 0 ? x < R : x > L));
      return shape('wash shade', [...edge, [end, top], [end, foot]], false) + spots.filter(({ i, j }) => (i * 3 + j * 5) % 7 < 2).map(({ i, x }) => { const y = foot - i * bh; const z = d > 0 ? Math.min(R, x + bw) : Math.max(L, x - bw); return shape(`wash ${i % 2 ? 'glow' : 'water'}`, [[x, y], [x, y - bh], [z, y - bh], [z, y]], false); }).join('')
        + folds([...Array.from({ length: rows - 1 }, (_, i): P[] => [[Math[d > 0 ? 'min' : 'max'](cut(i, d), cut(i + 1, d)), foot - (i + 1) * bh], [(cut(i, d) + end) / 2, foot - (i + 1) * bh + 1], [end, foot - (i + 1) * bh]]), ...spots.map(({ i, x }): P[] => [[x, foot - i * bh - 1], [x + 0.8, foot - (i + 1) * bh + 1]])], 1.6 * Math.sqrt(k)) + line([[end, foot], ...edge, [end, top]], 2.2 * Math.sqrt(k)); };
    const block = (x: number, y: number, s: number, cls: string, i: number) => slab(move(turn([[-15, 0], [-14, -14], [13, -15], [15, -1]], [6, -9, 3, -4, 12, -7][i % 6]), x, y, s), cls, 1.8);
    const belt = (p: At) => thread(on(p)([[-4, -9.6], [0, -9.1], [4.1, -9.6]]), { w, taper: 0 });
    return [flat('day', L, R, -140, back[0][1] + 8), far('water', hills, bottom), far('glow', back, bottom), ...woods.map(([x, y, s], i) => tree(x, y, s, i + 3)), level('ochre', X, foot, bottom), path('shade', ...trail),
      strides(c, -1, 'glow', 0.5), hat(c, -1), hangs(c, -1), half(-1), half(1), ...rubble.map(([x, y, s, cls], i) => block(x, y, s, cls, i)), tufts(grass, k),
      stands(b, 'glow', -0.3), hat(b, -1), belt(b), hangs(b, 1), stands(a, 'water', 0.3), wound(a, 'deeper', 0.6), belt(a), hangs(a, -1),
      clasp(a, b),
      strides(d, 1, 'deeper', 0.6), wound(d, 'water', 0.8), hangs(d, 1)].join(''); };
  return {
    ref: 'Ephesians 2:14',
    wide: draw(WIDE_X, [[-130, 96], [0, 78], [130, 92], [240, 66], [360, 86], [520, 70]], [[-130, 142], [120, 136], [260, 140], [520, 132]], 216, 289, [46, 27, 6], [92, 318], [[[84, 292], [130, 250], [160, 214], [196, 172], [262, 138]], [[262, 292], [270, 250], [268, 214], [280, 172], [288, 138]]], [[138, 242, 134], [240, 240, 134], [303, 192, 78], [34, 276, 132]], [[110, 146, 0.36], [352, 150, 0.5]], [[92, 226, 0.9, 'shade'], [322, 226, 1, 'glow'], [346, 242, 0.8, 'shade'], [312, 262, 0.7, 'shade']], [[366, 268], [330, 284]], 1, 4),
    tall: draw(TALL_X, [[-150, 250], [0, 216], [150, 240], [280, 196], [400, 226], [600, 204]], [[-150, 340], [140, 330], [300, 336], [600, 324]], 500, 689, [74, 44, 6], [78, 374], [[[60, 720], [130, 610], [178, 500], [230, 410], [290, 334]], [[290, 720], [310, 600], [314, 500], [322, 410], [324, 334]]], [[150, 562, 200], [286, 560, 200], [357, 452, 116], [52, 668, 200]], [[110, 346, 0.6], [404, 352, 0.7]], [[80, 512, 1.4, 'shade'], [384, 516, 1.6, 'glow'], [410, 552, 1.3, 'shade'], [364, 600, 1.1, 'shade']], [[402, 640], [340, 664]], 1.4, 5.6),
  };
};

// ---------- Ephesians 4: the old, torn clothes lie on a stool, and a clean tunic hangs ready on the peg; the thread is the band woven along its hem ----------
const theCleanTunic = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, rail: [number, number, number], pegs: number[], clean: Spot, old: Spot, win: [number, number, number, number], k: number, w: number) => { const put = (o: P[]) => move(o, ...clean); const q = (o: P[]) => move(o, ...old); const [vx, vy, va, vb] = win; const s = clean[2];
    return [flat('deep', ...X, -140, floor + 4), level('ochre', X, floor, bottom),
      shape('wash day', box(...win), false), shape('wash glow', [[vx, vy], [vx, vy - vb * 0.36], [vx + va * 0.4, vy - vb * 0.5], [vx + va, vy - vb * 0.34], [vx + va, vy]], false), folds([[[vx, vy - vb * 0.36], [vx + va * 0.4, vy - vb * 0.5], [vx + va, vy - vb * 0.34]]], 1.4), line([...box(...win), [vx, vy]], 2.2 * k), slab(box(vx - 6 * k, vy + 7 * k, va + 12 * k, 7 * k), 'shade', 1.7),
      slab(box(...rail, 11 * k), 'ochre', 1.9), ...pegs.map((x) => soft(ring(x, rail[1] - 5.5 * k, 4.4 * k, 4.4 * k, 9), 'shade', 1.7, 4)),
      // The clean tunic: it hangs from the peg by its neck, and the sleeves fall at its sides.
      lit(soft(put([...corner(-13, -3), [-34, 9], [-47, 34], [-55, 70], ...corner(-60, 92), ...corner(-38, 97), [-30, 66], [-31, 110], [-38, 160], ...corner(-42, 186), [0, 190], ...corner(42, 186), [38, 160], [31, 110], [30, 66], ...corner(38, 97), ...corner(60, 92), [55, 70], [47, 34], [34, 9], ...corner(13, -3), [0, 9]]), 'paper', 2.1, 5) + folds([[[-30, 66], [-27, 44], [-29, 30]], [[30, 66], [27, 44], [29, 30]], [[-6, 22], [-12, 80], [-17, 168]], [[8, 26], [11, 90], [18, 168]], [[1, 110], [1, 166]]].map((o) => put(o as P[])), 1.5)), blot(put(ring(0, 1, 3.6, 3.6, 9))), thread(put([[-40.4, 176], [0, 180], [40.4, 176]]), { w: w * s * 1.25, taper: 0 }), ...([-1, 1] as Side[]).map((d) => thread(put([[d * 38.6, 88], [d * 58, 83.6]]), { w: w * s * 0.8, taper: 0 })),
      // A low bench, and the old tunic thrown over it: it is cut like the new one, but it is torn, stained and patched.
      strokes([[[-72, -46], [-76, 0]], [[72, -46], [76, 0]], [[-74, -14], [74, -14]]].map((o) => q(o as P[])), 5 * k), slab(q([[-86, -44], [-86, -54], [86, -54], [86, -44]]), 'glow', 1.9),
      lit(soft(q([...corner(-15, -66), [-34, -62], [-52, -52], [-60, -34], ...corner(-65, -10), [-56, -8], ...corner(-46, -11), [-42, -30], [-33, -40], [-36, -20], ...corner(-41, 9), [-30, 12], ...corner(-22, 11), ...corner(-17, -8), ...corner(-12, 12), [4, 11], ...corner(16, 14), ...corner(19, 2), ...corner(25, 13), ...corner(43, 9), [37, -20], [34, -40], [44, -28], ...corner(47, -8), ...corner(54, -6), ...corner(56, -18), ...corner(60, -7), ...corner(67, -10), [61, -34], [53, -52], [35, -62], ...corner(15, -66), [0, -56]]), 'shade', 2, 4) + folds([[[-33, -40], [-31, -50]], [[34, -40], [32, -50]], [[-14, -46], [-16, -30], [-17, -18]], [[30, -18], [31, 0]], [[-15, -64], [0, -53], [15, -64]]].map((o) => q(o as P[])), 1.5 * Math.sqrt(k))),
      ...[[-24, -26, 6, 8], [-29, -8, 4, 5], [26, -44, 4, 3]].map(([u, v, a, b]) => shape('wash ochre', q(ring(u, v, a, b, 7).map(([x, y], i): P => [x + (rnd(i + a) - 0.5) * 4, y + (rnd(i + b) - 0.5) * 4])), true, 3)),
      lit(slab(q([[1, -32], [21, -34], [22, -14], [3, -13]]), 'paper', 1.6) + strokes([[[7, -37], [7, -28]], [[15, -38], [15, -29]], [[-3, -27], [6, -27]], [[-2, -19], [7, -19]], [[17, -28], [26, -29]], [[18, -20], [27, -21]], [[8, -18], [8, -9]], [[16, -19], [16, -10]]].map((o) => q(o as P[])), 1.4 * Math.sqrt(k)))].join(''); };
  return {
    ref: 'Ephesians 4:22-24',
    wide: draw(WIDE_X, 198, 289, [176, 30, 196], [200, 274, 348], [274, 27, 0.96], [92, 258, 1], [50, 122, 84, 70], 1, 5),
    tall: draw(TALL_X, 524, 689, [176, 152, 226], [200, 300, 382], [300, 146, 1.72], [150, 632, 1.5], [44, 330, 92, 110], 1.6, 4.6),
  };
};

// ---------- Colossians 2: a cut through the ground shows how deep the roots of a tree go, and beside it a house goes up on its foundation; the thread is the line that the builders have stretched for the next row of stones ----------
const rootedAndBuilt = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, layers: P[][], [tx, ty, ts]: Spot, [hx, hw, bw, bh]: [number, number, number, number], man: At, pebbles: Spot[], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, ts); const [L, R] = X; const cols = Math.round(hw / bw); const rows = [cols, cols, cols, cols - 1, cols - 2]; const q = Math.sqrt(k);
    const stone = (x: number, y: number, a: number, b: number, cls: string) => slab([[x, y], [x + 0.6, y - b], [x + a, y - b], [x + a, y]], cls, 1.9);
    const roots: [P[], number, number][] = [[[[-8, -6], [-30, 14], [-62, 24], [-92, 46]], 13, 2], [[[8, -6], [30, 16], [58, 26], [84, 52]], 13, 2], [[[-5, -2], [-20, 34], [-46, 62], [-58, 100]], 13, 2], [[[6, -2], [18, 36], [44, 66], [52, 106]], 13, 2], [[[0, -4], [-3, 40], [4, 80], [-2, 128]], 16, 2], [[[-28, 44], [-38, 48], [-70, 66]], 5, 1.4], [[[24, 46], [42, 48], [70, 78]], 5, 1.4], [[[0, 64], [14, 84], [24, 116]], 5, 1.4], [[[-1, 74], [-14, 92], [-26, 120]], 5, 1.4]];
    const crown = put(Array.from({ length: 15 }, (_, i): P => { const a = (i / 15) * Math.PI * 2; const r = 1 + (rnd(i + 7) - 0.5) * 0.14 + (i % 2) * 0.09; return [Math.cos(a) * 66 * r, -104 + Math.sin(a) * 42 * r]; }));
    return [flat('day', L, R, -140, ground + 4), far('water', hills, ground + 8), level('ochre', X, ground, bottom), ...layers.map((o) => far('glow', o, bottom)), ...pebbles.map(([x, y, s]) => soft(move([[-8, 0], [-5, -5], [3, -6], [8, -1], [4, 4], [-4, 4]], x, y, s), 'shade', 1.4, 5)),
      ...[...roots].reverse().map(([o, a, b]) => limb(put(o), a * ts, b * ts, 'shade', 1.7 * q)),
      soft(put([[-20, 4], [-10, -8], [-9, -34], [-16, -64], [-34, -86], [-26, -92], [-6, -72], [0, -96], [8, -72], [28, -92], [35, -85], [16, -62], [9, -34], [10, -8], [20, 4], [0, 8]]), 'shade', 2, 5), folds([put([[-3, 4], [-3, -26], [-6, -56]]), put([[4, 0], [3, -30], [7, -54]])], 1.6 * q), soft(crown, 'deeper', 2.1, 6), folds([[-40, -110], [-22, -128], [2, -118], [24, -132], [42, -108], [-10, -96], [20, -98], [-34, -90]].map(([u, v]) => put([[u, v], [u + 4, v - 3], [u + 8, v - 7]])), 1.6 * q),
      // The foundation under the ground, then the walls with a gap for the door.
      ...Array.from({ length: cols - 1 }, (_, i) => stone(hx - bw * 0.3 + (i * (hw + bw * 0.6)) / (cols - 1), ground + bh * 1.7, (hw + bw * 0.6) / (cols - 1), bh * 1.7, i % 2 ? 'water' : 'shade') + stone(hx - bw * 0.3 + (i * (hw + bw * 0.6)) / (cols - 1), ground + bh * 3.2, (hw + bw * 0.6) / (cols - 1), bh * 1.5, i % 2 ? 'shade' : 'water')),
      ...rows.map((n, i) => { const off = i % 2 ? bw * 0.5 : 0; return Array.from({ length: n }, (_, j) => { const x = hx + (cols - n) * bw + j * bw; const [p, r] = [Math.max(hx + (cols - n) * bw, x - off), j === n - 1 ? hx + hw : x + bw - off]; return stone(p, ground - i * bh, r - p, bh, ['glow', 'shade', 'water', 'glow'][(i * 3 + j) % 4]); }).join(''); }),
      slab([[hx + (hw * 1) / 3, ground], [hx + (hw * 1) / 3, ground - bh * 2.5], [hx + (hw * 2) / 3, ground - bh * 2.5], [hx + (hw * 2) / 3, ground]], 'night', 1.9), ...[hw / 3, (hw * 2) / 3 - 5 * k].map((u) => slab(box(hx + u, ground, 5 * k, bh * 2.5), 'ochre', 1.6)), slab([[hx + hw * 0.25, ground - bh * 2.5], [hx + hw * 0.25, ground - bh * 3], [hx + hw * 0.75, ground - bh * 3], [hx + hw * 0.75, ground - bh * 2.5]], 'ochre', 1.8),
      line([[hx - bw * 0.35, ground + 2], [hx - bw * 0.35, ground - bh * 6.2]], 4 * k), line([[hx + hw + bw * 0.3, ground + 2], [hx + hw + bw * 0.3, ground - bh * 6.2]], 4 * k), thread([[hx - bw * 0.35, ground - bh * 5.5], [hx + hw * 0.5, ground - bh * 5.44], [hx + hw + bw * 0.3, ground - bh * 5.5]], { w, taper: 0 }),
      stands(man, 'glow', 0.4) + wound(man, 'deeper', 0.6) + sleeve(man, 1, [[-1.6, -14.4], [4, -12.4], [9.6, -15]]) + stone(...on(man)([[4.4, -15.4]])[0], bw, bh, 'shade') + hand(man, 1, [[2.8, -14.4], [4.8, -11.4], [6, -14.2]], 67, 1)].join(''); };
  return {
    ref: 'Colossians 2:7',
    wide: draw(WIDE_X, [[-130, 118], [0, 100], [120, 114], [250, 92], [380, 110], [520, 98]], 158, 289, [[[-130, 214], [40, 208], [200, 216], [520, 208]]], [92, 158, 0.96], [256, 108, 36, 18], [218, 162, 110], [[24, 240, 0.8], [168, 262, 1], [214, 236, 0.7], [300, 246, 1], [360, 226, 0.7], [30, 186, 0.6], [370, 268, 0.8]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 316], [0, 284], [140, 308], [280, 270], [400, 300], [600, 280]], 384, 689, [[[-150, 488], [40, 478], [220, 492], [600, 478]]], [122, 384, 1.42], [294, 132, 44, 28], [250, 390, 172], [[28, 540, 1.3], [230, 570, 1.6], [270, 500, 1], [360, 540, 1.5], [420, 640, 1.2], [60, 650, 1.4], [330, 650, 1]], 1.5, 5),
  };
};

// ---------- Colossians 4: father and mother talk at table over a fish with green leaves, and the father strews a pinch of salt on it from the small dish beside him; the thread is the rim of the salt dish ----------
const saltOnTheTable = (): Opening => {
  const draw = (X: Pair, edge: number, front: number, bottom: number, [m, c, f]: [At, At, At], salt: Spot, fish: Spot, loaf: Spot, cups: Spot[], win: [number, number, number, number], k: number, w: number) => { const put = (o: P[]) => move(o, ...salt); const d = (o: P[]) => move(o, ...fish); const [L, R] = X; const [vx, vy, va, vb] = win; const q = Math.sqrt(k);
    /** Grains of salt with corners. */
    const grains = (all: [number, number, number][], pull: (o: P[]) => P[]) => lit(all.map(([u, v, r], i) => { const o = turn((i % 2 ? [[-1.1, -0.5], [0.3, -1.2], [1.2, 0.2], [0.2, 1]] : [[-0.9, 0.9], [-0.2, -1.2], [1.1, 0.6]]) as P[], i * 37); return shape('ink', pull(move(o, u, v, r + 0.75)), false) + shape('wash paper', pull(move(o, u, v, r)), false); }).join(''));
    /** A head in profile: a nose and a chin on the side dir. */
    const profile = (a: At, dir: Side, u: number) => blot(on(a, dir)([[u + 2, -22.2], [u + 3, -21.2], [u + 3.8, -20.1], [u + 3, -19.6], [u + 2.9, -18.7], [u + 2.1, -17.9], [u + 0.6, -18.2]]), true, 3);
    const leaf = (x: number, y: number, s: number, deg: number, cls: string) => { const o = (pts: P[]) => d(move(turn(pts, deg), x, y, s)); return soft(o([[0, 0], [5, -5], [13, -7], [21, -5], [28, 0], [21, 5], [13, 7], [5, 5]]), cls, 1.6 * q, 5) + folds([o([[1, 0], [12, 0], [24, 0]])], 1.3 * q); };
    const [arm, tips] = sprinkles(f, [[2.8, -14.4], [5.4, -11], [8.6, -12.2]], 'ochre'); const top = d([[10, -14]])[0][1]; const cs = on(c);
    return [flat('deep', ...X, -140, edge + 8), shape('wash day', box(...win), false), shape('wash glow', [[vx, vy], [vx, vy - vb * 0.36], [vx + va * 0.4, vy - vb * 0.5], [vx + va, vy - vb * 0.34], [vx + va, vy]], false), folds([[[vx, vy - vb * 0.36], [vx + va * 0.4, vy - vb * 0.5], [vx + va, vy - vb * 0.34]]], 1.4), line([...box(...win), [vx, vy]], 2.2 * k), slab(box(vx - 6 * k, vy + 7 * k, va + 12 * k, 7 * k), 'shade', 1.7),
      // The child has short curls.
      stands(c, 'shade', 0), ...[[-3, -21.4], [-2.6, -23], [-1.3, -24.1], [0.4, -24.5], [2, -24], [3.1, -22.8], [3.4, -21.3]].map(([u, v]) => blot(ring(...cs([[u, v]])[0], c[2] * 0.052, c[2] * 0.052, 8), true, 3)),
      stands(m, 'water', 0.7), profile(m, 1, 1), veil(m, 'ochre', -1, 1), stands(f, 'glow', -0.7), profile(f, -1, 0.7), wound(f, 'water', -0.8), sleeve(f, 1, [[2.8, -14.4], [5, -11], [3, -8.6]]), sleeve(m, -1, [[2.8, -14.4], [5, -11], [3, -8.6]]),
      slab([[L, front], [L, edge], [R, edge], [R, front]], 'ochre', 2), level('shade', X, front, bottom),
      // The child holds a piece of bread in both hands.
      soft(cs([[-3.2, -12.6], [-1.6, -14], [1.4, -14.1], [3.2, -12.7], [2.4, -10.9], [-2.4, -10.8]]), 'glow', 1.8, 5), ...([1, -1] as Side[]).map((dir) => sleeve(c, dir, [[2.8, -14.2], [5.4, -11.6], [3.7, -11.5]], 2) + blot(on(c, dir)([[4.6, -12.5], [3.2, -12.9], [2, -12.7], [1.8, -12], [2.4, -11.6], [1.9, -11.2], [2.2, -10.7], [3.4, -10.5], [4.6, -10.7]]))),
      soft(ring(loaf[0], loaf[1], 27 * loaf[2], 13 * loaf[2], 12), 'glow', 1.9, 6), folds([-11, 0, 11].map((u): P[] => [[loaf[0] + (u - 3) * loaf[2], loaf[1] - 6 * loaf[2]], [loaf[0] + (u + 3) * loaf[2], loaf[1] + 2 * loaf[2]]]), 1.6), ...cups.map(([x, y, s]) => soft(move([...corner(-9, -20), [-8, -6], [-5, 0], [5, 0], [8, -6], ...corner(9, -20)], x, y, s), 'water', 1.7, 5) + soft(ring(x, y - 20 * s, 9 * s, 3 * s, 10), 'deeper', 1.5, 5)),
      // The fish on its plate, with leaves round it.
      soft(d(ring(0, 4, 92, 30, 20)), 'glow', 2, 8), ink(d(ring(0, 3, 80, 23, 18)), { w: 1.3 * q, closed: true, step: 9 }),
      ...([[-34, -8, 1, -150, 'water'], [-14, -10, 1, -122, 'shade'], [12, -8, 1, -62, 'water'], [32, -5, 1, -28, 'shade'], [-26, 12, 1, 152, 'shade'], [-4, 14, 1, 116, 'water'], [20, 11, 1, 40, 'water']] as [number, number, number, number, string][]).map((o) => leaf(...o)),
      soft(d([[-62, 2], [-50, -10], [-26, -18], [2, -17], [28, -9], [44, -3], [58, -14], [70, -18], [65, 1], [71, 18], [58, 14], [44, 7], [26, 12], [0, 17], [-28, 16], [-50, 10]]), 'deeper', 2.1 * q, 5), folds([[[-60, 5], [-54, 5], [-50, 3]], [[-38, -13], [-33, -1], [-38, 11]], [[52, -6], [62, -12]], [[52, 3], [62, 3]], [[52, 9], [62, 13]], [[-20, -6], [-15, -1], [-20, 5]], [[-6, -9], [-1, -4], [-6, 1]], [[-6, 4], [-1, 8], [-6, 12]], [[8, -6], [13, -1], [8, 4]], [[22, -3], [26, 1], [22, 5]]].map((o) => d(o as P[])), 1.6 * q), lit(slab(d(ring(-48, -3, 3.6, 3.6, 9)), 'paper', 1.4)), blot(d(ring(-48, -3, 1.4, 1.4, 6))),
      // The pinch on its way down.
      grains([[0.2, 0.1, 1.6], [-1.6, 0.24, 1.7], [1.6, 0.32, 1.8], [-0.6, 0.46, 1.6], [3, 0.52, 1.8], [-3.4, 0.6, 1.8], [1, 0.7, 1.7], [-1.8, 0.82, 1.7], [4.4, 0.82, 1.7], [1.6, 0.94, 1.7]].map(([u, v, s]) => [tips[0] + u * k, tips[1] + (top - tips[1]) * v, s * k]), (o) => o), arm, hand(m, 1, [[2.8, -14.4], [4.8, -11], [5.4, -10.4]], -40, 1),
      // The small dish of salt, not full, with coarse grains.
      soft(put([...corner(-29, -13), [-20, -2], [-9, 1], [9, 1], [20, -2], ...corner(29, -13)]), 'deeper', 1.9, 6), soft(put(ring(0, -13, 29, 9, 16)), 'water', 1.6, 6), lit(shape('wash paper', put([[-20, -12], [-10, -16], [2, -17], [13, -15.4], [20, -12], [10, -7.4], [-8, -7.2]]))), grains(Array.from({ length: 13 }, (_, i): [number, number, number] => { const a = i * 2.4; const r = Math.sqrt((i + 0.5) / 13); return [Math.cos(a) * r * 18, -12 + Math.sin(a) * r * 4.6 - (1 - r) * 2.4, 1.6 + rnd(i) * 0.9]; }).sort((a, b) => a[1] - b[1]), put),
      thread([...put(ring(0, -13, 29, 9, 16)), put([[29, -13]])[0]], { w, taper: 0 })].join(''); };
  return {
    ref: 'Colossians 4:6',
    wide: draw(WIDE_X, 160, 276, 289, [[64, 244, 178], [186, 240, 142], [322, 250, 188]], [336, 206, 0.94], [192, 236, 1.06], [52, 200, 0.94], [[44, 262, 1], [346, 262, 1]], [214, 74, 52, 50], 1, 3.6),
    tall: draw(TALL_X, 420, 652, 689, [[60, 560, 270], [192, 526, 172], [380, 566, 290]], [392, 502, 1.36], [214, 572, 1.6], [48, 494, 1.36], [[42, 630, 1.6], [408, 628, 1.6]], [40, 214, 90, 94], 1.6, 5),
  };
};

// ---------- Romans 4: Abraham, an old man with a white beard, has come out of his tent at night and looks up at the stars, one hand open; the thread ties back the door of the tent ----------
const heLooksUp = (): Opening => {
  const draw = (X: Pair, n: number, hills: P[], ground: P[], bottom: number, [tx, ty, ts]: Spot, man: At, far2: Spot[], grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, ts); const m = on(man); const q = Math.sqrt(k);
    return [flat('night', ...X, -140, ground[0][1] + 10), sky(...X, hills[1][1] - 4, n, k * 1.15, (x, y) => Math.hypot(x - man[0] - man[2] * 0.05, y - man[1] + man[2] * 0.87) < man[2] * 0.19), far('deeper', hills, bottom), ...far2.map(([x, y, s]) => slab(move([[-30, 0], [-22, -16], [0, -24], [22, -16], [30, 0]], x, y, s), 'shade', 1.5) + slab(move([[-5, 0], [0, -14], [5, 0]], x, y, s), 'glow', 1.2)), far('deep', ground, bottom),
      // The tent, with the light of a lamp inside.
      ...[[[-116, -86], [-160, 2]], [[112, -84], [150, 2]]].map((o) => line(put(o as P[]), 1.8 * q)), slab(put([[-118, 0], [-116, -86], [-60, -112], [0, -128], [60, -110], [112, -84], [116, 0]]), 'shade', 2.2), folds([[[-60, -112], [-66, -60], [-66, -2]], [[-116, -86], [-60, -92], [0, -98]], [[78, -100], [84, -50], [84, -2]]].map((o) => put(o as P[])), 1.5 * q),
      lit(shape('wash paper', put([[6, 0], [2, -92], [30, -98], [62, -88], [64, 0]]), false)), shape('wash glow', put([[6, 0], [2, -92], [30, -98], [62, -88], [64, 0]]), false), line(put([[6, 0], [2, -92], [30, -98], [62, -88], [64, 0]]), 1.9 * q), line(put([[33, -97], [33, -70]]), 1.6 * q), soft(put([[20, -70], [46, -70], [40, -60], [26, -60]]), 'ochre', 1.6, 4), flame(...put([[44, -70]])[0], ts * 0.8),
      soft(put([...corner(2, -92), [18, -93], [22, -80], [8, -52], [12, -28], ...corner(14, 0), ...corner(-12, 0), [-8, -30], [-6, -52], [-6, -76]]), 'ochre', 1.9, 5), folds([put([[6, -86], [4, -68], [2, -56]]), put([[14, -84], [10, -68], [4, -56]]), put([[2, -46], [2, -26], [4, -4]])], 1.4 * q), thread(put([[-7.6, -52], [1, -49.6], [9.4, -52]]), { w: w * 1.2, taper: 0 }), ...[[[-3, -50], [-7, -42], [-6, -34]], [[-1, -50], [0, -42], [4, -36]]].map((o) => thread(put(o as P[]), { w: w * 0.7, taper: 0 })), tufts(grass, k),
      // Abraham: the head is laid back, so the beard points forward.
      line(m([[-7.6, -19], [-7.4, 0.4]]), 4.4 * k), stands(man, 'glow', -0.2), soft(m([[-3.6, -15.2], [-1.6, -17.6], [1.4, -17.6], [0.2, -12], [-1.6, -5], [-2.6, 0.2], [-4.8, 0], [-4.2, -8]]), 'ochre', 1.8, 6), face(man, -0.3, -20.7), lit(shape('wash shade', m([[-1.2, -19.2], [0.4, -18.6], [1.8, -19.1], [2.7, -20.2], [3.3, -19.2], [3.6, -17.8], [3.5, -16.4], [3, -15.1], [2.4, -16], [1.4, -16.9], [0, -17.8]]), true, 3) + ink(m([[2.7, -20.2], [3.3, -19.2], [3.6, -17.8], [3.5, -16.4], [3, -15.1], [2.4, -16], [1.4, -16.9], [0, -17.8], [-1.2, -19.2]]), { w: 1.2 * q, step: 4 }) + folds([[[2, -18.5], [2.6, -17], [2.8, -16.1]], [[2.8, -18.9], [3.1, -17.4]], [[0.9, -18], [1.7, -17.2]]].map((o) => m(o as P[])), q)), soft(m([[1.2, -23.4], [-0.6, -24.6], [-2.8, -23.8], [-4, -21.4], [-4.2, -17.6], [-3, -16.6], [-2.4, -19.4], [-1, -21.8]]), 'water', 1.7, 4),
      reach(man, -1, [[2.6, -14.4], [5, -11.4], [7.5, -13]], 2.1), gaps([[[-8.6, -13.5], [-6.6, -13.4]], [[-8.7, -12.8], [-6.5, -12.7]]].map((o) => m(o as P[])), man[2] / 130), hand(man, 1, [[2.8, -14.4], [4.9, -10.8], [8, -12.2]], 14, 1)].join(''); };
  return {
    ref: 'Romans 4:18-21; Genesis 15:5',
    wide: draw(WIDE_X, 170, [[-130, 196], [0, 182], [130, 194], [260, 176], [390, 190], [520, 178]], [[-130, 232], [60, 226], [240, 232], [520, 224]], 289, [84, 246, 1.04], [262, 274, 164], [[356, 230, 0.8]], [[330, 262], [196, 276], [30, 274]], 1, 3.6),
    tall: draw(TALL_X, 230, [[-150, 470], [0, 446], [150, 464], [290, 436], [420, 458], [600, 440]], [[-150, 536], [80, 526], [260, 536], [600, 522]], 689, [96, 562, 1.5], [282, 652, 256], [[408, 532, 1.1]], [[410, 620], [210, 660], [40, 640]], 1.6, 5.4),
  };
};

// ---------- Romans 8: before sunrise somebody kneels at a low table by the window, elbows on it and the head bowed on the folded hands, without a word; the thread is the edge of the curtain, which the wind of the morning moves ----------
const withoutWords = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: [number, number, number, number], day: Spot, hill: number[], man: At, table: [number, number, number], bed: number, k: number, w: number) => { const [vx, vy, va, vb] = win; const put = on(man); const [ta, tb, tt] = table; const s = man[2] / 24; const at = (u: number, v: number): P => [vx + va * u, vy - vb * v]; const ridge = hill.map((v, i) => at(i / (hill.length - 1), v)); const top = vy - vb - 8 * k;
    return [flat('deeper', ...X, -140, floor + 4), level('deep', X, floor, bottom),
      shape('wash day', box(...win), false), shape('wash glow', [at(0, 0), ...curve([at(0, 0.56), at(0.3, 0.68), at(0.55, 0.72), at(0.8, 0.67), at(1, 0.56)], false, 8), at(1, 0)], false), lit(shape('wash paper', ring(day[0], day[1], day[2], day[2], 18))), shape('wash water', [...curve(ridge, false, 8), at(1, 0), at(0, 0)], false), folds([ridge], 1.5 * k), line([...box(...win), [vx, vy]], 2.6 * k), slab(box(vx - 7 * k, vy + 8 * k, va + 14 * k, 8 * k), 'shade', 1.8),
      line([[vx - 16 * k, top], [vx + va + 26 * k, top]], 4 * k), soft([...corner(vx + va * 0.8, top), [vx + va * 0.78, top + vb * 0.3], [vx + va * 0.66, top + vb * 0.62], [vx + va * 0.5, top + vb * 0.9], ...corner(vx + va * 0.46, top + vb * 1.06), [vx + va * 0.72, top + vb * 1.1], [vx + va * 0.92, top + vb * 1.2], ...corner(vx + va + 16 * k, top + vb * 1.22), [vx + va + 13 * k, top + vb * 0.6], ...corner(vx + va + 16 * k, top)], 'ochre', 1.9, 6), folds([[[0.9, 0], [0.87, 0.4], [0.68, 1.08]], [[1.02, 0], [1, 0.5], [0.88, 1.16]]].map((o) => o.map(([u, v]): P => [vx + va * u, top + vb * v])), 1.5 * k), thread([[vx + va * 0.8, top + 2 * k], [vx + va * 0.78, top + vb * 0.3], [vx + va * 0.66, top + vb * 0.62], [vx + va * 0.5, top + vb * 0.9], [vx + va * 0.46, top + vb * 1.06]], { w, taper: 0 }),
      // The low table with a lamp that has burnt all night.
      ...[ta + 6 * k, tb - 8 * k].map((x) => line([[x, tt + 6 * k], [x, floor + (bottom - floor) * 0.52]], 5.4 * k)), slab([[ta, tt + 9 * k], [ta, tt], [tb, tt], [tb, tt + 9 * k]], 'ochre', 2), soft(move([[-20, -9], [-10, -11], [12, -10], [24, -12], [26, -8], [14, 0], [-14, 0]], tb - 34 * k, tt - 1, bed), 'glow', 1.7), flame(tb - 34 * k + 24 * bed, tt - 12 * bed, bed),
      // Who kneels: the back is bent, the forehead rests on the hands.
      strokes([put([[-8, -1.2], [-11.6, -0.3]])], 2.3 * s), soft(put([[-9.4, 0.2], [-9.2, -3.6], [-6.2, -7.4], [-5, -12.6], [-1.8, -16.2], [2, -16], [4.6, -13.4], [4.4, -8.6], [4.6, -4], [5.4, 0.2]]), 'glow', 2.1, 7), folds([put([[-2, -8.6], [-4.4, -4.6], [-5.4, -1.4]]), put([[1.8, -8], [2, -1.4]])], 1.5 * k), face(man, 5, -17.2), soft(put([[2, -16.2], [1.6, -18.6], [3, -20.6], [5.6, -20.8], [7.6, -19.2], [6.4, -18.2], [4.4, -17.6], [3.4, -15.6]]), 'ochre', 1.7, 4),
      shoulder(man, 1, 8, (tt - man[1]) / s - 1.1, 2), ink(put([[8, (tt - man[1]) / s - 1.1], [10.4, (tt - man[1]) / s - 1], [9.5, -14.4]]), { w: 1.8 * s, taper: 0.05 }), ink(put([[1.4, -13.8], [4.6, -11.2], [8.2, (tt - man[1]) / s - 0.9], [8.7, -14.2]]), { w: 1.9 * s, taper: 0.05 }), shoulder(man, 1, 1.4, -13.8),
      // The folded hands, with the fingers across each other.
      blot(put([[7.8, -14.2], [7.7, -15.6], [8.2, -17], [9, -17.5], [9.9, -17], [10.3, -15.6], [10, -14.1], [8.9, -13.8]])), blot(put([[8, -14.6], [7.2, -15.6], [7.2, -16.6], [7.8, -16.8], [8.6, -15.8]])), gaps([[[8.7, -16.4], [10.1, -15.9]], [[8.6, -15.5], [10.1, -14.9]]].map((o) => put(o as P[])), s / 5), gaps([put([[7.9, -16.6], [8.5, -15.7], [8.3, -14.8]])], s / 6)].join(''); };
  return {
    ref: 'Romans 8:26',
    wide: draw(WIDE_X, 214, 289, [170, 158, 144, 118], [246, 104, 16], [0.26, 0.36, 0.28, 0.38, 0.3], [138, 262, 166], [188, 312, 190], 0.8, 1, 4),
    tall: draw(TALL_X, 506, 689, [176, 366, 196, 216], [282, 268, 26], [0.26, 0.36, 0.28, 0.38, 0.3], [142, 606, 262], [222, 418, 490], 1.3, 1.6, 5.8),
  };
};

// ---------- Romans 11: a great old olive tree stands on its roots, among its own boughs is one with the lighter leaves of the wild olives that stand behind it, and all of them bear; the thread is the band where that bough was set in; the oil in the jar stands for the richness of the root (11:17) ----------
const oneRoot = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, [tx, ty, ts]: Spot, small: Spot[], pot: Spot, basket: Spot, grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, ts); const q = Math.sqrt(k); const b = (o: P[]) => move(o, ...basket);
    const clump = (x: number, y: number, rx: number, ry: number, cls: string, seed: number) => { const o = Array.from({ length: 12 }, (_, i): P => { const a = (i / 12) * Math.PI * 2; const r = 1 + (rnd(i + seed) - 0.5) * 0.14 + (i % 2) * 0.12; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }); const spots = Array.from({ length: Math.round((rx * ry) / 110) }, (_, i): P => { const a = i * 2.4 + seed; const r = Math.sqrt((i + 0.6) / ((rx * ry) / 110)) * 0.82; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; });
      return soft(put(o), cls, 2, 6) + folds(spots.flatMap(([u, v], i): P[][] => (i % 4 === 1 ? [] : [put(i % 2 ? [[u - 4, v + 3], [u, v], [u + 4, v - 3]] : [[u - 4, v - 2], [u, v], [u + 4, v + 2]])])), 1.5 * q) + spots.filter((_, i) => i % 4 === 1).map(([u, v]) => lit(blot(put(ring(u, v, 2.9, 3.8, 8))))).join(''); };
    const [g0, g1]: P[] = [[30, -84], [92, -96]]; const bough: P[] = [g0, [60, -88], g1, [122, -112]]; const band = (u: number): P[] => { const [x, y] = [30 + 62 * u, -84 - 12 * u + 2.5 * Math.sin(u * 3)]; return [[x - 1.4, y - 9.4], [x + 1, y], [x + 0.6, y + 9.4]]; };
    return [flat('water', ...X, -140, ground[0][1] + 8), far('deep', hills, bottom), far('glow', ground, bottom), ...small.map(([x, y, s], i) => tree(x, y, s, i + 5, 'day')), tufts(grass, k),
      clump(-46, -168, 46, 30, 'deeper', 5), clump(24, -182, 50, 32, 'deeper', 9), clump(-98, -132, 40, 28, 'deeper', 2),
      limb(put([[-8, -70], [-40, -104], [-88, -122]]), 20 * ts, 7 * ts, 'shade', 2 * q), limb(put([[0, -80], [-14, -124], [-34, -158]]), 20 * ts, 7 * ts, 'shade', 2 * q), limb(put([[8, -80], [18, -126], [23, -156]]), 20 * ts, 7 * ts, 'shade', 2 * q), limb(put([[8, -72], ...bough.slice(0, 3)]), 21 * ts, 14 * ts, 'shade', 2 * q), limb(put([[84, -94], [104, -100], [124, -112]]), 9 * ts, 5 * ts, 'day', 1.9 * q),
      shape('wash shade', put([[-66, 12], [-38, 0], [-24, -18], [-26, -44], [-19, -72], [-10, -86], [4, -90], [14, -84], [22, -62], [22, -48], [26, -22], [40, -2], [72, 12], [40, 12], [20, 8], [8, 18], [-8, 8], [-30, 16]]), true, 5), ink(put([[-20, -70], [-26, -44], [-24, -18], [-38, 0], [-66, 12], [-30, 16], [-8, 8], [8, 18], [20, 8], [40, 12], [72, 12], [40, -2], [26, -22], [22, -48], [21, -70]]), { w: 2.3 * q, taper: 0.1 }), folds([[[-14, -6], [-14, -40], [-8, -74]], [[2, 2], [4, -34], [0, -62]], [[16, -8], [12, -40], [12, -70]], [[-34, 6], [-22, -8]], [[44, 6], [30, -8]]].map((o) => put(o as P[])), 1.7 * q),
      clump(-70, -120, 30, 20, 'deeper', 12), clump(-6, -150, 34, 22, 'deeper', 15), clump(118, -146, 28, 19, 'day', 17), clump(138, -127, 38, 28, 'day', 21), ...[0.6, 0.77, 0.94].map((u) => thread(put(band(u)), { w, taper: 0 })),
      jar(...pot, 'ochre'), soft(b([...corner(-24, -20), ...corner(24, -20), [18, 0], [0, 2], [-18, 0]]), 'shade', 1.8, 6), folds([b([[-22, -10], [0, -8], [22, -10]]), b([[-9, -18], [-7, 0]]), b([[9, -18], [7, 0]])], 1.4 * q), lit(blot(b([[-23, -21], [-17, -26], [-9, -28], [-2, -31], [6, -29], [14, -28], [21, -22], [0, -19]])))].join(''); };
  return {
    ref: 'Romans 11:17-18',
    wide: draw(WIDE_X, [[-130, 158], [0, 138], [130, 154], [260, 130], [390, 148], [520, 134]], [[-130, 214], [80, 206], [260, 212], [520, 202]], 289, [170, 250, 1.12], [[22, 212, 0.5], [66, 208, 0.36], [382, 210, 0.36]], [286, 270, 1.1], [330, 272, 0.9], [[40, 256], [380, 246], [100, 278]], 1, 5),
    tall: draw(TALL_X, [[-150, 420], [0, 386], [140, 410], [280, 370], [420, 398], [600, 380]], [[-150, 510], [80, 498], [280, 508], [600, 492]], 689, [190, 580, 1.4], [[30, 508, 0.6], [92, 502, 0.42]], [318, 632, 1.7], [388, 640, 1.4], [[50, 610], [420, 590], [110, 660]], 1.6, 7),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/122-ephesians-part-1': throughTheWall,
  'new/123-ephesians-part-2': theCleanTunic,
  'new/128-colossians-part-1': rootedAndBuilt,
  'new/129-colossians-part-2': saltOnTheTable,
  'new/132-romans-part-1': heLooksUp,
  'new/133-romans-part-2': withoutWords,
  'new/134-romans-part-3': oneRoot,
};
/** The pictures of Ephesians, Colossians and Romans for new believers, by lesson id. */
export const NEW_LETTERS_2 = slimmed(DRAWN);

// The opening pictures of the path for new believers (new), unit "living-people", the lessons on home and family: ten lessons. The rules are at the top of openings.ts.
// God and Jesus are not drawn. Some readers have been beaten at home, have lost a parent, or have no partner or children: nobody here stands over anyone else,
// nobody holds anybody fast, and no home is shown as the only right one. No picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { beast, blot, box, corner, field, ink, move, person, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { face, far, folds, on, reach, rock, sleeve, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, house, lamp, rests, sits, sky, veil, wound } from './openings22.ts';
import { jar } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
type Frame = [number, number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** Points on a thing that stands on (x, y); dir -1 turns it round. */
const thing = ([x, y, s]: Spot, deg = 0, dir: Side = 1) => (o: P[]) => move(deg ? turn(o, deg) : o, x, y, dir * s, s);
/** An arm with a real hand: a palm, a thumb and fingers. The points are on the 24-unit person; the hand follows the forearm or turns by `bend` degrees. */
const hand = (a: At, dir: Side, pts: P[], bend = 0, thumb: Side = 1, w = 2.1) => { const [p, q] = pts.slice(-2); const PALM: P[] = [[-0.7, -0.95], [0.6, -1.1], [1, -2.2], [1.7, -2.7], [2, -2.1], [1.8, -1.1], [3.4, -0.9], [4.2, -0.3], [4.1, 0.4], [3.2, 0.8], [1, 1.05], [-0.7, 0.95]];
  return sleeve(a, dir, pts, w) + blot(on(a, dir)(move(turn(PALM.map(([u, v]): P => [u, v * thumb]), (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + bend), ...q))); };
/** A board or a pole: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 6); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; }); const o = [...side(1), ...side(-1).reverse()]; return shape(`wash ${cls}`, o, false) + ink([...o, o[0]], { w, step: 9, taper: 0.1 }); };
/** A short beard on a face at (u, -20.6), turned to the side dir. */
const beard = (a: At, dir: Side, u: number, cls = 'shade', v = 0) => soft(on(a, dir)(([[u - 2.4, -19.6], [u, -18.9], [u + 2.6, -20], [u + 2.9, -17.6], [u + 1.7, -15.6], [u - 0.4, -15.8], [u - 2, -17.4]] as P[]).map(([p, q]): P => [p, q + v])), cls, 1.6, 4);
/** Somebody who sits, seen from the side, with the head bent a little forward. */
const bent = (a: At, dir: Side, cls: string) => { const put = on(a, dir); return soft(put([[-4.6, -6], [-4.6, -12], [-3.4, -16.4], [-0.4, -17.6], [2.6, -16], [3.4, -11.4], [8.6, -9.4], [9.8, -6], [9.6, 0], [5.4, 0.2], [4.8, -4.6], [-1, -4.6]]), cls, 2) + folds([put([[3, -10.6], [-0.6, -7.4]]), put([[7.6, -7.4], [7.4, -1]])], 1.3) + face(a, 2 * dir, -19.4); };
/** Somebody who sits on the ground and is seen from the front. */
const front = (a: At, cls: string) => { const put = on(a); return soft(put([[-7.6, 0], [-7.8, -3.4], [-4.6, -5.6], [-3.6, -10], [-1.4, -12.6], [1.4, -12.6], [3.6, -10], [4.6, -5.6], [7.8, -3.4], [7.6, 0], [0, 0.8]]), cls, 2, 12) + folds([put([[-4.4, -4.4], [0, -2.6], [4.4, -4.4]])], 1.3) + face(a, 0, -15.6); };
/** A sheep that faces right (dir 1) or left, about 45 units long. */
const sheep = ([x, y, s]: Spot, dir: Side, cls = 'paper') => { const put = thing([x, y, s], 0, dir); return strokes([-12, -6, 6, 11].map((u) => put([[u, -9], [u, 0]])), 2.8 * Math.sqrt(s)) + lit(soft(put([[-18, -9], [-20, -17], [-14, -24], [-5, -25], [3, -27], [12, -23], [16, -16], [13, -8], [0, -6]]), cls, 1.7, 7) + folds([[-11, -18], [-2, -20], [6, -17], [-6, -12], [3, -12]].map(([a, b]) => put([[a, b], [a - 2.4, b + 1.4], [a - 1, b + 3.4]])), 1.3)) + blot(put([[10, -24], [16, -30], [24, -24], [25, -18], [20, -15], [13, -18]])) + blot(put([[14, -27], [8, -26], [7, -22], [12, -22]])); };
/** Soft bands of smoke from a hearth. */
const smoke = (x: number, y: number, s: number) => strokes([move([[0, 0], [-5, -12], [4, -24], [-3, -38], [5, -50]], x, y, s)], 2 * Math.sqrt(s));

// ---------- Romans 12:10, "in honor preferring one another": two people meet at the two ends of a footbridge over a brook, and each holds out a hand to let the other go first; the thread is the hand rope of the bridge ----------
const youGoFirst = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], land: number, bottom: number, brook: [P[], P[]], stems: Spot[], deck: [number, number, number, number], one: At, two: At, grass: [number, number][], stones: Spot[], k: number, w: number) => { const [x0, x1, y, rise] = deck; const m = (x0 + x1) / 2; const up = (x: number) => y - rise * (1 - ((x - m) / ((x1 - x0) / 2)) ** 2); const posts = [0.03, 0.34, 0.66, 0.97].map((t) => x0 + (x1 - x0) * t); const tall = 38 * k;
    const run = Array.from({ length: 13 }, (_, i) => x0 + ((x1 - x0) * i) / 12);
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('glow', [[X[0], land + 3], [m, land], [X[1], land + 2]], bottom), ...stems.map((o, i) => tree(...o, i + 3)), path('deeper', ...brook),
      folds(Array.from({ length: 12 }, (_, i): P[] => { const t = i / 12; const yy = land + 14 * k + (bottom - land - 24 * k) * t; const [a, b] = brook.map((s) => { const j = s.findIndex((p) => p[1] >= yy); const [p, q] = [s[Math.max(0, j - 1)], s[Math.max(1, j)]]; return p[0] + ((q[0] - p[0]) * (yy - p[1])) / (q[1] - p[1] || 1); }); const c = a + (b - a) * (0.25 + rnd(i) * 0.4); return [[c, yy], [c + 6 * k, yy - 2 * k], [c + 13 * k, yy]]; }), 1.5),
      // The rear posts, the deck, and the rope in front.
      slab([...run.map((x): P => [x, up(x)]), ...[...run].reverse().map((x): P => [x, up(x) + 11 * k])], 'ochre', 2), strokes(run.slice(1, -1).map((x): P[] => [[x, up(x) + 1], [x, up(x) + 10 * k]]), 1.4),
      stands(one, 'water', 0.2), wound(one, 'paper', 0.5), hand(one, 1, [[2.4, -14], [4.8, -11], [8.2, -12.2]], 6),
      stands(two, 'ochre', -0.2), veil(two, 'deeper', 1, -0.3), hand(two, -1, [[2.4, -14], [4.8, -11], [8.2, -12.2]], 6),
      ...posts.map((x) => slab(box(x - 3 * k, up(x) + 9 * k, 6 * k, tall + 12 * k), 'shade', 1.8)), ...posts.slice(1).map((x, i) => { const p = posts[i]; return thread([[p, up(p) - tall + 6 * k], [(p + x) / 2, (up(p) + up(x)) / 2 - tall + 17 * k], [x, up(x) - tall + 6 * k]], { w, taper: 0 }); }),
      tufts(grass, k), ...stones.map((o) => rock(...o))].join(''); };
  return {
    ref: 'Romans 12:10',
    wide: draw(WIDE_X, [196, 46, 20], [[-130, 118], [-20, 96], [90, 112], [210, 88], [330, 108], [520, 90]], 158, 289, [[[186, 158], [172, 186], [140, 224], [112, 300]], [[204, 158], [214, 186], [244, 224], [282, 300]]], [[24, 176, 0.62], [366, 172, 0.54]], [98, 292, 236, 16], [66, 246, 142], [324, 246, 140], [[22, 272], [350, 276], [18, 216], [374, 220]], [[96, 280, 0.8], [306, 278, 0.9]], 1, 4.6),
    tall: draw(TALL_X, [228, 130, 34], [[-150, 330], [-20, 290], [90, 316], [210, 274], [330, 306], [600, 280]], 396, 689, [[[212, 396], [196, 440], [166, 530], [112, 710]], [[238, 396], [252, 440], [286, 530], [344, 710]]], [[40, 440, 1.3], [418, 430, 1.1]], [118, 336, 560, 24], [76, 580, 232], [374, 580, 228], [[30, 640], [392, 650], [20, 500], [420, 500]], [[92, 660, 1.4], [366, 672, 1.5]], 1.6, 6.8),
  };
};

// ---------- 1 Corinthians 7:7, "each man has his own gift": in the evening people sit on the flat roofs of three houses, two who are married, one who lives alone and reads, and a household with children; the thread is one cord with small lamps from roof to roof ----------
const threeRoofs = (): Opening => {
  const draw = (X: Pair, hills: P[], bottom: number, homes: [Frame, string, number][], cords: P[][], ground: number, n: number, k: number, h: number, w: number) => { const light = ([x, y]: P) => ink([[x, y], [x, y + 5 * k]], 1.6 * k) + lit(shape('wash paper', ring(x, y + 10 * k, 5.4 * k, 6 * k, 9), true, 5));
    const folk = ([[x, y, a]]: [Frame, string, number], kind: number) => { const at = (t: number, z = 1): At => [x + a * t, y - 3 * k, h * z];
      if (kind === 0) { const [p, q] = [at(0.3), at(0.72, 0.97)]; return rests(p, 1, 'water') + wound(p, 'paper', 0.6, 5.2) + beard(p, 1, 0.8, 'shade', 5) + reach(p, 1, [[1.6, -9.8], [2.6, -6.4], [6.2, -7.4]], 2) + rests(q, -1, 'ochre') + veil(q, 'deeper', 1, -0.6, -15.6) + reach(q, -1, [[1.6, -9.8], [2.6, -6.4], [6.2, -7.4]], 2); }
      if (kind === 1) { const p = at(0.44, 1.04); const g = on(p); return rests(p, 1, 'deeper') + wound(p, 'ochre', 0.8, 5.2) + sleeve(p, 1, [[1.6, -9.8], [3.6, -6.8], [6.6, -9.4]]) + lit(slab(g([[5.6, -15], [9.6, -13.6], [8.2, -7.6], [4.4, -9]]), 'paper', 1.7) + folds([g([[6.2, -13.4], [8.6, -12.6]]), g([[5.9, -11.9], [8.3, -11.1]]), g([[5.6, -10.4], [7.8, -9.6]])], 1.4)) + blot(g(ring(6, -8.9, 1.1, 1, 8))); }
      const [p, q, r, s] = [at(0.14), at(0.87, 0.98), at(0.415, 0.7), at(0.61, 0.6)]; return rests(p, 1, 'glow') + veil(p, 'water', -1, 0.6, -15.6) + rests(q, -1, 'water') + wound(q, 'ochre', -0.5, 5.2) + beard(q, -1, 0.8, 'shade', 5) + reach(q, -1, [[1.6, -9.8], [2.4, -6], [5.4, -6.4]], 2) + front(r, 'ochre') + front(s, 'paper') + reach(p, 1, [[1.6, -9.8], [2.4, -6], [5.4, -6.4]], 2); };
    return [flat('night', ...X, -140, hills[0][1] + 40), sky(...X, hills[0][1] - 30 * k, n, k, () => false), far('deeper', hills, bottom), level('deep', X, ground, bottom),
      ...homes.map((o, i) => { const [[x, y, a, b], cls, door] = o; const [dw, dh] = [24 * k, 46 * k]; const base = y + b; return folk(o, i) + slab(box(x, base, a, b), cls, 1.9) + slab(box(x - 5 * k, y + 9 * k, a + 10 * k, 13 * k), 'shade', 1.9) + slab(box(x + a * door, base, dw, dh), 'deeper', 1.8) + lit(slab(box(x + a * (1 - door) - 14 * k, base - 24 * k, 20 * k, 20 * k), 'paper', 1.8)); }),
      ...cords.map((o) => thread(o, { w, taper: 0 })), ...cords.flatMap((o) => curve(o, false, 4).filter((_, i, all) => [0.25, 0.5, 0.75].some((t) => Math.round(t * (all.length - 1)) === i)).map(light)),
      ...cords.flatMap((o) => [o[0], o[o.length - 1]]).filter(([x], i, all) => x > X[0] + 40 && x < X[1] - 40 && all.findIndex((p) => p[0] === x) === i).map(([x, y]) => blot(ring(x, y, w * 0.9, w * 0.9, 8)))].join(''); };
  return {
    ref: '1 Corinthians 7:7',
    wide: draw(WIDE_X, [[-130, 136], [-20, 112], [90, 128], [210, 104], [330, 124], [520, 106]], 289, [[[2, 178, 118, 100], 'glow', 0.16], [[138, 192, 104, 86], 'paper', 0.2], [[260, 172, 128, 106], 'ochre', 0.62]], [[[-130, 44], [-60, 66], [-4, 48]], [[-4, 48], [60, 72], [128, 60]], [[128, 60], [190, 84], [252, 52]], [[252, 52], [324, 68], [398, 44]], [[398, 44], [460, 64], [520, 42]]], 270, 26, 1, 98, 4),
    tall: draw(TALL_X, [[-150, 300], [-20, 262], [90, 286], [210, 250], [330, 280], [600, 254]], 689, [[[14, 330, 196, 340], 'glow', 0.16], [[248, 430, 176, 240], 'paper', 0.2], [[60, 566, 226, 108], 'ochre', 0.62]], [[[-150, 130], [-60, 166], [8, 142]], [[8, 142], [120, 174], [226, 178]], [[226, 178], [330, 260], [436, 238]], [[436, 238], [510, 270], [600, 240]]], 640, 32, 1.6, 150, 6),
  };
};

// ---------- Deuteronomy 6:7, "when you sit in your house": in the morning a parent and a child sit on the bench under the window, there is a bird on the sill, the child tells something, and the parent listens; the thread is the border of the cloth on the bench ----------
const onTheBench = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Frame, light: Spot, hills: P[], bench: Frame, parent: At, child: At, bird: Spot, pot: Spot, k: number, w: number) => { const [x, y, a, b] = win; const [bx, by, ba, bb] = bench; const g = on(child, -1); const q = thing(bird);
    const clip = (o: P[]) => o.filter(([p]) => p >= x && p <= x + a);
    return [flat('glow', ...X, -140, floor + 4), level('shade', X, floor, bottom), flat('day', x, x + a, y - b, y), sun(...light), shape('wash water', [...clip(curve(hills, false, 4)), [x + a, y], [x, y]], false), ink(clip(curve(hills, false, 8)), 1.5),
      ...[-1, 1].map((d) => { const u = d < 0 ? x : x + a; return slab([[u, y], [u, y - b], [u + d * 30 * k, y - b - 8 * k], [u + d * 30 * k, y + 8 * k]], 'ochre', 1.9) + folds([[[u + d * 15 * k, y + 1], [u + d * 15 * k, y - b - 1]]], 1.4); }), slab(box(x - 8 * k, y + 9 * k, a + 16 * k, 9 * k), 'paper', 1.9), ink([[x, y - b], [x + a, y - b]], 2.4 * k),
      // The bird on the sill.
      strokes([q([[-2, -8], [-2, 0]]), q([[4, -8], [4, 0]])], 1.8 * k), soft(q([[-30, -8], [-16, -14], [-8, -22], [2, -28], [8, -36], [17, -36], [21, -30], [18, -20], [12, -10], [0, -6], [-12, -7]]), 'ochre', 1.9, 5), soft(q([[-18, -13], [-6, -21], [4, -19], [-2, -11]]), 'shade', 1.6, 5), blot(q([[20, -33], [28, -30], [20, -28]]), false), blot(q(ring(14.6, -31, 1.7, 1.7, 7))),
      slab(box(bx + ba * 0.06, by, ba * 0.07, bb), 'ochre', 1.9), slab(box(bx + ba * 0.87, by, ba * 0.07, bb), 'ochre', 1.9), slab(box(bx, by - bb + 9 * k, ba, 10 * k), 'ochre', 2),
      soft([...corner(bx + ba * 0.1, by - bb - 1), [bx + ba * 0.5, by - bb - 2], ...corner(bx + ba * 0.9, by - bb - 1), ...corner(bx + ba * 0.9, by - bb + 24 * k), [bx + ba * 0.5, by - bb + 26 * k], ...corner(bx + ba * 0.1, by - bb + 24 * k)], 'paper', 1.9, 8), thread([[bx + ba * 0.1, by - bb + 19 * k], [bx + ba * 0.5, by - bb + 21 * k], [bx + ba * 0.9, by - bb + 19 * k]], { w, taper: 0 }),
      sits(parent, 1, 'deeper'), wound(parent, 'paper', 0.8), hand(parent, 1, [[2.2, -13.8], [4.2, -10.4], [6.8, -9.8]], 0),
      soft(g([[-4.2, -7], [-4.4, -12], [-3.2, -16.4], [-0.6, -17.8], [2.4, -16.4], [3.4, -11.4], [8.2, -10], [9.2, -7], [8.8, -2.6], [5.4, -2.6], [4.8, -6], [-1, -6.4]]), 'water', 2), blot(g([[5.8, -3], [5.6, -0.6], [6.2, 0.4], [9.8, 0.4], [10, -0.4], [8.2, -1.2], [8, -3]])), face(child, -0.7, -21), hand(child, -1, [[2.4, -14], [5.2, -12.6], [8.6, -15]], 0), hand(child, -1, [[1.4, -13.6], [2.4, -9.6], [5, -9.8]], 0),
      jar(...pot, 'deeper')].join(''); };
  return {
    ref: 'Deuteronomy 6:7',
    wide: draw(WIDE_X, 226, 289, [128, 132, 134, 104], [226, 66, 18], [[100, 108], [150, 92], [200, 104], [250, 88], [290, 100]], [44, 270, 300, 48], [104, 272, 168], [292, 266, 122], [190, 124, 1.06], [374, 272, 0.9], 1, 4.6),
    tall: draw(TALL_X, 540, 689, [126, 370, 196, 210], [262, 236, 32], [[90, 320], [160, 294], [230, 316], [300, 288], [360, 310]], [28, 644, 390, 76], [106, 648, 262], [350, 638, 188], [218, 360, 1.5], [430, 660, 1.2], 1.6, 7),
  };
};

// ---------- John 19:27, "the disciple took her to his own home": in the evening the mother of Jesus, now old, sits at the disciple's table, and he pours for her; there are two bowls and one lamp; the thread is the border of her shawl ----------
const atHisTable = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Frame, table: Frame, mother: At, son: At, jug: [number, number, number, number], cup: Spot, bowls: Spot[], loaf: Spot, light: Spot, k: number, w: number) => { const [tx, ty, ta, tb] = table; const [wx, wy, wa, wb] = win; const g = on(mother, 1); const j = thing([jug[0], jug[1], jug[2]], jug[3]); const c = thing(cup); const l = thing(loaf); const s = jug[2];
    return [flat('glow', ...X, -140, floor + 4), level('ochre', X, floor, bottom), flat('night', wx, wx + wa, wy - wb, wy), lit(Array.from({ length: 9 }, (_, i): Spot => [wx + wa * (0.1 + 0.8 * ((i * 0.618 + 0.2) % 1)), wy - wb * (0.12 + 0.78 * rnd(i + 9)), (1.5 + rnd(i) * 1.2) * k]).map(([x, y, r]) => shape('wash paper', ring(x, y, r, r, 6))).join('')), slab(box(wx - 4 * k, wy - wb + 1, wa + 8 * k, 6 * k), 'shade', 1.8), slab(box(wx - 6 * k, wy + 8 * k, wa + 12 * k, 8 * k), 'shade', 1.8), ink([[wx, wy], [wx, wy - wb]], 2 * k), ink([[wx + wa, wy], [wx + wa, wy - wb]], 2 * k),
      // Her chair with a high back, and her stick against the wall.
      limb(g([[-11.4, 0], [-8.6, -18]]), 2.6 * k, 2.6 * k, 'shade', 1.6), ink(g([[-8.7, -18], [-8.4, -19.8], [-6.8, -19.6]]), 3 * k), slab(g([[-6.6, 0], [-7, -17], [-4.8, -17], [-4.6, 0]]), 'ochre', 1.9), slab(g([[-6, 0], [-6, -5.8], [5, -5.8], [5, 0]]), 'ochre', 1.9), bent(mother, 1, 'water'), veil(mother, 'paper', -1, 1.8, -19.4),
      soft(g([[-5, -7.4], [-5, -12.6], [-3.6, -16.6], [-0.6, -17.4], [2.2, -16], [3, -13], [1, -10.4], [-1.4, -7.6]]), 'deeper', 1.9, 6), thread(g([[2.8, -13.6], [0.8, -10.2], [-1.6, -7.4], [-4.8, -7]]), { w, taper: 0 }), hand(mother, 1, [[3, -13], [5.2, -9.8], [7.8, -10.8]], 0),
      stands(son, 'deeper', -0.6), wound(son, 'ochre', -0.8), beard(son, -1, 0.9), '',
      // The jug tips, and water runs into her cup.
      sleeve(son, -1, [[1.4, -15.2], [4.6, -13.8], [7.4, -15.4]], 1.9), sleeve(son, -1, [[2.6, -14.2], [4.8, -10.8], [7, -11.6]], 2),
      soft([...[-2.4, 2.4].map((u): P => [j([[-17, -53]])[0][0] + u * k, j([[-17, -53]])[0][1] - 3 * k]), ...[2, -2].map((u): P => [c([[0, 0]])[0][0] + u * k, c([[0, -14]])[0][1]])], 'deep', 1.5, 6), strokes([j([[9, -48], [27, -44], [17, -18]])], 4 * Math.sqrt(s)), soft(j([[-9, 0], [-17, -12], [-18, -28], [-10, -42], ...corner(-19, -55), ...corner(9, -55), [8, -44], [17, -28], [16, -12], [9, 0]]), 'paper', 2 * Math.sqrt(s) + 0.4, 5), blot(on(son, -1)(ring(7.6, -11.6, 1.7, 1.4, 9))), blot(on(son, -1)(ring(7.8, -15.5, 1.5, 1.4, 9))),
      slab(box(tx + ta * 0.08, bottom - 14 * k, ta * 0.06, bottom - 14 * k - ty), 'shade', 1.8), slab(box(tx + ta * 0.86, bottom - 14 * k, ta * 0.06, bottom - 14 * k - ty), 'shade', 1.8), slab(box(tx, ty + tb, ta, tb), 'paper', 2),
      soft(c([[-7, 0], [-10, -18], [10, -18], [7, 0]]), 'ochre', 1.8, 4), ...bowls.map((o) => soft(thing(o)([...corner(-19, -16), [-13, -3], [0, 0], [13, -3], ...corner(19, -16), [0, -14]]), 'deeper', 1.9, 5) + strokes([thing(o)([[-5, -22], [-8, -29], [-4, -36]]), thing(o)([[5, -22], [2, -29], [6, -36]])], 1.5 * k)), soft(l([[-20, 0], [-22, -8], [-10, -15], [10, -15], [22, -8], [20, 0], [0, 2]]), 'ochre', 1.9, 5) + folds([-8, 0, 8].map((u) => l([[u - 2, -12], [u + 2, -5]])), 1.5), slab(box(light[0] - 30 * light[2], light[1] + 7 * light[2], 62 * light[2], 7 * light[2]), 'ochre', 1.8), lamp(...light, 'paper')].join(''); };
  return {
    ref: 'John 19:27',
    wide: draw(WIDE_X, 214, 289, [150, 86, 74, 58], [138, 214, 160, 11], [96, 284, 178], [314, 280, 176], [258, 192, 0.86, -66], [212, 214, 0.86], [[168, 214, 0.8], [282, 214, 0.76]], [246, 213, 0.72], [58, 96, 1], 1, 4.6),
    tall: draw(TALL_X, 520, 689, [170, 270, 118, 104], [156, 552, 200, 17], [100, 672, 268], [380, 666, 270], [296, 524, 1.34, -66], [226, 552, 1.2], [[182, 552, 0.96], [332, 552, 1.04]], [276, 551, 1.04], [64, 300, 1.7], 1.6, 7),
  };
};

// ---------- Genesis 33:4: on the open field Esau runs to meet his brother Jacob with open arms, and Jacob comes towards him; Jacob's flocks stand behind; the thread is Esau's belt, whose ends fly out behind him ----------
const esauRuns = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], field: P[], ground: P[], bottom: number, tents: Spot[], flock: [Spot, Side][], esau: At, jacob: At, grass: [number, number][], stones: Spot[], k: number, w: number) => { const e = on(esau, 1); const j = on(jacob, -1); const s = esau[2] / 24;
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('glow', field, bottom), ...tents.map((o) => { const t = thing(o); return slab(t([[-40, 0], [-26, -26], [22, -28], [40, 0]]), 'shade', 1.7) + slab(t([[-8, 0], [-2, -26], [6, 0]]), 'deeper', 1.5); }), far('ochre', ground, bottom), ...flock.map((o) => sheep(...o)), tufts(grass, k), ...stones.map((o) => rock(...o)),
      // Esau runs: one leg far behind, the robe blown back.
      limb(e([[-2, -7], [-6, -4.6], [-10.4, -4.4]]), 3 * s, 1.8 * s, 'glow', 1.6), blot(e([[-10, -5.6], [-12, -4.4], [-12.6, -1.8], [-11.4, -1.8], [-10, -3.4]])), limb(e([[1.6, -7], [5.4, -4.6], [5.6, -0.6]]), 3 * s, 1.8 * s, 'glow', 1.6), blot(e([[4.6, -1.2], [6.4, -1.4], [9.2, -0.4], [9, 0.4], [4.6, 0.4]])),
      soft(e([[-7.4, -5], [-4.6, -11], [-1.4, -16.6], [1.4, -18], [4.6, -16.4], [4.8, -11.4], [5.8, -5], [0, -4.2]]), 'glow', 2, 6), folds([e([[-1, -10], [-4.4, -5.6]]), e([[2, -10], [1.6, -5]])], 1.4), thread(e([[-3.8, -11.4], [0.4, -10.6], [4.8, -11.2]]), { w, taper: 0 }), thread(e([[-3.8, -11.4], [-7.4, -12.4], [-10, -10.6], [-13, -11.6]]), { w: w * 0.9, taper: 0.2 }), thread(e([[-3.8, -11.2], [-6.8, -10.4], [-9.4, -8.4], [-11.6, -8.8]]), { w: w * 0.9, taper: 0.2 }),
      face(esau, 3.4, -20.8), wound(esau, 'deeper', 3.5, -0.2), beard(esau, 1, 4), hand(esau, 1, [[3, -15.4], [6.6, -15.8], [9.6, -17.8]], 0), hand(esau, 1, [[2.6, -14.8], [5.2, -11.4], [8.6, -10.8]], 0),
      strides(jacob, -1, 'water', 0.6), wound(jacob, 'paper', -0.7), beard(jacob, -1, 1), hand(jacob, -1, [[2.6, -14.8], [5.6, -14.4], [8.4, -15.8]], 0), hand(jacob, -1, [[2.4, -14.2], [4.6, -10.2], [7.6, -9.4]], 0), folds([j([[-3.6, -10.6], [0, -10], [4, -10.8]])], 2)].join(''); };
  return {
    ref: 'Genesis 33:4',
    wide: draw(WIDE_X, [196, 48, 20], [[-130, 118], [-20, 94], [90, 112], [210, 90], [330, 108], [520, 88]], [[-130, 152], [100, 146], [300, 152], [520, 144]], [[-130, 206], [100, 200], [300, 206], [520, 198]], 289, [[342, 168, 0.8], [40, 166, 0.5]], [[[366, 198, 0.8], -1], [[326, 184, 0.7], -1], [[356, 226, 0.94], -1], [[212, 184, 0.62], -1], [[176, 178, 0.56], -1], [[374, 262, 1.1], -1]], [92, 270, 144], [286, 270, 142], [[36, 262], [198, 282], [300, 284]], [[60, 282, 0.9]], 1, 5),
    tall: draw(TALL_X, [228, 130, 34], [[-150, 310], [-20, 268], [90, 296], [210, 254], [330, 288], [600, 256]], [[-150, 370], [100, 358], [300, 368], [600, 354]], [[-150, 470], [100, 460], [300, 470], [600, 456]], 689, [[380, 398, 1.3], [60, 392, 0.9]], [[[340, 446, 1.2], -1], [[420, 456, 1.3], -1], [[270, 432, 1], -1], [[372, 498, 1.5], -1], [[436, 520, 1.6], -1], [[34, 450, 1.1], 1], [[90, 438, 1], 1]], [106, 650, 206], [350, 650, 204], [[40, 540], [230, 676], [404, 676], [180, 510]], [[48, 676, 1.4]], 1.6, 7.4),
  };
};

// ---------- Mark 5:19, "Go to your house, to your friends": a man has come over the last hill in the evening, his village lies below by the lake with lit windows and smoke from the hearths, and somebody there is at the door; the thread is the strap of his bag ----------
const goToYourHouse = (): Opening => {
  const draw = (X: Pair, warm: number, light: Spot, hills: P[], lake: number, land: P[], hill: P[], bottom: number, trail: [P[], P[]], homes: [number, number, number, number, string][], smokes: Spot[], folk: Spot[], boats: Spot[], woods: Spot[], man: At, grass: [number, number][], k: number, w: number) => { const g = on(man);
    return [flat('deep', ...X, -140, hills[0][1] + 40), field('glow', [[X[0], warm + 8 * k], [90 * k, warm - 8 * k], [260 * k, warm + 10 * k], [X[1], warm]], hills[0][1] + 40), sun(...light), far('deeper', hills, bottom), level('water', X, lake, bottom), folds(Array.from({ length: 12 }, (_, i): P[] => { const x = X[0] + 30 + i * 52 + rnd(i) * 20; const y = lake + (8 + rnd(i + 4) * 26) * k; return [[x, y], [x + 7 * k, y - 2 * k], [x + 14 * k, y]]; }), 1.4), ...boats.map((o) => soft(thing(o)([...corner(-22, -7), [0, -3], ...corner(22, -8), [14, 3], [-14, 3]]), 'ochre', 1.6, 5) + strokes([thing(o)([[0, -3], [0, -30]])], 1.8)),
      far('ochre', land, bottom), ...woods.map((o, i) => tree(...o, i + 2)), ...homes.map(([x, y, a, b, cls]) => house(x, y, a, b, cls) + slab(box(x + a * 0.14, y, a * 0.22, b * 0.56), 'deeper', 1.5) + lit(slab(box(x + a * 0.56, y - b * 0.34, a * 0.26, b * 0.3), 'paper', 1.6))), ...smokes.map((o) => smoke(...o)), ...folk.map(([x, y, h]) => person(x, y, h)),
      far('water', hill, bottom), path('glow', ...trail), tufts(grass, k),
      // He is seen from behind, with a bag on his hip and a staff.
      strokes([g([[-2, -3], [-2.4, 0.2]]), g([[2, -3], [3.6, 0.6]])], (2 * man[2]) / 24), soft(g([[-5, -1.6], [-4.4, -9], [-3.8, -15.2], [-1.4, -17.6], [1.6, -17.6], [3.8, -15.2], [4.4, -9], [5.2, -1.8], [0, -0.8]]), 'paper', 2.1, 7), folds([g([[-1.8, -8], [-2.4, -2]]), g([[1.6, -8], [2, -2]])], 1.5), face(man, 0.1, -20.6), soft(g([[-3.3, -19.4], [-3.7, -22.4], [-1.9, -24.6], [0.4, -25.1], [2.6, -24.4], [3.8, -22.2], [3.5, -19.4], [0, -18.4]]), 'deeper', 1.8, 6), folds([g([[-3, -21.4], [0.4, -20.2], [3.2, -22.4]])], 1.5),
      thread(g([[-3, -16], [0.6, -12], [4, -8]]), { w, taper: 0 }), soft(g([[2.4, -8.6], [6.4, -8.4], [7, -3.6], [2, -3.8]]), 'ochre', 1.9, 6), sleeve(man, -1, [[2.8, -14.6], [5, -11], [7, -11.6]]), strokes([g([[-7.4, -18], [-7.2, 0.4]])], 3.6 * k), blot(g(ring(-7.3, -11.8, 1.3, 1.3, 9))), sleeve(man, 1, [[2.8, -14.6], [5, -11.4], [5, -8.6]])].join(''); };
  return {
    ref: 'Mark 5:19',
    wide: draw(WIDE_X, 40, [70, 76, 15], [[-130, 92], [-20, 74], [60, 90], [160, 66], [270, 84], [400, 64], [520, 80]], 108, [[-130, 176], [40, 168], [170, 152], [260, 136], [380, 130], [520, 134]], [[-130, 214], [0, 206], [110, 214], [220, 234], [330, 252], [520, 262]], 289, [[[70, 300], [96, 262], [140, 232], [190, 216], [226, 198], [232, 182]], [[168, 300], [180, 274], [204, 246], [236, 226], [250, 204], [246, 182]]], [[288, 158, 40, 30, 'paper'], [342, 164, 46, 34, 'glow'], [212, 182, 56, 42, 'paper'], [284, 200, 62, 46, 'glow']], [[250, 138, 0.62], [330, 150, 0.72]], [[262, 186, 22], [274, 190, 17]], [[96, 130, 0.7], [44, 144, 0.9]], [[368, 238, 0.5], [196, 178, 0.36]], [112, 280, 172], [[22, 262], [270, 272], [350, 280]], 1, 5.4),
    tall: draw(TALL_X, 150, [84, 206, 25], [[-150, 250], [-20, 214], [70, 244], [180, 196], [300, 228], [450, 192], [600, 220]], 280, [[-150, 420], [40, 404], [190, 376], [290, 350], [420, 340], [600, 344]], [[-150, 520], [0, 504], [120, 512], [240, 544], [350, 574], [600, 600]], 689, [[[70, 720], [110, 640], [170, 570], [216, 526], [250, 480], [250, 452]], [[214, 720], [230, 660], [262, 596], [286, 548], [284, 492], [270, 452]]], [[316, 390, 58, 44, 'paper'], [388, 400, 70, 52, 'glow'], [214, 452, 82, 62, 'paper'], [322, 486, 92, 70, 'glow']], [[272, 388, 1], [392, 412, 1.1]], [[292, 462, 34], [310, 468, 26]], [[130, 330, 1.2], [50, 366, 1.5]], [[436, 566, 1], [186, 444, 0.6]], [136, 664, 262], [[24, 610], [330, 650], [410, 672]], 1.6, 8.4),
  };
};

// ---------- Psalm 37:6, "your justice as the noon day sun": at noon a balance stands on a stone table in the open and hangs level, with weights in one pan and grain in the other; the thread is the cords of the pans ----------
const levelAtNoon = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], homes: [number, number, number, number, string][], land: P[], bottom: number, top: Frame, scale: Spot, k: number, w: number) => { const g = thing(scale); const s = scale[2]; const q = Math.sqrt(s); const [sx, sy, r] = light; const [tx, ty, ta, tb] = top;
    const pan = (u: number) => [[-34, 0], [34, 0], [0, 0]].map(([v]) => thread(g([[u, -152], [u + v, -52]]), { w: v ? w : w * 0.8, taper: 0 })).join('');
    const bowl = (u: number) => soft(g([...corner(u - 40, -54), [u - 26, -40], [u, -36], [u + 26, -40], ...corner(u + 40, -54), [u, -52]]), 'ochre', 2 * q, 5);
    return [flat('day', ...X, -140, hills[0][1] + 40), strokes(Array.from({ length: 16 }, (_, i): P[] => { const a = (i / 16) * Math.PI * 2 + 0.1; return [[sx + Math.cos(a) * r * 1.3, sy + Math.sin(a) * r * 1.3], [sx + Math.cos(a) * r * (i % 2 ? 1.62 : 1.86), sy + Math.sin(a) * r * (i % 2 ? 1.62 : 1.86)]]; }), 2.4 * k, 'wash ochre'), sun(...light), ink(ring(sx, sy, r, r, 18), { w: 1.6, closed: true }), far('water', hills, bottom), ...homes.map((o) => house(...o)), far('glow', land, bottom),
      slab(box(tx + ta * 0.08, bottom - 8 * k, ta * 0.84, bottom - 8 * k - ty), 'shade', 1.9), folds([0.24, 0.5, 0.76].map((t): P[] => [[tx + ta * t, ty + tb + 8 * k], [tx + ta * t + 12 * k, ty + tb + 9 * k]]), 1.4), slab(box(tx, ty + tb, ta, tb), 'paper', 2),
      // The foot, the post and the beam.
      slab(g([[-34, 0], [-28, -9], [28, -9], [34, 0]]), 'deeper', 2 * q), slab(g([[-5, -9], [-4, -150], [4, -150], [5, -9]]), 'deeper', 2 * q), pan(-86), pan(86),
      ...[[-104, -58, 15, 26], [-78, -58, 18, 20], [-90, -76, 11, 17]].map(([a, b, c, d], i) => slab(g(i === 2 ? [[a - c, b + 8], [a - c * 0.8, b - d + 8], [a + c * 0.8, b - d + 8], [a + c, b + 8]] : [[a - c, b + 6], [a - c * 0.8, b - d + 6], [a + c * 0.8, b - d + 6], [a + c, b + 6]]), i === 1 ? 'water' : 'shade', 1.7 * q)),
      soft(g([[54, -52], [60, -64], [74, -76], [86, -82], [98, -76], [112, -64], [118, -52], [86, -48]]), 'glow', 1.9 * q, 6), strokes(Array.from({ length: 12 }, (_, i): P[] => { const u = 66 + ((i * 0.618) % 1) * 40; const v = -58 - rnd(i) * (18 - Math.abs(u - 86) * 0.55); return g([[u - 2, v], [u + 2, v - 1.6]]); }), 1.9 * q), bowl(-86), bowl(86),
      limb(g([[-98, -152], [-50, -157], [0, -160], [50, -157], [98, -152]]), 8 * s, 8 * s, 'deeper', 2 * q), ...[-86, 86].map((u) => blot(g(ring(u, -152, 3.6, 3.6, 8)))), soft(g(ring(0, -155, 9, 9, 10)), 'ochre', 1.9 * q, 5)].join(''); };
  return {
    ref: 'Psalm 37:6',
    wide: draw(WIDE_X, [195, 34, 19], [[-130, 178], [-20, 158], [90, 172], [210, 150], [330, 168], [520, 150]], [[14, 206, 40, 30, 'paper'], [342, 204, 46, 34, 'glow']], [[-130, 206], [100, 200], [300, 206], [520, 198]], 289, [72, 236, 246, 14], [195, 237, 0.92], 1, 3.8),
    tall: draw(TALL_X, [225, 150, 40], [[-150, 416], [-20, 380], [90, 402], [210, 366], [330, 396], [600, 368]], [[12, 474, 62, 46, 'paper'], [380, 470, 74, 54, 'glow']], [[-150, 474], [100, 462], [300, 472], [600, 458]], 689, [30, 560, 390, 24], [225, 561, 1.62], 1.6, 6),
  };
};

// ---------- Genesis 35:20: beside the road to Bethlehem stands the stone that Jacob set up for Rachel, with wild flowers round it, and two travellers have stopped there; the thread is the strap of a travelling bag ----------
const theStoneByTheRoad = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], homes: [number, number, number, number, string][], land: P[], bottom: number, trail: [P[], P[]], stem: Spot, stone: Spot, flowers: Spot[], man: At, woman: At, grass: [number, number][], k: number, w: number) => { const g = thing(stone); const s = stone[2]; const m = on(man, -1);
    const bloom = ([x, y, z]: Spot, i: number) => { const h = (15 + rnd(i) * 9) * z; const c: P = [x + (rnd(i + 3) - 0.5) * 7 * z, y - h]; return strokes([[[x, y], c], [[x + z, y - h * 0.3], [x + 6 * z, y - h * 0.62]]], 1.6 * Math.sqrt(z)) + lit(soft(Array.from({ length: 10 }, (_, j): P => { const a = (j / 10) * Math.PI * 2 + rnd(i); const r = (j % 2 ? 3.2 : 6.4) * z; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r]; }), 'paper', 1.4, 4)) + shape('wash ochre', ring(...c, 2 * z, 2 * z, 7)); };
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), ...homes.map((o) => house(...o)), far('ochre', land, bottom), path('glow', ...trail), tree(...stem, 4), tufts(grass, k),
      soft(g([[-44, 3], [-46, -34], [-39, -78], [-41, -106], ...corner(-24, -130), [0, -124], ...corner(24, -112), [33, -84], [40, -44], [45, 3], [0, 7]]), 'shade', 2.2 * Math.sqrt(s), 7), folds([[[-22, -104], [-12, -112]], [[2, -88], [13, -92]], [[-27, -62], [-20, -74]], [[12, -52], [20, -48]], [[-6, -30], [4, -34]]].map((o) => g(o as P[])), 1.8), folds([g([[-24, -130], [-19, -96], [-26, -54]])], 1.5), ...flowers.map(bloom),
      stands(woman, 'water', -0.3), veil(woman, 'paper', 1, -0.4), sleeve(woman, -1, [[2.6, -14.2], [4.4, -10.8], [1, -9.6]]), blot(on(woman, -1)(ring(1, -9.7, 1.4, 1.2, 8))),
      stands(man, 'deeper', -0.3), wound(man, 'ochre', -0.4), beard(man, -1, 0.8), thread(m([[3, -15.8], [-0.4, -12], [-4, -8]]), { w, taper: 0 }), soft(m([[-2.6, -8.4], [-6.6, -8.2], [-7.2, -3.4], [-2.2, -3.6]]), 'glow', 1.9, 6), strokes([m([[6.6, -18.4], [6.8, 0.2]])], 3.4 * k), reach(man, -1, [[2.6, -14.4], [4.6, -11.2], [6.7, -12.4]], 2.1)].join(''); };
  return {
    ref: 'Genesis 35:20',
    wide: draw(WIDE_X, [300, 46, 19], [[-130, 128], [-20, 108], [90, 122], [220, 98], [330, 116], [520, 98]], [[196, 112, 24, 17, 'paper'], [222, 113, 30, 22, 'glow'], [254, 116, 24, 16, 'paper']], [[-130, 174], [100, 166], [300, 172], [520, 164]], 289, [[[178, 300], [186, 264], [222, 226], [236, 196], [226, 178], [230, 168]], [[402, 300], [350, 264], [280, 226], [256, 196], [238, 178], [238, 168]]], [38, 232, 1.3], [122, 268, 0.98], [[84, 274, 1], [100, 282, 1.1], [120, 284, 1], [142, 283, 1.1], [162, 278, 1], [178, 270, 0.9]], [314, 276, 142], [234, 272, 132], [[24, 274], [366, 224], [186, 212]], 1, 4.6),
    tall: draw(TALL_X, [352, 130, 32], [[-150, 320], [-20, 282], [90, 308], [220, 262], [340, 296], [600, 266]], [[196, 288, 38, 27, 'paper'], [238, 290, 46, 34, 'glow'], [288, 296, 38, 25, 'paper']], [[-150, 400], [100, 388], [300, 398], [600, 384]], 689, [[[176, 720], [196, 630], [246, 540], [268, 466], [252, 420], [260, 390]], [[480, 720], [420, 630], [340, 540], [300, 466], [272, 420], [272, 390]]], [56, 490, 1.9], [116, 640, 1.56], [[52, 652, 1.6], [78, 664, 1.7], [112, 668, 1.6], [146, 666, 1.7], [180, 656, 1.6], [200, 642, 1.4]], [372, 660, 216], [262, 648, 202], [[26, 600], [420, 500], [220, 480]], 1.6, 6.8),
  };
};

// ---------- James 4:13-14, "you don't know what your life will be like tomorrow": a trader with his loaded donkey goes along a road that runs into the morning mist; tree tops and the roofs of a town show above it, and the sun is up; the thread is the rope round the load ----------
const intoTheMist = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], roofs: [number, number, number, number, string][], woods: Spot[], mists: [number, number, number, number, number][][], land: P[], bottom: number, trail: [P[], P[]], ass: Spot, man: At, grass: [number, number][], stones: Spot[], k: number, w: number) => { const g = thing(ass); const m = on(man, 1);
    const strip = ([x, y, l, h, white]: [number, number, number, number, number]) => shape(`wash ${white ? 'paper' : 'shade'}`, [[x, y - h * 0.5], [x + h * 0.7, y - h * 0.94], [x + l * 0.3, y - h * (0.9 + rnd(x) * 0.3)], [x + l * 0.66, y - h * (0.8 + rnd(y) * 0.3)], [x + l - h * 0.7, y - h * 0.92], [x + l, y - h * 0.45], [x + l - h * 0.6, y - h * 0.04], [x + l * 0.5, y], [x + h * 0.6, y - h * 0.02]], true, 7);
    const mist = (all: [number, number, number, number, number][]) => lit(all.map(strip).join(''));
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), mist(mists[0]), ...roofs.map((o) => house(...o)), ...woods.map((o, i) => tree(...o, i + 2)), mist(mists[1]), far('ochre', land, bottom), path('glow', ...trail), mist(mists[2]), tufts(grass, k), ...stones.map((o) => rock(...o)),
      beast(...ass), ...[-1, 1].map((d) => soft(g([[-12 + d * 17, -78], [-26 + d * 17, -66], [-28 + d * 15, -44], [-12 + d * 15, -38], [2 + d * 15, -44], [1 + d * 17, -66]]), d < 0 ? 'paper' : 'glow', 1.9, 6)), thread(g([[-46, -56], [-29, -54], [-12, -58], [5, -54], [21, -56]]), { w, taper: 0 }), thread(g([[-12, -80], [-11, -60], [-13, -40]]), { w, taper: 0 }),
      strides(man, 1, 'deeper', 0.8), wound(man, 'paper', 1), hand(man, 1, [[2.6, -14.4], [4.8, -11.2], [7, -12.4]], 0), strokes([m([[7.8, -19], [8.2, 0.4]])], 3.6 * k), ink([...g([[60, -72]]), ...m([[-7, -8.4], [-4.4, -9.6]])], 2.2 * k), sleeve(man, -1, [[2, -14.4], [3.4, -11.6], [4.4, -9.6]])].join(''); };
  return {
    ref: 'James 4:13-14',
    wide: draw(WIDE_X, [268, 54, 22], [[-130, 116], [-20, 92], [90, 110], [210, 82], [330, 104], [520, 84]], [[300, 164, 36, 40, 'paper'], [338, 168, 44, 52, 'glow'], [384, 166, 40, 38, 'paper']], [[250, 188, 0.62], [16, 172, 0.6]], [[[-130, 136, 190, 13, 1], [40, 128, 170, 11, 0], [232, 134, 300, 14, 1]], [[-130, 176, 220, 17, 0], [60, 184, 190, 15, 1], [226, 176, 300, 18, 1], [150, 201, 380, 20, 0], [-90, 204, 160, 14, 1]], [[262, 226, 270, 19, 1], [296, 246, 240, 15, 0], [330, 208, 200, 16, 1]]], [[-130, 206], [100, 200], [240, 202], [390, 196], [520, 198]], 289, [[[-130, 262], [40, 252], [180, 236], [300, 216], [420, 206]], [[-130, 296], [60, 288], [220, 268], [340, 236], [440, 216]]], [78, 276, 0.96], [180, 274, 126], [[20, 232], [330, 276], [270, 282]], [[352, 276, 0.8]], 1, 4.4),
    tall: draw(TALL_X, [316, 150, 36], [[-150, 330], [-20, 284], [90, 316], [210, 264], [330, 304], [600, 270]], [[312, 402, 54, 60, 'paper'], [368, 406, 66, 78, 'glow'], [436, 402, 60, 56, 'paper']], [[250, 440, 1], [40, 424, 1]], [[[-150, 350, 260, 22, 1], [60, 336, 220, 18, 0], [250, 350, 360, 24, 1]], [[-150, 416, 290, 28, 0], [40, 436, 250, 26, 1], [230, 420, 380, 30, 1], [170, 466, 440, 34, 0], [-110, 470, 230, 24, 1]], [[262, 514, 350, 34, 1], [330, 552, 280, 28, 0], [350, 482, 260, 28, 1]]], [[-150, 470], [100, 458], [260, 462], [420, 450], [600, 454]], 689, [[[-150, 620], [50, 600], [210, 566], [340, 520], [500, 486]], [[-150, 690], [80, 672], [260, 628], [400, 560], [520, 506]]], [104, 652, 1.3], [246, 646, 182], [[30, 540], [390, 650], [330, 674]], [[416, 676, 1.4]], 1.6, 6),
  };
};

// ---------- John 21:12-13: in the morning seven friends sit on the shore round a fire of coals, with a fish on it and bread beside it; the boat is drawn up and the lake is still; the thread is the glow of the coals ----------
const roundTheFire = (): Opening => {
  const fish = ([x, y, s]: Spot) => { const put = thing([x, y, s]); return soft(put([[-22, -1], [-31, -8], [-33, 0], [-31, 8], [-22, 1], [-8, 8], [10, 7], [24, 0], [10, -8], [-8, -8]]), 'water', 1.7, 5) + blot(put(ring(16, -1.4, 1.7, 1.7, 7))); };
  const draw = (X: Pair, light: Spot, hills: P[], lake: number, shore: P[], bottom: number, craft: Spot, rear: [At, string, string, number][], sides: [At, Side, string, string, number][], fire: Spot, bread: Spot, k: number) => { const b = thing(craft); const f = thing(fire); const q = Math.sqrt(craft[2]); const n = thing(bread);
    return [flat('glow', ...X, -140, lake + 4), sun(...light), far('deep', hills, lake + 10), level('water', X, lake, bottom), folds(Array.from({ length: 7 }, (_, i): P[] => { const x = X[0] + 20 + i * 95 + rnd(i) * 18; const y = lake + (9 + rnd(i + 4) * 34) * k; return [[x, y], [x + 8 * k, y - 2 * k], [x + 16 * k, y]]; }), 1.4), far('ochre', shore, bottom),
      strokes([b([[4, -10], [4, -104]])], 4.4 * q), limb(b([[-26, -92], [4, -96], [36, -90]]), 8 * craft[2], 8 * craft[2], 'paper', 1.7), soft(b([...corner(-74, -28), [-50, -17], [0, -13], [50, -17], ...corner(76, -30), [62, -4], [40, 6], [-38, 6], [-60, -4]]), 'shade', 2 * q, 6), folds([b([[-64, -14], [0, -4], [66, -15]])], 1.5),
      ...rear.map(([a, robe, cloth, c]) => `<g data-c="friend">${front(a, robe) + wound(a, cloth, 0, 5) + (c ? soft(on(a)([[-2.4, -14.6], [0, -13.8], [2.4, -14.6], [2.2, -12], [0, -10], [-2.2, -12]]), 'shade', 1.6, 8) : '') + sleeve(a, 1, [[2.8, -9.6], [4.8, -6.4], [1, -5]], 2) + sleeve(a, -1, [[2.8, -9.6], [4.8, -6.4], [1, -5]], 2)}</g>`),
      ...[[-20, 0], [-7, 2], [7, 2], [20, 0], [-13, -5], [0, -4], [13, -5]].map(([u, v], i) => shape(i % 3 ? 'ink' : 'thread', f(ring(u, v, 8, 5, 7)), true, 5)), ...[[-15, 0.8], [15, 0.8], [0, 1.05]].map(([u, z]) => soft(f(([[0, -22], [5, -10], [3.4, -1], [-3.4, -1], [-5, -9]] as P[]).map(([a, b]): P => [u + a * z, -6 + b * z])), 'paper', 1.5, 5)), strokes([f([[-42, -26], [42, -26]])], 2.6 * Math.sqrt(fire[2])), fish([...f([[4, -31]])[0], 1.05 * fire[2]]), ...[-33, 33].map((u) => rock(...f([[u, 7]])[0], 0.8 * fire[2])),
      ...[[-12, 0], [12, 0], [0, -9]].map(([u, v]) => soft(n([[u - 13, v], [u - 12, v - 7], [u, v - 11], [u + 12, v - 7], [u + 13, v], [u, v + 2]]), 'glow', 1.7, 9)),
      ...sides.map(([a, d, robe, cloth, c]) => `<g data-c="friend">${rests(a, d, robe) + wound(a, cloth, 0.6 * d, 5.2) + (c ? beard(a, d, 0.8, 'shade', 5) : '') + (c === 2 ? hand(a, d, [[1.6, -9.8], [3.6, -7.2], [6.8, -9.6]]) : reach(a, d, [[1.6, -9.8], [3, -6.6], [6.4, -7.8]], 2))}</g>`)].join(''); };
  return {
    ref: 'John 21:12-13',
    wide: draw(WIDE_X, [62, 58, 19], [[-130, 82], [-30, 60], [60, 80], [160, 56], [280, 76], [400, 54], [520, 72]], 92, [[-130, 160], [60, 156], [210, 162], [380, 150], [520, 154]], 289, [318, 164, 0.8], [[[134, 222, 104], 'water', 'paper', 1], [[194, 216, 104], 'glow', 'deeper', 0], [[254, 222, 104], 'deeper', 'ochre', 1]], [[[62, 240, 108], 1, 'glow', 'ochre', 1], [[326, 240, 108], -1, 'paper', 'water', 1], [[82, 284, 114], 1, 'deeper', 'paper', 2], [[306, 284, 114], -1, 'water', 'ochre', 0]], [182, 274, 0.98], [242, 284, 0.8], 1),
    tall: draw(TALL_X, [92, 176, 32], [[-150, 260], [-30, 222], [70, 256], [180, 214], [300, 246], [450, 208], [600, 238]], 280, [[-150, 400], [80, 392], [240, 404], [440, 384], [600, 390]], 689, [344, 412, 1.3], [[[142, 540, 158], 'water', 'paper', 1], [[226, 526, 158], 'glow', 'deeper', 0], [[310, 540, 158], 'deeper', 'ochre', 1]], [[[58, 594, 166], 1, 'glow', 'ochre', 1], [[394, 594, 166], -1, 'paper', 'water', 1], [[72, 676, 178], 1, 'deeper', 'paper', 2], [[380, 676, 178], -1, 'water', 'ochre', 0]], [210, 648, 1.5], [290, 672, 1.1], 1.6),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/61-dating': youGoFirst,
  'new/31-marriage-family-and-singleness': threeRoofs,
  'new/99-being-a-parent': onTheBench,
  'new/58-honouring-parents': atHisTable,
  'new/126-brothers-and-sisters': esauRuns,
  'new/148-only-believer-at-home': goToYourHouse,
  'new/87-treated-unfairly': levelAtNoon,
  'new/35-honouring-ancestors': theStoneByTheRoad,
  'new/67-fortune-and-luck': intoTheMist,
  'new/149-regret': roundTheFire,
};
/** Ten pictures of the unit "living-people" for new believers, by lesson id. */
export const NEW_HOME = slimmed(DRAWN);

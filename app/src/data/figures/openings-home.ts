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
  return sleeve(a, dir, pts, w) + blot(on(a, dir)(move(turn(PALM.map(([u, v]): P => [u, v * thumb]), (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + bend), ...q)), true, 3); };
/** A board or a pole: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 6); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; }); const o = [...side(1), ...side(-1).reverse()]; return shape(`wash ${cls}`, o, false) + ink([...o, o[0]], { w, step: 9, taper: 0.1 }); };
/** A short beard on a face at (u, -20.6), turned to the side dir. */
const beard = (a: At, dir: Side, u: number, cls = 'shade', v = 0) => soft(on(a, dir)(([[u - 2.4, -19.6], [u, -18.9], [u + 2.6, -20], [u + 2.9, -17.6], [u + 1.7, -15.6], [u - 0.4, -15.8], [u - 2, -17.4]] as P[]).map(([p, q]): P => [p, q + v])), cls, 1.6, 6);
/** Somebody who sits, seen from the side, with the head bent a little forward. */
const bent = (a: At, dir: Side, cls: string) => { const put = on(a, dir); return soft(put([[-4.6, -6], [-4.6, -12], [-3.4, -16.4], [-0.4, -17.6], [2.6, -16], [3.4, -11.4], [8.6, -9.4], [9.8, -6], [9.6, 0], [5.4, 0.2], [4.8, -4.6], [-1, -4.6]]), cls, 2) + folds([put([[3, -10.6], [-0.6, -7.4]]), put([[7.6, -7.4], [7.4, -1]])], 1.3) + face(a, 2 * dir, -19.4); };
/** Somebody who sits on the ground and is seen from the front. */
const front = (a: At, cls: string) => { const put = on(a); return soft(put([[-7.6, 0], [-7.8, -3.4], [-4.6, -5.6], [-3.6, -10], [-1.4, -12.6], [1.4, -12.6], [3.6, -10], [4.6, -5.6], [7.8, -3.4], [7.6, 0], [0, 0.8]]), cls, 2, 12) + folds([put([[-4.4, -4.4], [0, -2.6], [4.4, -4.4]])], 1.3) + face(a, 0, -15.6); };
/** A sheep that faces right (dir 1) or left, about 45 units long. */
const sheep = ([x, y, s]: Spot, dir: Side, cls = 'paper') => { const put = thing([x, y, s], 0, dir); return strokes([-12, -6, 6, 11].map((u) => put([[u, -9], [u, 0]])), 2.8 * Math.sqrt(s)) + lit(soft(put([[-18, -9], [-20, -17], [-14, -24], [-5, -25], [3, -27], [12, -23], [16, -16], [13, -8], [0, -6]]), cls, 1.7, 7) + folds([[-11, -18], [-2, -20], [6, -17], [-6, -12], [3, -12]].map(([a, b]) => put([[a, b], [a - 2.4, b + 1.4], [a - 1, b + 3.4]])), 1.3)) + blot(put([[10, -24], [16, -30], [24, -24], [25, -18], [20, -15], [13, -18]])) + blot(put([[14, -27], [8, -26], [7, -22], [12, -22]])); };
/** Soft bands of smoke from a hearth. */
const smoke = (x: number, y: number, s: number) => strokes([move([[0, 0], [-5, -12], [4, -24], [-3, -38], [5, -50]], x, y, s)], 2 * Math.sqrt(s));

// ---------- Romans 12:10, "in honor preferring one another": two people meet at the two ends of a footbridge over a brook, and each holds out a hand to let the other go first; the thread is the hand rope on both sides of the bridge ----------
const youGoFirst = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], land: number, bottom: number, brook: [P[], P[]], stems: Spot[], deck: [number, number, number, number], one: At, two: At, grass: [number, number][], stones: Spot[], k: number, w: number) => { const [x0, x1, y, rise] = deck; const m = (x0 + x1) / 2; const up = (x: number) => y - rise * (1 - ((x - m) / ((x1 - x0) / 2)) ** 2); const posts = [0.03, 0.34, 0.66, 0.97].map((t) => x0 + (x1 - x0) * t); const tall = 31 * k; const rope = (dx: number, dy: number, low: number) => posts.slice(1).map((x, i) => { const p = posts[i]; return thread([[p + dx, up(p) - tall + 5 * k + dy], [(p + x) / 2 + dx, (up(p) + up(x)) / 2 - tall + low * k + dy], [x + dx, up(x) - tall + 5 * k + dy]], { w: dy ? w * 0.7 : w, taper: 0 }); });
    const run = Array.from({ length: 13 }, (_, i) => x0 + ((x1 - x0) * i) / 12);
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('glow', [[X[0], land + 3], [m, land], [X[1], land + 2]], bottom), ...stems.map((o, i) => tree(...o, i + 3)), path('deeper', ...brook),
      folds(Array.from({ length: 12 }, (_, i): P[] => { const t = i / 12; const yy = land + 14 * k + (bottom - land - 24 * k) * t; const [a, b] = brook.map((s) => { const j = s.findIndex((p) => p[1] >= yy); const [p, q] = [s[Math.max(0, j - 1)], s[Math.max(1, j)]]; return p[0] + ((q[0] - p[0]) * (yy - p[1])) / (q[1] - p[1] || 1); }); const c = a + (b - a) * (0.25 + rnd(i) * 0.4); return [[c, yy], [c + 6 * k, yy - 2 * k], [c + 13 * k, yy]]; }), 1.5),
      // The rail on the far side, the deck, and the rail in front.
      ...posts.slice(1, 3).map((x) => slab(box(x - 2 * k, up(x) + 2 * k, 4 * k, tall + 12 * k), 'shade', 1.6)), ...rope(0, -11 * k, 6),
      slab([...run.map((x): P => [x, up(x)]), ...[...run].reverse().map((x): P => [x, up(x) + 11 * k])], 'ochre', 2), strokes(run.slice(1, -1).map((x): P[] => [[x, up(x) + 1], [x, up(x) + 10 * k]]), 1.4),
      stands(one, 'water', 0.2), wound(one, 'paper', 0.5), hand(one, 1, [[2.4, -14], [4.2, -10.4], [7, -10.2]], 0),
      stands(two, 'ochre', -0.2), veil(two, 'deeper', 1, -0.3), hand(two, -1, [[2.4, -14], [4.2, -10.4], [7, -10.2]], 0),
      ...posts.map((x) => slab(box(x - 3 * k, up(x) + 9 * k, 6 * k, tall + 12 * k), 'shade', 1.8)), ...rope(0, 0, 6.5),
      tufts(grass, k), ...stones.map((o) => rock(...o))].join(''); };
  return {
    ref: 'Romans 12:10',
    wide: draw(WIDE_X, [196, 46, 20], [[-130, 118], [-20, 96], [90, 112], [210, 88], [330, 108], [520, 90]], 158, 289, [[[186, 158], [172, 186], [140, 224], [112, 300]], [[204, 158], [214, 186], [244, 224], [282, 300]]], [[24, 176, 0.62], [366, 172, 0.54]], [98, 292, 236, 16], [66, 246, 142], [324, 246, 140], [[22, 272], [350, 276], [18, 216], [374, 220]], [[96, 280, 0.8], [306, 278, 0.9]], 1, 4.6),
    tall: draw(TALL_X, [228, 130, 34], [[-150, 330], [-20, 290], [90, 316], [210, 274], [330, 306], [600, 280]], 396, 689, [[[212, 396], [196, 440], [166, 530], [112, 710]], [[238, 396], [252, 440], [286, 530], [344, 710]]], [[40, 440, 1.3], [418, 430, 1.1]], [118, 336, 560, 24], [76, 580, 232], [374, 580, 228], [[30, 640], [392, 650], [20, 500], [420, 500]], [[92, 660, 1.4], [366, 672, 1.5]], 1.6, 6.8),
  };
};

// ---------- 1 Corinthians 7:7, "each man has his own gift": in the evening people sit on the flat roofs of three houses, two who are married, one who lives alone and talks across to them with a letter on the lap, and a household with children; the thread is one cord with small lamps from roof to roof ----------
const threeRoofs = (): Opening => {
  const draw = (X: Pair, hills: P[], bottom: number, homes: [Frame, string, number][], cords: P[][], ground: number, n: number, k: number, h: number, w: number) => { const light = ([x, y]: P) => ink([[x, y], [x, y + 5 * k]], 1.6 * k) + lit(shape('wash paper', ring(x, y + 10 * k, 5.4 * k, 6 * k, 9), true, 5));
    const folk = ([[x, y, a]]: [Frame, string, number], kind: number) => { const at = (t: number, z = 1): At => [x + a * t, y - 3 * k, h * z];
      if (kind === 0) { const [p, q] = [at(0.24), at(0.66, 0.97)]; return rests(p, 1, 'water') + wound(p, 'paper', 0.6, 5.2) + beard(p, 1, 0.8, 'shade', 5) + reach(p, 1, [[1.6, -9.8], [2.6, -6.4], [6.2, -7.4]], 2) + rests(q, 1, 'ochre') + veil(q, 'deeper', -1, 0.6, -15.6) + hand(q, 1, [[1.6, -9.8], [3.8, -8.4], [6.8, -10.4]]); }
      if (kind === 1) { const p = at(0.6, 1.04); const g = on(p, -1); return rests(p, -1, 'deeper') + wound(p, 'ochre', -0.8, 5.2) + lit(slab(g([[2.6, -10.6], [6.6, -9.6], [5.6, -4.4], [1.8, -5.4]]), 'paper', 1.7) + folds([g([[3.2, -9.2], [5.6, -8.6]]), g([[2.9, -7.8], [5.3, -7.2]])], 1.4)) + hand(p, -1, [[1.6, -10.4], [4.4, -9.6], [7.4, -12]]); }
      const [p, q, r, s] = [at(0.14), at(0.87, 0.98), at(0.415, 0.7), at(0.61, 0.6)]; return rests(p, 1, 'glow') + veil(p, 'water', -1, 0.6, -15.6) + rests(q, -1, 'water') + wound(q, 'ochre', -0.5, 5.2) + beard(q, -1, 0.8, 'shade', 5) + reach(q, -1, [[1.6, -9.8], [2.4, -6], [5.4, -6.4]], 2) + front(r, 'ochre') + front(s, 'paper') + reach(p, 1, [[1.6, -9.8], [2.4, -6], [5.4, -6.4]], 2); };
    return [flat('night', ...X, -140, hills[0][1] + 40), sky(...X, hills[0][1] - 30 * k, n, k, () => false), far('deeper', hills, bottom), level('deep', X, ground, bottom),
      ...homes.map((o, i) => { const [[x, y, a, b], cls, door] = o; const [dw, dh] = [24 * k, 46 * k]; const base = y + b; return folk(o, i) + slab(box(x, base, a, b), cls, 1.9) + slab(box(x - 5 * k, y + 9 * k, a + 10 * k, 13 * k), 'shade', 1.9) + slab(box(x + a * door, base, dw, dh), 'deeper', 1.8) + lit(slab(box(x + a * (1 - door) - 14 * k, base - 24 * k, 20 * k, 20 * k), 'paper', 1.8)); }),
      ...cords.map((o) => thread(o, { w, taper: 0 })), ...cords.flatMap((o) => curve(o, false, 4).filter((_, i, all) => [0.25, 0.5, 0.75].some((t) => Math.round(t * (all.length - 1)) === i)).map(light)),
      ...cords.flatMap((o) => [o[0], o[o.length - 1]]).filter(([x], i, all) => x > X[0] + 40 && x < X[1] - 40 && all.findIndex((p) => p[0] === x) === i).map(([x, y]) => blot(ring(x, y, w * 0.9, w * 0.9, 8)))].join(''); };
  return {
    ref: '1 Corinthians 7:7',
    wide: draw(WIDE_X, [[-130, 136], [-20, 112], [90, 128], [210, 104], [330, 124], [520, 106]], 289, [[[2, 178, 118, 100], 'glow', 0.16], [[138, 192, 104, 86], 'paper', 0.2], [[252, 172, 128, 106], 'ochre', 0.62]], [[[-130, 44], [-60, 66], [-4, 48]], [[-4, 48], [60, 72], [128, 60]], [[128, 60], [190, 84], [252, 52]], [[252, 52], [324, 68], [398, 44]], [[398, 44], [460, 64], [520, 42]]], 270, 26, 1, 98, 4),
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
      sits(parent, 1, 'deeper'), wound(parent, 'paper', 0.8), hand(parent, 1, [[2.2, -13.8], [2.6, -10.8], [4.8, -10.2]], 12),
      soft(g([[-4.2, -7], [-4.4, -12], [-3.2, -16.4], [-0.6, -17.8], [2.4, -16.4], [3.4, -11.4], [8.2, -10], [9.2, -7], [8.8, -2.6], [5.4, -2.6], [4.8, -6], [-1, -6.4]]), 'water', 2), blot(g([[5.8, -3], [5.6, -0.6], [6.2, 0.4], [9.8, 0.4], [10, -0.4], [8.2, -1.2], [8, -3]])), face(child, -0.7, -21), hand(child, -1, [[2.4, -14], [5.2, -12.6], [8.6, -15]], 0), hand(child, -1, [[1.4, -13.6], [2.4, -9.6], [5, -9.8]], 0),
      jar(...pot, 'deeper')].join(''); };
  return {
    ref: 'Deuteronomy 6:7',
    wide: draw(WIDE_X, 226, 289, [128, 132, 134, 104], [226, 66, 18], [[100, 108], [150, 92], [200, 104], [250, 88], [290, 100]], [44, 270, 300, 48], [104, 272, 168], [292, 266, 122], [190, 124, 1.06], [374, 272, 0.9], 1, 4.6),
    tall: draw(TALL_X, 540, 689, [126, 370, 196, 210], [262, 236, 32], [[90, 320], [160, 294], [230, 316], [300, 288], [360, 310]], [28, 644, 390, 76], [106, 648, 262], [350, 638, 188], [218, 360, 1.5], [430, 660, 1.2], 1.6, 7),
  };
};

// ---------- John 19:27, "the disciple took her to his own home": in the evening the mother of Jesus, now old, sits at the disciple's table, and he pours for her; a bowl and a loaf stand in the middle and a lamp burns; the thread is the border of her shawl ----------
const atHisTable = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Frame, table: Frame, mother: At, son: At, jug: [number, number, number, number], cup: Spot, bowls: Spot[], loaf: Spot, light: Spot, k: number, w: number) => { const [tx, ty, ta, tb] = table; const [wx, wy, wa, wb] = win; const g = on(mother, 1); const j = thing([jug[0], jug[1], jug[2]], jug[3]); const c = thing(cup); const l = thing(loaf); const s = jug[2];
    return [flat('glow', ...X, -140, floor + 4), level('ochre', X, floor, bottom), flat('night', wx, wx + wa, wy - wb, wy), lit(Array.from({ length: 9 }, (_, i): Spot => [wx + wa * (0.1 + 0.8 * ((i * 0.618 + 0.2) % 1)), wy - wb * (0.12 + 0.78 * rnd(i + 9)), (1.5 + rnd(i) * 1.2) * k]).map(([x, y, r]) => shape('wash paper', ring(x, y, r, r, 6))).join('')), slab(box(wx - 4 * k, wy - wb + 1, wa + 8 * k, 6 * k), 'shade', 1.8), slab(box(wx - 6 * k, wy + 8 * k, wa + 12 * k, 8 * k), 'shade', 1.8), ink([[wx, wy], [wx, wy - wb]], 2 * k), ink([[wx + wa, wy], [wx + wa, wy - wb]], 2 * k),
      // Her chair with a high back.
      slab(g([[-6.6, 0], [-7, -17], [-4.8, -17], [-4.6, 0]]), 'ochre', 1.9), slab(g([[-6, 0], [-6, -5.8], [5, -5.8], [5, 0]]), 'ochre', 1.9), bent(mother, 1, 'water'), veil(mother, 'paper', -1, 1.8, -19.4),
      soft(g([[-5, -7.4], [-5, -12.6], [-3.6, -16.6], [-0.6, -17.4], [2.2, -16], [3, -13], [1, -10.4], [-1.4, -7.6]]), 'deeper', 1.9, 6), thread(g([[2.8, -13.6], [0.8, -10.2], [-1.6, -7.4], [-4.8, -7]]), { w, taper: 0 }), hand(mother, 1, [[3, -13], [4.4, -9.9], [7, -10.2]], 4),
      stands(son, 'deeper', -0.6), wound(son, 'ochre', -0.8), beard(son, -1, 0.9),
      // The jug tips, and water runs into her cup.
      sleeve(son, -1, [[1.4, -15.2], [4.6, -13.8], [7.4, -15.4]], 1.9), sleeve(son, -1, [[2.6, -14.2], [4.8, -10.8], [7, -11.6]], 2),
      soft([...[-2.4, 2.4].map((u): P => [j([[-17, -53]])[0][0] + u * k, j([[-17, -53]])[0][1] - 3 * k]), ...[2, -2].map((u): P => [c([[0, 0]])[0][0] + u * k, c([[0, -14]])[0][1]])], 'deep', 1.5, 6), strokes([j([[9, -48], [27, -44], [17, -18]])], 4 * Math.sqrt(s)), soft(j([[-9, 0], [-17, -12], [-18, -28], [-10, -42], ...corner(-19, -55), ...corner(9, -55), [8, -44], [17, -28], [16, -12], [9, 0]]), 'paper', 2 * Math.sqrt(s) + 0.4, 5), blot(on(son, -1)(ring(7.6, -11.6, 1.7, 1.4, 9))), blot(on(son, -1)(ring(7.8, -15.5, 1.5, 1.4, 9))),
      slab(box(tx + ta * 0.08, bottom - 14 * k, ta * 0.06, bottom - 14 * k - ty), 'shade', 1.8), slab(box(tx + ta * 0.86, bottom - 14 * k, ta * 0.06, bottom - 14 * k - ty), 'shade', 1.8), slab(box(tx, ty + tb, ta, tb), 'paper', 2),
      soft(c([[-7, 0], [-10, -18], [10, -18], [7, 0]]), 'ochre', 1.8, 4), ...bowls.map((o) => soft(thing(o)([...corner(-19, -16), [-13, -3], [0, 0], [13, -3], ...corner(19, -16), [0, -14]]), 'deeper', 1.9, 5)), soft(l([[-20, 0], [-22, -8], [-10, -15], [10, -15], [22, -8], [20, 0], [0, 2]]), 'ochre', 1.9, 5) + folds([-8, 0, 8].map((u) => l([[u - 2, -12], [u + 2, -5]])), 1.5), slab(box(light[0] - 30 * light[2], light[1] + 7 * light[2], 62 * light[2], 7 * light[2]), 'ochre', 1.8), lamp(...light, 'paper')].join(''); };
  return {
    ref: 'John 19:27',
    wide: draw(WIDE_X, 214, 289, [150, 86, 74, 58], [138, 214, 168, 11], [96, 284, 178], [326, 280, 176], [270, 190, 0.86, -66], [226, 214, 0.86], [[196, 214, 0.86]], [262, 213, 0.8], [58, 96, 1], 1, 4.6),
    tall: draw(TALL_X, 520, 689, [170, 270, 118, 104], [156, 552, 200, 17], [100, 672, 268], [386, 666, 270], [304, 520, 1.34, -66], [238, 552, 1.2], [[200, 552, 1.04]], [296, 551, 1.14], [64, 300, 1.7], 1.6, 7),
  };
};

// ---------- Genesis 33:4: on the open field Esau runs to meet his brother Jacob with open arms, and Jacob stands still with a hand on his chest; Jacob's flocks stand behind; the thread is Esau's belt, whose ends fly out behind him ----------
const esauRuns = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], field: P[], ground: P[], bottom: number, tents: Spot[], flock: [Spot, Side][], esau: At, jacob: At, grass: [number, number][], stones: Spot[], k: number, w: number) => { const e = on(esau, 1); const j = on(jacob, -1); const s = esau[2] / 24;
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('glow', field, bottom), ...tents.map((o) => { const t = thing(o); return slab(t([[-40, 0], [-26, -26], [22, -28], [40, 0]]), 'shade', 1.7) + slab(t([[-8, 0], [-2, -26], [6, 0]]), 'deeper', 1.5); }), far('ochre', ground, bottom), ...flock.map((o) => sheep(...o)), tufts(grass, k), ...stones.map((o) => rock(...o)),
      // Esau runs upright, with both arms wide; Jacob stands still with a hand on his chest.
      limb(e([[-2, -6], [-5, -3.6], [-8.4, -2.6]]), 3 * s, 1.8 * s, 'glow', 1.6), blot(e([[-8, -3.6], [-10, -2.4], [-10.4, 0.2], [-9.2, 0.2], [-7.8, -1.6]])), limb(e([[1.6, -6], [4.6, -4], [5, -0.6]]), 3 * s, 1.8 * s, 'glow', 1.6), blot(e([[4, -1.2], [5.8, -1.4], [8.4, -0.4], [8.2, 0.4], [4, 0.4]])),
      soft(e([[-6.4, -4], [-4.4, -10], [-3.2, -15.2], [-1, -17.6], [1.8, -17.6], [3.8, -15.2], [4.3, -10], [5.4, -4], [0, -3.2]]), 'glow', 2, 6), folds([e([[-1, -9], [-3, -4.6]]), e([[2, -9], [2, -4.2]])], 1.4), thread(e([[-4.3, -10.6], [0, -9.9], [4.2, -10.6]]), { w, taper: 0 }), thread(e([[-4.2, -10.6], [-7, -10.2], [-9.6, -8.4], [-12, -8.8]]), { w: w * 0.9, taper: 0.2 }), thread(e([[-4.2, -10.4], [-6.6, -8.8], [-8.6, -6.6], [-10.6, -6.6]]), { w: w * 0.9, taper: 0.2 }),
      face(esau, 1.2, -20.7), wound(esau, 'deeper', 1.3), beard(esau, 1, 1.8), hand(esau, 1, [[2.8, -14.8], [6, -13], [9, -14.4]], 0), hand(esau, 1, [[-2.4, -14.8], [-5.6, -13.4], [-8.4, -15]], 0, -1),
      stands(jacob, 'water', -0.5), wound(jacob, 'paper', -0.7), beard(jacob, -1, 1), folds([j([[-3.8, -10.4], [0, -9.8], [4, -10.6]])], 2), sleeve(jacob, 1, [[2.8, -14.4], [4.6, -10.8], [4.2, -7.6]]), blot(on(jacob)(ring(4.2, -7, 1.2, 1.5, 9))), hand(jacob, -1, [[2.8, -14.4], [4.8, -11.2], [2.4, -12.4]], 0)].join(''); };
  return {
    ref: 'Genesis 33:4',
    wide: draw(WIDE_X, [196, 48, 20], [[-130, 118], [-20, 94], [90, 112], [210, 90], [330, 108], [520, 88]], [[-130, 152], [100, 146], [300, 152], [520, 144]], [[-130, 206], [100, 200], [300, 206], [520, 198]], 289, [[342, 168, 0.8], [40, 166, 0.5]], [[[366, 198, 0.8], -1], [[326, 184, 0.7], -1], [[356, 226, 0.94], -1], [[222, 186, 0.62], -1], [[374, 262, 1.1], -1]], [118, 270, 148], [284, 272, 146], [[36, 262], [198, 282], [300, 284]], [[24, 282, 0.9]], 1, 5),
    tall: draw(TALL_X, [228, 130, 34], [[-150, 310], [-20, 268], [90, 296], [210, 254], [330, 288], [600, 256]], [[-150, 370], [100, 358], [300, 368], [600, 354]], [[-150, 470], [100, 460], [300, 470], [600, 456]], 689, [[380, 398, 1.3], [60, 392, 0.9]], [[[340, 446, 1.2], -1], [[420, 456, 1.3], -1], [[270, 432, 1], -1], [[372, 498, 1.5], -1], [[436, 520, 1.6], -1], [[34, 450, 1.1], 1], [[90, 438, 1], 1]], [136, 652, 214], [348, 654, 212], [[40, 540], [230, 676], [404, 676], [180, 510]], [[26, 600, 1.2]], 1.6, 7.4),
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
    return [flat('day', ...X, -140, hills[0][1] + 40), ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; const at = (d: number, t: number): P => [sx + Math.cos(a + t) * r * d, sy + Math.sin(a + t) * r * d]; return slab([at(1.24, -0.13), at(i % 2 ? 1.58 : 1.78, 0), at(1.24, 0.13)], 'ochre', 1.5); }), lit(soft(ring(sx, sy, r, r, 18), 'paper', 2)), far('water', hills, bottom), ...homes.map((o) => house(...o)), far('glow', land, bottom),
      slab(box(tx + ta * 0.08, bottom - 8 * k, ta * 0.84, bottom - 8 * k - ty), 'shade', 1.9), folds([0.24, 0.5, 0.76].map((t): P[] => [[tx + ta * t, ty + tb + 8 * k], [tx + ta * t + 12 * k, ty + tb + 9 * k]]), 1.4), slab(box(tx, ty + tb, ta, tb), 'paper', 2),
      // The foot, the post and the beam.
      slab(g([[-34, 0], [-28, -9], [28, -9], [34, 0]]), 'deeper', 2 * q), slab(g([[-5, -9], [-4, -150], [4, -150], [5, -9]]), 'deeper', 2 * q), pan(-86), pan(86),
      ...[[-104, -58, 15, 26], [-78, -58, 18, 20], [-90, -76, 11, 17]].map(([a, b, c, d], i) => slab(g(i === 2 ? [[a - c, b + 8], [a - c * 0.8, b - d + 8], [a + c * 0.8, b - d + 8], [a + c, b + 8]] : [[a - c, b + 6], [a - c * 0.8, b - d + 6], [a + c * 0.8, b - d + 6], [a + c, b + 6]]), i === 1 ? 'water' : 'shade', 1.7 * q)),
      soft(g([[54, -52], [60, -64], [74, -76], [86, -82], [98, -76], [112, -64], [118, -52], [86, -48]]), 'glow', 1.9 * q, 6), strokes(Array.from({ length: 12 }, (_, i): P[] => { const u = 66 + ((i * 0.618) % 1) * 40; const v = -58 - rnd(i) * (18 - Math.abs(u - 86) * 0.55); return g([[u - 2, v], [u + 2, v - 1.6]]); }), 1.9 * q), bowl(-86), bowl(86),
      limb(g([[-98, -152], [-50, -157], [0, -160], [50, -157], [98, -152]]), 8 * s, 8 * s, 'deeper', 2 * q), ...[-86, 86].map((u) => blot(g(ring(u, -152, 3.6, 3.6, 8)))), soft(g(ring(0, -155, 9, 9, 10)), 'ochre', 1.9 * q, 5)].join(''); };
  return {
    ref: 'Psalm 37:6',
    wide: draw(WIDE_X, [195, 50, 28], [[-130, 178], [-20, 158], [90, 172], [210, 150], [330, 168], [520, 150]], [[14, 206, 40, 30, 'paper'], [342, 204, 46, 34, 'glow']], [[-130, 206], [100, 200], [300, 206], [520, 198]], 289, [72, 236, 246, 14], [195, 237, 0.76], 1, 3.8),
    tall: draw(TALL_X, [225, 176, 60], [[-150, 416], [-20, 380], [90, 402], [210, 366], [330, 396], [600, 368]], [[12, 474, 62, 46, 'paper'], [380, 470, 74, 54, 'glow']], [[-150, 474], [100, 462], [300, 472], [600, 458]], 689, [30, 560, 390, 24], [225, 561, 1.36], 1.6, 6),
  };
};

// ---------- Genesis 35:20: beside the road to Bethlehem stands the stone that Jacob set up for Rachel, with grass at its foot, and two travellers have stopped there; the thread is the strap of a travelling bag ----------
const theStoneByTheRoad = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], homes: [number, number, number, number, string][], land: P[], bottom: number, trail: [P[], P[]], stem: Spot, stone: Spot, foot: [number, number][], man: At, woman: At, grass: [number, number][], k: number, w: number) => { const g = thing(stone); const s = stone[2]; const m = on(man, -1);
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), ...homes.map((o) => house(...o)), far('ochre', land, bottom), path('glow', ...trail), tree(...stem, 4), tufts(grass, k),
      soft(g([[-44, 3], [-46, -34], [-39, -78], [-41, -106], ...corner(-24, -130), [0, -124], ...corner(24, -112), [33, -84], [40, -44], [45, 3], [0, 7]]), 'shade', 2.2 * Math.sqrt(s), 7), folds([[[-22, -104], [-12, -112]], [[2, -88], [13, -92]], [[-27, -62], [-20, -74]], [[12, -52], [20, -48]], [[-6, -30], [4, -34]]].map((o) => g(o as P[])), 1.8), folds([g([[-24, -130], [-19, -96], [-26, -54]])], 1.5), tufts(foot, k * 1.15),
      stands(woman, 'water', -0.3), veil(woman, 'paper', 1, -0.4), sleeve(woman, -1, [[2.8, -14.2], [4.3, -10.6], [4, -7.4]]), blot(on(woman, -1)(ring(4, -6.8, 1.2, 1.6, 9))),
      stands(man, 'deeper', -0.3), wound(man, 'ochre', -0.4), beard(man, -1, 0.8), thread(m([[3, -15.8], [-0.4, -12], [-4, -8]]), { w, taper: 0 }), soft(m([[-2.6, -8.4], [-6.6, -8.2], [-7.2, -3.4], [-2.2, -3.6]]), 'glow', 1.9, 6), strokes([m([[6.6, -18.4], [6.8, 0.2]])], 3.4 * k), reach(man, -1, [[2.6, -14.4], [4.6, -11.2], [6.7, -12.4]], 2.1)].join(''); };
  return {
    ref: 'Genesis 35:20',
    wide: draw(WIDE_X, [300, 46, 19], [[-130, 128], [-20, 108], [90, 122], [220, 98], [330, 116], [520, 98]], [[196, 112, 24, 17, 'paper'], [222, 113, 30, 22, 'glow'], [254, 116, 24, 16, 'paper']], [[-130, 174], [100, 166], [300, 172], [520, 164]], 289, [[[178, 300], [186, 264], [222, 226], [236, 196], [226, 178], [230, 168]], [[402, 300], [350, 264], [280, 226], [256, 196], [238, 178], [238, 168]]], [38, 232, 1.3], [122, 268, 0.98], [[80, 274], [112, 279], [160, 276]], [314, 276, 142], [234, 272, 132], [[24, 274], [366, 224], [186, 212]], 1, 4.6),
    tall: draw(TALL_X, [352, 130, 32], [[-150, 320], [-20, 282], [90, 308], [220, 262], [340, 296], [600, 266]], [[196, 288, 38, 27, 'paper'], [238, 290, 46, 34, 'glow'], [288, 296, 38, 25, 'paper']], [[-150, 400], [100, 388], [300, 398], [600, 384]], 689, [[[176, 720], [196, 630], [246, 540], [268, 466], [252, 420], [260, 390]], [[480, 720], [420, 630], [340, 540], [300, 466], [272, 420], [272, 390]]], [56, 490, 1.9], [116, 640, 1.56], [[50, 650], [100, 658], [176, 652]], [372, 660, 216], [262, 648, 202], [[26, 600], [420, 500], [220, 480]], 1.6, 6.8),
  };
};

// ---------- James 4:13-14, "you don't know what your life will be like tomorrow": a trader with his loaded donkey goes along a road that runs into the morning mist; tree tops and the roofs of a town show above it, and the sun is up; the thread is the rope round the load ----------
const intoTheMist = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], roofs: [number, number, number, number, string][], woods: Spot[], mists: [number, number, number, number][][], land: P[], bottom: number, trail: [P[], P[]], ass: Spot, man: At, grass: [number, number][], stones: Spot[], k: number, w: number) => { const g = thing(ass); const m = on(man, 1);
    const mist = (all: [number, number, number, number][]) => all.map(([x, y, l, h]) => { const n = Math.round(l / (60 * k)); const top = Array.from({ length: n + 1 }, (_, i): P => [x + h + ((l - 2 * h) * i) / n, y - h * (0.82 + rnd(i + x) * 0.32)]); const low = Array.from({ length: n + 1 }, (_, i): P => [x + h * 1.4 + ((l - 2.8 * h) * i) / n, y - h * rnd(i + y) * 0.16]).reverse(); return shape('wash mist', [[x, y - h * 0.5], ...top, [x + l, y - h * 0.5], ...low], true, 8); }).join('');
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), mist(mists[0]), ...roofs.map((o) => house(...o)), ...woods.map((o, i) => tree(...o, i + 2)), mist(mists[1]), far('ochre', land, bottom), path('glow', ...trail), mist(mists[2]), tufts(grass, k), ...stones.map((o) => rock(...o)),
      beast(...ass), ...[-1, 1].map((d) => { const u = -12 + d * 17; return soft(g([...corner(u - 15, -36), ...corner(u - 14, -66), [u - 5, -71], ...corner(u - 8, -80), ...corner(u + 8, -80), [u + 5, -71], ...corner(u + 14, -66), ...corner(u + 15, -36), [u, -34]]), d < 0 ? 'paper' : 'glow', 1.9, 6) + strokes([g([[u - 6, -71], [u, -70], [u + 6, -71]])], 2.6 * Math.sqrt(ass[2])); }), thread(g([[-46, -56], [-29, -54], [-12, -58], [5, -54], [21, -56]]), { w, taper: 0 }),
      strides(man, 1, 'deeper', 0.8), wound(man, 'paper', 1), hand(man, 1, [[2.6, -14.4], [4.8, -11.2], [7, -12.4]], 0), strokes([m([[7.8, -19], [8.2, 0.4]])], 3.6 * k), ink([...g([[60, -72]]), ...m([[-7, -8.4], [-4.4, -9.6]])], 2.2 * k), sleeve(man, -1, [[2, -14.4], [3.4, -11.6], [4.4, -9.6]])].join(''); };
  return {
    ref: 'James 4:13-14',
    wide: draw(WIDE_X, [268, 54, 22], [[-130, 116], [-20, 92], [90, 110], [210, 82], [330, 104], [520, 84]], [[300, 164, 36, 40, 'paper'], [338, 168, 44, 52, 'glow'], [384, 166, 40, 38, 'paper']], [[250, 188, 0.62], [16, 172, 0.6]], [[[-170, 140, 350, 17], [150, 126, 420, 12]], [[-170, 200, 760, 36]], [[214, 244, 380, 26], [282, 214, 300, 18]]], [[-130, 206], [100, 200], [240, 202], [390, 196], [520, 198]], 289, [[[-130, 262], [40, 252], [180, 236], [300, 216], [420, 206]], [[-130, 296], [60, 288], [220, 268], [340, 236], [440, 216]]], [78, 276, 0.96], [180, 274, 126], [[20, 232], [330, 276], [270, 282]], [[352, 276, 0.8]], 1, 4.4),
    tall: draw(TALL_X, [316, 150, 36], [[-150, 330], [-20, 284], [90, 316], [210, 264], [330, 304], [600, 270]], [[312, 402, 54, 60, 'paper'], [368, 406, 66, 78, 'glow'], [436, 402, 60, 56, 'paper']], [[250, 440, 1], [40, 424, 1]], [[[-200, 356, 460, 30], [170, 334, 500, 20]], [[-200, 458, 900, 64]], [[262, 552, 400, 42], [324, 490, 320, 30]]], [[-150, 470], [100, 458], [260, 462], [420, 450], [600, 454]], 689, [[[-150, 620], [50, 600], [210, 566], [340, 520], [500, 486]], [[-150, 690], [80, 672], [260, 628], [400, 560], [520, 506]]], [104, 652, 1.3], [246, 646, 182], [[30, 540], [390, 650], [330, 674]], [[416, 676, 1.4]], 1.6, 6),
  };
};

// ---------- John 21:9, "a fire of coals there": in the morning seven friends have come ashore; six sit round a fire on the beach and warm themselves and talk, and the seventh lays the net over the side of the boat; the thread is the glow of the coals ----------
const roundTheFire = (): Opening => {
  type Friend = [At, Side, string, string, number, 'warms' | 'talks' | 'rests'];
  const draw = (X: Pair, light: Spot, hills: P[], lake: number, shore: P[], bottom: number, craft: Spot, netter: At, friends: Friend[], fire: Spot, k: number) => { const b = thing(craft, 0, -1); const f = thing(fire); const q = Math.sqrt(craft[2]); const z = fire[2]; const m = on(netter);
    const mesh = [0, 1, 2, 3].flatMap((i): P[][] => [[b([[-50 + i * 13, -16]])[0], b([[-44 + i * 12, 12]])[0]], [b([[-38 + i * 13, -14]])[0], b([[-56 + i * 13, 11]])[0]]]);
    return [flat('glow', ...X, -140, lake + 4), sun(...light), far('deep', hills, lake + 10), level('water', X, lake, bottom), folds(Array.from({ length: 5 }, (_, i): P[] => { const x = X[0] + 20 + i * 130 + rnd(i) * 18; const y = lake + (9 + rnd(i + 4) * 34) * k; return [[x, y], [x + 8 * k, y - 2 * k], [x + 16 * k, y]]; }), 1.4), far('ochre', shore, bottom),
      // The boat on the beach, with an oar in it and the net over its side.
      soft(b([...corner(-74, -30), [-50, -17], [0, -13], [50, -17], ...corner(76, -32), [62, -4], [40, 6], [-38, 6], [-60, -4]]), 'shade', 2 * q, 6), folds([b([[-64, -14], [0, -4], [66, -15]])], 1.5), limb(b([[6, -4], [52, -34], [84, -54]]), 4 * craft[2], 4 * craft[2], 'paper', 1.6), soft(b([[84, -58], [104, -72], [110, -66], [88, -50]]), 'paper', 1.6, 5),
      soft(b([[-56, -17], [-26, -15], [4, -14], [6, 4], [-2, 13], [-26, 11], [-50, 14], [-60, 4]]), 'glow', 1.7, 6), strokes(mesh, 1.3),
      `<g data-c="friend">${strides(netter, -1, 'water', 1.4) + wound(netter, 'ochre', -1.4) + beard(netter, -1, 2) + hand(netter, -1, [[2.4, -14.4], [4.8, -10.8], [7.6, -9.6]], 10) + hand(netter, -1, [[2.8, -14.8], [6, -12.4], [9.2, -11.6]], 10) + folds([m([[-3.6, -10], [0.4, -9.4], [4, -10]])], 1.6)}</g>`,
      ...[[-20, 0], [-7, 2], [7, 2], [20, 0], [-13, -5], [0, -5], [13, -5]].map(([u, v], i) => shape(i % 3 ? 'ink' : 'thread', f(ring(u, v, 8, 5, 7)), true, 8)), ...[[-14, 1.1], [14, 1], [0, 1.7]].map(([u, t]) => soft(f(([[1, -22], [5, -11], [4, -1], [-4, -1], [-5, -9], [-2, -13]] as P[]).map(([a, c]): P => [u + a * t, -6 + c * t])), t > 1.5 ? 'ochre' : 'glow', 1.5, 5)), ...[-34, -17, 1, 19, 35].map((u, i) => rock(...f([[u, 9 + (i % 4 ? 5 : 0)]])[0], 0.72 * z)),
      ...friends.map(([a, d, robe, cloth, c, what]) => `<g data-c="friend">${rests(a, d, robe) + wound(a, cloth, 0.6 * d, 5.2) + (c ? beard(a, d, 0.8, 'shade', 5) : '') + (what === 'warms' ? hand(a, d, [[1.4, -10.4], [4.6, -9.8], [8, -10.6]], 6) + hand(a, d, [[1.6, -9.4], [4.8, -7.6], [8.6, -8]], 6) : what === 'talks' ? hand(a, d, [[1.6, -9.8], [3.8, -7.4], [6.8, -10]]) : hand(a, d, [[1.6, -9.8], [2.6, -6.8], [4.6, -8.2]], 14))}</g>`)].join(''); };
  return {
    ref: 'John 21:9',
    wide: draw(WIDE_X, [62, 48, 19], [[-130, 76], [-30, 54], [60, 74], [160, 50], [280, 70], [400, 48], [520, 66]], 86, [[-130, 152], [60, 148], [210, 154], [380, 144], [520, 148]], 289, [186, 160, 0.86], [256, 184, 84], [[[104, 224, 104], 1, 'water', 'paper', 1, 'warms'], [[306, 226, 104], -1, 'glow', 'deeper', 1, 'rests'], [[46, 244, 108], 1, 'glow', 'ochre', 1, 'rests'], [[352, 246, 108], -1, 'paper', 'water', 1, 'talks'], [[78, 286, 114], 1, 'deeper', 'paper', 1, 'talks'], [[314, 286, 114], -1, 'water', 'ochre', 0, 'warms']], [196, 262, 1.1], 1),
    tall: draw(TALL_X, [92, 166, 32], [[-150, 250], [-30, 212], [70, 246], [180, 204], [300, 236], [450, 198], [600, 228]], 270, [[-150, 390], [80, 382], [240, 394], [440, 374], [600, 380]], 689, [206, 418, 1.24], [304, 454, 126], [[[104, 556, 158], 1, 'water', 'paper', 1, 'warms'], [[362, 560, 158], -1, 'glow', 'deeper', 1, 'rests'], [[40, 606, 166], 1, 'glow', 'ochre', 1, 'rests'], [[404, 610, 166], -1, 'paper', 'water', 1, 'talks'], [[70, 676, 178], 1, 'deeper', 'paper', 1, 'talks'], [[382, 676, 178], -1, 'water', 'ochre', 0, 'warms']], [226, 638, 1.6], 1.6),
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

// The opening pictures of the path for new believers (new), unit "living": sixteen lessons on money, work, rest, choices and living with others. The rules are at the top of openings.ts.
// Some readers have no work or little money, are ill, or have been hurt by others: the pictures are calm, and nobody here stands over anyone else.
// God and Jesus are not drawn, and no picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { beast, blot, box, corner, field, line, move, n1, ring, rnd, shape, slab, strokes, thread, tufts, turn, ink, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { face, far, folds, on, reach, rock, sleeve, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, house, sits, sky, veil, wound } from './openings22.ts';
import { jar } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
type Frame = [number, number, number, number];
/** One of the two forms: its left and right edge, its bottom, and how much larger things are than in the wide one. */
interface Form { X: Pair; end: number; k: number }
const W: Form = { X: WIDE_X, end: 289, k: 1 };
const T: Form = { X: TALL_X, end: 689, k: 1.6 };
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** A line of hills or of ground across the whole form, from its height at seven places. */
const hills = ([L, R]: Pair, y: number, k: number, ups: number[]): P[] => ups.map((u, i): P => [L + ((R - L) * i) / (ups.length - 1), y - u * k]);
/** Points on a thing that stands on (x, y). */
const thing = ([x, y, s]: Spot, deg = 0, dir: Side = 1) => (o: P[]) => move(deg ? turn(o, deg) : o, x, y, dir * s, s);
/** Points on a hand: they start at the wrist and follow the forearm, or turn by `bend` degrees. */
const held = (pts: P[], o: P[], bend: number, thumb: Side) => { const [p, q] = pts.slice(-2); return move(turn(o.map(([u, v]): P => [u, v * thumb]), (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + bend), ...q); };
const PALM: P[] = [[-0.7, -0.95], [0.6, -1.1], [1, -2.2], [1.7, -2.7], [2, -2.1], [1.8, -1.1], [3.4, -0.9], [4.2, -0.3], [4.1, 0.4], [3.2, 0.8], [1, 1.05], [-0.7, 0.95]];
const POINT: P[] = [[-0.7, -0.95], [1, -1.3], [2, -1], [4.8, -0.7], [5, -0.1], [2.4, 0.2], [2.4, 1], [1, 1.3], [-0.7, 0.95]];
/** An arm with a real hand. The points are on the 24-unit person. */
const hand = (a: At, dir: Side, pts: P[], bend = 0, thumb: Side = 1, o = PALM) => sleeve(a, dir, pts, 2.1) + blot(on(a, dir)(held(pts, o, bend, thumb)));
/** A bough, a leg or a board: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 6); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; }); const o = [...side(1), ...side(-1).reverse()]; return shape(`wash ${cls}`, o, false) + ink([...o, o[0]], { w, step: 9, taper: 0.1 }); };
/** A round thing with a dark edge: two circles, which cost few points. */
const disc = (cls: string, x: number, y: number, a: number, w = 1.7) => ['ink', `wash ${cls}`].map((c, i) => { const q = n1(a + (i ? -w / 2 : w / 2)); return `<path class="${c}" d="M${n1(x - Number(q))} ${n1(y)}a${q} ${q} 0 1 0 ${n1(2 * Number(q))} 0a${q} ${q} 0 1 0 ${n1(-2 * Number(q))} 0z"/>`; }).join('');
/** A window in a wall: the art inside, then its frame and sill. */
const pane = ([x, y, a, b]: Frame, k: number, inside: string) => inside + line([...box(x, y, a, b), [x, y]], 2.4 * k) + slab(box(x - 6 * k, y + 8 * k, a + 12 * k, 8 * k), 'shade', 1.8);
/** A flat round loaf, 60 wide. */
const bread = (at: Spot, cls = 'glow') => soft(move([[-30, 0], [-28, -11], [-14, -18], [0, -19.5], [14, -18], [28, -11], [30, 0], [14, 3], [-14, 3]], ...at), cls, 2, 5) + folds([[-12, -13], [0, -14], [12, -13]].map(([a, b]): P[] => move([[a - 3, b - 1], [a + 3, b + 7]], ...at)), 1.6);
/** A deep bowl, 60 wide, with what is in it. */
const bowl = (at: Spot, cls: string, inside: string) => { const put = thing(at); return soft(put(ring(0, -26, 30, 7, 16)), 'shade', 1.8, 5) + inside + soft(put([...corner(-30, -26), [-14, -19.6], [0, -18.6], [14, -19.6], ...corner(30, -26), [25, -11], [13, 0], [-13, 0], [-25, -11]]), cls, 2, 5); };
/** A woven basket, 60 wide, with what is in it. */
const basket = (at: Spot, cls: string, inside: string) => { const put = thing(at); return soft(put(ring(0, -30, 29, 6, 16)), 'shade', 1.8, 5) + inside + soft(put([...corner(-30, -30), [0, -24], ...corner(30, -30), [23, 0], [0, 3], [-23, 0]]), cls, 2, 5) + folds([-20, -11].map((v) => put([[-26 - v * 0.2 - 4, v], [0, v + 5], [26 + v * 0.2 + 4, v]])).concat([-14, -5, 5, 14].map((u) => put([[u * 1.15, -25], [u, 1]]))), 1.3); };
/** Sky, hills and ground. */
const country = ({ X, end, k }: Form, up: number, down: number, sun0?: Spot, [air, back, front] = ['day', 'water', 'ochre'], ups = [2, 20, 6, 26, 10, 24, 8]) => flat(air, ...X, -140, up + 30) + (sun0 ? sun(...sun0) : '') + far(back, hills(X, up, k, ups), end) + far(front, hills(X, down, k, [0, 5, 2, 6, 1, 5, 3]), end);
/** Somebody who has the hands folded before the body. */
const folded = (a: At, v = -9.6) => ([1, -1] as Side[]).map((d) => sleeve(a, d, [[2.8, -14.2], [4.6, -11], [0.6, v]])).join('') + blot(on(a)(ring(0, v, 2, 1.5, 9)));
const beard = (a: At, u: number, cls = 'shade') => soft(on(a)([[u - 2.4, -19.8], [u, -18.8], [u + 2.4, -19.8], [u + 2.6, -17.4], [u + 1.2, -15], [u - 0.8, -15], [u - 2.4, -17.2]]), cls, 1.6, 4);

// ---------- Matthew 6:19, "where moth and rust consume": a chest stands open, the fine cloth in it has holes, three moths are about, and the lock is rusty; the thread is the border of the cloth, and it is eaten through too ----------
const theOpenChest = (): Opening => {
  const moth = (at: Spot, deg: number) => { const put = thing(at, deg); return lit(([1, -1] as Side[]).map((d) => { const o = (q: P[]) => put(q.map(([u, v]): P => [u * d, v])); return soft(o([[1.5, 1], [14, 4], [15, 13], [8, 16], [2, 8]]), 'shade', 1.5, 4) + soft(o([[1.5, -5], [12, -15], [24, -15], [21, -4], [12, 4], [2, 3]]), 'paper', 1.6, 4) + blot(o(ring(14, -7, 2, 2, 7))); }).join('') + blot(put([[0, -8], [2.6, -4], [2, 6], [0, 12], [-2, 6], [-2.6, -4]])) + strokes([put([[-1, -8], [-4, -14], [-9, -17]]), put([[1, -8], [4, -14], [9, -17]])], 1.4)); };
  const draw = (f: Form, floor: number, win: Frame, chest: Spot, moths: [Spot, number][], urn: Spot, w: number) => { const { X, end, k } = f; const c = thing(chest); const q = Math.sqrt(chest[2]); const hole = (x: number, y: number, r: number) => soft(c(ring(x, y, r, r * 0.86, 7).map(([a, b], i): P => [a + (rnd(i + x) - 0.5) * r * 0.5, b])), y < -76 ? 'night' : 'ochre', 1.7 * q, 4);
    return [flat('glow', ...X, -140, floor + 4), pane(win, k, flat('day', win[0], win[0] + win[2], win[1] - win[3], win[1])), level('shade', X, floor, end), jar(...urn, 'water'),
      // The lid leans back, and one looks into the dark box.
      slab(c([[-100, -84], [-92, -148], [92, -148], [100, -84]]), 'ochre', 2.2 * q), slab(c([[-90, -88], [-83, -140], [83, -140], [90, -88]]), 'night', 1.8 * q), slab(c([[-100, -70], [-92, -90], [92, -90], [100, -70]]), 'night', 1.8 * q),
      soft(c([[34, -72], [30, -86], [44, -95], [66, -96], [82, -88], [82, -72]]), 'glow', 1.9 * q, 5), folds([c([[36, -82], [56, -87], [80, -83]])], 1.5 * q),
      slab(c([[-100, 0], [-100, -76], [100, -76], [100, 0]]), 'ochre', 2.3 * q), folds([c([[-98, -50], [98, -50]]), c([[-98, -25], [98, -25]])], 1.6 * q), ...[-82, 78].map((x) => slab(c([[x - 6, 0], [x - 6, -76], [x + 6, -76], [x + 6, 0]]), 'shade', 1.7 * q)), ...[-86, 86].map((x) => slab(c([[x - 9, 9], [x - 9, 0], [x + 9, 0], [x + 9, 9]]), 'shade', 1.7 * q)),
      // The lock, with spots of rust.
      slab(c([[34, -66], [34, -38], [58, -38], [58, -66]]), 'shade', 1.9 * q), blot(c(ring(46, -54, 3, 3.4, 8))), blot(c([[44.6, -52], [47.4, -52], [48.4, -44], [43.6, -44]]), false), ...[[38, -43, 2.4], [54, -62, 2], [54, -43, 1.6]].map(([x, y, r]) => shape('wash roast', c(ring(x, y, r, r, 7)))),
      // The cloth hangs out over the edge.
      soft(c([...corner(-66, -74), [-58, -88], [-36, -96], [-8, -92], ...corner(16, -74), [18, -40], ...corner(15, -12), [2, -9], [-10, -14], [-24, -9], [-40, -13], [-54, -8], ...corner(-68, -11), [-70, -44]]), 'water', 2.1 * q, 5), folds([c([[-48, -88], [-52, -62], [-50, -36]]), c([[-20, -90], [-18, -62], [-22, -46]]), c([[4, -84], [6, -56], [4, -34]])], 1.5 * q), hole(-34, -58, 7), hole(-6, -46, 5), hole(-56, -32, 4), hole(-8, -70, 3.4), hole(-32, -21, 6),
      thread(c([[-68, -20], [-54, -17], [-41, -21]]), { w, taper: 0.3 }), thread(c([[-23, -18], [-10, -23], [2, -18], [15, -21]]), { w, taper: 0.3 }),
      ...moths.map(([at, deg]) => moth(at, deg))].join(''); };
  return {
    ref: 'Matthew 6:19',
    wide: draw(W, 222, [22, 122, 72, 84], [222, 268, 1.24], [[[122, 90, 0.92], -24], [[72, 172, 0.7], 30], [[352, 74, 0.8], 22]], [42, 272, 1.1], 4.4),
    tall: draw(T, 520, [48, 270, 126, 150], [232, 636, 1.94], [[[262, 236, 1.6], -20], [[52, 408, 1.2], 28], [[388, 300, 1.3], 20]], [112, 272, 1.1], 6),
  };
};

// ---------- Colossians 3:23, "whatever you do": in one house a potter turns a pot, a woman kneads dough and a child writes, each at an open bay; the thread is the edge of the awnings ----------
const threeAtWork = (): Opening => {
  const draw = (f: Form, wall: number, ground: number, [one, two, three]: [Frame, Frame, Frame], h: number, awnings: Frame[], w: number) => { const { X, end, k } = f; const u = h / 24;
    const bay = ([x, y, a, b]: Frame, art: string) => slab(box(x, y, a, b), 'deep', 2.2) + art; const seat = (a: At, dir: Side) => slab(on(a, dir)([[-5.4, 0], [-5.2, -6.2], [3.2, -6.2], [3.4, 0]]), 'shade', 1.8);
    const sill = ([x, y, a]: Frame) => slab(box(x - 5 * k, y + 7 * k, a + 10 * k, 7 * k), 'paper', 1.9);
    const potter: At = [one[0] + one[2] * 0.3, one[1] - 1, h]; const baker: At = [two[0] + two[2] * 0.48, two[1] - 1, h * 1.02]; const child: At = [three[0] + three[2] * 0.72, three[1] - 1, h * 0.9]; const p = on(potter); const b = on(baker); const c = on(child, -1);
    return [flat('day', ...X, -140, wall + 60), slab([[X[0], ground], [X[0], wall], [X[1], wall], [X[1], ground]], 'glow', 2), slab([[X[0], wall + 3 * k], [X[0], wall - 9 * k], [X[1], wall - 9 * k], [X[1], wall + 3 * k]], 'paper', 1.9), level('ochre', X, ground, end),
      // The potter and the wheel.
      bay(one, slab(box(one[0] + one[2] * 0.05, one[1] - one[3] * 0.72, one[2] * 0.42, 4 * k), 'ochre', 1.6) + jar(one[0] + one[2] * 0.16, one[1] - one[3] * 0.72 - 4 * k, 0.5 * u / 4, 'ochre') + jar(one[0] + one[2] * 0.36, one[1] - one[3] * 0.72 - 4 * k, 0.4 * u / 4, 'water') + seat(potter, 1) + sits(potter, 1, 'water') + wound(potter, 'ochre', 0.8) + slab(p([[11.6, 0], [12.2, -7], [14.2, -7], [14.8, 0]]), 'shade', 1.8) + soft(p(ring(13.2, -7.6, 5, 1.4, 14)), 'paper', 1.8, 4)
        + soft(p([[11.4, -8], [10, -10.6], [10.6, -13.4], [12, -14.6], ...corner(11.4, -16), ...corner(15, -16), [14.4, -14.6], [15.8, -13.4], [16.4, -10.6], [15, -8]]), 'ochre', 1.9, 4) + hand(potter, 1, [[2.4, -13.8], [5, -10], [8.4, -11]], 0) + hand(potter, 1, [[2.6, -14.4], [6, -12.4], [9, -13.8]], 0)), sill(one),
      // The woman behind her table, with both hands on the dough.
      bay(two, stands(baker, 'glow', 0) + veil(baker, 'paper', -1, 0.2) + ([1, -1] as Side[]).map((d) => sleeve(baker, d, [[2.8, -14.2], [5, -11.4], [2.6, -9]]) + blot(b(ring(d * 2.4, -8.8, 1.5, 1.2, 8)))).join('') + lit(soft(b([[-5, -6.4], [-5, -8], [-3, -8.8], [0, -8.2], [3, -8.8], [5, -8], [5, -6.4], [0, -6]]), 'paper', 1.8, 4)) + slab(b([[-9.4, -4.6], [-9.4, -6.6], [9.4, -6.6], [9.4, -4.6]]), 'ochre', 1.9) + strokes([b([[-7.6, -4.6], [-7.6, 0]]), b([[7.6, -4.6], [7.6, 0]])], 1.1 * u) + ([[-7.4, 1]] as Pair[]).map(([x]) => bread([...b([[x, -6.6]])[0], 0.09 * u], 'ochre')).join('')), sill(two),
      // The child at a desk with a writing board.
      bay(three, seat(child, -1) + sits(child, -1, 'ochre') + soft(on(child)([[-3.8, -20.4], [-3.4, -23.4], [-0.6, -24.6], [2.2, -23.2], [2.4, -20], [0.6, -21.6]]), 'deeper', 1.7, 4) + slab(c([[6.6, 0], [6.8, -9], [8.2, -9], [8.2, 0]]), 'shade', 1.6) + slab(c([[14.4, 0], [14.4, -9], [15.8, -9], [15.8, 0]]), 'shade', 1.6) + slab(c([[5, -8.8], [5, -10.2], [17, -10.2], [17, -8.8]]), 'glow', 1.8) + lit(slab(c([[7.4, -10.2], [9, -14], [16.4, -13.2], [15.2, -10.2]]), 'paper', 1.7) + strokes([[-12.8, 9.6, 14.6], [-11.6, 9.2, 13.4]].map(([v, x0, x1]) => c([[x0, v], [x1, v + 0.4]])), 1.5)) + hand(child, -1, [[2.4, -13.8], [4.8, -11], [7.6, -11.6]], 0) + ink(c([[10.4, -12.4], [8.6, -17]]), 2 * Math.sqrt(k))), sill(three),
      ...awnings.map(([x, y, a, b]) => { const o: P[] = [[x + a * 0.06, y - b], [x + a * 0.94, y - b], [x + a, y], [x, y]]; return slab(o, 'water', 1.9) + folds([0.2, 0.4, 0.6, 0.8].map((t): P[] => [[x + a * (0.06 + 0.88 * t), y - b], [x + a * t, y]]), 1.5) + thread([[x, y + 1], ...Array.from({ length: 11 }, (_, i): P => [x + (a * (i + 0.5)) / 11, y + (i % 2 ? 1 : 5) * k]), [x + a, y + 1]], { w, taper: 0 }); })].join(''); };
  return {
    ref: 'Colossians 3:23',
    wide: draw(W, 44, 252, [[10, 244, 116, 134], [139, 244, 112, 134], [264, 244, 116, 134]], 112, [[4, 104, 128, 32], [132, 104, 126, 32], [258, 104, 128, 32]], 4),
    tall: draw(T, 130, 612, [[28, 598, 192, 196], [246, 598, 180, 196], [132, 344, 192, 160]], 176, [[18, 388, 212, 34], [236, 388, 200, 34], [122, 176, 212, 26]], 5.4),
  };
};

// ---------- Deuteronomy 5:14, "nor your ox, nor your donkey": at midday the ox has lain down and the donkey stands beside it in the shade, and the plough lies on the ground; the thread is its rope, which nobody pulls ----------
const theBeastsRest = (): Opening => {
  const ox = (at: Spot) => { const put = thing(at); const q = Math.sqrt(at[2]); const horn = (o: P[]) => ink(put(o), { w: 5 * at[2], taper: 0.8 });
    return ink(put([[-74, -34], [-86, -20], [-84, -4], [-66, 4], [-52, 3]]), 3 * q) + blot(put([[-54, 0], [-44, -1], [-36, 4], [-44, 8], [-54, 6]])) + soft(put([[-70, 0], [-79, -18], [-73, -42], [-50, -54], [-12, -54], [16, -58], [36, -70], [52, -64], [60, -40], [58, -14], [46, 2], [-10, 4]]), 'glow', 2.1 * q) + horn([[72, -88], [74, -100], [86, -106]]) + horn([[62, -87], [54, -98], [58, -110]])
      + soft(put([[40, -70], [50, -84], [64, -90], [78, -86], [88, -74], [102, -60], [105, -49], [97, -43], [84, -46], [72, -46], [60, -38], [50, -44]]), 'glow', 2 * q, 6) + soft(put([[58, -82], [46, -82], [36, -74], [40, -69], [54, -72]]), 'shade', 1.7 * q, 5) + folds([put([[74, -73], [78, -70.4], [82, -72]]), put([[60, -40], [56, -54], [48, -62]]), put([[-30, -46], [-24, -30]]), put([[92, -50], [98, -52]])], 1.8 * q) + blot(put(ring(98, -56, 1.8, 1.8, 7)))
      + soft(put([[26, -16], [48, -20], [70, -10], [86, -9], [90, -2], [70, 4], [36, 5], [24, -2]]), 'glow', 1.9 * q, 6) + soft(put([[-64, -4], [-50, -24], [-28, -26], [-14, -12], [2, -6], [6, 1], [-12, 6], [-50, 6]]), 'glow', 1.9 * q, 6); };
  const draw = (f: Form, up: number, down: number, light: Spot, stem: Spot, bull: Spot, ass: Spot, plough: Spot, grass: Pair[], w: number) => { const { k } = f; const p = thing(plough); const q = Math.sqrt(plough[2]);
    return [country(f, up, down, light), tree(...stem, 3), shape('wash shade', move(ring(0, 0, 118, 17, 20), stem[0] - 30 * k, stem[1] + 10 * k, k)), tufts(grass, k), beast(...ass, true).replace(/<path[^>]*>$/, ''), ox(bull),
      // The plough lies on its side: the beam, the share and the handle.
      limb(p([[-84, -6], [-20, -13], [28, -8]]), 9 * plough[2], 11 * plough[2], 'ochre', 1.9 * q), limb(p([[22, -4], [44, -30], [66, -44]]), 9 * plough[2], 6 * plough[2], 'ochre', 1.9 * q), limb(p([[58, -48], [74, -36]]), 7 * plough[2], 7 * plough[2], 'ochre', 1.8 * q), soft(p([[10, -10], [30, -14], [40, -3], [26, 5], [-2, 10], [-16, 10]]), 'shade', 2 * q, 5),
thread(p([[-70, -13], [-84, -14], [-92, -6], [-104, 2], ...Array.from({ length: 25 }, (_, i): P => { const a = -0.9 + (i / 9) * Math.PI * 2; const v = 26 - i * 0.8; return [-132 + Math.cos(a) * v, 2 + Math.sin(a) * v * 0.42]; })]), { w: w * 0.8, taper: 0 }), thread(p([[-70, -15], [-72, -3]]), { w, taper: 0 })].join(''); };
  return {
    ref: 'Deuteronomy 5:14',
    wide: draw(W, 116, 172, [48, 46, 18], [266, 210, 1.62], [126, 240, 1.06], [304, 236, 1.12], [276, 276, 0.96], [[18, 226], [370, 236], [60, 276]], 4.4),
    tall: draw(T, 330, 430, [86, 130, 30], [292, 510, 2.7], [150, 566, 1.46], [334, 540, 1.56], [312, 656, 1.4], [[24, 500], [420, 590], [60, 650]], 6.4),
  };
};

// ---------- Hebrews 13:5, "content with such things as you have": in the evening a woman sits at the door of her small house with a full bowl on her lap, and there are larger houses on the hill; the thread is the string of figs that dry beside the door ----------
const atHerOwnDoor = (): Opening => {
  const hen = (at: Spot, dir: Side) => { const put = thing(at, 0, dir); return strokes([put([[-2, -8], [-3, 0], [2, 0.6]]), put([[4, -8], [4, 0], [9, 0.6]])], 1.8) + soft(put([[11, -37], [10, -44], [14, -41], [17, -46], [20, -41], [22, -36]]), 'roast', 1.4, 4) + soft(put([[-22, -26], [-16, -32], [-10, -22], [0, -20], [8, -26], [10, -36], [16, -40], [21, -35], [19, -22], [12, -9], [0, -5], [-12, -9]]), 'paper', 1.8, 4) + soft(put([...corner(21, -36), ...corner(28, -33), ...corner(20.6, -31)]), 'ochre', 1.4, 4) + blot(put(ring(17, -36, 1.2, 1.2, 6))) + folds([put([[-10, -17], [-2, -13], [6, -17]])], 1.5); };
  const pot = (at: Spot) => { const put = thing(at); return [[-9, -36, -12], [-2, -44, 0], [6, -38, 10], [12, -30, 16]].map(([a, b, d]) => limb(put([[0, -18], [a * 0.6, b * 0.7], [a, b]]), 2.4, 1.6, 'deeper', 1.3) + soft(put(move(turn([[0, 0], [-6, -6], [0, -17], [6, -6]], d), a, b)), 'deeper', 1.5, 4)).join('') + slab(put([[-12, 0], [-15, -18], [15, -18], [12, 0]]), 'ochre', 1.8) + slab(put([[-17, -16], [-17, -22], [17, -22], [17, -16]]), 'ochre', 1.7); };
  const draw = (f: Form, warm: number, up: number, down: number, big: [number, number, number, number, string][], home: Frame, door: [number, number, number], bench: Frame, she: At, herbs: Spot[], bird: Spot, figs: Spot, w: number) => { const { X, end, k } = f; const s = on(she, -1); const [fx, fy, fs] = figs; const knot = thread(move([[0, 0], [-7, -7], [-8, 0], [0, 0], [7, -7], [8, 0], [0, 0]], fx, fy, fs), { w: w * 0.7, taper: 0 }); const string: P[] = [[fx, fy], [fx + 2 * fs, fy + 30 * fs], [fx, fy + 76 * fs]];
    return [flat('deep', ...X, -140, warm + 10), field('ochre', [[X[0], warm], [180, warm - 8 * k], [X[1], warm + 4 * k]], up + 30), far('water', hills(X, up, k, [10, 36, 44, 40, 14, 6, 10]), end), ...big.map((o) => house(...o) + [0.18, 0.44, 0.7].flatMap((t) => [0.3, 0.66].map((v) => slab(box(o[0] + o[2] * t, o[1] - o[3] * v + o[3] * 0.1, o[2] * 0.13, o[3] * 0.17), 'glow', 1.3))).join('')), far('ochre', hills(X, down, k, [4, 2, 0, 2, 0, 1, 0]), end),
      house(...home, 'glow'), slab(box(door[0], home[1], door[1], door[2]), 'deeper', 2), knot, thread(string, { w, taper: 0 }), ...[0.28, 0.54, 0.8].map((t, i) => soft(move([[-5, -6], [0, -10], [5, -6], [7.6, 1], [0, 6], [-7.6, 1]], fx + (i % 2 ? 1.6 : 0.8) * fs, fy + 74 * fs * t, fs), 'night', 1.5, 4)),
      slab(box(bench[0] + bench[2] * 0.06, bench[1], bench[2] * 0.1, bench[3]), 'shade', 1.8), slab(box(bench[0] + bench[2] * 0.84, bench[1], bench[2] * 0.1, bench[3]), 'shade', 1.8), slab(box(bench[0], bench[1] - bench[3] + 8 * k, bench[2], 9 * k), 'paper', 1.9), sits(she, -1, 'water'), veil(she, 'paper', 1, -0.7),
      bowl([...s([[7.4, -8.6]])[0], 0.0068 * she[2]], 'ochre', lit(soft(s([[4.4, -12.6], [5.6, -14.4], [7.4, -15], [9.2, -14.4], [10.4, -12.6], [7.4, -11.8]]), 'paper', 1.7, 4))), sleeve(she, -1, [[2.4, -13.8], [2.6, -10], [5, -9.6]]), blot(s([[4.2, -11], [5.6, -11.2], [6.6, -9.8], [6, -8.4], [4.4, -8.4]])), ...herbs.map(pot), hen(bird, 1)].join(''); };
  return {
    ref: 'Hebrews 13:5',
    wide: draw(W, 84, 138, 206, [[20, 108, 68, 40, 'paper'], [102, 102, 58, 34, 'glow']], [214, 236, 200, 150], [318, 48, 104], [204, 268, 96, 34], [262, 266, 138], [[180, 276, 0.92], [376, 276, 0.8]], [74, 274, 1], [304, 104, 0.82], 3.8),
    tall: draw(T, 236, 350, 460, [[30, 292, 122, 70, 'paper'], [176, 286, 90, 58, 'glow']], [190, 556, 320, 250], [360, 78, 184], [184, 636, 160, 58], [280, 632, 230], [[148, 646, 1.5], [420, 662, 1.4]], [62, 654, 1.5], [336, 330, 1.4], 5.4),
  };
};

// ---------- Proverbs 6:6-8, "consider the ant": seen from close by, ants carry grains from a fallen ear to the hole of their nest, one behind the other; the thread is a stalk of red grass that bends over them ----------
const antsWithGrain = (): Opening => {
  const grain = (put: (o: P[]) => P[], x: number, y: number, deg: number) => soft(put(move(turn([[-17, 0], [-9, -8], [5, -8.4], [17, 0], [5, 8], [-9, 7.6]], deg), x, y)), 'paper', 1.9, 4) + strokes([put(move(turn([[-9, 0.6], [8, 0.2]], deg), x, y))], 1.4);
  /** An ant that walks to the left, about 80 long, with its feet on (x, y). */
  const ant = (at: Spot, load: boolean, dir: Side = 1) => { const put = thing(at, 0, dir); const q = Math.sqrt(at[2]); return strokes([[[-6, -14], [-16, -22], [-22, 0]], [[-2, -13], [-6, -21], [-8, 0]], [[3, -13], [8, -22], [6, 0]], [[7, -13], [20, -22], [25, 0]], [[0, -13], [14, -17], [15, 0]], [[-8, -14], [-22, -17], [-31, 0]]].map((o) => put(o as P[])), 2.5 * q) + blot(put([[8, -14], [18, -23], [32, -23], [40, -14], [32, -7], [17, -8]])) + blot(put(ring(0, -14, 9, 5, 12))) + blot(put([[-10, -15], [-14, -24], [-23, -25], [-29, -18], [-25, -11], [-14, -10]])) + strokes([put([[-20, -24], [-16, -35], [-22, -43]]), put([[-17, -23], [-9, -33], [-12, -42]])], 1.9 * q) + (load ? lit(grain(put, -41, -23, 24)) : ''); };
  const draw = (f: Form, rise: number, ground: number, stalks: [number, number, number][], nest: Spot, ear: Spot, ants: [Spot, boolean, Side][], red: P[], specks: Spot[], w: number) => { const { X, end, k } = f; const m = thing(nest); const e = thing(ear, -7);
    return [flat('day', ...X, -140, ground + 8), far('water', hills(X, rise, k, [0, 6, 2, 8, 3, 7, 0]), end), ...stalks.map(([x, l, bend]) => limb([[x, ground + 6 * k], [x + bend * 0.3, ground - l * 0.5], [x + bend, ground - l]], 5 * k, 1.6 * k, 'deeper', 1.5)), far('ochre', hills(X, ground, k, [0, 3, 0, 4, 1, 3, 0]), end), ...specks.map((o) => rock(...o)),
      soft(m([[-74, 6], [-52, -12], [-30, -28], [-10, -34], [14, -34], [34, -26], [56, -10], [78, 6], [0, 12]]), 'glow', 2, 6), soft(m(ring(2, -20, 19, 8.6, 14)), 'night', 1.8, 5), ...Array.from({ length: 16 }, (_, i) => { const [u, v] = [-52 + rnd(i) * 104, -2 + rnd(i + 4) * 8]; return disc('ochre', ...m([[u, v]])[0], 1.9 * k, 1.1); }),
      // The ear of wheat lies on the ground.
      ink(e([[52, 0], [100, 6], [170, 2]]), 3.4 * k), ...Array.from({ length: 7 }, (_, i) => folds([e([[-34 + i * 12, -6], [-62 + i * 11, -20 - i]]), e([[-34 + i * 12, 6], [-64 + i * 11, 15]])], 1.3)), ...Array.from({ length: 7 }, (_, i) => ([-1, 1] as Side[]).map((d) => soft(e(move(turn([[-11, 0], [-3, -5], [9, -3], [11, 1], [2, 5]], d * -20), -30 + i * 12, d * 5.4)), 'ochre', 1.6, 4)).join('')),
      ...ants.map((o) => ant(...o)), thread(red, { w, taper: 0.4 }), ...Array.from({ length: 9 }, (_, i) => { const [x, y] = red[red.length - 1]; const [p, q] = red[red.length - 2]; const t = 1.1 - i * 0.12; const [a, b] = [p + (x - p) * t, q + (y - q) * t]; return soft(move(turn([[0, 0], [5, -3.4], [13, 0], [5, 3.4]], (i % 2 ? 1 : -1) * 34 + (Math.atan2(y - q, x - p) * 180) / Math.PI), a, b, k * 1.1), 'glow', 1.4, 4); })].join(''); };
  return {
    ref: 'Proverbs 6:6-8',
    wide: draw(W, 96, 142, [[20, 96, 16], [34, 70, -14], [352, 104, -12], [372, 78, 14], [388, 110, 10]], [78, 206, 1.04], [300, 248, 0.94], [[[188, 196, 0.8], true, 1], [[272, 202, 0.86], true, 1], [[360, 210, 0.92], true, 1], [[74, 264, 1.06], true, 1], [[188, 270, 1.1], true, 1]], [[376, 170], [362, 96], [314, 48], [252, 36], [204, 56]], [[126, 282, 0.6], [18, 226, 0.7], [244, 164, 0.5]], 4.2),
    tall: draw(T, 250, 360, [[24, 210, 30], [54, 150, -24], [392, 230, -20], [424, 170, 24], [446, 240, 16]], [120, 474, 1.5], [318, 620, 1.36], [[[266, 452, 1.1], true, 1], [[388, 470, 1.2], true, 1], [[96, 574, 1.36], true, 1], [[240, 568, 1.36], true, 1], [[146, 664, 1.46], true, 1]], [[430, 420], [412, 250], [342, 148], [244, 118], [160, 160]], [[36, 520, 1.1], [404, 548, 0.9], [300, 410, 0.7]], 6),
  };
};

// ---------- Ruth 2:2, "Let me now go to the field": early in the day Ruth sets out from the house with a basket on her arm, and Naomi stands at the door; they are reaping in the fields; the thread is Ruth's belt ----------
const ruthSetsOut = (): Opening => {
  const draw = (f: Form, up: number, down: number, light: Spot, plots: [P[], string][], reapers: Spot[], home: Frame, door: [number, number, number], trail: [P[], P[]], naomi: At, ruth: At, grass: Pair[], w: number) => { const { X, end, k } = f; const r = on(ruth);
    return [flat('day', ...X, -140, up + 30), field('glow', [[X[0], up - 44 * k], [200, up - 52 * k], [X[1], up - 40 * k]], up + 30), sun(...light), far('water', hills(X, up, k, [0, 12, 6, 24, 12, 26, 8]), end), far('glow', hills(X, down, k, [0, 4, 0, 6, 2, 6, 0]), end),
      // The barley stands in plots; people with sickles are at work in the nearest one.
      ...plots.map(([o, cls]) => shape(`wash ${cls}`, o, false) + ink([...o, o[0]].flatMap(([x, y]) => corner(x, y)), { w: 1.6, step: 9 })), strokes(plots.flatMap(([o]) => { const [[x0, y0], [x1], , [x3, y3]] = o; return Array.from({ length: 34 }, (_, i): P[] => { const t = 0.06 + 0.88 * rnd(i + x0); const v = 0.24 + rnd(i * 3 + x0) * 0.68; const x = x0 + (x1 - x0) * t + (x3 - x0) * v; const y = y0 + (y3 - y0) * v; return [[x, y], [x + 1.4 * k, y - 8 * k]]; }); }), 1.4), ...reapers.map(([x, y, h], i) => stands([x, y, h], i % 2 ? 'paper' : 'deeper', 1.6) + wound([x, y, h], i % 2 ? 'water' : 'paper', 2.1) + sleeve([x, y, h], 1, [[2.6, -14], [6, -10], [8.4, -8.6]]) + ink(move([[8.2, -8.4], [11.6, -8], [13, -4.6], [11, -2.4]], x, y, h / 24), 1.9 * Math.sqrt(k))),
      path('paper', ...trail), house(...home, 'glow'), slab(box(door[0], home[1], door[1], door[2]), 'deeper', 2), tufts(grass, k),
      stands(naomi, 'shade', 0.2), veil(naomi, 'water', -1, 0.3), folded(naomi), strides(ruth, 1, 'water', 0.8), thread(r([[-3.9, -10], [0, -9.2], [4, -10]]), { w, taper: 0 }), thread(r([[2.4, -9.6], [3, -6.6], [2.6, -4.6]]), { w: w * 0.8, taper: 0.2 }), veil(ruth, 'ochre', -1, 0.9),
      // An empty basket hangs on her arm.
      ink(r([[3.6, -7.4], [4, -11.4], [6.6, -12.6], [9.2, -11.4], [9.6, -7.4]]), { w: 2.6 * k, taper: 0 }), basket([...r([[6.6, -2.4]])[0], ruth[2] / 190], 'ochre', ''), sleeve(ruth, 1, [[2.4, -14.4], [3.6, -11], [6.4, -11.8]]), blot(r(ring(6.6, -12.2, 1.3, 1.2, 8)))].join(''); };
  return {
    ref: 'Ruth 2:2',
    wide: draw(W, 100, 126, [330, 62, 20], [[[[176, 176], [300, 176], [312, 138], [214, 138]], 'ochre'], [[[318, 184], [420, 184], [410, 140], [328, 140]], 'ochre']], [[236, 184, 38], [282, 188, 40]], [-40, 236, 144, 142], [44, 48, 104], [[[70, 240], [180, 218], [330, 208], [520, 196]], [[60, 300], [200, 270], [350, 244], [520, 226]]], [70, 246, 104], [206, 268, 138], [[330, 274], [128, 214], [370, 262]], 4),
    tall: draw(T, 266, 322, [360, 196, 34], [[[[196, 430], [356, 430], [376, 350], [250, 350]], 'ochre'], [[[380, 446], [520, 446], [500, 352], [396, 352]], 'ochre']], [[270, 444, 64], [336, 452, 66]], [-60, 548, 226, 250], [62, 78, 184], [[[90, 560], [240, 520], [380, 500], [600, 480]], [[60, 712], [240, 650], [400, 590], [600, 560]]], [102, 566, 182], [276, 640, 234], [[400, 650], [180, 500], [430, 620]], 5.8),
  };
};

// ---------- John 21:20-22: in the morning Peter walks along the shore and turns round to the other disciple, who comes after him; footprints lead on ahead; the thread is the border of Peter's cloak ----------
const lookingBack = (): Opening => {
  const draw = (f: Form, up: number, lake: number, shore: P[], light: Spot, boat: Spot, other: At, peter: At, steps: P[], n: number, grass: Pair[], w: number) => { const { X, end, k } = f; const b = thing(boat); const c = on(peter); const run = curve(steps, false, 1);
    return [flat('day', ...X, -140, up + 30), field('glow', [[X[0], up - 40 * k], [200, up - 46 * k], [X[1], up - 38 * k]], up + 30), sun(...light), far('water', hills(X, up, k, [8, 26, 12, 30, 14, 22, 6]), lake + 6), flat('deep', ...X, lake, end - 10), ink([[X[0], lake], [200, lake + 0.6], [X[1], lake]], 1.6), folds([[0.1, 0.2, 40], [0.34, 0.5, 56], [0.62, 0.3, 44], [0.84, 0.56, 30], [0.5, 0.16, 26]].map(([p, q, l]): P[] => { const x = p * 420; const y = lake + (shore[2][1] - lake) * q; return [[x, y], [x + l * k, y]]; }), 1.5),
      soft(b([...corner(-60, -26), [-30, -16], [30, -16], ...corner(62, -28), [48, -6], [24, 2], [-26, 2], [-48, -8]]), 'ochre', 2, 6), folds([b([[-50, -14], [0, -6], [52, -16]])], 1.5), limb(b([[4, -16], [5, -88]]), 4.6 * boat[2], 3.4 * boat[2], 'shade', 1.6), limb(b([[-30, -80], [40, -84]]), 7 * boat[2], 6 * boat[2], 'paper', 1.6),
      far('ochre', shore, end),
      // Two rows of footprints go on along the shore, where somebody has gone ahead.
      ...Array.from({ length: n }, (_, i) => { const j = Math.min(run.length - 2, Math.round(((i + 0.4) / n) * run.length)); const [p, q] = [run[j], run[j + 1]]; const t = Math.atan2(q[1] - p[1], q[0] - p[0]); const side = (i % 2 ? 1 : -1) * 5 * k; const s = k * (1 - (i / n) * 0.3); return blot(move(turn([[-7, 0], [-5, -2.6], [0, -2], [5, -3], [8, 0], [5, 2.8], [0, 1.8], [-5, 2.2]], (t * 180) / Math.PI), p[0], p[1] + side * 0.8, s), true, 3); }), tufts(grass, k),
      strides(other, 1, 'paper', 0.6), wound(other, 'water', 0.8), folds([on(other)([[-4, -9.6], [0, -8.8], [4.2, -9.6]])], 2.2 * k), reach(other, 1, [[2.6, -14.2], [4.6, -11], [3.6, -8]], 2.1), reach(other, -1, [[2.8, -14.2], [4.8, -11], [5.4, -8]], 2.1),
      strides(peter, 1, 'deeper', -0.2), wound(peter, 'paper', -0.4), soft(c([[-3.8, -19.8], [-1.6, -18.6], [0.6, -18.6], [0.2, -16], [-1.6, -14.8], [-3.6, -16.4]]), 'shade', 1.6, 4), thread(c([[-1.2, -17], [0.8, -13], [1, -8], [1.8, -2.6]]), { w, taper: 0.05 }), hand(peter, -1, [[2.6, -14.2], [5.2, -11.2], [8, -11.8]], 0, -1), reach(peter, 1, [[2.8, -14.2], [4.8, -11], [5, -8]], 2.1)].join(''); };
  return {
    ref: 'John 21:20-22',
    wide: draw(W, 92, 112, [[-130, 176], [0, 172], [130, 168], [260, 160], [390, 148], [520, 140]], [62, 58, 18], [300, 146, 0.72], [84, 264, 138], [206, 262, 142], [[238, 268], [290, 256], [330, 232], [366, 204], [420, 180]], 15, [[24, 278], [372, 268]], 4),
    tall: draw(T, 264, 306, [[-150, 436], [0, 430], [130, 424], [260, 412], [390, 390], [600, 372]], [96, 180, 32], [326, 382, 1.24], [112, 626, 226], [274, 618, 234], [[318, 640], [376, 630], [420, 596], [440, 546], [446, 490], [470, 430]], 14, [[36, 668], [240, 500]], 5.8),
  };
};

// ---------- Deuteronomy 8:8-10, "you shall eat and be full": under a pomegranate tree in a good land a table is laid with bread, grapes, figs and pomegranates, and a full basket stands ready to be taken to somebody (15:8); the thread ties the cloth over that basket ----------
const theGoodLand = (): Opening => {
  const apple = (x: number, y: number, s: number, deg = 0) => { const put = (o: P[]) => move(turn(o, deg), x, y, s); return soft(put([[-4, -11], [-5, -19], [-1.6, -15], [0, -20], [1.6, -15], [5, -19], [4, -11]]), 'roast', 1.5, 4) + soft(put(ring(0, 0, 12.6, 12, 14)), 'roast', 1.9, 4) + lit(shape('wash paper', put([[-7, -3], [-4, -8], [-2.6, -7], [-5, -2]]))); };
  const goat = (at: Spot, dir: Side) => { const put = thing(at, 0, dir); return strokes([[-13, -8], [8, 13]].flat().map((x) => put([[x, -14], [x, 0]])), 2.6 * at[2] + 0.4) + soft(put([[-18, -14], [-19, -26], [-10, -30], [8, -29], [14, -38], [24, -40], [30, -33], [24, -29], [17, -18], [12, -13], [-6, -12]]), 'paper', 1.6, 5) + strokes([put([[18, -40], [12, -48]]), put([[21, -40], [17, -49]])], 1.7); };
  const draw = (f: Form, up: number, down: number, light: Spot, home: [number, number, number, number, string], goats: [Spot, Side][], stem: Spot, hang: Spot[], table: Frame, set: Spot, gift: Spot, grass: Pair[], w: number) => { const { k } = f; const t = thing(set); const q = Math.sqrt(set[2]); const s = set[2]; const [x, y, a, b] = table; const g = thing(gift);
    return [country(f, up, down, light, ['day', 'water', 'glow']), ...Array.from({ length: 3 }, (_, i) => folds([hills(f.X, up + (14 + i * 11) * k, k, [2, 12, 4, 18, 8, 14, 5])], 1.3)), house(...home), slab(box(home[0] + home[2] * 0.4, home[1], home[2] * 0.22, home[3] * 0.56), 'deeper', 1.6), ...goats.map((o) => goat(...o)), tree(...stem, 4), ...hang.map(([p, r, z]) => apple(p, r, z, 180)), tufts(grass, k),
      ...[0.05, 0.89].map((u) => slab(box(x + a * u, y, a * 0.06, b), 'shade', 1.8)), slab(box(x, y - b + 6 * k, a, 8 * k), 'ochre', 2), lit(slab([[x + a * 0.08, y - b - 2 * k], [x + a * 0.92, y - b - 2 * k], [x + a * 0.92, y - b + 24 * k], [x + a * 0.08, y - b + 24 * k]], 'paper', 1.9)), folds([0.24, 0.46, 0.7].map((u): P[] => [[x + a * u, y - b + 4 * k], [x + a * (u + 0.01), y - b + 22 * k]]), 1.4),
      // On the table: a jug, two loaves, a bowl of grapes and figs, and pomegranates.
      jar(...t([[-92, 0]])[0], 1.12 * s, 'water'), bread([...t([[-46, -1]])[0], s * 0.86], 'glow'), bread([...t([[-42, -15]])[0], s * 0.76], 'ochre'),
      bowl([...t([[16, 0]])[0], s * 1.1], 'water', [[-20, -32], [-8, -34], [4, -33], [15, -33], [-15, -42], [-3, -44], [9, -43], [-8, -52], [3, -53]].map(([u, v]) => disc('night', ...t([[16 + u, v]])[0], 6.4 * s, 1.5)).join('') + [[39, -33], [34, -41]].map(([u, v]) => soft(t([[u - 6, v + 3], [u - 3, v - 5], [u, v - 10], [u + 3, v - 5], [u + 6, v + 3], [u, v + 7]]), 'deeper', 1.5 * q, 4)).join('')), apple(...t([[66, -11]])[0], s * 0.95, 8), apple(...t([[92, -11]])[0], s * 0.9, -14),
      // The basket on the ground is covered and tied.
      basket(gift, 'ochre', ''), lit(soft(g([[-32, -28], [-26, -40], [-8, -46], [4, -47], [22, -42], [33, -28], [28, -18], [14, -22], [0, -17], [-14, -22], [-27, -17]]), 'paper', 2, 5) + folds([g([[-12, -40], [-18, -28]]), g([[12, -41], [18, -28]])], 1.4)), thread(g([[-25, -14], [0, -9], [25, -14]]), { w, taper: 0 }), thread(g([[0, -10], [-9, -18], [-11, -9], [0, -10], [10, -17], [12, -8], [0, -10]]), { w: w * 0.8, taper: 0 }), thread(g([[0, -10], [-5, -1]]), { w: w * 0.8 }), thread(g([[0, -10], [6, 0]]), { w: w * 0.8 })].join(''); };
  return {
    ref: 'Deuteronomy 8:10',
    wide: draw(W, 104, 158, [38, 40, 16], [96, 160, 62, 44, 'paper'], [[[24, 198, 0.8], 1], [[58, 178, 0.56], -1]], [330, 214, 1.5], [[288, 62, 0.8], [330, 104, 0.9], [368, 70, 0.8], [312, 34, 0.7]], [44, 270, 270, 60], [176, 209, 1], [346, 276, 0.94], [[18, 250], [140, 194]], 3.8),
    tall: draw(T, 306, 404, [84, 110, 30], [54, 410, 106, 76, 'paper'], [[[36, 476, 1.4], 1], [[198, 446, 1.1], -1]], [344, 508, 2.7], [[268, 226, 1.4], [344, 318, 1.5], [410, 240, 1.4], [320, 180, 1.2]], [26, 632, 330, 104], [186, 525, 1.24], [388, 664, 1.5], [[24, 660], [200, 500]], 5.4),
  };
};

// ---------- Matthew 18:21-22, "until seventy times seven": somebody has counted with knots in a cord; there are seven of them, and then the cord runs on without knots, and most of it is still rolled up in a ball; it lies on a table by the window beside a bowl of olives; the thread is the cord ----------
const sevenKnots = (): Opening => {
  const draw = (f: Form, edge: number, win: Frame, cord: P[], first: number, gap: number, cup: Spot, ball: Spot, w: number) => { const { X, end, k } = f; const run = curve(cord, false, 2); const at = (d: number): [P, number] => { let sum = 0; for (let i = 1; i < run.length; i += 1) { sum += Math.hypot(run[i][0] - run[i - 1][0], run[i][1] - run[i - 1][1]); if (sum >= d) return [run[i], (Math.atan2(run[i][1] - run[i - 1][1], run[i][0] - run[i - 1][0]) * 180) / Math.PI]; } return [run[run.length - 1], 0]; }; const o = thing(cup); const total = run.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - run[i - 1][0], p[1] - run[i - 1][1]) : 0), 0); const [x, y, a, b] = win;
    return [flat('glow', ...X, -140, edge + 6), pane(win, k, flat('day', x, x + a, y - b, y) + shape('wash water', [...curve([[x, y - b * 0.3], [x + a * 0.36, y - b * 0.46], [x + a * 0.7, y - b * 0.28], [x + a, y - b * 0.4]], false, 6), [x + a, y], [x, y]], false) + ink([[x, y - b * 0.3], [x + a * 0.36, y - b * 0.46], [x + a * 0.7, y - b * 0.28], [x + a, y - b * 0.4]], 1.5)), level('ochre', X, edge, end), folds([[[X[0], edge + 48 * k], [150 * k, edge + 51 * k], [X[1], edge + 49 * k]], [[X[0], edge + 104 * k], [90 * k, edge + 102 * k], [X[1], edge + 105 * k]]], 1.2),
      bowl(cup, 'water', [[-17, -30], [-6, -32], [6, -32], [17, -30], [-11, -39], [1, -41], [12, -39]].map(([u, v], n) => soft(o(ring(u, v, 7, 5.6, 9)), n % 3 ? 'deeper' : 'night', 1.5, 4)).join('')),
      // The cord is twisted, which the short strokes show.
      ink(cord, { w: w + 3 * k, taper: 0 }), thread(cord, { w, taper: 0, step: 4 }), strokes(Array.from({ length: Math.floor(total / (9 * k)) }, (_, i): P[] => { const [[p, q], t] = at(5 * k + i * 9 * k); return move(turn([[-2.6, -w * 0.42], [2.6, w * 0.42]], t), p, q); }), 1.2 * k),
      ...Array.from({ length: 7 }, (_, i) => { const [[p, q], t] = at(first + i * gap);  const put = (o: P[]) => move(turn(o, t), p, q, k); return `<g data-c="knot">${blot(put(ring(0, 0, 10.6, 9.4, 12)))}</g>` + shape('thread', put(ring(0, 0, 8.8, 7.6, 12))) + strokes([put([[-7, 2], [-1, -3.4], [5, -5]]), put([[-4, 6], [2, 1.4], [7, 1]])], 1.7 * k); }),
      // The rest of the cord is still rolled up in a ball.
      soft(ring(...ball.slice(0, 2) as Pair, ball[2], ball[2] * 0.96, 16), 'red', 2.2, 5).replace('wash red', 'thread'), strokes([[[-26, -12], [-4, -24], [20, -20]], [[-29, -2], [-4, -14], [26, -13]], [[-29, 8], [-4, -3], [28, -4]], [[-22, 18], [-14, 4], [0, -2]], [[-12, 26], [-6, 8], [10, -2]], [[2, 28], [6, 12], [22, 0]], [[15, 24], [18, 12], [28, 4]]].map((q) => move(q as P[], ball[0], ball[1], ball[2] / 30)), 1.7 * k)].join(''); };
  return {
    ref: 'Matthew 18:21-22',
    wide: draw(W, 118, [44, 88, 108, 78], [[24, 176], [70, 156], [130, 152], [190, 166], [250, 160], [306, 146], [350, 160], [352, 192], [310, 208], [240, 206], [170, 204], [104, 208], [62, 224], [66, 250], [120, 260], [190, 252], [250, 260], [300, 270]], 22, 46, [300, 130, 1.1], [330, 246, 30], 7),
    tall: draw(T, 312, [54, 240, 180, 180], [[40, 408], [110, 380], [210, 384], [310, 404], [390, 420], [406, 470], [340, 502], [230, 500], [120, 500], [58, 536], [80, 590], [160, 604], [230, 600], [290, 622], [340, 640]], 34, 62, [330, 338, 1.7], [366, 594, 50], 10),
  };
};

// ---------- Proverbs 15:22, "in a multitude of counselors": on a hill somebody with a travelling bag looks out over a plain where roads lead to three towns, and two friends stand there too and talk it over; the thread is the strap of the bag ----------
const threeOnTheHill = (): Opening => {
  const place = (at: Spot, kind: number) => { const put = thing(at); return [[-26, 26, 18, 'paper'], [-4, 20, 30, 'glow'], [14, 24, 16, 'paper']].map(([u, a, b, cls], i) => slab(put([[Number(u), 0], [Number(u), -Number(b) - (i === kind ? 10 : 0)], [Number(u) + Number(a), -Number(b) - (i === kind ? 10 : 0)], [Number(u) + Number(a), 0]]), String(cls), 1.5) + blot(put([[Number(u) + 6, -7], [Number(u) + 6, -14], [Number(u) + 10, -14], [Number(u) + 10, -7]]), false)).join(''); };
  const draw = (f: Form, up: number, plain: number, light: Spot, towns: Spot[], roads: [P[], P[]][], woods: Spot[], crest: P[], [left, mid, right]: [At, At, At], grass: Pair[], w: number) => { const { X, end, k } = f; const m = on(mid);
    return [flat('day', ...X, -140, up + 30), sun(...light), far('water', hills(X, up, k, [8, 20, 34, 16, 36, 14, 26]), end), far('glow', hills(X, plain, k, [0, 2, 0, 3, 1, 2, 0]), end), ...roads.map((o) => path('paper', ...o)), ...woods.map(([x, y, s], i) => tree(x, y, s, i + 2)), ...towns.map((o, i) => place(o, i)), far('ochre', crest, end), tufts(grass, k),
      stands(left, 'water', 0.3), veil(left, 'paper', -1, 0.4), hand(left, -1, [[2.8, -14.4], [5.6, -14.6], [8, -17]], 0, 1, POINT), reach(left, 1, [[2.8, -14.2], [4.6, -11], [4.4, -8]], 2.1),
      stands(mid, 'paper', 0), wound(mid, 'ochre', 0.2), soft(m([[2.4, -9], [6.4, -9.2], [7.4, -5.6], [6.4, -2.6], [3, -2.8], [1.8, -5.6]]), 'ochre', 1.8, 5), folds([m([[2.6, -7.4], [4.6, -6.4], [6.8, -7.6]])], 1.6), thread(m([[-2.6, -16.4], [0.2, -12.6], [3.2, -8.8]]), { w, taper: 0 }), reach(mid, 1, [[2.8, -14.2], [5, -11.6], [5, -9]], 2.1), reach(mid, -1, [[2.8, -14.2], [4.4, -11], [4.2, -8.4]], 2.1),
      stands(right, 'deeper', -0.3), wound(right, 'paper', -0.5), beard(right, -1), hand(right, -1, [[2.8, -14.4], [5, -11.4], [7.4, -12.4]], 0), strokes([on(right)([[6.4, -14], [6.8, 0.6]])], 3 * k), reach(right, 1, [[2.8, -14.2], [4.8, -12], [6.4, -12.2]], 2.1)].join(''); };
  return {
    ref: 'Proverbs 15:22',
    wide: draw(W, 78, 96, [196, 34, 15], [[60, 112, 0.72], [204, 104, 0.6], [340, 116, 0.78]], [[[[150, 250], [120, 190], [70, 150], [58, 112]], [[190, 250], [150, 190], [90, 150], [68, 112]]], [[[186, 250], [200, 180], [196, 140], [200, 104]], [[216, 250], [218, 180], [206, 140], [207, 104]]], [[[220, 250], [262, 190], [326, 152], [336, 116]], [[262, 250], [290, 194], [342, 154], [347, 116]]]], [[134, 130, 0.3], [20, 150, 0.4], [384, 160, 0.42]], [[-130, 232], [0, 222], [120, 212], [260, 212], [390, 224], [520, 234]], [[106, 276, 142], [198, 280, 142], [292, 276, 140]], [[30, 264], [350, 270]], 4.4),
    tall: draw(T, 232, 270, [236, 128, 28], [[82, 312, 1.24], [246, 286, 0.94], [386, 322, 1.3]], [[[[150, 540], [150, 440], [90, 380], [78, 312]], [[212, 540], [190, 436], [116, 380], [96, 312]]], [[[212, 540], [246, 420], [236, 350], [240, 286]], [[262, 540], [272, 420], [252, 350], [252, 286]]], [[[270, 540], [330, 430], [372, 380], [378, 322]], [[332, 540], [366, 430], [398, 380], [396, 322]]]], [[164, 336, 0.56], [18, 420, 0.8], [432, 420, 0.8]], [[-150, 520], [0, 500], [130, 484], [300, 484], [450, 500], [600, 520]], [[134, 650, 230], [250, 660, 232], [372, 650, 228]], [[30, 610], [420, 668]], 6.2),
  };
};

// ---------- Exodus 34:28: before Mount Sinai, with a cloud on its top, two stone tablets stand whole on a rock, written all over; the thread is the border of the cloth under them ----------
const theTwoTablets = (): Opening => {
  const draw = (f: Form, down: number, peak: P[], clouds: Spot[], ledge: P[], left: Spot, right: Spot, cloth: Spot, grass: Pair[], w: number) => { const { X, end, k } = f; const c = thing(cloth);
    const tablet = (at: Spot, deg: number, seed: number) => { const put = thing(at, deg); const q = Math.sqrt(at[2]); return slab(put([[52, 0], [62, -5], [62, -106], [52, -104]]), 'deeper', 1.7 * q) + soft(put([...corner(-52, 0), ...corner(-52, -106), [-46, -128], [-26, -143], [0, -148], [26, -143], [46, -128], ...corner(52, -106), ...corner(52, 0), [0, 1]]), 'shade', 2.4 * q, 7)
      + strokes(Array.from({ length: 13 }, (_, r): P[][] => { const v = -126 + r * 9.2; const half = r === 0 ? 26 : r === 1 ? 36 : 41; const out: P[][] = []; for (let x = -half, i = 0; x < half - 3; i += 1) { const l = Math.min(half - x, 4 + rnd(i * 3 + r * 7 + seed) * 9); out.push(i % 3 ? [[x, v], [x + l, v + 0.6]] : [[x + 1, v - 2.4], [x + l * 0.6, v + 2], [x + l, v - 1]]); x += l + 3.6; } return out; }).flat().map((o) => put(o)), 1.7 * q); };
    return [flat('day', ...X, -140, down + 8), far('water', hills(X, down - 30 * k, k, [4, 16, 8, 14, 10, 20, 6]), end), soft(peak, 'deeper', 2, 8), folds(peak.slice(2, -2).filter((_, i) => i % 2 === 0).map(([x, y], i): P[] => [[x + (i - 1.5) * 6 * k, y + 26 * k], [x + (i - 1.5) * 15 * k, y + 58 * k]]), 1.6), lit(clouds.map((o) => soft(thing(o)([[-60, 0], [-76, -12], [-66, -30], [-42, -32], [-30, -50], [0, -54], [20, -42], [44, -46], [62, -28], [76, -14], [60, 0], [0, 3]]), 'paper', 1.9, 7)).join('')), far('ochre', hills(X, down, k, [0, 4, 1, 5, 2, 4, 0]), end), tufts(grass, k), soft(ledge, 'glow', 2.2, 9), folds([[ledge[1], [ledge[1][0] + 14 * k, ledge[1][1] + 30 * k]], [ledge[4], [ledge[4][0] - 16 * k, ledge[4][1] + 34 * k]]], 1.6),
      soft(c([...corner(-140, -6), [-70, -14], [0, -16], [70, -14], ...corner(140, -6), ...corner(146, 22), [70, 27], [0, 29], [-70, 27], ...corner(-146, 22)]), 'paper', 2, 7), thread(c([[-142, 14], [-70, 19], [0, 21], [70, 19], [142, 14]]), { w, taper: 0 }), tablet(left, -3, 2), tablet(right, 3, 40)].join(''); };
  return {
    ref: 'Exodus 34:28',
    wide: draw(W, 150, [[8, 176], [52, 124], [96, 92], [132, 44], [170, 24], [214, 20], [252, 46], [296, 78], [338, 122], [388, 176], [200, 186]], [[150, 44, 0.8], [250, 48, 0.86]], [[26, 288], [40, 254], [112, 238], [204, 236], [292, 238], [362, 254], [380, 288], [200, 296]], [138, 256, 1], [260, 256, 1], [200, 252, 1.08], [[12, 226], [366, 222]], 4.4),
    tall: draw(T, 360, [[-40, 400], [36, 300], [104, 236], [160, 142], [212, 104], [266, 108], [320, 160], [378, 230], [440, 300], [510, 400], [240, 420]], [[166, 146, 1.3], [304, 152, 1.4]], [[6, 688], [16, 628], [90, 600], [230, 594], [360, 600], [434, 628], [446, 688], [230, 700]], [132, 624, 1.5], [312, 624, 1.5], [224, 618, 1.32], [[20, 470], [424, 500]], 6.4),
  };
};

// ---------- Philippians 4:8, "whatever things are lovely": a wide window shows an almond tree in blossom and the hills, and on the table a phone lies face down beside a cup, with its cable pulled out; the thread is the cable ----------
const phoneFaceDown = (): Opening => {
  const BACK: P[] = [[-56, -14], [-53, -22], [-45, -25], [0, -25], [45, -25], [53, -22], [56, -14], [56, 14], [53, 22], [45, 25], [0, 25], [-45, 25], [-53, 22], [-56, 14]];
  const draw = (f: Form, edge: number, win: Frame, light: Spot, bough: P[], twigs: [P[], number][], bird: Spot, phone: Spot, cup: Spot, cable: P[], w: number) => { const { X, end, k } = f; const [x, y, a, b] = win; const p = thing(phone, -5); const q = Math.sqrt(phone[2]); const c = thing(cup); const s = thing(bird); const inside = ([u, v]: P) => u > x + 7 * k && u < x + a - 7 * k && v > y - b + 7 * k && v < y - 6 * k;
    const spots = twigs.flatMap(([o]) => curve(o, false, 25 * k).slice(1)).concat(curve(bough, false, 46 * k)).filter(inside).filter(([u, v]) => Math.hypot(u - bird[0], v - bird[1] + 10 * k) > 30 * k);
    const blossom = ([u, v]: P, i: number) => lit(Array.from({ length: 5 }, (_, j) => { const t = (j / 5) * Math.PI * 2 + rnd(i) * 2; return disc('paper', u + Math.cos(t) * 4.6 * k, v + Math.sin(t) * 4.6 * k, 4 * k, 1.2); }).join('') + disc('ochre', u, v, 1.9 * k, 1));
    const [px, py] = cable[cable.length - 1];
    return [flat('glow', ...X, -140, edge + 6),
      flat('day', x, x + a, y - b, y), sun(...light), shape('wash water', [...curve([[x, y - b * 0.3], [x + a * 0.3, y - b * 0.42], [x + a * 0.62, y - b * 0.26], [x + a, y - b * 0.4]], false, 7), [x + a, y], [x, y]], false), ink([[x, y - b * 0.3], [x + a * 0.3, y - b * 0.42], [x + a * 0.62, y - b * 0.26], [x + a, y - b * 0.4]], 1.6), shape('wash deep', [...curve([[x, y - b * 0.14], [x + a * 0.5, y - b * 0.2], [x + a, y - b * 0.12]], false, 7), [x + a, y], [x, y]], false), ink([[x, y - b * 0.14], [x + a * 0.5, y - b * 0.2], [x + a, y - b * 0.12]], 1.4),
      limb(bough, 9 * k, 4 * k, 'shade', 1.7), ...twigs.map(([o, z]) => limb(o, z * k, 1.6 * k, 'shade', 1.4)), ...spots.map(blossom), soft(s([[-20, 2], [-32, 8], [-34, 4], [-18, -6], [-6, -15], [4, -17], [8, -23], [16, -22], [19, -17], ...corner(25, -15), [18, -12], [14, -3], [4, 3], [-8, 4]]), 'deeper', 1.7, 4), blot(s(ring(14, -18, 1.3, 1.3, 6))),
      line([...box(...win), [x, y]], 3 * k), slab(box(x - 9 * k, y + 10 * k, a + 18 * k, 10 * k), 'paper', 2), level('ochre', X, edge, end), folds([[[X[0], edge + 58 * k], [150 * k, edge + 61 * k], [X[1], edge + 59 * k]]], 1.2),
      // The cup, with a handle.
      ink(c([[17, -26], [28, -24], [27, -11], [15, -8]]), 3.6 * cup[2]), soft(c([...corner(-18, -34), [-17, -12], [-11, 0], [11, 0], [17, -12], ...corner(18, -34)]), 'water', 2, 4), soft(c(ring(0, -34, 18, 4.6, 14)), 'roast', 1.8, 4),
      // The phone from behind: a rounded back and the lenses.
...[5, 0].map((d) => soft(p(BACK.map(([u, v]): P => [u - v * 0.35, v * 0.8 + d])), d ? 'shade' : 'night', 2 * q, 9)), soft(p([[-30, -13], [-28, -17], [-8, -17], [-6, -13], [-12, 1], [-15, 4], [-34, 4], [-36, 0]]), 'deep', 1.6 * q, 5), ...[[-24, -11], [-13, -11], [-28, -2]].map(([u, v]) => blot(p(ring(u, v, 4, 3.4, 9)))),
      thread(cable, { w, taper: 0 }), slab(move([[-2, -5], [15, -5], [15, 5], [-2, 5]], px, py, k), 'paper', 1.7), blot(move([[15, -3], [22, -3], [22, 3], [15, 3]], px, py, k), false)].join(''); };
  return {
    ref: 'Philippians 4:8',
    wide: draw(W, 190, [98, 160, 262, 140], [312, 58, 17], [[356, 128], [310, 108], [254, 96], [196, 72], [140, 62]], [[[[300, 104], [276, 76], [240, 54]], 5], [[[236, 90], [214, 114], [176, 122]], 5], [[[200, 74], [184, 48], [160, 36]], 4], [[[326, 114], [338, 86], [344, 62]], 4]], [262, 91, 0.86], [134, 242, 1], [44, 214, 1.2], [[388, 214], [330, 210], [282, 220], [268, 240], [292, 254], [318, 244], [300, 230], [262, 234], [214, 262]], 5),
    tall: draw(T, 456, [58, 400, 336, 290], [330, 176, 28], [[390, 330], [330, 296], [250, 276], [170, 228], [92, 206]], [[[[318, 292], [286, 234], [226, 190]], 5], [[[226, 268], [196, 312], [130, 326]], 5], [[[176, 230], [152, 180], [116, 154]], 4], [[[352, 306], [372, 250], [378, 206]], 4]], [262, 276, 1.4], [158, 566, 1.6], [76, 494, 1.7], [[460, 500], [380, 490], [316, 512], [310, 552], [356, 566], [386, 542], [352, 524], [306, 540], [286, 600], [330, 642]], 7),
  };
};

// ---------- Matthew 5:23-24: a basket with a gift stands before the altar in the court of the temple, and the man who brought it is already on his way out at the gate, to the houses where his brother lives; the thread is the cord round the basket ----------
const theGiftWaits = (): Opening => {
  const draw = (f: Form, wall: number, floor: number, gate: Frame, homes: [number, number, number, number, string][], trail: [P[], P[]], altar: Spot, gift: Spot, man: At, w: number) => { const { X, end, k } = f; const [x, y, a, b] = gate; const t = thing(altar); const q = Math.sqrt(altar[2]); const g = thing(gift); const m = on(man);
    return [flat('day', ...X, -140, wall + 60), slab([[X[0], floor + 4], [X[0], wall], [X[1], wall], [X[1], floor + 4]], 'glow', 2), folds(Array.from({ length: 16 }, (_, i): P[] => { const u = X[0] + 20 + i * 42; const v = wall + (20 + rnd(i) * 80) * k; return [[u, v], [u + 18 * k, v + 1]]; }), 1.3),
      flat('day', x, x + a, y - b, y), shape('wash water', [[x, y - b * 0.36], [x + a * 0.4, y - b * 0.5], [x + a, y - b * 0.4], [x + a, y], [x, y]], false), ink([[x, y - b * 0.36], [x + a * 0.4, y - b * 0.5], [x + a, y - b * 0.4]], 1.5), ...homes.map((o) => house(...o) + blot(box(o[0] + o[2] * 0.4, o[1], o[2] * 0.2, o[3] * 0.44), false)), level('ochre', X, floor, end), path('paper', ...trail),
      slab(box(x - 13 * k, y + 4 * k, 13 * k, b + 10 * k), 'paper', 1.9), slab(box(x + a, y + 4 * k, 13 * k, b + 10 * k), 'paper', 1.9), slab(box(x - 19 * k, y - b - 4 * k, a + 38 * k, 14 * k), 'paper', 2),
      // The altar: rough stones, four horns at its corners, a small fire.
      ...[[-26, -106], [0, -110], [24, -106]].map(([u, v]) => limb(t([[u - 16, v + 8], [u + 18, v + 2]]), 7 * altar[2], 6 * altar[2], 'roast', 1.7 * q)), soft(t([[-20, -110], [-25, -124], [-17, -138], [-13, -128], [-7, -152], [1, -166], [7, -146], [13, -134], [18, -146], [25, -126], [21, -110], [0, -106]]), 'ochre', 1.9 * q, 4), lit(soft(t([[-9, -109], [-10, -120], [-2, -138], [6, -124], [10, -112], [0, -107]]), 'paper', 1.5 * q, 4)), strokes([t([[2, -176], [-6, -192], [8, -210], [-2, -230]])], 1.8 * q),
      slab(t([[-62, 0], [-58, -96], [58, -96], [62, 0]]), 'shade', 2.2 * q), folds([[[-60, -32], [60, -31]], [[-59, -64], [59, -65]], [[-26, -96], [-26, -65]], [[18, -96], [18, -65]], [[-42, -64], [-42, -32]], [[2, -64], [2, -32]], [[38, -64], [38, -32]], [[-20, -32], [-20, 0]], [[24, -32], [24, 0]]].map((o) => t(o as P[])), 1.6 * q), slab(t([[-68, -92], [-68, -104], [68, -104], [68, -92]]), 'paper', 2 * q), ...[-60, 60].map((u) => soft(t([[u - 8, -103], [u + Math.sign(u) * 3, -122], [u + 8, -103]]), 'paper', 1.9 * q, 4)),
      basket(gift, 'ochre', [[-15, -34], [2, -38], [16, -34]].map(([u, v]) => soft(g([[u - 13, v + 5], [u - 11, v - 6], [u, v - 10], [u + 11, v - 6], [u + 13, v + 5]]), 'glow', 1.8, 4)).join('')), thread(g([[-28, -20], [0, -14], [28, -20]]), { w, taper: 0 }), thread(g([[8, -15], [14, -5], [11, 3]]), { w: w * 0.8, taper: 0.2 }), thread(g([[8, -15], [20, -9], [23, 1]]), { w: w * 0.8, taper: 0.2 }),
      strides(man, 1, 'deeper', 1), wound(man, 'paper', 1.2), folds([m([[-3.9, -9.6], [0, -8.8], [4.2, -9.6]])], 2.2 * k), reach(man, 1, [[2.6, -14.2], [5.4, -11.6], [7.4, -12.8]], 2.1), reach(man, -1, [[2.4, -14.2], [5, -11], [6, -8.2]], 2.1)].join(''); };
  return {
    ref: 'Matthew 5:23-24',
    wide: draw(W, 76, 206, [262, 206, 98, 118], [[266, 196, 34, 24, 'paper'], [318, 188, 40, 30, 'glow']], [[[120, 310], [226, 262], [286, 232], [296, 206]], [[230, 330], [306, 280], [340, 240], [334, 206]]], [104, 246, 0.96], [186, 270, 0.88], [296, 256, 136], 4),
    tall: draw(T, 246, 472, [256, 472, 158, 204], [[262, 456, 56, 42, 'paper'], [346, 444, 64, 54, 'glow']], [[[100, 730], [240, 610], [308, 530], [318, 472]], [[270, 740], [350, 640], [390, 560], [382, 472]]], [120, 560, 1.48], [206, 646, 1.5], [326, 592, 226], 6),
  };
};

// ---------- Micah 7:8, "When I fall, I will arise": on a stony road before sunrise a traveller gets up again with the help of a staff; the rolled mat still lies on the ground, and it is growing light over the hills; the thread is the cord round the mat ----------
const gettingUp = (): Opening => {
  const draw = (f: Form, glow: number, up: number, down: number, light: Spot, stars: number, trail: [P[], P[]], him: At, bundle: Spot, stones: Spot[], grass: Pair[], w: number) => { const { X, end, k } = f; const b = thing(bundle); const h = on(him); const q = Math.sqrt(bundle[2]);
    return [flat('night', ...X, -140, glow + 10), sky(...X, glow - 34 * k, stars, k, () => false), field('deeper', [[X[0], glow - 26 * k], [light[0], glow - 40 * k], [X[1], glow - 22 * k]], up + 30), field('ochre', [[X[0], glow + 14 * k], [light[0] - 60 * k, glow], [light[0], glow - 10 * k], [light[0] + 60 * k, glow - 2 * k], [X[1], glow + 12 * k]], up + 30), lit(shape('wash paper', ring(...light, light[2], 24))), far('water', hills(X, up, k, [10, 28, 14, 34, 4, 26, 12]), end), far('deep', hills(X, down, k, [0, 5, 2, 6, 1, 5, 3]), end), path('glow', ...trail), tufts(grass, k), ...stones.map((o) => rock(...o, 'shade')),
      // The bundle: a rolled mat with a cord round it in two places.
      soft(b([...corner(-34, -30), [0, -32], ...corner(38, -30), [46, -15], ...corner(38, 1), [0, 3], ...corner(-34, 1)]), 'deeper', 2 * q, 6), folds([b([[-20, -22], [6, -23], [34, -22]]), b([[-20, -7], [8, -6], [34, -7]])], 1.4 * q), soft(b(ring(-34, -14.5, 11, 15.5, 14)), 'glow', 2 * q, 5), ink(b([[-34, -14], [-30, -17], [-34, -22], [-40, -16], [-36, -6], [-28, -8], [-26, -18]]), 1.7 * q), ...[-8, 20].map((u) => thread(b([[u, -31.6], [u + 5, -15], [u, 2.6]]), { w: w * 1.1, taper: 0 })), thread(b([[25, -15], [35, -20], [37, -11], [25, -14], [32, -6]]), { w: w * 0.7, taper: 0.1 }),
      // Both knees have left the ground, one foot stands ahead and the other pushes off.
      strokes([h([[14, 0.6], [12.8, -20.6]])], 4.2 * k), blot(h([[-9, -2.6], [-11, -4], [-12, -2.6], [-10.2, 0.8], [-8.6, 0.8], [-7.4, -0.8]])), blot(h([[6.6, -1.6], [9.4, -1.8], [12.2, -0.2], [12, 0.8], [6.6, 0.8]])), soft(h([[-10, -1.6], [-8.8, -4.4], [-5, -7.4], [-4, -12], [-1, -16.4], [2.2, -17.4], [5, -14.6], [5.4, -11.4], [9.6, -10.8], [10.8, -8.2], [9.8, -1.2], [6.4, -1], [6, -5.6], [2.6, -5.4], [-0.6, -3.8], [-4.4, -2.4], [-7.6, 0.2]]), 'paper', 2, 5), folds([h([[5, -11.2], [0, -8]]), h([[5.8, -6], [2, -7.6]]), h([[-4.6, -7], [-1.8, -5]])], 1.4), face(him, 3.4, -20), wound(him, 'water', 3.4, 0.6), hand(him, 1, [[3, -14.4], [7, -14], [11.6, -16.4]], 0), reach(him, 1, [[2.4, -13.6], [6.4, -11.4], [13.2, -12.6]], 2.1)].join(''); };
  return {
    ref: 'Micah 7:8',
    wide: draw(W, 104, 134, 186, [306, 116, 15], 34, [[[-130, 268], [60, 262], [200, 244], [280, 214], [300, 184]], [[-130, 330], [120, 300], [270, 276], [326, 224], [322, 184]]], [190, 266, 152], [70, 276, 0.92], [[284, 262, 0.7], [40, 236, 0.7], [354, 230, 0.8]], [[24, 220], [356, 272]], 3.8),
    tall: draw(T, 316, 374, 466, [344, 336, 25], 60, [[[-150, 640], [60, 620], [230, 570], [320, 510], [338, 462]], [[-150, 760], [160, 716], [320, 660], [390, 540], [372, 462]]], [210, 640, 262], [74, 676, 1.3], [[400, 676, 1.2], [50, 560, 1.1], [420, 560, 1.2]], [[30, 520], [408, 640]], 5.6),
  };
};

// ---------- Proverbs 12:1, "loves correction": in a workshop a new stool stands crooked on the bench; the old carpenter points at the leg that is too short, and the young one bends down to it and looks; the thread is the measuring cord that hangs from the seat ----------
const theShortLeg = (): Opening => {
  const draw = (f: Form, floor: number, bench: Frame, stool: Spot, master: At, pupil: At, saw: Spot, shelf: Frame, w: number) => { const { X, end, k } = f; const [x, y, a, b] = bench; const s = thing(stool, 8, -1); const q = Math.sqrt(stool[2]); const z = stool[2]; const g = thing(saw); const top = y - b;
    return [flat('glow', ...X, -140, floor + 4), level('shade', X, floor, end),
      // On the wall: a saw and a shelf with two jars.
      soft(g([...corner(-46, -7), ...corner(38, -13), ...corner(38, 13), ...corner(-46, 3)]), 'paper', 1.8, 5), strokes([g(Array.from({ length: 21 }, (_, i): P => [-44 + i * 4, (i % 2 ? 8 : 4) + i * 0.42]))], 1.4), soft(g([[36, -16], [58, -17], [66, -6], [60, 13], [36, 15]]), 'ochre', 1.8, 5), soft(g(ring(50, -1, 6, 7, 9)), 'glow', 1.6, 4), slab(box(...shelf), 'ochre', 1.8), jar(shelf[0] + shelf[2] * 0.28, shelf[1] - shelf[3], 0.66 * k, 'water'), jar(shelf[0] + shelf[2] * 0.7, shelf[1] - shelf[3], 0.5 * k, 'deeper'),
      stands(master, 'water', 0.4), wound(master, 'paper', 0.6), beard(master, 1.4), stands(pupil, 'paper', -1.4), soft(on(pupil)([[-4.8, -20.2], [-5, -23], [-2.8, -25], [0.4, -24.6], [2, -22], [1.4, -18.8], [-0.2, -21.6]]), 'deeper', 1.7, 4), reach(pupil, 1, [[2, -14.2], [4.4, -11], [3.6, -8.6]], 2.1),
      ...[0.06, 0.86].map((t) => slab(box(x + a * t, y, a * 0.08, b), 'ochre', 2)), slab(box(x, top + 13 * k, a, 13 * k), 'ochre', 2.2), folds([[[x + a * 0.1, top + 7 * k], [x + a * 0.5, top + 6 * k], [x + a * 0.9, top + 7 * k]]], 1.4),
      // The stool: three legs, and the left one is short.
      ...([[[-24, -58], [-36, 0]], [[0, -58], [0, -4]], [[24, -58], [31, -10]]] as P[][]).map((o) => limb(s(o), 10 * z, 7.4 * z, 'ochre', 1.9 * q)), slab(s([[-44, -58], [-44, -71], [44, -71], [44, -58]]), 'ochre', 2.2 * q), folds([s([[-38, -65], [-6, -63], [38, -65]])], 1.4 * q),
      thread([s([[-41, -70]])[0], [s([[-41, -70]])[0][0] + 5 * z, s([[-41, -64]])[0][1] + 6 * z], [s([[-41, -70]])[0][0] + 5 * z, top - 5 * z]], { w, taper: 0 }), blot(move(ring(0, 0, 4.6, 5.4, 9), s([[-41, -70]])[0][0] + 5 * z, top - 6 * z, z)),
      hand(master, 1, [[2.8, -14.2], [4.4, -11.4], [6.4, -12.2]], 6, 1, POINT), reach(master, -1, [[2.8, -14.2], [5, -11.2], [4.6, -9]], 2.1), hand(pupil, -1, [[3.6, -14], [5, -11.4], [5.2, -10.4]], 0),
      // Curls of wood lie on the floor.
      folds([0.2, 0.42, 0.66, 0.8].map((t, i): P[] => move([[-8, 2], [-2, -6], [6, -4], [5, 3], [-1, 2], [1, -2]], x + a * t, floor + (18 + (i % 2) * 20) * k, k)), 1.7)].join(''); };
  return {
    ref: 'Proverbs 12:1',
    wide: draw(W, 236, [56, 274, 276, 86], [200, 194, 1.16], [82, 262, 178], [306, 262, 170], [196, 44, 0.92], [296, 66, 84, 6], 3.8),
    tall: draw(T, 540, [24, 640, 402, 154], [256, 495, 1.66], [78, 610, 292], [384, 610, 276], [214, 160, 1.6], [300, 250, 130, 10], 5.4),
  };
};

// ---------- 1 Samuel 16:7, 11: Samuel has come with his horn of oil, and seven tall brothers stand before the house; he turns to look at the field path, where the youngest comes home with the sheep; the thread is the strap of the horn ----------
const theYoungestComes = (): Opening => {
  const sheep = ([x, y, s]: Spot, dir: Side) => { const put = thing([x, y, s], 0, dir); return strokes([-11, -5, 6, 11].map((a) => put([[a, -8], [a, 0]])), 2.8 * s) + lit(soft(put([[-17, -9], [-20, -16], [-14, -23], [-6, -24], [2, -26], [11, -23], [16, -17], [13, -9], [3, -7], [-8, -7]]), 'paper', 1.7, 5) + strokes([put([[-10, -17], [-6, -15], [-3, -18]]), put([[2, -14], [6, -12], [9, -15]])], 1.2)) + blot(put([[11, -24], [17, -29], [25, -23], [26, -18], [20, -16], [14, -17]])); };
  const draw = (f: Form, up: number, down: number, light: Spot, home: Frame, trail: [P[], P[]], boy: At, flock: [Spot, Side][], sons: [At, string, string][], samuel: At, grass: Pair[], w: number) => { const { k } = f; const s = on(samuel); const d = on(boy, -1);
    return [country(f, up, down, light, ['day', 'water', 'glow'], [2, 8, 4, 12, 24, 40, 30]), path('paper', ...trail), ...flock.map((o) => sheep(...o)), strokes([d([[6.4, -21], [6, 0.6]])], 2.2 * k), strides(boy, -1, 'ochre', 0.8), wound(boy, 'paper', -0.9), reach(boy, -1, [[2.4, -14.2], [4.6, -12], [6.4, -13.4]], 2.1), house(...home, 'glow'), slab(box(home[0] + home[2] * 0.36, home[1], home[2] * 0.2, home[3] * 0.62), 'deeper', 1.9), tufts(grass, k),
      ...sons.map(([a, robe, cloth], i) => `<g data-c="son">${stands(a, robe, 0.2)}</g>` + (cloth ? wound(a, cloth, 0.4) : '') + (i === 5 ? folded(a) : '')),
      stands(samuel, 'paper', 0.4), soft(s([[-4.9, -0.6], [-4.4, -9], [-3.4, -15.4], [-1.2, -17.8], [1, -17.4], [-0.6, -11], [-1.2, -0.4]]), 'deeper', 1.9, 6), wound(samuel, 'ochre', 0.8), lit(soft(s([[-0.6, -19.8], [1.6, -18.8], [4, -20], [4.4, -17.4], [3, -14.8], [1.2, -14.8], [-0.4, -17.2]]), 'shade', 1.6, 4)),
      thread(s([[-1, -17.2], [0.6, -13.6], [3.2, -10.6]]), { w, taper: 0 }), soft(s([[1.6, -10.2], [4.6, -11.6], [6.4, -10], [6.4, -6.6], [4.6, -3.4], [3.2, -2.6], [3.8, -5.4], [3, -8]]), 'ochre', 1.9, 4), soft(s([[1.4, -10.4], [3, -12], [5, -12], [4.8, -10.8], [3, -9.6]]), 'shade', 1.6, 4), hand(samuel, 1, [[2.8, -14.4], [5.4, -11.8], [8.2, -12.4]], 0), strokes([s([[-6.4, -17], [-6.8, 0.6]])], 3.4 * k), reach(samuel, -1, [[2.8, -14.2], [5, -12.2], [6.5, -13]], 2.1)].join(''); };
  return {
    ref: '1 Samuel 16:7',
    wide: draw(W, 104, 160, [226, 36, 15], [-60, 214, 210, 138], [[[200, 300], [270, 262], [300, 232], [350, 206], [520, 186]], [[300, 330], [350, 280], [376, 246], [420, 226], [520, 210]]], [338, 222, 72], [[[366, 206, 0.6], -1], [[374, 226, 0.7], -1], [[384, 194, 0.5], -1]], [[[24, 254, 102], 'shade', 'paper'], [[52, 258, 108], 'ochre', ''], [[80, 254, 100], 'water', 'glow'], [[108, 258, 110], 'paper', 'water'], [[136, 254, 102], 'deeper', ''], [[164, 258, 106], 'glow', 'ochre'], [[192, 254, 124], 'water', '']], [234, 280, 142], [[208, 200], [310, 280]], 4),
    tall: draw(T, 262, 380, [330, 120, 28], [-40, 470, 300, 230], [[[250, 740], [330, 640], [320, 540], [340, 470], [600, 410]], [[400, 740], [440, 640], [410, 540], [430, 500], [600, 450]]], [376, 478, 104], [[[414, 454, 1], -1], [[424, 480, 1.1], -1], [[438, 434, 0.8], -1]], [[[32, 596, 140], 'shade', 'paper'], [[68, 604, 150], 'ochre', ''], [[104, 596, 138], 'water', 'glow'], [[140, 604, 152], 'paper', 'water'], [[176, 596, 142], 'deeper', ''], [[212, 604, 146], 'glow', 'ochre'], [[248, 596, 172], 'water', '']], [308, 664, 230], [[270, 440], [420, 660]], 5.8),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/37-the-ten-commandments': theTwoTablets,
  'new/16-forgiving-others': sevenKnots,
  'new/77-making-amends': theGiftWaits,
  'new/118-receiving-criticism': theShortLeg,
  'new/17-money-and-giving': theOpenChest,
  'new/45-contentment': atHerOwnDoor,
  'new/127-when-things-go-well': theGoodLand,
  'new/109-envy': lookingBack,
  'new/18-work-and-study': threeAtWork,
  'new/90-out-of-work': ruthSetsOut,
  'new/106-when-plans-fail': gettingUp,
  'new/70-using-time': antsWithGrain,
  'new/42-rest-and-sabbath': theBeastsRest,
  'new/121-caring-for-the-body': theYoungestComes,
  'new/53-phones-and-screens': phoneFaceDown,
  'new/19-making-decisions': threeOnTheHill,
};
/** The pictures of the unit "living" for new believers, by lesson id. */
export const NEW_LIVING = slimmed(DRAWN);

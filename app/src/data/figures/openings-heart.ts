// The opening pictures of the path for new believers (new), unit "living-heart": fourteen lessons on what goes on inside us. The rules are at the top of openings.ts.
// Some readers are afraid, worn out or ashamed, or have been hurt by others: the pictures are calm, nobody is alone in the dark, and nobody here stands over anyone else.
// God and Jesus are not drawn, and no picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { blot, box, corner, field, ink, line, move, n1, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { far, folds, on, reach, rock, sleeve, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, flame, house, lamp, sits, sky, wound } from './openings22.ts';
import { jar } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
type Frame = [number, number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** Points on a thing that stands on (x, y). */
const thing = ([x, y, s]: Spot, deg = 0, dir: Side = 1) => (o: P[]) => move(deg ? turn(o, deg) : o, x, y, dir * s, s);
/** A bough, a leg or a board: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 6); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; }); const o = [...side(1), ...side(-1).reverse()]; return shape(`wash ${cls}`, o, false) + ink([...o, o[0]], { w, step: 9, taper: 0.1 }); };
/** A round thing with a dark edge: two circles, which cost few points. */
const disc = (cls: string, x: number, y: number, a: number, w = 1.7) => ['ink', `wash ${cls}`].map((c, i) => { const q = n1(a + (i ? -w / 2 : w / 2)); return `<path class="${c}" d="M${n1(x - Number(q))} ${n1(y)}a${q} ${q} 0 1 0 ${n1(2 * Number(q))} 0a${q} ${q} 0 1 0 ${n1(-2 * Number(q))} 0z"/>`; }).join('');
/** The same points on the other side as well, for a leaf that hangs down from (0, 0). */
const both = (half: P[], tip: P): P[] => [...half, tip, ...half.map(([u, v]): P => [-u, v]).reverse()];
/** A flat round loaf. */
const bread = ([x, y, s]: Spot, cls = 'ochre') => soft(move([[-30, 0], [-28, -11], [-14, -18], [0, -19.5], [14, -18], [28, -11], [30, 0], [14, 4], [-14, 4]], x, y, s), cls, 2, 5) + folds([[-12, -13], [0, -14], [12, -13]].map(([a, b]): P[] => move([[a - 3, b - 1], [a + 3, b + 7]], x, y, s)), 1.6);
/** An open hand seen from the side, about 130 long, that points to the left with the palm up. */
const upward = (put: (o: P[]) => P[], w: number) => blot(put([...corner(66, -10), [40, -15], [22, -17], [10, -27], [-1, -36], [-9, -35], [-8, -27], [0, -15], [-4, -8], [-22, -5], [-44, -7], [-64, -11], [-70, -8], [-68, -2], [-46, 7], [-22, 14], [6, 19], [34, 17], ...corner(66, 12)]), true, 3) + strokes([put([[-10, 4], [-34, 1], [-58, -4]]), put([[4, -6], [12, 2], [14, 8]])], w, 'wash paper');

// ---------- Matthew 6:26: birds fly over a field that has been reaped, others pick up grains among the stubble, and the barn stands far back; the thread is the straw that one bird carries ----------
/** A bird that flies to the right, about 60 long. */
const flies = (at: Spot, dir: Side, deg: number, cls: string, up = 1) => { const put = thing(at, deg, dir); return soft(put([[1, -4], [10, -16 * up], [22, -30 * up], [25, -22 * up], [20, -11 * up], [11, -3]]), 'shade', 1.6, 5 + 1.5 * at[2])
  + soft(put([[-17, 0], [-32, -5], [-34, 0], [-31, 5], [-16, 3], [-4, 7], [8, 6], [16, 1], [21, -1], ...corner(28, -2.6), [21, -6.4], [15, -8.6], [6, -6], [-6, -3]]), cls, 1.9, 5 + 1.5 * at[2]) + blot(put(ring(17, -4.2, 1.5, 1.5, 6)))
  + soft(put([[-8, -2], [-16, -14 * up], [-26, -33 * up], [-22, -36 * up], [-10, -29 * up], [2, -18 * up], [8, -3]]), cls === 'deeper' ? 'water' : 'deeper', 1.8, 5 + 1.5 * at[2]) + folds([put([[-19, -29 * up], [-8, -16 * up]]), put([[-15, -17 * up], [-6, -9 * up]])], 1.3); };
/** A sparrow that sits, about 60 long, with its feet on (x, y); `look` turns the head: 1 forward, -1 back over the shoulder, and `bow` lowers it. */
const sparrow = (at: Spot, dir: Side, look: Side = 1, bow = 0) => { const put = thing(at, 0, dir); const h = (o: P[]) => put(move(turn(o, bow), 9 + bow * 0.12, -31 + bow * 0.24, look, 1)); return strokes([put([[-3, -4], [-4, 1]]), put([[5, -4], [6, 1]])], 2)
  + soft(put([[-15, -10], [-34, -4], [-38, 1], [-34, 4], [-14, -2]]), 'shade', 1.7, 5 + 1.5 * at[2]) + soft(put([[-18, -10], [-12, -23], [0, -32], [12, -33], [19, -24], [18, -12], [9, -4], [-4, -3]]), 'glow', 1.9, 5 + 1.5 * at[2])
  + soft(h([[-11, 1], [-9, -8], [0, -12], [9, -8], [11, 0], [6, 8], [-5, 8]]), 'glow', 1.8, 5 + 1.5 * at[2]) + shape('wash shade', h([[-10, -2], [-8, -9], [0, -11.4], [8, -8], [9.6, -3.4], [0, -4]])) + soft(h([...corner(9.6, -4), ...corner(18, -0.6), ...corner(10, 2.6)]), 'ochre', 1.4, 5 + 1.5 * at[2]) + blot(h(ring(5, -2.4, 1.7, 1.7, 7)))
  + soft(put([[-26, -7], [-15, -20], [0, -26], [7, -19], [2, -11], [-10, -8]]), 'ochre', 1.8, 5 + 1.5 * at[2]) + folds([put([[-18, -10], [-6, -17]]), put([[-10, -10], [0, -16]])], 1.4); };
const birdsOverTheField = (): Opening => {
  const draw = (X: Pair, hills: P[], barn: Frame, woods: Spot[], land: P[], bottom: number, rows: number, air: [Spot, Side, number, string, number][], ground: [Spot, Side, number][], k: number, w: number) => { const [first] = air; const beak = thing(first[0], first[2], first[1]); const top = land[1][1];
    return [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, bottom), ...woods.map((o) => tree(...o)), house(...barn, 'glow'), slab(box(barn[0] + barn[2] * 0.36, barn[1], barn[2] * 0.26, barn[3] * 0.56), 'shade', 1.7), far('ochre', land, bottom),
      // The stubble stands in rows that grow larger towards us.
      folds(Array.from({ length: rows }, (_, r) => { const t = (r + 0.7) / rows; const y = top + 10 * k + (bottom - top - 24 * k) * t ** 1.5; const gap = (18 + 20 * t) * k; return Array.from({ length: Math.ceil((X[1] - X[0] - 100 * k) / gap) }, (_, i): P[] => { const x = X[0] + 50 * k + (i + rnd(i + r * 9) * 0.5) * gap; const h = (4 + 7 * t) * k; return [[x, y], [x + (rnd(i * 3 + r) - 0.5) * 3 * k, y - h]]; }); }).flat(), 1.7 * Math.sqrt(k)),
      ...ground.map(([p, d, b]) => sparrow(p, d, 1, b)), ...air.map(([p, d, a, c, u]) => flies(p, d, a, c, u)), thread(beak([[22, 12], [25, 3], [26.4, -4], [32, -14], [40, -19]]), { w, taper: 0.2 })].join(''); };
  return {
    ref: 'Matthew 6:26',
    wide: draw(WIDE_X, [[-130, 168], [-20, 148], [90, 164], [210, 142], [340, 160], [520, 144]], [298, 200, 62, 42], [[382, 202, 0.5], [30, 200, 0.42]], [[-130, 202], [100, 196], [300, 201], [520, 194]], 289, 6, [[[196, 86, 1.75], 1, -10, 'glow', 1], [[72, 62, 1.15], 1, -16, 'deeper', -0.7], [[318, 48, 1.1], 1, -20, 'glow', 1], [[110, 132, 0.8], 1, 4, 'shade', 1], [[348, 116, 0.8], 1, 8, 'deeper', -0.6], [[262, 24, 0.7], 1, -8, 'shade', 1]], [[[82, 264, 1.05], 1, 40], [[150, 248, 0.86], -1, 34], [[302, 270, 1.1], -1, 0]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 420], [-20, 384], [90, 412], [210, 374], [340, 404], [600, 372]], [310, 474, 104, 72], [[442, 478, 0.9], [40, 474, 0.8]], [[-150, 476], [100, 466], [300, 474], [600, 464]], 689, 7, [[[214, 236, 2.5], 1, -10, 'glow', 1], [[92, 116, 1.7], 1, -16, 'deeper', -0.7], [[356, 124, 1.6], 1, -20, 'glow', 1], [[84, 338, 1.2], 1, 4, 'shade', 1], [[378, 312, 1.2], 1, 8, 'deeper', -0.6], [[238, 50, 1.1], 1, -8, 'shade', 1]], [[[96, 622, 1.6], 1, 40], [[212, 568, 1.3], -1, 34], [[346, 646, 1.7], -1, 0]], 1.6, 5),
  };
};

// ---------- Ephesians 4:26, the evening: the low sun stands in the open gate of a village, just above the hills, and nobody is in the street; the thread is the rim of the sun ----------
const sunInTheGate = (): Opening => {
  const draw = (X: Pair, wall: number, foot: number, bottom: number, [gx, gt, gw]: Spot, [sx, sy, sr]: Spot, hills: P[], road: [P[], P[]], jars: [number, number, number, string][], bench: Frame, grass: Pair[], k: number, w: number) => { const R = gw / 2; const c = gx + R; const spring = gt + R; const low = hills.map(([, y]) => y); const hill = Math.min(...low);
    const arch = (r: number): P[] => Array.from({ length: 15 }, (_, i): P => { const a = Math.PI + (i / 14) * Math.PI; return [c + Math.cos(a) * r, spring + Math.sin(a) * r]; });
    const hole: P[] = [[gx, foot + 1], ...arch(R), [gx + gw, foot + 1]]; const rim = Array.from({ length: 25 }, (_, i): P => { const a = Math.PI + (i / 24) * Math.PI; return [sx + Math.cos(a) * sr, sy + Math.sin(a) * sr]; });
    const stones = (rows: number) => folds(Array.from({ length: rows * 9 }, (_, i): P[] => { const r = Math.floor(i / 9); const x = X[0] + ((i % 9) + rnd(i) * 0.7) * ((X[1] - X[0]) / 9); const y = wall + (foot - wall) * ((r + 0.8) / (rows + 0.6)); return [[x, y], [x + (14 + rnd(i + 4) * 16) * k, y + 0.6]]; }).filter(([[a, b], [d]]) => d < gx - 24 * k || a > gx + gw + 24 * k || b < gt - 26 * k), 1.6);
    return [flat('day', ...X, -140, wall + 8),
      shape('wash paper', hole, false), shape('wash glow', hole, false), shape('wash ochre', [...rim, [sx + sr, hill + 30 * k], [sx - sr, hill + 30 * k]], false), thread(rim, { w, taper: 0 }),
      shape('wash water', [...curve(hills, false, 6), [gx + gw, foot], [gx, foot]], false), ink(hills, 1.6), shape('wash ochre', [[gx, foot - (foot - hill) * 0.4], [gx + gw, foot - (foot - hill) * 0.44], [gx + gw, foot + 1], [gx, foot + 1]], false),
      // The wall lies round the opening; it is one shape with a hole, so that the sun is never covered.
      `<path class="wash shade" fill-rule="evenodd" d="M${[[X[0], wall], [X[1], wall], [X[1], foot], [X[0], foot]].map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L')}ZM${[...hole].reverse().map(([a, b]) => `${n1(a)} ${n1(b)}`).join('L')}Z"/>`,
      stones(4), ink([[X[0], wall], [(X[0] + X[1]) / 2, wall + 1], [X[1], wall]], 2), ...Array.from({ length: Math.ceil((X[1] - X[0]) / (46 * k)) }, (_, i) => slab(box(X[0] + (i * 46 + 6) * k, wall + 1, 26 * k, 17 * k), 'shade', 1.8)),
      line([[gx, foot], [gx, spring]], 2.4 * k), line([[gx + gw, foot], [gx + gw, spring]], 2.4 * k), slab(box(gx - 21 * k, spring + 8 * k, 24 * k, 8 * k), 'glow', 1.7), slab(box(gx + gw - 3 * k, spring + 8 * k, 24 * k, 8 * k), 'glow', 1.7), ink(arch(R), { w: 2.4 * k, taper: 0 }), ink(arch(R + 17 * k), { w: 1.9 * k, taper: 0 }), folds([1, 3, 5, 7, 9, 11, 13].map((i) => [arch(R)[i], arch(R + 17 * k)[i]]), 1.6 * k),
      level('water', X, foot, bottom), path('glow', ...road), tufts(grass, k), slab(box(...bench), 'ochre', 2), ...jars.map(([a, b, s, cls]) => jar(a, b, s, cls))].join(''); };
  return {
    ref: 'Ephesians 4:26',
    wide: draw(WIDE_X, 40, 222, 289, [128, 66, 134], [195, 168, 40], [[128, 172], [162, 164], [200, 170], [232, 160], [262, 166]], [[[128, 222], [110, 250], [84, 300]], [[262, 222], [280, 250], [306, 300]]], [[60, 240, 1.2, 'deeper'], [88, 250, 0.9, 'ochre']], [306, 246, 66, 22], [[36, 272], [350, 276]], 1, 4.6),
    tall: draw(TALL_X, 190, 520, 689, [106, 246, 238], [225, 424, 74], [[106, 428], [166, 414], [230, 426], [288, 408], [344, 418]], [[[106, 520], [76, 590], [30, 720]], [[344, 520], [374, 590], [420, 720]]], [[40, 562, 1.8, 'deeper'], [84, 584, 1.3, 'ochre']], [374, 566, 100, 34], [[24, 650], [420, 610]], 1.6, 7),
  };
};

// ---------- Genesis 3:7: in the garden, in the evening, fig leaves that have been sewn together lie over a stone with the needle beside them, and nobody is there; the thread sews the leaves ----------
const sewnFigLeaves = (): Opening => {
  const FIG = both([[3, -3], [12, -7], [24, -4], [29, 5], [24, 14], [15, 18], [28, 18], [40, 27], [39, 39], [29, 43], [15, 36], [18, 48], [12, 62]], [0, 70]);
  const leaf = (at: Spot, deg: number, cls: string) => { const put = thing(at, deg); return soft(put(FIG), cls, 1.9, 6 * Math.sqrt(at[2])) + folds([put([[0, 0], [0.6, 30], [0, 58]]), ...([1, -1] as Side[]).flatMap((d) => [put([[0, 6], [d * 10, 5], [d * 20, 3]]), put([[0, 18], [d * 14, 24], [d * 28, 32]])])], 1.5); };
  const draw = (X: Pair, light: Spot, hills: P[], lawn: P[], bottom: number, trees: [number, number, number, number, string][], stone: P[], leaves: [Spot, number, string][], seam: P[], needle: [P, P], grass: Pair[], k: number, w: number) => [flat('glow', ...X, -140, lawn[0][1] + 20), sun(...light), far('water', hills, bottom), ...trees.map((o) => tree(...o)), far('deep', lawn, bottom), tufts(grass, k),
    soft(stone, 'shade', 2.3, 8),
    ...leaves.map((o) => leaf(...o)), thread(seam, { w: w * 0.62, taper: 0.1 }),
    // The stitches: short strokes across the seam.
    ...leaves.flatMap(([[x, y, s], deg]) => [-14, 1, 16].map((u) => thread(thing([x, y, s], deg)([[u - 2.4, -1], [u + 2.4, 9]]), { w: w * 0.8, taper: 0 }))),
    limb([needle[0], needle[1]], 8 * k, 2 * k, 'paper', 1.8 * k)].join('');
  return {
    ref: 'Genesis 3:7',
    wide: draw(WIDE_X, [262, 92, 26], [[-130, 130], [-20, 112], [90, 126], [210, 108], [340, 122], [520, 108]], [[-130, 168], [100, 160], [300, 168], [520, 158]], 289, [[40, 178, 1.18, 1, 'deeper'], [126, 168, 0.8, 5, 'deep'], [204, 166, 0.62, 3, 'deeper'], [354, 178, 1.26, 7, 'deeper']], [[14, 272], [28, 226], [36, 188], ...corner(56, 176), [130, 178], [206, 168], ...corner(314, 172), [358, 194], [366, 232], ...corner(382, 268), [290, 274], [200, 280], [90, 274]], [[[84, 194, 1.24], 6, 'deeper'], [[222, 190, 1.24], -2, 'deeper'], [[152, 190, 1.32], 1, 'water'], [[288, 194, 1.18], -7, 'water']], [[48, 199], [84, 199], [152, 195], [222, 195], [290, 198], [322, 200], [346, 210], [354, 224], [346, 236]], [[348, 238], [336, 192]], [[24, 262], [370, 250], [18, 210]], 1, 3.8),
    tall: draw(TALL_X, [300, 250, 44], [[-150, 330], [-20, 296], [90, 322], [210, 288], [340, 314], [600, 286]], [[-150, 408], [100, 396], [300, 408], [600, 392]], 689, [[46, 430, 2.3, 1, 'deeper'], [166, 410, 1.4, 5, 'deep'], [250, 404, 1, 3, 'deeper'], [404, 436, 2.5, 7, 'deeper']], [[-14, 656], [8, 570], [18, 500], ...corner(40, 476), [140, 478], [236, 462], ...corner(374, 468), [426, 500], [434, 572], ...corner(462, 646), [330, 656], [220, 666], [90, 658]], [[[82, 502, 1.62], 6, 'deeper'], [[254, 496, 1.62], -2, 'deeper'], [[168, 496, 1.74], 1, 'water'], [[336, 502, 1.52], -7, 'water']], [[36, 509], [82, 509], [168, 503], [254, 503], [338, 508], [382, 512], [412, 530], [420, 556], [408, 574]], [[411, 578], [396, 498]], [[20, 666], [410, 672], [12, 480]], 1.5, 5.4),
  };
};

// ---------- Psalm 42:1: early in the day a deer has come to the brook and lowers its head to the water; the thread is the edge of the bank ----------
const deerAtTheBrook = (): Opening => {
  const deer = (at: Spot, dir: Side) => { const put = thing(at, 0, dir); const s = at[2]; const q = Math.sqrt(s); const leg = (o: P[], cls: string) => limb(put(o), 13 * s, 5 * s, cls, 1.7 * q);
    const horn = (u: number, h: number) => strokes([[[71 + u, -27], [66 + u, -45 * h], [68 + u, -66 * h], [80 + u, -84 * h]], [[66 + u, -44 * h], [78 + u, -49 * h], [84 + u, -58 * h]], [[67.6 + u, -63 * h], [60 + u, -72 * h], [59 + u, -84 * h]]].map((o) => put(o as P[])), 3.4 * s);
    return leg([[-34, -58], [-36, -34], [-29, -22], [-31, -1]], 'shade') + leg([[30, -56], [35, -28], [40, 1]], 'shade') + horn(13, 0.96)
      + soft(put([[-49, -72], [-60, -68], [-62, -58], [-55, -54], [-48, -60]]), 'paper', 1.7 * q, 4)
      + soft(put([[-50, -66], [-44, -76], [-28, -81], [-4, -77], [16, -81], [30, -78], [44, -62], [56, -44], [68, -30], [80, -22], [92, -8], [97, 3], [93, 9], [85, 7], [74, -2], [62, -8], [50, -20], [40, -36], [28, -43], [8, -40], [-14, -41], [-32, -44], [-46, -52]]), 'ochre', 2.2 * q, 5)
      + leg([[-42, -58], [-46, -34], [-39, -22], [-43, 1]], 'ochre') + leg([[20, -54], [22, -26], [20, 1]], 'ochre') + shape('wash ochre', put([[-46, -68], [-34, -74], [-30, -60], [-34, -48], [-44, -54]])) + shape('wash ochre', put([[12, -66], [26, -66], [30, -54], [22, -47], [14, -50]]))
      + folds([put([[-30, -70], [-24, -60], [-28, -50]]), put([[34, -60], [44, -48], [50, -36]])], 1.5 * q) + horn(0, 1) + soft(put([[70, -27], [60, -34], [52, -32], [56, -26], [66, -22]]), 'ochre', 1.7 * q, 4) + blot(put(ring(80, -13, 2, 2, 7))) + blot(put([[92, 1], [97, 2], [95, 7], [90, 6]]))
      + strokes([[-20, -68], [-10, -64], [2, -68], [-14, -56], [-2, -55]].map(([a, b]): P[] => put([[a, b], [a + 3, b + 0.6]])), 3 * s, 'wash paper'); };
  const draw = (X: Pair, light: Spot, hills: P[], land: P[], bank: P[], bottom: number, trees: Spot[], at: Spot, dir: Side, reeds: Spot[], drops: [number, number, number][], grass: Pair[], k: number, w: number) => { const [mx, my] = thing(at, 0, dir)([[95, 8]])[0];
    return [flat('day', ...X, -140, hills[0][1] + 40), field('glow', [[X[0], light[1] - light[2] * 2], [light[0], light[1] - light[2] * 2.4], [X[1], light[1] - light[2] * 2]], hills[0][1] + 40), sun(...light), far('water', hills, bottom), ...trees.map((o) => tree(...o)), far('glow', land, bank[0][1] + 8 * k), tufts(grass, k),
      field('deep', bank, bottom), thread(bank, { w, taper: 0 }), folds([...drops.map(([a, b, l]): P[] => [[a, b], [a + l * 0.5, b - 2 * k], [a + l, b + 0.6]]), ...[14, 25].map((r): P[] => Array.from({ length: 9 }, (_, i): P => { const a = (i / 8) * Math.PI; return [mx + Math.cos(a) * r * 1.5 * k, my + 1 * k + Math.sin(a) * r * 0.42 * k]; }))], 1.5),
      deer(at, dir), ...reeds.map(([x, y, s]) => strokes([[[-9, 0], [-12, -28], [-20, -46]], [[0, 0], [1, -32], [-2, -62]], [[8, 0], [12, -26], [20, -42]], [[4, 0], [7, -34], [11, -54]]].map((o) => move(o as P[], x, y, s)), 2.2 * Math.sqrt(s)) + soft(move([[-3, 4], [-3, -9], [0, -13], [3, -9], [3, 4]], x - 2 * s, y - 64 * s, s), 'ochre', 1.4, 5))].join(''); };
  return {
    ref: 'Psalm 42:1',
    wide: draw(WIDE_X, [312, 78, 23], [[-130, 118], [-20, 96], [90, 114], [220, 88], [340, 108], [520, 92]], [[-130, 164], [100, 156], [300, 164], [520, 154]], [[-130, 240], [-10, 236], [120, 239], [230, 234], [330, 238], [520, 232]], 289, [[48, 168, 0.86], [372, 166, 0.6]], [150, 232, 1.36], 1, [[352, 274, 0.94], [30, 280, 0.8]], [[60, 262, 44], [150, 272, 60], [232, 268, 40], [110, 252, 22]], [[36, 206], [330, 200], [246, 186]], 1, 3.8),
    tall: draw(TALL_X, [338, 226, 40], [[-150, 316], [-20, 276], [90, 306], [220, 264], [340, 298], [600, 272]], [[-150, 400], [100, 388], [300, 400], [600, 384]], [[-150, 566], [-10, 560], [120, 565], [240, 557], [350, 563], [600, 554]], 689, [[66, 410, 1.6], [420, 404, 1.1]], [170, 552, 1.95], 1, [[406, 650, 1.5], [40, 668, 1.3]], [[90, 622, 70], [200, 648, 90], [250, 610, 60], [130, 592, 40]], [[40, 500], [390, 476], [290, 440]], 1.6, 6),
  };
};

// ---------- John 20:19, "the doors were locked": inside the house the wide door is shut and its bar lies across, a lamp burns beside it, and by the wall stand the sandals of those who are together here; the thread ties the bar ----------
const behindTheBar = (): Opening => {
  const sandals = ([x, y, s]: Spot) => [-8, 8].map((d) => { const put = thing([x + d * s, y, s]); return soft(put([[-5, 0], [-6, -10], [-5, -20], [0, -23], [5, -20], [5.6, -10], [4.6, 0], [0, 2]]), 'ochre', 1.6, 4) + strokes([put([[-5.4, -9], [0, -14], [5.4, -9]]), put([[0, -14], [0, -20]])], 1.5); }).join('');
  const draw = (X: Pair, floor: number, bottom: number, [x, y, a, b]: Frame, bar: [number, number, number], stool: Frame, light: Spot, shoes: Spot[], win: Frame, k: number, w: number) => { const m = x + a / 2; const [bx, by, ba] = bar; const plank = (u: number): P[] => [[x + a * u, y - 3], [x + a * u + 0.6, y - b + 3]]; const knot = thing([m, by - 9 * k, k]);
    return [flat('water', ...X, -140, floor + 4), shape('wash glow', ring(light[0] + 14 * k, light[1] - 18 * k, 78 * k, 78 * k, 22)), level('shade', X, floor, bottom),
      slab(box(x - 15 * k, y, a + 30 * k, b + 17 * k), 'shade', 2.2), shape('wash deep', box(x, y, a, b), false), slab(box(x + 2 * k, y - 6 * k, a / 2 - 3 * k, b - 7 * k), 'ochre', 2.1), slab(box(m + 1 * k, y - 6 * k, a / 2 - 3 * k, b - 7 * k), 'ochre', 2.1), folds([0.13, 0.25, 0.38, 0.62, 0.75, 0.87].map(plank).map((o) => o.map(([p, q], i): P => [p, i ? q + 9 * k : q - 6 * k])), 1.6),
      // Cross boards, and the nails in them.
      ...[0.86, 0.16].flatMap((t) => [0, 1].map((h) => slab(box((h ? m : x) + 7 * k, y - b * t, a / 2 - 15 * k, 13 * k), 'glow', 1.7) + [0.1, 0.5, 0.9].map((u) => blot(ring((h ? m : x) + 7 * k + (a / 2 - 15 * k) * u, y - b * t - 6.6 * k, 1.8 * k, 1.8 * k, 6))).join(''))),
      slab([[bx, by], [bx + 1, by - 19 * k], [bx + ba, by - 20 * k], [bx + ba, by - 1]], 'shade', 2.3), folds([[[bx + 14 * k, by - 12 * k], [bx + 52 * k, by - 11 * k]], [[bx + ba - 62 * k, by - 7 * k], [bx + ba - 22 * k, by - 8 * k]]], 1.5),
      ...[x + 14 * k, x + a - 28 * k].map((u) => slab([[u, by + 9 * k], [u, by - 23 * k], [u + 14 * k, by - 23 * k], [u + 14 * k, by + 9 * k]], 'deeper', 1.9)),
      ...[-7, 0, 7].map((u) => thread(knot([[u, -14], [u + 1.5, 0], [u, 13]]), { w, taper: 0 })), thread(knot([[4, 12], [12, 28], [8, 46]]), { w: w * 0.8, taper: 0.1 }), thread(knot([[-3, 12], [-7, 26], [-14, 38]]), { w: w * 0.8, taper: 0.1 }),
      slab(box(stool[0] + stool[2] * 0.12, stool[1], stool[2] * 0.14, stool[3]), 'shade', 1.8), slab(box(stool[0] + stool[2] * 0.74, stool[1], stool[2] * 0.14, stool[3]), 'shade', 1.8), slab(box(stool[0], stool[1] - stool[3], stool[2], 11 * k), 'ochre', 2), lamp(...light, 'deeper'),
      shape('wash night', box(...win), false), lit([[0.22, 0.7, 2], [0.62, 0.8, 1.6], [0.78, 0.38, 2.2], [0.36, 0.3, 1.5]].map(([u, v, q]) => shape('wash paper', ring(win[0] + win[2] * u, win[1] - win[3] * v, q * k, q * k, 6))).join('')), line([...box(...win), [win[0], win[1]]], 2.3 * k), slab(box(win[0] - 5 * k, win[1] + 8 * k, win[2] + 10 * k, 8 * k), 'shade', 1.7), ...shoes.map(sandals)].join(''); };
  return {
    ref: 'John 20:19',
    wide: draw(WIDE_X, 232, 289, [112, 234, 156, 178], [102, 158, 176], [22, 256, 66, 54], [52, 193, 1.2], [[296, 262, 1.05], [330, 268, 1.05], [364, 262, 1.05], [130, 274, 1.05], [166, 278, 1.05]], [322, 126, 44, 50], 1, 4.4),
    tall: draw(TALL_X, 540, 689, [120, 542, 222, 320], [104, 408, 254], [14, 590, 94, 84], [54, 495, 1.7], [[402, 588, 1.6], [384, 646, 1.6], [318, 624, 1.6], [150, 634, 1.6], [226, 654, 1.6]], [372, 250, 58, 70], 1.5, 6.4),
  };
};

// ---------- Numbers 11, the camp in the wilderness: at dusk the tents of Israel stand in rows before the hills, and there is light in their doorways; the thread is the rope of the nearest tent ----------
const tentsAtDusk = (): Opening => {
  const tent = (at: Spot, cls: string) => { const put = thing(at); const [, , s] = at; const q = Math.sqrt(s); return soft(put([...corner(-50, 0), [-26, -26], ...corner(-4, -58), ...corner(30, -52), [44, -26], ...corner(62, 0)]), cls, 1.9 * q, 6) + lit(shape('wash paper', put([[-16, 0], [-10, -20], [-4, -40], [4, -18], [9, 0]]), false)) + shape('wash ochre', put([[-16, 0], [-10, -20], [-4, -40], [4, -18], [9, 0]]), false) + soft(put([...corner(-4, -56), [-8, -32], [-17, -12], ...corner(-24, 0), ...corner(-15, 0), [-9, -16]]), 'shade', 1.5 * q, 5) + line(put([[9, 0], [-4, -56], [-15, 0]]), 1.7 * q) + folds([put([[14, -40], [22, -20], [26, -4]]), put([[30, -44], [38, -22], [48, -4]])], 1.4 * q) + strokes([put([[-4, -58], [-3, -65]]), put([[30, -52], [31, -59]])], 2.6 * s); };
  /** A tent far off, with fewer lines. */
  const small = (at: Spot, cls: string) => { const put = thing(at); const q = Math.sqrt(at[2]); const o = put([[-50, 0], [-28, -28], [-4, -58], [30, -52], [42, -26], [62, 0]]); return shape(`wash ${cls}`, o, false) + shape('wash ochre', put([[-16, 0], [-4, -48], [9, 0]]), false) + strokes([[...o, o[0]], put([[-15, 0], [-4, -58], [9, 0]])], 2 * q); };
  const draw = (X: Pair, stars: number, glow: number, hills: P[], ridge: P[], plain: P[], bottom: number, rows: [number, number, number, number, number][], big: Spot, fire: Spot, grass: Pair[], stones: Spot[], k: number, w: number) => { const put = thing(big); const cls = ['glow', 'water', 'shade', 'deeper'];
    return [flat('night', ...X, -140, glow + 8), sky(X[0], X[1], glow - 30 * k, stars, k, () => false), field('ochre', [[X[0], glow], [200, glow - 9 * k], [X[1], glow + 3 * k]], ridge[0][1] + 20), far('deeper', hills, bottom), far('deep', ridge, bottom), far('glow', plain, bottom),
      ...rows.flatMap(([x0, y, s, gap, n], r) => Array.from({ length: n }, (_, i) => small([x0 + i * gap, y + rnd(i + r * 5) * 3 * s, s], cls[(i * 3 + r) % 4]))), tufts(grass, k), ...stones.map((o) => rock(...o)),
      // A small fire that burns low, between stones.
      ...[-11, 11, 0].map((u, i) => rock(fire[0] + u * fire[2], fire[1] + (i === 2 ? 5 : 0) * fire[2], 0.5 * fire[2])), flame(fire[0], fire[1] - 1 * k, fire[2] * 1.3), flame(fire[0] + 7 * fire[2], fire[1], fire[2] * 0.8),
      tent(big, 'glow'), slab(put([[80, 4], [83, -7], [86, -6], [83, 5]]), 'shade', 1.6), slab(put([[-74, 5], [-77, -6], [-74, -7], [-71, 4]]), 'shade', 1.6), thread(put([[31, -52], [56, -29], [84, -3]]), { w, taper: 0 }), thread(put([[-4, -58], [-40, -30], [-75, -3]]), { w, taper: 0 })].join(''); };
  return {
    ref: 'Numbers 11:10-11',
    wide: draw(WIDE_X, 50, 46, [[-130, 100], [-30, 78], [40, 88], [120, 58], [190, 84], [270, 68], [350, 90], [520, 72]], [[-130, 126], [60, 116], [200, 124], [380, 112], [520, 120]], [[-130, 146], [100, 140], [300, 146], [520, 138]], 289, [[-70, 158, 0.34, 46, 13], [-90, 182, 0.5, 68, 9], [-34, 214, 0.74, 100, 6]], [246, 268, 1.46], [84, 262, 1.2], [[24, 280], [140, 278]], [[40, 268, 0.7]], 1, 3.8),
    tall: draw(TALL_X, 90, 212, [[-150, 306], [-30, 262], [40, 282], [140, 226], [230, 272], [320, 244], [400, 284], [600, 254]], [[-150, 352], [60, 336], [230, 348], [420, 330], [600, 342]], [[-150, 388], [100, 378], [300, 388], [600, 374]], 689, [[-100, 406, 0.5, 66, 11], [-60, 446, 0.72, 98, 7], [-90, 506, 1.08, 146, 5]], [246, 640, 2], [58, 618, 1.9], [[24, 668], [400, 670]], [[122, 664, 1]], 1.6, 5.8),
  };
};

// ---------- 1 Kings 19:5-6: under a broom tree in the wilderness a loaf bakes on hot stones and a jar of water stands beside it, with a folded cloak near by; the thread is the glow of the coals under the loaf ----------
const underTheBroomTree = (): Opening => {
  const broom = (at: Spot) => { const put = thing(at); const s = at[2]; const n = 27; const stem = (i: number): P[] => { const t = i / (n - 1) - 0.5; const a = t * 2.5; const l = 116 + rnd(i + 2) * 20 - Math.abs(t) * 20; const u = Math.sin(a) * l; const v = -Math.cos(a) * l * 0.94; return [[t * 26, -34], [t * 34 + u * 0.24, v * 0.4 - 34], [u * 0.7, v * 0.84 - 32], [u * 1.02, v - 24 + Math.abs(t) * 34]]; };
    const all = Array.from({ length: n }, (_, i) => stem(i)); const tip = all.filter((_, i) => i % 2 === 0).map((o) => o[3]);
    return soft(put([...tip, [70, -38], [36, -42], [12, -30], [-12, -30], [-36, -42], [-70, -38]]), 'deeper', 1.7, 7) + strokes(all.map(put), 1.25 * Math.sqrt(s))
      + limb(put([[-3, 3], [-6, -14], [-17, -30], [-24, -52]]), 11 * s, 4 * s, 'shade', 1.7) + limb(put([[4, 3], [6, -14], [16, -28], [27, -50]]), 11 * s, 4 * s, 'shade', 1.7) + limb(put([[0, 4], [1, -20], [-1, -40], [3, -62]]), 13 * s, 4 * s, 'shade', 1.7)
      + lit(all.flatMap((o, i) => (i % 2 ? [0.62, 0.93] : [0.78]).map((f) => { const run = curve(o, false, 8); const [x, y] = put([run[Math.floor((run.length - 1) * f)]])[0]; return shape('wash paper', ring(x + (rnd(i) - 0.5) * 6 * s, y, 3 * s, 2.7 * s, 6)); })).join('')); };
  const draw = (X: Pair, light: Spot, hills: P[], dune: P[], land: P[], bottom: number, bush: Spot, loaf: Spot, pitcher: Spot, cloak: Spot, stones: Spot[], grass: Pair[], k: number, w: number) => { const [x, y, s] = loaf; const c = thing(cloak); const p = (o: P[]) => move(o, x, y, s);
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('glow', dune, bottom), far('ochre', land, bottom), shape('wash shade', ring(bush[0], bush[1] + 6 * k, 118 * bush[2], 15 * bush[2], 18)), broom(bush), tufts(grass, k), ...stones.map((o) => rock(...o, 'paper')),
      // The coals glow between the stones.
      ...[[-36, 7, 1], [0, 10, 1.15], [36, 7, 1]].map(([u, v, z]) => rock(x + u * s, y + v * s, 1.25 * z * s)), ...[[-20, -2], [16, -3]].map(([u, v]) => thread(p([[u - 9, v + 4], [u - 2, v + 1], [u + 4, v + 4], [u + 11, v + 1]]), { w, taper: 0.1 })), bread([x, y - 7 * s, s * 1.12], 'glow'),
      jar(...pitcher, 'deeper'),
      soft(c([[-34, 0], [-37, -9], [-32, -17], [0, -19], [32, -17], [37, -9], [34, 0], [0, 2]]), 'water', 2, 6), soft(c([[-30, -16], [-32, -24], [-26, -30], [0, -32], [26, -30], [32, -24], [30, -16], [0, -14]]), 'water', 2, 6), folds([c([[-34, -8], [0, -6], [33, -8]]), c([[-29, -23], [0, -21], [28, -23]])], 1.5)].join(''); };
  return {
    ref: '1 Kings 19:5-6',
    wide: draw(WIDE_X, [58, 60, 24], [[-130, 142], [-20, 122], [90, 138], [220, 116], [340, 132], [520, 118]], [[-130, 170], [60, 160], [240, 172], [520, 156]], [[-130, 206], [100, 198], [300, 206], [520, 196]], 289, [206, 226, 1.28], [198, 264, 0.96], [266, 270, 1.15], [104, 268, 0.94], [[340, 250, 0.8], [30, 240, 0.6]], [[34, 276], [352, 280]], 1, 4),
    tall: draw(TALL_X, [90, 130, 42], [[-150, 372], [-20, 334], [90, 362], [220, 322], [340, 352], [600, 326]], [[-150, 424], [60, 404], [240, 424], [600, 396]], [[-150, 486], [100, 474], [300, 486], [600, 470]], 689, [228, 532, 1.8], [222, 612, 1.44], [340, 628, 1.8], [80, 630, 1.4], [[410, 560, 1.1], [24, 550, 0.9]], [[30, 664], [420, 668], [180, 672]], 1.6, 5.8),
  };
};

// ---------- John 15:4: in a vineyard the branches of an old vine have been led along a cord, with leaves, a tendril and bunches that are still at different stages; the thread is the cord ----------
const onTheVine = (): Opening => {
  const VINE = both([[4, -5], [16, -8], [24, 0], [22, 8], [31, 14], [30, 26], [18, 29], [15, 40]], [0, 50]);
  const leaf = (at: Spot, deg: number, cls: string) => { const put = thing(at, deg); return soft(put(VINE), cls, 1.8, 7.5 * at[2]) + folds([put([[0, 0], [0, 40]]), put([[0, 7], [11, 5]]), put([[0, 7], [-11, 5]]), put([[0, 15], [17, 20]]), put([[0, 15], [-17, 20]])], 1.4); };
  const bunch = ([x, y, s]: Spot, rows: number[], r: number, cls: string) => { const put = thing([x, y, s]); return strokes([put([[0, -12], [1, 4]])], 2.6 * s) + rows.flatMap((n, i) => Array.from({ length: n }, (_, j) => { const [a, b] = put([[(j - (n - 1) / 2) * r * 1.86 + (rnd(i * 7 + j) - 0.5) * 2, 5 + i * r * 1.62 + (rnd(j * 3 + i) - 0.5) * 2]])[0]; return disc(cls, a, b, r * s, 1.5 * Math.sqrt(s)); })).join(''); };
  const draw = (X: Pair, hills: P[], wall: number, land: number, bottom: number, trunk: P[], fat: Pair, foot: P[], posts: [number, number, number][], cord: P[], arms: [P[], number, number][], leaves: [Spot, number, string][], bunches: [Spot, number[], number, string][], curl: Spot, grass: Pair[], k: number, w: number) => [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, land + 4),
    // The low stone wall round the vineyard.
    slab([[X[0], land + 3], [X[0], land - wall], [X[1], land - wall - 1], [X[1], land + 3]], 'shade', 1.9), folds([0.34, 0.68].flatMap((v, r) => [[[X[0], land - wall * v], [(X[0] + X[1]) / 2, land - wall * v + 1], [X[1], land - wall * v]] as P[], ...Array.from({ length: 13 }, (_, i): P[] => { const x = X[0] + (i + 0.3 + r * 0.45 + rnd(i + r * 7) * 0.2) * ((X[1] - X[0]) / 13); return [[x, land - wall * v], [x + 1, land - wall * (v - 0.33)]]; })]), 1.4),
    level('ochre', X, land, bottom), tufts(grass, k), ...posts.map(([x, y, h]) => slab([[x - 5 * k, y], [x - 4 * k, y - h], [x + 4 * k, y - h - 1], [x + 5 * k, y]], 'glow', 1.9)), ...leaves.filter((_, i) => i % 3 === 0).map((o) => leaf(...o)), thread(cord, { w, taper: 0 }),
    ...arms.map(([o, a, b]) => limb(o, a, b, 'shade', 2 * Math.sqrt(k))), soft(foot, 'shade', 2.2 * Math.sqrt(k), 5), limb(trunk, ...fat, 'shade', 2.2 * Math.sqrt(k)), folds([-0.24, 0.2].map((d) => trunk.slice(0, -1).map(([a, b]): P => [a + d * fat[0], b - 8 * k])), 1.6),
    ...bunches.map((o) => bunch(...o)), ...leaves.filter((_, i) => i % 3).map((o) => leaf(...o)), ink(thing(curl)(Array.from({ length: 22 }, (_, i): P => { const a = i * 0.6; const r = 11 - i * 0.42; return [i * 0.5 + Math.cos(a) * r, 14 + i * 0.9 + Math.sin(a) * r]; })), 1.8 * Math.sqrt(k))].join('');
  return {
    ref: 'John 15:4',
    wide: draw(WIDE_X, [[-130, 124], [-20, 104], [90, 120], [220, 96], [340, 114], [520, 98]], 44, 214, 289, [[186, 276], [180, 240], [194, 206], [184, 170], [192, 130], [188, 92]], [30, 19], [[158, 284], [168, 268], [184, 262], [204, 266], [220, 282], [188, 288]], [[20, 268, 214], [366, 268, 214]], [[-130, 92], [20, 78], [190, 84], [366, 78], [520, 94]], [[[[188, 104], [160, 86], [110, 80], [40, 80]], 15, 6], [[[188, 104], [220, 86], [280, 82], [350, 78]], 15, 5]], [[[62, 78, 0.9], 160, 'water'], [[126, 80, 1.05], 24, 'deeper'], [[92, 82, 0.95], -20, 'deeper'], [[150, 82, 0.86], 196, 'water'], [[44, 80, 0.8], 10, 'water'], [[166, 88, 0.8], -10, 'deeper'], [[228, 82, 0.92], 170, 'water'], [[216, 92, 0.9], 14, 'deeper'], [[270, 82, 0.96], -22, 'deeper'], [[302, 80, 0.8], 190, 'water'], [[318, 80, 0.8], 16, 'water'], [[350, 78, 0.62], -14, 'deeper']], [[[76, 96, 1], [3, 4, 4, 3, 2, 1], 8.4, 'deeper'], [[246, 98, 1], [2, 3, 3, 2, 1], 6.6, 'glow'], [[336, 92, 1], [2, 2, 2, 1, 1], 3.8, 'paper']], [296, 98, 1], [[60, 276], [256, 280], [330, 262]], 1, 4),
    tall: draw(TALL_X, [[-150, 330], [-20, 296], [90, 322], [220, 284], [340, 312], [600, 284]], 74, 486, 689, [[222, 660], [212, 590], [232, 510], [216, 430], [228, 340], [222, 240]], [44, 28], [[180, 674], [196, 650], [220, 638], [250, 646], [272, 670], [224, 680]], [[24, 650, 446], [426, 650, 446]], [[-150, 236], [24, 214], [224, 224], [426, 214], [600, 238]], [[[[222, 262], [184, 232], [120, 220], [40, 218]], 23, 9], [[[222, 262], [262, 232], [330, 224], [410, 214]], 23, 8]], [[[66, 216, 1.4], 160, 'water'], [[142, 220, 1.6], 24, 'deeper'], [[104, 224, 1.4], -20, 'deeper'], [[172, 226, 1.34], 196, 'water'], [[44, 220, 1.2], 10, 'water'], [[192, 238, 1.2], -10, 'deeper'], [[272, 226, 1.44], 170, 'water'], [[254, 244, 1.4], 14, 'deeper'], [[324, 224, 1.5], -22, 'deeper'], [[362, 218, 1.2], 190, 'water'], [[378, 218, 1.2], 16, 'water'], [[412, 214, 0.9], -14, 'deeper']], [[[86, 250, 1.6], [3, 4, 4, 3, 2, 1], 8.4, 'deeper'], [[294, 254, 1.6], [2, 3, 3, 2, 1], 6.6, 'glow'], [[398, 244, 1.6], [2, 2, 2, 1, 1], 3.8, 'paper']], [350, 254, 1.6], [[60, 660], [320, 670], [390, 600]], 1.6, 6),
  };
};

// ---------- 1 Corinthians 13:4, "love is kind": seen from close by, one hand gives a cup of water and another hand takes it from below, and a jug stands behind on the table; the thread is the painted band on the cup ----------
const cupOfWater = (): Opening => {
  const draw = (X: Pair, table: number, bottom: number, win: Frame, pitcher: Spot, [x, y, s]: Spot, loaves: Spot[], k: number, w: number) => { const put = thing([x, y, s]); const q = Math.sqrt(s); const mine = (o: P[]) => put(move(o, -28, 22, -1, 1)); const [L, R] = [(X[0] - x) / s, (X[1] - x) / s]; const [wx, wy, wa, wb] = win;
    return [flat('glow', ...X, -140, table + 4), shape('wash day', box(...win), false), shape('wash water', [[wx, wy - wb * 0.4], [wx + wa * 0.4, wy - wb * 0.5], [wx + wa, wy - wb * 0.36], [wx + wa, wy], [wx, wy]], false), folds([[[wx, wy - wb * 0.4], [wx + wa * 0.4, wy - wb * 0.5], [wx + wa, wy - wb * 0.36]]], 1.5), line([...box(...win), [wx, wy]], 2.3 * k), slab(box(wx - 7 * k, wy + 9 * k, wa + 14 * k, 9 * k), 'shade', 1.8),
      level('shade', X, table, bottom), jar(...pitcher, 'deeper'), ...loaves.map((o) => bread(o)),
      // The arm that gives comes from the right, the arm that takes from the left.
      blot(put([[20, -64], [34, -70], [52, -66], [78, -56], [104, -52], [104, -18], [76, -14], [48, -10], [24, -8]]), true, 3),
      soft(put([...corner(-31, -84), [-28, -40], ...corner(-24, 0), [0, 3], ...corner(24, 0), [28, -40], ...corner(31, -84), [0, -82]]), 'ochre', 2.3 * q, 6), soft(put(ring(0, -84, 31, 7.4, 16)), 'day', 2 * q, 5), folds([put([[-14, -84], [-2, -82], [10, -84]])], 1.5 * q), thread(put([[-29.8, -72], [0, -65], [29.8, -72]]), { w, taper: 0 }),
      ...[-57, -45, -33, -21.6].map((v, i) => ink(put([[36, v - 2], [14, v], [[-9, -13, -11, -4][i], v + 1.4]]), { w: 11.4 * s, taper: 0 })), strokes([-51, -39, -27.4].map((v) => put([[34, v - 1.4], [12, v], [-5, v + 1]])), 1.5 * s, 'wash paper'),
      soft(put([[96, -58], [130, -66], [200, -76], [R + 20, -84], [R + 20, 20], [200, 6], [130, -6], [98, -11], [101, -34]]), 'deeper', 2.4 * q, 7), folds([put([[128, -54], [170, -56], [220, -66]]), put([[124, -22], [160, -16], [200, -12]])], 1.7 * q),
      upward(mine, 1.6 * s), soft(put([[-86, 6], [-120, 2], [-200, 14], [L - 20, 30], [L - 20, 140], [-200, 96], [-122, 54], [-88, 40], [-84, 22]]), 'water', 2.4 * q, 7), folds([put([[-114, 16], [-160, 24], [-210, 40]]), put([[-118, 40], [-160, 58]])], 1.7 * q)].join(''); };
  return {
    ref: '1 Corinthians 13:4',
    wide: draw(WIDE_X, 214, 289, [24, 122, 86, 92], [314, 250, 1.62], [196, 186, 1.24], [], 1, 4.6),
    tall: draw(TALL_X, 540, 689, [44, 236, 132, 150], [340, 600, 2.7], [226, 426, 1.7], [[120, 612, 1.7]], 1.6, 7),
  };
};

// ---------- Luke 18:10: two men go up the broad steps to the temple to pray, seen from behind, each on his own side; the thread is the border of the one cloak and the cord round the other man's waist ----------
const twoWentUp = (): Opening => {
  const draw = (X: Pair, [top, bottom, n]: Spot, porch: Frame, columns: number[], roofs: Frame[], [a, b]: [At, At], k: number, w: number) => { const [x, y, pa, pb] = porch; const step = (i: number) => top + (bottom - top) * (i / n) ** 1.35;
    const back = (m: At, cls: string, cloth: string, extra: string) => { const put = on(m); return strokes([put([[-2.4, -2.4], [-2.6, 0]]), put([[2.4, -4], [2.6, -2.4]])], (3 * m[2]) / 24) + soft(put([[-5.6, -1.4], [-5, -8], [-4.4, -13.6], [-3.4, -16.4], [-1, -17.8], [1, -17.8], [3.4, -16.4], [4.4, -13.6], [5, -8], [5.6, -2.4], [0, -1.6]]), cls, 2.2, 6) + folds([put([[-1.8, -10], [-2.4, -2.6]]), put([[1.6, -10], [2.2, -2.8]]), put([[0, -15], [0, -11]])], 1.6) + extra + blot(put(ring(0, -20.4, 3, 3.1, 12))) + soft(put([[-3.4, -20], [-3.7, -22.4], [-2, -24.6], [0, -25.1], [2, -24.6], [3.7, -22.4], [3.4, -20], [0, -19.2]]), cloth, 1.8, 5) + folds([put([[-3, -22.6], [0, -21.4], [3, -22.6]])], 1.4); };
    const [pa1, pb1] = [on(a), on(b)];
    return [flat('day', ...X, -140, top + 6), ...roofs.map((o) => house(...o, 'glow')), slab(box(x, y, pa, pb), 'paper', 2.2), slab(box(x - 12 * k, y - pb, pa + 24 * k, 15 * k), 'ochre', 2.1), ...Array.from({ length: 9 }, (_, i) => slab(box(x + ((pa - 16 * k) * i) / 8, y - pb - 15 * k, 16 * k, 10 * k), 'ochre', 1.7)),
      // The great doorway stands open, and it is light inside.
      shape('wash glow', box(x + pa * 0.36, y, pa * 0.28, pb * 0.74), false), line(box(x + pa * 0.36, y, pa * 0.28, pb * 0.74), 2.2 * k), slab(box(x + pa * 0.33, y - pb * 0.74, pa * 0.34, 9 * k), 'ochre', 1.8), ...columns.map((c) => slab(box(c - 9 * k, y, 18 * k, pb * 0.8), 'glow', 1.9) + slab(box(c - 13 * k, y - pb * 0.8, 26 * k, 8 * k), 'glow', 1.7) + slab(box(c - 13 * k, y, 26 * k, 7 * k), 'glow', 1.7) + folds([[[c - 3 * k, y - 10 * k], [c - 3 * k, y - pb * 0.77]], [[c + 3 * k, y - 10 * k], [c + 3 * k, y - pb * 0.77]]], 1.3)),
      ...Array.from({ length: n }, (_, i) => { const [p, q] = [step(i), step(i + 1)]; return shape(`wash ${i % 2 ? 'glow' : 'water'}`, [[X[0], p], [X[1], p], [X[1], i === n - 1 ? bottom - 8 : q], [X[0], i === n - 1 ? bottom - 8 : q]], false) + ink([[X[0], p], [200, p + 0.8], [X[1], p]], 1.8); }), field('glow', [[X[0], bottom - 9], [X[1], bottom - 9]], bottom),
      back(a, 'paper', 'deeper', thread(pa1([[-5.4, -3.4], [-2, -2.9], [2, -3.1], [5.3, -4]]), { w, taper: 0 }) + thread(pa1([[-5.3, -4.8], [-2, -4.3], [2, -4.5], [5.2, -5.4]]), { w: w * 0.5, taper: 0 })),
      back(b, 'shade', 'ochre', thread(pb1([[-4.7, -10], [0, -9.2], [4.7, -10]]), { w, taper: 0 }) + thread(pb1([[1, -9.4], [1.8, -6.8], [1.4, -5]]), { w: w * 0.7, taper: 0.1 }))].join(''); };
  return {
    ref: 'Luke 18:10',
    wide: draw(WIDE_X, [146, 289, 7], [76, 148, 238, 112], [100, 134, 256, 290], [[-90, 148, 130, 50], [350, 148, 160, 44]], [[104, 262, 148], [294, 244, 140]], 1, 4.2),
    tall: draw(TALL_X, [356, 689, 9], [44, 358, 362, 216], [82, 134, 316, 368], [[-130, 358, 140, 90], [440, 358, 160, 80]], [[118, 642, 238], [330, 590, 222]], 1.6, 6.4),
  };
};

// ---------- Luke 12:6: five sparrows sit side by side on a cord over the roofs of a town, and each one is different; the thread is the cord ----------
const fiveSparrows = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], ground: number, bottom: number, trees: Spot[], cord: P[], birds: [Spot, Side, Side, number][], pole: [number, number, number], stall: Frame, k: number, w: number) => { const [px, py, ph] = pole;
    return [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, ground + 4), ...trees.map((o) => tree(...o)), ...homes.map(([a, b, c, d, cls], i) => house(a, b, c, d, cls) + slab(box(a + c * (i % 2 ? 0.18 : 0.56), b - d * 0.46, c * 0.2, d * 0.24), 'deep', 1.6)), level('ochre', X, ground, bottom),
      // A market stall with nobody at it.
      slab(box(stall[0], stall[1], 6 * k, stall[3]), 'shade', 1.7), slab(box(stall[0] + stall[2] - 6 * k, stall[1], 6 * k, stall[3]), 'shade', 1.7), slab(box(stall[0] - 4 * k, stall[1] - stall[3] * 0.24, stall[2] + 8 * k, 9 * k), 'glow', 1.8), soft([...corner(stall[0] - 8 * k, stall[1] - stall[3] * 0.78), ...corner(stall[0] + 6 * k, stall[1] - stall[3] * 1.12), ...corner(stall[0] + stall[2] - 6 * k, stall[1] - stall[3] * 1.12), ...corner(stall[0] + stall[2] + 8 * k, stall[1] - stall[3] * 0.78)], 'deeper', 1.9, 6), folds([0.35, 0.65].map((t): P[] => [[stall[0] + stall[2] * t, stall[1] - stall[3] * 1.1], [stall[0] + stall[2] * t, stall[1] - stall[3] * 0.8]]), 1.5),
      slab([[px - 6 * k, py], [px - 5 * k, py - ph], [px + 5 * k, py - ph - 1], [px + 6 * k, py]], 'shade', 2.1), thread(cord, { w, taper: 0 }), ...birds.map(([p, d, l, b]) => `<g data-c="sparrow">${sparrow(p, d, l, b)}</g>`)].join(''); };
  return {
    ref: 'Luke 12:6',
    wide: draw(WIDE_X, [[-130, 176], [-20, 156], [90, 172], [220, 150], [340, 166], [520, 152]], [[-50, 250, 92, 58, 'glow'], [52, 250, 66, 82, 'paper'], [128, 250, 78, 50, 'shade'], [292, 250, 76, 74, 'glow'], [374, 250, 120, 50, 'paper']], 248, 289, [[250, 252, 0.7]], [[-130, 70], [20, 108], [120, 121], [210, 123], [300, 117], [384, 98], [520, 60]], [[[54, 115, 1.22], 1, 1, 0], [[122, 121, 1.12], -1, 1, 0], [[192, 123, 1.3], 1, -1, 0], [[262, 121, 1.12], 1, 1, 26], [[330, 112, 1.2], -1, 1, 0]], [384, 286, 206], [196, 272, 78, 52], 1, 4),
    tall: draw(TALL_X, [[-150, 430], [-20, 396], [90, 422], [220, 382], [340, 412], [600, 384]], [[-70, 560, 140, 100, 'glow'], [82, 560, 96, 142, 'paper'], [186, 560, 90, 84, 'shade'], [330, 560, 104, 124, 'glow'], [440, 560, 160, 84, 'paper']], 558, 689, [[304, 562, 1.1]], [[-150, 190], [20, 262], [130, 284], [230, 290], [330, 282], [436, 250], [600, 176]], [[[62, 273, 1.5], 1, 1, 0], [[134, 284, 1.36], -1, 1, 0], [[218, 289, 1.62], 1, -1, 0], [[306, 285, 1.36], 1, 1, 26], [[384, 267, 1.5], -1, 1, 0]], [436, 664, 440], [150, 630, 126, 92], 1.6, 6),
  };
};

// ---------- Matthew 23:25-26: a cup with a fine band outside lies on its side, so that one looks into it, and inside there is an old dark rim; a dish, a jug of water and a cloth are beside it; the thread is the band on the outside ----------
const insideOfTheCup = (): Opening => {
  const draw = (X: Pair, table: number, bottom: number, cup: Spot, dish: Spot, pitcher: Spot, cloth: Spot, k: number, w: number) => { const put = thing(cup, -14); const s = cup[2]; const q = Math.sqrt(s); const d = thing(dish); const c = thing(cloth); const inside = (u: number, r: number) => put(ring(u, -46, r * 0.62, r, 20));
    return [flat('water', ...X, -140, table + 4), shape('wash glow', [[X[0], table - 150 * k], [X[1], table - 210 * k], [X[1], table], [X[0], table]], false), level('ochre', X, table, bottom), folds([[[X[0], table + 30 * k], [150 * k, table + 32 * k], [X[1], table + 29 * k]]], 1.4),
      // The dish leans on the wall and shows a clean face.
      disc('paper', dish[0], dish[1] - 60 * dish[2], 60 * dish[2], 2.4 * k), disc('glow', dish[0], dish[1] - 60 * dish[2], 47 * dish[2], 1.7 * k), disc('paper', dish[0], dish[1] - 60 * dish[2], 30 * dish[2], 1.6 * k), ...Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return blot(d(ring(Math.cos(a) * 53, -60 + Math.sin(a) * 53, 2.4, 2.4, 6))); }), jar(...pitcher, 'deeper'),
      // The cup: foot and stem to the left, the bowl opens to the right, towards us.
      soft(put([[-104, -74], [-98, -78], [-92, -70], [-88, -46], [-92, -22], [-98, -14], [-104, -18], [-108, -46]]), 'paper', 2.2 * q, 6), soft(put([...corner(-92, -53), [-76, -52], ...corner(-60, -60), ...corner(-60, -32), [-76, -40], ...corner(-92, -39)]), 'paper', 2 * q, 6),
      soft(put([[-70, -46], [-62, -70], [-36, -88], [0, -95], [26, -96], [40, -46], [26, 4], [0, 3], [-36, -4], [-62, -22]]), 'paper', 2.4 * q, 6), ...[-34, -25].map((u, i) => thread(put([[u, -88 - i * 1.6], [u - 9, -68], [u - 11, -46], [u - 9, -24], [u, -4 + i * 1.6]]), { w: i ? w * 0.6 : w, taper: 0 })), folds([-52, -6].map((u) => put([[u, u < -20 ? -76 : -92], [u - 8, -46], [u, u < -20 ? -16 : 0]])), 1.6 * q),
      soft(inside(26, 50), 'paper', 2.4 * q, 5), soft(inside(26, 43), 'deep', 1.9 * q, 5), soft(put(ring(16, -46, 14, 25, 16)), 'deeper', 1.7 * q, 5),
      // What was left in the cup has dried: a dark patch below and an old rim.
      soft(put([[5, -30], [13, -31], [21, -26], [30, -29], [38, -24], [46, -27], [43, -17], [35, -8], [22, -5], [12, -12]]), 'roast', 1.7 * q, 4), ink(put([[3, -58], [8, -74], [20, -84], [36, -78], [46, -62]]), { w: 3.4 * q, taper: 0.5 }), blot(put(ring(33, -66, 2.6, 3.4, 7))), blot(put(ring(39, -54, 1.8, 2.2, 7))),
      soft(c([[-44, 2], [-50, -8], [-38, -20], [-16, -17], [2, -26], [24, -21], [42, -13], [50, -2], [34, 6], [8, 4], [-20, 8]]), 'glow', 2, 6), folds([c([[-38, -8], [-16, -8], [0, -16]]), c([[-10, 0], [12, -8], [32, -8]]), c([[4, -20], [14, -12]])], 1.6)].join(''); };
  return {
    ref: 'Matthew 23:25-26',
    wide: draw(WIDE_X, 206, 289, [196, 254, 1.24], [90, 212, 1.18], [330, 238, 2.2], [306, 272, 0.94], 1, 4.6),
    tall: draw(TALL_X, 470, 689, [226, 580, 1.7], [128, 480, 1.86], [368, 520, 3.4], [330, 650, 1.6], 1.6, 7),
  };
};

// ---------- 1 Thessalonians 5:14, "be patient toward all": on a road in the hills two walkers have stopped at a stone and wait, and an old man with a stick comes after them at his own pace; the thread is the strap of the rolled blanket that they have put down ----------
const theyWaitForHim = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], land: P[], bottom: number, road: [P[], P[]], trees: Spot[], seat: At, stander: At, old: At, bag: Spot, stones: Spot[], grass: Pair[], k: number, w: number) => { const o = on(old, -1); const b = thing(bag);
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('ochre', land, bottom), ...trees.map((t) => tree(...t)), path('glow', ...road), tufts(grass, k), ...stones.map((t) => rock(...t)),
      stands(stander, 'glow', 0.4), wound(stander, 'deeper', 0.6), reach(stander, -1, [[2.8, -14.4], [4.4, -10.8], [2, -9]], 2.1), sleeve(stander, 1, [[2.8, -14.4], [5.6, -12.2], [8.4, -14.2]]), blot(on(stander)([[8, -13.2], [9.6, -13.6], [11.4, -15], [12, -16.4], [11.2, -16.6], [10, -15.6], [9.4, -17], [8.6, -16.6], [8.2, -15]])),
      soft(on(seat)([[-8, 0], [-8.4, -5], [-5, -7], [4, -7], [6.6, -4.6], [6.8, 0]]), 'shade', 2, 6), sits(seat, 1, 'deeper'), wound(seat, 'paper', 1), reach(seat, 1, [[1.4, -14], [3, -10.4], [6.4, -9.8]], 2.1),
      // A rolled blanket lies on the ground, with its strap.
      soft(b([[-34, -2], [-38, -14], [-32, -25], [0, -27], [32, -25], [38, -14], [34, -2], [0, 1]]), 'water', 2, 6), soft(b(ring(33, -13.4, 5.6, 12, 12)), 'glow', 1.8, 4), folds([b([[31, -18], [35, -14], [32, -9]])], 1.4), ...[-18, 13].map((u) => thread(b([[u, -26.4], [u - 3, -13], [u, 0.6]]), { w, taper: 0 })), thread(b([[-18, -26], [-10, -37], [3, -39], [13, -26]]), { w: w * 0.8, taper: 0 }),
      strides(old, -1, 'water', 1.4), wound(old, 'shade', -1.7), lit(soft(o([[-0.4, -19.6], [1.6, -18.6], [4.2, -19.6], [4.6, -16.6], [3.4, -13.4], [2.2, -12.6], [0.8, -14.6]]), 'paper', 1.7, 4)), strokes([o([[8.4, -14.6], [9, 0.2]])], 4.4 * k), reach(old, -1, [[2.8, -14.2], [5, -11], [8.4, -12.6]], 2.1)].join(''); };
  return {
    ref: '1 Thessalonians 5:14',
    wide: draw(WIDE_X, [270, 54, 21], [[-130, 116], [-20, 92], [90, 110], [220, 84], [340, 106], [520, 86]], [[-130, 170], [60, 176], [220, 166], [340, 152], [520, 140]], 289, [[[-130, 252], [60, 250], [220, 236], [330, 208], [520, 182]], [[-130, 296], [80, 294], [250, 286], [370, 258], [520, 226]]], [[26, 184, 0.94]], [64, 262, 142], [150, 256, 150], [322, 246, 138], [206, 278, 0.94], [[380, 270, 0.9], [226, 206, 0.6]], [[250, 200], [340, 284], [18, 222]], 1, 4.2),
    tall: draw(TALL_X, [324, 160, 38], [[-150, 330], [-20, 290], [90, 318], [220, 276], [340, 308], [600, 280]], [[-150, 430], [60, 440], [240, 424], [400, 400], [600, 384]], 689, [[[-150, 600], [60, 596], [230, 560], [360, 510], [600, 470]], [[-150, 682], [100, 680], [290, 650], [430, 594], [600, 540]]], [[60, 450, 1.8]], [70, 640, 214], [178, 618, 222], [388, 568, 204], [244, 668, 1.5], [[430, 650, 1.4], [240, 490, 0.9]], [[300, 500], [350, 668], [20, 540]], 1.6, 6.4),
  };
};

// ---------- Matthew 7:3-4: a huge beam lies on two trestles, and in front of it an open hand holds one tiny splinter; the thread is the rope round the beam ----------
const beamAndSplinter = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, beam: [P, P, P, P], end: [P, P, P, P], trestles: [number, number, number, number][], ropes: number[], [x, y, s]: Spot, sleeveTo: number, chips: Spot[], k: number, w: number) => { const put = thing([x, y, s], 6); const q = Math.sqrt(s); const [a, b, c, d] = beam; const mix = (p: P, r: P, t: number): P => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t]; const R = (sleeveTo - x) / s; const m: P = mix(mix(end[0], end[1], 0.5), mix(end[3], end[2], 0.5), 0.5);
    return [flat('day', ...X, -140, floor + 4), level('glow', X, floor, bottom), ...trestles.map(([u, v, h, z]) => [[[u - 16 * z, v - h * 0.36], [u + 16 * z, v - h * 0.36]], [[u - 5 * k, v - h], [u - 24 * z, v]], [[u + 5 * k, v - h], [u + 24 * z, v]]].map((o) => limb(o as P[], 9 * k, 9 * k, 'shade', 1.8 * Math.sqrt(k))).join('')),
      slab([a, b, c, d], 'ochre', 2.6 * Math.sqrt(k)), folds([[0.05, 0.2, 0.5], [0.16, 0.34, 0.9], [0.42, 0.24, 0.72], [0.5, 0.62, 0.94], [0.08, 0.74, 0.4], [0.6, 0.46, 0.86]].map(([t, v, e]): P[] => [mix(mix(a, b, t), mix(d, c, t), v), mix(mix(a, b, (t + e) / 2), mix(d, c, (t + e) / 2), v + 0.03), mix(mix(a, b, e), mix(d, c, e), v)]), 1.7 * Math.sqrt(k)),
      // The sawn end with its rings.
      slab(end, 'glow', 2.6 * Math.sqrt(k)), ...[0.82, 0.54, 0.26].map((t) => ink([...end.map((p) => mix(m, p, t)), mix(m, end[0], t)].slice(0, 5).reduce<P[]>((o, p, i, all) => (i ? [...o, mix(all[i - 1], p, 0.5)] : o), []), { w: 1.6 * Math.sqrt(k), closed: true })),
      ...ropes.flatMap((t) => [0, 0.026, 0.052].map((e) => { const [p, r] = [mix(a, b, t + e), mix(d, c, t + e)]; return thread([[p[0] - 1, p[1] - 3 * k], mix(p, r, 0.5), [r[0] + 1, r[1] + 3 * k]], { w, taper: 0 }); })),
      ...chips.map(([u, v, z]) => soft(thing([u, v, z])([[-9, 0], [-4, -6], [4, -5], [8, -1], [2, 2]]), 'ochre', 1.4, 4)),
      upward(put, 1.7 * s), lit(limb(put([[-55, -13.4], [-29, -9.4]]), 5.2 * s, 1.6 * s, 'paper', 1.5 * q)), soft([...put([[58, -16], [96, -26]]), [x + (R + 20) * s, y - 26 * s], [x + (R + 20) * s, y + 74 * s], ...put([[96, 34], [60, 20], [55, 2]])], 'deeper', 2.4 * q, 7), folds([put([[88, -12], [120, -14]]), put([[84, 14], [116, 16]])], 1.7 * q)].join(''); };
  return {
    ref: 'Matthew 7:3-4',
    wide: draw(WIDE_X, 172, 289, [[-130, 34], [286, 60], [286, 150], [-130, 108]], [[286, 60], [330, 46], [330, 128], [286, 150]], [[34, 206, 82, 1.1], [226, 226, 82, 1.1]], [0.42, 0.83], [200, 248, 1.24], 520, [[40, 236, 1], [76, 262, 0.8], [24, 272, 0.7]], 1, 4.2),
    tall: draw(TALL_X, 420, 689, [[-150, 170], [312, 208], [312, 356], [-150, 292]], [[312, 208], [384, 182], [384, 320], [312, 356]], [[40, 484, 170, 1.8], [248, 510, 160, 1.8]], [0.4, 0.82], [226, 590, 1.66], 600, [[50, 560, 1.6], [96, 640, 1.3], [30, 652, 1.2]], 1.6, 6.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/25-growing-in-character': onTheVine,
  'new/64-humility': twoWentUp,
  'new/119-judging-others': beamAndSplinter,
  'new/73-where-worth-comes-from': fiveSparrows,
  'new/75-inside-and-outside': insideOfTheCup,
  'new/60-love': cupOfWater,
  'new/30-worry-and-anxiety': birdsOverTheField,
  'new/80-courage': behindTheBar,
  'new/63-when-you-feel-down': deerAtTheBrook,
  'new/131-when-you-are-worn-out': underTheBroomTree,
  'new/51-anger': sunInTheGate,
  'new/101-patience': theyWaitForHim,
  'new/97-complaining-and-lament': tentsAtDusk,
  'new/59-shame': sewnFigLeaves,
};
/** The pictures of the unit "living-heart" for new believers, by lesson id. */
export const NEW_HEART = slimmed(DRAWN);

// The opening pictures of the path for new believers (new), unit "letter": 1 John, James, 1 Peter and Philippians.
// The rules are at the top of openings.ts. God and Jesus are not drawn, and no picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { blot, box, corner, crowd, head, line, move, ring, rough, shape, slab, strokes, thread, tufts, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path } from './openings13.ts';
import { face, far, folds, on, palm, reach, rock, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, hat, house, lamp, rests, sits, sky, veil, wound } from './openings22.ts';
import { chest, gives, jar, rest } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** An arm that swings while somebody walks: behind the body with the hand down, or in front of it with an open hand. */
const swings = (a: At, dir: Side) => palm(a, dir, [[2.6, -14.4], [5.2, -11.4], [5.9, -8.6]], [[5, -8.9], [4.9, -7.4], [5.1, -6], [5.7, -4.8], [6.5, -4.3], [7.3, -5.2], [7.3, -7], [6.9, -8.8]], 2);
const ahead = (a: At, dir: Side) => palm(a, dir, [[2.8, -14.4], [5, -11.4], [7.8, -10.6]], [[7.4, -9.6], [9, -9.2], [10.6, -9.4], [11.5, -10.3], [10.6, -11], [9.7, -11.2], [9.6, -12.4], [8.9, -12.5], [8.3, -11.6], [7.3, -11.4]], 2);
/** A raised open hand. */
const waves = (a: At, dir: Side) => palm(a, dir, [[2.8, -14.6], [5.8, -14.6], [6.8, -18.4]], [[5.9, -17.8], [5.3, -19.2], [4.4, -20], [4.7, -20.9], [5.7, -20.4], [5.9, -22.2], [6.7, -23], [7.8, -22.9], [8.4, -22], [8.4, -19.8], [7.8, -17.8]], 2);
/** A flat round loaf. */
const bread = (x: number, y: number, s: number) => soft(move([[-17, 0], [-15, -8], [-6, -12], [6, -12], [15, -8], [17, 0], [0, 2]], x, y, s), 'ochre', 1.7, 6) + folds([[-7, -8], [0, -9], [7, -8]].map(([a, b]): P[] => move([[a - 1.6, b], [a + 1.6, b + 4]], x, y, s)), 1.4);
/** A bowl. */
const bowl = (x: number, y: number, s: number, cls = 'deeper') => soft(move([[-15, -11], [15, -11], [10, -1], [5, 1], [-5, 1], [-10, -1]], x, y, s), cls, 1.7, 6) + soft(ring(x, y - 11 * s, 15 * s, 3.8 * s, 10), 'glow', 1.5, 6);

// ---------- 1 John 1: at night the door of a house stands open, inside are a table, a jar and a burning lamp, and in the light that falls on the ground outside two people walk side by side and talk; the thread is the border of the cloth on the table ----------
const inTheLight = (): Opening => {
  const draw = (X: Pair, stars: number, hills: P[], dark: [number, number, number, number, string][], ground: number, bottom: number, [hx, ha, hb]: Spot, [dx, da, db]: Spot, beam: P[], [one, two]: [At, At], grass: Pair[], k: number, w: number) => { const y = ground + 5 * k; const top = y - db; const edge = curve(rough(X[0], X[1], bottom, 3.5, 46, 5), false, 8).reverse(); const t = (o: P[]) => move(o, dx + da, y - 5 * k, k);
    return [flat('night', ...X, -140, ground + 4), sky(X[0], X[1], hills[1][1] - 12, stars, k, (a, b) => a > hx - 16 * k && b > ground - hb - 26 * k), far('deeper', hills, ground + 6), ...dark.map((o) => house(...o)), level('deeper', X, ground, bottom),
      house(hx, y, ha, hb, 'deep'), shape('wash ochre', [...beam.slice(0, 2), ...edge.filter(([a]) => a > beam[3][0] && a < beam[2][0])], false),
      // An ordinary room: a wall, a floor, a shelf with bowls, and a table with a jar and a lamp.
      shape('wash ochre', box(dx, y, da, db), false), shape('wash glow', [[dx, y], [dx, y - 20 * k], [dx + da, y - 20 * k], [dx + da, y]], false), folds([[[dx, y - 20 * k], [dx + da, y - 20 * k]]], 1.6 * k),
      slab(t([[-62, -92], [-10, -92], [-10, -87], [-62, -87]]), 'shade', 1.6), bowl(...t([[-48, -92]])[0], 0.62 * k), bowl(...t([[-25, -92]])[0], 0.62 * k, 'shade'),
      strokes([t([[-66, -40], [-66, 0]]), t([[-14, -40], [-14, 0]])], 4 * k), slab(t([[-74, -44], [-6, -44], [-6, -24], [-74, -24]]), 'glow', 1.8), thread(t([[-74, -29], [-40, -28.4], [-6, -29]]), { w, taper: 0 }), jar(...t([[-55, -43]])[0], 0.72 * k, 'deeper'), lamp(...t([[-26, -43]])[0], 0.62 * k, 'shade'),
      line([[dx, y], [dx, top], [dx + da, top], [dx + da, y]], 2.4 * k), slab([[dx, y], [dx, top], [dx - 26 * k, top + 9 * k], [dx - 26 * k, y + 13 * k]], 'shade', 1.9), slab(box(dx - 9 * k, top + 1, da + 18 * k, 11 * k), 'shade', 1.9), tufts(grass, k),
      // She looks round to him while they walk.
      strides(two, 1, 'glow', -0.5), veil(two, 'deeper', 1, -0.5), rest(two, 1), gives(two, -1, 0.4),
      strides(one, 1, 'water', 0.9), wound(one, 'glow', 0.9), swings(one, -1), chest(one, 1)].join(''); };
  return {
    ref: '1 John 1:5-7',
    wide: draw(WIDE_X, 70, [[-130, 128], [-20, 106], [90, 122], [210, 100], [520, 116]], [[-50, 192, 60, 46, 'deeper'], [20, 192, 46, 62, 'deeper']], 192, 289, [216, 260, 168], [262, 98, 134], [[262, 197], [360, 197], [372, 288], [2, 288]], [[84, 272, 126], [188, 274, 120]], [[14, 224]], 1, 3.8),
    tall: draw(TALL_X, 110, [[-150, 326], [-10, 286], [100, 312], [230, 276], [600, 300]], [[-60, 450, 90, 72, 'deeper'], [44, 450, 74, 106, 'deeper']], 450, 689, [180, 420, 300], [246, 158, 234], [[246, 458], [404, 458], [426, 686], [-30, 686]], [[88, 652, 194], [246, 656, 184]], [[18, 520]], 1.6, 5.8),
  };
};

// ---------- 1 John 3: at night a mother and her child sit close together on a hill, under one blanket, and look at a very wide sky; the thread is the border of the blanket ----------
const greaterThanOurHeart = (): Opening => {
  const draw = (X: Pair, stars: number, moonAt: Spot, hills: P[], homes: [number, number, number][], hill: P[], bottom: number, [x, y, s]: Spot, grass: Pair[], k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s);
    const [mx, my, mr] = moonAt;
    return [flat('night', ...X, -140, hills[0][1] + 40), sky(X[0], X[1], hills[1][1] - 6, stars, k * 1.15, (a, b) => Math.hypot(a - mx, b - my) < mr * 1.7), lit(shape('wash paper', ring(mx, my, mr, mr, 14))), far('deeper', hills, bottom),
      ...homes.map(([a, b, c]) => slab(box(a, b, 38 * c, 27 * c), 'deep', 1.6) + slab(box(a - 3 * c, b - 26 * c, 44 * c, 5 * c), 'ochre', 1.4) + lit(slab(box(a + 7 * c, b, 10 * c, 17 * c), 'paper', 1.3) + slab(box(a + 24 * c, b - 8 * c, 7 * c, 8 * c), 'paper', 1.3))), far('deep', hill, bottom), tufts(grass, k),
      // Seen from behind: the child leans its head on her, and her arm lies round it under the blanket.
      head(...put([[27, -60]])[0], 12.5 * s), soft(put([[15, -62], [17, -72], [27, -76], [37, -72], [41, -61], [37, -50], [31, -46], [24, -48], [18, -53]]), 'ochre', 1.9, 5), folds([put([[27, -72], [22, -62]]), put([[29, -72], [30, -56]]), put([[32, -70], [36, -58]])], 1.5), head(...put([[-13, -98]])[0], 16 * s),
      soft(put([[-62, 0], [-58, -28], [-47, -60], [-31, -80], [-12, -84], [4, -78], [16, -60], [23, -49], [38, -46], [51, -34], [59, -14], [62, 0], [0, 5]]), 'glow', 2.2, 6),
      soft(put([[-26, -116], [-10, -121], [3, -115], [8, -102], [7, -88], [14, -74], [22, -62], [8, -58], [-2, -46], [-14, -53], [-28, -48], [-36, -60], [-49, -62], [-38, -76], [-31, -88], [-33, -103]]), 'ochre', 2, 5), folds([[[-20, -113], [-25, -98], [-24, -82], [-35, -67]], [[-9, -115], [-12, -92], [-13, -60]], [[1, -108], [-1, -90], [6, -66]], [[-28, -84], [-12, -80], [4, -84]]].map((o) => put(o as P[])), 1.7),
      folds([[[-42, -48], [-46, -34], [-48, -20]], [[-20, -42], [-21, -30], [-20, -18]], [[8, -48], [10, -34], [12, -17]], [[40, -34], [45, -22], [46, -16]]].map((o) => put(o as P[])), 1.7), thread(put([[-61, -8], [-30, -4.4], [0, -3.4], [32, -4.4], [60.4, -8]]), { w, taper: 0 })].join(''); };
  return {
    ref: '1 John 3:1, 19-20',
    wide: draw(WIDE_X, 170, [318, 52, 17], [[-130, 184], [-20, 164], [90, 182], [220, 160], [340, 176], [520, 158]], [[252, 224, 0.86], [300, 236, 1.1], [352, 228, 0.86], [16, 228, 0.9]], [[-130, 262], [20, 240], [150, 226], [280, 246], [520, 268]], 289, [142, 262, 1.12], [[40, 262], [262, 272], [330, 276]], 1, 5),
    tall: draw(TALL_X, 260, [346, 130, 26], [[-150, 456], [-10, 424], [100, 450], [240, 416], [380, 440], [600, 412]], [[318, 530, 1.4], [384, 552, 1.6], [18, 540, 1.4]], [[-150, 606], [30, 566], [200, 546], [350, 574], [600, 612]], 689, [212, 636, 1.75], [[50, 610], [380, 640], [90, 660]], 1.6, 7.4),
  };
};

// ---------- James 1: on a chest stands a round mirror of polished metal, and the man who has just looked into it already walks away to the door; the thread is the border of the cloth under the mirror ----------
const awayFromTheMirror = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, [cx, cy, ca, cb]: [number, number, number, number], [mx, my, r]: Spot, [dx, da, db]: Spot, man: At, comb: Spot, k: number, w: number) => { const top = cy - cb; const m = (o: P[]) => move(o, mx, my, r / 44);
    return [flat('water', ...X, -140, floor + 4), level('ochre', X, floor, bottom),
      shape('wash day', box(dx, floor + 4 * k, da, db), false), shape('wash glow', [[dx, floor - db * 0.3], [dx + da * 0.5, floor - db * 0.38], [dx + da, floor - db * 0.32], [dx + da, floor + 4 * k], [dx, floor + 4 * k]], false), folds([[[dx, floor - db * 0.3], [dx + da * 0.5, floor - db * 0.38], [dx + da, floor - db * 0.32]]], 1.5),
      slab([[dx - 11 * k, floor + 4 * k], [dx - 11 * k, floor + 4 * k - db - 11 * k], [dx + da + 11 * k, floor + 4 * k - db - 11 * k], [dx + da + 11 * k, floor + 4 * k], [dx + da, floor + 4 * k], [dx + da, floor + 4 * k - db], [dx, floor + 4 * k - db], [dx, floor + 4 * k]], 'shade', 1.9),
      // The chest with a cloth on it.
      slab(box(cx, cy, ca, cb), 'shade', 2.1), folds([[[cx + ca * 0.5, top + 30 * k], [cx + ca * 0.5, cy - 4 * k]], [[cx + 5 * k, cy - cb * 0.36], [cx + ca - 5 * k, cy - cb * 0.36]]], 1.6), slab([[cx - 6 * k, top - 4 * k], [cx + ca + 6 * k, top - 4 * k], [cx + ca + 6 * k, top + 24 * k], [cx + ca * 0.5, top + 26 * k], [cx - 6 * k, top + 24 * k]], 'glow', 1.9), thread([[cx - 6 * k, top + 17 * k], [cx + ca * 0.5, top + 19 * k], [cx + ca + 6 * k, top + 17 * k]], { w, taper: 0 }),
      // The mirror: a foot, a rim, and in the bright metal the head and the shoulders of the man.
      slab(m([[-5, 44], [5, 44], [5, 62], [20, 68], [22, 74], [-22, 74], [-20, 68], [-5, 62]]), 'ochre', 1.8), soft(m(ring(0, 0, 50, 50, 18)), 'ochre', 2.2), soft(m(ring(0, 0, 42, 42, 18)), 'shade', 1.8), soft(m([[-31, 27], [-22, 16], [-8, 11], [8, 11], [22, 16], [31, 27], [18, 36.6], [0, 40.4], [-18, 36.6]]), 'glow', 1.9, 5), folds([m([[-13, 22], [-14, 35]]), m([[13, 22], [14, 35]])], 1.5 * k), head(...m([[0, -2]])[0], 14 * (r / 44)), soft(m([[-16, -4], [-18, -13], [-9, -23], [3, -25], [14, -20], [18, -11], [16, -4], [0, -9]]), 'deeper', 1.8, 5), strokes([[[-32, -8], [-27, -20], [-19, -30]], [[-26, -4], [-24, -11]]].map((o) => m(o as P[])), 2 * k),
      // A comb.
      slab(move([[-15, 0], [-15, -7], [15, -7], [15, 0]], ...comb), 'ochre', 1.5) + strokes([-12, -8, -4, 0, 4, 8, 12].map((u): P[] => move([[u, 0], [u, 7]], ...comb)), 1.5 * k),
      // He is seen from the side: one arm before him, partly behind the robe, the other swings back, and the end of his turban hangs down behind.
      ahead(man, 1), strokes([on(man)([[-2, -4], [-4, -0.4], [-1.4, 0.1]]), on(man)([[2, -4], [4, -0.3], [6.8, 0.1]])], man[2] / 12), soft(on(man)([[-5, -2.4], [-3.8, -9], [-2.6, -15], [0.2, -17.6], [2.8, -15.6], [4, -9], [5, -2.4], [0, -1.8]]), 'glow', 2), strokes([on(man)([[2, -10], [2.8, -3.6]])], 1.3 * k), face(man, 1.3, -20.7), blot(on(man)([[3.7, -21.3], [4.9, -20.1], [4.4, -19.6], [3.8, -19.4]])),
      soft(on(man)([[-1.6, -21.8], [-3.6, -20.4], [-4.4, -16.4], [-3.4, -15.4], [-1.8, -19.4]]), 'deeper', 1.7, 5), wound(man, 'deeper', 1.2), palm(man, -1, [[0.8, -14.2], [3, -11], [5.4, -8.8]], [[4.6, -9.6], [5.8, -9.8], [7.6, -8], [8.4, -6.4], [7.4, -6], [6.2, -6.8], [4.8, -8]], 2.1)].join(''); };
  return {
    ref: 'James 1:23-24',
    wide: draw(WIDE_X, 214, 289, [22, 262, 150, 78], [82, 104, 49], [328, 62, 152], [234, 276, 168], [146, 170, 0.9], 1, 4.2),
    tall: draw(TALL_X, 470, 689, [24, 600, 196, 170], [122, 306, 70], [352, 110, 306], [318, 654, 266], [196, 412, 1.1], 1.6, 6.4),
  };
};

// ---------- James 5: a farmer sits at the edge of his dry field, where the shoots are still small, and looks at the rain that falls far off over the hills; the thread is the cord round his open sack of seed ----------
const waitsForTheRain = (): Opening => {
  const draw = (X: Pair, [cx, cy, cs]: Spot, hills: P[], field: P[], bottom: number, gone: P, rows: number[], man: At, bag: Spot, shoots: Spot[], k: number, w: number) => { const c = (o: P[]) => move(o, cx, cy, cs); const put = (o: P[]) => move(o, ...bag); const y0 = field[1][1]; const seat = on(man, -1);
    return [flat('day', ...X, -140, field[0][1] + 8),
      strokes([-50, -36, -22, -8, 6, 20, 34, 48].map((u, i): P[] => c([[u, 14], [u - 11 - (i % 2) * 3, 62 + (i % 3) * 6]])), 2.1 * k),
      soft(c([[-72, 14], [-80, 0], [-68, -14], [-50, -16], [-38, -32], [-14, -36], [4, -26], [22, -34], [44, -26], [52, -12], [70, -8], [74, 8], [60, 17], [20, 14], [-20, 18]]), 'deep', 2.1, 6),
      far('shade', hills, field[0][1] + 12), far('ochre', field, bottom), strokes(rows.map((u): P[] => [[gone[0] + (u - gone[0]) * 0.03, y0 + 5 * k], [gone[0] + (u - gone[0]) * 0.4, y0 + (bottom - y0) * 0.36], [u, bottom - 8 * k]]), 1.5 * k),
      // Small shoots, still short.
      ...shoots.map(([a, b, c2]) => { const o = (q: P[]) => move(q, a, b, c2); return strokes([o([[0, 1], [0, -8]])], 2 * k) + soft(o([[0, -7], [-7, -8], [-13, -15], [-5, -15]]), 'deeper', 1.4 * k, 4) + soft(o([[0, -7], [6, -9], [12, -17], [4, -15.6]]), 'deeper', 1.4 * k, 4); }),
      soft(seat([[-8, 0.6], [-8.4, -4], [-6, -6.8], [2, -6.8], [4.6, -5], [5, 0.6]]), 'shade', 2, 6),
      sits(man, -1, 'water'), hat(man, -1), strokes([seat([[8, -19.6], [14.6, -2.2]])], 3.2 * k), slab(seat([[15.4, -2.2], [14, -3.6], [9.4, -0.6], [10.4, 1.4]]), 'shade', 1.8), reach(man, -1, [[2.2, -14.4], [4.8, -10.6], [9.6, -14]], 2.1),
      soft(put([[-17, -38], [-21, -22], [-22, -6], [-16, 1], [0, 2], [16, 1], [22, -6], [21, -22], [17, -38]]), 'glow', 2, 6), soft(put(ring(0, -38, 18, 6.4, 14)), 'glow', 2, 5), soft(put([[-14, -38], [-8, -44], [0, -47], [8, -44], [14, -38], [0, -34]]), 'ochre', 1.6, 5), strokes([[-7, -40], [-2, -43], [3, -40], [7, -41], [-1, -38]].map(([a, b]): P[] => put([[a, b], [a + 2, b + 0.8]])), 1.9 * k),
      thread(put([[-20.4, -27], [0, -22], [20.4, -27]]), { w, taper: 0 }), folds([put([[-9, -16], [-11, -5]]), put([[8, -16], [10, -5]])], 1.4)].join(''); };
  return {
    ref: 'James 5:7',
    wide: draw(WIDE_X, [92, 66, 0.96], [[-130, 128], [-30, 106], [70, 122], [180, 98], [300, 116], [520, 96]], [[-130, 148], [120, 144], [520, 148]], 289, [150, 140], [-330, -210, -100, 0, 84, 164, 250, 350, 470, 640], [292, 266, 150], [362, 276, 0.86], [[40, 262, 1.2], [104, 236, 1.1], [44, 208, 0.8], [150, 268, 1.2], [160, 212, 0.85], [106, 196, 0.6], [196, 196, 0.6], [12, 226, 0.9]], 1, 4),
    tall: draw(TALL_X, [146, 176, 1.5], [[-150, 330], [-30, 296], [90, 320], [220, 284], [350, 312], [600, 286]], [[-150, 372], [140, 364], [600, 372]], 689, [170, 356], [-420, -260, -110, 20, 130, 236, 360, 520, 720], [312, 640, 226], [410, 666, 1.3], [[50, 640, 2], [126, 560, 1.7], [40, 520, 1.4], [150, 484, 1.2], [80, 460, 1], [222, 440, 0.8], [306, 446, 0.9], [350, 480, 1.1]], 1.6, 5.8),
  };
};

// ---------- 1 Peter 2: two people carry a rough stone on a pole to a house wall, where a builder sets another stone in its place; every stone has its own shape, and they fit; the thread is the rope round the stone that is carried ----------
const roughStones = (): Opening => {
  const blocks: [P[], string][] = [[[[0, 0], [0, -26], [34, -30], [40, -14], [36, 0]], 'shade'], [[[36, 0], [40, -14], [34, -30], [72, -26], [80, 0]], 'glow'], [[[80, 0], [72, -26], [104, -32], [122, -18], [118, 0]], 'shade'], [[[118, 0], [122, -18], [104, -32], [200, -32], [200, 0]], 'glow'],
    [[[0, -26], [-1, -58], [22, -62], [30, -44], [34, -30]], 'ochre'], [[[34, -30], [30, -44], [22, -62], [62, -60], [72, -26]], 'shade'], [[[72, -26], [62, -60], [96, -56], [104, -32]], 'ochre'], [[[104, -32], [96, -56], [130, -64], [200, -62], [200, -32]], 'shade']];
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, [wx, wy, ws]: Spot, builder: At, stone: P[], [front, back]: [At, At], loose: [number, number, number, string][], grass: Pair[], k: number, w: number) => { const put = (o: P[]) => move(o, wx, wy, ws);
    const bar = (a: At): P => on(a)([[0.4, -14.9]])[0]; const [p, q] = [bar(back), bar(front)]; const mid = (p[0] + q[0]) / 2; const my = (p[1] + q[1]) / 2 + 4 * k; const r = front[2] / 118; const hang = (o: P[]) => move(o, mid, my, r); const hold = (a: At, dir: Side) => reach(a, dir, [[2.6, -12.4], [6, -10.6], [6.4, -14.7]], 2.1);
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), level('glow', X, ground, bottom), tufts(grass, k),
      stands(builder, 'ochre', -0.2), wound(builder, 'deeper', -0.2), ...blocks.map(([o, cls]) => slab(put(o), cls, 2)), slab(put(stone), 'glow', 2.1), palm(builder, -1, [[3, -14.6], [6.4, -12.6], [8.4, -10.6]], [[7.6, -11.4], [9.2, -11.8], [10.6, -10.4], [10.4, -9.2], [8.2, -9.4]], 2.1), reach(builder, 1, [[2.8, -14.4], [4.4, -11.4], [1.8, -10]], 2.1),
      ...loose.map((o) => rock(...o)),
      strides(back, 1, 'deeper', 0.4), wound(back, 'glow', 0.4), strides(front, 1, 'water', 0.6), wound(front, 'ochre', 0.6),
      // The pole lies on the near shoulders. The rope goes round the stone twice and over the pole.
      thread(hang([[-24, 34], [-3, 0]]), { w, taper: 0 }), thread(hang([[22, 32], [3, 0]]), { w, taper: 0 }), slab(hang([[-34, 44], [-24, 30], [2, 26], [24, 31], [33, 48], [27, 68], [4, 74], [-24, 70]]), 'shade', 2.1), folds([hang([[-24, 30], [-12, 40], [-13, 58]]), hang([[24, 31], [11, 42], [-12, 40]]), hang([[11, 42], [12, 60], [4, 74]])], 1.5 * k), thread(hang([[-23, 31], [-21, 50], [-23, 70]]), { w, taper: 0 }), thread(hang([[21, 30], [22, 50], [20, 70]]), { w, taper: 0 }),
      slab([[p[0] - 24 * k, p[1] - 3 * k], [q[0] + 40 * k, q[1] - 3 * k], [q[0] + 40 * k, q[1] + 3 * k], [p[0] - 24 * k, p[1] + 3 * k]], 'ochre', 1.7), ...[-4, 4].map((u) => thread(hang([[u - 1, 4], [u, -4], [u + 1, -12]]), { w, taper: 0 })), hold(back, 1), hold(front, 1)].join(''); };
  return {
    ref: '1 Peter 2:4-5',
    wide: draw(WIDE_X, [[-130, 118], [-10, 96], [110, 114], [230, 88], [520, 104]], 178, 289, [256, 270, 1.18], [342, 262, 158], [[4, -62], [6, -84], [30, -90], [44, -80], [42, -63]], [[174, 270, 128], [44, 272, 128]], [[222, 284, 0.9, 'shade'], [102, 292, 0.8, 'ochre']], [[14, 212], [214, 206]], 1, 4.2),
    tall: draw(TALL_X, [[-150, 316], [-10, 276], [120, 306], [260, 262], [600, 290]], 430, 689, [288, 560, 1.7], [402, 540, 230], [[4, -62], [6, -84], [30, -90], [44, -80], [42, -63]], [[212, 640, 196], [60, 646, 196]], [[336, 640, 1.8, 'shade'], [388, 662, 1.3, 'ochre'], [286, 672, 1, 'ochre']], [[24, 500], [196, 470], [420, 612]], 1.6, 6.4),
  };
};

// ---------- 1 Peter 4: people eat together in a courtyard, two neighbours look in over the low wall, and somebody gets up and hands them a bowl over it; the thread is the border of the cloth on the ground ----------
const withoutGrumbling = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], yard: number, bottom: number, [wx, wt]: Pair, nosy: [At, At], host: At, [tx, ty, ts]: Spot, [left, right, mid, child]: [At, At, At, At], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, ts); const [bx, by] = on(host, -1)([[10.2, -21]])[0];
    return [flat('day', ...X, -140, yard + 4), far('water', hills, yard), ...homes.map((o) => house(...o)),
      stands(nosy[0], 'ochre', 0.4), wound(nosy[0], 'deeper', 0.4), stands(nosy[1], 'water', 0.4), veil(nosy[1], 'glow', -1, 0.6),
      level('ochre', X, yard, bottom), slab([[X[0], yard + 3 * k], [X[0], wt], [wx, wt], [wx, yard + 3 * k]], 'shade', 2.1), slab([[X[0], wt + 3 * k], [X[0], wt - 7 * k], [wx + 5 * k, wt - 7 * k], [wx + 5 * k, wt + 3 * k]], 'paper', 1.9), folds([[0.16, 0.4], [0.34, 0.7], [0.6, 0.36], [0.8, 0.72]].map(([u, v]): P[] => { const a = u * wx; const b = wt + (yard - wt) * v; return [[a, b], [a + 15 * k, b]]; }), 1.5),
      // The hands of the neighbours lie on the wall.
      ...nosy.map((a) => { const [x] = on(a)([[-4.6, 0]])[0]; return blot(ring(x, wt - 8 * k, 5.6 * k, 3.4 * k, 9)); }),
      rests(mid, 1, 'glow'), veil(mid, 'water', -1, 0.6, -15.6), rests(child, -1, 'deeper'),
      soft(put([[-104, 6], [-80, -16], [0, -21], [80, -16], [104, 6], [76, 28], [0, 33], [-76, 28]]), 'glow', 2, 8), thread(put([[-96, 7], [-72, 23], [0, 27.4], [72, 23], [96, 7]]), { w, taper: 0 }),
      ...([[-34, 2, 1.1], [36, 4, 1]] as Spot[]).map(([a, b, c]) => bread(...put([[a, b]])[0], c * ts)), bowl(...put([[2, 14]])[0], 1.1 * ts), jar(...put([[2, -4]])[0], 0.62 * ts, 'deeper'),
      rests(left, 1, 'deeper'), wound(left, 'ochre', 0.8, 5), reach(left, 1, [[1.6, -9.8], [5, -8.6], [9, -9.4]], 2), rests(right, -1, 'water'), wound(right, 'ochre', -0.4, 5), reach(right, -1, [[1.6, -9.8], [5, -8.6], [9, -9.4]], 2),
      strides(host, -1, 'glow', 0.7), wound(host, 'deeper', -0.7), rest(host, 1), reach(nosy[1], 1, [[2.8, -14.2], [5.4, -12.8], [7.6, -14.2]], 2.1), bowl(bx, by, host[2] / 104), reach(host, -1, [[2.8, -14.6], [7.2, -15.6], [9.4, -20.4]], 2.1)].join(''); };
  return {
    ref: '1 Peter 4:8-9',
    wide: draw(WIDE_X, [[-130, 88], [0, 72], [110, 88], [230, 64], [520, 78]], [[262, 168, 190, 116, 'glow'], [306, 170, 34, 66, 'deeper']], 168, 289, [176, 122], [[24, 178, 112], [64, 178, 108]], [150, 232, 122], [288, 252, 0.8], [[208, 284, 82], [368, 280, 80], [268, 224, 78], [326, 226, 62]], 1, 4),
    tall: draw(TALL_X, [[-150, 270], [0, 240], [110, 266], [260, 226], [600, 252]], [[268, 420, 260, 220, 'glow'], [334, 422, 60, 124, 'deeper']], 420, 689, [236, 340], [[24, 440, 186], [82, 440, 178]], [206, 518, 200], [244, 596, 1.34], [[84, 654, 140], [394, 650, 140], [284, 548, 120], [356, 552, 96]], 1.6, 6.2),
  };
};

// ---------- Philippians 2: Epaphroditus is well again and comes back along the road to Philippi, and people hurry out before the town to welcome him; the thread is the strap of his bag ----------
const receiveHim = (): Opening => {
  const draw = (X: Pair, hills: P[], hills2: P[], ground: number, bottom: number, road: [P[], P[]], [tx, ty, ts]: Spot, [man, first, second, third]: [At, At, At, At], grass: Pair[], k: number, w: number) => { const put = (o: P[]) => move(o, tx, ty, ts); const m = on(man);
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), far('deep', hills2, ground + 6), level('ochre', X, ground, bottom), path('glow', ...road),
      // The town wall with its square gate.
      ...([[40, -52, 26, 34], [92, -52, 30, 26], [140, -52, 34, 40]] as [number, number, number, number][]).map(([a, b, c, d], i) => slab(put([[a, b], [a, b - d], [a + c, b - d], [a + c, b]]), i === 1 ? 'paper' : 'glow', 1.7)),
      slab(put([[0, 0], [0, -56], [260, -56], [260, 0]]), 'glow', 2), slab(put([[-4, 0], [-4, -92], [6, -92], [6, -84], [16, -84], [16, -92], [28, -92], [28, -84], [38, -84], [38, -92], [50, -92], [50, 0]]), 'shade', 2), slab(put([[10, 0], [10, -48], [36, -48], [36, 0]]), 'deeper', 1.9), folds([put([[62, -36], [78, -36]]), put([[96, -20], [112, -20]])], 1.4), tufts(grass, k),
      strides(third, -1, 'glow', 0.3), wound(third, 'deeper', -0.3), chest(third, -1), strides(second, -1, 'ochre', 0.6), veil(second, 'water', 1, -0.6), rest(second, 1), waves(second, -1),
      // One arm from each shoulder, held wide to embrace him.
      strides(first, -1, 'water', 0.8), wound(first, 'ochre', -0.8), reach(first, -1, [[2.6, -14.6], [6, -15.4], [9, -18.4]], 2.1), reach(first, 1, [[2.8, -14.4], [6, -14.4], [8.4, -18]], 2.1),
      strides(man, 1, 'deeper', 0.7), hat(man, 1), thread(m([[2.4, -16.6], [-0.6, -13], [-4, -9]]), { w, taper: 0 }), soft(m([[-7.8, -9.4], [-2.4, -9.4], [-1.8, -5], [-2.6, -3.2], [-7.4, -3.2], [-8.4, -5]]), 'glow', 1.9, 5), folds([m([[-7.8, -7.6], [-5, -6.4], [-2.2, -7.6]])], 1.5), waves(man, 1)].join(''); };
  return {
    ref: 'Philippians 2:25-30',
    wide: draw(WIDE_X, [[-130, 92], [-30, 58], [60, 82], [150, 44], [250, 78], [360, 50], [520, 76]], [[-130, 136], [40, 124], [190, 134], [520, 122]], 176, 289, [[[-130, 218], [60, 214], [200, 204], [268, 178]], [[-130, 292], [120, 294], [330, 260], [304, 178]]], [258, 180, 1.2], [[62, 274, 146], [205, 272, 136], [314, 260, 116], [366, 250, 108]], [[24, 200], [150, 196]], 1, 4.4),
    tall: draw(TALL_X, [[-150, 262], [-30, 196], [70, 240], [190, 164], [310, 226], [440, 182], [600, 220]], [[-150, 344], [40, 320], [220, 338], [600, 316]], 430, 689, [[[-150, 520], [60, 506], [220, 480], [292, 434]], [[-150, 694], [160, 696], [400, 610], [346, 434]]], [276, 436, 1.8], [[80, 652, 200], [258, 636, 184], [388, 548, 150], [438, 526, 134]], [[24, 470], [190, 456], [410, 660]], 1.6, 6.8),
  };
};

// ---------- Philippians 3: a runner, seen from behind, runs along a track towards the post with a flag at its end, where a few people wait; the thread is the line in the sand that leads there ----------
const towardTheGoal = (): Opening => {
  /** Somebody who runs away from us, h units high: one foot on the ground, the sole of the other in view. */
  const runs = (a: At, k: number) => { const put = on(a); const s = a[2] / 24;
    return blot(put([[2.6, -17], [4.4, -16.6], [6.4, -14.4], [7.6, -12.2], [7, -9.4], [5, -9.4], [5.2, -11.8], [3.4, -13.4]])) + blot(ring(...put([[5.9, -9.2]])[0], 1.35 * s, 1.3 * s, 9))
      + blot(put([[0.2, -9], [2.9, -9], [3.2, -6], [3, -4], [2.5, -0.8], [0.9, -0.8], [0.8, -3.4], [0.9, -5.4]])) + blot(put([[0.8, -1.4], [2.7, -1.4], [3.4, 0.2], [2, 0.7], [0.4, 0.2]])) + blot(put([[-3.4, -9], [-0.4, -9], [-0.7, -6.4], [-1.1, -4], [-1.9, -2.2], [-3.8, -2.4], [-4, -4.6], [-3.8, -6.6]]))
      + soft(put([[-3.8, -16.6], [-1.4, -17.8], [1.4, -17.8], [3.8, -16.6], [3.5, -12.8], [3.7, -10.6], [4.6, -7.4], [1.6, -6.8], [-1.6, -7.2], [-4.6, -8.2], [-3.8, -10.8], [-3.5, -12.8]]), 'water', 2.1 * Math.sqrt(k), 5) + folds([put([[-3.5, -11.9], [0, -11.3], [3.5, -11.9]]), put([[-1.8, -10.4], [-2.6, -8.2]]), put([[1.8, -10.4], [2.4, -7.8]])], 1.7 * k)
      + soft(put([[-3, -6.6], [-2, -6.4], [-1.7, -5.2], [-1.7, -3.8], [-1.5, -2.4], [-2, -1.2], [-3.2, -0.9], [-4.1, -1.8], [-4, -3.4], [-3.6, -4.8], [-3.6, -6]]), 'ochre', 2 * k, 4) + folds([put([[-3.5, -4.9], [-1.8, -4.7]]), put([[-3.9, -2.9], [-1.7, -2.7]])], 1.5 * k)
      + blot(put([[-2.6, -17], [-4.2, -16.5], [-5.6, -14.7], [-5.4, -16.4], [-7.2, -16.6], [-8, -13.4], [-7, -12], [-5.2, -12.4], [-3.3, -14]])) + blot(ring(...put([[-6.2, -17]])[0], 1.3 * s, 1.25 * s, 9)) + blot(put([[-0.9, -19], [1.1, -19], [1.3, -17], [-1.1, -17]])) + face(a, 0.2, -20.8)
      // The hair covers the back of the head down to the neck, with an ear on each side.
      + [-3.1, 3.5].map((u) => blot(ring(...put([[u, -20.2]])[0], 0.6 * s, 0.9 * s, 8))).join('') + soft(put([[-2.9, -20.6], [-2.6, -22.8], [-1.2, -24.1], [0.2, -24.4], [1.6, -24.1], [3, -22.8], [3.3, -20.6], [2.5, -18.7], [1.4, -18], [0.8, -18.6], [0.2, -17.9], [-0.5, -18.6], [-1.1, -18], [-2.1, -18.7]]), 'ochre', 1.9 * k, 4) + folds([put([[0.2, -23.6], [-1.2, -21.6], [-1.5, -19.6]]), put([[0.4, -23.5], [0.4, -21.4], [0.2, -19.4]]), put([[0.6, -23.6], [1.9, -21.6], [2, -19.6]])], 1.5 * k); };
  const draw = (X: Pair, hills: P[], ground: number, bottom: number, track: [P[], P[]], goal: Spot, watch: Spot[], man: At, thr: P[], grass: Pair[], k: number, w: number) => { const g = (o: P[]) => move(o, ...goal); const dust = on(man);
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), level('ochre', X, ground, bottom), path('glow', ...track), thread(thr, { w, taper: 0.1 }), tufts(grass, k),
      slab(g([[-13, 2], [-13, -7], [13, -7], [13, 2]]), 'shade', 1.9), slab(g([[-3, -7], [-2.4, -84], [2.4, -84], [3, -7]]), 'shade', 1.8), soft(g([...corner(2.6, -82), [16, -85], [30, -80], ...corner(44, -82), ...corner(36, -70), ...corner(43, -58), [28, -56], [15, -61], ...corner(2.6, -58)]), 'ochre', 1.9, 5),
      // A few people at the end of the track.
      crowd(watch),
      folds([dust([[-0.6, 0.9], [-2.2, 0.2], [-3.4, 1]]), dust([[4.2, 0.9], [5.6, 0.1], [6.8, 0.9]])], 1.7 * k), runs(man, k)].join(''); };
  return {
    ref: 'Philippians 3:13-14',
    wide: draw(WIDE_X, [[-130, 102], [-20, 76], [90, 98], [200, 70], [330, 92], [520, 72]], 124, 289, [[[-60, 296], [90, 210], [222, 126]], [[330, 296], [306, 210], [286, 126]]], [256, 130, 1], [[196, 134, 26], [210, 131, 24], [300, 132, 25], [314, 135, 27], [328, 132, 24]], [134, 272, 196], [[262, 290], [258, 236], [256, 180], [255, 134]], [[24, 176], [340, 196], [356, 262]], 1, 4),
    tall: draw(TALL_X, [[-150, 292], [-20, 246], [100, 280], [230, 238], [380, 268], [600, 240]], 330, 689, [[[-60, 700], [130, 500], [272, 334]], [[430, 700], [382, 500], [346, 334]]], [310, 342, 1.6], [[234, 346, 40], [256, 342, 37], [366, 344, 39], [388, 348, 42]], [164, 640, 330], [[340, 690], [328, 572], [316, 450], [310, 350]], [[36, 430], [410, 470], [420, 610], [60, 540]], 1.6, 6),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/102-1-john-part-1': inTheLight,
  'new/103-1-john-part-2': greaterThanOurHeart,
  'new/104-james-part-1': awayFromTheMirror,
  'new/105-james-part-2': waitsForTheRain,
  'new/107-1-peter-part-1': roughStones,
  'new/108-1-peter-part-2': withoutGrumbling,
  'new/115-philippians-part-1': receiveHim,
  'new/116-philippians-part-2': towardTheGoal,
};
/** The pictures of the unit "letter" for new believers, by lesson id. */
export const NEW_LETTERS = slimmed(DRAWN);

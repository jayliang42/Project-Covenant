// The opening pictures of the path for new believers (new), unit "living-people": nine lessons on friends, strangers and neighbours, and on being left, mocked or refused. The rules are at the top of openings.ts.
// Some readers are lonely or have been hurt by others: the pictures are calm, most of them show people who are there for each other, and nobody is hurt or shut in.
// God and Jesus are not drawn, and no picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { beast, blot, box, corner, field, ink, line, move, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { far, folds, on, reach, rock, soft, solid, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, house, lamp, rests, sits, sky, veil, wound } from './openings22.ts';
import { jar } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
type Frame = [number, number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** Points on a thing that stands on (x, y). */
const thing = ([x, y, s]: Spot, deg = 0, dir: Side = 1) => (o: P[]) => move(deg ? turn(o, deg) : o, x, y, dir * s, s);
/** A bough, a pole or a beam: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 6); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; }); const o = [...side(1), ...side(-1).reverse()]; return shape(`wash ${cls}`, o, false) + ink([...o, o[0]], { w, step: 9, taper: 0.1 }); };
/** A beard for somebody who stands. */
const beard = (a: At, dir: Side, cls = 'paper', u = 0, v = 0) => soft(on(a, dir)([[u - 1.6, v - 20.2], [u + 0.4, v - 19.4], [u + 3, v - 20.6], [u + 2.6, v - 17.4], [u + 0.8, v - 15.4], [u - 1, v - 17.2]]), cls, 1.5, 5);

// ---------- Luke 10:34: in the evening the Samaritan brings the man to an inn; the man rides on the donkey with a cloth round his head, the Samaritan walks beside him with an arm round his back, and the innkeeper stands in the lit door; the thread is the halter of the donkey ----------
const toTheInn = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, inn: Frame, door: Frame, windows: Frame[], keeper: At, donkey: Spot, rider: At, friend: At, road: [P[], P[]], grass: Pair[], stars: number, k: number, w: number) => { const d = thing(donkey); const lightX = door[0] + door[2] / 2;
    return [flat('deep', ...X, -140, hills[0][1] + 50), sky(...X, hills[1][1] - 26 * k, stars, k, (x, y) => x > inn[0] - 8 * k && y > inn[1] - inn[3] - 18 * k), far('water', hills, bottom), far('ochre', ground, bottom), path('glow', ...road),
      house(...inn, 'ochre'), lit([door, ...windows].map((o) => slab(box(...o), 'paper', 2)).join('')), folds([0.24, 0.5, 0.8].map((t, i): P[] => [[inn[0] + (7 + i * 3) * k, inn[1] - inn[3] * t], [inn[0] + (19 + i * 3) * k, inn[1] - inn[3] * t + 0.6]]), 1.5 * k),
      // The light of the open door falls on the ground.
      lit(shape('wash paper', [[door[0], door[1] + 1], [door[0] + door[2], door[1] + 1], [lightX + door[2] * 0.55, door[1] + 26 * k], [lightX - door[2] * 1.25, door[1] + 26 * k]], false)),
      stands(keeper, 'water'), wound(keeper, 'glow'), reach(keeper, -1, [[2.8, -14.4], [6, -12.4], [9.6, -15.4]]), reach(keeper, 1, [[2.8, -14.4], [4.8, -11], [2.4, -9]]),
      beast(...donkey), soft(d([[-34, -64], [-8, -63], [12, -63], [15, -44], [-10, -40], [-36, -45]]), 'deeper', 1.8, 6),
      sits(rider, 1, 'glow'), soft(on(rider)([[-3, -21.6], [-3.4, -23], [0, -24.2], [3.4, -23.4], [4, -21.8], [0.6, -22.6]]), 'paper', 1.6, 5), reach(rider, 1, [[1.6, -14.6], [5, -11.6], [8, -11.8]], 2),
      thread([...d([[52, -88], [56, -76], [50, -66]])], { w: w * 0.9, taper: 0 }), thread([...d([[51, -70], [40, -58]]), ...on(rider)([[8.4, -11.6]])], { w, taper: 0.05 }),
      strides(friend, 1, 'water', 0.6), wound(friend, 'glow', 0.6), reach(friend, 1, [[2.6, -14.4], [6, -14.6], [8.6, -17.8]], 2.4), tufts(grass, k)].join(''); };
  return {
    ref: 'Luke 10:34',
    wide: draw(WIDE_X, [[-130, 150], [-20, 122], [90, 140], [210, 112], [340, 138], [520, 120]], [[-130, 216], [100, 208], [300, 212], [520, 208]], 289, [258, 226, 190, 142], [292, 226, 52, 94], [[366, 172, 26, 28], [292, 112, 24, 18]], [320, 228, 82], [150, 268, 1.22], [146, 216, 84], [94, 274, 114], [[[-130, 246], [120, 240], [300, 226]], [[-130, 284], [160, 282], [356, 228]]], [[26, 232], [232, 284], [374, 276]], 34, 1, 3.6),
    tall: draw(TALL_X, [[-150, 330], [-20, 290], [90, 316], [210, 276], [340, 310], [600, 280]], [[-150, 520], [100, 506], [300, 512], [600, 504]], 689, [284, 520, 300, 270], [326, 520, 92, 166], [[330, 316, 40, 32]], [378, 524, 144], [168, 632, 1.7], [162, 558, 122], [82, 640, 170], [[[-150, 580], [140, 570], [310, 524]], [[-150, 664], [240, 662], [404, 526]]], [[40, 548], [300, 672], [420, 640]], 52, 1.6, 5.4),
  };
};

// ---------- 1 Samuel 23:16: at the edge of a wood Jonathan has found David, and the two friends stand face to face and take hold of each other's shoulder and arm; the thread is Jonathan's sash ----------
const edgeOfTheWood = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, back: Spot[], front: Spot[], [a, b]: [At, At], track: [P[], P[]], stones: Spot[], grass: Pair[], k: number, w: number) => { const p = on(b, -1);
    return [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, bottom), far('glow', ground, bottom), path('paper', ...track), ...back.map(([x, y, s], i) => tree(x, y, s, i + 4, 'water')), ...front.map(([x, y, s], i) => tree(x, y, s, i + 1, 'deeper')), ...stones.map(([x, y, s]) => rock(x, y, s)),
      stands(a, 'ochre', 0.3), wound(a, 'water', 0.6), stands(b, 'paper', -0.3), wound(b, 'ochre', -0.6),
      thread(p([[-4, -9.6], [0, -8.8], [4, -9.6]]), { w: w * 1.1, taper: 0 }), thread(p([[2.8, -9.2], [3.4, -6], [2.8, -3]]), { w: w * 0.9, taper: 0.1 }),
      reach(b, -1, [[2.4, -14.2], [5, -9.6], [9.4, -10.6]], 2.1), reach(a, 1, [[2.4, -14.6], [6.4, -13.8], [10.6, -15.8]], 2.2), tufts(grass, k)].join(''); };
  return {
    ref: '1 Samuel 23:16',
    wide: draw(WIDE_X, [[-130, 160], [-20, 142], [90, 158], [230, 126], [330, 150], [520, 128]], [[-130, 214], [100, 208], [300, 214], [520, 206]], 289, [[-20, 216, 1.3], [54, 214, 1.4], [128, 212, 1.2]], [[8, 250, 1.9], [102, 236, 1.6]], [[206, 272, 138], [282, 272, 138]], [[[196, 300], [300, 250], [420, 226], [520, 212]], [[300, 300], [350, 262], [440, 236], [520, 224]]], [[356, 236, 0.9]], [[150, 272], [60, 280], [372, 282]], 1, 4),
    tall: draw(TALL_X, [[-150, 380], [-20, 350], [90, 376], [250, 320], [360, 352], [600, 318]], [[-150, 506], [100, 494], [300, 502], [600, 490]], 689, [[96, 498, 3.3], [232, 494, 3], [350, 496, 2.1]], [[6, 590, 4.4]], [[186, 650, 212], [302, 650, 212]], [[[210, 720], [330, 590], [470, 530], [600, 500]], [[360, 720], [420, 610], [520, 552], [600, 524]]], [[408, 540, 1.6]], [[96, 660], [410, 668], [30, 620]], 1.6, 6.6),
  };
};

// ---------- Genesis 18:4, "rest yourselves under the tree": in the heat of the day Abraham stands under the boughs of a great tree and holds out a hand to the place he has made ready, a mat with cushions, a basin and a jug of water; his tent stands open behind him; the thread is the border of the mat ----------
const underTheOak = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, tent: Spot, leaves: number, bunches: Spot[], trunk: [P[], number, number], shade: P[], mat: P[], cushions: Spot[], basin: Spot, jug: Spot, man: At, k: number, w: number) => { const t = thing(tent); const b = thing(basin);
    return [flat('glow', ...X, -140, hills[0][1] + 40), far('ochre', hills, bottom), far('glow', ground, bottom),
      // The tent is low and wide, of dark goats' hair, with its front open.
      shape('wash deeper', t([[-74, 0], [-66, -34], [64, -34], [74, 0]]), false), line(t([[-74, 0], [-66, -34]]), 1.8 * k), line(t([[74, 0], [64, -34]]), 1.8 * k), soft(t([...corner(-92, -22), [-58, -46], ...corner(-34, -58), [0, -51], ...corner(34, -58), [58, -46], ...corner(92, -22), [50, -31], [0, -33], [-50, -31]]), 'roast', 2, 6), folds([t([[-34, -57], [-38, -33]]), t([[0, -51], [0, -34]]), t([[34, -57], [38, -33]])], 1.4), line(t([[-34, -34], [-34, 0]]), 2.4 * k), line(t([[34, -34], [34, 0]]), 2.4 * k), line(t([[-92, -22], [-112, 2]]), 1.3 * k), line(t([[92, -22], [112, 2]]), 1.3 * k),
      shape('wash water', shade), limb(trunk[0], trunk[1], trunk[2], 'shade', 2), folds([0.25, 0.5, 0.72].map((q, i): P[] => { const [x, y] = trunk[0][1]; return [[x - trunk[1] * (0.22 - q * 0.4), y + (i * 30 - 10) * k], [x - trunk[1] * (0.2 - q * 0.4), y + (i * 30 + 14) * k]]; }), 1.6),
      // The boughs hang over the whole place, one bunch of leaves beside the other.
      limb([[trunk[0][0][0], trunk[0][0][1] + 24 * k], [trunk[0][0][0] - 50 * k, leaves - 14 * k], [trunk[0][0][0] - 130 * k, leaves - 40 * k]], 20 * k, 9 * k, 'shade', 1.9), ...bunches.map(([x, y, s], i) => soft(Array.from({ length: 11 }, (_, n): P => { const a = (n / 11) * Math.PI * 2; const q = 1 + (rnd(n + i * 7) - 0.5) * 0.24 + (n % 2) * 0.12; return [x + Math.cos(a) * 44 * s * q, y + Math.sin(a) * 27 * s * q]; }), i % 3 === 1 ? 'water' : 'deeper', 1.8, 6) + folds([[-22, 4], [-6, -9], [8, 8], [22, -3]].map(([a, b]) => move([[a - 4, b + 3], [a, b - 2], [a + 5, b + 1]], x, y, s)), 1.5 * k)),
      slab(mat, 'paper', 2), thread([...mat.map(([x, y]): P => { const cx = mat.reduce((s, q) => s + q[0], 0) / mat.length; const cy = mat.reduce((s, q) => s + q[1], 0) / mat.length; return [cx + (x - cx) * 0.92, cy + (y - cy) * 0.84]; })].flatMap(([x, y], i, all) => (i === all.length - 1 ? [...corner(x, y), ...corner(...all[0])] : corner(x, y))), { w, taper: 0 }),
      ...cushions.map(([x, y, s], i) => soft(move([[-22, -2], [-20, -11], [0, -13], [20, -11], [22, -2], [18, 3], [-18, 3]], x, y, s), ['ochre', 'deeper', 'glow'][i % 3], 1.8, 5)),
      soft(b([[-26, -15], [-19, -2], [-8, 2], [8, 2], [19, -2], [26, -15]]), 'ochre', 1.9, 5), soft(b(ring(0, -15, 26, 7, 14)), 'water', 1.8, 5), folds([b([[-12, -15], [0, -13.4], [12, -15]])], 1.3), jar(...jug, 'deeper'),
      stands(man, 'water'), veil(man, 'paper', -1), beard(man, 1), reach(man, 1, [[2.8, -14.4], [7, -11.6], [11.4, -11.6]]), reach(man, -1, [[2.8, -14.4], [4.2, -10.6], [0.8, -9.4]])].join(''); };
  return {
    ref: 'Genesis 18:4',
    wide: draw(WIDE_X, [[-130, 152], [-10, 136], [110, 150], [230, 128], [350, 146], [520, 130]], [[-130, 184], [100, 180], [300, 184], [520, 180]], 289, [226, 196, 1.0], 62, [[60, 6, 1.2], [150, 0, 1.2], [250, 4, 1.3], [386, 8, 1.3], [-8, 26, 1.2], [104, 38, 1], [196, 36, 1.05], [292, 40, 1.05], [350, 48, 1.1]], [[[352, 60], [350, 150], [356, 236]], 34, 50], [[-130, 214], [40, 208], [240, 212], [520, 204], [520, 290], [-130, 290]], [[166, 226], [330, 226], [352, 278], [146, 278]], [[196, 246, 0.95], [250, 244, 0.95], [302, 246, 0.95]], [212, 273, 0.95], [284, 276, 0.8], [94, 270, 138], 1, 4),
    tall: draw(TALL_X, [[-150, 372], [-10, 342], [110, 368], [230, 330], [350, 360], [600, 330]], [[-150, 440], [100, 432], [300, 440], [600, 430]], 689, [268, 464, 1.5], 176, [[60, 20, 2.2], [210, 10, 2.2], [380, 20, 2.2], [20, 92, 2], [150, 84, 2], [290, 90, 2.1], [430, 100, 2], [66, 142, 1.6], [204, 146, 1.6], [330, 150, 1.5], [424, 168, 1.7]], [[[404, 170], [400, 350], [410, 560]], 54, 82], [[-150, 520], [40, 506], [240, 512], [600, 500], [600, 690], [-150, 690]], [[186, 556], [398, 556], [430, 664], [158, 664]], [[224, 592, 1.3], [296, 588, 1.3], [366, 592, 1.3]], [246, 650, 1.25], [346, 656, 1.15], [92, 640, 214], 1.6, 6.2),
  };
};

// ---------- 1 Kings 19:19-21: Elisha has left his plough and goes with Elijah; the two walk side by side past the field, with Elijah's cloak round both of them, and the oxen stand behind; the thread is the border of the cloak ----------
/** An ox that stands, facing right, about 85 high. */
const ox = ([x, y, s]: Spot, cls: string, dir: Side = 1) => { const put = thing([x, y, s], 0, dir); const leg = (a: number, b: number, back: boolean) => solid(put([[a - 6, -40], [a + 6, -40], [a + 4, -18], [b + 5, 0], [b - 5, 0], [a - 4, -18]]), back ? 'shade' : cls, 1.5);
  return leg(-40, -44, true) + leg(34, 36, true) + soft(put([[-62, -54], [-60, -74], [-44, -82], [-14, -80], [10, -82], [26, -92], [42, -90], [58, -86], [74, -82], [88, -66], [98, -52], [96, -44], [86, -44], [76, -50], [64, -52], [52, -40], [44, -36], [20, -33], [-10, -31], [-40, -34], [-58, -40]]), cls, 1.9, 6) + leg(-52, -54, false) + leg(24, 22, false) + strokes([put([[72, -82], [78, -98], [92, -104]]), put([[64, -84], [64, -100], [74, -110]])], 4.4 * s) + soft(put([[64, -80], [52, -80], [46, -72], [54, -70], [64, -74]]), cls, 1.4, 5) + blot(put(ring(82, -66, 2.2, 2.2, 7))) + strokes([put([[-61, -70], [-70, -52], [-68, -26]])], 2 * s + 0.8); };
const theyWalkTogether = (): Opening => {
  const draw = (X: Pair, hills: P[], land: P[], bottom: number, rows: number, oxen: [Spot, string][], trees: Spot[], track: [P[], P[]], [a, b]: [At, At], grass: Pair[], k: number, w: number) => { const top = land[1][1]; const ya = on(a); const mid = (b[0] - a[0]) / (a[2] / 24);
    const cloak: P[] = ya([[-4.8, -13], [-3.4, -17.2], [0, -18.2], [mid / 2, -16.6], [mid, -18.2], [mid + 3, -17.2], [mid + 4.4, -13], [mid + 4.8, -8], [mid / 2 + 2, -7], [mid / 2 - 2, -7], [-5.4, -8]]);
    return [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, bottom), ...trees.map((o) => tree(...o)), far('ochre', land, bottom),
      folds(Array.from({ length: rows }, (_, i): P[] => { const y = top + 9 * k + i * 11 * k * (1 + i * 0.12); return [[X[0], y], [X[0] + (X[1] - X[0]) * 0.33, y - 3 * k], [X[0] + (X[1] - X[0]) * 0.66, y + 1], [X[1], y - 3 * k]]; }), 1.6 * k),
      ...oxen.map(([o, c]) => ox(o, c)),
      path('glow', ...track), strides(a, 1, 'water', 0.6), strides(b, 1, 'paper', 0.6), soft(cloak, 'roast', 2, 6), thread(ya([[-5.4, -8.1], [mid / 2 - 2, -7.1], [mid / 2 + 2, -7.1], [mid + 4.8, -8.1]]), { w, taper: 0 }), folds([ya([[0, -15.4], [-1.4, -9]]), ya([[mid / 2, -15], [mid / 2, -9]]), ya([[mid, -15.4], [mid + 1.2, -9]])], 1.5),
      veil(a, 'paper', -1, 0.6), beard(a, 1, 'paper', 0.4), wound(b, 'ochre', 0.8), strokes([ya([[mid + 8.4, -16], [mid + 9.4, 0.6]])], 3 * k), reach(b, 1, [[3, -11], [6, -10.4], [8.8, -11.8]]), tufts(grass, k)].join(''); };
  return {
    ref: '1 Kings 19:19-21',
    wide: draw(WIDE_X, [[-130, 124], [-20, 104], [90, 120], [220, 94], [340, 116], [520, 98]], [[-130, 148], [100, 142], [300, 147], [520, 140]], 289, 6, [[[322, 196, 0.72], 'shade'], [[304, 206, 0.76], 'glow']], [[24, 148, 0.6], [370, 146, 0.5]], [[[-130, 240], [100, 232], [300, 236], [520, 230]], [[-130, 284], [100, 280], [300, 282], [520, 276]]], [[104, 266, 144], [160, 268, 144]], [[30, 290], [332, 272]], 1, 4),
    tall: draw(TALL_X, [[-150, 290], [-20, 254], [90, 282], [220, 236], [340, 274], [600, 242]], [[-150, 348], [100, 338], [300, 346], [600, 336]], 689, 7, [[[330, 420, 1.12], 'shade'], [[304, 440, 1.2], 'glow']], [[48, 346, 1.1], [402, 344, 0.9]], [[[-150, 590], [100, 574], [300, 582], [600, 570]], [[-150, 676], [100, 668], [300, 674], [600, 664]]], [[156, 646, 226], [246, 650, 226]], [[40, 690], [404, 640]], 1.6, 6.2),
  };
};

// ---------- Ruth 2:9: at the edge of the barley field one of the young men pours water from a jar into a bowl for Ruth, who holds the ears she has gleaned on her arm; more jars stand in the shade of an awning; the thread is the cord round her bundle ----------
const waterForRuth = (): Opening => {
  const draw = (X: Pair, hills: P[], corn: P[], ground: P[], bottom: number, awning: [Frame, number], jars: [number, number, number, string][], man: At, ruth: At, sheaves: Spot[], sunAt: Spot, k: number, w: number) => { const m = on(man); const r = on(ruth, -1); const [ax, ay, aw, ah] = awning[0]; const drop = awning[1];
    const tipped = thing([...m([[7.4, -17.4]])[0], (man[2] / 24) * 0.22] as Spot, 98); const bowl = r([[7.4, -10.4]])[0]; const u = ruth[2] / 24; const lip = tipped([[0, -40]])[0];
    const sheaf = ([x, y, s]: Spot) => { const p = thing([x, y, s]); return strokes([-16, -8, 0, 8, 16].map((q) => p([[q * 0.5, -30], [q * 1.2, -58]])), 2.2 * s) + soft(p([[-16, 0], [-7, -24], [-15, -46], [0, -52], [15, -46], [7, -24], [16, 0]]), 'glow', 1.8, 5) + folds([p([[-8, -25], [8, -25]]), p([[-5, -20], [-9, -4]]), p([[4, -20], [7, -4]]), p([[-4, -30], [-8, -44]]), p([[4, -30], [7, -44]])], 1.5 * s); };
    const ears = (o: (p: P[]) => P[]) => [-26, 22, -14, 10, -2].map((d) => { const e = (pts: P[]) => o(move(turn(pts, d - 16), -4.4, -9.6)); return strokes([e([[0, 7], [0, -8]])], 1.3 * k) + soft(e([[-0.7, -7], [-0.9, -9.6], [0, -13], [0.9, -9.6], [0.7, -7]]), 'ochre', 1.3, 5) + strokes([e([[-0.5, -11], [-1.3, -14]]), e([[0.5, -11], [1.3, -14]])], 0.9 * k); }).join('');
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...sunAt), far('water', hills, bottom), far('ochre', corn, bottom), folds(Array.from({ length: 46 }, (_, i): P[] => { const x = X[0] + ((X[1] - X[0]) * (i + rnd(i) * 0.6)) / 46; const y = corn[1][1] + (6 + rnd(i + 9) * 18) * k; return [[x, y + 14 * k], [x + 1, y], [x + 4 * k, y - 5 * k]]; }), 1.7 * k), far('glow', ground, bottom), ...sheaves.map(sheaf),
      limb([[ax + 8 * k, ay + drop], [ax + 9 * k, ay - ah]], 6 * k, 5 * k, 'shade', 1.6), limb([[ax + aw - 8 * k, ay + drop], [ax + aw - 9 * k, ay - ah]], 6 * k, 5 * k, 'shade', 1.6), shape('wash water', ring(ax + aw * 0.5, ay + drop + 1, aw * 0.56, 11 * k, 16)), soft([...corner(ax - 6 * k, ay - ah + 16 * k), ...corner(ax + 6 * k, ay - ah - 8 * k), ...corner(ax + aw - 8 * k, ay - ah - 8 * k), ...corner(ax + aw + 8 * k, ay - ah + 16 * k), [ax + aw * 0.75, ay - ah + 21 * k], [ax + aw / 2, ay - ah + 15 * k], [ax + aw * 0.25, ay - ah + 21 * k]], 'deeper', 1.9, 6),
      ...jars.map(([a, b, s, c]) => jar(a, b, s, c)),
      stands(ruth, 'paper'), veil(ruth, 'water', 1), ears(r), reach(ruth, -1, [[-2.6, -14.4], [-7.2, -9.4], [-4.2, -7.4]], 2), thread(r([[-6.4, -11.2], [-4.6, -10.4], [-2.6, -11]]), { w: w * 1.1, taper: 0 }), reach(ruth, -1, [[2.8, -14.4], [4.2, -9.6], [6.6, -8.8]]),
      // The water falls from the lip of the jar into the bowl.
      lit(soft([[lip[0] - 4 * k, lip[1]], [bowl[0] - 2.4 * k, bowl[1] - 1.6 * u], [bowl[0] + 2.8 * k, bowl[1] - 1.6 * u], [lip[0] + 2 * k, lip[1] - 2 * k]], 'paper', 1.3, 5)), soft(move([[-3.4, -2.2], [-2.4, 0.4], [0, 1.2], [2.4, 0.4], [3.4, -2.2], [0, -1.6]], ...bowl, u), 'ochre', 1.8, 5),
      reach(man, 1, [[2.4, -15.4], [6, -18.4], [9.4, -20.4]], 2), stands(man, 'deeper'), wound(man, 'paper', 0.4), soft(tipped([[-7, 0], [-14, -11], [-14.6, -22], [-8, -31], [-6, -35], [-8.6, -40], [8.6, -40], [6, -35], [8, -31], [14.6, -22], [14, -11], [7, 0]]), 'water', 1.9, 5), reach(man, 1, [[2.6, -14.6], [6.2, -12.6], [9.8, -14.4]], 2.2)].join(''); };
  return {
    ref: 'Ruth 2:9',
    wide: draw(WIDE_X, [[-130, 134], [-20, 112], [90, 128], [220, 104], [340, 124], [520, 106]], [[-130, 162], [100, 156], [300, 162], [520, 154]], [[-130, 212], [100, 206], [300, 212], [520, 204]], 289, [[4, 212, 122, 128], 24], [[34, 236, 1.25, 'water'], [78, 240, 1.35, 'ochre']], [158, 274, 134], [284, 274, 132], [[348, 228, 0.95], [388, 238, 1.1]], [326, 46, 20], 1, 4),
    tall: draw(TALL_X, [[-150, 336], [-20, 300], [90, 326], [220, 284], [340, 316], [600, 288]], [[-150, 390], [100, 380], [300, 388], [600, 378]], [[-150, 500], [100, 490], [300, 498], [600, 488]], 689, [[14, 500, 176, 230], 36], [[56, 534, 1.8, 'water'], [122, 540, 2, 'ochre']], [142, 656, 208], [338, 658, 204], [[250, 516, 1.3], [424, 536, 1.7]], [336, 150, 32], 1.6, 6.2),
  };
};

// ---------- Psalm 55:6, "wings like a dove": a white dove flies out over wide open country with hills, a brook and a few trees; the thread is the edge of the farthest hills in the first light ----------
const wingsLikeADove = (): Opening => {
  const draw = (X: Pair, ridge: P[], lands: [string, P[]][], bottom: number, brook: [P[], P[]], trees: Spot[], stones: Spot[], bird: Spot, deg: number, grass: Pair[], k: number, w: number) => { const p = thing(bird, deg);
    const feathers = (tips: P[], root: P) => folds(tips.map(([a, b]) => p([[a, b], [a + (root[0] - a) * 0.42, b + (root[1] - b) * 0.46]])), 1.5 * k);
    return [flat('water', ...X, -140, ridge[0][1] + 40), flat('glow', ...X, ridge[1][1] - 34 * k, ridge[0][1] + 40), shape('wash deep', [...curve(ridge, false, 6), [X[1], bottom - 20 * k], [X[0], bottom - 20 * k]], false), thread(ridge, { w, taper: 0 }), ...lands.slice(0, 2).map(([c, o]) => far(c, o, bottom)), path('water', ...brook), ...trees.map((o) => tree(...o)), ...lands.slice(2).map(([c, o]) => far(c, o, bottom)), ...stones.map(([x, y, s]) => rock(x, y, s)), tufts(grass, k),
      lit([soft(p([[10, -6], [16, -26], [34, -52], [56, -68], [58, -56], [52, -40], [42, -22], [28, -6]]), 'shade', 1.9, 6), feathers([[56, -62], [53, -46], [46, -30]], [18, -6]),
      soft(p([[-22, 2], [-48, -4], [-70, -10], [-74, -2], [-72, 8], [-64, 14], [-44, 12], [-20, 12]]), 'shade', 1.9, 6), folds([p([[-70, -4], [-46, 2]]), p([[-68, 8], [-44, 7]])], 1.5 * k),
      soft(p([[-30, 2], [-14, -8], [8, -11], [26, -12], [36, -17], [46, -17], [53, -10], [51, -2], [42, 5], [26, 13], [4, 17], [-16, 13]]), 'paper', 2, 5), soft(p([...corner(52, -11), ...corner(63, -5), ...corner(52, -4)]), 'ochre', 1.4, 5), blot(p(ring(46, -10, 2.1, 2.1, 7))),
      soft(p([[18, -4], [12, -24], [-8, -52], [-34, -78], [-44, -80], [-46, -68], [-44, -52], [-38, -36], [-28, -18], [-12, 2], [6, 6]]), 'paper', 2, 6), feathers([[-43, -72], [-44, -58], [-40, -42], [-32, -26]], [10, -2]), folds([p([[-16, -30], [-10, -14], [2, -4]])], 1.5 * k)].join(''))].join(''); };
  return {
    ref: 'Psalm 55:6',
    wide: draw(WIDE_X, [[-130, 170], [-30, 150], [70, 164], [180, 142], [290, 160], [400, 140], [520, 158]], [['water', [[-130, 188], [60, 178], [220, 188], [380, 176], [520, 186]]], ['glow', [[-130, 212], [90, 204], [270, 212], [520, 202]]], ['ochre', [[-130, 252], [80, 262], [240, 268], [520, 246]]]], 289, [[[300, 206], [250, 226], [286, 240], [268, 264]], [[312, 206], [270, 226], [312, 240], [304, 264]]], [[60, 224, 0.42], [96, 230, 0.5], [352, 222, 0.42]], [[40, 268, 0.9], [360, 266, 1.1]], [186, 106, 1.14], -8, [[80, 278], [330, 282]], 1, 4),
    tall: draw(TALL_X, [[-150, 432], [-30, 396], [80, 420], [200, 384], [310, 412], [430, 380], [600, 408]], [['water', [[-150, 464], [60, 448], [240, 462], [400, 444], [600, 460]]], ['glow', [[-150, 510], [90, 496], [290, 508], [600, 492]]], ['ochre', [[-150, 604], [80, 622], [260, 632], [600, 598]]]], 689, [[[336, 498], [270, 540], [320, 580], [290, 636]], [[356, 498], [300, 540], [362, 582], [340, 636]]], [[70, 534, 0.75], [126, 546, 0.9], [404, 532, 0.76]], [[56, 640, 1.6], [400, 636, 1.9]], [216, 236, 2.3], -14, [[110, 660], [352, 672]], 1.6, 6.4),
  };
};

// ---------- 2 Timothy 1:16-17: Onesiphorus is in Rome and looks for Paul; in the evening he stands with a lamp in a narrow street and asks, and a woman at an upper window points him on; the thread is the washing line between the houses ----------
const heAsksTheWay = (): Opening => {
  const draw = (X: Pair, foot: number, bottom: number, left: Pair, right: Pair, back: Frame, low: number, windows: [Frame, boolean][], doors: Frame[], at: [Frame, At], [p, q]: [P, P], cloths: [number, number, string][], man: At, stars: number, k: number, w: number) => { const m = on(man); const [win, woman] = at; const sag = (t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + Math.sin(t * Math.PI) * 14 * k]; const hand = m([[9.6, -13.6]])[0];
    return [flat('deep', ...X, -140, foot + 10), sky(left[0], right[0], back[1] - back[3] - 10 * k, stars, k, () => false), house(...back, 'water'), house(back[0] + back[2] * 0.5, back[1], back[2] * 0.7, back[3] * 0.72, 'shade'),
      // The street runs back between the two rows of houses.
      shape('wash glow', [[left[1], low], [right[1], low], [right[0] + 80 * k, bottom], [left[0] - 80 * k, bottom]], false), shape('wash ochre', [[X[0], -140], [left[0], -140], [left[0], foot], [X[0], foot + 60 * k]], false), shape('wash shade', [[left[0], -140], [left[1], -40], [left[1], low], [left[0], foot]], false), shape('wash ochre', [[X[1], -140], [right[0], -140], [right[0], foot], [X[1], foot + 60 * k]], false), shape('wash shade', [[right[0], -140], [right[1], -40], [right[1], low], [right[0], foot]], false),
      field('glow', [[X[0], foot], [left[0], foot], [right[0], foot], [X[1], foot]], bottom), line([[left[0], -140], [left[0], foot], [X[0], foot]], 2 * k), line([[right[0], -140], [right[0], foot], [X[1], foot]], 2 * k), line([[left[1], -40], [left[1], low], [left[0], foot]], 1.6 * k), line([[right[1], -40], [right[1], low], [right[0], foot]], 1.6 * k),
      folds([[0.3, 0.2], [0.62, 0.5], [0.4, 0.78], [0.76, 0.9]].map(([a, b]): P[] => [[X[0] + 134 * k + a * (left[0] - 10 * k), foot * b], [X[0] + 134 * k + a * (left[0] - 10 * k) + 16 * k, foot * b + 0.6]]), 1.5 * k), ...doors.map((o) => slab(box(...o), 'shade', 1.9)), ...windows.map(([o, on2]) => (on2 ? lit(slab(box(...o), 'paper', 1.8)) : slab(box(...o), 'deeper', 1.8))),
      lit(slab(box(...win), 'paper', 2)), stands(woman, 'water'), veil(woman, 'glow', 1), reach(woman, -1, [[2.6, -14.6], [7, -13.6], [12, -16]], 2.3), ...['paper', 'ochre'].map((c) => shape(`wash ${c}`, box(win[0] - 5 * k, win[1] + 60 * k, win[2] + 10 * k, 59 * k), false)), slab(box(win[0] - 6 * k, win[1] + 7 * k, win[2] + 12 * k, 8 * k), 'glow', 1.8),
      ...cloths.map(([t, len, c]) => { const [a, b] = [sag(t), sag(t + 0.16)]; return soft([...corner(...a), ...corner(...b), ...corner(b[0] - 1, b[1] + len), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + len + 3 * k], ...corner(a[0] + 2, a[1] + len)], c, 1.7, 6); }), thread([0, 0.25, 0.5, 0.75, 1].map(sag), { w, taper: 0 }),
      strides(man, 1, 'deeper', 0.4), wound(man, 'glow', 0.4), reach(man, -1, [[2.8, -14.4], [4.8, -11], [2, -9]]), lamp(hand[0] - 2 * k, hand[1] - 2 * k, 0.74 * k, 'ochre'), reach(man, 1, [[2.6, -14.4], [6, -11.4], [9.6, -13]])].join(''); };
  return {
    ref: '2 Timothy 1:16-17',
    wide: draw(WIDE_X, 236, 289, [104, 142], [286, 250], [146, 200, 74, 96], 200, [[[26, 86, 28, 38], true], [[320, 210, 34, 44], false]], [[34, 236, 40, 82]], [[308, 106, 52, 62], [336, 118, 78]], [[104, 40], [286, 32]], [[0.14, 30, 'paper'], [0.36, 40, 'water'], [0.62, 28, 'glow']], [180, 270, 134], 22, 1, 4),
    tall: draw(TALL_X, 560, 689, [112, 164], [326, 282], [168, 470, 90, 210], 470, [[[24, 210, 48, 66], true], [[24, 380, 48, 66], false], [[362, 480, 56, 74], false]], [[20, 560, 66, 142]], [[348, 262, 82, 104], [392, 282, 130]], [[112, 130], [326, 112]], [[0.12, 54, 'paper'], [0.36, 70, 'water'], [0.64, 50, 'glow']], [206, 634, 212], 36, 1.6, 6.2),
  };
};

// ---------- Matthew 10:23, "flee into the next": in the morning two friends with bundles have left one town by its gate and walk on to another town, which lies in the sun on a hill with its gate open; the thread is the edge of the road from the one gate to the other ----------
const toTheNextTown = (): Opening => {
  const draw = (X: Pair, sunAt: Spot, hills: P[], hill: P[], land: P[], bottom: number, town: Spot, near: Frame, road: [P[], P[]], trees: Spot[], pair: [At, At], grass: Pair[], k: number, w: number) => { const t = thing(town); const [gx, gy, gw, gh] = near; const at = (o: Frame) => box(...t([[o[0], o[1]]])[0], o[2] * town[2], o[3] * town[2]);
    const arch = (x: number, y: number, r: number, h: number): P[] => [[x - r, y], [x - r, y - h], ...Array.from({ length: 9 }, (_, i): P => { const a = Math.PI + (i / 8) * Math.PI; return [x + Math.cos(a) * r, y - h + Math.sin(a) * r]; }), [x + r, y]]; const gate = arch(gx + gw * 0.6, gy, gw * 0.24, gh * 0.42);
    const pack = (a: At, cls: string) => { const p = on(a); return soft(p([[-3.4, -8.6], [-8, -8.4], [-9.6, -12], [-8, -16], [-4.2, -16.4], [-2.6, -12.4]]), cls, 1.9, 5) + folds([p([[-8.4, -13.6], [-3.2, -13.2]]), p([[-8.2, -10.6], [-3.4, -10.4]])], 1.6 * k); };
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...sunAt), far('water', hills, bottom), far('ochre', hill, bottom),
      // The other town: houses behind a wall, and light in the open gate.
      ...([[-62, -20, 34, 40, 'glow'], [-30, -20, 30, 58, 'paper'], [4, -20, 34, 46, 'ochre'], [36, -20, 28, 34, 'paper']] as [number, number, number, number, string][]).map(([a, b, c, d, cls]) => slab(at([a, b, c, d]), cls, 1.7)), ...[[-50, -44], [-20, -58], [16, -48]].map(([a, b]) => slab(at([a, b, 7, 10]), 'deeper', 1.2)), slab(at([-76, 0, 152, 30]), 'glow', 1.9), slab(at([-24, 0, 48, 46]), 'ochre', 1.9), lit(shape('wash paper', arch(...t([[0, 0]])[0], 12 * town[2], 20 * town[2]), false)), ink(arch(...t([[0, 0]])[0], 12 * town[2], 20 * town[2]), { w: 1.9, taper: 0 }),
      far('glow', land, bottom), path('paper', ...road), thread(road[0], { w, taper: 0.15 }), ...trees.map((o) => tree(...o)),
      slab(box(gx - gw, gy, gw * 1.1, gh * 0.8), 'shade', 2), slab(box(gx, gy, gw, gh), 'shade', 2), ...[0.06, 0.4, 0.74].map((q) => slab(box(gx + gw * q, gy - gh + 1, gw * 0.2, 13 * k), 'shade', 1.9)), shape('wash glow', gate, false), ink(gate, { w: 2, taper: 0 }), folds([[0.1, 0.24], [0.72, 0.8], [0.12, 0.56], [0.3, 0.86]].map(([a, b]): P[] => [[gx + gw * a, gy - gh * b], [gx + gw * a + 14 * k, gy - gh * b + 0.6]]), 1.6 * k),
      ...pair.map((a, i) => strides(a, 1, i ? 'ochre' : 'water') + pack(a, i ? 'deeper' : 'glow') + wound(a, i ? 'paper' : 'deeper', 1) + reach(a, 1, i ? [[2.4, -14], [5, -11.4], [8.2, -12.4]] : [[2.6, -14.4], [7, -14.8], [11, -17.4]])), tufts(grass, k)].join(''); };
  return {
    ref: 'Matthew 10:23',
    wide: draw(WIDE_X, [212, 52, 20], [[-130, 142], [-20, 122], [90, 138], [210, 116], [340, 134], [520, 118]], [[-130, 200], [120, 192], [210, 150], [270, 112], [344, 110], [420, 140], [520, 160]], [[-130, 226], [100, 214], [280, 200], [520, 214]], 289, [308, 116, 0.92], [-28, 252, 116, 156], [[[28, 254], [120, 238], [240, 212], [318, 180], [292, 150], [302, 118]], [[62, 292], [180, 264], [300, 226], [350, 184], [312, 150], [314, 118]]], [[372, 214, 0.55]], [[190, 268, 100], [140, 274, 100]], [[330, 262], [262, 284]], 1, 4),
    tall: draw(TALL_X, [120, 130, 32], [[-150, 330], [-20, 296], [90, 322], [210, 286], [340, 312], [600, 290]], [[-150, 450], [100, 436], [200, 372], [270, 296], [380, 292], [460, 340], [600, 370]], [[-150, 520], [100, 496], [290, 466], [600, 490]], 689, [326, 302, 1.45], [-40, 596, 160, 290], [[[36, 598], [150, 560], [290, 500], [370, 432], [304, 370], [318, 304]], [[88, 700], [250, 636], [390, 540], [424, 440], [334, 368], [336, 304]]], [[420, 520, 0.95]], [[268, 622, 164], [184, 640, 164]], [[400, 610], [360, 680]], 1.6, 6.2),
  };
};

// ---------- 1 Peter 2:7: a large pale stone stands at the corner where two walls of a new house meet, and the other stones are laid out from it; a builder kneels beside it with a hand on it; the thread is the cord stretched along the walls from that corner ----------
const stoneAtTheCorner = (): Opening => {
  const draw = (X: Pair, hills: P[], ground: P[], bottom: number, [cx, cy, s]: Spot, trees: Spot[], builder: At, tools: Spot, loose: Spot[], grass: Pair[], k: number, w: number) => {
    // a runs back to the right, b runs back to the left, z goes up.
    const at = (a: number, b: number, z: number): P => [cx + (a - b) * 0.94 * s, cy - ((a + b) * 0.26 + z) * s];
    const block = (a0: number, a1: number, b0: number, b1: number, z0: number, z1: number, cls: [string, string, string], w2 = 1.8) => slab([at(a0, b0, z1), at(a1, b0, z1), at(a1, b1, z1), at(a0, b1, z1)], cls[0], w2) + slab([at(a0, b0, z0), at(a1, b0, z0), at(a1, b0, z1), at(a0, b0, z1)], cls[1], w2) + slab([at(a0, b0, z0), at(a0, b1, z0), at(a0, b1, z1), at(a0, b0, z1)], cls[2], w2);
    const plain: [string, string, string] = ['glow', 'ochre', 'shade']; const D = 34; const H = 27; const big = 78;
    const courses = [0, 1].flatMap((r) => { const cut = r ? [big - 14, big + 28, big + 74] : [big, big + 50, big + 98, big + 150]; return cut.slice(0, -1).map((c, i): [number, number, number] => [c, cut[i + 1], r]).reverse(); });
    const t = thing(tools); const peg = 54;
    return [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, bottom), ...trees.map((o) => tree(...o)), far('glow', ground, bottom), ...loose.map(([x, y, q]) => slab(box(x, y, 44 * q, 22 * q), 'shade', 1.8)),
      ...courses.filter(([, , r]) => !r).map(([p, q, r]) => block(p, q, 0, D, r * H, (r + 1) * H, plain) + block(0, D, p, q, r * H, (r + 1) * H, plain)), ...courses.filter(([p, , r]) => r && p > big - 20).map(([p, q, r]) => block(Math.max(p, big), q, 0, D, r * H, (r + 1) * H, plain) + block(0, D, Math.max(p, big), q, r * H, (r + 1) * H, plain)),
      // The next course lies across the corner stone: it carries the wall.
      lit(block(0, big, 0, big, 0, peg, ['paper', 'paper', 'paper'], 2.6)), folds([[at(12, 0, 42), at(24, 0, 43)], [at(40, 0, 14), at(54, 0, 15)], [at(50, 0, 40), at(60, 0, 41)], [at(0, 20, 14), at(0, 32, 15)], [at(0, 40, 40), at(0, 52, 39)]], 1.5 * k),
      ...[[96, 150], [48, 96]].map(([p, q]) => block(0, D, p, q, peg, peg + H * 0.9, plain)), ...[[104, 160], [52, 104]].map(([p, q]) => block(p, q, 0, D, peg, peg + H * 0.9, plain)), block(0, 52, 0, 48, peg, peg + H * 0.9, plain),
      thread([at(230, -13, 3), at(-13, -13, 3)], { w, taper: 0 }), thread([at(-13, -13, 3), at(-13, 230, 3)], { w, taper: 0 }), limb([at(-13, -13, -7), at(-13, -13, 13)], 6 * k, 5 * k, 'shade', 1.6),
      rests(builder, 1, 'water'), wound(builder, 'ochre', 0.6, 5), reach(builder, 1, [[4, -10], [7, -11], [10.8, -12.4]], 2.2), limb(on(builder)([[1, -9.6], [5, -10.4], [8.4, -11.6]]), 3.6 * builder[2] / 24, 3 * builder[2] / 24, 'water', 1.9),
      limb(t([[-26, 0], [22, -8]]), 5 * tools[2], 5 * tools[2], 'ochre', 1.6), soft(t([...corner(14, -22), ...corner(30, -25), ...corner(34, 7), ...corner(18, 9)]), 'shade', 1.8, 5), tufts(grass, k)].join(''); };
  return {
    ref: '1 Peter 2:7',
    wide: draw(WIDE_X, [[-130, 122], [-20, 98], [90, 116], [220, 88], [340, 110], [520, 92]], [[-130, 158], [100, 152], [300, 158], [520, 150]], 289, [226, 262, 1.1], [[36, 160, 0.55], [330, 160, 0.5]], [122, 280, 112], [340, 276, 0.9], [[20, 262, 0.9]], [[24, 274], [262, 286]], 1, 4),
    tall: draw(TALL_X, [[-150, 306], [-20, 264], [90, 294], [220, 250], [340, 284], [600, 254]], [[-150, 380], [100, 370], [300, 378], [600, 368]], 689, [262, 594, 1.62], [[60, 382, 1.2], [396, 380, 1]], [106, 652, 180], [350, 664, 1.5], [], [[200, 668], [420, 676]], 1.6, 6.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/34-loving-your-neighbour': toTheInn,
  'new/43-friendship': edgeOfTheWood,
  'new/49-hospitality': underTheOak,
  'new/55-loneliness': theyWalkTogether,
  'new/81-far-from-home': waterForRuth,
  'new/84-betrayed': wingsLikeADove,
  'new/100-encouraging-one-another': heAsksTheWay,
  'new/124-when-mocked-for-faith': toTheNextTown,
  'new/145-when-rejected': stoneAtTheCorner,
};
/** The pictures of the unit "living-people" for new believers, by lesson id. */
export const NEW_FRIENDS = slimmed(DRAWN);

// The opening pictures of the path for new believers (new), unit "church", second part. The rules are at the top of openings.ts.
// God and Jesus are not drawn. Some readers have been hurt in a church: no picture blames or frightens anyone, none says that
// people must stay or be friends again, and none answers a question of its lesson.
import { nib, type P } from './pen.ts';
import { box, corner, ink, line, move, ring, n1, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { face, far, folds, on, palm, reach, rock, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, flame, house, lamp, rests, sits, sky, veil, wound } from './openings22.ts';
import { chest, jar, rest } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** Points on a thing that stands on (x, y). */
const thing = ([x, y, s]: Spot) => (o: P[]) => move(o, x, y, s);
/** Somebody who kneels upright on the ground; the head is a little forward. */
const kneels = (a: At, dir: Side, cls: string) => { const put = on(a, dir); return soft(put([[-9.4, 0], [-9.6, -3], [-5.8, -6.4], [-5, -12], [-1.8, -16.4], [2.4, -15.8], [4.4, -10.4], [4.6, -4], [6, 0]]), cls, 2, 6) + folds([put([[-4.4, -6.4], [1.6, -4.6]]), put([[2.4, -8], [2.8, -1]])], 1.3) + face(a, 3 * dir, -19); };
/** A head cloth for somebody who kneels. */
const kneelVeil = (a: At, dir: Side, cls: string) => veil(a, cls, dir === 1 ? -1 : 1, 3 * dir, -19.2);
const kneelWound = (a: At, dir: Side, cls: string) => wound(a, cls, 3 * dir, 1.6);
/** A white beard on somebody whose head is at u. */
const beard = (a: At, dir: Side, u: number) => lit(soft(on(a, dir)([[u - 2.2, -19.6], [u + 0.2, -18.9], [u + 2.8, -19.8], [u + 2.9, -17], [u + 1.4, -14], [u - 0.6, -15.4], [u - 2, -17.4]]), 'paper', 1.5, 4));
/** A bag on the back, and its strap in the colour of the thread. */
const bag = (a: At, dir: Side, cls: string, w: number) => { const put = on(a, dir); return soft(put([[-9.4, -8.4], [-9.8, -12.4], [-7.6, -15.6], [-3.6, -15.4], [-2.4, -11.6], [-3.4, -8.2]]), cls, 1.8, 6) + thread(put([[-6.4, -15.4], [-2.6, -16.6], [0.8, -13.4], [2.6, -9.4]]), { w, taper: 0.1 }); };
/** An arm that lies on light paper: at night it is light too, so it gets a dark edge. */
const over = (a: At, dir: Side, pts: P[]) => lit(reach(a, dir, pts, 2.45)) + reach(a, dir, pts, 1.9);
/** A walking stick in the hand. */
const stick = (a: At, dir: Side) => strokes([on(a, dir)([[7.4, -16], [8.4, 0]])], Math.max(2.2, a[2] / 46)) + reach(a, dir, [[2.8, -14.4], [5, -10.6], [7.7, -12]], 2.1);

/** One of many: like stands(), with fewer points, so that the page stays small. */
const one = (o: At, robe: string, cloth: string, kind: number, plain = false) => { const put = on(o); const [x, y] = put([[0.2, -20.6]])[0]; const q = o[2] / 8;
  return soft(put([[-4.8, 0], [-4.2, -8], [-3.5, -15], [-1.4, -17.5], [1.6, -17.5], [3.5, -15], [4.2, -8], [5, 0], [0, 0.8]]), robe, 1.9, Math.max(14, o[2] / 6)) + (plain ? '' : folds([put([[-1.6, -8], [-2.2, -1]]), put([[1.6, -8], [2.2, -1]])], 1.3)) + `<path class="ink" d="M${n1(x - q)} ${n1(y)}a${n1(q)} ${n1(q)} 0 1 0 ${n1(2 * q)} 0a${n1(q)} ${n1(q)} 0 1 0 ${n1(-2 * q)} 0z"/>`
    + (kind === 1 ? soft([[x + q * 0.7, y - q * 0.3], [x + q * 1.15, y - q * 0.2], [x + q * 1.45, y + q * 1.8], [x + q * 0.9, y + q * 1.9]], cloth, 1.6, 9) : '') + (kind ? soft(put([[-3.2, -20.8], [-3.6, -22.8], [-1.8, -24.8], [0.8, -25.2], [3.2, -24.2], [4, -22.4], [3.6, -20.8], [0.2, -21.8]]), cloth, 1.6, Math.max(10, o[2] / 12)) : ''); };

// ---------- Nehemiah 8: early in the day Ezra stands with the open scroll on a high platform of wood, six men beside him on one side and seven on the other, and the people stand below and listen; the thread is the painted edge of the platform ----------
const onThePlatform = (): Opening => {
  const draw = (X: Pair, wall: number, [a, b, deck, foot]: [number, number, number, number], ezra: At, beside: At[], people: [At, string, string, number][], bottom: number, k: number, w: number) => { const gap = 50 * k; const n = Math.ceil((X[1] - X[0]) / gap); const put = on(ezra);
    return [flat('day', ...X, -140, wall + 40 * k), slab([[X[0], deck], ...Array.from({ length: n }, (_, i): P[] => [[X[0] + i * gap, wall], [X[0] + i * gap, wall - 15 * k], [X[0] + (i + 0.56) * gap, wall - 15 * k], [X[0] + (i + 0.56) * gap, wall]]).flat(), [X[1], wall], [X[1], deck]], 'glow', 1.8),
      level('shade', X, foot - 14 * k, bottom), slab([[a, foot], [a, deck], [b, deck], [b, foot]], 'ochre', 2), folds(Array.from({ length: 8 }, (_, i): P[] => { const x = a + ((b - a) * (i + 1)) / 9; return [[x, deck + 11 * k], [x + 1, foot - 2]]; }), 1.5), slab([[a - 8 * k, deck + 9 * k], [a - 8 * k, deck - 2 * k], [b + 8 * k, deck - 2 * k], [b + 8 * k, deck + 9 * k]], 'paper', 1.9), thread([[a - 7 * k, deck + 4 * k], [(a + b) / 2, deck + 4.6 * k], [b + 7 * k, deck + 4 * k]], { w, taper: 0 }),
      ...beside.map((o, i) => `<g data-c="beside">${one(o, ['water', 'shade', 'deeper'][i % 3], i % 4 === 1 ? 'paper' : 'ochre', i % 2 ? 2 : 0, i < 7)}</g>`),
      stands(ezra, 'deeper'), wound(ezra, 'paper'), beard(ezra, 1, 0), lit(slab(put([[-8, -12.6], [8, -12.6], [8, -6.2], [-8, -6.2]]), 'paper', 1.8) + folds([-5.4, -1.8, 1.8, 5.4].map((u) => put([[u, -11.2], [u, -7.6]])), 1.5)), ...[-8.4, 8.4].map((u) => soft(put([...corner(u - 1, -14.2), ...corner(u + 1, -14.2), ...corner(u + 1, -4.6), ...corner(u - 1, -4.6)]), 'ochre', 1.6, 6)), ...([1, -1] as Side[]).map((d) => reach(ezra, d, [[2.8, -14.6], [6.2, -12.6], [8.4, -8.8]], 2)),
      ...people.map(([o, robe, cloth, kind], i) => one(o, robe, cloth, kind, i < 5))].join(''); };
  const line13 = (xs: number[], y: number, h: number, up: number): At[] => { const all = xs.map((x, i): At => [x, y - (i % 2 ? 0 : up), h - (i % 2 ? 0 : 3)]); return [...all.filter((_, i) => i % 2 === 0), ...all.filter((_, i) => i % 2)]; };
  return {
    ref: 'Nehemiah 8:4-5',
    wide: draw(WIDE_X, 62, [36, 354, 146, 224], [191, 146, 116], line13([42, 60, 78, 96, 114, 132, 250, 266, 282, 298, 314, 330, 346], 147, 72, 7), [[[-14, 274, 84], 'ochre', 'paper', 2], [[72, 272, 82], 'paper', 'ochre', 1], [[160, 273, 84], 'ochre', 'deeper', 2], [[246, 272, 82], 'glow', 'water', 1], [[336, 274, 84], 'water', 'paper', 2], [[30, 286, 88], 'water', 'glow', 1], [[116, 287, 92], 'deeper', 'glow', 2], [[204, 287, 88], 'water', 'paper', 1], [[242, 288, 54], 'ochre', '', 0], [[292, 287, 90], 'shade', 'ochre', 2], [[380, 286, 86], 'ochre', 'paper', 1]], 292, 1, 4),
    tall: draw(TALL_X, 216, [30, 420, 384, 536], [220, 384, 196], line13([42, 64, 86, 108, 130, 152, 290, 310, 330, 350, 370, 390, 410], 386, 112, 12), [[[-30, 648, 150], 'ochre', 'paper', 2], [[76, 646, 148], 'paper', 'ochre', 1], [[186, 648, 152], 'ochre', 'deeper', 2], [[296, 646, 148], 'glow', 'water', 1], [[404, 648, 152], 'water', 'paper', 2], [[22, 680, 160], 'water', 'glow', 1], [[130, 682, 166], 'deeper', 'glow', 2], [[238, 681, 160], 'water', 'paper', 1], [[292, 684, 98], 'ochre', '', 0], [[354, 682, 164], 'shade', 'ochre', 2], [[462, 680, 158], 'ochre', 'paper', 1]], 692, 1.6, 5.6),
  };
};

// ---------- Exodus 15: on the shore of the sea Miriam lifts her tambourine and dances, and the women follow her with theirs; the thread is her sash, which flies behind her ----------
const withTambourines = (): Opening => {
  const drum = (a: At, dir: Side, u: number, v: number, r: number) => { const [x, y] = on(a, dir)([[u, v]])[0]; const q = (r * a[2]) / 24; return soft(ring(x, y, q, q, 14), 'ochre', 2, 5) + lit(shape('wash paper', ring(x, y, q * 0.76, q * 0.76, 14)) + ink(ring(x, y, q * 0.76, q * 0.76, 14), { w: 1.4, closed: true, step: 5 })); };
  const follows = (a: At, dir: Side, robe: string, cloth: string) => strides(a, dir, robe, 1.4, 1.4) + veil(a, cloth, dir === 1 ? -1 : 1, 1.4 * dir) + drum(a, dir, 7.8, -14.6, 4) + reach(a, dir, [[2.6, -13.6], [4.6, -9.6], [6.6, -11.4]], 2) + reach(a, dir, [[2.2, -15], [4.6, -15.4], [6.4, -15.8]], 1.9);
  const draw = (X: Pair, hills: P[], sea: number, shore: P[], bottom: number, waves: P[], miriam: At, others: [At, Side, string, string][], stones: Spot[], k: number, w: number) => { const put = on(miriam, 1);
    return [flat('day', ...X, -140, sea + 4), far('glow', hills, sea + 6), far('deeper', [[X[0], sea], [195, sea + 0.8], [X[1], sea]], bottom), folds(waves.map(([x, y]): P[] => [[x, y], [x + 8 * k, y - 3 * k], [x + 16 * k, y], [x + 24 * k, y - 3 * k], [x + 32 * k, y]]), 1.6 * k), far('ochre', shore, bottom), ...stones.map((o) => rock(...o)),
      ...others.map((o) => follows(...o)),
      thread(put([[-2.8, -9.4], [-6, -8.2], [-8.4, -10], [-10.6, -8.8]]), { w, taper: 0.2 }), thread(put([[-2.8, -9], [-5.4, -6.4], [-7.6, -7], [-9.8, -5.2]]), { w: w * 0.9, taper: 0.2 }),
      strides(miriam, 1, 'water', 1.2, 2), thread(put([[-3.9, -9.6], [0, -8.8], [4, -9.8]]), { w, taper: 0 }), veil(miriam, 'paper', -1, 1.2), reach(miriam, -1, [[2.8, -14.4], [6.6, -13], [9.6, -16.4]], 2.1), drum(miriam, 1, 7.6, -26, 4.8), reach(miriam, 1, [[2.8, -14.6], [6.4, -16.6], [6.8, -21.4]], 2.1)].join(''); };
  return {
    ref: 'Exodus 15:20',
    wide: draw(WIDE_X, [[-130, 92], [-10, 78], [110, 90], [250, 70], [380, 86], [520, 74]], 100, [[-130, 206], [60, 196], [200, 204], [520, 192]], 289, [[8, 124], [100, 140], [214, 122], [316, 138], [36, 162], [270, 168], [352, 176]], [232, 274, 160], [[[106, 244, 110], 1, 'paper', 'ochre'], [[42, 272, 124], 1, 'glow', 'deeper'], [[348, 268, 124], -1, 'glow', 'paper']], [[92, 282, 0.8], [292, 284, 0.6]], 1, 4.4),
    tall: draw(TALL_X, [[-150, 262], [-10, 230], [130, 254], [280, 216], [420, 244], [600, 224]], 270, [[-150, 494], [60, 474], [240, 488], [600, 466]], 689, [[20, 320], [150, 350], [290, 314], [380, 372], [46, 420], [250, 414], [350, 448]], [244, 654, 252], [[[62, 536, 164], 1, 'paper', 'ochre'], [[52, 672, 200], 1, 'glow', 'deeper'], [[396, 640, 198], -1, 'glow', 'paper']], [[136, 676, 1.3], [330, 678, 1]], 1.6, 6.4),
  };
};

// ---------- John 13:14, "wash one another's feet": an old woman sits in a house with her feet in a basin of water, and a younger woman kneels before her with a towel; the thread is woven into the towel ----------
const basinAndTowel = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, door: [number, number, number, number], old: At, woman: At, jug: Spot, shoes: Spot, staff: [P, P], k: number, w: number) => { const put = on(old, -1); const s = old[2] / 24; const [bx, by] = put([[8.6, 0]])[0]; const bowl = thing([bx, by + 2.4 * s, s]); const [tx, ty] = on(woman, 1)([[8.2, -10.6]])[0]; const towel = thing([tx, ty, woman[2] / 24]);
    return [flat('water', ...X, -140, floor + 4), level('ochre', X, floor, bottom),
      shape('wash day', box(...door), false), shape('wash glow', [[door[0], door[1] - door[3] * 0.36], [door[0] + door[2] * 0.5, door[1] - door[3] * 0.42], [door[0] + door[2], door[1] - door[3] * 0.34], [door[0] + door[2], door[1]], [door[0], door[1]]], false), folds([[[door[0], door[1] - door[3] * 0.36], [door[0] + door[2] * 0.5, door[1] - door[3] * 0.42], [door[0] + door[2], door[1] - door[3] * 0.34]]], 1.5), line([[door[0], door[1]], [door[0], door[1] - door[3]], [door[0] + door[2], door[1] - door[3]], [door[0] + door[2], door[1]]], 3 * k), slab(box(door[0] - 8 * k, door[1] - door[3], door[2] + 16 * k, 10 * k), 'paper', 1.9),
      strokes([staff], 3.2 * k), jar(...jug, 'deeper'),
      // The stool, the old woman on it, and her bare feet in the basin.
      slab(put([[-6, 0], [-5.4, -6.4], [5, -6.4], [5.4, 0]]), 'shade', 2), soft(bowl([[-7.4, -5], [7.4, -5], [5.4, -0.6], [2.4, 0.4], [-2.4, 0.4], [-5.4, -0.6]]), 'paper', 2, 6), soft(ring(bx, by - 2.6 * s, 7.4 * s, 1.9 * s, 14), 'deeper', 1.9, 6),
      ink(put([[6.6, -7], [7, -4], [6.8, -1.6]]), { w: 1.9 * s, taper: 0.05 }), ink(put([[9, -7], [9.8, -4], [10, -1.8]]), { w: 1.9 * s, taper: 0.05 }), folds([bowl([[-4, -3.5], [-1.2, -3.2], [0.6, -3.7]]), bowl([[1.4, -3], [3.6, -3.4]])], 1.6),
      soft(put([[-4.8, -5.4], [-4.7, -12], [-3.4, -16.4], [-0.6, -17.8], [2.4, -16.4], [3.6, -11.6], [9, -10.2], [11, -7.4], [10.4, -5.4], [6, -5.4], [2, -4.8], [-2, -4.6]]), 'glow', 2, 6), folds([put([[3.2, -10.6], [-0.4, -7.6]]), put([[7.4, -8.6], [7.6, -6.4]])], 1.3), face(old, -0.7, -20.8), soft(put([[-5, -10.6], [-4.6, -14.6], [-2, -18.2], [1.4, -18], [3.6, -14], [3.4, -10.8], [0.6, -13.4], [-2.4, -10.4]]), 'shade', 1.9, 6), veil(old, 'paper', 1, -0.7), reach(old, -1, [[2.6, -13.4], [4, -11], [7, -10.4]], 2.1),
      kneels(woman, 1, 'deeper'), kneelVeil(woman, 1, 'glow'), reach(woman, 1, [[2.4, -13.6], [5, -10.4], [9.6, -8]], 2.1),
      lit(soft(towel([...corner(-3.6, -0.6), [0, -1.4], ...corner(3.6, -0.6), [3.8, 5], ...corner(3.4, 10), [0, 9.4], ...corner(-3.4, 10.2), [-3.7, 5]]), 'paper', 1.9, 5) + folds([towel([[-1.2, 0.6], [-1.4, 5.4]]), towel([[1.4, 0.4], [1.6, 5]])], 1.3)), thread(towel([[-3.5, 7.6], [0, 7], [3.5, 7.5]]), { w, taper: 0 }), reach(woman, 1, [[2.4, -14.4], [5.4, -12.4], [8.6, -11.2]], 2.1),
      ...[-11, 11].map((u) => soft(move([[-7, 0], [-8, -9], [-6, -18], [0, -21], [6, -18], [7, -9], [6, 0], [0, 3]], shoes[0] + u * shoes[2], shoes[1], shoes[2]), 'shade', 1.8, 5) + folds([move([[-6, -8], [0, -14], [6, -8]], shoes[0] + u * shoes[2], shoes[1], shoes[2]), move([[0, -14], [0, -20]], shoes[0] + u * shoes[2], shoes[1], shoes[2])], 1.8))].join(''); };
  return {
    ref: 'John 13:14',
    wide: draw(WIDE_X, 186, 289, [28, 186, 62, 128], [286, 262, 176], [122, 268, 168], [36, 272, 1.36], [350, 278, 0.9], [[346, 262], [352, 78]], 1, 4.6),
    tall: draw(TALL_X, 424, 689, [40, 424, 104, 230], [334, 622, 270], [118, 634, 246], [54, 520, 1.9], [396, 668, 1.4], [[424, 610], [432, 330]], 1.6, 6.6),
  };
};

// ---------- Acts 17: in a street of Athens smoke rises from the altars, and Paul and a man of the city stand and talk with each other; to one side is an altar without fire; the thread is the painted band round that altar ----------
const amongTheAltars = (): Opening => {
  const altar = (p: Spot, cls: string, fire: boolean) => { const put = thing(p); return slab(put([[-23, 0], [-23, -7], [-18, -9], [-18, -45], [-24, -49], [-24, -58], [24, -58], [24, -49], [18, -45], [18, -9], [23, -7], [23, 0]]), cls, 1.9) + folds([put([[-17, -45], [17, -45]]), put([[-17, -9], [17, -9]])], 1.5) + (fire ? soft(put([[-9, -58], [-7, -66], [-3, -62], [0, -74], [4, -63], [8, -67], [9, -58]]), 'ochre', 1.6, 4) + ink(put([[-1, -79], [4, -92], [-3, -108], [3, -124], [9, -136]]), 1.7) + ink(put([[7, -74], [11, -86], [6, -99], [12, -113]]), 1.5) : ''); };
  const temple = (p: Spot) => { const put = thing(p); return slab(put([[-52, 0], [-52, -5], [52, -5], [52, 0]]), 'paper', 1.5) + Array.from({ length: 6 }, (_, i) => slab(put([[-46 + i * 17, -5], [-46 + i * 17, -34], [-39 + i * 17, -34], [-39 + i * 17, -5]]), 'paper', 1.4)).join('') + slab(put([[-50, -34], [-50, -41], [50, -41], [50, -34]]), 'paper', 1.5) + slab(put([[-54, -41], [0, -60], [54, -41]]), 'paper', 1.6); };
  const draw = (X: Pair, hill: P[], ground: number, bottom: number, top: Spot, trail: [P[], P[]], rear: Spot[], front: Spot, [paul, man]: [At, At], grass: [number, number][], k: number, w: number) => { const f = thing(front);
    return [flat('day', ...X, -140, ground + 4), far('water', hill, ground + 6), temple(top), level('ochre', X, ground, bottom), path('paper', ...trail), ...rear.map((o) => altar(o, 'glow', true)), tufts(grass, k),
      altar(front, 'shade', false), folds([[-12, -4], [2, 12]].flatMap(([a, b]) => [-20, -15].map((v) => f([[a, v], [b, v]]))), 1.5), thread(f([[-18, -34], [0, -33], [18, -34]]), { w, taper: 0 }),
      stands(paul, 'deeper', 0.4), soft(on(paul)([[-4, -14.4], [-1.2, -17.8], [1.8, -17.6], [4.2, -14], [3.4, -8.4], [0.6, -12.6], [-2, -13.4]]), 'shade', 1.7, 6), wound(paul, 'ochre', 0.7), beard(paul, 1, 0.4), rest(paul, -1), chest(paul, 1),
      stands(man, 'paper', 0.2), soft(on(man)([[-4.4, -13], [-1.6, -17.6], [1.4, -17.6], [3.4, -12], [4.6, -4.4], [0.6, -5.4], [-3.4, -9]]), 'glow', 1.8, 6), rest(man, 1), reach(man, -1, [[2.8, -14.4], [5.2, -11], [7.4, -13.4]], 2.1)].join(''); };
  return {
    ref: 'Acts 17:22-23',
    wide: draw(WIDE_X, [[-130, 146], [-20, 132], [50, 112], [92, 76], [214, 74], [262, 118], [380, 126], [520, 112]], 168, 289, [152, 75, 0.94], [[[-130, 236], [60, 226], [190, 196], [214, 168]], [[-130, 304], [180, 300], [262, 240], [244, 168]]], [[42, 206, 0.8], [282, 184, 0.62], [366, 186, 0.68]], [336, 274, 1.3], [[92, 276, 148], [206, 276, 150]], [[24, 274], [264, 262], [378, 226]], 1, 4.4),
    tall: draw(TALL_X, [[-150, 356], [-20, 330], [60, 290], [110, 232], [310, 228], [362, 296], [470, 312], [600, 290]], 402, 689, [210, 230, 1.5], [[[-150, 570], [60, 546], [210, 470], [230, 402]], [[-150, 720], [200, 714], [306, 560], [276, 402]]], [[60, 486, 1.3], [330, 440, 1], [418, 472, 1.2]], [384, 640, 1.7], [[84, 660, 222], [250, 660, 226]], [[30, 560], [316, 620], [420, 560]], 1.6, 6.2),
  };
};

// ---------- John 9: the man who was blind and used to beg stands among his neighbours and tells them himself, with a hand at his eyes; his stick, his bowl and his mat lie behind him on the ground; the thread is the border of the mat ----------
const heTellsItHimself = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], ground: number, bottom: number, mat: P[], hem: P[], bowl: Spot, cane: P[], man: At, [a, b, c, d]: [At, At, At, At], grass: [number, number][], k: number, w: number) => [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), ...homes.map((o) => house(...o)), ...homes.filter((_, i) => i !== 1).map(([x, y, p, q]) => slab(box(x + p * 0.56, y, p * 0.24, q * 0.5), 'deeper', 1.7)), level('ochre', X, ground, bottom), tufts(grass, k),
    slab(mat, 'glow', 1.9), thread(hem, { w, taper: 0 }), soft(move([[-20, -13], [20, -13], [14, -1], [6, 1], [-6, 1], [-14, -1]], ...bowl), 'shade', 1.9, 5), soft(ring(bowl[0], bowl[1] - 13 * bowl[2], 20 * bowl[2], 5 * bowl[2], 12), 'deep', 1.7, 5), ink(cane, { w: 5 * k, taper: 0.05 }),
    stands(c, 'deeper', -0.3), wound(c, 'paper', -0.2), stands(d, 'glow', -0.3), veil(d, 'deeper', 1, -0.3),
    stands(a, 'shade', -0.4), veil(a, 'ochre', 1, -0.4), rest(a, 1), chest(a, -1), stands(b, 'water', -0.4), wound(b, 'glow', -0.3), rest(b, 1), chest(b, -1),
    stands(man, 'ochre', 0.3), slab(on(man)([[-3, -5.6], [-0.2, -6], [0.1, -2.6], [-2.8, -2.2]]), 'shade', 1.6), strokes([[[-2.4, -6.6], [-2.2, -5]], [[-0.8, -6.8], [-0.7, -5.2]], [[-0.6, -4], [0.9, -4.1]], [[-1.4, -3.1], [-1.3, -1.6]]].map((o) => on(man)(o as P[])), 1.4 * k), wound(man, 'shade', 0.4), reach(man, -1, [[2.8, -14.4], [6.6, -12.4], [3.9, -19]], 2.1), reach(man, 1, [[2.8, -14.4], [4.8, -10.4], [7.6, -11.8]], 2.1)].join('');
  return {
    ref: 'John 9:8-11, 25',
    wide: draw(WIDE_X, [[-130, 118], [-20, 98], [90, 114], [220, 90], [350, 106], [520, 92]], [[-30, 186, 74, 72, 'glow'], [214, 186, 78, 92, 'shade'], [300, 186, 110, 70, 'paper']], 186, 289, [[22, 236], [98, 236], [92, 276], [2, 276]], [[4, 270], [50, 270.6], [92, 270]], [46, 256, 0.8], [[26, 286], [70, 283], [108, 281], [120, 275], [119, 266], [111, 264]], [156, 272, 158], [[340, 272, 144], [278, 276, 148], [308, 232, 120], [368, 244, 124]], [[118, 214], [18, 212]], 1, 4.4),
    tall: draw(TALL_X, [[-150, 320], [-20, 284], [90, 310], [220, 270], [350, 298], [600, 276]], [[-60, 440, 130, 128, 'glow'], [230, 440, 116, 170, 'shade'], [356, 440, 150, 122, 'paper']], 440, 689, [[14, 566], [122, 566], [112, 634], [-14, 634]], [[-11, 624], [50, 625], [113, 624]], [44, 604, 1.24], [[24, 672], [80, 668], [126, 665], [144, 655], [142, 641], [130, 638]], [162, 644, 232], [[402, 648, 212], [316, 660, 216], [350, 562, 172], [424, 570, 178]], [[130, 490], [24, 500], [232, 676]], 1.6, 6.2),
  };
};

// ---------- 1 Corinthians 3: in one field one person plants and another waters what stands there already; the thread is the cord between two pegs that keeps the row straight ----------
const onePlantsOneWaters = (): Opening => {
  const sprout = ([x, y, s]: Spot) => { const put = thing([x, y, s]); return strokes([put([[0, 1], [0.6, -8], [0, -15]])], 2.2 * Math.sqrt(s)) + soft(put([[0, -12], [-5, -19], [-13, -20], [-10, -13]]), 'deeper', 1.5, 4) + soft(put([[0, -13], [5, -22], [13, -23], [10, -15]]), 'deeper', 1.5, 4); };
  const draw = (X: Pair, hills: P[], field: P[], bottom: number, trees: Spot[], rows: P[][], cord: P[], shoots: Spot[], planter: At, waterer: At, light: Spot, k: number, w: number) => { const own = on(planter, 1); const s = waterer[2] / 24; const [hx, hy] = on(waterer, -1)([[8.8, -11]])[0]; const pour = (o: P[]) => move(turn(o, -62), hx, hy, s);
    return [flat('day', ...X, -140, field[0][1] + 6), sun(...light), far('water', hills, bottom), far('ochre', field, bottom), ...trees.map(([x, y, z], i) => tree(x, y, z, i + 3)), folds(rows, 1.8 * k), ...shoots.map(sprout),
      ...[cord[0], cord[cord.length - 1]].map(([x, y]) => line([[x, y - 9 * k], [x + 1, y + 13 * k]], 5 * k)), thread(cord, { w, taper: 0 }),
      kneels(planter, 1, 'glow'), kneelWound(planter, 1, 'paper'), sprout([...own([[11.4, -0.2]])[0], 1.24 * k]), reach(planter, 1, [[2.4, -14], [6, -8.6], [10, -2.6]], 2.1), reach(planter, 1, [[1.6, -13.4], [6.4, -6], [12.6, -1.2]], 2),
      // The one who waters tips a jar, and the water falls on the plant before him.
      stands(waterer, 'deeper', -0.5), wound(waterer, 'glow', -0.5), folds([[-0.5, 0], [0.6, 0.4], [1.7, 0.2]].map(([u, v]): P[] => [[hx - (5.2 - u) * s, hy + (0.4 + v) * s], [hx - (6.6 - u) * s, hy + 4.4 * s], [hx - (6.9 - u) * s, hy + 8.6 * s]]), 2.4 * k), soft(pour([[-2.4, 4.6], [-3.9, 1.6], [-3.6, -1.4], [-1.7, -3.4], [-2.2, -5.2], [2.2, -5.2], [1.7, -3.4], [3.6, -1.4], [3.9, 1.6], [2.4, 4.6]]), 'shade', 2, 5), reach(waterer, 1, [[2.4, -13.6], [0.6, -10], [-6.6, -9]], 2.1), reach(waterer, -1, [[2.8, -14.6], [5.4, -14.2], [8.4, -13.6]], 2.1)].join(''); };
  return {
    ref: '1 Corinthians 3:6',
    wide: draw(WIDE_X, [[-130, 126], [-20, 104], [90, 120], [220, 96], [350, 112], [520, 96]], [[-130, 164], [60, 156], [240, 164], [520, 154]], 289, [[34, 166, 0.56], [352, 164, 0.5]], [[[-130, 196], [100, 188], [300, 196], [520, 188]], [[-130, 232], [100, 226], [300, 232], [520, 226]]], [[22, 276], [200, 277.6], [374, 276]], [[52, 194, 0.7], [104, 191, 0.7], [204, 194, 0.7], [256, 196, 0.7], [372, 194, 0.7], [18, 231, 0.9], [170, 230, 0.9], [220, 232, 0.9], [374, 230, 0.9], [222, 276, 1.3], [358, 276, 1.2]], [92, 270, 136], [312, 268, 152], [306, 56, 18], 1, 4.2),
    tall: draw(TALL_X, [[-150, 330], [-20, 290], [90, 318], [220, 276], [350, 304], [600, 276]], [[-150, 416], [60, 402], [240, 414], [600, 398]], 689, [[60, 418, 0.9], [400, 412, 0.8]], [[[-150, 470], [100, 458], [300, 470], [600, 458]], [[-150, 536], [100, 526], [300, 536], [600, 526]]], [[18, 652], [220, 654.4], [432, 652]], [[40, 466, 1.2], [120, 462, 1.2], [200, 466, 1.2], [280, 471, 1.2], [420, 468, 1.2], [20, 534, 1.5], [200, 532, 1.5], [262, 536, 1.5], [430, 534, 1.5], [222, 652, 2], [424, 652, 1.7]], [88, 646, 176], [358, 640, 232], [340, 140, 32], 1.6, 6),
  };
};

// ---------- Ecclesiastes 4: on a stony path in the hills one has fallen, and the other leans back and pulls him up by the hand; the thread is the strap of the bundle that lies beside him ----------
const liftedUp = (): Opening => {
  /** A wide sleeve from the shoulder to the elbow, and the bare arm from there to the hand. */
  const forearm = ([ax, ay]: P, [bx, by]: P, s: number, cls: string) => { const m = Math.hypot(bx - ax, by - ay); const [p, q] = [(bx - ax) / m, (by - ay) / m]; const at = (u: number, v: number): P => [ax + p * m * u - q * v * s, ay + q * m * u + p * v * s]; return ink([at(0.3, 0), at(0.6, 0.1), at(1, 0)], { w: 1.8 * s, taper: 0 }) + soft([at(-0.04, 1.2), at(0.2, 1.6), ...corner(...at(0.56, 1.9)), ...corner(...at(0.56, -1.7)), at(0.2, -1.4), at(-0.04, -1.2)], cls, 1.9, 6); };
  /** Two hands that hold each other: two shapes with a light line between them. */
  const clasp = (a: P, b: P, [x, y]: P, s: number) => { const deg = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI; const put = (o: P[]) => move(turn(o, deg), x, y, s * 0.72); return shape('ink', put([[-2.4, -0.9], [-0.8, -1.9], [1.4, -1.9], [2.6, -0.9], [2.4, 0.9], [0.8, 1.8], [-1.4, 1.8], [-2.6, 0.9]]), true, 2) + `<path class="wash paper" d="${nib(put([[-0.9, -1.5], [-0.1, -0.2], [0.8, 1.4]]), { w: 0.26 * s, taper: 0.3 })}"/>`; };
  const draw = (X: Pair, hills: P[], slope: P[], bottom: number, trail: [P[], P[]], stones: [number, number, number, string][], down: At, up: At, grip: P, bundle: Spot, grass: [number, number][], k: number, w: number) => { const put = thing(bundle); const own = on(up, -1); const own2 = on(down, 1); const s = up[2] / 24; const t = down[2] / 24;
    return [flat('day', ...X, -140, hills[0][1] + 30), far('water', hills, bottom), far('ochre', slope, bottom), path('paper', ...trail), ...stones.map((o) => rock(...o)), tufts(grass, k),
      soft(put([[-26, -2], [-28, -18], [-16, -30], [6, -32], [24, -26], [30, -12], [24, 0], [0, 3]]), 'shade', 2, 6), folds([put([[-14, -26], [-10, -12], [-14, -1]]), put([[12, -28], [16, -14], [11, 0]])], 1.4), thread(put([[-26, -20], [-20, -40], [4, -48], [24, -38], [28, -18]]), { w, taper: 0 }),
      // He has one knee up already, and one hand on the ground.
      reach(down, -1, [[2, -10], [5.6, -6], [8, -0.6]], 2.1), strokes([own2([[8, -4], [8.4, -0.4], [11, 0.2]])], 2.2 * t), soft(own2([[-6, 0], [-5.6, -5], [-4, -10.6], [-1, -12.8], [2.2, -11.6], [3.6, -8.4], [7.4, -9.6], [9.8, -7.4], [9.6, -2], [6, -2.2], [5, 0.2], [0, 0.8]]), 'glow', 2, 6), folds([own2([[3.4, -8], [0.8, -3]]), own2([[7.4, -7], [7.2, -3]])], 1.3), face(down, 0.8, -15.8), wound(down, 'deeper', 0.8, 4.8),
      // The one who helps has his feet apart and his weight behind him.
      strokes([own([[3, -5], [6.4, -0.6], [8.8, 0]]), own([[-3, -4], [-4, -0.4], [-1.8, 0.2]])], 2.2 * s), reach(up, 1, [[4.4, -14.4], [8, -11.4], [10.6, -12.6]], 2.1), soft(own([[6.2, -2.4], [4.4, -8], [2, -14], [-0.6, -17], [-4, -17.4], [-6.4, -14.6], [-6.4, -9], [-6, -2], [0, -1.6]]), 'deeper', 2, 6), folds([own([[-2.4, -9], [-2, -3]]), own([[0.8, -9], [2.6, -3.4]])], 1.3), face(up, 3, -20.2), wound(up, 'paper', 2.8, 0.4),
      forearm(own2([[2, -10.4]])[0], grip, t, 'glow'), forearm(own([[0.4, -14.6]])[0], grip, s, 'deeper'), clasp(own2([[2, -10.4]])[0], own([[0.4, -14.6]])[0], grip, s)].join(''); };
  return {
    ref: 'Ecclesiastes 4:9-10',
    wide: draw(WIDE_X, [[-130, 120], [-20, 84], [70, 108], [180, 56], [290, 96], [400, 66], [520, 90]], [[-130, 196], [60, 188], [220, 166], [380, 136], [520, 118]], 289, [[[-130, 250], [60, 240], [250, 214], [390, 160], [520, 132]], [[-130, 304], [140, 300], [330, 268], [430, 200], [520, 170]]], [[24, 226, 1.3, 'shade'], [330, 206, 0.8, 'shade'], [192, 284, 1.1, 'water'], [350, 278, 1.5, 'shade'], [370, 236, 1, 'water']], [112, 270, 142], [254, 266, 164], [184, 172], [32, 272, 0.8], [[20, 200], [364, 170], [312, 282]], 1, 4.2),
    tall: draw(TALL_X, [[-150, 316], [-20, 250], [70, 292], [190, 190], [310, 268], [420, 210], [600, 256]], [[-150, 456], [60, 440], [240, 400], [420, 344], [600, 300]], 689, [[[-150, 566], [60, 548], [280, 490], [420, 390], [600, 330]], [[-150, 720], [180, 712], [380, 640], [470, 480], [600, 400]]], [[40, 520, 2, 'shade'], [130, 480, 1.2, 'shade'], [230, 676, 1.8, 'water'], [410, 664, 2, 'shade'], [330, 440, 1, 'water'], [430, 560, 1.4, 'water']], [138, 646, 196], [334, 632, 224], [238, 506], [40, 670, 1], [[24, 470], [420, 420], [310, 680]], 1.6, 6.2),
  };
};

// ---------- Psalm 145:4, one generation tells another: by day, in an open courtyard, an old man and an old woman tell of what God has done, and a young man, a young woman and two children listen; the thread is the border of the mat ----------
const oneGenerationTellsAnother = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], wall: [number, number, number, number], ground: number, bottom: number, trees: Spot[], [old, lady, man, woman]: [At, At, At, At], kids: [At, Side, string, string][], mat: P[], band: P[], light: Spot, pots: string, grass: [number, number][], k: number, w: number) => { const [wt, gl, gr, th] = wall; const seat = (a: At, d: Side) => slab(on(a, d)([[-6.4, 0], [-6.2, -6.4], [5, -6.4], [5.2, 0]]), 'shade', 1.9);
    return [flat('day', ...X, -140, ground + 4), sun(...light), far('water', hills, ground + 6), ...homes.map((o) => house(...o)), ...trees.map(([x, y, z], i) => tree(x, y, z, i + 3)), level('ochre', X, ground, bottom), path('paper', [[gl + 2 * k, ground], [gl - 2 * k, (ground + mat[0][1]) / 2], [mat[0][0] + 6 * k, mat[0][1] + 6 * k]], [[gr - 2 * k, ground], [gr + 2 * k, (ground + mat[0][1]) / 2], [mat[1][0] - 6 * k, mat[0][1] + 6 * k]]),
      // A low wall with a wide gap: anybody can come in.
      slab([[X[0], ground + 2], [X[0], wt], [gl, wt], [gl, ground + 2]], 'glow', 1.9), slab([[gr, ground + 2], [gr, wt], [X[1], wt], [X[1], ground + 2]], 'glow', 1.9), slab([[X[0], wt], [X[0], wt - th], [gl + 4 * k, wt - th], [gl + 4 * k, wt]], 'paper', 1.8), slab([[gr - 4 * k, wt], [gr - 4 * k, wt - th], [X[1], wt - th], [X[1], wt]], 'paper', 1.8), tufts(grass, k), pots,
      one(woman, 'glow', 'deeper', 1), rest(woman, -1), chest(woman, 1), one(man, 'shade', 'ochre', 2), rest(man, 1), rest(man, -1),
      slab(mat, 'water', 1.9), thread(band, { w, taper: 0 }),
      seat(old, 1), sits(old, 1, 'deeper'), wound(old, 'paper', 0.8), beard(old, 1, 0.7), reach(old, -1, [[1.6, -14], [2.6, -10.6], [-1, -9.4]], 2), reach(old, 1, [[2.8, -14.2], [6, -11.8], [7.8, -15.4]], 2.1),
      seat(lady, -1), sits(lady, -1, 'glow'), soft(on(lady, -1)([[-5, -10.6], [-4.6, -14.6], [-2, -18.2], [1.4, -18], [3.6, -14], [3.4, -10.8], [0.6, -13.4], [-2.4, -10.4]]), 'shade', 1.8, 6), veil(lady, 'paper', 1, -0.7), line(on(lady, -1)([[10.8, -13], [11.4, 0]]), 3 * k), reach(lady, -1, [[2.6, -13.4], [5, -10.4], [10.8, -11.8]], 2.1),
      ...kids.map(([a, d, robe, cloth]) => rests(a, d, robe) + (cloth ? veil(a, cloth, d === 1 ? -1 : 1, 0.6 * d, -15.8) : '') + reach(a, d, [[1.8, -10], [4, -6.4], [7, -7.8]], 2.1))].join(''); };
  return {
    ref: 'Psalm 145:4',
    wide: draw(WIDE_X, [[-130, 108], [-20, 88], [90, 104], [220, 76], [350, 96], [520, 82]], [[8, 150, 62, 62, 'paper'], [330, 150, 80, 74, 'shade']], [142, 160, 232, 9], 182, 289, [[106, 166, 0.8]], [[74, 268, 144], [324, 268, 140], [230, 218, 122], [170, 218, 116]], [[[174, 274, 88], -1, 'ochre', 'paper'], [[224, 276, 82], 1, 'paper', '']], [[142, 254], [254, 254], [268, 284], [128, 284]], [[131, 278.6], [200, 279.4], [265, 278.6]], [196, 40, 17], '', [[18, 214], [376, 214]], 1, 4),
    tall: draw(TALL_X, [[-150, 290], [-20, 254], [90, 280], [225, 226], [350, 266], [600, 240]], [[-20, 372, 120, 124, 'paper'], [350, 372, 130, 150, 'shade']], [356, 176, 278, 14], 420, 689, [[118, 396, 1.24]], [[90, 640, 218], [362, 640, 212], [268, 520, 180], [188, 520, 174]], [[[196, 646, 128], -1, 'ochre', 'paper'], [[256, 648, 120], 1, 'paper', '']], [[150, 606], [302, 606], [318, 662], [132, 662]], [[136, 652], [226, 653.4], [314, 652]], [225, 116, 30], '', [[20, 500], [426, 490]], 1.6, 5.8),
  };
};

// ---------- Romans 14:5, days and seasons: a book lies open on a table, on one page a bare tree in the snow, on the other the same tree in blossom, and under both the days in rows, all alike; the thread is the ribbon of the book ----------
const theYearInABook = (): Opening => {
  const draw = (X: Pair, table: number, bottom: number, mid: number, top: number, low: number, half: number, k: number, w: number, extras: string) => { const H = low - top;
    /** A point on a page: u from the fold (0) to the edge (1), v from the top (0) to the bottom (1). The book widens toward us. */
    const pg = (d: Side) => (u: number, v: number): P => [mid + d * half * u * (0.9 + 0.1 * v), top + H * v - Math.sin(Math.min(1, u * 1.15) * Math.PI) * 7 * k * (1 - u * 0.4)];
    const quad = (d: Side, u0: number, u1: number, v0: number, v1: number): P[] => { const f = pg(d); return [f(u0, v0), f((u0 + u1) / 2, v0), f(u1, v0), f(u1, v1), f((u0 + u1) / 2, v1), f(u0, v1)]; };
    const page = (d: Side) => { const f = pg(d); const edge = [0, 0.15, 0.35, 0.6, 0.85, 1]; return lit(slab([...edge.map((u) => f(u, 0)), ...[...edge].reverse().map((u) => f(u, 1))], 'paper', 2)); };
    const view = (d: Side) => { const f = pg(d); const winter = d === -1; const s = (H * 0.5) / 100; const [tx, ty] = f(0.52, 0.56); const put = (o: P[]) => move(o, tx, ty, s); const hill: P[] = [f(0.1, 0.5), f(0.3, 0.46), f(0.6, 0.5), f(0.92, 0.45)];
      const branches: P[][] = [[[0, 4], [0, -36], [2, -58]], [[0, -34], [-16, -56], [-20, -74]], [[-13, -52], [-30, -62]], [[1, -44], [18, -62], [22, -80]], [[14, -57], [32, -64]], [[2, -56], [-6, -74], [-4, -86]], [[2, -56], [9, -76]]];
      const crown = Array.from({ length: 11 }, (_, i): P => { const a = (i / 11) * Math.PI * 2; const r = i % 2 ? 1.08 : 0.94; return [Math.cos(a) * 38 * r, -60 + Math.sin(a) * 27 * r]; });
      const spots: P[] = [[-24, -62], [-12, -76], [4, -66], [18, -78], [28, -60], [12, -50], [-8, -50], [-20, -46], [2, -82], [24, -44]];
      return shape(`wash ${winter ? 'deep' : 'day'}`, quad(d, 0.1, 0.92, 0.09, 0.62), false) + (winter ? '' : sun(...f(0.18, 0.19), 7 * k)) + lit(shape(`wash ${winter ? 'paper' : 'paper'}`, winter ? [...hill, f(0.92, 0.62), f(0.5, 0.62), f(0.1, 0.62)] : [], false)).replace('d="MZ"', 'd="M0 0Z"') + (winter ? '' : shape('wash ochre', [...hill, f(0.92, 0.62), f(0.5, 0.62), f(0.1, 0.62)], false)) + folds([hill], 1.6)
        + strokes(winter ? branches.map(put) : [put([[0, 4], [0, -36]])], (winter ? 4.4 : 7) * s * 1.1)
        + (winter ? lit([[0.2, 0.18], [0.34, 0.3], [0.26, 0.4], [0.76, 0.16], [0.84, 0.3], [0.7, 0.4], [0.44, 0.14], [0.16, 0.3], [0.86, 0.42]].map(([u, v]) => shape('wash paper', ring(...f(u, v), 2.5 * k, 2.5 * k, 7))).join('')) : soft(put(crown), 'deeper', 1.8, 5) + lit(spots.map(([a, b]) => shape('wash paper', ring(...put([[a, b]])[0], 4.4 * s, 4.4 * s, 7))).join('')) + tufts([f(0.24, 0.6), f(0.78, 0.6)], 0.7 * k))
        + lit(line([...quad(d, 0.1, 0.92, 0.09, 0.62), f(0.1, 0.09)], 1.7)
        // The days: three rows of seven squares.
        + folds([...[0.68, 0.76, 0.84, 0.92].map((v) => [f(0.1, v), f(0.5, v), f(0.92, v)]), ...Array.from({ length: 8 }, (_, i) => [f(0.1 + (0.82 * i) / 7, 0.68), f(0.1 + (0.82 * i) / 7, 0.92)])], 1.5)); };
    const cover = [-1, 1].map((d) => { const f = pg(d as Side); const [a, b, c, e] = [f(0, 0), f(1, 0), f(1, 1), f(0, 1)]; const g = 7 * k; return slab([[a[0], a[1] - g * 0.4], [b[0] + d * g, b[1] - g * 0.6], [c[0] + d * g, c[1] + g], [e[0], e[1] + g]], 'deeper', 2); }).join('');
    return [flat('glow', ...X, -140, table + 4), level('ochre', X, table, bottom), extras, cover, page(-1), page(1), view(-1), view(1), lit(ink([[mid, top], [mid - 1, top + H / 2], [mid, low]], 2.4 * k)), thread([[mid + 1, top - 5 * k], [mid - 2, top + H * 0.4], [mid + 3, top + H * 0.8], [mid - 1, low + 4 * k], [mid + 7 * k, low + 18 * k]], { w, taper: 0 })].join(''); };
  const candle = (x: number, y: number, s: number) => lit(slab(move([[-8, -6], [-8, -52], [8, -52], [8, -6]], x, y, s), 'paper', 1.8)) + soft(move([[-22, -8], [22, -8], [15, 0], [-15, 0]], x, y, s), 'shade', 1.8, 5) + flame(x, y - 53 * s, 1.3 * s);
  return {
    ref: 'Romans 14:5',
    wide: draw(WIDE_X, 74, 289, 195, 66, 250, 168, 1, 4.8, ''),
    tall: draw(TALL_X, 330, 689, 225, 366, 606, 200, 1.3, 6.4, candle(96, 344, 1.9) + jar(352, 346, 2.4, 'deeper')),
  };
};

// ---------- Acts 17: in Berea two men and a woman have unrolled a long scroll on a table by the window; one follows a line with his finger, and the others look with him; the thread is the ribbon that tied the scroll ----------
const theySearch = (): Opening => {
  const draw = (X: Pair, win: [number, number, number, number], table: [number, number, number], bottom: number, [left, mid, right]: [At, At, At], sheet: [number, number, number, number], roll: number, k: number, w: number) => { const [ty, td, foot] = table; const [sx, sy, sa, sb] = sheet; const [wx, wy, wa, wb] = win;
    const lines = [0.24, 0.42, 0.6, 0.78].flatMap((v) => [0.06, 0.29, 0.52, 0.75].map((u): P[] => [[sx + sa * u, sy + sb * v], [sx + sa * (u + 0.18), sy + sb * v + 0.6]]));
    const spool = (x: number) => soft([...corner(x - roll, sy - 8 * k), ...corner(x + roll, sy - 8 * k), ...corner(x + roll, sy + sb + 8 * k), ...corner(x - roll, sy + sb + 8 * k)], 'glow', 2, 7) + [sy - 8 * k, sy + sb + 8 * k].map((y, i) => slab(box(x - roll * 0.42, y + (i ? 9 * k : 0), roll * 0.84, 9 * k), 'shade', 1.6)).join('');
    return [flat('water', ...X, -140, bottom - 20), shape('wash day', box(wx, wy, wa, wb), false), sun(wx + wa * 0.76, wy - wb * 0.7, 9 * k), shape('wash glow', [[wx, wy - wb * 0.34], [wx + wa * 0.3, wy - wb * 0.46], [wx + wa * 0.7, wy - wb * 0.3], [wx + wa, wy - wb * 0.42], [wx + wa, wy], [wx, wy]], false), folds([[[wx, wy - wb * 0.34], [wx + wa * 0.3, wy - wb * 0.46], [wx + wa * 0.7, wy - wb * 0.3], [wx + wa, wy - wb * 0.42]]], 1.5), line([...box(wx, wy, wa, wb), [wx, wy]], 2.6 * k),
      stands(left, 'glow', 0.7), veil(left, 'deeper', -1, 0.7), stands(right, 'shade', -0.7), wound(right, 'paper', -0.6), beard(right, -1, 0.7), stands(mid, 'deeper', 0.2), wound(mid, 'ochre', 0.3),
      slab([[X[0], ty], [X[1], ty], [X[1], ty + td], [X[0], ty + td]], 'ochre', 2), slab([[X[0], ty + td], [X[1], ty + td], [X[1], foot], [X[0], foot]], 'shade', 1.8),
      lit(slab([[sx, sy], [sx + sa, sy], [sx + sa + 4 * k, sy + sb], [sx - 4 * k, sy + sb]], 'paper', 2) + folds(lines, 1.9 * k)), spool(sx - 2 * k), spool(sx + sa + 2 * k), thread([[sx + sa + 2 * k - roll, sy + sb * 0.55], [sx + sa + 2 * k, sy + sb * 0.62], [sx + sa + 2 * k + roll, sy + sb * 0.55]], { w, taper: 0 }), thread([[sx + sa + roll, sy + sb * 0.6], [sx + sa + roll + 12 * k, sy + sb * 0.86], [sx + sa + roll + 10 * k, ty + td + 12 * k], [sx + sa + roll + 17 * k, ty + td + 30 * k]], { w, taper: 0.1 }),
      reach(left, -1, [[2.8, -14.4], [4, -11.4], [3, -8.8]], 2.1), reach(right, 1, [[2.8, -14.4], [4.8, -11.6], [4, -8.8]], 2.1), over(mid, -1, [[2.8, -14.4], [5, -12], [6.2, -9.6]]), ...[lit, (o: string) => o].map((f, i) => f(ink([on(mid)([[2.4, -8.8]])[0], on(mid)([[1.2, -6.9]])[0]], { w: (i ? 6.4 : 9.4) * k, taper: 0 }) + shape('ink', ring(...on(mid)([[1.2, -6.9]])[0], (i ? 3.2 : 4.7) * k, (i ? 3.2 : 4.7) * k, 9)))), over(mid, 1, [[2.8, -14.4], [4.6, -11.6], [2.6, -8.9]])].join(''); };
  return {
    ref: 'Acts 17:11',
    wide: draw(WIDE_X, [20, 104, 64, 74], [172, 74, 289], 289, [[108, 262, 172], [198, 262, 182], [292, 262, 174]], [84, 188, 226, 44], 11, 1, 4.4),
    tall: draw(TALL_X, [34, 294, 116, 140], [446, 138, 689], 689, [[96, 600, 258], [222, 600, 274], [352, 600, 260]], [84, 474, 278, 82], 18, 1.6, 6.2),
  };
};

// ---------- Acts 15: the road divides at a rock, and they walk on in twos, Barnabas with Mark by one road and Paul with Silas by the other; the thread is the strap of the two bundles ----------
const twoRoads = (): Opening => {
  const draw = (X: Pair, hills: P[], near: P[], bottom: number, left: [P[], P[]], right: [P[], P[]], stem: P[], wedge: Spot, trees: Spot[], barnabas: At, paul: At, [mark, silas]: [At, At], grass: [number, number][], light: Spot, k: number, w: number) => [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('ochre', near, bottom), ...trees.map(([x, y, s], i) => tree(x, y, s, i + 2)), path('paper', ...left), path('paper', ...right), shape('wash paper', stem, false),
    ...[wedge].map((o) => { const put = thing(o); return soft(put([[-40, 2], [-36, -26], [-18, -50], [2, -62], [22, -48], [38, -22], [42, 2], [0, 9]]), 'shade', 2.1, 6) + folds([put([[-16, -44], [-8, -28], [-14, -10]]), put([[14, -46], [20, -26]]), put([[2, -20], [10, -8]])], 1.6); }), tufts(grass, k),
    ...([[mark, -1, 'water', 'ochre'], [silas, 1, 'shade', 'ochre']] as [At, Side, string, string][]).map(([a, d, robe, cloth]) => strides(a, d, robe, 1) + wound(a, cloth, d) + stick(a, d)),
    ...([[barnabas, -1, 'glow', 'deeper'], [paul, 1, 'deeper', 'paper']] as [At, Side, string, string][]).map(([a, d, robe, cloth]) => strides(a, d, robe, 1) + wound(a, cloth, d) + bag(a, d, d === 1 ? 'glow' : 'shade', w) + chest(a, d))].join('');
  return {
    ref: 'Acts 15:39-40',
    wide: draw(WIDE_X, [[-130, 112], [-20, 84], [80, 106], [195, 76], [310, 106], [410, 82], [520, 104]], [[-130, 164], [60, 158], [195, 164], [330, 158], [520, 164]], 289, [[[176, 300], [150, 252], [60, 214], [-130, 200]], [[128, 304], [84, 274], [20, 260], [-130, 256]]], [[[214, 300], [240, 252], [330, 214], [520, 200]], [[262, 304], [306, 274], [370, 260], [520, 256]]], [[127, 291], [140, 262], [170, 254], [220, 254], [250, 262], [263, 304], [127, 304]], [195, 262, 0.94], [[195, 172, 0.5]], [110, 250, 138], [280, 250, 138], [[52, 234, 124], [338, 234, 124]], [[150, 192], [236, 192], [340, 276], [36, 278]], [195, 48, 15], 1, 4),
    tall: draw(TALL_X, [[-150, 306], [-20, 258], [90, 294], [225, 238], [350, 292], [470, 254], [600, 290]], [[-150, 408], [60, 398], [225, 408], [390, 398], [600, 408]], 689, [[[204, 710], [170, 604], [70, 524], [-150, 498]], [[118, 710], [70, 640], [10, 604], [-150, 592]]], [[[246, 710], [280, 604], [380, 524], [600, 498]], [[332, 710], [380, 640], [440, 604], [600, 592]]], [[116, 692], [140, 640], [184, 606], [266, 606], [310, 640], [334, 714], [116, 714]], [225, 622, 1.5], [[225, 420, 0.86]], [136, 586, 190], [314, 586, 190], [[66, 556, 170], [384, 556, 170]], [[160, 466], [300, 470], [410, 672], [30, 676]], [225, 130, 28], 1.6, 5.8),
  };
};

// ---------- 2 Thessalonians 3, "pray for us": in the evening friends kneel together in a house and pray, and far off on the hill road the one they pray for walks on with his bundle; the thread runs along the road from their door to the strap of his bundle, and the light of the lamp lies on the road ----------
const prayForUs = (): Opening => {
  const draw = (X: Pair, hills: P[], near: P[], bottom: number, road: [P[], P[]], string: P[], walker: At, room: [number, number, number, number], hang: Spot, folk: [At, Side, string, string, boolean][], grass: [number, number][], disc: Spot, stars: number, k: number, w: number) => { const [rx, ry, ra, rb] = room;
    return [flat('deep', ...X, -140, hills[0][1] + 60), sky(X[0], X[1], hills[2][1] - 30 * k, stars, k, (x, y) => Math.hypot(x - disc[0], y - disc[1]) < disc[2] * 2), lit(shape('wash paper', ring(...disc, disc[2], 16))), far('water', hills, bottom), far('ochre', near, bottom), lit(path('paper', ...road)), tufts(grass, k),
      lit(strokes([on(walker)([[-2, -4], [-4, -0.5], [-2, 0.2]]), on(walker)([[2, -4], [3.8, -0.2], [6, 0.2]])], (3.1 * walker[2]) / 24)), strides(walker, 1, 'deeper', 1), wound(walker, 'ochre', 1), soft(on(walker, 1)([[-9.4, -8.4], [-9.8, -12.4], [-7.6, -15.6], [-3.6, -15.4], [-2.4, -11.6], [-3.4, -8.2]]), 'shade', 1.6, 5), thread(string, { w, taper: 0 }), thread(on(walker, 1)([[-6.4, -15.4], [-2.6, -16.6], [0.8, -13.4], [2.6, -9.4]]), { w, taper: 0.1 }), stick(walker, 1),
      // The house is cut open, so that we look into the lit room.
      slab(box(rx, ry, ra, rb), 'shade', 2.2), slab(box(rx - 8 * k, ry - rb, ra + 16 * k, 11 * k), 'paper', 2), slab([[rx + 11 * k, ry - 7 * k], [rx + 11 * k, ry - rb + 15 * k], [rx + ra - 11 * k, ry - rb + 15 * k], [rx + ra - 11 * k, ry - 7 * k]], 'glow', 2), lit(shape('wash paper', ring(hang[0] + 24 * hang[2], hang[1] - 18 * hang[2], 17 * k, 18 * k, 14))),
      shape('wash ochre', [[rx + 12 * k, ry - 8 * k], [rx + 12 * k, ry - 24 * k], [rx + ra - 12 * k, ry - 24 * k], [rx + ra - 12 * k, ry - 8 * k]], false), folds([[[hang[0], ry - rb + 16 * k], [hang[0] - 13 * k, hang[1] - 9 * k]], [[hang[0], ry - rb + 16 * k], [hang[0] + 13 * k, hang[1] - 9 * k]]], 1.5), lamp(...hang, 'ochre'),
      ...folk.map(([a, d, robe, cloth, woman]) => kneels(a, d, robe) + (woman ? kneelVeil(a, d, cloth) : kneelWound(a, d, cloth)) + reach(a, d, [[1.6, -13.6], [4, -9.4], [7, -13]], 2.1))].join(''); };
  return {
    ref: '2 Thessalonians 3:1-2',
    wide: draw(WIDE_X, [[-130, 118], [60, 108], [200, 116], [310, 86], [420, 78], [520, 92]], [[-130, 214], [60, 208], [240, 204], [330, 178], [520, 160]], 289, [[[214, 262], [280, 248], [318, 222], [306, 196], [330, 172], [400, 160], [520, 152]], [[214, 270], [300, 278], [354, 240], [340, 204], [374, 190], [440, 182], [520, 178]]], [[214, 262], [278, 249], [312, 224], [306, 202], [310, 184], [318, 166], [322, 146], [324, 136]], [348, 198, 98], [18, 270, 206, 178], [122, 148, 0.72], [[[118, 254, 96], 1, 'deeper', 'glow', false], [[71, 260, 94], 1, 'glow', 'deeper', true], [[174, 260, 94], -1, 'water', 'ochre', false]], [[258, 226], [372, 274], [270, 280]], [270, 46, 13], 44, 1, 4),
    tall: draw(TALL_X, [[-150, 300], [60, 280], [180, 296], [310, 236], [430, 222], [600, 246]], [[-150, 470], [60, 460], [210, 440], [330, 386], [600, 340]], 689, [[[300, 640], [370, 610], [404, 548], [350, 486], [330, 424], [380, 380], [480, 352], [600, 336]], [[300, 650], [420, 654], [462, 560], [404, 484], [380, 440], [430, 414], [500, 398], [600, 388]]], [[300, 640], [368, 610], [402, 548], [350, 486], [334, 440], [340, 400], [356, 366], [360, 344]], [394, 424, 146], [14, 650, 300, 280], [164, 462, 1.14], [[[162, 620, 142], 1, 'deeper', 'glow', false], [[92, 632, 142], 1, 'glow', 'deeper', true], [[240, 632, 142], -1, 'water', 'ochre', false]], [[346, 540], [420, 670], [30, 440]], [346, 104, 24], 70, 1.6, 5.8),
  };
};

// ---------- Romans 14: two people eat at one table, one has roast meat on his plate and the other has vegetables, and one loaf lies between them, and their open hands lie beside it; the thread is the stripe of the cloth, which runs past both plates ----------
const oneTable = (): Opening => {
  const dish = (p: Spot, art: string) => { const put = thing(p); return soft(put([[-44, -6], [0, -16], [44, -6], [36, 6], [0, 11], [-36, 6]]), 'paper', 2, 6) + soft(ring(p[0], p[1] - 4 * p[2], 33 * p[2], 6.4 * p[2], 14), 'shade', 1.5, 6) + art; };
  /** An open hand that lies flat on the table. */
  const flatHand = (a: At, d: Side) => palm(a, d, [[2.8, -14.4], [4.6, -11.2], [4.9, -9]], [[3.7, -9.6], [6, -9.8], [6.9, -9.4], [7.1, -8.7], [6.3, -8.5], [7.7, -7.8], [7.6, -7], [5.6, -6.7], [3.9, -7.4]], 2.1);
  /** A roast leg: the meat, dark, and the end of the bone. */
  const meat = (p: Spot) => { const put = (o: P[]) => thing(p)(o.map(([x, y]): P => [-x, y])); return dish(p, lit(soft(put([[16, -19], [36, -30], [36, -35], [41, -38], [45, -34], [50, -34], [51, -28], [46, -25], [41, -25], [22, -11]]), 'paper', 2, 4)) + soft(put([[-31, -9], [-34, -22], [-25, -35], [-8, -39], [8, -34], [20, -26], [26, -17], [20, -9], [4, -3], [-16, -2]]), 'roast', 2.1, 5) + ink(put([[-26, -22], [-18, -31], [-6, -34]]), 1.8)); };
  const greens = (p: Spot) => { const put = thing(p); return dish(p, soft(put([[-6, -10], [-14, -30], [-2, -44], [16, -44], [28, -30], [22, -10], [8, -4]]), 'deeper', 2, 5) + folds([put([[8, -6], [8, -40]]), put([[8, -20], [-4, -32]]), put([[8, -20], [19, -32]]), put([[8, -30], [2, -40]])], 1.6)
    + soft(put([[-38, -10], [-33, -17], [-16, -19], [2, -12], [4, -5], [-14, -2], [-32, -3]]), 'water', 1.9, 5) + folds([put([[-28, -13], [-24, -9]]), put([[-16, -14], [-12, -9]])], 1.4) + soft(put(ring(28, -11, 9, 9, 10)), 'glow', 1.8, 4) + folds([put([[28, -20], [30, -30]]), put([[28, -20], [36, -28]]), put([[28, -20], [24, -29]])], 1.8)); };
  const draw = (X: Pair, win: [number, number, number, number], ty: number, bottom: number, one: At, two: At, a: Spot, b: Spot, loaf: Spot, band: number, cups: Spot[], k: number, w: number) => { const l = thing(loaf); const [wx, wy, wa, wb] = win;
    return [flat('glow', ...X, -140, bottom - 20), shape('wash day', box(wx, wy, wa, wb), false), shape('wash water', [[wx, wy - wb * 0.36], [wx + wa * 0.5, wy - wb * 0.52], [wx + wa, wy - wb * 0.34], [wx + wa, wy], [wx, wy]], false), folds([[[wx, wy - wb * 0.36], [wx + wa * 0.5, wy - wb * 0.52], [wx + wa, wy - wb * 0.34]]], 1.5), line([...box(wx, wy, wa, wb), [wx, wy]], 2.6 * k),
      stands(one, 'deeper', 0.4), wound(one, 'paper', 0.6), stands(two, 'water', -0.4), veil(two, 'ochre', 1, -0.5),
      level('paper', X, ty, bottom), thread([[X[0], band], [60 * k, band + 1.4], [200 * k, band - 0.6], [X[1], band]], { w, taper: 0 }), thread([[X[0], band + 9 * k], [90 * k, band + 8 * k], [X[1], band + 9 * k]], { w: w * 0.5, taper: 0 }),
      soft(l([[-44, -8], [-40, -22], [-18, -32], [18, -32], [40, -22], [44, -8], [34, 3], [0, 8], [-34, 3]]), 'ochre', 2.1, 6), folds([l([[-22, -26], [-16, -14]]), l([[-2, -29], [2, -16]]), l([[18, -27], [20, -14]])], 2), ...cups.map((o) => soft(thing(o)([[-12, -26], [12, -26], [9, 0], [-9, 0]]), 'deep', 1.9, 6) + soft(ring(o[0], o[1] - 26 * o[2], 12 * o[2], 3.4 * o[2], 10), 'deeper', 1.6, 5)),
      flatHand(one, 1), flatHand(two, -1), reach(one, -1, [[2.8, -14.4], [4.6, -10.8], [3.2, -8.4]], 2.1), reach(two, 1, [[2.8, -14.4], [4.6, -10.8], [3.2, -8.4]], 2.1), meat(a), greens(b)].join(''); };
  return {
    ref: 'Romans 14:2-3',
    wide: draw(WIDE_X, [156, 96, 78, 68], 168, 289, [98, 268, 182], [292, 268, 178], [92, 232, 1.24], [298, 232, 1.24], [195, 230, 0.76], 272, [[172, 260, 0.7], [220, 260, 0.7]], 1, 4.4),
    tall: draw(TALL_X, [172, 254, 106, 116], 420, 689, [112, 580, 270], [338, 580, 264], [104, 534, 1.62], [346, 534, 1.62], [225, 530, 1.14], 640, [[196, 590, 1.1], [254, 590, 1.1]], 1.6, 6.4),
  };
};

// ---------- Isaiah 42: at the edge of the water one reed is bent and has not broken off; it stands among the others in the first light, and the thread is wound softly round the place where it is bent ----------
const theBentReed = (): Opening => {
  const headOf = (x: number, y: number, s: number, deg: number) => { const put = (o: P[]) => move(turn(o, deg), x, y, s); return soft(put([[-4.6, 2], [-6, -14], [-5.4, -34], [0, -46], [5.4, -34], [6, -14], [4.6, 2]]), 'ochre', 1.9, 5) + strokes([put([[0, -46], [0.4, -58]])], 1.8 * Math.sqrt(s)); };
  const blade = (o: P[], q: number, cls: string) => { const l = o.map(([x, y], i): P => [x - q * [1, 0.9, 0.5, 0][i], y]); const r = o.map(([x, y], i): P => [x + q * [1, 0.9, 0.5, 0][i], y]).reverse(); return soft([...l, ...r.slice(1)], cls, 1.7, 7); };
  const reed = ([x, y, h]: Spot, k: number, tilt: number) => ink([[x, y], [x + tilt * 0.3, y - h * 0.5], [x + tilt, y - h]], { w: 4.6 * k, taper: 0.1 }) + headOf(x + tilt, y - h, 0.9 * k, tilt * 0.4);
  const draw = (X: Pair, hills: P[], shore: number, bottom: number, light: Spot, tall: [Spot, number][], leaves: [P[], string][], main: { foot: P; mid: P; knee: P; tip: P; mid2: P; end: P; leaf: P[][] }, waves: P[], front: [P[], string][], k: number, w: number) => { const { foot, mid, knee, tip, mid2, end, leaf } = main; const deg = (Math.atan2(end[1] - mid2[1], end[0] - mid2[0]) * 180) / Math.PI + 90;
    return [flat('glow', ...X, -140, shore + 4), sun(...light), far('deep', hills, shore + 6), flat('water', ...X, shore, shore + 30), far('water', [[X[0], shore], [195, shore + 0.8], [X[1], shore]], bottom), lit(shape('wash paper', [[light[0] - 26 * k, shore + 8 * k], [light[0] + 26 * k, shore + 8 * k], [light[0] + 18 * k, shore + 12 * k], [light[0] - 18 * k, shore + 12 * k]]) + shape('wash paper', [[light[0] - 16 * k, shore + 20 * k], [light[0] + 20 * k, shore + 20 * k], [light[0] + 12 * k, shore + 24 * k], [light[0] - 10 * k, shore + 24 * k]])), ...tall.map(([o, t]) => reed(o, k, t)), ...leaves.map(([o, cls]) => blade(o, 6 * k, cls)),
      // The bent reed: its stem, the bend, and its head, which hangs down.
      ...leaf.map((o) => blade(o, 5 * k, 'deeper')), ink([foot, mid, [knee[0] - 1.6 * k, knee[1] + 30 * k], ...corner(...knee), tip, mid2, end], { w: 5.2 * k, taper: 0.05, step: 5 }), headOf(...end, 1.12 * k, deg),
      // The thread goes round the bend itself, over both sides of it, and ends in a short loose end.
      thread([[knee[0] - 5 * k, knee[1] + 9 * k], [knee[0] + 4.6 * k, knee[1] + 7.6 * k]], { w, taper: 0 }), thread([[knee[0] - 5.4 * k, knee[1] + 4 * k], [knee[0] - 0.6 * k, knee[1] + 3.6 * k], [knee[0] + 4 * k, knee[1] - 5 * k]], { w, taper: 0 }), thread([[knee[0] + 8.6 * k, knee[1] - 4.6 * k], [knee[0] + 8 * k, knee[1] + 5.4 * k]], { w, taper: 0 }), thread([[knee[0] + 13 * k, knee[1] - 3.8 * k], [knee[0] + 12.4 * k, knee[1] + 6 * k]], { w, taper: 0 }), thread([[knee[0] - 4.6 * k, knee[1] + 9 * k], [knee[0] - 10 * k, knee[1] + 12 * k], [knee[0] - 11 * k, knee[1] + 19 * k]], { w: w * 0.9, taper: 0.2 }),
      ...front.map(([o, cls]) => blade(o, 6.4 * k, cls)), folds(waves.map(([x, y]): P[] => [[x, y], [x + 26 * k, y + 0.8]]), 1.8 * k)].join(''); };
  return {
    ref: 'Isaiah 42:3',
    wide: draw(WIDE_X, [[-130, 128], [-20, 112], [100, 124], [230, 106], [350, 122], [520, 108]], 150, 289, [104, 84, 24], [[[40, 256, 170], -6], [[74, 262, 140], 4], [[322, 254, 176], 6], [[356, 262, 146], -4], [[304, 258, 92], 5]], [[[[20, 262], [14, 220], [4, 180], [-12, 150]], 'deeper'], [[[92, 264], [98, 222], [108, 186], [124, 162]], 'deeper'], [[[340, 262], [346, 220], [358, 186], [376, 160]], 'deeper']], { foot: [180, 270], mid: [185, 196], knee: [188, 82], tip: [208, 84], mid2: [228, 92], end: [246, 108], leaf: [[[184, 222], [174, 190], [160, 168], [138, 158]], [[186, 196], [198, 168], [214, 156], [236, 160]]] }, [[126, 200], [236, 226], [196, 252], [60, 276], [300, 274], [150, 278]], [[[[158, 272], [152, 238], [142, 212], [124, 196]], 'deeper'], [[[186, 272], [192, 244], [204, 222], [222, 210]], 'deep']], 1, 2.4),
    tall: draw(TALL_X, [[-150, 330], [-20, 300], [100, 322], [240, 288], [360, 316], [600, 292]], 372, 689, [112, 190, 42], [[[34, 624, 390], -10], [[80, 636, 320], 6], [[390, 620, 410], 10], [[428, 636, 330], -6], [[356, 632, 206], 8]], [[[[16, 636], [8, 540], [-6, 460], [-30, 400]], 'deeper'], [[[104, 640], [112, 556], [126, 490], [150, 440]], 'deeper'], [[[406, 640], [414, 560], [428, 490], [452, 440]], 'deeper']], { foot: [212, 654], mid: [219, 480], knee: [224, 232], tip: [256, 235], mid2: [288, 250], end: [316, 276], leaf: [[[218, 540], [202, 470], [180, 424], [146, 400]], [[220, 480], [240, 424], [266, 400], [304, 408]]] }, [[130, 470], [250, 520], [230, 600], [40, 668], [340, 664], [160, 672]], [[[[182, 656], [172, 590], [156, 540], [128, 506]], 'deeper'], [[[226, 656], [236, 604], [254, 560], [280, 534]], 'deep']], 1.6, 3.8),
  };
};

// ---------- Acts 18: Aquila and Priscilla have moved to a new town; he carries a box in at the open door, and she sits outside and already sews at a tent cloth, which lies in a great roll beside her; the thread is the one she sews with ----------
const newTownSameWork = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], ground: number, bottom: number, home: [number, number, number, number], door: [number, number, number], windows: Spot[], aquila: At, priscilla: At, roll: Spot, goods: string, grass: [number, number][], k: number, w: number) => { const [hx, hy, ha, hb] = home; const [dx, da, db] = door; const put = on(priscilla, 1); const [rx, ry, rr] = roll; const own = on(aquila, 1); const hand = put([[10.6, -15.4]])[0]; const seam = put([[7.4, -7.4]])[0];
    return [flat('day', ...X, -140, ground + 4), far('water', hills, ground + 6), ...homes.map((o) => house(...o)), level('ochre', X, ground, bottom), house(hx, hy, ha, hb, 'glow'), ...windows.map(([a, b, c]) => slab(box(a, b, c, c * 1.15), 'deeper', 1.8)), slab(box(dx, hy, da, db), 'deeper', 2), slab([[dx + da, hy], [dx + da, hy - db], [dx + da + 22 * k, hy - db + 8 * k], [dx + da + 22 * k, hy + 11 * k]], 'ochre', 1.9), slab(box(dx - 8 * k, hy - db, da + 16 * k, 10 * k), 'paper', 1.9), tufts(grass, k), goods,
      // Aquila with a box in his arms.
      strides(aquila, 1, 'shade', 0.8), wound(aquila, 'paper', 0.8), reach(aquila, 1, [[3.4, -13.4], [6, -6.6], [13, -6.6]], 2), slab(own([[4.6, -15], [14.2, -15], [14.2, -7.6], [4.6, -7.6]]), 'ochre', 2), folds([own([[4.8, -12.6], [13.8, -12.6]]), own([[9.4, -12.2], [9.4, -10.4]])], 2 * k), reach(aquila, 1, [[1.6, -14.2], [2.2, -7.4], [8.4, -6]], 2.1),
      // The roll of striped cloth, seen from its end; the loose part runs over the ground and up onto her lap.
      soft([[rx, ry + rr], [rx - rr * 1.6, ry + rr * 1.02], ...put([[11.6, 1.2], [8, -4], [12, -4.4]]), [rx - rr * 1.2, ry + rr * 0.42], [rx + rr * 1.4, ry]], 'shade', 2, 7), folds([0.32, 0.66].map((u): P[] => [[rx - rr * 0.4 + rr * u, ry + rr * (1 - 0.5 * u)], [rx - rr * 1.6 + rr * u * 0.5, ry + rr * (1.02 - 0.56 * u)], put([[11.6 + u, 1.2 - 5 * u]])[0]]), 3.4 * k),
      soft([...corner(rx - rr * 0.1, ry - rr), ...corner(rx + rr * 1.9, ry - rr * 1.56), [rx + rr * 2.7, ry - rr * 1.2], [rx + rr * 2.9, ry - rr * 0.4], [rx + rr * 2.3, ry + rr * 0.36], ...corner(rx + rr * 0.3, ry + rr * 0.97)], 'shade', 2.1, 7), folds([0.45, 0.95, 1.45].map((u): P[] => [[rx + rr * u, ry - rr * (1 + 0.28 * u)], [rx + rr * (u + 0.86), ry - rr * (0.42 + 0.28 * u)], [rx + rr * (u + 0.5), ry + rr * (0.86 - 0.28 * u)]]), 3.4 * k), soft(ring(rx, ry, rr, rr, 16), 'paper', 2.1, 6), ink(Array.from({ length: 20 }, (_, i): P => { const t = i * 0.7; const q = rr * (0.8 - i * 0.036); return [rx + Math.cos(t + 1.6) * q, ry + Math.sin(t + 1.6) * q]; }), 1.9 * k),
      slab(put([[-6, 0], [-5.4, -6.4], [4.6, -6.4], [5, 0]]), 'ochre', 1.9), sits(priscilla, 1, 'deeper'), veil(priscilla, 'glow', -1, 0.7),
      soft(put([[1.8, -10.6], [5, -11.4], [9.6, -9.8], [11.6, -6], [12.6, -1], [15, 1.2], [8, 1.8], [6.4, -4], [4, -7.4]]), 'shade', 2, 6), folds([put([[4, -10.6], [6.4, -7], [8.4, 0.8]]), put([[7.4, -10], [9.2, -6], [11, 1]])], 3.4 * k),
      reach(priscilla, 1, [[2.4, -13.4], [3.4, -10], [6, -9.4]], 2.1), thread([seam, [(seam[0] * 1.3 + hand[0] * 0.7) / 2, (seam[1] + hand[1]) / 2 - 1], hand], { w, taper: 0 }), thread(put([[5, -9], [6.4, -7.4], [7.8, -7], [9.4, -5]]), { w, taper: 0 }), reach(priscilla, 1, [[2.6, -14.6], [6.6, -13.4], [10.4, -15.4]], 2.1), line([hand, [hand[0] + 9 * k, hand[1] - 8 * k]], 2.2 * k)].join(''); };
  return {
    ref: 'Acts 18:2-3, 18',
    wide: draw(WIDE_X, [[-130, 116], [-20, 96], [90, 112], [200, 88], [520, 98]], [[-36, 184, 58, 58, 'paper'], [32, 184, 50, 78, 'shade']], 184, 289, [120, 194, 300, 146], [250, 52, 104], [[140, 104, 22], [346, 118, 22]], [186, 226, 124], [66, 272, 152], [262, 250, 25], jar(362, 212, 1, 'deeper'), [[24, 214], [360, 276]], 1, 3.4),
    tall: draw(TALL_X, [[-150, 326], [-20, 292], [90, 316], [200, 276], [600, 290]], [[-70, 456, 100, 98, 'paper'], [46, 456, 70, 134, 'shade']], 456, 689, [136, 474, 420, 272], [286, 86, 184], [[158, 306, 34], [410, 324, 34]], [206, 534, 196], [84, 654, 226], [300, 622, 38], jar(422, 508, 1.7, 'deeper'), [[30, 506], [410, 670]], 1.6, 5),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/44-listening-to-a-sermon': onThePlatform,
  'new/46-singing-together': withTambourines,
  'new/11-gifts-and-serving': basinAndTowel,
  'new/12-sharing-your-faith': amongTheAltars,
  'new/117-telling-your-story': heTellsItHimself,
  'new/130-inviting-friends': onePlantsOneWaters,
  'new/29-small-groups': liftedUp,
  'new/88-generations-in-church': oneGenerationTellsAnother,
  'new/32-the-church-year': theYearInABook,
  'new/33-recognizing-false-teaching': theySearch,
  'new/38-conflict-in-church': twoRoads,
  'new/68-praying-for-leaders': prayForUs,
  'new/56-disagreeing-in-love': oneTable,
  'new/48-hurt-in-church': theBentReed,
  'new/120-changing-churches': newTownSameWork,
};
/** The other pictures of the unit "church" for new believers, by lesson id. */
export const NEW_CHURCH_TOO = slimmed(DRAWN);

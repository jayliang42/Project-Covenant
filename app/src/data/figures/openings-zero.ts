// The opening pictures of the path for guests (seeking), unit "zero". The rules are at the top of openings.ts.
// Most of these scenes come from the first section of the lesson and are set in our own day. God and Jesus are not drawn,
// nobody has a face, and the marks on paper are no letters. The formula on the board of lesson 85 is the only
// writing, and nobody has to read it. No picture answers a question of its lesson.
import { type P } from './pen.ts';
import { blot, box, corner, ink, line, move, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { face, far, folds, on, palm, reach, sleeve, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, hat, rests, sky, veil, wound } from './openings22.ts';

/** Colours that stay light on a dark page: snow, chalk, a lit screen, the moon. */
const salt = (art: string) => `<g class="salt">${art}</g>`;
const floor = ([L, R]: [number, number], y: number, bottom: number, cls: string) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);

/** A head cloth seen from behind: no face to be seen. */
const hood = (a: At, cls: string, v = 0) => { const put = (o: P[]) => on(a)(o.map(([p, q]): P => [p, q + v])); return soft(put([[-3.3, -18.6], [-3.7, -21.4], [-2.4, -23.8], [0, -24.6], [2.4, -23.8], [3.7, -21.4], [3.3, -18.6], [3.8, -15.4], [0, -14.6], [-3.8, -15.4]]), cls, 1.8, 5) + folds([put([[-3.6, -20.6], [0, -19.8], [3.6, -20.6]]), put([[-0.6, -18.6], [-1, -15.6]]), put([[1.2, -18.6], [1.8, -15.8]])], 1.3); };
/** A turban seen from behind. */
const cap = (a: At, cls: string) => { const put = on(a); return soft(put([[-3.4, -19.6], [-3.8, -21.6], [-2.4, -24], [0, -24.8], [2.4, -24], [3.8, -21.6], [3.4, -19.6], [0, -18.8]]), cls, 1.8, 5) + folds([put([[-3.4, -21], [0.6, -20.6], [3.2, -23]]), put([[-2.6, -23], [0.6, -22.6]])], 1.3); };

// ---------- 81: the dinner table from the guest's chair; four people across the table have bowed their heads and folded their hands, and the guest has laid his chopsticks down beside his bowl; they are the thread ----------
const beforeTheMeal = (): Opening => {
  /** Someone at the table, seen from the side: the head is bent and the hands are folded. */
  const bows = (a: At, dir: Side, cls: string, hair: string) => { const put = on(a, dir);
    /** The head and the hair are drawn upright and then bent forward from the neck. */
    const bent = (o: P[]) => put(move(turn(move(o, -0.6, 15.6), 36), 0.6, -15.4));
    return strokes([put([[0.8, -13], [4, -8], [9.6, -10.6]])], (2 * a[2]) / 24) + soft(put([[-5.4, 0], [-5.8, -7], [-5, -12.4], [-2.4, -15.8], [1.2, -15.6], [3.4, -12], [4, -6], [4.4, 0]]), cls, 2) + strokes([bent([[-0.2, -14.4], [1.8, -17]])], a[2] / 8) + blot(bent([...ring(2.6, -18.6, 3, 3.2, 14).slice(0, 13), [5.6, -18.6]])) + blot(bent([[5, -19.6], [6.5, -18.1], [5.2, -17.4]]))
      + (hair === 'bun' ? blot(bent(ring(-0.8, -20.6, 1.7, 1.7, 9))) : hair ? soft(bent([[-1, -16.6], [-1.2, -19.4], [0.2, -21.8], [3, -22.3], [5.2, -20.9], [3.4, -20.4], [2, -19], [1.2, -16.4]]), hair, 1.8, 5) + soft(bent(ring(-1.8, -20.6, 1.5, 1.4, 9)), hair, 1.8, 4) : '') + folds([put([[-3.4, -10], [-3.8, -3]])], 1.3)
      // Both hands are one shape, and light lines show the fingers laid between each other.
      + sleeve(a, dir, [[0, -12.6], [3, -7], [9, -9.6]], 2.2) + blot(put([[8, -8.4], [8.2, -10.8], [9.6, -12.8], [11.4, -13], [12.4, -11.4], [11.8, -9.2], [10, -8]])) + strokes([put([[9.8, -12.4], [10.2, -10.6]]), put([[10.8, -12.4], [11.2, -10.4]]), put([[11.8, -11.5], [11.9, -9.9]])], a[2] / 44, 'wash paper'); };
  const plate = (x: number, y: number, s: number, cls = 'paper') => soft(ring(x, y, 34 * s, 12 * s, 14), cls, 1.7, 6) + ink(ring(x, y, 24 * s, 7.4 * s, 12), { w: 1.1, closed: true });
  const fish = (x: number, y: number, s: number) => plate(x, y, s * 1.4) + soft(move([[-30, 0], [-16, -9], [4, -9], [20, -2], [31, -9], [29, 0], [32, 6], [20, 1], [4, 7], [-16, 7]], x, y - 2 * s, s), 'deeper', 1.7, 5) + folds([move([[-17, -7], [-13, -1], [-17, 5]], x, y - 2 * s, s), move([[-4, -4], [0, 2]], x, y - 2 * s, s), move([[5, -4], [9, 2]], x, y - 2 * s, s)], 1.3);
  const bowl = (x: number, y: number, s: number, cls: string) => soft(move([[-24, -16], [-20, -4], [-10, 4], [10, 4], [20, -4], [24, -16]], x, y, s), cls, 1.8, 5) + soft(ring(x, y - 16 * s, 24 * s, 8 * s, 12), 'paper', 1.7, 5) + salt(soft(move([[-19, -16], [-12, -24], [0, -27], [12, -24], [19, -16], [0, -11]], x, y, s), 'paper', 1.5, 5));
  const steam = (x: number, y: number, s: number) => strokes([[[-8, 0], [-4, -9], [-9, -18], [-5, -27]], [[7, 0], [11, -9], [6, -18], [10, -27]]].map((o) => move(o as P[], x, y, s)), 1.4);
  const greens = (x: number, y: number, s: number) => plate(x, y, s * 1.1) + [[-14, -2], [12, -3], [0, -8], [-3, 1]].map(([u, v], i) => soft(move(turn([[-11, 0], [-3, -6], [9, -4], [12, 1], [2, 5]], i * 34 - 40), x + u * s, y + v * s, s), i % 2 ? 'deep' : 'deeper', 1.4, 4)).join('');
  const lampOver = (x: number, y: number, s: number) => line([[x, -140], [x, y]], 2 * s) + slab(move([[-7, 0], [7, 0], [28, 24], [-28, 24]], x, y, s), 'ochre', 1.9);
  const draw = (X: [number, number], wall: number, bottom: number, edge: P[], lamp: [number, number, number], folk: [At, Side, string, string][], dishes: string, [x, y, s]: [number, number, number], w: number) => { const put = (o: P[]) => move(o, x, y, s);
    return [flat('glow', X[0], X[1], -140, wall + 4), floor(X, wall, bottom, 'shade'), lampOver(...lamp), ...folk.map((o) => bows(...o)), far('ochre', edge, bottom), dishes,
      bowl(x, y, s * 1.3, 'water'), slab(put([[52, 6], [52, 0], [62, 0], [62, 6]]), 'deep', 1.5), thread(put([[46, 0], [82, -3], [120, -6]]), { w, taper: 0.4 }), thread(put([[47, 9], [84, 5], [122, 1]]), { w, taper: 0.4 })].join(''); };
  return {
    ref: 'Proverbs 18:17',
    wide: draw(WIDE_X, 150, 289, [[-72, 289], [-46, 240], [20, 200], [110, 180], [195, 176], [280, 180], [370, 200], [436, 240], [462, 289]], [195, 10, 0.9], [[[134, 238, 156], 1, 'paper', 'bun'], [[254, 230, 122], -1, 'ochre', ''], [[42, 248, 166], 1, 'water', 'shade'], [[350, 246, 172], -1, 'deep', '']], steam(116, 203, 0.8) + greens(66, 226, 0.9) + fish(204, 212, 0.95) + greens(334, 222, 0.8) + bowl(124, 226, 0.7, 'shade'), [150, 266, 1], 4.6),
    tall: draw(TALL_X, 350, 689, [[-130, 689], [-96, 560], [-10, 480], [110, 444], [225, 436], [340, 444], [460, 480], [546, 560], [580, 689]], [225, 104, 1.6], [[[156, 530, 232], 1, 'paper', 'bun'], [[294, 520, 184], -1, 'ochre', ''], [[46, 552, 246], 1, 'water', 'shade'], [[406, 548, 256], -1, 'deep', '']], steam(104, 492, 1.2) + greens(330, 494, 1.2) + bowl(110, 528, 1.1, 'shade') + fish(240, 540, 1.4) + greens(400, 562, 1.1), [148, 640, 1.6], 6.6),
  };
};

// ---------- 82: a hospital room at night; the mother sits up against the raised end of her bed with a cup in her hand; the chair for the visitor has a jacket over its back, and on the side table are a box of medicine and a phone; the thread is the cable of the phone ----------
const byHerBed = (): Opening => {
  /** An empty chair that faces us, with a jacket over one corner of its back. */
  const chair = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, s); return strokes([put([[-20, -46], [-21, -12]]), put([[20, -46], [21, -12]])], 5 * s) + [-22, 22].map((u) => slab(put([[u - 4, -48], [u - 4, -108], [u + 4, -108], [u + 4, -48]]), 'ochre', 1.8)).join('') + slab(put([[-26, -92], [-26, -106], [26, -106], [26, -92]]), 'ochre', 1.8) + slab(put([[-19, -70], [-19, -80], [19, -80], [19, -70]]), 'ochre', 1.8)
    + soft(put([...corner(-2, -106), [14, -112], ...corner(32, -108), [36, -84], ...corner(37, -58), [20, -55], ...corner(0, -58), [2, -84]]), 'glow', 1.9, 6) + folds([put([[16, -108], [18, -82], [17, -57]]), put([[27, -98], [30, -72]])], 1.4)
    + slab(put([[-24, -50], [24, -50], [32, -36], [-32, -36]]), 'ochre', 1.9) + slab(put([[-32, -30], [-32, -36], [32, -36], [32, -30]]), 'ochre', 1.8) + strokes([put([[-28, -30], [-29, 2]]), put([[28, -30], [29, 2]])], 5.4 * s); };
  const draw = (X: [number, number], low: number, bottom: number, win: [number, number, number, number], [bx, by, s]: [number, number, number], [tx, ty, u]: [number, number, number], seat: [number, number, number], moonAt: [number, number, number], k: number, w: number) => { const [x, y, a, b] = win; const put = (o: P[]) => move(o, bx, by, s); const at = (o: P[]) => move(o, tx, ty, u);
    return [flat('deep', X[0], X[1], -140, low + 4), floor(X, low, bottom, 'shade'), slab(box(x - 6 * k, y + 6 * k, a + 12 * k, b + 12 * k), 'paper', 1.9), slab(box(x, y, a, b), 'night', 1.8), salt(shape('wash paper', ring(...moonAt, moonAt[2], 16)) + [0.14, 0.32, 0.52, 0.86].map((q, i) => shape('wash paper', ring(x + a * q, y - b * (0.2 + rnd(i + 5) * 0.5), 1.3 * k, 1.3 * k, 6))).join('')), slab(box(x + a / 2 - 2 * k, y, 4 * k, b), 'paper', 1.4),
      // The stand with the bag of fluid; its tube runs to her hand.
      strokes([put([[132, -44], [132, -176]]), put([[132, -176], [112, -176], [112, -166]])], 2.6 * s), salt(soft(put([...corner(103, -166), ...corner(121, -166), [122, -144], [112, -134], [102, -144]]), 'paper', 1.7, 5)),
      // The bed with its head end raised, the pillow, and the woman who leans against it.
      strokes([put([[16, -30], [16, -4]]), put([[214, -30], [214, -4]])], 6 * s), blot(put(ring(16, -3, 6, 6, 9))), blot(put(ring(214, -3, 6, 6, 9))), slab(put([[6, -24], [6, -126], [16, -126], [16, -24]]), 'paper', 1.9), slab(put([[212, -24], [212, -78], [222, -78], [222, -24]]), 'paper', 1.9), slab(put([[14, -28], [14, -42], [214, -42], [214, -28]]), 'shade', 1.9),
      slab(put([[16, -42], [16, -112], [27, -118], [82, -58], [213, -58], [213, -42]]), 'paper', 1.9), salt(soft(put([[24, -112], [22, -128], [32, -136], [46, -128], [60, -104], [60, -92], [50, -90]]), 'paper', 1.9)),
      soft(put([...corner(88, -44), [58, -76], [52, -92], [60, -104], [76, -102], [90, -84], [102, -62], ...corner(104, -44)]), 'glow', 2, 6), strokes([put([[55, -114], [64, -98]])], 9 * s), blot(put(ring(53, -124, 12, 13, 14))), blot(put([[62, -130], [68, -123], [62, -119]])), soft(put([[44, -110], [37, -122], [42, -136], [54, -141], [63, -135], [56, -131], [50, -122], [50, -111]]), 'shade', 1.7, 5),
      soft(put([...corner(82, -40), [84, -62], [104, -72], [134, -84], [150, -84], [168, -70], [190, -72], [206, -70], ...corner(213, -56), ...corner(214, -36), [150, -33], ...corner(84, -36)]), 'water', 2), folds([put([[140, -76], [134, -58]]), put([[150, -78], [164, -58], [178, -54]]), put([[188, -64], [199, -56]])], 1.4),
      // One hand lies on the blanket and has the tube, the other one holds the cup.
      strokes([put([[78, -88], [92, -72], [114, -76]])], 8 * s), blot(put(ring(118, -77, 6, 4.6, 9))), folds([put([[112, -134], [113, -112], [122, -96], [119, -80]])], 1.7),
      slab(put([[86, -106], [84, -122], [100, -122], [98, -106]]), 'deeper', 1.8), strokes([put([[66, -94], [74, -78], [90, -104]])], 8 * s), blot(put(ring(91, -109, 5.4, 5.6, 9))),
      // The side table.
      slab(at([[-34, 0], [-34, -62], [34, -62], [34, 0]]), 'ochre', 2), slab(at([[-39, -62], [-39, -69], [39, -69], [39, -62]]), 'ochre', 1.9), folds([at([[-30, -36], [30, -36]])], 1.6), blot(at(ring(0, -48, 2.6, 2.6, 7))), blot(at(ring(0, -22, 2.6, 2.6, 7))),
      slab(at([[-32, -69], [-32, -93], [2, -93], [2, -69]]), 'paper', 1.8), slab(at([[-32, -93], [-26, -99], [8, -99], [2, -93]]), 'paper', 1.5), slab(at([[2, -69], [2, -93], [8, -99], [8, -75]]), 'shade', 1.5), blot(at([[-18, -87], [-13, -87], [-13, -83.5], [-9.5, -83.5], [-9.5, -78.5], [-13, -78.5], [-13, -75], [-18, -75], [-18, -78.5], [-21.5, -78.5], [-21.5, -83.5], [-18, -83.5]]), false),
      slab(at([[45, -84], [45, -98], [57, -98], [57, -84]]), 'paper', 1.6), thread(at([[28, -71], [34, -60], [44, -56], [51, -68], [51, -90]]), { w, taper: 0.1 }), slab(at([[15, -69], [19, -101], [35, -101], [31, -69]]), 'deeper', 1.9), salt(shape('wash paper', at([[18.4, -73], [21.6, -97], [32, -97], [28.6, -73]]), false)), chair(...seat)].join(''); };
  return {
    ref: 'Luke 1:3-4',
    wide: draw(WIDE_X, 206, 289, [276, 104, 98, 78], [116, 256, 1.1], [42, 252, 1], [318, 284, 0.98], [348, 58, 12], 1, 3.4),
    tall: draw(TALL_X, 470, 689, [232, 270, 170, 140], [126, 590, 1.42], [48, 590, 1.24], [336, 676, 1.5], [354, 182, 20], 1.6, 5),
  };
};

// ---------- 83: in Beijing in 1606 a desk seen from above; on the left two hands with a printed book, one points at a triangle; on the right two hands with paper, and the right one writes with a brush; the triangle in the book is the thread ----------
const lineByLine = (): Opening => {
  type Pose = 'flat' | 'points' | 'brush';
  /** A hand that comes from the left (dir 1) or from the right, in a wide sleeve. */
  const hand = (x: number, y: number, s: number, dir: Side, deg: number, pose: Pose, cls: string, long: number) => { const put = (o: P[]) => move(turn(o, deg), x, y, dir * s, s); const finger = (o: P[], w = 7.4) => strokes([put(o)], w * s);
    const cuff = [...corner(-150, -34), [-90, -31], ...corner(-26, -25), [-22, 0], ...corner(-27, 27), [-90, 40], ...corner(-150, 44)].map(([u, v]): P => [u < -30 ? -26 + (u + 26) * long : u, v]);
    return ink(put([[-34, 0], [-14, 0], [0, 0]]), { w: 17 * s, taper: 0 }) + blot(put([[-10, -9], [2, -12], [12, -10], [15, 0], [12, 10], [0, 11], [-10, 8]])) + (pose === 'flat' ? finger([[8, -7.6], [22, -12], [33, -14]]) + finger([[10, -2.6], [26, -4.6], [39, -5.4]]) + finger([[10, 2.6], [26, 3.4], [37, 4.4]]) + finger([[8, 7], [20, 10], [29, 13]], 6.6) + finger([[-6, -8], [2, -18], [11, -23]], 7)
      : pose === 'points' ? finger([[8, -5], [24, -6], [43, -6]]) + blot(put([[8, -3], [20, -2], [22, 3], [19, 10], [8, 11]])) + finger([[-4, -9], [5, -17], [17, -17]], 7) : blot(put([[6, -10], [18, -12], [24, -7], [23, 2], [18, 9], [6, 10]])) + finger([[0, 9], [10, 15], [23, 9]], 7))
      + soft(put(cuff), cls, 2.1) + folds([put([[-60, -20], [-34, -14]]), put([[-64, 18], [-36, 12]])], 1.5) + slab(put([[-29, -24], [-22, -24], [-20, 0], [-22, 25], [-29, 26]]), 'paper', 1.7); };
  const tri: P[] = [[-20, 15], [21, 15], [3, -20]];
  const draw = (X: [number, number], bottom: number, book: [number, number, number, number], sheet: [number, number, number, number], left: [Parameters<typeof hand>, Parameters<typeof hand>], right: [Parameters<typeof hand>, Parameters<typeof hand>], [ix, iy, is]: [number, number, number], brush: P[], k: number, w: number) => { const pb = (o: P[]) => move(turn(o, book[3]), book[0], book[1], book[2]); const ps = (o: P[]) => move(turn(o, sheet[3]), sheet[0], sheet[1], sheet[2]);
    const ends = brush;
    return [far('ochre', [[X[0], -140], [100, -140], [X[1], -140]], bottom), folds(Array.from({ length: 9 }, (_, i): P[] => { const x = X[0] + rnd(i + 2) * (X[1] - X[0]); const y = -100 + (i / 9) * (bottom + 90); return [[x, y], [x + 60 * k, y + 1.5], [x + 120 * k, y]]; }), 1.1),
      // The book from Europe: lines across the page, and a figure.
      slab(pb([[-84, 52], [-84, -54], [84, -54], [84, 52]]), 'deeper', 2), soft(pb([...corner(-78, 48), ...corner(-78, -50), [-40, -53], ...corner(0, -47), ...corner(0, 51), [-40, 46]]), 'paper', 1.8), soft(pb([...corner(78, 48), ...corner(78, -50), [40, -53], ...corner(0, -47), ...corner(0, 51), [40, 46]]), 'paper', 1.8), folds([-38, -28, -18, -8, 2, 12, 22, 32].map((v, i) => pb([[-68, v], [i % 4 === 3 ? -34 : -12, v + 1]])).concat([-38, -28, 26, 36].map((v) => pb([[14, v], [66, v]]))), 1.5), thread(pb([...tri, tri[0]].flatMap(([u, v]) => corner(u + 40, v - 1))), { w, taper: 0 }),
      // The Chinese sheet: columns from the right, and the same figure.
      slab(ps([[-62, 74], [-62, -74], [62, -74], [62, 74]]), 'paper', 1.9), edges2(ps(tri.map(([u, v]): P => [u - 34, v - 44])), 1.8), strokes([48, 32, 16, 0].flatMap((u, c) => Array.from({ length: c === 3 ? 4 : 9 }, (_, i) => i).filter((i) => c < 2 || i > 0).flatMap((i): P[][] => { const v = -62 + i * 14.4; const t = rnd(c * 11 + i) * 3; return [ps([[u - 4, v - 4 + t * 0.4], [u + 4, v - 5 + t * 0.4]]), ps([[u + 1 - t, v - 0.6], [u - 4 + t, v + 4.6]]), ps([[u + 1.4, v + 0.4], [u + 5, v + 4 - t * 0.6]])]; })), 1.9 * sheet[2]),
      // Inkstone.
      slab(move([[-34, 24], [-34, -24], [34, -24], [34, 24]], ix, iy, is), 'shade', 2), blot(move(ring(-7, 0, 20, 16, 14), ix, iy, is)), slab(move(turn([[-6, 15], [-6, -15], [6, -15], [6, 15]], -14), ix + 20 * is, iy - 6 * is, is), 'deeper', 1.7),
      hand(...left[0]), hand(...left[1]), hand(...right[0]),
      ink([ends[0], ends[1]], { w: 6.4 * k, taper: 0.1 }), ink([ends[1], ends[2]], { w: 6 * k, taper: 0.9 }), hand(...right[1])].join(''); };
  const edges2 = (o: P[], w: number) => line([...o, o[0]], w);
  return {
    ref: 'Psalm 111:2',
    wide: draw(WIDE_X, 289, [112, 118, 1.12, -4], [296, 138, 1.02, 3], [[84, 236, 1, 1, -30, 'flat', 'deeper', 1.6], [102, 150, 1, 1, -24, 'points', 'deeper', 1.6]], [[356, 206, 1, -1, -14, 'flat', 'glow', 1.6], [335, 96, 1, -1, 14, 'brush', 'glow', 1.6]], [190, 244, 0.9], [[340, 50], [304, 119], [296, 133]], 1, 3.8),
    tall: draw(TALL_X, 689, [168, 210, 1.7, -4], [288, 470, 1.66, 3], [[104, 386, 1.5, 1, -30, 'flat', 'deeper', 1.6], [150, 256, 1.5, 1, -24, 'points', 'deeper', 1.6]], [[384, 580, 1.5, -1, -14, 'flat', 'glow', 1.6], [348, 404, 1.5, -1, 14, 'brush', 'glow', 1.6]], [96, 566, 1.5], [[350, 334], [300, 440], [289, 459]], 1.6, 5.6),
  };
};

// ---------- 84: an open drawer with an old letter tied with string and a pair of reading glasses; the string is the thread ----------
const herLetter = (): Opening => {
  const draw = (X: [number, number], top: number, bottom: number, [a, b]: [[number, number], [number, number]], [back, front]: [number, number], face2: number, env: [number, number, number, number], spec: [number, number, number, number], extra: [number, number, number], k: number, w: number, over: string) => { const pe = (o: P[]) => move(turn(o, env[3]), env[0], env[1], env[2]); const pg = (o: P[]) => move(turn(o, spec[3]), spec[0], spec[1], spec[2]); const mid = (b[0] + b[1]) / 2;
    return [flat('water', X[0], X[1], -140, top + 6), over, far('ochre', [[X[0], top], [100, top + 1], [X[1], top]], bottom), slab([[X[0], top + 13 * k], [X[0], top], [X[1], top], [X[1], top + 13 * k]], 'ochre', 1.9),
      // The dark of the chest above the drawer, then the drawer: floor, two sides, front.
      slab([[a[0] - 9 * k, back + 6 * k], [a[0] - 9 * k, back - 16 * k], [a[1] + 9 * k, back - 16 * k], [a[1] + 9 * k, back + 6 * k]], 'deeper', 1.9), slab([[a[0], back], [a[1], back], [b[1], front], [b[0], front]], 'shade', 2), slab([[a[0], back], [a[0] - 9 * k, back], [b[0] - 13 * k, front], [b[0], front]], 'glow', 1.8), slab([[a[1], back], [a[1] + 9 * k, back], [b[1] + 13 * k, front], [b[1], front]], 'glow', 1.8),
      soft(pe([[-76, 46], [-72, 52], [80, 54], [82, 48], [78, -40]]), 'deep', 0.4), slab(pe([[-76, 46], [-76, -46], [76, -46], [76, 46]]), 'glow', 2.1), folds([pe([[-75, 45], [-14, -2]]), pe([[75, 45], [14, -2]])], 1.6), slab(pe([[-76, -46], [76, -46], [6, 10], [-6, 10]]), 'paper', 1.9), folds([pe([[-66, 34], [-58, 28]]), pe([[52, 36], [62, 32]])], 1.2),
      thread(pe([[-77, 20], [-30, 22], [30, 20], [77, 21]]), { w, taper: 0 }), thread(pe([[-36, -47], [-37, 0], [-36, 47]]), { w, taper: 0 }), thread(pe([[-36, 21], [-52, 8], [-56, 18], [-36, 21], [-18, 9], [-14, 19], [-36, 21]]), { w: w * 0.9, taper: 0 }), thread(pe([[-36, 21], [-44, 32], [-46, 42]]), { w: w * 0.9 }), thread(pe([[-36, 21], [-28, 32], [-29, 41]]), { w: w * 0.9 }),
      // The glasses, folded.
      strokes([pg([[-38, -6], [-34, -26], [10, -30], [32, -26]]), pg([[38, -6], [36, -20], [-6, -23], [-30, -19]])], 3.2 * spec[2]), ...[-20, 20].map((u) => soft(pg(ring(u, 0, 17, 15, 12)), 'day', 3.4 * spec[2], 5)), strokes([pg([[-4, -2], [0, -6], [4, -2]])], 3.4 * spec[2]), folds([pg([[-27, 2], [-20, -7]]), pg([[13, 2], [20, -7]])], 1.3),
      // A button.
      soft(ring(extra[0], extra[1], 9 * extra[2], 8 * extra[2], 10), 'water', 1.8, 4), ...[-2.6, 2.6].map((u) => blot(ring(extra[0] + u * extra[2], extra[1], 1.3 * extra[2], 1.3 * extra[2], 6))),
      slab([[b[0] - 15 * k, front + face2], [b[0] - 15 * k, front], [b[1] + 15 * k, front], [b[1] + 15 * k, front + face2]], 'ochre', 2.1), slab([[b[0] - 1 * k, front + face2 - 9 * k], [b[0] - 1 * k, front + 11 * k], [b[1] + 1 * k, front + 11 * k], [b[1] + 1 * k, front + face2 - 9 * k]], 'glow', 1.5), soft(ring(mid, front + face2 * 0.54, 10 * k, 9 * k, 11), 'shade', 1.9, 5)].join(''); };
  const vase = (x: number, y: number, s: number) => strokes([[[0, -40], [-4, -64], [-16, -82]], [[2, -40], [6, -70], [2, -96]], [[4, -40], [14, -60], [24, -70]]].map((o) => move(o as P[], x, y, s)), 1.6 * s) + [[-16, -84], [2, -98], [25, -72], [-6, -66]].map(([u, v]) => soft(ring(x + u * s, y + v * s, 6 * s, 5 * s, 7), 'glow', 1.4, 4)).join('') + soft(move([[-9, 0], [-16, -14], [-14, -30], [-6, -38], [-8, -44], [10, -44], [8, -38], [16, -30], [18, -14], [11, 0]], x, y, s), 'deeper', 1.9, 6);
  return {
    ref: 'Genesis 1:1',
    wide: draw(WIDE_X, 44, 289, [[74, 316], [46, 344]], [88, 214], 58, [148, 154, 1.02, -5], [280, 166, 0.98, 8], [266, 112, 1], 1, 3.6, vase(338, 46, 0.8)),
    tall: draw(TALL_X, 250, 689, [[74, 376], [40, 410]], [330, 560], 92, [184, 418, 1.36, -5], [282, 514, 1.42, 8], [92, 522, 1.6], 1.6, 5.2, vase(352, 254, 1.7)),
  };
};

// ---------- 85: a physics room; one line of chalk on the board, an apple on the desk, and a thin moon by day in the window; the thread is the line in red chalk under the formula ----------
const oneLine = (): Opening => {
  const apple = (x: number, y: number, s: number) => soft(move([[0, -30], [-10, -35], [-22, -30], [-26, -16], [-20, -3], [-9, 1], [0, -2], [9, 1], [20, -3], [26, -16], [22, -30], [10, -35]], x, y, s), 'ochre', 2.1, 5) + strokes([move([[0, -29], [1, -37], [5, -45]], x, y, s)], 3 * s) + soft(move([[4, -38], [12, -47], [24, -46], [16, -38]], x, y, s), 'deeper', 1.5, 4) + folds([move([[-17, -24], [-19, -15], [-16, -8]], x, y, s)], 1.5);
  const chalk = (x: number, y: number, s: number, w: number) => { const put = (o: number[][]) => move(o as P[], x, y, s);
    return salt(strokes([put([[-90, -17], [-91, 16]]), put([[-90, -17], [-73, -18]]), put([[-90, -2], [-77, -3]]), put([[-60, -5], [-42, -6]]), put([[-60, 5], [-42, 4]]), put([[-12, -14], [-20, -18], [-28, -10], [-29, 4], [-22, 14], [-12, 11], [-11, 1], ...corner(-18, 1)]), put([[8, 0], [46, -1], [86, 0]]), put([...corner(20, -7), ...corner(22, -26), ...corner(29, -13), ...corner(36, -26), ...corner(38, -7)]), put([...corner(52, -7), [53, -17], [58, -18], ...corner(60, -8), [62, -17], [67, -18], ...corner(69, -7)]), put([[40, 11], [41, 28]]), put([[41, 18], [45, 12], [51, 13]]), put([[57, 7], [62, 5], [63, 10], ...corner(57, 16), [65, 15]])], w, 'wash paper')); };
  const draw = (X: [number, number], low: number, bottom: number, board: [number, number, number, number], text: [number, number, number], win: [number, number, number, number], moonAt: [number, number, number], hill: P[], desk: [number, number, number, number], fruit: [number, number, number], k: number, w: number) => { const [x, y, a, b] = board; const [p, q, c, d] = win; const [u, v, e, f] = desk;
    return [flat('glow', X[0], X[1], -140, low + 4), floor(X, low, bottom, 'shade'), slab(box(p - 7 * k, q + 7 * k, c + 14 * k, d + 14 * k), 'paper', 2), slab(box(p, q, c, d), 'day', 1.8), salt(shape('wash paper', turn(ring(0, 0, 10, 10, 20).map(([m, n]): P => [m < 0 ? -m * 0.42 : m, n]), 24).map(([m, n]): P => [moonAt[0] + (m * moonAt[2]) / 10, moonAt[1] + (n * moonAt[2]) / 10]))), soft([...corner(p + 1, q - 1), ...hill, ...corner(p + c - 1, q - 1)], 'deep', 1.4, 5), slab(box(p + c / 2 - 2.4 * k, q, 4.8 * k, d), 'paper', 1.5),
      slab(box(x - 8 * k, y + 8 * k, a + 16 * k, b + 16 * k), 'ochre', 2.1), salt(blot(box(x, y, a, b), false)), chalk(...text, 3.6 * text[2]), thread([[text[0] - 92 * text[2], text[1] + 38 * text[2]], [text[0], text[1] + 35 * text[2]], [text[0] + 92 * text[2], text[1] + 37 * text[2]]], { w, taper: 0.4 }), slab(box(x + a * 0.2, y + 13 * k, a * 0.6, 6 * k), 'ochre', 1.8), salt(slab(box(x + a * 0.56, y + 7 * k, 17 * k, 5 * k), 'paper', 1.3)),
      slab([[u + 8 * k, bottom - 8], [u + 8 * k, v + f], [u + e - 8 * k, v + f], [u + e - 8 * k, bottom - 8]], 'deep', 2), slab([[u, v + f], [u + 16 * k, v], [u + e - 16 * k, v], [u + e, v + f]], 'water', 2), slab([[u, v + f + 9 * k], [u, v + f], [u + e, v + f], [u + e, v + f + 9 * k]], 'deep', 1.9), apple(...fruit)].join(''); };
  return {
    ref: 'Psalm 8:3-4',
    wide: draw(WIDE_X, 204, 289, [22, 146, 226, 108], [135, 86, 1.02], [288, 148, 84, 108], [352, 72, 15], [[288, 132], [306, 122], [330, 130], [352, 118], [372, 126]], [60, 212, 250, 26], [196, 230, 1.1], 1, 4.4),
    tall: draw(TALL_X, 480, 689, [34, 416, 382, 160], [225, 326, 1.66], [264, 186, 130, 150], [360, 84, 24], [[264, 166], [294, 150], [330, 162], [364, 144], [394, 156]], [50, 512, 350, 48], [232, 548, 1.9], 1.6, 6.4),
  };
};

// ---------- 86. Mencius: a small child totters along a path to a low stone well, and some way behind a farmer has just seen it; his hoe falls and he starts forward with an open hand; the thread is the child's sash ----------
const theFarmerTurns = (): Opening => {
  const child = (x: number, y: number, s: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); return strokes([put([[-6, -12], [-9, 0], [-3, 0.6]]), put([[6, -12], [10, -4], [16, -3]])], 7 * s) + ink(put([[-9, -36], [-20, -42], [-27, -50]]), { w: 7 * s, taper: 0.1 }) + ink(put([[9, -36], [21, -40], [30, -46]]), { w: 7 * s, taper: 0.1 }) + soft(put([[-14, -9], [-12, -28], [-8, -40], [8, -40], [12, -28], [14, -9], [0, -6]]), 'glow', 2, 6) + thread(put([[-12.6, -24], [0, -21.6], [12.6, -24]]), { w, taper: 0 }) + thread(put([[-10, -23], [-16, -14], [-15, -5]]), { w: w * 0.9 }) + blot(put(ring(2, -54, 15, 15.4, 14))) + blot(put(ring(1, -72.5, 5.4, 5, 9))); };
  const well = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, s); return soft(put([[-52, -40], [-54, -8], [-34, 6], [0, 10], [34, 6], [54, -8], [52, -40]]), 'shade', 2.1) + soft(put(ring(0, -40, 53, 16, 16)), 'paper', 2, 6) + soft(put(ring(0, -40, 38, 9.6, 14)), 'deeper', 1.9, 6) + folds([put([[-53, -20], [-28, -8], [0, -5], [28, -8], [53, -20]]), put([[-30, -26], [-30, -9]]), put([[4, -23], [4, -6]]), put([[36, -27], [35, -11]]), put([[-14, -5], [-14, 9]]), put([[22, -7], [22, 7]])], 1.6); };
  const hoe = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, s); return strokes([put([[-74, 8], [44, -6]])], 5 * s) + blot(put([...corner(38, -10), [48, -11], [56, -4], [58, 8], ...corner(54, 25), ...corner(50, 24), [51, 8], [46, -1], ...corner(39, -1)])); };
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, homes: string, field2: P[][], trail: [P[], P[]], wellAt: [number, number, number], kid: [number, number, number], man: At, hoeAt: [number, number, number], grass: [number, number][], k: number, w: number) => { const put = on(man);
    return [flat('day', L, R, -140, hills[0][1] + 40), far('water', hills, bottom), homes, far('ochre', ground, bottom), folds(field2, 1.6), path('glow', ...trail), tufts(grass, k), well(...wellAt), child(...kid, w), hoe(...hoeAt),
      // The farmer starts forward on a long step; one hand is raised in alarm, the other has let go of the hoe.
      strokes([put([[-3, -8], [-8.4, -3.4], [-12, -0.4], [-10, 0.4]]), put([[2.4, -8], [6, -4.4], [5.4, 0], [8, 0.2]])], man[2] / 10), palm(man, 1, [[0, -14], [-4.4, -11.6], [-8.4, -12.8]], [[-7.8, -11.8], [-9.4, -11.2], [-11.8, -11.8], [-11.4, -12.6], [-12.4, -13.6], [-11.4, -14.2], [-9.8, -14.2], [-8, -13.8]]), soft(put([[-4.8, -6], [-3.4, -12], [-1, -16], [2.6, -17], [5.4, -14.4], [5, -9.6], [4, -5.4], [0, -4.6]]), 'water', 2, 6), face(man, 4.6, -19.2), hat([man[0] + (4.2 * man[2]) / 24, man[1] + (1.6 * man[2]) / 24, man[2]], 1), reach(man, 1, [[2.4, -14.2], [6.4, -11.8], [10, -13.4]], 2.1), strokes([put([[9.2, -13.8], [8.2, -14.8], [7.8, -16]]), ...[9.2, 10.1, 11, 11.8].map((u, i) => put([[u * 0.7 + 3.1, -13.8], [u, -15.8], [u + (i - 1) * 0.12, -17.2 - [0.4, 1, 0.9, 0.2][i]]]))], (0.86 * man[2]) / 24), blot(put(ring(10.2, -14.2, 1.5, 1.5, 9)))].join(''); };
  const rows = (x0: number, x1: number, y0: number, gap: number, n: number, k: number): P[][] => Array.from({ length: n }, (_, i): P[] => { const y = y0 + gap * i * (1 + i * 0.12); return [[x0, y], [(x0 + x1) / 2, y - 4 * k], [x1 - i * 14 * k, y - 2 * k]]; });
  const hut = (x: number, y: number, s: number) => slab(box(x, y, 44 * s, 24 * s), 'paper', 1.7) + slab(box(x + 16 * s, y, 11 * s, 16 * s), 'deeper', 1.4) + soft(move([...corner(-8, -22), [4, -30], [22, -44], [40, -30], ...corner(52, -22), [22, -25]], x, y, s), 'shade', 1.8, 5);
  return {
    ref: 'Micah 6:8',
    wide: draw(WIDE_X, [[-130, 112], [0, 88], [120, 108], [240, 78], [360, 102], [520, 90]], [[-130, 168], [60, 162], [220, 168], [520, 160]], 289, hut(196, 166, 0.9) + tree(286, 170, 0.62, 3), rows(-130, 96, 184, 17, 5, 1), [[[-130, 262], [80, 236], [230, 220], [520, 210]], [[-130, 300], [100, 298], [260, 286], [520, 282]]], [344, 246, 0.8], [232, 262, 0.84], [84, 260, 150], [106, 274, 0.7], [[238, 196], [372, 196], [140, 190]], 1, 4.2),
    tall: draw(TALL_X, [[-150, 296], [0, 256], [140, 288], [280, 240], [420, 280], [600, 262]], [[-150, 400], [70, 388], [250, 400], [600, 384]], 689, hut(238, 398, 1.5) + tree(392, 404, 1.02, 3), rows(-150, 100, 430, 27, 6, 1.6), [[[-150, 590], [90, 556], [270, 520], [600, 500]], [[-150, 730], [120, 716], [300, 690], [600, 676]]], [388, 590, 1.08], [268, 616, 1.12], [92, 622, 196], [122, 650, 0.96], [[300, 470], [430, 470], [180, 470]], 1.6, 5.8),
  };
};

// ---------- 87: a winter day; somebody has hung a knitted scarf over the knob of a closed door, and nobody is there; the red stripes of the scarf are the thread ----------
const noName = (): Opening => {
  /** One long narrow strip over the knob: both ends hang down, and both have a fringe. */
  const scarf = (x: number, y: number, s: number, w: number) => { const put = (o: P[]) => move(o, x, y, s);
    const end = (u: number, long: number, lean: number) => { const at = (p: number, v: number): P => [u + p + (lean * v) / long, v]; return salt(soft(put([at(-14, 6), ...corner(...at(-14.5, long)), ...corner(...at(14.5, long)), at(14, 6), at(8, -8), at(-8, -8)]), 'paper', 2, 7) + folds(Array.from({ length: Math.floor((long - 18) / 15) }, (_, i) => [-8, 0, 8].map((p) => put([at(p - 3, 13 + i * 15), ...corner(...at(p, 18 + i * 15)), at(p + 3, 13 + i * 15)]))).flat(), 1.2) + strokes([-12, -7.2, -2.4, 2.4, 7.2, 12].map((p, i) => put([at(p, long), at(p + (i % 2 ? 1 : -1), long + 12)])), 2.2 * s)) + [0.68, 0.77, 0.9].map((q) => thread(put([at(-14, long * q), at(14, long * q)]), { w, taper: 0 })).join(''); };
    return end(19, 92, 5) + end(-17, 122, -5) + salt(soft(put([[-31, 10], [-27, -10], [-12, -22], [12, -22], [28, -10], [33, 10], [20, 15], [8, 4], [-6, 4], [-18, 15]]), 'paper', 2, 6) + folds([put([[-22, 2], [-12, -11], [2, -14]]), put([[24, 2], [16, -9]])], 1.4)) + soft(put(ring(0, 1, 9, 9, 12)), 'ochre', 2, 4); };
  const draw = (X: [number, number], bottom: number, door: [number, number, number], low: number, step: number, pack: [number, number, number], flakes: number, light: string, k: number, w: number) => { const [x, a, top] = door; const f = 13 * k;
    const wall = Array.from({ length: 34 }, (_, i): P[] => { const u = X[0] + rnd(i + 4) * (X[1] - X[0]); const v = -110 + rnd(i + 50) * (low + 100); return [[u, v], [u + 20 * k, v]]; }).filter(([[u]]) => u + 24 * k < x - f || u > x + a + f);
    return [flat('water', X[0], X[1], -140, low + 6), folds(wall, 1.3), slab([[x - f, low], [x - f, top - f], [x + a + f, top - f], [x + a + f, low]], 'paper', 2), slab([[x, low], [x, top], [x + a, top], [x + a, low]], 'deeper', 2),
      ...[[0.14, 0.44], [0.56, 0.86]].flatMap(([p, q]) => [[0.1, 0.44], [0.56, 0.9]].map(([c, d]) => slab([[x + a * p, top + (low - top) * d], [x + a * p, top + (low - top) * c], [x + a * q, top + (low - top) * c], [x + a * q, top + (low - top) * d]], 'deep', 1.6))), light,
      scarf(...pack, w), slab([[X[0], bottom - 4], [X[0], low], [X[1], low], [X[1], bottom - 4]], 'shade', 1.9), slab([[x - 60 * k, step], [x - 44 * k, low], [x + a + 44 * k, low], [x + a + 60 * k, step]], 'glow', 1.9), slab([[x - 60 * k, step + 16 * k], [x - 60 * k, step], [x + a + 60 * k, step], [x + a + 60 * k, step + 16 * k]], 'glow', 1.9),
      // Snow against the wall, on the step and on the ground.
      salt(soft([...corner(X[0], bottom - 5), ...corner(X[0], low - 12 * k), [x - 120 * k, low - 14 * k], [x - 74 * k, low - 6 * k], [x - 58 * k, low + 10 * k], [x - 72 * k, step + 12 * k], [x - 40 * k, step + 20 * k], [x + a * 0.5, step + 17 * k], [x + a + 40 * k, step + 20 * k], [x + a + 72 * k, step + 12 * k], [x + a + 58 * k, low + 8 * k], [x + a + 76 * k, low - 8 * k], [x + a + 130 * k, low - 15 * k], ...corner(X[1], low - 12 * k), ...corner(X[1], bottom - 5), [x, bottom - 2]], 'paper', 1.7)),
      salt(Array.from({ length: flakes }, (_, i) => { const u = X[0] + rnd(i + 9) * (X[1] - X[0]); const v = -120 + rnd(i + 90) * (low + 110); return shape('wash paper', ring(u, v, (1.8 + rnd(i) * 1.6) * k, (1.8 + rnd(i) * 1.6) * k, 6)); }).join(''))].join(''); };
  const lantern = (x: number, y: number, s: number) => line(move([[-16, -22], [0, -22], [0, -14]], x, y, s), 2.6 * s) + slab(move([[-9, 14], [-11, -9], [11, -9], [9, 14]], x, y, s), 'ochre', 1.8) + soft(move([[-14, -9], [0, -17], [14, -9]], x, y, s), 'shade', 1.6, 5);
  return {
    ref: 'John 1:18',
    wide: draw(WIDE_X, 289, [138, 116, -24], 196, 236, [196, 48, 1.06], 60, lantern(300, 70, 1), 1, 4.2),
    tall: draw(TALL_X, 689, [134, 182, 146], 508, 566, [225, 296, 1.5], 90, lantern(390, 270, 1.6), 1.6, 6),
  };
};

// ---------- 88. Mark 2: from the dark street the open doorway shows part of a long table that runs on out of sight, with people on both sides; nobody is set apart or in the middle; the thread ties back the curtain ----------
const manyAtTable = (): Opening => {
  const cup = (x: number, y: number, s: number, cls = 'deeper') => soft(move([[-7, -13], [7, -13], [5, 0], [-5, 0]], x, y, s), cls, 1.5, 5);
  const bread = (x: number, y: number, s: number) => soft(ring(x, y, 15 * s, 7 * s, 10), 'ochre', 1.6, 5) + folds([-5, 3].map((u): P[] => [[x + (u - 1) * s, y - 3 * s], [x + (u + 2) * s, y + 2 * s]]), 1.3);
  const dish = (x: number, y: number, s: number) => soft(ring(x, y, 25 * s, 9 * s, 12), 'water', 1.8, 5) + soft(ring(x, y - 2 * s, 17 * s, 5.4 * s, 10), 'glow', 1.4, 5);
  const draw = (X: [number, number], bottom: number, door: [number, number, number], ground: number, room: number, table: P[], leg: number, behind: [At, Side, string, string, Side][], sides: [At, Side, string, string, Side][], front: [At, string][], food: string, lampAt: [number, number, number], k: number, w: number) => { const [a, b, top] = door; const f = 15 * k; const [lx, ly, ls] = lampAt; const [, , br, bl] = table;
    const guest = ([p, dir, cls, cloth, side]: [At, Side, string, string, Side]) => rests(p, dir, cls) + (cloth === 'paper' || cloth === 'shade' ? veil(p, cloth, side, 0.6 * dir, -15.8) : wound(p, cloth, 0.6 * dir, 5)) + reach(p, dir, [[1.6, -9.8], [3.6, -7.2], [7.4, -8.4]], 2);
    const fold = (dir: Side, x: number) => { const put = (o: P[]) => o.map(([u, v]): P => [x + dir * u * k, v]); const h = ground - top; return soft(put([...corner(0, top), ...corner(44, top), [36, top + h * 0.2], [16, top + h * 0.42], [18, top + h * 0.56], ...corner(21, top + h * 0.74), ...corner(0, top + h * 0.74)]), 'water', 1.9) + folds([put([[14, top + 3], [12, top + h * 0.2], [7, top + h * 0.4]]), put([[28, top + 3], [23, top + h * 0.2], [11, top + h * 0.41]])], 1.4) + thread(put([[-1, top + h * 0.45], [8, top + h * 0.46], [18, top + h * 0.43]]), { w, taper: 0 }) + thread(put([[14, top + h * 0.45], [19, top + h * 0.52], [17, top + h * 0.6]]), { w: w * 0.8 }); };
    return [flat('glow', a, b, top, ground), slab([[a, ground], [a, room], [b, room], [b, ground]], 'ochre', 1.7), line([[lx, top], [lx, ly]], 2 * k), soft(move([[-16, 2], [-10, 0], [12, 0], [22, -3], [16, 8], [-10, 8]], lx, ly, ls), 'ochre', 1.7, 5), salt(soft(move([[0, -13], [4, -5], [0, 1], [-4, -5]], lx + 21 * ls, ly - 3 * ls, ls), 'paper', 1.2, 4)),
      ...behind.map(guest), slab(table, 'paper', 2), slab([bl, br, [br[0], br[1] + leg], [bl[0], bl[1] + leg]], 'shade', 1.9), food, ...sides.map(guest), ...front.map(([p, cls]) => { const put = on(p); return soft(put([[-6.6, 0], [-6.2, -5], [-4.6, -11], [0, -13], [4.6, -11], [6.2, -5], [6.6, 0], [0, 0.8]]), cls, 2) + folds([put([[1, -8], [1.4, -1]])], 1.3); }), hood(front[0][0], 'ochre', 5), hood(front[1][0], 'water', 5), hood(front[2][0], 'shade', 5),
      // The street: the wall round the door, the frame, the curtain, the step.
      fold(1, a), fold(-1, b), flat('night', X[0], a - f, -140, ground), flat('night', b + f, X[1], -140, ground), flat('night', a - f - 1, b + f + 1, -140, top - f), slab([[a - f, ground], [a - f, top - f], [b + f, top - f], [b + f, ground], [b, ground], [b, top], [a, top], [a, ground]], 'ochre', 2), far('deeper', [[X[0], ground], [(a + b) / 2, ground + 0.8], [X[1], ground]], bottom), shape('wash glow', [[a, ground + 1], [b, ground + 1], [b + 24 * k, bottom - 6], [a - 24 * k, bottom - 6]], false)].join(''); };
  return {
    ref: 'Mark 2:15-17',
    wide: draw(WIDE_X, 289, [52, 338, 22], 264, 150, [[20, 180], [380, 180], [380, 220], [20, 220]], 8, [[[78, 200, 106], 1, 'water', 'ochre', 1], [[134, 197, 106], 1, 'ochre', 'shade', -1], [[184, 198, 106], -1, 'deeper', 'ochre', 1], [[238, 196, 106], 1, 'shade', 'deeper', 1], [[296, 200, 106], -1, 'water', 'shade', 1]], [], [[[94, 262, 116], 'water'], [[162, 264, 116], 'shade'], [[288, 262, 116], 'deeper']], dish(212, 202, 1) + bread(256, 198, 0.9) + dish(314, 202, 0.8) + cup(236, 214, 0.9), [195, 58, 1], 1, 3.8),
    tall: draw(TALL_X, 689, [62, 388, 146], 630, 366, [[20, 440], [430, 440], [430, 520], [20, 520]], 14, [[[96, 474, 156], 1, 'water', 'ochre', 1], [[166, 468, 156], 1, 'ochre', 'shade', -1], [[232, 470, 156], -1, 'deeper', 'ochre', 1], [[300, 466, 156], 1, 'shade', 'deeper', 1], [[366, 474, 156], -1, 'water', 'shade', 1]], [], [[[112, 622, 176], 'water'], [[204, 626, 176], 'shade'], [[340, 620, 176], 'deeper']], dish(200, 478, 1.4) + bread(268, 476, 1.2) + dish(338, 480, 1.2) + cup(284, 510, 1.3), [225, 236, 1.6], 1.6, 5.4),
  };
};

// ---------- 89. Mark 14: at night by the fire in the courtyard a servant girl points at Peter, and he turns away with a lifted hand; a cock stands on the wall; the thread is the edge of the flames ----------
const atTheFire = (): Opening => {
  const cock = (x: number, y: number, s: number) => { const put = (o: P[]) => move(o, x, y, -s, s); return salt(strokes([put([[-2, -13], [-3, 0], [4, 0.4]]), put([[5, -13], [6, 0], [13, 0.4]])], 2.4 * s) + [[[-12, -30], [-22, -50], [-36, -56], [-48, -46], [-40, -46], [-30, -38], [-22, -24]], [[-12, -26], [-28, -40], [-42, -38], [-50, -24], [-40, -29], [-30, -27], [-20, -18]]].map((o) => soft(put(o as P[]), 'shade', 1.8, 5)).join('') + soft(put([[-16, -26], [-10, -32], [2, -34], [9, -46], [13, -58], [20, -62], [26, -58], [25, -48], [21, -36], [17, -22], [8, -12], [-4, -12], [-14, -18]]), 'paper', 2) + folds([put([[-6, -25], [4, -21], [11, -26]])], 1.5) + blot(ring(...put([[20, -56]])[0], 1.4 * s, 1.4 * s, 6))) + soft(put([[25, -58], [35, -56], [26, -53]]), 'ochre', 1.4, 5) + soft(put([[12, -58], [9, -64], [12, -67], [16, -64], [17, -69], [21, -69], [22, -64], [26, -66], [27, -61], [24, -59]]), 'ochre', 1.5, 3) + soft(put([[23, -52], [27, -50], [25, -43]]), 'ochre', 1.3, 4); };
  const draw = (X: [number, number], top: number, ground: number, bottom: number, posts: number[], bird: [number, number, number], [x, y, s]: [number, number, number], peter: At, girl: At, seated: [At, Side, string][], k: number, w: number) => { const put = (o: P[]) => move(o, x, y, s); const t = 13 * k; const flame: P[] = [[-20, -4], [-24, -20], [-14, -34], [-11, -24], [-2, -58], [8, -34], [13, -42], [23, -20], [19, -4]];
    return [flat('night', X[0], X[1], -140, top + 20), sky(X[0], X[1], top - 26 * k, 38, k, (p, q) => Math.hypot(p - bird[0], q - bird[1] + 34 * bird[2]) < 46 * bird[2]), slab([[X[0], ground], [X[0], top], [X[1], top], [X[1], ground]], 'deep', 2), slab([[X[0], top], [X[0], top - t], [X[1], top - t], [X[1], top]], 'shade', 1.9), slab([[X[0], ground], [X[0], top + t], [X[1], top + t], [X[1], ground]], 'deeper', 1.7), ...posts.map((u) => slab([[u, ground], [u, top + t * 1.7], [u + t, top + t * 1.7], [u + t, ground]], 'shade', 1.7) + slab([[u - t * 0.4, top + t * 1.8], [u - t * 0.4, top + t], [u + t * 1.4, top + t], [u + t * 1.4, top + t * 1.8]], 'shade', 1.7)), floor(X, ground, bottom, 'ochre'), shape('wash glow', ring(x, y, 116 * s, 24 * s, 18)), cock(...bird),
      // The girl points across the fire.
      stands(girl, 'glow', -0.4), veil(girl, 'shade', 1, -0.5), reach(girl, 1, [[2.8, -14.4], [4.4, -10.6], [2, -9]], 2.1), palm(girl, -1, [[2.8, -14.6], [6.4, -14.6], [9.4, -15.6]], [[8.8, -14.4], [10.6, -14.8], [14, -16.6], [13.7, -17.4], [10.8, -16.6], [9.4, -17]], 2.1),
      // Peter has turned his back to the fire and holds up a hand against what she says.
      strides(peter, -1, 'ochre', 1.8), wound(peter, 'paper', -1.7), reach(peter, -1, [[2.8, -14.2], [4.8, -11.4], [2.4, -9.8]], 2.1), reach(peter, 1, [[2.2, -14.6], [5.6, -11.8], [9.2, -13.2]], 2.1), strokes([on(peter)([[8.4, -13.6], [7.4, -14.6], [7, -15.8]]), ...[8.4, 9.3, 10.2, 11].map((u, i) => on(peter)([[u * 0.7 + 2.9, -13.6], [u, -15.6], [u + (i - 1) * 0.12, -17 - [0.4, 1, 0.9, 0.2][i]]]))], (0.86 * peter[2]) / 24), blot(on(peter)(ring(9.4, -14, 1.5, 1.5, 9))),
      strokes([put([[-34, 4], [28, -8]]), put([[-28, -8], [34, 4]]), put([[-10, 5], [6, -9]])], 8 * s), salt(shape('wash paper', put(flame))), soft(put([[-10, -4], [-12, -14], [-4, -20], [1, -34], [8, -16], [10, -4]]), 'ochre', 0.8, 5), thread(put([...flame, [0, 0]]), { w, closed: true, taper: 0 }), ...seated.map(([a, dir, cls]) => rests(a, dir, cls) + reach(a, dir, [[1.6, -9.8], [3.4, -7], [7.4, -9.4]], 2)), veil(seated[0][0], 'shade', -seated[0][1] as Side, 0.6 * seated[0][1], -15.8), wound(seated[1][0], 'glow', 0.6 * seated[1][1], 5)].join(''); };
  return {
    ref: 'Mark 14:66-71',
    wide: draw(WIDE_X, 122, 202, 289, [-90, -14, 108, 184, 260, 378], [330, 109, 0.86], [194, 260, 0.92], [56, 262, 150], [324, 258, 140], [[[128, 280, 108], 1, 'deeper'], [[256, 282, 108], -1, 'water']], 1, 3.6),
    tall: draw(TALL_X, 296, 466, 689, [-120, 0, 150, 280, 434], [356, 275, 1.5], [230, 612, 1.4], [72, 590, 226], [386, 584, 212], [[[128, 664, 168], 1, 'deeper'], [[332, 666, 168], -1, 'water']], 1.6, 5.4),
  };
};

// ---------- 90. John 1: two men walk along a river, seen from behind; the road goes on ahead of them and is empty; the thread is the strap of the bag that one of them carries ----------
const alongTheRiver = (): Opening => {
  const reed = (x: number, y: number, s: number, i: number) => { const lean = (rnd(i + 3) - 0.5) * 10; return strokes([move([[0, 0], [lean * 0.4, -30], [lean, -58]], x, y, s), move([[1, 0], [9, -18], [17, -28]], x, y, s)], 2 * s) + soft(move([[lean - 3, -56], [lean - 2.6, -72], [lean + 1, -76], [lean + 3, -70], [lean + 3, -56]], x, y, s), 'ochre', 1.4, 5); };
  /** Someone who walks away from us. */
  const goes = (a: At, cls: string, foot: Side) => { const put = on(a, foot); return strokes([put([[-2, -4], [-2.2, 0.2]]), put([[2, -4], [2.2, -1.6]])], a[2] / 9) + soft(put([[-5, -2.6], [-4.4, -9], [-4, -14.6], [-1.8, -17.4], [1.8, -17.4], [4, -14.6], [4.4, -9], [5.2, -3.4], [0, -1.8]]), cls, 2) + folds([put([[-1.6, -9], [-2.4, -3]]), put([[1.4, -10], [2, -3]])], 1.4) + face(a, 0, -20.6); };
  const draw = ([L, R]: [number, number], hills: P[][], bank: P[], bottom: number, sunAt: [number, number, number], river: [P[], P[]], road: [P[], P[]], [a, b]: [At, At], trees: [number, number, number][], reeds: [number, number, number][], grass: [number, number][], waves: P[], k: number, w: number) => { const put = on(b); const s = b[2] / 124;
    return [flat('glow', L, R, -140, hills[0][0][1] + 40), sun(...sunAt), far('water', hills[0], bottom), far('deep', hills[1], bottom), far('ochre', bank, bottom), path('water', ...river), folds(waves.map(([x, y]): P[] => [[x, y], [x + 11 * k, y - 2 * k], [x + 24 * k, y]]), 1.4), path('paper', ...road), ...trees.map(([x, y, q], i) => tree(x, y, q, i + 4)), tufts(grass, k), ...reeds.map(([x, y, q], i) => reed(x, y, q, i)),
      goes(a, 'deeper', 1), sleeve(a, 1, [[-4, -14], [-5.6, -10.4], [-4.8, -7]], 2.1), palm(a, 1, [[3.6, -14.4], [6.6, -12.4], [9, -14.8]], [[8.2, -14.2], [8.6, -16], [10, -17.8], [11, -17.4], [10.6, -15.6], [10, -14]], 2.1),
      goes(b, 'ochre', -1), cap(b, 'paper'), thread(put([[-3.6, -15.6], [0, -11.6], [3.6, -7.6]]), { w, taper: 0 }), soft(move([...corner(-12, -9), ...corner(12, -9), [15, 8], [10, 15], [-10, 15], [-15, 8]], ...put([[4, -5.6]])[0], s), 'shade', 1.9, 6), folds([move([[-13, -1], [0, 2], [13, -1]], ...put([[4, -5.6]])[0], s)], 1.4), sleeve(b, -1, [[4, -14], [5.6, -10.4], [4.8, -7]], 2.1), sleeve(b, 1, [[4, -14], [5.8, -11], [4.8, -8]], 2.1)].join(''); };
  return {
    ref: 'John 1:37-39',
    wide: draw(WIDE_X, [[[-130, 108], [0, 92], [120, 106], [240, 78], [340, 94], [520, 82]], [[-130, 134], [60, 128], [200, 132], [360, 122], [520, 128]]], [[-130, 150], [100, 146], [300, 150], [520, 146]], 289, [92, 66, 19], [[[520, 210], [360, 196], [268, 182], [236, 166], [252, 152]], [[520, 300], [300, 296], [214, 226], [196, 176], [236, 151]]], [[[-40, 298], [40, 236], [130, 188], [180, 164], [206, 150]], [[226, 298], [186, 236], [170, 196], [196, 168], [214, 150]]], [[86, 272, 134], [146, 268, 130]], [[26, 178, 0.6], [334, 168, 0.5]], [[238, 262, 0.72], [252, 278, 0.84], [284, 288, 0.8]], [[60, 200], [16, 246], [300, 172]], [[290, 214], [330, 238], [276, 250], [356, 268], [348, 214]], 1, 3.8),
    tall: draw(TALL_X, [[[-150, 296], [0, 262], [140, 288], [280, 232], [400, 262], [600, 240]], [[-150, 340], [70, 328], [230, 336], [420, 318], [600, 330]]], [[-150, 366], [110, 358], [340, 366], [600, 358]], 689, [112, 190, 32], [[[600, 470], [420, 446], [310, 420], [268, 392], [290, 370]], [[600, 730], [390, 716], [270, 560], [226, 430], [272, 368]]], [[[-90, 716], [10, 580], [130, 460], [196, 400], [232, 366]], [[286, 716], [226, 580], [190, 470], [214, 408], [240, 366]]], [[90, 634, 218], [186, 626, 212]], [[48, 432, 1], [398, 408, 0.86]], [[314, 640, 1.2], [340, 668, 1.4], [398, 684, 1.3]], [[92, 480], [22, 560], [350, 414]], [[340, 500], [390, 560], [310, 560], [410, 620], [420, 500]], 1.6, 5.6),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'seeking/81-i-do-not-believe-in-god': beforeTheMeal,
  'seeking/82-what-science-can-answer': byHerBed,
  'seeking/83-believers-who-built-science': lineByLine,
  'seeking/84-big-bang-and-evolution': herLetter,
  'seeking/85-why-is-there-anything': oneLine,
  'seeking/86-conscience-and-meaning': theFarmerTurns,
  'seeking/87-if-there-is-a-god-which-one': noName,
  'seeking/88-the-man-jesus': manyAtTable,
  'seeking/89-why-the-cross-and-the-empty-tomb': atTheFire,
  'seeking/90-what-can-i-do-now': alongTheRiver,
};
export const ZERO = slimmed(DRAWN);

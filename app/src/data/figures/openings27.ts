// The opening pictures of the path for new believers (new), unit "daily-practice": sixteen lessons on praying and reading. The rules are at the top of openings.ts.
// God and Jesus are not drawn. Some readers mourn, are ill, or have been hurt at home: nobody here stands over anyone else, nobody is near an edge,
// and only one picture shows people at prayer. No picture answers a question of its lesson.
import { curve, type P } from './pen.ts';
import { beast, blot, box, corner, field, ink, line, moon, move, n1, ring, rnd, rough, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { face, far, folds, on, reach, rock, sleeve, soft, stands, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, flame, house, lamp, sits, sky, veil, wound } from './openings22.ts';
import { jar } from './openings24.ts';

type Pair = [number, number];
type Spot = [number, number, number];
type Frame = [number, number, number, number];
/** Colours that stay light at night. */
const lit = (art: string) => `<g class="salt">${art}</g>`;
/** A level floor or table from side to side. */
const level = (cls: string, [L, R]: Pair, y: number, bottom: number) => far(cls, [[L, y], [(L + R) / 2, y + 0.8], [R, y]], bottom);
/** Points on a thing that stands on (x, y). */
const thing = ([x, y, s]: Spot, deg = 0) => (o: P[]) => move(deg ? turn(o, deg) : o, x, y, s);
/** Points on a hand: they start at the wrist and follow the forearm, or turn by `bend` degrees. */
const held = (pts: P[], o: P[], bend: number, thumb: Side) => { const [p, q] = pts.slice(-2); return move(turn(o.map(([u, v]): P => [u, v * thumb]), (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI + bend), ...q); };
const PALM: P[] = [[-0.7, -0.95], [0.6, -1.1], [1, -2.2], [1.7, -2.7], [2, -2.1], [1.8, -1.1], [3.4, -0.9], [4.2, -0.3], [4.1, 0.4], [3.2, 0.8], [1, 1.05], [-0.7, 0.95]];
/** An arm with a real hand: a palm, a thumb and fingers. The points are on the 24-unit person. */
const hand = (a: At, dir: Side, pts: P[], bend = 0, thumb: Side = 1, w = 2.1) => sleeve(a, dir, pts, w) + blot(on(a, dir)(held(pts, PALM, bend, thumb)));
/** Two hands folded before the body, with light lines between the fingers. */
const folded = (a: At, u: number, v: number) => { const put = on(a); return sleeve(a, 1, [[2.6, -14.2], [4.8, -11], [u + 0.8, v]]) + sleeve(a, -1, [[2.6, -14.2], [4.8, -11], [0.8 - u, v]]) + blot(put([[u - 2, v + 0.4], [u - 1.4, v - 1.2], [u - 0.2, v - 2], [u + 0.8, v - 1.8], [u + 1.8, v - 0.8], [u + 2, v + 0.6], [u + 0.8, v + 1.3], [u - 1, v + 1.3]])) + strokes([[[u - 1, v - 0.8], [u + 0.2, v - 0.1]], [[u - 1.1, v + 0.1], [u + 0.1, v + 0.7]], [[u - 0.1, v - 1.4], [u + 1, v - 0.6]]].map((o) => put(o as P[])), a[2] / 105, 'wash paper'); };
/** Somebody who sits and is seen from the front, without the head. */
const front = (p: At, cls: string) => { const put = on(p); return soft(put([[-6.6, 0], [-6.8, -6], [-4.8, -9.4], [-3.6, -14.8], [-1.4, -17.4], [1.6, -17.4], [3.6, -14.8], [4.8, -9.4], [6.8, -6], [6.6, 0], [0, 0.8]]), cls, 2, 6) + folds([put([[-4.4, -6.8], [-4, -0.8]]), put([[4.4, -6.8], [4, -0.8]]), put([[-3.4, -7.8], [0, -6.8], [3.4, -7.8]])], 1.4); };
/** Somebody who sits, seen from the side, with the head bent a little forward. */
const bent = (a: At, dir: Side, cls: string, cloth: string) => { const put = on(a, dir); return soft(put([[-4.6, -6], [-4.6, -12], [-3.4, -16.4], [-0.4, -17.6], [2.6, -16], [3.4, -11.4], [8.6, -9.4], [9.8, -6], [9.6, 0], [5.4, 0.2], [4.8, -4.6], [-1, -4.6]]), cls, 2) + folds([put([[3, -10.6], [-0.6, -7.4]]), put([[7.6, -7.4], [7.4, -1]])], 1.3) + face(a, 2.4 * dir, -19.2) + soft(put([[-0.9, -19], [-1.7, -21.2], [0.1, -23.4], [2.9, -23.8], [5.2, -22.4], [5.9, -20.2], [2.8, -20.6]]), cloth, 1.6, 6); };
/** The back of a hand that lies flat, about 5 units long: it starts at (u, v) and points `deg` degrees from the right. */
const flatHand = (a: At, u: number, v: number, deg: number, thumb: Side) => { const put = (o: P[]) => on(a)(move(turn(o.map(([p, q]): P => [p, q * thumb]), deg), u, v)); return blot(put([[-0.8, -0.95], [0.6, -1.3], [1.6, -2.5], [2.3, -2.4], [2.1, -1.4], [3.9, -1.1], [4.9, -0.6], [5.2, 0], [4.9, 0.6], [4, 1.2], [1.6, 1.4], [-0.8, 0.95]])) + strokes([[[2.6, -0.6], [4.7, -0.4]], [[2.6, 0], [4.9, 0.1]], [[2.5, 0.6], [4.4, 0.65]]].map((o) => put(o as P[])), a[2] / 115, 'wash paper'); };
/** A board or a bough: a line that is a wide at its start and b wide at its end. */
const limb = (pts: P[], a: number, b: number, cls: string, w = 1.8) => { const run = curve(pts, false, 6); const side = (d: Side) => run.map(([x, y], i): P => { const [p, q] = [run[Math.max(0, i - 1)], run[Math.min(run.length - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const r = (d * (a + ((b - a) * i) / (run.length - 1))) / 2; return [x - ((q[1] - p[1]) / l) * r, y + ((q[0] - p[0]) / l) * r]; }); const o = [...side(1), ...side(-1).reverse()]; return shape(`wash ${cls}`, o, false) + ink([...o, o[0]], { w, step: 9, taper: 0.1 }); };
/** Rows of writing that nobody can read: broken strokes between two sides. */
const writing = (put: (o: P[]) => P[], x0: number, x1: number, rows: number[], w: number, last = 1) => strokes(rows.flatMap((v, r) => { const out: P[][] = []; const end = r === rows.length - 1 ? x0 + (x1 - x0) * last : x1; for (let x = x0, i = 0; x < end - 3; i += 1) { const l = Math.min(end - x, 6 + rnd(i * 3 + r * 7) * 12); out.push(put([[x, v + (rnd(i + r) - 0.5)], [x + l * 0.5, v - 1 + rnd(i + r * 5) * 2], [x + l, v]])); x += l + 4; } return out; }), w);
/** A round thing with a dark edge: two circles, which cost few points. */
const disc = (cls: string, x: number, y: number, a: number, w = 1.7) => [`ink`, `wash ${cls}`].map((c, i) => { const q = n1(a + (i ? -w / 2 : w / 2)); return `<path class="${c}" d="M${n1(x - Number(q))} ${n1(y)}a${q} ${q} 0 1 0 ${n1(2 * Number(q))} 0a${q} ${q} 0 1 0 ${n1(-2 * Number(q))} 0z"/>`; }).join('');
/** A cord that lies in a flat coil, about 40 wide, and one end runs out of it. */
const coil = ([x, y, s]: Spot, side: Side): P[] => Array.from({ length: 27 }, (_, i): P => { const a = (i / 9) * Math.PI * 2; const q = 5 + i * 0.75; return [x + side * Math.cos(a) * q * s, y + Math.sin(a) * q * 0.5 * s]; }).concat([[x + side * 27 * s, y + 10 * s], [x + side * 38 * s, y + 5 * s], [x + side * 50 * s, y + 9 * s]]);
/** A window in a wall: the art inside, then its frame and sill. */
const pane = ([x, y, a, b]: Frame, k: number, inside: string) => inside + line([...box(x, y, a, b), [x, y]], 2.4 * k) + slab(box(x - 6 * k, y + 8 * k, a + 12 * k, 8 * k), 'shade', 1.8);
/** Stars inside a frame. */
const night = ([x, y, a, b]: Frame, n: number, k: number, skip: (p: number, q: number) => boolean = () => false) => flat('night', x, x + a, y - b, y) + lit(Array.from({ length: n }, (_, i): Spot => [x + a * (0.06 + 0.88 * ((i * 0.618 + 0.13) % 1)), y - b * (0.08 + 0.84 * rnd(i + 9)), (1.3 + rnd(i + 3) * 1.3) * k]).filter(([p, q]) => !skip(p, q)).map(([p, q, r]) => shape('wash paper', ring(p, q, r, r, 6))).join(''));

// ---------- Psalm 103:1, a song: early in the day a lyre leans on a stone bench under a tree, and the sun comes up behind its strings; the thread is the strap by which it is carried ----------
const theLyreOnTheBench = (): Opening => {
  const draw = (X: Pair, light: Spot, hills: P[], land: P[], bottom: number, stem: Spot, bench: Frame, lyre: Spot, grass: [number, number][], k: number, w: number) => { const put = thing(lyre, 7); const s = lyre[2]; const q = Math.sqrt(s); const [bx, by, ba, bb] = bench;
    return [flat('day', ...X, -140, hills[0][1] + 40), field('glow', [[X[0], light[1] - light[2] * 2.2], [light[0], light[1] - light[2] * 2.6], [X[1], light[1] - light[2] * 2.2]], hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('ochre', land, bottom), tufts(grass, k), tree(...stem, 5),
      slab(box(bx + ba * 0.1, by, ba * 0.12, bb), 'shade', 1.9), slab(box(bx + ba * 0.78, by, ba * 0.12, bb), 'shade', 1.9), slab(box(bx, by - bb, ba, 15 * k), 'glow', 2), folds([[[bx + ba * 0.3, by - bb - 5 * k], [bx + ba * 0.4, by - bb - 6 * k]], [[bx + ba * 0.62, by - bb - 9 * k], [bx + ba * 0.7, by - bb - 8 * k]]], 1.5),
      limb(put([[-28, -42], [-45, -70], [-46, -100], [-33, -132]]), 12 * s, 8 * s, 'ochre', 2 * q), limb(put([[28, -42], [45, -70], [46, -100], [33, -132]]), 12 * s, 8 * s, 'ochre', 2 * q),
      soft(put([...corner(-30, 0), [-40, -20], ...corner(-36, -46), [0, -52], ...corner(36, -46), [40, -20], ...corner(30, 0), [0, 3]]), 'ochre', 2.1 * q, 5),
      strokes([-18, -12, -6, 0, 6, 12, 18].map((u) => put([[u * 1.1, -126], [u, -16]])), 1.5 * q), soft(put([[-24, -13], [24, -13], [24, -18], [-24, -18]]), 'shade', 1.6 * q, 5), folds([put([[-26, -30], [-29, -20], [-26, -8]]), put([[26, -30], [29, -20], [26, -8]])], 1.4 * q),
      slab(put([[-50, -124], [-50, -133], [50, -133], [50, -124]]), 'shade', 1.9 * q), ...[-18, -12, -6, 0, 6, 12, 18].map((u) => blot(put(ring(u * 1.1, -128.5, 1.9, 3.4, 6)), true, 3)),
      thread([...put([[46, -121], [58, -90], [54, -50]]), [bx + ba * 0.79, by - bb - 13 * k], [bx + ba * 0.86, by - bb - 8 * k], [bx + ba * 0.88, by - bb + 18 * k], [bx + ba * 0.85, by - bb + 32 * k]], { w, taper: 0.1 })].join(''); };
  return {
    ref: 'Psalm 103:1',
    wide: draw(WIDE_X, [168, 136, 44], [[-130, 170], [-20, 152], [90, 164], [210, 148], [340, 160], [520, 142]], [[-130, 206], [100, 200], [300, 206], [520, 198]], 289, [338, 246, 1.42], [66, 272, 220, 42], [166, 216, 1.24], [[26, 256], [360, 276], [306, 278]], 1, 4.6),
    tall: draw(TALL_X, [164, 350, 74], [[-150, 420], [-20, 388], [90, 408], [210, 378], [340, 400], [600, 370]], [[-150, 480], [100, 470], [300, 480], [600, 466]], 689, [398, 560, 2.2], [30, 640, 292, 72], [158, 554, 1.8], [[30, 600], [410, 640], [370, 662]], 1.6, 6.4),
  };
};

// ---------- 1 Samuel 12: in the wheat harvest the people have come to old Samuel and ask him to pray for them; he lifts an open hand to heaven; the thread is the border of his cloak ----------
const prayForYourServants = (): Opening => {
  const sheaf = ([x, y, s]: Spot) => { const put = thing([x, y, s]); return soft(put([[-15, 0], [-9, -22], [-20, -46], [-8, -52], [0, -56], [8, -52], [20, -46], [9, -22], [15, 0], [0, 2]]), 'ochre', 1.8, 6) + folds([[[-3, -26], [-10, -46]], [[0, -26], [0, -50]], [[3, -26], [10, -46]], [[-4, -18], [-8, -2]], [[3, -18], [7, -2]]].map((o) => put(o as P[])), 1.4) + strokes([put([[-9, -23], [0, -20], [9, -23]])], 3.4 * Math.sqrt(s)); };
  const draw = (X: Pair, hills: P[], field1: P[], ground: P[], bottom: number, sheaves: Spot[], rear: [At, string, string, number][], front: [At, string, string, number][], asks: At, samuel: At, k: number, w: number) => { const put = on(samuel, -1);
    const one = ([a, robe, cloth, kind]: [At, string, string, number]) => soft(on(a)([[-4.8, 0], [-4.2, -8], [-3.3, -15], [-1.1, -17.5], [1.9, -17.5], [3.7, -15], [4.2, -8], [5, 0], [0, 0.8]]), robe, 1.9, 17 * k) + folds([on(a)([[-1.6, -8], [-2.2, -1]]), on(a)([[1.6, -8], [2.2, -1]])], 1.3) + face(a, 0.6, -20.6) + (kind === 1 ? veil(a, cloth, -1, 0.5) : kind === 2 ? wound(a, cloth, 0.6) : '');
    return [flat('day', ...X, -140, hills[0][1] + 30), far('water', hills, bottom), far('ochre', field1, bottom), folds(Array.from({ length: 26 }, (_, i): P[] => { const x = X[0] + 10 + i * 25 + rnd(i) * 9; const y = field1[1][1] + (10 + rnd(i + 6) * 18) * k; return [[x, y], [x + 1, y - 9 * k]]; }), 1.6), far('glow', ground, bottom), ...sheaves.map(sheaf), ...rear.map(one), ...front.map((o) => one(o) + (o[3] === 1 ? folded(o[0], 0.6, -10) : '')),
      // The one who speaks for them holds out both hands.
      stands(asks, 'paper', 0.7), wound(asks, 'deeper', 0.8), hand(asks, 1, [[2.4, -13.4], [4.8, -9.8], [7.2, -10]], 0), hand(asks, 1, [[2.8, -14.8], [5.6, -13.2], [7.8, -15.2]], 0),
      // Samuel: a grey beard, a cloak open at the front, a staff.
      stands(samuel, 'glow', -0.3), soft(put([[-4.9, -0.6], [-4.4, -9], [-3.4, -15.4], [-1.4, -17.8], [1, -17.4], [-0.4, -11], [-0.8, -0.4]]), 'deeper', 1.9, 6), soft(put([[1.6, -17.6], [3.6, -15], [4.4, -8], [5, -0.6], [3.2, -0.2], [2.8, -10]]), 'deeper', 1.8, 6), thread(put([[1, -17.2], [-0.4, -11], [-0.7, -0.6]]), { w, taper: 0.05 }), thread(put([[1.8, -17], [2.8, -10], [3.2, -0.5]]), { w, taper: 0.05 }), wound(samuel, 'paper', -0.4),
      lit(soft(put([[-1.8, -20.2], [0.4, -19.2], [2.8, -20.2], [3.2, -17.8], [2, -15.8], [0.8, -15.2], [-0.5, -15.8], [-1.6, -17.8]]), 'shade', 1.7, 4)), sleeve(samuel, -1, [[2.8, -14.2], [5.2, -11.4], [6.5, -14.8]]), flatHand(samuel, -6.6, -15.2, -84, -1), strokes([put([[-7.9, -20], [-7.6, 0]])], 4.6 * k), reach(samuel, 1, [[2.8, -14.4], [5, -10.8], [7.7, -12.4]], 2.1)].join(''); };
  return {
    ref: '1 Samuel 12:19-20',
    wide: draw(WIDE_X, [[-130, 104], [-20, 84], [90, 100], [220, 78], [350, 96], [520, 80]], [[-130, 136], [100, 130], [300, 136], [520, 128]], [[-130, 192], [100, 186], [300, 192], [520, 184]], 289, [[238, 178, 0.8], [368, 196, 0.94], [206, 170, 0.6]], [[[18, 226, 122], 'deeper', 'paper', 2], [[62, 220, 118], 'glow', 'water', 1], [[104, 222, 120], 'shade', '', 0], [[146, 224, 118], 'ochre', 'paper', 1]], [[[8, 276, 140], 'ochre', 'glow', 1], [[62, 278, 142], 'water', 'ochre', 2], [[112, 276, 104], 'glow', '', 0]], [160, 278, 146], [298, 276, 162], 1, 4),
    tall: draw(TALL_X, [[-150, 300], [-20, 262], [90, 290], [220, 250], [350, 280], [600, 252]], [[-150, 356], [100, 346], [300, 356], [600, 342]], [[-150, 470], [100, 460], [300, 470], [600, 456]], 689, [[278, 452, 1.3], [430, 470, 1.4], [238, 432, 1]], [[[14, 548, 186], 'deeper', 'paper', 2], [[76, 540, 180], 'glow', 'water', 1], [[136, 544, 184], 'shade', '', 0], [[196, 548, 178], 'ochre', 'paper', 1]], [[[4, 664, 220], 'ochre', 'glow', 1], [[80, 668, 224], 'water', 'ochre', 2], [[108, 666, 156], 'glow', '', 0]], [154, 668, 216], [338, 662, 246], 1.6, 6),
  };
};

// ---------- Ephesians 3: a letter is being written by the light of a lamp; close by we see the sheet, the pot of ink and the hand with the reed pen; the thread is the cord that will tie the letter ----------
const theLetterGrows = (): Opening => {
  const HAND: P[] = [[13, -21], [16, -27], [24, -34], [36, -45], [50, -52], [66, -53], [84, -47], [104, -36], [120, -28], [124, -4], [108, 0], [94, 3], [80, 8], [62, 11], [46, 11], [37, 7], [36, 1], [30, -1], [27, -6], [29, -11], [22, -13], [15, -16]];
  const draw = (X: Pair, edge: number, bottom: number, sheet: P[], text: [Spot, number, number, number[]], pen: Spot, pot: Spot, light: Spot, cord: P[], k: number, w: number) => { const p = thing(pen); const s = pen[2]; const i = thing(pot); const t = thing(text[0], -4);
    return [flat('deep', ...X, -140, edge + 6), level('ochre', X, edge, bottom), folds([[[X[0], edge + 40 * k], [120 * k, edge + 43 * k], [X[1], edge + 41 * k]], [[X[0], edge + 92 * k], [160 * k, edge + 90 * k], [X[1], edge + 93 * k]]], 1.2),
      slab(box(light[0] - 26 * light[2], light[1] + 15 * light[2], 52 * light[2], 15 * light[2]), 'shade', 1.8), lamp(...light, 'glow'),
      soft(i([[-19, 0], [-23, -16], [-15, -28], ...corner(-17, -35), ...corner(17, -35), [15, -28], [23, -16], [19, 0], [0, 3]]), 'deeper', 2, 5), blot(i(ring(0, -35, 13, 3.4, 12))),
      lit(slab(sheet, 'paper', 2) + writing(t, 0, text[1], text[3], 1.9 * k, text[2])), thread(cord, { w: w * 0.6, taper: 0.1 }),
      // The hand, palm down, rests on the sheet: thumb and first finger hold the reed, the others are bent under it.
      lit(limb(p([[1, -2], [30, -48], [62, -98]]), 3.4 * s, 6.4 * s, 'shade', 1.7) + blot(p([[-1, 1], [0, -4], [4, -7], [6, -4]]), true))
        // The dark edge stays dark at night, when the hand is light on light paper.
        + lit(ink(p(HAND), { w: 4 * Math.sqrt(s), closed: true, step: 3 })) + blot(p(HAND), true, 3)
        + strokes([[[19, -20], [33, -26], [47, -28], [62, -22]], [[31, -9], [44, -13], [56, -10]], [[38, 1], [50, -3], [62, 0]], [[24, -28], [36, -37], [47, -41]]].map((o) => p(o as P[])), 2.1 * Math.sqrt(s), 'wash paper'),
      soft(p([[104, -44], [118, -46], [150, -40], [220, -6], [330, 60], [300, 150], [190, 74], [124, 24], [106, 10], ...corner(101, 2)]), 'water', 2.2, 7), folds([p([[116, -40], [113, -16], [117, 10]]), p([[140, -10], [180, 20], [220, 52]])], 1.7)].join(''); };
  return {
    ref: 'Ephesians 3:14-16',
    wide: draw(WIDE_X, 104, 289, [[52, 268], [92, 140], [284, 128], [292, 262]], [[104, 164, 1], 162, 0.62, [0, 18, 36, 54]], [206, 224, 0.94], [336, 154, 0.9], [66, 86, 1.24], coil([40, 212, 1.1], -1), 1, 4.2),
    tall: draw(TALL_X, 300, 689, [[36, 624], [74, 356], [366, 336], [388, 610]], [[92, 398, 1], 246, 0.5, [0, 26, 52, 78, 104]], [214, 516, 1.34], [404, 352, 1.4], [96, 262, 2], coil([140, 652, 1.6], -1), 1.6, 6),
  };
};

// ---------- Matthew 18: by day three friends have sat down under a tree and pray together; their heads are bent and their open hands are before them; the thread is the sash of one of them ----------
const threeTogether = (): Opening => {
  const draw = (X: Pair, hills: P[], homes: [number, number, number, number, string][], land: P[], bottom: number, stem: Spot, [a, b, c]: [At, At, At], grass: [number, number][], k: number, w: number) => { const stool = (p: At, dir: Side) => slab(on(p, dir)([[-6, 0], [-5.4, -6.4], [4.4, -6.4], [4.8, 0]]), 'shade', 1.9);
    return [flat('day', ...X, -140, hills[0][1] + 40), far('water', hills, bottom), ...homes.map((o) => house(...o)), far('ochre', land, bottom), tree(...stem, 4), tufts(grass, k),
      slab(on(b)([[-7.6, 0], [-7.4, -6], [7.4, -6], [7.6, 0]]), 'shade', 1.9), front(b, 'glow'), face(b, 0.2, -18.8), veil(b, 'paper', -1, 0.2, -19.4), ...([1, -1] as Side[]).map((d) => sleeve(b, d, [[2.8, -13.8], [5, -9.4], [3.1, -8.8]], 2) + flatHand(b, 0.1 + d * 3, -9, -90 + d * 14, d)),
      stool(a, 1), bent(a, 1, 'water', 'paper'), thread(on(a, 1)([[-4.5, -9.6], [-1, -8.6], [3.4, -10]]), { w, taper: 0 }), hand(a, 1, [[1.8, -13.6], [3.4, -9.4], [6.2, -10.4]], -8), hand(a, 1, [[2.2, -13.8], [4.2, -10.6], [7, -12.6]], 0),
      stool(c, -1), bent(c, -1, 'deeper', 'ochre'), hand(c, -1, [[1.8, -13.6], [3.4, -9.4], [6.2, -10.4]], -8), hand(c, -1, [[2.2, -13.8], [4.2, -10.6], [7, -12.6]], 0)].join(''); };
  return {
    ref: 'Matthew 18:19-20',
    wide: draw(WIDE_X, [[-130, 130], [-20, 112], [90, 126], [220, 106], [350, 122], [520, 106]], [[12, 168, 62, 44, 'glow'], [324, 170, 72, 56, 'paper']], [[-130, 172], [100, 166], [300, 172], [520, 164]], 289, [204, 206, 1.78], [[96, 272, 152], [200, 254, 146], [304, 272, 152]], [[26, 236], [138, 282], [370, 280], [258, 280]], 1, 4.4),
    tall: draw(TALL_X, [[-150, 350], [-20, 314], [90, 340], [220, 304], [350, 332], [600, 304]], [[10, 414, 96, 70, 'glow'], [374, 416, 110, 88, 'paper']], [[-150, 420], [100, 410], [300, 420], [600, 406]], 689, [226, 500, 2.9], [[88, 652, 210], [228, 588, 200], [368, 652, 210]], [[24, 540], [226, 664], [420, 520], [150, 676]], 1.6, 6),
  };
};

// ---------- Nehemiah 2: the king of Persia sits on his throne with the queen beside him and asks a question, and Nehemiah stands before him with the wine; the thread ties back the curtain ----------
const beforeTheKing = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, pillars: Spot[], drape: Spot, dais: [number, number, number], king: At, queen: At, man: At, urn: Spot, k: number, w: number) => { const m = on(man, 1); const kp = on(king, -1); const d = thing(drape);
    const throne = (a: At, cls: string) => { const put = on(a, -1); return slab(put([[-7.6, 0], [-8, -24], [-5, -25], [-4.8, 0]]), cls, 1.9) + slab(put([[-6.4, 0], [-6.4, -6.2], [5.6, -6.2], [5.6, 0]]), cls, 1.9); };
    const royal = (a: At, u: number, tall: number) => slab(on(a, -1)([[u - 3.3, -21.8], [u - 3.5, -23.6 - tall], [u - 1.7, -22.8 - tall * 0.5], [u, -24.4 - tall], [u + 1.7, -22.8 - tall * 0.5], [u + 3.5, -23.6 - tall], [u + 3.3, -21.8]]), 'ochre', 1.7);
    return [flat('glow', ...X, -140, floor + 4), ...pillars.map((p) => { const put = thing(p); return slab(put([[-15, 0], [-13, -11], [13, -11], [15, 0]]), 'shade', 1.8) + slab(put([[-9, -11], [-8, -190], [8, -190], [9, -11]]), 'paper', 1.9) + folds([put([[-3, -14], [-3, -186]]), put([[3, -14], [3, -186]])], 1.3) + slab(put([[-12, -190], [-22, -206], [22, -206], [12, -190]]), 'ochre', 1.8) + slab(put([[-26, -206], [-26, -216], [26, -216], [26, -206]]), 'shade', 1.8); }), level('water', X, floor, bottom), folds([0.3, 0.68].map((t): P[] => [[X[0], floor + (bottom - floor) * t], [X[1], floor + (bottom - floor) * t + 1]]), 1.2),
      slab([[dais[0], dais[1]], [dais[0], dais[1] - dais[2]], [X[1], dais[1] - dais[2]], [X[1], dais[1]]], 'shade', 2), slab([[dais[0] - 16 * k, dais[1] + dais[2]], [dais[0] - 16 * k, dais[1]], [X[1], dais[1]], [X[1], dais[1] + dais[2]]], 'paper', 2),
      soft(d([...corner(0, 0), ...corner(74, 0), [70, 60], [40, 112], [30, 150], [44, 200], ...corner(48, 236), ...corner(0, 236), [-2, 120]]), 'deeper', 2, 7), folds([[[20, 4], [22, 70], [10, 140]], [[44, 4], [40, 70], [18, 142]], [[14, 158], [18, 230]], [[24, 158], [32, 230]]].map((o) => d(o as P[])), 1.6), thread(d([[-4, 148], [14, 154], [34, 147]]), { w: w * 1.3, taper: 0 }), thread(d([[32, 148], [38, 164], [36, 180]]), { w, taper: 0.2 }),
      throne(queen, 'glow'), sits(queen, -1, 'water'), veil(queen, 'paper', 1, -0.7), royal(queen, 0.7, 0), hand(queen, -1, [[2.2, -13.6], [3.6, -10.6], [5.8, -9.8]], 0),
      throne(king, 'ochre'), sits(king, -1, 'deeper'), folds([kp([[-3.6, -12], [2, -11.4]]), kp([[-4, -9.6], [1.6, -8.8]])], 1.6), royal(king, 0.7, 1.4), soft(kp([[-1.2, -19.6], [1.2, -18.8], [3.6, -19.8], [3.8, -17], [2.8, -14.4], [0.8, -14.6], [-0.8, -17]]), 'shade', 1.6, 4), hand(king, -1, [[2.4, -14], [5.2, -12], [8.6, -13.6]], 0),
      jar(...urn, 'ochre'),
      stands(man, 'paper', 0.3), wound(man, 'water', 0.5), folds([m([[-4, -9.4], [0, -8.6], [4, -9.4]])], 2.2 * k), hand(man, 1, [[2.4, -13.6], [4.6, -10], [7, -10.6]], 0),
      soft(m([...corner(6.6, -14.8), [6.9, -12.4], [8.4, -11.2], [8.6, -9.8], ...corner(7.2, -9), ...corner(10.8, -9), [9.6, -9.8], [9.8, -11.2], [11.2, -12.4], ...corner(11.6, -14.8)]), 'ochre', 1.8, 4), soft(m(ring(9.1, -14.8, 2.5, 0.7, 10)), 'deep', 1.5, 4), blot(m([[7, -11.6], [8.6, -12], [10.2, -11.8], [10.2, -11], [8.6, -10.8], [7, -10.4]])), hand(man, -1, [[2.8, -14.4], [4.6, -11], [4.7, -8.2]], 0, -1)].join(''); };
  return {
    ref: 'Nehemiah 2:4-6',
    wide: draw(WIDE_X, 206, 289, [[160, 208, 1], [262, 208, 1], [364, 208, 1]], [4, -40, 1.05], [212, 250, 12], [264, 238, 158], [340, 238, 148], [120, 276, 150], [42, 274, 1], 1, 4.4),
    tall: draw(TALL_X, 470, 689, [[190, 474, 1.72], [300, 474, 1.72], [410, 474, 1.72]], [0, -10, 2], [210, 590, 24], [282, 566, 232], [396, 566, 216], [116, 652, 226], [36, 640, 1.8], 1.6, 6.4),
  };
};

// ---------- Psalm 13: "sorrow in my heart every day": in the evening two people sit side by side on a bench; one has the hands in the lap, and the other sits close with an arm round the first; the thread is the border of the shawl that lies over both ----------
const sideBySide = (): Opening => {
  const draw = (X: Pair, glow: number, light: Spot, hills: P[], ground: number, bottom: number, home: [number, number, number, number, string], stem: Spot, bench: Frame, sad: At, friend: At, grass: [number, number][], k: number, w: number) => { const s = sad[2] / 24; const put = on(sad); const d = (friend[0] - sad[0]) / s; const [bx, by, ba, bb] = bench;
    return [flat('deep', ...X, -140, glow + 10), field('glow', [[X[0], glow], [200, glow - 8 * k], [X[1], glow + 4 * k]], ground), sun(...light), far('water', hills, ground + 8), house(...home), slab(box(home[0] + home[2] * 0.3, home[1] - home[3] * 0.44, home[2] * 0.2, home[3] * 0.26), 'ochre', 1.8), level('ochre', X, ground, bottom), tree(...stem, 5), tufts(grass, k),
      slab(box(bx + ba * 0.05, by, ba * 0.08, bb), 'shade', 1.9), slab(box(bx + ba * 0.87, by, ba * 0.08, bb), 'shade', 1.9), slab(box(bx, by - bb + 11 * k, ba, 11 * k), 'paper', 2),
      front(friend, 'glow'), front(sad, 'water'), sleeve(friend, 1, [[3, -13.6], [5, -10], [3.4, -8.6]]), flatHand(friend, 3.2, -8.4, 168, 1), folded(sad, 0, -8.4),
      // One shawl over both backs and shoulders: it is open at the front, and its border runs round it.
      soft(put([[-5.6, -7.6], [-5.8, -12], [-4, -16.2], [-1.6, -17.6], [1.8, -17.4], [d / 2, -15.6], [d - 1.8, -17.4], [d + 1.6, -17.6], [d + 4, -16.2], [d + 5.8, -12], [d + 5.6, -7.6], [d + 3.6, -7.8], [d + 2.8, -11.6], [d, -13.6], [d / 2, -12], [0, -13.6], [-2.8, -11.6], [-3.6, -7.8]]), 'shade', 2.1, 5),
      thread(put([[-4.7, -8.2], [-3.6, -8.4], [-2.8, -12], [0, -14.1], [d / 2, -12.6], [d, -14.1], [d + 2.8, -12], [d + 3.6, -8.4], [d + 4.7, -8.2]]), { w, taper: 0 }),
      face(sad, 0.3, -19.8), veil(sad, 'ochre', 1, 0.3, -20), face(friend, -0.4, -20.4), wound(friend, 'paper', -0.4),
      // The hand of the friend on the far shoulder.
      flatHand(sad, -5, -15.4, 24, -1)].join(''); };
  return {
    ref: 'Psalm 13:1-2',
    wide: draw(WIDE_X, 84, [70, 116, 20], [[-130, 142], [-20, 122], [70, 136], [170, 118], [300, 132], [520, 118]], 196, 289, [292, 198, 130, 82, 'glow'], [40, 218, 0.94], [86, 268, 220, 50], [164, 264, 182], [228, 264, 184], [[24, 272], [342, 268], [366, 232]], 1, 4.6),
    tall: draw(TALL_X, 236, [90, 306, 32], [[-150, 356], [-20, 322], [80, 346], [190, 314], [320, 340], [600, 318]], 440, 689, [330, 444, 190, 134, 'glow'], [54, 482, 1.6], [58, 642, 330, 82], [176, 636, 282], [274, 636, 284], [[30, 600], [404, 650], [420, 520]], 1.6, 6.6),
  };
};

// ---------- Mark 6, "a deserted place": early, before anyone is about, a boat lies tied up on the shore of a still lake, with its oars laid in; the thread is the rope from the boat to a stone ----------
const theQuietShore = (): Opening => {
  const reed = (x: number, y: number, s: number) => strokes([[[-9, 0], [-11, -28], [-17, -48]], [[0, 0], [1, -32], [-1, -62]], [[8, 0], [11, -26], [18, -44]], [[4, 0], [6, -34], [10, -54]]].map((o) => move(o as P[], x, y, s)), 2.2 * Math.sqrt(s)) + [[-1.4, -64], [19, -46]].map(([a, b]) => soft(move([[-3, 4], [-3, -9], [0, -13], [3, -9], [3, 4]], x + a * s, y + b * s, s), 'ochre', 1.4, 5)).join('');
  const draw = (X: Pair, warm: number, hills: P[], lake: number, shore: P[], bottom: number, lines: [number, number, number][], boat: Spot, peg: Spot, reeds: Spot[], grass: [number, number][], pebbles: Spot[], k: number, w: number) => { const put = thing(boat, -4); const s = boat[2]; const q = Math.sqrt(s); const mirror = hills.map(([x, y]): P => [x, lake + (lake - y) * 0.62]); const [px, py, ps] = peg;
    return [flat('day', ...X, -140, warm + 6), field('glow', [[X[0], warm], [200, warm - 6 * k], [X[1], warm + 3 * k]], lake + 4), far('water', hills, lake + 4), flat('deep', ...X, lake, bottom - 6), shape('wash deeper', [...curve(mirror, false, 6), [X[1], lake], [X[0], lake]], false), ink([[X[0], lake], [200, lake + 0.6], [X[1], lake]], 1.6), folds(lines.map(([x, y, l]): P[] => [[x, y], [x + l / 2, y - 0.8], [x + l, y]]), 1.6), far('ochre', shore, bottom), ...reeds.map((o) => reed(...o)), ...pebbles.map(([x, y, z]) => soft(move(ring(0, -3, 8, 4.6, 7), x, y, z), 'shade', 1.4, 5)), tufts(grass, k),
      // The boat: the far side inside, the bench, the oars, then the near side.
      soft(put([...corner(-100, -46), [-60, -39], [0, -36], [62, -40], ...corner(104, -52), [66, -26], [0, -20], [-62, -25]]), 'shade', 2 * q, 6), slab(put([[-34, -38], [-24, -38], [-20, -21], [-31, -21]]), 'glow', 1.6), slab(put([[26, -38], [36, -38], [39, -22], [28, -21]]), 'glow', 1.6),
      ...([[[-64, -30], [84, -58]], [[-52, -26], [92, -46]]] as P[][]).map((o) => limb(put(o), 5 * s, 4.4 * s, 'glow', 1.6 * q)), ...([[84, -58], [92, -46]] as P[]).map(([a, b]) => soft(put(move(turn([[-4, -3], [8, -6], [30, -7], [36, 0], [30, 7], [8, 6], [-4, 3]], -9), a, b)), 'glow', 1.7 * q, 5)),
      soft(put([...corner(-100, -46), [-62, -26], [0, -20], [66, -27], ...corner(104, -52), [92, -20], [64, 2], [20, 8], [-30, 8], [-68, 0], [-90, -20]]), 'ochre', 2.3 * q, 6), folds([put([[-88, -26], [-40, -9], [10, -6], [62, -12], [94, -30]]), put([[-78, -11], [-34, 1], [16, 2], [60, -3], [82, -13]])], 1.7 * q),
      soft(move([[-17, 2], [-15, -14], [-4, -22], [9, -20], [17, -8], [18, 2]], px, py, ps), 'shade', 1.9, 5), thread([...put([[-95, -40]]), [(px + boat[0] - 95 * s) / 2 + 8 * k, py - 2 * k], [px + 20 * ps, py - 8 * ps], [px + 14 * ps, py - 12 * ps]], { w, taper: 0.05 }), thread([[px - 16.4 * ps, py - 10 * ps], [px, py - 7 * ps], [px + 17 * ps, py - 9 * ps]], { w, taper: 0 })].join(''); };
  return {
    ref: 'Mark 6:31-32',
    wide: draw(WIDE_X, 66, [[-130, 100], [-30, 80], [50, 94], [140, 62], [220, 86], [320, 70], [420, 92], [520, 76]], 118, [[-130, 226], [60, 218], [200, 208], [320, 216], [520, 204]], 289, [[30, 178, 56], [150, 190, 40], [250, 176, 70], [330, 196, 36], [100, 160, 30]], [226, 256, 1.12], [56, 272, 0.94], [[24, 226, 0.94], [362, 216, 0.8]], [[330, 280], [104, 284]], [[150, 280, 0.8], [168, 276, 0.6], [372, 262, 0.8]], 1, 4.4),
    tall: draw(TALL_X, 214, [[-150, 292], [-30, 250], [60, 280], [160, 214], [250, 262], [360, 232], [470, 276], [600, 246]], 326, [[-150, 546], [70, 536], [230, 518], [370, 532], [600, 510]], 689, [[40, 450, 80], [190, 484, 60], [280, 440, 100], [370, 490, 50], [110, 408, 44]], [272, 616, 1.44], [66, 652, 1.5], [[34, 552, 1.6], [414, 534, 1.4], [70, 546, 1.2]], [[390, 668], [150, 676]], [[180, 664, 1.3], [210, 672, 1], [426, 640, 1.2]], 1.6, 6.4),
  };
};

// ---------- 1 Peter 5:7 in a picture: at midday, beside a tree on the road, the sacks stand on the ground, and a man rests with a hand on the bare back of his donkey; the thread is the rope that held the load, laid in a coil ----------
const theLoadComesOff = (): Opening => {
  const sack = ([x, y, s]: Spot, cls: string, deg = 0) => { const put = thing([x, y, s], deg); return soft(put([...corner(-19, 0), [-22, -22], [-20, -48], [-15, -62], ...corner(-20, -70), [-6, -66], [6, -67], ...corner(19, -71), [15, -62], [20, -46], [22, -22], ...corner(19, 0), [0, 3]]), cls, 2, 6) + folds([put([[-15, -60], [0, -57], [15, -60]]), put([[-9, -46], [-11, -16]]), put([[9, -44], [11, -20]])], 1.6); };
  const draw = (X: Pair, light: Spot, hills: P[], land: P[], bottom: number, trail: [P[], P[]], stem: Spot, ass: Spot, sacks: [Spot, string, number][], man: At, rope: Spot, grass: [number, number][], k: number, w: number) => {
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('water', hills, bottom), far('ochre', land, bottom), path('glow', ...trail), tree(...stem, 2), tufts(grass, k), ...sacks.map(([p, cls, deg]) => sack(p, cls, deg)), thread(coil(rope, -1), { w: w * 0.7, taper: 0.1 }),
      // The donkey without the line of the saddle cloth, which is the last path of beast().
      beast(...ass, true).replace(/<path[^>]*>$/, ''), stands(man, 'deeper', 0.3), wound(man, 'paper', 0.5), folds([on(man)([[-4, -9.6], [0, -8.8], [4, -9.6]])], 2 * k), hand(man, -1, [[2.8, -14.4], [4.6, -11], [4.7, -8.2]], 0, -1), sleeve(man, 1, [[2.8, -14.4], [5.6, -12], [8.2, -14.2]]), flatHand(man, 8.2, -14.3, 6, 1)].join(''); };
  return {
    ref: '1 Peter 5:7',
    wide: draw(WIDE_X, [334, 40, 17], [[-130, 128], [-20, 106], [90, 122], [220, 98], [350, 118], [520, 100]], [[-130, 170], [100, 164], [300, 170], [520, 162]], 289, [[[-130, 214], [120, 206], [300, 208], [520, 198]], [[-130, 244], [120, 236], [300, 238], [520, 226]]], [52, 206, 1.34], [286, 270, 1.34], [[[92, 246, 0.8], 'glow', 2], [[34, 268, 0.94], 'shade', -3], [[84, 278, 0.94], 'glow', 3]], [196, 274, 156], [140, 277, 0.8], [[370, 280], [146, 214]], 1, 4.8),
    tall: draw(TALL_X, [350, 110, 30], [[-150, 340], [-20, 300], [90, 330], [220, 288], [350, 320], [600, 290]], [[-150, 420], [100, 410], [300, 420], [600, 406]], 689, [[[-150, 492], [120, 478], [300, 482], [600, 466]], [[-150, 544], [120, 530], [300, 534], [600, 516]]], [84, 486, 2.5], [334, 634, 1.7], [[[98, 610, 1.2], 'glow', 2], [[36, 640, 1.4], 'shade', -3], [[108, 662, 1.4], 'glow', 3]], [216, 640, 232], [218, 668, 1.3], [[412, 666], [20, 530]], 1.6, 6.6),
  };
};

// ---------- Psalm 77: at night, when somebody could not sleep, a scroll has been written on; it lies open on the table with the pen beside it, and there is room for more; the thread is the cord that ties the scroll ----------
const writtenAtNight = (): Opening => {
  const draw = (X: Pair, edge: number, bottom: number, win: Frame, moonAt: Spot, page: [Spot, number, number], rows: number[], light: Spot, stand: Frame, pot: Spot, reed: P[], cord: P[], k: number, w: number) => { const [c, a, b] = page; const p = thing(c); const i = thing(pot); const s = c[2];
    const roll = (u: number) => soft(p([[u - 9, -b / 2 - 5], [u + 9, -b / 2 - 5], [u + 9, b / 2 + 5], [u - 9, b / 2 + 5]]), 'ochre', 2, 5) + folds([p([[u - 3, -b / 2], [u - 3, b / 2]]), p([[u + 4, -b / 2 + 2], [u + 4, b / 2 - 4]])], 1.3) + [-1, 1].map((d) => slab(p([[u - 3, (d * b) / 2 + d * 5], [u + 3, (d * b) / 2 + d * 5], [u + 3, (d * b) / 2 + d * 14], [u - 3, (d * b) / 2 + d * 14]]), 'shade', 1.6)).join('');
    return [flat('deep', ...X, -140, edge + 6), pane(win, k, night(win, 12, k, (x, y) => Math.hypot(x - moonAt[0], y - moonAt[1]) < moonAt[2] * 1.7) + moon(...moonAt)), level('ochre', X, edge, bottom), folds([[[X[0], edge + 52 * k], [120 * k, edge + 55 * k], [X[1], edge + 53 * k]]], 1.2),
      slab(box(...stand), 'shade', 1.9), lamp(...light, 'glow'),
      soft(i([[-19, 0], [-23, -16], [-15, -28], ...corner(-17, -35), ...corner(17, -35), [15, -28], [23, -16], [19, 0], [0, 3]]), 'deeper', 2, 5), blot(i(ring(0, -35, 13, 3.4, 12))),
      lit(slab(p([[-a / 2, -b / 2], [a / 2, -b / 2], [a / 2, b / 2], [-a / 2, b / 2]]), 'paper', 2) + writing(p, -a / 2 + 18, a / 2 - 20, rows, 2 * Math.sqrt(s * k), 0.5)), roll(-a / 2), roll(a / 2),
      thread(cord, { w: w * 0.6, taper: 0.1 }), limb(reed, 6.4 * k, 3 * k, 'glow', 1.7), ink([reed[reed.length - 1], [reed[reed.length - 1][0] * 2 - reed[0][0], reed[reed.length - 1][1] * 2 - reed[0][1]]].map(([x, y], n): P => (n ? [reed[1][0] + (x - reed[1][0]) * 0.07, reed[1][1] + (y - reed[1][1]) * 0.07] : [x, y])), { w: 3 * k })].join(''); };
  return {
    ref: 'Psalm 77:4-6',
    wide: draw(WIDE_X, 158, 289, [226, 112, 112, 92], [300, 52, 15], [[196, 220, 1], 214, 78], [-24, -9, 6], [66, 118, 1.34], [36, 166, 60, 46], [352, 206, 0.96], [[316, 268], [382, 250]], coil([36, 262, 0.96], 1), 1, 4.4),
    tall: draw(TALL_X, 412, 689, [226, 296, 172, 176], [340, 186, 25], [[226, 538, 1.3], 246, 122], [-42, -22, -2, 18], [92, 328, 2], [44, 422, 96, 88], [404, 454, 1.36], [[250, 668], [392, 646]], coil([84, 648, 1.6], 1), 1.6, 6.4),
  };
};

// ---------- Psalm 5:3, in the morning: a woman has pushed the shutters open, one hand still on the wood and the other on the sill, and behind the roofs of the town the sun comes up; the thread is the band round her head cloth, at the neck and at its ends ----------
const theShuttersOpen = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Frame, light: Spot, hills: P[], roofs: [number, number, number, number, string][], leaf: number, woman: At, k: number, w: number) => { const [x, y, a, b] = win; const put = on(woman); const sill = ((y - woman[1]) * 24) / woman[2]; const shutter = (d: Side) => { const x0 = d > 0 ? x + a : x; const x1 = x0 + d * leaf; const o: P[] = [[x0, y], [x1, y + 14 * k], [x1, y - b - 14 * k], [x0, y - b]]; return slab(o, 'ochre', 2.1) + folds([0.34, 0.67].map((t): P[] => [[x0 + d * leaf * t, y + 14 * k * t - 2], [x0 + d * leaf * t, y - b - 14 * k * t + 2]]), 1.5) + folds([0.2, 0.8].flatMap((t): P[][] => { const v0 = y - b * t; const v1 = y + 14 * k - (b + 28 * k) * t; return [[[x0, v0 - 4 * k], [x1, v1 - 4 * k]], [[x0, v0 + 5 * k], [x1, v1 + 5 * k]]]; }), 1.7); };
    return [flat('deep', ...X, -140, floor + 4), level('shade', X, floor, bottom), flat('day', x, x + a, y - b, y), shape('wash glow', [...curve([[x, y - b * 0.56], [x + a * 0.5, y - b * 0.7], [x + a, y - b * 0.54]], false, 8), [x + a, y], [x, y]], false), sun(...light), shape('wash water', [...curve(hills, false, 6), [x + a, y], [x, y]], false), ink(hills, 1.6), ...roofs.map((o) => house(...o)), line([...box(...win), [x, y]], 2.6 * k), slab(box(x - 8 * k, y + 10 * k, a + 16 * k, 10 * k), 'shade', 1.9), shutter(1), shutter(-1),
      stands(woman, 'glow', 0), sleeve(woman, -1, [[2.8, -14.2], [4.6, -11.8], [4.6, sill - 0.8]]), flatHand(woman, -4.4, sill - 0.5, 180, 1), sleeve(woman, 1, [[2.8, -14.4], [6.4, -12.4], [9.4, -14.6]]), flatHand(woman, 9.6, -14.8, -58, 1),
      // Her head cloth from behind: it is tied at the neck, and its ends hang down her back.
      soft(put([[-1.4, -18.4], [1.8, -18.4], [2.6, -14], [2.2, -10.4], [0.2, -9.6], [-1.8, -10.4], [-2.2, -14]]), 'water', 1.9, 5), soft(put([[-3.1, -20], [-2.9, -22.8], [0.2, -24.6], [3.3, -22.8], [3.5, -20], [2.2, -17.8], [0.2, -17.2], [-1.8, -17.8]]), 'water', 2, 5), folds([put([[0.2, -16.6], [0.2, -10.6]]), put([[-0.5, -18.2], [-1.9, -21.4]]), put([[0.9, -18.2], [2.3, -21.4]]), put([[0.2, -18.4], [0.2, -22]])], 1.5), thread(put([[-2, -18], [0.2, -17.3], [2.4, -18]]), { w, taper: 0 }), thread(put([[-2, -11.2], [0.2, -10.4], [2.4, -11.2]]), { w, taper: 0 })].join(''); };
  return {
    ref: 'Psalm 5:3',
    wide: draw(WIDE_X, 238, 289, [104, 200, 182, 168], [150, 108, 25], [[104, 140], [150, 128], [200, 138], [250, 126], [286, 134]], [[108, 200, 34, 28, 'glow'], [212, 200, 34, 34, 'paper'], [250, 200, 30, 22, 'glow']], 60, [216, 276, 190], 1, 4.8),
    tall: draw(TALL_X, 560, 689, [102, 510, 246, 360], [162, 296, 42], [[102, 340], [160, 316], [220, 334], [290, 312], [348, 326]], [[106, 510, 50, 62, 'glow'], [252, 510, 44, 74, 'paper'], [300, 510, 44, 50, 'glow']], 72, [236, 664, 344], 1.6, 6.8),
  };
};

// ---------- Psalm 4:8: under a window full of stars a bed is laid out on the floor, one corner of the blanket is turned back, a small lamp burns beside a cup of water, and the sandals stand beside it; the thread is the border of the blanket ----------
const readyForSleep = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, win: Frame, bed: Spot, light: Spot, stool: Frame, cup: Spot, shoes: Spot, k: number, w: number) => { const p = thing(bed); const s = bed[2]; const q = Math.sqrt(s);
    return [flat('deep', ...X, -140, floor + 4), pane(win, k, night(win, 26, k)), level('ochre', X, floor, bottom), slab(box(...stool), 'shade', 1.9), lamp(...light, 'glow'),
      // The mattress: its top, its near side and its foot.
      lit(soft(p([...corner(-128, 0), ...corner(-98, -42), ...corner(112, -42), ...corner(134, 0), [0, 1]]), 'shade', 2 * q, 8)), soft(p([...corner(-128, 0), [0, 1], ...corner(134, 0), [135, 9], ...corner(133, 17), [0, 19], ...corner(-127, 17), [-130, 9]]), 'shade', 2 * q, 7), folds(Array.from({ length: 9 }, (_, i): P[] => p([[-104 + i * 26, 5], [-105 + i * 26, 13]])), 1.6 * q),
      lit(soft(p([[-112, -10], [-104, -24], [-98, -42], [-80, -44], [-56, -46], [-46, -40], [-50, -24], [-50, -8], [-72, -7], [-100, -5]]), 'paper', 2 * q, 5) + folds([p([[-104, -14], [-95, -18]]), p([[-94, -37], [-86, -32]]), p([[-54, -38], [-62, -33]]), p([[-56, -13], [-64, -17]])], 1.5 * q)),
      // The blanket covers the foot of the bed and hangs over its side; its near corner is turned wide open.
      soft(p([...corner(-30, -46), [40, -50], ...corner(116, -46), [128, -24], ...corner(140, 2), ...corner(139, 15), [100, 17], ...corner(62, 15), ...corner(60, 2)]), 'deeper', 2.1 * q, 6), folds([p([[62, 2], [100, 4], [138, 2]]), p([[86, -38], [98, -22]]), p([[106, -30], [114, -14]])], 1.6 * q),
      soft(p([...corner(-30, -46), [14, -24], ...corner(60, 3), [62, -18], ...corner(58, -40), [14, -46]]), 'glow', 2 * q, 6), thread(p([[-20, -44.6], [14, -42], [53, -36.4], ...corner(53, -36.4), [56, -18], [55.4, -5]]), { w, taper: 0 }), thread(p([[64, 10.4], [100, 12], [137, 10]]), { w, taper: 0 }),
      soft(move([...corner(-9, -22), [-8, -6], [-5, 0], [5, 0], [8, -6], ...corner(9, -22)], ...cup), 'water', 1.8, 5), soft(ring(cup[0], cup[1] - 22 * cup[2], 9 * cup[2], 3 * cup[2], 10), 'deeper', 1.6, 5),
      ...[-11, 11].map((u) => soft(move([[-7, 0], [-8, -9], [-6, -18], [0, -21], [6, -18], [7, -9], [6, 0], [0, 3]], shoes[0] + u * shoes[2], shoes[1], shoes[2]), 'shade', 1.8, 5) + folds([move([[-6, -8], [0, -14], [6, -8]], shoes[0] + u * shoes[2], shoes[1], shoes[2]), move([[0, -14], [0, -20]], shoes[0] + u * shoes[2], shoes[1], shoes[2])], 1.8))].join(''); };
  return {
    ref: 'Psalm 4:8',
    wide: draw(WIDE_X, 190, 289, [138, 134, 138, 112], [206, 244, 1.12], [34, 171, 0.94], [10, 200, 80, 28], [76, 174, 0.8], [66, 284, 0.82], 1, 4.2),
    tall: draw(TALL_X, 464, 689, [130, 350, 206, 230], [232, 588, 1.36], [54, 429, 1.5], [14, 490, 124, 60], [114, 433, 1.3], [84, 672, 1.4], 1.6, 5.8),
  };
};

// ---------- Luke 24:27, all the Scriptures: a tall case is full of rolls, thick ones and thin ones, and somebody takes one of them out; the thread is the cord of that one ----------
const oneOfMany = (): Opening => {
  const draw = (X: Pair, floor: number, bottom: number, rack: Frame, cols: number, rows: number, own: Pair, woman: At, urn: Spot, k: number, w: number) => { const [x, y, a, b] = rack; const [cw, ch] = [a / cols, b / rows]; const m = 5 * k;
    const end = (u: number, v: number, r: number) => lit(disc('paper', u, v, r) + disc('paper', u, v, r * 0.42, 1.4));
    const cell = (c: number, r: number) => { const x0 = x + c * cw + m; const y0 = y - r * ch - m; const [aa, bb] = [cw - 2 * m, ch - 2 * m]; const kind = (c * 2 + r * 3) % 5; const back = slab(box(x0, y0, aa, bb), 'deep', 1.7);
      if (c === own[0] && r <= own[1]) return back;
      const f = (p: number, q: number, z: number) => { const rr = z * Math.min(aa, bb); return end(x0 + p * aa, y0 - q * bb, rr); };
      return back + (kind === 0 ? end(x0 + aa / 2, y0 - bb * 0.42, Math.min(aa, bb) * 0.4) : kind === 1 ? f(0.24, 0.23, 0.2) + f(0.74, 0.23, 0.2) + f(0.49, 0.62, 0.2) : kind === 2 ? f(0.32, 0.31, 0.29) + f(0.8, 0.18, 0.15) : kind === 3 ? f(0.17, 0.17, 0.14) + f(0.5, 0.17, 0.14) + f(0.83, 0.17, 0.14) + f(0.34, 0.45, 0.14) + f(0.67, 0.45, 0.14) : f(0.28, 0.28, 0.25) + f(0.73, 0.3, 0.27)); };
    const put = on(woman, -1); const [hx, hy] = put([[8, -12.2]])[0]; const s = woman[2] / 24; const roll = (o: P[]) => move(turn(o, -8), hx, hy, s);
    return [flat('glow', ...X, -140, floor + 4), level('water', X, floor, bottom), slab(box(x - 10 * k, floor + 9 * k, a + 20 * k, floor + 9 * k - y), 'shade', 1.9), slab(box(x, y, a, b), 'ochre', 2.2), slab(box(x - 9 * k, y - b, a + 18 * k, 11 * k), 'ochre', 2), ...Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => cell(c, r)).join('')),
      jar(...urn, 'deeper'),
      stands(woman, 'deeper', -0.3), veil(woman, 'ochre', 1, -0.4),       // She holds the roll upright; its cord hangs down.
      lit(soft(roll([...corner(-1.6, 5.6), ...corner(-1.6, -7.4), ...corner(1.6, -7.4), ...corner(1.6, 5.6)]), 'paper', 2, 6) + soft(roll(ring(0, -7.4, 1.6, 0.7, 10)), 'shade', 1.6, 3)), thread(roll([[-1.6, -4.4], [0, -4], [1.6, -4.4]]), { w: w * 1.1, taper: 0 }), thread(roll([[0.6, -4.2], [1.9, -2.6], [2.4, -0.4]]), { w: w * 0.9, taper: 0.1 }),
      sleeve(woman, -1, [[2.6, -14], [4.6, -9.8], [6.6, -10.6]]), blot(put([[5.8, -11.6], [7, -12.4], [8.8, -12.2], [9.8, -11.6], [9.9, -9.6], [9, -8.8], [7, -9], [5.8, -9.6]])), strokes([[[8, -11.3], [9.7, -11.1]], [[8, -10.3], [9.7, -10.1]]].map((o) => put(o as P[])), s / 4.4, 'wash paper')].join(''); };
  return {
    ref: 'Luke 24:27',
    wide: draw(WIDE_X, 232, 289, [24, 222, 238, 186], 5, 3, [4, 1], [316, 274, 178], [372, 262, 0.8], 1, 4.4),
    tall: draw(TALL_X, 566, 689, [22, 548, 276, 428], 4, 4, [3, 1], [364, 660, 286], [430, 600, 1.4], 1.6, 6.2),
  };
};

// ---------- Proverbs 1:8: in the courtyard, in the shade of a vine, father and mother talk with their son, who is nearly grown; there is a bowl of figs between them; the thread ties the vine to its post ----------
const fatherAndMother = (): Opening => {
  const leaf = (x: number, y: number, s: number, deg: number, cls: string) => soft(move(turn([[0, 0], [-9, -3], [-13, -11], [-6, -12], [0, -20], [6, -12], [13, -11], [9, -3]], deg), x, y, s), cls, 1.5, 9 * s);
  const grapes = (x: number, y: number, s: number) => [[-6, 0], [2, -1], [9, 1], [-3, 7], [5, 7], [1, 14]].map(([a, b]) => disc('night', x + a * s, y + b * s, 4.6 * s, 1.4)).join('');
  const draw = (X: Pair, wall: number, floor: number, bottom: number, beam: [number, number, number], leaves: number, fruit: Spot[], bench: Frame, father: At, mother: At, son: At, stool: Frame, table: Spot, k: number, w: number) => { const [L, R] = X; const [by, p1, p2] = beam; const t = thing(table); const post = (x: number) => slab(box(x - 5 * k, floor + 12 * k, 10 * k, floor + 12 * k - by), 'shade', 1.8);
    const vine: P[] = [[p2 + 2 * k, floor + 10 * k], [p2 - 11 * k, floor - (floor - by) * 0.3], [p2 + 11 * k, floor - (floor - by) * 0.62], [p2 - 6 * k, by - 4 * k], [p2 - 70 * k, by - 13 * k], [p2 - 180 * k, by - 9 * k], [L, by - 12 * k]];
    return [flat('day', ...X, -140, wall + 4), far('glow', [[L, wall], [(L + R) / 2, wall + 1], [R, wall]], floor + 6), folds(Array.from({ length: 12 }, (_, i): P[] => { const x = L + 30 + i * 55; const y = wall + (18 + rnd(i) * 60) * k; return [[x, y], [x + 14 * k, y + 1]]; }), 1.3), level('ochre', X, floor, bottom), post(p1), post(p2), slab([[L, by], [L, by - 10 * k], [R, by - 10 * k], [R, by]], 'shade', 1.9), limb(vine, 9 * k, 4 * k, 'ochre', 1.7),
      ...Array.from({ length: leaves }, (_, i) => leaf(X[0] + 20 + (i + rnd(i) * 0.6) * ((p2 + 40 * k - X[0]) / leaves), by - 6 * k + (rnd(i + 5) - 0.4) * 18 * k, (0.9 + rnd(i + 8) * 0.35) * k, 150 + rnd(i + 2) * 70, i % 3 ? 'deeper' : 'water')), ...fruit.map((o) => grapes(...o)), ...[0.36, 0.66].map((f) => { const y = floor - (floor - by) * f; return thread([[p2 - 13 * k, y + 2 * k], [p2, y - 2 * k], [p2 + 13 * k, y + 1 * k]], { w, taper: 0 }) + thread([[p2 + 5 * k, y], [p2 + 13 * k, y + 10 * k]], { w: w * 0.8, taper: 0.1 }); }),
      slab(box(...bench), 'paper', 1.9), slab(box(...stool), 'paper', 1.9),
      sits(father, 1, 'deeper'), wound(father, 'paper', 0.8), soft(on(father, 1)([[-1, -19.4], [1.2, -18.8], [3.6, -19.8], [3.7, -17], [2.6, -15], [0.6, -15.4]]), 'shade', 1.6, 4), hand(father, 1, [[2.2, -13.8], [5.4, -11.6], [8.6, -13]], 0),
      sits(mother, 1, 'water'), veil(mother, 'ochre', -1, 0.7), hand(mother, 1, [[2.2, -13.8], [4.4, -10.8], [7, -10.2]], 0),
      sits(son, -1, 'glow'), hand(son, -1, [[2, -13.6], [3.6, -10.4], [6.4, -9.8]], 0), hand(son, -1, [[2.6, -14.2], [4.6, -11], [6.8, -11]], 10),
      strokes([[[-20, -20], [-24, 0]], [[20, -20], [24, 0]]].map((o) => t(o as P[])), 4 * k), slab(t([[-30, -19], [-30, -25], [30, -25], [30, -19]]), 'shade', 1.8), ...[[-9, -39], [9, -39], [0, -42]].map(([a, b]) => soft(t([[a - 7, b + 3], [a - 4, b - 3], [a - 1.4, b - 8], [a + 1.4, b - 8], [a + 4, b - 3], [a + 7, b + 3], [a, b + 8]]), 'night', 1.5, 5)), soft(t([...corner(-19, -37), [-13, -27], [0, -25], [13, -27], ...corner(19, -37)]), 'ochre', 1.8, 5)].join(''); };
  return {
    ref: 'Proverbs 1:8',
    wide: draw(WIDE_X, 92, 206, 289, [42, 20, 358], 21, [[92, 50, 0.9], [196, 54, 0.9], [264, 50, 0.8]], [28, 264, 154, 36], [128, 268, 168], [62, 266, 156], [308, 268, 146], [282, 264, 52, 34], [224, 284, 0.96], 1, 4.4),
    tall: draw(TALL_X, 250, 480, 689, [130, 24, 416], 19, [[106, 146, 1.6], [220, 152, 1.6], [312, 144, 1.4]], [14, 628, 206, 58], [168, 634, 256], [70, 630, 238], [384, 634, 214], [350, 628, 74, 50], [276, 674, 1.3], 1.6, 6.4),
  };
};

// ---------- Isaiah 55:10: rain begins to fall on a dry field that has just been sown; the grains lie bare in the furrows, and nothing has come up yet; at the edge stands the open bag with the grain that is left; the thread is its strap ----------
const rainOnTheSeed = (): Opening => {
  const draw = (X: Pair, clouds: Spot[], hills: P[], land: number, bottom: number, eye: P, home: [number, number, number, number, string], stem: Spot, n: number, gap: number, post: Spot, drops: number, k: number, w: number) => { const [L, R] = X; const b = thing(post); const at = (c: number, t: number): P => [eye[0] + (c - eye[0]) * t, land + (bottom - 5 - land) * ((t - (land - eye[1]) / (bottom - 5 - eye[1])) / (1 - (land - eye[1]) / (bottom - 5 - eye[1])))];
    const t0 = (land - eye[1]) / (bottom - 5 - eye[1]); const rows = Array.from({ length: n * 2 + 1 }, (_, i) => eye[0] + (i - n) * gap);
    const furrow = (c: number) => shape('wash shade', [at(c - gap * 0.2, t0), at(c + gap * 0.2, t0), at(c + gap * 0.2, 1), at(c - gap * 0.2, 1)], false) + [-0.2, 0.2].map((e) => blot([at(c + gap * (e - 0.004), t0), at(c + gap * (e + 0.004), t0), at(c + gap * (e + 0.014), 0.6), at(c + gap * (e + 0.008), 1), at(c + gap * (e - 0.012), 1), at(c + gap * (e - 0.006), 0.6)], false)).join('');
    const seeds = rows.filter((c) => c > L * 1.2 && c < R * 1.2).flatMap((c, i) => [0.5, 0.58, 0.67, 0.77, 0.88, 0.97].filter((t) => t > t0 + 0.06).map((t, j): Spot => { const [x, y] = at(c + (rnd(i * 5 + j) - 0.5) * gap * 0.24, t); return [x, y, t * 1.25 * k]; })).filter(([x]) => x > -8 && x < 460);
    return [flat('shade', L, R, -140, hills[0][1] + 40), far('water', hills, land + 6), house(...home), tree(...stem, 3), far('ochre', [[L, land], [(L + R) / 2, land + 0.6], [R, land]], bottom), ...rows.map(furrow),
      lit(seeds.map(([x, y, s], i) => soft(move(turn([[-4, 0], [-1, -2.4], [4, 0], [-1, 2.4]], rnd(i) * 180), x, y, s), 'paper', 1.4, 4)).join('')), shape('wash paper', rough(L, R, bottom, 3.5, 46, 5).concat([[R, bottom + 20], [L, bottom + 20]]), false),
      ...clouds.map((o) => soft(thing(o)([[-60, 0], [-76, -12], [-66, -30], [-42, -32], [-30, -50], [0, -54], [20, -42], [44, -46], [62, -28], [76, -14], [60, 0], [0, 3]]), 'deep', 1.9, 7)),
      `<path class="ink" d="${Array.from({ length: drops }, (_, i) => { const x = -20 + (490 * ((i * 0.618034 + 0.07) % 1)); const y = clouds[0][1] + 10 * k + rnd(i + 21) * (bottom - 34 * k - clouds[0][1]); const l = (11 + rnd(i + 2) * 8) * k; const q = 0.95 * Math.sqrt(k); return `M${[[x + q, y], [x - l * 0.2 + q, y + l], [x - l * 0.2 - q, y + l], [x - q, y]].map((o) => o.map((v) => Math.round(v * 10) / 10).join(' ')).join('L')}Z`; }).join('')}"/>`,
      soft(b([...corner(-27, 3), [-24, -14], [-27, -34], [-20, -52], ...corner(-25, -64), [0, -58], ...corner(24, -65), [20, -50], [26, -32], [23, -14], ...corner(28, 2), [0, 5]]), 'glow', 2.1, 6), soft(b([...corner(-25, -64), [-12, -70], [8, -70], ...corner(24, -65), [14, -57], [0, -55], [-14, -57]]), 'night', 1.8, 6),
      lit(soft(b([[-17, -61], [-10, -71], [0, -76], [10, -71], [17, -61], [0, -57]]), 'paper', 1.8, 6) + folds([[-8, -65], [0, -70], [7, -65], [-1, -62], [10, -61]].map(([u, v]) => b([[u - 2.4, v], [u + 2.4, v - 1]])), 1.6)), folds([b([[-17, -48], [-15, -34], [-19, -16]]), b([[14, -46], [18, -30], [15, -12]]), b([[-3, -50], [-1, -38]]), b([[-20, -4], [-10, -7]])], 1.6), thread(b([[21, -36], [38, -30], [36, -10], [50, 2], [66, -2]]), { w, taper: 0.1 })].join(''); };
  return {
    ref: 'Isaiah 55:10',
    wide: draw(WIDE_X, [[70, 38, 1.1], [246, 30, 1.3], [390, 42, 1], [-80, 34, 1.1], [500, 32, 1]], [[-130, 122], [-20, 104], [90, 118], [220, 98], [350, 114], [520, 100]], 140, 289, [190, 96], [292, 142, 44, 30, 'glow'], [352, 143, 0.44], 9, 74, [40, 270, 1.1], 76, 1, 4.6),
    tall: draw(TALL_X, [[90, 96, 1.7], [300, 80, 2], [470, 110, 1.6], [-90, 90, 1.7], [600, 90, 1.4]], [[-150, 296], [-20, 258], [90, 284], [220, 246], [350, 274], [600, 250]], 330, 689, [226, 210], [318, 334, 72, 50, 'glow'], [416, 335, 0.72], 6, 118, [64, 652, 1.8], 84, 1.6, 6.8),
  };
};

// ---------- Acts 8:28: on the road through the desert an official rides home in his chariot and reads from a scroll, while the driver holds the horse; the thread is the reins ----------
const readingOnTheWay = (): Opening => {
  const palmTree = (x: number, y: number, s: number) => { const put = thing([x, y, s]); return limb(put([[0, 0], [3, -34], [-2, -70]]), 9 * s, 6 * s, 'shade', 1.6) + [[-34, 4], [-30, -16], [-14, -28], [10, -30], [28, -18], [32, 4]].map(([a, b]) => soft(put([[-2, -70], [-2 + a * 0.5 - b * 0.12, -74 + b * 0.8], [-2 + a, -66 + b], [-2 + a * 0.56 + b * 0.1, -66 + b * 0.42]]), 'deeper', 1.5, 5)).join(''); };
  const draw = (X: Pair, light: Spot, hills: P[], land: P[], bottom: number, trail: [P[], P[]], palms: Spot[], cart: Spot, dust: Spot[], stones: Spot[], k: number, w: number) => { const put = thing(cart); const s = cart[2]; const q = Math.sqrt(s);
    const leg = (o: P[], cls = 'shade') => limb(put(o), 13 * s, 7 * s, cls, 1.7 * q) + blot(put(move([[-5, -3], [4, -3], [7, 3], [-5, 3]], ...o[o.length - 1])), false);
    const wheel = (cx: number, r: number) => ink(put(ring(cx, -r, r, r, 18)), { w: 5.4 * s, closed: true }) + strokes([0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 4 + 0.2; return put([[cx + Math.cos(a) * r, -r + Math.sin(a) * r], [cx - Math.cos(a) * r, -r - Math.sin(a) * r]]); }), 2.8 * q) + soft(put(ring(cx, -r, 6, 6, 10)), 'ochre', 1.8);
    const him: At = [...put([[-54, -34]])[0], 126 * s] as At; const driver: At = [...put([[40, -34]])[0], 122 * s] as At; const g = on(driver, 1); const pg = (o: P[]) => move(turn(o, -8), ...put([[-14, -98]])[0], s);
    return [flat('day', ...X, -140, hills[0][1] + 40), sun(...light), far('glow', hills, bottom), far('ochre', land, bottom), path('paper', ...trail), ...palms.map((o) => palmTree(...o)), ...stones.map((o) => rock(...o)), ...dust.map((o) => soft(thing(o)([[-22, 0], [-26, -9], [-14, -17], [0, -15], [12, -20], [24, -9], [20, 0]]), 'glow', 1.4, 6)),
      leg([[126, -68], [118, -40], [96, -20], [90, -4]]), leg([[190, -70], [212, -46], [204, -24], [214, -8]]),
      soft(put([[104, -82], [112, -92], [140, -92], [168, -95], [186, -106], [198, -128], [206, -142], [210, -152], [216, -143], [228, -134], [244, -118], [240, -111], [228, -113], [217, -115], [212, -98], [206, -76], [194, -60], [162, -54], [122, -56], [108, -62]]), 'shade', 2 * q, 5), leg([[122, -66], [128, -40], [116, -20], [124, -2]]), leg([[188, -68], [192, -40], [180, -20], [186, -2]]),
      blot(put([[108, -90], [99, -80], [95, -60], [98, -40], [103, -56], [107, -74], [113, -82]])), blot(put([[206, -144], [196, -130], [184, -108], [174, -98], [182, -95], [194, -106], [204, -124], [210, -138]])), blot(put(ring(225, -127, 2, 2, 6))), strokes([put([[222, -114], [220, -124], [212, -136]]), put([[160, -94], [156, -76], [158, -56]])], 2.6 * q), limb(put([[60, -44], [120, -62], [196, -76]]), 6 * s, 5 * s, 'ochre', 1.6),
      stands(him, 'water', 0.4), soft(on(him)([[-3.6, -15], [-1.4, -17.8], [2.2, -17.8], [4.2, -15], [2.8, -12.8], [0.4, -12], [-2.2, -12.8]]), 'ochre', 1.7, 5), soft(on(him)([[-2.6, -20.8], [-2.6, -25], [0.9, -25.8], [4.2, -25], [4.2, -20.8], [0.9, -21.8]]), 'paper', 1.8, 5), soft(g([[-4.8, 0], [-4.6, -8], [-3.6, -14], [-1.4, -17.2], [1.6, -17.8], [3.6, -16], [4, -11], [4.2, 0]]), 'glow', 2, 6), face(driver, 1.8, -20.4), soft(g([[-1.4, -19.6], [-2.2, -22], [-0.6, -24.4], [2.2, -25], [4.8, -23.8], [5.4, -21.4], [2.2, -21.4]]), 'deeper', 1.8, 6), soft(g([[-1.2, -21.4], [-2.4, -19.4], [-4.6, -17], [-4.2, -15.4], [-1.6, -17], [0.2, -19.6]]), 'deeper', 1.6, 5), sleeve(driver, 1, [[2.4, -15], [5, -12.6], [7.8, -12.4]]),
      thread([...g([[8.4, -11]]), ...put([[150, -100], [200, -112], [221, -115]])], { w, taper: 0 }), hand(driver, 1, [[2.6, -14.2], [5, -10.8], [7.4, -11]], 0),
      lit(slab(pg([[-22, -17], [22, -17], [22, 17], [-22, 17]]), 'paper', 1.9) + folds([-9, -2, 5, 11].map((v) => pg([[-15, v], [14, v + 0.4]])), 1.7 * q)), ...[-23, 23].map((u) => soft(pg([[u - 4, -21], [u + 4, -21], [u + 4, 21], [u - 4, 21]]), 'ochre', 1.8, 5)),
      hand(him, 1, [[2.2, -13.4], [2.6, -9.8], [4.2, -9.6]], -20), slab(put([[-88, -28], [-94, -86], [-82, -86], [-72, -60], [70, -60], [78, -82], [90, -82], [82, -28]]), 'deeper', 2 * q), folds([put([[-78, -50], [78, -50]]), put([[-80, -38], [78, -38]])], 1.6 * q), wheel(-8, 34)].join(''); };
  return {
    ref: 'Acts 8:28',
    wide: draw(WIDE_X, [336, 44, 18], [[-130, 118], [-20, 96], [70, 112], [170, 82], [270, 104], [390, 88], [520, 104]], [[-130, 168], [100, 160], [300, 166], [520, 158]], 289, [[[-130, 236], [120, 232], [300, 236], [520, 230]], [[-130, 276], [120, 274], [300, 276], [520, 270]]], [[20, 180, 0.9], [-14, 178, 0.7]], [128, 258, 1.02], [[8, 264, 0.8], [-24, 260, 1]], [[366, 208, 0.8], [206, 196, 0.5]], 1, 4),
    tall: draw(TALL_X, [350, 130, 32], [[-150, 320], [-20, 280], [80, 308], [190, 256], [300, 294], [440, 262], [600, 292]], [[-150, 410], [100, 398], [300, 408], [600, 394]], 689, [[[-150, 566], [120, 558], [300, 564], [600, 552]], [[-150, 634], [120, 630], [300, 634], [600, 624]]], [[356, 432, 1.5], [402, 440, 1.2]], [142, 606, 1.2], [[-4, 616, 1.1], [-40, 610, 1.3]], [[60, 470, 1.2], [260, 672, 1.4]], 1.6, 5.4),
  };
};

// ---------- Luke 15:20, the way home: in the evening a road goes up to a house on a hill, the lamp burns inside and the door stands wide open, and a robe and sandals are laid ready beside it (15:22); nobody is on the road; the thread is the border of the robe and the cord of the lamp ----------
const theDoorIsOpen = (): Opening => {
  const draw = (X: Pair, warm: number, hills: P[], hill: P[], bottom: number, trail: [P[], P[]], home: Spot, woods: Spot[], grass: [number, number][], stones: Spot[], n: number, k: number, w: number) => { const h = thing(home); const s = home[2]; const q = Math.sqrt(s);
    return [flat('night', ...X, -140, warm + 8), sky(...X, warm - 30 * k, n, k, () => false), field('ochre', [[X[0], warm], [180, warm - 7 * k], [X[1], warm + 4 * k]], hills[0][1] + 40), far('water', hills, bottom), far('deep', hill, bottom), ...woods.map(([x, y, z], i) => tree(x, y, z, i + 2)),
      // The house: the room behind the open door has a lamp and a table, and the door is turned back against the wall.
      slab(h([[-62, 2], [-62, -70], [62, -70], [62, 2]]), 'glow', 2 * q), slab(h([[-67, -70], [-67, -79], [67, -79], [67, -70]]), 'shade', 1.9 * q), slab(h([[31, -40], [31, -57], [49, -57], [49, -40]]), 'ochre', 1.8 * q), folds([h([[40, -40], [40, -57]])], 1.6 * q),
      slab(h([[-16, 2], [-16, -54], [16, -54], [16, 2]]), 'ochre', 2 * q), strokes([h([[-7, -17], [16, -17]]), h([[-3, -17], [-3, 0]]), h([[12, -17], [12, 0]])], 2.6 * q), thread(h([[2, -53], [2, -41]]), { w: w * 0.8, taper: 0 }), blot(h([[-5, -36], [-3, -40], [7, -40], [9, -36], [2, -33]])), flame(...h([[2, -40]])[0], 0.62 * s),
      slab(h([[-16, 2], [-16, -54], [-40, -59], [-40, 8]]), 'deeper', 2 * q), folds([h([[-24, 3], [-24, -56]]), h([[-32, 5], [-32, -57]])], 1.5 * q), blot(h(ring(-36, -24, 1.8, 2.4, 7))),
      // The bench beside the door, with the robe over it, and the sandals in front.
      strokes([h([[25, -14], [25, 3]]), h([[55, -14], [55, 3]])], 3 * q), slab(h([[21, -13], [21, -18], [59, -18], [59, -13]]), 'shade', 1.7 * q), lit(soft(h([...corner(28, -20), [40, -22], ...corner(52, -20), [53, -10], ...corner(52, -2), [40, -1], ...corner(28, -2), [27, -10]]), 'paper', 1.8 * q, 5) + folds([h([[35, -18], [35, -8]]), h([[45, -18], [45, -8]])], 1.4 * q)), thread(h([[28, -4.6], [40, -3.6], [52, -4.6]]), { w, taper: 0 }),
      path('glow', ...trail), ...[33, 42].map((u) => soft(h([[u - 3, 8], [u - 3.4, 4], [u, 1], [u + 3.4, 4], [u + 3, 8], [u, 9.4]]), 'ochre', 1.7 * q, 4)), slab(h([[-19, 8], [-19, 2], [19, 2], [19, 8]]), 'paper', 1.8 * q), tufts(grass, k), ...stones.map((o) => rock(...o, 'water'))].join(''); };
  return {
    ref: 'Luke 15:20',
    wide: draw(WIDE_X, 92, [[-130, 134], [-20, 114], [70, 130], [160, 112], [300, 126], [400, 108], [520, 122]], [[-130, 196], [0, 184], [110, 160], [190, 136], [250, 128], [320, 136], [420, 168], [520, 180]], 289, [[[-60, 300], [40, 262], [160, 240], [214, 214], [196, 190], [214, 166], [238, 136]], [[90, 300], [130, 280], [226, 254], [262, 218], [240, 192], [246, 168], [262, 136]]], [250, 132, 1.34], [[366, 150, 0.7], [134, 160, 0.46]], [[40, 222], [320, 214], [300, 262], [130, 206]], [[306, 240, 0.8], [88, 236, 0.6]], 40, 1, 4.8),
    tall: draw(TALL_X, 268, [[-150, 352], [-20, 314], [80, 342], [180, 308], [330, 334], [450, 302], [600, 326]], [[-150, 480], [0, 456], [120, 412], [210, 372], [280, 358], [350, 370], [470, 430], [600, 456]], 689, [[[-80, 720], [30, 640], [180, 586], [250, 528], [216, 470], [240, 420], [264, 372]], [[110, 720], [170, 660], [280, 610], [326, 536], [276, 470], [282, 420], [296, 372]]], [270, 362, 2.05], [[438, 414, 1.1], [92, 426, 0.76]], [[60, 560], [380, 540], [340, 660], [130, 500]], [[370, 610, 1.3], [90, 590, 1]], 70, 1.6, 7),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/40-praying-the-psalms': theLyreOnTheBench,
  'new/52-praying-for-others': prayForYourServants,
  'new/86-pauls-prayers': theLetterGrows,
  'new/69-praying-aloud': threeTogether,
  'new/78-short-prayers': beforeTheKing,
  'new/95-unanswered-prayer': sideBySide,
  'new/54-silence-and-solitude': theQuietShore,
  'new/94-distracted-in-prayer': theLoadComesOff,
  'new/57-keeping-a-journal': writtenAtNight,
  'new/85-morning-prayer': theShuttersOpen,
  'new/66-evening-review': readyForSleep,
  'new/62-reading-the-whole-bible': oneOfMany,
  'new/93-reading-proverbs': fatherAndMother,
  'new/74-when-reading-feels-dry': rainOnTheSeed,
  'new/98-when-you-dont-understand': readingOnTheWay,
  'new/142-when-faith-grows-cold': theDoorIsOpen,
};
/** The pictures of the unit "daily-practice" for new believers, by lesson id. */
export const NEW_PRACTICE = slimmed(DRAWN);

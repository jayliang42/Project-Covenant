// The opening pictures of the path for guests (seeking), unit "hard questions", second part. The rules are at the top of openings.ts.
// These lessons speak of things that have hurt people. No picture here threatens, accuses or shows anyone as less, and
// none of them gives an answer. God and Jesus are not drawn.
import { curve, type P } from './pen.ts';
import { arm, blot, box, corner, crowd, field, floorLine, head, ink, move, person, pot, ring, rnd, shape, slab, staff, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed, solid } from './openings7.ts';
import { far, sun } from './openings13.ts';

type At = [number, number, number];
/** A soft shape in colour, with fewer points than solid(), which keeps the page small. */
export const soft = (o: P[], cls: string, w = 1.9) => shape('wash paper', o, true, 7) + shape(`wash ${cls}`, o, true, 7) + ink(o, { w, closed: true, step: 7 });
/** Someone who walks to the right, in dark ink or in a coloured robe: the robe, two feet and the head. */
const walks = (x: number, y: number, h: number, cls?: string, lean = 1.2, stride = 1) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const robe = put([[-5.8, -2.2], [-4.6, -8], [-3.2, -15], [0.4 + lean * 0.3, -17.6], [3.4 + lean * 0.3, -15.2], [4.4, -8], [5.6, -2.4], [0, -1.6]]);
  return strokes([put([[-2, -4], [-2 - 2.6 * stride, -0.5], [-2 - 0.6 * stride, 0.2]]), put([[2, -4], [2 + 2.2 * stride, -0.2], [2 + 4.6 * stride, 0.2]])], 2 * Math.sqrt(s)) + (cls ? solid(robe, cls, 2, true) + strokes([put([[-1.6, -9], [-2.4, -3]]), put([[1.8, -9], [2.4, -3]])], 1.3) : blot(robe)) + head(x + lean * s, y - 20.7 * s, 3 * s); };
/** A shawl over the head and back of someone who looks to the right; the face stays free. */
export const shawl = (x: number, y: number, h: number, cls: string) => solid(move([[3.4, -23.4], [1.2, -24.8], [-1.6, -23.8], [-3, -20.4], [-4.4, -16], [-5.8, -9.8], [-1.8, -8.4], [1.4, -12.4], [2.6, -16.6], [0.8, -18.6], [0.6, -20.8], [1.6, -22.6]], x, y, h / 24), cls, 2, true);
/** A scarf tied close over the hair of a head with its middle on (x, y), for a person of h units, with one end on the shoulder (side 1: on the right). The face stays free. */
export const scarf = (x: number, y: number, h: number, cls: string, side: 1 | -1 = -1) => { const s = h / 24; const put = (pts: P[], d: number) => move(pts, x, y, d * s, s); return soft(put([[-3.3, -0.4], [-2.5, 0.2], [-2.3, 2.6], [-2.6, 5.6], [-4.4, 5.4], [-4, 2.4]], -side), cls, 1.6) + soft(put([[-3.3, 0.1], [-3.2, -1.9], [-1.8, -3.5], [0, -3.9], [1.8, -3.5], [3.2, -1.9], [3.3, 0.1], [1.7, -1.2], [0, -1.6], [-1.7, -1.2]], 1), cls, 1.7); };

// ---------- Joshua 2: inside the house on the wall Rahab ties the red cord in the window; it is still early, and outside the land lies quiet ----------
const inTheWindow = (): Opening => {
  const palm = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return strokes([put([[0, 0], [1.4, -14], [0.4, -30]])], 3 * Math.sqrt(s)) + strokes([[-16, -24], [-15, -34], [-7, -42], [7, -42], [15, -34], [16, -24]].map(([a, b]) => put([[0.4, -30], [a * 0.6, Math.min(b, -30) - 4], [a, b]])), 2.6 * Math.sqrt(s)); };
  /** Stalks of flax, tied and set upright to dry. */
  const flax = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return solid(put([[-13, 0], [-8, -40], [-20, -86], [-8, -92], [4, -94], [18, -86], [8, -40], [13, 0]]), 'ochre', 1.8, true) + strokes([-9, -4, 1, 6, 10].map((a, i) => put([[a, -4], [a * 0.5, -42], [a * 1.5, -84 + (i % 2) * 6]])), 1.3) + ink(put([[-8, -42], [0, -39], [8, -42]]), 2.6); };
  /** Rough stones, one on the other, at one side of the opening (dir -1: at its left). */
  const rocks = (x: number, y0: number, y1: number, dir: 1 | -1, t: number) => { const n = 6; const c = (y1 - y0) / n; return Array.from({ length: n }, (_, i) => { const a = x + dir * (t * (1.5 + (i % 2) * 0.9) + rnd(i + dir) * t * 0.5); const q = (rnd(i + 3 + dir) - 0.5) * 2.4; return slab([[x + q * 0.4, y0 + i * c], [a, y0 + i * c + q], [a + q, y0 + (i + 1) * c], [x - q * 0.3, y0 + (i + 1) * c]], i % 3 === 1 ? 'paper' : 'shade', 1.7); }); };
  const draw = (L: number, R: number, floor: number, bottom: number, win: [number, number, number, number], deep: number, post: [number, number], hills: P[], plain: P[], palms: At[], knot: P, k: number, who: At, things: string, w: number) => { const [x0, y0, x1, y1] = win; const [px, pw] = post; const [x, y, h] = who; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const under = (top: P[]): P[] => [...curve(top, false, 6), [x1, y1], [x0, y1]]; const [a, b] = knot;
    const hand = (dx: number, dy: number): P => [a + dx * k, b + dy * k];
    return [flat('deeper', L, R, -140, floor + 3), field('deep', [[L, floor], [(L + R) / 2, floor], [R, floor]], bottom), floorLine(floor),
      flat('paper', x0, x1, y0, y1), flat('glow', x0, x1, y0, y1), shape('wash water', under(hills), false), ink(hills, 1.5), shape('wash paper', under(plain), false), shape('wash ochre', under(plain), false), ink(plain, 1.5), ...palms.map((p) => palm(...p)),
      ...rocks(x0, y0 - deep, y1 + deep, -1, deep), ...rocks(x1, y0 - deep, y1 + deep, 1, deep), slab([[x0 - deep * 2.4, y0], [x0 - deep * 2.2, y0 - deep * 1.5], [x1 + deep * 2.3, y0 - deep * 1.7], [x1 + deep * 2.5, y0 + 1]], 'ochre', 2), strokes([[[x0 - deep, y0 - deep * 0.9], [x0 + deep * 4, y0 - deep]], [[x1 - deep * 6, y0 - deep * 0.6], [x1, y0 - deep * 0.7]]], 1.3),
      slab([[x0, y1], [x1, y1], [x1 + deep * 1.6, y1 + deep * 1.5], [x0 - deep * 1.6, y1 + deep * 1.4]], 'paper', 1.9), slab([[x0 - deep * 1.6, y1 + deep * 1.4], [x1 + deep * 1.6, y1 + deep * 1.5], [x1 + deep * 1.5, y1 + deep * 2.6], [x0 - deep * 1.5, y1 + deep * 2.5]], 'shade', 1.9),
      solid([[px, y1 + deep * 0.8], [px + 1.4 * k, (y0 + y1) / 2], [px - 0.6 * k, y0], [px + pw, y0], [px + pw - 0.4 * k, y0 * 0.4 + y1 * 0.6], [px + pw + 1.6 * k, y1 + deep * 0.8]], 'ochre', 1.8), strokes([[[px + pw * 0.5, b + 24 * k], [px + pw * 0.4, b + 40 * k]], [[px + pw * 0.6, b + 56 * k], [px + pw * 0.6, b + 74 * k]]], 1.2), things,
      blot(put([[-5.4, 0], [-4.8, -8], [-3.6, -15], [0, -17.8], [3, -15.4], [3.4, -9], [5, 0], [0, 0.8]])), head(x + 1.2 * s, y - 20.7 * s, 3 * s), shawl(x, y, h, 'water'), strokes([put([[-1.4, -22], [-2.2, -17], [-3.6, -11]]), put([[0.4, -17.4], [-0.6, -13.6], [-1.6, -10.4]])], 1.4),
      // The cord goes round the pole, a short end is in her hands, and the long end runs over the sill to the outside.
      ...[-7, -1, 5].map((d) => thread([[px - 1.5, b + d * k + 1], [px + pw / 2, b + d * k + 3], [px + pw + 1.5, b + d * k]], { w, taper: 0 })), thread([[px, b - 1 * k], hand(-12, 1), hand(-19, 12), hand(-21, 28)], { w, taper: 0.2 }), thread([[px + pw, b + 5 * k], [px + pw + 14 * k, b + 18 * k], [px + pw + 22 * k, b + 46 * k], [px + pw + 24 * k, y1 - 6 * k], [px + pw + 28 * k, y1 + deep * 0.9], [px + pw + 40 * k, y1 + deep * 1.05], [px + pw + 48 * k, y1 + deep * 0.5], [px + pw + 51 * k, y1 + 0.5]], { w: w * 1.1, taper: 0 }),
      ink([put([[1.4, -14.8]])[0], hand(-34, 72), hand(-19, 14)], { w: 2.4 * s, taper: 0.15 }), ink([put([[1.6, -16]])[0], hand(-44, 56), hand(-11, 0)], { w: 2.3 * s, taper: 0.15 })].join(''); };
  return {
    ref: 'Joshua 2:18, 21',
    wide: draw(-130, 520, 232, 289, [128, 34, 330, 176], 12, [206, 9], [[128, 92], [160, 76], [200, 86], [250, 62], [290, 76], [330, 60]], [[128, 128], [200, 122], [260, 126], [330, 120]], [[286, 150, 0.8], [312, 164, 1]], [211, 80], 1, [116, 270, 166], flax(322, 262, 0.9) + flax(354, 270, 0.98) + pot(38, 264, 0.9), 3.8),
    tall: draw(-150, 600, 520, 689, [84, 120, 398, 420], 20, [238, 14], [[84, 250], [140, 214], [200, 236], [280, 184], [340, 214], [398, 178]], [[84, 330], [180, 318], [290, 328], [398, 312]], [[340, 366, 1.3], [376, 396, 1.7]], [245, 226], 1.6, [112, 644, 330], flax(346, 640, 1.45) + flax(396, 656, 1.6), 5.6),
  };
};

// ---------- Jonah 4: he sits under the shelter that he made, his arms round his knees, and watches the far city; the thread ties the poles together ----------
const underHisShelter = (): Opening => {
  const sulks = (x: number, y: number, h: number) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, -s, s); return solid(put([[-7.4, 0.4], [-7.8, -4], [-6.4, -10], [-2.8, -13.6], [1.6, -12.8], [3.6, -9.4], [6, -10.6], [8.2, -9.6], [10.4, -1], [13, -0.8], [12.8, 0.6]]), 'water', 2.2, true) + strokes([put([[-3.8, -7.6], [-4.4, -1.4]]), put([[4.6, -4], [4, -1.2]])], 1.5) + head(x - 3 * s, y - 15.4 * s, 3 * s) + ink(put([[-0.8, -11], [2.4, -5.8], [8.6, -6.6]]), { w: 2.2 * s, taper: 0.1 }) + blot(ring(...put([[8.8, -6.7]])[0], 1.4 * s, 1.2 * s, 9)); };
  const city = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return slab(put([[-16, -12], [-16, -20], [-10, -20], [-10, -27], [-4, -27], [-4, -33], [6, -33], [6, -27], [12, -27], [12, -20], [18, -20], [18, -12]]), 'shade', 1.3) + slab(put([[-36, 0], [-36, -15], [-28, -15], [-28, -11], [-12, -11], [-12, -17], [-4, -17], [-4, -11], [12, -11], [12, -17], [20, -17], [20, -11], [32, -11], [32, -15], [40, -15], [40, 0]]), 'paper', 1.5) + slab(put([[-1, 0], [-1, -7], [5, -7], [5, 0]]), 'deeper', 1.1); };
  /** A roof of cut branches: a long low heap with leaves along its lower edge. */
  const roof = (x0: number, x1: number, y: number, t: number, n: number) => { const c = (x1 - x0) / n; const o: P[] = [[x0, y], ...Array.from({ length: n }, (_, i): P[] => [[x0 + c * (i + 0.5), y - t * (0.9 + rnd(i + 3) * 0.4)], [x0 + c * (i + 1), y - t * 0.7]]).flat(), [x1 + c * 0.3, y - t * 0.2], ...Array.from({ length: n }, (_, i): P[] => [[x1 - c * (i + 0.3), y + t * (0.35 + rnd(i + 40) * 0.5)], [x1 - c * (i + 0.8), y + t * 0.02]]).flat()];
    return solid(o, 'deeper', 2, true) + strokes(Array.from({ length: n * 2 }, (_, i): P[] => { const p = x0 + c * (0.35 + i * 0.5); const q = y - t * (0.2 + rnd(i + 9) * 0.45); return [[p - c * 0.14, q + 3], [p, q - t * 0.12], [p + c * 0.16, q + 2]]; }), 1.4); };
  const draw = (L: number, R: number, ridge: P[], ground: P[], bottom: number, light: At, town: At, posts: [number, number, number, number], rear: [number, number, number], beam: number, leaves: [number, number, number, number, number], shadow: P[], man: At, more: string, k: number, w: number) => { const [a, b, foot, t] = posts; const [c, d, foot2] = rear;
    const pole = (x: number, y0: number, y1: number, m: number) => slab([[x, y1], [x + m * 0.12, y0], [x + m, y0], [x + m * 1.1, y1]], 'shade', 1.7);
    const cross = (x: number) => [thread([[x - 5 * k, beam - 7 * k], [x + t + 5 * k, beam + t + 5 * k]], { w, taper: 0 }), thread([[x + t + 5 * k, beam - 7 * k], [x - 5 * k, beam + t + 5 * k]], { w, taper: 0 })].join('');
    const wound = Array.from({ length: 9 }, (_, i): P[] => { const u = a + t + 14 * k + (i * (b - a - t - 32 * k)) / 8; return [[u - 2 * k, beam + t * 0.9], [u + 6 * k, beam - t * 0.05]]; });
    return [flat('glow', L, R, -140, ground[0][1] + 6), sun(...light), far('water', ridge, ground[0][1] + 20), far('ochre', ground, bottom), city(...town), more, shape('wash deep', shadow), pole(c, beam, foot2, t * 0.8), pole(d, beam, foot2, t * 0.8), sulks(...man), pole(a, beam - 6 * k, foot, t), pole(b, beam - 6 * k, foot, t), slab([[a - 16 * k, beam], [b + t + 16 * k, beam - 1], [b + t + 16 * k, beam + t * 0.86], [a - 16 * k, beam + t * 0.9]], 'shade', 1.7), roof(...leaves), ...wound.map((q) => thread(q, { w: w * 0.9, taper: 0 })), cross(a), cross(b), thread([[b + t + 5 * k, beam + t + 5 * k], [b + t + 9 * k, beam + t + 18 * k], [b + t + 5 * k, beam + t + 32 * k]], { w, taper: 0.3 })].join(''); };
  return {
    ref: 'Jonah 4:5',
    wide: draw(-130, 520, [[-130, 132], [-20, 122], [80, 130], [200, 120], [330, 128], [520, 118]], [[-130, 146], [60, 140], [240, 146], [520, 138]], 289, [48, 44, 20], [62, 142, 0.9], [150, 350, 272, 11], [180, 326, 240], 84, [128, 384, 78, 26, 8], [[140, 262], [200, 240], [330, 238], [384, 256], [370, 280], [250, 286], [150, 280]], [272, 268, 172], tufts([[40, 200], [96, 240], [20, 262], [-50, 220]], 0.9), 1, 3.6),
    tall: draw(-150, 600, [[-150, 290], [-20, 272], [100, 286], [230, 268], [360, 280], [600, 264]], [[-150, 316], [60, 306], [240, 314], [600, 302]], 689, [84, 116, 36], [76, 312, 1.5], [164, 396, 646, 16], [206, 364, 580], 262, [126, 440, 254, 42, 7], [[150, 634], [220, 590], [370, 584], [440, 616], [424, 660], [290, 676], [160, 662]], [296, 640, 250], tufts([[30, 420], [40, 560], [410, 480], [-60, 460]], 1.5), 1.6, 5.2),
  };
};

// ---------- Philemon: Onesimus is on his way with the letter; he crosses a bridge over a river and holds the letter to his chest; the thread is the cord that ties it ----------
const withALetter = (): Opening => {
  const draw = (L: number, R: number, peaks: P[], snow: P[][], shore: P[], bottom: number, deck: [number, number, number], arches: [number, number, number][], water: number, man: At, w: number) => { const [ends, mid, thick] = deck; const [x, y, h] = man; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const cx = (L + R) / 2;
    const top = (q: number) => ends + (mid - ends) * (1 - ((q - cx) / ((R - L) / 2)) ** 2); const edge = Array.from({ length: 14 }, (_, i): P => { const q = L + ((R - L) * i) / 13; return [q, top(q)]; });
    const hole = (a: number, r: number, spring: number): P[] => [[a - r, water + 4], [a - r, spring], ...Array.from({ length: 9 }, (_, i): P => { const t = Math.PI * (1 - (i + 1) / 10); return [a + Math.cos(t) * r, spring - Math.sin(t) * r]; }), [a + r, spring], [a + r, water + 4]];
    const stones = Array.from({ length: 34 }, (_, i): P[] => { const q = L + rnd(i + 4) * (R - L); const v = top(q) + thick + rnd(i + 44) * (water - top(q) - thick * 1.4); return [[q, v], [q + thick * 1.3, v]]; }).filter(([p, q]) => arches.every(([a, r, m]) => q[0] < a - r - 3 || p[0] > a + r + 3 || p[1] < m - r - 4));
    const roll = move(turn([[-1.7, -4.8], [1.7, -4.8], [1.7, 4.8], [-1.7, 4.8]], 24), x + 4.2 * s, y - 12.2 * s, s); const on = (u: number, v: number): P => move(turn([[u, v]], 24), x + 4.2 * s, y - 12.2 * s, s)[0];
    return [flat('day', L, R, -140, shore[0][1] + 10), far('deep', peaks, shore[0][1] + 20), '<g class="salt">', ...snow.map((o) => shape('wash paper', o, false)), '</g>', far('glow', shore, water + 6), slab([...edge, [R, water + 4], [L, water + 4]], 'shade', 2), ...arches.map((a) => { const o = hole(...a); return shape('wash paper', o, false) + shape('wash glow', o, false) + ink(o, 1.8); }), strokes(stones, 1.3), ink(edge.map(([q, v]): P => [q, v + thick * 0.8]), 1.7), field('deeper', [[L, water], [cx, water + 1], [R, water - 1]], bottom), ink([[L, water], [cx, water + 1], [R, water - 1]], 1.5),
      strokes(Array.from({ length: 22 }, (_, i): P[] => { const q = L + ((i + rnd(i + 21) * 0.4) * (R - L)) / 22; const v = water + 8 + (((i * 5) % 7) / 7) * (bottom - water - 22); const e = thick / 12; return [[q, v], [q + 9 * e, v - 3 * e], [q + 18 * e, v], [q + 27 * e, v - 3 * e], [q + 36 * e, v]]; }), 1.4),
      walks(x, y, h, 'deeper', 0.6, 0.5), solid(put([[1.4, -17], [-1.6, -17.2], [-3.8, -14.6], [-5, -9], [-6.6, -2.8], [-2.8, -2.2], [-1.6, -9], [-0.4, -14]]), 'ochre', 2, true), strokes([put([[-2.6, -14], [-3.6, -9], [-4.6, -4]])], 1.3),
      '<g class="salt">', slab(roll, 'paper', 1.9), '</g>', ...[-1.7, -0.6].map((v) => thread([on(-1.9, v), on(0, v + 0.4), on(1.9, v)], { w, taper: 0 })), thread([on(0.3, -0.3), on(1, 1), on(0.6, 2.4)], { w: w * 0.8, taper: 0.3 }),
      // One arm holds the letter against the chest.
      ink(put([[0.2, -14.4], [-0.2, -9.6], [3.4, -8.2]]), { w: 2.2 * s, taper: 0.1 }), blot(ring(...put([[3.6, -8.2]])[0], 1.4 * s, 1.2 * s, 9))].join(''); };
  return {
    ref: 'Philemon 10-12',
    wide: draw(-130, 520, [[-130, 120], [-50, 92], [10, 104], [84, 52], ...corner(110, 34), [150, 62], [190, 84], [250, 72], ...corner(300, 50), [350, 84], [420, 74], [520, 108]], [[[90, 48], [110, 34], [134, 51], [122, 56], [112, 50], [102, 60]], [[280, 60], [300, 50], [320, 64], [306, 62], [296, 68]]], [[-130, 140], [60, 134], [240, 142], [520, 134]], 289, [208, 184, 14], [[-60, 42, 262], [60, 46, 262], [195, 52, 262], [330, 46, 262], [450, 42, 262]], 258, [180, 186, 148], 3.8),
    tall: draw(-150, 600, [[-150, 300], [-60, 250], [10, 276], [100, 170], ...corner(140, 130), [200, 200], [250, 240], [310, 214], ...corner(370, 176), [440, 236], [500, 220], [600, 280]], [[[110, 160], [140, 130], [172, 168], [156, 178], [142, 164], [126, 186]], [[340, 196], [370, 176], [396, 198], [378, 196], [364, 208]]], [[-150, 340], [60, 328], [240, 342], [600, 328]], 689, [470, 432, 22], [[-60, 66, 570], [100, 70, 570], [290, 84, 570], [474, 66, 570]], 584, [180, 440, 250], 5.4),
  };
};

// ---------- Leviticus 5: a man and a woman who cannot pay for a lamb bring two doves; the thread is the red yarn in the hanging of the gate, which has four posts (Exodus 27:16) ----------
const twoDoves = (): Opening => {
  const dove = (x: number, y: number, s: number, dir: 1 | -1) => { const put = (pts: P[]) => move(pts, x, y, dir * s, s); return `<g data-c="dove">${solid(put([[-26, -6], [-24, -10], [-10, -13], [0, -21], [5, -29], [11, -31], [16, -27], [15.4, -21], [15, -12], [9, -4], [-2, 0], [-12, -3]]), 'paper', 1.9, true)}${ink(put([[-20, -8], [-6, -5], [6, -9], [5, -16], [-3, -17]]), 1.5)}${blot(put([[15.4, -28], [20.6, -25.4], [15.4, -24.2]]))}${blot(ring(...put([[11.6, -27]])[0], 1.3 * s, 1.3 * s, 7))}</g>`; };
  const draw = (L: number, R: number, hills: P[], ground: P[], bottom: number, court: [number, number, number], gate: [number, number], inner: string, wife: At, man: At, grass: string, w: number) => { const [top, foot, gap] = court; const [g0, g1] = gate; const [x, y, h] = wife; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const [a, b, k] = man;
    const cloth = (x0: number, x1: number, cls: string) => { const sag = (foot - top) * 0.05; return solid([[x0, top], [(x0 + x1) / 2, top + sag], [x1, top], [x1, foot - 2], [x0, foot - 2]], cls, 1.6) + strokes([0.25, 0.5, 0.75].map((u): P[] => [[x0 + (x1 - x0) * u, top + sag * 1.6], [x0 + (x1 - x0) * u + 1, foot - 6]]), 1); };
    const post = (q: number) => slab(box(q - gap * 0.05, foot + 2, gap * 0.1, foot - top + gap * 0.14), 'ochre', 1.6); const panels: string[] = []; const posts: string[] = [];
    for (let q = g0; q > L; q -= gap) { panels.push(cloth(q - gap, q, 'paper')); posts.push(post(q)); } for (let q = g1; q < R; q += gap) { panels.push(cloth(q, q + gap, 'paper')); posts.push(post(q)); }
    const rows = [0.2, 0.5, 0.8]; const n = 8; const wave = (v: number) => Array.from({ length: n * 2 + 1 }, (_, i): P[] => corner(g0 + 4 + ((g1 - g0 - 8) * i) / (n * 2), top + (foot - top) * v + (i % 2 ? -1 : 1) * (foot - top) * 0.05)).flat();
    return [far('water', hills, ground[0][1] + 10), inner, ...panels, cloth(g0, g1, 'deep'), ...rows.map((v) => thread(wave(v), { w, taper: 0 })), ...posts, post(g0 + (g1 - g0) / 3), post(g0 + ((g1 - g0) * 2) / 3), far('glow', ground, bottom), grass,
      walks(a, b, k, 'shade'), arm(a, b, k, [[7.6, 0.4], [7, -19]], 1.6), arm(a, b, k, [[2.4, -14.6], [5, -12], [7.2, -13]], 2.6),
      walks(x, y, h), shawl(x, y, h, 'water'),
      '<g class="salt">', dove(...put([[5.4, -11.4]])[0], s * 0.2, -1), dove(...put([[9.6, -11.2]])[0], s * 0.2, 1), '</g>', solid(put([[1.6, -12.6], [13.4, -12.6], [12, -8.4], [3, -8.4]]), 'ochre', 1.9), strokes([put([[2.2, -11.2], [13, -11.2]]), put([[2.6, -9.8], [12.6, -9.8]]), ...[4, 6, 8, 10, 12].map((q) => put([[q - 0.6, -12.4], [q - 0.4, -8.6]]))], 1.3), ink(put([[1.4, -14.8], [3.4, -10.4], [9.6, -9]]), { w: 2.4 * s, taper: 0.1 })].join(''); };
  const holy = (x: number, y: number, s: number) => slab(move([[-60, 0], [-60, -44], [-52, -52], [52, -52], [60, -44], [60, 0]], x, y, s), 'shade', 1.8) + strokes([-36, -12, 12, 36].map((a) => move([[a, -50], [a, 0]], x, y, s)), 1.2);
  return {
    ref: 'Leviticus 5:7',
    wide: draw(-130, 520, [[-130, 64], [-10, 44], [110, 58], [230, 32], [360, 50], [520, 30]], [[-130, 148], [60, 146], [240, 148], [520, 144]], 289, [64, 148, 56], [250, 346], holy(298, 74, 0.86), [190, 272, 170], [70, 262, 180], tufts([[290, 196], [330, 244], [20, 270], [220, 282]], 0.9), 3.4),
    tall: draw(-150, 600, [[-150, 210], [-10, 170], [110, 196], [230, 150], [360, 180], [600, 140]], [[-150, 400], [60, 396], [240, 400], [600, 392]], 689, [226, 400, 100], [262, 424], holy(344, 240, 1.4), [262, 644, 290], [80, 620, 304], tufts([[300, 470], [400, 560], [30, 660], [360, 650]], 1.5), 4.8),
  };
};

// ---------- Genesis 22: father and son go up the hill side by side, the boy with the wood on his back; the thread ties the wood ----------
const upTheHill = (): Opening => {
  const wood = (x: number, y: number, s: number, w: number) => { const put = (pts: P[]) => move(pts, x, y, s); const logs: [P, P][] = [[[-20, -9], [20, -13]], [[-22, -2], [21, -5]], [[-19, 5], [22, 3]], [[-21, 11], [19, 10]], [[-15, -15], [17, -19]]];
    return logs.map(([a, b]) => { const o = put([[a[0], a[1] - 3.6], [b[0], b[1] - 3.6], [b[0], b[1] + 3.6], [a[0], a[1] + 3.6]]); return slab(o, 'ochre', 1.7); }).join('') + strokes(logs.map(([a, b]) => put([[a[0] + 6, a[1]], [b[0] - 8, b[1] + 0.4]])), 1) + [-10, 10].map((a) => thread(put([[a, -21], [a + 1.6, -4], [a, 16]]), { w, taper: 0 })).join(''); };
  const bush = (x: number, y: number, s: number) => solid(move([[-20, 2], [-24, -8], [-14, -18], [-4, -24], [8, -22], [18, -16], [23, -6], [18, 2]], x, y, s), 'deeper', 1.7, true) + strokes([[[-10, -10], [-5, -14]], [[4, -14], [9, -17]], [[8, -6], [13, -9]]].map((q) => move(q as P[], x, y, s)), 1.3);
  const stone = (x: number, y: number, s: number) => solid(move([[-12, 1], [-9, -8], [1, -11], [10, -7], [13, 1]], x, y, s), 'shade', 1.6, true);
  const draw = (L: number, R: number, rear: P[], next: P[], slope: P[], bottom: number, track: P[], father: At, son: At, more: string, w: number) => { const [a, b, k] = father; const [x, y, h] = son; const s = h / 24;
    return [flat('glow', L, R, -140, rear[0][1] + 30), far('water', rear, bottom - 10), far('day', next, bottom - 6), far('deep', slope, bottom), ink(track, 1.4), more,
      walks(a, b, k, 'shade', 0.2), staff(a, b, k, 1), walks(x, y, h, 'glow', 2.2), wood(x - 6.6 * s, y - 13.4 * s, s * 0.29, w), ink(move([[1.4, -14.4], [1.6, -10.6], [-2.6, -9.6]], x, y, s), { w: 2.2 * s, taper: 0.1 })].join(''); };
  return {
    ref: 'Genesis 22:6',
    wide: draw(-130, 520, [[-130, 120], [-40, 96], [50, 112], [140, 80], [240, 104], [340, 70], [520, 96]], [[-130, 180], [-20, 160], [80, 172], [190, 140], [300, 150], [520, 110]], [[-130, 276], [0, 262], [110, 240], [210, 208], [300, 166], [390, 132], [520, 96]], 289, [[-130, 290], [20, 282], [140, 256], [240, 220], [330, 176], [420, 142], [520, 116]], [244, 206, 142], [210, 222, 106], bush(338, 160, 1) + bush(40, 262, 0.8) + stone(330, 214, 1) + stone(236, 262, 1.2) + tufts([[290, 236], [360, 194], [90, 280]], 0.9), 3.4),
    tall: draw(-150, 600, [[-150, 250], [-40, 206], [60, 236], [160, 170], [270, 214], [380, 150], [600, 200]], [[-150, 370], [-20, 330], [90, 356], [220, 290], [340, 310], [600, 230]], [[-150, 640], [0, 606], [110, 552], [220, 478], [310, 400], [410, 330], [600, 230]], 689, [[-150, 680], [20, 652], [140, 588], [250, 510], [340, 430], [440, 362], [600, 268]], [262, 466, 246], [204, 502, 184], bush(392, 340, 1.7) + bush(36, 602, 1.3) + stone(380, 460, 1.7) + stone(270, 600, 2) + tufts([[330, 540], [420, 420], [170, 660], [360, 640]], 1.5), 4.8),
  };
};

// ---------- 1 Samuel 1: the family eats together; Hannah does not touch her food, and Elkanah turns to her; the thread is the border of her robe and her scarf ----------
const doesNotEat = (): Opening => {
  /** Hannah sits facing us with her head bowed and her hands in her lap. */
  const hannah = (x: number, y: number, h: number, w: number) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); return soft(put([[-8.8, 0], [-8, -4.2], [-5, -6.8], [-4.6, -11], [-2.8, -14.4], [0.2, -15.2], [3, -14.4], [4.6, -11], [5, -6.8], [8, -4.2], [8.8, 0], [0, 1]]), 'water', 2.1) + strokes([put([[-4.8, -6.6], [-2.6, -2.6], [2, -2]]), put([[4.8, -6.6], [4.4, -4.4]])], 1.5) + thread(put([[-8.2, -0.9], [-4, -0.1], [0, 0.1], [4, -0.1], [8.2, -0.9]]), { w, taper: 0.1 })
    + ink(put([[-3.8, -11.4], [-3.6, -7], [0.2, -5]]), { w: 2 * s, taper: 0.15 }) + ink(put([[4, -11.4], [4, -7.2], [0.8, -4.8]]), { w: 2 * s, taper: 0.15 }) + head(x + 1.2 * s, y - 16.6 * s, 3 * s) + scarf(x + 1.2 * s, y - 16.6 * s, h, 'deeper') + thread(move([[-3.2, 0], [-1.7, -1.3], [0, -1.7], [1.7, -1.3], [3.2, 0]], x + 1.2 * s, y - 16.6 * s, s), { w: w * 0.8, taper: 0.1 }); };
  const bowl = (x: number, y: number, s: number, full: boolean) => (full ? soft(move([[-12, -8], [-9, -15], [-2, -18], [6, -16], [12, -8]], x, y, s), 'ochre', 1.6) + strokes([move([[-4, -13], [2, -14]], x, y, s)], 1.2) : '') + soft(move([[-15, -9], [15, -9], [9, 0], [-9, 0]], x, y, s), 'paper', 1.8);
  const loaf = (x: number, y: number, s: number) => soft(ring(x, y, 11 * s, 5 * s, 14), 'glow', 1.6) + strokes([[[x - 4 * s, y - 1.6 * s], [x - 2 * s, y + 1.6 * s]], [[x + 2 * s, y - 1.8 * s], [x + 4 * s, y + 1.4 * s]]], 1.2);
  const draw = (L: number, R: number, floor: number, bottom: number, wall: string, table: [number, number, number, number], rear: string, food: string, front: string, her: At, dish: At, w: number) => { const [cx, cy, rx, ry] = table;
    return [flat('ochre', L, R, -140, floor + 3), field('glow', [[L, floor], [(L + R) / 2, floor], [R, floor]], bottom), floorLine(floor), wall, rear, slab(box(cx - rx * 0.7, cy + ry * 1.5, rx * 0.12, ry), 'shade', 1.5), slab(box(cx + rx * 0.6, cy + ry * 1.5, rx * 0.12, ry), 'shade', 1.5), soft([...ring(cx, cy + ry * 0.26, rx, ry, 26)], 'shade', 2), soft(ring(cx, cy, rx, ry, 26), 'paper', 2), food, front, hannah(...her, w), bowl(...dish, true)].join(''); };
  /** Someone at the table who reaches for the food (dir 1: to the right). */
  const eats = (x: number, y: number, h: number, dir: 1 | -1, cls?: string) => { const s = h / 24; const body = move([[-6.4, 0], [-5.6, -5], [-4, -10], [0, -12.4], [4, -10], [5.6, -5], [6.4, 0], [0, 0.8]], x, y, s); return (cls ? soft(body, cls, 1.9) : blot(body)) + head(x + dir * 0.8 * s, y - 15.4 * s, 3 * s) + ink(move([[2.6, -9.6], [6.4, -6.4], [10, -7.4]], x, y, dir * s, s), { w: 2.1 * s, taper: 0.1 }); };
  const mother = (x: number, y: number, h: number) => eats(x, y, h, 1, 'shade') + scarf(x + (0.8 * h) / 24, y - (15.4 * h) / 24, h, 'paper', 1);
  const child = (...a: Parameters<typeof eats>) => `<g data-c="child">${eats(...a)}</g>`;
  const hung = (x: number, y: number, s: number) => ink([[x - 60 * s, y], [x + 60 * s, y + 1]], 2.2) + [-44, -14, 18, 46].map((a, i) => strokes([[[x + a * s, y], [x + a * s, y + 12 * s]]], 1.3) + (i % 2 ? soft(move([[-8, 12], [8, 12], [6, 26], [-6, 26]], x + a * s, y, s), 'shade', 1.6) : soft(ring(x + a * s, y + 20 * s, 7 * s, 8 * s, 10), 'paper', 1.6))).join('');
  return {
    ref: '1 Samuel 1:7-8',
    wide: draw(-130, 520, 138, 289, hung(250, 34, 1) + pot(40, 136, 0.9, 'shade') + pot(4, 136, 0.7, 'water'), [262, 200, 92, 24], eats(214, 190, 112, -1) + mother(272, 186, 104) + child(330, 196, 78, -1), loaf(236, 198, 1) + loaf(262, 192, 1) + bowl(300, 204, 0.8, false) + bowl(210, 206, 0.7, false), child(360, 246, 80, -1, 'water') + child(318, 268, 76, -1) + child(236, 268, 72, 1, 'ochre'), [92, 270, 164], [168, 282, 1.2], 3.8),
    tall: draw(-150, 600, 270, 689, hung(300, 90, 1.5) + pot(60, 268, 1.5, 'shade') + pot(110, 268, 1.1, 'water'), [292, 392, 140, 42], eats(216, 372, 180, -1) + mother(300, 364, 168) + child(386, 384, 126, -1), loaf(236, 388, 1.7) + loaf(280, 378, 1.7) + bowl(340, 400, 1.3, false) + bowl(206, 404, 1.2, false), child(402, 484, 122, -1, 'water') + child(330, 510, 124, -1) + child(258, 504, 116, 1, 'ochre'), [116, 646, 250], [256, 664, 1.9], 5.2),
  };
};

// ---------- Numbers 27: five sisters stand before Moses and the leaders, and one has stepped forward to speak; the thread is the red yarn in the hanging of the tent door (Exodus 26:36) ----------
const fiveSisters = (): Opening => {
  const small = (x: number, y: number, s: number, cls: string) => { const put = (pts: P[]) => move(pts, x, y, s); return solid(put([[-24, 0], [-15, -14], [0, -24], [15, -14], [24, 0]]), cls, 1.5) + solid(put([[-5, 0], [0, -13], [5, 0]]), 'deeper', 1.2); };
  /** The tent of meeting: its door has a hanging on five posts (Exodus 26:36-37). */
  const big = (x: number, y: number, s: number, w: number) => { const put = (pts: P[]) => move(pts, x, y, s); return slab(put([[-76, 0], [-76, -66], [-60, -80], [60, -80], [76, -66], [76, 0]]), 'deeper', 2) + strokes([-62, 62].map((a) => put([[a, -78], [a, -2]])), 1.3) + slab(put([[-50, 0], [-50, -64], [50, -64], [50, 0]]), 'water', 1.8)
    + [-52, -34].map((v) => thread(put([[-49, v], [-37, v + 7], [-25, v], [-12.5, v + 7], [0, v], [12.5, v + 7], [25, v], [37, v + 7], [49, v]]), { w, taper: 0 })).join('') + thread(put([[-49, -14], [0, -13], [49, -14]]), { w, taper: 0 }) + [-52, -27, -2, 23, 48].map((a) => slab(put([[a, 1], [a, -67], [a + 4, -67], [a + 4, 1]]), 'ochre', 1.4)).join(''); };
  const draw = (L: number, R: number, hills: P[], ground: P[], bottom: number, camp: string, many: At[], sisters: [number, number, number, string, string][], men: string) => {
    /** Each sister has her own colours. The last one has stepped forward and speaks. */
    const robes = sisters.map(([x, y, h, cls, cloth], i) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const speaks = i === sisters.length - 1; return `<g data-c="sister">${soft(put([[-4.4, 0], [-4, -8], [-3.3, -15], [0, -17.4], [3.3, -15], [4, -8], [4.6, 0], [0, 0.8]]), cls, 2)}${strokes([put([[-1.4, -7], [-1.8, -1]]), put([[1.4, -7], [1.8, -1]])], 1.3)}${speaks ? arm(x, y, h, [[2.4, -14.2], [5, -11], [8.4, -12.4]], 2.4) : i % 2 === 0 ? '' : ink(put([[3, -13.4], [3, -10], [0, -8.8]]), { w: 1.7 * s, taper: 0.1 }) + ink(put([[-3, -13.4], [-3, -10], [0.2, -8.6]]), { w: 1.7 * s, taper: 0.1 })}${head(x + 0.5 * s, y - 20.2 * s, 3 * s)}${scarf(x + 0.5 * s, y - 20.2 * s, h, cloth)}</g>`; });
    return [flat('day', L, R, -140, ground[0][1] + 6), far('water', hills, ground[0][1] + 20), far('shade', ground, bottom), camp, crowd(many), ...robes, men].join(''); };
  /** The priest wears a wound turban (Exodus 28:39). */
  const priest = (x: number, y: number, h: number) => { const s = h / 24; return soft(move([[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]], x, y, s), 'ochre', 2) + head(x, y - 20.6 * s, 3 * s) + soft(move([[-3.4, -21.4], [-3, -23.6], [0, -24.6], [3, -23.6], [3.4, -21.4], [0, -20.8]], x, y, s), 'paper', 1.6); };
  const leader = (x: number, y: number, h: number) => { const s = h / 24; return soft(move([[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]], x, y, s), 'deeper', 2) + head(x, y - 20.6 * s, 3 * s); };
  const row = (xs: number[], ys: number[], h: number): [number, number, number, string, string][] => xs.map((x, i) => [x, ys[i], h + [0, 0.05, 0.01, 0.06, 0.13][i] * h, ['ochre', 'water', 'glow', 'deeper', 'ochre'][i], ['water', 'ochre', 'deeper', 'paper', 'paper'][i]]);
  return {
    ref: 'Numbers 27:1-2',
    wide: draw(-130, 520, [[-130, 92], [-20, 70], [100, 86], [220, 62], [340, 80], [520, 60]], [[-130, 132], [60, 128], [240, 132], [520, 126]], 289, small(-60, 131, 1, 'ochre') + small(20, 130, 0.9, 'paper') + small(86, 131, 1, 'ochre') + small(152, 130, 0.86, 'paper') + big(302, 146, 1.04, 3.2), Array.from({ length: 21 }, (_, i): At => [-100 + i * 15 + rnd(i) * 6, 144 + rnd(i + 5) * 4, 17]), row([28, 68, 108, 148, 198], [262, 266, 262, 265, 276], 112), leader(366, 262, 116) + priest(330, 266, 116) + person(292, 270, 118) + staff(292, 270, 118, -1)),
    tall: draw(-150, 600, [[-150, 200], [-20, 160], [100, 188], [220, 146], [340, 176], [600, 140]], [[-150, 290], [60, 282], [240, 290], [600, 280]], 689, small(30, 306, 1.4, 'ochre') + small(100, 300, 1.2, 'paper') + small(166, 310, 1.3, 'ochre') + big(322, 350, 1.62, 4.6), Array.from({ length: 20 }, (_, i): At => [-60 + i * 16 + rnd(i) * 8, 370 + rnd(i + 5) * 10, 44]), row([39, 85, 131, 177, 232], [604, 612, 604, 610, 640], 176), leader(422, 602, 166) + priest(388, 612, 166) + person(352, 624, 170) + staff(352, 624, 170, -1)),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'seeking/14-old-testament-wars': inTheWindow,
  'seeking/34-same-god-in-both-testaments': underHisShelter,
  'seeking/36-the-bible-and-slavery': withALetter,
  'seeking/38-why-animal-sacrifices': twoDoves,
  'seeking/43-abraham-and-isaac': upTheHill,
  'seeking/47-polygamy-in-the-old-testament': doesNotEat,
  'seeking/64-how-does-the-bible-see-women': fiveSisters,
};
/** The second part of the pictures of the unit "hard questions", by lesson id. */
export const DIFFICULT = slimmed(DRAWN);

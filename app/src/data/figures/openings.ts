// The opening pictures: one for each lesson that opens on a full screen, looked up by the lesson id.
// Each has one idea from its passage, and the red thread does something in each.
//
// Two compositions: `wide` (390 × 300) for the box on a phone, `tall` (450 × 700) for the column on a
// wide screen. The whole view box is always shown, so nothing that matters is ever cut. Land, sky and
// thread run on past its left, right and top edges and fill whatever room the box has left over.
// The bottom edge belongs to the picture: washes end there in a hand-cut line.
// The first ten are here; the pictures for the exodus and for the land are in openings2.ts.
import { curve, dot, ink, nib, thread, wash, at, type P } from './pen.ts';
import { house, star, tent, thorn } from './motifs.ts';
import { corner, field, move, n1, person, rnd, rough, shape, strokes, type Opening } from './openings-kit.ts';
import { MORE } from './openings2.ts';
import { KINGS } from './openings3.ts';
import { DIVIDED } from './openings4.ts';
import { JESUS } from './openings7.ts';
import { EXILE } from './openings5.ts';
import { END } from './openings6.ts';
import { MET } from './openings8.ts';
import { PARABLES } from './openings10.ts';
import { WEEK } from './openings9.ts';
import { FIRST } from './openings11.ts';
import { SENT } from './openings12.ts';
import { GUESTS } from './openings13.ts';
import { ASKING } from './openings14.ts';
import { WONDERING } from './openings15.ts';
import { COMPARING } from './openings16.ts';
import { DIFFICULT } from './openings17.ts';
import { SEARCHING } from './openings18.ts';
import { HURTING } from './openings19.ts';
import { HISTORY_TOO } from './openings21.ts';
import { NEW_LIFE } from './openings22.ts';
import { NEW_DAYS } from './openings23.ts';
import { NEW_GOSPELS } from './openings24.ts';
import { ZERO } from './openings-zero.ts';
import { NEW_CHURCH } from './openings25.ts';
import { NEW_LETTERS } from './openings-letters.ts';
import { NEW_CHURCH_TOO } from './openings26.ts';
import { NEW_LETTERS_2 } from './openings-letters2.ts';
import { NEW_LETTERS_3 } from './openings-letters3.ts';
import { NEW_PRACTICE } from './openings27.ts';
import { NEW_HEART } from './openings-heart.ts';
import { NEW_LIVING } from './openings-living.ts';
import { NEW_HOME } from './openings-home.ts';
import { NEW_FRIENDS } from './openings-friends.ts';
import { HISTORY } from './openings20.ts';

export { TALL, WIDE, type Opening } from './openings-kit.ts';

// ---------- One story: one line, drawn without lifting the pen, from the first tree to the last ----------
const parts = {
  tree: [[-34, 0], [-14, -2], [-7, -14], [-6, -46], [-22, -45], [-38, -52], [-44, -68], [-35, -83], [-28, -98], [-10, -110], [10, -110], [27, -100], [36, -86], [45, -70], [38, -52], [22, -45], [6, -46], [7, -14], [14, -2], [34, 0]],
  tangle: [[-22, 0], [-8, -2], [8, -14], [12, -28], [-2, -34], [-13, -22], [-4, -8], [12, -10], [18, -24], [4, -38], [-12, -30], [-8, -12], [8, -1], [22, 0]],
  tent: [[-34, 0], ...corner(-25, 0), [-14, -17], ...corner(0, -38), [13, -18], ...corner(25, 0), [34, 0]],
  cross: [[-20, 0], ...corner(-6, 0), ...corner(-6, -112), ...corner(-34, -113), ...corner(-34, -126), ...corner(-6, -126), ...corner(-5, -158), ...corner(7, -158), ...corner(6, -126), ...corner(35, -125), ...corner(35, -112), ...corner(6, -112), ...corner(6, 0), [20, 0]],
  houses: [[-24, 0], ...corner(-20, 0), ...corner(-20, -19), ...corner(-11, -29), ...corner(-2, -19), ...corner(-2, 0), ...corner(5, 0), ...corner(5, -13), ...corner(12, -21), ...corner(19, -13), ...corner(19, 0), [24, 0]],
  city: [[-52, 0], ...corner(-44, 0), ...corner(-44, -26), ...corner(-32, -26), ...corner(-32, -40), ...corner(-18, -40), ...corner(-18, -26), [-9, -26], [-7, -40], [-6, -62], [-22, -62], [-36, -72], [-34, -90], [-22, -98], [-12, -112], [6, -114], [20, -102], [34, -92], [37, -74], [22, -62], [6, -62], [7, -40], [9, -26], ...corner(20, -26), ...corner(20, -40), ...corner(33, -40), ...corner(33, -26), ...corner(45, -26), ...corner(45, 0), [54, 0]],
} satisfies Record<string, P[]>;
const story = (): Opening => {
  const back = (pts: P[]) => [...pts].reverse();
  const B = 246;
  const wide = [
    wash('ochre', move([[-40, 0], [-28, -30], [0, -41], [30, -29], [41, 0], [28, 30], [0, 40], [-30, 28]], 56, B - 104)),
    wash('ochre', move([[-43, 0], [-43, -26], [-32, -26], [-32, -40], [-18, -40], [-18, -26], [20, -26], [20, -40], [33, -40], [33, -26], [45, -26], [45, 0]], 336, B, 0.94), false),
    dot(12, B, 5.4, 'thread'),
    thread([[12, B], ...move(parts.tree, 52, B, 0.95), ...move(parts.tangle, 107, B, 0.72), ...move(parts.tent, 153, B, 0.94), ...move(parts.cross, 213, B, 1.14), ...move(parts.houses, 262, B, 0.95), ...move(parts.city, 336, B, 0.94), [420, B], [470, B - 1], [530, B + 1]], { w: 3.6, taper: 0, step: 2.5 }),
  ].join('');
  const [a, b, c] = [226, 446, 656];
  const tall = [
    wash('ochre', move([[-40, 0], [-28, -30], [0, -41], [30, -29], [41, 0], [28, 30], [0, 40], [-30, 28]], 146, a - 134, 1.5)),
    wash('ochre', move([[-43, 0], [-43, -26], [-32, -26], [-32, -40], [-18, -40], [-18, -26], [20, -26], [20, -40], [33, -40], [33, -26], [45, -26], [45, 0]], 300, c, 1.36), false),
    dot(46, a, 7, 'thread'),
    thread([[46, a], ...move(parts.tree, 140, a, 1.45), ...move(parts.tangle, 292, a, 1.25), [350, a], [392, a + 12], [414, a + 62], [414, b - 62], [392, b - 10], [358, b],
      ...back(move(parts.tent, 300, b, 1.55)), ...back(move(parts.cross, 142, b, 1.2)), [84, b], [54, b + 12], [38, b + 58], [40, c - 62], [58, c - 12], [96, c], ...move(parts.houses, 158, c, 1.5), ...move(parts.city, 300, c, 1.36), [400, c], [470, c - 1], [600, c]], { w: 4.6, taper: 0, step: 3 }),
  ].join('');
  return { ref: 'Genesis 1:1; Revelation 21:1-4; 22:1-2', wide, tall };
};

// ---------- Creation and fall: two people behind a tree, and a path that comes looking for them ----------
interface Trunk { x: number; w: number; foot: number; cls: 'ochre' | 'shade'; front?: boolean }
const trunk = ({ x, w, foot, cls, front }: Trunk, top: number) => {
  const h = foot - top;
  const l: P[] = [[x - w * 0.46, top], [x - w * 0.5, top + h * 0.4], [x - w * 0.44, top + h * 0.75], [x - w * 0.6, foot - 12], [x - w * 1.05, foot]];
  const r: P[] = [[x + w * 0.5, top], [x + w * 0.42, top + h * 0.35], [x + w * 0.48, top + h * 0.78], [x + w * 0.62, foot - 14], [x + w * 1.1, foot + 1]];
  const all = [...curve(l, false, 9), [x, foot + 3] as P, ...curve(r, false, 9).reverse()];
  const bark = Array.from({ length: Math.round(h / 58) }, (_, i): P[] => { const y = top + 30 + i * 56 + rnd(x + i) * 26; const a = x + (rnd(i * 3 + x) - 0.5) * w * 0.5; return [[a, y], [a + 1.4, y + 9 + rnd(i + x) * 12], [a - 0.6, y + 24]]; }).filter((b) => b[2][1] < foot - 8);
  return (front ? shape('wash paper', all, false) : '') + wash(cls, all, false, front ? [0.8, 0] : [2.4, 0]) + ink(l, { w: 1.9, step: 10 }) + ink(r, { w: 1.9, step: 10 }) + strokes(bark, 1);
};
/** The leafy underside of the trees, along the top edge. */
const canopy = (x0: number, x1: number, y: number, bump: number, top: number, cls: string, seed: number) => {
  // Boughs hang lower and higher, and each has an edge of small round leaf clumps.
  const pts: P[] = [];
  for (let x = x0, i = 0; x < x1; i++) { const l = bump * (0.7 + rnd(i + seed) * 0.6); const low = (u: number) => y + Math.sin(u / (bump * 1.15) + seed) * bump * 0.5 + rnd(i + seed + 30) * bump * 0.2; pts.push([x, low(x) - l * 0.2], [x + l * 0.12, low(x) + l * 0.12], [x + l * 0.5, low(x + l / 2) + l * 0.3], [x + l * 0.88, low(x + l) + l * 0.12]); x += l; }
  const leaves = pts.flatMap(([x, b], i): P[][] => (i % 2 ? [] : [0.55, 1.05].map((up, k): P[] => { const a = x + (rnd(i + k * 7 + seed) - 0.5) * bump; const v = b - bump * (up + rnd(i + k + seed) * 0.3); const d = bump * 0.11; return [[a - d, v - d * 0.6], [a, v + d * 0.5], [a + d, v - d * 0.6]]; })));
  return shape(`wash ${cls}`, [[x0, top], [x1 + bump, top], ...curve(pts, false, 5).reverse()], false) + ink(pts, { w: 1.7, step: 4 }) + strokes(leaves, 1.2);
};
const garden = (): Opening => {
  /** Someone sitting low with the knees drawn up and the head bowed. */
  const crouch = (x: number, y: number, s: number) => { const body = move([[-13, 0.4], [-9, -3], [-8, -13], [-3, -15.6], [1, -19], [6, -18], [10, -11], [10.6, -3], [8, 0.6], [-2, 1]], x, y, s); const gap = 3 * s; return shape('wash paper', body.map(([a, b]): P => [a + Math.sign(a - x) * gap * 0.8, b - gap * 0.7]), true, 4) + dot(x - 2.4 * s, y - 21.4 * s, 5.6 * s, 'wash paper') + shape('ink', body, true, 2) + dot(x - 2.4 * s, y - 21.4 * s, 3.9 * s); };
  const draw = (trunks: Trunk[], top: number, path: P[], pair: string, leaves: string, w: number) =>
    [...trunks.filter((t) => !t.front).map((t) => trunk(t, top)), thread(path, { w, taper: 0.1 }), pair, ...trunks.filter((t) => t.front).map((t) => trunk(t, top)), leaves].join('');
  return {
    ref: 'Genesis 3:8-9',
    wide: draw([
      { x: -104, w: 24, foot: 262, cls: 'shade' }, { x: -52, w: 30, foot: 276, cls: 'ochre', front: true }, { x: 22, w: 19, foot: 248, cls: 'shade' }, { x: 72, w: 34, foot: 284, cls: 'ochre', front: true }, { x: 128, w: 15, foot: 240, cls: 'shade' },
      { x: 172, w: 24, foot: 262, cls: 'shade' }, { x: 288, w: 46, foot: 286, cls: 'ochre', front: true }, { x: 374, w: 15, foot: 244, cls: 'shade' }, { x: 424, w: 32, foot: 280, cls: 'ochre', front: true }, { x: 486, w: 20, foot: 250, cls: 'shade' }],
    -60, [[-130, 232], [-60, 220], [22, 236], [72, 214], [112, 198], [142, 210], [134, 238], [104, 246], [92, 266], [130, 280], [184, 274], [216, 254], [232, 250]],
    crouch(334, 260, 1.35) + crouch(360, 269, 1.2), canopy(-140, 520, 34, 36, -60, 'water', 3) + canopy(-150, 530, 6, 32, -60, 'deep', 9), 4),
    tall: draw([
      { x: -96, w: 34, foot: 600, cls: 'ochre', front: true }, { x: -34, w: 22, foot: 560, cls: 'shade' }, { x: 40, w: 46, foot: 640, cls: 'ochre', front: true }, { x: 110, w: 20, foot: 548, cls: 'shade' }, { x: 168, w: 30, foot: 590, cls: 'shade' },
      { x: 322, w: 66, foot: 676, cls: 'ochre', front: true }, { x: 420, w: 24, foot: 566, cls: 'shade' }, { x: 492, w: 44, foot: 640, cls: 'ochre', front: true }, { x: 562, w: 26, foot: 570, cls: 'shade' }],
    -130, [[-150, 400], [-60, 380], [40, 408], [112, 372], [176, 330], [212, 372], [170, 424], [104, 440], [70, 490], [90, 560], [150, 622], [204, 610], [236, 584]],
    crouch(380, 632, 1.95) + crouch(414, 648, 1.7), canopy(-160, 600, 104, 62, -130, 'water', 3) + canopy(-170, 610, 42, 54, -130, 'deep', 9), 5.4),
  };
};

// ---------- Noah: a very small ark on very deep water; the thread is the surface ----------
const flood = (): Opening => {
  const ark = (x: number, y: number, s: number) => shape('wash paper', move([[-27, -11], [-20, 0], [18, 0], [27, -12], [18, -14], [18, -24], [-17, -24], [-18, -13]], x, y, s), false)
    + wash('ochre', move([[-27, -11], [-20, 1], [18, 1], [27, -12]], x, y, s), false, [0.6, 0.5])
    + ink(move([[-28, -12], [-21, 0], [-10, 2], [12, 2], [21, -1], [28, -13]], x, y, s), 1.7) + ink(move([[-28, -12], [0, -11], [28, -13]], x, y, s), 1.4)
    + ink(move([[-18, -12], [-18, -22]], x, y, s), 1.4) + ink(move([[18, -12], [18, -23]], x, y, s), 1.4) + ink(move([[-23, -21], [-10, -28], [8, -29], [23, -22]], x, y, s), 1.6) + ink(move([[-23, -21], [0, -22], [23, -22]], x, y, s), 1.2);
  const draw = (surface: P[], bottom: number, ridges: P[][], arkAt: [number, number, number], rain: P[], lines: [number, number, number][], w: number) => {
    const ripple = curve(surface, false, 15).map(([x, y], i): P => [x, y + (i % 2 ? 1.9 : -2.1)]);
    return [field('water', surface, bottom, 5),
      ...ridges.map((r, i) => field(i ? 'deeper' : 'deep', r, bottom, 5) + ink(r, 1.6)),
      strokes(ridges.flatMap((r) => r.slice(1, -1).filter(([, y], i) => y < r[i][1] && y < r[i + 2][1]).flatMap(([x, y]): P[][] => [[[x + 5, y + 9], [x + 11, y + 22], [x + 10, y + 36]], [[x + 16, y + 26], [x + 23, y + 40]]])), 1.1),
      strokes(lines.map(([x, y, l]): P[] => [[x, y], [x + l * 0.25, y - 2.4], [x + l * 0.5, y + 0.6], [x + l * 0.75, y - 2], [x + l, y + 0.4]]), 1.2, 'depth'),
      strokes(rain.map(([x, y]): P[] => [[x, y], [x - 5, y + 14]]), 1.2), ark(...arkAt), thread(ripple, { w, taper: 0, step: 3 })].join('');
  };
  const drops = (x0: number, x1: number, y0: number, y1: number, n: number, hole: [number, number, number]) => Array.from({ length: n }, (_, i): P => [x0 + rnd(i) * (x1 - x0), y0 + rnd(i + 200) * (y1 - y0)]).filter(([x, y]) => Math.hypot(x - hole[0], y - hole[1]) > hole[2]);
  return {
    ref: 'Genesis 7:17-20',
    wide: draw([[-130, 86], [-40, 92], [60, 90], [160, 76], [262, 66], [350, 74], [430, 86], [520, 84]], 290,
      [[[-130, 200], [-70, 168], [-20, 196], [44, 148], [98, 194], [140, 176], [196, 214], [270, 168], [330, 206], [390, 160], [450, 200], [520, 176]], [[-130, 262], [-60, 236], [30, 256], [112, 212], [180, 256], [236, 240], [310, 262], [366, 226], [440, 258], [520, 240]]],
      [262, 66, 0.92], drops(-120, 510, -56, 48, 74, [262, 48, 44]), [[36, 116, 44], [128, 132, 34], [196, 106, 50], [300, 110, 40], [330, 138, 34], [-60, 124, 44], [430, 120, 40], [232, 146, 28]], 3.8),
    tall: draw([[-150, 214], [-40, 224], [80, 214], [190, 192], [290, 180], [380, 192], [470, 214], [600, 210]], 688,
      [[[-150, 470], [-60, 420], [10, 462], [96, 366], [170, 450], [224, 424], [290, 480], [362, 392], [430, 452], [500, 400], [600, 460]], [[-150, 610], [-40, 560], [50, 610], [160, 520], [250, 606], [330, 570], [410, 622], [490, 560], [600, 604]]],
      [290, 180, 1.35], drops(-140, 590, -126, 150, 110, [290, 150, 72]), [[40, 262, 60], [190, 250, 70], [330, 262, 60], [90, 306, 46], [250, 318, 60], [360, 330, 50], [-90, 300, 60], [500, 290, 60], [170, 366, 40], [266, 384, 44]], 5),
  };
};

// ---------- Enoch: footprints that stop on an open hill, and a thread that goes on ----------
/** Footprints on both sides of a line, smaller as they go away. */
const prints = (path: P[], from: number, to: number) => {
  const line = curve(path, false, 1);
  const out: string[] = [];
  let i = 4;
  for (let k = 0; i < line.length - 3; k++) {
    const s = from + (to - from) * (i / line.length);
    const [a, b] = [line[i - 2], line[i + 2]];
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const side = (k % 2 ? 1 : -1) * 0.42 * s;
    const put = (pts: P[]): P[] => pts.map(([u, v]) => { const p = u * s; const q = v * s * 0.8 + side; return [line[i][0] + p * Math.cos(t) - q * Math.sin(t), line[i][1] + (p * Math.sin(t) + q * Math.cos(t)) * 0.86]; });
    out.push(shape('ink', put([[-0.04, -0.13], [0.3, -0.24], [0.54, -0.04], [0.42, 0.2], [0.02, 0.15]]), true, 2), shape('ink', put([[-0.5, 0], [-0.36, -0.15], [-0.18, 0], [-0.34, 0.16]]), true, 2));
    i += Math.max(4, Math.round(s * 1.12));
  }
  return out.join('');
};
const enoch = (): Opening => ({
  ref: 'Genesis 5:24',
  wide: [
    field('ochre', [[-130, 226], [-20, 212], [90, 184], [190, 154], [262, 146], [340, 158], [430, 188], [520, 204]], 290, 8),
    ink([[-130, 226], [-20, 212], [90, 184], [190, 154], [262, 146], [340, 158], [430, 188], [520, 204]], 1.8),
    prints([[-130, 274], [-20, 268], [60, 262], [140, 252], [196, 232], [208, 208], [214, 184], [238, 164], [254, 154]], 20, 5.5),
    thread([[-130, 250], [-20, 246], [60, 240], [130, 230], [176, 214], [188, 194], [200, 172], [228, 152], [258, 138], [290, 118], [314, 84], [328, 40], [334, -10], [336, -70]], { w: 4, taper: 0.1 }),
  ].join(''),
  tall: [
    field('ochre', [[-150, 500], [-30, 480], [90, 440], [200, 404], [290, 394], [380, 410], [480, 450], [600, 474]], 688, 8),
    ink([[-150, 500], [-30, 480], [90, 440], [200, 404], [290, 394], [380, 410], [480, 450], [600, 474]], 2.1),
    prints([[-150, 660], [-20, 652], [90, 646], [200, 624], [276, 586], [282, 540], [240, 502], [222, 466], [254, 428], [284, 408]], 31, 7),
    thread([[-150, 616], [-20, 612], [90, 602], [176, 588], [226, 566], [240, 540], [212, 508], [188, 466], [216, 414], [276, 384], [328, 338], [362, 262], [378, 170], [384, 70], [384, -30], [386, -140]], { w: 5.4, taper: 0.1 }),
  ].join(''),
});

// ---------- Abraham: a sky full of stars, one old man, and a thread that begins to count ----------
const starry = (): Opening => {
  const draw = (W: number, bleed: number, top: number, land: P[], counted: P[], hand: P, man: string, home: string, gap: number, w: number) => {
    const ground = (x: number) => { const i = Math.max(1, land.findIndex((p) => p[0] >= x)); const [a, b] = [land[i - 1], land[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); };
    const stars: string[] = [];
    let k = 0;
    for (let y = top + 6; y < 700; y += gap) for (let x = -bleed; x < W + bleed; x += gap) {
      k++;
      const p: P = [x + rnd(k) * gap * 0.95, y + rnd(k + 500) * gap * 0.95];
      if (p[1] > ground(Math.min(W + bleed - 1, Math.max(-bleed + 1, p[0]))) - gap * 0.75 || Math.hypot(p[0] - hand[0], p[1] - hand[1]) < gap) continue;
      const line: P[] = [hand, ...counted];
      if (line.some((b, i) => { if (!i) return false; const a = line[i - 1]; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2))); return Math.hypot(p[0] - a[0] - t * (b[0] - a[0]), p[1] - a[1] - t * (b[1] - a[1])) < gap * 0.42; })) continue;
      const r = gap * (0.07 + 0.13 * rnd(k + 900) ** 2);
      stars.push(k % 3 ? dot(p[0], p[1], r * 0.62) : strokes([[[p[0] - r * 1.7, p[1]], [p[0] + r * 1.7, p[1] + 0.3]], [[p[0], p[1] - r * 1.8], [p[0] + 0.2, p[1] + r * 1.8]]], 1.1));
    }
    const line: P[] = [hand, ...counted];
    return [field('water', [[-bleed, top], [W + bleed, top]], 0, 1).replace(/d="[^"]*"/, () => `d="M${[[-bleed, top], [W + bleed, top], ...curve(land, false, 8).reverse()].map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"`),
      ink(land, 1.8), ...stars, ...line.slice(1).map((p, i) => thread([line[i], p], { w, taper: 0.25 })),
      ...counted.map(([x, y], i) => star(x, y, gap * (0.24 + 0.08 * (i % 2)))), home, man].join('');
  };
  const looking = (x: number, y: number, h: number) => { const s = h / 24; return person(x, y, h, -0.6) + ink([[x + 2 * s, y - 14.5 * s], [x + 6 * s, y - 19 * s], [x + 9.4 * s, y - 25 * s]], 1.9 * Math.sqrt(s)); };
  return {
    ref: 'Genesis 15:5',
    wide: draw(390, 130, -60, [[-130, 250], [-30, 256], [60, 262], [150, 258], [250, 264], [340, 256], [430, 248], [520, 252]], [[182, 196], [150, 156], [206, 132], [262, 158], [312, 122], [282, 78], [214, 66], [246, 26], [318, 30], [366, -12], [420, -70]], [148.6, 237], looking(140, 261, 23), at(84, 262, tent(), 0.62), 25, 2.8),
    tall: draw(450, 150, -130, [[-150, 610], [-30, 618], [80, 630], [180, 624], [300, 634], [400, 622], [500, 608], [600, 614]], [[214, 520], [160, 452], [238, 410], [330, 446], [388, 372], [330, 304], [226, 320], [138, 262], [196, 186], [300, 210], [372, 136], [308, 66], [372, -10], [420, -140]], [175, 590], looking(161, 627, 36), at(76, 629, tent(), 1), 38, 3.8),
  };
};

// ---------- Hagar: one road out of the tents, seen from high above, and it ends at water ----------
const spring = (): Opening => {
  const pool = (x: number, y: number, s: number) => {
    const rim = move([[-58, 3], [-34, -15], [0, -23], [34, -16], [60, 0], [36, 17], [2, 24], [-34, 18]], x, y, s);
    const ring = (r: number) => ink(move(Array.from({ length: 12 }, (_, i): P => [Math.cos((i * Math.PI) / 6) * r * 1.7 - 24, Math.sin((i * Math.PI) / 6) * r]), x, y, s), { w: 1.1, closed: true }).replace('class="ink"', 'class="depth"');
    const stones = [0, 1, 2.2, 4, 5, 6.6, 7.6, 9.4, 10.3, 11.6, 13.4].map((i) => { const line = curve(rim, true, 4); const [a, b] = line[Math.floor(((i + 0.4) / 15) * line.length)]; const r = (3.6 + rnd(i) * 3.4) * s; const [ox, oy] = [a + (a - x) * 0.07, b + (b - y) * 0.2]; return shape('wash paper', move([[-1.2, 0], [-0.6, -0.8], [0.7, -0.8], [1.3, 0], [0.5, 0.8], [-0.7, 0.7]], ox, oy, r)) + ink(move([[-1.2, 0], [-0.6, -0.8], [0.7, -0.8], [1.3, 0], [0.5, 0.8], [-0.7, 0.7]], ox, oy, r), { w: 1.2, closed: true }); });
    return wash('water', rim) + ink(rim, { w: 1.7, closed: true }) + ring(3) + ring(7) + ring(11.4) + stones.join('');
  };
  const her = (x: number, y: number, h: number) => { const s = h / 24; return shape('wash shade', move([[-1, -1.4], [-20, 5], [-46, 13.4], [-51, 17], [-44, 17.4], [-18, 8.6], [2, 1.6]], x, y, s)) + person(x, y, h, 0.8); };
  const dune = (x: number, y: number, l: number): P[] => [[x, y], [x + l * 0.35, y - l * 0.1], [x + l * 0.7, y - l * 0.07], [x + l, y + l * 0.06]];
  return {
    ref: 'Genesis 16:6-13',
    wide: [
      wash('ochre', [[176, 214], [214, 168], [282, 152], [356, 160], [420, 182], [470, 214], [430, 262], [340, 284], [250, 280], [192, 256]]),
      strokes([dune(120, 70, 60), dune(236, 44, 84), dune(330, 92, 56), dune(24, 176, 70), dune(56, 248, 60), dune(-90, 130, 70), dune(430, 60, 60), dune(-70, 226, 60)], 1.2),
      at(38, 50, tent(), 0.62), at(74, 42, tent(), 0.44), at(12, 38, tent(), 0.4),
      thread([[40, 52], [52, 76], [96, 96], [150, 92], [178, 112], [156, 138], [104, 148], [90, 172], [122, 194], [178, 200], [206, 214]], { w: 3.8, taper: 0.2 }),
      at(356, 146, thorn(), 0.6), pool(290, 218, 1), her(214, 220, 25),
    ].join(''),
    tall: [
      wash('ochre', [[70, 560], [130, 488], [240, 456], [350, 466], [460, 500], [540, 560], [470, 640], [340, 676], [200, 668], [100, 624]]),
      strokes([dune(190, 96, 100), dune(330, 190, 110), dune(20, 250, 90), dune(300, 340, 90), dune(40, 400, 90), dune(-120, 160, 90), dune(490, 90, 80), dune(-110, 520, 90), dune(490, 400, 80)], 1.4),
      at(74, 88, tent(), 1), at(134, 74, tent(), 0.7), at(26, 66, tent(), 0.64),
      thread([[78, 92], [96, 134], [178, 172], [262, 176], [296, 220], [250, 268], [150, 286], [106, 334], [158, 384], [250, 396], [268, 440], [196, 480], [136, 524], [146, 566], [172, 576]], { w: 5, taper: 0.2 }),
      at(404, 454, thorn(), 1), pool(306, 582, 1.6), her(186, 582, 40),
    ].join(''),
  };
};

// ---------- Abraham pleads: fifty, forty-five, forty, thirty, twenty, ten, on one cord ----------
export const COUNTS = [50, 45, 40, 30, 20, 10];
const pleading = (): Opening => {
  const draw = (mid: number, gap: number, first: number, drop: number, h: number, w: number, end: P[], man: string, ground: string) => {
    const path: P[] = [];
    const marks: string[] = [];
    COUNTS.forEach((n, row) => {
      const half = ((n - 1) * gap) / 2;
      const y = first + row * drop;
      const dir = row % 2 ? -1 : 1;
      path.push([mid - dir * (half + 7), y + 0.6], [mid - dir * half * 0.3, y - 0.8], [mid + dir * half * 0.4, y + 0.8], [mid + dir * (half + 7), y - 0.2]);
      if (row < COUNTS.length - 1) path.push([mid + dir * (half + 15), y + drop * 0.42]);
      const bodies: P[][] = [];
      for (let i = 0; i < n; i++) {
        const x = mid - half + i * gap + (rnd(row * 60 + i) - 0.5) * 1.2;
        const tall = h * (0.84 + rnd(row * 60 + i + 9) * 0.26);
        bodies.push([[x, y - 1], [x + (rnd(i + row) - 0.5) * 1.4, y - tall * 0.72]]);
        marks.push(shape('ink', move([[-1, 0], [0, -1], [1, 0], [0, 1]], x + (rnd(i + row) - 0.5) * 1.6, y - tall * 0.9, h * 0.115), true, 1.6));
      }
      marks.push(`<g data-count="${n}">${strokes(bodies, h * 0.17)}</g>`);
    });
    return [ground, thread([[mid - (49 * gap) / 2 - 200, first - 2], [mid - (49 * gap) / 2 - 90, first + 2], ...path, ...end], { w, taper: 0.1 }), ...marks, man].join('');
  };
  const plead = (x: number, y: number, h: number) => { const s = h / 24; const w = 1.9 * Math.sqrt(s); return person(x, y, h) + ink([[x - 2.4 * s, y - 14.6 * s], [x - 7.4 * s, y - 17 * s], [x - 9.6 * s, y - 24 * s]], w) + ink([[x + 2.4 * s, y - 14.6 * s], [x + 7.4 * s, y - 17 * s], [x + 9.8 * s, y - 24 * s]], w); };
  return {
    ref: 'Genesis 18:23-32',
    wide: draw(195, 6.6, 38, 34, 18, 3.2, [[148, 224], [152, 248], [176, 268], [195, 274]], plead(196, 274, 34), wash('ochre', [[96, 276], [150, 268], [210, 266], [270, 270], [310, 278], [250, 287], [150, 288]])),
    tall: draw(225, 7.7, 92, 84, 32, 4.4, [[166, 548], [160, 596], [190, 640], [225, 654]], plead(226, 654, 62), wash('ochre', [[70, 658], [150, 644], [240, 640], [330, 648], [390, 662], [300, 678], [150, 680]])),
  };
};

// ---------- Lot: the road goes on to a small town; one pillar stands beside it ----------
const salt = (): Opening => {
  const pillar = (x: number, y: number, s: number) => {
    const edge = move([[-31, 2], [-27, -16], [-30, -34], [-23, -52], [-25, -78], [-18, -92], [-21, -118], [-14, -132], [-16, -156], [-8, -170], [-9, -184], [1, -193], [9, -181], [8, -166], [15, -152], [13, -128], [20, -110], [17, -84], [24, -66], [21, -42], [29, -24], [30, -6], [35, 3], [4, 6]], x, y, s);
    const side = move([[1, -193], [9, -181], [8, -166], [15, -152], [13, -128], [20, -110], [17, -84], [24, -66], [21, -42], [29, -24], [30, -6], [35, 3], [12, 5], [9, -22], [13, -44], [6, -72], [9, -100], [3, -126], [5, -150], [-1, -170]], x, y, s);
    const marks: P[][] = [[[1, -193], [-1, -170], [5, -150]], [[5, -150], [3, -126], [9, -100]], [[9, -100], [6, -72], [13, -44]], [[13, -44], [9, -22], [12, 4]], [[-16, -156], [-8, -148], [5, -150]], [[-21, -118], [-9, -112], [9, -100]], [[-25, -78], [-10, -66], [6, -72]], [[-30, -34], [-12, -30], [9, -22]], [[13, -128], [8, -124], [3, -126]], [[17, -84], [11, -80], [7, -73]], [[-12, -98], [-11, -86], [-14, -78]], [[-14, -54], [-12, -44], [-15, -38]], [[-18, -18], [-16, -8]], [[-6, -138], [-5, -128]]];
    const grains: P[] = [[-46, 3], [-40, -1], [44, 5], [52, 1], [-54, 6], [60, 6], [40, -2]];
    return shape('wash shade', move([[10, 4], [70, -2], [150, -14], [196, -18], [160, -4], [80, 10], [20, 10]], x, y, s)) + '<g class="salt">' + shape('wash paper', edge, false) + shape('wash shade', side, false) + ink([...edge, edge[0]].flatMap(([a, b]) => corner(a, b)), { w: 2.2, step: 4 }) + strokes(marks.map((m) => move(m, x, y, s)), 1.3) + '</g>'
      + grains.map((g, i) => { const [a, b] = move([g], x, y, s)[0]; const k = (2 + rnd(i) * 2) * s; return ink([[a - k, b], [a - k * 0.3, b - k], [a + k, b - k * 0.3], [a + k * 0.5, b + k * 0.6]], { w: 1.2, closed: true }); }).join('');
  };
  const town = (x: number, y: number, s: number) => shape('ink', move([[-30, 0], [-30, -10], [-23, -10], [-23, -17], [-15, -17], [-15, -9], [-9, -9], [-9, -22], [-1, -22], [-1, -12], [6, -12], [6, -18], [15, -18], [15, -8], [22, -8], [22, -13], [29, -13], [29, 0]], x, y, s), false);
  const walkers = (x: number, y: number, h: number) => person(x, y, h, 1.2) + person(x - h * 0.75, y + 2.6, h * 0.9, 1.2) + person(x - h * 1.3, y + 4, h * 0.9, 1.2);
  return {
    ref: 'Genesis 19:22-28',
    wide: [
      wash('shade', [[-20, 164], [4, 120], [-30, 84], [-70, 50], [-150, 40], [-150, -70], [96, -70], [118, -20], [92, 30], [104, 62], [70, 92], [62, 128], [66, 164]]),
      ink([[-130, 166], [-20, 164], [80, 166], [180, 162], [280, 152], [330, 140], [400, 144], [520, 130]], 1.6),
      strokes(([[2, 92], [20, 70], [38, 100], [56, 78], [74, 104], [-14, 66], [44, 44], [16, 34], [-40, 60], [-50, 104], [66, 52]] as P[]).map(([x, y]) => [[x, y], [x - 3, y + 13]]), 1.3), town(30, 165, 0.98),
      thread([[38, 166], [30, 184], [58, 206], [122, 222], [188, 224], [246, 212], [292, 192], [312, 172], [340, 154], [352, 144]], { w: 4, taper: 0.25 }),
      at(364, 141, house(), 0.95), at(383, 141, house(), 0.75),
      pillar(150, 270, 1.12), walkers(352, 151, 17),
    ].join(''),
    tall: [
      wash('shade', [[-20, 372], [10, 300], [-40, 226], [-90, 160], [-170, 130], [-170, -140], [190, -140], [220, -30], [170, 70], [186, 150], [130, 220], [112, 296], [116, 372]]),
      ink([[-150, 376], [-20, 372], [100, 376], [220, 368], [330, 350], [390, 326], [470, 332], [600, 306]], 1.9),
      strokes(([[10, 240], [40, 190], [70, 260], [100, 210], [-20, 180], [60, 130], [130, 150], [20, 90], [100, 70], [-60, 110], [-60, 240], [142, 90], [66, 20], [0, 10]] as P[]).map(([x, y]) => [[x, y], [x - 5, y + 22]]), 1.6), town(58, 374, 1.6),
      thread([[70, 376], [54, 410], [90, 456], [180, 500], [270, 512], [342, 484], [374, 436], [352, 400], [372, 362], [398, 336]], { w: 5.4, taper: 0.25 }),
      at(414, 328, house(), 1.4), at(440, 330, house(), 1.1),
      pillar(212, 646, 1.95), walkers(400, 346, 28),
    ].join(''),
  };
};

// ---------- Rebekah: ten camels come down one long road, and one girl waters them all ----------
const caravan = (): Opening => {
  /** A camel, 100 units long at s = 1. dir 1 walks to the right, -1 to the left. */
  const camel = (x: number, y: number, s: number, dir: 1 | -1, drinks = false) => {
    const neck: P[] = drinks ? [[40, -47], [50, -28], [58, -18], [70, -11], [71, -5], [60, -5], [50, -11], [42, -26]] : [[38, -55], [44, -68], [50, -78], [58, -77], [66, -69], [63, -64], [54, -63], [49, -54], [42, -44]];
    const body: P[] = [[-34, -42], [-27, -53], [-14, -56], [-7, -68], [1, -77], [9, -77], [16, -67], [22, -56], [30, -54], ...neck, [33, -35], [22, -29], [2, -26], [-20, -29], [-32, -31]];
    const big = s > 0.6;
    const line = Math.max(0.9, 1.7 * Math.sqrt(s));
    const legs: P[][] = [[[-32, -36], [-29, -21], [-34, -13], [-32, 0]], [[-22, -31], [-21, -19], [-26, -12], [-23, 1]], [[19, -32], [20, -16], [18, 0]], [[27, -34], [28, -17], [29, 1]]];
    const put = (pts: P[]) => move(pts, x, y, dir * s, s);
    const extra = big ? [strokes([[[-4, -70], [5, -66], [15, -68]], [[-8, -50], [-2, -40], [-6, -34]], [[14, -52], [18, -42], [15, -36]]].map((p) => put(p as P[])), 1.2), ...(drinks ? [dot(...put([[60, -14]])[0], 1.5), ink(put([[55, -19], [51, -23], [55, -23]]), 1.3)] : [dot(...put([[56, -73]])[0], 1.3)]), ink(put([[-34, -44], [-39, -36], [-38, -28]]), 1.4)] : [];
    // On the near camels each leg is a shape with a soft wide foot; far away it is one stroke.
    const limb = (l: P[]) => { const m = l.length - 1; const wide = [5, 3.4, 3, 2.2]; const e = put([...l.map(([a, b], i): P => [a - wide[i + 3 - m], b]), [l[m][0] - 3.4, l[m][1] + 1.6], [l[m][0] + 6.4, l[m][1] + 1.6], ...l.map(([a, b], i): P => [a + wide[i + 3 - m], b]).reverse()]); return shape('wash paper', e, true, 4) + shape('wash ochre', e, true, 4) + ink(e, { w: line * 0.8, closed: true }); };
    return (big ? legs.map(limb).join('') : '') + shape('wash paper', put(body), true, 4) + wash('ochre', put(body), true, [1.2 * s, s]) + (big ? ink(put(body), { w: line, closed: true }) : `<path class="ink" d="${nib(put(body), { w: line, closed: true, step: 4 })}"/>`) + (big ? '' : strokes(legs.map(put), line)) + extra.join('');
  };
  const girl = (x: number, y: number, h: number, trough: string) => {
    const s = h / 24;
    const jar = move([[-20.4, -11.4], ...corner(-18.6, -7.6), [-16, -9.6], [-13, -7.4], [-8.6, -7], [-5, -9.6], ...corner(-3.6, -12), ...corner(-6.4, -17), [-10.6, -17.6], [-14.4, -15.4], [-16.4, -12.4]], x, y, s);
    return trough + ink(move([[-19.6, -9], [-21, -6.6], [-21.4, -3.6]], x, y, s), 3).replace('class="ink"', 'class="depth"') + person(x, y, h, -0.8) + shape('wash paper', jar, true, 2) + ink(jar, { w: 1.5, closed: true }) + ink(move([[-17.4, -12.2], [-17, -17], [-13.6, -19.6], [-11, -17.6]], x, y, s), 1.5) + ink(move([[-1, -15.2], [-4.4, -12.6], [-8, -11.4]], x, y, s), 2.2 * Math.sqrt(s));
  };
  const trough = (x: number, y: number, l: number) => shape('wash paper', [[x, y - l * 0.3], [x + l, y - l * 0.32], [x + l * 0.94, y], [x + l * 0.06, y]], false) + wash('water', [[x + 2, y - l * 0.3], [x + l - 2, y - l * 0.32], [x + l * 0.95, y - l * 0.18], [x + l * 0.05, y - l * 0.17]], false, [0, 0]) + ink([...corner(x, y - l * 0.32), ...corner(x + l * 0.05, y), ...corner(x + l * 0.95, y), [x + l, y - l * 0.34]], 1.6) + ink([[x - 1, y - l * 0.32], [x + l + 1, y - l * 0.33]], 1.3);
  const draw = (road: P[], w: number, land: string, file: [number, number, number, 1 | -1, boolean?][], front: string) => [land, thread(road, { w, taper: 0.45 }), ...[...file].reverse().map((c) => `<g data-camel>${camel(...c)}</g>`), front].join('');
  return {
    ref: 'Genesis 24:10-20',
    wide: draw([[470, 60], [380, 66], [300, 72], [226, 82], [140, 98], [62, 122], [26, 156], [48, 196], [110, 232], [190, 262], [280, 274], [362, 274]], 3.6,
      ink([[-130, 78], [-20, 70], [80, 62], [190, 66], [300, 58], [400, 52], [520, 58]], 1.4),
      [[206, 270, 1.42, 1, true], [76, 220, 0.66, 1], [26, 170, 0.46, 1], [62, 124, 0.35, -1], [104, 110, 0.3, -1], [143, 100, 0.26, -1], [180, 92, 0.225, -1], [214, 86, 0.19, -1], [245, 81, 0.165, -1], [273, 77, 0.14, -1]],
      girl(352, 274, 50, trough(292, 275, 38))),
    tall: draw([[600, 120], [470, 124], [380, 130], [280, 146], [170, 176], [70, 224], [34, 290], [66, 372], [130, 452], [110, 560], [180, 630], [300, 652], [420, 652]], 5,
      ink([[-150, 140], [-20, 128], [100, 118], [220, 122], [340, 108], [460, 100], [600, 108]], 1.7),
      [[196, 640, 1.9, 1, true], [118, 446, 0.98, 1], [56, 342, 0.68, 1], [62, 232, 0.5, -1], [126, 200, 0.42, -1], [182, 178, 0.36, -1], [232, 162, 0.31, -1], [278, 150, 0.27, -1], [318, 142, 0.23, -1], [353, 136, 0.2, -1]],
      girl(410, 652, 70, trough(316, 654, 58))),
  };
};

// ---------- Jacob: a stone for a pillow, and his road turns into a stair with no top ----------
const ladder = (): Opening => {
  const draw = (foot: P, half: number, top: P, tip: number, n: number, night: (gapL: P[], gapR: P[]) => string, road: P[], away: P[], sleeper: string, w: number) => {
    const rail = (side: 1 | -1): P[] => Array.from({ length: 7 }, (_, i): P => { const t = i / 6; return [foot[0] + (top[0] - foot[0]) * t + side * (half + (tip - half) * t) + Math.sin(t * 9 + side) * 1.2, foot[1] + (top[1] - foot[1]) * t]; });
    const rungs = Array.from({ length: n }, (_, i) => { const t = 1 - (1 - (i + 0.8) / n) ** 1.8; const x = foot[0] + (top[0] - foot[0]) * t; const y = foot[1] + (top[1] - foot[1]) * t; const r = half + (tip - half) * t; return ink([[x - r - 1.5 * (1 - t), y + (rnd(i) - 0.5) * 2 * (1 - t)], [x + r + 1.5 * (1 - t), y + (rnd(i + 40) - 0.5) * 2 * (1 - t)]], Math.max(1, 2.6 * (1 - t * 0.7))); });
    const [l, r] = [rail(-1), rail(1)];
    // The rails grow thinner as they go up and away.
    const up = (from: P[], side: P[]) => thread([...from, ...side.slice(0, 3)], { w, taper: 0.2 }) + thread(side.slice(2, 5), { w: w * 0.82, taper: 0.1 }) + thread(side.slice(4), { w: w * 0.6, taper: 0.1 });
    return [night(l, r), ...rungs, up(road, l), up(away, r), sleeper].join('');
  };
  const asleep = (x: number, y: number, s: number) => [
    wash('ochre', move([[1, 0], [0, -8], [8, -13], [20, -12], [25, -4], [22, 1]], x, y, s)), ink(move([[1, 0], [0, -8], [8, -13], [20, -12], [25, -4], [22, 1]], x, y, s), { w: 1.7, closed: true }), ink(move([[8, -8], [12, -6], [13, -2]], x, y, s), 1),
    shape('ink', move([[-1, -6], [-4, -13], [-11, -17], [-19, -14.6], [-27, -11], [-36, -14], [-44, -12], [-54, -8], [-66, -5.4], [-70, -9], [-74, -7.4], [-72, 0.6], [-40, 2], [-14, 2], [-3, 0]], x, y, s)), dot(x + 5 * s, y - 17.4 * s, 5.6 * s)].join('');
  const sky = (L: number, R: number, top: number, bottom: number, open: number) => (l: P[], r: P[]) => {
    const cut = (rail: P[], side: 1 | -1) => rail.map(([x, y], i): P => [x + side * open * (1.15 - i / 8), y]);
    const low = (x0: number, x1: number, seed: number) => curve(rough(x0, x1, bottom, 3, 40, seed), false, 8);
    const [a, b] = [cut(l, -1), cut(r, 1)];
    return shape('wash glow', [...[...a].reverse(), ...curve([a[0], [a[0][0] - open * 0.4, a[0][1] + open * 0.6], [a[0][0] * 0.6 + b[0][0] * 0.4, a[0][1] + open * 1.15], [b[0][0] - open * 0.2, b[0][1] + open * 0.9], b[0]], false, 4), ...b], false) + shape('wash deep', [[L, top], ...[...a].reverse(), ...low(L, a[0][0], 2).reverse()], false) + shape('wash deep', [[R, top], ...[...b].reverse(), ...low(b[0][0], R, 6)], false);
  };
  return {
    ref: 'Genesis 28:11-15',
    wide: draw([252, 262], 27, [292, -64], 0.8, 28, sky(-130, 520, -64, 250, 12), [[-130, 280], [-20, 277], [90, 279], [190, 277], [218, 273]], [[520, 274], [430, 278], [350, 276], [292, 273]], asleep(170, 272, 1.02), 4),
    tall: draw([286, 634], 44, [336, -134], 0.8, 46, sky(-150, 600, -134, 612, 19), [[-150, 664], [-20, 660], [100, 663], [200, 658], [236, 650]], [[600, 656], [500, 662], [400, 658], [336, 650]], asleep(150, 650, 1.5), 5.4),
  };
};

const DRAWINGS: Record<string, () => Opening> = {
  'curious/04-one-story': story,
  'curious/05-creation-and-fall': garden,
  'curious/32-cain-noah-babel': flood,
  'curious/167-enoch': enoch,
  'curious/09-abraham-and-the-promise': starry,
  'curious/52-hagar': spring,
  'curious/86-abraham-pleads': pleading,
  'curious/165-lot': salt,
  'curious/63-isaac-and-rebekah': caravan,
  'curious/39-jacob': ladder,
  ...MORE,
  ...KINGS,
  ...DIVIDED,
  ...JESUS,
  ...EXILE,
  ...END,
  ...MET,
  ...PARABLES,
  ...WEEK,
  ...FIRST,
  ...SENT,
  ...GUESTS,
  ...ASKING,
  ...WONDERING,
  ...COMPARING,
  ...DIFFICULT,
  ...SEARCHING,
  ...HURTING,
  ...HISTORY_TOO,
  ...HISTORY,
  ...NEW_LIFE,
  ...NEW_DAYS,
  ...NEW_GOSPELS,
  ...ZERO,
  ...NEW_CHURCH,
  ...NEW_LETTERS,
  ...NEW_CHURCH_TOO,
  ...NEW_LETTERS_2,
  ...NEW_LETTERS_3,
  ...NEW_PRACTICE,
  ...NEW_HEART,
  ...NEW_LIVING,
  ...NEW_HOME,
  ...NEW_FRIENDS,
};
export const OPENING_IDS = Object.keys(DRAWINGS);

/** Whether a lesson has an opening picture. The id is the lesson id, such as "curious/52-hagar". */
export const hasOpening = (id: string): boolean => Object.hasOwn(DRAWINGS, id);

/** The opening picture of a lesson. An unknown id stops the build and names the ids that exist. */
export function openingById(id: string): Opening {
  if (!hasOpening(id)) throw new Error(`No opening picture for the lesson "${id}". The ids in app/src/data/figures/openings.ts are: ${OPENING_IDS.join(', ')}.`);
  return DRAWINGS[id]();
}

// Five drawings from Exodus to Judges in which the reader does something: walk up to Pharaoh ten times,
// go round the year, tap the donkey, walk round Jericho, and turn the circle of the judges.
// God is never drawn, and of the angel in Numbers 22 only the sword. People are small and have no faces.
import type { Fact, Figure, Label, Sheet, Text } from './types.ts';
import { at, curve, dot, ink, stitches, step, thread, wash, type P } from './pen.ts';
import { lamb, sheaf } from './motifs.ts';

const t = (zh: string, en: string): Text => ({ zh, en });
const n1 = (v: number) => String(Math.round(v * 10) / 10);
const RAD = Math.PI / 180;
/** A flat shape in ink or in red, with soft corners. */
const solid = (pts: P[], cls = 'ink') => `<path class="${cls}" d="M${curve(pts, true, 2).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"/>`;
/** Straight sides with sharp corners, drawn with the pen. */
const edges = (pts: P[], w = 1.4) => ink(pts.flatMap((p, i): P[] => (i && i < pts.length - 1 ? [p, [p[0] + 0.01, p[1] + 0.01]] : [p])), { w, step: 4 });
const flip = (art: string) => `<g transform="scale(-1 1)">${art}</g>`;
const turn = (deg: number, art: string) => `<g transform="rotate(${n1(deg)})">${art}</g>`;
/** Things drawn many times are drawn once and pointed at. The style sheet of Figure.astro does not reach
 * into such a copy, so its colours are written on it; they still follow the light and the dark theme. */
const PAINT: Record<string, string> = {
  ink: 'fill:var(--fig-ink)', thread: 'fill:var(--fig-thread)', door: 'fill:#1b1713;stroke:var(--fig-ink)',
  'wash ochre': 'fill:var(--fig-ochre)', 'wash shade': 'fill:var(--fig-shade)', 'wash paper': 'fill:var(--surface)', 'wash water': 'fill:var(--fig-sea)',
};
const store = (id: string, art: string) => `<g id="${id}">${art.replace(/class="([^"]+)"/g, (_, cls: string) => {
  if (!PAINT[cls]) throw new Error(`No colour for "${cls}" in a stored drawing`);
  return `style="${PAINT[cls]}"`;
})}</g>`;
const again = (id: string, x: number, y: number, s = 1, mirror = false) => `<use href="#${id}" transform="translate(${n1(x)} ${n1(y)})${mirror || s !== 1 ? ` scale(${mirror ? -s : s} ${s})` : ''}"/>`;
/** Points on an oval. The angle starts at the right and runs with the clock. */
const oval = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n = 14): P[] => Array.from({ length: n }, (_, i): P => { const a = (from + ((to - from) * i) / (n - 1)) * RAD; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
/** The same scatter in every build. */
const spread = (n: number, x0: number, y0: number, w: number, h: number): P[] => {
  let seed = n * 7919 + Math.round(x0 * 31 + w);
  const next = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  next();
  const out: P[] = [];
  // Of several tries, keep the one that is farthest from the marks already there.
  for (let i = 0; i < n; i++) {
    const tries = Array.from({ length: 5 }, (): P => [x0 + next() * w, y0 + next() * h]);
    const room = (p: P) => Math.min(...out.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1])));
    out.push(out.length ? tries.reduce((a, b) => (room(b) > room(a) ? b : a)) : tries[0]);
  }
  return out;
};

// ---------- people, each about 24 units high, standing on (0, 0) ----------
const BODY: P[] = [[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]];
const person = () => solid(BODY) + dot(0, -20.8, 3);
/** With both arms up. */
const calling = () => person() + ink([[-2.4, -14.6], [-6.4, -19], [-7.4, -25]], { w: 1.9, taper: 0.2 }) + ink([[2.4, -14.6], [6.4, -19], [7.4, -25]], { w: 1.9, taper: 0.2 });
/** Facing right, with something long over the shoulder or held up. */
const armed = () => person() + ink([[2, -12], [6.4, -12.6]], 1.8) + ink([[6.6, 0], [6.4, -30]], { w: 1.2, taper: 0.1 }) + solid([[6.4, -35], [8.2, -30], [6.4, -28.4], [4.6, -30]]);
/** Down on the ground with the face to the earth, the head to the right. */
const bowed = () => solid([[-15, 0], [-14.4, -7], [-8, -11.6], [1, -8.6], [9, -3.4], [11, 0], [0, 0.8]]) + dot(13, -3, 3) + ink([[9, -2], [16, -0.6], [21, 0]], { w: 1.9, taper: 0.2 });
/** Walking right, blowing a ram’s horn. */
const horn = () => person() + ink([[2, -14], [7, -17], [8.4, -19.6]], 1.7) + solid([[2.6, -20.4], [8, -21], [13, -24.6], [16.4, -30], [18.4, -26], [14.6, -20.6], [8.6, -18.8]], 'wash ochre') + ink([[2.8, -20.6], [9, -21], [13.4, -24.6], [16, -30], [18.6, -26.6], [14.8, -20.6], [8.6, -18.6], [2.8, -20]], { w: 1.1, taper: 0.2 });

// ==================== ten plagues ====================
const BAND = 138;
const GROUND = 100;
/** Where a band begins; there is a little air above the first. */
const bandTop = (k: number) => k * BAND + 10;
/** Pharaoh on his seat, facing left. He sits the same way nine times. */
const pharaoh = () => [
  wash('ochre', [[-25, 0], [-25, -8], [-15, -8], [-15, -16], [27, -16], [27, 0]], false),
  edges([[-26, 0], [-26, -8], [-16, -8], [-16, -16], [28, -16], [28, 0]], 1.5), ink([[-16, -8], [27, -8.4]], 1),
  edges([[23, -16], [22, -46], [16, -47], [15, -28], [-2, -28], [-2, -16]], 1.5),
  solid([[2, -47], [10, -46], [14, -30], [-1, -27.6], [-4, -17], [-10, -16.4], [-8, -31], [0, -35]]),
  dot(5, -51.4, 3.8), solid([[0.6, -53], [1, -62], [5, -68], [9, -62], [9.6, -53], [5, -52]]),
  ink([[-1, -39], [-9, -40]], 2.2), ink([[-9, -20], [-9.6, -50], [-12.6, -54], [-15.6, -50.6]], { w: 1.5, taper: 0.15 }),
].join('');
/** Up from the seat, in the night (Exodus 12:30). */
const pharaohUp = () => [
  wash('ochre', [[-25, 0], [-25, -8], [-15, -8], [-15, -16], [27, -16], [27, 0]], false),
  edges([[-26, 0], [-26, -8], [-16, -8], [-16, -16], [28, -16], [28, 0]], 1.5), ink([[-16, -8], [27, -8.4]], 1),
  edges([[23, -16], [22, -46], [16, -47], [15, -28], [6, -28], [6, -16]], 1.5),
  at(-6, -16, solid([[-5.4, 0], [-5, -14], [-3.4, -27], [0, -30], [3.4, -27], [5, -14], [5.6, 0], [0, 0.8]]) + dot(0, -34, 3.8) + solid([[-4.4, -35.6], [-4, -44.6], [0, -50.6], [4, -44.6], [4.6, -35.6], [0, -34.6]])),
].join('');

const frog = () => [
  wash('ochre', [[-10, 0], [-9, -8], [-1, -13], [7, -14], [11, -9], [6, -1]]),
  ink([[-11, -0.4], [-10, -8], [-2, -13], [2, -14], [5, -17.4], [8.6, -15], [12.4, -10.4], [8, -7.4], [6.6, -3]], 1.5),
  ink([[-11, -0.4], [-9, -6.6], [-3, -8], [0.4, -4], [-5, -0.6], [3, 0]], 1.4), ink([[6, -6], [5.6, -1], [11, 0]], 1.4), dot(6, -14, 0.9),
].join('');
const fly = () => dot(0, 0, 1.5) + ink([[0, -0.6], [-3.6, -3.4]], 1.1) + ink([[0.4, -0.6], [3.4, -3.8]], 1.1);
/** An ox down on the ground, the head to the left. */
const ox = () => [
  wash('ochre', [[-22, 0], [-20, -12], [-8, -19], [8, -18], [22, -14], [29, -4], [28, 0]]), wash('ochre', [[-42, 0], [-40, -7], [-30, -11], [-20, -9], [-20, 0]]),
  ink([[-22, -10], [-13, -18], [-4, -17], [8, -19], [21, -15], [29, -6], [29, 0]], 1.7), ink([[-22, -10], [-30, -12], [-38, -8], [-43, -2], [-40, 0.4], [-30, 0]], 1.6),
  ink([[-32, -11], [-38, -16], [-36, -22]], 1.7), ink([[-28, -12], [-28, -18], [-23, -21]], 1.7), ink([[-25, -11], [-19, -13], [-18, -8], [-24, -8]], 1.2), ink([[-36, -5], [-33, -4.4], [-31, -5.4]], 1.1),
  ink([[-19, -7], [-14, -3], [-24, 0], [-33, 3]], 1.6), ink([[12, -10], [22, -7], [18, -1], [4, 2.4]], 1.6), ink([[29, -8], [34, -4], [36, 2]], 1.2),
  ink([[-46, 1.4], [-20, 1], [6, 1.8], [40, 1]], 1.3),
].join('');
/** A locust, facing left. */
const locust = () => [
  wash('ochre', [[-24, -11], [-16, -17], [2, -17], [26, -10], [2, -7], [-16, -6]]),
  ink([[-25, -9], [-23, -16], [-16, -18], [-14, -10], [-20, -6], [-25, -9]], 1.5), dot(-20.4, -13.4, 1.2),
  ink([[-15, -17], [2, -18.4], [18, -14], [31, -8]], 1.5), ink([[-14, -7], [2, -6], [18, -7.6], [31, -8]], 1.4), ink([[-9, -14], [6, -13], [24, -9]], 1),
  ink([[2, -9], [13, -25], [19, 0.4], [24, 0.6]], 1.6), ink([[-11, -6.6], [-14, -2], [-18, 0.4]], 1.3), ink([[-5, -6], [-4, -2], [-8, 0.4]], 1.3),
  ink([[-22, -16.6], [-27, -24], [-33, -26]], 1), ink([[-20, -17.6], [-22, -25], [-27, -30]], 1),
].join('');
const hopper = () => ink([[-5, 0], [0, -1.4], [6, 0.6]], { w: 2, taper: 0.8 }) + ink([[0, -0.6], [2.4, -4.6], [4.4, 1.4]], 1) + ink([[-4.6, -0.6], [-7.6, -3]], 0.8);
/** A tree with no leaves left. `broken`: the top hangs down. */
const bare = (broken = false) => [
  ink([[-2.4, 0], [-1.6, -14], [-3, -24]], 1.7), ink([[2.6, 0], [2, -13], [3, -23]], 1.5),
  broken ? ink([[-3, -24], [-1, -27], [0.6, -23], [3, -26]], 1.3) + ink([[2, -20], [12, -19], [20, -9], [24, -1]], 1.6) + ink([[16, -14], [24, -14], [28, -10]], 1.1) + ink([[20, -9], [15, -3]], 1.1)
    : ink([[-3, -24], [-9, -32], [-15, -34]], 1.3) + ink([[3, -23], [6, -33], [13, -39]], 1.3) + ink([[0, -21], [0, -34], [-4, -42]], 1.2) + ink([[6, -31], [14, -30]], 1) + ink([[-8, -31], [-8, -38]], 1),
  ink([[-1.8, -12], [-10, -17], [-13, -23]], 1.2),
].join('');
/** A low house of mud brick. The doorway is dark, or there is lamplight in it. */
const hut = (lit = false) => [
  wash('paper', [[-22, 0], [-21, -29], [21, -30], [22, 0]], false, [0, 0]), edges([[-22, 0], [-21, -29], [21, -30], [22, 0]], 1.6), ink([[-24, -29], [0, -30.6], [24, -30]], 1.8),
  `<path class="${lit ? 'wash ochre' : 'door'}" d="M-7 0L-6.6 -19L6.6 -19.4L7 0Z"/>`, edges([[-7, 0], [-6.6, -19], [6.6, -19.4], [7, 0]], 1.3), ink([[13, -22], [17, -22]], 1.4),
].join('');

function plagueScenes(): string[] {
  const G = GROUND;
  const wave = (x0: number, x1: number, y: number): P[] => Array.from({ length: Math.round((x1 - x0) / 9) + 1 }, (_, i): P => [x0 + i * 9, y + (i % 2 ? -1.8 : 1)]);
  const fish = (x: number, y: number, s = 1) => at(x, y, wash('paper', [[-9, 0], [-2, -5], [7, -2], [7, 2], [-2, 4]], true, [0, 0]) + ink([[-10, 0], [-3, -5], [7, -0.6], [13, -4.6], [12.4, 4], [7, 0.6], [-3, 4.6], [-10, 0]], 1.3) + ink([[-6.4, -2], [-4, 0.6]], 0.9) + ink([[-4, -2], [-6.4, 0.6]], 0.9), s);
  const reed = (x: number, h: number) => ink([[x, G - 6], [x + 1, G - 6 - h * 0.6], [x + 3, G - 6 - h]], 1.3) + solid([[x + 1.6, G - 8 - h], [x + 3.4, G - 17 - h], [x + 5.2, G - 8 - h], [x + 3.4, G - 5 - h]], 'ink') + ink([[x, G - 6], [x + 5, G - 16], [x + 11, G - 20]], 1.1);
  return [
    // The river: water below, and the thread rises out of it.
    [solid([[32, G - 40], [60, G - 44], [110, G - 38], [160, G - 42], [206, G - 36], [216, G - 18], [208, G - 1], [160, G + 1], [100, G - 1], [50, G], [30, G - 14]], 'wash ochre'),
      `<g opacity="0.62">${solid([[34, G - 42], [60, G - 46], [110, G - 40], [160, G - 44], [208, G - 37], [214, G - 18], [208, G - 1], [160, G + 1], [100, G - 1], [50, G], [32, G - 14]], 'thread')}</g>`,
      ink([[33, G - 42], [60, G - 46], [110, G - 40], [160, G - 44], [212, G - 36]], 1.6), ink(wave(66, 102, G - 31), 1.2), ink(wave(128, 198, G - 28), 1.2), ink(wave(52, 124, G - 13), 1.2), ink(wave(150, 204, G - 12), 1.2),
      fish(106, G - 26, 1.15), fish(76, G - 19, 0.85), fish(146, G - 17, 1), reed(44, 40), reed(58, 28), reed(194, 26), at(152, G - 42, armedRod()), again('a2-one', 132, G - 40, 1.3)].join(''),
    // Frogs: out of the river, on the bed, on the oven (8:3).
    [wash('shade', [[132, G - 24], [212, G - 26], [212, G - 13], [132, G - 12]], false), edges([[130, G], [130, G - 42], [134, G - 42], [134, G - 25], [212, G - 26], [212, G - 34], [216, G - 34], [216, G]], 1.6), ink([[134, G - 12], [212, G - 13]], 1.4), ink([[136, G - 28], [145, G - 33], [156, G - 27]], 1.4),
      wash('ochre', [[88, G], [90, G - 26], [104, G - 34], [118, G - 26], [121, G]]), ink([[86, G], [89, G - 25], [104, G - 35], [119, G - 25], [123, G]], 1.6), `<path class="door" d="M97 ${G}C97 ${G - 15} 112 ${G - 15} 112 ${G}Z"/>`,
      wash('water', [[30, G - 6], [44, G - 12], [70, G - 9], [80, G - 1], [40, G]]), ink([[30, G - 7], [46, G - 13], [70, G - 10], [82, G - 2]], 1.4), reed(36, 40),
      again('a2-frog', 174, G - 26, 1.4), again('a2-frog', 201, G - 26, 0.8, true), again('a2-frog', 56, G - 9, 1.6), again('a2-frog', 105, G - 34, 1.05), again('a2-frog', 78, G + 1, 0.85), again('a2-frog', 176, G, 0.95, true), again('a2-frog', 150, G, 0.75)].join(''),
    // The rod strikes the dust, and the dust is on people and on animals.
    [wash('shade', [[54, G - 2], [90, G - 26], [140, G - 46], [196, G - 62], [216, G - 34], [210, G - 4], [130, G]]), at(38, G, armedRod()), again('a2-one', 106, G, 1.5), again('a2-one', 126, G, 1.1), at(176, G, ass(), 1),
      ...spread(150, 62, G - 78, 156, 76).filter(([x, y]) => y > G - 16 - (x - 56) * 0.5).map(([x, y], i) => again('a2-speck', x, y, 0.7 + (i % 4) * 0.28))].join(''),
    // Flies go into the houses. A house in Goshen stands apart, and there are none on it (8:22).
    [at(54, G, hut(), 0.95), at(150, G, hut(), 1.35), ink([[190, G], [190, G - 28], [214, G - 28.6], [214, G]], 1.5), ink([[187, G - 28], [217, G - 29]], 1.7),
      ...spread(78, 94, G - 90, 126, 86).filter(([x, y]) => Math.hypot((x - 154) / 1.25, y - (G - 46)) < 47).map(([x, y], i) => again('a2-fly', x, y, 0.75 + (i % 3) * 0.3, i % 2 === 0))].join(''),
    // Cattle on the ground, and Israel’s sheep on their feet.
    [...([[128, G - 40, 0.75, false], [190, G - 46, 0.66, true], [128, G - 4, 1.05, false], [193, G - 12, 0.9, true]] as [number, number, number, boolean][]).map(([x, y, k, m]) => again('a2-ox', x, y, k, m)),
      again('a2-lamb', 44, G - 2, 1.15), again('a2-lamb', 34, G - 32, 0.85), again('a2-lamb', 60, G - 34, 0.95, true), ink([[26, G - 31], [48, G - 33], [70, G - 32]], 1.1),
      ink([[78, G - 2], [75, G - 20], [79, G - 38], [74, G - 58], [77, G - 74]], { w: 1.2, taper: 0.4 })].join(''),
    // Ashes thrown up towards the sky.
    [at(12, 0, wash('ochre', [[22, G], [25, G - 23], [38, G - 30], [52, G - 23], [55, G]]) + ink([[20, G], [24, G - 22], [38, G - 31], [53, G - 22], [57, G]], 1.6) + `<path class="door" d="M31 ${G}C31 ${G - 13} 46 ${G - 13} 46 ${G}Z"/>` + ink([[32, G - 34], [30, G - 42], [35, G - 48]], 1.1) + ink([[42, G - 34], [45, G - 41], [41, G - 47]], 1.1)),
      again('a2-call', 92, G, 1.7), again('a2-one', 115, G, 1.45),
      ...spread(120, 60, G - 98, 156, 78).filter(([x, y]) => { const d = Math.hypot(x - 88, (y - (G - 20)) * 1.25); return d > 42 && d < 96 + (x - 60) * 0.35 && y < G - 34; }).map(([x, y], i) => again('a2-speck', x, y, 0.7 + (i % 4) * 0.35)),
      at(152, G, bowed(), 1.1), again('a2-one', 184, G, 0.9), at(208, G, flip(bowed()), 1.1)].join(''),
    // Hail with fire in it; the tree is broken.
    [wash('shade', [[20, 22], [44, 8], [90, 13], [128, 5], [178, 11], [214, 22], [196, 33], [130, 29], [60, 34]]), ink([[20, 26], [22, 14], [42, 8], [62, 14], [90, 5], [118, 13], [146, 4], [180, 12], [210, 13], [216, 27]], 1.6), ink([[30, 32], [64, 35], [104, 29], [150, 33], [206, 30]], 1.2),
      ...spread(46, 32, 38, 184, G - 44).map(([x, y], i) => again('a2-hail', x, y, 0.75 + (i % 4) * 0.25)),
      wash('ochre', [[98, 32], [82, 58], [92, 58], [76, G], [106, 52], [96, 52], [110, 32]], false, [0, 0]), edges([[98, 32], [82, 58], [92, 58], [76, G], [106, 52], [96, 52], [110, 32]], 1.5),
      wash('ochre', [[190, 32], [180, 50], [187, 50], [178, 74], [198, 46], [191, 46], [199, 32]], false, [0, 0]), edges([[190, 32], [180, 50], [187, 50], [178, 74], [198, 46], [191, 46], [199, 32]], 1.3),
      at(136, G, bare(true), 1.45), ...[34, 50, 196, 210].map((x, i) => ink([[x, G], [x + 1, G - 13], [x + 7, G - 16 + (i % 2) * 2], [x + 13, G - 6]], 1.4) + ink([[x + 13, G - 7], [x + 15, G - 2]], 2.2))].join(''),
    // Locusts: nothing green is left.
    [at(188, G, bare(), 1.3), at(46, G, bare(), 1), at(120, G, locust(), 2), ...spread(64, 30, 6, 188, 74).filter(([x, y]) => !(x > 40 && x < 180 && y > 40)).map(([x, y], i) => again('a2-hop', x, y, 0.8 + (i % 3) * 0.35, i % 3 === 0)), again('a2-hop', 66, G - 2, 1.3), again('a2-hop', 200, G - 2, 1.2), again('a2-hop', 166, G - 3, 1.4, true)].join(''),
    // Darkness for three days, and light in the houses of Israel.
    [`<path class="door" d="M${curve([[82, 8], [120, 4], [170, 9], [216, 5], [219, 50], [217, G], [160, G + 1], [118, G - 1], [84, G + 1], [80, 60]], true, 6).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"/>`,
      at(46, G, hut(true), 1), at(52, G - 46, hut(true), 0.75),
      // A few low roofs, only just seen in the dark.
      `<g opacity="0.3">${([[112, G - 2, 1.1], [156, G - 2, 1.3], [194, G - 2, 1]] as [number, number, number][]).map(([x, y, k]) => at(x, y, `<path style="fill:#f1e7d3" d="M-20 0L-20 -26L20 -27L20 0L17 0L17 -24L-17 -23L-17 0Z"/>`, k)).join('')}</g>`].join(''),
    // Midnight. The houses with the marked doors, and the road goes past Pharaoh.
    [`<path class="door" d="M${curve([[32, 6], [80, 3], [150, 7], [216, 4], [218, 30], [214, 54], [150, 50], [90, 54], [34, 50], [30, 28]], true, 6).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"/>`,
      // The night is dark in both themes, so the moon is light in both.
      `<g style="fill:#ecc592">${[solid(oval(186, 26, 11, 11, 0, 330, 10), 'moon'), ...[[48, 18], [78, 30], [108, 14], [140, 32], [62, 40]].map(([x, y]) => dot(x, y, 1.7, 'moon'))].join('')}</g>`,
      ...[[60, 1.15], [120, 1.3], [182, 1.15]].map(([x, s]) => at(x, G, hut(true) + marked(), s))].join(''),
  ];
}
/** A man holding a long rod out to the right. */
function armedRod() { return at(0, 0, person(), 1.45) + ink([[4, -20], [12, -24]], { w: 2.4, taper: 0.2 }) + ink([[4, -34], [13, -24], [31, -3]], { w: 1.9, taper: 0.15 }); }
/** Red on the lintel and on both door posts (Exodus 12:22). */
function marked() { return thread([[-10.4, -22], [0, -21.8], [10.6, -22.4]], { w: 3, taper: 0.1 }) + thread([[-9.4, -18.6], [-9.2, -12], [-9.6, -5]], { w: 2.6, taper: 0.2 }) + thread([[9.2, -18.6], [9.6, -12], [9.4, -6]], { w: 2.6, taper: 0.2 }); }

export function plagues(): Sheet {
  const scenes = plagueScenes();
  const last = scenes.length - 1;
  const H = bandTop(scenes.length) + 24;
  const bands = scenes.map((scene, k) => {
    const y = bandTop(k);
    const G = y + GROUND;
    // The road comes down on the left, runs to the steps of the throne, and turns back.
    const down: P[] = [[14, k ? y - 7 : y + 34], [13, y + 40], [14.6, G - 14], [25, G]];
    const there: P[] = k < last ? [...down, [90, G + 1], [170, G - 0.6], [232, G], [244, G + 5], [234, G + 13], [150, G + 13.6], [70, G + 12], [27, G + 13], [15.6, G + 16], [14, G + BAND - GROUND - 5]] : [...down, [90, G + 1], [170, G + 2], [214, G + 12], [262, G + 26], [324, G + 30]];
    return step(k + 1, at(0, y, scene) + ink([[246, G], [280, G + 1], [318, G]], 1.5) + (k < last ? again('a2-king', 284, G) : at(284, G, pharaohUp())) + thread(there, { w: 3.6, taper: 0.12 })
      + (k < last ? '' : crowdOut(G)));
  });
  const defs = `<defs>${store('a2-king', pharaoh())}${store('a2-ox', ox())}${store('a2-one', person())}${store('a2-call', calling())}${store('a2-frog', frog())}${store('a2-fly', fly())}${store('a2-lamb', lamb())}${store('a2-hop', hopper())}${store('a2-speck', dot(0, 0, 1.1))}${store('a2-hail', solid(oval(0, 0, 3, 3, 0, 324, 10), 'wash paper') + ink(oval(0, 0, 3, 3, 0, 324, 10), { w: 1.1, closed: true, step: 1 }))}</defs>`;
  // What the text says about Pharaoh each time, beside his seat.
  const says: Text[] = [
    t('心里刚硬', 'heart hardened'), t('硬着心', 'hardened his heart'), t('心里刚硬', 'heart hardened'), t('又硬着心', 'hardened his heart again'), t('心却是固执', 'heart stubborn'),
    t('耶和华使他的心刚硬', 'Yahweh hardened it'), t('硬着心', 'hardened his heart'), t('耶和华使他的心刚硬', 'Yahweh hardened it'), t('耶和华使他的心刚硬', 'Yahweh hardened it'), t('夜间起来了', 'rose up in the night')];
  const labels: Label[] = says.flatMap((text, k): Label[] => [
    { x: 15, y: bandTop(k) + 58, text, side: 'c', knot: true, bare: true, facts: [k + 1] },
    { x: 278, y: bandTop(k) + (/^Yahweh|again$/.test(text.en) ? 3 : 12), text, side: 'c', kind: 'note', facts: [k + 1], narrow: true },
  ]);
  const plague = (zh: string, en: string, zhText: string, enText: string, ...refs: string[]): Fact => ({ name: t(zh, en), text: t(zhText, enText), refs });
  return {
    id: 'ten-plagues', kind: 'sheet', w: 320, h: H, art: defs + bands.join(''), labels,
    walk: t('按箭头往下走', 'Tap the arrow'),
    title: t('十样灾和法老的心', 'Ten plagues and Pharaoh’s heart'),
    lead: t('红线是以色列人出去的路。它一次次在法老面前折回来。看经文怎样说他的心。', 'The red line is the way out for Israel. Again and again it turns back at Pharaoh’s feet. What does the text say about his heart?'),
    note: t('经文有时说法老硬着心，有时说他的心刚硬或固执，有时说耶和华使他的心刚硬。图上每一次都照那一节的说法写。第十幅图门框和门楣上的红色是羊羔的血（出 12:7）。', 'Sometimes the text says that Pharaoh hardened his heart, sometimes that his heart was hardened or stubborn, and sometimes that Yahweh hardened it. The drawing follows the words of each verse. In the tenth scene the red on the doorframes is the lamb’s blood (Exodus 12:7).'),
    facts: [
      plague('水变作血', 'Water becomes blood', '杖击打河里的水，水都变作血，鱼死了。法老心里刚硬，不肯听。', 'The rod strikes the river. Its water turns to blood, and the fish die. Pharaoh’s heart is hardened, and he doesn’t listen.', 'Exodus 7:20-22'),
      plague('青蛙', 'Frogs', '青蛙上来，遮满了埃及地。法老见灾祸松缓，就硬着心，不肯听。', 'Frogs come up and cover the land of Egypt. When Pharaoh sees a respite, he hardens his heart and doesn’t listen.', 'Exodus 8:6', 'Exodus 8:15'),
      plague('虱子', 'Lice', '地上的尘土变成虱子。行法术的说：“这是神的手段。”法老心里刚硬，不肯听。', 'The dust of the earth becomes lice. The magicians say, “This is God’s finger.” Pharaoh’s heart is hardened, and he doesn’t listen.', 'Exodus 8:17-19'),
      plague('苍蝇', 'Flies', '成群的苍蝇进了法老的宫殿。歌珊地没有苍蝇。苍蝇离开了，这一次法老又硬着心，不容百姓去。', 'Swarms of flies come into Pharaoh’s house. There are no flies in Goshen. The flies leave, and he hardens his heart this time also. He doesn’t let the people go.', 'Exodus 8:22-24', 'Exodus 8:31-32'),
      plague('牲畜的瘟疫', 'Disease on the livestock', '埃及的牲畜死了，以色列人的牲畜一个都没有死。法老的心却是固执，不容百姓去。', 'Egypt’s livestock die. Of Israel’s livestock, not one dies. Pharaoh’s heart is stubborn, and he doesn’t let the people go.', 'Exodus 9:6-7'),
      plague('起泡的疮', 'Boils', '摩西把炉灰向天扬起来，人和牲畜身上就起了疮。耶和华使法老的心刚硬，他不听。', 'Moses throws ashes toward the sky, and boils break out on people and animals. Yahweh hardens Pharaoh’s heart, and he doesn’t listen.', 'Exodus 9:10-12'),
      plague('冰雹', 'Hail', '雹打坏田间一切的树木。雹止住了，法老越发犯罪。他和臣仆都硬着心。法老的心刚硬，不容以色列人去。', 'Hail breaks every tree of the field. It stops, and Pharaoh sins yet more. He and his servants harden their hearts. His heart is hardened, and he doesn’t let Israel go.', 'Exodus 9:25', 'Exodus 9:34-35'),
      plague('蝗虫', 'Locusts', '蝗虫遮满地面，一点青的也没有留下。耶和华使法老的心刚硬，他不容以色列人去。', 'Locusts cover the ground, and nothing green is left. Yahweh hardens Pharaoh’s heart, and he doesn’t let Israel go.', 'Exodus 10:15', 'Exodus 10:20'),
      plague('黑暗', 'Darkness', '埃及遍地乌黑了三天，以色列人家中都有亮光。耶和华使法老的心刚硬，他不肯容他们去。', 'It is dark in all Egypt for three days. Israel has light at home. Yahweh hardens Pharaoh’s heart, and he won’t let them go.', 'Exodus 10:22-23', 'Exodus 10:27'),
      plague('埃及的长子死了', 'Egypt’s firstborn die', '半夜，耶和华把埃及地所有的长子都杀了。法老和埃及众人夜间都起来，在埃及有大哀号。以色列人离开了埃及。', 'At midnight Yahweh strikes all the firstborn in the land of Egypt. Pharaoh and all the Egyptians rise up in the night, and there is a great cry. Israel leaves Egypt.', 'Exodus 12:29-30', 'Exodus 12:41'),
    ],
  };
}
/** People on the road out, small, going right. */
function crowdOut(G: number) {
  const road = (x: number) => G + (x < 170 ? 2 : x < 262 ? 2 + ((x - 170) / 92) * 24 : 26 + ((x - 262) / 62) * 4);
  return [212, 224, 237, 252, 264, 276, 289, 301, 313].map((x, i) => again('a2-one', x, road(x) - 1, 0.62 + (i % 3) * 0.1)).join('');
}

// ==================== the feasts of the year ====================
/** A ram’s horn. */
const shofar = () => wash('ochre', [[-17, -3], [-4, -4], [6, -9], [12, -20], [17, -24], [19, -14], [10, -1], [-4, 3], [-16, 1]]) + ink([[-18, -4], [-5, -4.6], [5, -9.6], [11, -20], [14, -25], [20, -23], [18, -12], [9, 0], [-4, 3.4], [-18, 1], [-18, -4]], 1.5) + ink([[14, -25], [15, -20], [20, -22]], 1.1) + ink([[-9, -4], [-8, 2.6]], 0.9);
/** A shelter of branches. */
const booth = () => [
  wash('ochre', [[-19, -22], [-9, -31], [8, -32], [19, -23], [8, -19], [-10, -19]]),
  ink([[-15, 0], [-14, -22]], 1.7), ink([[15, 0], [14, -22]], 1.7), ink([[-3, -20], [-3.6, 0]], 1.1), ink([[-19, -21], [0, -22], [19, -21]], 1.6),
  ...[-16, -9, -2, 5, 12].map((x) => ink([[x, -22], [x - 3, -28], [x - 8, -31]], 1.2) + ink([[x, -22], [x + 3, -29], [x + 7, -33]], 1.2) + ink([[x, -22], [x, -30]], 1)),
  person(),
].join('');
const loaf = () => wash('ochre', [[-11, 0], [-11, -7], [-4, -11], [6, -11], [12, -6], [11, 0]]) + ink([[-11, 0], [-12, -6], [-5, -11], [6, -11], [12.4, -6], [11, 0], [-11, 0]], 1.5) + ink([[-5, -9], [-3, -5]], 1) + ink([[1, -10], [3, -5.6]], 1);
/** Flat bread, baked without yeast. */
const flatBread = () => wash('ochre', oval(0, -9, 16, 9, 0, 330, 10)) + ink(oval(0, -9, 16, 9, -20, 330, 12), 1.5) + ink([[-15, -5], [-10, 1], [0, 3], [10, 1], [15.6, -5]], 1.4) + [[-8, -10], [-2, -13], [5, -12], [-3, -6], [4, -7], [10, -9]].map(([x, y]) => dot(x, y, 0.9)).join('');

export function feasts(): Sheet {
  const [cx, cy, r] = [160, 138, 74];
  /** Day `d` of month `m` on the ring; the first month is at the top, and the year runs with the clock. */
  const angle = (m: number, d: number) => -105 + (m - 1) * 30 + (d - 0.5);
  const on = (a: number, far = r): P => [cx + Math.cos(a * RAD) * far, cy + Math.sin(a * RAD) * far];
  const arc = (a: number, b: number, far = r) => oval(cx, cy, far, far, a, b, Math.max(3, Math.round((b - a) / 9) + 2));
  // The day on the ring, and the place of its picture outside it. The fifty days run from the sheaf to the two loaves.
  const days: { from: number; to?: number; pin: P; art: string }[] = [
    { from: angle(1, 14), pin: [101, 58], art: at(58, 62, lamb(), 1.7) },
    { from: angle(1, 15), to: angle(1, 21.9), pin: [144, 32], art: at(182, 34, flatBread(), 1.35) },
    { from: angle(1, 16), pin: [219, 58], art: at(255, 72, sheaf(), 1.5) },
    { from: angle(1, 16) + 49, pin: [256, 100], art: at(290, 128, loaf(), 1.35) + at(296, 111, loaf(), 1.15) },
    { from: angle(7, 1), pin: [221, 218], art: at(266, 238, shofar(), 1.7) },
    { from: angle(7, 10), pin: [148, 244], art: again('a2-bow', 184, 262, 1.4) },
    { from: angle(7, 15), to: angle(7, 21.9), pin: [98, 218], art: at(48, 250, booth(), 1.75) },
  ];
  const ring = [
    ink(arc(-104, 256, r + 9), { w: 1.3, closed: false, taper: 0.1 }), ink(arc(-104, 256, r - 9), { w: 1.3, taper: 0.1 }),
    ...Array.from({ length: 12 }, (_, i) => ink([on(-105 + i * 30, r - 9), on(-105 + i * 30, r + 9)], 1.2)),
  ];
  const paint = (a: number, b: number) => wash('ochre', [...arc(a, b, r + 8), ...arc(a, b, r - 8).reverse()], false, [0, 0]);
  const road: [number, number][] = [[-105, days[0].from], [days[0].from, days[1].to!], [days[1].from + 1, days[1].to!], [days[2].from, days[3].from], [days[3].from, days[4].from], [days[4].from, days[5].from], [days[5].from, 255]];
  const lead = (d: { from: number; to?: number; pin: P }) => { const p = on(d.to ? (d.from + d.to) / 2 : d.from, r + 8); return ink([p, [(p[0] + d.pin[0]) / 2 + 1, (p[1] + d.pin[1]) / 2 - 1], d.pin], { w: 1.1, taper: 0.2 }); };
  const art = [
    paint(-105, -75), paint(75, 105), ...ring,
    // Six days of work and a day of rest, again and again.
    step(1, Array.from({ length: 6 }, (_, i) => { const [x, y] = on(-141 + i * 51.4 + 51.4, 21); return ink(oval(x, y, 4, 3.8, 0, 324, 10), { w: 1.4, closed: true, step: 1.5 }); }).join('') + solid(oval(...on(-141, 21), 4.8, 4.6, 0, 324, 10), 'thread')),
    ...days.map((d, k) => step(k + 2, lead(d) + d.art + (k === 3
      ? stitches(arc(road[k][0], road[k][1]), 3.4, 3.4, 2.6)
      : thread(arc(road[k][0], Math.max(road[k][1], road[k][0] + 3)), { w: 3.8, taper: 0.1 })))),
    ...days.map((d, k) => step(k + 2, (d.to ? '' : solid(oval(...on(d.from), 4.4, 4.2, 0, 324, 10))))),
  ].join('');
  const names: Text[] = [t('安息日', 'Sabbath'), t('逾越节', 'Passover'), t('除酵节', 'Unleavened Bread'), t('献禾捆', 'The sheaf'), t('七七节', 'Feast of Weeks'), t('吹角', 'Trumpets'), t('赎罪日', 'Day of Atonement'), t('住棚节', 'Booths')];
  const pins: P[] = [[cx, cy], ...days.map((d) => d.pin)];
  return {
    id: 'feast-year', kind: 'sheet', w: 320, h: 270, whole: true, art: `<defs>${store('a2-bow', bowed())}</defs>` + art,
    labels: [
      ...names.map((text, i): Label => ({ x: pins[i][0], y: pins[i][1], text, side: 'c', knot: true, bare: true, facts: [i + 1] })),
      { x: cx, y: cy - 44, text: t('正月', 'Month 1'), side: 'c', kind: 'note' }, { x: cx, y: cy + 44, text: t('七月', 'Month 7'), side: 'c', kind: 'note' },
    ],
    walk: t('按箭头走一圈', 'Go round the year'),
    title: t('一年像一个圈', 'The year is a ring'),
    lead: t('一格是一个月，正月在最上面。今天犹太人仍然守利未记 23 章的节期。每一步写的是经文的吩咐。', 'Each space is a month. The first is at the top. Jewish people still keep the feasts of Leviticus 23 today. Each step tells what the text commands.'),
    note: t('月份照圣经的数法，和今天的一月、七月不同。献禾捆在“安息日的次日”，经文没有写日期；图上画在除酵节期间。后面的五十天从那日数起。', 'The months are counted as the Bible counts them; they are not January and July. The sheaf is waved “on the next day after the Sabbath,” and the text gives no date. The drawing puts it in the days of Unleavened Bread and counts the fifty days from there.'),
    facts: [
      { name: names[0], text: t('六日要做工，第七日是圣安息日，什么工都不可做。每一周都是这样。', 'Six days are for work. The seventh day is a Sabbath of rest, with no work at all. It comes every week.'), refs: ['Leviticus 23:3'] },
      { name: names[1], text: t('正月十四日，黄昏的时候。各家宰一只羊羔。', 'It is on the fourteenth day of the first month, in the evening. Each household kills a lamb.'), refs: ['Leviticus 23:5', 'Exodus 12:3-6'] },
      { name: names[2], text: t('从正月十五日起，要吃无酵饼七日。', 'From the fifteenth day of the first month they eat unleavened bread for seven days.'), refs: ['Leviticus 23:6-8'] },
      { name: t('献上初熟的一捆', 'The first sheaf'), text: t('收割时，把初熟的一捆带给祭司。他在安息日的次日摇一摇。', 'At harvest they bring the first sheaf to the priest. He waves it on the day after the Sabbath.'), refs: ['Leviticus 23:10-11'] },
      { name: names[4], text: t('从献禾捆那日算起，共计五十天。第五十天又献两个加酵烤成的饼。', 'They count fifty days from the day of the sheaf. On the fiftieth day they bring two loaves baked with yeast.'), refs: ['Leviticus 23:15-17', 'Deuteronomy 16:9-10'] },
      { name: t('吹角的日子', 'The day of trumpets'), text: t('七月初一是安息的日子，要吹角作纪念。', 'The first day of the seventh month is a day of rest, with the blowing of trumpets as a memorial.'), refs: ['Leviticus 23:24-25'] },
      { name: names[6], text: t('七月初十，什么工都不可做，要刻苦己心。', 'It is on the tenth day of the seventh month. They do no work and deny themselves.'), refs: ['Leviticus 23:27-32'] },
      { name: names[7], text: t('从七月十五日起，百姓拿着树枝欢乐，住在棚里七日。', 'From the fifteenth day of the seventh month they rejoice with branches and live in shelters for seven days.'), refs: ['Leviticus 23:34', 'Leviticus 23:40-42'] },
    ],
  };
}

// ==================== Balaam’s donkey ====================
/** A donkey standing, facing right. */
function ass() {
  return [
    wash('shade', [[-22, -16], [-23, -25], [-9, -28], [4, -27], [13, -34], [21, -42], [30, -35], [36, -28], [31, -24], [24, -27], [17, -16], [6, -12], [-12, -12]]),
    ink([[-21, -15], [-24, -22], [-19, -28], [-8, -27], [4, -27.4], [13, -34], [19, -41], [24, -42], [31, -35], [36.4, -28.4], [33, -24.6], [25, -27], [20, -24], [17, -16], [8, -12.6], [-4, -12], [-14, -13]], 1.6),
    ink([[18, -41], [13.6, -49], [15, -56], [20, -49], [21, -42]], 1.4), ink([[22.4, -42], [22, -51], [26, -56], [27, -48], [25, -41.4]], 1.4),
    ink([[10, -13], [9.6, -6], [10.6, 0]], 1.7), ink([[16, -15], [17.4, -7], [17, 0]], 1.7), ink([[-20, -16], [-18.4, -8], [-20.4, 0]], 1.7), ink([[-13, -13], [-13, -6], [-14, 0]], 1.7),
    ink([[-23, -24], [-28.6, -17], [-28, -9]], 1.2), ink([[-28, -10], [-30, -5]], 1.6), dot(26.6, -36, 1.1), ink([[8, -30], [15, -38]], 1),
  ].join('');
}
/** The donkey down on the road, facing right. */
const assDown = () => [
  wash('shade', [[-27, 0], [-28, -11], [-14, -17], [4, -16], [14, -23], [22, -31], [31, -24], [37, -17], [31, -14], [24, -16], [20, -4], [10, 0]]),
  ink([[-27, 0], [-29.4, -9], [-21, -17], [-6, -17], [5, -16.6], [14, -23], [20, -30.4], [25, -31], [32, -24], [37.4, -17.4], [34, -13.6], [26, -16], [22, -13], [20, -4], [14, 0.4]], 1.6),
  ink([[19, -30.4], [12, -36], [10, -43], [18, -39], [22, -31]], 1.4), ink([[23.4, -31], [21, -39], [23, -45], [27.4, -38], [26, -30.6]], 1.4),
  ink([[-27, 0.4], [-14, -4.6], [-8, 0.6], [-24, 1]], 1.4), ink([[22, 0.6], [6, -4.4], [2, 0.6], [22, 0.8]], 1.4), dot(27.6, -25, 1.1), ink([[-29, -7], [-34, -2], [-38, -1]], 1.2),
].join('');
/** Balaam in the saddle with his stick up. */
const rider = () => solid([[-12, -23], [-10, -35], [-6, -42], [0, -42], [3.6, -35], [5, -25], [7, -13], [1, -12], [-3, -22]]) + dot(-3, -47, 3.7) + ink([[1, -38], [8, -42], [12, -49]], { w: 2.3, taper: 0.15 }) + ink([[14.6, -43], [10.6, -53], [1, -69]], { w: 2, taper: 0.2 });
/** The sword in the angel’s hand (Numbers 22:23), with light round it and nobody drawn. */
const sword = () => [
  wash('ochre', oval(0, -28, 17, 27, 0, 340, 14), true, [0, 0]),
  ...Array.from({ length: 14 }, (_, i) => { const a = (i * 360) / 14 + 6; const c = (k: number): P => [Math.cos(a * RAD) * 17 * k, -28 + Math.sin(a * RAD) * 27 * k]; return ink([c(1.1), c(i % 2 ? 1.28 : 1.42)], 1.3); }),
  wash('paper', [[0, -52], [3.6, -45], [3.4, -15], [-3.4, -15], [-3.6, -45]], false, [0, 0]), edges([[-3.4, -14], [-3.8, -44], [0, -53], [3.8, -44], [3.4, -14]], 1.6), ink([[0, -46], [0, -18]], 0.8),
  ink([[-10, -13.4], [0, -14.6], [10, -13.4]], 2.6), ink([[0, -13], [0, -3]], 3), dot(0, -2, 2.4),
].join('');
/** Stones laid along an upright line, `wide` stones thick. */
const stones = (line: P[], wide: number, out: 1 | -1) => {
  const pts = curve(line, false, 9.4);
  return pts.slice(0, -1).flatMap(([x, y], i) => Array.from({ length: wide }, (_, j) => {
    const x0 = x + out * (j * 13 + 6.6 + (i % 2) * 3);
    return x0 < -8 || x0 > 328 ? '' : again(`a2-stone${(i + j * 2) % 3}`, x0, y + 1, 1, (i + j) % 2 === 0);
  })).join('');
};
const stone = (k: number) => ink([[-6, 0.6 + k * 0.4], [-5.4 + k * 0.6, 6.6], [0.4, 7.4 - k * 0.3], [5.2, 6.6 - k * 0.5], [6 - k * 0.5, 1.6], [0.6, -0.4 + k * 0.3]], { w: 1.15, closed: true, step: 4 });
const vine = () => ink([[0, 0], [2, -9], [-2, -17], [2, -25]], 1.6) + ink([[-1, -16], [-11, -20], [-15, -17]], 1.1) + ink([[1, -23], [10, -26], [15, -21]], 1.1)
  + ([[-12, -22], [-5, -26], [4, -30], [12, -27]] as P[]).map(([x, y]) => wash('ochre', oval(x, y, 5, 4, 0, 300, 6)) + ink(oval(x, y, 5, 4, 0, 290, 7), 1)).join('')
  + ([[-13, -14], [-10, -13], [-12, -10.6], [12, -18], [15, -17], [13.4, -14.4]] as P[]).map(([x, y]) => dot(x, y, 1.6)).join('');

export function donkey(): Sheet {
  const L: P[] = [[66, -4], [68, 60], [72, 118], [78, 150], [84, 186], [96, 218], [103, 262], [104, 348]];
  const R: P[] = [[254, -4], [252, 60], [248, 118], [244, 150], [239, 186], [230, 218], [225, 262], [224, 348]];
  const tap = (n: number, art: string, hit = '') => `<g data-tap="${n}">${hit}<g data-torn="${n}">${art}</g></g>`;
  const hit = (pts: P[]) => `<path class="hit" d="M${pts.map((p) => p.join(' ')).join('L')}"/>`;
  const stalk = (x: number, y: number, k: number) => ink([[x, y], [x + (k % 3) - 1, y - 11], [x + 2, y - 19]], 1.1) + ink([[x + 2, y - 19], [x + 4.6, y - 25]], 2);
  const art = [
    // The field, open on both sides.
    wash('paper', [...L, ...[...R].reverse()], false, [0, 0]),
    ...spread(34, 2, 28, 60, 84).map(([x, y], i) => stalk(x, y, i)), ...spread(34, 258, 28, 58, 84).map(([x, y], i) => stalk(x, y, i)),
    // The vineyards and their walls. Lower down the walls are thick and close.
    ...([[14, 150], [46, 158], [18, 184], [52, 194], [16, 218], [306, 150], [274, 158], [302, 184], [270, 194], [304, 218]] as P[]).map(([x, y]) => again('a2-vine', x, y, 0.95)),
    stones(L.slice(2), 1, -1), stones(R.slice(2), 1, 1), stones([[84, 232], [88, 280], [89, 348]], 6, -1), stones([[242, 232], [240, 280], [239, 348]], 6, 1),
    ...[ink(L.slice(0, 3), 1.1), ink(R.slice(0, 3), 1.1), ink(L.slice(2), 1.8), ink(R.slice(2), 1.8)],
    // The road of the donkey: into the field, against the wall, and down.
    thread([[160, -4], [160, 16], [150, 32], [120, 50], [96, 74], [104, 98], [142, 112], [186, 126], [214, 152], [213, 180], [192, 206], [170, 226], [158, 246], [156, 270]], { w: 3.6 }),
    at(66, 96, flip(ass() + rider()), 1.05), at(204, 200, ass() + rider(), 1), at(142, 296, assDown() + at(0, 13, rider()), 0.96),
    tap(1, at(166, 98, sword()), hit([[40, 70], [106, 64], [166, 72]])),
    tap(2, at(132, 206, sword(), 0.95), hit([[132, 176], [214, 172]])),
    tap(3, at(204, 316, sword(), 0.86), hit([[116, 282], [206, 282]])),
    tap(4, ink([[180, 270], [187, 264]], 1.9) + ink([[177, 264], [181, 255]], 1.9) + ink([[181, 277], [190, 275]], 1.9), hit([[178, 266], [192, 256]])),
    tap(5, at(150, 342, bowed(), 1.5)),
  ].join('');
  const pin = (x: number, y: number, n: number, zh: string, en: string): Label => ({ x, y, text: t(zh, en), side: 'c', knot: true, bare: true, facts: [n] });
  return {
    id: 'balaam-donkey', kind: 'sheet', w: 320, h: 352, art: `<defs>${store('a2-vine', vine())}${[0, 1, 2].map((k) => store(`a2-stone${k}`, stone(k))).join('')}</defs>` + art,
    labels: [pin(24, 66, 1, '田间', 'the field'), pin(262, 178, 2, '葡萄园的窄路', 'the path between the vineyards'), pin(86, 262, 3, '狭窄之处', 'the narrow place'), pin(198, 248, 4, '驴说话', 'the donkey speaks'), pin(112, 330, 5, '巴兰看见了', 'Balaam sees')],
    walk: t('点一点驴', 'Tap the donkey'),
    title: t('驴看见了什么？', 'What does the donkey see?'),
    lead: t('巴兰骑驴往前去，路一次比一次窄。他打了驴三次。', 'Balaam rides on, and the road gets narrower each time. Three times he strikes his donkey.'),
    note: t('图上没有画耶和华的使者，只画了他手里的刀。刀周围的光是画图的人加的。', 'There is no picture of Yahweh’s angel, only of the sword in his hand. The light round the sword was added by the artist.'),
    facts: [
      { name: t('田间', 'Into the field'), text: t('驴看见耶和华的使者站在路上，手里有拔出来的刀，就跨进田间。巴兰打驴，要叫它回到路上。', 'The donkey sees Yahweh’s angel in the way with his sword drawn. She turns off into the field. Balaam strikes her to turn her back.'), refs: ['Numbers 22:22-23'] },
      { name: t('两道墙中间', 'Between two walls'), text: t('使者站在葡萄园的窄路上，两边都有墙。驴贴靠墙，挤伤了巴兰的脚。巴兰又打驴。', 'The angel stands in a narrow path between the vineyards, with a wall on each side. She presses against the wall and crushes Balaam’s foot. He strikes her again.'), refs: ['Numbers 22:24-25'] },
      { name: t('不能转身的地方', 'No way to turn'), text: t('使者又往前去，站在狭窄之处，左右都没有转折的地方。驴就卧下。巴兰发怒，用杖打驴。', 'The angel goes on and stands where there is no way to turn right or left. She lies down. Balaam is angry and strikes her with his staff.'), refs: ['Numbers 22:26-27'] },
      { name: t('驴开口说话', 'The donkey speaks'), text: t('耶和华叫驴开口。驴说：“我向你行了什么，你竟打我这三次呢？”', 'Yahweh opens the donkey’s mouth. She says, “What have I done to you, that you have struck me these three times?”'), refs: ['Numbers 22:28-30'] },
      { name: t('巴兰也看见了', 'Now Balaam sees'), text: t('耶和华使巴兰的眼目明亮，他就看见使者和刀，便俯伏在地。使者说：“驴看见我就三次从我面前偏过去。”', 'Yahweh opens Balaam’s eyes. He sees the angel and the sword, and falls on his face. The angel says, “The donkey saw me, and turned away before me these three times.”'), refs: ['Numbers 22:31-33'] },
    ],
  };
}

// ==================== seven days round Jericho ====================
/** How many times they go round on each of the seven days (Joshua 6:14-15). */
export const ROUNDS = [1, 1, 1, 1, 1, 1, 7];

export function jericho(): Sheet {
  const [cx, cy] = [160, 105];
  const total = ROUNDS.reduce((a, b) => a + b);
  const size = (k: number): P => [78 + k * 5.4 + (k > 5 ? 3 : 0), 54 + k * 3.9 + (k > 5 ? 3 : 0)];
  const loop = (k: number) => { const [a, b] = size(k); const from = k * 137; return oval(cx, cy, a, b, from, from + 356, 20).map(([x, y], i): P => [x + Math.sin(i * 1.9 + k) * 0.8, y + Math.cos(i * 2.3 + k * 1.7) * 0.7]); };
  let k = 0;
  const loops = ROUNDS.map((n) => Array.from({ length: n }, () => loop(k++)));
  // The city from above: a ring of wall with towers, and houses inside.
  const [rx, ry, up, low] = [61, 36, -14, 8];
  const battlement = (from: number, to: number, high: number) => oval(cx, cy + up, rx, ry, from, to, Math.round((to - from) / 9) + 1).map(([x, y]) => ink([[x, y], [x, y - high]], { w: 2.8, taper: 0.1 })).join('');
  const wall = [
    wash('ochre', [...oval(cx, cy + up, rx, ry, 0, 180, 13), ...oval(cx, cy + low, rx, ry, 180, 0, 13)], false, [0, 0]),
    ink(oval(cx, cy + up, rx, ry, 0, 330, 12), { w: 1.6, closed: true }), ink(oval(cx, cy + low, rx, ry, 0, 180, 13), 1.7), ink([[cx - rx, cy + up], [cx - rx, cy + low]], 1.6), ink([[cx + rx, cy + up], [cx + rx, cy + low]], 1.6),
    battlement(6, 174, 5), battlement(186, 354, 4),
    ...[14, 30, 42, 78, 92, 160].map((a, i) => { const [x, y] = oval(cx, cy - 3 + (i % 2) * 6, rx, ry, a, a, 2)[0]; return ink([[x - 5, y + (a < 90 ? 1 : -1)], [x + 5, y - (a < 90 ? 1 : -1)]], 1); }),
    // The gate, shut (Joshua 6:1).
    `<path class="door" d="M${cx + 14} ${cy + 43}L${cx + 14} ${cy + 31}C${cx + 15} ${cy + 24} ${cx + 28} ${cy + 22} ${cx + 30} ${cy + 28}L${cx + 30} ${cy + 39}Z"/>`,
  ].join('');
  const homes = ([[150, 78, 0.85], [176, 80, 0.95], [198, 92, 0.85], [152, 102, 1], [180, 108, 1.05]] as [number, number, number][]).map(([x, y, k]) => at(x, y, wash('paper', [[-9, 0], [-9, -11], [9, -11], [9, 0]], false, [0, 0]) + ink([[-8, 0], [-8, -11], [8, -11.6], [8, 0], [-8, 0]], 1.4) + ink([[-2, 0], [-2, -6], [2, -6], [2, 0]], 1.1), k)).join('');
  // Rahab’s house stands on the wall, with a window to the outside (Joshua 2:15).
  const rahab = [
    wash('paper', [[100, 128], [100, 74], [136, 72], [136, 146]], false, [0, 0]), edges([[100, 128], [100, 74], [136, 72], [136, 146]], 1.8), ink([[96, 74], [118, 72], [140, 71.4]], 2.2),
    `<path class="door" d="M109 101L109 85L127 84L127 101Z"/>`, edges([[109, 101], [109, 85], [127, 84], [127, 101], [109, 101]], 1.3),
  ].join('');
  const cord = thread([[111, 100], [117, 102], [119, 111], [114, 120], [118, 129], [115, 139]], { w: 3.4, taper: 0.4 }) + thread([[126, 100], [120, 102], [118, 107]], { w: 2.6 });
  const rubble = oval(cx, cy + 2, 69, 44, 0, 355, 42).flatMap(([x, y], i) => (x < 142 && x > 94 && y > cy - 6 ? [] : [ink(oval(x + ((i * 7) % 5) - 2, y + ((i * 5) % 7) - 3, 4.4 + (i % 3), 3 + (i % 2), i * 40, i * 40 + 320, 6), { w: 1.3, closed: true, step: 4 })])).join('');
  // The order of Joshua 6:9: armed men, seven priests with horns, the ark, the rear guard.
  const line = [
    ...[0, 1, 2, 3].map((i) => again('a2-armed', 300 - i * 12, 256, 0.86)), ...Array.from({ length: 7 }, (_, i) => again('a2-horn', 240 - i * 16, 256, 0.86)),
    at(121, 256, ark(), 0.9), ...[0, 1, 2, 3, 4].map((i) => again('a2-armed', 70 - i * 12, 256, 0.86)),
  ].join('');
  let seen = 0;
  const where = [180, 222, 253, 280, 307, 338, 30];
  const pins = ROUNDS.map((n, d): Label => {
    const [a, b] = size(seen + (n > 1 ? 3 : 0)); seen += n;
    const [x, y] = oval(cx, cy, a, b, where[d], where[d], 2)[0];
    return { x, y, text: t(`第${'一二三四五六七'[d]}天`, `Day ${d + 1}`), side: 'c', knot: String(d + 1), bare: true, facts: [d + 2] };
  });
  const art = [
    `<defs>${store('a2-armed', armed())}${store('a2-horn', horn())}</defs>`,
    ...loops.map((ls, d) => step(d + 2, ls.map((l) => thread(l, { w: d === 6 ? 2.1 : 2.5, taper: 0.3, step: 5 })).join(''))),
    homes, `<g data-gone="9">${wall}</g>`, step(9, rubble), rahab, cord,
    ink([[4, 257], [90, 258], [200, 257], [316, 258]], 1.4), line,
  ].join('');
  const day = (n: number, zh: string, en: string, ref: string, askZh: string, askEn: string): Fact => ({ name: t(`第${'一二三四五六七'[n - 1]}天`, `Day ${n}`), text: t(zh, en), refs: [ref], ask: t(askZh, askEn), mark: String(n) });
  if (seen !== total) throw new Error('Jericho: the rounds do not add up');
  return {
    id: 'seven-days', kind: 'sheet', w: 320, h: 263, whole: true, asks: true, art,
    labels: [
      ...pins,
      { x: 118, y: 92, text: t('喇合的窗户', 'Rahab’s window'), side: 'c', bare: true, facts: [1, 10] },
      { x: 208, y: 122, text: t('城墙', 'the wall'), side: 'c', bare: true, facts: [9] },
    ],
    walk: t('跟着他们绕城', 'Walk round the city with them'),
    title: t('绕城七天', 'Seven days round the city'),
    lead: t('耶利哥的城门关得严紧。先看一个窗户，再一天一天绕城。', 'The gates of Jericho are shut. Look at one window first. Then go round, day by day.'),
    note: t('经文没有写城有多大，也没有写喇合的家在城墙的哪一边。图上的位置是示意。经文也没有说她房子那一段城墙后来怎样。第三天到第五天下面写的，别的日子也是这样，直到第七天呼喊的时候。', 'The text does not say how big the city was or on which side of the wall Rahab lived. The drawing only gives an idea. Nor does the text say what happened to the part of the wall by her house. What is written under days 3 to 5 was so on the other days too, until the shout on day 7.'),
    facts: [
      { name: t('喇合的窗户', 'Rahab’s window'), text: t('喇合的家在城墙上。窗户上有一条朱红线绳。', 'Rahab lives on the wall of the city. A scarlet cord is in her window.'), refs: ['Joshua 2:15', 'Joshua 2:21'], ask: t('看窗户', 'Look at the window'), mark: '□' },
      day(1, '带兵器的在前，然后是七个吹角的祭司和约柜。他们绕城一次，回到营里。', 'Armed men go first, then seven priests with horns, then the ark. They go round once and return to the camp.', 'Joshua 6:8-11', '第一天', 'Day 1'),
      day(2, '他们又绕城一次，又回营里去。', 'They go round once more and return to the camp.', 'Joshua 6:14', '第二天', 'Day 2'),
      day(3, '再绕一次。祭司一面走一面吹角。', 'Once more. The horns sound as they go.', 'Joshua 6:13', '第三天', 'Day 3'),
      day(4, '再绕一次。约书亚早已吩咐百姓不可呼喊，连一句话也不可说。', 'Once more. Joshua has told the people not to shout or say a word.', 'Joshua 6:10', '第四天', 'Day 4'),
      day(5, '再绕一次。城里无人出入。', 'Once more. No one goes out of the city, and no one comes in.', 'Joshua 6:1', '第五天', 'Day 5'),
      day(6, '再绕一次。六日都是这样行。', 'Once more. They do this for six days.', 'Joshua 6:14', '第六天', 'Day 6'),
      day(7, '黎明的时候他们就起来。惟独这日把城绕了七次。', 'They rise at dawn. On this day only they go round seven times.', 'Joshua 6:15', '第七天', 'Day 7'),
      { name: t('呼喊', 'The shout'), text: t('百姓听见角声，便大声呼喊，城墙就塌陷。', 'The people hear the horn and give a great shout, and the wall falls down flat.'), refs: ['Joshua 6:20'], ask: t('现在呼喊', 'Now shout'), mark: '!' },
      { name: t('喇合一家', 'Rahab and her family'), text: t('两个探子进去，把喇合和她的父母、弟兄、一切亲眷都带出来。他们都存活了。', 'The two spies go in and bring out Rahab, her father and mother, her brothers and all her relatives. They live.'), refs: ['Joshua 6:22-25'], ask: t('喇合呢？', 'And Rahab?'), mark: '…' },
    ],
  };
}
/** The ark on its poles, with two who carry it (Joshua 6:6). */
function ark() {
  return person() + at(-32, 0, person()) + ink([[-41, -14], [-16, -14.6], [9, -14]], { w: 2, taper: 0.2 }) + wash('ochre', [[-26, -14], [-26, -27], [-6, -27], [-6, -14]], false, [0, 0]) + edges([[-26, -14], [-26, -27], [-6, -27], [-6, -14], [-26, -14]], 1.5) + ink([[-27.6, -27], [-16, -28], [-4.4, -27]], 1.8);
}

// ==================== the circle of the judges ====================
export function judges(): Sheet {
  const [cx, cy] = [160, 128];
  // The road turns inward: quarter 0 is the upper left corner, then with the clock.
  const place = (q: number): P => { const f = 1 - q * 0.1; const a = (-142 + q * 90) * RAD; return [cx + Math.cos(a) * 112 * f, cy + Math.sin(a) * 86 * f]; };
  const run = (a: number, b: number, n = 10) => Array.from({ length: n }, (_, i) => place(a + ((b - a) * i) / (n - 1)));
  const idol = [
    ink([[-14, 0], [-12, -32], [-7, -37], [-2, -32], [-1, 0]], 1.6), wash('shade', [[-14, 0], [-12, -32], [-7, -37], [-2, -32], [-1, 0]]), ink([[-10, -26], [-5, -26]], 1), ink([[-10.4, -20], [-4.6, -20]], 1),
    ink([[8, 0], [7.6, -20], [8, -40]], 2.2), ink([[8, -38], [2, -43], [-1, -41]], 1.3), ink([[8, -38], [14, -43], [17, -40]], 1.3), ink([[8, -30], [14, -33], [18, -31]], 1.2), ink([[8, -30], [2, -33]], 1.2),
  ].join('');
  const raiders = [0, 1, 2].map((i) => at(i * 12, i * -3, armed(), 1)).join('') + ink([[-10, 0], [-7, -13], [0, -17], [4, -8]], { w: 1.5 }) + wash('ochre', oval(-3, -9, 7, 9, 0, 320, 9)) + ink(oval(-3, -9, 7, 9, 0, 330, 10), 1.5) + dot(-3, -9, 1.6);
  const crowd = [[-16, 0, 1], [0, 2, 1.1], [16, 0, 0.95]].map(([x, y, s]) => at(x, y, calling(), s)).join('');
  const saved = at(0, 0, horn(), 1.25) + at(-19, 0, sheaf(), 0.72) + at(-34, 1, sheaf(), 0.6);
  const art = [
    ink(run(-0.62, 9, 60), { w: 0.8, taper: 0.1 }),
    at(24, 62, idol, 1.36), at(67, 58, flip(bowed()), 0.8), at(270, 58, raiders, 1.36), at(272, 250, crowd, 1.6), at(62, 250, saved, 1.35),
    ...Array.from({ length: 8 }, (_, q) => step(q + 1, thread(run(q === 0 ? -0.62 : q - 1, q), { w: 4 - q * 0.18, taper: q === 0 ? 0.6 : 0.05 }))),
    step(9, thread([...run(7, 9)], { w: 2.7, taper: 0.5 })),
  ].join('');
  const at2 = (q: number, mark: string, zh: string, en: string): Label => { const [x, y] = place(q); return { x, y, text: t(zh, en), side: 'c', knot: mark, bare: true, facts: [q + 1] }; };
  return {
    id: 'judges-cycle', kind: 'sheet', w: 320, h: 256, whole: true, asks: true, art,
    labels: [
      at2(0, '×', '第一圈开始', 'The first round begins'), at2(1, '8', '八年', 'Eight years'), at2(2, '!', '呼求', 'They cry out'), at2(3, '40', '四十年', 'Forty years'),
      at2(4, '×', '第二圈开始', 'The second round begins'), at2(5, '18', '十八年', 'Eighteen years'), at2(6, '!', '又呼求', 'They cry out again'), at2(7, '80', '八十年', 'Eighty years'),
      { x: place(9)[0], y: place(9)[1], text: t('又一圈', 'again'), side: 'c', knot: '…', bare: true, facts: [9] },
    ],
    walk: t('转动这个圈', 'Turn the circle'),
    title: t('转了一圈又一圈', 'Round and round'),
    lead: t('士师记 2:11–19 说的事像一个圈。这里是第 3 章里的两圈。', 'What Judges 2:11–19 tells is like a circle. Here are two rounds of it from chapter 3.'),
    facts: [
      { name: t('离开神', 'They leave God'), text: t('以色列人忘记耶和华他们的神，去事奉诸巴力和亚舍拉。', 'Israel forgets Yahweh their God and serves the Baals and the Asheroth.'), refs: ['Judges 2:11-12', 'Judges 3:7'], ask: t('开始', 'Begin'), mark: '×' },
      { name: t('服事仇敌八年', 'Eight years under an enemy'), text: t('耶和华把他们交在美索不达米亚王手中。他们服事他八年。', 'Yahweh gives them into the hand of the king of Mesopotamia. They serve him for eight years.'), refs: ['Judges 2:14', 'Judges 3:8'], ask: t('后来呢？', 'And then?'), mark: '8' },
      { name: t('呼求', 'They cry out'), text: t('以色列人呼求耶和华。耶和华兴起俄陀聂来救他们。', 'Israel cries to Yahweh. He raises up Othniel to save them.'), refs: ['Judges 2:16', 'Judges 3:9'], ask: t('后来呢？', 'And then?'), mark: '!' },
      { name: t('太平四十年', 'Forty years of rest'), text: t('耶和华把那王交在俄陀聂手中。国中太平四十年。后来俄陀聂死了。', 'Yahweh delivers the king into Othniel’s hand. The land has rest for forty years. Then Othniel dies.'), refs: ['Judges 3:10-11'], ask: t('后来呢？', 'And then?'), mark: '40' },
      { name: t('又离开神', 'They leave God again'), text: t('以色列人又行耶和华眼中看为恶的事。', 'Israel again does what is evil in Yahweh’s sight.'), refs: ['Judges 3:12'], ask: t('再转一圈', 'Again'), mark: '×' },
      { name: t('服事仇敌十八年', 'Eighteen years under an enemy'), text: t('耶和华使摩押王伊矶伦强盛，他攻打以色列人。他们服事他十八年。', 'Yahweh strengthens Eglon king of Moab, and he strikes Israel. They serve him for eighteen years.'), refs: ['Judges 3:12-14'], ask: t('后来呢？', 'And then?'), mark: '18' },
      { name: t('又呼求', 'They cry out again'), text: t('以色列人呼求耶和华。耶和华兴起以笏来救他们，他是左手便利的。', 'Israel cries to Yahweh. He raises up Ehud to save them, a left-handed man.'), refs: ['Judges 3:15'], ask: t('后来呢？', 'And then?'), mark: '!' },
      { name: t('太平八十年', 'Eighty years of rest'), text: t('摩押被以色列人制伏了。国中太平八十年。', 'Moab is brought under the hand of Israel. The land has rest for eighty years.'), refs: ['Judges 3:30'], ask: t('后来呢？', 'And then?'), mark: '80' },
      { name: t('士师死后', 'When the judge is dead'), text: t('以笏死后，以色列人又行恶。每逢士师死后，他们比列祖更坏。', 'Ehud dies, and Israel does evil again. When a judge is dead, they do worse than their fathers.'), refs: ['Judges 4:1', 'Judges 2:19'], ask: t('后来呢？', 'And then?'), mark: '…' },
    ],
  };
}

export const acts2 = (): Figure[] => [plagues(), feasts(), donkey(), jericho(), judges()];

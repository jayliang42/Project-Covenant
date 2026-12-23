// What both files of opening pictures share: the two sizes and the small helpers around the pen.
import { curve, dot, ink as penInk, nib, thread as penThread, wash, type P } from './pen.ts';

export interface Opening { /** the verses the picture is taken from */ ref: string; wide: string; tall: string }
export const WIDE = { w: 390, h: 300 };
export const TALL = { w: 450, h: 700 };

// ---------- small helpers ----------
export const n1 = (v: number) => String(Math.round(v * 10) / 10);
export const shape = (cls: string, pts: P[], smooth = true, step = 3) => `<path class="${cls}" d="M${(smooth ? curve(pts, true, step) : pts).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"/>`;
/** Many short strokes in one path, which keeps the page small. */
export const strokes = (all: P[][], w: number, cls = 'ink') => `<path class="${cls}" d="${all.map((s) => nib(s, { w, step: 7 })).join('')}"/>`;
export const move = (pts: P[], x: number, y: number, sx = 1, sy = Math.abs(sx)): P[] => pts.map(([a, b]) => [x + a * sx, y + b * sy]);
/** A sharp corner in a pen line. */
export const corner = (x: number, y: number): P[] => [[x, y], [x + 0.01, y]];
/** The same uneven numbers on every build. */
export const rnd = (n: number) => { const s = Math.sin(n * 91.7 + 4.1) * 24634.6345; return s - Math.floor(s); };
/** An uneven run of points from left to right. */
export const rough = (x0: number, x1: number, y: number, by: number, gap: number, seed = 1): P[] => Array.from({ length: Math.ceil((x1 - x0) / gap) + 1 }, (_, i): P => [x0 + ((x1 - x0) * i) / Math.ceil((x1 - x0) / gap), y + (rnd(i + seed) - 0.5) * 2 * by]);
/** Colour from a line along the top down to a hand-cut lower edge. */
export const field = (cls: string, top: P[], bottom: number, seed = 3) => shape(`wash ${cls}`, [...curve(top, false, 6), ...curve(rough(top[0][0], top[top.length - 1][0], bottom, 3.5, 46, seed).reverse(), false, 8)], false);
/** A head. A large one needs more points than a dot to be round. */
export const head = (x: number, y: number, r: number) => (r < 4.6 ? dot(x, y, r) : shape('ink', Array.from({ length: 9 }, (_, i): P => { const a = (i / 9) * Math.PI * 2; const k = r * (0.97 + rnd(i) * 0.07); return [x + Math.cos(a) * k, y + Math.sin(a) * k * 1.04]; })));
/** A person: a robe and a head, h units high, standing on (x, y). */
export const person = (x: number, y: number, h: number, lean = 0) => {
  const s = h / 24;
  return shape('ink', move([[-4.6, 0], [-4, -8], [-3 + lean * 0.7, -15.4], [lean, -17.6], [3 + lean * 0.7, -15.4], [4, -8], [4.8, 0], [0, 0.8]], x, y, s), true, 2) + head(x + lean * 1.25 * s, y - 20.8 * s, 3 * s);
};
/** A shape in full ink. */
export const blot = (pts: P[], smooth = true, step = 2) => shape('ink', pts, smooth, step);
/** An arm or a stick on a person of h units who stands on (x, y); the points are on the 24-unit person. */
export const arm = (x: number, y: number, h: number, pts: P[], w = 1.9) => `<path class="ink" d="${nib(move(pts, x, y, h / 24), { w: w * Math.sqrt(h / 24) })}"/>`;
/** Many people far away, each only a body and a head, in one short path. */
export const crowd = (all: [number, number, number][]) => `<path class="ink" d="${all.map(([x, y, h]) => { const r = n1(Math.max(0.6, h * 0.14)); return `M${n1(x - h * 0.19)} ${n1(y)}h${n1(h * 0.38)}q${n1(h * -0.02)} ${n1(h * -0.6)} ${n1(h * -0.19)} ${n1(h * -0.72)}q${n1(h * -0.17)} ${n1(h * 0.12)} ${n1(h * -0.19)} ${n1(h * 0.72)}zM${n1(x - Number(r))} ${n1(y - h * 0.84)}a${r} ${r} 0 1 0 ${n1(Number(r) * 2)} 0a${r} ${r} 0 1 0 ${n1(Number(r) * -2)} 0z`; }).join('')}"/>`;

// A long line needs fewer points than a short one. This keeps the pages small.
const span = (pts: P[]) => pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
export const ink = (pts: P[], o: NonNullable<Parameters<typeof penInk>[1]> = {}) => penInk(pts, { step: span(pts) > 150 ? 8 : 4, ...(typeof o === 'number' ? { w: o } : o) });
export const thread: typeof penThread = (pts, o = {}) => penThread(pts, { step: span(pts) > 260 ? 6 : 3, ...o });
export const turn = (pts: P[], deg: number): P[] => { const a = (deg * Math.PI) / 180; return pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); };
export const ring = (x: number, y: number, rx: number, ry: number, n = 12): P[] => Array.from({ length: n }, (_, i): P => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry]);
/** Straight edges with sharp corners, as one closed pen line. */
export const edges = (pts: P[], w: number) => ink([...pts, pts[0]].flatMap(([x, y]) => corner(x, y)), { w, step: 9, taper: 0.1 });

/** An open pen line with sharp corners. */
export const line = (pts: P[], w: number) => ink(pts.flatMap(([x, y]) => corner(x, y)), { w, step: 9, taper: 0.1 });
export const moon = (x: number, y: number, r: number) => `<g class="salt">${shape('wash paper', ring(x, y, r, r))}</g>`;
/** A donkey that faces right, about 120 units high at s = 1, with its feet on (x, y). It walks, or it stands still with nearly upright front legs. */
export const beast = (x: number, y: number, s: number, still = false) => {
  const put = (pts: P[]) => move(pts, x, y, s);
  const body = put([[62, -72], [59, -64], [52, -66], [44, -74], [37, -72], [32, -58], [27, -42], [16, -31], [-4, -28], [-24, -31], [-38, -36], [-45, -48], [-40, -60], [-28, -65], [-8, -61], [10, -61], [20, -70], [27, -84], [35, -93], [45, -92], [54, -82]]);
  const legs: P[][] = [[[-36, -40], [-30, -24], [-33, -13], [-26, 0]], [[-26, -36], [-18, -22], [-20, -12], [-13, 1]], ...(still ? [[[13, -36], [15, -19], [15, 1]], [[25, -42], [26.6, -21], [28, 0]]] as P[][] : [[[17, -36], [27, -19], [37, 1]], [[25, -42], [37, -22], [48, 0]]] as P[][])];
  const limb = (l: P[]) => { const wide = [6, 4.2, 3.2, 3]; const o = put([...l.map(([a, b], i): P => [a - wide[i + 4 - l.length], b]), ...l.map(([a, b], i): P => [a + wide[i + 4 - l.length], b]).reverse()]); return shape('wash paper', o, true, 4) + shape('wash shade', o, true, 4) + ink(o, { w: 1.6 * Math.sqrt(s), closed: true }); };
  const ear = (a: number, b: number, deg: number) => { const o = put(turn([[0, 0], [-5, -11], [-3, -24], [1, -30], [5, -22], [5, -9]], deg).map(([u, v]): P => [u + a, v + b])); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6 * Math.sqrt(s), closed: true }); };
  return ear(40, -91, 16) + legs.map(limb).join('') + shape('wash paper', body) + wash('shade', body, true, [1.4, 1]) + ink(body, { w: 1.9 * Math.sqrt(s), closed: true }) + ear(34, -90, -8)
    + dot(...put([[47, -84]])[0], 1.9 * s) + strokes([[[21, -72], [15, -77]], [[24, -79], [18, -85]], [[17, -66], [10, -70]], [[-43, -56], [-53, -46], [-52, -30]], [[-53, -31], [-56, -24]], [[-52, -31], [-50, -23]]].map((l) => put(l as P[])), 1.7 * Math.sqrt(s))
    + ink(put([[-22, -65], [-16, -52], [0, -50], [8, -61]]), 1.5);
};
/** Someone who runs to the right (dir 1) or to the left. */
export const runner = (x: number, y: number, h: number, dir: 1 | -1) => blot(move([[-3.6, -7], [-1.6, -15], [1.6, -17.4], [4, -14.6], [3.6, -8], [7.4, -5], [6.4, 0.4], [4.6, 0], [4.6, -3.6], [0.4, -5.4], [-3.4, -2], [-8.6, -1.6], [-8.8, -3.4], [-5, -4.2]], x, y, (dir * h) / 24, h / 24)) + head(x + (dir * 3.4 * h) / 24, y - (20.4 * h) / 24, (3 * h) / 24) + arm(x, y, h, [[dir * 2.4, -14], [dir * 6.4, -11.4], [dir * 9, -14]], 1.7) + arm(x, y, h, [[dir * 0.6, -14], [dir * -4, -12], [dir * -5.4, -8.6]], 1.7);
/** Someone who bows with the face to the ground, and faces right (dir 1) or left. */
export const bows = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, dir * s, s); return blot(put([[-13, 0], [-13.4, -5], [-10.4, -11], [-5, -12.8], [1, -10], [5.4, -5.6], [5, -3], [0, -3.6], [-3, -2.4], [-2, 0]])) + head(x + dir * 8.6 * s, y - 4.4 * s, 3 * s) + ink(put([[3, -5.4], [7, -0.8], [14.4, -0.4]]), { w: 2.1 * Math.sqrt(s) }); };
/** Someone who sits on a block (dir 1: faces right). */
export const waits = (x: number, y: number, h: number, dir: 1 | -1 = 1) => { const s = h / 24; const seat = move([[-9, 0], [-9, -6], [7, -6], [7, 0]], x, y, dir * s, s); return shape('wash ochre', seat, false) + edges(seat, 1.5) + blot(move([[-6, -5], [-6, -13], [-3, -18.6], [1, -18.6], [3.6, -13], [4.6, -9.4], [9.6, -8.6], [10.6, 0], [6.4, 0], [5.6, -4.6]], x, y, dir * s, s)) + head(x - 0.6 * s * dir, y - 22 * s, 3 * s); };
/** A walled town far away, in full ink, about 60 wide. */
export const town = (x: number, y: number, s: number) => blot(move([[-30, 0], [-30, -11], [-22, -11], [-22, -19], [-12, -19], [-12, -12], [0, -12], [0, -24], [9, -24], [9, -13], [20, -13], [20, -9], [30, -9], [30, 0]], x, y, s), false);
/** Tufts of grass. */
export const tufts = (all: [number, number][], s: number) => strokes(all.flatMap(([x, y]): P[][] => [[[x, y], [x - 3 * s, y - 8 * s]], [[x + 2 * s, y], [x + 2.4 * s, y - 11 * s]], [[x + 4 * s, y], [x + 8 * s, y - 7 * s]]]), 1.4);
/** A box from its lower left corner. */
export const box = (x: number, y: number, a: number, b: number): P[] => [[x, y], [x + 0.6, y - b], [x + a, y - b - 0.8], [x + a, y]];
/** A wall or a block: paper under the colour, so that no line shows through. */
export const slab = (o: P[], cls: string, w = 1.9) => shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + edges(o, w);
/** A plain crown on a person of h units who stands on (x, y). */
export const crown = (x: number, y: number, h: number) => { const o = move([[-3.2, -22.6], [-3.8, -27], [-1.6, -24.8], [0, -28], [1.6, -24.8], [3.8, -27], [3.2, -22.6]], x, y, h / 24); return shape('wash paper', o, false) + shape('wash ochre', o, false) + edges(o, 1.5); };
/** A jar about 60 units high at s = 1, turned by `deg` round its foot. */
export const pot = (x: number, y: number, s: number, cls = 'ochre', deg = 0) => { const put = (pts: P[]) => move(turn(pts, deg), x, y, s); const o = put([[-9, 0], [-17, -12], [-20, -28], [-13, -44], [-8, -50], [-9, -58], [9, -58], [8, -50], [13, -44], [20, -28], [17, -12], [9, 0]]); return shape('wash paper', o) + shape(`wash ${cls}`, o) + ink(o, { w: 2 * Math.sqrt(s), closed: true }) + ink(put([[-15.4, -36], [0, -33.6], [15.4, -36]]), 1.3); };
/** A floor line over the whole width. */
export const floorLine = (y: number, w = 1.6) => ink([[-150, y], [200, y + 0.8], [600, y]], w);
/** A person's walking stick, held in front (dir 1: to the right). */
export const staff = (x: number, y: number, h: number, dir: 1 | -1) => arm(x, y, h, [[dir * 6, 0.6], [dir * 6.4, -22]], 1.3) + arm(x, y, h, [[dir * 2.2, -14.4], [dir * 6.2, -13.4]], 1.8);

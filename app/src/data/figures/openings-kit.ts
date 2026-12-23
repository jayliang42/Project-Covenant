// What both files of opening pictures share: the two sizes and the small helpers around the pen.
import { curve, dot, nib, type P } from './pen.ts';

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

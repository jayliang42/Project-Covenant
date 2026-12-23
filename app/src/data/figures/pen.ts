// The pen. Every line in the drawings goes through ink(): a smooth line through a few points,
// drawn as a thin filled shape whose width changes along the way, like a nib on paper.
// The unevenness comes from a fixed formula, so every build draws the same picture.
export type P = [number, number];

const hash = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const noise = (t: number, seed: number) => {
  const i = Math.floor(t);
  const f = t - i;
  const k = f * f * (3 - 2 * f);
  return (hash(i + seed) * (1 - k) + hash(i + 1 + seed) * k) * 2 - 1;
};
const n1 = (v: number) => String(Math.round(v * 10) / 10);
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Points along a smooth line (centripetal Catmull-Rom) through the given points. */
export function curve(pts: P[], closed = false, step = 3): P[] {
  if (pts.length < 3 && !closed) {
    const [a, b] = pts;
    const n = Math.max(2, Math.ceil(dist(a, b) / step));
    return Array.from({ length: n + 1 }, (_, i): P => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]);
  }
  const at = (i: number): P => {
    if (closed) return pts[(i + pts.length) % pts.length];
    if (i < 0) return [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]];
    const m = pts.length - 1;
    if (i > m) return [2 * pts[m][0] - pts[m - 1][0], 2 * pts[m][1] - pts[m - 1][1]];
    return pts[i];
  };
  const out: P[] = [];
  const segments = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < segments; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = (p: P, q: P) => Math.max(1e-4, Math.sqrt(dist(p, q)));
    const [t1, t2, t3] = [k(a, b), k(a, b) + k(b, c), k(a, b) + k(b, c) + k(c, d)];
    const mix = (p: P, q: P, u: number, v: number, t: number): P => [((v - t) * p[0] + (t - u) * q[0]) / (v - u), ((v - t) * p[1] + (t - u) * q[1]) / (v - u)];
    const n = Math.max(1, Math.ceil(dist(b, c) / step));
    for (let j = 0; j < n; j++) {
      const t = t1 + ((t2 - t1) * j) / n;
      const a1 = mix(a, b, 0, t1, t), a2 = mix(b, c, t1, t2, t), a3 = mix(c, d, t2, t3, t);
      out.push(mix(mix(a1, a2, 0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t));
    }
  }
  if (!closed) out.push(at(pts.length - 1));
  return out;
}

interface Nib { w?: number; closed?: boolean; /** 0 keeps the ends full, 1 runs them out to a point */ taper?: number; step?: number }
/** The outline of a pen line, as an SVG path. */
export function nib(pts: P[], { w = 1.5, closed = false, taper = 0.55, step = 3 }: Nib = {}): string {
  let line = curve(pts, closed, step);
  // A hand closes a shape by running a little past where it began.
  if (closed) line = [...line, ...line.slice(0, 3)];
  const seed = Math.round((pts[0][0] * 3.1 + pts[0][1] * 7.7 + pts.length) * 10) / 10;
  let run = 0;
  const total = line.reduce((s, p, i) => (i ? s + dist(p, line[i - 1]) : 0), 0) || 1;
  const left: P[] = [];
  const right: P[] = [];
  line.forEach((p, i) => {
    if (i) run += dist(p, line[i - 1]);
    const a = line[Math.max(0, i - 1)];
    const b = line[Math.min(line.length - 1, i + 1)];
    const len = dist(a, b) || 1;
    const nx = -(b[1] - a[1]) / len;
    const ny = (b[0] - a[0]) / len;
    const end = Math.min(1, Math.min(run, total - run) / Math.min(14, total / 3));
    const half = (w / 2) * (1 - taper * (1 - end)) * (1 + 0.24 * noise(run / 11, seed));
    const sway = noise(run / 17, seed + 40) * Math.min(0.55, w * 0.3);
    left.push([p[0] + nx * (half + sway), p[1] + ny * (half + sway)]);
    right.push([p[0] - nx * (half - sway), p[1] - ny * (half - sway)]);
  });
  return 'M' + [...left, ...right.reverse()].map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L') + 'Z';
}

const path = (cls: string, d: string) => `<path class="${cls}" d="${d}"/>`;
/** A line in dark ink. */
export const ink = (pts: P[], o: Nib | number = {}) => path('ink', nib(pts, typeof o === 'number' ? { w: o } : o));
/** The red thread: the road, the family line or the run of the story. There is one in every drawing. */
export const thread = (pts: P[], o: Nib = {}) => path('thread', nib(pts, { w: 3.4, taper: 0.3, ...o }));
/** The thread sewn in stitches, for a road out when the solid thread is the road home. */
export const stitches = (pts: P[], w = 3, on = 8, off = 5) => {
  const line = curve(pts, false, 1.5);
  const out: string[] = [];
  let part: P[] = [line[0]];
  let run = 0;
  for (let i = 1; i < line.length; i++) {
    const before = run % (on + off) < on;
    run += dist(line[i], line[i - 1]);
    if (before) part.push(line[i]);
    if (before && run % (on + off) >= on) { if (part.length > 2) out.push(nib([part[0], part[part.length >> 1], part[part.length - 1]], { w, taper: 0.45 })); part = []; }
    if (!before) part = [line[i]];
  }
  return path('thread', out.join(''));
};
/** A flat patch of colour, printed a touch off the line as in a two-colour print. */
export const wash = (cls: 'ochre' | 'water' | 'shade' | 'paper' | 'red', pts: P[], smooth = true, off: P = [1.6, 1.3]) =>
  path(`wash ${cls}`, 'M' + (smooth ? curve(pts, true, 4) : pts).map(([x, y]) => `${n1(x + off[0])} ${n1(y + off[1])}`).join('L') + 'Z');
export const dot = (x: number, y: number, r: number, cls = 'ink') => path(cls, 'M' + curve([[x - r, y], [x, y - r * 1.05], [x + r * 1.04, y], [x, y + r]], true, Math.max(0.8, r / 3)).map((p) => `${n1(p[0])} ${n1(p[1])}`).join('L') + 'Z');
export const at = (x: number, y: number, art: string, s = 1) => `<g transform="translate(${n1(x)} ${n1(y)})${s === 1 ? '' : ` scale(${s})`}">${art}</g>`;
/** Marks the art that belongs to one fact, so that the page can bring it forward. */
export const step = (n: number, art: string) => `<g data-step="${n}">${art}</g>`;
/** A small open arrowhead lying on a line, at the given share of its length. */
export const arrow = (pts: P[], share = 0.55, size = 8) => {
  const line = curve(pts, false, 2);
  const i = Math.max(1, Math.min(line.length - 2, Math.round(line.length * share)));
  const [a, p, b] = [line[i - 1], line[i], line[i + 1]];
  const t = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const back = (turn: number): P => [p[0] - Math.cos(t + turn) * size, p[1] - Math.sin(t + turn) * size];
  return path('thread', nib([back(0.6), p], { w: 2.9, taper: 0.3 }) + nib([p, back(-0.6)], { w: 2.9, taper: 0.3 }));
};

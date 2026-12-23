// Small tools and small people for the drawings in acts2.ts and acts3.ts.
import { curve, dot, ink, type P } from './pen.ts';

export const n1 = (v: number) => String(Math.round(v * 10) / 10);
export const RAD = Math.PI / 180;
/** A flat shape in ink or in red, with soft corners. */
export const solid = (pts: P[], cls = 'ink') => `<path class="${cls}" d="M${curve(pts, true, 2).map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z"/>`;
/** Straight sides with sharp corners, drawn with the pen. */
export const edges = (pts: P[], w = 1.4) => ink(pts.flatMap((p, i): P[] => (i && i < pts.length - 1 ? [p, [p[0] + 0.01, p[1] + 0.01]] : [p])), { w, step: 4 });
export const flip = (art: string) => `<g transform="scale(-1 1)">${art}</g>`;
export const turn = (deg: number, art: string) => `<g transform="rotate(${n1(deg)})">${art}</g>`;
/** Things drawn many times are drawn once and pointed at. The style sheet of Figure.astro does not reach
 * into such a copy, so its colours are written on it; they still follow the light and the dark theme. */
const PAINT: Record<string, string> = {
  ink: 'fill:var(--fig-ink)', thread: 'fill:var(--fig-thread)', door: 'fill:#1b1713;stroke:var(--fig-ink)',
  'wash ochre': 'fill:var(--fig-ochre)', 'wash shade': 'fill:var(--fig-shade)', 'wash paper': 'fill:var(--surface)', 'wash water': 'fill:var(--fig-sea)',
};
export const store = (id: string, art: string) => `<g id="${id}">${art.replace(/class="([^"]+)"/g, (_, cls: string) => {
  if (!PAINT[cls]) throw new Error(`No colour for "${cls}" in a stored drawing`);
  return `style="${PAINT[cls]}"`;
})}</g>`;
export const again = (id: string, x: number, y: number, s = 1, mirror = false) => `<use href="#${id}" transform="translate(${n1(x)} ${n1(y)})${mirror || s !== 1 ? ` scale(${mirror ? -s : s} ${s})` : ''}"/>`;
/** Points on an oval. The angle starts at the right and runs with the clock. */
export const oval = (cx: number, cy: number, rx: number, ry: number, from: number, to: number, n = 14): P[] => Array.from({ length: n }, (_, i): P => { const a = (from + ((to - from) * i) / (n - 1)) * RAD; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
/** The same scatter in every build. */
export const spread = (n: number, x0: number, y0: number, w: number, h: number): P[] => {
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
export const BODY: P[] = [[-4.6, 0], [-4, -8], [-3, -15.4], [0, -17.6], [3, -15.4], [4, -8], [4.8, 0], [0, 0.8]];
export const person = () => solid(BODY) + dot(0, -20.8, 3);
/** With both arms up. */
export const calling = () => person() + ink([[-2.4, -14.6], [-6.4, -19], [-7.4, -25]], { w: 1.9, taper: 0.2 }) + ink([[2.4, -14.6], [6.4, -19], [7.4, -25]], { w: 1.9, taper: 0.2 });
/** Facing right, with something long over the shoulder or held up. */
export const armed = () => person() + ink([[2, -12], [6.4, -12.6]], 1.8) + ink([[6.6, 0], [6.4, -30]], { w: 1.2, taper: 0.1 }) + solid([[6.4, -35], [8.2, -30], [6.4, -28.4], [4.6, -30]]);
/** Down on the ground with the face to the earth, the head to the right. */
export const bowed = () => solid([[-15, 0], [-14.4, -7], [-8, -11.6], [1, -8.6], [9, -3.4], [11, 0], [0, 0.8]]) + dot(13, -3, 3) + ink([[9, -2], [16, -0.6], [21, 0]], { w: 1.9, taper: 0.2 });
/** Walking right, blowing a ram’s horn. */
export const horn = () => person() + ink([[2, -14], [7, -17], [8.4, -19.6]], 1.7) + solid([[2.6, -20.4], [8, -21], [13, -24.6], [16.4, -30], [18.4, -26], [14.6, -20.6], [8.6, -18.8]], 'wash ochre') + ink([[2.8, -20.6], [9, -21], [13.4, -24.6], [16, -30], [18.6, -26.6], [14.8, -20.6], [8.6, -18.6], [2.8, -20]], { w: 1.1, taper: 0.2 });

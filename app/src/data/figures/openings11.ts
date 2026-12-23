// The opening pictures for the first lessons (what the Bible is) and for the church in Acts 1-11.
// The rules are at the top of openings.ts.
import { curve, dot, type P } from './pen.ts';
import { arm, blot, box, edges, field, floorLine, head, ink, move, n1, person, ring, rnd, runner, shape, slab, staff, strokes, thread, tufts, type Opening } from './openings-kit.ts';

export type Who = [number, number, number];
export const salt = (art: string) => `<g class="salt">${art}</g>`;
/** Straight strokes with hardly any points. */
export const bars = (all: [P, P][], w: number) => `<path class="ink" d="${all.map(([p, q], i) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const [a, b] = [((q[0] - p[0]) / l) * w * 0.5, ((q[1] - p[1]) / l) * w * 0.5]; const [u, v] = [0.8 + rnd(i) * 0.5, 0.8 + rnd(i + 9) * 0.5]; return `M${[[p[0] - a - b * u, p[1] - b + a * u], [q[0] + a - b * v, q[1] + b + a * v], [q[0] + a + b * v, q[1] + b - a * v], [p[0] - a + b * u, p[1] - b - a * u]].map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`; }).join('')}"/>`;
/** The outlines of upright rectangles, each as an outer and an inner edge. */
const frames = (all: P[][], w: number) => `<path class="ink" d="${all.map((o, i) => { const [x0, x1] = [Math.min(...o.map((p) => p[0])), Math.max(...o.map((p) => p[0]))]; const [y0, y1] = [Math.min(...o.map((p) => p[1])), Math.max(...o.map((p) => p[1]))]; const h = w / 2; const j = (n: number) => (rnd(i * 8 + n) - 0.5) * w * 0.5; const at = (l: P[]) => `M${l.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`; return at([[x0 - h + j(1), y0 - h], [x1 + h, y0 - h + j(2)], [x1 + h + j(3), y1 + h], [x0 - h, y1 + h]]) + at([[x0 + h, y0 + h + j(4)], [x0 + h + j(5), y1 - h], [x1 - h, y1 - h], [x1 - h + j(6), y0 + h]]); }).join('')}"/>`;
/** Several straight shapes of one colour in one path. */
const tiles = (cls: string, all: P[][]) => (all.length ? `<path class="wash ${cls}" d="${all.map((o) => `M${o.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`).join('')}"/>` : '');
/** Straight blocks that do not overlap, each with its colour, and all their outlines in one path. */
export const blocks = (all: [P[], string][], w: number) => tiles('paper', all.map(([o]) => o)) + [...new Set(all.map(([, c]) => c))].map((c) => tiles(c, all.filter(([, d]) => d === c).map(([o]) => o))).join('') + frames(all.map(([o]) => o), w);
/** A person with a cloth over the head. */
const veiled = (x: number, y: number, h: number, lean = 0) => person(x, y, h, lean) + blot(move([[-4.6, -9], [-4.2, -17], [-3.2, -22.4], [0, -24.8], [3.2, -22.4], [4.2, -17], [4.6, -9]], x, y, h / 24));
/** A person in a robe with a colour, so that people who stand close together stay apart. */
export const robed = (x: number, y: number, h: number, cls: string, veil = false) => { const s = h / 24; const o = move([[-4.8, 0], [-4.3, -8], [-3.4, -15], [0, -17.6], [3.4, -15], [4.3, -8], [5, 0]], x, y, s); return shape('wash paper', o, true, 6) + shape(`wash ${cls}`, o, true, 6) + ink(o, { w: 1.3 * Math.sqrt(s), closed: true, step: 9 }) + (veil ? blot(move([[-3.8, -13.6], [-3.5, -21], [0, -24.4], [3.5, -21], [3.8, -13.6], [0, -15]], x, y, s), true, 4) : head(x, y - 20.4 * s, 3 * s)); };
const cloths = ['water', 'ink', 'shade', 'ochre', 'ink', 'deeper'];
export const people = (all: Who[], women = true) => all.map(([x, y, h], i) => { const c = cloths[i % 6]; const veil = women && (i % 3 === 1 || i % 6 === 5); return c !== 'ink' ? robed(x, y, h, c, veil) : veil ? veiled(x, y, h) : person(x, y, h, rnd(i) - 0.5); }).join('');
/** Three small houses far away, each on its own. */
export const hamlet = (x: number, y: number, s: number) => {
  const all = ([[-29, 0, 16, 15], [-8, 1, 15, 24], [12, -1, 18, 14]] as const).map(([a, b, c, d]): P[] => move([[a, b], [a, b - d], [a + c, b - d], [a + c, b]], x, y, s));
  return blocks(all.map((o, i): [P[], string] => [o, i === 1 ? 'glow' : 'paper']), 1.3) + `<path class="ink" d="${all.map(([[a, b], [, t], [c]]) => `M${n1(a + (c - a) * 0.36)} ${n1(b)}V${n1(b + (t - b) * 0.5)}H${n1(a + (c - a) * 0.68)}V${n1(b)}Z`).join('')}"/>`;
};
/** Short dashes that stand for writing: rows of [x, y, length]. */
const writing = (rows: Who[], k: number) => strokes(rows.flatMap(([x, y, l], r) => { const out: P[][] = []; let u = 0; let i = r * 5; while (u < l - 3 * k) { const a = Math.min(l - u, (6 + rnd(i) * 9) * k); out.push([[x + u, y], [x + u + a, y + (rnd(i + 2) - 0.5) * k]]); u += a + 4 * k; i++; } return out; }), 1.7 * Math.sqrt(k));
/** Hills one behind the other: colour, top line, lower edge. */
export const land = (all: [string, P[]][], bottom: number) => all.map(([cls, top]) => shape('wash paper', [...curve(top, false, 16), [600, bottom - 12], [-150, bottom - 12]], false) + field(cls, top, bottom, 5) + ink(top, { w: 1.6, step: 12 })).join('');

// ---------- Lesson 1: many books on two shelves, and one thread through all of them ----------
const shelves = (): Opening => {
  const cover = ['ochre', 'water', 'shade', 'deeper', 'glow', 'deep', 'ochre', 'shade'];
  const draw = (L: number, R: number, top: number, bottom: number, rows: [number, number, number][], wide: [number, number], reader: Who, gap: [number, number], held: P[], start: P[], turnAt: number, k: number, w: number) => {
    const spines = rows.flatMap(([base, lo, hi], r) => { const out: [P[], string][] = []; let x = L; let i = r * 50; while (x < R) { const a = wide[0] + rnd(i) * (wide[1] - wide[0]); const b = lo + rnd(i + 7) * (hi - lo); if (!(r === 1 && x + a > gap[0] && x < gap[1])) out.push([[[x, base], [x, base - b], [x + a, base - b], [x + a, base]], cover[Math.floor(rnd(i + 3) * 8)]]); x += a; i++; } return out; });
    const boards = rows.map(([base]): P[] => [[L, base], [R, base], [R, base + 9 * k], [L, base + 9 * k]]);
    const bands = spines.filter((_, i) => i % 3 !== 1).flatMap(([[[x, y], , [q, t]]]): [P, P][] => [[[x, t + (y - t) * 0.14], [q, t + (y - t) * 0.14]], [[x, t + (y - t) * 0.2], [q, t + (y - t) * 0.2]]]);
    const [[b1, l1], [b2, l2]] = rows; const y1 = b1 - l1 * 0.42; const y2 = b2 - l2 * 0.42;
    const run = (y: number, from: number, to: number): P[] => Array.from({ length: 9 }, (_, i): P => [from + ((to - from) * i) / 8, y + (i % 2 ? 1 : -1) * 2.4 * k]);
    return [shape('wash glow', [[L, top], [R, top], [R, bottom - 30 * k], [L, bottom - 30 * k]], false), blocks(spines, 1.5 * Math.sqrt(k)), bars(bands, 1), ...boards.map((o) => slab(o, 'ochre', 1.8)), field('shade', [[L, b2 + 26 * k], [R, b2 + 26 * k]], bottom, 5), floorLine(b2 + 26 * k),
      thread([...run(y1, L, turnAt - 34 * k), [turnAt, (y1 * 3 + y2) / 4], [turnAt, (y1 + y2 * 3) / 4], ...run(y2, turnAt - 34 * k, gap[1] + 10 * k), ...start], { w, taper: 0.08, step: 7 }),
      person(...reader, 0.2), arm(...reader, [[2.4, -14.6], [5.4, -13], [8.4, -14.6]], 2), slab(held, 'water', 1.9), arm(...reader, [[-2.6, -14.2], [-4.6, -10.4], [-2.2, -8.2]], 1.9)].join('');
  };
  return {
    ref: 'Luke 1:1-4',
    wide: draw(-130, 520, -60, 289, [[112, 62, 90], [226, 58, 86]], [11, 23], [92, 280, 118], [122, 146], [[126, 212], [131, 180], [154, 184], [149, 216]], [[162, 202], [151, 205]], 372, 1, 3.8),
    tall: draw(-150, 600, -150, 689, [[266, 142, 206], [540, 136, 200]], [19, 38], [118, 668, 250], [172, 238], [[190, 536], [200, 462], [248, 472], [238, 546]], [[246, 503], [228, 500], [218, 506]], 426, 1.6, 5.4),
  };
};

// ---------- Lesson 2: one thread, four cloths: a road, a song of the rivers, sayings in pairs of lines, a letter ----------
const kinds = (): Opening => {
  const draw = (cx: number, cy: number, L: number, R: number, top: number, bottom: number, walkers: Who[], peaks: P[], letter: Who, rows: { story: Who[]; poem: Who[]; pairs: Who[] }, path: P[], k: number, w: number) => {
    const q = (a: number, b: number, c: number, d: number): P[] => [[a, b], [c, b], [c, d], [a, d]];
    const [lx, ly, ls] = letter; const put = (pts: P[]) => move(pts, lx, ly, ls); const page = put([[-42, 0], [42, 0], [44, 50], [38, 55], [-38, 55], [-44, 50]]); const roll = put([[-46, -11], [46, -11], [46, 11], [-46, 11]]);
    return [shape('wash ochre', q(L, top, cx, cy), false), shape('wash water', q(cx, top, R, cy), false), field('glow', [[L, cy], [cx, cy]], bottom, 3), field('shade', [[cx, cy], [R, cy]], bottom, 8), ink([[L, cy], [cx, cy + 1], [R, cy]], 1.8), ink([[cx, top], [cx + 1, cy], [cx, bottom - 4]], 1.8),
      ink([[L, peaks[0][1] - 4 * k], [L * 0.4, peaks[1][1] + 6 * k], [cx * 0.4, peaks[0][1]], [cx * 0.75, peaks[1][1] + 8 * k], [cx, peaks[0][1] - 5 * k]], 1.5), ...['paper', 'deeper'].map((c) => shape(`wash ${c}`, [...curve(peaks, false, 9), [R, cy], [cx, cy]], false)), ink(peaks, 1.7),
      writing(rows.story, k), writing(rows.poem, k), writing(rows.pairs, k), slab(page, 'paper', 1.7 * Math.sqrt(k)), writing([[-32, 21, 62], [-32, 31, 54], [-32, 41, 60]].map(([a, b, l]): Who => { const [[x, y]] = put([[a, b]]); return [x, y, l * ls]; }), k), slab(roll, 'paper', 1.8 * Math.sqrt(k)), ...[-46, 46].map((x) => { const o = put(ring(x, 0, 5, 11, 10)); return shape('wash paper', o) + ink(o, { w: 1.7 * Math.sqrt(k), closed: true }) + ink(put([[x - 1.6, 3], [x + 2, 0], [x - 0.6, -4]]), 1.2); }),
      thread(path, { w, taper: 0.1, step: 5 }), ...walkers.map(([x, y, h]) => person(x, y, h, 0.3) + staff(x, y, h, 1))].join('');
  };
  return {
    ref: 'Psalm 98:8; Proverbs 15:1; 2 Timothy 4:13',
    wide: draw(195, 146, -130, 520, -60, 289, [[62, 108, 46], [100, 100, 40]], [[195, 74], [232, 34], [262, 66], [300, 22], [340, 64], [376, 36], [420, 70], [520, 40]], [292, 192, 1.24], { story: [[22, 16, 86], [22, 26, 74], [22, 36, 82]], poem: [[212, 127, 58], [226, 136, 40]], pairs: [[26, 180, 50], [106, 180, 50], [26, 202, 44], [106, 202, 54], [26, 224, 52], [106, 224, 42], [26, 246, 46], [106, 246, 50]] },
      [[-130, 132], [-20, 124], [40, 116], [84, 108], [130, 96], [168, 104], [196, 112], [216, 100], [236, 114], [256, 100], [276, 114], [296, 100], [316, 114], [336, 100], [354, 118], [342, 146], [312, 166], [298, 178], [300, 194], [298, 208], [286, 208], [284, 194], [284, 178], [262, 164], [220, 160], [170, 160], [120, 164], [92, 172], [80, 182], [100, 192], [80, 204], [100, 214], [80, 226], [100, 236], [80, 248], [92, 260]], 1, 3.6),
    tall: draw(225, 340, -150, 600, -150, 689, [[76, 262, 92], [150, 240, 78]], [[225, 170], [262, 96], [300, 156], [346, 74], [392, 150], [440, 100], [500, 160], [600, 110]], [338, 470, 1.8], { story: [[26, 44, 150], [26, 62, 126], [26, 80, 142]], poem: [[252, 296, 100], [276, 314, 70]], pairs: [[22, 426, 70], [136, 426, 66], [22, 472, 62], [136, 472, 72], [22, 518, 72], [136, 518, 58], [22, 564, 64], [136, 564, 70], [22, 610, 70], [136, 610, 62]] },
      [[-150, 316], [-20, 300], [40, 282], [100, 266], [160, 244], [200, 246], [226, 262], [248, 238], [270, 264], [292, 238], [314, 264], [336, 238], [358, 264], [380, 238], [408, 270], [402, 330], [372, 390], [348, 432], [350, 470], [348, 494], [328, 494], [326, 470], [326, 432], [300, 390], [250, 374], [190, 374], [130, 384], [102, 410], [126, 440], [102, 468], [126, 494], [102, 522], [126, 548], [102, 576], [126, 600], [106, 634]], 1.6, 5.2),
  };
};

// ---------- Lesson 3: a worn scroll on one side, a new one on the other, and the line goes across through the copyist's pen ----------
const copying = (): Opening => {
  const draw = (table: number, L: number, R: number, bottom: number, man: Who, old: P[], fresh: P[], cols: [number, number][], rows: [number, number, number, number], now: number, across: P[], stop: number, shoulder: P[], pen: P[], roll: number, k: number, w: number) => {
    const [y0, gap, n, amp] = rows; const at = (i: number) => y0 + gap * i;
    const ripple = (x: number, to: number, y: number): P[] => { const m = Math.max(2, Math.round((to - x) / (8 * k))); return Array.from({ length: m + 1 }, (_, i): P => [x + ((to - x) * i) / m, y + (i % 2 ? -amp : amp)]); };
    // A scroll lies open from side to side, with a roll at the left and one at the right.
    const rolls = (o: P[], cls: string) => { const xs = o.map((p) => p[0]); const ys = o.map((p) => p[1]); const [t, u] = [Math.min(...ys), Math.max(...ys)]; return [Math.min(...xs), Math.max(...xs)].map((x) => slab([[x - roll * 0.36, t - 13 * k], [x + roll * 0.36, t - 13 * k], [x + roll * 0.36, u + 13 * k], [x - roll * 0.36, u + 13 * k]], 'ochre', 1.6) + slab([[x - roll, t - 3 * k], [x + roll, t - 3 * k], [x + roll, u + 3 * k], [x - roll, u + 3 * k]], cls, 1.8)).join(''); };
    const column = ([a, b]: [number, number], from: number, to: number): Who[] => Array.from({ length: to - from }, (_, i): Who => [a, at(from + i), (b - a) * (0.84 + rnd(i + a) * 0.16)]);
    return [person(...man, 0), field('ochre', [[L, table], [R, table]], bottom, 5), floorLine(table), shape('wash paper', old, false), shape('wash glow', old, false), edges(old, 1.7), rolls(old, 'shade'), shape('wash paper', fresh, false), edges(fresh, 1.8), rolls(fresh, 'paper'),
      writing([...column(cols[0], 0, n), ...column(cols[1], 0, now), ...column(cols[1], now + 1, n), ...column(cols[2], 0, now)], k),
      thread([...ripple(...cols[1], at(now)), ...across, ...ripple(cols[2][0], stop, at(now))], { w, taper: 0.1, step: 3 }), blot(shoulder), ink(pen, { w: 2.6 * Math.sqrt(k), taper: 0.6 })].join('');
  };
  return {
    ref: 'Isaiah 40:8; Jeremiah 36:4',
    wide: draw(112, -130, 520, 289, [212, 196, 190], [[22, 140], [56, 138], [64, 146], [72, 139], [120, 141], [178, 139], [178, 252], [150, 254], [140, 246], [132, 254], [80, 251], [22, 253]], [[226, 140], [374, 140], [374, 253], [226, 253]], [[36, 92], [108, 162], [242, 298], [312, 360]], [158, 16, 6, 1.6], 1, [[176, 172], [202, 170], [228, 175]], 290, [[222, 66], [240, 72], [262, 94], [284, 120], [300, 140], [300, 149], [291, 149], [268, 132], [246, 116], [230, 112]], [[307, 131], [298, 150], [292, 171]], 6, 1, 3.3),
    tall: draw(306, -150, 600, 689, [214, 452, 392], [[24, 372], [60, 370], [70, 386], [82, 371], [140, 374], [206, 371], [206, 628], [160, 630], [148, 614], [136, 630], [70, 626], [24, 629]], [[246, 372], [428, 372], [428, 628], [246, 628]], [[42, 104], [124, 186], [266, 336], [356, 408]], [404, 29, 8, 2.4], 1, [[208, 430], [228, 424], [250, 433]], 322, [[232, 186], [266, 196], [298, 254], [324, 316], [340, 368], [336, 386], [318, 384], [288, 340], [262, 312], [246, 306]], [[344, 350], [328, 388], [322, 430]], 8, 1.5, 4.6),
  };
};

// ---------- Lesson 4: a verse has an address, as a house has: the street, the house, the window ----------
const address = (): Opening => {
  const wall = ['paper', 'glow', 'shade', 'paper', 'ochre', 'glow'];
  const draw = (L: number, R: number, bottom: number, sky: P[], rows: [number, number, number, number][], wide: [number, number], stairs: [number, number, number][], steps: number, goal: [number, number, number, number], win: [number, number], path: P[], man: Who, k: number, w: number) => {
    const [gx, gy, gw, gh] = goal; const target = box(gx, gy, gw, gh);
    const town1 = rows.map(([base, lo, hi, street], r) => { const cut = stairs.filter(([, , at]) => at === r); const all: [P[], string][] = []; const holes: P[][] = []; const doors: P[][] = []; let x = L; let i = r * 40 + 3; while (x < R) { const a = wide[0] + rnd(i) * (wide[1] - wide[0]); const b = lo + rnd(i + 5) * (hi - lo); const clash = cut.some(([s, t]) => x + a > s && x < t); const near = Math.abs(gy - base) < 2 && x + a > gx && x < gx + gw;
        if (!clash && !near) { all.push([[[x, base], [x, base - b], [x + a, base - b], [x + a, base]], wall[Math.floor(rnd(i + 2) * 6)]]); const [ww, wh] = win; const door = x + a * (0.16 + rnd(i) * 0.1); doors.push([[door, base], [door, base - lo * 0.42], [door + ww * 1.3, base - lo * 0.42], [door + ww * 1.3, base]]); for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) if ((v || u) && rnd(i + u * 3 + v * 7) > 0.42) { const [p, q] = [x + a * (0.2 + u * 0.4), base - lo * (0.24 + v * 0.36)]; holes.push([[p, q], [p, q - wh], [p + ww, q - wh], [p + ww, q]]); } x += a; } else x = near && !clash ? gx + gw : (clash ? cut.find(([s, t]) => x + a > s && x < t)![1] : x + a); i++; }
      return shape('wash paper', [[L, base], [R, base], [R, base + street], [L, base + street]], false) + blocks(all, 1.5 * Math.sqrt(k)) + tiles('deeper', doors) + frames(doors, 1.2) + tiles('deeper', holes) + frames(holes, 1.1) + ink([[L, base + street], [200, base + street + 0.8], [R, base + street]], 1.4) + ink([[L, base], [200, base + 0.6], [R, base]], 1.4); });
    const flight = stairs.map(([s, t, r]) => { const [y1, y0] = [rows[r][0], rows[r - 1][0] + rows[r - 1][3]]; return shape('wash paper', [[s, y0], [t, y0], [t, y1], [s, y1]], false) + bars(Array.from({ length: steps }, (_, i): [P, P] => { const y = y0 + ((y1 - y0) * (i + 0.5)) / steps; return [[s + 2, y], [t - 2, y]]; }), 1.3) + bars([[[s, y0], [s, y1]], [[t, y0], [t, y1]]], 1.6); }).join('');
    const [ww, wh] = win; const eye: P[] = [[gx + gw * 0.58, gy - gh * 0.52], [gx + gw * 0.58, gy - gh * 0.52 - wh * 1.35], [gx + gw * 0.58 + ww * 1.35, gy - gh * 0.52 - wh * 1.35], [gx + gw * 0.58 + ww * 1.35, gy - gh * 0.52]];
    const rest: P[][] = [[gx + gw * 0.16, gy - gh * 0.52], [gx + gw * 0.6, gy - gh * 0.12]].map(([p, q]): P[] => [[p, q], [p, q - wh], [p + ww, q - wh], [p + ww, q]]);
    return [ink(sky, 1.5), field('ochre', [[L, rows[0][0] - 8 * k], [R, rows[0][0] - 8 * k]], bottom, 5), ...town1, flight, slab(target, 'glow', 2), blocks([...rest, box(gx + gw * 0.18, gy, ww * 1.4, gh * 0.34)].map((o): [P[], string] => [o, 'deeper']), 1.2), salt(shape('wash paper', eye, false)), thread([...path, [gx + gw * 0.46, gy + 5 * k], [gx + gw * 0.46, gy - gh * 0.3], [eye[0][0], eye[0][1] + 0.5], ...[1, 2, 3, 0].flatMap((i): P[] => [[eye[i][0], eye[i][1]], [eye[i][0] + 0.01, eye[i][1]]])], { w, taper: 0.1, step: 6 }), person(...man, 0.2), arm(...man, [[2.4, -14.6], [5, -12], [7.4, -13.4]], 1.8)].join('');
  };
  return {
    ref: 'Acts 17:11',
    wide: draw(-130, 520, 289, [[-130, 40], [-20, 24], [80, 38], [200, 16], [310, 34], [420, 18], [520, 34]], [[92, 32, 48, 8], [160, 36, 52, 9], [230, 34, 52, 12]], [38, 58], [[302, 326, 2], [60, 80, 1]], 6, [150, 160, 56, 54], [6.5, 8], [[52, 268], [110, 262], [200, 258], [290, 254], [314, 240], [314, 180], [296, 165], [240, 164], [190, 166]], [38, 278, 58], 1, 3.4),
    tall: draw(-150, 600, 689, [[-150, 130], [-20, 96], [90, 124], [220, 80], [340, 116], [460, 84], [600, 112]], [[220, 66, 96, 14], [348, 70, 104, 16], [476, 72, 106, 18], [604, 70, 104, 22]], [68, 104], [[336, 378, 3], [70, 108, 2], [300, 340, 1]], 8, [218, 348, 98, 104], [11, 14], [[72, 658], [160, 646], [270, 642], [338, 634], [357, 604], [357, 512], [330, 487], [210, 484], [110, 484], [89, 462], [89, 384], [110, 358], [180, 356], [250, 358]], [48, 672, 104], 1.6, 5),
  };
};

// ---------- Lesson 5: ten stones in the water, each with a little writing, and the line lies over all of them from the people on the far side ----------
const stones = (): Opening => {
  // The points are given for a picture that runs to the right and are turned round here: [width of the view box].
  const draw = (width: number, hills: P[], near: P[], far: P[], L: number, R: number, bottom: number, all: Who[], start: P[], end: P[], man: Who, comes: number, group: Who[], waves: [number, number, number][], grass: [number, number][], k: number, w: number) => {
    const flip = <T extends number[]>(p: T): T => [width - p[0], ...p.slice(1)] as T; const [hs, ns, fs, st] = [hills.map(flip), near.map(flip).reverse(), far.map(flip), all.map(flip)]; const them = group.map(flip); const he = flip(man);
    const hop = st.flatMap(([x, y, s], i): P[] => { const next = st[i + 1]; return next ? [[x, y - 5 * s], [(x + next[0]) / 2, (y + next[1]) / 2 - 1 * s]] : [[x, y - 5 * s]]; });
    const [cx, cy, cs] = st[comes]; const ch = man[2] * cs / 1.5;
    return [field('water', [[L, far[0][1] - 60 * k], [R, far[0][1] - 60 * k]], bottom, 5), ...['paper', 'glow'].map((c) => shape(`wash ${c}`, [...curve(hs, false, 12), ...curve(fs, false, 12)], false)), ink(hs, 1.5), ink(fs, 1.7), shape('wash paper', [...curve(ns, false, 9), [R, bottom - 6]], false), field('ochre', ns, bottom + 4, 5), ink(ns, 1.8), strokes(waves.map(flip).map(([x, y, s]): P[] => [[x - 12 * s, y], [x - 4 * s, y - 3 * s], [x + 4 * s, y], [x + 12 * s, y - 2 * s]]), 1.3), tufts(grass.map(flip), k),
      ...st.map(([x, y, s], i) => { const o = move([[-19, 0], [-16, -7], [-6, -10 - rnd(i)], [9, -10], [18, -6], [20, 1], [12, 7], [-11, 7]], x, y, s); return `<g data-c="stone">${shape('wash paper', o)}${i % 3 === 1 ? '' : shape('wash shade', o)}${ink(o, { w: 1.7 * Math.sqrt(k), closed: true, step: 6 })}${writing([[x - 12 * s, y - 1 * s, 25 * s], [x - 9 * s, y + 3.4 * s, 18 * s]], 0.62 * s)}</g>`; }),
      thread([...start.map(flip), ...hop, ...end.map(flip)], { w, taper: 0.12, step: 5 }), person(...he, -0.4), arm(...he, [[-2.4, -14.6], [-5.4, -13.2], [-8, -15.4]], 1.8), robed(cx, cy - 4 * cs, ch, 'ochre'), arm(cx, cy - 4 * cs, ch, [[2.4, -14.4], [5.4, -12.4], [8, -13.6]], 1.9), people(them), arm(...them[1], [[2.4, -14.4], [5, -13], [7.2, -15.4]], 1.8)].join('');
  };
  return {
    ref: 'Mark 1:15; Ephesians 2:8-9',
    wide: draw(390, [[-130, 60], [-20, 40], [80, 56], [190, 34], [300, 52], [410, 32], [520, 50]], [[-130, 206], [-20, 204], [50, 210], [92, 236], [112, 264], [124, 284]], [[520, 122], [420, 118], [340, 116], [286, 108], [240, 92], [180, 84], [80, 86], [-130, 82]], -130, 520, 289, [[130, 246, 1.32], [178, 260, 1.32], [228, 258, 1.26], [276, 246, 1.2], [318, 227, 1.12], [346, 202, 1.04], [340, 176, 0.96], [306, 158, 0.9], [270, 144, 0.84], [240, 127, 0.76]], [[62, 246], [86, 252], [108, 248]], [[238, 108], [228, 94], [216, 87]], [58, 236, 84], 7, [[214, 87, 46], [240, 92, 43], [188, 84, 44], [264, 98, 44]], [[60, 120, 1], [130, 150, 1], [30, 170, 1], [200, 190, 1], [250, 200, 1], [150, 206, 1], [370, 150, 1], [180, 120, 0.8], [360, 270, 1]], [[14, 268], [70, 276], [340, 104], [120, 80]], 1, 3.5),
    tall: draw(450, [[-150, 130], [-20, 94], [90, 122], [220, 78], [340, 114], [460, 82], [600, 110]], [[-150, 552], [-20, 546], [70, 556], [130, 590], [160, 634], [178, 684]], [[600, 290], [470, 284], [380, 276], [300, 258], [220, 232], [140, 216], [40, 220], [-150, 210]], -150, 600, 689, [[194, 622, 2], [276, 640, 1.98], [356, 618, 1.9], [398, 570, 1.8], [386, 520, 1.7], [324, 488, 1.6], [262, 456, 1.5], [220, 416, 1.4], [232, 374, 1.3], [272, 336, 1.2]], [[84, 612], [122, 624], [158, 624]], [[270, 306], [252, 270], [236, 242]], [76, 600, 150], 4, [[190, 232, 84], [240, 242, 80], [286, 256, 84], [140, 220, 80]], [[70, 330, 1.7], [130, 400, 1.7], [40, 460, 1.7], [160, 500, 1.7], [340, 420, 1.6], [400, 440, 1.6], [400, 340, 1.6], [120, 280, 1.4], [90, 520, 1.6], [280, 570, 1.5]], [[20, 650], [110, 664], [400, 262], [60, 212]], 1.6, 5.2),
  };
};

// ---------- Acts 1: they wait in one upper room, and the thread is still rolled up on its floor, with the whole land outside ----------
const waiting = (): Opening => {
  const draw = (hills: [string, P[]][], sea: number, ground: number, L: number, R: number, bottom: number, house: [number, number, number, number], stair: [number, number], inside: Who[], coil: [number, number, number], out: P[], road: P[][], villages: Who[], k: number, w: number) => {
    const [hx, top, mid, hr] = house; const [sx, n] = stair; const t = 8 * k;
    const steps: P[] = [[hr, ground], [hr, mid], ...Array.from({ length: n }, (_, i): P[] => { const [x, y] = [hr + 22 * k + ((sx - hr - 22 * k) * i) / n, mid + ((ground - mid) * i) / n]; return [[x, y], [x, y + (ground - mid) / n]]; }).flat(), [sx, ground]];
    const spiral = Array.from({ length: 27 }, (_, i): P => { const a = i * 0.7; const r = 0.14 + (i / 26) * 0.86; return [coil[0] + Math.cos(a) * coil[2] * r, coil[1] + Math.sin(a) * coil[2] * 0.4 * r]; });
    return [shape('wash water', [[L, sea], [R, sea], [R, sea + 40 * k], [L, sea + 40 * k]], false), ink([[L, sea], [200, sea + 0.6], [R, sea]], 1.4), land(hills, bottom), ...road.map((r) => ink(r, { w: 1.3, step: 12 })), ...villages.map(([x, y, s]) => hamlet(x, y, s)),
      field('ochre', [[L, ground], [R, ground]], bottom, 5), floorLine(ground), slab([[hx, mid], [hr, mid], [hr, ground], [hx, ground]], 'shade'), slab(box(hx + (hr - hx) * 0.62, ground, 30 * k, 52 * k), 'deeper', 1.8), slab(steps, 'shade', 1.8), shape('wash glow', [[hx, top], [hr, top], [hr, mid], [hx, mid]], false),
      people(inside), slab([[hx, mid - 1], [hr + 22 * k, mid - 1], [hr + 22 * k, mid + t], [hx, mid + t]], 'ochre', 1.7), slab([[hx - 60, top - t * 1.2], [hr + 8 * k, top - t * 1.2], [hr + 8 * k, top], [hx - 60, top]], 'ochre', 1.9), slab([[hr - t * 0.6, top], [hr + t * 0.4, top], [hr + t * 0.4, mid], [hr - t * 0.6, mid]], 'shade', 1.7),
      thread([...spiral, ...out], { w, taper: 0.12, step: 5 })].join('');
  };
  return {
    ref: 'Acts 1:4, 8, 12-14',
    wide: draw([['shade', [[-130, 84], [0, 78], [140, 86], [230, 76], [310, 70], [400, 78], [520, 66]]], ['glow', [[-130, 124], [0, 120], [200, 128], [290, 110], [390, 104], [520, 114]]], ['ochre', [[-130, 176], [0, 170], [200, 184], [300, 166], [400, 154], [520, 164]]]], 58, 250, -130, 520, 289, [-130, 78, 164, 214], [286, 7], [[12, 160, 60], [36, 158, 56], [60, 160, 61], [84, 158, 57], [108, 160, 60], [132, 158, 56], [156, 160, 60]], [106, 158, 36], [[166, 160], [196, 160], [226, 161]], [[[294, 258], [330, 236], [300, 206], [352, 182], [392, 164], [360, 142], [330, 124], [366, 106], [350, 92], [372, 76]], [[312, 262], [350, 236], [322, 206], [368, 186], [404, 164], [372, 141], [340, 124], [373, 106], [356, 92], [376, 76]]], [[262, 122, 0.4], [374, 106, 0.4], [316, 73, 0.3]], 1, 3.8),
    tall: draw([['shade', [[-150, 166], [0, 152], [140, 170], [260, 148], [350, 138], [450, 152], [600, 130]]], ['glow', [[-150, 236], [0, 226], [200, 244], [330, 214], [440, 200], [600, 222]]], ['ochre', [[-150, 330], [0, 320], [200, 346], [340, 312], [440, 292], [600, 312]]]], 110, 610, -150, 600, 689, [-150, 308, 462, 262], [382, 9], [[24, 458, 106], [66, 455, 98], [108, 458, 108], [150, 455, 98], [192, 458, 104]], [118, 454, 60], [[206, 456], [246, 457], [288, 458]], [[[392, 622], [440, 570], [390, 500], [330, 440], [390, 370], [430, 320], [384, 272], [350, 236], [396, 204], [376, 172], [404, 146]], [[418, 628], [470, 570], [416, 500], [352, 440], [408, 372], [446, 320], [398, 271], [362, 236], [405, 204], [383, 172], [409, 146]]], [[90, 236, 0.7], [420, 202, 0.6], [330, 142, 0.5]], 1.6, 5.4),
  };
};

// ---------- Acts 3: many go in through the gate, and one line turns aside to the man who sits there on his mat ----------
const gate = (): Opening => {
  const draw = (ground: number, L: number, R: number, top: number, bottom: number, door: [number, number, number], pave: number, seat: Who, two: Who[], others: Who[], path: P[], k: number, w: number) => {
    const [a, b, lintel] = door; const p = 16 * k; const leaf = (x: number, dir: 1 | -1): P[] => [[x, ground], [x, lintel], [x + dir * 26 * k, lintel + 14 * k], [x + dir * 26 * k, ground - 8 * k]];
    const [x, y, h] = seat; const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s);
    const mat = put([[-9, -1.6], [16, -1.6], [18, 3], [-11, 3]]);
    const knobs = [leaf(a, 1), leaf(b, -1)].flatMap((o) => [0.25, 0.5, 0.75].flatMap((t) => [0.3, 0.7].map((u): Who => [o[0][0] + (o[2][0] - o[0][0]) * u, lintel + (ground - lintel) * t, 1.8 * k])));
    return [shape('wash shade', [[L, top], [R, top], [R, ground], [L, ground]], false), bars([0.2, 0.4, 0.6, 0.8].flatMap((t, i): [P, P][] => { const yy = ground + (Math.max(top, -40) - ground) * t; return [[[L, yy], [a - p, yy]], [[b + p, yy], [R, yy]], ...(yy < lintel - 20 * k ? [[[a - p, yy], [b + p, yy]] as [P, P]] : []), ...[-2, -1, 0, 1].flatMap((j): [P, P][] => { const u = a - p - 40 * k - (j + 2 + (i % 2) * 0.5) * 62 * k; const v = b + p + 40 * k + (j + 2 + (i % 2) * 0.5) * 62 * k; const up = yy + (ground - Math.max(top, -40)) * 0.2; return [[[u, yy], [u, up]], [[v, yy], [v, up]]]; })]; }), 1),
      field('ochre', [[L, ground], [R, ground]], bottom, 5), floorLine(ground), shape('wash glow', [[a, ground], [a, lintel], [b, lintel], [b, ground]], false), slab(leaf(a, 1), 'ochre', 1.9), slab(leaf(b, -1), 'ochre', 1.9), ...knobs.map(([u, v, r]) => dot(u, v, r)),
      ...[a - p, b].map((u) => slab(box(u, ground, p, ground - lintel), 'paper', 1.9)), slab([[a - p * 1.6, lintel], [a - p * 1.6, lintel - 15 * k], [b + p * 1.6, lintel - 15 * k], [b + p * 1.6, lintel]], 'paper', 1.9), slab([[a - p * 1.2, ground], [b + p * 1.2, ground], [b + p * 1.7, ground + pave], [a - p * 1.7, ground + pave]], 'paper', 1.7),
      people(others), thread(path, { w, taper: 0.12, step: 5 }), slab(mat, 'glow', 1.8), blot(put([[-6.4, 1], [-7, -5], [-5, -12], [-1.6, -16], [2, -14.4], [3.6, -7.4], [9, -6.6], [14.6, -3.6], [15.4, 0.8], [6, 1.4]])), head(...put([[0, -19.4]])[0], 3 * s),
      ...two.map((m, i) => person(...m, -0.7) + (i === 0 ? arm(...m, [[-2.4, -14.6], [-5.4, -13], [-8, -14.2]], 1.8) : ''))].join('');
  };
  return {
    ref: 'Acts 3:1-6',
    wide: draw(196, -130, 520, -60, 289, [206, 300, 66], 12, [50, 254, 92], [[138, 254, 90], [182, 260, 90]], [[238, 206, 54], [264, 204, 54], [288, 214, 58], [338, 250, 70], [370, 246, 68]], [[520, 282], [430, 282], [350, 276], [296, 256], [262, 226], [238, 222], [222, 238], [218, 262], [196, 278], [150, 275], [116, 270], [100, 262]], 1, 3.8),
    tall: draw(452, -150, 600, -150, 689, [212, 372, 176], 22, [70, 612, 138], [[198, 606, 152], [254, 622, 154]], [[276, 468, 98], [314, 461, 96], [350, 470, 99], [414, 566, 124]], [[600, 676], [500, 678], [430, 664], [382, 612], [360, 540], [334, 512], [310, 530], [306, 580], [290, 632], [244, 656], [196, 648], [162, 636], [142, 622]], 1.6, 5.4),
  };
};

// ---------- Acts 5: one field, and its price in two bags; the line goes openly to the first and behind a cloth to the second ----------
const price = (): Opening => {
  const coin = ([x, y, s]: Who) => { const o = ring(x, y, 6 * s, 3.6 * s, 7); return shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.4 * Math.sqrt(s), closed: true, step: 6 }); };
  const bag = (x: number, y: number, s: number) => { const o = move([[-26, 0], [-33, -14], [-27, -32], [-10, -44], [-16, -55], [16, -56], [10, -44], [27, -31], [33, -13], [25, 1]], x, y, s); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 2 * Math.sqrt(s), closed: true, step: 5 }) + strokes([move([[-10, -40], [-15, -28]], x, y, s), move([[0, -39], [0, -26]], x, y, s), move([[10, -40], [15, -27]], x, y, s)], 1.4 * Math.sqrt(s)); };
  const draw = (hills: P[], hill2: P[], plot: P[], marks: Who[], floor: number, L: number, R: number, bottom: number, one: Who, two: Who, cloth: [number, number, number], loose: Who[], path: P[], hidden: P[], k: number, w: number) => {
    const [a, b, c, d] = plot; const mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const [cx, ct, cb] = cloth; const hem: P[] = Array.from({ length: 9 }, (_, i): P => [cx + ((R - cx) * i) / 8, cb + (i % 2 ? 3 : -2) * k]);
    const side = curve([[cx, ct], [cx - 3 * k, (ct + cb) / 2], ...hem], false, 7); const curtain: P[] = [...side, [R, ct]];
    return [ink(hills, 1.5), land([['glow', hill2]], floor + 30), shape('wash paper', plot, false), shape('wash ochre', plot, false), strokes(Array.from({ length: 8 }, (_, i): P[] => { const t = (i + 1) / 9; return [mix(a, b, t), mix(d, c, t)]; }), 1.3), edges(plot, 1.9), ...marks.map(([x, y, s], i) => { const o = move([[-6, 1], [-5, -12], [0, -15 - rnd(i) * 3], [5, -11], [6, 1]], x, y, s); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.5, closed: true, step: 5 }); }),
      shape('wash paper', [[L, floor], [R, floor], [R, bottom - 12], [L, bottom - 12]], false), field('shade', [[L, floor], [R, floor]], bottom, 5), floorLine(floor), thread(hidden, { w, taper: 0.1 }), bag(...two), shape('wash paper', curtain, false), shape('wash ochre', curtain, false), ink([[R, ct], [cx, ct]], 1.6), ink(side, { w: 1.9 * Math.sqrt(k), step: 7 }), bars([[[cx - 16 * k, ct - 6 * k], [R, ct - 6 * k]], ...[0, 1, 2, 3, 4, 5].map((i): [P, P] => [[cx + (4 + i * 19) * k, ct - 9 * k], [cx + (4 + i * 19) * k, ct + 3 * k]])], 3.2 * Math.sqrt(k)), dot(cx - 17 * k, ct - 6 * k, 4.4 * k), strokes(Array.from({ length: 4 }, (_, i): P[] => { const [x, y] = hem[i + 1]; return [[x, y], [x + 3 * k, (ct + cb) / 2], [x - 1 * k, ct]]; }), 1.4),
      bag(...one), ...loose.map(coin), thread(path, { w, taper: 0.1, step: 5 })].join('');
  };
  return {
    ref: 'Acts 5:1-4',
    wide: draw([[-130, 40], [-20, 20], [90, 36], [200, 14], [300, 32], [410, 16], [520, 30]], [[-130, 72], [0, 60], [130, 52], [260, 60], [400, 74], [520, 68]], [[96, 74], [226, 72], [262, 128], [58, 132]], [[96, 76, 0.9], [226, 74, 0.9], [264, 132, 1.1], [56, 136, 1.1]], 184, -130, 520, 289, [128, 254, 1.2], [342, 258, 1.2], [286, 34, 226], [[176, 258, 1.1], [190, 264, 1.1], [168, 268, 1.1], [84, 262, 1.1]], [[164, 104], [140, 118], [150, 140], [186, 152], [176, 176], [140, 186], [124, 200], [110, 206], [128, 212], [146, 206], [160, 214], [196, 232], [236, 240], [276, 234], [294, 236]], [[286, 236], [306, 240], [324, 252], [342, 262]], 1, 3.8),
    tall: draw([[-150, 90], [-20, 56], [90, 84], [220, 44], [340, 78], [460, 50], [600, 74]], [[-150, 170], [0, 148], [150, 136], [300, 146], [450, 172], [600, 160]], [[90, 182], [230, 178], [276, 320], [36, 328]], [[88, 184, 1.4], [232, 182, 1.4], [278, 328, 1.8], [34, 336, 1.8]], 436, -150, 600, 689, [138, 604, 2], [376, 612, 2], [310, 84, 540], [[222, 620, 1.8], [246, 632, 1.8], [208, 640, 1.8], [62, 626, 1.8]], [[166, 250], [140, 280], [160, 320], [226, 352], [220, 404], [160, 440], [130, 490], [112, 512], [138, 524], [166, 512], [186, 530], [230, 568], [276, 578], [320, 566]], [[310, 566], [340, 570], [358, 592], [376, 616]], 1.65, 5.4),
  };
};

// ---------- Acts 8: an official reads on his way home, the line from the scroll is in a small knot and trails on the road, and someone runs up behind ----------
const desertRoad = (): Opening => {
  const draw = (slopes: [string, P[]][], sky: P[], city: Who, road: [P[], P[]], bottom: number, cart: Who, man: Who, rocks: Who[], grass: [number, number][], k: number, w: number) => {
    const [x, y, s] = cart; const put = (pts: P[]) => move(pts, x, y, s); const q = Math.sqrt(s);
    // A small knot under the scroll; the loose end hangs over the back of the chariot and trails on the road.
    const knot: P[] = [[-14, -76], [-6, -69], [2, -74], [-4, -80], [-12, -72], [-6, -64], [4, -68], [-2, -76], [-16, -66], [-34, -56], [-52, -66], [-68, -70], [-75, -54], [-76, -24], [-80, -6], [-87, 0], [-95, 0]];
    const wheel = (cx: number, r: number) => { const o = put(ring(cx, -r, r, r, 14)); return shape('wash paper', o) + ink(o, { w: 3 * q, closed: true, step: 6 }) + bars([0, 1, 2, 3].map((i): [P, P] => { const a = (i * Math.PI) / 4 + 0.2; const [p, t] = put([[cx + Math.cos(a) * r, -r + Math.sin(a) * r], [cx - Math.cos(a) * r, -r - Math.sin(a) * r]]); return [p, t]; }), 1.7 * q) + dot(...put([[cx, -r]])[0], 4 * s); };
    const horse = (dx: number) => blot(move([[-38, -46], [-30, -54], [-10, -52], [12, -54], [24, -62], [32, -76], [38, -86], [41, -92], [44, -86], [52, -80], [62, -70], [60, -65], [53, -66], [46, -68], [42, -58], [36, -44], [28, -36], [30, -20], [34, 0], [28, 0], [22, -20], [17, -33], [-14, -33], [-22, -28], [-20, -14], [-24, 0], [-30, 0], [-28, -16], [-34, -30], [-40, -36], [-46, -20], [-50, -22], [-46, -40]], x + dx * s, y, s), true, 4) + bars([[[14, -34], [8, -18]], [[8, -18], [12, 0]], [[-24, -32], [-14, -16]], [[-14, -16], [-16, 0]]].map(([a, b]): [P, P] => { const [p, t] = move([a, b] as P[], x + dx * s, y, s); return [p, t]; }), 5 * s);
    const body = put([[-62, -34], [-66, -66], [-58, -66], [-54, -48], [34, -48], [40, -72], [47, -72], [44, -34]]);
    const seat = put([[-50, -48], [-50, -64], [-22, -64], [-22, -48]]);
    // The official sits upright and holds the scroll open before him.
    const sits = blot(put([[-48, -62], [-46, -92], [-39, -104], [-30, -104], [-24, -92], [-21, -76], [-4, -74], [0, -66], [0, -48], [-10, -48], [-12, -60], [-30, -58]])) + head(...put([[-34, -114]])[0], 8.4 * s);
    const cap = put([[-43.6, -115], [-43, -122], [-34, -126.6], [-25, -122], [-24.4, -115]]); const cloak = put([[-49, -62], [-47, -90], [-40, -103], [-33, -104], [-36, -84], [-34, -60]]);
    const scroll = put([[-14, -99], [10, -99], [10, -77], [-14, -77]]); const rods = [put([[-14, -103], [-14, -73]]), put([[10, -103], [10, -73]])];
    return [ink(sky, 1.5), hamlet(...city), land(slopes, bottom), shape('wash paper', [...curve(road[0], false, 9), ...curve(road[1], false, 9).reverse()], false), ink(road[0], 1.5), ink(road[1], 1.5), tufts(grass, k), ...rocks.map(([a, b, c], i) => { const o = move([[-16, 2], [-15, -8], [-6, -15 - rnd(i) * 5], [7, -13], [15, -5], [16, 3], [0, 5]], a, b, c); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6, closed: true, step: 7 }); }),
      horse(118), bars([[[44, -44], [92, -42]], [[66, -84], [146, -66]]].map(([a, b]): [P, P] => { const [p, t] = put([a, b] as P[]); return [p, t]; }), 2 * q), slab(seat, 'shade', 1.7 * q), person(...put([[30, -42]])[0], 72 * s, 0.4), arm(...put([[30, -42]])[0], 72 * s, [[2.4, -14.4], [6, -12.6], [12, -14]], 1.8), sits, shape('wash paper', cloak), shape('wash ochre', cloak), ink(cloak, { w: 1.6 * q, closed: true }), shape('wash paper', cap), shape('wash ochre', cap), ink(cap, { w: 1.6 * q, closed: true }),
      shape('wash paper', scroll, false), edges(scroll, 1.5 * q), ink(put([[-33, -94], [-24, -84], [-12, -84]]), { w: 5 * s, taper: 0.3 }), slab(body, 'ochre', 2 * q), wheel(-34, 22), wheel(24, 18), thread([...put([[6, -95], [-2, -94], [-9, -95], [-10, -90], [-2, -89], [6, -90], [6, -85], [-2, -84], [-10, -84], ...knot])], { w, taper: 0.12, step: 3 }), bars([[rods[0][0], rods[0][1]], [rods[1][0], rods[1][1]]], 3.4 * q),
      runner(...man, 1)].join('');
  };
  return {
    ref: 'Acts 8:26-31',
    wide: draw([['glow', [[-130, 142], [0, 136], [120, 126], [260, 138], [400, 128], [520, 140]]], ['ochre', [[-130, 190], [0, 184], [160, 192], [320, 180], [520, 188]]]], [[-130, 96], [-20, 72], [90, 92], [210, 66], [320, 88], [430, 64], [520, 82]], [34, 131, 0.66], [[[-130, 226], [60, 222], [230, 226], [390, 220], [520, 222]], [[-130, 264], [60, 262], [230, 266], [390, 262], [520, 264]]], 289, [214, 252, 0.94], [42, 254, 74], [[366, 212, 0.9], [22, 214, 0.7]], [[120, 212], [312, 210], [344, 280], [16, 284]], 1, 3.4),
    tall: draw([['glow', [[-150, 280], [0, 262], [140, 240], [300, 268], [450, 244], [600, 270]]], ['ochre', [[-150, 430], [0, 416], [180, 436], [360, 408], [600, 428]]]], [[-150, 180], [-20, 136], [90, 168], [220, 112], [330, 156], [450, 116], [600, 150]], [74, 247, 1], [[[-150, 556], [60, 548], [230, 554], [450, 544], [600, 548]], [[-150, 632], [60, 628], [230, 634], [450, 626], [600, 630]]], 689, [240, 614, 1.14], [54, 618, 120], [[404, 520, 1.4], [30, 508, 1.1]], [[300, 508], [150, 660], [380, 668], [30, 664]], 1.55, 4.8),
  };
};

// ---------- Peter: from the net in the boat the line follows the way he walks, down through one night beside a fire and up again ----------
const downAndUp = (): Opening => {
  const draw = (sky: P[], lake: number, ground: P[], dark: P[], stars: Who[], L: number, R: number, top: number, bottom: number, boat: Who, man: Who, fire: Who, round: [number, number, number, 1 | -1][], path: P[], waves: [number, number][], grass: [number, number][], k: number, w: number) => {
    const [x, y, s] = boat; const put = (pts: P[]) => move(pts, x, y, s); const hull = put([[-62, -26], [-40, 0], [36, 0], [62, -30], [40, -22], [-40, -20]]);
    const net = put([[0, -22], [8, -34], [24, -34], [40, -26], [50, -8], [58, 8], [44, 8], [30, 2], [14, -8]]);
    const mesh: P[][] = [[[6, -30], [22, -14], [40, 6]], [[16, -34], [32, -16], [52, 6]], [[28, -32], [42, -18], [52, -2]], [[10, -14], [24, -28], [32, -32]], [[22, -4], [36, -18], [42, -26]], [[34, 4], [44, -8], [48, -14]]];
    const [fx, fy, fs] = fire; const flame = move([[-7, -1], [-9, -9], [-5, -14], [-3, -24], [2, -18], [6, -11], [9, -9], [7, -1]], fx, fy, fs);
    const sits = (a: number, b: number, h: number, d: 1 | -1) => { const u = h / 24; const o = move([[-6.4, 0.6], [-7, -5], [-4.6, -12], [-0.6, -15.4], [2.6, -13], [4, -8], [8.6, -7], [10.4, 0.6]], a, b, d * u, u); return shape('wash shade', o) + ink(o, { w: 1.5 * Math.sqrt(u), closed: true, step: 7 }) + dot(a + d * 0.4 * u, b - 18.4 * u, 3.1 * u, 'wash shade') + ink(move([[1, -12.4], [5, -9.6], [9.4, -11]], a, b, d * u, u), { w: 1.7 * Math.sqrt(u), step: 5 }); };
    return [shape('wash day', [[L, top], [R, top], [R, lake + 110 * k], [L, lake + 110 * k]], false), ink(sky, 1.5), shape('wash deeper', [[L, lake], [dark[0][0] + 30 * k, lake], [dark[0][0] + 30 * k, bottom - 30 * k], [L, bottom - 30 * k]], false), ink([[L, lake], [dark[0][0], lake]], 1.4), strokes(waves.map(([a, b]): P[] => [[a - 12 * k, b], [a - 4 * k, b - 3 * k], [a + 4 * k, b], [a + 12 * k, b - 2 * k]]), 1.3),
      salt(shape('ink', [...curve(dark.slice(0, dark.length / 2), false, 12), ...curve(dark.slice(dark.length / 2), false, 12)], false) + stars.map(([a, b, r]) => dot(a, b, r, 'wash paper')).join('')), shape('wash paper', [...curve(ground, false, 8), [R, bottom - 12], [ground[0][0], bottom - 12]], false), field('ochre', ground, bottom, 5), ink(ground, 1.8), tufts(grass, k),
      salt(round.map((m) => sits(...m)).join('')), shape('wash paper', flame), shape('wash ochre', flame), salt(shape('wash paper', move([[-5, -2], [-5, -7], [-1, -14], [3, -9], [5, -2]], fx, fy, fs))), ink(flame, { w: 1.6 * Math.sqrt(fs), closed: true }), bars([[[fx - 12 * fs, fy + 1 * fs], [fx + 11 * fs, fy - 2 * fs]], [[fx - 11 * fs, fy - 2 * fs], [fx + 12 * fs, fy + 1 * fs]]], 3 * Math.sqrt(fs)),
      shape('wash paper', hull), shape('wash glow', hull), ink(hull, { w: 2 * Math.sqrt(s), closed: true, step: 7 }), shape('wash paper', net), ink(net, { w: 1.6 * Math.sqrt(s), closed: true, step: 6 }), strokes(mesh.map(put), 1.2 * Math.sqrt(s)), thread(path, { w, taper: 0.12, step: 5 }), person(...man, 0.7), arm(...man, [[2.4, -14.6], [4.6, -11.6], [6.6, -10.4]], 1.8), arm(...man, [[-2.4, -14.4], [-4.6, -11.4], [-5.6, -8.6]], 1.8)].join('');
  };
  return {
    ref: 'Luke 5:11; 22:54-62; John 21:19',
    wide: draw([[-130, 92], [-40, 70], [40, 88], [110, 70], [200, 86], [300, 62], [380, 84], [450, 66], [520, 82]], 118, [[-130, 270], [-40, 258], [20, 240], [60, 218], [96, 202], [130, 194], [164, 196], [200, 208], [246, 214], [292, 208], [326, 194], [364, 182], [420, 176], [520, 172]], [[168, -60], [176, 40], [164, 120], [172, 230], [326, 230], [338, 130], [326, 50], [336, -60]], [[196, 36, 1.4], [226, 70, 1.1], [246, 24, 1.5], [282, 58, 1.2], [308, 30, 1.4], [262, 98, 1], [200, 108, 1.1], [306, 104, 1.1], [226, 134, 1]], -130, 520, -60, 289, [56, 246, 0.84], [98, 206, 66], [248, 212, 0.9], [[212, 212, 50, 1], [286, 212, 50, -1], [262, 206, 44, -1]], [[70, 222], [88, 238], [112, 228], [134, 212], [164, 210], [200, 222], [246, 230], [292, 224], [328, 210], [366, 197], [420, 190], [520, 186]], [[20, 140], [70, 158], [-10, 176], [30, 200], [120, 148]], [[350, 220], [372, 262], [160, 262]], 1, 3.8),
    tall: draw([[-150, 260], [-40, 214], [40, 248], [120, 210], [220, 240], [340, 196], [410, 236], [500, 200], [600, 230]], 320, [[-150, 616], [-50, 588], [10, 552], [60, 506], [100, 476], [140, 462], [180, 466], [220, 486], [276, 496], [330, 486], [372, 462], [414, 440], [480, 430], [600, 424]], [[184, -150], [194, 100], [180, 300], [188, 520], [372, 520], [384, 320], [372, 120], [382, -150]], [[216, 90, 2.2], [250, 170, 1.7], [286, 60, 2.3], [336, 130, 1.9], [350, 44, 2.2], [310, 230, 1.6], [226, 266, 1.8], [346, 286, 1.7], [266, 330, 1.6], [214, 24, 1.7]], -150, 600, -150, 689, [90, 570, 1.3], [104, 482, 122], [278, 494, 1.36], [[230, 494, 82, 1], [330, 492, 82, -1], [300, 482, 72, -1]], [[110, 534], [138, 560], [160, 532], [168, 500], [190, 492], [224, 510], [278, 522], [334, 512], [378, 488], [418, 464], [480, 454], [600, 448]], [[20, 356], [84, 384], [-10, 420], [40, 450], [140, 350]], [[400, 520], [420, 620], [230, 640], [340, 600]], 1.55, 5.4),
  };
};

// ---------- Acts 10: at the door of the house those who came and those who waited meet, and the line goes over the sill ----------
const doorstep = (): Opening => {
  const draw = (coast: P[], sea: number, hills: P[], ground: number, L: number, R: number, bottom: number, house: [number, number], came: Who[], waited: Who[], peter: Who, host: Who, path: P[], k: number, w: number) => {
    const [hx, top] = house; const t = 15 * k; const sill = 7 * k;
    const [px, py, ph] = peter; const [cx, cy, ch] = host;
    return [ink(hills, 1.5), shape('wash glow', [[L, sea], [hx, sea], [hx, ground], [L, ground]], false), shape('wash paper', [[L, sea], [coast[0][0], sea], ...curve(coast, false, 12), [L, coast[coast.length - 1][1]]], false), shape('wash water', [[L, sea], [coast[0][0], sea], ...curve(coast, false, 12), [L, coast[coast.length - 1][1]]], false), ink([[L, sea], [hx, sea]], 1.4), ink(coast, 1.6), field('ochre', [[L, ground], [R, ground]], bottom, 5), floorLine(ground), shape('wash glow', [[hx, top], [R, top], [R, ground - sill], [hx, ground - sill]], false),
      slab([[hx - t * 0.3, ground], [hx - t * 0.3, ground - sill], [R, ground - sill], [R, ground]], 'shade', 1.8), slab([[hx, ground - sill], [hx, top], [hx + t * 0.7, top], [hx + t * 0.7, ground - sill]], 'shade', 1.8), slab([[hx - 12 * k, top], [hx - 12 * k, top - 11 * k], [R, top - 11 * k], [R, top]], 'ochre', 1.9),
      people(waited), came.map((m, i) => `<g data-c="brother">${i % 2 ? person(...m, 0.3) : robed(...m, ['water', 'shade', 'ochre'][(i / 2) % 3])}</g>`).join(''), thread(path, { w, taper: 0.12, step: 5 }),
      person(px, py, ph, 0.4), person(cx, cy, ch, -0.4), ...[peter, host].map(([x, y, h], n) => { const d = n ? -1 : 1; const u = h / 24; const meet: P = [(px + cx) / 2, (py + cy) / 2 - 11.4 * (ph / 24)]; return ink([[x + d * 2.4 * u, y - 14.4 * u], [(x + d * 2.4 * u + meet[0]) / 2, (y - 14.4 * u + meet[1]) / 2 + 2.4 * u], [meet[0] + d * 1.4 * u, meet[1]]], { w: 2.1 * Math.sqrt(u), taper: 0.2 }); })].join('');
  };
  return {
    ref: 'Acts 10:23-28',
    wide: draw([[128, 124], [112, 150], [70, 176], [10, 192], [-130, 204]], 124, [[-130, 108], [-20, 88], [90, 106], [206, 84]], 240, -130, 520, 289, [206, 60], [[19, 252, 72], [45, 246, 70], [70, 253, 73], [97, 246, 70], [124, 253, 72], [150, 246, 69]], [[284, 233, 78], [312, 232, 74], [340, 233, 79], [368, 232, 74], [326, 233, 46]], [181, 252, 90], [241, 233, 90], [[-130, 272], [-20, 268], [60, 272], [130, 270], [178, 262], [198, 246], [206, 234], [226, 236], [262, 238], [300, 242], [350, 238], [420, 242], [520, 239]], 1, 3.8),
    tall: draw([[150, 316], [130, 366], [80, 416], [10, 446], [-150, 470]], 316, [[-150, 280], [-20, 236], [90, 272], [226, 220]], 580, -150, 600, 689, [226, 172], [[38, 566, 124], [30, 610, 126], [84, 562, 124], [78, 616, 128], [130, 566, 124], [126, 610, 126]], [[340, 566, 134], [384, 564, 122], [421, 569, 134], [362, 569, 84]], [184, 612, 170], [286, 569, 168], [[-150, 652], [-20, 642], [80, 650], [160, 640], [202, 610], [218, 574], [234, 570], [270, 574], [320, 582], [390, 572], [470, 580], [600, 574]], 1.6, 5.4),
  };
};

export const FIRST: Record<string, () => Opening> = {
  'curious/01-a-library-of-books': shelves,
  'curious/02-many-kinds-of-writing': kinds,
  'curious/03-how-the-bible-came-to-us': copying,
  'curious/08-how-to-look-up-a-verse': address,
  'curious/23-common-words': stones,
  'curious/14-the-church-begins': waiting,
  'curious/146-the-beautiful-gate': gate,
  'curious/110-ananias-and-sapphira': price,
  'curious/35-stephen-and-philip': desertRoad,
  'curious/27-peter': downAndUp,
  'curious/95-peter-and-cornelius': doorstep,
};

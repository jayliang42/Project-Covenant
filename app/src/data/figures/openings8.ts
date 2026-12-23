// The opening pictures on the people Jesus met and the people who followed him. The rules are at the top of
// openings.ts. Jesus is drawn like everyone else, or the picture shows only the others and the thread.
import { curve, dot, type P } from './pen.ts';
import { star } from './motifs.ts';
import { arm, blot, corner, crowd, field, head, ink, line, moon, move, person, ring, rnd, shape, strokes, thread, town, tufts, turn, waits, type Opening } from './openings-kit.ts';
import { back, box, flat, kneels, lamp, sits, slimmed, solid, veiled } from './openings7.ts';

const sunny = (x: number, y: number, r: number) => shape('wash ochre', ring(x, y, r, r, 14));
const land = (cls: string, L: number, R: number, y: number, bottom: number) => field(cls, [[L, y], [R, y]], bottom, 5) + ink([[L, y], [(L + R) / 2, y + 1], [R, y]], 1.7);

// ---------- John 8: he writes on the ground, and nobody knows what; the others are only shadows ----------
const writing = (): Opening => {
  /** Loops from left to right that look like writing and say nothing. */
  const loops = (x: number, y: number, n: number, r: number, end: P[] = []): P[] => [...Array.from({ length: n * 8 }, (_, i): P => { const a = (i / 8) * Math.PI * 2; const k = r * (0.7 + rnd(Math.floor(i / 8) + n) * 0.6); return [x + i * r * 0.21 + Math.sin(a) * k * 0.62, y - (1 - Math.cos(a)) * k * 0.9 + Math.sin(i / 9) * r * 0.2]; }), ...end];
  const draw = (L: number, R: number, top: number, bottom: number, shadows: [number, number, number, number][], stones: string, rows: P[][], tip: P, s: number, deg: number, w: number) => {
    const put = (pts: P[]) => { const [a, b] = turn([[62, 0]], deg)[0]; return move(turn(pts, deg), tip[0] - a * s, tip[1] - b * s, s); };
    const cast = ([x, len, k, lean]: [number, number, number, number]) => { const at = (pts: P[]) => pts.map(([a, b]): P => [x + a * k - (b / 24) * lean, top - (b * len) / 24]); const [hx, hy] = at([[0, 19.2]].map(([a, b]): P => [a, -b]))[0];
      const bent = at([[2.6, -15.8], [4, -15.6], [5.6, -13.4], [7.4, -10.4], [7, -9.2], [3.6, -5.8], [2.8, -6.8], [5.4, -9.8], [3.4, -13]]);
      return shape('wash deeper', at([[-5, 0], [-4.3, -8], [-3.6, -11], [-4.1, -14.2], [-3.6, -15.6], [-2, -16.3], [-1.4, -17], [-1.3, -18.4], [1.3, -18.4], [1.4, -17], [2, -16.3], [3.6, -15.6], [4.1, -14.2], [3.6, -11], [4.3, -8], [5, 0]]), true, 2) + shape('wash deeper', bent) + shape('wash deeper', ring(hx, hy, 2.9 * k, 3.1 * k, 14)); };
    const palm = put([[63, 1], [61, -3.8], [42, -5.4], [20, -8], [14, -13], [2, -18], [-16, -20], [-36, -14], [-66, -13], [-66, 13], [-38, 14], [-24, 23], [-8, 26], [8, 24], [17, 18], [18, 10], [16, 5.6], [26, 5.6], [44, 5], [60, 4.4]]);
    const sleeve = put([[-34, -24], [-30, 0], [-34, 27], [-90, 40], [-330, 70], [-330, -80], [-90, -36]]);
    return [field('ochre', [[L, top], [R, top]], bottom, 5), ...shadows.map(cast), stones, ...rows.map((r) => thread(r, { w, taper: 0.4 })), blot(palm), strokes([put([[17, 5], [6, 2], [-4, 5]]), put([[18, 13], [6, 9.6], [-6, 12]]), put([[13, 20.6], [2, 17], [-9, 19]])], 1.7 * Math.sqrt(s), 'wash ochre'), solid(sleeve, 'paper', 2.2, true), strokes([put([[-60, -20], [-150, -34]]), put([[-56, 12], [-140, 24]])], 1.4)].join('');
  };
  const pebbles = (all: [number, number, number][]) => all.map(([x, y, r]) => solid(ring(x, y, r, r * 0.62, 9), 'shade', 1.4, true)).join('');
  return {
    ref: 'John 8:2-8',
    wide: draw(-130, 520, -60, 289, [[-150, 180, 6.6, -40], [-72, 204, 7, -44], [8, 180, 6.6, -40], [92, 212, 7.2, -46], [176, 184, 6.6, -40], [256, 168, 6.4, -38], [440, 186, 6.8, -40], [520, 170, 6.6, -38]], pebbles([[34, 262, 8], [352, 268, 10], [326, 276, 6], [150, 274, 5], [-60, 240, 9]]), [loops(30, 196, 5, 17), loops(24, 246, 6, 17, [[212, 244], [226, 240]])], [230, 238], 1.12, 142, 4),
    tall: draw(-150, 600, -130, 689, [[-200, 350, 10.6, -40], [-66, 396, 11.2, -44], [66, 356, 10.8, -40], [204, 414, 11.4, -46], [344, 366, 10.8, -40], [480, 390, 11, -40], [610, 350, 10.6, -38]], pebbles([[60, 640, 13], [92, 654, 8], [380, 650, 15], [250, 664, 8], [420, 590, 9]]), [loops(44, 440, 4, 29), loops(36, 520, 4, 29), loops(40, 604, 4, 29, [[236, 602], [256, 592]])], [262, 588], 1.75, 122, 5.6),
  };
};

// ---------- John 9: the man goes down the steps with his stick to wash, and the thread goes down before him ----------
const siloam = (): Opening => {
  const draw = (L: number, R: number, bottom: number, start: P, tread: number, rise: number, n: number, pool: number, sky: string, man: [number, number, number, number], watch: string, rings: [number, number, number][], w: number) => {
    const [x, y] = start;
    const stairs: P[] = [[L, y], ...Array.from({ length: n }, (_, i): P[] => [[x + i * tread, y + i * rise], [x + i * tread, y + (i + 1) * rise]]).flat(), [x + n * tread, y + n * rise], [x + n * tread, bottom]];
    const on = stairs.slice(0, -1).map(([a, b]): P => [a + 3, b - 2.4]);
    const [mx, my, h, reach] = man; const tipX = mx + (reach * h) / 24; const tipY = y + (Math.floor((tipX - x) / tread) + 1) * rise; const at = (a: number, b: number): P => [mx + (a * h) / 24, my + (b * h) / 24];
    return [sky, shape('wash water', [[x + n * tread - 40, pool], [R, pool], [R, bottom], [x + n * tread - 40, bottom]], false), strokes([...rings.map(([a, b, l]): P[] => [[a, b], [a + l * 0.3, b - 2.6], [a + l * 0.6, b + 0.8], [a + l, b - 1.4]])], 1.4, 'depth'), ink([[x + n * tread - 8, pool], [(x + n * tread + R) / 2, pool + 1], [R, pool]], 1.7),
      shape('wash glow', [...stairs, [L, bottom]], false), line(stairs, 2), strokes(Array.from({ length: n }, (_, i): P[] => [[x + i * tread - tread * 1.1, y + (i + 0.62) * rise], [x + i * tread - tread * 0.4, y + (i + 0.6) * rise]]), 1.1),
      thread([...on.flatMap(([a, b]) => corner(a, b)).slice(0, -2), [x + n * tread + 4, pool - 2], [x + n * tread + tread * 0.5, pool + 7], [x + n * tread + tread * 1.6, pool + 12]], { w, taper: 0.25 }), watch,
      person(mx, my, h, 0.7), arm(mx, my, h, [[2.4, -14.4], [5.6, -12.2], [8.6, -13]], 2), line([at(8, -15.4), [tipX, tipY - 1]], 2.6), arm(mx, my, h, [[-2.2, -14], [-4.6, -11], [-4.2, -8.4]], 2)].join('');
  };
  const wall = (x0: number, x1: number, y0: number, y1: number, n: number) => solid([[x0, y1], [x0, y0], [x1, y0], [x1, y1]], 'shade', 1.8) + strokes(Array.from({ length: n - 1 }, (_, i) => y0 + ((i + 1) * (y1 - y0)) / n).flatMap((v, i): P[][] => [[[x0, v], [x1, v + 0.6]], ...Array.from({ length: 5 }, (_, j): P[] => { const a = x0 + ((j + (i % 2 ? 0.3 : 0.75)) * (x1 - x0)) / 5; return [[a, v], [a, v + (y1 - y0) / n]]; })]), 1.1);
  return {
    ref: 'John 9:1, 6-8',
    wide: draw(-130, 520, 289, [106, 122], 42, 25, 5, 254, ink([[-130, 60], [-20, 40], [90, 58], [200, 34], [300, 50], [400, 30], [520, 46]], 1.5) + wall(300, 520, 110, 256, 6), [166, 172, 112, 11], person(26, 121, 74) + veiled(56, 121, 72) + person(-12, 121, 72), [[330, 270, 40], [390, 266, 50], [350, 281, 30], [440, 280, 50]], 4),
    tall: draw(-150, 600, 689, [70, 264], 46, 46, 6, 566, ink([[-150, 120], [-30, 80], [80, 112], [200, 70], [320, 104], [440, 66], [600, 96]], 1.5) + wall(318, 600, 230, 568, 9), [134, 356, 190, 9.4], person(-10, 262, 130) + veiled(38, 262, 128) + person(-60, 262, 128), [[400, 604, 40], [366, 640, 60], [470, 660, 80], [390, 672, 40]], 5.4),
  };
};

// ---------- John 5: five porches, many who wait, and all look at one ring in the water ----------
const stirred = (): Opening => {
  /** Someone who lies on a mat with the head and shoulders raised (dir 1: the head is on the left). */
  const lies = (x: number, y: number, s: number, dir: 1 | -1 = 1) => { const put = (pts: P[]) => move(pts, x, y, dir * s, s); return solid(put([[-30, 0], [32, 0], [30, 4], [-28, 4]]), 'ochre', 1.4) + blot(put([[-13, 0], [-20, -10], [-17, -16], [-11, -16], [-3, -9], [9, -7], [18, -6], [28, -5], [29, 0]])) + head(...put([[-18, -22]])[0], 5.2 * s) + ink(put([[-15, -12], [-23, -5], [-24, 0]]), { w: 2.6 * Math.sqrt(s) }); };
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, porches: [number, number, number, number], roof: number, pool: P[], centre: [number, number, number], sick: string, front: string, w: number) => {
    const [x0, step, gap, spring] = porches; const [cx, cy, r] = centre;
    const arch = (i: number) => { const a = x0 + i * step; const m = a + gap / 2; const o: P[] = [[a, floor], [a, spring], [a + gap * 0.14, spring - gap * 0.3], [m, spring - gap * 0.44], [a + gap * 0.86, spring - gap * 0.3], [a + gap, spring], [a + gap, floor]]; const c: P[] = [[a, floor], ...curve(o.slice(1, 6), false, 5), [a + gap, floor]]; return `<g data-c="porch">${shape('wash paper', c, false)}${shape('wash deeper', c, false)}${ink([[a, floor], [a + 0.01, floor], ...o.slice(1, 6), [a + gap, floor]], 1.8)}</g>`; };
    const wallL = x0 - (step - gap); const wallR = x0 + 5 * step;
    return [ink([[L, roof + 26], [(L + wallL) / 2, roof + 10], [wallL, roof + 20]], 1.4), ink([[wallR, roof + 20], [(R + wallR) / 2, roof + 8], [R, roof + 24]], 1.4), solid([[wallL, floor], [wallL, roof], [wallR, roof], [wallR, floor]], 'shade', 2), ...[0, 1, 2, 3, 4].map(arch), solid([[wallL - 6, roof + 2], [wallL - 6, roof - 9], [wallR + 6, roof - 9], [wallR + 6, roof + 2]], 'ochre', 1.8), land('glow', L, R, floor, bottom), sick,
      solid(pool, 'water', 2.2), ink(ring(cx, cy, r * 2.5, r * 0.8, 20), { w: 1.4, closed: true }), thread([...ring(cx, cy, r * 1.6, r * 0.5, 18), [cx + r * 1.6, cy + 1]], { w, taper: 0.2 }), ink(ring(cx, cy, r * 0.7, r * 0.2, 12), { w: 1.4, closed: true }), front].join('');
  };
  return {
    ref: 'John 5:2-7',
    wide: draw(-130, 520, -60, 158, 289, [18, 73, 56, 104], 60, [[70, 252], [104, 190], [330, 190], [372, 252]], [216, 218, 32], person(40, 157, 56) + sits(66, 158, 48) + lies(120, 168, 0.8) + sits(186, 164, 50) + lies(262, 168, 0.8, -1) + sits(292, 158, 46, -1) + veiled(338, 158, 56) + sits(362, 164, 48, -1) + sits(-36, 190, 56) + lies(440, 186, 0.9, -1), lies(36, 268, 1.2), 4),
    tall: draw(-150, 600, -130, 330, 689, [22, 84, 66, 222], 142, [[60, 560], [104, 424], [360, 424], [410, 560]], [232, 484, 44], person(44, 329, 100) + sits(78, 336, 86) + lies(150, 352, 1.25) + sits(218, 338, 84) + lies(306, 352, 1.25, -1) + veiled(372, 330, 100) + sits(408, 342, 86, -1) + sits(24, 420, 96) + sits(432, 430, 96, -1), lies(96, 640, 2), 5.2),
  };
};

// ---------- Luke 17: ten men far off, and ten voices that become one ----------
const farOff = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, village: string, group: string, ten: [number, number, number, number][], meet: P, end: P, grass: string, w: number) => {
    const voice = ([x, y, h]: [number, number, number, number], i: number) => thread([[x + (x < meet[0] ? 0.8 : -0.8) * h * 0.12, y - h * 0.98], [x + (meet[0] - x) * 0.32, y - h - (y - h - meet[1]) * 0.42 + (rnd(i) - 0.5) * 6], [meet[0] + (x - meet[0]) * 0.1, meet[1] + 12 + rnd(i + 5) * 6], [meet[0], meet[1]]], { w: w * 0.6, taper: 0.15 });
    const man = ([x, y, h, pose]: [number, number, number, number]) => `<g data-c="man">${person(x, y, h)}</g>${pose === 1 ? arm(x, y, h, [[2.6, -14.4], [5.6, -15], [6.4, -20]], 1.9) + arm(x, y, h, [[-2.6, -14.4], [-5.6, -15], [-6.4, -20]], 1.9) : pose === 2 ? arm(x, y, h, [[2.6, -14.4], [6, -15.4], [6.6, -21]], 1.9) : pose === 3 ? arm(x, y, h, [[-2.6, -14.4], [-6, -13], [-7, -17.6]], 1.9) : pose === 4 ? line([[x + h * 0.28, y], [x + h * 0.27, y - h * 0.72]], 2.2) + arm(x, y, h, [[2.4, -14], [4.8, -12.4], [6.6, -13.6]], 1.9) : ''}`;
    return [ink(hills, 1.5), field('glow', ground, bottom, 5), ink(ground, 1.7), village, group, grass, ...ten.map(voice), thread([meet, [(meet[0] + end[0]) / 2, (meet[1] + end[1]) / 2 - 1], end], { w: w * 1.2, taper: 0.2 }), ...ten.map(man)].join('');
  };
  const house = (x: number, y: number, a: number, b: number) => solid(box(x, y, a, b), 'ochre', 1.7) + solid(box(x + a * 0.36, y, a * 0.24, b * 0.56), 'shade', 1.3);
  return {
    ref: 'Luke 17:11-13',
    wide: draw([[-130, 66], [-30, 44], [80, 62], [190, 34], [300, 54], [410, 34], [520, 50]], [[-130, 112], [0, 106], [120, 98], [220, 94], [330, 100], [520, 110]], 289, house(118, 98, 34, 26) + house(250, 97, 40, 32) + house(294, 101, 32, 24) + house(84, 101, 30, 20), person(203, 112, 34) + person(190, 109, 32) + person(216, 109, 32) + person(228, 112, 33) + person(178, 112, 32), [[22, 262, 82, 0], [60, 274, 86, 1], [98, 264, 82, 0], [135, 276, 86, 2], [172, 266, 84, 0], [212, 276, 86, 1], [250, 264, 82, 0], [288, 275, 86, 3], [326, 264, 83, 0], [364, 274, 86, 4]], [203, 146], [203, 116], tufts([[70, 150], [320, 146], [20, 176], [366, 170], [-60, 200], [440, 190]], 0.8), 3.4),
    tall: draw([[-150, 160], [-30, 116], [90, 148], [210, 92], [320, 134], [450, 96], [600, 126]], [[-150, 236], [0, 226], [140, 212], [250, 208], [380, 216], [600, 232]], 689, house(120, 212, 54, 44) + house(292, 212, 62, 54) + house(362, 218, 50, 40) + house(62, 220, 50, 36), person(236, 242, 60) + person(214, 236, 57) + person(258, 236, 57) + person(280, 242, 58) + person(192, 242, 57), [[52, 506, 126, 1], [138, 498, 122, 0], [226, 508, 126, 2], [314, 498, 122, 0], [398, 506, 126, 3], [46, 672, 140, 0], [134, 680, 144, 1], [226, 670, 140, 0], [316, 680, 144, 2], [402, 670, 140, 4]], [236, 296], [236, 248], tufts([[60, 330], [390, 320], [30, 400], [430, 400]], 1.4), 4.6),
  };
};

// ---------- Mark 10: seen past the backs of the disciples, the children come hand in hand on one line ----------
const heldBack = (): Opening => {
  type Kid = [number, number, number, 'k' | 'm' | 'v'];
  const draw = (hills: P[], ground: P[], bottom: number, way: P[], comers: Kid[], left: [number, number, number, string], right: [number, number, number, string], arms: [P[], P[]], grass: string, w: number) => {
    const wall = ([x, y, h, cls]: [number, number, number, string]) => { const s = h / 24; const o = move([[-5, 6], [-4.6, -7], [-4.4, -13], [-3.4, -16], [-1.2, -17.8], [1.2, -17.8], [3.4, -16], [4.4, -13], [4.6, -7], [5, 6]], x, y, s); return shape('wash paper', o) + shape(`wash ${cls}`, o) + ink(o, { w: 2.2, closed: true }) + strokes([move([[-2, -11], [-2.4, 2]], x, y, s), move([[1.6, -12], [2.2, 1]], x, y, s)], 1.4) + head(x, y - 20.8 * s, 3 * s); };
    const sleeve = (pts: P[], k: number, cls: string) => { const [a, b, c] = pts; return `${['wash paper', `wash ${cls}`].map((q) => shape(q, [[a[0], a[1] - k], [b[0], b[1] - k * 0.8], [c[0], c[1] - k * 0.66], [c[0], c[1] + k * 0.8], [b[0], b[1] + k * 1.1], [a[0], a[1] + k * 1.3]], true, 4)).join('')}${ink([[a[0], a[1] - k], [b[0], b[1] - k * 0.8], [c[0], c[1] - k * 0.66], [c[0], c[1] + k * 0.8], [b[0], b[1] + k * 1.1], [a[0], a[1] + k * 1.3]], { w: 2, closed: true })}`; };
    /** A flat hand with the fingers up, as one holds it out to stop somebody. */
    const palm = (pts: P[], k: number) => { const [, b, c] = pts; const d = Math.sign(c[0] - b[0]); const [x, y] = [c[0] + d * 8 * k, c[1] + 5 * k]; const put = (q: P[]) => move(q, x, y, d * k, k);
      const finger = (a: P, e: P, g: number) => { const [u, v] = [e[0] - a[0], e[1] - a[1]]; const l = Math.hypot(u, v); const n: P = [(-v / l) * g, (u / l) * g]; const m: P = [(u / l) * g, (v / l) * g]; return put([[a[0] - n[0], a[1] - n[1]], [e[0] - n[0], e[1] - n[1]], [e[0] - n[0] * 0.6 + m[0] * 0.8, e[1] - n[1] * 0.6 + m[1] * 0.8], [e[0] + n[0] * 0.6 + m[0] * 0.8, e[1] + n[1] * 0.6 + m[1] * 0.8], [e[0] + n[0], e[1] + n[1]], [a[0] + n[0], a[1] + n[1]]]); };
      const parts = [put([[-6, 2.4], [-8.6, -3], [-9.6, -10], [-9.2, -20], [9.2, -20], [9.6, -10], [8, -2], [4, 2.8]]), finger([-6.9, -18], [-8.2, -33], 2.2), finger([-2.4, -18], [-2.8, -38], 2.3), finger([2.4, -18], [2.7, -37.4], 2.3), finger([6.9, -18], [8, -32], 2.1), finger([8, -5], [15.6, -17], 2.4)];
      return parts.map((q) => ink(q, { w: 4, closed: true }).replace('class="ink"', 'class="wash glow"')).join('') + parts.map((q) => blot(q, false)).join(''); };
    const k = left[2] * 0.052; const kh = left[2] * 0.0046;
    return [ink(hills, 1.5), field('glow', ground, bottom, 5), ink(ground, 1.7), grass, thread(way, { w, taper: 0.3 }), ...comers.map(([x, y, h, q]) => (q === 'k' ? person(x, y, h) : q === 'v' ? veiled(x, y, h) : veiled(x, y, h) + blot(move([[1, -11], [6, -12.4], [7, -10], [2, -8.6]], x, y, h / 24)) + dot(x + h * 0.27, y - h * 0.55, h * 0.07))),
      palm(arms[0], kh), sleeve(arms[0], k, left[3]), palm(arms[1], kh), sleeve(arms[1], k, right[3]), wall(left), wall(right)].join('');
  };
  return {
    ref: 'Mark 10:13',
    wide: draw([[-130, 70], [-40, 48], [60, 66], [160, 36], [260, 58], [360, 38], [520, 56]], [[-130, 104], [0, 100], [195, 92], [390, 98], [520, 104]], 289, [[210, 94], [206, 108], [182, 116], [176, 128], [204, 136], [220, 146], [196, 160], [170, 168], [182, 182], [206, 190]], [[220, 112, 36, 'v'], [205, 115, 20, 'k'], [168, 126, 40, 'm'], [184, 130, 22, 'k'], [234, 150, 46, 'v'], [215, 152, 27, 'k'], [150, 176, 52, 'v'], [171, 180, 30, 'k'], [186, 194, 32, 'k'], [210, 196, 33, 'k'], [240, 188, 54, 'm']], [40, 288, 250, 'deep'], [356, 292, 256, 'shade'], [[[62, 176], [108, 246], [166, 252]], [[332, 176], [288, 250], [230, 256]]], tufts([[110, 122], [290, 120], [140, 112]], 0.7), 3.6),
    tall: draw([[-150, 170], [-40, 124], [70, 156], [180, 100], [300, 142], [420, 104], [600, 136]], [[-150, 236], [0, 230], [225, 214], [450, 226], [600, 236]], 689, [[250, 218], [240, 256], [190, 280], [184, 316], [246, 336], [272, 366], [214, 400], [168, 424], [196, 470], [244, 496]], [[266, 270, 72, 'v'], [240, 276, 40, 'k'], [176, 306, 80, 'm'], [206, 318, 44, 'k'], [292, 376, 94, 'v'], [258, 380, 54, 'k'], [142, 448, 108, 'v'], [178, 454, 60, 'k'], [208, 498, 66, 'k'], [258, 506, 70, 'k'], [308, 486, 112, 'm']], [44, 690, 440, 'deep'], [412, 696, 450, 'shade'], [[[84, 480], [124, 592], [170, 600]], [[372, 480], [330, 598], [286, 604]]], tufts([[110, 290], [350, 300], [90, 250], [390, 262]], 1.3), 5),
  };
};

// ---------- Mark 10: he sits by the road, the crowd stands between, and his voice goes over their heads ----------
const roadside = (): Opening => {
  const palmTree = (x: number, y: number, h: number, lean: number) => { const t: P = [x + lean, y - h]; const k = h / 100; return ink([[x, y], [x + lean * 0.3, y - h * 0.5], t], { w: 6 * Math.sqrt(k), taper: 0 }) + strokes([-168, -146, -120, -92, -62, -36, -14].map((d, i): P[] => { const a = (d * Math.PI) / 180; const l = (34 + rnd(i + x) * 8) * k; return [t, [t[0] + Math.cos(a) * l * 0.6, t[1] + Math.sin(a) * l * 0.6 - 4 * k], [t[0] + Math.cos(a) * l * 1.15, t[1] + Math.sin(a) * l * 0.5 + 12 * k]]; }), 5 * Math.sqrt(k)); };
  const draw = (hills: P[], ground: P[], roadTop: P[], bottom: number, near: P[], trees: string, folk: [number, number, number, boolean][], hush: string, cloak: P[], coins: [number, number][], man: [number, number, number], voice: P[], w: number) => {
    const [x, y, h] = man;
    return [ink(hills, 1.5), field('glow', ground, bottom, 5), ink(ground, 1.7), trees, field('paper', roadTop, bottom, 5), ink(roadTop, 1.4), ...folk.sort((a, b) => a[1] - b[1]).map(([a, b, c, v]) => (v ? veiled(a, b, c, 0.5) : person(a, b, c, 0.6))), hush, field('ochre', near, bottom, 5), ink(near, 1.7), solid(cloak, 'deep', 1.9, true), coins.map(([a, b]) => solid(ring(a, b, h * 0.03, h * 0.02, 9), 'ochre', 1.2, true)).join(''),
      sits(x, y, h), arm(x, y, h, [[0.6, -10.4], [5, -13.4], [10, -12.4]], 2.2), thread(voice, { w, taper: 0.4 })].join('');
  };
  return {
    ref: 'Mark 10:46-48',
    wide: draw([[-130, 60], [-20, 40], [100, 56], [210, 30], [320, 46], [420, 28], [520, 42]], [[-130, 100], [100, 96], [300, 100], [520, 96]], [[-130, 128], [120, 124], [320, 128], [520, 124]], 289, [[-130, 226], [40, 216], [180, 224], [330, 214], [520, 222]], palmTree(320, 104, 92, 8) + palmTree(352, 102, 74, -6) + palmTree(44, 104, 80, -8) + palmTree(-60, 104, 90, 6) + palmTree(450, 104, 86, 8), [[-96, 172, 66, false], [-62, 180, 70, true], [-28, 172, 66, false], [6, 181, 70, false], [38, 173, 66, true], [70, 180, 70, false], [200, 173, 66, true], [230, 181, 70, false], [262, 172, 66, false], [292, 180, 70, true], [324, 173, 66, false], [356, 181, 70, false], [390, 172, 66, true], [424, 181, 70, false], [456, 173, 66, false]], person(122, 194, 76, -0.5) + arm(122, 194, 76, [[-2.4, -14.4], [-6.4, -13], [-9.6, -9.4]], 2) + person(164, 190, 74, -0.6) + arm(164, 190, 74, [[-2.4, -14.4], [-6.4, -14], [-9.6, -11.4]], 2), [[70, 274], [96, 254], [142, 250], [184, 256], [178, 276], [130, 284]], [[126, 266], [140, 270], [152, 262]], [56, 282, 98], [[70, 214], [84, 160], [118, 108], [190, 82], [270, 80], [336, 98], [392, 138]], 4),
    tall: draw([[-150, 130], [-20, 90], [100, 122], [220, 74], [340, 108], [460, 70], [600, 100]], [[-150, 230], [100, 222], [320, 230], [600, 222]], [[-150, 320], [120, 312], [340, 320], [600, 312]], 689, [[-150, 520], [40, 504], [200, 516], [360, 500], [600, 514]], palmTree(364, 238, 176, 14) + palmTree(420, 234, 140, -10) + palmTree(60, 236, 150, -14) + palmTree(-70, 238, 160, 10) + palmTree(520, 236, 160, 10), [[-90, 420, 132, false], [-36, 436, 138, true], [20, 420, 132, false], [72, 436, 138, false], [280, 422, 132, true], [332, 438, 138, false], [384, 422, 132, false], [434, 438, 138, true], [488, 424, 134, false], [540, 438, 138, false]], person(148, 474, 150, -0.5) + arm(148, 474, 150, [[-2.4, -14.4], [-6, -13], [-8.6, -9.4]], 2) + person(222, 466, 146, -0.6) + arm(222, 466, 146, [[-2.4, -14.4], [-6, -14], [-9, -11.4]], 2), [[120, 654], [164, 616], [240, 606], [318, 618], [310, 656], [220, 676]], [[216, 640], [242, 648], [262, 632]], [92, 668, 214], [[112, 516], [120, 400], [156, 290], [230, 226], [320, 216], [400, 252], [452, 320]], 5.4),
  };
};

// ---------- John 11: from inside the open tomb: day in the doorway, and the thread that comes in ----------
const fromInside = (): Opening => {
  const draw = (L: number, R: number, top: number, bottom: number, mouth: P[], stone: [number, number, number], day: { ground: P[]; hills: P[]; folk: string }, rock: P[][], floor: P[], call: P[], w: number) => {
    const hole = curve(mouth, true, 4);
    const [sx, sy, r] = stone;
    const inHole = ([a, b]: P) => hole.reduce((odd, [x1, y1], i) => { const [x2, y2] = hole[(i + 1) % hole.length]; return (y1 > b) !== (y2 > b) && a < ((x2 - x1) * (b - y1)) / (y2 - y1) + x1 ? !odd : odd; }, false);
    const rim = ring(sx, sy, r, r, 72).filter(inHole).sort((p, q) => p[1] - q[1]);
    const jamb = hole.filter(([a, b]) => Math.hypot(a - sx, b - sy) < r).sort((p, q) => q[1] - p[1]);
    return [flat('deeper', L, R, top, bottom - 6), field('deep', floor, bottom, 5), ink(floor, 1.8), strokes(rock, 1.7), `<g class="salt">${shape('wash paper', hole, false)}${ink(day.hills, 1.4)}${shape('wash shade', [...curve(day.ground, false, 6), ...hole.filter(([, b]) => b > day.ground[0][1] + 1).sort((p, q) => q[0] - p[0])], false)}${day.folk}${shape('wash deep', [...rim, ...jamb], false)}${ink(rim, 2.2)}</g>`, ink(mouth, { w: 2.6, closed: true }), thread(call, { w, taper: 0.6 })].join('');
  };
  return {
    ref: 'John 11:38-43',
    wide: draw(-130, 520, -60, 289, [[136, 214], [128, 160], [134, 104], [160, 66], [202, 52], [246, 64], [272, 102], [278, 160], [268, 214], [202, 219]], [312, 158, 66], { ground: [[131, 176], [200, 172], [277, 176]], hills: [[132, 134], [160, 122], [196, 136], [240, 118], [276, 130]], folk: person(204, 212, 74) + veiled(166, 200, 58, 0.4) + veiled(150, 206, 60, 0.4) + person(234, 199, 54, -0.3) }, [[[20, 20], [44, 44], [40, 76]], [[72, 8], [90, 30]], [[30, 120], [56, 134], [60, 164]], [[330, 18], [352, 44], [346, 70]], [[352, 120], [372, 150]], [[96, 96], [106, 126]], [[286, 20], [270, 36]], [[-60, 60], [-30, 90]], [[440, 60], [420, 100]], [[180, 10], [204, 24]]], [[-130, 236], [0, 230], [100, 220], [200, 219], [300, 220], [400, 230], [520, 236]], [[204, 156], [194, 184], [188, 214], [160, 236], [106, 246], [76, 262], [92, 276]], 4.2),
    tall: draw(-150, 600, -130, 689, [[118, 470], [106, 370], [112, 260], [150, 180], [220, 150], [290, 176], [330, 256], [338, 370], [326, 470], [220, 478]], [424, 372, 142], { ground: [[108, 400], [220, 392], [336, 400]], hills: [[108, 310], [150, 290], [210, 316], [270, 284], [336, 306]], folk: person(214, 466, 146) + veiled(160, 440, 112, 0.4) + veiled(134, 454, 116, 0.4) + person(268, 438, 104, -0.3) }, [[[30, 60], [66, 100], [60, 150]], [[120, 40], [146, 84]], [[24, 260], [60, 290], [66, 350]], [[380, 50], [410, 100], [400, 150]], [[420, 230], [440, 280]], [[70, 420], [84, 450]], [[260, 60], [240, 96]], [[-70, 160], [-40, 220]], [[520, 160], [490, 230]]], [[-150, 520], [0, 504], [110, 482], [220, 478], [334, 482], [450, 504], [600, 520]], [[212, 356], [204, 410], [204, 470], [170, 520], [100, 544], [80, 590], [130, 626], [196, 640]], 5.6),
  };
};

// ---------- John 3 and 4, Luke 19: a night, a noon and a tree, and one thread that finds all three ----------
const three = (): Opening => {
  const tree = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); const crown = put([[-58, -84], [-64, -108], [-46, -132], [-18, -146], [16, -146], [46, -132], [62, -108], [56, -84], [30, -74], [6, -80], [-24, -74]]); return solid(crown, 'deep', 2, true) + solid(put([[-10, 0], [-7, -34], [-9, -58], [-30, -82], [-24, -86], [-2, -68], [2, -92], [8, -92], [8, -66], [30, -84], [35, -79], [11, -54], [9, -30], [13, 0]]), 'ochre', 1.8, true) + strokes([[-44, -108], [-20, -128], [18, -126], [44, -106], [34, -96], [-34, -92]].map(([a, b]) => put([[a, b], [a + 5, b - 3], [a + 10, b + 1]])), 1.4); };
  const well = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return solid(put([[-26, 0], [-26, -22], [26, -22], [26, 0]]), 'shade', 1.8) + strokes([put([[-26, -11], [26, -11]]), put([[-8, -22], [-8, -11]]), put([[10, -11], [10, 0]])], 1.2) + solid(put(ring(0, -22, 28, 6, 14)), 'deeper', 1.8, true) + line(put([[-22, -24], [-22, -66]]), 3 * s) + line(put([[22, -24], [22, -66]]), 3 * s) + line(put([[-28, -62], [28, -62]]), 3 * s); };
  const jar = (x: number, y: number, s: number) => solid(move([[-5, 0], [-9, -9], [-7, -16], [-3.4, -19], [-4.6, -23], [4.6, -23], [3.4, -19], [7, -16], [9, -9], [5, 0]], x, y, s), 'ochre', 1.6, true);
  return {
    ref: 'John 3:1-2; 4:5-7; Luke 19:1-4',
    wide: [flat('deeper', -130, 126, -60, 236), [[14, 40], [60, 22], [96, 54], [30, 84], [-20, 60], [-60, 30], [112, 20], [-100, 70]].map(([a, b]) => star(a, b, 3)).join(''), moon(84, 96, 12), solid(box(-60, 238, 82, 128), 'shade', 1.9), solid(box(-14, 238, 28, 62), 'glow', 1.6),
      sunny(204, 48, 15), ink([[126, 178], [170, 164], [220, 174], [262, 160]], 1.4), ink([[262, 172], [320, 150], [390, 166], [450, 148], [520, 160]], 1.4), field('glow', [[-130, 236], [126, 236], [262, 236], [520, 236]], 289, 5), ink([[-130, 236], [195, 237], [520, 236]], 1.7), line([[126, -60], [126, 236]], 1.8), line([[262, -60], [262, 236]], 1.8),
      person(66, 266, 104, -0.4), lamp(36, 206, 1), arm(66, 266, 104, [[-2.4, -14.2], [-4.8, -12], [-6.6, -13.4]], 1.9), well(168, 254, 0.94), veiled(226, 264, 100, -0.3), jar(246, 270, 1.1), tree(322, 250, 1.12), person(352, 152, 40, -0.6), arm(352, 152, 40, [[-2.4, -14], [-5, -15], [-6, -11]], 1.8),
      thread([[-130, 262], [-50, 270], [10, 268], [36, 246], [35, 212], [44, 226], [84, 276], [130, 278], [158, 262], [150, 232], [160, 196], [168, 194], [176, 206], [177, 236], [206, 278], [270, 280], [306, 268], [316, 236], [314, 200], [324, 176], [344, 154]], { w: 3.6, taper: 0.3 }), crowd([[278, 272, 40], [292, 276, 42], [366, 274, 42], [380, 278, 44], [398, 272, 42], [416, 277, 44], [440, 273, 42]])].join(''),
    tall: [flat('deeper', -150, 600, -130, 196), [[60, 40], [150, 24], [240, 60], [330, 30], [180, 100], [30, 110], [-60, 60], [500, 50], [410, 130]].map(([a, b]) => star(a, b, 4.4)).join(''), moon(384, 70, 20), solid(box(20, 198, 120, 150), 'shade', 2), solid(box(74, 198, 40, 84), 'glow', 1.7), field('glow', [[-150, 196], [600, 196]], 234, 5), line([[-150, 196], [600, 196]], 1.8),
      field('paper', [[-150, 234], [225, 234], [600, 234]], 470, 5), line([[-150, 234], [600, 234]], 2), sunny(70, 284, 20), ink([[-150, 356], [-20, 330], [110, 350], [240, 320], [360, 344], [480, 322], [600, 340]], 1.5), town(372, 342, 0.8), field('glow', [[-150, 412], [225, 410], [600, 412]], 464, 5), ink([[-150, 412], [225, 410], [600, 412]], 1.7),
      field('paper', [[-150, 464], [225, 464], [600, 464]], 689, 5), line([[-150, 464], [600, 464]], 2), ink([[-150, 580], [-20, 556], [120, 574], [260, 548], [400, 570], [600, 552]], 1.5), field('glow', [[-150, 646], [225, 644], [600, 646]], 689, 5), ink([[-150, 646], [225, 644], [600, 646]], 1.7),
      person(224, 222, 142, -0.4), lamp(180, 142, 1.4), arm(224, 222, 142, [[-2.4, -14.2], [-5, -12], [-6.8, -13.2]], 1.9), well(150, 446, 1.36), veiled(262, 452, 142, -0.3), jar(306, 454, 1.7), tree(290, 668, 1.24), person(330, 562, 50, -0.6), arm(330, 562, 50, [[-2.4, -14], [-5, -15], [-6, -11]], 1.8),
      thread([[-150, 226], [0, 218], [120, 222], [172, 206], [178, 150], [190, 170], [262, 226], [380, 224], [420, 280], [404, 372], [340, 456], [220, 458], [132, 446], [138, 396], [150, 360], [162, 384], [164, 418], [120, 454], [56, 480], [40, 560], [110, 660], [230, 676], [284, 652], [280, 600], [300, 574], [322, 562]], { w: 5, taper: 0.3 }), crowd([[60, 672, 60], [84, 680, 62], [150, 674, 60], [376, 674, 60], [404, 682, 64], [432, 674, 60], [470, 680, 62], [-20, 676, 60]])].join(''),
  };
};

// ---------- Luke 6: day breaks on the mountain, and the line on the ground gathers twelve out of many ----------
const chosen = (): Opening => {
  const draw = (hills: P[], sun: [number, number, number], top: P[], bottom: number, mid: P, rx: number, ry: number, hs: [number, number], one: number, many: string, grass: string, w: number) => {
    const spot = (deg: number): P => { const a = (deg * Math.PI) / 180; return [mid[0] + Math.cos(a) * rx, mid[1] + Math.sin(a) * ry]; };
    const path = Array.from({ length: 181 }, (_, i) => spot(128 + (i * 284) / 180)); const far = path.reduce<number[]>((all, q, i) => [...all, i ? all[i - 1] + Math.hypot(q[0] - path[i - 1][0], q[1] - path[i - 1][1]) : 0], []);
    const twelve = Array.from({ length: 12 }, (_, i) => path[far.findIndex((d) => d >= (far[180] * i) / 11 - 0.01)]).map(([x, y], i) => [x, y, hs[0] + ((hs[1] - hs[0]) * (y - mid[1] + ry)) / (2 * ry) + (rnd(i + 2) - 0.5) * 8] as [number, number, number]).sort((a, b) => a[1] - b[1]);
    const row = Array.from({ length: 25 }, (_, i) => spot(116 + (i * 308) / 24)).map(([x, y]): P => [x, y + 2]);
    return [sunny(...sun), field('shade', hills, bottom, 5), ink(hills, 1.5), field('glow', top, bottom, 5), ink(top, 1.8), grass, thread(row, { w, taper: 0.3 }), ...twelve.filter(([, y]) => y <= mid[1] + 6).map((q) => `<g data-c="apostle">${person(...q)}</g>`), person(mid[0], mid[1], one), arm(mid[0], mid[1], one, [[2.4, -14.4], [5.4, -12.6], [8, -14.6]], 1.9), ...twelve.filter(([, y]) => y > mid[1] + 6).map((q) => `<g data-c="apostle">${person(...q)}</g>`), many].join('');
  };
  return {
    ref: 'Luke 6:12-13; Mark 3:13-14',
    wide: draw([[-130, 92], [-40, 68], [50, 86], [140, 58], [240, 74], [330, 50], [420, 70], [520, 56]], [318, 50, 20], [[-130, 190], [-40, 150], [60, 118], [195, 106], [330, 118], [430, 150], [520, 190]], 289, [195, 192], 158, 68, [54, 74], 70, crowd([[-6, 284, 34], [14, 280, 34], [370, 282, 34], [390, 286, 36], [-30, 286, 34], [410, 280, 34], [-54, 282, 34], [436, 286, 35], [352, 287, 34], [34, 287, 34]]), tufts([[180, 274], [212, 282], [-20, 214], [420, 214]], 0.9), 4),
    tall: draw([[-150, 210], [-30, 160], [90, 196], [200, 130], [320, 176], [430, 126], [600, 160]], [358, 132, 32], [[-150, 400], [-30, 320], [100, 262], [225, 246], [350, 262], [480, 320], [600, 400]], 689, [225, 434], 170, 164, [88, 120], 112, crowd([[30, 672, 60], [58, 680, 62], [88, 670, 60], [350, 672, 60], [380, 680, 62], [410, 670, 60], [436, 680, 62], [-20, 676, 60], [470, 672, 60], [8, 682, 62], [322, 682, 62], [118, 682, 60]]), tufts([[200, 640], [250, 656], [30, 344], [430, 350]], 1.5), 5.4),
  };
};

// ---------- Luke 7: the dinner as she sees it: his feet, her two hands, and the thread is the way she came ----------
const atHisFeet = (): Opening => {
  const draw = (L: number, R: number, top: number, floor: number, bottom: number, door: [number, number, number], far: string, couch: { edge: [number, number, number]; end: [number, number, number]; h: number }, guest: { body: P[]; head: [number, number, number]; reach: P[]; folds: P[][]; rest: P[] }, feet: [number, number, number], hands: [number, number, number, number], way: P[], w: number) => {
    const [dx, dw, dh] = door; const [fx, fy, s] = feet; const [ax, bx, hy, k] = hands; const [x0, x1, y0] = couch.edge; const [u0, u1, v0] = couch.end; const h = couch.h;
    /** A sole: the heel below, the ball above, and five short toes. */
    const sole = (x: number, deg: number, d: 1 | -1) => { const put = (pts: P[]) => move(turn(pts.map(([a, b]): P => [a * d, b]), deg), x, fy, s);
      const toes: [number, number, number][] = [[-8.6, -33, 5], [-0.6, -35, 3.7], [5.4, -33.4, 3.3], [10.4, -30, 3], [14.4, -25.4, 2.7]];
      return solid(put([[-8, 26], [-10, 14], [-8, 0], [-11, -14], [-12, -25], [-4, -30], [8, -28], [14.6, -20], [13, -8], [9, 4], [9.4, 16], [7, 27], [0, 31]]), 'ochre', 1.9 * Math.sqrt(s), true) + toes.map(([a, b, q]) => solid(put(ring(a, b, q, q * 1.12, 10)), 'ochre', 1.6 * Math.sqrt(s), true)).join('') + strokes([put([[-7, -13], [0, -15], [8, -11]]), put([[-4, 20], [1, 22.6], [5, 19]])], 1.3 * Math.sqrt(s)); };
    /** An open hand with the palm up, its fingers toward the middle. */
    const hand = (x: number, d: 1 | -1) => { const put = (pts: P[]) => move(turn(pts, -24).map(([a, b]): P => [a * d, b]), x, hy, k);
      return solid(put([[-46, 14], [-24, 9], [-10, 1], [-5, -11], [0, -16], [4, -13], [2, -3], [6, 2], [20, 3], [34, -2], [43, -7], [47, -4], [43, 5], [28, 14], [8, 20], [-16, 23], [-46, 30]]), 'ochre', 1.9 * Math.sqrt(k), true) + strokes([put([[16, 8], [30, 4], [41, -2]]), put([[14, 13], [27, 9.4], [38, 4]])], 1.3 * Math.sqrt(k)) + solid(put([[-34, 2], [-31, 20], [-36, 38], [-80, 56], [-170, 74], [-170, 12], [-80, 4]]), 'shade', 2.1, true); };
    const frame = box(dx, floor, dw, dh);
    const leg = (x: number, y: number) => solid(box(x, y + h * 2.3, h * 0.34, h * 1.5), 'ochre', 1.7);
    return [flat('glow', L, R, top, floor), land('ochre', L, R, floor, bottom), shape('wash paper', frame, false), shape('wash deep', frame, false), line(frame, 2), far, thread(way, { w, taper: 0.4 }),
      leg(u1 - h * 0.5, v0 - h * 0.6), leg(x0 + h * 0.2, y0), leg(x1 - h * 0.54, y0), solid([[x0, y0], [u0, v0], [u1, v0], [x1, y0]], 'deep', 2), solid([[x1, y0], [u1, v0], [u1, v0 + h * 0.7], [x1, y0 + h]], 'deeper', 2), solid([[x0, y0], [x1, y0], [x1, y0 + h], [x0, y0 + h]], 'deeper', 2),
      strokes([0.2, 0.4, 0.6, 0.8].map((u): P[] => [[x0 + (x1 - x0) * u, y0 + h * 0.2], [x0 + (x1 - x0) * u, y0 + h * 0.8]]), 1.6),
      solid(guest.rest, 'shade', 1.9, true), ink(guest.reach, { w: h * 0.42, taper: 0.4 }), blot(guest.body), head(...guest.head), strokes(guest.folds, 1.7 * Math.sqrt(s), 'wash paper'), sole(fx + 15 * s, 15, 1), sole(fx - 15 * s, 3, -1), hand(ax, 1), hand(bx, -1)].join('');
  };
  const dish = (x: number, y: number, s: number) => solid(move([[-16, 0], [-12, 8], [12, 8], [16, 0], [0, -2]], x, y, s), 'paper', 1.6, true); const loaf = (x: number, y: number, s: number) => solid(ring(x, y, 11 * s, 6 * s, 10), 'ochre', 1.6, true);
  const table = (x: number, y: number, a: number, s: number) => line([[x + 14 * s, y], [x + 14 * s, y + 44 * s]], 3 * s) + line([[x + a - 14 * s, y], [x + a - 14 * s, y + 44 * s]], 3 * s) + solid([[x, y - 6 * s], [x + a, y - 6 * s], [x + a, y + 2 * s], [x, y + 2 * s]], 'paper', 1.8);
  return {
    ref: 'Luke 7:36-38',
    wide: draw(-130, 520, -60, 150, 289, [26, 50, 104], person(336, 122, 64) + person(376, 122, 64) + person(420, 122, 64) + table(294, 124, 190, 1) + dish(316, 110, 0.9) + loaf(352, 112, 0.9) + dish(384, 110, 0.9) + loaf(430, 112, 0.9), { edge: [112, 262, 206], end: [190, 296, 146], h: 17 }, { body: [[148, 203], [146, 178], [160, 156], [184, 138], [206, 122], [213, 100], [221, 88], [234, 83], [248, 87], [258, 99], [262, 118], [272, 140], [272, 166], [258, 190], [240, 204], [200, 208]], head: [236, 68, 12.6], reach: [[254, 98], [272, 112], [290, 112], [304, 104]], folds: [[[224, 118], [226, 138], [240, 160]], [[252, 134], [256, 152], [246, 176]], [[206, 136], [216, 152], [222, 172]]], rest: [[202, 142], [200, 124], [214, 116], [236, 120], [238, 144], [220, 150]] }, [182, 172, 0.95], [138, 230, 231, 0.86], [[50, 150], [40, 176], [70, 200], [60, 232], [100, 262], [150, 270], [184, 256], [184, 232]], 4),
    tall: draw(-150, 600, -130, 352, 689, [30, 88, 216], person(408, 288, 118) + person(478, 288, 118) + table(352, 292, 260, 1.6) + dish(384, 268, 1.4) + loaf(434, 273, 1.4) + dish(480, 268, 1.4), { edge: [100, 344, 512], end: [216, 396, 372], h: 29 }, { body: [[164, 506], [160, 460], [184, 420], [222, 386], [250, 354], [258, 312], [272, 290], [294, 282], [318, 288], [334, 308], [340, 344], [356, 386], [356, 436], [334, 480], [306, 508], [230, 516]], head: [298, 254, 23], reach: [[326, 308], [346, 326], [364, 304], [372, 278]], folds: [[[278, 340], [282, 378], [304, 420]], [[324, 370], [330, 406], [314, 452]], [[248, 376], [264, 408], [274, 446]]], rest: [[244, 392], [240, 356], [262, 340], [300, 346], [304, 392], [272, 402]] }, [224, 452, 1.66], [142, 306, 560, 1.45], [[74, 352], [50, 410], [84, 462], [60, 540], [110, 620], [180, 646], [226, 620], [226, 566]], 5.4),
  };
};

// ---------- Mark 8: many answers go back to men of the past, one goes straight to him ----------
const answer = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, past: [number, number, number][], group: [number, number, number, number][], peter: [number, number, number], him: [number, number, number], grass: string, w: number, bend: number) => {
    const [px, py, ph] = peter; const [jx, jy, jh] = him; const from = group.slice(-3);
    const said = past.map(([x, y, h], i): P[] => { const [a, b, c] = from[i]; const s: P = [a + c * 0.05, b - c * 1.03]; const e: P = [x + h * 0.26, y - h * 0.3]; return [s, [(s[0] + e[0]) / 2 + bend, (s[1] + e[1]) / 2], e]; });
    return [field('shade', hills, bottom, 5), ink(hills, 1.6), ...past.map(([x, y, h]) => person(x, y, h).replaceAll('class="ink"', 'class="wash deeper"') + line([[x - h * 0.24, y], [x - h * 0.23, y - h * 0.8]], 1.6).replace('class="ink"', 'class="wash deeper"')), field('glow', ground, bottom, 5), ink(ground, 1.7), grass, strokes(said.flatMap((s) => { const c = curve(s, false, 2); const n = 6; return Array.from({ length: n }, (_, i): P[] => [c[Math.floor((i * c.length) / n)], c[Math.floor(((i + 0.56) * c.length) / n)]]); }), w * 0.62, 'wash deeper'), ...group.map(([x, y, h, l]) => person(x, y, h, l)),
      thread([[px + ph * 0.17, py - ph * 0.86], [(px + jx) / 2, py - ph * 0.88], [jx - jh * 0.16, jy - jh * 0.86]], { w, taper: 0.12 }), person(px, py, ph, 0.5), arm(px, py, ph, [[2.4, -14.4], [5.6, -12.4], [8.4, -14]], 1.9), person(jx, jy, jh, -0.2)].join('');
  };
  return {
    ref: 'Mark 8:27-29',
    wide: draw([[-130, 96], [-40, 84], [40, 92], [120, 76], [210, 96], [300, 126], [400, 140], [520, 146]], [[-130, 154], [60, 148], [220, 152], [400, 146], [520, 150]], 289, [[30, 92, 44], [88, 85, 44], [146, 82, 44]], [[-70, 236, 88, 0], [-46, 262, 96, 0], [-22, 234, 88, 0], [2, 262, 96, 0], [106, 262, 96, 0.2], [54, 264, 98, 0], [30, 234, 86, 0], [80, 236, 88, 0], [130, 234, 86, 0]].map((q) => q as [number, number, number, number]), [196, 268, 112], [326, 270, 114], tufts([[250, 276], [270, 226], [360, 214], [160, 200], [230, 196]], 0.9), 4.2, 9),
    tall: draw([[-150, 226], [-40, 200], [80, 214], [190, 176], [300, 210], [420, 262], [600, 290]], [[-150, 330], [60, 320], [240, 328], [450, 318], [600, 326]], 689, [[44, 210, 84], [124, 202, 84], [204, 178, 84]], [[-90, 446, 126, 0], [-54, 520, 136, 0], [10, 524, 138, 0], [78, 522, 138, 0], [-22, 440, 124, 0], [44, 446, 126, 0], [110, 440, 124, 0], [176, 446, 126, 0]].map((q) => q as [number, number, number, number]), [190, 672, 176], [376, 668, 182], tufts([[290, 676], [300, 470], [400, 440], [270, 390], [430, 480]], 1.5), 5.6, 16),
  };
};

// ---------- Mark 9: three on the mountain, and a light that nobody can draw ----------
const summit = (): Opening => {
  const draw = (L: number, R: number, top: number, bottom: number, far: P[], light: [number, number, number], ridge: P[], line0: P[], three: [number, number, number, 1 | -1, 0 | 1][], rock: P[][], w: number) => {
    const [x, y, q] = light; /** An uneven edge of light: no disc and no rays. */
    const glow = (k: number, n: number): P[] => Array.from({ length: 13 }, (_, i): P => { const a = (i / 13) * Math.PI * 2; const l = q * k * (0.93 + rnd(i * 3 + n) * 0.16); return [x + Math.cos(a) * l * 1.25, y + Math.sin(a) * l]; });
    const shade = ([a, b, h]: [number, number, number, 1 | -1, 0 | 1]) => { const d = [a - x, b - y + q * 0.6]; const l = Math.hypot(d[0], d[1]); const [u, v] = [d[0] / l, d[1] / l]; const n: P = [-v, u]; const g = h * 0.17; const m = Math.min(h, (bottom - 9 - b) / v / 1.12); return shape('wash deeper', [[a - n[0] * g, b - n[1] * g], [a + u * m * 0.8 - n[0] * g * 1.4, b + v * m * 0.8 - n[1] * g * 1.4], [a + u * m, b + v * m], [a + u * m * 0.8 + n[0] * g * 1.4, b + v * m * 0.8 + n[1] * g * 1.4], [a + n[0] * g, b + n[1] * g]]); };
    const man = ([a, b, h, d, kneel]: [number, number, number, 1 | -1, 0 | 1]) => (kneel ? sits(a, b, h, d) + arm(a, b, h, [[d * 1, -10.4], [d * 4.6, -13], [d * 4.4, -18]], 2.2) : person(a, b, h, -d * 0.7) + arm(a, b, h, [[d * 2.2, -14.4], [d * 5.2, -16.4], [d * 4, -21.6]], 2) + arm(a, b, h, [[-d * 2.6, -14], [-d * 4.6, -11], [-d * 4, -8]], 2));
    return [flat('deeper', L, R, top, bottom - 6), ink(far, 1.4), `<g class="salt">${shape('wash shade', glow(1.28, 2))}${shape('wash paper', glow(0.98, 4))}</g>`, field('ochre', ridge, bottom, 5), strokes(rock, 1.5), ...three.map(shade), thread(line0, { w, taper: 0.25 }), ...three.map(man)].join('');
  };
  return {
    ref: 'Mark 9:2-3; Luke 9:32',
    wide: draw(-130, 520, -60, 289, [[-130, 214], [-60, 200], [10, 216], [90, 190], [330, 180], [420, 206], [520, 190]], [246, 100, 66], [[-130, 262], [-40, 246], [40, 214], [120, 168], [184, 124], [246, 104], [306, 122], [370, 170], [440, 216], [520, 244]], [[-130, 262], [-40, 246], [40, 214], [120, 168], [184, 124], [246, 104], [306, 122], [370, 170], [440, 216], [520, 244]], [[102, 228, 84, 1, 0], [186, 230, 80, 1, 1], [296, 226, 84, -1, 0]], [[[60, 250], [76, 240], [84, 246]], [[350, 216], [364, 206], [374, 214]], [[232, 180], [246, 172], [256, 178]], [[400, 262], [418, 252], [428, 258]], [[20, 276], [40, 268], [50, 274]]], 4.4),
    tall: draw(-150, 600, -130, 689, [[-150, 470], [-60, 440], [20, 466], [100, 420], [380, 410], [480, 450], [600, 424]], [236, 230, 112], [[-150, 600], [-60, 540], [40, 450], [120, 340], [180, 262], [236, 236], [300, 260], [366, 340], [450, 450], [540, 540], [600, 580]], [[-150, 600], [-60, 540], [40, 450], [120, 340], [180, 262], [236, 236], [300, 260], [366, 340], [450, 450], [540, 540], [600, 580]], [[122, 500, 150, 1, 0], [226, 580, 150, 1, 1], [340, 510, 150, -1, 0]], [[[210, 330], [232, 316], [246, 326]], [[60, 560], [84, 546], [98, 556]], [[400, 590], [424, 574], [440, 586]], [[270, 420], [292, 408], [304, 416]], [[120, 660], [146, 648], [160, 656]]], 5.8),
  };
};

// ---------- John: seven sayings on one vine ----------
const seven = (): Opening => {
  const icons: ((x: number, y: number, s: number) => string)[] = [
    (x, y, s) => solid(ring(x - 7 * s, y + 5 * s, 17 * s, 10 * s, 12), 'ochre', 1.8, true) + solid(ring(x + 9 * s, y - 5 * s, 16 * s, 9.6 * s, 12), 'ochre', 1.8, true) + strokes([move([[-14, 3], [-7, 0], [0, 3]], x, y, s), move([[-13, 9], [-6, 6], [1, 9]], x, y, s), move([[4, -7], [10, -10], [17, -7]], x, y, s)], 1.4),
    (x, y, s) => lamp(x - 3 * s, y + 10 * s, 1.75 * s),
    (x, y, s) => solid(move([[-14, 20], [-14, -20], [14, -20], [14, 20]], x, y, s), 'ochre', 2) + solid(move([[-9, 20], [-9, -15], [9, -15], [9, 20]], x, y, s), 'deeper', 1.5) + solid(move([[9, 20], [9, -15], [20, -10], [20, 25]], x, y, s), 'paper', 1.6),
    (x, y, s) => solid(move([[-13, 8], [-16, 0], [-12, -7], [-3, -9], [6, -8], [11, -2], [10, 7], [0, 10]], x, y, s), 'paper', 1.7, true) + strokes([move([[-8, 9], [-8, 18]], x, y, s), move([[-3, 9], [-3, 18]], x, y, s), move([[4, 9], [4, 18]], x, y, s), move([[8, 8], [8, 17]], x, y, s)], 2 * Math.sqrt(s)) + blot(move([[8, -8], [13, -10], [19, -4], [17, 0], [10, -1]], x, y, s)) + ink(move([[-20, 20], [-19, -14], [-15, -21], [-9, -20], [-8, -15]], x, y, s), 2.4 * Math.sqrt(s)),
    (x, y, s) => shape('wash ochre', [...ring(x, y + 8 * s, 12 * s, 12 * s, 16).filter(([, b]) => b <= y + 8.1 * s)].sort((p, q) => p[0] - q[0]), false) + ink(move([[-22, 9], [0, 8], [22, 9]], x, y, s), 2) + strokes([-160, -125, -90, -55, -20].map((d) => { const a = (d * Math.PI) / 180; return move([[Math.cos(a) * 16, 8 + Math.sin(a) * 16], [Math.cos(a) * 23, 8 + Math.sin(a) * 23]], x, y, s); }), 1.9) + strokes([move([[-14, 15], [-2, 14]], x, y, s), move([[4, 17], [15, 16]], x, y, s)], 1.4),
    (x, y, s) => shape('wash ochre', move([[-22, 20], [-22, 2], [-8, -9], [8, -10], [22, 0], [22, 20]], x, y, s)) + ink(move([[-22, 2], [-8, -9], [8, -10], [22, 0]], x, y, s), 1.7) + solid(move([[-13, 21], [2, 10], [-4, 2], [2, -9.6], [5, -9.6], [2, 1], [11, 9], [5, 21]], x, y, s), 'paper', 1.6, true),
    (x, y, s) => ([[-9, -6], [0, -7], [9, -6], [-5, 2], [4, 2], [-1, 10], [8, 3], [-10, 2]] as P[]).map(([a, b]) => blot(ring(x + a * s, y + (b + 2) * s, 4.8 * s, 4.8 * s, 8))).join('') + solid(move([[0, -9], [-6, -20], [4, -17], [10, -24], [12, -15], [21, -15], [13, -8]], x, y, s), 'deep', 1.5, true) + ink(move([[0, -8], [-2, -16], [-6, -22]], x, y, s), 1.8),
  ];
  const draw = (vine: P[], nodes: P[], s: number, leaves: [number, number, number][], w: number) => [
    ...leaves.map(([x, y, d]) => { const o = move(turn([[0, 0], [5, -7], [13, -8], [20, 0], [13, 6], [5, 5]], d), x, y, s * 0.92); return solid(o, 'water', 1.3, true); }), thread(vine, { w, taper: 0.2 }), ...nodes.map(([x, y], i) => `<g data-c="saying">${shape('wash paper', ring(x, y, 34 * s, 34 * s, 18))}${shape('wash glow', ring(x, y, 34 * s, 34 * s, 18))}${icons[i](x, y, s)}</g>`)].join('');
  return {
    ref: 'John 6:35; 8:12; 10:9, 11; 11:25; 14:6; 15:5',
    wide: draw([[-130, 40], [-60, 62], [0, 34], [50, 28], [100, 46], [148, 28], [196, 44], [244, 28], [292, 46], [340, 30], [384, 60], [386, 118], [350, 156], [300, 166], [252, 178], [200, 160], [150, 176], [100, 160], [50, 178], [0, 166], [-60, 186], [-130, 170]], [[50, 76], [146, 78], [244, 76], [340, 80], [294, 216], [196, 212], [98, 214]], 1.12, [[100, 44, -60], [196, 42, -120], [292, 44, -50], [386, 90, -20], [350, 158, 60], [246, 176, 60], [150, 174, 60], [50, 176, 70], [0, 36, -60], [20, 170, -110]], 4.4),
    tall: draw([[-150, 60], [-60, 90], [30, 50], [110, 40], [200, 70], [300, 90], [380, 130], [380, 210], [300, 238], [200, 232], [100, 250], [50, 310], [90, 384], [190, 400], [300, 396], [392, 440], [396, 530], [330, 576], [230, 566], [140, 590], [40, 584], [-60, 610], [-150, 600]], [[112, 118], [312, 168], [110, 322], [318, 320], [120, 470], [318, 488], [208, 636]], 1.56, [[200, 72, -60], [382, 170, -10], [220, 232, 60], [52, 290, 170], [210, 400, -60], [240, 398, 70], [396, 480, -10], [60, 584, -70], [350, 566, 50], [20, 56, -50]], 6),
  };
};

// ---------- Luke 10: one house, two sisters; the thread is tangled round the work and still where Mary sits ----------
const household = (): Opening => {
  const pot = (x: number, y: number, s: number) => solid(move([[-9, 0], [-14, -9], [-11, -18], [-12, -21], [12, -21], [11, -18], [14, -9], [9, 0]], x, y, s), 'shade', 1.7, true);
  const jug = (x: number, y: number, s: number) => solid(move([[-5, 0], [-8, -10], [-4, -17], [-5, -22], [5, -22], [4, -17], [8, -10], [5, 0]], x, y, s), 'deep', 1.6, true);
  const loaf = (x: number, y: number, s: number) => solid(ring(x, y, 9 * s, 5 * s, 10), 'ochre', 1.5, true);
  const fire = (x: number, y: number, s: number) => solid(move([[-17, 0], [-15, -13], [15, -13], [17, 0]], x, y, s), 'ochre', 1.8) + blot(move([[-5, 0], [-6, -4], [-2, -9], [0, -5], [3, -10], [6, -4], [5, 0]], x, y, s)) + pot(x, y - 13 * s, s) + strokes([move([[-4, -38], [-8, -46], [-3, -54], [-7, -62]], x, y, s), move([[5, -38], [2, -46], [7, -54], [3, -61]], x, y, s)], 1.4);
  const table = (x: number, y: number, a: number, s: number) => line([[x + 6 * s, y], [x + 6 * s, y - 26 * s]], 2.6 * s) + line([[x + a - 6 * s, y], [x + a - 6 * s, y - 26 * s]], 2.6 * s) + solid(box(x, y - 26 * s, a, 5 * s), 'paper', 1.7);
  return {
    ref: 'Luke 10:38-40',
    wide: [ink([[-130, 92], [-40, 74], [40, 90], [360, 86], [440, 70], [520, 84]], 1.5), land('glow', -130, 520, 262, 289), solid(box(14, 262, 362, 180), 'glow', 2.2), solid(box(4, 84, 382, 12), 'ochre', 2), solid(box(206, 262, 10, 178), 'paper', 1.9), flat('glow', 203, 219, 172, 260), line([[206, 171], [216, 171]], 1.9),
      line([[34, 134], [118, 134]], 3), jug(50, 132, 1), pot(78, 132, 0.8), jug(104, 132, 0.9), fire(48, 260, 1.1), table(136, 260, 62, 1.1), loaf(150, 227, 1), loaf(166, 226, 1), jug(186, 229, 0.9), solid(box(296, 142, 32, 30), 'deep', 1.7),
      thread([[338, 184], [312, 190], [292, 214], [262, 224], [236, 254], [206, 256], [176, 246], [150, 216], [170, 190], [194, 206], [176, 238], [128, 252], [92, 246], [66, 220], [34, 214], [30, 186], [60, 178], [94, 206], [132, 196], [126, 166], [96, 164], [84, 190], [112, 216]], { w: 3.8, taper: 0.4 }),
      veiled(110, 260, 100, 0.4), arm(110, 260, 100, [[2.4, -14.2], [6, -13], [9, -15.6]], 2), arm(110, 260, 100, [[-2.4, -14.2], [-6, -13.4], [-9, -15]], 2), jug(148, 196, 0.9), waits(338, 260, 92, -1), arm(338, 260, 92, [[-1.4, -14], [-5, -12], [-7.4, -13.4]], 1.9), sits(264, 260, 84), blot(move([[2.6, -16], [1.4, -19.6], [-1.4, -20], [-4.6, -18.2], [-5.4, -13], [-6.6, -7], [-2, -8], [0.6, -12.4]], 264, 260, 3.5))].join(''),
    tall: [ink([[-150, 150], [-30, 110], [100, 140], [360, 120], [480, 90], [600, 116]], 1.5), land('glow', -150, 600, 652, 689), solid(box(28, 652, 394, 500), 'glow', 2.4), solid(box(14, 154, 422, 18), 'ochre', 2.2), solid([[28, 396], [330, 396], [330, 410], [28, 410]], 'ochre', 2), solid([[402, 396], [422, 396], [422, 410], [402, 410]], 'ochre', 2), line([[340, 650], [340, 374]], 3.4), line([[392, 650], [392, 374]], 3.4), ...[404, 440, 476, 512, 548, 584, 620].map((v) => line([[340, v], [392, v]], 2.6)),
      solid(box(196, 250, 54, 50), 'deep', 1.8), line([[52, 474], [160, 474]], 3.6), jug(72, 471, 1.5), pot(108, 471, 1.2), jug(142, 471, 1.4), fire(78, 650, 1.5), table(224, 650, 96, 1.6), loaf(248, 602, 1.5), loaf(274, 600, 1.5), jug(302, 605, 1.4),
      thread([[122, 276], [150, 288], [186, 322], [226, 336], [276, 378], [330, 388], [366, 400], [364, 470], [330, 520], [280, 560], [236, 540], [250, 500], [296, 516], [280, 580], [220, 626], [140, 632], [100, 590], [50, 580], [48, 530], [96, 516], [140, 560], [200, 540], [196, 490], [150, 498], [136, 540], [176, 584]], { w: 5.2, taper: 0.4 }),
      veiled(172, 650, 150, 0.4), arm(172, 650, 150, [[2.4, -14.2], [6, -13], [9, -15.6]], 2), arm(172, 650, 150, [[-2.4, -14.2], [-5.4, -13.4], [-7.6, -15]], 2), jug(230, 554, 1.4), waits(110, 395, 146, 1), arm(110, 395, 146, [[1.4, -14], [5, -12], [7.4, -13.4]], 1.9), sits(246, 395, 134, -1), blot(move([[-2.6, -16], [-1.4, -19.6], [1.4, -20], [4.6, -18.2], [5.4, -13], [6.6, -7], [2, -8], [-0.6, -12.4]], 246, 395, 134 / 24))].join(''),
  };
};

// ---------- Luke 8: what the women own lies on one cloth, and the thread is the cord that ties it for the road ----------
const provision = (): Opening => {
  const jar = (x: number, y: number, s: number) => solid(move([[-6, 0], [-11, -11], [-8, -20], [-4, -24], [-5.4, -29], [5.4, -29], [4, -24], [8, -20], [11, -11], [6, 0]], x, y, s), 'shade', 1.7, true);
  const loaf = (x: number, y: number, s: number) => solid(ring(x, y, 12 * s, 7 * s, 11), 'ochre', 1.6, true) + strokes([move([[-5, -1], [0, -3], [5, -1]], x, y, s)], 1.2);
  const coins = (x: number, y: number, s: number) => solid(move([[-9, 0], [-11, -8], [-4, -16], [-6, -21], [6, -21], [4, -16], [11, -8], [9, 0]], x, y, s), 'paper', 1.6, true) + ink(move([[-5, -16.4], [0, -15.4], [5, -16.4]], x, y, s), 1.8) + ([[17, -1], [24, 2], [16, 5]] as P[]).map(([a, b]) => solid(ring(x + a * s, y + b * s, 4 * s, 2.6 * s, 9), 'ochre', 1.2, true)).join('');
  const folded = (x: number, y: number, s: number) => [0, 1, 2].map((i) => solid(move([[-17 + i, -i * 6], [-18 + i, -5 - i * 6], [17 - i, -6 - i * 6], [18 - i, -i * 6]], x, y, s), ['paper', 'glow', 'paper'][i], 1.5, true)).join('');
  const draw = (hills: P[], lake: P[], ground: P[], bottom: number, side: [P[], P[]], ahead: string, cloth: P[], hem: P[], goods: string, behind: string, front: string, grass: string, w: number) => [ink(hills, 1.5), field('water', lake, bottom, 5), ink(lake, 1.4), field('glow', ground, bottom, 5), ink(ground, 1.7), shape('wash paper', [...curve(side[0], false, 5), ...curve(side[1], false, 5).reverse()], false), ...side.map((q) => ink(q, 1.4)), ahead, grass, behind, solid(cloth, 'deep', 2, true), goods, thread(hem, { w, taper: 0.2 }), front].join('');
  return {
    ref: 'Luke 8:1-3',
    wide: draw([[-130, 66], [-40, 44], [50, 62], [150, 34], [250, 54], [350, 32], [520, 52]], [[-130, 88], [195, 84], [520, 88]], [[-130, 118], [40, 112], [195, 108], [340, 112], [520, 118]], 289, [[[192, 109], [184, 124], [196, 144], [172, 200]], [[202, 109], [200, 124], [222, 144], [228, 200]]], crowd([[180, 134, 24], [191, 132, 24], [202, 133, 24], [213, 132, 24], [186, 143, 26], [197, 145, 26], [208, 144, 26]]), [[196, 190], [262, 196], [306, 222], [286, 256], [196, 268], [104, 256], [84, 222], [130, 196]], [[72, 204], [84, 222], [104, 256], [196, 268], [286, 256], [306, 222], [262, 196], [196, 190], [130, 196], [96, 214], [82, 206]], jar(142, 226, 1.05) + folded(258, 224, 1) + loaf(182, 220, 1) + loaf(206, 216, 1) + loaf(196, 229, 1) + coins(212, 254, 1) + loaf(158, 246, 1), kneels(118, 192, 74) + kneels(272, 192, 74, -1), kneels(40, 270, 108) + arm(40, 270, 108, [[2, -14], [5.4, -12], [8, -14.6]], 2.1) + kneels(350, 270, 108, -1) + arm(350, 270, 108, [[-2, -14], [-6, -11.6], [-10.4, -12.4]], 2.1), tufts([[60, 150], [330, 146], [20, 170], [376, 174]], 0.8), 3.8),
    tall: draw([[-150, 130], [-30, 90], [100, 122], [220, 74], [340, 112], [460, 70], [600, 100]], [[-150, 172], [225, 166], [600, 172]], [[-150, 240], [60, 230], [225, 224], [400, 230], [600, 240]], 689, [[[218, 225], [194, 262], [214, 310], [170, 380], [186, 476]], [[234, 225], [222, 262], [262, 310], [262, 380], [282, 476]]], crowd([[198, 284, 46], [219, 282, 46], [240, 284, 46], [261, 282, 46], [208, 304, 50], [230, 307, 50], [252, 304, 50]]), [[225, 462], [330, 474], [372, 528], [346, 590], [225, 612], [106, 590], [80, 528], [120, 474]], [[104, 566], [84, 540], [106, 590], [225, 612], [346, 590], [372, 528], [330, 474], [225, 462], [120, 474], [84, 512], [100, 560]], jar(150, 540, 1.8) + folded(304, 532, 1.5) + loaf(214, 518, 1.6) + loaf(250, 510, 1.6) + loaf(236, 532, 1.6) + coins(252, 588, 1.6) + loaf(176, 576, 1.6), kneels(116, 462, 128) + kneels(334, 462, 128, -1), kneels(38, 680, 184) + arm(38, 680, 184, [[2, -14], [5.6, -12.6], [8.6, -15]], 2) + kneels(414, 680, 184, -1) + arm(414, 680, 184, [[-2, -14], [-5.6, -12.6], [-8, -14.6]], 2), tufts([[60, 300], [390, 290], [30, 380], [430, 390]], 1.4), 5.2),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'curious/140-the-woman-caught-in-adultery': writing,
  'curious/60-the-man-born-blind': siloam,
  'curious/121-pool-of-bethesda': stirred,
  'curious/122-ten-lepers': farOff,
  'curious/56-children-and-the-rich-man': heldBack,
  'curious/120-bartimaeus': roadside,
  'curious/77-lazarus': fromInside,
  'curious/18-people-jesus-met': three,
  'curious/36-the-twelve': chosen,
  'curious/114-the-woman-at-simons-house': atHisFeet,
  'curious/145-who-do-you-say-i-am': answer,
  'curious/50-the-transfiguration': summit,
  'curious/53-i-am-sayings': seven,
  'curious/92-mary-and-martha': household,
  'curious/40-women-who-followed-jesus': provision,
};
/** The pictures on the people Jesus met, by lesson id. */
export const MET = slimmed(DRAWN);

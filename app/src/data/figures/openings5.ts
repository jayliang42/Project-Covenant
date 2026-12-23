// The opening pictures from Zephaniah to Malachi. The rules are at the top of openings.ts.
import { curve, dot, wash, type P } from './pen.ts';
import { arm, beast, blot, box, corner, crown, edges, field, floorLine, head, ink, line, moon, move, n1, person, ring, rnd, runner, shape, slab, staff, strokes, thread, town, tufts, turn, waits, type Opening } from './openings-kit.ts';

type Who = [number, number, number];
/** Small light spots, the same in both colour modes: stars and dew. */
const spots = (all: [number, number, number][]) => `<g class="salt">${all.map(([x, y, r]) => dot(x, y, r).replace('class="ink"', 'class="wash paper"')).join('')}</g>`;
/** Stars in a box. */
export const stars = (x0: number, x1: number, y0: number, y1: number, n: number, r = 1.4) => spots(Array.from({ length: n }, (_, i): [number, number, number] => [x0 + (x1 - x0) * rnd(i + 3), y0 + (y1 - y0) * rnd(i + 61), r * (0.8 + rnd(i) * 0.7)]));
/** Colour for the sky, from the top down to a line. */
const sky = (cls: string, top: number, land: P[]) => shape(`wash ${cls}`, [[land[0][0], top], [land[land.length - 1][0], top], ...[...curve(land, false, 8)].reverse()], false);
/** Rows of writing, as one line: small uneven strokes, right to left, and back. */
const script = (x0: number, x1: number, y: number, gap: number, rows: number, last: number, size: number): P[] => Array.from({ length: rows }, (_, j): P[] => { const w = j === rows - 1 ? last : 1; const n = Math.max(2, Math.round(((x1 - x0) * w) / (size * 1.5))); const row = Array.from({ length: n + 1 }, (_, i): P => [x1 - ((x1 - x0) * w * i) / n, y + j * gap + (i % 2 ? -1 : 1) * size * (0.3 + rnd(i + j * 31) * 0.55)]); return j % 2 ? row.reverse() : row; }).flat();

// ---------- Zephaniah: a lamp in a dark city, and its light goes from window to window ----------
const lamplight = (): Opening => {
  const lamp = (x: number, y: number, s: number) => { const o = move([[-26, -6], [-22, 6], [-8, 11], [10, 9], [26, -2], [36, -8], [33, -13], [20, -11], [6, -14], [-16, -13]], x, y, s); return shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 2 * Math.sqrt(s), closed: true }) + ink(move([[-26, -6], [-36, -11], [-35, 1], [-22, 5]], x, y, s), 2.2 * Math.sqrt(s)); };
  const leans = (x: number, y: number, h: number) => { const s = h / 20; return blot(move([[-6, 0], [-5.4, -7], [-2.6, -11.6], [2.4, -11.6], [5.4, -7], [6.4, 0]], x, y, s)) + head(x - 0.4 * s, y - 14.8 * s, 3 * s); };
  const draw = (floor: number, top: number, bottom: number, at: Who, houses: [number, number, number, number, string][], sits: number, end: P[], w: number) => {
    const [x, y, s] = at; const wick: P = [x + 34 * s, y - 13 * s];
    // The light passes through the window of every house in turn.
    const panes = houses.map(([a, b, c, up], i): [number, number, number, number] => (i === sits ? [a + b * 0.18, floor - c * up, b * 0.6, b * 0.66] : [a + b * 0.32, floor - c * up, b * 0.36, b * 0.42]));
    const lit = (o: P[], smooth = false) => `<g class="salt">${shape('wash paper', o, smooth)}</g>`;
    // One man is at ease in his window.
    const [ma, mb, mc, md] = panes[sits]; const man: Who = [ma + mc * 0.56, mb, md * 1.1];
    const way = panes.flatMap(([a, b, c, d], i): P[] => [[a - c * 0.3, b - d * (i % 2 ? 0.24 : 0.7)], [a + c * 0.5, b - d * 0.5], [a + c * 1.3, b - d * (i % 2 ? 0.7 : 0.24)]]);
    return [shape('wash deeper', [[-150, top], [600, top], [600, floor], [-150, floor]], false), stars(-120, 560, top + 10, floor * 0.5, 30, 1.3 * Math.sqrt(s)), field('deep', [[-150, floor], [600, floor]], bottom, 5),
      ...houses.map(([a, b, c, , cls], i) => slab(box(a, floor, b, c), cls, 1.8) + slab(box(a + b * (i % 2 ? 0.58 : 0.16), floor, b * 0.26, Math.min(c * 0.36, b * 0.62)), 'deeper', 1.5)), ...panes.map((p) => lit(box(...p)) + edges(box(...p), 1.6)),
      slab(box(x - 17 * s, floor + 10 * s, 34 * s, floor - y), 'shade', 2), lit(ring(wick[0], wick[1] - 10 * s, 26 * s, 27 * s, 14), true), lamp(...at), thread([[wick[0] + 1, wick[1] - 13 * s], [wick[0] + 9 * s, wick[1] - 26 * s], [wick[0] + 22 * s, wick[1] - 22 * s], ...way, ...end], { w, taper: 0.3, step: 4 }), `<g class="salt">${blot(move([[-3, 0], [-4.4, -8], [0, -19], [4.4, -8], [3, 0]], wick[0], wick[1], s))}${leans(...man)}</g>`].join('');
  };
  return {
    ref: 'Zephaniah 1:12; 2:3',
    wide: draw(238, -60, 289, [44, 150, 1], [[100, 48, 74, 0.52, 'ochre'], [154, 44, 112, 0.6, 'shade'], [204, 48, 82, 0.5, 'ochre'], [258, 44, 126, 0.66, 'shade'], [308, 78, 112, 0.5, 'ochre'], [394, 90, 120, 0.6, 'shade']], 4, [[560, 120]], 3.8),
    tall: draw(560, -130, 689, [58, 380, 1.4], [[132, 64, 150, 0.6, 'ochre'], [204, 58, 250, 0.72, 'shade'], [270, 64, 180, 0.52, 'ochre'], [342, 86, 300, 0.7, 'shade'], [436, 110, 200, 0.6, 'ochre'], [552, 60, 250, 0.6, 'shade']], 3, [[640, 380]], 5.2),
  };
};

// ---------- Jonah: the ship leaves, and one rope is still tied to the land ----------
const moored = (): Opening => {
  const ship = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const sail = put([[-44, -92], [26, -96], [16, -72], [18, -44], [-46, -38], [-56, -64]]);
    const hull = put([[-78, -30], [-66, -4], [-40, 7], [36, 7], [62, -6], [80, -36], [66, -28], [40, -20], [-44, -18]]);
    return ink(put([[-6, -14], [-7, -112]]), 3 * Math.sqrt(s)) + shape('wash paper', sail) + shape('wash glow', sail) + ink(sail, { w: 2 * Math.sqrt(s), closed: true }) + ink(put([[-50, -94], [32, -99]]), 2.8 * Math.sqrt(s)) + person(...put([[-52, -12]])[0], 34 * s) + person(...put([[-28, -12]])[0], 32 * s) + blot(put([[34, -14], [35, -28], [41, -34], [47, -31], [50, -20], [56, -14]])) + head(...put([[45, -38]])[0], 4.6 * s)
      + shape('wash paper', hull) + shape('wash ochre', hull) + ink(hull, { w: 2.2 * Math.sqrt(s), closed: true }) + ink(put([[-62, -14], [-30, -7], [30, -7], [62, -16]]), 1.4);
  };
  const draw = (horizon: number, bottom: number, land: P[], hills: P[], city: Who, road: P[], quay: [number, number, number, number], post: Who, at: Who, rope: P[], waves: P[][], w: number) => {
    const [px, py, ph] = post;
    return [shape('wash water', [[-150, horizon], [600, horizon], ...curve([[600, bottom], [420, bottom + 4], [240, bottom - 3], [60, bottom + 3], [-150, bottom]], false, 8)], false), ink([[-150, horizon], [200, horizon + 1], [600, horizon]], 1.6), shape('wash paper', [...land, [600, bottom], [600, hills[hills.length - 1][1]], ...[...hills].reverse()], false), shape('wash ochre', [...curve([...hills], false, 6), [600, bottom], ...[...curve(land, false, 6)].reverse()], false), ink(hills, 1.6), ink(land, 1.7), town(...city), ink(road, { w: 1.5, taper: 0.3 }), slab(box(...quay), 'shade', 2), strokes(waves, 1.5),
      thread(rope, { w, taper: 0.12, step: 4 }), ship(...at), blot([[px - ph * 0.16, py], [px - ph * 0.14, py - ph * 0.8], [px - ph * 0.26, py - ph], [px + ph * 0.26, py - ph], [px + ph * 0.14, py - ph * 0.8], [px + ph * 0.16, py]], false), thread([[px - ph * 0.2, py - ph * 0.42], [px, py - ph * 0.34], [px + ph * 0.2, py - ph * 0.42]], { w: w * 1.2, taper: 0.1 }), thread([[px - ph * 0.2, py - ph * 0.6], [px, py - ph * 0.52], [px + ph * 0.2, py - ph * 0.6]], { w: w * 1.2, taper: 0.1 })].join('');
  };
  const wave = (x: number, y: number, k: number): P[] => [[x, y], [x + 7 * k, y - 3 * k], [x + 14 * k, y], [x + 21 * k, y - 3 * k], [x + 28 * k, y]];
  return {
    ref: 'Jonah 1:1-3',
    wide: draw(146, 289, [[262, 146], [276, 178], [268, 214], [286, 250], [280, 289]], [[262, 146], [300, 120], [350, 100], [420, 112], [600, 90]], [346, 100, 0.7], [[346, 104], [330, 126], [350, 150], [322, 178], [330, 206]], [250, 238, 120, 24], [274, 213, 24], [104, 186, 0.86], [[272, 202], [250, 216], [228, 204], [212, 214], [232, 228], [206, 240], [180, 224], [188, 200], [214, 194], [204, 176], [172, 158]], [wave(20, 226, 1), wave(74, 250, 1), wave(136, 268, 1), wave(8, 262, 1), wave(222, 270, 0.9)], 3.8),
    tall: draw(300, 689, [[300, 300], [324, 370], [304, 450], [336, 540], [322, 689]], [[300, 300], [340, 256], [396, 226], [470, 240], [600, 206]], [394, 228, 1], [[394, 234], [372, 280], [404, 330], [360, 390], [380, 450]], [290, 520, 200, 42], [326, 480, 40], [134, 420, 1.3], [[322, 462], [290, 500], [250, 480], [226, 500], [262, 536], [214, 566], [160, 536], [176, 492], [226, 480], [250, 440], [240, 400], [234, 374]], [wave(30, 500, 1.5), wave(76, 560, 1.5), wave(20, 620, 1.5), wave(150, 630, 1.5), wave(236, 610, 1.4), wave(90, 340, 1)], 5.2),
  };
};

// ---------- Nahum: a messenger comes over the mountains, and the people on the wall look up at him ----------
const goodNews = (): Opening => {
  const draw = (far: P[], land: P[], bottom: number, who: Who, ribbon: P[], wall: [number, number, number, number], folk: Who[], houses: [number, number, number, number][], w: number) => {
    const [x, y, h] = who; const [a, b, c, d] = wall; const s = h / 24;
    const m = c / 15; const teeth: P[] = Array.from({ length: 8 }, (_, i): P[] => { const u = a + i * 2 * m; return [[u, b - d], [u, b - d - m * 1.2], [u + m, b - d - m * 1.2], [u + m, b - d]]; }).flat();
    const front: P[] = [[a, b], ...teeth, [a + c, b]];
    return [ink(far, 1.5), shape('wash paper', [...curve(land, false, 6), [600, bottom], [-150, bottom]], false), field('ochre', land, bottom, 5), ink(land, 1.9), ...houses.map(([p, q, r, t], i) => slab(box(p, q, r, t), i % 2 ? 'glow' : 'shade', 1.7)), ...folk.map(([p, q, t], i) => person(p, q, t, -0.8) + (i === 1 ? arm(p, q, t, [[-2.4, -14.4], [-6.4, -16.4], [-3.4, -20.6]], 1.9) : '')), shape('wash paper', front, false), shape('wash shade', front, false), line(front, 2), shape('wash deeper', move([[-8, 0], [-8, -14], [0, -20], [8, -14], [8, 0]], a + c * 0.5, b, c / 110), false),
      thread([[x - 5.6 * s, y - 24 * s], ...ribbon], { w, taper: 0.4, step: 4 }), runner(x, y, h, 1), arm(x, y, h, [[-1, -15.4], [-4.4, -18.6], [-5.6, -24]], 1.9)].join('');
  };
  return {
    ref: 'Nahum 1:7, 13, 15',
    wide: draw([[-130, 130], [-50, 90], [10, 122], [90, 80], [160, 116], [250, 86], [340, 120], [520, 90]], [[-130, 236], [-60, 196], [-10, 214], [60, 150], [104, 126], [150, 122], [190, 150], [226, 204], [262, 236], [390, 244], [520, 240]], 289, [128, 124, 62], [[88, 48], [62, 72], [30, 50], [8, 76], [22, 104], [46, 92], [28, 66], [-14, 84], [-50, 120], [-90, 100], [-140, 130]], [262, 250, 134, 52], [[284, 196, 40], [316, 198, 44], [350, 196, 40], [380, 198, 42]], [[270, 206, 30, 38], [330, 206, 36, 52], [372, 206, 40, 36]], 4),
    tall: draw([[-150, 250], [-50, 180], [40, 230], [130, 160], [230, 224], [330, 170], [450, 226], [600, 180]], [[-150, 470], [-60, 400], [20, 416], [90, 330], [150, 276], [214, 268], [266, 316], [300, 410], [330, 520], [450, 560], [600, 550]], 689, [182, 272, 116], [[112, 132], [70, 180], [22, 140], [16, 200], [66, 230], [96, 190], [60, 150], [4, 190], [-60, 260], [-140, 240]], [190, 640, 280, 110], [[232, 526, 82], [298, 530, 90], [366, 526, 80], [424, 530, 86]], [[204, 548, 60, 76], [318, 548, 72, 104], [404, 548, 80, 72]], 5.4),
  };
};

// ---------- Hosea: a child learns to walk, and a line at the height of his hands holds him ----------
const firstSteps = (): Opening => {
  const child = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-3.4, -12.4], [0, -14], [3.4, -12.4], [5, -8], [5.2, -4.4], [8.8, -1.4], [9.4, 0.6], [4.2, 0.6], [1.2, -2.8], [-1.4, -2.8], [-4.6, 0.8], [-8.8, 0], [-6.2, -3], [-5, -8]], x, y, s)) + head(x + 0.8 * s, y - 18.4 * s, 5.4 * s) + arm(x, y, h, [[2.6, -11.4], [6.4, -9.8], [10.4, -11]], 2.3) + arm(x, y, h, [[-2.6, -11.4], [-6.4, -11.4], [-9.4, -13.6]], 2.3); };
  const draw = (hills: P[], land: P[], bottom: number, tents: [number, number, number][], who: Who, rail: [P[], P[]], steps: P[], k: number, w: number) => {
    const [x, y, h] = who; const s = h / 24;
    const prints = steps.flatMap(([a, b], i): P[] => { const c = steps[Math.min(i + 1, steps.length - 1)]; const p = steps[Math.max(i - 1, 0)]; const t = Math.atan2(c[1] - p[1], c[0] - p[0]); const side = (i % 2 ? 1 : -1) * k * 5 * (0.6 + 0.4 * (i / steps.length)); return [[a - Math.sin(t) * side, b + Math.cos(t) * side]]; });
    return [ink(hills, 1.5), ...tents.map(([a, b, c]) => slab([[a - c, b], [a, b - c * 1.25], [a + c, b]], 'shade', 1.6)), field('ochre', land, bottom, 5), ink(land, 1.8), `<path class="ink" d="${prints.map(([a, b], i) => { const r = k * (1.8 + 1.8 * (i / prints.length)); return `M${n1(a - r * 1.5)} ${n1(b)}a${n1(r * 1.5)} ${n1(r * 0.8)} 0 1 0 ${n1(r * 3)} 0a${n1(r * 1.5)} ${n1(r * 0.8)} 0 1 0 ${n1(r * -3)} 0z`; }).join('')}"/>`,
      thread([...rail[0], [x - 11 * s, y - 10.6 * s], [x + 10.4 * s, y - 11 * s], ...rail[1]], { w, taper: 0.15 }), child(...who), dot(x + 10.6 * s, y - 11.2 * s, 1.25 * s)].join('');
  };
  return {
    ref: 'Hosea 11:1-4',
    wide: draw([[-130, 130], [-20, 122], [80, 128], [200, 106], [300, 84], [400, 100], [520, 80]], [[-130, 176], [0, 168], [130, 172], [260, 164], [390, 170], [520, 162]], 289, [[34, 128, 20], [66, 129, 13]], [214, 264, 112], [[[-140, 178], [-20, 196], [80, 208]], [[320, 198], [400, 168], [530, 150]]], [[44, 178], [58, 188], [50, 199], [70, 208], [94, 204], [104, 217], [92, 229], [106, 242], [130, 240], [150, 252], [174, 256]], 1, 4.4),
    tall: draw([[-150, 270], [-20, 254], [90, 262], [220, 220], [330, 180], [450, 210], [600, 170]], [[-150, 370], [0, 356], [150, 364], [300, 350], [450, 360], [600, 346]], 689, [[60, 260, 34], [116, 262, 22]], [266, 630, 210], [[[-160, 460], [-20, 494], [90, 520]], [[420, 516], [500, 456], [620, 430]]], [[60, 376], [84, 396], [66, 420], [92, 440], [124, 446], [120, 472], [88, 492], [82, 520], [108, 542], [96, 570], [118, 594], [152, 606], [172, 628]], 1.6, 6),
  };
};

// ---------- Amos: a man is sold for silver, or for a pair of sandals ----------
const sandals = (): Opening => {
  const sole = (x: number, y: number, s: number) => slab(move([[-40, 0], [-42, -6], [-20, -8], [24, -8], [38, -13], [44, -9], [38, -1]], x, y, s), 'ochre', 2 * Math.sqrt(s));
  const straps = (x: number, y: number, s: number, w: number) => { const put = (pts: P[]) => move(pts, x, y, s); return thread(put([[30, -9], [24, -19], [14, -21], [6, -8]]), { w, taper: 0.08 }) + thread(put([[17, -20], [4, -25], [-10, -30], [-26, -31], [-37, -25], [-38, -7]]), { w, taper: 0.08 }) + thread(put([[-8, -8], [-12, -19], [-10, -30]]), { w, taper: 0.08 }); };
  // Uneven pieces of silver, light in both colour modes.
  const silver = (x: number, y: number, r: number, seed: number) => { const o = Array.from({ length: 8 }, (_, i): P => { const t = (i / 8) * Math.PI * 2; const q = r * (0.72 + rnd(i + seed * 9) * 0.5); return [x + Math.cos(t) * q * 1.15, y + Math.sin(t) * q * 0.7]; }); return `<g class="salt">${shape('wash paper', o, false)}${wash('shade', o, false, [r * 0.12, r * 0.16])}${edges(o, 1.5)}</g>`; };
  const draw = (floor: number, bottom: number, table: [number, number, number, number], shoes: Who[], lumps: Who[], rich: Who[], poor: Who, lace: P[], back: string, w: number) => {
    const [x, y, a, b] = table; const [px, py, ph] = poor;
    return [back, field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor), ...rich.map((p, i) => person(...p, 0.5) + arm(...p, i ? [[2.4, -14.4], [6, -13.6], [9.6, -14.6]] : [[2.4, -14.4], [5, -11], [7.6, -11.4]], 1.9)), slab(box(x, y, a, b), 'shade', 2.1), slab([[x - 6, y - b], [x + 8, y - b - 12], [x + a - 8, y - b - 12], [x + a + 6, y - b]], 'glow', 2), ...lumps.map((p, i) => silver(...p, i)), ...shoes.flatMap((p) => [sole(...p), straps(...p, w * 0.9)]), thread(lace, { w, taper: 0.35 }), person(...poor, -0.9), arm(px, py, ph, [[-2.6, -14.2], [-4.2, -9.6], [-2.4, -6.8], [1.4, -6.8]], 1.8), arm(px, py, ph, [[2.6, -14.2], [4, -9.6], [2, -6.6]], 1.8)].join('');
  };
  return {
    ref: 'Amos 2:6; 8:6',
    wide: draw(206, 289, [84, 268, 178, 68], [[150, 191, 1.02], [204, 203, 1.02]], [[100, 197, 10], [115, 189, 8], [121, 202, 9], [106, 206, 7]], [[34, 256, 142], [88, 232, 132]], [338, 266, 136], [[178, 171], [190, 152], [222, 148], [250, 164], [268, 206], [276, 252], [296, 270], [324, 268]], ink([[-130, 70], [60, 66], [300, 70], [520, 66]], 1.5), 3.8),
    tall: draw(450, 689, [70, 600, 230, 130], [[158, 452, 1.42], [226, 474, 1.42]], [[88, 468, 16], [108, 454, 12], [116, 480, 15], [86, 488, 11]], [[56, 540, 262], [150, 470, 226]], [388, 622, 242], [[194, 428], [204, 396], [246, 380], [294, 420], [316, 520], [322, 590], [344, 624], [370, 622]], ink([[-150, 180], [60, 174], [300, 180], [600, 174]], 1.9), 5.2),
  };
};

// ---------- Joel: a stripped land, and the first furrow that is ploughed in it again ----------
const furrow = (): Opening => {
  const locust = ([x, y, r]: Who, i: number): P[][] => { const d = (rnd(i + 5) - 0.7) * 0.5; return [[[x - r, y + d * r], [x + r, y - d * r]], [[x + r * 0.2, y - d * r], [x - r * 0.7, y - r * 0.8]]]; };
  // A locust with bent hind legs, about 30 long at s = 1, that faces right (dir 1) or left.
  const big = (x: number, y: number, s: number, dir: 1 | -1) => { const put = (pts: P[]) => move(pts, x, y, dir * s, s); return blot(put([[-17, -4], [-6, -8], [6, -9.4], [12, -10], [15.6, -7], [14, -3], [6, -2.6], [-6, -2.4]]), true, 2) + strokes([put([[-2, -5], [-9, -15], [-15, 0], [-18, 0]]), put([[3, -5], [-3, -14.4], [-8, 0], [-11, 0]])], 1.8 * Math.sqrt(s)) + strokes([put([[7, -3], [9, 0.4]]), put([[11, -3], [14, 0.4]]), put([[14, -9], [18, -14], [23, -15]])], 1.2 * Math.sqrt(s)); };
  const draw = (far: P[], top: number, bottom: number, rows: [number, number, number][], swarm: [number, number, number, number, number], tree: Who, near: [number, number, number, 1 | -1][], man: Who, k: number, w: number) => {
    const path = rows.flatMap(([a, b, y], i): P[] => { const run: P[] = [[a, y], [a + (b - a) * 0.33, y - 1.6 * k], [a + (b - a) * 0.66, y + 1.2 * k], [b, y]]; return i % 2 ? run.reverse() : run; });
    const [cx, cy, rx, ry, n] = swarm; const [tx, ty, ts] = tree; const [mx, my, mh] = man;
    const cloud = Array.from({ length: n }, (_, i): Who => { const a = rnd(i) * Math.PI * 2; const q = Math.sqrt(rnd(i + 300)); return [cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q, k * (2 + rnd(i + 90) * 2.2)]; });
    const branch: P[][] = [[[0, 0], [2, -22], [-2, -44]], [[1, -26], [16, -42], [22, -62]], [[0, -36], [-18, -52], [-22, -72]], [[-2, -44], [4, -62], [0, -82]], [[12, -38], [28, -44], [36, -56]], [[-12, -48], [-28, -50], [-38, -62]], [[2, -60], [12, -70], [13, -82]]];
    // Only the nearest row, the first one ploughed, has small sprouts.
    const sprouts = rows.slice(0, 1).flatMap(([a, b, y], j) => Array.from({ length: 9 }, (_, i): P[][] => { const x = a + (b - a) * ((i + 0.6 + (j % 2) * 0.3) / 9.6); const h = k * 8; return [[[x, y - 2 * k], [x + 0.6, y - h]], [[x, y - h * 0.5], [x - h * 0.42, y - h * 0.95]], [[x, y - h * 0.6], [x + h * 0.44, y - h * 1.05]]]; }).flat());
    const stubs = Array.from({ length: 26 }, (_, i): P[] => { const x = -120 + ((640 * i) / 25) + rnd(i) * 12; const y = top + k * (5 + rnd(i + 40) * 12); return [[x, y], [x + (rnd(i + 9) - 0.5) * 5 * k, y - k * (4 + rnd(i) * 4)]]; });
    return [ink(far, 1.5), field('glow', [[-150, top], [200, top - 2 * k], [600, top]], bottom, 5), ink([[-150, top], [200, top - 2 * k], [600, top]], 1.7), strokes(branch.map((l) => move(l, tx, ty, ts)), 2.6 * Math.sqrt(ts)), strokes(stubs, 1.3), strokes(cloud.flatMap(locust), 1.5 * Math.sqrt(k)), ...near.map((n) => big(...n)), thread(path, { w, taper: 0.3 }), strokes(sprouts, 1.7 * Math.sqrt(k)), person(mx, my, mh, -0.6), arm(mx, my, mh, [[-2.4, -14.4], [-6.4, -11.4], [-9.6, -10.4]], 1.8), arm(mx, my, mh, [[-9.8, -13.4], [-10.6, -5], [-14.4, 0.6], [-20, -0.6]], 2.2)].join('');
  };
  return {
    ref: 'Joel 1:4, 7, 10-12; 2:21-25',
    wide: draw([[-130, 124], [-20, 104], [90, 118], [200, 96], [310, 112], [420, 90], [520, 108]], 140, 289, [[36, 356, 268], [44, 344, 242], [58, 330, 219], [72, 318, 199], [86, 304, 182], [200, 290, 168]], [92, 48, 118, 34, 110], [66, 146, 0.86], [[106, 152, 1, -1], [24, 158, 1.1, 1], [92, 98, 0.8, -1], [42, 90, 0.76, 1]], [216, 170, 44], 1, 4),
    tall: draw([[-150, 280], [-20, 244], [90, 266], [200, 230], [310, 256], [420, 220], [600, 250]], 330, 689, [[40, 410, 650], [48, 398, 596], [66, 384, 546], [82, 366, 500], [100, 350, 458], [118, 334, 420], [240, 318, 388]], [180, 112, 190, 74, 130], [92, 342, 1.5], [[164, 356, 1.6, -1], [34, 366, 1.7, 1], [138, 256, 1.3, -1], [48, 244, 1.2, 1]], [262, 392, 92], 1.6, 5.4),
  };
};

// ---------- Jeremiah: what he says goes over to Baruch's pen and becomes rows of writing ----------
const dictated = (): Opening => {
  const draw = (floor: number, bottom: number, man: Who, sheet: [number, number, number, number], rows: number, last: number, size: number, scribe: Who, way: P[], back: string, w: number) => {
    const [x, y, a, b] = sheet; const [mx, my, mh] = man; const s = mh / 24; const r = a * 0.075;
    const gap = (b * 0.8) / 5.4;
    // The first column stands at the right side, and beside it there is room for the next one.
    const text = script(x + a * 0.46, x + a * 0.9, y - b + b * 0.15, gap, rows, last, size);
    const end = text[text.length - 1]; const [bx, by, bh] = scribe; const q = 24 / bh;
    const roll = (u: number) => { const o: P[] = [[u - r, y + r], [u - r, y - b - r], [u + r, y - b - r - 1], [u + r, y + r]]; return slab(o, 'ochre', 2) + [y - b - r * 2.4, y + r].map((v) => blot([[u - r * 0.4, v], [u + r * 0.4, v], [u + r * 0.4, v + r * 1.4], [u - r * 0.4, v + r * 1.4]], false)).join(''); };
    return [back, field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor), person(...man, 0.5), arm(...man, [[2.4, -14.4], [6.4, -14], [9.4, -16.6]], 1.9), arm(...man, [[-2.4, -14.4], [-4.4, -10], [-2.8, -7]], 1.9), shape('wash paper', box(x, y, a, b), false), edges(box(x, y, a, b), 1.9), roll(x), roll(x + a),
      thread([[mx + 5 * s, my - 20.4 * s], ...way, ...text], { w, taper: 0.12, step: 4 }), waits(...scribe, -1), arm(...scribe, [[-2, -14.4], [-6, -12], [(end[0] - bx) * q + 2.6, (end[1] - by) * q + 0.6]], 1.9), ink([[end[0] + 1, end[1]], [end[0] + bh * 0.13, end[1] - bh * 0.13]], 2.2)].join('');
  };
  return {
    ref: 'Jeremiah 36:2-4, 18',
    wide: draw(222, 289, [58, 264, 156], [124, 232, 148, 112], 5, 0.5, 5.6, [330, 264, 118], [[112, 100], [160, 78], [214, 82], [256, 114]], ink([[-130, 50], [60, 46], [300, 50], [520, 46]], 1.5), 3.4),
    tall: draw(500, 689, [74, 600, 270], [158, 520, 176, 190], 5, 0.5, 8, [398, 610, 190], [[150, 316], [210, 268], [280, 272], [322, 330]], ink([[-150, 130], [60, 124], [300, 130], [600, 124]], 1.9), 4.6),
  };
};

// ---------- Obadiah: a nest among the stars, high above everything ----------
const nest = (): Opening => {
  const eagle = (x: number, y: number, s: number) => { const half: P[] = [[7, -8], [20, -16], [40, -20], [60, -16], [78, -5], [60, -7], [44, -4], [28, 0], [13, 4], [7, 9], [10, 20]]; return blot(move([...half, [0, 17], ...half.map(([a, b]): P => [-a, b]).reverse()], x, y, s), true, 2) + head(x, y - 9 * s, 5.4 * s) + blot(move([[3, -12], [12, -9], [4, -6]], x, y, s), false); };
  const twigs = (cx: number, cy: number, rx: number, ry: number) => strokes(Array.from({ length: 14 }, (_, i): P[] => { const a = (i / 14) * Math.PI * 2; const q = 0.75 + rnd(i) * 0.2; const b = a + 0.3; return [[cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * 0.7 * q], [cx + Math.cos(b) * rx * 1.34, cy + Math.sin(b) * ry * 1.1]]; }), 1.5);
  const bowl = (cx: number, cy: number, rx: number, ry: number, n: number): P[] => Array.from({ length: n * 12 }, (_, i): P => { const a = (i / 12) * Math.PI * 2 + 0.3; const t = i / (n * 12); const q = 0.72 + 0.32 * Math.abs(Math.sin(i * 0.37)); return [cx + Math.cos(a) * rx * q * (1.06 - t * 0.12), cy + Math.sin(a) * ry * 0.5 * q + ry * 0.8 * Math.sin(t * 7.3) * (0.5 + 0.5 * Math.abs(Math.cos(a)) * -0.4)]; });
  const draw = (top: number, hills: P[], bottom: number, crag: P[], cracks: P[][], homes: [number, number, number, number][], folk: Who[], at: [number, number, number, number], bird: Who, sky0: [number, number, number, number], k: number, w: number) => [sky('deeper', top, hills), stars(...sky0, 46, 1.5 * Math.sqrt(k)), field('deep', hills, bottom, 5), ink(hills, 1.5), shape('wash paper', crag, false), shape('wash ochre', crag, false), ink([...crag].flatMap(([a, b]) => corner(a, b)), { w: 2.2, step: 8 }), strokes(cracks, 1.4),
    ...homes.map(([a, b, c, d]) => slab([[a, b], [a, b - d * 0.72], [a + c * 0.5, b - d], [a + c, b - d * 0.72], [a + c, b]], 'deeper', 1.6)), ...folk.map((p) => person(...p)), twigs(...at), thread(bowl(...at, 7), { w, taper: 0.2, step: 4 }), eagle(...bird)].join('');
  return {
    ref: 'Obadiah 1:3-4',
    wide: draw(-60, [[-130, 246], [-30, 232], [80, 244], [180, 236], [300, 246], [410, 234], [520, 244]], 289, [[96, 289], [118, 238], [112, 214], [142, 186], [138, 158], [166, 134], [168, 108], [190, 92], [238, 90], [254, 112], [250, 138], [276, 160], [274, 190], [300, 212], [298, 240], [322, 289]], [[[176, 116], [184, 140], [178, 166]], [[238, 108], [232, 132], [244, 156]], [[150, 206], [164, 222], [158, 246]], [[270, 214], [262, 238], [272, 262]], [[206, 180], [214, 196], [208, 214]]], [[166, 212, 20, 28], [226, 200, 18, 26], [138, 268, 22, 32], [194, 262, 24, 36], [252, 268, 20, 30]], [[218, 262, 22], [186, 212, 17]], [214, 82, 38, 17], [214, 38, 0.86], [-110, 500, -50, 200], 1, 3.2),
    tall: draw(-130, [[-150, 560], [-30, 536], [80, 554], [200, 544], [320, 556], [430, 538], [600, 552]], 689, [[60, 689], [92, 590], [82, 530], [124, 470], [118, 400], [158, 346], [160, 290], [190, 250], [272, 246], [300, 288], [294, 344], [332, 392], [330, 460], [368, 516], [362, 590], [400, 689]], [[[176, 300], [190, 350], [180, 400]], [[276, 280], [266, 330], [284, 380]], [[130, 500], [152, 540], [142, 590]], [[330, 520], [316, 570], [332, 620]], [[222, 420], [236, 456], [226, 496]]], [[162, 470, 34, 50], [256, 446, 32, 46], [120, 640, 38, 56], [208, 610, 42, 64], [310, 636, 36, 54]], [[262, 612, 42], [208, 470, 32]], [230, 232, 64, 28], [230, 146, 1.5], [-120, 560, -110, 470], 1.7, 4.4),
  };
};

// ---------- Ezekiel: in the evening a man leaves through the wall, with all he can carry tied in one cord ----------
const baggage = (): Opening => {
  const draw = (top: number, floor: number, bottom: number, wall: [number, number, number], hole: P[], man: Who, tail: P[], bricks: [number, number][], folk: Who[], hills: P[], a: number, b: number, w: number) => {
    // The sack lies on his shoulder, and a cloth covers his head and face (12:6).
    const [L, R, up] = wall; const [mx, my, mh] = man; const u = mh / 24; const [x, y, r] = [mx - 6.8 * u, my - 20.2 * u, 5.8 * u]; const hood = move([[-4.4, -13], [-3.2, -16.6], [-2.6, -21], [-0.4, -24.2], [2.4, -24.4], [4.4, -21.6], [4.8, -17], [6, -13.6], [3.4, -12], [1, -13.2], [-1.6, -11.8]], mx, my, u);
    const joints = `<path class="ink" d="${Array.from({ length: Math.floor((floor - up) / b) }, (_, j) => { const v = floor - j * b; return `M${L} ${n1(v)}L${R} ${n1(v + rnd(j))}v1.2L${L} ${n1(v + 1)}z` + Array.from({ length: Math.floor((R - L) / a) }, (_, i) => `M${n1(L + a * (i + (j % 2 ? 0.5 : 0.04)))} ${n1(v)}l${n1(rnd(i + j) - 0.5)}-${b}h1.2l${n1(0.5 - rnd(i + j))} ${b}z`).join(''); }).join('')}"/>`;
    const bag = move([[-1, 0.86], [-0.7, 0.98], [0, 0.9], [0.72, 0.98], [1.02, 0.7], [1.04, 0], [0.8, -0.66], [0.2, -0.9], [-0.5, -0.86], [-0.96, -0.4], [-1.08, 0.24]], x, y, r);
    return [sky('deeper', top, hills), stars(-120, 540, top + 8, hills[2][1] * 0.8, 24, a / 26), shape('wash deep', [...curve(hills, false, 8), [600, floor], [-150, floor]], false), ink(hills, 1.5), field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor), shape('wash paper', [[L, floor], [L, up], [R, up], [R, floor]], false), shape('wash shade', [[L, floor], [L, up], [R, up], [R, floor]], false), joints, line([[L, up], [R, up], [R, floor]], 2.2), shape('wash paper', hole, false), shape('wash glow', hole, false), line([...hole, hole[0]], 2), ...bricks.map(([p, q]) => slab(move(turn([[0, 0], [0, -b * 0.8], [a * 0.8, -b * 0.8], [a * 0.8, 0]], (rnd(p) - 0.5) * 34), p, q), 'shade', 1.7)), ...folk.map((p) => person(...p, -0.4)),
      person(...man, 0.9), shape('wash paper', bag), shape('wash ochre', bag), ink(bag, { w: 2.2, closed: true }), thread(move([[-0.42, -0.86], [-0.56, 0], [-0.4, 0.94]], x, y, r), { w, taper: 0.05 }), thread(move([[0.36, -0.84], [0.5, 0], [0.36, 0.92]], x, y, r), { w, taper: 0.05 }), thread([...move([[1.03, 0], [0.4, 0.12], [-0.5, 0.1], [-1.05, 0.06]], x, y, r), ...tail], { w, taper: 0.3 }), shape('wash paper', hood), shape('wash shade', hood), ink(hood, { w: 1.8, closed: true }), strokes([[[-0.6, -22], [-1.4, -17.6], [-2.4, -14]], [[1.6, -22.4], [1.8, -18], [1.2, -14.6]], [[3.2, -20], [3.4, -17], [4, -14.4]]].map((l) => move(l as P[], mx, my, u)), 1.5 * Math.sqrt(a / 34)), arm(...man, [[-2.4, -13.6], [-7.4, -12.4], [-10, -16.4], [-9.4, -19]], 2), arm(...man, [[2.6, -14.4], [5.4, -10.4], [7.6, -10]], 1.9)].join('');
  };
  return {
    ref: 'Ezekiel 12:3-7',
    wide: draw(-60, 236, 289, [-150, 150, 44], [[62, 238], [54, 206], [66, 172], [58, 146], [86, 128], [112, 118], [138, 134], [134, 162], [146, 190], [136, 214], [142, 238]], [214, 264, 134], [[142, 164], [126, 190], [132, 216], [104, 246], [50, 240]], [[62, 262], [106, 278], [22, 276], [140, 256]], [[284, 262, 88], [318, 254, 82], [352, 264, 92], [384, 256, 84]], [[-130, 170], [100, 176], [200, 164], [300, 176], [400, 160], [520, 172]], 34, 19, 4),
    tall: draw(-130, 520, 689, [-150, 196, 150], [[56, 522], [42, 460], [60, 400], [48, 350], [84, 310], [130, 292], [176, 318], [170, 370], [188, 420], [172, 474], [182, 522]], [262, 604, 232], [[146, 420], [116, 470], [128, 530], [70, 576], [-10, 566]], [[30, 610], [94, 650], [150, 566], [10, 664]], [[352, 566, 142], [402, 552, 132], [440, 570, 146]], [[-150, 380], [150, 390], [270, 370], [360, 388], [450, 366], [600, 382]], 58, 33, 5.4),
  };
};

// ---------- Habakkuk: up the watchtower, round after round, and then he waits ----------
const watch = (): Opening => {
  const draw = (top: number, hills: P[], bottom: number, tower: [number, number, number, number], turns: number, way: P[], man: Who, sky0: [number, number, number, number], back: string, k: number, w: number) => {
    const [x, foot, half, h] = tower; const up = foot - h;
    const wide = (y: number) => half * (1 + (0.26 * (y - up)) / h);
    const body: P[] = [[x - wide(foot), foot], [x - half, up], [x + half, up], [x + wide(foot), foot]];
    const cap: P[] = [[x - half * 1.24, up], ...Array.from({ length: 5 }, (_, i): P[] => { const m = (half * 2.48) / 9; const u = x - half * 1.24 + m * 2 * i; return [[u, up - 13 * k], [u, up - 24 * k], [u + m, up - 24 * k], [u + m, up - 13 * k]]; }).flat(), [x + half * 1.24, up]];
    // Only the front half of each round can be seen; the way goes on behind the tower.
    const rounds = Array.from({ length: turns }, (_, i): P[] => { const a = foot - (h * (i + 0.12)) / turns; const b = a - (h / turns) * 0.62; const [l, r] = [wide(a) * 1.07, wide(b) * 1.07]; return Array.from({ length: 9 }, (_, j): P => { const t = j / 8; return [x - l + (l + r) * t, a + (b - a) * t + Math.sin(t * Math.PI) * 12 * k]; }); });
    return [sky('deep', top, hills), stars(...sky0, 22, 1.4 * Math.sqrt(k)), field('ochre', hills, bottom, 5), ink(hills, 1.6), back, shape('wash paper', body, false), shape('wash shade', body, false), line(body, 2.2), person(...man, 0.6), arm(...man, [[2.4, -14.6], [6, -17.6], [4, -21.4]], 1.9), slab(cap, 'shade', 2.1), slab(box(x - 6 * k, foot - h * 0.4, 11 * k, 20 * k), 'deeper', 1.4), slab(box(x + 6 * k, foot - h * 0.72, 11 * k, 20 * k), 'deeper', 1.4),
      thread([...way, ...rounds[0]], { w, taper: 0.12 }), ...rounds.slice(1).map((r) => thread(r, { w, taper: 0.12 }))].join('');
  };
  const vines = (x: number, y: number, s: number) => strokes([[[0, 0], [1, -14], [-4, -26]], [[1, -12], [10, -20], [12, -30]], [[-1, -18], [-11, -24]]].map((l) => move(l as P[], x, y, s)), 2 * Math.sqrt(s));
  return {
    ref: 'Habakkuk 2:1-3',
    wide: draw(-60, [[-130, 196], [-30, 184], [80, 194], [200, 190], [310, 180], [420, 190], [520, 178]], 289, [138, 262, 36, 158], 5, [[-140, 268], [-40, 262], [30, 274], [76, 270]], [140, 100, 70], [-110, 500, -50, 130], town(330, 181, 0.6) + vines(262, 236, 0.9) + vines(304, 256, 1) + vines(352, 240, 0.9), 1, 4),
    tall: draw(-130, [[-150, 470], [-30, 448], [80, 464], [200, 458], [310, 444], [420, 458], [600, 440]], 689, [188, 624, 62, 390], 6, [[-160, 640], [-40, 620], [30, 648], [80, 640]], [192, 226, 128], [-120, 560, -110, 340], town(368, 448, 0.9) + vines(334, 540, 1.6) + vines(400, 590, 1.8), 1.7, 5.4),
  };
};

// ---------- Daniel: a stone on the mouth of the den, tied and sealed, and a man below among the lions ----------
const sealed = (): Opening => {
  const lion = (x: number, y: number, s: number, dir: 1 | -1) => {
    const put = (pts: P[]) => move(pts, x, y, dir * s, s);
    const body = put([[-32, -14], [-34, -26], [-28, -33], [-8, -31], [10, -34], [22, -30], [24, -16], [23, 0], [16, 0], [14, -13], [-14, -13], [-19, -8], [-18, 0], [-26, 0], [-27, -8]]);
    const mane = put(Array.from({ length: 22 }, (_, i): P => { const a = (i / 22) * Math.PI * 2; const r = i % 2 ? 13.6 : 17; return [24 + Math.cos(a) * r, -36 + Math.sin(a) * r]; }));
    const face = put(ring(27, -35, 8.6, 9, 12));
    return shape('wash paper', body) + shape('wash ochre', body) + ink(body, { w: 1.9 * Math.sqrt(s), closed: true }) + ink(put([[-33, -26], [-44, -22], [-46, -36], [-52, -42]]), 1.9 * Math.sqrt(s)) + blot(mane, false) + shape('wash paper', face) + shape('wash ochre', face) + blot(put([[31, -36], [36, -35], [33, -31.4]]), false) + ink(put([[33, -31], [31, -28], [27, -28.6]]), 1.3 * Math.sqrt(s)) + dot(...put([[28.6, -38]])[0], 1.2 * s);
  };
  const draw = (top: number, ground: number, bottom: number, pit: P[], stone: [number, number, number, number], cords: P[][], seals: P[], man: Who, lions: [number, number, number, 1 | -1][], house: [number, number, number], lamp: Who, k: number, w: number) => {
    const den = curve(pit, false, 4); const [sx, sy, a, b] = stone; const [hx, hw, hh] = house;
    const rock = curve(move([[-1, 0.1], [-1.06, -0.4], [-0.8, -0.9], [-0.2, -1.04], [0.5, -0.96], [0.98, -0.62], [1.05, 0.06]], sx, sy, a, b), false, 4);
    return [shape('wash deeper', [[-150, top], [600, top], [600, ground], [-150, ground]], false), stars(-130, 560, top + 8, ground * 0.6, 20, 1.4 * Math.sqrt(k)), moon(...lamp), field('ochre', [[-150, ground], [600, ground]], bottom, 5), shape('wash paper', den, false), shape('wash deeper', den, false), ink(den, { w: 2.2, step: 9 }), floorLine(ground, 1.8), slab(box(hx, ground, hw, hh), 'shade', 2), slab(box(hx + hw * 0.3, ground - hh * 0.5, hw * 0.34, hh * 0.32), 'glow', 1.7), person(hx + hw * 0.47, ground - hh * 0.5, hh * 0.27),
      ...lions.map((l) => lion(...l)), person(...man), arm(...man, [[2.2, -14.4], [4.4, -10.4], [3.2, -7.6]], 1.8), arm(...man, [[-2.2, -14.4], [-4.4, -10.4], [-3.2, -7.6]], 1.8), shape('wash paper', rock, false), shape('wash shade', rock, false), ink([...rock, rock[0]], { w: 2.3, step: 6 }), ...cords.map((c) => thread(c, { w, taper: 0.1 })), ...seals.map(([p, q], i) => { const o = ring(p, q, 7.4 * k, 6.6 * k, 10); return shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.7 * Math.sqrt(k), closed: true }) + (i ? ink([[p - 3 * k, q], [p + 3 * k, q]], 1.4) : ink([[p, q - 3 * k], [p, q + 3 * k]], 1.4)); })].join('');
  };
  return {
    ref: 'Daniel 6:16-18',
    wide: draw(-60, 128, 292, [[166, 128], [164, 150], [128, 164], [62, 178], [36, 214], [40, 258], [96, 270], [200, 272], [300, 268], [346, 252], [344, 206], [310, 176], [252, 164], [216, 150], [214, 128]], [190, 130, 52, 38], [[[126, 131], [150, 103], [190, 110], [230, 122], [252, 131]], [[256, 131], [232, 102], [190, 110], [148, 121], [130, 131]]], [[190, 110], [232, 103]], [194, 260, 66], [[96, 262, 0.92, 1], [292, 258, 0.92, -1], [132, 212, 0.6, 1], [262, 212, 0.6, -1]], [318, 60, 96], [70, 28, 14], 1, 4),
    tall: draw(-130, 300, 692, [[196, 300], [194, 346], [140, 380], [62, 414], [34, 490], [40, 600], [110, 634], [230, 640], [350, 632], [416, 596], [414, 480], [380, 410], [304, 380], [256, 346], [254, 300]], [226, 304, 84, 62], [[[122, 306], [162, 260], [226, 272], [290, 291], [326, 306]], [[332, 306], [292, 259], [226, 272], [160, 289], [128, 306]]], [[226, 272], [292, 260]], [230, 606, 128], [[112, 620, 1.36, 1], [350, 616, 1.36, -1], [122, 496, 0.98, 1], [336, 496, 0.98, -1]], [340, 90, 170], [84, 60, 24], 1.6, 5.2),
  };
};

// ---------- Nebuchadnezzar's dream: the tall tree is down, and a band is round the stump that stays ----------
const band = (): Opening => {
  const bird = ([x, y, r]: Who): P[][] => [[[x - r, y - r * 0.5], [x - r * 0.4, y - r * 0.7], [x, y]], [[x, y], [x + r * 0.4, y - r * 0.8], [x + r, y - r * 0.6]]];
  const goes = (x: number, y: number, s: number, dir: 1 | -1) => blot(move([[-15, 0], [-14, -9], [-17, -15], [-20, -14], [-18, -19], [-4, -19], [6, -20], [11, -29], [10, -35], [13, -31], [16, -35], [16, -29], [21, -24], [19, -21], [13, -21], [10, -13], [11, 0], [8, 0], [6, -10], [-7, -10], [-11, -7], [-12, 0]], x, y, dir * s, s), false);
  const draw = (top: number, land: P[], bottom: number, stump: [number, number, number, number], log: [number, number, number, number, number], stubs: [number, number, number, number][], loose: [number, number, number][], birds: Who[], animals: [number, number, number, 1 | -1][], grass: [number, number][], k: number, w: number) => {
    const [x, y, a, h] = stump; const [lx, ly, lr, ex, ey] = log;
    const side = (d: 1 | -1): P[] => [[x + d * a, y - h], [x + d * a * 1.04, y - h * 0.4], [x + d * a * 1.3, y - h * 0.1], [x + d * a * 1.9, y + h * 0.12]];
    const body: P[] = [...curve(side(-1).reverse(), false, 4), ...curve(side(1), false, 4), [x + a, y + h * 0.1], [x, y + h * 0.16], [x - a, y + h * 0.1]];
    const cut = ring(x, y - h, a, a * 0.3, 16);
    // The trunk is as wide as the stump and lies off to the right, with the branches cut (4:14).
    const trunk: P[] = [[lx, ly - lr], [(lx + ex) / 2, (ly + ey) / 2 - lr * 1.02], [ex, ey - lr], [ex, ey + lr], [(lx + ex) / 2, (ly + ey) / 2 + lr * 0.97], [lx, ly + lr]]; const face = ring(lx, ly, lr * 0.34, lr, 16);
    const stub = ([p, q, l, r]: [number, number, number, number]) => { const o: P[] = [[p - r, q], [p - r + l * 0.4, q - l], [p + r + l * 0.4, q - l], [p + r * 1.2, q]]; const c = ring(p + l * 0.4, q - l, r, r * 0.42, 10); return shape('wash paper', o, false) + shape('wash shade', o, false) + ink([o[0], o[1]], 1.8) + ink([o[3], o[2]], 1.8) + shape('wash paper', c) + shape('wash glow', c) + ink(c, { w: 1.6, closed: true }); };
    const leaf = ([p, q, t]: Who) => { const o = move(turn([[-6, 0], [-1, -3.4], [6, 0], [-1, 3]], t), p, q, k); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.3, closed: true }); };
    const turns = Array.from({ length: 2 }, (_, i): P[] => { const v = y - h * (0.66 - i * 0.17); const q = a * 1.06; return Array.from({ length: 9 }, (_, j): P => { const t = j / 8; return [x - q + 2 * q * t, v + Math.sin(t * Math.PI) * a * 0.3]; }); });
    return [sky('deep', top, land), stars(-120, 540, top + 8, land[2][1] * 0.6, 26, 1.4 * Math.sqrt(k)), field('ochre', land, bottom, 5), ink(land, 1.7), shape('wash paper', trunk, false), shape('wash shade', trunk, false), ink(trunk.slice(0, 3), 2.1), ink(trunk.slice(3), 2.1), strokes([0.2, 0.42, 0.66].map((t, i): P[] => { const p = lx + (ex - lx) * t; const q = ly + (ey - ly) * t + lr * (i % 2 ? 0.4 : -0.3); return [[p, q], [p + 24 * k, q - 3 * k], [p + 44 * k, q - 3 * k]]; }), 1.4), shape('wash paper', face), shape('wash glow', face), ink(face, { w: 2, closed: true }), ink(ring(lx, ly, lr * 0.19, lr * 0.56, 12), { w: 1.3, closed: true }), ...stubs.map(stub), ...loose.map(leaf), ...animals.map((g) => goes(...g)), strokes(birds.flatMap(bird), 1.8 * Math.sqrt(k)),
      shape('wash paper', body, false), shape('wash shade', body, false), ink(side(-1), 2.2), ink(side(1), 2.2), shape('wash paper', cut), shape('wash glow', cut), ink(cut, { w: 2, closed: true }), ink(ring(x, y - h, a * 0.62, a * 0.18, 14), { w: 1.3, closed: true }), ink(ring(x, y - h, a * 0.28, a * 0.08, 10), { w: 1.2, closed: true }), ...turns.map((l) => thread(l, { w, taper: 0.08 })), tufts(grass, 1.3 * k), spots(grass.flatMap(([p, q], i): Who[] => [[p - 3.6 * k, q - 12 * k, 1.5 * k], [p + 10 * k, q - (10 + rnd(i) * 3) * k, 1.4 * k]]))].join('');
  };
  return {
    ref: 'Daniel 4:10-17',
    wide: draw(-60, [[-130, 176], [-20, 166], [90, 172], [200, 162], [310, 168], [420, 158], [520, 166]], 289, [128, 246, 44, 82], [222, 206, 42, 560, 186], [[276, 160, 20, 9], [344, 155, 24, 10]], [[252, 262, 20], [292, 270, -30], [330, 256, 60], [366, 266, 10], [196, 270, -12], [310, 150, 24], [24, 246, 40]], [[190, 74, 11], [232, 50, 13], [276, 82, 10], [150, 40, 11], [330, 58, 12], [212, 108, 9]], [[42, 178, 0.8, -1], [14, 190, 0.9, -1]], [[40, 262], [72, 274], [180, 268], [216, 278], [262, 262], [306, 272], [350, 264], [12, 280]], 1, 4.4),
    tall: draw(-130, [[-150, 390], [-20, 370], [90, 380], [200, 360], [310, 372], [420, 352], [600, 366]], 689, [156, 580, 74, 146], [296, 470, 72, 640, 430], [[356, 392, 40, 15], [430, 382, 44, 16]], [[300, 580, 20], [350, 596, -30], [396, 572, 60], [420, 640, 10], [220, 650, -12], [16, 548, 40], [330, 660, 34]], [[210, 180, 18], [282, 130, 22], [350, 200, 17], [140, 110, 18], [410, 120, 20], [246, 250, 15], [90, 200, 15]], [[66, 398, 1.3, -1], [28, 424, 1.5, -1]], [[34, 610], [80, 650], [240, 640], [300, 620], [356, 652], [410, 610], [150, 664]], 1.7, 6),
  };
};

// ---------- Cyrus: a line of his decree runs on, out of the page, and becomes the road home ----------
const decree = (): Opening => {
  const load = (x: number, y: number, h: number, i: number) => { const s = h / 24; const o = move([[-9, -10], [-10.4, -16], [-6.4, -19.4], [-2.6, -16], [-2.6, -10]], x, y, s); return (i % 2 ? shape('wash paper', o) + shape('wash glow', o) + ink(o, { w: 1.5, closed: true }) : '') + person(x, y, h, 0.8) + (i % 3 ? arm(x, y, h, [[2.4, -14.4], [5.4, -11], [8, -10.4]], 1.7) : staff(x, y, h, 1)); };
  const draw = (hills: P[], land: P[], bottom: number, king: Who, page: [number, number, number, number], text: [number, number, number, number], road: P[], folk: Who[], ass: Who, home: Who, w: number) => {
    const [x, y, h] = king; const s = h / 24; const [px, py, a, b] = page;
    const seat = move([[-9, 0], [-9, -25], [-5, -32], [2, -32], [6, -25], [6, 0]], x, y, s);
    const [gap, size, rows, last] = text;
    const lines = script(px + a * 0.12, px + a * 0.88, py - b * 0.82, gap, rows, last, size);
    return [ink(hills, 1.5), field('ochre', land, bottom, 5), ink(land, 1.8), town(...home), shape('wash paper', seat, false), shape('wash shade', seat, false), line(seat, 2.1), waits(...king), crown(x - 0.6 * s, y - 1.2 * s, h), slab(box(px, py, a, b), 'paper', 2), slab([[px - 5, py - b - 5], [px + a + 5, py - b - 6], [px + a + 5, py - b + 4], [px - 5, py - b + 4]], 'ochre', 1.8), thread([...lines, ...road], { w, taper: 0.25, step: 5 }), arm(x, y, h, [[2.2, -14.4], [6, -13.4], [((px - x) * 24) / h + 1, ((py - b * 0.55 - y) * 24) / h]], 2), beast(...ass), ...folk.map((f, i) => load(...f, i))].join('');
  };
  return {
    ref: 'Ezra 1:1-6',
    wide: draw([[-130, 110], [-20, 92], [100, 106], [210, 84], [310, 96], [400, 70], [520, 88]], [[-130, 214], [0, 206], [110, 210], [220, 180], [300, 146], [366, 122], [440, 128], [520, 118]], 289, [52, 254, 128], [112, 204, 64, 90], [17, 5, 4, 1], [[116, 212], [140, 246], [200, 262], [270, 254], [324, 232], [300, 204], [270, 188], [300, 168], [344, 152], [350, 132]], [[182, 262, 56], [276, 252, 52], [296, 212, 38], [304, 174, 26], [330, 162, 22]], [222, 262, 0.5], [352, 124, 0.8], 3.6),
    tall: draw([[-150, 210], [-20, 180], [100, 204], [210, 168], [310, 190], [420, 150], [600, 176]], [[-150, 480], [0, 466], [120, 472], [230, 410], [310, 330], [390, 276], [470, 284], [600, 264]], 689, [74, 566, 226], [176, 470, 100, 154], [29, 8, 4, 1], [[180, 490], [170, 560], [210, 622], [310, 630], [390, 580], [368, 510], [300, 470], [310, 420], [366, 390], [376, 340], [356, 306]], [[200, 640, 104], [356, 620, 92], [386, 540, 74], [326, 452, 56], [372, 376, 42]], [272, 650, 0.86], [360, 292, 1.1], 5),
  };
};

// ---------- Esther: between the gate and the queen's window a word goes there and back, and there again ----------
const toAndFro = (): Opening => {
  const draw = (floor: number, bottom: number, mordecai: Who, gate: [number, number, number, number], arch: [number, number], court: [number, number, number], win: [number, number, number, number], runs: P[], mid: Who, back: string, k: number, w: number) => {
    const [gx, gy, gw, gh] = gate; const [ax, ah] = arch; const [cx, cw, ch] = court; const [wx, wy, ww, wh] = win;
    const teeth = (x: number, y: number, a: number, n: number): P[] => Array.from({ length: n }, (_, i): P[] => { const m = a / (2 * n - 1); const u = x + 2 * m * i; return [[u, y], [u, y - m], [u + m, y - m], [u + m, y]]; }).flat();
    const front: P[] = [[gx, gy], ...teeth(gx, gy - gh, gw, 4), [gx + gw, gy]]; const house: P[] = [[cx, floor], ...teeth(cx, floor - ch, cw, 8), [cx + cw, floor]];
    const hole = curve([[gx + ax, gy], [gx + ax, gy - ah * 0.7], [gx + gw / 2, gy - ah], [gx + gw - ax, gy - ah * 0.7], [gx + gw - ax, gy]], false, 4);
    const m = wx + ww / 2; const h = wh * 0.96;
    const veil = move([[-6.6, -2], [-5.6, -10], [-4.6, -16.4], [-2.8, -20], [0, -21], [2.8, -20], [4.6, -16.4], [5.6, -10], [6.6, -2], [4, -2], [2.8, -11.6], [0, -13.6], [-2.8, -11.6], [-4, -2]], m, wy, h / 24);
    return [back, field('ochre', [[-150, floor], [600, floor]], bottom, 5), shape('wash paper', house, false), shape('wash shade', house, false), line(house, 2.1), floorLine(floor, 1.8), slab(box(wx, wy, ww, wh), 'glow', 2.2), blot(move([[-6.4, 0], [-6, -8], [-3, -13.8], [3, -13.8], [6, -8], [6.4, 0]], m, wy, h / 24)), shape('wash paper', veil), shape('wash shade', veil), ink(veil, { w: 1.5, closed: true }), head(m, wy - (17 * h) / 24, (3 * h) / 24), crown(m, wy + (3.6 * h) / 24, h), slab([[wx - 6 * k, wy], [wx - 6 * k, wy + 7 * k], [wx + ww + 6 * k, wy + 7 * k], [wx + ww + 6 * k, wy]], 'ochre', 1.8), shape('wash paper', front, false), shape('wash ochre', front, false), line(front, 2.2), shape('wash paper', hole, false), shape('wash deep', hole, false), ink(hole, 2),
      thread(runs, { w, taper: 0.18 }), person(...mid, 0.8), arm(...mid, [[2.4, -14.4], [5.6, -11.6], [8.4, -12.6]], 1.8), person(...mordecai, 0.3), arm(...mordecai, k > 1 ? [[2.4, -14.6], [4.4, -13], [5.8, -16.4]] : [[2.4, -14.6], [6, -14.4], [9.4, -17]], 1.9), arm(...mordecai, [[-2.4, -14.6], [-4.6, -10.4], [-3, -7]], 1.9), strokes([[[-3.6, -2.4], [-1.4, -5], [1, -2.8]], [[0.6, -4.8], [2.8, -7], [4, -5]], [[-3, -9], [-1, -11], [1, -9.4]]].map((l) => move(l as P[], mordecai[0], mordecai[1], mordecai[2] / 24)), 1.5 * Math.sqrt(k), 'wash paper')].join('');
  };
  return {
    ref: 'Esther 4:1-17',
    wide: draw(226, 289, [46, 266, 108], [108, 244, 82, 132], [16, 84], [238, 190, 178], [296, 128, 56, 66], [[90, 186], [130, 198], [190, 190], [240, 160], [284, 116], [292, 102], [276, 98], [234, 134], [186, 174], [140, 182], [120, 206], [150, 222], [200, 212], [250, 180], [292, 136], [304, 142], [290, 160], [250, 204], [206, 232], [150, 238], [94, 214]], [222, 278, 70], ink([[-130, 104], [-20, 90], [60, 100], [150, 84], [240, 96]], 1.5), 1, 3.6),
    tall: draw(500, 689, [70, 628, 206], [120, 530, 128, 250], [24, 166], [236, 330, 390], [306, 268, 92, 116], [[122, 482], [172, 446], [226, 380], [262, 290], [294, 228], [304, 204], [282, 196], [250, 240], [214, 330], [172, 400], [152, 420], [160, 470], [200, 456], [244, 400], [284, 316], [316, 288], [334, 300], [312, 330], [270, 420], [222, 490], [172, 516], [122, 512]], [276, 620, 128], ink([[-150, 230], [-20, 204], [90, 224], [240, 200]], 1.8), 1.6, 5),
  };
};

// ---------- The return: a builders' line is stretched, and the wall comes up to meet it ----------
const builders = (): Opening => {
  const draw = (hills: P[], floor: number, bottom: number, cord: [P, P], parts: [number, number, number][], a: number, b: number, folk: [number, number, number, -1 | 0 | 1][], heap: [number, number][], homes: string, k: number, w: number) => {
    const part = (x: number, end: number, n: number, i0: number) => { const o: P[] = [[x, floor], [x, floor - n * b], [end, floor - n * b], [end, floor]]; const joints: string[] = []; for (let j = 0; j < n; j++) { const v = floor - j * b; if (j) joints.push(`M${x} ${n1(v)}H${end}v1.3H${x}z`); let u = x; for (let i = 0; u < end; i++) { u += a * (0.7 + rnd(i + j * 13 + i0) * 0.62); if (u < end - a * 0.3) joints.push(`M${n1(u)} ${n1(v)}l${n1(rnd(i + j) - 0.5)}-${b}h1.3l${n1(0.5 - rnd(i + j))} ${b}z`); } } const cls = ['shade', 'ochre'][i0 % 2]; return shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + `<path class="ink" d="${joints.join('')}"/>` + line(o, 2); };
    const [p, q] = cord; const at = (x: number) => p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]);
    const post = ([x, y]: P) => ink([[x, floor + 14 * k], [x + 1, y - 16 * k]], { w: 3.6 * k, taper: 0.01 });
    const wrap = ([x, y]: P, d: 1 | -1) => [0, 1, 2].map((i) => thread([[x - 4 * k, y - 4 * k + i * 4 * k], [x + 4.6 * k, y - 2.6 * k + i * 4 * k]], { w, taper: 0.05 })).join('') + thread([[x, y + 5 * k], [x + d * 6 * k, y + 18 * k], [x + d * 2 * k, y + 30 * k]], { w: w * 0.8, taper: 0.4 });
    return [ink(hills, 1.5), homes, field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.6), ...parts.map(([x, end, n], i) => part(x, end, n, i)), post(p), post(q), thread([p, [(p[0] + q[0]) / 2, at((p[0] + q[0]) / 2) + 1.4 * k], q], { w, taper: 0.02 }), wrap(p, -1), wrap(q, 1),
      ...folk.map(([x, y, h, d]) => { const s = h / 24; const stone = move([[-6, -23], [-6, -30], [6, -30.6], [6, -23]], x, y, s); return d === 0 ? person(x, y, h) + arm(x, y, h, [[2.4, -14.6], [6, -18], [5, -23]], 1.8) + arm(x, y, h, [[-2.4, -14.6], [-6, -18], [-5, -23]], 1.8) + slab(stone, 'shade', 1.5) : person(x, y, h, d * 0.7) + arm(x, y, h, [[d * 2.4, -14.4], [d * 6, -14], [d * 9.4, -16.6]], 1.8); }), ...heap.map(([x, y], i) => slab(box(x, y, a * (0.7 + rnd(i) * 0.4), b * 0.9), i % 2 ? 'glow' : 'shade', 1.6))].join('');
  };
  return {
    ref: 'Nehemiah 2:17-18; 3:1-12',
    wide: draw([[-130, 96], [-20, 76], [90, 92], [200, 70], [310, 88], [420, 66], [520, 84]], 226, 289, [[18, 128], [374, 126]], [[-150, 14, 5], [22, 92, 4], [92, 160, 2], [160, 236, 3], [236, 304, 1], [304, 370, 4], [378, 560, 5]], 27, 19, [[128, 262, 88, 0], [76, 254, 74, 1], [198, 268, 84, 1], [262, 260, 86, 1], [286, 266, 54, 0], [340, 262, 80, -1]], [[228, 284], [20, 282], [160, 287], [36, 270]], slab(box(100, 226, 44, 112), 'glow', 1.6) + slab(box(244, 226, 50, 126), 'glow', 1.6) + slab(box(258, 134, 12, 13), 'deeper', 1.3) + slab(box(112, 150, 11, 13), 'deeper', 1.3), 1, 3.6),
    tall: draw([[-150, 230], [-20, 200], [90, 224], [200, 190], [310, 216], [420, 180], [600, 206]], 500, 689, [[28, 270], [426, 266]], [[-150, 22, 7], [34, 120, 6], [120, 200, 3], [200, 290, 4], [290, 356, 2], [356, 420, 5], [432, 640, 7]], 42, 33, [[160, 590, 170, 0], [84, 562, 140, 1], [234, 610, 164, 1], [308, 580, 158, 1], [366, 650, 100, 0], [426, 590, 146, -1]], [[186, 660], [24, 640], [54, 676], [286, 670]], slab(box(130, 500, 64, 210), 'glow', 1.8) + slab(box(286, 500, 74, 260), 'glow', 1.8) + slab(box(306, 302, 18, 22), 'deeper', 1.5) + slab(box(150, 350, 17, 22), 'deeper', 1.5), 1.6, 5),
  };
};

// ---------- Zechariah: the streets of Jerusalem, full of old people with their staffs and of children who play ----------
const play = (): Opening => {
  const scarf = (x: number, y: number, h: number, dir: 1 | -1) => { const o = move([[2.6, -24], [0, -26], [-3.2, -25], [-4.6, -21.6], [-5.4, -16.4], [-7.2, -11], [-3.4, -12.6], [-1.6, -17.6], [0.6, -21]], x, y, (dir * h) / 24, h / 24); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6, closed: true, step: 6 }); };
  /** Children along the string: the raised hand of each one is on it. */
  const hold = (l: P[], kids: number[], [far, near]: [number, number], floor: number, bottom: number) => { const all = curve(l, false, 2); return kids.map((t): [number, number, number, 1 | -1] => { const i = Math.round(t * (all.length - 3)) + 1; const [px, py] = all[i]; const h = far + ((near - far) * (py - floor)) / (bottom - floor); const d = all[i + 1][0] > all[i - 1][0] ? 1 : -1; return [px + (d * 4.4 * h) / 24, py + (22.6 * h) / 24, h, d]; }); };
  const draw = (floor: number, bottom: number, houses: [number, number, number, number, string][], hills: P[], string0: P[], kids: number[], size: [number, number], old: [number, number, number, 1 | -1][], stands: Who[], w: number) => [ink(hills, { w: 1.5, step: 14 }), field('glow', [[-150, floor], [600, floor]], bottom, 5), ...houses.map(([x, y, a, b, c], i) => slab(box(x, y, a, b), c, 2) + slab(box(x + a * (i % 2 ? 0.16 : 0.56), y, a * 0.24, b * 0.4), 'deeper', 1.6) + slab(box(x + a * (i % 2 ? 0.58 : 0.18), y - b * 0.56, a * 0.18, b * 0.18), 'deeper', 1.4) + blot([[x - 4, y - b - 0.8], [x + a + 4, y - b - 2.2], [x + a + 3.6, y - b + 0.8], [x - 3.6, y - b + 1.2]], false)), ink([[-150, floor], [200, floor + 0.8], [600, floor]], { w: 1.4, step: 24 }),
    ...old.map(([x, y, h, d]) => waits(x, y, h, d) + arm(x, y, h, [[d * 11, 0.6], [d * 11.4, -17]], 1.5) + arm(x, y, h, [[d * 2.4, -13.4], [d * 7, -12.4], [d * 11.2, -13.6]], 1.8)), ...stands.map((p) => person(...p, -0.8) + staff(...p, -1)), thread(string0, { w, taper: 0.3 }), scarf(...old[0]), ...hold(string0, kids, size, floor, bottom).map(([x, y, h, d], i) => runner(x, y, h, d) + (i % 3 === 1 ? blot(move([[-1.4, -15], [2.4, -15.6], [4.4, -9], [6, -3.4], [-1, -2], [-8, -3.6], [-4, -9]], x, y, (d * h) / 24, h / 24), false) : '') + arm(x, y, h, [[d * 1.8, -15], [d * -2, -18.4], [d * -4.4, -22.6]], 2.4))].join('');
  return {
    ref: 'Zechariah 8:3-5',
    wide: draw(170, 289, [[-120, 172, 90, 90, 'shade'], [-30, 174, 84, 112, 'ochre'], [62, 170, 62, 76, 'shade'], [264, 170, 58, 82, 'ochre'], [324, 174, 90, 118, 'shade'], [416, 172, 90, 84, 'ochre']], [[-130, 92], [60, 100], [160, 70], [230, 66], [300, 90], [520, 80]], [[134, 176], [160, 168], [190, 176], [228, 172], [254, 186], [232, 202], [184, 200], [148, 204], [130, 218], [146, 236], [180, 228], [232, 234], [284, 226], [312, 230]], [0.08, 0.22, 0.42, 0.68, 0.81, 0.94], [26, 62], [[35, 254, 76, 1], [356, 262, 78, -1]], [[113, 230, 70]], 3.6),
    tall: draw(330, 689, [[-140, 340, 130, 170, 'shade'], [-12, 346, 120, 230, 'ochre'], [112, 332, 70, 130, 'shade'], [286, 332, 66, 146, 'ochre'], [352, 346, 120, 246, 'shade'], [476, 340, 110, 160, 'ochre']], [[-150, 160], [60, 180], [180, 130], [260, 126], [360, 160], [600, 150]], [[170, 346], [206, 330], [256, 346], [300, 340], [326, 372], [290, 404], [220, 398], [150, 410], [116, 446], [150, 482], [230, 466], [310, 480], [340, 520], [290, 554], [210, 540], [130, 548], [76, 556]], [0.05, 0.15, 0.37, 0.46, 0.58, 0.8, 0.92], [44, 116], [[44, 474, 116, 1], [404, 616, 130, -1]], [[398, 452, 116]], 5),
  };
};

/** The pictures from Zephaniah to Malachi, by lesson id. */
export const EXILE: Record<string, () => Opening> = {
  'curious/80-zephaniah': lamplight,
  'curious/28-jonah': moored,
  'curious/78-nahum': goodNews,
  'curious/57-hosea': firstSteps,
  'curious/64-amos-and-micah': sandals,
  'curious/75-joel': furrow,
  'curious/46-jeremiah': dictated,
  'curious/79-obadiah': nest,
  'curious/67-ezekiel': baggage,
  'curious/61-habakkuk': watch,
  'curious/30-daniel': sealed,
  'curious/109-two-kings-of-babylon': band,
  'curious/166-cyrus': decree,
  'curious/33-esther': toAndFro,
  'curious/48-the-return': builders,
  'curious/81-haggai-zechariah-malachi': play,
};

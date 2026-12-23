// The opening pictures from Timothy to the last page. The rules are at the top of openings.ts.
import { curve, dot, stitches, type P } from './pen.ts';
import { arm, blot, box, crowd, crown, edges, field, floorLine, ink, line, moon, move, person, ring, rnd, shape, slab, staff, strokes, thread, town, tufts, turn, waits, type Opening } from './openings-kit.ts';
import { stars } from './openings5.ts';

type Who = [number, number, number];
type Box = [number, number, number, number];
type Faces = [number, number, number, 1 | -1];
/** An open doorway or a window with light in it. */
const opened = (o: P[], cls = 'glow', w = 2) => shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + edges(o, w);
/** A door with a round top, from the middle of its foot. */
const arch = (x: number, y: number, a: number, b: number): P[] => [[x - a / 2, y], ...curve([[x - a / 2, y - b * 0.66], [x - a * 0.3, y - b * 0.93], [x, y - b], [x + a * 0.3, y - b * 0.93], [x + a / 2, y - b * 0.66]], false, 5), [x + a / 2, y]];
/** A closed roll of writing, turned by `deg`. */
const roll = (x: number, y: number, a: number, r: number, deg: number) => { const t = (deg * Math.PI) / 180; const put = (pts: P[]) => pts.map(([u, v]): P => [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)]); const o = put([[-a, -r], [a, -r], [a, r], [-a, r]]); return shape('wash paper', o, false) + shape('wash glow', o, false) + edges(o, 1.8) + ink(put([[-a - r, 0], [-a, 0]]), r * 0.7) + ink(put([[a, 0], [a + r, 0]]), r * 0.7); };
/** A small oil lamp with its flame. */
const lamp = (x: number, y: number, s: number) => { const o = move([[-9, -4], [-7, 2], [0, 4], [8, 1], [13, -4], [6, -5]], x, y, s); return `<g class="salt">${shape('wash paper', ring(x + 12 * s, y - 10 * s, 11 * s, 12 * s, 10))}${blot(move([[-1.6, 0], [-2.4, -4.4], [0, -10], [2.4, -4.4], [1.6, 0]], x + 12 * s, y - 5 * s, s))}</g>` + shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.6 * Math.sqrt(s), closed: true }); };
const under = (bottom: number): P[] => curve([[600, bottom], [420, bottom + 4], [240, bottom - 3], [60, bottom + 3], [-150, bottom]], false, 8);
const wave = (x: number, y: number, k: number): P[] => [[x, y], [x + 7 * k, y - 3 * k], [x + 14 * k, y], [x + 21 * k, y - 3 * k], [x + 28 * k, y]];
/** A cloth over the head of someone who sits (dir 1: faces right). */
const scarf = ([x, y, h, dir]: Faces) => { const o = move([[2.6, -24], [0, -26], [-3.2, -25], [-4.6, -21.6], [-5.4, -16.4], [-7.2, -11], [-3.4, -12.6], [-1.6, -17.6], [0.6, -21]], x, y, (dir * h) / 24, h / 24); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6, closed: true, step: h > 120 ? 6 : 12 }); };

// ---------- Timothy: a small path leaves the gate of Lystra and runs into the long road ----------
const joins = (): Opening => {
  const draw = (hills: P[], land: P[], bottom: number, city: Box, gate: [number, number, number], road: P[], breadth: number[], path: P[], young: Who, elders: Who[], tuft: [number, number][], k: number, w: number) => {
    const [cx, cy, cw, ch] = city; const [gx, gw, gh] = gate; const m = cw / 13;
    const wall: P[] = [[cx, cy], ...Array.from({ length: 7 }, (_, i): P[] => { const u = cx + i * 2 * m; return [[u, cy - ch], [u, cy - ch - m], [u + m, cy - ch - m], [u + m, cy - ch]]; }).flat(), [cx + cw, cy]];
    const side = (d: 1 | -1) => curve(road.map(([x, y], i): P => [x, y + d * breadth[i]]), false, 6); const a = side(-1); const b = side(1);
    return [ink(hills, 1.5), field('ochre', land, bottom, 5), ink(land, 1.8), shape('wash paper', [...a, ...[...b].reverse()], false), shape('wash glow', [...a, ...[...b].reverse()], false), ink(a, 1.4), ink(b, 1.4), slab(box(cx + cw * 0.2, cy - ch, cw * 0.24, ch * 0.5), 'glow', 1.7), slab(box(cx + cw * 0.56, cy - ch, cw * 0.28, ch * 0.34), 'ochre', 1.7), shape('wash paper', wall, false), shape('wash shade', wall, false), line(wall, 2.1), opened(arch(gx, cy, gw, gh), 'deep'), tufts(tuft, k),
      thread(path, { w, taper: 0.12, step: 4 }), ...elders.map((p, i) => (i ? person(...p, 0.4) + staff(...p, 1) : person(...p, -0.5) + arm(...p, [[-2.4, -14.4], [-6.2, -13], [-9.6, -14.6]], 1.9))), person(...young, 0.8), arm(...young, [[2.4, -14.4], [5.6, -12], [8.6, -13.4]], 1.8), blot(move([[-2, -15], [-6, -14], [-7.6, -9], [-3, -7.4]], young[0], young[1], young[2] / 24))].join('');
  };
  return {
    ref: 'Acts 16:1-3',
    wide: draw([[-130, 100], [-20, 78], [90, 96], [200, 70], [310, 92], [420, 66], [520, 84]], [[-130, 150], [40, 148], [200, 140], [340, 132], [520, 138]], 289, [-40, 170, 150, 66], [66, 28, 42], [[-150, 262], [20, 256], [150, 240], [260, 206], [340, 170], [400, 142], [440, 132]], [24, 22, 19, 14, 9, 5, 3], [[66, 172], [72, 190], [104, 200], [134, 212], [158, 236], [200, 226], [262, 205], [320, 180], [366, 157], [404, 140]], [122, 216, 62], [[212, 236, 78], [246, 226, 74]], [[300, 262], [340, 238], [24, 208]], 1, 4),
    tall: draw([[-150, 210], [-20, 176], [90, 204], [200, 166], [310, 196], [420, 156], [600, 184]], [[-150, 300], [60, 296], [220, 284], [360, 270], [600, 276]], 689, [-60, 360, 210, 116], [94, 46, 74], [[-150, 620], [30, 608], [180, 570], [290, 490], [350, 400], [388, 320], [410, 274]], [44, 40, 36, 28, 18, 9, 4], [[94, 362], [98, 400], [130, 440], [150, 500], [190, 562], [244, 526], [296, 480], [336, 414], [366, 350], [396, 290]], [140, 484, 108], [[252, 566, 136], [318, 520, 126]], [[360, 600], [30, 520], [400, 500]], 1.6, 5.4),
  };
};

// ---------- Philippi: women sit by the river, and the cord round Lydia's bundle of cloth has come open ----------
const riverside = (): Opening => {
  const tree = (a: number, b: number, h: number, k: number) => { const o = Array.from({ length: 12 }, (_, i): P => { const t = (i / 12) * Math.PI * 2; const r = h * (0.29 + rnd(i + 2) * 0.05); return [a + Math.cos(t) * r, b - h * 0.68 + Math.sin(t) * r * 1.05]; }); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.7 * Math.sqrt(k), closed: true, step: 9 }) + ink([[a + h * 0.02, b], [a - h * 0.01, b - h * 0.3], [a, b - h * 0.72]], 2.8 * Math.sqrt(k)) + strokes([[[a, b - h * 0.42], [a + h * 0.14, b - h * 0.6]], [[a, b - h * 0.5], [a - h * 0.13, b - h * 0.7]]], 1.8 * Math.sqrt(k)); };
  const draw = (hills: P[], bank: P[], edge: P[], bottom: number, city: Who, trees: Who[], women: Faces[], men: Faces[], cloth: Who, cord: P[], waves: P[][], k: number, w: number) => {
    const [x, y, s] = cloth; const fold = (dy: number, cls: string, dx: number) => { const o = move([[-24 + dx, dy], [-26 + dx, dy - 5], [-23 + dx, dy - 10], [22 + dx, dy - 10.6], [26 + dx, dy - 5], [23 + dx, dy]], x, y, s); return shape('wash paper', o) + shape(`wash ${cls}`, o) + ink(o, { w: 1.7 * Math.sqrt(s), closed: true }); };
    return [ink(hills, { w: 1.5, step: 14 }), field('ochre', bank, bottom - 14 * k, 5), ink(bank, { w: 1.7, step: 14 }), town(...city), ...trees.map((t) => tree(...t, k)), shape('wash paper', [...curve(edge, false, 6), ...under(bottom)], false), shape('wash water', [...curve(edge, false, 6), ...under(bottom)], false), ink(edge, { w: 1.7, step: 14 }), strokes(waves, 1.5), ...men.slice(1).map((p) => waits(...p)),
      ...women.map((p, i) => waits(...p) + scarf(p) + (i === 2 ? arm(p[0], p[1], p[2], [[-2.4, -13.4], [-7, -10.4], [-11.4, -11]], 1.9) : '')), ...men.slice(0, 1).map((p) => waits(...p) + arm(p[0], p[1], p[2], [[p[3] * 2.4, -13.6], [p[3] * 7, -13.4], [p[3] * 10.6, -16.4]], 1.9)), fold(0, 'deeper', 0), fold(-10, 'deep', 2), fold(-20, 'deeper', -1), thread(cord, { w, taper: 0.2, step: 4 * k })].join('');
  };
  return {
    ref: 'Acts 16:12-15',
    wide: draw([[-130, 92], [-20, 70], [90, 90], [200, 64], [310, 84], [420, 60], [520, 78]], [[-130, 138], [60, 132], [220, 136], [360, 128], [520, 134]], [[-150, 246], [-20, 250], [100, 256], [220, 250], [320, 260], [430, 252], [600, 258]], 289, [180, 133, 0.9], [[16, 176, 100], [368, 176, 112]], [[238, 188, 56, -1], [294, 196, 58, -1], [244, 240, 70, -1], [340, 240, 70, -1]], [[78, 228, 74, 1], [40, 200, 62, 1], [118, 184, 55, 1]], [291, 240, 0.5], [[302, 230], [300, 220], [290, 218], [277, 223], [276, 236], [284, 245], [264, 247], [240, 243], [220, 247], [204, 241]], [wave(40, 272, 1), wave(130, 277, 1), wave(230, 270, 1), wave(310, 278, 1), wave(-10, 280, 0.9)], 1, 3.8),
    tall: draw([[-150, 200], [-20, 168], [90, 194], [200, 158], [310, 188], [420, 150], [600, 176]], [[-150, 292], [60, 284], [220, 290], [380, 278], [600, 286]], [[-150, 580], [0, 586], [130, 598], [250, 588], [370, 602], [600, 592]], 689, [180, 287, 1.3], [[22, 350, 170], [430, 372, 200]], [[246, 400, 96, -1], [344, 416, 100, -1], [256, 512, 116, -1], [402, 540, 120, -1]], [[90, 526, 126, 1], [36, 410, 98, 1], [148, 396, 90, 1]], [322, 526, 0.62], [[336, 512], [333, 501], [321, 498], [306, 504], [303, 520], [312, 533], [286, 542], [250, 530], [214, 540], [186, 528]], [wave(40, 632, 1.5), wave(160, 652, 1.5), wave(280, 628, 1.5), wave(350, 660, 1.5), wave(90, 668, 1.4)], 1.6, 5),
  };
};

// ---------- Berea: one line goes from scroll to scroll, along the words ----------
const compares = (): Opening => {
  const draw = (floor: number, bottom: number, table: [number, number, number, number, number], sheets: Box[], folk: [number, number, number, number, number][], window: Box, rows: number, k: number, w: number) => {
    const [tl, tr, ty, td, leg] = table; const marks: P[] = [];
    const pages = sheets.map(([x, y, a, b], n) => {
      const q = b * 0.2; const at = (u: number, v: number): P => [x + q * (1 - v) + (a - q * 1.4 * (1 - v)) * u, y - b * (1 - v)]; const o = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)];
      const words = Array.from({ length: rows }, (_, j): P[][] => { const v = 0.16 + (j * 0.72) / (rows - 1); return Array.from({ length: 5 }, (_, i): P[] => { const u = 0.1 + i * 0.165; return [at(u, v), at(u + 0.07 + rnd(i + j * 7 + n) * 0.05, v)]; }); }).flat();
      const v = 0.16 + (([1, 2, 0, 2][n % 4] + 0.45) * 0.72) / (rows - 1); marks.push(at(0.04, v - 0.02), at(0.36, v), at(0.68, v - 0.01), at(0.96, v));
      const rod = (u: number) => ink([at(u, -0.1), at(u, 1.1)], 4.4 * k);
      return shape('wash paper', o, false) + edges(o, 1.6) + strokes(words, 1.7 * Math.sqrt(k)) + rod(0) + rod(1);
    });
    const way: P[] = sheets.flatMap((_, i) => { const own = marks.slice(i * 4, i * 4 + 4); if (i === sheets.length - 1) return own; const a = own[3]; const b = marks[i * 4 + 4]; return [...own, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (i % 2 ? -9 : 11) * k] as P]; });
    const [f, l] = [way[0], way[way.length - 1]]; const foot = (x: number) => slab(box(x, ty + td + leg, 14 * k, leg), 'ochre', 1.8);
    return [shape('wash glow', [[-150, -140], [600, -140], [600, floor], [-150, floor]], false), opened(box(...window), 'paper'), field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.7), ...folk.map(([x, y, h, lean]) => person(x, y, h, lean)), foot(tl + 10 * k), foot(tr - 24 * k), slab([[tl + td * 0.4, ty], [tr - td * 0.4, ty], [tr, ty + td], [tl, ty + td]], 'ochre', 2.1), slab(box(tl, ty + td + 7 * k, tr - tl, 7 * k), 'ochre', 1.9), ...pages,
      thread([[f[0] - 30 * k, f[1] + 16 * k], [f[0] - 13 * k, f[1] + 3 * k], ...way, [l[0] + 12 * k, l[1] + 5 * k], [l[0] + 18 * k, l[1] + 20 * k], [l[0] + 10 * k, l[1] + 34 * k]], { w, taper: 0.2, step: 4 }), ...folk.map(([x, y, h, lean, to]) => { const d = lean < 0 ? -1 : 1; return arm(x, y, h, [[d * 2.6, -14.2], [d * 5, -10.8], [((to - x) * 24) / h, k > 1 ? 1.4 : -7]], 1.9); })].join('');
  };
  return {
    ref: 'Acts 17:10-12',
    wide: draw(206, 289, [22, 368, 176, 62, 36], [[46, 232, 92, 42], [152, 232, 92, 42], [258, 232, 92, 42]], [[66, 214, 100, 0.7, 92], [130, 214, 106, 0.6, 166], [196, 214, 100, -0.6, 180], [262, 214, 106, 0.6, 292], [330, 214, 98, -0.8, 306]], [296, 86, 56, 56], 4, 1, 3.6),
    tall: draw(400, 689, [8, 442, 380, 186, 84], [[62, 460, 148, 62], [240, 460, 148, 62], [40, 556, 172, 76], [238, 556, 172, 76]], [[108, 404, 170, 0.7, 140], [186, 404, 184, 0.5, 210], [272, 404, 172, -0.5, 250], [350, 404, 178, -0.8, 320]], [172, 190, 106, 116], 4, 1.5, 4.8),
  };
};

// ---------- Athens: his walk goes round every statue and stops at an altar with nothing on it ----------
const stops = (): Opening => {
  const statue = (x: number, y: number, s: number, i: number) => {
    const h = [30, 46, 22, 38, 34][i % 5]; const base = move([[-13, 0], [-13, -5], [-9, -7], [-9, -h], [-12, -h - 3], [12, -h - 3], [9, -h], [9, -7], [13, -5], [13, 0]], x, y, s);
    const o = move([[[-6, 0], [-5, -14], [-8, -24], [-3, -29], [3, -29], [8, -24], [5, -14], [6, 0]], [[-7, 0], [-6, -16], [-6, -27], [6, -27], [6, -16], [7, 0]], [[-10, 0], [-10, -12], [-4, -18], [4, -18], [10, -12], [10, 0]]][i % 3] as P[], x, y - (h + 3) * s, s);
    const hd = ring(x, y - (h + 3 + [34, 32, 23][i % 3]) * s, 5 * s, 5.4 * s, 9); const lift = move((i % 2 ? [[5, -25], [12, -30], [12, -42]] : [[-6, -24], [-12, -18], [-9, -9]]) as P[], x, y - (h + 3) * s, s);
    const part = (p: P[]) => shape('wash paper', p) + shape('wash shade', p) + ink(p, { w: 1.6 * Math.sqrt(s), closed: true });
    return slab(base, i % 2 ? 'shade' : 'ochre', 1.8) + (i % 3 === 2 ? '' : ink(lift, 2.6 * Math.sqrt(s))) + part(o) + part(hd);
  };
  const draw = (hill: P[], temple: Who, floor: number, bottom: number, all: Who[], altar: Who, path: P[], man: Who, w: number) => {
    const t = (pts: P[]) => move(pts, ...temple); const a = (pts: P[]) => move(pts, ...altar); const rock: P[] = [...curve(hill, false, 6), [600, floor], [-150, floor]];
    return [shape('wash shade', rock, false), ink(hill, 1.6), slab(t([[-34, 0], [-34, -4], [34, -4], [34, 0]]), 'glow', 1.5), ...[-28, -14, 0, 14, 28].map((u) => ink(t([[u, -4], [u, -24]]), 2.6 * temple[2])), slab(t([[-34, -24], [0, -38], [34, -24]]), 'glow', 1.6), field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.6), thread(path, { w, taper: 0.16, step: 4 }), ...all.map(([x, y, s], i) => statue(x, y, s, i)),
      slab(a([[-20, 0], [-20, -5], [-15, -7], [-15, -27], [-19, -30], [-19, -35], [19, -35], [19, -30], [15, -27], [15, -7], [20, -5], [20, 0]]), 'paper', 2), slab(a([[-11, -12], [-11, -23], [11, -23], [11, -12]]), 'glow', 1.3), person(...man, 0.5), arm(...man, [[2.4, -14.4], [4.8, -10.4], [3.4, -7]], 1.8), arm(...man, [[-2.4, -14.4], [-5, -11.4], [-1, -9.6]], 1.8)].join('');
  };
  return {
    ref: 'Acts 17:16-23',
    wide: draw([[-150, 124], [40, 120], [110, 84], [170, 72], [250, 74], [300, 96], [360, 122], [600, 126]], [208, 73, 0.8], 158, 289, [[112, 184, 0.84], [36, 192, 0.94], [262, 186, 0.86], [184, 200, 0.96], [76, 256, 1.2], [176, 264, 1.24]], [342, 254, 1.3], [[-20, 214], [30, 206], [66, 192], [80, 174], [112, 196], [148, 200], [156, 180], [182, 212], [226, 210], [236, 180], [270, 200], [252, 224], [180, 226], [120, 220], [62, 224], [36, 246], [66, 272], [118, 270], [130, 244], [168, 278], [220, 276], [250, 264], [284, 263]], [286, 262, 90], 3.8),
    tall: draw([[-150, 236], [40, 230], [130, 160], [200, 140], [290, 144], [350, 184], [410, 232], [600, 240]], [244, 141, 1.2], 300, 689, [[176, 352, 1.2], [62, 368, 1.4], [400, 358, 1.3], [292, 374, 1.4], [90, 488, 1.7], [228, 488, 1.75]], [352, 650, 1.9], [[-20, 402], [40, 388], [106, 374], [120, 336], [172, 374], [226, 378], [240, 346], [290, 396], [342, 390], [352, 346], [406, 378], [430, 410], [340, 430], [220, 420], [100, 414], [30, 460], [60, 512], [140, 512], [170, 462], [220, 526], [300, 522], [320, 474], [380, 482], [390, 542], [280, 566], [180, 574], [150, 624], [206, 656], [260, 662]], [264, 664, 146], 5.2),
  };
};

// ---------- Corinth: three people sew one tent cloth, and the thread is the seam ----------
const seam = (): Opening => {
  const draw = (floor: number, bottom: number, back: string, cloth: P[], stripes: P[][], sewn: P[], tail: P[], needle: [P, P], folk: Faces[], hands: P[][], k: number, w: number) => [back, field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.6), ...folk.map((p, i) => waits(...p) + (i ? '' : scarf(p))), shape('wash paper', cloth), shape('wash glow', cloth), strokes(stripes, 5 * k, 'wash shade'), ink(cloth, { w: 2 * Math.sqrt(k), closed: true }), stitches(sewn, w, 11 * k, 6 * k), thread(tail, { w: w * 0.86, taper: 0.1, step: 4 }), ink(needle, 2.2 * Math.sqrt(k)), ...hands.map((h) => ink(h, { w: 2.6 * Math.sqrt(k) * (k > 1 ? 1.3 : 1.2), taper: 0.2 }))].join('');
  return {
    ref: 'Acts 18:1-3',
    wide: draw(196, 289, slab(box(150, 118, 84, 74), 'deep', 2) + ink([[192, 118], [192, 44]], 1.6), [[14, 212], [14.6, 212], [90, 205], [196, 210], [300, 203], [374, 210], [374.6, 210.4], [380, 240], [386, 274], [385.4, 274.4], [280, 267], [190, 277], [90, 269], [4, 277], [3.6, 276], [10, 240]], [[[40, 218], [34, 268]], [[100, 212], [104, 264]], [[162, 214], [160, 268]], [[222, 214], [228, 268]], [[286, 210], [290, 262]], [[346, 214], [350, 264]]], [[14, 246], [80, 240], [150, 248], [212, 241]], [[212, 241], [230, 238], [244, 218], [250, 190], [256, 168]], [[252, 172], [262, 156]], [[74, 230, 124, 1], [212, 230, 128, 1], [334, 230, 122, -1]], [[[84, 158], [104, 176], [108, 216]], [[224, 158], [246, 176], [256, 164]], [[322, 158], [300, 178], [296, 214]]], 1, 4.6),
    tall: draw(430, 689, slab(box(170, 270, 116, 150), 'deep', 2.2) + ink([[228, 270], [228, 122]], 1.9), [[22, 474], [23, 473], [120, 462], [230, 474], [340, 460], [426, 472], [427, 473], [432, 550], [442, 642], [441, 643], [320, 630], [220, 648], [110, 632], [8, 646], [7, 645], [16, 560]], [[[60, 484], [52, 632]], [[136, 476], [140, 624]], [[214, 484], [212, 636]], [[290, 476], [296, 624]], [[368, 480], [374, 626]]], [[18, 566], [110, 552], [190, 570], [260, 554]], [[260, 554], [286, 548], [300, 508], [302, 440], [298, 390]], [[296, 398], [306, 366]], [[92, 500, 210, 1], [232, 470, 214, 1], [372, 500, 206, -1]], [[[106, 376], [132, 410], [128, 480]], [[252, 346], [286, 384], [298, 376]], [[354, 378], [334, 414], [336, 478]]], 1.6, 6.4),
  };
};

// ---------- Apollos: his thread is short, and two friends knot theirs to it ----------
const knot = (): Opening => {
  const draw = (floor: number, bottom: number, window: Box, table: Box, left: Faces, right: Faces[], hands: P[][], mine: P[], loop: P[], theirs: P[], ball: Who, light: Who, scroll: [number, number, number, number, number], k: number, w: number) => {
    const [x, y, r] = ball;
    return [shape('wash deep', [[-150, -140], [600, -140], [600, floor], [-150, floor]], false), opened(box(...window), 'deeper'), stars(window[0] + 6, window[0] + window[2] - 6, window[1] - window[3] + 8, window[1] - 8, 6, 1.4 * k), field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.7), waits(...left), ...right.map((p, i) => waits(...p) + (i ? '' : scarf(p))), slab(box(...table), 'ochre', 2.1), slab([[table[0] - 10 * k, table[1] - table[3]], [table[0] - 4 * k, table[1] - table[3] - 9 * k], [table[0] + table[2] + 4 * k, table[1] - table[3] - 9 * k], [table[0] + table[2] + 10 * k, table[1] - table[3]]], 'glow', 1.9), lamp(...light), roll(...scroll),
      thread(mine, { w, taper: 0.1, step: 3 }), thread(theirs, { w, taper: 0.1, step: 4 }), thread(loop, { w, taper: 0.1, step: 2 }), ...[0, 1, 2].map((i) => thread(ring(x + (i - 1) * r * 0.12, y, r * (1 - i * 0.26), r * (0.86 - i * 0.2), 9), { w: w * 0.8, closed: true, step: 4 })), ...hands.map((h) => ink(h, { w: 3 * k ** 0.7, taper: 0.2 }))].join('');
  };
  return {
    ref: 'Acts 18:24-26',
    wide: draw(222, 289, [34, 96, 60, 58], [142, 256, 104, 44], [72, 264, 142, 1], [[296, 250, 134, -1], [342, 268, 140, -1]], [[[84, 182], [110, 188], [132, 170]], [[292, 172], [264, 178], [236, 158]], [[332, 186], [316, 200], [304, 214]]], [[110, 200], [124, 186], [134, 168], [152, 150], [172, 142], [188, 144]], [[174, 142], [186, 130], [200, 136], [196, 150], [182, 152], [178, 140], [192, 132], [208, 146]], [[184, 144], [206, 146], [232, 158], [252, 178], [270, 200], [290, 214], [304, 220]], [316, 220, 15], [184, 200, 1], [104, 204, 22, 6, -18], 1, 4),
    tall: draw(480, 689, [60, 220, 104, 116], [152, 604, 146, 86], [84, 624, 246, 1], [[322, 500, 200, -1], [380, 640, 240, -1]], [[[104, 482], [146, 494], [172, 452]], [[310, 384], [288, 410], [270, 390]], [[362, 502], [330, 530], [316, 560]]], [[136, 520], [160, 490], [176, 452], [192, 410], [206, 384], [226, 372]], [[204, 382], [218, 352], [244, 354], [246, 380], [224, 392], [208, 374], [228, 352], [258, 372]], [[220, 374], [250, 378], [284, 398], [306, 440], [300, 496], [294, 540], [300, 566]], [306, 570, 24], [210, 494, 1.6], [128, 528, 36, 9.6, -20], 1.6, 5.4),
  };
};

// ---------- Ephesus: the shouting runs round and round the theater ----------
const uproar = (): Opening => {
  const draw = (hills: P[], cx: number, cy: number, ry: number, rows: number, first: number, gap: number, bottom: number, size: number, two: Who[], w: number) => {
    const at = (r: number, t: number): P => [cx - Math.cos(t) * r, cy - Math.sin(t) * r * ry]; const line0 = (r: number) => Array.from({ length: 15 }, (_, i) => at(r, (i / 14) * Math.PI)); const outer = first + rows * gap;
    const bowl = [...line0(outer + gap * 0.5)]; const inner = line0(first); const people = Array.from({ length: rows }, (_, j): Who[] => { const r = first + (j + 0.32) * gap; const n = Math.floor((Math.PI * r * (1 + ry)) / 2 / (size * 0.62)); return Array.from({ length: n }, (_, i): Who => { const [x, y] = at(r, ((i + 0.5 + (rnd(i + j * 40) - 0.5) * 0.5) / n) * Math.PI); return [x, y, size * (0.9 + rnd(i * 3 + j) * 0.24)]; }); });
    const shout = Array.from({ length: rows - 1 }, (_, j): P[] => { const r = first + (j + 0.98) * gap; const row = Array.from({ length: 17 }, (_, i) => { const t = 0.06 + (i / 16) * (Math.PI - 0.12); return at(r + Math.sin(i * 2.1 + j) * gap * 0.1, t); }); return j % 2 ? row.reverse() : row; }).flat();
    return [ink(hills, 1.5), shape('wash shade', [...curve(bowl, false, 6), ...curve(inner, false, 6).reverse()], false), ink(bowl, 2), ...Array.from({ length: rows }, (_, j) => ink(line0(first + j * gap), { w: 1.3, step: 18 })), field('glow', [[-150, cy], [600, cy]], bottom, 5), shape('wash glow', [...curve(inner, false, 6)], false), ink(inner, 1.8), floorLine(cy, 1.7), thread(shout, { w, taper: 0.1, step: 9 }), ...[...people].reverse().map((p) => crowd(p)), ...two.map((p, i) => person(...p, i ? -0.4 : 0.4))].join('');
  };
  return {
    ref: 'Acts 19:28-34',
    wide: draw([[-130, 70], [-20, 46], [90, 60], [200, 34], [310, 56], [420, 36], [520, 60]], 195, 226, 0.74, 6, 62, 25, 289, 23, [[182, 256, 44], [210, 258, 46]], 3),
    tall: draw([[-150, 170], [-20, 140], [90, 166], [200, 130], [310, 160], [420, 128], [600, 150]], 225, 540, 1.24, 7, 66, 30, 689, 32, [[204, 606, 76], [252, 612, 80]], 3.8),
  };
};

// ---------- Troas: a lit room high in the house at midnight, with its lamps along one cord ----------
const lamps = (): Opening => {
  const draw = (top: number, ground: number, bottom: number, house: Box, levels: [number, number], side: Box, cord: P[], many: P[], paul: Who, folk: Who[], bread: Who, youth: Faces, sill: Box, shines: Who, next: Box[], k: number, w: number) => {
    const [x, y, a, b] = house; const [f3, f2] = levels; const [ex, ey, ea, eb] = side; const lit: P[] = [[x + 7 * k, f3], [x + 7 * k, y - b + 7 * k], [x + a - 7 * k, y - b + 7 * k], [x + a - 7 * k, f3]];
    return [shape('wash deeper', [[-150, top], [600, top], [600, ground], [-150, ground]], false), stars(-120, 560, top + 10, ground * 0.6, 14, 1.4 * Math.sqrt(k)), moon(...shines), ...next.map((n) => slab(box(...n), 'deep', 1.8)), field('ochre', [[-150, ground], [600, ground]], bottom, 5), floorLine(ground, 1.7), slab(box(...house), 'shade', 2.3), slab(box(x - 6 * k, y - b, a + 12 * k, 7 * k), 'ochre', 1.9), opened(lit, 'glow'), slab(box(ex, ey, ea, eb), 'glow', 1.7), slab(box(...sill), 'deeper', 1.8), ink([[x, f2], [x + a, f2 + 0.6]], 1.8), ...[0.16, 0.42, 0.68].map((u) => slab(box(x + a * u, f2 - (f2 - f3) * 0.24, a * 0.14, (f2 - f3) * 0.5), 'deeper', 1.7)), slab(arch(x + a * 0.3, y, a * 0.18, (y - f2) * 0.76), 'deeper', 1.8), slab(box(x + a * 0.58, f2 + (y - f2) * 0.6, a * 0.14, (y - f2) * 0.36), 'deeper', 1.7),
      ...folk.map((p, i) => person(...p, i % 2 ? 0.6 : 0.3)), person(...paul, -0.4), arm(...paul, [[-2.4, -14.6], [-6, -14], [-9, -17]], 1.9), arm(...paul, [[2.4, -14.6], [5, -11.6], [7, -12.6]], 1.9), slab(box(bread[0], bread[1], bread[2], bread[2] * 0.36), 'ochre', 1.7), ...[0.3, 0.7].map((u) => { const o = ring(bread[0] + bread[2] * u, bread[1] - bread[2] * 0.44, bread[2] * 0.13, bread[2] * 0.09, 9); return shape('wash paper', o) + ink(o, { w: 1.5, closed: true }); }), waits(...youth), thread(cord, { w, taper: 0.08, step: 4 }), ...many.map(([p, q]) => ink([[p, q], [p, q + 9 * k]], 1.3) + lamp(p - 3 * k, q + 14 * k, 0.62 * k))].join('');
  };
  return {
    ref: 'Acts 20:7-8',
    wide: draw(-60, 258, 291, [70, 262, 250, 226], [142, 200], [70, 128, 7, 52], [[78, 56], [110, 66], [146, 58], [180, 67], [216, 58], [250, 67], [284, 58], [312, 64]], [[108, 66], [144, 58], [180, 67], [216, 58], [252, 67], [288, 58]], [252, 142, 58], [[128, 142, 48], [150, 142, 52], [172, 142, 46], [282, 142, 48], [300, 142, 44]], [196, 142, 34], [92, 142, 50, 1], [66, 142, 11, 56], [30, 28, 13], [[-60, 262, 100, 120], [346, 262, 110, 150]], 1, 3.4),
    tall: draw(-130, 600, 691, [58, 606, 340, 486], [330, 460], [58, 300, 11, 104], [[70, 158], [110, 180], [156, 160], [204, 182], [256, 160], [304, 182], [350, 162], [386, 172]], [[110, 180], [158, 160], [206, 182], [256, 160], [304, 182], [350, 162]], [304, 330, 104], [[142, 330, 86], [172, 330, 94], [202, 330, 82], [346, 330, 88], [370, 330, 80]], [226, 330, 48], [88, 330, 88, 1], [50, 330, 18, 108], [60, 46, 22], [[-60, 606, 96, 270], [420, 606, 110, 320]], 1.6, 4.8),
  };
};

// ---------- Ordinary believers: one line draws them all, side by side ----------
const oneLine = (): Opening => {
  // One person as a line, from the left hand round the head to the right hand, on the 24-unit person.
  const half: P[] = [[-5.4, -10.4], [-4.2, -13.6], [-2.4, -16.4], [-1.2, -17.4], [-3, -19.4], [-3, -22], [0, -24]];
  const outline: P[] = [...half, ...half.slice(0, -1).map(([a, b]): P => [-a, b]).reverse()];
  const draw = (floor: number, bottom: number, house: string, folk: Who[], start: P[], end: P[], bread: P[], tableTop: Box, cls: string[], k: number, w: number) => {
    const one = folk.flatMap(([x, y, h]) => move(outline, x, y, h / 24));
    return [house, field('ochre', [[-150, floor], [600, floor]], bottom, 5), ink([[-150, floor], [200, floor + 0.8], [600, floor]], { w: 1.6, step: 24 }), ...folk.map(([x, y, h], i) => { const o = move([[-5.6, 0], [-4.4, -9], [-4, -13.6], [-2.2, -16.6], [2.2, -16.6], [4, -13.6], [4.4, -9], [5.6, 0]], x, y, h / 24); return shape('wash paper', o) + shape(`wash ${cls[i % cls.length]}`, o) + `<g class="salt">${shape('wash paper', ring(x, y - (20.6 * h) / 24, h * 0.13, h * 0.14, 9))}</g>` + ink([o[2], o[1], o[0], [x, y + 1.4 * k], o[7], o[6], o[5]], { w: 1.5 * Math.sqrt(k), step: 16 * k }); }), thread([...start, ...one, ...end], { w, taper: 0.12, step: k > 1 ? 8 : 5 }), slab(box(...tableTop), 'ochre', 2), ...bread.map(([x, y], i) => { const o = ring(x, y - 5 * k, 11 * k, 6.4 * k, 10); return shape('wash paper', o) + shape('wash glow', o) + ink(o, { w: 1.7 * Math.sqrt(k), closed: true }) + (i % 2 ? '' : strokes([[[x - 4 * k, y - 7 * k], [x - 1 * k, y - 4 * k]], [[x + 1 * k, y - 8 * k], [x + 4 * k, y - 5 * k]]], 1.3 * Math.sqrt(k))); })].join('');
  };
  const home = (x: number, y: number, a: number, b: number, k: number) => slab(box(x, y, a, b), 'glow', 2.1) + slab(box(x - 7 * k, y - b, a + 14 * k, 8 * k), 'ochre', 1.9) + [0.12, 0.76].map((u) => slab(box(x + a * u, y - b * 0.56, a * 0.12, b * 0.2), 'deep', 1.7)).join('');
  return {
    ref: 'Acts 2:44-47',
    wide: draw(196, 289, home(48, 198, 294, 158, 1), [[40, 246, 128], [92, 246, 142], [142, 246, 116], [184, 246, 90], [230, 246, 138], [284, 246, 124], [334, 246, 116]], [[-120, 196], [-30, 188], [0, 194]], [[374, 198], [440, 190], [520, 196]], [[120, 244], [174, 243], [228, 244], [280, 243]], [82, 272, 236, 28], ['deep', 'glow', 'shade', 'ochre'], 1, 3.8),
    tall: draw(330, 689, home(40, 354, 370, 244, 1.6), [[52, 520, 216], [130, 520, 240], [204, 520, 196], [264, 520, 150], [326, 520, 226], [398, 520, 200]], [[-130, 440], [-50, 424], [-14, 432]], [[450, 436], [520, 428], [600, 436]], [[118, 554], [190, 552], [262, 554], [330, 552]], [54, 614, 342, 60], ['deep', 'glow', 'shade', 'ochre'], 1.6, 5.2),
  };
};

// ---------- Paul and Barnabas part: one cord comes apart into two ----------
const parting = (): Opening => {
  const draw = (horizon: number, bottom: number, hills: P[], coast: P[], island: P[], ship: Who, both: [P[], P[]], pairs: [Who[], Who[]], waves: P[][], w: number) => {
    const [sx, sy, s] = ship; const put = (pts: P[]) => move(pts, sx, sy, s);
    const sail = put([[-38, -88], [28, -92], [40, -66], [32, -36], [-34, -32], [-28, -60]]); const hull = put([[-70, -30], [-58, -4], [-36, 7], [36, 7], [60, -6], [74, -34], [58, -24], [36, -18], [-40, -16]]);
    return [ink(hills, 1.5), shape('wash water', [[-150, horizon], [600, horizon], ...under(bottom)], false), ink([[-150, horizon], [200, horizon + 1], [600, horizon]], 1.6), shape('wash paper', island), shape('wash shade', island), ink(island, 1.6), strokes(waves, 1.5), ink(put([[-2, -14], [-3, -106]]), 3 * Math.sqrt(s)), shape('wash paper', sail), shape('wash glow', sail), ink(sail, { w: 2 * Math.sqrt(s), closed: true }), shape('wash paper', hull), shape('wash ochre', hull), ink(hull, { w: 2.2 * Math.sqrt(s), closed: true }),
      shape('wash paper', [...curve(coast, false, 6), [600, bottom + 6]], false), shape('wash ochre', [...curve(coast, false, 6), ...[...under(bottom)].filter(([p]) => p > coast[coast.length - 1][0]).reverse()], false), ink(coast, 1.8), thread(both[0], { w, taper: 0.14, step: 4 }), thread(both[1], { w, taper: 0.14, step: 4 }), ...pairs[0].map((p) => person(...p, -0.7)), ...pairs[1].map((p, i) => person(...p, 0.7) + (i ? '' : staff(...p, 1)))].join('');
  };
  // Two strands that lie round each other, and then each goes its own way.
  const strands = (stem: P[], turns: number, amp: number, a: P[], b: P[]): [P[], P[]] => { const mid = curve(stem, false, 1); const at = (d: 1 | -1) => Array.from({ length: turns * 4 }, (_, i): P => { const [x, y] = mid[Math.round((i / (turns * 4)) * (mid.length - 1))]; return [x + d * Math.sin((i * Math.PI) / 2 + 0.5) * amp, y]; }); return [[...at(-1), ...a], [...at(1), ...b]]; };
  return {
    ref: 'Acts 15:36-41',
    wide: draw(122, 289, [[180, 122], [230, 90], [290, 100], [350, 66], [420, 84], [600, 60]], [[600, 108], [420, 112], [300, 118], [232, 134], [200, 168], [170, 206], [120, 238], [40, 262], [-40, 289]], [[24, 122], [44, 108], [70, 101], [96, 110], [116, 122]], [66, 206, 0.8], strands([[212, 320], [214, 290], [218, 256], [222, 230]], 4, 5.4, [[206, 214], [184, 208], [168, 194], [152, 184], [140, 168], [124, 152], [106, 140], [96, 126]], [[238, 212], [262, 204], [300, 208], [336, 194], [350, 170], [330, 150], [356, 130], [400, 118], [430, 104]]), [[[150, 236, 58], [174, 232, 52]], [[292, 226, 66], [318, 220, 62]]], [wave(6, 158, 0.9), wave(120, 150, 0.8), wave(-20, 232, 1), wave(140, 176, 0.8), wave(20, 250, 1)], 3.6),
    tall: draw(280, 689, [[200, 280], [256, 226], [320, 244], [390, 180], [460, 206], [600, 170]], [[600, 262], [440, 264], [340, 276], [276, 310], [252, 380], [226, 460], [150, 530], [40, 580], [-60, 640], [-150, 689]], [[40, 280], [66, 258], [100, 246], [134, 260], [158, 280]], [100, 440, 1.24], strands([[246, 740], [246, 690], [250, 630], [256, 580]], 5, 8, [[238, 548], [216, 520], [214, 480], [220, 440], [206, 400], [172, 366], [140, 330], [118, 286]], [[276, 552], [320, 540], [372, 520], [384, 470], [340, 430], [320, 390], [356, 350], [404, 316], [440, 280], [470, 250]]), [[[150, 570, 100], [190, 562, 92]], [[334, 586, 118], [380, 566, 110]]], [wave(20, 330, 1.3), wave(170, 330, 1.2), wave(160, 400, 1.3), wave(-6, 500, 1.5), wave(30, 540, 1.4)], 4.8),
  };
};

// ---------- Agabus: a prophet ties his own hands and feet with Paul's belt ----------
const belt = (): Opening => {
  const draw = (floor: number, bottom: number, window: Box, sea: number, tied: Faces, turns: P[][], paul: Who, folk: Who[], w: number) => {
    const [x, y, h, d] = tied; const s = h / 24; const [wx, wy, ww] = window;
    return [shape('wash glow', [[-150, -140], [600, -140], [600, floor], [-150, floor]], false), opened(box(...window), 'paper'), shape('wash water', [[wx + 1, sea], [wx + ww - 1, sea], [wx + ww - 1, wy - 1], [wx + 1, wy - 1]], false), ink([[wx, sea], [wx + ww, sea]], 1.4), edges(box(...window), 2), field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.7), ...folk.map((p, i) => person(...p, i ? -0.6 : -0.3) + (i === 1 ? arm(...p, [[-2.4, -14.4], [-4.6, -17], [-2.4, -20.4]], 1.8) : '')), person(...paul, -0.4), arm(...paul, [[-2.4, -14.4], [-5, -11], [-3.4, -7.4]], 1.8), arm(...paul, [[2.4, -14.4], [5, -11], [3.6, -7.4]], 1.8),
      waits(...tied), ink(move([[2.4, -14.6], [7, -13], [11.6, -13.6]], x, y, d * s, s), { w: 1.9 * s, step: 3 * s }), ink(move([[1.6, -15.6], [6.6, -18.2], [12.6, -20.2]], x, y, d * s, s), { w: 1.9 * s, step: 3 * s }), ...pull.map((t) => thread(move(t, x, y, d * s, s), { w, taper: 0.1, step: 4 })), ...turns.map((t) => thread(move(t, x, y, d * s, s), { w, taper: 0.06, step: 3 }))].join('');
  };
  // Two turns round one wrist, two round the ankles; the belt runs between them, and his other hand pulls the loose end tight.
  const pull: P[][] = [[[10.6, -3], [13, -5], [12.6, -8.4], [9.8, -9.8], [9.4, -11.4]], [[10.4, -14.6], [11, -17.4], [12.8, -20.4], [14.4, -22], [15.6, -20.2], [14.8, -17.6], [15.8, -15.6]]];
  const turns: P[][] = [[[8.4, -14.9], [9.3, -13], [8.8, -11.1]], [[9.9, -14.9], [10.8, -13], [10.3, -11.1]], [[6, -2.4], [8.2, -1.9], [10.8, -2.6]], [[5.8, -4.1], [8, -3.6], [10.6, -4.2]]];
  return {
    ref: 'Acts 21:8-14',
    wide: draw(204, 289, [28, 128, 74, 66], 100, [96, 270, 158, 1], turns, [248, 254, 132], [[292, 246, 120], [324, 256, 128], [362, 248, 118]], 4.6),
    tall: draw(430, 689, [40, 280, 120, 116], 226, [102, 630, 250, 1], turns, [320, 560, 212], [[364, 516, 190], [402, 550, 200]], 6.2),
  };
};

// ---------- Before Agrippa: what Paul tells stands in the air as one line, a tangle, a light and a road ----------
const told = (): Opening => {
  const draw = (floor: number, bottom: number, step: Box, kings: Faces[], paul: Who, line0: P[], light: Who, k: number, w: number) => {
    const [x, y, h] = paul; const s = h / 24; const [lx, ly, r] = light;
    const throne = ([a, b, c, d]: Faces) => { const o = move([[-9, 0], [-9, -25], [-5, -32], [2, -32], [6, -25], [6, 0]], a, b, (d * c) / 24, c / 24); return shape('wash paper', o, false) + shape('wash shade', o, false) + line(o, 2.1); };
    const chain = Array.from({ length: 6 }, (_, i) => ink(ring(x - (6 + (i % 2) * 0.5) * s, y - (9.4 - i * 1.6) * s, 0.62 * s, 1.05 * s, 8), { w: 1.7 * Math.sqrt(k), closed: true })).join('');
    return [field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.7), `<g class="salt">${shape('wash paper', ring(lx, ly, r, r, 14))}</g>`, ink(ring(lx, ly, r, r, 14), { w: 1.6 * Math.sqrt(k), closed: true }), strokes(Array.from({ length: 12 }, (_, i): P[] => { const t = (i / 12) * Math.PI * 2 + 0.2; return [[lx + Math.cos(t) * r * 1.2, ly + Math.sin(t) * r * 1.2], [lx + Math.cos(t) * r * 1.62, ly + Math.sin(t) * r * 1.62]]; }), 1.8 * Math.sqrt(k)), ...kings.map((p, i) => throne(p) + waits(...p) + (i ? scarf(p) : crown(p[0] - 0.6 * p[3] * (p[2] / 24), p[1] - 1.2 * (p[2] / 24), p[2]))), slab(box(...step), 'ochre', 2), person(...paul, 0.4), arm(...paul, [[2.4, -14.6], [6, -15.4], [9.6, -19]], 1.9), arm(...paul, [[-2.4, -14.6], [-5, -12.4], [-6, -10.4]], 1.9), chain, thread(line0, { w, taper: 0.12, step: 4 })].join('');
  };
  return {
    ref: 'Acts 25:23; 26:1-20',
    wide: draw(226, 289, [206, 270, 350, 24], [[338, 248, 112, -1], [266, 248, 100, -1]], [54, 268, 124], [[106, 172], [112, 152], [96, 128], [70, 126], [60, 104], [78, 84], [104, 92], [106, 114], [86, 120], [66, 100], [80, 70], [110, 78], [118, 104], [98, 132], [84, 108], [108, 90], [140, 88], [176, 78], [204, 82], [232, 96], [252, 76], [234, 58], [262, 40], [300, 50], [330, 34], [372, 42], [420, 22], [520, 30]], [184, 78, 21], 1, 3.8),
    tall: draw(470, 689, [172, 604, 450, 44], [[372, 562, 186, -1], [262, 562, 166, -1]], [84, 626, 220], [[178, 450], [176, 412], [146, 384], [102, 386], [70, 350], [78, 304], [122, 290], [156, 318], [138, 356], [96, 346], [84, 296], [116, 262], [164, 278], [172, 322], [138, 372], [106, 330], [130, 284], [176, 250], [214, 210], [254, 196], [296, 214], [340, 206], [350, 166], [312, 140], [330, 96], [384, 92], [420, 56], [470, 40], [600, 30]], [246, 200, 34], 1.6, 5.2),
  };
};

// ---------- The storm: four anchors hold the ship by its stern until daylight ----------
const anchors = (): Opening => {
  const hook = (x: number, y: number, s: number, deg: number) => { const t = (deg * Math.PI) / 180; const put = (pts: P[]) => pts.map(([a, b]): P => [x + (a * Math.cos(t) - b * Math.sin(t)) * s, y + (a * Math.sin(t) + b * Math.cos(t)) * s]); return ink(put([[0, 0], [0.4, 26]]), 3 * Math.sqrt(s)) + ink(put([[-9, 4], [9, 4.6]]), 2.6 * Math.sqrt(s)) + ink(put([[-13, 14], [-9, 23], [0, 27], [9, 23], [13, 14]]), 2.8 * Math.sqrt(s)) + blot(put([[-16, 15], [-13, 9], [-9.4, 15]]), false) + blot(put([[16, 15], [13, 9], [9.4, 15]]), false); };
  const draw = (top: number, sea: P[], bed: P[], bottom: number, ship: Who, ropes: P[][], hooks: [number, number, number][], rain: Box, size: number, waves: P[][], k: number, w: number) => {
    const [x, y, s] = ship; const put = (pts: P[]) => move(turn(pts, -5), x, y, s);
    const hull = put([[-112, -62], [-100, -14], [-68, 10], [58, 12], [94, -10], [118, -66], [98, -52], [66, -44], [-72, -42], [-98, -50]]); const [rx, ry, rw, rh] = rain;
    return [shape('wash deeper', [[-150, top], [600, top], [600, bottom - 30 * k], [-150, bottom - 30 * k]], false), strokes(Array.from({ length: 30 }, (_, i): P[] => { const a = rx + rw * rnd(i + 2); const b = ry + rh * rnd(i + 50); return [[a, b], [a - 7 * k, b + 19 * k]]; }), 1.2), ink(put([[4, -40], [2, -136]]), 3.4 * Math.sqrt(s)), ink(put([[-34, -122], [38, -126]]), 3 * Math.sqrt(s)), blot(put([[-32, -122], [-20, -115], [-6, -118], [8, -114], [22, -118], [36, -124], [34, -128], [-32, -126]])), crowd([-6, 0].flatMap((up, row) => Array.from({ length: 17 }, (_, i): Who => [...put([[-78 + i * 9.6 + row * 4.8, -36 + up]])[0], (21 + rnd(i + row * 40) * 4) * s]))),
      shape('wash paper', hull), shape('wash ochre', hull), ink(hull, { w: 2.3 * Math.sqrt(s), closed: true }), ink(put([[-100, -30], [-50, -20], [44, -19], [104, -36]]), 1.5), ink(put([[-94, -14], [-50, -4], [48, -3], [96, -18]]), 1.4), shape('wash paper', [...curve(sea, false, 6), [600, bottom - 8], [-150, bottom - 8]], false), shape('wash deep', [...curve(sea, false, 6), [600, bottom - 8], [-150, bottom - 8]], false), ink(sea, 2), strokes(waves, 1.6), field('ochre', bed, bottom, 5), ink(bed, 1.8), ...ropes.map((r) => thread(r, { w, taper: 0.06, step: 4 })), ...hooks.map(([a, b, t]) => `<g data-c="anchor">${hook(a, b, size, t)}</g>`)].join('');
  };
  return {
    ref: 'Acts 27:27-29',
    wide: draw(-60, [[-150, 150], [-60, 162], [20, 142], [100, 160], [190, 144], [270, 162], [350, 140], [440, 160], [600, 146]], [[-150, 262], [-20, 256], [80, 264], [180, 252], [290, 262], [400, 246], [600, 256]], 291, [248, 152, 1], [[[150, 122], [112, 150], [66, 196], [30, 245]], [[150, 126], [124, 160], [92, 202], [74, 246]], [[152, 130], [140, 166], [124, 204], [117, 242]], [[154, 133], [156, 170], [161, 204], [165, 235]]], [[30, 243, 34], [74, 244, 22], [117, 240, 10], [165, 233, -6]], [-100, -40, 640, 140], 0.9, [wave(210, 186, 1), wave(290, 200, 1), wave(346, 180, 1), wave(230, 226, 0.9), wave(12, 178, 0.9)], 1, 3.4),
    tall: draw(-130, [[-150, 330], [-60, 350], [40, 318], [140, 346], [240, 320], [340, 348], [440, 322], [600, 340]], [[-150, 634], [-20, 624], [100, 636], [220, 620], [330, 632], [450, 614], [600, 626]], 691, [262, 336, 1.44], [[[122, 292], [84, 350], [50, 450], [37, 599]], [[122, 298], [108, 370], [104, 480], [108, 603]], [[126, 303], [146, 380], [168, 480], [183, 594]], [[130, 308], [186, 390], [234, 480], [259, 590]]], [[37, 597, 14], [108, 601, 0], [183, 591, -8], [259, 588, -16]], [-140, -110, 740, 360], 1.5, [wave(300, 420, 1.5), wave(360, 480, 1.5), wave(300, 560, 1.4), wave(20, 400, 1.3), wave(380, 390, 1.3)], 1.6, 4.8),
  };
};

// ---------- Philemon: the letter is still tied, and its string runs ahead and stops before the closed door ----------
const letter = (): Opening => {
  const draw = (hills: P[], land: P[], bottom: number, house: Box, door: [number, number, number], pane: Box, tall: Who, friend: Who, scrollAt: [number, number, number, number, number], string0: P[], tuft: [number, number][], k: number, w: number) => {
    const [x, y, a, b] = house; const [px, py, l, r, deg] = scrollAt; const t = (deg * Math.PI) / 180; const put = (pts: P[]) => pts.map(([u, v]): P => [px + u * Math.cos(t) - v * Math.sin(t), py + u * Math.sin(t) + v * Math.cos(t)]);
    return [ink(hills, 1.5), field('ochre', land, bottom, 5), ink(land, 1.8), slab(box(...house), 'shade', 2.2), slab(box(x - 7 * k, y - b, a + 14 * k, 9 * k), 'ochre', 1.9), slab(box(...([door[0], y, door[1], door[2]] as Box)), 'ochre', 2.2), ...[0.34, 0.67].map((u) => ink([[door[0] + door[1] * u, y - 2], [door[0] + door[1] * u + 0.5, y - door[2] + 3]], 1.4)), dot(door[0] + door[1] * 0.17, y - door[2] * 0.44, 2.4 * k), slab(box(door[0] - 7 * k, y + 8 * k, door[1] + 14 * k, 8 * k), 'glow', 1.8), slab(box(...pane), 'glow', 1.7), tufts(tuft, k), person(...friend, 0.5), staff(...friend, 1), person(...tall, 0.5), roll(...scrollAt), ...[-0.45, 0, 0.45].map((u) => thread(put([[u * l - r * 0.2, -r * 1.12], [u * l + r * 0.3, 0], [u * l - r * 0.1, r * 1.12]]), { w: w * 0.86, taper: 0.06, step: 3 })), thread(string0, { w, taper: 0.2, step: 4 }), arm(...tall, [[2.4, -14.4], [5.4, -10.6], [((px - 2 - tall[0]) * 24) / tall[2], ((py + r * 0.5 - tall[1]) * 24) / tall[2]]], 2), arm(...tall, [[-2.4, -14.4], [-4.6, -10.4], [-3, -7]], 1.9)].join('');
  };
  return {
    ref: 'Philemon 1:10-17; Colossians 4:7-9',
    wide: draw([[-130, 96], [-20, 72], [90, 92], [200, 66], [310, 86], [420, 62], [520, 80]], [[-130, 178], [60, 172], [220, 176], [360, 170], [520, 176]], 289, [262, 210, 180, 142], [326, 46, 88], [274, 132, 21, 24], [112, 262, 126], [54, 256, 122], [152, 206, 24, 8, -14], [[152, 214], [160, 228], [178, 226], [186, 244], [210, 250], [234, 236], [226, 222], [248, 220], [272, 232], [296, 242], [318, 232]], [[210, 274], [20, 276], [356, 262]], 1, 4),
    tall: draw([[-150, 200], [-20, 170], [90, 196], [200, 160], [310, 190], [420, 152], [600, 180]], [[-150, 372], [60, 364], [220, 370], [380, 360], [600, 368]], 689, [226, 430, 300, 260], [318, 84, 160], [240, 306, 32, 38], [142, 612, 220], [62, 590, 210], [212, 514, 40, 13, -14], [[212, 528], [222, 556], [252, 552], [262, 588], [300, 606], [344, 584], [334, 548], [302, 524], [318, 494], [344, 490], [354, 466]], [[380, 620], [30, 640], [400, 500]], 1.6, 5.4),
  };
};

// ---------- The seven letters: a table is laid, light stands at the door, and the latch string hangs inside ----------
const latch = (): Opening => {
  const draw = (floor: number, bottom: number, door: Box, bar: P[], string0: P[], table: Box, bowls: [number, number][], loaf: P, sits: Faces, stool: Box, shelf: [number, number, number], jug: Who, k: number, w: number) => {
    const [x, y, a, b] = door; const [tx, ty, ta, tb] = table; const [sx, sy, sa] = shelf;
    const bright = (o: P[]) => shape('wash paper', o, false); const spill: P[] = [[x - 4 * k, y], [x + a + 4 * k, y], [x + a + 26 * k, y + 34 * k], [x - 46 * k, y + 34 * k]];
    return [shape('wash deep', [[-150, -140], [600, -140], [600, floor], [-150, floor]], false), field('ochre', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.7), `<g class="salt">${bright(spill)}${bright(box(x - 5 * k, y + 2 * k, a + 10 * k, b + 9 * k))}</g>`, slab(box(x + 1 * k, y - 4 * k, a - 2 * k, b - 6 * k), 'ochre', 2.2), ...[0.33, 0.66].map((u) => ink([[x + a * u, y - 5 * k], [x + a * u + 0.6, y - b + 4 * k]], 1.4)), slab(bar, 'shade', 1.8), slab(box(sx, sy, sa, 6 * k), 'ochre', 1.7), ...jugs(jug), waits(...sits), arm(sits[0], sits[1], sits[2], [[sits[3] * 2.4, -13.4], [sits[3] * 6, -11.6], [sits[3] * 9, -12.8]], 1.9), slab(box(...stool), 'ochre', 1.9), slab(box(tx + 8 * k, ty, 10 * k, tb), 'ochre', 1.8), slab(box(tx + ta - 18 * k, ty, 10 * k, tb), 'ochre', 1.8), slab(box(tx, ty - tb, ta, 9 * k), 'glow', 2), ...bowls.map(([p, q]) => { const o = move([[-12, -8], [-8, 0], [8, 0], [12, -8]], p, q, k); return shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.7 * Math.sqrt(k), closed: true }); }), lamp(loaf[0], loaf[1], k), thread(string0, { w, taper: 0.14, step: 3 })].join('');
  };
  const jugs = ([x, y, s]: Who) => [0, 1].map((i) => { const o = move([[-6, 0], [-9, -9], [-5, -18], [-6, -22], [6, -22], [5, -18], [9, -9], [6, 0]], x + i * 26 * s, y, s * (1 - i * 0.18)); return shape('wash paper', o) + shape(`wash ${i ? 'ochre' : 'shade'}`, o) + ink(o, { w: 1.6 * Math.sqrt(s), closed: true }); });
  return {
    ref: 'Revelation 3:20',
    wide: draw(222, 289, [262, 224, 78, 136], [[256, 150], [256, 143], [300, 143], [300, 150]], [[282, 147], [284, 160], [280, 172], [286, 184], [280, 194], [288, 202], [282, 208]], [92, 264, 112, 46], [[114, 217], [184, 217]], [147, 214], [62, 268, 130, 1], [214, 268, 34, 24], [66, 96, 90], [88, 90, 1], 1, 4.2),
    tall: draw(450, 689, [262, 454, 126, 246], [[252, 330], [252, 318], [324, 318], [324, 330]], [[294, 324], [298, 348], [290, 370], [300, 392], [290, 410], [302, 424], [294, 436]], [120, 626, 190, 84], [[154, 541], [276, 541]], [212, 536], [76, 634, 236, 1], [330, 632, 58, 44], [56, 240, 130], [92, 230, 1.5], 1.6, 5.6),
  };
};

// ---------- The open door in heaven: a voice like a trumpet comes down to John ----------
const voice = (): Opening => {
  const draw = (top: number, sea: number, bottom: number, isle: P[], john: Faces, door: Box, glow: Who, call: P[], specks: number, waves: P[][], k: number, w: number) => {
    const [x, y, a, b] = door; const [gx, gy, r] = glow;
    return [shape('wash deeper', [[-150, top], [600, top], [600, sea], [-150, sea]], false), stars(-120, 560, top + 10, sea * 0.86, specks, 1.4 * Math.sqrt(k)), `<g class="salt">${shape('wash paper', ring(gx, gy, r, r * 1.16, 16))}</g>`, shape('wash water', [[-150, sea], [600, sea], ...under(bottom)], false), ink([[-150, sea], [200, sea + 1], [600, sea]], 1.7), strokes(waves, 1.5), shape('wash paper', isle), shape('wash ochre', isle), ink(isle, { w: 2, closed: true }),
      `<g class="salt">${shape('wash paper', box(...door), false)}</g>`, line([[x, y], [x, y - b], [x + a, y - b - 1], [x + a, y]], 3 * Math.sqrt(k)), slab([[x + a, y], [x + a, y - b - 1], [x + a * 1.52, y - b - 9 * k], [x + a * 1.52, y + 9 * k]], 'ochre', 2.1), slab([[x, y], [x, y - b], [x - a * 0.52, y - b - 8 * k], [x - a * 0.52, y + 10 * k]], 'ochre', 2.1), slab(box(x - a * 0.36, y + 19 * k, a * 1.72, 9 * k), 'shade', 2.1), slab(box(x - a * 0.14, y + 10 * k, a * 1.28, 9 * k), 'glow', 2.1), thread(call, { w, taper: 0.34, step: 4 }), waits(...john), arm(john[0], john[1], john[2], [[john[3] * 2.4, -14], [john[3] * 6.4, -15], [john[3] * 9, -19]], 1.9)].join('');
  };
  return {
    ref: 'Revelation 4:1',
    wide: draw(-60, 214, 289, [[-40, 262], [-20, 236], [20, 226], [70, 224], [120, 232], [160, 244], [184, 262], [150, 274], [60, 278], [-20, 274]], [66, 236, 68, 1], [254, 134, 46, 114], [277, 80, 70], [[277, 116], [288, 130], [280, 150], [250, 158], [226, 146], [232, 126], [252, 132], [246, 158], [210, 168], [186, 150], [194, 134], [210, 144], [198, 170], [164, 180], [144, 170], [150, 156], [164, 166], [150, 186], [122, 192], [102, 186]], 26, [wave(200, 244, 1), wave(270, 262, 1), wave(330, 238, 1), wave(230, 276, 0.9)], 1, 3.8),
    tall: draw(-130, 520, 689, [[-60, 620], [-20, 576], [50, 560], [140, 556], [230, 570], [290, 592], [320, 620], [260, 646], [110, 654], [-30, 646]], [126, 580, 116, 1], [230, 262, 82, 198], [271, 166, 124], [[272, 232], [292, 254], [280, 292], [232, 306], [194, 284], [206, 250], [240, 262], [234, 320], [190, 346], [154, 322], [168, 292], [202, 306], [196, 360], [156, 392], [126, 372], [136, 344], [166, 356], [168, 400], [146, 432], [126, 440]], 34, [wave(330, 560, 1.5), wave(380, 600, 1.4), wave(320, 650, 1.5), wave(20, 670, 1.4), wave(200, 672, 1.3)], 1.6, 5.2),
  };
};

// ---------- The new Jerusalem: the thread that ran through every picture goes in at an open gate ----------
const gates = (): Opening => {
  const draw = (hills: P[], land: P[], bottom: number, sky0: Who, wall: Box, doors: [number, number, number][], homes: [number, number, number, number, string][], leaves: Who, road: P[], folk: Who[], k: number, w: number) => {
    const [x, y, a, b] = wall; const [gx, gy, r] = sky0; const n = 15; const m = a / n;
    const top: P[] = [[x, y], ...Array.from({ length: (n + 1) / 2 }, (_, i): P[] => { const u = x + i * 2 * m; return [[u, y - b], [u, y - b - m * 0.6], [u + m, y - b - m * 0.6], [u + m, y - b]]; }).flat(), [x + a, y]];
    const [tx, ty, ts] = leaves; const crownOf = Array.from({ length: 14 }, (_, i): P => { const t = (i / 14) * Math.PI * 2; const q = 27 + rnd(i + 5) * 6; return [Math.cos(t) * q * 1.3, -52 + Math.sin(t) * q]; });
    return [ink(hills, 1.5), strokes(Array.from({ length: 15 }, (_, i): P[] => { const t = Math.PI * (1.04 + (i / 14) * 0.92); return [[gx + Math.cos(t) * r * 1.4, gy + Math.sin(t) * r * 1.12], [gx + Math.cos(t) * r * 1.66, gy + Math.sin(t) * r * 1.4]]; }), 1.8 * Math.sqrt(k)), ...homes.map((h) => slab(box(h[0], h[1], h[2], h[3]), h[4], 1.8)), ink(move([[0, 0], [-1, -30], [0, -50]], tx, ty, ts), 4 * ts), shape('wash paper', move(crownOf, tx, ty, ts)), shape('wash deep', move(crownOf, tx, ty, ts)), ink(move(crownOf, tx, ty, ts), { w: 2 * Math.sqrt(ts), closed: true }), ...Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2 + 0.3; const q = i % 2 ? 9 : 19; return dot(tx + Math.cos(t) * q * 1.3 * ts, ty + (-52 + Math.sin(t) * q) * ts, 2.3 * ts); }),
      field('ochre', land, bottom, 5), ink(land, 1.7), shape('wash paper', top, false), shape('wash glow', top, false), line(top, 2.2), `<g class="salt">${doors.map(([p, q]) => shape('wash paper', [[p - q / 2, y], [p + q / 2, y], [p + q * 0.9 + (p - gx) * 0.12, y + 13 * k], [p - q * 0.9 + (p - gx) * 0.12, y + 13 * k]], false)).join('')}</g>`, ...doors.map(([p, q, h]) => `<g class="salt">${shape('wash paper', arch(p, y + 1, q, h), false)}</g>` + ink(arch(p, y + 1, q, h), 2.2)), thread(road, { w, taper: 0.16, step: 4 }), ...folk.map((p, i) => person(...p, (gx - p[0]) / 160) + (i % 3 === 0 ? staff(...p, p[0] < gx ? 1 : -1) : ''))].join('');
  };
  return {
    ref: 'Revelation 21:10-13, 21-26; 22:1-2',
    wide: draw([[-130, 130], [-20, 108], [60, 120], [330, 116], [420, 100], [520, 116]], [[-150, 172], [60, 176], [200, 174], [340, 176], [600, 170]], 289, [200, 116, 78], [70, 178, 260, 56], [[118, 32, 42], [200, 38, 48], [282, 32, 42]], [[92, 130, 34, 40, 'glow'], [132, 130, 28, 62, 'ochre'], [246, 130, 30, 56, 'ochre'], [282, 130, 34, 36, 'glow']], [203, 124, 0.92], [[-160, 262], [-60, 270], [20, 252], [70, 264], [120, 276], [180, 266], [232, 250], [226, 230], [190, 222], [182, 206], [198, 192], [200, 176], [201, 158]], [[42, 254, 54], [88, 268, 60], [146, 270, 62], [252, 252, 54], [298, 262, 58], [342, 248, 50], [170, 232, 38], [320, 226, 36]], 1, 4),
    tall: draw([[-150, 280], [-20, 250], [40, 268], [410, 260], [460, 240], [600, 262]], [[-150, 400], [60, 406], [220, 402], [380, 406], [600, 398]], 689, [226, 264, 130], [28, 408, 396, 104], [[96, 50, 76], [226, 60, 88], [356, 50, 76]], [[52, 316, 56, 70, 'glow'], [116, 316, 44, 116, 'ochre'], [300, 316, 48, 104, 'ochre'], [356, 316, 54, 64, 'glow']], [230, 312, 1.6], [[-160, 640], [-60, 652], [30, 620], [110, 636], [200, 656], [300, 630], [352, 584], [320, 540], [240, 530], [190, 504], [206, 466], [228, 440], [226, 404], [227, 366]], [[70, 620, 104], [146, 640, 112], [250, 640, 112], [404, 632, 106], [392, 506, 72], [286, 522, 80], [150, 520, 80], [60, 508, 72]], 1.6, 5.4),
  };
};

// ---------- Where to go from here: the ribbon of an open book becomes a path, and someone walks it with a lamp ----------
const ribbon = (): Opening => {
  const draw = (top: number, land: P[], bottom: number, book: Who, way: P[], walker: Who, k: number, w: number) => {
    const [x, y, s] = book; const put = (pts: P[]) => move(pts, x, y, s); const [mx, my, mh] = walker; const u = mh / 24;
    const page = (d: 1 | -1) => curve(put([[0, -26], [d * 26, -36], [d * 62, -34], [d * 96, -26]]), false, 4); const low = (d: 1 | -1) => curve(put([[d * 112, 14], [d * 72, 4], [d * 30, 2], [0, 14]]), false, 4);
    const leaf = (d: 1 | -1): P[] => [...page(d), ...low(d)]; const cover: P[] = put([[-104, -26], [-122, 20], [-6, 24], [0, 19], [6, 24], [122, 20], [104, -26]]);
    const rows = ([1, -1] as const).flatMap((d) => Array.from({ length: 5 }, (_, j): P[][] => { const v = j / 5; const q = (a: number): P => [d * a * (1 + v * 0.13), -29 + v * 33 - Math.sin((a / 100) * Math.PI) * 5 + (a > 70 ? 2 : 0)]; return [[14, 34], [40, 58], [64, 84]].map(([a, b]) => put([q(a), q(b)])); }).flat());
    return [shape('wash deeper', [[land[0][0], top], [land[land.length - 1][0], top], ...[...curve(land, false, 8)].reverse()], false), stars(-120, 560, top + 10, land[2][1] * 0.8, 30, 1.4 * Math.sqrt(k)), field('deep', land, bottom, 5), ink(land, 1.7), slab(cover, 'ochre', 2.2), ...([1, -1] as const).map((d) => `<g class="salt">${shape('wash paper', leaf(d), false)}</g>` + ink([...leaf(d), leaf(d)[0]], { w: 1.9 * Math.sqrt(k), step: 6 })), `<g class="salt">${strokes(rows, 1.7 * Math.sqrt(k))}</g>`, `<g class="salt">${shape('wash paper', ring(mx + 9.6 * u, my - 11 * u, 10 * u, 10 * u, 12))}</g>`, thread(way, { w, taper: 0.2, step: 4 }), person(...walker, 0.6), arm(...walker, [[2.4, -14.4], [6, -13], [9, -13.6]], 1.9), arm(...walker, [[-2.4, -14.4], [-4.4, -10.4], [-3, -7]], 1.8), `<g class="salt">${blot(move([[-2.6, 0], [-2, 2], [2.4, 2], [4, -0.8]], mx + 9.4 * u, my - 12.6 * u, u), false)}${blot(move([[-0.7, 0], [-1, -1.8], [0, -4.4], [1, -1.8], [0.7, 0]], mx + 10.4 * u, my - 13.4 * u, u))}</g>`].join('');
  };
  return {
    ref: 'Psalm 119:105',
    wide: draw(-60, [[-130, 130], [-20, 118], [90, 128], [200, 110], [310, 122], [420, 106], [520, 118]], 289, [130, 250, 1], [[130, 226], [131, 244], [128, 262], [146, 278], [200, 280], [262, 268], [300, 244], [292, 218], [250, 206], [214, 192], [222, 170], [264, 160], [310, 152], [322, 136], [306, 126]], [276, 206, 66], 1, 4.2),
    tall: draw(-130, [[-150, 280], [-20, 262], [90, 276], [200, 250], [310, 268], [420, 244], [600, 260]], 689, [218, 594, 1.56], [[218, 556], [220, 586], [214, 616], [236, 650], [320, 662], [400, 640], [430, 580], [400, 510], [320, 478], [220, 456], [150, 420], [162, 372], [240, 350], [320, 332], [340, 298], [312, 272]], [236, 458, 124], 1.6, 5.6),
  };
};

/** The pictures from Timothy to the last page, by lesson id. */
export const END: Record<string, () => Opening> = {
  'curious/66-timothy': joins,
  'curious/71-philippi': riverside,
  'curious/127-thessalonica-and-berea': compares,
  'curious/162-the-unknown-god': stops,
  'curious/128-corinth': seam,
  'curious/88-apollos': knot,
  'curious/84-ephesus': uproar,
  'curious/132-troas-and-miletus': lamps,
  'curious/45-early-believers': oneLine,
  'curious/102-pauls-co-workers': parting,
  'curious/136-paul-arrested-in-jerusalem': belt,
  'curious/111-paul-before-agrippa': told,
  'curious/58-paul-to-rome': anchors,
  'curious/157-philemon-and-onesimus': letter,
  'curious/62-seven-churches': latch,
  'curious/76-the-throne-and-the-lamb': voice,
  'curious/15-new-heaven-new-earth': gates,
  'curious/25-where-to-go-from-here': ribbon,
};

// The opening pictures of the path for guests (seeking), unit "invitation". The rules are at the top of openings.ts.
// These readers do not know the stories, so each picture is one plain scene that is clear without the text.
// God and Jesus are not drawn, and nothing here frightens or presses.
import { curve, type P } from './pen.ts';
import { arm, beast, blot, box, crown, edges, field, floorLine, head, ink, line, moon, move, person, ring, rnd, shape, slab, staff, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { back, flat, sits, slimmed, solid, veiled } from './openings7.ts';

export const sun = (x: number, y: number, r: number) => shape('wash ochre', ring(x, y, r, r, 18));
/** Hills far away, with their colour down to `bottom`. */
export const far = (cls: string, top: P[], bottom: number) => shape('wash paper', [...top, [top[top.length - 1][0], bottom], [top[0][0], bottom]], false) + field(cls, top, bottom, 5) + ink(top, 1.5);
export const path = (cls: string, a: P[], b: P[]) => { const o = [...curve(a, false, 5), ...curve(b, false, 5).reverse()]; return shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + ink(a, 1.3) + ink(b, 1.3); };
/** A tree with a round crown. */
export const tree = (x: number, y: number, s: number, seed = 1, cls = 'deeper') => { const put = (pts: P[]) => move(pts, x, y, s); const o = put(Array.from({ length: 11 }, (_, i): P => { const a = (i / 11) * Math.PI * 2; const r = 1 + (rnd(i + seed) - 0.5) * 0.24 + (i % 2) * 0.1; return [Math.cos(a) * 42 * r, -92 + Math.sin(a) * 32 * r]; })); return solid(put([[-9, 2], [-5, -20], [-6, -44], [-14, -66], [-8, -68], [0, -54], [9, -68], [14, -64], [6, -44], [5, -18], [10, 2]]), 'shade', 1.7, true) + solid(o, cls, 1.8, true) + strokes([put([[-20, -96], [-14, -101]]), put([[6, -108], [12, -112]]), put([[16, -86], [22, -91]]), put([[-6, -82], [0, -87]])], 1.4); };
/** Someone in a coloured robe with a dark head. */
const robed = (x: number, y: number, h: number, cls: string) => { const s = h / 24; const o = move([[-5.4, 0], [-4.8, -8], [-4, -14], [-2.6, -17], [0, -17.8], [2.6, -17], [4, -14], [4.8, -8], [5.4, 0]], x, y, s); return solid(o, cls, 1.9, true) + strokes([move([[-2, -11], [-2.6, -1]], x, y, s), move([[1.4, -12], [2, -1]], x, y, s)], 1.3) + head(x, y - 20.8 * s, 3 * s); };

// ---------- Genesis 12: a household leaves the town with loaded animals; the thread is the rope round the loads and in the hands that lead ----------
const setsOut = (): Opening => {
  const load = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return solid(put([[-34, -62], [-36, -84], [-20, -94], [4, -92], [14, -80], [12, -60], [-10, -56]]), 'ochre', 1.8, true) + solid(put([[-26, -90], [-22, -106], [-4, -108], [6, -92]]), 'water', 1.7, true); };
  /** The rope round one load. */
  const tied = (x: number, y: number, s: number): P[] => move([[-35, -72], [-24, -66], [-12, -60], [-10, -76], [-12, -92], [0, -76], [13, -70]], x, y, s);
  const draw = (hills: P[], ground: P[], bottom: number, town: string, road: [P[], P[]], first: [number, number, number], second: [number, number, number], man: [number, number, number], helper: [number, number, number], others: string, grass: string, w: number) => {
    const nose = ([x, y, s]: [number, number, number]) => move([[60, -68]], x, y, s)[0]; const [x, y, h] = man; const holds = ([a, b, c]: [number, number, number]): P => [a - 5.6 * (c / 24), b - 9.4 * (c / 24)]; const leads = (m: [number, number, number]) => person(...m, 0.3) + arm(...m, [[-2.4, -14], [-4.6, -11.4], [-5.8, -9.2]], 2); const hand = holds(man); const held = holds(helper); const mid = (a: P, b: P, d: number): P => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d];
    const r1 = tied(...first); const r2 = tied(...second);
    return [far('water', hills, bottom), field('glow', ground, bottom, 5), ink(ground, 1.6), town, path('paper', ...road), grass, beast(...first), load(...first), beast(...second), load(...second),
      thread(r1, { w: w * 0.8, taper: 0.1 }), thread(r2, { w: w * 0.8, taper: 0.1 }), others, leads(helper), thread([nose(first), mid(nose(first), held, 4), held], { w: w * 0.8, taper: 0.1 }), leads(man), staff(x, y, h, 1), thread([nose(second), mid(nose(second), hand, 5), hand], { w: w * 0.8, taper: 0.1 })].join('');
  };
  const place = (x: number, y: number, s: number) => slab(box(x - 60 * s, y, 60 * s, 74 * s), 'ochre', 1.7) + slab(box(x - 118 * s, y, 62 * s, 100 * s), 'shade', 1.7) + slab(box(x - 210 * s, y, 96 * s, 66 * s), 'ochre', 1.7) + slab(box(x - 6 * s, y, 44 * s, 58 * s), 'shade', 1.9) + slab(box(x + 6 * s, y, 22 * s, 40 * s), 'deeper', 1.5) + slab(box(x - 98 * s, y - 60 * s, 14 * s, 18 * s), 'deeper', 1.2) + slab(box(x - 40 * s, y - 38 * s, 13 * s, 16 * s), 'deeper', 1.2);
  return {
    ref: 'Genesis 12:4-5',
    wide: draw([[-130, 124], [-20, 106], [90, 118], [200, 96], [310, 112], [420, 94], [520, 104]], [[-130, 172], [60, 168], [240, 172], [520, 164]], 289, place(44, 196, 1), [[[-130, 206], [60, 206], [200, 212], [340, 206], [520, 186]], [[-130, 262], [80, 266], [230, 264], [380, 244], [520, 210]]], [120, 246, 0.66], [258, 252, 0.7], [350, 256, 100], [200, 256, 92], veiled(68, 248, 88) + person(26, 254, 90), tufts([[330, 180], [370, 270], [20, 280], [250, 184]], 0.8), 3.6),
    tall: draw([[-150, 220], [-20, 186], [100, 210], [230, 170], [350, 200], [470, 164], [600, 186]], [[-150, 300], [60, 294], [240, 300], [600, 288]], 689, place(110, 364, 1.35), [[[-150, 384], [100, 384], [240, 400], [380, 450], [600, 500]], [[-150, 480], [40, 500], [180, 580], [340, 660], [600, 680]]], [132, 480, 0.8], [252, 564, 0.98], [372, 640, 146], [212, 548, 124], veiled(66, 446, 108) + person(26, 470, 112), tufts([[330, 350], [420, 400], [40, 600], [120, 650], [410, 330]], 1.4), 5),
  };
};

// ---------- Genesis 3: in the evening two people crouch down among the bushes; past them the thread goes to the open garden ----------
const hidden = (): Opening => {
  /** Small round lobes along the points of `o`, for the edge of leaves. */
  const lobes = (o: P[], out: number) => o.slice(1).flatMap(([x, y], i): P[] => { const [a, b] = o[i]; const d = Math.hypot(x - a, y - b) || 1; const k = out * d; const nx = (y - b) / d; const ny = (a - x) / d; return [[a, b], [a + (x - a) * 0.2 + nx * k * 0.8, b + (y - b) * 0.2 + ny * k * 0.8], [(a + x) / 2 + nx * k, (b + y) / 2 + ny * k], [a + (x - a) * 0.8 + nx * k * 0.8, b + (y - b) * 0.8 + ny * k * 0.8], [x, y]]; });
  const bush = (x: number, y: number, a: number, b: number, n: number, cls = 'deeper', marks = 30) => { const o = lobes(Array.from({ length: n }, (_, i): P => { const t = (i / (n - 1)) * Math.PI; return [x - Math.cos(t) * a * (1 + (rnd(i) - 0.5) * 0.08), y - Math.sin(t) ** 0.7 * b * (1 + (rnd(i + 5) - 0.5) * 0.12)]; }), 0.42); return solid(o, cls, 2.1) + strokes(Array.from({ length: marks }, (_, i): P[] => { const u = (rnd(i + 3) - 0.5) * 1.7; const v = 0.1 + rnd(i + 50) * 0.76 * Math.sqrt(1 - u * u); return [[x + u * a, y - v * b], [x + u * a + 5, y - v * b + 5], [x + u * a + 10, y - v * b - 1]]; }), 1.5); };
  const draw = (L: number, R: number, horizon: number, bottom: number, low: string, beyond: string, road: [P[], P[]], way: P[], trunks: string, hedge: string, two: string, w: number) => [flat('glow', L, R, -140, horizon + 4), low, far('ochre', [[L, horizon], [(L + R) / 2, horizon - 6], [R, horizon + 2]], bottom), beyond, path('paper', ...road), trunks, thread(way, { w, taper: 0.35 }), hedge, two].join('');
  return {
    ref: 'Genesis 3:8',
    wide: draw(-130, 520, 128, 289, sun(292, 118, 28), tree(196, 142, 0.42, 3) + tree(330, 146, 0.4, 6) + tree(240, 136, 0.32, 9), [[[288, 291], [318, 252], [316, 222], [286, 196], [288, 168], [300, 130]], [[350, 291], [362, 250], [350, 214], [310, 190], [304, 166], [306, 130]]], [[318, 291], [342, 252], [334, 218], [298, 193], [296, 166], [303, 134]], tree(20, 236, 2.05, 4) + tree(404, 226, 1.9, 7), bush(150, 262, 116, 104, 13), back(122, 276, 108) + back(180, 277, 94) + bush(150, 285, 92, 42, 11, 'water', 12), 4),
    tall: draw(-150, 600, 300, 689, sun(316, 284, 44), tree(214, 326, 0.7, 3) + tree(384, 332, 0.7, 6) + tree(150, 316, 0.5, 9), [[[320, 691], [360, 620], [360, 550], [306, 480], [300, 410], [322, 302]], [[422, 691], [430, 610], [414, 540], [346, 470], [326, 406], [330, 302]]], [[370, 691], [396, 614], [388, 546], [326, 476], [314, 408], [326, 310]], tree(30, 510, 3.5, 4) + tree(488, 500, 2.9, 7), bush(178, 620, 138, 190, 15), back(138, 658, 178) + back(234, 672, 164) + bush(186, 676, 146, 74, 12, 'water', 14), 5.4),
  };
};

/** Someone who runs with the arms wide open, one to each side. */
const welcomes = (x: number, y: number, h: number, dir: 1 | -1) => { const put = (pts: P[]): P[] => pts.map(([a, b]) => [a * dir, b]); const limb = (pts: P[], w: number) => arm(x, y, h, put(pts), w); return limb([[2, -8], [5.4, -5.4], [7.4, -2.6], [9, -0.4], [11.2, -0.8]], 4.6) + limb([[-2, -7], [-4.8, -3.6], [-7.6, -2.2], [-11, -2.2], [-11.8, -4]], 4.6) + blot(move(put([[-8, -5.4], [-5, -9.6], [-2.6, -15.4], [0, -18], [3.4, -17.4], [5, -13.6], [6.4, -8], [7.4, -5], [3.4, -3.8], [-0.6, -5], [-4.4, -3.6]]), x, y, h / 24)) + head(x + (dir * 2.8 * h) / 24, y - (21.2 * h) / 24, (3 * h) / 24) + limb([[3, -15.8], [7, -15], [10.6, -15.8], [14, -18]], 3.4) + limb([[-0.4, -16], [-4.6, -14.8], [-8.4, -15.4], [-12, -17.4]], 3.4); };

// ---------- Luke 15: the father runs down the road toward someone who is still small and far away ----------
const farOff = (): Opening => {
  const home = (x: number, y: number, s: number) => slab(box(x, y, 190 * s, 128 * s), 'ochre', 2.1) + slab(box(x - 8 * s, y - 126 * s, 210 * s, 14 * s), 'shade', 1.9) + slab(box(x + 22 * s, y, 42 * s, 84 * s), 'deeper', 1.9) + slab([[x + 64 * s, y], [x + 64 * s, y - 84 * s], [x + 84 * s, y - 76 * s], [x + 84 * s, y + 8 * s]], 'paper', 1.7);
  const draw = (hills: P[], ground: P[], bottom: number, house: string, road: [P[], P[]], son: [number, number, number], father: [number, number, number], way: P[], more: string, w: number) => [far('water', hills, bottom), far('glow', ground, bottom), path('paper', ...road), more, house, thread(way, { w, taper: 0.4 }), person(...son, 0.4), arm(...son, [[2.2, -14.4], [6.4, -17], [9, -22.4]], 2.6), welcomes(...father, -1)].join('');
  return {
    ref: 'Luke 15:20',
    wide: draw([[-130, 92], [-30, 74], [80, 84], [200, 66], [320, 80], [520, 60]], [[-130, 142], [-20, 124], [60, 116], [150, 128], [280, 146], [520, 140]], 289, home(318, 238, 1), [[[52, 119], [64, 146], [108, 166], [98, 196], [130, 236], [176, 262], [226, 291]], [[60, 119], [84, 142], [148, 164], [154, 190], [214, 216], [310, 240], [374, 291]]], [57, 128, 36], [226, 262, 126], [[172, 258], [166, 236], [126, 206], [128, 178], [112, 160], [74, 146], [58, 131]], tufts([[30, 180], [40, 250], [176, 152], [-40, 200], [104, 274]], 0.9), 4),
    tall: draw([[-150, 190], [-20, 160], [100, 180], [230, 146], [360, 176], [600, 140]], [[-150, 270], [-20, 240], [90, 226], [210, 246], [360, 276], [600, 262]], 689, home(300, 520, 1.6), [[[84, 230], [100, 280], [176, 330], [150, 396], [120, 470], [130, 560], [162, 691]], [[96, 230], [128, 276], [244, 324], [236, 396], [222, 460], [280, 550], [390, 620], [436, 691]]], [90, 244, 64], [268, 640, 204], [[172, 640], [140, 570], [136, 480], [178, 394], [206, 332], [118, 280], [92, 246]], tufts([[40, 340], [60, 520], [280, 320], [330, 340], [40, 640], [400, 660]], 1.5), 5.4),
  };
};

// ---------- Luke 15: beside the trough a hungry young man has stood up, and he looks along the road he came by ----------
const stoodUp = (): Opening => {
  const pig = (x: number, y: number, s: number, dir: 1 | -1) => { const put = (pts: P[]) => move(pts, x, y, dir * s, s); return strokes([[[-24, -14], [-25, 0]], [[-15, -12], [-14, 1]], [[14, -12], [13, 1]], [[22, -13], [24, 0]]].map((l) => put(l as P[])), 5 * s) + solid(put([[-32, -26], [-28, -38], [-12, -43], [10, -42], [24, -38], [32, -40], [40, -31], [50, -24], [49, -17], [40, -15], [28, -12], [4, -8], [-20, -9], [-31, -15]]), 'shade', 1.9, true) + solid(put([[24, -37], [30, -48], [36, -36]]), 'shade', 1.6, true) + ink(put([[-32, -28], [-39, -33], [-36, -39], [-32, -35], [-38, -30]]), 1.7) + blot(ring(...put([[37, -29]])[0], 1.7 * s, 1.7 * s, 6)) + strokes([put([[46, -22], [47.6, -19]])], 1.4); };
  const trough = (x: number, y: number, s: number) => solid(move([[-52, -24], [52, -26], [44, 2], [-44, 2]], x, y, s), 'ochre', 2.1) + solid(move([[-52, -24], [-40, -31], [58, -33], [52, -26]], x, y, s), 'deeper', 1.8) + strokes([move([[-38, -12], [10, -13]], x, y, s), move([[-6, -5], [36, -6]], x, y, s)], 1.3);
  const fence = (x0: number, x1: number, y: number, h: number, n: number) => strokes([...Array.from({ length: n }, (_, i): P[] => { const x = x0 + ((x1 - x0) * i) / (n - 1); return [[x, y], [x + 1.4, y - h]]; }), [[x0 - 6, y - h * 0.72], [x1 + 6, y - h * 0.7]], [[x0 - 6, y - h * 0.34], [x1 + 6, y - h * 0.36]]], h * 0.1);
  const draw = (hills: P[], ground: P[], bottom: number, road: [P[], P[]], rails: string, farm: string, man: [number, number, number], way: P[], front: string, w: number) => [far('water', hills, bottom), far('glow', ground, bottom), path('paper', ...road), rails, farm, thread(way, { w, taper: 0.4 }), person(...man, -0.3), arm(man[0], man[1], man[2], [[-2.2, -14.4], [-6.8, -15.4], [-3.4, -20.6]], 2.8), front].join('');
  return {
    ref: 'Luke 15:16-18',
    wide: draw([[-130, 86], [-20, 62], [90, 78], [200, 56], [320, 74], [520, 54]], [[-130, 150], [0, 134], [80, 126], [180, 138], [320, 148], [520, 142]], 289, [[[84, 128], [94, 152], [50, 176], [42, 210], [76, 250], [130, 291]], [[92, 128], [114, 154], [86, 180], [94, 206], [150, 234], [226, 256], [270, 291]]], fence(236, 520, 186, 34, 8), pig(272, 214, 0.8, 1), [186, 264, 142], [[158, 262], [104, 240], [68, 208], [70, 178], [104, 154], [88, 130]], trough(292, 262, 0.95) + pig(382, 270, 1.05, -1), 4),
    tall: draw([[-150, 176], [-20, 140], [100, 164], [230, 120], [360, 156], [600, 124]], [[-150, 280], [-20, 256], [100, 244], [220, 262], [380, 278], [600, 268]], 689, [[[112, 246], [126, 290], [70, 340], [56, 400], [70, 480], [100, 590], [112, 691]], [[124, 246], [156, 290], [120, 344], [130, 400], [190, 470], [290, 580], [324, 691]]], fence(262, 600, 382, 62, 7), pig(344, 450, 1.3, 1), [214, 580, 236], [[172, 574], [122, 480], [92, 400], [96, 342], [142, 290], [118, 248]], trough(332, 600, 1.4) + pig(392, 672, 1.6, -1), 5.4),
  };
};

// ---------- John 3: a man comes by night to a lit window, and the thread is the edge of a curtain that the wind moves ----------
const byNight = (): Opening => {
  const draw = (L: number, R: number, ground: number, bottom: number, sky: string, dark: string, house: [number, number, number, number], win: [number, number, number, number], door: string, s: number, man: [number, number, number], w: number) => {
    const [hx, hy, a, b] = house; const [x, y, c, d] = win; const put = (pts: P[]) => move(pts, x, y - d, s); const [mx, my, h] = man;
    const gusts = [[-104, 2, 24], [-134, 30, -16], [-112, 66, 40], [-160, -6, 10]].map(([a, b, t]) => solid(put(move(turn([[-8, 0], [-3, -3.6], [4, -3], [9, 0], [4, 3], [-3, 3.4]], t), a, b, 1)), 'deep', 1.4, true)).join('');
    const drape: P[] = [[-5, -6], [c / s * 0.46, -6], [c / s * 0.36, 16], [8, 32], [-10, 46], [-26, 54], [-40, 48], [-54, 54], [-66, 44], [-80, 46], [-62, 30], [-34, 18], [-14, 6]];
    return [flat('night', L, R, -140, ground + 4), sky, dark, far('deep', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), slab(box(hx, hy, a, b), 'deeper', 2.1), slab(box(hx - 7 * s, hy - b, a + 14 * s, 13 * s), 'deep', 1.9), door, slab(box(x, y, c, d), 'ochre', 2.3), strokes([[[x + c * 0.5, y], [x + c * 0.5, y - d]]], 1.8), '<g class="salt">', slab(put([[c / s * 0.76, -6], [c / s + 5, -6], [c / s + 5, d / s + 5], [c / s * 0.74, d / s + 3]]), 'paper', 1.7), solid(put(drape), 'paper', 1.8), strokes([put([[4, -4], [-8, 18], [-28, 48]]), put([[14, -4], [6, 18], [-12, 42]]), put([[-14, 12], [-38, 28], [-54, 48]])], 1.2), '</g>', line([[x - 10 * s, y - d - 6 * s], [x + c + 10 * s, y - d - 6 * s]], 3),
      gusts, thread(put([[8, 33], [-10, 47], [-26, 55], [-40, 49], [-54, 55], [-66, 45], [-80, 47]]), { w: w * 1.2, taper: 0.1 }), person(mx, my, h, 0.3), staff(mx, my, h, 1)].join('');
  };
  const stars = (all: P[], r: number) => all.map(([x, y]) => moon(x, y, r)).join('');
  return {
    ref: 'John 3:2, 8',
    wide: draw(-130, 520, 226, 289, moon(60, 36, 15) + stars([[112, 24], [150, 60], [20, 74], [196, 20], [-40, 40]], 1.7), slab(box(-130, 230, 120, 84), 'deeper', 1.7) + slab(box(-14, 230, 66, 62), 'deeper', 1.7), [232, 252, 300, 220], [268, 122, 62, 56], slab(box(330, 252, 42, 82), 'night', 1.9), 1, [120, 268, 126], 4),
    tall: draw(-150, 600, 520, 689, moon(92, 70, 25) + stars([[180, 40], [40, 160], [220, 110], [150, 190], [30, 30]], 2.6), slab(box(-150, 526, 180, 150), 'deeper', 1.8) + slab(box(20, 526, 110, 108), 'deeper', 1.8), [252, 590, 380, 480], [292, 300, 98, 96], slab(box(318, 590, 78, 156), 'night', 2.1), 1.6, [138, 640, 218], 5.4),
  };
};

// ---------- 2 Chronicles 33: a king comes home; the gate of his city is open, and the line on the road goes there ----------
const homeAgain = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, low: string, s: number, at: P, road: [P[], P[]], way: P[], king: [number, number, number], grass: string, w: number) => {
    const put = (pts: P[]) => move(pts, at[0], at[1], s);
    const wall: P[] = [[-88, 0], [-88, -52], [-20, -52], [-20, -78], [36, -78], [36, -52], [190, -52], [190, 0]];
    const top: P[] = [[-14, 0], [-14, -30], [-5, -41], [8, -45], [21, -41], [30, -30], [30, 0]];
    const [x, y, h] = king;
    return [flat('glow', hills[0][0], hills[hills.length - 1][0], -140, hills[0][1] + 60), low, far('water', hills, bottom), far('glow', ground, bottom), slab(put([[-42, -50], [-42, -74], [-20, -74], [-20, -50]]), 'ochre', 1.2), slab(put([[50, -50], [50, -112], [84, -112], [84, -50]]), 'paper', 1.4), slab(put([[112, -50], [112, -88], [150, -88], [150, -50]]), 'ochre', 1.4), solid(put(wall), 'shade', 2), path('paper', ...road), solid(put(top), 'paper', 1.9), slab(put([[-14, 0], [-14, -31], [-30, -24], [-30, 6]]), 'ochre', 1.6), slab(put([[30, 0], [30, -31], [46, -24], [46, 6]]), 'ochre', 1.6), grass,
      thread([put([[8, -6]])[0], ...way], { w, taper: 0.3 }), robed(x, y, h, 'deeper'), crown(x, y, h), staff(x, y, h, 1)].join('');
  };
  return {
    ref: '2 Chronicles 33:13',
    wide: draw([[-130, 104], [-20, 84], [90, 98], [200, 80], [340, 96], [520, 78]], [[-130, 178], [60, 172], [200, 162], [340, 156], [520, 164]], 289, sun(70, 92, 28), 1, [270, 172], [[[256, 172], [232, 196], [150, 216], [60, 246], [-12, 291]], [[300, 172], [300, 200], [250, 236], [210, 264], [192, 291]]], [[278, 176], [262, 206], [206, 230], [156, 252], [140, 264]], [112, 268, 124], tufts([[20, 210], [340, 220], [310, 262], [370, 250], [-50, 230]], 0.9), 4),
    tall: draw([[-150, 200], [-20, 166], [100, 190], [230, 160], [360, 186], [600, 156]], [[-150, 330], [40, 324], [200, 308], [360, 300], [600, 312]], 689, sun(86, 176, 44), 1.6, [276, 330], [[[254, 330], [220, 390], [120, 460], [60, 560], [27, 691]], [[324, 330], [330, 400], [290, 480], [280, 580], [291, 691]]], [[289, 336], [276, 400], [214, 468], [194, 550], [182, 636]], [146, 644, 216], tufts([[40, 400], [400, 400], [370, 520], [400, 620], [30, 480]], 1.5), 5.4),
  };
};

// ---------- Romans 6: the prison door is open behind him, and he walks away into the day ----------
const outside = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, low: string, wall: [number, number, number, number], door: [number, number, number], windows: [number, number, number][], man: [number, number, number], road: [P[], P[]], way: P[], grass: string, w: number) => {
    const [x, y, a, b] = wall; const [dx, dw, dh] = door; const n = 6; const rows = Array.from({ length: n - 1 }, (_, i) => y - (b * (i + 1)) / n);
    const inDoor = (p: P) => p[0] > dx - 6 && p[0] < dx + dw + 6 && p[1] > y - dh - 8; const [mx, my, h] = man;
    return [far('water', hills, bottom), low, far('glow', ground, bottom), path('paper', ...road), slab(box(x, y, a, b), 'shade', 2.2), strokes(rows.flatMap((v, i): P[][] => Array.from({ length: Math.round(a / (b / n) / 1.8) }, (_, j): P[] => { const g = (b / n) * 1.8; const q = x + (j + (i % 2 ? 0.3 : 0.7)) * g; return [[q, v], [q + g * 0.5, v]]; }).filter((l) => !inDoor(l[0]) && !inDoor(l[1]) && l[1][0] < x + a)), 1.2),
      ...windows.map(([p, q, r]) => slab(box(p, q, r, r * 0.8), 'night', 1.8) + strokes([0.28, 0.52, 0.76].map((u): P[] => [[p + r * u, q], [p + r * u, q - r * 0.8]]), 2.2)), slab(box(dx, y, dw, dh), 'night', 2.3),
      thread(way, { w, taper: 0.3 }), edges([[dx + dw, y - dh], [dx + dw * 1.7, y - dh * 0.9], [dx + dw * 1.7, y + dh * 0.12], [dx + dw, y]], 2.6), strokes([[0.18, 0], [0.35, 0], [0.52, 0]].map(([u]): P[] => [[dx + dw * (1 + u), y - dh * (1 - u * 0.14)], [dx + dw * (1 + u), y + dh * u * 0.17]]), 2.3), strokes([[[dx + dw, y - dh * 0.5], [dx + dw * 1.7, y - dh * 0.4]]], 2.3),
      grass, person(mx, my, h, 0.4), arm(mx, my, h, [[2.4, -14.6], [7, -15.6], [12, -19]], 3), arm(mx, my, h, [[-2.4, -14.6], [-7, -15.6], [-12, -19]], 3)].join('');
  };
  return {
    ref: 'Romans 6:2-4',
    wide: draw([[-130, 104], [0, 90], [150, 98], [260, 74], [360, 92], [520, 72]], [[-130, 160], [150, 158], [300, 152], [520, 158]], 289, sun(330, 40, 24), [-140, 230, 256, 176], [54, 40, 88], [[-80, 116, 34], [12, 116, 30], [70, 104, 30]], [226, 268, 118], [[[54, 230], [90, 264], [180, 284], [330, 280], [520, 262]], [[94, 230], [130, 246], [210, 254], [340, 250], [520, 234]]], [[74, 233], [110, 256], [190, 270], [335, 265], [520, 248]], tufts([[150, 200], [320, 200], [362, 226], [290, 176], [40, 270], [430, 200]], 0.9), 4),
    tall: draw([[-150, 260], [0, 230], [180, 250], [300, 200], [400, 230], [600, 196]], [[-150, 360], [200, 356], [340, 346], [600, 356]], 689, sun(360, 110, 40), [-160, 510, 348, 350], [84, 68, 160], [[-90, 290, 56], [20, 270, 54], [112, 270, 50]], [304, 648, 200], [[[84, 510], [104, 590], [190, 662], [330, 680], [600, 660]], [[152, 510], [180, 560], [250, 604], [350, 616], [600, 590]]], [[118, 516], [144, 580], [216, 632], [340, 648], [600, 625]], tufts([[230, 400], [350, 420], [420, 540], [60, 620], [226, 560]], 1.5), 5.4),
  };
};

// ---------- Matthew 18: a king draws one line through all that a man owes him ----------
const debt = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, sheet: [number, number, number, number], rows: number, king: [number, number, number], man: [number, number, number], more: string, w: number) => {
    const [x, y, a, b] = sheet; const gap = b / (rows + 1); const [kx, ky, h] = king; const s = h / 24; const [mx, my, m] = man; const at = (i: number) => y - b + gap * (i + 1);
    const tally = Array.from({ length: rows }, (_, i) => Array.from({ length: 3 }, (_, g) => [0, 1, 2, 3].map((k): P[] => { const q = x + a * (0.13 + g * 0.27) + k * a * 0.05; return [[q, at(i) - gap * 0.3], [q - 1, at(i) + gap * 0.3]]; })).flat()).flat();
    const zig = 5; const strike: P[] = Array.from({ length: zig + 1 }, (_, i): P => [x + a * ((zig - i) % 2 ? 0.94 : 0.07), y - b + gap * (0.5 + (rows * i) / zig)]).flatMap(([p, q]): P[] => [[p, q], [p + 0.01, q]]);
    const pen = strike[strike.length - 1]; const hand: P = [(pen[0] - kx) / s - 1.6, (pen[1] - ky) / s + 1.4];
    return [flat('glow', L, R, -140, floor + 3), field('ochre', [[L, floor], [(L + R) / 2, floor], [R, floor]], bottom), floorLine(floor), more, slab([[x - a * 0.05, y - b - gap * 0.3], [x + a * 1.05, y - b - gap * 0.3], [x + a * 1.05, y - b], [x - a * 0.05, y - b]], 'ochre', 1.8), slab(box(x, y, a, b), 'paper', 2), strokes(tally, Math.max(1.9, a / 58)), thread(strike, { w, taper: 0.1 }),
      robed(kx, ky, h, 'deeper'), crown(kx, ky, h), arm(kx, ky, h, [[2.4, -14.8], [hand[0] * 0.62 + 1.4, (hand[1] - 14.8) / 2 + 2.6], hand], 3), line([[kx + (hand[0] - 1.4) * s, ky + (hand[1] + 1.2) * s], pen], 2.6), person(mx, my, m, -0.3), arm(mx, my, m, [[-2.4, -14.2], [-5.4, -11.8], [-8, -13.8]], 2.2), arm(mx, my, m, [[2.4, -14.2], [5, -11.6], [7, -13.4]], 2.2)].join('');
  };
  const chair = (x: number, y: number, s: number) => slab(move([[-26, 0], [-26, -92], [-14, -100], [2, -92], [2, -44], [30, -44], [30, 0]], x, y, s), 'shade', 2) + strokes([move([[-18, -84], [-18, -50]], x, y, s), move([[-6, -84], [-6, -50]], x, y, s)], 1.3);
  return {
    ref: 'Matthew 18:24-27',
    wide: draw(-130, 520, 196, 289, [176, 184, 124, 150], 5, [116, 266, 156], [342, 272, 126], chair(48, 262, 1), 4),
    tall: draw(-150, 600, 470, 689, [190, 440, 180, 300], 6, [112, 640, 268], [360, 654, 206], chair(26, 600, 1.7), 5.4),
  };
};

// ---------- Luke 14: before he builds, a man sits down and counts; the thread is the line that marks out the tower ----------
const counts = (): Opening => {
  const blocks = (x: number, y: number, s: number) => [[0, 0], [34, 0], [68, 0], [16, 20], [50, 20], [34, 40]].map(([a, b]) => slab(box(x + a * s, y - b * s, 32 * s, 19 * s), 'shade', 1.7)).join('');
  const peg = (x: number, y: number, s: number) => slab(move([[-2.6, 5], [-3, -17], [3, -17], [2.6, 5]], x, y, s), 'ochre', 1.5);
  /** Someone who sits upright on a block and reaches out to what lies in front. */
  const upright = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-4.4, -6.4], [-4.4, -12], [-3.4, -17], [-0.4, -18.8], [2.4, -17.6], [3.4, -12.4], [8.6, -11.8], [10.2, -9.6], [9.8, -1.6], [11.6, 0], [6.4, 0.2], [6.2, -6.4]], x, y, s)) + head(x + 0.2 * s, y - 21.6 * s, 3 * s) + arm(x, y, h, [[1.4, -16], [6, -13.8], [11.4, -14.6]], 2.6); };
  const ladder = (x: number, y: number, s: number) => { const at = (u: number, k: number): P => [x + (k * 13 + u * 26) * s, y - u * 82 * s]; return strokes([[at(0, 0), at(1, 0)], [at(0, 1), at(1, 1)], ...[0.14, 0.32, 0.5, 0.68, 0.86].map((u): P[] => [at(u, 0), at(u, 1)])], 2.6 * s); };
  const stack = (x: number, y: number, n: number, r: number) => Array.from({ length: n }, (_, i) => solid(ring(x + (rnd(i + n) - 0.5) * 2, y - i * r * 0.62, r, r * 0.46, 10), 'ochre', 1.5, true)).join('');
  const draw = (hills: P[], ground: P[], bottom: number, corners: [P, P, P, P], s: number, heap: string, man: [number, number, number], spool: P, slate: string, grass: string, w: number) => {
    const [a, b, c, d] = corners; const up = ([x, y]: P): P => [x, y - 9 * s]; const [x, y, h] = man;
    return [far('water', hills, bottom), far('glow', ground, bottom), grass, heap, ...[a, b, c, d].map((p) => peg(...p, s)), thread([up(d), up(a), up(b), up(c)].flatMap(([p, q]): P[] => [[p, q], [p + 0.01, q]]), { w, taper: 0 }), thread([up(d), [(up(d)[0] + spool[0]) / 2, (up(d)[1] + spool[1]) / 2 + 14 * s], spool], { w, taper: 0 }), solid(ring(spool[0], spool[1], 7 * s, 6 * s, 10), 'paper', 1.6, true), strokes([[[spool[0] - 5 * s, spool[1] - 1], [spool[0] + 5 * s, spool[1] - 2]], [[spool[0] - 5 * s, spool[1] + 2 * s], [spool[0] + 5 * s, spool[1] + 1.6 * s]]], 1.7, 'thread'), slate, slab(box(x - 6 * (h / 24), y, 8 * (h / 24), 6.4 * (h / 24)), 'shade', 1.9), upright(x, y, h)].join('');
  };
  return {
    ref: 'Luke 14:28',
    wide: draw([[-130, 92], [-20, 70], [90, 86], [210, 62], [330, 80], [520, 60]], [[-130, 142], [80, 136], [260, 140], [520, 134]], 289, [[226, 184], [342, 182], [376, 250], [216, 254]], 1, blocks(96, 186, 0.8) + ladder(78, 190, 0.86), [46, 270, 132], [190, 274], slab(box(108, 270, 66, 30), 'shade', 1.9) + stack(120, 236, 7, 9) + stack(141, 236, 4, 9) + stack(162, 236, 2, 9), tufts([[196, 210], [270, 170], [360, 274], [-50, 200], [250, 270]], 0.9), 3.8),
    tall: draw([[-150, 190], [-20, 150], [100, 176], [230, 130], [360, 166], [600, 134]], [[-150, 280], [80, 272], [260, 280], [600, 268]], 689, [[392, 366], [226, 370], [206, 494], [424, 488]], 1.6, blocks(44, 384, 1.25) + ladder(16, 392, 1.4), [72, 648, 204], [356, 648], slab(box(170, 648, 108, 48), 'shade', 2.1) + stack(190, 594, 7, 14.4) + stack(224, 594, 4, 14.4) + stack(258, 594, 2, 14.4), tufts([[20, 460], [150, 480], [400, 600], [330, 620], [40, 320]], 1.5), 5.2),
  };
};

// ---------- John 19: he leads an older woman in at the door of his house and carries her bundle, tied with the thread ----------
const takenIn = (): Opening => {
  const draw = (L: number, R: number, hills: P[], ground: number, bottom: number, house: [number, number, number, number], door: [number, number, number], win: [number, number, number], her: [number, number, number], him: [number, number, number], pack: [number, number, number], more: string, w: number) => {
    const [hx, hy, a, b] = house; const [dx, dw, dh] = door; const [x, y, h] = her; const [u, v, k] = him; const [px, py, r] = pack; const s = h / 24; const g = k / 24; const bag = (pts: P[]) => move(pts, px, py, r / 20);
    return [far('water', hills, bottom), far('glow', [[L, ground], [(L + R) / 2, ground + 1], [R, ground]], bottom), more, slab(box(hx, hy, a, b), 'ochre', 2.1), slab(box(hx - a * 0.03, hy - b, a * 1.06, b * 0.08), 'shade', 1.9), slab(box(win[0], win[1], win[2], win[2]), 'paper', 1.8), slab(box(dx, hy, dw, dh), 'deeper', 2.3), shape('wash ochre', ring(dx + dw * 0.62, hy - dh * 0.7, dw * 0.27, dw * 0.27, 18)), slab(box(dx + dw * 0.4, hy - dh * 0.6, dw * 0.46, dh * 0.03), 'shade', 1.4), '<g class="salt">', solid(move([[-9, -7], [9, -7], [5, 0], [-5, 0]], dx + dw * 0.62, hy - dh * 0.632, dw / 74), 'paper', 1.4, true), solid(move([[-3, -8], [0, -17], [3, -8]], dx + dw * 0.62, hy - dh * 0.632, dw / 74), 'paper', 1.2, true), '</g>', slab([[dx + dw, hy], [dx + dw, hy - dh], [dx + dw * 1.42, hy - dh * 0.93], [dx + dw * 1.42, hy + dh * 0.07]], 'paper', 1.9), slab([[dx - dw * 0.1, hy + dh * 0.06], [dx, hy - 1], [dx + dw, hy - 1], [dx + dw * 1.1, hy + dh * 0.06]], 'shade', 1.7),
      solid(bag([[-1, -22], [-5, -13], [-15, -7], [-19, 5], [-14, 16], [0, 19], [14, 16], [19, 5], [14, -7], [5, -13], [1, -22]]), 'water', 2, true), thread(bag([[-18.6, 4], [-8, 8], [4, 8], [18.6, 4]]), { w, taper: 0 }), thread(bag([[-6, -13], [0, -11], [6, -13]]), { w, taper: 0 }),
      person(u, v, k, -0.2), arm(u, v, k, [[2.2, -14.6], [4.8, -11], [(px - u) / g, (py - r * 0.95 - v) / g]], 2.8), veiled(x, y, h, 0.9), ink([[u - 2.6 * g, v - 14 * g], [(u + x) / 2 + g, v - 9.6 * g], [x + 3.4 * s, y - 9.6 * s]], { w: g * 1.4, taper: 0.3 }), arm(x, y, h, [[-6, 0.6], [-6.4, -13.6]], 1.4), arm(x, y, h, [[-1.6, -13.4], [-4.6, -11], [-6.4, -12]], 1.8)].join('');
  };
  return {
    ref: 'John 19:27',
    wide: draw(-130, 520, [[-130, 104], [-20, 84], [90, 98], [200, 78], [320, 92], [520, 80]], 186, 289, [214, 246, 320, 196], [254, 78, 146], [400, 132, 34], [146, 274, 116], [212, 276, 142], [252, 244, 19], tree(40, 204, 1, 4), 3.4),
    tall: draw(-150, 600, [[-150, 230], [-20, 196], [100, 220], [230, 186], [360, 210], [600, 190]], 400, 689, [226, 560, 380, 390], [270, 124, 260], [480, 300, 60], [104, 646, 190], [214, 650, 232], [282, 598, 32], tree(66, 440, 1.6, 4), 4.6),
  };
};

// ---------- Acts 16: at night the prison door stands open, and a man with a lamp looks in ----------
const jailer = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, wall: number, top: number, door: [number, number, number, number], leaf: P[], two: string, man: [number, number, number], sky: string, way: P[], w: number) => {
    const [dx, dy, dw, dh] = door; const [x, y, h] = man; const s = h / 24; const o: P[] = [[dx, dy], [dx, dy - dh * 0.72], [dx + dw * 0.16, dy - dh * 0.93], [dx + dw * 0.5, dy - dh], [dx + dw * 0.84, dy - dh * 0.93], [dx + dw, dy - dh * 0.72], [dx + dw, dy]]; const lx = x + 9.4 * s; const ly = y - 15.6 * s;
    const row = (dy - top) / 6; const near = ([p, q]: P) => p > dx - row * 0.6 && p < dx + dw + row * 0.6 && q > dy - dh - row * 0.3;
    return [flat('night', L, R, -140, floor + 4), sky, far('deep', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom), slab([[wall, dy], [wall, top], [R + 8, top], [R + 8, dy]], 'deeper', 2.2), strokes([1, 2, 3, 4, 5].flatMap((i): P[][] => Array.from({ length: Math.ceil((R - wall) / (row * 2)) }, (_, j): P[] => { const a = wall + (j + (i % 2 ? 0.2 : 0.6)) * row * 2; return [[a, top + i * row], [a + row, top + i * row]]; }).filter((l) => !near(l[0]) && !near(l[1]))), 1.2),
      solid(o, 'night', 2.4), shape('wash deep', [[dx + 1, dy - dh * 0.16], [dx + dw - 1, dy - dh * 0.16], [dx + dw - 1, dy - 1], [dx + 1, dy - 1]], false), shape('wash ochre', ring(lx, ly - 1.6 * s, 8.6 * s, 8.6 * s, 22)), two, solid(leaf, 'ochre', 2.1), strokes([0.3, 0.6].map((v): P[] => [[leaf[0][0], leaf[0][1] + (leaf[3][1] - leaf[0][1]) * v], [leaf[1][0], leaf[1][1] + (leaf[2][1] - leaf[1][1]) * v]]), 2.4),
      thread(way, { w, taper: 0.3 }), person(x, y, h, 0.4), arm(x, y, h, [[2.4, -14.2], [6, -13], [9, -14.8]], 2.2), '<g class="salt">', solid(move([[-2.4, 0.4], [-2.8, -0.9], [2.4, -1.1], [3.6, -1.5], [2.4, 0.2]], lx, ly, s), 'paper', 1.6, true), solid(move([[-0.9, -1.4], [-1, -2.8], [0.2, -4.6], [1.2, -2.8], [0.9, -1.4]], lx, ly, s), 'paper', 1.4, true), '</g>'].join('');
  };
  return {
    ref: 'Acts 16:26-30',
    wide: draw(-130, 520, 216, 289, 158, 40, [196, 246, 150, 172], [[346, 122], [384, 110], [384, 264], [346, 246]], person(321, 238, 94) + sits(262, 242, 94, -1), [104, 270, 130], moon(44, 40, 14) + moon(100, 26, 1.7) + moon(16, 90, 1.7) + moon(130, 74, 1.7), [[134, 268], [162, 264], [186, 256], [204, 247]], 4),
    tall: draw(-150, 600, 470, 689, 176, 120, [194, 560, 206, 330], [[400, 324], [446, 304], [446, 594], [400, 560]], person(362, 542, 146) + sits(284, 552, 146, -1), [108, 640, 220], moon(76, 80, 24) + moon(150, 60, 2.6) + moon(30, 190, 2.6) + moon(130, 200, 2.6), [[156, 640], [182, 622], [200, 594], [208, 561]], 5.4),
  };
};

// ---------- Luke 18: far back in the wide court one man stands with his head down, and a short straight line goes from him to the temple ----------
const farBack = (): Opening => {
  const bowed = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-4.6, 0], [-4.2, -8], [-3.4, -14.6], [-0.8, -17.2], [2, -16.6], [3.8, -13.4], [4.2, -7], [4.8, 0], [0, 0.8]], x, y, s)) + head(x + 3 * s, y - 18.6 * s, 3 * s) + arm(x, y, h, [[1.6, -14], [5.8, -11], [3.4, -9.4]], 2.1); };
  const draw = (L: number, R: number, floor: number, bottom: number, temple: [number, number, number], folk: string, man: [number, number, number], way: P[], w: number) => {
    const [x, y, s] = temple; const put = (pts: P[]) => move(pts, x, y, s); const cx = x;
    const paving = [...Array.from({ length: 13 }, (_, i): P[] => { const u = (i - 6) / 6; return [[cx + u * (R - L) * 0.4, floor + 3], [cx + u * (R - L) * 1.1, bottom - 5]]; }), ...[0.14, 0.34, 0.62].map((v): P[] => [[L, floor + (bottom - floor) * v], [R, floor + (bottom - floor) * v]])];
    return [far('water', [[L, floor - 34 * s], [(L + R) / 2 - 60, floor - 52 * s], [R, floor - 30 * s]], floor + 6), slab([[L, floor + 1], [L, floor - 22 * s], [R, floor - 22 * s], [R, floor + 1]], 'shade', 1.6), far('glow', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom), strokes(paving, 1, 'wash ochre'), slab(put([[-62, 0], [-62, -96], [62, -96], [62, 0]]), 'paper', 2.1), slab(put([[-68, -94], [-68, -108], [68, -108], [68, -94]]), 'ochre', 1.9), slab(put([[-20, 0], [-20, -66], [20, -66], [20, 0]]), 'deeper', 2), ...[-52, -34, 27, 45].map((a) => slab(put([[a, 0], [a, -92], [a + 8, -92], [a + 8, 0]]), 'shade', 1.4)), slab(put([[-74, 8], [-74, 0], [74, 0], [74, 8]]), 'shade', 1.7), slab(put([[-84, 17], [-84, 8], [84, 8], [84, 17]]), 'shade', 1.7), folk, thread(way, { w, taper: 0.4 }), bowed(...man)].join('');
  };
  return {
    ref: 'Luke 18:13',
    wide: draw(-130, 520, 126, 289, [282, 134, 1], person(216, 168, 44) + person(236, 171, 45) + veiled(334, 170, 44) + person(312, 167, 43), [74, 274, 128], [[102, 268], [160, 232], [222, 194], [280, 152]], 4),
    tall: draw(-150, 600, 300, 689, [286, 314, 1.6], person(204, 372, 72) + person(236, 378, 74) + veiled(370, 374, 72) + person(336, 370, 71), [108, 650, 214], [[152, 632], [200, 548], [240, 460], [284, 344]], 5.4),
  };
};

// ---------- Mark 9: a father has his cloak round his son as they go to the others; the thread is its hem ----------
const cloaked = (): Opening => {
  const draw = (hills: P[], ground: P[], bottom: number, folk: string, father: [number, number, number], son: [number, number, number], more: string, w: number) => {
    const [x, y, h] = father; const [a, b, k] = son; const s = h / 24; const g = k / 24; const R = a + 6.2 * g; const low = y - 6.2 * s;
    const cape: P[] = [[x - 2, y - 17.6 * s], [x - 3.6 * s, y - 15.6 * s], [x - 5.2 * s, y - 10 * s], [x - 5.8 * s, low], [x - 2 * s, low + 0.7 * s], [x + 2 * s, low - 0.1 * s], [a, low + 0.8 * s], [R, low - 0.4 * s], [a + 5.2 * g, b - 12 * g], [a + 3.2 * g, b - 16.4 * g], [a - 1 * g, b - 17.6 * g], [x + 3.4 * s, y - 15.8 * s]];
    return [far('water', hills, bottom), far('glow', ground, bottom), more, folk, person(a, b, k), person(x, y, h), solid(cape, 'deep', 2.2, true), strokes([[[x - 1.6 * s, y - 13 * s], [x - 2.2 * s, low - s]], [[x + 1.8 * s, y - 11 * s], [x + 1.6 * s, low - 1.4 * s]], [[a + 1.4 * g, b - 12 * g], [a + 2 * g, low - s]]], 1.4), arm(x, y, h, [[2.4, -15], [((x + a) / 2 - x) / s + 1, (b - 14.6 * g - y) / s], [(a + 3.6 * g - x) / s, (b - 12.8 * g - y) / s]], 3), thread([[x - 5.8 * s, low], [x - 2 * s, low + 0.8 * s], [x + 2 * s, low], [a, low + 0.9 * s], [R, low - 0.3 * s]], { w: w * 1.2, taper: 0 }), head(a, b - 20.8 * g, 3 * g), head(x + 0.3 * s, y - 20.8 * s, 3 * s)].join('');
  };
  return {
    ref: 'Mark 9:17-24',
    wide: draw([[-130, 96], [-20, 74], [90, 88], [210, 64], [330, 82], [520, 62]], [[-130, 144], [60, 138], [240, 142], [520, 136]], 289, person(228, 170, 54) + person(250, 174, 56) + veiled(272, 171, 54) + person(294, 175, 57) + person(316, 171, 55) + person(338, 174, 56), [112, 278, 160], [164, 280, 112], tree(26, 170, 0.6, 5) + tufts([[290, 220], [350, 250], [220, 260], [-40, 200]], 0.9), 4),
    tall: draw([[-150, 200], [-20, 160], [100, 186], [230, 140], [360, 176], [600, 146]], [[-150, 290], [60, 282], [240, 290], [600, 278]], 689, person(206, 350, 94) + person(244, 358, 97) + veiled(284, 352, 94) + person(322, 360, 98) + person(360, 352, 95) + person(398, 358, 96), [160, 660, 276], [250, 664, 190], tree(56, 370, 1.1, 5) + tufts([[380, 460], [330, 560], [60, 480], [410, 640]], 1.5), 5.4),
  };
};

// ---------- Acts 2: a loaf goes from hand to hand in somebody's home; the thread is the hem of the tablecloth ----------
const together = (): Opening => {
  const loaf = (x: number, y: number, r: number) => solid(ring(x, y, r, r * 0.6, 14), 'ochre', 2, true) + strokes([-0.4, 0, 0.4].map((u): P[] => [[x + u * r - r * 0.1, y - r * 0.28], [x + u * r + r * 0.1, y + r * 0.1]]), 1.6);
  const cup = (x: number, y: number, s: number) => solid(move([[-6, -14], [6, -14], [4.6, 0], [-4.6, 0]], x, y, s), 'paper', 1.6);
  const draw = (L: number, R: number, floor: number, bottom: number, wall: string, table: [number, number, number, number, number], rear: [number, number, number][], give: [number, number], scarf: number[], front: string, things: string, w: number) => {
    const [cx, cy, a, b, d] = table; const [i, j] = give; const [p, q] = [rear[i], rear[j]]; const s = p[2] / 24; const mx = (p[0] + q[0]) / 2; const my = p[1] - 14.6 * s;
    const half = (k: number): P[] => Array.from({ length: 13 }, (_, n): P => { const t = Math.PI - (n / 12) * Math.PI; return [cx + Math.cos(t) * a, cy + Math.sin(t) * b + k + (k ? Math.sin(n * 2.1) * d * 0.06 : 0)]; });
    return [flat('glow', L, R, -140, floor + 3), field('ochre', [[L, floor], [(L + R) / 2, floor], [R, floor]], bottom), floorLine(floor), wall, ...rear.map(([x, y, h], n) => (scarf.includes(n) ? veiled : person)(x, y, h, n === i ? 0.4 : n === j ? -0.4 : n < rear.length / 2 ? 0.4 : -0.4)), shape('wash paper', [...half(0), ...half(d).reverse()], false), shape('wash water', [...half(0), ...half(d).reverse()], false), solid(ring(cx, cy, a, b, 28), 'paper', 2.1, true), strokes([2, 4, 6, 8, 10].map((n): P[] => [[half(0)[n][0], half(0)[n][1] + 4], [half(d)[n][0], half(d)[n][1] - 5]]), 1.2), ink([half(0)[0], half(d)[0]], 1.8), ink([half(0)[12], half(d)[12]], 1.8), thread(half(d), { w: w * 1.2, taper: 0 }),
      ink([[p[0] + 2.6 * s, p[1] - 14.6 * s], [p[0] + 4 * s, my + 1.4 * s], [mx - 1.6 * s, my + 0.8 * s]], { w: 1.4 * s, taper: 0.3 }), ink([[q[0] - 2.6 * s, q[1] - 14.6 * s], [q[0] - 4 * s, my + 1.4 * s], [mx + 1.6 * s, my + 0.8 * s]], { w: 1.4 * s, taper: 0.3 }), loaf(mx, my - 0.6 * s, 2.6 * s), things, front].join('');
  };
  const pane = (x: number, y: number, a: number) => slab(box(x, y, a, a * 1.1), 'day', 2) + slab([[x + a, y], [x + a, y - a * 1.1], [x + a * 1.4, y - a * 1.2], [x + a * 1.4, y + a * 0.12]], 'ochre', 1.8);
  return {
    ref: 'Acts 2:46',
    wide: draw(-130, 520, 176, 289, pane(24, 90, 44) + pane(322, 90, 44) + pane(-80, 90, 44) + pane(430, 90, 44), [195, 206, 150, 30, 38], [[46, 212, 114], [114, 212, 108], [172, 206, 111], [226, 205, 113], [280, 208, 106], [336, 214, 112]], [0, 1], [1, 4], back(98, 294, 104) + back(292, 294, 104), cup(120, 208, 0.9) + cup(276, 210, 0.9) + bowlAt(196, 216, 1), 4),
    tall: draw(-150, 600, 400, 689, pane(60, 196, 80) + pane(306, 196, 80) + pane(-120, 196, 80) + pane(470, 196, 80), [225, 460, 180, 54, 74], [[46, 466, 164], [140, 466, 155], [206, 452, 158], [270, 450, 161], [334, 456, 153], [400, 470, 162]], [0, 1], [1, 4], back(110, 676, 190) + back(338, 676, 190), cup(130, 470, 1.5) + cup(322, 472, 1.5) + bowlAt(226, 482, 1.7), 5.4),
  };
};
const bowlAt = (x: number, y: number, s: number) => solid(move([[-15, -9], [15, -9], [10, 0], [-10, 0]], x, y, s), 'ochre', 1.7, true);

// ---------- Matthew 7: one house on rock and one on sand, on one line, in calm weather; what comes later is for the lesson ----------
const twoHouses = (): Opening => {
  const house = (x: number, y: number, s: number) => slab(box(x - 38 * s, y, 76 * s, 62 * s), 'ochre', 2) + slab(box(x - 43 * s, y - 60 * s, 86 * s, 9 * s), 'paper', 1.8) + slab(box(x - 10 * s, y, 21 * s, 38 * s), 'deeper', 1.7) + slab(box(x - 31 * s, y - 24 * s, 13 * s, 15 * s), 'deeper', 1.4) + slab(box(x + 19 * s, y - 24 * s, 13 * s, 15 * s), 'deeper', 1.4);
  const draw = (L: number, R: number, sea: number, shore: P[], bottom: number, low: string, sand: P[], rock: P[], edge: P[], cracks: P[][], dots: [number, number, number, number, number], one: [number, number, number], two: [number, number, number], birds: string, w: number) => [low, birds, far('water', [[L, sea], [(L + R) / 2, sea + 0.6], [R, sea]], bottom), strokes(Array.from({ length: 9 }, (_, i): P[] => { const x = L + ((i + rnd(i)) * (R - L)) / 9; const y = sea + 8 + rnd(i + 4) * (shore[0][1] - sea - 16); return [[x, y], [x + 12, y - 1.6], [x + 26, y]]; }), 1.2, 'depth'), shape('wash paper', [...sand, [R, bottom - 5], [L, bottom - 5]], false), field('glow', sand, bottom, 5), strokes(Array.from({ length: 34 }, (_, i): P[] => { const [x0, x1, y0, y1] = dots; const x = x0 + rnd(i + 11) * (x1 - x0); const y = y0 + rnd(i + 60) * (y1 - y0); return [[x, y], [x + 2.6, y + 0.4]]; }), dots[4]), shape('wash paper', [...rock, [R, bottom - 3], [rock[0][0], bottom - 3]], false), field('shade', rock, bottom + 3, 5), ink(rock, 2.2), strokes(cracks, 1.6), house(...one), house(...two), thread(edge, { w, taper: 0.2 })].join('');
  const gull = (x: number, y: number, s: number) => ink(move([[-9, -3], [-4, -6], [0, 0], [4, -6], [9, -3]], x, y, s), 1.6);
  return {
    ref: 'Matthew 7:24-27',
    wide: draw(-130, 520, 132, [[-130, 190], [520, 190]], 289, sun(196, 56, 22), [[-130, 214], [0, 208], [100, 206], [200, 210], [240, 214], [520, 214]], [[212, 289], [216, 236], [236, 206], [252, 190], [270, 184], [372, 182], [410, 190], [450, 200], [520, 197]], [[-130, 214], [0, 208], [100, 206], [190, 210], [214, 226], [236, 206], [252, 190], [270, 184], [372, 182], [410, 190], [450, 200], [520, 197]], [[[250, 214], [262, 240]], [[300, 206], [292, 230], [304, 252]], [[350, 204], [358, 226]], [[262, 262], [290, 266]], [[336, 250], [372, 244]], [[420, 220], [430, 250]]], [-120, 200, 222, 278, 1.8], [98, 206, 1], [320, 183, 1], gull(120, 48, 1) + gull(150, 66, 0.7) + gull(284, 40, 0.9), 4),
    tall: draw(-150, 600, 330, [[-150, 440], [600, 440]], 689, sun(226, 170, 40), [[-150, 500], [0, 490], [110, 486], [200, 492], [250, 500], [600, 500]], [[226, 689], [230, 560], [246, 500], [262, 450], [282, 432], [400, 428], [450, 444], [500, 460], [600, 453]], [[-150, 500], [0, 490], [110, 486], [206, 494], [230, 520], [246, 500], [262, 450], [282, 432], [400, 428], [450, 444], [500, 460], [600, 453]], [[[280, 500], [300, 560]], [[340, 470], [326, 530], [346, 590]], [[402, 480], [416, 530]], [[280, 620], [330, 628]], [[370, 620], [420, 606]]], [-140, 214, 520, 670, 2.6], [112, 486, 1.45], [344, 430, 1.45], gull(130, 140, 1.6) + gull(80, 180, 1.2) + gull(340, 120, 1.5), 5.4),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'seeking/06-what-it-means-to-believe': setsOut,
  'seeking/11-what-is-sin': hidden,
  'seeking/12-grace': farOff,
  'seeking/13-counting-the-cost': counts,
  'seeking/19-when-family-does-not-understand': takenIn,
  'seeking/21-how-do-i-become-a-christian': jailer,
  'seeking/30-what-is-repentance': stoodUp,
  'seeking/46-what-does-born-again-mean': byNight,
  'seeking/50-praying-before-believing': farBack,
  'seeking/57-too-bad-to-be-forgiven': homeAgain,
  'seeking/59-believing-with-questions': cloaked,
  'seeking/61-must-i-go-to-church': together,
  'seeking/62-grace-and-continuing-in-sin': outside,
  'seeking/66-why-not-just-forgive': debt,
  'seeking/71-will-life-get-better': twoHouses,
};
/** The pictures of the unit "invitation", by lesson id. */
export const GUESTS = slimmed(DRAWN);

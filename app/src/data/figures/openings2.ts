// The opening pictures from Joseph to Ruth. The rules are at the top of openings.ts.
import { at, curve, dot, ink as penInk, nib, stitches, thread as penThread, wash, type P } from './pen.ts';
import { house, lamb, star, tent } from './motifs.ts';
import { arm, blot, corner, crowd, field, head, move, n1, person, rnd, shape, strokes, type Opening } from './openings-kit.ts';

// A long line needs fewer points than a short one. This keeps the pages small.
const span = (pts: P[]) => pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);
const ink = (pts: P[], o: NonNullable<Parameters<typeof penInk>[1]> = {}) => penInk(pts, { step: span(pts) > 150 ? 8 : 4, ...(typeof o === 'number' ? { w: o } : o) });
const thread: typeof penThread = (pts, o = {}) => penThread(pts, { step: span(pts) > 260 ? 6 : 3, ...o });
const turn = (pts: P[], deg: number): P[] => { const a = (deg * Math.PI) / 180; return pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]); };
const ring = (x: number, y: number, rx: number, ry: number, n = 12): P[] => Array.from({ length: n }, (_, i): P => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry]);
/** Straight edges with sharp corners, as one closed pen line. */
const edges = (pts: P[], w: number) => ink([...pts, pts[0]].flatMap(([x, y]) => corner(x, y)), { w, step: 9, taper: 0.1 });

/** An open pen line with sharp corners. */
const line = (pts: P[], w: number) => ink(pts.flatMap(([x, y]) => corner(x, y)), { w, step: 9, taper: 0.1 });
const moon = (x: number, y: number, r: number) => `<g class="salt">${shape('wash paper', ring(x, y, r, r))}</g>`;

// ---------- Joseph: an empty pit, his coat left at the top, and the rope that will take him to Egypt ----------
const pit = (): Opening => {
  /** The coat, thrown down in a heap with one sleeve out. (x, y) is on the ground. */
  const coat = (x: number, y: number, s: number) => {
    const top = curve([[-50, 0], [-49, -7], [-38, -11], [-29, -20], [-14, -25], [-2, -20], [8, -26], [22, -22], [31, -12], [46, -9.6], [62, -11], [66, -5], [63, 1]], false, 3);
    const o = [...top, ...curve([[63, 1], [44, 1.6], [20, 2], [-20, 2.4], [-50, 0]], false, 5).slice(1)];
    const over = (a: number) => (top.find((q) => q[0] >= a) ?? top[top.length - 1])[1] + 0.7;
    const band = (a: number, lean: number, cls: 'deep' | 'ochre' | 'deeper') => shape(`wash ${cls}`, move([[a, 1.2], [a + lean * 0.4 - 1, over(a + lean) * 0.5], [a + lean, over(a + lean)], [a + lean + 5, over(a + lean + 5)], [a + lean * 0.4 + 4.4, over(a + lean + 5) * 0.5], [a + 5, 1.2]], x, y, s), false);
    const folds: P[][] = [[[-29, -19], [-24, -10], [-28, -2]], [[-2, -20], [-5, -11], [0, -3]], [[8, -25], [13, -14], [11, -6]], [[31, -12], [26, -7], [28, 0]], [[60, -10.6], [58, -5], [60, 0.6]]];
    return shape('wash paper', move(o, x, y, s), false) + ([[-44, 4, 'ochre'], [-34, 7, 'deeper'], [-22, 5, 'ochre'], [-11, 2, 'deeper'], [1, 4, 'ochre'], [12, 1, 'deeper'], [22, -2, 'ochre'], [34, 2, 'deeper'], [43, 2, 'ochre'], [51, 2, 'deeper']] as const).map(([a, lean, c]) => band(a, lean, c)).join('') + strokes(folds.map((l) => move(l, x, y, s)), 1.3) + ink(move(o.filter((_, i) => i % 3 === 0), x, y, s), { w: 1.7, closed: true });
  };
  const draw = (land: P[], bottom: number, x: number, top: number, neck: number, wide: number, floor: number, rope: P[], man: number, art: string, w: number) => {
    const d = floor - top;
    const hole: P[] = [[x - neck * 1.15, top], [x - neck, top + d * 0.12], [x - neck * 1.05, top + d * 0.3], [x - wide * 0.8, top + d * 0.48], [x - wide, top + d * 0.72], [x - wide * 0.86, floor - 6], [x - wide * 0.3, floor + 3], [x + wide * 0.4, floor], [x + wide * 0.9, floor - 7], [x + wide * 1.02, top + d * 0.7], [x + wide * 0.76, top + d * 0.46], [x + neck * 1.1, top + d * 0.3], [x + neck, top + d * 0.12], [x + neck * 1.2, top]];
    const walls = curve(hole, false, 5);
    const chips = Array.from({ length: 9 }, (_, i): P[] => { const a = x + (i % 2 ? 1 : -1) * (wide + 14 + rnd(i) * wide); const b = top + d * (0.2 + rnd(i + 30) * 0.75); return [[a, b], [a + 6, b - 2], [a + 13, b + 1]]; });
    return [field('ochre', land, bottom, 4), shape('wash shade', walls, false), ink(land.slice(0, land.length / 2), 1.9), ink(land.slice(land.length / 2), 1.9), ink(hole, 1.9), strokes(chips, 1.2), art, person(x - 4, floor - 1, man), arm(x - 4, floor - 1, man, [[2, -15], [4.6, -19], [4.4, -25]]), thread(rope, { w, taper: 0.1 })].join('');
  };
  return {
    ref: 'Genesis 37:23-28',
    wide: draw([[-130, 66], [-40, 70], [60, 66], [150, 68], [196, 70], [234, 70], [280, 66], [360, 70], [440, 66], [520, 68]], 290, 215, 70, 17, 58, 268, [[520, 62], [420, 61], [330, 63], [250, 62], [226, 66], [217, 82], [216, 140], [219, 190], [216, 231]], 36, coat(104, 68, 0.92), 3.8),
    tall: draw([[-150, 150], [-40, 156], [80, 150], [190, 154], [252, 156], [306, 156], [360, 150], [440, 156], [520, 150], [600, 152]], 690, 279, 156, 26, 92, 650, [[600, 142], [470, 144], [380, 141], [320, 142], [290, 150], [281, 180], [280, 320], [285, 460], [284, 592]], 58, coat(118, 153, 1.44), 5),
  };
};

// ---------- Leah and Rachel: the thread is a rope, and each sister pulls ----------
const sisters = (): Opening => {
  const pull = (x: number, y: number, h: number, dir: 1 | -1, rope: P) => {
    const s = h / 24;
    const sh: P = [x - dir * 3 * s, y - 15 * s];
    return shape('ink', move([[-3, 0], [-6.6, -8], [-8, -15], [-5.4, -17.8], [-2, -15.6], [0.6, -8], [5.6, 0], [1, 0.8]], x, y, dir * s, s), true, 2) + head(x - dir * 6.6 * s, y - 21 * s, 3 * s) + ink([sh, [(sh[0] + rope[0]) / 2, (sh[1] + rope[1]) / 2 + 1.5 * s], rope], 2 * Math.sqrt(s));
  };
  const jacob = (x: number, y: number, h: number) => person(x, y, h) + arm(x, y, h, [[2, -14.4], [5.6, -12.8], [8, -14]], 1.8) + arm(x, y, h, [[8.4, 0.4], [7.8, -22]], 1.3);
  return {
    ref: 'Genesis 29:30-35; 30:1-8',
    wide: [
      field('ochre', [[-130, 236], [-20, 232], [90, 238], [195, 246], [300, 238], [410, 232], [520, 236]], 288, 5), ink([[-130, 236], [-20, 232], [90, 238], [195, 246], [300, 238], [410, 232], [520, 236]], 1.8),
      at(24, 130, tent(), 0.5), at(362, 128, tent(), 0.5), ink([[-130, 132], [-20, 128], [100, 133], [190, 130], [300, 133], [400, 128], [520, 131]], 1.1),
      pull(118, 246, 66, 1, [140, 205]), pull(272, 246, 66, -1, [250, 205]),
      thread([[60, 270], [84, 274], [116, 268], [136, 250], [142, 226], ...corner(142, 204), [196, 206.5], ...corner(248, 204), [248, 226], [256, 250], [276, 268], [310, 274], [334, 268]], { w: 4, taper: 0.4 }),
      person(76, 248, 36), person(54, 250, 31), person(34, 249, 27), person(16, 250, 20), jacob(346, 247, 80),
    ].join(''),
    tall: [
      field('ochre', [[-150, 660], [-20, 604], [100, 544], [220, 470], [330, 390], [450, 300], [600, 210]], 690, 5), ink([[-150, 660], [-20, 604], [100, 544], [220, 470], [330, 390], [450, 300], [600, 210]], 2.1),
      at(70, 210, tent(), 0.9), at(128, 200, tent(), 0.7), ink([[-150, 214], [0, 208], [150, 202], [300, 178], [450, 170], [600, 150]], 1.4),
      pull(150, 536, 96, 1, [186, 468]), pull(312, 424, 96, -1, [282, 366]),
      thread([[92, 646], [132, 640], [172, 606], [194, 560], [192, 510], ...corner(187, 467), [236, 420], ...corner(281, 366), [276, 404], [290, 452], [330, 470], [376, 450]], { w: 5.4, taper: 0.4 }),
      person(100, 570, 54), person(74, 590, 46), person(48, 606, 40), person(26, 620, 30), jacob(394, 366, 114),
    ].join(''),
  };
};

// ---------- Out of Egypt: a dry road through the sea, and a people walking along it ----------
const sea = (): Opening => {
  const night = ([L, R, top]: [number, number, number], foot: number, stars: P[], k: number) => field('deep', [[L, top], [R, top]], foot, 6) + stars.map(([a, b]) => star(a, b, k)).join('');
  const draw = (sky: string, hills: P[], shore: P[], mid: P[], near: number, far: number, wall: number, bottom: number, waves: number, count: number, tallest: number, w: number, box: [number, number, number]) => {
    const line = curve(mid, false, 6);
    const side = (dir: 1 | -1, more: number): P[] => line.map(([x, y], i) => { const t = 1 - i / (line.length - 1); const k = (far + (near - far) * t ** 1.5) * dir; return [x + k * (1 + more * 0.9), y - more * wall * (0.12 + 0.88 * t)]; });
    const band = (dir: 1 | -1) => shape('wash deeper', [...side(dir, 0), ...side(dir, 1).reverse()], false) + `<path class="ink" d="${nib(side(dir, 0).filter((_, i) => i % 5 === 0), { w: 1.6, step: 9 })}${nib(side(dir, 1).filter((_, i) => i % 5 === 0), { w: 1.9, step: 9 })}"/>`;
    const falls = [1, -1].flatMap((dir) => side(dir as 1, 0.12).flatMap((p, i): P[][] => (i % 4 ? [] : [[p, side(dir as 1, 0.8)[i]]])));
    const people = Array.from({ length: count }, (_, i): [number, number, number] => { const t = (i + 0.4) / count; const u = 1 - (1 - t) ** 1.45; const q = Math.min(line.length - 1, Math.floor(u * (line.length - 6))); const f = 1 - q / line.length; const h = tallest * (0.2 + 0.8 * f ** 1.5) * (0.8 + rnd(i) * 0.3); return [line[q][0] + (rnd(i + 70) * (f > 0.45 ? 0.8 : 1) - (f > 0.45 ? 0.12 : 0.5)) * (far + (near - far) * f ** 1.5), line[q][1] + (rnd(i + 140) - 0.5) * 3, h]; }).filter((p) => p[1] < bottom - 8).sort((a, b) => a[1] - b[1]);
    const [x0, x1, y0] = box;
    // The page starts again under a hand-cut edge.
    const page = field('paper', [[x0 - 40, bottom - 3], [x0 * 0.4, bottom + 2], [(x0 + x1) / 2, bottom - 2], [x1 * 0.8, bottom + 3], [x1 + 60, bottom - 2]], bottom + 160);
    const edge = (x: number, y: number) => Math.min(...line.map((p) => Math.hypot(p[0] - x, p[1] - y)));
    const ripples = Array.from({ length: waves }, (_, i): P[] => { const x = x0 + rnd(i * 3) * (x1 - x0); const y = y0 + rnd(i * 3 + 1) * (bottom - 20 - y0); const l = 16 + 26 * ((y - y0) / (bottom - y0)); return edge(x + l / 2, y) < near * 2.3 + wall * 0.7 ? [] : [[x, y], [x + l * 0.3, y - 2.6], [x + l * 0.62, y + 0.6], [x + l, y - 1.6]]; }).filter((s) => s.length);
    const beyond = shape('wash ochre', [...curve(hills, false, 8), ...curve(shore, false, 8).reverse()], false) + ink(hills, 1.5) + ink(shore, 1.8);
    return [sky, field('water', shore, bottom, 5), shape('wash paper', [...side(-1, 0), ...side(1, 0).reverse()], false), band(-1), band(1), strokes(falls, 1.1, 'depth'), strokes(ripples, 1.3, 'depth'), beyond, thread([...mid, ...mid.slice(-1).flatMap(([x, y]): P[] => [[x + near * 0.7, y - near * 0.42], [x + near * 2.4, y - near * 0.62]])], { w, taper: 0.55 }), page, crowd(people)].join('');
  };
  return {
    ref: 'Exodus 14:20-24, 29',
    wide: draw(night([-130, 520, -60], 100, [[30, 28], [84, 12], [142, 38], [196, 16], [250, 30], [318, 14], [368, 26], [-50, 20], [-100, 40], [440, 20], [490, 34]], 2.8), [[-130, 70], [-20, 58], [90, 68], [200, 54], [310, 44], [420, 50], [520, 44]],
      [[-130, 96], [-20, 88], [90, 92], [200, 84], [300, 86], [400, 80], [520, 88]], [[52, 336], [112, 272], [178, 234], [232, 204], [242, 174], [222, 148], [230, 118], [258, 86]], 46, 5, 30, 290, 40, 74, 24, 4, [-125, 480, 100]),
    tall: draw(night([-150, 600, -130], 230, [[40, 60], [110, 120], [176, 40], [240, 104], [312, 52], [392, 96], [420, 24], [60, 140], [-60, 80], [-110, 140], [500, 60], [550, 100], [330, 116]], 4.4), [[-150, 196], [-20, 176], [100, 190], [220, 166], [340, 146], [450, 156], [600, 140]],
      [[-150, 226], [-20, 214], [100, 220], [220, 208], [340, 212], [450, 202], [600, 214]], [[84, 780], [160, 652], [242, 568], [310, 500], [318, 430], [262, 370], [222, 316], [250, 262], [302, 210]], 74, 7, 54, 690, 48, 88, 34, 5.4, [-145, 560, 240]),
  };
};

// ---------- Moses: a bush on fire that does not burn away, and two empty sandals ----------
const bush = (): Opening => {
  const sandal = (x: number, y: number, s: number, deg: number) => {
    const put = (pts: P[]) => move(turn(pts, deg), x, y, s);
    const sole = put([[-20, 0], [-17, -6], [-6, -6.6], [6, -8.6], [17, -7], [21, 0], [15, 6.4], [3, 6], [-8, 5.4], [-17, 5.6]]);
    const straps: P[][] = [[[14, -0.6], [6, -6], [-3, -7.6]], [[14, -0.6], [6, 4], [-3, 6]], [[-3, -7.6], [1, -1], [-3, 6]], [[-3, -7.6], [-14, -9], [-23, -4], [-23, 4], [-14, 7.6], [-3, 6]]];
    return wash('ochre', sole) + ink(sole, { w: 1.8, closed: true }) + straps.map((l) => ink(put(l), 2.1)).join('');
  };
  const plant = (x: number, y: number, s: number) => {
    const limbs: P[][] = [[[0, 0], [-1, -20], [3, -44], [-2, -72]], [[-1, -10], [-14, -28], [-34, -42], [-42, -62]], [[0, -16], [16, -30], [30, -50], [44, -58]], [[2, -36], [14, -54], [20, -78]], [[0, -26], [-14, -48], [-20, -80]], [[-20, -33], [-36, -34], [-48, -44]], [[18, -33], [36, -36], [50, -40]]];
    const leaves = limbs.flatMap((l) => curve(l, false, 9).slice(2)).map(([a, b], i): P => [a + (rnd(i) - 0.5) * 9, b + (rnd(i + 50) - 0.5) * 9]);
    return strokes(limbs.map((l) => move(l, x, y, s)), 2.2 * Math.sqrt(s)) + leaves.map(([a, b], i) => { const p = move(turn([[-4, 0], [0, -2.4], [4.4, 0], [0, 2.4]], rnd(i + 9) * 180).map(([u, v]): P => [u + a, v + b]), x, y, s); return shape(i % 3 ? 'wash deeper' : 'ink', p, true, 4); }).join('');
  };
  const flame: P[] = [[-16, 3], [-44, -4], [-62, -28], [-60, -56], [-72, -84], [-52, -74], [-46, -88], [-54, -122], [-32, -106], [-22, -116], [-20, -142], [-4, -166], [-4, -138], [8, -118], [20, -120], [32, -146], [34, -116], [44, -92], [54, -92], [70, -112], [64, -76], [72, -44], [58, -10], [16, 3]];
  const hides = (x: number, y: number, h: number) => person(x, y, h, -1.4) + arm(x, y, h, [[1.6, -14.6], [5.4, -17], [2, -21.6]], 2.4);
  return {
    ref: 'Exodus 3:1-6',
    wide: [
      ink([[-130, 176], [-20, 182], [80, 176], [180, 182], [300, 176], [400, 182], [520, 176]], 1.4), at(38, 178, lamb(), 0.42), at(66, 181, lamb(), 0.36), at(16, 182, lamb(), 0.34),
      shape('wash glow', move(flame, 277, 248, 1.16)), plant(272, 240, 1.3),
      thread([[-130, 262], [-20, 266], [60, 254], [130, 246], [200, 250], [240, 246], ...move(flame, 272, 242, 1.16), [330, 246], [420, 242], [520, 244]], { w: 4, taper: 0.1 }),
      hides(150, 243, 40), sandal(66, 278, 0.98, -14), sandal(112, 282, 0.98, 6),
    ].join(''),
    tall: [
      ink([[-150, 400], [-20, 408], [90, 398], [220, 408], [340, 400], [460, 408], [600, 400]], 1.7), at(52, 402, lamb(), 0.72), at(96, 408, lamb(), 0.6), at(20, 408, lamb(), 0.56),
      shape('wash glow', move(flame, 276, 494, 2, 2.3)), plant(268, 478, 2.3),
      thread([[-150, 560], [-20, 570], [70, 548], [140, 512], [200, 494], ...move(flame, 268, 482, 2, 2.3), [350, 490], [450, 480], [600, 484]], { w: 5.4, taper: 0.1 }),
      hides(104, 530, 66), sandal(148, 640, 1.9, -14), sandal(240, 652, 1.9, 6),
    ].join(''),
  };
};

// ---------- Passover: night, a lit doorway, and the thread on the lintel and the two posts ----------
const doorway = (): Opening => {
  const draw = (box: [number, number, number], bottom: number, wall: [number, number, number], door: [number, number, number, number], far: [number, number, number][], sky: string, inside: string, w: number) => {
    const [L, R, top] = box;
    const [wx, wy, wr] = wall;
    const [dx, dy, dw, foot] = door;
    const mark = (x: number, y: number, s: number) => shape('wash shade', [[x, y], [x + 1, y - 22 * s], [x + 30 * s, y - 23 * s], [x + 30 * s, y]], false) + edges([[x, y], [x + 1, y - 22 * s], [x + 30 * s, y - 23 * s], [x + 30 * s, y]], 1.3) + shape('wash glow', [[x + 11 * s, y], [x + 11 * s, y - 13 * s], [x + 19 * s, y - 13 * s], [x + 19 * s, y]], false) + `<path class="thread" d="${nib([[x + 10 * s, y - 1], [x + 10 * s, y - 13 * s]], { w: 2.4 * s })}${nib([[x + 20 * s, y - 1], [x + 20 * s, y - 13 * s]], { w: 2.4 * s })}${nib([[x + 8 * s, y - 14.6 * s], [x + 22 * s, y - 15 * s]], { w: 2.6 * s })}"/>`;
    const bricks = Array.from({ length: 16 }, (_, i): P[] => { const x = wx + 16 + rnd(i) * (wr - wx - 40); const y = wy + 24 + rnd(i + 60) * (foot - wy - 40); return x > dx - w * 3.4 && x < dx + dw + w * 2 ? [] : [[x, y], [x + 11, y - 0.6], [x + 20, y + 0.3]]; }).filter((b) => b.length);
    return [field('deep', [[L, top], [R, top]], bottom, 6), sky, field('paper', [[L, foot - 2], [wx, foot + 1], [dx, foot + 2], [R, foot]], bottom + 6, 6), ink([[L, foot - 2], [wx, foot + 1], [dx, foot + 2], [R, foot]], 1.7),
      ...far.map((f) => mark(...f)),
      shape('wash shade', [[wx, foot + 1], [wx + 2, wy], [wr, wy - 4], [wr, foot + 1]], false), ink([...corner(wx, foot + 1), ...corner(wx + 2, wy), [wr, wy - 4]], { w: 2.2, step: 8 }), ink([[wx - 6, wy], [(wx + wr) / 2, wy - 5], [wr, wy - 7]], 2.4), strokes(bricks, 1.2),
      shape('wash glow', [[dx, foot], [dx, dy], [dx + dw, dy - 1], [dx + dw, foot]], false), inside, ink([[dx, foot], [dx + 0.6, dy]], 1.6), ink([[dx + dw, foot], [dx + dw - 0.4, dy]], 1.6), ink([[dx, dy], [dx + dw, dy - 1]], 1.6),
      thread([[dx - w * 0.72, foot - 6], [dx - w * 0.6, (dy + foot) / 2], [dx - w * 0.8, dy + 2]], { w, taper: 0.25, step: 9 }), thread([[dx + dw + w * 0.7, foot - 4], [dx + dw + w * 0.82, (dy + foot) / 2], [dx + dw + w * 0.6, dy + 4]], { w, taper: 0.25, step: 9 }), thread([[dx - w * 1.7, dy - w * 0.9], [dx + dw * 0.5, dy - w * 1.15], [dx + dw + w * 1.8, dy - w * 0.95]], { w: w * 1.12, taper: 0.25, step: 9 })].join('');
  };
  /** The room: a floor that runs back from the door, the meal on it, and the family behind the meal. */
  const room = (dx: number, dw: number, foot: number, k: number) => {
    const back = foot - 25 * k;
    const [cx, cy] = [dx + dw * 0.5, foot - 12 * k];
    const dish = ring(cx, cy, 30 * k, 6.6 * k, 14);
    const loaf = (a: number, b: number) => { const o = ring(cx + a * k, cy + b * k, 6.4 * k, 2.5 * k, 8); return shape('wash ochre', o) + ink(o, { w: 1.2, closed: true }); };
    return shape('wash ochre', [[dx, foot], [dx + 9 * k, back], [dx + dw - 9 * k, back], [dx + dw, foot]], false) + ink([[dx + 9 * k, back], [dx + dw - 9 * k, back]], 1.2)
      + staff(dx + 25 * k, back + 2 * k, 62 * k, -1) + person(dx + 44 * k, back + 3 * k, 33 * k) + person(dx + 62 * k, back + 2 * k, 55 * k) + person(dx + 80 * k, back + 3 * k, 41 * k) + staff(dx + 101 * k, back + 2 * k, 58 * k, 1)
      + shape('wash paper', dish) + ink(dish, { w: 1.6, closed: true }) + loaf(-15, 1) + loaf(15, 1.2) + loaf(0, -1.6) + strokes(([[[-7, 3], [-2, 1.4]], [[-3, 4.4], [2, 2.4]], [[3, 4], [7, 2]]] as P[][]).map((l) => move(l, cx, cy, k)), 1.3, 'depth');
  };
  const staff = (x: number, y: number, h: number, side: 1 | -1) => person(x, y, h) + arm(x, y, h, [[side * 6.4, 0], [side * 6.8, -23]], 1.4) + arm(x, y, h, [[side * 2, -14], [side * 6.6, -12.6]], 1.8);
  return {
    ref: 'Exodus 12:7-13, 22-23',
    wide: draw([-130, 520, -60], 290, [128, 66, 520], [190, 138, 126, 262], [[74, 261, 0.95], [28, 260, 0.9], [-18, 261, 0.95], [-70, 260, 0.9], [-120, 260, 0.9]],
      moon(62, 62, 23) + ([[24, 26], [110, 30], [104, 112], [22, 124], [158, 22], [226, 40], [290, 18], [354, 38], [60, 160], [-40, 60], [-90, 120], [430, 24], [480, 44]] as P[]).map(([a, b]) => star(a, b, 2.8)).join(''), room(190, 126, 262, 1), 8.4),
    tall: draw([-150, 600, -130], 690, [112, 236, 600], [174, 392, 206, 636], [[58, 635, 1.45], [-12, 634, 1.5], [-80, 634, 1.4], [-146, 634, 1.4]],
      moon(112, 112, 40) + ([[44, 40], [190, 50], [250, 130], [320, 60], [404, 120], [40, 190], [60, 300], [24, 420], [78, 480], [400, 30], [210, 196], [-60, 90], [-100, 240], [500, 80], [560, 160]] as P[]).map(([a, b]) => star(a, b, 4.6)).join(''), room(174, 206, 636, 1.63), 13),
  };
};

// ---------- The golden calf: two broken tablets, and the thread is the break ----------
const tablets = (): Opening => {
  const jag: P[] = [[-45, -6], [-30, 7], [-12, -9], [6, 8], [24, -6], [45, 5]];
  const slab = (x: number, y: number, s: number, deg: number, gap: P, tilt: number) => {
    const upper = move(turn([...Array.from({ length: 11 }, (_, i): P => { const a = Math.PI * (1 + i / 10); return [Math.cos(a) * 45, -40 + Math.sin(a) * 31]; }), ...[...jag].reverse()], deg), x, y, s);
    const lower = move(turn(jag.concat([[46, 60], [-44, 62]]), deg + tilt), x + gap[0] * s, y + gap[1] * s, s);
    const words = (dx: number, dy: number, d: number, rows: number[]) => strokes(rows.flatMap((r, k) => Array.from({ length: 6 }, (_, i): P[] => { const a = -31 + i * 11 + rnd(k * 9 + i) * 3; const l = 4 + rnd(k * 7 + i) * 4; const v = rnd(k * 5 + i * 3) > 0.5; return move(turn(v ? [[a, r - 4], [a + 1.4, r + 3]] : [[a, r], [a + l, r - 1]], d), x + dx * s, y + dy * s, s); })), 1.4);
    return [upper, lower].map((p) => shape('wash shade', move(p, 4.5 * s, 5 * s), false) + shape('wash paper', p, false) + edges(p, 2)).join('') + words(0, 0, deg, [-52, -39, -26]) + words(gap[0], gap[1], deg + tilt, [22, 35, 48]);
  };
  const crack = (x: number, y: number, s: number, deg: number, gap: P) => move(turn(jag, deg), x + gap[0] * 0.5 * s, y + gap[1] * 0.5 * s, s);
  const calf = (x: number, y: number, s: number) => {
    const body = move([[-24, -14], [-24, -23], [-16, -27], [-2, -26], [8, -27], [14, -33], [20, -35], [26, -32], [32, -25], [31, -21], [25, -21], [19, -18], [15, -11], [4, -10], [-10, -10], [-19, -9]], x, y, s);
    const legs = [[-21, 0], [-14, 1], [6, 1], [13, 0]].map(([a, b]) => { const p = move([[a - 2.6, -14], [a - 2, b], [a + 2, b], [a + 3, -14]], x, y, s); return shape('wash ochre', p, false) + ink([p[0], p[1], p[1], p[2], p[2], p[3]].map(([u, v], i): P => [u + (i % 2) * 0.01, v]), 1.4); }).join('');
    return legs + wash('ochre', body, true, [0, 0]) + ink(body, { w: 1.6, closed: true }) + strokes(([[[17, -33], [13, -37], [15, -41]], [[22, -34.6], [23, -39], [27, -40]], [[-24, -21], [-29, -14], [-27, -8]]] as P[][]).map((l) => move(l, x, y, s)), 1.7);
  };
  const dancers = (x: number, y: number, r: number, h: number) => ring(x, y, r, r * 0.34, 10).map(([a, b], i) => person(a, b, h, i % 2 ? 1.6 : -1.6) + arm(a, b, h, [[-8, -23], [-3, -15], [3, -15], [8.6, -23]], 1.8)).join('');
  return {
    ref: 'Exodus 32:15-19',
    wide: [
      shape('wash shade', [[-130, -60], [40, -60], [66, 0], [58, 40], [92, 88], [84, 112], [-130, 116]], true, 8), ink([[40, -60], [66, 0], [58, 40], [92, 88], [130, 108], [230, 104], [330, 110], [430, 104], [520, 108]], 1.6),
      dancers(306, 132, 56, 17), calf(306, 134, 0.95),
      slab(124, 196, 0.98, -16, [7, 15], 7), slab(262, 212, 0.86, 21, [-3, 16], -6),
      thread([[300, 140], [270, 152], [318, 162], [358, 180], [334, 206], ...crack(262, 212, 0.86, 21, [-3, 16]).reverse(), ...crack(124, 196, 0.98, -16, [7, 15]).reverse(), [40, 232], [-30, 246], [-130, 240]], { w: 3.8, taper: 0.4, step: 3 }),
    ].join(''),
    tall: [
      shape('wash shade', [[-150, -140], [90, -140], [130, 0], [110, 90], [176, 190], [160, 232], [-150, 240]], true, 10), ink([[90, -140], [130, 0], [110, 90], [176, 190], [236, 226], [330, 220], [450, 228], [600, 220]], 1.9),
      dancers(330, 262, 82, 26), calf(330, 266, 1.45),
      slab(148, 412, 1.44, -14, [7, 15], 7), slab(292, 560, 1.36, 19, [-3, 16], -6),
      thread([[318, 276], [272, 306], [330, 340], [330, 392], [262, 402], ...crack(148, 412, 1.44, -14, [7, 15]).reverse(), [40, 452], [24, 510], [70, 556], [160, 552], ...crack(292, 560, 1.36, 19, [-3, 16]), [400, 602], [470, 606], [600, 600]], { w: 5.2, taper: 0.4, step: 3 }),
    ].join(''),
  };
};

// ---------- Feasts: a shelter of branches under a full moon, tied together by the thread ----------
const booth = (): Opening => {
  /** A palm branch that springs from (x, y) and droops to one side. */
  const frond = (x: number, y: number, l: number, dir: 1 | -1, lift: number) => {
    const spine = curve([[0, 0], [l * 0.35, -l * lift], [l * 0.72, -l * lift * 0.7], [l, l * 0.16]], false, l / 11);
    const put = (pts: P[]): P[] => pts.map(([a, b]) => [x + a * dir, y + b]);
    return strokes([put(spine.filter((_, i) => i % 3 === 0)), ...spine.slice(2, -1).filter((_, i) => i % 5 !== 4).flatMap(([a, b], i): P[][] => { const k = l * 0.24 * (1 - Math.abs(i / spine.length - 0.4) * 0.9); return [put([[a, b], [a + k * 0.75, b - k * 0.6]]), put([[a, b], [a + k * 0.45, b + k * 0.9]])]; })], 1.5);
  };
  const draw = (box: [number, number, number, number], b: [number, number, number, number], full: [number, number, number], stars: P[], people: string, k: number, w: number) => {
    const [L, R, top] = box;
    const [x0, x1, y, foot] = b;
    const post = (x: number, lean: number) => { const p: P[] = [[x - 3.4 * k + lean, y - 10 * k], [x + 3 * k + lean, y - 10 * k], [x + 3.6 * k, foot], [x - 3.4 * k, foot]]; return shape('wash ochre', p, false) + edges(p, 1.6); };
    const leaves = shape('wash deeper', [[x0 - 34 * k, y + 4 * k], [x0 - 22 * k, y - 15 * k], [x0 + 20 * k, y - 25 * k], [(x0 + x1) / 2, y - 30 * k], [x1 - 20 * k, y - 25 * k], [x1 + 24 * k, y - 14 * k], [x1 + 34 * k, y + 5 * k], [x1, y + 1], [(x0 + x1) / 2, y - 4 * k], [x0, y + 1]]);
    const n = Math.round((x1 - x0) / (17 * k));
    const lash = Array.from({ length: n * 2 + 1 }, (_, i): P => [x0 + ((x1 - x0) * i) / (n * 2), y + (i % 2 ? 7 : -8) * k]);
    return [field('deep', [[L, top], [R, top]], foot - 4 * k, 6), moon(...full), ...stars.map(([a, c]) => star(a, c, 2.6 * k)), ink([[L, foot + 1], [x0, foot + 3], [x1, foot], [R, foot + 2]], 1.7),
      shape('wash glow', [[x0 + 2, foot], [x0 + 2, y], [x1 - 2, y], [x1 - 2, foot]], false), post(x0, 2), post(x1, -2), people, leaves,
      ...[-0.02, 0.2, 0.42, 0.64, 0.34, 0.58, 0.8, 1.02].map((t, i) => frond(x0 + (x1 - x0) * t, y - (12 + 14 * Math.sin(Math.max(0, Math.min(1, t)) * Math.PI)) * k, (50 - 4 * (i % 2)) * k, i < 4 ? -1 : 1, 0.2 + 0.08 * (i % 2))),
      ink([[x0 - 12 * k, y], [(x0 + x1) / 2, y - 1], [x1 + 12 * k, y + 1]], 3.4 * k),
      thread([[x0 - 4 * k, foot - 34 * k], [x0 + 7 * k, foot - 46 * k], [x0 - 7 * k, foot - 58 * k], [x0 + 7 * k, foot - 70 * k], [x0 - 8 * k, y + 14 * k], ...lash, [x1 + 9 * k, y + 13 * k], [x1 - 7 * k, y + 24 * k], [x1 + 10 * k, y + 38 * k], [x1 + 20 * k, foot - 22 * k], [x1 + 44 * k, foot + 6 * k], [R - 60, foot + 10 * k], [R, foot + 8 * k]], { w, taper: 0.2 })].join('');
  };
  const sit = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-7, 0], [-6, -8], [-2.6, -13.4], [2, -13.6], [5.4, -8], [8, 0], [0, 0.8]], x, y, s)) + head(x, y - 17 * s, 3.2 * s); };
  return {
    ref: 'Leviticus 23:39-43',
    wide: draw([-130, 520, -60, 290], [116, 264, 134, 256], [330, 62, 24], [[40, 40], [78, 92], [150, 30], [226, 52], [286, 24], [366, 124], [22, 134], [-60, 70], [-100, 130], [430, 60], [470, 120], [92, 14]], sit(158, 254, 46) + sit(224, 254, 46) + sit(192, 255, 32), 1, 3.8),
    tall: draw([-150, 600, -130, 690], [92, 348, 384, 620], [330, 128, 44], [[60, 60], [130, 190], [220, 70], [250, 230], [400, 250], [52, 270], [180, 290], [410, 40], [-60, 120], [-100, 260], [500, 110], [540, 260]], sit(166, 616, 88) + sit(280, 616, 88) + sit(224, 618, 60), 1.72, 5.4),
  };
};

// ---------- Wilderness: a long way round, and at the end of it a pole to look up at ----------
const pole = (): Opening => {
  const draw = (x: number, foot: number, top: number, turns: number, r: number, w: number, way: P[], land: P[], people: string) => {
    const n = turns * 2;
    const [low, high] = [foot - r * 1.5, top];
    const snake: P[] = [...Array.from({ length: n + 1 }, (_, i): P => [x + (i % 2 ? 1 : -1) * r, low + ((high - low) * i) / n]), [x - r * 0.8, high - r * 0.72], [x - r * 0.1, high - r * 1.02], [x + r * 0.62, high - r * 0.92]];
    const coil = curve(snake, false, 4);
    /** A round bar of bronze between two points of the coil, thinner at the tail. */
    const metal = (from: number, to: number) => {
      const sides = coil.slice(from, to + 1).map((q, i): [P, P] => { const k = from + i; const [c, d] = [coil[Math.max(0, k - 1)], coil[Math.min(coil.length - 1, k + 1)]]; const m = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1; const h = (w / 2) * Math.min(1, 0.25 + (k / coil.length) * 5); return [[q[0] - ((d[1] - c[1]) / m) * h, q[1] + ((d[0] - c[0]) / m) * h], [q[0] + ((d[1] - c[1]) / m) * h, q[1] - ((d[0] - c[0]) / m) * h]]; });
      const [one, two] = [sides.map((q) => q[0]), sides.map((q) => q[1])];
      return shape('wash ochre', [...one, ...two.slice().reverse()], false) + [one, two].map((l) => ink(l.filter((_, i) => i % 3 === 0 || i === l.length - 1), { w: 1.7, step: 6 })).join('');
    };
    // Every second pass, and the last one, goes in front of the pole.
    const where = (q: P, after: number) => coil.reduce((best, c, i) => (i >= after && Math.hypot(c[0] - q[0], c[1] - q[1]) < Math.hypot(coil[best][0] - q[0], coil[best][1] - q[1]) ? i : best), after);
    const end = coil.length - 1;
    const passes = [...Array.from({ length: turns }, (_, i) => [where(snake[i * 2], 0), where(snake[i * 2 + 1], 0)]), [where(snake[n + 1], 0), end]];
    const [hx, hy] = coil[end];
    const k = w / 8;
    const face = move([[-3, -4], [3, -6.8], [11, -6.6], [19, -2.4], [21, 1.4], [15, 4], [7, 5], [-3, 4.4]], hx, hy, k);
    const rod = [[x - w * 0.42, foot], [x - w * 0.38, high - r * 0.86], [x + w * 0.4, high - r * 0.88], [x + w * 0.44, foot]] as P[];
    return [ink(land, 1.7), thread(way, { w: w * 0.58, taper: 0.5 }), metal(0, end), shape('wash paper', rod, false), shape('wash shade', rod, false), edges(rod, 1.6), ...passes.map(([from, to]) => metal(from, to)),
      shape('wash ochre', face), ink(face, 1.8), dot(hx + 10 * k, hy - 2.4 * k, 1.3 * k), people].join('');
  };
  const up = (x: number, y: number, h: number, dir: 1 | -1) => person(x, y, h, -dir * 0.6) + arm(x, y, h, [[dir * 2, -14.6], [dir * 7, -18], [dir * 10, -24]]);
  const sit = (x: number, y: number, h: number, dir: 1 | -1) => blot(move([[-8, 0], [-7, -8], [-3.6, -14], [0.4, -14.6], [3.6, -8], [12, -3], [14, 0], [0, 0.8]], x, y, (dir * h) / 24, h / 24)) + head(x - (dir * 2.4 * h) / 24, y - (18 * h) / 24, (3 * h) / 24);
  const lies = (x: number, y: number, h: number, dir: 1 | -1) => blot(move([[-24, 0], [-22, -4], [-8, -6], [2, -9], [7, -14], [11, -13], [12, -5], [14, 0], [-6, 1]], x, y, (dir * h) / 24, h / 24)) + head(x + (dir * 7.6 * h) / 24, y - (18 * h) / 24, (3 * h) / 24);
  return {
    ref: 'Numbers 21:4-9',
    wide: draw(236, 262, 78, 3, 24, 9.5, [[-130, 96], [-20, 100], [64, 92], [122, 110], [104, 142], [40, 146], [18, 172], [40, 202], [26, 236], [62, 268], [140, 284], [200, 280], [224, 272]], [[-130, 74], [0, 68], [120, 76], [240, 68], [360, 74], [520, 68]],
      up(174, 248, 30, 1) + sit(124, 258, 30, 1) + up(292, 256, 32, -1) + up(318, 250, 27, -1) + sit(340, 266, 30, -1) + lies(292, 282, 28, -1)),
    tall: draw(250, 632, 236, 4, 40, 15, [[-150, 226], [-20, 232], [90, 222], [160, 250], [130, 306], [40, 318], [30, 366], [110, 396], [170, 430], [126, 476], [50, 492], [34, 542], [90, 586], [170, 614], [226, 642]], [[-150, 176], [0, 166], [120, 180], [260, 166], [400, 176], [600, 166]],
      up(158, 562, 52, 1) + sit(92, 666, 52, 1) + up(338, 606, 56, -1) + up(384, 592, 48, -1) + sit(408, 646, 50, -1) + lies(330, 676, 48, -1)),
  };
};

// ---------- Korah: everyone has stepped back, and three tents stand alone inside the line ----------
const apart = (): Opening => {
  const draw = (x: number, y: number, rx: number, ry: number, box: [number, number, number, number], gap: number, h: number, tents: [number, number, number][], w: number) => {
    const line: P[] = Array.from({ length: 15 }, (_, i): P => { const a = (-100 + (i * 352) / 14) * (Math.PI / 180); const k = 1 + (rnd(i + 4) - 0.5) * 0.12; return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
    const all: [number, number, number][] = [];
    const [x0, x1, y0, y1] = box;
    let k = 0;
    for (let b = y0; b <= y1; b += gap * 0.92) for (let a = x0; a <= x1; a += gap) {
      k++;
      const p: P = [a + (rnd(k) - 0.5) * gap * 0.9, b + (rnd(k + 400) - 0.5) * gap * 0.6];
      const far = Math.hypot((p[0] - x) / (rx + h * 0.7), (p[1] - h * 0.4 - y) / (ry + h * 0.8));
      if (far < 1.02 || (far > 1.5 && rnd(k + 800) < (far - 1.5) * 1.1)) continue;
      all.push([p[0], p[1], h * (0.86 + rnd(k + 90) * 0.28)]);
    }
    return [wash('ochre', ring(x, y, rx * 0.93, ry * 0.92, 11)), ...tents.map(([a, b, s]) => at(a, b, tent(), s)), thread(line, { w, taper: 0.3 }), crowd(all.sort((p, q) => p[1] - q[1]))].join('');
  };
  return {
    ref: 'Numbers 16:23-27; 26:11',
    wide: draw(195, 152, 128, 88, [-126, 516, -40, 292], 23, 17, [[166, 146, 0.8], [226, 154, 0.86], [190, 184, 0.92]], 4),
    tall: draw(225, 350, 168, 190, [-144, 594, -110, 690], 38, 28, [[180, 318, 1.2], [276, 346, 1.3], [208, 406, 1.4]], 5.4),
  };
};

// ---------- Miriam: a basket among the reeds, and a sister who does not lose sight of it ----------
const river = (): Opening => {
  const basket = (x: number, y: number, s: number) => {
    const o = move([[-24, -6], [-20, 4], [-8, 9], [10, 9], [21, 3], [24, -7], [14, -15], [0, -18], [-14, -15]], x, y, s);
    const lines: P[][] = [[[-24, -6], [0, -3], [24, -7]], [[-22, 0], [0, 4], [22, -1]], ...[-15, -8, 0, 8, 15].map((a): P[] => [[a, -4], [a * 0.9, 7]]), ...[-12, -4, 5, 13].map((a): P[] => [[a, -15.6], [a * 1.2, -4.4]])];
    return wash('ochre', o) + ink(o, { w: 1.7, closed: true }) + strokes(lines.map((l) => move(l, x, y, s)), 1.1);
  };
  const reed = (x: number, y: number, h: number, lean: number): { stem: P[]; tuft: P[][] } => { const t: P = [x + lean, y - h]; const k = 7 + h * 0.07; return { stem: [[x, y], [x + lean * 0.3, y - h * 0.5], t], tuft: Array.from({ length: 11 }, (_, i): P[] => { const a = -1.35 + i * 0.27; const m = k * (0.86 + rnd(i + x) * 0.3); return [t, [t[0] + Math.sin(a) * m, t[1] - Math.cos(a) * m]]; }) }; };
  /** Long blades that stand between the stems. */
  const blades = (all: [number, number, number, number][], w: number) => strokes(all.map(([x, y, h, lean]): P[] => [[x, y], [x + lean * 0.2, y - h * 0.6], [x + lean, y - h]]), 2 * w);
  const reeds = (all: [number, number, number, number][], w: number) => { const r = all.map((a) => reed(...a)); return strokes(r.map((a) => a.stem), 2.2 * w) + strokes(r.flatMap((a) => a.tuft), 1.2 * w); };
  const draw = (banks: [P[], P[]], bottom: number, art: string, line: P[], girl: string, w: number, water: P[][]) => {
    const [far, near] = banks;
    return [shape('wash water', [...curve(far, false, 8), ...curve(near, false, 8).reverse()], false), ink(far, 1.8), field('ochre', near, bottom, 4), ink(near, 1.6), strokes(water, 1.3, 'depth'), thread(line, { w, taper: 0.45 }), girl, art].join('');
  };
  const ripple = (x: number, y: number, l: number): P[] => [[x, y], [x + l * 0.3, y - 2.6], [x + l * 0.6, y + 0.8], [x + l, y - 1.4]];
  return {
    ref: 'Exodus 2:3-4',
    wide: draw([[[-130, 66], [-20, 60], [80, 68], [180, 56], [290, 48], [400, 34], [520, 26]], [[-130, 150], [-20, 150], [44, 166], [96, 210], [170, 246], [270, 260], [390, 256], [520, 262]]], 289,
      reeds([[196, 262, 96, -6], [212, 266, 128, -4], [230, 264, 84, -10]], 1) + basket(272, 216, 1.12) + reeds([[312, 266, 118, 8], [328, 262, 158, 6], [344, 268, 100, 12], [362, 264, 136, 10], [384, 266, 92, 12], [430, 262, 120, 10], [470, 264, 96, 12]], 1) + blades([[186, 262, 50, -16], [204, 264, 62, -10], [222, 266, 44, 14], [240, 266, 34, -12], [304, 266, 46, -14], [320, 266, 74, 12], [336, 264, 60, -12], [352, 268, 78, 16], [373, 266, 58, 14], [394, 264, 50, 18], [450, 264, 60, 12]], 1),
      [[48, 132], [74, 112], [106, 118], [118, 146], [146, 168], [186, 164], [206, 182], [226, 202]], person(24, 161, 36, 0.6), 3.6, [ripple(120, 118, 30), ripple(200, 106, 24), ripple(40, 86, 28), ripple(130, 204, 26), ripple(150, 142, 28), ripple(300, 100, 30), ripple(-70, 104, 34), ripple(430, 110, 34), ripple(364, 84, 24)]),
    tall: draw([[[-150, 136], [-20, 126], [90, 138], [210, 116], [330, 96], [460, 74], [600, 60]], [[-150, 262], [-20, 262], [50, 290], [90, 380], [124, 500], [190, 592], [290, 628], [450, 622], [600, 630]]], 689,
      reeds([[176, 590, 190, -10], [200, 604, 250, -6], [222, 612, 150, -14]], 1.5) + basket(284, 536, 1.7) + reeds([[330, 640, 262, 12], [354, 632, 350, 8], [382, 644, 220, 18], [410, 636, 300, 14], [444, 640, 190, 18], [510, 634, 270, 16]], 1.5) + blades([[164, 584, 100, -30], [188, 600, 130, -20], [212, 612, 80, 24], [234, 620, 60, 18], [326, 642, 90, -14], [342, 640, 170, 22], [368, 640, 130, -24], [396, 642, 170, 34], [428, 640, 120, 30]], 1.5),
      [[60, 236], [104, 206], [160, 224], [170, 280], [146, 336], [186, 386], [256, 388], [286, 430], [276, 484]], person(20, 280, 60, 0.6), 5, [ripple(190, 250, 50), ripple(300, 210, 44), ripple(60, 164, 48), ripple(150, 450, 40), ripple(290, 320, 48), ripple(-110, 190, 54), ripple(520, 260, 50)]),
  };
};

// ---------- Balaam: the donkey will not move, and the seer sees nothing in front of her ----------
const donkey = (): Opening => {
  const beast = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const body = put([[62, -72], [59, -64], [52, -66], [44, -74], [37, -72], [32, -58], [27, -42], [16, -31], [-4, -28], [-24, -31], [-38, -36], [-45, -48], [-40, -60], [-28, -65], [-8, -61], [10, -61], [20, -70], [27, -84], [35, -93], [45, -92], [54, -82]]);
    const legs: P[][] = [[[-36, -40], [-30, -24], [-33, -13], [-26, 0]], [[-26, -36], [-18, -22], [-20, -12], [-13, 1]], [[17, -36], [27, -19], [37, 1]], [[25, -42], [37, -22], [48, 0]]];
    const limb = (l: P[]) => { const wide = [6, 4.2, 3.2, 3]; const o = put([...l.map(([a, b], i): P => [a - wide[i + 4 - l.length], b]), ...l.map(([a, b], i): P => [a + wide[i + 4 - l.length], b]).reverse()]); return shape('wash paper', o, true, 4) + shape('wash shade', o, true, 4) + ink(o, { w: 1.6 * Math.sqrt(s), closed: true }); };
    const ear = (a: number, b: number, deg: number) => { const o = put(turn([[0, 0], [-5, -11], [-3, -24], [1, -30], [5, -22], [5, -9]], deg).map(([u, v]): P => [u + a, v + b])); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6 * Math.sqrt(s), closed: true }); };
    return ear(40, -91, 16) + legs.map(limb).join('') + shape('wash paper', body) + wash('shade', body, true, [1.4, 1]) + ink(body, { w: 1.9 * Math.sqrt(s), closed: true }) + ear(34, -90, -8)
      + dot(...put([[47, -84]])[0], 1.9 * s) + strokes([[[21, -72], [15, -77]], [[24, -79], [18, -85]], [[17, -66], [10, -70]], [[-43, -56], [-53, -46], [-52, -30]], [[-53, -31], [-56, -24]], [[-52, -31], [-50, -23]]].map((l) => put(l as P[])), 1.7 * Math.sqrt(s))
      + ink(put([[-22, -65], [-16, -52], [0, -50], [8, -61]]), 1.5);
  };
  const rider = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    return blot(put([[-16, -58], [-18, -76], [-13, -92], [-6, -98], [0, -92], [3, -78], [6, -66], [13, -52], [17, -36], [23, -31], [21, -28], [10, -29], [3, -46], [-4, -56]])) + head(...put([[-5, -108]])[0], 8 * s) + ink(put([[-4, -90], [8, -84], [15, -90]]), 3.4 * s) + ink(put([[-12, -90], [-24, -98], [-32, -110]]), 3.4 * s) + ink(put([[-20, -132], [-32, -111], [-48, -84]]), 2.4 * s);
  };
  const stones = (x0: number, x1: number, y: number, h: number, size: number, seed: number) => {
    const rows = Math.max(1, Math.round(h / (size * 0.62)));
    const out: string[] = [];
    for (let j = 0; j < rows; j++) for (let a = x0 - (j % 2) * size * 0.5, i = 0; a < x1; i++) { const l = size * (0.8 + rnd(i + j * 31 + seed) * 0.6); const b = y - j * size * 0.62; const o: P[] = [[a + 1.5, b - 2], [a + 2.5, b - size * 0.5], [a + l * 0.5, b - size * 0.6], [a + l - 2.5, b - size * 0.48], [a + l - 1.5, b - 2], [a + l * 0.5, b]]; out.push(nib(o, { w: 1.3, closed: true, step: 13 })); a += l; }
    return shape('wash paper', [[x0, y], [x0, y - h], [x1, y - h], [x1, y]], false) + `<path class="ink" d="${out.join('')}"/>`;
  };
  const vines = (x0: number, x1: number, y: number, k: number) => strokes(Array.from({ length: Math.round((x1 - x0) / (34 * k)) }, (_, i): P[][] => { const x = x0 + i * 34 * k + rnd(i) * 10 * k; return [[[x, y], [x + 3 * k, y - 14 * k], [x - 1 * k, y - 26 * k]], [[x + 1 * k, y - 18 * k], [x + 12 * k, y - 25 * k], [x + 20 * k, y - 20 * k]], [[x, y - 22 * k], [x - 10 * k, y - 29 * k], [x - 15 * k, y - 22 * k]]]; }).flat(), 1.4) + `<path class="wash deeper" d="${Array.from({ length: Math.round((x1 - x0) / (17 * k)) }, (_, i) => { const x = x0 + i * 17 * k + rnd(i + 5) * 8 * k; const b = y - (17 + rnd(i + 70) * 14) * k; return `M${n1(x)} ${n1(b)}l${n1(5 * k)} ${n1(-4 * k)}l${n1(5 * k)} ${n1(4 * k)}l${n1(-5 * k)} ${n1(5 * k)}z`; }).join('')}"/>`;
  return {
    ref: 'Numbers 22:22-31',
    wide: [
      vines(-126, 520, 146, 1), stones(-130, 520, 172, 28, 34, 3), ink([[-130, 173], [100, 172], [300, 173], [520, 172]], 1.6),
      person(38, 214, 48) + person(14, 218, 46), beast(166, 254, 1.42),
      thread([[242, 160], [226, 172], [206, 160], ...corner(188, 127), [174, 142], [150, 170], [112, 176], [84, 196], [92, 226], [62, 240], [20, 236], [-40, 246], [-130, 240]], { w: 3.6, taper: 0.3 }), rider(166, 254, 1.42),
      stones(-130, 520, 292, 26, 42, 40),
    ].join(''),
    tall: [
      vines(-146, 600, 336, 1.7), stones(-150, 600, 384, 48, 58, 3), ink([[-150, 386], [100, 384], [320, 386], [600, 384]], 2),
      person(60, 494, 88) + person(20, 500, 82), beast(216, 584, 2.1),
      thread([[330, 444], [306, 462], [276, 444], ...corner(248, 396), [226, 420], [192, 462], [134, 474], [92, 510], [104, 560], [60, 586], [0, 580], [-70, 596], [-150, 590]], { w: 5, taper: 0.3 }), rider(216, 584, 2.1),
      stones(-150, 600, 690, 52, 72, 40),
    ].join(''),
  };
};

// ---------- Joshua: twelve stones out of the river, and a child who asks what they mean ----------
const heap = (): Opening => {
  const rock = (x: number, y: number, l: number, h: number, seed: number) => { const o = ([[-0.5, -0.1], [-0.46, -0.66], [-0.2, -0.98], [0.22, -1], [0.47, -0.62], [0.5, -0.12], [0.24, 0.02], [-0.26, 0.02]] as P[]).map(([a, b], i): P => [x + a * l * (0.94 + rnd(seed + i) * 0.12), y + b * h * (0.94 + rnd(seed + i + 9) * 0.1)]); return shape(`wash ${['ochre', 'shade', 'paper'][seed % 3]}`, o, true, 6) + ink(o, { w: 2, closed: true }) + strokes([[[x - l * 0.2, y - h * 0.66], [x, y - h * 0.74], [x + l * 0.1, y - h * 0.66]]], 1.2); };
  const pile = (x: number, y: number, l: number, h: number) => [5, 4, 2, 1].flatMap((n, j) => Array.from({ length: n }, (_, i) => { const k = j * 7 + i; return `<g data-c="stone">${rock(x + (i - (n - 1) / 2) * l * (0.99 + j * 0.02) + (rnd(k) - 0.5) * 5, y - j * h * 0.93 + (rnd(k + 20) - 0.5) * 2, l * (0.98 + rnd(k + 3) * 0.14), h * (0.96 + rnd(k + 8) * 0.12), k + 1)}</g>`; })).join('');
  const draw = (far: P[], near: P[], bottom: number, dry: P[], across: P[], after: P[], stones: string, people: string, w: number, water: P[][]) => [shape('wash water', [...curve(far, false, 8), ...curve(near, false, 8).reverse()], false), ink(far, 1.6), ink(near, 1.8), strokes(water, 1.3, 'depth'), thread(dry, { w: w * 0.7, taper: 0.4 }), stitches(across, w * 0.85, 9, 7), field('ochre', [near[0], ...near.slice(1)].map(([x, y]): P => [x, y + 26]), bottom, 7), thread(after, { w, taper: 0.2 }), stones, people].join('');
  const wave = (x: number, y: number, l: number): P[] => [[x, y], [x + l * 0.3, y - 2.4], [x + l * 0.6, y + 0.8], [x + l, y - 1.2]];
  const asks = (x: number, y: number, h: number) => person(x, y, h) + person(x + h * 0.5, y + 2, h * 0.58) + arm(x + h * 0.5, y + 2, h * 0.58, [[2, -14.6], [7, -16.4], [12, -19]], 2.2) + arm(x, y, h, [[2.4, -14], [6, -10], [8.4, -8.6]], 2);
  return {
    ref: 'Joshua 4:1-9, 20-24',
    wide: draw([[-130, 78], [-20, 70], [90, 78], [200, 66], [310, 74], [420, 62], [520, 70]], [[-130, 142], [-20, 150], [90, 138], [200, 148], [310, 136], [420, 146], [520, 138]], 289,
      [[-30, 28], [30, 26], [70, 40], [82, 72]], [[82, 74], [92, 96], [88, 118], [100, 142]], [[101, 144], [112, 168], [90, 194], [120, 216], [170, 226], [186, 262], [230, 272], [330, 270], [420, 272], [520, 268]], pile(268, 268, 42, 34), asks(56, 262, 62), 4, [wave(10, 104, 30), wave(140, 96, 30), wave(210, 116, 34), wave(300, 92, 28), wave(350, 118, 30), wave(-70, 108, 30), wave(440, 100, 30), wave(36, 130, 24)]),
    tall: draw([[-150, 186], [-20, 174], [100, 188], [220, 168], [340, 180], [460, 162], [600, 174]], [[-150, 300], [-20, 312], [100, 294], [220, 308], [340, 290], [460, 304], [600, 294]], 689,
      [[-60, 96], [60, 92], [150, 118], [176, 180]], [[176, 184], [192, 222], [184, 262], [204, 304]], [[205, 308], [222, 350], [150, 390], [120, 440], [170, 476], [150, 560], [120, 640], [220, 654], [340, 650], [470, 656], [600, 650]], pile(282, 648, 60, 52), asks(58, 640, 98), 5.4, [wave(20, 240, 50), wave(240, 224, 50), wave(330, 260, 54), wave(90, 276, 44), wave(-90, 230, 50), wave(400, 212, 44), wave(500, 250, 50)]),
  };
};

// ---------- Caleb: an old man asks for the mountain that frightened the others ----------
const mountain = (): Opening => {
  const town = (x: number, y: number, s: number) => blot(move([[-34, 0], [-34, -13], [-29, -13], [-29, -10], [-25, -10], [-25, -13], [-20, -13], [-20, -24], [-16, -24], [-16, -21], [-12, -21], [-12, -24], [-7, -24], [-7, -12], [0, -12], [0, -30], [4, -30], [4, -26], [9, -26], [9, -30], [13, -30], [13, -12], [19, -12], [19, -19], [28, -19], [28, -12], [35, -12], [35, 0]], x, y, s), false);
  const draw = (range: P[], front: P[], shade: P[], bottom: number, city: [number, number, number], path: P[], cracks: P[][], man: [number, number, number], w: number) => {
    const [x, y, h] = man;
    return [ink(range, 1.3), town(...city), field('ochre', front, bottom, 5), shape('wash shade', shade, true, 6), ink(front, 2), strokes(cracks, 1.4), thread(path, { w, taper: 0.55 }), person(x, y, h, 0.7), arm(x, y, h, [[2.4, -14.4], [7, -17], [11.4, -20.6]], 2)].join('');
  };
  return {
    ref: 'Joshua 14:10-14',
    wide: draw([[-130, 176], [-40, 140], [30, 160], [90, 128], [150, 150], [300, 90], [380, 110], [520, 84]], [[-130, 270], [-20, 264], [70, 258], [126, 214], [160, 158], [196, 124], [220, 70], [252, 48], [300, 50], [326, 84], [360, 128], [420, 170], [520, 214]],
      [[300, 50], [326, 84], [360, 128], [420, 170], [520, 214], [520, 262], [420, 236], [356, 212], [316, 164], [304, 110]], 290, [276, 50, 1],
      [[-130, 286], [-20, 280], [52, 274], [120, 268], [200, 260], [262, 244], [240, 226], [180, 214], [168, 198], [216, 190], [278, 180], [262, 164], [212, 156], [208, 140], [252, 132], [282, 120], [264, 106], [240, 98], [252, 84], [276, 76], [272, 54]], [[[232, 74], [226, 92], [214, 108]], [[180, 150], [170, 172], [156, 190]], [[140, 214], [126, 234]], [[330, 220], [346, 238], [372, 250]], [[300, 200], [308, 222]]], [58, 276, 25], 3.6),
    tall: draw([[-150, 330], [-30, 270], [60, 310], [130, 250], [200, 290], [360, 220], [460, 250], [600, 210]], [[-150, 640], [-20, 630], [70, 614], [130, 520], [160, 410], [204, 340], [226, 210], [266, 150], [330, 154], [362, 230], [400, 330], [470, 430], [600, 520]],
      [[330, 154], [362, 230], [400, 330], [470, 430], [600, 520], [600, 640], [470, 570], [396, 510], [350, 400], [336, 270]], 690, [298, 154, 1.5],
      [[-150, 668], [-20, 660], [70, 652], [160, 642], [270, 622], [340, 590], [306, 560], [210, 540], [184, 508], [250, 486], [326, 466], [302, 432], [226, 414], [216, 384], [280, 366], [326, 342], [300, 312], [256, 296], [266, 262], [306, 244], [300, 206], [288, 160]], [[[250, 210], [238, 256], [220, 296]], [[186, 400], [170, 450], [150, 490]], [[136, 540], [118, 580]], [[370, 530], [394, 570], [440, 600]], [[330, 500], [344, 548]]], [76, 654, 42], 5),
  };
};

// ---------- The promised land: men walk through it, and the border runs out behind them ----------
const border = (): Opening => {
  const rows = (all: P[][], w: number, cls: string) => `<path class="${cls}" d="${all.map((l) => nib(l, { w, step: 18 })).join('')}"/>`;
  type Hill = { cls: 'ochre' | 'glow' | 'water' | 'paper'; top: P[]; rows?: [number, number, number, number, number] };
  const draw = (hills: Hill[], bottom: number, line: P[], walkers: [number, number, number][], trees: string, w: number, gap: number) => [...hills.map((h, i) => field(h.cls, h.top, bottom, 5) + ink(h.top, 1.8) + (h.rows ? rows(Array.from({ length: h.rows[4] }, (_, k): P[] => { const [x, y, l, d] = h.rows as number[]; const o = k * gap; return [[x + o * 0.4, y + o], [x + l * 0.5, y + o - d * 0.35], [x + l - o * 0.3, y + o + d * 0.2]]; }), i % 2 ? 1.2 : 1.4, i % 2 ? 'ink' : 'depth') : '')), trees, thread(line, { w, taper: 0.5 }), ...walkers.map(([x, y, h]) => person(x, y, h, 0.9) + arm(x, y, h, [[6.6, 0.4], [6, -17]], 1.5))].join('');
  const tree = (x: number, y: number, s: number) => shape('wash deeper', ring(x, y - 17 * s, 9 * s, 8.4 * s, 7)) + ink([[x, y], [x + 0.6 * s, y - 12 * s]], 1.6) + ink(ring(x - 1, y - 17.6 * s, 9 * s, 8.4 * s, 7), { w: 1.2, closed: true });
  return {
    ref: 'Joshua 18:4-10; 15:1-12; 21:43-45',
    wide: draw([
      { cls: 'water', top: [[-130, 74], [-20, 66], [80, 76], [180, 60], [280, 72], [390, 56], [520, 66]] },
      { cls: 'glow', top: [[-130, 118], [-20, 96], [80, 112], [190, 122], [290, 98], [390, 88], [520, 108]], rows: [260, 116, 110, 20, 5] },
      { cls: 'paper', top: [[-130, 150], [-30, 158], [70, 140], [170, 134], [270, 154], [380, 160], [520, 140]], rows: [96, 152, 110, 18, 4] },
      { cls: 'ochre', top: [[-130, 214], [-20, 196], [80, 184], [180, 196], [290, 214], [400, 200], [520, 190]], rows: [10, 212, 130, 24, 6] },
      { cls: 'water', top: [[-130, 262], [-20, 258], [90, 254], [190, 240], [290, 232], [390, 244], [520, 250]], rows: [250, 252, 130, 18, 3] }], 290,
    [[-130, 250], [-40, 240], [40, 246], [120, 234], [200, 232], [270, 222], [330, 200], [308, 176], [240, 164], [180, 150], [108, 146], [60, 134], [82, 118], [150, 118], [214, 112], [262, 98], [300, 90]], [[312, 91, 23], [330, 88, 22], [347, 86, 23]], tree(40, 180, 1) + tree(64, 178, 0.8) + tree(352, 236, 1.1) + tree(374, 240, 0.9) + tree(140, 116, 0.6), 3.8, 6),
    tall: draw([
      { cls: 'water', top: [[-150, 190], [-20, 172], [100, 192], [220, 164], [340, 182], [460, 156], [600, 174]] },
      { cls: 'glow', top: [[-150, 280], [-20, 244], [100, 268], [220, 290], [340, 246], [460, 226], [600, 260]], rows: [290, 288, 140, 34, 6] },
      { cls: 'paper', top: [[-150, 356], [-20, 372], [90, 338], [210, 324], [330, 364], [450, 376], [600, 340]], rows: [90, 360, 160, 32, 6] },
      { cls: 'ochre', top: [[-150, 500], [-20, 466], [90, 440], [210, 462], [330, 500], [460, 476], [600, 450]], rows: [20, 490, 170, 40, 8] },
      { cls: 'water', top: [[-150, 616], [-20, 610], [100, 602], [220, 572], [340, 556], [460, 576], [600, 590]], rows: [262, 604, 170, 34, 5] }], 690,
    [[-150, 594], [-40, 572], [50, 584], [140, 562], [240, 552], [330, 526], [400, 476], [368, 416], [280, 388], [200, 358], [110, 352], [50, 320], [90, 280], [180, 280], [260, 268], [310, 242]], [[326, 245, 40], [356, 238, 38], [386, 233, 40]], tree(46, 432, 1.7) + tree(88, 428, 1.4) + tree(390, 562, 1.9) + tree(424, 570, 1.5) + tree(160, 272, 1), 5, 10),
  };
};

// ---------- Rahab: a wall as wide as the picture, one window, and a red cord ----------
const cord = (): Opening => {
  /** Square teeth along the top of a wall. */
  const teeth = (x0: number, x1: number, y: number, w: number, h: number): P[] => Array.from({ length: Math.round((x1 - x0) / (2 * w)) }, (_, i): P[] => { const a = x0 + ((x1 - x0) * i) / Math.round((x1 - x0) / (2 * w)); return [[a, y], [a, y - h], [a + w, y - h - 0.6], [a + w, y]]; }).flat().concat([[x1, y]]);
  const draw = (top: number, foot: number, tower: [number, number, number], home: [number, number, number], win: [number, number, number, number], thread0: P[], block: [number, number], hills: P[], her: number, k: number, w: number) => {
    const [x, y, ww, hh] = win;
    const [bw, bh] = block;
    const [tl, tr, tt] = tower;
    const [hl, hr, ht] = home;
    const joints: P[][] = [];
    for (let j = 1; top + j * bh < foot; j++) for (let i = 0; -150 + i * bw < 560; i++) {
      const a = -150 + i * bw + (j % 2) * bw * 0.45 + rnd(i + j * 17) * bw * 0.3;
      const b = top + j * bh + (rnd(i * 5 + j) - 0.5) * 5;
      if (rnd(i * 3 + j * 11) < 0.45 || (a > x - bw && a < x + ww + 14 && b > y - 16 && b < y + hh + 16) || Math.abs(a + bw * 0.3 - tl) < bw * 0.5 || Math.abs(a + bw * 0.3 - tr) < bw * 0.5) continue;
      joints.push(rnd(i + j) > 0.35 ? [[a, b], [a + bw * 0.3, b - 1], [a + bw * 0.6, b + 0.6]] : [[a + bw * 0.6, b - bh * 0.8], [a + bw * 0.6, b], [a, b + 0.6]]);
    }
    const left = teeth(-150, tl, top, 9 * k, 9 * k);
    const mid = teeth(tr, hl, top, 9 * k, 9 * k);
    const right = teeth(hr, 600, top, 9 * k, 9 * k);
    const high: P[] = [[tl, foot], [tl + 1, tt], ...teeth(tl - 4 * k, tr + 4 * k, tt, 9 * k, 10 * k), [tr - 1, tt], [tr, foot]];
    const box: P[] = [[hl, top + 4], [hl + 1, ht], [hr, ht - 1], [hr, top + 4]];
    const frame: P[] = [[x, y + hh], [x + 1, y], [x + ww, y - 1], [x + ww, y + hh]];
    return [ink(hills, 1.4), shape('wash ochre', [[-150, foot], ...left, ...mid, ...right, [600, foot]], false), line(left, 2), line(mid, 2), line(right, 2), shape('wash ochre', box, false), line(box, 2), ink([[hl - 5 * k, ht], [hr + 5 * k, ht - 2]], 2.6),
      shape('wash ochre', high, false), shape('wash shade', [[tr, foot], [tr, top + 6], [tr + 9 * k, top + 12 * k], [tr + 9 * k, foot]], false), line(high, 2.2), strokes(joints, 1.4),
      shape('wash deeper', frame, false), person(x + ww * 0.52, y + hh + her * 0.34, her), shape('wash ochre', [[x - 6, y + hh], [x + ww + 6, y + hh], [x + ww + 6, y + hh + her * 0.5], [x - 6, y + hh + her * 0.5]], false), edges(frame, 2), ink([[x - 6, y + hh + 1], [x + ww + 7, y + hh]], 3),
      thread(thread0, { w, taper: 0.2 }), ink([[-150, foot + 2], [200, foot + 1], [600, foot + 3]], 1.8)].join('');
  };
  const flax = (x: number, y: number, k: number, n: number) => strokes(Array.from({ length: n }, (_, i): P[] => [[x + i * 2.6 * k, y + rnd(i) * 3], [x + 20 * k + i * 2.2 * k, y - (4 + rnd(i + 4) * 5) * k], [x + (44 + rnd(i + 8) * 9) * k + i * 1.8 * k, y - (2 + rnd(i + 12) * 7) * k]]), 1.2);
  return {
    ref: 'Joshua 2:6, 15-21',
    wide: draw(88, 268, [22, 96, 56], [206, 314, 40], [240, 92, 40, 46], [[258, 136], [259, 142], [255, 158], [260, 186], [254, 214], [258, 240], [251, 258], [232, 272], [208, 270], [212, 260], [230, 264], [236, 276], [206, 284], [176, 280]], [46, 24], [[-130, 64], [-40, 36], [30, 56], [120, 30], [180, 58], [250, 48], [340, 62], [410, 34], [520, 58]], 46, 1, 4) + flax(228, 37, 1, 11),
    tall: draw(240, 650, [-14, 96, 180], [168, 346, 146], [220, 256, 74, 90], [[254, 342], [256, 350], [251, 376], [258, 430], [249, 490], [257, 550], [250, 600], [252, 628], [232, 652], [194, 655], [192, 636], [226, 633], [242, 656], [204, 676], [150, 672]], [78, 42], [[-150, 180], [-40, 120], [60, 170], [140, 110], [220, 180], [330, 190], [410, 126], [500, 180], [600, 150]], 88, 1.7, 5.4) + flax(204, 141, 1.7, 11),
  };
};

// ---------- Achan: something is buried in the tent, and one thread shows ----------
const hidden = (): Opening => {
  const draw = (x: number, foot: number, half: number, high: number, bottom: number, spot: [number, number, number], loose: P[], land: P[], others: string, w: number) => {
    const [px, py, k] = spot;
    const top = foot - high;
    const l: P[] = [[x - half, foot], [x - half * 0.56, foot - high * 0.6], [x, top]];
    const rr: P[] = [[x, top], [x + half * 0.58, foot - high * 0.6], [x + half, foot]];
    const inL: P[] = [[x - 2, top + high * 0.16], [x - half * 0.26, foot - high * 0.38], [x - half * 0.46, foot + 2]];
    const inR: P[] = [[x + 2, top + high * 0.16], [x + half * 0.28, foot - high * 0.38], [x + half * 0.5, foot + 2]];
    const seams: P[][] = [[[x - half * 0.3, foot - high * 0.72], [x - half * 0.48, foot - high * 0.36], [x - half * 0.66, foot - 2]], [[x - half * 0.52, foot - high * 0.52], [x - half * 0.68, foot - high * 0.24], [x - half * 0.82, foot - 2]], [[x + half * 0.32, foot - high * 0.72], [x + half * 0.5, foot - high * 0.36], [x + half * 0.68, foot - 2]], [[x + half * 0.54, foot - high * 0.52], [x + half * 0.7, foot - high * 0.24], [x + half * 0.84, foot - 2]]];
    // The ground is cut open, as at Joseph's pit: loose earth, the robe half in it, two bars below.
    const hole = move([[-54, 0], [-50, 26], [-40, 48], [-14, 58], [18, 57], [42, 46], [50, 24], [54, 0]], px, py, k);
    const clods = Array.from({ length: 15 }, (_, i): P[] => { const a = (i / 14 - 0.5) * 88; const b = 6 + rnd(i + 3) * 40; return move([[a, b], [a + 2.6, b - 2], [a + 5.4, b + 0.4]], px, py, k); });
    const heap = (at0: number, dir: 1 | -1) => { const o = move([[-15, 1], [-10, -6], [-1, -9.6], [8, -6], [16, 1]], px + at0 * k, py, dir * k, k); return shape('wash ochre', [...curve(o, false, 4)], false) + ink(o, 1.5); };
    // The earth that has been put back over the lower half of the robe.
    const edge = curve(move([[-74, 0], [-60, -8], [-42, -13], [-24, -11], [-10, -3], [-3, 9], [-6, 20], [-14, 30], [-15, 42], [-24, 57]], px, py, k), false, 4);
    const lid: P[] = [...edge, ...move([[-44, 60], [-66, 44], [-72, 20]], px, py, k)];
    const crumbs = ([[-54, 0], [-41, -6], [-35, 5], [-24, -3], [-17, 9], [-48, 14], [-28, 18], [-38, 30], [-22, 33], [-52, 32], [-31, 45]] as P[]).map(([a, b]) => move([[a, b], [a + 2.8, b - 2], [a + 5.6, b + 0.4]], px, py, k));
    const spine = curve(move([[27, -25], [15, -7], [-2, 10], [-24, 22], [-42, 27]], px, py, k), false, 2 * k);
    const cloth = spine.map((q, i) => { const [c, d] = [spine[Math.max(0, i - 1)], spine[Math.min(spine.length - 1, i + 1)]]; const m = Math.hypot(d[0] - c[0], d[1] - c[1]); const v: P = [(-(d[1] - c[1]) / m) * 14 * k, ((d[0] - c[0]) / m) * 14 * k]; return [[q[0] - v[0], q[1] - v[1]], [q[0] + v[0], q[1] + v[1]]] as [P, P]; });
    const piece = (from: number, to: number): P[] => { const c = cloth.slice(from, to + 1); return [...c.map((q) => q[0]), ...c.map((q) => q[1]).reverse()]; };
    const last = cloth.length - 1;
    const bands = ([[0.09, 0.2, 'deeper'], [0.29, 0.34, 'ochre'], [0.4, 0.45, 'ochre'], [0.54, 0.66, 'deeper'], [0.75, 0.8, 'ochre'], [0.86, 0.91, 'ochre']] as const).map(([from, to, c]) => shape(`wash ${c}`, piece(Math.round(from * last), Math.round(to * last)), false) + strokes([cloth[Math.round(from * last)], cloth[Math.round(to * last)]], 1)).join('');
    const [e0, e1] = cloth[0];
    const out: P = [(spine[0][0] - spine[3][0]) / Math.hypot(spine[0][0] - spine[3][0], spine[0][1] - spine[3][1]), (spine[0][1] - spine[3][1]) / Math.hypot(spine[0][0] - spine[3][0], spine[0][1] - spine[3][1])];
    const fringe = Array.from({ length: 9 }, (_, i): P[] => { const q: P = [e0[0] + ((e1[0] - e0[0]) * (i + 0.2)) / 8.4, e0[1] + ((e1[1] - e0[1]) * (i + 0.2)) / 8.4]; return [q, [q[0] + out[0] * 7 * k, q[1] + out[1] * 7 * k]]; });
    const bar = (a: number, b: number, l: number, cls: string) => { const top0 = move([[a, b], [a + 5, b - 5], [a + l + 5, b - 5], [a + l, b]], px, py, k); const side = move([[a, b], [a + l, b], [a + l, b + 7], [a, b + 7]], px, py, k); const end = move([[a + l, b], [a + l + 5, b - 5], [a + l + 5, b + 2], [a + l, b + 7]], px, py, k); return [top0, side, end].map((q, i) => shape('wash paper', q, false) + (i === 1 ? shape(`wash ${cls}`, q, false) : '') + edges(q, 1.5)).join(''); };
    return [others, ink(land, 1.5), field('ochre', land.map(([a, b]): P => [a, b + 1]), bottom, 5), shape('wash shade', [...curve(l, false, 8), ...curve(rr, false, 8)], false), shape('wash deeper', [...curve(inL, false, 8), ...curve(inR, false, 8).reverse()], false),
      ink(l, 2.4), ink(rr, 2.4), ink(inL, 1.8), ink(inR, 1.8), strokes(seams, 1.3), ink([[x, top - high * 0.1], [x, top + 4]], 2.2), ink([[x - half, foot], [x - half * 1.25, foot + 8]], 1.4), ink([[x + half, foot], [x + half * 1.22, foot + 9]], 1.4),
      shape('wash shade', [...curve(hole, false, 5)], false), ink(hole, 1.8), strokes(clods, 1.2), bar(-18, 45, 34, 'shade'), bar(8, 39, 24, 'ochre'), heap(62, -1),
      shape('wash paper', piece(0, last), false), bands, line([...piece(0, last), e0], 1.7), strokes(fringe, 1.5), shape('wash ochre', lid, false), ink(edge.filter((_, i) => i % 3 === 0 || i === edge.length - 1), 1.7), strokes(crumbs, 1.2),
      thread(loose, { w, taper: 0.4 })].join('');
  };
  return {
    ref: 'Joshua 7:20-22',
    wide: draw(196, 180, 150, 158, 290, [196, 181, 1.18], [[241, 154], [252, 166], [270, 168], [296, 176], [318, 172], [330, 158], [318, 150], [310, 162], [330, 175], [370, 174], [430, 176], [520, 173]], [[-130, 178], [-20, 181], [90, 180], [200, 180], [310, 180], [420, 181], [520, 178]], at(12, 178, tent(), 0.7) + at(380, 178, tent(), 0.62), 3.4),
    tall: draw(222, 430, 184, 330, 690, [222, 432, 1.78], [[290, 391], [308, 410], [332, 416], [368, 424], [394, 414], [400, 390], [382, 382], [372, 402], [396, 424], [440, 422], [520, 426], [600, 420]], [[-150, 426], [-20, 431], [100, 429], [220, 430], [340, 430], [460, 431], [600, 426]], at(22, 426, tent(), 0.8) + at(428, 426, tent(), 0.7), 4.8),
  };
};

// ---------- Gideon: a wet fleece on dry ground, asked for twice ----------
const fleece = (): Opening => {
  const wool = (x: number, y: number, s: number) => {
    // The outline of a hide, walked in even steps, with a small round tuft on every step.
    const hide = curve(move([[-78, -34], [-64, -36], [-40, -27], [0, -31], [40, -27], [64, -36], [78, -33], [76, -20], [64, -12], [68, 8], [78, 22], [80, 35], [64, 38], [40, 29], [0, 33], [-40, 29], [-64, 38], [-79, 34], [-77, 22], [-66, 8], [-64, -12], [-77, -22]], x, y, s), true, 9 * s);
    const tufts = (grow: number) => 'M' + hide.map(([a, b], i) => { const [c, d] = hide[(i + 1) % hide.length]; const q = n1(Math.hypot(c - a, d - b) * 0.56 + grow); const out = (p: P): P => { const m = Math.hypot(p[0] - x, p[1] - y); return [p[0] + ((p[0] - x) / m) * grow, p[1] + ((p[1] - y) / m) * grow]; }; const [e, f] = out([a, b]); const [g, h] = out([c, d]); return `${i ? '' : `${n1(e)} ${n1(f)}`}A${q} ${q} 0 0 1 ${n1(g)} ${n1(h)}`; }).join('') + 'Z';
    const curls = Array.from({ length: 40 }, (_, i): P[] => { const u = x + (-58 + (i % 8) * 16.4 + rnd(i) * 8) * s; const v = y + (-19 + Math.floor(i / 8) * 10.4 + rnd(i + 60) * 5) * s; const c = 4.6 * s; return [[u - c, v], [u - c * 0.6, v - c * 0.85], [u + c * 0.3, v - c * 0.8], [u + c * 0.6, v], [u, v + c * 0.35]]; });
    const dew = Array.from({ length: 44 }, (_, i): P => { const a = rnd(i + 200) * Math.PI * 2; const d = Math.sqrt(rnd(i + 260)) * 0.8; return [x + Math.cos(a) * 74 * d * s, y + Math.sin(a) * 38 * d * s]; });
    return `<g transform="translate(${n1(5 * s)} ${n1(7 * s)})"><path class="wash shade" d="${tufts(1.4)}"/></g><g class="salt"><path class="ink" d="${tufts(1.5)}"/><path class="wash paper" d="${tufts(-0.4)}"/>` + `<path class="ink" d="${curls.map((c) => nib(c, { w: 1.2, step: 3 })).join('')}"/>` + `<path class="depth" d="${dew.map(([a, b], i) => { const q = n1((1.7 + rnd(i) * 1.5) * s); return `M${n1(a - Number(q))} ${n1(b)}a${q} ${q} 0 1 0 ${n1(Number(q) * 2)} 0a${q} ${q} 0 1 0 ${n1(Number(q) * -2)} 0z`; }).join('')}"/></g>`;
  };
  const bowl = (x: number, y: number, s: number) => { const o = move([[-24, -12], [-19, 2], [-8, 9], [8, 9], [19, 2], [24, -12]], x, y, s); return wash('ochre', o, true, [0.5, 1]) + ink(o, 1.8) + shape('wash water', ring(x, y - 12 * s, 24 * s, 6 * s)) + ink(ring(x, y - 12 * s, 24 * s, 6.4 * s), { w: 1.7, closed: true }) + strokes([move([[-10, -12], [-2, -13.4], [8, -11.8]], x, y, s)], 1.2, 'depth'); };
  const draw = (hills: P[], floor: [number, number, number, number], line: P[], man: string, art: string, w: number) => { const f = ring(...floor, 14); return [ink(hills, 1.6), wash('ochre', f), ink(f, { w: 1.6, closed: true }), art, thread(line, { w, taper: 0.45 }), man].join(''); };
  return {
    ref: 'Judges 6:36-40',
    wide: draw([[-130, 84], [-20, 74], [80, 86], [190, 68], [300, 80], [410, 62], [520, 72]], [205, 206, 176, 78], [[96, 90], [118, 108], [160, 104], [176, 84], [156, 70], [134, 86], [152, 112], [204, 124], [262, 112], [272, 88], [248, 78], [232, 96], [250, 124], [282, 144], [278, 166], [244, 186]], person(88, 88, 34, 0.6) + arm(88, 88, 34, [[2.2, -14], [5.6, -11], [6.4, -2]]), wool(188, 208, 1.12) + bowl(322, 226, 0.92), 3.6),
    tall: draw([[-150, 196], [-20, 178], [100, 200], [220, 166], [340, 186], [460, 158], [600, 176]], [225, 520, 206, 150], [[98, 214], [140, 258], [220, 254], [262, 214], [230, 178], [180, 210], [208, 276], [290, 316], [366, 298], [374, 248], [326, 238], [302, 286], [330, 346], [346, 400], [320, 450], [262, 486]], person(84, 208, 58, 0.6) + arm(84, 208, 58, [[2.2, -14], [6, -10], [7.4, -1]]), wool(210, 510, 1.72) + bowl(326, 612, 1.4), 5),
  };
};

// ---------- Jephthah: the road home stops short of an open door ----------
const door = (): Opening => {
  const drum = (x: number, y: number, s: number) => {
    const face = move(ring(0, 0, 25, 13, 14), x, y, s);
    const under = move([[-25, 0], [-24.4, 6], [-14, 15.6], [0, 18.6], [14, 15.6], [24.4, 6], [25, 0]], x, y, s);
    const bells = ([[-19.4, 10], [-7, 15.8], [7, 15.8], [19.4, 10]] as P[]).map((p) => ink(move(ring(p[0], p[1], 2.8, 1.9, 7), x, y, s), { w: 1.3, closed: true })).join('');
    return shape('wash shade', move(ring(6, 13, 29, 11), x, y, s)) + shape('wash ochre', [...curve(under, false, 5), ...move([[25, 0], [-25, 0]], x, y, s)], false) + ink(under, 1.8) + shape('wash paper', face) + ink(face, { w: 1.9, closed: true }) + bells + strokes([move([[-12, -3], [-2, -6], [9, -5]], x, y, s)], 1.1);
  };
  const draw = (hills: P[][], land: P[], bottom: number, house: [number, number, number], d: [number, number, number], line: P[], art: string, w: number) => {
    const [hx, hy, right] = house;
    const [dx, dy, dw] = d;
    const foot = land[0][1];
    const small: P[] = [[hx + (dx - hx) * 0.36, hy + (dy - hy) * 0.55], [hx + (dx - hx) * 0.36, hy + (dy - hy) * 0.95], [hx + (dx - hx) * 0.68, hy + (dy - hy) * 0.95], [hx + (dx - hx) * 0.68, hy + (dy - hy) * 0.55]];
    const leaf: P[] = [[dx, foot], [dx, dy], [dx - dw * 0.46, dy + dw * 0.16], [dx - dw * 0.46, foot + dw * 0.17]];
    return [...hills.map((h, i) => (i ? field('shade', h, foot + 2) : '') + ink(h, 1.6)), field('paper', land, bottom, 5), shape('wash ochre', [[hx, foot], [hx + 2, hy], [right, hy - 4], [right, foot]], false), ink([...corner(hx, foot), ...corner(hx + 2, hy), [right, hy - 4]], 2.2), ink([[hx - 6, hy], [right, hy - 7]], 2.4), ink(land, 1.7),
      shape('wash deeper', [[dx, foot], [dx, dy], [dx + dw, dy], [dx + dw, foot]], false), edges([[dx, foot], [dx, dy], [dx + dw, dy], [dx + dw, foot]], 2), shape('wash paper', leaf, false), shape('wash shade', leaf, false), edges(leaf, 1.8), strokes([[[dx - dw * 0.32, dy + dw * 0.2], [dx - dw * 0.32, foot + dw * 0.06]], [[dx - dw * 0.16, dy + dw * 0.12], [dx - dw * 0.16, foot]]], 1.1),
      shape('wash deeper', small, false), edges(small, 1.6), thread(line, { w, taper: 0.35 }), art].join('');
  };
  return {
    ref: 'Judges 11:30-40',
    wide: draw([[[-130, 112], [-60, 84], [0, 110], [70, 60], [130, 96], [190, 74], [300, 100], [520, 90]], [[-130, 160], [-40, 132], [40, 154], [120, 126], [200, 150], [320, 140], [520, 150]]], [[-130, 214], [40, 214], [200, 214], [520, 214]], 290, [206, 74, 520], [292, 122, 58], [[-130, 262], [-20, 256], [50, 238], [100, 242], [132, 262], [176, 268], [212, 254]], drum(318, 248, 1.02), 4),
    tall: draw([[[-150, 250], [-60, 180], [10, 244], [90, 140], [160, 220], [230, 170], [340, 230], [600, 200]], [[-150, 350], [-40, 290], [40, 340], [130, 276], [220, 330], [340, 300], [600, 320]]], [[-150, 496], [60, 496], [240, 496], [600, 496]], 690, [170, 214, 600], [280, 310, 104], [[-150, 640], [-20, 632], [60, 588], [30, 548], [80, 528], [150, 552], [170, 606], [216, 616]], drum(320, 598, 1.8), 5.4),
  };
};

// ---------- Eli: three times in one night a boy runs to the old man ----------
const night = (): Opening => {
  const sleeper = (x: number, y: number, s: number, dir: 1 | -1) => {
    const put = (pts: P[]) => move(pts, x, y, dir * s, s);
    const mat = put([[-58, 8], [-54, -3], [0, -6], [52, -4], [60, 7], [40, 14], [-40, 15]]);
    return shape('wash ochre', mat) + ink(mat, { w: 1.5, closed: true }) + blot(put([[34, -2], [32, -12], [22, -18], [8, -14], [-6, -17], [-20, -13], [-36, -8], [-46, -9], [-48, 0], [-20, 3], [16, 3]])) + head(...put([[42, -8]])[0], 6.4 * s);
  };
  /** The boy has sat up on his mat. */
  const awake = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const mat = put([[-58, 8], [-54, -3], [0, -6], [52, -4], [60, 7], [40, 14], [-40, 15]]);
    return shape('wash ochre', mat) + ink(mat, { w: 1.5, closed: true }) + blot(put([[24, 3], [25, -14], [20, -30], [12, -37], [4, -32], [2, -18], [-8, -15], [-18, -19], [-28, -10], [-40, -3], [-42, 3], [-10, 4]])) + head(...put([[11, -47]])[0], 8 * s);
  };
  const lamp = (x: number, y: number, k: number) => ink([[x, y], [x + 0.6, y - 40 * k]], 2) + ink([[x - 9 * k, y + 1], [x, y - 4 * k], [x + 9 * k, y + 1]], 1.7) + blot(move([[-11, -46], [11, -46], [17, -49], [9, -39], [-7, -39]], x, y, k)) + shape('wash ochre', move([[13, -48], [10, -55], [14, -65], [18, -55], [16, -49]], x, y, k)) + ink(move([[13, -48], [10, -55], [14, -65], [18, -55], [16, -49]], x, y, k), 1.2);
  const draw = (box: [number, number, number, number], light: [number, number, number, number], runs: P[], old: string, boy: string, lampArt: string, w: number) => {
    const [L, R, top, bottom] = box;
    return [field('deep', [[L, top], [R, top]], bottom, 6), shape('wash glow', ring(...light, 13)), thread(runs, { w, taper: 0.3 }), old, boy, lampArt].join('');
  };
  return {
    ref: '1 Samuel 3:1-10',
    wide: draw([-130, 520, -60, 289], [318, 204, 92, 70], [[264, 218], [206, 246], [146, 262], [128, 252], [146, 236], [206, 214], [252, 200], [246, 184], [176, 190], [110, 222], [90, 218], [110, 186], [184, 156], [262, 152], [258, 130], [168, 120], [84, 162], [62, 214], [44, 210], [44, 150], [104, 78], [216, 44], [306, 70], [322, 124], [316, 162]], sleeper(72, 248, 0.96, -1), awake(312, 214, 0.76), lamp(368, 196, 0.86), 3.5),
    tall: draw([-150, 600, -130, 689], [310, 236, 142, 134], [[236, 264], [150, 330], [84, 450], [92, 566], [126, 570], [150, 480], [200, 360], [254, 292], [276, 312], [246, 420], [182, 510], [172, 566], [206, 578], [250, 500], [290, 380], [314, 294], [338, 312], [328, 430], [272, 530], [252, 590], [292, 600], [356, 500], [394, 380], [380, 296], [340, 260]], sleeper(150, 616, 1.6, -1), awake(290, 244, 1.2), lamp(392, 220, 1.5), 4.8),
  };
};

// ---------- Hannah: a little robe, made a little larger every year ----------
const robe = (): Opening => {
  const cut: P[] = [[-13, -88], [0, -81], [13, -88], [30, -83], [54, -58], [74, -30], [57, -17], [34, -42], [33, 0], [40, 46], [47, 86], [0, 92], [-47, 86], [-40, 46], [-33, 0], [-34, -42], [-57, -17], [-74, -30], [-54, -58], [-30, -83]];
  const draw = (x: number, y: number, s: number, bigger: number[], needle: [number, number, number, number], tail: P[], w: number) => {
    const put = (k: number, dy = 0) => move(cut, x, y + dy, s * k);
    const [nx, ny, nl, deg] = needle;
    const pin = (pts: P[]) => move(turn(pts, deg), nx, ny, nl);
    const inside = move([[-42, 75], [-21, 79.4], [0, 81], [21, 79.4], [42, 75]], x, y, s);
    const seams = ([[[-51, -21], [-59, -29], [-67, -38]], [[51, -21], [59, -29], [67, -38]], [[-15, -80], [0, -71], [15, -80]]] as P[][]).map((l) => move(l, x, y, s));
    return [...bigger.map((k) => { const o = curve(put(k, (k - 1) * 84 * s), true, 3); return `<path class="ink" d="${Array.from({ length: Math.floor(o.length / 6) }, (_, i) => nib([o[i * 6], o[i * 6 + 3]], { w: 1.4, step: 9 })).join('')}"/>`; }),
      wash('water', put(1), true, [5, 5]), shape('wash paper', put(1)), ink(put(1), { w: 2.2, closed: true, step: 5 }), strokes(([[[-18, -28], [-16, 10], [-22, 58]], [[15, -32], [19, 14], [18, 56]], [[-2, -40], [1, 6], [-3, 42]]] as P[][]).map((l) => move(l, x, y, s)), 1.2),
      ...seams.map((l) => stitches(l, w * 0.8, 6, 4.4)), stitches(inside, w * 0.95, 8, 5.4), thread(tail, { w: w * 0.8, taper: 0.3 }),
      shape('ink', pin([[-1, -0.028], [-0.9, -0.05], [-0.2, -0.045], [1, 0], [-0.2, 0.045], [-0.9, 0.05], [-1, 0.028]]), false), shape('wash paper', pin([[-0.9, 0], [-0.84, -0.022], [-0.7, 0], [-0.84, 0.022]]), false)].join('');
  };
  return {
    ref: '1 Samuel 1:27-28; 2:18-19',
    wide: draw(182, 116, 1.02, [1.16, 1.32], [338, 226, 32, -52], [[224.8, 192.5], [250, 196], [270, 214], [262, 240], [276, 264], [302, 266], [319, 251]], 3.8),
    tall: draw(212, 262, 1.94, [1.18, 1.36], [384, 566, 54, -58], [[293.5, 407.5], [330, 420], [346, 470], [306, 520], [290, 580], [318, 632], [346, 634], [357, 611]], 5.4),
  };
};

// ---------- Ruth: three cords twist together; one turns back, and two go on as one ----------
const twine = (): Opening => {
  const home = () => shape('wash paper', [[-8.4, 0], [-8.6, -11.4], [9, -11.6], [8.4, 0]], false) + house();
  const strand = (path: P[], phase: number, by: number, turnLength: number, from = 0, to = 1): P[] => { const l = curve(path, false, 4); let run = 0; return l.map((p, i): P => { if (i) run += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]]; const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const o = Math.sin((run / turnLength) * Math.PI * 2 + phase) * by; return [p[0] - ((b[1] - a[1]) / n) * o, p[1] + ((b[0] - a[0]) / n) * o]; }).slice(Math.floor(from * l.length), Math.ceil(to * l.length)).filter((_, i, all) => i % 2 === 0 || i === all.length - 1); };
  const stalks = (x0: number, x1: number, y: number, h: number, n: number) => { const all = Array.from({ length: n }, (_, i): [number, number, number] => [x0 + ((x1 - x0) * i) / n + rnd(i) * 3, h * (0.8 + rnd(i + 30) * 0.4), (rnd(i + 60) - 0.3) * h * 0.24]); return strokes(all.map(([x, k, l]): P[] => [[x, y], [x + l * 0.3, y - k * 0.6], [x + l, y - k]]), 1.3) + `<path class="wash ochre" d="${all.map(([x, k, l]) => `M${n1(x + l)} ${n1(y - k - h * 0.2)}l${n1(h * 0.08)} ${n1(h * 0.15)}l${n1(h * -0.07)} ${n1(h * 0.17)}l${n1(h * -0.09)} ${n1(h * -0.15)}z`).join('')}"/>` + strokes(all.map(([x, k, l]): P[] => [[x + l, y - k * 0.96], [x + l + h * 0.05, y - k - h * 0.3]]), 0.9); };
  const draw = (hills: P[][], land: P[], bottom: number, start: P[], back: P[], on: P[], people: string, art: string, by: number, len: number, w: number) => [...hills.map((h, i) => (i ? '' : field('shade', h, land[0][1] + 40)) + ink(h, 1.5)), field('paper', land, bottom, 5), ink(land, 1.7), art,
    thread([...strand(start, 0, by, len), ...back], { w, taper: 0.3 }), ...[2.1, 4.2].map((phase) => thread([...strand(start, phase, by, len), ...strand(on, phase, by * 0.8, len)], { w, taper: 0.3 })), people].join('');
  return {
    ref: 'Ruth 1:14-22',
    wide: draw([[[-130, 96], [-70, 52], [-20, 84], [40, 40], [96, 78], [150, 66], [230, 104], [330, 98], [520, 104]]], [[-130, 128], [-20, 122], [90, 130], [200, 122], [310, 112], [410, 104], [520, 108]], 289,
      [[-130, 236], [-60, 250], [10, 262], [76, 256], [128, 240]], [[142, 222], [130, 198], [92, 184], [40, 180], [10, 162], [34, 146], [50, 130]], [[134, 240], [180, 246], [236, 236], [272, 208], [264, 178], [282, 150], [318, 132], [342, 118]],
      person(74, 184, 38, -1) + person(214, 238, 46, 0.6) + person(238, 238, 46, 0.8), at(330, 108, home(), 0.9) + at(350, 106, home(), 1.05) + at(372, 107, home(), 0.85) + stalks(300, 384, 288, 40, 24), 5, 34, 3.2),
    tall: draw([[[-150, 250], [-70, 150], [-10, 226], [70, 120], [140, 210], [220, 186], [320, 250], [440, 236], [600, 250]]], [[-150, 300], [-20, 288], [100, 304], [220, 290], [340, 268], [450, 256], [600, 262]], 689,
      [[-150, 590], [-60, 616], [30, 632], [110, 616], [168, 580]], [[186, 548], [164, 502], [104, 480], [44, 456], [28, 410], [64, 366], [66, 308]], [[180, 580], [236, 590], [310, 566], [350, 512], [330, 450], [284, 404], [300, 352], [350, 314], [374, 278]],
      person(98, 478, 64, -1) + person(258, 580, 78, 0.6) + person(300, 574, 78, 0.8), at(362, 262, home(), 1.4) + at(394, 258, home(), 1.7) + at(428, 258, home(), 1.3) + stalks(330, 446, 688, 70, 22), 8, 54, 4.4),
  };
};

export const MORE: Record<string, () => Opening> = {
  'curious/29-joseph': pit,
  'curious/155-leah-and-rachel': sisters,
  'curious/10-out-of-egypt': sea,
  'curious/44-moses': bush,
  'curious/163-the-plagues-and-passover': doorway,
  'curious/143-the-golden-calf': tablets,
  'curious/22-feasts-of-israel': booth,
  'curious/74-wilderness-years': pole,
  'curious/171-korah': apart,
  'curious/91-miriam': river,
  'curious/82-balaam': donkey,
  'curious/159-joshua': heap,
  'curious/93-caleb': mountain,
  'curious/26-the-promised-land': border,
  'curious/69-rahab': cord,
  'curious/170-achan': hidden,
  'curious/43-gideon-and-samson': fleece,
  'curious/156-jephthah': door,
  'curious/105-eli': night,
  'curious/129-hannah': robe,
  'curious/38-ruth': twine,
};

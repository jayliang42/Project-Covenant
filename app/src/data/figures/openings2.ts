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

// ---------- Joseph: an empty pit, his coat left at the top, and the rope that will take him to Egypt ----------
const pit = (): Opening => {
  /** A long robe that lies on the ground beside the pit, sleeves out. (x, y) is the middle of its hem. */
  const coat = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(turn(pts, -9), x, y, s);
    const o = put([[-7, -62], [0, -58], [7, -62], [18, -58], [34, -42], [45, -27], [36, -20], [16, -38], [17, -8], [21, 22], [25, 48], [0, 52], [-25, 48], [-21, 22], [-17, -8], [-16, -38], [-36, -20], [-45, -27], [-34, -42], [-18, -58]]);
    const band = (a: number, half: number, cls: 'deep' | 'ochre' | 'deeper') => shape(`wash ${cls}`, put([[-half, a], [half, a], [half + 0.8, a + 4.4], [-half - 0.8, a + 4.4]]), false);
    const cuff = (dir: 1 | -1, a: number, b: number, cls: string) => shape(`wash ${cls}`, put(([[a, b], [a + 3.4, b + 4], [a - 5.4, b + 12.2], [a - 9, b + 8.4]] as P[]).map(([u, v]): P => [u * dir, v])), false);
    return shape('wash paper', o) + band(-48, 16.4, 'ochre') + band(-39.6, 16, 'deeper') + band(-31.2, 16, 'ochre') + band(-22.8, 16, 'deeper') + band(-14.4, 17, 'ochre') + band(-6, 17.6, 'deeper') + band(2.4, 18.4, 'ochre') + band(10.8, 19.4, 'deeper') + band(19.2, 20.4, 'ochre') + band(27.6, 21.4, 'deeper') + band(36, 22.6, 'ochre') + ([1, -1] as const).map((d) => cuff(d, 39, -34.6, 'deeper') + cuff(d, 32.4, -43, 'ochre')).join('') + ink(o, { w: 1.6, closed: true });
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
    wide: draw([[-130, 66], [-40, 70], [60, 66], [150, 68], [196, 70], [234, 70], [280, 66], [360, 70], [440, 66], [520, 68]], 290, 215, 70, 17, 58, 268, [[520, 62], [420, 61], [330, 63], [250, 62], [226, 66], [217, 82], [216, 140], [219, 190], [216, 231]], 36, coat(112, 49, 0.68), 3.8),
    tall: draw([[-150, 150], [-40, 156], [80, 150], [190, 154], [252, 156], [306, 156], [360, 150], [440, 156], [520, 150], [600, 152]], 690, 279, 156, 26, 92, 650, [[600, 142], [470, 144], [380, 141], [320, 142], [290, 150], [281, 180], [280, 320], [285, 460], [284, 592]], 58, coat(122, 116, 1.2), 5),
  };
};

// ---------- Leah and Rachel: the thread is a rope, and each sister pulls ----------
const sisters = (): Opening => {
  const pull = (x: number, y: number, h: number, dir: 1 | -1, rope: P) => {
    const s = h / 24;
    const sh: P = [x - dir * 3 * s, y - 15 * s];
    return shape('ink', move([[-3, 0], [-6.6, -8], [-8, -15], [-5.4, -17.8], [-2, -15.6], [0.6, -8], [5.6, 0], [1, 0.8]], x, y, dir * s, s), true, 2) + head(x - dir * 6.6 * s, y - 21 * s, 3 * s) + ink([sh, [(sh[0] + rope[0]) / 2, (sh[1] + rope[1]) / 2 + 1.5 * s], rope], 2 * Math.sqrt(s));
  };
  return {
    ref: 'Genesis 29:31-35; 30:1-8',
    wide: [
      field('ochre', [[-130, 236], [-20, 232], [90, 238], [195, 246], [300, 238], [410, 232], [520, 236]], 288, 5), ink([[-130, 236], [-20, 232], [90, 238], [195, 246], [300, 238], [410, 232], [520, 236]], 1.8),
      at(24, 130, tent(), 0.5), at(362, 128, tent(), 0.5), ink([[-130, 132], [-20, 128], [100, 133], [190, 130], [300, 133], [400, 128], [520, 131]], 1.1),
      pull(118, 246, 66, 1, [140, 205]), pull(272, 246, 66, -1, [250, 205]),
      thread([[60, 270], [84, 274], [116, 268], [136, 250], [142, 226], ...corner(142, 204), [196, 206.5], ...corner(248, 204), [248, 226], [256, 250], [276, 268], [310, 274], [334, 268]], { w: 4, taper: 0.4 }),
      person(76, 248, 36), person(54, 250, 31), person(34, 249, 27), person(16, 250, 20), person(342, 246, 68),
    ].join(''),
    tall: [
      field('ochre', [[-150, 660], [-20, 604], [100, 544], [220, 470], [330, 390], [450, 300], [600, 210]], 690, 5), ink([[-150, 660], [-20, 604], [100, 544], [220, 470], [330, 390], [450, 300], [600, 210]], 2.1),
      at(70, 210, tent(), 0.9), at(128, 200, tent(), 0.7), ink([[-150, 214], [0, 208], [150, 202], [300, 178], [450, 170], [600, 150]], 1.4),
      pull(150, 536, 96, 1, [186, 468]), pull(312, 424, 96, -1, [282, 366]),
      thread([[92, 646], [132, 640], [172, 606], [194, 560], [192, 510], ...corner(187, 467), [236, 420], ...corner(281, 366), [276, 404], [290, 452], [330, 470], [376, 450]], { w: 5.4, taper: 0.4 }),
      person(100, 570, 54), person(74, 590, 46), person(48, 606, 40), person(26, 620, 30), person(392, 368, 100),
    ].join(''),
  };
};

// ---------- Out of Egypt: a dry road through the sea, and a people walking along it ----------
const sea = (): Opening => {
  const draw = (shore: P[], mid: P[], near: number, far: number, wall: number, bottom: number, waves: number, count: number, tallest: number, w: number, box: [number, number, number]) => {
    const line = curve(mid, false, 6);
    const side = (dir: 1 | -1, more: number): P[] => line.map(([x, y], i) => { const t = 1 - i / (line.length - 1); const k = (far + (near - far) * t ** 1.5) * dir; return [x + k * (1 + more * 0.9), y - more * wall * (0.12 + 0.88 * t)]; });
    const band = (dir: 1 | -1) => shape('wash deeper', [...side(dir, 0), ...side(dir, 1).reverse()], false) + `<path class="ink" d="${nib(side(dir, 0).filter((_, i) => i % 5 === 0), { w: 1.6, step: 9 })}${nib(side(dir, 1).filter((_, i) => i % 5 === 0), { w: 1.9, step: 9 })}"/>`;
    const falls = [1, -1].flatMap((dir) => side(dir as 1, 0.12).flatMap((p, i): P[][] => (i % 4 ? [] : [[p, side(dir as 1, 0.8)[i]]])));
    const people = Array.from({ length: count }, (_, i): [number, number, number] => { const t = (i + 0.4) / count; const u = 1 - (1 - t) ** 1.45; const q = Math.min(line.length - 1, Math.floor(u * (line.length - 6))); const f = 1 - q / line.length; const h = tallest * (0.2 + 0.8 * f ** 1.5) * (0.8 + rnd(i) * 0.3); return [line[q][0] + (rnd(i + 70) - 0.5) * 1.25 * (far + (near - far) * f ** 1.5), line[q][1] + (rnd(i + 140) - 0.5) * 3, h]; }).filter((p) => p[1] < bottom - 8).sort((a, b) => a[1] - b[1]);
    const [x0, x1, y0] = box;
    // The page starts again under a hand-cut edge.
    const page = field('paper', [[x0 - 40, bottom - 3], [x0 * 0.4, bottom + 2], [(x0 + x1) / 2, bottom - 2], [x1 * 0.8, bottom + 3], [x1 + 60, bottom - 2]], bottom + 160);
    const edge = (x: number, y: number) => Math.min(...line.map((p) => Math.hypot(p[0] - x, p[1] - y)));
    const ripples = Array.from({ length: waves }, (_, i): P[] => { const x = x0 + rnd(i * 3) * (x1 - x0); const y = y0 + rnd(i * 3 + 1) * (bottom - 20 - y0); const l = 16 + 26 * ((y - y0) / (bottom - y0)); return edge(x + l / 2, y) < near * 2.3 + wall * 0.7 ? [] : [[x, y], [x + l * 0.3, y - 2.6], [x + l * 0.62, y + 0.6], [x + l, y - 1.6]]; }).filter((s) => s.length);
    return [field('water', shore, bottom, 5), ink(shore, 1.8), shape('wash paper', [...side(-1, 0), ...side(1, 0).reverse()], false), band(-1), band(1), strokes(falls, 1.1, 'depth'), strokes(ripples, 1.3, 'depth'), thread([...mid, ...mid.slice(-1).flatMap(([x, y]): P[] => [[x + near * 0.7, y - near * 0.42], [x + near * 2.4, y - near * 0.62]])], { w, taper: 0.55 }), page, crowd(people)].join('');
  };
  return {
    ref: 'Exodus 14:21-22, 29',
    wide: draw([[-130, 58], [-20, 50], [90, 54], [200, 46], [300, 48], [400, 42], [520, 50]], [[52, 336], [112, 268], [178, 224], [236, 186], [246, 148], [224, 114], [232, 80], [262, 48]], 46, 5, 34, 290, 46, 74, 24, 4, [-125, 480, 66]),
    tall: draw([[-150, 176], [-20, 164], [100, 170], [220, 158], [340, 162], [450, 152], [600, 164]], [[84, 780], [160, 652], [242, 568], [310, 496], [318, 420], [258, 350], [214, 284], [246, 216], [300, 160]], 74, 7, 58, 690, 54, 88, 34, 5.4, [-145, 560, 190]),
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
  const draw = (box: [number, number, number], bottom: number, wall: [number, number, number], door: [number, number, number, number], far: [number, number, number][], inside: string, w: number) => {
    const [L, R, top] = box;
    const [wx, wy, wr] = wall;
    const [dx, dy, dw, foot] = door;
    const mark = (x: number, y: number, s: number) => shape('wash shade', [[x, y], [x + 1, y - 22 * s], [x + 30 * s, y - 23 * s], [x + 30 * s, y]], false) + edges([[x, y], [x + 1, y - 22 * s], [x + 30 * s, y - 23 * s], [x + 30 * s, y]], 1.3) + shape('wash glow', [[x + 11 * s, y], [x + 11 * s, y - 13 * s], [x + 19 * s, y - 13 * s], [x + 19 * s, y]], false) + `<path class="thread" d="${nib([[x + 10 * s, y - 1], [x + 10 * s, y - 13 * s]], { w: 2.4 * s })}${nib([[x + 20 * s, y - 1], [x + 20 * s, y - 13 * s]], { w: 2.4 * s })}${nib([[x + 8 * s, y - 14.6 * s], [x + 22 * s, y - 15 * s]], { w: 2.6 * s })}"/>`;
    const bricks = Array.from({ length: 16 }, (_, i): P[] => { const x = wx + 16 + rnd(i) * (wr - wx - 40); const y = wy + 24 + rnd(i + 60) * (foot - wy - 40); return x > dx - w * 3.4 && x < dx + dw + w * 2 ? [] : [[x, y], [x + 11, y - 0.6], [x + 20, y + 0.3]]; }).filter((b) => b.length);
    return [field('deep', [[L, top], [R, top]], bottom, 6), field('paper', [[L, foot - 2], [wx, foot + 1], [dx, foot + 2], [R, foot]], bottom + 6, 6), ink([[L, foot - 2], [wx, foot + 1], [dx, foot + 2], [R, foot]], 1.7),
      ...far.map((f) => mark(...f)),
      shape('wash shade', [[wx, foot + 1], [wx + 2, wy], [wr, wy - 4], [wr, foot + 1]], false), ink([...corner(wx, foot + 1), ...corner(wx + 2, wy), [wr, wy - 4]], { w: 2.2, step: 8 }), ink([[wx - 6, wy], [(wx + wr) / 2, wy - 5], [wr, wy - 7]], 2.4), strokes(bricks, 1.2),
      shape('wash glow', [[dx, foot], [dx, dy], [dx + dw, dy - 1], [dx + dw, foot]], false), inside, ink([[dx, foot], [dx + 0.6, dy]], 1.6), ink([[dx + dw, foot], [dx + dw - 0.4, dy]], 1.6), ink([[dx, dy], [dx + dw, dy - 1]], 1.6),
      thread([[dx - w * 0.72, foot - 6], [dx - w * 0.6, (dy + foot) / 2], [dx - w * 0.8, dy + 2]], { w, taper: 0.25, step: 9 }), thread([[dx + dw + w * 0.7, foot - 4], [dx + dw + w * 0.82, (dy + foot) / 2], [dx + dw + w * 0.6, dy + 4]], { w, taper: 0.25, step: 9 }), thread([[dx - w * 1.7, dy - w * 0.9], [dx + dw * 0.5, dy - w * 1.15], [dx + dw + w * 1.8, dy - w * 0.95]], { w: w * 1.12, taper: 0.25, step: 9 })].join('');
  };
  const staff = (x: number, y: number, h: number, side: 1 | -1) => person(x, y, h) + arm(x, y, h, [[side * 6.4, 0], [side * 6.8, -23]], 1.4) + arm(x, y, h, [[side * 2, -14], [side * 6.6, -12.6]], 1.8);
  return {
    ref: 'Exodus 12:7-13, 22-23',
    wide: draw([-130, 520, -60], 290, [128, 66, 520], [208, 146, 92, 262], [[74, 261, 0.95], [28, 260, 0.9], [-18, 261, 0.95], [-70, 260, 0.9], [-120, 260, 0.9]], staff(232, 260, 68, -1) + staff(280, 261, 62, 1) + person(256, 262, 38), 8.4),
    tall: draw([-150, 600, -130], 690, [112, 236, 600], [188, 400, 166, 636], [[58, 635, 1.45], [-12, 634, 1.5], [-80, 634, 1.4], [-146, 634, 1.4]], staff(232, 633, 126, -1) + staff(316, 634, 114, 1) + person(274, 637, 72), 13),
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
  const draw = (box: [number, number, number, number], b: [number, number, number, number], moon: [number, number, number], stars: P[], people: string, k: number, w: number) => {
    const [L, R, top] = box;
    const [x0, x1, y, foot] = b;
    const post = (x: number, lean: number) => { const p: P[] = [[x - 3.4 * k + lean, y - 10 * k], [x + 3 * k + lean, y - 10 * k], [x + 3.6 * k, foot], [x - 3.4 * k, foot]]; return shape('wash ochre', p, false) + edges(p, 1.6); };
    const leaves = shape('wash deeper', [[x0 - 34 * k, y + 4 * k], [x0 - 22 * k, y - 15 * k], [x0 + 20 * k, y - 25 * k], [(x0 + x1) / 2, y - 30 * k], [x1 - 20 * k, y - 25 * k], [x1 + 24 * k, y - 14 * k], [x1 + 34 * k, y + 5 * k], [x1, y + 1], [(x0 + x1) / 2, y - 4 * k], [x0, y + 1]]);
    const n = Math.round((x1 - x0) / (17 * k));
    const lash = Array.from({ length: n * 2 + 1 }, (_, i): P => [x0 + ((x1 - x0) * i) / (n * 2), y + (i % 2 ? 7 : -8) * k]);
    return [field('deep', [[L, top], [R, top]], foot - 4 * k, 6), '<g class="salt">' + shape('wash paper', ring(moon[0], moon[1], moon[2], moon[2])) + '</g>', ...stars.map(([a, c]) => star(a, c, 2.6 * k)), ink([[L, foot + 1], [x0, foot + 3], [x1, foot], [R, foot + 2]], 1.7),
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
    const snake = Array.from({ length: n + 1 }, (_, i): P => [x + (i % 2 ? 1 : -1) * r * (1 - (i / n) * 0.25), foot - 26 - ((foot - 26 - top) * i) / n]);
    const line = curve(snake, false, 3);
    // Every second pass goes behind the pole.
    const front: P[][] = [];
    for (let i = 0; i < n; i += 2) front.push(line.filter(([, y]) => y <= snake[i][1] + 1 && y >= snake[i + 1][1] - 1));
    const [hx, hy] = snake[n];
    const tip = move([[-5, 4], [-7, -4], [-3, -11], [5, -14], [12, -19], [21, -19], [30, -12], [22, -8], [12, -7], [5, -3], [4, 4]], hx, hy, w / 6.5);
    const rod = [[x - w * 0.42, foot], [x - w * 0.36, top - w * 2.6], [x + w * 0.4, top - w * 2.7], [x + w * 0.44, foot]] as P[];
    return [ink(land, 1.7), thread([...way, ...snake.slice(0, 2)], { w: w * 0.62, taper: 0.5 }), thread(snake, { w, taper: 0.15 }), shape('wash ochre', rod, false), edges(rod, 1.6), ...front.map((f) => thread(f, { w, taper: 0 })), shape('thread', tip), strokes([move([[28, -12.4], [35, -13], [39, -16]], hx, hy, w / 6.5), move([[34, -13], [39, -10.6]], hx, hy, w / 6.5)], 1.2), people].join('');
  };
  const up = (x: number, y: number, h: number, dir: 1 | -1) => person(x, y, h, -dir * 0.6) + arm(x, y, h, [[dir * 2, -14.6], [dir * 7, -18], [dir * 10, -24]]);
  const sit = (x: number, y: number, h: number, dir: 1 | -1) => blot(move([[-8, 0], [-7, -8], [-3.6, -14], [0.4, -14.6], [3.6, -8], [12, -3], [14, 0], [0, 0.8]], x, y, (dir * h) / 24, h / 24)) + head(x - (dir * 2.4 * h) / 24, y - (18 * h) / 24, (3 * h) / 24);
  const lies = (x: number, y: number, h: number, dir: 1 | -1) => blot(move([[-24, 0], [-22, -4], [-8, -6], [2, -9], [7, -14], [11, -13], [12, -5], [14, 0], [-6, 1]], x, y, (dir * h) / 24, h / 24)) + head(x + (dir * 7.6 * h) / 24, y - (18 * h) / 24, (3 * h) / 24);
  return {
    ref: 'Numbers 21:4-9',
    wide: draw(236, 262, 62, 3, 24, 8.5, [[-130, 96], [-20, 100], [64, 92], [122, 110], [104, 142], [40, 146], [18, 172], [64, 194], [140, 190], [168, 214], [122, 240], [84, 264], [140, 280], [206, 276], [222, 256]], [[-130, 74], [0, 68], [120, 76], [240, 68], [360, 74], [520, 68]],
      up(184, 252, 30, 1) + sit(152, 264, 30, 1) + up(292, 256, 32, -1) + up(318, 250, 27, -1) + sit(340, 266, 30, -1) + lies(292, 282, 28, -1)),
    tall: draw(250, 632, 214, 4, 40, 13, [[-150, 226], [-20, 232], [90, 222], [160, 250], [130, 306], [40, 318], [30, 366], [110, 396], [170, 430], [130, 484], [40, 510], [44, 580], [120, 622], [196, 648], [228, 618]], [[-150, 176], [0, 166], [120, 180], [260, 166], [400, 176], [600, 166]],
      up(170, 590, 52, 1) + sit(118, 660, 52, 1) + up(338, 606, 56, -1) + up(384, 592, 48, -1) + sit(408, 646, 50, -1) + lies(330, 676, 48, -1)),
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
    wide: draw([[[-130, 92], [-20, 84], [80, 92], [180, 74], [290, 60], [400, 40], [520, 30]], [[-130, 262], [-20, 254], [80, 260], [180, 252], [280, 262], [390, 254], [520, 262]]], 289,
      reeds([[196, 262, 96, -6], [212, 266, 128, -4], [230, 264, 84, -10]], 1) + basket(272, 216, 1.12) + reeds([[312, 266, 118, 8], [328, 262, 158, 6], [344, 268, 100, 12], [362, 264, 136, 10], [384, 266, 92, 12], [430, 262, 120, 10], [470, 264, 96, 12]], 1) + blades([[186, 262, 50, -16], [204, 264, 62, -10], [222, 266, 44, 14], [240, 266, 34, -12], [304, 266, 46, -14], [320, 266, 74, 12], [336, 264, 60, -12], [352, 268, 78, 16], [373, 266, 58, 14], [394, 264, 50, 18], [450, 264, 60, 12]], 1),
      [[63, 72], [84, 96], [70, 126], [92, 156], [140, 166], [176, 186], [206, 206], [246, 212]], person(54, 88, 31, 0.8) + arm(54, 88, 31, [[2, -14.6], [5, -15], [7.4, -12.6]]), 3.6, [ripple(120, 118, 30), ripple(200, 106, 24), ripple(10, 180, 34), ripple(60, 220, 30), ripple(156, 224, 28), ripple(300, 100, 30), ripple(-70, 150, 34), ripple(430, 110, 34), ripple(364, 84, 24)]),
    tall: draw([[[-150, 190], [-20, 178], [90, 188], [210, 160], [330, 134], [460, 104], [600, 86]], [[-150, 632], [-20, 620], [90, 630], [210, 618], [330, 632], [450, 620], [600, 630]]], 689,
      reeds([[118, 634, 214, -10], [146, 640, 286, -8], [172, 632, 184, -16]], 1.5) + basket(250, 530, 1.9) + reeds([[330, 640, 262, 12], [354, 632, 350, 8], [382, 644, 220, 18], [410, 636, 300, 14], [444, 640, 190, 18], [510, 634, 270, 16]], 1.5) + blades([[104, 636, 110, -34], [132, 638, 140, -20], [160, 638, 96, 30], [186, 640, 70, 26], [318, 642, 96, -30], [342, 640, 170, 22], [368, 640, 130, -24], [396, 642, 170, 34], [428, 640, 120, 30]], 1.5),
      [[93, 158], [126, 200], [100, 262], [140, 324], [226, 350], [262, 396], [222, 440], [186, 478], [206, 520]], person(76, 186, 52, 0.8) + arm(76, 186, 52, [[2, -14.6], [5, -15], [7.6, -12.8]]), 5, [ripple(190, 250, 50), ripple(300, 210, 44), ripple(20, 340, 54), ripple(60, 440, 50), ripple(290, 320, 48), ripple(30, 540, 46), ripple(-110, 280, 54), ripple(520, 260, 50)]),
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
    return [ink(range, 1.3), town(...city), field('ochre', front, bottom, 5), shape('wash shade', shade, true, 6), ink(front, 2), strokes(cracks, 1.4), thread(path, { w, taper: 0.55 }), person(x, y, h, 0.7), arm(x, y, h, [[2.4, -14], [6.6, -13.4]], 2), arm(x, y, h, [[7.4, 0.4], [6.6, -19]], 1.6)].join('');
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
  const draw = (left: number, right: number, top: number, foot: number, win: [number, number, number, number], line: P[], block: [number, number], hills: P[][], her: number, w: number) => {
    const [x, y, ww, hh] = win;
    const [bw, bh] = block;
    const joints: P[][] = [];
    for (let j = 1; top + j * bh < foot; j++) for (let i = 0; left + i * bw < right; i++) {
      const a = left + 8 + i * bw + (j % 2) * bw * 0.45 + rnd(i + j * 17) * bw * 0.3;
      const b = top + j * bh + (rnd(i * 5 + j) - 0.5) * 5;
      if (rnd(i * 3 + j * 11) < 0.42 || (a > x - bw && a < x + ww + 14 && b > y - 16 && b < y + hh + 16)) continue;
      joints.push(rnd(i + j) > 0.35 ? [[a, b], [a + bw * 0.3, b - 1], [a + bw * 0.6, b + 0.6]] : [[a + bw * 0.6, b - bh * 0.8], [a + bw * 0.6, b], [a, b + 0.6]]);
    }
    const wall: P[] = [[left, foot], [left + 3, (top + foot) / 2], [left + 7, top], [right, top - 5], [right, foot]];
    const frame: P[] = [[x, y + hh], [x + 1, y], [x + ww, y - 1], [x + ww, y + hh]];
    return [...hills.map((h) => ink(h, 1.5)), shape('wash ochre', wall, false), ink([[left, foot], [left + 3, (top + foot) / 2], [left + 7, top]], 2.2), ink([[left - 3, top], [(left + right) / 2, top - 2], [right, top - 6]], 2.4), strokes(joints, 1.4),
      shape('wash deeper', frame, false), person(x + ww * 0.52, y + hh + her * 0.34, her), shape('wash ochre', [[x - 6, y + hh], [x + ww + 6, y + hh], [x + ww + 6, y + hh + her * 0.5], [x - 6, y + hh + her * 0.5]], false), edges(frame, 2), ink([[x - 6, y + hh + 1], [x + ww + 7, y + hh]], 3),
      thread(line, { w, taper: 0.2 }), ink([[Math.min(-150, left - 60), foot + 2], [left, foot + 1], [right, foot + 3]], 1.8)].join('');
  };
  const flax = (x: number, y: number, k: number, n: number) => strokes(Array.from({ length: n }, (_, i): P[] => [[x + i * 2.6 * k, y + rnd(i) * 3], [x + 20 * k + i * 2.2 * k, y - (4 + rnd(i + 4) * 5) * k], [x + (44 + rnd(i + 8) * 9) * k + i * 1.8 * k, y - (2 + rnd(i + 12) * 7) * k]]), 1.2);
  return {
    ref: 'Joshua 2:15-21',
    wide: draw(104, 520, 34, 268, [236, 76, 42, 50], [[256, 124], [257, 128], [254, 142], [258, 176], [253, 208], [257, 238], [250, 258], [232, 272], [208, 270], [212, 260], [230, 264], [236, 276], [206, 284], [176, 280]], [46, 24], [[[-130, 196], [-60, 150], [-10, 184], [36, 140], [70, 176], [104, 158]], [[-130, 232], [-20, 212], [50, 226], [104, 210]]], 50, 4) + flax(292, 30, 1, 11),
    tall: draw(92, 600, 86, 650, [240, 156, 76, 92], [[276, 244], [278, 252], [273, 280], [280, 350], [270, 430], [279, 510], [272, 580], [276, 620], [254, 650], [212, 654], [210, 634], [246, 632], [262, 656], [220, 676], [160, 672]], [78, 42], [[[-150, 420], [-70, 330], [-10, 396], [40, 318], [92, 366]], [[-150, 520], [-20, 480], [50, 506], [92, 484]]], 92, 5.4) + flax(330, 80, 1.7, 11),
  };
};

// ---------- Achan: something is buried in the tent, and one thread shows ----------
const hidden = (): Opening => {
  const draw = (x: number, foot: number, half: number, high: number, bottom: number, spot: [number, number, number], line: P[], land: P[], others: string, w: number) => {
    const [px, py, k] = spot;
    const top = foot - high;
    const l: P[] = [[x - half, foot], [x - half * 0.56, foot - high * 0.6], [x, top]];
    const rr: P[] = [[x, top], [x + half * 0.58, foot - high * 0.6], [x + half, foot]];
    const inL: P[] = [[x - 2, top + high * 0.16], [x - half * 0.26, foot - high * 0.38], [x - half * 0.46, foot + 2]];
    const inR: P[] = [[x + 2, top + high * 0.16], [x + half * 0.28, foot - high * 0.38], [x + half * 0.5, foot + 2]];
    const seams: P[][] = [[[x - half * 0.3, foot - high * 0.72], [x - half * 0.48, foot - high * 0.36], [x - half * 0.66, foot - 2]], [[x - half * 0.52, foot - high * 0.52], [x - half * 0.68, foot - high * 0.24], [x - half * 0.82, foot - 2]], [[x + half * 0.32, foot - high * 0.72], [x + half * 0.5, foot - high * 0.36], [x + half * 0.68, foot - 2]], [[x + half * 0.54, foot - high * 0.52], [x + half * 0.7, foot - high * 0.24], [x + half * 0.84, foot - 2]]];
    const mound = move([[-40, 4], [-28, -6], [-12, -12], [6, -13], [24, -8], [40, 3], [20, 9], [-18, 9]], px, py, k);
    const hem = move([[4, -8], [10, -19], [22, -27], [37, -25], [49, -12], [47, -4], [37, -6], [30, -1], [20, -4], [12, -2]], px, py, k);
    return [others, ink(land, 1.5), field('ochre', land.map(([a, b]): P => [a, b + 1]), bottom, 5), shape('wash shade', [...curve(l, false, 8), ...curve(rr, false, 8)], false), shape('wash deeper', [...curve(inL, false, 8), ...curve(inR, false, 8).reverse()], false),
      ink(l, 2.4), ink(rr, 2.4), ink(inL, 1.8), ink(inR, 1.8), strokes(seams, 1.3), ink([[x, top - high * 0.1], [x, top + 4]], 2.2), ink([[x - half, foot], [x - half * 1.25, foot + 8]], 1.4), ink([[x + half, foot], [x + half * 1.22, foot + 9]], 1.4),
      wash('ochre', mound), ink(mound, { w: 1.6, closed: true }), strokes([[[-26, 1], [-18, -2]], [[-8, -5], [0, -7]], [[-14, 4], [-4, 3]], [[14, 3], [22, 1]]].map((m) => move(m as P[], px, py, k)), 1.2),
      shape('wash paper', hem), shape('wash ochre', move([[17, -24.4], [22, -27], [30, -26.6], [36, -16], [38, -6], [31, -2], [28, -14]], px, py, k)), strokes([[[17, -24], [27, -14], [30, -2]], [[30, -26.4], [37, -16], [38, -6]], [[10, -18], [17, -11], [19, -4]]].map((m) => move(m as P[], px, py, k)), 1.3), strokes([[[48, -11], [53, -9]], [[48.6, -8], [53, -5]], [[47.4, -5], [51, -1]], [[42, -5], [44, 0]]].map((m) => move(m as P[], px, py, k)), 1.2), ink(hem, { w: 1.6, closed: true }),
      thread(line, { w, taper: 0.4 })].join('');
  };
  return {
    ref: 'Joshua 7:20-22',
    wide: draw(196, 232, 152, 196, 290, [184, 226, 1.05], [[236, 224], [244, 236], [226, 250], [190, 254], [162, 262], [180, 278], [250, 276], [330, 258], [400, 262], [460, 254], [520, 258]], [[-130, 226], [-20, 232], [90, 228], [200, 232], [310, 228], [420, 232], [520, 226]], at(16, 226, tent(), 0.7) + at(374, 224, tent(), 0.62), 3.4),
    tall: draw(222, 540, 190, 400, 690, [206, 528, 1.7], [[290, 522], [304, 546], [270, 572], [196, 578], [140, 596], [160, 636], [250, 642], [350, 606], [440, 612], [520, 596], [600, 602]], [[-150, 530], [-20, 540], [100, 532], [220, 540], [340, 534], [460, 540], [600, 530]], at(24, 528, tent(), 0.8) + at(424, 526, tent(), 0.8), 4.8),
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
  const lamp = (x: number, y: number, k: number) => ink([[x, y], [x + 0.6, y - 40 * k]], 2) + ink([[x - 9 * k, y + 1], [x, y - 4 * k], [x + 9 * k, y + 1]], 1.7) + blot(move([[-11, -46], [11, -46], [17, -49], [9, -39], [-7, -39]], x, y, k)) + shape('wash ochre', move([[13, -48], [10, -55], [14, -65], [18, -55], [16, -49]], x, y, k)) + ink(move([[13, -48], [10, -55], [14, -65], [18, -55], [16, -49]], x, y, k), 1.2);
  const draw = (box: [number, number, number, number], light: [number, number, number, number], runs: P[], old: string, boy: string, lampArt: string, w: number) => {
    const [L, R, top, bottom] = box;
    return [field('deep', [[L, top], [R, top]], bottom, 6), shape('wash glow', ring(...light, 13)), thread(runs, { w, taper: 0.3 }), old, boy, lampArt].join('');
  };
  return {
    ref: '1 Samuel 3:1-10',
    wide: draw([-130, 520, -60, 289], [318, 204, 92, 70], [[284, 206], [236, 214], [170, 246], [112, 250], [106, 228], [160, 208], [232, 184], [252, 166], [196, 158], [128, 182], [84, 210], [70, 192], [118, 152], [204, 122], [266, 128], [262, 98], [190, 82], [104, 122], [58, 176], [40, 158], [86, 92], [184, 40], [288, 62], [326, 122], [318, 184]], sleeper(72, 248, 0.96, -1), sleeper(312, 214, 0.72, 1), lamp(368, 196, 0.86), 3.5),
    tall: draw([-150, 600, -130, 689], [310, 236, 142, 134], [[236, 264], [150, 330], [84, 450], [92, 566], [126, 570], [150, 480], [200, 360], [254, 292], [276, 312], [246, 420], [182, 510], [172, 566], [206, 578], [250, 500], [290, 380], [314, 294], [338, 312], [328, 430], [272, 530], [252, 590], [292, 600], [356, 500], [394, 380], [380, 296], [340, 260]], sleeper(150, 616, 1.6, -1), sleeper(290, 244, 1.16, 1), lamp(392, 220, 1.5), 4.8),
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
  const strand = (path: P[], phase: number, by: number, turnLength: number, from = 0, to = 1): P[] => { const l = curve(path, false, 4); let run = 0; return l.map((p, i): P => { if (i) run += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); const [a, b] = [l[Math.max(0, i - 1)], l[Math.min(l.length - 1, i + 1)]]; const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const o = Math.sin((run / turnLength) * Math.PI * 2 + phase) * by; return [p[0] - ((b[1] - a[1]) / n) * o, p[1] + ((b[0] - a[0]) / n) * o]; }).slice(Math.floor(from * l.length), Math.ceil(to * l.length)).filter((_, i, all) => i % 2 === 0 || i === all.length - 1); };
  const stalks = (x0: number, x1: number, y: number, h: number, n: number) => { const all = Array.from({ length: n }, (_, i): [number, number, number] => [x0 + ((x1 - x0) * i) / n + rnd(i) * 3, h * (0.8 + rnd(i + 30) * 0.4), (rnd(i + 60) - 0.3) * h * 0.24]); return strokes(all.map(([x, k, l]): P[] => [[x, y], [x + l * 0.3, y - k * 0.6], [x + l, y - k]]), 1.3) + `<path class="wash ochre" d="${all.map(([x, k, l]) => `M${n1(x + l)} ${n1(y - k - h * 0.2)}l${n1(h * 0.08)} ${n1(h * 0.15)}l${n1(h * -0.07)} ${n1(h * 0.17)}l${n1(h * -0.09)} ${n1(h * -0.15)}z`).join('')}"/>` + strokes(all.map(([x, k, l]): P[] => [[x + l, y - k * 0.96], [x + l + h * 0.05, y - k - h * 0.3]]), 0.9); };
  const draw = (hills: P[][], land: P[], bottom: number, start: P[], back: P[], on: P[], people: string, art: string, by: number, len: number, w: number) => [...hills.map((h, i) => (i ? '' : field('shade', h, land[0][1] + 40)) + ink(h, 1.5)), field('paper', land, bottom, 5), ink(land, 1.7), art,
    thread([...strand(start, 0, by, len), ...back], { w, taper: 0.3 }), ...[2.1, 4.2].map((phase) => thread([...strand(start, phase, by, len), ...strand(on, phase, by * 0.8, len)], { w, taper: 0.3 })), people].join('');
  return {
    ref: 'Ruth 1:14-22',
    wide: draw([[[-130, 96], [-70, 52], [-20, 84], [40, 40], [96, 78], [150, 66], [230, 104], [330, 98], [520, 104]]], [[-130, 128], [-20, 122], [90, 130], [200, 122], [310, 112], [410, 104], [520, 108]], 289,
      [[-130, 236], [-60, 250], [10, 262], [76, 256], [128, 240]], [[142, 222], [130, 198], [92, 184], [40, 180], [10, 162], [34, 146], [50, 130]], [[134, 240], [180, 246], [236, 236], [272, 208], [264, 178], [282, 150], [318, 132], [342, 118]],
      person(74, 184, 38, -1) + person(214, 238, 46, 0.6) + person(238, 238, 46, 0.8), at(330, 108, house(), 0.9) + at(350, 106, house(), 1.05) + at(372, 107, house(), 0.85) + stalks(300, 384, 288, 40, 24), 5, 34, 3.2),
    tall: draw([[[-150, 250], [-70, 150], [-10, 226], [70, 120], [140, 210], [220, 186], [320, 250], [440, 236], [600, 250]]], [[-150, 300], [-20, 288], [100, 304], [220, 290], [340, 268], [450, 256], [600, 262]], 689,
      [[-150, 590], [-60, 616], [30, 632], [110, 616], [168, 580]], [[186, 548], [164, 502], [104, 480], [44, 456], [28, 410], [64, 366], [66, 308]], [[180, 580], [236, 590], [310, 566], [350, 512], [330, 450], [284, 404], [300, 352], [350, 314], [374, 278]],
      person(98, 478, 64, -1) + person(258, 580, 78, 0.6) + person(300, 574, 78, 0.8), at(362, 262, house(), 1.4) + at(394, 258, house(), 1.7) + at(428, 258, house(), 1.3) + stalks(330, 446, 688, 70, 22), 8, 54, 4.4),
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

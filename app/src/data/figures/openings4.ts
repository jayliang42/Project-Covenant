// The opening pictures from Elijah to Manasseh. The rules are at the top of openings.ts.
import { curve, dot, nib, type P } from './pen.ts';
import { arm, blot, corner, edges, field, head, ink, line, move, n1, person, ring, rnd, shape, strokes, thread, town, turn, waits, type Opening } from './openings-kit.ts';

/** A box from its lower left corner. */
const box = (x: number, y: number, a: number, b: number): P[] => [[x, y], [x + 0.6, y - b], [x + a, y - b - 0.8], [x + a, y]];
/** A wall or a block: paper under the colour, so that no line shows through. */
const slab = (o: P[], cls: string, w = 1.9) => shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + edges(o, w);
/** A plain crown on a person of h units who stands on (x, y). */
const crown = (x: number, y: number, h: number) => { const o = move([[-3.2, -22.6], [-3.8, -27], [-1.6, -24.8], [0, -28], [1.6, -24.8], [3.8, -27], [3.2, -22.6]], x, y, h / 24); return shape('wash paper', o, false) + shape('wash ochre', o, false) + edges(o, 1.5); };
const loafs = (all: [number, number, number][]) => all.map(([x, y, r]) => { const o = ring(x, y, r, r * 0.46, 10); return shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.6, closed: true }); }).join('');
/** A jar about 60 units high at s = 1, turned by `deg` round its foot. */
const pot = (x: number, y: number, s: number, cls = 'ochre', deg = 0) => { const put = (pts: P[]) => move(turn(pts, deg), x, y, s); const o = put([[-9, 0], [-17, -12], [-20, -28], [-13, -44], [-8, -50], [-9, -58], [9, -58], [8, -50], [13, -44], [20, -28], [17, -12], [9, 0]]); return shape('wash paper', o) + shape(`wash ${cls}`, o) + ink(o, { w: 2 * Math.sqrt(s), closed: true }) + ink(put([[-15.4, -36], [0, -33.6], [15.4, -36]]), 1.3); };
/** A floor line over the whole width. */
const floorLine = (y: number, w = 1.6) => ink([[-150, y], [200, y + 0.8], [600, y]], w);
/** A person's walking stick, held in front (dir 1: to the right). */
const staff = (x: number, y: number, h: number, dir: 1 | -1) => arm(x, y, h, [[dir * 6, 0.6], [dir * 6.4, -22]], 1.3) + arm(x, y, h, [[dir * 2.2, -14.4], [dir * 6.2, -13.4]], 1.8);
/** A line that winds about without a plan inside an oval. */
const tangle = (cx: number, cy: number, rx: number, ry: number, n: number): P[] => Array.from({ length: n }, (_, i): P => { const t = i * 0.43; return [cx + rx * (0.62 * Math.sin(1.9 * t + 0.4) + 0.4 * Math.cos(3.1 * t)), cy + ry * (0.6 * Math.cos(2.3 * t) + 0.42 * Math.sin(3.7 * t + 1))]; });

// ---------- Elijah: a tangle over a tired man; beside the bread and the water it comes loose ----------
const loose = (): Opening => {
  const broom = (x: number, y: number, s: number) => {
    const stems = Array.from({ length: 17 }, (_, i): P[] => { const a = -1.28 + (i / 16) * 2.56; const l = 104 + rnd(i) * 30; return [[Math.sin(a) * 5, 0], [Math.sin(a) * l * 0.42, -Math.cos(a) * l * 0.5 - 8], [Math.sin(a) * l * 0.86, -Math.cos(a) * l * 0.9 - 12]]; });
    const twigs = stems.flatMap((l, i): P[][] => [0.1, 0.5, 0.9].map((t, k): P[] => { const [a, b] = [l[1][0] + (l[2][0] - l[1][0]) * t, l[1][1] + (l[2][1] - l[1][1]) * t]; const d = (i + k) % 2 ? 1 : -1; return [[a, b], [a + d * 7, b - 9], [a + d * 9, b - 17]]; }));
    const leaves: P[] = [[-116, -46], [-112, -92], [-74, -128], [-20, -146], [38, -142], [90, -110], [116, -66], [108, -40], [60, -22], [0, -14], [-60, -22]];
    return shape('wash glow', move(leaves, x, y, s)) + strokes(stems.map((l) => move(l, x, y, s)), 2.4) + strokes(twigs.map((l) => move(l, x, y, s)), 1.3);
  };
  const lies = (x: number, y: number, h: number) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); return blot(put([[-25, 0], [-26, -3.4], [-20, -5], [-12, -7.4], [-5, -7], [3, -9.6], [10, -9], [13, -5], [12.6, 0], [-6, 0.8]])) + head(put([[17, -4.4]])[0][0], put([[17, -4.4]])[0][1], 3.2 * s) + ink(put([[9, -5], [15, -0.6], [22, -0.4]]), { w: 2 * Math.sqrt(s) }); };
  const coals = (x: number, y: number, s: number) => blot(move([[-17, 2], [-15, -2], [-8, -4], [0, -3], [9, -4.4], [16, -1.6], [17, 2]], x, y, s)) + loafs([[x, y - 6 * s, 14 * s]]);
  const draw = (hills: P[], land: P[], bottom: number, things: string, knot: [number, number, number, number], away: P[], food: string, w: number) => [ink(hills, 1.6), field('ochre', land, bottom, 5), ink(land, 1.8), things, thread([...tangle(...knot, 46), ...away], { w, taper: 0.35, step: 5 }), food].join('');
  return {
    ref: '1 Kings 19:3-8',
    wide: draw([[-130, 176], [-40, 162], [60, 172], [160, 166], [250, 158], [300, 120], [334, 82], [352, 78], [380, 112], [430, 150], [520, 158]], [[-130, 246], [0, 240], [130, 244], [260, 238], [390, 244], [520, 240]], 289, broom(78, 246, 1) + lies(112, 268, 58), [222, 96, 44, 36], [[232, 150], [250, 190], [286, 206], [326, 190], [322, 164], [350, 140], [340, 116], [346, 92]], coals(204, 262, 0.9) + pot(246, 266, 0.66), 3.6),
    tall: draw([[-150, 330], [-40, 306], [60, 322], [170, 310], [280, 296], [338, 230], [376, 166], [398, 162], [430, 220], [480, 280], [600, 296]], [[-150, 560], [0, 550], [150, 556], [300, 546], [450, 556], [600, 548]], 689, broom(124, 556, 1.55) + lies(160, 606, 96), [246, 290, 86, 74], [[262, 400], [316, 446], [382, 452], [414, 404], [366, 362], [360, 316], [404, 280], [390, 230], [392, 184]], coals(300, 600, 1.4) + pot(372, 612, 1.1), 5),
  };
};

// ---------- The widow of Zarephath: a small jar, and the oil that runs from it in a long thread ----------
const oil = (): Opening => {
  const draw = (floor: number, bottom: number, woman: [number, number, number], jarAt: [number, number, number], bowl: [number, number, number], boy: [number, number, number], man: [number, number, number], meal: string, hearth: [number, number, number], wall: string, w: number) => {
    const [x, y, h] = woman; const [jx, jy, js] = jarAt; const [bx, by, r] = bowl; const [hx, hy, hs] = hearth;
    const mouth = move(turn([[2, -58]], 112), jx, jy, js)[0];
    const coil = Array.from({ length: 34 }, (_, i): P => { const a = -Math.PI / 2 + (i / 33) * Math.PI * 6.2; const k = 0.82 * (0.12 + 0.88 * (i / 33)); return [bx + Math.cos(a) * r * k, by + Math.sin(a) * r * k * 0.34]; });
    const dish = curve(move([[-1.06, 0], [-0.9, 0.5], [-0.5, 0.86], [0.5, 0.86], [0.9, 0.5], [1.06, 0]], bx, by, r), false, 4);
    const rim = ring(bx, by, r * 1.04, r * 0.4, 14);
    return [field('glow', [[-150, floor], [600, floor]], bottom, 5), wall, floorLine(floor), meal, person(...boy), person(...man, -0.4), staff(...man, 1),
      shape('wash ochre', move([[-13, -4], [-15, -18], [-8, -26], [-7, -38], [2, -30], [5, -44], [12, -28], [16, -16], [12, -4]], hx, hy, hs)) + strokes([[[-13, -4], [-15, -18], [-8, -26], [-7, -38], [2, -30], [5, -44], [12, -28], [16, -16], [12, -4]], [[-3, -6], [-4, -14], [2, -22]]].map((l) => move(l as P[], hx, hy, hs)), 1.5) + strokes([[[-28, 1], [26, -7]], [[-22, -8], [28, 2]]].map((l) => move(l as P[], hx, hy, hs)), 3.4 * Math.sqrt(hs)),
      person(x, y, h, 0.5), shape('wash paper', dish, false), shape('wash ochre', dish, false), ink(dish, 2.1), shape('wash paper', rim), ink(rim, { w: 1.9, closed: true }),
      thread([mouth, [mouth[0] + r * 0.12, mouth[1] + r * 0.2], [bx + r * 0.02, mouth[1] + r * 0.8], [bx, by - r * 0.5], ...coil], { w, taper: 0.2, step: 4 }), pot(jx, jy, js, 'deep', 112),
      arm(x, y, h, [[2.4, -14.6], [6, -15], [((jx - x) * 24) / h + 2, ((jy - y) * 24) / h + 1]], 1.9)].join('');
  };
  return {
    ref: '1 Kings 17:10-16',
    wide: draw(218, 289, [76, 262, 142], [122, 150, 0.6], [178, 244, 38], [280, 256, 72], [334, 258, 134], pot(238, 232, 0.86), [24, 276, 0.7], ink([[-130, 60], [60, 57], [300, 60], [520, 57]], 1.5) + slab(box(196, 128, 34, 38), 'deep', 1.7), 3.8),
    tall: draw(470, 689, [96, 566, 252], [178, 366, 1.05], [272, 560, 62], [316, 540, 116], [376, 530, 214], pot(190, 500, 1), [110, 648, 1.3], ink([[-150, 170], [60, 165], [300, 170], [600, 165]], 1.9) + slab(box(216, 300, 58, 70), 'deep', 2.1), 5.2),
  };
};

// ---------- Naboth: one old vine, from its roots to the wall of the palace ----------
const vine = (): Opening => {
  const leaf = (x: number, y: number, s: number, deg: number, cls: string) => { const o = move(turn([[0, 0], [-7, 3], [-13, -2], [-10, -8], [-15, -15], [-6, -15], [0, -24], [6, -15], [15, -15], [10, -8], [13, -2], [7, 3]], deg), x, y, s); return shape('wash paper', o, false) + shape(`wash ${cls}`, o, false) + `<path class="ink" d="${nib([...o, o[0]].flatMap(([a, b]) => corner(a, b)), { w: 1.4, step: 9, taper: 0.1 })}${nib(move(turn([[0, 0], [0, -15]], deg), x, y, s), { w: 1.1, step: 7 })}"/>`; };
  const grapes = (x: number, y: number, r: number) => `<path class="ink" d="${[[-2, 0], [0, 0], [2, 0], [-1, 1.7], [1, 1.7], [-2, 1.9], [2.1, 1.8], [-1, 3.4], [1, 3.5], [0, 5.2]].map(([a, b]) => `M${n1(x + a * r - r)} ${n1(y + b * r)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(r * 2)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(r * -2)} 0z`).join('')}"/>`;
  /** Two more roots beside the first one. */
  const more = (r: P[], k: number): P[][] => { const [a, b] = r[1]; return [[[a, b], [a - 14 * k, b + 13 * k], [a - 36 * k, b + 18 * k]], [[a, b], [a + 5 * k, b + 16 * k], [a + 24 * k, b + 24 * k]]]; };
  const draw = (ground: number, bottom: number, posts: number[], tall: number, roots: P[], palace: [number, number, number], man: [number, number, number], back: string, k: number, w: number) => {
    const top = ground - tall;
    const run: P[] = posts.flatMap((x, i): P[] => [[x, top - 4 * k], ...(i < posts.length - 1 ? [[(x + posts[i + 1]) / 2, top + 15 * k] as P] : [])]);
    const [px, pw, ph] = palace;
    const teeth = Array.from({ length: 7 }, (_, i): P[] => { const u = px + (pw * i) / 6.5; const m = pw / 13; return [[u, ground - ph], [u, ground - ph - 10 * k], [u + m, ground - ph - 10 * k], [u + m, ground - ph]]; }).flat();
    const wall: P[] = [[px, ground + 2], ...teeth, [px + pw, ground + 2]];
    const sill = ground - ph + 58 * k;
    const hang = posts.slice(0, -1).map((x, i): P => [(x + posts[i + 1]) / 2, top + 15 * k]);
    return [back, field('ochre', [[-150, ground], [100, ground - 1], [600, ground]], bottom, 4), floorLine(ground, 1.8), shape('wash paper', wall, false), shape('wash shade', wall, false), line(wall, 2.2), slab(box(px + 22 * k, sill, 30 * k, 42 * k), 'deeper'), blot(move([[-6, 0], [-6, -8], [-2.6, -13.6], [2.6, -13.6], [6, -8], [6, 0]], px + 37 * k, sill, 1.7 * k)), head(px + 37 * k, sill - 29 * k, 5.4 * k),
      ...posts.map((x) => ink([[x, ground + 3], [x + 1, top - 10 * k]], { w: 3.4 * k, taper: 0.2 })), ...hang.map(([x, y], i) => grapes(x + (i % 2 ? 9 : -9) * k, y + 9 * k, 3.7 * k)), person(...man, 0.3), arm(...man, [[2.4, -14.6], [5.6, -16.4], [8.4, -20]], 1.9),
      ...more(roots, k).map((l) => thread(l, { w: w * 0.7, taper: 0.6 })), thread([...roots, ...run], { w, taper: 0.45 }), ...run.flatMap(([x, y], i) => [leaf(x + 7 * k, y - 2 * k, 0.78 * k, -24 + rnd(i) * 40, i % 3 ? 'deep' : 'ochre'), ...(i % 2 ? [leaf(x + 9 * k, y + 4 * k, 0.66 * k, 150 + rnd(i + 9) * 60, 'deep')] : [])])].join('');
  };
  return {
    ref: '1 Kings 21:1-4',
    wide: draw(232, 292, [74, 134, 194, 254], 84, [[62, 278], [72, 254], [70, 236], [66, 200], [76, 172]], [296, 230, 158], [28, 234, 86], ink([[-130, 120], [-20, 100], [90, 114], [200, 92], [296, 104]], 1.4), 1, 4),
    tall: draw(536, 692, [112, 198, 284], 160, [[96, 640], [110, 580], [106, 548], [98, 470], [114, 420]], [326, 280, 330], [46, 540, 152], ink([[-150, 260], [-20, 226], [90, 250], [210, 214], [330, 234]], 1.8), 1.55, 5.6),
  };
};

// ---------- Jehoshaphat: the singers go before the army, and their song goes over the hill ----------
const song = (): Opening => {
  const sings = (x: number, y: number, h: number) => person(x, y, h, 0.3) + arm(x, y, h, [[2.2, -14.6], [5.4, -17.4], [6.4, -22]], 1.8) + arm(x, y, h, [[-2.2, -14.6], [-5, -17.4], [-5.4, -21.6]], 1.8);
  const armed = (x: number, y: number, h: number) => { const s = h / 24; const o = move(ring(3.6, -9.4, 3.8, 5, 10), x, y, s); return ink(move([[-5.4, 1], [-5, -33]], x, y, s), 1.7) + blot(move([[-5, -38], [-3.7, -33], [-6.3, -33]], x, y, s), false) + person(x, y, h) + shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.6, closed: true }); };
  /** The tune: small waves that grow into open loops on the way. */
  const tune = (from: P, to: P, turns: number, r0: number, r1: number, lift: number): P[] => Array.from({ length: turns * 10 + 1 }, (_, i): P => { const t = i / (turns * 10); const a = t * turns * Math.PI * 2 - Math.PI / 2; const r = r0 + (r1 - r0) * t; return [from[0] + (to[0] - from[0]) * t + Math.cos(a) * r * 1.15 * t ** 0.5, from[1] + (to[1] - from[1]) * t - Math.sin(t * Math.PI) * lift + Math.sin(a) * r]; });
  const spears = (x: number, y: number, n: number, gap: number, h: number) => strokes(Array.from({ length: n }, (_, i): P[] => [[x + i * gap, y + rnd(i) * 3], [x + i * gap + 1, y - h * (0.8 + rnd(i + 4) * 0.4)]]), 1.2);
  const draw = (hills: P[], land: P[], bottom: number, army: [number, number, number][], choir: [number, number, number][], notes: P[], far: string, w: number) => [far, ink(hills, 1.5), field('ochre', land, bottom, 5), ink(land, 1.8), ...army.map((a) => armed(...a)), ...choir.map((c) => sings(...c)), thread(notes, { w, taper: 0.4, step: 5 })].join('');
  return {
    ref: '2 Chronicles 20:1-4, 20-22',
    wide: draw([[-130, 150], [-30, 126], [70, 146], [170, 160], [260, 146], [330, 112], [400, 104], [520, 118]], [[-130, 250], [0, 246], [130, 250], [270, 252], [390, 258], [520, 254]], 289, [[-62, 256, 72], [-26, 262, 74], [12, 256, 72], [48, 262, 74], [84, 257, 72]], [[142, 262, 80], [180, 256, 78], [218, 264, 82], [258, 259, 80]], tune([146, 172], [368, 56], 7, 6, 20, 6), spears(336, 118, 15, 10, 20), 3.6),
    tall: draw([[-150, 330], [-30, 290], [70, 320], [190, 336], [290, 300], [370, 246], [450, 230], [600, 250]], [[-150, 570], [0, 562], [130, 566], [270, 572], [390, 580], [600, 574]], 689, [[-46, 590, 124], [12, 602, 128], [70, 592, 124], [128, 604, 128]], [[208, 604, 136], [272, 594, 132], [338, 606, 138], [402, 596, 134]], tune([222, 452], [410, 96], 7, 8, 36, 0), spears(376, 262, 14, 12, 36), 5),
  };
};

// ---------- Micaiah: four hundred prophets on one thread, and one man who is not on it ----------
const oneMouth = (): Opening => {
  /** Rows of small people. The numbers in the path are relative, which keeps 400 of them small. */
  const prophets = (x: number, y: number, cols: number, rows: number, dx: number, dy: number, h: number) => {
    const r = n1(h * 0.135);
    return `<path class="ink" data-c="prophets" d="${Array.from({ length: cols * rows }, (_, i) => { const [c, l] = [i % cols, Math.floor(i / cols)]; const a = x + c * dx + (l % 2 ? dx / 2 : 0) + (rnd(i) - 0.5) * dx * 0.2; const b = y + l * dy + (rnd(i + 500) - 0.5) * dy * 0.16; return `M${n1(a - h * 0.2)} ${n1(b)}h${n1(h * 0.4)}l${n1(h * -0.1)}-${n1(h * 0.7)}h${n1(h * -0.2)}zm${n1(h * 0.2)}-${n1(h * 0.98)}a${r} ${r} 0 1 0 .1 0z`; }).join('')}"/>`;
  };
  const king = (x: number, y: number, h: number) => { const s = h / 24; const back = move([[-9, 0], [-9, -25], [-5, -31], [2, -31], [6, -25], [6, 0]], x, y, s); return shape('wash paper', back, false) + shape('wash ochre', back, false) + line(back, 1.9) + waits(x, y, h) + crown(x - 0.6 * s, y - 1.2 * s, h); };
  const draw = (floor: P[], bottom: number, kings: [number, number, number][], block: [number, number, number, number, number, number, number], weave: P[], one: [number, number, number], w: number) => [field('glow', floor, bottom, 5), ink(floor, 1.5), ...kings.map((k) => king(...k)), prophets(...block), thread(weave, { w, taper: 0.3 }), person(...one), arm(...one, [[2.2, -14.4], [4.6, -10.4], [3.4, -7.4]], 1.8), arm(...one, [[-2.2, -14.4], [-4.6, -10.4], [-3.4, -7.4]], 1.8)].join('');
  return {
    ref: '1 Kings 22:6-14',
    wide: draw([[-130, 84], [60, 80], [240, 84], [520, 80]], 289, [[38, 150, 72], [38, 254, 72]], [82, 108, 20, 20, 10, 8.7, 12.4], [[84, 114], [180, 98], [286, 116], [288, 146], [184, 134], [88, 150], [88, 186], [184, 170], [288, 184], [288, 220], [184, 208], [88, 224], [90, 256], [184, 244], [282, 262], [304, 248], [312, 232]], [348, 246, 96], 3.8),
    tall: draw([[-150, 190], [60, 184], [240, 190], [600, 184]], 689, [[130, 196, 124], [300, 196, 124]], [36, 246, 20, 20, 19.4, 15, 21.6], [[40, 254], [220, 230], [420, 262], [424, 316], [228, 294], [40, 324], [42, 384], [226, 356], [422, 384], [422, 442], [226, 420], [44, 448], [48, 506], [180, 500], [262, 524], [276, 552], [258, 574]], [214, 672, 116], 5.2),
  };
};

// ---------- Naaman: what a girl from Israel said, passed on from one to the next ----------
const word = (): Opening => {
  type Who = [number, number, number];
  const helmet = ([x, y, h]: Who) => { const o = move([[-3.7, -20], [-3.5, -23], [-2.2, -24.6], [0, -26.8], [2.2, -24.6], [3.5, -23], [3.7, -20], [0, -21]], x, y, h / 24); return shape('wash paper', o, false) + shape('wash ochre', o, false) + edges(o, 1.6); };
  const ear = ([x, y, h]: Who, dx: number): P => [x + (dx * h) / 24, y - (20.8 * h) / 24];
  const curl = ([x, y]: P, r: number): P[] => Array.from({ length: 11 }, (_, i): P => { const a = Math.PI * (0.9 - i * 0.24); return [x - r * 0.5 + Math.cos(a) * r, y - Math.sin(a) * r]; });
  const draw = (floor: number, bottom: number, girl: Who, wife: Who, man: Who, king: Who, back: string, w: number, tail: P[]) => {
    const [kx, ky, kh] = king; const ks = kh / 24;
    // The king sits and looks to the left.
    const seat = move([[-9, 0], [-9, -25], [-5, -32], [2, -32], [6, -25], [6, 0]], kx, ky, -ks, ks);
    const [g, a, b, c] = [ear(girl, 5), ear(wife, -5.4), ear(man, -5), [kx - 6.4 * ks, ky - 22 * ks] as P];
    const r = girl[2] * 0.15;
    const over = ([x, y, h]: Who, k: number): P[] => [[x - 0.2 * h * 0.2, y - k * h], [x + 0.24 * h, y - 0.98 * h]];
    return [back, field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor), person(...girl, 0.6), arm(...girl, [[2.2, -14.4], [4.6, -15.4], [5, -18.4]], 1.8), person(...wife, -0.4), person(...man), helmet(man), shape('wash paper', seat, false), shape('wash ochre', seat, false), line(seat, 2),
      waits(...king, -1), crown(kx + 0.6 * ks, ky - 1.2 * ks, kh),
      thread([g, [(g[0] + a[0]) / 2, Math.min(g[1], a[1] + r * 3)], ...curl(a, r), ...over(wife, 1.14), ...curl(b, r * 1.1), ...over(man, 1.26), ...curl(c, r * 1.1), ...tail], { w, taper: 0.4, step: 2.5 })].join('');
  };
  return {
    ref: '2 Kings 5:1-5',
    wide: draw(232, 289, [44, 256, 58], [128, 260, 112], [222, 264, 146], [338, 258, 124], ink([[-130, 78], [60, 74], [300, 78], [520, 74]], 1.5) + slab(box(20, 172, 44, 58), 'deep', 1.8) + ink([[22, 142], [34, 136], [46, 142], [62, 138]], 1.4), 3.6, [[318, 112], [346, 82], [384, 74]]),
    tall: draw(560, 689, [42, 620, 88], [126, 628, 178], [230, 636, 244], [398, 616, 190], ink([[-150, 210], [60, 204], [300, 210], [600, 204]], 1.9) + slab(box(28, 440, 66, 100), 'deep', 2.1) + ink([[30, 384], [48, 374], [66, 384], [92, 378]], 1.7), 5, [[362, 376], [398, 328], [440, 310]]),
  };
};

// ---------- The woman of Shunem: a room for a guest, drawn in one line from wall to lamp ----------
const room = (): Opening => {
  const draw = (x: number, y: number, k: number, house: [number, number, number, number], people: string, hills: P[], ground: number, bottom: number, w: number) => {
    const put = (pts: P[]) => move(pts, x, y, k);
    const [hx, hw, hh, sw] = house;
    const climb: P[] = Array.from({ length: 9 }, (_, i): P[] => { const a = hx + hw + sw * (1 - i / 9); const b = ground - (hh * i) / 9; return [[a, b], [a, b - hh / 9]]; }).flat();
    // One line: the left wall, the roof, the right wall, then the chair, the table, the lamp stand and the bed along the floor.
    const one: P[] = [[0, 0], [0, -86], [-8, -90], [176, -92], [168, -86], [168, 0], [156, 0], [156, -44], [156, -20], [138, -20], [138, 0], [128, 0], [128, -30], [134, -30], [94, -30], [100, -30], [100, 0], [80, 0], [80, -48], [74, -56], [86, -56], [80, -48], [80, 0], [64, 0], [64, -14], [12, -14], [12, -26], [12, 0]];
    return [ink(hills, 1.5), field('ochre', [[-150, ground], [200, ground - 1], [600, ground]], bottom, 5), floorLine(ground, 1.8), slab([[hx + hw, ground], ...[...climb].reverse(), [hx + hw + sw, ground]], 'shade', 1.8), slab(box(hx, ground, hw, hh), 'shade', 2.1), slab(box(hx + hw * 0.16, ground, hw * 0.16, hh * 0.56), 'deeper', 1.7), slab(box(hx + hw * 0.56, ground - hh * 0.34, hw * 0.12, hh * 0.28), 'deeper', 1.7), ink([[hx - 5 * k, ground - hh], [hx + hw + 5 * k, ground - hh - 1.4]], 3.2),
      shape('wash glow', put([[0, 0], [0, -88], [168, -90], [168, 0]]), false), shape('wash ochre', put([[14, -14], [14, -20], [62, -20], [62, -14]]), false), thread(put(one).flatMap(([a, b]) => corner(a, b)), { w, taper: 0.08, step: 9 }), blot(put([[76.6, -57], [80, -70], [83.4, -57]])), people].join('');
  };
  return {
    ref: '2 Kings 4:8-11',
    wide: draw(114, 146, 0.94, [94, 206, 100, 46], person(66, 262, 74, 0.3) + staff(66, 262, 74, 1) + person(28, 266, 66, 0.3) + person(342, 264, 66, -0.4) + arm(342, 264, 66, [[-2.2, -14.4], [-5.4, -17], [-8, -21]], 1.8) + person(374, 268, 68, -0.5) + staff(374, 268, 68, -1), [[-130, 128], [-40, 100], [50, 120], [130, 96], [300, 104], [400, 80], [520, 100]], 246, 289, 3.8),
    tall: draw(86, 392, 1.44, [62, 290, 176, 64], person(74, 640, 124, 0.3) + staff(74, 640, 124, 1) + person(26, 632, 108, 0.3) + person(330, 636, 118, -0.4) + arm(330, 636, 118, [[-2.2, -14.4], [-5.4, -17], [-8, -21]], 1.8) + person(406, 642, 122, -0.5) + staff(406, 642, 122, -1), [[-150, 230], [-40, 186], [60, 214], [170, 176], [300, 196], [420, 160], [600, 190]], 568, 689, 5.2),
  };
};

// ---------- Dothan: in the morning a noose of soldiers lies round the town ----------
const noose = (): Opening => {
  const horse = (x: number, y: number, s: number, dir: 1 | -1) => blot(move([[-15, 0], [-14, -9], [-17, -14], [-21, -8], [-22, -14], [-17, -20], [-4, -19], [5, -20], [10, -29], [13, -31], [14, -28], [20, -23], [18, -20], [12.6, -21], [10, -13], [11, 0], [8, 0], [6, -10], [-7, -10], [-11, -7], [-12, 0]], x, y, dir * s, s), false);
  const cart = (x: number, y: number, s: number, dir: 1 | -1) => { const put = (pts: P[]) => move(pts, x, y, dir * s, s); const wheel = put(ring(-34, -7, 7, 7, 12)); return horse(x, y, s, dir) + person(x - dir * 36 * s, y - 12 * s, 24 * s) + blot(put([[-44, -10], [-43, -21], [-27, -21], [-25, -11], [-12, -12], [-12, -10]]), false) + shape('wash paper', wheel) + ink(wheel, { w: 1.7 * Math.sqrt(s), closed: true }) + strokes([put([[-41, -7], [-27, -7]]), put([[-34, -14], [-34, 0]])], 1); };
  const guard = (x: number, y: number, h: number) => person(x, y, h) + arm(x, y, h, [[5.4, 0.6], [5.8, -31]], 1.4);
  const draw = (sky: number, line0: P[], bottom: number, hill: P[], wall: [number, number, number], loop: [number, number, number, number], ends: P[][], army: string, k: number, w: number) => {
    const [wx, wy, ws] = wall; const put = (pts: P[]) => move(pts, wx, wy, ws);
    const teeth = Array.from({ length: 9 }, (_, i): P[] => { const u = -62 + i * 14.6; return [[u, -26], [u, -32], [u + 7.3, -32], [u + 7.3, -26]]; }).flat();
    const houses = ([[-50, 22, 40], [-26, 26, 54], [4, 22, 44], [28, 26, 58]] as const).map(([a, b, h], i) => slab(put(box(a, -20, b, h - 20)), i % 2 ? 'ochre' : 'shade', 1.6) + slab(put(box(a + 7, -h + 14, 6, 8)), 'deeper', 1)).join('');
    const town0 = put([[-62, 0], ...teeth, [62, -26], [62, 0]]);
    const [cx, cy, rx, ry] = loop;
    // The loop opens at the lower right, where its two ends cross.
    const round = Array.from({ length: 27 }, (_, i): P => { const a = 0.62 + ((Math.PI * 2 - 0.02) * i) / 26; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
    return [shape('wash deep', [[line0[0][0], sky], [line0[line0.length - 1][0], sky], ...[...curve(line0, false, 8)].reverse()], false), field('glow', line0, bottom, 5), ink(line0, 1.6), shape('wash paper', hill), shape('wash ochre', hill), ink(hill.slice(0, 8), 1.8), thread([...ends[0], ...round, ...ends[1]], { w, taper: 0.4 }), houses, shape('wash paper', town0, false), shape('wash ochre', town0, false), line(town0, 2), shape('wash deeper', put([[-8, 0], [-8, -13], [0, -18], [8, -13], [8, 0]]), false), army,
      person(wx - 7 * k, wy + 20 * k, 36 * k) + arm(wx - 7 * k, wy + 20 * k, 36 * k, [[2.2, -14.4], [5.6, -17], [4, -21.6]], 1.8) + arm(wx - 7 * k, wy + 20 * k, 36 * k, [[-2.2, -14.4], [-5.6, -17], [-4, -21.6]], 1.8) + person(wx + 17 * k, wy + 18 * k, 39 * k) + arm(wx + 17 * k, wy + 18 * k, 39 * k, [[4.8, 0.6], [5, -21]], 1.3)].join('');
  };
  return {
    ref: '2 Kings 6:13-16',
    wide: draw(-60, [[-130, 104], [-30, 92], [80, 102], [200, 94], [310, 104], [410, 90], [520, 100]], 289, [[60, 226], [86, 190], [118, 160], [150, 146], [234, 146], [268, 162], [300, 192], [326, 226], [270, 240], [190, 244], [110, 240]], [192, 150, 0.98], [192, 196, 146, 56], [[[384, 292], [350, 262]], [[350, 214], [420, 196]]], cart(40, 158, 0.72, 1) + guard(22, 206, 34) + guard(44, 228, 37) + cart(96, 284, 0.95, 1) + guard(140, 286, 42) + horse(200, 288, 1, 1) + guard(236, 288, 42) + horse(290, 280, 0.98, -1) + horse(358, 164, 0.72, -1) + guard(336, 148, 28) + guard(376, 246, 38) + guard(330, 285, 40), 1, 3.6),
    tall: draw(-130, [[-150, 226], [-30, 204], [90, 222], [220, 206], [340, 224], [460, 200], [600, 216]], 689, [[60, 470], [84, 400], [122, 346], [160, 326], [284, 326], [324, 350], [364, 404], [390, 470], [320, 500], [226, 508], [130, 500]], [222, 332, 1.36], [224, 430, 172, 108], [[[440, 670], [400, 570]], [[410, 456], [470, 420]]], cart(56, 296, 0.96, 1) + guard(26, 380, 56) + guard(34, 460, 62) + guard(56, 540, 64) + cart(128, 640, 1.5, 1) + guard(186, 622, 72) + horse(258, 630, 1.6, 1) + horse(352, 634, 1.5, -1) + horse(414, 296, 1, -1) + guard(372, 290, 46) + guard(424, 372, 56) + guard(416, 540, 66) + guard(304, 600, 66), 1.5, 5),
  };
};

// ---------- Kings, prophets, exile: the wall of the city comes undone, and its thread goes away with the captives ----------
const undone = (): Opening => {
  const carries = (x: number, y: number, h: number, i: number) => { const pack = move([[-9, -10], [-10, -16], [-6, -19], [-2.6, -16], [-2.6, -10]], x, y, h / 24); return (i % 2 ? shape('wash paper', pack) + shape('wash ochre', pack) + ink(pack, { w: 1.5, closed: true }) : '') + person(x, y, h, 1) + arm(x, y, h, i % 2 ? [[2.4, -14], [-0.4, -11.4], [-4, -12]] : [[2.4, -14.4], [5.4, -10], [8, -9]], 1.7); };
  const draw = (x0: number, x1: number, foot: number, gap: number, rows: number, whole: number, slope: number, trail: P[], walk: [number, number, number][], smoke: P[][], hills: P[], bottom: number, w: number) => {
    const end = (j: number) => (j < whole ? x1 : x1 - (j - whole + 1) * slope);
    // Each course of the wall is one row of the same thread. The upper courses are already pulled out on the right.
    const row = (j: number): P[] => { const y = foot - gap * (j + 0.6); const n = Math.round((end(j) - x0) / (gap * 0.6)); const pts = Array.from({ length: n + 1 }, (_, i): P => [x0 + ((end(j) - x0) * i) / n, y + (i % 2 ? -1 : 1) * gap * 0.2]); return j % 2 ? pts.reverse() : pts; };
    const all = Array.from({ length: rows }, (_, j) => row(j)).flat();
    const top = (j: number) => foot - gap * (j + 1.1);
    const face: P[] = [[x0 - gap * 0.5, foot], [x0 - gap * 0.5, top(rows - 1)], ...Array.from({ length: rows }, (_, k): P[] => { const j = rows - 1 - k; const r = end(j) + gap * 0.5; return [[r, top(j)], [r, j ? top(j - 1) : foot]]; }).flat()];
    const tw = gap * 3; const tx = x0 - gap * 3.4; const ty = foot - gap * (rows + 1.4);
    const tower: P[] = [[tx, foot], ...Array.from({ length: 4 }, (_, i): P[] => { const m = (tw + 8) / 7; const u = tx - 4 + m * 2 * i; return [[u, ty], [u, ty - gap * 0.6], [u + m, ty - gap * 0.6], [u + m, ty]]; }).flat(), [tx + tw, foot]];
    return [ink(hills, 1.5), ...smoke.map((s) => shape('wash shade', s)), field('glow', [[-150, foot], [200, foot], [600, foot]], bottom, 5), floorLine(foot, 1.7), shape('wash paper', face, false), shape('wash ochre', face, false), shape('wash paper', tower, false), shape('wash ochre', tower, false), line(tower, 2.1), thread([...all, ...trail], { w, taper: 0.3, step: 4 }), ...walk.map((p, i) => carries(...p, i))].join('');
  };
  return {
    ref: '2 Kings 25:8-12; 17:6; Psalm 137:1',
    wide: draw(54, 176, 236, 17, 8, 3, 20, [[86, 74], [130, 62], [176, 92], [204, 146], [208, 206], [222, 250], [280, 268], [350, 262], [440, 268], [530, 262]], [[232, 248, 52], [262, 258, 58], [292, 248, 38], [314, 256, 58], [346, 249, 54], [376, 258, 58], [410, 250, 54], [444, 258, 57]], [[[70, 90], [60, 50], [84, 10], [70, -40], [110, -62], [140, -40], [116, 0], [126, 40], [104, 84]]], [[-130, 136], [-20, 110], [80, 126], [200, 136], [300, 108], [400, 122], [520, 100]], 289, 3.4),
    tall: draw(96, 256, 470, 28, 10, 4, 22, [[140, 176], [190, 164], [262, 220], [318, 310], [320, 420], [344, 492], [420, 520], [396, 578], [270, 590], [150, 586], [60, 610], [90, 656], [240, 664], [420, 654], [620, 664]], [[366, 504, 84], [414, 516, 60], [330, 574, 94], [262, 582, 92], [196, 576, 62], [146, 582, 96], [180, 652, 100], [260, 658, 102], [330, 650, 66], [392, 656, 102]], [[[130, 206], [112, 140], [150, 70], [124, -20], [170, -130], [250, -130], [216, -20], [234, 80], [190, 196]]], [[-150, 330], [-20, 290], [90, 310], [230, 326], [340, 270], [440, 290], [600, 256]], 689, 4.6),
  };
};

// ---------- Joash: a child in a dark room, and the light that stands round the closed door ----------
const hidden = (): Opening => {
  const uneven = (a: number, b: number, y: number): P[] => Array.from({ length: 12 }, (_, i): P => [a + ((b - a) * i) / 11, y + (rnd(i + 5) - 0.5) * 7]);
  const cot = (x: number, y: number, s: number) => slab(move([[0, 0], [0, -26], [6, -26], [6, -15], [96, -16], [96, -8], [100, -8], [100, 0], [94, 0], [94, -7], [6, -7], [6, 0]], x, y, s), 'shade', 1.8);
  const draw = (area: [number, number, number, number], door: [number, number, number, number], floor: number, spill: P[], nurse: [number, number, number], aunt: [number, number, number], child: [number, number, number], bed: string, w: number) => {
    const [L, R, top, low] = area; const [dx, dy, dw, dh] = door; const [x, y, h] = nurse; const s = h / 24;
    const leaf = box(dx, dy, dw, dh);
    const frame: P[] = [spill[1], [dx - 2, dy + 1.4], [dx - 2.4, dy - dh - 3], [dx + dw + 2.4, dy - dh - 3.4], [dx + dw + 2, dy + 1.4], [dx + 3, dy + 1.8]];
    return [shape('wash deeper', [[L, top], [R, top], ...uneven(R, L, low)], false), shape('wash deep', [[L, floor], [R, floor], ...uneven(R, L, low)], false), ink([[L, floor], [(L + R) / 2, floor + 1], [R, floor]], 1.7), shape('wash glow', [leaf[0], leaf[3], ...spill], false), shape('wash paper', leaf, false), shape('wash ochre', leaf, false), strokes([0.25, 0.5, 0.75].map((t): P[] => [[dx + dw * t, dy - 3], [dx + dw * t + 0.6, dy - dh / 2], [dx + dw * t, dy - dh + 3]]), 1.5), strokes([0.2, 0.78].map((t): P[] => [[dx + 3, dy - dh * t], [dx + dw - 4, dy - dh * t - 0.6]]), 2.6), dot(dx + dw * 0.13, dy - dh * 0.46, dw * 0.045),
      thread(frame.flatMap(([a, b]) => corner(a, b)), { w, taper: 0.14, step: 8 }), bed,
      blot(move([[-8, 0], [-8, -8], [-4.4, -14.4], [0.6, -14.6], [4, -9], [10, -8], [12, 0], [0, 0.8]], x, y, s)), head(x - 1.4 * s, y - 18 * s, 3 * s), arm(x, y, h, [[1.4, -13], [6.4, -11], [9.4, -13.4]], 1.8), person(...aunt, 0.7), arm(...aunt, [[2.4, -14.6], [5.4, -17], [7.2, -19.6]], 1.8), person(...child)].join('');
  };
  return {
    ref: '2 Kings 11:1-3',
    wide: draw([-130, 520, -60, 289], [262, 228, 80, 152], 228, [[318, 262], [150, 266]], [92, 262, 92], [232, 254, 112], [140, 262, 48], cot(8, 236, 1), 4.4),
    tall: draw([-150, 600, -130, 689], [262, 536, 140, 278], 536, [[350, 622], [120, 630]], [78, 624, 150], [232, 594, 192], [168, 634, 80], cot(6, 556, 1.7), 6),
  };
};

// ---------- Uzziah: smoke that a king makes climbs past the priests who stand in his way ----------
const smoke = (): Opening => {
  const horned = (x: number, y: number, s: number) => slab(move([[-20, 0], [-20, -60], [-24, -62], [-25, -74], [-18, -68], [18, -69], [25, -75], [24, -62], [20, -60], [20, 0]], x, y, s), 'ochre', 2.1) + ink(move([[-20, -58], [20, -59]], x, y, s), 1.5);
  /** The priests in light robes, so that the king stands out against them. */
  const priests = (all: [number, number, number][]) => all.map(([x, y, h]) => { const r = n1(h * 0.105); const robe = (q: number, d: number) => `M${n1(x - h * 0.19 * q)} ${n1(y - d)}q${n1(h * 0.02)}-${n1(h * 0.6 * q)} ${n1(h * 0.19 * q)}-${n1(h * 0.76 * q)}q${n1(h * 0.17 * q)} ${n1(h * 0.16 * q)} ${n1(h * 0.19 * q)} ${n1(h * 0.76 * q)}z`; return `<path class="ink" data-c="priest" d="${robe(1, 0)}M${n1(x)} ${n1(y - h * 0.94)}a${r} ${r} 0 1 0 .1 0z"/><path class="wash paper" d="${robe(0.9 - 2.4 / h, 1.4)}"/>`; }).join('');
  const draw = (floor: number, bottom: number, altarAt: [number, number, number], king: [number, number, number], rows: [number, number, number, number, number][], first: [number, number, number], plume: P[], pillars: [number, number, number][], w: number) => {
    const [x, y, h] = king; const s = h / 24;
    const hand: P = [x - 9.4 * s, y - 13 * s];
    return [field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor), ...pillars.map(([a, b, c]) => slab(box(a, floor, b, c), 'shade', 1.7)), horned(...altarAt), priests(rows.flatMap(([a, b, n, gap, size]) => Array.from({ length: n }, (_, i): [number, number, number] => [a + i * gap, b + (rnd(i + n) - 0.5) * 3, size]))), priests([first]), arm(...first, [[-2.4, -14.4], [-6, -15.4], [-9.4, -18]], 1.9),
      thread([[hand[0], hand[1] + 4 * s], ...plume], { w, taper: 0.5 }), strokes([[hand, [hand[0] - 3 * s, hand[1] + 5 * s]], [hand, [hand[0] + 3 * s, hand[1] + 5 * s]]], 1.3), blot(move([[-3.4, -1], [3.4, -1], [2.2, 2], [-2.2, 2]], hand[0], hand[1] + 6 * s, s), false), person(x, y, h, -0.4), arm(x, y, h, [[-2.4, -14.4], [-6, -14.6], [-9.4, -13]], 1.9), crown(x - 0.5 * s, y, h)].join('');
  };
  return {
    ref: '2 Chronicles 26:16-18',
    wide: draw(196, 289, [32, 250, 1.1], [116, 266, 124], [[224, 202, 16, 19, 54], [232, 221, 16, 19, 57], [222, 240, 16, 19, 60], [232, 259, 16, 19, 63], [222, 278, 16, 19, 66]], [184, 274, 96], [[60, 178], [78, 152], [58, 124], [82, 94], [66, 62], [96, 36], [140, 48], [176, 26], [230, 44], [290, 22], [350, 40], [420, 16], [530, 30]], [[-60, 28, 260], [146, 24, 260], [330, 24, 260]], 4),
    tall: draw(430, 689, [54, 560, 1.7], [158, 616, 214], [[292, 456, 16, 21, 92], [302, 500, 16, 21, 96], [291, 544, 16, 21, 100], [302, 588, 16, 21, 104], [291, 632, 16, 21, 108]], [250, 664, 154], [[72, 452], [100, 410], [62, 360], [104, 300], [70, 240], [116, 180], [90, 118], [150, 76], [220, 104], [280, 60], [350, 90], [430, 50], [620, 80]], [[-80, 44, 560], [186, 40, 560], [390, 40, 560]], 5.4),
  };
};

// ---------- Isaiah: a scarlet thread that goes on as white wool ----------
const snow = (): Opening => {
  const draw = (hills: P[], drift: P[], bottom: number, red: P[], white: P[], man: [number, number, number], people: [number, number, number][], sky: [number, number, number, number], city: string, k: number, w: number) => {
    const [a, b, c, d] = sky; const v = drift[0][1]; const top = c - 80;
    const flakes = Array.from({ length: 80 }, (_, i) => dot(a + (b - a) * rnd(i + 2), c + (d - c) * rnd(i + 77), (1.5 + rnd(i) * 1.3) * k).replace('class="ink"', 'class="wash paper"')).join('');
    const wool = `<g class="salt"><path class="ink" d="${nib(white, { w: w + 4 * Math.sqrt(k), taper: 0.12, step: 5 })}"/><path class="wash paper" d="${nib(white, { w: w + 0.8, taper: 0.12, step: 5 })}"/></g>`;
    return [shape('wash deep', [[-150, top], [600, top], ...[...curve(hills, false, 8)].reverse()], false), ink(hills, 1.5), city, field('ochre', [[-150, v + 4 * k], [200, v + 2 * k], [600, v + 4 * k]], bottom, 5), ink([[-150, v + 4 * k], [200, v + 2 * k]], 1.7), `<g class="salt">${flakes}${shape('wash paper', [...curve(drift, false, 6), [600, bottom - 6 * k]], false)}</g>`, ink(drift.slice(0, -2), 1.8), wool, thread(red, { w, taper: 0.12, step: 5 }), ...people.map((p) => person(...p)), person(...man, 0.3), arm(...man, [[2.4, -14.6], [6, -16.6], [9.4, -20]], 1.9), arm(...man, [[-2.4, -14.6], [-5, -11.6], [-4.4, -8]], 1.9)].join('');
  };
  return {
    ref: 'Isaiah 1:1, 18',
    wide: draw([[-130, 120], [-20, 96], [80, 114], [180, 92], [290, 108], [400, 78], [520, 96]], [[170, 238], [214, 224], [270, 206], [330, 196], [400, 204], [600, 194], [600, 280], [400, 284], [270, 280], [226, 268], [200, 252], [170, 238]], 289, [...tangle(56, 178, 48, 26, 30), [100, 172], [146, 152], [196, 172], [226, 214]], [[226, 214], [252, 234], [292, 232], [306, 252], [280, 268], [312, 278], [360, 262], [420, 268], [530, 256]], [146, 272, 104], [[34, 282, 60], [64, 276, 56], [94, 284, 60]], [-100, 500, -56, 84], town(230, 101, 0.7), 1, 4.4),
    tall: draw([[-150, 260], [-20, 224], [90, 250], [210, 214], [330, 238], [450, 196], [600, 220]], [[196, 512], [230, 486], [290, 452], [360, 436], [450, 448], [600, 430], [600, 660], [420, 668], [300, 656], [250, 620], [256, 580], [220, 540], [196, 512]], 689, [...tangle(104, 390, 84, 58, 30), [150, 424], [196, 408], [250, 432], [284, 486]], [[284, 486], [300, 530], [360, 534], [380, 572], [326, 598], [350, 628], [410, 610], [500, 630], [620, 610]], [200, 628, 178], [[30, 640, 98], [76, 628, 92], [120, 644, 98]], [-130, 590, -120, 210], town(300, 232, 1.1), 1.55, 6),
  };
};

// ---------- Josiah: a book found in the temple, and the cord that has come off it ----------
const found = (): Opening => {
  const roll = (x: number, y: number, s: number, deg: number) => {
    const put = (pts: P[]) => move(turn(pts, deg), x, y, s);
    const body = put([[-52, -15], [52, -15], [55, 0], [52, 15], [-52, 15], [-55, 0]]);
    const end = (d: 1 | -1) => { const o = put(ring(d * 52, 0, 6, 15, 12)); return shape('wash paper', o) + shape('wash ochre', o) + ink(o, { w: 1.8, closed: true }) + ink(put([[d * 52, -7], [d * 52 + 3, 0], [d * 52, 6], [d * 52 - 2, 0]]), 1.2); };
    const knob = (d: 1 | -1) => blot(put([[d * 54, -4], [d * 68, -4], [d * 72, 0], [d * 68, 4], [d * 54, 4]]), false);
    return knob(1) + knob(-1) + shape('wash paper', body, false) + shape('wash glow', body, false) + line([body[0], body[1]], 2) + line([body[4], body[3]], 2) + ink(put([[-48, 8], [0, 9.4], [48, 8]]), 1.2) + end(1) + end(-1);
  };
  const heap = (all: [number, number, number, number, string][]) => all.map(([x, y, a, b, c]) => slab(box(x, y, a, b), c, 1.7)).join('');
  const ladder = (x: number, y: number, h: number, lean: number, wide: number) => ink([[x, y], [x + lean, y - h]], 2.4) + ink([[x + wide, y], [x + wide + lean, y - h]], 2.4) + strokes(Array.from({ length: 9 }, (_, i): P[] => { const t = (i + 0.7) / 9.4; return [[x + lean * t, y - h * t], [x + wide + lean * t, y - h * t]]; }), 1.8);
  const draw = (floor: number, bottom: number, wall: [number, number, number, number], hole: [number, number, number, number], scroll: [number, number, number, number], cord: P[], priest: [number, number, number], scribe: [number, number, number], works: string, ray: P[], w: number) => {
    const [L, R, a, b] = wall; const [hx, hy, hw, hh] = hole; const [sx, sy, ss, deg] = scroll;
    const joints = `<path class="ink" d="${Array.from({ length: Math.ceil(floor / b) + 2 }, (_, j) => { const y = floor - j * b; const q = rnd(j + 3) * 2; return `M${L} ${n1(y)}L${n1((L + R) / 2)} ${n1(y + q)}L${R} ${n1(y)}v1L${n1((L + R) / 2)} ${n1(y + q + 1.3)}L${L} ${n1(y + 1)}z` + Array.from({ length: Math.floor((R - L) / a) }, (_, i) => `M${n1(L + a * (i + (j % 2 ? 0.5 : 0) + (rnd(i + j * 9) - 0.5) * 0.24))} ${n1(y)}l${n1(rnd(i + j) - 0.5)}-${b}h1.2l${n1(0.5 - rnd(i + j))} ${b}z`).join(''); }).join('')}"/>`;
    const band = move(turn([[-4, -16], [-1, -4], [-2, 8], [-4, 16]], deg), sx, sy, ss);
    return [field('shade', [[L, -140], [R, -140]], floor, 3), joints, field('glow', [[-150, floor], [600, floor]], bottom, 5), floorLine(floor, 1.8), slab(box(hx, hy, hw, hh), 'deeper', 2.2), shape('wash glow', ray, false), works, roll(sx, sy, ss, deg), thread([...band, ...cord], { w, taper: 0.3 }), person(...priest, 0.5), arm(...priest, [[2.4, -14.6], [6.6, -15.4], [10, -18]], 1.9), arm(...priest, [[1, -13.6], [6, -12.4], [10, -14.6]], 1.9), person(...scribe, -0.5), arm(...scribe, [[-2.4, -14.6], [-6, -16], [-9, -19.6]], 1.9)].join('');
  };
  return {
    ref: '2 Kings 22:3-8',
    wide: draw(222, 289, [-130, 520, 58, 30], [140, 150, 112, 58], [196, 128, 0.78, -5], [[204, 152], [186, 172], [208, 196], [250, 190], [262, 216], [230, 242], [190, 246], [196, 272], [250, 281], [330, 279], [390, 283], [530, 276]], [92, 270, 122], [306, 268, 116], ladder(334, 230, 210, 22, 26) + heap([[20, 286, 34, 16, 'ochre'], [8, 268, 30, 15, 'shade'], [360, 252, 28, 15, 'shade'], [344, 285, 34, 15, 'ochre']]), [[140, 150], [252, 149], [288, 222], [112, 222]], 4),
    tall: draw(500, 689, [-150, 600, 100, 52], [130, 330, 190, 110], [225, 290, 1.32, -5], [[238, 336], [206, 376], [250, 424], [308, 412], [316, 458], [280, 512], [214, 530], [206, 590], [290, 624], [360, 610], [430, 632], [500, 620]], [92, 606, 214], [372, 590, 200], ladder(360, 512, 420, 34, 44) + heap([[20, 672, 58, 28, 'ochre'], [34, 643, 48, 26, 'shade'], [180, 676, 56, 26, 'shade']]), [[130, 330], [320, 329], [374, 500], [84, 500]], 5.4),
  };
};

// ---------- Manasseh: a chain whose last links open and run out of the window, toward the city ----------
const chain = (): Opening => {
  const kneels = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-9, 0], [-10, -3], [-5, -6], [-4.4, -13], [-1, -17], [2.6, -15.4], [4, -9], [6, -4], [6.6, 0]], x, y, s)) + head(x + 2.6 * s, y - 19.4 * s, 3 * s) + arm(x, y, h, [[1.4, -14], [6, -12.4], [9.4, -15]], 1.9); };
  const draw = (area: [number, number, number, number], floor: number, win: [number, number, number, number], man: [number, number, number], links: P[], size: number, away: P[], city: string, hills: P[], w: number) => {
    const [L, R, top, low] = area;
    const along = curve(links, false, 1.5);
    const n = Math.floor((along.length * 1.5) / (size * 1.45));
    const spot = (i: number) => along[Math.max(0, Math.min(along.length - 1, i))];
    const loops = Array.from({ length: n }, (_, i) => { const m = Math.round(((i + 0.5) / n) * along.length); const [p, q, o] = [spot(m), spot(m + 3), spot(m - 3)]; return thread(move(turn(ring(0, 0, size, i % 2 ? size * 0.24 : size * 0.56, 10), (Math.atan2(q[1] - o[1], q[0] - o[0]) * 180) / Math.PI), p[0], p[1]), { w: w * 0.86, closed: true, step: 4 }); }).join('');
    const opening = box(...win);
    return [shape('wash deeper', [[L, top], [R, top], [R, floor], [L, floor]], false), field('deep', [[L, floor], [R, floor]], low, 5), ink([[L, floor], [(L + R) / 2, floor + 1], [R, floor]], 1.7), shape('wash paper', opening, false), shape('wash glow', opening, false), ink(hills, 1.5), city, edges(opening, 2.6), dot(links[0][0], links[0][1] - size, size * 0.42), loops, thread(away, { w, taper: 0.5 }), kneels(...man)].join('');
  };
  return {
    ref: '2 Chronicles 33:10-13',
    wide: draw([-130, 520, -60, 289], 224, [224, 150, 136, 112], [120, 266, 116], [[30, 104], [36, 160], [52, 214], [96, 250], [136, 238], [164, 208]], 11, [[172, 198], [204, 214], [240, 212], [262, 178], [252, 144], [280, 122], [318, 118], [322, 94]], town(322, 88, 0.62), [[226, 104], [260, 96], [296, 90], [330, 87], [358, 96]], 3.8),
    tall: draw([-150, 600, -130, 689], 520, [196, 330, 206, 220], [150, 620, 196], [[52, 250], [58, 350], [66, 460], [96, 560], [170, 584], [224, 512]], 18, [[238, 488], [290, 520], [352, 500], [360, 430], [304, 380], [286, 320], [330, 276], [350, 236], [334, 206]], town(334, 194, 0.96), [[199, 214], [240, 202], [290, 196], [350, 192], [400, 206]], 5),
  };
};

/** The pictures from Elijah to Manasseh, by lesson id. */
export const DIVIDED: Record<string, () => Opening> = {
  'curious/31-elijah': loose,
  'curious/133-the-widow-of-zarephath': oil,
  'curious/90-naboth': vine,
  'curious/89-jehoshaphat': song,
  'curious/150-micaiah': oneMouth,
  'curious/51-elisha-and-naaman': word,
  'curious/152-the-shunammite-woman': room,
  'curious/117-elisha-at-dothan': noose,
  'curious/11-kings-prophets-exile': undone,
  'curious/108-joash': hidden,
  'curious/101-uzziah': smoke,
  'curious/47-isaiah': snow,
  'curious/68-hezekiah-and-josiah': found,
  'curious/100-manasseh': chain,
};

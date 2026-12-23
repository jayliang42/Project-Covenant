// The opening pictures on the parables of Jesus. The rules are at the top of openings.ts. Each picture stops
// before the turn of its story, so that the lesson can tell it.
import { curve, dot, type P } from './pen.ts';
import { arm, blot, box, crowd, edges, field, head, ink, line, move, n1, person, ring, rnd, shape, slab, strokes, thread, town, tufts, type Opening } from './openings-kit.ts';

type Who = [number, number, number];
const salt = (art: string) => `<g class="salt">${art}</g>`;
/** Paper that stays light in dark mode: the sun, a flame's light, daylight in a door. */
const light = (o: P[], smooth = true) => salt(shape('wash paper', o, smooth));
/** Straight strokes with hardly any points, for pictures with many houses. */
const bars = (all: [P, P][], w: number) => `<path class="ink" d="${all.map(([p, q], i) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const [a, b] = [((q[0] - p[0]) / l) * w * 0.5, ((q[1] - p[1]) / l) * w * 0.5]; const [u, v] = [0.8 + rnd(i) * 0.5, 0.8 + rnd(i + 9) * 0.5]; return `M${[[p[0] - a - b * u, p[1] - b + a * u], [q[0] + a - b * v, q[1] + b + a * v], [q[0] + a + b * v, q[1] + b - a * v], [p[0] - a + b * u, p[1] - b - a * u]].map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L')}Z`; }).join('')}"/>`;
/** Many round dots in one path. */
const dots = (cls: string, all: Who[]) => `<path class="${cls}" d="${all.map(([x, y, q]) => { const r = n1(q); return `M${n1(x - Number(r))} ${n1(y)}a${r} ${r} 0 1 0 ${n1(Number(r) * 2)} 0a${r} ${r} 0 1 0 ${n1(Number(r) * -2)} 0z`; }).join('')}"/>`;
/** Points between two points. */
const mix = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- Luke 10: a road goes down through empty hills, someone lies beside it, and three walkers are still on their way ----------
const roadDown = (): Opening => {
  // He lies on his side, the head on the ground and one arm along the body, on what is left of his cloak.
  const lies = ([x, y, s]: Who) => { const put = (pts: P[]) => move(pts, x, y, s); const cloak = put([[-24, -8], [-8, -19], [14, -21], [38, -15], [44, -4], [38, 6], [27, 9], [22, 5], [19, 11], [2, 12], [-4, 7], [-9, 11], [-22, 8], [-30, 1]]);
    const pale = (pts: P[]) => shape('wash paper', put(pts), false);
    return shape('wash paper', cloak, false) + shape('wash shade', cloak, false) + edges(cloak, 1.5 * s) + blot(put([[22, 0], [23.6, -8], [18, -13.4], [8, -14], [-4, -11.4], [-14, -11.6], [-26, -9.6], [-42, -7], [-51, -7], [-53, -11.6], [-57, -11], [-57.4, -3], [-54, 0.6], [-36, 1], [-10, 2], [10, 2]])) + head(...put([[29.4, -4.6]])[0], 6.6 * s)
      + pale([[17, -9], [8, -5.4], [-6, -4], [-14, -4.6], [-15.6, -2.6], [-13, -2], [-5, -2], [-5, -2.8], [9, -4], [18, -7.8]]) + pale([[-22, -4], [-38, -3.6], [-57, -4.4], [-57, -3], [-38, -2.2], [-22, -3.4]]); };
  const donkey = ([x, y, s]: Who) => { const put = (pts: P[]) => move(pts, x, y, -s, s); return blot(put([[62, -72], [58, -63], [50, -66], [43, -72], [33, -56], [27, -40], [16, -31], [-24, -31], [-40, -36], [-45, -48], [-40, -61], [-28, -65], [10, -61], [20, -70], [27, -84], [31, -92], [30, -118], [38, -108], [42, -94], [54, -82]]), true, 8) + bars([[[-36, -40], [-32, 0]], [[-24, -36], [-18, 0]], [[14, -36], [18, 0]], [[25, -42], [32, 0]], [[-43, -56], [-53, -28]]].map(([a, b]): [P, P] => { const [p, q] = put([a, b] as P[]); return [p, q]; }), 7 * s); };
  const draw = (sky: P[], slopes: [string, P[]][], bottom: number, city: Who, road: P[], wide: number[], path: P[], man: Who, walkers: Who[], animal: Who, rocks: Who[], grass: [number, number][], k: number, w: number) => {
    const mid = curve(road, false, 10); const n = mid.length; const half = (i: number) => { const u = (i / (n - 1)) * (wide.length - 1); const a = Math.floor(u); return wide[a] + ((wide[a + 1] ?? wide[a]) - wide[a]) * (u - a); };
    const side = (d: number) => mid.map(([x, y], i): P => { const [p, q] = [mid[Math.max(0, i - 1)], mid[Math.min(n - 1, i + 1)]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [x - ((q[1] - p[1]) / l) * half(i) * d, y + ((q[0] - p[0]) / l) * half(i) * d]; });
    const [a, b] = [side(1), side(-1)];
    return [ink(sky, 1.5), town(...city), ...slopes.map(([cls, top]) => shape('wash paper', [...curve(top, false, 8), [600, bottom - 12], [-150, bottom - 12]], false) + field(cls, top, bottom, 5) + ink(top, 1.6)), shape('wash paper', [...a, ...[...b].reverse()], false), ink(a, { w: 1.4, step: 12 }), ink(b, { w: 1.4, step: 12 }),
      ...rocks.map(([x, y, s], i) => { const o = move([[-16, 2], [-15, -8], [-6, -15 - rnd(i) * 5], [7, -13], [15, -5], [16, 3], [0, 5]], x, y, s); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6, closed: true, step: 7 }); }), tufts(grass, k),
      thread(path, { w, taper: 0.1, step: 5 }), donkey(animal), ...walkers.map(([x, y, h]) => person(x, y, h, 0.3) + arm(x, y, h, [[6, 0.6], [6.2, -20]], 1.3) + arm(x, y, h, [[2.2, -14.4], [6, -12.6]], 1.7)), lies(man)].join('');
  };
  return {
    ref: 'Luke 10:30-33',
    wide: draw([[-130, 74], [-20, 50], [70, 66], [180, 38], [290, 62], [400, 40], [520, 60]], [['shade', [[-130, 106], [0, 92], [120, 100], [240, 72], [330, 70], [430, 88], [520, 82]]], ['glow', [[-130, 142], [0, 150], [130, 128], [260, 118], [400, 134], [520, 120]]], ['ochre', [[-130, 206], [0, 190], [140, 196], [280, 176], [400, 186], [520, 178]]]], 289, [300, 71, 0.72],
      [[300, 74], [322, 90], [280, 108], [196, 122], [116, 142], [88, 164], [150, 184], [262, 200], [334, 220], [330, 246], [230, 258], [60, 262], [-150, 268]], [2.5, 3.5, 5, 7, 9, 12, 15], [[300, 75], [321, 90], [280, 108], [196, 122], [116, 142], [90, 163], [150, 183], [262, 199], [332, 220], [328, 244], [282, 250], [250, 238], [226, 226], [202, 228]], [128, 233, 0.98], [[278, 110, 21], [128, 142, 27], [208, 195, 34]], [301, 103, 0.17], [[36, 206, 0.8], [368, 206, 1], [382, 262, 1.1], [18, 188, 0.6]], [[352, 172], [44, 178], [290, 280], [24, 284]], 1, 3.6),
    tall: draw([[-150, 170], [-20, 120], [90, 150], [210, 96], [330, 140], [450, 104], [600, 136]], [['shade', [[-150, 232], [0, 206], [130, 224], [270, 162], [370, 158], [480, 190], [600, 178]]], ['glow', [[-150, 320], [0, 336], [150, 296], [300, 272], [450, 300], [600, 280]]], ['ochre', [[-150, 470], [0, 444], [160, 456], [320, 418], [450, 436], [600, 424]]]], 689, [340, 159, 1.1],
      [[340, 164], [374, 196], [320, 236], [220, 270], [120, 316], [80, 364], [140, 414], [270, 454], [370, 500], [382, 560], [280, 606], [80, 622], [-150, 634]], [3.5, 5, 8, 11, 14, 19, 24], [[340, 165], [373, 196], [320, 236], [220, 270], [120, 316], [83, 363], [140, 412], [270, 452], [366, 500], [376, 554], [326, 584], [276, 566], [262, 540], [236, 536]], [122, 548, 1.5], [[312, 242, 34], [134, 316, 44], [250, 446, 56]], [347, 224, 0.27], [[44, 474, 1.3], [410, 482, 1.5], [420, 626, 1.7], [30, 420, 1]], [[392, 404], [60, 410], [330, 662], [30, 668]], 1.5, 5),
  };
};

// ---------- Matthew 13: he tells it from a boat, and the line of his story goes into the ground as a seed and comes up as a tree ----------
const seedTree = (): Opening => {
  const bird = ([x, y, s]: Who, d: 1 | -1) => blot(move([[-15, -1], [-8, -4], [-3, -9], [3, -11], [6, -14.4], [10, -13.6], [14.6, -11.4], [10, -10], [7, -4], [1, -0.4], [-6, -0.6]], x, y, d * s, s)) + ink(move([[1, -1], [1.4, 4]], x, y, d * s, s), 1.3);
  const draw = (hills: P[], lake: number, shore: P[], ground: P[], soil: P[], bottom: number, trunk: [number, number, number], seed: P, crown: [number, number, number, number, number], twigs: P[][], birds: [Who, 1 | -1][], start: P[], boat: Who, people: Who[], roots: P[][], waves: P[][], k: number, w: number) => {
    const [cx, cy, rx, ry, n] = crown; const [tx, top, half] = trunk; const [bx, by, bs] = boat; const gy = ground[ground.length - 2][1];
    // The crown: one bump after the other, from the left side of the trunk round to the right side.
    const bumps = Array.from({ length: n * 3 + 1 }, (_, i): P => { const a = Math.PI * (0.62 + (i / (n * 3)) * 1.76); const r = i % 3 === 0 ? 0.88 : 1.04 + rnd(i) * 0.05; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
    const hull = move([[-34, -10], [-24, 3], [22, 3], [35, -12], [18, -7], [-18, -6]], bx, by, bs);
    return [ink(hills, 1.5), shape('wash water', [[-150, lake], ...shore, [shore[shore.length - 1][0], shore[shore.length - 1][1] + 6 * k], [-150, shore[shore.length - 1][1] + 8 * k]], false), ink([[-150, lake], [shore[0][0], shore[0][1]]], 1.5), strokes(waves, 1.3), field('glow', ground, bottom, 5), ink(ground, 1.7), field('ochre', soil, bottom, 5), ...roots.map((r) => ink(r, { w: 1.5, taper: 0.5 })),
      shape('wash paper', bumps), shape('wash deep', bumps), shape('wash paper', [[tx - half, gy], [tx - half * 0.7, top], [tx + half * 0.7, top], [tx + half, gy]], false), shape('wash shade', [[tx - half, gy], [tx - half * 0.7, top], [tx + half * 0.7, top], [tx + half, gy]], false), ...twigs.map((t) => ink(t, { w: 2.6 * Math.sqrt(k), taper: 0.5 })),
      person(bx + 4 * bs, by - 3 * bs, 27 * bs, 0), shape('wash paper', hull), shape('wash ochre', hull), ink(hull, { w: 1.7 * Math.sqrt(k), closed: true }), crowd(people), thread([...start, ...curve(ring(seed[0], seed[1], 7 * k, 5.4 * k, 9), false, 4), [seed[0] - half * 0.5, gy + 8 * k], [tx - half, gy], [tx - half * 0.8, (gy + top) / 2], [tx - half * 0.7, top + 2], ...bumps, [tx + half * 0.7, top + 2], [tx + half * 0.8, (gy + top) / 2], [tx + half * 1.1, gy + 1]], { w, taper: 0.08, step: 5 }), dot(seed[0], seed[1], 2.6 * k), ...birds.map(([p, d]) => bird(p, d))].join('');
  };
  return {
    ref: 'Matthew 13:1-3, 31-32',
    wide: draw([[-130, 150], [-30, 128], [60, 144], [150, 122], [240, 140], [340, 120], [520, 142]], 166, [[118, 166], [112, 184], [92, 200], [66, 222]], [[-130, 224], [66, 220], [96, 198], [118, 182], [150, 183], [260, 186], [380, 184], [520, 188]], [[-130, 238], [66, 234], [120, 222], [200, 216], [300, 218], [520, 216]], 289, [262, 126, 11], [262, 248], [262, 78, 104, 68, 9], [[[256, 138], [240, 112], [210, 92], [186, 84]], [[262, 134], [264, 92], [258, 44]], [[268, 138], [288, 108], [322, 92], [344, 86]], [[238, 110], [224, 80], [222, 58]], [[290, 106], [300, 76], [298, 54]]], [[[204, 85, 0.9], 1], [[322, 86, 0.95], -1], [[258, 40, 0.8], 1], [[226, 52, 0.7], -1], [[300, 48, 0.75], 1], [[176, 28, 0.7], 1]], [[40, 178], [58, 176], [78, 190], [96, 212], [130, 226], [176, 230], [224, 240], [254, 246]], [32, 196, 0.86], [[104, 196, 22], [114, 201, 24], [124, 195, 22], [134, 202, 25], [146, 197, 23], [156, 203, 25], [167, 196, 22], [178, 202, 24], [94, 206, 24], [190, 197, 22]], [[[262, 254], [250, 264], [244, 276]], [[262, 254], [264, 268], [262, 280]], [[264, 254], [276, 264], [284, 272]]], [[[-20, 206], [-10, 203], [2, 206]], [[62, 178], [72, 176], [82, 178]], [[24, 214], [36, 211], [48, 214]]], 1, 3.6),
    tall: draw([[-150, 380], [-30, 340], [70, 368], [180, 326], [300, 360], [420, 324], [600, 362]], 430, [[134, 430], [126, 468], [104, 500], [72, 528]], [[-150, 530], [72, 526], [108, 494], [136, 464], [190, 461], [290, 464], [420, 460], [600, 466]], [[-150, 560], [72, 556], [150, 532], [240, 522], [360, 526], [600, 520]], 689, [278, 332, 18], [278, 594], [256, 218, 168, 134, 11], [[[270, 350], [240, 296], [190, 254], [140, 238]], [[278, 342], [276, 250], [264, 140]], [[288, 350], [320, 290], [364, 256], [392, 246]], [[236, 290], [206, 220], [200, 170]], [[322, 286], [334, 220], [330, 170]]], [[[172, 242, 1.5], 1], [[366, 244, 1.5], -1], [[264, 132, 1.35], 1], [[204, 162, 1.2], -1], [[332, 162, 1.25], 1], [[88, 66, 1.2], 1], [[130, 44, 1], 1]], [[52, 458], [74, 452], [94, 478], [96, 520], [130, 552], [190, 566], [240, 582], [268, 590]], [42, 490, 1.34], [[132, 492, 36], [148, 500, 39], [164, 490, 36], [180, 502, 40], [198, 492, 37], [214, 503, 40], [118, 508, 38], [232, 492, 36], [342, 494, 36], [360, 503, 39], [380, 493, 37]], [[[278, 602], [256, 622], [246, 648]], [[278, 602], [282, 630], [276, 656]], [[282, 602], [304, 620], [318, 640]]], [[[-20, 510], [-4, 506], [14, 510]], [[80, 446], [94, 443], [108, 446]], [[20, 516], [38, 512], [56, 516]], [[4, 446], [18, 443], [32, 446]]], 1.55, 5),
  };
};

// ---------- Luke 14: the table is laid from here to the open door, and nobody sits at it yet ----------
const laid = (): Opening => {
  const draw = (cx: number, eye: number, H: number, half: number, room: number, ceil: number, bottom: number, top: number, L: number, R: number, door: [number, number], seats: number, houses: Who[], path: P[], k: number, w: number) => {
    // One point of view: u goes across, v goes up from the floor, and t runs from here (0) to the back wall (1).
    const S = (t: number) => 1 / (1 + 1.75 * t); const at = (u: number, v: number, t: number): P => [cx + u * S(t), eye + (H - v) * S(t)];
    const b = 1; const fl = at(0, 0, b)[1]; const [xl, xr] = [at(-room, 0, b)[0], at(room, 0, b)[0]]; const roof = at(0, ceil, b)[1];
    const tb = 0.3 * H; const t1 = 0.86; const plate = (u: number, t: number, r: number) => { const [x, y] = at(u, tb, t); return ring(x, y, r * S(t) * k, r * 0.42 * S(t) * k, 10); };
    const bowl = (u: number, t: number, r: number, cls: string) => { const o = plate(u, t, r); const i = plate(u, t, r * 0.62); return shape('wash paper', o, true, 5) + shape(`wash ${cls}`, o, true, 5) + ink(o, { w: 1.7 * Math.sqrt(k * S(t)), closed: true, step: 5 * k }) + shape('wash shade', i, true, 5); };
    const loaf = (u: number, t: number, r: number) => { const [x, y] = at(u, tb, t); const s = S(t) * k * r; const o = move([[-1, 0], [-0.86, -0.5], [0, -0.78], [0.86, -0.5], [1, 0], [0, 0.24]], x, y, s); return shape('wash paper', o, true, 6) + shape('wash ochre', o, true, 6) + ink(o, { w: 1.7 * Math.sqrt(k * S(t)), closed: true, step: 7 }) + strokes([-0.4, 0, 0.4].map((a) => move([[a - 0.1, -0.56], [a + 0.1, -0.2]], x, y, s)), 1.2); };
    const cup = (u: number, t: number) => { const [x, y] = at(u, tb, t); const s = S(t) * k; const o = move([[-4.6, 0], [-6.6, -14], [6.6, -14], [4.6, 0]], x, y, s); return shape('wash paper', o, false) + shape('wash shade', o, false) + bars([[o[0], o[1]], [o[1], o[2]], [o[2], o[3]], [o[3], o[0]]], 1.5 * Math.sqrt(s)); };
    const stool = (u: number, t: number) => { const s = S(t); const v = 0.17 * H; const [x, y] = at(u, v, t); const r = 21 * k * s; const o = ring(x, y, r, r * 0.4, 11); const legs = [-0.7, 0.1, 0.72].map((a) => bars([[[x + a * r, y + r * 0.25], [x + a * r * 1.1, y + v * s + r * 0.12]]], 2.6 * Math.sqrt(k * s))); return legs.join('') + shape('wash paper', o, true, 6) + shape('wash deep', o, true, 6) + ink(o, { w: 1.8 * Math.sqrt(k * s), closed: true, step: 6 * k }); };
    const rows = Array.from({ length: seats }, (_, i) => 0.77 - (i / (seats - 1)) * 0.64); const cloth = [at(-half, tb, 0), at(-half, tb, t1), at(half, tb, t1), at(half, tb, 0)]; const hang = [at(-half, tb, 0), at(half, tb, 0), at(half, tb * 0.46, 0), at(half * 0.4, tb * 0.52, 0), at(-half * 0.2, tb * 0.45, 0), at(-half, tb * 0.5, 0)];
    const [dw, dh] = door; const d0 = cx - dw / 2; const land = fl - dh * 0.62; const cut = ([x, y]: P, [p, q]: P, at0: number): P => [x + ((p - x) * (at0 - y)) / (q - y), at0]; const low = bottom - 8;
    const walls: P[] = [[L, top], [R, top], [R, low], cut([xr, fl], at(room, 0, 0), low), [xr, fl], [xl, fl], cut([xl, fl], at(-room, 0, 0), low), [L, low]];
    return [field('ochre', [[L, fl], [R, fl]], bottom, 5), shape('wash paper', walls, false), shape('wash shade', walls, false), slab([[xl, fl], [xl, roof], [xr, roof], [xr, fl]], 'glow', 1.8), ink([[xl, fl], cut([xl, fl], at(-room, 0, 0), low)], 1.7), ink([[xr, fl], cut([xr, fl], at(room, 0, 0), low)], 1.7), ink([[xl, roof], cut([xl, roof], at(-room, ceil, 0), top)], 1.7), ink([[xr, roof], cut([xr, roof], at(room, ceil, 0), top)], 1.7),
      shape('wash paper', box(d0, fl, dw, dh), false), shape('wash water', [[d0, land], [d0 + dw, land], [d0 + dw, fl - dh], [d0, fl - dh]], false), shape('wash paper', box(d0, fl, dw, dh * 0.62), false), shape('wash ochre', box(d0, fl, dw, dh * 0.62), false), ink([[d0, land], [cx, land - 1.5 * k], [d0 + dw, land]], 1.4), ...houses.map(([x, y, s]) => slab(box(x, y, 9 * s, 8 * s), 'paper', 1.2)), edges(box(d0, fl, dw, dh), 2.3),
      ...rows.flatMap((t) => [stool(-half - 30 * k, t), stool(half + 30 * k, t)]), shape('wash paper', cloth, false), line(cloth, 2), shape('wash paper', hang, false), shape('wash glow', hang, false), line([hang[0], ...hang.slice(2).reverse(), hang[1]], 1.9), line([hang[0], hang[1]], 1.9),
      ...rows.flatMap((t, i) => [bowl(-half * 0.68, t, 17, i % 2 ? 'glow' : 'deep'), bowl(half * 0.68, t, 17, i % 2 ? 'deep' : 'glow'), ...(i % 2 ? [cup(-half * 0.38, t + 0.02), cup(half * 0.38, t + 0.02)] : [])]), ...rows.map((t, i) => (i % 2 ? '' : loaf((i % 4 ? -1 : 1) * half * 0.33, t - 0.01, 14))), thread([...[0, 0.2, 0.45, 0.7, t1].map((t, i) => at((i % 2 ? 5 : -5) * k, tb, t)), ...path], { w, taper: 0.24, step: 5 })].join('');
  };
  return {
    ref: 'Luke 14:16-17',
    wide: draw(195, 92, 208, 92, 236, 262, 289, -60, -130, 520, [54, 92], 5, [[172, 112, 1.2], [206, 112, 1]], [[195, 146], [199, 137], [193, 128], [197, 119], [195, 112]], 1, 4.6),
    tall: draw(225, 250, 470, 138, 300, 560, 689, -130, -150, 600, [80, 180], 5, [[190, 310, 1.9], [244, 310, 1.6]], [[226, 384], [234, 366], [219, 346], [230, 326], [225, 310]], 1.5, 6.4),
  };
};

// ---------- Luke 15: the younger son goes far away with his share, and a line still runs from the house ----------
const leaving = (): Opening => {
  const goes = ([x, y, h]: Who, w: number, sack: [number, number, number]) => {
    const s = h / 24; const put = (pts: P[]) => move(pts, x, y, s); const [sx, sy, sr] = sack; const bag = put([[sx - sr, sy + 0.4], [sx - sr * 0.86, sy - sr * 0.8], [sx - sr * 0.2, sy - sr * 1.12], [sx + sr * 0.7, sy - sr * 0.9], [sx + sr, sy], [sx + sr * 0.8, sy + sr * 0.9], [sx - 0.1, sy + sr * 1.1], [sx - sr * 0.8, sy + sr * 0.9]]);
    return shape('wash paper', bag) + shape('wash deep', bag) + ink(bag, { w: 0.24 * s * 1.2, closed: true, step: 6 }) + blot(put([[-6.6, -0.4], [-5.4, -6], [-4.2, -11], [-3, -15.6], [-0.4, -17.8], [2.6, -16], [3.8, -11], [4.6, -7], [7.4, -1.6], [9.4, -0.8], [9.2, 0.5], [5.6, 0.4], [3.4, -1.8], [0.6, -2.6], [-1.6, -1.4], [-2.8, 0.5], [-7, 0.5]]), true, 3) + head(x + 0.7 * s, y - 20.9 * s, 3 * s) + ink(put([[1.6, -15], [4, -11.6], [7.4, -12.4]]), 0.26 * s * 5) + ink(put([[7.2, -21], [8, -10], [8.8, 0.4]]), 0.12 * s * 5) + ink(put([[-1.6, -15.4], [-4, -13.2], [sx + sr * 0.5, sy - sr * 0.4]]), 0.2 * s * 5) + thread(put([[sx - sr * 1.02, sy - sr * 0.1], [sx - 0.2, sy + sr * 0.24], [sx + sr * 1, sy - sr * 0.14]]), { w, taper: 0.05, step: 4 });
  };
  const draw = (far: P[], city: Who, slopes: [string, P[]][], bottom: number, home: Who, doors: P, two: Who[], furrows: P[][], tree: Who, way: P[], son: Who, sack: [number, number, number], grass: [number, number][], k: number, w: number) => {
    const [hx, hy, hs] = home; const [tx, ty, ts] = tree; const top = ring(tx, ty - 34 * ts, 17 * ts, 15 * ts, 9);
    return [ink(far, 1.4), town(...city), ...slopes.map(([cls, o]) => shape('wash paper', [...curve(o, false, 8), [600, bottom - 12], [-150, bottom - 12]], false) + field(cls, o, bottom, 5) + ink(o, 1.6)), strokes(furrows, 1.2), ink([[tx, ty], [tx, ty - 24 * ts]], 3 * ts), shape('wash paper', top), shape('wash deep', top), ink(top, { w: 1.6, closed: true }), slab(box(hx, hy, 62 * hs, 40 * hs), 'paper', 1.9), slab(box(hx + 38 * hs, hy, 40 * hs, 26 * hs), 'shade', 1.8), slab(box(hx - 3 * hs, hy - 40 * hs, 68 * hs, 5 * hs), 'ochre', 1.5), slab(box(hx + 14 * hs, hy, 12 * hs, 23 * hs), 'deeper', 1.5), slab(box(hx + 42 * hs, hy - 26 * hs, 8 * hs, 8 * hs), 'deeper', 1.2), ...two.map((p, i) => person(...p, i ? -0.4 : 0.4)), arm(...two[0], [[2.2, -14.4], [5.4, -13.8], [7.4, -17]], 1.7), arm(...two[1], [[-2.2, -14], [-6, -10], [-7.4, -5]], 1.7), arm(...two[1], [[-7.6, -16], [-7.4, 0]], 1.2), tufts(grass, k), thread([doors, ...way], { w, taper: 0.1, step: 5 }), goes(son, w, sack)].join('');
  };
  return {
    ref: 'Luke 15:11-13',
    wide: draw([[-130, 76], [-20, 56], [80, 74], [190, 48], [290, 70], [400, 52], [520, 72]], [352, 56, 0.6], [['glow', [[-130, 104], [-20, 92], [90, 90], [190, 108], [300, 96], [520, 78]]], ['shade', [[-130, 168], [0, 160], [120, 150], [260, 140], [400, 130], [520, 134]]], ['ochre', [[-130, 214], [0, 206], [140, 216], [300, 202], [520, 208]]]], 289, [54, 126, 0.92], [73, 126], [[126, 134, 27], [24, 140, 25]], [[[-14, 142], [20, 145], [54, 142]], [[-22, 148], [22, 151], [66, 148]], [[-30, 155], [20, 157], [70, 154]]], [36, 118, 0.9], [[76, 136], [104, 142], [160, 138], [206, 148], [186, 166], [120, 176], [70, 194], [84, 218], [150, 226], [216, 214], [246, 190]], [306, 284, 176], [-6.6, -12.4, 3.4], [[36, 256], [150, 262], [196, 278]], 1, 3.8),
    tall: draw([[-150, 180], [-20, 140], [90, 174], [210, 122], [330, 164], [450, 128], [600, 160]], [390, 143, 0.95], [['glow', [[-150, 236], [-20, 214], [110, 210], [230, 242], [340, 220], [600, 188]]], ['shade', [[-150, 366], [0, 350], [140, 336], [300, 318], [450, 300], [600, 306]]], ['ochre', [[-150, 476], [0, 462], [160, 480], [320, 452], [600, 462]]]], 689, [80, 284, 1.45], [110, 284], [[196, 296, 42], [36, 308, 39]], [[[-30, 312], [20, 317], [76, 312]], [[-40, 324], [24, 329], [96, 324]], [[-50, 337], [20, 341], [84, 336]]], [50, 270, 1.4], [[114, 300], [160, 312], [240, 304], [300, 322], [276, 354], [170, 372], [84, 404], [70, 450], [130, 480], [200, 470], [224, 440]], [306, 664, 290], [-6.4, -12.8, 3.3], [[60, 560], [150, 610], [70, 650]], 1.5, 5.4),
  };
};

// ---------- Matthew 20: one day in the vineyard: the thread is the way of the sun, and it stops at each hour when workers are hired ----------
const hours = (): Opening => {
  const draw = (top: number, floor: number, bottom: number, L: number, R: number, arc: [number, number, number, number], van: number, feet: number[], widths: number, sun: number, folk: Who[][], k: number, w: number) => {
    const [cx, cy, rx, ry] = arc; const on = (h: number): P => { const a = Math.PI * (1 - h / 12); return [cx + Math.cos(a) * rx, cy - Math.sin(a) * ry]; }; const stops = [0, 3, 6, 9, 11].map(on);
    const day = Array.from({ length: 25 }, (_, i) => on(-0.4 + (i / 24) * 12.8)); const far = floor + 3 * k; const low = bottom - 7 * k;
    const hands = folk.flat(); const worker = ([x, y, h]: Who) => { const q = h / 24; return blot(move([[-4.6, 0], [-3.4, -14], [0, -17.6], [3.4, -14], [4.8, 0], [0, 0.8]], x, y, q), true, 7) + dots('ink', [[x + 0.4 * q, y - 20.6 * q, 3 * q]]); };
    const free = ([x, y]: P) => hands.every(([a, b, h]) => Math.abs(x - a) > h * 0.36 || y > b + 7 * k || y < b - h * 1.1);
    // A row of vines runs from the horizon to the front and gets wider on the way.
    const row = (f: number, i: number) => { const n = 5; const step = (j: number) => (j / n) ** 1.7; const c = (t: number): P => mix([van + (f - van) * 0.09, far], [f, low], t); const half = (t: number) => (1.5 * k + (widths - 1.5 * k) * t); const edge = (d: 1 | -1) => Array.from({ length: n * 2 + 1 }, (_, j): P => { const t = step(j / 2); const [x, y] = c(t); return [x + d * half(t) * (j % 2 ? 1.12 : 0.76), y - half(t) * 0.12]; }); const o = [...edge(-1), ...edge(1).reverse()]; return shape('wash paper', o, true, 20) + shape('wash deep', o, true, 20) + ink(o, { w: 1.5, closed: true, step: 26 }) + dots('ink', [2.1, 3.1, 4.1].flatMap((j) => { const t = step(j + 0.4 * rnd(i + j)); const [x, y] = c(t); const r = 1 + 2.2 * t * k; const o = (rnd(i * 7 + j) - 0.5) * half(t); return !free([x + o, y + r]) ? [] : [[-1.1, 0], [1.1, 0.2], [0, 1.8]].map(([a, b]): Who => [x + a * r + o, y + b * r, r]); })); };
    return [shape('wash water', [[L, top], [R, top], [R, floor], [L, floor]], false), thread(day, { w, taper: 0.1, step: 7 }), ...stops.map(([x, y], i) => light(ring(x, y, sun, sun, 13)) + ink(ring(x, y, sun, sun, 13), { w: 1.7 * Math.sqrt(k), closed: true, step: 6 }) + bars(Array.from({ length: 10 }, (_, j): [P, P] => { const a = (j / 10) * Math.PI * 2 + i; return [[x + Math.cos(a) * sun * 1.3, y + Math.sin(a) * sun * 1.3], [x + Math.cos(a) * sun * 1.62, y + Math.sin(a) * sun * 1.62]]; }), 1.5 * Math.sqrt(k))), shape('wash paper', [[L, floor], [R, floor], [R, bottom - 8], [L, bottom - 8]], false), field('ochre', [[L, floor], [R, floor]], bottom, 5), ink([[L, floor], [cx, floor + 0.8], [R, floor]], 1.7), ...feet.map(row), ...hands.map(worker)].join('');
  };
  return {
    ref: 'Matthew 20:1-7',
    wide: draw(-60, 168, 289, -130, 520, [195, 168, 168, 132], 195, [-330, -190, -84, 12, 104, 195, 286, 378, 474, 580, 720], 27, 15, [[[52, 232, 36], [40, 256, 42], [64, 270, 46]], [[118, 206, 28], [128, 218, 31]], [[172, 246, 40], [158, 268, 46]], [[240, 224, 33], [250, 240, 37]], [[338, 262, 44]]], 1, 3.8),
    tall: draw(-130, 396, 689, -150, 600, [225, 396, 184, 262], 225, [-420, -240, -90, 30, 130, 225, 320, 420, 540, 690, 870], 40, 24, [[[44, 560, 68], [30, 612, 80]], [[136, 486, 50], [148, 514, 56]], [[202, 566, 68], [184, 622, 80]], [[290, 520, 57], [302, 552, 64]], [[392, 616, 80]]], 1.5, 5.2),
  };
};

// ---------- Luke 11: a town at midnight, one lit door, and one line through the street to a door that is shut ----------
const midnight = (): Opening => {
  const [a, b] = [0.88, 0.47];
  const draw = (top: number, L: number, R: number, bottom: number, zero: P, U: number, rows: [number, number[], number[]][], his: [number, number], theirs: [number, number], way: [number, number][], man: [number, number], sky: [number, Who, Who[]], k: number, w: number) => {
    // i runs along the street, down to the right; j runs across it, down to the left; v goes up.
    const [line0, full, stars] = sky;
    const at = (i: number, j: number, v = 0): P => [zero[0] + (i - j) * a * U, zero[1] + (i + j) * b * U - v * U];
    const face = (o: P[], cls: string) => shape('wash paper', o, false) + shape(`wash ${cls}`, o, false);
    const house = (i: number, j: number, len: number, hi: number) => { const [d, r] = [1.05, 0.1]; const [p, q, u, c, e, f, g] = [at(i, j), at(i + len, j), at(i + len, j - d), at(i, j, hi), at(i + len, j, hi), at(i + len, j - d, hi), at(i, j - d, hi)]; const [m, n, o, l] = [at(i + r, j - r, hi - 0.06), at(i + len - r, j - r, hi - 0.06), at(i + len - r, j - d + r, hi - 0.06), at(i + r, j - d + r, hi - 0.06)];
      if (q[1] > bottom - 6 || u[0] < L || p[0] > R || g[1] < line0 || f[1] < line0) return ''; return face([p, q, e, c], 'night') + salt(blot([q, u, f, e], false)) + face([c, e, f, g], 'night') + bars([[p, q], [q, u], [q, e], [p, c], [u, f], [c, e], [e, f], [f, g], [g, c]], 1.8 * Math.sqrt(k)) + bars([[m, n], [n, o], [o, l], [l, m]], 1.1 * Math.sqrt(k)); };
    const frame = (o: P[], t: number) => bars(o.map((p, i): [P, P] => [p, o[(i + 1) % o.length]]), t);
    const door = (i: number, j: number, open: boolean) => { const o = [at(i, j), at(i + 0.32, j), at(i + 0.32, j, 0.56), at(i, j, 0.56)]; return open ? light(o, false) + frame(o, 2) : salt(blot(o, false)) + frame(o, 2) + slab([at(i - 0.07, j, 0.24), at(i + 0.39, j, 0.24), at(i + 0.39, j, 0.33), at(i - 0.07, j, 0.33)], 'shade', 1.3); };
    const pane = (i: number, j: number, hi: number) => { if (hi < 0.66) return ''; const o = [at(i, j, 0.4), at(i + 0.16, j, 0.4), at(i + 0.16, j, 0.6), at(i, j, 0.6)]; return salt(blot(o, false)) + frame(o, 1.2); }; const [mx, my] = at(...man); const mh = 0.6 * U;
    const spill = [at(his[0], his[1]), at(his[0] + 0.32, his[1]), at(his[0] + 0.5, his[1] + 0.42), at(his[0] - 0.12, his[1] + 0.42)];
    return [field('deeper', [[L, line0], [R, line0]], bottom, 5), salt(blot([[L, top], [R, top], [R, line0], [L, line0]], false) + dots('wash paper', [full, ...stars])), ink([[L, line0], [200, line0 + 1], [R, line0]], 1.6), ...rows.map(([j, starts, his1]) => starts.map((i, n) => { const hi = his1[n % his1.length]; const walls = house(i, j, 1.1, hi); return walls && walls + (j === his[1] && i < his[0] && i + 1.1 > his[0] ? pane(i + 0.8, j, hi) + door(his[0], j, true) + light(spill, false) : j === theirs[1] && i < theirs[0] && i + 1.1 > theirs[0] ? door(theirs[0], j, false) : pane(i + 0.2, j, hi) + (n % 2 ? pane(i + 0.7, j, hi) : '')); }).join('') + (j === his[1] ? thread(way.map(([p, q]) => at(p, q)), { w, taper: 0.12, step: 5 }) + person(mx, my, mh, -0.5) + arm(mx, my, mh, [[-2.2, -14.4], [-5.4, -15.6], [-9.4, -20]], 2) + arm(mx, my, mh, [[2.2, -14.4], [4.2, -10.4], [2, -8]], 1.8) : ''))].join('');
  };
  const line1 = [0.7, 0.9, 0.76, 1]; const line2 = [0.94, 0.8, 1, 0.72]; const line3 = [0.5, 0.6, 0.46];
  const far = (from: number, n: number) => Array.from({ length: n }, (_, i) => from + i * 1.34);
  return {
    ref: 'Luke 11:5-7',
    wide: draw(-60, -130, 520, 289, [192, 188], 66, [[-4.9, far(-1.08, 5), line1], [-3.3, far(-2.44, 7), line2], [-1.7, far(-3.74, 9), line1], [0, far(-4.34, 9), [0.94, 0.8, 0.82, 0.72]], [2.9, far(-3.6, 9), line3]], [1.3, 0], [-1.35, 0], [[1.46, 0.02], [1.44, 0.44], [1.1, 0.72], [0.6, 0.5], [0.1, 0.44], [-0.24, 0.66], [-0.5, 0.42]], [-0.6, 0.2], [40, [352, 18, 11], [[24, 14, 1.4], [66, 30, 1], [112, 10, 1.2], [158, 26, 1.5], [206, 12, 1], [250, 30, 1.2], [300, 10, 1.4], [-40, 20, 1.2], [430, 26, 1.2]]], 1, 4),
    tall: draw(-130, -150, 600, 689, [232, 400], 102, [[-6.7, far(-1.6, 6), line2], [-5.1, far(-2.88, 8), line1], [-3.4, far(-4.28, 9), line2], [-1.7, far(-5.08, 10), line1], [0, far(-4.44, 9), line2], [2.9, far(-4.4, 10), line3], [4.5, far(-3.3, 8), line3]], [0.98, 0], [-1.45, 0], [[1.14, 0.02], [1.12, 0.46], [0.8, 0.78], [0.3, 0.54], [-0.1, 0.46], [-0.4, 0.68], [-0.62, 0.42]], [-0.7, 0.2], [148, [372, 70, 22], [[40, 40, 2], [96, 96, 1.5], [150, 30, 1.8], [206, 80, 2.2], [262, 36, 1.5], [310, 112, 1.8], [30, 122, 1.6], [430, 120, 1.8], [160, 124, 1.4], [-60, 60, 2], [520, 50, 2]]], 1.5, 5.6),
  };
};

// ---------- Luke 12: his barns are full, and over them he already draws a bigger one in the air ----------
const bigger = (): Opening => {
  const draw = (hills: P[], floor: number, bottom: number, barns: [number, number, number][], plan: P[][], man: Who, heaps: Who[], sheaves: Who[], k: number, w: number) => {
    const heap = ([x, y, s]: Who, i: number) => { const o = move([[-26, 0], [-18, -8], [-8, -17], [0, -20], [9, -16], [19, -7], [27, 0], [0, 2.4]], x, y, s); return shape('wash paper', o) + shape('wash glow', o) + ink(o, { w: 1.6 * Math.sqrt(k), closed: true, step: 6 }) + strokes(Array.from({ length: 13 }, (_, j): P[] => { const u = (rnd(j + i * 13) - 0.5) * 34; const v = -2 - rnd(j + i * 29) * (13 - Math.abs(u) * 0.6); return move([[u, v], [u + 2.6, v - 1.4]], x, y, s); }), 1.4 * Math.sqrt(k)); };
    const sheaf = ([x, y, s]: Who) => { const o = move([[-7, 0], [-3, -13], [-10, -29], [0, -33], [10, -29], [3, -13], [7, 0]], x, y, s); return shape('wash paper', o) + shape('wash glow', o) + ink(o, { w: 1.5 * Math.sqrt(k), closed: true, step: 6 }) + strokes([[[-1, -15], [-5, -28]], [[0, -15], [0, -30]], [[1, -15], [5, -28]], [[-3.4, -13], [3.4, -13.4]]].map((l) => move(l as P[], x, y, s)), 1.4 * Math.sqrt(k)); };
    return [ink(hills, 1.5), field('ochre', [[hills[0][0], floor], [hills[hills.length - 1][0], floor]], bottom, 5), ink([[hills[0][0], floor], [200, floor + 0.8], [hills[hills.length - 1][0], floor]], 1.7), ...plan.map((l) => thread(l.flatMap(([x, y]): P[] => [[x, y], [x + 0.01, y]]), { w, taper: 0.06, step: 9 })), ...barns.map(([x, a, b]) => slab(box(x, floor, a, b), 'shade', 2) + slab(box(x - 4 * k, floor - b, a + 8 * k, 6 * k), 'paper', 1.7) + slab(box(x + a * 0.26, floor, a * 0.48, b * 0.66), 'deeper', 1.8)), ...heaps.map(heap), ...sheaves.map(sheaf), person(...man, 0.4), arm(...man, [[2.4, -14.6], [5.4, -17], [8.6, -21.4]], 1.9), arm(...man, [[-2.4, -14.4], [-4.8, -10.6], [-2.4, -8.4]], 1.8)].join('');
  };
  return {
    ref: 'Luke 12:16-18',
    wide: draw([[-130, 150], [-20, 124], [80, 144], [190, 118], [300, 142], [410, 120], [520, 144]], 236, 289, [[132, 58, 52], [204, 66, 60], [284, 56, 50]], [[[100, 236], [100, 48], [86, 48], [86, 28], [366, 28], [366, 48], [100, 48], [352, 48], [352, 236]], [[165, 236], [165, 108], [287, 108], [287, 236]]], [54, 262, 78], [[162, 246, 1], [238, 247, 1.1], [312, 246, 0.95]], [[372, 274, 0.9], [350, 280, 0.8], [112, 276, 0.7]], 1, 3.8),
    tall: draw([[-150, 380], [-20, 336], [90, 370], [210, 322], [330, 362], [450, 328], [600, 366]], 548, 689, [[142, 74, 66], [230, 86, 76], [332, 72, 62]], [[[118, 548], [118, 262], [102, 262], [102, 232], [442, 232], [442, 262], [118, 262], [426, 262], [426, 548]], [[198, 548], [198, 352], [346, 352], [346, 548]]], [66, 626, 142], [[179, 562, 1.3], [273, 564, 1.5], [368, 562, 1.2]], [[404, 640, 1.5], [358, 654, 1.3], [180, 650, 1.2]], 1.5, 5.2),
  };
};

// ---------- Matthew 25: ten women wait at night, each with a light, and look along a road on which nobody comes yet ----------
const tenLights = (): Opening => {
  const waitsHere = ([x, y, h]: Who, d: 1 | -1) => { const s = h / 24; const seated = blot(move([[-7, 0.4], [-7.4, -4], [-5.6, -10.4], [-2, -13], [1.2, -11.4], [2.4, -7.4], [6, -9.4], [8, -8.4], [10.6, -1], [10, 0.6]], x, y, d * s, s), true, 8) + dots('ink', [[x - d * s, y - 16.2 * s, 3.1 * s]]); const [lx, ly] = [x + d * 15 * s, y - 2 * s]; const cloth = move([[2.2, -18.4], [-0.4, -20.4], [-3.6, -19.4], [-5, -16], [-5.8, -11], [-7.6, -5.4], [-3.8, -7], [-2, -12], [0.2, -15.2]], x, y, d * s, s); const cup = move([[-3.4, -0.4], [-2.6, 2.2], [2.6, 2.2], [3.6, -0.6]], lx, ly, s);
    return salt(shape('wash paper', ring(lx, ly - 2.8 * s, 4.4 * s, 4.8 * s, 10), true, 6)) + salt(blot(move([[-0.9, 0], [-1.3, -2], [0, -4.8], [1.3, -2], [0.9, 0]], lx, ly - 0.6 * s, s))) + shape('wash paper', cup, true, 6) + shape('wash ochre', cup, true, 6) + ink(cup, { w: 0.9 * Math.sqrt(s), closed: true, step: 9 }) + `<g data-c="waiting">${seated}</g>` + shape('wash paper', cloth, true, 6) + shape('wash shade', cloth, true, 6) + ink(cloth, { w: 0.9 * Math.sqrt(s), closed: true, step: 14 }); };
  const draw = (top: number, far: P[], near: P[], floor: P[], bottom: number, spread: [number, number, number, number, number], road: P[], women: [Who, 1 | -1][], k: number, w: number) => {
    const [x0, x1, y0, y1, n] = spread;
    return [shape('wash deeper', [[far[0][0], top], [far[far.length - 1][0], top], ...[...curve(far, false, 8)].reverse()], false), salt(dots('wash paper', Array.from({ length: n }, (_, i): Who => [x0 + (x1 - x0) * rnd(i + 3), y0 + (y1 - y0) * rnd(i + 61), (1 + rnd(i)) * k]))), field('deep', far, bottom, 5), ink(far, { w: 1.6, step: 18 }), shape('wash paper', [...curve(near, false, 8), [near[near.length - 1][0], bottom - 12], [near[0][0], bottom - 12]], false), field('shade', near, bottom, 5), ink(near, { w: 1.6, step: 18 }), shape('wash paper', [...curve(floor, false, 8), [floor[floor.length - 1][0], bottom - 12], [floor[0][0], bottom - 12]], false), field('ochre', floor, bottom, 5), ink(floor, { w: 1.6, step: 18 }), thread(road, { w, taper: 0.4, step: 7 }), ...[...women].sort((p, q) => p[0][1] - q[0][1]).map(([p, d]) => waitsHere(p, d))].join('');
  };
  return {
    ref: 'Matthew 25:1-5',
    wide: draw(-60, [[-130, 92], [-20, 70], [80, 88], [180, 78], [250, 98], [340, 66], [520, 90]], [[-130, 124], [0, 114], [110, 126], [220, 116], [330, 128], [520, 112]], [[-130, 152], [0, 158], [140, 150], [280, 156], [400, 148], [520, 154]], 289, [-120, 510, -50, 76, 34], [[196, 292], [200, 262], [218, 232], [252, 208], [262, 186], [230, 168], [186, 156], [176, 142], [200, 130], [228, 122], [226, 110], [204, 100], [208, 88], [216, 86]], [[[24, 194, 56], 1], [[100, 188, 54], 1], [[162, 206, 58], 1], [[34, 272, 80], 1], [[92, 234, 64], 1], [[126, 276, 82], 1], [[312, 190, 54], -1], [[370, 212, 58], -1], [[286, 248, 72], -1], [[360, 278, 80], -1]], 1, 3.6),
    tall: draw(-130, [[-150, 250], [-20, 210], [90, 244], [210, 226], [290, 262], [390, 204], [600, 244]], [[-150, 316], [0, 298], [130, 320], [250, 300], [380, 322], [600, 296]], [[-150, 384], [0, 394], [160, 378], [320, 390], [460, 376], [600, 388]], 689, [-140, 590, -120, 214, 40], [[226, 694], [232, 640], [262, 584], [300, 540], [306, 490], [258, 450], [204, 420], [190, 380], [220, 346], [262, 322], [258, 296], [232, 272], [238, 250], [248, 244]], [[[42, 478, 88], 1], [[136, 456, 82], 1], [[178, 530, 96], 1], [[46, 562, 100], 1], [[146, 624, 112], 1], [[54, 672, 122], 1], [[380, 466, 84], -1], [[408, 530, 94], -1], [[352, 612, 108], -1], [[402, 672, 122], -1]], 1.5, 5.2),
  };
};

/** The pictures on the parables, by lesson id. */
export const PARABLES: Record<string, () => Opening> = {
  'curious/65-the-good-samaritan': roadDown,
  'curious/70-parables-of-the-kingdom': seedTree,
  'curious/161-the-great-banquet': laid,
  'curious/19-the-lost-son': leaving,
  'curious/112-two-parables-of-grace': hours,
  'curious/85-parables-of-prayer': midnight,
  'curious/96-two-rich-men': bigger,
  'curious/83-matthew-25': tenLights,
};

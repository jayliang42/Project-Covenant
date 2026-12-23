// The opening pictures from Samuel and Saul to Job. The rules are at the top of openings.ts.
import { at, curve, nib, wash, type P } from './pen.ts';
import { lamb, oak, star, tent } from './motifs.ts';
import { arm, beast, blot, corner, edges, field, head, ink, line, moon, move, n1, person, ring, rnd, shape, strokes, thread, turn, type Opening } from './openings-kit.ts';

/** The same person further away, in grey. */
const grey = (art: string) => art.replaceAll('class="ink"', 'class="wash shade"');
/** Someone who runs to the right (dir 1) or to the left. */
const runner = (x: number, y: number, h: number, dir: 1 | -1) => blot(move([[-3.6, -7], [-1.6, -15], [1.6, -17.4], [4, -14.6], [3.6, -8], [7.4, -5], [6.4, 0.4], [4.6, 0], [4.6, -3.6], [0.4, -5.4], [-3.4, -2], [-8.6, -1.6], [-8.8, -3.4], [-5, -4.2]], x, y, (dir * h) / 24, h / 24)) + head(x + (dir * 3.4 * h) / 24, y - (20.4 * h) / 24, (3 * h) / 24) + arm(x, y, h, [[dir * 2.4, -14], [dir * 6.4, -11.4], [dir * 9, -14]], 1.7) + arm(x, y, h, [[dir * 0.6, -14], [dir * -4, -12], [dir * -5.4, -8.6]], 1.7);
/** Someone who bows with the face to the ground, and faces right (dir 1) or left. */
const bows = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; const put = (pts: P[]) => move(pts, x, y, dir * s, s); return blot(put([[-13, 0], [-13.4, -5], [-10.4, -11], [-5, -12.8], [1, -10], [5.4, -5.6], [5, -3], [0, -3.6], [-3, -2.4], [-2, 0]])) + head(x + dir * 8.6 * s, y - 4.4 * s, 3 * s) + ink(put([[3, -5.4], [7, -0.8], [14.4, -0.4]]), { w: 2.1 * Math.sqrt(s) }); };

// ---------- Samuel and Saul: a line over the heads of the people, and one head stands above it ----------
const taller = (): Opening => {
  const draw = (base: number, h: number, seer: [number, number, number], xs: number[], king: number, back: string, from: P[], w: number) => {
    const [sx, sy, sh] = seer;
    const tops = xs.map((x, i): [number, number, number] => [x, base + (rnd(i + 3) - 0.5) * h * 0.05, h * (0.96 + rnd(i + 20) * 0.08)]);
    // Saul's shoulders are as high as the heads round him.
    const tall = (h * 24) / 17.4;
    const over: P[] = tops.flatMap(([x, y, k], i): P[] => (x === king ? [[x - h * 0.3, base - h * 1.07], [x - h * 0.2, base - tall * 0.97], [x, base - tall * 1.075], [x + h * 0.2, base - tall * 0.97], [x + h * 0.3, base - h * 1.07]] : [[x, y - k * 1.03], ...(i < tops.length - 1 && xs[i + 1] !== king ? [[(x + xs[i + 1]) / 2, base - h * 0.985] as P] : [])]));
    return [back, ...tops.map(([x, y, k], i) => (x === king ? '' : grey(person(x + h * 0.22, y - h * 0.09, k * (0.94 + rnd(i + 9) * 0.06))))), ...tops.map(([x, y, k]) => (x === king ? person(x, base + 2, tall) : person(x, y, k))),
      person(sx, sy, sh, 0.5), arm(sx, sy, sh, [[2.4, -14.4], [5.4, -14.6], [8.4, -17]], 2.2), thread([...from, ...over], { w, taper: 0.3 })].join('');
  };
  return {
    ref: '1 Samuel 9:2; 10:17-24',
    wide: draw(270, 92, [38, 268, 92], [124, 164, 204, 246, 290, 331, 372, 414, 455, 498], 246, ink([[-130, 124], [-20, 112], [90, 122], [200, 100], [300, 112], [410, 96], [520, 108]], 1.5) + ink([[-130, 274], [40, 271], [240, 274], [520, 271]], 1.6), [[-130, 158], [-50, 166], [38, 163], [84, 170]], 4),
    tall: draw(626, 196, [54, 622, 190], [190, 274, 362, 448, 536], 274, ink([[-150, 330], [-20, 306], [100, 322], [220, 286], [340, 300], [460, 276], [600, 292]], 1.9) + ink([[-150, 632], [60, 626], [300, 632], [600, 627]], 2), [[-150, 404], [-40, 412], [54, 414], [128, 424]], 5.4),
  };
};

// ---------- Jonathan: the line of the ground lies still under two men, and shakes under the camp ----------
const shaking = (): Opening => {
  const draw = (still: P[], quake: [number, number, number, number], bottom: number, far: P[], two: string, tents: string, crack: number, w: number) => {
    const [x0, x1, y, big] = quake;
    const n = Math.round((x1 - x0) / (big * 0.95));
    const shake = Array.from({ length: n + 1 }, (_, i): P => { const t = i / n; return [x0 + (x1 - x0) * t, y + (i % 2 ? -1 : 1) * big * Math.min(1, 0.12 + t * 1.7) * (0.75 + rnd(i + 5) * 0.5)]; });
    const ground = [...still, ...shake.flatMap(([a, b]) => corner(a, b))];
    const cracks = shake.filter((_, i) => i > 3 && i % 3 === 1).map(([a, b], i): P[] => { const l = crack * (0.5 + rnd(i + 31) * 0.7); return [[a, b + big * 1.6], [a + l * 0.16, b + big * 1.6 + l * 0.3], [a - l * 0.06, b + big * 1.6 + l * 0.55], [a + l * 0.12, b + big * 1.6 + l]]; });
    return [ink(far, 1.4), field('ochre', [...curve(still, false, 6), ...shake], bottom, 5), strokes(cracks, 1.6), tents, thread(ground, { w, taper: 0.15 }), two].join('');
  };
  /** A tent with two poles; it leans as far as `deg` says. */
  const camp = (x: number, y: number, k: number, deg: number) => { const put = (pts: P[]) => move(turn(pts, deg), x, y, k); const o = put([[-30, 0], [-13, -23], [0, -18], [13, -24], [31, 0]]); return strokes([put([[-14.6, -29], [-12.6, -20]]), put([[14.6, -30], [12.6, -21]])], 1.6) + shape('wash paper', o, false) + shape('wash shade', o, false) + edges(o, 1.8) + blot(put([[-6, 0], [-1, -13], [5, 0]]), false) + strokes([put([[-13, -21], [-17, -8]]), put([[13, -21], [18, -9]])], 1.2); };
  return {
    ref: '1 Samuel 14:13-16',
    wide: draw([[-130, 252], [-60, 256], [0, 250], [34, 252], [48, 222], [44, 190], [60, 164], [62, 138], [82, 128], [120, 130], [150, 129]], [160, 524, 130, 9], 289, [[-130, 170], [-60, 128], [-20, 140], [20, 180], [60, 172]],
      person(88, 126, 34, 0.5) + person(116, 128, 32, 0.5), ink([[150, 128], [190, 96], [250, 80], [330, 82], [420, 64], [520, 70]], 1.4) + camp(208, 124, 0.95, -10) + camp(272, 120, 1.1, 14) + camp(338, 122, 1, -17) + camp(436, 118, 1.1, 14) + runner(388, 116, 25, 1) + runner(236, 82, 15, 1) + runner(262, 80, 15, 1) + runner(296, 81, 16, 1) + runner(322, 82, 15, 1) + runner(356, 77, 15, 1) + runner(380, 71, 16, 1) + runner(476, 116, 25, 1), 60, 4),
    tall: draw([[-150, 622], [-60, 628], [0, 620], [28, 622], [44, 570], [36, 510], [56, 450], [50, 400], [66, 364], [96, 352], [130, 354]], [146, 606, 354, 14], 689, [[-150, 430], [-70, 350], [-20, 380], [30, 440], [60, 430]],
      person(88, 350, 58, 0.5) + person(130, 352, 54, 0.5), ink([[136, 348], [180, 292], [250, 262], [340, 268], [440, 236], [600, 246]], 1.8) + camp(206, 346, 1.4, -10) + camp(300, 338, 1.6, 14) + camp(480, 338, 1.5, -15) + runner(392, 336, 44, 1) + runner(232, 268, 26, 1) + runner(272, 262, 27, 1) + runner(318, 266, 26, 1) + runner(366, 262, 28, 1) + runner(408, 246, 26, 1), 130, 5.4),
  };
};

// ---------- David and Goliath: the sling goes round, and the giant is still standing ----------
const sling = (): Opening => {
  const giant = (x: number, y: number, h: number) => {
    const s = h / 24;
    const cap = move([[-3.7, -19.6], [-3.6, -22.4], [-2.2, -24.4], [0, -25], [2.2, -24.4], [3.6, -22.4], [3.7, -19.6], [0, -20.4]], x, y, s);
    const mail = Array.from({ length: 4 }, (_, i): P[] => [[-3.2 - i * 0.24, -13 + i * 2.6], [0, -12.3 + i * 2.6], [3.2 + i * 0.24, -13 + i * 2.6]]);
    return person(x, y, h) + shape('wash ochre', cap) + ink(cap, { w: 1.8, closed: true }) + strokes(mail.map((l) => move(l, x, y, s)), 1.5, 'wash ochre') + arm(x, y, h, [[-2.6, -14.6], [-6, -12], [-8.4, -14.4]], 2) + ink(move([[-8.6, 1], [-8.3, -14], [-8.6, -30]], x, y, s), 1.5 * Math.sqrt(s)) + blot(move([[-8.6, -36], [-7.3, -31], [-8.6, -29.4], [-9.9, -31]], x, y, s), false);
  };
  const bearer = (x: number, y: number, h: number) => { const o = move([[-9, -1], [-9.6, -9], [-8.6, -17], [-5, -18.6], [-1.6, -17], [-0.8, -9], [-1.4, -1], [-5, 0.4]], x, y, h / 24); return person(x, y, h) + shape('wash ochre', o) + ink(o, { w: 1.9, closed: true }) + ink(ring(x - (5.2 * h) / 24, y - (9 * h) / 24, h * 0.055, h * 0.07, 8), { w: 1.5, closed: true }); };
  const slings = (x: number, y: number, h: number, c: P, r: number, w: number) => {
    const hand: P = [x + (5.4 * h) / 24, y - (21.6 * h) / 24];
    const whirl = Array.from({ length: 27 }, (_, i): P => { const a = Math.PI * (0.62 + (i / 26) * 4.5); const k = r * (0.2 + 0.8 * (i / 26)); return [c[0] + Math.cos(a) * k, c[1] + Math.sin(a) * k * 0.62]; });
    const [ex, ey] = whirl[26];
    return thread([hand, ...whirl], { w, taper: 0.35 }) + blot(ring(ex, ey, w * 1.3, w * 1.1, 8)) + runner(x, y, h, 1) + arm(x, y, h, [[2.4, -14.6], [4.6, -18], [5.4, -21.6]], 1.8);
  };
  return {
    ref: '1 Samuel 17:3-7, 40-49',
    wide: [ink([[-130, 138], [-40, 104], [40, 128], [130, 168], [220, 176], [300, 150], [400, 98], [520, 82]], 1.5), at(12, 118, tent(), 0.5), at(376, 110, tent(), 0.46), wash('water', [[-130, 214], [-20, 220], [60, 212], [150, 222], [262, 214], [262, 226], [150, 236], [60, 226], [-20, 234], [-130, 228]]),
      field('ochre', [[-130, 262], [-20, 256], [90, 252], [200, 258], [310, 266], [420, 262], [520, 264]], 289, 4), ink([[-130, 262], [-20, 256], [90, 252], [200, 258], [310, 266], [420, 262], [520, 264]], 1.8), slings(74, 253, 70, [100, 122], 62, 3.8), giant(338, 276, 166), bearer(248, 270, 92)].join(''),
    tall: [ink([[-150, 300], [-40, 246], [50, 288], [140, 340], [230, 350], [330, 306], [440, 250], [600, 230]], 1.9), at(24, 278, tent(), 0.8), at(406, 272, tent(), 0.7), wash('water', [[-150, 486], [-20, 494], [80, 482], [200, 496], [360, 484], [600, 494], [600, 512], [360, 504], [200, 516], [80, 502], [-20, 514], [-150, 506]]),
      field('ochre', [[-150, 598], [-20, 590], [90, 584], [210, 592], [330, 606], [450, 600], [600, 604]], 689, 4), ink([[-150, 598], [-20, 590], [90, 584], [210, 592], [330, 606], [450, 600], [600, 604]], 2.1), slings(78, 586, 125, [124, 372], 88, 5), giant(370, 632, 300), bearer(222, 620, 164)].join(''),
  };
};

// ---------- David and Jonathan: an arrow that flies past the boy is a message for someone else ----------
const arrow = (): Opening => {
  const town = (x: number, y: number, s: number) => blot(move([[-30, 0], [-30, -11], [-22, -11], [-22, -19], [-12, -19], [-12, -12], [0, -12], [0, -24], [9, -24], [9, -13], [20, -13], [20, -9], [30, -9], [30, 0]], x, y, s), false);
  const grass = (all: [number, number][], s: number) => strokes(all.flatMap(([x, y]): P[][] => [[[x, y], [x - 3 * s, y - 8 * s]], [[x + 2 * s, y], [x + 2.4 * s, y - 11 * s]], [[x + 4 * s, y], [x + 8 * s, y - 7 * s]]]), 1.4);
  const draw = (hills: P[], city: string, tufts: string, bow: [number, number, number], boy: string, flight: P[], fall: number, rock: P[], hidden: string, floor: number, w: number) => {
    const [x, y, h] = bow;
    const s = h / 24;
    const tip = flight[flight.length - 1];
    const shaft = move(turn([[-32, 0], [1, 0]], fall), tip[0], tip[1], s * 0.5);
    const fly = [-31, -28, -25].flatMap((a): P[][] => [move(turn([[a, 0], [a - 4, -4]], fall), tip[0], tip[1], s * 0.5), move(turn([[a, 0], [a - 4, 4]], fall), tip[0], tip[1], s * 0.5)]);
    const point = move(turn([[14, 0], [-2, -5.4], [0.6, 0], [-2, 5.4]], fall), tip[0], tip[1], s * 0.5);
    return [field('glow', hills, floor, 5), ink(hills, 1.5), city, tufts, thread(flight.slice(0, -1).concat([shaft[0]]), { w, taper: 0.5 }), ink(shaft, { w: 2.2, taper: 0.1 }), strokes(fly, 1.4), blot(point, false),
      person(x, y, h), arm(x, y, h, [[2.4, -14.6], [7, -15.6], [11.4, -17]], 1.8), arm(x, y, h, [[1, -14.4], [4.6, -12.6], [6, -14.6]], 1.8), ink(move([[7.6, -26.6], [12, -22.6], [12.8, -17.6], [11.6, -12.2], [7, -8.6]], x, y, s), 2), ink(move([[7.6, -26.6], [7.3, -17.6], [7, -8.6]], x, y, s), 0.9),
      boy, hidden, shape('wash paper', rock), shape('wash shade', rock), ink(rock, { w: 2.1, closed: true }), strokes([[rock[2], [rock[2][0] + 5, rock[2][1] + 16], [rock[2][0] + 1, rock[2][1] + 30]], [rock[3], [rock[3][0] - 6, rock[3][1] + 20]]], 1.4)].join('');
  };
  const crouch = (x: number, y: number, h: number) => blot(move([[-8, 0], [-8.6, -7], [-5, -12.4], [0, -13], [4.6, -8], [9, -5], [9, 0]], x, y, -h / 24, h / 24)) + head(x + (3 * h) / 24, y - (15.6 * h) / 24, (3 * h) / 24);
  return {
    ref: '1 Samuel 20:18-23, 35-40',
    wide: draw([[-130, 112], [-20, 90], [60, 76], [140, 100], [260, 116], [380, 98], [520, 108]], town(52, 80, 0.8), grass([[150, 268], [214, 196], [96, 180], [270, 200], [24, 286], [372, 190], [186, 286]], 0.9), [50, 250, 72], runner(196, 222, 34, 1), [[86, 198], [124, 154], [186, 124], [256, 130], [306, 164], [330, 196]], 60,
      [[232, 286], [230, 262], [242, 240], [268, 232], [294, 242], [304, 264], [306, 286], [270, 290]], crouch(328, 284, 58), 289, 3.6),
    tall: draw([[-150, 232], [-20, 196], [80, 176], [180, 206], [300, 226], [420, 200], [600, 214]], town(86, 180, 1.3), grass([[210, 600], [60, 420], [320, 470], [150, 344], [404, 420], [30, 660], [262, 340]], 1.5), [72, 590, 128], runner(246, 432, 56, 1), [[138, 498], [170, 390], [224, 300], [294, 262], [350, 292], [378, 352]], 68,
      [[232, 664], [228, 620], [250, 582], [294, 566], [336, 584], [354, 622], [356, 664], [296, 672]], crouch(388, 662, 96), 689, 5),
  };
};

// ---------- David spares Saul: a way in and out between the sleepers, and not one of them wakes ----------
const asleep = (): Opening => {
  /** A sleeper seen from above: a body and a head, in one path with all the others. */
  const lying = (x: number, y: number, l: number, deg: number) => { const [a, b, c] = move(turn([[-l * 0.5, 0], [0, l * 0.03], [l * 0.26, 0]], deg), x, y); const [u, v] = move(turn([[l * 0.46, 0]], deg), x, y)[0]; const r = n1(l * 0.13); return nib([a, b, c], { w: l * 0.3, taper: 0.35, step: 6 }) + `M${n1(u - Number(r))} ${n1(v)}a${r} ${r} 0 1 0 ${n1(Number(r) * 2)} 0a${r} ${r} 0 1 0 ${n1(Number(r) * -2)} 0z`; };
  const draw = (c: P, squash: number, rows: number[], gaps: number[], l: number, hill: P[], out: P[], two: string, bed: number, box: [number, number, number, number], line0: number, sky: string, w: number) => {
    const spot = (r: number, deg: number): P => [c[0] + Math.cos((deg * Math.PI) / 180) * r, c[1] + Math.sin((deg * Math.PI) / 180) * r * squash];
    // Along the lane between two rows, from one gap to the next.
    const lane = (r: number, from: number, to: number): P[] => { const n = Math.max(2, Math.round(Math.abs(to - from) / 26)); return Array.from({ length: n + 1 }, (_, i) => spot(r, from + ((to - from) * i) / n)); };
    const mid = rows.slice(1).map((r, i) => (r + rows[i]) / 2);
    const way = [spot(rows[0] * 0.8, gaps[0]), ...mid.flatMap((r, i) => lane(r, gaps[i], gaps[i + 1])), spot(rows[rows.length - 1] + l * 0.7, gaps[gaps.length - 1]), ...out];
    // A sleeper leaves room for the way: no part of anyone comes near the line.
    const track = curve(way, false, 4);
    const clear = (x: number, y: number, deg: number) => [-0.5, 0, 0.26, 0.46].some((t) => { const [u, v] = move(turn([[l * t, 0]], deg), x, y)[0]; return track.some(([a, b]) => Math.hypot(a - u, b - v) < l * 0.24 + w); }) ? '' : lying(x, y, l, deg);
    const men = rows.flatMap((r, k) => { const n = Math.floor((Math.PI * r * (1 + squash)) / (l * 1.3)); return Array.from({ length: n }, (_, i) => gaps[k] + 360 / n / 2 + (360 / n) * i + 0).filter((d) => { const off = Math.abs(((d - gaps[k] + 540) % 360) - 180); return (off * Math.PI * r) / 180 > l * (k ? 0.62 : 0.95); })
      .map((d, i) => { const [x, y] = spot(r, d); return clear(x, y, d + 90 + (rnd(i + k * 40) - 0.5) * 44 + (rnd(i + k * 13) > 0.5 ? 180 : 0)); }); });
    const mat = move([[-bed * 0.7, -bed * 0.3], [bed * 0.7, -bed * 0.26], [bed * 0.72, bed * 0.3], [-bed * 0.7, bed * 0.28]], c[0], c[1]);
    const [L, R, top, bottom] = box;
    return [shape('wash deep', [[L, top], [R, top], [R, bottom - 40], [L, bottom - 40]].map(([x, y]): P => [x, Math.min(y, line0)]), false), sky, field('shade', [[L, line0], [(L + R) / 2, line0 - 3], [R, line0]], bottom, 6), ink([[L, line0], [(L + R) / 2, line0 - 3], [R, line0]], 1.5), shape('wash paper', hill), shape('wash ochre', hill), ink(hill.slice(0, 7), 1.8), shape('wash ochre', mat, false), edges(mat, 1.4), `<path class="ink" d="${men.join('')}${lying(c[0], c[1], bed, 180)}"/>`, thread(way, { w, taper: 0.3 }), two].join('');
  };
  const carries = (x: number, y: number, h: number) => person(x, y, h) + arm(x, y, h, [[2.4, -14.4], [6, -13], [8, -15]], 1.8) + arm(x, y, h, [[8, 1], [8, -28]], 1.2) + blot(move([[8, -34], [9.6, -28.6], [6.4, -28.6]], x, y, h / 24), false) + arm(x, y, h, [[-2.4, -14.4], [-6, -12.4], [-7.6, -10]], 1.8) + blot(move([[-1.6, 0], [-3.4, -2.6], [-3.6, -5.4], [-1.8, -7.6], [-1.9, -9.6], [1.9, -9.6], [1.8, -7.6], [3.6, -5.4], [3.4, -2.6], [1.6, 0]], x - (9 * h) / 24, y - (1.4 * h) / 24, h / 24)) + ink(ring(x - (9 * h) / 24, y - (10.6 * h) / 24, (2 * h) / 24, (1.6 * h) / 24, 8), { w: 1.3, closed: true });
  return {
    ref: '1 Samuel 26:5-16',
    wide: draw([150, 170], 0.72, [44, 82, 120], [190, 40, -34], 26, [[236, 70], [270, 62], [300, 44], [340, 36], [400, 38], [460, 26], [540, 30], [540, 92], [440, 88], [340, 82], [270, 80]], [[276, 92], [292, 68], [318, 50]], carries(338, 52, 34) + person(368, 53, 32), 34, [-130, 520, -60, 289], 62, moon(60, 22, 11) + [[14, 14, 2], [104, 36, 2.4], [142, 10, 2], [196, 28, 2.4], [240, 6, 2], [-40, 30, 2.4], [-90, 4, 2], [430, 4, 2.2], [290, 18, 2]].map(([a, b, c]) => star(a, b, c)).join(''), 3.4),
    tall: draw([204, 452], 1.12, [66, 120, 174], [200, 20, -62], 38, [[196, 214], [240, 196], [280, 164], [330, 146], [400, 148], [480, 128], [620, 134], [620, 236], [480, 232], [340, 232], [250, 230]], [[312, 244], [304, 206], [330, 176]], carries(350, 166, 72) + person(404, 168, 66), 52, [-150, 600, -130, 689], 206, moon(92, 84, 19) + [[36, 40, 3.4], [160, 60, 3.6], [220, 26, 3.2], [40, 150, 3.4], [150, 146, 3.2], [290, 80, 3.6], [410, 50, 3.4], [210, 112, 3], [-60, 90, 3.4], [520, 70, 3.4], [330, 20, 3]].map(([a, b, c]) => star(a, b, c)).join(''), 4.8),
  };
};

// ---------- Abigail: the march comes down the mountain, meets her, and turns round ----------
const turned = (): Opening => {
  /** A man who walks to the left, his arm down and his sword in its place at the hip. */
  const armed = (x: number, y: number, h: number) => person(x, y, h, -0.6) + arm(x, y, h, [[-2, -14.4], [-5, -11], [-4.6, -7.4]], 1.8) + arm(x, y, h, [[2, -10], [5.4, -6], [8.8, -1.6]], 1.6) + (h > 34 ? arm(x, y, h, [[2.6, -5.8], [5.6, -8.4]], 1.4) : '');
  const gifts = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const skin = (a: number) => { const o = put(([[-7, 0], [-8, -9], [-4, -16], [-1.6, -21], [2, -21], [4, -16], [8, -8], [7, 0]] as P[]).map(([u, v]): P => [u + a, v])); return shape('wash paper', o) + shape('wash shade', o) + ink(o, { w: 1.6, closed: true }); };
    const loaf = (a: number, b: number) => { const o = put(ring(a, b, 7, 3.6, 8)); return shape('wash ochre', o) + ink(o, { w: 1.4, closed: true }); };
    return skin(-32) + skin(-17) + [[2, -3], [16, -3], [30, -3], [9, -9], [23, -9], [16, -15]].map(([a, b]) => loaf(a, b)).join('');
  };
  const draw = (hill: P[], slope: P[], bottom: number, march: P[], home: P[], men: [number, number, number][], art: string, w: number) => [ink(hill, 1.4), field('ochre', slope, bottom, 5), ink(slope, 1.8), thread([...march, ...home], { w, taper: 0.3 }), ...men.sort((a, b) => a[1] - b[1]).map((m) => armed(...m)), art].join('');
  return {
    ref: '1 Samuel 25:18-35',
    wide: draw([[-130, 120], [-40, 92], [40, 116], [120, 84], [210, 96]], [[-130, 192], [-20, 186], [80, 170], [170, 128], [250, 78], [340, 48], [430, 42], [520, 30]], 289, [[520, 56], [430, 72], [376, 78], [344, 108], [300, 116], [276, 148], [234, 158], [204, 186]], [[182, 212], [192, 236], [230, 240], [290, 226], [350, 236], [430, 226], [520, 232]],
      [[386, 80, 25], [366, 90, 26], [339, 111, 29], [306, 120, 32], [288, 140, 34], [268, 154, 37], [244, 160, 40], [410, 75, 24]], armed(208, 196, 54) + bows(144, 214, 50, 1) + beast(38, 208, 0.5) + beast(66, 262, 0.72) + gifts(142, 276, 0.8), 3.8),
    tall: draw([[-150, 300], [-40, 236], [50, 280], [150, 220], [240, 240]], [[-150, 470], [-20, 456], [80, 410], [160, 320], [240, 214], [330, 146], [440, 116], [600, 90]], 689, [[600, 140], [470, 160], [380, 180], [396, 244], [340, 280], [296, 300], [310, 364], [262, 400], [232, 440]], [[204, 490], [220, 528], [280, 532], [360, 508], [440, 524], [600, 516]],
      [[440, 168, 38], [408, 172, 40], [382, 190, 42], [396, 226, 45], [388, 256, 48], [352, 280, 51], [302, 326, 57], [306, 374, 62], [266, 404, 68]], armed(236, 462, 94) + bows(142, 498, 84, 1) + beast(44, 580, 0.72) + beast(110, 660, 1) + gifts(262, 660, 1.4), 5.2),
  };
};

// ---------- David: the thread is strung on his harp, and leads back to the sheep ----------
const harp = (): Opening => {
  const draw = (x: number, y: number, s: number, n: number, away: P[], hills: P[][], bottom: number, boy: string, flock: string, w: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const box = put([[-56, -30], [-20, -25], [20, -25], [56, -30], [54, -10], [44, 2], [16, 6], [-16, 6], [-44, 2], [-54, -10]]);
    const side = (dir: 1 | -1) => put(([[46, -27], [58, -60], [70, -96], [66, -128], [74, -134], [82, -98], [70, -58], [58, -27]] as P[]).map(([a, b]): P => [a * dir, b]));
    const bar = put([[-86, -114], [0, -119], [86, -114], [86, -107], [0, -111], [-86, -107]]);
    const wood = (o: P[]) => shape('wash ochre', o) + ink(o, { w: 2.1, closed: true });
    const strings = Array.from({ length: n }, (_, i): P[] => { const t = i / (n - 1) - 0.5; const high = put([[t * 98, -111]])[0]; const low = put([[t * 62, -17]])[0]; return i % 2 ? [low, high] : [high, low]; }).flat();
    return [...hills.map((h, i) => (i === hills.length - 1 ? field('glow', h, bottom, 5) : '') + ink(h, 1.6)), flock, wood(side(1)), wood(side(-1)), wood(box), ink(put([[-34, -8], [0, -4], [34, -8]]), 1.3), wood(bar), thread([...strings.flatMap(([a, b]) => corner(a, b)), ...away], { w, taper: 0.25, step: 7 }), boy].join('');
  };
  const sheep = (all: [number, number, number][]) => `<g class="salt">${all.map(([x, y, s]) => at(x, y, lamb(), s)).join('')}</g>`;
  return {
    ref: '1 Samuel 16:11, 16-23',
    wide: draw(140, 258, 1.42, 7, [[196, 246], [222, 262], [262, 256], [282, 226], [264, 200], [286, 178], [318, 172]], [[[-130, 126], [-20, 104], [60, 116], [160, 96], [270, 112], [390, 86], [520, 100]], [[-130, 262], [-20, 258], [90, 262], [190, 250], [260, 206], [320, 184], [400, 176], [520, 184]]], 289, person(336, 182, 40) + arm(336, 182, 40, [[7, 0.4], [6.6, -20], [8.6, -22.6], [10.4, -20.6]], 1.3) + arm(336, 182, 40, [[2.4, -14], [6.6, -13]], 1.7), sheep([[300, 216, 0.7], [348, 208, 0.78], [326, 238, 0.86], [374, 232, 0.86], [288, 246, 0.8], [362, 262, 0.95]]), 3),
    tall: draw(212, 432, 2.2, 7, [[300, 418], [352, 440], [396, 484], [360, 528], [280, 520], [200, 532], [150, 560], [128, 590]], [[[-150, 232], [-20, 200], [80, 220], [200, 186], [330, 210], [460, 176], [600, 196]], [[-150, 446], [-20, 436], [100, 424], [230, 420], [350, 426], [460, 440], [600, 434]]], 689, person(106, 610, 74) + arm(106, 610, 74, [[-7, 0.4], [-6.6, -20], [-8.6, -22.6], [-10.4, -20.6]], 1.3) + arm(106, 610, 74, [[-2.4, -14], [-6.6, -13]], 1.7), sheep([[196, 600, 1.3], [262, 580, 1.2], [332, 594, 1.3], [400, 572, 1.2], [230, 652, 1.5], [310, 646, 1.4], [386, 654, 1.5], [38, 660, 1.4]]), 4.4),
  };
};

// ---------- Mephibosheth: one hem runs along the whole table, and ends at the place kept for him ----------
const place = (): Opening => {
  const draw = (box: [number, number, number, number], seats: [number, number][], king: number, empty: number, guest: [number, number, number], floor: number, from: P[], h: number, k: number, w: number) => {
    const [x0, x1, top, low] = box;
    const chair = (x: number, high: number, wide: number) => { const o: P[] = [[x - wide, top + 4], [x - wide * 0.96, top - high], [x, top - high * 1.13], [x + wide * 0.96, top - high], [x + wide, top + 4]]; return shape('wash ochre', o, false) + line(o, 1.8); };
    const drops = Math.round((x1 - x0) / (38 * k));
    const hem: P[] = Array.from({ length: drops * 2 + 1 }, (_, i): P => [x0 - 5 * k + ((x1 - x0 + 10 * k) * i) / (drops * 2), low + (i % 2 ? 5 : -1.5) * k]);
    const cloth: P[] = [[x0, top], ...curve(hem, false, 6), [x1, top]];
    const folds = hem.filter((_, i) => i % 2 === 0 && i > 0 && i < drops * 2).map(([a, b]): P[] => [[a, b - 3], [a + 2 * k, (top + low) / 2 + 8 * k], [a - k, top + 18 * k]]);
    const loaf = (x: number) => { const o = ring(x, top - 1 * k, 10 * k, 4.6 * k, 9); return shape('wash ochre', o) + ink(o, { w: 1.6, closed: true }); };
    const [gx, gy, gh] = guest;
    return [field('shade', [[-150, floor], [600, floor]], floor + (gy - floor) + 16 * k, 5), ink([[-150, floor], [200, floor + 1], [600, floor]], 1.5), chair(king, h * 0.86, 25 * k), chair(empty, h * 0.42, 17 * k), ...seats.map(([x, m]) => person(x, top + h * 0.4 * m, h * m)), person(king, top + h * 0.4, h * 1.12),
      shape('wash paper', cloth, false), wash('water', [[x0, top], [x1, top], [x1, top + 7 * k], [x0, top + 7 * k]], false, [0, 0]), strokes(folds, 1.3), line([[x0 - 5 * k, low], [x0, top], [x1, top], [x1 + 5 * k, low]], 2.1), ...[...seats.map(([x]) => x), king, empty].map(loaf),
      thread([...from, ...hem, [x1 + 9 * k, (top + low) / 2], [x1 + 7 * k, top - 14 * k], [empty + 8 * k, top - 20 * k]], { w, taper: 0.3 }), bows(gx, gy, gh, 1)].join('');
  };
  return {
    ref: '2 Samuel 9:6-13',
    wide: draw([26, 366, 142, 214], [[56, 0.96], [104, 1.02], [152, 0.98], [252, 0.95], [298, 1]], 202, 342, [106, 274, 56], 206, [[-130, 284], [-40, 280], [30, 282], [66, 266], [40, 246], [12, 236]], 78, 1, 3.8),
    tall: draw([30, 420, 330, 470], [[74, 1], [142, 0.96], [306, 0.98]], 224, 380, [150, 620, 100], 452, [[-150, 640], [-40, 632], [50, 634], [90, 596], [40, 556], [10, 510]], 132, 1.55, 5.2),
  };
};

// ---------- Nathan and David: a flock beyond counting, and a hand that goes past it to one lamb ----------
const onlyLamb = (): Opening => {
  const draw = (slope: P[], bottom: number, reach: P[], rich: string, poor: string, box: [number, number, number, number], size: number, clear: [number, number, number][], w: number) => {
    const path = curve(reach, false, 6);
    const top = curve(slope, false, 6);
    const [x0, x1, y0, y1] = box;
    const all: [number, number, number][] = [];
    let k = 0;
    for (let y = y0; y <= y1; y += size * 1.12) for (let x = x0; x <= x1; x += size * 1.7) {
      k++;
      const s = size * (0.8 + (0.35 * (y - y0)) / (y1 - y0));
      const p: P = [x + (rnd(k) - 0.5) * size * 0.9, y + (rnd(k + 300) - 0.5) * size * 0.5];
      const edge = top.reduce((a, b) => (Math.abs(b[0] - p[0]) < Math.abs(a[0] - p[0]) ? b : a))[1];
      if (p[1] - s * 0.7 < edge || path.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < s * 0.95) || clear.some(([a, b, r]) => Math.hypot(a - p[0], (b - p[1]) * 1.2) < r)) continue;
      all.push([p[0], p[1], s]);
    }
    const oval = (x: number, y: number, rx: number, ry: number) => `M${n1(x - rx)} ${n1(y)}a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(rx * 2)} 0a${n1(rx)} ${n1(ry)} 0 1 0 ${n1(rx * -2)} 0z`;
    // The flock: a white fleece with a dark edge, a head and legs, all in two paths.
    const flock = `<g class="salt"><path class="ink" d="${all.map(([x, y, s], i) => { const d = rnd(i + 7) > 0.5 ? 1 : -1; return oval(x, y, s * 0.56, s * 0.38) + oval(x + d * s * 0.62, y - s * 0.16, s * 0.17, s * 0.13) + `M${n1(x - s * 0.3)} ${n1(y + s * 0.2)}h${n1(s * 0.1)}v${n1(s * 0.42)}h${n1(s * -0.1)}zM${n1(x + s * 0.2)} ${n1(y + s * 0.2)}h${n1(s * 0.1)}v${n1(s * 0.42)}h${n1(s * -0.1)}z`; }).join('')}"/><path class="wash paper" d="${all.map(([x, y, s]) => oval(x, y, s * 0.56 - 1.2, s * 0.38 - 1.2)).join('')}"/></g>`;
    return [field('ochre', slope, bottom, 5), ink(slope, 1.8), flock, rich, thread(reach, { w, taper: 0.4 }), poor].join('');
  };
  const block = (x: number, y: number, a: number, b: number) => { const o: P[] = [[x, y], [x + 1, y - b], [x + a, y - b - 1], [x + a, y]]; return shape('wash paper', o, false) + shape('wash shade', o, false) + line(o, 2) + ink([[x - 4, y - b], [x + a + 4, y - b - 2]], 2.3); };
  const hole = (x: number, y: number, a: number, b: number) => { const o: P[] = [[x, y], [x, y - b], [x + a, y - b], [x + a, y]]; return shape('wash deeper', o, false) + edges(o, 1.4); };
  const hut = (x: number, y: number, k: number) => { const o = move([[-21, 0], [-20, -25], [20, -26], [21, 0]], x, y, k); return shape('wash paper', o, false) + shape('wash shade', o, false) + line(o, 2) + ink(move([[-24, -25], [0, -28], [24, -26]], x, y, k), 2.6) + hole(x - 6 * k, y, 11 * k, 16 * k); };
  /** The poor man sits with the lamb against him. */
  const holds = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-9, 0], [-8, -9], [-3.6, -15], [0.6, -15.4], [4, -9], [10, -6], [14, 0], [0, 0.8]], x, y, -s, s)) + head(x + 1.6 * s, y - 18.6 * s, 3 * s) + `<g class="salt">${at(x - 6 * s, y - 3 * s, lamb(), s * 0.36)}</g>`; };
  return {
    ref: '2 Samuel 12:1-7',
    wide: draw([[-130, 96], [-20, 84], [80, 88], [180, 96], [280, 116], [390, 140], [520, 158]], 289, [[110, 66], [140, 84], [180, 120], [140, 150], [92, 172], [120, 204], [190, 190], [240, 206], [272, 232], [286, 250]],
      block(24, 88, 66, 52) + block(4, 90, 26, 32) + hole(48, 88, 16, 26) + hole(72, 62, 9, 10) + person(100, 91, 40) + arm(100, 91, 40, [[2.4, -14.4], [5, -15], [7, -15.6]]), hut(350, 236, 1.05) + holds(306, 270, 48), [-124, 516, 106, 282], 18, [[322, 246, 66], [30, 96, 0], [102, 96, 16]], 3.8),
    tall: draw([[-150, 210], [-20, 192], [90, 198], [200, 214], [320, 244], [450, 280], [600, 300]], 689, [[166, 152], [212, 190], [262, 262], [200, 316], [110, 350], [100, 420], [190, 448], [290, 420], [330, 470], [290, 520], [250, 560], [258, 604]],
      block(28, 202, 104, 92) + block(-4, 206, 40, 54) + hole(68, 202, 26, 44) + hole(104, 156, 14, 17) + person(150, 208, 70) + arm(150, 208, 70, [[2.4, -14.4], [5, -15.6], [6.4, -17.4]]), hut(372, 566, 1.6) + holds(294, 640, 84), [-140, 590, 236, 676], 32, [[320, 590, 118], [150, 214, 28]], 5.2),
  };
};

// ---------- Absalom: two messengers run to the gate by two ways, and the father sits and waits ----------
const news = (): Opening => {
  const gate = (x: number, y: number, s: number) => {
    const put = (pts: P[]) => move(pts, x, y, s);
    const teeth = (a: number, b: number, h: number, n: number): P[] => Array.from({ length: n }, (_, i): P[] => { const u = a + ((b - a) * i) / (n - 0.5); const m = (b - a) / (n - 0.5) / 2; return [[u, h], [u, h - 7], [u + m, h - 7], [u + m, h]]; }).flat();
    const wall = put([[-190, 0], ...teeth(-190, -44, -92, 8), [-44, -92], [-44, 0]]);
    const tower = put([[-44, 0], [-43, -150], ...teeth(-48, 50, -150, 5), [50, -150], [44, -150], [45, 0]]);
    const arch = put([[-25, 0], [-25, -50], [-17, -64], [0, -70], [17, -64], [25, -50], [25, 0]]);
    const inner = put([[-14, -9], [-14, -40], [-9, -49], [0, -52], [9, -49], [14, -40], [14, -9]]);
    const room = put([[-13, -98], [-13, -122], [13, -123], [13, -98]]);
    const joints = [[-150, -60], [-110, -34], [-84, -70], [-66, -24], [-130, -20], [-38, -84], [29, -88], [30, -30], [-40, -30], [27, -136], [-40, -128]].map(([a, b]): P[] => put([[a, b], [a + 7, b - 0.8], [a + 13, b + 0.4]]));
    return shape('wash ochre', wall, false) + line(wall.slice(1, -1), 1.9) + shape('wash ochre', tower, false) + line(tower, 2.2) + strokes(joints, 1.4) + shape('wash deeper', arch, false) + ink(arch, 2.1) + shape('wash glow', inner, false) + ink(inner, 1.6) + shape('wash deeper', room, false) + edges(room, 1.8);
  };
  const waits = (x: number, y: number, h: number) => { const s = h / 24; const seat = move([[-9, 0], [-9, -6], [7, -6], [7, 0]], x, y, s); return shape('wash ochre', seat, false) + edges(seat, 1.5) + blot(move([[-6, -5], [-6, -13], [-3, -18.6], [1, -18.6], [3.6, -13], [4.6, -9.4], [9.6, -8.6], [10.6, 0], [6.4, 0], [5.6, -4.6]], x, y, s)) + head(x - 0.6 * s, y - 22 * s, 3 * s); };
  const wood = (all: [number, number, number][]) => all.map(([x, y, s]) => at(x, y, oak(), s)).join('');
  const draw = (hills: P[][], land: P[], bottom: number, trees: string, plain: P[], over: P[], art: string, w: number) => [...hills.map((h) => ink(h, 1.4)), field('glow', land, bottom, 5), ink(land, 1.7), trees, thread(over, { w: w * 0.86, taper: 0.4 }), thread(plain, { w, taper: 0.4 }), art].join('');
  return {
    ref: '2 Samuel 18:19-33',
    wide: draw([[[-130, 130], [-40, 104], [40, 122], [130, 96], [180, 66], [240, 84], [300, 52], [380, 70], [520, 44]]], [[-130, 262], [40, 262], [120, 258], [170, 196], [240, 150], [320, 124], [410, 114], [520, 112]], 290, wood([[330, 122, 0.8], [352, 116, 0.95], [376, 114, 0.85], [350, 134, 0.8], [368, 128, 0.8]]),
      [[348, 132], [372, 158], [376, 196], [352, 232], [300, 252], [250, 258], [212, 262]], [[340, 132], [312, 142], [322, 160], [288, 160], [296, 180], [262, 178]], runner(200, 270, 40, -1) + runner(250, 184, 26, -1) + gate(84, 266, 1.12) + waits(80, 266, 40) + person(106, 97, 32, 0.6) + arm(106, 97, 32, [[2.2, -14.4], [6, -17], [4.6, -20.6]], 1.8), 3.8),
    tall: draw([[[-150, 300], [-40, 262], [80, 286], [170, 236], [260, 170], [330, 200], [400, 150], [600, 130]]], [[-150, 630], [60, 630], [190, 624], [230, 500], [280, 380], [340, 300], [430, 262], [600, 250]], 690, wood([[334, 292, 1.4], [372, 276, 1.7], [416, 262, 1.6], [440, 254, 1.6], [394, 298, 1.4]]),
      [[388, 308], [424, 360], [430, 440], [404, 530], [356, 604], [312, 632]], [[372, 308], [330, 326], [366, 356], [308, 374], [346, 410], [296, 424]], runner(290, 648, 72, -1) + runner(276, 446, 46, -1) + gate(110, 642, 2) + waits(104, 642, 72) + person(150, 340, 58, 0.6) + arm(150, 340, 58, [[2.2, -14.4], [6, -17], [4.6, -20.6]], 1.8), 5.2),
  };
};

// ---------- Solomon: straight up the six steps to the throne, and then away to another hill ----------
const throne = (): Opening => {
  /** A lion that stands on its four legs: the mane is a dark ruff round a light face. */
  const lion = (x: number, y: number, s: number, dir: 1 | -1) => {
    const put = (pts: P[]) => move(pts, x, y, dir * s, s);
    const body = put([[-12, -13.8], [-5, -14.8], [3, -15.4], [7.4, -12], [8, -6], [8.6, 0], [5.6, 0], [5, -6], [3.8, -6], [3, 0], [0, 0], [0.8, -7.2], [-5, -7.2], [-6, 0], [-9, 0], [-8.6, -6], [-9.8, -6], [-10.8, 0], [-13.8, 0], [-13, -8]]);
    const ruff = put(Array.from({ length: 18 }, (_, i): P => { const a = (i / 18) * Math.PI * 2; const k = i % 2 ? 6.6 : 5.4; return [6.6 + Math.cos(a) * k, -16 + Math.sin(a) * k]; }));
    const face = put([[5.2, -19], [8.4, -19.2], [10.6, -17], [13, -15.8], [12.4, -13.6], [9.2, -12.8], [6, -13.6], [4.4, -16.2]]);
    return `<g data-c="lion">${ink(put([[-12, -13], [-15.6, -11], [-16.4, -5.6], [-18, -4]]), 1.7 * Math.sqrt(s))}${shape('wash paper', body, false)}${shape('wash ochre', body, false)}${edges(body, 1.4)}${blot(ruff, false)}${shape('wash paper', face, true, 4)}${shape('wash ochre', face, true, 4)}</g>`;
  };
  const draw = (x: number, foot: number, rise: number, half: [number, number], hills: P[], place: [number, number, number], away: P[], k: number, s: number, w: number) => {
    const wide = (i: number) => half[0] + ((half[1] - half[0]) * i) / 5;
    const steps = Array.from({ length: 6 }, (_, i) => { const y = foot - i * rise; const o: P[] = [[x - wide(i), y], [x - wide(i), y - rise], [x + wide(i), y - rise], [x + wide(i), y]]; return shape('wash paper', o, false) + shape(`wash ${i % 2 ? 'glow' : 'shade'}`, o, false) + edges(o, 1.7); }).join('');
    const top = foot - 6 * rise;
    const beasts = Array.from({ length: 6 }, (_, i) => lion(x - wide(i) + 11 * s, foot - (i + 1) * rise, s, -1) + lion(x + wide(i) - 11 * s, foot - (i + 1) * rise, s, 1)).join('');
    const put = (pts: P[]) => move(pts, x, top, k);
    const back = put([[-20, 0], [-20, -52], [-17, -64], [-9, -72], [0, -75], [9, -72], [17, -64], [20, -52], [20, 0]]);
    const arms = put([[-24, 0], [-24, -24], [-16, -24], [-16, -14], [16, -14], [16, -24], [24, -24], [24, 0]]);
    const [px, py, ps] = place;
    const h = 46 * k;
    return [ink(hills, 1.5), blot(move([[-15, 0], [-13, -11], [-7, -11], [-6.4, -18], [6.4, -18], [7, -11], [13, -11], [15, 0]], px, py, ps), false), strokes([move([[-2, -20], [-5, -28], [0, -35]], px, py, ps), move([[3, -20], [6, -27], [4, -33]], px, py, ps)], 1.4), steps,
      shape('wash ochre', back, false), ink(back, 2.1), thread([[x, foot + rise * 1.5], ...Array.from({ length: 6 }, (_, i): P => [x + (rnd(i + 2) - 0.5) * 2, foot - (i + 0.5) * rise]), [x, top - 6 * k]], { w, taper: 0.1 }), blot(move([[-7, -11], [-7, -20], [-3.4, -27], [3.4, -27], [7, -20], [7, -11], [9, 0], [-9, 0]], x, top - 3 * k, k)), head(x, top - 37 * k, 5.6 * k * (h / (46 * k))),
      shape('wash ochre', arms, false), line(arms, 1.9), thread(away, { w, taper: 0.35 }), beasts, lion(x - 24 * k - 17 * s, top, s, -1), lion(x + 24 * k + 17 * s, top, s, 1)].join('');
  };
  return {
    ref: '1 Kings 10:18-20; 11:1-8',
    wide: draw(152, 274, 19, [142, 70], [[-130, 128], [-20, 106], [60, 116], [160, 98], [250, 112], [310, 86], [346, 76], [390, 90], [520, 112]], [346, 77, 0.9], [[176, 142], [206, 126], [224, 96], [254, 88], [272, 110], [300, 116], [322, 98], [334, 82]], 0.98, 0.72, 5.4),
    tall: draw(206, 642, 38, [190, 118], [[-150, 260], [-20, 220], [70, 238], [190, 206], [290, 224], [350, 176], [388, 160], [440, 180], [600, 220]], [388, 162, 1.5], [[250, 384], [306, 356], [324, 296], [294, 256], [316, 222], [356, 216], [370, 176]], 1.7, 1.12, 8),
  };
};

// ---------- The kingdom divided: a new garment torn in twelve, and the thread of its hem torn with it ----------
const garment = (): Opening => {
  /** Four pieces for the sleeves and the shoulders, eight for the body; the lowest two lie apart. Tears that belong together match. */
  const pieces = (x: number, y: number, a: number, b: number, apart: number, gap: number, w: number) => {
    const rough0 = (n: number) => (rnd(n) - 0.5) * 0.24;
    const flare = (u: number, v: number): P => [u * a * (Math.abs(u) > 1 && v < 1.01 ? 1 : 1 + v * 0.05), v * b + (v < 1.01 ? Math.abs(u) * b * 0.12 : 0)];
    const down = (c: number, r: number, torn: boolean): P[] => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t, k) => flare(c + (torn && k % 5 ? rough0(c * 31 + r * 7 + k + 90) : 0), r + t));
    const over = (r: number, c: number, torn: boolean): P[] => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t, k) => flare(c + t, r + (torn && k % 5 ? rough0(r * 17 + c * 5 + k + 40) : 0)));
    const cells: [number, number][] = [[-2, 0], [-1, 0], [0, 0], [1, 0], ...[1, 2, 3, 4].flatMap((r): [number, number][] => [[-1, r], [0, r]])];
    return cells.map(([c, r], k) => {
      const sleeve = c === -2 || c === 1;
      const top: P[] = c === -1 && r === 0 ? [flare(-1, 0), flare(-0.42, 0), flare(-0.3, 0.2), flare(0, 0.3)] : c === 0 && r === 0 ? [flare(0, 0.3), flare(0.3, 0.2), flare(0.42, 0), flare(1, 0)] : over(r, c, r > 0);
      const left = down(c, r, r === 0 ? c !== -2 : c === 0).filter((q) => r > 0 || c !== 0 || q[1] > b * 0.32);
      const right = down(c + 1, r, r === 0 ? c !== 1 : c === -1).filter((q) => r > 0 || c !== -1 || q[1] > b * 0.32);
      const low = over(r + 1, c, !sleeve && r < 4);
      const from: P = flare(c + 0.5, r + 0.5);
      const go: P = [(c + 0.5) * apart * 1.5 + (rnd(k + 3) - 0.5) * apart, (r - 2) * apart + (r === 4 ? gap : 0) + (rnd(k + 60) - 0.5) * apart * 0.6];
      const deg = (rnd(k + 90) - 0.5) * 11;
      const lay = (pts: P[]) => move(turn(pts.map(([u, v]): P => [u - from[0], v - from[1]]), deg), x + from[0] + go[0], y + from[1] + go[1]);
      const o = lay([...top, ...right.slice(1), ...low.slice(0, -1).reverse(), ...left.slice(1, -1).reverse()]);
      const side = c === -1 ? -0.8 : 0.8;
      const seams: P[][] = r === 0 ? [[flare(c + 0.04, 0.74), flare(c + 0.5, 0.75), flare(c + 1.05, 0.74)]] : [[flare(side, r + 0.06), flare(side, r + 0.5), flare(side + 0.03, r + 1.08)]];
      if (r === 4) seams[0] = c === -1 ? [flare(side, 4.06), flare(side, 4.72), flare(-0.7, 4.82), flare(-0.3, 4.82), flare(0.06, 4.84)] : [flare(side, 4.06), flare(side, 4.72), flare(0.7, 4.82), flare(0.3, 4.82), flare(0.08, 4.8)];
      const band = r === 2 || r === 3 ? shape('wash ochre', lay([flare(c + 0.05, r + 0.34), flare(c + 0.95, r + 0.34), flare(c + 0.95, r + 0.64), flare(c + 0.05, r + 0.64)]), false) : '';
      return `<g data-c="piece">${shape('wash paper', o, false)}${shape('wash deep', o, false)}${band}${edges(o, 1.8)}${seams.map((l) => thread(lay(l), { w, taper: 0.25 })).join('')}</g>`;
    }).join('');
  };
  const tufts = (all: P[], s: number) => strokes(all.flatMap(([x, y]): P[][] => [[[x, y], [x - 3 * s, y - 8 * s]], [[x + 2 * s, y], [x + 2.4 * s, y - 11 * s]], [[x + 4 * s, y], [x + 8 * s, y - 7 * s]]]), 1.4);
  return {
    ref: '1 Kings 11:29-32; 12:16-20',
    wide: [ink([[-130, 58], [-20, 40], [80, 50], [190, 30], [300, 44], [410, 28], [520, 40]], 1.5), tufts([[20, 110], [64, 78], [330, 84], [372, 120], [96, 282], [286, 286], [-60, 180], [450, 190]], 0.9), pieces(195, 52, 48, 38, 6, 12, 4), person(46, 268, 78, 0.6), arm(46, 268, 78, [[2.4, -14.4], [6, -15], [9, -18]]), person(346, 272, 78, -0.6), arm(346, 272, 78, [[-2.4, -14.4], [-6, -13.4], [-9, -15]])].join(''),
    tall: [ink([[-150, 90], [-20, 60], [90, 78], [210, 46], [330, 68], [460, 40], [600, 60]], 1.9), tufts([[30, 330], [404, 110], [34, 110], [410, 350], [90, 660], [340, 672]], 1.5), pieces(225, 130, 84, 84, 9, 24, 5.4), person(54, 560, 130, 0.6), arm(54, 560, 130, [[2.4, -14.4], [6, -15], [8, -17]]), person(400, 570, 130, -0.6), arm(400, 570, 130, [[-2.4, -14.4], [-5.4, -13.4], [-7.6, -15]])].join(''),
  };
};

// ---------- Asa: the wall that closed the road is carried away, stone by stone ----------
const ramah = (): Opening => {
  const stone = (x: number, y: number, a: number, b: number, tone: 'ochre' | 'shade' | 'paper') => { const o: P[] = [[x, y], [x + 0.8, y - b], [x + a, y - b - 0.6], [x + a - 0.6, y]]; return shape(`wash ${tone}`, o, false) + edges(o, 1.6); };
  /** Someone who walks away with long steps, to the left or to the right. */
  const walks = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; return blot(move([[-10.6, -3.4], [-9.6, -0.8], [-6.4, -2.6], [-1, -6.4], [2, -5.8], [4.2, -3.4], [4, 0], [8.4, 0.2], [8, -1.6], [6.6, -2.2], [6.8, -5.6], [4.8, -9], [5.4, -14.6], [3.6, -17.4], [0.4, -15.6], [-2.4, -9]], x, y, dir * s, s)) + head(x + dir * 4 * s, y - 20.2 * s, 3 * s); };
  const carries = (x: number, y: number, h: number, dir: 1 | -1) => { const s = h / 24; return walks(x, y, h, dir) + arm(x, y, h, [[dir * 4.6, -14.6], [dir * 7.6, -18], [dir * 7, -23.6]], 1.8) + arm(x, y, h, [[dir * 0.6, -14.6], [dir * -1, -18], [dir * 0.6, -23.6]], 1.8) + stone(x + dir * 4 * s - 6 * s, y - 23.6 * s, 12 * s, 6.4 * s, 'shade'); };
  const beam = (x: number, y: number, h: number) => { const s = h / 24; const o = move([[-14, -17.6], [38, -18.8], [38, -14.8], [-14, -13.6]], x, y, s); return shape('wash ochre', o, false) + edges(o, 1.7) + walks(x, y, h, -1) + walks(x + 24 * s, y - 2, h * 0.98, -1); };
  /** Houses and a tower of the town behind the wall. */
  const homes = (all: [number, number, number, number, 'ochre' | 'shade'][], foot: number) => all.map(([x, a, b, k, tone]) => { const o: P[] = [[x, foot], [x + 0.8, foot - b], [x + a, foot - b - 0.8], [x + a, foot]]; const w: P[] = [[x + a * 0.36, foot - b + a * 0.62], [x + a * 0.36, foot - b + a * 0.26], [x + a * 0.62, foot - b + a * 0.26], [x + a * 0.62, foot - b + a * 0.62]]; return shape('wash paper', o, false) + shape(`wash ${tone}`, o, false) + edges(o, 1.7) + ink([[x - 3 * k, foot - b], [x + a + 3 * k, foot - b - 1]], 2.6) + blot(w, false); }).join('');
  const draw = (L: number, R: number, foot: number, size: [number, number], rows: number, gap: [number, number], hills: P[], bottom: number, road: P[], people: string, town: string, w: number) => {
    const [a, b] = size;
    const wall = Array.from({ length: rows }, (_, j) => { let out = ''; for (let x = L - (j % 2) * a * 0.5, i = 0; x < R; i++) { const l = a * (0.82 + rnd(i + j * 23) * 0.36); const more = (j * a) * 0.52 + rnd(i + j * 5) * a * 0.3; if (x + l < gap[0] - more || x > gap[1] + more) out += stone(x, foot - j * b, l - 1, b - 1, (['paper', 'shade', 'ochre', 'shade', 'paper'] as const)[Math.floor(rnd(i * 3 + j * 7) * 5)]); x += l; } return out; }).join('');
    return [ink(hills, 1.5), field('glow', [[L, foot], [(L + R) / 2, foot + 1], [R, foot]], bottom, 5), town, wall, thread(road, { w, taper: 0.45 }), people].join('');
  };
  return {
    ref: '1 Kings 15:17-22; 2 Chronicles 16:1-9',
    wide: draw(-130, 520, 178, [56, 29], 3, [178, 226], [[-130, 92], [-20, 66], [70, 84], [170, 54], [260, 72], [370, 46], [520, 62]], 289, [[232, 330], [216, 284], [170, 262], [160, 232], [198, 208], [208, 180], [200, 150], [214, 122], [238, 104], [228, 86], [212, 68]], carries(106, 238, 46, -1) + carries(286, 238, 46, 1) + beam(28, 286, 50) + carries(338, 284, 56, 1), homes([[62, 40, 128, 1, 'ochre'], [118, 38, 100, 1, 'shade'], [150, 34, 74, 1, 'ochre'], [240, 36, 80, 1, 'shade'], [270, 46, 106, 1, 'ochre'], [330, 36, 122, 1, 'shade']], 178), 4),
    tall: draw(-150, 600, 392, [92, 50], 4, [208, 254], [[-150, 176], [-20, 132], [90, 160], [210, 104], [320, 136], [440, 92], [600, 120]], 689, [[262, 780], [256, 690], [214, 620], [186, 550], [214, 486], [232, 400], [220, 330], [240, 270], [278, 220], [262, 170], [236, 122]], carries(84, 508, 84, -1) + carries(330, 506, 84, 1) + beam(40, 650, 84) + carries(356, 646, 104, 1), homes([[20, 60, 252, 1.5, 'ochre'], [92, 52, 176, 1.5, 'shade'], [152, 42, 118, 1.5, 'ochre'], [262, 48, 128, 1.5, 'shade'], [316, 64, 190, 1.5, 'ochre'], [390, 54, 238, 1.5, 'shade']], 392), 5.4),
  };
};

// ---------- Job: out of the storm comes an answer, and one man stands under it ----------
const storm = (): Opening => {
  const draw = (foot: P, top: P, r0: number, r1: number, turns: number, flat: number, tail: P[], cloud: P[], sky: number, ash: P[], man: [number, number, number], bits: P[][], land: P[], w: number) => {
    const n = Math.round(turns * 14);
    const whirl = Array.from({ length: n + 1 }, (_, i): P => { const t = i / n; const a = Math.PI * 2 * turns * t + 0.4; const r = r0 + (r1 - r0) * t ** 1.35; const c = [foot[0] + (top[0] - foot[0]) * t + Math.sin(t * 5) * r0 * 1.2, foot[1] + (top[1] - foot[1]) * t]; return [c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * flat]; });
    const [x, y, h] = man; const k = h / 58;
    // The ashes in front of him, so that he sits among them.
    const heap = move([[-38, 4], [-26, -4], [-12, -3], [4, -8], [18, -4], [30, -4], [42, 4], [26, 9], [-20, 9]], x, y, k);
    return [shape('wash deep', [[cloud[0][0], sky], ...curve(cloud, false, 8), [cloud[cloud.length - 1][0], sky]], false), ink(land, 1.7), shape('wash shade', [...curve(ash, false, 5), ash[0]], false), ink(ash, 1.7), strokes(bits, 1.6), thread([...whirl, ...tail], { w, taper: 0.4 }), sits(x, y, h), shape('wash paper', heap), shape('wash shade', heap), ink(heap.slice(0, 7), 1.6)].join('');
  };
  /** Someone who sits on the ground with the knees up, turned to the right. */
  const sits = (x: number, y: number, h: number) => { const s = h / 24; return blot(move([[-7, 0], [-7, -7], [-4, -13.4], [0, -14.4], [2.6, -9.4], [6.6, -10.4], [9.4, -5], [11, 0], [0, 0.8]], x, y, s)) + head(x + 0.6 * s, y - 17.8 * s, 3.1 * s) + arm(x, y, h, [[0.6, -12.6], [5, -8.6], [9, -8]], 1.8); };
  const flakes = (all: P[], s: number): P[][] => all.map(([x, y], i) => [[x, y], [x + 5 * s, y - (2 + rnd(i) * 3) * s], [x + 10 * s, y - (1 - rnd(i + 9) * 4) * s]]);
  return {
    ref: 'Job 2:8; 38:1-3; 42:1-6',
    wide: draw([232, 252], [256, 34], 9, 128, 6.69, 0.24, [[340, 0], [440, -14], [540, -50]], [[-130, 46], [-60, 62], [0, 50], [70, 66], [140, 46], [220, 58], [300, 44], [380, 64], [450, 48], [520, 58]], -60, [[20, 262], [44, 250], [80, 242], [116, 246], [150, 262]], [82, 250, 58], flakes([[166, 236], [186, 214], [150, 206], [282, 236], [300, 212], [178, 178], [314, 256], [330, 188]], 1), [[-130, 262], [40, 264], [240, 261], [520, 264]], 3.8),
    tall: draw([266, 602], [240, 110], 14, 178, 8.69, 0.24, [[380, 60], [500, 30], [640, -40]], [[-150, 96], [-60, 124], [20, 100], [120, 130], [220, 100], [320, 126], [420, 98], [520, 124], [600, 104]], -130, [[10, 630], [46, 608], [96, 596], [150, 602], [196, 630]], [100, 610, 104], flakes([[196, 560], [180, 510], [344, 580], [360, 530], [150, 460], [350, 470], [390, 610], [120, 520]], 1.7), [[-150, 630], [60, 633], [300, 629], [600, 632]], 5.2),
  };
};

/** The pictures from Samuel and Saul to Job, by lesson id. */
export const KINGS: Record<string, () => Opening> = {
  'curious/41-samuel-and-saul': taller,
  'curious/137-jonathan-at-michmash': shaking,
  'curious/144-david-and-goliath': sling,
  'curious/72-david-and-jonathan': arrow,
  'curious/154-david-spares-saul': asleep,
  'curious/87-abigail': turned,
  'curious/21-david-and-the-psalms': harp,
  'curious/130-mephibosheth': place,
  'curious/106-nathan-and-david': onlyLamb,
  'curious/107-absalom': news,
  'curious/42-solomon': throne,
  'curious/134-the-kingdom-divided': garment,
  'curious/160-asa': ramah,
  'curious/54-job': storm,
};

// The opening pictures of the path for new believers (new), second part of the unit "daily". The rules are at the top of openings.ts.
// Some readers mourn, have had an eating disorder, or have been beaten at home. No picture here shows anyone who eats or goes hungry,
// nobody stands over anyone else, and nobody is near an edge. God and Jesus are not drawn, and no picture answers a question of its lesson.
import { type P } from './pen.ts';
import { blot, box, corner, line, moon, move, ring, slab, strokes, thread, tufts, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { face, far, folds, on, reach, soft, stands, strides, type At, type Side } from './openings19.ts';
import { TALL_X, WIDE_X, block, flame, house, lamp, rests, scroll, sits, sky, veil, wound } from './openings22.ts';

/** Somebody who kneels upright; dir 1 looks to the right. */
export const kneels = (a: At, cls: string, dir: Side = 1) => { const put = on(a, dir); return strokes([put([[-7, -1.2], [-10.6, -0.4]])], a[2] / 11) + soft(put([[-8.6, 0], [-8.4, -3.4], [-5, -6.4], [-4.4, -12], [-2.4, -16], [1, -17], [4, -14.8], [4.8, -9], [5.4, -4], [6, 0]]), cls, 2) + folds([put([[-1.4, -9], [-3.8, -4.4], [-4.4, -1.4]]), put([[2, -8], [2.6, -1.6]])], 1.4) + face(a, 1.2 * dir, -20.2); };
/** A flat loaf, about 40 units wide. */
export const loaf = (x: number, y: number, s: number) => soft(ring(x, y, 20 * s, 11 * s, 11), 'ochre', 1.7, 6) + folds([-8, 0, 8].map((u): P[] => [[x + (u - 2) * s, y - 5 * s], [x + (u + 2) * s, y + 1 * s]]), 1.4);
/** A low stool; a person of h units who sits on it is 7 units above the floor. */
const stool = ([x, y, h]: At, dir: Side) => { const s = h / 24; const put = (o: P[]) => move(o, x, y, dir * s, s); return strokes([put([[-4.4, -5], [-5, 0]]), put([[1.6, -5], [2.2, 0]])], 0.9 * s) + slab(put([[-6, -4.4], [-6, -6], [3.4, -6], [3.4, -4.4]]), 'ochre', 1.8); };

// ---------- 1 Peter 2 and Philippians 1: four flat stones lie in a shallow brook, and two people cross without haste; the thread is the rope from bank to bank that they hold ----------
const fourStones = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, brook: [P[], P[]], trail: [P[], P[]][], stones: P[], rx: number, rope: P[], folk: [At, At], trees: [number, number, number][], grass: [number, number][], k: number, w: number) => { const [a, b] = folk; const [r0, r1] = [rope[0], rope[rope.length - 1]];
    return [flat('day', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), far('ochre', ground, bottom), ...trail.map((o) => path('paper', ...o)), path('deep', ...brook), ...trees.map(([x, y, s], i) => tree(x, y, s, i + 3)),
      ...stones.map(([x, y]) => `<g data-c="step">${soft(move([[-1, 0.1], [-0.86, -0.24], [-0.3, -0.36], [0.4, -0.34], [0.92, -0.2], [1, 0.12], [0.6, 0.36], [-0.5, 0.38]], x, y, rx), 'shade', 1.9, 6)}</g>`), folds(stones.flatMap(([x, y], i): P[][] => [[[x - rx * 0.7, y + rx * 0.62], [x + rx * 0.5, y + rx * 0.64]], [[x + rx * (i % 2 ? 0.3 : -0.5), y + rx * 1.02], [x + rx * (i % 2 ? 1 : 0.2), y + rx * 1.02]]]), 1.4), tufts(grass, k),
      ...[r0, r1].map(([x, y]) => line([[x, y - 9 * k], [x, y + a[2] * 0.52]], 6 * k)), strides(a, 1, 'water', 0.6), veil(a, 'ochre', -1, 0.7), strides(b, 1, 'glow', 0.6), wound(b, 'shade', 0.7),
      // The rope runs in front of the robes, and the hands lie on it.
      thread(rope, { w, taper: 0 }), ...[r0, r1].map(([x, y]) => thread([[x - 4 * k, y], [x + 4 * k, y + 1]], { w: w * 1.8, taper: 0 })), reach(a, 1, [[2.4, -14.4], [4.6, -11.2], [8, -12]], 2.1), reach(b, 1, [[2.4, -14.4], [4.6, -11.2], [8, -12]], 2.1)].join(''); };
  return {
    ref: '1 Peter 2:2; Philippians 1:6',
    wide: draw(WIDE_X, [[-130, 112], [-10, 90], [90, 108], [210, 84], [320, 104], [520, 86]], [[-130, 158], [60, 152], [220, 158], [520, 148]], 289, [[[178, 157], [160, 182], [116, 214], [88, 250], [74, 300]], [[214, 158], [236, 184], [296, 212], [326, 250], [334, 300]]], [[[[-130, 246], [20, 246], [100, 252]], [[-130, 274], [20, 276], [84, 272]]], [[[318, 252], [352, 236], [346, 200], [306, 176], [300, 154]], [[330, 276], [384, 256], [382, 200], [330, 176], [316, 153]]]], [[122, 262], [180, 264], [238, 262], [294, 264]], 25, [[82, 198], [146, 201], [210, 202], [274, 201], [338, 196]], [[240, 262, 128], [122, 262, 128]], [[40, 168, 0.6], [372, 166, 0.46]], [[40, 228], [14, 220], [360, 284], [262, 190]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 300], [0, 262], [110, 290], [240, 252], [370, 282], [600, 256]], [[-150, 396], [80, 386], [250, 396], [600, 380]], 689, [[[196, 394], [170, 440], [110, 500], [80, 580], [62, 720]], [[246, 395], [280, 440], [352, 500], [376, 580], [386, 720]]], [[[[-150, 570], [20, 570], [86, 576]], [[-150, 614], [20, 616], [72, 612]]], [[[372, 576], [412, 550], [410, 480], [350, 430], [336, 386]], [[382, 616], [452, 580], [452, 480], [380, 430], [356, 384]]]], [[122, 594], [192, 598], [264, 594], [332, 598]], 30, [[66, 494], [150, 499], [226, 501], [304, 499], [388, 491]], [[268, 594, 194], [122, 594, 194]], [[52, 416, 1], [420, 408, 0.74]], [[30, 540], [60, 660], [420, 660], [300, 440]], 1.6, 5),
  };
};

// ---------- Luke 2: the shepherds go back to their field at dawn, and Mary sits with a hand on the manger, where the child lies tucked in, and thinks of what they said; the thread is the border of the blanket that hangs over the rim ----------
const keptInHerHeart = (): Opening => {
  const crook = (a: At) => { const put = on(a); return folds([put([[7, 0], [7, -21], [7.8, -24], [9.6, -24], [10, -21.6]])], Math.max(1.8, a[2] / 26)); };
  const sheep = (x: number, y: number, s: number) => soft(move([[-9, -4], [-9, -11], [-3, -14], [5, -13], [9, -9], [8, -4]], x, y, s), 'paper', 1.4, 5) + blot(move([[7, -13], [12, -14], [15, -10], [12, -8], [8, -9]], x, y, s)) + folds([[-6, -4], [5, -4]].map(([u, v]) => move([[u, v], [u, 0]], x, y, s)), 1.8);
  const draw = ([L, R]: [number, number], floor: number, bottom: number, [x0, x1, top]: [number, number, number], hills: P[], land: P[], herds: [At, string][], flock: [number, number, number][], mary: At, [mx, my, ms]: [number, number, number], light: [number, number, number], k: number, w: number) => { const put = (o: P[]) => move(o, mx, my, ms); const t = 9 * k;
    return [flat('glow', x0 - 4, x1 + 4, top - 4, floor + 2), far('water', hills, floor), far('ochre', land, floor + 2), ...flock.map((o) => sheep(...o)), ...herds.map(([a, cls], i) => crook(a) + strides(a, 1, cls, 0.6) + (i === 1 ? '' : wound(a, 'paper', 0.7)) + reach(a, 1, [[2.4, -14.4], [4.4, -11.4], [7, -12.6]], 2.1)),
      slab([[L, floor], [L, -140], [R, -140], [R, floor], [x1, floor], [x1, top], [x0, top], [x0, floor]], 'deep', 2), slab([[x0, floor + 1], [x0 - t, floor + 1], [x0 - t, top - t], [x1 + t, top - t], [x1 + t, floor + 1], [x1, floor + 1], [x1, top], [x0, top]], 'ochre', 1.9), far('shade', [[L, floor], [x0, floor + 1], [R, floor]], bottom),
      slab(box(light[0] - 24 * light[2], light[1] + 5 * light[2], 52 * light[2], 5 * light[2]), 'ochre', 1.7), lamp(...light),
      strokes([[[-30, -14], [-36, 0]], [[30, -14], [36, 0]]].map((o) => put(o as P[])), 5 * ms), folds([[-43, -40, -52, -47], [-41, -40, -47, -55], [-37, -41, -40, -57], [-33, -41, -31, -58], [-29, -41, -25, -57], [-25, -41, -20, -54], [36, -41, 43, -51], [41, -41, 51, -47]].map(([a, b, c, d]) => put([[a, b], [c, d]])), 1.9), soft(put([[-19, -38], [-16, -50], [-6, -56], [8, -54], [24, -47], [33, -38]]), 'glow', 1.8), soft(put([[-23, -38], [-22, -49], [-13, -57], [-7, -57], [-13, -49], [-13, -38]]), 'paper', 1.7, 5), slab(put([[-46, -41], [46, -41], [36, -10], [-36, -10]]), 'ochre', 2), folds([put([[-40, -26], [-16, -25]]), put([[16, -24], [39, -25]])], 1.4), soft(put([...corner(-5, -43), [9, -45], ...corner(24, -43), ...corner(23, -20), [9, -18], ...corner(-4, -20)]), 'glow', 1.8), thread(put([[-3.6, -23.6], [9, -21.6], [22.6, -23.6]]), { w, taper: 0 }),
      reach(mary, 1, [[1.4, -13.6], [5.4, -12], [((mx - 28 * ms - mary[0]) * 24) / mary[2], ((my - 46 * ms - mary[1]) * 24) / mary[2]]], 2.1), stool(mary, 1), sits(mary, 1, 'water'), veil(mary, 'paper', -1, 0.9), reach(mary, 1, [[-0.8, -14.4], [-0.2, -9.8], [2.4, -13]], 2.1)].join(''); };
  return {
    ref: 'Luke 2:19-20',
    wide: draw(WIDE_X, 216, 289, [212, 366, 66], [[200, 146], [250, 128], [300, 142], [380, 122]], [[200, 172], [270, 164], [320, 168], [380, 156]], [[[262, 207, 60], 'shade'], [[298, 204, 58], 'glow'], [[334, 200, 56], 'water']], [[224, 186, 0.62], [236, 200, 0.7]], [78, 270, 160], [194, 274, 1.2], [48, 92, 1], 1, 3.6),
    tall: draw(TALL_X, 482, 689, [196, 416, 224], [[190, 356], [260, 326], [330, 350], [420, 316]], [[190, 404], [280, 392], [350, 398], [420, 382]], [[[262, 468, 90], 'shade'], [[314, 462, 87], 'glow'], [[366, 456, 84], 'water']], [[212, 430, 0.9], [222, 456, 1.05]], [100, 640, 236], [272, 644, 1.8], [70, 300, 1.6], 1.6, 5),
  };
};

// ---------- Isaiah 58: bread has been baked at home, and someone comes out and gives a loaf to a neighbour, whose child already has one; the thread ties the curtain of the door aside ----------
const breadForTheNeighbour = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, [wx, wy, wt]: [number, number, number], [d0, d1, dt]: [number, number, number], oven: [number, number, number], [baker, gives, takes, child]: [At, At, At, At], trail: [P[], P[]], k: number, w: number) => { const [x, y, s] = oven; const put = (o: P[]) => move(o, x, y, s); const [u, v] = [(gives[0] + takes[0]) / 2, gives[1] - gives[2] * 0.5]; const [bu, bv] = [baker[0], baker[1] - baker[2] * 0.37]; const b = baker[2] / 122; const mid = dt + (wy - dt) * 0.52;
    /** Both hands of somebody hold a loaf at its ends. */
    const holds = (a: At, dir: Side, p: number, q: number) => reach(a, dir, [[2.6, -14.4], [4.4, -10.4], [((p - a[0]) * dir * 24) / a[2], ((q - a[1]) * 24) / a[2]]], 2.1);
    return [flat('day', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), far('ochre', ground, bottom), path('paper', ...trail), slab([[wx, wy], [wx, wt], [R, wt], [R, wy]], 'shade', 2), slab([[wx - 5 * k, wt], [wx - 5 * k, wt - 9 * k], [R, wt - 9 * k], [R, wt]], 'paper', 1.8), folds([[0.05, 0.4], [0.09, 0.74], [0.8, 0.2], [0.85, 0.5]].map(([a, e]): P[] => { const q = wx + a * (420 * Math.sqrt(k) - wx); const m = wt + e * (wy - wt); return [[q, m], [q + 14 * k, m]]; }), 1.4),
      slab([[d0, wy], [d0, dt], [d1, dt], [d1, wy]], 'glow', 2), soft([...corner(d1 - (d1 - d0) * 0.46, dt + 1), ...corner(d1 - 1, dt + 1), [d1 - 1, mid], ...corner(d1 - 1, wy - 3 * k), ...corner(d1 - 17 * k, wy - 3 * k), [d1 - 10 * k, mid], [d1 - (d1 - d0) * 0.3, dt + (mid - dt) * 0.56]], 'water', 1.8, 6), folds([[[d1 - 12 * k, dt + 6 * k], [d1 - 7 * k, mid - 8 * k]], [[d1 - 6 * k, mid + 8 * k], [d1 - 8 * k, wy - 8 * k]]], 1.4), thread([[d1 - 12 * k, mid - 1 * k], [d1 - 5 * k, mid + 1.4 * k], [d1 + 3 * k, mid - 3 * k]], { w: w * 1.2, taper: 0 }),
      soft(put([...corner(-46, 0), [-44, -28], [-28, -54], [0, -64], [28, -54], [44, -28], ...corner(46, 0)]), 'ochre', 2.1), soft(put([...corner(-17, -4), [-17, -22], [0, -33], [17, -22], ...corner(17, -4)]), 'night', 1.8), flame(x, y - 7 * s, s * 1.2), strokes([put([[-10, -4], [9, -8]]), put([[-9, -8], [10, -4]])], 2.6 * s),
      stands(baker, 'deeper'), veil(baker, 'paper', 1), ...[[-12, -13], [12, -13], [0, -19]].map(([a, e]) => loaf(bu + a * b, bv + e * b, 0.62 * b)), soft(move([...corner(-26, -10), ...corner(26, -10), [20, 12], [0, 14], [-20, 12]], bu, bv, b), 'glow', 1.8, 6), folds([move([[-24, 1], [0, 3], [24, 1]], bu, bv, b), ...[-10, 0, 10].map((a) => move([[a, -7], [a * 0.8, 11]], bu, bv, b))], 1.4), holds(baker, 1, bu + 19 * b, bv + 9 * b), holds(baker, -1, bu - 19 * b, bv + 9 * b),
      stands(gives, 'ochre', -0.3), wound(gives, 'deeper', -0.3), stands(takes, 'shade', 0.3), veil(takes, 'glow', -1, 0.4), stands(child, 'water', 0.2), loaf(child[0], child[1] - child[2] * 0.4, 0.62 * k), holds(child, 1, child[0] + 11 * k, child[1] - child[2] * 0.37), holds(child, -1, child[0] - 11 * k, child[1] - child[2] * 0.37),
      reach(gives, 1, [[2.8, -14.4], [4, -10.8], [2, -8.8]], 2.1), reach(takes, -1, [[2.8, -14.4], [4, -10.8], [2.6, -8.4]], 2.1), loaf(u, v, k * 1.06), holds(takes, 1, u - 13 * k, v + 9 * k), holds(gives, -1, u + 13 * k, v + 9 * k)].join(''); };
  return {
    ref: 'Isaiah 58:7',
    wide: draw(WIDE_X, [[-130, 124], [-20, 104], [80, 120], [180, 100], [520, 110]], [[-130, 172], [60, 166], [240, 170], [520, 166]], 289, [160, 214, 66], [234, 308, 84], [342, 266, 0.92], [[266, 218, 122], [196, 268, 144], [102, 268, 138], [42, 268, 92]], [[[-130, 218], [20, 214], [110, 206], [226, 214]], [[-130, 300], [120, 298], [250, 262], [308, 214]]], 1, 3.6),
    tall: draw(TALL_X, [[-150, 300], [-10, 262], [110, 290], [230, 256], [600, 272]], [[-150, 420], [80, 410], [260, 418], [600, 408]], 689, [190, 486, 236], [270, 388, 266], [388, 592, 1.18], [[322, 494, 184], [252, 660, 210], [128, 660, 202], [46, 660, 134]], [[[-150, 540], [20, 534], [150, 506], [262, 486]], [[-150, 720], [200, 716], [330, 620], [388, 486]]], 1.6, 5),
  };
};

// ---------- 2 Timothy 1 and Deuteronomy 6: in the evening Lois and young Timothy sit on the floor and hold one scroll, Eunice sits with them and winds wool, and the door stands open; the thread is the wool that hangs loose from the ball to her hand ----------
const loisAndEunice = (): Opening => {
  const draw = ([L, R]: [number, number], floor: number, bottom: number, [x0, x1, top]: [number, number, number], hills: P[], shelf: [number, number, number], mat: P[], lois: At, boy: At, eunice: At, [sx, sy, ss]: [number, number, number], basket: [number, number, number], k: number, w: number) => { const t = 8 * k; const [bx, by, bs] = basket; const put = (o: P[]) => move(o, bx, by, bs); const [yarn] = on(eunice, -1)([[7.2, -9.4]]);
    return [flat('glow', x0 - 4, x1 + 4, top - 4, floor + 2), sun(x0 + (x1 - x0) * 0.32, hills[1][1] - 6 * k, 11 * k), far('water', hills, floor + 1), far('ochre', [[x0 - 4, floor - 22 * k], [(x0 + x1) / 2, floor - 25 * k], [x1 + 4, floor - 21 * k]], floor + 2),
      slab([[L, floor], [L, -140], [R, -140], [R, floor], [x1, floor], [x1, top], [x0, top], [x0, floor]], 'water', 2), far('shade', [[L, floor], [x0, floor + 1], [R, floor]], bottom), slab([[x1, floor + 1], [x1, top], [x1 + 26 * k, top - 7 * k], [x1 + 26 * k, floor + 13 * k]], 'ochre', 1.9), slab([[x0, floor + 1], [x0 - t, floor + 1], [x0 - t, top - t], [x1 + t, top - t], [x1 + t, top], [x0, top]], 'ochre', 1.8),
      slab(box(shelf[0] - 26 * shelf[2], shelf[1] + 5 * shelf[2], 58 * shelf[2], 5 * shelf[2]), 'ochre', 1.7), lamp(...shelf), soft(mat, 'deep', 1.8),
      rests(lois, 1, 'ochre'), veil(lois, 'paper', -1, 0.6, -15.8), rests(boy, -1, 'glow'), scroll(sx, sy, ss, 0), reach(lois, 1, [[1.6, -9.6], [3.2, -6.6], [((sx - 18 * ss - lois[0]) * 24) / lois[2], ((sy + 6 * ss - lois[1]) * 24) / lois[2]]], 2.1), reach(boy, -1, [[1.6, -9.6], [3.2, -6.8], [((boy[0] - sx - 18 * ss) * 24) / boy[2], ((sy + 6 * ss - boy[1]) * 24) / boy[2]]], 2.1),
      rests(eunice, -1, 'deeper'), veil(eunice, 'shade', 1, -0.6, -15.8), soft(ring(...put([[0, -23]])[0], 12 * bs, 11 * bs, 11), 'paper', 1.7, 5), ...[[[-11, -25], [0, -29], [10, -27]], [[-11, -21], [1, -25], [11, -22]]].map((o) => thread(put(o as P[]), { w: w * 0.62, taper: 0 })), soft(put([[-17, -18], [17, -18], [13, 0], [-13, 0]]), 'ochre', 1.9, 6), folds([put([[-15, -9], [15, -9]])], 1.4), thread([[-0.05, 0], [0.24, 0.2], [0.6, 0.06], [0.88, -0.5], [1, -1]].map(([a, b]): P => { const [u, v] = put([[9, -26]])[0]; return [u + (yarn[0] - u) * a, v + (v - yarn[1]) * b]; }), { w: w * 0.62, taper: 0 }),
      reach(eunice, -1, [[1.6, -9.8], [3.6, -6.4], [7, -8.6]], 2.1)].join(''); };
  return {
    ref: '2 Timothy 1:5; Deuteronomy 6:6-7',
    wide: draw(WIDE_X, 208, 289, [222, 290, 74], [[214, 138], [250, 126], [298, 136]], [62, 98, 1], [[16, 268], [60, 254], [150, 252], [226, 256], [240, 270], [180, 282], [70, 282]], [84, 270, 138], [186, 270, 116], [342, 270, 138], [135, 216, 1.12], [262, 273, 0.95], 1, 3.4),
    tall: draw(TALL_X, 470, 689, [266, 366, 232], [[256, 346], [308, 326], [376, 342]], [96, 288, 1.6], [[14, 656], [60, 634], [170, 630], [264, 636], [288, 658], [210, 680], [70, 680]], [88, 658, 196], [222, 658, 162], [372, 622, 192], [155, 584, 1.5], [272, 616, 1.3], 1.6, 4.6),
  };
};

// ---------- Luke 17: far off the nine have reached the houses, and on the near end of the long road one has come back, kneels and lifts his hands; the thread ties his rolled cloak, which lies beside him ----------
const oneCameBack = (): Opening => {
  const small = (a: At, cls: string) => { const put = on(a); return `<g data-c="nine">${folds([put([[-1.6, -4], [-3.4, 0], [-5.4, 0]]), put([[1.6, -4], [3.4, -0.4], [1.8, 0]])], a[2] / 13)}${soft(put([[-5, -2.4], [-4, -14], [-1.2, -17.4], [2.6, -14.4], [5.2, -2.4]]), cls, 1.4, 6)}${face(a, -1.4, -20)}</g>`; };
  const robes = ['water', 'shade', 'deeper', 'glow'];
  const draw = ([L, R]: [number, number], hills: P[], ground: P[], bottom: number, homes: [number, number, number, number, string][], road: [P[], P[]], hidden: At[], nine: At[], one: At, roll: [number, number, number], trees: [number, number, number][], grass: [number, number][], k: number, w: number) => { const put = (o: P[]) => move(o, ...roll);
    return [flat('glow', L, R, -140, ground[0][1] + 8), far('water', hills, bottom), far('ochre', ground, bottom), ...hidden.map((a, i) => small(a, robes[i + 2])), ...homes.map((o) => house(...o)), path('paper', ...road), ...trees.map(([x, y, s], i) => tree(x, y, s, i + 5)), tufts(grass, k), ...nine.map((a, i) => small(a, robes[i % 4])),
      soft(put([...corner(-26, 0), [-31, -9], ...corner(-26, -18), ...corner(24, -18), ...corner(24, 0)]), 'water', 1.9, 6), soft(ring(...put([[24, -9]])[0], 6 * roll[2], 9 * roll[2], 10), 'glow', 1.7, 5), thread(put([[-4, -18], [-1.6, -9], [-4, 0]]), { w, taper: 0 }),
      `<g data-c="one">${kneels(one, 'deeper')}</g>`, wound(one, 'ochre', 1.4, 0.4), reach(one, 1, [[2.8, -13.4], [7.2, -11.8], [10.8, -16]], 2.1), reach(one, 1, [[1.8, -14.4], [6.2, -14.8], [8.6, -19.6]], 2.1)].join(''); };
  return {
    ref: 'Luke 17:15-17',
    wide: draw(WIDE_X, [[-130, 96], [-20, 76], [90, 92], [200, 70], [320, 88], [520, 72]], [[-130, 136], [60, 130], [220, 136], [520, 128]], 289, [[10, 143, 44, 46, 'paper'], [94, 142, 36, 32, 'shade'], [136, 140, 28, 24, 'paper']], [[[60, 142], [58, 158], [92, 178], [170, 200], [200, 240], [196, 300]], [[88, 142], [92, 154], [150, 168], [270, 190], [380, 230], [420, 300]]], [[94, 139, 25], [168, 139, 24]], [[66, 147, 24], [78, 151, 25], [90, 149, 24], [71, 158, 26], [85, 161, 27], [100, 159, 26], [112, 165, 27]], [276, 272, 152], [170, 277, 1], [[356, 150, 0.62], [30, 232, 0.66]], [[92, 246], [132, 254], [16, 268], [240, 156]], 1, 3.8),
    tall: draw(TALL_X, [[-150, 250], [0, 216], [120, 240], [250, 206], [390, 234], [600, 212]], [[-150, 330], [80, 322], [260, 330], [600, 318]], 689, [[18, 340, 66, 74, 'paper'], [148, 338, 56, 52, 'shade'], [216, 335, 44, 40, 'paper']], [[[92, 338], [88, 370], [130, 416], [210, 480], [190, 580], [130, 720]], [[140, 338], [146, 362], [240, 400], [380, 470], [430, 570], [430, 720]]], [[148, 333, 40], [264, 333, 39]], [[102, 348, 38], [122, 354, 39], [140, 350, 38], [108, 368, 41], [130, 374, 42], [154, 370, 41], [168, 384, 43]], [286, 646, 222], [128, 654, 1.5], [[398, 366, 1], [56, 590, 1.1]], [[40, 666], [110, 520], [320, 380], [84, 446]], 1.6, 5.4),
  };
};

// ---------- Psalm 8: at night two people sit on a flat roof with a stone wall round it, one plays the lyre and the other leans back and looks up at the moon and the stars; the thread is the strings ----------
const onTheRoof = (): Opening => {
  const draw = ([L, R]: [number, number], hills: P[], homes: [number, number, number, number, string][], rail: number, deck: number, bottom: number, light: [number, number, number], mat: P[], plays: At, looks: At, [lx, ly, ls]: [number, number, number], jug: [number, number, number], n: number, k: number, w: number) => { const put = (o: P[]) => move(o, lx, ly, ls);
    return [flat('night', L, R, -140, hills[0][1] + 40), sky(L, R, hills[0][1] - 20 * k, n, k, (p, q) => Math.hypot(p - light[0], q - light[1]) < light[2] * 1.9), moon(...light), far('deeper', hills, rail + 10), ...homes.map((o) => block(...o)), slab([[L, deck], [L, rail], [R, rail], [R, deck]], 'shade', 2), slab([[L, rail], [L, rail - 8 * k], [R, rail - 8 * k], [R, rail]], 'paper', 1.8), // A few joints between the blocks of the wall.
      folds([0.05, 0.3, 0.56, 0.86].flatMap((e, i): P[][] => { const q = e * 420 * Math.sqrt(k); const v = (rail + deck) / 2; const d = (deck - rail) * 0.42; return [[[q - 20 * k, v], [q + 24 * k, v + 0.6]], [[q, v], [q + 0.6, v + (i % 2 ? d : -d)]]]; }), 1.4), far('glow', [[L, deck], [(L + R) / 2, deck + 1], [R, deck]], bottom), soft(mat, 'ochre', 1.8), soft(move([[-9, 0], [-16, -12], [-15, -27], [-7, -35], [-8, -43], [8, -43], [7, -35], [15, -27], [16, -12], [9, 0]], ...jug), 'deep', 1.8, 6),
      rests(plays, 1, 'ochre'), wound(plays, 'glow', 0.6, 5), rests(looks, -1, 'water'), veil(looks, 'shade', 1, -0.4, -15.8), reach(looks, -1, [[-2.4, -9.8], [-5.6, -6.4], [-8, -0.8]], 2.1), reach(looks, -1, [[1.8, -9.6], [3.2, -6.6], [6.4, -8.4]], 2.1),
      soft(put([[-18, 0], [-19, -10], [-24, -28], [-22, -46], [-17, -46], [-18, -28], [-12, -13], [12, -13], [18, -28], [17, -46], [22, -46], [24, -28], [19, -10], [18, 0]]), 'ochre', 1.9, 5), slab(put([[-26, -40], [-26, -45], [26, -45], [26, -40]]), 'shade', 1.6), ...[-9, 0, 9].map((u) => thread(put([[u, -42], [u * 0.8, -9]]), { w: w * 0.7, taper: 0 })), reach(plays, 1, [[1.6, -9.6], [3, -6.6], [((lx - 4 * ls - plays[0]) * 24) / plays[2], ((ly - 20 * ls - plays[1]) * 24) / plays[2]]], 2.1)].join(''); };
  return {
    ref: 'Psalm 8:1, 3-4',
    wide: draw(WIDE_X, [[-130, 146], [0, 128], [110, 142], [230, 122], [350, 138], [520, 124]], [[18, 182, 44, 40, 'deep'], [84, 182, 36, 26, 'deeper'], [226, 182, 50, 34, 'deep'], [318, 182, 40, 46, 'deeper']], 180, 214, 289, [206, 62, 25], [[30, 272], [70, 254], [190, 250], [320, 254], [356, 272], [300, 284], [80, 284]], [96, 270, 142], [292, 270, 138], [146, 226, 0.9], [364, 232, 0.72], 90, 1, 3.4),
    tall: draw(TALL_X, [[-150, 380], [0, 350], [120, 374], [250, 340], [390, 368], [600, 346]], [[24, 450, 70, 62, 'deep'], [130, 450, 56, 42, 'deeper'], [262, 450, 76, 54, 'deep'], [368, 450, 64, 72, 'deeper']], 448, 510, 689, [236, 176, 42], [[24, 648], [70, 622], [210, 616], [380, 622], [430, 648], [360, 672], [90, 672]], [98, 646, 208], [352, 646, 200], [176, 582, 1.3], [410, 556, 1.2], 130, 1.6, 4.6),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'new/92-first-year-roadmap': fourStones,
  'new/26-meditating-and-memorizing': keptInHerHeart,
  'new/27-fasting': breadForTheNeighbour,
  'new/36-reading-and-praying-at-home': loisAndEunice,
  'new/39-giving-thanks': oneCameBack,
  'new/125-praise': onTheRoof,
};
export const NEW_DAYS = slimmed(DRAWN);

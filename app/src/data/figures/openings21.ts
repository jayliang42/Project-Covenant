// The opening pictures of the path for guests (seeking), unit "history", second part. The rules are at the top of openings.ts.
// God and Jesus are not drawn. No picture answers a question of its lesson, and none says that one side of a dispute is right.
import { type P } from './pen.ts';
import { arm, blot, box, corner, ink, line, move, pot, ring, rnd, shape, slab, strokes, thread, tufts, turn, type Opening } from './openings-kit.ts';
import { flat, slimmed } from './openings7.ts';
import { path, sun, tree } from './openings13.ts';
import { scarf } from './openings17.ts';
import { face, far, folds, on, palm, reach, rock, shoulder, sleeve, soft, solid, stands, strides, type At, type Side } from './openings19.ts';

/** Arms folded in front of the body. */
const folded = (a: At) => sleeve(a, 1, [[-3, -14.4], [-3.4, -10.6], [2.6, -10]], 2.2) + sleeve(a, 1, [[2.6, -14.4], [3.8, -11.4], [-2, -11.6]], 2.2);
/** Somebody who sits on a seat 7 units high; dir 1 looks to the right. */
const sits = (a: At, dir: Side, cls = '') => { const put = on(a, dir); const o = put([[-4.6, -6], [-4.6, -12], [-3.4, -16.4], [-0.6, -17.8], [2.4, -16.4], [3.4, -11.4], [8.6, -9.4], [9.8, -6], [9.6, 0], [5.4, 0.2], [4.8, -4.6], [-1, -4.6]]); return (cls ? soft(o, cls, 2) + folds([put([[3, -10.6], [-0.6, -7.4]]), put([[7.6, -7.4], [7.4, -1]])], 1.3) : blot(o)) + face(a, 0.7 * dir, -20.8); };
/** A cap of cloth close to the head. */
const cap = (a: At, cls: string, u = 0.2) => soft(on(a)([[u - 3.2, -20.8], [u - 3, -23], [u - 1.4, -24.4], [u + 1.4, -24.4], [u + 3, -23], [u + 3.2, -20.8], [u, -21.8]]), cls, 1.6);
/** A wound headcloth. */
const wound = (a: At, cls: string, u = 0.2) => soft(on(a)([[u - 3.4, -20.8], [u - 3.8, -22.8], [u - 2, -24.8], [u + 0.6, -25.2], [u + 3, -24.2], [u + 3.8, -22.4], [u + 3.4, -20.8], [u, -21.8]]), cls, 1.6) + folds([on(a)([[u - 3, -22.4], [u + 0.6, -24.4]]), on(a)([[u - 0.8, -21.9], [u + 3, -23.6]])], 1.1);
const house = (x: number, y: number, a: number, b: number, cls: string) => slab(box(x, y, a, b), cls, 1.8) + slab(box(x - a * 0.04, y - b, a * 1.08, b * 0.09), 'paper', 1.5);
const pane = (x: number, y: number, a: number, b = a * 1.2) => slab(box(x, y, a, b), 'deeper', 1.6);

// ---------- Matthew 28: the eleven have come to the mountain in Galilee, some are still on the way up, and two stand apart with their arms folded; the thread is the strap of the bag that the last one carries ----------
const theEleven = (): Opening => {
  const draw = (L: number, R: number, shore: number, hills: P[], near: P[], mount: P[], bottom: number, top: [At, string][], apart: At[], climb: [At, string][], way: P[], more: string, w: number) => [flat('day', L, R, -140, shore), far('water', hills, shore + 6), flat('deeper', L, R, shore, bottom - 30), ink([[L, shore], [(L + R) / 2, shore + 0.8], [R, shore]], 1.5), far('deep', near, bottom), far('ochre', mount, bottom), path('paper', ...([-1, 1].map((e) => way.map(([a, b], i): P => { const q = e * w * (2.9 - i * 0.42); return [a + q * 0.75, b + q * 0.7]; })) as [P[], P[]])), more,
    ...top.map(([a, c], i) => `<g data-c="eleven">${stands(a, c, i % 2 ? 0.4 : -0.3)}${reach(a, i % 2 ? -1 : 1, [[2.8, -14.4], [4.4, -10.8], [2, -9]], 1.9)}</g>`), ...apart.map((a, i) => `<g data-c="eleven">${stands(a, i ? 'deeper' : 'shade', i ? -0.5 : 0.5)}${folded(a)}</g>`), ...climb.map(([a, c], i) => `<g data-c="eleven">${strides(a, 1, c, 1.4, 1)}${arm(...a, [[7, -1], [6.4, -17]], 1.4)}${reach(a, 1, [[2.4, -14.4], [4.4, -11.4], [6.6, -12]], 1.9)}${i ? '' : soft(on(a)([[-7.6, -13.4], [-3.4, -13], [-3, -7.4], [-5.4, -6], [-8.2, -7.6]]), 'glow', 1.7) + thread(on(a)([[-6.4, -13], [-2.2, -17], [1.4, -15.4], [1.8, -11], [-3, -7.6]]), { w, taper: 0 })}</g>`)].join('');
  return {
    ref: 'Matthew 28:16-17',
    wide: draw(-130, 520, 86, [[-130, 66], [-40, 50], [50, 62], [140, 44], [250, 58], [360, 40], [520, 56]], [[-130, 142], [-20, 134], [80, 142], [200, 150], [520, 150]], [[-130, 262], [-10, 244], [60, 210], [120, 172], [176, 148], [250, 142], [330, 146], [410, 138], [520, 146]], 289, [[[250, 160, 62], 'water'], [[276, 156, 60], 'ochre'], [[302, 162, 64], 'deeper'], [[326, 156, 60], 'shade'], [[352, 162, 64], 'glow'], [[374, 158, 60], 'water']], [[286, 248, 84], [326, 254, 86]], [[[42, 262, 88], 'deeper'], [[100, 220, 70], 'water'], [[150, 188, 64], 'shade']], [[-20, 296], [36, 260], [92, 224], [146, 192], [200, 172], [246, 164]], rock(204, 262, 1.4) + rock(370, 210, 0.8) + tufts([[150, 262], [236, 214], [378, 272], [110, 280]], 1), 4),
    tall: draw(-150, 600, 190, [[-150, 160], [-40, 128], [60, 152], [170, 116], [290, 146], [420, 112], [600, 140]], [[-150, 300], [-20, 288], [90, 300], [240, 320], [600, 320]], [[-150, 560], [-10, 500], [60, 430], [130, 366], [200, 330], [290, 322], [380, 328], [470, 316], [600, 326]], 689, [[[246, 352, 96], 'water'], [[282, 344, 92], 'ochre'], [[318, 354, 98], 'deeper'], [[352, 344, 92], 'shade'], [[388, 354, 98], 'glow'], [[420, 346, 92], 'water']], [[330, 532, 132], [394, 544, 136]], [[[66, 616, 142], 'deeper'], [[118, 500, 112], 'water'], [[172, 420, 102], 'shade']], [[10, 700], [54, 612], [110, 508], [166, 428], [206, 384], [240, 360]], rock(214, 610, 2.2) + rock(410, 610, 1.3) + tufts([[150, 640], [250, 460], [360, 640], [290, 660]], 1.7), 5.8),
  };
};

// ---------- John 11: Martha has left the house and the village and walks out along the road; the thread is the border of her shawl ----------
const outOnTheRoad = (): Opening => {
  const draw = (L: number, R: number, light: At, hills: P[], ground: P[], bottom: number, village: string, road: [P[], P[]], martha: At, more: string, w: number) => { const put = on(martha, -1); const shawl = put([[-1.6, -17.8], [2.4, -17.4], [4, -14.4], [3.4, -10.6], [0.6, -8.8], [-1.4, -8.6], [-3.4, -5.8], [-6, -4.8], [-5.8, -9.6], [-4.2, -14.6]]);
    return [flat('glow', L, R, -140, ground[0][1] + 6), sun(...light), far('water', hills, bottom), far('ochre', ground, bottom), village, path('paper', ...road), more, strides(martha, -1, 'deeper', 0.6), soft(shawl, 'water', 2), thread(put([[2, -9.4], [0.6, -8.8], [-1.4, -8.6], [-3.4, -5.8], [-6, -4.8]]), { w, taper: 0 }), folds([put([[-2.4, -15], [-4.4, -7.4]]), put([[0.4, -15.6], [-0.6, -10.4]])], 1.4), scarf(martha[0] - martha[2] * 0.026, martha[1] - martha[2] * 0.866, martha[2], 'water', 1), reach(martha, -1, [[1.8, -14.2], [4, -11], [5.6, -7.6]], 2)].join(''); };
  return {
    ref: 'John 11:20',
    wide: draw(-130, 520, [66, 70, 24], [[-130, 124], [-20, 104], [80, 118], [200, 90], [320, 84], [430, 100], [520, 92]], [[-130, 172], [40, 166], [200, 158], [320, 142], [520, 136]], 289, house(300, 156, 44, 40, 'shade') + house(338, 164, 62, 58, 'glow') + pane(354, 130, 12) + pane(376, 130, 12) + slab(box(361, 164, 15, 26), 'night', 1.6) + house(262, 164, 34, 30, 'paper') + pane(274, 150, 9) + tree(238, 176, 0.42, 4), [[[-130, 246], [20, 236], [140, 212], [240, 190], [340, 166]], [[-130, 300], [60, 286], [200, 246], [300, 198], [386, 166]]], [138, 272, 186], tufts([[40, 206], [330, 262], [280, 270], [20, 190]], 1.1) + rock(352, 244, 1.2), 5),
    tall: draw(-150, 600, [110, 150, 42], [[-150, 292], [-20, 256], [90, 280], [220, 228], [340, 214], [460, 236], [600, 220]], [[-150, 400], [60, 390], [220, 374], [340, 340], [600, 326]], 689, house(306, 366, 62, 62, 'shade') + house(356, 382, 92, 92, 'glow') + pane(376, 326, 18) + pane(410, 326, 18) + slab(box(390, 382, 23, 42), 'night', 1.7) + house(246, 380, 50, 46, 'paper') + pane(262, 358, 14) + tree(206, 404, 0.66, 4), [[[-150, 590], [40, 566], [180, 500], [290, 430], [360, 386]], [[-150, 730], [100, 690], [280, 580], [380, 460], [430, 384]]], [176, 650, 330], tufts([[40, 470], [390, 600], [340, 660], [96, 440]], 1.8) + rock(396, 530, 1.9), 7.4),
  };
};

// ---------- Isaiah 7: Isaiah and his son Shear-jashub meet King Ahaz where the water channel runs past the field with the washed cloths; the thread is the border of the king's cloak ----------
const byTheChannel = (): Opening => {
  const crowned = (a: At) => slab(on(a)([[-3.4, -22], [-3.9, -25.4], [-1.9, -23.8], [0, -26], [1.9, -23.8], [3.9, -25.4], [3.4, -22]]), 'ochre', 1.6);
  const draw = (L: number, R: number, hills: P[], city: string, ground: P[], bottom: number, bank: [P[], P[]], water: [P[], P[]], cloths: At[], prophet: At, son: At, king: At, guard: At | null, more: string, w: number) => { const put = on(king, -1); const p = on(prophet);
    return [flat('day', L, R, -140, ground[0][1] + 6), far('water', hills, bottom), city, far('deep', ground, bottom), ...cloths.map(([a, b, s], i) => drying(a, b, s, i)), path('shade', ...bank), path('deeper', ...water), more,
      guard ? stands(guard, 'shade') + cap(guard, 'deeper') + arm(...guard, [[6.4, 0.4], [6, -25]], 1.5) + reach(guard, 1, [[2.8, -14.4], [4.8, -11], [6.2, -13]], 2) : '',
      stands(king, 'deeper'), soft(put([[-1.2, -17.8], [-3.6, -15.4], [-5, -8], [-6, 0.4], [-2.6, 0.8], [-1.6, -6], [0.6, -12], [2.6, -16.4], [1.4, -17.8]]), 'ochre', 2), thread(put([[2.4, -16.4], [0.6, -12], [-1.6, -6], [-2.6, 0.6], [-5.8, 0.4]]), { w, taper: 0 }), crowned(king), reach(king, -1, [[3, -14.4], [4.6, -10.6], [2, -8.8]], 2.1),
      stands(son, 'ochre'), stands(prophet, 'ochre', 0.4), soft(p([[-3.4, -15.2], [-1.2, -17.8], [2, -17.8], [3.2, -15.8], [0, -11.6], [-4.3, -8.4]]), 'shade', 1.7), reach(prophet, 1, [[-2.8, -14.4], [-4.8, -11], [-6.2, -9.2]], 2.2), shoulder(son, 1, 2.6, -14.2, 2.2), ink([on(son)([[2.6, -14.2]])[0], on(son)([[4, -13.6]])[0], p([[-6.2, -9.2]])[0]], { w: (2.1 * son[2]) / 24, taper: 0.05 }),
      palm(prophet, 1, [[2.6, -14.6], [5.4, -11.8], [8.6, -13.6]], [[8, -12.4], [10.2, -13.8], [12.4, -15.2], [12.2, -16.2], [9.8, -15.6], [9, -16.4], [8.4, -15.4], [7.8, -14]])].join(''); };
  /** A bar on two forked posts, with washed cloths over it. */
  const drying = (x: number, y: number, s: number, i: number) => { const put = (o: P[]) => move(o, x, y, s); return strokes([put([[-34, 0], [-32, -34]]), put([[34, 0], [32, -34]]), put([[-40, -30], [40, -31]])], 2.4 * Math.sqrt(s)) + [[-27, 24, 20], [1, 26, 16]].map(([a, b, d], k) => solid(put([[a, -32], [a + b, -32], [a + b - 1, -32 + d], [a + b * 0.5, -30 + d], [a + 1, -32 + d]]), ['paper', 'ochre', 'glow'][(i + k) % 3], 1.5) + folds([0.35, 0.68].map((u) => put([[a + b * u, -30], [a + b * u, -35 + d]])), 1.1)).join(''); };
  const wall = (x: number, y: number, s: number) => slab(move([[0, 0], [0, -40], [14, -40], [14, -58], [40, -58], [40, -40], [92, -40], [92, -66], [122, -66], [122, -40], [170, -40], [170, 0]], x, y, s), 'glow', 1.7) + strokes([[[20, -20], [30, -20]], [[60, -26], [72, -26]], [[60, -12], [70, -12]], [[132, -22], [144, -22]], [[102, -48], [110, -48]]].map((o) => move(o as P[], x, y, s)), 1.3) + slab(move([[52, 0], [52, -20], [58, -27], [66, -27], [72, -20], [72, 0]], x, y, s), 'night', 1.5);
  return {
    ref: 'Isaiah 7:3-4',
    wide: draw(-130, 520, [[-130, 86], [-20, 70], [100, 84], [240, 62], [380, 78], [520, 60]], wall(150, 112, 0.9), [[-130, 116], [60, 110], [240, 114], [520, 106]], 289, [[[-130, 214], [60, 190], [180, 150], [250, 112]], [[-130, 252], [80, 218], [208, 164], [272, 112]]], [[[-130, 224], [66, 198], [190, 154], [256, 112]], [[-130, 242], [76, 210], [200, 160], [266, 112]]], [[40, 158, 0.8], [104, 142, 0.62], [326, 146, 0.72]], [140, 274, 150], [84, 276, 92], [262, 272, 156], [342, 264, 148], tufts([[24, 276], [196, 282], [376, 280], [220, 200]], 1.1), 4.4),
    tall: draw(-150, 600, [[-150, 220], [-20, 186], [110, 212], [260, 168], [400, 200], [600, 160]], wall(170, 276, 1.4), [[-150, 284], [60, 272], [260, 280], [600, 264]], 689, [[[-150, 500], [60, 446], [200, 360], [290, 276]], [[-150, 580], [90, 506], [246, 386], [324, 276]]], [[[-150, 520], [68, 462], [212, 366], [300, 276]], [[-150, 560], [84, 490], [234, 378], [314, 276]]], [[62, 384, 1.35], [150, 330, 1.05], [388, 344, 1.2]], [144, 650, 244], [54, 656, 150], [352, 648, 252], null, tufts([[30, 676], [240, 664], [400, 670], [290, 420]], 1.8), 6.4),
  };
};

// ---------- Acts 8: on the desert road the chariot stands still; the official of the queen of Ethiopia has asked Philip up beside him, and they bend over one scroll; the thread is the border of the sunshade over both ----------
const besideHim = (): Opening => {
  const draw = (L: number, R: number, hills: P[], ground: P[], bottom: number, road: [P[], P[]], shade: string, cart: At, w: number, more: string) => { const [x, y, s] = cart; const put = (pts: P[]) => move(pts, x, y, s); const q = Math.sqrt(s);
    const horse = soft(put([[104, -82], [112, -92], [140, -92], [168, -95], [186, -106], [198, -128], [206, -142], [210, -152], [216, -143], [228, -134], [244, -118], [240, -111], [228, -113], [217, -115], [212, -98], [206, -76], [194, -60], [162, -54], [122, -56], [108, -62]]), 'shade', 2);
    const leg = (a: number, b: number) => solid(put([[a - 7, -66], [a + 7, -66], [a + 4, -34], [b + 5, -4], [b + 6, 0], [b - 5, 0], [b - 3, -6], [a - 4, -34]]), 'shade', 1.7);
    const wheel = (cx: number, r: number) => soft(put(ring(cx, -r, r, r, 18)), 'glow', 2.2) + strokes([0, 1, 2, 3].map((i) => { const a = (i * Math.PI) / 4 + 0.2; return put([[cx + Math.cos(a) * r, -r + Math.sin(a) * r], [cx - Math.cos(a) * r, -r - Math.sin(a) * r]]); }), 2.6 * q) + soft(put(ring(cx, -r, 6, 6, 10)), 'ochre', 1.8);
    const [him, philip]: [At, At] = [[...put([[-34, -40]])[0], 118 * s] as At, [...put([[36, -40]])[0], 114 * s] as At];
    return [flat('day', L, R, -140, ground[0][1] + 6), far('glow', hills, bottom), far('ochre', ground, bottom), path('paper', ...road), shade, more, leg(120, 116), leg(196, 200), horse, leg(132, 134), leg(184, 184), blot(put([[106, -88], [98, -70], [100, -40], [106, -36], [110, -60], [112, -80]])), blot(put([[206, -142], [196, -128], [184, -106], [178, -96], [184, -94], [194, -106], [204, -124], [210, -138]])), blot(put(ring(224, -127, 2, 2.2, 7))),
      line(put([[60, -44], [120, -64]]), 4 * q), ink(put([[190, -102], [186, -84], [192, -62]]), 3.4 * q), line(put([[120, -64], [192, -74]]), 2.6 * q),
      // The sunshade on its two poles.
      line(put([[-70, -50], [-68, -190]]), 3.4 * q), line(put([[72, -50], [70, -190]]), 3.4 * q),
      // The official sits upright in a good robe with a wide collar and a cap; Philip sits beside him in a plain one.
      stands(him, 'deeper', 0.2), soft(on(him)([[-3.8, -15], [-1.6, -17.8], [2, -17.8], [4, -15], [2.6, -12.8], [0.2, -12], [-2.4, -12.8]]), 'ochre', 1.7), cap(him, 'ochre', 0.5), stands(philip, 'water', -0.6),
      solid(put([[-32, -98], [34, -96], [34, -60], [-32, -62]]), 'paper', 1.9), strokes([0, 1, 2, 3].flatMap((i): P[][] => [put([[-24, -90 + i * 7], [-3, -89.6 + i * 7]]), put([[5, -89.4 + i * 7], [26, -89 + i * 7]])]), 1.5), ...[-34, 36].map((a) => soft(put([[a - 4, -102], [a + 4, -102], [a + 4.4, -56], [a - 4.4, -56]]), 'ochre', 1.7)),
      reach(him, 1, [[-2.6, -14.2], [-4.6, -10], [-0.4, -8]], 2.2), palm(him, 1, [[3, -14.4], [6, -13.4], [8.2, -11.6]], [[7.4, -12.6], [9.4, -11.6], [10.2, -9.8], [9.2, -9.4], [8.2, -10.4], [7.2, -10.8]], 2.2), reach(philip, 1, [[2.4, -14.2], [3.6, -10], [0.2, -8]], 2.2),
      solid(put([[-78, -30], [-86, -84], [-74, -84], [-66, -58], [66, -58], [74, -78], [86, -78], [78, -30]]), 'deeper', 2.2), slab(put([[-72, -52], [72, -52], [70, -36], [-70, -36]]), 'ochre', 1.6), strokes([Array.from({ length: 15 }, (_, i): P => [-66 + i * 9.4, i % 2 ? -48 : -40])].map((o) => put(o.flatMap(([a, b]) => corner(a, b)))), 1.6), wheel(0, 32),
      soft(put([...corner(-92, -184), [-60, -202], [0, -210], [60, -202], ...corner(92, -184), [0, -188]]), 'ochre', 2.1), strokes([put([[-34, -206], [-42, -188]]), put([[0, -209], [0, -190]]), put([[34, -206], [42, -188]])], 1.4), slab(put([[-92, -185], [0, -189], [92, -185], [92, -174], [0, -178], [-92, -174]]), 'paper', 1.6), thread(put([[-90, -179.6], [0, -183.6], [90, -179.6]]), { w, taper: 0 })].join(''); };
  return {
    ref: 'Acts 8:31-34',
    wide: draw(-130, 520, [[-130, 120], [-20, 96], [90, 114], [220, 84], [350, 104], [520, 80]], [[-130, 206], [60, 198], [240, 206], [520, 196]], 289, [[[-130, 236], [120, 232], [520, 226]], [[-130, 286], [120, 283], [520, 278]]], tree(292, 170, 0.5, 3) + tree(252, 164, 0.34, 6), [118, 268, 1.08], 4, tufts([[232, 220], [372, 214]], 1)),
    tall: draw(-150, 600, [[-150, 330], [-20, 290], [100, 316], [240, 262], [380, 296], [600, 254]], [[-150, 490], [60, 476], [240, 488], [600, 470]], 689, [[[-150, 580], [120, 572], [600, 560]], [[-150, 672], [120, 666], [600, 656]]], tree(376, 420, 0.9, 3) + tree(312, 410, 0.6, 6), [126, 640, 1.24], 5.4, rock(300, 536, 1.6) + tufts([[262, 556], [420, 520]], 1.7)),
  };
};

// ---------- Philippians 2 and the letter of Pliny: it is still dark outside, and a few people stand in a room and sing, all in one half circle, and some lift their hands; the thread is the cord on which the one lamp hangs ----------
const beforeDawn = (): Opening => {
  const draw = (L: number, R: number, floor: number, bottom: number, win: [number, number, number, number], lamp: At, folk: [At, Side, string, 0 | 1][], w: number) => { const [lx, ly, s] = lamp; const put = (pts: P[]) => move(pts, lx, ly, s); const [x, y, a, b] = win;
    /** 0: the hands are folded; 1: one hand is lifted. The first one is a woman with a scarf. */
    const sings = ([p, dir, c, up]: typeof folk[number], i: number) => { const lift = (d: Side) => palm(p, d, [[2.8, -14.6], [5.8, -14.6], [6.8, -18.4]], [[5.9, -17.8], [5.3, -19.2], [4.4, -20], [4.7, -20.9], [5.7, -20.4], [5.9, -22.2], [6.7, -23], [7.8, -22.9], [8.4, -22], [8.4, -19.8], [7.8, -17.8]], 2); const rest = (d: Side) => reach(p, d, [[2.6, -14.4], [4.2, -10.6], [1.2, -9.4]], 2); return `<g data-c="singer">${stands(p, c, 0.2 * dir)}${i ? '' : scarf(p[0], p[1] - p[2] * 0.866, p[2], 'deep', 1)}${up ? rest(-dir as Side) + lift(dir) : rest(1) + rest(-1)}</g>`; };
    return [flat('deeper', L, R, -140, floor + 4), slab(box(x, y, a, b), 'night', 2.2), `<g class="salt">${[[0.24, 0.72], [0.7, 0.8], [0.56, 0.42]].map(([u, v]) => shape('wash paper', ring(x + a * u, y - b * v, 1.5 * s, 1.5 * s, 7))).join('')}</g>`, shape('wash water', [[x + 2, y - b * 0.12], [x + a * 0.5, y - b * 0.2], [x + a - 2, y - b * 0.14], [x + a - 2, y - 2], [x + 2, y - 2]], false),
      // A wooden shutter stands open beside the opening in the wall.
      slab([[x + a + 2, y], [x + a + 2, y - b], [x + a * 1.62, y - b * 1.08], [x + a * 1.62, y + b * 0.1]], 'ochre', 1.9), strokes([0.3, 0.74].map((u): P[] => [[x + a * 1.06, y - b * u], [x + a * 1.58, y - b * (u * 1.12 - 0.06)]]), 1.6),
      far('ochre', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom),
      thread([[lx, -140], [lx + 0.6, (ly - 60) / 2], [lx, ly - 26 * s]], { w, taper: 0 }), strokes([put([[0, -27], [-15, -3]]), put([[0, -27], [12, -3]])], 1.7 * Math.sqrt(s)), soft(put([[-20, -3], [-12, -5], [12, -5], [25, -7], [27, -3], [14, 4], [-14, 4]]), 'ochre', 2), `<g class="salt">${shape('wash paper', put([[25, -20], [28.4, -12], [25.4, -6], [22, -12]]))}${strokes([-150, -110, -70, -30].map((d) => { const q = (d * Math.PI) / 180; return put([[25 + Math.cos(q) * 14, -13 + Math.sin(q) * 14], [25 + Math.cos(q) * 22, -13 + Math.sin(q) * 22]]); }), 2.2 * s, 'wash paper')}</g>`,
      ...folk.map(sings)].join(''); };
  return {
    ref: 'Philippians 2:9-11',
    wide: draw(-130, 520, 200, 289, [34, 92, 40, 50], [196, 70, 0.86], [[[196, 226, 108], 1, 'shade', 0], [[124, 238, 120], 1, 'deep', 0], [[268, 238, 120], -1, 'glow', 0], [[62, 268, 136], -1, 'ochre', 1], [[330, 268, 136], 1, 'water', 1], [[112, 276, 82], 1, 'deep', 0]], 3.8),
    tall: draw(-150, 600, 452, 689, [44, 214, 74, 92], [250, 210, 1.44], [[[225, 500, 176], 1, 'shade', 0], [[128, 520, 194], 1, 'deep', 0], [[322, 520, 194], -1, 'glow', 0], [[92, 636, 222], -1, 'ochre', 1], [[360, 636, 222], 1, 'water', 1], [[176, 656, 142], 1, 'deep', 0]], 5.6),
  };
};

// ---------- John 10: winter, rain on the court, and in Solomon's porch people stand together in their cloaks and talk, and an old man turns round to us with a question; the thread is the painted line along the beam over all of them ----------
const inThePorch = (): Opening => {
  const feet = (a: At) => [-1.9, 1.9].map((q) => blot(ring(...on(a)([[q, 0.7]])[0], a[2] * 0.062, a[2] * 0.04, 6))).join('');
  /** One of them, an old man with a grey beard, has turned round to us with an open hand that asks. He is one of the people who ask, not Jesus. */
  const asks = (a: At, robe: string, cloak: string, dir: Side) => { const put = on(a, dir); return feet(a) + stands(a, robe) + soft(put([[-1.2, -17.8], [-3.8, -15.4], [-5, -9], [-5, -5], [-2.6, -5.4], [-2, -11], [-0.4, -15.6]]), cloak, 1.9, 15) + soft(put([[1.4, -17.8], [3.8, -15.4], [5, -9], [5, -5], [2.8, -5.4], [2.2, -11], [0.6, -15.6]]), cloak, 1.9, 15) + wound(a, 'glow') + soft(put([[-2.7, -18.9], [0, -17.9], [2.7, -18.9], [1.9, -16.4], [0, -14.8], [-1.9, -16.4]]), 'shade', 1.3) + reach(a, -dir as Side, [[2.8, -14.4], [4.4, -11], [1.4, -10]], 2) + palm(a, dir, [[2.8, -14.4], [5.4, -11], [8.6, -11.6]], [[8.2, -10.4], [10.2, -10.8], [12.6, -11], [12.6, -12.2], [10.4, -12.6], [9.6, -14], [8.8, -13.4], [8, -12]]); };
  /** Somebody wrapped in a cloak against the cold. */
  const cloaked = (a: At, dir: Side, robe: string, cloak: string) => { const put = on(a, dir); return feet(a) + stands(a, robe, 0.3 * dir) + soft(put([[-1.6, -17.8], [2, -17.8], [4.2, -15], [4.6, -11], [3.2, -8.4], [0.4, -9], [-4.4, -6.8], [-4.6, -10], [-4, -15]]), cloak, 2, 15) + folds([put([[2.4, -16.4], [0.4, -12], [-3.4, -8.6]]), put([[4.2, -12.4], [1.8, -9.8]])], 1.4); };
  const draw = (L: number, R: number, beam: number, floor: number, bottom: number, columns: number[], c: number, yard: string, folk: [At, Side, string, string, boolean?][], turned: At, wet: P[][], w: number, k: number) => {
    const column = (x: number) => solid([[x - c * 0.46, floor + 3], [x - c * 0.42, beam + c * 0.5], [x + c * 0.42, beam + c * 0.5], [x + c * 0.46, floor + 3]], 'paper', 2) + ink([[x - c * 0.12, beam + c * 0.8], [x - c * 0.14, floor - 6]], { w: 1.2, step: 40 }) + solid([[x - c * 0.76, beam], [x + c * 0.76, beam], [x + c * 0.5, beam + c * 0.54], [x - c * 0.5, beam + c * 0.54]], 'shade', 1.8) + slab(box(x - c * 0.66, floor + c * 0.24, c * 1.32, c * 0.34), 'shade', 1.8);
    return [flat('water', L, R, beam - 10, floor), yard, strokes(Array.from({ length: 34 }, (_, i): P[] => { const q = L + rnd(i + 3) * (R - L); const v = beam + 8 + rnd(i + 90) * (floor - beam - 26 * k); return [[q, v], [q - 3 * k, v + 11 * k]]; }), 1.3), far('ochre', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom), folds(wet, 1.3),
      flat('shade', L, R, -140, beam), slab([[L, beam + 1], [L, beam - 30 * k], [R, beam - 30 * k], [R, beam + 1]], 'glow', 2), thread([[L, beam - 15 * k], [(L + R) / 2, beam - 14.6 * k], [R, beam - 15 * k]], { w, taper: 0 }), ...columns.map(column),
      ...folk.map(([a, dir, robe, cloak, open]) => cloaked(a, dir, robe, cloak) + (open ? reach(a, dir, [[2.6, -14], [5.2, -10.8], [7.8, -12.4]], 2) : '')), asks(turned, 'ochre', 'deeper', 1)].join(''); };
  return {
    ref: 'John 10:22-24',
    wide: draw(-130, 520, 62, 206, 289, [-20, 112, 244, 376], 26, slab(box(-130, 152, 650, 34), 'deep', 1.7) + slab(box(150, 152, 66, 62), 'deep', 1.7) + slab(box(172, 152, 22, 36), 'deeper', 1.5) + flat('shade', -130, 520, 152, 206) + ink([[-130, 152], [190, 152.6], [520, 152]], 1.6), [[[44, 236, 122], 1, 'shade', 'deeper'], [[84, 244, 126], -1, 'glow', 'ochre', true], [[138, 264, 134], 1, 'water', 'ochre'], [[306, 238, 122], 1, 'ochre', 'water', true], [[348, 246, 126], -1, 'shade', 'deeper']], [208, 268, 136], [[[20, 276], [50, 276]], [[250, 280], [284, 280]], [[100, 284], [120, 284]], [[352, 272], [378, 272]]], 4, 1),
    tall: draw(-150, 600, 190, 500, 689, [-10, 210, 430], 44, slab(box(-150, 390, 750, 60), 'deep', 1.7) + slab(box(270, 390, 104, 112), 'deep', 1.7) + slab(box(306, 390, 34, 62), 'deeper', 1.6) + flat('shade', -150, 600, 390, 500) + ink([[-150, 390], [220, 391], [600, 390]], 1.6), [[[74, 546, 196], 1, 'shade', 'deeper'], [[136, 556, 202], -1, 'glow', 'ochre', true], [[312, 544, 196], 1, 'ochre', 'water', true], [[372, 554, 202], -1, 'shade', 'deeper'], [[152, 648, 224], 1, 'water', 'ochre']], [266, 656, 228], [[[20, 640], [70, 640]], [[350, 640], [410, 640]], [[60, 672], [100, 672]], [[340, 676], [380, 676]]], 5.6, 1.7),
  };
};

// ---------- Beside Luke 6: on a mound in Egypt two people sift the sand, and one holds a torn leaf of papyrus up to the light; the thread is the cord that marks the trench ----------
const inTheSand = (): Opening => {
  const palmTree = (x: number, y: number, s: number) => { const put = (pts: P[]) => move(pts, x, y, s); return strokes([put([[0, 0], [2, -18], [0.4, -40]])], 3.4 * Math.sqrt(s)) + [[-20, -30], [-19, -44], [-9, -54], [9, -54], [19, -44], [20, -30]].map(([a, b]) => soft(put([[0.4, -40], [a * 0.55, Math.min(b, -38) - 6], [a, b], [a * 0.5, Math.min(b, -38) - 1]]), 'deeper', 1.3)).join(''); };
  const basket = (x: number, y: number, s: number) => soft(move([[-16, -18], [16, -18], [13, 0], [-13, 0]], x, y, s), 'glow', 1.8) + folds([[[-15, -12], [15, -12]], [[-14, -6], [14, -6]]].map((o) => move(o as P[], x, y, s)), 1.3) + soft(move(ring(0, -18, 17, 4, 14), x, y, s), 'ochre', 1.7);
  const shard = (x: number, y: number, s: number, deg: number) => solid(move(turn([[-8, 0], [-5, -6], [3, -7], [8, -2], [4, 1], [0, -1]], deg), x, y, s), 'paper', 1.4, true);
  const draw = (L: number, R: number, light: At, plain: number, trees: string, heap: P[], bottom: number, trench: P[], holds: At, sifts: At, more: string, w: number) => { const u = on(holds); const v = on(sifts, -1); const [a, b, c, d] = trench; const pegs = [a, b, c, d]; const lift = w * 2.6; const [sx, sy] = v([[8.6, -9.4]])[0]; const s = sifts[2] / 24;
    const leaf = u([[8, -21.6], [9.4, -26.4], [11.2, -25.6], [12.6, -27.4], [15.4, -26.8], [16, -23.6], [14.8, -22.6], [15.2, -19.6], [12.6, -20.4], [10.6, -18.8], [9.6, -20.4]]);
    return [flat('paper', L, R, -140, plain + 4), sun(...light), far('deep', [[L, plain], [(L + R) / 2, plain - 2], [R, plain]], bottom), trees, far('ochre', heap, bottom), solid(trench, 'shade', 1.7), shape('wash glow', [[a[0] + (b[0] - a[0]) * 0.06, a[1] + (d[1] - a[1]) * 0.42], [b[0] - (b[0] - a[0]) * 0.03, b[1] + (c[1] - b[1]) * 0.42], [c[0] - 4, c[1] - 2], [d[0] + 4, d[1] - 2]], false), shard((a[0] + b[0]) / 2, (a[1] + d[1] * 3) / 4, w / 5, 30), shard(a[0] * 0.7 + b[0] * 0.3, (a[1] + d[1] * 3) / 4 + w * 2, w / 6, 190), more,
      ...pegs.map(([p, q]) => line([[p, q + 3], [p, q - lift * 1.3]], w * 0.9)), thread([d, a, b, c, d].flatMap(([p, q]) => corner(p, q - lift)), { w, taper: 0 }),
      stands(holds, 'water', 0.3), wound(holds, 'paper', 0.5), solid(leaf, 'glow', 1.8), folds([[[10, -24.4], [12.4, -24]], [[13, -25.2], [14.8, -25]], [[9.6, -22.6], [14, -22]], [[11, -20.8], [13.6, -20.8]]].map((o) => u(o as P[])), 1.3), reach(holds, 1, [[2.8, -14.8], [6.4, -14.6], [9.4, -19.4]], 2.1), sleeve(holds, 1, [[-2.8, -14.4], [-4.6, -10], [-2, -8]], 2.1),
      // The other one kneels and shakes a round sieve; the sand runs through.
      soft(v([[-5.6, 0.2], [-6, -3.4], [-3.8, -6], [-3.6, -11], [-1.6, -14.4], [1.4, -14.2], [3, -10.6], [3.2, -6.4], [5.4, -3.6], [5.6, 0.2]]), 'deeper', 2), face(sifts, -1.4, -16.8), wound([sifts[0], sifts[1] + 3.8 * s, sifts[2]], 'ochre', -1.4), folds(Array.from({ length: 9 }, (_, i): P[] => [[sx + (i - 4) * 1.1 * s, sy + 1.6 * s], [sx + (i - 4) * 0.9 * s, sy + (6 + rnd(i) * 2.6) * s]]), 1.3), soft(ring(sx, sy, 6.2 * s, 1.9 * s, 18), 'glow', 2), soft(ring(sx, sy - 0.5 * s, 4.6 * s, 1 * s, 14), 'ochre', 1.4), ...[[[1.2, -12.4], [3, -9], [3, -9.2]], [[-0.6, -12], [2, -8], [4, -8.8]]].map((o) => reach(sifts, -1, o as P[], 2))].join(''); };
  return {
    ref: 'Luke 6:42',
    wide: draw(-130, 520, [70, 54, 24], 122, palmTree(256, 124, 0.9) + palmTree(280, 124, 0.7) + house(306, 124, 30, 20, 'paper') + house(334, 124, 24, 28, 'glow') + palmTree(370, 124, 0.84), [[-130, 176], [-10, 164], [90, 146], [190, 150], [290, 168], [400, 160], [520, 170]], 289, [[144, 208], [244, 208], [262, 254], [130, 254]], [92, 262, 148], [350, 264, 138], basket(34, 268, 1) + shard(170, 276, 0.9, 10) + shard(196, 270, 0.8, 160) + shard(24, 206, 0.7, 40) + shard(240, 184, 0.7, 200) + shard(382, 190, 0.7, 20), 4),
    tall: draw(-150, 600, [110, 130, 40], 292, palmTree(300, 296, 1.5) + palmTree(338, 296, 1.1) + house(366, 296, 44, 32, 'paper') + house(406, 296, 40, 44, 'glow') + palmTree(230, 296, 1.1), [[-150, 400], [-10, 382], [90, 352], [200, 358], [320, 388], [460, 376], [600, 390]], 689, [[170, 454], [326, 454], [356, 540], [150, 540]], [104, 596, 246], [364, 660, 232], basket(52, 660, 1.6) + shard(180, 640, 1.5, 10) + shard(214, 622, 1.3, 160) + shard(30, 450, 1.2, 40) + shard(280, 420, 1.1, 200) + shard(410, 440, 1.2, 20), 5.6),
  };
};

// ---------- Colossians 4: halfway between two towns two messengers meet, and each hands the other a letter to be read at home; the thread is the cord that ties each roll ----------
const twoLetters = (): Opening => {
  const townOn = (x: number, y: number, s: number, n = 0) => [[-34, 0, 22, 20], [-14, 2, 20, 32], [4, 0, 24, 22], [26, 3, 18, 28]].map(([a, b, c, d], i) => slab(move(box(a, b, c, d), x, y, s), ['paper', 'glow', 'shade'][(i + n) % 3], 1.5) + slab(move(box(a + c * 0.36, b - d * 0.42, c * 0.26, d * 0.26), x, y, s), 'deeper', 1.1)).join('');
  const draw = (L: number, R: number, hills: P[], towns: string, ground: P[], bottom: number, road: [P[], P[]], one: At, two: At, more: string, w: number) => { const s = one[2] / 24;
    /** A rolled letter with a cord round its middle, held out by a hand at one end. */
    const roll = (x: number, y: number, deg: number) => { const put = (pts: P[]) => move(turn(pts, deg), x, y, s); return soft(put([...corner(-4.6, -0.9), ...corner(4.6, -0.9), [4.9, 0], ...corner(4.6, 0.9), ...corner(-4.6, 0.9), [-4.9, 0]]), 'glow', 2) + ink(put([[4, -0.8], [3.7, 0], [4, 0.8]]), 1.4) + thread(put([[0, -1.1], [0.2, 0], [0, 1.1]]), { w: w * 1.3, taper: 0 }) + thread(put([[-0.2, 0.9], [-0.9, 2], [-0.8, 3]]), { w: w * 0.6, taper: 0.2 }) + thread(put([[0.2, 0.9], [0.8, 1.9], [0.9, 2.7]]), { w: w * 0.6, taper: 0.2 }); };
    const hand = (a: At, dir: Side, u: number, v: number) => on(a, dir)([[u, v]])[0]; const [h1, h2] = [hand(one, 1, 7.4, -15), hand(two, -1, 7.4, -9)];
    return [flat('glow', L, R, -140, ground[0][1] + 6), far('deep', hills, bottom), towns, far('ochre', ground, bottom), path('paper', ...road), more,
      strides(one, 1, 'deeper', 0.6), strides(two, -1, 'shade', 0.6), soft(on(two, -1)([[-3.8, -14.8], [-1.4, -17.6], [2.4, -17.4], [3.2, -15.4], [-1, -11], [-4.8, -7.4]]), 'ochre', 1.8), cap(one, 'ochre', 0.8),
      roll(h1[0] + 4 * s, h1[1] - 0.4 * s, -10), roll(h2[0] - 4 * s, h2[1] - 0.2 * s, -8), reach(one, 1, [[2.4, -14.8], [4.6, -13], [7.4, -15]], 2.2), reach(two, -1, [[2.4, -14.6], [4, -10], [7.4, -9]], 2.2)].join(''); };
  return {
    ref: 'Colossians 4:16',
    wide: draw(-130, 520, [[-130, 78], [-40, 74], [40, 88], [130, 124], [200, 132], [270, 118], [340, 84], [430, 72], [520, 80]], townOn(34, 92, 1) + townOn(346, 88, 1, 1), [[-130, 158], [40, 150], [200, 158], [380, 146], [520, 154]], 289, [[[-130, 246], [100, 242], [280, 244], [520, 236]], [[-130, 282], [100, 278], [280, 280], [520, 274]]], [122, 266, 158], [276, 266, 160], tree(38, 206, 0.5, 6) + tufts([[20, 196], [334, 196], [368, 224], [196, 192]], 1.1), 4),
    tall: draw(-150, 600, [[-150, 200], [-40, 190], [50, 214], [150, 300], [230, 318], [310, 290], [390, 206], [480, 184], [600, 200]], townOn(58, 230, 1.5) + townOn(392, 218, 1.5, 1), [[-150, 400], [40, 386], [220, 400], [420, 380], [600, 394]], 689, [[[-150, 588], [100, 580], [300, 584], [600, 572]], [[-150, 672], [100, 662], [300, 666], [600, 656]]], [122, 636, 240], [334, 638, 244], tree(50, 480, 0.86, 6) + tufts([[30, 470], [390, 470], [420, 540], [226, 460]], 1.8), 5.8),
  };
};

// ---------- Four old books beside each other on one table, none above another: a palm-leaf book, a roll of bamboo slips, a leaf of parchment and a scroll; the thread is the border of the cloth under all four ----------
const onOneCloth = (): Opening => {
  type Cell = [number, number, number, number];
  const rows = (x: number, y: number, a: number, b: number, n: number, seed: number) => Array.from({ length: n }, (_, i): P[] => { const v = y + (b * (i + 0.5)) / n; return [[x, v], [x + a * (0.86 + rnd(i + seed) * 0.14), v]]; });
  const draw = (L: number, R: number, wall: number, bottom: number, top: P[], legs: [number, number][], foot: number, drop: number, cells: Cell[], w: number, k: number) => { const [tl, tr, br, bl] = top; const [leafs, slips, sheet, scroll] = cells; const inset = 12 * k;
    /** Long narrow leaves lie on each other, not quite straight. A cord goes through the two holes and round them all, and its end lies loose. */
    const palmBook = ([x, y, a, b]: Cell) => { const n = 5; const high = b * 0.3; const step = (b - high) / (n - 1); const at = (i: number, o: P[]) => move(turn(o, [-2.4, 1.6, -1.2, 2, -0.4][i]), x + a / 2 + [2, -3, 3, -2, 0][i] * k, y + high / 2 + i * step); return Array.from({ length: n }, (_, i) => slab(at(i, [[-a / 2, -high / 2], [a / 2, -high / 2], [a / 2, high / 2], [-a / 2, high / 2]]), i % 2 ? 'ochre' : 'glow', 1.5)).join('') + strokes([-0.24, 0.02, 0.27].flatMap((v) => [[-0.45, -0.25], [-0.16, 0.15], [0.25, 0.44]].map(([p, q]) => at(4, [[a * p, high * v], [a * q, high * v]]))), 1.3) + [-0.2, 0.2].map((q) => ink([[x + a * (0.5 + q), y - 1.5 * k], [x + a * (0.5 + q) + 1, y + b * 0.5], [x + a * (0.5 + q), y + b + 1.5 * k]], 1.8 * Math.sqrt(k)) + blot(ring(x + a * (0.5 + q), y + b - high / 2, 2.2 * k, 2.2 * k, 9))).join('') + ink([[x + a * 0.7, y + b], [x + a * 0.76, y + b + 7 * k], [x + a * 0.88, y + b + 5 * k], [x + a * 0.97, y + b + 9 * k]], 1.8 * Math.sqrt(k)); };
    const bamboo = ([x, y, a, b]: Cell) => { const n = 6; const each = (a * 0.74) / n; return Array.from({ length: n }, (_, i) => slab(box(x + i * each, y + b + (rnd(i + 4) - 0.5) * 4 * k, each * 0.84, b), 'paper', 1.4) + strokes(Array.from({ length: 6 }, (_, j): P[] => { const v = y + b * (0.08 + j * 0.15); return [[x + (i + 0.42) * each, v], [x + (i + 0.42) * each, v + b * 0.06]]; }), 2)).join('') + soft([...corner(x + a * 0.76, y - 2), ...corner(x + a, y - 2), ...corner(x + a, y + b + 2), ...corner(x + a * 0.76, y + b + 2)], 'ochre', 1.8) + folds([0.84, 0.92].map((q): P[] => [[x + a * q, y], [x + a * q, y + b]]), 1.3) + [0.24, 0.76].map((q) => ink([[x, y + b * q], [x + a * 0.4, y + b * (q + 0.01)], [x + a, y + b * q]], 1.8)).join(''); };
    const parchment = ([x, y, a, b]: Cell) => soft([[x + 2, y + 2], [x + a * 0.4, y - 2 * k], [x + a - 2, y + 3 * k], [x + a + 1, y + b * 0.4], [x + a - 5 * k, y + b * 0.56], [x + a, y + b * 0.72], [x + a - 3, y + b - 2], [x + a * 0.5, y + b + 2 * k], [x + 4, y + b - 3 * k], [x - 1, y + b * 0.5]], 'glow', 1.9) + strokes(rows(x + a * 0.14, y + b * 0.08, a * 0.66, b * 0.84, 8, 3), 2.1);
    const roll = ([x, y, a, b]: Cell) => slab(box(x + a * 0.12, y + b * 0.95, a * 0.76, b * 0.9), 'paper', 1.7) + strokes([0, 1].flatMap((c) => rows(x + a * (0.24 + c * 0.29), y + b * 0.12, a * 0.22, b * 0.76, 9, c * 20)), 1.4) + [0.06, 0.94].map((q) => { const u = x + a * q; const t = a * 0.09; return line([[u, y - 7 * k], [u, y + b + 7 * k]], 4 * k) + soft([...corner(u - t, y), ...corner(u + t, y), ...corner(u + t, y + b), ...corner(u - t, y + b)], 'ochre', 1.8); }).join('');
    const hem = bl[1] + drop;
    return [flat('glow', L, R, -140, wall + 4), far('shade', [[L, wall], [(L + R) / 2, wall + 1], [R, wall]], bottom), ...legs.map(([x, a]) => slab(box(x, foot, a, foot - bl[1]), 'ochre', 2)), slab(top, 'ochre', 2.1), slab(box(bl[0], bl[1] + 9 * k, br[0] - bl[0], 9 * k), 'ochre', 2),
      solid([[tl[0] + inset, tl[1] + 1], [tr[0] - inset, tr[1] + 1], [br[0] - inset * 1.4, br[1]], [br[0] - inset * 1.5, hem], [bl[0] + inset * 1.5, hem], [bl[0] + inset * 1.4, bl[1]]], 'water', 2), ink([[bl[0] + inset * 1.4, bl[1]], [(bl[0] + br[0]) / 2, bl[1] + 0.6], [br[0] - inset * 1.4, br[1]]], 1.5), thread([[bl[0] + inset * 1.5, hem - w * 1.6], [(bl[0] + br[0]) / 2, hem - w * 1.5], [br[0] - inset * 1.5, hem - w * 1.6]], { w, taper: 0 }), folds(Array.from({ length: 24 }, (_, i): P[] => { const q = bl[0] + inset * 1.7 + ((br[0] - bl[0] - inset * 3.4) * i) / 23; return [[q, hem], [q - 0.6, hem + 6 * k]]; }), 1.3),
      ...[palmBook(leafs), bamboo(slips), parchment(sheet), roll(scroll)].map((o) => `<g data-c="book">${o}</g>`)].join(''); };
  return {
    ref: 'Luke 1:1-4',
    wide: draw(-130, 520, 120, 289, [[22, 66], [368, 66], [386, 196], [4, 196]], [[18, 16], [356, 16]], 280, 26, [[41, 110, 98, 50], [152, 88, 66, 92], [230, 88, 50, 92], [292, 88, 54, 92]], 4.2, 1),
    tall: draw(-150, 600, 300, 689, [[22, 236], [428, 236], [446, 450], [4, 450]], [[22, 26], [402, 26]], 652, 50, [[44, 308, 118, 78], [176, 268, 78, 158], [266, 268, 58, 158], [336, 268, 66, 158]], 5.8, 1.5),
  };
};

// ---------- John 4:9 is all the lesson has to go on: a painter sits before a wall that is still empty and grinds his colours; the thread is the cord stretched over the plaster to draw a straight line ----------
const beforeTheWall = (): Opening => {
  const bowl = (x: number, y: number, s: number, cls: string) => { const put = (pts: P[]) => move(pts, x, y, s); return soft(put([[-15, -12], [15, -12], [9, 0], [-9, 0]]), 'paper', 1.7) + (cls === 'ink' ? blot(put(ring(0, -12, 15, 4.4, 14))) : soft(put(ring(0, -12, 15, 4.4, 14)), cls, 1.6)); };
  /** The joints of the bricks inside the part without plaster; its left edge runs from the first point up to the last but two. */
  const bricks = (o: P[]): P[][] => { const right = o[o.length - 1][0]; const edge = (v: number) => { for (let i = 1; i < o.length - 2; i++) { const [a, b] = [o[i - 1], o[i]]; if (v <= a[1] && v >= b[1]) return a[0] + ((b[0] - a[0]) * (a[1] - v)) / (a[1] - b[1]); } return o[0][0]; }; const top = o[o.length - 2][1]; const high = (o[0][1] - top) / 9; return Array.from({ length: 9 }, (_, i) => { const v = top + (i + 1) * high; const x = edge(v - 1) + 3; const each = high * 2; return [...(i < 8 ? [[[x, v], [right - 3, v]] as P[]] : []), ...Array.from({ length: 8 }, (_, k) => right - each * (k + (i % 2 ? 0.5 : 1))).filter((q) => q > edge(v - high / 2) + 5).map((q): P[] => [[q, v - high + 1], [q, v - 1]])]; }).flat(); };
  const draw = (L: number, R: number, floor: number, bottom: number, panel: [number, number, number, number], rough: P[], pegs: [P, P], ladder: [P, P, number], painter: At, bowls: string, pane: string, w: number) => { const [x, y, a, b] = panel; const v = on(painter); const s = painter[2] / 24; const [[p0, p1], [q0, q1], gap] = ladder; const [m, n] = pegs;
    return [flat('deep', L, R, -140, floor + 4), pane, slab(box(x, y, a, b), 'paper', 2.2), solid(rough, 'glow', 1.6), strokes(bricks(rough), 1.3), slab(box(L, floor + 3, R - L, (floor - y) * 0.86), 'ochre', 1.8), strokes(Array.from({ length: 14 }, (_, i): P[] => { const q = L + ((i + 0.5) * (R - L)) / 14; return [[q, floor - (floor - y) * 0.7], [q + 8, floor - (floor - y) * 0.4], [q + 2, floor - 5]]; }), 1.2), far('glow', [[L, floor], [(L + R) / 2, floor + 1], [R, floor]], bottom),
      thread([m, [(m[0] + n[0]) / 2, (m[1] + n[1]) / 2 + 1.6], n], { w, taper: 0 }), ...[m, n].map(([c, d]) => blot(ring(c, d, w * 1.1, w * 1.1, 8)) + thread([[c, d], [c + 3, d + w * 4], [c + 1, d + w * 7]], { w: w * 0.8, taper: 0.2 })),
      ...Array.from({ length: 7 }, (_, i) => { const u = (i + 0.7) / 7.4; const [c, d] = [p0 + (q0 - p0) * u, p1 + (q1 - p1) * u]; return line([[c, d], [c + gap, d]], w * 1.1); }), line([[p0, p1], [q0, q1]], w * 1.5), line([[p0 + gap, p1], [q0 + gap, q1]], w * 1.5),
      bowls, slab(v([[-5.4, 0], [-5, -6], [3.6, -6], [4, 0]]), 'shade', 1.9), sits(painter, 1, 'deeper'), wound(painter, 'paper', 0.7), soft(move([[-20, -16], [20, -16], [13, 0], [-13, 0]], ...v([[12.4, -7.2]])[0], s / 7.4), 'paper', 1.9), soft(ring(...v([[12.4, -9.3]])[0], 2.7 * s, 0.8 * s, 14), 'ochre', 1.6), line(v([[11.6, -9], [9.8, -14.6]]), 0.9 * s), reach(painter, 1, [[1.6, -14.6], [5.4, -11.8], [9.9, -13.8]], 2.2), reach(painter, 1, [[0.2, -13.8], [4.4, -9], [9.8, -8.6]], 2.2)].join(''); };
  return {
    ref: 'John 4:9',
    wide: draw(-130, 520, 226, 289, [96, 172, 250, 142], [[250, 171], [246, 140], [262, 118], [256, 84], [274, 62], [282, 31], [345, 31], [345, 171]], [[112, 66], [238, 66]], [[300, 262], [330, 24], 34], [86, 268, 160], bowl(204, 274, 1, 'deeper') + bowl(240, 268, 1, 'ink') + bowl(274, 276, 1, 'glow'), slab(box(20, 96, 40, 48), 'day', 1.9), 3.8),
    tall: draw(-150, 600, 520, 689, [110, 420, 310, 300], [[292, 419], [286, 350], [310, 296], [300, 226], [326, 180], [336, 121], [419, 121], [419, 419]], [[128, 196], [286, 196]], [[330, 612], [366, 90], 54], [108, 636, 268], bowl(264, 664, 1.6, 'deeper') + bowl(318, 650, 1.6, 'ink') + bowl(376, 664, 1.6, 'glow'), slab(box(20, 262, 60, 84), 'day', 2), 5.4),
  };
};

// ---------- Galatians 1: in a village in Judea two travellers tell what they have heard about Paul, whom nobody here has ever seen; the thread is the wool that a woman spins, and her spindle has stopped ----------
const theyHeard = (): Opening => {
  const draw = (L: number, R: number, light: At, hills: P[], ground: P[], bottom: number, homes: string, tells: At, second: At, spins: At, old: At, child: At, more: string, w: number) => { const u = on(spins, -1); const s = spins[2] / 24; const h = u([[6.4, -17.4]])[0]; const end: P = [h[0] + 0.6 * s, h[1] + 11.4 * s]; const low = (pts: P[]) => move(pts, end[0], end[1], s);
    return [flat('glow', L, R, -140, ground[0][1] + 6), sun(...light), far('deep', hills, bottom), homes, far('ochre', ground, bottom), more,
      slab(on(old, -1)([[-6, 0], [-5.8, -6.4], [4.2, -6.4], [4.6, 0]]), 'shade', 1.9), sits(old, -1, 'glow'), soft(on(old, -1)([[-0.8, -18.8], [1.4, -18.6], [3.5, -20.4], [4.1, -18], [3.5, -15.4], [2, -14.4], [0.3, -16.2]]), 'shade', 1.4), arm(...old, [[-9.4, 0.4], [-8.8, -14]], 1.5), reach(old, -1, [[1.4, -14.6], [4, -10.6], [8.4, -12]], 2),
      stands(child, 'water', -0.3), sleeve(child, 1, [[-2.8, -14], [-4, -9.6], [-3.4, -7]]), sleeve(child, 1, [[2.8, -14], [4.2, -9.6], [3.8, -7]]),
      stands(spins, 'deeper', -0.3), scarf(spins[0] - 0.16 * s, spins[1] - 20.6 * s, spins[2], 'deep', 1),
      // The yarn goes from her raised hand down to the spindle, and there is yarn on the spindle too.
      sleeve(spins, -1, [[-0.6, -14.2], [0.4, -10], [2.4, -10.6]], 2.1), thread([h, [h[0] + 0.3 * s, h[1] + 6 * s], end], { w: w * 0.8, taper: 0 }), reach(spins, -1, [[2.8, -14.4], [5.4, -13.6], [6.4, -17.4]], 2.1), line(low([[0, -1.6], [0, 7]]), 0.6 * s), shape('thread', low([[0, -0.6], [0.8, 0.7], [1.1, 2.2], [0.8, 3.7], [0, 4.4], [-0.8, 3.7], [-1.1, 2.2], [-0.8, 0.7]])), folds([0.8, 1.9, 3].map((q) => low([[-0.8, q], [0.8, q + 0.5]])), 1.3), soft(low([[-1.9, 4.6], [1.9, 4.6], [1.9, 5.5], [-1.9, 5.5]]), 'glow', 1.6),
      stands(second, 'shade', 0.3), cap(second, 'deeper', 0.5), soft(on(second)([[-3.4, -15.4], [-5.6, -15], [-6.3, -11.6], [-5.5, -8.6], [-3.8, -8.8]]), 'glow', 1.8), ink(on(second)([[2.6, -16.6], [-0.6, -13.6], [-3.8, -11.4]]), 1.8), arm(...second, [[-5, 0.6], [-4.6, -13]], 1.4), reach(second, 1, [[-2.8, -14.4], [-4.4, -11.6], [-4.7, -9]], 2.1),
      stands(tells, 'ochre', 0.3), reach(tells, 1, [[-2.8, -14.4], [-4, -10.6], [-1, -9.4]], 2.1), palm(tells, 1, [[2.6, -14.8], [5, -11.4], [8.4, -12.8]], [[8, -11.6], [10.2, -12.4], [12.6, -13], [12.5, -14.2], [10.2, -14.4], [9.2, -15.8], [8.4, -15.2], [7.8, -13.4]])].join(''); };
  return {
    ref: 'Galatians 1:22-23',
    wide: draw(-130, 520, [40, 86, 22], [[-130, 120], [-20, 104], [80, 118], [190, 90], [300, 104], [520, 84]], [[-130, 206], [60, 200], [240, 206], [520, 198]], 289, house(214, 206, 116, 104, 'paper') + slab(box(238, 206, 30, 60), 'night', 1.9) + pane(292, 158, 20) + house(330, 208, 110, 84, 'shade') + pane(356, 168, 18), [88, 270, 146], [44, 262, 142], [228, 264, 144], [360, 270, 144], [276, 268, 86], tufts([[20, 214], [140, 282], [150, 214]], 1), 4),
    tall: draw(-150, 600, [70, 210, 38], [[-150, 330], [-20, 300], [90, 322], [220, 270], [340, 296], [600, 250]], [[-150, 476], [60, 466], [240, 476], [600, 460]], 689, house(196, 476, 156, 184, 'paper') + slab(box(226, 476, 44, 104), 'night', 1.9) + pane(302, 380, 28) + house(352, 480, 150, 146, 'shade') + pane(384, 400, 26), [92, 640, 214], [54, 590, 206], [276, 560, 206], [374, 650, 222], [176, 666, 126], pot(424, 540, 1, 'glow') + tufts([[30, 520], [210, 668], [140, 520]], 1.7), 5.8),
  };
};

const DRAWN: Record<string, () => Opening> = {
  'seeking/09-did-jesus-rise': theEleven,
  'seeking/29-was-the-resurrection-borrowed': outOnTheRoad,
  'seeking/42-the-virgin-birth': byTheChannel,
  'seeking/51-isaiah-53': besideHim,
  'seeking/45-did-early-christians-worship-jesus': beforeDawn,
  'seeking/22-who-did-jesus-say-he-was': inThePorch,
  'seeking/35-other-gospels': inTheSand,
  'seeking/40-did-constantine-choose-the-bible': twoLetters,
  'seeking/20-the-bible-and-other-ancient-books': onOneCloth,
  'seeking/49-what-did-jesus-look-like': beforeTheWall,
  'seeking/55-did-paul-invent-christianity': theyHeard,
};
/** The pictures of the unit "history", second part, by lesson id. */
export const HISTORY_TOO = slimmed(DRAWN);

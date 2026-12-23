// The opening pictures for Acts 9-15: Peter in prison, Paul, Barnabas and the first journey, and the meeting
// in Jerusalem. The rules are at the top of openings.ts.
import { curve, dot, type P } from './pen.ts';
import { arm, blot, box, edges, field, floorLine, head, ink, move, person, ring, shape, slab, strokes, thread, town, tufts, type Opening } from './openings-kit.ts';
import { bars, blocks, land, people, robed, salt, type Who } from './openings11.ts';

/** Someone who sits on a block, in a robe with a colour, and faces right (dir 1) or left. */
const sitter = (x: number, y: number, h: number, dir: 1 | -1, cls: string, veil = false) => {
  const s = h / 24; const put = (pts: P[]) => move(pts, x, y, dir * s, s); const q = Math.sqrt(s);
  const o = put([[-5.6, -6], [-5.4, -13.6], [-2.8, -18.6], [1, -18.6], [3.4, -14], [4.4, -10.4], [9.2, -9.4], [10.4, 0], [5.6, 0.2], [5, -5]]);
  return blocks([[put([[-8, 0], [-8, -7], [6, -7], [6, 0]]), 'ochre']], 1.4 * q) + (cls === 'ink' ? blot(o) : shape('wash paper', o, true, 6) + shape(`wash ${cls}`, o, true, 6) + ink(o, { w: 1.3 * q, closed: true, step: 9 }))
    + (veil ? blot(put([[-4.4, -13], [-4, -21], [-0.6, -25.4], [3, -22.4], [3.2, -18.4], [0, -16]]), true, 4) : head(...put([[-0.6, -21.6]])[0], 3 * s)) + ink(put([[0.4, -15.4], [3, -11.6], [7, -11]]), { w: 1.6 * q, step: 5 });
};

// ---------- Acts 12: at night the line goes from the house where they pray to a gate of iron that is shut ----------
const nightPrayer = (): Opening => {
  const draw = (top: number, L: number, R: number, ground: number, bottom: number, sky: Who[], moonAt: Who, prison: [number, number], arch: [number, number, number], bay: [number, number], house: [number, number, number], open: [number, number, number], roofs: [number, number, number][], inside: Who[], path: P[], k: number, w: number) => {
    const [px, pt] = prison; const [ax, bx, at] = arch; const [hx, ht, hr] = house; const [ox, oy, or] = open; const mid = (ax + bx) / 2; const r = (bx - ax) / 2;
    const gate: P[] = [[ax, ground], [ax, at + r], ...Array.from({ length: 7 }, (_, i): P => { const a = Math.PI + ((i + 1) / 8) * Math.PI; return [mid + Math.cos(a) * r, at + r + Math.sin(a) * r]; }), [bx, at + r], [bx, ground]];
    const lid = (x: number) => at + r - Math.sqrt(Math.max(0, r * r - (x - mid) ** 2));
    const [n, m] = bay; const cols = Array.from({ length: n }, (_, i) => ax + ((bx - ax) * (i + 1)) / (n + 1)); const rowsY = Array.from({ length: m }, (_, i) => ground - ((ground - at - r * 0.5) * (i + 0.6)) / m);
    return [shape('wash night', [[L, top], [R, top], [R, ground], [L, ground]], false), salt(sky.map(([x, y, q]) => dot(x, y, q, 'wash paper')).join('') + shape('wash paper', ring(moonAt[0], moonAt[1], moonAt[2], moonAt[2]))), blocks(roofs.map(([x, a, b]): [P[], string] => [[[x, ground], [x, ground - b], [x + a, ground - b], [x + a, ground]], 'deeper']), 1.4),
      field('deeper', [[L, ground], [R, ground]], bottom, 5), floorLine(ground), slab([[L, ground], [L, pt], [px, pt], [px, ground]], 'shade', 2), bars([0.2, 0.4, 0.6, 0.8].flatMap((t, i): [P, P][] => { const y = pt + (ground - pt) * t; const h = (ground - pt) * 0.2; const cut = y > at - 8 * k; const seams = [0, 1, 2, 3, 4].map((j) => px - (18 + j * 46 + (i % 2) * 22) * k).filter((x) => x > L && !(y + h > at - 8 * k && x > ax - 10 * k && x < bx + 10 * k)); return [...(cut ? [[[L, y], [ax - 6 * k, y]], [[bx + 6 * k, y], [px, y]]] as [P, P][] : [[[L, y], [px, y]]] as [P, P][]), ...seams.map((x): [P, P] => [[x, y], [x, y + h]])]; }), 1),
      shape('wash paper', gate, false), shape('wash night', gate, false), ink(gate, { w: 3 * Math.sqrt(k), step: 9 }), bars([...cols.map((x): [P, P] => [[x, lid(x)], [x, ground]]), ...rowsY.map((y): [P, P] => [[ax, y], [bx, y]])], 3.4 * Math.sqrt(k)), bars([[[mid, at], [mid, ground]]], 5 * Math.sqrt(k)),
      slab([[hx, ground], [hx, ht], [hr, ht], [hr, ground]], 'glow', 1.9), slab([[hx - 7 * k, ht], [hx - 7 * k, ht - 10 * k], [hr, ht - 10 * k], [hr, ht]], 'ochre', 1.9), salt(shape('wash paper', [[ox, ground], [ox, oy], [or, oy], [or, ground]], false)), bars([[[ox, ground], [ox, oy]], [[ox, oy], [or, oy]], [[or, oy], [or, ground]]], 2),
      salt(inside.map((m, i) => robed(...m, ['deeper', 'shade', 'shade', 'ochre', 'water'][i], i === 3)).join('')), salt(shape('wash paper', [[ox, ground + 1], [or, ground + 1], [or - 14 * k, ground + 26 * k], [ox - 44 * k, ground + 26 * k]], false)), thread(path, { w, taper: 0.12, step: 5 })].join('');
  };
  return {
    ref: 'Acts 12:5, 10, 12',
    wide: draw(-60, -130, 520, 240, 289, [[190, 22, 1.4], [226, 50, 1], [262, 20, 1.2], [306, 40, 1.4], [340, 14, 1], [376, 58, 1.2], [420, 30, 1.2]], [204, 62, 10], [160, 26], [44, 128, 92], [5, 5], [236, 128, 520], [262, 158, 374], [[160, 40, 60], [200, 36, 78]], [[302, 234, 70], [335, 234, 68], [284, 238, 60], [318, 239, 58], [352, 238, 60]], [[318, 244], [300, 262], [252, 270], [200, 264], [160, 268], [120, 262], [92, 250], [87, 243]], 1, 3.8),
    tall: draw(-150, -150, 600, 560, 689, [[230, 50, 2.2], [286, 120, 1.7], [340, 40, 2], [396, 90, 2.2], [430, 170, 1.7], [250, 190, 1.8], [360, 210, 1.7], [310, 262, 1.6]], [350, 156, 20], [192, 150], [36, 150, 316], [5, 6], [254, 372, 600], [280, 414, 428], [[192, 34, 120], [226, 28, 160]], [[330, 553, 138], [378, 553, 134], [305, 558, 112], [354, 559, 106], [402, 558, 112]], [[356, 566], [330, 606], [270, 628], [200, 612], [150, 622], [110, 600], [93, 566]], 1.55, 5.4),
  };
};

// ---------- Paul: he comes along a line as straight as a ruler, a light falls on the road, and from there the line goes to many cities ----------
const theTurn = (): Opening => {
  const draw = (top: number, L: number, R: number, bottom: number, slopes: [string, P[]][], beam: P[], ground: P[], sea: P[], cities: Who[], walkers: Who[], path: P[], after: P[], grass: [number, number][], k: number, w: number) => [
    shape('wash deep', [[L, top], [R, top], [R, slopes[0][1][0][1] + 40 * k], [L, slopes[0][1][0][1] + 40 * k]], false), land(slopes, bottom), shape('wash water', sea), ink(sea, { w: 1.4, closed: true, step: 9 }), salt(shape('wash paper', [...beam, ...curve(ground, false, 9)], false)), tufts(grass, k),
    ...cities.map(([x, y, s]) => town(x, y, s)), thread(path.flatMap(([x, y]): P[] => [[x, y], [x + 0.01, y]]), { w, taper: 0.05, step: 9 }), thread(after, { w, taper: 0.12, step: 5 }), ...walkers.map(([x, y, h], i) => person(x, y, h, 0.8) + arm(x, y, h, [[2.4, -14.6], [4.8, -11.4], [i ? 6.4 : 7.4, i ? -9.6 : -13]], 1.8))].join('');
  return {
    ref: 'Acts 9:3; Romans 15:19',
    wide: draw(-60, -130, 520, 289, [['shade', [[-130, 108], [0, 100], [120, 92], [260, 104], [390, 90], [520, 102]]], ['glow', [[-130, 142], [0, 146], [130, 138], [270, 134], [400, 124], [520, 134]]], ['ochre', [[-130, 206], [0, 202], [150, 206], [300, 188], [400, 182], [520, 188]]]], [[186, -60], [232, -60]], [[254, 246], [216, 258], [168, 254], [130, 244]], [[330, 112], [362, 104], [420, 104], [520, 112], [520, 130], [420, 124], [360, 128]], [[304, 180, 0.72], [346, 152, 0.5], [272, 131, 0.42], [312, 106, 0.36], [374, 98, 0.32]], [[74, 244, 74], [36, 236, 58], [10, 240, 56]], [[-130, 250], [192, 248]], [[192, 248], [226, 244], [236, 226], [216, 212], [204, 226], [222, 242], [258, 226], [286, 204], [304, 184], [330, 172], [352, 156], [330, 142], [290, 140], [274, 132], [288, 120], [314, 108], [344, 100], [376, 98]], [[100, 272], [300, 262], [350, 230], [30, 270]], 1, 3.8),
    tall: draw(-150, -150, 600, 689, [['shade', [[-150, 236], [0, 222], [140, 206], [300, 230], [450, 202], [600, 224]]], ['glow', [[-150, 312], [0, 320], [150, 302], [310, 296], [450, 280], [600, 296]]], ['ochre', [[-150, 452], [0, 444], [170, 452], [340, 418], [450, 406], [600, 416]]]], [[214, -150], [282, -150]], [[312, 584], [258, 606], [186, 600], [128, 580]], [[376, 252], [410, 238], [470, 236], [600, 248], [600, 290], [470, 278], [410, 278]], [[358, 408, 1.15], [402, 350, 0.85], [330, 294, 0.75], [350, 224, 0.66], [420, 206, 0.6]], [[84, 590, 146], [28, 574, 116]], [[-150, 600], [214, 596]], [[214, 596], [264, 590], [282, 556], [252, 530], [232, 554], [258, 586], [310, 556], [340, 480], [358, 414], [392, 390], [408, 356], [380, 330], [342, 314], [330, 294], [342, 266], [334, 240], [352, 224], [388, 222], [422, 206]], [[60, 650], [360, 620], [400, 520], [160, 646]], 1.55, 5.4),
  };
};

// ---------- Barnabas: the others look on from the house; he has come out, and the line goes round the two of them together ----------
const beside = (): Opening => {
  const draw = (hills: P[], L: number, R: number, ground: number, bottom: number, house: [number, number, number], windows: [number, number, number, number][], door: [number, number, number, number], looks: Who[], two: [Who, Who], path: P[], grass: [number, number][], k: number, w: number) => {
    const [hx, ht, hr] = house; const [dx, dt, da, da2] = door; const [him, saul] = two;
    return [ink(hills, 1.5), field('ochre', [[L, ground], [R, ground]], bottom, 5), floorLine(ground), slab([[hx, ground], [hx, ht], [hr, ht], [hr, ground]], 'glow', 1.9), slab([[hx, ht], [hx, ht - 11 * k], [hr + 8 * k, ht - 11 * k], [hr + 8 * k, ht]], 'ochre', 1.9),
      ...windows.map(([x, y, a, b], i) => { const o = box(x, y, a, b); return slab(o, 'deeper', 1.7) + looks.filter(([n]) => n === i).map(([, u, h]) => { const cx = x + a * u; const s = h / 24; const top = y - 13 * s; return shape('ink', [[cx - 4 * s, y - 0.6], [cx - 3.2 * s, top + 6 * s], [cx, top + 3.6 * s], [cx + 3.2 * s, top + 6 * s], [cx + 4 * s, y - 0.6]], false) + head(cx, top + 0.6 * s, 3 * s); }).join('') + slab([[x - 4 * k, y], [x + a + 4 * k, y], [x + a + 4 * k, y + 5 * k], [x - 4 * k, y + 5 * k]], 'ochre', 1.5); }),
      slab([[dx, ground], [dx, dt], [dx + da, dt], [dx + da, ground]], 'deeper', 1.9), slab([[dx + da, ground], [dx + da, dt], [dx + da + da2, dt + 8 * k], [dx + da + da2, ground + 10 * k]], 'ochre', 1.8), tufts(grass, k), thread(path, { w, taper: 0.12, step: 5 }), person(...him, 0.4), arm(...him, [[-2.4, -14.4], [-4.8, -11], [-4.6, -7.6]], 1.8), robed(...saul, 'shade'), arm(...him, [[2.2, -15], [6, -14], [9, -14.6]], 2)].join('');
  };
  return {
    ref: 'Acts 9:26-27; 11:24',
    wide: draw([[-130, 90], [-20, 68], [90, 84], [200, 62], [290, 80], [400, 58], [520, 76]], -130, 520, 212, 289, [-130, 58, 236], [[14, 128, 48, 36], [84, 128, 48, 36], [22, 186, 44, 34]], [150, 128, 34, 16], [[0, 0.3, 40], [0, 0.72, 36], [1, 0.5, 42], [2, 0.32, 38], [2, 0.74, 36]], [[284, 258, 104], [330, 260, 102]], [[166, 208], [168, 228], [196, 240], [236, 244], [258, 256], [290, 270], [330, 272], [362, 262], [356, 248], [320, 242], [276, 246], [254, 254]], [[60, 250], [120, 266], [374, 226], [214, 276]], 1, 3.8),
    tall: draw([[-150, 220], [-20, 180], [90, 212], [220, 166], [340, 202], [450, 160], [600, 192]], -150, 600, 480, 689, [-150, 146, 286], [[28, 262, 92, 70], [152, 262, 92, 70], [36, 420, 88, 70]], [176, 326, 56, 26], [[0, 0.3, 76], [0, 0.72, 70], [1, 0.5, 80], [2, 0.32, 74], [2, 0.74, 70]], [[286, 618, 200], [374, 622, 196]], [[204, 474], [206, 510], [180, 548], [190, 590], [230, 622], [290, 644], [370, 650], [430, 632], [424, 604], [360, 592], [270, 592], [214, 606]], [[60, 540], [100, 640], [420, 520], [40, 620]], 1.6, 5.4),
  };
};

// ---------- Acts 13: seen from above, the line comes from the city to the harbour and is now on the sea, and the island is ahead ----------
const setOut = (): Opening => {
  const draw = (top: number, L: number, R: number, bottom: number, far: P[], shore: P[], island: P[], ridge: P[][], towns: Who[], city: Who, piers: P[][], ship: Who, stay: Who[], path: P[], waves: [number, number, number][], grass: [number, number][], k: number, w: number) => {
    const [x, y, s] = ship; const put = (pts: P[]) => move(pts, x, y, s); const q = Math.sqrt(s);
    const hull = put([[-46, -16], [-34, 6], [28, 6], [46, -20], [30, -10], [-30, -8]]); const sail = put([[-22, -66], [22, -68], [28, -50], [24, -26], [2, -20], [-20, -26], [-28, -46]]);
    return [field('water', [[L, top], [R, top]], bottom, 5), shape('wash paper', [...curve(far, false, 10), [R, top], [L, top]], false), shape('wash shade', [...curve(far, false, 10), [R, top], [L, top]], false), ink(far, 1.6), strokes(waves.map(([a, b, c]): P[] => [[a - 12 * c, b], [a - 4 * c, b - 3 * c], [a + 4 * c, b], [a + 12 * c, b - 2 * c]]), 1.3),
      shape('wash paper', island), shape('wash ochre', island), ink(island, { w: 1.8 * Math.sqrt(k), closed: true, step: 7 }), ...ridge.map((r) => ink(r, { w: 1.6, step: 7 })), ...towns.map(([a, b, c]) => town(a, b, c)),
      shape('wash paper', [...curve(shore, false, 9), [R, bottom - 8]], false), field('glow', [...shore].reverse(), bottom + 1, 5), ink(shore, 1.8), ...piers.map((o) => slab(o, 'shade', 1.7)), tufts(grass, k), town(...city),
      thread(path, { w, taper: 0.12, step: 5 }), bars([[put([[0, 0]])[0], put([[0, -76]])[0]]], 2.6 * q), shape('wash paper', sail), shape('wash glow', sail), ink(sail, { w: 1.7 * q, closed: true, step: 6 }), ...[-22, -8, 16].map((d) => person(x + d * s, y - 6 * s, 27 * s, 0.2)), shape('wash paper', hull), shape('wash ochre', hull), ink(hull, { w: 1.9 * q, closed: true, step: 6 }), ...stay.map((m, i) => (i === 1 ? person(...m, -0.4) : robed(...m, i ? 'shade' : 'water'))), ...stay.map(([a, b, h], i) => arm(a, b, h, i % 2 ? [[-2.4, -14.6], [-5.6, -17], [-7, -22]] : [[-2.4, -14.6], [-6, -15], [-8.6, -18.6]], 1.8))].join('');
  };
  return {
    ref: 'Acts 13:3-5',
    wide: draw(-60, -130, 520, 289, [[-130, 42], [-20, 48], [70, 38], [170, 46], [270, 34], [360, 40], [440, 28], [520, 30]], [[520, 92], [430, 96], [382, 112], [352, 138], [336, 166], [306, 186], [288, 216], [262, 244], [244, 283]], [[14, 150], [30, 126], [62, 118], [96, 108], [128, 110], [164, 90], [170, 96], [142, 120], [142, 138], [110, 156], [70, 166], [34, 168]], [[[50, 142], [62, 130], [74, 142]], [[70, 146], [86, 128], [102, 146]], [[98, 138], [110, 126], [122, 136]]], [[130, 126, 0.36], [36, 154, 0.36]], [364, 190, 0.9], [[[300, 196], [262, 182], [266, 175], [306, 188]], [[284, 226], [244, 214], [247, 206], [289, 218]]], [198, 212, 0.86], [[318, 262, 52], [344, 270, 54], [370, 262, 51]], [[362, 192], [342, 198], [322, 194], [304, 200], [282, 196], [258, 198], [238, 207], [226, 214]], [[60, 210, 1], [110, 240, 1], [40, 260, 1], [230, 120, 1], [270, 90, 1], [200, 160, 1], [20, 80, 1], [160, 268, 1], [120, 190, 1], [300, 140, 1]], [[380, 150], [300, 276], [352, 236]], 1, 3.8),
    tall: draw(-150, -150, 600, 689, [[-150, 100], [-20, 112], [90, 92], [210, 108], [320, 84], [430, 96], [520, 74], [600, 78]], [[600, 300], [480, 306], [420, 330], [388, 380], [376, 430], [330, 470], [300, 530], [250, 580], [214, 680]], [[24, 300], [44, 262], [92, 246], [142, 228], [190, 230], [252, 190], [262, 200], [216, 244], [214, 276], [164, 304], [104, 322], [50, 324]], [[[78, 284], [96, 264], [116, 284]], [[108, 290], [132, 260], [158, 290]], [[152, 276], [172, 254], [190, 272]]], [[196, 256, 0.6], [62, 306, 0.6]], [404, 486, 1.25], [[[322, 494], [252, 464], [258, 452], [334, 480]], [[292, 552], [222, 524], [228, 510], [302, 538]]], [138, 482, 1.42], [[306, 634, 100], [352, 650, 104], [398, 636, 98]], [[398, 488], [366, 504], [338, 498], [310, 514], [282, 504], [240, 490], [210, 492], [184, 486]], [[60, 400, 1.6], [330, 200, 1.6], [320, 300, 1.6], [60, 180, 1.6], [240, 380, 1.6], [90, 560, 1.6], [160, 630, 1.6], [40, 640, 1.6], [280, 410, 1.5]], [[420, 420], [270, 660], [360, 600]], 1.55, 5.4),
  };
};

// ---------- Acts 14: a crowd comes with oxen, and the line is their garland, held out to two men who do not want it ----------
const garland = (): Opening => {
  const ox = ([x, y, s]: Who, cls: string) => { const put = (pts: P[]) => move(pts, x, y, s); const q = Math.sqrt(s); const o = put([[-50, -40], [-44, -56], [-14, -58], [12, -64], [28, -62], [38, -68], [52, -68], [60, -58], [68, -46], [64, -39], [54, -42], [46, -38], [40, -26], [32, -22], [-24, -22], [-40, -24], [-48, -30]]);
    const leg = (a: number, d: number): P[] => put([[a - 5, -30], [a - 3.6 + d, -10], [a - 5 + d, 0], [a + 3.4 + d, 0], [a + 3.6 + d, -11], [a + 6, -30]]);
    return [leg(-28, 3), leg(22, 4), leg(-38, -1), leg(32, 1)].map((l) => shape('wash paper', l, false) + shape(`wash ${cls}`, l, false) + bars([[l[0], l[1]], [l[1], l[2]], [l[2], l[3]], [l[3], l[4]], [l[4], l[5]]], 1.4 * q)).join('') + shape('wash paper', o) + shape(`wash ${cls}`, o) + ink(o, { w: 1.9 * q, closed: true, step: 6 }) + ink(put([[42, -67], [38, -76], [44, -85]]), { w: 2.8 * q, taper: 0.7 }) + ink(put([[51, -67], [55, -76], [62, -81]]), { w: 2.8 * q, taper: 0.7 }) + ink(put([[38, -64], [30, -66], [28, -60]]), { w: 2 * q }) + dot(...put([[54, -58]])[0], 1.6 * s) + ink(put([[-49, -44], [-56, -34], [-54, -16]]), { w: 1.8 * q }) + strokes([put([[-55, -18], [-58, -10]]), put([[-54, -18], [-52, -10]])], 1.5 * q); };
  const draw = (hills: P[], ground: number, L: number, R: number, bottom: number, temple: Who, crowd: Who[], oxen: [Who, Who], priest: Who, two: [Who, Who], path: P[], leaves: number, k: number, w: number) => {
    const [tx, ty, ts] = temple; const t = (pts: P[]) => move(pts, tx, ty, ts); const line = curve(path, false, 4);
    const sprigs = Array.from({ length: leaves }, (_, i): P[] => { const j = Math.floor(((i + 0.6) / leaves) * (line.length - 2)); const [p, q] = [line[j], line[j + 1]]; const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; const d = i % 2 ? 1 : -1; const [u, v] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; return [p, [p[0] + (u * 3 - v * d * 5) * k, p[1] + (v * 3 + u * d * 5) * k], [p[0] + (u * 7 - v * d * 6) * k, p[1] + (v * 7 + u * d * 6) * k]]; });
    return [ink(hills, 1.5), field('ochre', [[L, ground], [R, ground]], bottom, 5), floorLine(ground), slab(t([[-52, 0], [-52, -7], [52, -7], [52, 0]]), 'paper', 1.6), ...[-42, -21, 0, 21, 42].map((a) => slab(t([[a - 4, -7], [a - 3.4, -58], [a + 3.4, -58], [a + 4, -7]]), 'paper', 1.4)), slab(t([[-50, -58], [-50, -66], [50, -66], [50, -58]]), 'shade', 1.6), slab(t([[-54, -66], [0, -88], [54, -66]]), 'glow', 1.7),
      people(crowd), ox(oxen[0], 'shade'), ox(oxen[1], 'glow'), robed(...priest, 'paper'), arm(...priest, [[2.4, -14.6], [5.4, -15.6], [7.6, -18.4]], 1.9), strokes(sprigs, 1.9 * Math.sqrt(k)), thread(path, { w, taper: 0.1, step: 5 }),
      ...two.map((m, i) => person(...m, 0.8) + arm(...m, [[-2.4, -14.8], [-5.6, -14], [-7, -18.6]], 2) + arm(...m, i ? [[2.4, -14.6], [5, -12], [5, -8.4]] : [[-1.6, -13.6], [-5.4, -11], [-8, -14]], 1.9))].join('');
  };
  return {
    ref: 'Acts 14:11-15',
    wide: draw([[-130, 96], [-20, 72], [90, 90], [200, 66], [310, 86], [420, 64], [520, 82]], 190, -130, 520, 289, [62, 190, 1.1], [[14, 226, 66], [40, 218, 62], [66, 224, 66], [92, 218, 62]], [[150, 230, 0.8], [92, 268, 1]], [226, 240, 82], [[318, 256, 102], [361, 262, 100]], [[14, 196], [40, 204], [66, 197], [92, 198], [114, 203], [122, 236], [138, 238], [142, 214], [152, 192], [168, 180], [177, 204], [190, 208], [196, 190], [214, 196], [236, 192], [250, 182], [256, 172], [256, 162], [266, 155], [278, 158], [283, 169], [277, 180], [265, 182], [256, 176]], 15, 1, 3.8),
    tall: draw([[-150, 210], [-20, 170], [90, 202], [220, 152], [340, 190], [450, 150], [600, 180]], 430, -150, 600, 689, [120, 430, 2], [[24, 490, 122], [70, 476, 116], [116, 488, 122]], [[140, 530, 1.22], [92, 642, 1.45]], [254, 572, 152], [[346, 624, 174], [410, 644, 170]], [[24, 436], [70, 446], [116, 434], [150, 446], [170, 450], [180, 484], [196, 488], [202, 462], [196, 500], [160, 536], [128, 550], [136, 594], [156, 602], [166, 570], [204, 536], [244, 492], [276, 474], [294, 456], [298, 436], [290, 414], [302, 392], [326, 390], [338, 410], [328, 432], [306, 436], [294, 424]], 18, 1.6, 5.4),
  };
};

// ---------- Acts 15: two benches face each other, and the line goes from one side to the other until it lies on one sheet ----------
const oneRoom = (): Opening => {
  const cloth: [string, boolean][] = [['water', false], ['ink', true], ['shade', false], ['ink', false]]; const other: [string, boolean][] = [['ink', false], ['ochre', false], ['ink', true], ['water', false]];
  const draw = (top: number, L: number, R: number, floor: number, bottom: number, beams: P[][], window: [number, number, number, number], rug: P[], left: Who[], right: Who[], table: [P[], P[]], sheet: P[], end: P[], w: number) => {
    const hand = ([x, y, h]: Who, d: 1 | -1): P => [x + (d * 7.4 * h) / 24, y - (10.6 * h) / 24];
    const lace: P[] = left.flatMap((p, i) => (i % 2 ? [hand(right[i], -1), hand(p, 1)] : [hand(p, 1), hand(right[i], -1)]));
    return [shape('wash glow', [[L, top], [R, top], [R, floor], [L, floor]], false), ...beams.map((b) => slab(b, 'ochre', 1.7)), slab(box(...window), 'water', 1.9), field('shade', [[L, floor], [R, floor]], bottom, 5), floorLine(floor), shape('wash paper', rug, false), edges(rug, 1.5),
      ...left.map((p, i) => sitter(...p, 1, ...cloth[i]) + sitter(...right[i], -1, ...other[i])), slab(table[1], 'ochre', 1.8), slab(table[0], 'ochre', 1.8), shape('wash paper', sheet, false), edges(sheet, 1.5), thread([...lace, ...end], { w, taper: 0.12, step: 5 })].join('');
  };
  return {
    ref: 'Acts 15:6-7, 12, 22',
    wide: draw(-60, -130, 520, 150, 289, [[[-130, 18], [-130, 6], [520, 6], [520, 18]]], [172, 96, 46, 40], [[158, 160], [232, 160], [288, 283], [102, 283]], [[142, 170, 56], [118, 194, 68], [86, 226, 84], [42, 272, 106]], [[248, 170, 56], [272, 194, 68], [304, 226, 84], [348, 272, 106]], [[[150, 246], [240, 246], [250, 260], [140, 260]], [[140, 260], [250, 260], [250, 274], [140, 274]]], [[172, 248], [218, 248], [222, 257], [168, 257]], [[116, 246], [170, 253], [216, 251]], 3.4),
    tall: draw(-150, -150, 600, 330, 689, [[[-150, 60], [-150, 40], [600, 40], [600, 60]]], [188, 226, 74, 80], [[182, 350], [268, 350], [344, 676], [106, 676]], [[152, 380, 94], [128, 446, 114], [94, 526, 138], [48, 632, 170]], [[298, 380, 94], [322, 446, 114], [356, 526, 138], [402, 632, 170]], [[[166, 594], [284, 594], [296, 618], [154, 618]], [[154, 618], [296, 618], [296, 644], [154, 644]]], [[194, 598], [256, 598], [262, 612], [188, 612]], [[144, 592], [196, 607], [250, 604]], 4.8),
  };
};

export const SENT: Record<string, () => Opening> = {
  'curious/115-peter-freed-from-prison': nightPrayer,
  'curious/24-paul': theTurn,
  'curious/55-barnabas': beside,
  'curious/142-cyprus-and-pisidian-antioch': setOut,
  'curious/116-lystra': garland,
  'curious/73-jerusalem-council': oneRoom,
};

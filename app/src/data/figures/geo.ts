// The ground of the maps: coast and lakes from data/maps (Natural Earth, simplified), and the place
// points the library's own maps use (OpenBible.info). See Maps/README.md and CREDITS.md.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { ink, nib, type P } from './pen.ts';

function load(name: string) {
  const file = ['../data/maps', 'data/maps'].map((d) => resolve(process.cwd(), d, name)).find((f) => existsSync(f));
  if (!file) throw new Error(`Drawings: data/maps/${name} is missing. Run the build from the app folder of the repository.`);
  return JSON.parse(readFileSync(file, 'utf8'));
}
type Polygons = P[][][];
const wide: { land: Polygons; lakes: Polygons } = load('natural-earth-batch2.json');
const fine: { land: Polygons; lakes: Polygons } = load('natural-earth-subset.json');
const known: Record<string, { lon: number; lat: number }> = load('batch2-places.json').places;

const own = (key: string): P => {
  if (!known[key]) throw new Error(`Drawings: no place "${key}" in data/maps/batch2-places.json`);
  return [known[key].lon, known[key].lat];
};
/** Longitude and latitude. Peniel and Shur come from the same OpenBible.info point list as the first group.
    Zoar is es-Safi, the first candidate on OpenBible.info's current page: openbible.info/geo/modern/m28cd4b/al-safi */
export const PLACE = {
  ur: own('Ur'), haran: own('Haran'), shechem: own('Shechem'), bethel: own('Bethel 1'), hebron: own('Hebron'),
  egypt: own('Egypt'), beersheba: own('Beersheba'), kadesh: own('Kadesh-barnea'),
  peniel: [35.70287, 32.184373] as P,
  zoar: [35.487657, 31.036904] as P,
  shur: [33.247, 30.2354] as P,
  // For the maps of Joseph, the exodus, the wilderness, Joshua and Ruth. The first three are in batch2-places.json;
  // the others come from the same OpenBible.info point list (geo/data/merged.txt), which marks Goshen as a region
  // and Hazeroth as approximate.
  rameses: own('Rameses'), sinai: own('Musa'),
  dothan: [35.180198, 32.420643] as P,
  goshen: [31.804692, 30.728502] as P,
  succoth: [32.258693, 30.620774] as P,
  rephidim: [33.8417, 28.731061] as P,
  hazeroth: [34.5, 28.916667] as P,
  hor: [35.407152, 30.317396] as P,
  shittim: [35.641566, 31.858262] as P,
  gilgal: [35.518547, 31.863783] as P,
  jericho: [35.443864, 31.870601] as P,
  ai: [35.261226, 31.916978] as P,
  ebal: [35.273042, 32.232938] as P,
  gerizim: [35.272852, 32.199562] as P,
  bethlehem: [35.210266, 31.705361] as P,
  // For the maps of David's flight and of the two kingdoms. Each place below was looked up in two lists: OpenBible.info's
  // current data (openbible.info/geo, the site with the most support) and the article on the place in Wikipedia.
  // For Hachilah there is only the first list. For Nob the two disagree: Wikipedia names Shuafat, nearby. Mizpeh of Moab is set by hand, since its site is not known.
  ramah: [35.23161, 31.85434] as P, // er-Ram
  nob: [35.244167, 31.7925] as P, // Mount Scopus, one of several hills proposed
  gath: [34.84694, 31.69972] as P, // Tell es-Safi
  adullam: [35.001667, 31.651667] as P,
  keilah: [35.0036, 31.6137] as P,
  ziph: [35.13514, 31.47475] as P,
  maon: [35.133839, 31.409448] as P,
  engedi: [35.383333, 31.45] as P,
  hachilah: [35.2228, 31.4703] as P,
  ziklag: [34.6816, 31.3912] as P, // Tel Sera, one of many sites proposed
  jerusalem: [35.234167, 31.776667] as P,
  dan: [35.652, 33.249] as P,
  // For Elijah's road. Cherith and Jezreel as above, in both lists. Zarephath is the point given in the Wikipedia article on
  // Sarepta, since OpenBible.info's own point there comes from OpenStreetMap.
  cherith: [35.591389, 32.394722] as P, // Wadi al-Yabis, the site with the most support of several
  zarephath: [35.295833, 33.4575] as P,
  jezreel: [35.327953, 32.557853] as P, // Tel Jezreel
  // For the way home from the exile. In both lists.
  babylon: [44.422222, 32.543333] as P,
  // For Paul's way through Macedonia and Greece, his voyage to Rome, and the seven letters. OpenBible.info's current data;
  // the coordinates in the Wikipedia article on each place agree. Malta is the island, not the landing place.
  troas: [26.158611, 39.751944] as P,
  philippi: [24.284576, 41.012072] as P,
  thessalonica: [22.945767, 40.637771] as P,
  berea: [22.2, 40.518333] as P,
  athens: [23.726738, 37.971851] as P,
  corinth: [22.878741, 37.905785] as P,
  caesarea: [34.891667, 32.5] as P,
  myra: [29.985278, 36.259167] as P,
  fairHavens: [24.800306, 34.929694] as P,
  malta: [14.411732, 35.933464] as P,
  rhegium: [15.64412, 38.1088] as P, // Reggio Calabria
  puteoli: [14.120556, 40.826111] as P,
  rome: [12.4852, 41.8922] as P,
  patmos: [26.541667, 37.325] as P,
  ephesus: [27.3407, 37.939125] as P,
  smyrna: [27.137778, 38.418889] as P,
  pergamum: [27.18421, 39.13216] as P,
  thyatira: [27.83655, 38.92021] as P,
  sardis: [28.040278, 38.488333] as P,
  philadelphia: [28.516667, 38.35] as P,
  laodicea: [29.1075, 37.835833] as P,
  // For the birth of Jesus and the miracles around the lake. OpenBible.info's current data, except Kursi, which is the
  // point in the Wikipedia article on Kursi.
  nazareth: [35.29769, 32.70214] as P,
  cana: [35.30269, 32.8222] as P, // Horbat Qana, the site with the most support of three
  capernaum: [35.575, 32.881111] as P,
  gennesaret: [35.507222, 32.860556] as P, // the plain
  bethsaida: [35.63096, 32.91038] as P, // et-Tell, one of the sites proposed; another is el-Araj, nearby
  kursi: [35.650378, 32.826086] as P,
};

/** Modern courses of the rivers, drawn by eye through a few towns that stand on them. */
const RIVERS: Record<string, P[]> = {
  euphrates: [[38.7, 38.6], [38.6, 37.5], [37.95, 37.0], [38.05, 36.1], [39.0, 35.92], [40.15, 35.33], [41.0, 34.4], [42.4, 34.1], [43.3, 33.43], [44.3, 32.6], [45.28, 31.32], [46.25, 31.04], [47.43, 31.0], [48.0, 30.5], [48.5, 30.0]],
  tigris: [[39.6, 38.5], [40.23, 37.91], [41.4, 37.6], [42.18, 37.32], [43.13, 36.34], [43.4, 35.4], [43.7, 34.6], [44.4, 33.33], [45.83, 32.5], [47.15, 31.84], [47.43, 31.0]],
  nile: [[31.2, 28.0], [31.1, 29.0], [31.25, 30.0], [31.1, 30.2], [30.75, 30.8], [30.4, 31.4]],
  nileEast: [[31.1, 30.2], [31.35, 30.9], [31.8, 31.45]],
  jordan: [[35.62, 33.1], [35.6, 32.88]],
  jordanLower: [[35.57, 32.71], [35.58, 32.5], [35.54, 32.35], [35.57, 32.2], [35.53, 32.05], [35.55, 31.9], [35.54, 31.76]],
  zered: [[35.5, 31.03], [35.65, 30.97], [35.9, 30.88], [36.16, 30.84]],
  jabbok: [[35.95, 32.2], [35.85, 32.15], [35.7, 32.19], [35.6, 32.13], [35.55, 32.1]],
};

export interface Sheet { x: number; y: number; w: number; h: number; west: number; east: number; south: number; north: number; to: (p: P) => P }
/** A map sheet: put the width and the box on the page, get back a way to place points. */
export function sheet(x: number, y: number, w: number, west: number, east: number, south: number, north: number): Sheet {
  const cos = Math.cos((((south + north) / 2) * Math.PI) / 180);
  const k = w / ((east - west) * cos);
  return { x, y, w, h: (north - south) * k, west, east, south, north, to: ([lon, lat]) => [x + (lon - west) * cos * k, y + (north - lat) * k] };
}

function clip(ring: P[], s: Sheet, pad: number): P[] {
  const lon = pad * (s.east - s.west);
  const lat = pad * (s.north - s.south);
  const edges: [0 | 1, number, boolean][] = [[0, s.west - lon, true], [0, s.east + lon, false], [1, s.south - lat, true], [1, s.north + lat, false]];
  let out = ring;
  for (const [axis, edge, above] of edges) {
    const from = out;
    out = [];
    const inside = (p: P) => (above ? p[axis] >= edge : p[axis] <= edge);
    from.forEach((p, i) => {
      const q = from[(i + from.length - 1) % from.length];
      if (inside(p) !== inside(q)) {
        const f = (edge - q[axis]) / (p[axis] - q[axis]);
        out.push([q[0] + f * (p[0] - q[0]), q[1] + f * (p[1] - q[1])]);
      }
      if (inside(p)) out.push(p);
    });
  }
  return out;
}

/** Drops points closer than `gap` units to the one before, so the coast keeps an even hand. */
const thin = (pts: P[], gap: number) => pts.filter(((last: P | undefined) => (p: P) => {
  if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < gap) return false;
  last = p;
  return true;
})(undefined));

/** Sea, land, lakes and rivers inside a sheet, with the ruled water lines of an old engraved map. */
export function ground(id: string, s: Sheet, { detail = false, rivers = [] as string[], gap = 2.2, lakes: drawn = true } = {}): string {
  const data = detail ? fine : wide;
  const shapes = (list: Polygons) => list
    .map((poly) => thin(clip(poly[0], s, 0.12).map(s.to), gap))
    .filter((r) => r.length > 3)
    .map((r) => 'M' + r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z')
    .join('');
  const land = shapes(data.land);
  // Only the two old lakes of the Jordan valley; the others on the base map are modern reservoirs.
  const lakes = shapes(data.lakes.filter(([[[lon, lat]]]) => drawn && lon > 35.3 && lon < 35.7 && lat > 31 && lat < 33));
  const [x, y, X, Y] = [s.x, s.y, s.x + s.w, s.y + s.h];
  // Four strokes for the edge of the sheet, each running a little past the corner.
  const frame = [ink([[x - 3, y], [x + s.w / 2, y - 0.7], [X + 4, y + 0.4]], 1.5), ink([[X, y - 4], [X + 0.6, y + s.h / 2], [X - 0.3, Y + 3]], 1.5), ink([[X + 3, Y], [x + s.w / 2, Y + 0.7], [x - 4, Y - 0.3]], 1.5), ink([[x, Y + 4], [x - 0.5, y + s.h / 2], [x + 0.3, y - 3]], 1.5)].join('');
  const rules = [15, 9.6, 4.8].map((w) => `<path class="shore" stroke-width="${w + 1.3}" d="${land}"/><path class="shore-gap" stroke-width="${w}" d="${land}"/>`).join('');
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${s.w}" height="${s.h.toFixed(1)}"/></clipPath>
<g clip-path="url(#${id})"><rect class="sea" x="${x}" y="${y}" width="${s.w}" height="${s.h.toFixed(1)}"/>${rules}<path class="land" d="${land}"/><path class="coast" d="${land}"/><path class="lake" d="${lakes}"/>${rivers.map((r) => `<path class="river" d="${nib(RIVERS[r].map(s.to), { w: 2, taper: 0.6 })}"/>`).join('')}</g>${frame}`;
}

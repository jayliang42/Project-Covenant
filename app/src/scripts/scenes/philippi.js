// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in philippi.d.ts.
// A night in Philippi (Acts 16:11-40), as a walk with eight stops. 1 unit = 1 metre. x = east, z = south, y = up.
// The city stands round the origin, in the middle of its market place. Hill, plain, marsh, road, walls and market place are
// known; their looks are not. The prison, the river place and both houses have never been found, so each of them is a small
// stage of its own, with its own origin, and is never shown together with the city. The words of the page say what the text
// gives and what this model adds. Not drawn: God, the slave girl, the beating, wounds, a sword, the moment before Paul calls.
import * as T from 'three';
import {
  Baker, Batch, Bloom, Owner, STAND, Walk, breathe, canvasTexture, clamp, cloth, dragLook, flames, frameWatch, guessQuality, halos, instances, lathe,
  lens, matrix, mix, patch, person, plumes, random, sculpt, sdf, smooth, softBox, tube, prepare3d,
} from './kit.js';

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const TIERS = { high: { pixels: 2, shadow: 2048, key: 1024, tex: 1024, bloom: true }, low: { pixels: 1.5, shadow: 1024, key: 512, tex: 512, bloom: false } };
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
const NAMES = ['city', 'river', 'forum', 'midnight', 'quake', 'here', 'house', 'morning'];

// ---------------------------------------------------------------- the plan of the city, in metres
const HILL = { x: 40, z: -560, h: 190, rx: 330, rz: 235 }; // the hill in the north, with the old walls up to its top
const WALLS = [[600, -20], [500, 370], [120, 470], [-370, 400], [-560, 30], [-420, -250], [40, -560], [430, -260]]; // about 3.4 km
const FORUM = { x: 30, z: 20 }; // half of 60 x 40 m: smaller than the later square of 112 x 62 m. The size is a guess
const ROAD = [[1500, 560], [1060, 330], [850, 150], [735, 40], [600, -20], [420, -34], [200, -32], [0, -29], [-250, -26], [-420, 0], [-560, 30], [-690, 34], [-790, 34], [-980, 60], [-1500, 40]];
const LEVEL = -4.98; // the water of the marsh
const stream = (z) => -790 + 13 * Math.sin(z * 0.021 + 0.6);
const lumps = (x, z) => 0.5 * Math.sin(x * 0.021 + 1.3) * Math.sin(z * 0.017) + 0.5 * Math.sin(x * 0.0083 - z * 0.011 + 2);
/** Height of the land: hill, level town, a plain that sinks slowly to the marsh. */
function land(x, z) {
  const flat = smooth(0, 60, Math.max(Math.abs(x) - 60, Math.abs(z) - 48));
  let h = HILL.h * Math.exp(-(((x - HILL.x) / HILL.rx) ** 2) - ((z - HILL.z) / HILL.rz) ** 2) + 60 * Math.exp(-(((x - 330) / 190) ** 2) - ((z + 640) / 150) ** 2);
  h += 0.09 * h * lumps(x * 3.1, z * 3.1) - 4.9 * smooth(90, 560, z) + 0.5 * lumps(x, z) * smooth(440, 640, z); // low rises stand out of the marsh
  return h * flat + 0.35 * lumps(x * 2, z * 2) * flat;
}
const bank = (x, z) => land(x, z) - 1.75 * smooth(-7.4, -2.6, -Math.abs(x - stream(z))) + 0.05 * smooth(-12, -7, -Math.abs(x - stream(z))) * smooth(-7.6, -4, -Math.abs(Math.abs(x - stream(z)) - 9));
const ground = (x, z) => (Math.abs(x + 790) < 60 ? bank(x, z) : land(x, z));

// ---------------------------------------------------------------- the hour: one day, one night and one morning
const lin = (h, k = 1) => new T.Color(h).toArray().map((v) => v * k);
const HOURS = {
  dusk: { sun: [-0.86, 0.045, 0.3], col: lin('#ff8a4a'), I: 0.9, zen: [0.018, 0.03, 0.1], mid: [0.075, 0.07, 0.17], low: [0.4, 0.2, 0.17], glow: [0.95, 0.36, 0.12], env: 0.8, exp: 1.3, far: 2600, stars: 0.35 },
  day: { sun: [-0.16, 0.5, 0.8], col: lin('#ffd49c'), I: 4.9, zen: [0.05, 0.14, 0.36], mid: [0.2, 0.33, 0.54], low: [0.72, 0.64, 0.52], glow: [0.95, 0.68, 0.38], env: 0.8, exp: 0.82, far: 3000 },
  high: { sun: [-0.35, 0.8, 0.45], col: lin('#fff0d8'), I: 3.6, zen: [0.1, 0.24, 0.5], mid: [0.3, 0.45, 0.62], low: [0.62, 0.7, 0.74], glow: [0.3, 0.25, 0.18], env: 0.9, exp: 0.95, far: 9000 },
  leaf: { sun: [0.62, 0.56, 0.5], col: lin('#ffeac0'), I: 5, zen: [0.05, 0.15, 0.36], mid: [0.2, 0.36, 0.54], low: [0.62, 0.7, 0.66], glow: [0.85, 0.78, 0.52], env: 0.95, exp: 0.86, far: 1700 },
  gold: { sun: [-0.38, 0.37, 0.86], col: lin('#ff9f4e'), I: 6.2, zen: [0.05, 0.085, 0.24], mid: [0.25, 0.22, 0.34], low: [0.86, 0.5, 0.3], glow: [1.15, 0.52, 0.18], env: 0.72, exp: 0.88, far: 1500 },
  night: { sun: [0.4, 0.6, 0.5], col: lin('#8fa8e0'), I: 0, zen: [0.002, 0.004, 0.014], mid: [0.005, 0.009, 0.026], low: [0.01, 0.016, 0.038], glow: [0, 0, 0], env: 0.05, exp: 1.12, far: 400, stars: 1 },
  yard: { sun: [-0.5, 0.75, 0.55], col: lin('#90a9e6'), I: 0.32, zen: [0.004, 0.009, 0.032], mid: [0.01, 0.02, 0.055], low: [0.026, 0.038, 0.08], glow: [0, 0, 0], env: 0.55, exp: 1.12, far: 400, stars: 1 },
  grey: { sun: [0.34, 0.62, 0.5], col: lin('#dbe3ea'), I: 0.5, zen: [0.17, 0.2, 0.245], mid: [0.235, 0.265, 0.305], low: [0.36, 0.375, 0.395], glow: [0.1, 0.085, 0.07], env: 0.95, exp: 1.04, far: 42 },
};
for (const h of Object.values(HOURS)) { const l = Math.hypot(...h.sun); h.sun = h.sun.map((v) => v / l); }

// Where the visitor stands, what they look at, how large the subject is (half width, half height), the hour,
// the middle and size of the shadow map, and the parts of the stop. `walk`: the way to the next stop is walked.
const STATIONS = [
  { hour: 'day', pos: [882.4, 2.35, 181.8], look: [560, 40, -62], fit: [152, 118], sh: [850, 0, 155, 48], show: 'land town road' },
  { hour: 'leaf', pos: [-800.2, 2.05, 97.3], look: [-781.2, 0.75, 89.6], fit: [4.7, 3.2], sh: [-784, 0, 92, 17], show: 'land town road brook' },
  { hour: 'gold', pos: [-12.3, 2.7, 9.4], look: [-19.4, 1.9, -3.6], fit: [5.4, 3.9], sh: [-17, 0, -2, 23], show: 'land town road square people' },
  { hour: 'night', pos: [3.45, 1.22, 4.0], look: [0.86, 0.86, 1.3], fit: [2.3, 1.55], sh: [2, 0, 1, 4], show: 'cell others two', walk: true },
  { hour: 'night', pos: [4.3, 1.42, 4.6], look: [1.62, 0.98, 0.95], fit: [3.05, 2.05], sh: [2, 0, 1, 4], show: 'cell others two' },
  { hour: 'night', pos: [4.4, 1.62, 4.75], look: [2.05, 0.82, 1.1], fit: [3.0, 2.3], sh: [2, 0, 1, 4], show: 'cell others called lamps' },
  { hour: 'yard', pos: [0.7, 1.7, 8.0], look: [-0.62, 0.98, 1.9], fit: [2.75, 2.1], sh: [0, 2, 0, 9], show: 'home below above' },
  { hour: 'grey', pos: [1.25, 1.66, 8.6], look: [-0.5, 1.5, 0], fit: [3.7, 2.75], sh: [0, 0, 0, 13], show: 'street dawn' },
];
const OPENING = { pos: [690, 17, 560], look: [150, 62, -130], fit: [330, 170], hour: 'dusk', sh: [560, 0, 100, 300], show: 'land town road windows' };
/** At `house` the visitor rises from the yard to the table upstairs. */
const TABLE = { pos: [0.35, 4.75, 6.9], look: [0, 3.95, -1.6], fit: [3.5, 2.5] };
// where the page puts the names in the view from above. The places of the last six are not known
const RINGS = { river: [-788, 92, 70], prison: [150, -110, 62], house: [265, 62, 50], lydia: [-190, 150, 50] };
const PLACES = { city: [430, 20, -260], river: [-788, 0, 92], forum: [0, 0, 0], midnight: [116, 0, -134], quake: [150, 0, -110], here: [186, 0, -88], house: [265, 0, 62], morning: [-190, 0, 150] };

// ---------------------------------------------------------------- light and air, shared by all materials
const SKY = /* glsl */ `
uniform vec3 uSunDir, uZen, uMid, uLow, uGlow; uniform float uFar;
vec3 skyAt(vec3 d){
  float y = max(d.y, 0.), a = max(dot(d, uSunDir), 0.), side = dot(normalize(vec3(d.x + 1e-4, 0., d.z)), normalize(vec3(uSunDir.x, 1e-4, uSunDir.z))) * .5 + .5, rise = smoothstep(.0, .3, .32 - min(uSunDir.y, .32));
  vec3 low = mix(uLow, uLow * .55 + uGlow * .6, side * side * rise), c = mix(low, uMid, smoothstep(0., .26, y)); c = mix(c, uZen, smoothstep(.12, .85, y));
  return c + uGlow * (pow(a, 8.) * .42 * rise + pow(a, 70.) * .8);
}
vec3 hazed(vec3 c, vec3 p){ vec3 h = p - cameraPosition; float l = length(h.xz); return mix(c, skyAt(normalize(vec3(h.x / max(l, 1.), .05, h.z / max(l, 1.)))) * .94, (1. - exp(-pow(l / uFar, 1.25)))); }`;
const LAMPS = 9;
/**
 * At night the light comes from small flames. Each point is lit by all of them directly, without shadows; the one lamp that
 * throws shadows is a real spotlight. uFloor parts two storeys: no lamp shines through it. uB0 and uB1 are the corners of a room, for the
 * darkness that gathers where walls meet.
 */
const FLAMELIGHT = /* glsl */ `
uniform vec4 uLamp[${LAMPS}]; uniform vec3 uLampC[${LAMPS}], uB0, uB1; uniform int uLampN; uniform float uFloor, uDim;
vec3 lampLight(vec3 p, vec3 n){
  vec3 e = vec3(0.);
  for (int i = 0; i < ${LAMPS}; i++) { if (i >= uLampN) break; vec3 L = uLamp[i].xyz - p; float d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); float d = max(dot(n, L), 0.);
    e += uLampC[i] * uLamp[i].w * (d * .88 + .12) / (d2 + .55) * smoothstep(-.12, .02, (p.y - uFloor) * sign(uLamp[i].y - uFloor)); }
  return e;
}
float corners(vec3 p, vec3 n){ vec3 a = min(p - uB0, uB1 - p); a = mix(vec3(.38), vec3(1.), smoothstep(vec3(0.), vec3(.62), a)); a = mix(a, vec3(1.), abs(n)); return a.x * a.y * a.z; }`;
/** Haze, the light of the flames, and less sky light close to the ground. */
const dress = (mat, U, { foot = 0.55 } = {}) => { Object.defineProperty((mat.userData.patches = []), 'toJSON', { value: () => [] }); return patch(mat, `dress${foot}`, {
  uniforms: U, vertexHead: 'varying vec3 vW;', fragmentHead: `varying vec3 vW; ${SKY} ${FLAMELIGHT}`,
  vertex: { project_vertex: '@\n { vec4 hw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n hw = instanceMatrix * hw;\n #endif\n vW = (modelMatrix * hw).xyz; }' },
  fragment: {
    lights_fragment_end: `@
    { vec3 wn = inverseTransformDirection(normal, viewMatrix); float ao = uLampN > 0 ? corners(vW, wn) : 1.; reflectedLight.indirectDiffuse *= mix(${foot.toFixed(2)}, 1., smoothstep(-.1, 1.1, vW.y + step(8., length(vW.xz)) * 9.)) * ao * uDim; reflectedLight.indirectSpecular *= ao * uDim;
      if (uLampN > 0) { reflectedLight.indirectDiffuse += material.diffuseColor * lampLight(vW, wn) * ao; reflectedLight.directDiffuse *= mix(ao, 1., .4); } }`,
    opaque_fragment: '@\n gl_FragColor.rgb = hazed(gl_FragColor.rgb, vW);',
  },
}); };

// ---------------------------------------------------------------- surfaces, painted on the GPU. The first number is the relief, the second the size of the tile in metres
const SURFACES = {
  // large squared blocks in level courses, rough, with narrow joints
  ashlar: [1.25, 3, `float R = 5., y = uv.y * R + (fbm(uv, vec2(4.), 3) - .5) * .03, row = mod(floor(y), R), fy = fract(y), n = 2. + floor(h21(vec2(row, 3.)) * 1.99), x = uv.x * n + h21(vec2(row, 9.)) + (fbm(uv + .4, vec2(6.), 3) - .5) * .02, id = mod(floor(x), n), fx = fract(x);
    float g = fbm(uv, vec2(11.), 6), f = fbm(uv + .3, vec2(90.), 3), q = fbm(uv + .15, vec2(34.), 4), e = min(min(fx, 1. - fx) / n * 3., min(fy, 1. - fy) / R * 3.) + (q - .5) * .03, k = h21(vec2(id, row) + 2.3), j = smoothstep(.0, .016 + .012 * k, e), rim = smoothstep(.0, .075, e); float tool = fbm(uv + k, vec2(70., 14.), 3); vec3 c = cells(uv, 64.); float pit = (1. - smoothstep(.1, .34, c.x)) * step(.78, c.z);
    h = j * (.24 + .14 * k) + rim * .1 + g * .3 + q * .16 + tool * .12 + f * .05 - pit * .05; r = .86 + .12 * f; col = mix(srgb(140., 126., 106.), srgb(188., 174., 150.), k * .75 + g * .45) * (.5 + .5 * g + .3 * q) * mix(.34, 1., j) * mix(.86, 1., rim) * (1. - .25 * pit); col = mix(col, srgb(110., 98., 82.) * (.5 + g), smoothstep(.55, .75, fbm(uv + .7, vec2(3., 5.), 5)) * .5);`],
  // slabs of pale stone, laid in rows, a little worn
  paving: [0.75, 4.4, `float R = 5., y = uv.y * R, row = mod(floor(y), R), fy = fract(y), n = 3. + floor(h21(vec2(row, 5.)) * 1.99), x = uv.x * n + h21(vec2(row, 2.)), id = mod(floor(x), n), fx = fract(x), e = min(min(fx, 1. - fx) / n, min(fy, 1. - fy) / R) * 4.4 + (fbm(uv, vec2(24.), 3) - .5) * .02, j = smoothstep(.006, .03, e), k = h21(vec2(id, row) + 7.1), g = fbm(uv, vec2(9.), 6), f = fbm(uv + .2, vec2(60.), 3);
    h = j * (.35 + .07 * k) + g * .12 + f * .04; r = mix(.95, .56 + .22 * g, j); col = mix(srgb(166., 152., 130.), srgb(204., 192., 168.), k * .6 + g * .5) * (.72 + .4 * g) * mix(.4, 1., j);`],
  // the road: large many-sided slabs with worn backs
  basalt: [1.0, 5, `vec2 w = uv + (vec2(fbm(uv, vec2(6.), 3), fbm(uv + .5, vec2(6.), 3)) - .5) * .05; vec3 c = cells(w, 7.); float e = c.y - c.x, g = fbm(uv, vec2(40.), 4), s = smoothstep(.012, .075, e + (g - .5) * .03); h = s * (.5 - c.x * .22) + g * .07; r = mix(.96, .66, s) + .08 * g; col = mix(srgb(116., 98., 74.) * (.6 + .6 * g), mix(srgb(120., 112., 101.), srgb(160., 150., 132.), c.z) * (.7 + .5 * g), smoothstep(.2, .8, s));`],
  // lime plaster with stains, thin cracks and lost patches
  plaster: [0.4, 4, `float a = fbm(uv, vec2(4.), 6), b = fbm(uv + .4, vec2(26.), 4), f = fbm(uv + .1, vec2(90.), 2); vec3 c = cells(uv + (a - .5) * .16, 5.); float crack = (1. - smoothstep(.0, .022, c.y - c.x)) * smoothstep(.6, .72, fbm(uv + .6, vec2(3.), 3)) * .7, lost = smoothstep(.655, .69, a * .8 + b * .2); float run = fbm(uv, vec2(38., 3.), 4);
    h = .4 - lost * .3 + b * .1 + f * .03 - crack * .2; r = .93; col = vec3(.86, .82, .74) * (.66 + .34 * a + .14 * b) * (.86 + .24 * run); col = mix(col, srgb(168., 134., 100.) * (.6 + .7 * b), lost * .85); col *= 1. - .45 * crack;`],
  // new lime plaster, without cracks and stains, for the new square
  fresh: [0.25, 4, `float a = fbm(uv, vec2(4.), 5), b = fbm(uv + .4, vec2(26.), 4), f = fbm(uv + .1, vec2(90.), 2); h = .4 + b * .1 + f * .03; r = .93; col = vec3(.86, .82, .74) * (.94 + .1 * a + .06 * b);`],
  // roof tiles: u counts the round cover tiles, v the rows
  tile: [0.9, 1, `vec2 q = uv * 8.; float row = floor(q.y), lane = floor(q.x + .5), fy = fract(q.y), k = h21(vec2(mod(lane, 8.), row) + 4.1), g = fbm(uv, vec2(14.), 5), lip = smoothstep(.0, .1, fy); h = lip * .3 * (1. - .5 * fy) + g * .1; r = .9; col = mix(srgb(150., 78., 48.), srgb(196., 116., 74.), k) * (.62 + .56 * g) * mix(.45, 1., lip); col = mix(col, srgb(122., 108., 84.), smoothstep(.55, .8, fbm(uv + .3, vec2(7.), 4)) * .55);`],
  // beaten earth and dust
  earth: [0.55, 4, `float a = fbm(uv, vec2(6.), 6), b = fbm(uv + .3, vec2(30.), 4); vec3 c = cells(uv + (b - .5) * .012, 34.); float peb = (1. - smoothstep(.12, .3, c.x)) * step(.7, c.z); h = a * .8 + b * .2 + peb * .22; r = .95; col = mix(srgb(142., 118., 90.), srgb(178., 150., 114.), smoothstep(.25, .75, a)) * (.76 + .42 * b); col = mix(col, srgb(120., 112., 102.) * (.7 + c.z * .5), peb * .8);`],
  // dry grass over earth
  grass: [0.6, 5, `float a = fbm(uv, vec2(5.), 6), b = fbm(uv + .3, vec2(40.), 4), t = vnoise(uv + vec2(a * .1, 0.), vec2(260., 130.)); h = b * .5 + t * .35; r = .97; col = mix(vec3(.5, .44, .3), vec3(.86, .82, .52), smoothstep(.25, .75, a * .6 + b * .4)) * (.55 + .7 * t * b + .3 * a);`],
  wood: [0.5, 1, `float g = fbm(uv, vec2(3., 34.), 5), f = fbm(uv + .2, vec2(6., 90.), 3), k = 1. - smoothstep(.0, .12, abs(uv.y - .5 + (fbm(uv, vec2(3.), 3) - .5) * .5)); h = g * .5 + f * .2 - k * .1; r = .84; col = mix(srgb(84., 60., 40.), srgb(150., 114., 78.), g * .75 + f * .3) * (1. - .3 * k);`],
  linen: [0.35, 1, `float g = fbm(uv, vec2(9., 30.), 5), f = fbm(uv + .4, vec2(60.), 2); h = g * .4 + f * .06; r = .95; col = vec3(.78 + .3 * g + .06 * f);`],
  stone: [0.9, 1.4, `float g = fbm(uv, vec2(9.), 6), f = fbm(uv + .4, vec2(40.), 3); vec3 c = cells(uv, 26.); float pit = (1. - smoothstep(.08, .3, c.x)) * step(.62, c.z); h = g * .6 + f * .12 - pit * .14; r = .84 + .14 * f; col = vec3(.6 + .6 * g) * (1. - pit * .4);`],
};
const rel = (n) => new T.Vector2(n, n);

async function makeMaterials(baker, tier, own, U) {
  const S = {}, big = TIERS[tier].tex; for (const [k, [relief, , body]] of Object.entries(SURFACES)) { S[k] = baker.surface(['linen', 'wood', 'stone', 'grass'].includes(k) ? big / 2 : big, body, relief); await breathe(); }
  const std = (s, o = {}) => new T.MeshStandardMaterial({ map: s.map, normalMap: s.normalMap, roughnessMap: s.orm, metalnessMap: s.orm, roughness: 1, metalness: 1, ...o }), D = T.DoubleSide, d = (m, o) => dress(m, U, o);
  const M = {
    ashlar: d(std(S.ashlar)), cityWall: d(std(S.ashlar, { color: 0xf2dfc0 }), { foot: 1 }), dark: d(std(S.ashlar, { color: 0xb8aa9a, normalScale: rel(1.25) })), paving: d(std(S.paving), { foot: 0.8 }), floor: d(std(S.paving, { color: 0x8c7f70, normalScale: rel(1.3) })), wet: d(std(S.paving, { color: 0x9a9a9c, roughness: 0.62 }), { foot: 0.8 }), basalt: d(std(S.basalt, { side: D }), { foot: 1 }), wetRoad: d(std(S.basalt, { color: 0x8f9298, roughness: 0.6 }), { foot: 0.8 }),
    cream: d(std(S.plaster, { color: 0xf3e6cc })), ochre: d(std(S.plaster, { color: 0xe0b478 })), rose: d(std(S.plaster, { color: 0xcf9478 })), red: d(std(S.plaster, { color: 0x8a3528, normalScale: rel(0.6) })), white: d(std(S.plaster, { color: 0xfff6e4, normalScale: rel(0.7) })), cut: d(std(S.earth, { color: 0x6d4a3a })),
    newCream: d(std(S.fresh, { color: 0xf3e6cc })), newOchre: d(std(S.fresh, { color: 0xe0b478 })), newRose: d(std(S.fresh, { color: 0xcf9478 })), newRed: d(std(S.fresh, { color: 0x8a3528 })), newWhite: d(std(S.fresh, { color: 0xfff6e4 })),
    tile: d(std(S.tile, { side: D })), roofs: d(std(S.tile, { vertexColors: false }), { foot: 1 }), walls: d(std(S.plaster), { foot: 1 }), earth: d(std(S.earth), { foot: 0.8 }), land: d(std(S.grass, { vertexColors: true, normalScale: rel(0.28) }), { foot: 1 }),
    wood: d(std(S.wood)), plank: d(std(S.wood, { color: 0xa88868 })), bark: d(std(S.stone, { color: 0x9a8a70 })), linen: d(std(S.linen, { side: D })), cloth: d(std(S.linen, { side: D, vertexColors: true })), stone: d(std(S.stone, { color: 0xc9bca4 })), clay: d(std(S.linen, { color: 0xb8704a, normalScale: rel(0.4) })), dish: d(std(S.linen, { color: 0xa84a30, normalScale: rel(0.25), roughness: 0.55 })), bread: d(std(S.stone, { color: 0xb87a3c, normalScale: rel(0.7) })),
    iron: d(new T.MeshStandardMaterial({ color: 0x3a3431, roughness: 0.55, metalness: 0.75 })), shining: d(new T.MeshStandardMaterial({ color: 0xf0a848, roughness: 0.42, metalness: 0.9 })), runner: d(std(S.linen, { color: 0x8a6a4c })), birch: d(std(S.wood, { color: 0xffe0ae })), rut: d(std(S.earth, { color: 0x8f7e6a }), { foot: 1 }), statue: d(std(S.linen, { color: 0xe9dcc4, normalScale: rel(0.5) })), bronze: d(new T.MeshStandardMaterial({ color: 0x8a5e2c, roughness: 0.38, metalness: 0.85 })), black: d(new T.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 1 })),
    folk: d(std(S.linen, { vertexColors: true, normalScale: rel(0.4) })), bush: d(std(S.stone, { color: 0xffffff, normalScale: rel(1.6) }), { foot: 1 }), beast: d(std(S.linen, { vertexColors: true, normalScale: rel(0.9) })), leaf: d(new T.MeshStandardMaterial({ alphaToCoverage: tier === 'high', roughness: 0.85, side: D, alphaTest: 0.4 }), { foot: 1 }), reed: d(new T.MeshStandardMaterial({ roughness: 0.9, side: D, color: 0xb9b06a, vertexColors: true }), { foot: 0.8 }),
  };
  // far away the small pattern of the grass would repeat, so it fades; fields lie on the plain outside the walls
  patch(M.land, 'fields', { fragment: { map_fragment: `@ { float l = length(vViewPosition); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.46, .42, .27), smoothstep(30., 240., l)); vec2 f = mat2(.96, .28, -.28, .96) * vW.xz, c = floor(f / vec2(74., 46.)), q = fract(f / vec2(74., 46.)); float k = fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5), on = smoothstep(625., 665., vW.x) + (1. - smoothstep(-940., -900., vW.x)), e = min(min(q.x, 1. - q.x) * 74., min(q.y, 1. - q.y) * 46.);
    vec3 t = k < .3 ? vec3(1.3, 1.12, .8) : k < .55 ? vec3(.72, .92, .6) : k < .78 ? vec3(1.02, .8, .66) : vec3(.95, 1.02, .8); t *= .94 + .08 * sin(f.y * 6.2832 / (1.4 + 2. * k)) * (1. - smoothstep(60., 200., l)); t = mix(vec3(.62, .72, .5), t, smoothstep(.6, 2.2, e)); diffuseColor.rgb *= mix(vec3(1.), t, clamp(on, 0., 1.) * (1. - smoothstep(6., 14., vW.y)) * smoothstep(-5.3, -4.4, vW.y)); }` } });
  // each person: colour of the tunic, of the cloak and of the hair or head cloth, a turn of the chest and of the head, beard or none, and two bands on the tunic
  const turn = 'float tw = aVar.x * smoothstep(.55, .92, position.y / aVar.w) + aVar.y * smoothstep(.86, .95, position.y / aVar.w), tc = cos(tw), ts = sin(tw); mat2 tm = mat2(tc, -ts, ts, tc);';
  patch(M.folk, 'folk', { uniforms: { uTime: U.uTime, uNoise: U.uNoise }, vertexHead: 'attribute vec3 aFace; varying vec4 vFace; varying vec3 vNo, vTx, vTz; attribute vec3 aCloak, aHead; attribute vec4 aVar, aPart; attribute vec3 aBand; varying vec3 vObj, vRobe, vCloak, vHead, vBand; varying vec4 vPart; varying float vPack; uniform float uTime;', fragmentHead: 'varying vec4 vFace; varying vec3 vNo, vTx, vTz; uniform sampler2D uNoise; float foldW, foldT; float foldAt(float s, float t){ return texture2D(uNoise, vec2(s * 1.55 + vFace.w, t * .13 + vFace.w * 3.)).r * .72 + texture2D(uNoise, vec2(s * 3.7 - vFace.w, t * .3)).g * .28; } varying vec3 vObj, vRobe, vCloak, vHead, vBand; varying vec4 vPart; varying float vPack;',
    vertex: { color_vertex: 'vColor = vec3(1.); vObj = position; vPack = aVar.z; vCloak = aCloak; vRobe = instanceColor.rgb; vPart = aPart; vHead = aHead; vBand = aBand; vFace = vec4(aFace, fract(aVar.w * 31.7 + instanceMatrix[3].x * .37 + instanceMatrix[3].z * .71));',
      beginnormal_vertex: `@ ${turn} objectNormal.xz = tm * objectNormal.xz; vNo = objectNormal; { mat3 im = mat3(instanceMatrix); vTx = normalize(normalMatrix * im[0]); vTz = normalize(normalMatrix * im[2]); }`, begin_vertex: '@ transformed.xz = tm * transformed.xz; transformed.xz += vec2(sin(uTime * .7 + aVar.w * 90. + instanceMatrix[3].x), cos(uTime * .53 + aVar.w * 70. + instanceMatrix[3].z)) * .009 * position.y * position.y;' },
    fragment: { normal_fragment_maps: `@ { float near = smoothstep(.3, .7, vPart.z + vPart.w) * (1. - smoothstep(8., 26., length(vViewPosition))) * .5; vec3 N0 = normal; normal = normalize(N0 - near * faceDirection * ((foldAt(vObj.z + .02, foldT) - foldAt(vObj.z - .02, foldT)) * (1. - foldW) * (vTz - N0 * dot(N0, vTz)) + (foldAt(vObj.x + .52, foldT) - foldAt(vObj.x + .48, foldT)) * foldW * (vTx - N0 * dot(N0, vTx))) * 6.5); }`,
      color_fragment: `foldW = smoothstep(.5, .8, abs(normalize(vNo).z)); foldT = vObj.y + vObj.x * (1. - foldW); float foldH = mix(foldAt(vObj.z, foldT), foldAt(vObj.x + .5, foldT), foldW); { vec4 w = vPart * vPart; w *= w; w *= w; w *= w; w /= max(w.x + w.y + w.z + w.w, 1e-5); float band = (1. - smoothstep(.013, .02, abs(abs(vObj.z) - .085))) * step(.001, vBand.r + vBand.g + vBand.b) * step(.3, vObj.y); vec3 tunic = mix(vRobe, vBand, band); float hairs = 1., cap = step(length(vFace.xyz), .2) * smoothstep(.2, .5, w.x + w.y); vec2 q = abs(vec2((vFace.y - .012) / (vFace.y < .012 ? .074 : .06), vFace.z / mix(.046, .08, smoothstep(-.06, .012, vFace.y)))); float face = smoothstep(-.005, .012, vFace.x) * (1. - smoothstep(.86, 1.06, pow(pow(q.x, 2.3) + pow(q.y, 2.3), 1. / 2.3)));
      face = max(face, (1. - vPack) * (1. - smoothstep(-.045, -.03, vFace.y)) * smoothstep(-.05, -.02, vFace.x)); hairs = .72 + .6 * texture2D(uNoise, vec2(vFace.z * 5. + vFace.w, vFace.y * 1.3 + vFace.x * 2.)).r;
      w = mix(w, vec4(face, 1. - face, 0., 0.), cap); tunic *= mix(.6, 1.2, foldH); vec3 cloakC = vCloak * mix(.6, 1.2, foldH);
      diffuseColor.rgb *= vec3(.40, .195, .105) * w.x + vHead * hairs * w.y + tunic * w.z + cloakC * w.w; }` } });
  M.leaf.map = canvasTexture(256, 256, (g, w) => { const r = random(3); for (let i = 0; i < 170; i++) { const a = r.range(0, 6.28), q = Math.sqrt(r.next()) * w * 0.4, k = r.range(80, 190); g.save(); g.translate(w / 2 + Math.cos(a) * q, w / 2 + Math.sin(a) * q); g.rotate(r.range(0, 6.28)); g.fillStyle = `rgb(${k * 0.8},${k},${k * 0.58})`; g.beginPath(); g.ellipse(0, 0, 14, 7, 0, 0, 6.3); g.fill(); g.restore(); } }, own);
  M.folk.envMapIntensity = 0.9; Object.values(M).forEach((m) => own.add(m)); return M;
}

// ---------------------------------------------------------------- shapes
/** Grid from a function of u and v in 0..1 that returns [x, y, z, texture u, texture v]. */
function sheet(nu, nv, f, flip = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(p[3] ?? i / nu, p[4] ?? j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Colours for the points of a shape. */
const tinted = (g, f) => { const P = g.attributes.position, c = new Float32Array(P.count * 3), q = new T.Color(); for (let i = 0; i < P.count; i++) { f(q, P.getX(i), P.getY(i), P.getZ(i), i); q.toArray(c, i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
const mesh = (g, m, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; return o; };
/** Round bar whose thickness changes along the way. */
function spar(pts, radius, n = 12, sides = 7) {
  const g = tube(pts, 1, n, sides), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, len = new T.CatmullRomCurve3(pts.map((q) => V(...q))).getLength(), o = hash(pts[0][0], pts[0][2]);
  for (let i = 0; i < p.count; i++) { const r = radius(Math.floor(i / (sides + 1)) / n) - 1; p.setXYZ(i, p.getX(i) + nn.getX(i) * r, p.getY(i) + nn.getY(i) * r, p.getZ(i) + nn.getZ(i) * r); uv.setXY(i, uv.getX(i) * len * 0.6 + o, uv.getY(i) * 0.6 + o * 3); }
  return g;
}
/** Matrix that lays a shape of length 1 along x from a to b. */
const between = (() => { const x = V(0, 0, 0), y = V(0, 0, 0), z = V(0, 0, 0), up = V(0, 1, 0), side = V(1, 0, 0); return (a, b, w = 1, h = w, out = new T.Matrix4()) => { x.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = x.length(); x.divideScalar(l || 1); z.crossVectors(x, Math.abs(x.y) > 0.98 ? side : up).normalize(); y.crossVectors(z, x); return out.makeBasis(x.multiplyScalar(l), y.multiplyScalar(h), z.multiplyScalar(w)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }; })();
const ROD = new T.CylinderGeometry(0.5, 0.5, 1, 6, 1).rotateZ(PI / 2);
/** Many straight rods in one draw call. list: [a, b, thickness]. */
function rods(list, material, cast = true) { const m = new T.InstancedMesh(ROD.clone(), material, list.length); list.forEach(([a, b, w], i) => m.setMatrixAt(i, between(a, b, w))); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m; }
/** Loose stone. */
function clod(seed, detail = 1) { const g = new T.IcosahedronGeometry(0.5, detail), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.78 + 0.34 * hash(Math.round(x * 40) + seed, Math.round(y * 40) * 3 + Math.round(z * 40) * 7); p.setXYZ(i, x * k, y * k * 0.85, z * k); } const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) + p.getZ(i) * 0.4, p.getY(i) + p.getZ(i) * 0.6); g.computeVertexNormals(); return g; }
/** Puts shapes at places that are measured from `at`. */
const local = (b, at) => (g, m, p = [0, 0, 0], r = [0, 0, 0], s = 1, uv = 0) => b.add(g, m, at.clone().multiply(matrix({ p, r, s })), uv);

// ---------------------------------------------------------------- people: no faces, plain clothes, no two alike
const POSES = {
  stand: {}, talk: { elbowR: [0.2, 1.16, -0.3], handR: [0.46, 1.32, -0.2], elbowL: [0.08, 1.12, 0.25], handL: [0.24, 1.08, 0.04] },
  arms: { elbowL: [0.12, 1.08, 0.27], handL: [0.26, 1.16, -0.08], elbowR: [0.12, 1.06, -0.27], handR: [0.27, 1.08, 0.1] },
  shade: { chest: [0.04, 1.3, 0], head: [0.02, 1.62, 0], elbowR: [0.26, 1.42, -0.27], handR: [0.18, 1.68, -0.12] },
  walk: { chest: [0.05, 1.3, 0], head: [0.1, 1.62, 0], kneeL: [0.22, 0.52, 0.09], footL: [0.3, 0.06, 0.1], kneeR: [-0.02, 0.5, -0.09], footR: [-0.3, 0.1, -0.1], elbowL: [-0.12, 1.12, 0.27], handL: [0.0, 0.9, 0.27], elbowR: [0.12, 1.12, -0.27], handR: [0.32, 1.02, -0.22] },
  staff: { chest: [0.06, 1.3, 0], head: [0.12, 1.61, 0], kneeL: [0.2, 0.52, 0.09], footL: [0.28, 0.06, 0.1], kneeR: [0, 0.5, -0.09], footR: [-0.26, 0.1, -0.1], elbowL: [-0.1, 1.12, 0.27], handL: [0.0, 0.92, 0.26], elbowR: [0.2, 1.16, -0.28], handR: [0.42, 1.22, -0.26] }, // walks with a staff in the right hand
  hold: { elbowL: [0.14, 1.1, 0.27], handL: [0.3, 1.02, 0.08], elbowR: [0.16, 1.1, -0.26], handR: [0.32, 0.98, -0.06] },
  point: { chest: [0.05, 1.31, 0], head: [0.1, 1.63, 0], elbowR: [0.3, 1.34, -0.24], handR: [0.6, 1.38, -0.18], elbowL: [0.04, 1.13, 0.28], handL: [0.2, 1.0, 0.18], footL: [0.12, 0.05, 0.12], footR: [-0.12, 0.05, -0.12] }, // accuses with an outstretched arm
  drag: { chest: [0.02, 1.3, 0], head: [0.07, 1.62, 0], elbowL: [0.16, 1.2, 0.3], handL: [0.42, 1.18, 0.2], elbowR: [0.02, 1.12, -0.28], handR: [0.16, 0.96, -0.24] }, // a hand on the arm of another
  toga: { chest: [0.0, 1.32, 0], head: [0.03, 1.65, 0], elbowL: [0.06, 1.12, 0.29], handL: [0.3, 1.14, 0.16], elbowR: [0.1, 1.14, -0.29], handR: [0.32, 1.22, -0.26] },
  plead: { chest: [0.05, 1.29, 0], head: [0.13, 1.58, 0], elbowL: [0.18, 1.12, 0.28], handL: [0.42, 1.12, 0.24], elbowR: [0.18, 1.12, -0.28], handR: [0.42, 1.14, -0.24] }, // both hands open before the body
  rods: { elbowL: [0.12, 1.1, 0.27], handL: [0.24, 1.2, 0.2], elbowR: [0.0, 1.12, -0.29], handR: [0.08, 0.9, -0.28] }, // a bundle of rods on the left shoulder
  offer: { chest: [0.12, 1.25, 0], head: [0.25, 1.53, 0], elbowR: [0.32, 1.05, -0.24], handR: [0.54, 0.86, -0.16], elbowL: [0.14, 1.06, 0.28], handL: [0.32, 0.94, 0.2], footL: [0.12, 0.05, 0.12] }, // bends and holds out a hand to one on the ground
  lamp: { chest: [0.03, 1.3, 0], head: [0.08, 1.62, 0], elbowR: [0.2, 1.18, -0.26], handR: [0.4, 1.36, -0.16], elbowL: [0.12, 1.12, 0.26], handL: [0.32, 1.22, 0.02], footL: [0.12, 0.05, 0.12], footR: [-0.12, 0.05, -0.12] }, // carries a lamp, the other hand before the flame
  sit: { pelvis: [0, 0.17, 0], chest: [0.05, 0.54, 0], head: [0.1, 0.87, 0], kneeL: [0.34, 0.22, 0.33], footL: [0.36, 0.06, -0.1], kneeR: [0.34, 0.22, -0.33], footR: [0.46, 0.06, 0.1], elbowL: [0.12, 0.36, 0.3], handL: [0.32, 0.3, 0.12], elbowR: [0.12, 0.36, -0.3], handR: [0.32, 0.3, -0.1] },
  sitTalk: { pelvis: [0, 0.17, 0], chest: [0.04, 0.55, 0], head: [0.09, 0.88, 0], kneeL: [0.34, 0.22, 0.33], footL: [0.36, 0.06, -0.1], kneeR: [0.34, 0.22, -0.33], footR: [0.46, 0.06, 0.1], elbowL: [0.12, 0.38, 0.29], handL: [0.36, 0.42, 0.18], elbowR: [0.18, 0.44, -0.3], handR: [0.42, 0.62, -0.26] },
  side: { pelvis: [0, 0.17, 0], chest: [0.03, 0.54, 0.03], head: [0.07, 0.87, 0.05], kneeL: [0.4, 0.2, 0.12], footL: [0.12, 0.08, 0.42], kneeR: [0.42, 0.18, -0.1], footR: [0.3, 0.07, 0.3], elbowL: [0.12, 0.38, 0.27], handL: [0.34, 0.32, 0.06], elbowR: [-0.06, 0.34, -0.3], handR: [-0.08, 0.07, -0.34] }, // sits with the legs to one side, on one hand
  hug: { pelvis: [0, 0.17, 0], chest: [0.1, 0.52, 0], head: [0.17, 0.84, 0], kneeL: [0.4, 0.46, 0.12], footL: [0.42, 0.06, 0.12], kneeR: [0.4, 0.48, -0.12], footR: [0.46, 0.06, -0.12], elbowL: [0.24, 0.42, 0.25], handL: [0.46, 0.38, 0.05], elbowR: [0.24, 0.42, -0.25], handR: [0.46, 0.34, -0.03] }, // arms round the knees
  bench: { pelvis: [0, 0.46, 0], chest: [0.05, 0.86, 0], head: [0.12, 1.18, 0], kneeL: [0.42, 0.48, 0.15], footL: [0.46, 0.05, 0.14], kneeR: [0.42, 0.48, -0.15], footR: [0.42, 0.05, -0.15], elbowL: [0.12, 0.64, 0.29], handL: [0.36, 0.6, 0.12], elbowR: [0.16, 0.66, -0.28], handR: [0.4, 0.66, -0.14] },
  benchTalk: { pelvis: [0, 0.46, 0], chest: [0.03, 0.87, 0], head: [0.09, 1.2, 0], kneeL: [0.42, 0.48, 0.15], footL: [0.46, 0.05, 0.14], kneeR: [0.42, 0.48, -0.15], footR: [0.42, 0.05, -0.15], elbowL: [0.14, 0.66, 0.28], handL: [0.38, 0.72, 0.16], elbowR: [0.2, 0.76, -0.3], handR: [0.44, 0.94, -0.24] },
  stocks: { pelvis: [0, 0.16, 0], chest: [-0.05, 0.55, 0], head: [-0.02, 0.9, 0], kneeL: [0.43, 0.27, 0.15], footL: [0.8, 0.13, 0.15], kneeR: [0.43, 0.25, -0.15], footR: [0.8, 0.13, -0.15], elbowL: [0.12, 0.4, 0.27], handL: [0.34, 0.42, 0.13], elbowR: [0.14, 0.42, -0.28], handR: [0.3, 0.62, -0.13] }, // sits on the floor, the feet held; one hand raised a little
  stocks2: { pelvis: [0, 0.16, 0], chest: [-0.03, 0.55, 0], head: [-0.07, 0.89, 0], kneeL: [0.43, 0.29, 0.15], footL: [0.8, 0.13, 0.15], kneeR: [0.43, 0.24, -0.15], footR: [0.8, 0.13, -0.15], elbowL: [-0.02, 0.32, 0.3], handL: [0.12, 0.12, 0.32], elbowR: [0.12, 0.38, -0.27], handR: [0.32, 0.36, -0.08] },
  bars: { chest: [0.06, 1.29, 0], head: [0.13, 1.6, 0], elbowL: [0.2, 1.16, 0.26], handL: [0.36, 1.36, 0.16], elbowR: [0.2, 1.14, -0.26], handR: [0.36, 1.28, -0.16] }, // both hands on the bars
  kneel: { pelvis: [-0.32, 0.32, 0], chest: [0.14, 0.52, 0], head: [0.44, 0.5, 0], kneeL: [-0.04, 0.09, 0.15], footL: [-0.5, 0.07, 0.13], kneeR: [-0.04, 0.09, -0.15], footR: [-0.5, 0.07, -0.13], elbowL: [0.36, 0.26, 0.28], handL: [0.6, 0.07, 0.2], elbowR: [0.36, 0.26, -0.28], handR: [0.6, 0.07, -0.2] }, // has fallen down before someone
  wash: { pelvis: [-0.12, 0.44, 0], chest: [0.2, 0.78, 0], head: [0.4, 1.02, 0], kneeL: [0.28, 0.48, 0.16], footL: [0.24, 0.05, 0.17], kneeR: [0.08, 0.08, -0.15], footR: [-0.38, 0.08, -0.16], elbowL: [0.38, 0.64, 0.22], handL: [0.58, 0.72, 0.08], elbowR: [0.36, 0.6, -0.22], handR: [0.56, 0.56, -0.08] }, // on one knee, a cloth in the hands
};
const LOOKS = { man: { mantle: 0.62, long: true }, plain: { mantle: 0 }, bare: { mantle: 0, bare: true }, cloth: { mantle: 0.62, hood: true, long: true }, woman: { mantle: 0.62, hood: true, long: true }, maid: { mantle: 0, long: true }, toga: { mantle: 0.62, long: true }, child: { mantle: 0 } };
const LOW = ['sit', 'sitTalk', 'side', 'hug', 'bench', 'benchTalk', 'stocks', 'stocks2', 'kneel', 'wash'], STRIDE = ['walk', 'staff'];
const WOOL = ['#e6dac2', '#c8a26a', '#a24a34', '#4a6580', '#c58b3c', '#7a7c50', '#8c5736', '#dccdaa', '#6b5444', '#b06e62', '#6f828a', '#94795a', '#8a3440', '#d8b98a', '#5d7a68', '#a8865c'], HAIR = ['#2b1f18', '#1d1613', '#3a281c', '#2a2422', '#8d857c', '#4a3324'];
// the two are known by the same clothes at every stop
const PAUL = { robe: '#cdb88f', cloak: '#7f4334', hair: '#5d5148' }, SILAS = { robe: '#b98a4e', cloak: '#46627a', hair: '#2b1f18' }, JAILER = { robe: '#7d8454', cloak: '#5b4434', hair: '#3a281c' };
/** Marks each point as skin, hair, tunic or cloak, and evens out the borders, so that they run in smooth lines. */
function parted(g, P, mantle) {
  const X = g.attributes.position, [px, py] = (P.pelvis ?? STAND.pelvis), top = (P.chest ?? STAND.chest)[1] - 0.1;
  const c = g.attributes.color, t = g.attributes.aTint, n = c.count, ix = g.index.array; let w = new Float32Array(n * 4);
  const sleeve = mantle && py > 0.7, elbow = (P.elbowL ?? STAND.elbowL)[1] - 0.05; // the cloak covers the left arm down to the elbow
  for (let i = 0; i < n; i++) { const r = c.getX(i), k = t.getX(i) > 0.5 ? (r > 0.8 || r < 0.3 || (X.getX(i) > px + 0.05 && X.getZ(i) < 0.03 && X.getY(i) < top && X.getY(i) > py - 0.25) ? 2 : 3) : r < 0.15 ? 1 : 0; w[i * 4 + (sleeve && k === 2 && X.getZ(i) > 0.17 && X.getY(i) > elbow ? 3 : k)] = 1; }
  for (let pass = 0; pass < 5; pass++) { const s = w.slice(), m = new Float32Array(n).fill(1); for (let i = 0; i < ix.length; i += 3) for (let e = 0; e < 3; e++) { const a = ix[i + e], b = ix[i + ((e + 1) % 3)]; for (let k = 0; k < 4; k++) { s[a * 4 + k] += w[b * 4 + k]; s[b * 4 + k] += w[a * 4 + k]; } m[a]++; m[b]++; } for (let i = 0; i < n * 4; i++) s[i] /= m[i >> 2]; w = s; }
  g.setAttribute('aPart', new T.BufferAttribute(w, 4)); g.deleteAttribute('aTint'); return g;
}
/** Gives each point its place in the head (forward, up, sideways), so that the shader can draw a plain face without features. The head gets a natural height, and the toes of one who sits with straight legs point up. */
function finished(g, pose, P) {
  const J = { ...STAND, ...P }, [hx, hy, hz] = J.head, [cx, cy] = J.chest, l = Math.hypot(hx - cx, hy - cy) || 1, ux = (hx - cx) / l, uy = (hy - cy) / l, p = g.attributes.position, F = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) - hx, y = p.getY(i) - hy, z = p.getZ(i) - hz, f = x * uy - y * ux, v = x * ux + y * uy; F.set([f, v, z], i * 3); const k = 1 - smooth(0.15, 0.24, Math.hypot(f, v * 0.9, z)); if (k > 0) { const dv = v > -0.05 ? -(v + 0.05) * 0.17 * k : 0, df = f < 0 ? -f * 0.06 * k : 0; p.setXYZ(i, p.getX(i) + ux * dv + uy * df, p.getY(i) + uy * dv - ux * df, p.getZ(i) - z * 0.03 * k); }
    if (pose === 'stocks' || pose === 'stocks2') { const dx = p.getX(i) - 0.8, dy = p.getY(i) - 0.13; if (dx > -0.02) { const a = Math.min((dx + 0.02) / 0.07, 1) * 1.35, r = Math.max(dx, 0); p.setXYZ(i, 0.8 + r * Math.cos(a) * 0.9 - dy * Math.sin(a) * 0.6, 0.13 + r * Math.sin(a) * 1.15 + dy * Math.cos(a), p.getZ(i)); } }
  }
  const floor = ['sit', 'sitTalk', 'side'].includes(pose), cleft = ['hug', 'bench', 'benchTalk', 'stocks', 'stocks2'].includes(pose), tops = [[J.handL, J.elbowL], [J.handR, J.elbowR]];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    for (const [h, e] of tops) { const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], m = Math.hypot(...d), q = [x - h[0], y - h[1], z - h[2]], a = (q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / m, far = Math.hypot(...q); if (far < 0.085 && a > -0.035) { let nx = d[2] / m, nz = -d[0] / m; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl; const w = smooth(-0.035, 0.01, a), k = (q[0] * nx + q[2] * nz) * 0.38 * w, g2 = Math.max(a, 0) * 0.75 * w; x += (d[0] / m) * g2 - nx * k; y += (d[1] / m) * g2; z += (d[2] / m) * g2 - nz * k; } } // a flat hand, longer than wide
    if (cleft && x > 0.12 && y < (pose[0] === 'b' ? 0.75 : 0.62)) x -= 0.09 * smooth(0.12, 0.4, x) * (1 - smooth(0.0, 0.085, Math.abs(z))); // two knees under one robe
    if (floor && x > 0.1) { const f = smooth(0.1, 0.24, x); y *= mix(1, mix(0.62, 1, smooth(0.3, 0.52, y)), f); x += 0.05 * f; }
    if (floor || pose === 'hug' || pose === 'kneel') { const k = 1 - smooth(0.02, 0.3, y), l = Math.hypot(x - 0.16, z) || 1, q = pose === 'hug' ? 0.05 : 0.1; if (k > 0) { x += ((x - 0.16) / l) * q * k; z += (z / l) * q * k; y = Math.max(0.004, y * mix(1, 0.75, k)); } } // the robe spreads on the ground
    p.setXYZ(i, x, y, z);
  }
  g.setAttribute('aFace', new T.BufferAttribute(F, 3)); g.computeVertexNormals(); return g;
}
/** list: {pose, look, x, y, z, to: [x, z] or r, s, robe, cloak, hair, band, twist, nod, beard, cell}. What is not given is chosen from the place of the person. */
function folk(parent, M, list, cell, shapes, { cast = true } = {}) {
  const by = {}; for (const p of list) (by[`${p.pose}:${p.look ?? 'man'}:${p.cell ?? cell}`] ??= []).push(p);
  for (const [k, all] of Object.entries(by)) {
    const [pose, look, size] = k.split(':'), g = (shapes[k] ??= (() => {
      let P = POSES[pose]; const o = { ...LOOKS[look] };
      if (look === 'child') P = Object.fromEntries(Object.entries({ ...STAND, ...P }).map(([n, v]) => [n, [v[0] * 0.8, v[1] * 0.75, v[2] * 0.85]])); // a child has a larger head for its height
      if (LOW.includes(pose) || STRIDE.includes(pose)) o.long = false; if ((['walk', 'staff', 'wash'].includes(pose) && !['woman', 'maid', 'toga'].includes(look)) || pose.startsWith('stocks')) o.bare = true;
      return parted(finished(person(P, +size, o), pose, P), P, o.mantle);
    })()).clone(), tall = ({ ...STAND, ...POSES[pose] }.head[1] + 0.13) * (look === 'child' ? 0.77 : 1), cloak = [], head = [], v = [], band = [];
    const at = all.map((p, i) => {
      const h = (n) => hash(p.x * 3.7 + i * 0.13, p.z * 5.1 + n), pick = (l, n) => l[Math.floor(h(n) * l.length)], robe = p.robe ?? pick(WOOL, 1), other = p.cloak ?? pick(WOOL, 2), wrap = other === robe ? '#e6dac2' : other;
      cloak.push(...new T.Color(wrap).toArray()); head.push(...new T.Color(p.hair ?? (LOOKS[look].hood ? wrap : pick(HAIR, 3))).toArray()); v.push(p.twist ?? (h(4) - 0.5) * 0.5, p.nod ?? (h(5) - 0.5) * 0.7, p.beard ?? (['maid', 'child'].includes(look) ? 0 : 1), tall); band.push(...(p.band ? new T.Color(p.band).toArray() : [0, 0, 0]));
      return { p: [p.x, p.y ?? 0, p.z], r: [0, p.r ?? facing(p), 0], s: p.s ?? (look === 'child' ? 0.72 + h(7) * 0.3 : ['woman', 'maid'].includes(look) ? 0.9 + h(7) * 0.08 : 0.95 + h(7) * 0.1), c: robe };
    });
    for (const [n, l, z] of [['aCloak', cloak, 3], ['aHead', head, 3], ['aVar', v, 4], ['aBand', band, 3]]) g.setAttribute(n, new T.InstancedBufferAttribute(new Float32Array(l), z));
    parent.add(instances(g, M.folk, at, { cast }));
  }
}
const facing = (p) => -Math.atan2(p.to[1] - p.z, p.to[0] - p.x);
/** A person: pose, look, place, the point they look at. */
const P = (pose, look, x, z, to, o = {}) => ({ pose, look, x, z, to, ...o });
const onGround = (l) => l.map((p) => ({ y: ground(p.x, p.z), ...p }));
/** The place of a thing that a person holds, measured in the body of that person: x forward, z to the left hand. */
const held = (p, q, r = [0, 0, 0]) => matrix({ p: [p.x, p.y ?? 0, p.z], r: [0, p.r ?? facing(p), 0], s: p.s ?? 1 }).multiply(matrix({ p: q, r }));
/** Places for a crowd: at least `gap` apart, inside `ok`, as many as fit up to n. */
function scatter(seed, n, box, gap, ok) { const r = random(seed), l = []; for (let i = 0; i < n * 60 && l.length < n; i++) { const x = r.range(box[0], box[1]), z = r.range(box[2], box[3]); if (ok(x, z) && !l.some((p) => Math.hypot(p[0] - x, p[1] - z) < gap)) l.push([x, z]); } return l; }

/** Four-legged animals, from a few measures. */
function beast({ h, l, w, neck, head, ear, horn, tail, cell }) {
  const { limb, egg, join } = sdf, b = h - w * 0.6, H = [l * 0.5 + neck[0], b + neck[1], 0], parts = [join(0.06, egg(0, b, 0, l * 0.52, w * 0.62, w * 0.5), egg(l * 0.3, b + 0.02, 0, l * 0.24, w * 0.62, w * 0.48), egg(-l * 0.32, b + 0.02, 0, l * 0.24, w * 0.58, w * 0.5), limb([l * 0.36, b + w * 0.15, 0], [H[0] - head * 0.2, H[1], 0], w * 0.36, w * 0.2), limb([H[0] - head * 0.2, H[1], 0], [H[0] + head * 0.75, H[1] - head * 0.45, 0], w * 0.23, w * 0.13))];
  for (const x of [l * 0.36, -l * 0.38]) for (const z of [w * 0.26, -w * 0.26]) parts.push(limb([x, b - w * 0.2, z], [x + (z > 0 ? 0.03 : -0.03), 0.03, z], w * 0.17, w * 0.08));
  for (const s of [1, -1]) { parts.push(limb([H[0] - head * 0.22, H[1] + w * 0.1, s * w * 0.12], [H[0] - head * 0.3 + ear[0], H[1] + w * 0.1 + ear[1], s * (w * 0.12 + ear[2])], 0.03, 0.014)); if (horn) parts.push(limb([H[0] - head * 0.12, H[1] + w * 0.15, s * w * 0.09], [H[0] + head * 0.05, H[1] + horn, s * w * 0.36], 0.034, 0.012)); }
  parts.push(limb([-l * 0.5, b + w * 0.3, 0], [-l * 0.5 + tail[0], b + tail[1], 0], 0.03, 0.02));
  return tinted(sculpt(join(0.035, ...parts), [-l * 0.9, -0.05, -w], [H[0] + head * 1.2, H[1] + Math.max(horn ?? 0, ear[1]) + 0.15, w], cell), (c, x, y) => c.setScalar((y < h * 0.22 ? 0.55 : 1) * (0.86 + 0.28 * hash(Math.floor(x * 9), Math.floor(y * 9)))));
}
const donkey = () => beast({ h: 1.12, l: 1.25, w: 0.42, neck: [0.24, 0.44], head: 0.36, ear: [-0.05, 0.26, 0.05], tail: [-0.12, -0.5], cell: 0.05 }), ox = () => beast({ h: 1.42, l: 1.75, w: 0.72, neck: [0.24, 0.16], head: 0.46, ear: [-0.02, 0.0, 0.16], horn: 0.34, tail: [-0.12, -0.75], cell: 0.07 });

// ---------------------------------------------------------------- things: lamps, jars, bread, chains
const jar = () => lathe([[0, 0], [0.07, 0.005], [0.15, 0.1], [0.19, 0.24], [0.18, 0.37], [0.11, 0.48], [0.07, 0.52], [0.07, 0.58], [0.1, 0.61], [0.095, 0.625], [0.06, 0.6], [0.055, 0.5], [0, 0.45]], 18), bowl = (n = 18) => lathe([[0, 0], [0.06, 0], [0.07, 0.012], [0.13, 0.05], [0.16, 0.1], [0.15, 0.1], [0.11, 0.05], [0, 0.03]], n), jug = () => lathe([[0, 0], [0.05, 0], [0.09, 0.06], [0.095, 0.13], [0.05, 0.21], [0.035, 0.25], [0.05, 0.28], [0.04, 0.28], [0.025, 0.24], [0, 0.2]], 16), wineJar = () => lathe([[0, 0], [0.025, 0], [0.05, 0.12], [0.14, 0.38], [0.16, 0.6], [0.1, 0.76], [0.05, 0.82], [0.05, 0.98], [0.07, 1.0], [0.05, 1.0], [0.035, 0.9], [0, 0.8]], 14);
/** A small clay lamp with a round body and a spout towards +x. The flame stands at (0.085, 0.035, 0). */
const lampParts = (put, M, q = [0, 0, 0]) => { put(lathe([[0, 0], [0.028, 0], [0.042, 0.013], [0.036, 0.026], [0.02, 0.022], [0, 0.021]], 14), M.clay, q); put(softBox(0.055, 0.019, 0.026, 0.008), M.clay, [q[0] + 0.06, q[1] + 0.014, q[2]]); put(new T.TorusGeometry(0.014, 0.004, 5, 10), M.clay, [q[0] - 0.048, q[1] + 0.016, q[2]]); };
const TIP = [0.085, 0.032, 0];
/** A round loaf, cut on top into eight parts. */
const loaf = () => sheet(32, 7, (u, v) => { const a = u * 2 * PI, r = 0.13 * Math.sin(Math.min(v * 1.25, 1) * PI / 2) * (1 - 0.0 * v), groove = Math.pow(Math.abs(Math.cos(a * 4)), 14) * smooth(0, 0.25, v); return [Math.cos(a) * r * (1 - 0.04 * groove), 0.07 * Math.sqrt(Math.max(0, 1 - (r / 0.135) ** 2)) * (1 - 0.4 * groove) * (v > 0.8 ? 1 - (v - 0.8) * 5 : 1), Math.sin(a) * r * (1 - 0.04 * groove), u * 0.6, v * 0.3]; }, true);
/** A chain through the given points; each link is turned a quarter against the one before it. */
function chain(list, M) {
  const at = []; for (const pts of list) { const c = new T.CatmullRomCurve3(pts.map((p) => V(...p))), n = Math.max(2, Math.round(c.getLength() / 0.052)); for (let i = 0; i < n; i++) { const a = c.getPointAt(i / n), b = c.getPointAt((i + 1) / n); at.push(between([a.x, a.y, a.z], [b.x, b.y, b.z], 1.28, 1.28).multiply(matrix({ r: [i % 2 ? PI / 2 : 0, 0, 0], s: [0.066 / 0.066 * 1.32, 0.05, 0.05] }))); } }
  const g = new T.TorusGeometry(0.36, 0.11, 5, 9).scale(1, 0.72, 1), m = new T.InstancedMesh(g, M.iron, at.length); at.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; return m;
}
/** Soft dark round patches under feet and jars. list: [x, y, z, radius, strength]. */
function blobs(root, list) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vUv; varying float vK; void main(){ vUv = uv * 2. - 1.; vK = instanceMatrix[1][1]; vec4 p = instanceMatrix * vec4(position.x, 0., position.z, 1.); gl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: 'varying vec2 vUv; varying float vK; void main(){ float r = clamp(1. - length(vUv), 0., 1.); gl_FragColor = vec4(.03, .02, .015, smoothstep(0., .9, r) * vK); }' });
  const o = instances(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), m, list.map(([x, y, z, r, k]) => ({ p: [x, y + 0.025, z], s: [r, k, r] })), { cast: false, receive: false }); o.renderOrder = 1; root.add(o);
}
/** Trees: a few stems and leaves on small cards. list: [x, y, z, height, kind]. kind 0: broad crown, 1: small and round, 2: slender. */
function trees(root, M, list, rnd, { cards = 34, tones = ['#a9b87a', '#8fa062', '#7a8c50', '#b9c47e'] } = {}) {
  const b = new Batch(), leaf = [];
  for (const [x, y, z, h, kind = 0] of list) {
    const w = [0.42, 0.34, 0.09][kind], low = [0.42, 0.36, 0.12][kind], n = kind === 0 ? 6 : kind === 1 ? 3 : 1;
    if (h > 0) for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n + hash(x, z) * 6, r = h * w * (kind === 2 ? 0 : 0.55), top = [x + Math.cos(a) * r, y + h * (low + 0.24), z + Math.sin(a) * r]; b.add(spar([[x, y - 0.2, z], [x + Math.cos(a) * r * 0.16, y + h * low * 0.8, z + Math.sin(a) * r * 0.16], top], (t) => h * mix(0.04, 0.012, t), 6, 6), M.bark); }
    for (let i = 0; i < cards * (kind === 0 ? 2.2 : 1); i++) { const a = rnd.range(0, 6.28), v = rnd.next(), e = Math.sqrt(rnd.next()), r = h * w * e * Math.sin(PI * (0.12 + 0.88 * v)) ** 0.6; leaf.push({ p: [x + Math.cos(a) * r, y + h * mix(low, 0.98, v), z + Math.sin(a) * r], r: [rnd.range(-1, 1), rnd.range(0, 6), rnd.range(-1, 1)], s: h * (kind === 2 ? 0.16 : 0.24) * rnd.range(0.7, 1.25), c: rnd.pick(tones) }); }
  }
  b.build(root); root.add(instances(new T.PlaneGeometry(1, 1), M.leaf, leaf));
}

// ---------------------------------------------------------------- the land. Fine cells only where the visitor comes near
const run = (a, b, d) => steps(a, b, Math.max(1, Math.round((b - a) / d))).slice(0, -1);
const GX = [-1900, -1550, -1280, -1080, -950, -880, -845, -826, ...run(-816, -764, 2.4), -764, -755, -742, -722, -695, -655, -610, ...run(-570, 520, 45), 520, 545, 570, 590, 610, 640, 670, 700, 725, 745, 760, 775, 790, 805, 820, 840, 870, 920, 990, 1090, 1250, 1500, 1900];
const GZ = [-1900, -1500, -1250, -1050, -930, -850, ...run(-800, -160, 36), -160, -120, -90, -62, -46, -20, 0, 20, 46, 62, 72, ...run(78, 116, 2.5), 116, 126, 140, 160, 185, 215, 250, 300, 350, 400, ...run(440, 730, 32), 730, 800, 900, 1050, 1300, 1600, 1900];
let heights = null;
const heightGrid = () => (heights ??= GZ.map((z) => GX.map((x) => ground(x, z))));
const slot = (l, v) => { let a = 0, b = l.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (l[m] <= v) a = m; else b = m; } return [a, clamp((v - l[a]) / (l[a + 1] - l[a]))]; };
/** Height of the drawn ground, on its triangles, so that nothing floats or sinks. */
function onLand(x, z) { const h = heightGrid(), [i, u] = slot(GX, x), [j, v] = slot(GZ, z), a = h[j][i], b = h[j][i + 1], c = h[j + 1][i], d = h[j + 1][i + 1]; return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
/** Walks along a line on the ground: [x, z, direction x, direction z, way so far]. */
function along(line, step) {
  const out = []; let s = 0; for (let i = 0; i < line.length - 1; i++) { const [ax, az] = line[i], [bx, bz] = line[i + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / step)); for (let k = 0; k < n; k++) out.push([mix(ax, bx, k / n), mix(az, bz, k / n), (bx - ax) / l, (bz - az) / l, s + (l * k) / n]); s += l; } const e = line[line.length - 1], q = out[out.length - 1]; out.push([e[0], e[1], q[2], q[3], s]); return out;
}
const curved = (line, n) => new T.CatmullRomCurve3(line.map(([x, z]) => V(x, 0, z)), false, 'centripetal').getSpacedPoints(n).map((p) => [p.x, p.z]);
const WAY = curved(ROAD, 260), RING = [...WALLS, WALLS[0]];
const inWalls = (x, z) => { let k = false; for (let i = 0, j = WALLS.length - 1; i < WALLS.length; j = i++) { const [a, b] = WALLS[i], [c, d] = WALLS[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) k = !k; } return k; };
const toLine = (line, x, z) => { let m = 1e9; for (let i = 0; i < line.length - 1; i++) { const [ax, az] = line[i], [bx, bz] = line[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return m; };
/** Water that mirrors the sky and glitters towards the sun. */
const waterMat = (U, { still = 1, deep = [0.05, 0.075, 0.055] } = {}) => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...U, uStill: { value: still }, uDeep: { value: V(...deep) } }, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }', fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform vec3 uSunCol, uDeep; uniform float uTime, uStill; ${SKY}
  void main(){ vec3 e = cameraPosition - vP; float l = length(e); e /= l; float w = uStill / (1. + l * .012); vec2 f = vec2(uTime * .02, uTime * .05); vec2 a = texture2D(uNoise, vP.xz * vec2(.17, .1) + f).rg + texture2D(uNoise, vP.xz * vec2(.8, .5) - f.yx * 1.6).gr * .7 - vec2(.85); vec3 n = normalize(vec3(a.x * w * .26, 1., a.y * w * .26));
    float fr = .03 + .97 * pow(1. - max(dot(n, e), 0.), 5.); vec3 r = reflect(-e, n); r.y = abs(r.y); vec3 c = mix(uDeep * (uSunCol * max(uSunDir.y, .1) * 1.4 + uMid), skyAt(r) * .9, fr); float g = pow(max(dot(r, uSunDir), 0.), 90.); c += uSunCol * g * 2.2 * smoothstep(.1, .6, a.x + a.y + .5);
    gl_FragColor = vec4(hazed(c, vP), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }` });
function earth(root, M, U) {
  const h = heightGrid(), nx = GX.length - 1, nz = GZ.length - 1, pos = [], uv = [], idx = [], g = new T.BufferGeometry();
  GZ.forEach((z, j) => GX.forEach((x, i) => { pos.push(x, h[j][i], z); uv.push(x / 5, z / 5); })); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const dry = new T.Color('#d8c890'), green = new T.Color('#8f9a56'), rock = new T.Color('#b8a184'), dust = new T.Color('#d3b48a'), wet = new T.Color('#6d7440'), N = g.attributes.normal;
  tinted(g, (c, x, y, z, i) => { const n = lumps(x * 1.8, z * 1.8) + 0.35 * lumps(x * 4 + 40, z * 4), town = inWalls(x, z) && y < 60 ? 1 : 0; c.copy(dry).lerp(green, smooth(-0.35, 0.5, n) * 0.9); c.lerp(rock, smooth(0.93, 0.8, N.getY(i)) + 0.5 * smooth(90, 180, y)); c.lerp(dust, town * 0.75); c.lerp(wet, smooth(-3.4, -4.9, y) * smooth(260, 460, z)); if (Math.abs(x + 790) < 60) { c.lerp(green, 0.55); const d = Math.abs(x - stream(z)); c.lerp(rock, smooth(8.6, 6.6, d) * 0.8); } c.multiplyScalar(1.25); });
  root.add(mesh(g, M.land, false));
  // mountains round the plain, highest in the south-west
  const ridge = sheet(120, 3, (u, v) => { const a = u * 2 * PI, sw = Math.max(0, Math.cos(a - 2.45)), top = 90 + 330 * sw ** 3 + 120 * Math.max(0, Math.cos(a - 5.3)) ** 2 + 70 * (Math.sin(a * 7) * 0.5 + 0.5) * (0.5 + 0.5 * Math.sin(a * 17 + 1)), r = 1880 + 260 * v; return [Math.cos(a) * r, -20 + top * Math.sin((v * PI) / 2) * (0.86 + 0.14 * Math.sin(a * 43 + v * 3)), Math.sin(a) * r, u * 60, v * 8]; }, true);
  tinted(ridge, (c, x, y) => c.set('#8b8a72').multiplyScalar(0.8 + 0.4 * hash(Math.round(x), Math.round(y)))); root.add(mesh(ridge, M.land, false));
  root.add(mesh(tinted(new T.PlaneGeometry(30000, 30000).rotateX(-PI / 2).translate(0, -24, 0), (c) => c.set('#a09a70')), M.land, false)); // under the edge, for the view from above on a phone
  // the marsh in the south
  const marsh = mesh(new T.PlaneGeometry(3700, 1500).rotateX(-PI / 2).translate(0, LEVEL, 1190), waterMat(U, { still: 0.55 }), false); marsh.receiveShadow = false; root.add(marsh);
  const r = random(5), tufts = []; for (let i = 0; i < 1500 && tufts.length < 620; i++) { const x = r.range(-900, 1250), z = r.range(430, 960), y = onLand(x, z); if (y < LEVEL + 1.1 && y > LEVEL - 0.9) tufts.push({ p: [x, Math.max(y, LEVEL) + 0.8, z], r: [0, r.range(0, 3), 0], s: [r.range(5, 12), r.range(1.8, 3), 4], c: r.pick(['#b7a860', '#9a9550', '#c6b678', '#84894a']) }); }
  root.add(instances(reeds(), M.reed, tufts, { cast: false }));
}
/** A tuft of reeds: thin leaning blades, one metre high and one metre wide. */
function reeds(n = 16) { const pos = [], col = [], r = random(8); for (let i = 0; i < n; i++) { const x = r.range(-0.5, 0.5), z = r.range(-0.3, 0.3), w = r.range(0.006, 0.014), t = r.range(-0.12, 0.12), h = r.range(0.55, 1) - 0.5; pos.push(x - w, -0.5, z, x + w, -0.5, z, x + t, h, z + r.range(-0.1, 0.1)); for (const k of [0.45, 0.45, 1.1]) col.push(k, k, k); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Array(n * 6).fill(0), 2)); g.computeVertexNormals(); return g; }
/** Ribbon on the ground: a road or a street. */
const ribbon = (line, half, lift, scale = 5) => { const L = along(line, 9); return sheet(4, L.length - 1, (u, v) => { const [x, z, dx, dz, s] = L[Math.round(v * (L.length - 1))], k = (u - 0.5) * 2 * half, px = x - dz * k, pz = z + dx * k; return [px, onLand(px, pz) + lift + 0.1 * (1 - (2 * u - 1) ** 2), pz, (k + half) / scale, s / scale]; }, true); };
// the row of houses round the market place stays free of the scattered houses
const nearSquare = (x, z) => Math.abs(x) < 62 && z > -36 && z < 46;

function cityWall(root, M) {
  const b = new Batch(), merlon = [], L = along(RING, 13), gates = [[600, -20], [-560, 30]];
  L.forEach(([x, z, dx, dz], i) => { const n = L[i + 1]; if (!n) return; if (gates.some(([a, c]) => Math.hypot((x + n[0]) / 2 - a, (z + n[1]) / 2 - c) < 13)) return; const a = [x, onLand(x, z), z], c = [n[0], onLand(n[0], n[1]), n[1]], y0 = Math.min(a[1], c[1]) - 1.5, y1 = (a[1] + c[1]) / 2 + 7.2, w = Math.hypot(c[0] - a[0], c[2] - a[2]) + 0.4, r = -Math.atan2(dz, dx); b.add(new T.BoxGeometry(w, y1 - y0, 2.2), M.cityWall, { p: [(a[0] + c[0]) / 2, (y0 + y1) / 2, (a[2] + c[2]) / 2], r: [0, r, 0] }, 1 / 4.5);
    if ((x > 420 && z > -300 && z < 330) || (x < -380 && z < 200 && z > -200)) for (let k = 0; k < 5; k++) merlon.push({ p: [mix(a[0], c[0], (k + 0.5) / 5) + dz * 0.8, y1 + 0.55, mix(a[2], c[2], (k + 0.5) / 5) - dx * 0.8], r: [0, r, 0], s: [1.35, 1.15, 0.6] });
    if (i % 6 === 3) b.add(new T.BoxGeometry(6.6, 12.6, 6.6), M.cityWall, { p: [(a[0] + c[0]) / 2, a[1] + 4.6, (a[2] + c[2]) / 2], r: [0, r, 0] }, 1 / 4.5); });
  // two gates on the road, each with two towers and one arch
  for (const [x, z, r] of [[600, -20, -0.42], [-560, 30, 0.12]]) { const y = onLand(x, z), at = matrix({ p: [x, y, z], r: [0, r, 0] }), put = local(b, at), T8 = 1 / 4.5;
    for (const s of [1, -1]) { put(new T.BoxGeometry(8.4, 17, 8), M.cityWall, [0, 6.5, s * 7.6], [0, 0, 0], 1, T8); put(new T.BoxGeometry(9, 0.5, 8.6), M.cityWall, [0, 12.6, s * 7.6], [0, 0, 0], 1, T8); for (let k = 0; k < 4; k++) for (const e of [1, -1]) { put(new T.BoxGeometry(0.7, 1.3, 1.3), M.cityWall, [e * 3.9, 15.6, s * 7.6 - 3.2 + k * 2.1], [0, 0, 0], 1, T8); put(new T.BoxGeometry(1.3, 1.3, 0.7), M.cityWall, [-3.2 + k * 2.1, 15.6, s * 7.6 + e * 3.6], [0, 0, 0], 1, T8); } for (const e of [1, -1]) put(new T.BoxGeometry(0.1, 1.7, 0.5), M.black, [e * 4.18, 8.6, s * 7.6]); }
    const sh = new T.Shape(); sh.moveTo(-3.7, 0); sh.lineTo(-3.7, 10.2); sh.lineTo(3.7, 10.2); sh.lineTo(3.7, 0); sh.lineTo(2.5, 0); sh.lineTo(2.5, 4.4); sh.absarc(0, 4.4, 2.5, 0, PI, false); sh.lineTo(-2.5, 0); put(new T.ExtrudeGeometry(sh, { depth: 5.4, bevelEnabled: false, curveSegments: 12 }).translate(0, 0, -2.7), M.cityWall, [0, -0.2, 0], [0, PI / 2, 0], 1, T8); for (let k = 0; k < 3; k++) for (const e of [1, -1]) put(new T.BoxGeometry(0.7, 1.2, 1.4), M.cityWall, [e * 2.3, 10.6, (k - 1) * 2.4], [0, 0, 0], 1, T8); }
  b.build(root, { cast: false }); root.add(instances(new T.BoxGeometry(1, 1, 1), M.cityWall, merlon, { cast: false }));
}
const gable = () => { const g = new T.BufferGeometry(), p = [], uv = [], q = (a, b, c, d, w, h) => { for (const [v, t] of [[a, [0, 0]], [b, [w, 0]], [c, [w, h]], [a, [0, 0]], [c, [w, h]], [d, [0, h]]]) { p.push(...v); uv.push(...t); } }, e = 0.56, r = 0.54; q([-r, 0, e], [r, 0, e], [r, 0.5, 0], [-r, 0.5, 0], 9, 5); q([r, 0, -e], [-r, 0, -e], [-r, 0.5, 0], [r, 0.5, 0], 9, 5); q([-r, 0, -e], [r, 0, -e], [r, 0, e], [-r, 0, e], 1, 1); for (const s of [1, -1]) { const a = [s * 0.5, 0, -0.5 * s], b = [s * 0.5, 0, 0.5 * s], c = [s * 0.5, 0.45, 0]; p.push(...(s > 0 ? [...[0.5, 0, 0.5], ...[0.5, 0, -0.5], ...c] : [...a, ...b, ...c])); uv.push(0, 0, 1, 0, 0.5, 1); } g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g; };
const PAINT = ['#f1e2c6', '#e7cfa6', '#dcb98c', '#efe6d4', '#d9a988', '#e2c39a', '#cfa27c', '#f4ead8'], TILES = ['#e8a27c', '#d98c66', '#f0b28c', '#c97c5a', '#e09a78'];
/** The town: plain houses with tiled roofs, along streets that follow the road. */
function town(root, M) {
  const r = random(41), wall = [], roof = [], dark = [], shrub = [], taken = [];
  for (let gx = -500; gx < 600; gx += 19) for (let gz = -300; gz < 420; gz += 17) {
    const street = Math.abs(((gx + 1000) % 95) - 8) < 7, x = gx + r.range(-2.5, 2.5), z = gz + r.range(-2, 2) + (z0(gx)), y = onLand(x, z); if (street || !inWalls(x, z) || toLine(RING, x, z) < 16 || nearSquare(x, z) || toLine(WAY, x, z) < 11 || y > 62) continue;
    const far = Math.hypot(x, z * 1.2); if (r.next() < 0.1 + 0.5 * smooth(260, 560, far) + 0.35 * smooth(8, 60, y)) { if (r.next() < 0.6) shrub.push([x, y, z, r.range(3, 7)]); continue; }
    const w = r.range(9, 16), d = r.range(7.5, 11.5), h = r.range(3.4, 6.6), a = r.next() < 0.3 ? PI / 2 : 0, q = r.range(-0.05, 0.05); taken.push([x, z]);
    wall.push({ p: [x, y + h / 2 - 1, z], r: [0, a + q, 0], s: [w, h + 2, d], c: r.pick(PAINT) }); roof.push({ p: [x, y + h - 0.02, z], r: [0, a + q, 0], s: [w, d * 0.5, d], c: r.pick(TILES) });
    for (let k = 0; k < 2; k++) dark.push({ p: [x + (a ? d / 2 + 0.02 : r.range(-w / 3, w / 3)), y + (k ? h * 0.66 : 1.05), z + (a ? r.range(-w / 3, w / 3) : d / 2 + 0.02)], r: [0, a + q, 0], s: k ? [0.8, 0.9, 0.06] : [1.2, 2.1, 0.06] });
  }
  root.add(instances(new T.BoxGeometry(1, 1, 1), M.walls, wall, { cast: false }), instances(gable(), M.roofs, roof, { cast: false }), instances(new T.BoxGeometry(1, 1, 1), M.black, dark, { cast: false }));
  const tree = [], bush = random(77); for (const [x, y, z, h] of shrub) tree.push({ p: [x, y + h * 0.4, z], s: [h * 0.7, h * 0.9, h * 0.7], c: bush.pick(['#6f7a48', '#5f6d42', '#808a52']) });
  for (let i = 0; i < 520; i++) { const x = bush.range(-1150, 1150), z = bush.range(-900, 520); if (inWalls(x, z) || toLine(WAY, x, z) < 16 || toLine(RING, x, z) < 14 || Math.abs(x + 790) < 50 || (x > 690 && x < 960 && z > 20 && z < 290) || (x > 380 && x < 760 && z > 250)) continue; const h = bush.range(3.5, 8.5); tree.push({ p: [x, onLand(x, z) + h * 0.27, z], s: [h * 0.8, h * 0.85, h * 0.8], c: bush.pick(['#74804a', '#5e6b3e', '#8a9058', '#69733f']) }); }
  root.add(instances(clod(3, 0), M.bush, tree, { cast: false })); // seen from far away only
}
const z0 = (x) => -12 * smooth(150, 600, Math.abs(x));
/** Light in the windows of the town, at dusk. */
function windows(root, clock) { const r = random(9), l = []; for (let i = 0; i < 700 && l.length < 120; i++) { const x = r.range(-480, 570), z = r.range(-250, 390); if (inWalls(x, z) && !nearSquare(x, z) && Math.abs(((x + 1000) % 95) - 8) < 9) l.push({ p: [x, onLand(x, z) + r.range(1.6, 4.4), z], size: r.range(4.5, 9), color: r.pick(['#ffb050', '#ff9a40', '#ffc878']), seed: r.next() }); } root.add(halos(l, clock, 2.6)); }
function brook(root, M, U) {
  const L = steps(-1500, 1100, 220); root.add(mesh(sheet(2, L.length - 1, (u, v) => { const z = L[Math.round(v * (L.length - 1))], x = stream(z) + (u - 0.5) * 13; return [x, land(stream(z), z) - 0.5, z, u, v]; }, true), waterMat(U, { still: 1.1, deep: [0.06, 0.1, 0.07] }), false));
}

// ---------------------------------------------------------------- the river place outside the gate
const RIVER_AT = (f, l) => [-799.5 + 0.93 * f - 0.369 * l, 97 - 0.369 * f - 0.93 * l]; // f metres in front of the visitor, l metres to the left
const atRiver = () => {
  const c = RIVER_AT(8.4, 0), at = (f, r, pose, look, o = {}) => { const [x, z] = RIVER_AT(f, r); return P(pose, look, x, z, o.to ?? c, o); }, purple = '#7d2f5e';
  const l = [at(9.3, 1.9, 'sitTalk', 'man', { ...PAUL, twist: 0, nod: 0 }), at(10.2, 0.75, 'sit', 'man', { ...SILAS, twist: 0.1 }), at(8.0, 3.0, 'hug', 'plain', { robe: '#7a7c50', hair: '#2b1f18' }),
    at(9.0, -1.75, 'side', 'woman', { robe: '#e6dac2', cloak: purple, twist: 0, nod: 0.1, to: RIVER_AT(9.3, 1.9) }), at(7.4, -2.5, 'sit', 'woman', { robe: '#4a6580', cloak: '#dccdaa', to: RIVER_AT(9.2, 1.4) }), at(10.4, -0.7, 'hug', 'woman', { robe: '#a24a34', cloak: '#d8b98a' }), at(10.6, -2.5, 'side', 'maid', { robe: '#5d7a68', hair: '#2b1f18', to: RIVER_AT(9.2, 1.4) }), at(9.6, -3.9, 'sit', 'woman', { robe: '#c58b3c', cloak: '#6f828a', to: RIVER_AT(9.2, 1.4) }), at(8.9, -2.75, 'sit', 'child', { robe: '#dccdaa', to: RIVER_AT(9.2, 1.4), s: 0.7 }),
    at(12.0, 1.5, 'arms', 'woman', { robe: '#94795a', cloak: '#b06e62' }), at(12.4, 0.65, 'hold', 'woman', { robe: '#d8b98a', cloak: '#6f828a' })];
  return l.map((p) => ({ ...p, y: onLand(p.x, p.z) - 0.02 }));
};
function riverPlace(g, M, r, clock) {
  const list = [[13.6, 5.6, 8.5, 0], [15.5, -4.2, 9.5, 0], [23, 9, 10, 0], [27, -7, 9, 0], [32, 2.4, 8, 0], [11, -11, 8, 0], [21, -14, 9.5, 0], [38, 14, 10, 0], [41, -9, 9, 0], [4.8, 8.2, 8.4, 0]].map(([f, q, h, k]) => { const [x, z] = RIVER_AT(f, q); return [x, onLand(x, z) - 0.1, z, h, k]; }).filter(([x, , z]) => Math.abs(x - stream(z)) > 6.6); trees(g, M, list, r, { cards: 40, tones: ['#b4c478', '#98ac60', '#7f9450', '#c6d088'] });
  const t = []; for (let i = 0; i < 900 && t.length < 190; i++) { const z = r.range(55, 128), s = r.next() < 0.5 ? 1 : -1, d = r.range(4.9, 6.6), x = stream(z) + s * d; const f = (x + 799.5) * 0.93 - (z - 97) * 0.369, q = -(x + 799.5) * 0.369 - (z - 97) * 0.93; if (s < 0 && Math.abs(q) < 3.6 && f > 6) continue; t.push({ p: [x, onLand(x, z) + 0.42, z], r: [0, r.range(0, 3), 0], s: [r.range(0.7, 1.4), r.range(0.8, 1.5), 0.9], c: r.pick(['#a9b86a', '#8fa257', '#c2c07c']) }); } g.add(instances(reeds(22), M.reed, t));
  const st = [], tone = ['#b8ab96', '#9f9484', '#cbbfa8']; for (let i = 0; i < 150; i++) { const z = r.range(76, 112), s = r.next() < 0.75 ? -1 : 1, d = r.range(4.6, 7.6), x = stream(z) + s * d, k = r.range(0.12, 0.42); st.push({ p: [x, onLand(x, z) - k * 0.08, z], r: [r.range(0, 3), r.range(0, 3), 0], s: [k * 1.4, k * 0.8, k], c: r.pick(tone) }); } g.add(instances(clod(4, 1), M.stone, st));
  const grass = []; for (let i = 0; i < 900; i++) { const [x, z] = RIVER_AT(r.range(3.4, 17), r.range(-9, 9)); if (Math.abs(x - stream(z)) < 6.8) continue; grass.push({ p: [x, onLand(x, z) + 0.09, z], r: [0, r.range(0, 3), 0], s: [r.range(0.25, 0.6), r.range(0.16, 0.34), 0.5], c: r.pick(['#b8c070', '#9aa85a', '#cfc684']) }); } g.add(instances(reeds(12), M.reed, grass, { cast: false }));
  const b = new Batch(), [jx, jz] = RIVER_AT(7.6, -1.5); b.add(jar(), M.clay, { p: [jx, onLand(jx, jz), jz], s: 0.8 }, 1); const [bx, bz] = RIVER_AT(8.4, 0.2); b.add(lathe([[0, 0], [0.13, 0], [0.19, 0.1], [0.2, 0.17], [0.18, 0.16], [0.12, 0.03], [0, 0.03]], 16), M.wood, { p: [bx, onLand(bx, bz), bz] }, 3); b.build(g);
}

// ---------------------------------------------------------------- the road before the city
const onRoad = () => {
  const at = (d, o) => { const L = along(WAY, 1), i = L.findIndex((p) => Math.hypot(p[0] - 600, p[1] + 20) > 5 && p[4] > 0 && Math.abs(p[4] - (L0() - d)) < 0.8), p = L[i]; return [p[0] - p[3] * o, p[1] + p[2] * o, p[0] + p[2] * 20, p[1] + p[3] * 20]; };
  const put = (d, o, pose, look, extra = {}) => { const [x, z, tx, tz] = at(d, o); return P(pose, look, x, z, extra.back ? [2 * x - tx, 2 * z - tz] : [tx, tz], extra); };
  return { list: [put(341.6, -1.0, 'staff', 'man', { ...PAUL, twist: 0 }), put(340.9, 0.3, 'walk', 'man', { ...SILAS }), put(338.6, -0.7, 'walk', 'plain', { robe: '#c9b487' }), put(339.4, 1.5, 'staff', 'cloth', { robe: '#e6dac2', cloak: '#6b5444', hair: '#cfc4b0' }), put(322, 2.4, 'walk', 'woman', { back: true }), put(320.8, 3.1, 'walk', 'maid', { back: true }), put(292, -1.4, 'walk', 'plain'), put(290, 0.2, 'walk', 'cloth'), put(232, 1, 'staff', 'man', { back: true }), put(190, -1, 'walk', 'man')].map((p) => ({ ...p, y: onLand(p.x, p.z) + 0.16 })), donkey: at(294.5, -0.2), cart: at(302, 1.7) };
};
let L0v = 0; const L0 = () => (L0v ||= along(WAY, 1).find((p) => Math.hypot(p[0] - 600, p[1] + 20) < 1.4)?.[4] ?? 0);
function onTheWay(g, M, r) {
  const { donkey: d, cart: c } = onRoad(), b = new Batch(), ry = (q) => -Math.atan2(q[3] - q[1], q[2] - q[0]); g.add(instances(donkey(), M.beast, [{ p: [d[0], onLand(d[0], d[1]) + 0.16, d[1]], r: [0, ry(d), 0], c: '#8d8177' }]));
  { const y = onLand(d[0], d[1]) + 0.16, put = local(b, matrix({ p: [d[0], y, d[1]], r: [0, ry(d), 0] })); for (const s of [1, -1]) put(softBox(0.62, 0.42, 0.26, 0.1, 2), M.linen, [-0.05, 0.86, s * 0.34], [s * 0.2, 0, 0], 1, 2); }
  { const y = onLand(c[0], c[1]) + 0.16, back = ry(c) + PI, at = matrix({ p: [c[0], y, c[1]], r: [0, back, 0] }), put = local(b, at), W = 0.86; put(softBox(2.1, 0.09, 1.25, 0.02), M.wood, [-1.9, 0.98, 0], [0, 0, 0], 1, 1); for (const s of [1, -1]) { put(softBox(2.1, 0.42, 0.06, 0.02), M.wood, [-1.9, 1.22, s * 0.62], [0, 0, 0], 1, 1); put(new T.TorusGeometry(W * 0.62, 0.055, 6, 26), M.wood, [-1.9, 0.6, s * 0.76]); for (let k = 0; k < 4; k++) put(softBox(W * 1.2, 0.07, 0.05, 0.01), M.wood, [-1.9, 0.6, s * 0.76], [0, 0, (k * PI) / 4], 1, 1); } put(softBox(2.6, 0.08, 0.08, 0.02), M.wood, [0.1, 0.95, 0], [0, 0, 0], 1, 1); for (let k = 0; k < 5; k++) put(softBox(0.75, 0.42, 0.46, 0.17, 3), M.linen, [-2.55 + k * 0.34, 1.25 + 0.2 * (k % 2), (k % 3) * 0.28 - 0.28], [0, k, 0.1 * k], 1, 2);
    g.add(instances(ox(), M.beast, [0.5, -0.5].map((o, i) => { const q = V(0.75, 0, o).applyMatrix4(at); return { p: [q.x, y, q.z], r: [0, back, 0], c: ['#a07c54', '#c2a27a'][i] }; }))); }
  // ruts of the wheels, worn into the road
  { const L = along(WAY, 4).filter((p) => p[4] > L0() - 420 && p[4] < L0() - 14); for (const o of [-0.72, 0.72]) g.add(mesh(sheet(2, L.length - 1, (u, v) => { const [x, z, dx, dz, q] = L[Math.round(v * (L.length - 1))], k = o + (u - 0.5) * 0.2 + 0.05 * Math.sin(q * 0.21), px = x - dz * k, pz = z + dx * k; return [px, onLand(px, pz) + 0.168 - (u === 0.5 ? 0.012 : 0), pz, u * 0.1, q / 4]; }, true), M.rut, false)); }
  // tombs stand along the road outside the gate: plain altars, stone chests and small houses for the dead
  { const A = along(WAY, 1); [[326, 8.5, 1], [317, 8.5, 0], [306, 9.5, 2], [310, -9, 0], [296, 8, 1], [297, -9.5, 2], [284, 9, 0], [280, -8.5, 1], [270, 9.5, 2], [264, -8.5, 0], [252, 8, 1], [240, 9.5, 2], [238, -9.5, 2], [222, 8, 0], [206, 8.5, 1], [186, -8, 0], [170, 9, 2], [150, -8.5, 1]].forEach(([d, o, kind], i) => { const q = A.find((p) => Math.abs(p[4] - (L0() - d)) < 0.8), x = q[0] - q[3] * o, z = q[1] + q[2] * o, y = onLand(x, z), put = local(b, matrix({ p: [x, y - 0.15, z], r: [0, -Math.atan2(q[3], q[2]) + (i % 3 - 1) * 0.06, 0], s: 0.9 + 0.25 * hash(i, 3) })), box = (w, h, e, X, Y, Z, m = M.stone) => put(softBox(w, h, e, 0.05), m, [X, Y, Z], [0, 0, 0], 1, 0.4);
      if (kind === 0) { box(1.9, 0.4, 1.9, 0, 0.2, 0); box(1.4, 1.9, 1.4, 0, 1.3, 0); box(1.75, 0.3, 1.75, 0, 2.35, 0); box(1.2, 0.25, 1.2, 0, 2.6, 0); } else if (kind === 1) { box(3.1, 0.5, 1.9, 0, 0.25, 0); box(2.5, 1.0, 1.25, 0, 1.0, 0); put(gable(), M.stone, [0, 1.5, 0], [0, 0, 0], [2.6, 0.9, 1.35]); } else { box(3.9, 0.35, 3.5, 0, 0.18, 0); put(new T.BoxGeometry(3.3, 2.5, 2.9), M.cream, [0, 1.6, 0], [0, 0, 0], 1, 0.25); put(gable(), M.tile, [0, 2.85, 0], [0, 0, 0], [3.6, 2.0, 3.1]); for (const s of [1, -1]) box(1.0, 1.7, 0.1, 0, 1.2, s * 1.47, M.black); } }); }
  b.build(g); const t = []; for (const [x, z, h, k] of [[842, 196, 7, 1], [776, 158, 6.2, 1], [876, 128, 8, 0], [694, 20, 6.5, 1], [700, 130, 6, 1], [724, 90, 5.6, 1], [780, 60, 7, 1], [740, 190, 6.4, 1], [826, 92, 7, 1]]) t.push([x, onLand(x, z) - 0.1, z, h, k]); trees(g, M, t, r, { cards: 46, tones: ['#a7ad7c', '#8c9468', '#747c56', '#bfc294'] });
  const st = []; for (let i = 0; i < 200; i++) { const x = r.range(800, 905), z = r.range(90, 215), k = r.range(0.15, 0.6); if (toLine(WAY, x, z) < 4.4) continue; st.push({ p: [x, onLand(x, z) + k * 0.1, z], r: [r.range(0, 3), r.range(0, 3), 0], s: [k * 1.3, k * 0.8, k], c: r.pick(['#d8c8a8', '#b9aa90', '#c9b594']) }); } g.add(instances(clod(4, 1), M.stone, st));
  const grass = []; for (let i = 0; i < 700; i++) { const x = r.range(806, 902), z = r.range(104, 208); if (toLine(WAY, x, z) < 4.6) continue; grass.push({ p: [x, onLand(x, z) + 0.2, z], r: [0, r.range(0, 3), 0], s: [r.range(0.5, 1.4), r.range(0.35, 0.8), 0.9], c: r.pick(['#d6c680', '#bdb56a', '#e2d192', '#a7a65c']) }); } g.add(instances(reeds(14), M.reed, grass, { cast: false }));
}

// ---------------------------------------------------------------- the market place: new, paved, plain
function square(g, M, r) {
  const b = new Batch(), k = 1 / 4.4; b.add(new T.BoxGeometry(2 * FORUM.x, 0.3, 2 * FORUM.z), M.paving, { p: [0, 0.0, 0] }, k); b.add(new T.BoxGeometry(2 * FORUM.x + 7, 0.3, 2 * FORUM.z + 7), M.paving, { p: [0, -0.1, 0] }, k); // top of the paving: y = 0.15
  const Y = 0.15, porch = (x, z, len, ry, wall) => { const put = local(b, matrix({ p: [x, Y, z], r: [0, ry, 0] })), n = Math.round(len / 3.1); // local: x to the square, z along the porch
    put(new T.BoxGeometry(5.6, 0.2, len + 0.6), M.paving, [-1.2, 0.0, 0], [0, 0, 0], 1, k); put(new T.BoxGeometry(0.4, 5.6, len), wall, [-4.0, 2.8, 0], [0, 0, 0], 1, 1 / 4); put(new T.BoxGeometry(0.06, 1.2, len), M.newRed, [-3.78, 0.6, 0], [0, 0, 0], 1, 1 / 4); for (const s of [1, -1]) put(new T.BoxGeometry(4.9, 5.6, 0.4), wall, [-1.6, 2.8, s * (len / 2)], [0, 0, 0], 1, 1 / 4);
    for (let i = 0; i <= n; i++) { const q = -len / 2 + 0.5 + (i * (len - 1)) / n; put(lathe([[0.3, 0], [0.3, 0.12], [0.235, 0.16], [0.22, 1.6], [0.2, 3.15], [0.25, 3.22], [0.3, 3.32], [0.3, 3.45], [0, 3.45]], 14), M.newWhite, [1.05, 0.1, q], [0, 0, 0], 1, 1 / 3); if (i % 2) { put(new T.BoxGeometry(0.1, 2.5, 1.25), M.wood, [-3.76, 1.35, q], [0, 0, 0], 1, 0.7); put(new T.BoxGeometry(0.16, 0.2, 1.7), M.stone, [-3.74, 2.72, q], [0, 0, 0], 1, 0.7); } }
    put(softBox(0.42, 0.36, len + 0.2, 0.03), M.wood, [1.05, 3.72, 0], [0, 0, 0], 1, 0.6); for (let i = 0; i < len / 0.8; i++) put(new T.BoxGeometry(5.4, 0.14, 0.12), M.wood, [-1.25, 4.35, -len / 2 + 0.4 + i * 0.8], [0, 0, -0.2], 1, 0.7);
    const slope = sheet(2, 1, (u, v) => { const X = mix(-4.4, 1.8, v); return [X, 4.95 - (X + 4.4) * 0.2, (u - 0.5) * (len + 0.6), (u - 0.5) * (len + 0.6) / 1.6, X / 1.6]; }, true); put(slope, M.tile); put(new T.BoxGeometry(0.1, 0.16, len + 0.6), M.tile, [1.8, 3.72, 0], [0, 0, 0], 1, 0.7); };
  porch(-27.6, 0, 39, 0, M.newOchre);
  // plain houses on the other sides, and behind the porch
  const house = (x, z, w, d, h, m, flip = 0) => { b.add(new T.BoxGeometry(w, h, d), m, { p: [x, h / 2, z] }, 1 / 4); const put = local(b, matrix({ p: [x, h, z], r: [0, flip, 0], s: [flip ? d : w, (flip ? w : d) * 0.52, flip ? w : d] })); put(gable(), M.tile); };
  const shop = (x, z, s) => { b.add(new T.BoxGeometry(2.3, 2.6, 0.12), M.black, { p: [x, 1.45, z] }); b.add(softBox(2.7, 0.26, 0.3, 0.03), M.wood, { p: [x, 2.86, z] }, 0.7); if (s) b.add(softBox(1.5, 0.9, 0.55, 0.04), M.stone, { p: [x - 0.4, 0.6, z + s * 0.2] }, 0.7); };
  const mats = [M.newCream, M.newRose, M.newOchre, M.newWhite]; let x = -30; for (let i = 0; x < 30; i++) { const w = r.range(9, 13), d = r.range(8, 10), h = r.range(4.6, 7.6); house(x + w / 2, -23.5 - d / 2, w, d, h, mats[i % 4]); for (const q of [0.28, 0.72]) shop(x + w * q, -23.44, 1); house(x + w / 2, 23.5 + d / 2, w, d, h * 0.3 + 2, mats[(i + 2) % 4]); x += w; } for (let z = -21, i = 1; z < 18; i++) { const w = r.range(9, 12); house(35.5 + 4.5, z + w / 2, 9, w, r.range(4.6, 7), mats[i % 4], PI / 2); house(-32.6 - 5, z + w / 2, 9, w, r.range(5.6, 8.4), mats[(i + 1) % 4], PI / 2); z += w + (i === 2 ? 3 : 0); }
  // market things on the edge of the square: awning, baskets, jars
  for (const [px, pz] of [[-15.5, -18.6], [-9.2, -19]]) { for (const [a, c] of [[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]]) b.add(new T.CylinderGeometry(0.04, 0.045, 2.4, 7), M.wood, { p: [px + a, 1.3, pz + c] }, 1); b.add(sheet(8, 6, (u, v) => [px + (u - 0.5) * 3.4, 2.5 - 0.16 * Math.sin(PI * u) * Math.sin(PI * v) - (v - 0.5) * 0.2, pz + (v - 0.5) * 2.5, u * 3, v * 2]), M.linen); b.add(softBox(2.6, 0.08, 1.1, 0.02), M.wood, { p: [px, 0.95, pz] }, 1); for (let i = 0; i < 6; i++) b.add(lathe([[0, 0], [0.18, 0], [0.24, 0.2], [0.22, 0.2], [0.15, 0.03], [0, 0.03]], 12), M.wood, { p: [px - 1 + i * 0.4, 1.0, pz + 0.2 * (i % 2)] }, 2); }
  for (let i = 0; i < 9; i++) b.add(wineJar(), M.clay, { p: [-24.2 + (i % 5) * 0.4, Y + 0.02, -18.2 + Math.floor(i / 5) * 0.4], r: [0.08 * ((i % 3) - 1), i, 0.06], s: 0.95 }, 1);
  // the bronze line in the floor: 20 m long, 0.62 m high. The words are not known, so these are strokes, not letters
  const SIGN = [[[0, 0, 0, 1], [0, 0.6, 0.62, 0.6], [0.62, 0.6, 0.62, 0]], [[0.35, 1, 0.35, 0.35], [0, 0.35, 0.7, 0.35], [0, 0, 0, 0.35]], [[0, 1, 0.7, 1], [0.7, 1, 0.7, 0.5], [0.1, 0.5, 0.7, 0.5], [0.1, 0, 0.1, 0.5]], [[0.08, 0, 0.08, 1], [0.6, 0, 0.6, 0.66]], [[0, 0, 0.7, 0], [0.35, 0, 0.35, 0.6], [0, 1, 0.7, 1]], [[0, 1, 0, 0.42], [0, 0.42, 0.7, 0], [0.7, 0, 0.7, 1]], [[0, 0.5, 0.7, 0.5], [0, 1, 0, 0.5], [0.7, 0.5, 0.7, 0]]], bars = [], at0 = LINE.z0;
  for (let i = 0; i < 25; i++) for (const [a, c, d, e] of SIGN[(i * 3 + (i >> 2)) % 7]) { const f = (q, h) => [LINE.x + 0.31 - h * 0.62, Y + 0.012, at0 - (i * LINE.len) / 25 - 0.1 - q * 0.72]; const [A, B] = [f(a, c), f(d, e)], l = Math.hypot(B[0] - A[0], B[2] - A[2]); bars.push({ p: [(A[0] + B[0]) / 2, Y + 0.012, (A[2] + B[2]) / 2], r: [0, -Math.atan2(B[2] - A[2], B[0] - A[0]), 0], s: [l + 0.1, 0.026, 0.1] }); }
  g.add(instances(new T.BoxGeometry(1, 1, 1), M.shining, bars));
  // the monument with statues in the north-east corner. Number, size and look are guesses; no faces
  { const put = local(b, matrix({ p: [24.6, Y, -14.8], r: [0, 0.72, 0] })); put(softBox(2.4, 0.3, 6.2, 0.03), M.stone, [0, 0.15, 0], [0, 0, 0], 1, 0.7); put(softBox(1.8, 1.9, 5.6, 0.03), M.newWhite, [0, 1.25, 0], [0, 0, 0], 1, 1 / 3); put(softBox(2.05, 0.22, 5.9, 0.04), M.stone, [0, 2.3, 0], [0, 0, 0], 1, 0.7);
    for (const [q, pose, look, h] of [[-1.8, 'toga', 'maid', 1.12], [0, 'toga', 'toga', 1.28], [1.8, 'hold', 'toga', 1.15]]) put(person(POSES[pose], 0.06, { ...LOOKS[look] }), M.statue, [0, 2.4, q], [0, PI, 0], h, 1); }
  b.build(g);
}
const LINE = { x: -15.6, z0: 5.0, len: 20 };
const EAST = 2.3; // so far the hearing stands before the porch, in the sun
const atForum = () => {
  const c = [-22.6 + EAST, -1.0], judge = (x, z, o) => P('toga', 'toga', x, z, [-21, -1], { y: 0.15, robe: '#eadfca', cloak: '#f4ecdc', hair: '#5d5148', twist: 0, cell: 0.05, ...o }), y = 0.15, big = { cell: 0.05, y };
  const east = (p) => ({ ...p, x: p.x + EAST, to: [p.to[0] + EAST, p.to[1]] });
  const main = [judge(-24.8, -2.3, { nod: 0.15 }), judge(-24.7, -0.7, { hair: '#8d857c', pose: 'arms' }),
    P('stand', 'man', -21.28, 0.29, [-24.8, -1.4], { ...PAUL, ...big, twist: 0, nod: 0.1 }), P('stand', 'man', -20.96, -0.69, [-24.8, -1.6], { ...SILAS, ...big, twist: 0, nod: -0.1 }),
    P('point', 'man', -20.79, -3.4, [-24.5, -1.7], { robe: '#c58b3c', cloak: '#5d2f3a', ...big, twist: 0, nod: 0 }), P('drag', 'plain', -22.2, -1.75, [-21.28, 0.29], { robe: '#6f828a', ...big, twist: 0 }), P('drag', 'cloth', -20.15, -1.05, [-20.96, -0.69], { robe: '#8c5736', cloak: '#dccdaa', hair: '#dccdaa', ...big, twist: 0 })].map(east);
  const lictor = [[-18.6, -0.9], [-22.0, 3.6], [-20.1, -5.0], [-21.7, -5.9]].map(([x, z], i) => P('rods', 'plain', x, z, [-24.8, -1.5], { robe: ['#a8583c', '#9c5038', '#a8583c', '#b06244'][i], ...big, twist: 0.0, nod: 0 })).map(east);
  const free = (x, z) => { const d = Math.hypot(x - c[0], z - c[1]); if (d < 4.6 || x < -25.4 || Math.abs(x - LINE.x) < 0.95 && z < 5.6 && z > -15.6) return false; const f = (x + 12.3) * -0.479 - (z - 9.4) * 0.878, q = (x + 12.3) * 0.878 - (z - 9.4) * 0.479; return !(f > -2 && f < 15.5 && Math.abs(q) < 1.8 + f * 0.36) && !(z > 1 && x < -15 && Math.abs(q) < 7) && !lictor.some((l) => Math.hypot(l.x - x, l.z - z) < 1); };
  const near = scatter(21, 22, [-24.5, -11.5, -13, -4], 0.75, free), far = scatter(22, 26, [-25, 12, -18, 15], 1.6, (x, z) => free(x, z) && Math.hypot(x + 22, z + 1) > 9), kinds = ['man', 'plain', 'cloth', 'woman', 'man', 'maid', 'cloth', 'plain'], act = ['stand', 'arms', 'talk', 'hold', 'stand', 'shade', 'arms', 'talk'];
  const people = [...near.map(([x, z], i) => P(act[i % 8], kinds[(i * 3) % 8], x, z, [-20.5 + hash(i) * 1.4, -1.2 + hash(i, 2)], { y, cell: 0.07 })), ...far.map(([x, z], i) => P(i % 3 ? 'walk' : act[(i * 5) % 8], kinds[(i * 5 + 1) % 8], x, z, i % 4 ? [-20, -1] : [x + 3, z + hash(i) * 6 - 3], { y, cell: 0.09 }))];
  return { main, lictor, people };
};
/** The bundle of rods on the left shoulder, tied with straps. No axe: that is what these men carried in Rome. */
function bundles(g, M, list) { const at = [], tie = []; for (const p of list) { const m = held(p, [0.02, 1.36, 0.2], [0, 0, 0]); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.045 * Math.sqrt(i / 12), A = V(0.26 + r * Math.cos(a), -0.42, r * Math.sin(a) + 0.02).applyMatrix4(m), B = V(-0.16 + r * Math.cos(a), 0.62, r * Math.sin(a) - 0.02).applyMatrix4(m); at.push([[A.x, A.y, A.z], [B.x, B.y, B.z], 0.021]); } for (const t of [0.22, 0.5, 0.78]) { const f = (q) => V(mix(0.26, -0.16, q), mix(-0.42, 0.62, q), mix(0.02, -0.02, q)).applyMatrix4(m), A = f(t - 0.018), B = f(t + 0.018); tie.push([[A.x, A.y, A.z], [B.x, B.y, B.z], 0.125]); } } g.add(rods(at, M.birch), rods(tie, M.red)); }

// ---------------------------------------------------------------- the prison: one inner room, a barred cell beside it, a passage
const ROOM = { x: 5, z: 5, h: 2.62 }, LAMP = { x: 2.55, z: 2.05, top: 2.5, len: 0.72 }, FEET = [1.35, 2.45], STOCK = { x: 0.735, z0: 0.72, z1: 3.08 };
const HINGE = { gate: [2.08, 0], door: [4.46, -0.3], outer: [4.46, -5] };
function prison(g, M, r) {
  const b = new Batch(), k = 1 / 2.9, wall = (w, h, d, x, y, z, m = M.dark) => b.add(new T.BoxGeometry(w, h, d), m, { p: [x, y, z] }, k), H = ROOM.h;
  wall(6.4, 0.3, 12.9, 2.6, -0.15, -0.65, M.floor);
  wall(0.6, H, 8.9, -0.3, H / 2, 1.0); wall(0.6, H, 6, 5.3, H / 2, 2.4); wall(6.4, H, 0.6, 2.6, H / 2, 5.3); // left, right, behind the visitor
  wall(0.5, H, 0.62, 3.25, H / 2, -0.3); wall(0.54, H, 0.62, 4.73, H / 2, -0.3); wall(1.0, 0.56, 0.62, 3.98, H - 0.28, -0.3); // round the door
  wall(3.0, 0.42, 0.5, 1.5, H - 0.21, -0.25); // above the bars
  wall(0.5, H, 2.7, 3.25, H / 2, -1.9); wall(0.6, H, 5.4, 5.05, H / 2, -2.9); // the passage
  wall(1.05, H, 0.6, 0.5, H / 2, -3.35); wall(1.7, H, 0.6, 2.6, H / 2, -3.35); wall(0.8, 1.86, 0.6, 1.38, 0.93, -3.35); wall(0.8, 0.32, 0.6, 1.38, H - 0.16, -3.35); // the back wall of the cell with a small high opening
  wall(0.5, H, 2.0, 3.25, H / 2, -4.2); wall(0.5, H, 0.5, 4.72, H / 2, -5.05); wall(1.0, 0.56, 0.5, 3.98, H - 0.28, -5.05);
  // ceiling: beams with planks on them
  for (const z of [-2.2, -0.9, 0.85, 2.05, 3.3, 4.5]) b.add(softBox(5.6, 0.2, 0.22, 0.02), M.wood, { p: [2.5, H - 0.1, z] }, 0.8); for (let i = 0; i < 20; i++) b.add(new T.BoxGeometry(0.29, 0.07, 10.6), M.wood, { p: [-0.25 + i * 0.3, H + 0.04, 0], r: [0, 0, 0.01 * (hash(i) - 0.5)] }, 0.8);
  // the fixed bars
  const rod = [], bar = (a, c, w = 0.032) => rod.push([a, c, w]); for (let x = 0.1; x < 2.05; x += 0.163) bar([x, 0, 0], [x, H - 0.42, 0]); for (const y of [0.3, 1.12, 1.94]) bar([0, y, 0], [2.06, y, 0], 0.042); bar([2.06, 0, 0], [2.06, H - 0.42, 0], 0.06); bar([2.94, 0, 0], [2.94, H - 0.42, 0], 0.06); for (let i = 0; i < 3; i++) bar([1.12 + i * 0.26, 1.86, -3.2], [1.12 + i * 0.26, 2.3, -3.2], 0.03);
  g.add(rods(rod, M.iron)); for (const [x, z] of [[LAMP.x, LAMP.z]]) b.add(new T.TorusGeometry(0.03, 0.008, 6, 12), M.iron, { p: [x, H - 0.22, z] });
  b.build(g); return g;
}
/** A heavy door of planks with iron bands. The hinge is at x = 0 and the leaf goes to -x. */
function leafDoor(M, w = 0.94, h = 2.06) { const b = new Batch(), n = 5; for (let i = 0; i < n; i++) b.add(softBox(w / n - 0.008, h, 0.07, 0.008), M.plank, { p: [-(i + 0.5) * (w / n), h / 2, 0] }, 1.1); for (const y of [0.32, 1.05, 1.78]) for (const s of [1, -1]) { b.add(softBox(w * 0.94, 0.075, 0.014, 0.004), M.iron, { p: [-w / 2, y, s * 0.04] }); for (let i = 0; i < 6; i++) b.add(new T.SphereGeometry(0.014, 7, 5), M.iron, { p: [-0.08 - i * 0.155, y, s * 0.048] }); } b.add(new T.TorusGeometry(0.06, 0.011, 6, 16), M.iron, { p: [-w + 0.12, 1.2, 0.055] }); const g = new T.Group(); b.build(g); return g; }
function barGate(M) { const l = [], w = 0.84, h = 2.16; for (let i = 0; i <= 5; i++) l.push([[(i * w) / 5, 0.04, 0], [(i * w) / 5, h, 0], i % 5 ? 0.03 : 0.046]); for (const y of [0.08, 0.3, 1.12, 1.94, h]) l.push([[0, y, 0], [w, y, 0], 0.04]); const g = new T.Group(); g.add(rods(l, M.iron)); g.add(mesh(softBox(0.12, 0.17, 0.07, 0.01), M.iron)); g.children[1].position.set(w - 0.07, 1.12, 0); return g; }
/** The stocks: two timbers with round holes for the feet. The shape is a guess; the text says only that the feet were fast in the wood. */
function timber(M, top) {
  const L = STOCK.z1 - STOCK.z0, s = new T.Shape(), h = 0.15, holes = FEET.flatMap((z) => [z - 0.15, z + 0.15]).map((z) => z - STOCK.z0), R = 0.062; s.moveTo(0, top ? h : 0); s.lineTo(L, top ? h : 0); s.lineTo(L, top ? 0 : h); for (const c of holes.slice().reverse()) { s.lineTo(c + R, top ? 0 : h); for (let i = 1; i < 9; i++) { const a = (i * PI) / 9; s.lineTo(c + R * Math.cos(a), (top ? 0 : h) + (top ? 1 : -1) * R * Math.sin(a)); } s.lineTo(c - R, top ? 0 : h); } s.lineTo(0, top ? 0 : h); s.closePath();
  const g = new T.ExtrudeGeometry(s, { depth: 0.13, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 1, curveSegments: 6 }).rotateY(-PI / 2).translate(0.065, 0, 0), b = new Batch(); b.add(g, M.plank, {}, 0.9); for (const z of [0.12, L / 2, L - 0.12]) b.add(softBox(0.16, h + 0.012, 0.05, 0.006), M.iron, { p: [0, h / 2, z] }); const o = new T.Group(); b.build(o); return o; // runs from z = 0 to z = L
}
/** The two in the stocks. After the shaking their feet are out of the holes and they sit as they like. */
const inStocks = (free) => [P(free ? 'hug' : 'stocks', 'man', free ? 0.04 : 0, FEET[0], [5, FEET[0] + (free ? 0.5 : 0)], { ...PAUL, twist: -0.12, nod: 0, cell: 0.042, s: 1 }), P(free ? 'hug' : 'stocks2', 'man', free ? 0.02 : 0, FEET[1], [5, FEET[1] - (free ? 1.6 : 0)], { ...SILAS, twist: 0.08, nod: 0, cell: 0.042, s: 1 })];
const OTHERS = [['hug', 'plain', 0.55, -1.0, [2.4, 1.6], '#8c7a5e'], ['sit', 'plain', 1.35, -2.35, [1.0, 2], '#6f828a'], ['bars', 'plain', 1.62, -0.36, [0.9, 2], '#94795a'], ['hug', 'man', 2.55, -2.3, [1.2, 2], '#7a5a44', '#5d6a58']];
const otherPrisoners = () => OTHERS.map(([pose, look, x, z, to, robe, cloak]) => P(pose, look, x, z, to, { robe, cloak, twist: 0, nod: 0.1, cell: 0.055, s: 0.97 }));
/** Chains of the others: from a ring in the wall to the ankle, or, when loose, hanging down and lying on the floor. */
const chains = (M, loose) => { const l = [[[0.02, 0.75, -1.35], [0.98, 0.1, -0.62]], [[1.5, 0.75, -3.0], [1.62, 0.1, -1.92]], [[2.98, 0.75, -2.2], [2.3, 0.1, -1.92]], [[2.98, 0.75, -0.8], [1.78, 0.12, -0.5]]]; return chain(l.map(([a, e]) => { const q = [mix(a[0], e[0], 0.18), 0.03, mix(a[2], e[2], 0.18)]; return loose ? [a, [a[0] * 0.98 + q[0] * 0.02, 0.38, mix(a[2], q[2], 0.1)], q, [mix(a[0], e[0], 0.42), 0.03, mix(a[2], e[2], 0.3) + 0.1], [mix(a[0], e[0], 0.55), 0.03, mix(a[2], e[2], 0.62)]] : [a, [mix(a[0], e[0], 0.4), 0.2, mix(a[2], e[2], 0.4)], [mix(a[0], e[0], 0.75), 0.05, mix(a[2], e[2], 0.75)], e]; }), M); };
/** The hanging lamp. The group turns round the hook in the beam. The flame is a child, so it swings too. */
function hangingLamp(M, clock, noise) { const g = new T.Group(), b = new Batch(), L = LAMP.len; lampParts((q, m, p, o) => b.add(q, m, { p: [p[0] - 0.05, p[1] - L, p[2]], r: o, s: 1 }), M); b.build(g); const l = []; for (let i = 0; i < 3; i++) { const a = (i * 2 * PI) / 3; l.push([[0, -0.1, 0], [Math.cos(a) * 0.04 - 0.03, -L + 0.022, Math.sin(a) * 0.04], 0.005]); } l.push([[0, 0, 0], [0, -0.1, 0], 0.007]); g.add(rods(l, M.iron, false)); const f = flames([{ p: [TIP[0] - 0.05, -L + TIP[1] - 0.004, 0], w: 0.05, h: 0.085, seed: 0.3, wild: 0.02 }], clock, noise, 1), h = halos([{ p: [TIP[0] - 0.05, -L + TIP[1] + 0.035, 0], size: 0.75, color: '#ff9a45', seed: 0.2 }], clock, 0.4); g.add(f, h); g.userData = { flame: f, halo: h, tip: V(TIP[0] - 0.05, -L + TIP[1] + 0.03, 0) }; g.position.set(LAMP.x, LAMP.top - 0.1, LAMP.z); return g; }
/** Dust that trickles from the joints of the ceiling, and grains that fall. uShake = how much. */
function trickle(clock, noise, glow) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), at = [[0.7, 2.6, 0.95, 0.5], [1.55, 2.6, 2.15, 0.6], [2.95, 2.6, 0.72, 0.55], [2.2, 2.6, 3.2, 0.6], [3.7, 2.6, 1.7, 0.5], [1.1, 2.6, 3.4, 0.5], [2.5, 2.2, 0.06, 0.7], [0.9, 2.2, 0.08, 0.6]]; g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.setAttribute('aAt', new T.InstancedBufferAttribute(new Float32Array(at.flat()), 4)); g.instanceCount = at.length;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: clock, uNoise: { value: noise }, uShake: { value: 0 }, uGlow: glow }, vertexShader: 'attribute vec4 aAt; varying vec2 vUv; varying float vS; void main(){ vUv = uv; vS = aAt.x * 3.7 + aAt.z; vec4 c = modelViewMatrix * vec4(aAt.x, aAt.y - (1. - uv.y) * aAt.y, aAt.z, 1.); c.x += position.x * aAt.w * mix(1.9, .55, uv.y); gl_Position = projectionMatrix * c; }',
    fragmentShader: `varying vec2 vUv; varying float vS; uniform sampler2D uNoise; uniform float uTime, uShake; uniform vec3 uGlow; void main(){ float x = vUv.x * 2. - 1., y = 1. - vUv.y, t = uTime * .9; float n = texture2D(uNoise, vec2(x * .09 + vS, vUv.y * .35 + t * .42)).r, f = texture2D(uNoise, vec2(x * .35 - vS, vUv.y * .9 + t * .8)).g, on = texture2D(uNoise, vec2(vS * .7, uTime * .05)).r;
      float a = smoothstep(.36, .8, n * .65 + f * .35) * smoothstep(0., .55, 1. - abs(x)) * smoothstep(0., .03, y) * mix(1., .45, y) * (1. - smoothstep(.72, .98, y)) * smoothstep(0., .1, 1. - abs(x)) * uShake * smoothstep(.3, .6, on + uShake * .25); gl_FragColor = vec4(uGlow * (.6 + .8 * f), clamp(a, 0., 1.) * .5); if (gl_FragColor.a < .004) discard;${'\n'}#include <tonemapping_fragment>${'\n'}#include <colorspace_fragment>${'\n'} }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
/** Falling crumbs and hanging dust in the light of the lamp. Points, not a mesh. */
function grit(n, clock, rnd, lamp) {
  const pos = [], seed = []; for (let i = 0; i < n; i++) { pos.push(rnd.range(0.1, 4.9), rnd.range(0, 2.6), rnd.range(0.1, 4.2)); seed.push(rnd.next()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new T.Float32BufferAttribute(seed, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: clock, uPx: { value: 800 }, uShake: { value: 0 }, uLight: lamp }, vertexShader: 'attribute float aSeed; uniform float uTime, uPx, uShake; uniform vec4 uLight; varying float vA; void main(){ vec3 p = position; float a = aSeed * 6.283, fast = step(.6, aSeed); p.y = mix(p.y + .1 * sin(uTime * .3 + a), mod(p.y - uTime * (1.1 + aSeed), 2.6), fast); p.x += .08 * sin(uTime * .23 + a); vec4 c = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * c; float px = .0075 * uPx * projectionMatrix[1][1] * (.4 + fract(aSeed * 7.)) / max(-c.z, .2); gl_PointSize = clamp(px, 1.5, 12.); vec3 d = p - uLight.xyz; vA = uLight.w * (.12 + uShake * step(fract(aSeed * 31.), uShake + .1)) * (.4 + .6 * fract(aSeed * 13.)) / (.35 + dot(d, d)) * min(px / 1.5, 1.) * smoothstep(.4, 1.2, -c.z); }',
    fragmentShader: 'varying float vA; void main(){ float d = max(0., 1. - 2. * length(gl_PointCoord - .5)); gl_FragColor = vec4(vec3(1., .62, .3) * d * d * vA * .09, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 7; return o;
}
/** Those who bring the lamps: way from the passage to the place, clothes. In long robes to the ground. */
const BRING = [{ to: [3.45, 1.35], face: [1.6, 2.0], robe: '#c9a878', look: 'maid', hair: '#3a281c', s: 0.98 }, { to: [2.35, 0.55], face: [1.7, 2.0], robe: '#a9745a', look: 'maid', hair: '#2b1f18', s: 0.93 }, { to: [4.2, 2.45], face: [1.8, 2.1], robe: '#8d9478', look: 'maid', hair: '#5d5148', s: 1.0 }, { to: [1.35, 0.62], face: [1.7, 1.9], robe: '#d6c29a', look: 'maid', hair: '#1d1613', s: 0.9 }, { to: [3.15, 0.5], face: [1.8, 2.0], robe: '#7f8f9c', look: 'maid', hair: '#3a281c', s: 0.96 }];
const HAND = [0.43, 1.385, -0.16]; // the lamp lies on the right hand of the pose `lamp`
function bearer(M, q, i, shapes, clock, noise) { const g = new T.Group(), p = P('lamp', q.look, 0, 0, [1, 0], { robe: q.robe, hair: q.hair, s: q.s, beard: i % 2 ? 0 : 1, twist: 0, nod: 0, r: 0, cell: 0.05 }); folk(g, M, [p], 0.05, shapes); const b = new Batch(); lampParts((s, m, at, r) => b.add(s, m, { p: [HAND[0] + at[0] * 1.25, HAND[1] + at[1] * 1.25 + 0.03, HAND[2] + at[2] * 1.25], r, s: 1.25 }), M); b.build(g); const t = [HAND[0] + TIP[0] * 1.25, HAND[1] + 0.03 + TIP[1] * 1.25, HAND[2]]; g.add(flames([{ p: t, w: 0.06, h: 0.11, seed: 0.13 * i + 0.1, wild: 0.03 }], clock, noise, 1), halos([{ p: [t[0], t[1] + 0.045, t[2]], size: 0.8, color: '#ff9c48', seed: i * 0.21 }], clock, 0.42)); g.userData = { tip: V(t[0], t[1] + 0.05, t[2]), s: q.s }; return g; }
const called = () => [P('stand', 'man', 0.95, 1.55, [2.4, 1.95], { ...PAUL, pose: 'offer', twist: 0, nod: 0, cell: 0.042, s: 1 }), P('stand', 'man', 0.85, 2.75, [2.3, 2.05], { ...SILAS, twist: 0, nod: 0, cell: 0.042, s: 1 }), P('kneel', 'man', 2.2, 2.05, [1.0, 2.0], { ...JAILER, twist: 0, nod: 0, cell: 0.042, s: 1 })];

// ---------------------------------------------------------------- the jailer's house: a yard below, a room above, cut open to the front
const UP = 2.95, TABLETOP = UP + 0.74;
function home(g, M) {
  const b = new Batch(), k = 1 / 4, w = (sx, sy, sz, x, y, z, m = M.cream, q = k) => b.add(new T.BoxGeometry(sx, sy, sz), m, { p: [x, y, z] }, q);
  w(9.6, 0.3, 14, 0, -0.15, 3.4, M.paving, 1 / 4.4);
  // ground floor: a wall to the yard with two doors, and the walls of the yard
  w(1.5, UP, 0.4, -3.75, UP / 2, -0.2); w(2.6, UP, 0.4, -0.7, UP / 2, -0.2); w(3.0, UP, 0.4, 3.0, UP / 2, -0.2); w(1.0, 0.75, 0.4, -2.5, UP - 0.375, -0.2); w(0.9, 0.75, 0.4, 1.05, UP - 0.375, -0.2);
  for (const x of [-2.5, 1.05]) { w(1.02, 2.2, 0.08, x, 1.1, -0.3, M.plank, 1.1); w(1.3, 0.16, 0.5, x, 2.26, -0.2, M.wood, 0.8); }
  w(0.4, 2.5, 10, -4.3, 1.25, 4.8, M.ochre); w(0.4, 2.5, 10, 4.3, 1.25, 4.8, M.ochre); for (const s of [1, -1]) b.add(softBox(0.56, 0.12, 10, 0.03), M.tile, { p: [s * 4.3, 2.55, 4.8] }, 1); w(8.6, 0.55, 0.03, 0, 0.28, 0.02, M.red);
  // the floor between the storeys and the cut edges of the walls
  w(8.9, 0.25, 4.6, 0, UP - 0.113, -2.1, M.wood, 0.8); w(8.9, 0.05, 0.03, 0, UP - 0.02, 0.21, M.cut); for (let i = 0; i < 12; i++) b.add(softBox(0.14, 0.16, 0.5, 0.02), M.wood, { p: [-4.1 + i * 0.745, UP - 0.2, 0.3] }, 1);
  const H = 2.55; w(0.35, H, 4.4, -4.12, UP + H / 2, -2.2, M.white); w(0.35, H, 4.4, 4.12, UP + H / 2, -2.2, M.white); w(8.6, H, 0.35, 0, UP + H / 2, -4.3, M.white); for (const s of [1, -1]) { w(0.36, H, 0.03, s * 4.12, UP + H / 2, 0.02, M.cut); w(0.03, 0.62, 4.1, s * 3.93, UP + 0.31, -2.1, M.red); } w(7.9, 0.62, 0.03, 0, UP + 0.31, -4.11, M.red); w(7.9, 0.035, 0.04, 0, UP + 0.66, -4.11, M.ochre);
  w(0.95, 0.85, 0.05, -2.35, UP + 1.62, -4.1, M.black); b.add(softBox(1.15, 0.1, 0.14, 0.02), M.wood, { p: [-2.35, UP + 1.15, -4.06] }, 1); for (const s of [1, -1]) b.add(softBox(0.42, 0.86, 0.05, 0.01), M.plank, { p: [-2.35 + s * 0.7, UP + 1.62, -4.0], r: [0, s * 0.5, 0] }, 1.2);
  // roof beams, the roof cut open
  for (let i = 0; i < 9; i++) b.add(softBox(0.15, 0.2, 4.5, 0.02), M.wood, { p: [-3.9 + i * 0.975, UP + H + 0.1, -2.2] }, 0.8); w(8.7, 0.06, 4.4, 0, UP + H + 0.23, -2.25, M.wood, 0.8); b.add(sheet(2, 2, (u, v) => { const z = mix(-4.9, 0.25, v); return [(u - 0.5) * 9.2, UP + H + 0.34 + 0.22 * (z + 4.9), z, (u - 0.5) * 9.2 / 1.3, z / 1.3]; }, true), M.tile); b.add(new T.BoxGeometry(8.9, 0.04, 5.2), M.plank, { p: [0, UP + H + 0.34 + 0.22 * 2.575 - 0.07, -2.32], r: [-0.2166, 0, 0] }, 0.8); w(9.1, 0.14, 0.05, 0, UP + H + 1.36, 0.23, M.cut);
  w(8.6, 0.5, 0.3, 0, UP + H + 0.12, -4.3, M.white); for (const s of [1, -1]) w(0.3, 0.7, 4.3, s * 4.12, UP + H + 0.3, -2.2, M.white);
  // stairs along the front of the house, on a wall of stone
  const n = 14; for (let i = 0; i < n; i++) { const x = 1.75 + (i * 2.2) / n, y = ((i + 1) * UP) / n; w(2.2 / n + 0.012, y, 0.92, x + 1.1 / n, y / 2, 0.5, M.stone, 0.6); }
  // a shelf with jars on the wall above
  b.add(softBox(1.7, 0.05, 0.26, 0.01), M.wood, { p: [2.35, UP + 1.42, -3.98] }, 1); [[1.7, 0.42], [2.05, 0.5], [2.45, 0.4], [2.85, 0.55]].forEach(([x, s], i) => b.add(i % 2 ? jug() : jar(), i % 2 ? M.dish : M.clay, { p: [x, UP + 1.445, -3.98], s: i % 2 ? 1 : s }, 2));
  // in the yard: basin on a low stand, water jars, a bench, a cloth
  b.add(lathe([[0, 0], [0.16, 0], [0.18, 0.03], [0.14, 0.07], [0.27, 0.17], [0.33, 0.27], [0.31, 0.27], [0.24, 0.17], [0.08, 0.1], [0, 0.1]], 26), M.bronze, { p: [BASIN[0], 0, BASIN[1]] }); b.add(new T.CircleGeometry(0.285, 26).rotateX(-PI / 2), M.pool, { p: [BASIN[0], 0.225, BASIN[1]] });
  for (const [x, z, s] of [[-3.7, 1.1, 1.25], [-3.35, 0.55, 1.05], [-3.78, 1.75, 0.95], [3.7, 2.6, 1.15]]) b.add(jar(), M.clay, { p: [x, 0, z], s: [s, s * 1.1, s] }, 1); for (const z of [2.05, 3.35]) { b.add(softBox(0.42, 0.06, 0.62, 0.012), M.wood, { p: [-1.86, 0.36, z] }, 1); for (const [q, e] of [[0.15, 0.24], [-0.15, 0.24], [0.15, -0.24], [-0.15, -0.24]]) b.add(softBox(0.05, 0.34, 0.05, 0.01), M.wood, { p: [-1.86 + q, 0.17, z + e] }, 1); }
  for (const [x, z, h] of [[3.6, 5.2, 0]]) { b.add(lathe([[0, 0], [0.2, 0], [0.28, 0.3], [0.3, 0.42], [0.26, 0.42], [0, 0.36]], 16), M.clay, { p: [x, h, z], s: 1.2 }, 1); }
  b.build(g); return g;
}
const BASIN = [-0.92, 2.98];
const inYard = () => { const c = { twist: 0, nod: 0, cell: 0.045 }; return [P('benchTalk', 'man', -1.84, 2.05, [0, 2.1], { ...PAUL, ...c, pose: 'bench' }), P('bench', 'man', -1.84, 3.35, [0, 2.9], { ...SILAS, ...c, nod: -0.2 }), P('wash', 'man', -0.62, 2.12, [-1.8, 2.05], { ...JAILER, ...c, s: 1 }), P('lamp', 'woman', 0.35, 1.72, [-1.4, 2.4], { robe: '#c98f5a', cloak: '#dfcfae', ...c, s: 0.93 }), P('hold', 'maid', -1.05, 1.05, [-1.0, 3.0], { robe: '#8a9a9c', hair: '#2b1f18', ...c }), P('stand', 'child', 0.62, 2.75, [-1.4, 2.4], { robe: '#d6c29a', ...c, s: 0.78 })]; };
const YARD_LAMP = held({ x: 0.35, z: 1.72, to: [-1.4, 2.4], s: 0.93 }, HAND);
function yardThings(g, M, clock, noise) {
  const b = new Batch(), put = local(b, YARD_LAMP); lampParts((s, m, at, r) => put(s, m, at.map((v) => v * 1.25), r, 1.25), M); const t = V(TIP[0] * 1.25, TIP[1] * 1.25, 0).applyMatrix4(YARD_LAMP);
  const jugAt = held({ x: -1.05, z: 1.05, to: [-1.0, 3.0], s: 1 }, [0.36, 0.88, 0.01]); local(b, jugAt)(jug(), M.bronze, [0, 0, 0]); lampParts((s, m, at, r) => b.add(s, m, { p: [2.55 + at[0], 1.12 + at[1], 0.55 + at[2]], r, s: 1 }), M); b.add(softBox(0.52, 0.05, 0.36, 0.01), M.linen, { p: [-2.0, 0.42, 2.72] }, 2); b.build(g);
  g.userData = { flame: flames([{ p: [t.x, t.y, t.z], w: 0.06, h: 0.11, seed: 0.4, wild: 0.03 }], clock, noise), halo: halos([{ p: [t.x, t.y + 0.05, t.z], size: 1.0, color: '#ff9c48', seed: 0.4 }], clock, 0.42), tip: V(t.x, t.y + 0.05, t.z) }; g.add(g.userData.flame, g.userData.halo);
}
const atTable = () => { const z = -3.05, y = UP, c = { y, twist: 0, cell: 0.05 }, to = [0, -2.0]; return [P('benchTalk', 'man', -0.72, z, [-0.4, -1.5], { ...PAUL, ...c, nod: 0.25 }), P('bench', 'man', 0.12, z, [-0.1, -1.6], { ...JAILER, ...c, nod: 0.35 }), P('bench', 'man', 1.62, -2.72, [0.4, -2.1], { ...SILAS, ...c, nod: 0.1 }), P('benchTalk', 'woman', 0.9, z, [0.5, -1.6], { robe: '#c98f5a', cloak: '#dfcfae', ...c, nod: 0.2 }), P('bench', 'maid', -1.62, -2.72, [-0.4, -2.1], { robe: '#6f828a', ...c, nod: -0.2 }), P('bench', 'child', -1.75, -1.62, [-0.3, -2.1], { robe: '#d6c29a', ...c, nod: 0, s: 0.92 }), P('bench', 'child', 1.72, -1.68, [0.3, -2.1], { robe: '#a9745a', ...c, nod: 0, s: 0.86 }), P('hold', 'maid', 2.75, -2.7, [0.6, -2.2], { robe: '#8d9478', ...c, nod: 0 }), P('stand', 'cloth', -2.75, -3.0, [-0.6, -2.4], { robe: '#94795a', cloak: '#c8a26a', hair: '#d8cdb8', ...c, nod: 0 })]; };
function tableThings(g, M, clock, noise) {
  const b = new Batch(); b.add(softBox(2.7, 0.07, 0.98, 0.02), M.wood, { p: [0, TABLETOP - 0.035, -2.1] }, 0.9); for (const x of [-1.15, 1.15]) for (const z of [-2.48, -1.72]) b.add(softBox(0.08, 0.68, 0.08, 0.015), M.wood, { p: [x, UP + 0.34, z] }, 1); b.add(softBox(2.1, 0.02, 0.62, 0.006), M.runner, { p: [0, TABLETOP + 0.006, -2.1] }, 1.4);
  const seat = (x, z, w, d) => { b.add(softBox(w, 0.06, d, 0.012), M.wood, { p: [x, UP + 0.36, z] }, 1); for (const [a, c] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) b.add(softBox(0.05, 0.34, 0.05, 0.01), M.wood, { p: [x + a * (w / 2 - 0.07), UP + 0.17, z + c * (d / 2 - 0.05)] }, 1); }; seat(0.1, -3.07, 2.3, 0.36); for (const [x, z] of [[-1.64, -2.74], [1.64, -2.74], [-1.77, -1.62], [1.74, -1.68]]) seat(x, z, 0.42, 0.42);
  const on = (geo, m, x, z, s = 1, y = 0.018, r = 0) => b.add(geo, m, { p: [x, TABLETOP + y, -2.1 + z], r: [0, r, 0], s }, 0); on(loaf(), M.bread, -0.35, 0.02, 1.05); on(loaf(), M.bread, 0.42, -0.1, 1, 0.018, 0.6); on(loaf(), M.bread, 0.02, 0.2, 0.92, 0.018, 1.2); for (const [x, z] of [[-0.75, -0.26], [0.08, -0.3], [0.85, -0.24], [-1.0, 0.22], [1.02, 0.2]]) on(bowl(), M.dish, x, z, 0.8); on(jug(), M.dish, -0.08, -0.12, 1.05); on(jug(), M.clay, 0.68, 0.18, 0.85); for (const [x, z] of [[-0.48, -0.32], [0.4, -0.36], [-0.72, 0.28], [0.72, -0.02], [1.16, -0.06]]) on(lathe([[0, 0], [0.025, 0], [0.032, 0.05], [0.036, 0.085], [0.031, 0.085], [0.026, 0.02], [0, 0.015]], 12), M.dish, x, z);
  const olive = []; for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 0.06 * Math.sqrt(i / 26); olive.push({ p: [0.85 + q * Math.cos(a), TABLETOP + 0.075 + 0.012 * (i % 3), -2.34 + q * Math.sin(a)] }); } g.add(instances(new T.SphereGeometry(0.014, 7, 5), M.leaf2, olive));
  const stand = (x, z) => { b.add(lathe([[0, 0], [0.06, 0], [0.02, 0.03], [0.014, 0.2], [0.05, 0.225], [0, 0.225]], 12), M.bronze, { p: [x, TABLETOP + 0.018, z] }); lampParts((s, m, at, r) => b.add(s, m, { p: [x + at[0], TABLETOP + 0.24 + at[1], z + at[2]], r }), M); return [x + TIP[0], TABLETOP + 0.24 + TIP[1], z]; }, tips = [stand(-0.62, -2.05), stand(0.24, -2.42)];
  // a hanging lamp with two flames over the table
  b.add(lathe([[0, 0], [0.06, 0.004], [0.09, 0.03], [0.05, 0.05], [0, 0.05]], 18), M.bronze, { p: [0, HANG, -2.1] }); for (const s of [1, -1]) b.add(softBox(0.09, 0.026, 0.034, 0.01), M.bronze, { p: [s * 0.11, HANG + 0.03, -2.1] }); g.add(rods([[[0, HANG + 0.05, -2.1], [0, UP + 2.55, -2.1], 0.008]], M.iron, false)); for (const s of [1, -1]) tips.push([s * 0.15, HANG + 0.04, -2.1]); lampParts((s, m, at, r) => b.add(s, m, { p: [2.2 + at[0], UP + 1.445 + at[1], -3.92 + at[2]], r }), M); b.build(g);
  g.userData = { flame: flames(tips.map((p, i) => ({ p, w: 0.05, h: 0.09, seed: 0.17 * i + 0.1, wild: 0.03 })), clock, noise), halo: halos(tips.map((p, i) => ({ p: [p[0], p[1] + 0.035, p[2]], size: 0.8, color: '#ffa04c', seed: i * 0.3 })), clock, 0.36) }; g.add(g.userData.flame, g.userData.halo);
}
const HANG = UP + 1.92;

// ---------------------------------------------------------------- the street in the morning: the front of the prison, and further down the open door of Lydia's house
const LYDIA = { x: 2.25, z: -9 };
function street(g, M, r, clock) {
  const b = new Batch(), k = 1 / 4, w = (sx, sy, sz, x, y, z, m, q = k, ry = 0) => b.add(new T.BoxGeometry(sx, sy, sz), m, { p: [x, y, z], r: [0, ry, 0] }, q);
  b.add(sheet(24, 60, (u, v) => { const x = mix(-9, 8, u), z = mix(-34, 13, v), c = Math.abs(x - 0.3) < 2.1 ? 0.05 * (1 - ((x - 0.3) / 2.1) ** 2) : 0; return [x, c - 0.02 + 0.012 * lumps(x * 60, z * 60), z, x / 5, z / 5]; }, false), M.wetRoad);
  for (const [x, z0, z1] of [[-2.6, -4.6, 13], [2.95, -6, 13]]) for (let z = z0; z < z1; z += 1.45) b.add(softBox(1.2, 0.24, 1.42, 0.03), M.wet, { p: [x + 0.03 * Math.sin(z * 7), 0.03, z + 0.7] }, 1 / 3);
  // the prison: bare blocks, one heavy door, no window to the street
  const X = -3.2, P0 = 1.0, P1 = 2.15, blk = 1 / 2.9; w(0.7, 5.4, P0 + 4.6, X - 0.35, 2.7, (P0 - 4.6) / 2, M.ashlar, blk); w(0.7, 5.4, 13 - P1, X - 0.35, 2.7, (13 + P1) / 2, M.ashlar, blk); w(0.7, 3.2, P1 - P0, X - 0.35, 3.8, (P0 + P1) / 2, M.ashlar, blk); w(5, 5.4, 0.7, X - 2.6, 2.7, -4.3, M.ashlar, blk); w(0.95, 0.4, P1 - P0 + 0.7, X - 0.2, 2.42, (P0 + P1) / 2, M.stone, 0.7); w(1.1, 0.16, P1 - P0 + 0.2, X + 0.1, 0.12, (P0 + P1) / 2, M.stone, 0.7); w(0.1, 3.4, 2.4, X - 2.4, 1.7, 1.6, M.black, 1); for (const q of [P0 - 0.3, P1 + 0.3]) w(1.8, 3.4, 0.1, X - 1.55, 1.7, q, M.black, 1); w(1.8, 0.1, 2.4, X - 1.55, 2.9, 1.6, M.black, 1); w(2, 0.1, 2.4, X - 1.6, 0.1, 1.6, M.dark, blk); b.add(sheet(2, 2, (u, v) => [mix(X + 0.35, X - 1.8, u), mix(5.35, 6.0, u), mix(-4.8, 13, v), v * 13, u * 1.6]), M.tile);
  const d = leafDoor(M, 1.08, 2.2); d.position.set(X - 0.62, 0.12, P1 - 0.02); d.rotation.y = 0.15; g.add(d);
  // houses on the right side of the street
  const front = (z0, z1, h, m, x = 3.55) => { w(0.5, h, z1 - z0, x + 0.25, h / 2, (z0 + z1) / 2, m); w(0.03, 0.9, z1 - z0, x - 0.01, 0.45, (z0 + z1) / 2, M.red); b.add(sheet(2, 2, (u, v) => [mix(x - 0.5, x + 2.4, u), mix(h - 0.05, h + 0.85, u), mix(z0 - 0.15, z1 + 0.15, v), v * (z1 - z0) / 1.1, u * 2], true), M.tile); for (let i = 0; i < (z1 - z0) / 0.6; i++) b.add(softBox(0.5, 0.1, 0.1, 0.01), M.wood, { p: [x - 0.24, h - 0.1, z0 + 0.3 + i * 0.6] }, 1); };
  const door = (z, m = M.plank, x = 3.55) => { w(0.08, 2.1, 1.0, x - 0.02, 1.16, z, m, 1.1); w(0.2, 0.2, 1.5, x - 0.06, 2.3, z, M.wood, 0.8); for (const s of [1, -1]) w(0.14, 2.1, 0.12, x - 0.05, 1.16, z + s * 0.56, M.wood, 0.8); }, shut = (z, y, x = 3.55, a = 0) => { w(0.06, 0.95, 0.75, x - 0.005, y, z, M.black, 1); for (const s of [1, -1]) b.add(softBox(0.05, 0.95, 0.37, 0.01), M.plank, { p: [x - 0.05, y, z + s * 0.19], r: [s > 0 ? a : 0, 0, 0] }, 1.2); };
  front(3.0, 13, 4.7, M.rose); door(5.2); shut(7.2, 3.1); shut(4.0, 3.2, 3.55, 0.16); front(-5.6, 3.0, 5.6, M.ochre); door(-1.2); shut(-3.6, 3.7); shut(0.9, 3.7); shut(-1.3, 3.7);
  // Lydia's house closes the view: a warm open door, purple cloth on a pole
  { const { x, z } = LYDIA, h = 5.0, a = x - 0.62, c = x + 0.62, m = M.cream; w(a + 2.6, h, 0.5, (a - 2.6) / 2, h / 2, z - 0.25, m); w(8 - c, h, 0.5, (8 + c) / 2, h / 2, z - 0.25, m); w(c - a, h - 2.3, 0.5, x, h - (h - 2.3) / 2, z - 0.25, m); w(a + 2.6, 0.9, 0.03, (a - 2.6) / 2, 0.45, z + 0.01, M.red); w(8 - c, 0.9, 0.03, (8 + c) / 2, 0.45, z + 0.01, M.red); w(0.5, h, 6, -2.35, h / 2, z - 3.2, m);
    w(1.7, 0.2, 0.7, x, 2.4, z - 0.12, M.wood, 0.8); for (const s of [1, -1]) w(0.13, 2.3, 0.56, x + s * 0.62, 1.15, z - 0.22, M.wood, 0.8); w(1.7, 0.16, 0.8, x, 0.1, z + 0.35, M.stone, 0.7); w(4, 3, 0.2, x, 1.5, z - 3, M.ochre); w(4, 0.1, 3, x, 0.12, z - 1.6, M.paving); w(0.2, 3, 3, x - 1.6, 1.5, z - 1.7, M.ochre); w(0.2, 3, 3, x + 1.6, 1.5, z - 1.7, M.ochre); w(4, 0.1, 3, x, 2.75, z - 1.7, M.wood);
    b.add(sheet(2, 2, (u, v) => [mix(-2.9, 8, v), mix(h - 0.1, h + 1.0, u), mix(z + 0.45, z - 3, u), v * 9, u * 3]), M.tile); w(0.9, 0.95, 0.06, x + 2.4, 3.6, z, M.black, 1); w(0.9, 0.95, 0.06, x - 2.2, 3.6, z, M.black, 1); for (const q of [2.4, -2.2]) for (const s of [1, -1]) b.add(softBox(0.42, 0.95, 0.05, 0.01), M.plank, { p: [x + q + s * 0.62, 3.6, z + 0.12], r: [0, -s * 0.5, 0] }, 1.2);
    b.add(new T.CylinderGeometry(0.03, 0.03, 2.5, 8).rotateZ(PI / 2), M.wood, { p: [x - 2.0, 2.35, z + 0.35] }, 1); const dye = [['#5f2350', -2.75, 0.62], ['#7a3a6a', -2.05, 0.55], ['#46204a', -1.45, 0.5]]; dye.forEach(([col, q, wd], i) => { const m2 = M.dyed.clone(); m2.color.set(col); m2.userData = { patches: [...M.dyed.userData.patches] }; m2.onBeforeCompile = M.dyed.onBeforeCompile; m2.customProgramCacheKey = M.dyed.customProgramCacheKey; g.add(mesh(sheet(16, 10, (u, v) => [x + q + (u - 0.5) * wd, 2.38 - v * (1.35 + 0.15 * i), z + 0.35 + 0.045 * Math.sin(u * 19 + i) * (0.4 + v) + (v < 0.06 ? 0 : 0.02), u, v]), m2)); }); }
  w(6, 5, 6, -7.4, 2.5, -14, M.rose); w(5, 6, 8, -8.4, 3, -24, M.cream); // the street goes on to the left, into the mist
  // tiles that fell in the night, and loose stones: pushed to the side, on nobody
  const shard = sheet(6, 2, (u, v) => { const a = mix(-1.25, 1.25, u); return [Math.sin(a) * 0.075, Math.cos(a) * 0.085 - 0.03, (v - 0.5) * (0.17 + 0.05 * Math.sin(u * 9)), u * 0.3, v * 0.3]; }, false), l = []; for (let i = 0; i < 46; i++) { const s = r.next() < 0.6 ? 1 : -1, z = r.range(-7.5, 8.2), x = s > 0 ? r.range(1.5, 2.9) : r.range(-2.4, -1.5); if (s < 0 && z > -0.6 && z < 3.4) continue; const raised = s > 0 && x > 2.35; l.push({ p: [x, raised ? 0.18 : 0.06, z], r: [r.range(-0.35, 0.35) + (r.next() < 0.3 ? PI : 0), r.range(0, 6), r.range(-0.4, 0.4)], s: r.range(0.7, 1.35), c: r.pick(['#c9a896', '#a88a7a', '#947668']) }); } g.add(instances(shard, M.tile, l)); g.add(instances(clod(9, 1), M.stone, l.slice(0, 22).map((q, i) => ({ p: [q.p[0] + 0.3 * Math.sin(i * 5), q.p[1] - 0.01, q.p[2] + 0.4 * Math.cos(i * 3)], r: [i, i * 2, 0], s: 0.06 + 0.07 * hash(i, 4) }))));
  lampParts((s, m, at, q) => b.add(s, m, { p: [LYDIA.x + 0.9 + at[0], 1.5 + at[1], LYDIA.z - 2.6 + at[2]], r: q, s: 1.4 }), M); b.add(softBox(0.6, 0.05, 0.3, 0.01), M.wood, { p: [LYDIA.x + 0.9, 1.47, LYDIA.z - 2.72] }, 1); b.build(g);
  g.add(halos([{ p: [LYDIA.x, 1.35, LYDIA.z + 0.3], size: 2.6, color: '#ff9a4a', seed: 0.2 }], clock, 0.32));
}
const atDawn = () => { const c = { twist: 0, cell: 0.045, y: 0.02 }; return [P('stand', 'man', -1.75, 1.95, [0, 1.45], { ...PAUL, ...c, nod: 0.05 }), P('arms', 'man', -1.95, 0.95, [0, 0.8], { ...SILAS, ...c, nod: 0 }), P('stand', 'man', -2.72, 1.42, [0, 1.3], { ...JAILER, ...c, y: 0.2, nod: 0.1 }),
  P('plead', 'toga', 0.05, 1.55, [-1.8, 1.8], { robe: '#d9cfbd', cloak: '#e6ddcb', hair: '#5d5148', ...c, nod: 0 }), P('toga', 'toga', 0.1, 0.45, [-1.8, 1.0], { robe: '#d9cfbd', cloak: '#e6ddcb', hair: '#8d857c', ...c, nod: 0 }),
  P('rods', 'plain', 1.0, -0.55, [-1.8, 1.0], { robe: '#8f4a34', ...c, nod: 0 }), P('rods', 'plain', 0.55, -1.75, [-1.8, 0.9], { robe: '#87452f', ...c, nod: 0 }),
  P('hold', 'woman', LYDIA.x - 0.2, LYDIA.z + 0.25, [-0.8, 1], { robe: '#e6dac2', cloak: '#7d2f5e', ...c, y: 0.18, nod: 0 }), P('stand', 'plain', LYDIA.x + 0.4, LYDIA.z - 0.5, [-0.8, 1], { robe: '#7a7c50', ...c, y: 0.17, nod: 0 })]; };

// ---------------------------------------------------------------- the view from above: firm lines for what is known, dashed rings for what is not
function marks(root) {
  const m = new T.MeshBasicMaterial({ color: 0xffcf7a, side: T.DoubleSide, depthTest: false, transparent: true, opacity: 0.95, fog: false }), soft = m.clone(), dash = m.clone(); soft.opacity = 0.5; dash.color.set(0xfff0d0);
  const line = (pts, half, mat) => { const pos = [], idx = []; pts.forEach(([x, z], i) => { const a = pts[Math.max(0, i - 1)], c = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, nx = -(c[1] - a[1]) / l, nz = (c[0] - a[0]) / l, y = onLand(x, z) + 12; pos.push(x + nx * half, y, z + nz * half, x - nx * half, y, z - nz * half); if (i) idx.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); const o = new T.Mesh(g, mat); o.renderOrder = 20; o.frustumCulled = false; root.add(o); };
  line(along(RING, 12).map((p) => [p[0], p[1]]), 6, m); line(WAY.filter((p) => Math.abs(p[0]) < 1180), 5, m); line([[-30, -20], [30, -20], [30, 20], [-30, 20], [-30, -20]].flatMap((p, i, l) => (i < 4 ? [0, 0.25, 0.5, 0.75].map((t) => [mix(p[0], l[i + 1][0], t), mix(p[1], l[i + 1][1], t)]) : [p])), 4, m);
  for (const f of [0.78, 0.5, 0.26]) line(steps(0, 2 * PI, 72).map((a) => { const q = Math.sqrt(-Math.log(f)); return [HILL.x + Math.cos(a) * HILL.rx * q, HILL.z + Math.sin(a) * HILL.rz * q]; }), 3, soft);
  for (const [x, z, R] of Object.values(RINGS)) for (let i = 0; i < 14; i++) line(steps((i * 2 * PI) / 14, ((i + 0.56) * 2 * PI) / 14, 4).map((a) => [x + Math.cos(a) * R, z + Math.sin(a) * R]), 4.4, dash);
}

// ---------------------------------------------------------------- the scene
/** The strength of the shaking after `q` seconds, before the visitor touches the slider: up to the resting value, never above it. */
export const quakeRise = (q, rest) => rest * smooth(0, 2.4, q);

export async function mountPhilippi(canvas, options = {}) {
  const { reducedMotion = false, onReady, onArrive, onQuality, onError, onDial } = options;
  const auto = !['high', 'low'].includes(options.quality), own = new Owner(); let tier = auto ? guessQuality() : options.quality, dead = false, paused = false, away = false, raf = 0, renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: tier === 'low', powerPreference: 'high-performance' }); } catch (e) { onError?.(e); throw e; }
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false;

  const fine = tier === 'high', scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 6000), clock = { value: 0 }, u = (value) => ({ value }), col = () => u(V(0, 0, 0));
  await breathe(); const baker = new Baker(renderer, own), noise = baker.texture(512, 'void main(){ gl_FragColor = vec4(fbm(vUv, 5., 6), fbm(vUv + .3, 9., 5), cells(vUv, 9.).x, 1.); }');
  const U = { uTime: clock, uNoise: u(noise), uSunDir: u(V(0, 1, 0)), uSunCol: col(), uZen: col(), uMid: col(), uLow: col(), uGlow: col(), uFar: u(1500), uLamp: u(Array.from({ length: LAMPS }, () => new T.Vector4(0, 0, 0, 0))), uLampC: u(Array.from({ length: LAMPS }, () => V(1, 0.5, 0.2))), uLampN: u(0), uFloor: u(-99), uDim: u(1), uB0: u(V(-99, -99, -99)), uB1: u(V(99, 99, 99)) }, dustGlow = u(V(0, 0, 0));
  const M = await makeMaterials(baker, tier, own, U), shapes = {}, cell = fine ? 0.055 : 0.07; M.pool = waterMat(U, { still: 0.4, deep: [0.05, 0.05, 0.045] }); M.leaf2 = dress(new T.MeshStandardMaterial({ color: 0x4a5228, roughness: 0.5 }), U); M.dyed = dress(new T.MeshStandardMaterial({ color: 0x5f2350, roughness: 0.9, side: T.DoubleSide }), U); own.add(M.pool); own.add(M.leaf2); own.add(M.dyed);

  // sky, and the light it gives
  const stars = u(0), dome = new T.Mesh(new T.SphereGeometry(3400, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...U, uStars: stars, uCloud: u(1) }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform vec3 uSunCol; uniform float uTime, uStars; ${SKY}
    float hs(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
    void main(){ vec3 d = normalize(vP), c = skyAt(d); float low = smoothstep(.0, .3, .3 - min(uSunDir.y, .3)), lum = dot(uMid, vec3(.33)); vec2 q = d.xz / (max(d.y, 0.) + .16); float w = texture2D(uNoise, q * vec2(.07, .19) + uTime * .0003).r * .6 + texture2D(uNoise, q * vec2(.21, .55) + .3).g * .4;
      float ci = smoothstep(.45, .72, w) * smoothstep(.015, .16, d.y) * (1. - smoothstep(.4, .95, d.y)); vec3 lit = mix(vec3(.92, .94, .96), mix(vec3(.55, .34, .38), vec3(1.3, .62, .34), smoothstep(0., .9, dot(d, uSunDir) * .5 + .5)), low) * smoothstep(.02, .3, lum) * (uSunCol.r + .1); c = mix(c, lit, ci * .5 * smoothstep(.02, .2, lum)); c += uSunCol * 1.6 * smoothstep(.9994, .9998, max(dot(d, uSunDir), 0.)) * step(.01, uGlow.r);
      if (uStars > 0.) { vec3 g = floor(d * 210.); vec3 f = fract(d * 210.) - .5; float s = step(.9965, hs(g)); c += vec3(.75, .84, 1.) * s * (1. - smoothstep(.05, .42, length(f))) * uStars * (.4 + .9 * hs(g + 3.)) * smoothstep(.02, .2, d.y); }
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  const envs = {}, envFor = (name) => (envs[name] ??= (() => { // sky above, lit earth below
    const H = HOURS[name], s = new T.Scene(), v = (a) => u(V(...a)); s.add(new T.Mesh(new T.SphereGeometry(20, 32, 20), new T.ShaderMaterial({ side: T.BackSide, uniforms: { uSunDir: v(H.sun), uZen: v(H.zen), uMid: v(H.mid), uLow: v(H.low), uGlow: v(H.glow), uFar: u(1e6), uCol: v(H.col), uK: u(H.I * (0.12 + 0.6 * H.sun[1])) }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform vec3 uCol; uniform float uK; ${SKY} void main(){ vec3 d = normalize(vP), c = skyAt(d) * 1.2; vec3 e = vec3(.40, .32, .23) * (uCol * uK * .3 + uMid * .4); c = mix(c, e, smoothstep(.0, .08, -d.y)); gl_FragColor = vec4(c, 1.); }` })));
    const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); own.add(rt); s.children[0].geometry.dispose(); s.children[0].material.dispose(); return rt.texture; })());
  const sun = new T.DirectionalLight(0xffffff, 4); sun.castShadow = true; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.autoUpdate = false; scene.add(sun, sun.target);
  // the one flame that throws shadows
  const key = new T.SpotLight(0xffa860, 0, 0, 1.25, 0.5, 2); key.castShadow = true; key.shadow.bias = -0.0012; key.shadow.normalBias = 0.035; key.shadow.autoUpdate = false; key.shadow.radius = 2.2; key.shadow.camera.near = 0.08; key.shadow.camera.far = 14; scene.add(key, key.target);

  // parts that only some stops need: made when they are first needed
  const root = new T.Group(); scene.add(root);
  const part = {}, makers = {}, group = (name, make) => { makers[name] = () => { const g = (part[name] = new T.Group()); root.add(g); make(g, random(name.length * 31 + name.charCodeAt(0))); return g; }; }, need = (name) => part[name] ?? makers[name]();
  const crowd = (g, list, o) => { folk(g, M, list, o?.cell ?? cell, shapes); blobs(g, list.map((p) => [p.x + (['stocks', 'stocks2'].includes(p.pose) ? 0.35 : 0), p.y ?? 0, p.z, (LOW.includes(p.pose) ? 0.62 : 0.42) * (p.look === 'child' ? 0.6 : 1), o?.dark ?? 0.55])); };
  group('land', (g) => { earth(g, M, U); cityWall(g, M); }); group('town', (g) => town(g, M)); group('road', (g, r) => { g.add(mesh(ribbon(WAY, 3.6, 0.06), M.basalt, false)); for (const x of [-470, -375, -280, -185, 100, 195, 290, 385, 480]) g.add(mesh(ribbon(steps(-200, 330, 30).filter((z) => inWalls(x, z) && toLine(RING, x, z) > 12).map((z) => [x, z]), 2.2, 0.05), M.earth, false)); });
  group('travel', (g, r) => { onTheWay(g, M, r); crowd(g, onRoad().list, { cell: fine ? 0.06 : 0.075 }); }); group('windows', (g) => windows(g, clock)); group('marks', marks);
  group('brook', (g, r) => { brook(g, M, U); riverPlace(g, M, r, clock); crowd(g, atRiver(), { cell: fine ? 0.045 : 0.06 }); });
  group('square', (g, r) => square(g, M, r)); group('people', (g) => { const { main, lictor, people } = atForum(); crowd(g, [...main, ...lictor, ...people]); bundles(g, M, lictor); });
  const doors = {}; group('cell', (g, r) => { prison(g, M, r); doors.gate = barGate(M); doors.gate.position.set(HINGE.gate[0], 0, HINGE.gate[1]); doors.door = leafDoor(M); doors.door.position.set(HINGE.door[0], 0, HINGE.door[1]); doors.outer = leafDoor(M); doors.outer.position.set(HINGE.outer[0], 0, HINGE.outer[1]); doors.lamp = hangingLamp(M, clock, noise); doors.low = timber(M, false); doors.top = timber(M, true); doors.low.position.set(STOCK.x, 0, STOCK.z0); g.add(doors.gate, doors.door, doors.outer, doors.lamp, doors.low, doors.top); doors.dust = trickle(clock, noise, dustGlow); doors.grit = grit(fine ? 520 : 260, clock, r, { value: U.uLamp.value[0] }); g.add(doors.dust, doors.grit); });
  group('others', (g) => { crowd(g, otherPrisoners(), { cell: fine ? 0.055 : 0.07 }); const a = chains(M, false), b = chains(M, true); g.add(a, b); doors.fast = a; doors.loose = b; }); group('two', (g) => { const a = new T.Group(), b = new T.Group(); crowd(a, inStocks(false)); crowd(b, inStocks(true)); g.add(a, b); doors.bound = a; doors.free = b; });
  const bearers = []; group('called', (g) => crowd(g, called())); group('lamps', (g) => { BRING.forEach((q, i) => { const o = bearer(M, q, i, shapes, clock, noise); bearers.push(o); g.add(o); }); });
  group('home', (g) => home(g, M)); group('below', (g) => { crowd(g, inYard()); yardThings(g, M, clock, noise); }); group('above', (g) => { crowd(g, atTable()); tableThings(g, M, clock, noise); });
  group('street', (g, r) => street(g, M, r, clock)); group('dawn', (g) => { const l = atDawn(); crowd(g, l, { dark: 0.4 }); bundles(g, M, l.filter((p) => p.pose === 'rods')); });

  // ---- state
  const walk = new Walk(STATIONS), look = dragLook(canvas, own); if (reducedMotion) clock.value = 20;
  const inset = { left: 0, bottom: 0 }, view = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 }, LAST = STATIONS.length - 1, now = { sun: V(0, 1, 0), col: V(1, 1, 1), I: 1, env: 1, exp: 1 };
  let W = 1, H = 1, station = -1, s = 0, from = 0, to = 0, t = 1, dur = 1, aerial = false, arrive = null, bloom = null, shadowDirty = 4, keyDirty = 4, frames = 0, last = 0, sharp = 1, fade = 0, cutTo = null, tock = 0;
  const euler = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), m1 = new T.Matrix4(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), up = V(0, 1, 0), old = V(0, 0, 0), oldBox = [], oldKey = V(0, 0, 0);
  // the visitor's own hand. [where the slider starts, where it comes to rest]
  const DIAL = { midnight: [0.12, 0.62], quake: [0, 0.3], here: [0, 0.42], house: [0, 0] }, dial = { now: 0, to: 0, on: null, slow: false };
  const night = { flame: 0.1, open: 0, level: 0, since: 0, dip: 0, sway: 0, freed: false }; // flame: light of the lamp; open: how far the doors stand open; level: strength of the shaking

  let ready = false;
  /** Another quality needs other shaders. The last picture stays until they are there. */
  async function change(q) {
    ready = false; tier = q; await prepare3d(renderer, scene, cam, TIERS[q].bloom ? bloom : null); if (dead) return;
    applyTier(); ready = true; start();
  }
  function applyTier() {
    const c = TIERS[tier]; renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, c.pixels) * sharp);
    for (const [l, n] of [[sun, c.shadow], [key, c.key]]) if (l.shadow.mapSize.x !== n) { l.shadow.mapSize.set(n, n); l.shadow.map?.dispose(); l.shadow.map = null; } shadowDirty = keyDirty = 4;
    const canBloom = c.bloom && renderer.extensions.has('EXT_color_buffer_float'); if (canBloom && !bloom) bloom = new Bloom(renderer, { strength: 0.2, threshold: 1.15 }); if (!canBloom && bloom) { bloom.dispose(); bloom = null; } size();
  }
  function size() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setSize(W, H, false); const p = renderer.getPixelRatio(); bloom?.setSize(Math.round(W * p), Math.round(H * p)); scene.traverse((o) => { if (o.material?.uniforms?.uPx) o.material.uniforms.uPx.value = H * p; }); }
  const head = () => (aerial ? 0 : Math.min(56, H * 0.08)), free = () => ({ w: Math.max(80, W - inset.left), h: Math.max(80, H - inset.bottom - head()) });
  /** Sets the lens so the free part of the screen shows `half` (tangent), with the subject in its middle. */
  function lensTo(half) {
    const f = free(), full = half * (H / f.h), lift = (inset.bottom - head()) / 2; cam.aspect = W / H; cam.fov = (Math.atan(Math.min(full, 2.6)) * 360) / PI; cam.near = aerial ? 20 : station < 3 ? 0.4 : 0.08; cam.far = aerial ? 20000 : 6000;
    if (inset.left || lift) cam.setViewOffset(W, H, -inset.left / 2, lift, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix();
  }
  const at = (i) => (i < 0 ? OPENING : STATIONS[i]), walks = (a, b) => b === a + 1 && a >= 0 && !!STATIONS[a].walk;
  /** Shows the parts of the stops a and b (the same one while standing). */
  function setParts(a, b) {
    const on = new Set([...at(a).show.split(' '), ...at(b).show.split(' ')]); if (a === 0 && !aerial) on.add('travel'); if (aerial) { on.clear(); for (const n of ['land', 'town', 'road', 'marks']) on.add(n); }
    for (const n of on) need(n); for (const [n, g] of Object.entries(part)) g.visible = on.has(n); shadowDirty = keyDirty = 4; size();
  }
  function setDial(i, stay = false) { const name = NAMES[i], d = DIAL[name]; dial.on = d ? name : null; if (d) { if (!stay) dial.now = reducedMotion ? d[1] : d[0]; dial.to = d[1]; dial.slow = true; onDial?.(d[1]); } night.since = 0; if (name === 'midnight' || !name) { night.open = 0; night.freed = false; night.level = 0; } if (name === 'here' || (name === 'quake' && reducedMotion)) { night.open = 1; night.freed = true; } if (name === 'midnight') night.flame = 0.06; if (name === 'quake') night.flame = Math.max(night.flame, 0.8); night.dip = 0; }
  const ease = (x) => x * x * (3 - 2 * x), ripple = (a) => 0.94 + 0.04 * Math.sin(clock.value * 7.3 + a * 9) + 0.03 * Math.sin(clock.value * 11.9 + a * 4) * Math.sin(clock.value * 2.3 + a);
  function turnDial(dt) {
    const quake = dial.on === 'quake'; if (quake) night.since += dt;
    if (dial.on && dial.now !== dial.to && !(quake && dial.slow)) { const k = dial.slow ? dt * (dial.on === 'midnight' ? 0.22 : 0.085) : dt * 1.6, d = dial.to - dial.now; dial.now = Math.abs(d) <= k ? dial.to : dial.now + Math.sign(d) * k; }
    if (quake && dial.slow) { const q = night.since; dial.now = reducedMotion ? dial.to : quakeRise(q, dial.to); }
    night.level = quake && !aerial ? dial.now : 0;
    if (quake && night.open === 0 && (night.since > 1.5 || (!dial.slow && dial.now > 0.45))) night.open = 0.0001;
    if (night.open > 0 && night.open < 1) { night.open = Math.min(1, night.open + dt / 1.5); if (night.open > 0.1) night.freed = true; night.dip = Math.sin(PI * clamp(night.open / 0.24)) * (night.open < 0.24 ? 1 : 0); keyDirty = 2; } // the light sinks for a moment, and every bond is loose
  }
  const tipAt = V(0, 0, 0), put = (i, p, w, c) => { U.uLamp.value[i].set(p.x, p.y, p.z, w); if (c) U.uLampC.value[i].set(...c); }, AMBER = [1, 0.47, 0.17], BLUE = [0.32, 0.5, 1], NONE = V(0, -50, 0);
  /** Where each flame is and how strongly it burns; doors, chains and the stocks. */
  function lights(dt) {
    const name = aerial || station < 0 ? '' : NAMES[station], inside = ['midnight', 'quake', 'here'].includes(name), T0 = clock.value; let n = 0, I = 0; for (let i = 0; i < LAMPS; i++) put(i, NONE, 0, AMBER);
    U.uFloor.value = -99; U.uB0.value.set(-99, -99, -99); U.uB1.value.set(99, 99, 99);
    if (inside) {
      const L = night.level, o = night.open, e = ease(clamp(o)), swing = reducedMotion ? 0 : L; U.uB0.value.set(0, 0, -3); U.uB1.value.set(ROOM.x, ROOM.h, ROOM.z);
      doors.gate.rotation.y = -1.9 * ease(clamp(o * 1.25)) - 0.05 * swing * Math.sin(T0 * 6.1); doors.door.rotation.y = -1.52 * ease(clamp(o * 1.1)) + (o >= 1 ? 0.07 * swing * Math.sin(T0 * 5.3) : 0) + (o === 0 ? 0.008 * swing * Math.sin(T0 * 31) : 0); doors.outer.rotation.y = -1.75 * ease(clamp(o * 1.35 - 0.35)) + (o >= 1 ? 0.09 * swing * Math.sin(T0 * 4.1) : 0);
      // the upper timber lifts, turns and lies on the floor before the lower one
      { const a = clamp(o * 1.4), rise = Math.sin(PI * a) * 0.22; doors.top.position.set(STOCK.x + 0.42 * ease(a), mix(0.152, 0.0, ease(clamp(a * 1.5 - 0.5))) + rise, STOCK.z0 + 0.12 * a); doors.top.rotation.set(0.0, 0.16 * ease(a), -0.0 + 0.5 * Math.sin(PI * a)); }
      if (doors.bound) { doors.bound.visible = !night.freed; doors.free.visible = night.freed; doors.fast.visible = !night.freed; doors.loose.visible = night.freed; }
      const want = name === 'midnight' ? mix(0.08, 1.75, (dial.on ? dial.now : 0.62) ** 1.4) : name === 'quake' ? 0.8 : 0, f = (night.flame += (want - night.flame) * (reducedMotion || name === 'here' ? 1 : 1 - Math.exp(-dt * 5))) * (1 - 0.35 * night.dip);
      night.sway += ((name === 'here' ? 0 : 0.012 + 0.42 * swing) - night.sway) * (1 - Math.exp(-dt * 1.6)); const ax = reducedMotion ? 0 : night.sway * Math.sin(T0 * 3.62), az = reducedMotion ? 0 : night.sway * 0.62 * Math.sin(T0 * 3.62 * 0.93 + 1.1); doors.lamp.rotation.set(ax, 0.6, az); doors.lamp.updateMatrixWorld(); tipAt.copy(doors.lamp.userData.tip).applyMatrix4(doors.lamp.matrixWorld);
      doors.lamp.userData.flame.visible = doors.lamp.userData.halo.visible = f > 0.03; doors.lamp.userData.flame.material.uniforms.uGain.value = 0.35 + 0.65 * Math.min(1, f); doors.lamp.userData.halo.material.uniforms.uGain.value = 0.42 * f;
      doors.dust.material.uniforms.uShake.value = clamp(L * 1.15 + (name === 'quake' ? 0.06 : 0)); doors.dust.visible = name === 'quake' && L > 0.01; doors.grit.material.uniforms.uShake.value = L; doors.grit.visible = name !== 'here';
      if (name !== 'here') { const p = f * ripple(0.3); put(0, tipAt, 0.95 * p * (1 + 0.35 * p), AMBER); dustGlow.value.set(0.42, 0.24, 0.12).multiplyScalar(p); n = 1; I = 9.5 * p; key.position.copy(tipAt); key.target.position.set(tipAt.x - 0.75, tipAt.y - 1.2, tipAt.z - 0.42); key.angle = 1.3; }
      else { let first = -1; BRING.forEach((q, i) => { const g = bearers[i], p = clamp((dial.now - i * 0.165) / 0.3), way = p * 7, a = [3.98, -4.4], c = [3.98, 0.55], d0 = 4.95, d1 = Math.hypot(q.to[0] - c[0], q.to[1] - c[1]), d = ease(p) * (d0 + d1), k = clamp(d / d0), m = d > d0 ? (d - d0) / d1 : 0, x = mix(mix(a[0], c[0], k), q.to[0], m), z = mix(mix(a[1], c[1], k), q.to[1], m), dir = p < 1 ? (m > 0 ? Math.atan2(q.to[1] - c[1], q.to[0] - c[0]) : PI / 2) : Math.atan2(q.face[1] - q.to[1], q.face[0] - q.to[0]); g.visible = p > 0 || i === 0; const turn = -dir, old2 = g.userData.turn ?? turn; let dd = turn - old2; dd = Math.atan2(Math.sin(dd), Math.cos(dd)); g.userData.turn = reducedMotion ? turn : old2 + dd * (1 - Math.exp(-dt * 6)); g.position.set(x, Math.abs(Math.sin(way * 2.4)) * 0.018 * (p < 1 ? 1 : 0), z); g.rotation.set(0, g.userData.turn, 0); g.updateMatrixWorld(); if (!g.visible) return; v1.copy(g.userData.tip).applyMatrix4(g.matrixWorld); const b = ripple(i) * (i ? smooth(0, 0.1, p) : 1); put(n++, v1, (i ? 0.95 : 0.5) * b, AMBER); if (first < 0) { first = i; I = 7.5 * b; key.position.copy(v1); key.target.position.set(mix(3.6, 1.5, clamp(p * 1.6 - 0.6)), 0.85, mix(3.2, 1.9, clamp(p * 1.6 - 0.6))); key.angle = 1.15; } }); }
      if (e > 0.02) { v1.set(4.0, 1.7, -4.6); put(n++, v1, 0.5 * e, BLUE); v1.set(3.98, 0.9, -1.0); put(n++, v1, 0.1 * e, BLUE); } // the night outside comes in through the open doors
    } else if (name === 'house') {
      const d = dial.on ? dial.now : 0, low = 1 - 0.85 * smooth(0.5, 0.85, d), high = smooth(0.1, 0.5, d); part.below.visible = d < 0.97; part.above.visible = d > 0.08; U.uFloor.value = UP - 0.1;
      const y = part.below.userData, a = part.above.userData; y.flame.material.uniforms.uGain.value = low; y.halo.material.uniforms.uGain.value = 0.42 * low; a.flame.material.uniforms.uGain.value = high; a.halo.material.uniforms.uGain.value = 0.36 * high;
      put(0, y.tip, 1.0 * low * ripple(0.4)); v1.set(2.64, 1.2, 0.62); put(1, v1, 0.7 * low * ripple(2)); v1.set(-1.05, TABLETOP + 0.32, -2.0); v1.set(-0.54, TABLETOP + 0.34, -2.02); put(2, v1, 0.5 * high * ripple(0.6)); v1.set(0.33, TABLETOP + 0.34, -2.38); put(3, v1, 0.5 * high * ripple(1.5)); v1.set(0, HANG + 0.1, -2.05); put(4, v1, 1.0 * high * ripple(3)); v1.set(2.3, UP + 1.52, -3.8); put(5, v1, 0.5 * high * ripple(5)); n = 6;
      if (d < 0.5) { key.position.copy(y.tip); key.target.position.set(-1.2, 0.55, 2.55); key.angle = 1.2; I = 11 * (1 - smooth(0.28, 0.5, d)); } else { key.position.set(0, HANG - 0.02, -2.1); key.target.position.set(0, UP, -2.02); key.angle = 1.32; I = 6.5 * smooth(0.5, 0.74, d); }
    } else if (name === 'morning') { v1.set(LYDIA.x + 0.5, 1.75, LYDIA.z - 1.9); put(0, v1, 3.4 * ripple(1), AMBER); v1.set(LYDIA.x, 1.4, LYDIA.z + 0.4); put(1, v1, 1.5 * ripple(1), AMBER); n = 2; }
    U.uLampN.value = n; key.intensity = I; key.color.setRGB(1, 0.5, 0.2); if (I > 0 && key.position.distanceToSquared(oldKey) > 4e-6) { oldKey.copy(key.position); keyDirty = Math.max(keyDirty, 1); }
  }
  const hourName = (i) => (aerial ? 'high' : at(i).hour);
  function hour() {
    const h = HOURS[hourName(station)], set = (o, p) => o.set(p[0], p[1], p[2]); // stops that are joined by a walk share one hour
    set(now.sun, h.sun).normalize(); set(now.col, h.col); for (const [n, p] of [['uZen', 'zen'], ['uMid', 'mid'], ['uLow', 'low'], ['uGlow', 'glow']]) set(U[n].value, h[p]); for (const p of ['I', 'env', 'exp']) now[p] = h[p]; U.uSunDir.value.copy(now.sun); U.uSunCol.value.copy(now.col); U.uFar.value = h.far; stars.value = h.stars ?? 0;
    const e = envFor(hourName(station)); if (scene.environment !== e) scene.environment = e; scene.environmentIntensity = now.env; sun.intensity = now.I; sun.color.setRGB(now.col.x, now.col.y, now.col.z); renderer.toneMappingExposure = now.exp * (1 - fade);
  }
  function pose(dt) {
    const f = free(), ratio = f.w / f.h;
    if (aerial) { const half = 0.3, cx = -70, cz = -20, d = Math.max(860 / half / ratio, 700 / half); view.pos.set(cx, d * 0.86, cz + d * 0.5); v1.set(cx, 0, cz); view.quat.setFromRotationMatrix(m1.lookAt(view.pos, v1, up.set(0, 1, 0))); view.half = half; } else if (station < 0) {
      const a = reducedMotion ? 0 : clock.value * 0.02, o = OPENING; v1.set(o.pos[0] - 26 * Math.sin(a), o.pos[1] + 2 * Math.sin(a * 0.7), o.pos[2] - 8 * Math.sin(a)); view.pos.copy(v1); v2.set(...o.look); view.quat.setFromRotationMatrix(m1.lookAt(v1, v2, up.set(0, 1, 0))); view.half = lens({ pos: v1, look: v2, fit: ratio < 1 ? [250, 260] : o.fit }, ratio);
    } else {
      walk.at(s, ratio, view); const up2 = dial.on === 'house' ? smooth(0, 1, dial.now) : 0;
      if (up2 > 0) { v1.set(...TABLE.pos); v2.set(...TABLE.look); view.quat.slerp(q1.setFromRotationMatrix(m1.lookAt(v1, v2, up.set(0, 1, 0))), up2); view.half = mix(view.half, lens({ pos: v1, look: v2, fit: TABLE.fit }, ratio), up2); view.pos.lerp(v1, up2); view.pos.z += 5.6 * up2 * (1 - up2); }
      if (!reducedMotion) { const k = t < 1 ? Math.sin(PI * t) : 0, T0 = clock.value, L = night.level * night.level; view.pos.y += Math.sin(T0 * 0.9) * 0.006 + Math.abs(Math.sin(T0 * 4.2)) * 0.014 * k; if (L > 0) { view.pos.x += 0.011 * L * Math.sin(T0 * 23.1); view.pos.y += 0.013 * L * Math.sin(T0 * 27.7 + 1); q1.setFromEuler(euler.set(0.0024 * L * Math.sin(T0 * 19.3), 0, 0.005 * L * Math.sin(T0 * 13.7 + 2))); view.quat.multiply(q1); } } }
    look.scale = clamp(view.half * 1.5, 0.35, 1); look.step(dt); cam.position.copy(view.pos); cam.quaternion.copy(view.quat);
    if (Math.abs(look.yaw) + Math.abs(look.pitch) > 1e-4) { if (aerial) { q1.setFromAxisAngle(v1.set(1, 0, 0), look.pitch * 0.35); cam.quaternion.multiply(q1); q1.setFromAxisAngle(v1.set(0, 1, 0), look.yaw * 0.35); cam.quaternion.multiply(q1); } else { euler.setFromQuaternion(view.quat); euler.y += look.yaw; euler.x = clamp(euler.x + look.pitch, -1.35, 1.35); euler.z = 0; cam.quaternion.setFromEuler(euler); } }
    lensTo(view.half); cam.updateMatrixWorld();
  }
  /** The shadow map of the sun covers only what the stop shows, so its edges are sharp. */
  function shadowBox() {
    const box = aerial ? [0, 0, -40, 760] : at(station).sh, c = sun.shadow.camera; if (now.I === 0) { shadowDirty = 0; return; }
    if (box.some((v, i) => v !== oldBox[i]) || old.distanceToSquared(now.sun) > 1e-7) { box.forEach((v, i) => { oldBox[i] = v; }); old.copy(now.sun); const R = box[3], far = Math.max(60, R * 3); sun.target.position.set(box[0], box[1], box[2]); sun.position.copy(now.sun).multiplyScalar(far).add(sun.target.position); Object.assign(c, { left: -R, right: R, top: R, bottom: -R, near: 1, far: far * 2 }); sun.shadow.bias = -0.0004 * Math.max(1, R / 40); sun.shadow.normalBias = 0.03 * Math.max(1, R / 25); c.updateProjectionMatrix(); shadowDirty = Math.max(shadowDirty, 1); }
  }
  function draw(dt) {
    renderer.info.reset();
    if (cutTo !== null) { fade = Math.min(1, fade + dt / 0.35); if (fade === 1) { const i = cutTo; cutTo = null; place(i); const f = arrive; arrive = null; f?.(); } } else if (fade > 0) fade = Math.max(0, fade - dt / 0.45);
    if (t < 1) { t = Math.min(1, t + dt / dur); s = from + (to - from) * (t * t * t * (t * (t * 6 - 15) + 10)); if (t === 1) { s = to; setParts(to, to); const f = arrive; arrive = null; f?.(); } }
    turnDial(dt); hour(); lights(dt); pose(dt); shadowBox(); sun.shadow.needsUpdate = shadowDirty > 0; key.shadow.needsUpdate = keyDirty > 0 && key.intensity > 0; if (shadowDirty > 0) shadowDirty--; if (keyDirty > 0) keyDirty--; if (!ready) return; // before the shaders are there: only light and lens are set
    if (bloom) bloom.render(scene, cam); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  }
  /** Stands at stop i at once. */
  function place(i) { station = i; look.yaw = look.pitch = 0; look.reset(); s = from = to = Math.max(i, 0); t = 1; setParts(i, i); setDial(i); }
  // A slow device first drops to the low tier, then draws fewer pixels, down to half.
  const relax = () => { if (!auto) return; if (tier === 'high') api.setQuality('low'); else if (sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.25); applyTier(); } }; let watch = frameWatch(42, relax);
  function tick(time) {
    if (dead) return; raf = 0; if (paused || away || document.hidden) return; raf = requestAnimationFrame(tick); const ms = last ? time - last : 16; last = time; const dt = Math.min(ms / 1000, 0.1); if (!reducedMotion) clock.value += dt; else if (frames < 4) clock.value += 0.001;
    try { draw(dt); } catch (e) { api.pause(); onError?.(e); return; } if (++frames === 3) onReady?.(); if (frames > 5) watch(ms);
  }
  const start = () => { if (ready && !raf && !dead && !paused && !away && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }, listen = (o, n, f) => { o.addEventListener(n, f); own.add({ dispose: () => o.removeEventListener(n, f) }); };
  listen(document, 'visibilitychange', start); listen(canvas, 'webglcontextlost', (e) => { e.preventDefault(); api.pause(); onError?.(new Error('WebGL context lost')); });
  const ro = new ResizeObserver(size), io = new IntersectionObserver(([e]) => { away = !e.isIntersecting; start(); }); ro.observe(canvas); io.observe(canvas); own.add({ dispose: () => { ro.disconnect(); io.disconnect(); } }); // nothing is drawn while the canvas is off the screen
  /** Ends a walk or a cut that is under way, so its promise is kept. */
  const settle = () => { if (cutTo !== null) { const i = cutTo; cutTo = null; fade = 0; place(i); } if (t < 1) { t = 1; s = from = to; setParts(to, to); } const f = arrive; arrive = null; f?.(); };
  const api = {
    stations: STATIONS.length,
    go(i, { jump = false } = {}) {
      i = Math.round(clamp(i, -1, LAST)); if (cutTo !== null) settle(); else { arrive?.(); arrive = null; } if (aerial) { api.setAerial(false); jump = true; }
      if (jump || reducedMotion || station < 0 || i < 0 || Math.abs(i - station) > 1) { fade = 0; place(i); onArrive?.(i); return Promise.resolve(); }
      if (i === station && t === 1) { onArrive?.(i); return Promise.resolve(); }
      if (!walks(station, i)) { if (t < 1) t = 1; cutTo = i; return new Promise((done) => { arrive = () => { onArrive?.(i); done(); }; }); } // place and hour change: the screen darkens for a moment
      const a = station; station = i; look.reset(); from = s; to = i; dur = 2.6; t = 0; setParts(a, i); dial.on = null; return new Promise((done) => { arrive = () => { if (t === 1) { setDial(i); onArrive?.(i); } done(); }; });
    },
    setAerial(on) { if (!!on === aerial) return; settle(); aerial = !!on; setParts(station, station); look.reset(); look.yaw = look.pitch = 0; },
    project(name) { const p = PLACES[name]; if (!p) return { x: 0, y: 0, visible: false }; v1.set(p[0], onLand(p[0], p[2]) + 12, p[2]).project(cam); const x = (v1.x * 0.5 + 0.5) * W, y = (0.5 - v1.y * 0.5) * H, seen = v1.z < 1, ring = Object.values(RINGS).find((q) => q[0] === p[0] && q[1] === p[2]); let r = 0; if (ring) { v1.set(p[0] + ring[2], onLand(p[0], p[2]) + 12, p[2]).project(cam); r = Math.abs((v1.x * 0.5 + 0.5) * W - x); } return { x, y, r: r || undefined, visible: seen && x >= 0 && x <= W && y >= 0 && y <= H }; },
    /** 0..1. `midnight`: light of the lamp; `quake`: strength of the shaking; `here`: lamps brought in; `house`: from the yard up to the table. */
    setDial(x) { if (!dial.on) return; dial.to = clamp(x); dial.slow = false; if (reducedMotion) dial.now = dial.to; keyDirty = 2; }, get dial() { return dial.on ? dial.to : null; },
    setInset({ left = 0, bottom = 0 } = {}) { inset.left = left; inset.bottom = bottom; }, setTime() { /* each stop has its own hour */ },
    setQuality(q) { if (!TIERS[q] || q === tier) return; change(q).then(() => { watch = frameWatch(42, relax); onQuality?.(tier); }); }, pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, resume() { paused = false; start(); },
    dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); settle(); own.freeScene(scene); bloom?.dispose(); renderer.dispose(); },
    debug: { info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality: tier, sharp, s, station }), scene, cam, part, STATIONS, OPENING, TABLE, U, HOURS, walk, night, sun, key, step: (dt) => { if (!reducedMotion) clock.value += dt; draw(dt); } },
  };
  for (const n of OPENING.show.split(' ')) { await breathe(); need(n); }
  await breathe(); setParts(-1, -1); applyTier(); draw(0); await prepare3d(renderer, scene, cam, bloom); ready = true; start(); onQuality?.(tier); return api;
}

// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in capernaum.d.ts.
// A house in Capernaum on the day of Mark 2:1-12, as a walk with ten stops. 1 unit = 1 metre.
// x = east, z = south, y = up. The origin is the inner north-west corner of the big room, at floor level. The lake is in the south.
// The plan borrows the one room of the village that has published measurements. The page's words say what the text gives and what
// this model adds. Whose house it was is not known. Jesus is not shown: his place is in the south-east corner of the room,
// where the visitor stands at the stop `room`.
import * as T from 'three';
import {
  Baker, Batch, Bloom, Owner, STAND, Walk, breathe, canvasTexture, clamp, cloth, dragLook, flames, frameWatch, guessQuality, halos, instances, lathe,
  lens, matrix, mix, patch, person, plumes, random, sculpt, sdf, smooth, softBox, tube, prepare3d,
} from './kit.js';

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const TIERS = { high: { pixels: 2, shadow: 2048, tex: 1024, bloom: true }, low: { pixels: 1.5, shadow: 1024, tex: 512, bloom: false } };

// ---------------------------------------------------------------- the plan, in metres
const ROOM = { x: 5.8, z: 6.45 }, WALL = 0.6, UNDER = 2.3, BEAM = 0.22, POLES = 2.52, REEDS = 2.58, SOIL = 2.62, TOP = 2.86; // heights: underside of the beams, then layer by layer up to the top of the roof
const BEAMS = [1.025, 2.125, 3.225, 4.325, 5.425], HOLE = { x0: 1.9, x1: 3.9, z0: 3.35, z1: 4.2 }, MAT = { l: 1.8, w: 0.6, t: 0.05 }; // the opening lies between two beams: no beam is cut
const DOOR = { x0: 0.5, x1: 1.4, h: 1.7 }, STAIR = { n: 13, rise: 0.22, run: 0.28, foot: 6.0, z0: -1.4, z1: -0.6 }, GATE = { z0: -5.3, z1: -4.1, h: 1.9 }, POSTS = [[4.5, 2.125], [1.35, 4.325]];
const YARD = { x0: -4.6, x1: 6.4, z0: -5.6, z1: -0.6, arm: -0.6, south: 6.65 }, SHORE = 37, WATER = -1.45;
const NAMES = ['shore', 'lane', 'courtyard', 'door', 'four', 'steps', 'roof', 'opening', 'room', 'out'];
const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** The ground is level around the house and falls slowly to the lake. */
const coast = (x, z) => z + 1.4 * Math.sin(x * 0.07 + 1), ground = (x, z) => -1.45 * smooth(10, SHORE, coast(x, z)) - 2.6 * smooth(SHORE - 1, SHORE + 26, coast(x, z)) + 0.05 * Math.sin(x * 0.31 + z * 0.17) * smooth(12, 20, z);
/** The lane bends a little: the middle of it at z. */
const lane = (z) => 10.8 - 3.1 * smooth(4, 24, z) + 0.5 * smooth(-4, -16, z);

// ---------------------------------------------------------------- the hour: the morning goes on from stop to stop
const lin = (h, k = 1) => new T.Color(h).toArray().map((v) => v * k);
const HOURS = {
  dawn: { sun: [0.9, 0.2, 0.2], col: lin('#ffb070'), I: 4.4, zen: [0.05, 0.11, 0.27], mid: [0.23, 0.29, 0.42], low: [0.66, 0.5, 0.42], glow: [1.0, 0.52, 0.22], env: 0.75, exp: 0.92 },
  early: { sun: [0.8, 0.5, 0.14], col: lin('#ffcf94'), I: 5, zen: [0.045, 0.125, 0.34], mid: [0.17, 0.3, 0.52], low: [0.62, 0.6, 0.56], glow: [0.95, 0.62, 0.32], env: 0.85, exp: 0.86 },
  morning: { sun: [0.6, 0.66, -0.16], col: lin('#ffdba8'), I: 5, zen: [0.045, 0.13, 0.37], mid: [0.16, 0.32, 0.58], low: [0.6, 0.65, 0.68], glow: [0.8, 0.6, 0.38], env: 0.85, exp: 0.8 },
  high: { sun: [0.45, 0.86, 0.1], col: lin('#ffe4b8'), I: 5.2, zen: [0.045, 0.13, 0.38], mid: [0.16, 0.33, 0.6], low: [0.6, 0.68, 0.74], glow: [0.7, 0.58, 0.42], env: 0.85, exp: 0.78 },
};
HOURS.inside = { ...HOURS.high, exp: 1.25 }; HOURS.noon = { ...HOURS.high, sun: [0.2, 0.95, 0.12], exp: 1.5 };
for (const h of Object.values(HOURS)) { const l = Math.hypot(...h.sun); h.sun = h.sun.map((v) => v / l); }

// Where the visitor stands, what they look at, how large the subject is (half width, half height), the hour,
// the middle and size of the shadow map, and the parts that only this stop needs. `walk`: the way to the next stop is walked.
const STATIONS = [
  { hour: 'dawn', pos: [15.5, 0.75, 43.5], look: [0.6, 0.35, 27], fit: [10.6, 5.2], sh: [3, 0, 30, 22], show: 'shore', walk: true, via: [[14.5, 1, 36], [11.4, 1.5, 27], [10.7, 1.7, 21]] },
  { hour: 'early', pos: [9.75, 1.7, 13.9], look: [10.6, 1.5, 2], fit: [3, 2.6], sh: [10, 0, 2, 13], show: 'lane yard', walk: true, via: [[10.7, 1.75, 5], [10.5, 1.75, -1.4], [9.2, 1.75, -4], [6.9, 1.7, -4.7]] },
  { hour: 'morning', pos: [6.0, 2.2, -5.05], look: [0.9, 1.0, -2.0], fit: [4.5, 2.5], sh: [1, 0, -2, 9], show: 'yard daily' },
  { hour: 'morning', pos: [-1.9, 2.5, -5.0], look: [1.9, 1.25, -0.6], fit: [2.9, 2.0], sh: [1, 0, -1, 8], show: 'yard packed sill', walk: true, via: [[1.5, 3.1, -4.4], [6.5, 3.6, -4.4]] },
  { hour: 'morning', pos: [12.0, 6.6, -6.4], look: [5.3, 0.3, -3.6], fit: [4.3, 3.55], sh: [5, 0, -2, 9], show: 'yard packed gate lane' },
  { hour: 'morning', pos: [6.1, 3.15, -4.75], look: [3.95, 1.75, -0.9], fit: [2.25, 2.1], sh: [3, 0, -1, 8], show: 'yard packed climb' },
  { hour: 'high', pos: [0.5, 5.7, -0.9], look: [3.45, 2.2, 4.2], fit: [3.3, 2.5], sh: [2.9, 0, 3.2, 8], show: 'yard layers top' },
  { hour: 'high', pos: [4.9, 6.6, 4.35], look: [2.85, 2.3, 3.75], fit: [1.9, 1.75], sh: [2.9, 0, 3.2, 7], show: 'yard few crowd open bearers mat inner top' },
  { hour: 'inside', pos: [4.42, 1.22, 3.98], look: [2.65, 2.02, 3.78], fit: [1.7, 1.75], max: 1.25, sh: [2.9, 0, 3.2, 7], show: 'yard few crowd open bearers mat inner' },
  { hour: 'noon', pos: [3.35, 1.5, 6.15], look: [1.65, 0.62, 1.9], fit: [2.05, 1.8], max: 1.1, sh: [2, 0, 2, 8], show: 'yard parted path open inner walker' },
];
const OPENING = { pos: [24, 7.5, 58], look: [1, 0.6, 12], fit: [24, 13], hour: 'dawn', sh: [2, 0, 22, 30], show: 'shore' };
// in the room, when the mat nears the floor: the visitor looks down at the man on it
const DOWN = { pos: [4.7, 1.66, 4.0], look: [2.95, 0.42, 3.72], fit: [1.35, 1.2] };
// where the page puts the names in the view from above
const PLACES = { shore: [-6.6, 0, 33], lane: [10.7, 0, 8], courtyard: [-2.6, 0.5, -3.6], door: [0.95, 1, -0.7], four: [8.2, 0.5, -3], steps: [4.4, 1.4, -1], roof: [5.0, 2.8, 5.8], opening: [2.9, 2.5, 3.8], room: [4.6, 0.4, 5.3], out: [1.0, 0.2, 1.4] };

// ---------------------------------------------------------------- light and air, shared by all materials
const SKY = /* glsl */ `
uniform vec3 uSunDir, uZen, uMid, uLow, uGlow;
vec3 skyAt(vec3 d){
  float y = max(d.y, 0.), a = max(dot(d, uSunDir), 0.), side = dot(normalize(vec3(d.x + 1e-4, 0., d.z)), normalize(vec3(uSunDir.x, 1e-4, uSunDir.z))) * .5 + .5;
  float rise = smoothstep(.0, .3, .3 - min(uSunDir.y, .3));
  vec3 low = mix(uLow, uLow * .6 + uGlow * .55, side * side * rise), c = mix(low, uMid, smoothstep(0., .24, y)); c = mix(c, uZen, smoothstep(.12, .85, y));
  float b = (y - .15) / .085; c += vec3(.2, .1, .09) * exp(-b * b) * (1. - side) * rise;
  return c + uGlow * (pow(a, 8.) * .4 * rise + pow(a, 70.) * .8);
}
vec3 hazed(vec3 c, vec3 p, float far){ vec3 h = p - cameraPosition; float l = length(h.xz); return mix(c, skyAt(normalize(vec3(h.x / max(l, 1.), .05, h.z / max(l, 1.)))) * .92, 1. - exp(-pow(l / far, 1.3))); }`;
/**
 * Under the roof the light comes from few places: the sky seen through the opening, the patch where the sun falls on the
 * floor or on the mat, the door, two small windows, one lamp. Each point is lit by these directly, so no more shadow maps are needed.
 */
const INDOORS = /* glsl */ `
uniform float uIn, uOpenK; uniform vec3 uSkyIn, uPatchP, uPatchC, uMatP, uMatC, uDoorC, uLampC;
float inRoom(vec3 p){ vec3 a = smoothstep(vec3(-.34, -.6, -.36), vec3(-.04, -.3, -.06), p) * (1. - smoothstep(vec3(5.84, 2.5, 6.49), vec3(6.14, 2.74, 6.79), p)); return a.x * a.y * a.z * uIn; }
vec3 glow(vec3 p, vec3 n, vec3 at, vec3 c, float up){ vec3 L = at - p; float d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); return c * (max(dot(n, L), 0.) * .8 + .2) * mix(.35, 1., clamp(-L.y * up, 0., 1.)) / (d2 + .55); }
vec3 roomLight(vec3 p, vec3 n){
  vec3 L = vec3(${((HOLE.x0 + HOLE.x1) / 2).toFixed(2)}, 2.7, ${((HOLE.z0 + HOLE.z1) / 2).toFixed(3)}) - p; float d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4));
  vec3 e = uSkyIn * uOpenK * max(L.y, 0.) * max(L.y, 0.) * (max(dot(n, L), 0.) * .85 + .15) / (d2 + .4) * smoothstep(.1, .6, 2.7 - p.y);
  e += glow(p, n, uPatchP, uPatchC, 1.) + glow(p, n, uMatP, uMatC, -1.) * step(uMatP.y - .1, p.y) + glow(p, n, vec3(5.5, 1.35, .35), uLampC, 0.);
  L = vec3(.95, 1.1, -.25) - p; d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); e += uDoorC * max(-L.z, 0.) * (max(dot(n, L), 0.) * .85 + .15) / (d2 * .8 + .5);
  L = vec3(4.4, 1.9, -.2) - p; d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); e += uDoorC * .16 * max(-L.z, 0.) * (max(dot(n, L), 0.) * .85 + .15) / (d2 * .8 + .2);
  L = vec3(-.2, 1.9, 2.4) - p; d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); e += uDoorC * .16 * max(-L.x, 0.) * (max(dot(n, L), 0.) * .85 + .15) / (d2 * .8 + .2);
  return e + vec3(.05, .042, .038) * uSkyIn.b;
}`;
/** Haze, the light under the roof, and less sky light close to the ground. */
const dress = (mat, U, { foot = 0.5, far = 170 } = {}) => { Object.defineProperty((mat.userData.patches = []), 'toJSON', { value: () => [] }); /* a copy of a material must not try to write textures out as text */ return patch(mat, `dress${foot}:${far}`, {
  uniforms: U, vertexHead: 'varying vec3 vW;', fragmentHead: `varying vec3 vW; ${SKY} ${INDOORS}`,
  vertex: { project_vertex: '@\n { vec4 hw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n hw = instanceMatrix * hw;\n #endif\n vW = (modelMatrix * hw).xyz; }' },
  fragment: {
    lights_fragment_end: `@
    { float ins = inRoom(vW); reflectedLight.indirectDiffuse *= mix(1., .012, ins) * mix(${foot.toFixed(2)}, 1., smoothstep(-.1, .8, vW.y + smoothstep(12., 34., vW.z) * 1.4)); reflectedLight.indirectSpecular *= mix(1., .02, ins);
      if (ins > .004) reflectedLight.indirectDiffuse += material.diffuseColor * roomLight(vW, inverseTransformDirection(normal, viewMatrix)) * ins; }`,
    opaque_fragment: `@\n gl_FragColor.rgb = hazed(gl_FragColor.rgb, vW, ${far.toFixed(1)});`,
  },
}); };

// ---------------------------------------------------------------- surfaces, painted on the GPU. The first number is the relief, the second the size of the tile in metres
const SURFACES = {
  // rough courses of black basalt with earth and pebbles between them
  rubble: [1.5, 3.2, `float rows = 13.; vec2 p = vec2(uv.x, uv.y + (fbm(uv, vec2(5., 7.), 3) - .5) * .035); float ry = p.y * rows, row = mod(floor(ry), rows), fy = fract(ry); float n = 7. + floor(h21(vec2(row, 3.)) * 4.), rx = p.x * n + h21(vec2(row, 9.)) + (fbm(uv + .3, vec2(9.), 3) - .5) * .5, id = mod(floor(rx), n), fx = fract(rx);
    vec2 q = abs(vec2(fx, fy) - .5) * 2.; q += (fbm(uv, vec2(26.), 3) - .5) * .5; float d = max(pow(clamp(q.x, 0., 1.4), 5.) * .9 + pow(clamp(q.y, 0., 1.4), 4.) * .8, 0.), s = 1. - smoothstep(.35, .95, d); float k = h21(vec2(id, row) + 1.7), g = fbm(uv, vec2(90.), 4), peb = cells(uv, 46.).x;
    h = s * (.32 + .16 * k) * (1. - .35 * d) + g * .05 + (1. - s) * (1. - smoothstep(.1, .55, peb)) * .1; r = mix(.95, .74, s) + g * .1; vec3 st = mix(srgb(47., 46., 50.), srgb(96., 88., 80.), k * k) * (.7 + .6 * g); col = mix(srgb(121., 98., 74.) * (.6 + .6 * g) * mix(1., .8, (1. - smoothstep(.1, .4, peb))), st, smoothstep(.25, .7, s));`],
  // what fills the gaps between the stones: earth and many small pebbles, no mortar
  chink: [1.3, 1.1, `vec2 w = uv + (fbm(uv, vec2(9.), 3) - .5) * .03; vec3 c = cells(w, 17.), e = cells(w + .37, 31.); float p1 = smoothstep(.05, .3, c.y - c.x) * step(.35, c.z), p2 = smoothstep(.06, .3, e.y - e.x) * step(.4, e.z) * (1. - p1), g = fbm(uv, vec2(30.), 4); h = p1 * .5 * (1. - c.x) + p2 * .28 + g * .12; r = .95; col = srgb(150., 118., 84.) * (.55 + .7 * g); col = mix(col, mix(srgb(82., 78., 76.), srgb(150., 134., 112.), c.z) * (.7 + .5 * g), p1); col = mix(col, mix(srgb(96., 88., 82.), srgb(170., 150., 122.), e.z), p2 * .9);`],
  // one stone: fine holes, a brown skin in places
  stone: [0.9, 1, `float g = fbm(uv, vec2(9.), 6), f = fbm(uv + .4, vec2(40.), 3); vec3 c = cells(uv, 26.); float pit = 1. - smoothstep(.08, .3, c.x); pit *= step(.55, c.z); h = g * .6 + f * .12 - pit * .16; r = .78 + .2 * f; col = vec3(.62 + .6 * g) * mix(vec3(1.), vec3(1.12, .98, .8), smoothstep(.45, .7, fbm(uv + .7, vec2(4.), 4))) * (1. - pit * .45);`],
  // beaten earth with small stones and straw
  earth: [0.55, 4, `float a = fbm(uv, vec2(6.), 6), b = fbm(uv + .3, vec2(30.), 4); vec3 c = cells(uv + (b - .5) * .012, 34.); float peb = (1. - smoothstep(.12, .3, c.x)) * step(.74, c.z); float st = smoothstep(.76, .8, vnoise(uv + vec2(0., fbm(uv, vec2(8.), 2) * .06), vec2(60., 520.))) * step(.5, vnoise(uv + .2, vec2(22.)));
    h = a * .8 + b * .2 + peb * .22 + st * .02; r = .95; col = mix(srgb(150., 119., 87.), srgb(182., 150., 112.), smoothstep(.25, .75, a)) * (.78 + .4 * b); col = mix(col, srgb(92., 84., 78.) * (.7 + c.z * .5), peb * .85); col = mix(col, srgb(206., 176., 118.), st * .45);`],
  // earth pressed smooth, mixed with chopped straw, with fine cracks
  roofing: [0.4, 2.6, `float a = fbm(uv, vec2(5.), 6), b = fbm(uv + .3, vec2(44.), 3); vec3 c = cells(uv + (a - .5) * .1, 7.); float crack = 1. - smoothstep(.0, .035, c.y - c.x); crack *= smoothstep(.45, .6, fbm(uv + .6, vec2(4.), 3)); float s1 = smoothstep(.82, .88, vnoise(uv + vec2(0., a * .08), vec2(36., 330.))), s2 = smoothstep(.82, .88, vnoise(uv + vec2(a * .1, 0.), vec2(310., 40.)));
    h = a * .5 + b * .12 - crack * .16 + (s1 + s2) * .05; r = .96; col = mix(srgb(134., 106., 76.), srgb(190., 160., 120.), smoothstep(.25, .75, a * .75 + b * .25)); col *= 1. - crack * .5; col = mix(col, srgb(214., 184., 128.), clamp(s1 + s2, 0., 1.) * .5);`],
  // rounded black cobbles in earth
  cobble: [1.1, 2.4, `vec2 w = uv + (vec2(fbm(uv, vec2(7.), 3), fbm(uv + .5, vec2(7.), 3)) - .5) * .05; vec3 c = cells(w, 15.); float e = c.y - c.x, s = smoothstep(.08, .42, e) * (1. - .35 * step(.86, c.z)), g = fbm(uv, vec2(60.), 4); h = s * .5 * (1. - c.x * 1.1) + g * .07; r = mix(.95, .62, s) + .1 * g; vec3 st = mix(srgb(58., 57., 60.), srgb(118., 108., 97.), c.z) * (.72 + .5 * g); col = mix(srgb(128., 103., 77.) * (.65 + .5 * g), st, smoothstep(.2, .75, s));`],
  // round timber, grain along u
  wood: [0.5, 1, `float g = fbm(uv, vec2(3., 34.), 5), f = fbm(uv + .2, vec2(6., 90.), 3), k = 1. - smoothstep(.0, .12, abs(uv.y - .5 + (fbm(uv, vec2(3.), 3) - .5) * .5)); h = g * .5 + f * .2 - k * .1; r = .86; col = mix(srgb(84., 60., 40.), srgb(150., 114., 78.), g * .75 + f * .3) * (1. - .3 * k);`],
  linen: [0.35, 1, `float g = fbm(uv, vec2(9., 30.), 5), f = fbm(uv + .4, vec2(60.), 2); h = g * .4 + f * .06; r = .95; col = vec3(.78 + .3 * g + .06 * f);`],
  // reeds and mats: bands along v
  reed: [0.6, 1, `float n = 26., y = uv.y * n, id = floor(y), f = fract(y) - .5, k = h21(vec2(mod(id, n), 5.)), g = fbm(uv, vec2(4., 80.), 3), tie = smoothstep(.985, 1., cos(uv.x * 6.283 * 4.)); h = sqrt(max(.26 - f * f, 0.)) * .9 - tie * .25; r = .8; col = mix(srgb(165., 132., 74.), srgb(214., 184., 118.), k * .7 + g * .4) * (.45 + .75 * (1. - smoothstep(.2, .5, abs(f)))) * (1. - tie * .45);`],
};
const rel = (n) => new T.Vector2(n, n);

async function makeMaterials(baker, tier, own, U) {
  const size = TIERS[tier].tex, S = {}; for (const [k, [relief, , body]] of Object.entries(SURFACES)) { S[k] = baker.surface(['rubble', 'earth', 'roofing', 'cobble'].includes(k) ? size : size / 2, body, relief); await breathe(); }
  const std = (s, o = {}) => new T.MeshStandardMaterial({ map: s?.map ?? null, normalMap: s?.normalMap ?? null, roughnessMap: s?.orm ?? null, roughness: 1, metalness: 0, ...o });
  const M = {
    rubble: dress(std(S.chink), U), far: dress(std(S.rubble, { normalScale: rel(0.8) }), U), stone: dress(std(S.stone, { normalScale: rel(0.9) }), U), slab: dress(std(S.stone, { color: 0x77716b, normalScale: rel(0.9) }), U), land: dress(std(S.earth, { vertexColors: true, normalScale: rel(0.9) }), U, { foot: 1 }), earth: dress(std(S.earth), U, { foot: 1 }),
    roofing: dress(std(S.roofing, { side: T.DoubleSide }), U, { foot: 1 }), dug: dress(std(S.earth, { color: 0xb58d68, side: T.DoubleSide, normalScale: rel(1.4) }), U, { foot: 1 }), mud: dress(std(S.roofing, { color: 0xc4b095 }), U), mud2: dress(std(S.roofing, { color: 0xa08c74 }), U), cobble: dress(std(S.cobble, { vertexColors: true }), U, { foot: 1 }),
    wood: dress(std(S.wood), U), pole: dress(std(S.wood, { color: 0xb59e85 }), U), dark: dress(std(S.wood, { color: 0x7c6350 }), U), reed: dress(std(S.wood, { color: 0xf5d592, normalScale: rel(0.5) }), U), weave: dress(std(S.reed, { side: T.DoubleSide }), U), linen: dress(std(S.linen, { color: 0xcbb997, side: T.DoubleSide }), U),
    clay: dress(std(S.linen, { color: 0xb0704a, normalScale: rel(0.35) }), U), pale: dress(std(S.linen, { color: 0xd9c9ab, normalScale: rel(0.35) }), U), black: dress(new T.MeshStandardMaterial({ color: 0x0d0b0a, roughness: 1 }), U), folk: dress(std(S.linen, { vertexColors: true, normalScale: rel(0.4) }), U), beast: dress(std(S.linen, { vertexColors: true, normalScale: rel(0.9) }), U),
    leaf: dress(new T.MeshStandardMaterial({ alphaToCoverage: tier === 'high', roughness: 0.85, side: T.DoubleSide, alphaTest: 0.4 }), U, { foot: 0.8 }), frond: dress(new T.MeshStandardMaterial({ alphaToCoverage: tier === 'high', roughness: 0.8, side: T.DoubleSide, alphaTest: 0.35 }), U, { foot: 0.8 }), net: dress(new T.MeshStandardMaterial({ roughness: 1, side: T.DoubleSide, transparent: true, depthWrite: false }), U),
  };
  // each person: colour of the tunic, of the cloak and of the hair or head cloth, a turn of the chest and of the head, how packed the crowd is
  const turn = 'float tw = aVar.x * smoothstep(.55, .92, position.y / aVar.w) + aVar.y * smoothstep(.86, .95, position.y / aVar.w), tc = cos(tw), ts = sin(tw); mat2 tm = mat2(tc, -ts, ts, tc);';
  patch(M.folk, 'folk', { uniforms: { uTime: U.uTime }, vertexHead: 'attribute vec3 aCloak, aHead; attribute vec4 aVar, aPart; varying vec3 vObj, vRobe, vCloak, vHead; varying vec4 vPart; varying float vPack; uniform float uTime;', fragmentHead: 'varying vec3 vObj, vRobe, vCloak, vHead; varying vec4 vPart; varying float vPack;',
    vertex: {
      color_vertex: `vColor = vec3(1.); vObj = position; vPack = aVar.z; vCloak = aCloak; vRobe = instanceColor.rgb; vPart = aPart; vHead = aHead; vPack += floor(fract(aVar.w * 37.) * 16.);`,
      beginnormal_vertex: `@ ${turn} objectNormal.xz = tm * objectNormal.xz;`, begin_vertex: '@ transformed.xz = tm * transformed.xz; transformed.xz += vec2(sin(uTime * .7 + aVar.w * 90.), cos(uTime * .53 + aVar.w * 70.)) * .011 * position.y * position.y;',
    },
    // sharp borders between skin, hair, tunic and cloak; two bands run down some of the tunics
    fragment: { color_fragment: `{ float kind = floor(vPack + .001), pk = vPack - kind; vec4 w = vPart * vPart; w *= w; w *= w; w *= w; w /= max(w.x + w.y + w.z + w.w, 1e-5); float band = (1. - smoothstep(.010, .016, abs(abs(vObj.z) - .085))) * step(8., kind) * step(.3, vObj.y);
      vec3 tunic = mix(vRobe, vCloak * .7, band); diffuseColor.rgb *= vec3(.40, .185, .092) * (.55 + .045 * kind) * w.x + vHead * w.y + tunic * w.z + vCloak * w.w; diffuseColor.rgb *= mix(1., mix(.3, 1., smoothstep(.35, 1.4, vObj.y)), pk); }` } });
  M.leaf.map = canvasTexture(256, 256, (g, w) => { const r = random(3); for (let i = 0; i < 170; i++) { const a = r.range(0, 6.28), d = Math.sqrt(r.next()) * w * 0.4, k = r.range(80, 190); g.save(); g.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); g.rotate(r.range(0, 6.28)); g.fillStyle = `rgb(${k * 0.8},${k},${k * 0.58})`; g.beginPath(); g.ellipse(0, 0, 15, 5, 0, 0, 6.3); g.fill(); g.restore(); } }, own);
  M.frond.map = canvasTexture(256, 128, (g, w, h) => { const r = random(5); g.lineCap = 'round'; for (let i = 0; i < 76; i++) for (const s of [-1, 1]) { const x = 8 + i * 3.1, k = r.range(90, 180), l = (h / 2 - 4) * Math.sin(Math.min(1, (w - x) / w * 1.6 + 0.12) * 1.57); g.strokeStyle = `rgb(${k * 0.72},${k * 0.9},${k * 0.45})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, h / 2); g.lineTo(x + 16, h / 2 + s * l * r.range(0.8, 1)); g.stroke(); } g.strokeStyle = '#8d8450'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w - 8, h / 2); g.stroke(); }, own);
  M.net.map = canvasTexture(256, 256, (g, w) => { g.strokeStyle = 'rgba(206,182,138,1)'; g.lineWidth = 3; for (let i = -16; i < 32; i++) { g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(i * 16 + k * 16 + (k % 2) * 2, k * 16); g.stroke(); g.beginPath(); for (let k = 0; k <= 16; k++) g.lineTo(i * 16 - k * 16 + 256 + (k % 2) * 2, k * 16); g.stroke(); } }, own);
  M.dug.envMapIntensity = 0.8; M.folk.envMapIntensity = 0.9; Object.values(M).forEach((m) => own.add(m)); return M;
}

// ---------------------------------------------------------------- shapes
/** Grid from a function of u and v in 0..1 that returns [x, y, z, texture u, texture v]. */
function sheet(nu, nv, f, flip = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(p[3] ?? i / nu, p[4] ?? j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Round bar whose thickness changes along the way. Texture u runs along it, in metres. */
function spar(pts, radius, n = 12, sides = 7) {
  const g = tube(pts, 1, n, sides), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, len = new T.CatmullRomCurve3(pts.map((q) => V(...q))).getLength(), o = hash(pts[0][0], pts[0][2]);
  for (let i = 0; i < p.count; i++) { const r = radius(Math.floor(i / (sides + 1)) / n) - 1; p.setXYZ(i, p.getX(i) + nn.getX(i) * r, p.getY(i) + nn.getY(i) * r, p.getZ(i) + nn.getZ(i) * r); uv.setXY(i, uv.getX(i) * len * 0.6 + o, uv.getY(i) * 0.6 + o * 3); }
  return g;
}
/** Matrix that lays a shape of length 1 along x from a to b. */
const between = (() => { const x = V(0, 0, 0), y = V(0, 0, 0), z = V(0, 0, 0), up = V(0, 1, 0), side = V(1, 0, 0); return (a, b, w = 1, h = w, out = new T.Matrix4()) => { x.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = x.length(); x.divideScalar(l || 1); z.crossVectors(x, Math.abs(x.y) > 0.98 ? side : up).normalize(); y.crossVectors(z, x); return out.makeBasis(x.multiplyScalar(l), y.multiplyScalar(h), z.multiplyScalar(w)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }; })();
const ROD = new T.CylinderGeometry(0.5, 0.5, 1, 6, 1).rotateZ(PI / 2);
/** Many straight rods in one draw call. list: [a, b, thickness]. */
function rods(list, material, shape = ROD) { const m = new T.InstancedMesh(shape.clone(), material, list.length); list.forEach(([a, b, w], i) => m.setMatrixAt(i, between(a, b, w))); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m; }
/** A field stone with a round face to +z. Its back lies in the wall and is left out. */
function stoneShape(seed) {
  const at = [-1, -0.62, 0.62, 1], f = (u, v) => { const i = Math.round(u * 3), j = Math.round(v * 3), x = at[i], y = at[j], h = (n) => hash(seed + i * 3.1 + n, j * 5.7 + n) - 0.5, rim = i % 3 === 0 || j % 3 === 0, a = 1 - 0.17 * Math.abs(x * y); return [x * 0.5 * a + h(1) * 0.07, y * 0.5 * a + h(2) * 0.09, rim ? -0.3 : 0.38 + h(3) * 0.2 - 0.12 * Math.abs(x * y), u, v]; };
  return sheet(3, 3, f, true);
}
/** Loose clod or boulder. */
function clodShape(seed, detail = 1) { const g = new T.IcosahedronGeometry(0.5, detail), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.78 + 0.34 * hash(Math.round(x * 40) + seed, Math.round(y * 40) * 3 + Math.round(z * 40) * 7); p.setXYZ(i, x * k, y * k * 0.85, z * k); } const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) + p.getZ(i) * 0.4, p.getY(i) + p.getZ(i) * 0.6); g.computeVertexNormals(); return g; }

const BASALT = ['#5a5a5f', '#47464b', '#68625c', '#74695e', '#504b48', '#827566', '#3f4045', '#5f5c5c', '#6d6a6a'];
/**
 * A wall from a to b ([x, z], along its middle). Seen from above, its first face looks to the left of the way from a to b.
 * holes: [u0, u1, y0, y1] in metres along the wall. The core goes into the batch, the stones into a list.
 */
function wall(b, M, { a, to, t = WALL, h, y0 = 0, holes = [], mat = M.rubble }) {
  const L = Math.hypot(to[0] - a[0], to[1] - a[1]), d = [(to[0] - a[0]) / L, (to[1] - a[1]) / L], turn = -Math.atan2(d[1], d[0]), cut = [...new Set([0, L, ...holes.flatMap((q) => [q[0], q[1]])])].sort((p, q) => p - q);
  const box = (u0, u1, v0, v1) => { if (u1 - u0 < 0.01 || v1 - v0 < 0.01) return; const m = (u0 + u1) / 2; b.add(new T.BoxGeometry(u1 - u0, v1 - v0, t - 0.06), mat, { p: [a[0] + d[0] * m, (v0 + v1) / 2, a[1] + d[1] * m], r: [0, turn, 0] }, 1 / 1.1); };
  for (let i = 0; i < cut.length - 1; i++) { const m = (cut[i] + cut[i + 1]) / 2, q = holes.find((o) => m > o[0] && m < o[1]); if (q) { box(cut[i], cut[i + 1], y0, q[2]); box(cut[i], cut[i + 1], q[3], h); } else box(cut[i], cut[i + 1], y0 - 0.3, h); }
  return { a, d, L, t, h, y0, holes, turn };
}
/** Stones on one face of a wall (side 1: the first face, -1: the other). Courses are fairly level, the stones have their natural shape. */
function face(list, w, side, rnd, { from = 0, upto = w.L, big = 1, top = () => w.h, tones = BASALT } = {}) {
  const n = [w.d[1] * side, -w.d[0] * side], turn = Math.atan2(n[0], n[1]);
  for (let y = w.y0; y < w.h - 0.05;) {
    const h = Math.min(rnd.range(0.17, 0.31) * big, w.h - y + 0.02);
    for (let u = from - rnd.range(0, 0.2); u < upto - 0.04;) {
      let l = rnd.range(0.2, 0.52) * big, s = Math.max(u, from), e = Math.min(u + l, upto); u += l; const mid = y + h / 2, hole = w.holes.find((q) => mid > q[2] - 0.02 && mid < q[3] + 0.02 && e > q[0] && s < q[1]);
      if (hole) { if (s < hole[0]) e = hole[0]; else if (e > hole[1]) s = hole[1]; else continue; } l = e - s; if (l < 0.07 || y + h * 0.7 > top((s + e) / 2)) continue; const m = (s + e) / 2, o = w.t / 2 - 0.02 + rnd.range(-0.015, 0.02), H = h * rnd.range(0.84, 0.98);
      list.push({ p: [w.a[0] + w.d[0] * m + n[0] * o, mid + rnd.range(-0.012, 0.012), w.a[1] + w.d[1] * m + n[1] * o], r: [rnd.range(-0.07, 0.07), turn + rnd.range(-0.08, 0.08), rnd.range(-0.05, 0.05)], s: [Math.max(l - rnd.range(0.01, 0.045), 0.06), H, rnd.range(0.12, 0.2)], c: rnd.pick(tones) });
    }
    y += h * 0.97;
  }
}

// ---------------------------------------------------------------- people: no faces, plain clothes, no two alike
const POSES = {
  stand: {}, talk: { elbowR: [0.2, 1.16, -0.3], handR: [0.46, 1.32, -0.2], elbowL: [0.08, 1.12, 0.25], handL: [0.24, 1.08, 0.04] },
  arms: { elbowL: [0.12, 1.08, 0.27], handL: [0.26, 1.16, -0.08], elbowR: [0.12, 1.06, -0.27], handR: [0.27, 1.08, 0.1] }, // arms folded
  up: { chest: [0.05, 1.29, 0], head: [-0.05, 1.59, 0], elbowL: [0.02, 1.11, 0.28], handL: [0.2, 0.95, 0.22] }, // looks up
  shade: { chest: [0.04, 1.3, 0], head: [-0.02, 1.61, 0], elbowR: [0.26, 1.42, -0.27], handR: [0.17, 1.68, -0.12] }, // a hand over the eyes
  reach: { chest: [0.08, 1.36, 0], head: [0.14, 1.7, 0], pelvis: [0, 1.0, 0], elbowR: [0.28, 1.3, -0.25], handR: [0.5, 1.4, -0.14], elbowL: [0.24, 1.26, 0.27], handL: [0.44, 1.3, 0.16], footL: [0.0, 0.1, 0.1], footR: [-0.02, 0.1, -0.1] }, // on the toes, to see over the others
  walk: { chest: [0.05, 1.3, 0], head: [0.1, 1.62, 0], kneeL: [0.22, 0.52, 0.09], footL: [0.3, 0.06, 0.1], kneeR: [-0.02, 0.5, -0.09], footR: [-0.3, 0.1, -0.1], elbowL: [-0.12, 1.12, 0.27], handL: [0.0, 0.9, 0.27], elbowR: [0.12, 1.12, -0.27], handR: [0.32, 1.02, -0.22] },
  hurry: { pelvis: [0.02, 0.93, 0], chest: [0.16, 1.26, 0], head: [0.29, 1.55, 0], kneeL: [0.32, 0.56, 0.09], footL: [0.34, 0.1, 0.1], kneeR: [-0.1, 0.52, -0.09], footR: [-0.46, 0.2, -0.1], elbowL: [-0.08, 1.06, 0.29], handL: [0.12, 0.95, 0.28], elbowR: [0.24, 1.06, -0.29], handR: [0.46, 1.14, -0.22] },
  hold: { elbowL: [0.14, 1.1, 0.27], handL: [0.3, 1.02, 0.08], elbowR: [0.16, 1.1, -0.26], handR: [0.32, 0.98, -0.06] }, // carries something before the body
  praise: { chest: [0, 1.31, 0], head: [-0.03, 1.63, 0], elbowL: [0.16, 1.42, 0.34], handL: [0.27, 1.72, 0.3], elbowR: [0.16, 1.42, -0.34], handR: [0.27, 1.72, -0.3] },
  sit: { pelvis: [0, 0.17, 0], chest: [0.05, 0.54, 0], head: [0.1, 0.87, 0], kneeL: [0.34, 0.22, 0.33], footL: [0.36, 0.06, -0.1], kneeR: [0.34, 0.22, -0.33], footR: [0.46, 0.06, 0.1], elbowL: [0.12, 0.36, 0.3], handL: [0.32, 0.3, 0.12], elbowR: [0.12, 0.36, -0.3], handR: [0.32, 0.3, -0.1] },
  sitUp: { pelvis: [0, 0.17, 0], chest: [0.02, 0.54, 0], head: [-0.08, 0.84, 0], kneeL: [0.34, 0.22, 0.33], footL: [0.36, 0.06, -0.1], kneeR: [0.36, 0.42, -0.2], footR: [0.42, 0.06, -0.2], elbowL: [-0.12, 0.34, 0.3], handL: [-0.2, 0.08, 0.32], elbowR: [0.16, 0.42, -0.3], handR: [0.38, 0.48, -0.2] },
  bench: { pelvis: [0, 0.42, 0], chest: [0.05, 0.82, 0], head: [0.12, 1.14, 0], kneeL: [0.42, 0.46, 0.15], footL: [0.46, 0.05, 0.14], kneeR: [0.42, 0.46, -0.15], footR: [0.42, 0.05, -0.15], elbowL: [0.12, 0.6, 0.29], handL: [0.36, 0.55, 0.12], elbowR: [0.3, 0.66, -0.2], handR: [0.24, 0.98, -0.06] }, // sits on a low bench, a hand at the beard
  bench2: { pelvis: [0, 0.42, 0], chest: [0.0, 0.83, 0], head: [0.02, 1.16, 0], kneeL: [0.42, 0.46, 0.17], footL: [0.5, 0.05, 0.16], kneeR: [0.42, 0.46, -0.13], footR: [0.36, 0.05, -0.15], elbowL: [0.12, 0.6, 0.27], handL: [0.28, 0.66, -0.04], elbowR: [0.12, 0.6, -0.27], handR: [0.28, 0.62, 0.06] },
  rope: { pelvis: [-0.1, 0.42, 0], chest: [0.26, 0.7, 0], head: [0.52, 0.88, 0], kneeL: [0.26, 0.46, 0.17], footL: [0.22, 0.05, 0.18], kneeR: [0.12, 0.08, -0.15], footR: [-0.34, 0.08, -0.16], elbowL: [0.34, 0.58, 0.2], handL: [0.52, 0.4, 0.07], elbowR: [0.32, 0.56, -0.2], handR: [0.48, 0.28, -0.05] }, // on one knee at the edge, a rope in both hands
  rope2: { pelvis: [-0.14, 0.48, 0], chest: [0.24, 0.73, 0], head: [0.51, 0.92, 0], kneeL: [0.24, 0.5, 0.2], footL: [0.1, 0.05, 0.2], kneeR: [0.24, 0.5, -0.2], footR: [0.12, 0.05, -0.2], elbowL: [0.36, 0.62, 0.24], handL: [0.5, 0.44, 0.06], elbowR: [0.34, 0.58, -0.22], handR: [0.5, 0.3, -0.04] }, // squats
  sideL: { elbowL: [0.02, 1.12, 0.27], handL: [0.06, 0.9, 0.3], elbowR: [-0.02, 1.1, -0.27], handR: [0.1, 0.94, -0.2] }, // holds the mat with the left hand
  sideR: { elbowR: [0.02, 1.12, -0.27], handR: [0.06, 0.9, -0.3], elbowL: [-0.04, 1.12, 0.27], handL: [0.12, 1.14, 0.2] },
  climb: { chest: [0.12, 1.2, 0], head: [0.24, 1.5, 0], pelvis: [0, 0.9, 0], kneeL: [0.28, 0.7, 0.1], footL: [0.26, 0.27, 0.11], kneeR: [0.06, 0.5, -0.1], footR: [-0.08, 0.06, -0.11], elbowR: [-0.06, 0.96, -0.28], handR: [-0.16, 0.7, -0.2], elbowL: [-0.02, 0.96, 0.28], handL: [-0.14, 0.7, 0.2] }, // goes up in front, the load behind
  push: { chest: [0.08, 1.3, 0], head: [0.14, 1.62, 0], elbowL: [0.28, 1.14, 0.24], handL: [0.48, 1.06, 0.22], elbowR: [0.28, 1.14, -0.24], handR: [0.48, 1.06, -0.22], kneeL: [0.22, 0.6, 0.1], footL: [0.26, 0.27, 0.11], footR: [-0.14, 0.06, -0.11] },
  shoulder: { chest: [0.03, 1.31, 0], head: [0.06, 1.63, 0], elbowL: [0.22, 1.26, 0.25], handL: [0.34, 1.5, 0.2], elbowR: [0.22, 1.26, -0.25], handR: [0.34, 1.5, -0.2], kneeL: [0.22, 0.6, 0.1], footL: [0.26, 0.27, 0.11], footR: [-0.14, 0.06, -0.11] },
  lift2: { chest: [0.04, 1.36, 0], head: [-0.04, 1.66, 0], elbowL: [0.18, 1.74, 0.23], handL: [0.24, 2.16, 0.19], elbowR: [0.18, 1.74, -0.23], handR: [0.24, 2.16, -0.19] },
  lift: { chest: [0.02, 1.32, 0], head: [-0.02, 1.64, 0], elbowL: [0.22, 1.5, 0.22], handL: [0.3, 1.91, 0.18], elbowR: [0.22, 1.56, -0.22], handR: [0.3, 1.91, -0.18] },
  roll: { chest: [0.03, 1.31, 0], head: [0.08, 1.63, 0.03], kneeL: [0.22, 0.52, 0.09], footL: [0.3, 0.06, 0.1], kneeR: [-0.02, 0.5, -0.09], footR: [-0.28, 0.1, -0.1], elbowR: [0.24, 1.3, -0.26], handR: [0.2, 1.56, -0.2], elbowL: [-0.1, 1.12, 0.27], handL: [0.02, 0.9, 0.28] }, // a rolled mat on the shoulder
  jar: { elbowR: [0.1, 1.5, -0.32], handR: [0.04, 1.86, -0.14] },
  grind: { pelvis: [-0.22, 0.3, 0], chest: [0.12, 0.62, 0], head: [0.36, 0.86, 0], kneeL: [0.14, 0.08, 0.14], footL: [-0.3, 0.07, 0.14], kneeR: [0.14, 0.08, -0.14], footR: [-0.3, 0.07, -0.14], elbowL: [0.32, 0.42, 0.22], handL: [0.52, 0.34, 0.1], elbowR: [0.32, 0.42, -0.22], handR: [0.52, 0.34, -0.1] },
  lie: { pelvis: [0, 0.94, 0], chest: [0, 1.3, 0], head: [0.05, 1.63, 0], elbowL: [0, 1.08, 0.29], handL: [0.19, 1.02, 0.07], elbowR: [-0.05, 1.08, -0.31], handR: [-0.02, 0.83, -0.3], kneeL: [0.07, 0.5, 0.1], footL: [-0.07, 0.06, 0.11], kneeR: [0.02, 0.5, -0.1], footR: [-0.07, 0.06, -0.14] }, // modelled upright like the others; laid() turns him onto his back
};
const LOOKS = { man: { mantle: 0.62 }, plain: { mantle: 0 }, cloth: { mantle: 0.62, hood: true }, woman: { mantle: 0.62, hood: true, long: true }, child: { mantle: 0 } };
const LOW = ['sit', 'sitUp', 'bench', 'bench2', 'rope', 'rope2', 'grind'], STRIDE = ['walk', 'hurry', 'climb', 'push', 'roll'];
const WOOL = ['#e6dac2', '#c8a26a', '#a24a34', '#3f5a78', '#c58b3c', '#7a7c50', '#8c5736', '#dccdaa', '#5b4434', '#b06e62', '#6f828a', '#94795a', '#8a3440', '#d8b98a', '#56697a', '#a8865c'], HAIR = ['#2b1f18', '#1d1613', '#3a281c', '#2a2422', '#8d857c', '#4a3324'];
/** list: {pose, look, x, y, z, to: [x, z] or r, s, robe, cloak, hair, twist, nod, pack}. What is not given is chosen from the place of the person. */
/** Marks each point as skin, hair, tunic or cloak, and evens out the borders, so that they run in smooth lines. */
function parted(g) {
  const c = g.attributes.color, t = g.attributes.aTint, n = c.count, ix = g.index.array; let w = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const r = c.getX(i), k = t.getX(i) > 0.5 ? (r > 0.8 || r < 0.3 ? 2 : 3) : r < 0.15 ? 1 : 0; w[i * 4 + k] = 1; }
  for (let pass = 0; pass < 5; pass++) { const s = w.slice(), m = new Float32Array(n).fill(1); for (let i = 0; i < ix.length; i += 3) for (let e = 0; e < 3; e++) { const a = ix[i + e], b = ix[i + ((e + 1) % 3)]; for (let k = 0; k < 4; k++) { s[a * 4 + k] += w[b * 4 + k]; s[b * 4 + k] += w[a * 4 + k]; } m[a]++; m[b]++; } for (let i = 0; i < n * 4; i++) s[i] /= m[i >> 2]; w = s; }
  g.setAttribute('aPart', new T.BufferAttribute(w, 4)); g.deleteAttribute('aTint'); return g;
}
/** Lays an upright body on its back: the face and the toes up, the head towards -x, the back flat on y = 0. The face is bare skin above the beard, and his cloak lies over his legs. */
function laid(g, [hx, hy]) {
  const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, A = g.attributes.aTint;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    if (x > hx + 0.015 && Math.hypot((y - hy - 0.012) / 0.074, z / 0.075) < 1) { C.setXYZ(i, 0.4, 0.2, 0.1); A.setX(i, 0); }
    if (A.getX(i) > 0.5 && y > 0.36 && y < 0.89 + 0.025 * Math.sin(z * 19) && x > -0.12) { C.setXYZ(i, 0.62, 0.62, 0.62); P.setXYZ(i, x + N.getX(i) * 0.014, y, z + N.getZ(i) * 0.014); }
  }
  g.rotateZ(PI / 2).translate(0, 0.14, 0); for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.02) P.setY(i, Math.max(0, 0.02 + (P.getY(i) - 0.02) * 0.25)); g.computeVertexNormals(); return g;
}
function folk(parent, M, list, cell, shapes, { cast = true } = {}) {
  const by = {}; for (const p of list) (by[`${p.pose}:${p.look ?? 'man'}:${p.cell ?? cell}`] ??= []).push(p);
  for (const [k, all] of Object.entries(by)) {
    const [pose, look, size] = k.split(':'), g = (shapes[k] ??= (() => {
      let P = POSES[pose]; const o = { ...LOOKS[look] };
      if (look === 'child') P = Object.fromEntries(Object.entries({ ...STAND, ...P }).map(([n, v]) => [n, [v[0] * 0.8, v[1] * 0.75, v[2] * 0.85]])); // a child has a larger head for its height
      if (LOW.includes(pose) || STRIDE.includes(pose)) o.long = false; if (['hurry', 'climb', 'push'].includes(pose) && look !== 'woman') o.bare = true;
      return parted(pose === 'lie' ? laid(person(P, +size, o), P.head) : person(P, +size, o));
    })()).clone(), tall = ({ ...STAND, ...POSES[pose] }.head[1] + 0.13) * (look === 'child' ? 0.77 : 1), cloak = [], head = [], v = [];
    const at = all.map((p, i) => {
      const h = (n) => hash(p.x * 3.7 + i * 0.13, p.z * 5.1 + n), pick = (l, n) => l[Math.floor(h(n) * l.length)], robe = p.robe ?? pick(WOOL, 1), other = p.cloak ?? pick(WOOL, 2), wrap = other === robe ? '#e6dac2' : other;
      cloak.push(...new T.Color(wrap).toArray()); head.push(...new T.Color(p.hair ?? (LOOKS[look].hood ? wrap : pick(HAIR, 3))).toArray()); v.push(p.twist ?? (h(4) - 0.5) * 0.5, p.nod ?? (h(5) - 0.5) * 0.7, p.pack ?? 0, tall + h(6) * 0.05);
      return { p: [p.x, p.y ?? 0, p.z], r: [0, p.r ?? -Math.atan2(p.to[1] - p.z, p.to[0] - p.x), 0], s: p.s ?? (look === 'child' ? 0.72 + h(7) * 0.3 : look === 'woman' ? 0.9 + h(7) * 0.08 : 0.95 + h(7) * 0.1), c: robe };
    });
    g.setAttribute('aCloak', new T.InstancedBufferAttribute(new Float32Array(cloak), 3)); g.setAttribute('aHead', new T.InstancedBufferAttribute(new Float32Array(head), 3)); g.setAttribute('aVar', new T.InstancedBufferAttribute(new Float32Array(v), 4));
    parent.add(instances(g, M.folk, at, { cast }));
  }
}
/** Places for a crowd: at least `gap` apart, inside `ok`, as many as fit up to n. */
function scatter(seed, n, box, gap, ok) { const r = random(seed), l = []; for (let i = 0; i < n * 60 && l.length < n; i++) { const x = r.range(box[0], box[1]), z = r.range(box[2], box[3]); if (ok(x, z) && !l.some((p) => Math.hypot(p[0] - x, p[1] - z) < gap)) l.push([x, z]); } return l; }

/** White vertex colours, so that the copies can be tinted. */
const blank = (g, f = () => 1) => { const P = g.attributes.position, c = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) c.fill(f(P.getX(i), P.getY(i), P.getZ(i)), i * 3, i * 3 + 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); return g; };
/** Four-legged animals of the yard, from a few measures. */
function beast({ h, l, w, neck, head, ear, horn, tail, cell }) {
  const { limb, egg, join } = sdf, b = h - w * 0.6, H = [l * 0.5 + neck[0], b + neck[1], 0], parts = [join(0.06, egg(0, b, 0, l * 0.52, w * 0.62, w * 0.5), egg(l * 0.3, b + 0.02, 0, l * 0.24, w * 0.62, w * 0.48), egg(-l * 0.32, b + 0.02, 0, l * 0.24, w * 0.58, w * 0.5), limb([l * 0.36, b + w * 0.15, 0], [H[0] - head * 0.2, H[1], 0], w * 0.36, w * 0.2), limb([H[0] - head * 0.2, H[1], 0], [H[0] + head * 0.75, H[1] - head * 0.45, 0], w * 0.23, w * 0.13))];
  for (const x of [l * 0.36, -l * 0.38]) for (const z of [w * 0.26, -w * 0.26]) parts.push(limb([x, b - w * 0.2, z], [x + (z > 0 ? 0.03 : -0.03), 0.03, z], w * 0.17, w * 0.08));
  for (const s of [1, -1]) { parts.push(limb([H[0] - head * 0.22, H[1] + w * 0.1, s * w * 0.12], [H[0] - head * 0.3 + ear[0], H[1] + w * 0.1 + ear[1], s * (w * 0.12 + ear[2])], 0.03, 0.014)); if (horn) parts.push(limb([H[0] - head * 0.12, H[1] + w * 0.15, s * w * 0.09], [H[0] - head * 0.6, H[1] + horn, s * w * 0.2], 0.024, 0.01)); }
  parts.push(limb([-l * 0.5, b + w * 0.3, 0], [-l * 0.5 + tail[0], b + tail[1], 0], 0.03, 0.02));
  return blank(sculpt(join(0.035, ...parts), [-l * 0.9, -0.05, -w], [H[0] + head * 1.2, H[1] + Math.max(horn ?? 0, ear[1]) + 0.15, w], cell), (x, y) => (y < h * 0.22 ? 0.55 : 1) * (0.86 + 0.28 * hash(Math.floor(x * 9), Math.floor(y * 9))));
}
const goat = () => beast({ h: 0.72, l: 0.8, w: 0.3, neck: [0.1, 0.26], head: 0.2, ear: [-0.04, -0.05, 0.12], horn: 0.24, tail: [-0.06, 0.12], cell: 0.036 }), donkey = () => beast({ h: 1.12, l: 1.25, w: 0.42, neck: [0.24, 0.44], head: 0.36, ear: [-0.05, 0.26, 0.05], tail: [-0.12, -0.5], cell: 0.05 });
const hen = () => { const { egg, limb, join } = sdf; return blank(sculpt(join(0.03, egg(0, 0.2, 0, 0.14, 0.09, 0.08), limb([0.08, 0.22, 0], [0.14, 0.34, 0], 0.05, 0.03), limb([-0.1, 0.23, 0], [-0.2, 0.33, 0], 0.045, 0.02), limb([0.14, 0.34, 0], [0.19, 0.33, 0], 0.018, 0.008), limb([0, 0.14, 0.03], [0, 0.01, 0.03], 0.012, 0.01), limb([0, 0.14, -0.03], [0, 0.01, -0.03], 0.012, 0.01)), [-0.27, -0.03, -0.14], [0.25, 0.42, 0.14], 0.02)); };

// ---------------------------------------------------------------- the house
/** Walls, steps, gate and curtain. Returns the lists of stones for the outside and the inside. */
async function house(root, M, rnd, clock) {
  const b = new Batch(), out = [], inn = [], H = TOP, stair = (x) => clamp((STAIR.foot - x) / STAIR.run, 0, STAIR.n) * STAIR.rise;
  const north = wall(b, M, { a: [-0.6, -0.3], to: [6.4, -0.3], h: H, holes: [[DOOR.x0 + 0.6, DOOR.x1 + 0.6, 0, DOOR.h], [4.8, 5.2, 1.7, 2.1]] }), west = wall(b, M, { a: [-0.3, 7.05], to: [-0.3, -0.6], h: H, holes: [[4.45, 4.85, 1.7, 2.1]] }), south = wall(b, M, { a: [6.4, 6.75], to: [-0.6, 6.75], h: H }), east = wall(b, M, { a: [6.1, -0.6], to: [6.1, 7.05], h: H });
  await breathe(); face(out, north, 1, rnd); face(out, west, 1, rnd); face(out, south, 1, rnd); face(inn, north, -1, rnd, { from: 0.6, upto: 6.4 }); face(inn, west, -1, rnd, { from: 0.6, upto: 7.05 }); face(inn, south, -1, rnd, { from: 0.6, upto: 6.4 }); face(inn, east, -1, rnd, { from: 0.6, upto: 7.05 });
  // long stones over the door and the windows, tall ones beside the door, a worn sill
  const slab = (x, y, z, w, h, d, r = 0) => b.add(softBox(w, h, d, 0.04, 2), M.slab, { p: [x, y, z], r: [0, r, rnd.range(-0.012, 0.012)] }, 0.8);
  slab(0.95, 1.81, -0.3, 1.42, 0.24, 0.72); slab(0.41, 0.85, -0.3, 0.22, 1.7, 0.7); slab(1.5, 0.85, -0.3, 0.22, 1.7, 0.7); slab(0.95, 0.03, -0.3, 0.98, 0.1, 0.74); slab(4.4, 2.17, -0.3, 0.72, 0.15, 0.7); slab(4.4, 1.65, -0.3, 0.62, 0.11, 0.7); slab(-0.3, 2.17, 2.4, 0.72, 0.15, 0.7, PI / 2); slab(-0.3, 1.65, 2.4, 0.62, 0.11, 0.7, PI / 2);
  // steps: a solid stair of basalt along the north wall
  await breathe(); for (let i = 0; i < STAIR.n; i++) { const x = STAIR.foot - STAIR.run * (i + 0.5), y = STAIR.rise * (i + 1); b.add(new T.BoxGeometry(STAIR.run + 0.01, y - 0.1, 0.7), M.rubble, { p: [x, (y - 0.1) / 2, -0.99] }, 1 / 1.1); slab(x - 0.01, y - 0.07, -1.0 + rnd.range(-0.02, 0.02), STAIR.run + 0.05, 0.15, 0.82 + rnd.range(-0.03, 0.03)); }
  await breathe(); const side = { a: [STAIR.foot, -1.01], to: [STAIR.foot - STAIR.run * STAIR.n, -1.01], d: [-1, 0], L: STAIR.run * STAIR.n, t: 0.78, h: TOP, y0: 0, holes: [] }; face(out, side, -1, rnd, { top: (u) => stair(STAIR.foot - u) - 0.08 }); face(out, { ...side, a: [STAIR.foot - STAIR.run * STAIR.n, -0.6], d: [0, -1], L: 0.8, t: 0 }, 1, rnd, { top: () => TOP - 0.1 });
  // the low edge round the roof, open where the steps arrive
  const edge = (a, to) => { const w = wall(b, M, { a, to, t: 0.3, h: TOP + 0.4, y0: TOP - 0.1 }); face(out, w, 1, rnd, { big: 0.8 }); face(out, w, -1, rnd, { big: 0.8 }); const L = Math.hypot(to[0] - a[0], to[1] - a[1]), n = Math.round(L / 0.6); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; b.add(softBox(L / n + 0.05, 0.09, 0.38, 0.04), M.mud, { p: [mix(a[0], to[0], t), TOP + 0.41 + rnd.range(-0.02, 0.02), mix(a[1], to[1], t)], r: [rnd.range(-0.03, 0.03), w.turn, rnd.range(-0.03, 0.03)] }, 0.4); } };
  await breathe(); edge([-0.6, -0.45], [2.1, -0.45]); edge([3.0, -0.45], [6.4, -0.45]); edge([-0.45, 7.05], [-0.45, -0.6]); edge([6.4, 6.9], [-0.6, 6.9]); edge([6.25, -0.6], [6.25, 7.05]);
  // the wall of the yard. The gate is at the north-east corner
  const yard = (o, s = -1, more) => { const w = wall(b, M, { h: 2.15, ...o }); face(out, w, s, rnd, more); const n = Math.round(w.L / 0.5); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * w.L) / n; b.add(softBox(w.L / n + 0.06, 0.13, 0.62, 0.05), M.slab, { p: [w.a[0] + w.d[0] * u, w.h + 0.02 + rnd.range(-0.02, 0.03), w.a[1] + w.d[1] * u], r: [0, w.turn + rnd.range(-0.05, 0.05), rnd.range(-0.04, 0.04)] }, 0.9); } return w; };
  await breathe(); yard({ a: [-5.2, -5.9], to: [0.4, -5.9] }); yard({ a: [5.1, -5.9], to: [7, -5.9] }); const gate = yard({ a: [6.7, -6.2], to: [6.7, -0.6], h: 2.3, holes: [[GATE.z0 + 6.2, GATE.z1 + 6.2, 0, GATE.h]] }); face(out, gate, 1, rnd); yard({ a: [-4.9, 0.4], to: [-4.9, -6.2] }); yard({ a: [-4.9, 7.2], to: [-4.9, 6.1] }); yard({ a: [-0.6, 6.9], to: [-5.2, 6.9] });
  const gz = (GATE.z0 + GATE.z1) / 2; b.add(spar([[6.7, GATE.h + 0.08, GATE.z0 - 0.3], [6.7, GATE.h + 0.09, GATE.z1 + 0.3]], () => 0.1, 4), M.wood); b.add(spar([[6.5, GATE.h + 0.08, GATE.z0 - 0.25], [6.5, GATE.h + 0.07, GATE.z1 + 0.28]], () => 0.09, 4), M.wood); slab(6.7, 0.03, gz, 0.8, 0.12, 1.24);
  for (let i = 0; i < 6; i++) b.add(softBox(0.05, 1.78, 0.19, 0.015), M.wood, { p: [6.25 - 0.1 - i * 0.187, 0.98, GATE.z0 - 0.02 + i * 0.02], r: [0, PI / 2 - 0.1, 0] }, 1.2); for (const y of [0.45, 1.5]) b.add(softBox(1.16, 0.12, 0.05, 0.015), M.dark, { p: [5.66, y, GATE.z0 + 0.08], r: [0, -0.1, 0] }, 1.2); // the wooden door stands open against the wall
  // fronts of two smaller rooms
  await breathe(); const nr = wall(b, M, { a: [0.2, -5.95], to: [5.3, -5.95], h: 2.7, holes: [[2.3, 3.15, 0, 1.65]] }), wr = wall(b, M, { a: [-4.9, 6.2], to: [-4.9, 0.3], h: 2.65, holes: [[3.2, 4.05, 0, 1.65]] }); face(out, nr, -1, rnd); face(out, wr, -1, rnd); slab(2.92, 1.75, -5.95, 1.3, 0.22, 0.7); slab(-4.9, 1.75, 2.57, 1.3, 0.22, 0.7, PI / 2); b.add(new T.PlaneGeometry(0.9, 1.7), M.black, { p: [2.92, 0.83, -6.1] }); b.add(new T.PlaneGeometry(0.9, 1.7), M.black, { p: [-5.05, 0.83, 2.57], r: [0, PI / 2, 0] });
  b.add(new T.BoxGeometry(5.2, 0.25, 3.7), M.mud, { p: [2.75, 2.75, -7.9] }, 0.4); b.add(new T.BoxGeometry(5.1, 2.6, 3.3), M.far, { p: [2.75, 1.3, -7.95] }, 1 / 3.2); b.add(new T.BoxGeometry(3.7, 0.25, 6), M.mud, { p: [-6.8, 2.7, 3.25] }, 0.4); b.add(new T.BoxGeometry(3.4, 2.6, 5.8), M.far, { p: [-6.9, 1.3, 3.25] }, 1 / 3.2);
  // posts under two beams: a room as wide as this probably needed them
  for (const [x, z] of POSTS) { b.add(spar([[x, 0.1, z], [x + 0.02, 1.2, z - 0.01], [x, UNDER - 0.12, z]], (t) => 0.095 - 0.012 * t + 0.008 * Math.sin(t * 9 + x), 8, 9), M.wood); slab(x, 0.07, z, 0.42, 0.18, 0.4, 0.3); b.add(spar([[x, UNDER - 0.08, z - 0.34], [x, UNDER - 0.08, z + 0.34]], () => 0.075, 3), M.wood); }
  await breathe(); b.build(root);
  const curtain = cloth(0.56, 1.72, M.linen, clock, { fold: 9, depth: 0.045, wind: 0.035, repeat: [1.2, 1.2], detail: 5 }); curtain.position.set(DOOR.x0 - 0.02, 0.05, -0.46); curtain.material.color.set('#a8573c'); curtain.userData.cloth.uOpen.value = 0.93; root.add(curtain); b.add(spar([[0.35, 1.77, -0.46], [1.55, 1.76, -0.46]], () => 0.022, 2, 6), M.wood); b.build(root);
  return { out, inn };
}
/** Three shapes of stone, three draw calls. */
function stones(root, M, list) { for (let k = 0; k < 3; k++) root.add(instances(stoneShape(k * 3 + 1), M.stone, list.filter((_, i) => i % 3 === k), { cast: false })); }

/** Bars with few sides, joined into one shape. list: {a, b, r, r1, jit}. */
function strands(list, sides) {
  const pos = [], nor = [], uv = [], idx = [], xs = [], jit = [], x = V(0, 0, 0), y = V(0, 0, 0), z = V(0, 0, 0);
  list.forEach(({ a, b, r, r1 = r, jit: j = 0 }, n) => {
    x.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = x.length(); x.divideScalar(L); z.set(-x.z, 0, x.x).normalize(); y.crossVectors(z, x); const o = pos.length / 3, k = hash(n, 5);
    for (const [q, R, u] of [[a, r, 0], [b, r1, L]]) for (let i = 0; i <= sides; i++) { const t = (i / sides) * 2 * PI + k, c = Math.cos(t), s = Math.sin(t); nor.push(y.x * c + z.x * s, y.y * c + z.y * s, y.z * c + z.z * s); pos.push(q[0] + nor.at(-3) * R, q[1] + nor.at(-2) * R, q[2] + nor.at(-1) * R); uv.push(u * 0.7 + k, (i / sides) * 0.3 + k * 7); xs.push(a[0]); jit.push(j); }
    for (let i = 0; i < sides; i++) { const p = o + i, q = p + sides + 1; idx.push(p, p + 1, q, p + 1, q + 1, q); } idx.push(...Array.from({ length: sides - 2 }, (_, i) => [o, o + i + 2, o + i + 1, o + sides + 1, o + sides + 2 + i, o + sides + 3 + i]).flat());
  });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aX', new T.Float32BufferAttribute(xs, 1)); g.setAttribute('aJit', new T.Float32BufferAttribute(jit, 1)); g.setIndex(idx); return g;
}
const mesh = (g, m, cast = true) => { const o = new T.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; o.frustumCulled = false; return o; };
/** The outline of the opening at each height: the diggers cut wider above than below. */
const holeAt = (t, k) => { const c = Math.cos(t), s = Math.sin(t), w = Math.pow(Math.abs(c), 0.35) * Math.sign(c), d = Math.pow(Math.abs(s), 0.35) * Math.sign(s), n = 0.05 * Math.sin(t * 5 + 1) + 0.035 * Math.sin(t * 11 + 2) + 0.02 * Math.sin(t * 23); return [2.9 + w * (1.0 + k + n), 3.775 + d * (0.55 + k + n * 0.7)]; };
/** Beams of the roof with poles and reeds. open: with the opening of Mark 2:4. */
function roofWood(root, M, rnd, open, lay) {
  const pole = [], reed = [], b = new Batch(); // the beams carry the rest
  for (const z of BEAMS) { const k = rnd.range(0, 9); b.add(spar([[-0.3, UNDER + 0.11, z], [1.5, UNDER + 0.1 + rnd.range(-0.015, 0.015), z + rnd.range(-0.03, 0.03)], [4.2, UNDER + 0.11, z + rnd.range(-0.03, 0.03)], [6.1, UNDER + 0.11, z]], (t) => 0.112 - 0.014 * t + 0.006 * Math.sin(t * 21 + k), 20, 10), M.wood); } b.build(root);
  const cutX = (x) => open && x > HOLE.x0 && x < HOLE.x1, r = () => rnd.range(0, 0.16);
  for (let x = 0.03; x < 5.8; x += rnd.range(0.12, 0.17)) { const y = POLES + 0.032, q = rnd.range(0.024, 0.037), t = rnd.range(-0.05, 0.05), one = (z0, z1) => pole.push({ a: [x + t * (z0 / 6 - 0.5), y, z0], b: [x + t * (z1 / 6 - 0.5), y + rnd.range(-0.01, 0.01), z1], r: q, r1: q * 0.85, jit: rnd.range(-0.14, 0.14) }); if (cutX(x)) { one(-0.25, HOLE.z0 - 0.17 + r() * 0.5); one(HOLE.z1 + 0.17 - r() * 0.5, 6.7); } else one(-0.25, 6.7); }
  for (let z = -0.2; z < 6.65; z += rnd.range(0.02, 0.03)) for (const k of [0, 1]) { const y = REEDS + 0.004 + k * 0.021, q = rnd.range(0.009, 0.014), t = rnd.range(-0.03, 0.03), one = (x0, x1) => reed.push({ a: [x0, y, z + t], b: [x1, y + rnd.range(-0.004, 0.004), z - t], r: q, r1: q * 0.7, jit: rnd.range(-0.12, 0.14) }); if (open && z > HOLE.z0 - 0.2 && z < HOLE.z1 + 0.2) { one(-0.25, HOLE.x0 + r() * 0.8); one(HOLE.x1 - r() * 0.3, 6.05); } else one(-0.25, 6.05); }
  const P = strands(pole, 6), R = strands(reed, 4); if (open) root.add(mesh(P, M.pole), mesh(R, M.reed)); else root.add(cutMesh(P, M.pole, 'layPole', lay, 'transformed.z = min(transformed.z, max(endAt(aX, uLay.z) + aJit, -.25));'), cutMesh(R, M.reed, 'layReed', lay, 'transformed.x = min(transformed.x, max(edgeAt(transformed.z, uLay.y) + aJit, -.2));'));
}
/** Where a layer ends: the south-east corner is cut away on a slant. The same line, seen as x at a given z and as z at a given x. */
const EDGE = `float edgeAt(float z, float c){ return min(c - .8 * (z - 3.2) + .12 * sin(z * 1.9 + 1.) + .06 * sin(z * 5.3) + .03 * sin(z * 13.1 + 2.), 6.12); }
float endAt(float x, float c){ return 3.2 + (c - x) / .8; }`;
/** A layer that ends at the cut. Its shadow ends there too. */
function cutMesh(g, m, id, lay, begin) {
  const own = m.clone(); own.userData = { patches: [...(m.userData.patches ?? [])] }; const change = { uniforms: { uLay: lay }, vertexHead: `${/aX|aJit/.test(begin) ? 'attribute float aX, aJit;' : ''} uniform vec3 uLay; ${EDGE}`, vertex: { begin_vertex: `@ ${begin}` } };
  const o = mesh(g, patch(own, id, change)); o.customDepthMaterial = patch(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }), `${id}Depth`, change); return o;
}
/** The whole roof, whose layers the visitor can lay one after the other. */
function roofLayers(root, M, rnd, lay) {
  roofWood(root, M, rnd, false, lay); const wavy = (x, z) => TOP + 0.014 * Math.sin(x * 2.1 + z) + 0.01 * Math.sin(z * 3.7 - x * 1.3);
  const g = sheet(56, 64, (u, v) => { const x = mix(-0.33, 6.13, u), z = mix(-0.33, 6.78, v); return [x, wavy(x, z), z, x / 2.6, z / 2.6]; }); root.add(cutMesh(g, M.roofing, 'layTop', lay, 'transformed.x = min(transformed.x, max(edgeAt(transformed.z, uLay.x), -.33));')); // the edge itself: earth and straw, seen from the side
  root.add(cutMesh(sheet(5, 150, (u, v) => { const z = mix(-0.33, 6.78, v), y = mix(TOP + 0.012, SOIL - 0.01, u); return [0.05 * u + 0.07 * Math.sin(u * PI) * (hash(Math.floor(v * 150), Math.floor(u * 5)) - 0.2), y, z, z / 1.6, y / 1.6]; }), M.dug, 'laySide', lay, 'transformed.x += max(edgeAt(transformed.z, uLay.x), -.33);'));
}
/** The roof with the opening, the crumbled edge, and the earth that was dug out. */
function roofOpen(root, M, rnd) {
  roofWood(root, M, rnd, true, null); const n = 96, shape = new T.Shape([[-0.33, -0.33], [6.13, -0.33], [6.13, 6.78], [-0.33, 6.78]].map(([x, z]) => new T.Vector2(x, -z))), ring = steps(0, 2 * PI, n).slice(0, n); shape.holes.push(new T.Path(ring.map((t) => { const [x, z] = holeAt(t, 0.13); return new T.Vector2(x, -z); })));
  const g = new T.ShapeGeometry(shape).rotateX(-PI / 2).translate(0, TOP, 0), uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.6, p.getZ(i) / 2.6); root.add(mesh(g, M.roofing));
  root.add(mesh(sheet(n, 6, (u, v) => { const t = u * 2 * PI, k = mix(0.13, 0.015, v ** 0.8) + (v > 0 && v < 1 ? 0.03 * (hash(Math.round((u % 1) * n), Math.round(v * 6)) - 0.5) : 0), [x, z] = holeAt(t, k), y = mix(TOP + 0.004, SOIL - 0.01, v); return [x, y, z, u * 3.4, v * 0.17]; }), M.dug));
  const clod = [], add = (x, z, y, s) => clod.push({ p: [x, y, z], r: [rnd.range(0, 6), rnd.range(0, 6), 0], s: [s, s * 0.7, s * 0.9], c: rnd.pick(['#c9a37c', '#a98260', '#dcbd92', '#8d6c50']) });
  for (const [cx, cz, n2, w] of [[1.05, 4.6, 80, 0.42], [4.75, 3.3, 70, 0.4], [2.9, 5.05, 25, 0.5]]) for (let i = 0; i < n2; i++) { const a = rnd.range(0, 6.28), d = Math.sqrt(rnd.next()) * w * 1.35, k = clamp(1 - d / (w * 1.35)); add(cx + Math.cos(a) * d * 1.2, cz + Math.sin(a) * d, TOP + 0.02 + k * 0.2 * rnd.next(), rnd.range(0.04, 0.15) * (0.6 + 0.6 * k)); }
  for (let i = 0; i < 45; i++) { const t = rnd.range(0, 6.28), [x, z] = holeAt(t, rnd.range(0.15, 0.55)); add(x, z, TOP + 0.01, rnd.range(0.02, 0.07)); } root.add(instances(clodShape(2, 1), M.dug, clod));
  const scrap = []; for (let i = 0; i < 46; i++) { const c = rnd.pick([[1.0, 4.9], [4.9, 3.6], [3.1, 5.1]]), x = c[0] + rnd.range(-0.5, 0.5), z = c[1] + rnd.range(-0.35, 0.35), a = rnd.range(-0.7, 0.7), l = rnd.range(0.12, 0.34); scrap.push([[x - Math.cos(a) * l, TOP + 0.04 + rnd.range(0, 0.1), z - Math.sin(a) * l], [x + Math.cos(a) * l, TOP + 0.05 + rnd.range(0, 0.1), z + Math.sin(a) * l], i % 5 ? rnd.range(0.014, 0.024) : 0.05]); } root.add(rods(scrap, M.reed)); // broken reeds and sticks
}
/** A stone roller and things that stood on roofs. */
function roofThings(root, M, rnd) {
  const b = new Batch(), [x, z] = [1.45, 1.55], y = TOP + 0.21, r = 0.5; b.add(new T.CylinderGeometry(0.2, 0.2, 0.74, 18, 3), M.slab, { p: [x, y, z], r: [0, r, PI / 2] }, 0.9); const dir = [Math.cos(r), -Math.sin(r)], q = (u, f, h = 0) => [x + dir[0] * u - dir[1] * f, y + h, z + dir[1] * u + dir[0] * f];
  for (const s of [-1, 1]) { b.add(spar([q(s * 0.36, 0), q(s * 0.43, 0)], () => 0.035, 2, 6), M.wood); b.add(spar([q(s * 0.41, 0), q(s * 0.34, 0.55, 0.12), q(s * 0.1, 1.05, 0.02)], () => 0.02, 6, 6), M.wood); } b.add(spar([q(-0.22, 1.02, 0.02), q(0.22, 1.02, 0.03)], () => 0.02, 2, 6), M.wood);
  b.add(new T.BoxGeometry(1.5, 0.015, 0.95), M.weave, { p: [0.62, TOP + 0.02, 0.55], r: [0, 0.12, 0] }, 1.1); for (const [jx, jz, s] of [[-0.06, 2.6, 1], [0.0, 2.98, 0.8]]) b.add(jar(), M.clay, { p: [jx + 0.1, TOP, jz], s }); b.build(root);
  const figs = []; for (let i = 0; i < 90; i++) figs.push({ p: [0.62 + rnd.range(-0.62, 0.62), TOP + 0.04, 0.55 + rnd.range(-0.36, 0.36)], r: [rnd.range(0, 3), rnd.range(0, 6), 0], s: [0.05, 0.035, 0.05], c: rnd.pick(['#6d4a34', '#855c3a', '#59382c', '#94683f']) }); root.add(instances(clodShape(4, 0), M.clay, figs, { cast: false })); // figs that dry in the sun
}
const farJar = () => lathe([[0.07, 0], [0.18, 0.18], [0.17, 0.38], [0.07, 0.52], [0.1, 0.61]], 8), jar = () => lathe([[0, 0.0], [0.07, 0.005], [0.15, 0.1], [0.19, 0.24], [0.18, 0.37], [0.11, 0.48], [0.07, 0.52], [0.07, 0.58], [0.1, 0.61], [0.095, 0.625], [0.06, 0.6], [0.055, 0.5], [0, 0.45]], 18), bowl = () => lathe([[0, 0.0], [0.06, 0], [0.13, 0.05], [0.16, 0.1], [0.15, 0.1], [0.11, 0.045], [0, 0.03]], 16);

// ---------------------------------------------------------------- the yard and what stood in it
const OVEN = [-3.35, -4.65], MILL = [-0.6, -4.85];
function yardThings(root, M, rnd, clock, noise) {
  const b = new Batch(), [ox, oz] = OVEN, [mx, mz] = MILL;
  b.add(lathe([[0.42, 0], [0.44, 0.18], [0.38, 0.4], [0.24, 0.56], [0.17, 0.6], [0.15, 0.57], [0.3, 0.36], [0.33, 0.1], [0, 0.06]], 22), M.mud, { p: [ox, 0, oz] }, 0.6); b.add(new T.CircleGeometry(0.15, 16).rotateX(-PI / 2), M.black, { p: [ox, 0.5, oz] }); b.add(softBox(0.22, 0.2, 0.1, 0.04), M.black, { p: [ox + 0.36, 0.12, oz + 0.2], r: [0, -0.5, 0] });
  b.add(new T.CylinderGeometry(0.3, 0.33, 0.3, 20), M.slab, { p: [mx, 0.16, mz] }, 1); b.add(lathe([[0, 0], [0.27, 0], [0.28, 0.13], [0.2, 0.15], [0.07, 0.1], [0, 0.1]], 22), M.slab, { p: [mx, 0.32, mz], r: [0.02, 0, 0] }, 1.2); b.add(spar([[mx + 0.2, 0.44, mz], [mx + 0.2, 0.66, mz]], () => 0.018, 2, 6), M.wood); b.add(new T.CylinderGeometry(0.75, 0.75, 0.015, 24), M.weave, { p: [mx, 0.02, mz] }, 1.1); // hand mill on a mat
  for (const [x, z, s, m, t = 0] of [[2.0, -5.35, 1.15, 'clay'], [1.62, -5.3, 0.95, 'clay'], [1.85, -4.95, 0.8, 'pale'], [-4.3, -3.2, 1.2, 'clay'], [-4.28, -2.72, 1, 'clay'], [-2.2, -5.35, 0.9, 'clay'], [2.05, -1.7, 0.75, 'clay', 0.12]]) b.add(jar(), M[m], { p: [x, 0.01, z], s, r: [t, x, 0] }); for (const [x, z, s, m] of [[mx + 0.55, mz + 0.5, 1.3, 'clay'], [mx - 0.55, mz + 0.35, 1, 'pale'], [ox + 0.8, oz + 0.05, 1.1, 'clay'], [-4.2, -2.35, 1, 'pale']]) b.add(bowl(), M[m], { p: [x, 0.02, z], s });
  for (const [x, z] of [[mx + 0.55, mz + 0.5], [ox + 0.8, oz + 0.05]]) b.add(new T.SphereGeometry(0.12, 12, 6, 0, 6.3, 0, 1.3), M.linen, { p: [x, 0.03, z], s: [1, 0.7, 1] }); // flour and dough
  for (let i = 0; i < 26; i++) { const x = -4.2 + rnd.range(0, 0.5), y = 0.06 + Math.floor(i / 9) * 0.08; b.add(new T.CylinderGeometry(0.03, 0.035, 0.9, 5), M.dark, { p: [x + 0.2, y, -5.25 + (i % 9) * 0.07], r: [0, rnd.range(-0.15, 0.15), PI / 2 + rnd.range(-0.05, 0.05)] }); } // firewood
  b.add(softBox(1.5, 0.36, 0.5, 0.07), M.slab, { p: [-0.95 - 0.1, 0.18, 1.1], r: [0, PI / 2, 0] }, 0.8); // a stone seat
  b.build(root); root.add(plumes([{ p: [ox, 0.6, oz], w: 2.4, h: 5.5, seed: 0.3 }], clock, noise, { color: '#b9b2ab', night: { value: 0 }, from: 0.05, to: 0.26, lean: -0.25, alpha: 0.4 }), flames([{ p: [ox + 0.4, 0.06, oz + 0.22], w: 0.16, h: 0.2, seed: 0.4, wild: 1 }], clock, noise, 0.6));
  tree(root, M, [-3.6, 0, 1.4], 3.4, 7, rnd); // a small fig tree in the west arm of the yard
}
/** Inside: lamp, jars, a chest, mats. */
function roomThings(root, M, clock, noise) {
  const b = new Batch(); b.add(softBox(0.34, 0.1, 0.26, 0.03), M.slab, { p: [5.62, 1.16, 0.35] }, 1); b.add(lathe([[0, 0], [0.045, 0], [0.06, 0.022], [0.045, 0.045], [0.02, 0.045], [0, 0.03]], 14), M.clay, { p: [5.56, 1.21, 0.35] }); b.add(softBox(0.06, 0.02, 0.035, 0.008), M.clay, { p: [5.49, 1.24, 0.35] });
  for (const [x, z, s] of [[5.5, 1.0, 1.2], [5.5, 1.45, 1], [0.28, 6.15, 1.15], [0.65, 6.2, 0.9]]) b.add(jar(), M.clay, { p: [x, 0, z], s }); b.build(root);
  root.add(flames([{ p: [5.46, 1.25, 0.35], w: 0.035, h: 0.085, seed: 0.2, wild: 0 }], clock, noise, 0.9), halos([{ p: [5.46, 1.29, 0.35], size: 0.9, color: '#ff9a3d', seed: 0.3 }], clock, 0.3));
}

// ---------------------------------------------------------------- trees
/** Leaves on small cards around a few stems. */
function tree(root, M, [x, y, z], h, seed, rnd, c = ['#a9b87a', '#8fa062', '#7a8c50']) {
  const b = new Batch(), cards = []; for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed, r = h * 0.3; const p = [x + Math.cos(a) * r, y + h * rnd.range(0.62, 0.8), z + Math.sin(a) * r]; b.add(spar([[x, y - 0.1, z], [x + Math.cos(a) * r * 0.25, y + h * 0.32, z + Math.sin(a) * r * 0.25], p], (t) => h * mix(0.035, 0.012, t), 6, 6), M.dark); for (let k = 0; k < 13; k++) { const s = h * rnd.range(0.28, 0.42); cards.push({ p: [p[0] + rnd.range(-1, 1) * h * 0.2, p[1] + rnd.range(-0.5, 0.8) * h * 0.2, p[2] + rnd.range(-1, 1) * h * 0.2], r: [rnd.range(-1, 1), rnd.range(0, 6), rnd.range(-1, 1)], s, c: rnd.pick(c) }); } } b.build(root); root.add(instances(new T.PlaneGeometry(1, 1), M.leaf, cards));
}
function palms(root, M, list, rnd) {
  const b = new Batch(), fr = [], frond = sheet(8, 2, (u, v) => { const w = (v - 0.5) * 0.62, y = 0.42 * Math.sin(u * 2.1) - 0.75 * u * u - Math.abs(w) * 0.4; return [u * 0.95, y, w, u, v]; });
  for (const [x, z, h, l] of list) { const y = ground(x, z), top = [x + l, y + h, z + l * 0.4]; b.add(spar([[x, y - 0.3, z], [x + l * 0.3, y + h * 0.5, z + l * 0.1], top], (t) => mix(0.24, 0.15, t) + 0.02 * Math.sin(t * 60), 14, 8), M.dark); for (let i = 0; i < 17; i++) fr.push({ p: top, r: [0, i * 2.4 + x, rnd.range(-0.35, 0.75)], s: rnd.range(2.4, 3.2), c: rnd.pick(['#b7c07a', '#93a35c', '#a0a860', '#7f8f4c']) }); }
  b.build(root); root.add(instances(frond, M.frond, fr));
}

// ---------------------------------------------------------------- the village: no two houses in line, no paved street
async function village(root, M, rnd) {
  const b = new Batch(), rects = [], jars = [], poles = [], laneStones = [];
  /** One room: walls, flat earth roof with a low edge, door. r: turned by this angle. */
  const hut = (x, z, w, d, h, r = 0, { door = 1, near = false, far = false } = {}) => {
    const slab = (sw, sh, sd, e) => (far ? new T.BoxGeometry(sw, sh, sd) : softBox(sw, sh, sd, e)), y = ground(x, z) - 0.4, at = (dx, dz) => [x + dx * Math.cos(r) + dz * Math.sin(r), z - dx * Math.sin(r) + dz * Math.cos(r)], put = (g, m, dx, dy, dz, s) => { const [px, pz] = at(dx, dz); b.add(g, m, { p: [px, y + dy, pz], r: [0, r, 0] }, s); };
    put(new T.BoxGeometry(w, h + 0.4, d), M.far, 0, (h + 0.4) / 2, 0, 1 / 3.2); put(new T.PlaneGeometry(w - 0.3, d - 0.3).rotateX(-PI / 2), hash(x, z) > 0.5 ? M.mud : M.mud2, 0, h + 0.46, 0, 0.38); for (const s of [1, -1]) { put(slab(w + 0.06, 0.34, 0.3, 0.07), M.far, 0, h + 0.5, s * (d / 2 - 0.14), 1 / 3.2); put(slab(0.3, 0.34, d, 0.07), M.far, s * (w / 2 - 0.14), h + 0.5, 0, 1 / 3.2); put(slab(w + 0.1, 0.07, 0.36, 0.03), M.mud, 0, h + 0.69, s * (d / 2 - 0.14), 0.4); put(slab(0.36, 0.07, d + 0.04, 0.03), M.mud, s * (w / 2 - 0.14), h + 0.69, 0, 0.4); }
    if (door) { const s = door > 0 ? 1 : -1, o = rnd.range(-0.25, 0.25) * d; put(new T.BoxGeometry(0.1, 1.7, 0.85), M.black, s * (w / 2), 1.25, o); put(softBox(0.16, 0.22, 1.25, 0.04), M.slab, s * (w / 2), 2.2, o, 0.8); if (near && rnd.next() > 0.3) put(sheet(8, 6, (u, v) => [0.03 * Math.sin(u * 22) * (1 - v * 0.5), v * 1.55, (u - 0.5) * mix(0.55, 0.8, v)]), M.linen, s * (w / 2 + 0.09), 0.5, o); }
    if (rnd.next() > 0.35) { const n = 1 + Math.floor(rnd.next() * 3); for (let i = 0; i < n; i++) { const [px, pz] = at(rnd.range(-0.36, 0.36) * w, rnd.range(-0.36, 0.36) * d); jars.push({ p: [px, y + h + 0.45, pz], r: [0, i, 0], s: rnd.range(0.9, 1.4), c: rnd.pick(['#ffffff', '#e8cfc0', '#d8b8a0']) }); } }
    if (rnd.next() > 0.6) put(new T.BoxGeometry(1.8, 0.03, 1.2), M.weave, rnd.range(-0.2, 0.2) * w, h + 0.49, rnd.range(-0.2, 0.2) * d, 1);
    if (rnd.next() > 0.72 && !far) { const [px, pz] = at(w / 2 + 0.55, rnd.range(-0.3, 0.3) * d), [qx, qz] = at(w / 2 - 0.05, 0); for (const e of [-0.22, 0.22]) poles.push([[px + e * Math.sin(r), y + 0.3, pz + e], [qx + e * Math.sin(r), y + h + 1.1, pz + e], 0.06]); for (let k = 1; k < 9; k++) { const t = k / 9, cx = mix(px, qx, t), cy = mix(y + 0.3, y + h + 1.1, t); poles.push([[cx, cy, pz - 0.25], [cx, cy, pz + 0.25], 0.04]); } }
    rects.push([x, z, w / 2, d / 2, r]); return { at, w, d, h, x, z };
  };
  // both sides of the lane, with real stones on the walls that face it
  for (const [x, z, w, d, h, r, side, o] of [[8.45, 3.7, 2.5, 7.6, 2.75, 0.02, 1, 9], [6.15, 12.4, 4.6, 6.2, 2.7, -0.13, 1, 1.2], [4.0, 19.6, 4.8, 5.6, 2.5, -0.24, 1, 9], [8.0, -9.6, 4.2, 5.4, 2.7, 0.06, 1, 9], [14.7, -7.4, 5.0, 6.2, 2.8, 0.05, -1, 0.4], [14.9, 0.1, 5.4, 5.6, 3.0, -0.04, -1, -0.8], [14.3, 8.1, 5.0, 5.6, 2.65, -0.07, -1, 1.1], [12.95, 14.9, 4.8, 6, 2.9, -0.2, -1, 9], [11.6, 21.8, 5.2, 5.4, 2.55, -0.22, -1, 9]]) {
    await breathe(); const k = hut(x, z, w, d, h, r, { door: 0, near: true }), g0 = ground(x, z), L = d, hole = o < 9 ? [[L / 2 + o - 0.45, L / 2 + o + 0.45, g0 + 0.02, g0 + 1.68]] : [], w1 = wall(b, M, { a: k.at((side * w) / 2, (-side * d) / 2), to: k.at((side * w) / 2, (side * d) / 2), t: 0.2, h: g0 + h + 0.28, y0: g0 - 0.1, holes: hole }); face(laneStones, w1, 1, rnd);
    if (z === 3.7) face(laneStones, wall(b, M, { a: k.at(-w / 2, d / 2), to: k.at(w / 2, d / 2), t: 0.2, h: g0 + h + 0.28, y0: g0 - 0.1 }), -1, rnd);
    if (o < 9) { const p = (u, q) => [w1.a[0] + w1.d[0] * u + w1.d[1] * q, w1.a[1] + w1.d[1] * u - w1.d[0] * q], m = L / 2 + o, [bx, bz] = p(m, 0.02), [lx, lz] = p(m, 0.04), [cx, cz] = p(m, 0.09); b.add(new T.BoxGeometry(0.9, 1.68, 0.1), M.black, { p: [bx, g0 + 0.85, bz], r: [0, w1.turn, 0] }); b.add(softBox(1.4, 0.25, 0.3, 0.05, 2), M.slab, { p: [lx, g0 + 1.8, lz], r: [0, w1.turn, 0.01] }, 0.8); b.add(sheet(24, 8, (u, v) => [(u - 0.5) * 0.8, v * 1.62, 0.03 * Math.sin(u * 30) * (1.2 - v * 0.6), u, v * 2]), M.weave, { p: [cx, g0 + 0.06, cz], r: [0, w1.turn, 0] }); }
  }
  for (const q of [[0.1, 12.2, 6.2, 4.8, 2.7, 0.05], [-6.6, 11.6, 5, 5.6, 2.85, -0.08], [-2.4, 18.4, 5.4, 4.6, 2.5, 0.12], [-9.2, 19.4, 5.2, 5, 2.7, -0.06], [-12.6, 4.6, 5, 6.4, 2.8, 0.05], [-13.4, -3.6, 5.6, 5.4, 2.6, -0.07], [-8.5, -10.6, 5.6, 4.6, 2.75, 0.06], [-1.2, -13.2, 6, 4.4, 2.6, -0.04], [-14.4, 12.8, 4.8, 5.4, 2.6, 0.13], [-17.2, 20.6, 5.6, 4.8, 2.45, 0.05], [20.8, 4.4, 5, 6, 2.7, 0.05], [21.4, -4.6, 5.2, 5.4, 2.9, -0.1], [20.2, 13, 5.2, 5.2, 2.6, 0.1], [18.8, 20.6, 4.8, 5, 2.6, -0.15], [26.6, 17, 5, 5.6, 2.5, 0.08], [-23, 16.2, 5.4, 5, 2.6, -0.1]]) hut(...q, { door: rnd.next() > 0.5 ? 1 : -1 });
  for (let gx = -6; gx <= 6; gx++) for (let gz = -6; gz <= 2; gz++) { await breathe(); const x = gx * 8.6 + rnd.range(-1.6, 1.6) + (gz % 2) * 2, z = gz * 8 + rnd.range(-1.4, 1.4); if ((x > -18 && x < 25 && z > -14.5) || Math.hypot(x, z * 1.2) > 62 * rnd.range(0.75, 1.05) || rects.some((q) => Math.hypot(q[0] - x, q[1] - z) < 6.8)) continue; hut(x, z, rnd.range(4.4, 6.6), rnd.range(4.4, 6), rnd.range(2.4, 3), rnd.range(-0.2, 0.2), { door: 0, far: true }); }
  await breathe(); b.build(root); root.add(instances(farJar(), M.clay, jars), rods(poles, M.wood)); return { rects, laneStones };
}
/** Shade at the foot of walls: 0 beside a wall, 1 in the open. */
const openSky = (rects) => (x, z) => { let k = 1; for (const [cx, cz, w, d, r] of rects) { const dx = x - cx, dz = z - cz; if (Math.abs(dx) + Math.abs(dz) > 14) continue; const u = Math.abs(dx * Math.cos(r) - dz * Math.sin(r)) - w, v = Math.abs(dx * Math.sin(r) + dz * Math.cos(r)) - d, q = Math.hypot(Math.max(u, 0), Math.max(v, 0)); k = Math.min(k, 0.45 + 0.55 * smooth(0, 1.1, q)); } return k; };
/** The ground of the village and the beach, the yard and the floor of the room. */
function floors(root, M, rects) {
  const line = (lo, hi, a, b, fineStep, wide) => { const l = []; for (let q = a; q < b; q += fineStep) l.push(q); l.push(b); for (let q = b, s = fineStep * 2; q < hi;) { q = Math.min(q + s, hi); s *= wide; l.push(q); } for (let q = a, s = fineStep * 2; q > lo;) { q = Math.max(q - s, lo); s *= wide; l.unshift(q); } return l; };
  const X = line(-190, 190, -8, 17, 0.55, 1.35), Z = line(-130, 74, -13, 38, 0.6, 1.35), sky = openSky([...rects, [2.9, 3.2, 3.5, 3.85, 0], [6.7, -3.4, 0.3, 2.8, 0]]), g = sheet(X.length - 1, Z.length - 1, (u, v) => { const x = X[Math.round(u * (X.length - 1))], z = Z[Math.round(v * (Z.length - 1))]; return [x, ground(x, z) - 0.015, z, x / 4, z / 4]; }), p = g.attributes.position, c = new Float32Array(p.count * 3), q = new T.Color();
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), far = Math.hypot(x, z), beach = smooth(24, 31, coast(x, z)), k = sky(x, z); q.set('#fff4e4').lerp(new T.Color('#c8bda9'), beach).lerp(new T.Color('#5d5a58'), smooth(34.8, 37.4, coast(x, z)) * 0.8).lerp(new T.Color('#b9b377'), smooth(34, 70, far) * (1 - beach) * 0.9).multiplyScalar(k); q.toArray(c, i * 3); }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); root.add(mesh(g, M.land, false));
  const cobble = (x0, x1, z0, z1, walls) => { const nx = Math.round((x1 - x0) / 0.25), nz = Math.round((z1 - z0) / 0.25), h = sheet(nx, nz, (u, v) => { const x = mix(x0, x1, u), z = mix(z0, z1, v); return [x, 0.004 + 0.012 * Math.sin(x * 1.7 + z) * Math.sin(z * 1.3), z, x / 2.4, z / 2.4]; }), a = h.attributes.position, col = new Float32Array(a.count * 3); for (let i = 0; i < a.count; i++) { const d = Math.min(...walls.map((w) => w(a.getX(i), a.getZ(i)))); col.fill(0.4 + 0.75 * smooth(0, 1, d), i * 3, i * 3 + 3); } h.setAttribute('color', new T.BufferAttribute(col, 3)); root.add(mesh(h, M.cobble, false)); };
  const inside = [(x) => x + 4.6, (x) => 6.4 - x, (x, z) => z + 5.6, (x, z) => (x > -0.6 ? Math.max(-0.6 - z, 0) : 9), (x, z) => (z > -0.6 ? -0.6 - x : 9), (x, z) => 6.65 - z, (x, z) => (x > 2.3 ? Math.max(-1.4 - z, 0) : 9)]; cobble(-4.6, 6.4, -5.6, -0.6, inside); cobble(-4.6, -0.6, -0.6, 6.65, inside);
  root.add(mesh(sheet(2, 2, (u, v) => [mix(-0.1, 5.9, u), 0.012, mix(-0.65, 6.55, v), u * 1.5, v * 1.7]), M.earth, false));
}
/** Hills round the lake, far off and soft. */
function hills(root, M) {
  const n = 160, g = sheet(n, 10, (u, v) => { const a = u * 2 * PI, s = Math.sin(a), south = smooth(-0.12, 0.35, s), r0 = mix(95, 420, south), r = r0 * (1 + v * 0.9), H = mix(26, 40, south) * (0.7 + 0.3 * Math.sin(a * 3 + 1) + 0.22 * Math.sin(a * 7 + 2) + 0.1 * Math.sin(a * 17)) + 22 * Math.exp(-Math.pow((a - 3.0) / 0.35, 2)); return [Math.cos(a) * r, -2.5 + Math.max(H, 6) * Math.pow(Math.sin(Math.min(v * 1.2, 1) * PI / 2), 1.3) * (0.9 + 0.1 * Math.sin(a * 41 + v * 9)), s * r, u * 90, v * 12]; }, true);
  const p = g.attributes.position, c = new Float32Array(p.count * 3), q = new T.Color(); for (let i = 0; i < p.count; i++) { q.set('#b3a878').lerp(new T.Color('#7d8a58'), smooth(0.35, 0.75, hash(Math.floor(p.getX(i) / 24), Math.floor(p.getZ(i) / 24)))); q.toArray(c, i * 3); } g.setAttribute('color', new T.BufferAttribute(c, 3)); const o = mesh(g, M.land, false); o.receiveShadow = false; root.add(o);
}
/** The lake: sky and sun on small waves, clear water at the shore. */
function lake(U) {
  const m = new T.ShaderMaterial({ transparent: true, uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform float uTime; uniform vec3 uSunCol; ${SKY}
      void main(){ vec2 p = vP.xz; float dist = distance(cameraPosition, vP), t = uTime * .018, z = p.y + 1.4 * sin(p.x * .07 + 1.), deep = max(0., vP.y + 1.45 * smoothstep(10., 37., z) + 2.6 * smoothstep(36., 63., z));
        vec2 e = vec2(.004, 0.); float k = 1. / (1. + dist * .012);
        #define W(q) (texture2D(uNoise, (q) * .11 + vec2(t, t * .6)).r * .6 + texture2D(uNoise, (q) * .31 - vec2(t * .9, -t * 1.7)).g * .3 + texture2D(uNoise, (q) * .87 + vec2(-t * 2., t * 2.6)).r * .08)
        float a = W(p), b = W(p + vec2(.12, 0.)), c = W(p + vec2(0., .12)); vec3 n = normalize(vec3((a - b) * .62 * k, .30, (a - c) * .62 * k)), v = normalize(cameraPosition - vP);
        float f = .03 + .97 * pow(1. - max(dot(n, v), 0.), 5.); vec3 r = reflect(-v, n); r.y = abs(r.y); vec3 body = mix(vec3(.16, .17, .12), vec3(.018, .075, .095), smoothstep(0., 1.6, deep));
        vec3 col = mix(body * (.5 + .5 * uMid.b * 2.), skyAt(r), f) + uSunCol * pow(max(dot(r, uSunDir), 0.), 420.) * 9. * k + uSunCol * pow(max(dot(r, uSunDir), 0.), 40.) * .05;
        float lap = .035 + .03 * sin(uTime * .7 + p.x * .6) + .05 * (a - .5), foam = smoothstep(-.025, 0., -abs(deep - lap)) * smoothstep(.4, .65, texture2D(uNoise, p * .5).g); col = mix(col, vec3(.62, .6, .56), foam * .4);
        gl_FragColor = vec4(hazed(col, vP, 170.), smoothstep(0., .22, deep) * .94 + foam * .15 * step(.001, deep));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new T.Mesh(new T.PlaneGeometry(1400, 700, 1, 1).rotateX(-PI / 2).translate(0, WATER + 0.02, 380), m); o.frustumCulled = false; o.renderOrder = 1; return o;
}

// ---------------------------------------------------------------- the shore: boats drawn up, nets drying, a few stones. No quay
/** A boat 9 m long, a little more than what is left of the one found in 1986. Bow at +x. */
function boat(b, M, place, { mast = false, oars = 0 } = {}) {
  const at = place.isMatrix4 ? place : matrix(place), half = (u) => 1.2 * Math.pow(Math.max(Math.sin(PI * Math.min(u * 0.86 + 0.1, 0.985)), 0), 0.62) * smooth(1.0, 0.9, 1 - (1 - u)) + 0.03, rim = (u) => 0.98 + 0.75 * Math.pow(Math.max(0.35 - u, 0) / 0.35, 2) + 0.6 * Math.pow(Math.max(u - 0.62, 0) / 0.38, 2), keel = (u) => 0.16 + 0.5 * Math.pow(Math.max(u - 0.8, 0) / 0.2, 2) + 0.4 * Math.pow(Math.max(0.16 - u, 0) / 0.16, 2), X = (u) => (u - 0.5) * 8.8;
  const skin = (o) => (u, v) => { const a = v * PI, y = mix(rim(u), keel(u), Math.pow(Math.sin(a), 0.6)) + o * 0.4, z = (half(u) - o) * Math.cos(a) * (0.82 + 0.18 * Math.abs(Math.cos(a))); return [X(u), y, z, u * 5, v * 2.6]; };
  b.add(sheet(34, 18, skin(0), true), M.wood, at); b.add(sheet(34, 18, skin(0.05)), M.dark, at); for (const s of [0, 1]) b.add(spar(steps(0, 1, 12).map((u) => { const p = skin(0)(u, s); return [p[0], p[1] + 0.02, p[2]]; }), () => 0.045, 26, 6), M.dark, at);
  for (let i = 1; i < 11; i++) { const u = 0.08 + i * 0.076; b.add(spar(steps(0.04, 0.96, 8).map((v) => skin(0.07)(u, v)), () => 0.035, 10, 5), M.wood, at); } for (const u of [0.24, 0.42, 0.6, 0.76]) b.add(softBox(0.26, 0.05, 2 * half(u) * 0.93, 0.02), M.wood, at.clone().multiply(matrix({ p: [X(u), rim(u) - 0.22, 0] })), 1);
  b.add(spar([[X(0) + 0.1, keel(0), 0], [X(0) - 0.22, rim(0) * 0.8, 0], [X(0) - 0.12, rim(0) + 0.5, 0], [X(0) + 0.2, rim(0) + 0.75, 0]], (t) => mix(0.09, 0.05, t), 12, 7), M.dark, at); b.add(spar([[X(1) - 0.35, keel(1) - 0.35, 0], [X(1) + 0.05, rim(1) * 0.75, 0], [X(1) + 0.16, rim(1) + 0.25, 0]], (t) => mix(0.08, 0.055, t), 10, 7), M.dark, at); b.add(spar([[X(0.12), 0.14, 0], [0, 0.1, 0], [X(0.86), 0.14, 0]], () => 0.07, 6, 6), M.dark, at);
  if (mast) { b.add(spar([[0.5, 0.2, 0], [0.5, 5.4, 0]], (t) => mix(0.085, 0.045, t), 6, 8), M.wood, at); b.add(spar([[0.62, 4.5, -2.3], [0.64, 4.6, 0], [0.62, 4.5, 2.3]], () => 0.045, 6, 6), M.wood, at); b.add(spar(steps(-2.1, 2.1, 14).map((z, i) => [0.66, 4.34 - 0.05 * (i % 2), z]), (t) => 0.13 + 0.035 * Math.sin(t * 44) - 0.05 * Math.abs(t * 2 - 1) ** 3, 40, 9), M.linen, at); for (const [x, z] of [[-3.6, 0], [1.2, 1.1], [1.2, -1.1]]) b.add(spar([[0.5, 5.2, 0], [x, 1.05, z]], () => 0.012, 2, 4), M.pole, at); }
  for (let i = 0; i < oars; i++) { const z = 0.5 - i * 0.36; b.add(spar([[-2.6, 0.9 + i * 0.03, z], [2.2, 1.18 + i * 0.03, z * 0.6]], () => 0.03, 3, 6), M.wood, at); b.add(softBox(0.8, 0.02, 0.16, 0.01), M.wood, at.clone().multiply(matrix({ p: [2.5, 1.2 + i * 0.03, z * 0.58], r: [0, 0.06, 0.05] })), 1); }
}
function shoreThings(root, M, rnd, clock, noise) {
  const b = new Batch(), y = (x, z) => ground(x, z); boat(b, M, { p: [4.6, y(4.6, 34) - 0.08, 34.3], r: [0.13, 1.12, -0.03] }, { oars: 3 }); boat(b, M, { p: [-3.4, y(-3.4, 35) - 0.06, 34.8], r: [-0.09, 1.75, -0.035] }, { mast: true, oars: 2 }); boat(b, M, { p: [-15, WATER - 0.3, 43], r: [0.03, 0.5, 0] }, { mast: true });
  // nets hang over poles
  const pole = [], X = [8.4, 11.0, 13.4, 15.9], Z = [30.6, 29.6, 29.0, 27.9]; X.forEach((x, i) => { const g = y(x, Z[i]); pole.push([[x, g - 0.2, Z[i]], [x + 0.06, g + 2.05, Z[i]], 0.075]); if (i) pole.push([[X[i - 1] - 0.15, y(X[i - 1], Z[i - 1]) + 1.95, Z[i - 1]], [x + 0.15, g + 1.96, Z[i]], 0.055]); }); root.add(rods(pole, M.wood));
  for (let i = 0; i < 3; i++) { const a = [X[i], y(X[i], Z[i]) + 1.97, Z[i]], c = [X[i + 1], y(X[i + 1], Z[i + 1]) + 1.98, Z[i + 1]]; const n = mesh(sheet(26, 12, (u, v) => { const s = Math.sin(u * PI * 3 + i) * 0.1; return [mix(a[0], c[0], u), mix(a[1], c[1], u) - v * (1.45 + 0.28 * Math.sin(u * 7 + i * 2)), mix(a[2], c[2], u) + 0.05 + s * v + v * 0.18, u * 2.6, v * 1.5]; }), M.net, false); n.renderOrder = 2; root.add(n); }
  // a net in a heap, baskets, floats and stones
  const heap = mesh(sheet(24, 14, (u, v) => { const a = u * 6.283, r = (1 - v) * (0.95 + 0.15 * Math.sin(a * 3)); return [9.9 + Math.cos(a) * r, y(9.9, 33) + 0.03 + 0.34 * Math.pow(v, 0.7) * (1 + 0.25 * Math.sin(a * 5 + v * 9)), 33 + Math.sin(a) * r, u * 7, v * 3]; }), M.net, false); heap.renderOrder = 2; root.add(heap); b.add(sheet(24, 8, (u, v) => { const a = u * 6.283, r = (1 - v) * 0.86; return [9.9 + Math.cos(a) * r, y(9.9, 33) + 0.02 + 0.28 * Math.pow(v, 0.7), 33 + Math.sin(a) * r, u * 4, v]; }, true), M.dug);
  const basket = lathe([[0, 0], [0.2, 0], [0.27, 0.16], [0.29, 0.3], [0.27, 0.3], [0.24, 0.16], [0, 0.04]], 16); for (const [x, z, s] of [[8.2, 33.4, 1.1], [7.8, 32.9, 0.9], [13.4, 31.4, 1]]) b.add(basket, M.weave, { p: [x, y(x, z), z], s }, 1.6); b.build(root);
  const rock = []; for (let i = 0; i < 300; i++) { const x = rnd.range(-24, 30), z = 36.4 - 1.4 * Math.sin(x * 0.07 + 1) + rnd.range(-3.6, 3) * rnd.next(), s = rnd.range(0.08, 0.34) * (rnd.next() < 0.1 ? 2 : 1); rock.push({ p: [x, y(x, z) + s * 0.15, z], r: [0, rnd.range(0, 6), 0], s: [s * 1.2, s * 0.8, s], c: rnd.pick(BASALT) }); } for (let i = 0; i < 46; i++) { const t = rnd.next(), x = 17.5 + rnd.range(-0.5, 0.5) + t * 0.8, z = 35.6 + t * 4.2, s = rnd.range(0.4, 0.75); rock.push({ p: [x, y(x, z) + s * 0.3, z], r: [rnd.range(0, 1), rnd.range(0, 6), 0], s, c: rnd.pick(BASALT) }); } root.add(instances(clodShape(7, 1), M.stone, rock)); // a small heap of field stones runs into the water
  const reedy = []; for (let i = 0; i < 150; i++) { const x = rnd.pick([-20, -11, 26]) + rnd.range(-3.4, 3.4), z = 37.2 - 1.4 * Math.sin(x * 0.07 + 1) + rnd.range(-0.8, 1.6), g = y(x, z), l = rnd.range(1.1, 2.5); reedy.push([[x, g - 0.1, z], [x + rnd.range(-0.3, 0.1), g + l, z + rnd.range(-0.2, 0.2)], 0.022]); } root.add(rods(reedy, M.leafStem ?? M.reed));
}

// ---------------------------------------------------------------- who stands where
const near = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); }; // distance from a line
const SEAT = [5.0, 5.6]; // the place of the one who speaks. Nobody is drawn there; the listeners look that way
const looks = (i) => ['man', 'cloth', 'man', 'plain', 'woman', 'cloth', 'man', 'plain'][i % 8];
/** People at the given places. Pose and look follow from the place, so they are the same on every visit. */
function standing(places, to, poses, { pack = 0.8, more } = {}) { return places.map(([x, z]) => ({ pose: poses[Math.floor(hash(z * 9.1, x * 2.7) * poses.length)], look: looks(Math.floor(hash(x * 7.1, z * 3.3) * 40)), x, z, to: typeof to === 'function' ? to(x, z) : to, pack, ...more?.(x, z) })); }
/** People in the room. way: they have drawn aside and left a way from the opening to the door. */
function inRoom(way) {
  const free = (x, z) => (way ? near(x, z, [2.5, 3.7], [0.95, 0.2]) > 0.72 && !(x > 1.6 && x < 4.2 && z > 2.75 && z < 4.6) : !(x > 1.86 && x < 4.3 && z > 3.12 && z < 4.42) && !(x > 3.1 && x < 4.3 && z > 2.6 && z < 4.9) && !(x > 1.35 && x < 4.0 && z > 1.98 && z < 2.78) && Math.hypot(x - 1.3, z - 3.35) > 0.5), corner = (x, z) => (way ? !(x > 1.2 && z > 4.4) : !(x > 3.3 && z > 4.1)), posts = (x, z) => POSTS.every((p) => Math.hypot(x - p[0], z - p[1]) > 0.38);
  const l = standing(scatter(way ? 31 : 30, way ? 44 : 46, [0.3, 5.45, 0.32, 6.1], 0.5, (x, z) => free(x, z) && corner(x, z) && posts(x, z) && Math.hypot(x - 4.5, z - 3.84) > 0.62 && !(z < 0.75 && x > 5)), way ? [1.3, 1.6] : (x, z) => (hash(x, z) < 0.55 ? [2.9, 3.8] : SEAT), way ? ['stand', 'up', 'talk', 'praise', 'stand', 'arms'] : ['up', 'stand', 'up', 'arms', 'shade', 'stand', 'talk'], { pack: 0.62 });
  // nobody stands where the light falls at the foot of the mat: a bright figure there could be taken for Jesus
  if (!way) l.splice(0, l.length, ...l.filter((p) => !(p.x > 0.3 && p.x < 2.0 && p.z > 2.8 && p.z < 4.45)));
  const sit = (pose, look, x, z, robe, cloak, to = SEAT) => l.push({ pose, look, x, z, to, robe, cloak, pack: 0.35, y: 0.01 });
  if (!way) { // scribes and teachers sit (Mark 2:6), others on the floor
    sit('bench', 'cloth', 1.62, 2.62, '#e6dac2', '#3f5a78'); sit('bench2', 'cloth', 2.28, 2.36, '#d8c8a4', '#5b4434'); sit('bench', 'man', 2.98, 2.28, '#dccdaa', '#8a3440'); sit('bench2', 'cloth', 3.66, 2.34, '#e6dac2', '#7a7c50'); sit('sit', 'man', 0.58, 4.45, '#c8a26a', '#56697a'); sit('sitUp', 'plain', 1.2, 5.0, '#8c5736', '#dccdaa', [2.9, 3.8]); sit('sit', 'child', 1.85, 5.0, '#c58b3c', '#a24a34', [2.9, 3.8]); sit('sit', 'plain', 4.75, 2.75, '#7a7c50', '#e6dac2'); sit('sitUp', 'man', 2.45, 5.35, '#94795a', '#a24a34', [2.9, 3.8]);
  }
  return l;
}
/** People in the yard, packed towards the door and under the windows. way: a lane through them stands open. */
function inYard(way) {
  const things = (x, z) => Math.hypot(x - OVEN[0], z - OVEN[1]) > 0.9 && Math.hypot(x - MILL[0], z - MILL[1]) > 0.7 && !(x > 1.2 && x < 2.4 && z < -4.7) && !(x > 2.0 && z > -1.75), open = (x, z) => !way || (near(x, z, [0.95, -0.4], [0.95, -2.6]) > 0.62 && near(x, z, [0.95, -2.6], [6.4, -4.7]) > 0.75), r = random(77);
  const ps = scatter(way ? 41 : 40, way ? 44 : 58, [-3.6, 5.9, -5.2, -0.95], 0.48, (x, z) => things(x, z) && open(x, z) && Math.hypot(x + 1.9, z + 5.0) > 1.15 && Math.hypot((x - 0.95) * 0.62, z + 0.7) < 1.1 + 3.1 * r.next() ** 1.5);
  return [...standing(ps, way ? (x) => (x > 0.9 ? [0.95, -2.2] : [1.2, -1.8]) : (x, z) => (x > 3.1 && z > -3 ? [4.4, -0.6] : [0.95, -0.4]), way ? ['stand', 'talk', 'praise', 'stand', 'arms'] : ['stand', 'reach', 'stand', 'up', 'arms', 'talk', 'reach', 'shade'], { more: (x, z) => (hash(z, x) < 0.1 ? { look: 'child', pose: 'stand' } : {}) }),
    ...standing([[-0.98, 2.1], [-1.05, 2.75], [-1.5, 2.45], [-1.62, 1.7], [-1.95, 3.0], [-1.0, 0.2], [-1.4, -0.4]], [-0.6, 2.4], ['reach', 'stand', 'up'])];
}
const P = (pose, look, x, z, to, o = {}) => ({ pose, look, x, z, to, ...o }), onGround = (l) => l.map((p) => ({ y: ground(p.x, p.z), ...p }));
/** Mother with a small child on her arm: the child is a second figure. */
const withChild = (x, z, to, robe, cloak) => { const a = Math.atan2(to[1] - z, to[0] - x); return [P('hold', 'woman', x, z, to, { robe, cloak, twist: 0 }), P('sit', 'child', x + Math.cos(a) * 0.23 - Math.sin(a) * 0.05, z + Math.sin(a) * 0.23 + Math.cos(a) * 0.05, to, { y: ground(x, z) + 0.88, s: 0.52, robe: '#dccdaa', r: -a - 1.3 })]; };
const inLane = () => {
  const at = (z, o) => lane(z) + o, up = (z, o) => [lane(z - 3) + o * 0.5, z - 3], l = [['hurry', 'plain', 9.6, -0.35, '#c58b3c'], ['hurry', 'man', 8.2, 0.55, '#e6dac2', '#3f5a78'], ['walk', 'woman', 6.4, -0.7, '#a24a34', '#d8b98a'], ['hurry', 'child', 6.7, 0.0, '#7a7c50'], ['walk', 'cloth', 4.2, 0.6, '#8c5736', '#e6dac2'], ['hurry', 'plain', 2.6, -0.2, '#56697a'], ['walk', 'woman', 0.8, 0.5, '#6f828a', '#e6dac2'], ['hurry', 'man', -0.8, -0.6, '#dccdaa', '#8a3440']].map(([pose, look, z, o, robe, cloak]) => P(pose, look, at(z, o), z, up(z, o), { robe, cloak }));
  return onGround([...l, ...withChild(at(3.4, -0.75), 3.4, up(3.4, -0.6), '#3f5a78', '#c8a26a'), P('walk', 'man', 9.3, -2.4, [7, -4.4]), P('hurry', 'plain', 8.6, -3.6, [6.6, -4.7]), P('walk', 'cloth', 8.2, -1.6, [7, -4.4], { hair: '#cfc4b0' }), P('walk', 'woman', 9.1, -1.2, [7, -4.6])]);
};
const atGate = () => [[-0.95, 0.46, 'sideR', 'plain', '#c58b3c'], [-0.95, -0.46, 'sideL', 'man', '#3f5a78', '#c8a26a'], [0.72, 0.46, 'sideR', 'cloth', '#8c5736', '#dccdaa'], [0.72, -0.46, 'sideL', 'plain', '#7a7c50']].map(([x, z, pose, look, robe, cloak]) => P(pose, look, 8.15 + x, -4.7 - z, [0, -4.7 - z], { robe, cloak, twist: 0, nod: 0.1, cell: 0.05, r: PI }));
// on the narrow steps the two in front hold the mat low and the two behind hold it high, so it stays level
const onStairs = () => [[9, -0.83, 'climb', 'man', '#3f5a78', '#c8a26a'], [8, -1.2, 'climb', 'plain', '#c58b3c'], [2, -0.83, 'lift', 'cloth', '#8c5736', '#dccdaa'], [1, -1.2, 'lift2', 'plain', '#7a7c50']].map(([i, z, pose, look, robe, cloak]) => P(pose, look, STAIR.foot - STAIR.run * (i + 0.5) + (pose === 'climb' ? 0.14 : 0), z, [0, z], { y: STAIR.rise * (i + 1) - (pose === 'climb' ? 0.22 : 0), robe, cloak, twist: 0, nod: 0, cell: 0.05, r: PI, s: pose === 'climb' ? undefined : 0.96 }));
// the four on the roof kneel at the corners of the opening
const HANDS = [[2.05, 3.39], [3.0, 3.4], [2.08, 4.16], [2.97, 4.17]], atHole = () => [['rope', 'man', 2.02, 2.89, [2.05, 3.7], '#3f5a78', '#c8a26a'], ['rope2', 'plain', 3.03, 2.9, [3.0, 3.7], '#c58b3c'], ['rope2', 'cloth', 2.08, 4.66, [2.1, 3.8], '#8c5736', '#dccdaa'], ['rope', 'plain', 3.0, 4.67, [2.97, 3.8], '#7a7c50']].map(([pose, look, x, z, to, robe, cloak]) => P(pose, look, x, z, to, { y: TOP, robe, cloak, twist: 0, nod: 0, cell: 0.045 }));
const daily = () => [P('grind', 'woman', MILL[0] - 0.72, MILL[1] + 0.1, MILL, { robe: '#a24a34', cloak: '#e6dac2', twist: 0, cell: 0.055 }), P('sit', 'child', MILL[0] + 0.75, MILL[1] + 0.75, MILL, { robe: '#c58b3c' }), P('hold', 'woman', OVEN[0] + 1.0, OVEN[1] + 0.75, OVEN, { robe: '#6f828a', cloak: '#d8b98a' }), P('bench', 'cloth', -0.98, 0.9, [-4, -1], { robe: '#e6dac2', cloak: '#8c5736', hair: '#cfc4b0', r: -PI + 0.4 }), P('hurry', 'child', -1.7, -2.6, [-3.2, -1.2], { robe: '#8a3440' })];
const fishers = () => onGround([P('sit', 'man', 9.0, 32.1, [9.9, 33], { robe: '#8c5736', cloak: '#dccdaa' }), P('sit', 'plain', 11.1, 32.5, [9.9, 33.1], { robe: '#6f828a' }), P('sit', 'child', 10.5, 31.7, [9.9, 33], { robe: '#c58b3c' }), P('push', 'plain', 5.2, 31.6, [5.0, 33.4], { robe: '#c8a26a' }), P('hold', 'plain', 12.4, 32.6, [12, 28], { robe: '#7a7c50' }), P('reach', 'man', 12.3, 30.0, [12.2, 29.2], { robe: '#dccdaa', cloak: '#3f5a78' }), P('jar', 'woman', 6.2, 27.6, [8, 20], { robe: '#a24a34', cloak: '#e6dac2' }), ...withChild(6.3, 29.4, [9, 33], '#3f5a78', '#d8b98a'), P('stand', 'cloth', -0.4, 32.6, [-3.4, 34], { robe: '#94795a', cloak: '#8a3440' }), P('hurry', 'child', 8.6, 27.4, [8, 20])]);

/** The mat with the man on it. He lies along x, his head towards -x. */
function matGroup(M, shapes, cell) {
  const g = new T.Group(), b = new Batch(); b.add(sheet(16, 8, (u, v) => [(u - 0.5) * MAT.l, 0.05 + 0.035 * Math.pow(Math.abs(v * 2 - 1), 3) + 0.012 * Math.sin(u * 9) * Math.sin(v * 6), (v - 0.5) * MAT.w, u * 1.8, v * 0.7]), M.linen); b.add(sheet(16, 8, (u, v) => [(u - 0.5) * (MAT.l + 0.06), 0.01 + 0.035 * Math.pow(Math.abs(v * 2 - 1), 3) - 0.03 * Math.cos((u - 0.5) * PI) * Math.cos((v - 0.5) * PI), (v - 0.5) * (MAT.w + 0.06), u * 1.7, v * 0.6]), M.weave);
  for (const s of [1, -1]) b.add(spar([[-MAT.l / 2 - 0.05, 0.05, s * 0.32], [MAT.l / 2 + 0.05, 0.05, s * 0.32]], () => 0.02, 4, 6), M.wood); b.add(softBox(0.24, 0.09, 0.36, 0.04, 2), M.linen, { p: [-0.7, 0.13, 0] }, 1.4); b.build(g);
  folk(g, M, [{ pose: 'lie', look: 'plain', hair: '#4a3324', x: 0.87, y: 0.055, z: 0, r: 0, robe: '#c4ae86', cloak: '#a86658', twist: 0, nod: 0, s: 0.98 }], cell * 0.6, shapes); return g;
}
/** The rolled mat on the shoulder of the man who goes out. */
const rolled = (M) => { const b = new Batch(), g = new T.Group(); b.add(new T.CylinderGeometry(0.115, 0.115, 0.64, 14).rotateZ(PI / 2), M.weave, { p: [0.02, 1.58, -0.2], r: [0, 0.35, 0.1] }, 1.4); b.build(g); return g; };

// ---------------------------------------------------------------- light in the dust
const SHAFT = /* glsl */ `
uniform vec2 uSlope; uniform float uMatY;
// how much sun reaches the point q (x, height, z) through the opening; the mat throws its shadow downwards
float sunAt(vec3 q){ vec2 p = q.xz + uSlope * (2.75 - q.y), a = smoothstep(vec2(${HOLE.x0}, ${HOLE.z0}) - .05, vec2(${HOLE.x0}, ${HOLE.z0}) + .07, p) * (1. - smoothstep(vec2(${HOLE.x1}, ${HOLE.z1}) - .07, vec2(${HOLE.x1}, ${HOLE.z1}) + .05, p)); float k = a.x * a.y;
  if (q.y < uMatY) { vec2 m = q.xz + uSlope * (uMatY - q.y), b = smoothstep(vec2(2.0, 3.475) - .05, vec2(2.0, 3.475) + .05, m) * (1. - smoothstep(vec2(3.8, 4.075) - .05, vec2(3.8, 4.075) + .05, m)); k *= 1. - b.x * b.y; }
  return k; }`;
/** The shaft of light under the opening: a box round it; the length of the sunlit way is added up along each line of sight. */
function shaft(U) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.FrontSide, uniforms: U, vertexShader: 'uniform vec2 uSlope; varying vec3 vP; void main(){ vec3 p = position; p.xz -= uSlope * (2.75 - p.y); vP = p; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform vec3 uSunCol; uniform float uTime, uShaft; ${SHAFT}
      void main(){ vec3 d = normalize(vP - cameraPosition); vec2 o = vP.xz + uSlope * (2.75 - vP.y), dd = d.xz - uSlope * d.y; vec3 lo = vec3(${HOLE.x0 - 0.06}, .0, ${HOLE.z0 - 0.06}), hi = vec3(${HOLE.x1 + 0.06}, 2.86, ${HOLE.z1 + 0.06}), p = vec3(o.x, vP.y, o.y), v = vec3(dd.x, d.y, dd.y); v += (1. - step(1e-5, abs(v))) * 1e-5;
        vec3 q = max((lo - p) / v, (hi - p) / v); float len = max(min(q.x, min(q.y, q.z)), 0.), s = 0.;
        for (int i = 0; i < 7; i++) { vec3 w = vP + d * len * (float(i) + .5) / 7.; float n = texture2D(uNoise, w.xz * .21 + vec2(w.y * .13, -w.y * .17) + uTime * .006).r * .65 + texture2D(uNoise, w.zy * .43 - uTime * .011).g * .35; s += sunAt(w) * smoothstep(.22, .72, n) * (.55 + .45 * smoothstep(0., 2.6, w.y)); }
        gl_FragColor = vec4(uSunCol * s / 7. * len * uShaft, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const o = new T.Mesh(new T.BoxGeometry(HOLE.x1 - HOLE.x0 + 0.12, 2.84, HOLE.z1 - HOLE.z0 + 0.12).translate(2.9, 1.43, 3.775), m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
/** Grains of dust that shine where the sun meets them, and crumbs that still fall. Points, not a mesh. */
function dust(n, U, rnd) {
  const pos = [], seed = []; for (let i = 0; i < n; i++) { pos.push(rnd.range(HOLE.x0, HOLE.x1), rnd.range(0.02, 2.95), rnd.range(HOLE.z0, HOLE.z1)); seed.push(rnd.next()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new T.Float32BufferAttribute(seed, 1));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...U, uPx: { value: 400 } }, vertexShader: `attribute float aSeed; uniform float uTime, uPx, uShaft; varying float vA; ${SHAFT}
      void main(){ vec3 p = position; float a = aSeed * 6.283; p.xz -= uSlope * (2.75 - p.y); p += vec3(sin(uTime * .19 + a), .6 * sin(uTime * .13 + a * 3.), cos(uTime * .16 + a * 2.)) * .16; if (aSeed > .93) p.y = mod(position.y - uTime * (.5 + aSeed), 2.8); vec4 c = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * c; float px = .0062 * uPx * projectionMatrix[1][1] * (.4 + fract(aSeed * 7.) * .9) / max(-c.z, .2); gl_PointSize = clamp(px, 1.5, 14.);
        vA = sunAt(p) * (.35 + .65 * fract(aSeed * 13.)) * min(px / 1.5, 1.) * smoothstep(.3, .9, -c.z) * step(.001, uShaft); }`,
    fragmentShader: 'uniform vec3 uSunCol; varying float vA; void main(){ float d = max(0., 1. - 2. * length(gl_PointCoord - .5)); gl_FragColor = vec4(uSunCol * d * d * vA * .5, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 7; return o;
}
/** Soft dark round patches under feet and jars. list: [x, y, z, radius, strength]. */
function blobs(root, list) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vUv; varying float vK; void main(){ vUv = uv * 2. - 1.; vK = instanceMatrix[1][1]; vec4 p = instanceMatrix * vec4(position.x, 0., position.z, 1.); gl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: 'varying vec2 vUv; varying float vK; void main(){ float r = clamp(1. - length(vUv), 0., 1.); gl_FragColor = vec4(.03, .02, .015, smoothstep(0., .9, r) * vK); }' });
  const o = instances(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), m, list.map(([x, y, z, r, k]) => ({ p: [x, y + 0.03, z], s: [r, k, r] })), { cast: false, receive: false }); o.renderOrder = 1; root.add(o);
}

// ---------------------------------------------------------------- the scene
export async function mountCapernaum(canvas, options = {}) {
  const { reducedMotion = false, onReady, onArrive, onQuality, onError, onDial } = options;
  const auto = !['high', 'low'].includes(options.quality), own = new Owner(); let tier = auto ? guessQuality() : options.quality, dead = false, paused = false, away = false, raf = 0, renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: tier === 'low', powerPreference: 'high-performance' }); } catch (e) { onError?.(e); throw e; }
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false;

  const fine = tier === 'high', scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 2600), clock = { value: 0 }, u = (value) => ({ value }), col = () => u(V(0, 0, 0));
  await breathe(); const baker = new Baker(renderer, own), noise = baker.texture(512, 'void main(){ gl_FragColor = vec4(fbm(vUv, 5., 6), fbm(vUv + .3, 9., 5), cells(vUv, 9.).x, 1.); }');
  const U = { uTime: clock, uNoise: u(noise), uSunDir: u(V(0, 1, 0)), uSunCol: col(), uZen: col(), uMid: col(), uLow: col(), uGlow: col(), uIn: u(1), uOpenK: u(0), uSkyIn: col(), uPatchP: col(), uPatchC: col(), uMatP: col(), uMatC: col(), uDoorC: col(), uLampC: u(V(0.05, 0.026, 0.009)), uSlope: u(new T.Vector2()), uMatY: u(-1), uShaft: u(0) }, lay = u(V(9, 9, 9));
  const M = await makeMaterials(baker, tier, own, U), shapes = {}, cell = fine ? 0.074 : 0.09;

  // sky, and the light it gives
  const domeMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...U, uCloud: u(1) }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform vec3 uSunCol; uniform float uTime, uCloud; ${SKY}
    void main(){ vec3 d = normalize(vP), c = skyAt(d); float a = max(dot(d, uSunDir), 0.), low = smoothstep(.0, .3, .3 - min(uSunDir.y, .3)); vec2 q = d.xz / (max(d.y, 0.) + .16); float w = texture2D(uNoise, q * vec2(.07, .19) + uTime * .0003).r * .6 + texture2D(uNoise, q * vec2(.21, .55) + .3).g * .4;
      float ci = smoothstep(.45, .72, w) * smoothstep(.015, .16, d.y) * (1. - smoothstep(.4, .95, d.y)) * uCloud; vec3 lit = mix(vec3(.92, .94, .96), mix(vec3(.55, .38, .42), vec3(1.25, .7, .4), smoothstep(0., .9, dot(d, uSunDir) * .5 + .5)), low); c = mix(c, lit, ci * .55); c += uSunCol * 1.6 * smoothstep(.9994, .9998, a);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }), dome = new T.Mesh(new T.SphereGeometry(2000, 40, 24), domeMat); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  const envs = {}, envFor = (name) => (envs[name === 'inside' || name === 'noon' ? 'high' : name] ??= (() => { // sky above, sunlit earth and dark walls below
    const H = HOURS[name === 'inside' || name === 'noon' ? 'high' : name], s = new T.Scene(), v = (a) => u(V(...a)); s.add(new T.Mesh(new T.SphereGeometry(20, 32, 20), new T.ShaderMaterial({ side: T.BackSide, uniforms: { uSunDir: v(H.sun), uZen: v(H.zen), uMid: v(H.mid), uLow: v(H.low), uGlow: v(H.glow), uCol: v(H.col), uK: u(H.I * (0.12 + 0.6 * H.sun[1])) }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform vec3 uCol; uniform float uK; ${SKY} void main(){ vec3 d = normalize(vP), c = skyAt(d) * 1.2; vec3 e = vec3(.40, .29, .19) * (uCol * uK * .3 + uMid * .3); c = mix(c, e, smoothstep(.0, .08, -d.y)); gl_FragColor = vec4(c, 1.); }` })));
    const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); own.add(rt); s.children[0].geometry.dispose(); s.children[0].material.dispose(); return rt.texture; })());
  const sun = new T.DirectionalLight(0xffffff, 4); sun.castShadow = true; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.025; sun.shadow.autoUpdate = false; scene.add(sun, sun.target);

  // what is always there
  await breathe(); const root = new T.Group(), rnd = random(11), afar = new T.Group(), built = new T.Group(); await breathe(); scene.add(root); await breathe(); root.add(afar, built); await breathe(); hills(afar, M); await breathe(); afar.add(lake(U)); await breathe(); const { rects, laneStones } = await village(afar, M, rnd); await breathe(); floors(afar, M, rects);
  await breathe(); palms(afar, M, [[-6.4, 28, 8.5, 0.9], [-8.2, 29.6, 6.8, -0.8], [15.4, 27.6, 7.6, 1.1], [21, 26.6, 9, -0.6], [-19, 27, 8, 0.7], [-12.4, 9.2, 7.2, 0.5], [18.4, -3, 7.5, -0.6], [29, 29.5, 8, 0.8]], rnd); await breathe(); for (const [x, z, h, q] of [[-3.2, -8.8, 4.4, 1], [13.6, 26.4, 4.2, 2], [-13, 25.6, 4.6, 3], [22.6, 9, 4.6, 4], [-18.2, -9, 5, 5], [2.4, 25.4, 3.6, 6], [31, 23, 4.8, 7]]) tree(afar, M, [x, ground(x, z), z], h, q, rnd);
  await breathe(); const stone = await house(built, M, rnd, clock); await breathe(); stones(built, M, stone.out);

  const casters = []; afar.traverse((o) => { if (o.castShadow) casters.push(o); });

  // parts that only some stops need: made when they are first needed
  const part = {}, makers = {}, group = (name, make) => { makers[name] = () => { const g = (part[name] = new T.Group()); root.add(g); make(g, random(name.length * 31 + name.charCodeAt(0))); return g; }; }, need = (name) => part[name] ?? makers[name]();
  const crowd = (g, list, o) => { folk(g, M, list, o?.cell ?? cell, shapes); blobs(g, list.filter((p) => p.y === undefined || p.y < 0.4).map((p) => [p.x, p.y ?? 0, p.z, 0.42 * (p.look === 'child' ? 0.6 : 1), 0.55])); };
  group('shore', (g, r) => { shoreThings(g, M, r); crowd(g, fishers(), { cell: fine ? 0.06 : 0.075 }); g.add(plumes([{ p: [-7, 3, 12], w: 4, h: 13, seed: 0.2 }, { p: [16, 3, 4], w: 4, h: 15, seed: 0.7 }, { p: [-18, 3, 2], w: 4, h: 14, seed: 0.45 }], clock, noise, { color: '#a79c98', night: { value: 0 }, from: 0.05, to: 0.28, lean: -0.3, alpha: 0.34 })); });
  group('laneWalls', (g) => stones(g, M, laneStones)); group('lane', (g) => crowd(g, inLane(), { cell: fine ? 0.055 : 0.07 }));
  group('yard', (g, r) => { yardThings(g, M, r, clock, noise); blobs(g, [[...[OVEN[0], 0, OVEN[1]], 0.75, 0.7], [MILL[0], 0, MILL[1], 0.6, 0.6], [2, 0, -5.35, 0.4, 0.6], [1.62, 0, -5.3, 0.35, 0.6], [-4.3, 0, -3.2, 0.4, 0.6]]); });
  group('daily', (g) => { crowd(g, daily(), { cell: fine ? 0.055 : 0.07 }); const at = (l) => l.map(([x, z, r, s, c]) => ({ p: [x, 0.01, z], r: [0, r, 0], s, c })); g.add(instances(goat(), M.beast, at([[-2.6, -0.6, 0.5, 1, '#5d4736'], [-3.3, 0.2, 2.4, 0.92, '#c9b79a'], [-2.2, 0.6, -2.3, 0.62, '#8a6a4c']])), instances(hen(), M.beast, at([[0.6, -3.4, 0.4, 1, '#a8643a'], [1.1, -3.9, 2.9, 0.95, '#d9c7a4'], [-0.2, -2.9, 4.2, 0.9, '#5a3a2a'], [2.3, -2.9, 1.8, 1, '#b98552']]))); });
  group('packed', (g) => crowd(g, inYard(false))); group('few', (g) => crowd(g, inYard(false).filter((p) => Math.hypot(p.x - 0.95, p.z + 0.6) < 1.7 || (Math.abs(p.x - 4.4) < 0.9 && p.z > -2.5)))); group('parted', (g) => crowd(g, inYard(true))); group('crowd', (g) => crowd(g, inRoom(false))); group('sill', (g) => crowd(g, inRoom(false).filter((p) => p.z < 2.1 && p.x < 3.2))); group('path', (g) => crowd(g, inRoom(true)));
  group('gate', (g) => { crowd(g, atGate()); const m = matGroup(M, shapes, fine ? 0.045 : 0.06); m.position.set(8.05, 0.86, -4.7); g.add(m); const d = instances(donkey(), M.beast, [{ p: [8.7, 0, -1.5], r: [0, 2.6, 0], c: '#8d8177' }]); g.add(d); });
  group('climb', (g) => { crowd(g, onStairs()); const m = matGroup(M, shapes, fine ? 0.045 : 0.06); m.position.set(4.62, 2.54, -1.02); m.rotation.z = -0.02; g.add(m); });
  group('layers', (g, r) => roofLayers(g, M, r, lay)); group('top', (g, r) => roofThings(g, M, r)); group('open', (g, r) => roofOpen(g, M, r)); group('bearers', (g) => crowd(g, atHole()));
  const ropes = {}, matAt = new T.Matrix4(); group('mat', (g) => { ropes.mat = matGroup(M, shapes, fine ? 0.042 : 0.06); ropes.line = rods(HANDS.map(() => [[0, 0, 0], [1, 0, 0], 0.014]), M.pole); g.add(ropes.mat, ropes.line); });
  group('inner', (g) => { stones(g, M, stone.inn); roomThings(g, M, clock, noise); }); group('walker', (g) => { const w = [0.6, -1.3]; folk(g, M, [P('roll', 'man', w[0], w[1], [1.0, -6], { robe: '#c4ae86', cloak: '#a86658', hair: '#4a3324', twist: 0, nod: 0, cell: 0.05, s: 0.93 })], cell, shapes); const m = rolled(M); m.scale.setScalar(0.93); m.position.set(w[0], 0, w[1]); m.rotation.y = -Math.atan2(-6 - w[1], 1.0 - w[0]); g.add(m); });
  const beamO = shaft(U), dustO = dust(fine ? 900 : 420, U, rnd); root.add(beamO, dustO);

  // ---- state
  const walk = new Walk(STATIONS), look = dragLook(canvas, own); if (reducedMotion) clock.value = 20;
  const inset = { left: 0, bottom: 0 }, view = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 }, LAST = STATIONS.length - 1, now = { sun: V(0, 1, 0), col: V(1, 1, 1), I: 1, env: 1, exp: 1 };
  let W = 1, H = 1, station = -1, s = 0, from = 0, to = 0, t = 1, dur = 1, aerial = false, arrive = null, bloom = null, shadowDirty = 4, frames = 0, last = 0, sharp = 1, fade = 0, cutTo = null, tock = 0, topOn = false;
  const euler = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), m1 = new T.Matrix4(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), up = V(0, 1, 0), old = V(0, 0, 0), oldBox = [];
  // the visitor's own hand: at the roof the layers, at the opening and in the room the height of the mat
  const DIAL = { roof: [1, 0.56], opening: [0.1, 0.58], room: [0.36, 0.7] }, dial = { now: 1, to: 1, on: null };

  let ready = false;
  /** Another quality needs other shaders. The last picture stays until they are there. */
  async function change(q) {
    ready = false; tier = q; await prepare3d(renderer, scene, cam, TIERS[q].bloom ? bloom : null); if (dead) return;
    applyTier(); ready = true; start();
  }
  function applyTier() {
    const c = TIERS[tier]; renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, c.pixels) * sharp);
    if (sun.shadow.mapSize.x !== c.shadow) { sun.shadow.mapSize.set(c.shadow, c.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; } shadowDirty = 4;
    const canBloom = c.bloom && renderer.extensions.has('EXT_color_buffer_float'); if (canBloom && !bloom) bloom = new Bloom(renderer, { strength: 0.2, threshold: 1.15 }); if (!canBloom && bloom) { bloom.dispose(); bloom = null; } size();
  }
  function size() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setSize(W, H, false); const p = renderer.getPixelRatio(); bloom?.setSize(Math.round(W * p), Math.round(H * p)); scene.traverse((o) => { if (o.material?.uniforms?.uPx) o.material.uniforms.uPx.value = H * p; }); }
  const head = () => (aerial ? 0 : Math.min(56, H * 0.08)), free = () => ({ w: Math.max(80, W - inset.left), h: Math.max(80, H - inset.bottom - head()) });
  /** Sets the lens so the free part of the screen shows `half` (tangent), with the subject in its middle. */
  function lensTo(half) {
    const f = free(), full = half * (H / f.h), lift = (inset.bottom - head()) / 2; cam.aspect = W / H; cam.fov = (Math.atan(Math.min(full, 2.6)) * 360) / PI;
    if (inset.left || lift) cam.setViewOffset(W, H, -inset.left / 2, lift, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix();
  }
  const at = (i) => (i < 0 ? OPENING : STATIONS[i]), walks = (a, b) => Math.abs(a - b) === 1 && Math.min(a, b) >= 0 && !!STATIONS[Math.min(a, b)].walk;
  /** Shows the parts of the stops a and b (the same one while standing). */
  function setParts(a, b) {
    const on = new Set([...at(a).show.split(' '), ...at(b).show.split(' ')]); if (aerial) { on.clear(); for (const n of ['yard', 'layers', 'inner', 'shore']) on.add(n); } if (!on.has('open')) on.add('layers'); if (on.has('lane')) on.add('laneWalls'); if (on.has('gate')) on.delete('laneWalls');
    for (const n of on) if (n) need(n); for (const [n, g] of Object.entries(part)) g.visible = on.has(n); topOn = on.has('top'); shadowDirty = 4;
    const wide = aerial || [a, b].some((i) => i < 3 || i === 6); for (const o of casters) o.castShadow = wide; // inside the walls of the yard the shadows of the village are not seen
  }
  function setDial(i) { const name = NAMES[i], d = DIAL[name]; dial.on = d ? name : null; if (d) { dial.now = reducedMotion ? d[1] : d[0]; dial.to = d[1]; dial.slow = true; onDial?.(d[1]); } }
  function turnDial(dt) {
    if (dial.on && dial.now !== dial.to) { const k = dial.slow ? dt * 0.13 : dt * 1.6, d = dial.to - dial.now; dial.now = Math.abs(d) <= k ? dial.to : dial.now + Math.sign(d) * k; shadowDirty = Math.max(shadowDirty, 1); }
    const b = aerial ? 0 : dial.on === 'roof' ? dial.now : 1, c = -3.4 + 15 * b; lay.value.set(c - 2.7, c - 1.35, c); if (part.top) part.top.visible = topOn && (dial.on !== 'roof' || c - 2.7 > 0.9);
  }
  /** Height of the mat, the four ropes, and what the sun does to the floor and to the mat. */
  function lower() {
    const S = now.sun, open = !!part.open?.visible, matOn = !!part.mat?.visible, d = matOn ? dial.now : 1, y = matOn ? mix(TOP + 0.3, 0.02, d) : -1, a = reducedMotion ? 0 : Math.sin(clock.value * 0.9) * 0.012 * Math.sin(PI * clamp(d)), sx = S.x / S.y, sz = S.z / S.y;
    if (matOn) { ropes.mat.position.set(2.9 + a * 2, y, 3.775 + a); ropes.mat.rotation.set(a, PI + a * 0.8, a * 0.7); HANDS.forEach(([hx, hz], i) => { const ex = 2.9 + a * 2 + (hx < 2.9 ? -0.88 : 0.88), ez = 3.775 + a + (hz < 3.775 ? -0.32 : 0.32); ropes.line.setMatrixAt(i, between([hx, TOP + 0.4, hz], [ex, y + 0.05, ez], 0.014, 0.014, matAt)); }); ropes.line.instanceMatrix.needsUpdate = true; }
    U.uSlope.value.set(sx, sz); U.uMatY.value = y; U.uOpenK.value = open ? (dial.on === 'opening' ? 2.2 : 1) : dial.on === 'roof' ? 12 : 0; const over = (a0, a1, b0, b1) => Math.max(0, Math.min(a1, b1) - Math.max(a0, b0)), q = Math.max(0, TOP - y), hit = matOn && y < TOP ? (over(HOLE.x0 - sx * q, HOLE.x1 - sx * q, 2.0, 3.8) * over(HOLE.z0 - sz * q, HOLE.z1 - sz * q, 3.475, 4.075)) / 1.7 : 0, k = open ? now.I * S.y * 0.36 : 0;
    U.uPatchP.value.set(2.9 - sx * 2.75, 0.05, 3.775 - sz * 2.75); U.uPatchC.value.set(now.col.x * 0.95, now.col.y * 0.72, now.col.z * 0.52).multiplyScalar(k * (1 - hit) * (dial.on === 'opening' ? 1.5 : 0.62)); U.uMatP.value.set(2.9, y + 0.15, 3.775); U.uMatC.value.set(now.col.x, now.col.y * 0.92, now.col.z * 0.8).multiplyScalar(k * hit * (dial.on === 'opening' ? 0.25 : 0.6));
  }
  const hourName = (i) => (aerial ? 'high' : at(i).hour);
  function hour() {
    const i = Math.min(LAST - 1, Math.floor(Math.max(s, 0))), f = s - i, a = station < 0 ? -1 : i, b = station < 0 ? -1 : f > 0 ? i + 1 : i, A = HOURS[hourName(a)], B = HOURS[hourName(b)], k = f <= 0 || station < 0 ? 0 : f >= 1 ? 1 : smooth(0.1, 0.9, f), L = (p, q) => mix(p, q, k), set = (o, p, q) => o.set(L(p[0], q[0]), L(p[1], q[1]), L(p[2], q[2]));
    set(now.sun, A.sun, B.sun).normalize(); set(now.col, A.col, B.col); for (const [n, p] of [['uZen', 'zen'], ['uMid', 'mid'], ['uLow', 'low'], ['uGlow', 'glow']]) set(U[n].value, A[p], B[p]); for (const p of ['I', 'env', 'exp']) now[p] = L(A[p], B[p]); U.uSunDir.value.copy(now.sun); U.uSunCol.value.copy(now.col);
    const e = envFor(hourName(k > 0.5 ? b : a)); if (scene.environment !== e) scene.environment = e; scene.environmentIntensity = now.env; sun.intensity = now.I; sun.color.setRGB(now.col.x, now.col.y, now.col.z); renderer.toneMappingExposure = now.exp * (1 - fade);
    U.uSkyIn.value.set(0.5, 0.62, 0.78); U.uDoorC.value.set(0.36, 0.3, 0.23); U.uIn.value = aerial ? 0 : 1; const inn = !!part.open?.visible && !aerial; U.uShaft.value = inn ? (bloom ? 0.085 : 0.05) : 0; /* without bloom the light is added after the tone curve and looks brighter */ beamO.visible = dustO.visible = inn;
  }
  function pose(dt) {
    const f = free(), ratio = f.w / f.h;
    if (aerial) { const tall = ratio < 1, half = 0.42, cx = tall ? 3.4 : 2.4, cz = 15, d = tall ? Math.max(25 / half, 12 / half / ratio) : Math.max(24 / half, 13 / half / ratio); view.pos.set(cx, d * 0.93, cz + d * 0.36); v1.set(cx, 0, cz); view.quat.setFromRotationMatrix(m1.lookAt(view.pos, v1, up.set(0, 1, 0))); view.half = half; } else if (station < 0) {
      const a = reducedMotion ? 0 : clock.value * 0.02, o = OPENING; v1.set(o.pos[0] - 9 * Math.sin(a), o.pos[1] + 0.8 * Math.sin(a * 0.7), o.pos[2] - 2 * Math.sin(a)); view.pos.copy(v1); v2.set(...o.look); view.quat.setFromRotationMatrix(m1.lookAt(v1, v2, up.set(0, 1, 0))); view.half = lens({ pos: v1, look: v2, fit: ratio < 1 ? [15, 17] : o.fit }, ratio);
    } else {
      walk.at(s, ratio, view); const low = dial.on === 'room' ? smooth(0.7, 1, dial.now) : 0;
      if (low > 0) { v1.set(...DOWN.pos); v2.set(...DOWN.look); view.quat.slerp(q1.setFromRotationMatrix(m1.lookAt(v1, v2, up.set(0, 1, 0))), low); view.half = mix(view.half, lens({ pos: v1, look: v2, fit: DOWN.fit }, ratio), low); view.pos.lerp(v1, low); }
      if (!reducedMotion) { const k = t < 1 ? Math.sin(PI * t) : 0; view.pos.y += Math.sin(clock.value * 0.9) * 0.006 + Math.abs(Math.sin(clock.value * 4.2)) * 0.018 * k; } }
    look.scale = clamp(view.half * 1.5, 0.35, 1); look.step(dt); cam.position.copy(view.pos); cam.quaternion.copy(view.quat);
    if (Math.abs(look.yaw) + Math.abs(look.pitch) > 1e-4) { if (aerial) { q1.setFromAxisAngle(v1.set(1, 0, 0), look.pitch * 0.35); cam.quaternion.multiply(q1); q1.setFromAxisAngle(v1.set(0, 1, 0), look.yaw * 0.35); cam.quaternion.multiply(q1); } else { euler.setFromQuaternion(view.quat); euler.y += look.yaw; euler.x = clamp(euler.x + look.pitch, -1.35, 1.35); euler.z = 0; cam.quaternion.setFromEuler(euler); } }
    lensTo(view.half); cam.updateMatrixWorld();
  }
  /** The shadow map covers only what the stop shows, so its edges are sharp. */
  function shadowBox() {
    const a = aerial ? [2, 0, 6, 30] : at(station < 0 ? -1 : Math.floor(s)).sh, b = aerial || station < 0 ? a : at(Math.ceil(s)).sh, k = station < 0 ? 0 : s - Math.floor(s), c = sun.shadow.camera, box = a.map((v, i) => (i === 3 && k > 0 && k < 1 ? Math.max(v, b[i]) : mix(v, b[i], k)));
    if (box.some((v, i) => Math.abs(v - (oldBox[i] ?? 1e9)) > 0.05) || old.distanceToSquared(now.sun) > 1e-7) { if (t === 1 || ++tock % 3 === 0) { box.forEach((v, i) => { oldBox[i] = v; }); old.copy(now.sun); sun.target.position.set(box[0], box[1], box[2]); sun.position.copy(now.sun).multiplyScalar(60).add(sun.target.position); Object.assign(c, { left: -box[3], right: box[3], top: box[3], bottom: -box[3], near: 5, far: 130 }); c.updateProjectionMatrix(); shadowDirty = Math.max(shadowDirty, 1); } }
  }
  function draw(dt) {
    renderer.info.reset();
    if (cutTo !== null) { fade = Math.min(1, fade + dt / 0.35); if (fade === 1) { const i = cutTo; cutTo = null; place(i); const f = arrive; arrive = null; f?.(); } } else if (fade > 0) fade = Math.max(0, fade - dt / 0.45);
    if (t < 1) { t = Math.min(1, t + dt / dur); s = from + (to - from) * (t * t * t * (t * (t * 6 - 15) + 10)); if (t === 1) { s = to; setParts(to, to); const f = arrive; arrive = null; f?.(); } }
    turnDial(dt); hour(); lower(); pose(dt); shadowBox(); sun.shadow.needsUpdate = shadowDirty > 0; if (shadowDirty > 0) shadowDirty--; if (!ready) return; // before the shaders are there: only light and lens are set
    if (bloom) bloom.render(scene, cam); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  }
  /** Stands at stop i at once. */
  function place(i) { station = i; look.yaw = look.pitch = 0; look.reset(); s = from = to = Math.max(i, 0); t = 1; setParts(i, i); setDial(i); }
  // A slow device first drops to the low tier, then draws fewer pixels, down to half.
  const ease = () => { if (!auto) return; if (tier === 'high') api.setQuality('low'); else if (sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.25); applyTier(); } }; let watch = frameWatch(42, ease);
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
      if (!walks(i, station)) { if (t < 1) { t = 1; } cutTo = i; return new Promise((done) => { arrive = () => { onArrive?.(i); done(); }; }); } // the crowd has changed: the screen darkens for a moment
      const a = station; station = i; look.reset(); from = s; to = i; dur = clamp(walk.length(Math.min(a, i)) / 2.9, 2.6, 8); t = 0; setParts(a, i); dial.on = null; return new Promise((done) => { arrive = () => { if (t === 1) { setDial(i); onArrive?.(i); } done(); }; });
    },
    setAerial(on) { if (!!on === aerial) return; settle(); aerial = !!on; setParts(station, station); look.reset(); look.yaw = look.pitch = 0; },
    project(name) { const p = PLACES[name]; if (!p) return { x: 0, y: 0, visible: false }; v1.set(...p).project(cam); const x = (v1.x * 0.5 + 0.5) * W, y = (0.5 - v1.y * 0.5) * H; return { x, y, visible: v1.z < 1 && x >= 0 && x <= W && y >= 0 && y <= H }; },
    /** 0..1. At the stop `roof` the layers are laid one after the other, at `opening` and `room` the mat comes down. */
    setDial(x) { if (!dial.on) return; dial.to = clamp(x); dial.slow = false; if (reducedMotion) dial.now = dial.to; shadowDirty = 2; }, get dial() { return dial.on ? dial.to : null; },
    setInset({ left = 0, bottom = 0 } = {}) { inset.left = left; inset.bottom = bottom; }, setTime() { /* each stop has its own hour */ },
    setQuality(q) { if (!TIERS[q] || q === tier) return; change(q).then(() => { watch = frameWatch(42, ease); onQuality?.(tier); }); }, pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, resume() { paused = false; start(); },
    dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); settle(); own.freeScene(scene); bloom?.dispose(); renderer.dispose(); },
    debug: { info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality: tier, sharp, s, station }), scene, cam, part, STATIONS, U, walk, step: (dt) => { if (!reducedMotion) clock.value += dt; draw(dt); } },
  };
  for (const p of fishers()) { await breathe(); folk(new T.Group(), M, [p], fine ? 0.06 : 0.075, shapes); } // fills `shapes`, one figure at a time
  for (const n of ['shore', 'layers', 'laneWalls']) { await breathe(); need(n); }
  await breathe(); setParts(-1, -1); applyTier(); draw(0); await prepare3d(renderer, scene, cam, bloom); ready = true; start(); onQuality?.(tier); return api;
}

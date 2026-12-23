// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in temple.d.ts.
// Solomon's temple (1 Kings 5-8, 2 Chronicles 2-7) as a walk with ten stops. 1 unit = 1 metre, 1 cubit = 0.45 m.
// East = +x (the door), south = +z. Someone who walks in has the south on the left. The front of the porch is at x = 0.
// The page's words say what the text gives and what this model adds. Texts, names and buttons belong to the page.
import * as T from 'three';
import {
  Baker, Batch, Bloom, NOISE, Owner, Walk, breathe, canvasTexture, clamp, cloth, dragLook, flames, frameWatch, guessQuality, halos, instances, lathe,
  lens, matrix, mix, motes, patch, person, plumes, puffAtlas, puffs, random, reliefSurface, sculpt, sculptInParts, sdf, smooth, softBox, tube, prepare3d, weave, worldUV,
} from './kit.js';

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
const TIERS = {
  high: { pixels: 2, shadow: 2048, tex: 1024, relief: 1024, bloom: true },
  low: { pixels: 1.5, shadow: 1024, tex: 512, relief: 512, bloom: false },
};

// ---------------------------------------------------------------- plan of the house, in metres (inside measures: 1 Kings 6:2-3, 16-20)
const NAVE = [-24, -6], INNER = [-33.6, -24.6], ZI = 4.5, ZO = 5.85, TOP = 13.5, ROOM = 9; // main room 18 x 9 x 13.5, inner room 9 x 9 x 9
const WEST = -35, WING = 9.95, WINGTOP = 7.2; // back wall; outer face and height of the side rooms
const DOOR = { w: 2.25, h: 5.7, x: -5 }, INDOOR = { w: 1.8, h: 4.5, x: -23.98 }; // openings of 5 and 4 cubits, the Chinese reading of 6:31-33
const LAMP = { x0: -13.2, dx: 1.75, y: 2.32, z: 2.75 }; // five lampstands on the right, five on the left (7:49)
const WINDOWS = [-9, -12, -15, -18, -21], WIN = { w: 0.95, y0: 8.4, y1: 11.2 };
const COURT = { x0: -46, x1: 52, z: 25 }, GATE = 4;
const ALTAR = [28, 0], SEA = [12, 11], STANDS = [-3, -8.8, -14.6, -21.2, -27], STANDZ = 12.4, INCENSE = [-21.6, 0], TABLE = [-19.3, -1.75], ARK = [-31.4, 0], CHERUB = -31.5;

// ---------------------------------------------------------------- the hour. Each stop has its own light.
const lin = (h, k = 1) => new T.Color(h).toArray().map((v) => v * k);
const HOURS = {
  dawn: { sun: [0.9, 0.17, 0.37], col: lin('#ffb27c'), I: 3.6, zen: [0.022, 0.05, 0.15], mid: [0.10, 0.17, 0.34], low: [0.30, 0.33, 0.46], glow: [1.0, 0.5, 0.24], env: 0.78, exp: 1.12, star: 0 },
  morning: { sun: [0.68, 0.45, 0.56], col: lin('#ffdcb0'), I: 4.3, zen: [0.045, 0.115, 0.31], mid: [0.15, 0.27, 0.47], low: [0.55, 0.55, 0.54], glow: [0.9, 0.62, 0.34], env: 0.85, exp: 0.86, star: 0 },
  noon: { sun: [0.5, 0.72, 0.5], col: lin('#fff0da'), I: 4.8, zen: [0.055, 0.135, 0.36], mid: [0.18, 0.33, 0.58], low: [0.62, 0.70, 0.76], glow: [0.6, 0.55, 0.45], env: 0.9, exp: 0.8, star: 0 },
  inside: { sun: [0.05, 0.6, 0.8], col: lin('#ffe6c0'), I: 5.5, zen: [0.055, 0.135, 0.36], mid: [0.18, 0.33, 0.58], low: [0.62, 0.70, 0.76], glow: [0.6, 0.55, 0.45], env: 0.9, exp: 1.12, star: 0 },
  evening: { sun: [-0.8, 0.2, 0.52], col: lin('#ff9c58'), I: 3.4, zen: [0.055, 0.06, 0.19], mid: [0.29, 0.17, 0.29], low: [0.85, 0.40, 0.25], glow: [1.0, 0.42, 0.14], env: 0.85, exp: 1.0, star: 0 },
};
for (const h of Object.values(HOURS)) { const l = Math.hypot(...h.sun); h.sun = h.sun.map((v) => v / l); }

// Where the visitor stands, what they look at, how large the subject is (half width, half height), and the hour.
const STATIONS = [
  { hour: 'dawn', pos: [41, 2.7, 21.2], look: [3.4, 5.3, 2.6], fit: [13.6, 8.4], via: [[43, 2.4, 15]] },
  { hour: 'morning', pos: [40.6, 2.2, 9.6], look: [27.6, 3.5, 0.4], fit: [7.4, 5.3], via: [[38, 2.2, 14.5], [30, 2.8, 17.4], [24, 3.8, 17]] },
  { hour: 'noon', pos: [18.4, 4.9, 14.6], look: [11.9, 1.8, 10.9], fit: [3.6, 2.95], via: [[14.6, 3.4, 17.4], [8.5, 2.5, 17.6]] },
  { hour: 'noon', pos: [2.4, 2.45, 16.4], look: [-3.4, 1.35, 12.5], fit: [2.5, 2.05], via: [[5.4, 1.9, 15.4], [7.6, 1.6, 9], [9, 1.4, 5]] },
  { hour: 'noon', pos: [8.9, 1.25, 2.1], look: [0.2, 5.6, -0.1], fit: [4.9, 5.7], via: [[4.4, 1.6, 0.8], [0.6, 1.75, 0], [-5.2, 1.8, 0]] },
  { hour: 'inside', pos: [-6.4, 2.0, 0.4], look: [-20, 3.55, -0.1], fit: [5.7, 5.4] },
  { hour: 'inside', pos: [-14.9, 1.95, -1.0], look: [-16.15, 2.35, -4.5], fit: [1.75, 1.75], via: [[-15.8, 1.8, 0.4], [-17.8, 1.75, 1.4]] },
  { hour: 'inside', pos: [-19.3, 1.8, 1.6], look: [-24.1, 2.3, -0.05], fit: [2.1, 2.45], via: [[-21.8, 1.75, 1.25], [-23.2, 1.75, 0.15], [-24.3, 1.75, 0]] },
  { hour: 'inside', pos: [-25.3, 1.95, 0.5], look: [-31.4, 2.35, 0], fit: [4.5, 2.75] },
  { hour: 'evening', pos: [27, 3.1, -14.6], look: [1.2, 5.5, -0.6], fit: [8.6, 7.8], cut: true },
];
const OPENING = { pos: [116, 8.5, 66], look: [2, 5, 0], fit: [46, 40], hour: 'dawn' };
// where the page puts the names
const NAMES = { court: [46, 3, 12], altar: [28, 5.4, 0], sea: [12, 3.6, 11], stands: [-3, 2.6, 12.4], pillars: [1, 10.4, 3], nave: [-15, 1, 0], walls: [-16, 5, -4.5], doors: [-24, 4.6, 0], inner: [-30.6, 3, 0], dedication: [-2.6, 11.4, -2.4] };

// ---------------------------------------------------------------- sky, shared by the dome, the haze and the reflections
const SKY = /* glsl */ `
uniform float uNight; uniform vec3 uSunDir, uZen, uMid, uLow, uGlow;
vec3 skyAt(vec3 d){
  float y = max(d.y, 0.), a = max(dot(d, uSunDir), 0.), side = dot(normalize(vec3(d.x + 1e-4, 0., d.z)), normalize(vec3(uSunDir.x, 1e-4, uSunDir.z))) * .5 + .5;
  float rise = smoothstep(.0, .3, .3 - min(uSunDir.y, .3)); // 1 when the sun is low
  vec3 low = mix(uLow, uLow * .6 + uGlow * .55, side * side * rise);
  vec3 c = mix(low, uMid, smoothstep(0., .24, y)); c = mix(c, uZen, smoothstep(.12, .85, y));
  float b = (y - .15) / .085; c += vec3(.24, .115, .11) * exp(-b * b) * (1. - side) * rise; // rosy band opposite a low sun
  c += uGlow * (pow(a, 8.) * .4 * rise + pow(a, 70.) * .8);
  vec3 n = mix(vec3(.034, .043, .088), vec3(.006, .009, .028), smoothstep(0., .5, y));
  return mix(c, n, uNight);
}`;
/** Bright highlights level off before they turn white. */
const mellow = (mat, k = 0.9) => patch(mat, 'mellow' + k, { fragment: { lights_fragment_end: `@\n { vec3 hs = max(reflectedLight.directSpecular, vec3(0.)); reflectedLight.directSpecular = hs / (1. + ${k.toFixed(2)} * max(hs.r, max(hs.g, hs.b))); }` } });
/** Distance haze in the colour of the sky behind it, so land and sky meet without a line. */
const haze = (mat, sky, far) => patch(mat, 'haze' + far, {
  uniforms: sky, vertexHead: 'varying vec3 vHaze;', fragmentHead: 'varying vec3 vHaze;' + SKY,
  vertex: { project_vertex: '@\n { vec4 hw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n hw = instanceMatrix * hw;\n #endif\n vHaze = (modelMatrix * hw).xyz; }' },
  fragment: { opaque_fragment: `@\n { vec3 hd = vHaze - cameraPosition; float hl = length(hd.xz); gl_FragColor.rgb = mix(gl_FragColor.rgb, skyAt(normalize(vec3(hd.x / max(hl, 1.), .04, hd.z / max(hl, 1.)))) * .9, 1. - exp(-pow(hl / ${far.toFixed(1)}, 1.35))); }` },
});

/**
 * Lamplight for everything inside the house. Ten lamps light each point directly, and gold mirrors the room:
 * the reflected ray is followed to the wall it meets, and the light that the lamps throw on that spot comes back.
 * So the gold is never black, and no light needs its own shadow map.
 */
const LAMPLIGHT = /* glsl */ `
uniform float uLamp, uOpenIn, uSeen, uDay, uFew; varying vec3 vRoom;
const float LX = ${LAMP.x0.toFixed(2)}, LD = ${LAMP.dx.toFixed(2)}, LY = ${LAMP.y.toFixed(2)}, LZ = ${LAMP.z.toFixed(2)};
const float ARKX = ${ARK[0].toFixed(2)}; const vec3 FLAME = vec3(1., .62, .29);
float pool(vec3 q){ float k = clamp(floor((LX - q.x) / LD + .5), 0., 4.), x = q.x - LX + k * LD, y = q.y - LY, a = abs(q.z) - LZ, b = abs(q.z) + LZ;
  return 1. / (x * x + y * y + a * a + .55) + .6 / (x * x + y * y + b * b + 1.2) + .35 / (y * y * .7 + a * a + 5.); }
vec3 wallGlow(vec3 q, float blur){ // light that comes from the point q of the room's own surface
  if (q.x > -24.3) {
    float p = pool(q), up = smoothstep(1., 13., q.y);
    float fig = .72 + .28 * sin(q.x * 4.19 + 1.57) * sin(q.y * 1.86 - .6); fig = mix(fig, 1., blur);
    vec3 c = vec3(.60, .33, .115) * (p * 1.55 + .07 * (1. - .6 * up) + (uSeen - 1.) * .05) * fig + vec3(.085, .070, .048) * uDay * smoothstep(3., 10.5, q.y) * (.5 + .5 * fig); // lamps below, a little daylight above
    c = mix(c, vec3(.30, .16, .065) * (p * 1.5 + .07 + .07 * uDay), smoothstep(9.5, 13.4, q.y) * .8);
    if (q.y < .1) c *= .6;
    return c * uLamp;
  }
  float d = distance(q, vec3(-24.6, 2.2, 0.)); vec3 c = vec3(.60, .33, .115) * (1.2 / (d * d * .3 + 1.6) * uOpenIn + .075 * uSeen);
  { float so = .2 + 3.6 * blur; c += vec3(1.1, .60, .25) * uOpenIn * smoothstep(-26.6, -24.6, q.x) * (1. - .85 * blur) * smoothstep(-.9 - so, -.9 + so * .3, -abs(q.z)) * smoothstep(-4.4 - so, -4.4 + so * .3, -q.y); } // the lit doorway, softer in rougher gold
  return c * uLamp * .72;
}
float into(float p, float r, float a, float b){ return abs(r) < 1e-4 ? 1e4 : ((r > 0. ? b : a) - p) / r; }
vec3 roomAt(vec3 p, vec3 r, float blur){
  bool inn = p.x < -24.3; float t = min(into(p.x, r.x, inn ? -33.6 : -24., inn ? -24.6 : -6.), min(into(p.y, r.y, 0., inn ? 9. : 13.5), into(p.z, r.z, -4.5, 4.5)));
  return wallGlow(p + r * clamp(t, .02, 40.), blur);
}`;
const LAMPS_ON = /* glsl */ `@
{ vec3 lN = inverseTransformDirection(normal, viewMatrix), lV = normalize(cameraPosition - vRoom), sum = vec3(0.), gl = vec3(0.); float ro = clamp(material.roughness, .16, 1.), a2 = ro * ro * ro * ro;
  bool inn = vRoom.x < -24.3; float lit = step(vRoom.x, -5.);
  float floorUp = smoothstep(.7, .95, lN.y) * step(vRoom.y, .2), streak = 0.;
  if (inn) { // light from the doorway; a little more of it on the ark, so that a phone shows it
    vec3 L = vec3(-24.4, 2.1, 0.) - vRoom; float d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); vec3 qa = vRoom - vec3(ARKX + .3, .7, 0.); float near = exp(-dot(qa, qa) * .9), nl = max(dot(lN, L), 0.), nh = max(dot(lN, normalize(L + lV + vec3(1e-4))), 0.), dn = nh * nh * (a2 - 1.) + 1., at = 3.6 / (d2 + 3.) * uOpenIn * (1. + 4.2 * near) * mix(.24, 1., smoothstep(-33.55, -33.3, vRoom.x));
    sum = vec3(nl * at); gl = vec3(min(a2 / (3.1416 * dn * dn), 8.) * nl * at);
  } else if (lit > .5) {
    // all ten lamps, or on a slow device the six nearest, which fade out before another one takes their place
    float mid = clamp(floor((LX - vRoom.x) / LD + .5), -1., 5.), few = step(.5, uFew);
    for (int i = 0; i < 10; i++) { if (few > .5 && i > 5) break; float k = float(i / 2) + few * (mid - 1.); if (k < -.5 || k > 4.5) continue;
      vec3 L = vec3(LX - LD * k, LY + .12, i % 2 == 0 ? LZ : -LZ) - vRoom; float d2 = dot(L, L), keep = 1. - few * smoothstep(LD, LD * 1.5, abs(L.x)) * step(vRoom.x, LX + LD) * step(LX - LD * 5., vRoom.x); L *= inversesqrt(max(d2, 1e-4)); float nl = max(dot(lN, L), 0.), at = keep / (d2 + .16), nh = max(dot(lN, normalize(L + lV + vec3(1e-4))), 0.), dn = nh * nh * (a2 - 1.) + 1.;
      sum += nl * at; gl += min(a2 / (3.1416 * dn * dn), 24.) * nl * at; }
    sum *= 1. + .22 * few;
    if (floorUp > .01) { vec3 r0 = reflect(-lV, lN); vec2 ra = r0.xz / max(length(r0.xz), 1e-3); // a lamp in worn gold is drawn out into a streak
      for (int i = 0; i < 10; i++) { vec3 L = vec3(LX - LD * float(i / 2), LY + .1, i % 2 == 0 ? LZ : -LZ) - vRoom; float d2 = dot(L, L); L *= inversesqrt(max(d2, 1e-4)); float e = r0.y - L.y; streak += exp(-(1. - dot(ra, L.xz / max(length(L.xz), 1e-3))) * 90. - e * e * 7.) / (1. + d2 * .04); } }
  }
  vec3 f0 = material.specularColor, spec = FLAME * gl * .30; spec /= 1. + .8 * max(spec.r, spec.g);
  float rim = pow(clamp(1. - dot(lN, lV), 0., 1.), 5.);
  vec3 r = reflect(-lV, lN); r = normalize(mix(r, lN, ro * ro * .6) + vec3(1e-5));
  reflectedLight.directDiffuse += material.diffuseColor * FLAME * sum * uLamp * lit * 1.25;
  reflectedLight.directSpecular += (f0 + (1. - f0) * rim * .3) * spec * uLamp * lit * 3.;
  reflectedLight.indirectSpecular += (f0 + (1. - f0) * rim * .3) * (roomAt(vRoom, r, ro) * (inn ? mix(.5, 1., smoothstep(-33.55, -33.3, vRoom.x)) : 1.) * (1.9 + floorUp * 1.6) + FLAME * streak * floorUp * uLamp * 1.5) * lit;
  reflectedLight.indirectDiffuse += material.diffuseColor * (roomAt(vRoom, lN, 1.) * .8 + vec3(.02, .010, .005) * uLamp) * lit; }`;
const lamplit = (mat, U) => patch(mat, 'lamplit', {
  uniforms: U, vertexHead: 'varying vec3 vRoom;', fragmentHead: LAMPLIGHT,
  vertex: { project_vertex: '@\n { vec4 rw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n rw = instanceMatrix * rw;\n #endif\n vRoom = (modelMatrix * rw).xyz; }' },
  fragment: { lights_fragment_end: LAMPS_ON },
});

// ---------------------------------------------------------------- surfaces
const blocks = (rows, tile, joint) => `float row = floor(uv.y * ${rows}.), f = fract(uv.y * ${rows}.), sp = .36 + .26 * h21(vec2(row, 7.7)), x = fract(uv.x + row * .37 + .2 * h21(vec2(row, 3.1))), inA = step(x, sp), id = h21(vec2(row * 2. + inA, 5.3)), bx = inA > .5 ? min(x, sp - x) : min(x - sp, 1. - x);
    float ed = min(bx * ${tile.toFixed(2)}, min(f, 1. - f) * ${(tile / rows).toFixed(3)}) + (fbm(uv, 40., 3) - .5) * .012, jt = smoothstep(${(-joint).toFixed(4)}, -.002, -ed), bev = smoothstep(0., .035, ed);`;
const SURFACES = {
  // limestone, dressed at the quarry: large smooth blocks, tight joints, faint marks of the tool
  stone: [`${blocks(4, 3.6, 0.016)} float tool = fbm(vec2(uv.x + uv.y * .5, uv.y), vec2(150., 40.), 3), cloud = fbm(uv + id, 5., 5), pit = smoothstep(.72, .85, fbm(uv + .3, 60., 3));
    h = bev * .34 + tool * .055 + cloud * .10 - jt * .3 - pit * .06 + id * .05; r = .80 + .12 * tool; col = mix(srgb(198., 181., 148.), srgb(230., 217., 190.), cloud * .7 + id * .45 - .1) * (.93 + .12 * tool) * (1. - .5 * jt) * (1. - .22 * pit);`, 1.5],
  // paving: broad slabs worn smooth
  pave: [`${blocks(5, 6, 0.02)} float wear = fbm(uv + id, 7., 5), fine = fbm(uv, 110., 3), dust = smoothstep(.45, .75, fbm(uv + .5, 4., 5));
    h = bev * .20 + wear * .16 + fine * .05 - jt * .3 + id * .10; r = .60 + .22 * wear + .16 * dust; col = mix(srgb(170., 152., 124.), srgb(212., 196., 166.), wear * .6 + id * .5) * (.94 + .1 * fine) * (1. - .45 * jt); col = mix(col, srgb(206., 184., 148.), dust * .35);`, 1.3],
  // cedar beams, the grain runs along u
  cedar: [`float b = floor(uv.y * 4.), f = fract(uv.y * 4.), g = fbm(uv + b * .17, vec2(4., 70.), 4), ring = .5 + .5 * sin((fbm(uv + b * .31, vec2(3., 12.), 3) * 9. + f * 3.) * 6.28), jt = smoothstep(-.035, -.008, -min(f, 1. - f));
    h = g * .22 + ring * .08 - jt * .3; r = .62 + .2 * g; m = 0.; col = mix(srgb(112., 54., 28.), srgb(176., 100., 56.), g * .7 + ring * .25 + h21(vec2(b, 2.)) * .2 - .1) * (1. - .6 * jt);`, 1.2],
  // burnished bronze: warm and new, soft waves of the casting
  bronze: [`float wave = fbm(uv, 4., 4), fine = fbm(uv, vec2(120., 30.), 3), film = smoothstep(.35, .9, fbm(uv + .37, 4., 3)); h = wave * .34 + fine * .02; m = 1.; r = .30 + .10 * wave + .12 * film + .05 * fine;
    col = mix(srgb(212., 160., 96.), srgb(178., 126., 72.), film * .7 + wave * .2);`, 1.1],
  // sheets of gold, nailed edge to edge, wavy from the hammer
  gold: [`vec2 p = uv * 2., q = fract(p); float ed = min(min(q.x, 1. - q.x), min(q.y, 1. - q.y)), id = h21(mod(floor(p), 2.) + 1.3), jt = smoothstep(-.010, -.003, -ed), wave = fbm(uv + id, 5., 4), fine = fbm(uv, vec2(90., 60.), 3); vec3 k = cells(uv + .01 * wave, 20.);
    h = wave * .5 - jt * .10 + smoothstep(0., .02, ed) * .05 - smoothstep(-.6, -.0, -k.x) * .02; m = 1.; r = .30 + .10 * wave + .08 * fine + .06 * id; col = mix(srgb(206., 148., 58.), srgb(238., 188., 96.), wave * .8 + id * .3) * (1. - .55 * jt);`, 1.1],
  // hillside: thin grass and pale rock
  hill: [`float a = fbm(uv, 6., 6), g = fbm(uv + .3, 80., 3), t = fbm(uv + .6, 22., 4); vec3 pb = cells(uv, 40.); float st = smoothstep(-.3, -.1, -pb.x) * step(.8, pb.z); h = a * .4 + g * .10 + st * .12; r = .95;
    col = mix(srgb(104., 106., 70.), srgb(158., 148., 108.), a * .7 + t * .5 - .1) * (.95 + .25 * g) * 1.25; col = mix(col, srgb(206., 194., 168.), st * .8);`, 1.6],
  linen: [`float n = 40.; vec2 p = uv * n, f = fract(p) - .5; float over = mod(floor(p.x) + floor(p.y), 2.), a = sqrt(max(0., 1. - f.y * f.y * 4.41)), b = sqrt(max(0., 1. - f.x * f.x * 4.41)); h = mix(max(a, b * .55), max(b, a * .55), over) * .1; r = .92; col = vec3(.86);`, 1],
};

// ---------------------------------------------------------------- figures (1 Kings 6:29): cherubim, palm trees, open flowers; gourds as a border (6:18)
// One drawing serves the carved walls (greys, white = highest), the bronze panels and the veil (colours). `ink(part, i)` gives [fill, edge].
const GREY = (part, i) => ({ robe: ['#9a9a9a', '#3a3a3a'], pleat: ['#6c6c6c'], hem: ['#c4c4c4', '#555'], feather: [i % 2 ? '#a8a8a8' : '#bcbcbc', '#2c2c2c'], cover: [i % 2 ? '#d0d0d0' : '#dedede', '#5a5a5a'], arm: ['#f2f2f2', '#777'], head: ['#ececec', '#333'], hair: ['#828282', '#333'], trunk: ['#a6a6a6', '#4a4a4a'], scale: ['#6a6a6a'], leaf: [i % 2 ? '#c2c2c2' : '#a4a4a4', '#3a3a3a'], fruit: ['#dcdcdc', '#555'], petal: ['#c8c8c8', '#454545'], core: ['#f0f0f0', '#666'], line: ['#bdbdbd'] }[part]);
const shape = (g, ink, path, lw = 0.012) => { g.beginPath(); path(g); g.closePath(); g.fillStyle = ink[0]; if (ink[1]) { g.strokeStyle = ink[1]; g.lineWidth = lw * 2; g.stroke(); } g.fill(); };
/** One feather from 0,0 to length l along +x. */
const quill = (l, w) => (g) => { g.moveTo(0, -w * 0.3); g.bezierCurveTo(l * 0.3, -w * 0.62, l * 0.8, -w * 0.6, l, 0); g.bezierCurveTo(l * 0.8, w * 0.6, l * 0.3, w * 0.62, 0, w * 0.3); };
/** A wing: an arm through the points `arm`, with three rows of overlapping feathers that turn from angle a0 at the shoulder to a1 at the tip. */
function wingDraw(g, ink, arm, a0, a1, l0, l1, w) {
  const at = (u) => { const p = (1 - u) * (1 - u), q = 2 * u * (1 - u), r = u * u; return [arm[0][0] * p + arm[1][0] * q + arm[2][0] * r, arm[0][1] * p + arm[1][1] * q + arm[2][1] * r]; };
  for (const [part, n, len, wid, off] of [['feather', 10, 1, w, 0], ['cover', 9, 0.52, w * 0.92, 0.02], ['cover', 8, 0.27, w * 0.9, 0.05]]) for (let i = 0; i < n; i++) {
    const u = clamp(off + (i / (n - 1)) * (1 - off)), [x, y] = at(u), a = mix(a0, a1, u ** 1.2), l = mix(l0, l1, Math.sin(u * PI * 0.62)) * len;
    g.save(); g.translate(x, y); g.rotate(a); shape(g, ink(part, i), quill(l, wid)); g.restore();
  }
  g.lineCap = 'round'; for (const [c, k] of [[ink('arm')[1], 0.095], [ink('arm')[0], 0.066]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.moveTo(...arm[0]); g.quadraticCurveTo(...arm[1], ...arm[2]); g.stroke(); }
}
/** Winged figure in a long robe, 2.2 high, feet at 0,0 (y grows downward), turned toward +x. The head is smooth: no face. */
function cherubDraw(g, ink) {
  wingDraw(g, ink, [[-0.05, -1.58], [-0.2, -1.6], [-0.24, -1.25]], 1.72, 1.56, 0.62, 0.92, 0.088); // rear wing, folded down along the back
  shape(g, ink('robe'), (c) => { c.moveTo(-0.17, -1.68); c.quadraticCurveTo(0, -1.78, 0.17, -1.66); c.lineTo(0.12, -1.0); c.quadraticCurveTo(0.2, -0.5, 0.25, -0.06); c.lineTo(-0.25, -0.06); c.quadraticCurveTo(-0.2, -0.6, -0.12, -1.0); });
  g.lineCap = 'butt'; g.strokeStyle = ink('pleat')[0]; g.lineWidth = 0.014; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 0.024, -0.95); g.quadraticCurveTo(i * 0.04, -0.5, i * 0.054, -0.17); g.stroke(); }
  shape(g, ink('hem'), (c) => { c.moveTo(-0.235, -0.16); c.lineTo(0.238, -0.16); c.lineTo(0.25, -0.05); c.lineTo(-0.25, -0.05); }); shape(g, ink('hem'), (c) => c.rect(-0.125, -1.04, 0.25, 0.075));
  shape(g, ink('head'), (c) => c.ellipse(0.02, 0.0, 0.07, 0.028, 0, 0, 7)); shape(g, ink('head'), (c) => c.ellipse(0.17, 0.0, 0.07, 0.028, 0, 0, 7)); // feet
  shape(g, [ink('head')[0]], (c) => c.ellipse(0.035, -1.95, 0.105, 0.135, 0.08, 0, 7));
  shape(g, ink('hair'), (c) => { c.moveTo(0.1, -2.07); c.bezierCurveTo(-0.02, -2.16, -0.17, -2.07, -0.15, -1.86); c.lineTo(-0.17, -1.6); c.lineTo(-0.03, -1.6); c.quadraticCurveTo(-0.01, -1.9, 0.1, -2.07); });
  g.strokeStyle = ink('pleat')[0]; g.lineWidth = 0.01; for (const k of [0.03, 0.065, 0.1]) { g.beginPath(); g.moveTo(-0.17 + k, -1.62); g.quadraticCurveTo(-0.15 + k, -1.85, -0.08 + k, -2.0); g.stroke(); }
  wingDraw(g, ink, [[0.06, -1.5], [0.3, -1.56], [0.56, -1.98]], 1.72, 0.62, 0.62, 0.95, 0.092); // front wing, raised and reaching forward
}
function palmDraw(g, ink, h = 2.2) {
  shape(g, ink('trunk'), (c) => { c.moveTo(-0.085, 0); c.quadraticCurveTo(-0.05, -h * 0.4, -0.055, -h * 0.72); c.lineTo(0.055, -h * 0.72); c.quadraticCurveTo(0.05, -h * 0.4, 0.085, 0); });
  g.strokeStyle = ink('scale')[0]; g.lineWidth = 0.016; for (let y = 0.08; y < h * 0.7; y += 0.085) { g.beginPath(); g.moveTo(-0.075, -y); g.lineTo(0, -y + 0.045); g.lineTo(0.075, -y); g.stroke(); }
  for (const m of [-1, 1]) shape(g, ink('fruit'), (c) => c.ellipse(m * 0.13, -h * 0.64, 0.055, 0.12, m * 0.25, 0, 7));
  const top = -h * 0.74; [[1.28, 0.44], [0.78, 0.56], [0.2, 0.6], [-0.42, 0.6], [-1.0, 0.56]].forEach(([a, l], i) => { for (const m of [-1, 1]) { g.save(); g.translate(0, top); g.scale(m, 1); // a frond that bends down at the end
    shape(g, ink('leaf', i), (c) => { const x = Math.cos(a) * l, y = Math.sin(a) * l; c.moveTo(0, 0.03); c.quadraticCurveTo(x * 0.55, y * 0.6 - 0.16, x, y + 0.05); c.quadraticCurveTo(x * 0.5, y * 0.6 - 0.02 + 0.03, 0, 0.05); c.quadraticCurveTo(x * 0.4, y * 0.5 - 0.27, x * 1.02, y + 0.04); }); g.restore(); } });
  shape(g, ink('leaf', 1), (c) => { c.moveTo(-0.045, top); c.quadraticCurveTo(-0.07, top - 0.35, 0, top - h * 0.26); c.quadraticCurveTo(0.07, top - 0.35, 0.045, top); });
}
function flowerDraw(g, ink, x, y, r, n = 8) { for (let i = 0; i < n; i++) { g.save(); g.translate(x, y); g.rotate((i / n) * 2 * PI); shape(g, ink('petal', i), (c) => { c.moveTo(0, 0); c.bezierCurveTo(r * 0.35, -r * 0.5, r * 0.9, -r * 0.34, r, 0); c.bezierCurveTo(r * 0.9, r * 0.34, r * 0.35, r * 0.5, 0, 0); }, 0.008); g.restore(); } shape(g, ink('core'), (c) => c.arc(x, y, r * 0.25, 0, 7), 0.008); }
function gourdDraw(g, ink, x, y, r) { shape(g, ink('petal'), (c) => c.ellipse(x, y, r * 0.72, r, 0, 0, 7), 0.008); g.strokeStyle = ink('pleat')[0]; g.lineWidth = r * 0.12; for (const k of [-0.36, 0, 0.36]) { g.beginPath(); g.ellipse(x, y, Math.max(0.001, Math.abs(k) * r), r * 0.94, 0, k < 0 ? PI / 2 : -PI / 2, k < 0 ? PI * 1.5 : PI / 2); g.stroke(); } }

const CELL = 1.5, ROW = 3.375; // half a repeat; its mirror image completes the palm and makes the second cherub
/** Half a repeat of the carved wall: palm at the left edge, cherub turned toward it. */
function wallDrawing(size, own) {
  const w = size, h = Math.round(size * ROW / CELL), t = canvasTexture(w, h, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const s = w / CELL; g.scale(s, s); g.translate(0, ROW); g.lineJoin = 'round';
    const line = (y, k) => { g.fillStyle = '#bdbdbd'; g.fillRect(0, -y - k, CELL, k); };
    line(0.0, 0.05); line(0.31, 0.035); line(2.80, 0.035); line(3.27, 0.05); for (let i = 0; i < 9; i++) gourdDraw(g, GREY, ((i + 0.5) * CELL) / 9, -0.18, 0.085);
    for (let i = 0; i < 4; i++) flowerDraw(g, GREY, ((i + 0.5) * CELL) / 4, -3.05, 0.155);
    g.save(); g.translate(0, -0.36); palmDraw(g, GREY, 2.3); g.restore();
    g.save(); g.translate(1.02, -0.4); g.scale(-1.04, 1.04); cherubDraw(g, GREY); g.restore();
    g.fillStyle = '#8e8e8e'; g.fillRect(CELL - 0.02, -2.8, 0.02, 2.46);
  }, own); t.colorSpace = T.NoColorSpace; return t;
}
/** Door leaf of the inner room and of the front (6:32, 35), 0.9 x 4.5. */
function doorDrawing(size, own) {
  const w = size, h = size * 5, t = canvasTexture(w, h, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.scale(w / 0.9, w / 0.9); g.translate(0.45, 4.5); g.lineJoin = 'round';
    const frame = (y0, y1) => { g.strokeStyle = '#b8b8b8'; g.lineWidth = 0.035; g.strokeRect(-0.4, -y1, 0.8, y1 - y0); g.strokeStyle = '#7d7d7d'; g.lineWidth = 0.014; g.strokeRect(-0.36, -y1 + 0.04, 0.72, y1 - y0 - 0.08); };
    frame(0.06, 1.75); frame(1.85, 2.45); frame(2.55, 4.44);
    g.save(); g.translate(-0.13, -0.13); g.scale(0.68, 0.72); cherubDraw(g, GREY); g.restore(); g.save(); g.translate(0, -2.62); g.scale(0.6, 0.76); palmDraw(g, GREY, 2.3); g.restore();
    for (const x of [-0.18, 0.18]) flowerDraw(g, GREY, x, -2.15, 0.165);
  }, own); t.colorSpace = T.NoColorSpace; return t;
}

/** Walking lion or ox for the bronze panels (7:29), 1.0 long, feet at y = 0, turned toward +x. */
function beastDraw(g, lion) {
  const f = ['#a8a8a8', '#2e2e2e'], leg = (x, y, a, k) => { shape(g, [k ? '#7e7e7e' : '#b0b0b0', '#2e2e2e'], (c) => { c.moveTo(x - 0.065, y); c.quadraticCurveTo(x - 0.05 + a * 0.5, -0.2, x - 0.035 + a, -0.02); c.lineTo(x + 0.06 + a, -0.02); c.quadraticCurveTo(x + 0.03 + a * 0.5, -0.2, x + 0.07, y); }, 0.008); };
  leg(-0.3, -0.36, 0.1, 1); leg(0.24, -0.36, -0.1, 1);
  g.lineCap = 'round'; for (const [c, w] of [['#2e2e2e', 0.05], ['#a0a0a0', 0.03]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-0.38, -0.5); if (lion) g.bezierCurveTo(-0.55, -0.5, -0.5, -0.72, -0.42, -0.74); else g.bezierCurveTo(-0.47, -0.46, -0.46, -0.3, -0.45, -0.16); g.stroke(); }
  shape(g, f, (c) => { c.moveTo(-0.4, -0.5); c.quadraticCurveTo(-0.28, -0.6, 0, lion ? -0.55 : -0.57); c.quadraticCurveTo(0.2, lion ? -0.6 : -0.68, 0.34, -0.56); c.quadraticCurveTo(0.38, -0.36, 0.26, -0.27); c.quadraticCurveTo(0, lion ? -0.32 : -0.22, -0.28, -0.3); c.quadraticCurveTo(-0.42, -0.34, -0.4, -0.5); }, 0.01);
  leg(-0.27, -0.4, -0.08, 0); leg(0.28, -0.4, 0.1, 0);
  if (lion) { shape(g, ['#c6c6c6', '#2e2e2e'], (c) => c.ellipse(0.33, -0.56, 0.17, 0.2, 0.3, 0, 7), 0.01); g.strokeStyle = '#7a7a7a'; g.lineWidth = 0.014; for (let i = 0; i < 12; i++) { const a = i * 0.52; g.beginPath(); g.moveTo(0.33 + Math.cos(a) * 0.1, -0.56 + Math.sin(a) * 0.12); g.lineTo(0.33 + Math.cos(a) * 0.16, -0.56 + Math.sin(a) * 0.185); g.stroke(); }
    shape(g, ['#e0e0e0', '#444'], (c) => { c.moveTo(0.3, -0.66); c.quadraticCurveTo(0.42, -0.7, 0.47, -0.6); c.lineTo(0.55, -0.55); c.quadraticCurveTo(0.56, -0.48, 0.46, -0.47); c.quadraticCurveTo(0.32, -0.46, 0.3, -0.66); }, 0.008);
  } else { shape(g, ['#cfcfcf', '#2e2e2e'], (c) => { c.moveTo(0.3, -0.66); c.quadraticCurveTo(0.44, -0.72, 0.5, -0.6); c.lineTo(0.57, -0.42); c.quadraticCurveTo(0.56, -0.35, 0.48, -0.37); c.quadraticCurveTo(0.36, -0.42, 0.3, -0.5); }, 0.01);
    for (const [c, w] of [['#2e2e2e', 0.055], ['#ececec', 0.034]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0.4, -0.67); g.bezierCurveTo(0.42, -0.8, 0.52, -0.82, 0.57, -0.9); g.stroke(); } }
}
/** Side of a stand: lion, cherub, ox in frames with palms between them. 1.5 x 0.75. */
function panelDrawing(size, own) {
  const t = canvasTexture(size, size / 2, (g, w) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, w / 2); g.scale(w / 1.5, w / 1.5); g.lineJoin = 'round'; g.strokeStyle = '#c8c8c8'; g.lineWidth = 0.035; g.strokeRect(0.03, 0.03, 1.44, 0.69);
    for (const x of [0.56, 0.94]) { g.fillStyle = '#c8c8c8'; g.fillRect(x - 0.012, 0.04, 0.024, 0.67); }
    for (const [x, lion] of [[0.295, 1], [1.205, 0]]) { g.save(); g.translate(x, 0.68); g.scale(lion ? 0.47 : -0.46, 0.5); beastDraw(g, lion); g.restore(); for (let i = 0; i < 4; i++) flowerDraw(g, GREY, x - 0.186 + i * 0.124, 0.12, 0.052, 6); }
    g.save(); g.translate(0.7, 0.695); g.scale(0.285, 0.285); cherubDraw(g, GREY); g.restore();
  }, own); t.colorSpace = T.NoColorSpace; return t;
}

/** The veil (2 Chronicles 3:14): blue, purple, crimson and fine linen, with cherubim. One tile is 1.2 x 4.7. */
const VEIL = { blue: '#2f4a8a', purple: '#6a2c5e', crimson: '#a3262e', linen: '#ede4d0', deep: '#1d2c57' };
function veilDrawing(own, rnd, size) {
  return canvasTexture(size, size * 4, (g, w, h) => {
    const L = VEIL.linen, tan = '#c9ae78', ink = (part, i) => ({ robe: [L, VEIL.deep], pleat: ['#b7a783'], hem: [VEIL.crimson, VEIL.deep], feather: [i % 2 ? L : '#cfc2a2', VEIL.deep], cover: [i % 2 ? '#c4555a' : tan, VEIL.deep], arm: [L, VEIL.deep], head: ['#d8c39a', VEIL.deep], hair: [tan, VEIL.deep], trunk: [tan, VEIL.deep], scale: ['#8c6a3c'], leaf: [i % 2 ? L : tan, VEIL.deep], fruit: [VEIL.crimson, VEIL.deep], petal: [L, VEIL.deep], core: [VEIL.crimson], line: [L] }[part]);
    g.scale(w / 1.2, h / 4.7); const band = (y, k, c) => { g.fillStyle = c; g.fillRect(0, y, 1.2, k); };
    band(0, 1.7, VEIL.blue); band(1.7, 1.45, VEIL.purple); band(3.15, 1.55, VEIL.crimson); for (const y of [0, 0.16, 1.6, 1.76, 3.05, 3.21, 4.42, 4.6]) band(y, 0.035, L); band(1.635, 0.125, VEIL.crimson); band(3.085, 0.125, VEIL.blue); band(4.455, 0.145, VEIL.purple); band(0.035, 0.125, VEIL.crimson);
    for (const y of [0.098, 1.697, 3.147, 4.527]) for (let i = 0; i < 8; i++) flowerDraw(g, ink, 0.075 + i * 0.15, y, 0.055, 6);
    for (const [y, k] of [[1.52, 0.56], [2.99, 0.5], [4.38, 0.49]]) for (const m of [0, 1]) { g.save(); g.translate(m ? 0.92 : 0.28, y); g.scale(m ? -k : k, k); cherubDraw(g, ink); g.restore(); for (const x of m ? [0.6] : [0, 1.2]) { g.save(); g.translate(x, y); g.scale(k * 0.85, k * 0.85); palmDraw(g, ink, 2.2); g.restore(); } }
    g.setTransform(1, 0, 0, 1, 0, 0); weave(g, w, h, rnd, 0.2);
  }, own);
}

// ---------------------------------------------------------------- materials
async function makeMaterials(baker, tier, rnd, own, sky, room, noise) {
  const { tex: size, relief: rs } = TIERS[tier], S = {};
  for (const [k, [body, relief]] of Object.entries(SURFACES)) { S[k] = baker.surface(['linen', 'hill', 'cedar'].includes(k) ? size / 2 : size, body, relief); await breathe(); }
  const std = (s, o = {}) => new T.MeshStandardMaterial({ map: s?.map ?? null, normalMap: s?.normalMap ?? null, roughnessMap: s?.orm ?? null, metalnessMap: s?.orm ?? null, metalness: s ? 1 : 0, roughness: 1, ...o }), rel = (n) => new T.Vector2(n, n);
  // the ground keeps the red of the cedar under thinner gold, so the figures stand out from it
  const carved = `float gr = fbm(uv, vec2(60., 5.), 4), up = smoothstep(.03, .16, d); float beat = fbm(uv, vec2(26., 58.), 3);
    h = d * 1.0 + gr * .035 * (1. - up) + beat * .03 * up; m = mix(.78, 1., up); r = mix(.52, .30, up) + .10 * beat; col = mix(mix(srgb(116., 66., 32.), srgb(166., 104., 52.), gr), mix(srgb(214., 150., 58.), srgb(244., 192., 100.), beat * .6 + g * .4), up); col *= 1. - clamp(e * 2.4, 0., .72);`;
  await breathe(); const wall = reliefSurface(baker, own, wallDrawing(1024, own), rs, Math.round(rs * ROW / CELL), carved, 1.35, 1);
  await breathe(); const leaf = reliefSurface(baker, own, doorDrawing(tier === 'high' ? 512 : 384, own), rs / 2, rs * 2.5, carved, 1.1, 1);
  await breathe(); const panel = reliefSurface(baker, own, panelDrawing(1024, own), rs, rs / 2, `float w = fbm(uv, vec2(8., 4.), 4), up = smoothstep(.03, .18, d); h = d + w * .06; m = 1.; r = mix(.46, .27, up) + .1 * w; col = mix(srgb(112., 76., 44.), srgb(222., 168., 100.), up * .85 + w * .15) * (1. - clamp(e * 2., 0., .6));`, 1.0, 1);
  const M = {
    stone: std(S.stone, { normalScale: rel(1), envMapIntensity: 0.9 }), pave: std(S.pave, { normalScale: rel(0.9) }), beam: std(S.cedar, { normalScale: rel(1) }),
    bronze: std(S.bronze, { normalScale: rel(0.55), envMapIntensity: 1.25 }), panel: std(panel, { normalScale: rel(1.0), envMapIntensity: 1.2 }), cast: std(S.bronze, { normalScale: rel(0.8), envMapIntensity: 1.2, color: 0xf2dcc8 }),
    goldPorch: std(S.gold, { normalScale: rel(0.8), roughness: 1.05, envMapIntensity: 1.7, color: 0xffe0b8 }), goldDoor: std(leaf, { normalScale: rel(1), envMapIntensity: 1.3 }),
    wall: std(wall, { normalScale: rel(1) }), leaf: std(leaf, { normalScale: rel(1) }), gold: std(S.gold, { normalScale: rel(0.5) }), floor: std(S.gold, { normalScale: rel(0.55), roughness: 0.8, color: 0xd8c4b0 }), cedarIn: std(S.cedar, { normalScale: rel(1) }),
    goldFigure: std(S.gold, { normalMap: null, map: null, color: 0xdca04a, roughness: 1.15, side: T.DoubleSide }),
    bread: new T.MeshStandardMaterial({ color: 0xc08a4c, roughness: 0.9 }), white: std(S.linen, { color: 0xf3ecdc, normalScale: rel(0.4) }),
    wood: std(S.cedar, { color: 0x9c8468 }), hill: std(S.hill, { vertexColors: true, normalScale: rel(1.1) }), leafage: new T.MeshStandardMaterial({ color: 0x6c8560, roughness: 1, vertexColors: true }), town: std(S.stone, { normalScale: rel(0.5), color: 0xe8d4b8 }), rock: std(S.stone, { map: null, color: 0xb9a888, normalScale: rel(0.4) }),
    folk: std(S.linen, { vertexColors: true, map: null, metalnessMap: null, metalness: 0, normalScale: rel(0.35), envMapIntensity: 0.85 }),
  };
  M.dark = new T.MeshStandardMaterial({ color: 0x1c140e, roughness: 1, envMapIntensity: 0.4 }); M.petal = M.bronze.clone(); M.petal.side = T.DoubleSide; M.silver = new T.MeshStandardMaterial({ color: 0xd6cfc4, roughness: 0.35, metalness: 1 });
  M.soot = M.bronze.clone(); // the altar: soot from the fire above, rubbed metal below
  patch(M.soot, 'soot', { vertexHead: 'varying vec3 vSoot;', vertex: { begin_vertex: '@ vSoot = position;' }, fragmentHead: 'varying vec3 vSoot;\nfloat shy(vec3 p){ return sin(p.x * 1.7 + sin(p.z * 1.3)) * sin(p.z * 1.5 + sin(p.y * 1.1 + p.x)) * .5 + .5; }',
    fragment: { metalnessmap_fragment: '@ { float so = smoothstep(3.1, 5.0, vSoot.y + shy(vSoot) * .5 + shy(vSoot * 3.1) * .2) * .85; diffuseColor.rgb *= mix(vec3(1.), vec3(.24, .20, .18), so); roughnessFactor = mix(roughnessFactor, .8, so * .85); metalnessFactor *= 1. - .4 * so; }' } });
  // walls and paving vary over many metres, so the tile does not show; walls darken a little toward the ground
  const vary = (m, id, k) => patch(m, id, { vertexHead: 'varying vec3 vBig;', vertex: { project_vertex: '@\n vBig = (modelMatrix * vec4(transformed, 1.)).xyz;' }, fragmentHead: 'varying vec3 vBig;', fragment: { map_fragment: `@ { float b1 = texture2D(map, vBig.xz * .013 + vBig.y * .021 + .3).g, b2 = texture2D(map, vBig.zx * .034 + vBig.y * .017).g; diffuseColor.rgb *= .62 + ${k} * (b1 * .6 + b2 * .4); }` } });
  vary(M.stone, 'vary', 0.62); vary(M.pave, 'varyp', 0.86);
  patch(M.folk, 'tint', { vertexHead: 'attribute float aTint;', vertex: { color_vertex: 'vColor = color;\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb *= mix(vec3(1.), instanceColor.rgb, aTint);\n#endif' } });
  // leaves: light and dark tufts, and a ragged outline
  patch(M.leafage, 'tufts', { uniforms: { uNoise: { value: noise } }, vertexHead: 'varying vec3 vTuft;', vertex: { project_vertex: '@\n { vec4 tw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n tw = instanceMatrix * tw;\n #endif\n vTuft = tw.xyz; }' }, fragmentHead: 'uniform sampler2D uNoise; varying vec3 vTuft;', fragment: { map_fragment: '@ { float far = clamp(distance(vTuft, cameraPosition) / 160., 0., 1.), a = texture2D(uNoise, vTuft.xy * .23 + vTuft.z * .17).r, b = texture2D(uNoise, vTuft.zy * .61 + vTuft.x * .37).g, c = texture2D(uNoise, vTuft.xz * .9 + vTuft.y * .7).g, tf = a * .45 + b * .35 + c * .3; diffuseColor.rgb *= mix(.25 + 1.55 * tf, 1., far * .5); vec3 vn = normalize(vNormal), vv = normalize(vViewPosition); if (abs(dot(vn, vv)) < .5 * smoothstep(.42, .62, b * .5 + c * .5) + .06 && vTuft.y > -90.) discard; }' } });
  for (const k of ['hill', 'leafage', 'town', 'rock']) haze(M[k], sky, 1000);
  for (const k of ['bronze', 'petal', 'panel', 'cast', 'soot', 'goldPorch', 'goldDoor']) mellow(M[k], 0.75);
  M.goldRough = M.gold.clone(); M.goldRough.roughness = 1.7; M.goldWing = M.goldFigure.clone(); M.goldWing.roughness = 1.0; M.strip = new T.MeshStandardMaterial({ color: 0x6e3c1c, roughness: 1 }); M.pole = M.goldFigure.clone(); Object.assign(M.pole, { color: new T.Color(0xf6c878), emissive: new T.Color(0x5a3410), emissiveIntensity: 0.55 });
  for (const k of ['wall', 'leaf', 'gold', 'floor', 'cedarIn', 'goldFigure', 'goldRough', 'goldWing', 'pole', 'strip', 'bread', 'white']) { lamplit(M[k], room); mellow(M[k], 1.0); M[k].userData.indoor = true; }
  Object.values(M).forEach((m) => own.add(m));
  return M;
}

// ---------------------------------------------------------------- outside: the hill, the valleys, trees and houses
const ground = (x, z) => { // the top of the hill is flat under the court; beyond it terraces go down into the valleys
  const dx = Math.max(Math.abs(x - 3) - 42, 0), dz = Math.max(Math.abs(z) - 18, 0), d = Math.hypot(dx, dz) - 9.5 + 2.6 * Math.sin(x * 0.045 + 1) * Math.cos(z * 0.052) * smooth(8, 30, Math.hypot(dx, dz)), a = Math.atan2(z, x - 3), south = smooth(0.3, 0.9, Math.sin(a));
  if (d < 3) return -0.12; const q = (d - 3) / 9, i = Math.floor(q), f = q - i, step = i + smooth(0.8, 0.97, f), n = Math.min(step, 11);
  let y = -0.12 - n * mix(2.7, 1.5, south) - 0.35 * (f < 0.8 ? f : 0); y -= smooth(100, 190, d) * mix(16, 10, south);
  const roll = Math.sin(x * 0.011 + 2) * Math.cos(z * 0.0127) * 0.5 + Math.sin(x * 0.027 + z * 0.021) * 0.22 + 0.5; y += smooth(190, 460, d) * (34 + 44 * roll) + smooth(500, 1500, d) * 60 * roll;
  return y;
};
function land(parent, M) {
  // rings follow the edge of the court, so the terrace walls stay sharp
  const D = [-3, 1]; for (let i = 0; i < 12; i++) for (const f of [0.02, 0.42, 0.8, 0.97]) D.push(3 + (i + f) * 9); for (let d = 122, k = 7; d < 2400; k *= 1.16) { D.push(d); d += k; }
  const A = 128, pos = [], uv = [], col = [], idx = [], c = new T.Color(), soil = new T.Color('#ffffff'), wall = new T.Color('#ddd0b8'), green = new T.Color('#86a45e');
  for (const d of D) for (let j = 0; j <= A; j++) {
    const a = (j / A) * 2 * PI, ca = Math.cos(a), sa = Math.sin(a), sx = Math.sign(ca) * Math.abs(ca) ** 0.55, sz = Math.sign(sa) * Math.abs(sa) ** 0.55, x0 = 3 + clamp(sx * 1.25, -1, 1) * 42, z0 = clamp(sz * 1.25, -1, 1) * 18, x = x0 + ca * (d + 9.5), z = z0 + sa * (d + 9.5), y = ground(x, z);
    pos.push(x, y, z); uv.push(x / 11, z / 11); c.copy(soil); const t = 0.5 + 0.5 * Math.sin(x * 0.05 + Math.sin(z * 0.043) * 2); c.lerp(green, 0.45 + t * 0.5); if (d < 120) { const e = Math.abs(y - ground(x + ca * 0.8, z + sa * 0.8)); c.lerp(wall, smooth(0.25, 0.9, e)); } col.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < D.length - 1; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, M.hill); m.receiveShadow = true; m.frustumCulled = false; parent.add(m);
}
/** Normals of a leafy mass: round over the whole, broken up a little. */
function round(g, x, y, z, r) { const p = g.attributes.position, n = g.attributes.normal, v = V(0, 0, 0); for (let i = 0; i < p.count; i++) { v.set(p.getX(i) - x, (p.getY(i) - y) * 1.3 + r * 0.25, p.getZ(i) - z).normalize(); v.x += 0.35 * Math.sin(p.getX(i) * 9 + p.getY(i) * 7); v.z += 0.35 * Math.sin(p.getZ(i) * 8 + p.getY(i) * 5); v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
/** Olive tree: short twisted trunk and a loose crown of several rounded masses. */
function olive(rnd, near) {
  const b = new T.Group(), parts = [], put = (g, col) => { const c = new T.Color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = 0.72 + 0.5 * clamp((g.attributes.position.getY(i) - 1.6) / 3); a[i * 3] = c.r * k; a[i * 3 + 1] = c.g * k; a[i * 3 + 2] = c.b * k; } g.setAttribute('color', new T.BufferAttribute(a, 3)); g.deleteAttribute('uv'); parts.push(g.index ? g.toNonIndexed() : g); };
  put(tube([[0, -0.4, 0], [0.12, 0.7, 0.05], [-0.1, 1.5, 0.1], [0.25, 2.3, 0]], 0.2, near ? 5 : 3, near ? 5 : 3), '#8a7a66'); if (near) put(tube([[-0.05, 1.2, 0], [-0.5, 1.9, 0.1], [-0.9, 2.4, 0]], 0.12, 3, 4), '#8a7a66');
  for (const [x, y, z, r] of near ? [[0.5, 2.5, 0.2, 1.35], [-0.8, 2.3, 0.4, 1.2], [0, 3.3, -0.2, 1.2], [0.1, 2.3, -1.0, 1.1], [1.0, 2.1, -0.5, 1.0]] : [[0, 2.5, 0, 1.75]]) { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), k = 1 + 0.2 * Math.sin(X * 5.1 + Z * 3) * Math.cos(Y * 4.3 + X); p.setXYZ(i, X * k + x, Y * k * 0.86 + y, Z * k + z); } round(g, x, y, z, r); put(g, '#ffffff'); }
  const n = parts.reduce((s, g) => s + g.attributes.position.count, 0), out = new T.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const a = new Float32Array(n * 3); let o = 0; for (const g of parts) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } out.setAttribute(k, new T.BufferAttribute(a, 3)); }
  parts.forEach((g) => g.dispose()); return out;
}
function countryside(parent, M, rnd, fine) {
  const trees = [], houses = [], lit = [], n = fine ? 230 : 130;
  for (const [x, z, s] of [[96, 33, 1.25], [101, 52, 1.1], [88, 62, 1.3], [108, 24, 1.0], [90, 14, 1.0], [84, 40, 0.9]]) trees.push({ p: [x, ground(x, z) - 0.1, z], r: [0, x, 0], s, c: '#e8ecd0' });
  // an olive grove on the terraces between the first view and the house
  for (const [d, o] of [[17, -7], [19, 8.5], [23, -1.5], [25, -14], [26, 13], [29, 5], [31, -8.5], [33, 20], [34, -21], [36, 0.5], [37, 11.5], [40, -14], [41, 6], [43, 26], [44, -5], [45, 17], [46, -26], [47, 1.5]]) { const x = 116 - 0.866 * d + 0.5 * o, z = 66 - 0.5 * d - 0.866 * o; trees.push({ p: [x, ground(x, z) - 0.1, z], r: [0, d * 1.7, 0], s: 0.85 + 0.35 * Math.abs(Math.sin(d * 2.3)), c: rnd.pick(['#e8ecd0', '#ffffff', '#cdd8b4']) }); }
  const close = trees.length;
  for (let i = 0; i < 900 && trees.length < n; i++) { const a = rnd.range(0, 2 * PI), r = rnd.range(0, 1) ** 2.3, x = 3 + Math.cos(a) * (64 + r * 330), z = Math.sin(a) * (40 + r * 330); if (z > 66 && Math.abs(x) < 85 && z < 300) continue; if (Math.hypot(x - 116, z - 66) < 21 || Math.abs((x - 116) * 0.5 - (z - 66) * 0.866) < 9 && x > 40 && z > 25 || (x > 53 && x < 74 && Math.abs(z) < 7)) continue; trees.push({ p: [x, ground(x, z) - 0.15, z], r: [0, rnd.range(0, 6), 0], s: rnd.range(0.75, 1.35), c: rnd.pick(['#ffffff', '#e6ead0', '#cdd6b4', '#f2ecd2']) }); }
  // the town lies on the ridge to the south: plain flat-roofed houses
  for (let i = 0; i < 1500 && houses.length < (fine ? 190 : 130); i++) { const z = rnd.range(74, 300), x = rnd.range(-1, 1) * (30 + (z - 74) * 0.18) - 8 - (z - 74) * 0.1; if (houses.some((q) => Math.hypot(q.p[0] - x, q.p[2] - z) < 8.2)) continue; const w = rnd.range(5, 9), d = rnd.range(5, 8), h = rnd.range(2.8, 5.6); houses.push({ p: [x, ground(x, z) + h / 2 - 0.6, z], r: [0, rnd.range(-0.25, 0.25), 0], s: [w, h, d], c: rnd.pick(['#ffffff', '#f3e2ca', '#e4cdb0', '#fff4e2']) }); if (rnd.next() < 0.3) lit.push({ p: [x + w * 0.52, ground(x, z) + 1.4, z], size: 5, color: '#ff9a48', seed: rnd.next() }); }
  const seen = (q) => Math.hypot(q.p[0] - 116, q.p[2] - 66) < 82, clear = (q) => { if (Math.hypot(q.p[0] - 67.5, q.p[2] - 18.2) < 4) return false; /* a terrace hides its trunk */ for (let k = 0.3; k < 0.97; k += 0.01) { const x = mix(116, q.p[0], k), z = mix(66, q.p[2], k); if (ground(x, z) + 0.3 > mix(8.5, q.p[1] + 0.35, k)) return false; } return true; }, nearby = trees.filter((q) => seen(q) && clear(q)), others = trees.filter((q) => !seen(q) && Math.hypot(q.p[0] + 226, q.p[2] + 295) > 6);
  const box = worldUV(new T.BoxGeometry(1, 1, 1), 0.9); const grove = instances(olive(rnd, true), M.leafage, nearby, { cast: false }); grove.name = 'small'; parent.add(grove, instances(olive(rnd, false), M.leafage, others, { cast: false }), instances(box, M.town, houses, { cast: false })); return lit;
}

// ---------------------------------------------------------------- stone and wood parts
/** Box of masonry; the courses keep their level everywhere because the texture is laid in world metres. `t` = metres in one tile. */
const block = (b, mat, x0, x1, y0, y1, z0, z1, t = 3.6, r = 0) => { const g = r ? softBox(x1 - x0, y1 - y0, z1 - z0, r) : new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return b.add(worldUV(g, 1 / t), mat); };
const beam = (b, mat, x0, x1, y0, y1, z0, z1, r = 0.03) => { const w = x1 - x0, h = y1 - y0, d = z1 - z0, long = Math.max(w, h, d), g = r ? softBox(w, h, d, r) : new T.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); const o = (b.beams = (b.beams ?? 0) + 1) * 0.37;
  for (let i = 0; i < p.count; i++) { const q = [p.getX(i), p.getY(i), p.getZ(i)], k = [w, h, d].indexOf(long), rest = [0, 1, 2].filter((a) => a !== k), flat = Math.abs([n.getX(i), n.getY(i), n.getZ(i)][rest[0]]) > 0.6 ? q[rest[1]] : q[rest[0]]; uv[i * 2] = q[k] / 2.4 + o; uv[i * 2 + 1] = flat / 1.1 + o * 0.7; } g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return b.add(g, mat); };

function courtWalls(root, M) {
  const b = new Batch(), { x0, x1, z } = COURT, t = 1.3;
  // three courses of cut stone and one of cedar beams (6:36)
  const run = (a0, a1, c0, c1) => { for (let i = 0; i < 3; i++) { const o = i * 0.05; block(b, M.stone, a0 + (c1 - c0 > a1 - a0 ? o : 0), a1 - (c1 - c0 > a1 - a0 ? o : 0), i * 0.62, i * 0.62 + 0.612, c0 + (c1 - c0 > a1 - a0 ? 0 : o), c1 - (c1 - c0 > a1 - a0 ? 0 : o), 2.48, 0.04); }
    const alongX = a1 - a0 > c1 - c0, L = alongX ? a1 - a0 : c1 - c0, n = Math.round(L / 6); for (let i = 0; i < n; i++) for (const s of [0, 1]) { const u0 = (i / n) * L + 0.01, u1 = ((i + 1) / n) * L - 0.01, m = (alongX ? c0 : a0) + 0.14 + s * 0.52; alongX ? beam(b, M.beam, a0 + u0, a0 + u1, 1.86, 2.32, m, m + 0.49, 0) : beam(b, M.beam, m, m + 0.49, 1.86, 2.32, c0 + u0, c0 + u1, 0); } };
  run(x0, x1, z, z + t); run(x0, x1, -z - t, -z); run(x0 - t, x0, -z - t, z + t); run(x1, x1 + t, GATE, z + t); run(x1, x1 + t, -z - t, -GATE);
  // gate: two piers and a pair of doors covered with bronze, standing open (2 Chronicles 4:9)
  for (const s of [1, -1]) { block(b, M.stone, x1 - 0.35, x1 + t + 0.35, 0, 3.72, s > 0 ? GATE - 0.9 : -GATE - 0.9, s > 0 ? GATE + 0.9 : -GATE + 0.9, 2.48, 0.05); beam(b, M.beam, x1 - 0.45, x1 + t + 0.45, 3.72, 4.05, s * GATE - 1.05, s * GATE + 1.05, 0.05);
    const c = matrix({ p: [x1 - 0.42, 0, s * (GATE - 0.95)], r: [0, s * 0.12, 0] }); b.add(softBox(3.0, 3.1, 0.14, 0.02), M.bronze, c.clone().multiply(matrix({ p: [-1.5, 1.65, 0] })), 0.3); for (const y of [0.35, 1.2, 2.1, 2.95]) b.add(softBox(3.04, 0.14, 0.2, 0.03), M.bronze, c.clone().multiply(matrix({ p: [-1.5, y, 0] })), 0.3); }
  b.build(root);
  const f = new T.Mesh(worldUV(new T.PlaneGeometry(x1 - x0 + 2.4, 2 * z + 2.4).rotateX(-PI / 2).translate((x0 + x1) / 2, 0, 0), 1 / 6), M.pave); f.receiveShadow = true; root.add(f);
  const way = new T.Mesh(worldUV(new T.PlaneGeometry(9, 7).rotateX(-PI / 2).translate(x1 + 5, -0.02, 0), 1 / 6), M.pave); way.receiveShadow = true; root.add(way);
}

/** The house from outside: smooth pale stone without carving; side rooms on three sides (6:5-8); narrow windows above them (6:4). */
function houseOutside(root, roof, M, U) {
  const b = new Batch(), r = new Batch(), w = new Batch(), S = M.stone, W = WIN.w / 2;
  for (const s of [1, -1]) {
    const z0 = s > 0 ? ZI + 0.03 : -ZO, z1 = s > 0 ? ZO : -ZI - 0.03, side = (a, c, y0, y1) => block(b, S, a, c, y0, y1, z0, z1);
    side(WEST, 0, 0, WIN.y0); side(WEST, 0, WIN.y1, TOP); let x = 0; for (const c of WINDOWS) { side(c + W, x, WIN.y0, WIN.y1); x = c - W; } side(WEST, x, WIN.y0, WIN.y1);
    // fixed lattice in each window; a cedar frame lines the opening, so no stone shows inside
    for (const c of WINDOWS) { const f = (a0, a1, y0, y1, q0, q1) => beam(w, M.cedarIn, c + a0, c + a1, y0, y1, Math.min(s * q0, s * q1), Math.max(s * q0, s * q1), 0.012); f(-W, -W + 0.04, WIN.y0, WIN.y1, 4.5, 5.86); f(W - 0.04, W, WIN.y0, WIN.y1, 4.5, 5.86); f(-W, W, WIN.y0, WIN.y0 + 0.04, 4.5, 5.86); f(-W, W, WIN.y1 - 0.04, WIN.y1, 4.5, 5.86); for (const q of [-0.17, 0.17]) f(q - 0.022, q + 0.022, WIN.y0, WIN.y1, 5.5, 5.55); for (let i = 1; i < 5; i++) { const y = mix(WIN.y0, WIN.y1, i / 5); f(-W, W, y - 0.022, y + 0.022, 5.49, 5.56); } }
    // side rooms, three storeys behind one plain wall with small openings
    const a0 = s > 0 ? ZO : -WING, a1 = s > 0 ? WING : -ZO; block(b, S, WEST - 4.1, -4.9, 0, WINGTOP - 0.35, a0, a1); block(r, S, WEST - 4.25, -4.75, WINGTOP - 0.35, WINGTOP, s > 0 ? ZO : -WING - 0.15, s > 0 ? WING + 0.15 : -ZO, 3.6, 0.05);
    for (let i = 0; i < 8; i++) for (const y of [1.15, 3.4, 5.65]) { const c = -7.5 - i * 3.9; if (s > 0 && i === 3 && y < 2) continue; /* the door is there */ beam(b, M.dark, c - 0.2, c + 0.2, y, y + 0.7, s > 0 ? WING - 0.05 : -WING - 0.012, s > 0 ? WING + 0.012 : -WING + 0.05, 0); }
  }
  // a plain course of stone marks each floor of the side rooms
  for (const y of [2.4, 4.68]) { for (const s of [1, -1]) block(b, S, WEST - 4.17, -4.83, y, y + 0.16, s > 0 ? WING : -WING - 0.07, s > 0 ? WING + 0.07 : -WING, 3.6); block(b, S, WEST - 4.17, WEST - 4.1, y, y + 0.16, -WING, WING, 3.6); for (const s of [1, -1]) block(b, S, -4.9, -4.83, y, y + 0.16, s > 0 ? ZO : -WING, s > 0 ? WING : -ZO, 3.6); }
  // door of the side rooms on the south, the right side of the house (6:8)
  beam(b, M.beam, -18.75, -17.15, 0, 2.5, WING - 0.06, WING + 0.07, 0.02); for (const q of [-18.98, -16.92]) block(b, S, q - 0.2, q + 0.2, 0, 2.55, WING, WING + 0.13, 3.6, 0.02); block(b, S, -19.25, -16.65, 2.55, 3.02, WING, WING + 0.16, 3.6, 0.02);
  block(b, S, WEST, WEST + 1.37, 0, TOP, -ZI, ZI); block(b, S, WEST - 4.1, WEST, 0, WINGTOP - 0.35, -ZO, ZO); block(r, S, WEST - 4.25, WEST, WINGTOP - 0.35, WINGTOP, -ZO, ZO, 3.6);
  // porch: open front, a stone lintel on cedar beams above (its height is not given in Kings; Chronicles has another figure)
  block(b, S, -1.5, 0, 11.7, TOP, -ZI, ZI); for (const [a, c] of [[-0.72, -0.06], [-1.44, -0.78]]) beam(b, M.beam, a, c, 11.14, 11.7, -ZI, ZI, 0.04);
  // wall between porch and main room, with the opening of the front door
  const d = DOOR.w / 2, dark = (a, c, y0, y1, z0, z1) => block(b, S, a, c, y0, y1, z0, z1); dark(-5.94, -4.56, 0, TOP, d, ZI); dark(-5.94, -4.56, 0, TOP, -ZI, -d); dark(-5.94, -4.56, DOOR.h, TOP, -d, d);
  // porch lined with plain gold (2 Chronicles 3:4)
  const G = M.goldPorch, P = (a, c, y0, y1, z0, z1) => block(b, G, a, c, y0, y1, z0, z1, 3); for (const s of [1, -1]) { P(-4.55, -0.55, 0.0, 11.14, s > 0 ? ZI - 0.03 : -ZI - 0.04, s > 0 ? ZI + 0.04 : -ZI + 0.03); P(-4.56, -4.5, 0, 11.7, s > 0 ? d : -ZI, s > 0 ? ZI : -d); } P(-4.56, -4.5, DOOR.h, 11.7, -d, d); P(-4.6, -1.44, 11.66, 11.72, -ZI, ZI);
  for (let i = 0; i < 3; i++) beam(r, M.beam, -4.5 + i, -4.15 + i, 11.3, 11.68, -ZI, ZI);
  for (const s of [1, -1]) P(-5.0, -4.5, 0, DOOR.h, s > 0 ? d - 0.018 : -d - 0.02, s > 0 ? d + 0.02 : -d + 0.018); P(-5.0, -4.5, DOOR.h - 0.018, DOOR.h + 0.02, -d, d);
  // frame of the front door
  for (const s of [1, -1]) beam(b, G, -4.62, -4.36, 0, DOOR.h + 0.3, s > 0 ? d - 0.02 : -d - 0.3, s > 0 ? d + 0.3 : -d + 0.02); beam(b, G, -4.62, -4.36, DOOR.h - 0.02, DOOR.h + 0.32, -d, d);
  // roof: flat, with a plain edge of stone
  block(r, S, WEST - 0.18, 0.18, TOP, TOP + 0.45, -ZO - 0.18, ZO + 0.18, 3.6, 0.05); b.build(root); w.build(root); r.build(roof);
}

/** Jachin and Boaz (7:15-22): shaft 18 cubits, capital 5, twelve round. Nets, seven chains, two rows of a hundred pomegranates each, lily work. */
function pillars(root, M, fine) {
  const b = new Batch(), poms = [], H = 8.1, R = 0.86, m = M.bronze, prof = [[0.86, 0], [0.95, 0.1], [1.12, 0.36], [1.22, 0.66], [1.2, 0.95], [1.06, 1.2], [0.9, 1.34], [0.86, 1.42]], rad = (y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) { const [r0, y0] = prof[i - 1], [r1, y1] = prof[i]; return mix(r0, r1, smooth(0, 1, (y - y0) / (y1 - y0)) * 0.5 + 0.5 * ((y - y0) / (y1 - y0))); } return 0.86; };
  const petal = (len, wid, a0, bend) => { const g = new T.PlaneGeometry(1, 1, 4, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = 1 - (p.getY(i) + 0.5), t = 1 - v, u = p.getX(i) * 2, w = wid * Math.sin(Math.min(1, t * 0.78 + 0.26) * PI) ** 0.75 * (t > 0.99 ? 0.12 : 1); let r = 0, y = 0; const n = 8; for (let k = 0; k < n; k++) { const a = a0 + bend * ((k + 0.5) / n) * t; r += Math.sin(a) * (len * t) / n; y += Math.cos(a) * (len * t) / n; } p.setXYZ(i, r + 0.05 * u * u * w * -1, y, u * w); } g.computeVertexNormals(); return g; };
  for (const s of [1, -1]) { const X = 1, Z = s * 3, at = (o = {}) => ({ ...o, p: [X + (o.p?.[0] ?? 0), o.p?.[1] ?? 0, Z + (o.p?.[2] ?? 0)] });
    b.add(lathe([[0, 0], [1.12, 0], [1.14, 0.1], [1.12, 0.22], [1.0, 0.3], [0.93, 0.42], [R, 0.5], [R * 0.995, 3], [R * 0.985, H - 0.36], [0.92, H - 0.32], [0.94, H - 0.24], [0.92, H - 0.16], [0.86, H - 0.1], [0.86, H]], fine ? 56 : 36), m, at(), 0.35);
    b.add(lathe(prof.map(([r, y]) => [r - 0.03, y + H]), fine ? 56 : 36), m, at(), 0.35);
    // the net: cords crossing over the bowl
    const N = fine ? 26 : 20; for (let i = 0; i < N; i++) for (const q of [1, -1]) { const pts = []; for (let k = 0; k <= 6; k++) { const y = 0.12 + (k / 6) * 1.16, a = (i / N) * 2 * PI + q * k * 0.115; pts.push([Math.cos(a) * (rad(y) + 0.0), H + y, Math.sin(a) * (rad(y) + 0.0)]); } b.add(tube(pts, 0.017, 7, 3), m, at()); }
    for (const y of [0.12, 1.28]) b.add(new T.TorusGeometry(rad(y) + 0.015, 0.035, 6, 48), m, at({ p: [0, H + y, 0], r: [PI / 2, 0, 0] }));
    // seven chains hang in loops round the capital
    for (let i = 0; i < 7; i++) { const pts = []; for (let k = 0; k <= 10; k++) { const a = ((i + k / 10) / 7) * 2 * PI, y = 0.98 - 0.5 * Math.sin((k / 10) * PI); pts.push([Math.cos(a) * (rad(y) + 0.045), H + y, Math.sin(a) * (rad(y) + 0.045)]); } const g = tube(pts, 0.032, 44, 5), p = g.attributes.position, c = new T.CatmullRomCurve3(pts.map((q) => V(...q))); for (let k = 0; k < p.count; k++) { const u = Math.floor(k / 6) / 44, o = c.getPointAt(clamp(u)), f = 0.55 + 0.6 * Math.abs(Math.sin(u * 22 * PI)); p.setXYZ(k, mix(o.x, p.getX(k), f), mix(o.y, p.getY(k), f), mix(o.z, p.getZ(k), f)); } g.computeVertexNormals(); b.add(g, m, at()); }
    for (const y of [0.2, 1.2]) for (let i = 0; i < 100; i++) { const a = (i / 100) * 2 * PI, r = rad(y) + 0.045; poms.push({ p: [X + Math.cos(a) * r, H + y - 0.02, Z + Math.sin(a) * r], s: 1 }); }
    // lily work at the top
    b.add(lathe([[0.8, 1.38], [0.72, 1.55], [0.74, 1.75], [0, 1.75]].map(([r, y]) => [r, y + H]), 28), m, at(), 0.4);
    for (const [n, len, wid, a0, bend, o] of [[8, 1.02, 0.36, 0.1, 1.5, 0], [8, 0.95, 0.33, 0.0, 0.75, 0.5]]) for (let i = 0; i < n; i++) { const a = ((i + o) / n) * 2 * PI; b.add(petal(len, wid, a0, bend), M.petal, at({ p: [Math.cos(a) * 0.68, H + 1.36, Math.sin(a) * 0.68], r: [0, -a, 0] })); }
  }
  const o = new T.Group(); o.name = 'pillars'; b.build(o); for (const c of o.children) c.castShadow = false; o.add(shade(new T.CylinderGeometry(0.86, 0.9, 8.3, 14).translate(0, 4.15, 0), [-3, 3].map((z) => ({ p: [1, 0, z] }))), shade(new T.CylinderGeometry(1.25, 1.0, 1.9, 12).translate(0, 9.2, 0), [-3, 3].map((z) => ({ p: [1, 0, z] })))); const pom = new T.SphereGeometry(0.032, 6, 4); const small = instances(pom, m, poms, { cast: false }); small.name = 'small'; o.add(small); root.add(o); return { group: o, count: poms.length };
}

/** The bronze altar, 20 x 20 x 10 cubits (2 Chronicles 4:1). Horns, ledge, ramp and wood are the model's own. */
function altar(root, M, rnd, ember) {
  const g = new T.Group(); g.position.set(ALTAR[0], 0, ALTAR[1]); root.add(g); const b = new Batch(), m = M.soot, S = 4.5, H = 4.5;
  const plate = (w, h, d, x, y, z, r = 0.05) => b.add(softBox(w, h, d, r), m, { p: [x, y, z] }, 0.28);
  for (const s of [1, -1]) {
    // each side: four plates between ribs, a ledge halfway, a rim
    for (let i = 0; i < 4; i++) { const c = -S + 0.28 + 1.055 + i * 2.11; for (const [y, h] of [[1.24, 1.92], [3.28, 1.72]]) { plate(2.06, h, 0.16, c, y, s * (S - 0.2)); plate(0.16, h, 2.06, s * (S - 0.2), y, c); } }
    for (let i = 0; i <= 4; i++) { const c = -S + 0.28 + i * 2.11; plate(0.24, 4.2, 0.3, c, 2.1, s * (S - 0.16)); plate(0.3, 4.2, 0.24, s * (S - 0.16), 2.1, c); }
    plate(9.1, 0.3, 0.4, 0, 0.15, s * (S - 0.15)); plate(0.4, 0.3, 9.1, s * (S - 0.15), 0.15, 0); plate(9.3, 0.2, 0.55, 0, 2.3, s * (S - 0.12)); plate(0.55, 0.2, 9.3, s * (S - 0.12), 2.3, 0); plate(9.0, 0.36, 0.62, 0, H - 0.18, s * (S - 0.31), 0.07); plate(0.62, 0.36, 9.0, s * (S - 0.31), H - 0.18, 0, 0.07);
    for (let i = 0; i <= 4; i++) for (const y of [0.55, 1.1, 1.65, 2.75, 3.25, 3.75]) { const c = -S + 0.28 + i * 2.11; b.add(new T.SphereGeometry(0.055, 6, 4), m, { p: [c, y, s * (S - 0.0)] }); b.add(new T.SphereGeometry(0.055, 6, 4), m, { p: [s * (S - 0.0), y, c] }); }
    for (const q of [1, -1]) { // horns at the corners, leaning outward a little
      const h = new T.CylinderGeometry(0.17, 0.46, 0.8, 4, 4), p = h.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 0.8 + 0.5; p.setX(i, p.getX(i) + 0.14 * t * t); } h.rotateY(-PI / 4 * 1); h.computeVertexNormals(); b.add(h.toNonIndexed(), m, { p: [s * (S - 0.42), H + 0.38, q * (S - 0.42)], r: [0, Math.atan2(-q, s) + PI / 4, 0] }, 0.3); }
  }
  b.add(new T.BoxGeometry(8, 0.5, 8), M.rock, { p: [0, H - 0.5, 0] }, 0.3);
  // ramp on the south side
  const ramp = new T.BufferGeometry(), L = 9.4, w = 1.7, h = H - 0.32, P = [[-w, 0, L], [w, 0, L], [w, h, 0], [-w, h, 0], [-w, 0, 0], [w, 0, 0]], tri = [[0, 1, 2], [0, 2, 3], [1, 5, 2], [4, 0, 3]]; ramp.setAttribute('position', new T.Float32BufferAttribute(tri.flat().flatMap((i) => P[i]), 3)); ramp.computeVertexNormals(); b.add(worldUV(ramp, 1 / 3.6), M.stone, { p: [0, 0, S - 0.02] });
  const sl = Math.atan2(h, L), len = Math.hypot(h, L); for (const s of [1, -1]) b.add(softBox(0.3, 0.36, len, 0.05), M.stone, { p: [s * w, h / 2 + 0.1, S + L / 2 - 0.02], r: [sl, 0, 0] }, 0.3);
  // wood laid crosswise, and coals
  for (let i = 0; i < 24; i++) { const lay = Math.floor(i / 8), q = (i % 8) - 3.5; b.add(new T.CylinderGeometry(0.17, 0.21, rnd.range(5, 6), 7), ember, { p: [lay % 2 ? q * 0.72 : 0, H - 0.05 + lay * 0.32, lay % 2 ? 0 : q * 0.72], r: lay % 2 ? [PI / 2, 0, rnd.range(-0.08, 0.08)] : [0, rnd.range(-0.08, 0.08), PI / 2] }, 0.3); }
  b.build(g); const lump = new T.IcosahedronGeometry(0.24, 0); g.add(instances(lump, ember, Array.from({ length: 90 }, () => { const x = rnd.range(-3.4, 3.4), z = rnd.range(-3.4, 3.4); return { p: [x, H - 0.16, z], r: [rnd.range(0, 3), rnd.range(0, 3), 0], s: rnd.range(0.7, 1.5) }; }), { cast: false })); return g;
}

/** An ox at rest, 1.3 high at the shoulder, looking toward +x. */
function ox(cell) {
  const { egg, limb, join } = sdf, sides = (f) => [1, -1].map(f);
  const trunk = join(0.13, egg(-0.28, 0.93, 0, 0.62, 0.33, 0.265), egg(0.22, 0.98, 0, 0.36, 0.36, 0.26), egg(-0.72, 0.96, 0, 0.27, 0.28, 0.24), egg(0.2, 1.2, 0, 0.24, 0.13, 0.11), limb([0.36, 1.03, 0], [0.74, 1.22, 0], 0.235, 0.17), limb([0.36, 0.76, 0], [0.7, 1.0, 0], 0.11, 0.06));
  const head = join(0.055, egg(0.84, 1.27, 0, 0.165, 0.145, 0.128), limb([0.88, 1.21, 0], [1.08, 1.0, 0], 0.105, 0.082), egg(1.1, 0.985, 0, 0.082, 0.072, 0.088), ...sides((s) => limb([0.79, 1.28, s * 0.12], [0.75, 1.24, s * 0.29], 0.052, 0.04)));
  const legs = [...sides((s) => join(0.05, limb([0.28, 0.82, s * 0.13], [0.31, 0.42, s * 0.145], 0.125, 0.072), limb([0.31, 0.42, s * 0.145], [0.3, 0.08, s * 0.145], 0.066, 0.064), egg(0.32, 0.05, s * 0.145, 0.082, 0.075, 0.07))), ...sides((s) => join(0.06, limb([-0.72, 0.84, s * 0.13], [-0.65, 0.5, s * 0.145], 0.165, 0.085), limb([-0.65, 0.5, s * 0.145], [-0.76, 0.08, s * 0.145], 0.074, 0.064), egg(-0.745, 0.05, s * 0.145, 0.082, 0.075, 0.07)))];
  const tail = limb([-0.95, 1.05, 0], [-0.99, 0.45, 0], 0.036, 0.05), f = join(0.05, join(0.035, trunk, ...legs), head, tail), g = new Batch(), o = new T.Group(); g.add(sculpt(f, [-1.12, -0.02, -0.42], [1.26, 1.62, 0.42], cell), null);
  if (cell < 0.1) for (const s of [1, -1]) { const c = [[0.8, 1.35, s * 0.05], [0.83, 1.42, s * 0.18], [0.88, 1.5, s * 0.27], [0.95, 1.63, s * 0.26]], h = tube(c, 1, 7, 6), p = h.attributes.position, q = new T.CatmullRomCurve3(c.map((v) => V(...v))); for (let i = 0; i < p.count; i++) { const u = Math.floor(i / 7) / 7, a = q.getPointAt(u), r = mix(0.05, 0.006, u); p.setXYZ(i, a.x + (p.getX(i) - a.x) * r, a.y + (p.getY(i) - a.y) * r, a.z + (p.getZ(i) - a.z) * r); } h.computeVertexNormals(); g.add(h, null); }
  g.build(o); return o.children[0].geometry;
}
/** The Sea (7:23-26): ten cubits across, five high, on twelve oxen, three to each side, hind parts inward. */
function sea(root, M, sky, fine) {
  const g = new T.Group(); g.name = 'sea'; g.position.set(SEA[0], 0, SEA[1]); root.add(g); const b = new Batch(), Y = 1.24, n = fine ? 112 : 84;
  // cup shape whose rim opens like a lily: twelve petals
  const pts = [[0, 0], [1.05, 0.0], [1.45, 0.1], [1.78, 0.36], [1.95, 0.74], [2.0, 1.15], [2.0, 1.55], [2.05, 1.86], [2.16, 2.08], [2.25, 2.2], [2.27, 2.25], [2.21, 2.245], [2.1, 2.12], [1.985, 1.92], [1.93, 1.6], [1.92, 1.1], [1.82, 0.7], [0, 0.3]], bowl = lathe(pts, n), p = bowl.attributes.position, uv = bowl.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = smooth(1.8, 2.25, y), c = Math.abs(Math.cos(a * 6)) ** 0.7; const r = 1 + k * 0.055 * (c - 0.6); p.setXYZ(i, x * r, y - k * 0.13 * (1 - c), z * r); uv.setXY(i, uv.getX(i) * 6, y * 0.55); } bowl.computeVertexNormals(); b.add(bowl, M.cast, { p: [0, Y, 0] });
  // raised ribs run from the bowl into the petals
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; b.add(tube([[2.0, 1.62, 0], [2.07, 1.88, 0], [2.18, 2.06, 0], [2.29, 2.2, 0]], 0.022, 6, 5), M.cast, { p: [0, Y, 0], r: [0, a, 0] }); }
  for (const y of [1.1, 1.6]) b.add(new T.TorusGeometry(2.005, 0.022, 5, 72), M.cast, { p: [0, Y + y, 0], r: [PI / 2, 0, 0] });
  b.add(lathe([[0, 0], [1.3, 0], [1.34, 0.05], [1.3, 0.1], [0, 0.1]], 40), M.cast, { p: [0, Y - 0.09, 0] }, 0.4); b.add(lathe([[0, 0], [3.35, 0], [3.35, 0.05], [3.28, 0.09], [0, 0.09]], 48), M.stone, {}, 0.25); b.build(g);
  // two rows of gourds under the rim, cast with it (7:24)
  const gourd = new T.SphereGeometry(0.055, 6, 4); gourd.scale(1, 1.35, 0.85); const gourds = instances(gourd, M.cast, [1.26, 1.44].flatMap((y) => Array.from({ length: 100 }, (_, i) => { const a = ((i + (y > 1.3 ? 0.5 : 0)) / 100) * 2 * PI; return { p: [Math.cos(a) * 2.015, Y + y, Math.sin(a) * 2.015], r: [0, -a + PI / 2, 0] }; })), { cast: false }); gourds.name = 'small'; g.add(gourds);
  const herd = []; for (let k = 0; k < 4; k++) { const a = (k * PI) / 2; for (const o of [-0.74, 0, 0.74]) herd.push({ p: [Math.cos(a) * 1.98 + Math.sin(a) * o, 0.09, -Math.sin(a) * 1.98 + Math.cos(a) * o], r: [0, a + o * -0.06, 0] }); }
  g.add(instances(ox(fine ? 0.07 : 0.085), M.cast, herd, { cast: false })); g.add(shade(ox(0.12), herd));
  const w = new T.Mesh(new T.CircleGeometry(1.985, 48).rotateX(-PI / 2), own2(new T.ShaderMaterial({ uniforms: { ...sky, uSunCol: sky.uSunCol }, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform float uTime; uniform vec3 uSunCol; ${SKY} void main(){ vec2 q = vW.xz - vec2(${SEA[0].toFixed(1)}, ${SEA[1].toFixed(1)}); float r = length(q); vec3 v = normalize(vW - cameraPosition);
      float w1 = sin(q.x * 5.3 + q.y * 2.1 + uTime * .9), w2 = sin(q.y * 6.7 - q.x * 1.7 - uTime * .7), w3 = sin(r * 11. - uTime * 1.2); vec3 n = normalize(vec3(.022 * w1 + .012 * w3 * q.x / max(r, .1), 1., .022 * w2 + .012 * w3 * q.y / max(r, .1))), d = reflect(v, n); float f = .04 + .96 * pow(clamp(1. - dot(-v, n), 0., 1.), 5.);
      float day = 1. - uNight, deep = smoothstep(-2., -.3, -r); vec3 body = mix(vec3(.40, .29, .075), vec3(.050, .185, .105), deep) * (day * .86 + .14); // bronze seen through green water, darker toward the middle
      float ca = pow(clamp(.5 + .25 * (sin(q.x * 7.1 + uTime * .8 + 1.7 * sin(q.y * 4.3)) + sin(q.y * 8.3 - uTime * .6 + 1.5 * sin(q.x * 5.1))), 0., 1.), 5.); body += vec3(.42, .34, .13) * ca * day * (.35 + .65 * (1. - deep));
      vec3 up = normalize(vec3(d.x, abs(d.y) + 1e-3, d.z)), rim = vec3(.50, .29, .11) * day; vec3 mir = mix(rim, skyAt(up) * vec3(.62, .74, .52), smoothstep(.14, .5, up.y));
      vec3 c = body * (1. - f) + mir * (f + .05) + uSunCol * min(pow(max(dot(up, uSunDir), 0.), 260.) * 2.2, 2.4) * day; c *= mix(.5, 1., smoothstep(-1.985, -1.72, -r)); gl_FragColor = vec4(max(c, 0.), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }))); w.position.y = Y + 1.93; g.add(w); return g;
}
const own2 = (x) => x;

/** Ten stands of bronze with basins (7:27-39): 4 x 4 x 3 cubits, four wheels, panels with lions, oxen and cherubim. */
function standShape(M, fine) {
  const b = new Batch(), m = M.bronze, box = (w, h, d, x, y, z, r = 0.02) => b.add(fine && w * h * d > 0.012 ? softBox(w, h, d, r) : new T.BoxGeometry(w, h, d), m, { p: [x, y, z] }, 0.5), S = 0.9, Y0 = 0.52, Y1 = Y0 + 1.35 - 0.02, n = fine ? 20 : 12;
  for (const x of [1, -1]) for (const z of [1, -1]) { box(0.13, Y1 - 0.3, 0.13, x * (S - 0.065), (Y1 + 0.3) / 2, z * (S - 0.065)); }
  for (const s of [1, -1]) { for (const [y, h] of [[Y0 + 0.06, 0.12], [Y0 + 0.36, 0.07], [Y1 - 0.06, 0.14]]) { box(1.8, h, 0.11, 0, y, s * (S - 0.055)); box(0.11, h, 1.58, s * (S - 0.055), y, 0); }
    // relief panel on every side, and a lower band with garlands
    const pg = new T.PlaneGeometry(1.56, 0.8), y = Y0 + 0.8; b.add(pg, M.panel, { p: [0, y, s * (S - 0.075)], r: [0, s > 0 ? 0 : PI, 0] }); b.add(pg, M.panel, { p: [s * (S - 0.075), y, 0], r: [0, (s * PI) / 2, 0] });
    if (fine) for (let i = 0; i < 6; i++) { const c = -0.66 + i * 0.264; for (const q of [0, 1]) b.add(tube([[-0.12, 0.09, 0], [-0.06, 0.0, 0.012], [0, -0.03, 0.018], [0.06, 0.0, 0.012], [0.12, 0.09, 0]], 0.017, 6, 4), m, q ? { p: [s * (S - 0.05), Y0 + 0.21, c], r: [0, (s * PI) / 2, 0] } : { p: [c, Y0 + 0.21, s * (S - 0.05)], r: [0, s > 0 ? 0 : PI, 0] }); } }
  // axles and wheels like chariot wheels: rim, hub, eight spokes
  for (const x of [1, -1]) { b.add(new T.CylinderGeometry(0.045, 0.045, 2.16, 8), m, { p: [x * 0.52, 0.34, 0], r: [PI / 2, 0, 0] }, 0.5); for (const z of [1, -1]) { const at = (q) => matrix({ p: [x * 0.52, 0.34, z * 0.985] }).multiply(matrix(q)); box(0.1, 0.34, 0.1, x * 0.52, 0.46, z * 0.8);
    b.add(new T.TorusGeometry(0.295, 0.045, fine ? 6 : 4, n), m, at({})); b.add(new T.CylinderGeometry(0.085, 0.085, 0.19, 10), m, at({ r: [PI / 2, 0, 0] })); for (let i = 0; i < 4; i++) b.add(new T.CylinderGeometry(0.02, 0.02, 0.56, 5), m, at({ r: [0, 0, (i * PI) / 4] })); } }
  box(1.8, 0.06, 1.8, 0, Y1, 0); // top plate, ring, basin
  b.add(lathe([[0.62, 0], [0.7, 0], [0.72, 0.03], [0.68, 0.07], [0.68, 0.17], [0.72, 0.2], [0.7, 0.23], [0.6, 0.23]], n + 6), m, { p: [0, Y1 + 0.02, 0] }, 0.5); for (const x of [1, -1]) for (const z of [1, -1]) b.add(tube([[x * 0.84, 0, z * 0.84], [x * 0.68, 0.13, z * 0.68], [x * 0.48, 0.13, z * 0.48]], 0.045, 5, 5), m, { p: [0, Y1, 0] });
  b.add(lathe([[0, 0.02], [0.4, 0.03], [0.68, 0.14], [0.84, 0.3], [0.885, 0.42], [0.93, 0.455], [0.925, 0.48], [0.86, 0.47], [0.81, 0.3], [0.64, 0.17], [0, 0.09]], n + 14), m, { p: [0, Y1 + 0.18, 0] }, 0.5);
  const hold = new T.Group(); b.build(hold); return { parts: hold.children, water: Y1 + 0.52 };
}
function stands(root, M, fine, waterMat) {
  const out = {}, shapes = { 1: standShape(M, fine), '-1': standShape(M, false) }, row = (s) => STANDS.map((x, i) => ({ p: [x, 0.0, s * STANDZ], r: [0, Math.sin(x * 3 + s) * 0.03, 0] }));
  for (const s of [1, -1, 2]) { const far = s === 2, z = far ? 1 : s, g = new T.Group(); const { parts, water: wy } = shapes[far ? -1 : s]; /* 2 = the south row for the view from above */ for (const o of parts) g.add(instances(o.geometry, o.material, row(z), { cast: false })); g.add(shade(new T.BoxGeometry(1.75, 1.35, 1.75).translate(0, 1.2, 0), row(z)), shade(new T.CylinderGeometry(0.92, 0.7, 0.42, 12).translate(0, 2.22, 0), row(z))); g.add(instances(new T.CircleGeometry(0.83, 24).rotateX(-PI / 2), waterMat, STANDS.map((x) => ({ p: [x, wy, z * STANDZ] })), { cast: false })); root.add(g); out[s] = g; }
  return out;
}

/** Dark soft patches where things stand on the ground. list: [x, z, half x, half z, strength]. */
function contact(root, list, y = 0.02, soft = false) {
  const g = new T.PlaneGeometry(2, 2).rotateX(-PI / 2), m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vUv; varying float vK; void main(){ vUv = uv * 2. - 1.; vK = instanceMatrix[1][1]; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; varying float vK; void main(){ vec2 q = max(abs(vUv) - .5, 0.) * 2.; float d = clamp(1. - length(q), 0., 1.); gl_FragColor = vec4(.02, .012, .01, d * d * vK); }' });
  // indoors: round and brown; the long strips along the walls (strength up to .3) fade across only
  if (soft) m.fragmentShader = 'varying vec2 vUv; varying float vK; void main(){ float r = clamp(1. - length(vUv), 0., 1.), w = clamp(1. - abs(vUv.y), 0., 1.) * smoothstep(-1., -.96, -abs(vUv.x)), d = vK < .305 ? w : smoothstep(0., .85, r); gl_FragColor = vec4(.045, .020, .008, d * vK); }';
  const o = instances(g, m, list.map(([x, z, a, c, k = 0.6]) => ({ p: [x, y, z], s: [a, k, c] })), { cast: false, receive: false }); o.renderOrder = 1; root.add(o); return o;
}

/** A simple stand-in that throws the shadow of a detailed shape; it is not seen itself. */
function shade(g, places) { const o = instances(g, new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), places, { receive: false }); return o; }

// ---------------------------------------------------------------- inside: carved walls, floor, ceilings, doors
/** Flat wall of carved panels, `len` wide and `h` high, turned to +z, with openings [u0, u1, y0, y1]. Every second half repeat is mirrored. */
function carvedWall(len, h, holes = []) {
  const n = Math.round(len / CELL), us = new Set(), ys = new Set([0, h]); for (let i = 0; i <= n; i++) us.add((i * len) / n); for (let y = ROW; y < h; y += ROW) ys.add(y); for (const o of holes) { us.add(o[0]); us.add(o[1]); ys.add(Math.max(o[2], 0)); ys.add(o[3]); }
  const U = [...us].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b), pos = [], uv = [], nor = [], w = len / n;
  for (let i = 0; i < U.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
    const a = U[i], b = U[i + 1], c = Y[j], d = Y[j + 1], mu = (a + b) / 2, my = (c + d) / 2; if (b - a < 1e-5 || d - c < 1e-5 || holes.some((o) => mu > o[0] && mu < o[1] && my > o[2] && my < o[3])) continue;
    const k = Math.floor(mu / w), r = Math.floor(my / ROW), tu = (u) => { const f = u / w - k; return k % 2 ? 1 - f : f; }, tv = (y) => y / ROW - r, q = [[a, c], [b, c], [b, d], [a, c], [b, d], [a, d]];
    for (const [x, y] of q) { pos.push(x - len / 2, y, 0); uv.push(tu(x), clamp(tv(y), 0.002, 0.998)); nor.push(0, 0, 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); return g;
}
function rooms(house, roof, M) {
  const b = new Batch(), r = new Batch(), nx = (NAVE[0] + NAVE[1]) / 2, ix = (INNER[0] + INNER[1]) / 2, W = WIN.w / 2;
  const win = (flip) => WINDOWS.map((x) => { const u = (x - nx) * (flip ? -1 : 1) + 9; return [u - W, u + W, WIN.y0, WIN.y1]; });
  b.add(carvedWall(18, TOP, win(false)), M.wall, { p: [nx, 0, -ZI] }); b.add(carvedWall(18, TOP, win(true)), M.wall, { p: [nx, 0, ZI], r: [0, PI, 0] });
  b.add(carvedWall(9, TOP, [[4.5 - INDOOR.w / 2, 4.5 + INDOOR.w / 2, -1, INDOOR.h]]), M.wall, { p: [NAVE[0], 0, 0], r: [0, PI / 2, 0] }); b.add(carvedWall(9, TOP, [[4.5 - DOOR.w / 2, 4.5 + DOOR.w / 2, -1, DOOR.h]]), M.wall, { p: [NAVE[1], 0, 0], r: [0, -PI / 2, 0] });
  b.add(carvedWall(9, ROOM), M.wall, { p: [ix, 0, -ZI] }); b.add(carvedWall(9, ROOM), M.wall, { p: [ix, 0, ZI], r: [0, PI, 0] }); b.add(carvedWall(9, ROOM), M.wall, { p: [INNER[0], 0, 0], r: [0, PI / 2, 0] }); b.add(carvedWall(9, ROOM, [[4.5 - INDOOR.w / 2, 4.5 + INDOOR.w / 2, -1, INDOOR.h]]), M.wall, { p: [INNER[1], 0, 0], r: [0, -PI / 2, 0] });
  const fl = (x0, x1, z) => b.add(worldUV(new T.PlaneGeometry(x1 - x0, z * 2).rotateX(-PI / 2).translate((x0 + x1) / 2, 0.012, 0), 1 / 3), M.floor); fl(NAVE[0], NAVE[1], ZI); fl(INNER[0], INNER[1], ZI); fl(INNER[1], NAVE[0], INDOOR.w / 2); fl(NAVE[1], -4.5, DOOR.w / 2);
  // linings of the two passages
  const d = DOOR.w / 2, q = INDOOR.w / 2; for (const s of [1, -1]) { beam(b, M.gold, -6.0, -4.5, 0, DOOR.h, s > 0 ? d - 0.012 : -d - 0.03, s > 0 ? d + 0.03 : -d + 0.012, 0.004); beam(b, M.gold, -24.6, -24.0, 0, INDOOR.h, s > 0 ? q - 0.012 : -q - 0.03, s > 0 ? q + 0.03 : -q + 0.012, 0.004); }
  beam(b, M.gold, -6.0, -4.5, DOOR.h - 0.012, DOOR.h + 0.03, -d, d, 0.004); beam(b, M.gold, -24.6, -24.0, INDOOR.h - 0.012, INDOOR.h + 0.03, -q, q, 0.004);
  // frames: posts and lintel stand out from the wall
  const frame = (x, k, w, h) => { for (const [o, t] of [[0, 0.16], [0.16, 0.10]]) { for (const s of [1, -1]) beam(b, M.gold, Math.min(x, x + k * t), Math.max(x, x + k * t), 0, h + o + 0.16, s > 0 ? w + o : -w - o - 0.17, s > 0 ? w + o + 0.17 : -w - o, 0.02); beam(b, M.gold, Math.min(x, x + k * t), Math.max(x, x + k * t), h + o, h + o + 0.17, -w - o, w + o, 0.02); } };
  frame(-24, 1, q, INDOOR.h); frame(-24.6, -1, q, INDOOR.h); frame(-6, -1, d, DOOR.h);
  for (const [x, u] of [[NAVE[0], 1], [NAVE[1], -1], [INNER[0], 1], [INNER[1], -1]]) for (const s of [1, -1]) block(b, M.strip, Math.min(x - u * 0.02, x + u * 0.05), Math.max(x - u * 0.02, x + u * 0.05), 0, x < -24.1 ? ROOM : TOP, s > 0 ? ZI - 0.05 : -ZI - 0.02, s > 0 ? ZI + 0.02 : -ZI + 0.05, 3); // corner strips close the joints
  b.build(house);
  // ceilings: cedar beams and boards over the main room, gold over the inner room
  for (let i = 0; i < 12; i++) beam(r, M.cedarIn, -6.2 - i * 1.5 - 0.42, -6.2 - i * 1.5, 13.0, 13.42, -ZI, ZI, 0.03); for (const z of [-2.25, 0, 2.25]) beam(r, M.cedarIn, NAVE[0], NAVE[1], 13.12, 13.42, z - 0.16, z + 0.16, 0.02);
  for (let i = 0; i < 9; i++) beam(r, M.cedarIn, NAVE[0], NAVE[1], 13.4, 13.5, -4.5 + i, -3.51 + i, 0.01);
  r.add(worldUV(new T.PlaneGeometry(9, 9).rotateX(PI / 2).translate(ix, ROOM, 0), 1 / 3), M.gold); r.build(roof);
}

/** A door leaf that turns round its edge at x = 0. */
function leafMesh(w, h, u0, u1, back, front, side) {
  const g = new T.Group(), box = new T.BoxGeometry(w - 0.006, h, 0.06), uv = box.attributes.uv, n = box.attributes.normal; for (let i = 0; i < uv.count; i++) { const f = Math.abs(n.getZ(i)) > 0.5; uv.setXY(i, f ? mix(u0, u1, n.getZ(i) > 0 ? uv.getX(i) : 1 - uv.getX(i)) : 0.02, f ? uv.getY(i) : 0.5); }
  box.translate(w / 2, h / 2 + 0.02, 0); const a = new T.Mesh(box, back); a.castShadow = a.receiveShadow = true; g.add(a);
  if (front) { const p = new T.PlaneGeometry(w - 0.006, h), q = p.attributes.uv; for (let i = 0; i < 4; i++) q.setX(i, side > 0 ? mix(u0, u1, q.getX(i)) : mix(u1, u0, q.getX(i))); if (side < 0) p.rotateY(PI); p.translate(w / 2, h / 2 + 0.02, side * 0.034); const f = new T.Mesh(p, front); f.receiveShadow = true; g.add(f); }
  return g;
}
/** Front doors: two, each of two folding leaves (6:34). Inner doors: two of olive wood, covered with gold (6:31-32). */
function makeDoors(house, M) {
  const w = DOOR.w / 4, front = [1, -1].map((s) => { const a = leafMesh(w, DOOR.h - 0.05, 0, 0.5, M.leaf, M.goldDoor, s), b = leafMesh(w, DOOR.h - 0.05, 0.5, 1, M.leaf, M.goldDoor, s); a.position.set(DOOR.x, 0, s * DOOR.w / 2); b.position.x = w; a.add(b); house.add(a); return [a, b, s]; });
  const inner = [1, -1].map((s) => { const a = leafMesh(INDOOR.w / 2, INDOOR.h - 0.04, 0, 1, M.leaf); a.position.set(INDOOR.x + 0.06, 0, s * INDOOR.w / 2); house.add(a); return [a, s]; });
  // gold hinges, three to a leaf, and a ring
  for (const [a] of inner) { for (const y of [0.5, 2.25, 4.0]) { const h = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.3, 10), M.gold); h.position.set(0, y, 0.0); a.add(h); } }
  return {
    front: { open: 0, to: 0, set(v) { this.open = v; const e = smooth(0, 1, v); for (const [a, b, s] of front) { a.rotation.y = s * (PI / 2 + e * 1.52); b.rotation.y = -s * e * 3.0; } } },
    inner: { open: 0, to: 0, set(v) { this.open = v; const e = v * (2 - v) * 0.5 + v * 0.5; for (const [a, s] of inner) a.rotation.y = s * (PI / 2 - e * 2.05); } },
  };
}
function veilCloth(house, mat, clock) {
  const w = 2.9, h = 4.62, halves = [1, -1].map((s) => { const c = cloth(w / 2 + 0.03, h, mat, clock, { fold: 7.5, depth: 0.05, wind: 0.02, sag: 0.02, repeat: [1.45, 1], detail: 1.25, side: s }); c.position.set(-24.92 + s * 0.004, 0.06, (s * w) / 2); c.rotation.y = s * (PI / 2); house.add(c); return c; });
  return { open: 0, to: 0, meshes: halves, set(v) { this.open = v; const e = smooth(0, 1, v); halves.forEach((c) => { c.userData.cloth.uOpen.value = e; }); } };
}

// ---------------------------------------------------------------- vessels
/** Ten lampstands (7:49). The text names flowers and lamps and says nothing of branches: one shaft, one flower, one lamp. */
function lampstands(house, M, fine) {
  const b = new Batch(), g = M.gold, n = fine ? 28 : 18, petal = (len, wid, lean) => { const p = new T.PlaneGeometry(1, 1, 4, 5), a = p.attributes.position; for (let i = 0; i < a.count; i++) { const t = a.getY(i) + 0.5, u = a.getX(i) * 2, w = wid * Math.sin(Math.min(1, t * 0.8 + 0.2) * PI) ** 0.7 * (t > 0.99 ? 0.15 : 1); a.setXYZ(i, lean * t * t * len + 0.03 * u * u, t * len * (1 - 0.25 * t * lean), u * w); } p.computeVertexNormals(); return p; };
  b.add(lathe([[0, 0], [0.34, 0], [0.36, 0.03], [0.33, 0.07], [0.24, 0.1], [0.14, 0.2], [0.075, 0.38], [0.055, 0.5], [0, 0.5]], n), g, {}, 0.6);
  b.add(lathe([[0.05, 0.45], [0.085, 0.5], [0.085, 0.54], [0.048, 0.58], [0.038, 1.1], [0.07, 1.14], [0.07, 1.18], [0.036, 1.22], [0.032, 1.76], [0.06, 1.8], [0.06, 1.83], [0.03, 1.87], [0.03, 1.98], [0, 1.98]], n), g, {}, 0.6);
  for (const [k, len, wid, lean, o, y] of [[7, 0.27, 0.075, 0.95, 0, 1.92], [7, 0.24, 0.07, 0.62, 0.5, 1.95]]) for (let i = 0; i < k; i++) { const a = ((i + o) / k) * 2 * PI; b.add(petal(len, wid, lean), M.goldWing, { p: [Math.cos(a) * 0.03, y, Math.sin(a) * 0.03], r: [0, -a, 0] }); }
  const saucer = lathe([[0, 0.0], [0.05, 0], [0.1, 0.035], [0.135, 0.085], [0.125, 0.09], [0.08, 0.05], [0, 0.035]], n), p = saucer.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = smooth(0.01, 0.13, x); p.setXYZ(i, x * (1 + 0.32 * k), p.getY(i) + 0.012 * k, z * (1 - 0.6 * k * smooth(0.04, 0.08, p.getY(i)))); } saucer.computeVertexNormals(); b.add(saucer, g, { p: [0, 2.12, 0] });
  const hold = new T.Group(), out = new T.Group(); out.name = 'lamps'; b.build(hold); const places = []; for (let i = 0; i < 5; i++) for (const s of [1, -1]) places.push({ p: [LAMP.x0 - LAMP.dx * i, 0.012, s * LAMP.z], r: [0, (s * PI) / 2, 0] });
  for (const o of hold.children) out.add(instances(o.geometry, o.material, places)); house.add(out); return { group: out, at: places.map((q) => [q.p[0], 2.2, q.p[2] - Math.sign(q.p[2]) * 0.12]) };
}
function tableOfBread(house, M, rnd) {
  const g = new T.Group(); g.position.set(TABLE[0], 0.012, TABLE[1]); house.add(g); const b = new Batch(), m = M.gold, box = (w, h, d, x, y, z, r = 0.012) => b.add(softBox(w, h, d, r), m, { p: [x, y, z] }, 0.5);
  box(1.35, 0.05, 0.7, 0, 0.86, 0); box(1.39, 0.03, 0.74, 0, 0.9, 0); box(1.26, 0.12, 0.6, 0, 0.77, 0);
  for (const s of [1, -1]) { box(1.39, 0.05, 0.025, 0, 0.935, s * 0.358); box(0.025, 0.05, 0.69, s * 0.683, 0.935, 0); for (const z of [1, -1]) b.add(lathe([[0, 0], [0.05, 0], [0.052, 0.03], [0.03, 0.06], [0.026, 0.1], [0.036, 0.4], [0.046, 0.62], [0.034, 0.66], [0.044, 0.74], [0, 0.74]], 12), m, { p: [s * 0.58, 0, z * 0.25] }); }
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { const y = 0.915 + i * 0.062, l = lathe([[0, 0], [0.17, 0], [0.192, 0.014], [0.195, 0.032], [0.18, 0.054], [0.11, 0.062], [0, 0.064]], 18); b.add(l, M.bread, { p: [s * 0.32 + rnd.range(-0.008, 0.008), y, rnd.range(-0.01, 0.01)], r: [0, rnd.range(0, 6), 0], s: [1, 1, 1.25] }); }
  for (const s of [1, -1]) b.add(lathe([[0, 0], [0.03, 0], [0.028, 0.015], [0.055, 0.04], [0.06, 0.07], [0.05, 0.068], [0, 0.03]], 14), m, { p: [s * 0.32, 0.915 + 6 * 0.062, 0] }); b.add(lathe([[0, 0], [0.05, 0], [0.07, 0.05], [0.074, 0.1], [0.045, 0.17], [0.03, 0.2], [0.045, 0.23], [0, 0.2]], 16), m, { p: [0, 0.915, 0.12] }); b.build(g); return g;
}
function incenseAltar(house, M, ember, rnd) {
  const g = new T.Group(); g.position.set(INCENSE[0], 0.012, INCENSE[1]); house.add(g); const b = new Batch(), m = M.gold, box = (w, h, d, y, r = 0.015) => b.add(softBox(w, h, d, r), m, { p: [0, y, 0] }, 0.5); box(0.66, 0.92, 0.66, 0.5); box(0.76, 0.08, 0.76, 0.04); box(0.71, 0.05, 0.71, 0.1); box(0.76, 0.05, 0.76, 0.98); box(0.71, 0.04, 0.71, 0.94);
  for (const s of [1, -1]) { for (const y of [0.22, 0.84]) { b.add(softBox(0.52, 0.03, 0.02, 0.008), m, { p: [0, y, s * 0.335] }); b.add(softBox(0.02, 0.03, 0.52, 0.008), m, { p: [s * 0.335, y, 0] }); } for (const q of [1, -1]) { b.add(softBox(0.03, 0.62, 0.02, 0.008), m, { p: [q * 0.25, 0.53, s * 0.335] }); b.add(softBox(0.02, 0.62, 0.03, 0.008), m, { p: [s * 0.335, 0.53, q * 0.25] }); const h = new T.ConeGeometry(0.075, 0.15, 4, 1); h.rotateY(PI / 4); b.add(h, m, { p: [s * 0.32, 1.07, q * 0.32] }); } }
  b.add(lathe([[0, 0], [0.16, 0], [0.21, 0.035], [0.215, 0.06], [0.19, 0.055], [0, 0.03]], 24), m, { p: [0, 1.005, 0] }); b.build(g);
  g.add(instances(new T.IcosahedronGeometry(0.032, 0), ember, Array.from({ length: 40 }, () => { const r = 0.17 * Math.sqrt(rnd.next()), t = rnd.range(0, 6.28); return { p: [Math.cos(t) * r, 1.05 + rnd.range(0, 0.02), Math.sin(t) * r], r: [rnd.range(0, 3), rnd.range(0, 3), 0], s: rnd.range(0.7, 1.2) }; }), { cast: false })); return g;
}
/** Chains of gold in front of the inner room (6:21): two swags between hooks on the wall, above the doors. */
function chains(house, M) {
  const link = new T.TorusGeometry(0.05, 0.013, 5, 10); link.scale(1.35, 1, 1); const list = [], hook = [], X = -23.72;
  for (const [z0, z1, y, sag] of [[-1.75, 0, 5.35, 0.5], [0, 1.75, 5.35, 0.5]]) { const n = 26, at = (t) => [mix(z0, z1, t), y - sag * 4 * t * (1 - t)]; for (let i = 0; i <= n; i++) { const t = i / n, [z, h] = at(t), [za, ha] = at(clamp(t - 0.02)), [zb, hb] = at(clamp(t + 0.02)), a = Math.atan2(hb - ha, zb - za); list.push({ p: [X, h, z], r: [0, -PI / 2, a, 'YXZ'].slice(0, 3), tw: i % 2 }); } }
  for (const z of [-1.75, 0, 1.75]) hook.push([X, 5.35, z]);
  const m = new T.InstancedMesh(link, M.gold, list.length), q = new T.Matrix4(); list.forEach((l, i) => { q.makeRotationY(-PI / 2).multiply(new T.Matrix4().makeRotationZ(l.r[2])).multiply(new T.Matrix4().makeRotationX(l.tw ? PI / 2 : 0)); q.setPosition(...l.p); m.setMatrixAt(i, q); }); m.frustumCulled = false; house.add(m);
  const b = new Batch(); for (const [x, y, z] of hook) { b.add(new T.CylinderGeometry(0.028, 0.028, 0.32, 8), M.gold, { p: [x - 0.12, y + 0.03, z], r: [0, 0, PI / 2] }); b.add(new T.SphereGeometry(0.055, 12, 8), M.gold, { p: [x + 0.05, y + 0.03, z] }); b.add(lathe([[0, 0], [0.11, 0], [0.1, 0.03], [0, 0.05]], 16), M.gold, { p: [-23.99, y + 0.03, z], r: [0, 0, -PI / 2] }); }
  b.build(house);
}

/** One of the two great cherubim (6:23-28): ten cubits high, each wing five cubits, standing, turned to the main room. A statue; the face is a smooth surface. */
async function greatCherub(b, M, z0, cell) {
  const { limb, egg, join } = sdf;
  // an under-robe to the feet, a shorter wide-skirted coat over it, a sash with a hanging end, hair to the shoulders in locks
  const under = limb([0, 0.3, 0], [0, 1.5, 0], 0.42, 0.33), coat = join(0.12, limb([0, 0.8, 0], [0, 1.98, 0], 0.6, 0.29), limb([0, 1.98, 0], [0.02, 3.08, 0], 0.285, 0.3), limb([0, 3.26, -0.3], [0, 3.26, 0.3], 0.2)), sash = join(0.03, limb([0.29, 1.96, 0.05], [0.45, 1.55, 0.09], 0.07, 0.065), limb([0.45, 1.55, 0.09], [0.5, 1.16, 0.1], 0.065, 0.085));
  const sleeves = [1, -1].map((s) => join(0.08, limb([0, 3.24, s * 0.38], [0.1, 2.64, s * 0.52], 0.16, 0.15), limb([0.1, 2.64, s * 0.52], [0.38, 2.5, s * 0.44], 0.14, 0.15))), hands = [1, -1].map((s) => join(0.03, limb([0.4, 2.52, s * 0.43], [0.62, 2.6, s * 0.38], 0.066, 0.055), egg(0.7, 2.64, s * 0.36, 0.12, 0.045, 0.075)));
  const face = join(0.05, egg(0.1, 4.03, 0, 0.17, 0.235, 0.155), limb([0.02, 3.4, 0], [0.04, 3.85, 0], 0.125, 0.11)), hair = join(0.06, egg(-0.04, 4.13, 0, 0.225, 0.25, 0.225), limb([-0.1, 4.05, 0], [-0.17, 3.42, 0], 0.18, 0.2), ...[1, -1].map((s) => limb([-0.02, 4.0, s * 0.17], [0.0, 3.46, s * 0.23], 0.075, 0.1)));
  const feet = [1, -1].map((s) => egg(0.4, 0.07, s * 0.17, 0.2, 0.085, 0.1)), all = (p) => {
    const a = Math.atan2(p[2], p[0]), y = p[1], fold = (n, w) => 1 - Math.abs(Math.sin(a * n * 0.5 + w)) * 2; // sharp valleys between round folds
    const u = Math.max(under(p) + 0.034 * fold(18, 0.3), 0.06 - y) - (Math.abs(y - 0.16) < 0.05 ? 0.018 : 0), skirt = 1 - smooth(1.9, 2.05, y);
    let c = coat(p) + 0.042 * skirt * fold(13, 0.2 * Math.sin(y * 2)) + 0.016 * (1 - skirt) * (y < 3.2 ? 1 : 0) * Math.sin((y - Math.abs(p[2]) * 1.5) * 20); c = Math.max(c, 1.12 + 0.03 * Math.sin(a * 13) - y); // the hem of the coat stands clear of the robe
    if (Math.abs(y - 1.98) < 0.07) c -= 0.045;
    const sl = Math.min(sleeves[0](p), sleeves[1](p)) + 0.014 * Math.sin(y * 24 + p[0] * 18), h = hair(p) + 0.017 * Math.sin(Math.atan2(p[2], p[0] + 0.1) * 17 + 0.5 * Math.sin(y * 9)) - (Math.abs(y - 4.17 + p[0] * 0.1) < 0.035 ? 0.022 : 0);
    return Math.max(Math.min(u, c, sl, h, face(p), sash(p), hands[0](p), hands[1](p), feet[0](p), feet[1](p)), -y); };
  b.add(await sculptInParts(all, [-0.66, -0.06, -0.78], [0.9, 4.56, 0.78], cell), M.goldRough, { p: [CHERUB, 0.012, z0] }, 0.35);
  // wings: straight out to both sides; the feathers hang from the arm and turn outward toward the tip, which ends at 2.25
  const feather = (len, wid) => { const g = new T.PlaneGeometry(1, 1, 4, 6), p = g.attributes.position, V0 = [0, 0.2, 0.42, 0.62, 0.8, 0.93, 1], K = [0.7, 0.92, 1, 1, 0.9, 0.62, 0.14]; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, r = 6 - Math.floor(i / 5), v = V0[r]; p.setXYZ(i, u * wid * K[r] * 0.5, -v * len, (1 - Math.abs(u)) * 0.028 + 0.05 * v * v * len); } g.computeVertexNormals(); return g; };
  const arm = new T.CatmullRomCurve3([[0.2, 3.36], [0.62, 3.74], [1.18, 3.86], [1.7, 3.72], [2.0, 3.6]].map(([z, y]) => V(0, y, z)));
  for (const s of [1, -1]) {
    const w = matrix({ p: [CHERUB - 0.08, 0.012, z0], s: [1, 1, s] }), flip = s < 0;
    const put = (g, mat, m) => { g.applyMatrix4(m); if (flip) { g.scale(1, 1, -1); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 2]; ix[i + 2] = t; } } b.add(g, mat, { p: [CHERUB - 0.08, 0.012, z0] }, 0.35); };
    put(new T.TubeGeometry(arm, 24, 0.085, 9), M.goldRough, matrix()); void w;
    [[17, 2.0, 0.245, 0, 0], [15, 1.12, 0.235, 0.05, 0.05], [13, 0.56, 0.21, 0.09, 0.1]].forEach(([n, L, wd, lift, u0]) => { for (let i = 0; i < n; i++) { const u = mix(u0, 1, i / (n - 1)), q = arm.getPointAt(u), a = mix(-0.06, 1.42, u ** 1.7), room = 2.245 - q.z, len = Math.min(L * mix(0.82, 1, smooth(0, 0.45, u)), room / Math.max(Math.sin(Math.max(a, 0)), 0.05) + (Math.sin(a) < 0.12 ? 9 : 0)); const m = new T.Matrix4().makeTranslation(lift + i * 0.0035 + 0.05, q.y, q.z).multiply(new T.Matrix4().makeRotationX(-a)).multiply(new T.Matrix4().makeRotationY(PI / 2)); put(feather(len, wd * (u > 0.85 ? 0.8 : 1)), M.goldWing, m); } });
  }
}
/** The ark with its poles (8:6-9; Exodus 25:10-22). The poles point to the door, as their ends were seen from the main room. */
function ark(house, M) {
  const g = new T.Group(); g.position.set(ARK[0], 0.012, ARK[1]); house.add(g); const b = new Batch(), m = M.gold, box = (w, h, d, y, r = 0.015) => b.add(softBox(w, h, d, r), m, { p: [0, y, 0] }, 0.5);
  box(0.66, 0.6, 1.11, 0.42); box(0.72, 0.06, 1.17, 0.15); box(0.73, 0.06, 1.18, 0.7); box(0.7, 0.07, 1.15, 0.765, 0.02);
  for (const s of [1, -1]) { for (const y of [0.25, 0.6]) { b.add(softBox(0.02, 0.03, 0.98, 0.006), m, { p: [s * 0.335, y, 0] }); b.add(softBox(0.52, 0.03, 0.02, 0.006), m, { p: [0, y, s * 0.56] }); } for (const z of [-0.47, 0, 0.47]) b.add(softBox(0.02, 0.35, 0.03, 0.006), m, { p: [s * 0.335, 0.42, z] });
    b.add(new T.CylinderGeometry(0.038, 0.038, 5.8, 12), M.pole, { p: [1.35, 0.32, s * 0.64], r: [0, 0, PI / 2] }, 0.5); for (const e of [-1, 1]) b.add(new T.SphereGeometry(0.06, 12, 8), M.pole, { p: [1.35 + e * 2.9, 0.32, s * 0.64] });
    for (const x of [1, -1]) { b.add(softBox(0.12, 0.13, 0.12, 0.02), m, { p: [x * 0.29, 0.065, s * 0.51] }); b.add(new T.TorusGeometry(0.052, 0.015, 6, 14), m, { p: [x * 0.26, 0.32, s * 0.64], r: [0, PI / 2, 0] }); b.add(softBox(0.05, 0.05, 0.06, 0.01), m, { p: [x * 0.26, 0.37, s * 0.585] }); }
    // two small winged figures on the lid (Exodus 25:18-20), kept plain: they kneel toward each other and their wings arch over it
    const { limb, egg, join } = sdf, f = join(0.03, join(0.05, egg(-0.03, 0.07, 0, 0.14, 0.085, 0.12), limb([-0.05, 0.12, 0], [-0.01, 0.27, 0], 0.085, 0.075), limb([-0.01, 0.28, -0.055], [-0.01, 0.28, 0.055], 0.045)), ...[1, -1].map((q) => join(0.02, limb([0, 0.27, q * 0.075], [0.07, 0.19, q * 0.08], 0.034, 0.03), limb([0.07, 0.19, q * 0.08], [0.15, 0.24, q * 0.03], 0.03, 0.022))), join(0.015, egg(0.03, 0.4, 0, 0.052, 0.064, 0.05), limb([0.0, 0.4, 0], [-0.04, 0.3, 0], 0.05, 0.055)));
    b.add(sculpt(f, [-0.22, -0.01, -0.18], [0.22, 0.5, 0.18], 0.024), m, { p: [0.05, 0.8, s * 0.42], r: [0, (s * PI) / 2, 0], s: 1.15 });
    // the wings stand behind the bodies as seen from the door, rise from the shoulders and reach each other over the lid
    const arm = new T.CatmullRomCurve3([[0.45, 1.1], [0.5, 1.32], [0.42, 1.5], [0.24, 1.58], [0.05, 1.54]].map(([z, y]) => V(0, y, s * z)));
    for (const x of [-0.1, -0.2]) { b.add(new T.TubeGeometry(arm, 14, 0.022, 6), m, { p: [x, 0, 0] });
      for (const [n, L, lift] of [[11, 0.42, 0], [10, 0.22, 0.012]]) for (let i = 0; i < n; i++) { const u = mix(0.12, 0.97, i / (n - 1)), q = arm.getPointAt(u), a = mix(-0.55, 0.75, u), len = Math.min(L * mix(1, 0.6, u), (Math.abs(q.z) - 0.012) / Math.max(Math.sin(a), 0.02)), w = new T.PlaneGeometry(0.085, 1, 2, 3), p = w.attributes.position; // broad feathers, turned to the one who comes in
        for (let j = 0; j < p.count; j++) { const v = 0.5 - p.getY(j), e = v > 0.99 ? 0.25 : v > 0.6 ? 0.85 : 1; p.setXYZ(j, p.getX(j) * e, -v * len, 0.008 * (1 - Math.abs(p.getX(j)) / 0.045)); } w.computeVertexNormals(); b.add(w, M.goldWing, new T.Matrix4().makeTranslation(x + lift + i * 0.0015, q.y, q.z).multiply(new T.Matrix4().makeRotationX(s * a)).multiply(new T.Matrix4().makeRotationY(PI / 2))); } } }
  b.build(g); return g;
}

// ---------------------------------------------------------------- people: robes and gesture, never a face. They look toward +x.
const POSE = {
  stand: {}, talk: { elbowR: [0.2, 1.16, -0.3], handR: [0.46, 1.32, -0.2], elbowL: [0.08, 1.12, 0.25], handL: [0.24, 1.08, 0.04] },
  carry: { elbowL: [0.18, 1.08, 0.27], handL: [0.44, 1.14, 0.15], elbowR: [0.18, 1.08, -0.27], handR: [0.44, 1.14, -0.15], kneeL: [0.14, 0.52, 0.1], footL: [0.2, 0.05, 0.11], footR: [-0.16, 0.06, -0.11] },
  praise: { chest: [0, 1.31, 0], head: [0.0, 1.64, 0], elbowL: [0.16, 1.44, 0.36], handL: [0.26, 1.78, 0.34], elbowR: [0.16, 1.44, -0.36], handR: [0.26, 1.78, -0.34] },
  bow: { pelvis: [-0.1, 0.92, 0], chest: [0.2, 1.2, 0], head: [0.43, 1.38, 0], elbowL: [0.2, 0.98, 0.25], handL: [0.36, 0.86, 0.1], elbowR: [0.2, 0.98, -0.25], handR: [0.36, 0.86, -0.1] },
  trumpet: { chest: [0, 1.31, 0], head: [0.02, 1.64, 0], elbowL: [0.24, 1.34, 0.25], handL: [0.36, 1.6, 0.05], elbowR: [0.3, 1.34, -0.22], handR: [0.5, 1.63, -0.04] },
};
const WEAR = ['#b59a74', '#8f6a4e', '#77795f', '#9a5a44', '#5f6f86', '#c9b48c', '#7d5a52', '#94795a', '#5c6a70', '#ad8a5a', '#8b5a6a', '#6a5140'], WHITE = '#f4efe2';
/** list: {pose, x, z, to: [x, z], c, y, s}. White clothes get a white cap. */
async function people(parent, M, list, cell, long = false) {
  const groups = {}; for (const p of list) (groups[`${p.pose}|${p.c === WHITE}`] ??= []).push(p);
  for (const [k, l] of Object.entries(groups)) { await breathe(); const [pose, white] = k.split('|'); parent.add(instances(person(POSE[pose], cell, { mantle: white === 'true' ? 0 : 0.66, hair: white === 'true' ? '#ddd3bd' : '#2b1f18', long }), M.folk, l.map((p) => ({ p: [p.x, p.y ?? 0, p.z], r: [0, -Math.atan2(p.to[1] - p.z, p.to[0] - p.x), 0], s: p.s ?? 1, c: p.c })), { cast: false })); }
  parent.add(shade(new T.CylinderGeometry(0.13, 0.25, 1.7, 7).translate(0, 0.85, 0), list.map((p) => ({ p: [p.x, p.y ?? 0, p.z] }))));
  const brass = list.filter((p) => p.pose === 'trumpet'); if (brass.length) { const g = lathe([[0.012, 0], [0.014, 0.62], [0.03, 0.72], [0.07, 0.8], [0.06, 0.8], [0.012, 0.7]], 10); g.rotateZ(-PI / 2 + 0.12); g.translate(0.13, 1.61, 0); parent.add(instances(g, M.silver, brass.map((p) => ({ p: [p.x, p.y ?? 0, p.z], r: [0, -Math.atan2(p.to[1] - p.z, p.to[0] - p.x), 0] })), { cast: false })); }
}
const rampY = (z) => clamp(1 - (z - 4.5) / 9.4) * 4.18;
function dayPeople() {
  const P = (pose, x, z, to, c, o) => ({ pose, x, z, to, c, ...o });
  return [P('carry', 27.8, 8.6, [27.8, 0], WHITE, { y: rampY(8.6) }), P('carry', 28.5, 11.8, [28.5, 0], WHITE, { y: rampY(11.8) }), P('stand', 34.6, -2.6, [28, 0], WHITE), P('talk', 34.9, 11.6, [36.4, 12.6], WEAR[4]), P('stand', 36.3, 12.7, [34.9, 11.6], WEAR[3]),
    P('stand', 9.0, 14.6, [12, 11], WHITE), P('talk', 8.1, 13.9, [11, 11.5], WHITE), P('carry', -5.4, 13.9, [-8.8, 13], WHITE), P('stand', -11.8, 13.8, [-14.6, 12.4], WHITE), P('talk', -17.8, 13.3, [-20, 12.4], WHITE),
    P('stand', 2.6, -1.5, [0.8, -3], WEAR[5]), P('stand', 3.1, -2.5, [1, -2.8], WHITE), P('stand', 21, -7.5, [10, -5], WEAR[0]), P('talk', 20.2, -8.6, [21, -7.5], WEAR[7]), P('stand', 43, -6, [30, 0], WEAR[1]), P('talk', 41.8, -7.2, [43, -6], WEAR[9]), P('stand', 48.6, 2.2, [30, 0], WEAR[3])];
}
function feast(rnd) { // the priests have come out; singers and trumpets stand east of the altar (2 Chronicles 5:11-13); the people fill the court
  const l = [], add = (pose, x, z, c, to = [1, 0]) => l.push({ pose, x, z, c, to, s: rnd.range(0.95, 1.06) });
  for (let i = 0; i < 13; i++) { const a = -1.0 + i * 0.165, r = 8.2 + (i % 3) * 1.3; add(i % 4 === 1 ? 'praise' : 'stand', 2 + Math.cos(a) * r, Math.sin(a) * r * 0.85, WHITE, [0, 0]); }
  for (let i = 0; i < 12; i++) add('trumpet', 34.4 + (i % 2) * 1.1, -5.5 + i * 0.95, WHITE); for (let i = 0; i < 10; i++) add(i % 3 ? 'praise' : 'stand', 37.4 + (i % 2) * 1.1, -5 + i * 1.1, WHITE);
  const spots = []; for (let i = 0; i < 900 && spots.length < 46; i++) { const x = rnd.range(11.5, 23.4), z = rnd.range(-19, 5.5); if (Math.hypot(x - 27, z + 14.6) < 4.2 || Math.hypot(x - 12, z - 11) < 4.4 || Math.hypot(x - 17.4, z) < 2.4) continue; const t = Math.abs((x - 27) * 0.49 + (z + 14.6) * 0.872); if (t < 0.2 && x > 21) continue; if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 0.85)) continue; spots.push([x, z]); }
  spots.forEach(([x, z], i) => add(Math.hypot(x - 27, z + 14.6) < 8.5 ? 'stand' : ['stand', 'praise', 'stand', 'stand', 'talk'][i % 5], x, z, WEAR[(i * 5) % 12]));
  return l;
}

// ---------------------------------------------------------------- what the metal outside mirrors: sky above, pale paving and walls below
function skyLight(renderer, own, h) {
  const s = new T.Scene(), H = HOURS[h], v = (a) => ({ value: V(...a) });
  s.add(new T.Mesh(new T.SphereGeometry(20, 32, 20), new T.ShaderMaterial({ side: T.BackSide, uniforms: { uNight: { value: 0 }, uSunDir: v(H.sun), uZen: v(H.zen), uMid: v(H.mid), uLow: v(H.low), uGlow: v(H.glow), uCol: v(H.col), uK: { value: H.I * (0.1 + 0.75 * H.sun[1]) } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform vec3 uCol; uniform float uK; ${SKY} void main(){ vec3 d = normalize(vP), c = skyAt(d) * 1.15; c = mix(vec3(dot(c, vec3(.3, .55, .15))), c, .55); vec3 pave = vec3(.47, .39, .28) * (uCol * uK * .3 + uMid * .35);
      float wall = smoothstep(-.10, -.06, -abs(d.y - .02)); c = mix(c, pave * (.55 + .25 * sin(atan(d.z, d.x) * 5.)), wall * .8); c = mix(c, pave * 1.1, smoothstep(.0, .06, -d.y)); gl_FragColor = vec4(c, 1.); }` })));
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); own.add(rt); s.children[0].geometry.dispose(); s.children[0].material.dispose(); return rt.texture;
}
function dimLight(renderer, own) { const s = new T.Scene(); s.background = new T.Color(0.02, 0.0105, 0.004); const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s); pm.dispose(); own.add(rt); return rt.texture; }

// ---------------------------------------------------------------- the scene
export async function mountTemple(canvas, options = {}) {
  const { reducedMotion = false, onReady, onArrive, onQuality, onError } = options;
  const auto = !['high', 'low'].includes(options.quality), own = new Owner();
  let tier = auto ? guessQuality() : options.quality, dead = false, paused = false, raf = 0;

  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: tier === 'low', powerPreference: 'high-performance' }); } catch (e) { onError?.(e); throw e; }
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false;

  const fine = tier === 'high', rnd = random(23), scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.12, 3600), clock = { value: 0 };
  const sky = { uNight: { value: 0 }, uTime: clock, uSunDir: { value: V(0, 1, 0) }, uZen: { value: V(0, 0, 0) }, uMid: { value: V(0, 0, 0) }, uLow: { value: V(0, 0, 0) }, uGlow: { value: V(0, 0, 0) }, uSunCol: { value: V(1, 1, 1) } };
  const room = { uLamp: { value: 1 }, uOpenIn: { value: 0 }, uSeen: { value: 1 }, uDay: { value: 1 }, uFew: { value: 0 } };
  const baker = new Baker(renderer, own);
  await breathe(); const noise = baker.texture(256, 'void main(){ gl_FragColor = vec4(fbm(vUv, 5., 5), fbm(vUv + .3, 9., 4), cells(vUv, 9.).x, vnoise(vUv, vec2(40.))); }'), atlas = puffAtlas(baker, fine ? 512 : 256);
  const M = await makeMaterials(baker, tier, rnd, own, sky, room, noise);
  await breathe(); const envs = Object.fromEntries(['dawn', 'morning', 'noon', 'evening'].map((h) => [h, skyLight(renderer, own, h)])); envs.inside = envs.noon; await breathe(); const dim = dimLight(renderer, own);
  for (const m of Object.values(M)) if (m.userData.indoor) { m.envMap = dim; m.envMapIntensity = 1; }
  const ember = own.add(new T.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.95 })); // glowing wood and coal: dark crust, light in the cracks
  patch(ember, 'ember', { uniforms: { uTime: clock, uNoise: { value: noise } }, vertexHead: 'varying vec3 vE;', vertex: { begin_vertex: '@ vec4 ew = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n ew = instanceMatrix * ew;\n#endif\n vE = ew.xyz;' }, fragmentHead: 'varying vec3 vE; uniform sampler2D uNoise; uniform float uTime;', fragment: { emissivemap_fragment: '@ { float a = texture2D(uNoise, vE.xz * .27 + vE.y * .21).r, b = texture2D(uNoise, vE.zy * .4 + vE.x * .3 + uTime * .006).g, br = .8 + .2 * sin(uTime * 1.3 + vE.x * 5. + vE.z * 4.); float k = smoothstep(.44, .70, a * .6 + b * .5) * br; totalEmissiveRadiance += mix(vec3(.9, .07, .006), vec3(2.0, .5, .08), k) * k; }' } });

  // light: the sun (at night the moon), the sky, the fire on the altar. Lamplight inside is part of the materials.
  const sun = new T.DirectionalLight(0xffffff, 4); sun.castShadow = true; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05; sun.shadow.autoUpdate = false; scene.add(sun, sun.target);
  const fireL = new T.PointLight(0xff9a50, 0, 34, 1.8); fireL.position.set(ALTAR[0], 6.2, ALTAR[1]); const glowL = new T.PointLight(0xffa456, 0, 22, 1.7); glowL.position.set(-2.6, 3.2, 0); scene.add(fireL, glowL);

  // build
  const root = new T.Group(), afar = new T.Group(), court = new T.Group(), house = new T.Group(), roof = new T.Group(), day = new T.Group(), feastG = new T.Group(); root.add(afar, court, house, roof); court.add(day, feastG); scene.add(root);
  const dome = new T.Mesh(new T.SphereGeometry(3000, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...sky, uNoise: { value: noise }, uStar: { value: 0 }, uCloud: { value: 1 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform vec3 uSunCol; uniform float uTime, uStar, uCloud; ${SKY}
      float hs(vec3 q){ return fract(sin(dot(q, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 d = normalize(vP), c = skyAt(d); float a = max(dot(d, uSunDir), 0.), low = smoothstep(.0, .3, .3 - min(uSunDir.y, .3));
        vec2 q = d.xz / (max(d.y, 0.) + .20); float w = texture2D(uNoise, q * vec2(.09, .21) + uTime * .0004).r * .6 + texture2D(uNoise, q * vec2(.27, .62) + .3).g * .4;
        float ci = smoothstep(.46, .74, w) * smoothstep(.02, .16, d.y) * smoothstep(-.9, -.35, -d.y) * uCloud; vec3 lit = mix(vec3(.95, .97, 1.), mix(vec3(.50, .33, .42), vec3(1.2, .62, .34), smoothstep(.0, .8, dot(d, uSunDir) * .5 + .5)), low); c = mix(c, lit, ci * .5 * (1. - uNight * .96));
        c += uSunCol * 2.2 * smoothstep(.99955, .99985, a) * (1. - uNight);
        float n = clamp(max(uNight, uStar * smoothstep(.12, .6, d.y)), 0., 1.);
        if (n > .01) for (int i = 0; i < 2; i++) { vec3 g = d * (i == 0 ? 150. : 310.), id = floor(g); float r = hs(id); if (r > (i == 0 ? .993 : .990)) { float s = smoothstep(-.42, -0., -length(fract(g) - .5)); c += mix(vec3(1., .8, .62), vec3(.7, .82, 1.), fract(r * 713.)) * s * (i == 0 ? 1.6 : .6) * (.8 + .2 * sin(uTime * (.6 + r) + r * 900.)) * smoothstep(.02, .25, d.y) * n; } }
        float mq = dot(d, normalize(vec3(.35, .42, -.75))) * 3.2; c += vec3(.045, .046, .075) * exp(-mq * mq) * (.4 + 1.2 * texture2D(uNoise, d.xz * .8 + d.y).r) * uNight * smoothstep(0., .4, d.y);
        gl_FragColor = vec4(max(c, 0.), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  await breathe(); land(afar, M); await breathe(); const windowsLit = countryside(afar, M, rnd, fine);
  await breathe(); courtWalls(court, M); await breathe(); houseOutside(house, roof, M, sky); await breathe(); pillars(court, M, fine); await breathe(); altar(court, M, rnd, ember); await breathe(); const seaG = sea(court, M, sky, fine);
  await breathe(); const dish = own.add(new T.MeshStandardMaterial({ color: 0x3c5a52, roughness: 0.06, metalness: 0.0, envMapIntensity: 1.3 })), row = stands(court, M, fine, dish);
  await breathe(); const within = new T.Group(); await breathe(); house.add(within); await breathe(); rooms(within, roof, M); await breathe(); const doors = makeDoors(house, M); await breathe(); chains(within, M); await breathe(); ark(within, M); await breathe(); tableOfBread(within, M, rnd); await breathe(); incenseAltar(within, M, ember, rnd); await breathe(); const lamps = lampstands(within, M, fine);
  await breathe(); const veilMat = own.add(new T.MeshStandardMaterial({ map: veilDrawing(own, rnd, fine ? 512 : 384), roughness: 0.92, side: T.DoubleSide, envMap: dim })); await breathe(); veilMat.color.setScalar(1.75); await breathe(); lamplit(veilMat, room); await breathe(); const veil = veilCloth(within, veilMat, clock);
  { const b = new Batch(); for (const z of [2.27, -2.27]) await greatCherub(b, M, z, fine ? 0.054 : 0.064); b.add(new T.CylinderGeometry(0.035, 0.035, 3.1, 10), M.gold, { p: [-24.92, 4.72, 0], r: [PI / 2, 0, 0] }); for (const s of [1, -1]) { b.add(new T.SphereGeometry(0.07, 12, 8), M.gold, { p: [-24.92, 4.72, s * 1.57] }); b.add(new T.CylinderGeometry(0.025, 0.025, 0.36, 8), M.gold, { p: [-24.75, 4.72, s * 1.5], r: [0, 0, PI / 2] }); } b.build(within); }
  within.traverse((o) => { o.castShadow = false; });
  const platform = new T.Group(); court.add(platform);
  await people(day, M, dayPeople(), fine ? 0.056 : 0.07); await breathe(); const crowd = feast(rnd); await people(feastG, M, crowd, fine ? 0.078 : 0.09, true); await breathe(); contact(feastG, crowd.map((p) => [p.x, p.z, 0.5, 0.5, 0.85]));
  { const b = new Batch(); b.add(softBox(2.25, 1.35, 2.25, 0.05), M.bronze, { p: [17.4, 0.675, 0] }, 0.35); for (const y of [0.1, 1.25]) b.add(softBox(2.37, 0.16, 2.37, 0.04), M.bronze, { p: [17.4, y, 0] }, 0.35); b.build(platform); } // the platform of 2 Chronicles 6:13, still empty
  contact(court, [[ALTAR[0], 0, 5.6, 5.6, 0.7], [SEA[0], SEA[1], 3.9, 3.9, 0.55], ...STANDS.flatMap((x) => [[x, STANDZ, 1.5, 1.5, 0.75], [x, -STANDZ, 1.5, 1.5, 0.75]]), [1, 3, 1.7, 1.7, 0.7], [1, -3, 1.7, 1.7, 0.7], [-21, WING + 0.2, 19, 1.0, 0.5], [-21, -WING - 0.2, 19, 1.0, 0.5]]);
  contact(within, [...lamps.at.map((p) => [p[0], p[2], 0.62, 0.62, 0.42]), [TABLE[0], TABLE[1], 1.1, 0.75, 0.42], [INCENSE[0], 0, 0.72, 0.72, 0.45], [ARK[0], 0, 0.85, 1.1, 0.45], [CHERUB, 2.27, 1.0, 1.0, 0.45], [CHERUB, -2.27, 1.0, 1.0, 0.45], [-15, 4.42, 9.1, 0.5, 0.3], [-15, -4.42, 9.1, 0.5, 0.3], ...[1, -1].map((s) => [ARK[0] + 1.75, s * 0.7, 2.6, 0.2, 0.4])], 0.03, true);

  const small = []; root.traverse((o) => { if (o.name === 'small') small.push(o); });

  // fire, smoke, flames, dust, cloud
  const fire = flames(Array.from({ length: 17 }, (_, i) => { const t = i * 2.4, r = 2.9 * Math.sqrt(i / 17); return { p: [ALTAR[0] + Math.cos(t) * r, 4.75, ALTAR[1] + Math.sin(t) * r], w: rnd.range(1.7, 2.5), h: rnd.range(2.1, 3.5) * (1 - r * 0.13), seed: rnd.next(), wild: 1 }; }), clock, noise, 0.8);
  // by day a flame must cover the bright sky behind it, not only add to it
  Object.assign(fire.material, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, fragmentShader: fire.material.fragmentShader.replace('(.6 + core), 1.)', '(.6 + core), clamp(f * 1.25, 0., .94))') });
  const fireGlow = halos([{ p: [ALTAR[0], 6, 0], size: 17, color: '#ff6a1e', seed: 0.2 }], clock, 0.2);
  const smoke = plumes([{ p: [ALTAR[0] - 0.4, 5.9, -0.4], w: 17, h: 30, seed: 0.21 }, { p: [ALTAR[0] + 0.7, 5.7, 0.5], w: 13, h: 22, seed: 0.63 }], clock, noise, { color: '#7b7674', night: sky.uNight, from: 0.12, to: 0.34, lean: -0.3, alpha: 0.42, speed: 0.07, order: 6 });
  const back = plumes([{ p: [ALTAR[0], 4.6, 0], w: 9.5, h: 8.5, seed: 0.45 }], clock, noise, { color: '#2e2622', night: sky.uNight, from: 0.62, to: 0.42, lean: -0.12, alpha: 0.85, speed: 0.1, order: 6 }); // dark smoke behind the flames
  const lampFire = flames(lamps.at.map((p, i) => ({ p: [p[0], p[1] - 0.0, p[2]], w: 0.13, h: 0.34, seed: 0.13 + i * 0.137, wild: 0 })), clock, noise, 1), lampGlow = halos(lamps.at.map((p, i) => ({ p: [p[0], p[1] + 0.13, p[2]], size: 1.9, color: '#ff9a3d', seed: i * 0.31 })), clock, 0.3);
  const incense = plumes([{ p: [INCENSE[0], 1.08, 0], w: 1.9, h: 4.6, seed: 0.37 }], clock, noise, { color: '#cda880', night: { value: 0 }, from: 0.022, to: 0.2, alpha: 0.5, speed: 0.13 });
  // sunlight in the high windows shows only in the dust it meets: grains along the five beams, no sheets of light
  const beams = motes(fine ? 1500 : 600, [0, 0, 0, 1, 1, 1], clock, rnd, { size: fine ? 0.02 : 0.015, color: 0xffd9a0, light: [-15, 7, 0], reach: 400 });
  { const p = beams.geometry.attributes.position, S = HOURS.inside.sun; for (let i = 0; i < p.count; i++) { const x = WINDOWS[i % 5] + rnd.range(-0.4, 0.4), t = rnd.next() ** 0.9 * 9, y0 = rnd.range(9.0, 10.9); p.setXYZ(i, x - (S[0] / S[2]) * t, Math.max(0.3, y0 - (S[1] / S[2]) * t), 4.5 - t); } }
  const dust = motes(fine ? 300 : 110, [-23.8, 0.3, -4.2, -6.2, 7, 4.2], clock, rnd, { size: 0.012, light: [-15, 3, 0], reach: 60 });
  const cityGlow = halos(windowsLit, clock, 0);
  // the cloud (8:10-11): it fills the porch, comes out between the pillars and rises before the house
  const cl = [], C = (x, y, z, size, alpha) => cl.push({ p: [x, y, z], size, seed: rnd.next(), alpha, up: 0 });
  const kc = fine ? 1 : 0.7; for (let i = 0; i < 58 * kc; i++) C(rnd.range(-4.2, 0.6), rnd.range(0.3, 11.6), rnd.range(-4.2, 4.2), rnd.range(3.4, 5.6), 0.85);
  for (let i = 0; i < 34 * kc; i++) { const t = rnd.next(), x = 0.5 + t * 8.5; C(x, rnd.range(0.1, mix(7.5, 1.0, t ** 0.7)), rnd.range(-1, 1) * mix(3.6, 7.5, t), rnd.range(3.2, 5.2) * mix(1.05, 0.8, t), 0.7 * (1 - 0.6 * t)); }
  for (let i = 0; i < 40 * kc; i++) { const t = rnd.next(); C(rnd.range(-1.5, 2.4) - t * 3, 10.8 + t * 7.5, rnd.range(-1, 1) * mix(3.6, 5.2, t), rnd.range(3.4, 5) * (1 + t * 0.5), 0.6 * (1 - t * 0.85)); }
  for (const x of WINDOWS) for (const s of [1, -1]) for (let i = 0; i < 3; i++) C(x + rnd.range(-0.5, 0.5), 9.4 + i * 1.3, s * (6.1 + i * 0.45), 1.9 + i * 0.6, 0.5 - i * 0.14);
  // a puff whose plane cuts through a pillar shows a hard edge on it: such puffs move in front or behind
  for (const c of cl) for (const z of [-3, 3]) { const dx = c.p[0] - 1, dz = c.p[2] - z, d = dx * -0.878 + dz * 0.477, side = Math.abs(dx * 0.477 + dz * 0.878); if (Math.abs(d) < 1.4 && side < c.size * 0.55 + 1) { const m = (d < 0 ? -1.4 : 1.4) - d; c.p[0] += m * -0.878; c.p[2] += m * 0.477; } }
  cl.sort((a, b) => a.p[0] * 0.87 - a.p[2] * 0.5 - (b.p[0] * 0.87 - b.p[2] * 0.5));
  const cloudO = { sun: V(0.62, 0.72, -0.3).normalize(), lit: '#ffffff', shade: '#9aa3c4', night: sky.uNight };
  const cloud = puffs(cl, clock, atlas, noise, { ...cloudO, order: 5, keepOut: [[-34, -1, -4.4], [-5.6, 13.4, 4.4]] });
  const pour = puffs(Array.from({ length: fine ? 26 : 16 }, (_, i) => ({ p: [4.7, rnd.range(1, 5.5), rnd.range(-2.4, 1.6)], size: 3.6, seed: (i + 0.5) / (fine ? 26 : 16), alpha: 0.5 })), clock, atlas, noise, { ...cloudO, rise: 0.035, drift: [6, 2.2, -0.4], grow: [0.9, 2.1], order: 6 });
  const cloudGlow = halos([{ p: [0.6, 5.5, 0], size: 26, color: '#ffe9c8', seed: 0.4 }], clock, 0.16);
  const coalGlow = halos([{ p: [INCENSE[0], 1.08, 0], size: 0.75, color: '#ff5a18', seed: 0.6 }], clock, 0.55);
  scene.add(back, coalGlow, fire, fireGlow, smoke, lampFire, lampGlow, incense, beams, dust, cityGlow, cloud, pour, cloudGlow);

  // ---- state
  const walk = new Walk(STATIONS), look = dragLook(canvas, own); if (reducedMotion) clock.value = 20;
  const inset = { left: 0, bottom: 0 }, view = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 }, LAST = STATIONS.length - 1, now = { sun: V(0, 1, 0), col: V(1, 1, 1), I: 1, env: 1, exp: 1, star: 0, name: '' };
  let W = 1, H = 1, station = -1, s = 0, from = 0, to = 0, t = 1, dur = 1, aerial = false, arrive = null, night = 0, nightTo = 0, bloom = null, shadowDirty = 4, frames = 0, last = 0, sharp = 1, fade = 0, cutTo = null, shadowMode = '', tock = 0;
  const euler = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), m1 = new T.Matrix4(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), up = V(0, 1, 0), old = V(0, 0, 0);

  let ready = false;
  /** Another quality needs other shaders. The last picture stays until they are there. */
  async function change(q) {
    ready = false; tier = q; await prepare3d(renderer, scene, cam, TIERS[q].bloom ? bloom : null); if (dead) return;
    applyTier(); ready = true; start();
  }
  function applyTier() {
    const c = TIERS[tier]; renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, c.pixels) * sharp);
    if (sun.shadow.mapSize.x !== c.shadow) { sun.shadow.mapSize.set(c.shadow, c.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; } shadowDirty = 4;
    const canBloom = c.bloom && renderer.extensions.has('EXT_color_buffer_float');
    if (canBloom && !bloom) bloom = new Bloom(renderer, { strength: 0.17, threshold: 1.1 }); if (!canBloom && bloom) { bloom.dispose(); bloom = null; }
    room.uFew.value = tier === 'low' ? 1 : 0; lampGlow.material.uniforms.uGain.value = bloom ? 0.22 : 0.23; size();
  }
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setSize(W, H, false);
    const p = renderer.getPixelRatio(); bloom?.setSize(Math.round(W * p), Math.round(H * p));
    scene.traverse((o) => { if (o.material?.uniforms?.uPx) o.material.uniforms.uPx.value = H * p; });
  }
  // the page has buttons along the top; the subject is placed below them
  const head = () => (aerial ? 0 : Math.min(56, H * 0.08)), free = () => ({ w: Math.max(80, W - inset.left), h: Math.max(80, H - inset.bottom - head()) });
  /** Sets the lens so the free part of the screen shows `half` (tangent), with the subject in its middle. */
  function lensTo(half) {
    const f = free(), full = half * (H / f.h), lift = (inset.bottom - head()) / 2; cam.aspect = W / H; cam.fov = (Math.atan(Math.min(full, 2.4)) * 360) / PI;
    if (inset.left || lift) cam.setViewOffset(W, H, -inset.left / 2, lift, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix();
  }
  const all = [doors.front, doors.inner, veil];
  /** a, b: the stops at both ends of the walk (equal when standing). The front doors shut behind the visitor. */
  function setDoors(a, b, jump) {
    const lo = Math.min(a, b), hi = Math.max(a, b), inn = lo <= 4 && hi >= 5 && !jump; doors.front.to = !aerial && inn ? 1 : 0; doors.inner.to = aerial ? 0 : hi === 8 ? 1 : hi === 7 ? 0.5 : 0; veil.to = !aerial && hi === 8 ? 1 : 0;
    if (jump) { all.forEach((d) => d.set(d.to)); shadowDirty = 4; }
  }
  const hourName = (i) => (aerial ? 'noon' : i < 0 ? OPENING.hour : STATIONS[i].hour);
  function hour() {
    const i = Math.min(LAST - 1, Math.floor(s)), f = s - i, A = HOURS[hourName(station < 0 ? -1 : i)], B = HOURS[hourName(station < 0 ? -1 : f > 0 ? i + 1 : i)], enter = i === 4 && !aerial, k = f <= 0 || station < 0 ? 0 : enter ? smooth(0.5, 0.85, f) : smooth(0.1, 0.9, f), L = (a, b) => mix(a, b, k);
    const set = (u, a, b) => u.set(L(a[0], b[0]), L(a[1], b[1]), L(a[2], b[2])); set(now.sun, A.sun, B.sun); if (aerial) now.sun.set(0.3, 0.86, 0.42); now.sun.normalize(); set(now.col, A.col, B.col);
    for (const [u, p] of [['uZen', 'zen'], ['uMid', 'mid'], ['uLow', 'low'], ['uGlow', 'glow']]) set(sky[u].value, A[p], B[p]); sky.uSunDir.value.copy(now.sun); sky.uSunCol.value.copy(now.col); for (const p of ['I', 'env', 'exp', 'star']) now[p] = L(A[p], B[p]);
    const e = envs[hourName(station < 0 ? -1 : k > 0.5 ? i + 1 : i)]; if (scene.environment !== e) scene.environment = e;
  }

  function pose(dt) {
    const f = free(), ratio = f.w / f.h; cam.up.set(0, 1, 0);
    if (aerial) { // the whole court from above; on a tall screen east is at the bottom
      const tall = ratio < 1, half = 0.4, cx = 3, d = tall ? Math.max(56 / half, 29 / half / ratio) : Math.max(33 / half, 58 / half / ratio);
      view.pos.set(cx + (tall ? d * 0.1 : 0), d, tall ? 0 : d * 0.24); v1.set(cx, 0, tall ? 0 : 1); up.set(tall ? -1 : 0, 0, tall ? 0 : -1); view.quat.setFromRotationMatrix(m1.lookAt(view.pos, v1, up)); view.half = half;
    } else if (station < 0) {
      const a = reducedMotion ? 0 : clock.value * 0.018, o = OPENING; v1.set(o.pos[0] + 5 * Math.sin(a), o.pos[1] + 1.2 * Math.sin(a * 0.7), o.pos[2] - 16 * Math.sin(a)); view.pos.copy(v1); v2.set(...o.look); view.quat.setFromRotationMatrix(m1.lookAt(v1, v2, up.set(0, 1, 0)));
      view.half = lens({ pos: v1, look: v2, fit: ratio < 1 ? [30, 40] : [42, 24] }, ratio); if (ratio < 1) view.half = Math.min(view.half, 0.56);
    } else { walk.at(s, ratio, view); if (!reducedMotion) { const k = t < 1 ? Math.sin(PI * t) : 0; view.pos.y += Math.sin(clock.value * 0.9) * 0.008 + Math.abs(Math.sin(clock.value * 4.2)) * 0.018 * k; } }
    look.scale = clamp(view.half * 1.5, 0.35, 1); look.step(dt); cam.position.copy(view.pos); cam.quaternion.copy(view.quat);
    if (Math.abs(look.yaw) + Math.abs(look.pitch) > 1e-4) {
      if (aerial) { q1.setFromAxisAngle(v1.set(1, 0, 0), look.pitch * 0.35); cam.quaternion.multiply(q1); q1.setFromAxisAngle(v1.set(0, 1, 0), look.yaw * 0.35); cam.quaternion.multiply(q1); }
      else { euler.setFromQuaternion(view.quat); euler.y += look.yaw; euler.x = clamp(euler.x + look.pitch, -1.35, 1.35); euler.z = 0; cam.quaternion.setFromEuler(euler); }
    }
    lensTo(view.half); cam.updateMatrixWorld();
  }

  /** The shadow map covers the court, or only the house while the visitor is inside, so the light of the windows has clean edges. */
  function shadowBox() {
    const inside = !aerial && cam.position.x < -5.6 && station !== LAST, mode = inside ? 'in' : 'out', c = sun.shadow.camera; if (inside) sun.target.position.set(-16, 6, 0); else sun.target.position.set(6, 0, 0);
    sun.position.copy(now.sun).multiplyScalar(110).add(sun.target.position); if (mode !== shadowMode) { const r = inside ? [19, 13] : [54, 46]; Object.assign(c, { left: -r[0], right: r[0], top: r[1], bottom: -r[1], near: 20, far: 210 }); c.updateProjectionMatrix(); shadowMode = mode; shadowDirty = Math.max(shadowDirty, 1); }
    if (old.distanceToSquared(now.sun) > 1e-7 && (t === 1 || ++tock % 3 === 0)) { old.copy(now.sun); shadowDirty = Math.max(shadowDirty, 1); }
  }

  function light() {
    const n = night, T0 = clock.value, calm = reducedMotion ? 0 : 1, feastNow = station === LAST && !aerial, inside = !aerial && !feastNow && cam.position.x < -5.6, indoors = aerial ? 0 : smooth(-1, -7, cam.position.x), shut = doors.front.open === 0;
    const fl = 1 + calm * (0.022 * Math.sin(T0 * 1.7) + 0.014 * Math.sin(T0 * 2.9 + 1)), fl2 = 1 + calm * (0.04 * Math.sin(T0 * 2.6) + 0.03 * Math.sin(T0 * 4.1 + 2)); // lamplight breathes slowly
    sun.intensity = mix(now.I * (aerial ? 0.85 : 1), 0.42, n); sun.color.setRGB(mix(now.col.x, 0.28, n), mix(now.col.y, 0.40, n), mix(now.col.z, 0.78, n)); scene.environmentIntensity = mix(now.env, 0.15, n);
    fireL.intensity = 150 * fl2 * mix(0.14, 0.95, n) * (inside ? 0 : 1); glowL.intensity = inside || feastNow ? 0 : 26 * n * fl;
    if (feastNow) { glowL.intensity = 120; glowL.position.set(3.5, 6.5, -1); glowL.color.setRGB(0.95, 0.93, 1); } else { glowL.position.set(-2.6, 3.2, 0); glowL.color.set(0xffa456); }
    room.uLamp.value = fl * (aerial ? 2.6 : 1); room.uOpenIn.value = aerial ? 0.6 : doors.inner.open * (0.35 + 0.65 * veil.open); room.uSeen.value = aerial ? 3.5 : 1; room.uDay.value = 1 - n;
    renderer.toneMappingExposure = mix(now.exp, mix(1.45, 1.12, indoors), n) * (1 - fade);
    // only what can be seen is drawn
    const hideOut = inside && shut; afar.visible = !hideOut && !aerial || aerial; court.visible = !hideOut; day.visible = !feastNow; feastG.visible = feastNow; platform.visible = feastNow || aerial; row[2].visible = aerial; small.forEach((o) => { o.visible = !aerial && !(feastNow && o.parent === afar); }); const showIn = aerial || inside || !shut; within.visible = showIn; if (t < 1 && s > 4 && s < 5 && !aerial) { row[1].visible = row[-1].visible = seaG.visible = afar.visible = false; } else { row[1].visible = !feastNow && !aerial; row[-1].visible = seaG.visible = true; }
    lampFire.visible = lampGlow.visible = showIn; dust.visible = beams.visible = inside; dust.material.uniforms.uGain.value = 1.2; beams.material.uniforms.uGain.value = 2.6 * (1 - n); incense.visible = coalGlow.visible = showIn && !aerial;
    fire.visible = fireGlow.visible = !hideOut; smoke.visible = back.visible = !hideOut && !aerial; M.goldPorch.envMapIntensity = feastNow ? 0.45 : 1.7; M.goldPorch.color.set(feastNow ? 0x6e5a40 : 0xffe0b8); M.folk.envMapIntensity = feastNow ? 1.7 : 0.85; fireGlow.material.uniforms.uGain.value = mix(0.035, 0.2, n); cityGlow.visible = n > 0 && !inside && !aerial; cityGlow.material.uniforms.uGain.value = 0.55 * n; cloud.visible = pour.visible = cloudGlow.visible = feastNow; cloudGlow.material.uniforms.uGain.value = mix(0.10, 0.2, n) * (bloom ? 1 : 0.3); coalGlow.material.uniforms.uGain.value = bloom ? 0.5 : 0.2;
    dome.material.uniforms.uStar.value = now.star;
  }

  function draw(dt) {
    renderer.info.reset();
    if (nightTo !== night) { const d = dt / 5; night = reducedMotion ? nightTo : Math.abs(nightTo - night) <= d ? nightTo : night + Math.sign(nightTo - night) * d; sky.uNight.value = smooth(0, 1, night); }
    if (cutTo !== null) { fade = Math.min(1, fade + dt / 0.35); if (fade === 1) { const i = cutTo; cutTo = null; place(i); const f = arrive; arrive = null; f?.(); } } else if (fade > 0) fade = Math.max(0, fade - dt / 0.45);
    if (t < 1) { t = Math.min(1, t + dt / dur); s = from + (to - from) * (t * t * t * (t * (t * 6 - 15) + 10)); if (t === 1) { s = to; const f = arrive; arrive = null; f?.(); } }
    for (const d of all) if (d.open !== d.to) { const k = dt / 2.4; d.set(Math.abs(d.to - d.open) <= k || reducedMotion ? d.to : d.open + Math.sign(d.to - d.open) * k); if (d === doors.front && d.open === d.to) shadowDirty = Math.max(shadowDirty, 1); }
    hour(); pose(dt); light(); shadowBox(); sun.shadow.needsUpdate = shadowDirty > 0; if (shadowDirty > 0) shadowDirty--;
    if (!ready) return; // before the shaders are there: only light and lens are set
    if (bloom) bloom.render(scene, cam); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  }
  /** Stands at stop i at once. */
  function place(i) { station = i; look.yaw = look.pitch = 0; look.reset(); s = from = to = Math.max(i, 0); t = 1; setDoors(i, i, true); }
  // A slow device first drops to the low tier, then draws fewer pixels, down to half.
  const ease = () => { if (!auto) return; if (tier === 'high') api.setQuality('low'); else if (sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.25); applyTier(); } };
  let watch = frameWatch(42, ease);
  function tick(time) {
    if (dead) return; raf = 0; if (paused || document.hidden) return;
    raf = requestAnimationFrame(tick); const ms = last ? time - last : 16; last = time; const dt = Math.min(ms / 1000, 0.1);
    if (!reducedMotion) clock.value += dt; else if (frames < 4) clock.value += 0.001;
    try { draw(dt); } catch (e) { api.pause(); onError?.(e); return; }
    if (++frames === 3) onReady?.(); if (frames > 5) watch(ms);
  }
  const start = () => { if (ready && !raf && !dead && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const listen = (o, n, f) => { o.addEventListener(n, f); own.add({ dispose: () => o.removeEventListener(n, f) }); };
  listen(document, 'visibilitychange', start); listen(canvas, 'webglcontextlost', (e) => { e.preventDefault(); api.pause(); onError?.(new Error('WebGL context lost')); });
  const ro = new ResizeObserver(size); ro.observe(canvas); own.add({ dispose: () => ro.disconnect() });

  /** Ends a walk or a cut that is under way, so its promise is kept. */
  const settle = () => { if (cutTo !== null) { const i = cutTo; cutTo = null; fade = 0; place(i); } if (t < 1) { t = 1; s = from = to; } const f = arrive; arrive = null; f?.(); };
  const api = {
    stations: STATIONS.length,
    go(i, { jump = false } = {}) {
      i = Math.round(clamp(i, -1, LAST)); if (cutTo !== null) settle(); else { arrive?.(); arrive = null; } if (aerial) { api.setAerial(false); jump = true; }
      const far = station < 0 || i < 0 || Math.abs(i - station) > 1, scene9 = i !== station && (i === LAST || station === LAST);
      if (jump || reducedMotion || far) { fade = 0; place(i); onArrive?.(i); return Promise.resolve(); }
      if (scene9) { cutTo = i; return new Promise((done) => { arrive = () => { onArrive?.(i); done(); }; }); } // another day: the screen darkens for a moment
      station = i; look.reset(); from = s; to = i; if (from === to) { onArrive?.(i); return Promise.resolve(); }
      let len = 0; for (let k = 0; k < LAST; k++) len += walk.length(k) * Math.max(0, Math.min(k + 1, Math.max(from, to)) - Math.max(k, Math.min(from, to))); dur = clamp(len / 2.9, 2.8, 8); t = 0; setDoors(Math.min(Math.floor(from), i), Math.max(Math.ceil(from), i));
      return new Promise((done) => { arrive = () => { if (t === 1) { setDoors(i, i); onArrive?.(i); } done(); }; });
    },
    setAerial(on) { if (!!on === aerial) return; settle(); aerial = !!on; setDoors(station, station, true); roof.visible = !aerial; look.reset(); look.yaw = look.pitch = 0; shadowDirty = 4; },
    project(name) { const p = NAMES[name]; if (!p) return { x: 0, y: 0, visible: false }; v1.set(...p).project(cam); const x = (v1.x * 0.5 + 0.5) * W, y = (0.5 - v1.y * 0.5) * H; return { x, y, visible: v1.z < 1 && x >= 0 && x <= W && y >= 0 && y <= H }; },
    setInset({ left = 0, bottom = 0 } = {}) { inset.left = left; inset.bottom = bottom; },
    setTime(x) { nightTo = clamp(x); },
    setQuality(q) { if (!TIERS[q] || q === tier) return; change(q).then(() => { watch = frameWatch(42, ease); onQuality?.(tier); }); },
    pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, resume() { paused = false; start(); },
    dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); settle(); own.freeScene(scene); bloom?.dispose(); renderer.dispose(); },
    debug: { info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality: tier, sharp, s, station }), scene, view: () => ({ pos: cam.position.toArray(), open: all.map((d) => d.open), night }), step: (dt) => { if (!reducedMotion) clock.value += dt; draw(dt); } },
  };
  applyTier(); setDoors(-1, -1, true); draw(0); await prepare3d(renderer, scene, cam, bloom); ready = true; start(); onQuality?.(tier);
  return api;
}

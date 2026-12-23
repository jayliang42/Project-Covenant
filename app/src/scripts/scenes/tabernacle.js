// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in tabernacle.d.ts.
// The tabernacle of Exodus 25-40 as a walk with ten stations. 1 unit = 1 cubit, east = +x, north = -z.
// The court is 100 x 50 around 0,0; the tent runs from x = 0 to x = -30. Texts, names and buttons belong to the page.
import * as T from 'three';
import {
  Baker, Batch, Bloom, NOISE, Owner, Walk, breathe, canvasTexture, clamp, cloth, dragLook, flames, frameWatch, guessQuality, halos, instances, lathe,
  lens, matrix, mix, motes, patch, plumes, puffAtlas, puffs, random, sculpt, sdf, smooth, softBox, translucent, tube, prepare3d, weave,
} from './kit.js';

const PI = Math.PI;
const SUN = new T.Vector3(-0.7, 0.33, 0.66).normalize(); // low in the west-south-west, behind the tent
const DYE = { blue: '#3b3f8c', purple: '#7b2a5e', scarlet: '#b3202c', linen: '#e9dfc8', blueDark: '#26295e', purpleDark: '#4e1a3d', scarletDark: '#74141d' };
const TIERS = {
  high: { pixels: 2, shadow: 2048, tex: 1024, bloom: true, lampShadow: true },
  low: { pixels: 1.5, shadow: 1024, tex: 512, bloom: false, lampShadow: false },
};

// Where the visitor stands, what they look at, and how large the subject is (half width, half height).
const STATIONS = [
  { pos: [106, 19, 33], look: [-2, 9, -3], fit: [45, 25], via: [[86, 8, 13]] },
  { pos: [66, 3.7, 7], look: [50, 3.9, 1.4], fit: [11.4, 5.6], via: [[56, 3.7, 1.2], [50, 3.8, 0]] },
  { pos: [36, 4.9, 5.2], look: [26, 2.55, 0], fit: [4.4, 3.9], via: [[33, 4.1, 7.6], [25, 3.9, 8.2]] },
  { pos: [17.6, 4.2, 3.9], look: [12, 1.75, 0], fit: [2.6, 2.5], via: [[15.4, 4, 6]] },
  { pos: [12.8, 3.7, 6.4], look: [0, 5.3, -0.2], fit: [7.6, 6.6], via: [[7, 3.8, 2.6], [2.6, 3.8, 1.15], [-1.4, 3.8, 1.15]] },
  { pos: [-7.3, 3.7, -1.9], look: [-10, 2.2, 3.3], fit: [2.35, 2.7] },
  { pos: [-7.7, 3.45, 0.7], look: [-10, 1.55, -3.3], fit: [1.95, 1.75], via: [[-10.5, 3.6, 1]] },
  { pos: [-13.6, 3.5, 1.5], look: [-17.6, 1.85, 0], fit: [1.9, 2.1], via: [[-10.8, 3.8, 0.8]] },
  { pos: [-8.1, 4.1, 0], look: [-20, 4.25, 0], fit: [5.5, 6.05], via: [[-11.5, 4, 0.7], [-14.4, 3.9, 1.5], [-17.4, 3.8, 1.8], [-19.4, 3.9, 0], [-21, 4.1, 0]] },
  { pos: [-21.35, 4.05, 1.5], look: [-25.2, 1.92, 0], fit: [2.2, 2.25] },
];
const OPENING = { pos: [168, 34, 74], look: [0, 14, 0], fit: [74, 46] };
// where the page puts the names
const NAMES = { gate: [50, 6, 0], altar: [26, 4.4, 0], basin: [12, 3.6, 0], tent: [0, 11, 0], lampstand: [-10, 4.6, 3.3], table: [-10, 3, -3.3], incense: [-17.6, 3, 0], veil: [-20, 8, 0], ark: [-25.3, 3.8, 0] };

// ---------------------------------------------------------------- sky, shared by the dome, the haze and the reflections
const SKY = /* glsl */ `
uniform float uNight; uniform vec3 uSunDir;
vec3 skyAt(vec3 d){
  float y = max(d.y, 0.), a = max(dot(d, uSunDir), 0.), side = max(dot(normalize(vec3(d.x + 1e-4, 0., d.z)), normalize(vec3(uSunDir.x, 0., uSunDir.z))), 0.);
  vec3 low = mix(vec3(.50, .235, .235), vec3(1.05, .47, .17), side * side);
  vec3 c = mix(low, mix(vec3(.30, .16, .27), vec3(.62, .27, .21), side), smoothstep(0., .16, y));
  c = mix(c, vec3(.105, .085, .22), smoothstep(.1, .46, y)); c = mix(c, vec3(.028, .032, .105), smoothstep(.4, 1., y));
  c += vec3(1., .46, .14) * (pow(a, 7.) * .42 + pow(a, 60.) * .8);
  vec3 n = mix(vec3(.030, .034, .075), vec3(.006, .008, .026), smoothstep(0., .5, y)) + vec3(.05, .022, .02) * side * smoothstep(-.22, -0., -(y));
  return mix(c, n, uNight);
}`;
/** Bright highlights level off before they turn white. */
const mellow = (mat) => patch(mat, 'mellow', { fragment: { lights_fragment_end: '@\n { vec3 hs = max(reflectedLight.directSpecular, vec3(0.)); reflectedLight.directSpecular = hs / (1. + .9 * max(hs.r, max(hs.g, hs.b))); }' } });
/** Distance haze in the colour of the sky behind it. Replaces fog, so land and sky meet without a line. */
const haze = (mat, sky, far) => patch(mat, 'haze' + far, {
  uniforms: sky, vertexHead: 'varying vec3 vHaze;', fragmentHead: 'varying vec3 vHaze;' + SKY,
  vertex: { project_vertex: '@\n { vec4 hw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n hw = instanceMatrix * hw;\n #endif\n vHaze = (modelMatrix * hw).xyz; }' },
  fragment: { opaque_fragment: `@\n { vec3 hd = vHaze - cameraPosition; float hl = length(hd.xz); gl_FragColor.rgb = mix(gl_FragColor.rgb, skyAt(normalize(vec3(hd.xz / max(hl, 1.), .015).xzy)) * .92, 1. - exp(-pow(hl / ${far.toFixed(1)}, 1.35))); }` },
});

// ---------------------------------------------------------------- surfaces
const SURFACES = {
  // beaten gold: broad waviness, small shallow hammer marks, a few dents
  gold: [`vec2 w = uv + .012 * vec2(fbm(uv, 6., 3), fbm(uv + .4, 6., 3)); vec3 k = cells(w, 22.); vec3 big = cells(uv + .03 * fbm(uv, 4., 3), 5.);
    float dish = smoothstep(-.75, -.0, -(k.x)) * smoothstep(0., .3, k.y - k.x) * (.35 + .65 * k.z), dent = smoothstep(-.34, -0., -(big.x)) * step(.62, big.z) * smoothstep(0., .3, big.y - big.x), wave = fbm(uv, 3., 3), fine = fbm(uv, vec2(60., 90.), 3);
    h = -dish * .055 - dent * .2 + wave * .75 + fine * .02; r = .30 + .16 * fbm(uv + .2, 7., 4) + .1 * dish * k.z + .06 * fine; m = 1.;
    col = mix(srgb(222., 168., 80.), srgb(244., 200., 112.), wave) * (1. - .16 * dent - .1 * smoothstep(.5, .8, fine));`, 1.5],
  // bronze: the same hammer, darker, with brown film and a little green in the hollows
  bronze: [`vec3 k = cells(uv + .015 * fbm(uv, 5., 3), 16.); float wave = fbm(uv, 4., 4), film = smoothstep(.38, .7, fbm(uv + .37, 5., 5)), green = smoothstep(.62, .78, fbm(uv + .71, 9., 5));
    h = -smoothstep(-.7, -0., -(k.x)) * .07 + wave * .5; m = 1. - .55 * green - .15 * film; r = .34 + .26 * film + .25 * green;
    col = mix(srgb(196., 128., 78.), srgb(104., 66., 44.), film); col = mix(col, srgb(92., 128., 104.), green * .55);`, 1.4],
  // plain weave seen close, with thicker threads here and there
  linen: [`float n = 40.; vec2 p = uv * n; float slub = fbm(uv, vec2(3., 40.), 2), slub2 = fbm(uv + .3, vec2(40., 3.), 2); vec2 f = fract(p) - .5; float over = mod(floor(p.x) + floor(p.y), 2.);
    float a = sqrt(max(0., 1. - f.y * f.y * 4.41)) * (.6 + .4 * cos(f.x * 3.14)), b = sqrt(max(0., 1. - f.x * f.x * 4.41)) * (.6 + .4 * cos(f.y * 3.14));
    h = mix(max(a, b * .55), max(b, a * .55), over) * .1 + (slub + slub2) * .1; r = .92; col = srgb(233., 223., 200.) * (.80 + .16 * h * 6. + .16 * (slub + slub2 - 1.));`, 1.2],
  // goat hair in long strips, sewn side by side
  goat: [`float strip = fract(uv.y * 4.), seam = smoothstep(-.035, -0., -(min(strip, 1. - strip))); float hair = fbm(uv, vec2(24., 300.), 3), clump = fbm(uv, vec2(9., 50.), 4), id = h21(vec2(floor(uv.y * 4.), 3.));
    h = hair * .22 + clump * .35 - seam * .35; r = .97; col = mix(srgb(46., 38., 33.), srgb(98., 80., 64.), hair * .55 + clump * .35 + id * .25) * (1. - .5 * seam);`, 1.3],
  // rams' skins, dyed red: many small hides with stitched edges
  ram: [`vec3 hd = cells(uv + (vec2(fbm(uv, 9., 3), fbm(uv + .5, 9., 3)) - .5) * .06, 5.); float e = (hd.y - hd.x) * .5, seam = smoothstep(-.04, -.005, -(e)), stitch = smoothstep(-.09, -.06, -(e)) * smoothstep(.03, .05, e) * step(.5, fract((uv.x + uv.y) * 46.)); float id = hd.z, wr = fbm(uv + id, 14., 5), pore = fbm(uv, 90., 2);
    h = wr * .35 + smoothstep(0., .16, e) * .22 + pore * .05 - stitch * .1; r = .72 + .2 * wr; col = mix(srgb(128., 38., 30.), srgb(168., 62., 44.), wr * .7 + id * .45 - .15) * (1. - .5 * seam) * (.9 + .2 * pore); col = mix(col, srgb(205., 170., 130.), stitch * .5);`, 1.5],
  // the outermost skins: weathered leather
  leather: [`vec3 hd = cells(uv + (vec2(fbm(uv, 7., 3), fbm(uv + .5, 7., 3)) - .5) * .07, 4.); float e = (hd.y - hd.x) * .5, seam = smoothstep(-.03, -.005, -(e)); // whole hides of uneven shape, sewn edge to edge
    float id = hd.z, wr = fbm(uv + id * .3, 10., 6), crack = cells(uv + .04 * fbm(uv, 12., 3), 34.).y - cells(uv + .04 * fbm(uv, 12., 3), 34.).x;
    h = wr * .5 + smoothstep(0., .14, e) * .22 - smoothstep(-.12, -0., -(crack)) * .1; r = .68 + .28 * wr; col = mix(srgb(82., 62., 52.), srgb(140., 112., 92.), wr * .75 + id * .5 - .2) * (1. - .55 * seam); col = mix(col, srgb(170., 140., 112.), smoothstep(.6, .8, fbm(uv + .1, 5., 5)) * .4);`, 1.6],
  // desert floor: wind ripples, grains, small pebbles
  sand: [`float warp = fbm(uv, 4., 4); float q = uv.x * 22. + uv.y * 5. + warp * 7.; float rip = .5 + .5 * sin(q * 6.2832 ); rip = pow(max(rip, 0.), 1.6) * smoothstep(.36, .6, fbm(uv + .31, 3., 3)); float grain = fbm(uv, 200., 2), lump = fbm(uv + .6, 14., 5); vec3 pb = cells(uv, 42.); float peb = smoothstep(-.2, -.08, -(pb.x)) * step(.88, pb.z);
    h = rip * .16 + lump * .5 + grain * .06 + peb * .25; r = .96; col = mix(srgb(168., 122., 84.), srgb(206., 162., 116.), lump * .8 + rip * .18 + (grain - .5) * .5); col = mix(col, srgb(120., 92., 76.), peb * .7);`, 1.7],
  bread: [`float b = fbm(uv, 6., 5), s = fbm(uv + .4, 22., 3); vec3 k = cells(uv, 9.); h = b * .5 + s * .1; r = .85; col = mix(srgb(206., 152., 88.), srgb(120., 66., 30.), smoothstep(.42, .75, b + .12 * s)); col = mix(col, srgb(60., 32., 18.), smoothstep(-.22, -.05, -(k.x)) * step(.7, k.z) * .7); col = mix(col, srgb(232., 200., 150.), smoothstep(.6, .8, s) * .35);`, 1],
  wood: [`float g = fbm(uv, vec2(40., 3.), 4), k = fbm(uv + .3, vec2(9., 2.), 3); h = g * .4; r = .85; col = mix(srgb(74., 47., 30.), srgb(140., 96., 62.), g * .6 + k * .4);`, 1],
};

async function makeMaterials(baker, tier, rnd, own, sky) {
  const size = TIERS[tier].tex, S = {};
  for (const [k, [body, relief]] of Object.entries(SURFACES)) { S[k] = baker.surface(['bread', 'wood', 'linen'].includes(k) ? size / 2 : size, body, relief); await breathe(); }
  const std = (s, o = {}) => new T.MeshStandardMaterial({ map: s?.map ?? null, normalMap: s?.normalMap ?? null, roughnessMap: s?.orm ?? null, metalnessMap: s?.orm ?? null, metalness: s ? 1 : 0, roughness: 1, ...o });
  const rel = (n) => new T.Vector2(n, n);
  const M = {
    gold: std(S.gold, { normalScale: rel(0.9), color: 0xb79c86 }), // boards and pillars inside
    goldFine: std(S.gold, { normalScale: rel(0.5), roughness: 0.82 }), // vessels
    goldOut: std(S.gold, { normalScale: rel(0.7) }), // pillars at the tent door, under the open sky
    bronze: std(S.bronze, { normalScale: rel(0.9) }),
    mirror: std(S.bronze, { normalScale: rel(0.55), roughness: 0.62, color: 0xffd9b8 }), // basin, made from mirrors
    silver: std(S.gold, { map: null, color: 0xc4b6ae, roughness: 1.15, normalScale: rel(0.8) }),
    linen: std(S.linen, { side: T.DoubleSide, normalScale: rel(0.7) }),
    goat: std(S.goat, { side: T.DoubleSide, normalScale: rel(1.1) }),
    ram: std(S.ram, { side: T.DoubleSide, normalScale: rel(1.2) }),
    leather: std(S.leather, { side: T.DoubleSide, normalScale: rel(1.2) }),
    sand: std(S.sand, { normalScale: rel(1.0) }),
    floor: std(S.sand, { normalScale: rel(0.9), color: 0xb79a88 }),
    bread: std(S.bread), wood: std(S.wood),
    rope: std(null, { color: 0xb59c78 }),
    stone: std(S.sand, { color: 0xa98878, normalScale: rel(1.2) }),
    rag: std(S.linen, { color: 0xcfc3aa }),
  };
  M.bronzeSoot = M.bronze.clone(); // the altar: soot from the fire above, ash and rubbed metal below
  patch(M.bronzeSoot, 'soot', {
    vertexHead: 'varying vec3 vSoot;', vertex: { begin_vertex: '@ vSoot = position;' }, fragmentHead: 'varying vec3 vSoot;\nfloat sh(vec3 p){ return sin(p.x * 3.1 + sin(p.z * 2.3)) * sin(p.z * 2.7 + sin(p.y * 1.9 + p.x)) * .5 + .5; }',
    fragment: { metalnessmap_fragment: '@ { float so = smoothstep(1.7, 3.3, vSoot.y + sh(vSoot * 1.7) * .9 + sh(vSoot * 5.) * .3); diffuseColor.rgb *= mix(vec3(1.), vec3(.20, .17, .155), so); roughnessFactor = mix(roughnessFactor, .86, so * .85); metalnessFactor *= 1. - .55 * so; }' },
  });
  // the ground varies over tens of cubits, so the tile does not show
  patch(M.sand, 'land', { vertexHead: 'varying vec2 vLand;', vertex: { begin_vertex: '@ vLand = position.xz;' }, fragmentHead: 'varying vec2 vLand;', fragment: { map_fragment: '@ { vec3 far1 = texture2D(map, vLand * .0061 + .3).rgb, far2 = texture2D(map, vLand * .0173).rgb; diffuseColor.rgb *= .45 + 1.45 * far1.g * 1.6 * (.7 + far2.g * .9); }' } });
  // tent cloth: paler strips along the length, dark inside
  patch(M.goat, 'tent', { fragment: { map_fragment: '@ { float ts = vMapUv.y * 8., tb = smoothstep(.12, .2, fract(ts)) * smoothstep(-.88, -.8, -fract(ts)) * step(.5, fract(floor(ts) * .5 + .25)); diffuseColor.rgb = mix(diffuseColor.rgb * 1.25, vec3(.42, .31, .20) * (.6 + diffuseColor.g * 4.), tb * .8); if (!gl_FrontFacing) diffuseColor.rgb *= .3; }' } });
  for (const k of ['sand', 'stone', 'rope', 'goat', 'rag']) haze(M[k], sky, 430);
  for (const k of ['gold', 'goldFine', 'silver']) mellow(M[k]);
  Object.values(M).forEach((m) => own.add(m));
  return M;
}

// ---------------------------------------------------------------- woven patterns (drawn thread by thread)

/**
 * One winged figure in profile, facing right, in the manner of Phoenician ivories: upright in a long robe,
 * one wing raised and one lowered, both reaching forward to shelter what stands before it. No face.
 */
function wovenCherub(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(s * (flip ? -1 : 1), s); g.lineCap = 'round'; g.lineJoin = 'round';
  const L = DYE.linen, tan = '#c2ab82', red = '#b8474a', dark = '#1b1a38';
  // a long narrow wing: feathers run along it, the outer ones longest; short coverts lie over the root
  const wing = (ang, len, bend) => {
    g.save(); g.rotate(ang); const blade = (y0, l, y1, w, col) => { for (const [lw, st] of [[w + 2.6, dark], [w, col]]) { g.strokeStyle = st; g.lineWidth = lw; g.beginPath(); g.moveTo(4, y0); g.quadraticCurveTo(l * 0.55, y0 + (y1 - y0) * 0.35 - bend * 9, l, y1); g.stroke(); } };
    for (let i = 6; i >= 0; i--) blade(i * 2.2 - 3, len * (1 - i * 0.075), i * 8.2 - 6 - bend * 3, 4.6, i % 2 ? tan : L);
    for (let i = 5; i >= 0; i--) blade(i * 2.1 - 3, len * (0.6 - i * 0.045), i * 5.4 - 6, 3.6, i % 2 ? red : '#8d6aa0');
    for (let i = 4; i >= 0; i--) blade(i * 2.1 - 3, len * (0.32 - i * 0.02), i * 4 - 5, 3.2, L);
    g.restore();
  };
  g.save(); g.translate(6, -22); wing(0.62, 80, -0.6); g.restore(); // lowered wing
  g.fillStyle = dark; g.beginPath(); g.moveTo(-13, -38); g.quadraticCurveTo(0, -42, 12, -36); g.lineTo(9, -6); g.lineTo(17, 66); g.lineTo(-19, 66); g.lineTo(-11, -6); g.fill(); // robe
  g.fillStyle = L; g.beginPath(); g.moveTo(-11, -36); g.quadraticCurveTo(0, -39.5, 10, -34); g.lineTo(7, -6); g.lineTo(14.5, 63); g.lineTo(-16.5, 63); g.lineTo(-9, -6); g.fill();
  g.lineCap = 'butt'; g.strokeStyle = red; g.lineWidth = 3.4; g.beginPath(); g.moveTo(-9, -5); g.lineTo(8, -5); g.stroke(); // belt, slanting border, fringe
  g.lineWidth = 2.6; g.beginPath(); g.moveTo(3, -4); g.quadraticCurveTo(2, 30, -11, 50); g.stroke(); g.strokeStyle = DYE.blue; g.beginPath(); g.moveTo(-15, 51); g.lineTo(13, 51); g.stroke();
  g.lineWidth = 1.8; for (let i = -14; i <= 12; i += 3.6) { g.beginPath(); g.moveTo(i, 54); g.lineTo(i, 62); g.stroke(); }
  g.fillStyle = tan; g.fillRect(-9, 66, 13, 4); g.fillRect(4, 66, 14, 4);
  g.lineCap = 'round'; g.save(); g.translate(4, -32); wing(-0.98, 98, 0.8); g.restore(); // raised wing
  // smooth head, long hair in a band
  g.fillStyle = dark; g.beginPath(); g.ellipse(-1.5, -51, 12, 13.5, 0, 0, 7); g.fill(); g.fillStyle = L; g.beginPath(); g.ellipse(1.5, -51, 8, 10.5, 0.1, 0, 7); g.fill();
  g.fillStyle = tan; g.beginPath(); g.moveTo(5, -61); g.quadraticCurveTo(-13, -65, -12, -44); g.lineTo(-14, -30); g.lineTo(-5, -30); g.quadraticCurveTo(-3, -44, -1, -54); g.fill(); g.strokeStyle = red; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-11.5, -53); g.lineTo(7, -58); g.stroke();
  g.restore();
}
function palm(g, x, y, s) { // stylised palm between two figures, as in 1 Kings 6:29
  g.save(); g.translate(x, y); g.scale(s, s); g.lineCap = 'butt';
  g.fillStyle = '#c9b48e'; g.fillRect(-4, -26, 8, 90); g.fillStyle = DYE.scarlet; for (let i = -20; i < 62; i += 11) g.fillRect(-4, i, 8, 3);
  for (const m of [-1, 1]) for (let i = 0; i < 5; i++) { g.strokeStyle = i % 2 ? '#c2474a' : DYE.linen; g.lineWidth = 5; g.beginPath(); g.moveTo(0, -24); g.quadraticCurveTo(m * (8 + i * 6), -62 + i * 9, m * (12 + i * 4.5), -58 + i * 17); g.stroke(); }
  g.fillStyle = DYE.linen; g.beginPath(); g.ellipse(0, -52, 4, 14, 0, 0, 7); g.fill(); g.restore();
}
const band = (g, w, y, h, c) => { g.fillStyle = c; g.fillRect(0, y, w, h); };
function rosettes(g, w, y, step, r, a, b) { for (let x = step / 2; x < w; x += step) { g.fillStyle = a; for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(x + Math.cos(i * PI / 4) * r * 0.6, y + Math.sin(i * PI / 4) * r * 0.6, r * 0.42, r * 0.2, i * PI / 4, 0, 7); g.fill(); } g.fillStyle = b; g.beginPath(); g.arc(x, y, r * 0.28, 0, 7); g.fill(); } }
function zigzag(g, w, y, h, step, c, lw) { g.strokeStyle = c; g.lineWidth = lw; g.lineJoin = 'miter'; g.beginPath(); for (let x = -step, i = 0; x <= w + step; x += step / 2, i++) g.lineTo(x, y + (i % 2 ? h : 0)); g.stroke(); }

/** Veil and inner curtains: skilled work with cherubim (Exodus 26:1, 31). One tile is 2.5 x 3.2 cubits. */
function drawVeil(g, w, h, rnd) {
  band(g, w, 0, h, DYE.blue);
  band(g, w, h * 0.0, h * 0.045, DYE.scarlet); zigzag(g, w, h * 0.008, h * 0.028, w / 20, DYE.linen, 4);
  const pair = (y, a, b) => { for (const m of [0, 1]) wovenCherub(g, w * (m ? 0.745 : 0.255), y, w / 400, !!m); palm(g, w / 2, y + 8, w / 420); palm(g, 0, y + 8, w / 420); palm(g, w, y + 8, w / 420); };
  pair(h * 0.29);
  band(g, w, h * 0.475, h * 0.012, DYE.linen); band(g, w, h * 0.487, h * 0.075, DYE.purple); band(g, w, h * 0.562, h * 0.012, DYE.linen);
  rosettes(g, w, h * 0.5245, w / 10, w / 24, DYE.linen, DYE.scarlet);
  band(g, w, h * 0.574, h * 0.36, DYE.scarletDark); band(g, w, h * 0.58, h * 0.345, '#8f1c2a');
  // the second row stands half a repeat aside
  g.save(); for (const o of [-0.5, 0.5]) { g.save(); g.translate(o * w, 0); for (const m of [0, 1]) wovenCherub(g, w * (m ? 0.745 : 0.255), h * 0.785, w / 440, !!m); palm(g, w / 2, h * 0.79, w / 460); g.restore(); } palm(g, 0, h * 0.79, w / 460); palm(g, w, h * 0.79, w / 460); g.restore();
  band(g, w, h * 0.934, h * 0.012, DYE.linen); band(g, w, h * 0.946, h * 0.042, DYE.purple); zigzag(g, w, h * 0.952, h * 0.028, w / 16, '#c9b48e', 4); band(g, w, h * 0.988, h * 0.012, DYE.linen);
  weave(g, w, h, rnd, 0.2);
}
/** Gate and tent screens: embroidered in the same colours, without cherubim (Exodus 26:36, 27:16). Tile 2.5 x 4.7. */
function drawScreen(g, w, h, rnd) {
  const pale = '#cdbd98', rows = [[0, 0.06, DYE.scarletDark], [0.06, 0.24, DYE.blue], [0.24, 0.3, DYE.purpleDark], [0.3, 0.46, DYE.scarlet], [0.46, 0.52, DYE.purple], [0.52, 0.7, DYE.blue], [0.7, 0.76, DYE.purpleDark], [0.76, 0.93, DYE.purple], [0.93, 1, DYE.scarletDark]];
  for (const [a, b, c] of rows) band(g, w, a * h, (b - a) * h + 1, c);
  for (const [a] of rows.slice(1)) { band(g, w, a * h - 5, 10, DYE.blueDark); band(g, w, a * h - 2, 4, pale); }
  for (const y of [0.03, 0.27, 0.49, 0.73, 0.965]) { zigzag(g, w, h * (y - 0.011), h * 0.022, w / 20, pale, 3); }
  // needlework: rows of palmettes and buds on arches, and a net of small lozenges
  const palmette = (x, y, r, a, b) => { g.lineCap = 'round'; for (let i = -3; i <= 3; i++) { const q = -PI / 2 + i * 0.42; g.strokeStyle = i % 2 ? a : b; g.lineWidth = r * 0.17; g.beginPath(); g.moveTo(x, y + r * 0.5); g.quadraticCurveTo(x + Math.cos(q) * r * 0.5, y + r * 0.35 + Math.sin(q) * r * 0.6, x + Math.cos(q) * r * 0.95, y + r * 0.35 + Math.sin(q) * r * 1.15); g.stroke(); } g.fillStyle = b; g.beginPath(); g.arc(x, y + r * 0.52, r * 0.16, 0, 7); g.fill(); };
  for (const y of [0.155, 0.615]) for (let i = 0; i < 6; i++) { const x = ((i + 0.5) * w) / 6; g.strokeStyle = '#9d8a63'; g.lineWidth = 3.5; g.beginPath(); g.arc(x + w / 12, y * h + w * 0.052, w / 12, 0, PI); g.stroke(); palmette(x, y * h - 4, w * 0.062, '#c2545a', pale); }
  for (const [y0, y1, c, d] of [[0.31, 0.45, '#e0a08c', DYE.blueDark], [0.77, 0.92, '#c99bb4', DYE.scarlet]]) { const st = w / 12; for (let y = y0 * h + st * 0.6, r = 0; y < y1 * h; y += st * 0.62, r++) for (let x = r % 2 ? 0 : st / 2; x <= w; x += st) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.fill(); g.fillStyle = d; g.fillRect(x - 3, y - 3, 6, 6); } }
  weave(g, w, h, rnd, 0.24);
}

// ---------------------------------------------------------------- outside: land, mountains, camp

const landHeight = (x, z) => { const r = Math.hypot(x, z * 1.35), k = smooth(100, 210, r); return k * (3.2 * Math.sin(x * 0.021 + 1) * Math.cos(z * 0.027) + 1.8 * Math.sin(x * 0.05 + z * 0.037) + 0.012 * (r - 100)); };

function land(parent, M, rnd, sky) {
  // rings get wider with distance
  const R = 78, A = 144, pos = [], uv = [], idx = [];
  for (let i = 0; i <= R; i++) { const r = i === 0 ? 0 : 1 + 1700 * (i / R) ** 3.4 + i * 2.2; for (let j = 0; j <= A; j++) { const a = (j / A) * 2 * PI, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, r < 700 ? landHeight(x, z) : mix(landHeight(x, z), -20, smooth(700, 1500, r)), z); uv.push(x / 13, z / 13); } }
  for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * (A + 1) + j, b = a + A + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, M.sand); m.receiveShadow = true; m.frustumCulled = false; parent.add(m);

  // four mountain chains, each paler than the one before
  const mp = [], mn = [], mh = [], mi = [], N = 330, K = 9;
  const cell = (i, j, per) => { const s = Math.sin((((i % per) + per) % per) * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s); };
  const lump = (x, y, per) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j); return mix(mix(cell(i, j, per), cell(i + 1, j, per), f), mix(cell(i, j + 1, per), cell(i + 1, j + 1, per), f), g); };
  const rough = (x, y, per) => lump(x, y, per) * 0.62 + lump(x * 2, y * 2 + 3, per * 2) * 0.38;
  [[430, 66, 0.3], [640, 125, 0.5], [930, 215, 0.68], [1300, 320, 0.82]].forEach(([rad, high, pale], c) => {
    // broad shoulders first, then sharper crests, like the granite of Sinai
    const ridge = (t) => { let v = 0, a = 0.46, f = 6 + c * 2; for (let o = 0; o < 7; o++) { const w = Math.abs(Math.sin(t * f + c * 2.7 + o * 1.9 + 0.8 * Math.sin(t * f * 0.37 + o))); v += a * (o < 2 ? w ** 1.3 : 1 - w); a *= 0.56; f = Math.round(f * 1.93) + 1; } return v; };
    const base = mp.length / 3;
    for (let i = 0; i <= N; i++) { const t = (i / N) * 2 * PI, H = high * (0.2 + ridge(t)) * (0.7 + 0.3 * Math.sin(t * 3 + c)); for (let k = 0; k <= K; k++) {
      const u = k / K, bump = rough((i / N) * (52 + c * 16), u * 4 + c * 7, 52 + c * 16) - 0.5, body = Math.sin(Math.min(1, u * 1.15) * PI); // broken faces and shoulders, not upright folds
      const r = rad + u * high * 1.15 - bump * high * 0.75 * body, y = -14 + (H + 14) * clamp(u ** 0.9 + bump * 0.22 * body); mp.push(Math.cos(t) * r, y, Math.sin(t) * r); mh.push(pale, (u * H) / high);
    } }
    for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = base + i * (K + 1) + k, b = a + K + 1; mi.push(a, a + 1, b, a + 1, b + 1, b); }
  });
  const mg = new T.BufferGeometry(); mg.setAttribute('position', new T.Float32BufferAttribute(mp, 3)); mg.setAttribute('aHaze', new T.Float32BufferAttribute(mh, 2)); mg.setIndex(mi); mg.computeVertexNormals();
  const mm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...sky },
    vertexShader: 'attribute vec2 aHaze; varying vec2 vH; varying vec3 vW, vN; void main(){ vH = aHaze; vN = normal; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vH; varying vec3 vW, vN; ${SKY} ${NOISE}
      void main(){ vec3 d = normalize(vW - cameraPosition), n = normalize(vN); if (dot(n, d) > 0.) n = -n;
        vec2 q = vec2(atan(vW.z, vW.x) * .15915 + .5, vW.y * .004);
        float wob = fbm(q, vec2(70., 9.), 3), layer = fbm(vec2(q.x, q.y + wob * .035), vec2(26., 64.), 3), li = clamp(dot(n, uSunDir) * .75 + .38, 0., 1.);
        vec3 rock = mix(vec3(.21, .115, .115), vec3(.50, .245, .165), li) * (.8 + .42 * layer) * (.86 + .28 * wob); rock = mix(rock, vec3(.47, .27, .18), smoothstep(.55, .9, n.y) * .45); // layers of rock, dust on the flatter ledges
        rock = mix(rock, vec3(.012, .012, .026), uNight);
        vec3 air = skyAt(normalize(vec3(d.x, .02, d.z)));
        gl_FragColor = vec4(mix(rock, air * .95, clamp(vH.x + (1. - vH.x) * exp(-vH.y * 5.) , 0., 1.)), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  const mo = new T.Mesh(mg, mm); mo.frustumCulled = false; parent.add(mo);
}

/** A low, long tent of goat hair: ridge on poles, sides pulled out by ropes, open to the front (+z). */
function campTent(detail) {
  const nx = detail ? 12 : 6, nz = detail ? 8 : 2, W = 4.6, D = 2.3, pos = [], uv = [], idx = [];
  const top = (x, z) => { const u = Math.abs(z) / D, pole = (0.5 + 0.5 * Math.cos((x / W) * 3 * PI)) ** 1.5; // three peaks, cloth hanging between them
    const ends = smooth(1, 0.72, Math.abs(x) / W); return mix(2.3 + 1.05 * pole, z > 0 ? 1.85 + 0.25 * pole : 0.7, u ** 0.75) * mix(z > 0 ? 0.62 : 0.5, 1, ends) - 0.22 * Math.sin(u * PI) * (1 - pole * 0.6); };
  const row = nx + 1;
  for (let j = 0; j <= nz + 2; j++) for (let i = 0; i <= nx; i++) {
    const x = mix(-W, W, i / nx); let z = mix(-D, D, clamp((j - 1) / nz)), y = top(x, z);
    if (j === 0) { z = -D - 0.35; y = 0.02; } // back cloth down to the ground
    if (j === nz + 2) { z = D + 0.12; y = top(x, D) - 0.28; } // front edge hangs a little
    pos.push(x, y, z); uv.push(x / 5, j / nz);
  }
  for (let j = 0; j < nz + 2; j++) for (let i = 0; i < nx; i++) { const a = j * row + i, b = a + row; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  // closed ends
  for (const [i, s] of [[0, -1], [nx, 1]]) { const b = pos.length / 3; for (let j = 0; j <= nz; j++) { const o = (j + 1) * row + i; pos.push(pos[o * 3], pos[o * 3 + 1], pos[o * 3 + 2], pos[o * 3] + s * 0.4, 0.02, pos[o * 3 + 2]); uv.push(j / nz, 0.5, j / nz, 0); } for (let j = 0; j < nz; j++) idx.push(b + j * 2, b + j * 2 + 1, b + j * 2 + 2, b + j * 2 + 1, b + j * 2 + 3, b + j * 2 + 2); }
  if (detail) { const f = pos.length / 3; for (const [x, z] of [[-W, -D], [W, -D], [W, D], [-W, D]]) { pos.push(x, 0.12, z); uv.push(x / 5, z / 5); } idx.push(f, f + 1, f + 2, f, f + 2, f + 3); } // mats on the ground, in the shade: wound to count as the inside
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return { g, top, W, D };
}
function camp(parent, M, rnd, clock, noise, atlas, sky) {
  // Numbers 2: three tribes on each side of the tent of meeting; Levites and priests closer in.
  // Tents near the visitor turn their open side that way, so that they can be told from mounds
  const near = [], far = [], fires = [], glow = [], smoke = [], shadow = [], cols = ['#ffffff', '#c9b8a6', '#e2cfbd', '#a08d80', '#b9a48e'];
  const put = (x, z) => {
    if (x > 40 && Math.abs(z) < 9) return; // a lane to the gate stays open
    const k = clamp(((x - 62) * 28 + (z - 6) * 9) / 865); if (Math.hypot(x - 62 - 28 * k, z - 6 - 9 * k) < 8.5) return; // and the way where the visitor walks near the ground
    if (shadow.some((o) => Math.hypot(o.p[0] + SUN.x * 3.2 - x, o.p[2] + SUN.z * 3.2 - z) < 10.5)) return;
    const close = Math.hypot(x - 112, z - 38) < 54, y = landHeight(x, z), r = (close ? Math.atan2(150 - x, 62 - z) : Math.atan2(-x, -z)) + rnd.range(-0.35, 0.35), s = rnd.range(0.8, 1.2), p = { p: [x, y - 0.05, z], r: [0, r, 0], s: [s * rnd.range(0.85, 1.2), s, s], c: rnd.pick(cols) };
    (close ? near : far).push(p); shadow.push({ p: [x - SUN.x * 3.2, y + 0.05, z - SUN.z * 3.2], r: [0, -Math.atan2(SUN.z, SUN.x), 0], s: [s * 6.4, 1, s * 4.4] });
    if (rnd.next() < 0.17) { const f = [x + Math.sin(r) * 6.5, landHeight(x + Math.sin(r) * 6.5, z + Math.cos(r) * 6.5) + 0.1, z + Math.cos(r) * 6.5]; fires.push({ p: f, w: 1.5, h: 2, seed: rnd.next(), wild: 1 }); glow.push({ p: [f[0], f[1] + 0.7, f[2]], size: 8, color: '#ff7a26', seed: rnd.next() }); smoke.push({ p: [f[0], f[1] + 1.2, f[2]], w: 13, h: rnd.range(17, 25), seed: rnd.next() }); }
  };
  // the nearest tents of the east and south sides, in view from the first stop
  for (const [x, z] of [[66, 33], [55, 41], [77, 40], [40, 45], [66, 47], [24, 42], [73, -13], [84, -17], [66, -25], [77, -29], [92, -11], [60, -38]]) put(x, z);
  for (const [cx, cz, ax, az] of [[1, 0, 0, 1], [-1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0]]) for (let t = -1; t <= 1; t++) {
    const d0 = cx > 0 ? 76 : cx ? 92 : 58, n = 42;
    for (let i = 0; i < n; i++) { const deep = Math.floor(i / 7), along = (i % 7) - 3; const u = t * 88 + along * 12 + rnd.range(-3, 3), d = d0 + deep * 14 + rnd.range(-3, 3); put(cx * d + ax * u, cz * d + az * u); }
  }
  for (const [x0, x1, z0, z1, n] of [[-45, 45, 37, 50, 9], [-45, 45, -50, -37, 9], [-84, -62, -26, 26, 9]]) for (let i = 0; i < n; i++) put(rnd.range(x0, x1), rnd.range(z0, z1));

  const rig = (detail) => { const { g, top, W, D } = campTent(detail); return { g, top, W, D }; };
  const A = rig(true), B = rig(false);
  M.goat.side = T.DoubleSide;
  parent.add(instances(A.g, M.goat, near, { cast: false }), instances(B.g, M.goat, far, { cast: false }));
  // poles and ropes of the nearer tents, all in one shape
  const b = new Batch();
  const stick = (a, c, r) => b.add(tube([a, c], r, 1, 4), M.rope);
  for (const x of [-W3(A.W), 0, W3(A.W)]) stick([x, 0, 0], [x, A.top(x, 0) + 0.35, 0], 0.085);
  for (const x of [-4, -1.4, 1.4, 4]) { stick([x, 0, A.D], [x, A.top(x, A.D), A.D], 0.05); stick([x, A.top(x, A.D), A.D], [x * 1.12, 0, A.D + 2.6], 0.035); stick([x, A.top(x, -A.D), -A.D], [x * 1.12, 0, -A.D - 2.2], 0.035); }
  for (const s of [-1, 1]) stick([s * A.W, A.top(A.W, 0), 0], [s * (A.W + 2.4), 0, 0], 0.035);
  const hold = new T.Group(); b.build(hold); parent.add(instances(hold.children[0].geometry, M.rope, near, { cast: false }));
  // soft shadow that the low sun throws from each tent
  const sm = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { ...sky }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; uniform float uNight; void main(){ float d = smoothstep(-1., -.35, -(length(vUv))); gl_FragColor = vec4(.05, .022, .05, d * mix(.62, .3, uNight)); }' });
  const sg = new T.PlaneGeometry(1.6, 1.6); sg.rotateX(-PI / 2); const so = instances(sg, sm, shadow, { cast: false, receive: false }); so.renderOrder = 1; parent.add(so);
  parent.add(flames(fires, clock, noise, 0.5), halos(glow, clock, 0.34));
  return { smoke, near: parent.children.filter((o) => o.isInstancedMesh && o.count === near.length) };
}
const W3 = (w) => (w * 2) / 3;

/** Stones, dry shrubs and the footprints of many people between the gate and the tent. */
function scatter(parent, M, rnd, sky) {
  const rock = (seed, detail) => { const r = random(seed), g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, k = [r.range(1, 4), r.range(1, 4), r.range(0, 6)]; for (let i = 0; i < p.count; i++) { const v = new T.Vector3().fromBufferAttribute(p, i), n = 1 + 0.2 * Math.sin(v.x * k[0] + k[2]) * Math.cos(v.z * k[1] + v.y * 2.1) + 0.1 * Math.sin(v.y * 5 + v.x * 4 + k[2]); p.setXYZ(i, v.x * n, v.y * n * 0.68, v.z * n * 0.86); } g.computeVertexNormals(); return g; };
  const where = (out) => { for (;;) { const a = rnd.range(0, 2 * PI), r = out ? rnd.range(56, 190) : 0, x = out ? Math.cos(a) * r : rnd.range(-46, 47), z = out ? Math.sin(a) * r * 0.85 : rnd.range(-23, 23); if (out ? Math.abs(z) > 28 || Math.abs(x) > 54 : Math.abs(z) > 7.5 && !(x < 4 && Math.abs(z) < 13)) return [x, landHeight(x, z), z]; } };
  for (const [s, count, detail] of [[3, 60, 2], [8, 150, 1]]) parent.add(instances(rock(s, detail), M.stone, Array.from({ length: count }, (_, i) => { const p = where(i % 5), k = i % 5 ? rnd.range(0.12, 0.3) * (rnd.next() < 0.14 ? 4.5 : 1) : rnd.range(0.06, 0.17); return { p: [p[0], p[1] + k * 0.12, p[2]], r: [rnd.range(-0.3, 0.3), rnd.range(0, 6), 0], s: k, c: rnd.pick(['#ffffff', '#d9c0b0', '#b89c90']) }; }), { cast: false }));
  // shrub: thin arching twigs
  const g = new Batch(), hold = new T.Group(), dry = new T.MeshStandardMaterial({ color: 0x77694a, roughness: 1, side: T.DoubleSide }); haze(dry, sky, 430);
  for (let i = 0; i < 24; i++) { const a = rnd.range(0, 6.28), l = rnd.range(0.5, 1.15), o = rnd.range(0.2, 0.75), t = new T.PlaneGeometry(0.06, 1, 1, 2), p = t.attributes.position; t.translate(0, 0.5, 0); for (let k = 0; k < p.count; k++) { const y = p.getY(k); p.setXYZ(k, p.getX(k) * (1.3 - y), y * l * (1 - 0.25 * y * o), y * y * o * l + y * 0.1); } t.computeVertexNormals(); g.add(t, dry, { r: [0, a, 0] }); }
  g.build(hold);
  parent.add(instances(hold.children[0].geometry, dry, Array.from({ length: 145 }, () => { const p = where(true); return { p, r: [0, rnd.range(0, 6), 0], s: rnd.range(0.7, 1.9), c: rnd.pick(['#ffffff', '#d8caa0', '#b7b089']) }; }), { cast: false }));

  const steps = [], line = new T.CatmullRomCurve3([[84, 0, 5], [64, 0, 1], [50, 0, 0], [36, 0, 4.6], [26, 0, 7.8], [17, 0, 7.2], [9, 0, 5.4], [1, 0, 1.4]].map((p) => new T.Vector3(...p)));
  for (let w = 0; w < 5; w++) { const off = rnd.range(-1.8, 1.8), n = 74; for (let i = 0; i < n; i++) { const t = (i + rnd.range(-0.2, 0.2)) / n, p = line.getPointAt(clamp(t)), d = line.getTangentAt(clamp(t)), side = (i % 2 ? 0.2 : -0.2) + off * (0.6 + 0.4 * Math.sin(t * 9 + w)), back = w % 2 ? PI : 0; const x = p.x - d.z * side, z = p.z + d.x * side; steps.push({ p: [x, landHeight(x, z) + 0.03, z], r: [0, Math.atan2(d.x, d.z) + back + rnd.range(-0.15, 0.15), 0], s: [i % 2 ? 1 : -1, 1, 1] }); } }
  const fg = new T.PlaneGeometry(0.42, 0.72); fg.rotateX(-PI / 2);
  const fm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.SrcColorFactor, polygonOffset: true, polygonOffsetFactor: -3, uniforms: { ...sky }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vUv; uniform float uNight; float sole(vec2 p){ p.x += .12 * p.y; float w = mix(.40, .56, smoothstep(-.5, .6, p.y)) - .14 * smoothstep(-.45, -.0, -(abs(p.y + .12))); return smoothstep(-1.12, -.8, -(length(vec2(p.x / w, p.y / .86)))); }
      void main(){ gl_FragColor = vec4(mix(vec3(1.), vec3(.60, .54, .52), sole(vUv)), 1.); }` });
  const f = instances(fg, fm, steps, { cast: false, receive: false }); f.renderOrder = 1; parent.add(f);
}

/** Darker ground where things stand close to it. */
function soilShade(root) {
  const g = new T.PlaneGeometry(2, 2); g.rotateX(-PI / 2);
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec2 vUv; void main(){ vec2 q = max(abs(vUv) - .5, 0.) * 2.; float d = clamp(1. - length(q), 0., 1.); gl_FragColor = vec4(.02, .008, .01, d * d * .72); }' });
  const o = instances(g, m, [[26, 0, 3.5, 3.5], [12, 0, 1.9, 1.9], [-10, 3.3, 1.2, 1.2], [-10, -3.3, 1.45, 0.95], [-17.6, 0, 0.9, 0.9], [-25.3, 0, 1.2, 1.8], [-15, 4.9, 15, 0.9], [-15, -4.9, 15, 0.9], [-30, 0, 0.9, 5]].map(([x, z, a, b]) => ({ p: [x, 0.035, z], s: [a, 1, b] })), { cast: false, receive: false });
  o.renderOrder = 1; root.add(o);
}

// ---------------------------------------------------------------- the court

/** A horn that is one piece with its corner: outer faces straight up, inner side a concave quarter circle, blunt tip at the outer corner. */
function horn(size, height) {
  const n = 9, pos = [], idx = [];
  for (let i = 0; i <= n; i++) { // the corner stands at 0,0 and the horn fills -x, -z
    const a = (i / n) * (PI / 2) * 0.93, w = Math.max(size * (1 - Math.sin(a)), size * 0.17), y = height * (1 - Math.cos(a)) * 1.12, c = Math.min(0.07 * size, w * 0.3);
    for (const [x, z] of [[-c, 0], [0, -c], [0, -w + c], [-c, -w], [-w + c, -w], [-w, -w + c], [-w, -c], [-w + c, 0]]) pos.push(x, y, z);
  }
  for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a = i * 8 + k, b = i * 8 + ((k + 1) % 8); idx.push(a, b, a + 8, b, b + 8, a + 8); }
  const e = n * 8; for (let k = 1; k < 7; k++) idx.push(e, e + k, e + k + 1);
  let g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g = g.toNonIndexed(); g.computeVertexNormals();
  return g;
}
const corners = (f) => { for (const x of [1, -1]) for (const z of [1, -1]) f(x, z); };
/** Turns the +x +z corner shape to each of the four corners. */
const cornerPlace = (x, z, X, Y, Z) => ({ p: [x * X, Y, z * Z], r: [0, x > 0 ? (z > 0 ? 0 : PI / 2) : z > 0 ? -PI / 2 : PI, 0] });
const ringShape = (r, t) => new T.TorusGeometry(r, t, 8, 18);

function altar(b, M, rnd, root, glowMat) {
  const X = 26, m = M.bronzeSoot, a = new Batch(), g = new T.Group(); g.position.set(X, 0, 0); root.add(g);
  const box = (w, h, d, x, y, z, mat = m, r = 0.04) => a.add(softBox(w, h, d, r), mat, { p: [x, y, z] }, 0.42);
  // hollow with plates (Exodus 27:8): two overlapping bronze sheets on every side, with rivets
  for (const s of [1, -1]) {
    box(4.9, 2.86, 0.24, 0, 1.43, s * 2.34); box(0.24, 2.86, 4.44, s * 2.34, 1.43, 0);
    box(5, 0.2, 0.34, 0, 2.9, s * 2.33); box(0.34, 0.2, 5, s * 2.33, 2.9, 0); // rim
    box(5.3, 0.16, 0.42, 0, 1.62, s * 2.52); box(0.42, 0.16, 5.3, s * 2.52, 1.62, 0); // ledge
    box(5.16, 0.22, 0.2, 0, 0.11, s * 2.48); box(0.2, 0.22, 5.16, s * 2.48, 0.11, 0);
    box(0.1, 1.2, 0.06, 0, 2.28, s * 2.47); box(0.06, 1.2, 0.1, s * 2.47, 2.28, 0); // lap joint
    for (let i = -7; i <= 7; i++) for (const y of [1.82, 2.74]) { a.add(new T.SphereGeometry(0.045, 6, 4), m, { p: [i * 0.33, y, s * 2.465] }); a.add(new T.SphereGeometry(0.045, 6, 4), m, { p: [s * 2.465, y, i * 0.33] }); }
    // the network of bronze under the ledge, reaching halfway up (27:4-5)
    for (let i = -9; i <= 9; i++) for (const q of [1, -1]) { const L = 1.72, c = i * 0.27; if (Math.abs(c) > 2.3) continue; a.add(softBox(0.055, L, 0.05, 0.02), m, { p: [c, 0.86, s * 2.52], r: [0, 0, q * 0.55] }, 0.5); a.add(softBox(0.05, L, 0.055, 0.02), m, { p: [s * 2.52, 0.86, c], r: [q * 0.55, 0, 0] }, 0.5); }
  }
  corners((x, z) => {
    a.add(softBox(1, 0.2, 1, 0.04), m, { p: [x * 2, 2.9, z * 2] }, 0.42); a.add(horn(1, 0.7), m, cornerPlace(x, z, 2.5, 2.985, 2.5), 0.42);
    a.add(softBox(0.3, 1.5, 0.3, 0.05), m, { p: [x * 2.47, 0.8, z * 2.47] }, 0.5);
    a.add(ringShape(0.2, 0.05), m, { p: [x * 1.9, 1.3, z * 2.74], r: [0, PI / 2, 0] });
    a.add(new T.CylinderGeometry(0.15, 0.15, 0.14, 12), m, { p: [x * 4.15, 1.3, z * 2.74], r: [0, 0, PI / 2] });
  });
  for (const s of [1, -1]) a.add(new T.CylinderGeometry(0.115, 0.115, 8.5, 10), m, { p: [0, 1.3, s * 2.74], r: [0, 0, PI / 2] }, 0.5);
  // earth and ash fill, split logs and coals
  a.add(new T.CylinderGeometry(2.0, 2.3, 0.6, 20), M.stone, { p: [0, 2.3, 0], r: [0, 0.3, 0] }, 0.3);
  for (let i = 0; i < 15; i++) { const lay = Math.floor(i / 5), q = (i % 5) - 2; a.add(new T.CylinderGeometry(0.15, 0.19, rnd.range(2.6, 3.4), 7), glowMat, { p: [lay % 2 ? q * 0.52 : rnd.range(-0.15, 0.15), 2.72 + lay * 0.26, lay % 2 ? rnd.range(-0.15, 0.15) : q * 0.52], r: lay % 2 ? [PI / 2, 0, rnd.range(-0.1, 0.1)] : [0, rnd.range(-0.12, 0.12), PI / 2] }, 0.4); }
  a.build(g);
  const lump = new T.IcosahedronGeometry(0.19, 1), p = lump.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.25 * Math.sin(p.getX(i) * 31 + p.getY(i) * 17); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.75, p.getZ(i) * k); } lump.computeVertexNormals();
  g.add(instances(lump, glowMat, Array.from({ length: 105 }, () => { const r = 2 * Math.sqrt(rnd.next()), t = rnd.range(0, 6.28); return { p: [Math.cos(t) * r, 2.66 + rnd.range(0, 0.12) + 0.3 * (1 - r / 2), Math.sin(t) * r], r: [rnd.range(0, 3), rnd.range(0, 3), 0], s: rnd.range(0.8, 1.6) }; }), { cast: false }));
  return g;
}

function basin(root, M, sky) {
  // plain beaten bowl on a flared foot, a little uneven
  const g = new T.Group(); g.position.set(12, 0, 0); root.add(g);
  const uneven = (geo) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.009 * Math.sin(a * 3 + y) + 0.007 * Math.sin(a * 7 - y * 3); p.setXYZ(i, x * k, y + 0.014 * Math.sin(a * 2 + 1) * (y > 1.5 ? 1 : 0), z * k); } geo.computeVertexNormals(); return geo; };
  const b = new Batch(), put = (pts, n = 56) => b.add(wrap(uneven(lathe(pts, n)), pts), M.mirror);
  // the beaten pattern runs round the bowl without a break
  const wrap = (geo, pts) => { const run = [0], uv = geo.attributes.uv; for (let j = 1; j < pts.length; j++) run.push(run[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1])); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, run[i % pts.length] * 0.45); return geo; };
  put([[0, 0.0], [1.28, 0.0], [1.34, 0.05], [1.33, 0.14], [1.22, 0.2], [0.9, 0.42], [0.62, 0.78], [0.47, 1.15], [0.45, 1.3], [0.55, 1.36], [0.57, 1.44], [0.48, 1.5]]);
  put([[0.46, 1.46], [0.8, 1.52], [1.2, 1.72], [1.5, 2.05], [1.64, 2.42], [1.69, 2.66], [1.78, 2.72], [1.79, 2.78], [1.72, 2.8], [1.64, 2.74], [1.56, 2.42], [1.38, 2.08], [1.0, 1.8], [0, 1.68]]);
  // raised bands
  for (const [r, y, t] of [[1.655, 2.45, 0.022], [1.61, 2.32, 0.016], [0.86, 0.47, 0.02], [1.27, 0.17, 0.02]]) b.add(new T.TorusGeometry(r, t, 6, 56), M.mirror, { p: [0, y, 0], r: [PI / 2, 0, 0] });
  b.build(g);
  // still water that mirrors the sky, with faint rings
  const w = new T.Mesh(new T.CircleGeometry(1.63, 48), new T.ShaderMaterial({ uniforms: { ...sky }, vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform float uTime; ${SKY} void main(){ vec2 q = vW.xz - vec2(12., 0.); float r = length(q); vec3 v = normalize(vW - cameraPosition); vec3 n = normalize(vec3(.012 * sin(q.x * 9. + uTime * .8) + .02 * sin(r * 14. - uTime * 1.3) * q.x / max(r, .1), 1., .012 * sin(q.y * 11. - uTime * .7) + .02 * sin(r * 14. - uTime * 1.3) * q.y / max(r, .1)));
      vec3 d = reflect(v, n); float f = .05 + .95 * pow(clamp(1. - dot(-v, n), 0., 1.), 4.); vec3 c = skyAt(normalize(vec3(d.x, abs(d.y), d.z))) * (.14 + f) + vec3(.03, .022, .02) * (1. - uNight); c += vec3(3., 1.7, .8) * pow(max(dot(d, uSunDir), 0.), 220.) * (1. - uNight);
      c += mix(vec3(.020, .062, .078), vec3(.012, .030, .045), uNight) * (1. - f) * (1. + .15 * sin(r * 14. - uTime * 1.3)); // the water itself
      c += vec3(1.5, .55, .13) * pow(max(dot(d, normalize(vec3(26., 5.5, 0.) - vW)), 0.), 24.) * (.5 + uNight); c *= mix(.45, 1., smoothstep(-1.62, -1.35, -(r))); if (cameraPosition.y > 60.) c = c * .8 + vec3(.030, .046, .060) * (1. - .4 * uNight) + vec3(.10, .06, .045) * smoothstep(.2, 1., sin(q.x * 1.5 - q.y * 1.1 + uTime * .3)) * (1. - uNight); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` }));
  w.rotation.x = -PI / 2; w.position.y = 2.5; g.add(w);
}

function court(root, M, rnd, clock, screenTex) {
  // hangings: 5 cubits high, tied to a post every 5 cubits (Exodus 27:9-18)
  const lin = translucent(M.linen.clone(), 0.55), hangings = [];
  const hang = (w, x, z, r) => { const c = cloth(w, 4.75, lin, clock, { fold: 2.2, depth: 0.07, wind: 0.13, bay: 5, sag: 0.13, repeat: [w / 1.6, 3], detail: 0.62 }); c.position.set(x, 0.12, z); c.rotation.y = r; root.add(c); hangings.push(c); };
  hang(100, -50, 25, 0); hang(100, 50, -25, PI); hang(50, -50, -25, -PI / 2); hang(15, 50, 25, PI / 2); hang(15, 50, -10, PI / 2);
  const posts = []; for (let i = 0; i < 20; i++) posts.push([-47.5 + i * 5, 25.42], [-47.5 + i * 5, -25.42]); for (let i = 0; i < 10; i++) posts.push([-50.42, -22.5 + i * 5], [50.42, -22.5 + i * 5]);
  // the posts stand half a step from the corners, so the hangings meet them at 2.5
  const at = (y, extra = {}) => posts.map(([x, z]) => ({ p: [x + rnd.range(-0.02, 0.02), y, z], r: [rnd.range(-0.012, 0.012), rnd.range(0, 6), rnd.range(-0.012, 0.012)], ...extra }));
  root.add(instances(new T.CylinderGeometry(0.15, 0.18, 5.1, 10), M.wood, at(2.6)));
  root.add(instances(lathe([[0, 0.3], [0.13, 0.3], [0.25, 0.2], [0.25, 0.1], [0.17, 0.04], [0.19, 0]], 14), M.silver, at(4.95), { cast: false })); // capitals overlaid with silver
  root.add(instances(softBox(0.8, 0.42, 0.8, 0.07), M.bronze, at(0.17), { cast: false }));
  const b = new Batch(), rod = (l, x, z, r) => b.add(new T.CylinderGeometry(0.05, 0.05, l, 8), M.silver, { p: [x, 4.92, z], r }, 0.5);
  for (const s of [1, -1]) { rod(100, 0, s * 25.02, [0, 0, PI / 2]); rod(50, s * 50.02, 0, [PI / 2, 0, 0]); }
  b.build(root);
  // cords and pegs hold every post on the outside
  const cord = [], peg = []; for (const [x, z] of posts) { const ox = Math.abs(x) > 50 ? Math.sign(x) : 0, oz = ox ? 0 : Math.sign(z), L = 4.6, a = Math.atan2(2.6, L); if (x > 50 && Math.abs(z) < 11) continue; cord.push({ p: [x + ox * 1.3, L / 2 + 0.1, z + oz * 1.3], r: [oz * -a, 0, ox * a] }); peg.push({ p: [x + ox * 2.6, 0.15, z + oz * 2.6], r: [oz * 0.35, 0, ox * -0.35] }); }
  root.add(instances(new T.CylinderGeometry(0.022, 0.022, 5.28, 4), M.rope, cord, { cast: false }), instances(new T.CylinderGeometry(0.05, 0.035, 0.7, 6), M.bronze, peg, { cast: false }));
  const gateMat = translucent(new T.MeshStandardMaterial({ map: screenTex, color: 0xb8aca2, normalMap: M.linen.normalMap, normalScale: new T.Vector2(0.5, 0.5), roughness: 0.95, side: T.DoubleSide, envMapIntensity: 1.0, emissive: 0xffffff, emissiveMap: screenTex, emissiveIntensity: 0 }), 0.34);
  return door(root, 20, 4.75, 50, 0.12, gateMat, clock, { wind: 0.16, repeat: [4, 1], fold: 3.1, depth: 0.1 });
}

/** A screen in two halves that are drawn to the sides. */
function door(parent, w, h, x, y, mat, clock, { wind = 0, repeat, fold, depth }) {
  const halves = [1, -1].map((s) => { const c = cloth(w / 2 + 0.06, h, mat, clock, { fold, depth, wind, sag: 0.05, repeat: [(repeat[0] / 2) * (1 + 0.12 / w), repeat[1]], detail: 1, side: s }); c.position.set(x + s * 0.006, y, (s * w) / 2); c.rotation.y = s * (PI / 2); parent.add(c); return c; });
  return { open: 0, to: 0, meshes: halves, set(v) { this.open = v; const e = smooth(0, 1, v); halves.forEach((c) => { c.userData.cloth.uOpen.value = e; }); } };
}

// ---------------------------------------------------------------- the tent

function tentBody(tab, M) {
  const b = new Batch(), k = new Batch();
  // 48 boards, 10 x 1.5 cubits, each on two silver sockets (Exodus 26:15-25)
  const board = (x, z, turn, i) => { b.add(softBox(1.485, 9.7, 0.22, 0.035), M.gold, { p: [x, 5.15, z], r: [Math.sin(i * 7.1) * 0.0016, turn, Math.sin(i * 3.7) * 0.0012] }, 0.31); for (const d of [-0.37, 0.37]) k.add(softBox(0.7, 0.34, 0.5, 0.04), M.silver, { p: turn ? [x, 0.17, z + d] : [x + d, 0.17, z], r: [0, turn, 0] }, 0.6); };
  let n = 0; for (let i = 0; i < 20; i++) for (const s of [1, -1]) board(-0.75 - i * 1.5, s * 5.12, 0, n++);
  for (let i = 0; i < 8; i++) board(-30.12, -5.25 + i * 1.5, PI / 2, n++); // six, and two corner boards that close the ends of the side walls (26:22-25)
  // bars run outside the boards, under the coverings
  for (const y of [1.6, 3.4, 5.15, 6.9, 8.6]) for (const s of [1, -1]) b.add(new T.CylinderGeometry(0.1, 0.1, 29.6, 8), M.gold, { p: [-15, y, s * 5.34], r: [0, 0, PI / 2] }, 0.4);
  for (const y of [1.6, 3.4, 5.15, 6.9, 8.6]) b.add(new T.CylinderGeometry(0.1, 0.1, 11.6, 6), M.gold, { p: [-30.33, y, 0], r: [PI / 2, 0, 0] }, 0.4); // five on the west side too (26:27)
  b.build(tab); k.build(tab);
  const f = new T.Mesh(new T.PlaneGeometry(30.4, 10.2), M.floor); f.rotation.x = -PI / 2; f.position.set(-15, 0.02, 0); f.receiveShadow = true; const u = f.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setXY(i, u.getX(i) * 30 / 9, u.getY(i) * 10 / 9); tab.add(f);
  // pillars: five of the screen on bronze (26:37), four of the veil on silver (26:32)
  const pillar = (x, z, gold, foot, out) => { const g = new T.Vector3(); const pts = [[0, 0.3], [0.27, 0.3], [0.27, 0.42], [0.2, 0.5], [0.185, 5], [0.17, 9.0], [0.22, 9.06], [0.22, 9.14], [0.18, 9.2], [0.3, 9.5], [0.31, 9.62], [0, 9.62]]; out.add(lathe(pts, 24), gold, { p: [x, 0, z] }, 0.4); out.add(softBox(0.86, 0.36, 0.86, 0.06, 2), foot, { p: [x, 0.18, z] }, 0.6); return g; };
  const c = new Batch(); for (const z of [-4.6, -2.3, 0, 2.3, 4.6]) pillar(0.15, z, M.goldOut, M.bronze, c); c.add(new T.CylinderGeometry(0.07, 0.07, 10, 8), M.goldOut, { p: [0.15, 9.35, 0], r: [PI / 2, 0, 0] }, 0.4); c.build(tab);
  const v = new Batch(); for (const z of [-3.9, -1.3, 1.3, 3.9]) pillar(-20.62, z, M.gold, M.silver, v); v.add(new T.CylinderGeometry(0.06, 0.06, 10, 8), M.gold, { p: [-20.08, 8.72, 0], r: [PI / 2, 0, 0] }, 0.4);
  for (let i = 0; i < 18; i++) v.add(new T.TorusGeometry(0.1, 0.02, 5, 12), M.gold, { p: [-20.05, 8.66, -4.7 + i * 0.553] }); // hooks of gold (26:32); the veil hangs low enough to show the pillar heads
  for (const z of [-3.9, -1.3, 1.3, 3.9]) v.add(new T.CylinderGeometry(0.04, 0.04, 0.5, 8), M.gold, { p: [-20.32, 8.72, z], r: [0, 0, PI / 2] });
  v.build(tab);
}

/** Coverings: goats' hair, red rams' skins, outer skins (Exodus 26:7-14). Each lies over the one below and sags a little. */
function coverings(roof, M, inner) {
  // ceiling of the woven inner curtain
  const c = new T.Mesh(new T.PlaneGeometry(30.3, 10.3, 90, 16), inner); const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.17 * Math.cos((p.getY(i) / 5.15) * (PI / 2)) * (0.8 + 0.2 * Math.sin(p.getX(i) * 0.9)) + 0.035 * Math.sin(p.getX(i) * 2.1 + Math.sin(p.getY(i)))); c.geometry.computeVertexNormals();
  c.rotation.x = PI / 2; c.position.set(-15, 10.0, 0); c.receiveShadow = true; roof.add(c);
  const layer = (mat, off, front, hem, seed, tile) => {
    // cross-section from one hem over the roof to the other; more points on the hanging sides
    const prof = [], side = (s) => { const a = []; for (let i = 0; i <= 13; i++) { const t = i / 13; a.push([s * (5.42 + off + 0.26 * (1 - mix(hem, 9.75, t) / 9.75)), mix(hem, 9.75 + off, t), t]); } a.push([s * (5.3 + off), 10.05 + off, 1.02]); a.push([s * 5.0, 10.16 + off, 1.04]); return a; };
    prof.push(...side(-1)); for (let i = 1; i < 12; i++) { const t = i / 12; prof.push([mix(-5, 5, t), 10.16 + off - 0.16 * Math.sin(t * PI), 2]); } prof.push(...side(1).reverse());
    const n = 104, pos = [], uv = [], idx = [], m = prof.length; let run = [0]; for (let j = 1; j < m; j++) run.push(run[j - 1] + Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1]));
    for (let i = 0; i <= n; i++) prof.forEach(([z, y, t], j) => {
      const u = i / n, L = front + 30.7 + off, x = front - u * L; const low = t < 1 ? 1 - y / (9.75 + off) : 0, s = Math.sign(z);
      // cloth falls in uneven folds that only push outward, so boards and bars stay covered
      const fold = 0.5 + 0.5 * Math.sin(x * 1.9 + 0.7 * Math.sin(x * 0.61) + 0.4 + low * 0.5), fine = 0.5 + 0.5 * Math.sin(x * 4.3 + 1.7 * Math.sin(x * 0.9) - low * 1.2);
      const free = smooth(0.4, 1.9, x) * 1.35; // the part in front of the pillars hangs loose
      const dz = s * low * (0.3 * fold + 0.11 * fine) - s * free * (t < 1 ? 0.2 * (1 - low) + 0.1 * Math.sin(y * 1.7 + 1.2) : 0);
      const top = t >= 2 ? 0.05 * Math.sin(x * 2.1) * Math.sin((z + 5) * 0.6) + 0.03 * Math.sin(x * 4.7 + z) : 0, droop = t >= 1 ? free * (0.34 + 0.1 * Math.sin(z * 1.9 + 0.8) + 0.05 * Math.sin(z * 4.3)) : 0;
      const frontEdge = i === 0 ? 0.13 * Math.sin(j * 0.55 + seed) + 0.05 * Math.sin(j * 1.7) : 0;
      pos.push(x + frontEdge, y + top - droop + (t < 0.05 ? 0.16 * Math.sin(x * 0.9 + seed) + 0.1 * Math.sin(x * 2.3) : 0), (z + dz) * (1 + 0.135 * smooth(-27, -29.6, x))); uv.push(...(mat === M.goatIn ? [run[j] / tile, (x - front) / tile] : [(x - front) / tile, run[j] / tile])); // the goats' hair curtains run across the tent
    });
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; idx.push(a, a + 1, b, a + 1, b + 1, b); }
    // turned-in edge at the front, so the layer has thickness
    const base = pos.length / 3; for (let j = 0; j < m; j++) { const z = pos[j * 3 + 2], y = pos[j * 3 + 1]; pos.push(pos[j * 3], y, z, pos[j * 3] - 0.08, y - (prof[j][2] >= 1 ? 0.2 + 0.05 * Math.sin(z * 2.7 + seed) : 0), z - Math.sign(z) * (prof[j][2] < 1 ? 0.12 : 0)); uv.push(0, run[j] / tile, 0.03, run[j] / tile); } for (let j = 0; j < m - 1; j++) { const a = base + j * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    // back wall
    const back = pos.length / 3; pos.push(-30.7 - off, 5, 0); uv.push(0.5, 0.5); for (let j = 0; j < m - 1; j++) { const a = n * m + j; idx.push(a, a + 1, back); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const o = new T.Mesh(g, mat); o.castShadow = mat !== M.ram; o.receiveShadow = true; roof.add(o); // the middle layer's shadow falls inside that of the others
  };
  layer(M.goatIn, 0.03, 1.7, 0.55, 0.4, 16); layer(M.ram, 0.1, 1.4, 1.25, 2.2, 8); layer(M.leather, 0.17, 1.05, 2.05, 4.1, 9);
  // ropes and pegs
  const b = new Batch(); for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const x = -0.6 - i * 3.65, y = 2.3, z = s * (i === 8 ? 6.5 : 5.95); b.add(tube([[x, y, z], [x, y * 0.42, s * 8.5], [x, 0.12, s * 10.4]], 0.032, 6, 4), M.rope); b.add(new T.CylinderGeometry(0.07, 0.04, 0.85, 6), M.bronze, { p: [x, 0.22, s * 10.45], r: [s * 0.35, 0, 0] }); }
  b.build(roof, { cast: false });
}

// ---------------------------------------------------------------- vessels of the holy place

/** Almond blossom cup: calyx and five petals, "with its bulb and its flower" (Exodus 25:33). */
function blossom(b, mat, p, r, s) {
  const m = matrix({ p, r, s }), put = (g, q) => b.add(g, mat, m.clone().multiply(matrix(q)));
  put(new T.SphereGeometry(0.115, 10, 7), { s: [1, 0.72, 1] });
  put(lathe([[0.045, 0.04], [0.09, 0.1], [0.135, 0.19], [0.15, 0.26], [0.12, 0.25], [0.04, 0.16]], 12), {});
  for (let i = 0; i < 5; i++) put(new T.SphereGeometry(0.07, 6, 4), { p: [Math.cos(i * 1.2566) * 0.13, 0.245, Math.sin(i * 1.2566) * 0.13], r: [0, -i * 1.2566, -0.5], s: [0.38, 1.05, 0.95] });
}
function lampstand(tab, M) {
  const a = new T.Group(); a.name = 'lampstand'; a.position.set(-10, 0, 3.3); tab.add(a);
  const b = new Batch(), g = M.goldFine, top = 3.3, lamps = [];
  b.add(lathe([[0, 0], [0.82, 0], [0.86, 0.05], [0.83, 0.13], [0.66, 0.2], [0.44, 0.34], [0.27, 0.55], [0.17, 0.8], [0.13, 0.95], [0, 0.95]], 40), g, {}, 0.5); // small solid flared base
  b.add(lathe([[0.1, 0.9], [0.17, 0.96], [0.17, 1.02], [0.1, 1.08], [0.095, 2], [0.085, top], [0, top]], 18), g, {}, 0.5);
  for (const r of [0.55, 1.1, 1.65]) {
    b.add(new T.TorusGeometry(r, 0.07, 10, 40, PI), g, { p: [0, top - 0.03, 0], r: [0, 0, PI] }, 0.5);
    for (const s of [1, -1]) for (const k of r < 1 ? [0.27, 0.51, 0.75] : [0.3, 0.58, 0.86]) { const t = (k * PI) / 2; blossom(b, g, [s * Math.sin(t) * r, top - 0.03 - Math.cos(t) * r, 0], [0, 0, s * (t - PI / 2)], r < 1 ? 0.68 : 0.94); }
    b.add(new T.SphereGeometry(0.15, 14, 10), g, { p: [0, top - r - 0.03, 0], s: [1, 0.85, 1] }); // a bulb under each pair of branches
  }
  for (const y of [1.28, 1.84, 2.36, 2.98]) blossom(b, g, [0, y, 0], [0, 0, 0], 1.12);
  // open saucer lamps, rim pinched to a spout that points to the room
  const saucer = lathe([[0, 0.05], [0.12, 0.05], [0.2, 0.09], [0.245, 0.17], [0.23, 0.175], [0.17, 0.12], [0, 0.09]], 24), p = saucer.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), k = smooth(0.02, -0.24, z); p.setXYZ(i, x * (1 - 0.72 * k * smooth(0.08, 0.17, p.getY(i))), p.getY(i) + 0.03 * k, z * (1 + 0.38 * k)); } saucer.computeVertexNormals();
  for (let i = -3; i <= 3; i++) { const x = i * 0.55; b.add(lathe([[0.075, -0.06], [0.1, 0], [0.16, 0.05], [0.1, 0.07], [0, 0.07]], 14), g, { p: [x, top, 0] }, 0.5); b.add(saucer, g, { p: [x, top + 0.0, 0] }, 0.6); lamps.push([-10 + x, top + 0.17, 3.3 - 0.27]); }
  b.build(a);
  return lamps;
}

function table(tab, M, rnd) {
  const a = new T.Group(); a.position.set(-10, 0, -3.3); tab.add(a); const b = new Batch(), g = M.goldFine;
  const box = (w, h, d, x, y, z, r = 0.025) => b.add(softBox(w, h, d, r, 2), g, { p: [x, y, z] }, 0.55);
  box(2, 0.09, 1, 0, 1.455, 0);
  for (const s of [1, -1]) { // rail of a handbreadth with two mouldings (25:24-25)
    box(1.96, 0.17, 0.05, 0, 1.33, s * 0.455); box(0.05, 0.17, 0.92, s * 0.955, 1.33, 0);
    for (const [y, t] of [[1.515, 0.035], [1.235, 0.026]]) { b.add(new T.CylinderGeometry(t, t, 2.02, 8), g, { p: [0, y, s * 0.49], r: [0, 0, PI / 2] }); b.add(new T.CylinderGeometry(t, t, 1.02, 8), g, { p: [s * 0.99, y, 0], r: [PI / 2, 0, 0] }); }
    for (let i = -9; i <= 9; i++) b.add(new T.SphereGeometry(0.026, 6, 5), g, { p: [i * 0.1, 1.33, s * 0.485] });
    for (let i = -4; i <= 4; i++) b.add(new T.SphereGeometry(0.026, 6, 5), g, { p: [s * 0.985, 1.33, i * 0.1] });
    b.add(new T.CylinderGeometry(0.048, 0.048, 4.4, 12), g, { p: [0, 1.12, s * 0.6], r: [0, 0, PI / 2] }, 0.5);
    for (const e of [1, -1]) b.add(new T.SphereGeometry(0.075, 12, 8), g, { p: [e * 2.2, 1.12, s * 0.6] });
  }
  corners((x, z) => { // legs with a slight swell and a turned foot
    b.add(lathe([[0, 0], [0.09, 0], [0.095, 0.05], [0.06, 0.1], [0.05, 0.16], [0.062, 0.6], [0.075, 1.05], [0.09, 1.12], [0.075, 1.17], [0.085, 1.28], [0, 1.28]], 14), g, { p: [x * 0.88, 0, z * 0.4] }, 0.5);
    b.add(ringShape(0.075, 0.022), g, { p: [x * 0.88, 1.12, z * 0.6], r: [0, PI / 2, 0] }); b.add(softBox(0.075, 0.075, 0.11, 0.015), g, { p: [x * 0.88, 1.12, z * 0.485] }); // held by a lug on the leg, close to the rail (25:26-27)
  });
  // plates, two stacks of six loaves, each with a cup of frankincense on top (Leviticus 24:5-7)
  for (const x of [-0.5, 0.5]) {
    b.add(lathe([[0, 0], [0.3, 0], [0.42, 0.03], [0.44, 0.05], [0.3, 0.025], [0, 0.025]], 28), g, { p: [x, 1.5, 0] }, 0.5);
    let y = 1.53; for (let i = 0; i < 6; i++) {
      const h = rnd.range(0.115, 0.135), R = rnd.range(0.375, 0.41), sh = lathe([[0, 0], [R * 0.9, 0], [R * 0.985, h * 0.2], [R, h * 0.48], [R * 0.97, h * 0.76], [R * 0.88, h * 0.95], [R * 0.6, h * 1.03], [0, h * 1.05]], 24), p = sh.attributes.position, q = rnd.range(0, 6);
      for (let k = 0; k < p.count; k++) { const X = p.getX(k), Z = p.getZ(k), t = Math.atan2(Z, X), w = 1 + 0.03 * Math.sin(t * 3 + q) + 0.02 * Math.sin(t * 5 - q); p.setXYZ(k, X * w, p.getY(k) + 0.008 * Math.sin(t * 2 + q) + 0.006 * Math.sin(X * 14 + q), Z * w); } sh.computeVertexNormals(); const uv = sh.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, p.getX(k) * 0.9 + i * 0.31 + x, p.getZ(k) * 0.9 + p.getY(k) * 0.8 + i * 0.17);
      b.add(sh, M.bread, { p: [x + rnd.range(-0.015, 0.015), y, rnd.range(-0.015, 0.015)], r: [0, rnd.range(0, 6), 0] }); y += h * 0.99;
    }
    b.add(lathe([[0, 0], [0.06, 0], [0.055, 0.02], [0.1, 0.06], [0.125, 0.12], [0.11, 0.12], [0.08, 0.07], [0, 0.06]], 20), g, { p: [x, y - 0.01, 0] });
    for (let i = 0; i < 12; i++) b.add(new T.IcosahedronGeometry(0.022, 0), M.incense, { p: [x + rnd.range(-0.06, 0.06), y + 0.09 + rnd.range(0, 0.02), rnd.range(-0.06, 0.06)] });
  }
  // jug and bowl for the drink offerings (25:29)
  b.add(lathe([[0, 0], [0.09, 0], [0.13, 0.08], [0.14, 0.17], [0.09, 0.27], [0.055, 0.33], [0.06, 0.4], [0.085, 0.43], [0.06, 0.42], [0, 0.34]], 20), g, { p: [0, 1.5, -0.22] }, 0.5); b.add(tube([[0.06, 0.4, 0], [0.16, 0.38, 0], [0.18, 0.26, 0], [0.13, 0.16, 0]], 0.014, 12, 6), g, { p: [0, 1.5, -0.22], r: [0, 0.6, 0] });
  b.add(lathe([[0, 0], [0.06, 0], [0.12, 0.05], [0.145, 0.1], [0.13, 0.1], [0.05, 0.03], [0, 0.03]], 20), g, { p: [0, 1.5, 0.22] }, 0.5);
  b.build(a);
}

function incenseAltar(tab, M, rnd, coal) {
  const a = new T.Group(); a.position.set(-17.6, 0, 0); tab.add(a); const b = new Batch(), g = M.goldFine, box = (w, h, d, y, r = 0.03) => b.add(softBox(w, h, d, r, 2), g, { p: [0, y, 0] }, 0.5);
  box(1, 1.84, 1, 0.98); box(1.1, 0.16, 1.1, 0.08); box(1.05, 0.06, 1.05, 0.2);
  for (const s of [1, -1]) { for (const [w, y, t] of [[0.51, 1.72, 0.045], [0.52, 1.79, 0.028]]) { b.add(new T.CylinderGeometry(t, t, 1.06, 8), g, { p: [0, y, s * w], r: [0, 0, PI / 2] }); b.add(new T.CylinderGeometry(t, t, 1.06, 8), g, { p: [s * w, y, 0], r: [PI / 2, 0, 0] }); }
    // framed panels on the sides
    for (const y of [0.42, 1.5]) { b.add(softBox(0.76, 0.045, 0.03, 0.012), g, { p: [0, y, s * 0.505] }); b.add(softBox(0.03, 0.045, 0.76, 0.012), g, { p: [s * 0.505, y, 0] }); } for (const q of [1, -1]) { b.add(softBox(0.045, 1.12, 0.03, 0.012), g, { p: [q * 0.36, 0.96, s * 0.505] }); b.add(softBox(0.03, 1.12, 0.045, 0.012), g, { p: [s * 0.505, 0.96, q * 0.36] }); }
    b.add(new T.CylinderGeometry(0.042, 0.042, 3.6, 10), g, { p: [0, 1.6, s * 0.62], r: [0, 0, PI / 2] }, 0.5); }
  corners((x, z) => { b.add(horn(0.25, 0.2), M.goldRough, cornerPlace(x, z, 0.5, 1.895, 0.5), 0.7); if (x === z) return; b.add(ringShape(0.07, 0.02), g, { p: [x * 0.4, 1.6, z * 0.62], r: [0, PI / 2, 0] }); });
  b.add(lathe([[0, 0], [0.24, 0], [0.31, 0.05], [0.32, 0.09], [0.28, 0.08], [0.2, 0.04], [0, 0.04]], 26), M.bronze, { p: [0, 1.9, 0] });
  b.build(a);
  const lump = new T.IcosahedronGeometry(0.05, 0); a.add(instances(lump, coal, Array.from({ length: 42 }, () => { const r = 0.24 * Math.sqrt(rnd.next()), t = rnd.range(0, 6.28); return { p: [Math.cos(t) * r, 1.96 + 0.05 * (1 - r * 4) + rnd.range(0, 0.02), Math.sin(t) * r], r: [rnd.range(0, 3), rnd.range(0, 3), 0], s: rnd.range(0.6, 1.2) }; }), { cast: false }));
}

/** A calm kneeling winged figure in a long pleated robe, head bowed, facing +x. The face is a smooth surface without features. */
function cherub(b, mat, place, fine, M2 = mat) {
  const { limb, egg, join } = sdf;
  // the robe hides the body: a wide skirt over the folded knees, a straight upper garment, broad sleeves
  const skirt = join(0.13, egg(0.02, 0.07, 0, 0.29, 0.15, 0.235), limb([-0.1, 0.17, 0], [0.13, 0.13, 0], 0.16, 0.13), limb([-0.1, 0.25, 0], [-0.07, 0.42, 0], 0.17, 0.145));
  const upper = join(0.09, limb([-0.08, 0.36, 0], [0.0, 0.62, 0], 0.145, 0.13), limb([-0.005, 0.67, -0.105], [-0.005, 0.67, 0.105], 0.078));
  const sleeves = [1, -1].map((s) => join(0.05, limb([0.0, 0.65, s * 0.145], [0.085, 0.45, s * 0.165], 0.068, 0.078), limb([0.085, 0.45, s * 0.165], [0.2, 0.36, s * 0.06], 0.078, 0.062)));
  const hands = limb([0.21, 0.355, -0.03], [0.255, 0.335, 0.03], 0.036, 0.036);
  // bowed head under a smooth cloth that falls over the shoulders and back
  const head = join(0.05, egg(0.125, 0.862, 0, 0.078, 0.1, 0.074), limb([0.03, 0.74, 0], [0.085, 0.82, 0], 0.055, 0.05));
  const veil = join(0.07, egg(0.07, 0.892, 0, 0.108, 0.104, 0.106), limb([0.0, 0.85, 0], [-0.075, 0.56, 0], 0.1, 0.105), limb([0.02, 0.8, 0], [0.01, 0.66, 0], 0.09, 0.13));
  const f = join(0.014, join(0.03, join(0.06, join(0.1, skirt, upper), ...sleeves), hands), join(0.012, head, veil));
  const pleat = (p) => { const low = 1 - smooth(0.2, 0.62, p[1]), a = Math.atan2(p[2], p[0] + 0.05); return f(p) + 0.0075 * low * Math.sin(a * 20 + p[1] * 3) + 0.004 * (1 - low) * (p[1] < 0.7 ? 1 : 0.5) * Math.sin(p[2] * 95 + p[0] * 25); };
  const m0 = matrix(place); b.add(sculpt(pleat, [-0.42, -0.02, -0.32], [0.38, 1.05, 0.32], fine ? 0.0255 : 0.034), mat, m0, 0.7);
  // wings: the arm rises from the back and bends forward over the cover; three rows of feathers stand on its outer side,
  // up and back at the shoulder, straight forward at the tip, so the figure below stays in view
  const feather = (len, wid) => {
    const g = new T.PlaneGeometry(1, 1, 2, 4), p = g.attributes.position, V = [0, 0.4, 0.74, 0.92, 1], K = [0.8, 1, 0.98, 0.72, 0.16];
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, r = 4 - Math.floor(i / 3), v = V[r]; p.setXYZ(i, u * wid * K[r] * 0.5, -v * len, (1 - Math.abs(u)) * 0.008 - 0.06 * v * v * len); }
    g.computeVertexNormals(); return g;
  };
  const arm = new T.CatmullRomCurve3([[-0.04, 0.6], [-0.18, 0.8], [-0.19, 1.02], [-0.03, 1.19], [0.24, 1.25], [0.52, 1.2]].map(([x, y]) => new T.Vector3(x, y, 0)));
  for (const s of [1, -1]) {
    const w = m0.clone().multiply(matrix({ p: [0, 0, s * 0.09], r: [s * 0.3, s * -0.16, 0] })), q = new T.Vector3();
    b.add(new T.TubeGeometry(arm, 24, 0.034, 7), mat, w, 0.6);
    [[21, 0.4, 0.7, 0.4, 0.088, 0], [17, 0.26, 0.42, 0.25, 0.086, 0.016], [14, 0.14, 0.22, 0.15, 0.082, 0.032]].forEach(([n, l0, l1, l2, wd, lift]) => {
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), len = u < 0.55 ? mix(l0, l1, smooth(0, 0.55, u)) : mix(l1, l2, smooth(0.55, 1, u)), ang = mix(4.35, 1.62, u ** 0.85); arm.getPointAt(mix(0.0, 1, u), q);
        // rows overlap on both sides of the wing, so it is whole from the front and from behind
        for (const side of lift ? [1, -1] : [1]) b.add(feather(len, wd), M2, w.clone().multiply(matrix({ p: [q.x, q.y, side * (lift + i * 0.0014)], r: [0, 0, ang] })), 0.6);
      }
    });
  }
}
function ark(tab, M, fine) {
  const a = new T.Group(); a.position.set(-25.3, 0, 0); tab.add(a); const b = new Batch(), g = M.goldArk, box = (w, h, d, y, r = 0.03) => b.add(softBox(w, h, d, r, 2), g, { p: [0, y, 0] }, 0.45);
  box(1.44, 1.24, 2.44, 0.86); box(1.56, 0.12, 2.56, 0.24, 0.05); box(1.5, 0.06, 2.5, 0.34);
  for (const s of [1, -1]) { // moulding round the top, framed sides
    for (const [o, y, t] of [[0.745, 1.43, 0.05], [0.755, 1.5, 0.03]]) { b.add(new T.CylinderGeometry(t, t, 2.56, 10), g, { p: [s * o, y, 0], r: [PI / 2, 0, 0] }); b.add(new T.CylinderGeometry(t, t, 1.56, 10), g, { p: [0, y, s * (o + 0.5)], r: [0, 0, PI / 2] }); }
    for (const y of [0.5, 1.26]) { b.add(softBox(0.035, 0.05, 2.2, 0.015), g, { p: [s * 0.725, y, 0] }); b.add(softBox(1.2, 0.05, 0.035, 0.015), g, { p: [0, y, s * 1.225] }); }
    for (const z of [-1.08, 0, 1.08]) b.add(softBox(0.035, 0.76, 0.05, 0.015), g, { p: [s * 0.725, 0.88, z] });
    b.add(new T.CylinderGeometry(0.065, 0.065, 6.4, 14), g, { p: [0.25, 0.36, s * 1.42], r: [0, 0, PI / 2] }, 0.45); for (const e of [1, -1]) b.add(new T.SphereGeometry(0.09, 12, 8), g, { p: [0.25 + e * 3.2, 0.36, s * 1.42] });
  }
  corners((x, z) => { b.add(softBox(0.24, 0.2, 0.24, 0.04, 2), g, { p: [x * 0.64, 0.1, z * 1.14] }); b.add(ringShape(0.105, 0.03), g, { p: [x * 0.56, 0.36, z * 1.42], r: [0, PI / 2, 0] }); });
  b.add(softBox(1.52, 0.13, 2.52, 0.035, 2), M.goldCover, { p: [0, 1.575, 0] }, 0.45); // the atonement cover
  for (const s of [1, -1]) cherub(b, g, { p: [0, 1.64, s * 0.9], r: [0, s * (PI / 2), 0], s: 1.12 }, fine, M.goldWing);
  b.build(a);
}

// ---------------------------------------------------------------- reflections inside: a small painted room for the gold to mirror
function roomLight(renderer, own, { lamps, door: doorLight }) {
  const s = new T.Scene(), m = new T.ShaderMaterial({ side: T.BackSide, uniforms: { uLamp: { value: lamps }, uDoor: { value: doorLight } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform float uLamp, uDoor; void main(){ vec3 L = vec3(0., -1., 3.4); float d = distance(vP, L), k = 1. / (1. + d * d * .09); vec3 c;
      if (vP.y > 4.9) c = vec3(.050, .020, .030) * (.4 + 3. * k) + vec3(.34, .19, .09) * uDoor * smoothstep(-6., 9., vP.x); else if (vP.y < -4.9) c = vec3(.075, .042, .024) * (.25 + 3. * k);
      else { float b = abs(fract((abs(vP.z) > 4.9 ? vP.x : vP.z) / 1.5) - .5); c = vec3(.62, .30, .075) * (.10 + 2.2 * k) * mix(.25, 1., smoothstep(-.5, -.46, -(b))) * (.75 + .25 * sin(vP.y * 1.7 + floor(vP.x / 1.5) * 2.4)); }
      c *= uLamp; if (uDoor > .5) c += vec3(1.7, .92, .40) * smoothstep(8.5, 10., -(vP.x)) * smoothstep(-3.5, 1.5, vP.y) + vec3(.5, .27, .12) * smoothstep(4.8, 5., vP.y) * smoothstep(-6., 10., -(vP.x)); if (vP.x > 9.9) { float o = smoothstep(-4., -1., -(abs(vP.z))); c = c * .4 + vec3(1.5, .8, .42) * uDoor * o * smoothstep(-5., 2., -(vP.y)); } gl_FragColor = vec4(c, 1.); }` });
  s.add(new T.Mesh(new T.BoxGeometry(20, 10, 10), m));
  if (lamps > 0.5) for (let i = -3; i <= 3; i++) { const f = new T.Mesh(new T.SphereGeometry(0.17, 8, 8), new T.MeshBasicMaterial({ color: new T.Color(60, 32, 11) })); f.position.set(i * 0.55, -1.2, 3.1); s.add(f); }
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02, 0.1, 60); pm.dispose(); own.add(rt); s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
  return rt.texture;
}
function skyLight(renderer, own, sky) {
  const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(20, 32, 20), new T.ShaderMaterial({ side: T.BackSide, uniforms: { ...sky, uNight: { value: 0 } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; ${SKY} void main(){ vec3 d = normalize(vP), c = skyAt(d); c = mix(c * 1.25, vec3(.30, .165, .095), smoothstep(-.03, .06, -(d.y))); gl_FragColor = vec4(c, 1.); }` })));
  const pm = new T.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02); pm.dispose(); own.add(rt); s.children[0].geometry.dispose(); s.children[0].material.dispose();
  return rt.texture;
}

// ---------------------------------------------------------------- the scene
export async function mountTabernacle(canvas, options = {}) {
  const { reducedMotion = false, onReady, onArrive, onQuality, onError } = options;
  const auto = !['high', 'low'].includes(options.quality), own = new Owner();
  let tier = auto ? guessQuality() : options.quality, dead = false, paused = false, raf = 0;

  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: tier === 'low', powerPreference: 'high-performance' }); } catch (e) { onError?.(e); throw e; }
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = true; renderer.info.autoReset = false;

  const rnd = random(11), scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.12, 3200);
  const clock = { value: 0 }, sky = { uNight: { value: 0 }, uSunDir: { value: SUN }, uTime: clock };
  const baker = new Baker(renderer, own);
  await breathe(); const noise = baker.texture(256, 'void main(){ gl_FragColor = vec4(fbm(vUv, 5., 5), fbm(vUv + .3, 9., 4), cells(vUv, 9.).x, vnoise(vUv, vec2(40.))); }'), atlas = puffAtlas(baker, tier === 'high' ? 512 : 256);
  const M = await makeMaterials(baker, tier, rnd, own, sky);
  M.goldRough = own.add(M.goldFine.clone()); Object.assign(M.goldRough, { roughness: 1.7, color: new T.Color(0xb89a78) });
  M.incense = own.add(new T.MeshStandardMaterial({ color: 0xe8d6a6, roughness: 0.6 }));

  // light: a low sun, the sky, and four fires (altar, lampstand, light in the holy of holies, pillar of cloud)
  await breathe(); scene.environment = skyLight(renderer, own, sky);
  await breathe(); const holy = roomLight(renderer, own, { lamps: 1, door: 0.12 }), most = roomLight(renderer, own, { lamps: 0.32, door: 1.5 });
  const sun = new T.DirectionalLight(0xffa766, 6.2); sun.position.copy(SUN).multiplyScalar(130); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 40, bottom: -40, near: 20, far: 240 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.06; sun.shadow.autoUpdate = false; scene.add(sun);
  const point = (color, dist, decay, p) => { const l = new T.PointLight(color, 0, dist, decay); l.position.set(...p); scene.add(l); return l; };
  const fireL = point(0xff7a2c, 42, 1.7, [26, 4.6, 0]), lampL = point(0xffa24d, 26, 1.75, [-10, 4.15, 2.2]), arkL = point(0xffb468, 13, 1.7, [-22.2, 7.4, 0.8]), cloudL = point(0xff8436, 150, 1.25, [-25, 24, 0]);
  Object.assign(lampL.shadow, { bias: -0.004, normalBias: 0.05, radius: 3, autoUpdate: false }); lampL.shadow.mapSize.set(512, 512); lampL.shadow.camera.near = 0.35;

  // materials that live in lamp light mirror the painted room, not the evening sky
  const indoors = (m, env, k) => { m.envMap = env; m.envMapIntensity = k; return m; };
  M.goldArk = own.add(M.goldFine.clone()); indoors(M.goldArk, most, 1.5); M.goldWing = own.add(M.goldArk.clone()); M.goldWing.side = T.DoubleSide; M.goldWing.normalScale = new T.Vector2(0.12, 0.12); Object.assign(M.goldWing, { roughness: 0.95, emissive: new T.Color(0x6b3f12), emissiveIntensity: 0.3 });
  M.goldCover = own.add(M.goldArk.clone()); Object.assign(M.goldCover, { roughness: 1.45, emissive: new T.Color(0x6b3f12), emissiveIntensity: 0.22 }); // its top faces the dark ceiling
  for (const [k, v] of [['gold', 0.85], ['goldFine', 1.15], ['silver', 0.6], ['floor', 0.5], ['bread', 1.0], ['incense', 1], ['goldRough', 0.8]]) indoors(M[k], holy, v);
  M.silverOut = M.silver.clone(); M.silverOut.envMap = null; M.silverOut.envMapIntensity = 1; own.add(M.silverOut);
  M.goatIn = own.add(new T.MeshStandardMaterial().copy(M.goat)); M.goatIn.userData = {};
  M.mirror.envMapIntensity = 1.25;

  await breathe(); const veilTex = canvasTexture(800, 1024, (g, w, h) => drawVeil(g, w, h, rnd), own), screenTex = canvasTexture(640, 1200, (g, w, h) => drawScreen(g, w, h, rnd), own);
  const woven = (tex, env, k) => indoors(new T.MeshStandardMaterial({ map: tex, normalMap: M.linen.normalMap, normalScale: new T.Vector2(0.55, 0.55), roughness: 0.95, side: T.DoubleSide }), env, k);
  // glowing wood and coal: dark crust, light in the cracks
  const ember = own.add(new T.MeshStandardMaterial({ color: 0x1a1210, roughness: 0.95 }));
  patch(ember, 'ember', { uniforms: { uTime: clock, uNoise: { value: noise } }, vertexHead: 'varying vec3 vE;', vertex: { begin_vertex: '@ vec4 ew = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\n ew = instanceMatrix * ew;\n#endif\n vE = ew.xyz;' }, fragmentHead: 'varying vec3 vE; uniform sampler2D uNoise; uniform float uTime;', fragment: { emissivemap_fragment: '@ { float a = texture2D(uNoise, vE.xz * .37 + vE.y * .21).r, b = texture2D(uNoise, vE.zy * .5 + vE.x * .3 + uTime * .006).g, br = .75 + .25 * sin(uTime * 1.3 + vE.x * 5. + vE.z * 4.); float k = smoothstep(.46, .72, a * .6 + b * .5) * br; totalEmissiveRadiance += mix(vec3(.9, .07, .006), vec3(2.2, .55, .09), k) * k; }' } });

  for (const k of ['goldRough', 'goldArk', 'goldWing', 'goldCover', 'silverOut']) { M[k].userData = {}; mellow(M[k]); } // copies do not keep added shader code

  // build
  const root = new T.Group(), outside = new T.Group(), tab = new T.Group(), roof = new T.Group(); root.add(outside, tab, roof); scene.add(root);
  const dome = new T.Mesh(new T.SphereGeometry(2600, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...sky, uNoise: { value: noise } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; uniform float uTime; ${SKY}
      float hs(vec3 q){ return fract(sin(dot(q, vec3(12.9, 78.2, 37.7))) * 43758.5); }
      void main(){ vec3 d = normalize(vP), c = skyAt(d); float a = max(dot(d, uSunDir), 0.);
        vec2 q = d.xz / (max(d.y, 0.) + .22); float w = texture2D(uNoise, q * vec2(.10, .24) + uTime * .0004).r * .6 + texture2D(uNoise, q * vec2(.27, .7) + .3).g * .4; // thin high cloud
        float ci = smoothstep(.47, .72, w) * smoothstep(.02, .14, d.y) * smoothstep(-.85, -.3, -(d.y)); c = mix(c, mix(vec3(.58, .28, .30), vec3(1.25, .62, .30), pow(a, 2.5)) , ci * .55 * (1. - uNight * .96));
        c += vec3(2.4, 1.35, .6) * smoothstep(.99955, .99985, a) * (1. - uNight);
        float n = clamp(uNight + smoothstep(.45, .9, d.y) * .35, 0., 1.);
        for (int i = 0; i < 2; i++) { vec3 g = d * (i == 0 ? 150. : 310.), id = floor(g); float r = hs(id); if (r > (i == 0 ? .993 : .990)) { float s = smoothstep(-.42, -0., -(length(fract(g) - .5))); c += mix(vec3(1., .8, .62), vec3(.7, .82, 1.), fract(r * 713.)) * s * (i == 0 ? 1.6 : .6) * (.7 + .3 * sin(uTime * (1. + r * 3.) + r * 900.)) * smoothstep(.02, .25, d.y) * n; } }
        float mq = dot(d, normalize(vec3(.35, .42, -.75))) * 3.2, mw = exp(-mq * mq); c += vec3(.045, .042, .07) * mw * (.4 + 1.2 * texture2D(uNoise, d.xz * .8 + d.y).r) * uNight * smoothstep(0., .4, d.y);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); dome.frustumCulled = false; dome.renderOrder = -10; scene.add(dome);
  await breathe(); land(outside, M, rnd, sky);
  await breathe(); const campParts = camp(outside, M, rnd, clock, noise, atlas, sky);
  scatter(outside, M, rnd, sky);
  soilShade(root);
  const swap = M.silver; M.silver = M.silverOut; const gate = court(root, M, rnd, clock, screenTex); M.silver = swap;
  await breathe(); altar(null, M, rnd, root, ember); await breathe(); basin(root, M, sky);
  await breathe(); tentBody(tab, M);
  await breathe(); const ceil = veilTex.clone(); await breathe(); ceil.repeat.set(30.3 / 2.5, 10.3 / 3.2); ceil.rotation = 0; await breathe(); own.add(ceil); await breathe(); const ceilMat = woven(ceil, holy, 0.5); ceilMat.normalMap = null; await breathe(); coverings(roof, M, ceilMat);
  const tentMat = woven(screenTex, null, 1);
  tentMat.color.set(0xb8aca2); Object.assign(tentMat, { emissive: new T.Color(0xffffff), emissiveMap: screenTex, emissiveIntensity: 0 });
  const tentDoor = door(tab, 10.1, 9.2, -0.22, 0.2, tentMat, clock, { repeat: [4, 2], fold: 3.2, depth: 0.1 });
  const veil = door(tab, 10.1, 8.5, -20, 0.08, woven(veilTex, holy, 1.15), clock, { repeat: [4, 3], fold: 2.5, depth: 0.085 });
  await breathe(); const lamps = lampstand(tab, M); await breathe(); table(tab, M, rnd); await breathe(); incenseAltar(tab, M, rnd, ember); await breathe(); ark(tab, M, tier === 'high');
  const doors = [gate, tentDoor, veil], furniture = tab.children.filter((o) => o.isGroup);
  // who throws a shadow in which light
  const sunCasters = [], lampCasters = [], both = [];
  root.traverse((o) => { if (!o.isMesh || !o.castShadow) return; let p = o; while (p.parent !== tab && p.parent !== root) p = p.parent; if (veil.meshes.includes(o)) both.push(o); else if (furniture.includes(p)) { if (p.name === 'lampstand') o.castShadow = false; else lampCasters.push(o); } else sunCasters.push(o); });

  // fires, smoke, cloud, dust
  const fire = flames([...Array.from({ length: 13 }, (_, i) => { const t = i * 2.4, r = 1.45 * Math.sqrt(i / 13); return { p: [26 + Math.cos(t) * r, 2.75, Math.sin(t) * r], w: rnd.range(1.3, 1.9), h: rnd.range(1.9, 3.1) * (1 - r * 0.22), seed: rnd.next(), wild: 1 }; })], clock, noise, 0.5);
  const lampFire = flames(lamps.map((p, i) => ({ p: [p[0], p[1] - 0.02, p[2]], w: 0.17, h: 0.44, seed: 0.13 + i * 0.137, wild: 0 })), clock, noise, 1);
  const lampGlow = halos([...lamps.map((p, i) => ({ p: [p[0], p[1] + 0.16, p[2]], size: 1.5, color: '#ff9a3d', seed: i * 0.31 }))], clock, 0.3), fireGlow = halos([{ p: [26, 4.2, 0], size: 13, color: '#ff6a1e', seed: 0.2 }], clock, 0.26);
  const sparks = motes(46, [25, 3.4, -1, 27, 4.4, 1], clock, rnd, { size: 0.05, color: 0xff8a2c, rise: 0.16, light: [26, 4, 0], reach: 60 }); sparks.material.uniforms.uGain.value = 3;
  const smokeOpt = { sun: SUN, lit: '#9a6a5c', shade: '#3b2c38', night: sky.uNight, order: 6 };
  const altarSmoke = puffs(Array.from({ length: 24 }, (_, i) => ({ p: [26, 5, 0], size: 3, seed: (i + 0.5) / 24, alpha: 0.4 })), clock, atlas, noise, { ...smokeOpt, rise: 0.045, drift: [-9, 27, -5], grow: [0.7, 4.2] });
  const campSmoke = plumes(campParts.smoke, clock, noise, { color: '#6d5358', night: sky.uNight, from: 0.03, to: 0.26, lean: -0.35, alpha: 0.34, speed: 0.07, order: 6 });
  const incense = plumes([{ p: [-17.6, 1.97, 0], w: 3.2, h: 7.2, seed: 0.37 }], clock, noise, { color: '#d8b48c', night: { value: 0 }, from: 0.022, to: 0.2, alpha: 0.62, speed: 0.13 });
  const pillar = []; for (let i = 0; i < 150; i++) { const u = (i / 150) ** 0.85, t = i * 2.39996, r = (4.2 + 7 * u * u + 1.5 * Math.sin(u * 9)) * Math.sqrt(rnd.next()); pillar.push({ p: [-25 + Math.cos(t) * r + 4 * Math.sin(u * 3.2), 12.5 + u * 92, Math.sin(t) * r + 3 * Math.sin(u * 4.1 + 1)], size: rnd.range(11, 17) * (0.8 + u * 0.95), seed: rnd.next(), alpha: 0.62 * (1 - smooth(0.6, 1, u) * 0.85), up: u }); }
  for (let i = 0; i < 14; i++) pillar.push({ p: [-25 + rnd.range(-7, 8), rnd.range(10.8, 12.4), rnd.range(-6, 6)], size: rnd.range(6, 10), seed: rnd.next(), alpha: 0.5, up: 0 }); // spreads over the roof
  pillar.sort((a, b) => a.p[0] - b.p[0]); // the visitor is always east of it, so west is drawn first
  const cloud = puffs(pillar, clock, atlas, noise, { sun: SUN, lit: '#ffc79c', shade: '#6d4c6b', night: sky.uNight, fire: 1.0, order: 4, keepOut: [[-31, -1, -5.5], [2, 10.15, 5.5]] });
  const cloudGlow = halos([{ p: [-26, 26, 0], size: 95, color: '#ff7a30' }, { p: [-26, 60, 0], size: 110, color: '#ff6a28' }], clock, 0);
  const dust = motes(tier === 'high' ? 420 : 160, [-20, 0.3, -4.8, -0.5, 8.5, 4.8], clock, rnd, { size: 0.013, light: [-10, 4, 2.5], reach: 5 }), doorDust = motes(tier === 'high' ? 260 : 90, [-11, 0.3, -3.6, -0.4, 7, 3.6], clock, rnd, { size: 0.013, color: 0xffb98a, light: [-1, 4, 0], reach: 12 });
  const airDust = motes(tier === 'high' ? 320 : 120, [-10, 0.3, -20, 68, 6, 20], clock, rnd, { size: 0.02, color: 0xffb37a, light: [26, 2, 0], reach: 3000, speed: 1.6 }); airDust.material.uniforms.uGain.value = 0.5;
  scene.add(fire, lampFire, lampGlow, fireGlow, sparks, altarSmoke, campSmoke, incense, cloud, cloudGlow, dust, doorDust, airDust);
  const smoky = [altarSmoke, campSmoke, cloud, cloudGlow], halfHalo = [[lampGlow, 0.3, 0.36], [fireGlow, 0.26, 0.17]]; // stronger halos stand in for bloom on the low tier

  // ---- state
  const walk = new Walk(STATIONS), look = dragLook(canvas, own); if (reducedMotion) clock.value = 20;
  const inset = { left: 0, bottom: 0 }, view = { pos: new T.Vector3(), quat: new T.Quaternion(), half: 0.5 };
  let W = 1, H = 1, station = -1, s = 0, from = 0, to = 0, t = 1, dur = 1, aerial = false, arrive = null, night = 0, nightTo = 0, bloom = null, shadowDirty = 4, lampTurn = false, frames = 0, warm = 0, last = 0, sharp = 1;
  const euler = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), m1 = new T.Matrix4(), v1 = new T.Vector3(), v2 = new T.Vector3(), up = new T.Vector3();

  let ready = false;
  /** Another quality needs other shaders. The last picture stays until they are there. */
  async function change(q) {
    ready = false; tier = q; await prepare3d(renderer, scene, cam, TIERS[q].bloom ? bloom : null); if (dead) return;
    applyTier(); ready = true; start();
  }
  function applyTier() {
    const c = TIERS[tier]; renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, c.pixels) * sharp);
    if (sun.shadow.mapSize.x !== c.shadow) { sun.shadow.mapSize.set(c.shadow, c.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    lampL.castShadow = c.lampShadow; shadowDirty = 4;
    const canBloom = c.bloom && renderer.extensions.has('EXT_color_buffer_float');
    if (canBloom && !bloom) bloom = new Bloom(renderer, { strength: 0.17, threshold: 1.1 }); if (!canBloom && bloom) { bloom.dispose(); bloom = null; }
    halfHalo.forEach(([o, hi, lo]) => { o.material.uniforms.uGain.value = bloom ? hi : lo; });
    size();
  }
  function size() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setSize(W, H, false);
    const p = renderer.getPixelRatio(); bloom?.setSize(Math.round(W * p), Math.round(H * p));
    scene.traverse((o) => { if (o.material?.uniforms?.uPx) o.material.uniforms.uPx.value = H * p; });
  }
  const free = () => ({ w: Math.max(80, W - inset.left), h: Math.max(80, H - inset.bottom) });
  /** Sets the lens so the free part of the screen shows `half` (tangent), with the subject in its middle. */
  function lensTo(half) {
    const f = free(), full = half * (H / f.h); cam.aspect = W / H; cam.fov = (Math.atan(Math.min(full, 2.4)) * 360) / PI;
    if (inset.left || inset.bottom) cam.setViewOffset(W, H, -inset.left / 2, inset.bottom / 2, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  const setDoors = (i, now) => { [i >= 2, i >= 5, i >= 9].forEach((o, k) => { doors[k].to = o && !aerial ? 1 : 0; // from above every curtain hangs closed
    if (now) { doors[k].set(doors[k].to); } }); if (now) shadowDirty = 4; };

  /** Seen from above, long evening shadows look like stains, so that view gets a higher sun. */
  function sunFor(high) { const c = sun.shadow.camera; sun.position.copy(high ? v1.set(-0.3, 0.9, 0.32).normalize() : SUN).multiplyScalar(130); c.top = high ? 60 : 40; c.bottom = -c.top; c.updateProjectionMatrix(); }

  function pose(dt) {
    const f = free(), ratio = f.w / f.h; cam.up.set(0, 1, 0);
    if (aerial) { // the whole court from above; on a tall screen east is at the bottom
      const tall = ratio < 1, half = 0.42, d = tall ? Math.max(57 / half, 29 / half / ratio) : Math.max(31 / half, 57 / half / ratio);
      view.pos.set(tall ? 0.01 : 0, d, tall ? 0 : d * 0.28); v1.set(0, 0, tall ? 0 : 1); if (tall) view.pos.x = d * 0.12;
      up.set(tall ? -1 : 0, 0, tall ? 0 : -1); view.quat.setFromRotationMatrix(m1.lookAt(view.pos, v1, up)); view.half = half;
    } else if (station < 0) {
      const a = reducedMotion ? 0 : clock.value * 0.018, o = OPENING; v1.set(o.pos[0] - 9 * Math.sin(a), o.pos[1] + 1.5 * Math.sin(a * 0.7), o.pos[2] - 26 * Math.sin(a));
      view.pos.copy(v1); v2.set(...o.look); view.quat.setFromRotationMatrix(m1.lookAt(v1, v2, up.set(0, 1, 0))); view.half = lens({ pos: v1, look: v2, fit: o.fit }, ratio);
      if (ratio < 1) view.half = Math.min(view.half, 0.47);
    } else { walk.at(s, ratio, view); if (!reducedMotion) { const k = t < 1 ? Math.sin(PI * t) : 0; view.pos.y += Math.sin(clock.value * 0.9) * 0.018 + Math.abs(Math.sin(clock.value * 4.2)) * 0.035 * k; } }
    look.scale = clamp(view.half * 1.5, 0.35, 1); look.step(dt);
    cam.position.copy(view.pos); cam.quaternion.copy(view.quat);
    if (Math.abs(look.yaw) + Math.abs(look.pitch) > 1e-4) {
      if (aerial) { q1.setFromAxisAngle(v1.set(1, 0, 0), look.pitch * 0.35); cam.quaternion.multiply(q1); q1.setFromAxisAngle(v1.set(0, 1, 0), look.yaw * 0.35); cam.quaternion.multiply(q1); }
      else { euler.setFromQuaternion(view.quat); euler.y += look.yaw; euler.x = clamp(euler.x + look.pitch, -1.35, 1.35); euler.z = 0; cam.quaternion.setFromEuler(euler); }
    }
    lensTo(view.half); cam.updateMatrixWorld();
  }

  function light(dt) {
    const in1 = aerial ? 0 : smooth(1.5, -3.5, cam.position.x) * (Math.abs(cam.position.z) < 6 ? 1 : 0), n = night, T0 = clock.value, calm = reducedMotion ? 0 : 1;
    // lamplight breathes slowly, never more than 5%; the open fire a little more
    const fl = 1 + calm * (0.024 * Math.sin(T0 * 1.7) + 0.016 * Math.sin(T0 * 2.9 + 1) + 0.01 * Math.sin(T0 * 0.8)), fl2 = 1 + calm * (0.04 * Math.sin(T0 * 2.6) + 0.03 * Math.sin(T0 * 4.1 + 2)) * (1 - in1);
    sun.intensity = aerial ? mix(4.6, 0.32, n) : mix(6.2, 0.5, n); sun.color.set(0xffa766).lerp(v3.set(0x7f95d8), n); scene.environmentIntensity = mix(1.0, 0.1, n);
    fireL.intensity = 95 * fl2 * (1 - in1 * 0.5) * (aerial ? 0.5 : 1) * mix(1, 1.25, n); lampL.intensity = 15 * fl * (aerial ? 2 : 1); lampL.position.x = -10 + calm * 0.01 * Math.sin(T0 * 1.3);
    arkL.intensity = 24 * veil.open * fl; cloudL.intensity = aerial ? 150 * n : 260 * n * (1 - in1) * fl;
    const e = tentDoor.open; [gate, tentDoor].forEach((d) => d.meshes.forEach((m) => { m.material.emissiveIntensity = 0.045 * n * (1 - in1); })); /* starlight, so the colours can be told */ doorDust.material.uniforms.uGain.value = e * mix(1.5, 0.4, n); dust.material.uniforms.uGain.value = aerial ? 0 : 1.7;
    outside.children.forEach((o, i) => { if (i > 1) o.visible = in1 < 1; }); if (!aerial && cam.position.x < 16 && Math.abs(cam.position.z) < 20) campParts.near.forEach((o) => { o.visible = false; }); /* behind the hangings */ furniture.forEach((o) => { o.visible = aerial || tentDoor.open > 0; }); M.gold.envMapIntensity = aerial ? 2.2 : 0.8; M.goldFine.envMapIntensity = aerial ? 3 : 1.0; M.goldArk.envMapIntensity = M.goldWing.envMapIntensity = M.goldCover.envMapIntensity = aerial ? 3 : 1.45; M.floor.envMapIntensity = aerial ? 2.5 : 0.5; cloudGlow.material.uniforms.uGain.value = n * 0.2 * (1 - in1); airDust.material.uniforms.uGain.value = aerial ? 0 : 0.4 * (1 - n * 0.8); smoky.forEach((o) => { o.visible = !aerial; }); const under = aerial || Math.abs(cam.position.z) > 6 ? 0 : smooth(5, 1.5, cam.position.x); cloud.material.uniforms.uFade.value = 1 - under; cloud.visible = campSmoke.visible = !aerial && under < 1; cloudGlow.visible = cloud.visible && n > 0; incense.visible = !aerial && (in1 > 0 || tentDoor.open > 0); // it rests on the roof and must not reach inside
    renderer.toneMappingExposure = mix(mix(0.9, 1.5, n), 1.15, in1) * (aerial ? 1.0 : 1); lampGlow.visible = lampFire.visible = dust.visible = doorDust.visible = aerial || in1 > 0 || tentDoor.open > 0;
  }
  const v3 = new T.Color();

  function draw(dt) {
    renderer.info.reset();
    if (nightTo !== night) { const d = dt / 5; night = reducedMotion ? nightTo : Math.abs(nightTo - night) <= d ? nightTo : night + Math.sign(nightTo - night) * d; sky.uNight.value = smooth(0, 1, night); night = clamp(night); }
    if (t < 1) { t = Math.min(1, t + dt / dur); s = from + (to - from) * (t * t * t * (t * (t * 6 - 15) + 10)); if (t === 1) { s = to; const f = arrive; arrive = null; f?.(); } }
    for (const d of doors) if (d.open !== d.to) { const k = dt / 2.6; d.set(Math.abs(d.to - d.open) <= k || reducedMotion ? d.to : d.open + Math.sign(d.to - d.open) * k); shadowDirty = Math.max(shadowDirty, 2); }
    pose(dt); light(dt);
    if (shadowDirty > 0) { // the sun and the lamp take turns, each with its own few casters
      shadowDirty--; lampTurn = !lampTurn; const byLamp = lampL.castShadow && lampTurn;
      sunCasters.forEach((o) => { o.castShadow = !byLamp; }); lampCasters.forEach((o) => { o.castShadow = byLamp; }); both.forEach((o) => { o.castShadow = true; });
      sun.shadow.needsUpdate = !byLamp; lampL.shadow.needsUpdate = byLamp;
    }
    if (!ready) return; // before the shaders are there: only light and lens are set
    if (bloom) bloom.render(scene, cam); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  }
  // A slow device first drops to the low tier, then draws fewer pixels, down to half.
  const ease = () => { if (!auto) return; if (tier === 'high') api.setQuality('low'); else if (sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.25); applyTier(); } };
  let watch = frameWatch(42, ease);
  function tick(now) {
    if (dead) return; raf = 0; if (paused || document.hidden) return;
    raf = requestAnimationFrame(tick); const ms = last ? now - last : 16; last = now; const dt = Math.min(ms / 1000, 0.1);
    if (!reducedMotion) clock.value += dt; else if (frames < 4) clock.value += 0.001;
    try { draw(dt); } catch (e) { api.pause(); onError?.(e); return; }
    if (++frames === 3) onReady?.(); if (frames > 5) watch(ms);
  }
  const start = () => { if (ready && !raf && !dead && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const listen = (o, n, f) => { o.addEventListener(n, f); own.add({ dispose: () => o.removeEventListener(n, f) }); };
  listen(document, 'visibilitychange', start); listen(canvas, 'webglcontextlost', (e) => { e.preventDefault(); api.pause(); onError?.(new Error('WebGL context lost')); });
  const ro = new ResizeObserver(size); ro.observe(canvas); own.add({ dispose: () => ro.disconnect() });

  const api = {
    stations: STATIONS.length,
    go(i, { jump = false } = {}) {
      i = Math.round(clamp(i, -1, STATIONS.length - 1)); arrive?.(); arrive = null;
      const cut = jump || reducedMotion || aerial || station < 0 || i < 0 || Math.abs(i - station) > 1; if (aerial) api.setAerial(false);
      station = i; look.reset();
      if (cut) { look.yaw = look.pitch = 0; s = from = to = Math.max(i, 0); t = 1; setDoors(i, true); onArrive?.(i); return Promise.resolve(); }
      from = s; to = i; let len = 0; for (let k = 0; k < STATIONS.length - 1; k++) len += walk.length(k) * Math.max(0, Math.min(k + 1, Math.max(from, to)) - Math.max(k, Math.min(from, to))); if (from === to) { onArrive?.(i); return Promise.resolve(); }
      dur = clamp(len / 6.2, 2.8, 8); t = 0; setDoors(Math.max(i, Math.ceil(from))); // a door closes only after the visitor is through
      return new Promise((done) => { arrive = () => { if (t === 1) { setDoors(i); onArrive?.(i); } done(); }; });
    },
    setAerial(on) {
      if (!!on === aerial) return;
      if (t < 1) { t = 1; s = from = to; const f = arrive; arrive = null; f?.(); } // end a walk that is under way
      aerial = !!on; setDoors(station, true); roof.visible = !aerial; look.reset(); look.yaw = look.pitch = 0; sunFor(aerial); shadowDirty = 4; },
    project(name) { const p = NAMES[name]; if (!p) return { x: 0, y: 0, visible: false }; v1.set(...p).project(cam); const x = (v1.x * 0.5 + 0.5) * W, y = (0.5 - v1.y * 0.5) * H; return { x, y, visible: v1.z < 1 && x >= 0 && x <= W && y >= 0 && y <= H }; },
    setInset({ left = 0, bottom = 0 } = {}) { inset.left = left; inset.bottom = bottom; },
    setTime(x) { nightTo = clamp(x); },
    setQuality(q) { if (!TIERS[q] || q === tier) return; change(q).then(() => { watch = frameWatch(42, ease); onQuality?.(tier); }); },
    pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, resume() { paused = false; start(); },
    dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); arrive?.(); own.freeScene(scene); bloom?.dispose(); renderer.dispose(); },
    debug: { info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality: tier, sharp, s, station }), scene, view: () => ({ pos: cam.position.toArray(), open: doors.map((d) => d.open), night }), step: (dt) => { if (!reducedMotion) clock.value += dt; draw(dt); } },
  };
  applyTier(); setDoors(-1, true); draw(0); await prepare3d(renderer, scene, cam, bloom); ready = true; start(); onQuality?.(tier);
  return api;
}

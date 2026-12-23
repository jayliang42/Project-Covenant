// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in noah.d.ts.
// Noah's ark, Genesis 6:13-9:17, in nine stops. 1 unit = 1 metre, one cubit is taken as 0.45 m.
// The ark lies at the origin along x, with the door in its +z side. Genesis gives 300 x 50 x 30 cubits, rooms, pitch,
// a roof or opening finished to a cubit, a door in the side and three decks. Every other form here is a guess.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  Baker, Batch, Bloom, Owner, breathe, canvasTexture, clamp, dragLook, flames, frameWatch, guessQuality, halos, instances, lathe, lens, matrix, mix,
  motes, patch, plumes, random, sculpt, sdf, smooth, softBox, translucent, tube, prepare3d,
} from './kit.js';

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z), steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const TIERS = {
  high: { pixels: 2, shadow: 2048, tex: 1024, bloom: true },
  low: { pixels: 1.5, shadow: 1024, tex: 512, bloom: false },
};
const NAMES = ['building', 'door', 'decks', 'rain', 'waters', 'ararat', 'dove', 'ground', 'rainbow'];

// ---------------------------------------------------------------- the size of the ark: 135 x 22.5 x 13.5 m
const HALF = 67.5, BEAM = 11.25, ROUND = 8, BILGE = 1.5, WALL = 12, EAVE = 12.45, RIDGE = 13.5, DRAFT = 5.4; // the gap between WALL and EAVE is one cubit high
const DECKS = [0.55, 4.35, 8.15], DOOR = { x: -20, half: 2, y0: 0.6, y1: 4.15 };
/** Walks round the plan of the ark: a long rectangle with rounded corners. Returns place, outward normal and length. */
const OUTLINE = (() => {
  const a = HALF - ROUND, b = BEAM - ROUND, list = []; let s = 0, last = null;
  const put = (x, z, nx, nz) => { if (last) s += Math.hypot(x - last[0], z - last[1]); last = [x, z]; list.push({ x, z, nx, nz, s }); };
  for (const x of steps(-a, a, 36)) put(x, BEAM, 0, 1); for (const t of steps(0, PI / 2, 8).slice(1)) put(a + ROUND * Math.sin(t), b + ROUND * Math.cos(t), Math.sin(t), Math.cos(t));
  for (const z of steps(b, -b, 3).slice(1)) put(HALF, z, 1, 0); for (const t of steps(0, PI / 2, 8).slice(1)) put(a + ROUND * Math.cos(t), -b - ROUND * Math.sin(t), Math.cos(t), -Math.sin(t));
  for (const x of steps(a, -a, 36).slice(1)) put(x, -BEAM, 0, -1); for (const t of steps(0, PI / 2, 8).slice(1)) put(-a - ROUND * Math.sin(t), -b - ROUND * Math.cos(t), -Math.sin(t), -Math.cos(t));
  for (const z of steps(-b, b, 3).slice(1)) put(-HALF, z, -1, 0); for (const t of steps(0, PI / 2, 8).slice(1)) put(-a - ROUND * Math.cos(t), b + ROUND * Math.sin(t), -Math.cos(t), Math.sin(t));
  return list;
})();
const ARK = /* glsl */ `
float arkGap(vec2 p){ vec2 q = abs(p) - vec2(59.5, 3.25); return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 8.; }
// where a ray from the water meets the side of the ark: x = 1 for a hit, y = height above its floor
vec2 arkRay(vec3 o, vec3 d){
  vec3 k = 1. / (abs(d) + 1e-5) * sign(d + 1e-9); vec2 a = (-vec2(67., 11.2) * sign(k.xz) - o.xz) * k.xz, b = (vec2(67., 11.2) * sign(k.xz) - o.xz) * k.xz;
  float n = max(a.x, a.y), f = min(b.x, b.y); if (n > f || n < 0.) return vec2(0.); float y = o.y + d.y * n; return vec2(smoothstep(-13.6, -13., -y) * smoothstep(0., 1.5, f - n), y);
}`;

// ---------------------------------------------------------------- sea
const SWELL = [[104, 1, 0.1], [67, 0.55, -0.32], [43, 0.36, 0.42], [27, 0.2, -0.1], [17, 0.125, 0.62], [10.5, 0.075, -0.5], [6.4, 0.042, 0.25], [3.9, 0.02, -0.75]]; // wavelength, share of the height, turn from the wind
const WAVES = /* glsl */ `
uniform vec4 uW[8]; uniform float uSea, uAmp, uChop, uPlaceOn, uLevel; uniform vec4 uPlace; uniform sampler2D uGround, uNoise;
float groundAt(vec2 p){ vec2 q = (p - uPlace.xy) / uPlace.z + .5; float g = texture2D(uGround, clamp(q, .003, .997)).r; return mix(-60., g - uLevel, uPlaceOn); }
// place of a point of the surface above the level; n is the normal, fold is high where a crest breaks
vec3 sea(vec2 p, float cell, out vec3 n, out float fold, out float ground){
  ground = groundAt(p); float deep = smoothstep(.2, 9., -ground), a = uAmp * mix(.16, 1., deep); vec3 P = vec3(p.x, 0., p.y); n = vec3(0., 1., 0.); fold = 0.;
  for (int i = 0; i < 8; i++){ vec4 w = uW[i]; float k = length(w.xy); vec2 d = w.xy / k; float A = a * w.w * (1. - smoothstep(.13, .42, k * cell / 6.2832));
    float h = dot(w.xy, p) - w.z * uSea, s = sin(h), c = cos(h); P += vec3(d.x * A * uChop * c, A * s, d.y * A * uChop * c); n.xz -= d * A * k * c; n.y -= A * k * uChop * s; fold += A * k * uChop * s; }
  float near = 1. - smoothstep(3., 14., cell), e = 1.7; vec2 q = p * .0093 - uW[0].xy * uSea * 1.6; float r = texture2D(uNoise, q).r, rx = texture2D(uNoise, q + vec2(e * .0093, 0.)).r, rz = texture2D(uNoise, q + vec2(0., e * .0093)).r, b = a * .5 * near;
  P.y += (r - .5) * b; n.x -= (rx - r) / e * b; n.z -= (rz - r) / e * b; fold += (r - .5) * .35 * uAmp * .3; n.y = max(n.y, .25); n = normalize(n); return P;
}`;
/** The same waves for things that float. */
class Waves {
  constructor() { this.w = Array.from({ length: 8 }, () => new T.Vector4()); this.amp = 0; this.chop = 0; this.t = 0; }
  wind(angle, len = 1) { SWELL.forEach(([l, a, turn], i) => { const k = (2 * PI) / (l * len), q = angle + turn; this.w[i].set(Math.cos(q) * k, Math.sin(q) * k, Math.sqrt(9.8 * k) * 0.72, a); }); }
  at(x, z) {
    let px = x, pz = z, y = 0;
    for (let n = 0; n < 3; n++) { let dx = 0, dz = 0; y = 0; for (const w of this.w) { const k = Math.hypot(w.x, w.y), h = w.x * px + w.y * pz - w.z * this.t, A = this.amp * w.w, c = Math.cos(h) * A * this.chop / k; dx += w.x * c; dz += w.y * c; y += A * Math.sin(h); } px = x - dx; pz = z - dz; }
    return y;
  }
}

const SKY = /* glsl */ `
uniform vec3 uZen, uMid, uHor, uGlow, uSun, uCloudA, uCloudB; uniform vec4 uCloud, uFlash; uniform float uTime;
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.), a = clamp(dot(d, uSun), 0., 1.) + 1e-4; vec3 c = mix(uHor, uMid, smoothstep(0., .2, y)); c = mix(c, uZen, smoothstep(.12, .85, y));
  return c + uGlow * (pow(a, 4.) * .3 * (1. - y) + pow(a, 26.) * .5) + uFlash.w * vec3(.55, .62, .8) * pow(clamp(dot(d, uFlash.xyz), 0., 1.) + 1e-4, 5.);
}
vec3 hazeAt(vec3 v){ float l = max(length(v.xz), 1e-3); return skyBase(normalize(vec3(v.x / l, .03, v.z / l))); }`;
/** Clouds need the noise texture, so only the dome and the water use them. uCloud: cover, edge, scale, speed. uBow: strength of the rainbow. */
const CLOUDS = /* glsl */ `
uniform float uBow;
float cloudN(vec2 q){ vec2 w = texture2D(uNoise, q * .31 + .2).rg - .5; return texture2D(uNoise, q + w * .11).r * .58 + texture2D(uNoise, q * 2.7 + w * .16 + .37).r * .27 + texture2D(uNoise, q * 7.3 - w * .2).r * .15; }
vec3 hue(float t){ return clamp(vec3(1.5 - abs(t - .02) * 3.1, 1.25 - abs(t - .42) * 3.4, 1.35 - abs(t - .84) * 3.), 0., 1.2); }
// a rainbow stands opposite the sun: red at 42.3 degrees from that point, violet at 40.4; a second, pale one is outside it with its colours turned round
vec3 bowAt(vec3 d){
  float a = degrees(acos(clamp(dot(d, -uSun), -1., 1.))), t = (42.4 - a) / 2.3, u = (a - 50.2) / 3.4; vec3 c = hue(t) * smoothstep(-.08, .12, t) * smoothstep(-1.12, -.8, -t) + hue(u) * .08 * smoothstep(-.1, .2, u) * smoothstep(-1.15, -.75, -u);
  float patchy = .55 + .75 * texture2D(uNoise, d.xy * .33 + .1).r; return (mix(vec3(dot(c, vec3(.33))), c, .62) * .5 * patchy + vec3(.10, .10, .095) * smoothstep(-41., -30., -a)) * uBow * smoothstep(-.01, .05, d.y);
}
vec3 skyFull(vec3 d){
  vec3 c = skyBase(d); if (d.y < .005) return c;
  if (uCloud.x > 0.) {
    vec2 q = d.xz / (d.y + .2) * uCloud.z + uTime * uCloud.w; float n = cloudN(q), th = 1. - uCloud.x, a = smoothstep(th - uCloud.y, th + uCloud.y, n), s = n;
    #ifndef PLAIN_CLOUDS
    s = cloudN(q + (uSun.xz - d.xz * .6) * .045);
    #endif
    float lit = clamp(.42 + (n - s) * 5.5 + (1. - a) * .35, 0., 1.), sunward = clamp(dot(d, uSun), 0., 1.) + 1e-4; vec3 k = mix(uCloudB, uCloudA, lit) + uGlow * pow(sunward, 7.) * .55 * lit;
    k += uFlash.w * vec3(.6, .68, .9) * pow(clamp(dot(d, uFlash.xyz), 0., 1.) + 1e-4, 9.) * (1.3 - n);
    c = mix(c, k, a * smoothstep(.0, .13, d.y));
  }
  return uBow > 0. ? c + bowAt(d) : c;
}`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
/** Every see-through layer fades out at its edge through EDGE(). Set the macro to 1. to look for shapes that a phone would show. */
const EDGE = '#define EDGE(x) (x)\n';

const seaTextures = (baker, size) => ({
  ripple: baker.texture(size, `float H(vec2 u){ vec2 w = vec2(fbm(u, 4., 4), fbm(u + .5, 4., 4)) - .5; float a = 1. - abs(2. * fbm(u + w * .10, 7., 5) - 1.), b = 1. - abs(2. * fbm(u + .3 - w * .07, 13., 4) - 1.); return a * a * .62 + b * b * .38; }
    void main(){ float e = 1. / ${size}., h = H(vUv); vec2 s = vec2(H(vUv + vec2(e, 0.)) - h, H(vUv + vec2(0., e)) - h) * ${(size / 34).toFixed(2)}; gl_FragColor = vec4(clamp(s * .5 + .5, 0., 1.), h, 1.); }`),
  foam: baker.texture(size, `float lace(vec2 u, float p){ vec3 c = cells(u + .035 * (vec2(fbm(u, 9., 3), fbm(u + .4, 9., 3)) - .5), p); return 1. - smoothstep(.0, .26, c.y - c.x); }
    void main(){ float big = fbm(vUv, 5., 5), l = max(lace(vUv, 9.) * .9, max(lace(vUv + .31, 17.) * .75, lace(vUv + .17, 34.) * .6)); float bub = fbm(vUv, 60., 3), st = fbm(vUv, vec2(5., 46.), 4);
      gl_FragColor = vec4(l * (.6 + .5 * bub), smoothstep(.3, .72, big * .8 + bub * .25), smoothstep(.35, .75, st), 1.); }`),
});

function seaMesh(U, fine) {
  // rings that widen with distance, denser near the middle
  const R = fine ? 126 : 104, A = fine ? 156 : 128, pos = [], cell = [], idx = []; let r = 0, step = fine ? 0.7 : 0.95;
  for (let i = 0; i <= R; i++) { for (let j = 0; j <= A; j++) { const a = (j / A) * 2 * PI + (i % 2) * (PI / A); pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); cell.push(Math.max(step, (r * 2 * PI) / A) * 0.8); } r += step; step *= i < 40 ? 1.012 : i > R - 5 ? 3.4 : fine ? 1.064 : 1.08; }
  const row = A + 1; for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * row + j, b = a + row; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aCell', new T.Float32BufferAttribute(cell, 1)); g.setIndex(idx);
  const m = new T.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `attribute float aCell; uniform vec2 uOrg; varying vec3 vW, vN; varying vec2 vP; varying float vFold, vGround; ${WAVES}
      void main(){ vec2 p = position.xz + uOrg; vP = p; vW = sea(p, aCell, vN, vFold, vGround); vW.y += uLevel; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: /* glsl */ `#define PLAIN_CLOUDS
      varying vec3 vW, vN; varying vec2 vP; varying float vFold, vGround; uniform sampler2D uNoise, uRipple, uFoam; uniform mat4 uArkInv; uniform float uSea, uAmp, uArkOn, uFar, uFoamK, uRip, uWake, uLevel, uBand, uMist; uniform vec2 uWindDir;
      uniform vec3 uDeep, uScat, uShoal, uFoamCol, uSunCol, uLampPos, uLampCol; ${SKY} ${CLOUDS} ${ARK}
      void main(){
        vec3 v = vW - cameraPosition; float dist = length(v); v /= max(dist, 1e-3);
        vec3 L = (uArkInv * vec4(vW, 1.)).xyz; float gap = 99.; if (uArkOn > .5) { gap = arkGap(L.xz); if (gap < -.25 && L.y > .2) discard; }
        vec2 wd = uWindDir * uSea; vec2 u1 = mat2(.829, .559, -.559, .829) * vP * .0173 + wd * .010, u2 = mat2(.921, -.389, .389, .921) * vP * .0731 + wd * .012, u3 = vP * .31 + wd * .05; float f3 = exp(-dist * .035), f2 = exp(-dist * .008);
        vec3 r0 = texture2D(uRipple, vP * .0037 + wd * .004).rgb, r1 = texture2D(uRipple, u1).rgb, r2 = texture2D(uRipple, u2).rgb, r3 = texture2D(uRipple, u3).rgb;
        float gust = texture2D(uNoise, vP * .0021 + wd * .0007).r + .35 * (texture2D(uNoise, vP * .0093 - wd * .0012).g - .5); vec2 slope = (.35 + 1.25 * smoothstep(.32, .68, gust)) * ((r0.xy - .5) * .8 * smoothstep(120., 700., dist) + (r1.xy - .5) * .62 * exp(-dist * .0011) + (r2.xy - .5) * 1.1 * f2 + (r3.xy - .5) * .9 * f3) * uRip; vec3 n0 = normalize(vN), n = normalize(vec3(n0.x - slope.x, n0.y, n0.z - slope.y));
        float nv = clamp(-dot(n, v), .0, 1.); if (dot(n, v) > 0.) n = normalize(n - v * dot(n, v) * 1.02);
        float fres = .02 + .98 * pow(clamp(1. - nv, 0., 1.), 5.); fres *= mix(1., .62, clamp(uAmp * .4, 0., 1.));
        vec3 R = reflect(v, n); R.y = abs(R.y) * .96 + .04; R = normalize(R); vec3 sky = skyFull(R);
        vec2 hit = uArkOn > .5 ? arkRay(L, mat3(uArkInv) * R) : vec2(0.), lit = uArkOn > .5 ? arkRay(L, mat3(uArkInv) * uSun) : vec2(0.); float shade = 1. - .8 * lit.x;
        sky = mix(sky, vec3(.030, .020, .014) + uSunCol * .012 + uLampCol * uBand * smoothstep(9.5, 12., hit.y) * smoothstep(-15., -12.6, -hit.y) * .16, hit.x * .88);
        float crest = clamp(((vW.y - uLevel) / max(uAmp, .25)) * .5 + .35, 0., 1.), back = pow(clamp(dot(v, normalize(vec3(uSun.x, uSun.y * .3, uSun.z))) * .5 + .5, 0., 1.) + 1e-4, 2.2), thin = clamp(1. - n0.y, 0., 1.);
        float shoal = smoothstep(-14., -.6, vGround); vec3 deep = mix(uDeep, uShoal, shoal);
        vec3 body = deep * (.55 + .45 * n.y) + mix(uScat, uShoal * 1.3, shoal * .7) * (crest * crest * (.20 + 1.3 * back * (.35 + 2. * thin)) + .12 * r2.z * crest);
        body *= mix(.45, 1., shade); vec3 h = normalize(uSun - v); float spec = pow(clamp(dot(n, h), 0., 1.) + 1e-4, 240.) * 5. + pow(clamp(dot(n, h), 0., 1.) + 1e-4, 34.) * .16;
        vec3 c = mix(body, sky, clamp(fres, 0., 1.)) + min(uSunCol * spec * shade * (.25 + fres), vec3(5.));
        // foam: on breaking crests, in streaks down the wind, along the ark and on the shore
        vec2 along = vec2(dot(vP, uWindDir), dot(vP, vec2(-uWindDir.y, uWindDir.x))); float farK = smoothstep(60., 250., dist); vec4 fa = mix(texture2D(uFoam, vP * .057 + wd * .006), texture2D(uFoam, mat2(.755, .656, -.656, .755) * vP * .0137 + r1.xy * .05 + wd * .002), farK), fb = mix(texture2D(uFoam, vP * .17 + slope * .05), fa, smoothstep(50., 240., dist)); float st = texture2D(uFoam, along.yx * vec2(.034, .010).yx * mix(1., .37, farK) + r1.xy * .06).b * smoothstep(.3, .62, gust) * (1. - .75 * farK);
        float br = vFold + (r1.z - .5) * .34 + (r2.z - .4) * .2; float cap = smoothstep(.34, .72, br), trail = smoothstep(.02, .5, br) * .55; float pat = max(fa.r, fb.r * .8);
        float foam = max(cap * (.25 + .95 * max(pat, fb.g)), trail * pat * fa.g) * uFoamK + st * smoothstep(.15, 1., pat) * .5 * uFoamK * smoothstep(.6, 2.4, uAmp);
        float side = smoothstep(-2.4 - uAmp * .5, -.05, -max(gap, 0.)) * (.35 + .65 * fb.g) * max(pat, .25); foam = max(foam, side * uWake);
        if (vGround > -9.) { float dep = max(-vGround, 0.), ph = dep * 1.55 + uSea * .75 + fa.g * 2.2 + (texture2D(uNoise, vP * .009).r - .5) * 9.; float line = pow(.5 + .5 * sin(ph), 5.) * smoothstep(-5.5, -.8, -dep) , wash = smoothstep(-.42, -.04, -dep);
          foam = max(foam, max(line * (.12 + .9 * pat), wash * (.35 + .6 * pat)) * uFoamK * exp(-dist * .004)); }
        foam = clamp(foam, 0., 1.); vec3 ln = uLampPos - vW; float ld = dot(ln, ln) + .5; vec3 lamp = uLampCol * (1. - uBand) / ld * clamp(dot(n, ln) / sqrt(ld), 0., 1.);
        float sun = clamp(dot(n, uSun) * .8 + .2, 0., 1.) * shade; vec3 fc = uFoamCol * (.62 + .38 * n.y) + uSunCol * .20 * sun + lamp * .5 + uFlash.w * .10;
        c = mix(c, fc * (.72 + .4 * fb.g), foam * .94); c += lamp * (.05 + pow(clamp(dot(R, normalize(ln)), 0., 1.) + 1e-4, 22.) * 1.6);
        vec2 ahead = -vec2(viewMatrix[0][2], viewMatrix[2][2]); float depth = max(dot(vW.xz - cameraPosition.xz, ahead / max(length(ahead), 1e-3)), dist * .5); // measured straight ahead, so that the haze ends in a level line
        float fog = 1. - exp(-pow(depth / uFar, 1.4)); fog = max(fog, uMist * smoothstep(60., 420., dist) * (.35 + .65 * texture2D(uNoise, vP * .0021 + uTime * .0006).r));
        c = mix(c, hazeAt(v), fog); gl_FragColor = vec4(min(c, vec3(12.)), 1.); ${OUT} }`,
  });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -1; return o;
}

// ---------------------------------------------------------------- surfaces
const plank = (n, a, b, seamCol, seam, wear) => `float n = ${n}.; vec2 p = vec2(uv.x * 2., uv.y * n); float id = floor(p.y), k = h21(vec2(mod(id, n), 3.7)), k2 = h21(vec2(mod(id, n) + .5, floor(fract(uv.x + k) * 2.) + 1.)); vec2 f = vec2(fract(p.x + k * 2.), fract(p.y));
  float g = fbm(uv + k2, vec2(5., ${n * 9}.), 4), grain = fbm(uv + k2 * .7, vec2(7., ${n * 15}.), 3), blot = fbm(uv, 5., 5); float e = min(f.y, 1. - f.y), s = 1. - smoothstep(.0, ${seam}, e), butt = 1. - smoothstep(.0, .006, min(f.x, 1. - f.x));
  float px = min(abs(f.x - .03), abs(f.x - .97)) * ${(n / 2).toFixed(1)}, pg = 1. - smoothstep(.05, .08, length(vec2(px, abs(f.y - .5) - .22))); s = max(s, butt);
  h = g * .22 + grain * .10 - s * .5 + sqrt(max(e, 0.)) * .25 + k2 * .12; r = .80 + .15 * grain - .1 * s; col = mix(${a}, ${b}, clamp(g * .5 + k2 * .6 + (blot - .5) * ${wear}, 0., 1.)) * (.82 + .3 * grain); col = mix(col, ${seamCol}, max(s * .85, pg * .5));`;
const SURFACES = {
  hull: [plank(10, 'srgb(134., 92., 54.)', 'srgb(214., 168., 112.)', 'srgb(46., 30., 19.)', '.05', '.7'), 1.5],
  deck: [plank(9, 'srgb(116., 86., 56.)', 'srgb(182., 146., 102.)', 'srgb(34., 24., 17.)', '.05', '.8'), 1.3],
  wood: ['float g = fbm(uv, vec2(3., 34.), 5), k = fbm(uv + .3, vec2(2., 8.), 3), c = 1. - smoothstep(.0, .05, abs(fbm(uv + .6, vec2(2., 12.), 4) - .5)); h = g * .45 - c * .3; r = .84; col = mix(srgb(118., 80., 48.), srgb(206., 160., 106.), g * .6 + k * .4) * (1. - .45 * c);', 1.1],
  bark: ['float a = fbm(uv, vec2(20., 4.), 5), b = 1. - abs(2. * fbm(uv + .2, vec2(26., 5.), 4) - 1.); h = a * .5 + b * .6; r = .97; col = mix(srgb(52., 40., 32.), srgb(122., 100., 80.), a * .5 + b * .5);', 2],
  rope: ['float a = fract(uv.x * 16. + uv.y * 2.), b = abs(a - .5) * 2.; h = (1. - b * b) * .35 + fbm(uv, 40., 2) * .1; r = .95; col = mix(srgb(104., 86., 60.), srgb(158., 132., 92.), 1. - b * b) * (.85 + .3 * fbm(uv, 9., 3));', 1.2],
  rock: ['float a = fbm(uv, 5., 6), y = fbm(uv + .4, vec2(4., 26.), 4), c = 1. - smoothstep(.0, .12, cells(uv + .05 * a, 7.).y - cells(uv + .05 * a, 7.).x); h = a * .8 + y * .3 - c * .1; r = .95; col = mix(srgb(116., 108., 100.), srgb(196., 186., 170.), a * .7 + y * .4) * (1. - .16 * c);', 1.8],
  land: ['float a = fbm(uv, 6., 6), g = fbm(uv + .3, 70., 3); vec3 pb = cells(uv, 38.); float peb = (1. - smoothstep(.0, .26, pb.x + (g - .5) * .3)) * step(.86, pb.z); h = a * .7 + g * .16 + peb * .10; r = .97; col = vec3(.60 + .34 * a + .30 * (g - .5)) * (1. - .22 * peb);', 1.6],
  cloth: ['float a = fbm(uv, vec2(60., 60.), 2), b = fbm(uv, 6., 4); h = a * .15 + b * .2; r = .95; col = vec3(.80 + .16 * a + .10 * b);', 1],
  fur: ['float a = fbm(uv, vec2(26., 90.), 3), b = fbm(uv + .3, 5., 4); h = a * .5; r = .93; col = vec3(.66 + .34 * a + .16 * (b - .5));', 1.3],
};
/** Lamps hang from the beams, one for each bay of 7.5 m on each deck, left and right in turn. The shader finds the three nearest, so their number costs nothing. */
const LAMPS = /* glsl */ `
uniform float uLamps; uniform vec3 uLampK;
vec3 lampSum(vec3 w, vec3 n){
  w.y -= .75; float d = w.y < 4.3 ? 0. : w.y < 8.1 ? 1. : 2., y = 3.1 + 3.8 * d, k0 = floor(w.x / 7.5 + .5), s = 0.;
  for (int i = -1; i <= 1; i++){ float k = k0 + float(i), z = mod(k + d, 2.) < .5 ? 2.95 : -2.95; vec3 l = vec3(k * 7.5, y, z) - w; float q = dot(l, l) + .3; s += max(dot(n, l) / sqrt(q) * .78 + .22, 0.) * (1. / q + 2.8 / (q + 26.)) * (.93 + .07 * sin(uTime * 2.1 + k * 5. + d * 3.)); }
  return uLampK * s * uLamps * mix(1., .75, smoothstep(5., 10.8, abs(w.z)));
}`;

/** Haze, wetness and lamplight for every surface. */
function dress(mat, id, U, { land = false, soft = false } = {}) {
  return patch(mat, id, {
    uniforms: U, vertexHead: 'varying vec3 vHz, vSh;', fragmentHead: `varying vec3 vHz, vSh; uniform float uFar, uWet, uMist; uniform sampler2D uNoise; float dNoise(vec2 p){ return texture2D(uNoise, p).r; } ${SKY} ${LAMPS}`,
    vertex: { project_vertex: '@\n { vec4 hw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n hw = instanceMatrix * hw;\n #endif\n vSh = hw.xyz; vHz = (modelMatrix * hw).xyz; }' },
    fragment: {
      map_fragment: `${land ? 'vec3 wn = pow(abs(inverseTransformDirection(normalize(vNormal), viewMatrix)), vec3(4.)); wn /= wn.x + wn.y + wn.z; diffuseColor.rgb *= (texture2D(map, vMapUv) * wn.y + texture2D(map, vHz.zy / 9.) * wn.x + texture2D(map, vHz.xy / 9.) * wn.z).rgb * mix(1., .55 + .65 * texture2D(map, vHz.xz / 83. + vHz.y * .011).r, .8);' : '@'} { diffuseColor.rgb *= mix(1., ${land ? 'mix(.70, .50, smoothstep(.38, .62, dNoise(vHz.xz * .031) + dNoise(vHz.xz * .11 + .3) * .3 - .13))' : '.62'}, uWet); }`,
      roughnessmap_fragment: `@ { roughnessFactor = mix(roughnessFactor, ${soft ? '.78' : land ? '.8' : '.4'}, uWet); }`,
      ...(land ? { normal_fragment_maps: '@ { normal = normalize(mix(normalize(vNormal), normal, wn.y)); vec2 hp = vHz.xz * .0062 + vHz.y * vec2(.0017, .0023); vec2 hg = vec2(dNoise(hp + vec2(.004, 0.)) - dNoise(hp - vec2(.004, 0.)), dNoise(hp + vec2(0., .004)) - dNoise(hp - vec2(0., .004))); normal = normalize(normal - (viewMatrix * vec4(hg.x, 0., hg.y, 0.)).xyz * 5. * smoothstep(5., 40., abs(vHz.y))); }' } : {}),
      lights_fragment_end: `@\n { vec3 hs = max(reflectedLight.directSpecular, vec3(0.)); reflectedLight.directSpecular = hs / (1. + 1.4 * max(hs.r, max(hs.g, hs.b)));
        if (uLamps > 0.) reflectedLight.directDiffuse += diffuseColor.rgb * lampSum(vHz, inverseTransformDirection(normal, viewMatrix)) * .3183; }`,
      opaque_fragment: '@\n { vec3 hd = vHz - cameraPosition; float hl = length(hd), fog = 1. - exp(-pow(hl / uFar, 1.4)); fog = max(fog, uMist * smoothstep(40., 380., hl) * smoothstep(-26., 0., -max(vHz.y, 0.)) * .8); gl_FragColor.rgb = mix(min(gl_FragColor.rgb, vec3(3.)), hazeAt(hd), fog); }',
    },
  });
}
/** The side of the ark: which planks are on, how far the pitch has been put on, and the open door. */
const arkSkin = (mat) => patch(mat, 'arkSkin', { fragmentHead: 'uniform float uBuilt, uPitch, uDoor; float hs1(float n){ return fract(sin(n * 91.7) * 4375.5); }',
  fragment: { map_fragment: `if (uBuilt < 90.) { float row = floor(vSh.y / .45), e = uBuilt - max(vSh.y - 3.2, 0.) * 5.2 + (hs1(row + step(0., vSh.z) * 40.) - .5) * 11.; e = floor(e / 2.5) * 2.5; if (vSh.x > e) discard; }
      if (uDoor > .5 && abs(vSh.x + 20.) < 2. && vSh.y > .6 && vSh.y < 4.15 && vSh.z > 8.) discard;
      vec2 arkUv = vMapUv + vec2(hs1(floor(vMapUv.y * 10.) + 3.), 0.);
#define vMapUv arkUv
@
#undef vMapUv
 { diffuseColor.rgb *= .86 + .3 * hs1(floor(vMapUv.y * 10.) * 7. + floor(arkUv.x * 2.)); float big = dNoise(vec2(vSh.x * .013 + vSh.z * .02, vSh.y * .05)), run = dNoise(vec2((vSh.x + vSh.z) * .27, vSh.y * .018)), edge = (uPitch - vSh.x) * .35 + (big - .5) * 9. + (run - .5) * 2.6 - max(vSh.y - 8.5, 0.) * .9, tar = smoothstep(-.35, .25, edge);
        diffuseColor.rgb *= .72 + .56 * big; vec3 black = mix(vec3(.030, .021, .016), vec3(.10, .066, .042), run * .8 + dNoise(vec2(vSh.x * .11, vSh.y * .7)) * .35 - .1); diffuseColor.rgb = mix(diffuseColor.rgb, black * (.6 + 1.1 * diffuseColor.g / .36 * .5), tar * .93); }`,
    normal_fragment_maps: '#define vNormalMapUv arkUv\n@\n#undef vNormalMapUv',
    roughnessmap_fragment: '#define vRoughnessMapUv arkUv\n@\n#undef vRoughnessMapUv\n { float big = dNoise(vec2(vSh.x * .013 + vSh.z * .02, vSh.y * .05)), run = dNoise(vec2((vSh.x + vSh.z) * .27, vSh.y * .018)), edge = (uPitch - vSh.x) * .35 + (big - .5) * 9. + (run - .5) * 2.6 - max(vSh.y - 8.5, 0.) * .9; roughnessFactor = mix(roughnessFactor, .46 + .25 * run, smoothstep(-.35, .25, edge)); }' } });
/** Boxes of any length: the grain keeps its size and the edges look worn. */
const longGrain = (mat) => patch(mat, 'grain', {
  vertexHead: 'varying vec3 vBox, vBoxH, vAx, vAy, vAz;', fragmentHead: 'varying vec3 vBox, vBoxH, vAx, vAy, vAz;',
  vertex: { uv_vertex: `@
    #ifdef USE_INSTANCING
      { vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec2 off = fract(instanceMatrix[3].xz * vec2(.37, .61) + instanceMatrix[3].y * .23), m = vec2(sc.x / 3., .22);
        vMapUv = vMapUv * m + off; vNormalMapUv = vMapUv; vRoughnessMapUv = vMapUv; vBox = position * sc; vBoxH = sc * .5; vAx = normalize(normalMatrix * instanceMatrix[0].xyz); vAy = normalize(normalMatrix * instanceMatrix[1].xyz); vAz = normalize(normalMatrix * instanceMatrix[2].xyz); }
    #endif` },
  fragment: { normal_fragment_maps: `@ { vec3 d = vBoxH - abs(vBox), w = sign(vBox) * (1. - smoothstep(vec3(0.), vec3(.035), d)); normal = normalize(normal + (vAx * w.x + vAy * w.y + vAz * w.z) * .55); }` } });

async function makeMaterials(baker, tier, own, U) {
  const size = TIERS[tier].tex, S = {};
  for (const [k, [body, relief]] of Object.entries(SURFACES)) { S[k] = baker.surface(['hull', 'deck', 'land'].includes(k) ? size : size / 2, body, relief); await breathe(); }
  const std = (s, o = {}) => new T.MeshStandardMaterial({ map: s?.map ?? null, normalMap: s?.normalMap ?? null, roughnessMap: s?.orm ?? null, roughness: 1, metalness: 0, ...o });
  const roofOff = (m) => patch(m, 'roofOff', { fragmentHead: 'uniform vec2 uRoof;', fragment: { map_fragment: 'if (vSh.x > uRoof.x && vSh.x < uRoof.y) discard;\n@' } });
  const M = {
    hull: arkSkin(dress(std(S.hull, { side: T.DoubleSide }), 'hull', U)), deck: dress(std(S.deck, { side: T.DoubleSide }), 'deck', U), roof: roofOff(dress(std(S.deck, { side: T.DoubleSide, color: 0xb09a86 }), 'deck', U)), batten: roofOff(longGrain(dress(std(S.wood, { color: 0x6b5240 }), 'wood', U))),
    timber: longGrain(dress(std(S.wood), 'wood', U)), dark: longGrain(dress(std(S.wood, { color: 0x6b5240 }), 'wood', U)), pitched: longGrain(dress(std(S.wood, { color: 0x35291f, roughness: 0.75 }), 'wood', U)), wood: dress(std(S.wood), 'wood', U), tar: dress(std(S.wood, { color: 0x3a2c22, roughness: 0.7 }), 'wood', U),
    inner: dress(std(S.hull, { color: 0xa08a72, side: T.DoubleSide }), 'deck', U), innerWood: longGrain(dress(std(S.wood, { color: 0x8f7356 }), 'wood', U)), frameWood: longGrain(dress(std(S.wood, { color: 0x8f7356 }), 'wood', U)),
    bark: dress(std(S.bark), 'wood', U), log: dress(std(S.bark, { color: 0xe8c79a }), 'wood', U), rope: dress(std(S.rope), 'wood', U), stone: dress(std(S.rock), 'wood', U), clay: dress(std(S.cloth, { color: 0xb08a6c }), 'cloth', U, { soft: true }), sack: dress(std(S.cloth, { color: 0xcdb891 }), 'cloth', U, { soft: true }), hay: dress(std(S.fur, { color: 0xd9b45e }), 'cloth', U, { soft: true }), black: dress(new T.MeshStandardMaterial({ color: 0x17110d, roughness: 1 }), 'cloth', U, { soft: true }), bronze: dress(new T.MeshStandardMaterial({ color: 0x8a5f32, roughness: 0.55, metalness: 0.4, side: T.DoubleSide }), 'wood', U),
    folk: dress(std(S.cloth, { vertexColors: true }), 'folk', U, { soft: true }), beast: dress(std(S.fur, { vertexColors: true }), 'folk', U, { soft: true }),
    plume: translucent(dress(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: T.DoubleSide }), 'blade', U, { soft: true }), 0.55), wing: patch(dress(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: T.DoubleSide }), 'blade', U, { soft: true }), 'flap', { uniforms: { uTime: U.uTime }, vertexHead: 'uniform float uTime;', vertex: { begin_vertex: '@ { float a = max(abs(transformed.z) - .03, 0.), ph = instanceMatrix[1].x * 9. + instanceMatrix[3].y * 3.; float w = sin(uTime * 9. + ph) * .75 + .15; transformed.y += sin(w) * a; transformed.z -= sign(transformed.z) * a * (1. - cos(w)); }' } }),
    grass: dress(new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: T.DoubleSide }), 'blade', U, { soft: true }), leaf: dress(new T.MeshStandardMaterial({ roughness: 0.9, side: T.DoubleSide, alphaTest: 0.42 }), 'leaf', U, { soft: true }),
    land: patch(dress(std(S.land, { vertexColors: true }), 'soil', U, { land: true }), 'hills', { fragment: { color_fragment: '@ { float big = dNoise(vHz.xz * .0047), mid = texture2D(uNoise, vHz.xz * .021 + .4).g, bed = dNoise(vec2(vHz.x * .0013 + vHz.z * .0011, vHz.y * .021)); diffuseColor.rgb *= (.55 + .75 * big + .5 * mid) * mix(1., .6 + .8 * bed, smoothstep(6., 40., abs(vHz.y))); }' } }),
  };
  // the tint of a copy colours the clothes or the coat only
  for (const k of ['folk', 'beast']) patch(M[k], 'tint', { vertexHead: 'attribute float aTint;', vertex: { color_vertex: 'vColor = color;\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb *= mix(vec3(1.), instanceColor.rgb, aTint);\n#endif' } });
  // legs swing from the hip. aLeg: x and y of the joint, phase, share; aStep of each copy: phase, reach
  patch(M.beast, 'walk', { uniforms: { uStep: U.uStep }, vertexHead: 'attribute vec4 aLeg; attribute vec2 aStep; uniform float uStep;', vertex: { begin_vertex: `@ { float w = uStep * 5.4 + aStep.x, a = sin(w + aLeg.z) * aStep.y * aLeg.w, c = cos(a), s = sin(a); vec2 q = transformed.xy - aLeg.xy; if (aLeg.w > 0.) { transformed.x = aLeg.x + q.x * c - q.y * s; transformed.y = aLeg.y + q.x * s + q.y * c + max(cos(w + aLeg.z), 0.) * aStep.y * aLeg.w * .22 * aLeg.y; } transformed.y += sin(w * 2.) * aStep.y * .03; }` } });
  patch(M.grass, 'sway', { uniforms: { uTime: U.uTime }, vertexHead: 'uniform float uTime;', vertex: { begin_vertex: '@ { vec2 g = instanceMatrix[3].xz; transformed.x += position.y * position.y * .25 * sin(uTime * 1.3 + g.x * .4 + g.y * .3); }' } });
  M.deck.normalScale.set(0.55, 0.55); M.frameWood.normalScale.set(0, 0); /* the evening sun grazes the window frame, where a relief breaks up into thin lines of light */ M.roof.normalScale.set(0.7, 0.7); M.folk.envMapIntensity = 0.8; M.folk.normalScale.set(0.35, 0.35); M.beast.normalScale.set(0.4, 0.4); M.beast.envMapIntensity = 0.7;
  M.leaf.map = canvasTexture(256, 256, (g, w) => { const r = random(3); for (let i = 0; i < 190; i++) { const a = r.range(0, 6.28), d = Math.sqrt(r.next()) * w * 0.4, k = r.range(70, 190); g.save(); g.translate(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); g.rotate(r.range(0, 6.28)); g.fillStyle = `rgb(${k * 0.86},${k},${k * 0.6})`; g.beginPath(); g.ellipse(0, 0, 13, 4.6, 0, 0, 6.3); g.fill(); g.restore(); } }, own);
  Object.values(M).forEach((m) => own.add(m));
  return M;
}

// ---------------------------------------------------------------- shapes
/** Grid from a function of u and v in 0..1 that returns [x, y, z, texture u, texture v]. */
function sheet(nu, nv, f, flip = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(p[3] ?? i / nu, p[4] ?? j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Round bar whose thickness changes along the way. */
function spar(pts, radius, n = 16, sides = 8) {
  const g = tube(pts, 1, n, sides), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, len = new T.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : V(...q)))).getLength();
  for (let i = 0; i < p.count; i++) { const r = radius(Math.floor(i / (sides + 1)) / n) - 1; p.setXYZ(i, p.getX(i) + nn.getX(i) * r, p.getY(i) + nn.getY(i) * r, p.getZ(i) + nn.getZ(i) * r); uv.setXY(i, uv.getX(i) * len / 3, uv.getY(i) * 0.5); }
  return g;
}
/** Rope from a to b that hangs by `sag`. */
function rope(a, b, r = 0.035, sag = 0) {
  const n = sag ? 10 : 2, g = tube(steps(0, 1, n).map((t) => V(mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t))), r, n, 5), uv = g.attributes.uv, l = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * l / Math.max(r * 14, 0.4)); return g;
}
const BOX = new T.BoxGeometry(1, 1, 1), POLE = new T.CylinderGeometry(0.5, 0.5, 1, 7).rotateZ(PI / 2);
/** Places a box so that it runs from a to b, w wide and h high. */
const stick = (() => { const x = V(0, 0, 0), y = V(0, 0, 0), z = V(0, 0, 0), up = V(0, 1, 0), side = V(1, 0, 0); return (a, b, w = 0.2, h = w) => { x.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = x.length(); x.divideScalar(l); z.crossVectors(x, Math.abs(x.y) > 0.98 ? side : up).normalize(); y.crossVectors(z, x); return new T.Matrix4().makeBasis(x.clone().multiplyScalar(l), y.clone().multiplyScalar(h), z.clone().multiplyScalar(w)).setPosition((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2); }; })();
/** Many timbers in one draw call. */
function timbers(list, material, { cast = true, shape = BOX } = {}) { const m = new T.InstancedMesh(shape.clone(), material, Math.max(list.length, 1)); m.count = list.length; list.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = cast; m.receiveShadow = true; m.frustumCulled = false; return m; }

// ---------------------------------------------------------------- the ark from outside
const around = (o, y) => OUTLINE.map((p) => [p.x + p.nx * o, y, p.z + p.nz * o]);
function arkShell(M) {
  const n = OUTLINE.length - 1, rows = [...steps(0, PI / 2, 5).map((a) => [BILGE * (1 - Math.sin(a)), BILGE * (1 - Math.cos(a))]), [0, 5], [0, 8.5], [0, WALL]], g = sheet(n, rows.length - 1, (u, v) => { const p = OUTLINE[Math.round(u * n)], [o, y] = rows[Math.round(v * (rows.length - 1))]; return [p.x - p.nx * o, y, p.z - p.nz * o, p.s / 9, (y + o * 0.6) / 4.5]; });
  const m = new T.Mesh(g, M.hull); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}
/** A point on the roof: t runs from the ridge to the eave. */
const ridgeX = (x) => clamp(x, -(HALF - BEAM + 1), HALF - BEAM + 1);
const roofAt = (p, t, o = 0.75) => { const x = p.x + p.nx * o, z = p.z + p.nz * o, r = ridgeX(p.x); return [mix(r, x, t), mix(RIDGE, EAVE - 0.06, t), mix(0, z, t)]; };
function arkRoof(M) {
  const n = OUTLINE.length - 1, o = new T.Group(), at = (u) => OUTLINE[Math.round(u * n)];
  for (const q of [sheet(n, 3, (u, v) => [...roofAt(at(u), v), v * 1.4, at(u).s / 5]), sheet(n, 1, (u, v) => { const q = roofAt(at(u), 1); return [q[0], q[1] - v * 0.26, q[2], at(u).s / 7, v * 0.05]; }), sheet(n, 1, (u, v) => { const q = roofAt(at(u), mix(0.9, 1, v)); return [q[0], q[1] - 0.2, q[2], v, at(u).s / 7]; })]) { const m = new T.Mesh(q, M.roof); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; o.add(m); }
  const list = [], lay = (p) => { const r = roofAt(p, 1, 0.8), a = roofAt(p, 0); list.push(stick([a[0], a[1] + 0.05, a[2]], [r[0], r[1] + 0.05, r[2]], 0.15, 0.11)); };
  OUTLINE.forEach((p, i) => { lay(p); const q = OUTLINE[i + 1]; if (q && Math.abs(p.nz) === 1 && Math.abs(q.nz) === 1) lay({ ...p, x: (p.x + q.x) / 2 }); }); for (let x = -56; x < 56; x += 7) list.push(stick([x, RIDGE + 0.06, 0], [x + 7, RIDGE + 0.06, 0], 0.5, 0.14)); o.add(timbers(list, M.batten)); return o;
}
/** Wales, upright timbers, the posts in the cubit of light under the eaves and the frame of the door. */
function arkTrim(M, raw) {
  const o = new T.Group(), dark = [], posts = [], near = (x, z, m) => z > 0 && Math.abs(x - DOOR.x) < DOOR.half + m;
  for (const [y, w, h] of [[1.95, 0.2, 0.36], [4.75, 0.26, 0.42], [8.3, 0.26, 0.42], [WALL - 0.12, 0.42, 0.3]]) { const pts = around(0.1, y); for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], t = 0.02; if (y < 3 && near((a[0] + b[0]) / 2, a[2], 0.6)) continue; dark.push(stick([mix(a[0], b[0], -t), y, mix(a[2], b[2], -t)], [mix(a[0], b[0], 1 + t), y, mix(a[2], b[2], 1 + t)], w, h)); } }
  OUTLINE.forEach((p, i) => { if (i % 2 || i === OUTLINE.length - 1) return; const x = p.x + p.nx * 0.1, z = p.z + p.nz * 0.1; dark.push(stick([x, near(x, z, 0.3) ? 4.6 : 1.3, z], [x, WALL, z], 0.3, 0.22)); });
  for (let i = 0; i < OUTLINE.length - 1; i++) for (const t of [0, 0.5]) { const a = OUTLINE[i], b = OUTLINE[i + 1], x = mix(a.x, b.x, t) - a.nx * 0.12, z = mix(a.z, b.z, t) - a.nz * 0.12; posts.push(stick([x, WALL - 0.05, z], [x, EAVE + 0.06, z], 0.2, 0.2)); }
  for (const s of [-1, 1]) dark.push(stick([DOOR.x + s * (DOOR.half + 0.16), 0.35, BEAM + 0.12], [DOOR.x + s * (DOOR.half + 0.16), DOOR.y1 + 0.3, BEAM + 0.12], 0.36, 0.42)); dark.push(stick([DOOR.x - 2.7, DOOR.y1 + 0.18, BEAM + 0.16], [DOOR.x + 2.7, DOOR.y1 + 0.18, BEAM + 0.16], 0.46, 0.4), stick([DOOR.x - 2.5, 0.5, BEAM + 0.14], [DOOR.x + 2.5, 0.5, BEAM + 0.14], 0.5, 0.24));
  o.add(timbers(dark, raw ? M.timber : M.pitched), timbers(posts, M.dark, { cast: false })); return o;
}
/** The strip behind the cubit-high opening: dark by day, warm when lamps burn inside. */
function lightBand(U) {
  const n = OUTLINE.length - 1, g = sheet(n, 1, (u, v) => { const p = OUTLINE[Math.round(u * n)]; return [p.x - p.nx * 0.5, mix(WALL - 0.2, EAVE + 0.15, v), p.z - p.nz * 0.5, p.s, v]; });
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { uBand: U.uBand, uBandCol: U.uBandCol, uTime: U.uTime }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 vU; uniform float uBand, uTime; uniform vec3 uBandCol; void main(){ float k = .45 + .75 * pow(.5 + .5 * cos(vU.x * .8378), 3.) * (.95 + .05 * sin(uTime * 2. + vU.x)); gl_FragColor = vec4(mix(vec3(.010, .008, .007), uBandCol * k, uBand), 1.); ${OUT} }` })); m.frustumCulled = false; return m;
}
/** One leaf of planks, 4 x 3.55 m. Open it lies flat against the side of the ark. */
function doorLeaf(M, open, raw) {
  const x0 = open ? DOOR.x + DOOR.half + 0.35 : DOOR.x - DOOR.half, z = BEAM + (open ? 0.42 : 0.02), list = []; for (let i = 0; i < 8; i++) list.push(stick([x0 + 0.25 + i * 0.5, DOOR.y0, z], [x0 + 0.25 + i * 0.5, DOOR.y1, z], 0.48, 0.14)); for (const y of [1.1, 2.4, 3.7]) list.push(stick([x0, y, z + 0.13], [x0 + 4, y, z + 0.13], 0.12, 0.26)); return timbers(list, raw ? M.timber : M.pitched);
}
/** What can be seen through the open door: a floor, posts, rails and a dark wall. */
function doorRoom(M) {
  const o = new T.Group(), list = [], b = new Batch(), z = (s) => BEAM - s; for (let i = 0; i < 12; i++) { const w = i ? 6 : 2; list.push(stick([DOOR.x - w, DECKS[0], z(0.4 + i * 0.6)], [DOOR.x + w, DECKS[0], z(0.4 + i * 0.6)], 0.58, 0.12)); } for (const x of [-5.6, -2.8, 2.8, 5.6]) for (const s of [2.2, 5.4]) list.push(stick([DOOR.x + x, 0.5, z(s)], [DOOR.x + x, 4.3, z(s)], 0.3)); for (const s of [1.2, 3.2, 5.2]) list.push(stick([DOOR.x - 6, 4.2, z(s)], [DOOR.x + 6, 4.2, z(s)], 0.28)); for (const y of [1.1, 1.7]) for (const q of [-1, 1]) list.push(stick([DOOR.x + q * 2.8, y, z(2.2)], [DOOR.x + q * 2.8, y, z(7)], 0.08, 0.16));
  b.add(new T.BoxGeometry(12, 4, 0.2), M.black, { p: [DOOR.x, 2.4, z(7.4)] }); for (const s of [-1, 1]) b.add(new T.BoxGeometry(0.2, 4, 7), M.black, { p: [DOOR.x + s * 6, 2.4, z(3.8)] }); b.add(new T.BoxGeometry(12, 0.2, 7), M.black, { p: [DOOR.x, 4.4, z(3.8)] }); b.build(o, { cast: false }); o.add(timbers(list, M.timber, { cast: false })); return o;
}
/** Frames, beams and posts that show while the ark is being built. */
function skeleton(M, from = -HALF) {
  const list = []; OUTLINE.forEach((p, i) => { const add = (q) => { if (q.x < from) return; const x = q.x - p.nx * 0.28, z = q.z - p.nz * 0.28; list.push(stick([q.x - p.nx * 1.7, 0.22, q.z - p.nz * 1.7], [x, 1.7, z], 0.24, 0.4), stick([x, 1.5, z], [x, WALL, z], 0.24, 0.38)); }; add(p); const n = OUTLINE[i + 1]; if (n && Math.abs(p.nz) === 1 && Math.abs(n.nz) === 1) add({ x: (p.x + n.x) / 2, z: p.z }); });
  for (let x = -59.5; x <= 59.6; x += 3.306) { if (x < from) continue; for (const y of [0.42, 4.2, 8.0, 11.9]) list.push(stick([x, y, -BEAM + 0.3], [x, y, BEAM - 0.3], 0.3, 0.36)); for (const z of [-7, -2.7, 2.7, 7]) list.push(stick([x, 0.4, z], [x, 11.9, z], 0.3)); }
  for (const y of [4.45, 8.25, 12.05]) for (const z of [-7, -2.7, 2.7, 7]) list.push(stick([Math.max(from, -62), y, z], [62, y, z], 0.26, 0.3)); for (const y of [4.55, 8.35]) for (const s of [1, -1]) for (let i = 0; i < 9; i++) list.push(stick([Math.max(from, -60), y, s * (3 + i * 0.82)], [mix(40, 8, y > 5 ? 1 : 0) + (i * 7) % 9, y, s * (3 + i * 0.82)], 0.76, 0.1));
  const o = new T.Group(); o.add(timbers(list, M.timber)); return o;
}

// ---------------------------------------------------------------- animals: side profiles in metres, head toward +x. b back, n neck, h head, f and g legs, t tail, e ear, each a chain of [x, y, radius]
const BEASTS = {
  sheep: { k: 1.02, z: 0.11, cell: 0.045, wool: 0.022, b: [[-0.4, 0.62, 0.21], [0, 0.6, 0.245], [0.34, 0.64, 0.215]], n: [[0.4, 0.72, 0.16], [0.6, 0.9, 0.105]], h: [[0.65, 0.95, 0.082], [0.86, 0.82, 0.048]], f: [[0.3, 0.52, 0.09], [0.31, 0.3, 0.038], [0.32, 0.04, 0.036]], g: [[-0.4, 0.52, 0.12], [-0.33, 0.34, 0.055], [-0.45, 0.21, 0.036], [-0.42, 0.04, 0.036]], t: [[-0.6, 0.68, 0.05], [-0.64, 0.44, 0.045]], e: [[0.63, 0.98, 0.06], [0.56, 0.93, 0.19]], er: 0.03, coat: '#ffffff', legs: '#5a4a3c', head: '#6a5848', horns: 'curl' },
  goat: { k: 1.12, z: 0.1, cell: 0.043, b: [[-0.42, 0.7, 0.17], [0, 0.66, 0.2], [0.34, 0.72, 0.18]], n: [[0.42, 0.8, 0.13], [0.6, 1.08, 0.075]], h: [[0.64, 1.14, 0.075], [0.86, 1.0, 0.042]], f: [[0.32, 0.6, 0.085], [0.33, 0.36, 0.036], [0.35, 0.04, 0.034]], g: [[-0.44, 0.62, 0.12], [-0.34, 0.42, 0.06], [-0.51, 0.27, 0.036], [-0.47, 0.04, 0.034]], t: [[-0.6, 0.82, 0.035], [-0.68, 0.93, 0.025]], e: [[0.62, 1.17, 0.06], [0.56, 1.13, 0.19]], er: 0.026, x: [[[0.79, 0.99, 0.03], [0.77, 0.84, 0.014]]], coat: '#ffffff', legs: '#3c2f26', head: '#d8c8b4', horns: 'back' },
  gazelle: { k: 1.16, z: 0.075, cell: 0.036, b: [[-0.36, 0.73, 0.135], [0, 0.71, 0.145], [0.3, 0.75, 0.135]], n: [[0.36, 0.84, 0.1], [0.51, 1.13, 0.055]], h: [[0.55, 1.18, 0.06], [0.74, 1.08, 0.032]], f: [[0.28, 0.63, 0.065], [0.29, 0.4, 0.028], [0.31, 0.04, 0.025]], g: [[-0.38, 0.66, 0.1], [-0.28, 0.46, 0.045], [-0.44, 0.3, 0.028], [-0.4, 0.04, 0.025]], t: [[-0.48, 0.78, 0.03], [-0.53, 0.64, 0.02]], e: [[0.53, 1.22, 0.045], [0.45, 1.31, 0.12]], er: 0.024, coat: '#ffffff', legs: '#c69a68', head: '#caa06c', horns: 'lyre' },
  deer: { k: 1.12, z: 0.12, cell: 0.052, b: [[-0.52, 1.03, 0.2], [0, 0.99, 0.215], [0.44, 1.05, 0.2]], n: [[0.52, 1.17, 0.15], [0.76, 1.55, 0.085]], h: [[0.81, 1.62, 0.085], [1.08, 1.48, 0.045]], f: [[0.42, 0.87, 0.1], [0.43, 0.54, 0.042], [0.45, 0.05, 0.038]], g: [[-0.54, 0.96, 0.155], [-0.42, 0.66, 0.07], [-0.63, 0.42, 0.042], [-0.58, 0.05, 0.038]], t: [[-0.7, 1.1, 0.045], [-0.77, 0.95, 0.03]], e: [[0.77, 1.68, 0.06], [0.67, 1.76, 0.19]], er: 0.036, coat: '#ffffff', legs: '#8a6444', head: '#9a7450', horns: 'antler' },
  ox: { k: 1.08, z: 0.19, cell: 0.066, b: [[-0.75, 1.1, 0.34], [-0.05, 1.02, 0.4], [0.55, 1.1, 0.38]], n: [[0.72, 1.2, 0.28], [1.04, 1.24, 0.19]], h: [[1.12, 1.27, 0.15], [1.46, 1.0, 0.09]], f: [[0.5, 0.85, 0.17], [0.5, 0.5, 0.075], [0.52, 0.06, 0.07]], g: [[-0.74, 0.98, 0.26], [-0.62, 0.66, 0.13], [-0.84, 0.42, 0.075], [-0.78, 0.06, 0.07]], t: [[-1.06, 1.28, 0.05], [-1.13, 0.9, 0.035], [-1.11, 0.55, 0.055]], e: [[1.08, 1.34, 0.12], [1.02, 1.3, 0.34]], er: 0.05, male: [[[0.32, 1.38, 0.2], [0.55, 1.4, 0.2]]], coat: '#ffffff', legs: '#4a382c', head: '#7a5c44', horns: 'ox' },
  donkey: { k: 1.12, z: 0.13, cell: 0.055, b: [[-0.48, 0.96, 0.235], [0, 0.92, 0.255], [0.42, 0.97, 0.23]], n: [[0.52, 1.08, 0.17], [0.79, 1.38, 0.105]], h: [[0.84, 1.43, 0.1], [1.13, 1.13, 0.062]], f: [[0.38, 0.8, 0.11], [0.39, 0.48, 0.05], [0.41, 0.05, 0.05]], g: [[-0.5, 0.86, 0.17], [-0.4, 0.6, 0.085], [-0.58, 0.4, 0.05], [-0.53, 0.05, 0.05]], t: [[-0.72, 1.06, 0.035], [-0.8, 0.78, 0.03], [-0.8, 0.5, 0.05]], e: [[0.8, 1.52, 0.05], [0.71, 1.79, 0.1]], er: 0.036, coat: '#ffffff', legs: '#c8bcae', head: '#8f8478', muzzle: '#ddd2c2', mane: 1 },
  camel: { k: 1.1, z: 0.19, cell: 0.075, b: [[-0.72, 1.5, 0.29], [0, 1.44, 0.35], [0.62, 1.47, 0.31]], n: [[0.82, 1.47, 0.2], [1.2, 1.3, 0.14], [1.5, 1.66, 0.11], [1.6, 2.05, 0.1]], h: [[1.66, 2.13, 0.105], [2.0, 2.0, 0.065]], f: [[0.58, 1.25, 0.16], [0.58, 0.78, 0.075], [0.6, 0.4, 0.058], [0.61, 0.06, 0.085]], g: [[-0.74, 1.32, 0.21], [-0.6, 0.95, 0.1], [-0.82, 0.6, 0.062], [-0.76, 0.06, 0.085]], t: [[-1.0, 1.55, 0.04], [-1.08, 1.05, 0.04]], e: [[1.6, 2.22, 0.06], [1.54, 2.29, 0.12]], er: 0.03, x: [[[-0.18, 1.78, 0.2], [-0.02, 1.96, 0.15], [0.12, 1.78, 0.2]]], coat: '#ffffff', legs: '#c0966a', head: '#c69c70' },
  lion: { k: 1.12, z: 0.14, cell: 0.055, b: [[-0.6, 0.83, 0.2], [0, 0.78, 0.215], [0.46, 0.84, 0.23]], n: [[0.58, 0.94, 0.19], [0.78, 1.08, 0.15]], h: [[0.85, 1.12, 0.145], [1.07, 1.04, 0.085]], f: [[0.42, 0.7, 0.13], [0.43, 0.4, 0.072], [0.44, 0.12, 0.06], [0.51, 0.055, 0.066]], g: [[-0.62, 0.76, 0.17], [-0.47, 0.5, 0.1], [-0.69, 0.3, 0.056], [-0.61, 0.055, 0.066]], t: [[-0.82, 0.86, 0.04], [-1.1, 0.55, 0.032], [-1.3, 0.62, 0.05]], e: [[0.78, 1.25, 0.09], [0.76, 1.28, 0.12]], er: 0.045, maneR: [0.7, 1.04, 0.26, 0.31, 0.25], coat: '#ffffff', legs: '#c99a5c', head: '#d6a868' },
  bear: { k: 1.05, z: 0.17, cell: 0.066, b: [[-0.55, 0.78, 0.3], [0, 0.78, 0.33], [0.46, 0.84, 0.31]], n: [[0.6, 0.88, 0.25], [0.82, 0.92, 0.2]], h: [[0.93, 0.94, 0.18], [1.22, 0.83, 0.08]], f: [[0.42, 0.65, 0.17], [0.44, 0.35, 0.12], [0.48, 0.08, 0.1]], g: [[-0.55, 0.65, 0.21], [-0.45, 0.38, 0.13], [-0.53, 0.08, 0.1]], t: [[-0.84, 0.8, 0.05], [-0.88, 0.76, 0.05]], e: [[0.86, 1.1, 0.11], [0.85, 1.13, 0.13]], er: 0.05, coat: '#ffffff', legs: '#5a4030', head: '#7a5a42' },
  wolf: { k: 1.12, z: 0.09, cell: 0.042, b: [[-0.4, 0.6, 0.13], [0, 0.58, 0.145], [0.3, 0.63, 0.15]], n: [[0.37, 0.71, 0.125], [0.53, 0.85, 0.09]], h: [[0.58, 0.89, 0.085], [0.83, 0.81, 0.036]], f: [[0.27, 0.5, 0.078], [0.28, 0.3, 0.038], [0.3, 0.04, 0.038]], g: [[-0.4, 0.55, 0.1], [-0.31, 0.36, 0.055], [-0.45, 0.22, 0.035], [-0.41, 0.04, 0.038]], t: [[-0.52, 0.64, 0.05], [-0.72, 0.42, 0.065], [-0.78, 0.3, 0.03]], e: [[0.55, 0.97, 0.05], [0.53, 1.05, 0.06]], er: 0.032, coat: '#ffffff', legs: '#b0a08c', head: '#a8988a' },
  elephant: { k: 1.0, z: 0.36, cell: 0.11, b: [[-0.95, 1.85, 0.66], [0, 1.82, 0.76], [0.85, 1.95, 0.66]], n: [[1.15, 2.1, 0.5], [1.42, 2.25, 0.42]], h: [[1.6, 2.32, 0.4], [1.85, 2.0, 0.27]], f: [[0.8, 1.35, 0.32], [0.8, 0.75, 0.215], [0.82, 0.13, 0.235]], g: [[-0.98, 1.35, 0.36], [-0.88, 0.8, 0.225], [-0.98, 0.13, 0.235]], t: [[-1.55, 2.0, 0.06], [-1.68, 1.3, 0.045], [-1.68, 0.95, 0.06]], x: [[[1.98, 1.85, 0.2], [2.14, 1.35, 0.15], [2.18, 0.85, 0.12], [2.3, 0.5, 0.1], [2.48, 0.46, 0.085]]], flap: 1, coat: '#ffffff', legs: '#8d8784', head: '#938c88', horns: 'tusk' },
  hare: { k: 1.05, z: 0.045, cell: 0.024, b: [[-0.12, 0.13, 0.1], [0.06, 0.14, 0.08]], n: [[0.1, 0.18, 0.06], [0.16, 0.23, 0.055]], h: [[0.18, 0.25, 0.052], [0.24, 0.23, 0.032]], f: [[0.09, 0.1, 0.035], [0.12, 0.03, 0.022]], g: [[-0.12, 0.1, 0.07], [-0.02, 0.025, 0.025]], t: [[-0.21, 0.16, 0.035], [-0.22, 0.17, 0.035]], e: [[0.15, 0.3, 0.02], [0.08, 0.43, 0.03]], er: 0.018, coat: '#ffffff', legs: '#b89a78', head: '#c4a884' },
};
const COATS = { sheep: ['#ece2cf', '#d9ccb4', '#f2ead8', '#8a7460'], goat: ['#7a5a40', '#a88a68', '#54402f', '#cdb79a'], gazelle: ['#c9945c', '#b98350'], deer: ['#a06a42', '#8e5c3a'], ox: ['#9a5f3c', '#c79a68', '#6a4632', '#dcc4a0'], donkey: ['#8d857c', '#79706a'], camel: ['#c89c6c', '#b88a5a'], lion: ['#cf9f5e', '#c8955a'], bear: ['#6a4a36', '#5a3f30'], wolf: ['#8f867c', '#7a7068'], elephant: ['#8d8784', '#857f7c'], hare: ['#b0906a', '#9a7e60'], crane: ['#e8e8e6'], tortoise: ['#7a6a44'] };
/** Gives a plain shape the colours and joints that the animal material needs. */
function coloured(g, hex, tint = 0) { const n = g.attributes.position.count, c = new T.Color(hex); g = g.index ? g.toNonIndexed() : g; const m = g.attributes.position.count, col = new Float32Array(m * 3); for (let i = 0; i < m; i++) col.set([c.r, c.g, c.b], i * 3); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aTint', new T.BufferAttribute(new Float32Array(m).fill(tint), 1)); g.setAttribute('aLeg', new T.BufferAttribute(new Float32Array(m * 4), 4)); return g; }
function hornsOf(kind, s, male, size) {
  const out = [], [hx, hy] = s.h[0], add = (pts, r, n = 10, c = '#6d5a45') => { for (const z of [1, -1]) out.push(coloured(spar(pts.map(([x, y, w]) => [x, y, w * z]), r, n, 6), c)); };
  if (kind === 'curl' && male) add(steps(0, 1, 7).map((t) => { const a = 1.9 + t * 5.0, r = mix(0.14, 0.075, t); return [hx - 0.06 + Math.cos(a) * r, hy + 0.02 + Math.sin(a) * r, 0.07 + t * 0.12]; }), (t) => mix(0.042, 0.012, t), 16, '#b3a083');
  if (kind === 'back') { const l = male ? 1 : 0.45; add([[hx - 0.02, hy + 0.05, 0.035], [hx - 0.08 * l, hy + 0.3 * l, 0.06], [hx - 0.28 * l, hy + 0.48 * l, 0.09], [hx - 0.5 * l, hy + 0.48 * l, 0.12]], (t) => mix(0.032, 0.007, t), 14, '#5c4c3c'); }
  if (kind === 'lyre') { const l = male ? 1 : 0.7; add([[hx - 0.02, hy + 0.04, 0.03], [hx - 0.07, hy + 0.17 * l, 0.06], [hx - 0.13 * l, hy + 0.28 * l, 0.075], [hx - 0.1 * l, hy + 0.37 * l, 0.055]], (t) => mix(0.018, 0.005, t), 8, '#33291f'); }
  if (kind === 'antler' && male) { add([[hx - 0.03, hy + 0.05, 0.045], [hx - 0.16, hy + 0.32, 0.16], [hx - 0.24, hy + 0.6, 0.3], [hx - 0.08, hy + 0.86, 0.36]], (t) => mix(0.026, 0.01, t), 10, '#a88f6e'); add([[hx - 0.05, hy + 0.14, 0.07], [hx + 0.1, hy + 0.3, 0.1]], (t) => mix(0.02, 0.007, t), 4, '#a88f6e'); add([[hx - 0.18, hy + 0.38, 0.19], [hx + 0.0, hy + 0.56, 0.22]], (t) => mix(0.02, 0.007, t), 4, '#a88f6e'); add([[hx - 0.24, hy + 0.6, 0.3], [hx - 0.36, hy + 0.82, 0.31]], (t) => mix(0.018, 0.007, t), 4, '#a88f6e'); }
  if (kind === 'ox') add([[hx - 0.03, hy + 0.1, 0.09], [hx - 0.02, hy + 0.17, 0.26], [hx + 0.08, hy + 0.3, 0.4], [hx + 0.12, hy + 0.5, 0.42]], (t) => mix(0.045, 0.012, t), 10, '#d8ccb4');
  if (kind === 'tusk') { const l = male ? 1 : 0.6; add([[hx + 0.24, hy - 0.42, 0.17], [hx + 0.24 + 0.25 * l, hy - 0.42 - 0.35 * l, 0.22], [hx + 0.24 + 0.6 * l, hy - 0.42 - 0.38 * l, 0.22]], (t) => mix(0.055, 0.018, t), 8, '#eae0c8'); }
  return out;
}
/** One animal as a smooth mesh. pose: 'stand' or 'lie', with the legs folded under it. */
function beast(name, { male = true, pose = 'stand', coarse = 1 } = {}) {
  const s = BEASTS[name], { limb, egg, join } = sdf, cell = s.cell * coarse, lie = pose === 'lie', low = lie ? Math.min(...s.b.map(([, y, r]) => y - r)) - 0.03 : 0, L = s.b.at(-1)[0] - s.b[0][0];
  const chain = (pts, z = 0, drop = low, zEnd = z) => pts.slice(1).map((q, i) => limb([pts[i][0], pts[i][1] - drop, mix(z, zEnd, i / Math.max(pts.length - 1, 1))], [q[0], q[1] - drop, mix(z, zEnd, (i + 1) / Math.max(pts.length - 1, 1))], pts[i][2], q[2]));
  const thin = Math.max(0.6 * cell, 0), fat = (pts) => pts.map(([x, y, r]) => [x, y, Math.max(r, thin)]), squash = (f) => (p) => f([p[0], p[1], p[2] * s.k]) / Math.max(s.k, 1), soft = s.b[1][2] * 0.35;
  const legs = lie ? [1, -1].flatMap((z) => [limb([s.f[0][0], s.f[0][2] * 0.9, z * s.z * 1.1], [s.f[0][0] + L * 0.42, s.f[1][2] + 0.01, z * s.z * 1.2], s.f[0][2] * 0.85, Math.max(s.f[1][2] * 1.1, thin)), limb([s.g[0][0] + 0.02, s.g[0][2] * 0.95, z * s.z * 1.25], [s.g[0][0] + L * 0.4, s.g[1][2] * 0.8, z * s.z * 1.7], s.g[0][2] * 0.95, Math.max(s.g[2][2], thin))]) : [1, -1].flatMap((z) => [...chain(fat(s.f), z * s.z), ...chain(fat(s.g), z * s.z * 1.05)]);
  const torso = squash(join(soft, ...chain(s.b), ...(male && s.male ? chain(s.male[0]) : []), ...(name === 'camel' ? chain(s.x[0]) : []))), upper = join(soft * 0.8, torso, ...chain(s.n, 0, low * 0.94)), all0 = join(Math.max(0.03, soft * 0.45), upper, ...legs), d6 = low * 0.94;
  const headF = squash(join(0.03, ...chain(s.h, 0, d6), ...(name !== 'camel' && s.x ? s.x.flatMap((c) => chain(c, 0, d6)) : []))), tail = join(0.02, ...chain(fat(s.t), 0, lie ? low * 0.95 : 0)), ears = s.e ? [1, -1].map((z) => limb([s.e[0][0], s.e[0][1] - d6, z * s.e[0][2]], [s.e[1][0], s.e[1][1] - d6, z * s.e[1][2]], Math.max(s.er, thin), Math.max(s.er * 0.55, thin * 0.8))) : [];
  if (s.flap) for (const z of [1, -1]) { const c = [1.32, 2.12 - d6, z * 0.56]; ears.push((p) => { const X = p[0] - c[0], Z = p[2] - c[2] - z * -0.32 * X; return egg(0, 0, 0, 0.34, 0.52, Math.max(0.06, thin))([X, p[1] - c[1], Z]); }); }
  const mane = s.maneR && male ? ((c) => egg(c[0], c[1] - d6, 0, c[2], c[3], c[4]))(s.maneR) : null, earF = ears.length ? join(0.012, ...ears) : () => 9;
  const lumps = s.wool ? (p) => s.wool * Math.sin(p[0] * 38 + 1.3 * Math.sin(p[1] * 31)) * Math.sin(p[1] * 36 + 2) * Math.sin(p[2] * 37 + 1) : null, body = (p) => { const d = Math.min(all0(p), tail(p)); return lumps ? d + lumps(p) * smooth(0.28, 0.5, p[1] + low) : d; };
  const f = (p) => { let d = join(0.05, body, headF)(p); d = Math.min(d, earF(p)); return mane ? join(0.04, () => d, (q) => mane(q) + 0.02 * Math.sin(q[1] * 30 + q[2] * 26) * Math.sin(q[0] * 24))(p) : d; };
  const chains = [s.b, s.n, s.h, s.f, s.g, s.t, ...(s.x ?? [])].flat(), hi = [Math.max(...chains.map((q) => q[0])), Math.max(...chains.map((q) => q[1]), s.e ? s.e[1][1] : 0) - (lie ? low * 0.9 : 0), Math.max(s.b[1][2] / s.k, s.e ? s.e[1][2] : 0, s.flap ? 0.95 : 0, s.z + s.g[0][2], s.z * 1.8)], lo = [Math.min(...chains.map((q) => q[0])) - 0.1, -cell * 2];
  const pad = cell * 2 + 0.06, near = Math.max(s.b[1][2], ...(male && s.maneR ? [s.maneR[3]] : [])), g = sculpt(f, [lo[0] - pad - s.b[0][2] * 0.4, lo[1], -hi[2] - pad], [hi[0] + pad + near * 0.3, hi[1] + pad + near * 0.4, hi[2] + pad], cell), P = g.attributes.position, N = g.attributes.normal, n = P.count, col = new Float32Array(n * 3), tint = new Float32Array(n), leg = new Float32Array(n * 4), q = [0, 0, 0], c = new T.Color(), coat = new T.Color(s.coat), lc = new T.Color(s.legs), hc = new T.Color(s.head), pale = new T.Color('#fff4e2'), dk = new T.Color('#2c2119'), mz = new T.Color(s.muzzle ?? s.head);
  const reach = s.f[0][1], hoof = Math.max(s.f.at(-1)[2] * 1.2, 0.03);
  for (let i = 0; i < n; i++) {
    q[0] = P.getX(i); q[1] = P.getY(i); q[2] = P.getZ(i); const d = clamp(f(q), -cell * 0.7, cell * 0.7); P.setXYZ(i, q[0] - N.getX(i) * d, q[1] - N.getY(i) * d, q[2] - N.getZ(i) * d);
    const y = q[1] + low, onLeg = lie ? smooth(s.b[1][2] * 0.5, 0.02, q[1]) * 0.6 : smooth(reach * 0.85, reach * 0.5, y), dh = headF(q), db = all0(q), de = earF(q), md = mane ? mane(q) : 9; let tn = 1 - onLeg;
    c.copy(coat).lerp(lc, onLeg); if (N.getY(i) < -0.3 && onLeg < 0.5) { c.lerp(pale, 0.35); tn *= 0.75; } if (dh < db - 0.005 || de < 0.01) { const u = smooth(s.h[0][0], s.h[1][0], q[0]); c.copy(hc).lerp(mz, u); if (q[0] > s.h[1][0] + s.h[1][2] * 0.35) c.lerp(dk, 0.55); tn = 0.25; } if (md < 0.05 && dh > -0.03 && q[0] < s.h[0][0] + 0.12) { c.set('#6b4324'); tn = 0; }
    if (tail(q) < all0(q) - 0.01 && y < s.t.at(-1)[1] + s.t.at(-1)[2] && s.t.length > 2) { c.lerp(dk, 0.6); tn = 0.2; } if (!lie && y < hoof) { c.copy(dk); tn = 0; }
    if (name === 'gazelle' && N.getY(i) < 0.12 && y < s.b[1][1] - 0.03 && y > s.b[1][1] - 0.2 && dh > db) { c.lerp(pale, 0.7); tn = 0.2; } const shade = 0.82 + 0.18 * smooth(-0.6, 0.7, N.getY(i)); col.set([c.r * shade, c.g * shade, c.b * shade], i * 3); tint[i] = tn;
    if (!lie && y < reach) { const front = q[0] > (s.f[0][0] + s.g[0][0]) / 2, a = front ? s.f[0] : s.g[0]; if (Math.abs(q[0] - a[0]) < reach * 0.6 && (q[0] < s.n[1][0] - 0.1 || y < s.h[1][1] - 0.4 || front && Math.abs(q[0] - a[0]) < 0.3)) leg.set([a[0], a[1], (front ? 0 : PI * 0.5) + (q[2] > 0 ? 0 : PI), smooth(reach, reach * 0.45, y)], i * 4); }
  }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aTint', new T.BufferAttribute(tint, 1)); g.setAttribute('aLeg', new T.BufferAttribute(leg, 4)); const horn = hornsOf(s.horns, s, male); if (lie) horn.forEach((h) => h.translate(0, -d6, 0));
  return withIndex(g, horn);
}
/** Joins indexed and plain shapes into one indexed shape. */
function withIndex(g, more) { if (!more.length) return g; const parts = [g, ...more.map((h) => { const n = h.attributes.position.count; h.setIndex(Array.from({ length: n }, (_, i) => i)); return h; })]; return mergeGeometries(parts); }
/** A tall standing water bird and a tortoise do not fit the table. */
function crane() {
  const { limb, egg, join } = sdf, body = join(0.05, egg(0, 0.82, 0, 0.27, 0.13, 0.11), limb([-0.2, 0.83, 0], [-0.4, 0.68, 0], 0.09, 0.04)), g = coloured(sculpt(body, [-0.5, 0.55, -0.2], [0.35, 1.02, 0.2], 0.04), '#ffffff', 1), add = [coloured(spar([[0.18, 0.88, 0], [0.32, 1.02, 0], [0.33, 1.2, 0], [0.38, 1.36, 0], [0.45, 1.41, 0]], (t) => mix(0.055, 0.03, t), 12, 7), '#3c3a3a'), coloured(new T.SphereGeometry(0.045, 8, 6).translate(0.46, 1.41, 0), '#ece8e2'), coloured(spar([[0.49, 1.41, 0], [0.63, 1.37, 0]], (t) => mix(0.018, 0.005, t), 2, 5), '#8a7a58')];
  for (const z of [0.05, -0.05]) add.push(coloured(spar([[0, 0.74, z], [-0.02, 0.38, z], [0.02, 0.02, z]], () => 0.014, 6, 5), '#4a4038'), coloured(spar([[-0.02, 0.02, z], [0.1, 0.012, z]], () => 0.014, 2, 4), '#4a4038')); add.push(coloured(new T.SphereGeometry(1, 8, 6).scale(0.12, 0.09, 0.08).translate(-0.33, 0.75, 0), '#2e2c2c')); return mergeGeometries([g, ...add]);
}
function tortoise() { const { egg, limb, join } = sdf, shell = (p) => Math.max(egg(0, 0.1, 0, 0.2, 0.16, 0.15)(p), 0.05 - p[1]), g = sculpt((p) => Math.min(shell(p), join(0.02, limb([0.16, 0.1, 0], [0.27, 0.15, 0], 0.035, 0.035), limb([0.12, 0.08, 0.09], [0.16, 0.02, 0.12], 0.035, 0.03), limb([0.12, 0.08, -0.09], [0.16, 0.02, -0.12], 0.035, 0.03), limb([-0.12, 0.08, 0.09], [-0.17, 0.02, 0.12], 0.035, 0.03), limb([-0.12, 0.08, -0.09], [-0.17, 0.02, -0.12], 0.035, 0.03))(p)), [-0.26, -0.04, -0.2], [0.34, 0.3, 0.2], 0.026); return coloured(g, '#e8dcc0', 1); }

// ---------------------------------------------------------------- people: robes, hair and gesture, never a face. They look toward +x.
const STAND = { pelvis: [0, 0.95, 0], chest: [0.02, 1.3, 0], head: [0.05, 1.63, 0], elbowL: [0, 1.13, 0.29], handL: [0.14, 0.92, 0.26], elbowR: [0, 1.13, -0.29], handR: [0.14, 0.92, -0.26], kneeL: [0.05, 0.5, 0.1], kneeR: [0.02, 0.5, -0.1], footL: [0.03, 0.05, 0.12], footR: [-0.03, 0.05, -0.12] };
const POSES = {
  stand: {},
  talk: { elbowR: [0.2, 1.16, -0.3], handR: [0.46, 1.32, -0.2], elbowL: [0.08, 1.12, 0.25], handL: [0.24, 1.08, 0.04] },
  point: { elbowR: [0.28, 1.36, -0.28], handR: [0.6, 1.5, -0.3] },
  touch: { chest: [0.05, 1.31, 0], head: [0.05, 1.65, 0], elbowR: [0.27, 1.5, -0.26], handR: [0.52, 1.72, -0.2], elbowL: [0, 1.12, 0.29], handL: [0.12, 0.9, 0.27] },
  haul: { pelvis: [-0.2, 0.84, 0], chest: [-0.34, 1.2, 0], head: [-0.32, 1.53, 0], elbowL: [0, 1.1, 0.24], handL: [0.36, 1.24, 0.05], elbowR: [-0.06, 1.0, -0.24], handR: [0.2, 1.1, -0.05], kneeL: [0.16, 0.5, 0.14], kneeR: [-0.1, 0.45, -0.14], footL: [0.4, 0.05, 0.16], footR: [-0.12, 0.05, -0.18] },
  hammer: { chest: [0.07, 1.28, 0], head: [0.13, 1.6, 0], elbowR: [0.08, 1.5, -0.32], handR: [0.26, 1.72, -0.24], elbowL: [0.24, 1.14, 0.24], handL: [0.46, 1.16, 0.08], kneeL: [0.16, 0.52, 0.12], footL: [0.22, 0.05, 0.14], footR: [-0.2, 0.05, -0.14] },
  carry: { elbowL: [0.14, 1.06, 0.25], handL: [0.38, 1.1, 0.13], elbowR: [0.14, 1.06, -0.25], handR: [0.38, 1.1, -0.13], kneeL: [0.14, 0.52, 0.1], footL: [0.2, 0.05, 0.11], footR: [-0.2, 0.06, -0.11] },
  walk: { chest: [0.05, 1.3, 0], head: [0.1, 1.63, 0], elbowL: [-0.08, 1.1, 0.27], handL: [-0.02, 0.88, 0.28], elbowR: [0.1, 1.1, -0.27], handR: [0.28, 0.98, -0.22], kneeL: [0.18, 0.52, 0.1], footL: [0.28, 0.05, 0.11], kneeR: [-0.05, 0.48, -0.1], footR: [-0.26, 0.08, -0.11] },
  sit: { pelvis: [-0.05, 0.2, 0], chest: [-0.06, 0.56, 0], head: [0.05, 0.87, 0], elbowL: [0.15, 0.42, 0.23], handL: [0.47, 0.5, 0.05], elbowR: [0.15, 0.42, -0.23], handR: [0.47, 0.45, -0.05], kneeL: [0.4, 0.5, 0.13], kneeR: [0.38, 0.47, -0.13], footL: [0.52, 0.05, 0.13], footR: [0.5, 0.05, -0.12] },
  kneel: { pelvis: [-0.06, 0.48, 0], chest: [0.05, 0.84, 0], head: [0.12, 1.16, 0], elbowL: [0.18, 0.7, 0.21], handL: [0.4, 0.78, 0.09], elbowR: [0.18, 0.68, -0.21], handR: [0.4, 0.74, -0.09], kneeL: [0.24, 0.1, 0.14], kneeR: [0.22, 0.1, -0.14], footL: [-0.28, 0.06, 0.12], footR: [-0.28, 0.06, -0.12] },
  pray: { chest: [0.02, 1.31, 0], head: [0.05, 1.65, 0], elbowR: [0.24, 1.28, -0.33], handR: [0.4, 1.56, -0.32], elbowL: [0.24, 1.28, 0.33], handL: [0.4, 1.56, 0.32] },
  // at the window: the right arm out over the sill, palm up, the left hand on the frame
  reach: { chest: [0.1, 1.29, 0], head: [0.12, 1.62, 0.02], elbowR: [0.36, 1.2, -0.24], handR: [0.68, 1.3, -0.2], elbowL: [0.12, 1.1, 0.29], handL: [0.36, 1.06, 0.3], kneeL: [0.08, 0.5, 0.1], footL: [0.1, 0.05, 0.12], footR: [-0.1, 0.05, -0.12] },
};
/** One person as a smooth mesh. kind: 'man', 'elder' (Noah) or 'woman'. aTint = 1 where the clothes take the colour of each copy. */
function person(poseName, kind, cell, { fine = false } = {}) {
  const j = { ...STAND, ...POSES[poseName] }, { limb, egg, join } = sdf, up = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), H = j.head, C = j.chest, sh = (s) => [C[0] - 0.01, C[1] + 0.13, C[2] + s * 0.18], hood = kind === 'woman', busy = ['haul', 'hammer', 'carry'].includes(poseName), mantle = busy && !hood ? 0 : hood ? 0.78 : 0.62;
  const lean = [H[0] - C[0], H[1] - C[1]], ln = Math.hypot(...lean) || 1, ux = lean[0] / ln, uy = lean[1] / ln, at = (f, u) => [H[0] + uy * f + ux * u, H[1] - ux * f + uy * u, H[2]];
  const arm = Math.max(0.034, cell * 0.68), fingers = (h, e) => { const d = [h[0] - e[0], h[1] - e[1], h[2] - e[2]], l = Math.hypot(...d) || 1, t = d.map((v) => v / l); return fine ? [limb(h, [h[0] + t[0] * 0.1, h[1] + t[1] * 0.1, h[2] + t[2] * 0.1], 0.04, 0.026), limb(h, [h[0] + t[0] * 0.05, h[1] + 0.05, h[2] + 0.04], 0.026, 0.018)] : [egg(...h, 0.055, 0.055, 0.045)]; };
  const skin = join(0.03, egg(...H, 0.098, 0.125, 0.085), limb(up(C, H, 0.35), up(C, H, 0.8), 0.06), limb(j.elbowL, j.handL, Math.max(0.045, cell * 0.75), arm), limb(j.elbowR, j.handR, Math.max(0.045, cell * 0.75), arm), ...fingers(j.handL, j.elbowL), ...fingers(j.handR, j.elbowR), limb(j.kneeL, j.footL, 0.06, 0.042), limb(j.kneeR, j.footR, 0.06, 0.042), limb(j.footL, [j.footL[0] + 0.15, Math.max(j.footL[1] - 0.01, 0.03), j.footL[2] + 0.02], 0.042, 0.034), limb(j.footR, [j.footR[0] + 0.15, Math.max(j.footR[1] - 0.01, 0.03), j.footR[2] - 0.02], 0.042, 0.034));
  const covers = hood ? egg(...at(-0.022, 0.025), 0.1, 0.116, 0.095) : join(0.025, egg(...at(-0.022, 0.025), 0.101, 0.117, 0.096), egg(...at(0.045, kind === 'elder' ? -0.12 : -0.085), 0.062, kind === 'elder' ? 0.11 : 0.075, 0.06), ...(kind === 'elder' ? [egg(...at(-0.05, -0.05), 0.08, 0.09, 0.09)] : []));
  const upright = j.pelvis[1] > 0.7, hang = busy && !hood ? 0.2 : upright ? 0.5 : 0.72, hemL = up(j.kneeL, j.footL, hang), hemR = up(j.kneeR, j.footR, hang), legs = [limb(j.pelvis, j.kneeL, 0.15, 0.115), limb(j.pelvis, j.kneeR, 0.15, 0.115), limb(j.kneeL, hemL, 0.115, 0.115), limb(j.kneeR, hemR, 0.115, 0.115), limb(j.pelvis, up(hemL, hemR, 0.5), 0.17, 0.16), limb(up(j.kneeL, j.kneeR, 0.5), up(hemL, hemR, 0.5), 0.12, 0.13)];
  const robe = join(0.07, limb(up(C, j.pelvis, -0.12), j.pelvis, 0.155, 0.15), limb(sh(1), sh(-1), 0.078), limb(sh(1), up(sh(1), j.elbowL, 0.95), 0.074, 0.066), limb(sh(-1), up(sh(-1), j.elbowR, 0.95), 0.074, 0.066), ...(fine ? [limb(up(sh(-1), j.elbowR, 0.9), up(j.elbowR, j.handR, 0.35), 0.075, 0.085)] : []), ...legs);
  const folds = (p) => { const a = Math.atan2(p[2], p[0] - j.pelvis[0]), low = smooth(C[1], j.pelvis[1] - 0.25, p[1]); return (0.004 + 0.015 * low) * (Math.sin(a * 8 + p[1] * 3.2) + 0.5 * Math.sin(a * 13 - p[1] * 5)); };
  const back = [C[0] - 0.09, C[1] + 0.1, C[2] + 0.04], hem = upright ? [j.pelvis[0] - 0.12, 0.45, 0.03] : [j.pelvis[0] - 0.14, j.pelvis[1] - 0.05, 0.02], wrap = mantle ? join(0.09, limb(back, hem, 0.145, upright ? 0.165 : 0.185), limb([C[0], C[1] + 0.16, C[2] + 0.19], [j.pelvis[0] + 0.1, j.pelvis[1] + 0.1, -0.12], 0.07, 0.085), limb([C[0], C[1] + 0.13, C[2] + 0.18], up(j.elbowL, j.handL, 0.2), 0.088, 0.085), ...(hood ? [egg(...at(-0.035, 0.03), 0.118, 0.135, 0.118), limb(at(-0.05, -0.05), back, 0.1, 0.13)] : [])) : () => 9;
  const drape = (p) => 0.011 * Math.sin(p[1] * 16 + p[2] * 22 - p[0] * 9) + 0.006 * Math.sin(p[2] * 41 + p[1] * 7), dRobe = (p) => robe(p) + folds(p) + (fine ? 0.006 * Math.sin(p[0] * 46 + p[1] * 30 + 2.5 * Math.sin(p[2] * 17)) : 0), dWrap = (p) => wrap(p) + drape(p), all = (p) => Math.min(skin(p), covers(p), dRobe(p), dWrap(p));
  const J = Object.values(j), lo = [0, 1, 2].map((i) => Math.min(...J.map((p) => p[i])) - (i ? 0.34 : 0.5)), hi = [0, 1, 2].map((i) => Math.max(...J.map((p) => p[i])) + 0.34); lo[1] = -0.09; const g = sculpt(all, lo, hi, cell), P = g.attributes.position, N = g.attributes.normal, col = new Float32Array(P.count * 3), tint = new Float32Array(P.count), belt = upright && !mantle;
  const c = { belt: new T.Color('#4a3426'), skin: new T.Color('#a87552'), hair: new T.Color(kind === 'elder' ? '#a9a29a' : '#2b1f18'), robe: new T.Color('#ffffff'), wrap: new T.Color(mantle, mantle, mantle) };
  for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], e = clamp(all(p), -cell * 0.6, cell * 0.6); P.setXYZ(i, p[0] -= N.getX(i) * e, p[1] -= N.getY(i) * e, p[2] -= N.getZ(i) * e); const d = [skin(p), covers(p) - (fine ? 0.004 : 0.012), dRobe(p), dWrap(p)], k = d.indexOf(Math.min(...d)), q = k === 2 && belt && Math.abs(p[1] - j.pelvis[1] - 0.1) < 0.028 ? c.belt : [c.skin, c.hair, c.robe, c.wrap][k]; col.set([q.r, q.g, q.b], i * 3); tint[i] = k > 1 ? 1 : 0; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aTint', new T.BufferAttribute(tint, 1)); return g;
}
/** The eight people of Genesis 7:13: Noah, his wife, three sons and their wives, always in the same clothes. */
const EIGHT = [['elder', '#c9b896'], ['woman', '#8a5a4a'], ['man', '#7d6a4c'], ['man', '#5f7078'], ['man', '#9a6a44'], ['woman', '#a58a5c'], ['woman', '#6d7a62'], ['woman', '#a0685c']];

/** The arm on which the dove sits, close to the eye: a hand, a plain wide sleeve, and out of the picture the back of a man with a head cloth. In the measures of the ark. */
function perch(fine) {
  const { limb, egg, join } = sdf, sum = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, white = new T.Color('#ffffff'), part = (f, lo, hi, cell, color, tint) => coloured(sculpt(f, lo, hi, cell), color, tint);
  const hand = [7.915, 9.522, 10.58], f = unit([0.82, 0.02, 0.57]), side = unit([f[2], 0, -f[0]]), wrist = sum(sum(hand, f, -0.07), [0, -0.012, 0]), elbow = sum(wrist, unit([0.45, 0.6, 0.66]), -0.29), shoulder = [7.42, 9.5, 10.0], way = unit(sum(wrist, elbow, -1));
  const at = (a, b, y = 0) => sum(sum(hand, f, a), side, b).map((v, i) => (i === 1 ? v + y : v)), fingers = [-0.029, -0.01, 0.009, 0.027].map((b, i) => { const l = [0.062, 0.076, 0.08, 0.07][i]; return join(0.006, limb(at(0.03, b), at(0.03 + l * 0.52, b * 1.06, -0.001), 0.0105, 0.0098), limb(at(0.03 + l * 0.52, b * 1.06, -0.001), at(0.03 + l, b * 1.08, -0.016), 0.0096, 0.0078)); });
  const palm = join(0.02, limb(at(-0.035, -0.014), at(0.03, -0.022), 0.0165, 0.0135), limb(at(-0.035, 0.012), at(0.03, 0.02), 0.0165, 0.0135), limb(at(-0.03, 0), at(0.03, 0), 0.0165, 0.0135)), thumb = join(0.008, limb(at(-0.03, 0.026, -0.01), at(0.004, 0.047, -0.02), 0.0145, 0.0115), limb(at(0.004, 0.047, -0.02), at(0.036, 0.046, -0.026), 0.0112, 0.0085));
  const skin = join(0.007, join(0.024, palm, limb(wrist, sum(elbow, way, 0.04), 0.0255, 0.036), limb(at(-0.03, 0), wrist, 0.018, 0.0245)), thumb, ...fingers);
  const cuff = sum(elbow, way, 0.17), low = (p, y) => [p[0], p[1] - y, p[2]], cloth = join(0.06, limb(shoulder, elbow, 0.1, 0.076), limb(elbow, sum(cuff, way, 0.06), 0.074, 0.066), limb(low(elbow, 0.022), low(sum(cuff, way, 0.05), 0.045), 0.07, 0.05)), hollow = join(0.04, limb(sum(elbow, way, 0.06), sum(cuff, way, 0.08), 0.036, 0.043), limb(low(sum(elbow, way, 0.08), 0.03), low(sum(cuff, way, 0.08), 0.04), 0.022, 0.028));
  const sleeve = (p) => { const l = (p[0] - cuff[0]) * way[0] + (p[1] - cuff[1]) * way[1] + (p[2] - cuff[2]) * way[2], q = p[0] * 0.5 + p[1] - p[2] * 0.3, fold = 0.0045 * Math.sin(l * 44 + q * 21 + 1.6 * Math.sin(q * 13)) + 0.0025 * Math.sin(l * 83 - q * 34); return Math.max(cloth(p) + fold, -hollow(p), l + 0.1 * (p[1] - cuff[1])); };
  const box = (points, m) => [0, 1].map((k) => [0, 1, 2].map((i) => (k ? Math.max : Math.min)(...points.map((p) => p[i])) + (k ? m : -m))), man = join(0.09, limb(shoulder, [7.06, 9.5, 9.84], 0.1), limb([7.24, 9.42, 9.9], [7.2, 8.36, 9.86], 0.19, 0.25)), head = join(0.06, egg(7.2, 9.82, 9.95, 0.108, 0.135, 0.12), limb([7.2, 9.76, 9.89], [7.22, 9.4, 9.84], 0.115, 0.17));
  return [part(skin, ...box([hand, wrist, elbow], 0.125), fine ? 0.0055 : 0.008, '#a87552', 0), part(sleeve, ...box([shoulder, elbow, cuff], 0.15), fine ? 0.0095 : 0.0115, white, 1), part((p) => man(p) + 0.008 * Math.sin(Math.atan2(p[2] - 9.86, p[0] - 7.2) * 9 + p[1] * 2), [6.7, 8.06, 9.45], [7.65, 9.75, 10.35], 0.045, white, 1), part(head, [6.95, 9.15, 9.6], [7.5, 10.05, 10.2], 0.035, new T.Color(0.55, 0.5, 0.45), 1)];
}

// ---------------------------------------------------------------- land. Heights in metres; the sea shader reads the same numbers.
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const lump = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
const rough = (x, y, n = 5) => { let v = 0, a = 0.5; for (let o = 0; o < n; o++) { v += a * lump(x, y); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; a *= 0.5; } return v; };
const ridged = (x, y, n = 5) => { let v = 0, a = 0.55, w = 1; for (let o = 0; o < n; o++) { const q = Math.abs(2 * lump(x, y) - 1), k = 1 - Math.sqrt(q * q + 0.012); v += a * k * w; w = clamp(k * 1.5, 0.15, 1); const t = x * 1.68 - y * 1.26 + 5.3; y = x * 1.26 + y * 1.68 + 9.1; x = t; a *= 0.48; } return v; }; // sharp crests and smooth valleys
const REST = 0.75; // height of the floor of the ark above the ground, on its blocks
const PLACES = {
  // a plain with low hills at its edge
  plain: { focus: [0, 0], reach: 700, f(x, z) { const r = Math.hypot(x * 0.8, z), n = rough(x * 0.02 + 3, z * 0.02 + 8, 4) - 0.47, flat = smooth(1, 1.7, Math.hypot(x / 100, z / 42)); return n * 3.4 * flat + smooth(190, 520, r + n * 90) * (16 + 74 * ridged(x * 0.0055 + 2, z * 0.0055 + 5) ** 1.6); } },
  // the same place while the water still stands high: a low back of rock among the first tops
  tops: { focus: [0, -120], reach: 1700, f(x, z) { const n = rough(x * 0.018 + 1, z * 0.018 + 4, 4) - 0.47, flat = smooth(0.9, 1.5, Math.hypot(x / 82, z / 24)), l = Math.hypot(x, z), k = smooth(0.95, 2.1, Math.hypot((x - 12) / 92, (z + 6) / 40) + n * 0.7), far = smooth(210, 620, l - (z > 0 ? 430 * z / l : 0)), r = ridged(x * 0.0026 + 1.7, z * 0.0026 + 6.4, 6); return mix(n * 6 * flat, -100 + far * 430 * Math.max(r - 0.44, 0) ** 1.25, k); } },
  // a broad shoulder high in the mountains; the ark lies on it, the peaks round about are not copies of any real one
  heights: { focus: [40, 60], reach: 1150, f(x, z) { const d = Math.hypot((x - 10) / 235, (z - 50) / 118), n = rough(x * 0.018 + 1, z * 0.018 + 4, 4) - 0.47, k = smooth(0.8, 1.9, d + n * 0.5), flat = smooth(0.9, 1.5, Math.hypot(x / 82, z / 24)), shelf = n * 6 * flat - 0.035 * Math.max(0, z - 30) * flat, r = ridged(x * 0.0031 + 4.3, z * 0.0031 + 1.2, 6); return mix(shelf, -150 + 410 * r ** 1.9, k); } },
};
function makePlace(name, M, own, fine) {
  const { focus, f, reach } = PLACES[name], N = 224, data = new Uint16Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) data[j * N + i] = T.DataUtils.toHalfFloat(f(focus[0] + ((i + 0.5) / N - 0.5) * 2 * reach, focus[1] + ((j + 0.5) / N - 0.5) * 2 * reach));
  const tex = own.add(new T.DataTexture(data, N, N, T.RedFormat, T.HalfFloatType)); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
  const n = fine ? 150 : 116, pos = [], uv = [], idx = [], warp = (t) => Math.sign(t) * (Math.abs(t) * 0.16 + 0.84 * Math.abs(t) ** 2.1) * reach; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = focus[0] + warp((i / n) * 2 - 1), z = focus[1] + warp((j / n) * 2 - 1); pos.push(x, f(x, z), z); uv.push(x / 9, z / 9); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const high = name === 'heights', nn = g.attributes.normal, col = [], a = new T.Color(), C = (h) => new T.Color(h), soil = C(high ? '#8d7355' : '#a88a62'), worn = C(high ? '#a08a68' : '#c4a678'), green = C(high ? '#75804a' : '#7f8450'), rock = C(high ? '#7f7268' : '#a8967c'), snow = C('#b8b2ac');
  for (let i = 0; i < nn.count; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], s = smooth(0.93, 0.78, nn.getY(i)), k = rough(x * 0.05, z * 0.05, 3), yard = high ? 0 : smooth(1.5, 0.9, Math.hypot(x / 95, z / 40)); a.copy(soil).lerp(worn, smooth(0.35, 0.6, k)).lerp(green, smooth(0.38, 0.62, rough(x * 0.021 + 9, z * 0.021 + 2, 4)) * (1 - yard * 0.85) * (high ? 0.75 : name === 'tops' ? 0 : 0.95)).lerp(rock, s).lerp(snow, high ? smooth(60, 150, y) * 0.8 : 0); col.push(a.r, a.g, a.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = new T.Mesh(g, M.land); m.receiveShadow = true; m.frustumCulled = false; return { tex, mesh: m, focus, reach, f };
}
/** Tufts of grass: nine bent blades. list: matrix places. */
function tufts(M, list) {
  const pos = [], nor = [], col = [], r = random(12), g = new T.BufferGeometry(); for (let i = 0; i < 9; i++) { const a = r.range(0, 6.28), d = r.range(0, 0.1), h = r.range(0.22, 0.5), w = 0.014, x = Math.cos(a) * d, z = Math.sin(a) * d, bx = Math.cos(a) * h * 0.45, bz = Math.sin(a) * h * 0.45, sx = -Math.sin(a) * w, sz = Math.cos(a) * w, P = [[x - sx, 0, z - sz], [x + sx, 0, z + sz], [x + bx * 0.35 + sx * 0.8, h * 0.62, z + bz * 0.35 + sz * 0.8], [x + bx * 0.35 - sx * 0.8, h * 0.62, z + bz * 0.35 - sz * 0.8], [x + bx, h, z + bz]]; for (const q of [[0, 1, 2], [0, 2, 3], [3, 2, 4]]) for (const e of q) { pos.push(...P[e]); nor.push(Math.cos(a) * 0.4, 0.9, Math.sin(a) * 0.4); const t = 0.55 + P[e][1] * 1.3; col.push(t, t, t); } }
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return instances(g, M.grass, list, { cast: false });
}
/** Trees with crowns of leaf cards. list: {p, h, w, c}. */
function trees(M, list, rnd) {
  const pos = [], nor = [], uv = [], idx = [], lobes = [[0, 0.28, 0, 0.66], [0.52, -0.05, 0.2, 0.5], [-0.42, 0.02, 0.4, 0.52], [-0.2, -0.12, -0.52, 0.5], [0.3, 0.5, -0.3, 0.42]];
  lobes.forEach(([lx, ly, lz, lr], l) => { for (let i = 0; i < 11; i++) { const y = 1 - (2 * (i + 0.5)) / 11, a = i * 2.4 + l, r = Math.sqrt(1 - y * y), n = V(Math.cos(a) * r, y, Math.sin(a) * r), s = lr * rnd.range(0.5, 0.72), t = V(-Math.sin(a), 0, Math.cos(a)).applyAxisAngle(n, rnd.range(0, 3)), b = n.clone().cross(t), o = pos.length / 3, tip = rnd.range(-0.5, 0.5); t.addScaledVector(n, tip).normalize(); const c = [lx + n.x * lr * 0.72, ly + n.y * lr * 0.72, lz + n.z * lr * 0.72], m = V(c[0], c[1] + 0.35, c[2]).normalize().add(n).normalize(); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(c[0] + (t.x * u + b.x * v) * s, c[1] + (t.y * u + b.y * v) * s, c[2] + (t.z * u + b.z * v) * s); nor.push(m.x, m.y, m.z); uv.push(u * 0.5 + 0.5, v * 0.5 + 0.5); } idx.push(o, o + 1, o + 2, o, o + 2, o + 3); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const o = new T.Group(), trunk = new T.CylinderGeometry(0.6, 1, 1, 7).translate(0, 0.5, 0);
  o.add(instances(g, M.leaf, list.map((t) => ({ p: [t.p[0], t.p[1] + t.h * (t.bare ? 0.83 : 0.64), t.p[2]], r: [rnd.range(-0.15, 0.15), rnd.range(0, 6), rnd.range(-0.15, 0.15)], s: [t.w, t.h * (t.bare ? 0.2 : 0.42), t.w], c: t.c })), { cast: true }), instances(trunk, M.bark, list.map((t) => ({ p: [t.p[0], t.p[1] - 0.3, t.p[2]], r: [rnd.range(-0.05, 0.05), rnd.range(0, 6), rnd.range(-0.05, 0.05)], s: [t.h * (t.bare ? 0.026 : 0.035), t.h * (t.bare ? 0.86 : 0.7), t.h * (t.bare ? 0.026 : 0.035)] })), { cast: true }));
  const limbs = list.filter((t) => t.bare).flatMap((t) => steps(0, 4, 4).map((i) => { const a = i * 1.35 + t.h, y = t.p[1] + t.h * (0.56 + i * 0.05), l = t.w * 0.55; return stick([t.p[0], y, t.p[2]], [t.p[0] + Math.cos(a) * l, y + t.h * 0.2, t.p[2] + Math.sin(a) * l], t.h * 0.018); })); if (limbs.length) o.add(timbers(limbs, M.bark, { shape: POLE })); return o;
}
const sackShape = () => sculpt(sdf.join(0.05, (p) => (Math.cbrt(Math.abs(p[0] / 0.45) ** 3 + Math.abs((p[1] - 0.2) / 0.21) ** 3 + Math.abs(p[2] / 0.3) ** 3) - 1) * 0.2 + 0.012 * Math.sin(p[0] * 21 + p[2] * 13), sdf.limb([0.42, 0.24, 0], [0.5, 0.27, 0], 0.05, 0.045), sdf.limb([0.52, 0.27, 0], [0.6, 0.31, 0], 0.05, 0.1)), [-0.6, -0.12, -0.42], [0.78, 0.55, 0.42], 0.085);
const jarShape = () => lathe([[0, 0], [0.09, 0.01], [0.13, 0.1], [0.22, 0.34], [0.23, 0.52], [0.16, 0.7], [0.09, 0.76], [0.085, 0.84], [0.115, 0.87], [0.07, 0.87]], 14);
/** A boulder. */
const stoneShape = (seed = 5) => { const g = new T.SphereGeometry(1, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.74 + 0.5 * rough(x * 1.7 + z + seed, y * 1.9 + z * 0.8 + seed, 3); p.setXYZ(i, x * k, y * k * 0.7, z * k); } g.computeVertexNormals(); return g; };

// ---------------------------------------------------------------- birds
/** A dove as body and two wings that can move. The leaf in its beak is a part of its own. */
function doveParts(cell) {
  const { limb, egg, join } = sdf, body = coloured(sculpt(join(0.022, egg(0, 0, 0, 0.115, 0.058, 0.055), limb([0.07, 0.025, 0], [0.118, 0.075, 0], 0.042, 0.03), egg(0.135, 0.092, 0, 0.034, 0.03, 0.027), limb([-0.09, 0, 0], [-0.15, -0.005, 0], 0.035, 0.018)), [-0.2, -0.09, -0.09], [0.2, 0.15, 0.09], cell), '#f3eee6', 1), more = [body];
  const feather = (len, w) => sheet(3, 6, (u, v) => { const a = u * 2 - 1, k = Math.min(1, v * 5 + 0.35) * (1 - smooth(0.72, 1.02, v) ** 2 * 0.9); return [-v * len, 0.006 * (1 - a * a) - 0.02 * v * v * len * 6, a * w * k]; });
  more.push(coloured(spar([[0.163, 0.092, 0], [0.192, 0.083, 0]], (t) => mix(0.008, 0.002, t), 3, 6), '#7a5a4c')); for (const z of [1, -1]) more.push(coloured(new T.SphereGeometry(0.005, 7, 5).translate(0.148, 0.1, z * 0.0235), '#1a1210'), coloured(spar([[0.0, -0.045, z * 0.022], [0.012, -0.085, z * 0.022]], () => 0.005, 2, 5), '#b0584a'), ...[-0.5, 0, 0.5].map((a) => coloured(spar([[0.012, -0.085, z * 0.022], [0.042, -0.09, z * 0.022 + a * 0.03]], () => 0.0036, 2, 4), '#b0584a')));
  for (let i = -4; i <= 4; i++) more.push(coloured(feather(0.13 - Math.abs(i) * 0.004, 0.013).rotateY(i * 0.105).translate(-0.115, 0.002 - Math.abs(i) * 0.0012, 0), i % 2 ? '#eee8de' : '#e4ddd2'));
  const wing = (z) => { const list = [], put = (t, len, w, y, c) => list.push(coloured(feather(len, w).rotateY((t ** 1.25) * 1.42).translate(0.045 - Math.max(0, t - 0.55) * 0.05 + Math.sin(t * PI) * 0.022, y, t * 0.115), c)); for (let i = 0; i < 19; i++) put(i / 18, mix(0.082, 0.162, (i / 18) ** 0.8), 0.0135, i * 0.0005, i > 11 ? '#d9d2c8' : '#efe9e0'); for (let i = 0; i < 14; i++) put(i / 13, mix(0.05, 0.075, i / 13), 0.013, 0.006 + i * 0.0004, '#f6f1e9'); for (let i = 0; i < 9; i++) put(i / 8, 0.034, 0.014, 0.011, '#fbf7f0'); list.push(coloured(spar([[0.05, 0.006, 0], [0.068, 0.008, 0.05], [0.045, 0.006, 0.115]], (t) => mix(0.013, 0.006, t), 8, 6), '#f6f1e9')); const g = mergeGeometries(list.map((q) => (q.index ? q.toNonIndexed() : q))); if (z < 0) { g.scale(1, 1, -1); const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i += 3) for (const a of [p, n]) { const q = [a.getX(i + 1), a.getY(i + 1), a.getZ(i + 1)]; a.setXYZ(i + 1, a.getX(i + 2), a.getY(i + 2), a.getZ(i + 2)); a.setXYZ(i + 2, ...q); } } return g; };
  const leaf = sheet(4, 10, (u, v) => { const a = u * 2 - 1, w = 0.0105 * Math.sin(Math.min(v * 1.04, 1) * PI) ** 0.75; return [0.03 * v * v, -v * 0.085, a * w + 0.012 * Math.sin(v * 2.2)]; }), stem = spar([[0.188, 0.084, -0.02], [0.19, 0.083, 0.0], [0.193, 0.081, 0.012]], () => 0.0016, 4, 5);
  return { body: mergeGeometries(more.map((q) => (q.index ? q.toNonIndexed() : q))), wings: [wing(1), wing(-1)], leaf: mergeGeometries([coloured(leaf.scale(1.25, 1.15, 1.25).rotateY(1.25).rotateZ(0.35).translate(0.19, 0.084, 0.004), '#7f9a48'), coloured(stem, '#8a8a52')]) };
}
/** A small bird for the distance; the shader beats its wings. */
function farBird() {
  const parts = [new T.SphereGeometry(1, 8, 6).scale(0.17, 0.05, 0.055), new T.SphereGeometry(1, 6, 5).scale(0.05, 0.04, 0.04).translate(0.18, 0.02, 0), new T.ConeGeometry(0.05, 0.17, 4).rotateZ(-PI / 2 + PI).scale(1, 0.25, 1).translate(-0.2, 0, 0)].map((g) => coloured(g, '#ffffff', 1));
  for (const z of [1, -1]) parts.push(coloured(sheet(6, 2, (u, v) => { const c = mix(0.075, 0.02, u ** 2.2); return [0.05 - u * u * 0.06 - v * c * 2, 0, z * (0.03 + u * 0.36)]; }, z > 0), '#ffffff', 1)); return mergeGeometries(parts.map((q) => (q.index ? q.toNonIndexed() : q)));
}

// ---------------------------------------------------------------- inside the ark: a long hall with rooms on both sides of an open middle, three decks high
const BAY = 7.5, BAYS = 16, HALL = 2.62, ROOM = 5.05, WIDE = 10.95, hatch = (x) => x > 9 && x < 41; // no beams cross the middle where the visitor rises from one deck to the next
function hall(M, U) {
  const o = new T.Group(), list = [], dark = [], X = (BAY * BAYS) / 2, bridge = [], T3 = 11.95; const deckAt = (y, z0, z1, x0 = -X, x1 = X) => sheet(1, 1, (u, v) => { const x = mix(x0, x1, u), z = mix(z0, z1, v); return [x, y, z, x / 7, z / 4.5]; });
  const b = new Batch(); b.add(deckAt(DECKS[0], -WIDE, WIDE), M.deck); for (const s of [1, -1]) for (const d of [1, 2]) b.add(deckAt(DECKS[d], s * (HALL - 0.1), s * WIDE), M.deck).add(deckAt(DECKS[d] - 0.12, s * (HALL - 0.1), s * WIDE), M.deck);
  for (const s of [1, -1]) { b.add(sheet(1, 1, (u, v) => { const x = mix(-X, X, u), y = mix(0.4, WALL, v); return [x, y, s * WIDE, x / 9, y / 4.5]; }), M.inner); b.add(sheet(1, 1, (u, v) => { const x = mix(-X, X, u); return [x, mix(RIDGE - 0.1, EAVE + 0.02, v), s * mix(0, WIDE + 0.3, v), v * 2, x / 5]; }), M.deck); b.add(sheet(1, 1, (u, v) => [s * X, mix(0.4, 13.4, v), mix(-WIDE, WIDE, u), u * 2.4, v * 2.9]), M.inner); } b.build(o, { cast: false });
  for (let i = 0; i <= BAYS; i++) {
    const x = -X + i * BAY, mid = x + BAY / 2, last = i === BAYS;
    for (const s of [1, -1]) {
      list.push(stick([x, DECKS[0], s * HALL], [x, T3, s * HALL], 0.34), stick([x, DECKS[0], s * ROOM], [x, T3, s * ROOM], 0.24)); for (const y of [2.6, 6.4, 10.2]) list.push(stick([x, y, s * HALL], [x, y + 1.35, s * (HALL - 1.0)], 0.16, 0.2)); for (const x2 of [x, mid]) dark.push(stick([x2, 0.5, s * (WIDE - 0.1)], [x2, WALL, s * (WIDE - 0.1)], 0.28, 0.24));
      for (const d of [0, 1, 2]) { const y = DECKS[d], top = d < 2 ? DECKS[d + 1] : T3 + 0.1; list.push(stick([x, top - 0.3, s * HALL], [x, top - 0.3, s * WIDE], 0.26, 0.3)); if (last) continue; for (const q of [0.25, 0.5, 0.75]) dark.push(stick([x + q * BAY, top - 0.24, s * HALL], [x + q * BAY, top - 0.24, s * WIDE], 0.16, 0.2));
        for (const h of [0.35, 0.85, 1.35]) list.push(stick([x, y + h, s * ROOM], [x + BAY, y + h, s * ROOM], 0.08, 0.13)); list.push(stick([mid - 0.9, y, s * ROOM], [mid - 0.9, y + 1.45, s * ROOM], 0.12), stick([mid + 0.9, y, s * ROOM], [mid + 0.9, y + 1.45, s * ROOM], 0.12)); for (let h = 0; h < 3; h++) list.push(stick([x, y + 0.27 + h * 0.5, s * ROOM], [x, y + 0.27 + h * 0.5, s * WIDE], 0.07, 0.4));
        list.push(stick([x, top - 0.28, s * HALL], [x + BAY, top - 0.28, s * HALL], 0.24, 0.34)); if (d) { for (const h of [0.5, 1.0]) list.push(stick([x, y + h, s * HALL], [x + BAY, y + h, s * HALL], 0.09, 0.09)); for (const q of [0.33, 0.67]) list.push(stick([x + q * BAY, y, s * HALL], [x + q * BAY, y + 1.0, s * HALL], 0.09)); } }
      if (!last) for (const q of [0, 0.5]) dark.push(stick([x + q * BAY, EAVE - 0.15, s * (WIDE + 0.2)], [x + q * BAY, RIDGE - 0.22, 0], 0.18, 0.22)); }
    for (const [y, d] of [[DECKS[1] - 0.3, 1], [DECKS[2] - 0.3, 2], [T3 - 0.2, 3]]) if (d === 3 || !hatch(x)) list.push(stick([x, y, -HALL], [x, y, HALL], 0.3, 0.34));
    if (i % 5 === 1 && !hatch(x)) for (const d of [1, 2]) bridge.push([x, DECKS[d]]);
  }
  bridge.push([45, DECKS[1]]); for (const [x, y] of bridge) { for (let i = 0; i < 4; i++) list.push(stick([x - 0.66 + i * 0.44, y - 0.02, -HALL], [x - 0.66 + i * 0.44, y - 0.02, HALL], 0.42, 0.09)); for (const q of [-0.9, 0.9]) { if (x === 45 && q < 0) continue; list.push(stick([x + q, y + 1, -HALL], [x + q, y + 1, HALL], 0.08), stick([x + q, y, 0], [x + q, y + 1, 0], 0.08)); } }
  for (const [x, d, s] of [[-34, 0, 1], [-31, 1, -1], [28, 0, -1], [22, 1, 1], [1, 0, 1]]) { const a = [x, DECKS[d], s * 1.5], q = [x + 1.5, DECKS[d + 1] + 0.9, s * (HALL - 0.18)]; for (const e of [-0.32, 0.32]) list.push(stick([a[0] , a[1], a[2] + e], [q[0], q[1], q[2] + e], 0.09, 0.12)); for (let i = 1; i < 13; i++) { const t = i / 13; dark.push(stick([mix(a[0], q[0], t), mix(a[1], q[1], t), mix(a[2], q[2], t) - 0.36], [mix(a[0], q[0], t), mix(a[1], q[1], t), mix(a[2], q[2], t) + 0.36], 0.07, 0.06)); } }
  o.add(timbers(list, M.timber, { cast: false }), timbers(dark, M.dark, { cast: false }));
  for (const s of [1, -1]) { const m = new T.Mesh(sheet(1, 1, (u, v) => [mix(-X, X, u), mix(WALL, EAVE, v), s * (WIDE - 0.02)]), new T.MeshBasicMaterial({ color: new T.Color('#9fb4c4').multiplyScalar(0.9), side: T.DoubleSide })); m.frustumCulled = false; o.add(m); }
  const flame = [], glow = [], bowls = [], cords = []; for (let d = 0; d < 3; d++) for (let k = -7; k <= 7; k++) { const s = (((k + d) % 2) + 2) % 2 < 0.5 ? -1 : 1, x = k * BAY, y = 3.1 + 3.8 * d, z = s * 2.95; flame.push({ p: [x + 0.09, y - 0.02, z], w: 0.1, h: 0.2, seed: (k * 0.37 + d * 0.21 + 9) % 1, wild: 0 }); glow.push({ p: [x + 0.09, y + 0.07, z], size: 1.5, color: '#ff9438', seed: (k * 0.31 + d * 0.17 + 9) % 1 }); bowls.push({ p: [x, y, z] }); for (let q = 0; q < 3; q++) { const a = q * 2.1; cords.push(stick([x + Math.cos(a) * 0.11, y, z + Math.sin(a) * 0.11], [x, y + 0.72, z], 0.012)); } }
  o.add(instances(lathe([[0, -0.09], [0.05, -0.09], [0.12, -0.03], [0.13, 0.01], [0.1, 0.0], [0, -0.02]], 12), M.bronze, bowls, { cast: false, receive: false }), timbers(cords, M.dark, { cast: false }), flames(flame, U.uTime, U.uNoise.value, 0.9), halos(glow, U.uTime, 0.3)); return o;
}
/** The wall with the window, seen from inside. The window is a guess: 1.5 x 1.3 m with a shutter that slides up. */
const WINDOW = { x: 8, y: 9.72, w: 0.78, h: 0.66 };
function windowWall(M) {
  const o = new T.Group(), list = [], dark = [], { x, y, w, h } = WINDOW, z = BEAM - 0.12; for (let i = 0; i < 9; i++) { const a = 8.25 + i * 0.45, inside = a > y - h - 0.05 && a < y + h + 0.05; if (inside) { list.push(stick([x - 7, a, z], [x - w, a, z], 0.12, 0.456), stick([x + w, a, z], [x + 7, a, z], 0.12, 0.456)); } else list.push(stick([x - 7, a, z], [x + 7, a, z], 0.12, 0.456)); }
  for (let i = 0; i < 8; i++) { const a = 8.475 + i * 0.45; for (const [p, q] of a > y - h - 0.05 && a < y + h + 0.05 ? [[-7, -w - 0.02], [w + 0.02, 7]] : [[-7, 7]]) dark.push(stick([x + p, a, z + 0.08], [x + q, a, z + 0.08], 0.05, 0.1)); } // a strip outside over every joint, so that no light comes between the boards
  for (const s of [-1, 1]) dark.push(stick([x + s * (w + 0.09), y - h - 0.2, z - 0.1], [x + s * (w + 0.09), WALL, z - 0.1], 0.2, 0.34)); dark.push(stick([x - w - 0.34, y - h - 0.08, z - 0.14], [x + w + 0.34, y - h - 0.08, z - 0.14], 0.46, 0.14), stick([x - w - 0.3, y + h + 0.1, z - 0.08], [x + w + 0.3, y + h + 0.1, z - 0.08], 0.32, 0.2)); for (let i = 0; i < 3; i++) list.push(stick([x - w - 0.02, y + h + 0.36 + i * 0.4, z - 0.17], [x + w + 0.02, y + h + 0.36 + i * 0.4, z - 0.17], 0.07, 0.4));
  for (const q of [-5.6, -2.8, 2.8, 5.6]) dark.push(stick([x + q, 8.1, z - 0.2], [x + q, WALL, z - 0.2], 0.3, 0.26)); for (const q of [-5.6, -2.8, 0, 2.8, 5.6]) dark.push(stick([x + q, 12.0, z], [x + q, 12.7, z - 6], 0.22, 0.26)); dark.push(stick([x - 7, WALL - 0.05, z - 0.16], [x + 7, WALL - 0.05, z - 0.16], 0.36, 0.26));
  const b = new Batch(); b.add(sheet(1, 1, (u, v) => { const p = mix(x - 8, x + 8, u), q = mix(z, z - 8, v); return [p, DECKS[2], q, p / 7, q / 4.5]; }), M.deck).add(sheet(1, 1, (u, v) => { const p = mix(x - 8, x + 8, u); return [p, mix(12.45, 13.2, v), mix(z + 0.4, z - 8, v), v * 2, p / 5]; }), M.deck); for (const s of [-1, 1]) b.add(sheet(1, 1, (u, v) => [x + s * 7, mix(8, 13.2, v), mix(z, z - 8, u), u * 2, v]), M.black); b.build(o, { cast: true }); o.add(timbers(list, M.frameWood), timbers(dark, M.frameWood)); return o;
}

/** What shows when the covering is off: beams, posts and the rooms of the third deck, with pieces of the covering stacked. */
function openTop(M) {
  const o = new T.Group(), list = [], b = new Batch(), y = DECKS[2]; b.add(sheet(1, 1, (u, v) => { const x = mix(-59.5, 59.5, u), z = mix(-10.9, 10.9, v); return [x, y, z, x / 7, z / 4.5]; }), M.deck); b.build(o, { cast: false });
  for (let i = -16; i <= 16; i++) { const x = i * BAY / 2; for (const s of [1, -1]) list.push(stick([x, EAVE - 0.1, s * (BEAM + 0.3)], [x, RIDGE - 0.16, 0], 0.18, 0.22)); if (i % 2) continue; list.push(stick([x, WALL - 0.1, -BEAM], [x, WALL - 0.1, BEAM], 0.28, 0.32));
    for (const s of [1, -1]) { list.push(stick([x, y, s * HALL], [x, RIDGE - 0.4, s * HALL], 0.3), stick([x, y, s * ROOM], [x, WALL, s * ROOM], 0.22)); for (let h = 0; h < 4; h++) list.push(stick([x, y + 0.25 + h * 0.5, s * ROOM], [x, y + 0.25 + h * 0.5, s * WIDE], 0.08, 0.47)); if (x < 60) for (const h of [0.4, 0.9, 1.4]) list.push(stick([x, y + h, s * ROOM], [x + BAY, y + h, s * ROOM], 0.08, 0.13)); } }
  list.push(stick([-62, RIDGE - 0.12, 0], [62, RIDGE - 0.12, 0], 0.3, 0.26), stick([-28, y + 2.7, 9.3], [-22, y + 2.7, 9.3], 1.6, 0.1)); for (const q of [-27, -23]) list.push(stick([q, y, 9.3], [q, y + 2.65, 9.3], 0.24)); for (let i = 0; i < 9; i++) list.push(stick([38 + (i % 3) * 0.4, RIDGE + 0.12 + i * 0.13, -4 + (i % 2) * 0.3], [44 + (i % 3) * 0.4, RIDGE + 0.12 + i * 0.13, -4 + (i % 2) * 0.3], 3.6, 0.1)); o.add(timbers(list, M.timber)); return o;
}

// ---------------------------------------------------------------- the year of the flood as one long relief, 120 units from left to right, with an ark at each of the nine stops
const RX = (i) => -52 + i * 13, through = (list, x) => { let i = 1; while (i < list.length - 1 && x > list[i][0]) i++; const [a, b] = [list[i - 1], list[i]]; return mix(a[1], b[1], smooth(0, 1, (x - a[0]) / (b[0] - a[0]))); };
const flood = (x) => through([[-29, 0], [-21, 2.3], [-13, 5.6], [-3, 12.4], [4, 12.5], [13, 7.7], [26, 4.6], [36, 0.6], [42, 0]], x);
const lane = (x) => through([[-60, 2.2], [-2, 2.2], [12, 8.2], [60, 8.2]], x);
const relief = (x, z) => { const m = smooth(1.8, 6.5, Math.abs(z)), right = smooth(-14, 10, x), r = ridged(x * 0.085 + 2, z * 0.085 + 7, 5), g = lane(x), edge = smooth(8, 15, z); return g + m * (mix(1.4 * (rough(x * 0.12 + 5, z * 0.12, 4) - 0.35), 10.4 * (r - 0.52) * mix(0.75, 1, smooth(-20, -4, x)), Math.max(right, smooth(-24, -4, x) * 0.8))) - edge * right * 4.4 - edge * 0.5; };
function floodYear(own, U, fine) {
  const o = new T.Group(), DEEP = 15, W = 60, low = -4, nx = fine ? 260 : 180, nz = fine ? 62 : 44, lit = (extra = '') => ({ uniforms: { uNoise: U.uNoise, uTime: U.uTime }, vertexShader: 'attribute vec3 color; varying vec3 vC, vN, vP; void main(){ vC = color; vec4 p = vec4(position, 1.); vec3 n = normal;\n#ifdef USE_INSTANCING\n p = instanceMatrix * p; n = mat3(instanceMatrix) * n;\n#endif\n vN = normalize(mat3(modelMatrix) * n); vP = (modelMatrix * p).xyz; gl_Position = projectionMatrix * modelViewMatrix * p; }', fragmentShader: `varying vec3 vC, vN, vP; uniform sampler2D uNoise; uniform float uTime; void main(){ vec3 n = normalize(vN), c = vC; float k = 1.; ${extra} float l = clamp(dot(n, normalize(vec3(-.55, .72, .42))), 0., 1.), s = .5 + .5 * n.y; c *= (vec3(.30, .34, .44) * s + vec3(1.28, 1.12, .90) * l) * k; gl_FragColor = vec4(c, 1.); ${OUT} }` });
  const paint = (g, f) => { const p = g.attributes.position, n = g.attributes.normal, col = new Float32Array(p.count * 3), c = new T.Color(); for (let i = 0; i < p.count; i++) { f(c, p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i)); col.set([c.r, c.g, c.b], i * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); return g; }, C = (h) => new T.Color(h);
  const soil = C('#8a6f48'), green = C('#6f7c40'), dry = C('#c0a06c'), rock = C('#94877a'), pale = C('#cfc7bc'), mud = C('#5d5644'), top = paint(sheet(nx, nz, (u, v) => { const x = mix(-W, W, u), z = mix(-DEEP, DEEP, v); return [x, relief(x, z), z]; }), (c, x, y, z, a, ny) => { const k = rough(x * 0.35, z * 0.35, 3); c.copy(dry).lerp(green, smooth(0.36, 0.6, k)).lerp(rock, smooth(0.86, 0.66, ny)).lerp(pale, smooth(9.6, 12, y) * 0.8); if (x > -24 && x < 40) c.lerp(mud, 0.35 * smooth(-0.3, 1.2, flood(x) + 0.8 - y)); });
  const land = new T.ShaderMaterial(lit('float g = texture2D(uNoise, vP.xz * .11).r, e = texture2D(uNoise, vP.xz * .43).g; c *= .62 + .5 * g + .3 * e;')); const add = (g, m) => { const q = new T.Mesh(g, m); q.frustumCulled = false; o.add(q); return q; }; add(top, land);
  // the cut front, the ends and the wooden stand
  const back = add(new T.SphereGeometry(900, 24, 16), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; void main(){ float d = length(vP - normalize(vec3(0., -.63, -.78))); gl_FragColor = vec4(mix(vec3(.10, .135, .165), vec3(.014, .021, .030), smoothstep(.0, .62, d)), 1.); ${OUT} }` })); back.renderOrder = -10;
  const cut = (f) => paint(sheet(nx, 8, f), (c, x, y) => c.copy(C('#6a5038')).lerp(C('#3d2d22'), smooth(2, -4, y)).lerp(C('#8a6a48'), 0.35 * smooth(0.48, 0.6, rough(x * 0.05, y * 0.9 + 0.12 * x, 3)))); add(cut((u, v) => { const x = mix(-W, W, u); return [x, mix(relief(x, DEEP), low, v), DEEP]; }), land); add(cut((u, v) => { const x = mix(W, -W, u); return [x, mix(relief(x, -DEEP), low, v), -DEEP]; }), land); for (const s of [1, -1]) add(cut((u, v) => { const z = s * mix(DEEP, -DEEP, u); return [s * W, mix(relief(s * W, z), low, v), z]; }), land);
  const solid = new T.ShaderMaterial(lit()), box = (w, h, d, x, y, z, c) => coloured(new T.BoxGeometry(w, h, d).translate(x, y, z), c), stand = [box(W * 2 + 5, 1.6, DEEP * 2 + 5, 0, low - 0.75, 0, '#4a2f20'), box(W * 2 + 6.2, 0.7, DEEP * 2 + 6.2, 0, low - 1.8, 0, '#35211a')];
  // the water: a top that rises and falls, and the front face of the cut
  const wm = (front) => new T.ShaderMaterial({ transparent: true, depthWrite: !front, side: T.DoubleSide, uniforms: { uNoise: U.uNoise, uTime: U.uTime, uHigh: { value: 0 } }, vertexShader: 'varying vec3 vP; varying vec2 vU; void main(){ vP = position; vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; varying vec2 vU; uniform sampler2D uNoise; uniform float uTime; void main(){ float dep = vU.x; if (dep < .0) discard; ${front ? 'float a = texture2D(uNoise, vP.xy * vec2(.03, .1) + uTime * .003).r; vec3 c = mix(vec3(.035, .16, .20), vec3(.010, .045, .075), clamp(vU.y, 0., 1.)) * (.8 + .5 * a); float line = 1. - smoothstep(.0, .16, vU.y * dep); c += vec3(.42, .52, .50) * line; gl_FragColor = vec4(c, .93);' : 'vec2 q = vP.xz * vec2(.012, .03); float w1 = texture2D(uNoise, q + uTime * .003).r, w2 = texture2D(uNoise, q * 2.3 + w1 * .05 - uTime * .005).g, rd = 1. - abs(2. * w2 - 1.); vec3 c = mix(vec3(.055, .20, .22), vec3(.012, .062, .10), smoothstep(0., 5., dep)) * (.75 + .5 * w1) + vec3(.10, .14, .15) * rd * rd * rd; c += vec3(.45, .52, .48) * (1. - smoothstep(.0, .35, dep + (w2 - .5) * .35)); gl_FragColor = vec4(c, mix(.62, .94, smoothstep(.0, 3.2, dep)));'} ${OUT} }` });
  const face = add(sheet(nx, 6, (u, v) => { const x = mix(-W, W, u), l = flood(x), g = relief(x, DEEP); return [x, mix(l, Math.min(g, l), v), DEEP + 0.03, l - g, v]; }), wm(true)), surface = add(sheet(nx, nz, (u, v) => { const x = mix(-W, W, u), z = mix(-DEEP, DEEP, v), l = flood(x); return [x, l, z, l - relief(x, z), v]; }), wm(false)); surface.renderOrder = 2; face.renderOrder = 3;
  // the ark, small, at every stop
  const list = [], marks = [], hull = (raw) => { const g = new T.ExtrudeGeometry((() => { const s = new T.Shape(), a = 4.5, b = 0.95, r = 0.62; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; })(), { depth: 1.35, bevelEnabled: false, curveSegments: 4 }).rotateX(-PI / 2); return coloured(g, raw ? '#c08a50' : '#5a3a26'); }, roof = () => { const g = new T.BoxGeometry(9.3, 0.34, 2.2).translate(0, 1.52, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > 1.55) p.setXYZ(i, p.getX(i) * 0.86, p.getY(i), 0); g.computeVertexNormals(); return coloured(g, '#a27a50'); };
  for (let i = 0; i < 9; i++) { const x = RX(i), w = flood(x), g = lane(x), y = Math.max(g, w > g ? w - 0.5 : g), at = matrix({ p: [x, y, 0], r: [i === 3 ? 0.05 : 0, [0.1, -0.05, 0, 0.12, -0.1, 0.16, 0.16, 0.16, 0.16][i], i === 4 ? 0.03 : 0] }), put = (q) => list.push((q.index ? q.toNonIndexed() : q).applyMatrix4(at)); put(hull(i === 0)); if (i) { put(roof()); put(box(9.02, 0.1, 1.92, 0, 1.36, 0, i >= 2 && i < 7 ? '#ffce7a' : '#241812')); } else { for (let q = 0; q < 8; q++) for (const s of [1, -1]) put(box(0.12, 1.2, 0.12, 0.4 + q * 0.52, 1.5, s * 0.82, '#d9a868')); for (let q = 0; q < 6; q++) put(box(0.08, 2.4, 0.08, -4 + q * 1.5, 1.2, 1.45, '#d9b98a')); put(box(8, 0.08, 0.5, -0.2, 1.4, 1.35, '#d9b98a')); }
    if (i === 1 || i === 7) { const d = i === 1 ? 1 : -1; put(box(0.62, 0.62, 0.06, -1.3, 0.42, 0.96, '#120c09')); for (let q = 0; q < 12; q++) for (const s of [0, 0.5]) put(box(0.34, 0.26, 0.16, -1.3 - q * 0.62 - s * 0.1, 0.18, 1.5 + q * 0.34 * d * d + s, ['#e8dcc6', '#7a5638', '#c08c58', '#8d8784'][(q * 5) % 4])); }
    marks.push(V(x, y + 0.8, 0)); if (i === 3) for (let q = 0; q < 70; q++) { const r = [hash(q, 1), hash(q, 2), hash(q, 3)]; list.push(box(0.035, 1.5, 0.035, 0, 0, 0, '#c6dbe2').applyMatrix4(matrix({ p: [x - 7 + r[0] * 13, 9 + r[1] * 7, -9 + r[2] * 18], r: [0, 0, 0.16] }))); }
    if (i === 6) { const w2 = [coloured(sheet(4, 1, (u, v) => [-0.25 + v * 0.5 * (1 - u * 0.6), Math.sin(u * 1.4) * 0.5, u * 1.1]), '#ffffff'), coloured(sheet(4, 1, (u, v) => [-0.25 + v * 0.5 * (1 - u * 0.6), Math.sin(u * 1.4) * 0.5, -u * 1.1], true), '#ffffff'), coloured(new T.SphereGeometry(1, 8, 6).scale(0.62, 0.22, 0.2), '#ffffff')]; w2.forEach((q) => list.push((q.index ? q.toNonIndexed() : q).applyMatrix4(matrix({ p: [x - 3, y + 4.4, 1], r: [0, 0.4, 0.2], s: 1.1 })))); }
    if (i === 8) { ['#d8533f', '#e8934a', '#ecd06a', '#7fb061', '#4f8fc0', '#7b62a8'].forEach((c, q) => list.push(coloured(new T.TorusGeometry(5.6 - q * 0.26, 0.135, 6, 40, PI), c, 0).applyMatrix4(matrix({ p: [x + 0.5, y - 0.4, -4.2] })))); list.push(box(1, 0.8, 1, x - 2.5, y + 0.4, 4, '#b8aea0')); } }
  // five dated verses on the stand
  const plate = canvasTexture(1280, 160, (g, w, h) => { g.fillStyle = '#2a1a12'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe2a8'; g.font = '600 104px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; ['7:11', '8:4', '8:5', '8:13', '8:14'].forEach((t, i) => g.fillText(t, 128 + i * 256, h / 2 + 6)); }, own), dates = [-20, 9.2, 16.8, 34.5, 43.5], signs = new T.Group();
  // wide: the dates stand along the front edge. Upright phone: along the far edge, because there the names of the stops lie over the front
  const thread = new T.MeshBasicMaterial({ color: '#ffd98c' }), front = new T.Group(), rear = new T.Group(), plates = []; signs.add(front, rear);
  dates.forEach((x, i) => {
    const g = new T.PlaneGeometry(6, 3.75), uv = g.attributes.uv; for (let q = 0; q < 4; q++) uv.setX(q, (uv.getX(q) + i) / 5); const m = new T.MeshBasicMaterial({ map: plate }), a = new T.Mesh(g, m), b = new T.Mesh(g, m); plates.push(a, b);
    const y = Math.max(flood(x), relief(x, DEEP)), far = Math.max(flood(x), relief(x, -DEEP)) + 0.5; a.position.set(x, low + 1.6, DEEP + 3.4); b.position.set(x, far + 0.5, -DEEP - 6);
    const ta = new T.Mesh(new T.BoxGeometry(0.14, y - low + 0.5, 0.14), thread), tb = new T.Mesh(new T.BoxGeometry(0.14, 0.14, 4), thread); ta.position.set(x, (y + low + 0.5) / 2, DEEP + 0.16); tb.position.set(x, far, -DEEP - 1); front.add(a, ta); rear.add(b, tb);
  });
  add(mergeGeometries([...stand, ...list].map((q) => (q.index ? q.toNonIndexed() : q))), solid); o.add(signs); o.userData.marks = marks; o.userData.turn = (q, tall) => { front.visible = !tall; rear.visible = tall; for (const m of plates) m.quaternion.copy(q); }; return o;
}

// ---------------------------------------------------------------- particles
/** Rain as thin streaks in a box that travels with the camera. */
function rainfall(count, box, U, { long = 0.9, wide = 1, gain = 1 } = {}) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), seed = [], r = random(5); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  for (let i = 0; i < count * 3; i++) seed.push(r.next()); g.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(seed), 3)); g.instanceCount = count;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: U.uTime, uRain: U.uRain, uRainCol: U.uRainCol, uBlow: U.uBlow, uPx: U.uPx, uBox: { value: V(...box) } },
    vertexShader: /* glsl */ `attribute vec3 aSeed; uniform float uTime; uniform float uPx; uniform vec3 uBlow, uBox; varying float vA; varying vec2 vUv;
      void main(){ vec3 p = mod(aSeed * uBox + uBlow * uTime * (.85 + .3 * aSeed.y) - cameraPosition, uBox) - uBox * .5; vUv = uv; vec4 c = viewMatrix * vec4(p + cameraPosition, 1.); vec3 d = normalize((viewMatrix * vec4(uBlow, 0.)).xyz); vec2 s = vec2(-d.y, d.x) / max(length(d.xy), .2);
        float z = -c.z; vA = ${gain.toFixed(2)} * smoothstep(uBox.z * .06, uBox.z * .18, z) * (1. - smoothstep(uBox.z * .3, uBox.z * .5, length(p))); float w = (.005 + z * .0010) * ${wide.toFixed(2)}, wide = max(w, 1.5 * z / uPx); vA *= w / wide; c.xyz += d * position.y * ${long.toFixed(2)}; c.xy += s * position.x * wide; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `${EDGE} varying float vA; varying vec2 vUv; uniform float uRain; uniform vec3 uRainCol; void main(){ float e = EDGE((1. - abs(vUv.x * 2. - 1.)) * smoothstep(0., .4, vUv.y) * (1. - smoothstep(.6, 1., vUv.y))); gl_FragColor = vec4(uRainCol, vA * e * uRain); ${OUT} }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 12; return o;
}
/** Water that runs off the edge of the roof: one thin quad for each thread. */
function eaveWater(count, U) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), pos = [], dat = [], r = random(15); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); const total = OUTLINE.at(-1).s;
  for (let i = 0; i < count; i++) { const s = r.next() * total; let k = 1; while (OUTLINE[k].s < s) k++; const a = OUTLINE[k - 1], b = OUTLINE[k], t = (s - a.s) / (b.s - a.s); pos.push(mix(a.x, b.x, t) + a.nx * 0.85, EAVE - 0.3, mix(a.z, b.z, t) + a.nz * 0.85); dat.push(r.next(), r.range(0.6, 1.5), r.range(0.4, 1)); }
  g.setAttribute('aPos', new T.InstancedBufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aDat', new T.InstancedBufferAttribute(new Float32Array(dat), 3)); g.instanceCount = count;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: U.uTime, uSprayCol: U.uSprayCol }, vertexShader: 'attribute vec3 aPos, aDat; uniform float uTime; varying vec2 vUv; varying float vA; void main(){ vUv = uv; float t = fract(uTime * .62 * aDat.z + aDat.x); vec3 p = aPos; p.y -= 11. * t * t + position.y * -1. * (.5 + 1.6 * t) * aDat.y; vec4 c = modelViewMatrix * vec4(p, 1.); float z = -c.z; c.x += position.x * (.035 + z * .0011); vA = smoothstep(0., .08, t) * (1. - t) * smoothstep(4., 10., z); gl_Position = projectionMatrix * c; }',
    fragmentShader: `${EDGE} varying vec2 vUv; varying float vA; uniform vec3 uSprayCol; void main(){ float e = EDGE((1. - abs(vUv.x * 2. - 1.)) * smoothstep(0., .35, vUv.y) * (1. - smoothstep(.65, 1., vUv.y))); gl_FragColor = vec4(uSprayCol, e * vA * .55); ${OUT} }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
const DROPS = { // soft uneven balls of spray, never a hard disc
  fragmentShader: /* glsl */ `${EDGE} uniform sampler2D uNoise; uniform vec3 uSprayCol; varying float vA, vS; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float d = EDGE(clamp(1. - dot(q, q), 0., 1.)), n = texture2D(uNoise, gl_PointCoord * .22 + vS).r; float a = d * d * smoothstep(.40, .62, n + d * .10 - .03) * vA; if (a < .004) discard; gl_FragColor = vec4(uSprayCol * (.8 + .5 * n), a); ${OUT} }`,
};
/** Water that bursts up and falls again and again. list: {p, v, n, size, phase, period, wide, gain}. */
function splashes(list, U, rnd) {
  const pos = [], vel = [], dat = []; for (const e of list) for (let i = 0; i < e.n; i++) { const w = e.wide ?? 0.4, veil = i % 4 === 0; pos.push(e.p[0] + rnd.range(-w, w), e.p[1], e.p[2] + rnd.range(-w, w)); const k = rnd.range(0.45, 1.1) * (veil ? 0.8 : 1); vel.push(e.v[0] * k + rnd.range(-1, 1) * w, e.v[1] * k, e.v[2] * k + rnd.range(-1, 1) * w); dat.push((e.phase ?? 0) + rnd.range(0, e.steady ? 1 : 0.09), e.period ?? 5, (e.size ?? 0.5) * (veil ? rnd.range(2.6, 5) : rnd.range(0.12, 0.45)), (e.gain ?? 1) * (veil ? 0.22 : 1.1)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aVel', new T.Float32BufferAttribute(vel, 3)); g.setAttribute('aDat', new T.Float32BufferAttribute(dat, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uSea: U.uSea, uPx: U.uPx, uNoise: U.uNoise, uSprayCol: U.uSprayCol, uBlow: U.uBlow, uLevel: U.uLevel },
    vertexShader: /* glsl */ `attribute vec3 aVel; attribute vec4 aDat; uniform float uSea, uPx, uLevel; uniform vec3 uBlow; varying float vA, vS;
      void main(){ float t = fract(uSea / aDat.y + aDat.x) * aDat.y, l = clamp(t / 1.9, 0., 1.); vec3 p = position + aVel * t + vec3(uBlow.x, 0., uBlow.z) * .12 * t * t; p.y += uLevel - 4.4 * t * t; vec4 c = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * c; float z = max(-c.z, .1);
        gl_PointSize = clamp(aDat.z * (.5 + 2.2 * l) * uPx / z, 1., 80.); vS = fract(aDat.x * 7. + aDat.z * 3.); vA = smoothstep(0., .06, l) * (1. - l) * aDat.w * smoothstep(1.5, 5., z); if (l >= 1.) gl_Position = vec4(2., 2., 2., 1.); }`, ...DROPS });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
/** A spring under the water: it pushes the surface up into a low dome, and the water runs off it in rings. list: [x, z, radius]. */
function boils(list, U) {
  const disc = sheet(36, 12, (u, v) => { const a = u * 2 * PI, r = v ** 1.2; return [Math.sin(a) * r, 0, Math.cos(a) * r]; }), o = new T.InstancedMesh(disc, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, uniforms: U,
    vertexShader: 'uniform float uLevel, uSea; varying vec2 vU, vP; varying vec3 vW; varying float vRim; void main(){ vRim = 1. - uv.y * uv.y; vU = position.xz; float k = instanceMatrix[3].x * .7, d2 = dot(vU, vU), d = sqrt(d2), R = instanceMatrix[0].x; vec4 w = instanceMatrix * vec4(position, 1.); w.y += uLevel + (R * .15 * (.8 + .2 * sin(uSea * 1.7 + k)) * exp(-d2 * 9.) + R * .018 * sin(d * 15. - uSea * 4.2 + k) * exp(-d * 2.2)) * (1. - d2) + .12; vP = w.xz; vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${EDGE} varying vec2 vU, vP; varying vec3 vW; varying float vRim; uniform sampler2D uFoam; uniform vec3 uFoamCol, uDeep, uScat; uniform float uSea; ${SKY}
      void main(){ float d = length(vU), a = EDGE(1. - smoothstep(.35, .98, d)) * vRim; vec2 o = vU / max(d, .02); vec3 v = normalize(vW - cameraPosition), n = normalize(cross(dFdx(vW), dFdy(vW))); if (n.y < 0.) n = -n; vec4 f = texture2D(uFoam, vP * .11 - o * uSea * .11), h = texture2D(uFoam, vP * .27 - o * uSea * .21); n = normalize(n + vec3(f.g - .5, 0., h.g - .5) * .5);
        float fres = .03 + .7 * pow(clamp(1. - dot(n, -v), 0., 1.), 4.), up = exp(-d * d * 7.); vec3 c = mix(uDeep * 1.4 + uScat * (.35 + .8 * up), skyBase(normalize(reflect(v, n) * vec3(1., .9, 1.) + vec3(0., .1, 0.))), fres); float foam = clamp(smoothstep(.5, 1.25, max(f.r, h.r * .9) + up * .5 + .02 * sin(d * 15. - uSea * 4.2)) * .7, 0., 1.); c = mix(c, uFoamCol * (.75 + .3 * n.y), foam); gl_FragColor = vec4(c, clamp(a, 0., 1.)); ${OUT} }` }), list.length);
  list.forEach(([x, z, r], i) => o.setMatrixAt(i, matrix({ p: [x, 0, z], s: [r, 1, r] }))); o.frustumCulled = false; o.renderOrder = 1; return o;
}

// ---------------------------------------------------------------- the nine stops: weather, water, camera
const hex = (h, k = 1) => new T.Color(h).toArray().map((v) => v * k);
const BASE = {
  cloud: [0.4, 0.12, 0.09, 0.0016], glow: [0, 0, 0], shoal: hex('#4e6a66'), rain: 0, rainCol: hex('#c4d2da'), blow: [6, -15, 1], wet: 0, lamp: [0, 0, 0], lampPos: [0, -50, 0], level: -90, wind: 0.15, len: 1, rip: 1, foam: 1, wake: 0.6, spray: [0.6, 0.65, 0.68], env: 1, expo: 1,
  deep: hex('#0b2a35'), scat: hex('#2a6a70', 0.7), foamCol: hex('#dfe6e4'), amp: 0.2, chop: 0.6, fillI: 0.5, band: 0, bandCol: hex('#ffa040', 2.2), lamps: 0, lampK: hex('#ffb878', 19), mist: 0, bow: 0, built: 99, pitch: 99, roof: [0, 0], tilt: 0,
};
const MOODS = {
  // first light on the plain; the ark is half built and there are small fires beside it
  open: { ...BASE, sun: [-0.62, 0.13, 0.74], zen: hex('#1f3358'), mid: hex('#6a6f92'), hor: hex('#eaa47c', 0.95), glow: hex('#ffb070', 0.8), cloudA: hex('#f2b496', 0.95), cloudB: hex('#4a4a6e'), cloud: [0.46, 0.16, 0.085, 0.0014], light: hex('#ffbe86'), lightI: 3.6, fill: hex('#7f93c4'), fillI: 0.55, far: 620, mist: 0.75, built: 6, pitch: -46, lamp: hex('#ff8a34', 40), lampPos: [-78, 1.6, 30], env: 0.8 },
  // a clear morning
  building: { ...BASE, sun: [-0.58, 0.5, 0.64], zen: hex('#2f74b8'), mid: hex('#86b8d8'), hor: hex('#e6e2cf', 0.92), glow: hex('#ffdca0', 0.4), cloudA: hex('#ffffff', 1.12), cloudB: hex('#b8c0cc'), cloud: [0.36, 0.12, 0.11, 0.0016], light: hex('#ffe2b4'), lightI: 4.3, fill: hex('#a9c6e2'), fillI: 0.55, far: 900, built: 10, pitch: -47, expo: 0.9, lamp: hex('#ff8a34', 10), lampPos: [-52, 1.3, 26] },
  // the light goes yellow under a dark front
  door: { ...BASE, sun: [0.42, 0.3, 0.86], zen: hex('#4a5866'), mid: hex('#6a7882'), hor: hex('#cfc49a', 0.9), glow: hex('#e8cf8a', 0.4), cloudA: hex('#98a0a2', 0.9), cloudB: hex('#3f4954'), cloud: [0.74, 0.18, 0.085, 0.004], light: hex('#ffdc9c'), lightI: 3.4, fill: hex('#8ea0ac'), fillI: 0.7, far: 460, lamp: hex('#ff9a48', 34), lampPos: [-20, 4.3, 7.4], band: 0.35, env: 0.75 },
  // inside: lamps, and a little daylight under the eaves
  decks: { ...BASE, sun: [0.2, 0.9, 0.3], zen: hex('#0c0a09'), mid: hex('#0c0a09'), hor: hex('#0b0806'), cloud: [0, 0.1, 0.1, 0], cloudA: hex('#0c0a09'), cloudB: hex('#0c0a09'), light: hex('#8fa6b8'), lightI: 0, fill: hex('#8c8a94'), fillI: 0.3, far: 130, lamps: 1, expo: 1.2, env: 0.1 },
  // slate green, heavy rain
  rain: { ...BASE, sun: [-0.5, 0.36, 0.7], zen: hex('#56667a'), mid: hex('#64768a'), hor: hex('#8494a2', 0.85), glow: hex('#a9b8c4', 0.2), cloudA: hex('#8a98a7', 0.9), cloudB: hex('#566474'), cloud: [0.98, 0.34, 0.1, 0.011], deep: hex('#0c1c28'), scat: hex('#3b5c6c', 0.55), shoal: hex('#3f4c54', 0.8), foamCol: hex('#ccd7de', 0.85), light: hex('#c2d0e2'), lightI: 1.35, fill: hex('#869bb4'), fillI: 1.0, far: 185, amp: 0.6, chop: 0.8, foam: 0.75, wake: 1, rain: 1, rainCol: hex('#cfdbe4', 0.85), blow: [5, -17, 2], wet: 1, spray: hex('#d3dfe6', 0.8), flash: 1, flashDir: [0.5, 0.42, -0.75], level: 5.35, wind: 0.5, band: 1, lamp: hex('#ffd2a0', 1), expo: 0.98, env: 0.8 },
  // a small ark, silver water, wind
  waters: { ...BASE, env: 0.3, sun: [0.3, 0.2, -0.9], zen: hex('#3f566e'), mid: hex('#8a9cab'), hor: hex('#e2ddcc', 0.95), glow: hex('#fff0cc', 0.75), cloudA: hex('#eef0ec', 1.05), cloudB: hex('#6d7f92'), cloud: [0.6, 0.2, 0.075, 0.004], deep: hex('#10303f'), scat: hex('#46767e', 0.55), foamCol: hex('#e8ecea', 0.95), light: hex('#fff0d2'), lightI: 2.8, fill: hex('#a4b6c6'), fillI: 0.3, far: 5200, amp: 2.0, chop: 0.8, len: 1.5, foam: 1, wake: 1.2, rip: 0.8, wet: 0.7, level: 0, wind: -0.5, expo: 0.98 },
  // a cold clear morning among the tops
  ararat: { ...BASE, sun: [0.72, 0.3, 0.46], zen: hex('#3b6aa8'), mid: hex('#9dbcd6'), hor: hex('#f3cfb4', 0.95), glow: hex('#ffc89a', 0.6), cloudA: hex('#fff2e6', 1.1), cloudB: hex('#a9b0c4'), cloud: [0.34, 0.16, 0.08, 0.001], deep: hex('#0f3a50'), scat: hex('#3a8a94', 0.7), shoal: hex('#6d8a7a', 0.9), foamCol: hex('#f0ece2', 0.9), light: hex('#ffd9ae'), lightI: 4.0, fill: hex('#9fb8dc'), fillI: 0.55, far: 2300, amp: 0.3, chop: 0.5, foam: 0.6, rip: 0.6, wake: 0.4, level: -2.4, wet: 0.35, mist: 0.3, tilt: 1, expo: 0.95, wind: 1.2 },
  // sunset in the window
  dove: { ...BASE, sun: [0.02, 0.1, 0.99], zen: hex('#31406e'), mid: hex('#b06a78'), hor: hex('#ffa45c', 1.05), glow: hex('#ffc070', 1.1), cloudA: hex('#ffb07c', 1.1), cloudB: hex('#6a4668'), cloud: [0.5, 0.16, 0.09, 0.0012], deep: hex('#2a3350'), scat: hex('#8a6a78', 0.6), shoal: hex('#8a6a5a', 0.8), foamCol: hex('#f0c8a8', 0.8), light: hex('#ffb066'), lightI: 5.2, fill: hex('#8a90b0'), fillI: 0.6, far: 1500, amp: 0.25, chop: 0.5, foam: 0.3, rip: 0.55, level: -34, mist: 0.35, env: 0.35, wind: 1.4 },
  // a dry spring morning; the ark is open
  ground: { ...BASE, sun: [-0.5, 0.44, 0.62], zen: hex('#3579bd'), mid: hex('#8fc2dc'), hor: hex('#f0ead0', 0.92), glow: hex('#ffe6b0', 0.4), cloudA: hex('#ffffff', 1.15), cloudB: hex('#c4ccd6'), cloud: [0.4, 0.13, 0.1, 0.0016], light: hex('#ffe8bc'), lightI: 4.3, fill: hex('#a6c8dc'), fillI: 0.6, far: 2600, mist: 0.04, roof: [-60, 34], tilt: 1, expo: 0.84 },
  // low sun behind the visitor, a wet land and a dark cloud before him
  rainbow: { ...BASE, sun: [-0.74, 0.25, 0.63], zen: hex('#303a4a'), mid: hex('#4a5868'), hor: hex('#a29a94', 0.8), glow: hex('#ffd9a0', 0.4), cloudA: hex('#5f6b7a', 0.85), cloudB: hex('#2f3946'), cloud: [0.8, 0.24, 0.08, 0.0022], light: hex('#ffcf92'), lightI: 4.4, fill: hex('#8fa3bc'), fillI: 0.65, far: 1100, wet: 1, mist: 0.2, bow: 1, roof: [-60, 34], tilt: 1, lamp: hex('#ff7a2a', 24), lampPos: [-118, 2.6, 50], env: 0.9 },
};
const OPEN = { pos: [-108, 3.4, 56], look: [-20, 11, 4], fit: [60, 46], place: 'plain', phase: 4 };
const ALTAR = [-118, 50];
const STOPS = [
  { pos: [-84, 1.75, 27], look: [-47, 6.6, 11], fit: [25.5, 18], place: 'plain', sh: [-44, 14, 46] },
  { pos: [-43, 6.6, 42], look: [-11.5, 3.2, 16], fit: [20.5, 14.5], place: 'plain', sh: [-10, 22, 38] },
  { pos: [-29.4, 6.75, -0.25], look: [-5, 6.0, 0], fit: [15, 14.5], place: 'plain', sh: [0, 0, 30] },
  { pos: [-98, 10.5, 40], look: [-26, 11.5, 4], fit: [47, 31], place: 'plain', sh: [-30, 8, 75], phase: 2 },
  { pos: [-300, 140, 930], look: [30, -4, -40], fit: [440, 400], place: null, sh: [0, 0, 80], phase: 12 },
  { pos: [-150, 46, 196], look: [16, 16, -30], fit: [122, 96], place: 'tops', sh: [0, 0, 90] },
  { pos: [8.35, 10.75, 8.75], look: [7.9, 10.5, 11], fit: [1.0, 0.86], tall: [0.92, 0.8], place: 'tops', sh: [8, 11, 7], max: 1.05 },
  { pos: [-64, 18.5, 55], look: [-9, 5, 23], fit: [31, 25], place: 'heights', sh: [-10, 28, 46] },
  { pos: [ALTAR[0] - 9.4, 2.5, ALTAR[1] + 8.4], look: [ALTAR[0] + 2, 4.4, ALTAR[1] - 1.7], fit: [15.2, 11.5], place: 'heights', sh: [ALTAR[0], ALTAR[1], 24], max: 1.05 },
];
// from the door the visitor goes on foot: up the ramp, in at the door and up to the second deck. The other stops lie days apart, so there the picture is cut
const WALK = { from: 1, time: 9, swap: 0.58, via: [[-29, 3.9, 29], [-21, 3.4, 19], [-20, 3.2, 12], [-20.2, 3.1, 6], [-21.6, 3.3, 2.2], [-24.6, 5.0, 0.3]] };

// ---------------------------------------------------------------- the scene
export async function mountNoah(canvas, options = {}) {
  const { reducedMotion = false, onReady, onArrive, onQuality, onError } = options;
  const auto = !['high', 'low'].includes(options.quality), own = new Owner();
  let tier = auto ? guessQuality() : options.quality, dead = false, paused = false, raf = 0;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: tier === 'low', powerPreference: 'high-performance' }); } catch (e) { onError?.(e); throw e; }
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false;

  const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.2, 42000), clock = { value: 0 }, fine = tier === 'high';
  await breathe(); const baker = new Baker(renderer, own), noise = baker.texture(512, 'void main(){ gl_FragColor = vec4(fbm(vUv, 5., 6), fbm(vUv + .3, 9., 5), cells(vUv, 9.).x, 1.); }'), tex = seaTextures(baker, fine ? 1024 : 512);
  const waves = new Waves(), u = (value) => ({ value }), col = () => u(V(0, 0, 0)), flat = own.add(new T.DataTexture(new Uint16Array([T.DataUtils.toHalfFloat(-60)]), 1, 1, T.RedFormat, T.HalfFloatType)); flat.needsUpdate = true;
  const U = {
    uTime: clock, uNoise: u(noise), uRipple: u(tex.ripple), uFoam: u(tex.foam), uGround: u(flat), uW: u(waves.w), uSea: u(0), uAmp: u(0), uChop: u(0), uPlace: u(new T.Vector4(0, 0, 1400, 0)), uPlaceOn: u(0), uLevel: u(0), uOrg: u(new T.Vector2()), uWindDir: u(new T.Vector2(1, 0)), uArkInv: u(new T.Matrix4()), uArkOn: u(1),
    uZen: col(), uMid: col(), uHor: col(), uGlow: col(), uSun: u(V(0, 1, 0)), uCloudA: col(), uCloudB: col(), uCloud: u(new T.Vector4()), uFlash: u(new T.Vector4(0, 1, 0, 0)), uDeep: col(), uScat: col(), uShoal: col(), uFoamCol: col(), uSunCol: col(), uLampPos: col(), uLampCol: col(),
    uFar: u(500), uFoamK: u(1), uRip: u(1), uWake: u(1), uWet: u(0), uRain: u(0), uRainCol: col(), uBlow: col(), uSprayCol: col(), uPx: u(400), uBand: u(0), uBandCol: col(), uLamps: u(0), uLampK: col(), uMist: u(0), uBow: u(0), uBuilt: u(99), uPitch: u(99), uDoor: u(0), uRoof: u(new T.Vector2()), uStep: u(0),
  };
  const M = await makeMaterials(baker, tier, own, U), world = new T.Group(), ark = new T.Group(); scene.add(world); world.add(ark);

  // sky
  const domeMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; ${SKY} ${CLOUDS} void main(){ gl_FragColor = vec4(min(skyFull(normalize(vP)), vec3(12.)), 1.); ${OUT} }` });
  const dome = new T.Mesh(new T.SphereGeometry(2000, 40, 24), domeMat); dome.frustumCulled = false; dome.renderOrder = -10; world.add(dome);
  const envScene = new T.Scene(), envDome = new T.Mesh(new T.SphereGeometry(20, 32, 20), domeMat); envScene.add(envDome); const pmrem = own.add(new T.PMREMGenerator(renderer)); let envRt = null;
  const refreshEnv = () => { const old = envRt; envRt = pmrem.fromScene(envScene, 0.03, 0.1, 60); scene.environment = envRt.texture; old?.dispose(); };

  const water = seaMesh(U, fine); world.add(water);
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.07; sun.shadow.autoUpdate = false; world.add(sun, sun.target);
  const fill = new T.HemisphereLight(0xffffff, 0x221a14, 1), lamp = new T.PointLight(0xffffff, 0, 60, 1.8); world.add(fill, lamp);

  // ---- parts, built when a stop first needs them. A stop names the parts it shows
  const part = {}, makers = {}, movers = {}, group = (name, make, parent = world) => { makers[name] = () => { const g = new T.Group(); g.name = name; g.visible = false; part[name] = g; parent.add(g); make(g); g.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); return g; }; }, need = (name) => part[name] ?? makers[name]();
  const shapes = {}, once = (key, make) => (shapes[key] ??= own.add(make())), plain = PLACES.plain.f, high = PLACES.heights.f, eight = (list) => list.map(([pose, x, z, to, o = {}], i) => ({ pose, x, z, r: -Math.atan2(to[1] - z, to[0] - x), who: EIGHT[i], ...o }));
  /** People of one stop. y defaults to the ground. */
  function crowd(g, list, f, cell = fine ? 0.06 : 0.07) {
    const by = {}; for (const p of list) (by[`${p.pose}:${p.who[0]}`] ??= []).push(p);
    for (const [k, all] of Object.entries(by)) { const [pose, kind] = k.split(':'); g.add(instances(once(`p:${k}:${cell}`, () => person(pose, kind, cell)), M.folk, all.map((p) => ({ p: [p.x, p.y ?? f(p.x, p.z), p.z], r: [0, p.r, 0], s: p.s ?? (p.who[0] === 'woman' ? 0.95 : 1.02), c: p.who[1] })))); }
  }
  /** Animals of one stop. path: they walk along it in pairs without end. */
  function herd(g, list, f, stop) {
    const by = {}; for (const a of list) (by[[a.sp, a.male ?? true, a.pose ?? 'stand', a.coarse ?? 1].join(':')] ??= []).push(a);
    for (const [k, all] of Object.entries(by)) {
      const [sp, male, pose, coarse] = k.split(':'), geo = once(`a:${k}`, () => (sp === 'crane' ? crane() : sp === 'tortoise' ? tortoise() : beast(sp, { male: male === 'true', pose, coarse: +coarse }))).clone(), step = new Float32Array(all.length * 2);
      all.forEach((a, i) => { step[i * 2] = a.phase ?? i * 2.3; step[i * 2 + 1] = a.walk ?? 0; }); geo.setAttribute('aStep', new T.InstancedBufferAttribute(step, 2));
      const m = instances(geo, M.beast, all.map((a, i) => ({ p: [a.x ?? 0, a.y ?? (a.x === undefined ? 0 : f(a.x, a.z)), a.z ?? 0], r: [0, a.r ?? 0, 0], s: a.s ?? 1, c: a.c ?? COATS[sp][(i * 7 + (male === 'true' ? 0 : 1)) % COATS[sp].length] })), { cast: all[0].cast ?? true }); g.add(m);
      all.forEach((a, i) => { if (a.path) (movers[stop] ??= []).push({ m, i, a }); });
    }
  }
  /** A path with the ground under it, measured in metres. */
  function road(points, f) { const c = new T.CatmullRomCurve3(points.map((p) => V(p[0], 0, p[1])), false, 'centripetal'), n = 220, pts = c.getSpacedPoints(n), len = c.getLength(); return { len, at(s, out) { const t = clamp(s / len) * n, i = Math.min(Math.floor(t), n - 1), a = pts[i], b = pts[i + 1], k = t - i; out.x = mix(a.x, b.x, k); out.z = mix(a.z, b.z, k); const l = Math.hypot(b.x - a.x, b.z - a.z) || 1; out.dx = (b.x - a.x) / l; out.dz = (b.z - a.z) / l; out.y = f(out.x, out.z); return out; } }; }
  const spot = {};
  function walkers(stop, t) {
    for (const { m, i, a } of movers[stop] ?? []) {
      const { road: r, from, side, dir } = a.path, L = r.len + 8, s = (((from + t * 0.42 * dir) % L) + L) % L; r.at(Math.min(s, r.len), spot); const x = spot.x - spot.dz * side, z = spot.z + spot.dx * side;
      m.setMatrixAt(i, matrix({ p: [x, spot.y, z], r: [0, -Math.atan2(spot.dz * dir, spot.dx * dir), 0], s: (a.s ?? 1) * Math.max(smooth(L, L - 4, s), 0.001) })); m.instanceMatrix.needsUpdate = true;
    }
  }
  const ramp = (f, foot = 8) => (x, z) => { const t = (z - BEAM - 0.2) / foot; return Math.abs(x - DOOR.x) < 2.4 && t < 1 ? mix(REST + DOOR.y0 + 0.08, f(DOOR.x, BEAM + foot), clamp(t)) : f(x, z); };

  // the ark
  group('hull', (g) => g.add(arkShell(M), arkTrim(M, false), lightBand(U)), ark); group('rawHull', (g) => { g.add(arkShell(M), skeleton(M)); }, ark); group('roof', (g) => g.add(arkRoof(M)), ark);
  group('doorOpen', (g) => g.add(doorRoom(M), doorLeaf(M, true)), ark); group('doorShut', (g) => g.add(doorLeaf(M, false)), ark); const inside = new T.Group(); inside.rotation.y = PI; inside.position.x = 15; ark.add(inside); /* the hall is written looking toward -x and turned round, so that a visitor who comes in at the door looks down its length */ group('decks', (g) => g.add(hall(M, U)), inside); group('topOpen', (g) => g.add(openTop(M)), ark);

  // the plain while the ark is built
  group('blocks', (g) => { const list = []; for (let x = -58; x <= 58; x += 6.1) for (const z of [-8, 0, 8]) list.push(stick([x, -0.45, z - 1], [x, -0.45, z + 1], 1.1, 0.5), stick([x - 0.9, -0.1, z], [x + 0.9, -0.1, z], 0.5, 0.24)); g.add(timbers(list, M.dark)); }, ark);
  group('yard', (g) => {
    const f = plain, pole = [], plank = [], r = random(21), bark = [], b = new Batch();
    for (let x = -30; x <= 62; x += 3.75) { for (const z of [13.2, 15.4]) pole.push(stick([x, f(x, z) - 0.3, z], [x + r.range(-0.12, 0.12), 13.6 + r.range(-0.4, 0.8), z + r.range(-0.1, 0.1)], 0.17)); for (const y of [4.1, 7.7, 11.2]) { pole.push(stick([x, y - 0.16, 12], [x, y - 0.16, 15.9], 0.13)); if (x < 60) { pole.push(stick([x - 0.3, y - 0.05, 15.4], [x + 4.05, y - 0.05, 15.4], 0.12), stick([x - 0.3, y + 0.95, 15.4], [x + 4.05, y + 0.95, 15.4], 0.09)); for (let q = 0; q < 5; q++) plank.push(stick([x - 0.15, y, 13 + q * 0.5], [x + 3.9, y + r.range(-0.02, 0.02), 13 + q * 0.5], 0.44, 0.07)); } } if (Math.round((x + 30) / 3.75) % 3 === 0 && x < 54) pole.push(stick([x, 0.3, 15.55], [x + 7.5, 7.7, 15.55], 0.12), stick([x + 7.5, 4.1, 15.6], [x, 11.2, 15.6], 0.12)); }
    const ladder = (a, q) => { for (const e of [-0.28, 0.28]) pole.push(stick([a[0] + e, a[1], a[2]], [q[0] + e, q[1], q[2]], 0.085)); const n = Math.round(Math.hypot(q[1] - a[1], q[2] - a[2]) / 0.36); for (let i = 1; i < n; i++) { const t = i / n; pole.push(stick([mix(a[0], q[0], t) - 0.32, mix(a[1], q[1], t), mix(a[2], q[2], t)], [mix(a[0], q[0], t) + 0.32, mix(a[1], q[1], t), mix(a[2], q[2], t)], 0.055)); } }; ladder([-28.4, 0, 17.6], [-28.4, 5, 15.8]); ladder([-20, 4.1, 14.8], [-20, 8.6, 13.7]); ladder([5, 0, 17.8], [5, 5, 15.8]); ladder([12, 7.7, 14.8], [12, 12.2, 13.7]);
    // stacks of squared timber, trunks, trestles with a beam on them
    const pile = (x, z, turn, n, l, w) => { const m = matrix({ p: [x, f(x, z), z], r: [0, turn, 0] }); for (let h = 0; h < n; h++) for (let i = 0; i < 6; i++) plank.push(m.clone().multiply(stick([-l / 2 + r.range(-0.2, 0.2), 0.2 + h * w * 1.04, (i - 2.5) * w * 1.1], [l / 2 + r.range(-0.2, 0.2), 0.2 + h * w * 1.04, (i - 2.5) * w * 1.1], w, w * 0.94))); }; pile(-60, 31, 0.35, 4, 7, 0.34); pile(-20, 33, -0.12, 5, 9, 0.36); pile(14, 35, 0.2, 4, 8, 0.36); pile(-74, 42, 0.9, 3, 6, 0.3);
    for (let i = 0; i < 15; i++) { const row = i < 7 ? 0 : i < 12 ? 1 : 2, k = i - [0, 7, 12][row], x = -38, z = 40 + (k - 3 + row * 0.5) * 0.78, y = f(x, z) + 0.38 + row * 0.66; bark.push(stick([x - 5 + r.range(-0.5, 0.5), y, z], [x + 5 + r.range(-0.5, 0.5), y, z], 0.74)); }
    for (const [x, z, t] of [[-55.5, 21.5, 0.25], [-38, 24.5, -0.2]]) { const m = matrix({ p: [x, f(x, z), z], r: [0, t, 0] }); for (const q of [-1.7, 1.7]) for (const s of [1, -1]) plank.push(m.clone().multiply(stick([q, 0, s * 0.42], [q, 0.86, s * 0.1], 0.11))); plank.push(m.clone().multiply(stick([-3.2, 1.0, 0], [3.2, 1.0, 0], 0.34, 0.3))); }
    g.add(timbers(pole, M.log, { shape: POLE }), timbers(plank, M.timber), timbers(bark, M.bark, { shape: POLE }));
    const stumps = [], chips = []; for (let i = 0; i < 70; i++) { const a = r.range(0, 6.28), d = r.range(1.1, 2.6), x = Math.cos(a) * d * 90, z = Math.sin(a) * d * 46; if (Math.abs(z) < 48 && Math.abs(x) < 95) continue; stumps.push(stick([x, f(x, z) - 0.2, z], [x, f(x, z) + r.range(0.3, 0.7), z], r.range(0.6, 1.2))); } g.add(timbers(stumps, M.log, { shape: POLE })); for (let i = 0; i < 420; i++) { const x = r.range(-80, 0), z = 14 + Math.abs(r.range(-1, 1)) * 24; chips.push({ p: [x, f(x, z) + 0.02, z], r: [r.range(-0.3, 0.3), r.range(0, 6), r.range(-0.3, 0.3)], s: [r.range(0.08, 0.3), 0.02, r.range(0.04, 0.09)] }); } g.add(instances(BOX.clone(), M.timber, chips, { cast: false }));
    // a pot of pitch over a fire, buckets, rope
    const [px, pz] = [-52, 26], py = f(px, pz); b.add(lathe([[0, 0], [0.3, 0.03], [0.46, 0.22], [0.47, 0.42], [0.36, 0.6], [0.42, 0.66], [0.38, 0.66], [0.32, 0.52], [0, 0.5]], 18), M.black, { p: [px, py + 0.52, pz] }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.4; b.add(rope([px + Math.cos(a) * 0.95, py, pz + Math.sin(a) * 0.95], [px, py + 2.0, pz], 0.035), M.wood); b.add(rope([px + Math.cos(a) * 0.4, py + 1.15, pz + Math.sin(a) * 0.4], [px, py + 1.95, pz], 0.012), M.rope); } for (let i = 0; i < 9; i++) b.add(new T.CylinderGeometry(0.045, 0.06, 1.0, 6), M.bark, { p: [px + Math.cos(i * 0.7) * 0.26, py + 0.16, pz + Math.sin(i * 0.7) * 0.26], r: [Math.sin(i * 0.7) * -1.2, 0, Math.cos(i * 0.7) * 1.2] });
    for (const [x, z] of [[-60.6, 15], [-50.6, 25], [-51.4, 24.4], [-45, 17]]) b.add(lathe([[0, 0], [0.17, 0], [0.21, 0.36], [0.18, 0.36], [0.16, 0.26], [0, 0.26]], 12), M.tar, { p: [x, f(x, z), z] }); for (let i = 0; i < 5; i++) b.add(new T.TorusGeometry(0.36 - i * 0.02, 0.04, 5, 18), M.rope, { p: [-48.4, f(-48, 20) + 0.05 + i * 0.07, 20], r: [PI / 2, 0, i] }); b.build(g);
    g.add(flames(steps(0, 5, 5).map((i) => ({ p: [px + Math.cos(i * 1.1) * 0.2, py + 0.1, pz + Math.sin(i * 1.1) * 0.2], w: 0.4, h: r.range(0.4, 0.65), seed: r.next(), wild: 1 })), clock, noise, 0.4), plumes([{ p: [px, py + 1.1, pz], w: 7, h: 12, seed: 0.6 }], clock, noise, { color: '#8c8c8c', night: { value: 0 }, from: 0.06, to: 0.3, lean: 0.3, alpha: 0.3 }));
  });
  group('builders', (g) => crowd(g, eight([['touch', -61.5, 14.4, [-61, 11], { r: 1.35 }], ['carry', -57, 20, [-52, 24]], ['hammer', -42.5, 12.95, [-42.4, 11]], ['hammer', -9, 13.8, [-9, 11], { y: 4.15 }], ['haul', -32.6, 26, [-38, 25]], ['kneel', -50.9, 26.4, [-52, 26]], ['carry', -34, 19.5, [-28, 17.6]], ['stand', -47.6, 22.6, [-52, 26]]]), plain));
  const early = eight([['stand', -82, 33.4, [-40, 8]], ['stand', -80.7, 34.2, [-40, 8]], ['sit', -77, 28.6, [-78, 30]], ['carry', -60, 18, [-50, 14]], ['kneel', -79.4, 30.8, [-78, 30]], ['walk', -56, 22, [-70, 24]], ['sit', -76.6, 31, [-78, 30]], ['stand', -44, 17, [-44, 11]]]);
  group('openPeople', (g) => { crowd(g, early, plain); const y = plain(-78, 30); g.add(flames(steps(0, 6, 6).map((i) => ({ p: [-78 + Math.cos(i) * 0.24, y + 0.05, 30 + Math.sin(i) * 0.24], w: 0.55, h: 0.75 + hash(i, 3) * 0.5, seed: hash(i, 7), wild: 1 })), clock, noise, 0.42), halos([{ p: [-78, y + 0.7, 30], size: 5, color: '#ff7a24', seed: 0.4 }], clock, 0.2), plumes([{ p: [-78, y + 0.8, 30], w: 9, h: 16, seed: 0.3 }], clock, noise, { color: '#a89a98', night: { value: 0 }, from: 0.05, to: 0.3, lean: 0.4, alpha: 0.35 })); });
  const wood = (seed, n, ok, f, sizes) => { const r = random(seed), list = []; let guard = 0; while (list.length < n && guard++ < n * 30) { const [x, z] = ok(r), y = f(x, z), h = r.range(...sizes); if (y > 60 || list.some((t) => Math.hypot(t.p[0] - x, t.p[2] - z) < 4)) continue; list.push({ p: [x, y, z], h, w: h * r.range(0.24, 0.4), c: r.pick(['#8fa05c', '#7c8f50', '#a3a868', '#6f8048', '#94985a']) }); } return list; };
  group('grove', (g) => g.add(trees(M, wood(31, fine ? 130 : 80, (r) => { const a = r.range(0, 6.28), d = r.range(1.15, 3.4); return [Math.cos(a) * d * 105 + 10, Math.sin(a) * d * 72]; }, plain, [6, 12]).filter((t) => !(t.p[0] < -60 && t.p[2] > 0 && t.p[2] < 95) && !(t.p[2] > 0 && t.p[2] < 60 && t.p[0] < 40)), random(8))));
  group('drowning', (g) => { const r = random(9), list = [[-60, 27, 17], [-64, 62, 19], [-22, 31, 18], [-10, 42, 17], [-88, 14, 18], [22, 33, 17.5], [40, 46, 19], [-96, -14, 18], [70, 30, 18]]; while (list.length < (fine ? 44 : 30)) { const x = r.range(-120, 260), z = r.range(-190, 190); if (Math.abs(z) > 48 + (x < -30 ? 30 : 0)) list.push([x, z, r.range(15, 20)]); } g.add(trees(M, list.map(([x, z, h], i) => ({ p: [x, plain(x, z), z], h, w: h * r.range(0.22, 0.32), c: ['#6f7d66', '#7c8868', '#5f6e5a'][i % 3], bare: true })), r)); });
  const turf = (seed, n, cx, cz, rx, rz, f, tones, ok = () => true) => { const r = random(seed), list = []; for (let i = 0; i < n; i++) { const a = r.range(0, 6.28), d = Math.sqrt(r.next()), x = cx + Math.cos(a) * d * rx, z = cz + Math.sin(a) * d * rz; if (!ok(x, z) || rough(x * 0.13, z * 0.13, 3) < 0.4) continue; const s = r.range(0.6, 1.4); list.push({ p: [x, f(x, z) - 0.02, z], r: [0, r.range(0, 6), 0], s: [s, s * r.range(0.7, 1.2), s], c: r.pick(tones) }); } return tufts(M, list); };
  const DRY = ['#b8a45e', '#9c9450', '#c2ac6c', '#8a8a48'], FRESH = ['#7f9a44', '#8fa84e', '#6c8a3e', '#a4b25e'];
  group('grassYard', (g) => g.add(turf(41, fine ? 1900 : 1000, -70, 34, 34, 26, plain, DRY, (x, z) => z > 17.5 || x < -72)));
  group('grassDoor', (g) => g.add(turf(42, fine ? 1700 : 1000, -26, 34, 26, 20, plain, DRY, (x, z) => z > 13 && Math.hypot(x + 20, z - 16) > 5)));

  // the door: a plain ramp, and the animals two by two
  const rampPart = (g, f) => { const list = [], z0 = BEAM + 0.15, z1 = BEAM + 8.1, y0 = REST + DOOR.y0, y1 = f(DOOR.x, z1) + 0.02; for (let i = 0; i < 9; i++) list.push(stick([DOOR.x - 2 + i * 0.5, y0, z0], [DOOR.x - 2 + i * 0.5, y1, z1], 0.47, 0.12)); for (let i = 1; i < 14; i++) { const t = i / 14; list.push(stick([DOOR.x - 2.2, mix(y0, y1, t) + 0.09, mix(z0, z1, t)], [DOOR.x + 2.2, mix(y0, y1, t) + 0.09, mix(z0, z1, t)], 0.09, 0.06)); } for (const s of [-1.9, 1.9]) { list.push(stick([DOOR.x + s, y0 - 0.2, z0], [DOOR.x + s, y1 - 0.14, z1], 0.24, 0.26)); for (const t of [0.12, 0.45]) list.push(stick([DOOR.x + s, -0.2, mix(z0, z1, t)], [DOOR.x + s, mix(y0, y1, t) - 0.2, mix(z0, z1, t)], 0.22)); } g.add(timbers(list, M.timber)); };
  group('rampPlain', (g) => rampPart(g, plain)); group('rampHigh', (g) => rampPart(g, high));
  // clean kinds come in seven pairs (7:2), the others in one
  const ORDER = [['donkey', 1, 2.7], ['sheep', 7, 1.75], ['elephant', 1, 4.9], ['goat', 7, 1.75], ['lion', 1, 3], ['ox', 7, 2.9], ['camel', 1, 3.7], ['gazelle', 7, 1.7], ['bear', 1, 2.9], ['deer', 7, 2.3], ['wolf', 1, 2], ['hare', 1, 1.2], ['crane', 1, 1.6], ['tortoise', 1, 1.2]], GAP = { elephant: 1.05, ox: 0.85, camel: 0.85, hare: 0.4, tortoise: 0.4, sheep: 0.55, goat: 0.55 };
  const procession = (path, dir, order = ORDER, start = 0) => { const list = []; let s = start; order.forEach(([sp, n, l], k) => { s += l / 2; for (let i = 0; i < n; i++) { for (const q of [-1, 1]) list.push({ sp, male: q > 0, coarse: s > 26 ? 1.95 : 1.45, cast: s < 26, phase: (k * 3 + i * 2.1 + q) % 6.28, walk: { tortoise: 0.2, hare: 0.2, crane: 0, elephant: 0.24 }[sp] ?? 0.36, s: q > 0 ? 1.03 : 0.95, path: { road: path, from: s + q * 0.18 + 0.12 * Math.sin(i * 5 + k), side: q * (GAP[sp] ?? 0.7) + 0.12 * Math.sin(i * 3.1 + k), dir } }); s += l; } s += 0.4; }); return list; };
  group('procession', (g) => { const f = ramp(plain), path = road([[-20, 9.6], [-20, 15], [-19.4, 21], [-13, 26], [-3, 28], [9, 27], [24, 30], [44, 40], [70, 58], [96, 88]], f); herd(g, procession(path, -1), f, 'door'); });
  group('doorPeople', (g) => crowd(g, eight([['stand', -23.4, 19.2, [-16, 25]], ['stand', -24.6, 18.4, [-16, 25]], ['point', -16.2, 19.6, [-13, 27]], ['carry', -30.5, 23.4, [-24, 20]], ['walk', -4, 36.6, [-12, 30]], ['stand', -25.8, 20.2, [-16, 26]], ['carry', -32, 24.6, [-24, 20]], ['talk', -27, 18.8, [-24.6, 18.4]]]), plain));
  const flock = (g, list, stop) => { const m = instances(farBird(), M.wing, list.map(() => ({})), { cast: false, receive: false }); list.forEach((b, i) => m.setColorAt(i, new T.Color(b.c))); g.add(m); (movers[`fly:${stop}`] ??= []).push({ m, list }); };
  function fly(stop, t) { for (const { m, list } of movers[`fly:${stop}`] ?? []) { list.forEach((b, i) => { const a = b.a + t * b.v, x = b.x + Math.cos(a) * b.r, z = b.z + Math.sin(a) * b.r * 0.6, y = b.y + Math.sin(t * 0.5 + i) * 0.8, turn = -Math.atan2(Math.cos(a) * 0.6 * Math.sign(b.v), -Math.sin(a) * Math.sign(b.v)); m.setMatrixAt(i, matrix({ p: [x, y, z], r: [0.25 * Math.sign(b.v), turn, 0.05 * Math.sin(t * 0.8 + i * 2)], s: b.s })); }); m.instanceMatrix.needsUpdate = true; } }
  group('doorBirds', (g) => flock(g, steps(0, 6, 6).flatMap((i) => [0, 1].map((q) => ({ x: -14, z: 6, y: 17 + i * 1.3, r: 16 + i * 5, a: i * 0.9 + q * 0.09, v: 0.16 - i * 0.008, s: 1.7 + (i % 3) * 0.5, c: ['#f0ece4', '#4a4a50', '#a88a68'][i % 3] }))), 'door'));

  // inside
  group('stores', (g) => {
    const r = random(51), sacks = [], jars = [], hay = [], heap = (x, y, z, nx, nz, layers, turn = 0) => { for (let l = 0; l < layers; l++) for (let i = 0; i < nx - l; i++) for (let j = 0; j < nz; j++) { const a = (i - (nx - l - 1) / 2) * 0.92, c = (j - (nz - 1) / 2) * 0.62; sacks.push({ p: [x + a * Math.cos(turn) + c * Math.sin(turn), y + l * 0.4, z - a * Math.sin(turn) + c * Math.cos(turn)], r: [r.range(-0.1, 0.1), turn + (r.next() > 0.5 ? PI : 0) + r.range(-0.2, 0.2), r.range(-0.08, 0.08)], s: r.range(0.92, 1.08), c: r.pick(['#ffffff', '#e6d9c2', '#cdbb9d']) }); } };
    const [y0, y1, y2] = DECKS; heap(37, y1, -3.9, 3, 2, 3, 0.1); heap(24, y1, 3.9, 3, 2, 3, 0); heap(31, y0, 3.8, 4, 2, 3, 0); heap(6, y0, -3.8, 4, 2, 2, 0); heap(12, y1, -3.9, 3, 2, 2, 0); heap(30, y2, -3.9, 3, 2, 2, 0.1); heap(-14, y1, 3.9, 4, 2, 2, 0);
    for (const [x, y, z, n] of [[34.4, y1, 4.2, 10], [30.6, y1, -4.1, 8], [20, y0, -4.0, 9], [18, y1, -4.2, 8], [24, y2, 4.0, 8], [0, y1, 4.1, 9]]) for (let i = 0; i < n; i++) jars.push({ p: [x + (i % 4) * 0.52 + r.range(-0.04, 0.04), y, z + Math.floor(i / 4) * 0.5 - 0.3], r: [0, r.range(0, 6), 0], s: r.range(0.95, 1.2), c: r.pick(['#ffffff', '#e8cfc0', '#d8b8a0']) });
    for (const [x, y, z] of [[26, y0, 8.2], [11, y1, 8.2], [33.6, y2, 8.2], [3.6, y0, -8.2], [33.8, y1, -8.6], [-11, y1, -8]]) for (let i = 0; i < 6; i++) hay.push({ p: [x + r.range(-1.8, 1.8), y + 0.3, z + r.range(-1.4, 1.4)], r: [r.range(-0.3, 0.3), r.range(0, 6), 0], s: [r.range(0.9, 1.5), r.range(0.5, 0.95), r.range(0.9, 1.5)] });
    g.add(instances(once('sack', sackShape), M.sack, sacks, { cast: false }), instances(once('jar', jarShape), M.clay, jars, { cast: false }), instances(once('hay', () => stoneShape(9)), M.hay, hay, { cast: false }));
  }, inside);
  group('roomAnimals', (g) => {
    const r = random(77), list = [], rooms = [['elephant', 'ox', 'camel', 'bear', 'ox', 'lion', 'donkey', 'camel'], ['sheep', 'deer', 'goat', 'ox', 'gazelle', 'sheep', 'donkey', 'wolf', 'goat'], ['goat', 'crane', 'sheep', 'gazelle', 'hare', 'crane', 'wolf']], big = ['elephant', 'ox', 'camel', 'lion', 'bear', 'donkey', 'deer'];
    for (let k = 5; k >= (fine ? -3 : -1); k--) for (const d of [0, 1, 2]) for (const s of [1, -1]) { if ((k === 4 && d === 1 && s < 0) || (k === 1 && d === 1 && s > 0)) continue; const x = k * BAY, set = rooms[d], sp = set[((5 - k) * 2 + (s > 0 ? 0 : 1) + d * 3) % set.length], count = big.includes(sp) || d === 2 ? 2 : 3; for (let i = 0; i < count; i++) { const lie = !['elephant', 'crane', 'hare', 'bear', 'wolf', 'gazelle'].includes(sp) && r.next() < 0.38 && !(k > 3 && d === 1); list.push({ sp, male: i % 2 === 0, pose: lie ? 'lie' : 'stand', coarse: x > 21 ? 1.2 : 1.95, x: x + (i - (count - 1) / 2) * (sp === 'elephant' ? 3 : 2.3) + r.range(-0.2, 0.2), y: DECKS[d], z: s * (sp === 'elephant' ? 7.6 : r.range(6.5, 7.6)), r: s * PI / 2 + r.range(-0.6, 0.6) + (r.next() < 0.3 ? 0.9 : 0), s: r.range(0.94, 1.05), cast: false }); } }
    herd(g, list, () => 0, 'decks');
  }, inside);
  group('household', (g) => { const [y0, y1, y2] = DECKS; crowd(g, eight([['talk', 35.6, 3.2, [31, 3.6], { y: y1 }], ['sit', 32.4, 3.6, [35, 3.2], { y: y1 }], ['carry', 26.4, -3.3, [40, -3.3], { y: y1 }], ['haul', 27, 1.4, [36, 1.4], { y: y0 }], ['walk', 15, -1.2, [30, -1], { y: y0 }], ['carry', 22.4, 0.9, [30, 0.5], { y: y0 }], ['stand', 28.6, 3.3, [20, -2], { y: y2 }], ['stand', 20.4, -3.2, [28, 0], { y: y2 }]]), () => 0, fine ? 0.045 : 0.058); }, inside);
  group('hallDust', (g) => g.add(motes(fine ? 260 : 120, [-10, 1, -2.4, 42, 12, 2.4], clock, random(61), { size: 0.02, color: 0xffc07a, speed: 0.7, light: [30, 6, 0], reach: 700 })), inside);

  // water from below and from above
  const SPRINGS = [[-74, 30, 6], [-42, 36, 8], [-88, 2, 5.5], [-6, 50, 9], [34, 62, 11], [-120, -30, 9], [84, 64, 12]];
  group('springs', (g) => { g.add(boils(SPRINGS, U), splashes(SPRINGS.map(([x, z, r], i) => ({ p: [x, -0.2, z], v: [0.3, 5.4 + (r - 6) * 0.7, 0.2], n: fine ? 460 : 220, size: 0.24, phase: i * 0.13, period: 1.7 + (i % 3) * 0.12, wide: r * 0.1, gain: 0.55, steady: true })), U, random(71))); });
  group('eaves', (g) => g.add(eaveWater(fine ? 1500 : 800, U)), ark);

  // the mountains
  const rocks = (seed, n, f, place) => { const r = random(seed), list = []; for (let i = 0; i < n; i++) { const [x, z] = place(r), s = r.range(0.3, 1.4) * (r.next() < 0.12 ? 2.2 : 1); if (Math.abs(x) < 71 && Math.abs(z) < 14.5) continue; list.push({ p: [x, f(x, z) + s * 0.12, z], r: [r.range(-0.2, 0.2), r.range(0, 6), r.range(-0.2, 0.2)], s, c: r.pick(['#ffffff', '#dcd4c8', '#c4b8a8']) }); } return instances(once('stone', () => stoneShape(5)), M.stone, list); };
  group('restStones', (g) => g.add(rocks(81, 64, high, (r) => { const a = r.range(0, 6.28), k = r.range(1.02, 1.5); return [Math.cos(a) * 78 * k, Math.sin(a) * 24 * k]; })));
  group('window', (g) => g.add(windowWall(M), ...perch(fine).map((q) => instances(q, M.folk, [{ p: [0, 0, 0], c: EIGHT[0][1] }]))), ark);
  const doves = {}; group('dove', (g) => { const d = doveParts(fine ? 0.0062 : 0.0085), at = new T.Group(); at.add(...[d.body, ...d.wings, d.leaf].map((q) => { const m = new T.Mesh(q, M.plume); m.castShadow = m.receiveShadow = true; return m; })); doves.at = at; doves.wings = at.children.slice(1, 3); g.add(at); }, ark);
  group('raven', (g) => flock(g, [{ x: 10, z: 95, y: 14.5, r: 24, a: 0.6, v: 0.16, s: 2.4, c: '#101014' }], 'dove'));
  group('grassHigh', (g) => g.add(turf(43, fine ? 1500 : 1000, -10, 48, 130, 42, high, FRESH, (x, z) => z > 13)));
  group('grove2', (g) => g.add(trees(M, wood(33, fine ? 36 : 26, (r) => [r.range(-150, 170), r.range(26, 120)], high, [2.2, 4.2]).filter((t) => t.p[1] > -40 && Math.hypot(t.p[0] - ALTAR[0], t.p[2] - ALTAR[1]) > 34), random(10))));
  group('leaving', (g) => { const f = ramp(high), out = [[[-20, 9.6], [-20, 16], [-22, 26], [-34, 40], [-58, 58], [-92, 72]], [[-20, 9.6], [-20, 17], [-17, 28], [-12, 44], [-6, 64], [-4, 92]], [[-20, 9.6], [-20, 17], [-10, 26], [10, 33], [44, 40], [84, 52]]].map((p) => road(p, f)), split = [[['ox', 7, 2.9], ['lion', 1, 3], ['sheep', 7, 1.75], ['wolf', 1, 2.2]], [['elephant', 1, 5], ['deer', 7, 2.4], ['goat', 7, 1.8], ['bear', 1, 3]], [['camel', 1, 3.8], ['gazelle', 7, 1.8], ['donkey', 1, 2.8]]]; herd(g, out.flatMap((path, i) => procession(path, 1, split[i], 10 + i * 9).map((a) => ({ ...a, coarse: 2.3, cast: true }))), f, 'ground'); });
  group('leavingPeople', (g) => crowd(g, eight([['stand', -25, 9.3, [-20, 40], { y: REST + DECKS[2] + 2.75 }], ['walk', -20.8, 21.5, [-22, 40]], ['walk', -27, 27, [-34, 40]], ['stand', -15.6, 22, [-20, 30]], ['walk', -14.6, 33, [-8, 50]], ['walk', -19.4, 22.6, [-20, 40]], ['stand', -25.6, 25.4, [-20, 14]], ['walk', -13.6, 34, [-8, 50]]]), high));
  group('groundBirds', (g) => flock(g, steps(0, 9, 9).flatMap((i) => [0, 1].map((q) => ({ x: -24 + i * 5, z: 30, y: 20 + i * 1.6, r: 14 + i * 6, a: i * 1.3 + q * 0.12, v: 0.2 - i * 0.01, s: 2.2 + (i % 3) * 0.6, c: ['#f4f0e8', '#54545a', '#b89a74'][i % 3] }))), 'ground'));
  group('altar', (g) => {
    const r = random(91), list = [], [x, z] = ALTAR, y = high(x, z); for (let h = 0; h < 4; h++) { const n = 15 - h, a = 1.15 - h * 0.05; for (let i = 0; i < n; i++) { const t = (i / n) * 6.283 + h * 0.3; list.push({ p: [x + Math.cos(t) * a, y + 0.16 + h * 0.31, z + Math.sin(t) * a], r: [r.range(-0.2, 0.2), -t + r.range(-0.3, 0.3), r.range(-0.15, 0.15)], s: [r.range(0.24, 0.32), r.range(0.24, 0.3), r.range(0.28, 0.36)], c: r.pick(['#ffffff', '#e2dacc', '#cfc4b4', '#f0e8dc']) }); } } for (let i = 0; i < 26; i++) { const t = r.range(0, 6.28), d = Math.sqrt(r.next()) * 0.85; list.push({ p: [x + Math.cos(t) * d, y + 1.2, z + Math.sin(t) * d], r: [r.range(-0.3, 0.3), t, 0], s: r.range(0.2, 0.3) }); } g.add(instances(once('stone', () => stoneShape(5)), M.stone, list));
    const b = new Batch(); for (let i = 0; i < 12; i++) { const l = Math.floor(i / 4), a = l % 2 ? 0.2 : 1.75, o = (i % 4 - 1.5) * 0.3; b.add(new T.CylinderGeometry(0.06, 0.075, 1.5, 7), M.bark, { p: [x + Math.sin(a) * o, y + 1.44 + l * 0.13, z + Math.cos(a) * o], r: [PI / 2, 0, a] }); } b.build(g); const top = y + 1.75;
    g.add(flames(steps(0, 9, 9).map((i) => ({ p: [x + Math.cos(i * 2.4) * 0.4, top - 0.12, z + Math.sin(i * 2.4) * 0.4], w: 0.62, h: r.range(0.7, 1.25), seed: r.next(), wild: 1 })), clock, noise, 0.42), halos([{ p: [x, top + 0.5, z], size: 4, color: '#ff7a24', seed: 0.4 }], clock, 0.16), plumes([{ p: [x, top + 0.5, z], w: 12, h: 22, seed: 0.35 }], clock, noise, { color: '#d4cdc8', night: { value: 0 }, from: 0.05, to: 0.3, lean: 0.55, alpha: 0.5 }));
  });
  group('worship', (g) => { const [x, z] = ALTAR; crowd(g, eight([['pray', x - 2.7, z + 0.7, [x, z], { s: 1.05 }], ['stand', x - 3.6, z + 2.4, [x, z]], ['kneel', x - 1.6, z + 3.1, [x, z]], ['stand', x - 4.9, z - 0.8, [x, z]], ['stand', x + 0.9, z + 4, [x, z]], ['kneel', x - 2.7, z + 3.9, [x, z]], ['stand', x - 5.7, z - 0.1, [x, z]], ['kneel', x + 2.1, z + 3.9, [x, z]]]), high, fine ? 0.042 : 0.055);
    const r = random(95), list = []; for (const [sp, cx, cz, n] of [['sheep', x + 13, z - 3, 7], ['ox', x + 22, z - 14, 5], ['goat', x + 6, z - 14, 5], ['camel', x + 34, z + 2, 2], ['elephant', x + 46, z - 16, 2], ['deer', x + 1, z - 26, 5], ['gazelle', x + 26, z + 8, 5], ['donkey', x + 12, z + 9, 2]]) for (let i = 0; i < n; i++) { const a = i * 2.4, d = 1.7 * Math.sqrt(i) * (sp === 'elephant' ? 2.6 : sp === 'ox' || sp === 'camel' ? 2 : 1.3); list.push({ sp, male: i % 2 === 0, pose: ['sheep', 'ox', 'goat'].includes(sp) && r.next() < 0.35 ? 'lie' : 'stand', coarse: 1.6, x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, r: r.range(0, 6.28), s: r.range(0.94, 1.05), cast: true }); } herd(g, list, high, 'rainbow'); });
  group('grassAltar', (g) => g.add(turf(44, fine ? 2300 : 1300, ALTAR[0] + 4, ALTAR[1], 26, 24, high, FRESH, (x, z) => Math.hypot(x - ALTAR[0], z - ALTAR[1]) > 2.2), rocks(83, 20, high, (r) => [ALTAR[0] + r.range(4, 38), ALTAR[1] + r.range(-28, 8)])));

  const SHOW = {
    open: ['rawHull', 'blocks', 'yard', 'grove', 'openPeople', 'grassYard'],
    building: ['rawHull', 'blocks', 'yard', 'builders', 'grove', 'grassYard'],
    door: ['hull', 'roof', 'blocks', 'doorOpen', 'rampPlain', 'procession', 'doorPeople', 'doorBirds', 'grove', 'grassDoor'],
    decks: ['decks', 'stores', 'roomAnimals', 'household', 'hallDust'],
    rain: ['hull', 'roof', 'doorShut', 'drowning', 'springs', 'eaves'],
    waters: ['hull', 'roof', 'doorShut'],
    ararat: ['hull', 'roof', 'doorShut', 'restStones'],
    dove: ['window', 'dove', 'raven'],
    ground: ['hull', 'roof', 'topOpen', 'doorOpen', 'rampHigh', 'leaving', 'leavingPeople', 'groundBirds', 'grassHigh', 'restStones', 'grove2'],
    rainbow: ['hull', 'roof', 'topOpen', 'doorOpen', 'rampHigh', 'altar', 'worship', 'grassAltar', 'restStones', 'grove2'],
  };
  const rain = new T.Group(); rain.add(rainfall(fine ? 650 : 400, [34, 26, 34], U, { gain: 0.5 }), rainfall(fine ? 4200 : 2200, [80, 44, 80], U, { long: 1.3, wide: 1.3, gain: 0.7 }), rainfall(fine ? 7000 : 3200, [190, 70, 190], U, { long: 2.6, wide: 1.5, gain: 0.75 })); const curtain = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 0 } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform float uA; void main(){ gl_FragColor = vec4(0., 0., 0., uA); }' }));
  curtain.frustumCulled = false; curtain.renderOrder = 999; curtain.visible = false; world.add(rain); scene.add(curtain); let map = null; const chart = () => { if (!map) { map = floodYear(own, U, fine); map.visible = false; scene.add(map); } return map; }; // the relief brings its own light

  // ---- weather
  const now = structuredClone(MOODS.open); let name = 'open', shadowDirty = 3, seaT0 = 0; const places = {}, tint = new T.Color();
  const setV = (o, a) => o.value.set(a[0], a[1], a[2]);
  function weather(m) { // numbers from a mood into the shaders and lamps
    for (const [k, v] of [['uZen', m.zen], ['uMid', m.mid], ['uHor', m.hor], ['uGlow', m.glow], ['uCloudA', m.cloudA], ['uCloudB', m.cloudB], ['uDeep', m.deep], ['uScat', m.scat], ['uShoal', m.shoal], ['uFoamCol', m.foamCol], ['uRainCol', m.rainCol], ['uBlow', m.blow], ['uSprayCol', m.spray], ['uBandCol', m.bandCol], ['uLampK', m.lampK]]) setV(U[k], v);
    U.uSun.value.set(...m.sun).normalize(); U.uCloud.value.set(...m.cloud); U.uSunCol.value.set(...m.light).multiplyScalar(m.lightI * 0.32); U.uRoof.value.set(...m.roof); U.uAmp.value = waves.amp = m.amp; U.uChop.value = waves.chop = m.chop; U.uRain.value = m.rain * (reducedMotion ? 0.6 : 1);
    for (const [k, v] of [['uFar', 'far'], ['uFoamK', 'foam'], ['uRip', 'rip'], ['uWake', 'wake'], ['uWet', 'wet'], ['uBand', 'band'], ['uLamps', 'lamps'], ['uMist', 'mist'], ['uBow', 'bow'], ['uBuilt', 'built'], ['uPitch', 'pitch']]) U[k].value = m[v];
    sun.color.setRGB(...m.light); fill.color.setRGB(...m.fill); fill.intensity = m.fillI * 1.6; fill.groundColor.setRGB(...m.fill).lerp(tint.setRGB(0.36, 0.26, 0.17), 0.7).multiplyScalar(0.55); scene.environmentIntensity = m.env; rain.visible = U.uRain.value > 0.01;
  }
  const land = (k) => (places[k] ??= (() => { const q = makePlace(k, M, own, fine); q.mesh.visible = false; world.add(q.mesh); return q; })());
  function setPlace(k) { for (const p of Object.values(places)) p.mesh.visible = false; if (!k) { U.uPlaceOn.value = 0; return; } const p = land(k); p.mesh.visible = name !== 'decks'; U.uGround.value = p.tex; U.uPlace.value.set(p.focus[0], p.focus[1], p.reach * 2, 0); U.uPlaceOn.value = 1; }
  const stopOf = (k) => (k === 'open' ? OPEN : STOPS[NAMES.indexOf(k)]);
  /** Which parts and land belong to a stop. */
  function dressStage(k) {
    name = k; SHOW[k].forEach(need); for (const n in part) part[n].visible = SHOW[k].includes(n); const st = stopOf(k), m = MOODS[k], [x, z, h] = st.sh ?? [-20, 10, 80]; setPlace(st.place); water.visible = m.level > -80; dome.visible = k !== 'decks';
    waves.wind(m.wind, m.len); U.uWindDir.value.set(Math.cos(m.wind), Math.sin(m.wind)); U.uDoor.value = SHOW[k].includes('doorOpen') ? 1 : 0; U.uArkOn.value = part.hull?.visible ? 1 : 0;
    sun.castShadow = m.lightI > 0; const c = sun.shadow.camera; Object.assign(c, { left: -h, right: h, top: h * 0.8, bottom: -h * 0.8, near: 5, far: 420 }); c.updateProjectionMatrix(); sun.userData.at = [x, z]; sun.shadow.normalBias = Math.min(0.12, h * 0.0022); shadowDirty = 3;
  }

  // ---- state
  const look = dragLook(canvas, own), inset = { left: 0, bottom: 0 }, insetTo = { left: 0, bottom: 0 }, view = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 }; if (reducedMotion) clock.value = 26;
  let W = 1, H = 1, station = -1, aerial = false, arrive = null, move = null, bloom = null, frames = 0, last = 0, sharp = 1, dark = 0, holdT = 0;
  const euler = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), m1 = new T.Matrix4(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), up = V(0, 1, 0);

  let ready = false;
  /** Another quality needs other shaders. The last picture stays until they are there. */
  async function change(q) {
    ready = false; tier = q; await prepare3d(renderer, scene, cam, TIERS[q].bloom ? bloom : null); if (dead) return;
    applyTier(); ready = true; start();
  }
  function applyTier() {
    const c = TIERS[tier]; renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio || 1, c.pixels) * sharp);
    if (sun.shadow.mapSize.x !== c.shadow) { sun.shadow.mapSize.set(c.shadow, c.shadow); sun.shadow.map?.dispose(); sun.shadow.map = null; } shadowDirty = 3;
    const can = c.bloom && renderer.extensions.has('EXT_color_buffer_float'); if (can && !bloom) bloom = new Bloom(renderer, { strength: 0.16, threshold: 1.15 }); if (!can && bloom) { bloom.dispose(); bloom = null; } size();
  }
  function size() { W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; renderer.setSize(W, H, false); const p = renderer.getPixelRatio(); bloom?.setSize(Math.round(W * p), Math.round(H * p)); }
  const free = () => ({ w: Math.max(80, W - inset.left), h: Math.max(80, H - inset.bottom) });
  function lensTo(half) {
    const f = free(), full = half * (H / f.h); cam.aspect = W / H; cam.fov = (Math.atan(Math.min(full, 2.4)) * 360) / PI;
    if (inset.left || inset.bottom) cam.setViewOffset(W, H, -inset.left / 2, inset.bottom / 2, W, H); else cam.clearViewOffset(); cam.updateProjectionMatrix(); U.uPx.value = (H * renderer.getPixelRatio()) / (2 * Math.min(full, 2.4));
  }

  /** The water rises at the fourth stop; when it is deep enough the ark leaves the ground and rides on it. */
  function float() {
    const t = U.uSea.value, m = now, calm = reducedMotion ? 30 : t; waves.t = t; const level = m.level + (name === 'rain' ? 3.3 * smooth(2, 26, calm) : 0); U.uLevel.value = level;
    const rest = name === 'waters' ? -99 : REST, lift = level - DRAFT, afloat = smooth(0, 0.7, lift - rest), y = Math.max(rest, lift); let pitch = 0, roll = 0, heave = 0, yaw = 0;
    if (afloat > 0) { const a = waves.at(42, 0), b = waves.at(-42, 0), l = waves.at(0, 9), r = waves.at(0, -9), o = waves.at(0, 0); heave = (a + b + l + r + o) * 0.12 * afloat; pitch = clamp(Math.atan2(a - b, 84) * 0.8, -0.06, 0.06) * afloat; roll = (clamp(Math.atan2(r - l, 18) * 0.35, -0.05, 0.05) + 0.012 * Math.sin(t * 0.55)) * afloat; yaw = name === 'rain' ? 0.05 * smooth(8, 30, calm) : 0.45; }
    ark.position.set(0, y + heave, 0); euler.set(roll - 0.018 * m.tilt, yaw, pitch + 0.012 * m.tilt, 'YXZ'); ark.quaternion.setFromEuler(euler); ark.updateMatrixWorld(true); U.uArkInv.value.copy(ark.matrixWorld).invert();
  }
  /** Everything that moves by itself. */
  function live() {
    const t = reducedMotion ? 6 : clock.value; U.uStep.value = reducedMotion ? 0.3 : clock.value; walkers(name, t); fly(name, t);
    if (part.dove?.visible) { const q = reducedMotion ? 0 : 1, s = Math.sin(t * 0.9), lift = 0.95 + q * (0.10 * s + 0.05 * Math.sin(t * 2.3)); doves.at.position.set(7.98, DECKS[2] + 1.49 + q * 0.004 * s, 10.6); doves.at.rotation.set(0, PI - 0.25, 0.22); doves.at.scale.setScalar(1.25); doves.wings[0].rotation.x = -lift; doves.wings[1].rotation.x = lift; }
  }

  /** Camera of a stop, with a slow drift so that the picture breathes. */
  function shot(st, out, swing) {
    const s = reducedMotion ? 0 : swing, t = clock.value, f = free(), ratio = f.w / f.h; v1.set(...st.pos); v2.set(...st.look); const far = v1.distanceTo(v2); out.half = lens({ pos: v1, look: v2, fit: (ratio < 1 && st.tall) || st.fit, max: st.max }, ratio); if (st === OPEN && ratio < 1) out.half = Math.min(out.half, 0.85);
    const a = 0.018 * s * Math.sin(t * 0.13); v1.sub(v2).applyAxisAngle(up.set(0, 1, 0), a).add(v2); v1.y += far * 0.006 * s * Math.sin(t * 0.19 + 1); out.pos.copy(v1); out.quat.setFromRotationMatrix(m1.lookAt(v1, v2, up)); return out;
  }
  const viewB = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 };
  function pose(dt) {
    if (aerial) { const f = free(), ratio = f.w / f.h, tall = ratio < 1, half = 0.3, a = 70, b = 27; const d = tall ? Math.max(a / half, b / half / ratio) : Math.max(b / half, a / half / ratio); view.pos.set(0, d * 0.63, d * 0.78); v1.set(0, 3, 1); view.quat.setFromRotationMatrix(m1.lookAt(view.pos, v1, up.set(tall ? -1 : 0, tall ? 0 : 1, 0))); view.half = half; chart().userData.turn(view.quat, tall); }
    else if (move?.curve) { // on foot between two neighbours: the eyes look a little ahead along the way
      const k = move.k, e = smooth(0, 1, k) * 0.7 + k * 0.3; shot(STOPS[move.from], view, 1); shot(STOPS[move.to], viewB, 1); const p = move.curve.getPointAt(e), wa = (1 - e) ** 3, wb = e ** 3; p.addScaledVector(v1.copy(view.pos).sub(move.a), wa).addScaledVector(v1.copy(viewB.pos).sub(move.b), wb); view.pos.copy(p);
      move.curve.getPointAt(Math.min(1, e + 0.07), v2); v3.copy(v2).sub(p); if (v3.lengthSq() > 0.04) { v3.y *= 0.5; q1.setFromRotationMatrix(m1.lookAt(p, v2.copy(p).add(v3), up.set(0, 1, 0))); (move.q ??= view.quat.clone()).slerp(q1, 1 - Math.exp(-dt * 3.2)); } view.quat.slerp(move.q ?? q1, smooth(0, 0.16, k)); view.quat.slerp(viewB.quat, smooth(0.52, 0.8, k)); view.half = mix(mix(view.half, 0.72, smooth(0, 0.3, k)), viewB.half, smooth(0.6, 1, k));
    } else { shot(station < 0 ? OPEN : STOPS[station], view, 1); if (move) view.pos.addScaledVector(v1.set(0, 0, -1).applyQuaternion(view.quat), move.push ?? 0); }
    look.scale = clamp(view.half * 1.5, 0.35, 1); look.step(dt); cam.position.copy(view.pos); cam.quaternion.copy(view.quat);
    if (Math.abs(look.yaw) + Math.abs(look.pitch) > 1e-4) { q1.setFromAxisAngle(up.set(0, 1, 0), look.yaw * (aerial ? 0 : 1)); cam.quaternion.premultiply(q1); q1.setFromAxisAngle(v1.set(1, 0, 0), clamp(look.pitch, -0.6, 0.7) * (aerial ? 0.15 : 1)); cam.quaternion.multiply(q1); }
    lensTo(view.half); cam.updateMatrixWorld();
  }

  function lights() {
    const m = now, t = clock.value, calm = reducedMotion ? 0 : 1; let fl = 0; if (calm && MOODS[name].flash && !move) { const p = (t - holdT + 9) % 19; fl = p < 0.4 ? smooth(0, 0.4, p) : 1 - smooth(0.4, 1.9, p); } // one soft flash in 19 seconds
    U.uFlash.value.set(...(MOODS[name].flashDir ?? [0, 1, 0]), 0).normalize(); U.uFlash.value.w = fl * 0.5; sun.intensity = m.lightI * (1 + fl * 0.3); const [x, z] = sun.userData.at ?? [0, 0], y = name === 'dove' ? 10 : 6; sun.target.position.set(x, y, z); sun.position.copy(U.uSun.value).multiplyScalar(210).add(sun.target.position);
    const br = 1 + calm * (0.05 * Math.sin(t * 7.1) + 0.04 * Math.sin(t * 11.3 + 1)), I = Math.max(...m.lamp); lamp.position.set(...m.lampPos); lamp.color.setRGB(m.lamp[0] / (I || 1), m.lamp[1] / (I || 1), m.lamp[2] / (I || 1)); lamp.intensity = I * br;
    U.uLampCol.value.set(...m.lamp).multiplyScalar(br); U.uLampPos.value.copy(lamp.position); renderer.toneMappingExposure = m.expo;
  }

  function place0(i) { // everything of stop i at once
    const k = i < 0 ? 'open' : NAMES[i]; station = i; Object.assign(inset, insetTo); Object.assign(now, structuredClone(MOODS[k])); dressStage(k); seaT0 = clock.value - (reducedMotion ? 0 : (stopOf(k).phase ?? 10)); holdT = clock.value; weather(now); refreshEnv();
  }
  function advance(dt) {
    if (!move) return; const m = move;
    if (m.curve) { // the stage changes in the dark of the doorway
      m.k = Math.min(1, m.k + dt / WALK.time); if (!m.swapped && m.k > WALK.swap) { m.swapped = true; place0(m.to); } dark = smooth(0.05, 0.012, Math.abs(m.k - WALK.swap)); if (m.k === 1) finish(); return; }
    m.k += dt; if (m.k < 0.34) { dark = smooth(0, 0.34, m.k); m.push = m.k * 3 * m.step; } else { if (!m.swapped) { m.swapped = true; place0(m.to); } dark = 1 - smooth(0.4, 0.86, m.k); m.push = -(1 - smooth(0.34, 0.9, m.k)) * 1.2 * m.step; } if (m.k >= 0.9) finish();
  }
  function finish() { dark = 0; move = null; const f = arrive; arrive = null; f?.(true); }

  function draw(dt) {
    renderer.info.reset(); advance(dt); U.uSea.value = clock.value - seaT0; if (map) map.visible = aerial; world.visible = !aerial;
    for (const k in inset) inset[k] = Math.abs(insetTo[k] - inset[k]) < 1 ? insetTo[k] : mix(inset[k], insetTo[k], 1 - Math.exp(-dt * 7)); // the picture slides beside the card
    if (!aerial) { float(); live(); } pose(dt);
    if (aerial) renderer.toneMappingExposure = 1; else { lights(); U.uOrg.value.set(cam.position.x * 0.55, cam.position.z * 0.55); dome.position.copy(cam.position); const moving = !reducedMotion && ['door', 'ground', 'rain', 'dove', 'waters'].includes(name); sun.shadow.needsUpdate = sun.castShadow && (shadowDirty > 0 || moving); if (shadowDirty > 0) shadowDirty--; }
    curtain.visible = dark > 0.003; curtain.material.uniforms.uA.value = dark;
    if (!ready) return; // before the shaders are there: only light and lens are set
    if (bloom) bloom.render(scene, cam); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  }
  const ease = () => { if (!auto) return; if (tier === 'high') api.setQuality('low'); else if (sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.25); applyTier(); } };
  let watch = frameWatch(42, ease), queue = [];
  /** Builds the next stops one part at a time while the visitor reads, so that walking on does not wait. */
  function prepare() { if (move || aerial || frames < 12 || frames % 5) return; const n = queue.shift(); if (PLACES[n]) land(n); else if (n === 'chart') chart(); else if (!part[n]) need(n); last = 0; }
  function tick(t) {
    if (dead) return; raf = 0; if (paused || document.hidden) return;
    raf = requestAnimationFrame(tick); const ms = last ? t - last : 16; last = t; const dt = Math.min(ms / 1000, 0.1);
    if (!reducedMotion) clock.value += dt; else if (frames < 4) clock.value += 0.001;
    try { draw(dt); if (queue.length) prepare(); } catch (e) { api.pause(); onError?.(e); return; }
    if (++frames === 3) onReady?.(); if (frames > 5) watch(ms);
  }
  const start = () => { if (ready && !raf && !dead && !paused && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
  const listen = (o, n, f) => { o.addEventListener(n, f); own.add({ dispose: () => o.removeEventListener(n, f) }); };
  listen(document, 'visibilitychange', start); listen(canvas, 'webglcontextlost', (e) => { e.preventDefault(); api.pause(); onError?.(new Error('WebGL context lost')); });
  const ro = new ResizeObserver(size); ro.observe(canvas); own.add({ dispose: () => ro.disconnect() });

  const api = {
    stations: STOPS.length,
    go(i, { jump = false } = {}) {
      i = Math.round(clamp(i, -1, STOPS.length - 1)); const before = arrive; arrive = null; move = null; dark = 0; before?.();
      const cut = jump || reducedMotion || aerial || i < 0; if (aerial) api.setAerial(false); look.reset();
      if (cut) { look.yaw = look.pitch = 0; place0(i); onArrive?.(i); return Promise.resolve(); }
      if (i === station) { onArrive?.(i); return Promise.resolve(); }
      const from = station, back = i < from, f = from === WALK.from && i === from + 1 && WALK;
      if (f) { place0(from); const a = shot(STOPS[from], view, 1).pos.clone(), b = shot(STOPS[i], viewB, 1).pos.clone(); move = { curve: new T.CatmullRomCurve3([a, ...f.via.map((p) => V(...p)), b], false, 'centripetal'), a, b, from, to: i, k: 0 }; }
      else move = { k: 0, to: i, step: NAMES[i] === 'dove' || NAMES[i] === 'decks' ? 0.3 : back ? 1 : 1.6 };
      return new Promise((done) => { let ok = false; arrive = (there) => { if (!ok) { ok = true; if (there) onArrive?.(i); done(); } }; });
    },
    setAerial(on) { if (!!on === aerial) return; if (move) { const to = move.to; move = null; dark = 0; place0(to); const f = arrive; arrive = null; f?.(); } aerial = !!on; if (aerial) chart(); Object.assign(inset, insetTo); look.reset(); look.yaw = look.pitch = 0; shadowDirty = 3; pose(0); /* so that project() is right at once */ },
    project(k) { const p = map?.userData.marks[NAMES.indexOf(k)]; if (!p || !aerial) return { x: 0, y: 0, visible: false }; v1.copy(p).project(cam); const x = (v1.x * 0.5 + 0.5) * W, y = (0.5 - v1.y * 0.5) * H; return { x, y, visible: v1.z < 1 && x >= 0 && x <= W && y >= 0 && y <= H }; },
    setInset({ left = 0, bottom = 0 } = {}) { insetTo.left = left; insetTo.bottom = bottom; if (!frames || aerial || reducedMotion) Object.assign(inset, insetTo); },
    setTime() { /* every stop has its own hour */ },
    setQuality(q) { if (!TIERS[q] || q === tier) return; change(q).then(() => { watch = frameWatch(42, ease); onQuality?.(tier); }); },
    pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, resume() { paused = false; start(); },
    dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); arrive?.(); own.freeScene(scene); envDome.geometry.dispose(); envRt?.dispose(); bloom?.dispose(); renderer.dispose(); },
    debug: { info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality: tier, sharp, station, name }), scene, cam, now, U, MOODS, STOPS, OPEN, NAMES, renderer, part, T, step: (dt) => { if (!reducedMotion) clock.value += dt; draw(dt); } },
  };
  for (const p of early) { await breathe(); crowd(new T.Group(), [p], plain); } // fills `shapes`, one figure at a time
  for (const n of SHOW.open) { await breathe(); need(n); }
  await breathe(); applyTier(); place0(-1); queue = [...new Set([...NAMES.slice(0, 5).flatMap((k) => SHOW[k]), 'tops', ...NAMES.slice(5).flatMap((k) => SHOW[k]), 'heights', 'chart'])]; draw(0); await prepare3d(renderer, scene, cam, bloom); ready = true; start(); onQuality?.(tier);
  return api;
}

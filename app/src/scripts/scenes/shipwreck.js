// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in shipwreck.d.ts.
// Paul's voyage and shipwreck, Acts 27:1-28:1, in nine stops. 1 unit = 1 metre.
// One ship lies at the origin with its bow to +x and its port side to -z. Each stop changes the weather, the sea,
// the land and the state of the ship. What Acts says is gone stays gone: the boat after 27:32, the wheat after 27:38.
import * as T from 'three';
import {
  Baker, Batch, Bloom, NOISE, Owner, breathe, clamp, dragLook, flames, frameWatch, guessQuality, halos, instances, lathe, lens, matrix, mix, patch,
  plumes, random, sculpt, sdf, smooth, softBox, translucent, tube, prepare3d,
} from './kit.js';

const PI = Math.PI, V = (x, y, z) => new T.Vector3(x, y, z);
const TIERS = {
  high: { pixels: 2, shadow: 2048, tex: 1024, bloom: true },
  low: { pixels: 1.5, shadow: 1024, tex: 512, bloom: false },
};
const NAMES = ['myra', 'havens', 'storm', 'cargo', 'dark', 'anchors', 'bread', 'bay', 'malta'];

// ---------------------------------------------------------------- the shape of the hull, once for the models and once for the sea shader
const HALF = 22.5, BEAM = 5.75;
const halfBeam = (x) => { const t = Math.min(Math.abs(x) / HALF, 1); return BEAM * (x > 0 ? (1 - t ** 2.6) ** 0.75 : (1 - t ** 2.8) ** 0.62); };
const railY = (x) => 3.7 + (x > 0 ? 1.7 : 2.7) * Math.min(Math.abs(x) / HALF, 1) ** 2.8;
const keelY = (x) => { const t = Math.min(Math.abs(x) / HALF, 1); return mix(-3.4, railY(x), t ** (x > 0 ? 5 : 4.4)); };
const hullHalf = (x, y) => { const k = keelY(x), v = clamp((y - k) / Math.max(railY(x) - k, 0.01)); return halfBeam(x) * (1 - (1 - v) ** 2.4) ** 0.6; };
const deckY = (x, z = 0) => railY(x) - 1.15 + 0.12 * (1 - (z / BEAM) ** 2);
const HULL = /* glsl */ `
float hullHalf(float x, float y){
  float t = min(abs(x) / 22.5, .9999), q = pow(t + 1e-5, 2.8), r = 3.7 + (x > 0. ? 1.7 : 2.7) * q, k = mix(-3.4, r, pow(t + 1e-5, x > 0. ? 5. : 4.4));
  float b = 5.75 * (x > 0. ? pow(1. - pow(t + 1e-5, 2.6), .75) : pow(1. - q, .62)), v = clamp((y - k) / max(r - k, .01), 0., 1.);
  return b * pow(max(1. - pow(1. - v + 1e-5, 2.4), 0.), .6);
}
// does a ray from the water meet the ship? 1 = dark hull, 0 = open sky. Used for its reflection and its shadow
float hullRay(vec3 o, vec3 d){
  vec2 e = vec2(1. / 22., 1. / 5.5), p = o.xz * e, q = d.xz * e; float a = dot(q, q) + 1e-6, b = dot(p, q), c = dot(p, p) - 1., k = b * b - a * c;
  if (k < 0. || c < 0.) return 0.;
  float t = (-b - sqrt(k)) / a; if (t < 0.) return 0.;
  float y = o.y + d.y * t, x = (o.x + d.x * t) / 22.5; return smoothstep(-1.4, .2, 3.6 + 2.2 * x * x - y) * smoothstep(0., .08, k / (a + 1.));
}`;

// ---------------------------------------------------------------- sea
// wavelength, share of the height, turn from the wind
const SWELL = [[104, 1, 0.1], [67, 0.55, -0.32], [43, 0.36, 0.42], [27, 0.2, -0.1], [17, 0.125, 0.62], [10.5, 0.075, -0.5], [6.4, 0.042, 0.25], [3.9, 0.02, -0.75]];
const WAVES = /* glsl */ `
uniform vec4 uW[8]; uniform float uSea, uAmp, uChop, uPlaceOn; uniform vec4 uPlace; uniform sampler2D uGround, uNoise;
float groundAt(vec2 p){ vec2 q = (p - uPlace.xy) / uPlace.z + .5; float g = texture2D(uGround, clamp(q, .003, .997)).r; return mix(-60., g, uPlaceOn); }
// place of a point of the surface; n is the normal, fold is high where a crest breaks
vec3 sea(vec2 p, float cell, out vec3 n, out float fold, out float ground){
  ground = groundAt(p); float deep = smoothstep(.2, 9., -ground), a = uAmp * mix(.16, 1., deep); vec3 P = vec3(p.x, 0., p.y); n = vec3(0., 1., 0.); fold = 0.;
  for (int i = 0; i < 8; i++){ vec4 w = uW[i]; float k = length(w.xy); vec2 d = w.xy / k; float A = a * w.w * (1. - smoothstep(.13, .42, k * cell / 6.2832));
    float h = dot(w.xy, p) - w.z * uSea, s = sin(h), c = cos(h); P += vec3(d.x * A * uChop * c, A * s, d.y * A * uChop * c); n.xz -= d * A * k * c; n.y -= A * k * uChop * s; fold += A * k * uChop * s; }
  // small broken ridges, so that no two crests look alike
  float near = 1. - smoothstep(3., 14., cell), e = 1.7; vec2 q = p * .0093 - uW[0].xy * uSea * 1.6; float r = texture2D(uNoise, q).r, rx = texture2D(uNoise, q + vec2(e * .0093, 0.)).r, rz = texture2D(uNoise, q + vec2(0., e * .0093)).r, b = a * .5 * near;
  P.y += (r - .5) * b; n.x -= (rx - r) / e * b; n.z -= (rz - r) / e * b; fold += (r - .5) * .35 * uAmp * .3; n.y = max(n.y, .25); n = normalize(n); return P;
}`;
/** The same waves for the ship and for people in the water, without the small ridges. */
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
/** Clouds need the noise texture, so only the dome and the water use them. uCloud: cover, edge, scale, speed. */
const CLOUDS = /* glsl */ `
float cloudN(vec2 q){ vec2 w = texture2D(uNoise, q * .31 + .2).rg - .5; return texture2D(uNoise, q + w * .11).r * .58 + texture2D(uNoise, q * 2.7 + w * .16 + .37).r * .27 + texture2D(uNoise, q * 7.3 - w * .2).r * .15; }
vec3 skyFull(vec3 d){
  vec3 c = skyBase(d); if (d.y < .005 || uCloud.x <= 0.) return c;
  vec2 q = d.xz / (d.y + .2) * uCloud.z + uTime * uCloud.w; float n = cloudN(q), th = 1. - uCloud.x, a = smoothstep(th - uCloud.y, th + uCloud.y, n), s = n;
  #ifndef PLAIN_CLOUDS
  s = cloudN(q + (uSun.xz - d.xz * .6) * .045);
  #endif
  float lit = clamp(.42 + (n - s) * 5.5 + (1. - a) * .35, 0., 1.), sunward = clamp(dot(d, uSun), 0., 1.) + 1e-4; vec3 k = mix(uCloudB, uCloudA, lit) + uGlow * pow(sunward, 7.) * .55 * lit;
  k += uFlash.w * vec3(.6, .68, .9) * pow(clamp(dot(d, uFlash.xyz), 0., 1.) + 1e-4, 9.) * (1.3 - n);
  return mix(c, k, a * smoothstep(.0, .13, d.y));
}`;
const OUT = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';

/** Tileable small waves (slope in x and y, height) and foam (lace, patches, streaks). */
const seaTextures = (baker, size) => ({
  ripple: baker.texture(size, `float H(vec2 u){ vec2 w = vec2(fbm(u, 4., 4), fbm(u + .5, 4., 4)) - .5; float a = 1. - abs(2. * fbm(u + w * .10, 7., 5) - 1.), b = 1. - abs(2. * fbm(u + .3 - w * .07, 13., 4) - 1.); return a * a * .62 + b * b * .38; }
    void main(){ float e = 1. / ${size}., h = H(vUv); vec2 s = vec2(H(vUv + vec2(e, 0.)) - h, H(vUv + vec2(0., e)) - h) * ${(size / 34).toFixed(2)}; gl_FragColor = vec4(clamp(s * .5 + .5, 0., 1.), h, 1.); }`),
  foam: baker.texture(size, `float lace(vec2 u, float p){ vec3 c = cells(u + .035 * (vec2(fbm(u, 9., 3), fbm(u + .4, 9., 3)) - .5), p); return 1. - smoothstep(.0, .26, c.y - c.x); }
    void main(){ float big = fbm(vUv, 5., 5), l = max(lace(vUv, 9.) * .9, max(lace(vUv + .31, 17.) * .75, lace(vUv + .17, 34.) * .6)); float bub = fbm(vUv, 60., 3), st = fbm(vUv, vec2(5., 46.), 4);
      gl_FragColor = vec4(l * (.6 + .5 * bub), smoothstep(.3, .72, big * .8 + bub * .25), smoothstep(.35, .75, st), 1.); }`),
});

function seaMesh(U, fine) {
  // rings that widen with distance, denser near the middle
  const R = fine ? 132 : 112, A = fine ? 160 : 136, pos = [], cell = [], idx = []; let r = 0, step = fine ? 0.62 : 0.8;
  for (let i = 0; i <= R; i++) { for (let j = 0; j <= A; j++) { const a = (j / A) * 2 * PI + (i % 2) * (PI / A); pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); cell.push(Math.max(step, (r * 2 * PI) / A) * 0.8); } r += step; step *= i < 40 ? 1.012 : fine ? 1.062 : 1.075; }
  const row = A + 1; for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = i * row + j, b = a + row; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aCell', new T.Float32BufferAttribute(cell, 1)); g.setIndex(idx);
  const m = new T.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `attribute float aCell; uniform vec2 uOrg; varying vec3 vW, vN; varying vec2 vP; varying float vFold, vGround; ${WAVES}
      void main(){ vec2 p = position.xz + uOrg; vP = p; vW = sea(p, aCell, vN, vFold, vGround); gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: /* glsl */ `#define PLAIN_CLOUDS
      varying vec3 vW, vN; varying vec2 vP; varying float vFold, vGround; uniform sampler2D uNoise, uRipple, uFoam; uniform mat4 uShipInv; uniform float uSea, uAmp, uShipOn, uFar, uFoamK, uRip, uWake; uniform vec2 uWindDir;
      uniform float uSurf; uniform sampler2D uGround; uniform vec4 uPlace; uniform vec3 uDeep, uScat, uShoal, uFoamCol, uSunCol, uLampPos, uLampCol; ${SKY} ${CLOUDS} ${HULL}
      void main(){
        vec3 v = vW - cameraPosition; float dist = length(v); v /= max(dist, 1e-3);
        vec3 L = (uShipInv * vec4(vW, 1.)).xyz; float gap = 99.;
        if (uShipOn > .5 && abs(L.x) < 24.) { float w = hullHalf(L.x, L.y); if (abs(L.z) < w - .12 && abs(L.x) < 22.4) discard; gap = abs(L.z) - w + max(abs(L.x) - 21., 0.) * .5; }
        // three sizes of ripples drift with the wind
        vec2 wd = uWindDir * uSea; vec2 u1 = vP * .021 + wd * .010, u2 = vP * .073 - wd.yx * vec2(-.009, .011) + wd * .012, u3 = vP * .31 + wd * .05; float f3 = exp(-dist * .035), f2 = exp(-dist * .008);
        vec3 r1 = texture2D(uRipple, u1).rgb, r2 = texture2D(uRipple, u2).rgb, r3 = texture2D(uRipple, u3).rgb;
        vec2 slope = ((r1.xy - .5) * .9 + (r2.xy - .5) * 1.1 * f2 + (r3.xy - .5) * .9 * f3) * uRip; vec3 n0 = normalize(vN), n = normalize(vec3(n0.x - slope.x, n0.y, n0.z - slope.y));
        float nv = clamp(-dot(n, v), .0, 1.); if (dot(n, v) > 0.) n = normalize(n - v * dot(n, v) * 1.02);
        float fres = .02 + .98 * pow(clamp(1. - nv, 0., 1.), 5.); fres *= mix(1., .62, clamp(uAmp * .4, 0., 1.));
        vec3 R = reflect(v, n); R.y = abs(R.y) * .96 + .04; R = normalize(R); vec3 sky = skyFull(R);
        vec3 lr = mat3(uShipInv) * R, ls = mat3(uShipInv) * uSun; float hull = uShipOn * hullRay(L, lr), shade = 1. - uShipOn * .8 * hullRay(L, ls);
        sky = mix(sky, vec3(.030, .020, .014) + uSunCol * .012, hull * .88);
        // light that has passed through the crest, strongest against the sun
        float crest = clamp((vW.y / max(uAmp, .25)) * .5 + .35, 0., 1.), back = pow(clamp(dot(v, normalize(vec3(uSun.x, uSun.y * .3, uSun.z))) * .5 + .5, 0., 1.) + 1e-4, 2.2), thin = clamp(1. - n0.y, 0., 1.);
        float shoal = smoothstep(-14., -.6, vGround); vec3 deep = mix(uDeep, uShoal, shoal);
        vec3 body = deep * (.55 + .45 * n.y) + mix(uScat, uShoal * 1.3, shoal * .7) * (crest * crest * (.20 + 1.3 * back * (.35 + 2. * thin)) + .12 * r2.z * crest);
        body *= mix(.45, 1., shade); vec3 h = normalize(uSun - v); float spec = pow(clamp(dot(n, h), 0., 1.) + 1e-4, 240.) * 5. + pow(clamp(dot(n, h), 0., 1.) + 1e-4, 34.) * .16;
        vec3 c = mix(body, sky, clamp(fres, 0., 1.)) + min(uSunCol * spec * shade * (.25 + fres), vec3(5.));
        // foam: on breaking crests, in streaks down the wind, along the hull and on the shore
        vec2 along = vec2(dot(vP, uWindDir), dot(vP, vec2(-uWindDir.y, uWindDir.x))); vec4 fa = texture2D(uFoam, vP * .057 + wd * .006), fb = texture2D(uFoam, vP * .17 + slope * .05); float st = texture2D(uFoam, along.yx * vec2(.034, .010).yx + r1.xy * .06).b;
        float br = vFold + (r1.z - .5) * .34 + (r2.z - .4) * .2; float cap = smoothstep(.34, .72, br), trail = smoothstep(.02, .5, br) * .55; float pat = max(fa.r, fb.r * .8);
        float foam = max(cap * (.25 + .95 * max(pat, fb.g)), trail * pat * fa.g) * uFoamK + st * smoothstep(.15, 1., pat) * .5 * uFoamK * smoothstep(.6, 2.4, uAmp);
        float side = smoothstep(-2.6 - uAmp * .5, -.05, -max(gap, 0.)) * (.35 + .65 * fb.g) * max(pat, .25); foam = max(foam, side * uWake);
        float wake = (1. - smoothstep(1.5, 7. + max(-L.x - 20., 0.) * .12, abs(L.z))) * smoothstep(17., 24., -L.x) * exp(-max(-L.x - 20., 0.) * .018) * uShipOn; foam = max(foam, wake * pat * fa.g * uWake * 1.1);
        float surf = 0.; if (vGround > -9.) { float dep = max(vW.y - vGround, 0.), ph = dep * 1.55 + uSea * .75 + fa.g * 2.2 + (texture2D(uNoise, vP * .009).r - .5) * 9.; float line = pow(.5 + .5 * sin(ph), 5.) * smoothstep(-5.5, -.8, -dep) , wash = smoothstep(-.42, -.04, -dep);
          foam = max(foam, max(line * (.12 + .9 * pat), wash * (.35 + .6 * pat)) * uFoamK); }
        if (uSurf > 0.) { // breakers far off: depth read for each pixel, because the mesh is coarse there
          float g = -texture2D(uGround, clamp((vP - uPlace.xy) / uPlace.z + .5, .003, .997)).r, n1 = texture2D(uNoise, vP * .0065 + uSea * .0012).r, n2 = texture2D(uNoise, vP * vec2(.004, .019)).g, w = g * 2.1 + n1 * 5. + uSea * .35;
          surf = pow(.5 + .5 * sin(w), 6.) * smoothstep(.4, .62, n2) * smoothstep(.3, 1.4, g) * (1. - smoothstep(5., 8., g)); }
        foam = clamp(foam, 0., 1.); vec3 ln = uLampPos - vW; float ld = dot(ln, ln) + .5; vec3 lamp = uLampCol / ld * clamp(dot(n, ln) / sqrt(ld), 0., 1.);
        float sun = clamp(dot(n, uSun) * .8 + .2, 0., 1.) * shade; vec3 fc = uFoamCol * (.62 + .38 * n.y) + uSunCol * .20 * sun + lamp * .5 + uFlash.w * .10;
        c = mix(c, fc * (.72 + .4 * fb.g), foam * .94); c += lamp * (.05 + pow(clamp(dot(R, normalize(ln)), 0., 1.) + 1e-4, 22.) * 1.6);
        c = mix(c, hazeAt(v), 1. - exp(-pow(dist / uFar, 1.4))); c = mix(c, uFoamCol * 1.15, surf * uSurf); gl_FragColor = vec4(min(c, vec3(12.)), 1.); ${OUT} }`,
  });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = -1; return o;
}

// ---------------------------------------------------------------- surfaces
const plank = (n, a, b, seamCol, seam, wear) => `float n = ${n}.; vec2 p = vec2(uv.x * 2., uv.y * n); float id = floor(p.y), k = h21(vec2(mod(id, n), 3.7)), k2 = h21(vec2(mod(id, n) + .5, floor(fract(uv.x + k) * 2.) + 1.)); vec2 f = vec2(fract(p.x + k * 2.), fract(p.y));
  float g = fbm(uv + k2, vec2(5., ${n * 9}.), 4), grain = fbm(uv + k2 * .7, vec2(7., ${n * 15}.), 3), blot = fbm(uv, 5., 5); float e = min(f.y, 1. - f.y), s = 1. - smoothstep(.0, ${seam}, e), butt = 1. - smoothstep(.0, .008, min(f.x, 1. - f.x));
  float px = min(abs(f.x - .03), abs(f.x - .97)) * ${(n / 2).toFixed(1)}, pg = 1. - smoothstep(.05, .08, length(vec2(px, abs(f.y - .5) - .22))); s = max(s, butt);
  h = g * .22 + grain * .10 - s * .5 + sqrt(max(e, 0.)) * .25 + k2 * .1; r = .80 + .15 * grain - .1 * s; col = mix(${a}, ${b}, clamp(g * .55 + k2 * .5 + (blot - .5) * ${wear}, 0., 1.)) * (.82 + .3 * grain); col = mix(col, ${seamCol}, max(s * .9, pg * .5));`;
const SURFACES = {
  hull: [plank(10, 'srgb(40., 29., 22.)', 'srgb(92., 68., 48.)', 'srgb(12., 9., 8.)', '.09', '1.1'), 1.5],
  deck: [plank(9, 'srgb(116., 90., 62.)', 'srgb(178., 148., 108.)', 'srgb(30., 23., 18.)', '.05', '.8'), 1.3],
  wood: ['float g = fbm(uv, vec2(3., 40.), 5), k = fbm(uv + .3, vec2(2., 9.), 3); h = g * .4; r = .84; col = mix(srgb(70., 48., 32.), srgb(136., 100., 68.), g * .6 + k * .4);', 1],
  sail: ['float s = fract(uv.x * 4.), sm = 1. - smoothstep(.0, .03, min(s, 1. - s)), t = fract(uv.y * 4.), tm = 1. - smoothstep(.0, .025, min(t, 1. - t)); float w = fbm(uv, vec2(150., 150.), 2), st = fbm(uv, vec2(4., 7.), 5); h = w * .1 + max(sm, tm) * .25 + st * .2; r = .94; col = mix(srgb(188., 170., 136.), srgb(228., 214., 184.), st * .9 + w * .2) * (1. - .28 * sm - .22 * tm);', 1.2],
  rope: ['float a = fract(uv.x * 16. + uv.y * 2.), b = abs(a - .5) * 2.; h = (1. - b * b) * .35 + fbm(uv, 40., 2) * .1; r = .95; col = mix(srgb(104., 86., 60.), srgb(150., 126., 88.), 1. - b * b) * (.85 + .3 * fbm(uv, 9., 3));', 1.2],
  rock: ['float a = fbm(uv, 5., 6), y = fbm(uv + .4, vec2(4., 26.), 4), c = 1. - smoothstep(.0, .12, cells(uv + .05 * a, 7.).y - cells(uv + .05 * a, 7.).x); h = a * .8 + y * .3 - c * .25; r = .95; col = mix(srgb(150., 132., 106.), srgb(214., 198., 168.), a * .7 + y * .4) * (1. - .4 * c);', 1.8],
  land: ['float a = fbm(uv, 6., 6), g = fbm(uv + .3, 70., 3); vec3 pb = cells(uv, 38.); float peb = (1. - smoothstep(.08, .2, pb.x)) * step(.86, pb.z); h = a * .7 + g * .12 + peb * .2; r = .97; col = vec3(.62 + .34 * a + .22 * (g - .5)) * (1. - .25 * peb);', 1.5],
  cloth: ['float a = fbm(uv, vec2(60., 60.), 2), b = fbm(uv, 6., 4); h = a * .15 + b * .2; r = .95; col = vec3(.80 + .16 * a + .10 * b);', 1],
};

/** Everything on the ship can be wet, can be broken away at the stern, and fades into the haze. */
function dress(mat, id, U, { ship = false, deck = false, soft = false } = {}) {
  return patch(mat, id, {
    uniforms: U, vertexHead: 'varying vec3 vHz, vSh;', fragmentHead: `varying vec3 vHz, vSh; uniform float uFar, uWet, uBreak; uniform sampler2D uNoise; ${SKY}`,
    vertex: { project_vertex: '@\n { vec4 hw = vec4(transformed, 1.);\n #ifdef USE_INSTANCING\n hw = instanceMatrix * hw;\n #endif\n vSh = hw.xyz; vHz = (modelMatrix * hw).xyz; }' },
    fragment: {
      map_fragment: `${ship ? 'if (uBreak > -30.) { float bn = texture2D(uNoise, vec2(vSh.y * .11 + vSh.z * .05, vSh.z * .013)).r - .5, bp = h1s(floor(vSh.y * 2.6) + floor(vSh.z * 1.4) * 7.) - .5; if (vSh.x < uBreak + bn * 9. + bp * 2.6 + clamp(vSh.y - 1., 0., 3.) * .5) discard; }\n' : ''}@
        { float wp = ${deck ? 'smoothstep(.42, .60, texture2D(uNoise, vSh.xz * .083).r + texture2D(uNoise, vSh.xz * .31).r * .18 - .06)' : '.35'}; diffuseColor.rgb *= mix(1., mix(.74, .5, wp), uWet);${id === 'hull' ? ' if (!gl_FrontFacing) diffuseColor.rgb *= .35;' : ''} }`,
      roughnessmap_fragment: `@ { float wp = ${deck ? 'smoothstep(.42, .60, texture2D(uNoise, vSh.xz * .083).r + texture2D(uNoise, vSh.xz * .31).r * .18 - .06)' : '.3'}; roughnessFactor = mix(roughnessFactor, ${soft ? '.78' : 'mix(.55, .14, wp)'}, uWet); }`,
      lights_fragment_end: '@\n { vec3 hs = max(reflectedLight.directSpecular, vec3(0.)); reflectedLight.directSpecular = hs / (1. + 1.4 * max(hs.r, max(hs.g, hs.b))); }',
      opaque_fragment: '@\n { vec3 hd = vHz - cameraPosition; gl_FragColor.rgb = mix(min(gl_FragColor.rgb, vec3(3.)), hazeAt(hd), 1. - exp(-pow(length(hd) / uFar, 1.4))); }',
    },
  });
}

async function makeMaterials(baker, tier, own, U) {
  const size = TIERS[tier].tex, S = {};
  for (const [k, [body, relief]] of Object.entries(SURFACES)) { S[k] = baker.surface(['hull', 'deck'].includes(k) ? size : size / 2, body, relief); await breathe(); }
  const std = (s, o = {}) => new T.MeshStandardMaterial({ map: s?.map ?? null, normalMap: s?.normalMap ?? null, roughnessMap: s?.orm ?? null, roughness: 1, metalness: 0, ...o });
  const ship = (m, id, o) => { const h = 'float h1s(float n){ return fract(sin(n * 91.7) * 4375.5); }\n'; dress(m, id, U, { ship: true, ...o }); const p = m.userData.patches.at(-1); p.fragmentHead = h + p.fragmentHead; return m; };
  const M = {
    hull: ship(std(S.hull, { side: T.DoubleSide }), 'hull'), deck: ship(std(S.deck, { side: T.DoubleSide }), 'deck', { deck: true }),
    wood: ship(std(S.wood), 'ship'), wale: ship(std(S.wood, { color: 0x9a7a60 }), 'ship'), red: ship(std(S.wood, { color: 0xe0563c }), 'ship'), panel: ship(std(S.wood, { color: 0xf0c069 }), 'ship'),
    rope: ship(std(S.rope), 'ship'), sail: ship(translucent(std(S.sail, { side: T.DoubleSide }), 0.9), 'cloth', { soft: true }), scarlet: ship(translucent(std(S.sail, { side: T.DoubleSide, color: 0xc62a20 }), 0.8), 'cloth', { soft: true }),
    gold: ship(std(S.cloth, { color: 0xd99a35, metalness: 0.1, roughness: 0.5, emissive: 0x7a4a10, emissiveIntensity: 0.26 }), 'ship'), lead: ship(new T.MeshStandardMaterial({ color: 0x5f666b, roughness: 0.6, metalness: 0.5 }), 'ship'),
    bread: ship(std(S.cloth, { color: 0xb98247 }), 'cloth', { soft: true }), clay: ship(std(S.cloth, { color: 0xb5704a }), 'ship'), boat: ship(std(S.deck, { color: 0xffe2b4, emissive: 0x3a3022, emissiveIntensity: 0.5, side: T.DoubleSide }), 'ship'), crumb: ship(std(S.cloth, { color: 0xf0dcae, emissive: 0x6a5638, emissiveIntensity: 0.5 }), 'cloth', { soft: true }), bronze: ship(new T.MeshStandardMaterial({ color: 0x8a5f32, roughness: 0.55, metalness: 0.4, side: T.DoubleSide }), 'ship'), cable: ship(std(S.rope, { color: 0xffffff, emissive: 0x4a4434, emissiveIntensity: 0.8 }), 'ship'), bale: ship(std(S.cloth, { color: 0x8f7a5c }), 'cloth', { soft: true }), sack: ship(std(S.cloth, { color: 0xc4a878 }), 'cloth', { soft: true }), dark: ship(new T.MeshStandardMaterial({ color: 0x120d0a, roughness: 1 }), 'ship'),
    // things on land or in the water
    stone: dress(std(S.rock), 'land', U), spar: dress(std(S.wood), 'land', U), house: dress(std(S.rock, { color: 0xffe9cf }), 'land', U), roof: dress(std(S.rock, { color: 0xc8714c }), 'land', U), bush: dress(new T.MeshStandardMaterial({ color: 0x5c6338, roughness: 1, flatShading: true }), 'land', U),
    folk: dress(std(S.cloth, { vertexColors: true }), 'folk', U, { soft: true }),
    land: patch(dress(std(S.land, { vertexColors: true }), 'soil', U, { soft: true }), 'hills', { fragment: { color_fragment: '@ { float big = texture2D(uNoise, vHz.xz * .0047).r, mid = texture2D(uNoise, vHz.xz * .021 + .4).g, bed = texture2D(uNoise, vec2(vHz.x * .0013 + vHz.z * .0011, vHz.y * .034)).r; diffuseColor.rgb *= (.55 + .75 * big + .5 * mid) * mix(1., .55 + .9 * bed, smoothstep(6., 40., vHz.y)); }' } }),
  };
  // the tint of a person colours the clothes only
  patch(M.folk, 'tint', { vertexHead: 'attribute float aTint;', vertex: { color_vertex: 'vColor = color;\n#ifdef USE_INSTANCING_COLOR\n vColor.rgb *= mix(vec3(1.), instanceColor.rgb, aTint);\n#endif' } });
  M.deck.normalScale.set(0.55, 0.55); M.folk.envMapIntensity = 0.8; M.folk.normalScale.set(0.35, 0.35);
  Object.values(M).forEach((m) => own.add(m));
  return M;
}

// ---------------------------------------------------------------- shapes
/** Grid (nu x nv) from a function of u and v in 0..1 that returns [x, y, z, texture u, texture v]. */
function sheet(nu, nv, f, flip = false) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv); pos.push(p[0], p[1], p[2]); uv.push(p[3] ?? i / nu, p[4] ?? j / nv); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; flip ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Timber of w x h along a path, with sharp edges. */
function beam(pts, w, h, up = V(0, 1, 0)) {
  const P = pts.map((p) => (p.isVector3 ? p : V(...p))), pos = [], nor = [], uv = [], idx = [], t = V(0, 0, 0), s = V(0, 0, 0), n = V(0, 0, 0); let len = 0;
  const side = [[1, 1, 1, -1, 1, 0], [1, -1, -1, -1, 0, -1], [-1, -1, -1, 1, -1, 0], [-1, 1, 1, 1, 0, 1]];
  P.forEach((p, i) => { t.subVectors(P[Math.min(i + 1, P.length - 1)], P[Math.max(i - 1, 0)]).normalize(); s.crossVectors(t, up).normalize(); n.crossVectors(s, t); if (i) len += p.distanceTo(P[i - 1]);
    for (const [a, b, c, d, x, y] of side) for (const [q, e] of [[a, b], [c, d]]) { pos.push(p.x + s.x * q * w / 2 + n.x * e * h / 2, p.y + s.y * q * w / 2 + n.y * e * h / 2, p.z + s.z * q * w / 2 + n.z * e * h / 2); nor.push(s.x * x + n.x * y, s.y * x + n.y * y, s.z * x + n.z * y); uv.push(len / 2.5, (q * e + 1) * 0.06 + (x ? 0.1 : 0.4)); } });
  for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 8 + k * 2, b = a + 8; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  for (const [o, f] of [[0, 0], [(P.length - 1) * 8, 1]]) idx.push(...(f ? [o, o + 2, o + 4, o, o + 4, o + 6] : [o, o + 4, o + 2, o, o + 6, o + 4]));
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}
/** Round spar or horn whose thickness changes along the way. */
function spar(pts, radius, n = 16, sides = 10) {
  const g = tube(pts, 1, n, sides), p = g.attributes.position, nn = g.attributes.normal, uv = g.attributes.uv, len = new T.CatmullRomCurve3(pts.map((q) => (q.isVector3 ? q : V(...q)))).getLength();
  for (let i = 0; i < p.count; i++) { const r = radius(Math.floor(i / (sides + 1)) / n) - 1; p.setXYZ(i, p.getX(i) + nn.getX(i) * r, p.getY(i) + nn.getY(i) * r, p.getZ(i) + nn.getZ(i) * r); uv.setXY(i, uv.getX(i) * len / 3, uv.getY(i) * 0.5); }
  return g;
}
/** Rope from a to b that hangs by `sag`. */
function rope(a, b, r = 0.035, sag = 0, n = sag ? 10 : 1, sides = 5) {
  const pts = Array.from({ length: Math.max(n, 2) + 1 }, (_, i) => { const t = i / Math.max(n, 2); return V(mix(a[0], b[0], t), mix(a[1], b[1], t) - sag * 4 * t * (1 - t), mix(a[2], b[2], t)); });
  return ropePath(pts, r, Math.max(n, 2), sides);
}
function ropePath(pts, r, n = pts.length * 3, sides = 5) { const g = tube(pts, r, n, sides), c = new T.CatmullRomCurve3(pts.map((p) => (p.isVector3 ? p : V(...p)))), uv = g.attributes.uv, l = c.getLength(); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * l / Math.max(r * 14, 0.4), uv.getY(i)); return g; }

// ---------------------------------------------------------------- the ship
/** Point on the hull at x and height share v (0 keel, 1 rail), pushed out by `o`. side: 1 starboard, -1 port. */
const onHull = (x, v, side, o = 0) => { const k = keelY(x), y = mix(k, railY(x), v); return V(x, y, side * (hullHalf(x, y) + o)); };
const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => mix(a, b, i / n));
const YARD = { x: 1.4, y: 21.5 };

function hullBody(b, M) {
  for (const s of [1, -1]) {
    // stations crowd toward the ends, where the shape turns fast
    const X = (u) => -HALF * Math.cos(u * PI);
    b.add(sheet(56, 14, (u, v) => { const x = X(u), k = keelY(x), y = mix(k, railY(x), v); return [x, y, s * hullHalf(x, y), x / 9, v * 1.15]; }, s < 0), M.hull);
    b.add(sheet(50, 2, (u, v) => { const x = X(0.02 + u * 0.96), d = deckY(x, BEAM) - 0.1, y = mix(d, railY(x), v); return [x, y, s * Math.max(hullHalf(x, y) - 0.16, 0), x / 8, v * 0.14]; }, s > 0), M.wood); // inside of the bulwark
    for (const [v, w, h] of [[0.70, 0.2, 0.26], [0.835, 0.24, 0.3]]) b.add(beam(steps(-21.9, 22, 44).map((x) => onHull(x, v, s, 0.04)), w, h), M.wale);
    b.add(beam(steps(-22.1, 22.2, 44).map((x) => onHull(x, 0.93, s, 0.0)), 0.07, 0.36), M.red);
    b.add(beam(steps(-22.4, 22.45, 50).map((x) => { const p = onHull(x, 1, s, -0.06); p.y += 0.05; return p; }), 0.36, 0.13), M.wood);
    for (const x of [-11, -6.5, -2, 3.5, 8, 12.5]) b.add(softBox(0.3, 0.3, 0.7, 0.03), M.wood, { p: [x, mix(keelY(x), railY(x), 0.765), s * (halfBeam(x) + 0.05)] }); // ends of the deck beams
    for (let x = -18; x <= 18; x += 1.5) b.add(softBox(0.13, 1.1, 0.12, 0.02), M.wood, { p: [x, railY(x) - 0.55, s * (halfBeam(x) - 0.21)] }); // stanchions
    // painted panel beside the stem: a plain wreath, no figure
    const c = onHull(18.7, 0.86, s, 0.08), d = onHull(19.9, 0.86, s, 0.08), a = -Math.atan2(d.z - c.z, d.x - c.x); c.lerp(d, 0.5);
    b.add(softBox(1.9, 1.05, 0.08, 0.03), M.panel, { p: [c.x, c.y + 0.12, c.z], r: [s * 0.18, a, 0] }); b.add(new T.TorusGeometry(0.33, 0.07, 6, 20), M.red, { p: [c.x, c.y + 0.12, c.z + s * 0.05], r: [s * 0.18, a, 0] });
  }
  b.add(sheet(56, 8, (u, v) => { const x = -22 + u * 44.2, w = Math.max(Math.min(halfBeam(x) - 0.14, hullHalf(x, deckY(x, BEAM)) - 0.08), 0), z = mix(-w, w, v); return [x, deckY(x, z), z, x / 7, z / 4.5]; }), M.deck);
  b.add(beam(steps(-21.4, 21.6, 40).map((x) => V(x, keelY(x) - 0.12, 0)), 0.4, 0.5), M.wale);
  b.add(spar([[21.6, 3.6, 0], [22.6, 5.6, 0], [23.3, 7.2, 0], [23.1, 8, 0], [22.6, 7.9, 0]], (t) => mix(0.3, 0.14, t), 14, 8), M.wale); // stem post
}
/** Gilded goose neck above the stern post. */
function goose(b, M) {
  b.add(spar([[-21.9, 5.2, 0], [-22.9, 7.2, 0], [-23.3, 9.1, 0], [-22.9, 10.8, 0], [-21.8, 11.9, 0], [-20.7, 11.9, 0], [-20.1, 11.2, 0]], (t) => mix(0.46, 0.17, smooth(0, 0.85, t)), 30, 12), M.gold);
  b.add(new T.SphereGeometry(1, 14, 10), M.gold, { p: [-20.05, 11.15, 0], r: [0, 0, -0.75], s: [0.42, 0.25, 0.23] }); b.add(new T.ConeGeometry(0.17, 0.5, 10), M.gold, { p: [-19.7, 10.77, 0], r: [0, 0, -PI / 2 - 0.8] });
  for (const s of [1, -1]) for (let i = 0; i < 4; i++) b.add(spar([[-21.6, 5.6 + i * 0.1, s * 0.3], [-22.6 - i * 0.35, 6.6 + i * 0.32, s * 0.55], [-23.7 - i * 0.4, 8 + i * 0.35, s * 0.4]], (t) => 0.2 * (1 - t * 0.85), 8, 6), M.gold); // tail feathers
}
const CABIN = { x0: -18.6, x1: -13, h: 2.15 }, roofY = 3.15 + CABIN.h;
function cabin(b, M) {
  const { x0, x1 } = CABIN, w = (x) => halfBeam(x) - 1.35;
  for (const s of [1, -1]) b.add(sheet(8, 4, (u, v) => { const x = mix(x0, x1, u); return [x, mix(deckY(x) - 0.2, roofY, v), s * w(x), x / 5, v * 0.33]; }, s < 0), M.deck);
  for (const [x, f] of [[x1, false], [x0, true]]) b.add(sheet(4, 4, (u, v) => [x, mix(2.4, roofY, v), mix(w(x), -w(x), u), v * 0.3, u * 1.6], f), M.deck);
  b.add(sheet(8, 6, (u, v) => { const x = mix(x0 - 0.35, x1 + 0.45, u), z = mix(-1, 1, v) * (w(x) + 0.35); return [x, roofY + 0.2 - z * z * 0.012, z, x / 7, z / 4.5]; }), M.deck);
  b.add(beam([[x1 + 0.45, roofY + 0.08, -w(x1) - 0.35], [x1 + 0.45, roofY + 0.08, w(x1) + 0.35]], 0.1, 0.24), M.red); for (const s of [1, -1]) b.add(beam(steps(x0 - 0.35, x1 + 0.45, 6).map((x) => V(x, roofY + 0.08, s * (w(x) + 0.35))), 0.1, 0.24), M.red);
  b.add(softBox(0.06, 1.55, 0.85, 0.02), M.dark, { p: [x1 + 0.02, 3.6, 0.9] }); b.add(softBox(0.1, 1.7, 0.1, 0.02), M.wood, { p: [x1 + 0.05, 3.65, 0.42] }); b.add(softBox(0.1, 1.7, 0.1, 0.02), M.wood, { p: [x1 + 0.05, 3.65, 1.38] }); b.add(softBox(0.1, 0.1, 1.1, 0.02), M.wood, { p: [x1 + 0.05, 4.5, 0.9] });
  // railing on the roof, and a light one round the stern
  const rail = (pts, h, step = 1) => { b.add(beam(pts.map((p) => V(p.x, p.y + h, p.z)), 0.09, 0.08), M.wood); for (let i = 0; i < pts.length; i += step) b.add(softBox(0.08, h, 0.08, 0.015), M.wood, { p: [pts[i].x, pts[i].y + h / 2, pts[i].z] }); };
  for (const s of [1, -1]) { rail(steps(x0 - 0.2, x1 + 0.3, 5).map((x) => V(x, roofY + 0.1, s * (w(x) + 0.25))), 0.85); rail(steps(-22, -18.8, 4).map((x) => V(x, railY(x), s * (halfBeam(x) + 0.05))), 0.7); }
  rail([V(x0 - 0.2, roofY + 0.12, -2.8), V(x0 - 0.2, roofY + 0.12, 0), V(x0 - 0.2, roofY + 0.12, 2.8)], 0.85);
}
function mastAndStays(b, M) {
  b.add(spar([[2, -1, 0], [2, 12, 0], [2, 29, 0]], (t) => mix(0.44, 0.2, t), 14, 12), M.wood);
  for (const y of [5, 9, 13, 17, 21, 25]) b.add(new T.TorusGeometry(0.42 - y * 0.007, 0.05, 5, 14), M.rope, { p: [2, y, 0], r: [PI / 2, 0, 0] });
  b.add(softBox(0.8, 0.5, 0.8, 0.1), M.wood, { p: [2, 28, 0] }); b.add(softBox(1.5, 0.35, 1.5, 0.05), M.wood, { p: [2, 2.75, 0] });
  b.add(rope([2, 27.8, 0.35], [22.72, 5.95, 0.12], 0.075, 0.4), M.rope); for (const o of [-0.1, 0, 0.1]) b.add(new T.TorusGeometry(0.28, 0.06, 5, 14), M.rope, { p: [22.75 + o * 0.45, 5.92 + o, 0], r: [PI / 2, -0.42, 0] });
  for (const s of [1, -1]) { for (const x of [-3.4, -1.7, 0, 3.6]) { const z = s * (halfBeam(x) - 0.05), y = railY(x); b.add(rope([2, 27.3, s * 0.15], [x, y + 1.3, z], 0.045), M.rope); for (const q of [0.05, 1.15]) b.add(new T.SphereGeometry(0.15, 8, 6), M.wood, { p: [x, y + q + 0.1, z], s: [1, 1.25, 0.5] }); for (const o of [-0.08, 0.08]) b.add(rope([x + o, y + 0.15, z], [x + o, y + 1.25, z], 0.018), M.rope); } }
  // hatch, windlass and rope coils
  b.add(softBox(4, 0.42, 3.6, 0.05), M.wood, { p: [8.6, 2.85, 0] }, 0.3); b.add(softBox(3.7, 0.1, 3.3, 0.03), M.deck, { p: [8.6, 3.1, 0] }, 0.14);
  b.add(new T.CylinderGeometry(0.24, 0.24, 3, 12), M.wood, { p: [13.4, 3.7, 0], r: [PI / 2, 0, 0] }, 0.3); for (const s of [1, -1]) b.add(softBox(0.35, 1.3, 0.25, 0.04), M.wood, { p: [13.4, 3.4, s * 1.4] });
  for (const [x, z, r] of [[-10.6, -4.3, 0.42], [4.7, 4.4, 0.4], [-3, -4.7, 0.36], [11.4, -3.3, 0.45]]) for (let i = 0; i < 4; i++) b.add(new T.TorusGeometry(r - i * 0.03, 0.055, 5, 18), M.rope, { p: [x, deckY(x, z) + 0.06 + i * 0.09, z], r: [PI / 2, 0, i] });
}
/** Ropes from the masthead to the after rail; when the stern has gone they hang down the mast. */
function backStays(b, M, slack) { for (const s of [1, -1]) b.add(slack ? ropePath([[2, 27.6, s * 0.2], [0.9, 20, s * 0.7], [0.5, 12, s * 1.1], [0.1, 5, s * 1.5], [-0.6, 2.9, s * 2], [-2.4, 2.75, s * 2.3]], 0.055, 30, 5) : rope([2, 27.6, s * 0.2], [-11.6, railY(-11.6), s * halfBeam(-11.6)], 0.055, 0.5), M.rope); }
/** Square sail, hung from its yard at y = 0. gather: 0 fully set, 1 furled. The cloth bunches between the brails. */
function squareSail(w, h, gather, belly, nu = 48, nv = 26, brails = 8) {
  return sheet(nu, nv, (u, v) => {
    const a = u * 2 - 1, s = Math.abs(Math.sin(u * brails * PI)), drop = h * (1 - gather), bag = gather * (0.5 + 1.5 * s) * h * 0.1;
    const fold = gather * v * (0.5 * Math.sin(v * 26 + Math.sin(u * 9) * 1.4) * (0.45 + 0.55 * s) + 0.3 * Math.sin(v * 41 + u * 13));
    return [belly * Math.sin(Math.min(v * 1.12, 1) * PI * 0.72) * (1 - a * a * 0.55) + belly * 0.22 * s * v + fold, -v * drop - bag * v, a * w / 2 * (1 - 0.05 * v), u * w / 6, v * h / 6];
  });
}
/** Main yard with its sail. turn: braced round the mast. */
function mainRig(b, M, { gather, belly, turn = 0, top = false }) {
  const B = new T.Matrix4().makeRotationY(turn).setPosition(YARD.x, YARD.y, 0), add = (g, m, p = {}) => b.add(g, m, B.clone().multiply(matrix(p)));
  add(spar([[0, 0.3, -13], [0, 0, 0], [0, 0.3, 13]], (t) => mix(0.27, 0.12, Math.abs(t - 0.5) * 2), 16, 8), M.wood); for (const z of [-2.6, -1.3, 0, 1.3, 2.6]) add(new T.TorusGeometry(0.29, 0.06, 5, 12), M.rope, { p: [0, 0, z] });
  add(squareSail(24, 15.5, gather, belly), M.sail, { p: [0.15, -0.2, 0] });
  for (let i = 0; i <= 8; i++) { const z = (i / 8) * 24 - 12, d = 15.5 * (1 - gather); add(ropePath([[-0.25, 0.1, z], [belly * 0.35 + 0.1, -d * 0.35, z * 0.985], [belly * 0.6 + 0.2, -d * 0.7, z * 0.965], [belly * 0.3 + 0.15, -d, z * 0.95]], 0.03, 12, 4), M.rope); if (i % 2 === 0) add(rope([-0.3, 0.1, z], [-0.4, 6.4, 0], 0.03), M.rope); if (i % 2) add(rope([-0.25, 0.1, z], [-9, -17.6, z * 0.32], 0.022, 0.8), M.rope); }
  for (const s of [1, -1]) { b.add(rope(V(0, 0.2, s * 12.6).applyMatrix4(B).toArray(), [-11.9, railY(-11.9) + 0.1, s * (halfBeam(-11.9) - 0.05)], 0.035, 1.4), M.rope); add(rope([0.2, -15.5 * (1 - gather) - 0.6, s * 11.2], [-9, -17.4, s * 5.2], 0.035, 0.8), M.rope); }
  if (top) for (const s of [1, -1]) add(sheet(14, 10, (u, v) => { const z = s * mix(0.25, 11.6 * v + 0.25, u); return [0.9 * Math.sin(u * PI) * Math.sin(v * PI * 0.9), mix(6.0, 0.55, v), z, z / 6, v]; }, s < 0), M.scarlet);
}
/** The yard and the sail after they were lowered (27:17): lashed along the port rail. */
function loweredRig(b, M) {
  const y = 4.75, z = -4.35; b.add(spar([[-11.5, y + 0.15, z - 0.1], [1, y, z], [14, y + 0.4, z + 0.35]], (t) => mix(0.27, 0.13, Math.abs(t - 0.5) * 2), 16, 8), M.wood);
  b.add(spar([[-10.2, y - 0.28, z + 0.12], [-7, y - 0.42, z + 0.22], [-3, y - 0.36, z + 0.16], [1, y - 0.5, z + 0.24], [5, y - 0.36, z + 0.2], [9, y - 0.4, z + 0.34], [12.5, y - 0.1, z + 0.4]], (t) => 0.2 + 0.32 * Math.abs(Math.sin(t * PI * 8)) ** 0.5 * Math.sin(Math.min(1, t * 1.05) * PI) ** 0.3, 64, 12), M.sail);
  for (let i = 0; i <= 8; i++) b.add(new T.TorusGeometry(0.42, 0.045, 5, 12), M.rope, { p: [-10.2 + i * 2.83, y - 0.2, z + 0.12], r: [0, PI / 2, 0], s: [0.9, 1.15, 1] });
  for (const x of [-8, 10]) b.add(softBox(0.22, 2.3, 0.22, 0.03), M.wood, { p: [x, 3.6, z + 0.1] });
}
/** Short mast that leans over the bow with a small square sail. */
function foreRig(b, M, set) {
  const a = [15.8, 3.2, 0], e = [22.6, 11, 0]; b.add(spar([a, [19.2, 7.1, 0], e], (t) => mix(0.26, 0.14, t), 8, 10), M.wood);
  const c = V(21.7, 10, 0), B = matrix({ p: [c.x + 0.2, c.y, 0], r: [0, 0, set ? 0.2 : 0] }), add = (g, m, p = {}) => b.add(g, m, B.clone().multiply(matrix(p)));
  add(spar([[0, 0, -3.3], [0, 0, 0], [0, 0, 3.3]], (t) => mix(0.13, 0.07, Math.abs(t - 0.5) * 2), 8, 8), M.wood); add(squareSail(6, 5.2, set ? 0.02 : 0.86, set ? 1.7 : 0.15, 24, 16, 4), M.sail, { p: [0.1, -0.1, 0] });
  for (const s of [1, -1]) { b.add(rope([c.x, c.y, s * 3.2], [13, 4.6, s * 4.6], 0.03, set ? 0.15 : 0.6), M.rope); if (set) b.add(rope([c.x + 1.2, c.y - 5, s * 2.9], [15, 4.7, s * 4], 0.035, 0.1), M.rope); b.add(rope([22.4, 10.8, 0], [15.5, 5.1, s * 4], 0.035), M.rope); }
}
function steering(b, M, up) {
  for (const s of [1, -1]) {
    const z = s * (halfBeam(-18.4) + 0.42), t = new T.Matrix4().makeRotationY(up ? -s * 0.185 : 0).setPosition(-18.4, up ? 3.3 : 4.6, z + (up ? s * 0.12 : 0)).multiply(matrix({ r: [0, 0, up ? 1.5 : -0.34] })), add = (g, m, p) => b.add(g, m, t.clone().multiply(matrix(p)));
    add(new T.CylinderGeometry(0.14, 0.17, 9.4, 10), M.wood, { p: [0, -2.6, 0] }); add(softBox(1.25, 4.4, 0.13, 0.06), M.wale, { p: [-0.22, -5.4, 0] }, 0.4); if (!up) add(new T.CylinderGeometry(0.05, 0.06, 2.6, 8), M.wood, { p: [0, 1.75, -s * 1.2], r: [PI / 2, 0, 0] });
    b.add(softBox(0.7, 0.3, 0.9, 0.05), M.wood, { p: [-18.4, up ? 3.4 : 4.5, z - s * 0.25] }); for (const y of up ? [3.1, 3.6] : [4.3, 4.9]) b.add(new T.TorusGeometry(0.26, 0.05, 5, 12), M.rope, { p: [-18.4, y, z], r: [PI / 2, 0, 0] });
  }
}
/** Four cables passed under the hull and drawn tight across the deck. */
function underGirding(b, M) {
  for (const x of [-10.8, -2.6, 5, 10.2]) for (const o of [0, 0.17]) {
    const pts = []; for (const s of [1, -1]) for (const v of steps(s > 0 ? 1.02 : 0, s > 0 ? 0 : 1.02, 14)) { const p = onHull(x + o, Math.min(v, 1), s, 0.12); if (v > 1) p.y += 0.12; pts.push(p); }
    b.add(ropePath(pts, 0.085, 40, 5), M.rope); const y = railY(x) + 0.17, z = halfBeam(x) + 0.02; for (const s of [1, -1]) b.add(ropePath([[x + o, y, s * z], [x + o, y - 0.3, s * (z - 0.42)], [x + o, deckY(x) + 0.12, s * (z - 0.75)], [x + o, deckY(x) + 0.1, 0]], 0.05, 14, 5), M.rope);
  }
  for (const x of [-10.8, -2.6, 5, 10.2]) b.add(new T.CylinderGeometry(0.05, 0.05, 1.5, 8), M.wood, { p: [x + 0.1, deckY(x) + 0.2, 0], r: [PI / 2, 0, 0.6] });
}
function anchorShape(b, M, place) {
  const t = matrix(place), add = (g, m, p = {}, uv = 0.3) => b.add(g, m, t.clone().multiply(matrix(p)), uv);
  add(softBox(0.2, 3.2, 0.24, 0.04), M.wood, { p: [0, 0, 0] }); add(softBox(2, 0.24, 0.26, 0.06), M.lead, { p: [0, 1.2, 0] });
  for (const s of [1, -1]) { add(softBox(0.2, 1.5, 0.2, 0.04), M.wood, { p: [0, -1.05, s * 0.5], r: [s * 0.75, 0, 0] }); add(new T.ConeGeometry(0.13, 0.5, 6), M.lead, { p: [0, -0.42, s * 1.07], r: [s * 0.75, 0, 0] }); }
  add(new T.TorusGeometry(0.16, 0.05, 6, 12), M.rope, { p: [0, 1.7, 0] });
}
/** Where the four cables leave the stern and where they go under water. */
const CABLES = [[-3.2, -13], [-1.35, -4.6], [1.35, 4.6], [3.2, 13]].map(([z, far]) => { const x = -HALF + Math.abs(z) * 0.95 - 0.1; return [[x + 1.2, railY(x) + 0.15, z * 0.95], [x - 0.15, railY(x) + 0.14, z], [-66, -9, far * 2.1]]; });
function sternCables(b, M, slack) { for (const [i, c, o] of CABLES) { b.add(rope(c, o, 0.13, slack, 16, 7), M.cable); b.add(rope(i, c, 0.13), M.cable); b.add(softBox(0.36, 0.7, 0.36, 0.05), M.wood, { p: [i[0] + 0.3, i[1] - 0.2, i[2]] }); b.add(rope(i, [-19.4, deckY(-19.4) + 0.3, i[2] * 0.8], 0.11), M.cable); } }
/** The ship's boat, 6 m, open, with four oars. */
function boatShape(b, M) {
  const L = 3, w = (x) => 0.98 * (1 - Math.abs(x / L) ** 2.5) ** 0.7, top = (x) => 0.75 + 0.35 * Math.abs(x / L) ** 2.6, low = (x) => mix(-0.32, top(x), Math.abs(x / L) ** 5), half = (x, v) => w(x) * (1 - (1 - v) ** 2.2) ** 0.6;
  for (const o of [0, 0.07]) for (const s of [1, -1]) b.add(sheet(20, 6, (u, v) => { const x = -L * Math.cos(u * PI) * (1 - o * 0.1), y = mix(low(x) + o, top(x), v); return [x, y, s * Math.max(half(x, v) - o, 0), x / 5, v * 0.35]; }, (s < 0) !== (o > 0)), M.boat);
  for (const s of [1, -1]) b.add(beam(steps(-2.97, 2.97, 18).map((x) => V(x, top(x) + 0.02, s * w(x))), 0.1, 0.08), M.wale);
  for (const x of [-1.5, 0, 1.5]) b.add(softBox(0.28, 0.06, w(x) * 1.9, 0.02), M.wood, { p: [x, 0.5, 0] }, 0.4);
  for (let i = 0; i < 4; i++) { b.add(new T.CylinderGeometry(0.035, 0.035, 3.8, 6), M.wood, { p: [0.1, 0.62 + (i % 2) * 0.07, -0.42 + i * 0.28], r: [0, i * 0.03, PI / 2] }); b.add(softBox(0.8, 0.04, 0.18, 0.02), M.wood, { p: [2.1, 0.62 + (i % 2) * 0.07, -0.44 + i * 0.27] }); }
}
const sackShape = () => sculpt(sdf.join(0.08, sdf.egg(0, 0.24, 0, 0.44, 0.25, 0.3), sdf.limb([0.38, 0.26, 0], [0.56, 0.32, 0], 0.07, 0.11)), [-0.6, -0.12, -0.42], [0.75, 0.62, 0.42], 0.125);
const jarShape = () => lathe([[0, 0], [0.05, 0.02], [0.09, 0.16], [0.17, 0.42], [0.19, 0.66], [0.14, 0.82], [0.065, 0.9], [0.06, 1.06], [0.085, 1.1], [0.05, 1.1]], 12);
/** A low heap of full sacks. */
function heap(list, rnd, x, y, z, nx, nz, layers, turn = 0) {
  for (let l = 0; l < layers; l++) for (let i = 0; i < nx - l; i++) for (let j = 0; j < nz - (l > 1 ? 1 : 0); j++) { const a = (i - (nx - l - 1) / 2) * 0.92, c = (j - (nz - 1) / 2) * 0.62; list.push({ p: [x + a * Math.cos(turn) + c * Math.sin(turn) + rnd.range(-0.06, 0.06), y + l * 0.4, z - a * Math.sin(turn) + c * Math.cos(turn)], r: [rnd.range(-0.12, 0.12), turn + (rnd.next() > 0.5 ? PI : 0) + rnd.range(-0.2, 0.2), rnd.range(-0.08, 0.08)], s: rnd.range(0.92, 1.08), c: rnd.pick(['#ffffff', '#e6d9c2', '#cdbb9d', '#f2e2c4']) }); }
}

// ---------------------------------------------------------------- people: robes, hair and gesture, never a face. They look toward +x.
const STAND = { pelvis: [0, 0.95, 0], chest: [0.02, 1.3, 0], head: [0.05, 1.63, 0], elbowL: [0, 1.13, 0.29], handL: [0.14, 0.92, 0.26], elbowR: [0, 1.13, -0.29], handR: [0.14, 0.92, -0.26], kneeL: [0.05, 0.5, 0.1], kneeR: [0.02, 0.5, -0.1], footL: [0.03, 0.05, 0.12], footR: [-0.03, 0.05, -0.12] };
const POSES = {
  stand: {},
  talk: { elbowR: [0.2, 1.16, -0.3], handR: [0.46, 1.32, -0.2], elbowL: [0.08, 1.12, 0.25], handL: [0.24, 1.08, 0.04] },
  point: { elbowR: [0.28, 1.36, -0.28], handR: [0.6, 1.5, -0.3] },
  haul: { pelvis: [-0.2, 0.84, 0], chest: [-0.34, 1.2, 0], head: [-0.32, 1.53, 0], elbowL: [0, 1.1, 0.24], handL: [0.36, 1.24, 0.05], elbowR: [-0.06, 1.0, -0.24], handR: [0.2, 1.1, -0.05], kneeL: [0.16, 0.5, 0.14], kneeR: [-0.1, 0.45, -0.14], footL: [0.4, 0.05, 0.16], footR: [-0.12, 0.05, -0.18] },
  throw: { pelvis: [0.02, 0.92, 0], chest: [0.16, 1.26, 0], head: [0.26, 1.57, 0], elbowL: [0.42, 1.35, 0.27], handL: [0.66, 1.5, 0.2], elbowR: [0.42, 1.35, -0.27], handR: [0.66, 1.5, -0.2], kneeL: [0.2, 0.52, 0.13], footL: [0.3, 0.05, 0.15], kneeR: [-0.12, 0.48, -0.12], footR: [-0.38, 0.06, -0.14] },
  sitB: { pelvis: [-0.05, 0.2, 0], chest: [-0.12, 0.56, 0], head: [-0.04, 0.89, 0], elbowL: [-0.12, 0.36, 0.3], handL: [0.02, 0.16, 0.36], elbowR: [0.12, 0.44, -0.24], handR: [0.4, 0.52, -0.1], kneeL: [0.42, 0.3, 0.16], kneeR: [0.38, 0.47, -0.13], footL: [0.7, 0.05, 0.12], footR: [0.5, 0.05, -0.12] },
  sit: { pelvis: [-0.05, 0.2, 0], chest: [-0.06, 0.56, 0], head: [0.05, 0.87, 0], elbowL: [0.15, 0.42, 0.23], handL: [0.47, 0.5, 0.05], elbowR: [0.15, 0.42, -0.23], handR: [0.47, 0.45, -0.05], kneeL: [0.4, 0.5, 0.13], kneeR: [0.38, 0.47, -0.13], footL: [0.52, 0.05, 0.13], footR: [0.5, 0.05, -0.12] },
  kneel: { pelvis: [-0.06, 0.48, 0], chest: [0.05, 0.84, 0], head: [0.12, 1.16, 0], elbowL: [0.18, 0.7, 0.21], handL: [0.4, 0.78, 0.09], elbowR: [0.18, 0.68, -0.21], handR: [0.4, 0.74, -0.09], kneeL: [0.24, 0.1, 0.14], kneeR: [0.22, 0.1, -0.14], footL: [-0.28, 0.06, 0.12], footR: [-0.28, 0.06, -0.12] },
  wade: { pelvis: [0, 0.93, 0], chest: [0.2, 1.24, 0], head: [0.35, 1.53, 0], elbowL: [0.28, 1.1, 0.3], handL: [0.55, 1.18, 0.28], elbowR: [0.06, 1.02, -0.34], handR: [0.2, 0.98, -0.52], kneeL: [0.28, 0.54, 0.12], footL: [0.36, 0.06, 0.13], kneeR: [-0.08, 0.48, -0.12], footR: [-0.38, 0.08, -0.13] },
  wadeB: { pelvis: [0, 0.93, 0], chest: [0.2, 1.24, 0], head: [0.36, 1.52, 0], elbowL: [0.22, 1.0, 0.25], handL: [0.46, 1.0, 0.18], elbowR: [0.1, 0.98, -0.28], handR: [0.32, 0.95, -0.34], kneeL: [-0.06, 0.48, 0.12], footL: [-0.34, 0.08, 0.13], kneeR: [0.28, 0.54, -0.12], footR: [0.36, 0.06, -0.13] },
  swim: { pelvis: [-0.62, -0.12, 0], chest: [-0.2, 0.02, 0], head: [0.14, 0.2, 0], elbowL: [0.2, 0.05, 0.3], handL: [0.58, 0.1, 0.2], elbowR: [0.05, 0.02, -0.36], handR: [0.3, 0.08, -0.52], kneeL: [-1.05, -0.2, 0.13], kneeR: [-1.05, -0.24, -0.13], footL: [-1.45, -0.2, 0.15], footR: [-1.45, -0.3, -0.15] },
};
const PAUL = {
  // stands and speaks: one open hand raised, the other holds the cloak
  speak: { chest: [0.03, 1.31, 0], head: [0.07, 1.64, 0], elbowR: [0.14, 1.27, -0.42], handR: [0.3, 1.63, -0.5], elbowL: [0.06, 1.1, 0.27], handL: [0.25, 1.18, 0.05], kneeL: [0.1, 0.5, 0.1], footL: [0.14, 0.05, 0.12] },
  bread: { chest: [0.03, 1.31, 0], head: [0.11, 1.62, 0], elbowR: [0.24, 1.36, -0.38], handR: [0.42, 1.72, -0.26], elbowL: [0.24, 1.36, 0.38], handL: [0.42, 1.72, 0.26] },
};
/** One person as a smooth mesh. aTint = 1 where the clothes take the colour of each copy. */
function person(pose, cell, { fine = false, helmet = false, mantle = 0.62, hair = '#2b1f18', bare = false, bald = false, hood = false, tuck = false } = {}) {
  const j = { ...STAND, ...pose }, { limb, egg, join } = sdf, up = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), H = j.head, C = j.chest, sh = (s) => [C[0] - 0.01, C[1] + 0.13, C[2] + s * 0.18];
  const lean = [H[0] - C[0], H[1] - C[1]], ln = Math.hypot(...lean) || 1, ux = lean[0] / ln, uy = lean[1] / ln;
  const at = (f, u) => [H[0] + uy * f + ux * u, H[1] - ux * f + uy * u, H[2]];
  const arm = Math.max(0.034, cell * 0.68), skin = join(0.03, egg(...H, 0.098, 0.125, 0.085), limb(up(C, H, 0.35), up(C, H, 0.8), 0.06), limb(j.elbowL, j.handL, Math.max(0.045, cell * 0.75), arm), limb(j.elbowR, j.handR, Math.max(0.045, cell * 0.75), arm), egg(...j.handL, 0.055, 0.055, 0.045), ...(fine && !tuck ? [egg(j.handR[0], j.handR[1] + 0.03, j.handR[2], 0.034, 0.11, 0.065), limb([j.handR[0], j.handR[1] + 0.02, j.handR[2] + 0.03], [j.handR[0] + 0.02, j.handR[1] + 0.08, j.handR[2] + 0.1], 0.024)] : [egg(...j.handR, 0.055, 0.055, 0.045)]), limb(j.kneeL, j.footL, 0.06, 0.042), limb(j.kneeR, j.footR, 0.06, 0.042), limb(j.footL, [j.footL[0] + 0.15, Math.max(j.footL[1] - 0.01, 0.03), j.footL[2] + 0.02], 0.042, 0.034), limb(j.footR, [j.footR[0] + 0.15, Math.max(j.footR[1] - 0.01, 0.03), j.footR[2] - 0.02], 0.042, 0.034));
  const beard = at(0.045, -0.085), crown = at(-0.022, bald ? -0.01 : 0.025), covers = helmet ? join(0.02, egg(...at(-0.005, 0.035), 0.125, 0.12, 0.112), egg(...at(-0.06, -0.06), 0.09, 0.09, 0.1)) : join(0.025, egg(...crown, 0.101, bald ? 0.095 : 0.117, 0.096), egg(...beard, 0.062, 0.075, 0.06));
  const upright = j.pelvis[1] > 0.7, hang = bare ? 0.06 : upright ? 0.45 : 0.72, hemL = up(j.kneeL, j.footL, hang), hemR = up(j.kneeR, j.footR, hang), legs = [limb(j.pelvis, j.kneeL, 0.15, 0.115), limb(j.pelvis, j.kneeR, 0.15, 0.115), limb(j.kneeL, hemL, 0.115, 0.115), limb(j.kneeR, hemR, 0.115, 0.115)]; if (!bare) legs.push(limb(j.pelvis, up(hemL, hemR, 0.5), 0.17, 0.16), limb(up(j.kneeL, j.kneeR, 0.5), up(hemL, hemR, 0.5), 0.12, 0.13)); else legs.push(limb(j.pelvis, up(j.kneeL, j.kneeR, 0.5), 0.16, 0.13));
  const robe = join(0.07, limb(up(C, j.pelvis, -0.12), j.pelvis, 0.155, 0.15), limb(sh(1), sh(-1), 0.078), limb(sh(1), up(sh(1), j.elbowL, 0.95), 0.074, 0.066), limb(sh(-1), up(sh(-1), j.elbowR, 0.95), 0.074, 0.066), ...legs);
  const folds = (p) => { const a = Math.atan2(p[2], p[0] - j.pelvis[0]), low = smooth(C[1], j.pelvis[1] - 0.25, p[1]); return (0.004 + 0.015 * low) * (Math.sin(a * 8 + p[1] * 3.2) + 0.5 * Math.sin(a * 13 - p[1] * 5)); };
  // a cloak over the left shoulder and down the back
  const back = [C[0] - 0.09, C[1] + 0.1, C[2] + 0.04], hem = upright ? [j.pelvis[0] - 0.12, 0.45, 0.03] : [j.pelvis[0] - 0.14, j.pelvis[1] - 0.05, 0.02], wrap = tuck ? limb(back, hem, 0.12, 0.13) : mantle ? join(0.09, limb(back, hem, 0.145, upright ? 0.165 : 0.185), limb([C[0], C[1] + 0.16, C[2] + 0.19], [j.pelvis[0] + 0.1, j.pelvis[1] + 0.1, -0.12], 0.07, 0.085), limb([C[0], C[1] + 0.13, C[2] + 0.18], up(j.elbowL, j.handL, 0.2), 0.088, 0.085), ...(hood ? [egg(...at(-0.035, 0.03), 0.118, 0.135, 0.118), limb(at(-0.05, -0.05), back, 0.1, 0.13)] : [])) : () => 9;
  const drape = (p) => 0.011 * Math.sin(p[1] * 16 + p[2] * 22 - p[0] * 9) + 0.006 * Math.sin(p[2] * 41 + p[1] * 7);
  const dRobe = (p) => robe(p) + folds(p), dWrap = (p) => wrap(p) + drape(p), all = (p) => Math.min(skin(p), covers(p), dRobe(p), dWrap(p));
  const J = Object.values(j), lo = [0, 1, 2].map((i) => Math.min(...J.map((p) => p[i])) - (i ? 0.34 : 0.5)), hi = [0, 1, 2].map((i) => Math.max(...J.map((p) => p[i])) + 0.34); if (lo[1] > -0.4) lo[1] = -0.09;
  const belt = upright && !mantle, g = sculpt(all, lo, hi, cell), P = g.attributes.position, col = new Float32Array(P.count * 3), tint = new Float32Array(P.count);
  { const N = g.attributes.normal, q = [0, 0, 0]; for (let i = 0; i < P.count; i++) { q[0] = P.getX(i); q[1] = P.getY(i); q[2] = P.getZ(i); const d = clamp(all(q), -cell * 0.6, cell * 0.6); P.setXYZ(i, q[0] - N.getX(i) * d, q[1] - N.getY(i) * d, q[2] - N.getZ(i) * d); } } // onto the true surface: large cells leave no peaks
  const c = { belt: new T.Color('#4a3426'), skin: new T.Color('#a87552'), hair: new T.Color(helmet ? '#8a7a58' : hair), robe: new T.Color('#ffffff'), wrap: new T.Color(mantle, mantle, mantle) };
  for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], d = [skin(p), covers(p) - (fine ? 0.004 : 0.012), dRobe(p), dWrap(p)], k = d.indexOf(Math.min(...d)), q = k === 2 && belt && Math.abs(p[1] - j.pelvis[1] - 0.1) < 0.028 ? c.belt : [c.skin, c.hair, c.robe, c.wrap][k]; col[i * 3] = q.r; col[i * 3 + 1] = q.g; col[i * 3 + 2] = q.b; tint[i] = k > 1 ? 1 : 0; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aTint', new T.BufferAttribute(tint, 1)); return g;
}
const WEAR = ['#b59a74', '#8f6a4e', '#77795f', '#9a5a44', '#66707c', '#c9b48c', '#7d5a52', '#94795a', '#5c6255', '#ad8a5a', '#8b9095', '#6a5140'];

// ---------------------------------------------------------------- land. Heights in metres above the calm sea; the sea shader reads the same numbers for shallows and surf.
const hash = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
const lump = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(0, 1, x - i), g = smooth(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), f), mix(hash(i, j + 1), hash(i + 1, j + 1), f), g); };
const rough = (x, y, n = 5) => { let v = 0, a = 0.5; for (let o = 0; o < n; o++) { v += a * lump(x, y); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; a *= 0.5; } return v; };
const ridged = (x, y) => { let v = 0, a = 0.55; for (let o = 0; o < 5; o++) { v += a * (1 - Math.abs(2 * lump(x, y) - 1)); x = x * 2.1 + 5.3; y = y * 2.1 + 9.1; a *= 0.48; } return v; };
const maltaShore = (z) => 55 + 4 * Math.sin(z * 0.03 + 1) + 5 * rough(z * 0.05, 3) - 92 * smooth(70, 190, Math.abs(z - 4));
function malta(x, z) {
  const d = x - maltaShore(z), side = smooth(60, 150, Math.abs(z - 4)); if (d < 0) { const bank = 6.2 * Math.exp(-(((x - 27) / 15) ** 2) - (((z - 7) / 34) ** 2)); return Math.min(Math.max(-14, d * mix(0.16, 0.5, side)) + bank, -0.25 + d * 0.01); }
  // sand, then low steps of limestone
  const h = d * mix(0.10, 0.5, side), n = rough(x * 0.018, z * 0.018), step = smooth(24, 40, d + n * 22 - 9) * 3.2 + smooth(52, 74, d + n * 34 - 14) * 6 + smooth(100, 190, d) * 16 * (0.4 + n) + side * smooth(2, 22, d) * 9 * (0.5 + n); return Math.min(h, 3 + d * 0.02) + step + (n - 0.45) * smooth(6, 30, d) * 2.4;
}
const PLACES = {
  myra: { focus: [0, 20], f(x, z) {
    const shore = 9 + Math.max(0, x - 2) * 1.6, d = z - shore, r = Math.hypot(x, z), bay = smooth(150, 215, r + 30 * rough(z * 0.02, 5)) * smooth(-0.2, 0.25, (z * 0.7 - x) / (r + 1)); let h = d > 0 ? 1.5 + d * 0.018 + smooth(60, 520, d) * 200 * ridged(x * 0.0052, z * 0.0052) ** 1.5 : Math.max(-12, d * 0.8);
    if (bay > 0) h = Math.max(h, -12 + bay * 13.8 + smooth(185, 330, r) * bay * 34 * rough(x * 0.012, z * 0.012) + smooth(250, 600, r) * bay * (200 * ridged(x * 0.006 + 3, z * 0.006) + 60 * (rough(x * 0.02, z * 0.02) - 0.5))); return h; } },
  havens: { focus: [60, 40], f(x, z) { const r = Math.hypot(x - 40, (z - 10) * 1.1), n = ridged(x * 0.006 + 1.7, z * 0.006 + 4), open = smooth(-0.75, -0.2, (z * 0.9 + x * 0.35) / (r + 1)), k = smooth(120, 175, r + n * 40); const islet = 13 * Math.exp(-(((x - 150) / 26) ** 2) - (((z - 40) / 15) ** 2)) - 1.5; return Math.max(-9 + k * 11.5 * open + smooth(150, 520, r) * open * 210 * n ** 1.8, -9, islet - 4 + rough(x * 0.09, z * 0.09) * 4); } },
  storm: { focus: [-330, 420], f(x, z) { const a = (x + 330) * 0.79 + (z - 420) * 0.61, c = -(x + 330) * 0.61 + (z - 420) * 0.79, q = (a / 330) ** 2 + (c / 120) ** 2; return -40 + 40 * smooth(1.35, 0.9, q) + smooth(1.02, 0.1, q) * 66 * (0.35 + 0.65 * ridged(x * 0.008, z * 0.008)); } },
  lee: { focus: [300, 0], f: (x, z) => malta(x - 105, z) },
  malta: { focus: [84, 0], f: malta },
};
const REACH = 640;
function makePlace(name, M, own, fine) {
  const { focus, f } = PLACES[name], N = 192, data = new Uint16Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) data[j * N + i] = T.DataUtils.toHalfFloat(f(focus[0] + ((i + 0.5) / N - 0.5) * 2 * REACH, focus[1] + ((j + 0.5) / N - 0.5) * 2 * REACH));
  const tex = own.add(new T.DataTexture(data, N, N, T.RedFormat, T.HalfFloatType)); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
  const n = fine ? 112 : 92, pos = [], uv = [], idx = [], warp = (t) => Math.sign(t) * (Math.abs(t) * 0.12 + 0.88 * Math.abs(t) ** 2.3) * REACH;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = focus[0] + warp((i / n) * 2 - 1), z = focus[1] + warp((j / n) * 2 - 1); pos.push(x, f(x, z), z); uv.push(x / 11, z / 11); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; if (Math.max(pos[a * 3 + 1], pos[b * 3 + 1], pos[a * 3 + 4], pos[b * 3 + 4]) < -4) continue; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const nn = g.attributes.normal, col = [], a = new T.Color(), sand = new T.Color('#d8bf94'), wet = new T.Color('#8a7250'), scrub = new T.Color(name === 'myra' ? '#6f7a45' : '#858054'), rock = new T.Color(name === 'myra' ? '#b99a7c' : '#cbb894');
  for (let i = 0; i < nn.count; i++) { const y = pos[i * 3 + 1], s = smooth(0.94, 0.8, nn.getY(i)), k = rough(pos[i * 3] * 0.05, pos[i * 3 + 2] * 0.05, 3); a.copy(wet).lerp(sand, smooth(0.35, 1.3, y)).lerp(scrub, smooth(2.6, 5.5, y + k * 3 - 1.5) * smooth(0.25, 0.6, k + 0.12)).lerp(rock, Math.max(s, smooth(2.6, 4, y) * smooth(0.55, 0.35, k)) * smooth(1, 3, y)); col.push(a.r, a.g, a.b); }
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); const m = new T.Mesh(g, M.land); m.receiveShadow = true; m.frustumCulled = false; return { tex, mesh: m, focus, f };
}

/** Quay, storehouses and town at Myra. */
function harbour(M, rnd, f) {
  const o = new T.Group(), b = new Batch();
  b.add(softBox(70, 4.4, 9, 0.08), M.stone, { p: [-26, -0.35, 11.4] }, 0.13); for (let x = -58; x < 9; x += 2.2) b.add(softBox(2.12, 0.42, 1.15, 0.07), M.stone, { p: [x + 1, 1.86, 7.5] }, 0.2); // kerb stones
  b.add(softBox(1.3, 4.6, 9.2, 0.1), M.stone, { p: [9, -0.3, 11.4] }, 0.17); for (let i = 0; i < 5; i++) b.add(softBox(1.4, 0.4, 2.6, 0.04), M.stone, { p: [9.9 + i * 0.45, 1.3 - i * 0.42, 13.4] }, 0.2);
  for (const x of [7.5, -4, -15, -26]) { b.add(lathe([[0, 0], [0.3, 0], [0.22, 0.15], [0.2, 0.6], [0.32, 0.7], [0.3, 0.88], [0, 0.95]], 12), M.stone, { p: [x, 2, 8] }); }
  for (const [x, w, h] of [[-13, 11, 5.2], [-26, 13, 6.2], [-41, 14, 5.4], [-57, 15, 6.6]]) { b.add(softBox(w, h, 9, 0.05), M.house, { p: [x, 1.6 + h / 2, 22.5] }, 0.09); for (const s of [1, -1]) b.add(new T.BoxGeometry(w + 0.9, 0.22, 5.3), M.roof, { p: [x, 1.9 + h + 0.95, 22.5 + s * 2.45], r: [s * 0.38, 0, 0] }, 0.3); for (let i = -1; i <= 1; i++) b.add(softBox(1.7, 2.9, 0.12, 0.02), M.spar, { p: [x + i * w * 0.3, 3.4, 17.96] }, 0.3); }
  b.build(o); const houses = [], roofs = [], bush = [];
  for (let i = 0; i < 520; i++) { const q = i % 3 ? [-rnd.range(165, 300), rnd.range(-150, 120)] : [-rnd.range(20, 200), rnd.range(34, 150)], [x, z] = q, y = f(x, z); if (y > 46 || y < 1.2) continue; const w = rnd.range(6, 12), h = rnd.range(4, 8.5), d = rnd.range(6, 11), r = rnd.range(-0.3, 0.3); if (houses.some((q) => Math.hypot(q.p[0] - x, q.p[2] - z) < 10)) continue; houses.push({ p: [x, y + h / 2 - 0.8, z], r: [0, r, 0], s: [w, h, d], c: rnd.pick(['#ffffff', '#f4dcc0', '#e9cfae', '#fff1dc']) }); if (rnd.next() < 0.5) roofs.push({ p: [x, y + h - 0.5, z], r: [0, r, 0], s: [w * 1.08, 0.7, d * 1.08] }); }
  for (let i = 0; i < 330; i++) { const x = -rnd.range(0, 340), z = rnd.range(-190, 240), y = f(x, z); if (y > 80 || y < 1.4) continue; const s = rnd.range(1.4, 3.6); bush.push({ p: [x, y + s * 0.5, z], r: [0, i, 0], s: [s * 0.8, s * rnd.range(0.8, 2.1), s * 0.8], c: rnd.pick(['#ffffff', '#c9d0a0', '#a8b088']) }); }
  o.add(instances(new T.BoxGeometry(1, 1, 1), M.house, houses, { cast: false }), instances(new T.BoxGeometry(1, 1, 1), M.roof, roofs, { cast: false }), instances(new T.IcosahedronGeometry(1, 1), M.bush, bush, { cast: false })); return o;
}
/** Low rocks, driftwood and the fire's logs on the beach at Malta. */
const FIRE = [66.4, -12.9];
function beachThings(M, rnd, f) {
  const o = new T.Group(), rocks = [], bush = [], b = new Batch(); const g = new T.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.74 + 0.5 * rough(x * 1.7 + z + 5, y * 1.9 + z * 0.8 + 5, 3); p.setXYZ(i, x * k, y * k * 0.62, z * k); } g.computeVertexNormals();
  for (let i = 0; i < 60; i++) { const z = rnd.range(-110, 110), x = maltaShore(z) + rnd.range(-7, 60); if (Math.abs(z + 8) < 17 && x < 92) continue; const s = rnd.range(0.4, 1.9) * (rnd.next() < 0.12 ? 2 : 1); rocks.push({ p: [x, f(x, z) + s * 0.1, z], r: [0, rnd.range(0, 6), rnd.range(-0.2, 0.2)], s, c: rnd.pick(['#ffffff', '#d8cbb4', '#bfb09a']) }); }
  for (let i = 0; i < 60; i++) { const z = rnd.range(-150, 150), x = maltaShore(z) + rnd.range(34, 130), s = rnd.range(0.5, 1.3); bush.push({ p: [x, f(x, z) + s * 0.3, z], r: [0, i, 0], s: [s * 1.3, s, s * 1.3] }); }
  const [x, z] = FIRE, y = f(x, z); for (let i = 0; i < 9; i++) b.add(new T.CylinderGeometry(0.045, 0.065, 1.1, 7), M.spar, { p: [x + Math.cos(i * 0.7) * 0.28, y + 0.22, z + Math.sin(i * 0.7) * 0.28], r: [Math.sin(i * 0.7) * -1.05, 0, Math.cos(i * 0.7) * 1.05] }, 0.4);
  b.build(o); o.add(instances(g, M.stone, rocks, { cast: false }), instances(new T.IcosahedronGeometry(1, 1), M.bush, bush, { cast: false })); return o;
}

// ---------------------------------------------------------------- chart of the voyage, seen from above
const LON = [12.1, 31.4], LAT = [32.3, 38.7], KX = 0.814, chartXY = (lon, lat) => [(lon - 21.9) * KX * 10, -(lat - 35.55) * 10]; // 10 units = 1 degree of latitude
const COAST = [
  [[23.55, 35.3], [23.6, 35.58], [23.74, 35.5], [23.8, 35.68], [24.0, 35.52], [24.2, 35.58], [24.3, 35.36], [24.75, 35.42], [25.1, 35.35], [25.5, 35.3], [25.75, 35.33], [25.78, 35.16], [26.05, 35.22], [26.32, 35.28], [26.25, 35.05], [25.8, 35.0], [25.3, 34.98], [24.78, 34.92], [24.72, 35.08], [24.4, 35.18], [23.9, 35.22], [23.55, 35.24]], // Crete
  [[24.02, 34.86], [24.1, 34.9], [24.17, 34.82], [24.1, 34.78]], // the small island
  [[27.08, 35.8], [27.2, 35.75], [27.24, 35.45], [27.12, 35.4]], [[27.68, 35.95], [27.95, 36.3], [28.24, 36.46], [28.1, 36.05], [27.78, 35.86]], [[26.92, 36.72], [27.3, 36.9], [27.2, 36.75]], [[22.92, 36.32], [23.05, 36.36], [23.08, 36.14], [22.95, 36.16]], [[25.35, 37.15], [25.6, 37.15], [25.5, 36.95]], [[24.35, 36.76], [24.55, 36.74], [24.45, 36.65]], [[25.35, 36.45], [25.48, 36.42], [25.4, 36.34]], [[26.8, 37.8], [27.05, 37.75], [26.9, 37.68]],
  [[26.2, 44], [26.2, 39.4], [26.6, 38.6], [26.3, 38.25], [27.0, 37.95], [27.2, 37.4], [27.45, 37.05], [27.3, 36.99], [28.0, 36.98], [27.36, 36.68], [27.95, 36.74], [28.1, 36.56], [28.3, 36.82], [28.9, 36.66], [29.1, 36.36], [29.35, 36.2], [29.7, 36.13], [30.0, 36.24], [30.4, 36.2], [30.55, 36.6], [30.7, 36.88], [31.4, 36.75], [33, 36.1], [38, 36], [38, 44]], // Asia, Lycia
  [[19, 44], [20, 39.6], [20.8, 38.8], [21.3, 38.35], [21.1, 37.85], [21.35, 37.5], [21.6, 37.25], [21.7, 36.85], [21.92, 36.75], [22.15, 37.0], [22.4, 36.55], [22.48, 36.4], [22.65, 36.78], [23.0, 36.52], [23.2, 36.44], [23.0, 36.9], [22.75, 37.4], [23.2, 37.3], [23.5, 37.45], [23.0, 37.9], [23.7, 37.9], [24.05, 37.65], [24.0, 38.2], [23.2, 38.8], [23, 39.6], [23.5, 44]], // Greece
  [[12.45, 37.9], [12.75, 38.15], [13.35, 38.2], [14, 38.03], [15.1, 38.15], [15.6, 38.28], [15.25, 37.8], [15.1, 37.4], [15.3, 37.05], [15.1, 36.67], [14.5, 36.78], [14.1, 37.1], [13.2, 37.45], [12.6, 37.57]], // Sicily
  [[15.68, 38.2], [15.65, 37.93], [16.05, 37.92], [16.55, 38.35], [16.6, 38.8], [17.15, 38.95], [17.0, 39.6], [17, 44], [15, 44], [15.8, 39.5], [15.85, 38.65]], // toe of Italy
  [[14.28, 35.96], [14.36, 36.0], [14.5, 35.96], [14.62, 35.84], [14.5, 35.77], [14.32, 35.85]], [[14.13, 36.08], [14.3, 36.1], [14.32, 36.02], [14.18, 36.01]], // Malta and Gozo, drawn a little large
  [[19.9, 24], [19.95, 31], [20.05, 32.1], [20.9, 32.72], [21.7, 32.95], [22.6, 32.78], [23.1, 32.35], [24, 32.02], [25, 31.6], [29, 31], [38, 31], [38, 24]], // Cyrene
];
const ROUTE_LON = { myra: [29.96, 36.12], havens: [24.84, 34.84], storm: [23.85, 34.66], cargo: [21.7, 34.75], dark: [18.4, 35.2], anchors: [15.25, 35.78], bread: [15.0, 35.84], bay: [14.72, 35.93], malta: [14.42, 35.9] };
const WAY = [ROUTE_LON.myra, [29.2, 36.0], [28.35, 36.62], [27.45, 36.52], [26.95, 35.95], [26.55, 35.2], [25.9, 34.86], ROUTE_LON.havens, [24.6, 34.84], [24.35, 34.72], ROUTE_LON.storm, [23.0, 34.62], ROUTE_LON.cargo, [20.1, 34.98], ROUTE_LON.dark, [16.8, 35.5], ROUTE_LON.anchors, ROUTE_LON.bread, ROUTE_LON.bay, ROUTE_LON.malta];
function chart(own, noise, fine, clock) {
  const w = 1024, h = 640, x0 = LON[0] - 3, x1 = LON[1] + 3, y0 = LAT[0] - 4, y1 = LAT[1] + 1.8, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true });
  // red: land with a crisp edge; green: how far inland; blue: shallow water along the coast
  const draw = (color, grow = 0) => { g.fillStyle = color; g.strokeStyle = color; g.lineWidth = grow; g.lineJoin = 'round'; for (const line of COAST) { g.beginPath(); const p = line.map(([a, b]) => [((a - x0) / (x1 - x0)) * w, ((y1 - b) / (y1 - y0)) * h]), half = (q, r) => [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]; g.moveTo(...half(p.at(-1), p[0])); p.forEach((q, i) => { const n = half(q, p[(i + 1) % p.length]); g.quadraticCurveTo(q[0], q[1], n[0], n[1]); }); g.closePath(); g.fill(); if (grow) g.stroke(); } };
  const mask = (grow) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); draw('#fff', grow); const d = g.getImageData(0, 0, w, h).data, o = new Float32Array(w * h); for (let i = 0; i < o.length; i++) o[i] = d[i * 4] / 255; return o; };
  const blur = (a, r, times = 3) => { let s = a, t = new Float32Array(a.length); for (let n = 0; n < times; n++) for (const [W, H, dx, dy] of [[w, h, 1, w], [h, w, w, 1]]) { for (let j = 0; j < H; j++) { let v = 0; for (let i = -r; i <= r; i++) v += s[j * dy + clamp(i, 0, W - 1) * dx]; for (let i = 0; i < W; i++) { t[j * dy + i * dx] = v / (2 * r + 1); v += s[j * dy + Math.min(i + r + 1, W - 1) * dx] - s[j * dy + Math.max(i - r, 0) * dx]; } } [s, t] = [t, s === a ? new Float32Array(a.length) : s]; } return s; };
  const land = mask(0), edge = blur(land, 1, 1), inland = blur(land, 9), shoal = blur(mask(7), 7), px = new Uint8Array(w * h * 4);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, q = (h - 1 - j) * w + i; px[q * 4] = edge[o] * 255; px[q * 4 + 1] = inland[o] * 255; px[q * 4 + 2] = shoal[o] * 255; px[q * 4 + 3] = 255; }
  const tex = own.add(new T.DataTexture(px, w, h)); tex.minFilter = tex.magFilter = T.LinearFilter; tex.needsUpdate = true;
  const o = new T.Group(), [ax, az] = chartXY(x0, y1), [bx, bz] = chartXY(x1, y0), nx = fine ? 300 : 210, plane = new T.PlaneGeometry(bx - ax, bz - az, nx, Math.round(nx * 0.6)); plane.rotateX(-PI / 2); plane.translate((ax + bx) / 2, 0, (az + bz) / 2);
  const relief = /* glsl */ `uniform sampler2D uMap, uNoise; varying vec2 vU; varying vec3 vC;
    float high(vec2 u){ vec3 m = texture2D(uMap, u).rgb; vec2 q = u * vec2(7., 3.6); float a = 1. - abs(2. * texture2D(uNoise, q).r - 1.), b = 1. - abs(2. * texture2D(uNoise, q * 2.3 + .3).r - 1.), c = texture2D(uNoise, q * 6.1).r; return smoothstep(.45, .6, m.r) * (.16 + smoothstep(.35, 1., m.g) * (.5 + 2.2 * a * a * (.45 + .55 * b) + .3 * c)); }`;
  const mat = new T.ShaderMaterial({ uniforms: { uMap: { value: tex }, uNoise: { value: noise }, uTime: clock }, vertexShader: `${relief} void main(){ vU = uv; vC = position; vC.y = high(uv); gl_Position = projectionMatrix * modelViewMatrix * vec4(vC, 1.); }`,
    fragmentShader: /* glsl */ `uniform float uTime; ${relief}
      void main(){ vec3 m = texture2D(uMap, vU).rgb; vec2 e = vec2(1. / 1024., 1. / 640.) * .8; float h = high(vU); vec3 n = normalize(vec3(high(vU - vec2(e.x, 0.)) - high(vU + vec2(e.x, 0.)), .42, high(vU + vec2(0., e.y)) - high(vU - vec2(0., e.y)))); float li = clamp(dot(n, normalize(vec3(-.62, .62, -.48))), 0., 1.);
        float ld = smoothstep(.47, .53, m.r), k = texture2D(uNoise, vU * vec2(9., 4.6)).r; vec3 soil = mix(vec3(.17, .20, .075), vec3(.47, .33, .16), smoothstep(.3, 2., h + k * .8)); soil = mix(soil, vec3(.72, .60, .42), smoothstep(1.9, 3.4, h)); soil *= .28 + 1.35 * li;
        vec2 q = vC.xz * .19; float w1 = texture2D(uNoise, q * .5 + uTime * .002).r, w2 = texture2D(uNoise, q * 2.7 - uTime * .007).r, west = (1. - smoothstep(-60., 18., vC.x)) * (1. - smoothstep(5., 40., abs(vC.z))); // the open sea between Crete and Malta lies darker
        vec3 sea = mix(vec3(.010, .062, .098), vec3(.030, .20, .215), smoothstep(.02, .62, m.b)); sea = mix(sea, vec3(.006, .022, .042), smoothstep(.0, 1., west) * (1. - smoothstep(.05, .5, m.b)) * .85); float cr = 1. - abs(2. * w1 - 1.); sea *= .74 + .3 * w2 + .22 * cr * cr;
        float line = smoothstep(.12, .42, m.r) * (1. - smoothstep(.5, .62, m.r)); vec3 c = mix(sea, soil, ld) + vec3(.95, .72, .38) * line * .55; gl_FragColor = vec4(c * mix(1.45, 1., ld), 1.); ${OUT} }` });
  const p = new T.Mesh(plane, mat); p.frustumCulled = false; o.add(p);
  const pts = WAY.map((q) => { const [x, z] = chartXY(...q); return V(x, 0.75, z); }), curve = new T.CatmullRomCurve3(pts, false, 'centripetal'), n = fine ? 260 : 180, tg = new T.TubeGeometry(curve, n, 0.3, 6);
  o.add(new T.Mesh(tg, new T.ShaderMaterial({ uniforms: { uTime: clock, uLen: { value: curve.getLength() } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 vU; uniform float uTime, uLen; void main(){ float d = fract(vU.x * uLen / 2.6 - uTime * .12); if (d > .62) discard; float far = smoothstep(.40, .52, vU.x); gl_FragColor = vec4(mix(vec3(1.5, .95, .34), vec3(1.6, .40, .16), far), 1.); ${OUT} }` })));
  const marks = NAMES.map((k) => { const [x, z] = chartXY(...ROUTE_LON[k]); return V(x, 0.9, z); }); o.add(instances(new T.SphereGeometry(1, 14, 8), new T.MeshBasicMaterial({ color: 0xffe2a8 }), marks.map((q) => ({ p: q.toArray(), s: [0.72, 0.4, 0.72] })), { cast: false, receive: false }));
  // north arrow on the open water south of the route: a needle, a tail and the letter N, all in the plane of the map
  const arrow = new T.Shape(); arrow.moveTo(0, 9); arrow.lineTo(2.1, 1.6); arrow.lineTo(0, 3); arrow.lineTo(-2.1, 1.6); arrow.closePath(); const letter = new T.Shape(); [[-1.5, 0], [-1.5, 4], [-0.8, 4], [0.8, 1.5], [0.8, 4], [1.5, 4], [1.5, 0], [0.8, 0], [-0.8, 2.5], [-0.8, 0]].forEach(([x, y], i) => (i ? letter.lineTo(x, y) : letter.moveTo(x, y))); letter.closePath();
  const tail = new T.Shape(); [[-0.22, -5], [-0.22, 2.2], [0.22, 2.2], [0.22, -5]].forEach(([x, y], i) => (i ? tail.lineTo(x, y) : tail.moveTo(x, y))); const sign = new Batch(), cream = new T.MeshBasicMaterial({ color: 0xffe2a8, side: T.DoubleSide }), lie = { r: [-PI / 2, 0, 0] }, needle = new T.Group(), north = new T.Group();
  sign.add(new T.ShapeGeometry(arrow), cream, lie).add(new T.ShapeGeometry(tail), cream, lie).build(needle, { cast: false, receive: false }); letter.closePath(); new Batch().add(new T.ShapeGeometry(letter), cream, { p: [0, 0, 2], r: [-PI / 2, 0, 0] }).build(north, { cast: false, receive: false }); north.position.set(0, 0, -12.6); needle.add(north); o.add(needle);
  o.userData.turn = (tall) => { needle.position.set(tall ? 53 : 61, 0.9, tall ? 25 : 24); north.rotation.y = tall ? PI / 2 : 0; }; // the letter stands upright on the screen, the needle always points north
  o.userData.marks = marks; return o;
}

// ---------------------------------------------------------------- particles
/** Rain as thin streaks in a box that travels with the camera. */
function rainfall(count, box, U) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1), seed = [], r = random(5); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  for (let i = 0; i < count * 3; i++) seed.push(r.next()); g.setAttribute('aSeed', new T.InstancedBufferAttribute(new Float32Array(seed), 3)); g.instanceCount = count;
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uTime: U.uTime, uRain: U.uRain, uRainCol: U.uRainCol, uBlow: U.uBlow, uBox: { value: V(...box) } },
    vertexShader: /* glsl */ `attribute vec3 aSeed; uniform float uTime; uniform vec3 uBlow, uBox; varying float vA; varying vec2 vUv;
      void main(){ vec3 p = mod(aSeed * uBox + uBlow * uTime * (.85 + .3 * aSeed.y) - cameraPosition, uBox) - uBox * .5; vUv = uv; vec4 c = viewMatrix * vec4(p + cameraPosition, 1.); vec3 d = normalize((viewMatrix * vec4(uBlow, 0.)).xyz); vec2 s = vec2(-d.y, d.x) / max(length(d.xy), .2);
        float z = -c.z; vA = smoothstep(2., 5., z) * (1. - smoothstep(uBox.z * .3, uBox.z * .5, length(p))); c.xyz += d * position.y * .8; c.xy += s * position.x * (.008 + z * .0011); gl_Position = projectionMatrix * c; }`,
    fragmentShader: `varying float vA; varying vec2 vUv; uniform float uRain; uniform vec3 uRainCol; void main(){ float e = (1. - abs(vUv.x * 2. - 1.)) * smoothstep(0., .4, vUv.y) * (1. - smoothstep(.6, 1., vUv.y)); gl_FragColor = vec4(uRainCol, vA * e * uRain); ${OUT} }` });
  const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 12; return o;
}
const DROPS = { // soft uneven balls of spray, never a hard disc
  fragmentShader: /* glsl */ `uniform sampler2D uNoise; uniform vec3 uSprayCol; varying float vA, vS; void main(){ vec2 q = gl_PointCoord * 2. - 1.; float d = clamp(1. - dot(q, q), 0., 1.), n = texture2D(uNoise, gl_PointCoord * .22 + vS).r; float a = d * d * smoothstep(.40, .62, n + d * .10 - .03) * vA; if (a < .004) discard; gl_FragColor = vec4(uSprayCol * (.8 + .5 * n), a); ${OUT} }`,
};
/** Foam blown off the crests: born where the sea shader says that a wave breaks. */
function spindrift(count, U) {
  const g = new T.BufferGeometry(), r = random(9), s = []; for (let i = 0; i < count * 4; i++) s.push(r.next()); g.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(count * 3), 3)); g.setAttribute('aSeed', new T.Float32BufferAttribute(s, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U },
    vertexShader: /* glsl */ `attribute vec4 aSeed; uniform float uPx, uDrift; uniform vec2 uOrg, uWindDir; varying float vA, vS; ${WAVES}
      void main(){ float l = fract(aSeed.z + uSea * .32); vec2 p = uOrg + (aSeed.xy - .5) * 130.; vec3 n; float f, gr; vec3 P = sea(p, 2., n, f, gr); P += vec3(uWindDir.x, .32, uWindDir.y) * l * (3. + 5. * aSeed.w); P.y -= l * l * 1.6;
        vec4 c = viewMatrix * vec4(P, 1.); gl_Position = projectionMatrix * c; float z = max(-c.z, .1); gl_PointSize = clamp((.8 + 2.8 * l) * (.6 + aSeed.w) * uPx / z, 1., 90.); vS = aSeed.x; vA = smoothstep(.30, .62, f) * smoothstep(0., .08, l) * (1. - l) * smoothstep(7., 16., z) * uDrift; if (vA < .003) gl_Position = vec4(2., 2., 2., 1.); }`, ...DROPS });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}
/** Splashes that rise and fall again and again. list: {p, v, n, size, phase, period, wide, gain}. */
function splashes(list, U, rnd) {
  const pos = [], vel = [], dat = []; for (const e of list) for (let i = 0; i < e.n; i++) { // every fourth one is a wide faint veil, the others are small bright drops
    const w = e.wide ?? 0.4, veil = i % 4 === 0; pos.push(e.p[0] + rnd.range(-w, w), e.p[1], e.p[2] + rnd.range(-w, w)); const k = rnd.range(0.45, 1.1) * (veil ? 0.8 : 1); vel.push(e.v[0] * k + rnd.range(-1, 1) * w, e.v[1] * k, e.v[2] * k + rnd.range(-1, 1) * w); dat.push((e.phase ?? 0) + rnd.range(0, 0.09), e.period ?? 5, (e.size ?? 0.5) * (veil ? rnd.range(2.6, 5) : rnd.range(0.12, 0.45)), (e.gain ?? 1) * (veil ? 0.22 : 1.1)); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aVel', new T.Float32BufferAttribute(vel, 3)); g.setAttribute('aDat', new T.Float32BufferAttribute(dat, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uSea: U.uSea, uPx: U.uPx, uNoise: U.uNoise, uSprayCol: U.uSprayCol, uBlow: U.uBlow },
    vertexShader: /* glsl */ `attribute vec3 aVel; attribute vec4 aDat; uniform float uSea, uPx; uniform vec3 uBlow; varying float vA, vS;
      void main(){ float t = fract(uSea / aDat.y + aDat.x) * aDat.y, l = clamp(t / 1.9, 0., 1.); vec3 p = position + aVel * t + vec3(uBlow.x, 0., uBlow.z) * .12 * t * t; p.y -= 4.4 * t * t; vec4 c = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * c; float z = max(-c.z, .1);
        gl_PointSize = clamp(aDat.z * (.5 + 2.2 * l) * uPx / z, 1., 80.); vS = fract(aDat.x * 7. + aDat.z * 3.); vA = smoothstep(0., .06, l) * (1. - l) * aDat.w * smoothstep(1.5, 5., z); if (l >= 1.) gl_Position = vec4(2., 2., 2., 1.); }`, ...DROPS });
  const o = new T.Points(g, m); o.frustumCulled = false; o.renderOrder = 6; return o;
}

// ---------------------------------------------------------------- the nine stops: weather, water, camera
const hex = (h, k = 1) => new T.Color(h).toArray().map((v) => v * k);
const BASE = { surf: 0, key: [0, 1, 0, 0],
  cloud: [0.4, 0.12, 0.09, 0.0016], glow: [0, 0, 0], shoal: hex('#4e8a86'), rain: 0, rainCol: hex('#c4d2da'), blow: [6, -15, 1], wet: 0, lamp: [0, 0, 0], lampPos: [-6, 5, 0], roll: 1, load: 0, trim: 0, list: 0, yaw: 0, spread: 1, len: 1, wind: 0.15, rip: 1, foam: 1, wake: 0.6, drift: 0, spray: [0.6, 0.65, 0.68], env: 1, flash: 0, fill: hex('#8090a0'), fillI: 0.4, expo: 1, breakAt: -99,
};
const MOODS = {
  open: { ...BASE, sun: [-0.74, 0.07, 0.62], zen: hex('#050b12'), mid: hex('#0e222d'), hor: hex('#3a5a5e', 0.8), glow: hex('#9fb79a', 0.6), cloudA: hex('#3d5a62', 0.8), cloudB: hex('#060c12'), cloud: [0.62, 0.16, 0.10, 0.0018], deep: hex('#04141b'), scat: hex('#0f4a4c', 0.75), foamCol: hex('#8fb0b2', 0.42), light: hex('#a8c8c4'), lightI: 0.7, fill: hex('#4c6d78'), fillI: 0.5, far: 520, amp: 2.5, chop: 0.72, rip: 1, foam: 0.85, drift: 0.35, spray: hex('#7f9a9c', 0.5), lamp: hex('#ff9a3c', 60), lampPos: [-17.6, 8.0, 0], wet: 0.8, expo: 1.12, env: 0.6 },
  myra: { ...BASE, sun: [0.42, 0.40, 0.82], zen: hex('#2f6fae'), mid: hex('#7db0cf'), hor: hex('#cfdad2', 0.92), glow: hex('#ffc27a', 0.7), cloudA: hex('#fff0da', 1.15), cloudB: hex('#b9a7a4'), cloud: [0.40, 0.13, 0.12, 0.0016], deep: hex('#0b4a55'), scat: hex('#1f9a94', 0.8), shoal: hex('#3f9c8e'), foamCol: hex('#f4efe2'), light: hex('#ffd9a0'), lightI: 4.4, fill: hex('#a8c4dc'), fillI: 0.5, far: 760, amp: 0.10, chop: 0.4, rip: 0.42, foam: 0.5, wake: 0.3, roll: 0.5, expo: 0.92, wind: 0.6 },
  havens: { ...BASE, sun: [0.62, 0.30, 0.45], zen: hex('#6f93a6'), mid: hex('#a3b9b8'), hor: hex('#ecd3a4', 0.8), glow: hex('#ffd890', 0.9), cloudA: hex('#fff6e4', 1.1), cloudB: hex('#b5b2ab'), cloud: [0.46, 0.2, 0.07, 0.001], deep: hex('#1b5560'), scat: hex('#4aa79a', 0.8), shoal: hex('#69b0a0'), foamCol: hex('#f7f1df'), light: hex('#ffe2ac'), lightI: 3.2, fill: hex('#b4c6cc'), fillI: 0.6, far: 480, amp: 0.16, chop: 0.4, rip: 0.4, foam: 0.35, wake: 0.25, roll: 0.6, wind: -1.5, expo: 0.95 },
  storm: { ...BASE, sun: [-0.55, 0.34, 0.62], zen: hex('#1a2826'), mid: hex('#2c3f3b'), hor: hex('#6d8274', 0.85), glow: hex('#b7c08a', 0.45), cloudA: hex('#6e8278', 0.85), cloudB: hex('#101a1a'), cloud: [0.70, 0.16, 0.085, 0.006], deep: hex('#04201f'), scat: hex('#1f8a6c', 0.95), foamCol: hex('#d8e6da', 0.85), light: hex('#cfdcb8'), lightI: 1.8, fill: hex('#7f9a90'), fillI: 1.0, key: [0.75, 0.45, -0.55, 1.9], far: 360, amp: 3.1, chop: 0.86, foam: 1.05, wake: 1, drift: 0.75, rain: 0.35, blow: [13, -13, 2], wet: 1, spray: hex('#c9dad0', 0.8), flash: 1, flashDir: [-0.4, 0.42, 0.8], roll: 0.9, wind: 0.12, expo: 1.05 },
  cargo: { ...BASE, sun: [0.35, 0.42, 0.75], zen: hex('#39444d'), mid: hex('#6a767e'), hor: hex('#a9b1b3'), glow: hex('#c8cdc8', 0.35), cloudA: hex('#a9b2b6'), cloudB: hex('#343c44'), cloud: [0.74, 0.18, 0.09, 0.006], deep: hex('#0b1c26'), scat: hex('#3f6f7c', 0.95), foamCol: hex('#dde4e6', 0.95), light: hex('#dfe6e8'), lightI: 1.7, fill: hex('#93a2ac'), fillI: 1.0, far: 210, amp: 4.0, chop: 0.86, foam: 1.1, wake: 1, drift: 0.8, rain: 0.35, blow: [14, -11, 3], wet: 1, spray: hex('#d5dde0', 0.85), roll: 1, wind: -0.75, expo: 1.0 },
  dark: { ...BASE, sun: [0.3, 0.8, -0.5], zen: hex('#020305'), mid: hex('#04070b'), hor: hex('#122230'), cloudA: hex('#0a1219'), cloudB: hex('#010203'), cloud: [0.8, 0.2, 0.08, 0.004], deep: hex('#010407'), scat: hex('#0c2630', 0.4), foamCol: hex('#5d7680', 0.22), light: hex('#7f9fb8'), lightI: 0.30, fill: hex('#4a6a90'), fillI: 0.34, far: 90, amp: 2.4, chop: 0.8, foam: 1, wake: 0.8, wet: 1, rain: 0, spray: hex('#5d7680', 0.12), lamp: hex('#ff8f35', 27), key: [0.6, 0.5, -0.6, 1.1], lampPos: [-6.2, 5.0, 2.0], roll: 0.7, wind: 0.2, expo: 1.15, env: 0.25 },
  anchors: { ...BASE, sun: [-0.35, 0.55, 0.45], zen: hex('#050b1c'), mid: hex('#0d1f42'), hor: hex('#24406e', 0.8), glow: hex('#3a5a90', 0.3), cloudA: hex('#2a4472', 0.75), cloudB: hex('#060c1d'), cloud: [0.72, 0.18, 0.085, 0.004], deep: hex('#041027'), scat: hex('#1d5590', 0.7), shoal: hex('#1c4468', 0.6), foamCol: hex('#a9c4ea', 0.55), light: hex('#86a8e0'), lightI: 0.85, fill: hex('#4d6ea8'), fillI: 0.6, far: 330, amp: 1.7, chop: 0.78, foam: 1, wake: 0.9, drift: 0.3, wet: 1, rain: 0.42, rainCol: hex('#9db8e4', 0.7), blow: [9, -14, 1], spray: hex('#a9c4ea', 0.4), lamp: hex('#ff9838', 34), lampPos: [-17.6, 8.0, 0], surf: 0.55, roll: 0.8, wind: 0.05, expo: 1.15, env: 0.6 },
  bread: { ...BASE, sun: [-0.62, 0.10, 0.78], zen: hex('#2b4066'), mid: hex('#6d7898'), hor: hex('#dfa392', 0.8), glow: hex('#ff9a70', 0.8), cloudA: hex('#c9959a', 0.85), cloudB: hex('#3c4767'), cloud: [0.56, 0.16, 0.085, 0.002], deep: hex('#172a40'), scat: hex('#6a6f8e', 0.6), foamCol: hex('#e8c8c8', 0.8), light: hex('#ffc9a8'), lightI: 3.0, fill: hex('#7f95c4'), fillI: 0.75, far: 480, amp: 1.1, chop: 0.7, foam: 0.7, wake: 0.7, wet: 0.85, drift: 0.12, spray: hex('#e8c8c8', 0.6), roll: 0.6, wind: 0.05, expo: 1.0 },
  bay: { ...BASE, sun: [-0.45, 0.62, -0.5], zen: hex('#6d7b80'), mid: hex('#99a39f'), hor: hex('#cdd0bf'), glow: hex('#e2dfc0', 0.35), cloudA: hex('#d2d5cb', 1.05), cloudB: hex('#707a7c'), cloud: [0.72, 0.2, 0.09, 0.005], deep: hex('#1c4a40'), scat: hex('#5f9a6e', 0.9), shoal: hex('#8a8a55', 0.95), foamCol: hex('#f0eee0', 1.0), light: hex('#f2efdc'), lightI: 2.6, fill: hex('#a9b6b0'), fillI: 0.95, far: 520, amp: 2.0, chop: 0.84, foam: 1.1, wake: 1.3, drift: 0.7, wet: 1, rain: 0.12, blow: [11, -13, 0], spray: hex('#eeeee2', 0.9), roll: 0.12, load: -0.1, trim: -0.055, list: 0.06, yaw: -0.36, wind: 0.05, spread: 2.3, breakAt: -17.5, expo: 1.0 },
  malta: { ...BASE, sun: [0.35, 0.6, -0.6], zen: hex('#8f999e'), mid: hex('#858f93'), hor: hex('#aab0ae'), glow: hex('#c8cac0', 0.25), cloudA: hex('#a6aeb0'), cloudB: hex('#7f898e'), cloud: [0.86, 0.24, 0.09, 0.004], deep: hex('#173a3c'), scat: hex('#548078', 0.8), shoal: hex('#7d8468', 0.85), foamCol: hex('#e4e8e4', 0.9), light: hex('#d9dfe0'), lightI: 1.5, fill: hex('#94a2a8'), fillI: 1.0, far: 330, amp: 1.5, chop: 0.8, foam: 1, wake: 1.3, drift: 0.5, wet: 1, rain: 0.6, rainCol: hex('#eef3f4', 1.0), blow: [7, -15, 2], spray: hex('#e0e6e4', 0.8), lamp: hex('#ff7a2a', 26), lampPos: [FIRE[0], 2.6, FIRE[1]], roll: 0.05, load: -1.0, trim: -0.05, list: 0.12, yaw: -0.36, wind: 0.05, spread: 2.3, breakAt: -7.5, expo: 1.0 },
};
// frame: the camera stands on the ship, or outside in the world. phase: second of the sea at arrival, chosen for its waves.
const OPEN = { pos: [96, 13, -118], look: [0, 11, 0], fit: [60, 44], frame: 'world', place: null, phase: 40 };
const STOPS = [
  { pos: [49, 6.2, 23], look: [2, 10.5, 1.5], fit: [21, 17.5], frame: 'world', place: 'myra', phase: 10 },
  { pos: [-31.5, 10.6, -10.5], look: [-16.2, 8.0, 0.6], fit: [6.4, 5.8], frame: 'ship', place: 'havens', phase: 10 },
  { pos: [32, 6.5, -39], look: [2.6, 8.2, 0], fit: [24.5, 18.5], frame: 'world', place: 'storm', phase: 31, float: 0.5 },
  { pos: [-7.4, 5.7, -2.7], look: [1.2, 4.7, 5.0], fit: [4.7, 4.3], frame: 'ship', place: null, phase: 31 },
  { pos: [-1.2, 4.7, -3.9], look: [-7.2, 3.75, 0.7], fit: [3.5, 3.1], frame: 'ship', place: null, phase: 12, near: 7, lampShadow: true },
  { pos: [-44, 16, -8.5], look: [-15, 5.6, -0.8], fit: [12, 11.2], frame: 'ship', place: 'lee', phase: 18 },
  { pos: [-0.4, 4.95, -3.1], look: [-7.3, 4.5, 1.6], fit: [3.1, 2.75], frame: 'ship', place: 'lee', near: 6.6, sea: true, phase: 20 },
  { pos: [-30, 17, -49], look: [4, 7.3, 2], fit: [25.5, 20], frame: 'world', place: 'malta', phase: 15 },
  { pos: [80.5, 4.9, -14.5], look: [50, 3.6, -2.6], fit: [14.5, 12.5], frame: 'world', place: 'malta', near: 16, phase: 15 },
];
// two places lie close enough together to fly: the stern to the deck at daybreak, and the wreck to the beach
const FLIGHTS = { 5: { time: 4.2, via: [[-27, 13.5, -7.5], [-14, 10.5, -6.5]] }, 7: { time: 4.6, via: [[-14, 24, -66], [44, 26, -78], [86, 14, -46]] } };

// ---------------------------------------------------------------- who stands where. x, z on the deck, or in the world for frame 'world'; to: the point they face
const RED = '#a3271f', PAULC = '#a39782', DIM = ['#6f6250', '#5c4a3c', '#77684e', '#6a4038', '#4a5260', '#84765c', '#4e5348'];
function crowds(rnd) {
  const L = {}, face = (x, z, to) => -Math.atan2(to[1] - z, to[0] - x), P = (pose, x, z, to, c, o = {}) => ({ pose, x, z, r: face(x, z, to), c: c ?? rnd.pick(WEAR), s: rnd.range(0.95, 1.06), ...o }), W = (...a) => ({ ...P(...a), world: true });
  // Myra: prisoners and soldiers go aboard from the quay, sailors work, dockers carry
  L.myra = [
    W('soldier', 7.9, 12.6, [4, 7], RED), W('stand', 6.4, 10.6, [3, 6], '#c9b48c'), W('stand', 5.6, 11.6, [3, 6], '#7a4a4a'), W('talk', 8.2, 10.4, [6, 10], RED), W('stand', 6.9, 13.2, [3, 6], '#94795a'), W('stand', 7.6, 14.3, [4, 7], '#5b6b80'), W('soldier', 5.2, 13.6, [3, 6], RED), W('stand', 5.4, 9.1, [3, 6], '#8c5a3c', { y: 2.55 }), W('stand', 4.7, 7.7, [3, 5], '#b59a74', { y: 3.2 }),
    W('haul', -2, 10, [6, 10], null), W('stand', -7, 11, [0, 10]), W('talk', -8, 12.2, [-7, 11]), W('stand', -13, 9.4, [-6, 10]), W('haul', -18, 11.5, [-10, 11]), W('stand', -24, 10.4, [-20, 13]), W('talk', -22.6, 11.6, [-24, 10.4]), W('stand', -31, 12, [-20, 12]), W('point', 0.5, 13.4, [2, 5]), W('stand', -36, 10, [-20, 12]), W('stand', 1.7, 14.6, [4, 9]),
    P('haul', 13, 2.6, [20, 3]), P('haul', 12, 3.1, [20, 3]), P('stand', 17.5, 1.8, [30, 12]), P('point', 9.8, 4.1, [10, 12]), P('stand', 2, 4.6, [4, 12]), P('stand', -5, 4.4, [0, 12]), P('stand', -9, 4.2, [-9, 12]), P('talk', -15, 2, [-13, 3], '#5b6b80', { roof: 1 }), P('stand', -13.7, 2.5, [-15, 2], '#b8864a', { roof: 1 }), P('haul', -1, -3, [4, -3]), P('stand', 6, 3.8, [6, 14])];
  // Fair Havens: Paul warns; the centurion hears the master and the owner
  L.havens = [P('speak', -16.9, 0.9, [-14.2, 0.3], PAULC, { roof: 1, s: 1 }), P('soldier', -14.1, 1.4, [-16.9, 0.9], RED, { roof: 1 }), P('talk', -14.3, -0.2, [-16.4, 0.4], '#5b6b80', { roof: 1 }), P('stand', -15.2, -1.5, [-16.6, 0.6], '#b8864a', { roof: 1 }), P('stand', -17.6, 2.3, [-14.6, 1], '#8c5a3c', { roof: 1 }), P('stand', -17.9, 1.5, [-14.6, 0.6], '#87909a', { roof: 1 }),
    P('sit', -8.6, 3.6, [-8, 0]), P('sit', -7.4, 4, [-8, 0]), P('stand', -5.2, 4.3, [0, 20]), P('stand', -3.9, 4.4, [0, 20]), P('haul', 1, 3.3, [-2, 3.3]), P('soldier', -10.4, -3.8, [-10, 9], RED), P('stand', 6.5, 3.2, [8, 3]), P('haul', 12, 2, [16, 2]), P('haul', 11, 2.4, [16, 2]), P('stand', 12, -2.4, [14, -2]), P('sit', 5.4, 2.8, [7, 0]), P('stand', -11.2, 2.4, [-9, 4])];
  // Cauda: hauling the boat in, tightening the cables
  L.storm = [...[-9.6, -8.4, -7.2, -5.9].map((x, i) => P('haul', x, 0.2 + (i % 2) * 0.9, [x - 1, 4])), P('haul', -1.4, -2.6, [2, 6]), P('haul', 0.2, -2.9, [2, 6]), P('haul', 6.4, -2.8, [6, 5]), P('haul', 7.2, -3.4, [6, 5]), P('point', -3.6, -4.5, [-5, -9]), P('kneel', -7.4, -4.5, [-7, -9]), P('kneel', 11, -3, [10, 0]), P('stand', -15.4, -1.8, [-10, -6], null, { roof: 1 }), P('haul', -17.5, 2, [-18.4, 5], null, { roof: 1 }), P('haul', -17.5, -2, [-18.4, -5], null, { roof: 1 }), P('kneel', 14.6, 1.2, [18, 0]), P('kneel', -11.6, 2.4, [-9, 0]), P('sit', -11.8, -2, [-6, 0]), P('sit', -12, -0.8, [-6, 0])];
  // the cargo goes over the starboard rail
  L.cargo = [P('throw', 1.1, 3.9, [1.3, 9], '#a8482f'), P('throw', -2.6, 4.0, [-2.4, 9], '#8c5a3c'), P('throw', 5.4, 3.7, [5.4, 9], '#6f7a58'), P('throw', 0.1, 2.0, [0.6, 9], '#5b6b80', { pose: 'talk' }), P('haul', -3.4, 1.4, [-7, 0], '#94795a'), P('kneel', -5.1, 3.7, [-4, 3.4], '#b59a74'), P('talk', 3.4, 1.9, [4, 6], '#7a4a4a'), P('kneel', 4.2, 0.4, [5, 2]), P('haul', 8.2, 3.2, [2, 4]), P('haul', 9.3, 3.5, [2, 4]), P('throw', 10.4, 3.4, [10.6, 9]), P('kneel', 13, 0.8, [9, 0]), P('stand', 12.2, 2.6, [10, 6]), P('kneel', -6.6, 4.4, [-3, 4])];
  // no sun, no stars: all of them crouch round Paul
  L.dark = [P('speak', -8.0, 0.25, [-4.6, -1.5], PAULC, { s: 1.03 })]; const ring = (n, r, a0, a1, cx, cz, poses) => { for (let i = 0; i < n; i++) { const a = mix(a0, a1, n > 1 ? i / (n - 1) : 0) + rnd.range(-0.07, 0.07), q = r + rnd.range(-0.25, 0.25), x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; const off = Math.abs((x + 8) * 0.52 + (z - 0.25) * 0.854); if (Math.abs(z) < halfBeam(x) - 0.55 && x > -12.4 && (off > 0.62 || x < -8)) L.now.push(P(rnd.pick(poses), x, z, [cx, cz], rnd.pick(DIM), { s: rnd.range(0.95, 1.05) })); } };
  L.now = L.dark; ring(7, 1.95, 0.05, 2.9, -7.6, 0.4, ['sit', 'sitB', 'kneel']); ring(10, 2.95, -0.55, 3.2, -7.6, 0.4, ['sit', 'kneel']); ring(9, 4.0, -0.2, 2.1, -7.6, 0.4, ['sit', 'kneel', 'sit']); ring(4, 3.4, -2.6, -1.9, -7.8, 0.4, ['sit']); L.dark.push(P('soldier', -11.6, 2.8, [-7, 0], '#5a1f1b'), P('sit', -4.3, -2.5, [-8, 0.3], '#3d3a35'), P('sit', -5.3, -3.2, [-8, 0.3], '#4a4038'));
  // midnight: the lead goes down, the cables hold, soldiers cut the boat loose at the bow
  L.anchors = [P('point', -15.6, -4.0, [-16.4, -9], '#87909a'), P('haul', -13.9, -3.9, [-16, -5], '#b59a74'), P('haul', -17.9, -1.2, [-22, -1.4], null, { roof: 1 }), P('haul', -16.9, -1.5, [-22, -1.4], null, { roof: 1 }), P('stand', -16.2, 1.8, [-24, 4], '#94795a', { roof: 1 }), P('talk', -13.8, -1.2, [-10, -2], PAULC, { roof: 1, pose: 'speak' }), P('soldier', -14, 0.2, [0, -6], RED, { roof: 1 }), P('soldier', 11.2, -3.7, [12, -9], RED), P('soldier', 12.8, -3.3, [13, -9], RED), P('kneel', 10, -3.9, [11, -9], RED), P('stand', 14.6, -2.6, [13, -9]), P('stand', 9, -2.4, [12, -6]), P('sit', -9, 2.6, [-8, 0]), P('sit', -8, 3.4, [-8, 0]), P('sit', -6, 3.1, [-8, 0]), P('sit', -4, 2.6, [-4, 0]), P('kneel', -2, 3.4, [0, 0])];
  // first light: Paul gives thanks and breaks the bread
  L.bread = [P('bread', -7.4, 1.55, [-3.6, -2.6], PAULC, { s: 1.03, y: deckY(-7.4) + 0.46 })]; L.now = L.bread; const ringDay = (n, r, a0, a1) => { for (let i = 0; i < n; i++) { const a = mix(a0, a1, i / (n - 1)) + rnd.range(-0.06, 0.06), q = r + rnd.range(-0.2, 0.2), x = -7.4 + Math.cos(a) * q, z = 1.4 + Math.sin(a) * q; if (Math.abs(z) < halfBeam(x) - 0.55 && x > -12.3 && Math.hypot(x + 0.4, z + 3.1) > 2.5 && i % 7 !== 4 && Math.abs((x + 7.4) * 0.55 + (z - 1.6) * 0.83) > 0.55) L.bread.push(P(rnd.pick(['sitB', 'kneel', 'sit']), x, z, [-7.4, 1.5], null)); } };
  ringDay(7, 1.9, -1.9, 0.9); ringDay(8, 2.9, -2.5, 0.75); ringDay(8, 4.1, -1.7, 0.62); L.bread.push(P('soldier', -11.4, 2.6, [-7, 1.5], RED), P('talk', -11.7, 0.6, [-7.4, 1.5], '#94795a'), P('sit', -10, -0.9, [-7.4, 1.5], '#5c4a3c'), P('kneel', -10.6, 0.2, [-7.4, 1.5], '#4a5260'), P('sitB', -9.8, 3.4, [-7.4, 1.5], '#6a5140'), P('stand', -11.6, -1.6, [-7.4, 1.5], '#6a5140'), P('sit', -11.3, -0.6, [-7.4, 1.5], '#4e5348'), P('stand', -5.2, 4.1, [-7.4, 1.5], '#b8864a'), P('stand', -3.6, 4.0, [-7.4, 1.5], '#6f7a58'), P('stand', -2.4, 3.8, [-7.4, 1.5], '#7a4a4a'));
  // aground: everyone holds on, toward the bow
  L.bay = [...Array.from({ length: 24 }, (_, i) => P(rnd.pick(['kneel', 'sit', 'stand', 'haul']), rnd.range(-6, 16), rnd.range(-3.3, 3.3) * (i % 2 ? 1 : 0.8), [24, 0])), P('point', 18, -1.2, [60, 0]), P('stand', 18.4, 1, [60, 0]), P('haul', 12.4, 2.4, [18, 2]), P('haul', 12.1, -2.4, [18, -2]), P('stand', -9.5, -3.4, [20, 0]), P('kneel', -10.6, 2, [20, 0]),
    ...[['stand', 15.6, -2.9], ['stand', 16.8, -2.4], ['haul', 17.9, -1.9], ['stand', 18.9, -1.5], ['point', 19.7, -0.7], ['stand', 17.2, 0.6], ['stand', 16.2, 1.6], ['stand', 14.8, -1.3], ['stand', 19.4, 0.5]].map(([q, x, z], i) => P(q, x, z, [60, -6 + i], WEAR[(i * 5) % 12], { y: deckY(x, z) + 0.4 })), ...[[7.2, -1.2], [8.3, -0.9], [9.4, -1.3], [10.2, -0.4]].map(([x, z], i) => P(i % 2 ? 'stand' : 'talk', x, z, [40, -8], WEAR[(i * 7 + 2) % 12], { y: 3.16 }))];
  // Malta: swimmers first, the rest on planks; islanders keep a fire
  const [fx, fz] = FIRE; L.malta = [W('wade', 54, -5.6, [76, -14], '#77795f', { float: true, wade: 1 }), W('wadeB', 55.2, -0.6, [76, -9], '#6f7a58', { float: true, wade: 1 }), W('wadeB', 56.8, 3.4, [76, -8], '#66707c', { float: true, wade: 1 }), W('wade', 50.8, -8.6, [76, -12], '#b59a74', { float: true, wade: 1 }), W('wadeB', 57.6, -3.2, [76, -17], PAULC, { float: true, wade: 1 }), W('wade', 57.2, -5.6, [76, -16], '#8b9095', { float: true, wade: 1 }), W('kneel', 65.4, -1.4, [76, -4], '#94795a'), W('sit', 67.6, -4.4, [60, 0], '#87909a'), W('stand', 66.8, 1.8, [55, 0], '#7a4a4a'), W('wadeB', 53.4, 7.5, [76, 0], '#8f6a4e', { float: true, wade: 1 }), W('talk', 68.4, -5.2, [67.6, -4.4], '#a08a62'), W('kneel', 66.2, -12, [67, -10.6], '#c9b48c'), W('sitB', 67.2, -10.8, [60, -4], '#4a5260'),
    W('talk', fx - 1.8, fz + 1.3, [fx, fz], '#c9b48c'), W('kneel', fx - 0.4, fz + 1.7, [fx, fz], '#8c5a3c'), W('kneel', fx - 1.9, fz - 0.5, [fx, fz], '#94795a'), W('sitB', fx - 0.9, fz - 1.8, [fx, fz], '#5b6b80'), W('stand', fx + 0.9, fz - 2, [fx, fz], '#b8864a'), W('point', fx - 3.6, fz + 2.6, [50, 0], '#a08a62'),
    ...[[52, -3.4, 1], [48.5, 1.2, 1], [44.5, -7, 0], [50, 6.5, 1], [41, 4, 1], [37, -3, 0], [46, 11, 1], [35, 12, 1], [39, -12, 1], [30, -4.5, 0], [53.6, 3.2, 0], [32, 17, 1], [43, 16, 0], [28, -9, 1]].map(([x, z, p]) => W('swim', x, z, [70, z * 0.4 - 6], WEAR[[0, 2, 4, 5, 7, 8, 10][Math.abs(Math.round(x + z)) % 7]], { float: true, board: !!p })), ...Array.from({ length: 9 }, (_, i) => P(i % 3 ? 'stand' : 'kneel', 6 + i * 1.5, (i % 2 ? 1 : -1) * rnd.range(1.2, 3), [60, -8]))];
  delete L.now; return L;
}

// ---------------------------------------------------------------- the scene
export async function mountShipwreck(canvas, options = {}) {
  const { reducedMotion = false, onReady, onArrive, onQuality, onError } = options;
  const auto = !['high', 'low'].includes(options.quality), own = new Owner();
  let tier = auto ? guessQuality() : options.quality, dead = false, paused = false, raf = 0;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: tier === 'low', powerPreference: 'high-performance' }); } catch (e) { onError?.(e); throw e; }
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.info.autoReset = false;

  const rnd = random(27), scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.2, 5000), clock = { value: 0 }, fine = tier === 'high';
  await breathe(); const baker = new Baker(renderer, own), noise = baker.texture(512, 'void main(){ gl_FragColor = vec4(fbm(vUv, 5., 6), fbm(vUv + .3, 9., 5), cells(vUv, 9.).x, 1.); }'), tex = seaTextures(baker, fine ? 1024 : 512);
  const waves = new Waves(), u = (value) => ({ value }), col = () => u(V(0, 0, 0)), flat = own.add(new T.DataTexture(new Uint16Array([T.DataUtils.toHalfFloat(-60)]), 1, 1, T.RedFormat, T.HalfFloatType)); flat.needsUpdate = true;
  const U = {
    uTime: clock, uNoise: u(noise), uRipple: u(tex.ripple), uFoam: u(tex.foam), uGround: u(flat), uW: u(waves.w), uSea: u(0), uAmp: u(0), uChop: u(0), uPlace: u(new T.Vector4(0, 0, REACH * 2, 0)), uPlaceOn: u(0), uOrg: u(new T.Vector2()), uWindDir: u(new T.Vector2(1, 0)), uShipInv: u(new T.Matrix4()), uShipOn: u(1),
    uZen: col(), uMid: col(), uHor: col(), uGlow: col(), uSun: u(V(0, 1, 0)), uCloudA: col(), uCloudB: col(), uCloud: u(new T.Vector4()), uFlash: u(new T.Vector4(0, 1, 0, 0)), uDeep: col(), uScat: col(), uShoal: col(), uFoamCol: col(), uSunCol: col(), uLampPos: col(), uLampCol: col(),
    uFar: u(500), uFoamK: u(1), uRip: u(1), uWake: u(1), uWet: u(0), uBreak: u(-99), uRain: u(0), uRainCol: col(), uBlow: col(), uDrift: u(0), uSurf: u(0), uSprayCol: col(), uPx: u(400),
  };
  const M = await makeMaterials(baker, tier, own, U);
  const world = new T.Group(), ship = new T.Group(); scene.add(world); world.add(ship);

  // sky
  const domeMat = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, uniforms: U, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec3 vP; uniform sampler2D uNoise; ${SKY} ${CLOUDS} void main(){ gl_FragColor = vec4(min(skyFull(normalize(vP)), vec3(12.)), 1.); ${OUT} }` });
  const dome = new T.Mesh(new T.SphereGeometry(2000, 40, 24), domeMat); dome.frustumCulled = false; dome.renderOrder = -10; world.add(dome);
  const envScene = new T.Scene(), envDome = new T.Mesh(new T.SphereGeometry(20, 32, 20), domeMat); envScene.add(envDome); const pmrem = own.add(new T.PMREMGenerator(renderer)); let envRt = null;
  const refreshEnv = () => { const old = envRt; envRt = pmrem.fromScene(envScene, 0.03, 0.1, 60); scene.environment = envRt.texture; old?.dispose(); };

  const water = seaMesh(U, fine); world.add(water);
  const sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 26, bottom: -26, near: 10, far: 150 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.07; sun.shadow.autoUpdate = false; world.add(sun, sun.target);
  const fill = new T.HemisphereLight(0xffffff, 0x221a14, 1); world.add(fill);
  const keyL = new T.DirectionalLight(0xffffff, 0); world.add(keyL);
  const lamp = new T.PointLight(0xffffff, 0, 60, 1.8), lampSpot = new T.SpotLight(0xffffff, 0, 24, 1.32, 0.35, 1.7); lampSpot.castShadow = true; lampSpot.shadow.mapSize.set(1024, 1024); Object.assign(lampSpot.shadow, { bias: -0.012, normalBias: 0.09, radius: 5, autoUpdate: false }); ship.add(lamp, lampSpot, lampSpot.target);

  // ---- the ship in parts; a stop names the parts it shows
  const part = {}, group = (name, build, parent = ship) => { const g = new T.Group(), b = new Batch(); build(b, M, g); b.build(g); g.name = name; g.visible = false; g.traverse((o) => { if (o.isMesh) o.frustumCulled = false; }); part[name] = g; parent.add(g); return g; };
  await breathe(); group('hull', (b) => { hullBody(b, M); cabin(b, M); goose(b, M); mastAndStays(b, M); });
  group('backStays', (b) => backStays(b, M, false)); group('backSlack', (b) => backStays(b, M, true));
  await breathe(); group('sailHalf', (b) => mainRig(b, M, { gather: 0.52, belly: 1.3, turn: -0.42, top: true })); await breathe(); group('sailFurled', (b) => mainRig(b, M, { gather: 0.9, belly: 0.25, turn: 0.18 })); await breathe(); group('yardDown', (b) => loweredRig(b, M));
  await breathe(); group('foreStowed', (b) => foreRig(b, M, false)); await breathe(); group('foreSet', (b) => foreRig(b, M, true)); await breathe(); group('oarsDown', (b) => steering(b, M, false)); await breathe(); group('oarsUp', (b) => steering(b, M, true));
  await breathe(); group('girding', (b) => underGirding(b, M)); await breathe(); group('cables', (b) => sternCables(b, M, 0.5));
  group('spare', (b) => { for (const s of [1, -1]) anchorShape(b, M, { p: [15.6, railY(15.6) - 0.7, s * (halfBeam(15.6) + 0.22)], r: [s * 0.1, s * 0.35, 0.25] }); });
  group('bowCable', (b) => b.add(rope([20.4, railY(20.4) + 0.1, 2.2], [40, -6, 5], 0.1, 0.8, 12, 7), M.rope));
  group('boat', (b) => boatShape(b, M));
  group('boatFalls', (b) => { for (const x of [-4.8, -0.4]) { b.add(rope([x, 3.5, -7.5], [-2.6, 13.6, -7.3], 0.05), M.rope); } b.add(rope([-2.6, 13.6, -7.3], [1.7, 14.6, -0.4], 0.045, 0.2), M.rope); b.add(rope([1.7, 14.6, -0.4], [-8.5, 3.9, 0.6], 0.045, 0.4), M.rope); b.add(spar([[1.7, 5.2, -0.4], [-0.5, 9.5, -3.9], [-2.7, 13.9, -7.4]], () => 0.15, 8, 8), M.wood); b.add(rope([-2.7, 13.8, -7.4], [2, 24, 0], 0.045), M.rope); b.add(rope([-5.4, 3.4, -7.5], [-9.5, 4.9, -5.2], 0.04, 0.3), M.rope); b.add(rope([0.3, 3.4, -7.5], [4, 5, -5.6], 0.04, 0.3), M.rope); });
  group('boatCut', (b) => { b.add(rope([10.6, railY(10.6) + 0.1, -5.1], [10.9, 1.9, -6.0], 0.045), M.rope); b.add(rope([13.4, railY(13.4) + 0.1, -4.7], [13.6, 2.3, -5.5], 0.045), M.rope); });
  group('lead', (b) => { b.add(ropePath([[-14.2, 4.5, -4.1], [-15.7, 5.1, -4.75], [-16.0, 4.6, -5.6], [-16.2, 1, -6.1], [-16.3, -4, -6.2]], 0.03, 20, 5), M.rope); for (let i = 0; i < 4; i++) b.add(new T.SphereGeometry(0.07, 8, 6), M.rope, { p: [-16.05 - i * 0.03, 3.4 - i * 0.9, -5.78 - i * 0.07] }); b.add(new T.TorusGeometry(0.3, 0.05, 5, 16), M.rope, { p: [-13.2, deckY(-13.2) + 0.08, -4.1], r: [PI / 2, 0, 0] }); });
  group('lantern', (b, m, g) => { // hanging bronze oil lamp: bowl, spout with the flame, three chains, and a hood against the wind
    b.add(lathe([[0, -0.17], [0.05, -0.17], [0.15, -0.1], [0.17, -0.04], [0.13, 0], [0.03, 0.01]], 16), M.bronze); b.add(spar([[0.1, -0.08, 0], [0.22, -0.07, 0], [0.31, -0.02, 0]], (t) => 0.055 - 0.01 * t, 6, 8), M.bronze); b.add(new T.TorusGeometry(0.06, 0.014, 6, 12), M.bronze, { p: [-0.2, -0.03, 0] });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 1.05; b.add(rope([Math.cos(a) * 0.15, -0.02, Math.sin(a) * 0.15], [0, 0.62, 0], 0.009), M.bronze); } b.add(lathe([[0.3, 0.3], [0.2, 0.37], [0.08, 0.41], [0, 0.42]], 18), M.bronze); b.add(rope([0, 0.62, 0], [0, 0.86, 0], 0.014), M.rope);
    g.add(flames([{ p: [0.31, -0.02, 0], w: 0.11, h: 0.24, seed: 0.3, wild: 0 }], clock, noise, 0.85), halos([{ p: [0.31, 0.08, 0], size: 1.2, color: '#ff9438', seed: 0.2 }], clock, 0.26)); });
  group('beacon', (b, m, g) => g.add(halos([{ p: [-17.6, 8, 0], size: 9, color: '#ff8c30', seed: 0.2 }], clock, 0.55)));
  group('lampPost', (b) => { b.add(softBox(0.1, 2.75, 0.1, 0.02), M.wood, { p: [-6.2, 4.3, 2.85], s: [1, 1.2, 1] }); b.add(softBox(0.08, 0.08, 1.05, 0.02), M.wood, { p: [-6.2, 5.86, 2.35] }); });
  group('sternLamp', (b) => { b.add(softBox(0.1, 3.4, 0.1, 0.02), M.wood, { p: [-17, 7.2, 0] }); b.add(softBox(0.8, 0.08, 0.08, 0.02), M.wood, { p: [-17.35, 8.85, 0] }); });
  group('gang', (b) => { b.add(beam([[4.2, 3.95, 5.7], [6, 2.05, 11.8]], 1.3, 0.12), M.deck); for (let i = 1; i < 9; i++) b.add(softBox(1.2, 0.05, 0.07, 0.01), M.wood, { p: [4.2 + i * 0.2, 4.03 - i * 0.211, 5.7 + i * 0.68] }); for (const [x, z] of [[17, 4.2], [-10, 5.3]]) b.add(rope([x, railY(x), z], [x > 0 ? 7.5 : -15, 2.7, 8], 0.07, 0.5), M.rope); }, world);
  group('loaves', (b) => { b.add(softBox(1.35, 0.42, 1.2, 0.05), M.wood, { p: [-7.4, deckY(-7.4) + 0.24, 1.5], r: [0, 0.25, 0] }, 0.3); const at = matrix({ p: [-7.4, deckY(-7.4) + 0.46, 1.55], r: [0, -Math.atan2(-4.15, 3.8), 0], s: 1.03 }); for (const s of [1, -1]) { const h = at.clone().multiply(matrix({ p: [0.46, 1.79, s * 0.13], r: [-s * 0.22, 0, -1.0] })); b.add(new T.SphereGeometry(0.2, 14, 8, s > 0 ? 0 : PI, PI), M.bread, h.clone().multiply(matrix({ s: [1, 0.4, 1] }))); b.add(new T.CircleGeometry(0.198, 16), M.crumb, h.clone().multiply(matrix({ r: [0, s > 0 ? PI : 0, 0], s: [1, 0.4, 1] }))); } for (let i = 0; i < 5; i++) b.add(new T.SphereGeometry(0.15, 10, 6), M.bread, { p: [-6.75 + (i % 3) * 0.2, deckY(-7) + 0.12 + (i > 2 ? 0.09 : 0), 0.35 + (i % 2) * 0.24], s: [1, 0.42, 1] }); b.add(new T.CylinderGeometry(0.42, 0.3, 0.14, 14), M.rope, { p: [-6.55, deckY(-7) + 0.05, 0.47] }); });
  await breathe(); group('ribs', (b) => { b.add(beam(steps(-18.6, -5, 12).map((x) => V(x, keelY(x) - 0.1, 0)), 0.38, 0.48), M.spar); for (let i = 1; i < 9; i++) { const x = -19 + i * 1.45; for (const s of [1, -1]) b.add(spar(steps(0, 0.8 + 0.17 * Math.sin(i * 2.3 + s), 7).map((v) => onHull(x, v, s, v ? -0.32 : 0)), (t) => mix(0.2, 0.12, t), 10, 6), M.spar); } for (const [x, y, z, r, q] of [[-15, 2.4, -3.6, 0.5, 0.3], [-14, 1.4, 3.4, -0.4, -0.2], [-17, 0.6, -2.4, 0.9, 0.5], [-13, 3.2, 1.2, 0.25, 0.9]]) b.add(softBox(5, 0.12, 0.42, 0.03), M.spar, { p: [x, y, z], r: [0.4, q, r] }, 0.3); });
  group('sheetSpray', (b, m, g) => { const e = []; for (const s of [1, -1]) { e.push({ p: [16, 0.6, s * 3.6], v: [4, 8, s * 4], n: 90, size: 0.5, phase: 0.1, period: 6.1, wide: 1.3, gain: 0.5 }, { p: [2, 0.6, s * 5.9], v: [1.5, 7, s * 2.5], n: 70, size: 0.45, phase: 0.45 + s * 0.12, period: 7.3, wide: 1.8, gain: 0.45 }, { p: [-15, 0.6, s * 5], v: [1.5, 7.5, s * 2.5], n: 70, size: 0.45, phase: 0.75 - s * 0.1, period: 6.7, wide: 1.6, gain: 0.45 }); } g.add(splashes(e, U, rnd)); });
  group('sternSpray', (b, m, g) => { const e = []; for (let i = 0; i < 7; i++) e.push({ p: [-19 + (i % 4) * 1.6, 0.5, (i - 3) * 1.8], v: [2.5, 11 + (i % 3) * 2.5, (i - 3) * 0.6], n: 110, size: 0.6, phase: i * 0.147, period: 5.3, wide: 1.6, gain: 0.6 }); g.add(splashes(e, U, rnd)); });
  // in the sea or on land
  await breathe(); group('harbour', (b, m, g) => { g.add(harbour(M, rnd, PLACES.myra.f)); }, world); await breathe(); group('beach', (b, m, g) => { g.add(beachThings(M, rnd, PLACES.malta.f)); const y = malta(...FIRE); g.add(flames(Array.from({ length: 7 }, (_, i) => ({ p: [FIRE[0] + Math.cos(i * 2.4) * 0.26, y + 0.28, FIRE[1] + Math.sin(i * 2.4) * 0.26], w: 0.6, h: rnd.range(0.7, 1.25), seed: rnd.next(), wild: 1 })), clock, noise, 0.4), halos([{ p: [FIRE[0], y + 0.9, FIRE[1]], size: 5, color: '#ff6a1e', seed: 0.4 }], clock, 0.22), plumes([{ p: [FIRE[0], y + 1, FIRE[1]], w: 9, h: 12, seed: 0.6 }], clock, noise, { color: '#8c9094', night: { value: 0 }, from: 0.05, to: 0.3, lean: 0.5, alpha: 0.42 })); }, world);
  // cargo
  const sack = sackShape(), jar = jarShape(), stock = (name, list, jars = [], parent = ship) => { const g = new T.Group(); g.name = name; g.visible = false; if (list.length) g.add(instances(sack, M.sack, list)); if (jars.length) g.add(instances(jar, M.clay, jars)); part[name] = g; parent.add(g); };
  { const a = [], j = []; heap(a, rnd, -8.5, 2.0, 11.6, 4, 3, 3, 0.1); heap(a, rnd, -20, 2.0, 11, 5, 3, 3, 0); for (let i = 0; i < 14; i++) j.push({ p: [-29.5 + (i % 7) * 0.42, 1.9, 10.4 + Math.floor(i / 7) * 0.45], s: 1.15 }); for (let i = 0; i < 8; i++) j.push({ p: [2.4 + (i % 4) * 0.42, 1.9, 15.2 + Math.floor(i / 4) * 0.44], s: 1.15 }); stock('quayCargo', a, j, world); }
  { const a = [], j = []; heap(a, rnd, 7.3, 3.1, 0, 3, 3, 2, 0); heap(a, rnd, -9.6, 2.55, 3.4, 2, 2, 2, 0.2); for (let i = 0; i < 6; i++) j.push({ p: [-11.9 + (i % 3) * 0.42, 2.7, -3.6 + Math.floor(i / 3) * 0.44], s: 1.05 }); stock('deckCargo', a, j); }
  { const j = []; for (let i = 0; i < 9; i++) j.push({ p: [-6.4 + (i % 3) * 0.44, 2.6, 1.0 + Math.floor(i / 3) * 0.44], s: 1.08 }); j.push({ p: [-0.4, 2.85, 1.0], r: [1.5, 0, 0.5], s: 1.08 }); stock('throwing', [], j); }
  // other goods than the wheat: chests and roped bales
  const chest = (b, at) => { const add = (g, m, p) => b.add(g, m, at.clone().multiply(matrix(p)), 0.4); add(softBox(1, 0.6, 0.66, 0.03), M.wood, {}); for (const x of [-0.36, 0.36]) add(softBox(0.09, 0.64, 0.7, 0.02), M.wale, { p: [x, 0, 0] }); add(softBox(1.04, 0.07, 0.7, 0.02), M.wale, { p: [0, 0.31, 0] }); };
  const bale = (b, at) => { b.add(softBox(1.05, 0.58, 0.7, 0.14, 3), M.bale, at.clone(), 0.5); for (const x of [-0.27, 0.27]) b.add(new T.TorusGeometry(0.46, 0.028, 5, 24), M.rope, at.clone().multiply(matrix({ p: [x, 0, 0], r: [0, PI / 2, 0], s: [0.82, 0.68, 1] }))); };
  await breathe(); group('goods', (b) => { [[-3.2, 1.7, 0.3], [-4.3, 2.5, 1.2], [-3.1, 2.9, -0.2]].forEach(([x, z, r], i) => (i % 2 ? chest : bale)(b, matrix({ p: [x, deckY(x, z) + 0.31, z], r: [0, r, 0] }))); chest(b, matrix({ p: [-3.2, 3.21, 2.2], r: [0, 0.5, 0] })); bale(b, matrix({ p: [-1.1, 2.9, 3.7], r: [0, 1.2, 0] })); chest(b, matrix({ p: [2.9, 2.9, 3.1], r: [0, 0.4, 0] })); bale(b, matrix({ p: [6.6, 3.45, 0.7], r: [0, 0.2, 0] })); });
  { const a = []; heap(a, rnd, -10.3, 2.66, -2.9, 2, 3, 2, 0.1); heap(a, rnd, 1.1, 2.6, 3.3, 2, 2, 2, 0.4); heap(a, rnd, -3.2, 2.6, 4.2, 3, 1, 2, 0); stock('wheat', a); }
  // things in the air at the fourth stop: a spar with its ropes (the ship's tackle), a chest and a jar
  const flying = [(b) => { b.add(new T.CylinderGeometry(0.08, 0.12, 3.9, 9), M.wood, {}, 0.4); for (const y of [-1.5, -0.4, 0.8, 1.7]) for (const o of [0, 0.09, 0.18]) b.add(new T.TorusGeometry(0.13, 0.035, 5, 12), M.rope, { p: [0, y + o, 0], r: [PI / 2, 0, 0] }); b.add(ropePath([[0, 1.8, 0.1], [0.5, 1.2, 0.3], [0.7, 0.3, 0.2], [0.35, -0.6, 0.3], [0.6, -1.4, 0.1]], 0.035, 24, 5), M.rope); b.add(new T.SphereGeometry(0.17, 10, 8), M.wale, { p: [0.62, -1.5, 0.1], s: [0.6, 1.2, 1] }); }, (b) => chest(b, new T.Matrix4()), (b) => b.add(jar, M.clay)].map((make, i) => { const o = new T.Group(), b = new Batch(); make(b); b.build(o); o.traverse((q) => { q.frustumCulled = false; }); o.visible = false; ship.add(o); return { o, spar: !i, x: [1.2, -1.5, 5.4][i], at: [0.665, 0.70, 0.2][i] }; });
  const planks = instances(softBox(2.6, 0.11, 0.42, 0.03), M.spar, Array.from({ length: 40 }, () => ({}))); planks.visible = false; world.add(planks);

  // foam round everyone in the water
  const disc = new T.PlaneGeometry(2, 2); disc.rotateX(-PI / 2); const rings = new T.InstancedMesh(disc, new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -8, uniforms: { uFoam: U.uFoam, uFoamCol: U.uFoamCol, uSea: U.uSea }, vertexShader: 'varying vec2 vU, vP; void main(){ vU = uv * 2. - 1.; vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vP = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec2 vU, vP; uniform sampler2D uFoam; uniform vec3 uFoamCol; uniform float uSea; void main(){ float d = length(vU), a = smoothstep(.12, .3, d) * (1. - smoothstep(.42, .98, d)); vec4 f = texture2D(uFoam, vP * .21 + uSea * .01); a *= .25 + .95 * max(f.r, f.g * .7); gl_FragColor = vec4(uFoamCol * 1.05, clamp(a, 0., 1.)); ${OUT} }` }), 40); rings.frustumCulled = false; rings.renderOrder = 1; rings.visible = false; world.add(rings);

  // ---- people: one instanced mesh for each gesture on the ship and on land
  const crowd = crowds(rnd), folk = {}, small = fine ? 0.06 : 0.068, far = fine ? 0.08 : 0.09, shapes = {};
  const shape = (key) => (shapes[key] ??= own.add(((pose, small) => pose === 'speak' || pose === 'bread' ? person(PAUL[pose], fine ? 0.03 : 0.036, { fine: true, mantle: 0.5, hair: '#77706a', bald: true, tuck: pose === 'bread' }) : pose === 'soldier' ? person({ ...POSES.stand, elbowR: [0.12, 1.12, -0.32], handR: [0.3, 1.28, -0.36] }, small, { helmet: true, mantle: 0.8 }) : person(POSES[pose], small, { mantle: ['swim', 'wade', 'wadeB', 'haul', 'throw'].includes(pose) ? 0 : 0.62, hood: pose === 'sit', bare: pose === 'swim' || pose === 'throw' || pose === 'haul' }))(key.replace('~', ''), key.endsWith('~') ? far : small)));
  for (const [stop, list] of Object.entries(crowd)) { const n = {}, eye = STOPS[NAMES.indexOf(stop)].pos; for (const p of list) { p.far = p.pose !== 'speak' && Math.hypot(p.x - eye[0], p.z - eye[2]) > (STOPS[NAMES.indexOf(stop)].near ?? 27); const k = p.key = p.pose + (p.far ? '~' : '') + (p.world ? '|w' : '|s'); n[k] = (n[k] ?? 0) + 1; } for (const k in n) folk[k] = Math.max(folk[k] ?? 0, n[k]); }
  for (const k in folk) { await breathe(); const [pose, where] = k.split('|'), m = new T.InstancedMesh(shape(pose), M.folk, folk[k]); m.setColorAt(0, new T.Color(1, 1, 1)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; m.visible = false; (where === 'w' ? world : ship).add(m); folk[k] = m; }
  const spears = new T.InstancedMesh(new T.CylinderGeometry(0.018, 0.018, 2.3, 6), M.wood, 12), spearsW = new T.InstancedMesh(spears.geometry, M.wood, 6); for (const [s, p] of [[spears, ship], [spearsW, world]]) { s.frustumCulled = false; s.castShadow = true; s.visible = false; p.add(s); }
  let floaters = [], tint = new T.Color();
  function seat(name) {
    for (const k in folk) { folk[k].count = 0; folk[k].visible = false; } let ns = 0, nw = 0; floaters = []; const f = PLACES[STOPS[NAMES.indexOf(name)]?.place]?.f;
    for (const p of crowd[name] ?? []) { const m = folk[p.key], i = m.count++, y = p.y ?? (p.world ? Math.max(f(p.x, p.z), name === 'myra' ? 1.95 : -0.75) : p.roof ? roofY + 0.2 : deckY(p.x, p.z)); m.visible = true; m.castShadow = !p.far || name === 'bread' || name === 'dark'; m.setMatrixAt(i, matrix({ p: [p.x, y, p.z], r: [0, p.r, 0], s: p.s })); m.setColorAt(i, tint.set(p.c));
      if (p.pose === 'soldier') { const q = matrix({ p: [p.x + Math.cos(p.r) * 0.32 - Math.sin(p.r) * 0.38, y + 1.15, p.z - Math.sin(p.r) * 0.32 - Math.cos(p.r) * 0.38] }); p.world ? spearsW.setMatrixAt(nw++, q) : spears.setMatrixAt(ns++, q); } if (p.float) floaters.push({ m, i, p, turn: p.r }); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; }
    spears.count = ns; spears.visible = ns > 0; spearsW.count = nw; spearsW.visible = nw > 0; spears.instanceMatrix.needsUpdate = spearsW.instanceMatrix.needsUpdate = true;
  }

  const SHOW = {
    open: ['hull', 'yardDown', 'foreStowed', 'oarsUp', 'lantern', 'sternLamp', 'beacon', 'sheetSpray'],
    myra: ['hull', 'sailHalf', 'foreStowed', 'oarsDown', 'spare', 'boat', 'gang', 'harbour', 'quayCargo'],
    havens: ['hull', 'sailFurled', 'foreStowed', 'oarsUp', 'spare', 'boat', 'deckCargo', 'bowCable'],
    storm: ['hull', 'yardDown', 'foreStowed', 'oarsDown', 'spare', 'boat', 'boatFalls', 'girding', 'deckCargo', 'sheetSpray'],
    cargo: ['hull', 'yardDown', 'foreStowed', 'oarsDown', 'spare', 'girding', 'boat', 'throwing', 'goods', 'sheetSpray'],
    dark: ['hull', 'yardDown', 'foreStowed', 'oarsUp', 'girding', 'boat', 'lantern', 'lampPost', 'wheat'],
    anchors: ['hull', 'yardDown', 'foreStowed', 'oarsUp', 'girding', 'boat', 'boatCut', 'cables', 'lead', 'lantern', 'sternLamp', 'wheat', 'sheetSpray'],
    bread: ['hull', 'yardDown', 'foreStowed', 'oarsUp', 'girding', 'cables', 'loaves', 'wheat'],
    bay: ['hull', 'yardDown', 'foreSet', 'oarsDown', 'girding', 'ribs', 'sternSpray'],
    malta: ['hull', 'backSlack', 'yardDown', 'foreSet', 'girding', 'ribs', 'sternSpray', 'beach'],
  };
  const BOAT = { myra: [-31, 0, -1.5, 0], havens: [-33, 0, 5, -0.4], storm: [-2.6, 2.7, -7.5, 0], cargo: [9.4, 3.2, -0.4, 0.05], dark: [9.4, 3.2, -0.4, 0.05], anchors: [-0.5, 0, -10, 0.3] };
  const rain = rainfall(fine ? 1500 : 800, [34, 26, 34], U), drift = spindrift(fine ? 1400 : 600, U), curtain = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { uA: { value: 0 } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform float uA; void main(){ gl_FragColor = vec4(0., 0., 0., uA); }' }));
  curtain.frustumCulled = false; curtain.renderOrder = 999; curtain.visible = false; world.add(rain, drift); scene.add(curtain);
  await breathe(); const map = chart(own, noise, fine, clock); map.visible = false; await breathe(); scene.add(map); // it brings its own light

  // ---- weather
  const now = structuredClone(MOODS.open); let name = 'open', place = null; const places = {};
  const setV = (o, a) => o.value.set(a[0], a[1], a[2]);
  function weather(m) { // numbers from a mood into the shaders and lamps
    for (const [k, v] of [['uZen', m.zen], ['uMid', m.mid], ['uHor', m.hor], ['uGlow', m.glow], ['uCloudA', m.cloudA], ['uCloudB', m.cloudB], ['uDeep', m.deep], ['uScat', m.scat], ['uShoal', m.shoal], ['uFoamCol', m.foamCol], ['uRainCol', m.rainCol], ['uBlow', m.blow], ['uSprayCol', m.spray]]) setV(U[k], v);
    U.uSun.value.set(...m.sun).normalize(); U.uCloud.value.set(...m.cloud); U.uSunCol.value.set(...m.light).multiplyScalar(m.lightI * 0.32); U.uFar.value = m.far; U.uFoamK.value = m.foam; U.uRip.value = m.rip; U.uWake.value = m.wake; U.uWet.value = m.wet; U.uBreak.value = m.breakAt; U.uRain.value = reducedMotion ? 0 : m.rain; U.uDrift.value = m.drift; U.uSurf.value = m.surf; U.uAmp.value = waves.amp = m.amp; U.uChop.value = waves.chop = m.chop;
    sun.color.setRGB(...m.light); keyL.color.setRGB(...m.light); keyL.intensity = m.key[3]; keyL.position.set(m.key[0], m.key[1], m.key[2]).multiplyScalar(40); fill.color.setRGB(...m.fill); fill.intensity = m.fillI * 1.6; fill.groundColor.setRGB(...m.deep).lerp(tint.setRGB(...m.fill), 0.18); scene.environmentIntensity = m.env; rain.visible = U.uRain.value > 0.01; drift.visible = m.drift > 0.01;
  }
  function setPlace(k) { for (const p of Object.values(places)) p.mesh.visible = false; place = k; if (!k) { U.uPlaceOn.value = 0; return; } const p = (places[k] ??= (() => { const q = makePlace(k, M, own, fine); world.add(q.mesh); return q; })()); p.mesh.visible = !STOPS.some((s) => s.place === k && s.sea && NAMES[STOPS.indexOf(s)] === name); U.uGround.value = p.tex; U.uPlace.value.set(p.focus[0], p.focus[1], REACH * 2, 0); U.uPlaceOn.value = 1; }
  /** Which parts, people and land belong to a stop. */
  function dressStage(k) {
    name = k; for (const n in part) part[n].visible = SHOW[k].includes(n) || (n === 'backStays' && k !== 'malta'); setPlace(k === 'open' ? null : STOPS[NAMES.indexOf(k)].place); seat(k);
    const b = BOAT[k]; if (b) { part.boat.position.set(b[0], b[1], b[2]); part.boat.rotation.set(0, b[3], 0); } part.lantern.position.set(...MOODS[k].lampPos); flying.forEach((q) => { q.o.visible = k === 'cargo'; });
    planks.visible = k === 'bay' || k === 'malta'; planks.count = k === 'bay' ? 16 : 40; const r = random(k === 'bay' ? 4 : 8); drifting = Array.from({ length: planks.count }, (_, i) => (k === 'bay' ? { x: -34 + r.next() * 30, z: -20 + r.next() * 34 } : { x: 18 + r.next() * 44, z: -18 + r.next() * 40 })).map((q) => ({ ...q, r: r.next() * 6, s: 0.5 + r.next() * 0.8 }));
    if (k === 'malta') floaters.filter((f) => f.p.board).forEach((f, i) => { drifting[i] = { x: f.p.x + Math.cos(f.turn) * 0.42, z: f.p.z - Math.sin(f.turn) * 0.42, r: f.turn, s: 0.8, by: f }; });
    const m = MOODS[k]; waves.wind(m.wind, m.len); if (m.spread !== 1) SWELL.forEach(([, , turn], i) => { const q = m.wind + turn * m.spread, w = waves.w[i], len = Math.hypot(w.x, w.y); w.x = Math.cos(q) * len; w.y = Math.sin(q) * len; }); U.uWindDir.value.set(Math.cos(m.wind), Math.sin(m.wind)); lampTurn = !!STOPS[NAMES.indexOf(k)]?.lampShadow; shadowDirty = 3;
  }
  let drifting = [], lampTurn = false, shadowDirty = 3, seaT0 = 0;

  // ---- state
  const look = dragLook(canvas, own), inset = { left: 0, bottom: 0 }, insetTo = { left: 0, bottom: 0 }, view = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 }; if (reducedMotion) clock.value = 20;
  let W = 1, H = 1, station = -1, aerial = false, arrive = null, move = null, bloom = null, frames = 0, last = 0, sharp = 1, dark = 0, holdT = 0;
  const euler = new T.Euler(0, 0, 0, 'YXZ'), q1 = new T.Quaternion(), q2 = new T.Quaternion(), m1 = new T.Matrix4(), v1 = V(0, 0, 0), v2 = V(0, 0, 0), v3 = V(0, 0, 0), up = V(0, 1, 0), motion = { y: 0 };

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

  /** The hull rides on the same waves that the water shows. */
  function float() {
    waves.t = U.uSea.value; const m = now, c = Math.cos(m.yaw), s = -Math.sin(m.yaw), at = (x, z) => waves.at(x * c - z * s, x * s + z * c), a = at(14, 0), b = at(-14, 0), l = at(0, 5), r = at(0, -5), o = at(0, 0), k = m.roll;
    const y = ((a + b) * 0.28 + (l + r + o) * 0.147) * Math.min(1, k), pitch = clamp(Math.atan2(a - b, 28) * 0.62, -0.13, 0.13) * k, roll = clamp(Math.atan2(r - l, 10) * 0.28, -0.075, 0.075) * k; motion.y = y;
    ship.position.set(0, y + m.load, 0); euler.set(roll + m.list, m.yaw, pitch + m.trim, 'YXZ'); ship.quaternion.setFromEuler(euler); ship.updateMatrixWorld(true); U.uShipInv.value.copy(ship.matrixWorld).invert();
    if (part.boat.visible && BOAT[name]?.[1] === 0) { const [bx, , bz, br] = BOAT[name]; v1.set(bx, 0, bz).applyMatrix4(ship.matrixWorld); v1.y = waves.at(v1.x, v1.z) + 0.05; const p1 = waves.at(v1.x + 2, v1.z) - waves.at(v1.x - 2, v1.z), p2 = waves.at(v1.x, v1.z + 0.8) - waves.at(v1.x, v1.z - 0.8); q1.setFromEuler(euler.set(-Math.atan2(p2, 1.6) * 0.5, br, Math.atan2(p1, 4) * 0.8, 'YXZ')); q2.copy(ship.quaternion).invert(); part.boat.position.copy(v1.applyMatrix4(U.uShipInv.value)); part.boat.quaternion.copy(q2.multiply(q1)); }
    for (const f of floaters) { const t = U.uSea.value, x = f.p.x + 0.5 * Math.sin(t * 0.4 + f.i), z = f.p.z + 0.4 * Math.cos(t * 0.33 + f.i * 2); f.x = x; f.z = z; f.y = waves.at(x, z) * wavesNear(x, z) + (f.p.board ? 0.16 : 0.02); f.ring = f.y; if (f.p.wade) f.y -= clamp(0.35 - PLACES[place].f(x, z), 0.35, 1.02); f.m.setMatrixAt(f.i, matrix({ p: [x, f.y, z], r: [0, f.turn, (f.p.wade ? -0.16 : 0.12) + 0.06 * Math.sin(t * 1.3 + f.i)], s: f.p.s })); f.m.instanceMatrix.needsUpdate = true; }
    const wet = floaters.filter((f) => f.p.wade); rings.visible = wet.length > 0; rings.count = wet.length; wet.forEach((f, i) => rings.setMatrixAt(i, matrix({ p: [f.x, f.ring + 0.1, f.z], r: [0, f.turn + i, 0], s: 1.25 }))); rings.instanceMatrix.needsUpdate = true;
    if (planks.visible) { drifting.forEach((d, i) => { const t = U.uSea.value, x = d.by ? d.by.x + Math.cos(d.r) * 0.42 : d.x + Math.sin(t * 0.3 + i) * 0.6, z = d.by ? d.by.z - Math.sin(d.r) * 0.42 : d.z + Math.cos(t * 0.27 + i * 2) * 0.6, y = d.by ? d.by.y - 0.08 : waves.at(x, z) * wavesNear(x, z), e = 1.1, sl = (waves.at(x + Math.cos(d.r) * e, z - Math.sin(d.r) * e) - waves.at(x - Math.cos(d.r) * e, z + Math.sin(d.r) * e)) / (2 * e); planks.setMatrixAt(i, matrix({ p: [x, y + 0.02, z], r: [0.1 * Math.sin(t + i), d.r, Math.atan(sl) * 0.8], s: [d.s, 1, 1] })); }); planks.instanceMatrix.needsUpdate = true; }
    if (name === 'cargo') for (const q of flying) { // thrown from the rail, once in seven seconds each
      const t = ((U.uSea.value / 7 + q.at) % 1) * 7, l = Math.min(t, 2.1); q.o.visible = t < 2.1 || reducedMotion; q.o.position.set(q.x + 0.25 * l, 4.25 + 4.2 * l - 4.4 * l * l, 4.75 + 2.6 * l); q.spar ? q.o.rotation.set(0.35, 0.5, 1.15 - l * 0.5) : q.o.rotation.set(l * 2.2, q.x, l * 1.6); }
  }
  const wavesNear = (x, z) => mix(0.16, 1, smooth(0.2, 9, -(PLACES[place]?.f(x, z) ?? -60)));

  /** Camera of a stop, in the world, with a slow drift so that the picture breathes. */
  function shot(st, out, swing) {
    const s = reducedMotion ? 0 : swing, t = clock.value, f = free(), ratio = f.w / f.h, far = st.pos[0] === 0 ? 1 : V(...st.pos).distanceTo(v1.set(...st.look)); out.half = lens({ pos: v1.set(...st.pos), look: v2.set(...st.look), fit: st.fit }, ratio); if (st === OPEN && ratio < 1) out.half = Math.min(out.half, 0.62);
    v1.set(...st.pos); v2.set(...st.look); const a = 0.018 * s * Math.sin(t * 0.13); v1.sub(v2).applyAxisAngle(up.set(0, 1, 0), a).add(v2); v1.y += far * 0.006 * s * Math.sin(t * 0.19 + 1);
    if (st.frame === 'ship') { // on deck the camera shares only part of the roll, so the horizon stays easy on the stomach
      q1.identity().slerp(ship.quaternion, 0.45); v3.set(0, ship.position.y, 0); v1.applyQuaternion(ship.quaternion).add(v3); v2.applyQuaternion(ship.quaternion).add(v3); up.set(0, 1, 0).applyQuaternion(q1);
    } else { const y = motion.y * (st.float ?? 0.25); v1.y += y; v2.y += y; v1.y = Math.max(v1.y, waves.at(v1.x, v1.z) * wavesNear(v1.x, v1.z) + 1.6); up.set(0, 1, 0); }
    out.pos.copy(v1); out.quat.setFromRotationMatrix(m1.lookAt(v1, v2, up)); return out;
  }
  const viewB = { pos: V(0, 0, 0), quat: new T.Quaternion(), half: 0.5 };
  function pose(dt) {
    if (aerial) { const f = free(), ratio = f.w / f.h, tall = ratio < 1; map.userData.turn(tall); const half = 0.36, a = 81, b = 33, d = tall ? Math.max(a / half, b / half / ratio) : Math.max(b / half, a / half / ratio); view.pos.set(tall ? d * 0.10 : -1, d, tall ? 0 : d * 0.16); v1.set(tall ? 0 : -1, 0, 0); view.quat.setFromRotationMatrix(m1.lookAt(view.pos, v1, up.set(tall ? -1 : 0, 0, tall ? 0 : -1))); view.half = half; }
    else if (move?.curve) { // a flight between two neighbours
      const e = smooth(0, 1, move.k), A = STOPS[move.from], B = STOPS[move.to]; shot(A, view, 1); shot(B, viewB, 1); const p = move.curve.getPointAt(e), wa = (1 - e) ** 3, wb = e ** 3; p.addScaledVector(v1.copy(view.pos).sub(move.a), wa).addScaledVector(v1.copy(viewB.pos).sub(move.b), wb); view.pos.copy(p);
      const la = v2.set(...A.look), lb = v3.set(...B.look); if (A.frame === 'ship') la.applyMatrix4(ship.matrixWorld); if (B.frame === 'ship') lb.applyMatrix4(ship.matrixWorld); la.lerp(lb, smooth(0.1, 0.9, move.k)); q1.setFromRotationMatrix(m1.lookAt(p, la, up.set(0, 1, 0))); view.quat.slerp(q1, smooth(0, 0.15, move.k)); view.quat.slerp(viewB.quat, smooth(0.8, 1, move.k)); view.half = mix(view.half, viewB.half, e);
    } else { shot(station < 0 ? OPEN : STOPS[station], view, 1); if (move) view.pos.addScaledVector(v1.set(0, 0, -1).applyQuaternion(view.quat), move.push ?? 0); }
    look.scale = clamp(view.half * 1.5, 0.35, 1); look.step(dt); cam.position.copy(view.pos); cam.quaternion.copy(view.quat);
    if (Math.abs(look.yaw) + Math.abs(look.pitch) > 1e-4) { q1.setFromAxisAngle(up.set(0, 1, 0), look.yaw * (aerial ? 0 : 1)); cam.quaternion.premultiply(q1); q1.setFromAxisAngle(v1.set(1, 0, 0), clamp(look.pitch, -0.6, 0.7) * (aerial ? 0.25 : 1)); cam.quaternion.multiply(q1); }
    lensTo(view.half); cam.updateMatrixWorld();
  }

  function lights() {
    const m = now, t = clock.value, calm = reducedMotion ? 0 : 1; let fl = 0;
    if (calm && MOODS[name].flash && !move) { const p = (t - holdT + 11) % 17; fl = p < 0.35 ? smooth(0, 0.35, p) : 1 - smooth(0.35, 1.7, p); } // one soft flash in 17 seconds
    U.uFlash.value.set(...(MOODS[name].flashDir ?? [0, 1, 0]), 0).normalize(); U.uFlash.value.w = fl * 0.55; sun.intensity = m.lightI * (1 + fl * 0.35); sun.position.copy(U.uSun.value).multiplyScalar(75).add(v1.set(0, 7, 0)); sun.target.position.set(0, 7, 0);
    if (name === 'malta' || (move?.curve && move.to === 8)) { sun.position.x += 46; sun.target.position.x += 46; }
    const br = 1 + calm * (0.03 * Math.sin(t * 1.7) + 0.02 * Math.sin(t * 2.9 + 1)), I = Math.max(...m.lamp); v1.set(...m.lampPos); if (name === 'malta') { lamp.position.copy(v1).applyMatrix4(U.uShipInv.value); } else lamp.position.copy(v1);
    lamp.color.setRGB(m.lamp[0] / (I || 1), m.lamp[1] / (I || 1), m.lamp[2] / (I || 1)); lamp.intensity = I * br * (lampTurn ? 0.55 : 1); lampSpot.color.copy(lamp.color); lampSpot.position.copy(lamp.position); lampSpot.position.y += 0.1; lampSpot.target.position.copy(lamp.position).setY(0); lampSpot.intensity = lampTurn ? I * br * 1.5 : 0;
    U.uLampCol.value.set(...m.lamp).multiplyScalar((name === 'anchors' ? 0 : name === 'open' ? 1.6 : 0.6) * br); U.uLampPos.value.copy(lamp.position).applyMatrix4(ship.matrixWorld); renderer.toneMappingExposure = aerial ? 1 : m.expo;
  }

  const COLORS = Object.keys(MOODS.open).filter((k) => Array.isArray(MOODS.open[k]) || typeof MOODS.open[k] === 'number');
  const blend = (a, b, e) => { for (const k of COLORS) now[k] = Array.isArray(a[k]) ? a[k].map((v, i) => mix(v, b[k][i], e)) : mix(a[k], b[k], e); };
  function place0(i) { // everything of stop i at once
    const k = i < 0 ? 'open' : NAMES[i]; station = i; Object.assign(inset, insetTo); Object.assign(now, structuredClone(MOODS[k])); dressStage(k); seaT0 = clock.value - (i < 0 ? OPEN : STOPS[i]).phase; holdT = clock.value; weather(now); refreshEnv();
  }
  function advance(dt) {
    if (!move) return; const m = move;
    if (m.curve) { m.k = Math.min(1, m.k + dt / m.time); const e = smooth(0.12, 0.88, m.k); blend(MOODS[NAMES[m.from]], MOODS[NAMES[m.to]], e); weather(now); if (!m.swapped && m.k > 0.5) { m.swapped = true; const s = U.uSea.value; dressStage(NAMES[m.to]); seaT0 = clock.value - s; station = m.to; blend(MOODS[NAMES[m.from]], MOODS[NAMES[m.to]], e); weather(now); refreshEnv(); } dark = reducedMotion ? 0 : smooth(0.09, 0.02, Math.abs(m.k - 0.5)); if (m.k === 1) finish(); return; }
    m.k += dt; if (m.k < 0.34) { dark = smooth(0, 0.34, m.k); m.push = m.k * 3 * m.step; } else { if (!m.swapped) { m.swapped = true; place0(m.to); } dark = 1 - smooth(0.4, 0.86, m.k); m.push = -(1 - smooth(0.34, 0.9, m.k)) * 1.2 * m.step; } if (m.k >= 0.9) finish();
  }
  function finish() { dark = 0; move = null; const f = arrive; arrive = null; f?.(true); }

  function draw(dt) {
    renderer.info.reset(); advance(dt); U.uSea.value = clock.value - seaT0; map.visible = aerial; world.visible = !aerial;
    for (const k in inset) inset[k] = Math.abs(insetTo[k] - inset[k]) < 1 ? insetTo[k] : mix(inset[k], insetTo[k], 1 - Math.exp(-dt * 7)); // the picture slides beside the card
    if (!aerial) float(); pose(dt); if (!aerial) { lights(); U.uOrg.value.set(cam.position.x * 0.55, cam.position.z * 0.55); dome.position.copy(cam.position); } else renderer.toneMappingExposure = 1;
    curtain.visible = dark > 0.003; curtain.material.uniforms.uA.value = dark; if (!aerial) { sun.shadow.needsUpdate = !lampTurn; lampSpot.shadow.needsUpdate = lampTurn || shadowDirty > 0; if (shadowDirty > 0) shadowDirty--; }
    if (!ready) return; // before the shaders are there: only light and lens are set
    if (bloom) bloom.render(scene, cam); else { renderer.setRenderTarget(null); renderer.render(scene, cam); }
  }
  const ease = () => { if (!auto) return; if (tier === 'high') api.setQuality('low'); else if (sharp > 0.5) { sharp = Math.max(0.5, sharp - 0.25); applyTier(); } };
  let watch = frameWatch(42, ease);
  function tick(t) {
    if (dead) return; raf = 0; if (paused || document.hidden) return;
    raf = requestAnimationFrame(tick); const ms = last ? t - last : 16; last = t; const dt = Math.min(ms / 1000, 0.1);
    if (!reducedMotion) clock.value += dt; else if (frames < 4) clock.value += 0.001;
    try { draw(dt); } catch (e) { api.pause(); onError?.(e); return; }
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
      const from = station, back = i < from, f = Math.abs(i - from) === 1 && FLIGHTS[back ? i : from];
      if (f && from >= 0) { place0(from); const a = shot(STOPS[from], view, 1).pos.clone(), b = shot(STOPS[i], viewB, 1).pos.clone(), via = f.via.map((p) => V(...p)); if (back) via.reverse(); move = { curve: new T.CatmullRomCurve3([a, ...via, b], false, 'centripetal'), a, b, from, to: i, time: f.time, k: 0 }; }
      else move = { k: 0, to: i, step: STOPS[i].frame === 'ship' ? 0.35 : 1.4 };
      station = from; return new Promise((done) => { let ok = false; arrive = (there) => { if (!ok) { ok = true; if (there) onArrive?.(i); done(); } }; });
    },
    setAerial(on) { if (!!on === aerial) return; if (move) { const to = move.to; move = null; dark = 0; place0(to); const f = arrive; arrive = null; f?.(); } aerial = !!on; Object.assign(inset, insetTo); look.reset(); look.yaw = look.pitch = 0; shadowDirty = 3; pose(0); /* so that project() is right at once */ },
    project(k) { const p = map.userData.marks[NAMES.indexOf(k)]; if (!p || !aerial) return { x: 0, y: 0, visible: false }; v1.copy(p).project(cam); const x = (v1.x * 0.5 + 0.5) * W, y = (0.5 - v1.y * 0.5) * H; return { x, y, visible: v1.z < 1 && x >= 0 && x <= W && y >= 0 && y <= H }; },
    setInset({ left = 0, bottom = 0 } = {}) { insetTo.left = left; insetTo.bottom = bottom; if (!frames || aerial || reducedMotion) Object.assign(inset, insetTo); },
    setTime() { /* every stop has its own hour */ },
    setQuality(q) { if (!TIERS[q] || q === tier) return; change(q).then(() => { watch = frameWatch(42, ease); onQuality?.(tier); }); },
    pause() { paused = true; cancelAnimationFrame(raf); raf = 0; }, resume() { paused = false; start(); },
    dispose() { if (dead) return; dead = true; cancelAnimationFrame(raf); arrive?.(); own.freeScene(scene); envDome.geometry.dispose(); envRt?.dispose(); bloom?.dispose(); renderer.dispose(); },
    debug: { info: () => ({ calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, quality: tier, sharp, station, name }), scene, cam, now, U, MOODS, STOPS, OPEN, place0, step: (dt) => { if (!reducedMotion) clock.value += dt; draw(dt); } },
  };
  applyTier(); place0(-1); draw(0); await prepare3d(renderer, scene, cam, bloom); ready = true; start(); onQuality?.(tier);
  return api;
}

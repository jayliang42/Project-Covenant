// @ts-nocheck: plain JavaScript, and three ships no types here. The public types are in tabernacle.d.ts.
// Reusable parts for the 3D scenes: seeded random numbers, surfaces painted on the GPU,
// geometry batching, a small sculptor, cloth, particles, bloom, walk path and render loop.
// Everything is made in code. The only dependency is three.
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;

/** Seeded random numbers, so the scene looks the same on every visit. */
export function random(seed) {
  let s = seed | 0;
  const next = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return { next, range: (a, b) => a + (b - a) * next(), pick: (list) => list[Math.floor(next() * list.length)] };
}

// ---------------------------------------------------------------- surfaces

/** Noise that repeats at the edge of the tile. `per` is the number of cells across it. */
export const NOISE = /* glsl */ `
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h22(vec2 p){ float n = h21(p); return vec2(n, h21(p + n + 17.3)); }
float vnoise(vec2 uv, vec2 per){
  vec2 p = uv * per, i = floor(p), f = fract(p); f = f*f*f*(f*(f*6.-15.)+10.);
  #define C(o) h21(mod(i + o, per) + per * 1.7)
  return mix(mix(C(vec2(0,0)), C(vec2(1,0)), f.x), mix(C(vec2(0,1)), C(vec2(1,1)), f.x), f.y);
}
float fbm(vec2 uv, vec2 per, int n){
  float a = .5, s = 0., t = 0.;
  for (int i = 0; i < 7; i++){ if (i >= n) break; s += a * vnoise(uv, per); t += a; a *= .5; per *= 2.; }
  return s / t;
}
float fbm(vec2 uv, float per, int n){ return fbm(uv, vec2(per), n); }
// distance to the nearest and second nearest cell centre, and the cell's own number
vec3 cells(vec2 uv, float per){
  vec2 p = uv * per, i = floor(p), f = fract(p); vec3 r = vec3(9., 9., 0.);
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++){
    vec2 o = vec2(x, y), h = h22(mod(i + o, per) + 3.1); float d = length(o + h - f);
    if (d < r.x) { r = vec3(d, r.x, h21(h * 91.7)); } else if (d < r.y) r.y = d;
  }
  return r;
}
vec3 srgb(float r, float g, float b){ return pow(vec3(r, g, b) / 255., vec3(2.2)); }
`;

const FULL_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** Draws shaders into textures. Phones do this in a few milliseconds, far faster than a canvas loop. */
export class Baker {
  constructor(renderer, own) {
    this.renderer = renderer; this.own = own;
    renderer.debug.checkShaderErrors = Boolean(import.meta.env?.DEV || globalThis.sceneCheck); // asking for the messages makes the page wait for the graphics chip
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.scene = new T.Scene(); this.scene.add(this.quad); own.add(this.quad.geometry);
  }
  texture(size, fragment, { srgb = false, mips = true, height = size } = {}) {
    const rt = new T.WebGLRenderTarget(size, height, { depthBuffer: false, generateMipmaps: mips, minFilter: mips ? T.LinearMipmapLinearFilter : T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace, anisotropy: 8 });
    const m = new T.ShaderMaterial({ vertexShader: FULL_VERT, fragmentShader: `varying vec2 vUv;\n${NOISE}\n${fragment}`, depthTest: false, depthWrite: false });
    const before = this.renderer.getRenderTarget();
    this.quad.material = m;
    this.renderer.setRenderTarget(rt); this.renderer.render(this.scene, this.cam); this.renderer.setRenderTarget(before);
    m.dispose(); this.own.add(rt);
    return rt.texture;
  }
  /**
   * One GLSL body that sets `col` (linear), `h` (height), `r` (roughness) and `m` (metal) at `uv`
   * becomes a colour map, a normal map and a roughness/metal map that fit together.
   */
  surface(size, body, relief = 1) {
    const fn = `void surf(vec2 uv, out vec3 col, out float h, out float r, out float m){ col = vec3(.5); h = 0.; r = .8; m = 0.;\n${body}\n}`;
    const vars = 'vec3 c; float h, r, m;';
    return {
      map: this.texture(size, `${fn} void main(){ ${vars} surf(vUv, c, h, r, m); gl_FragColor = vec4(c, 1.); }`, { srgb: true }),
      normalMap: this.texture(size, `${fn} void main(){ ${vars} float e = 1. / ${size}.; surf(vUv, c, h, r, m); float a = h; surf(vUv + vec2(e, 0.), c, h, r, m); float b = h; surf(vUv + vec2(0., e), c, h, r, m);
        vec3 n = normalize(vec3((a - b) * ${(relief * size / 64).toFixed(3)}, (a - h) * ${(relief * size / 64).toFixed(3)}, 1.)); gl_FragColor = vec4(n * .5 + .5, 1.); }`),
      orm: this.texture(size, `${fn} void main(){ ${vars} surf(vUv, c, h, r, m); gl_FragColor = vec4(1., r, m, 1.); }`),
    };
  }
}

/** Canvas drawing as a repeating texture. */
export function canvasTexture(w, h, draw, own) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d', { willReadFrequently: true }), w, h);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8;
  own?.add(t);
  return t;
}

/** Turns a flat drawing into tapestry: one pixel is one thread, warp and weft catch light differently. */
export function weave(g, w, h, rnd, amount = 0.2) {
  const img = g.getImageData(0, 0, w, h), d = img.data;
  const warp = Array.from({ length: w }, () => rnd.range(-1, 1)), weft = Array.from({ length: h }, () => rnd.range(-1, 1));
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const over = (x + y) % 2 ? 0.55 : -0.55;
    const k = 1 + amount * (over + 0.5 * warp[x] + 0.6 * weft[y] + rnd.range(-0.35, 0.35));
    d[i] *= k; d[i + 1] *= k; d[i + 2] *= k;
  }
  g.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------- shader patches

/** Adds code to a built-in material. Several patches can be stacked on one material. */
export function patch(mat, id, { uniforms = {}, vertexHead = '', fragmentHead = '', vertex = {}, fragment = {} }) {
  const list = (mat.userData.patches ??= []);
  list.push({ id, uniforms, vertexHead, fragmentHead, vertex, fragment });
  mat.onBeforeCompile = (s) => {
    for (const p of list) {
      Object.assign(s.uniforms, p.uniforms);
      s.vertexShader = p.vertexHead + '\n' + s.vertexShader;
      s.fragmentShader = p.fragmentHead + '\n' + s.fragmentShader;
      for (const [k, v] of Object.entries(p.vertex)) s.vertexShader = s.vertexShader.replace(`#include <${k}>`, v.replace('@', `#include <${k}>\n`));
      for (const [k, v] of Object.entries(p.fragment)) s.fragmentShader = s.fragmentShader.replace(`#include <${k}>`, v.replace('@', `#include <${k}>\n`));
    }
  };
  mat.customProgramCacheKey = () => list.map((p) => p.id).join('|');
  return mat;
}

// ---------------------------------------------------------------- geometry

/** Box with softened edges, so joints and corners catch the light. */
export const softBox = (w, h, d, r = 0.03, seg = 1) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
export const lathe = (points, n = 32) => new T.LatheGeometry(points.map((p) => new T.Vector2(p[0], p[1])), n);
export const tube = (points, r, n = 24, sides = 8, closed = false) =>
  new T.TubeGeometry(new T.CatmullRomCurve3(points.map((p) => (p.isVector3 ? p : new T.Vector3(...p))), closed), n, r, sides, closed);

/** Texture coordinates in cubits, taken from the face direction, so relief has one scale everywhere. */
export function worldUV(g, scale = 1, ox = 0, oy = 0) {
  const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    const [u, v] = ay > ax && ay > az ? [p.getX(i), p.getZ(i)] : ax > az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u * scale + ox; uv[i * 2 + 1] = v * scale + oy;
  }
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  return g;
}

const PLACE = new T.Object3D();
/** Matrix from {p: position, r: rotation, s: scale}. */
export function matrix({ p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
  PLACE.position.set(...p); PLACE.rotation.set(...r);
  if (Array.isArray(s)) PLACE.scale.set(...s); else PLACE.scale.setScalar(s);
  PLACE.updateMatrix();
  return PLACE.matrix.clone();
}

/** Collects static shapes and turns them into one mesh for each material. */
export class Batch {
  constructor() { this.groups = new Map(); }
  add(geometry, material, place = {}, uvScale = 0) {
    let g = geometry.clone();
    if (uvScale) { const o = this.count = (this.count ?? 0) + 1; worldUV(g, uvScale, (o * 0.37) % 1, (o * 0.61) % 1); }
    g.applyMatrix4(place.isMatrix4 ? place : matrix(place));
    if (g.index) g = g.toNonIndexed();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!this.groups.has(material)) this.groups.set(material, []);
    this.groups.get(material).push(g);
    return this;
  }
  /** Adds the meshes to `parent`. */
  build(parent, { cast = true, receive = true } = {}) {
    for (const [mat, list] of this.groups) {
      const m = new T.Mesh(mergeGeometries(list), mat);
      m.castShadow = cast; m.receiveShadow = receive; parent.add(m);
      list.forEach((g) => g.dispose());
    }
    this.groups.clear();
  }
}

/** Many copies of one shape in one draw call. */
export function instances(geometry, material, places, { cast = true, receive = true, cull = false } = {}) {
  const m = new T.InstancedMesh(geometry, material, places.length);
  places.forEach((p, i) => { m.setMatrixAt(i, matrix(p)); if (p.c) m.setColorAt(i, new T.Color(p.c)); });
  m.castShadow = cast; m.receiveShadow = receive; m.frustumCulled = cull;
  return m;
}

/** Distance functions for the sculptor. */
export const sdf = {
  ball: (x, y, z, r) => (p) => Math.hypot(p[0] - x, p[1] - y, p[2] - z) - r,
  egg: (x, y, z, a, b, c) => (p) => {
    const X = (p[0] - x) / a, Y = (p[1] - y) / b, Z = (p[2] - z) / c, k = Math.hypot(X, Y, Z);
    return k === 0 ? -Math.min(a, b, c) : (k * (k - 1)) / Math.hypot(X / a, Y / b, Z / c);
  },
  /** Limb from a to b, thickness ra to rb. */
  limb: (a, b, ra, rb = ra) => (p) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
    const t = clamp((q[0] * d[0] + q[1] * d[1] + q[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]));
    return Math.hypot(q[0] - d[0] * t, q[1] - d[1] * t, q[2] - d[2] * t) - mix(ra, rb, t);
  },
  /** Joins parts with a soft seam of width k. */
  join: (k, ...parts) => (p) => {
    let d = parts[0](p);
    for (let i = 1; i < parts.length; i++) { const e = parts[i](p), h = clamp(0.5 + (0.5 * (e - d)) / k); d = mix(e, d, h) - k * h * (1 - h); }
    return d;
  },
};

/** Makes a smooth mesh from a distance function (surface nets), one layer at a time. */
function* carve(f, min, max, cell) {
  const n = [0, 1, 2].map((i) => Math.ceil((max[i] - min[i]) / cell) + 1), sx = 1, sy = n[0], sz = n[0] * n[1];
  const at = (i, j, k) => [min[0] + i * cell, min[1] + j * cell, min[2] + k * cell];
  const v = new Float32Array(n[0] * n[1] * n[2]);
  for (let k = 0, o = 0; k < n[2]; k++) { for (let j = 0; j < n[1]; j++) for (let i = 0; i < n[0]; i++) v[o++] = f(at(i, j, k)); yield; }
  const id = new Int32Array(v.length).fill(-1), pos = [], idx = [], corner = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz];
  const edges = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < n[0] - 1; i++) {
    const o = i + j * sy + k * sz; let x = 0, y = 0, z = 0, c = 0;
    for (const [a, b] of edges) {
      const p = v[o + corner[a]], q = v[o + corner[b]]; if (p < 0 === q < 0) continue;
      const t = p / (p - q); c++;
      x += mix(a & 1, b & 1, t); y += mix((a >> 1) & 1, (b >> 1) & 1, t); z += mix(a >> 2, b >> 2, t);
    }
    if (!c) continue;
    id[o] = pos.length / 3; pos.push(min[0] + (i + x / c) * cell, min[1] + (j + y / c) * cell, min[2] + (k + z / c) * cell);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; flip ? idx.push(a, b, c, a, c, d) : idx.push(a, c, b, a, d, c); };
  for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < n[0] - 1; i++) {
    const o = i + j * sy + k * sz, a = v[o] < 0;
    if (a !== v[o + sx] < 0) quad(id[o], id[o - sy], id[o - sy - sz], id[o - sz], a);
    if (a !== v[o + sy] < 0) quad(id[o], id[o - sz], id[o - sx - sz], id[o - sx], a);
    if (a !== v[o + sz] < 0) quad(id[o], id[o - sx], id[o - sx - sy], id[o - sy], a);
  }
  // normals from the distance function itself, smoother than averaging faces
  const nor = new Float32Array(pos.length), e = cell * 0.7;
  for (let i = 0; i < pos.length; i += 3) {
    const p = [pos[i], pos[i + 1], pos[i + 2]], g = [0, 1, 2].map((a) => { const q = [...p], w = [...p]; q[a] += e; w[a] -= e; return f(q) - f(w); }), l = Math.hypot(...g) || 1;
    for (let a = 0; a < 3; a++) nor[i + a] = g[a] / l;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3));
  g.setIndex(idx);
  return worldUV(g, 1);
}
export function sculpt(...o) { const g = carve(...o); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** The same mesh for a large figure, with pauses between the layers. */
export async function sculptInParts(...o) { const g = carve(...o); let r = g.next(); while (!r.done) { await breathe(); r = g.next(); } return r.value; }

// ---------------------------------------------------------------- cloth

const CLOTH = /* glsl */ `
uniform float uSide, uTime, uWind, uOpen, uFold, uDepth, uBay, uSag, uH;
// x runs along the cloth, y up from the hem. Returns the place of one point of the hanging cloth.
vec3 clothAt(vec2 q){
  float v = clamp(q.y / uH, 0., 1.), low = 1. - v;
  float amp = uDepth * mix(.45, 1., low) * (1. + uOpen * .9);
  float z = amp * (sin(q.x * uFold) + .45 * sin(q.x * uFold * .47 + 1.3) + .2 * sin(q.x * uFold * 2.1 + low * 2.));
  float bay = uBay > 0. ? abs(sin(q.x / uBay * 3.14159)) : low;
  float air = uBay > 0. ? sin(v * 3.14159) : low * low;
  float gust = .55 + .45 * sin(uTime * .37 + q.x * .05);
  z += uWind * air * bay * gust * (sin(uTime * .8 + q.x * .3) + .35 * sin(uTime * 1.9 + q.x * .9 + v * 3.) + .5);
  // an open curtain is drawn to its outer edge and held by a tie below the middle
  float tie = .15 + .16 * pow(abs(v - .4) * 1.7, 1.3);
  float x = q.x * mix(1., tie, uOpen);
  float y = q.y - (uBay > 0. ? uSag * bay * v : uSag * low * abs(sin(q.x * uFold * .5)));
  return vec3(x, y, z * uSide); // two halves hang from opposite ends; uSide lets their folds meet
}
varying float vFold;
void clothEval(vec2 q, out vec3 P, out vec3 N){
  P = clothAt(q); vec3 a = clothAt(q + vec2(.03, 0.)) - P, b = clothAt(q + vec2(0., .06)) - P;
  N = normalize(cross(a, b)); vFold = clamp((sin(q.x * uFold) + .45 * sin(q.x * uFold * .47 + 1.3)) * .38 * uSide + .5, 0., 1.);
}`;

/**
 * Hanging cloth. It hangs from y = h to 0 and runs from x = 0 to w. The vertex shader makes the folds,
 * the wind and the opening, and the shadow uses the same shape.
 */
export function cloth(w, h, material, clock, { fold = 3, depth = 0.1, wind = 0, bay = 0, sag = 0.03, repeat = [1, 1], detail = 1, side = 1 } = {}) {
  const g = new T.PlaneGeometry(w, h, Math.ceil(w * fold * 1.25 * detail), Math.max(6, Math.round(h * detail)));
  g.translate(w / 2, h / 2, 0);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * repeat[0], uv.getY(i) * repeat[1]);
  const uniforms = { uTime: clock, uWind: { value: wind }, uOpen: { value: 0 }, uFold: { value: fold }, uDepth: { value: depth }, uBay: { value: bay }, uSag: { value: sag }, uH: { value: h }, uSide: { value: side } };
  // every cloth has its own uniforms, so each needs its own copy of the material
  const m = material.clone(); m.userData = { patches: [...(material.userData.patches ?? [])] };
  patch(m, 'cloth', { uniforms, vertexHead: CLOTH, vertex: { beginnormal_vertex: 'vec3 cP, cN; clothEval(position.xy, cP, cN); vec3 objectNormal = cN;', begin_vertex: 'vec3 transformed = cP;' },
    fragmentHead: 'varying float vFold;', fragment: { map_fragment: '@ { float fo = gl_FrontFacing ? vFold : 1. - vFold; diffuseColor.rgb *= mix(.5, 1.1, smoothstep(0., .7, fo)); } // light does not reach deep into a fold\n' } });
  const mesh = new T.Mesh(g, m);
  const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  patch(dm, 'clothDepth', { uniforms, vertexHead: CLOTH, vertex: { begin_vertex: 'vec3 cP, cN; clothEval(position.xy, cP, cN); vec3 transformed = cP;' } });
  mesh.customDepthMaterial = dm;
  mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.userData.cloth = uniforms;
  return mesh;
}

/** Lets low sun glow through thin cloth. */
export const translucent = (mat, amount) => patch(mat, 'thin' + amount, {
  fragment: { lights_fragment_end: `@
  #if NUM_DIR_LIGHTS > 0
    reflectedLight.directDiffuse += ${amount.toFixed(2)} * diffuseColor.rgb * RECIPROCAL_PI * directionalLights[0].color * (.25 + .75 * max(dot(-normal, directionalLights[0].direction), 0.)) * step(0., dot(-normal, directionalLights[0].direction));
  #endif` },
});

// ---------------------------------------------------------------- particles (each system is one draw call)

function quads(count, attributes) {
  const g = new T.InstancedBufferGeometry(), q = new T.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  for (const [k, [size, list]] of Object.entries(attributes)) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(list), size));
  g.instanceCount = count;
  return g;
}
const END = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>';
const system = (g, m, order) => { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; };

/** Flames. list: {p, w, h, seed, wild} with wild 0 for a calm lamp flame and 1 for a wood fire. */
export function flames(list, clock, noise, gain = 1) {
  const g = quads(list.length, { aPos: [3, list.flatMap((f) => f.p)], aSize: [2, list.flatMap((f) => [f.w, f.h])], aData: [2, list.flatMap((f) => [f.seed, f.wild])] });
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { uTime: clock, uNoise: { value: noise }, uGain: { value: gain } },
    vertexShader: /* glsl */ `attribute vec3 aPos; attribute vec2 aSize, aData; varying vec2 vUv, vData;
      void main(){ vUv = uv; vData = aData; vec4 c = modelViewMatrix * vec4(aPos, 1.);
        vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), side = normalize(cross(up, vec3(0., 0., 1.)) + vec3(1e-4, 0., 0.));
        c.xyz += side * position.x * aSize.x + up * uv.y * aSize.y; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `varying vec2 vUv, vData; uniform sampler2D uNoise; uniform float uTime, uGain;
      void main(){
        float t = uTime * mix(.5, 1.1, vData.y) + vData.x * 7.3, y = clamp(vUv.y, 1e-3, 1.); // multisampling may read just outside the quad
        vec2 p = vec2(vUv.x * 2. - 1., y);
        float n1 = texture2D(uNoise, vec2(p.x * .18 + vData.x, y * .22 - t * .55)).r, n2 = texture2D(uNoise, vec2(p.x * .4 - vData.x, y * .5 - t * .9)).g;
        p.x += (n1 - .5) * y * mix(.45, 1.7, vData.y);
        float body = mix(pow(y, .62) * pow(max(1. - y, 0.), .8) * 1.6, pow(max(1. - y, 0.), .7) * smoothstep(0., .12, y) * .95, vData.y);
        float d = abs(p.x) / max(body, .001);
        float f = smoothstep(-1., -.1, -(d + (n2 - .45) * vData.y * 1.7 * (.3 + y)));
        f *= smoothstep(-1., -.75, -(y)) * smoothstep(-1., -.7, -(abs(vUv.x * 2. - 1.))); // nothing left at the edge of the picture
        float core = smoothstep(.35, 1., f) * (1. - y * .75);
        vec3 c = mix(vec3(1., .16, .015), vec3(1., .5, .1), smoothstep(.05, .5, f));
        c = mix(c, vec3(1., .84, .5), core);
        c = mix(c, vec3(.25, .3, .9), (1. - vData.y) * smoothstep(-.13, -.0, -(y)) * .6);
        gl_FragColor = vec4(c * f * uGain * mix(3.4, 1.25, vData.y) * (.6 + core), 1.);
        ${END}
      }`,
  });
  return system(g, m, 8);
}

/** Soft round lights. list: {p, size, color, seed}. */
export function halos(list, clock, strength = 1) {
  const g = quads(list.length, { aPos: [3, list.flatMap((f) => f.p)], aCol: [3, list.flatMap((f) => new T.Color(f.color).toArray())], aData: [2, list.flatMap((f) => [f.size, f.seed ?? 0])] });
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { uTime: clock, uGain: { value: strength } },
    vertexShader: /* glsl */ `attribute vec3 aPos, aCol; attribute vec2 aData; varying vec2 vUv; varying vec3 vCol; uniform float uTime;
      void main(){ vUv = uv * 2. - 1.; vCol = aCol * (.97 + .03 * sin(uTime * 2.1 + aData.y * 40.)); vec4 c = modelViewMatrix * vec4(aPos, 1.); c.xy += position.xy * aData.x; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying vec3 vCol; uniform float uGain;
      void main(){ float d = clamp(1. - length(vUv), 0., 1.); gl_FragColor = vec4(vCol * (d * d * d * .75 + d * d * .12) * uGain, 1.); ${END} }`,
  });
  return system(g, m, 9);
}

/** Four different cloud puffs in one texture: x and y of the normal, then density. */
export const puffAtlas = (baker, size) => baker.texture(size, /* glsl */ `
  float dens(vec2 q, float k){ float r = length(q); float n = fbm(q * .25 + .5 + k * .31, 5., 5), b = cells(q * .22 + .5 + k * .17, 5.).x;
    return smoothstep(.0, .55, 1. - r - (n - .42) * .9 - (b - .4) * .35) * smoothstep(-1., -.8, -(r)); }
  void main(){ vec2 c = floor(vUv * 2.), q = fract(vUv * 2.) * 2. - 1.; float k = c.x + c.y * 2. + 1.; q *= 1.04;
    float d = dens(q, k), e = .05; vec2 g = vec2(dens(q + vec2(e, 0.), k) - dens(q - vec2(e, 0.), k), dens(q + vec2(0., e), k) - dens(q - vec2(0., e), k));
    vec2 n = normalize(vec3(-g * 1.1 + q * .9, .75)).xy; gl_FragColor = vec4(n * .5 + .5, d, 1.); }`);

/**
 * Puffs lit by the sun. list: {p, size, seed, alpha, up}. With `rise` they drift upwards and grow (smoke);
 * without it they turn slowly in place (the pillar of cloud).
 */
export function puffs(list, clock, atlas, noise, { sun, lit, shade, night, fire = 0, rise = 0, drift = [0, 0, 0], grow = [1, 1], order = 5, keepOut = [[0, 0, 0], [0, 0, 0]] }) {
  const g = quads(list.length, { aPos: [3, list.flatMap((f) => f.p)], aData: [4, list.flatMap((f) => [f.size, f.seed, f.alpha ?? 1, f.up ?? 0])] });
  const uniforms = { uTime: clock, uAtlas: { value: atlas }, uNoise: { value: noise }, uSun: { value: sun }, uLit: { value: new T.Color(lit) }, uShade: { value: new T.Color(shade) }, uNight: night, uFire: { value: fire }, uRise: { value: rise }, uDrift: { value: new T.Vector3(...drift) }, uGrow: { value: new T.Vector2(...grow) }, uFade: { value: 1 }, uBox0: { value: new T.Vector3(...keepOut[0]) }, uBox1: { value: new T.Vector3(...keepOut[1]) } }; // nothing is drawn inside the box keepOut
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms,
    vertexShader: /* glsl */ `attribute vec3 aPos; attribute vec4 aData; uniform float uTime, uRise; uniform vec3 uDrift, uSun; uniform vec2 uGrow;
      varying vec2 vUv, vCell; varying vec4 vD; varying vec3 vSun, vW; varying float vBack, vA;
      void main(){
        float a = aData.y * 6.283 + uTime * (uRise > 0. ? .12 : .03) * (aData.y > .5 ? 1. : -1.), s = aData.x; vec3 p = aPos; vA = aData.z;
        if (uRise > 0.) { float l = fract(aData.y + uTime * uRise); p += uDrift * l + vec3(sin(l * 5. + a), 0., cos(l * 4. + a)) * l * s * .4; s *= mix(uGrow.x, uGrow.y, l); vA *= smoothstep(0., .06, l) * (1. - l) * (1. - l) * 1.6; }
        else p += vec3(sin(uTime * .11 + a), .5 * sin(uTime * .07 + a * 2.), cos(uTime * .09 + a)) * s * .05;
        vec4 c = modelViewMatrix * vec4(p, 1.); vA *= smoothstep(s * .25, s * .8, -c.z);
        vec2 q = mat2(cos(a), sin(a), -sin(a), cos(a)) * position.xy; c.xy += q * s; gl_Position = projectionMatrix * c; vW = (inverse(viewMatrix) * c).xyz;
        vec3 l = normalize((viewMatrix * vec4(uSun, 0.)).xyz); vBack = max(dot(l, normalize(c.xyz)), 0.);
        vSun = vec3(mat2(cos(a), -sin(a), sin(a), cos(a)) * l.xy, l.z); // sun as the turned picture sees it
        vUv = uv; vCell = vec2(step(.5, fract(aData.y * 3.7)), step(.5, fract(aData.y * 9.1))); vD = vec4(p, aData.w); }`,
    fragmentShader: /* glsl */ `uniform sampler2D uAtlas, uNoise; uniform vec3 uLit, uShade; uniform float uNight, uFire, uTime, uFade;
      varying vec2 vUv, vCell; varying vec4 vD; varying vec3 vSun, vW; varying float vBack, vA; uniform vec3 uBox0, uBox1;
      void main(){
        if (all(greaterThan(vW, uBox0)) && all(lessThan(vW, uBox1))) discard;
        vec3 t = texture2D(uAtlas, (vUv * .98 + .01 + vCell) * .5).rgb; vec3 n = vec3(t.xy * 2. - 1., 0.); n.z = sqrt(max(0., 1. - dot(n.xy, n.xy)));
        float l = clamp(dot(n, vSun) * .6 + .42, 0., 1.), edge = pow(vBack, 4.) * (1. - t.z) * .5;
        vec3 c = mix(uShade, uLit, l * l) + uLit * edge; c *= mix(1., .14, uNight);
        if (uFire > 0.) { // at night the cloud burns from within
          float f = texture2D(uNoise, vec2(vD.x * .021 + vD.z * .017 + vUv.x * .2, vD.y * .012 + vUv.y * .2 - uTime * .035)).r;
          float k = smoothstep(.25, .8, f + (1. - vD.w) * .22 + (t.z - .5) * .18);
          k = clamp(k * (.55 + .75 * t.z) + (n.y * .1 - .05), 0., 1.); vec3 e = mix(vec3(.07, .006, .003), vec3(.62, .10, .012), smoothstep(0., .55, k)); e = mix(e, vec3(1.45, .47, .085), smoothstep(.5, 1., k));
          c = mix(c, e * uFire, uNight); }
        gl_FragColor = vec4(c, t.z * vA * uFade * clamp((1. - length(vUv * 2. - 1.)) * 6., 0., 1.)); if (gl_FragColor.a < .004) discard;
        ${END} }`,
  });
  return system(g, m, order);
}

/**
 * Thin columns of smoke, each one upright picture with moving streaks, so there are no separate puffs.
 * list: {p: foot, w, h, seed}. `from` and `to` are the widths at the foot and the top as a share of w.
 */
export function plumes(list, clock, noise, { color, night, from = 0.03, to = 0.3, lean = 0, alpha = 0.4, speed = 0.12, order = 7 }) {
  const g = quads(list.length, { aPos: [3, list.flatMap((f) => f.p)], aData: [3, list.flatMap((f) => [f.w, f.h, f.seed])] });
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    uniforms: { uTime: clock, uNoise: { value: noise }, uColor: { value: new T.Color(color) }, uNight: night, uShape: { value: new T.Vector4(from, to, lean, alpha) }, uSpeed: { value: speed } },
    vertexShader: /* glsl */ `attribute vec3 aPos, aData; varying vec2 vUv; varying float vSeed;
      void main(){ vUv = uv; vSeed = aData.z; vec4 c = modelViewMatrix * vec4(aPos, 1.); vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), side = normalize(cross(up, vec3(0., 0., 1.)) + vec3(1e-4, 0., 0.));
        c.xyz += side * position.x * aData.x + up * uv.y * aData.y; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `varying vec2 vUv; varying float vSeed; uniform sampler2D uNoise; uniform vec3 uColor; uniform vec4 uShape; uniform float uTime, uNight, uSpeed;
      void main(){ float y = clamp(vUv.y, 1e-3, 1.), x = vUv.x * 2. - 1., t = uTime * uSpeed;
        float bend = (texture2D(uNoise, vec2(vSeed, y * .32 - t * .5)).r - .5) * 1.5 * y + (texture2D(uNoise, vec2(vSeed + .4, y * .9 - t)).r - .5) * .5 * smoothstep(0., .4, y) * (.4 + y) + uShape.z * y * y;
        float d = (x - bend) / mix(uShape.x, uShape.y, pow(y, 1.25));
        float s = texture2D(uNoise, vec2(d * .07 + vSeed, y * .7 - t * 1.2)).r * .65 + texture2D(uNoise, vec2(d * .16 - vSeed, y * 1.6 - t * 1.9)).r * .35;
        float a = exp(-d * d * 1.6) * mix(1., smoothstep(.28, .68, s), smoothstep(.02, .45, y)) * smoothstep(0., .012, y) * pow(1. - y, 1.2) * smoothstep(-1., -.75, -(abs(x))) * uShape.w;
        gl_FragColor = vec4(uColor * (.75 + .5 * s) * mix(1., .16, uNight), a); if (a < .003) discard;
        ${END} }`,
  });
  return system(g, m, order);
}

/** Dust or sparks that drift inside a box. */
export function motes(count, box, clock, rnd, { size = 0.03, color = 0xffd9a0, speed = 1, rise = 0, light = [0, 0, 0], reach = 8 } = {}) {
  const pos = [], seed = [];
  for (let i = 0; i < count; i++) { pos.push(rnd.range(box[0], box[3]), rnd.range(box[1], box[4]), rnd.range(box[2], box[5])); seed.push(rnd.next()); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('aSeed', new T.Float32BufferAttribute(seed, 1));
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    uniforms: { uTime: clock, uSize: { value: size }, uPx: { value: 400 }, uColor: { value: new T.Color(color) }, uSpeed: { value: speed }, uRise: { value: rise }, uLight: { value: new T.Vector3(...light) }, uReach: { value: reach }, uGain: { value: 1 } },
    vertexShader: /* glsl */ `attribute float aSeed; uniform float uTime, uSize, uPx, uSpeed, uRise, uReach; uniform vec3 uLight; varying float vA;
      void main(){ float t = uTime * uSpeed, a = aSeed * 6.283; vec3 p = position + vec3(sin(t * .21 + a), sin(t * .17 + a * 3.), cos(t * .19 + a * 2.)) * .5;
        float l = fract(aSeed + t * uRise * (.5 + aSeed)); if (uRise > 0.) p += vec3(-1.2 * l + sin(l * 9. + a) * .4, l * 7., cos(l * 8. + a) * .4);
        vec4 c = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * c; float px = uSize * uPx * (.5 + aSeed) / max(-c.z, .1); gl_PointSize = clamp(px, 1.5, 24.);
        float d = distance(p, uLight); vA = (uRise > 0. ? (1. - l) : .55 + .45 * sin(t * .8 + a * 5.)) / (1. + d * d / uReach) * smoothstep(1., 2.8, -c.z) * min(px / 1.5, 1.); /* grains smaller than a pixel get fainter instead */ }`,
    fragmentShader: /* glsl */ `uniform vec3 uColor; uniform float uGain; varying float vA; void main(){ float d = max(0., 1. - 2. * length(gl_PointCoord - .5)); gl_FragColor = vec4(uColor * d * d * vA * uGain, 1.); ${END} }`,
  });
  const o = new T.Points(g, m); // points, not a mesh: a mesh would span large triangles between the grains
  o.frustumCulled = false; o.renderOrder = 7; return o;
}

// ---------------------------------------------------------------- bloom

/** Light bloom, tone curve and a slight vignette. About ten small full-screen draws. */
export class Bloom {
  constructor(renderer, { strength = 0.5, threshold = 1, levels = 5 } = {}) {
    this.renderer = renderer; this.levels = levels;
    this.target = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 });
    this.chain = Array.from({ length: levels }, () => new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }));
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false;
    this.scene = new T.Scene(); this.scene.add(this.quad);
    const pass = (fragmentShader, extra = {}) => new T.ShaderMaterial({ uniforms: { tA: { value: null }, tB: { value: null }, uPx: { value: new T.Vector2() }, uK: { value: threshold }, uS: { value: strength }, uV: { value: 0.32 } }, vertexShader: FULL_VERT, fragmentShader: 'varying vec2 vUv; uniform sampler2D tA, tB; uniform vec2 uPx; uniform float uK, uS, uV;\n' + fragmentShader, depthTest: false, depthWrite: false, toneMapped: false, ...extra });
    // max and min per sample: a broken or endless value must not enter the chain
    this.down = pass(`vec3 tap(vec2 o){ return min(max(texture2D(tA, vUv + uPx * o).rgb, vec3(0.)), vec3(16.)); }
      void main(){ vec3 c = tap(vec2(0.)) * .5 + .125 * (tap(vec2(-1., -1.)) + tap(vec2(-1., 1.)) + tap(vec2(1., -1.)) + tap(vec2(1., 1.)));
      if (uK > 0.) { float b = max(c.r, max(c.g, c.b)); c *= smoothstep(uK * .7, uK * 1.9, b); } gl_FragColor = vec4(c, 1.); }`);
    this.up = pass(`void main(){ vec3 c = texture2D(tA, vUv).rgb * .25; for (int i = 0; i < 4; i++) c += .1875 * texture2D(tA, vUv + uPx * vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.)).rgb; gl_FragColor = vec4(c * uS, 1.); }`, { transparent: true, blending: T.AdditiveBlending });
    this.last = pass(`float h(vec2 p){ return fract(sin(dot(p, vec2(12.9, 78.2))) * 43758.5); }
      void main(){ vec3 c = min(max(texture2D(tA, vUv).rgb, vec3(0.)), vec3(64.)) + max(texture2D(tB, vUv).rgb, vec3(0.)) * uS; vec2 q = vUv - .5; c *= 1. - uV * smoothstep(.15, .75, dot(q, q) * 1.6);
        gl_FragColor = vec4(c, 1.);
        ${END}
        gl_FragColor.rgb += (h(gl_FragCoord.xy) - .5) / 160.; }`, { toneMapped: true });
    this.threshold = threshold; this.strength = strength;
  }
  setSize(w, h) {
    this.target.setSize(w, h);
    this.chain.forEach((t) => { w = Math.max(2, Math.round(w / 2)); h = Math.max(2, Math.round(h / 2)); t.setSize(w, h); });
  }
  draw(mat, source, to, clear = true) {
    mat.uniforms.tA.value = source.texture; mat.uniforms.uPx.value.set(1 / source.width, 1 / source.height);
    this.quad.material = mat; const r = this.renderer, keep = r.autoClear; r.autoClear = clear; r.setRenderTarget(to); r.render(this.scene, this.cam); r.autoClear = keep;
  }
  render(scene, camera) {
    const { renderer: r, chain: c, target } = this;
    r.setRenderTarget(target); r.render(scene, camera);
    for (let i = 0; i < c.length; i++) { this.down.uniforms.uK.value = i ? 0 : this.threshold; this.draw(this.down, i ? c[i - 1] : target, c[i]); }
    this.up.uniforms.uS.value = 0.8;
    for (let i = c.length - 1; i > 0; i--) this.draw(this.up, c[i], c[i - 1], false);
    this.last.uniforms.tB.value = c[0].texture; this.last.uniforms.uS.value = this.strength;
    this.draw(this.last, target, null);
  }
  dispose() { [this.target, ...this.chain, this.down, this.up, this.last, this.quad.geometry].forEach((x) => x.dispose()); }
}

// ---------------------------------------------------------------- walking and looking

/**
 * Stations joined by curves. Each station: {pos, look, fit: [half width, half height], via: [points to the next]}.
 * `fit` is the size of the subject in cubits; the lens is chosen so it fills the free part of the screen.
 */
export class Walk {
  constructor(stations) {
    this.list = stations.map((s) => ({ ...s, pos: new T.Vector3(...s.pos), look: new T.Vector3(...s.look) }));
    this.curves = this.list.slice(0, -1).map((s, i) => new T.CatmullRomCurve3([s.pos, ...(s.via ?? []).map((p) => new T.Vector3(...p)), this.list[i + 1].pos], false, 'centripetal'));
    this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.a = new T.Vector3(); this.up = new T.Vector3(0, 1, 0);
  }
  length(i) { return this.curves[i].getLength(); }
  facing(from, look, out) { return out.setFromRotationMatrix(this.m.lookAt(from, look, this.up)); }
  /** Place, direction and lens at s, where 2.5 is halfway from station 2 to 3. */
  at(s, free, out) {
    const n = this.list.length, i = Math.min(n - 2, Math.max(0, Math.floor(s))), f = s - i, A = this.list[i], B = this.list[i + 1];
    this.curves[i].getPointAt(clamp(f), out.pos);
    // the eyes move to the next thing a little later than the feet, and look ahead on the way
    const e = smooth(0.12, 0.92, f);
    this.a.copy(A.look).lerp(B.look, e);
    if (B.ahead && f > 0 && f < 1) { const h = Math.sin(Math.PI * clamp(f * 1.15)) * B.ahead; this.curves[i].getPointAt(clamp(f + 0.3), this.v ??= new T.Vector3()); this.v.y = mix(this.v.y, this.a.y, 0.5); this.a.lerp(this.v, clamp(h)); }
    this.facing(out.pos, this.a, out.quat);
    out.half = mix(lens(A, free), lens(B, free), smooth(0, 1, f));
    return out;
  }
}
/** Half height of the free area, as a tangent, needed to show the whole subject. */
export function lens(st, free) {
  const d = st.pos.distanceTo(st.look), [w, h] = st.fit;
  return clamp(Math.max(h / d, w / d / free), 0.2, st.max ?? 1.05);
}

// ---------------------------------------------------------------- stage

/** Picks a starting tier from what the browser tells about the device. */
export function guessQuality() {
  const nav = globalThis.navigator ?? {}, mem = nav.deviceMemory ?? 8, cores = nav.hardwareConcurrency ?? 4;
  const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
  return mem <= 3 || cores <= 4 || (phone && cores < 6) ? 'low' : 'high';
}

let rested = 0;
/** Between two parts of a long piece of work: lets the page paint and answer a press, when it has not done so for a while. */
export async function breathe(ms = 24) {
  if (performance.now() - rested < ms) return;
  await new Promise((go) => setTimeout(go));
  rested = performance.now();
}
/** Prepares the shaders beside the page before the first picture. Without this the first picture waits for all of them and the page is stuck. */
export async function prepare3d(renderer, scene, cam, bloom) {
  performance.mark('scene-built');
  await breathe(0);
  const before = renderer.getRenderTarget();
  renderer.setRenderTarget(bloom?.target ?? null);
  const ready = [renderer.compileAsync(scene, cam)];
  if (bloom) for (const [m, target] of [[bloom.down, bloom.chain[0]], [bloom.up, bloom.chain[0]], [bloom.last, null]]) {
    bloom.quad.material = m; renderer.setRenderTarget(target); ready.push(renderer.compileAsync(bloom.scene, bloom.cam));
  }
  renderer.setRenderTarget(before);
  await Promise.all(ready);
  performance.mark('scene-prepared');
}

/** Keeps every GPU object, so all of them can be freed. */
export class Owner {
  constructor() { this.items = new Set(); }
  add(x) { this.items.add(x); return x; }
  freeScene(scene) {
    scene.traverse((o) => {
      if (o.geometry) this.items.add(o.geometry);
      if (o.isInstancedMesh) this.items.add(o);
      if (o.customDepthMaterial) this.items.add(o.customDepthMaterial);
      for (const m of [].concat(o.material ?? [])) this.items.add(m);
      if (o.shadow?.map) this.items.add(o.shadow);
    });
    this.items.forEach((x) => x.dispose?.()); this.items.clear();
  }
}

/** Drag to look around. The view stays where it was left until `reset`. */
export function dragLook(el, own) {
  const o = { yaw: 0, pitch: 0, ty: 0, tp: 0, scale: 1, reset() { o.ty = o.tp = 0; }, step(dt) { const k = 1 - Math.exp(-dt * 9); o.yaw += (o.ty - o.yaw) * k; o.pitch += (o.tp - o.pitch) * k; } };
  let d = null;
  const on = (n, f) => { el.addEventListener(n, f); own.add({ dispose: () => el.removeEventListener(n, f) }); };
  on('pointerdown', (e) => { d = [e.clientX, e.clientY, o.ty, o.tp]; try { el.setPointerCapture(e.pointerId); } catch { /* synthetic event */ } });
  on('pointermove', (e) => { if (!d) return; o.ty = clamp(d[2] + (e.clientX - d[0]) * 0.0042 * o.scale, -2.6, 2.6); o.tp = clamp(d[3] + (e.clientY - d[1]) * 0.0042 * o.scale, -0.7, 0.8); });
  for (const n of ['pointerup', 'pointercancel']) on(n, () => { d = null; });
  return o;
}

/** Calls `slow` each time frames stay slower than `limit` ms for two seconds, after a short warm-up. */
export function frameWatch(limit, slow) {
  let t = 0, bad = 0, n = 0, warm = 0;
  return (ms) => { warm += ms; if (++n < 20 && warm < 3000) return; t += ms; if (ms > limit) bad += ms; if (t > 2000) { if (bad > t * 0.6) slow(); t = bad = 0; } };
}

// ---------------------------------------------------------------- embossed work and people (added for the temple)

/**
 * Relief from a drawing: a canvas in greys (black = ground, white = highest) becomes a colour, normal and
 * roughness/metal map. `body` works like the one of Baker.surface and may also use `d` (height of the soft relief at uv),
 * `e` (how deep the point lies below its surroundings) and `g` (the grey of the drawing).
 */
export function reliefSurface(baker, own, source, w, h, body, relief = 1, soft = 1) {
  const fn = `uniform sampler2D tDraw; uniform vec2 uStep;
    float grey(vec2 uv){ return texture2D(tDraw, uv).r; }
    float around(vec2 uv, float r){ float s = 0.; for (int i = 0; i < 8; i++){ float a = float(i) * .7854 + r * .4; s += grey(uv + vec2(cos(a), sin(a)) * uStep * r); } return s * .125; }
    void surf(vec2 uv, out vec3 col, out float h, out float r, out float m){
      float g = grey(uv), d = g * .22 + around(uv, 1.2) * .3 + around(uv, 2.6) * .26 + around(uv, 5.) * .22, e = around(uv, 9.) - d; col = vec3(.5); h = d; r = .5; m = 1.;\n${body}\n }`;
  const vars = 'vec3 c; float h, r, m;', bake = (main, srgb) => {
    const rt = new T.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, colorSpace: srgb ? T.SRGBColorSpace : T.NoColorSpace, anisotropy: 8 });
    const mat = new T.ShaderMaterial({ uniforms: { tDraw: { value: source }, uStep: { value: new T.Vector2((soft * 1.0) / 512, (soft * 1.0) / (512 * source.image.height / source.image.width)) } }, vertexShader: FULL_VERT, fragmentShader: `varying vec2 vUv;\n${NOISE}\n${fn}\n void main(){ ${vars} ${main} }`, depthTest: false, depthWrite: false });
    const before = baker.renderer.getRenderTarget(); baker.quad.material = mat; baker.renderer.setRenderTarget(rt); baker.renderer.render(baker.scene, baker.cam); baker.renderer.setRenderTarget(before); mat.dispose(); own.add(rt); return rt.texture;
  };
  const k = ((relief * w) / 64).toFixed(3);
  return {
    map: bake('surf(vUv, c, h, r, m); gl_FragColor = vec4(c, 1.);', true),
    normalMap: bake(`float s = 1. / ${w.toFixed(1)}; vec2 t = vec2(s, s * ${(w / h).toFixed(5)}) ; t.y = 1. / ${h.toFixed(1)}; surf(vUv, c, h, r, m); float a = h; surf(vUv + vec2(t.x, 0.), c, h, r, m); float b = h; surf(vUv + vec2(0., t.y), c, h, r, m); vec3 n = normalize(vec3((a - b) * ${k}, (a - h) * ${k}, 1.)); gl_FragColor = vec4(n * .5 + .5, 1.);`, false),
    orm: bake('surf(vUv, c, h, r, m); gl_FragColor = vec4(1., r, m, 1.);', false),
  };
}

/** Joints of a person at rest, in metres. A pose gives only the joints that differ. */
export const STAND = { pelvis: [0, 0.95, 0], chest: [0.02, 1.3, 0], head: [0.05, 1.63, 0], elbowL: [0, 1.13, 0.29], handL: [0.14, 0.92, 0.26], elbowR: [0, 1.13, -0.29], handR: [0.14, 0.92, -0.26], kneeL: [0.05, 0.5, 0.1], kneeR: [0.02, 0.5, -0.1], footL: [0.03, 0.05, 0.12], footR: [-0.03, 0.05, -0.12] };
/** One person as a smooth mesh. aTint = 1 where the clothes take the colour of each copy. */
export function person(pose, cell, { fine = false, helmet = false, mantle = 0.62, hair = '#2b1f18', bare = false, bald = false, hood = false, tuck = false, long = false } = {}) {
  const j = { ...STAND, ...pose, ...(long ? { kneeL: [0, 0.5, 0.06], kneeR: [0, 0.5, -0.06], footL: [-0.04, 0.2, 0.07], footR: [-0.04, 0.2, -0.07] } : {}) }, { limb, egg, join } = sdf, up = (a, b, t) => a.map((x, i) => mix(x, b[i], t)), H = j.head, C = j.chest, sh = (s) => [C[0] - 0.01, C[1] + 0.13, C[2] + s * 0.18];
  const lean = [H[0] - C[0], H[1] - C[1]], ln = Math.hypot(...lean) || 1, ux = lean[0] / ln, uy = lean[1] / ln;
  const at = (f, u) => [H[0] + uy * f + ux * u, H[1] - ux * f + uy * u, H[2]];
  const arm = Math.max(0.034, cell * 0.68), skin = join(0.03, egg(...H, 0.098, 0.125, 0.085), limb(up(C, H, 0.35), up(C, H, 0.8), 0.06), limb(j.elbowL, j.handL, Math.max(0.045, cell * 0.75), arm), limb(j.elbowR, j.handR, Math.max(0.045, cell * 0.75), arm), egg(...j.handL, 0.055, 0.055, 0.045), ...(fine && !tuck ? [egg(j.handR[0], j.handR[1] + 0.03, j.handR[2], 0.034, 0.11, 0.065), limb([j.handR[0], j.handR[1] + 0.02, j.handR[2] + 0.03], [j.handR[0] + 0.02, j.handR[1] + 0.08, j.handR[2] + 0.1], 0.024)] : [egg(...j.handR, 0.055, 0.055, 0.045)]), limb(j.kneeL, j.footL, 0.06, 0.042), limb(j.kneeR, j.footR, 0.06, 0.042), limb(j.footL, [j.footL[0] + 0.15, Math.max(j.footL[1] - 0.01, 0.03), j.footL[2] + 0.02], 0.042, 0.034), limb(j.footR, [j.footR[0] + 0.15, Math.max(j.footR[1] - 0.01, 0.03), j.footR[2] - 0.02], 0.042, 0.034));
  const beard = at(0.045, -0.085), crown = at(-0.022, bald ? -0.01 : 0.025), covers = helmet ? join(0.02, egg(...at(-0.005, 0.035), 0.125, 0.12, 0.112), egg(...at(-0.06, -0.06), 0.09, 0.09, 0.1)) : join(0.025, egg(...crown, 0.101, bald ? 0.095 : 0.117, 0.096), egg(...beard, 0.062, 0.075, 0.06));
  const upright = j.pelvis[1] > 0.7, hang = bare ? 0.06 : upright ? 0.45 : 0.72, hemL = up(j.kneeL, j.footL, hang), hemR = up(j.kneeR, j.footR, hang), legs = [limb(j.pelvis, j.kneeL, 0.15, 0.115), limb(j.pelvis, j.kneeR, 0.15, 0.115), limb(j.kneeL, hemL, 0.115, 0.115), limb(j.kneeR, hemR, 0.115, 0.115)]; if (!bare) legs.push(limb(j.pelvis, up(hemL, hemR, 0.5), 0.17, 0.16), limb(up(j.kneeL, j.kneeR, 0.5), up(hemL, hemR, 0.5), 0.12, 0.13)); else legs.push(limb(j.pelvis, up(j.kneeL, j.kneeR, 0.5), 0.16, 0.13));
  if (long) legs.splice(0, legs.length, limb([j.pelvis[0] * 0.6, j.pelvis[1] - 0.1, 0], [0, 0, 0], 0.17, 0.25)); // a robe to the ground, cut off straight
  const robe = join(0.07, limb(up(C, j.pelvis, -0.12), j.pelvis, 0.155, 0.15), limb(sh(1), sh(-1), 0.078), limb(sh(1), up(sh(1), j.elbowL, 0.95), 0.074, 0.066), limb(sh(-1), up(sh(-1), j.elbowR, 0.95), 0.074, 0.066), ...legs);
  const folds = (p) => { const a = Math.atan2(p[2], p[0] - j.pelvis[0]), low = smooth(C[1], j.pelvis[1] - 0.25, p[1]); return (0.004 + 0.015 * low) * (Math.sin(a * 8 + p[1] * 3.2) + 0.5 * Math.sin(a * 13 - p[1] * 5)); };
  // a cloak over the left shoulder and down the back
  const back = [C[0] - 0.09, C[1] + 0.1, C[2] + 0.04], hem = upright ? [j.pelvis[0] - 0.12, 0.45, 0.03] : [j.pelvis[0] - 0.14, j.pelvis[1] - 0.05, 0.02], wrap = tuck ? limb(back, hem, 0.12, 0.13) : mantle ? join(0.09, limb(back, hem, 0.145, upright ? 0.165 : 0.185), limb([C[0], C[1] + 0.16, C[2] + 0.19], [j.pelvis[0] + 0.1, j.pelvis[1] + 0.1, -0.12], 0.07, 0.085), limb([C[0], C[1] + 0.13, C[2] + 0.18], up(j.elbowL, j.handL, 0.2), 0.088, 0.085), ...(hood ? [egg(...at(-0.035, 0.03), 0.118, 0.135, 0.118), limb(at(-0.05, -0.05), back, 0.1, 0.13)] : [])) : () => 9;
  const drape = (p) => 0.011 * Math.sin(p[1] * 16 + p[2] * 22 - p[0] * 9) + 0.006 * Math.sin(p[2] * 41 + p[1] * 7);
  const dRobe = (p) => (long ? Math.max(robe(p) + folds(p), 0.012 - p[1]) : robe(p) + folds(p)), dWrap = (p) => wrap(p) + drape(p), all = (p) => Math.min(skin(p), covers(p), dRobe(p), dWrap(p));
  const J = Object.values(j), lo = [0, 1, 2].map((i) => Math.min(...J.map((p) => p[i])) - (i ? 0.34 : 0.5)), hi = [0, 1, 2].map((i) => Math.max(...J.map((p) => p[i])) + 0.34); if (lo[1] > -0.4) lo[1] = -0.09;
  const belt = upright && !mantle, g = sculpt(all, lo, hi, cell), P = g.attributes.position, col = new Float32Array(P.count * 3), tint = new Float32Array(P.count);
  { const N = g.attributes.normal, q = [0, 0, 0]; for (let i = 0; i < P.count; i++) { q[0] = P.getX(i); q[1] = P.getY(i); q[2] = P.getZ(i); const d = clamp(all(q), -cell * 0.6, cell * 0.6); P.setXYZ(i, q[0] - N.getX(i) * d, q[1] - N.getY(i) * d, q[2] - N.getZ(i) * d); } } // onto the true surface: large cells leave no peaks
  const c = { belt: new T.Color('#4a3426'), skin: new T.Color('#a87552'), hair: new T.Color(helmet ? '#8a7a58' : hair), robe: new T.Color('#ffffff'), wrap: new T.Color(mantle, mantle, mantle) };
  for (let i = 0; i < P.count; i++) { const p = [P.getX(i), P.getY(i), P.getZ(i)], d = [skin(p), covers(p) - (fine ? 0.004 : 0.012), dRobe(p), dWrap(p)], k = d.indexOf(Math.min(...d)), q = k === 2 && belt && Math.abs(p[1] - j.pelvis[1] - 0.1) < 0.028 ? c.belt : [c.skin, c.hair, c.robe, c.wrap][k]; col[i * 3] = q.r; col[i * 3 + 1] = q.g; col[i * 3 + 2] = q.b; tint[i] = k > 1 ? 1 : 0; }
  g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aTint', new T.BufferAttribute(tint, 1)); return g;
}

// Boîte à outils du décor : matières dessinées par le code et assemblage de pièces en quelques gros maillages.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { seeded } from '../geo.js';

export const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a, b, t) => a + (b - a) * t;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const mod = (a, n) => ((a % n) + n) % n;
// Bruit répétable tous les n carreaux.
export function noise(x, y, n = 1e6) {
  const X = Math.floor(x), Y = Math.floor(y), u = smooth(0, 1, x - X), v = smooth(0, 1, y - Y), h = (i, j) => hash(mod(X + i, n), mod(Y + j, n));
  return mix(mix(h(0, 0), h(1, 0), u), mix(h(0, 1), h(1, 1), u), v);
}
const fbm = (u, v, n) => noise(u * n, v * n, n) * 0.55 + noise(u * n * 2, v * n * 2, n * 2) * 0.3 + noise(u * n * 4, v * n * 4, n * 4) * 0.15;

// Chaque matière renvoie [relief 0..1, clarté 0..1] pour un point du carreau.
function cells(u, v, n, jit = 0.75) {
  const x = u * n, y = v * n, X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
    const cx = mod(X + i, n), cy = mod(Y + j, n), px = X + i + 0.5 + (hash(cx, cy) - 0.5) * jit, py = Y + j + 0.5 + (hash(cy + 31, cx + 17) - 0.5) * jit, d = Math.hypot(x - px, y - py);
    if (d < a) { b = a; a = d; id = hash(cx + 5, cy + 9); } else if (d < b) b = d;
  }
  return [b - a, id];
}
const brick = (u, v, cols, rows, gap) => {
  const r = Math.floor(v * rows), x = u * cols + (r % 2) * 0.5 + (hash(r, 3) - 0.5) * 0.3, c = mod(Math.floor(x), cols), fx = x - Math.floor(x), fy = v * rows - r;
  const e = Math.min(fx * rows / cols, (1 - fx) * rows / cols, fy, 1 - fy) * 1; return [smooth(gap * 0.4, gap, e), hash(c + 2, r + 7), fy];
};
const PATTERNS = {
  pave(u, v) { const w = 0.012 * (noise(u * 24, v * 24, 24) - 0.5), [e, id] = cells(mod(u + w, 1), mod(v + w, 1), 6), k = smooth(0.03, 0.17, e), n = fbm(u, v, 12); return [k * (0.72 + id * 0.28) + n * 0.12, mix(0.4, 0.78 + id * 0.24, k) * (0.86 + n * 0.28)]; },
  stone(u, v) { const w = 0.01 * (noise(u * 18, v * 18, 18) - 0.5), [k, id] = brick(mod(u + w, 1), mod(v + w, 1), 3, 6, 0.13), n = fbm(u, v, 10); return [k * (0.7 + id * 0.3) + n * 0.2, mix(0.45, 0.76 + id * 0.28, k) * (0.82 + n * 0.34)]; },
  rock(u, v) { const n = fbm(u, v, 5), m = fbm(mod(u + 0.4, 1), mod(v + 0.2, 1), 18), [e] = cells(u, v, 4, 1), k = smooth(0, 0.05, e); return [n * 0.5 + m * 0.4 + k * 0.25, 0.68 + n * 0.22 + m * 0.18 + k * 0.05]; },
  roof(u, v) { const rows = 6, r = Math.floor(v * rows), cx = u * 5 + (r % 2) * 0.5, id = hash(mod(Math.floor(cx), 5), r), fx = cx - Math.floor(cx) - 0.5, fy = v * rows - r, lip = 0.16 * (1 - 4 * fx * fx) + id * 0.07, side = smooth(0.5, 0.44, Math.abs(fx)), k = smooth(0, 0.06, fy - (0.2 - lip)), n = fbm(u, v, 14); return [(0.35 + (1 - fy) * 0.65) * side * mix(0.4, 1, k), mix(0.42, 0.75 + id * 0.3, side * k) * mix(1.04, 0.78, fy) * (0.88 + n * 0.22)]; },
  wood(u, v) { const c = Math.floor(u * 4), f = u * 4 - c, k = smooth(0, 0.07, Math.min(f, 1 - f)), id = hash(c, 4), g = noise(u * 40 + c * 9, v * 3 + id * 9, 1e6) * 0.5 + noise(u * 90, v * 5, 1e6) * 0.5; return [k * (0.7 + g * 0.3), mix(0.42, 0.78 + id * 0.2, k) * (0.76 + g * 0.42)]; },
  plaster(u, v) { const n = fbm(u, v, 5), m = noise(u * 34, v * 34, 34); return [n * 0.55 + m * 0.25, 0.84 + n * 0.2 + m * 0.05]; },
  earth(u, v) { const n = fbm(u, v, 6), m = fbm(mod(u + 0.37, 1), mod(v + 0.61, 1), 22), [e, id] = cells(u, v, 13, 1), p = id > 0.8 ? smooth(0.12, 0.32, e) : 0; return [n * 0.5 + m * 0.5 + p * 0.4, 0.62 + n * 0.3 + m * 0.24 + p * 0.16]; },
};
function material(name, size, power, o = {}) {
  const f = PATTERNS[name], H = new Float32Array(size * size), col = new Uint8Array(size * size * 4), nor = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x, [h, l] = f(x / size, y / size), c = Math.max(0, Math.min(255, l * 235)); H[i] = h; col.set([c, c, c, 255], i * 4); }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (H[y * size + mod(x - 1, size)] - H[y * size + mod(x + 1, size)]) * power, dy = (H[mod(y - 1, size) * size + x] - H[mod(y + 1, size) * size + x]) * power, l = Math.hypot(dx, dy, 1);
    nor.set([(dx / l * 0.5 + 0.5) * 255, (dy / l * 0.5 + 0.5) * 255, (1 / l * 0.5 + 0.5) * 255, 255], (y * size + x) * 4);
  }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, size, size); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  return new THREE.MeshStandardMaterial({ map: tex(col, true), normalMap: tex(nor), roughness: 0.86, metalness: 0, vertexColors: true, ...o });
}
let shared = null;
export function materials() {
  return shared ??= {
    pave: material('pave', 512, 3, { roughness: 0.62 }), stone: material('stone', 256, 2.2), rock: material('rock', 256, 1.5), roof: material('roof', 256, 2.4, { roughness: 0.66 }), wood: material('wood', 256, 1.8),
    plaster: material('plaster', 256, 1.3), earth: material('earth', 512, 1.7, { roughness: 0.97 }),
    plain: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36, metalness: 0.42 }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
  };
}

export const G = {
  box: (w, h, d) => new THREE.BoxGeometry(w, h, d), round: (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.1, h / 2.1, d / 2.1)),
  cyl: (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), cone: (r, h, n = 10) => new THREE.ConeGeometry(r, h, n), ball: (r, w = 12, h = 9) => new THREE.SphereGeometry(r, w, h),
  torus: (r, t, n = 20, a = Math.PI * 2) => new THREE.TorusGeometry(r, t, 7, n, a),
  lathe: (pts, n = 14) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(Math.max(0.001, x), y)), n),
  prism: (pts, d) => { const g = new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); g.clearGroups(); return g; },
  tube: (pts, r, n = 8, k = 6) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n, r, k),
};
const m4 = (p, r, s) => new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s));

// Assemble des pièces, matière par matière. « warp » tord une construction pour lui donner un air bricolé.
export class Kit {
  constructor(seed = 'brume') { this.parts = {}; this.m = new THREE.Matrix4(); this.warp = null; this.rand = seeded(seed); }
  at(p, turn, scale, fn, warp = null) {
    const m = this.m, w = this.warp; this.m = m.clone().multiply(m4(p, Array.isArray(turn) ? turn : [0, turn, 0], [scale, scale, scale])); if (warp) this.warp = warp;
    fn(this); this.m = m; this.warp = w;
  }
  add(mat, geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], uv = 3, ao = null, jit = 0.05, flat = false, brick = false } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m4(p, r, s)); if (flat) g.computeVertexNormals();
    if (mat === 'stone' && !brick) { g.computeBoundingBox(); const d = g.boundingBox.getSize(new THREE.Vector3()).toArray().sort((a, b) => a - b); if (d[1] < 1.3 || d[0] < 0.36) mat = 'rock'; } // petites pierres : pas de joints
    const P = g.attributes.position, N = g.attributes.normal, n = P.count, U = new Float32Array(n * 2), C = new Float32Array(n * 3), c = new THREE.Color(color), k = 1 + (this.rand() - 0.5) * 2 * jit;
    for (let i = 0; i < n; i++) {
      let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const nx = N.getX(i), ny = N.getY(i), nz = N.getZ(i), ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      // Murs et toits : la matière suit la hauteur ; sols : elle suit le plan.
      if (ay > ax && ay > az && (mat !== 'roof' || ay > 0.97)) U.set([x / uv, -z / uv], i * 2);
      else if (mat === 'roof') U.set([(ax > az ? z : x) / uv, (y * 1.25) / uv], i * 2);
      else if (ax > az) U.set([z / uv, y / uv], i * 2); else U.set([x / uv, y / uv], i * 2);
      const f = ao ? mix(ao[2] ?? 0.55, 1, smooth(ao[0], ao[1], y)) : 1; C.set([c.r * k * f, c.g * k * f, c.b * k * f], i * 3);
      if (this.warp) { [x, y, z] = this.warp(x, y, z); P.setXYZ(i, x, y, z); }
    }
    g.deleteAttribute('uv1'); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.applyMatrix4(this.m);
    (this.parts[mat] ??= []).push(g);
  }
  geometry(mat) {
    const list = this.parts[mat] || [], out = new THREE.BufferGeometry();
    for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) {
      const a = new Float32Array(list.reduce((n, g) => n + g.attributes.position.count * w, 0)); let o = 0;
      for (const g of list) { a.set(g.attributes[k].array, o); o += g.attributes[k].array.length; }
      out.setAttribute(k, new THREE.BufferAttribute(a, w));
    }
    return out;
  }
  build(root, mats = materials()) {
    const out = {};
    for (const k of Object.keys(this.parts)) { const m = out[k] = new THREE.Mesh(this.geometry(k), mats[k]); m.castShadow = k !== 'glow'; m.receiveShadow = k !== 'glow'; root.add(m); }
    this.parts = {}; return out;
  }
}
export const crooked = (lean = 0.04, bulge = 0.06, h = 6) => (x, y, z) => { const t = y / h, k = 1 + bulge * Math.sin(Math.max(0, Math.min(1, t)) * 2.6); return [x * k + lean * y + Math.sin(t * 3) * 0.12, y + x * lean * 0.6, z * k]; };

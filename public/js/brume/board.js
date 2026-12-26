// Brumebourg : assemble le village, le manoir, le marais et la forêt autour des cases définies dans shared/maps.js.
import * as THREE from 'three';
import { SPACES } from '/shared/content.js';
import { canvasTexture, seeded } from '../geo.js';
import { Kit, G, materials, noise, smooth, mix, crooked } from './kit.js';
import * as P from './pieces.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), TAU = Math.PI * 2;
const TOP = 2.6, TERRACE = [[2.2, -14.2], [8.8, -7.7], [16, -6.8], [25, -6.2], [36.5, -10.6], [40, -18], [40, -37], [0, -37], [-1, -20]];
const POND = { x: -5.5, z: 3.6, rx: 11.2, rz: 6.6 };
const inside = (x, z, poly = TERRACE) => { let r = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [a, b] = poly[i], [c, d] = poly[j]; if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) r = !r; } return r; };
const pondK = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz) + (noise(x * 0.35 + 9, z * 0.35) - 0.5) * 0.22;

function tileTexture(color, glyph, dark) {
  return canvasTexture(256, 256, (g) => {
    const c = new THREE.Color(color), hi = `#${c.clone().lerp(new THREE.Color('#fff'), 0.32).getHexString()}`, lo = `#${c.clone().multiplyScalar(0.62).getHexString()}`;
    const r = g.createRadialGradient(100, 84, 10, 128, 128, 150); r.addColorStop(0, hi); r.addColorStop(0.55, color); r.addColorStop(1, lo); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 100, 0, 7); g.stroke();
    g.font = `${glyph.length > 1 ? 104 : 150}px "Lilita One", "Segoe UI Symbol", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = dark ? 'rgba(255,255,255,.35)' : lo; g.strokeText(glyph, 128, 138); g.fillStyle = dark ? '#24340a' : '#fff'; g.fillText(glyph, 128, 138);
  });
}

export function buildBrume(map) {
  const { nodes, theme } = map, root = new THREE.Group(), rand = seeded('brumebourg'), M = materials(), kit = new Kit('village'), anim = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  kit.halos = []; kit.pools = []; kit.smoke = [];
  const edges = nodes.flatMap((a) => a.next.map((b) => [a, nodes[b]])), flat = edges.filter(([a, b]) => a.path !== 'pont' && b.path !== 'pont' || Math.max(a.y, b.y) < 0.1);
  const dist = (x, z, list) => { let best = 1e9; for (const [a, b] of list) { const dx = b.x - a.x, dz = b.z - a.z, t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz))); best = Math.min(best, (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2); } return Math.sqrt(best); };
  const pathDist = (x, z) => dist(x, z, edges);
  const land = (x, z, d = dist(x, z, flat)) => {
    let y = (noise(x * 0.24, z * 0.24) - 0.5) * 1 * smooth(2, 6, d) + (noise(x * 0.9, z * 0.9) - 0.5) * 0.16 * smooth(1.8, 3, d);
    const k = Math.hypot(x / 47, z / 40), front = smooth(26, -6, z); y += 9 * smooth(0.95, 2, k) * (0.12 + front * 0.88);
    const p = pondK(x, z); if (p < 1.25) y = mix(y, -1.5, smooth(1.12, 0.72, p) * smooth(1.5, 2.6, d));
    return y;
  };
  const ground = (x, z) => (inside(x, z) ? TOP : land(x, z));

  // ---------- Terrain ----------
  {
    const geo = new THREE.PlaneGeometry(220, 200, 230, 210).rotateX(-Math.PI / 2), pos = geo.attributes.position, uv = geo.attributes.uv, col = new Float32Array(pos.count * 3), c = new THREE.Color();
    const C = Object.fromEntries(Object.entries({ grass: '#5f8f73', dark: '#36585a', dirt: '#a08672', grave: '#7f7a9c', field: '#a87c58', mud: '#4a4a63', leaf: '#8f7a52' }).map(([k, v]) => [k, new THREE.Color(v)]));
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i), d = pathDist(x, z), n = noise(x * 0.3 + 40, z * 0.3), n2 = noise(x * 1.1, z * 1.1 + 70); pos.setY(i, inside(x, z) ? 0 : land(x, z)); uv.setXY(i, x / 6, z / 6);
      c.copy(C.grass).lerp(C.dark, smooth(0.35, 0.75, n)).lerp(C.dark, smooth(0.8, 1.3, Math.hypot(x / 47, z / 40)) * 0.7).lerp(C.leaf, smooth(0.62, 0.8, n2) * 0.4).lerp(C.dirt, smooth(4.2, 1.8, d + (n2 - 0.5) * 2.2) * 0.85);
      c.lerp(C.grave, smooth(9.5, 5, Math.hypot((x + 28.5) * 1, (z - 15.5) * 1)) * 0.75).lerp(C.field, smooth(1.1, 0.8, Math.hypot((x - 21) / 8, (z - 1) / 5)) * 0.8).lerp(C.mud, smooth(1.35, 0.95, pondK(x, z)));
      col.set([c.r, c.g, c.b], i * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, M.earth); m.receiveShadow = true; root.add(m);
  }

  // ---------- Terrasse du manoir ----------
  {
    const shape = new THREE.ShapeGeometry(new THREE.Shape(TERRACE.map(([x, z]) => new THREE.Vector2(x, -z)))); kit.add('pave', shape, '#a7a0ba', { p: [0, TOP, 0], r: [-Math.PI / 2, 0, 0], uv: 5, jit: 0 });
    const gaps = edges.filter(([a, b]) => inside(a.x, a.z) !== inside(b.x, b.z)).map(([a, b]) => { let lo = 0, hi = 1; const s = inside(a.x, a.z); for (let i = 0; i < 14; i++) { const t = (lo + hi) / 2; if (inside(mix(a.x, b.x, t), mix(a.z, b.z, t)) === s) lo = t; else hi = t; } return [mix(a.x, b.x, lo), mix(a.z, b.z, lo)]; });
    TERRACE.forEach(([x, z], i) => {
      const [X, Z] = TERRACE[(i + 1) % TERRACE.length], L = Math.hypot(X - x, Z - z), a = -Math.atan2(Z - z, X - x), hidden = i > 4 && i < 8;
      kit.at([(x + X) / 2, 0, (z + Z) / 2], a, 1, () => {
        kit.add('stone', G.box(L + 0.2, TOP + 1, 0.5), P.PAL.stone, { p: [0, (TOP - 1) / 2 - 0.02, 0], ao: [-0.2, 1.9, 0.42] }); if (hidden) return;
        for (let k = 0, n = Math.round(L / 1.05); k < n; k++) kit.add('stone', G.round(L / n - 0.05, 0.26, 0.85, 0.07), P.PAL.stone, { p: [-L / 2 + (k + 0.5) * (L / n), TOP + 0.02, 0], jit: 0.12 });
        for (let k = 0, n = Math.max(2, Math.round(L / 3.1)); k <= n; k++) { // piliers et grille, ouverts devant les escaliers
          const u = -L / 2 + (k * L) / n, at = (v) => [mix(x, X, v / L + 0.5), mix(z, Z, v / L + 0.5)], free = (v) => gaps.every((g) => Math.hypot(at(v)[0] - g[0], at(v)[1] - g[1]) > 2.25);
          if (free(u)) { kit.add('stone', G.round(0.6, 1.25, 0.6, 0.06), P.PAL.stone, { p: [u, TOP + 0.65, 0], uv: 2 }); kit.add('stone', G.cone(0.48, 0.42, 4), P.PAL.dark, { p: [u, TOP + 1.45, 0], r: [0, Math.PI / 4, 0], flat: true }); }
          if (k < n) for (let j = 1, w = L / n; j < 9; j++) { const v = u + (j * w) / 9; if (!free(v)) continue; kit.add('metal', G.cyl(0.03, 0.03, 0.95, 5), P.PAL.iron, { p: [v, TOP + 0.6, 0] }); kit.add('metal', G.cone(0.065, 0.2, 4), P.PAL.iron, { p: [v, TOP + 1.15, 0] }); for (const y of [0.35, 0.9]) kit.add('metal', G.box(w / 9 + 0.02, 0.05, 0.05), P.PAL.iron, { p: [v, TOP + y, 0] }); }
        }
        if (i > 0 && i < 4) for (let k = 0; k < L * 1.6; k++) { const u = (rand() - 0.5) * L, h = noise(u * 0.7 + i * 9, 3) * 2.6; for (let j = 0; j < h * 3; j++) kit.add('plain', new THREE.TetrahedronGeometry(0.2 + rand() * 0.14), j % 3 ? '#4d8a6c' : '#6d5a8c', { p: [u + (rand() - 0.5) * 0.5, TOP - rand() * h, 0.3], r: [rand() * 3, rand() * 3, 0], jit: 0.16 }); }
      });
    });
  }

  // ---------- Chemins : pavés, bordures, escaliers, pont ----------
  const kerbs = [], chains = map.paths.map((p) => { const own = nodes.filter((n) => n.path === p.id); return p.from === undefined ? { id: p.id, list: own, closed: true } : { id: p.id, list: [nodes[p.from], ...own, nodes[p.to]], closed: false }; });
  chains.forEach(({ id, list, closed }, order) => {
    const curve = new THREE.CatmullRomCurve3(list.map((n) => V(n.x, n.y, n.z)), closed, 'centripetal'), n = closed ? list.length : list.length - 1, verts = [], others = edges.filter(([a, b]) => (a.path !== id && b.path !== id) || (id === 'main' && (a.path !== 'main' || b.path !== 'main')));
    for (let e = 0; e < n; e++) {
      const a = list[e], b = list[(e + 1) % list.length], dy = b.y - a.y, bridge = a.y > 0 && a.y < 1 || b.y > 0 && b.y < 1; if (a.y > 1 !== b.y > 1 || Math.abs(dy) > 1) { stairs(a, b); continue; } if (a.y > 1) continue; // la terrasse est déjà pavée
      const S = bridge ? 8 : 10, side = []; for (let s = 0; s <= S; s++) { const t = (e + s / S) / n, c = curve.getPoint(t % 1), T = curve.getTangent(t % 1), l = Math.hypot(T.x, T.z), nx = -T.z / l, nz = T.x / l; c.y = mix(a.y, b.y, smooth(0, 1, s / S)); side.push([c, nx, nz]); }
      if (bridge) { side.slice(0, S).forEach(([c, nx, nz], s) => { const a2 = Math.atan2(nx, nz) + (rand() - 0.5) * 0.05; kit.add('wood', G.round(0.43, 0.13, 3.3 + rand() * 0.3, 0.03), '#94694d', { p: [c.x, c.y + 0.03, c.z], r: [0, a2, 0], uv: 1.5, jit: 0.16 }); if (s % 4 === 0) for (const k of [-1, 1]) { kit.add('wood', G.cyl(0.13, 0.16, 2.6, 7), P.PAL.beam, { p: [c.x + nx * k * 1.65, c.y - 0.5, c.z + nz * k * 1.65] }); kit.add('plain', G.torus(0.15, 0.04, 10), P.PAL.bone, { p: [c.x + nx * k * 1.65, c.y + 0.55, c.z + nz * k * 1.65], r: [Math.PI / 2, 0, 0] }); }
        const d = side[s + 1]; for (const k of [-1, 1]) { const x0 = c.x + nx * k * 1.65, z0 = c.z + nz * k * 1.65, x1 = d[0].x + d[1] * k * 1.65, z1 = d[0].z + d[2] * k * 1.65, sag = (v) => 0.62 - Math.sin(((v % 4) / 4) * Math.PI) * 0.2; kit.add('plain', G.tube([[x0, c.y + sag(s), z0], [x1, d[0].y + sag(s + 1 === 4 || s + 1 === 8 ? 0 : s + 1), z1]], 0.04, 1, 5), P.PAL.bone, { jit: 0 }); } }); continue; }
      for (let s = !closed && e === 0 ? 3 : 0; s < (!closed && e === n - 1 ? 7 : S); s++) { const w = (i, k) => { const [c, nx, nz] = side[i], r = 1.78 + (noise(c.x * 0.9, c.z * 0.9) - 0.5) * 0.25; return [c.x + nx * r * k, c.y + 0.075 - order * 0.014, c.z + nz * r * k]; }; verts.push(...w(s, -1), ...w(s, 1), ...w(s + 1, -1), ...w(s, 1), ...w(s + 1, 1), ...w(s + 1, -1)); }
      for (let s = 0; s < S; s += 2) for (const k of [-1, 1]) { const [c, nx, nz] = side[s], x = c.x + nx * k * 1.86, z = c.z + nz * k * 1.86; if (dist(x, z, others) > 1.75 && a.y < 1) kerbs.push([x, c.y + 0.05, z, Math.atan2(nx, nz)]); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3)); g.computeVertexNormals(); if (g.attributes.normal.getY(0) < 0) { for (let i = 0; i < verts.length; i += 9) for (let k = 0; k < 3; k++) [verts[i + 3 + k], verts[i + 6 + k]] = [verts[i + 6 + k], verts[i + 3 + k]]; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3)); g.computeVertexNormals(); }
    kit.add('pave', g, '#d2c8d6', { uv: 4.2, jit: 0 });
  });
  function stairs(a, b) {
    const [lo, hi] = a.y < b.y ? [a, b] : [b, a], dx = hi.x - lo.x, dz = hi.z - lo.z, L = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), n = Math.round((hi.y - lo.y) / 0.22), s0 = 1.25, len = L - s0 - 0.95;
    kit.at([lo.x, 0, lo.z], ang, 1, () => {
      for (let i = 0; i < n; i++) { const h = lo.y + ((i + 1) * (hi.y - lo.y)) / n; kit.add('rock', G.round(3.3, h + 0.6, len / n + 0.06, 0.04), i % 2 ? '#aaa4bd' : '#b8b1c8', { p: [0, h / 2 - 0.3, s0 + (i + 0.5) * (len / n)], uv: 2.4, jit: 0.04 }); }
      for (const x of [-1.85, 1.85]) { kit.add('stone', G.round(0.5, lo.y + 1.15, 0.6, 0.06), P.PAL.stone, { p: [x, (lo.y + 1.1) / 2 - 0.1, s0], uv: 2 }); kit.add('stone', G.round(0.42, 0.34, Math.hypot(len, hi.y - lo.y), 0.06), P.PAL.stone, { p: [x, (lo.y + hi.y) / 2 + 0.3, s0 + len / 2], r: [-Math.atan2(hi.y - lo.y, len), 0, 0], uv: 2 }); kit.add('stone', G.box(0.36, (lo.y + hi.y) / 2 + 0.4, len), P.PAL.dark, { p: [x, (lo.y + hi.y) / 4, s0 + len / 2], uv: 2 }); }
    });
    for (const nd of [lo]) if (nd.y > 1 && !nd.block) { nd.block = true; kit.at([nd.x, 0, nd.z], ang, 1, () => { kit.add('stone', G.round(4, nd.y + 0.62, 3.1, 0.06), P.PAL.stone, { p: [0, nd.y / 2 - 0.27, 0], ao: [0, 1, 0.5] }); kit.add('pave', G.box(3.9, 0.04, 3), '#c2b9cc', { p: [0, nd.y + 0.055, 0], uv: 4.2 }); }); }
  }
  const instanced = (geo, mat, list, { shadow = true, tint = null } = {}) => { // liste de [x, y, z, angle, taille]
    const im = new THREE.InstancedMesh(geo, mat, list.length), c = new THREE.Color(); list.forEach(([x, y, z, a = 0, s = 1], i) => { im.setMatrixAt(i, m4.compose(V(x, y, z), q.setFromAxisAngle(UP, a), V(s, s, s))); if (tint) im.setColorAt(i, tint(c, i)); }); im.castShadow = shadow; im.receiveShadow = true; root.add(im); return im;
  };
  const shapeOf = (fn, mat = 'plain') => { const k = new Kit('forme'); fn(k); return k.geometry(mat); };
  instanced(shapeOf((k) => k.add('rock', G.round(0.42, 0.3, 0.82, 0.08), '#a9a3bd'), 'rock'), M.rock, kerbs.map(([x, y, z, a]) => [x, y, z, a + Math.PI / 2 * 0 + (rand() - 0.5) * 0.12, 0.9 + rand() * 0.2]).map((k, i) => { k[3] = kerbs[i][3] + Math.PI / 2 + (rand() - 0.5) * 0.12; return k; }), { tint: (c) => c.setScalar(0.85 + rand() * 0.3) });

  // ---------- Cases : pastilles bombées et brillantes ----------
  const rimGeo = G.lathe([[1.24, 0.0], [1.27, 0.09], [1.2, 0.17], [1.05, 0.19], [0.98, 0.15]], 36), top = G.lathe([[1.06, 0.15], [0.98, 0.195], [0.72, 0.225], [0.36, 0.24], [0.001, 0.243]], 36), vs = new Map();
  { const p = top.attributes.position, uv = top.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / 2.14, 0.5 - p.getZ(i) / 2.14); }
  const rim = new THREE.InstancedMesh(rimGeo, new THREE.MeshStandardMaterial({ color: '#fbf3e2', roughness: 0.4, side: THREE.DoubleSide }), nodes.length); nodes.forEach((n, i) => rim.setMatrixAt(i, m4.makeTranslation(n.x, n.y + 0.04, n.z))); rim.receiveShadow = rim.castShadow = true; root.add(rim);
  const tileMats = [], tileMat = (type) => { const { color, glyph } = SPACES[type], t = tileTexture(color, glyph, type === 'C'), m = new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#fff', emissiveIntensity: 0.2, roughness: 0.34, envMapIntensity: 0.7 }); tileMats.push(m); return m; };
  for (const type of Object.keys(SPACES)) {
    const list = nodes.filter((n) => n.type === type); if (!list.length) continue; const mat = tileMat(type);
    if (type === 'V') { for (const n of list) { const pair = [mat, tileMat('B')].map((m) => { const t = new THREE.Mesh(top, m); t.position.set(n.x, n.y + 0.04, n.z); t.receiveShadow = true; root.add(t); return t; }); pair[1].visible = false; vs.set(n.id, pair); } continue; }
    const im = new THREE.InstancedMesh(top, mat, list.length); im.receiveShadow = true; list.forEach((n, k) => im.setMatrixAt(k, m4.makeTranslation(n.x, n.y + 0.04, n.z))); root.add(im);
  }
  // Flèches peintes aux croisements
  const arrow = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, color: '#ffe0a3', map: canvasTexture(128, 128, (g) => { g.strokeStyle = '#fff'; g.lineWidth = 20; g.lineJoin = g.lineCap = 'round'; for (const y of [30, 68]) { g.beginPath(); g.moveTo(26, y + 34); g.lineTo(64, y); g.lineTo(102, y + 34); g.stroke(); } }) }), arrowGeo = new THREE.PlaneGeometry(0.95, 0.95).rotateX(-Math.PI / 2);
  for (const n of nodes) if (n.next.length > 1) for (const k of n.next) { const b = nodes[k], m = new THREE.Mesh(arrowGeo, arrow); m.position.set(mix(n.x, b.x, 0.5), mix(n.y, b.y, 0.5) + 0.13, mix(n.z, b.z, 0.5)); m.rotation.y = Math.atan2(n.x - b.x, n.z - b.z); root.add(m); }

  // ---------- Village et lieux ----------
  const used = [], put = (x, z, a, s, fn, r = 1.5, warp = null, y = ground(x, z)) => { used.push([x, z, r]); kit.at([x, y - 0.04, z], a, s, () => fn(kit), warp); };
  put(18, -28.5, 0, 1.08, P.manor, 13, null, TOP);
  put(-33.5, -13.5, 0.75, 1.05, (k) => P.cottage(k, { roof: P.PAL.rust, w: 5.4 }), 4.4, crooked(0.035, 0.05, 6));
  put(-26.5, -20.8, 0.35, 1.1, (k) => P.cottage(k, { roof: P.PAL.slate, w: 5, h: 3.4, peak: 3.4, wall: '#cfc0cf', stack: -1, shut: P.PAL.rust }), 4.4, crooked(-0.04, 0.06, 6));
  put(-18.5, -22.6, -0.08, 1, (k) => P.cottage(k, { roof: P.PAL.plum, w: 5.8, d: 4.6, shut: P.PAL.moss }), 4.6, crooked(0.02, 0.07, 6));
  put(-10.2, -21.2, -0.3, 1.02, (k) => P.cottage(k, { roof: P.PAL.moss, w: 4.6, h: 3.1, peak: 3.5, wall: '#dcc6a6', stack: -1, shut: P.PAL.plum }), 4.2, crooked(0.045, 0.04, 6));
  put(-37.5, -5.8, 1.25, 0.95, (k) => P.cottage(k, { roof: P.PAL.slate, w: 4.8, wall: '#d6c8b8' }), 4, crooked(-0.03, 0.05, 6));
  const mill = [38.4, 2.4]; put(...mill, -0.55, 1.05, P.windmill, 4.2);
  put(0.8, 14.6, 0.3, 1, P.well, 1.8); put(-19.3, -7.2, 0.7, 1, P.cart, 2.4); put(20.8, 1.6, -0.25, 1.05, P.scarecrow, 1.8); put(18.2, -11.4, 0, 0.95, P.armillary, 2.8, null, TOP);
  put(-30.6, 17.2, 0.3, 0.88, P.crypt, 3); put(5.8, 25.8, 0.4, 1, P.signpost, 1); put(-12.8, 17.2, -0.4, 1, P.signpost, 1); put(-26, 5.2, 0.9, 1, P.signpost, 1); put(10.6, 9.6, 0.5, 1, P.signpost, 1);
  put(-14.5, -7.4, 0.2, 1, P.barrel, 0.8); put(-13.6, -7.9, 0.9, 1, P.crate, 0.8); put(-30.8, -16.4, 0.4, 1, P.barrel, 0.7); put(4.8, 11.6, 0.4, 1, P.crate, 0.8); put(5.9, 11.9, 0, 1, P.barrel, 0.8);
  kit.at([-10.5, -0.42, 0.4], 0.7, 1, () => P.boat(kit)); kit.at([nodes[0].x, 0, nodes[0].z - 2.75], 0, 0.95, () => P.gate(kit)); used.push([2, 19, 3]);
  // Décor des lieux de passage, du côté indiqué par rapport à leur case
  for (const [id, dx, dz, a, s, fn] of [[0, 5.4, -6, -0.2, 0.82, P.beacon], [6, 2.7, -2.7, -0.2, 0.92, P.stall], [15, -3.2, -2.5, 0.6, 0.92, P.baron], [26, 1.6, -3.5, 0, 1, P.magpie], [33, -3.5, -0.2, 0.7, 0.92, (k) => P.stall(k, '#f3e2c4', P.PAL.rust)]]) { const n = nodes[id]; put(n.x + dx, n.z + dz, a, s, fn, 2.2); }
  for (const [a, b] of edges) if (b.door && !a.door) kit.at([mix(a.x, b.x, 0.5), 0, mix(a.z, b.z, 0.5)], Math.atan2(b.x - a.x, b.z - a.z), 1, () => P.lockedDoor(kit));
  // Réverbères
  for (const [x, z, a] of [[-7.4, 18.6, -1.4], [-16.4, 14.8, 0.4], [-32.4, 5.5, 0], [-26.2, -5.4, 3.1], [-21.3, -17, -1.2], [-9.4, -16.6, -1.8], [1.4, -10.6, -1.8], [27.8, -2.6, 0.2], [25.2, 11.2, 1.8], [11, 13.4, 0.1], [15.4, 18.6, 1.2]]) put(x, z, a, 1, P.lamp, 0.8);
  for (const [x, z, a] of [[9.2, -20.2, 0], [25.4, -20.8, 3.1], [31.8, -14.2, 2.4], [6.8, -16.4, 0.6]]) put(x, z, a, 1, P.lamp, 0.8, null, TOP);
  // Champ de citrouilles, cimetière, corbeaux
  for (let i = 0; i < 34; i++) { const a = rand() * TAU, r = Math.sqrt(rand()), x = 21 + Math.cos(a) * r * 7, z = 1 + Math.sin(a) * r * 4.3; if (pathDist(x, z) > 2.7 && used.every(([X, Z, R]) => Math.hypot(X - x, Z - z) > R * 1.25)) { const s = 0.32 + rand() * 0.42; put(x, z, rand() * 0.9 - 0.45, 1, (k) => P.pumpkin(k, s, i % 6 === 0), s * 1.4); } }
  for (let i = 0; i < 260; i++) { const x = -45 + rand() * 30, z = 2 + rand() * 28; if (Math.hypot((x + 32) / 12, (z - 15.5) / 11) < 1 && pathDist(x, z) > 2.5 && (z < 20 || x > -30 || rand() < 0.4) && used.every(([X, Z, R]) => Math.hypot(X - x, Z - z) > R + 0.55)) put(x, z, (rand() - 0.5) * 0.7, 0.9 + rand() * 0.25, (k) => P.tomb(k, i % 4), 1); }
  for (const [x, z, y, a] of [[-26.85, -20.6, 8.1, 0.5], [-9.85, -21, 7.3, -0.4], [-26, 5.2, 2.05, 1], [-12.8, 17.2, 2.05, -0.5]]) kit.at([x, y, z], a, 1.2, () => P.crow(kit));

  // ---------- Végétation ----------
  // Rien de haut ne doit passer entre la caméra et une case : elle regarde toujours depuis +z.
  const clear = (x, z, h, y) => nodes.every((n) => { const dz = z - n.z; return dz < 0 || dz > 14 || Math.abs(x - n.x) > 4 + h * 0.35 || y + h < n.y + 0.2 + dz * 0.7; });
  const near = (x, z, r) => used.some(([X, Z, R]) => Math.hypot(X - x, Z - z) < R + r), pines = [[], []], dead = [[], []], bushes = [], rocks = [], tufts = [], shrooms = [];
  for (let i = 0; i < 9000 && pines[0].length + pines[1].length < 430; i++) { const x = (rand() - 0.5) * 170, z = -78 + rand() * 125, d = pathDist(x, z), out = Math.hypot(x / 40, (z + 2) / 31); if (out < 1.02 || d < 3.6 || inside(x, z) || near(x, z, 1.8) || z > 34) continue; const y = land(x, z), s = 0.75 + rand() * 0.75; if (!clear(x, z, 7 * s, y)) continue; const list = pines[i % 2]; if (pines.flat().some((p) => Math.hypot(p[0] - x, p[2] - z) < 2.3)) continue; list.push([x, y - 0.2, z, rand() * TAU, s]); }
  for (const [x, z, s] of [[-42.5, 13, 1.2], [-41.5, 3, 1.1], [-24, 11, 0.8], [-15, -10, 0.85], [36, -4, 1], [43, 9, 1.2], [-33, 28, 0.9], [-1.5, -17.5, 1], [5, -24, 1.1], [34, -22, 1.2], [-14, -27, 1.2], [-39, -15, 1.2], [36, 12, 1], [14, 1.6, 0.75]]) { const y = ground(x, z); if (pathDist(x, z) > 2.5 && clear(x, z, 4.6 * s, y)) { dead[dead[0].length > dead[1].length ? 1 : 0].push([x, y, z, rand() * TAU, s]); used.push([x, z, 1]); } }
  for (let i = 0; i < 2600; i++) { const x = (rand() - 0.5) * 100, z = -40 + rand() * 78, d = pathDist(x, z), k = pondK(x, z); if (d < 2.25 || inside(x, z) || k < 1.08) continue; const y = land(x, z), free = !near(x, z, 0.2), t = rand(); if (!free) continue; if (t < 0.07 && d > 2.9 && !near(x, z, 0.9)) bushes.push([x, y - 0.05, z, rand() * TAU, 0.6 + rand() * 0.65]); else if (t < 0.11) rocks.push([x, y - 0.1, z, rand() * TAU, 0.35 + rand() * 0.6]); else if (t < 0.13) shrooms.push([x, y, z, rand() * TAU, 0.7 + rand() * 0.6]); else tufts.push([x, y - 0.03, z, rand() * TAU, 0.6 + rand() * 0.8]); }
  for (let i = 0; i < 110; i++) { const a = rand() * TAU, x = POND.x + Math.cos(a) * POND.rx * 0.97, z = POND.z + Math.sin(a) * POND.rz * 0.97; if (pathDist(x, z) > 2) tufts.push([x, land(x, z), z, rand() * TAU, 1.6 + rand() * 1.1]); }
  const uT = { value: 0 }, sway = (m, power) => { const c = m.clone(); c.onBeforeCompile = (s) => { s.uniforms.uT = uT; s.vertexShader = `uniform float uT;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>\n float ph = instanceMatrix[3].x * .7 + instanceMatrix[3].z * .5; transformed.x += sin(uT * 1.3 + ph) * ${power} * position.y * position.y; transformed.z += cos(uT * .9 + ph) * ${power} * .6 * position.y * position.y;`); }; c.customProgramCacheKey = () => `brume${power}`; return c; };
  const treeMat = sway(M.plain, '.0035'), grassMat = sway(M.plain, '.12'), vary = (a, b) => (c) => c.set(a).lerp(new THREE.Color(b), rand());
  pines.forEach((list, i) => instanced(shapeOf((k) => P.pine(k, i * 3)), treeMat, list, { tint: vary('#ffffff', '#8fb6d8') })); dead.forEach((list, i) => instanced(shapeOf((k) => P.deadTree(k, i + 1)), M.plain, list));
  instanced(shapeOf(P.bush), M.plain, bushes, { tint: vary('#ffffff', '#d9b2e8') }); instanced(shapeOf(P.rock), M.plain, rocks); instanced(shapeOf(P.grass), grassMat, tufts, { shadow: false, tint: vary('#ffffff', '#9fc4d8') });
  instanced(shapeOf(P.mushroom), M.plain, shrooms, { shadow: false }); instanced(shapeOf(P.mushroom, 'glow'), M.glow, shrooms, { shadow: false });
  // Montagnes au loin
  const ridge = new THREE.MeshBasicMaterial({ fog: false }), ridgeDay = new THREE.Color('#a3b0ca'), ridgeNight = new THREE.Color('#2c2a6c');
  { const far = new Kit('monts'); for (let i = 0; i < 17; i++) { const a = Math.PI + (i / 16) * Math.PI, r = 118 + (i % 3) * 14, h = 20 + noise(i * 1.7, 4) * 20; far.add('plain', G.cone(24 + (i % 4) * 5, h, 6), i % 3 ? '#ffffff' : '#dcd6f2', { p: [Math.cos(a) * r, h / 2 - 6, Math.sin(a) * r * 0.9], r: [0, i, 0], flat: true, jit: 0.1 }); } ridge.vertexColors = true; root.add(new THREE.Mesh(far.geometry('plain'), ridge)); }

  kit.build(root, M);

  // ---------- Pièces animées ----------
  const moving = (fn, x, y, z, ry = 0, s = 1) => { const g = new THREE.Group(), k = new Kit('anim'); k.halos = kit.halos; k.pools = kit.pools; fn(k); k.build(g, M); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); root.add(g); return g; };
  const hub = moving(() => {}, mill[0], ground(...mill), mill[1], -0.55, 1.05), wheel = moving(P.sails, 0, 6.5, 2.7, 0); hub.add(wheel); anim.push((t, dt) => { wheel.rotation.z -= dt * 0.35; });
  const cupola = moving(P.dome, 18 - 7.9 * 1.08, TOP + 11.55 * 1.08, -28.5 + 1.1 * 1.08, 0, 1.08); anim.push((t) => { cupola.rotation.y = Math.sin(t * 0.12) * 0.75; });
  const orb = moving(P.rings, 18.2, TOP + 3.3, -11.4, 0, 1.05); kit.halos.push([V(18.2, TOP + 3.3, -11.4), 4, '#ffd98a']); anim.push((t) => { orb.rotation.set(Math.sin(t * 0.4) * 0.2, t * 0.4, 0.2); });
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(), body = moving((k) => P.crow(k, 1, true), 0, 0, 0, 0, 1.6), wings = [1, -1].map((s) => { const w = moving(P.wing, 0, 0.35 * 1.6, 0, s < 0 ? Math.PI : 0, 1.6); return w; }); g.add(body, ...wings); root.add(g); const R = 7 + i * 1.8, sp = 0.32 + i * 0.03; anim.push((t) => { const a = t * sp + i * 1.3; g.position.set(14 + Math.cos(a) * R, 18 + Math.sin(t * 0.7 + i) * 1.2 + i * 0.4, -26 + Math.sin(a) * R * 0.7); g.rotation.y = -a; const f = Math.sin(t * 7 + i) * 0.6 * (0.6 + 0.4 * Math.sin(t * 0.8 + i * 2)); wings[0].rotation.z = f; wings[1].rotation.z = f; }); }
  // Feux follets du marais et du cimetière
  const wisp = new Kit('follet'); wisp.add('glow', G.lathe([[0.001, -0.3], [0.2, -0.24], [0.29, -0.05], [0.24, 0.18], [0.1, 0.46], [0.001, 0.72]], 14), '#2fb39d', { jit: 0, ao: [-0.3, 0.7, 1.35] }); for (const x of [-1, 1]) wisp.add('glow', G.ball(0.045, 8, 6), '#0c2a3a', { p: [x * 0.09, 0, 0.26], s: [1, 1.5, 0.6], jit: 0 });
  const homes = [[-13, 0.8], [-9, 7.6], [-1.5, 7.4], [2.2, -0.2], [-6, -0.6], [-15.5, 3], [-33, 13], [-26, 18.6], [-31.5, 8.5], [-24.5, 13.4], [8, 13.6]], wisps = new THREE.InstancedMesh(wisp.geometry('glow'), M.glow, homes.length); wisps.frustumCulled = false; root.add(wisps); const wispHalo = homes.map(([x, z]) => { const h = [V(x, 1.5, z), 2.6, '#38c9b2']; kit.halos.push(h); return h; });
  // Eau
  const waterN = M.earth.normalMap.clone(); waterN.repeat.set(3, 2); waterN.needsUpdate = true; const water = new THREE.Mesh(new THREE.CircleGeometry(1.25, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#1f4f63', roughness: 0.07, metalness: 0.15, normalMap: waterN, normalScale: new THREE.Vector2(0.16, 0.16), transparent: true, opacity: 0.93 })); water.scale.set(POND.rx, 1, POND.rz); water.position.set(POND.x, -0.42, POND.z); water.receiveShadow = true; root.add(water);
  { const pads = []; for (let i = 0; i < 40; i++) { const a = rand() * TAU, r = 0.35 + rand() * 0.5, x = POND.x + Math.cos(a) * POND.rx * r, z = POND.z + Math.sin(a) * POND.rz * r; if (dist(x, z, edges) > 2.2) pads.push([x, -0.4, z, rand() * TAU, 0.6 + rand() * 0.8]); } instanced(shapeOf((k) => { k.add('plain', new THREE.CylinderGeometry(0.5, 0.46, 0.05, 14, 1, false, 0.3, 5.7), '#5c9a72'); }), M.plain, pads, { shadow: false }); }

  // ---------- Lumières douces : halos, taches au sol, brume, lucioles ----------
  const uN = { value: 1 }, uScale = { value: 800 }, points = (list, frag, extra = {}) => {
    const g = new THREE.BufferGeometry(), c = new THREE.Color(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list.flatMap(([v]) => [v.x, v.y, v.z])), 3)); g.setAttribute('size', new THREE.BufferAttribute(new Float32Array(list.map((l) => l[1])), 1)); g.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(list.flatMap((l) => c.set(l[2]).toArray())), 3)); g.setAttribute('seed', new THREE.BufferAttribute(new Float32Array(list.map((_, i) => (i * 0.618) % 1)), 1));
    const m = new THREE.ShaderMaterial({ uniforms: { uT, uN, uScale }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `uniform float uT, uScale; attribute float size, seed; attribute vec3 tint; varying vec3 c; varying float s, near; void main(){ c = tint; s = seed; vec3 p = position; ${extra.move || ''} vec4 v = modelViewMatrix * vec4(p, 1.); gl_PointSize = min(size * uScale / -v.z, 512.); near = min(1., 70. / gl_PointSize); gl_Position = projectionMatrix * v; }`, fragmentShader: `uniform float uT, uN; varying vec3 c; varying float s, near; void main(){ float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard; ${frag} }`, ...extra.mat });
    const o = new THREE.Points(g, m); o.frustumCulled = false; root.add(o); return o;
  };
  const halos = points(kit.halos, 'float a = pow(1. - d, 2.6) * (.92 + .08 * sin(uT * 5. + s * 40.)); gl_FragColor = vec4(c * a * near * mix(.04, .42, uN), 1.);'), hp = halos.geometry.attributes.position, h0 = kit.halos.length - homes.length;
  points(Array.from({ length: 170 }, () => { const x = (rand() - 0.5) * 84, z = -30 + rand() * 58; return [V(x, ground(x, z) + 0.6 + rand() * 3.4, z), 0.13 + rand() * 0.12, rand() < 0.55 ? '#ffd27a' : '#7ff5e0']; }), 'float a = pow(1. - d, 1.5) * (.5 + .5 * sin(uT * 2.2 + s * 60.)); gl_FragColor = vec4(c * a * 2.4 * (.12 + .88 * uN), 1.);', { move: 'p += vec3(sin(uT * .31 + seed * 50.), sin(uT * .5 + seed * 90.) * .5, cos(uT * .27 + seed * 70.)) * 1.3;' });
  points(kit.smoke.flatMap((v) => Array.from({ length: 7 }, () => [v, 1, '#b8b0cc'])), 'float k = fract(uT * .09 + s); float a = pow(1. - d, 1.4) * .26 * smoothstep(0., .15, k) * (1. - k); gl_FragColor = vec4(mix(vec3(.75,.72,.74), vec3(.3,.29,.46), uN), a);', { move: 'float k = fract(uT * .09 + seed); p += vec3(k * k * 2.6 + sin(uT * .6 + seed * 9.) * .25 * k, k * 5.2, k * -.6); ', mat: { blending: THREE.NormalBlending } }).geometry.attributes.size.array.forEach((_, i, a) => { a[i] = 1.7; });
  {
    const pos = [], uv = [], col = [], c = new THREE.Color(); for (const [v, r, color] of kit.pools) { c.set(color); const y = ground(v.x, v.z) + 0.14; for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [-1, 1], [1, 1], [1, -1]]) { pos.push(v.x + a * r, y, v.z + b * r); uv.push(a, b); col.push(c.r, c.g, c.b); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(col), 3));
    root.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uN }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3, vertexShader: 'attribute vec3 color; varying vec2 u; varying vec3 c; void main(){ u = uv; c = color; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform float uN; varying vec2 u; varying vec3 c; void main(){ float d = 1. - min(1., length(u)); gl_FragColor = vec4(c * d * d * .42 * uN, 1.); }' })));
  }
  const mistTex = new THREE.DataTexture(Uint8Array.from({ length: 128 * 128 * 4 }, (_, i) => { const x = (i >> 2) % 128, y = i >> 9; return i % 4 === 3 ? 255 : 255 * (noise(x / 16, y / 16, 8) * 0.55 + noise(x / 8, y / 8, 16) * 0.3 + noise(x / 4, y / 4, 32) * 0.15); }), 128, 128); mistTex.wrapS = mistTex.wrapT = THREE.RepeatWrapping; mistTex.magFilter = mistTex.minFilter = THREE.LinearFilter; mistTex.needsUpdate = true;
  const mist = new THREE.Group(); root.add(mist);
  for (const [x, z, w, y, i] of [[-6, 3, 15, 0.35, 1], [-30, 14, 13, 0.55, 1], [-44, -4, 16, 1.6, 1.1], [-22, -30, 18, 2, 1], [44, 14, 15, 1.4, 1], [22, 3, 12, 0.5, 0.5], [0, 34, 24, 0.9, 0.7], [-36, 30, 18, 1, 0.9], [34, 26, 18, 1, 0.9], [52, -14, 18, 3, 1.1], [-2, -30, 14, 2, 1]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: { uT, uN, tex: { value: mistTex }, k: { value: i }, o: { value: x * 0.13 } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 u; void main(){ u = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'uniform sampler2D tex; uniform float uT, uN, k, o; varying vec2 u; void main(){ float n = texture2D(tex, u * .42 + vec2(uT * .012, uT * .007) + o).r * texture2D(tex, u * .3 - vec2(uT * .009, 0.) - o).r; float a = smoothstep(1., .2, length(u)) * smoothstep(.1, .55, n) * k; gl_FragColor = vec4(mix(vec3(.72,.75,.78), vec3(.3,.24,.6), uN), a * mix(.4, .62, uN)); }' })); m.scale.set(w, 1, w * 0.72); m.position.set(x, y, z); m.renderOrder = 2; mist.add(m);
  }
  // Vraies lumières, peu nombreuses pour rester fluide ; le reste vient des halos.
  const lights = [['#ffab4d', 2, 4.2, 20.5, 90, 17], ['#ffb055', -21, 3.4, -15.5, 80, 16], ['#ffb055', 18, 6.2, -21, 75, 20], ['#4fe8cf', -30, 2.4, 20, 28, 12], ['#4fe8cf', -5.5, 4.2, 0.5, 50, 15], ['#ffa04d', 26, 3, -1.5, 60, 14]].map(([c, x, y, z, i, r]) => { const l = new THREE.PointLight(c, i, r, 1.7); l.position.set(x, y, z); root.add(l); return [l, i]; });
  const cometLight = new THREE.PointLight('#ffc860', 0, 12, 1.7); root.add(cometLight);

  return {
    map, nodes, root, theme, vs, gate: null, crater: undefined, brume: true, ground, mist,
    update(t, dt, night, comet, scale) {
      uT.value = t; uN.value = night; uScale.value = scale; waterN.offset.set(t * 0.012, t * 0.008); for (const f of anim) f(t, dt);
      for (const [l, i] of lights) l.intensity = i * night * (0.94 + 0.06 * Math.sin(t * 6 + i)); cometLight.intensity = comet ? 12 + night * 20 : 0; if (comet?.[0]) cometLight.position.copy(comet[0]).y -= 0.6;
      ridge.color.copy(ridgeDay).lerp(ridgeNight, night); M.glow.color.setScalar(mix(0.55, 1.75, night)); for (const m of tileMats) m.emissiveIntensity = mix(0.1, 0.42, night); arrow.color.set('#ffe0a3').multiplyScalar(mix(0.8, 0.95, night));
      homes.forEach(([x, z], i) => { const a = t * 0.35 + i * 2.1, p = wispHalo[i][0].set(x + Math.sin(a) * 1.4, Math.max(0, ground(x, z)) + 1.35 + Math.sin(t * 1.4 + i) * 0.3, z + Math.cos(a * 0.8) * 1.1); wisps.setMatrixAt(i, m4.compose(p, q.setFromAxisAngle(UP, Math.sin(a) * 0.6), V(1, 1 + Math.sin(t * 5 + i) * 0.07, 1))); hp.setXYZ(h0 + i, p.x, p.y, p.z); }); wisps.instanceMatrix.needsUpdate = true; hp.needsUpdate = true;
    },
  };
}

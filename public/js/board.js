// Construit l'île d'un plateau : relief autour du chemin, cases, végétation, étoile.
import * as THREE from 'three';
import { buildMap } from '/shared/maps.js';
import { buildShibuya } from './brume/shibuya.js';
import { buildRoquettes } from './brume/roquettes.js';
import { SPACES, PLACES } from '/shared/content.js';
import { buildBrume } from './brume/board.js';
import { buildCarte, carteReady } from './brume/carte.js';
import { ECLAT, part, merge, solid, toon, canvasTexture, seeded } from './geo.js';

const box = (x, y, z, c, o) => part(new THREE.BoxGeometry(x, y, z), c, o), ball = (r, c, o) => part(new THREE.SphereGeometry(r, 12, 9), c, o), tube = (a, b, h, c, o) => part(new THREE.CylinderGeometry(a, b, h, 9), c, o), cone = (r, h, c, o) => part(new THREE.ConeGeometry(r, h, 9), c, o);
// Décor de chaque lieu de passage, posé à côté de sa case.
const stall = (a, b) => [
  box(1.9, 0.8, 1, '#b9804e', { p: [0, 0.4, 0] }), box(2.1, 0.12, 1.2, '#e0ab72', { p: [0, 0.85, 0] }), ...[-0.95, 0.95].map((x) => tube(0.06, 0.06, 2.2, '#7c5230', { p: [x, 1.1, -0.45] })),
  ...[0, 1, 2, 3, 4].map((i) => box(0.46, 0.1, 1.7, i % 2 ? a : b, { p: [-0.92 + i * 0.46, 2.2, 0], r: [0.28, 0, 0] })),
  ball(0.2, '#ffc62e', { p: [-0.5, 1.1, 0] }), box(0.32, 0.32, 0.32, '#2f8fff', { p: [0.1, 1.07, 0], r: [0, 0.5, 0] }), ball(0.18, '#a76bff', { p: [0.6, 1.08, 0] }),
];
const BUILDINGS = {
  S: () => stall('#fff4de', '#ff5a5f'), F: () => stall('#2b2140', '#a76bff'),
  // La Pie sur son perchoir
  O: () => [tube(0.1, 0.14, 1.5, '#7c5230', { p: [0, 0.75, 0] }), box(1.3, 0.1, 0.12, '#7c5230', { p: [0, 1.5, 0] }), ball(0.42, '#20243c', { p: [0, 1.95, 0], s: [0.9, 0.95, 1.15] }), ball(0.3, '#f7f7fb', { p: [0, 1.86, 0.2] }), ball(0.27, '#20243c', { p: [0, 2.42, 0.28] }),
    cone(0.09, 0.36, '#ffb81c', { p: [0, 2.4, 0.66], r: [1.57, 0, 0] }), ...[-0.12, 0.12].map((x) => ball(0.05, '#fff', { p: [x, 2.5, 0.5] })), box(0.24, 0.07, 0.95, '#2d6cdf', { p: [0, 1.95, -0.75], r: [0.35, 0, 0] })],
  // Garde-phare : un petit phare rayé
  T: () => [...[0, 1, 2, 3].map((i) => tube(0.55 - i * 0.07, 0.62 - i * 0.07, 0.62, i % 2 ? '#fff4de' : '#17a673', { p: [0, 0.31 + i * 0.62, 0] })), tube(0.3, 0.3, 0.4, '#ffe27a', { p: [0, 2.68, 0] }), cone(0.45, 0.45, '#17a673', { p: [0, 3.1, 0] })],
  // Baron Tonnerre : nuage couronné
  W: () => [box(1.7, 0.5, 1.1, '#4a3d63', { p: [0, 0.25, 0] }), ball(0.62, '#3a3350', { p: [0, 1.35, 0] }), ball(0.45, '#3a3350', { p: [-0.55, 1.2, 0] }), ball(0.45, '#3a3350', { p: [0.55, 1.2, 0] }),
    ...[-0.2, 0.2].map((x) => ball(0.1, '#ffd23f', { p: [x, 1.45, 0.56] })), box(0.5, 0.07, 0.08, '#e8542f', { p: [0, 1.15, 0.6] }), tube(0.38, 0.33, 0.22, '#ffb81c', { p: [0, 1.95, 0] }), ...[0, 1, 2, 3, 4].map((i) => cone(0.11, 0.3, '#ffb81c', { p: [Math.sin(i * 1.257) * 0.3, 2.2, Math.cos(i * 1.257) * 0.3] }))],
};
const badge = (color, glyph, dark) => canvasTexture(256, 256, (g) => {
  g.fillStyle = color; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.arc(128, 128, 92, 0, 7); g.fill();
  g.fillStyle = dark ? '#3a2a00' : '#fff'; g.font = `${glyph.length > 1 ? 104 : 150}px "Lilita One", "Segoe UI Symbol", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, 128, 138);
});
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hash = (x, z) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
function noise(x, z) {
  const X = Math.floor(x), Z = Math.floor(z), u = smooth(0, 1, x - X), v = smooth(0, 1, z - Z);
  return (hash(X, Z) * (1 - u) + hash(X + 1, Z) * u) * (1 - v) + (hash(X, Z + 1) * (1 - u) + hash(X + 1, Z + 1) * u) * v;
}

export function makeComet() {
  const g = new THREE.Group(), shape = new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 0.14 : 0.27, a = (i * Math.PI) / 5; return new THREE.Vector2(Math.sin(a) * r, Math.cos(a) * r); }));
  const star = (a) => { const s = new THREE.ExtrudeGeometry(shape, { depth: 0.05, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4 }).toNonIndexed(); s.deleteAttribute('uv'); return part(s.translate(0, 0, 0.55), '#fff6e2', { r: [0, a, 0] }); };
  const core = new THREE.Mesh(merge([part(new THREE.SphereGeometry(0.62, 32, 24), '#ffc62e'), star(0), star(Math.PI)]), toon({ vertexColors: true, emissive: '#ff9a1f', emissiveIntensity: 0.55, roughness: 0.3 }));
  core.castShadow = true;
  const tail = new THREE.Mesh(merge([[0, 1.95, '#4fc3ff'], [0.36, 1.5, '#ff6b5e'], [-0.36, 1.5, '#b77bff']].map(([a, h, c]) => part(new THREE.LatheGeometry([[0.001, 0], [0.3, 0.1], [0.35, 0.35], [0.28, 0.7], [0.13, 0.92], [0.001, 1]].map(([r, y]) => new THREE.Vector2(r, y * h)), 20), c, { r: [0, 0, -a], p: [Math.sin(a) * 0.1, 0.1, -0.05] }))),
    toon({ vertexColors: true, emissive: '#ffffff', emissiveIntensity: 0.08, roughness: 0.4 }));
  tail.rotation.z = -0.55;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, ...ECLAT, map: canvasTexture(128, 128, (c) => {
    const r = c.createRadialGradient(64, 64, 4, 64, 64, 62); r.addColorStop(0, 'rgba(255,220,120,.9)'); r.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128);
  }) }));
  glow.scale.setScalar(3.4);
  g.add(core, tail, glow); g.userData.core = core;
  return g;
}

const PLANTS = {
  palm: () => [
    ...[0, 1, 2, 3].map((i) => part(new THREE.CylinderGeometry(0.15 - i * 0.015, 0.2 - i * 0.015, 0.85, 7), i % 2 ? '#a9774a' : '#96663d', { p: [i * i * 0.05, 0.4 + i * 0.78, 0], r: [0, 0, -i * 0.09] })),
    ...Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.28; return part(new THREE.ConeGeometry(0.32, 2, 4), i % 2 ? '#3fa653' : '#58bd5d', { p: [0.5 + Math.cos(a) * 0.85, 3.1, Math.sin(a) * 0.85], r: [Math.sin(a) * 1.95, 0, -Math.cos(a) * 1.95], s: [1, 1, 0.4] }); }),
    part(new THREE.SphereGeometry(0.14, 8, 6), '#6b4326', { p: [0.65, 2.9, 0.15] }), part(new THREE.SphereGeometry(0.14, 8, 6), '#6b4326', { p: [0.4, 2.85, -0.15] }),
  ],
  pine: () => [part(new THREE.CylinderGeometry(0.16, 0.2, 0.7, 7), '#70503f', { p: [0, 0.3, 0] }),
    ...[0, 1, 2].flatMap((i) => [part(new THREE.ConeGeometry(1.05 - i * 0.24, 1.25, 9), '#2f7d74', { p: [0, 1.15 + i * 0.72, 0] }), part(new THREE.ConeGeometry(0.6 - i * 0.14, 0.7, 9), '#f7fcff', { p: [0, 1.46 + i * 0.72, 0] })])],
  crystal: () => [[0, 0, 1.5, 0], [0.45, 0.15, 0.9, -0.4], [-0.4, 0.1, 1.05, 0.38], [0.05, 0.45, 0.7, 0.1]].map(([x, z, h, r], i) => part(new THREE.OctahedronGeometry(0.42), i % 2 ? '#ff7b3d' : '#ffb347', { p: [x, h * 0.65, z], r: [0, i, r], s: [0.75, h * 1.5, 0.75] })),
  lantern: () => [part(new THREE.CylinderGeometry(0.07, 0.1, 2.8, 7), '#3a2b5c', { p: [0, 1.4, 0] }), part(new THREE.BoxGeometry(1.4, 0.08, 0.08), '#3a2b5c', { p: [0, 2.75, 0] }),
    part(new THREE.SphereGeometry(0.33, 12, 9), '#ff6f91', { p: [-0.6, 2.3, 0], s: [1, 1.2, 1] }), part(new THREE.SphereGeometry(0.33, 12, 9), '#ffd166', { p: [0.6, 2.3, 0], s: [1, 1.2, 1] })],
};

export function buildBoard(id, renderer) {
  const map = buildMap(id); if (map.scene === 'shibuya') return buildShibuya(map, renderer); if (map.scene === 'roquettes') return buildRoquettes(map, renderer); if (map.scene === 'brume') return carteReady() ? buildCarte(map, renderer) : buildBrume(map);
  const { nodes, theme } = map, root = new THREE.Group(), rand = seeded(id);
  const segs = nodes.flatMap((a) => a.next.map((b) => [a.x, a.z, nodes[b].x, nodes[b].z]));
  const pathDist = (x, z) => {
    let best = 1e9;
    for (const [ax, az, bx, bz] of segs) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      best = Math.min(best, (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2);
    }
    return Math.sqrt(best);
  };
  const height = (x, z, d = pathDist(x, z)) => {
    let y = -3.4 * smooth(2.8, 8.5, d) + (noise(x * 0.3, z * 0.3) - 0.35) * 1.5 * smooth(2.4, 5, d);
    for (const h of map.hills) {
      const k = Math.hypot(x - h.x, z - h.z) / h.r;
      if (k >= 1) continue;
      let v = h.crater ? h.h * Math.pow(1 - k, 1.15) : h.h * smooth(0, 1, 1 - k);
      if (h.crater) v = Math.min(v, h.h * 0.68 - (k < 0.2 ? (0.2 - k) * 12 : 0));
      y += (v + (h.crater ? 0 : (noise(x * 0.8, z * 0.8) - 0.5) * 1.6 * (1 - k))) * smooth(2.4, 5.5, d);
    }
    return y;
  };

  // Relief
  let geo = new THREE.PlaneGeometry(108, 96, 150, 134).rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, near = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); near[i] = pathDist(x, z); pos.setY(i, height(x, z, near[i])); }
  geo.setAttribute('near', new THREE.BufferAttribute(near, 1));
  geo = geo.toNonIndexed();
  const P = geo.attributes.position, D = geo.attributes.near, col = new Float32Array(P.count * 3);
  const sand = new THREE.Color(theme.sand), ground = new THREE.Color(theme.ground), high = new THREE.Color(theme.high), c = new THREE.Color();
  for (let i = 0; i < P.count; i += 3) {
    const y = (P.getY(i) + P.getY(i + 1) + P.getY(i + 2)) / 3, x = P.getX(i), z = P.getZ(i), d = (D.getX(i) + D.getX(i + 1) + D.getX(i + 2)) / 3;
    c.copy(ground).lerp(sand, Math.max(smooth(-0.15, -0.6, y), smooth(1.9, 1.2, d) * 0.85)).lerp(high, smooth(1.4, 3.6, y));
    c.multiplyScalar(0.93 + hash(x, z) * 0.12);
    for (let k = 0; k < 3; k++) col.set([c.r, c.g, c.b], (i + k) * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
  const land = new THREE.Mesh(geo, toon({ vertexColors: true, flatShading: true, roughness: 0.95 }));
  land.receiveShadow = true; land.castShadow = true; root.add(land);

  // Cases
  const rim = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.42, 1.54, 0.26, 6), toon({ color: '#fff8ea' }), nodes.length);
  rim.receiveShadow = true;
  const m4 = new THREE.Matrix4();
  nodes.forEach((n, i) => rim.setMatrixAt(i, m4.makeTranslation(n.x, 0.1, n.z)));
  root.add(rim);
  const face = new THREE.CircleGeometry(1.24, 6, Math.PI / 6).rotateX(-Math.PI / 2), vs = new Map();
  for (const [type, { color, glyph }] of Object.entries(SPACES)) {
    const list = nodes.filter((n) => n.type === type); if (!list.length) continue;
    const mat = toon({ map: badge(color, glyph, type === 'C'), roughness: 0.55 });
    if (type === 'V') { // une case VS devient bleue après usage : une dalle par case, avec son double bleu
      for (const n of list) { const pair = [mat, toon({ map: badge(SPACES.B.color, SPACES.B.glyph), roughness: 0.55 })].map((m) => { const t = new THREE.Mesh(face, m); t.position.set(n.x, 0.245, n.z); t.receiveShadow = true; root.add(t); return t; }); pair[1].visible = false; vs.set(n.id, pair); }
      continue;
    }
    const top = new THREE.InstancedMesh(face, mat, list.length); top.receiveShadow = true;
    list.forEach((n, k) => top.setMatrixAt(k, m4.makeTranslation(n.x, 0.245, n.z))); root.add(top);
  }
  // Lieux de passage, du côté le plus dégagé de leur case, avec une pancarte flottante
  const taken = [];
  for (const n of nodes) if (n.place) {
    let best = null;
    for (let a = 0; a < 6.28; a += 0.3) {
      const x = n.x + Math.cos(a) * 3, z = n.z + Math.sin(a) * 3, d = Math.min(pathDist(x, z), 3.2) - (Math.sin(a) > 0.5 ? 0.35 : 0);
      if (taken.every((t) => Math.hypot(t[0] - x, t[1] - z) > 2.6) && (!best || d > best[2])) best = [x, z, d];
    }
    if (!best) continue; taken.push(best);
    const m = solid(BUILDINGS[n.place]()), y = Math.max(-0.2, height(best[0], best[1])) - 0.05; m.position.set(best[0], y, best[1]); m.rotation.y = Math.atan2(n.x - best[0], n.z - best[1]); root.add(m);
    const { color, glyph } = PLACES[n.place], sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(128, 128, (g) => {
      g.fillStyle = '#fff'; g.beginPath(); g.arc(64, 64, 60, 0, 7); g.fill(); g.fillStyle = color; g.beginPath(); g.arc(64, 64, 50, 0, 7); g.fill();
      g.fillStyle = 'SFOT'.includes(n.place) ? '#1b2250' : '#ffd23f'; g.font = '72px "Lilita One", "Segoe UI Symbol", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(glyph, 64, 69);
    }) }));
    sign.scale.setScalar(1.15); sign.position.set(best[0], y + 3.7, best[1]); root.add(sign);
  }
  // Portes à clé, à l'entrée des chemins verrouillés
  for (const n of nodes) if (n.door) {
    const from = nodes.find((k) => !k.door && k.next.includes(n.id)); if (!from) continue;
    const door = solid([...[-1.25, 1.25].map((x) => tube(0.2, 0.24, 2.7, '#8d8aa3', { p: [x, 1.35, 0] })), box(3, 0.4, 0.45, '#8d8aa3', { p: [0, 2.8, 0] }), box(2.2, 2.4, 0.16, '#8a5a33', { p: [0, 1.25, 0] }), ...[0.6, 1.9].map((y) => box(2.24, 0.16, 0.22, '#3a3350', { p: [0, y, 0] })), ball(0.2, '#ffc62e', { p: [0, 1.25, 0.12] }), box(0.12, 0.3, 0.2, '#ffc62e', { p: [0, 1.05, 0.1] })]);
    door.position.set((n.x + from.x) / 2, 0, (n.z + from.z) / 2); door.rotation.y = Math.atan2(n.x - from.x, n.z - from.z); root.add(door);
  }
  // Arche de départ
  const s0 = nodes[0], arch = solid([
    ...[-2, 2].map((x) => part(new THREE.CylinderGeometry(0.16, 0.2, 3.6, 10), '#fff4de', { p: [x, 1.8, 0] })),
    part(new THREE.BoxGeometry(4.6, 0.75, 0.22), '#ff5a5f', { p: [0, 3.5, 0] }),
    ...[-1.6, -0.8, 0, 0.8, 1.6].map((x) => part(new THREE.OctahedronGeometry(0.2), '#ffd23f', { p: [x, 3.5, 0.12] })),
  ]);
  arch.position.set(s0.x, 0, s0.z - 2.3); root.add(arch);

  // Végétation et rochers
  const spots = [], rocks = [];
  for (let k = 0; k < 5000 && spots.length < 95; k++) {
    const x = (rand() - 0.5) * 86, z = (rand() - 0.5) * 74, d = pathDist(x, z);
    if (d < 2.7) continue;
    const y = height(x, z, d);
    if (y < -0.75 || y > 6) continue;
    if (spots.some((s) => Math.hypot(s[0] - x, s[2] - z) < 1.9)) continue;
    (rand() < 0.22 ? rocks : spots).push([x, y - 0.12, z, 0.65 + rand() * 0.55, rand() * 6.28]);
  }
  const scatter = (geom, list, mat) => {
    const im = new THREE.InstancedMesh(geom, mat, list.length), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    list.forEach(([x, y, z, s, a], i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(s, s, s))));
    im.castShadow = im.receiveShadow = true; root.add(im);
  };
  const glowing = theme.plant === 'crystal' || theme.plant === 'lantern';
  scatter(merge(PLANTS[theme.plant]()), spots, toon({ vertexColors: true, flatShading: true, emissive: glowing ? '#ff7a3d' : '#000', emissiveIntensity: glowing ? 0.22 : 0 }));
  scatter(merge([part(new THREE.DodecahedronGeometry(0.7), theme.high, { s: [1.2, 0.7, 1] }), part(new THREE.DodecahedronGeometry(0.4), theme.high, { p: [0.7, 0, 0.3] })]), rocks, toon({ vertexColors: true, flatShading: true }));

  const crater = map.hills.find((h) => h.crater);
  if (crater) {
    const lava = new THREE.Mesh(new THREE.CircleGeometry(crater.r * 0.27, 26).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff8a2b' }));
    lava.position.set(crater.x, crater.h * 0.58 - 3.4, crater.z); root.add(lava);
    const light = new THREE.PointLight('#ff7a2b', 160, 26); light.position.set(crater.x, crater.h * 0.8, crater.z); root.add(light);
  }
  // Barrage de bouées à l'entrée du chemin submergé
  let gate = null;
  if (map.tide) {
    const n = nodes.find((k) => k.path === map.tide), from = nodes.find((k) => k.next.includes(n.id));
    gate = solid([-1.8, -0.9, 0, 0.9, 1.8].flatMap((x, i) => [part(new THREE.SphereGeometry(0.42, 14, 10), i % 2 ? '#fff4de' : '#ff5a5f', { p: [x, 0.5, 0] }), part(new THREE.ConeGeometry(0.16, 0.5, 8), '#1b2250', { p: [x, 1.05, 0] })]));
    gate.position.set((n.x + from.x) / 2, 0, (n.z + from.z) / 2); gate.rotation.y = Math.atan2(n.x - from.x, n.z - from.z); gate.visible = false; root.add(gate);
  }
  return { map, nodes, root, theme, crater, gate, vs };
}

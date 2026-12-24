// Décors du premier lot de mini-jeux ajoutés. Chaque fonction reçoit root et renvoie update(extra, dt, people).
// update.label(pid, extra, mine) : petite information de jeu au-dessus du personnage (jamais de pseudo).
import * as THREE from 'three';
import { ITEMS, TEAM_COLORS } from '/shared/content.js';
import { part, solid, toon, merge, canvasTexture } from './geo.js';

const box = (x, y, z, c, o) => part(new THREE.BoxGeometry(x, y, z), c, o), ball = (r, c, o) => part(new THREE.SphereGeometry(r, 16, 12), c, o);
const tube = (a, b, h, c, o) => part(new THREE.CylinderGeometry(a, b, h, 16), c, o), cone = (r, h, c, o) => part(new THREE.ConeGeometry(r, h, 12), c, o);
const plain = (color, o = {}) => new THREE.MeshBasicMaterial({ color, ...o });
const sprite = (w, h, draw, scale) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTexture(w, h, draw), transparent: true })); s.scale.set(scale * w / h, scale, 1); return s; };
const write = (c, text, x, y, size, color = '#fff') => { c.fillStyle = color; c.font = `${size}px "Lilita One", "Segoe UI Symbol", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, y); };
// Objets mobiles suivis par identifiant : crée, déplace en douceur, retire.
function flock(root, make) {
  const live = new Map();
  return (list, dt, place) => {
    const seen = new Set();
    for (const it of list) {
      seen.add(it[0]); let o = live.get(it[0]); const fresh = !o;
      if (fresh) { o = make(it); live.set(it[0], o); root.add(o); }
      place(o, it, fresh ? 1 : Math.min(1, dt * 16));
    }
    for (const [id, o] of live) if (!seen.has(id)) { root.remove(o); live.delete(id); }
  };
}

export const lot1 = (disc) => ({
  foudre(root) {
    root.add(disc(9.8, '#7c8fb8', '#3b4468'));
    const cloud = solid([[-2.6, 0, 1.7], [0, 0.5, 2.3], [2.7, 0, 1.8], [-1.2, -0.5, 1.6], [1.4, -0.5, 1.6]].map(([x, y, r]) => ball(r, '#4a5273', { p: [x, y, 0], s: [1.2, 0.75, 0.9] }))); cloud.position.set(0, 4.7, -6); root.add(cloud);
    const shape = new THREE.Shape([[0.5, 2.6], [-1.1, 0.1], [-0.1, 0.1], [-0.6, -2.4], [1.2, 0.7], [0.2, 0.7], [1.2, 2.6]].map(([x, y]) => new THREE.Vector2(x, y)));
    const bolt = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.35, bevelEnabled: false }), plain('#ffe14d')); bolt.position.set(0, 2, -4.6); bolt.scale.setScalar(1.15);
    // Leurre : une lune rose, ronde pour ne pas dépendre de la seule couleur
    const moon = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), plain('#ff8fc4')); moon.position.set(0, 2.3, -4.6);
    const light = new THREE.PointLight('#fff2a8', 0, 40); light.position.set(0, 6, 0); root.add(bolt, moon, light);
    const update = (x, dt) => { bolt.visible = x.s === 2; moon.visible = x.s === 1; light.intensity += ((x.s === 2 ? 500 : 0) - light.intensity) * Math.min(1, dt * 14); cloud.position.x = Math.sin(performance.now() / 900) * 0.25; };
    update.label = (pid, x) => { const m = x.m.find((v) => v[0] === pid); return x.f.includes(pid) ? 'trop tôt' : m ? `${m[1]} ms` : ''; };
    return update;
  },

  carillon(root) {
    root.add(disc(9.8, '#e6b98a', '#8a5a3f'));
    root.add(solid([...[-4.4, 4.4].map((x) => tube(0.2, 0.26, 6.4, '#7c5230', { p: [x, 3.2, -4] })), box(9.6, 0.4, 0.5, '#7c5230', { p: [0, 6.3, -4] })]));
    const look = [['#2f8fff', '↑', 0, 4.5], ['#35c46a', '→', 2.7, 2.9], ['#ff5a5f', '↓', 0, 1.3], ['#ffc62e', '←', -2.7, 2.9]];
    const bells = look.map(([c, g, x, y]) => {
      const o = new THREE.Group(), mat = toon({ color: c, emissive: c, emissiveIntensity: 0, roughness: 0.35 });
      const pts = [[0, 0.85], [0.35, 0.8], [0.55, 0.4], [0.65, -0.3], [1, -0.7], [0.94, -0.78], [0, -0.7]].map(([a, b]) => new THREE.Vector2(a, b));
      const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 28), mat); bell.castShadow = true; mat.side = THREE.DoubleSide;
      const sign = sprite(96, 96, (k) => write(k, g, 48, 52, 76), 1.05); sign.position.set(0, 0, 1.05); o.add(bell, sign, solid([ball(0.18, '#7c5230', { p: [0, -0.85, 0] })])); o.position.set(x, y, -4); root.add(o); return { o, mat };
    });
    const update = (x, dt) => bells.forEach(({ o, mat }, i) => { const on = x.b === i, s = o.scale.x + ((on ? 1.32 : 1) - o.scale.x) * Math.min(1, dt * 18); o.scale.setScalar(s); mat.emissiveIntensity = on ? 1 : 0.06; o.rotation.z = on ? Math.sin(performance.now() / 45) * 0.16 : o.rotation.z * 0.9; });
    update.label = (pid, x) => { const k = x.k.find((v) => v[0] === pid); return !k ? '' : x.s === 0 ? '' : `${k[2] < 0 ? '' : look[k[2]][1] + ' '}${k[1]}/${x.l}`; };
    return update;
  },

  crabes(root) {
    root.add(solid([box(18, 1, 18, '#f0d596', { p: [0, -0.5, 0] }), box(21, 1, 21, '#4bb7c9', { p: [0, -0.62, 0] })]));
    const coin = new THREE.CylinderGeometry(0.36, 0.36, 0.1, 22).rotateX(Math.PI / 2), gold = toon({ color: '#ffcb35', emissive: '#c67a00', emissiveIntensity: 0.35, roughness: 0.3 });
    const gem = new THREE.OctahedronGeometry(0.46), blue = toon({ color: '#6fe6ff', emissive: '#1f8fff', emissiveIntensity: 0.4, flatShading: true });
    const crab = merge([ball(0.55, '#e8492f', { p: [0, 0.42, 0], s: [1.25, 0.65, 0.95] }), ...[-1, 1].flatMap((s) => [ball(0.24, '#ff6b4d', { p: [s * 0.8, 0.6, 0.35] }), tube(0.04, 0.04, 0.4, '#e8492f', { p: [s * 0.2, 0.85, 0.2] }), ball(0.11, '#fff', { p: [s * 0.2, 1.05, 0.22] }), ball(0.06, '#1b1b2a', { p: [s * 0.2, 1.06, 0.31] }), ...[-0.3, 0, 0.3].map((z) => box(0.5, 0.08, 0.09, '#c23a24', { p: [s * 0.75, 0.16, z], r: [0, 0, -s * 0.5] }))])]);
    const red = toon({ vertexColors: true, roughness: 0.5 });
    const coins = flock(root, ([, k]) => { const m = new THREE.Mesh(k ? gem : coin, k ? blue : gold); m.castShadow = true; return m; }), crabs = flock(root, () => { const m = new THREE.Mesh(crab, red); m.castShadow = true; return m; });
    return (x, dt) => {
      coins(x.o, dt, (o, [, , px, pz]) => { o.position.set(px, 0.55, pz); o.rotation.y += dt * 3; });
      crabs(x.c, dt, (o, [, px, pz, dir], k) => { o.position.x += (px - o.position.x) * k; o.position.z += (pz - o.position.z) * k; o.position.y = Math.abs(Math.sin(performance.now() / 70 + px)) * 0.08; o.rotation.y = dir ? Math.PI / 2 : 0; });
    };
  },

  mouettes(root) {
    root.add(disc(9.8, '#ecd7a0', '#9c7a4d'));
    root.add(solid([box(14, 0.5, 0.5, '#8a5a33', { p: [0, 0.6, 2.6] }), ...[-6.5, 0, 6.5].map((x) => box(0.4, 1.1, 0.4, '#6e4526', { p: [x, 0.4, 2.6] }))]));
    const body = merge([ball(0.42, '#ffffff', { s: [1.7, 0.85, 0.85] }), ball(0.27, '#ffffff', { p: [0.72, 0.24, 0] }), cone(0.1, 0.4, '#ff9f2e', { p: [1.08, 0.22, 0], r: [0, 0, -1.57] }), ball(0.05, '#1b1b2a', { p: [0.84, 0.33, 0.21] }), ball(0.05, '#1b1b2a', { p: [0.84, 0.33, -0.21] })]);
    const wing = merge([box(0.55, 0.07, 1.25, '#dfe6f2', { p: [0, 0, 0.62] }), box(0.4, 0.07, 0.4, '#3a4258', { p: [0, 0, 1.4] })]), mat = toon({ vertexColors: true });
    const kite = merge([part(new THREE.OctahedronGeometry(0.85), '#ff5a8a', { s: [0.85, 1.15, 0.14] }), box(0.08, 1.9, 0.18, '#fff4de'), ...[0, 1, 2].map((i) => box(0.36, 0.14, 0.06, i % 2 ? '#ffc62e' : '#2f8fff', { p: [Math.sin(i * 2) * 0.12, -1.25 - i * 0.4, 0], r: [0, 0, 0.4] }))]);
    const birds = flock(root, ([, k]) => {
      const g = new THREE.Group(); if (k) { g.add(new THREE.Mesh(kite, mat)); return g; }
      g.add(new THREE.Mesh(body, mat)); g.wings = [1, -1].map((s) => { const w = new THREE.Mesh(wing, mat), h = new THREE.Group(); w.rotation.y = s < 0 ? Math.PI : 0; h.add(w); g.add(h); return [h, s]; }); return g;
    });
    const update = (x, dt) => birds(x.b, dt, (o, [id, k, px, py, pz, s], f) => {
      o.position.lerp(new THREE.Vector3(px, py, pz), f); if (k) o.rotation.z = Math.sin(performance.now() / 300 + id) * 0.25; else { o.rotation.y = s > 0 ? 0 : Math.PI; for (const [h, side] of o.wings) h.rotation.x = -side * Math.sin(performance.now() / 95 + id) * 0.6; }
    });
    update.label = (pid, x, mine) => { const g = x.g.find((v) => v[0] === pid); return !g || !x.s ? '' : x.s === 2 || mine.has(pid) ? `${x.s === 1 && !g[2] ? '◄ ' : ''}${g[1]}${x.s === 1 ? (g[2] ? ' ✓' : ' ►') : ''}` : g[2] ? '✓' : ''; };
    return update;
  },

  canonnier(root) {
    root.add(solid([box(16.6, 1, 12.6, '#5fbf86', { p: [0, -0.5, 1.8] }), box(16.6, 0.8, 3, '#b98a5c', { p: [0, -0.45, -8.2] }), ...[-7.6, -8.8].map((z) => box(16, 0.14, 0.16, '#6b5a7a', { p: [0, 0.05, z] })),
      ...[-8.1, 8.1].map((x) => box(0.4, 1, 12.6, '#3f8f66', { p: [x, 0.1, 1.8] }))]));
    const gun = solid([tube(0.62, 0.72, 1.7, '#3a3350', { p: [0, 0.95, 0.5], r: [1.45, 0, 0] }), tube(0.75, 0.75, 0.24, '#ffb81c', { p: [0, 1.05, 1.3], r: [1.45, 0, 0] }), box(1.5, 0.45, 1.3, '#8a5a33', { p: [0, 0.35, 0] }), ...[-0.85, 0.85].map((x) => tube(0.42, 0.42, 0.2, '#6e4526', { p: [x, 0.42, 0], r: [0, 0, 1.57] }))]);
    gun.position.set(0, 0, -7.4); root.add(gun);
    const nut = merge([ball(0.72, '#7a4b2a'), ...[-0.2, 0.2, 0].map((x, i) => ball(0.1, '#2e1a0e', { p: [x, i === 2 ? -0.05 : 0.2, 0.68] }))]), mat = toon({ vertexColors: true });
    const nuts = flock(root, ([, x, z]) => { const m = new THREE.Mesh(nut, mat); m.castShadow = true; m.position.set(x, 0.75, z); return m; });
    return (x, dt) => { gun.position.x += (x.s - gun.position.x) * Math.min(1, dt * 16); nuts(x.b, dt, (o, [, px, pz], k) => { o.position.x = px; o.position.z += (pz - o.position.z) * k; o.rotation.x += dt * 9; }); };
  },

  veilleur(root) {
    root.add(solid([box(18, 1, 18.4, '#5c6fa8', { p: [0, -0.5, 0] }), ...[0, 1, 2, 3, 4].map((i) => box(18, 0.02, 1.6, '#6a7dba', { p: [0, 0.01, 6 - i * 3] })), box(18, 0.03, 0.35, '#ffc62e', { p: [0, 0.03, -5.6] }), box(18, 0.03, 0.25, '#fff4de', { p: [0, 0.03, 7.2] }), tube(1.1, 1.3, 0.5, '#fff4de', { p: [0, 0.1, -8.6] })]));
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.6, 20, 14), plain('#35c46a')); orb.position.set(-2.6, 2.3, -8.7); root.add(orb, solid([-2.6, 2.6].map((x) => tube(0.1, 0.1, 2, '#2a2440', { p: [x, 0.9, -8.7] }))));
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(18, 15).rotateX(-Math.PI / 2), plain('#ff4d4d', { transparent: true, opacity: 0.3, depthWrite: false })); beam.position.set(0, 0.06, 0.6); root.add(beam);
    // La forme change aussi : œil fermé, mi-clos, ouvert
    const eyes = ['—', '◐', '◉'].map((g, i) => { const s = sprite(128, 128, (c) => { c.fillStyle = ['#17a673', '#ff9f2e', '#d8344a'][i]; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); write(c, g, 64, 66, 84); }, 1.7); s.position.set(2.6, 2.5, -8.7); root.add(s); return s; });
    return (x) => { orb.material.color.set(['#35c46a', '#ff9f2e', '#ff3b3b'][x.k]); beam.visible = x.k === 2; eyes.forEach((s, i) => { s.visible = i === x.k; }); orb.scale.setScalar(x.k === 1 ? 1 + Math.sin(performance.now() / 40) * 0.2 : 1); };
  },

  rameurs(root) {
    root.add(solid([box(32, 1, 13, '#2fa3bd', { p: [0, -0.62, 0] }), ...[-6.4, 6.4].map((z) => box(32, 0.5, 0.5, '#fff4de', { p: [0, -0.1, z] })), ...Array.from({ length: 10 }, (_, i) => ball(0.24, i % 2 ? '#fff4de' : '#ff5a5f', { p: [-13.5 + i * 3, 0, 0.0] })), ...[-6, -0.8, 0.8, 6].map((z) => tube(0.12, 0.12, 2.6, '#fff4de', { p: [13.6, 1.2, z] })), box(0.2, 0.6, 12.6, '#ffc62e', { p: [13.6, 2.5, 0] })]));
    const boats = TEAM_COLORS.map((c, t) => { const m = solid([box(6.4, 0.4, 1.4, c, { p: [0, 0.02, 0] }), cone(0.7, 1.3, c, { p: [3.75, 0.02, 0], r: [0, 0, -1.57], s: [1, 1, 0.99] }), box(6.2, 0.1, 1, '#8a5a33', { p: [0, 0.2, 0] })]); m.position.set(-12, 0, t ? 3.4 : -3.4); root.add(m); return m; });
    const mark = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.09, 8, 40), plain('#ffffff')), hoop = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.12, 8, 40), plain('#ffc62e')), drum = solid([tube(0.72, 0.6, 0.55, '#e8542f', { r: [1.57, 0, 0] }), tube(0.66, 0.66, 0.1, '#fff4de', { p: [0, 0, 0.3], r: [1.57, 0, 0] })]);
    for (const m of [mark, hoop, drum]) { m.position.set(0, 4.6, -5); m.rotation.x = -0.45; root.add(m); }
    let seen = null, f = 0, rate = 1, since = 0;
    const update = (x, dt) => {
      since += dt; if (x !== seen) { if (seen) { const d = (x.f - seen.f + 1) % 1; if (since > 0.02 && d < 0.6) rate += (d / since - rate) * 0.15; } seen = x; f = x.f; since = 0; } else f = (f + rate * dt) % 1;
      hoop.scale.setScalar(1 + (1 - f) * 1.6); hoop.material.color.set(f > 0.85 || f < 0.12 ? '#7dff9b' : '#ffc62e'); drum.scale.setScalar(1 + Math.max(0, 0.16 - f) * 1.8);
      boats.forEach((b, t) => { b.position.x += (x.b[t] - b.position.x) * Math.min(1, dt * 17); b.position.y = Math.sin(performance.now() / 400 + t) * 0.05; });
    };
    update.label = (pid, x) => { const q = x.q.find((v) => v[0] === pid)?.[1]; return !q ? '' : q === 1 ? 'parfait' : q > 0 ? 'bien' : 'raté'; };
    update.stagger = true; // rameurs serrés : une étiquette sur deux plus haut
    return update;
  },

  ballon(root) {
    root.add(solid([box(24.4, 1, 14.6, '#58b368', { p: [0, -0.5, 0] }), ...[-6, -2, 2, 6].map((x) => box(2, 0.02, 13.6, '#66c276', { p: [x, 0.01, 0] })), box(0.16, 0.03, 13.6, '#fff', { p: [0, 0.02, 0] }), part(new THREE.TorusGeometry(2, 0.07, 6, 40), '#fff', { r: [1.57, 0, 0], p: [0, 0.02, 0] }),
      ...[-6.95, 6.95].map((z) => box(20.4, 0.7, 0.3, '#fff4de', { p: [0, 0.2, z] })), ...[-1, 1].flatMap((s) => [-5.25, 5.25].map((z) => box(0.3, 0.7, 3.6, '#fff4de', { p: [s * 10.15, 0.2, z] }))),
      ...[0, 1].flatMap((t) => { const x = t ? 10.2 : -10.2, c = TEAM_COLORS[t]; return [...[-3.4, 3.4].map((z) => tube(0.17, 0.17, 3, c, { p: [x, 1.5, z] })), box(0.34, 0.34, 7.1, c, { p: [x, 3, 0] }), box(1.9, 0.04, 6.8, c, { p: [x + (t ? 1 : -1), 0.03, 0] })]; })]));
    const mat = toon({ roughness: 0.4, map: canvasTexture(256, 128, (c) => ['#ff5a5f', '#fff4de', '#2f8fff', '#fff4de', '#ffc62e', '#fff4de'].forEach((k, i) => { c.fillStyle = k; c.fillRect(i * 43, 0, 44, 128); })) });
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 22), mat); b.castShadow = true; b.position.y = 1.25; root.add(b); const axis = new THREE.Vector3(), turn = new THREE.Quaternion();
    return (x, dt) => {
      const k = Math.hypot(x.b[0] - b.position.x, x.b[1] - b.position.z) > 5 ? 1 : Math.min(1, dt * 16), dx = (x.b[0] - b.position.x) * k, dz = (x.b[1] - b.position.z) * k, d = Math.hypot(dx, dz);
      b.position.x += dx; b.position.z += dz; if (d > 0.0001 && d < 2) b.quaternion.premultiply(turn.setFromAxisAngle(axis.set(dz / d, 0, -dx / d), d / 1.25));
    };
  },

  haies(root) {
    let built = false; const xs = [-10.5, -5.25, 0, 5.25, 10.5];
    return (x) => {
      if (built) return; built = true; const n = x.l.length, wide = n * 1.8 + 0.6;
      root.add(solid([box(34, 1, wide + 2, '#7ccf6a', { p: [0, -0.56, 0] }), box(32, 1, wide, '#c96f4a', { p: [0, -0.5, 0] }), ...Array.from({ length: n + 1 }, (_, i) => box(32, 0.02, 0.08, '#fff4de', { p: [0, 0.01, (i - n / 2) * 1.8] })),
        ...[-14, 14].map((k) => box(0.3, 0.03, wide, '#ffc62e', { p: [k, 0.02, 0] })), ...[-1, 1].map((s) => tube(0.12, 0.12, 3.4, '#fff4de', { p: [14, 1.7, s * wide / 2] })), box(0.2, 0.8, wide, '#ff5a5f', { p: [14, 3.4, 0] }),
        ...xs.flatMap((k) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * 1.8).flatMap((z) => [box(0.14, 0.14, 1.4, '#fff', { p: [k, 0.42, z] }), box(0.12, 0.12, 1.4, '#2f8fff', { p: [k, 0.24, z] }), ...[-0.62, 0.62].map((s) => box(0.12, 0.45, 0.1, '#1b2250', { p: [k, 0.22, z + s] }))]))]));
    };
  },

  pince(root) {
    root.add(solid([box(21, 1, 11, '#f0d596', { p: [0, -0.5, 1.5] }), ...[-9.6, 9.6].map((x) => tube(0.18, 0.22, 7.4, '#7c5230', { p: [x, 3.7, 0] })), box(19.6, 0.3, 0.4, '#7c5230', { p: [0, 7.3, 0] })]));
    const chest = () => solid([box(1.9, 0.9, 1.3, '#a8693a', { p: [0, 0.45, 0] }), tube(0.65, 0.65, 1.9, '#8a5230', { p: [0, 0.9, 0], r: [0, 0, 1.57] }), ...[-0.65, 0.65].map((x) => box(0.16, 1.5, 1.4, '#ffc62e', { p: [x, 0.75, 0] })), box(0.35, 0.4, 0.14, '#fff2a8', { p: [0, 0.85, 0.68] })]);
    const claw = new THREE.Group(); claw.add(solid([box(0.7, 0.35, 0.7, '#5b6088', { p: [0, 0.5, 0] }), ...[0, 1, 2].map((i) => box(0.14, 0.95, 0.2, '#8d86a8', { p: [Math.sin(i * 2.09) * 0.42, 0, Math.cos(i * 2.09) * 0.42], r: [Math.cos(i * 2.09) * 0.35, 0, -Math.sin(i * 2.09) * 0.35] }))]));
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), toon({ color: '#2a2440' })), shade = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24).rotateX(-Math.PI / 2), plain('#1b2250', { transparent: true, opacity: 0.35, depthWrite: false })); root.add(claw, rope, shade);
    let signs = null, y = 0;
    return (x, dt) => {
      signs ??= x.i.map((k, i) => {
        const px = (i - (x.i.length - 1) / 2) * 2.9, c = chest(), it = ITEMS[k], s = sprite(256, 150, (g) => { g.fillStyle = it ? '#fff6e2' : '#2b2140'; g.beginPath(); g.roundRect(4, 4, 248, 142, 26); g.fill(); write(g, it?.icon ?? 'ϟ', 128, 52, 66, it ? '#1b2250' : '#ffd23f'); write(g, it?.name ?? 'Petit Tonnerre', 128, 116, 31, it ? '#1b2250' : '#ffd23f'); }, 1.45);
        c.position.set(px, 0, 0); s.position.set(px, 2.5, 0.4); root.add(c, s); return s;
      });
      claw.position.x += (x.h - claw.position.x) * Math.min(1, dt * 20); y += (x.y - y) * Math.min(1, dt * 16); claw.position.y = 5.6 - y * 4; claw.position.z = 0.1;
      rope.scale.y = 7.3 - claw.position.y; rope.position.set(claw.position.x, (7.3 + claw.position.y) / 2 + 0.3, 0.1); shade.position.set(claw.position.x, 0.04, 1.3);
      if (x.g !== null && x.g >= 0) signs[x.g].position.set(claw.position.x, claw.position.y - 1.1, 0.5);
    };
  },
});
export const LOT1_CAM = { foudre: [0, 9.5, 19], carillon: [0, 10.5, 23], crabes: [0, 17, 14.5], mouettes: [0, 8.5, 20], canonnier: [0, 15.5, 16], veilleur: [0, 16, 19], rameurs: [0, 17, 24.5], ballon: [0, 18.5, 17], haies: [0, 13.5, 22.5], pince: [0, 9.5, 20.5] };

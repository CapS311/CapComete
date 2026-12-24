// Constructions originales de Brumebourg. Chaque pièce est posée au sol, façade tournée vers +z.
import * as THREE from 'three';
import { G, crooked, mix } from './kit.js';

export const PAL = { stone: '#9591ad', dark: '#5d5a78', wall: '#d8c3b2', mauve: '#b39cc0', wood: '#7d5440', beam: '#54392f', slate: '#4a7391', plum: '#7c5699', rust: '#b75a43', moss: '#5f8268', iron: '#34324a', brass: '#d9a24a', amber: '#ffb347', teal: '#5ff0d0', bone: '#e8dcc6' };
const { box, round, cyl, cone, ball, torus, lathe, prism, tube } = G;
const PI = Math.PI;

// Halo lumineux et, si demandé, tache de lumière au sol.
export function halo(k, p, size, color = PAL.amber, pool = 0) {
  const at = new THREE.Vector3(...p).applyMatrix4(k.m); (k.halos ??= []).push([at, size, color]); if (pool) (k.pools ??= []).push([at, pool, color]);
}
export function lantern(k, p, s = 1, color = PAL.amber) {
  k.at(p, 0, s, () => { k.add('glow', cyl(0.13, 0.1, 0.26, 6), color); k.add('metal', cone(0.2, 0.18, 6), PAL.iron, { p: [0, 0.22, 0] }); k.add('metal', cyl(0.15, 0.15, 0.05, 6), PAL.iron, { p: [0, -0.15, 0] }); for (let i = 0; i < 3; i++) k.add('metal', box(0.025, 0.28, 0.025), PAL.iron, { p: [Math.sin(i * 2.09) * 0.14, 0, Math.cos(i * 2.09) * 0.14] }); });
  halo(k, p, 2.2 * s, color);
}
function windowAt(k, p, ry, w, h, { arch = false, frame = PAL.beam, sill = true, color = PAL.amber, bars = 1, shut = null } = {}) {
  k.at(p, ry, 1, () => {
    const top = arch ? w / 2 : 0;
    k.add('glow', box(w, h, 0.06), color, { jit: 0.12 }); if (arch) k.add('glow', cyl(w / 2, w / 2, 0.06, 18), color, { p: [0, h / 2, 0], r: [PI / 2, 0, 0] });
    for (const x of [-1, 1]) k.add('wood', round(0.13, h + 0.1, 0.18, 0.03), frame, { p: [x * (w / 2 + 0.03), 0, 0.05] });
    if (arch) k.add('plain', torus(w / 2 + 0.03, 0.08, 14, PI), frame, { p: [0, h / 2, 0.05] }); else k.add('wood', round(w + 0.34, 0.15, 0.22, 0.03), frame, { p: [0, h / 2 + 0.05, 0.05] });
    if (sill) k.add('stone', round(w + 0.4, 0.15, 0.34, 0.04), PAL.stone, { p: [0, -h / 2 - 0.05, 0.1] });
    for (let i = 1; i <= bars; i++) k.add('plain', box(0.05, h + top * 0.9, 0.1), frame, { p: [-w / 2 + (w * i) / (bars + 1), top * 0.42, 0.02] });
    for (let i = 1, n = Math.max(1, Math.round(h / 0.6)); i < n + 1; i++) k.add('plain', box(w, 0.05, 0.1), frame, { p: [0, -h / 2 + (h * i) / (n + (arch ? 0 : 1)), 0.02] });
    if (shut) for (const x of [-1, 1]) k.add('wood', box(w * 0.48, h, 0.07), shut, { p: [x * (w * 0.76 + 0.08), 0, 0.05], r: [0, x * -0.16, (k.rand() - 0.5) * 0.06], uv: 1.4 });
    halo(k, [0, top / 2, 0.35], Math.max(w, h) * 2.1, color);
  });
}
function gable(k, w, d, h, y, color, { over = 0.55, front = 0.5, board = PAL.beam, cap = PAL.dark } = {}) {
  const out = [], inn = [], N = 6, W = w / 2 + over; for (let i = 0; i <= N; i++) { const t = i / N, x = W * (1 - t), yy = (h + 0.35) * Math.pow(t, 1.18) - 0.35; out.push([x, yy]); inn.push([x - (i < N ? 0.02 : 0), yy - 0.26]); }
  const ring = (a) => [...a.map(([x, v]) => [-x, v]), ...a.slice(0, -1).reverse()], shape = [...ring(out), ...ring(inn).reverse()];
  k.add('roof', prism(shape, d + front * 2), color, { p: [0, y, 0], uv: 2.6, jit: 0.08 });
  for (const z of [-1, 1]) for (const x of [-1, 1]) for (let i = 0; i < N; i++) {
    const [ax, ay] = out[i], [bx, by] = out[i + 1], L = Math.hypot(bx - ax, by - ay) + 0.05; k.add('wood', box(L, 0.24, 0.1), board, { p: [x * (ax + bx) / 2, y + (ay + by) / 2 - 0.1, z * (d / 2 + front + 0.02)], r: [0, 0, Math.atan2(by - ay, (bx - ax) * x) + (x < 0 ? 0 : 0)], uv: 1.5 });
  }
  for (let i = 0, n = Math.ceil((d + front * 2) / 0.55); i < n; i++) k.add('plain', cyl(0.15, 0.19, 0.6, 7), cap, { p: [0, y + h + 0.02, -d / 2 - front + 0.28 + i * 0.55], r: [PI / 2, 0, 0], jit: 0.15 });
}
const chimney = (k, x, y, z, h = 1.8) => { k.add('stone', box(0.8, h, 0.8), PAL.stone, { p: [x, y + h / 2, z], uv: 2, brick: true }); k.add('stone', round(1.05, 0.22, 1.05, 0.05), PAL.dark, { p: [x, y + h, z] }); for (const d of [-0.18, 0.18]) k.add('plain', cyl(0.12, 0.15, 0.36, 8), PAL.rust, { p: [x + d, y + h + 0.26, z] }); (k.smoke ??= []).push(new THREE.Vector3(x, y + h + 0.5, z).applyMatrix4(k.m)); };
const door = (k, p, w = 1.1, h = 1.9, color = '#8a4f3a') => k.at(p, 0, 1, () => {
  k.add('wood', box(w, h, 0.12), color, { p: [0, h / 2, 0], uv: 1.2 }); k.add('wood', cyl(w / 2, w / 2, 0.12, 18), color, { p: [0, h, 0], r: [PI / 2, 0, 0], uv: 1.2 });
  for (const x of [-1, 1]) for (let i = 0; i < 4; i++) k.add('stone', round(0.26, h / 4 + 0.02, 0.3, 0.05), PAL.stone, { p: [x * (w / 2 + 0.12), h / 8 + (i * h) / 4, 0.03], jit: 0.14 });
  for (let i = 0; i < 7; i++) { const a = (i / 6) * PI; k.add('stone', round(0.3, 0.3, 0.32, 0.06), PAL.stone, { p: [Math.cos(a) * (w / 2 + 0.12), h + Math.sin(a) * (w / 2 + 0.12), 0.03], r: [0, 0, a], jit: 0.14 }); }
  for (const y of [0.45, 1.5]) k.add('metal', box(w * 0.82, 0.08, 0.05), PAL.iron, { p: [-w * 0.07, y, 0.08] }); k.add('metal', ball(0.07), PAL.brass, { p: [w * 0.32, h * 0.5, 0.1] });
});

export function cottage(k, { w = 5, d = 4.4, h = 2.7, peak = 3, roof = PAL.rust, wall = PAL.wall, stack = 1, shut = PAL.slate } = {}) {
  k.add('stone', box(w + 0.35, 0.7, d + 0.35), PAL.stone, { p: [0, 0.3, 0], ao: [0, 0.7, 0.5] });
  k.add('plaster', box(w, h, d), wall, { p: [0, h / 2 + 0.3, 0], ao: [0.4, 2.1, 0.66] });
  for (const z of [-1, 1]) k.add('plaster', prism([[-w / 2, 0], [w / 2, 0], [0, peak]], 0.2), wall, { p: [0, h + 0.3, z * (d / 2 - 0.1)] });
  const top = h + 0.3, F = d / 2 + 0.03, beam = (L, p, a = 0, t = 0.22) => k.add('wood', round(L, t, 0.16, 0.03), PAL.beam, { p, r: [0, 0, a], uv: 1.4 });
  for (const z of [-1, 1]) { beam(w + 0.2, [0, top, z * F]); beam(w + 0.2, [0, 0.75, z * F]); for (const x of [-1, 1]) { beam(h, [x * (w / 2 - 0.08), top - h / 2, z * F], PI / 2); beam(1.5, [x * (w / 2 - 0.62), top - 0.62, z * F], x * -0.9, 0.16); } beam(peak * 0.94, [0, top + peak * 0.44, z * F], PI / 2, 0.18); }
  for (const x of [-1, 1]) k.at([x * (w / 2 + 0.03), 0, 0], PI / 2, 1, () => { beam(d + 0.1, [0, top, 0]); beam(d, [0, 0.75, 0]); for (const u of [-1, 0, 1]) beam(h, [u * (d / 2 - 0.08), top - h / 2, 0], PI / 2, 0.18); });
  gable(k, w, d, peak, top, roof);
  door(k, [-w * 0.2, 0.28, d / 2 + 0.06]); k.add('stone', round(1.7, 0.3, 0.9), PAL.stone, { p: [-w * 0.2, 0.1, d / 2 + 0.5] });
  windowAt(k, [w * 0.25, 1.75, d / 2 + 0.05], 0, 0.95, 0.95, { shut }); windowAt(k, [0.02, top + 1.05, d / 2 + 0.08], 0, 0.7, 0.8, { arch: true });
  for (const x of [-1, 1]) windowAt(k, [x * (w / 2 + 0.05), 1.75, d * 0.23], x * PI / 2, 0.8, 0.9);
  if (stack) chimney(k, w * 0.27 * stack, top + peak * 0.25, -d * 0.2, 2.5);
  k.add('metal', box(0.05, 0.05, 0.5), PAL.iron, { p: [-w * 0.2 + 1, 2.45, d / 2 + 0.25] }); lantern(k, [-w * 0.2 + 1, 2.15, d / 2 + 0.46], 1); k.pools.push([new THREE.Vector3(-w * 0.2 + 0.6, 0.12, d / 2 + 1.4).applyMatrix4(k.m), 3.2, PAL.amber]);
}
Object.assign(cottage, { warp: () => crooked(0.03, 0.05, 6) });

export function manor(k) {
  const W = 14, D = 6.4, H = 6.6, sq = Math.SQRT1_2;
  const hip = (w, d, h, y, color, pts) => k.add('roof', lathe(pts.map(([r, v]) => [r, v * h]), 4), color, { p: [0, y, 0], r: [0, 0, 0], s: [1, 1, 1], uv: 2.6, flat: true, ...{} });
  k.add('stone', box(W + 0.6, 1.1, D + 0.6), PAL.dark, { p: [0, 0.45, 0], ao: [0, 1, 0.6] }); k.add('plaster', box(W, H, D), PAL.mauve, { p: [0, H / 2 + 0.6, 0], ao: [0.8, 3.4, 0.62] });
  for (const y of [3.95, H + 0.6]) k.add('stone', round(W + 0.4, 0.32, D + 0.4, 0.06), PAL.stone, { p: [0, y, 0] });
  for (const x of [-1, 1]) for (let i = 0; i < 9; i++) k.add('stone', round(i % 2 ? 0.95 : 0.62, 0.64, 0.4, 0.06), PAL.stone, { p: [x * (W / 2 - (i % 2 ? 0.42 : 0.25)), 1.35 + i * 0.68, D / 2 + 0.02], jit: 0.14 });
  // Toit à quatre pans, évasé, avec faîtage en fer
  { const g = lathe([[1.0, -0.12], [0.86, 0.06], [0.7, 0.3], [0.57, 0.62], [0.48, 1], [0.001, 1.01]], 4); g.rotateY(PI / 4); g.scale((W / 2 + 0.8) / sq, 3.9, (D / 2 + 0.8) / sq); k.add('roof', g, PAL.slate, { p: [0, H + 0.75, 0], uv: 2.6, flat: true }); }
  for (let i = -7; i <= 7; i++) { k.add('metal', cone(0.07, i % 7 ? 0.5 : 1, 5), PAL.iron, { p: [i * 0.47, H + 4.9 + (i % 7 ? 0 : 0.2), 1.6] }); } k.add('metal', box(6.8, 0.07, 0.07), PAL.iron, { p: [0, H + 4.72, 1.6] });
  for (const x of [-4.9, -2.4, 2.4]) { windowAt(k, [x, 2.45, D / 2 + 0.04], 0, 1, 1.5, { arch: true, frame: PAL.stone }); windowAt(k, [x, 5.5, D / 2 + 0.04], 0, 1, 1.4, { frame: PAL.stone, bars: 1 }); }
  windowAt(k, [0, 5.55, D / 2 + 0.05], 0, 1.5, 1.4, { arch: true, frame: PAL.stone, bars: 2 });
  // Lucarnes
  for (const x of [-3.1, 1.1]) k.at([x, H + 1.35, D / 2 - 0.35], 0, 1, () => { k.add('plaster', box(1.4, 1.5, 1.8), PAL.mauve, { p: [0, 0.6, 0] }); gable(k, 1.4, 1.8, 1.1, 1.3, PAL.slate, { over: 0.25, front: 0.2 }); windowAt(k, [0, 0.7, 0.95], 0, 0.7, 0.85, { arch: true, frame: PAL.stone, sill: false }); });
  chimney(k, -5, H + 1.6, -1.2, 3.4); chimney(k, 3.4, H + 1.8, -1.4, 3.2);
  // Porche à colonnes
  k.at([0, 0, D / 2 + 1.1], 0, 1, () => {
    for (let i = 0; i < 4; i++) k.add('stone', round(4 - i * 0.35, 0.24, 2.7 - i * 0.4, 0.05), PAL.stone, { p: [0, 0.1 + i * 0.23, 0.45 - i * 0.2] });
    for (const x of [-1.35, 1.35]) { k.add('stone', cyl(0.2, 0.25, 2.7, 10), PAL.bone, { p: [x, 2.2, 0.75] }); for (const y of [0.95, 3.5]) k.add('stone', round(0.65, 0.2, 0.65, 0.05), PAL.stone, { p: [x, y, 0.75] }); lantern(k, [x, 2.7, 1.12], 1.2); }
    k.add('stone', box(3.6, 0.3, 2.4), PAL.stone, { p: [0, 3.72, 0] }); gable(k, 3.3, 2.1, 1.35, 3.95, PAL.plum, { over: 0.35, front: 0.2 }); k.add('plaster', prism([[-1.6, 0], [1.6, 0], [0, 1.25]], 0.15), PAL.mauve, { p: [0, 3.85, 1] });
    k.add('metal', G.ball(0.22), PAL.brass, { p: [0, 4.3, 1.12] }); for (let i = 0; i < 3; i++) k.add('metal', cone(0.06, 0.6, 5), PAL.brass, { p: [-0.32 - i * 0.03, 4.38 + (i - 1) * 0.12, 1.12], r: [0, 0, 1.35 + (i - 1) * 0.2] });
  });
  door(k, [0, 0.95, D / 2 + 0.05], 1.6, 1.9, '#6f3f55'); k.pools?.push([new THREE.Vector3(0, 0.1, D / 2 + 4).applyMatrix4(k.m), 6, PAL.amber]);
  // Aile à grand vitrail en comète
  k.at([W / 2 + 0.6, 0, 1.2], 0, 1, () => {
    const w = 5.4, d = 8, h = 5.4; k.add('stone', box(w + 0.5, 1.1, d + 0.5), PAL.dark, { p: [0, 0.45, 0], ao: [0, 1, 0.6] }); k.add('plaster', box(w, h, d), PAL.mauve, { p: [0, h / 2 + 0.6, 0], ao: [0.8, 3.4, 0.62] });
    for (const z of [-1, 1]) k.add('plaster', prism([[-w / 2, 0], [w / 2, 0], [0, 4]], 0.24), PAL.mauve, { p: [0, h + 0.6, z * (d / 2 - 0.12)] }); gable(k, w, d, 4, h + 0.6, PAL.slate, { over: 0.6, front: 0.45, board: PAL.stone });
    for (const x of [-1, 1]) for (let i = 0; i < 8; i++) k.add('stone', round(i % 2 ? 0.8 : 0.55, 0.62, 0.4, 0.06), PAL.stone, { p: [x * (w / 2 - (i % 2 ? 0.35 : 0.22)), 1.3 + i * 0.66, d / 2 + 0.02], jit: 0.14 });
    windowAt(k, [0, 3.6, d / 2 + 0.05], 0, 2.5, 2.9, { arch: true, frame: PAL.stone, bars: 3 }); k.add('glow', new THREE.IcosahedronGeometry(0.42, 0), '#fff3c4', { p: [0.45, 5.35, d / 2 + 0.14], s: [1, 1, 0.3], jit: 0 });
    for (let i = 0; i < 3; i++) k.add('glow', cone(0.13, 1.7 - i * 0.3, 5), ['#7fe9ff', '#5fb8ff', '#a78bff'][i], { p: [-0.32 - i * 0.22, 4.75 - i * 0.2 + (i % 2) * 0.34, d / 2 + 0.13], r: [0, 0, 2.25], s: [1, 1, 0.3], jit: 0 });
    windowAt(k, [0, 7.4, d / 2 + 0.08], 0, 0.7, 0.8, { arch: true, frame: PAL.stone }); for (const z of [-1.8, 1.4]) windowAt(k, [w / 2 + 0.05, 3, z], PI / 2, 0.9, 1.8, { arch: true, frame: PAL.stone });
  });
  // Tour de l'observatoire
  k.at([-W / 2 - 0.9, 0, 1.1], 0, 1, () => {
    k.add('stone', cyl(2.75, 3.15, 2.2, 12), PAL.dark, { p: [0, 1.1, 0], ao: [0, 1.5, 0.6] }); k.add('plaster', cyl(2.45, 2.7, 9.4, 12), PAL.mauve, { p: [0, 6.6, 0], ao: [2, 5, 0.7] });
    for (const [y, r] of [[2.25, 2.95], [6.6, 2.75], [11.2, 2.95]]) k.add('stone', cyl(r, r - 0.12, 0.36, 12), PAL.stone, { p: [0, y, 0] });
    for (let i = 0; i < 12; i++) { const a = (i / 12) * PI * 2; k.add('stone', round(0.34, 0.6, 0.5, 0.06), PAL.stone, { p: [Math.sin(a) * 2.7, 10.8, Math.cos(a) * 2.7], r: [0, a, 0] }); }
    for (const [a, y] of [[0, 4.4], [0.75, 8.6], [-0.75, 8.6], [-1.3, 4.6]]) windowAt(k, [Math.sin(a) * 2.6, y, Math.cos(a) * 2.6], a, 0.8, 1.5, { arch: true, frame: PAL.stone });
    k.add('metal', torus(2.85, 0.1, 24), PAL.brass, { p: [0, 11.55, 0], r: [PI / 2, 0, 0] });
  });
}
// Coupole tournante : maillage à part, animé par le plateau.
export function dome(k) {
  k.add('roof', lathe([[2.7, 0], [2.66, 0.5], [2.45, 1.2], [2, 1.9], [1.3, 2.42], [0.5, 2.68], [0.001, 2.72]], 22), PAL.moss, { uv: 2.4 });
  for (let i = 0; i < 8; i++) k.at([0, 0, 0], (i / 8) * PI * 2 + 0.39, 1, () => k.add('metal', torus(2.7, 0.06, 14, PI / 2), PAL.brass, { p: [0, 0.02, 0] }));
  k.add('glow', box(0.75, 2, 0.3), PAL.amber, { p: [0, 1.35, 2.12], r: [-0.55, 0, 0] }); for (const x of [-0.45, 0.45]) k.add('metal', box(0.14, 2.2, 0.4), PAL.brass, { p: [x, 1.35, 2.16], r: [-0.55, 0, 0] });
  k.at([0, 1.25, 1.2], [-0.62, 0, 0], 1, () => { k.add('metal', cyl(0.32, 0.38, 2.6, 14), PAL.brass, { p: [0, 0, 1.5], r: [PI / 2, 0, 0] }); k.add('metal', cyl(0.48, 0.44, 0.5, 14), PAL.iron, { p: [0, 0, 2.9], r: [PI / 2, 0, 0] }); k.add('glow', cyl(0.36, 0.36, 0.06, 14), '#9be8ff', { p: [0, 0, 3.16], r: [PI / 2, 0, 0] }); });
  k.add('metal', cone(0.16, 1.3, 8), PAL.brass, { p: [0, 3.3, 0] }); k.add('metal', ball(0.24), PAL.brass, { p: [0, 2.85, 0] });
}

export function windmill(k) {
  k.add('stone', cyl(2.35, 2.8, 2, 10), PAL.stone, { p: [0, 1, 0], ao: [0, 1.4, 0.55] }); k.add('plaster', cyl(1.65, 2.25, 5, 10), PAL.wall, { p: [0, 4.4, 0], ao: [2, 4, 0.75] }); k.add('wood', cyl(2.75, 2.65, 0.25, 10), PAL.beam, { p: [0, 2.1, 0] });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2; k.add('wood', round(0.14, 0.85, 0.14, 0.03), PAL.beam, { p: [Math.sin(a) * 2.6, 2.6, Math.cos(a) * 2.6] }); k.add('wood', box(1.7, 0.1, 0.1), PAL.beam, { p: [Math.sin(a + 0.314) * 2.5, 2.95, Math.cos(a + 0.314) * 2.5], r: [0, a + 0.314, 0] }); }
  k.add('roof', lathe([[2.25, -0.2], [1.85, 0.25], [1.35, 1], [0.75, 1.9], [0.12, 2.8], [0.001, 2.85]], 12), PAL.plum, { p: [0, 6.9, 0], uv: 2.4 }); k.add('metal', cone(0.12, 0.9, 7), PAL.brass, { p: [0, 10, 0] });
  door(k, [0, 0.05, 2.72], 1.1, 1.6); windowAt(k, [0, 4.1, 1.98], 0, 0.8, 1, { arch: true }); for (const a of [-1.3, 1.3]) windowAt(k, [Math.sin(a) * 1.95, 4.6, Math.cos(a) * 1.95], a, 0.65, 0.9, { arch: true });
  k.add('wood', cyl(0.2, 0.24, 1.4, 10), PAL.beam, { p: [0, 6.5, 1.9], r: [PI / 2, 0, 0] });
}
export function sails(k) {
  k.add('metal', ball(0.36), PAL.iron);
  for (let i = 0; i < 4; i++) k.at([0, 0, 0], [0, 0, (i * PI) / 2], 1, () => {
    k.add('wood', round(0.18, 4.7, 0.16, 0.03), PAL.beam, { p: [0, 2.35, 0] }); for (let j = 0; j < 7; j++) k.add('wood', box(1.15, 0.07, 0.07), PAL.beam, { p: [0.55, 0.95 + j * 0.6, 0] }); k.add('wood', box(0.07, 3.7, 0.07), PAL.beam, { p: [1.1, 2.75, 0] });
    for (let j = 0; j < 6; j++) if ((i * 3 + j) % 7 !== 2) k.add('plaster', box(0.95, 0.53, 0.04), PAL.bone, { p: [0.58, 1.25 + j * 0.6, 0.05], r: [0.06 * Math.sin(j * 3 + i), 0, 0.04 * Math.sin(j * 5)], jit: 0.12 });
  });
}

export function lamp(k, color = PAL.amber) {
  k.add('stone', cyl(0.24, 0.32, 0.3, 8), PAL.stone, { p: [0, 0.13, 0] }); k.add('metal', cyl(0.05, 0.08, 2.9, 8), PAL.iron, { p: [0, 1.6, 0] }); for (const y of [0.55, 2.3]) k.add('metal', cyl(0.11, 0.11, 0.09, 8), PAL.iron, { p: [0, y, 0] });
  k.add('metal', tube([[0, 2.9, 0], [0.05, 3.3, 0], [0.38, 3.42, 0], [0.6, 3.15, 0]], 0.045, 10), PAL.iron); lantern(k, [0.6, 2.86, 0], 1.35, color); k.pools.push([new THREE.Vector3(0.5, 0.1, 0).applyMatrix4(k.m), 4.6, color]);
}
export function well(k) {
  k.add('stone', cyl(1.05, 1.2, 0.95, 14), PAL.stone, { p: [0, 0.45, 0], ao: [0, 0.8, 0.55], uv: 2 }); k.add('stone', torus(1.02, 0.17, 18), PAL.dark, { p: [0, 0.95, 0], r: [PI / 2, 0, 0] }); k.add('plain', cyl(0.86, 0.86, 0.04, 16), '#10132b', { p: [0, 0.96, 0] });
  for (const x of [-0.95, 0.95]) k.add('wood', round(0.18, 2.2, 0.18, 0.03), PAL.beam, { p: [x, 1.9, 0] }); k.add('wood', cyl(0.1, 0.1, 2, 8), PAL.wood, { p: [0, 2.2, 0], r: [0, 0, PI / 2] }); k.at([0, 2.9, 0], PI / 2, 1, () => gable(k, 1.5, 2.1, 0.9, 0, PAL.plum, { over: 0.25, front: 0.2 }));
  k.add('plain', cyl(0.02, 0.02, 0.7, 5), PAL.bone, { p: [0.15, 1.85, 0] }); k.add('wood', cyl(0.22, 0.17, 0.32, 10), PAL.wood, { p: [0.15, 1.4, 0] });
}
export function barrel(k) { k.add('wood', lathe([[0.001, 0], [0.32, 0], [0.42, 0.25], [0.44, 0.45], [0.42, 0.65], [0.32, 0.9], [0.001, 0.9]], 12), PAL.wood, { uv: 1.2 }); for (const y of [0.2, 0.7]) k.add('metal', torus(0.41, 0.03, 14), PAL.iron, { p: [0, y, 0], r: [PI / 2, 0, 0] }); }
export function crate(k, s = 0.8) { k.add('wood', round(s, s, s, 0.04), PAL.wood, { p: [0, s / 2, 0], uv: 1.4 }); for (const a of [0, PI / 2]) for (const z of [-1, 1]) k.at([0, s / 2, 0], a, 1, () => { for (const y of [-1, 1]) k.add('wood', box(s * 1.04, 0.1, 0.05), PAL.beam, { p: [0, y * s * 0.42, z * s * 0.5] }); }); }
export function pumpkin(k, s = 0.5, face = false) {
  k.at([0, s * 0.62, 0], 0, s, () => {
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; k.add('plain', ball(0.55, 9, 8), '#e8792c', { p: [Math.sin(a) * 0.45, 0, Math.cos(a) * 0.45], s: [1, 1.3, 1], ao: [-0.7, 0.2, 0.5], jit: 0.08 }); }
    k.add('plain', tube([[0, 0.5, 0], [0.04, 0.8, 0], [0.22, 1, 0.03]], 0.1, 5), '#5f7a3c');
    if (face) { for (const x of [-0.3, 0.3]) k.add('glow', cone(0.17, 0.26, 3), '#ffcf5a', { p: [x, 0.16, 0.98], r: [0.05, x * 0.4, 0], s: [1, 1, 0.4] }); for (let i = -2; i < 3; i++) k.add('glow', box(0.16, 0.13 + (i % 2 ? 0.08 : 0), 0.1), '#ffcf5a', { p: [i * 0.16, -0.24 + Math.abs(i) * 0.05, 1 - Math.abs(i) * 0.05] }); halo(k, [0, 0, 1.15], 2.6, '#ff9a3d', 2.2); }
  });
}
export function cart(k) {
  k.add('wood', box(2.4, 0.12, 1.3), PAL.wood, { p: [0, 0.85, 0], uv: 1.6 }); for (const z of [-0.65, 0.65]) k.add('wood', box(2.5, 0.45, 0.09), PAL.wood, { p: [0, 1.1, z], r: [z * 0.25, 0, 0], uv: 1.6 }); k.add('wood', box(0.09, 0.45, 1.3), PAL.wood, { p: [-1.2, 1.1, 0], uv: 1.6 });
  for (const z of [-0.85, 0.85]) { k.add('wood', torus(0.66, 0.08, 20), PAL.beam, { p: [-0.25, 0.66, z] }); for (let i = 0; i < 4; i++) k.add('wood', box(1.25, 0.07, 0.06), PAL.beam, { p: [-0.25, 0.66, z], r: [0, 0, (i * PI) / 4] }); } for (const z of [-0.45, 0.45]) k.add('wood', round(2, 0.1, 0.1, 0.03), PAL.beam, { p: [2, 0.68, z], r: [0, 0, -0.18] });
  k.at([-0.5, 0.88, 0.1], 0.3, 1, () => pumpkin(k, 0.62)); k.at([0.4, 0.88, -0.2], 1, 1, () => pumpkin(k, 0.5)); k.at([0.9, 0.88, 0.3], 2, 1, () => pumpkin(k, 0.36));
}
export function scarecrow(k) {
  k.add('wood', round(0.16, 3, 0.16, 0.03), PAL.beam, { p: [0, 1.5, 0] }); k.add('wood', round(2.3, 0.13, 0.13, 0.03), PAL.beam, { p: [0, 2.05, 0], r: [0, 0, 0.06] });
  k.add('plaster', lathe([[0.62, 0], [0.5, 0.5], [0.36, 1.05], [0.3, 1.25], [0.001, 1.3]], 10), '#5b6fa3', { p: [0, 1, 0] }); for (const x of [-1, 1]) { k.add('plaster', cyl(0.17, 0.24, 0.95, 9), '#5b6fa3', { p: [x * 0.6, 2.05, 0], r: [0, 0, PI / 2 * x] }); for (let i = 0; i < 5; i++) k.add('plain', cone(0.04, 0.42, 4), '#e2bd63', { p: [x * 1.2, 2.05 + (i - 2) * 0.05, 0], r: [0, 0, -x * (1.57 + (i - 2) * 0.22)] }); }
  k.add('plain', torus(0.3, 0.09, 12), PAL.rust, { p: [0, 2.32, 0], r: [PI / 2, 0, 0] }); k.at([0, 2.35, 0], 0.1, 1, () => pumpkin(k, 0.52, true)); k.add('plaster', cyl(0.62, 0.66, 0.06, 14), PAL.plum, { p: [0, 3.06, 0], r: [0.08, 0, 0.1] }); k.add('plaster', cone(0.36, 0.95, 10), PAL.plum, { p: [-0.04, 3.5, 0], r: [0, 0, 0.18] });
}
export function tomb(k, kind) {
  const c = ['#8b90ac', '#7d86a3', '#9a96ae'][kind % 3]; k.add('stone', round(1.15, 0.24, 0.62, 0.06), PAL.dark, { p: [0, 0.1, 0] });
  if (kind === 0) { k.add('stone', round(0.86, 1, 0.26, 0.08), c, { p: [0, 0.65, 0], uv: 2 }); k.add('stone', cyl(0.43, 0.43, 0.26, 16), c, { p: [0, 1.13, 0], r: [PI / 2, 0, 0], uv: 2 }); k.add('plain', torus(0.17, 0.035, 14, 4.6), PAL.dark, { p: [0, 1.08, 0.14] }); }
  else if (kind === 1) { k.add('stone', round(0.95, 1.25, 0.28, 0.08), c, { p: [0, 0.8, 0], uv: 2 }); k.add('stone', round(1.15, 0.2, 0.42, 0.06), c, { p: [0, 1.5, 0], uv: 2 }); for (const y of [0.75, 0.95, 1.15]) k.add('plain', box(0.55, 0.05, 0.03), PAL.dark, { p: [0, y, 0.15] }); }
  else if (kind === 2) { k.add('stone', round(0.62, 0.5, 0.62, 0.06), c, { p: [0, 0.45, 0], uv: 2 }); k.add('stone', cyl(0.14, 0.34, 1.7, 4), c, { p: [0, 1.5, 0], r: [0, PI / 4, 0], uv: 2, flat: true }); k.add('metal', new THREE.IcosahedronGeometry(0.2, 0), PAL.brass, { p: [0, 2.45, 0] }); }
  else { k.add('stone', round(1, 0.8, 0.26, 0.08), c, { p: [0, 0.52, 0], r: [0, 0, 0.05], uv: 2 }); k.add('stone', round(0.6, 0.5, 0.26, 0.08), c, { p: [0.75, 0.12, 0.5], r: [1.4, 0.4, 0], uv: 2 }); }
}
export function crypt(k) {
  k.add('stone', round(4.4, 0.4, 4.6), PAL.dark, { p: [0, 0.2, 0] }); k.add('stone', box(3.6, 2.7, 3.7), PAL.stone, { p: [0, 1.7, 0], ao: [0.3, 2, 0.55] }); k.add('stone', prism([[-2.2, 0], [2.2, 0], [0, 1.4]], 4.3), PAL.dark, { p: [0, 3.05, 0] });
  for (const x of [-1.35, 1.35]) { k.add('stone', cyl(0.2, 0.24, 2.5, 10), PAL.bone, { p: [x, 1.6, 2] }); k.add('stone', round(0.6, 0.2, 0.6, 0.05), PAL.stone, { p: [x, 2.9, 2] }); } k.add('glow', box(1.2, 1.9, 0.05), '#1f7f78', { p: [0, 1.35, 1.87] }); for (let i = 0; i < 5; i++) k.add('metal', cyl(0.035, 0.035, 1.95, 6), PAL.iron, { p: [-0.48 + i * 0.24, 1.35, 1.95] });
  k.add('metal', torus(0.32, 0.06, 16), PAL.brass, { p: [0, 3.55, 2.18] }); halo(k, [0, 1.4, 2.3], 3.4, '#2fa08f', 4);
}
export function signpost(k, n = 2) { k.add('wood', round(0.18, 2.1, 0.18, 0.04), PAL.beam, { p: [0, 1, 0], r: [0, 0, 0.05] }); for (let i = 0; i < n; i++) k.at([0.05, 1.75 - i * 0.5, 0.1], i ? 2.6 : 0.4, 1, () => { k.add('wood', prism([[-0.55, -0.18], [0.45, -0.18], [0.75, 0], [0.45, 0.18], [-0.55, 0.18]], 0.09), i ? '#9a5a48' : PAL.wood, { uv: 1.3 }); k.add('plain', box(0.5, 0.05, 0.02), PAL.bone, { p: [-0.05, 0, 0.055] }); }); }
export function boat(k) { k.add('wood', lathe([[0.001, 0], [0.4, 0.04], [0.62, 0.28], [0.7, 0.55], [0.6, 0.55], [0.5, 0.25], [0.001, 0.12]], 16), PAL.wood, { s: [1, 1, 2.1], uv: 1.6 }); for (const z of [-0.5, 0.4]) k.add('wood', box(1.15, 0.07, 0.3), PAL.beam, { p: [0, 0.42, z] }); k.add('wood', cyl(0.035, 0.035, 2.4, 6), PAL.beam, { p: [0.4, 0.65, 0.2], r: [1.3, 0.3, 0] }); k.add('metal', cyl(0.04, 0.04, 1.4, 6), PAL.iron, { p: [0, 1.1, -1.2] }); lantern(k, [0, 1.75, -1.2], 1.1); }
// Sphère armillaire du jardin de l'astronome
export function armillary(k) {
  k.add('stone', cyl(2.3, 2.45, 0.55, 18), PAL.stone, { p: [0, 0.25, 0], uv: 2.2 }); k.add('stone', torus(2.25, 0.16, 26), PAL.dark, { p: [0, 0.55, 0], r: [PI / 2, 0, 0] }); k.add('plain', cyl(2.05, 2.05, 0.05, 20), '#26406b', { p: [0, 0.5, 0] });
  k.add('stone', lathe([[0.7, 0], [0.45, 0.35], [0.26, 0.9], [0.42, 1.3], [0.6, 1.45], [0.001, 1.5]], 12), PAL.bone, { p: [0, 0.45, 0] });
}
export function rings(k) { for (const [r, a, b] of [[1.25, 0, 0], [1.15, 1.2, 0.3], [1.05, 0.4, 1.1]]) k.add('metal', torus(r, 0.055, 32), PAL.brass, { r: [a, b, 0] }); k.add('metal', cyl(0.03, 0.03, 2.9, 6), PAL.brass, { r: [0, 0, 0.4] }); k.add('glow', new THREE.IcosahedronGeometry(0.34, 1), '#ffd98a'); for (let i = 0; i < 3; i++) k.add('plain', ball(0.13 + i * 0.03), ['#7fb8ff', '#ff8f6b', '#9be0a8'][i], { p: [Math.cos(i * 2.1) * 1.15, Math.sin(i * 1.4) * 0.3, Math.sin(i * 2.1) * 1.1] }); }

export function crow(k, s = 1, fly = false) {
  k.at([0, 0, 0], 0, s, () => {
    const c = '#23243c'; k.add('plain', ball(0.2), c, { p: [0, 0.26, 0], s: [0.85, 0.85, 1.35] }); k.add('plain', ball(0.14), c, { p: [0, 0.46, 0.2] }); k.add('plain', cone(0.055, 0.24, 5), PAL.brass, { p: [0, 0.45, 0.42], r: [PI / 2, 0, 0] }); k.add('plain', box(0.16, 0.04, 0.36), c, { p: [0, 0.24, -0.36], r: [0.25, 0, 0] });
    for (const x of [-1, 1]) { k.add('glow', ball(0.028, 6, 5), '#ffe27a', { p: [x * 0.075, 0.5, 0.31] }); if (!fly) { k.add('plain', ball(0.15), '#2d2f50', { p: [x * 0.14, 0.27, -0.06], s: [0.4, 0.8, 1.5] }); k.add('plain', cyl(0.015, 0.015, 0.14, 4), PAL.brass, { p: [x * 0.07, 0.06, 0] }); } }
  });
}
export function wing(k) { k.add('plain', prism([[0, -0.12], [0.55, -0.2], [0.95, -0.06], [0.5, 0.14], [0, 0.12]], 0.03), '#2d2f50', { r: [PI / 2, 0, 0] }); }

// Lieux de passage
export function stall(k, a = '#f3e2c4', b = PAL.plum) {
  k.add('wood', round(2.7, 0.95, 1.2, 0.05), PAL.wood, { p: [0, 0.47, 0], uv: 1.6 }); k.add('wood', round(3, 0.14, 1.5, 0.04), '#a8754f', { p: [0, 1, 0], uv: 1.6 }); for (const x of [-1.35, 1.35]) for (const z of [-0.6, 0.6]) k.add('wood', round(0.13, z < 0 ? 3.1 : 2.6, 0.13, 0.03), PAL.beam, { p: [x, z < 0 ? 1.55 : 1.3, z] });
  for (let i = 0; i < 7; i++) { const c = i % 2 ? a : b, x = -1.44 + i * 0.48; k.add('plaster', box(0.48, 0.08, 2), c, { p: [x, 2.92, 0.1], r: [0.27, 0, 0], jit: 0 }); k.add('plaster', cyl(0.24, 0.24, 0.07, 14), c, { p: [x, 2.62, 1.08], r: [PI / 2, 0, 0], jit: 0 }); k.add('plaster', box(0.48, 0.16, 0.07), c, { p: [x, 2.68, 1.08], jit: 0 }); }
  for (const [x, c] of [[-0.95, PAL.teal], [-0.5, '#ff7ac0'], [-0.1, '#7fb8ff']]) { k.add('glow', ball(0.14), c, { p: [x, 1.2, 0.3] }); k.add('plain', cyl(0.05, 0.06, 0.18, 8), PAL.bone, { p: [x, 1.38, 0.3] }); } k.at([0.5, 1.07, 0.1], 0.2, 1, () => crate(k, 0.42)); k.add('metal', cyl(0.2, 0.26, 0.36, 10), PAL.brass, { p: [1.05, 1.25, 0.2] });
  lantern(k, [-1.35, 2.2, 0.85], 1.1); lantern(k, [1.35, 2.2, 0.85], 1.1); k.pools.push([new THREE.Vector3(0, 0.1, 1.6).applyMatrix4(k.m), 5, PAL.amber]); k.at([-2, 0, 0.2], 0, 1, () => barrel(k)); k.at([1.95, 0, -0.1], 0.4, 1, () => crate(k, 0.75));
}
export function magpie(k) {
  k.add('wood', tube([[0, 0, 0], [0.12, 0.9, 0.05], [-0.1, 1.7, 0], [0.1, 2.3, 0]], 0.17, 10, 7), PAL.beam); k.add('wood', tube([[0.05, 1.5, 0], [0.6, 1.9, 0.1], [1, 2.4, 0]], 0.08, 7, 5), PAL.beam); k.add('wood', tube([[-0.8, 2.25, 0], [0, 2.32, 0], [0.75, 2.2, 0]], 0.09, 8, 6), PAL.beam);
  k.at([0, 2.38, 0], 0, 1.5, () => { k.add('plain', ball(0.34, 14, 10), '#20243c', { p: [0, 0.36, 0], s: [0.9, 0.95, 1.2] }); k.add('plain', ball(0.26, 12, 9), '#f4f3fb', { p: [0, 0.3, 0.17] }); k.add('plain', ball(0.22, 14, 10), '#20243c', { p: [0, 0.76, 0.2] }); k.add('plain', cone(0.075, 0.3, 7), PAL.brass, { p: [0, 0.75, 0.52], r: [PI / 2, 0, 0] });
    for (const x of [-1, 1]) { k.add('plain', ball(0.062), '#fff', { p: [x * 0.1, 0.82, 0.37] }); k.add('plain', ball(0.03), '#10132b', { p: [x * 0.1, 0.82, 0.425] }); k.add('plain', ball(0.24), '#3565c9', { p: [x * 0.27, 0.36, -0.05], s: [0.35, 0.8, 1.4] }); } k.add('plain', box(0.18, 0.05, 0.75), '#3565c9', { p: [0, 0.28, -0.62], r: [0.3, 0, 0] }); });
  k.at([0.85, 1.4, 0.1], 0, 1, () => { k.add('plaster', ball(0.28), '#b08a5a', { s: [1, 1.1, 0.9] }); k.add('metal', cyl(0.09, 0.09, 0.03, 10), PAL.brass, { p: [0, 0.2, 0.18], r: [1, 0, 0] }); });
}
export function beacon(k) {
  k.add('stone', cyl(1.2, 1.35, 0.5, 12), PAL.stone, { p: [0, 0.22, 0] }); for (let i = 0; i < 5; i++) k.add('plaster', cyl(0.85 - i * 0.075, 0.92 - i * 0.075, 0.7, 14), i % 2 ? '#efe2cc' : '#2f8f7a', { p: [0, 0.8 + i * 0.7, 0], jit: 0 }); k.add('stone', cyl(0.85, 0.7, 0.2, 12), PAL.dark, { p: [0, 4.05, 0] });
  k.add('glow', cyl(0.38, 0.38, 0.7, 10), '#ffe08a', { p: [0, 4.5, 0] }); for (let i = 0; i < 6; i++) k.add('metal', cyl(0.035, 0.035, 0.75, 5), PAL.iron, { p: [Math.sin(i * 1.047) * 0.46, 4.5, Math.cos(i * 1.047) * 0.46] }); k.add('roof', lathe([[0.75, 0], [0.5, 0.25], [0.2, 0.75], [0.001, 1]], 12), PAL.rust, { p: [0, 4.85, 0] }); door(k, [0, 0.4, 0.98], 0.6, 0.85); halo(k, [0, 4.5, 0], 6, '#ffe08a', 5);
}
export function baron(k) {
  k.add('stone', round(2.7, 0.4, 2, 0.08), PAL.dark, { p: [0, 0.2, 0] }); k.add('stone', round(2.1, 0.4, 1.5, 0.08), PAL.stone, { p: [0, 0.55, 0] }); k.add('stone', round(1.9, 2.9, 0.4, 0.12), PAL.dark, { p: [0, 1.9, -0.65] }); for (const x of [-0.85, 0.85]) k.add('metal', cone(0.16, 0.8, 6), PAL.brass, { p: [x, 3.7, -0.65] });
  const c = '#4d4378'; for (const [x, y, z, r] of [[0, 1.55, 0, 0.72], [-0.65, 1.35, 0.05, 0.5], [0.65, 1.35, 0.05, 0.5], [-0.3, 2, -0.05, 0.42], [0.35, 1.95, -0.05, 0.45], [0, 1.15, 0.2, 0.5]]) k.add('plain', ball(r, 14, 10), c, { p: [x, y, z], ao: [0.7, 1.9, 0.6] });
  for (const x of [-1, 1]) { k.add('glow', ball(0.13), '#ffd23f', { p: [x * 0.24, 1.62, 0.66], s: [1, 0.75, 0.5] }); k.add('plain', box(0.36, 0.09, 0.1), '#2a2346', { p: [x * 0.25, 1.78, 0.68], r: [0, 0, x * 0.35] }); } k.add('plain', torus(0.2, 0.045, 12, PI), '#ff7a4a', { p: [0, 1.18, 0.68] });
  k.add('metal', cyl(0.46, 0.4, 0.26, 10), PAL.brass, { p: [0, 2.42, 0] }); for (let i = 0; i < 6; i++) k.add('metal', cone(0.12, 0.36, 5), PAL.brass, { p: [Math.sin(i * 1.047) * 0.38, 2.7, Math.cos(i * 1.047) * 0.38] });
  k.add('glow', prism([[0, 0.5], [0.22, 0.5], [0.08, 0.12], [0.26, 0.12], [-0.1, -0.5], [0.02, -0.04], [-0.16, -0.04]], 0.08), '#ffe14d', { p: [1.25, 2.2, 0.2] }); halo(k, [0, 1.8, 1], 4, '#a57bff', 4);
}
export function gate(k) {
  for (const x of [-2.3, 2.3]) { k.add('stone', round(0.95, 3.3, 0.95, 0.1), PAL.stone, { p: [x, 1.65, 0], ao: [0, 1.6, 0.55], uv: 2, brick: true }); k.add('stone', round(1.25, 0.28, 1.25, 0.08), PAL.dark, { p: [x, 3.4, 0] }); k.at([x, 3.54, 0], 0, 1, () => pumpkin(k, 0.52, true)); }
  k.add('metal', torus(2.3, 0.08, 26, PI), PAL.iron, { p: [0, 3, 0] }); k.add('metal', torus(1.95, 0.06, 26, PI), PAL.iron, { p: [0, 3, 0] }); for (let i = 1; i < 12; i++) { const a = (i / 12) * PI; k.add('metal', box(0.05, 0.4, 0.05), PAL.iron, { p: [Math.cos(a) * 2.12, 3 + Math.sin(a) * 2.12, 0], r: [0, 0, a - PI / 2] }); }
  k.add('metal', new THREE.IcosahedronGeometry(0.42, 0), PAL.brass, { p: [0, 5.65, 0] }); for (let i = 0; i < 3; i++) k.add('metal', cone(0.13, 1.2, 5), PAL.brass, { p: [-0.75, 5.75 + (i - 1) * 0.17, 0], r: [0, 0, 1.45 + (i - 1) * 0.14] }); lantern(k, [0, 4.55, 0], 1.7);
}
export function lockedDoor(k) {
  for (const x of [-1.75, 1.75]) { k.add('stone', round(0.7, 2.9, 0.7, 0.08), PAL.stone, { p: [x, 1.45, 0], ao: [0, 1.4, 0.55], uv: 2, brick: true }); k.add('stone', cone(0.55, 0.6, 4), PAL.dark, { p: [x, 3.2, 0], r: [0, PI / 4, 0], flat: true }); }
  for (let i = 0; i < 11; i++) { const x = -1.3 + i * 0.26, h = 2 + Math.sin((i / 10) * PI) * 0.7; k.add('metal', cyl(0.045, 0.045, h, 6), PAL.iron, { p: [x, h / 2 + 0.1, 0] }); k.add('metal', cone(0.09, 0.26, 5), PAL.brass, { p: [x, h + 0.2, 0] }); } for (const y of [0.45, 1.6]) k.add('metal', box(2.8, 0.1, 0.08), PAL.iron, { p: [0, y, 0] });
  k.add('metal', round(0.62, 0.55, 0.26, 0.08), PAL.brass, { p: [0, 1.15, 0.06] }); k.add('metal', torus(0.2, 0.06, 14, PI), PAL.iron, { p: [0, 1.42, 0.06] }); k.add('plain', cyl(0.07, 0.07, 0.3, 8), '#1b1a30', { p: [0, 1.17, 0.06], r: [PI / 2, 0, 0] });
}

// Arbres : renvoient leur géométrie via la matière « plain ».
export function pine(k, seed = 0) {
  k.add('plain', cyl(0.2, 0.34, 1.5, 7), '#5a4038', { p: [0, 0.7, 0] });
  for (let i = 0; i < 5; i++) {
    const r = 2 - i * 0.36, h = 1.85 - i * 0.12, g = cone(r, h, 14), P = g.attributes.position; for (let j = 0; j < P.count; j++) if (P.getY(j) < 0) { const a = Math.atan2(P.getZ(j), P.getX(j)), t = Math.round(((a + PI) / (PI * 2)) * 14) % 2; P.setXYZ(j, P.getX(j) * (t ? 1.06 : 0.76), P.getY(j) - (t ? 0.24 : -0.12) + Math.sin(a * 3 + i + seed) * 0.08, P.getZ(j) * (t ? 1.06 : 0.76)); }
    k.add('plain', g, new THREE.Color('#2f6b62').lerp(new THREE.Color('#5c9a83'), i / 5), { p: [Math.sin(i * 2 + seed) * 0.07, 1.75 + i * 0.98, Math.cos(i * 2 + seed) * 0.07], r: [0.03 * Math.sin(i * 5 + seed), i * 1.3 + seed, 0.03 * Math.cos(i * 4)], flat: true, ao: [1 + i * 0.98, 2.5 + i * 0.98, 0.45] });
  }
}
export function deadTree(k, seed = 1) {
  let s = seed * 7.3; const R = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }, V = THREE.Vector3;
  const branch = (from, dir, len, r, depth) => {
    const pts = [from]; let p = from.clone(), d = dir.clone(); for (let i = 0; i < 3; i++) { d = d.clone().add(new V((R() - 0.5) * 0.75, (R() - 0.3) * 0.45, (R() - 0.5) * 0.75)).normalize(); p = p.clone().addScaledVector(d, len / 3); pts.push(p); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 6, r, 6), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const ring = Math.floor(i / 7), c = new THREE.CatmullRomCurve3(pts).getPointAt(ring / 6), k2 = mix(1, 0.45, ring / 6); P.setXYZ(i, c.x + (P.getX(i) - c.x) * k2, c.y + (P.getY(i) - c.y) * k2, c.z + (P.getZ(i) - c.z) * k2); }
    k.add('plain', g, '#6a5266', { ao: [0, 2, 0.6] }); if (depth) for (let i = 0, n = depth > 1 ? 4 : 2; i < n; i++) branch(pts[i % 2 ? 2 : 3], new V(Math.cos(i * 1.9 + seed) * 1.1, 0.45 + R() * 0.5, Math.sin(i * 1.9 + seed) * 1.1).normalize(), len * 0.66, r * 0.48, depth - 1);
  };
  branch(new V(0, -0.2, 0), new V(0.12, 1, 0.05), 3.2, 0.42, 2); for (let i = 0; i < 5; i++) k.add('plain', cone(0.2, 1.1, 5), '#6a5266', { p: [Math.cos(i * 1.257) * 0.45, 0.08, Math.sin(i * 1.257) * 0.45], r: [Math.sin(i * 1.257) * 1.15, 0, -Math.cos(i * 1.257) * 1.15] });
}
export function bush(k) { for (const [x, y, z, r] of [[0, 0.35, 0, 0.62], [0.55, 0.25, 0.1, 0.45], [-0.5, 0.25, 0.15, 0.48], [0.1, 0.3, 0.45, 0.42]]) k.add('plain', new THREE.IcosahedronGeometry(r, 1), '#467a6a', { p: [x, y, z], s: [1, 0.85, 1], flat: true, ao: [0, 0.8, 0.45], jit: 0.1 }); }
export function rock(k) { k.add('plain', new THREE.DodecahedronGeometry(0.7), '#7f7d99', { s: [1.2, 0.75, 1], p: [0, 0.2, 0], flat: true, ao: [-0.3, 0.6, 0.55] }); k.add('plain', new THREE.DodecahedronGeometry(0.38), '#8f8ca8', { p: [0.75, 0.1, 0.3], flat: true }); }
export function grass(k) { for (let i = 0; i < 7; i++) { const a = i * 0.9; k.add('plain', cone(0.055, 0.5 + (i % 3) * 0.16, 3), '#6fa06e', { p: [Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13], r: [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45], ao: [0, 0.45, 0.4] }); } }
export function mushroom(k) { for (const [x, z, s] of [[0, 0, 1], [0.28, 0.12, 0.65], [-0.2, 0.2, 0.5]]) k.at([x, 0, z], 0, s, () => { k.add('plain', cyl(0.06, 0.09, 0.34, 7), PAL.bone, { p: [0, 0.16, 0] }); k.add('glow', lathe([[0.26, 0], [0.22, 0.12], [0.1, 0.22], [0.001, 0.24]], 10), PAL.teal, { p: [0, 0.3, 0] }); }); }

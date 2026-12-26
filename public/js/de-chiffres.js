// Les dés à chiffres : cube arrondi à damier, plaque claire biseautée, gros chiffres taillés jaune-orange cernés de sombre.
// Deux habits : le dé normal (rouge et rose, 1 à 10) et le Dé baisé, hanté (violet, plaque fendue, toiles d'araignée, fumée, 1 à 3).
// Seule l'apparence est ici ; la chute et les temps sont dans des.js.
import * as THREE from 'three';

const { abs, min, max, hypot, exp, round, PI } = Math, N = 512, M = N / 2;
const HABITS = {
  normal: { sombre: '#bd1220', clair: '#f5747a', plaque: '#f1efec', joint: '110,8,24', bord: '96,6,22' },
  hante: { sombre: '#2a0c48', clair: '#7434a6', plaque: '#c4b6dc', joint: '22,4,44', bord: '20,4,40' },
};
const CERNE = '#3b1414', JAUNE = '#ffdf35', ORANGE = '#ff9614';
const BORD = 0.77, COUPE = 1.34, TRAIT = 0.085; // demi-largeur de la plaque, coins coupés, épaisseur du cerne ; 1 = demi-face
// Contours des chiffres ; y vers le bas. Le premier tracé d'un chiffre est son extérieur, les suivants des trous (ou, pour 10, le second chiffre).
const FORMES = [null,
  [[[-0.01, -0.5], [-0.39, -0.25], [-0.19, -0.03], [-0.02, -0.16], [-0.09, 0.5], [0.19, 0.54], [0.25, -0.47]]],
  [[[-0.14, -0.49], [-0.45, -0.22], [-0.19, -0.05], [0, -0.23], [0.12, -0.1], [-0.42, 0.3], [-0.4, 0.52], [0.34, 0.53], [0.41, 0.26], [-0.02, 0.3], [0.45, -0.05], [0.3, -0.42]]],
  [[[-0.14, -0.49], [-0.43, -0.2], [-0.16, -0.02], [0.01, -0.22], [0.14, -0.07], [-0.05, 0.05], [0.15, 0.25], [-0.03, 0.33], [-0.19, 0.08], [-0.42, 0.27], [-0.17, 0.51], [0.21, 0.53], [0.42, 0.28], [0.29, 0.06], [0.46, -0.1], [0.28, -0.43]]],
  [[[-0.05, -0.49], [-0.49, 0.13], [-0.39, 0.34], [0.03, 0.34], [0, 0.51], [0.26, 0.54], [0.29, 0.33], [0.47, 0.31], [0.49, 0.09], [0.31, 0.07], [0.33, -0.09], [0.1, -0.11], [0.06, 0.12], [-0.15, 0.11], [0.24, -0.33]]],
  [[[-0.28, -0.5], [-0.36, 0], [-0.15, 0.14], [0.05, 0.07], [0.19, 0.24], [0, 0.34], [-0.28, 0.15], [-0.44, 0.38], [-0.03, 0.58], [0.35, 0.47], [0.46, 0.09], [0.15, -0.14], [-0.08, -0.08], [-0.04, -0.25], [0.35, -0.18], [0.43, -0.43]]],
  [[[0.04, -0.5], [-0.46, 0.02], [-0.4, 0.38], [-0.04, 0.56], [0.35, 0.46], [0.48, 0.21], [0.3, -0.1], [0, -0.09], [0.3, -0.34]], [[-0.08, 0.07], [0.09, 0.07], [0.17, 0.22], [0, 0.35], [-0.15, 0.24]]],
  [[[-0.33, -0.5], [-0.43, -0.19], [0.1, -0.2], [-0.24, 0.47], [0.13, 0.52], [0.19, 0.13], [0.47, -0.21], [0.43, -0.44]]],
  [[[-0.17, -0.51], [-0.45, -0.27], [-0.26, 0.03], [-0.45, 0.17], [-0.38, 0.41], [-0.05, 0.56], [0.33, 0.45], [0.41, 0.23], [0.27, 0.05], [0.48, -0.14], [0.27, -0.46]], [[0, 0.11], [0.14, 0.27], [-0.03, 0.4], [-0.17, 0.23]], [[0.11, -0.28], [0.16, -0.15], [0, -0.01], [-0.15, -0.2], [-0.05, -0.29]]],
  [[[-0.21, -0.51], [-0.48, -0.2], [-0.29, 0.16], [0.07, 0.15], [-0.2, 0.44], [0.02, 0.56], [0.37, 0.17], [0.48, -0.25], [0.18, -0.49]], [[-0.04, -0.28], [0.05, -0.28], [0.18, -0.2], [0.11, -0.01], [-0.07, -0.02], [-0.15, -0.16]]],
  [[[0.27, -0.45], [-0.04, -0.14], [0, 0.32], [0.31, 0.52], [0.63, 0.4], [0.76, -0.05], [0.6, -0.36]], [[0.26, -0.18], [0.45, -0.15], [0.49, 0.1], [0.33, 0.28], [0.2, 0.13]], [[-0.39, -0.45], [-0.71, -0.22], [-0.52, -0.04], [-0.38, -0.15], [-0.46, 0.45], [-0.2, 0.49], [-0.14, -0.42]]],
];
const toile = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; }, lisse = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
// Tracés d'un chiffre, centrés et mis à l'échelle de la face, en pixels.
const traces = (n) => {
  const T = FORMES[n], X = T.flatMap((t) => t.map((p) => p[0])), Y = T.flatMap((t) => t.map((p) => p[1])), k = (n > 9 ? 0.82 : 1.12) * M, x = (min(...X) + max(...X)) / 2, y = (min(...Y) + max(...Y)) / 2;
  return T.map((t) => t.map(([a, b]) => [M + (a - x) * k, M + (b - y) * k]));
};
// Distance au bord de la plaque : positive dedans.
const plaque = (u, v) => min(BORD - max(u, v), (COUPE - u - v) * Math.SQRT1_2);

const fonds = {}; // damier et plaque, communs à tous les chiffres d'un habit : dessinés une fois
function lireFond(habit) {
  if (fonds[habit]) return fonds[habit]; const A = HABITS[habit], couleur = toile(), c = couleur.getContext('2d'), haut = new Float32Array(N * N), p = BORD * M, q = (COUPE - BORD) * M;
  c.fillStyle = A.sombre; c.fillRect(0, 0, N, N); c.fillStyle = A.clair; for (const a of [0.4, -0.4]) { const s = M + (a - 0.2) * M; c.fillRect(s, 0, 0.4 * M, N); c.fillRect(0, s, N, 0.4 * M); }
  c.strokeStyle = `rgba(${A.joint},.5)`; c.lineWidth = 4; for (const a of [-0.6, -0.2, 0.2, 0.6]) { const s = M + a * M; c.beginPath(); c.moveTo(s, 0); c.lineTo(s, N); c.moveTo(0, s); c.lineTo(N, s); c.stroke(); }
  // le croisement des bandes tombe sous la plaque, sauf dans les coins, tout sombres
  c.beginPath(); [[p, q], [q, p], [-q, p], [-p, q], [-p, -q], [-q, -p], [q, -p], [p, -q]].forEach(([x, y]) => c.lineTo(M + x, M + y)); c.closePath();
  c.lineJoin = 'round'; c.strokeStyle = `rgba(${A.bord},.55)`; c.lineWidth = 12; c.stroke(); c.fillStyle = A.plaque; c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(150,140,150,.3)'; c.lineWidth = 6; c.stroke(); c.restore();
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = abs(i + 0.5 - M) / M, v = abs(j + 0.5 - M) / M, d = plaque(u, v) * M, a = min(u, v), s = min(abs(a - 0.6), abs(a - 0.2)) * M;
    haut[j * N + i] = d > 0 ? 13 * lisse(d / 20) : -5 * exp(-((s / 5) ** 2)) - 5 * exp(-((d / 7) ** 2));
  }
  return (fonds[habit] = { couleur, haut });
}

// Dé baisé : taches mauves, fentes et toiles d'araignée. Chaque chiffre a les siennes ; coins : -1 ou 1 en x et en y.
const USURE = [null, { toiles: [[-1, -1]], fentes: [[1, 1]] }, { toiles: [[1, 1]], fentes: [[-1, -1]] }, { toiles: [[-1, -1], [1, 1]], fentes: [[1, -1]] }];
const FENTE = [[0.7, 0.36], [0.62, 0.43], [0.63, 0.49], [0.53, 0.54], [0.5, 0.62], [0.41, 0.66]], BRANCHES = [[[0.62, 0.43], [0.56, 0.41], [0.52, 0.35]], [[0.53, 0.54], [0.46, 0.53]]];
function user(c, H, n) {
  const px = (v) => M + v * M, { toiles, fentes } = USURE[n]; c.save(); c.beginPath(); const p = (BORD - 0.05) * M, q = (COUPE - BORD - 0.02) * M; [[p, q], [q, p], [-q, p], [-p, q], [-p, -q], [-q, -p], [q, -p], [p, -q]].forEach(([x, y]) => c.lineTo(M + x, M + y)); c.clip();
  for (const [x, y, r] of [[-0.62, 0.5, 0.42], [0.6, -0.55, 0.4], [0.1, 0.72, 0.36], [-0.15, -0.72, 0.38], [0.72, 0.2, 0.3], [-0.72, -0.15, 0.3]]) { const a = px(n === 2 ? -x : x), b = px(n === 3 ? -y : y), g = c.createRadialGradient(a, b, 0, a, b, r * M); g.addColorStop(0, 'rgba(112,66,172,.55)'); g.addColorStop(0.6, 'rgba(120,76,180,.28)'); g.addColorStop(1, 'rgba(120,76,180,0)'); c.fillStyle = g; c.fillRect(0, 0, N, N); }
  c.lineCap = c.lineJoin = 'round';
  for (const [sx, sy] of toiles) { // sept fils partent du coin, reliés par des arcs qui pendent
    const o = [0.68, 0.68], fil = (i) => { const a = PI + (i / 6) * PI / 2; return [Math.cos(a), Math.sin(a)]; }, L = [0.66, 0.6, 0.64, 0.56, 0.64, 0.6, 0.66];
    for (const [l, teinte] of [[7, 'rgba(84,46,136,.5)'], [3.4, '#ffffff']]) {
      c.strokeStyle = teinte; c.lineWidth = l; c.beginPath(); for (let i = 0; i < 7; i++) { const [x, y] = fil(i); c.moveTo(px(sx * o[0]), px(sy * o[1])); c.lineTo(px(sx * (o[0] + x * L[i])), px(sy * (o[1] + y * L[i]))); }
      for (const r of [0.14, 0.24, 0.35, 0.47]) for (let i = 0; i < 6; i++) { const [a, b] = [fil(i), fil(i + 1)], z = r * 0.86, x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2; c.moveTo(px(sx * (o[0] + a[0] * r)), px(sy * (o[1] + a[1] * r))); c.quadraticCurveTo(px(sx * (o[0] + x * z)), px(sy * (o[1] + y * z)), px(sx * (o[0] + b[0] * r)), px(sy * (o[1] + b[1] * r))); }
      c.stroke();
    }
  }
  const creux = toile().getContext('2d'); creux.lineCap = creux.lineJoin = 'round'; creux.lineWidth = 7;
  for (const [sx, sy] of fentes) for (const t of [FENTE, ...BRANCHES]) for (const [k, l, d, teinte] of [[c, 3, 2, 'rgba(255,255,255,.8)'], [c, t === FENTE ? 5 : 3, 0, '#5b3f7d'], [creux, 7, 0, '#000']]) { k.strokeStyle = teinte; k.lineWidth = l; k.beginPath(); t.forEach(([x, y]) => k.lineTo(px(sx * x) + d, px(sy * y) + d)); k.stroke(); }
  const D = creux.getImageData(0, 0, N, N).data; for (let i = 0; i < H.length; i++) H[i] -= D[i * 4 + 3] / 255 * 3;
  c.restore();
}

// Image de couleur et image de relief d'un chiffre.
const images = {};
function dessiner(n, habit) { const g = etapes(n, habit); let p; do p = g.next(); while (!p.done); return p.value; }
// Le même dessin, par petits morceaux, pour l'étaler sur plusieurs images affichées.
export function* etapes(n, habit) {
  const cle = habit + n; if (images[cle]) return images[cle]; const F = lireFond(habit), H = F.haut.slice(), T = traces(n), t = TRAIT * M, couleur = toile(), c = couleur.getContext('2d'), P = new Path2D(); c.drawImage(F.couleur, 0, 0); if (habit === 'hante') user(c, H, n);
  for (const f of T) { f.forEach(([x, y], i) => (i ? P.lineTo(x, y) : P.moveTo(x, y))); P.closePath(); }
  const Y = T.flat().map((p) => p[1]), X = T.flat().map((p) => p[0]), y0 = min(...Y), y1 = max(...Y), g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0.08, JAUNE); g.addColorStop(0.95, ORANGE);
  c.lineJoin = 'miter'; c.miterLimit = 3; c.strokeStyle = CERNE; c.lineWidth = t * 2; c.save(); c.shadowColor = 'rgba(70,40,60,.4)'; c.shadowBlur = 9; c.shadowOffsetY = 5; c.stroke(P); c.restore(); c.stroke(P); c.fillStyle = g; c.fill(P, 'evenodd');
  // Relief : le cerne dépasse un peu de la plaque, le chiffre jaune bombe au-dessus avec un biseau.
  const dedans = toile().getContext('2d'); dedans.fill(P, 'evenodd'); const D = dedans.getImageData(0, 0, N, N).data, R = t + 6, S = T.flatMap((f) => f.map((a, i) => { const b = f[(i + 1) % f.length], x = b[0] - a[0], y = b[1] - a[1]; return [a[0], a[1], x, y, x * x + y * y]; }));
  yield; const i0 = Math.floor(min(...X) - R), fin = max(...X) + R; for (let j = Math.floor(y0 - R), tour = 0; j <= y1 + R; j++) { if (++tour % 8 === 0) yield; for (let i = i0; i <= fin; i++) {
    let d = 1e18; for (const [x, y, dx, dy, l] of S) { const a = i + 0.5 - x, b = j + 0.5 - y, k = max(0, min(1, (a * dx + b * dy) / l)), e = a - k * dx, f = b - k * dy, g = e * e + f * f; if (g < d) d = g; } d = Math.sqrt(d);
    const q = j * N + i; H[q] += D[q * 4 + 3] > 127 ? 4 + 9 * lisse(d / 13) : 4 * lisse((t + 2 - d) / 6);
  } }
  const relief = toile(), r = relief.getContext('2d'), im = r.createImageData(N, N), o = im.data;
  for (let j = 0; j < N; j++) { if (j % 24 === 0) yield; for (let i = 0; i < N; i++) {
    const x = (H[j * N + min(N - 1, i + 1)] - H[j * N + max(0, i - 1)]) / 2, y = (H[min(N - 1, j + 1) * N + i] - H[max(0, j - 1) * N + i]) / 2, l = 127 / hypot(x, y, 1), k = (j * N + i) * 4;
    o[k] = round(128 - x * l); o[k + 1] = round(128 + y * l); o[k + 2] = round(128 + l); o[k + 3] = 255;
  } }
  if (images[cle]) return images[cle]; r.putImageData(im, 0, 0); const map = new THREE.CanvasTexture(couleur), normalMap = new THREE.CanvasTexture(relief); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = normalMap.anisotropy = 8;
  return (images[cle] = { map, normalMap });
}

// « quart » : nombre de quarts de tour du dessin, pour que le chiffre du dessus soit lu à l'endroit. Les quatre versions partagent les mêmes images.
export function matiereChiffre(n, quart, env, habit = 'normal') {
  const tourne = (t) => { if (!quart) return t; const c = t.clone(); c.center.set(0.5, 0.5); c.rotation = quart * PI / 2; return c; }, { map, normalMap } = dessiner(n, habit), relief = tourne(normalMap);
  return new THREE.MeshPhysicalMaterial({ map: tourne(map), normalMap: relief, clearcoatNormalMap: relief, roughness: 0.55, specularIntensity: 0.6, clearcoat: 0.25, clearcoatRoughness: 0.2, envMap: env ?? null, envMapIntensity: 0.35 });
}

// Fumée, lueur et étincelles violettes autour du Dé baisé. Des images molles toujours tournées vers la caméra ; rien n'éclaire le décor.
export class Fumee {
  constructor(scene) {
    const image = (f, T = 128) => { const c = document.createElement('canvas'); c.width = c.height = T; f(c.getContext('2d'), T); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
    const halo = (stops) => image((c, T) => { const g = c.createRadialGradient(T / 2, T / 2, 0, T / 2, T / 2, T / 2); for (const [k, a] of stops) g.addColorStop(k, `rgba(255,255,255,${a})`); c.fillStyle = g; c.fillRect(0, 0, T, T); });
    const volute = image((c, T) => { for (let i = 0; i < 46; i++) { const k = i / 45, x = T / 2 + Math.sin(k * 5.2) * T * 0.17 * (0.4 + k), y = T * (0.86 - k * 0.72), r = T * (0.05 + 0.09 * Math.sin(k * PI)), g = c.createRadialGradient(x, y, 0, x, y, r), a = 0.26 * Math.sin(k * PI); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, T, T); } });
    const sprite = (map, color, blending) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color, blending, transparent: true, depthWrite: false, opacity: 0 })); this.groupe.add(s); return s; };
    this.groupe = new THREE.Group(); this.groupe.visible = false; scene.add(this.groupe);
    this.lueur = sprite(halo([[0, 1], [0.45, 0.75], [0.7, 0.22], [1, 0]]), '#9a3cff', THREE.NormalBlending);
    this.volutes = Array.from({ length: 12 }, (_, i) => ({ s: sprite(volute, i % 3 ? '#a35cf0' : '#d3a6ff', THREE.NormalBlending), a: i * 2.4, k: i / 12, sens: i % 2 ? 1 : -1 }));
    const point = halo([[0, 1], [0.25, 0.9], [0.45, 0.3], [1, 0]]); this.etincelles = Array.from({ length: 8 }, (_, i) => ({ s: sprite(point, '#e2b0ff', THREE.AdditiveBlending), a: i * 2.1 + 0.7, k: (i * 0.37) % 1 }));
  }
  cacher() { this.groupe.visible = false; }
  // « ou » : centre du dé ; « grandeur » : 0 à 1, la fumée suit l'apparition et la disparition du dé.
  avance(ou, grandeur, t) {
    this.groupe.visible = grandeur > 0.01; const { sin, cos } = Math, g = min(1, grandeur); this.lueur.position.copy(ou); this.lueur.scale.setScalar((2.5 + sin(t * 2.6) * 0.12) * g); this.lueur.material.opacity = 0.62 * g;
    // la fumée reste sur les côtés et derrière, pour ne jamais voiler les chiffres
    for (const v of this.volutes) { const k = (v.k + t * 0.42) % 1, a = v.a + t * 0.35, r = 0.68 + 0.16 * sin(v.a * 3); v.s.position.set(ou.x + cos(a) * r, ou.y - 0.35 + k * 1.25, ou.z - 0.1 - abs(sin(a)) * r); v.s.scale.set((0.5 + k * 0.55) * v.sens, 0.75 + k * 0.6, 1); v.s.material.rotation = sin(t * 0.8 + v.a) * 0.25; v.s.material.opacity = sin(k * PI) * 0.85 * g; }
    for (const e of this.etincelles) { const k = (e.k + t * 0.3) % 1, a = e.a + t * 0.6; e.s.position.set(ou.x + cos(a) * (0.75 + k * 0.35), ou.y - 0.5 + k * 1.6, ou.z + sin(a) * (0.75 + k * 0.35)); e.s.scale.setScalar(0.13); e.s.material.opacity = sin(k * PI) * (0.6 + 0.4 * sin(t * 9 + e.a * 5)) * g; }
  }
}

// Boîte à outils des animations : objets, gaz en forme de lettres ou de dessins, tornades, vagues, volcans… Tout dépend seulement du temps écoulé.
// Repère du toit, vu par la caméra : x à droite, y en haut, z vers la caméra. Repère de la ville : distance de la tour, écart sur le côté, hauteur.
import * as THREE from 'three';
import { V, C, borne, doux, hasard, GAZ, CHAUD, ECUME, CENDRE } from './effets.js';

const TAU = Math.PI * 2, mix = (a, b, k) => a + (b - a) * k;
export const VIF = ['#ff5a7a', '#ffce3a', '#5cc9f0', '#8fe05a', '#c48aff', '#ff9a3a'].map((c) => C(c, 1.3)), LAVE = ['#fff3a0', '#ffc14d', '#ff7a2a', '#e84a2a', '#a83a3a', '#6f4a58'].map((c) => C(c)), OR = ['#fff0a8', '#ffd84a', '#ffb82a', '#ff9f43'].map((c) => C(c)), NUIT = ['#6a4fb0', '#4a3a8a', '#8f6fe0', '#30245f'].map((c) => C(c)), ROSE = ['#ffb8d8', '#ff8ac0', '#ffd8ea'].map((c) => C(c));
// Alphabet de 3 cases sur 5, pour écrire avec du gaz.
const LETTRES = { A: '010101111101101', B: '110101110101110', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', '!': '010010010000010', ' ': '000000000000000', 0: '111101101101111', '?': '110001010000010' };
const DESSINS = {
  sourire: ['..#####..', '.#.....#.', '#..#.#..#', '#..#.#..#', '#.......#', '#.#####.#', '#.#...#.#', '#..###..#', '.#.....#.', '..#####..'],
  crane: ['..#####..', '.#######.', '#########', '##..#..##', '##..#..##', '####.####', '.#######.', '..#.#.#..', '..#.#.#..'],
  coeur: ['.##...##.', '####.####', '#########', '#########', '.#######.', '..#####..', '...###...', '....#....'],
  poing: ['.##.##.##.', '#########.', '##########', '##########', '#.########', '##########', '.########.', '..######..', '..######..'],
  pouce: ['....##....', '....##....', '...###....', '..#######.', '##########', '#########.', '#########.', '#########.', '##.#####..'],
  couronne: ['#...#...#', '##.###.##', '#########', '#########', '.........', '#########'],
  etoile: ['....#....', '...###...', '#########', '.#######.', '..#####..', '.###.###.', '##.....##'],
};
const points = new Map();
const dessin = (nom) => {
  let l = points.get(nom); if (l) return l; l = []; const D = DESSINS[nom];
  if (D) D.forEach((r, j) => [...r].forEach((c, i) => { if (c === '#') l.push([(i - (r.length - 1) / 2) / D.length, 1 - (j + 0.5) / D.length]); }));
  else { const w = nom.length * 4 - 1; [...nom].forEach((c, k) => [...LETTRES[c]].forEach((b, i) => { if (b === '1') l.push([(k * 4 + i % 3 - (w - 1) / 2) / 5, 1 - (Math.floor(i / 3) + 0.5) / 5]); })); }
  l.pas = D ? 1 / D.length : 1 / 5; points.set(nom, l); return l;
};

export function outils({ E, model, root, S, SOL, epaves }) {
  const lots = new Map(), pris = new Map(), billes = [], sphere = new THREE.SphereGeometry(1, 40, 28), haut = V(0, 1, 0); let nb = 0;
  const g = {
    E, S, SOL, d: V(0, 0, -1), c: V(1, 0, 0), face: 0, mix, borne, doux, hasard, TAU,
    debut(d) { for (const [n, k] of pris) { for (let i = 0; i < k; i++) lots.get(n)[i].visible = false; } pris.clear(); for (let i = 0; i < nb; i++) billes[i].visible = false; nb = 0; g.d.copy(d); g.c.set(-d.z, 0, d.x); g.face = Math.atan2(-d.x, -d.z); g.penche = 0; g.leve = 0; g.ciel = null; },
    P: (x = 0, y = 0, z = 0) => V(S.x + g.c.x * x - g.d.x * z, S.y + y, S.z + g.c.z * x - g.d.z * z),
    vil: (l, c = 0, h = 0) => V(g.d.x * l + g.c.x * c, SOL + h, g.d.z * l + g.c.z * c),
    // Objet sculpté : taille s (ou [x, y, z]), angles en plus de celui qui fait face à la caméra.
    obj(n, p, s = 1, ry = 0, rx = 0, rz = 0) { if (!(Array.isArray(s) ? s[0] : s) || (s < 0.01)) return null; let l = lots.get(n); if (!l) lots.set(n, l = []); const i = pris.get(n) ?? 0; pris.set(n, i + 1); let m = l[i]; if (!m) { m = model(n); m.rotation.order = 'YXZ'; m.traverse((o) => { o.userData.partage = true; }); root.add(m); l.push(m); } m.visible = true; m.position.copy(p); m.rotation.set(rx, g.face + ry, rz); if (Array.isArray(s)) m.scale.set(...s); else m.scale.setScalar(s); return m; },
    bille(p, r, c, lumineux = 0, clair = 1) { if (r < 0.005) return null; let m = billes[nb]; if (!m) { m = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ roughness: 0.5, fog: false, transparent: true })); m.userData.partage = true; root.add(m); billes.push(m); } nb++; m.visible = true; m.position.copy(p); m.scale.setScalar(r); m.material.color.set(c); m.material.emissive.set(c); m.material.emissiveIntensity = lumineux; m.material.opacity = clair; m.material.depthWrite = clair === 1; m.castShadow = false; return m; },
    // Petite explosion de boules, a secondes après son départ.
    puff(p, a, n = 14, r = 1, c = GAZ, vie = 1.1, fin = 1) { if (a < 0 || a > vie) return; const u = a / vie; for (let i = 0; i < n; i++) { const w = hasard(i * 3 + n) * TAU, h = hasard(i * 5 + 2) * 2 - 1, l = r * (1 - (1 - u) ** 3) * (0.4 + 0.6 * hasard(i + 40)), q = Math.sqrt(1 - h * h); E.boule(p.x + Math.cos(w) * q * l, p.y + h * l * 0.8 + u * r * 0.3, p.z + Math.sin(w) * q * l, r * 0.34 * fin * (0.5 + 0.7 * hasard(i + 9)) * Math.min(1, (1 - u) * 2), c[i % c.length]); } },
    confettis(p, a, n = 40, r = 3, vie = 2.4) { if (a < 0 || a > vie) return; for (let i = 0; i < n; i++) { const w = hasard(i * 7) * TAU, l = r * hasard(i * 3 + 1) * (1 - Math.exp(-a * 3)); E.flamme(p.x + Math.cos(w) * l, p.y + r * (0.5 + hasard(i + 5)) * (1 - Math.exp(-a * 4)) - a * a * r * 0.22, p.z + Math.sin(w) * l, r * 0.022 * Math.min(1, (vie - a) * 3), 0.6 + Math.abs(Math.sin(a * 9 + i)), VIF[i % 6]); } },
    // Filet de gaz continu qui sort de p dans la direction v (longueur comprise).
    filet(p, v, s = 0.2, c = GAZ, n = 26, vite = 2.4) { for (let i = 0; i < n; i++) { const u = (g.T * vite + i / n) % 1, e = s * u * 2.2; E.boule(p.x + v.x * u + (hasard(i) - 0.5) * e, p.y + v.y * u + (hasard(i + 30) - 0.5) * e, p.z + v.z * u + (hasard(i + 60) - 0.5) * e, s * (0.4 + u * 1.2) * Math.min(1, (1 - u) * 3), c[i % c.length]); } },
    // Traînée laissée derrière le péteur.
    file(q, tau, L, { n = 90, pas = 0.018, s0 = 0.13, s1 = 0.42, c = GAZ, bas = 0.4, chute = 0.5 } = {}) { const k0 = Math.floor(tau / pas); for (let j = 0; j < n; j++) { const k = k0 - j, a = k * pas, age = tau - a; if (a < 0) break; if (a > L) continue; const p = q(a), u = age / (n * pas), e = (0.1 + age * 0.4) * hasard(k * 5 + 1), w = hasard(k * 3) * TAU; E.boule(p.x + Math.cos(w) * e, p.y + bas - age * chute, p.z + Math.sin(w) * e, mix(s0, s1, u) * Math.min(1, (1 - u) * 2.5), c[k % c.length]); } },
    // Texte ou dessin en boules de gaz, debout face à la caméra ; k : apparition de 0 à 1.
    forme(nom, p, h, k = 1, c = GAZ, tremble = 0.03) { if (k <= 0) return; const l = dessin(nom), e = g.regard ?? g.c, s = h * l.pas * 0.62; l.forEach(([x, y], i) => { const a = borne(k * 1.6 - i / l.length * 0.6); if (!a) return; for (let j = 0; j < 2; j++) { const w = g.T * 2 + i + j * 3; E.boule(p.x + e.x * x * h + Math.sin(w) * h * tremble + (j - 0.5) * s * 0.6 * e.z, p.y + y * h + Math.cos(w * 1.3) * h * tremble, p.z + e.z * x * h - (j - 0.5) * s * 0.6 * e.x, s * a * (0.9 + 0.2 * hasard(i + j)), c[(i + j) % c.length]); } }); },
    tornade(p, k, H = 50, R = 21, c = GAZ, n = 300) { if (k < 0.02) return; const s = H / 50; for (let j = 0; j < n; j++) { const u = hasard(j), r = (R * 0.1 + R * 0.9 * u ** 1.7) * k, w = g.T * (9.5 - 5.5 * u) + j * 2.4; E.boule(p.x + Math.cos(w) * r + Math.sin(g.T * 2.4 + u * 5) * 4 * u * s, p.y + u * H * k, p.z + Math.sin(w) * r + Math.cos(g.T * 2 + u * 5) * 4 * u * s, (1.1 + 2.7 * u) * k * s, c[j % c.length]); } },
    // Mur ou vague qui avance : l distance, w demi-largeur, h hauteur.
    vague(l, w, h, k = 1, c = GAZ) { if (k <= 0) return; for (let i = 0; i < 330; i++) { const x = (hasard(i) * 2 - 1) * w, y = hasard(i + 400), r = Math.sin(y * 2.6) * h * 0.4, p = g.vil(l + r - y * h * 0.2 + Math.sin(x * 0.1 + g.T * 2) * 3, x, y * h * k * (0.85 + 0.15 * Math.sin(x * 0.13 + g.T * 3))); E.boule(p.x, p.y, p.z, h * 0.13 * (0.7 + 0.6 * hasard(i + 90)) * k, y > 0.8 ? ECUME[i % 2] : c[i % c.length]); } },
    volcan(p, a, h = 34, k = 1, c = LAVE) { if (a < 0) return; const m = doux(0, 0.7, a) * k; for (let i = 0; i < 110; i++) { const u = hasard(i), w = i * 2.4, r = (1 - u) * h * 0.55 + h * 0.08; E.boule(p.x + Math.cos(w) * r, p.y - h * 0.1 + u * h * 0.62 * m, p.z + Math.sin(w) * r, h * 0.1 * m, CENDRE[i % 4]); } if (a > 0.5) for (let i = 0; i < 130; i++) { const u = ((a - 0.5) * 0.75 + hasard(i + 7)) % 1, w = hasard(i + 50) * TAU, r = u * h * (0.25 + 0.75 * hasard(i + 80)); E.boule(p.x + Math.cos(w) * r, p.y + h * 0.55 + Math.sin(u * 2.7) * h * (0.7 + 0.5 * hasard(i + 20)), p.z + Math.sin(w) * r, h * 0.05 * (1.2 - u) * k * Math.min(1, u * 8), c[Math.min(c.length - 1, Math.floor(u * 5))]); } },
    geyser(p, h, k = 1, r = 2, c = GAZ, n = 60) { if (k <= 0) return; for (let i = 0; i < n; i++) { const u = (g.T * 1.3 + i / n) % 1, w = i * 2.4; E.boule(p.x + Math.cos(w) * r * u * 1.3, p.y + Math.sin(u * 2.5) * h * k, p.z + Math.sin(w) * r * u * 1.3, r * (0.35 + u * 0.8) * k * Math.min(1, (1 - u) * 4), c[i % c.length]); } },
    // Trou noir et son tourbillon : r rayon, t secondes ; penche : inclinaison du disque.
    trou(p, r, incline = 0.3, c = GAZ, n = 380) { if (r < 0.05) return; g.bille(p, r, '#07040f', 0); for (let i = 0; i < n; i++) { const u = (hasard(i) + g.T * 0.22) % 1, l = r * mix(5.2, 1.1, u), w = i * 2.4 + g.T * (0.8 + 4 * u), x = Math.cos(w) * l, z = Math.sin(w) * l; E.boule(p.x + x, p.y + z * Math.sin(incline) + (hasard(i + 9) - 0.5) * r * 0.3 * (1 - u), p.z + z * Math.cos(incline), r * 0.17 * (1.25 - u) * Math.min(1, u * 6), u > 0.8 ? OR[i % 4] : c[i % c.length]); } },
    tentacule(p, h, i, k = 1, r = 2, c = NUIT) { if (k <= 0) return; for (let j = 0; j < 30; j++) { const u = j / 29, w = g.T * 1.8 + i * 2 - u * 3.4, a = i * 1.9; E.boule(p.x + Math.sin(w) * h * 0.28 * u + Math.cos(a) * h * 0.2 * u, p.y + Math.sin(u * 1.9) * h * k, p.z + Math.cos(w * 0.8) * h * 0.2 * u + Math.sin(a) * h * 0.2 * u, r * (1.1 - u * 0.85) * k, c[j % 5 === 2 ? 2 : i % 2]); } },
    // Long corps qui suit un chemin, tête sculptée devant.
    serpent(voie, s, n = 60, pas = 0.03, c = GAZ, tete = 'dragon') { for (let j = 1; j < n; j++) { const p = voie(-j * pas), u = j / n; E.boule(p.x, p.y, p.z, s * (1 - u * 0.8) * (1 + 0.12 * Math.sin(j * 1.3)), c[j % c.length]); if (j % 4 === 0) E.boule(p.x, p.y + s * (1 - u * 0.75), p.z, s * 0.35 * (1 - u), OR[2]); } const a = voie(0), b = voie(0.03).sub(a), m = g.obj(tete, a, s * 2.2); if (m) m.rotation.set(-Math.atan2(b.y, Math.hypot(b.x, b.z)), Math.atan2(b.x, b.z), 0); return a; },
    // Objets qui tombent en boucle sur le toit (toit = vrai) ou sur la ville.
    pluie(nom, n, s, { toit = false, h = 60, vite = 0.6, r = 80, k = 1, tourne = 3 } = {}) { for (let i = 0; i < n; i++) { const a = g.t * vite - hasard(i + 3) * 0.9; if (a < 0) continue; const b = Math.floor(a), u = a - b, x = hasard(i * 7 + b * 13), z = hasard(i * 5 + b * 11), p = toit ? V((x * 2 - 1) * 6, (1 - u * u) * h, (z * 2 - 1) * 6) : g.vil(25 + z * r, (x * 2 - 1) * r * 0.75, (1 - u * u) * h); g.obj(nom, p, s * k, i, g.T * tourne + i, i); if (!toit && b > 0 && u < 0.35) { const x0 = hasard(i * 7 + (b - 1) * 13), z0 = hasard(i * 5 + (b - 1) * 11); g.puff(g.vil(25 + z0 * r, (x0 * 2 - 1) * r * 0.75, 2), u * 3, 9, s * 1.6, i % 2 ? CENDRE : GAZ); } } },
    orage(n = 4, r = 0.6, serre = 0.5) { const I = Math.floor(g.T * 12); for (let i = 0; i < n; i++) if (hasard(I * 5 + i) > serre) { const a = hasard(I + i * 11) * TAU, l = 35 + 100 * hasard(I * 3 + i); E.eclair(V(Math.cos(a) * l * 0.7 + g.d.x * 40, 80, Math.sin(a) * l * 0.7 + g.d.z * 40), V(Math.cos(a) * l + g.d.x * 40, SOL, Math.sin(a) * l + g.d.z * 40), I + i * 13, r); } },
    // Rayon lumineux de a à b.
    rayon(a, b, r, c = VIF[2], n = 34) { for (let i = 0; i < n; i++) { const u = (i + (g.T * 6) % 1) / n; E.boule(mix(a.x, b.x, u), mix(a.y, b.y, u), mix(a.z, b.z, u), r * (0.85 + 0.3 * Math.sin(i * 2 + g.T * 30)), c); } },
    // Immeubles en l'air : fn(j) donne la place et la taille.
    immeubles(fn, n = 14) { for (let j = 0; j < Math.min(n, epaves.length); j++) { const p = fn(j), m = epaves[j]; if (!p) continue; m.visible = true; m.position.copy(p[0]); m.scale.setScalar(p[1] ?? 0.8); m.rotation.set(g.T * (p[2] ?? 2) + j, g.T * 1.6, j); } },
    champi(p, a, s, c) { E.champignon(a, p, s, c); if (a > 0) { E.onde(p.x, p.y + 4, p.z, a * s, 1 - a * 0.4); } },
    choc(p, a, r, c = '#fff2d0') { if (a > 0 && a < 1) { E.onde(p.x, p.y + 0.2, p.z, r * a, 1 - a, c); } },
    trainee(p, v, s, c = LAVE, n = 16) { for (let i = 0; i < n; i++) { const u = i / n; E.boule(p.x + v.x * u + Math.sin(i * 3 + g.T * 20) * s * 0.3 * u, p.y + v.y * u, p.z + v.z * u, s * (1 - u * 0.8), c[Math.min(c.length - 1, Math.floor(u * c.length))]); } },
    // Dans l'espace (autour de x = 1500) : un point, un objet sculpté, puis la Terre et la Lune en [x, y, z, taille, rotation, bascule].
    X: (x = 0, y = 0, z = 0) => V(1500 + x, y, z),
    esp(n, p, s = 1, ry = 0, rx = 0, rz = 0) { const m = g.obj(n, p, s, 0, rx, rz); if (m) m.rotation.y = ry; return m; },
    monde(o) { for (const n of ['terre', 'lune']) { const a = o[n]; if (!a || (a[3] ?? 1) < 0.005) continue; const m = g.astres[n]; m.visible = true; m.position.set(a[0], a[1], a[2]); m.scale.setScalar(a[3] ?? 1); m.rotation.set(0.1, a[4] ?? 0, a[5] ?? 0); } },
    haut, astres: null,
  };
  return g;
}
export { V, C, borne, doux, hasard, GAZ, CHAUD, ECUME, CENDRE, mix, TAU };

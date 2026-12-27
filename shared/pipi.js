// Pipi Picasso : mesures, modèles de dessin et calcul du score, communs au serveur et à l'affichage.
// L et H : largeur et hauteur de la toile de neige ; VIT : vitesse du jet qui coule ; SAUTE : vitesse du viseur quand on se retient ; ELAN : vivacité des changements de direction ;
// TEMPS : secondes pour dessiner ; PLEIN et LOIN : écart à la ligne qui compte à 100 %, puis à 0 % ; PERTE : pourcentage perdu par seconde de jet à côté de la ligne ; PAS : distance entre deux points de la trace ;
// ENVIE : part de la vessie sous laquelle le jet tremble ; TREMBLE : tremblement maximal ; ARRIVEE : scène où tout le monde boit ; FIN : victoire avant le tableau des résultats.
export const PIPI = { L: 5.2, H: 4.2, VIT: 1.2, SAUTE: 2.1, ELAN: 9, TEMPS: 50, PLEIN: 0.1, LOIN: 0.3, PERTE: 9, PAS: 0.06, ENVIE: 0.45, TREMBLE: 0.1, ARRIVEE: 8.5, FIN: 8 };
export const DESSIN = 0, MUSEE = 1, VICTOIRE = 2;
export const REVELE = 0.85, dureeMusee = (n) => 1.6 + n * REVELE + 2.6; // les pourcentages tombent un par un, du dernier au premier

// ---------- Modèles : une liste de traits. y vers le haut ; tout est ensuite centré et mis à la taille de la toile ----------
const TAU = Math.PI * 2;
const arc = (x, y, r, a, b, ry = r, n = 40) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * TAU; return [x + Math.cos(t) * r, y + Math.sin(t) * ry]; }); // angles en tours
const rond = (x, y, r, ry = r) => arc(x, y, r, 0, 1, ry);
function courbe(P, ferme = false) { // courbe lisse qui passe par tous les points
  const n = P.length, at = (i) => (ferme ? P[(i + n) % n] : P[Math.max(0, Math.min(n - 1, i))]), out = [];
  for (let i = 0; i < (ferme ? n : n - 1); i++) for (let k = 0; k < 12; k++) { const t = k / 12, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
  out.push(ferme ? P[0] : P[n - 1]); return out;
}
const etoile = (x, y, r, k = 0.48) => Array.from({ length: 11 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });

const MODELES = [
  ['Le poisson', [
    courbe([[-2, 0.1], [-1.3, 0.9], [-0.2, 1.15], [0.8, 0.6], [1.3, 0.15], [2.1, 0.95], [1.85, 0], [2.1, -0.95], [1.3, -0.15], [0.8, -0.6], [-0.2, -1.1], [-1.3, -0.75]], true),
    rond(-1.15, 0.3, 0.24), courbe([[-0.5, 0.75], [-0.2, 0.05], [-0.5, -0.7]])]],
  ['La fusée', [
    [...courbe([[-0.7, -0.9], [-0.8, 0.3], [-0.5, 1.4], [0, 2.1]]), ...courbe([[0, 2.1], [0.5, 1.4], [0.8, 0.3], [0.7, -0.9]]), [-0.7, -0.9]],
    [[-0.78, -0.1], [-1.5, -0.8], [-1.45, -1.5], [-0.7, -0.9]], [[0.78, -0.1], [1.5, -0.8], [1.45, -1.5], [0.7, -0.9]],
    rond(0, 0.7, 0.34), [[-0.4, -0.95], [-0.32, -1.6], [-0.12, -1.25], [0, -1.95], [0.12, -1.25], [0.32, -1.6], [0.4, -0.95]]]],
  ['L’escargot', [
    [...courbe([[2.2, 1.25], [1.95, 0.35], [2, -0.1], [1.6, -0.35], [1.35, -0.8], [0.9, -1.2], [-0.4, -1.25], [-2.2, -1.25]])],
    [...courbe([[1.5, 1.35], [1.62, 0.6], [1.35, 0.1], [0.95, -0.6], [0.85, -1.15]])],
    Array.from({ length: 76 }, (_, i) => { const t = i / 75, a = (-0.13 + t * 2.05) * TAU, r = 1.3 * (1 - t) + 0.12; return [-0.45 + Math.cos(a) * r, 0.12 + Math.sin(a) * r]; })]],
  ['Le cactus', [
    courbe([[-0.42, -0.9], [-0.45, -0.45], [-1.2, -0.35], [-1.45, 0.3], [-1.3, 0.85], [-1.02, 0.75], [-0.95, 0.2], [-0.48, 0.1], [-0.5, 0.9], [-0.35, 1.7], [0, 1.95], [0.35, 1.7], [0.5, 0.9], [0.48, 0.45], [0.95, 0.55], [1.02, 1.1], [1.3, 1.2], [1.45, 0.65], [1.2, 0], [0.45, -0.1], [0.42, -0.9]]),
    [[-0.95, -0.9], [0.95, -0.9], [0.7, -1.95], [-0.7, -1.95], [-0.95, -0.9]]]],
  ['La couronne', [
    [[-1.7, -1.2], [-2.05, 0.85], [-1.05, -0.05], [0, 1.35], [1.05, -0.05], [2.05, 0.85], [1.7, -1.2], [-1.7, -1.2]],
    courbe([[-1.78, -0.72], [0, -0.6], [1.78, -0.72]]), rond(0, 1.65, 0.24), rond(-2.1, 1.15, 0.24), rond(2.1, 1.15, 0.24)]],
  ['L’étoile', [ // comme celle de la map : cinq branches et leurs arêtes
    etoile(0, -0.1, 2), ...[0, 1, 2, 3, 4].map((i) => { const a = Math.PI / 2 + i * TAU / 5; return [[0, -0.1], [Math.cos(a) * 1.55, -0.1 + Math.sin(a) * 1.55]]; })]],
  ['La baleine', [
    courbe([[-2, -0.35], [-1.75, 0.55], [-0.8, 0.95], [0.2, 0.7], [1, 0.05], [1.5, 0.1], [1.7, 0.6], [1.35, 1.15], [1.8, 1.05], [2.05, 0.8], [2.35, 1.05], [2.7, 1], [2.35, 0.45], [2.1, -0.35], [1.4, -1], [0, -1.2], [-1.4, -1.05]], true),
    rond(-1.3, 0.12, 0.2), courbe([[-1.98, -0.3], [-1.45, -0.55], [-0.8, -0.35]]), courbe([[-0.85, 1], [-0.85, 1.5], [-1.2, 1.85], [-1.5, 1.6]]), courbe([[-0.85, 1.4], [-0.5, 1.85], [-0.2, 1.6]])]],
  ['Le champignon', [
    [...courbe([[-2, 0], [-1.65, 1.1], [0, 1.8], [1.65, 1.1], [2, 0]]), ...courbe([[2, 0], [1, -0.25], [0, -0.3], [-1, -0.25], [-2, 0]])],
    courbe([[-0.65, -0.3], [-0.6, -1], [-0.85, -1.65], [0, -1.85], [0.85, -1.65], [0.6, -1], [0.65, -0.3]]), rond(0, 0.95, 0.38), rond(-1.15, 0.5, 0.27), rond(1.15, 0.5, 0.27)]],
  ['Le chat', [
    [...courbe([[-1.35, 0.6], [-1.6, -0.3], [-1.05, -1.2], [0, -1.5], [1.05, -1.2], [1.6, -0.3], [1.35, 0.6]]), [1.4, 1.75], [0.6, 1.1], ...courbe([[0.6, 1.1], [0, 1.18], [-0.6, 1.1]]), [-1.4, 1.75], [-1.35, 0.6]],
    rond(-0.6, 0.12, 0.23, 0.3), rond(0.6, 0.12, 0.23, 0.3), [...courbe([[-0.5, -0.65], [-0.25, -0.88], [0, -0.55]]), ...courbe([[0, -0.55], [0.25, -0.88], [0.5, -0.65]])],
    [[-1.15, -0.45], [-2.1, -0.3]], [[1.15, -0.45], [2.1, -0.3]]]],
  ['La glace', [
    [[-1.05, -0.1], [0, -2.1], [1.05, -0.1]],
    courbe([[-1.05, -0.1], [-1.3, 0.25], [-1.05, 0.6], [-0.85, 1.3], [0, 1.75], [0.85, 1.3], [1.05, 0.6], [1.3, 0.25], [1.05, -0.1], [0.55, -0.32], [0, -0.1], [-0.55, -0.32]], true),
    courbe([[-1, 0.62], [-0.5, 0.42], [0, 0.65], [0.5, 0.42], [1, 0.62]]), rond(0.1, 2, 0.25), [[-0.62, -0.92], [0.3, -0.25]], [[0.62, -0.92], [-0.3, -0.25]]]],
  ['Le voilier', [
    [[-1.9, -0.75], [1.9, -0.75], ...courbe([[1.9, -0.75], [1.4, -1.5], [0.8, -1.65]]), ...courbe([[0.8, -1.65], [-0.8, -1.65], [-1.3, -1.5], [-1.9, -0.75]])],
    [[0, -0.75], [0, 2]], [...courbe([[0.12, 1.8], [1.15, 0.8], [1.6, -0.45]]), [0.12, -0.45]], [...courbe([[-0.12, 1.4], [-0.75, 0.5], [-1.2, -0.45]]), [-0.12, -0.45]]]],
];

const longueur = (t) => { let l = 0; for (let i = 1; i < t.length; i++) l += Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); return l; };
function regulier(t, pas) { // points à intervalle régulier le long d'un trait
  const L = longueur(t), n = Math.max(2, Math.round(L / pas)), out = [t[0]]; let i = 1, fait = 0;
  for (let k = 1; k < n; k++) { const but = L * k / n; for (;;) { const d = Math.hypot(t[i][0] - t[i - 1][0], t[i][1] - t[i - 1][1]); if (fait + d >= but || i === t.length - 1) { const u = d ? Math.min(1, (but - fait) / d) : 0; out.push([t[i - 1][0] + (t[i][0] - t[i - 1][0]) * u, t[i - 1][1] + (t[i][1] - t[i - 1][1]) * u]); break; } fait += d; i++; } }
  out.push(t.at(-1)); return out;
}
// Dessins prêts à l'emploi : nom, traits, points du modèle et longueur totale.
export const DESSINS = MODELES.map(([nom, T]) => {
  const xs = T.flat().map((p) => p[0]), ys = T.flat().map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), s = Math.min((PIPI.L - 0.9) / (x1 - x0), (PIPI.H - 0.8) / (y1 - y0));
  const traits = T.map((t) => regulier(t.map(([x, y]) => [(x - (x0 + x1) / 2) * s, (y - (y0 + y1) / 2) * s]), 0.05));
  return { nom, traits, points: traits.flat(), longueur: traits.reduce((a, t) => a + longueur(t), 0) };
});
export const vessie = (d) => DESSINS[d].longueur / (PIPI.VIT * 0.5) + 2; // secondes de jet : de quoi finir le dessin, pas d'arroser toute la toile

// ---------- Score ----------
const note = (d) => Math.max(0, Math.min(1, (PIPI.LOIN - d) / (PIPI.LOIN - PIPI.PLEIN)));
// Le score monte avec la part du modèle recouverte, et descend tant que le jet coule à côté de la ligne. Ce qui est perdu ne revient pas.
export class Copie {
  constructor(d) { this.P = DESSINS[d].points; this.pres = new Float32Array(this.P.length).fill(9); this.perdu = 0; }
  goutte(x, y) {
    for (let i = 0; i < this.P.length; i++) { const d = Math.hypot(this.P[i][0] - x, this.P[i][1] - y); if (d < this.pres[i]) this.pres[i] = d; }
  }
  coule(x, y, dt) { // dt secondes de jet à cet endroit ; rend l'écart : 0 sur la ligne, 1 complètement à côté
    let m = 9; for (const p of this.P) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < m) m = d; } const e = 1 - note(m); this.perdu += PIPI.PERTE * e * dt; return e;
  }
  get couvert() { let s = 0; for (const d of this.pres) s += note(d); return s / this.P.length; }
  get score() { return Math.max(0, 100 * this.couvert - this.perdu); }
}
// Tremblement du jet : k de 0 (tranquille) à 1 (vessie vide).
export const tremble = (t, g, k) => { const a = PIPI.TREMBLE * k * k; return [a * (Math.sin(t * 13 + g) + 0.6 * Math.sin(t * 23.7 + g * 2)) / 1.6, a * (Math.sin(t * 15.3 + g * 3) + 0.6 * Math.sin(t * 21.1 + g)) / 1.6]; };

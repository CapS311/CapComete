// Caddie qui rit : mesures utilisées à la fois par le serveur et l'affichage.
// d : mètres parcourus depuis le haut du parking (à l'écran, z = -d) ; x : de gauche à droite.
// L : façade du magasin ; BORD : jusqu'où va le caddie sur les côtés ; RC : rayon du caddie ; POUSSE : vitesse de départ, VMAX : vitesse visée en bas, MONTE : vitesse gagnée par seconde ;
// VLAT : vitesse de côté au maximum, MOU : réactivité (petit = il glisse) ; TIRE : force de la roue tordue au départ et à pleine vitesse, SECOUE : part qui va et vient ;
// COUP : secondes où la roue file droit après un coup de pied, RECHARGE : secondes entre deux coups de pied ; SONNE : secondes sans commandes après une mamie ; GLISSE : dans une flaque ; VOL : saut sur un dos-d'âne ;
// RAYONS : nombre de rayons, LARGE : largeur d'un rayon ; ARRIVEE : ouverture ; FIN : scène d'arrivée ; MAX : durée la plus longue.
export const CADDIE = { L: 124, BORD: 7.3, RC: 0.75, POUSSE: 5, VMAX: 14.5, MONTE: 2.1, VLAT: 7, MOU: 3.6, TIRE: [2, 4.8], SECOUE: 0.45, COUP: 1.1, RECHARGE: 2.6, SONNE: 0.55, GLISSE: 0.8, VOL: 0.62, RAYONS: 6, LARGE: 2.5, ARRIVEE: 4.4, FIN: 3.8, MAX: 40 };
export const PLOT = 0, MAMIE = 1, FLAQUE = 2, DOS = 3;
export const RAYON = [0.38, 0.5, 1.05, 0]; // rayon de chaque obstacle
export const xRayon = (i) => (i - (CADDIE.RAYONS - 1) / 2) * CADDIE.LARGE;
export const rayonDe = (x) => Math.max(0, Math.min(CADDIE.RAYONS - 1, Math.round(x / CADDIE.LARGE + (CADDIE.RAYONS - 1) / 2)));
// Hauteur du sol : un palier en haut, la grande pente, puis le plat devant le magasin.
const PENTE = 0.15, HAUT = 5, BAS = 108, COURBE = 9;
const rampe = (d) => (d <= 0 ? 0 : d >= COURBE ? d - COURBE / 2 : (d * d) / (2 * COURBE));
export const sol = (d) => -PENTE * (rampe(d - HAUT) - rampe(d - BAS));
// Tirage reproductible : la même graine donne la même piste au serveur et à l'écran.
const hasard = (g) => () => { g = (g + 0x6d2b79f5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Obstacles : { k, d, x } ; une mamie a aussi a et b (bornes de sa promenade), v (sa vitesse) et p (son départ).
export function piste(graine) {
  const r = hasard(graine), l = [], B = CADDIE.BORD; let avant = -1, trou = 0;
  for (let d = 17; d < CADDIE.L - 10; d += 8.4 + r() * 1.8) {
    let k; do k = Math.floor(r() * 4); while (k === avant); if (d > CADDIE.L - 20) k = 1; avant = k;
    if (k === 0) { // barrage de plots, avec un seul passage, jamais au même endroit
      let g; do g = (r() * 2 - 1) * (B - 1.8); while (Math.abs(g - trou) < 2.4); trou = g; for (let x = -B; x <= B + 0.01; x += 1.46) if (Math.abs(x - g) > 1.75) l.push({ k: PLOT, d: d + (r() - 0.5) * 0.7, x });
    } else if (k === 1) { // une ou deux mamies qui traversent
      const n = d > CADDIE.L - 20 || r() < 0.45 + d / 300 ? 2 : 1; for (let i = 0; i < n; i++) { const w = 3 + r() * 1.5, c = n === 1 ? (r() * 2 - 1) * 2.5 : (i ? 3.6 : -3.6); l.push({ k: MAMIE, d: d + i * 1.6, x: c, a: Math.max(-B, c - w), b: Math.min(B, c + w), v: 1.3 + r() * 0.9, p: r() * 20 }); }
    } else if (k === 2) { const s = r() < 0.5 ? -1 : 1; for (let i = 0; i < 3; i++) l.push({ k: FLAQUE, d: d + i * 1.5 - 1.5, x: s * (5.2 - i * 4.4) + (r() - 0.5) * 1.6 }); }
    else { l.push({ k: DOS, d, x: 0 }); const g = (r() * 2 - 1) * 5; for (const e of [-1, 1]) l.push({ k: PLOT, d: d + 5.4, x: Math.max(-B, Math.min(B, g + e * 0.75)) }); }
  }
  return l;
}
// Position d'une mamie à l'heure t, et le sens où elle marche.
export function mamie(o, t) { const w = o.b - o.a, u = (o.p + Math.max(0, t) * o.v) % (2 * w); return u < w ? [o.a + u, 1] : [o.b - (u - w), -1]; }

// Tous à la baille ! : mesures et mécanismes utilisés à la fois par le serveur et l'affichage.
// Le parcours traverse une baignoire géante. d : distance depuis le départ, vers le fond de l'image (z = Z0 - d) ; x : vers la droite ; y : hauteur, l'eau est à EAU.
// Tout ce qui bouge ne dépend que de l'heure t : serveur et écrans tombent toujours d'accord.
// V : vitesse de course ; SAUT et G : saut ; REBOND : élan donné par une bouée ; APPUI : un appui en l'air compte encore ce temps ; BORD : saut encore permis juste après avoir quitté le bord ;
// NOYE : secondes dans l'eau ; REPIT : protection au retour ; RESTE : secondes laissées aux autres après la première arrivée ; FIN : durée de la scène de victoire ; MAX : durée la plus longue ; DEBUT : bout de la plateforme de départ (les distances partent d'avant zéro).
export const BAIN = { Z0: 62, V: 6.4, SAUT: 9.2, G: 24, REBOND: 11.6, APPUI: 0.13, BORD: 0.1, EAU: -2.6, NOYE: 1.1, REPIT: 1.4, RESTE: 15, FIN: 5, MAX: 120, DEBUT: -27, LIGNE: 119,
  COUP: { PORTEE: 2, RECHARGE: 2, POUSSE: 8.5, KO: 0.35, REPIT: 1.4 } };
const PI = Math.PI, alea = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7 + 7.7) * 43758.5453; return v - Math.floor(v); };

// Plateformes fixes : de d0 à d1, demi-largeur w, hauteur y (y2 au bout si elle monte). cp : point de passage numéro n.
export const ILES = [
  { nom: 'depart', d0: -27, d1: -17.4, w: 7.5, y: 0, cp: 0 },
  { nom: 'eponge0', d0: -1.9, d1: 4.6, w: 6, y: 0, cp: 1 },
  { nom: 'eponge1', d0: 26.5, d1: 33, w: 6, y: 0, cp: 2 },
  { nom: 'corniche', d0: 33, d1: 50, w: 1.6, y: 0 },
  { nom: 'eponge2', d0: 50, d1: 56, w: 6, y: 0, cp: 3 },
  { nom: 'ilot', d0: 67.5, d1: 72, w: 5, y: 0 },
  { nom: 'eponge3', d0: 88, d1: 94, w: 6, y: 0, cp: 4 },
  { nom: 'pente', d0: 94, d1: 116, w: 5.5, y: 0, y2: 5.5 },
  { nom: 'arrivee', d0: 116, d1: 128, w: 7.5, y: 5.5 },
];
export const POINTS = ILES.filter((i) => i.cp !== undefined);
export const PENTE = ILES.find((i) => i.nom === 'pente');
export const ETAPES = [-17.4, 4.6, 33, 56, 72, 94]; // début de chacun des obstacles

// 1. Petites éponges : trois rangées qui glissent de gauche à droite, une sur deux à l'envers, et emportent ceux qui sont dessus.
export const BARRE = { W: 2.6, L: 1.55, VA: 1.9, V: 1.15 }, RANGS = [-14.3, -9.65, -5], BARRES = RANGS.flatMap((d, r) => [-3.6, 3.6].map((x) => ({ d, x, r })));
export const barre = (r, t) => (r % 2 ? -1 : 1) * BARRE.VA * Math.sin(BARRE.V * t + r * 0.6); // écart de la rangée, vers la droite
export const vBarre = (r, t) => (r % 2 ? -1 : 1) * BARRE.VA * BARRE.V * Math.cos(BARRE.V * t + r * 0.6);

// 2. Bouées : on rebondit dessus tout seul.
export const RB = 1.5, BOUEES = [[8.2, [-5.4, -1.8, 1.8, 5.4]], [12.9, [-3.6, 0, 3.6]], [17.6, [-5.4, -1.8, 1.8, 5.4]], [22.3, [-3.6, 0, 3.6]]].flatMap(([d, l], r) => l.map((x) => ({ d, x, r })));
export const bouee = (i, t) => { const b = BOUEES[i]; return [b.x + Math.sin(t * 0.8 + b.r * 1.9) * (b.r ? 0.8 : 0), Math.sin(t * 1.7 + i * 2.3) * 0.09]; }; // x, hauteur

// 3. Gants de ménage : ils frémissent, puis frappent en travers de la corniche. e : sortie de 0 à 1 ; f : frémissement.
export const GANTS = [0, 1, 2, 3, 4, 5].map((i) => 35.6 + i * 2.35), GANT = { T: 2.3, FREMIT: 0.5, SORT: 0.11, TIENT: 0.28, RENTRE: 0.5, L: 0.62 };
export const gant = (i, t) => {
  const c = Math.floor(t / GANT.T), s = t - c * GANT.T - alea(i, c) * (GANT.T - 1.4); if (c < 1 || s < 0) return { e: 0, f: 0 };
  if (s < GANT.FREMIT) return { e: 0, f: s / GANT.FREMIT }; let u = s - GANT.FREMIT; if (u < GANT.SORT) return { e: u / GANT.SORT, f: 1 };
  u -= GANT.SORT; if (u < GANT.TIENT) return { e: 1, f: 0 }; u -= GANT.TIENT; return { e: Math.max(0, 1 - u / GANT.RENTRE), f: 0 };
};

// 4. Rouleaux-brosses : ils tournent dans un sens, puis dans l'autre.
export const ROULEAUX = [-3.6, 0, 3.6], ROULEAU = { R: 1.25, d0: 56, d1: 67.5, V: 2.9 };
export const roule = (j, t) => ROULEAU.V * Math.tanh(3 * Math.sin(t * 0.72 + j * 2.1)); // vitesse du dessus, vers la droite

// 5. Savon rond : deux brosses à dents tournent autour du flacon.
export const SAVON = { d: 80, r: 6.4, POST: 1.15, H: 0.72, L: 0.33, BRAS: 6.1 };
export const brosse = (t) => 1.55 * t - 0.7 * Math.cos(0.5 * t); // angle, de x vers le fond ; il ne revient jamais en arrière
export const vBrosse = (t) => 1.55 + 0.35 * Math.sin(0.5 * t);

// 6. Pente savonneuse : les rouleaux de papier tombent en haut, dévalent, puis fondent en bas. n : nombre de joueurs.
export const PAPIER = { V: 6.6, R: 0.62, W: 1.5, TOMBE: 0.45, HAUT: 114.4, BAS: 94.6, GLISSE: 1.1 };
export const papiers = (t, n) => { const T = n > 4 ? 0.8 : 1.05, vie = PAPIER.TOMBE + (PAPIER.HAUT - PAPIER.BAS) / PAPIER.V, l = []; for (let k = Math.max(0, Math.ceil((t - vie) / T)); k * T <= t; k++) { const s = t - k * T; l.push({ k, x: (alea(k, 3) * 2 - 1) * 3.9, d: PAPIER.HAUT - Math.max(0, s - PAPIER.TOMBE) * PAPIER.V, h: Math.max(0, 1 - s / PAPIER.TOMBE) * 5 }); } return l; };

export const hauteurIle = (i, d) => i.y + (i.y2 ? (i.y2 - i.y) * Math.max(0, Math.min(1, (d - i.d0) / (i.d1 - i.d0))) : 0);
// Sol sous un point : { y, sorte, i } ou null. sorte : 'ile', 'barre', 'bouee', 'rouleau', 'savon'.
export function sol(x, d, t) {
  let m = null; const voir = (y, sorte, i) => { if (!m || y > m.y) m = { y, sorte, i }; };
  ILES.forEach((s, i) => { if (d >= s.d0 && d <= s.d1 && Math.abs(x) <= s.w) voir(hauteurIle(s, d), 'ile', i); });
  if (d < -1.9) BARRES.forEach((b, i) => { if (Math.abs(d - b.d) <= BARRE.L && Math.abs(x - b.x - barre(b.r, t)) <= BARRE.W) voir(0, 'barre', i); });
  if (d > 5 && d < 25) BOUEES.forEach((b, i) => { if (Math.abs(d - b.d) < RB) { const [bx, by] = bouee(i, t); if (Math.hypot(x - bx, d - b.d) < RB) voir(by, 'bouee', i); } });
  if (d > ROULEAU.d0 && d < ROULEAU.d1) ROULEAUX.forEach((rx, j) => { const e = x - rx; if (Math.abs(e) < ROULEAU.R * 0.93) voir(Math.sqrt(ROULEAU.R ** 2 - e * e) - ROULEAU.R, 'rouleau', j); });
  if (Math.hypot(x, d - SAVON.d) < SAVON.r) voir(0, 'savon', 0);
  return m;
}

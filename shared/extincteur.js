// Extincteur Express : mesures, rue et trajectoires communes au serveur et à l'affichage.
// Repère : l'avenue file vers z négatif. d : distance parcourue (z = -d) ; x : écart sur le côté ; y : hauteur au-dessus de la route.
// TOIT : hauteur du toit de départ ; BORD : place du bord du toit ; LARGE : écart maximal sur le côté ; ARRIVEE : ouverture, avant le décompte ; SECOUE : secondes pour secouer ; PLEIN : appuis pour une charge pleine ;
// PRET : demi-tour et explosion avant un vol ; APRES : pause après l'arrêt ; FATIGUE : secondes de vol après lesquelles chaque rebond coûte cher ; MAXI : durée maximale d'un vol ; FINALE : scène du gagnant, courte (CapS trouvait l'ancienne, de 33 s, beaucoup trop longue).
export const EXT = {
  TOIT: 30, BORD: 0, LARGE: 12.2, G: 22, ARRIVEE: 10.5, SECOUE: 6.5, PLEIN: 52, PRET: 3, APRES: 3, FATIGUE: 11.5, MAXI: 19, FINALE: 9,
  V0: 25, V1: 19, H0: 7, H1: 5, VMAX: 52, COTE: 13,
  APPUI: 0.5, TOT: 0.24, PILE: 0.09, SOL: 0.13, // rebond : appui pris en compte, bon, parfait, puis temps passé au sol (secondes)
  STOP: 9, FREIN: 9, SOUFFLE_V: 8, SOUFFLE_H: 10,
};
export const SECOUER = 0, PRET = 1, VOL = 2, APRES = 3, FINALE = 4;
export const RATE = 0, BON = 1, PARFAIT = 2;
// Rebond selon l'appui : part de vitesse gardée, vitesse ajoutée, élan vers le haut.
export const REBONDS = [[0.66, 0, 8.5], [0.92, 0, 13], [1, 2, 15.5]];
export const charge = (n) => Math.min(1, n / EXT.PLEIN) ** 0.85;
export const depart = (c) => ({ v: EXT.V0 + EXT.V1 * c, vy: EXT.H0 + EXT.H1 * c });

// Ce qu'on croise. w : demi-largeur ; l : demi-longueur ; bas, haut : hauteurs ; choc : vitesse gardée ; saute : [élan, vitesse] quand on tombe dessus.
export const OBJETS = [
  { nom: 'taxi', w: 1.15, l: 2.4, bas: 0, haut: 1.75, choc: 0.55, saute: [18.5, 3], mot: 'Taxi !' },
  { nom: 'voiture', w: 1.1, l: 2.2, bas: 0, haut: 1.6, choc: 0.55, saute: [12, 0], mot: 'Sur le capot !' },
  { nom: 'bus', w: 1.5, l: 5.4, bas: 0, haut: 3.5, choc: 0.42, saute: [14, 1], mot: 'Terminus !' },
  { nom: 'panneau', w: 1.1, l: 0.25, bas: 0, haut: 3.3, choc: 0.72, saute: null, mot: 'Bong !' },
  { nom: 'feu', w: 5.2, l: 0.4, bas: 5, haut: 7.1, choc: 0.68, saute: null, mot: 'Feu rouge !' },
  { nom: 'canape', w: 3.3, l: 0.8, bas: 0, haut: 2.1, choc: 0.5, saute: [19, 3], mot: 'Attention au canapé !' },
  { nom: 'trampoline', w: 1.7, l: 1.7, bas: 0, haut: 0.95, choc: 1, saute: [21, 4], mot: 'Boing !' },
  { nom: 'auvent', w: 1.7, l: 3, bas: 2.9, haut: 3.7, choc: 0.75, saute: [18, 3], mot: 'Hop, l’auvent !' },
  { nom: 'hotdog', w: 1, l: 1.3, bas: 0, haut: 2.2, choc: 0.6, saute: [17, 2], mot: 'Saucisses pour tous !' },
];
export const [TAXI, VOITURE, BUS, PANNEAU, FEU, CANAPE, TRAMPOLINE, AUVENT, HOTDOG] = OBJETS.map((_, i) => i);

export const hasard = (g, i, k = 0) => { let h = Math.imul(g ^ Math.imul(i + 11, 374761393) ^ Math.imul(k + 5, 668265263), 1274126177); h ^= h >>> 13; h = Math.imul(h, 1103515245); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
// PAS : longueur d'un tronçon d'avenue. Chaque tronçon a un carrefour à son début, avec le feu et le passage piéton.
export const PAS = 60, VOIES = [-7.2, -2.5, 2.5, 7.2];
const troncons = new Map();
// Objets du tronçon i de la rue g : [numéro, sorte, x, d au début du vol, vitesse]. La même rue pour tout le monde.
export function rue(g, i) {
  const cle = `${g}:${i}`; let l = troncons.get(cle); if (l) return l; if (troncons.size > 400) troncons.clear(); l = []; const h = (k) => hasard(g, i, k), base = i * PAS; let n = 0;
  const mets = (sorte, x, d, v = 0) => l.push([i * 100 + n++, sorte, x, d, v]);
  if (i >= 0) {
    if (i > 0 && h(1) < 0.75) mets(FEU, (h(2) < 0.5 ? -1 : 1) * 4.6, base + 3);
    // Quatre rangées d'obstacles, avec toujours au moins deux voies libres.
    for (let r = 0; r < 4; r++) {
      const d = base + 11 + r * 13 + h(10 + r) * 4, voie = Math.floor(h(20 + r) * 4), k = h(30 + r), x = VOIES[voie]; if (i === 0 && r < 2) continue;
      if (k < 0.2) mets(TAXI, x, d, x > 0 ? 7 : -7); else if (k < 0.4) mets(VOITURE, x, d, x > 0 ? 8 : -8); else if (k < 0.53) mets(BUS, x, d, x > 0 ? 5 : -5); else if (k < 0.66) mets(CANAPE, voie < 2 ? -4.6 : 4.6, d); else if (k < 0.78) mets(TRAMPOLINE, x, d); else if (k < 0.89) mets(HOTDOG, x < 0 ? -10.8 : 10.8, d); else mets(PANNEAU, x, d);
      if (h(40 + r) < 0.42) { const autre = (voie + 2) % 4; mets(h(50 + r) < 0.55 ? VOITURE : TAXI, VOIES[autre], d + 3, VOIES[autre] > 0 ? 8 : -8); }
    }
    for (const c of [-1, 1]) for (let r = 0; r < 2; r++) if (h(60 + r + c * 3) < 0.55) mets(AUVENT, c * 11.7, base + 21 + r * 22);
    if (h(70) < 0.6) mets(PANNEAU, (h(71) < 0.5 ? -1 : 1) * 9.6, base + 8 + h(72) * 40);
  }
  troncons.set(cle, l); return l;
}
// Objets proches de d à l'heure T du vol. Les voitures roulent, donc on regarde un peu plus loin.
export function autour(g, d, T, avant, apres, fn) {
  for (let i = Math.max(0, Math.floor((d - avant - 170) / PAS)), fin = Math.floor((d + apres + 170) / PAS); i <= fin; i++) for (const o of rue(g, i)) { const od = o[3] + o[4] * T; if (od > d - avant - 6 && od < d + apres + 6) fn(o, od); }
}
// Endroit où finit un vol, selon la distance : une benne, une fontaine, ou un arrêt avec les honneurs.
export const fin = (d) => (d < 230 ? 0 : d < 380 ? 1 : 2);
// Places sur le toit pendant qu'on secoue, dos à la caméra.
export function places(n) {
  const rang = (k, z, e) => Array.from({ length: k }, (_, i) => [(i - (k - 1) / 2) * e, z]);
  if (n <= 4) return rang(n, 3.2, 2.3); const a = Math.ceil(n / 2); return [...rang(a, 2.6, 2.3), ...rang(n - a, 5.1, 2.3)].map(([x, z], i) => [x + (n % 2 === 0 && i >= a ? 1.1 : 0) - (n % 2 === 0 ? 0.55 : 0), z]);
}

// Vent de face : mesures communes au serveur et à l'affichage.
// Chacun est allongé sur le dos, tête vers le fond (z négatif), pieds vers la mer (la caméra). Les corps sont G fois plus grands que sur le plateau.
// VOL : vitesse vers le haut et GRAVITE : la durée de vol est presque toujours la même, donc le vent décale toujours autant, que l'on crache près ou loin ;
// SOUFFLE : poussée par km/h de vent ; PORTEE : distance à pleine puissance, sans vent ; CHARGE : secondes pour remplir la jauge, qui redescend ensuite ; RECHARGE : le temps de refaire de la salive ;
// DUREE : secondes de jeu ; ANNONCE : secondes avant un changement où le prochain vent se montre ; FONDU : durée du changement ;
// FIN : scène de fin, avec le vainqueur aux points ; ARRIVEE : scène d'ouverture, avant le décompte.
export const VENT = { G: 1.4, VOL: 8.5, GRAVITE: 10, SOUFFLE: 0.052, PORTEE: 7.5, CHARGE: 1.5, RECHARGE: 0.55, MINI: 0.05, DUREE: 60, ANNONCE: 3.2, FONDU: 0.6, FIN: 4.2, ARRIVEE: 12.5, SOI: -1 };
export const T_VOL = 2 * VENT.VOL / VENT.GRAVITE;
// Zones du corps. haut : hauteur du dessus, en unités du personnage.
export const ZONES = [{ nom: 'Tête', points: 5, haut: 0.62 }, { nom: 'Maillot', points: 5, haut: 0.5 }, { nom: 'Ventre', points: 2, haut: 0.5 }, { nom: 'Bras', points: 1, haut: 0.3 }, { nom: 'Pieds', points: 1, haut: 0.36 }];
export const TETE = 0, MAILLOT = 1, VENTRE = 2, BRAS = 3, PIEDS = 4, MILIEU = 0.95, BOUCHE = 1.3;
const rond = (x, s, cx, cs, rx, rs) => ((x - cx) / rx) ** 2 + ((s - cs) / rs) ** 2 <= 1;
// Zone touchée à l'endroit (x, s) d'un corps : x vers la droite, s des pieds (0) à la tête (1,8). -1 : à côté.
export function zone(x, s) {
  if (rond(x, s, 0, 1.45, 0.38, 0.4)) return TETE;
  if (rond(x, s, 0, 0.55, 0.2, 0.17)) return MAILLOT;
  if (Math.abs(x) < 0.29 && s >= 0.5 && s < 1.15) return VENTRE;
  if (Math.abs(x) < 0.52 && s >= 0.5 && s < 1.1) return BRAS;
  if (Math.abs(x) < 0.29 && s > -0.06 && s < 0.5) return PIEDS;
  return -1;
}
// Du monde vers le corps d'un joueur couché en (px, pz), et l'inverse.
export const surCorps = (px, pz, x, z) => [(x - px) / VENT.G, MILIEU - (z - pz) / VENT.G];
export const duCorps = (px, pz, x, s) => [px + x * VENT.G, pz + (MILIEU - s) * VENT.G];
export const bouche = (px, pz) => duCorps(px, pz, 0, BOUCHE);
export const H_BOUCHE = 0.64 * VENT.G;
// Serviettes : une rangée jusqu'à quatre, deux rangées décalées ensuite.
export function serviettes(n) {
  const rang = (k, z, d, e) => Array.from({ length: k }, (_, i) => [(i - (k - 1) / 2) * e + d, z]);
  if (n <= 4) return rang(n, 0, 0, n === 2 ? 3.2 : 3);
  const a = Math.floor(n / 2), b = n - a; return [...rang(b, -1.95, b === a ? -0.75 : 0, 3), ...rang(a, 1.95, b === a ? 0.75 : 0, 3)];
}

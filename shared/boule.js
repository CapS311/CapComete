// Gare à la boule : mesures utilisées à la fois par le serveur et l'affichage.
// x va vers la droite, z vers le bas de la pente (vers la caméra). Tout est compté à partir du centre de la boule, qui avance de c.
// Tout le monde court à la même vitesse : l'avance sur la boule ne fait que baisser, à chaque choc.
// PENTE : inclinaison (radians) ; LATERAL : vitesse de côté ; AVANCE : avance sur la boule au départ ; CHOC et CHOC_JARRE : avance perdue sur un obstacle ; BLOC : secondes sans contrôle après un choc ; GRACE : protection ensuite ;
// SAUT et GRAVITE : saut court et vif ; SEUIL : hauteur des pieds pour passer au-dessus d'un obstacle bas ; APPUI : un appui en l'air compte encore pendant ce temps ;
// FEU : seconde où la boule s'enflamme ; GAIN : avance qu'elle reprend ensuite à tout le monde, par seconde ;
// COUP : portée de côté et en profondeur, secondes avant le suivant, poussée de côté, avance perdue, secondes d'étourdissement, puis de protection.
export const BOULE = { PENTE: 0.21, LATERAL: 7.6, AVANCE: 5, CHOC: 2.6, CHOC_JARRE: 1, BLOC: 0.3, GRACE: 0.7, SAUT: 8.4, GRAVITE: 27, SEUIL: 0.5, APPUI: 0.16, FEU: 40, GAIN: 0.12,
  COUP: { COTE: 2.1, PROF: 2.4, RECHARGE: 1.6, POUSSE: 9, PERTE: 0.45, KO: 0.3, REPIT: 1.8 } };
// Obstacles : demi-largeur, demi-profondeur ; haut : on ne peut pas sauter par-dessus.
export const OBSTACLES = [{ nom: 'rocher', w: 0.8, p: 0.7 }, { nom: 'colonne', w: 1.9, p: 0.55 }, { nom: 'jarre', w: 0.5, p: 0.5 }, { nom: 'tete', w: 1.25, p: 0.95, haut: true }];
const doux = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
export const demiPiste = (n) => (n < 4 ? 4.6 : n < 6 ? 5.4 : 7); // demi-largeur au départ selon le nombre de joueurs
export const largeur = (z, X) => X * (1 - 0.36 * doux(z / 950)); // la piste se resserre avec la distance
export const rayon = (X) => X * 1.06; // rayon de la boule ; elle s'enfonce un peu dans le sable (centre à 0,72 rayon du sol)
export const HAUTEUR = 0.72;
const nez = (X) => { const R = rayon(X); return Math.sqrt(R * R - (R * HAUTEUR - 1.2) ** 2); };
export const front = (x, X) => nez(X) * Math.sqrt(Math.max(0.2, 1 - (x / (1.35 * X)) ** 2)); // avant de la boule à hauteur de personnage
// Vitesse de la descente, la même pour tous : elle monte sans arrêt.
export const vitesse = (t) => (11 + 0.24 * t) * Math.min(1, t / 1.2);

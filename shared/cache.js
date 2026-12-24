// Cache-cache à la ferme : réglages communs au serveur et à l'affichage.
export const CACHER = 0, COURSE = 1, RIDEAU = 2, CHERCHER = 3, FOUILLE = 4, FIN = 5;
export const CACHE = {
  CHANCES: 3,
  ARRIVEE: 5.2, // scène d'ouverture
  DUREE: [10, 1.9, 1.3, 9, 3.7, 6], // durée la plus longue de chaque étape, en secondes
  AVANCE: 1, // tout le monde a choisi : on n'attend pas la fin du temps
  BRUIT: 1.15, // une cachette remue toutes les BRUIT secondes pendant que le chercheur réfléchit
  // Part des bruits qui viennent à coup sûr d'une cachette occupée, selon le nombre de joueurs cachés ; les autres sont dus au vent ou aux poules.
  // Plus il y a de monde à trouver en 3 chances, plus les cachettes se trahissent.
  VRAI: [0, 0, 0.1, 0.2, 0.42, 0.72, 1, 1],
  OUVRE: 1.25, // moment où la cachette s'ouvre pendant une fouille
};
// x, z : place dans la cour ; haut : sommet du saut pour y entrer ; fond : hauteur où l'on disparaît ; r : rayon.
export const CACHETTES = [
  { id: 'meule', nom: 'la meule de foin', x: -9.6, z: -0.6, haut: 1.9, fond: 0.7, r: 2.1 },
  { id: 'cabane', nom: 'la cabane au fond du jardin', x: -5.2, z: -4.6, haut: 0.35, fond: 0.3, r: 1.7 },
  { id: 'puits', nom: 'le puits', x: 0, z: -6, haut: 2.7, fond: -1.6, r: 1.8 },
  { id: 'poulailler', nom: 'le poulailler', x: 5.4, z: -4.6, haut: 3.6, fond: 0.7, r: 2.1 },
  { id: 'tonneau', nom: 'le tonneau géant', x: 9.6, z: -0.6, haut: 3.6, fond: 0.2, r: 1.7 },
];
export const CHERCHEUR = [0, 4.6]; // là où il compte
// Places dans la cour pendant qu'on choisit : une ou deux rangées.
export function cour(n) {
  const devant = n > 4 ? Math.ceil(n / 2) : n;
  return Array.from({ length: n }, (_, i) => { const a = i < devant, k = a ? i : i - devant, m = a ? devant : n - devant; return [(k - (m - 1) / 2) * 1.75, a ? 1 : -0.9]; });
}

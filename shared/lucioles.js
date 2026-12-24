// Chasse aux lucioles : mesures utilisées à la fois par le serveur et l'affichage.
// BORD : rayon de la feuille où l'on court ; FLEUR : rayon du lotus du milieu, infranchissable ; TEMPS : durée de la chasse ; NUEE : dernières secondes, avec beaucoup plus de lucioles ; FIN : scène de victoire ; ARRIVEE : ouverture.
// MAX : lucioles portées à la fois ; BOUQUET : points en plus quand on en rapporte MAX d'un coup ; REINE : points de la reine des lucioles, REINES : heures où elle sort ; LOURD : vitesse perdue par luciole portée ;
// LANTERNE : place (x, à droite et à gauche) et rayon où l'on dépose ; TOUCHE : distance pour attraper à la main ;
// FILET : portée, ouverture (1 = droit devant, -1 = tout autour) et recharge ; FUITE : distance où une luciole prend peur, puis vitesses au calme, en fuite, et celle de la reine.
export const LUCIOLES = { BORD: 9.3, FLEUR: 1.35, TEMPS: 45, NUEE: 10, FIN: 5.4, ARRIVEE: 5, MAX: 5, BOUQUET: 2, REINE: 3, REINES: [11, 24, 36], LOURD: 0.055,
  LANTERNE: { X: 7.4, R: 1.9 }, TOUCHE: 0.72, FILET: { R: 2.1, CONE: 0.15, RECHARGE: 0.8 }, FUITE: { R: 1.9, CALME: 1, VITE: 2.7, REINE: 4 } };
// Grenouilles gourmandes : angle autour de la feuille (0 = vers la caméra), dans l'ordre des couleurs de blender/lucioles.py ; R : distance au centre.
export const GRENOUILLES = { R: 11.3, A: [0.62, -0.62, 2.5, -2.5],
  // DEBUT : premier coup de langue ; PAUSE : secondes entre deux, au début puis à la fin ; VISE : elle suit sa proie, FIXE : elle ne bouge plus ; TIRE, RENTRE : aller et retour de la langue ; L : longueur, LARGE : demi-largeur ; KO : étourdissement
  DEBUT: 6, PAUSE: [4.2, 1.8], VISE: 0.85, FIXE: 0.5, TIRE: 0.2, RENTRE: 0.45, L: 11.5, LARGE: 0.78, KO: 1 };
// Lucioles en vol, selon le nombre de joueurs.
export const combien = (n, nuee) => (nuee ? 8 + n * 2 : 4 + n);

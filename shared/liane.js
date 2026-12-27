// Lâche pas la liane ! : mesures communes au serveur et à l'affichage.
// Vue de côté : on part de la gauche et on s'envole vers la droite (x positif). Le grand arbre est en x = 0 ; tout le monde se balance et vole dans le plan z = Z.
// ARRIVEE : ouverture ; GRIMPE : saut de la plateforme à la branche ; PRET : attente avant le départ automatique ; TENUE : secondes avant que la liane craque ; CRAC : dernières secondes, où elle prévient ;
// LIT : pause pour lire la distance ; FIN : petite scène de victoire.
// PIVOT : hauteur où la liane est nouée ; L : du nœud au milieu du corps ; CORDE : du nœud aux mains ; DEPART : angle de la branche ; MAXI : angle le plus haut ; G : pesanteur du balancement ; FROTTE : ce que la première descente fait perdre (liane molle), puis le reste ;
// POUSSE : élan gagné en poussant dans le sens du mouvement (perdu dans l'autre) ; VOL : pesanteur du vol ; SOL : hauteur du corps quand il touche ; METRE : mètres affichés par unité ; RECORD : record de départ.
export const LIANE = { ARRIVEE: 3.6, GRIMPE: 1.2, PRET: 2.6, TENUE: 9.7, CRAC: 2.6, LIT: 1.9, FIN: 3.6, PIVOT: 11.4, L: 7.2, CORDE: 6, DEPART: -1.69, MAXI: 1.71, G: 28, FROTTE: [0.9, 0.03], POUSSE: 0.34, VOL: 13, SOL: 0.5, METRE: 4.3, RECORD: 147, Z: 4.5, PLATEFORME: 5 };
// Place d'attente du i-ième sauteur, en arc autour du tronc, face à la caméra : [x, z].
export const attente = (i, n) => { const a = n < 2 ? -0.5 : -1.15 + 2.3 * i / (n - 1); return [Math.sin(a) * 2.75, Math.cos(a) * 2.2]; };
// Position du milieu du corps quand la liane fait l'angle a (0 = à la verticale, positif vers la droite).
export const corps = (a) => [LIANE.L * Math.sin(a), LIANE.PIVOT - LIANE.L * Math.cos(a)];
// Distance, en mètres, si on lâche à l'angle a avec la vitesse v (radians par seconde).
export function portee(a, v) { const [x, y] = corps(a), s = v * LIANE.L, vy = s * Math.sin(a); return (x + s * Math.cos(a) * (vy + Math.sqrt(Math.max(0, vy * vy + 2 * LIANE.VOL * (y - LIANE.SOL)))) / LIANE.VOL) * LIANE.METRE; }

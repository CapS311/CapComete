// Ça me monte au nez : mesures communes au serveur et à l'affichage.
// La narine est un tube coupé en long, vu de côté : x va du fond (gauche) vers la sortie (droite), z suit la paroi, du plafond (négatif) au plancher (positif).
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; LIMITE : au plus long ; R : rayon du tube ; L : demi-largeur et demi-hauteur déroulée de la paroi ; RJ : rayon d'une crotte ; VITE : vitesse ; SORTIE : au-delà, on est éjecté ;
// PRISE : distance à laquelle on attrape un poil libre, tout seul ; PIED : place de celui qui tient, à côté du poil ; ELAN : durée et vitesse de la bousculade ; REPOS : attente entre deux ; CHOC : vitesse donnée ; SONNE : durée de la chute ;
// ABRI : temps pendant lequel on ne peut pas déloger celui qui vient d'attraper ; COUDE : portée du coup de coude de celui qui tient, COUDE_REPOS : attente entre deux ; COLLE : temps pour se remettre du doigt ;
// AT : durée des « At… at… », au plus court et au plus long ; SOUFFLE : durée de l'éternuement ; RIEN : durée d'un faux départ ; DOIGT : début, menace, entrée, fouille et retrait du doigt ; RD : rayon du doigt.
export const NEZ = { ARRIVEE: 3.4, FIN: 4, LIMITE: 84, R: 5, L: [7.6, 5.6], RJ: 0.75, VITE: 6.4, SORTIE: 8.2, PRISE: 1.05, PIED: 1.1, ELAN: [0.22, 13], REPOS: 0.7, CHOC: 11, SONNE: 0.5, ABRI: 0.35, COUDE: 2.1, COUDE_REPOS: 1.2, COLLE: 0.35, AT: [2.1, 3.7], SOUFFLE: 1.8, RIEN: 0.9, DOIGT: [0.2, 0.8, 0.3, 0.45, 0.55], RD: 1.15 };
export const CALME = 0, AT = 1, TCHOUM = 2, RIEN = 3;
export const LIBRE = 0, GLISSE = 1, DOIGT = 2, TIENT = 3, DEHORS = 4;
// Nombre de vies, selon le nombre de joueurs au départ.
export const vies = (n) => (n === 2 ? 3 : 2);
// Nombre de poils, un seul par crotte : toujours moins que de crottes encore dans le nez.
export const poils = (n) => Math.max(1, n - (n > 6 ? 3 : n > 4 ? 2 : 1));
// Le doigt vient fouiller un tour sur deux ; le calme de ce tour-là lui en laisse le temps.
export const avecDoigt = (tour) => tour % 2 === 0;
export const calme = (tour) => (avecDoigt(tour) ? 2.5 : Math.max(1.4, 2.4 - tour * 0.15));
export const departs = (n) => Array.from({ length: n }, (_, i) => [((i % 4) - (Math.min(n, 4) - 1) / 2) * 2.6 - 1, n > 4 ? (i < 4 ? -1.6 : 1.8) : 0.4]);

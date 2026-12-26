// Ça me monte au nez : mesures communes au serveur et à l'affichage.
// La narine est un tube coupé en long, vu de côté : x va du fond (gauche) vers la sortie (droite), z suit la paroi, du plafond (négatif) au plancher (positif).
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; LIMITE : au plus long ; R : rayon du tube ; L : demi-largeur et demi-hauteur déroulée de la paroi ; RJ : rayon d'une crotte ; VITE : vitesse ; SORTIE : au-delà, on est éjecté ;
// PORTEE : distance pour attraper ; ECART : place de chacun dans la grappe ; GLISSE : durée d'une prise ratée ; COLLE : temps pour se remettre du doigt ; SECOUE : effet d'une secousse, SERRE : effet d'un appui pour tenir bon, CALME : secousse perdue par seconde ;
// AT : durée des « At… at… », au plus court et au plus long ; SOUFFLE : durée de l'éternuement ; RIEN : durée d'un faux départ ; DOIGT : début, menace, entrée, fouille et retrait du doigt ; RD : rayon du doigt.
export const NEZ = { ARRIVEE: 3.4, FIN: 4, LIMITE: 84, R: 5, L: [7.6, 5.6], RJ: 0.55, VITE: 5.2, SORTIE: 8.2, PORTEE: 1.5, ECART: [1.1, 1.35], GLISSE: 0.5, COLLE: 0.35, SECOUE: 0.16, SERRE: 0.07, CALME: 0.22, AT: [1.5, 2.9], SOUFFLE: 2.3, RIEN: 1.1, DOIGT: [0.5, 0.9, 0.3, 0.5, 0.6], RD: 1.15 };
export const CALME = 0, AT = 1, TCHOUM = 2, RIEN = 3;
export const LIBRE = 0, GLISSE = 1, DOIGT = 2, TIENT = 3, DEHORS = 4;
// Nombre de vies, selon le nombre de joueurs au départ.
export const vies = (n) => (n === 2 ? 3 : n < 6 ? 2 : 1);
// Nombre de poils : toujours moins que de crottes encore dans le nez.
export const poils = (n, tour) => Math.max(1, Math.min(n - 1, Math.round(n * (tour < 3 ? 0.62 : 0.5))));
// Usure d'un poil par seconde d'éternuement, selon le nombre de crottes accrochées et le tour : à 1, il s'arrache.
export const usure = (n, tour) => (n < 2 ? 0.12 : n === 2 ? 0.2 + tour * 0.07 : (0.42 + tour * 0.08) * (n - 1.4)) ;
export const calme = (tour) => Math.max(2.5, 3.8 - tour * 0.2);
export const departs = (n) => Array.from({ length: n }, (_, i) => [((i % 4) - (Math.min(n, 4) - 1) / 2) * 2.6 - 1, n > 4 ? (i < 4 ? -1.6 : 1.8) : 0.4]);

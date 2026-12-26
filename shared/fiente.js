// Fiente alors ! : mesures communes au serveur et à l'affichage.
// Tous les pigeons sont perchés sur le même fil : x de gauche à droite. Deux cortèges se croisent dessous, un dans chaque sens.
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; DUREE : secondes de jeu ; FIL : demi-longueur du fil ; HAUT : hauteur du fil ; TETE : hauteur des chapeaux ; RJ : demi-largeur d'un pigeon ; COURT : vitesse à vide et tout rond ;
// MIETTE : ce que nourrit une miette ; POUSSE : ce qui vient tout seul par seconde ; MINI : de quoi lâcher ; TROP : durée tout rond avant que ça parte tout seul ; TOMBE : durée de la chute ; TACHE : rayon de l'éclaboussure, à vide et tout rond ;
// FOUET : vitesse donnée aux voisins ; PORTEE : distance où le fil fouette ; POIDS : pesanteur ; MARCHE : vitesse du défilé, au début et à la fin ; ECART : distance entre deux passants ; ABRI : rayon protégé par un parapluie, dans son cortège ; LOIN : là où les passants apparaissent ; VENT : balancement du fil à la fin.
export const FIENTE = { ARRIVEE: 3.4, FIN: 4, DUREE: 45, FIL: 8.4, HAUT: 4.7, TETE: 1.5, RJ: 0.62, COURT: [5.4, 3.2], MIETTE: 0.2, POUSSE: 0.07, MINI: 0.12, TROP: 1.6, TOMBE: 0.6, TACHE: [0.5, 1.75], FOUET: 9, PORTEE: 4, POIDS: 20, MARCHE: [1.6, 3.3], ECART: 1.75, ABRI: 1.8, LOIN: 11.5, VENT: 1.5 };
export const MUSICIEN = 0, TAMBOUR = 1, MARIEE = 2, MAIRE = 3, PARAPLUIE = 4;
// Points de chaque passant.
export const POINTS = [1, 1, 3, 5, 0];
export const avance = (t) => Math.max(0, Math.min(1, t / FIENTE.DUREE));
export const marche = (t) => FIENTE.MARCHE[0] + (FIENTE.MARCHE[1] - FIENTE.MARCHE[0]) * avance(t);
export const tache = (g) => FIENTE.TACHE[0] + (FIENTE.TACHE[1] - FIENTE.TACHE[0]) * g;
// Glissade due au vent, identique pour tous.
export const vent = (t) => Math.sin(t * 1.5) * FIENTE.VENT * Math.max(0, avance(t) - 0.3) / 0.7;
// Places de départ sur le fil.
export const departs = (n) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * Math.min(3, 14.5 / Math.max(1, n - 1)));

// L'ascenseur en panne : mesures communes au serveur et à l'affichage.
// Repère de la cabine : x de gauche à droite, z vers la caméra ; quatre câbles aux coins. a : pente vers la droite, b : pente vers la caméra, en radians.
// ARRIVEE : ouverture ; DUREE : temps de jeu ; FIN : scène de victoire ; CABINE : demi-largeur et demi-profondeur ; GRUE : course du chariot ; HAUT : hauteur de la nacelle ;
// JOUEUR : vitesse à pied ; CHARIOT : vitesse de la grue ; GLISSE : vitesse donnée par la pente ; ACCROCHE : pente où l'on ne glisse pas encore ;
// PLONGE : [vitesse, durée, recharge] ; CABLE : pente donnée par un câble coupé ; CHARGE : pente donnée par toute l'équipe au bord ; POIDS : pente donnée par un poids posé au bord ;
// CISEAUX : temps d'avertissement avant la coupe ; REPARE : durée avant qu'un câble de secours remonte ; COUPE et LACHE : recharges, au début puis à la fin de la manche ;
// CHUTE : durée de la chute d'un poids ; ECRASE : rayon du choc direct ; SOUFFLE : rayon de l'onde ; APLATI : durée à plat ; RESTE : temps qu'un poids passe dans la cabine.
export const PANNE = { ARRIVEE: 4.6, DUREE: 45, FIN: 4.4, CABINE: [4.8, 2.9], GRUE: [4.2, 2.3], HAUT: 6.4, JOUEUR: 4.9, CHARIOT: 6.2, GLISSE: 22.4, ACCROCHE: 0.05, PLONGE: [10.5, 0.24, 1.3], CABLE: [0.15, 0.13], CHARGE: [0.2, 0.16], POIDS: [0.1, 0.08], CISEAUX: 0.6, REPARE: 7, COUPE: [6.5, 3.6], LACHE: [2.1, 1.1], CHUTE: 1.0, ECRASE: 0.95, SOUFFLE: 2.3, APLATI: 1.0, RESTE: 2.8 };
export const COINS = [[-1, -1], [1, -1], [-1, 1], [1, 1]]; // arrière gauche, arrière droit, avant gauche, avant droit
export const ENTIER = 0, VISE = 1, COUPE = 2; // un câble
export const PENTE_MAX = 0.44;
// Plus l'équipe est grande, plus la grue va vite.
export const cadence = (n) => [1, 1, 1, 1.12, 1, 0.9, 0.83, 0.79, 0.77][n] ?? 0.71;
// Hauteur du plancher penché, à un endroit de la cabine.
export const sol = (x, z, a, b) => -Math.sin(a) * x - Math.sin(b) * z;

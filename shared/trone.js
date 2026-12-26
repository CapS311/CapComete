// Game of Trône : mesures communes au serveur et à l'affichage.
// Une salle de château, vue de haut : x de gauche à droite, z vers la caméra. Au milieu, une seule toilette, à roulettes.
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; DUREE : secondes de jeu au plus ; SALLE : demi-largeur et demi-profondeur ; PILIERS : [x, z] ; RP : leur rayon ; RT : rayon de la toilette ; RJ : rayon d'un joueur ;
// COURT, TIRE : vitesse à pied, et en tirant sa ventouse ; POUSSE : vitesse donnée par un prout ; FREIN : ralentissement de la toilette ; GAZ : prouts en réserve ; RECHARGE : prouts retrouvés par seconde ; SEC : durée de la panne ;
// CRASH : vitesse à laquelle un mur éjecte ; NUAGE : portée du prout derrière la toilette ; JET : portée de la ventouse ; VJET : sa vitesse ; CORDE : longueur où elle se décolle ; ARRACHE : prise perdue par seconde et par ventouse ; TIENT : prise retrouvée par seconde ;
// SONNE : durée au sol ; INTERDIT : attente avant de se rasseoir après une éjection.
export const TRONE = { ARRIVEE: 3.4, FIN: 3.6, DUREE: 60, SALLE: [9.6, 5.9], PILIERS: [[-5.1, -0.4], [5.1, -0.4]], RP: 0.85, RT: 0.85, RJ: 0.52, COURT: 5.2, TIRE: 1.7, POUSSE: 9.5, FREIN: 1.25, GAZ: 3, RECHARGE: 0.62, SEC: 1.8, CRASH: 8.2, NUAGE: 2.4, JET: 5.4, VJET: 17, CORDE: 7, ARRACHE: 0.36, TIENT: 0.16, SONNE: 1.1, INTERDIT: 1.9 };
// Secondes assis pour finir, selon le nombre de joueurs.
export const besoin = (n) => [0, 0, 19, 17, 15, 13, 11.5, 10, 9][n] ?? 12;
export const LIBRE = 0, ASSIS = 1, SONNE = 2;
// Places de départ, autour de la toilette.
export const departs = (n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0.3); return [Math.sin(a) * 7.2, Math.cos(a) * 4.4]; });

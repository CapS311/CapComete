// File-moi le fromage : mesures communes au serveur et à l'affichage.
// Un chalet, vu de haut : x de gauche à droite, z vers la caméra. Au milieu, une raclette géante qui fond.
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; DUREE : secondes de jeu ; SALLE : demi-largeur et demi-profondeur ; RP : rayon de la raclette ; RJ : rayon d'un joueur ;
// COURT : vitesse sans fil ; TIRE : vitesse avec un fil, au début et à la fin de la partie ; TREMPE : durée du bain de pain ; USE : tension prise par mètre tiré, au début et à la fin ; LONG : tension en plus par mètre déjà tiré ;
// REPOS : tension perdue par seconde quand on s'arrête ; FIN_FIL : tension à partir de laquelle un coureur casse le fil ; ASPIRE : mètres avalés par seconde ; MINI : longueur à partir de laquelle on peut aspirer ;
// COULE : longueur en plus à la fin, quand le fromage coule ; SONNE : durée du fromage dans la figure ; COLLE : durée collé dans le fil d'un autre ; LIBRE : répit après avoir été collé.
export const FROMAGE = { ARRIVEE: 3.4, FIN: 4, DUREE: 45, SALLE: [9.6, 6], RP: 1.9, RJ: 0.5, COURT: 5.6, TIRE: [3.1, 4.3], TREMPE: 0.55, USE: [0.19, 0.3], LONG: 0.022, REPOS: 0.8, FIN_FIL: 0.42, ASPIRE: 13, MINI: 1, COULE: 0.5, SONNE: 1.15, COLLE: 0.9, LIBRE: 1.6 };
export const LIBRE = 0, TREMPE = 1, FIL = 2, ASPIRE = 3, SONNE = 4, COLLE = 5;
// À quel point le fromage coule : 0 au début, 1 à la fin.
export const coule = (t) => Math.max(0, Math.min(1, t / FROMAGE.DUREE));
// Longueur d'un fil, en mètres, d'un joueur en (x, z).
export const longueur = (x, z, t) => Math.max(0, Math.hypot(x, z) - FROMAGE.RP - FROMAGE.RJ) * (1 + FROMAGE.COULE * coule(t));
// Places de départ, autour de la raclette.
export const departs = (n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0.4); return [Math.sin(a) * 4.6, Math.cos(a) * 3.9]; });

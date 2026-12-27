// La machine à pince : mesures communes au serveur et à l'affichage.
// L'intérieur d'une machine à pince géante, vu de haut : x de gauche à droite, z vers la caméra. Chacun pilote sa pince et la ramène au-dessus de sa goulotte.
// ARRIVEE : ouverture ; FIN : scène de victoire ; DUREE : secondes de jeu ; FOSSE : demi-largeur et demi-profondeur où vont les pinces ; RG : rayon d'une goulotte ; RP : rayon d'une pince ;
// VITE : vitesse d'une pince ; MOU : réactivité (petit = elle glisse) ; LOURD : part de vitesse gardée selon la prise ; DESCEND, SERRE, MONTE, LACHE : durées ; PRISE : écart permis pour chaque objet ; PRESQUE : écart en plus où l'objet glisse en route ;
// CHOC : vitesse à laquelle un coup fait lâcher ; REPIT : attente avant de pouvoir être volé, ou de voler, à nouveau ; HAUT : écart de hauteur permis entre deux pinces qui se cognent ; MECHE : secondes avant l'explosion d'une bombe attrapée ; SOUFFLE : portée de l'explosion ; SONNE : durée de la panne ;
// JACKPOT : dernières secondes, où l'or tombe deux fois plus.
export const PELUCHES = { ARRIVEE: 4.6, FIN: 4.4, DUREE: 45, FOSSE: [7.3, 4.3], RG: 1.15, RP: 0.8, VITE: 6.6, MOU: 6, LOURD: [0.95, 0.88, 0.74, 0.92], DESCEND: 0.55, SERRE: 0.22, MONTE: 0.75, LACHE: 0.35, PRISE: [0.85, 0.72, 0.58, 0.7], PRESQUE: 0.22, CHOC: 2.6, REPIT: 1.4, HAUT: 0.7, MECHE: 2.4, SOUFFLE: 2.7, SONNE: 1.3, JACKPOT: 12 };
export const BRONZE = 0, ARGENT = 1, OR = 2, BOMBE = 3, POINTS = [1, 3, 3, 0];
export const VISE = 0, DESCEND = 1, SERRE = 2, MONTE = 3, SONNE = 4, LACHE = 5;
// Goulottes : les quatre coins, puis le milieu des côtés à partir de cinq joueurs.
export const GOULOTTES = [[-7.3, 4.3], [7.3, -4.3], [7.3, 4.3], [-7.3, -4.3], [-7.3, 0], [7.3, 0], [0, -4.3], [0, 4.3]];
// Objets dans la fosse, selon le nombre de joueurs : beaucoup d’ours à 1 point, très peu d’étoiles dorées à 3 points, pour qu’on se batte (ARGENT, le lapin, n’est plus tiré).
export const garnir = (n) => ({ total: 12 + Math.round(n * 1.6), or: n <= 2 ? 1 : n <= 5 ? 2 : 3, bombes: 2 + Math.floor(n / 3) });

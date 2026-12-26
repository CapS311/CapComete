// Laisse béton : mesures communes au serveur et à l'affichage.
// Un trottoir vu de haut : x de gauche à droite, z vers la caméra. La dalle fraîche est au milieu, découpée en petites cases.
// ARRIVEE : ouverture ; DUREE : temps de jeu ; FIN : petite scène de victoire ; BORD : demi-largeur et demi-profondeur du trottoir ; DALLE : celles de la dalle ; CASES : cases en largeur et en profondeur ;
// LAISSE : longueur des laisses ; CHIEN : vitesse ; MAITRE : vitesse, et quand il est essoufflé ; LISSE : rayon lissé par le maître à 3 joueurs, et en plus par joueur ; PATTE : rayon marqué par un chien ;
// TIRE : vitesse des chiens ramenés ; SOUFFLE : secondes avant l'essoufflement ; REPREND : souffle repris par seconde ; CREVE : durée de l'essoufflement ; PRES : distance où la laisse ne ramène plus ;
// FORCE : jusqu'à 4 joueurs puis au-delà, part des chiens qui doit tirer du même côté pour le faire tomber ; TOMBE : secondes de traction ; SOL : durée à plat ventre ; REPIT : temps tranquille ensuite.
export const BETON = { ARRIVEE: 3.4, DUREE: 45, FIN: 4, BORD: [9.4, 5.6], DALLE: [6.4, 3.6], CASES: [32, 18], LAISSE: 4.6, CHIEN: 4.4, MAITRE: [4.3, 2.4], LISSE: [0.95, 0.07], PATTE: 0.4, TIRE: 8, SOUFFLE: 1.5, REPREND: 0.3, CREVE: 1.6, PRES: 1.7, FORCE: [0.55, 0.38], TOMBE: 0.45, SOL: 1.7, REPIT: 2.5 };
export const DEBOUT = 0, TIRE = 1, CREVE = 2, SOL = 3; // le maître
export const LIBRE = 0, PLANTE = 1, FESSES = 2; // les chiens
// Part de la dalle à abîmer pour que les chiens gagnent, selon le nombre de joueurs.
export const seuil = (n) => [0, 0, 0.16, 0.24, 0.34, 0.41, 0.44, 0.47, 0.49][n] ?? 0.49;
export const [NX, NZ] = BETON.CASES, PAS = (BETON.DALLE[0] * 2) / NX;
export const centre = (i) => [-BETON.DALLE[0] + (i % NX + 0.5) * PAS, -BETON.DALLE[1] + (Math.floor(i / NX) + 0.5) * PAS];
export const dessus = (x, z) => Math.abs(x) < BETON.DALLE[0] && Math.abs(z) < BETON.DALLE[1];
export const lisse = (n) => BETON.LISSE[0] + BETON.LISSE[1] * Math.max(0, n - 3);
// Heure où une case sèche : par plaques, de plus en plus nombreuses.
export const seche = (i, g) => { const [x, z] = centre(i), v = Math.sin(x * 0.75 + g * 1.7) + Math.sin(z * 1.1 + g * 2.9 + x * 0.35) + Math.sin((x - z) * 0.5 + g * 4.1); return 13 + (v + 3) / 6 * 38; };

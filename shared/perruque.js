// Perruque-toi de là ! : mesures communes au serveur et à l'affichage.
// Un plateau de télé, x de gauche à droite, z vers la caméra. ARRIVEE : ouverture ; FIN : scène de victoire ; MANCHES : durée de jeu avant chaque photo ; PHOTO : pause de la photo ; SCENE : demi-largeur et demi-profondeur ;
// CASQUES : séchoirs, [x, z] ; RC : leur rayon ; RM : rayon d'un mannequin ; RJ : rayon d'un joueur ; COURT : vitesse ; STAR : vitesse avec la perruque du jury ; ELAN, VELAN : durée et vitesse du plongeon ; PRISE : distance pour arracher ; RATE : attente après un plongeon ;
// SONNE : étourdi après s'être fait arracher sa perruque ; ABRI : temps où l'on ne peut plus rien lui prendre ; AVIS : quand le jury change d'avis, secondes avant la photo ; BON, PORTE : points avec la bonne perruque, et avec une autre.
export const PERRUQUE = { ARRIVEE: 3.4, FIN: 4.4, MANCHES: [6.5, 6, 5.7, 5.4, 5, 4.7, 4.4, 4.2], PHOTO: 1.35, SCENE: [8, 3.9], CASQUES: [[-5.6, -1.2], [5.6, -1.2]], RC: 0.8, RM: 0.5, RJ: 0.46, COURT: 5.2, STAR: 4.7, ELAN: 0.2, VELAN: 11.5, PRISE: 1.12, RATE: 0.5, SONNE: 0.45, ABRI: 0.9, AVIS: 1.9, BON: 3, PORTE: 1 };
export const PERRUQUES = ['La choucroute rose', 'L’afro orange', 'La crête verte', 'La perruque de marquis', 'Les tresses bleues', 'La coupe au bol violette', 'La crinière jaune'];
// Mannequins qui complètent le plateau à 2 et 3 joueurs. Il y a toujours une perruque de moins que de têtes.
export const mannequins = (n) => [[], [], [[-2.6, -2.2], [2.6, -2.2], [0, 2.2]], [[-2.6, -2.2], [2.6, -2.2]]][n] ?? [];
export const nombre = (n) => n + mannequins(n).length - 1;
export const departs = (n) => Array.from({ length: n }, (_, i) => [(i - (n - 1) / 2) * Math.min(2.6, 10.5 / n), n > 4 ? (i % 2 ? 1.5 : -0.2) : 0.5]);

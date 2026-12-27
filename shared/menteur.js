// Menteur ! : mesures communes au serveur et à l'affichage.
// Une salle des coffres vue de haut : x de gauche à droite, z vers la caméra. Quatre coffres en arc, le Maître du tour sur son estrade, derrière eux.
// ARRIVEE : ouverture ; FIN : scène de victoire ; SALLE : demi-largeur, fond et avant de la zone de jeu ; COFFRES : [x, z, direction] ; RC : rayon d'un coffre ; LOIN : distance du coffre à son tapis ; RT : rayon du tapis ;
// CORDE : z du cordon, fermé pendant que le Maître réfléchit ; ESTRADE : place du Maître ; RJ : rayon d'un joueur ; COURT : vitesse à pied ;
// CHOIX : secondes pour choisir ; VERROU : le panneau ne bouge plus pendant ces dernières secondes ; BOUM : moment où les coffres s'ouvrent, après la fermeture ;
// ELAN : durée et vitesse de la bousculade ; REPOS : attente entre deux ; CHOC : vitesse donnée ; SONNE : durée au sol ; GAIN, PERTE, RATE : points d'un coffre plein, de la bombe, et du Maître que personne n'a cru ;
// ICI : points du coffre plein que le panneau désigne ; PIEGE : points du Maître pour chaque joueur soufflé ; DERNIER : tout est multiplié au dernier tour.
export const MENTEUR = { ARRIVEE: 4.4, FIN: 4.2, SALLE: [8.6, -0.6, 5.4], COFFRES: [[-5.5, -1.7, 0.32], [-1.9, -2.6, 0.1], [1.9, -2.6, -0.1], [5.5, -1.7, -0.32]], RC: 1.25, LOIN: 2.5, RT: 1.4, CORDE: 3.1, ESTRADE: [0, -5.6, 1.7], RJ: 0.6, COURT: 5.4, CHOIX: 5, VERROU: 1.3, BOUM: 0.6, ELAN: [0.2, 12], REPOS: 0.8, CHOC: 9, SONNE: 0.6, GAIN: 2, PERTE: -2, RATE: -2, ICI: 4, PIEGE: 1, DERNIER: 2 };
export const POSE = 0, CHOISIT = 1, OUVRE = 2;
export const LIBRE = 0, SONNE = 1, MAITRE = 2;
// Cinq tours ; à six joueurs et plus, un tour chacun, un peu plus courts.
export const tours = (n) => Math.max(5, n);
export const durees = (n) => (n > 5 ? [2.2, MENTEUR.CHOIX, 2] : [2.6, MENTEUR.CHOIX, 2.4]);
// Tapis où se placer, devant chaque coffre.
export const TAPIS = MENTEUR.COFFRES.map(([x, z, a]) => [x + Math.sin(a) * MENTEUR.LOIN, z + Math.cos(a) * MENTEUR.LOIN]);
export const surTapis = (x, z) => TAPIS.findIndex(([a, b]) => Math.hypot(x - a, z - b) < MENTEUR.RT);
// Places sur le tapis de départ, derrière le cordon.
export const depart = (i, n) => [(i - (n - 1) / 2) * Math.min(1.7, 11 / n), 4.3];

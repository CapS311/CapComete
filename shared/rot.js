// Rot de Janeiro : mesures communes au serveur et à l'affichage.
// Les joueurs sont en ligne sur un char de carnaval (z = Z), face à la caméra (z positif). Devant eux, trois files de danseurs défilent de gauche à droite ou de droite à gauche.
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; DUREE : secondes de jeu ; GONFLE : secondes pour se remplir ; TROP : secondes tenues à ras bord avant le hoquet ; HOQUET, SONNE : durées de blocage ;
// ABRI : secondes de répit après avoir été touché ; REPOS : attente après un rot ; ANGLE, TOURNE : visée ; PORTEE : distance du rot [à vide, ajoutée à fond] ; MIN : remplissage minimum ;
// VITESSE : du rot ; LARGE : demi-largeur du rot [au départ, ajoutée par mètre] ; TAMBOUR : secondes entre deux coups [début, fin] ; PILE : tolérance autour du coup ; NEUF : secondes avant qu'un danseur remette un chapeau ; NEUF_FOULE : la même chose à partir de six joueurs.
export const ROT = { ARRIVEE: 3.4, FIN: 3.4, DUREE: 45, GONFLE: 1.25, TROP: 0.55, HOQUET: 1.5, SONNE: 1.2, ABRI: 2.6, REPOS: 0.35, ANGLE: 1.38, TOURNE: 2.1, PORTEE: [2.4, 9], MIN: 0.08, VITESSE: 19, LARGE: [0.42, 0.07], TAMBOUR: [1.95, 1.1], PILE: 0.15, NEUF: 4.5, NEUF_FOULE: 2.8, Z: -7.5, BORD: 14 };
// Files de danseurs, de la plus proche des joueurs à la plus lointaine : hauteur z, sens et vitesse, nombre de danseurs, points par chapeau.
export const FILES = [{ z: -4, v: 1.5, n: 10, points: 1 }, { z: -1, v: -2, n: 9, points: 2 }, { z: 2, v: 2.6, n: 8, points: 3 }];
export const OR = 5; // points d'un chapeau en or : le premier danseur des deux dernières files
export const dore = (f, i) => f > 0 && i === 0;
// Place d'un danseur au temps t : arrivé au bout de l'avenue, il repart de l'autre côté.
export function danseur(f, i, t) { const F = FILES[f], L = K2 * 2, u = i * L / F.n + f * 1.1 + Math.abs(F.v) * t, k = u % L; return { x: F.v > 0 ? k - K2 : K2 - k, z: F.z }; }
const K2 = ROT.BORD;
export const places = (n) => { const e = Math.min(2.6, 14.5 / Math.max(1, n - 1)); return Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * e); };
export const portee = (k) => ROT.PORTEE[0] + ROT.PORTEE[1] * k;
// Coups de tambour, calculés d'avance : ils accélèrent.
export const COUPS = (() => { const l = []; let t = 1.4; while (t < ROT.DUREE + 3) { l.push(t); t += ROT.TAMBOUR[0] + (ROT.TAMBOUR[1] - ROT.TAMBOUR[0]) * Math.min(1, t / ROT.DUREE); } return l; })();
export const ecart = (t) => { let m = 9; for (const c of COUPS) if (Math.abs(c - t) < Math.abs(m)) m = t - c; return m; }; // secondes depuis le coup le plus proche (négatif : avant)

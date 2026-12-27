// Pleine volée : réglages communs au serveur et à l'affichage.
// Chacun son tour : un pélican centre un ballon pour le premier de la file, qui retourne au bout après sa frappe. Un seul geste : appuyer pile quand le ballon arrive.
// LUCARNE, BUT, POTEAU, TRAVERS : écart maximal en secondes avec le moment parfait ; au-delà, on frappe dans le vide. RETARD : temps d'affichage et de réaction du clavier, pardonné à tous.
// TOURS : ballons pour chacun, selon le nombre de joueurs ; au dernier tour, ils sont en or et comptent double. VITE : part du temps qui reste au dernier tour (départ, vol, pause), le pélican tire donc de plus en plus vite ; VOL_MIN : durée minimale d'un vol ;
// ELAN : le pélican gonfle avant de cracher ; SUITE : temps pour voir le tir avant le ballon suivant ; REPERES : tours où l'anneau aide à viser ;
// ARRIVEE : scène d'ouverture, avant le décompte ; FIN : scène de fin.
export const VOLEE = { G: 1.35, LUCARNE: 0.036, BUT: 0.085, POTEAU: 0.135, TRAVERS: 0.3, RETARD: 0.034, TOURS: [0, 7, 7, 6, 5, 4, 4, 3, 3], VITE: 0.24, VOL_MIN: 0.45, ELAN: 0.7, SUITE: 1.15, ARRIVEE: 8.6, FIN: 6.2, REPERES: 2, HAUT: 1.12, DEVANT: 1.05, BUT_Z: -17, BUT_L: 7.6, BUT_H: 5.2, PELICAN: [12.4, -6.5] };
export const RATE = 0, POTEAU = 1, BUT = 2, LUCARNE = 3, TRAVERS = 4; // résultat d'une frappe
export const POINTS = [0, 1, 2, 3, 0];
// Sortes de centres : d, durée du vol (min et max) ; h, hauteur de la cloche. rebond : il touche l'herbe une fois avant d'arriver.
export const CENTRES = { simple: { d: [1.45, 1.6], h: 3.6 }, cloche: { d: [2, 2.35], h: 7 }, tendu: { d: [0.8, 0.95], h: 1.2 }, rebond: { d: [1.55, 1.85], h: 3.4, rebond: 0.62 }, feinte: { d: [1.15, 1.5], h: 3 }, or: { d: [1.25, 2.1], h: 5 } };
export const SORTES = Object.keys(CENTRES);
// Place dans la file : le premier est devant le but, les autres attendent à gauche. [x, z]
export const place = (i) => i ? [-1.75 - 1.18 * i, 0.55 + 0.1 * i] : [0, 0];
// Cadence du tour r sur R : 1 au premier, VITE au dernier.
export const cadence = (r, R) => 1 - (1 - VOLEE.VITE) * r / Math.max(1, R - 1);
export function juger(e) { const a = Math.abs(e - VOLEE.RETARD); return a <= VOLEE.LUCARNE ? LUCARNE : a <= VOLEE.BUT ? BUT : a <= VOLEE.POTEAU ? POTEAU : a <= VOLEE.TRAVERS ? TRAVERS : RATE; }
// Position du ballon : u de 0 (bec du pélican) à 1 (devant le pied du joueur placé en px). cote : 1 à droite, -1 à gauche.
export function trajet(sorte, cote, px, u, h = CENTRES[sorte].h) {
  const R = CENTRES[sorte].rebond, x0 = cote * (VOLEE.PELICAN[0] - 2.2), y0 = 4.3, z0 = VOLEE.PELICAN[1] + 1.2, x1 = px, y1 = VOLEE.HAUT, z1 = -VOLEE.DEVANT, x = x0 + (x1 - x0) * u, z = z0 + (z1 - z0) * u;
  if (!R) return [x, y0 + (y1 - y0) * u + 4 * h * u * (1 - u), z];
  if (u < R) { const k = u / R; return [x, y0 + (0.42 - y0) * k + 4 * h * k * (1 - k), z]; }
  const k = (u - R) / (1 - R); return [x, 0.42 + (y1 - 0.42) * k + 4 * 2.1 * k * (1 - k), z];
}

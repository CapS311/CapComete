// T'as perdu la boule : réglages communs au serveur et à l'affichage.
// RAYON : bord de chaque zone du plateau (centre, puis deux couronnes) ; PARTS : morceaux de chaque couronne ; GRAND : taille du plateau à 2 ou 3 joueurs, à 4, puis à partir de 5 ;
// FONTE : instant où le bord commence à tomber ; ALERTE : secondes de prévenance d'un morceau ;
// RAMASSE : durée pour former une boule ; MIN, MAX : plus petit et plus grand rayon ; POUSSE : rayon gagné par unité parcourue, au début puis à la fin (la neige colle de plus en plus) ; GEANTE : à partir de ce rayon, elle brille et éjecte ; MOYENNE : elle projette ;
// COURT : vitesse sans boule ; VITE, LENT : vitesse en poussant, petite puis géante ; TOURNE : virage en poussant, petite puis géante (radians par seconde) ; LANCE : vitesse d'une boule lâchée, petite puis géante ;
// VIE : durée d'une boule lâchée avant de s'effriter, petite puis géante ; SONNE : durée au sol, petite puis géante ; ABRI : répit après un choc, contre les petites boules puis contre les autres ; PROCHE : au-delà de ce rapport de taille, la grosse boule traverse la petite.
export const NEIGE = {
  DUREE: 60, FONTE: 40, ALERTE: 1.5, RAYON: [4.6, 6.8, 9], PARTS: [0, 10, 12], GRAND: [0.86, 1, 1.2],
  RAMASSE: 0.55, MIN: 0.42, MAX: 1.42, POUSSE: [0.052, 0.11], MOYENNE: 0.72, GEANTE: 1.3,
  COURT: 5.6, VITE: 4.9, LENT: 4.1, TOURNE: [5.2, 2.5], LANCE: [11, 9.2], VIE: [0.5, 4], SONNE: [0.7, 1.25], ABRI: [2.4, 0.5], PROCHE: 1.35, CORPS: 0.48,
};
const TAU = Math.PI * 2;
export const grand = (n) => NEIGE.GRAND[n < 4 ? 0 : n < 5 ? 1 : 2];
export const part = (r) => Math.max(0, Math.min(1, (r - NEIGE.MIN) / (NEIGE.GEANTE - NEIGE.MIN))); // 0 : toute petite ; 1 : géante
// Bord d'une zone dans une direction, un peu irrégulier comme de la vraie glace. a = atan2(x, z), sans l'agrandissement.
export const bord = (k, a) => NEIGE.RAYON[k] + Math.sin(a * 3 + k * 2.1) * 0.14 + Math.sin(a * 7 + k * 1.3) * 0.08 + Math.sin(a * 13 + k) * 0.05;
export const TOUR = [0, 0.16, 0.37]; // décalage des morceaux d'une couronne à l'autre
export const MORCEAUX = NEIGE.PARTS[1] + NEIGE.PARTS[2];
// Morceau sous un point (g : agrandissement) : -1 dans le vide, 0 au centre, puis 1 à MORCEAUX.
export function morceau(x, z, g = 1) {
  const d = Math.hypot(x, z) / g, a = Math.atan2(x, z); if (d < bord(0, a)) return 0;
  for (const k of [1, 2]) if (d < bord(k, a)) { const n = NEIGE.PARTS[k]; return 1 + (k === 2 ? NEIGE.PARTS[1] : 0) + Math.floor((((a - TOUR[k]) / TAU) % 1 + 1) % 1 * n) % n; }
  return -1;
}
// Centre d'un morceau : [x, z, couronne, angle].
export function milieu(i, g = 1) { const k = i > NEIGE.PARTS[1] ? 2 : 1, j = i - 1 - (k === 2 ? NEIGE.PARTS[1] : 0), a = TOUR[k] + (j + 0.5) / NEIGE.PARTS[k] * TAU, r = (NEIGE.RAYON[k - 1] + NEIGE.RAYON[k]) / 2 * g; return [Math.sin(a) * r, Math.cos(a) * r, k, a]; }

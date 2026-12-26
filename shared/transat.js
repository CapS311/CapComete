// Transat en commun : mesures communes au serveur et à l'affichage.
// Une plage, vue de haut : x de gauche à droite, z vers la caméra. Une seule ombre, celle du parasol géant.
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; LIMITE : l'ombre a disparu ; SABLE : demi-largeur et demi-profondeur ; RJ : rayon d'un transat ; MARCHE : vitesse à petits pas, et en ouvrant son transat ;
// OUVRE : secondes pour l'ouvrir en grand ; TROP : temps en plus avant qu'il se referme tout seul ; BOND : longueur d'un bond, au minimum et au maximum ; VOL : durée d'un bond, au minimum et au maximum ; SOUFFLE : attente entre deux bonds ;
// CROQUE : distance où l'on replie quelqu'un ; PLIE : durée replié ; CHASSE : distance où il est éjecté ; CUIT : secondes de soleil avant d'être cuit, au début et à la fin ; FRAIS : cuisson perdue par seconde à l'ombre ; COURSE : vitesse de l'ombre, au début et à la fin.
export const TRANSAT = { ARRIVEE: 3.4, FIN: 4, LIMITE: 58, SABLE: [9.2, 5.6], RJ: 0.72, MARCHE: [1.5, 0.5], OUVRE: 0.85, TROP: 0.6, BOND: [1.3, 5], VOL: [0.3, 0.62], SOUFFLE: 0.28, CROQUE: 1.25, PLIE: 1.35, CHASSE: 2.1, CUIT: [13, 7], FRAIS: 0.035, COURSE: [0.7, 2.7] };
export const LIBRE = 0, OUVRE = 1, VOL = 2, PLIE = 3, CUIT = 4;
export const avance = (t) => Math.max(0, Math.min(1, t / 45));
// Rayon de l'ombre, selon le temps et le nombre de joueurs au départ.
export const ombre = (t, n) => { const g = 2.3 + n * 0.13; return Math.max(0, t > 50 ? (0.95 * (TRANSAT.LIMITE - t)) / 8 : g + (0.95 - g) * avance(t)); };
export const bond = (c) => TRANSAT.BOND[0] + (TRANSAT.BOND[1] - TRANSAT.BOND[0]) * c;
export const vol = (c) => TRANSAT.VOL[0] + (TRANSAT.VOL[1] - TRANSAT.VOL[0]) * c;
// Places de départ, en cercle autour de l'ombre.
export const departs = (n) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 + (n === 2 ? Math.PI / 2 : 0.4); return [Math.sin(a) * 5.4, Math.cos(a) * 4]; });

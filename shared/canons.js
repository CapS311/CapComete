// Quel boulet ! : mesures communes au serveur et à l'affichage.
// Un fort vu de haut : x de gauche à droite, z vers la caméra. Chaque plateau tourne dans le sens inverse des aiguilles ; angle 0 = vers la caméra.
// ARRIVEE : ouverture ; FIN : petite scène de victoire ; LIMITE : durée d'une manche ; VITE : les plateaux accélèrent à partir de là ; VIES ; TOUR : secondes par tour, au début et à la fin ;
// PAUSE : le plateau s'arrête après un tir ; RECHARGE : temps entre deux tirs ; INTOUCHE : clignotement après une touche ; VITESSE : celle d'un boulet ; RT : rayon d'un plateau ; RB : rayon d'un boulet ;
// BOUCLIER : demi-angle protégé par le canon ; AIDE : petit coup de pouce de visée, en radians ; BOUCHE : distance du bout du canon ; MUR : demi-largeur et demi-profondeur du rempart ; HAUT : hauteur des boulets.
export const CANONS = { ARRIVEE: 3.4, FIN: 4, LIMITE: 60, VITE: 40, VIES: 3, TOUR: [1.45, 0.9], PAUSE: 0.7, RECHARGE: 1.3, INTOUCHE: 1.5, VITESSE: 13, RT: 1.35, RB: 0.24, BOUCLIER: 0.9, AIDE: 0.1, BOUCHE: 1.75, MUR: [10.9, 8], HAUT: 0.95 };
const TAILLES = [0, 0, [4.4, 0], [4.9, 3.6], [6.4, 4.7], [6.1, 4.3], [6.6, 4.5], [7.1, 4.8], [7.6, 5]];
// Places des plateaux, en cercle autour de la cour.
export const places = (n) => { const [a, b] = TAILLES[n] ?? [0, 0], d = n === 2 ? Math.PI / 2 : n % 2 ? Math.PI : Math.PI / n; return Array.from({ length: n }, (_, i) => { const u = d + i / n * Math.PI * 2; return [Math.sin(u) * a, Math.cos(u) * b]; }); };
// Vitesse des plateaux (radians par seconde) : constante, puis de plus en plus vive sur les vingt dernières secondes.
export const tourne = (t) => Math.PI * 2 / (CANONS.TOUR[0] + (CANONS.TOUR[1] - CANONS.TOUR[0]) * Math.max(0, Math.min(1, (t - CANONS.VITE) / 6)));
export const ecart = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

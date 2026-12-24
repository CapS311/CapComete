// Gardien de la comète : mesures utilisées à la fois par le serveur et l'affichage.
// BORD : rayon de la terrasse où l'on court ; SOLEIL : rayon de la lampe du milieu, infranchissable ; TEMPS : durée à tenir ; FIN : scène de victoire ; ARRIVEE : ouverture.
// TOUCHE : distance pour attraper le gardien, PLONGE : la même pendant un plongeon ; ABRI : secondes sans risque pour le gardien après une étoile perdue, DEPART : au début ;
// PLONGEON : vitesse, durée de l'envol, durée totale par terre, repos avant le suivant ; FONCE : vitesse, durée et recharge de la charge du gardien ;
// ONDE : portée, force et recharge du souffle de la comète ; CHOC : secondes d'étourdissement contre une planète (gardien, puis les autres), REPIT : secondes avant qu'une planète puisse étourdir à nouveau ;
// ACCELERE : vitesse des planètes à la fin, par rapport au début.
export const CHAT = { BORD: 9.2, SOLEIL: 1.25, TEMPS: 36, FIN: 5, ARRIVEE: 5, TOUCHE: 1.02, PLONGE: 1.45, ABRI: 2.8, DEPART: 2.2,
  PLONGEON: { V: 12.5, VOL: 0.34, SOL: 1.05, REPOS: 0.5 }, FONCE: { V: 14, DUREE: 0.28, RECHARGE: 2.6 }, ONDE: { R: 3.7, V: 15, RECHARGE: 8 }, CHOC: [0.15, 0.9], REPIT: 1.6, ACCELERE: 1.9 };
// Planètes : R rayon du rail, r rayon de la planète, w vitesse au départ (radians par seconde), a angle de départ. Même ordre que les modèles planete0 à planete3 de blender/chat.py.
export const PLANETES = [{ R: 3.5, r: 0.72, w: 0.62, a: 0.8 }, { R: 6, r: 1, w: -0.4, a: 2.2 }, { R: 6, r: 0.82, w: -0.4, a: 2.2 + Math.PI }, { R: 8.3, r: 0.78, w: 0.34, a: 5.1 }];
// Étoiles autour de la comète, selon le nombre de joueurs. Le gardien perd à la dernière.
export const etoiles = (n) => [0, 0, 4, 6, 7, 8, 9, 9, 10][n] ?? 10;
// Allure du gardien, selon le nombre de joueurs (les autres : LENT). Étoiles et allure sont réglées ensemble, pour qu'il gagne environ une fois sur deux : voir test/chat.js.
export const LENT = 0.88;
export const allure = (n) => [0, 0, 1.3, 1.3, 1.34, 1.3, 1.32, 1.27, 1.3][n] ?? 1.3;

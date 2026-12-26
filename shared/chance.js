// Roulette de la case Chance : durées en secondes, lues par le serveur (game/room.js) et l'écran (public/js/chance.js).
// TOUR : la roue tourne puis s'arrête ; LIRE : le lot s'affiche ; SORT : la roue se replie et le lot file vers le joueur, pendant que la suite commence.
export const ROUE = { TOUR: 1.75, LIRE: 0.8, SORT: 0.3 };
export const DUREE = (ROUE.TOUR + ROUE.LIRE + ROUE.SORT * 0.5) * 1000;

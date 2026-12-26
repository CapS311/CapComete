// Cascade de pièces : à chaque gain sur le plateau, autant de pièces que le gain tombent sur le joueur, puis le « + » s'affiche. Durées lues par le serveur (game/room.js) et l'écran (public/js/gains.js).
// CHUTE : secondes de chute d'une pièce ; PAS : écart entre deux pièces ; ETALE : écart le plus long entre la première et la dernière ; LIRE et TITRE : temps laissé pour lire le « + », puis la phrase.
export const GAIN = { CHUTE: 0.6, PAS: 0.13, ETALE: 2.2, LIRE: 1.05, TITRE: 1.4 };
export const pas = (n) => (n > 1 ? Math.min(GAIN.PAS, GAIN.ETALE / (n - 1)) : 0);
// Moment où la dernière pièce touche le joueur, donc où le « + » s'affiche.
export const chute = (n) => (n > 0 ? GAIN.CHUTE + pas(n) * (n - 1) : 0);
export const attente = (n, titre = false) => (n > 0 ? chute(n) + (titre ? GAIN.TITRE : GAIN.LIRE) : 0);

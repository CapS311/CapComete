// Gaz à tous les étages : mesures et calculs communs au serveur et à l'affichage.
// SOL : hauteur de la ville sous le toit ; DEMI : demi-côté du toit ; MANGER : secondes de repas ; BOUCHEES : touches par burger ; RATE : attente après une mauvaise touche ;
// DIGERE : pause avant les prouts ; KILL : durée de la kill cam selon sa taille (petite, grande, énorme, nouveau record) ; RECORD : record à battre tant que personne n'en a fait ; FIN : victoire avant le tableau des résultats ; ARRIVEE : téléportation, avant le décompte.
export const PROUT = { SOL: -40, DEMI: 7.4, MANGER: 20, BOUCHEES: 4, RATE: 0.4, DIGERE: 2.4, KILL: [11, 18, 25, 37], RECORD: 10, FIN: 4.5, ARRIVEE: 7 };
export const REPAS = 0, DIGESTION = 1, PROUTS = 2, KILLCAM = 3, VICTOIRE = 4;

// Suite de touches d'un joueur (0 haut, 1 droite, 2 bas, 3 gauche) : la même sur le serveur et à l'écran, jamais deux fois la même à la suite.
const suites = new Map();
export function touche(graine, n) {
  let s = suites.get(graine); if (!s) { if (suites.size > 64) suites.clear(); suites.set(graine, s = { a: graine >>> 0, l: [graine % 4] }); }
  while (s.l.length <= n) { s.a = (Math.imul(s.a, 1664525) + 1013904223) >>> 0; s.l.push((s.l.at(-1) + 1 + (s.a >>> 16) % 3) % 4); }
  return s.l[n];
}
// Puissance d'un prout, de 0,05 à 1. Elle suit surtout le classement : le dernier est toujours ridicule, le premier toujours monstrueux.
export const force = (rang, n, burgers, max) => { const u = n > 1 ? rang / (n - 1) : 1; return 0.05 + 0.95 * u * (0.8 + 0.2 * (max ? burgers / max : 1)); };
// Six paliers de spectacle : ridicule, timide, ballon percé, fusée, tornade, fin du monde.
export const palier = (f) => (f < 0.1 ? 0 : f < 0.26 ? 1 : f < 0.46 ? 2 : f < 0.66 ? 3 : f < 0.9 ? 4 : 5);
export const poussee = (f) => [2, 1.1, 1.3, 1.5, 2, 2.8][palier(f)]; // secondes d'effort avant le prout
// Nombre d'animations de chaque palier, puis de fins de kill cam de chaque taille : mêmes nombres que les listes de public/js/arenes/prout/gags.js et finals.js.
export const NB_GAGS = [24, 22, 22, 22, 22, 22], NB_FINALS = [22, 22, 22];
// Taille de la kill cam : 0 petite, 1 grande, 2 énorme, selon les burgers du gagnant ; 3 pour un nouveau record.
export const taille = (burgers, record) => (record ? 3 : burgers >= 16 ? 2 : burgers >= 11 ? 1 : 0);
export const souffle = (f) => [0.28, 1.7, 2.2, 2.6, 2.9, 3.1][palier(f)]; // durée du prout
export const duree = (f) => poussee(f) + souffle(f) + [3.4, 1.5, 1.6, 1.7, 1.8, 2][palier(f)]; // durée de toute la scène

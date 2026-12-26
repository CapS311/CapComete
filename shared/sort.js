// Coup du sort : règles, tirages et durées, lus par le serveur (game/room.js) et l'écran (public/js/sort.js).
// Trois blocs : qui donne (0), ce qui se passe (1), qui reçoit (2). Le joueur les prend dans l'ordre qu'il veut ; les faces défilent et il saute pour figer celle qu'il voit.
export const PAS = [380, 250, 160];         // durée d'une face, en ms, au premier, au deuxième et au troisième saut : de plus en plus vite
const ELAN = 350;                           // le défilement démarre en douceur
export const FACES = 40;                   // longueur d'une bande ; elle tourne en boucle, sans limite de temps
// Où en est la bande après ms : 0, première face bien en place ; 0,5, à cheval sur la suivante ; -1, la face d'avant.
export const avance = (ms, tour) => (ms - ELAN * (1 - Math.exp(-ms / ELAN))) / PAS[tour] - 1;
export const tourne = (i, n) => ((i % n) + n) % n;
export const vue = (ms, tour, n) => tourne(Math.max(0, Math.round(avance(ms, tour))), n); // la face la plus visible
// Bloc libre le plus proche de b ; null quand tout est pris.
export const proche = (b, pris) => [0, 1, 2].filter((i) => pris[i] === null).sort((x, y) => Math.abs(x - b) - Math.abs(y - b))[0] ?? null;
// poids : nombre de faces sur 20. « pieces » et « comete » vont de la source à la cible ; les échanges portent sur tout.
export const ACTIONS = {
  pieces: { poids: 7, n: 15 },
  gros: { poids: 3, n: 30 },
  echangePieces: { poids: 4 },
  comete: { poids: 4 },
  echangeCometes: { poids: 2 },
};
export const SECOURS = 10; // la source n'a pas d’étoile à donner : des pièces à la place
// Durées en secondes. plateau : la case s'embrase ; entree : jusqu'au premier bloc ; pris : un bloc figé ; compte : moment où les pièces changent de mains.
export const TEMPS = { plateau: 1.5, entree: 5, pris: 1.15, compte: 2.7, don: 6.6, echange: 6.6, vide: 4, fin: 1 };

// Faces d'un bloc dans l'ordre où elles défilent : des séries mélangées, jamais deux fois la même face de suite quand c'est possible.
export function bande(liste, long = FACES, rand = Math.random) {
  const out = [];
  while (out.length < long) {
    const reste = [...liste];
    while (reste.length) {
      const autres = reste.filter((v) => v !== out.at(-1)), choix = autres.length ? autres : reste, v = choix[Math.floor(rand() * choix.length)];
      reste.splice(reste.indexOf(v), 1); out.push(v);
    }
  }
  out.length = long; if (out[0] === out.at(-1)) { const i = out.findIndex((v, k) => k && v !== out[0] && v !== out.at(-2)); if (i > 0) out[long - 1] = out[i]; } // pas de doublon quand la boucle repart
  return out;
}
export const actions = () => Object.entries(ACTIONS).flatMap(([k, a]) => Array(a.poids).fill(k));

// Ce qui va se passer, sans rien changer. a : source, b : cible ({ coins, comets }).
// genre : « don », « echange » ou « vide ». pieces et cometes : ce que la source perd (négatif si elle gagne).
export function issue(action, a, b) {
  const r = { action, genre: 'don', pieces: 0, cometes: 0, secours: false, raison: null };
  if (action === 'echangePieces' || action === 'echangeCometes') {
    const k = action === 'echangePieces' ? 'coins' : 'comets'; r.genre = 'echange';
    if (k === 'comets' && !a.comets && !b.comets) return { ...r, genre: 'vide', raison: 'comete' };
    if (a[k] === b[k]) return { ...r, genre: 'vide', raison: 'egal' };
    r[k === 'coins' ? 'pieces' : 'cometes'] = a[k] - b[k]; return r;
  }
  if (action === 'comete' && a.comets) { r.cometes = 1; return r; }
  r.secours = action === 'comete'; r.pieces = Math.min(r.secours ? SECOURS : ACTIONS[action].n, a.coins);
  return r.pieces ? r : { ...r, genre: 'vide', raison: r.secours ? 'comete' : 'piece' };
}

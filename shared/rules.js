// Règles chiffrées de Cap Comète, partagées entre le serveur, l'affichage et les tests.
// Les valeurs marquées « choix maison » ne sont pas données par le guide de référence.
export const COMET_PRICE = 20;
export const MAX_ITEMS = 3;
export const START_COINS = 10;
export const MIN_TURNS = 10, MAX_TURNS = 30;
export const TEST_TURNS = 3;            // Partie courte pour essayer le jeu : hors guide.
export const FINAL_TURNS = 5;           // Les « 5 derniers tours »
export const BLUE = 3, RED = 3;         // Doublés dans les 5 derniers tours
export const BANK_FEE = 3, BANK_FEE_FINAL = 5;
export const LAP_COINS = 10;            // Tour complet du plateau
export const DOUBLE_DICE_BONUS = 10;
export const VS_COINS = 3, VS_MIN_POT = 10, VS_ADD = 10, VS_SHARES = [70, 20, 10];
export const VS_DIE = 10;               // choix maison : la mise est tirée de 1 à 10
export const PIE_COMET = 50;            // Prix d'un vol d’étoile par la Pie
export const CHANCE_COINS = [5, 7, 10, 12, 15, 17, 20];
export const GIFT_PRICE = [11, 20], GIFT_LAST = 5;
export const BARON_GIFTS = [10, 15, 20, 30], BARON_LAST = 10, BARON_ALL = 10, BARON_MINI = 10, BARON_CONSOLE = 20;
// Lieux de Brumebourg (choix maison, réglés par simulation)
export const WELL_PRICE = 5, WELL_ODDS = 15;          // Puits : 1 chance sur 15, puis 2, puis 3… jusqu'à ce que quelqu'un gagne
export const SCOPE_PRICE = 30, SCOPE_STEP = 5;        // Télescope : prix d'une étoile, puis 5 de plus à chaque vente
export const MILL_START = 5, MILL_GAIN = 3;           // Moulin : pièces dans le sac au départ, puis à chaque tour
export const BOAT_PRICE = 5, QUAY_COINS = [4, 12];    // Barque du quai, et pêche de la case Événement
export const COMET_GAP = 8, WISP_GAP = 5;             // Une étoile ne retombe pas à moins de 8 cases devant l'acheteur ; le feu follet dépose à 5 cases
export const TWO_COMETS_FROM = 5;                     // Deux étoiles en même temps dès 5 joueurs (oui de CapS le 24 décembre 2026) ; 99 pour couper
export const TEAM_WIN = 10, TEAM_TIE = 5; // choix maison : le guide ne donne que « rien pour les perdants »
export const PREDICT = [['item', 0.7], [10, 0.15], [20, 0.15]]; // choix maison : probabilités
export const HIDDEN = [['comet', 1 / 3], [10, 2 / 9], [20, 2 / 9], [30, 2 / 9]]; // choix maison
export const DUEL_STAKES = [5, 10, 20, 30, 50]; // choix maison : le guide ne limite pas la mise

// Case Chance : poids au choix de la maison, résultats du guide.
export const CHANCE = { coins: 45, item: 30, key: 8, bag: 7, half: 10 };

export const BARON = ['don', 'moitie', 'tous', 'comete', 'mini', 'revolution', 'melange', 'blague'];
// La roulette du Baron montre 6 choix en première moitié de partie, puis 7 ou 8.
export const baronSize = (firstHalf, rand = Math.random) => (firstHalf ? 6 : rand() < 0.5 ? 7 : 8);

// Étoiles bonus. Les trois « classiques » d'abord.
export const BONUS = [
  { key: 'mini', classic: true, title: 'As des mini-jeux', sub: 'le plus de mini-jeux gagnés' },
  { key: 'rich', classic: true, title: 'Grande fortune', sub: 'le plus de pièces récoltées au total' },
  { key: 'event', classic: true, title: 'Aventurier', sub: 'le plus d’arrêts sur des cases Événement' },
  { key: 'used', title: 'Bricoleur', sub: 'le plus d’objets utilisés' },
  { key: 'bought', title: 'Bon client', sub: 'le plus d’objets achetés en boutique' },
  { key: 'red', title: 'Poissard', sub: 'le plus d’arrêts sur des cases rouges' },
  { key: 'baron', title: 'Ami du Baron', sub: 'le plus d’arrêts sur des cases DTC' },
  { key: 'steps', title: 'Grand voyageur', sub: 'le plus de cases parcourues avec le dé' },
  { key: 'slow', title: 'Escargot', sub: 'le moins de cases parcourues avec le dé' },
];
export const bonusCount = (mode, turns) => (mode === 'classique' ? 3 : mode === 'toutes' ? (turns >= 30 ? 3 : 2) : 0);

export const isFinal = (turn, turns) => turns - turn < FINAL_TURNS;
export const isLast = (turn, turns) => turn >= turns;
export const isFirstHalf = (turn, turns) => turn <= turns / 2;
export const isDoubled = (turn, turns) => turn % 5 === 0 && !isLast(turn, turns);

// Combien de tours l'hôte peut encore ajouter (une seule fois par partie, jamais au dernier tour).
export const canExtend = (turn, turns, done) => (done || isLast(turn, turns) ? 0 : Math.max(0, MAX_TURNS - turns));

// =====================================================================================
// ADAPTATIONS DE 2 À 8 JOUEURS
// Le guide ne décrit que des parties à 4. Tout ce qui en dépend est regroupé ici, et
// chaque règle redonne exactement celle du guide quand il y a 4 joueurs.
// =====================================================================================

// Mini-jeu « chacun pour soi » : 10 / 3 / 2 / 0, puis 0 pièce de la 4e à la 8e place.
export const ffaCoins = (place) => [10, 3, 2][place - 1] ?? 0;

// « 3e ou 4e » devient la moitié basse du classement (5e à 8e à huit joueurs).
export const inLowerHalf = (place, count) => place > Math.ceil(count / 2);

// Qui affronte qui, selon les panneaux bleus (0) et rouges (1). À 4 joueurs : 4-0 tous,
// 3-1 un contre tous, 2-2 équipes. Au-delà, la même proportion décide, le joueur seul est tiré
// dans la couleur minoritaire et les équipes sont rééquilibrées à un joueur près.
export function matchup(panels, rand = Math.random) {
  const pids = Object.keys(panels).map(Number), side = [0, 1].map((c) => pids.filter((p) => panels[p] === c));
  const [few, many] = side[0].length <= side[1].length ? side : [side[1], side[0]];
  const share = (4 * few.length) / pids.length, draw = (a) => a.splice(Math.floor(rand() * a.length), 1)[0];
  if (pids.length < 3 || share < 0.75) return { format: 'tous' };
  if (share < 1.5) return { format: 'seul', solo: draw([...few]) };
  while (many.length - few.length > 1) few.push(draw(many));
  return { format: 'equipes', teams: Object.fromEntries(pids.map((p) => [p, side[0].includes(p) ? 0 : 1])) };
}
// Même tirage quand le format est imposé sans panneaux (mode mini-jeux, type désactivé).
export function forceFormat(format, pids, rand = Math.random) {
  const mix = pids.map((p) => [rand(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  if (format === 'seul') return { format, solo: mix[0] };
  if (format === 'equipes') return { format, teams: Object.fromEntries(mix.map((p, i) => [p, i % 2])) };
  return { format: 'tous' };
}

// Case VS : 70 / 20 / 10 % pour les trois premiers rangs. Des joueurs à égalité se partagent
// les parts des rangs qu'ils occupent (45 % à deux premiers, 33 % à trois, etc.).
// Les pièces restantes sont distribuées une à une au hasard.
export function vsPayout(pot, places, rand = Math.random) {
  const pids = Object.keys(places).map(Number), out = {};
  for (const p of pids) {
    const tied = pids.filter((q) => places[q] === places[p]).length;
    let pct = 0; for (let r = places[p]; r < places[p] + tied; r++) pct += VS_SHARES[r - 1] ?? 0;
    out[p] = Math.floor((pot * Math.floor(pct / tied)) / 100);
  }
  let rest = pot - Object.values(out).reduce((a, b) => a + b, 0);
  while (rest-- > 0) out[pids[Math.floor(rand() * pids.length)]]++;
  return out;
}

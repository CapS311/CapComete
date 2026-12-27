// Playtest de la map : ce qu'on peut essayer, case par case, et les issues qu'on peut imposer. Le serveur joue l'essai (game/playtest.js), l'écran affiche la liste (public/js/interface/playtest.js).
// id : une lettre de SPACES ou de PLACES (content.js), ou un moment à part. issues : [clé, nom] ; « hasard » laisse le jeu tirer comme en partie.
import { SPACES, PLACES } from './content.js';

const HASARD = ['hasard', 'Au hasard'], FIN = [['normal', 'En début de partie'], ['final', 'Dans les 5 derniers tours']];
const cases = (id, issues = []) => ({ id, genre: 'case', nom: SPACES[id].name, color: SPACES[id].color, glyph: SPACES[id].glyph, issues }), lieu = (id, issues = []) => ({ id, genre: 'lieu', nom: PLACES[id].name, color: PLACES[id].color, glyph: PLACES[id].glyph, issues });
export const TESTS = [
  cases('B', FIN), cases('R', FIN),
  cases('E', [['pont', 'Feu follet (étang)'], ['bois', 'Arbre fesses (bois)'], ['quai', 'Pêche (quai)'], ['main', 'Cloche (village)']]),
  cases('C', [HASARD, ['coins', 'Des pièces'], ['item', 'Un objet'], ['key', 'La clé'], ['bag', 'Le sac à objets'], ['half', 'Étoile à moitié prix']]),
  cases('I', [['roue', 'La roue'], ['pince', 'La pince'], ['caddie', 'Le caddie'], ['tonneaux', 'Les tonneaux']]),
  cases('V'),
  cases('X', [HASARD, ['pieces', '15 pièces'], ['gros', '30 pièces'], ['comete', 'Une étoile'], ['echangePieces', 'Échange de pièces'], ['echangeCometes', 'Échange d’étoiles']]),
  cases('K', [['arret', 'Je m’arrête dessus'], ['passage', 'Je passe devant'], ['vide', 'Coffre vide']]),
  cases('G', [HASARD, ['don', 'Don de pièces'], ['moitie', 'Moitié des pièces'], ['tous', 'Tout le monde paie'], ['comete', 'Étoile confisquée'], ['chasse', 'Pas d’étoile à prendre'], ['mini', 'Épreuve du Baron'], ['revolution', 'Révolution'], ['melange', 'Mélange'], ['blague', 'La blague'], ['pitie', 'Le Baron a pitié']]),
  { id: 'comete', genre: 'lieu', nom: 'L’étoile', color: '#ffd23f', glyph: '☄', issues: [['riche', 'J’ai les 20 pièces'], ['pauvre', 'Il me manque des pièces']] },
  { id: 'duel', genre: 'lieu', nom: 'Rencontre', color: '#ff8e9b', glyph: 'VS', issues: [] },
  lieu('S'), lieu('F'), lieu('O'), lieu('T'),
  lieu('W', [['vente', 'Il me vend un truc'], ['pitie', 'Il a pitié']]),
  lieu('P', [HASARD, ['gagne', 'Vœu exaucé'], ['rate', 'Vœu raté']]),
  lieu('H'), lieu('M'), lieu('N'),
];
export const trouver = (id) => TESTS.find((t) => t.id === id);
export const nomIssue = (id, issue) => trouver(id)?.issues.find(([k]) => k === issue)?.[1] ?? null;

// Réglages d'un joueur pour chaque skin, choisis dans le casier : sa démarche, son emote favorite (jouée quand il gagne) et sa roue d'emotes.
// Le navigateur les garde par skin (public/js/style.js) ; le serveur les vérifie ici et les montre à tout le monde.
import { EMOTES } from './emotes.js';
import { PERSOS } from './personnages.js';

// anime : animations capturées de CapS (captures.js), avec le nom de la marche ; les autres démarches sont écrites dans public/js/brume/demarches.js.
export const DEMARCHES = [
  { id: 'normale', nom: 'Normale' }, { id: 'vraie', nom: 'Comme en vrai', anime: 'marche' }, { id: 'frime', nom: 'La Frime', anime: 'frime' },
  { id: 'patron', nom: 'Le Patron' }, { id: 'cabri', nom: 'Le Cabri' }, { id: 'espion', nom: 'L’Espion' }, { id: 'defile', nom: 'Le Défilé' }, { id: 'lundi', nom: 'Lundi matin' },
  { id: 'ninja', nom: 'Le Ninja' }, { id: 'zombie', nom: 'Le Zombie' }, { id: 'robot', nom: 'Le Robot' }, { id: 'canard', nom: 'Le Canard' },
];
export const PARTS = 8; // parts de la roue
const ROUE = ['saluer', 'moquer', 'bouder', 'salto', 'breakdance', 'hiphop', 'galop', 'groove'], emote = (id) => EMOTES.some((e) => e.id === id);
export const styleDefaut = (perso) => ({ demarche: PERSOS.find((p) => p.id === perso)?.demarche ? 'vraie' : 'normale', favori: 'groove', roue: [...ROUE] });
// Un réglage absent, inconnu ou en double reprend une valeur correcte ; la roue a toujours huit emotes différentes.
export function styleValide(perso, s) {
  const d = styleDefaut(perso), voulu = Array.isArray(s?.roue) ? s.roue.slice(0, PARTS) : d.roue, roue = [];
  for (let i = 0; i < PARTS; i++) roue.push(emote(voulu[i]) && !roue.includes(voulu[i]) ? voulu[i] : null);
  const reste = [...ROUE, ...EMOTES.map((e) => e.id)].filter((id) => !roue.includes(id));
  return { demarche: DEMARCHES.some((x) => x.id === s?.demarche) ? s.demarche : d.demarche, favori: emote(s?.favori) ? s.favori : d.favori, roue: roue.map((id) => id ?? reste.splice(0, 1)[0]) };
}
// Bots : leur skin garde sa démarche, l'emote de victoire est tirée au hasard.
export const styleBot = (perso) => styleValide(perso, { favori: EMOTES[Math.floor(Math.random() * EMOTES.length)].id });

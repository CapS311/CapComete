// Tirage des mini-jeux : jamais deux fois le même dans une partie, tant qu'il en reste un neuf pour ce nombre de joueurs.
import assert from 'node:assert/strict';
import { Room } from '../game/room.js';
import { MINIS, MINI_TYPES, JEUX_OBJET } from '../shared/content.js';
import { MINI_IDS } from '../game/minigames.js';

const salle = (n, mode, types) => { const r = new Room('TEST', { speed: 5000 }); r.run = async () => {}; for (let i = 0; i < n; i++) r.addPlayer(null, '', true); r.settings.mode = mode; if (types) r.settings.types = types; r.start(); return r; };
const possibles = (n) => MINI_IDS.filter((i) => MINIS[i].format === 'tous' || (n === 2 ? MINIS[i].format === 'duel' : ['seul', 'equipes'].includes(MINIS[i].format))).length;
for (const n of [2, 3, 4, 8]) for (const mode of ['plateau', 'mini']) for (let g = 0; g < 100; g++) {
  const r = salle(n, mode), N = possibles(n), s = [];
  for (let k = 0; k < N * 2; k++) { for (const p of r.players) p.panel = null; const m = r.pickTurnMini(), t = m.tirage; assert(t.ids.includes(m.id) && new Set(t.ids).size === t.ids.length, 'le manège montre le mini-jeu tiré, sans doublon'); if (k < N) assert(t.neufs === N - k && t.ids.every((i) => !s.includes(i)), 'le manège ne montre que des mini-jeux neufs'); s.push(m.id); }
  assert.equal(new Set(s.slice(0, N)).size, N, `${mode} à ${n} : un mini-jeu est sorti deux fois`); assert(s.every((x, i) => !i || x !== s[i - 1]), 'deux fois de suite');
}
for (const type of Object.keys(MINI_TYPES)) { const r = salle(4, 'plateau', [type]); for (let k = 0; k < 30; k++) { const m = r.pickTurnMini(); assert(m.tirage.ids.length, type); } } // un seul type autorisé : la partie continue
// Parties complètes, avec duels, cases VS, épreuves du Baron et cases Objet : seuls les jeux d'objet peuvent revenir, jamais deux fois de suite.
await Promise.all([2, 4, 8].flatMap((n) => Array.from({ length: 4 }, async () => {
  const r = new Room('TEST', { speed: 5000 }), s = []; for (let i = 0; i < n; i++) r.addPlayer(null, '', true); r.settings.turns = 10; const cast = r.cast.bind(r); r.cast = (m) => { if (m.t === 'mini' && m.stage === 'intro') s.push([m.id, m.annonce, m.kind]); cast(m); };
  const objets = []; Object.defineProperty(r, 'jeuObjet', { get: () => objets.at(-1), set: (v) => objets.push(v) });
  r.start(); await r.running; const ids = s.map((x) => x[0]).filter((i) => !JEUX_OBJET.includes(i)); assert(objets.every((x, i) => !i || x !== objets[i - 1]), `cases Objet : ${objets}`); assert.equal(new Set(ids).size, ids.length, `partie à ${n} : ${ids}`); assert(s.every(([, a, k]) => (a === 'tirage') === (k === 'turn')));
})));
console.log(`tirage vérifié : ${possibles(2)} mini-jeux à 2 joueurs, ${possibles(4)} à partir de 3`);

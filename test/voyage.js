// Voyage du début : l'envol et la navette avant la question du tuto ; passage à plusieurs écrans, retour après une coupure.
import assert from 'node:assert/strict';
import { Room } from '../game/room.js';
import { SCENES } from '../shared/animations.js';

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
function salon({ speed = 1, ecrans = ['a'], regle = {} } = {}) { const log = [], r = new Room('TEST', { speed, send: (cid, s) => log.push([cid, JSON.parse(s)]) }); for (const c of ecrans) { r.join(c); r.addPlayer(c, c); } r.addPlayer(null, '', true); Object.assign(r.settings, regle); r.start(); return { r, log, dit: (e, c = 'a') => log.filter(([q, m]) => q === c && m.e === e).length }; }

{ const s = salon({ ecrans: ['a', 'b'] }); assert.equal(s.dit('voyage'), 1); assert.equal(s.dit('voyage', 'b'), 1); const e = s.r.state(); assert(e.voyage && e.phase === 'board' && e.comet === null, 'étoile cachée pendant le voyage'); assert(!s.r.pending);
  s.r.passer('a'); await pause(20); assert(s.r.state().voyage, 'il faut que tous passent'); s.log.length = 0; s.r.resume('b'); const m = s.log.find(([, q]) => q.e === 'voyage')[1]; assert(m.deja >= 0 && m.deja < 1, 'un écran qui revient reprend au bon instant');
  s.r.passer('b'); await pause(20); assert(!s.r.state().voyage); assert.equal(s.r.pending?.msg.kind, 'tuto', 'puis la question du tuto'); s.r.destroy(); }
{ const s = salon({ speed: 200 }); await pause(SCENES.voyage * 5 + 60); assert(!s.r.state().voyage && s.r.pending, 'la scène finit seule'); s.r.destroy(); }
{ const s = salon({ regle: { map: 'braise' } }); assert.equal(s.dit('voyage'), 0, 'seulement vers Brumebourg'); s.r.destroy(); }
{ const s = salon({ regle: { mode: 'mini' } }); assert.equal(s.dit('voyage'), 0, 'pas en mode mini-jeux seuls'); s.r.destroy(); }
{ const s = salon(); s.r.setAway('a', true); await pause(20); assert(s.r.voyageDe); s.r.destroy(); }
console.log('voyage : ok');
process.exit(0);

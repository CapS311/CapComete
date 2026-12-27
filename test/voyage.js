// Lancement : l'envol, le chargement de la map par chaque écran, puis la navette, avant la question du tuto ; passage à plusieurs écrans, retour après une coupure.
import assert from 'node:assert/strict';
import { Room } from '../game/room.js';
import { SCENES, CHARGE } from '../shared/animations.js';

const pause = (ms) => new Promise((r) => setTimeout(r, ms)), jusque = async (f) => { for (let i = 0; i < 600; i++) { if (f()) return; await pause(5); } assert.fail(`jamais : ${f}`); }; CHARGE.MIN = 0.1;
function salon({ speed = 1, ecrans = ['a'], regle = {} } = {}) { const log = [], r = new Room('TEST', { speed, send: (cid, s) => log.push([cid, JSON.parse(s)]) }); for (const c of ecrans) { r.join(c); r.addPlayer(c, c); } r.addPlayer(null, '', true); Object.assign(r.settings, regle); r.start(); return { r, log, dit: (e, c = 'a') => log.filter(([q, m]) => q === c && m.e === e).length }; }

{ // deux actes, le chargement entre les deux, et il faut que tous passent
  const s = salon({ ecrans: ['a', 'b'] }), { r } = s; assert.equal(s.dit('voyage'), 1); assert.equal(s.dit('voyage', 'b'), 1); const e = r.state(); assert(e.voyage && !e.charge && e.phase === 'board' && e.comet === null, 'étoile cachée');
  r.passer('a'); await pause(20); assert.equal(r.voyageDe?.acte, 1, 'il faut que tous passent'); r.passer('b'); await jusque(() => r.state().charge); assert(r.state().voyage && r.state().comet === null);
  r.avanceCharge('a', 1); r.avanceCharge('b', 0.4); r.avanceCharge('b', 0.2); r.avanceCharge('b', 'x'); r.avanceCharge('z', 1); assert.deepEqual(r.state().charge, { a: 1, b: 0.4 }, 'jamais en arrière, et seulement les écrans du salon');
  await pause(500); assert(r.state().charge, 'on attend le plus lent'); r.avanceCharge('b', 1); await jusque(() => r.voyageDe?.acte === 2); assert.equal(s.dit('voyage'), 2); assert.equal(r.state().charge, null);
  s.log.length = 0; r.resume('b'); const m = s.log.find(([, q]) => q.e === 'voyage')[1]; assert(m.acte === 2 && m.deja >= 0 && m.deja < 2, 'retour après une coupure');
  r.passer('a'); r.passer('b'); await jusque(() => r.pending); assert(!r.state().voyage); assert.equal(r.pending.msg.kind, 'tuto', 'puis la question du tuto'); r.destroy(); }
{ const s = salon({ speed: 200 }); await jusque(() => s.r.pending); assert(!s.r.state().voyage, 'un écran muet ne bloque pas la partie'); s.r.destroy(); }
{ // un joueur qui part pendant le chargement n'est plus attendu
  const { r } = salon({ ecrans: ['a', 'b'], regle: { map: 'shibuya' } }); assert(r.state().charge, 'sans navette, on charge tout de suite'); r.avanceCharge('a', 1); await pause(400); assert(r.charge); r.setAway('b', true); await jusque(() => !r.enRoute); r.destroy(); }
for (const map of ['shibuya', 'roquettes']) { const s = salon({ regle: { map } }); s.r.avanceCharge('a', 1); await jusque(() => s.dit('start')); assert.equal(s.dit('voyage'), 0, 'la navette ne va qu’à Brumebourg'); s.r.destroy(); }
{ const s = salon({ regle: { mode: 'mini' } }); assert(!s.r.enRoute && s.dit('voyage') === 0, 'rien en mode mini-jeux seuls'); s.r.destroy(); }
{ const s = salon(); s.r.setAway('a', true); await pause(20); assert(s.r.voyageDe); s.r.destroy(); }
assert(SCENES.envol > 0 && SCENES.voyage > 0); console.log('voyage et chargement : ok'); process.exit(0);

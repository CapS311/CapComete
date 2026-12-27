// Tuto de la map : question à l'hôte, chapitres, passage à plusieurs écrans, arrêt, retour après une coupure.
import assert from 'node:assert/strict';
import { Room } from '../game/room.js';
import { TUTO } from '../shared/tuto.js';
import { CHARGE } from '../shared/animations.js';

const pause = (ms) => new Promise((r) => setTimeout(r, ms)), jusque = async (f) => { for (let i = 0; i < 400; i++) { if (f()) return; await pause(5); } assert.fail(`jamais : ${f}`); };
function salon({ speed = 1, ecrans = ['a'], bots = 2, regle = {} } = {}) {
  const log = [], r = new Room('TEST', { speed, send: (cid, s) => log.push([cid, JSON.parse(s)]) }); for (const c of ecrans) { r.join(c); r.addPlayer(c, c); } for (let i = 0; i < bots; i++) r.addPlayer(null, '', true); Object.assign(r.settings, regle);
  CHARGE.MIN = 0; r.start(); const passe = setInterval(() => { if (!r.enRoute || r.dead) return clearInterval(passe); for (const c of ecrans) { r.passer(c); r.avanceCharge(c, 1); } }, 5); /* le voyage du début, passé par tous */ return { r, log, chap: (c = 'a') => log.filter(([q, m]) => q === c && m.e === 'tuto').map(([, m]) => m.n), dit: (f) => log.some(([, m]) => f(m)) };
}
const question = async (s) => { await jusque(() => s.r.pending?.msg.kind === 'tuto'); return s.r.pending; }, debut = (s) => jusque(() => s.dit((m) => m.e === 'start'));

{ const s = salon(), q = await question(s); assert.equal(q.timer, null, 'seul : la question attend'); assert.equal(s.r.state().comet, null, 'comète cachée'); assert(s.r.state().tuto); s.r.answer('a', q.id, 'non'); await debut(s); assert.deepEqual(s.chap(), []); assert(!s.r.state().tuto && s.r.state().comet !== null); s.r.destroy(); }
{ const s = salon({ speed: 4000 }), q = await question(s); s.r.answer('a', q.id, 'oui'); await debut(s); assert.deepEqual(s.chap(), TUTO.map((_, i) => i), 'tous les chapitres, dans l’ordre'); s.r.destroy(); }
{ // deux écrans : les deux doivent passer ; seul l'hôte arrête ; un écran qui revient retrouve le chapitre
  const s = salon({ ecrans: ['a', 'b'] }), q = await question(s); assert(q.timer, 'à plusieurs : temps limité'); s.r.answer('b', q.id, 'oui'); assert(s.r.pending, 'seul l’hôte répond'); s.r.answer('a', q.id, 'oui'); await jusque(() => s.chap().length === 1);
  s.r.passer('a'); await pause(20); assert.equal(s.chap().length, 1); s.r.passer('b'); await jusque(() => s.chap('b').length === 2);
  s.log.length = 0; s.r.resume('b'); assert.deepEqual(s.chap('b'), [1]); s.r.finTuto('b'); await pause(20); assert(s.r.state().tuto, 'un invité n’arrête pas'); s.r.finTuto('a'); await debut(s); assert(!s.r.state().tuto && !s.r.tutoMsg); s.r.destroy();
}
{ const s = salon({ ecrans: ['a', 'b'] }); await question(s); s.r.setAway('a', true); await debut(s); assert.deepEqual(s.chap('b'), [], 'hôte parti pendant la question : on joue'); s.r.destroy(); }
for (const regle of [{ map: 'braise' }, { mode: 'mini', turns: 3 }]) { const s = salon({ regle }); await debut(s); assert(!s.dit((m) => m.kind === 'tuto'), 'pas de tuto ici'); s.r.destroy(); }
for (const c of TUTO) assert((c.texte.replaceAll('**', '').length + c.titre.length + (c.cases ?? []).flat().join('').length) / c.d < 18, `${c.id} : trop court pour être lu`);
console.log('tuto : ok');
process.exit(0);

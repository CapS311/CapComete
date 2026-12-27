// Menu pause : seul sur le serveur, la partie s'arrête ; à plusieurs, jamais ; l'hôte ramène au salon à tout moment ; celui qui part laisse sa place à un bot.
import assert from 'node:assert/strict';
import { Room } from '../game/room.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, quoi, ms = 20000) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(`délai dépassé : ${quoi}`); await wait(5); } };
const salon = (...cids) => { const log = [], r = new Room('TEST', { send: (c, s) => log.push(JSON.parse(s)) }); for (const c of cids) { r.join(c); r.addPlayer(c, c); } while (r.players.length < 4) r.addPlayer(null, '', true); r.log = log; return r; };
const nb = (r, t) => r.log.filter((m) => m.t === t).length;

// Mini-jeu, seul : plus rien ne bouge, puis 3, 2, 1 et il reprend.
{
  const r = salon('a'); r.trial('pluie', { total: 4 }); await until(() => r.phase === 'intro' && !r.passe, 'consigne', 30000); await until(() => nb(r, 'snap') > 5, 'entraînement');
  r.pause('a', true); assert(r.log.at(-1).fige); let n = nb(r, 'snap'); await wait(300); assert(nb(r, 'snap') - n <= 1, 'entraînement arrêté'); r.pause('a', false); await until(() => nb(r, 'snap') > n + 5, 'entraînement repris', 2000);
  r.ready('a'); await until(() => r.direct, 'manche'); await wait(300); r.pause('a', true); assert.equal(r.log.at(-1).fige, true); await wait(100); n = nb(r, 'snap'); const c = nb(r, 'compte'); await wait(500); assert.equal(nb(r, 'snap'), n, 'manche arrêtée');
  r.pause('a', false); await wait(1500); assert.equal(nb(r, 'compte'), c + 1); assert.equal(nb(r, 'snap'), n, 'décompte avant de reprendre'); r.pause('a', true); await wait(2000); r.pause('a', false); await wait(500); assert.equal(nb(r, 'compte'), c + 2, 'pause pendant le décompte'); await until(() => nb(r, 'snap') > n + 5, 'manche reprise', 5000);
  const t = Date.now(); r.terminer(); await until(() => r.phase === 'lobby', 'essai arrêté'); assert(Date.now() - t < 300); assert.equal(r.essai, null); assert.equal(r.mini, null); assert.equal(r.settings.mode, 'plateau'); assert.equal(r.arret, false);
}
// Plateau, seul : la question à durée limitée attend, et l'étape suivante aussi.
{
  const r = salon('a'); r.settings.turns = 5; r.start(); await until(() => r.passe, 'voyage'); r.passer('a'); r.pause('a', true); await wait(1200); const k = r.log.length; await wait(1500); assert.equal(r.log.length, k, 'plateau arrêté'); r.pause('a', false); await wait(50); assert(r.log.length > k);
  r.terminer(); await until(() => r.phase === 'lobby', 'partie arrêtée'); assert.equal(r.enRoute, false);
  let v = null; r.phase = 'board'; r.ask(r.players[0], 'comet', '', [{ v: 'yes' }], { delai: 200 }).then((x) => { v = x; }); r.pause('a', true); await wait(500); assert.equal(v, null, 'la question attend'); r.pause('a', false); await wait(100); assert.equal(v, null, 'avec tout son temps'); await wait(250); assert.equal(v, 'yes');
  r.phase = 'lobby'; r.start(); await until(() => r.passe, 'nouvelle partie'); r.pause('a', true); r.terminer(); await until(() => r.phase === 'lobby', 'arrêt pendant la pause'); assert.equal(r.gele, null); r.destroy();
}
// À plusieurs écrans : le menu de l'un ne bloque personne ; un retour met fin à la pause.
{
  const r = salon('a', 'b'); r.start(); r.pause('a', true); assert.equal(r.gele, null, 'pas de pause à plusieurs');
  r.setAway('b', true); r.pause('a', true); assert(r.gele); r.setAway('b', false); assert.equal(r.gele, null, 'un ami revient : la partie repart');
  r.setAway('a', true); assert.equal(r.host, 'b'); assert(r.players.find((p) => p.cid === 'a').away); r.terminer(); await until(() => r.phase === 'lobby', 'fin'); assert(!r.players.some((p) => p.cid === 'a')); r.destroy();
}
console.log('menu pause vérifié'); process.exit(0);

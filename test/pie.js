// Duel contre la Pie : de 0 à 20 pièces volées selon la jauge, appuis refusés hors du duel, trop rapides ou venus d'un autre écran.
import assert from 'node:assert/strict';
import { Room } from '../game/room.js';
import { PIE as K, butin } from '../shared/pie.js';

assert.deepEqual([butin(0, 60), butin(1, 60), butin(0.5, 60), butin(0, 7), butin(1, 7), butin(0, 0)], [20, 0, 10, 7, 0, 0]);
// La victime « a » appuie « rythme » fois par seconde. Rend les pièces perdues ; une seconde de jeu dure 50 ms ici.
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function duel({ rythme = 0, pieces = 60, bot = false, niveau = 1, triche = null, part = false }) {
  const msgs = [], r = new Room('TEST', { speed: 1e9, send: (c, s) => c === 'b' && msgs.push(JSON.parse(s)) }); r.run = async () => {}; r.join('a'); r.join('b'); const q = r.addPlayer('a', 'Lou', bot), p = r.addPlayer(null, '', true); r.settings.level = niveau; r.start(); q.coins = pieces; p.coins = 10;
  let elan = 0, avant = 0; r.sleep = async (ms) => { const v = r.duelPie; if (!v) return; if (!v.ouvert) { r.defend('a', q.pid); assert.equal(v.appuis, 0, 'trop tôt'); return; } if (v.t < K.ARRIVEE - 0.01) return; if (part && v.t > 6) r.setAway('a', true); triche?.(r, q); if (ms > 100 * 1.5) return; for (elan += rythme * ms / 1000; elan >= 1; elan--) r.defend('a', q.pid); avant = v.appuis; };
  await r.arrache(p, q); r.defend('a', q.pid); const perdu = pieces - q.coins; assert.equal(p.coins, 10 + perdu, 'tout va au voleur'); assert.equal(r.duelPie, null); assert.equal(msgs.filter((m) => m.e === 'pieFin').length, 1); assert.equal(msgs.find((m) => m.e === 'pieFin').n, perdu); r.destroy(); return perdu;
}
const mesures = []; for (const rythme of [0, 3, 5, 6, 7, 8, 9, 10, 11]) mesures.push(await duel({ rythme })); console.log('appuis par seconde 0, 3, 5, 6, 7, 8, 9, 10, 11 : pièces volées', mesures.join(', '));
assert.equal(mesures[0], 20); assert.equal(mesures.at(-1), 0); mesures.reduce((a, b) => { assert(b <= a, 'plus on appuie, moins on perd'); return b; }); assert(mesures[4] > 5 && mesures[4] < 14);
assert.equal(await duel({ pieces: 6 }), 6); assert.equal(await duel({ rythme: 11, pieces: 6 }), 0);
assert.equal(await duel({ triche: (r, q) => { r.defend('b', q.pid); r.defend('a', 99); } }), 20, 'seul son écran compte');
{ let max = 0; await duel({ triche: (r, q) => { for (let i = 0; i < 50; i++) r.defend('a', q.pid); max = Math.max(max, r.duelPie.appuis); } }); assert(max <= K.AVANCE + K.CADENCE * K.DUREE + 1, 'cadence limitée'); }
assert(await duel({ part: true }) < 20, 'parti en plein duel : un robot finit');
for (const niveau of [0, 1, 2]) { let s = 0; for (let i = 0; i < 40; i++) s += await duel({ bot: true, niveau }); console.log(`robot niveau ${niveau} : ${(s / 40).toFixed(1)} pièces volées`); }
console.log('pie : ok');
process.exit(0);

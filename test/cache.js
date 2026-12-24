// Cache-cache à la ferme : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { CACHE as K, CACHER, CHERCHER, FOUILLE, FIN, CACHETTES, cour } from '../shared/cache.js';

const DT = 1 / 30, N = +process.argv[2] || 400, make = (n, auto = false, level = 1, solo = 1) => new Mini('cache', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, { solo });
const jusque = (w, f, max = 90) => { for (let t = 0; !f() && t < max; t += DT) w.step(DT); assert(f(), `étape jamais atteinte (${w.s})`); };
// Place les joueurs 2, 3… dans les cachettes données, puis fouille dans l'ordre donné.
function partie(lieux, fouilles) {
  const w = make(lieux.length + 1); lieux.forEach((n, i) => w.choix(i + 2, n)); jusque(w, () => w.s === CHERCHER);
  for (const n of fouilles) { if (w.s === FIN) break; w.choix(1, n); assert.equal(w.s, FOUILLE); jusque(w, () => w.s !== FOUILLE); }
  return w;
}

{ // trois chances : tout le monde trouvé, le chercheur gagne ; un seul oublié, il perd
  let w = partie([0, 2, 2, 4], [0, 2, 4]); assert.equal(w.s, FIN); assert.deepEqual(w.results().filter((r) => r.place === 1).map((r) => r.pid), [1]);
  w = partie([0, 2, 3, 4], [0, 2, 4]); assert.equal(w.s, FIN); assert.deepEqual(w.results().filter((r) => r.place === 1).map((r) => r.pid), [2, 3, 4, 5]);
  w = partie([3, 3, 3, 3, 3, 3, 3], [3]); assert.equal(w.s, FIN, 'une chance suffit si tout le monde est au même endroit'); assert(w.def.won(w));
  w = partie([1], [0, 2, 3]); assert.equal(w.s, FIN); assert(!w.def.won(w)); assert.equal(w.essais.length, K.CHANCES); jusque(w, () => w.over);
}
{ // secret, choix modifiable, et rien avant l'heure
  const w = make(3); w.choix(1, 2); assert.equal(w.essais.length, 0, 'le chercheur ne fouille pas pendant qu’on se cache');
  w.choix(2, 4); assert.deepEqual(w.snap().x.c, [[2, 1, 0], [3, 0, 0]], 'la cachette n’est pas envoyée'); w.choix(2, 1); w.choix(3, 9); w.choix(3, 1.5); assert.equal(w.players[1].cachette, 1); assert.equal(w.players[2].cachette, -1);
  jusque(w, () => w.s === CHERCHER); assert(w.t >= K.DUREE[CACHER]); assert(w.players[2].cachette >= 0, 'cachette tirée au sort s’il n’a rien choisi'); w.choix(2, 3); assert.equal(w.players[1].cachette, 1, 'on ne bouge plus');
  w.choix(1, 0); jusque(w, () => w.s === CHERCHER); w.choix(1, 0); assert.equal(w.s, CHERCHER, 'on ne fouille pas deux fois au même endroit');
  jusque(w, () => w.essais.length === 2); assert.notEqual(w.essais[1], 0); // temps écoulé : fouille au hasard
}
{ // tout le monde a choisi : on n'attend pas
  const w = make(3); w.step(DT); w.choix(2, 0); w.choix(3, 1); jusque(w, () => w.s !== CACHER); assert(w.t < 3);
}
for (let n = 1; n <= 7; n++) { const L = cour(n); for (const [i, a] of L.entries()) for (const b of L.slice(i + 1)) assert(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.2); }
assert.equal(CACHETTES.length, 5);
for (const level of [0, 1, 2]) console.log(`niveau ${level} : le chercheur gagne`, [2, 3, 4, 5, 6, 7, 8].map((n) => { let k = 0, t = 0; for (let i = 0; i < N; i++) { const w = make(n, true, level); jusque(w, () => w.over); assert(w.t < w.limit); if (w.def.won(w)) k++; t += w.t / N; } return `x${n} ${Math.round(100 * k / N)} % (${t.toFixed(0)} s)`; }).join(', '));
console.log('Cache-cache : tout est bon.');

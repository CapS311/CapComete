// Quel boulet ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { CANONS as K, places, tourne } from '../shared/canons.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('canons', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z, ang) => Object.assign(p, { x, z, ang }), appuie = (w, pid) => { w.input(pid, 0, 0, true); w.step(DT); w.input(pid, 0, 0, false); };
for (let n = 2; n <= 8; n++) { const l = places(n); for (let i = 0; i < n; i++) { assert((Math.abs(l[i][0]) + K.RT + 0.6) / K.MUR[0] < 1 && (Math.abs(l[i][1]) + K.RT + 0.6) / K.MUR[1] < 1); for (let j = 0; j < i; j++) assert(Math.hypot(l[i][0] - l[j][0], l[i][1] - l[j][1]) > K.BOUCHE + K.RT + 0.3, `places trop serrées à ${n}`); } }
assert(tourne(0) === tourne(K.VITE) && tourne(59) > tourne(0) * 1.4);
const duel = (ang) => { const w = make(2), [a, b] = w.players; pose(a, -4, 0, Math.PI / 2); pose(b, 4, 0, ang); b.pause = 9; return [w, a, b]; };
{ const [w, a, b] = duel(0); appuie(w, 1); assert.equal(w.boulets.length, 1); passe(w, 0.6); assert.equal(b.vies, 2); assert(b.sauf > 0); assert.equal(a.vies, 3); } // de côté : une vie
{ const [w, , b] = duel(-Math.PI / 2); appuie(w, 1); passe(w, 0.6); assert.equal(b.vies, 3); assert.equal(w.boulets.length, 0); } // dans le canon : rien
{ const [w, , b] = duel(0); b.sauf = 2; appuie(w, 1); passe(w, 0.6); assert.equal(b.vies, 3); } // intouchable
{ const [w, a] = duel(-Math.PI / 2); appuie(w, 1); appuie(w, 1); assert.equal(w.num, 1); const g = a.ang; passe(w, K.PAUSE - 0.15); assert.equal(a.ang, g); passe(w, 0.4); assert(a.ang !== g); passe(w, K.RECHARGE); appuie(w, 1); assert.equal(w.num, 2); } // arrêt, recharge
{ const [w] = duel(-Math.PI / 2); w.input(1, 0, 0, true); w.input(2, 0, 0, true); w.step(DT); assert.equal(w.num, 2); passe(w, 0.6); assert.equal(w.boulets.length, 0); assert(w.players.every((p) => p.vies === 3)); } // deux boulets se percutent
{ const [w, a, b] = duel(0); b.vies = 1; appuie(w, 1); passe(w, 0.6); assert(!b.alive && w.fin >= 0); while (!w.over) w.step(DT); assert.deepEqual(w.results().map((r) => [r.pid, r.place]), [[1, 1], [2, 2]]); assert(a.alive); }
{ const w = make(3); w.players[1].vies = 2; while (!w.over) w.step(DT); assert(w.t < w.limit); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 3]); } // au temps : le plus de vies
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, temps = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); }
    const r = w.results(); t += w.age; temps += w.age >= K.LIMITE; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, au bout du temps ${Math.round(100 * temps / N)} %, ex æquo ${Math.round(100 * tie / N)} %, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

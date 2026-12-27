// Ascenseur pour les gros gaz : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { ASCENSEUR as K, MANCHES, departs } from '../shared/ascenseur.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('ascenseur', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, nuage = (w, x, z) => { const g = { n: 99, x, z, vx: 0, vz: 0, r: 0.9, age: 1 }; w.nuages.push(g); return g; };
for (let n = 2; n <= 8; n++) assert(departs(n).every(([x, z]) => Math.abs(x) < K.CABINE[0] - K.RJ && Math.abs(z) < K.CABINE[1] - K.RJ && Math.hypot(x, z) > 1.5));
{ // dans un nuage on pue, l'éventail le renvoie sur l'autre
  const w = make(3), [a, b, c] = w.players; w.papy.attend = 99; w.papy.vers = [0, 0]; Object.assign(a, { x: -4, z: 2 }); Object.assign(b, { x: 0.5, z: 2 }); Object.assign(c, { x: 4, z: -2 }); const g = nuage(w, -3.4, 2); passe(w, 0.5); assert(a.pue > 0.05 && !b.pue); a.ang = Math.PI / 2; w.input(1, 0, 0, true); w.step(DT); w.input(1, 0, 0, false); passe(w, 0.6); assert(g.x > -1.2, g.x); passe(w, 0.6); assert(b.pue > 0, 'l’autre le prend'); const p = a.pue; passe(w, 1); assert(a.pue < p, 'on respire');
}
{ // le saut passe au-dessus d'un nuage et de la vague ; au sol, on la prend
  const w = make(3), [a, b] = w.players; w.papy.attend = 99; w.vague = 99; Object.assign(a, { x: -4, z: 2 }); nuage(w, -4, 2); w.input(1, 0, 0, false, true); passe(w, 0.12); const p = a.pue; assert(a.y > K.ENJAMBE); passe(w, 0.4); assert(a.pue <= p, 'en l’air, on respire'); w.nuages = [];
  a.pue = b.pue = 0; passe(w, 1); Object.assign(a, { x: 3, z: 0 }); Object.assign(b, { x: -3, z: 0 }); w.papy.x = w.papy.z = 0; w.vagues.push({ n: 5, x: 0, z: 0, r: 1.2, pris: [] }); w.input(1, 0, 0, false, false); w.input(1, 0, 0, false, true); passe(w, 0.6); assert.equal(a.pue, 0); assert(b.pue > K.VAGUE[5] * 0.8);
}
{ // au DING, le plus puant est viré pour de bon, une seule fois ; à huit, deux à la fois
  const w = make(3), [a, b, c] = w.players; b.pue = 2; w.reste = 0.01; w.step(DT); assert.deepEqual(w.vires, [2]); const x = a.x; w.input(1, 1, 0, false); passe(w, K.VIRE + 0.1); assert.equal(a.x, x); assert(!b.alive && a.alive && c.alive); passe(w, K.DING); assert.equal(w.etage, 1); a.pue = 3; w.reste = 0.01; w.step(DT); passe(w, K.DING + 0.1); assert(w.fin >= 0); const r = w.results(); assert.deepEqual(r.map((q) => q.pid), [3, 1, 2]);
  const v = make(8); v.reste = 0.01; v.step(DT); assert.equal(v.vires.length, 2);
}
{ // à deux : trois étages gagnants, le viré revient
  const w = make(2), [a, b] = w.players; for (let k = 0; k < MANCHES; k++) { assert(w.fin < 0); b.pue = 5; w.reste = 0.01; w.step(DT); passe(w, K.DING + 0.05); assert(b.alive); } assert(w.fin >= 0); assert.equal(w.results()[0].pid, 1);
}
{ const w = make(8); while (!w.over) w.step(DT); assert(w.t < w.limit); } // personne ne joue : ça finit
for (const n of [2, 3, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, fort = 0, octets = 0, haut = 0, bas = 0, nb = 0, tie = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) { f[q[0]] = (f[q[0]] ?? 0) + 1 / N; if (q[0] === 'ding') { const l = w.players.filter((p) => p.alive).map((p) => p.pue).sort((a, b) => b - a); haut += l[0]; bas += l.at(-1); nb++; if (l[0] === l[1]) tie++; } } octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Number.isFinite(p.x + p.z)); }
    t += w.t; fort += w.results().find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, puanteur au DING ${(bas / nb).toFixed(2)} à ${(haut / nb).toFixed(2)}, égalités ${tie}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

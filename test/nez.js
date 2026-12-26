// Ça me monte au nez : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { NEZ as K, CALME, AT, TCHOUM, LIBRE, GLISSE, DOIGT, TIENT, DEHORS, poils, usure, vies } from '../shared/nez.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('nez', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z) => Object.assign(p, { x, z, vx: 0, vz: 0 }), appuie = (w, pid) => { w.input(pid, 0, 0, true); w.step(DT); w.input(pid, 0, 0, false); };
const phase = (w, f, d) => w.def.passe(w, f, d), seul = (w, x, z) => { w.poils = [{ x, z, use: 0, casse: false, l: [] }]; };
for (let n = 2; n <= 8; n++) for (let t = 1; t < 9; t++) assert(poils(n, t) >= 1 && poils(n, t) < n); assert(usure(1, 9) * K.SOUFFLE < 1 && usure(2, 1) * K.SOUFFLE < 1 && usure(3, 2) * K.SOUFFLE > 1 && usure(2, 6) * K.SOUFFLE > 1);
{ // au calme on n'attrape rien ; pendant les « At… » on prend le poil, puis les pieds du premier
  const w = make(3), [a, b, c] = w.players; seul(w, -4, 0); pose(a, -4, 0.5); pose(b, -3, -1); pose(c, 5, 4); appuie(w, 1); assert.equal(a.etat, GLISSE); passe(w, 0.6); phase(w, AT, 9); appuie(w, 1); assert.equal(a.etat, TIENT); appuie(w, 2); assert.equal(b.etat, TIENT); assert.deepEqual(w.poils[0].l.map((p) => p.pid), [1, 2]); appuie(w, 3); assert.equal(c.etat, GLISSE);
  for (let i = 0; i < 8; i++) appuie(w, 1); assert.equal(b.etat, GLISSE); assert.equal(a.etat, TIENT); // secoué, le deuxième lâche
  phase(w, TCHOUM, K.SOUFFLE); passe(w, K.SOUFFLE - 0.1); assert.equal(a.etat, TIENT); assert.equal(b.etat, DEHORS); assert.equal(b.vies, vies(3) - 1); assert.equal(c.etat, DEHORS); passe(w, 0.2); assert.equal(w.phase, CALME); assert.equal(b.etat, LIBRE); assert.equal(w.tour, 2);
}
{ // trop de monde sur un poil : toute la grappe s'envole ; la dernière crotte gagne
  const w = make(4), [a, b, c, d] = w.players; w.players.forEach((p) => { p.vies = 1; }); w.poils = [-4, 4].map((z) => ({ x: -3, z, use: 0, casse: false, l: [] })); pose(a, -3, -4); pose(b, -2, -4.6); pose(c, -2, -3.4); pose(d, -3, 4); phase(w, AT, 9); [1, 2, 3, 4].forEach((i) => appuie(w, i)); assert.equal(w.poils[0].l.length, 3); w.tour = 3; phase(w, TCHOUM, K.SOUFFLE); passe(w, K.SOUFFLE - 0.05); assert(!a.alive && !b.alive && !c.alive && d.alive); assert(w.fin >= 0); assert.equal(w.results()[0].pid, 4); assert.equal(w.results()[1].pid, 1);
}
{ // le doigt colle ceux qu'il touche et les ramène vers la sortie
  const w = make(2), [a, b] = w.players; w.tour = 2; pose(a, 0, 0); pose(b, 0, 0.1); w.doigt = { z: 0, bout: -1, x: 12, e: 0 }; passe(w, K.DOIGT[0] + K.DOIGT[1] + K.DOIGT[2] + 0.1); assert.equal(a.etat, DOIGT); passe(w, 1.4); assert(a.x > 5, a.x); assert(a.alive);
}
{ const w = make(8); while (!w.over) w.step(DT); assert(w.t < w.limit); assert.equal(w.players.filter((p) => p.alive).length, 1); }
await Promise.resolve();
for (const n of [2, 3, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, long = 0, tours = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of w.players) assert(Number.isFinite(o.x + o.z)); }
    const r = w.results(); t += w.t; tours += w.tour; long = Math.max(long, w.t); tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, au plus ${long.toFixed(0)} s, ${(tours / N).toFixed(1)} tours, ex æquo ${Math.round(100 * tie / N)} %, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

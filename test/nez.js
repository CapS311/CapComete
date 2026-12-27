// Ça me monte au nez : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { NEZ as K, CALME, AT, TCHOUM, LIBRE, GLISSE, DOIGT, TIENT, DEHORS, calme, poils, vies } from '../shared/nez.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('nez', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z) => Object.assign(p, { x, z, vx: 0, vz: 0 }), appuie = (w, pid) => { w.input(pid, 0, 0, true); w.step(DT); w.input(pid, 0, 0, false); };
const phase = (w, f, d) => w.def.passe(w, f, d), seuls = (w, ...l) => { w.poils = l.map(([x, z]) => ({ x, z, p: null })); };
for (let n = 2; n <= 8; n++) assert(poils(n) >= 1 && poils(n) < n);
{ // au calme on n'attrape rien ; pendant les « At… » on prend le poil en passant dessus, un seul par crotte
  const w = make(3), [a, b, c] = w.players; seuls(w, [-4, 0]); w.duree = 9; pose(a, -4, 0.3); pose(b, 0, 0); pose(c, 5, 4); passe(w, 0.3); assert.equal(a.etat, LIBRE); phase(w, AT, 9); passe(w, 0.3); assert.equal(a.etat, TIENT); assert.equal(w.poils[0].p, a);
  w.input(2, -1, 0, false); passe(w, 1); assert.equal(b.etat, LIBRE, 'un poil tenu ne se partage pas'); assert.equal(a.etat, TIENT);
  pose(b, -0.6, 0); w.input(2, -1, 0, true); w.step(DT); w.input(2, -1, 0, false); passe(w, 0.2); assert.equal(a.etat, GLISSE, 'un élan déloge'); passe(w, 0.4); assert.equal(b.etat, TIENT); w.input(2, 0, 0, false);
  passe(w, 1); pose(a, b.x + 1.6, 0); appuie(w, 2); assert.equal(a.etat, GLISSE, 'le coup de coude écarte'); assert.equal(b.etat, TIENT);
  phase(w, TCHOUM, K.SOUFFLE); passe(w, K.SOUFFLE - 0.1); assert.equal(b.etat, TIENT); assert.equal(a.etat, DEHORS); assert.equal(a.vies, vies(3) - 1); assert.equal(c.etat, DEHORS); passe(w, 0.2); assert.equal(w.phase, CALME); assert.equal(a.etat, LIBRE); assert.equal(w.tour, 2);
}
{ // celui qui vient d'attraper est à l'abri un court instant ; la dernière crotte gagne, le plus loin de la sortie passe devant
  const w = make(3), [a, b, c] = w.players; seuls(w, [-4, 0]); pose(a, -4, 0); pose(b, -2.4, 0); pose(c, 6, 4); phase(w, AT, 9); w.step(DT); w.input(2, -1, 0, true); w.step(DT); w.input(2, 0, 0, false); passe(w, 0.15); assert.equal(a.etat, TIENT);
  w.players.forEach((p) => { p.vies = 1; }); pose(b, -5, 4); phase(w, TCHOUM, K.SOUFFLE); passe(w, K.SOUFFLE); assert(w.fin >= 0); assert.deepEqual(w.results().map((r) => r.pid), [1, 2, 3]);
}
{ // le doigt colle ceux qu'il touche et les ramène vers la sortie
  const w = make(2), [a, b] = w.players; w.tour = 2; pose(a, 0, 0); pose(b, 0, 0.1); w.duree = calme(2); w.doigt = { z: 0, bout: -1, x: 12, e: 0 }; passe(w, K.DOIGT[0] + K.DOIGT[1] + K.DOIGT[2] + 0.1); assert.equal(a.etat, DOIGT); passe(w, 1.4); assert(a.x > 5, a.x); assert(a.alive);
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

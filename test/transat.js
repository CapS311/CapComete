// Transat en commun : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { TRANSAT as K, LIBRE, OUVRE, VOL, PLIE, CUIT, ombre, bond, departs } from '../shared/transat.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('transat', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z, ang = 0) => Object.assign(p, { x, z, ang, vx: 0, vz: 0 });
for (let n = 2; n <= 8; n++) { const l = departs(n); assert(l.every(([x, z]) => Math.abs(x) < K.SABLE[0] - 1 && Math.abs(z) < K.SABLE[1] - 1)); assert(ombre(0, n) > 2.4 && ombre(45, n) < 1 && ombre(K.LIMITE, n) === 0); }
{ // un appui court fait un petit bond, un appui long un grand
  const saut = (s) => { const w = make(2), [a, b] = w.players; pose(b, 8, 4); pose(a, -8, 0, Math.PI / 2); w.input(1, 0, 0, true); passe(w, s); w.input(1, 0, 0, false); w.step(DT); assert.equal(a.etat, VOL); passe(w, 0.8); assert.equal(a.etat, LIBRE); return a.x + 8; }; const court = saut(0.1), long = saut(K.OUVRE + 0.1); assert(court > 1.2 && court < 2.4, court); assert(Math.abs(long - bond(1)) < 0.1, long);
}
{ // trop longtemps : il se referme sur soi
  const w = make(2), [a, b] = w.players; pose(b, 8, 4); pose(a, -8, 0); w.input(1, 0, 0, true); passe(w, K.OUVRE + K.TROP + 0.15); assert.equal(a.etat, PLIE); w.input(1, 0, 0, false); passe(w, K.PLIE + 0.1); assert.equal(a.etat, LIBRE);
}
{ // retomber sur quelqu'un le replie et prend sa place
  const w = make(2), [a, b] = w.players; pose(a, 0, 0, Math.PI / 2); pose(b, bond(0.5), 0); a.etat = OUVRE; a.charge = 0.5; w.step(DT); passe(w, 0.85); assert.equal(b.etat, PLIE); assert.equal(a.etat, LIBRE); assert(b.x > a.x + 0.8, b.x - a.x);
}
{ // au soleil on cuit, à l'ombre on refroidit ; la dernière personne pas cuite gagne
  const w = make(3), [a, b, c] = w.players; pose(a, 0, 0); pose(b, 8, 4); pose(c, -8, -4); a.cuisson = 0.5; b.cuisson = 0.9; passe(w, 0.5); assert(a.cuisson < 0.5); assert(b.cuisson > 0.92); b.cuisson = 1; w.step(DT); assert(!b.alive); assert.equal(b.etat, CUIT); c.cuisson = 1; w.step(DT); assert(w.fin >= 0); assert.deepEqual(w.results().map((r) => r.pid), [1, 3, 2]);
}
{ const w = make(8); while (!w.over) w.step(DT); assert(w.t < w.limit); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, long = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) { const nom = q[0] === 'plie' && !q[4] ? 'tout seul' : q[0]; f[nom] = (f[nom] ?? 0) + 1 / N; } octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of w.players) assert(Number.isFinite(o.x + o.z) && Math.abs(o.x) <= K.SABLE[0] && Math.abs(o.z) <= K.SABLE[1]); }
    const r = w.results(); t += w.t; long = Math.max(long, w.t); tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, au plus ${long.toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

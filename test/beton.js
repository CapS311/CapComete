// Laisse béton : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { BETON as K, DEBOUT, TIRE, CREVE, SOL, LIBRE, PLANTE, FESSES, NX, NZ, centre, seche, seuil } from '../shared/beton.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1, solo = 1) => new Mini('beton', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, { solo }), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z) => Object.assign(p, { x, z, vx: 0, vz: 0 });
for (let i = 0; i < NX * NZ; i++) { const [x, z] = centre(i), t = seche(i, 2); assert(Math.abs(x) < K.DALLE[0] && Math.abs(z) < K.DALLE[1]); assert(t >= 12.9 && t <= 51.1); }
{ // un chien marque la dalle, le maître la lisse, sauf là où elle est sèche
  const w = make(3), [s, a, b] = w.players; pose(s, 0, 4.6); pose(a, -1, 3.2); pose(b, 3, 5); w.input(2, 0, -1, false); passe(w, 0.7); const n = w.cases.reduce((t, v) => t + v, 0); assert(n > 4, n); w.input(2, 0, 0, false); pose(a, -3, 5.2); pose(s, -1, 3); w.input(1, 0, -1, false); passe(w, 0.9); assert(w.cases.reduce((t, v) => t + v, 0) < n / 2);
  w.sec.fill(1); w.cases.fill(0); w.cases[40] = 1; pose(a, 0, 0); w.input(2, 1, 0, false); passe(w, 0.5); assert.equal(w.cases.reduce((t, v) => t + v, 0), 1);
}
{ // tirer ramène les chiens, sauf celui qui se plante ; tirer trop longtemps essouffle
  const w = make(3), [s, a, b] = w.players; pose(s, 0, 0); pose(a, 4, 0); pose(b, -4, 0); w.input(3, 0, 0, true); w.input(1, 0, 0, true); passe(w, 0.6); assert.equal(s.etat, TIRE); assert.equal(b.etat, PLANTE); assert(Math.hypot(a.x - s.x, a.z - s.z) < 2.6); assert(Math.abs(b.x + 4) < 0.2); passe(w, 1); assert.equal(s.etat, CREVE); w.input(1, 0, 0, false); passe(w, K.CREVE + 0.1); assert.equal(s.etat, DEBOUT);
}
{ // la laisse retient un chien ; tous ensemble, ils font tomber le maître
  const w = make(4), [s, ...l] = w.players; w.solo.repit = 0; pose(s, 0, 0); l.forEach((p, i) => { pose(p, 4.4, (i - 1) * 1.1); }); w.input(2, 1, 0, false); passe(w, 1); assert.equal(s.etat, DEBOUT); assert(Math.hypot(l[0].x - s.x, l[0].z - s.z) < K.LAISSE + 0.1); [2, 3, 4].forEach((i) => w.input(i, 1, 0, false)); passe(w, 1); assert.equal(s.etat, SOL); assert(w.cases.includes(2));
}
{ // fin : assez d'empreintes, les chiens gagnent
  const w = make(3); w.sec.fill(1); w.age = K.DUREE - 0.01; w.cases.fill(1); w.step(DT); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 2]); const v = make(3); v.age = K.DUREE; v.step(DT); assert.equal(v.results()[0].pid, 1); passe(v, K.FIN + 0.1); assert(v.over);
}
const TAILLES = process.argv[3] ? [+process.argv[3]] : [3, 4, 6, 8]; for (const n of TAILLES) for (const level of [0, 1, 2]) {
  const l = [], f = {}; let gagne = 0, octets = 0; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of w.players) assert(Number.isFinite(o.x + o.z)); } l.push(w.abime); gagne += w.def.won(w); }
  l.sort((a, b) => a - b); console.log(`x${n} niveau ${level} : dalle abîmée ${[0.1, 0.5, 0.9].map((q) => Math.round(100 * l[Math.floor(q * N)])).join(' / ')} %, à atteindre ${Math.round(100 * seuil(n))} %, le maître gagne ${Math.round(100 * gagne / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

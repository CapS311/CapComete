// L'ascenseur en panne : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PANNE as K, ENTIER, VISE, COUPE } from '../shared/panne.js';

const DT = 1 / 30, N = +process.argv[2] || 60, [X, Z] = K.CABINE, make = (n, auto = false, level = 1, solo = 1) => new Mini('panne', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, { solo }), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z) => Object.assign(p, { x, z, vx: 0, vz: 0 });
{ // sans rien faire, la cabine reste droite et personne ne tombe
  const w = make(4); passe(w, 5); assert(Math.abs(w.a) < 0.03 && Math.abs(w.b) < 0.05); assert(w.foes.every((p) => p.alive));
}
{ // la coupe : câble le plus proche, avertissement, pente vers ce coin, puis câble de secours ; recharge respectée
  const w = make(4), s = w.solo; w.coupe = 0; w.foes.forEach((p) => pose(p, 0, 0)); pose(s, 4, 2); w.input(1, 0, 0, false, true); w.step(DT); assert.equal(w.cables[3].etat, VISE); w.input(1, 0, 0, false, false); w.step(DT); w.input(1, 0, 0, false, true); w.step(DT); assert.equal(w.cables.filter((c) => c.etat !== ENTIER).length, 1);
  passe(w, K.CISEAUX + 0.5); assert.equal(w.cables[3].etat, COUPE); assert(w.a > 0.05 && w.b > 0.04, `${w.a} ${w.b}`); for (let t = 0; t < K.REPARE; t += DT) { w.foes.forEach((p) => pose(p, 0, 0)); w.step(DT); } assert.equal(w.cables[3].etat, ENTIER);
}
{ // courir à l'opposé redresse la cabine
  const w = make(4), v = make(4); for (const q of [w, v]) { q.cables[1] = { etat: COUPE, t: 99 }; q.cables[3] = { etat: ENTIER, t: 0 }; } for (let t = 0; t < 1.2; t += DT) { w.foes.forEach((p) => pose(p, -4.2, 2.4)); v.foes.forEach((p) => pose(p, 0, 0)); w.step(DT); v.step(DT); } assert(Math.abs(w.a) < Math.abs(v.a) * 0.5);
}
{ // un poids aplatit celui qui reste dessous, pas celui qui s'écarte ; deux câbles du même côté font tomber celui qui ne bouge pas
  const w = make(4), [s, a, b, c] = w.players; w.lache = 0; pose(s, 0, 0); pose(a, 0, 0); pose(b, -4, 0); pose(c, 4, 0); w.input(1, 0, 0, true); passe(w, K.CHUTE + 0.1); assert(a.aplati > 0); assert.equal(b.aplati, 0);
  w.cables[1] = { etat: COUPE, t: 99 }; w.cables[3] = { etat: COUPE, t: 99 }; passe(w, 6); assert(w.foes.every((p) => !p.alive)); assert(w.fin >= 0); assert.deepEqual(w.results().map((r) => [r.pid, r.place])[0], [1, 1]); passe(w, K.FIN + 0.1); assert(w.over);
}
{ // un seul survivant suffit à l'équipe
  const w = make(4); w.out(w.foes[0]); w.out(w.foes[1]); w.age = K.DUREE - 0.01; w.step(DT); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 1, 2]);
}
const TAILLES = process.argv[3] ? [+process.argv[3]] : [3, 4, 6, 8]; for (const n of TAILLES) for (const level of [0, 1, 2]) {
  const f = {}; let gagne = 0, octets = 0, duree = 0, reste = 0, pire = 0; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); pire = Math.max(pire, Math.abs(w.a)); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of w.players) assert(Number.isFinite(o.x + o.z)); } gagne += w.def.won(w); duree += w.age / N; reste += w.foes.filter((p) => p.alive).length / N; }
  console.log(`x${n} niveau ${level} : la grue gagne ${Math.round(100 * gagne / N)} %, ${duree.toFixed(0)} s, ${reste.toFixed(1)} survivants, pente max ${Math.round(pire * 57.3)}°, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

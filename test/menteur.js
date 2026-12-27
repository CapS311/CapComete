// Menteur ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { MENTEUR as K, POSE, CHOISIT, OUVRE, LIBRE, SONNE, MAITRE, TAPIS, surTapis, tours, durees, depart } from '../shared/menteur.js';

const DT = 1 / 30, N = +process.argv[2] || 200, make = (n, auto = false, level = 1) => new Mini('menteur', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); };
const jusque = (w, ph) => { let i = 0; while (w.ph !== ph || w.pt > DT * 1.5) { w.step(DT); assert(i++ < 600); } }, pose = (p, i, dx = 0) => Object.assign(p, { x: TAPIS[i][0] + dx, z: TAPIS[i][1], vx: 0, vz: 0 });
for (const [i, [x, z]] of TAPIS.entries()) { assert.equal(surTapis(x, z), i); assert(z + K.RT < K.CORDE); for (const [j, [a, b]] of TAPIS.entries()) if (i !== j) assert(Math.hypot(a - x, b - z) > K.RT * 2, 'tapis séparés'); }
for (let n = 2; n <= 8; n++) for (let i = 0; i < n; i++) assert(depart(i, n)[1] > K.CORDE && Math.abs(depart(i, n)[0]) < K.SALLE[0]);
{ // points : +2 coffre plein, -2 bombe, 0 hors des tapis ; le Maître ne perd rien si quelqu'un saute
  const w = make(4), l = w.players.filter((p) => p !== w.maitre), sain = (w.bombe + 1) % 4; w.ici = (w.bombe + 2) % 4; jusque(w, CHOISIT); pose(l[0], w.bombe); pose(l[1], sain); Object.assign(l[2], { x: 0, z: 5 }); jusque(w, OUVRE); assert(l.every((p) => p.score === 0)); passe(w, K.BOUM + 0.1); assert.deepEqual(l.map((p) => p.score), [-2, 2, 0]); assert.equal(w.maitre.score, K.PIEGE); assert.equal(l[0].etat, SONNE); assert.equal(w.bilan, 1);
}
{ // personne sur la bombe : le Maître perd 2 points
  const w = make(3), m = w.maitre, l = w.players.filter((p) => p !== m); w.ici = w.bombe; jusque(w, CHOISIT); l.forEach((p, i) => pose(p, (w.bombe + 1 + i) % 4)); jusque(w, OUVRE); passe(w, K.BOUM + 0.1); assert.equal(m.score, -2); assert(l.every((p) => p.score === 2));
}
{ // le coffre du panneau vaut 4 s'il est plein ; au dernier tour, tout compte double
  for (const dernier of [false, true]) { const w = make(3), l = w.players.filter((p) => p !== w.maitre), f = dernier ? 2 : 1; if (dernier) w.tour = w.tours - 1; w.ici = (w.bombe + 1) % 4; jusque(w, CHOISIT); pose(l[0], w.ici); pose(l[1], w.bombe); jusque(w, OUVRE); passe(w, K.BOUM + 0.1); assert.deepEqual([l[0].score, l[1].score, w.maitre.score], [K.ICI * f, K.PERTE * f, K.PIEGE * f]); }
}
{ // le panneau : gauche, droite, un cran par appui, bloqué à la fin ; le cordon retient les joueurs
  const w = make(3), m = w.maitre, q = w.players.find((p) => p !== m); w.input(m.pid, -1, 0, false); w.input(q.pid, 0, -1, false); passe(w, 0.5); assert.equal(w.ici, 1); assert(q.z >= K.CORDE + K.RJ - 1e-6); w.input(m.pid, 0, 0, false); w.step(DT); w.input(m.pid, -1, 0, false); w.step(DT); assert.equal(w.ici, 0); w.input(m.pid, 0, 0, false); w.step(DT);
  jusque(w, CHOISIT); passe(w, 1); assert(q.z < K.CORDE); passe(w, K.CHOIX - 1 - K.VERROU + 0.1); w.input(m.pid, 1, 0, false); w.step(DT); assert.equal(w.ici, 0); assert.equal(m.etat, MAITRE);
}
{ // bousculer envoie l'autre hors du tapis
  const w = make(3), l = w.players.filter((p) => p !== w.maitre); jusque(w, CHOISIT); pose(l[0], 2, -1); pose(l[1], 2, 0.2); w.input(l[0].pid, 1, 0, true); w.step(DT); w.input(l[0].pid, 0, 0, false); passe(w, 0.4); assert.equal(l[1].etat, SONNE); passe(w, 0.4); assert.equal(l[1].etat, LIBRE); assert.notEqual(surTapis(l[1].x, l[1].z), 2);
}
for (let n = 2; n <= 8; n++) { // chacun son tour comme Maître, et la partie finit même si personne ne joue
  const w = make(n); let t = 0; while (!w.over) { w.step(DT); t += DT; } assert(w.t < w.limit); const f = w.players.map((p) => p.fois); assert(Math.max(...f) - Math.min(...f) <= 1); assert.equal(f.reduce((a, b) => a + b), tours(n)); assert(Math.min(...f) >= 1); assert(Math.abs(t - tours(n) * durees(n).reduce((a, b) => a + b) - K.FIN) < 1);
}
for (const n of [2, 4, 8]) for (const level of [0, 2]) {
  let t = 0, tie = 0, haut = 0, bas = 0, octets = 0, rate = 0, nul = 0, menti = 0, T = 0; const f = {};
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); while (!w.over) { const b = w.bilan; w.step(DT); if (b === null && w.bilan !== null) { T++; rate += !w.bilan; menti += w.ici === w.bombe; nul += w.players.filter((p) => p.etat !== MAITRE && p.coffre < 0).length / (n - 1); } for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Number.isFinite(p.x + p.z) && Math.abs(p.x) <= K.SALLE[0]); }
    const r = w.results(); t += w.t; haut += r[0].score; bas += r.at(-1).score; tie += r.filter((x) => x.place === 1).length > 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, scores ${(bas / N).toFixed(1)} à ${(haut / N).toFixed(1)}, panneau sur la bombe ${Math.round(100 * menti / T)} %, Maître bredouille ${Math.round(100 * rate / T)} %, hors tapis ${Math.round(100 * nul / T)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

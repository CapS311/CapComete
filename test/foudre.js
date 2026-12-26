// Coup de foudre : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { ECLAIRS, FOUDRE as C, LEURRES } from '../shared/foudre.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('foudre', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const appui = (w, pid) => { w.input(pid, 0, 0, true); w.input(pid, 0, 0, false); }, jusque = (w, s) => { let n = 0; while (w.sky !== s && !w.over) { w.step(DT); assert(++n < 900); } }, tour = (w, n) => { while (w.round < n) w.step(DT); };

{ // réflexe : le premier gagne 5, le second 3 ; deux appuis au même instant gagnent autant
  const w = make(4), [a, b, c, d] = w.players; jusque(w, 2); appui(w, 1); w.step(DT); appui(w, 2); appui(w, 3); w.step(DT); assert.deepEqual([a.gain, b.gain, c.gain, d.gain], [5, 3, 3, 0]); jusque(w, 3); assert.deepEqual(w.players.map((p) => p.score), [5, 3, 3, 0]);
}
{ // faux départ : un point perdu, l'éclair est manqué ; jamais sous zéro ; un nouvel appui ne coûte rien de plus
  const w = make(2), [a, b] = w.players; a.score = 3; appui(w, 1); appui(w, 2); w.step(DT); assert(a.foul && b.foul); assert.equal(a.score, 2); assert.equal(b.score, 0); appui(w, 1); w.step(DT); assert.equal(a.score, 2); assert.equal(w.sky, 3); tour(w, 2); assert(!a.foul);
}
{ // appuyer sur un leurre est un faux départ
  let vu = 0; for (let i = 0; i < 40 && !vu; i++) { const w = make(2); tour(w, 3); jusque(w, 1); if (w.sky !== 1) continue; vu = 1; w.players[0].score = 4; appui(w, 1); w.step(DT); assert.equal(w.players[0].score, 3); assert(w.players[0].foul); } assert(vu);
}
{ // l'éclair d'or compte double ; l'éclair jumeau n'est pas annoncé
  const w = make(2); tour(w, ECLAIRS.length); assert.equal(w.snap().x.y, 2); jusque(w, 2); appui(w, 2); w.step(DT); assert.equal(w.players[1].gain, 10); const v = make(2); tour(v, 4); assert.equal(v.snap().x.y, 0); jusque(v, 2); assert.equal(v.snap().x.y, 3);
}
{ // sans personne pour jouer, la manche se termine d'elle-même, scène de victoire comprise
  for (let i = 0; i < 40; i++) { const w = make(2); while (!w.over) w.step(DT); assert(w.fin >= C.FIN, 'fin complète'); assert(w.t < w.limit); }
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0; const f = {}, tops = [];
  for (let k = 0; k < N; k++) { const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; }); while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); } const r = w.results(); t += w.t; tops.push(r[0].score); tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1; }
  console.log(`x${n} niveau ${level} : ${(t / N - C.FIN).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, meilleur score ${(tops.reduce((a, b) => a + b) / N).toFixed(0)}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}
{ // tous les leurres sortent, jamais deux fois le même de suite
  const vus = new Set(); for (let i = 0; i < 60; i++) { const w = make(2); let avant = -1; while (!w.over) { w.snap(); w.step(DT); for (const f of w.fx) if (f[0] === 'leurre') { assert.notEqual(f[3], avant); vus.add(avant = f[3]); } } } assert.equal(vus.size, LEURRES.length);
}
assert(ECLAIRS.at(-1).or && ECLAIRS.filter((e) => e.jumeau).length === 2);

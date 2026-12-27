// Pleine volée : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { VOLEE as K, CENTRES, SORTES, POINTS, RATE, POTEAU, BUT, LUCARNE, TRAVERS, juger, trajet, place, cadence } from '../shared/volee.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1) => new Mini('volee', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const jusque = (w, t) => { while (w.t < t) w.step(DT); }, prochain = (w) => { const n = w.n; while (w.n === n && !w.fini) w.step(DT); };

const R = K.RETARD; for (const [e, g] of [[0, LUCARNE], [0.03, LUCARNE], [-0.03, LUCARNE], [0.07, BUT], [-0.07, BUT], [0.12, POTEAU], [-0.2, TRAVERS], [0.28, TRAVERS], [0.4, RATE], [-0.6, RATE]]) assert.equal(juger(R + e), g, `écart ${e}`);
{ // un seul essai par ballon ; avant le tir, ou quand ce n'est pas son tour, un appui ne compte pas
  const w = make(2, false), a = w.p, b = w.players.find((p) => p !== a); w.def.frapper(w, a, w.balle.part - 0.1); assert.equal(a.tir, null);
  jusque(w, w.balle.part); w.def.frapper(w, b, w.balle.arrive + R); assert.equal(b.score, 0); w.def.frapper(w, a, w.balle.arrive + R); assert.equal(a.score, 3); w.def.frapper(w, a, w.balle.arrive + R); assert.equal(a.score, 3);
  prochain(w); assert.equal(w.p, b); assert.deepEqual([a.x, a.z], place(1)); assert.deepEqual([b.x, b.z], place(0)); w.input(a.pid, 0, 0, true); w.step(DT); w.input(a.pid, 0, 0, false); assert.equal(a.tir.note, LUCARNE);
  w.fx = []; prochain(w); assert(w.fx.some((f) => f[0] === 'frappe' && f[3] === b.pid && f[4] === RATE && f[5] === 999)); assert.equal(w.p, a); assert.equal(a.tir, null); // ne rien faire, c'est rater
}
{ // l'appui est noté à l'heure exacte du message, pas au pas suivant
  const w = make(2, false), a = w.p; jusque(w, w.balle.arrive); w.horloge = performance.now() - 20; const t = w.t; w.input(a.pid, 0, 0, true); assert(Math.abs(a.appui - t - 0.02) < 0.004); w.step(DT); assert(Math.abs(a.tir.e - (t + 0.02 - w.balle.arrive)) < 0.004);
  w.input(a.pid, 0, 0, true); w.step(DT); assert.equal(a.appui, null); // touche restée enfoncée : rien de plus
}
{ // tout le monde frappe autant de fois ; le dernier tour est en or ; égalités partagées
  const w = make(3, false), [a, b, c] = w.players, vu = new Map(); let or = 0; while (!w.fini) { const n = w.n, p = w.p; vu.set(p, (vu.get(p) ?? 0) + 1); or += w.balle.s === 'or'; jusque(w, w.balle.arrive); if (p !== c) w.def.frapper(w, p, w.balle.arrive + R); while (w.n === n && !w.fini) w.step(DT); }
  assert.equal(or, 3); assert([...vu.values()].every((v) => v === K.TOURS[3]) && vu.size === 3); assert.equal(a.score, 3 * (K.TOURS[3] + 1)); assert.deepEqual(w.gagnants, [1, 2]); while (!w.over) w.step(DT); assert(w.t < w.limit); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 3]);
}
for (const n of [2, 4, 8]) { // le pélican tire de plus en plus vite
  const w = make(n), ecart = []; let avant = 0, tour = -1; while (!w.fini) { const k = w.n, b = w.balle; (ecart[b.r] ??= []).push([b.d, b.arrive - avant]); avant = b.arrive; while (w.n === k && !w.fini) w.step(DT); }
  const moy = ecart.map((l) => [0, 1].map((j) => l.reduce((a, q) => a + q[j], 0) / l.length)); assert(moy.at(-1)[1] < moy[1][1] * 0.75, 'cadence'); assert(ecart.flat().every(([d]) => d >= K.VOL_MIN)); console.log(`x${n} : secondes entre deux ballons, tour par tour : ${moy.map((m) => m[1].toFixed(1)).join(' ')}`);
}
for (const s of SORTES) for (const c of [1, -1]) for (let i = 0; i < 8; i++) { // chaque ballon arrive juste devant son joueur, sans saut en route
  const x = i - 4, f = trajet(s, c, x, 1); assert(Math.hypot(f[0] - x, f[1] - K.HAUT, f[2] + K.DEVANT) < 1e-6); let a = trajet(s, c, x, 0); for (let u = 0.01; u <= 1; u += 0.01) { const b = trajet(s, c, x, u); assert(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.8 && b[1] > 0.3, s); a = b; }
}
{ const w = make(8); let max = 0; while (!w.over) { w.step(DT); max = Math.max(max, JSON.stringify(w.snap()).length); } console.log(`règles vérifiées ; message le plus long : ${max} octets`); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let fin = 0, fort = 0, pts = 0, egal = 0; const g = [0, 0, 0, 0, 0];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; });
    while (!w.over) { w.step(DT); for (const f of w.fx) if (f[0] === 'frappe') g[f[4]]++; w.fx = []; }
    fin += w.t; const r = w.results(); pts += r[0].score; if (r.find((q) => q.pid === 1).place === 1) fort++; if (w.gagnants.length > 1) egal++;
  }
  const t = g.reduce((a, b) => a + b), pc = (v) => Math.round(100 * v / t); console.log(`x${n} niveau ${level} : ${(fin / N).toFixed(1)} s, lucarnes ${pc(g[LUCARNE])} buts ${pc(g[BUT])} poteaux ${pc(g[POTEAU])} travers ${pc(g[TRAVERS])} ratés ${pc(g[RATE])} %, meilleur ${(pts / N).toFixed(1)}, égalités ${pc(egal * t / N)} %${level === 1 ? `, bot fort premier ${Math.round(100 * fort / N)} %` : ''}`);
}

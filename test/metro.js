// Métro, boulot, solo ! : le juge, les règles, les partitions, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { BIEN, FAUSSE, INSTRUMENTS, Juge, METRO as K, MORCEAUX, MOYEN, PARFAIT, RATE, VOIE, partition } from '../shared/metro.js';

const CHOIX = 0, JEU = 1, FIN = 2, DT = 1 / 30, N = +process.argv[2] || 24, make = (n, auto = false, level = 1, opts = {}) => new Mini('metro', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, opts), DIR = Object.fromEntries(Object.entries(VOIE).map(([d, v]) => [v, +d]));
const jusque = (w, e) => { let n = 0; while (w.etape !== e) { w.step(DT); assert(++n < 6000); } };
for (const m of MORCEAUX) for (const [i, { id }] of INSTRUMENTS.entries()) { // partitions jouables : dans l'ordre, trois voies, jamais deux touches à la fois ni deux appuis trop proches
  const l = partition(MORCEAUX.indexOf(m), i); assert(l.length > 40, `${m.id} ${id}`); let av = -1, avant = {};
  for (const { t, v } of l) { assert(t >= av && t < m.duree && [0, 1, 2].includes(v), `${m.id} ${id} ${t}`); assert(m.secours && t === av || t - av > 0.1, `${m.id} ${id} : trop serré à ${t}`); assert(!(t - avant[v] < 0.2), `${m.id} ${id} : même voie à ${t}`); av = t; avant[v] = t; }
}
{ // le juge : écarts, combo, multiplicateur, notes ratées et appuis dans le vide
  const l = [1, 2, 3, 4, 5].map((t) => ({ t, v: 0 })), j = new Juge(l); assert.equal(j.frappe(0, 1.03), PARFAIT); assert.equal(j.frappe(0, 1.93), BIEN); assert.equal(j.frappe(0, 3.11), MOYEN); assert.equal(j.combo, 3); assert.equal(j.frappe(1, 4), FAUSSE); assert.equal(j.combo, 0);
  assert.equal(j.frappe(0, 4), PARFAIT); assert.equal(j.frappe(0, 4.05), FAUSSE, 'une note ne se joue qu’une fois'); j.avance(6); assert.equal(j.etat[4], RATE); assert.deepEqual(j.n, [0, 2, 1, 1, 1]); assert.equal(j.max, 3);
  const f = new Juge(partition(0, 0)); for (const n of f.notes) f.frappe(n.v, n.t); assert.equal(f.score, K.TOTAL); assert.equal(f.precision, 100);
  const g = new Juge(partition(0, 0)); for (let t = 0; t < MORCEAUX[0].duree; t += 0.09) for (const v of [0, 1, 2]) g.frappe(v, t); assert(g.score < K.TOTAL * 0.3, `tout marteler ne paie pas : ${g.score}`);
}
{ // choix de l'instrument, puis un sans-faute malgré une connexion lente (200 ms), et un joueur qui ne fait rien
  const w = make(2), [p, q] = w.players, d = p.inst; jusque(w, CHOIX); w.touche(1, 1); assert.notEqual(p.inst, d); w.touche(1, 3); assert.equal(p.inst, d); w.touche(1, 2); w.touche(1, 1); assert.equal(p.inst, d, 'choix validé'); assert(p.pret && !q.pret); jusque(w, 1); assert(w.t > K.CHOIX);
  const l = [...p.juge.notes]; while (w.etape === 1) { w.step(DT); while (l.length && w.T > l[0].t + 0.2) { const n = l.shift(); w.touche(1, DIR[n.v], n.t); } }
  assert.equal(p.score, K.TOTAL); assert.equal(q.score, 0); assert.equal(q.juge.n[4], q.juge.notes.length); jusque(w, 2); while (!w.over) w.step(DT); assert.deepEqual(w.results().map((r) => r.place), [1, 2]); assert(w.t < w.limit);
}
{ // la roulette : elle s'arrête sur une chanson présente, jamais deux fois la même de suite, et ne tourne pas à l'entraînement
  let av = -1; for (let i = 0; i < 40; i++) { const w = make(2), x = w.snap().x; if (x.e !== 3) { assert(w.possibles.length < 2); break; } assert(x.l.includes(x.m) && x.m !== av && x.r >= 0 && x.r <= 1); av = x.m; } const w = make(1), d = w.players[0].inst; if (w.etape === 3) { w.touche(1, 1); assert.equal(w.players[0].inst, d); jusque(w, CHOIX); assert(w.t >= K.TIRAGE); assert.equal(w.snap().x.l, undefined); }
  assert.equal(make(2, true, 0, { entrainement: true }).etape, CHOIX);
}
{ // un écran ne peut pas annoncer un instant trop loin de l'horloge du serveur
  const w = make(1); jusque(w, CHOIX); w.touche(1, 2); jusque(w, 1); const p = w.players[0], n = p.juge.notes[8]; w.touche(1, DIR[n.v], n.t); assert.equal(p.juge.n[1], 0);
}
{ // deux musiciens par instrument au plus ; à l'entraînement, on enchaîne sans tableau
  const w = make(8), c = [0, 0, 0, 0]; jusque(w, CHOIX); for (const p of w.players) { w.touche(p.pid, 1); w.touche(p.pid, 1); } for (const p of w.players) c[p.inst]++; assert.deepEqual(c, [2, 2, 2, 2]);
  const e = make(2, true, 0, { entrainement: true }); while (!e.over) { e.step(DT); e.fx = []; } assert.equal(e.etape, 2); assert(e.depuis < 0.1);
}
{ // écran arrivé en cours de route
  const j = new Juge(partition(0, 1)); j.reprend(20, 5000, 4, 12, [20, 5, 3, 2]); assert.equal(j.combo, 4); const n = j.notes.find((x) => x.t > 20.2); j.avance(20); assert.equal(j.n[4], 2); assert.equal(j.frappe(n.v, n.t), PARFAIT);
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  const s = []; let t = 0, octets = 0, tie = 0; const par = [[], [], [], []]; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); if (k < 2) octets = Math.max(octets, JSON.stringify(w.snap()).length); } const r = w.results(); t += w.t; tie += r.filter((x) => x.place === 1).length > 1; for (const p of w.players) { s.push(p.score); par[p.inst].push(p.score); assert(p.score > 0 && p.score < K.TOTAL); } }
  s.sort((a, b) => a - b); console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, points ${[0.05, 0.25, 0.5, 0.75, 0.95].map((q) => s[Math.floor(q * s.length)]).join(' / ')}, par instrument ${par.map((l) => Math.round(l.reduce((a, b) => a + b, 0) / Math.max(1, l.length))).join(' ')}, ex æquo ${tie}, ${octets} octets`);
}

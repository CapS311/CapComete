// Sprint final : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { COURSE as C, couloirs, piste, zDe } from '../shared/course.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = false, level = 1) => new Mini('course', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const vide = (n) => { const w = make(n); w.objets = []; return w; };
// Joue le joueur 1 : f appuis par seconde, z : direction, b : plonger à cette distance de la ligne.
const courir = (w, sec, f, { plonge = -1, z = 0 } = {}) => { const l = []; let k = 0; for (let i = 0; i < sec / DT && !w.over; i++) { k += f * DT; const a = k >= 1; if (a) k--; const p = w.players[0]; w.input(1, 0, z, false); w.input(1, 0, z, a, plonge > 0 && C.L - p.x < plonge); w.step(DT); l.push(...w.fx); w.fx = []; } return l; };

{ // plus on martèle vite, plus on va vite ; rester appuyé ne sert à rien
  const v = [4, 6, 8, 10].map((f) => { const w = vide(2); courir(w, 6, f); return w.players[0].v; }); assert(v.every((a, i) => !i || a > v[i - 1]), v.join()); console.log('vitesses à 4, 6, 8 et 10 appuis par seconde :', v.map((a) => a.toFixed(1)).join(', '));
  const w = vide(2); for (let i = 0; i < 90; i++) { w.input(1, 0, 0, true); w.step(DT); } assert(w.players[0].x < 3);
}
{ // un appui change d'un seul couloir, jamais hors de la piste ; un voisin à la même hauteur bloque
  const w = vide(4), p = w.players[0]; w.players.forEach((q, i) => { q.c = i; q.z = zDe(i, 4); q.x = i ? 30 : 0; }); courir(w, 0.1, 0); courir(w, 0.6, 0, { z: 1 }); assert.equal(p.c, 1); assert(Math.abs(p.z - zDe(1, 4)) < 0.01); courir(w, 0.1, 0); w.players[2].x = p.x; assert(courir(w, 0.1, 0, { z: 1 }).some((f) => f[0] === 'epaule')); assert.equal(p.c, 1);
  for (let i = 0; i < 5; i++) { courir(w, 0.1, 0, { z: -1 }); courir(w, 0.1, 0); } assert.equal(p.c, 0);
}
{ // caramel : ralentit ; bonbon : accélère, une seule fois
  const temps = (k) => { const w = vide(2); if (k >= 0) w.objets = [{ x: 20, c: w.players[0].c, k }]; courir(w, 6, 7); return w.players[0].x; }; assert(temps(0) < temps(-1) - 1); assert(temps(1) > temps(-1) + 1);
}
{ // derrière quelqu'un on va plus vite, sans jamais le traverser
  const w = vide(2), [p, q] = w.players; q.c = p.c; q.x = 3; for (let i = 0; i < 200; i++) { q.v = 5; if (i % 5 === 0) { w.input(1, 0, 0, true); } else w.input(1, 0, 0, false); w.step(DT); assert(p.x <= q.x); } assert(p.abri || q.x - p.x < 1);
}
{ // plongeon : bon sur le tapis, mauvais trop tôt, impossible avant la dernière ligne droite
  const temps = (d) => { const w = vide(2); courir(w, 40, 7, { plonge: d }); return w.t && 1000 - w.players[0].score; }, sans = temps(-1), bon = temps(C.ZONE), tot = temps(10); console.log(`arrivée sans plonger ${sans.toFixed(2)} s, au bon moment ${bon.toFixed(2)} s, trop tôt ${tot.toFixed(2)} s`); assert(bon < sans - 0.2); assert(tot > sans + 0.3);
  const w = vide(2); assert(!courir(w, 2, 7, { plonge: 999 }).some((f) => f[0] === 'plonge'));
}
for (let g = 0; g < 400; g++) for (const n of [2, 4, 5, 8]) { const l = piste(g * 7919, n), rangs = new Map(); for (const o of l) { assert(o.c >= 0 && o.c < couloirs(n) && o.x > 10 && o.x < C.L - C.FINALE + 2); } void rangs; assert.deepEqual(l, piste(g * 7919, n)); for (let x = 12; x < 85; x += 1) assert(new Set(l.filter((o) => !o.k && Math.abs(o.x - x) < 1.4).map((o) => o.c)).size < couloirs(n), 'piste bouchée'); }
{ const w = make(2); while (!w.over) w.step(DT); assert(w.t <= C.MAX + C.FIN + 0.1); assert.deepEqual(w.results().map((r) => r.place), [1, 1]); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t1 = 0, ecart = 0, arrives = 0, octets = 0; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Number.isFinite(p.x + p.z)); } const s = w.players.map((p) => p.score).sort((a, b) => b - a), r = w.results(); assert.equal(r[0].pid, w.arrives[0]); t1 += 1000 - s[0]; if (s[1] > 500) ecart += s[0] - s[1]; arrives += w.arrives.length; }
  console.log(`x${n} niveau ${level} : premier en ${(t1 / N).toFixed(1)} s, second ${(ecart / N).toFixed(2)} s après, ${(arrives / N).toFixed(1)} arrivés, message ${octets} octets`); assert(t1 / N > 12 && t1 / N < 32);
}

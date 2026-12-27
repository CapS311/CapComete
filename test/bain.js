// Tous à la baille ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { BAIN as B, BARRES, BOUEES, GANTS, POINTS, ROULEAUX, SAVON, brosse, gant, papiers, barre, sol } from '../shared/bain.js';

const DT = 1 / 30, N = +process.argv[2] || 30, make = (n, auto = true, level = 1) => new Mini('bain', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const poser = (w, i, x, d) => Object.assign(w.players[i], { x, z: B.Z0 - d, y: sol(x, d, w.t)?.y ?? 0, vx: 0, vz: 0, vy: 0, grounded: true, sur: sol(x, d, w.t)?.sorte ?? 'ile', ile: sol(x, d, w.t)?.i ?? 0, quitte: 0, touche: 0, stun: 0 });
const pas = (w, n, x = 0, z = 0, a = false, b = false) => { const l = []; for (let i = 0; i < n; i++) { w.input(1, x, z, a && i === 0, b && i === 0); w.step(DT); l.push(...w.fx); w.fx = []; } return l; };

{ // tomber à l'eau ramène au dernier point de passage, jamais plus loin, jamais plus tôt
  for (const c of POINTS) { const w = make(2, false), p = w.players[0]; poser(w, 0, 0, c.d0 + 2); pas(w, 2); assert.equal(p.cp, c.cp); p.x = 14; p.grounded = false; const l = pas(w, 60); assert(l.some((f) => f[0] === 'plouf')); assert.equal(p.etat, 0); const d = B.Z0 - p.z; assert(d > c.d0 && d < c.d1, `retour au point ${c.cp} : ${d}`); }
  const w = make(2, false), p = w.players[0]; poser(w, 0, 0, 90); pas(w, 2); poser(w, 0, 0, 30); pas(w, 2); assert.equal(p.cp, 4, 'un point pris reste pris');
}
{ // un saut passe chaque trou ; sans sauter, on tombe
  for (const d of [71.6, 85.9]) for (const saute of [true, false]) { const w = make(2, false), p = w.players[0]; w.t = 0; poser(w, 0, 0, d); for (let u = 0; u < 6; u += 0.05) if ([0, Math.PI].every((q) => Math.abs(Math.sin((brosse(u) + q - Math.PI / 2) / 2)) > 0.6 && Math.abs(Math.sin((brosse(u + 0.8) + q + Math.PI / 2) / 2)) > 0.6)) { w.t = u; break; } const l = pas(w, 22, 0, -1, saute); assert.equal(p.y > -0.5 && p.grounded || p.y > -0.2, saute, `trou à ${d}, saut ${saute} : y ${p.y.toFixed(2)}`); }
}
{ // une petite éponge emporte celui qui est dessus, sans le faire tomber ; à côté, on tombe
  const w = make(2, false), p = w.players[0]; w.t = 2; poser(w, 0, BARRES[2].x + barre(1, 2), BARRES[2].d); pas(w, 90); assert(p.grounded && Math.abs(p.x - BARRES[2].x - barre(1, w.t)) < 0.6, `écart ${p.x}`);
  const u = make(2, false), q = u.players[0]; u.t = 2; poser(u, 0, 0, -17.6); assert(pas(u, 60, 0, -1).some((f) => f[0] === 'plouf')); void q;
}
{ // une bouée fait rebondir tout seul, et le rebond suffit pour la rangée suivante
  const w = make(2, false), p = w.players[0]; poser(w, 0, 0, 4); Object.assign(p, { x: BOUEES[1].x, z: B.Z0 - BOUEES[1].d, y: 1, grounded: false, vy: 0 }); const l = pas(w, 12); assert(l.some((f) => f[0] === 'boing') && p.vy > 0); assert(2 * B.REBOND / B.G * B.V > 4.7);
}
{ // le gant prévient toujours avant de frapper, et projette à l'eau
  for (let i = 0; i < GANTS.length; i++) for (let t = 2; t < 60; t += 0.02) if (gant(i, t).e > 0 && gant(i, t - 0.02).e === 0) assert(gant(i, t - 0.3).f > 0, 'coup sans prévenir');
  const w = make(2, false), p = w.players[0]; let t = 3; while (gant(2, t).e < 0.9) t += 0.01; w.t = t - DT; poser(w, 0, 0, GANTS[2]); const l = pas(w, 40); assert(l.some((f) => f[0] === 'gant') && l.some((f) => f[0] === 'plouf')); void p;
}
{ // les rouleaux emportent celui qui ne bouge pas ; les brosses balaient, un saut les évite
  const w = make(2, false), p = w.players[0]; w.t = 1; poser(w, 0, ROULEAUX[1], 61); assert(pas(w, 90).some((f) => f[0] === 'plouf')); void p;
  for (const saute of [false, true]) { const u = make(2, false); poser(u, 0, 4, SAVON.d); let t = 3; while (Math.abs(Math.sin(brosse(t) / 2)) > 0.02) t += 0.005; u.t = t - 0.35; assert.equal(pas(u, 18, 0, 0, saute).some((f) => f[0] === 'brosse'), !saute, `brosse, saut ${saute}`); }
}
{ // le papier repousse vers le bas
  const w = make(2, false), p = w.players[0]; w.t = 8; const o = papiers(8, 2).find((q) => q.d < 110 && q.d > 100); poser(w, 0, o.x, o.d - 2); const d = B.Z0 - p.z; const l = pas(w, 25); assert(l.some((f) => f[0] === 'papier') && B.Z0 - p.z < d);
}
{ // coup : pousse le voisin, puis il faut attendre
  const w = make(2, false), q = w.players[1]; poser(w, 0, -1, 0); poser(w, 1, 0.3, 0); pas(w, 12, 0, 0, false, true); assert(q.x > 1); poser(w, 1, w.players[0].x + 1.2, 0); q.repit = 0; const x = q.x; pas(w, 5, 0, 0, false, true); assert(Math.abs(q.x - x) < 0.1);
}
{ // premier arrivé, premier ; les autres sont classés par distance, et la manche finit toujours
  const w = make(3, false); poser(w, 1, 0, 118.8); poser(w, 2, 0, 90); let n = 0; while (!w.over && n++ < 5000) { w.input(2, 0, -1, false); w.step(DT); } assert.deepEqual(w.results().map((r) => r.pid), [2, 3, 1]); assert(w.t < B.RESTE + B.FIN + 2);
  const v = make(2, false); while (!v.over) v.step(DT); assert(v.t <= B.MAX + B.FIN + 0.1);
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let premier = 0, arrives = 0, chutes = 0, octets = 0; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Number.isFinite(p.x + p.y + p.z)); } premier += Math.min(B.MAX, ...w.players.filter((p) => p.arrive).map((p) => p.arrive)); arrives += w.arrives.length; chutes += w.players.reduce((s, p) => s + p.chutes, 0) / n; }
  console.log(`x${n} niveau ${level} : premier en ${(premier / N).toFixed(1)} s, ${(arrives / N).toFixed(1)} arrivés, ${(chutes / N).toFixed(1)} chutes chacun, message ${octets} octets`); assert(premier / N < 70);
}

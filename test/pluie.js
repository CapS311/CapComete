// Averse de pièces : règles, puis butin moyen, dégâts des bombes et équilibre entre bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { AVERSE as A, placeAverse } from '../shared/arenes.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1) => new Mini('pluie', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const calm = (w) => { w.nc = w.nb = w.ns = 1e9; }, drop = (w, k, x, z, y = 1) => { const o = { id: ++w.oid, k, x, z, y, age: 0 }; w.objs.push(o); return o; }, put = (p, x, z) => Object.assign(p, { x, z, vx: 0, vz: 0 });
{ // pièce, sac, saut, puis disparition
  const w = make(2, false), [a, b] = w.players; calm(w); put(a, 0, 0); put(b, 6, 0); drop(w, 0, 0, 0); drop(w, 2, 6, 0); for (let i = 0; i < 10; i++) w.step(DT); assert.equal(a.score, 1); assert.equal(b.score, 5);
  const o = drop(w, 0, -5, 0, A.SOL); for (let i = 0; i < (A.RESTE - 0.5) * 30; i++) w.step(DT); assert(w.objs.includes(o)); assert.equal(w.snap().x.o[0][5], 1); for (let i = 0; i < 30; i++) w.step(DT); assert(!w.objs.length);
  const sol = make(2, false), saut = make(2, false); const temps = [sol, saut].map((v) => { calm(v); put(v.players[0], 0, 0); drop(v, 0, 0, 0, 5); let t = 0; while (!v.players[0].score) { if (v === saut && t > 0.08) v.input(1, 0, 0, true); v.step(DT); t += DT; } return t; }); assert(temps[1] < temps[0], 'sauter attrape plus tôt');
}
{ // bombe : 3 pièces retirées, petite ou grosse, rien au sol, protection ensuite, bord de la place
  const w = make(2, false), [a, b] = w.players; calm(w); put(a, 0, 0); put(b, 7, 0); a.score = 10; drop(w, 1, 0.5, 0, 0.7); w.step(DT); w.step(DT); assert.equal(a.score, 7); assert(a.stun > 0); assert.equal(w.objs.length, 0); assert(w.fx.some((f) => f[0] === 'boom'));
  drop(w, 3, a.x, a.z, 0.61); w.step(DT); w.step(DT); assert.equal(a.score, 7, 'protégé après un choc'); assert.equal(b.score, 0);
  a.safe = 0; drop(w, 3, a.x, a.z, 0.61); w.step(DT); w.step(DT); assert.equal(a.score, 4, 'grosse bombe : 3 aussi'); assert.equal(w.objs.length, 0); a.safe = 0; a.score = 2; drop(w, 1, a.x, a.z, 0.61); w.step(DT); w.step(DT); assert.equal(a.score, 0, 'jamais négatif');
  put(a, 50, 0); w.step(DT); assert(Math.hypot(a.x, a.z) < placeAverse(2));
}
{ // coup de poing : étourdi et immobile 2 s, recharge, protection, portée et direction
  const w = make(3, false), [a, b, c] = w.players, K = A.COUP; calm(w); put(a, 0, 0); put(b, 1.4, 0); put(c, -1.4, 0); a.ang = Math.PI / 2; w.input(2, 0, 1, false); w.input(1, 0, 0, false, true); w.step(DT); assert(b.stun > 1.9 && !c.stun, 'touche devant, pas derrière'); assert(w.fx.some((f) => f[0] === 'coup' && f[4] === 2));
  const [x, z] = [b.x, b.z]; let t = 0; while (b.stun > 0) { assert(Math.hypot(b.x - x, b.z - z) < 0.01, 'immobile'); w.input(1, 0, 0, false, false); w.input(1, 0, 0, false, true); w.step(DT); t += DT; } assert(t > 1.9 && t < 2.1); assert.equal(c.stun, 0);
  for (let i = 0; i < 10; i++) w.step(DT); assert(Math.hypot(b.x - x, b.z - z) > 0.3, 'repart'); const n = w.fx.filter((f) => f[0] === 'coup').length; assert.equal(n, 1, 'recharge'); a.recharge = 0; put(b, 1.4, 0); a.ang = Math.PI / 2; w.input(1, 0, 0, false, false); w.input(1, 0, 0, false, true); w.step(DT); assert.equal(b.stun, 0, 'protégé juste après'); assert(a.recharge > K.RECHARGE - 0.1);
}
console.log('règles vérifiées');
for (const n of [2, 3, 4, 6, 8]) for (const level of n === 6 ? [0, 1, 2] : [1]) {
  let sum = 0, top = 0, low = 0, booms = 0, hits = 0, kos = 0, strong = 0, still = 0, most = 0; const all = [];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; });
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'boom') booms++; if (f[0] === 'perte') hits++; if (f[0] === 'coup' && f[4]) kos++; } w.fx = []; most = Math.max(most, w.objs.length); for (const p of w.players) assert(Number.isFinite(p.x + p.y + p.z) && p.score >= 0 && Math.hypot(p.x, p.z) < w.R + 0.3); }
    const s = w.players.map((p) => p.score); sum += s.reduce((x, y) => x + y) / n; top += Math.max(...s); low += Math.min(...s); if (s[0] === Math.max(...s)) strong++;
  }
  const f = (v) => (v / N).toFixed(1); console.log(`x${n} niveau ${level} : butin moyen ${f(sum)}, meilleur ${f(top)}, dernier ${f(low)}, bombes ${f(booms)}, joueurs touchés ${f(hits)}, coups réussis ${f(kos)}, objets max ${most}, bot fort premier ${Math.round(100 * strong / N)} %`);
}

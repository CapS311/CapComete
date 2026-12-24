// Bonne couleur : règles, puis difficulté mesurée avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { COULEUR as K, cases, chute, marge, rares, trajet } from '../shared/arenes.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1, o = {}) => new Mini('couleur', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, o);
const centre = (w, i) => ({ x: ((i % w.n) - (w.n - 1) / 2) * K.S, z: (Math.floor(i / w.n) - (w.n - 1) / 2) * K.S }), pose = (w, p, i) => Object.assign(p, centre(w, i), { y: 0, vx: 0, vy: 0, vz: 0 });
assert(cases(8) ** 2 >= 25 * 1.5); for (let r = 1; r < 20; r++) for (const n of [25, 36, 49]) { assert(rares(r + 1, n) <= rares(r, n)); assert(marge(r + 1) <= marge(r) && marge(r) >= 0.4 && trajet(r + 1) <= trajet(r) && chute(r) >= 1); } assert.equal(rares(12, 49), 1); assert(trajet(6) > 0.99);
{ // rien ne trahit la bonne couleur : parier sur la plus rare, la plus fréquente ou une autre que la précédente ne marche pas mieux que le hasard
  let n = 0, rare = 0, gros = 0, autre = 0; for (let k = 0; k < 500; k++) { const w = make(8, false); w.out = () => {}; let r = 0, avant = -1; while (w.round < 12 && !w.over) { if (w.round !== r) { r = w.round; const L = [0, 1, 2, 3, 4].map((c) => w.cells.filter((v) => v === c).length), m = (v) => (L[w.want] === v ? 1 / L.filter((q) => q === v).length : 0); assert.equal(L.reduce((a, b) => a + b, 0), 49); assert(Math.min(...L) >= 1); n++; rare += m(Math.min(...L)); gros += m(Math.max(...L)); if (avant === w.want) autre++; avant = w.want; } for (const p of w.players) { p.lost = false; Object.assign(p, { y: 0, vy: 0 }); } w.left = Math.min(w.left, DT); w.step(DT); } }
  for (const v of [rare, gros, autre]) assert(Math.abs(v / n - 0.2) < 0.035, `indice ${v / n}`); console.log(`paris gagnés : plus rare ${(100 * rare / n).toFixed(1)} %, plus fréquente ${(100 * gros / n).toFixed(1)} % (hasard : 20 %)`);
}
{ // bonne dalle : on reste ; mauvaise : on tombe ; tous ceux d'une manche sortent ensemble
  const w = make(4, false), [a, b, c, d] = w.players; while (w.stage < 2) { const bon = w.cells.indexOf(w.want), L = w.cells.flatMap((v, i) => (v !== w.want ? [i] : [])); pose(w, a, bon); pose(w, d, w.cells.lastIndexOf(w.want)); pose(w, b, L[0]); pose(w, c, L.at(-1)); w.step(DT); }
  while (w.stage === 2) { assert(b.alive && c.alive); w.step(DT); } assert(a.alive && a.grounded && d.alive && !b.alive && !c.alive); assert.equal(b.outAt, c.outAt); assert.equal(w.round, 2);
  const r = w.results(); assert.equal(r.find((x) => x.pid === 2).place, r.find((x) => x.pid === 3).place);
}
{ // la feinte : le panneau montre une autre couleur, puis la bonne, avec assez de temps ; et chaque annonce laisse le temps d'arriver
  let feintes = 0; for (let k = 0; k < 60; k++) {
    const w = make(2, false), lim = w.out; w.out = () => {}; let vu = -2; while (w.round < 14 && !w.over) {
      if (w.stage === 1 && w.montre !== vu) { vu = w.montre; assert(w.cells.includes(vu)); if (vu !== w.want) feintes++; else assert(w.left >= marge(w.round) - DT * 1.5); if (w.round < K.FEINTE) assert.equal(vu, w.want); } if (w.stage === 0) { vu = -2; assert.equal(w.snap().x.w, -1); }
      for (const p of w.players) { pose(w, p, w.cells.indexOf(w.want)); p.lost = false; } w.step(DT); } } assert(feintes > 60, `feintes ${feintes}`);
}
{ // un bond au dernier moment sauve ; on ne sort pas de la grille ; le coup étourdit puis protège
  const w = make(2, false), [a, b] = w.players; while (w.stage < 1) w.step(DT); w.cells.fill((w.want + 1) % 5); const i = Math.floor(w.n / 2) * w.n + 2; w.cells[i] = w.want; pose(w, b, i); const c = centre(w, i); w.left = 0.6; Object.assign(a, { x: c.x - K.S / 2 - 1.5, z: c.z, vx: 5.6, vz: 0 }); w.left = 0.12; w.input(1, 1, 0, false); w.step(DT); w.input(1, 1, 0, true); while (w.stage < 2) w.step(DT); for (let k = 0; k < 18; k++) w.step(DT); assert(!a.lost && a.grounded, 'bond');
  const v = make(2, false), p = v.players[0]; for (let k = 0; k < 25; k++) { v.input(1, 1, 0, false); v.step(DT); } assert(p.x <= v.n * K.S / 2);
  const u = make(2, false), [x, y] = u.players; Object.assign(x, { x: 0, z: 0, ang: Math.PI / 2 }); Object.assign(y, { x: 1.3, z: 0 }); u.input(1, 0, 0, false, true); u.step(DT); assert(y.stun > K.COUP.KO - 0.05 && x.recharge > 0); u.left = 9; for (let k = 0; k < K.COUP.KO * 30 + 2; k++) u.step(DT); assert(y.stun === 0 && y.repit > 0.5);
}
console.log('règles vérifiées');
for (const n of [2, 4, 6, 8]) for (const level of n === 8 ? [0, 1, 2] : [1]) {
  let end = 0, first = 0, man = 0, strong = 0, tie = 0, ko = 0; const parts = [0, 0, 0];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; }); let f1 = 0;
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'perdu') { f1 ||= w.t; parts[Math.min(2, Math.floor((w.round - 1) / 4))]++; } if (f[0] === 'coup' && f[4]) ko++; } w.fx = []; assert(w.players.every((p) => Number.isFinite(p.x + p.y + p.z))); }
    end += w.t; first += f1 || w.t; man += w.round; const r = w.results(); if (r.find((x) => x.pid === 1).place === 1) strong++; if (r.filter((x) => x.place === 1).length > 1) tie++;
  }
  const f = (v) => (v / N).toFixed(1); console.log(`x${n} niveau ${level} : fin ${f(end)} s (manche ${f(man)}), premier éliminé ${f(first)} s, éliminés manches 1-4 / 5-8 / 9+ : ${parts.map(f).join(' / ')}, coups réussis ${f(ko)}, égalités ${Math.round(100 * tie / N)} %, bot fort premier ${Math.round(100 * strong / N)} %`);
}
{ let ok = 0; for (let k = 0; k < N; k++) { const w = make(4, true, 1, { boss: true }); while (!w.over) w.step(DT); ok += w.results().filter((r) => r.place === 1).length; } console.log(`épreuve du Baron : ${(ok / N).toFixed(1)} survivants sur 4`); }

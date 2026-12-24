// Guerre de peinture : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PEINTURE as K, lireToile, toile } from '../shared/arenes.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = true, level = 1, o = {}) => new Mini('peinture', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, o), compte = (w) => [0, 1].map((t) => w.g.filter((v) => v === t).length);
const duo = () => { const w = make(2, false, 1, { teams: { 1: 0, 2: 1 } }); w.pose = 99; return w; };
assert(toile(8)[0] * toile(8)[1] > toile(2)[0] * toile(2)[1] * 1.5);
{ // on peint où l'on passe, les comptes restent justes, et l'affichage relit exactement la même toile
  const w = duo(), [a, b] = w.players; for (let k = 0; k < 60; k++) { w.input(1, 1, 0, false); w.step(DT); } assert.deepEqual(w.n, compte(w)); assert(w.n[0] > w.n[1] && w.n[1] > 0); assert(a.x > -w.X + 5); const x = w.snap().x; assert.deepEqual([...lireToile(x.g, x.d[0] * x.d[1])], w.g); assert.equal(x.g.length, Math.ceil(w.g.length / 3));
  w.g.fill(1); const x0 = a.x; for (let k = 0; k < 15; k++) { w.g.fill(1); w.input(1, -1, 0, false); w.step(DT); } const lent = x0 - a.x; assert(a.pace === K.COLLE && lent > 0); assert(b.pace === K.CHEZ_SOI);
}
{ // saut : une tache à l'arrivée ; coup : la victime est étourdie et la toile éclaboussée ; jamais sur un coéquipier
  const w = duo(), [a, b] = w.players; Object.assign(a, { x: 0, z: 0 }); w.input(1, 0, 0, true); w.step(DT); w.input(1, 0, 0, false); let vu = 0, haut = 0; for (let k = 0; k < 25; k++) { w.step(DT); haut = Math.max(haut, a.y); if (w.fx.some((f) => f[0] === 'tache')) vu = 1; } assert(vu && haut > 0.8 && a.grounded);
  Object.assign(a, { x: 0, z: 0, ang: Math.PI / 2 }); Object.assign(b, { x: 1.3, z: 0 }); w.fx = []; w.input(1, 0, 0, false, true); w.step(DT); assert(b.stun > 0.4 && w.fx.some((f) => f[0] === 'tache'));
  Object.assign(a, { recharge: 0.1, stun: 0 }); w.input(1, 0, 0, false, false); w.input(1, 0, 0, false, true); for (let k = 0; k < 6; k++) w.step(DT); assert(a.recharge > K.COUP.RECHARGE - 0.2, 'appui un peu tôt');
  const v = make(4, false, 1, { teams: { 1: 0, 2: 0, 3: 1, 4: 1 } }), [c, d] = v.players; Object.assign(c, { x: 0, z: 0, ang: Math.PI / 2 }); Object.assign(d, { x: 1.3, z: 0 }); v.input(1, 0, 0, false, true); v.step(DT); assert.equal(d.stun, 0);
}
{ // objets : rouleau géant pour un temps, bombe qui projette des gouttes partout ; dernière ligne droite
  const w = duo(), [a] = w.players; w.objs.push({ id: 1, k: 0, x: a.x, z: a.z, age: 0 }); w.step(DT); assert(a.geant > K.DUREE - 0.1 && !w.objs.length); const n = w.n[0]; w.objs.push({ id: 2, k: 1, x: 0, z: 0, age: 0 }); Object.assign(a, { x: 0, z: 0 }); a.geant = 0; w.fx = []; w.step(DT); const g = w.fx.find((f) => f[0] === 'gerbe')[4], coins = new Set(g.map(([x, z]) => `${x > 0}${z > 0}`)); assert.equal(coins.size, 4, 'gouttes dans les quatre coins'); assert(g.every(([x, z]) => Math.abs(x) < w.X && Math.abs(z) < w.Z)); for (let k = 0; k < 40; k++) w.step(DT); assert(!w.gouttes.length && (w.n[0] - n) / w.g.length > 0.12, `bombe ${(w.n[0] - n) / w.g.length}`);
  w.t = w.limit - K.FINAL; w.step(DT); assert(w.final); w.t = w.limit; w.step(DT); const r = w.results(); assert.equal(r[0].pid, 1); assert.equal(r[1].place, 2); assert.deepEqual(w.n, compte(w));
}
console.log('règles vérifiées');
for (const n of [2, 3, 4, 5, 7, 8]) for (const level of n === 8 ? [0, 1, 2] : [1]) {
  let plein = 0, ecart = 0, fort = 0, ko = 0, pris = 0, t0 = 0, vire = 0, petit = 0;
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p) => { p.skill = p.team ? 0.3 : 0.8; }); let tete = -1; const nb = [0, 1].map((t) => w.players.filter((p) => p.team === t).length);
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'coup' && f[4]) ko++; if (f[0] === 'pris') pris++; } w.fx = []; const q = w.n[0] > w.n[1] ? 0 : 1; if (w.t > w.limit - 10 && tete < 0) tete = q; assert(w.players.every((p) => Number.isFinite(p.x + p.y + p.z) && Math.abs(p.x) <= w.X && Math.abs(p.z) <= w.Z)); }
    const s = w.g.length; plein += (w.n[0] + w.n[1]) / s; ecart += Math.abs(w.n[0] - w.n[1]) / s; const g = w.n[0] > w.n[1] ? 0 : 1; if (g === 0) fort++; if (g !== tete) vire++; if (nb[0] !== nb[1] && nb[g] < nb[1 - g]) petit++;
  }
  const f = (v) => (v / N).toFixed(1), pc = (v) => `${Math.round(100 * v / N)} %`; console.log(`x${n} niveau ${level} : toile peinte ${pc(plein)}, écart ${pc(ecart)}, coups réussis ${f(ko)}, objets ${f(pris)}, retournement dans les 10 dernières s ${pc(vire)}${level === 1 ? `, équipe forte gagne ${pc(fort)}` : ''}${n % 2 ? `, petite équipe gagne ${pc(petit)}` : ''}`);
}

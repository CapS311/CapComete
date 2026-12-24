// Gare à la boule : règles, puis difficulté mesurée avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { BOULE as B, OBSTACLES, front, largeur, demiPiste, vitesse } from '../shared/boule.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1) => new Mini('boule', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const vide = (n = 2) => { const w = make(n, false); w.obst = []; w.prochain = 1e9; w.players.forEach((p, i) => { p.x = i * 3 - 1.5; }); return w; };
const pierre = (w, k, x, z) => { const o = { id: ++w.oid, k, x, z, w: OBSTACLES[k].w, p: OBSTACLES[k].p }; w.obst.push(o); return o; };
const pas = (w, n, x = 0, a = false, b = false) => { for (let i = 0; i < n; i++) { w.input(1, x, 0, a && i === 0, b && i === 0); w.step(DT); } };

{ // tout le monde avance pareil : marteler ne change rien
  const w = vide(), [a, b] = w.players, z = a.z; for (let i = 0; i < 300; i++) { w.input(1, 0, 0, i % 4 < 2); w.step(DT); } assert.equal(a.z, z); assert.equal(b.z, z);
}
for (const k of [0, 1, 2, 3]) for (const saute of [false, true]) for (const t of [3, 30, 60]) { // tout se saute, sauf les têtes, à toutes les vitesses
  const w = vide(), a = w.players[0], v = vitesse(t); w.t = t; const z = a.z; pierre(w, k, a.x, w.c + a.z + v * 0.27 + OBSTACLES[k].p); pas(w, 25, 0, saute); const perdu = z - a.z - (t > B.FEU ? 25 * DT * B.GAIN : 0);
  const prevu = saute && !OBSTACLES[k].haut ? 0 : k === 2 ? B.CHOC_JARRE : B.CHOC; assert(Math.abs(perdu - prevu) < 0.02, `${OBSTACLES[k].nom} saut ${saute} à ${t} s : ${perdu}`);
}
{ // deux gros chocs : écrasé
  const w = vide(), a = w.players[0]; pas(w, 60); pierre(w, 0, a.x, w.c + a.z + 3); pas(w, 40); assert(a.alive); pierre(w, 3, a.x, w.c + a.z + 3); pas(w, 40); assert(!a.alive && w.over); assert.deepEqual(w.results().map((r) => [r.pid, r.place]).sort(), [[1, 2], [2, 1]]);
}
{ // un coup pousse le voisin de côté et lui coûte un peu d'avance ; trop loin, rien ; il faut attendre avant de recommencer
  const w = vide(), [a, b] = w.players; pas(w, 30); a.x = 0; b.x = 1.4; const z = b.z; pas(w, 1, 0, false, true); assert(w.fx.some((f) => f[0] === 'coup' && f[4] === 2)); pas(w, 20); assert(b.x > 2.6 && Math.abs(z - b.z - B.COUP.PERTE) < 0.02 && a.recharge > 0); const z2 = b.z; b.x = a.x + 1.2; pas(w, 2, 0, false, true); assert.equal(b.z, z2);
  const u = vide(), [c, d] = u.players; c.x = -3; d.x = 3; pas(u, 20, 0, false, true); assert.equal(d.z, c.z);
}
{ // effleurer le bord ne bloque pas ; les bords de la piste retiennent
  const w = vide(), a = w.players[0], z = a.z; pas(w, 40); pierre(w, 0, a.x - OBSTACLES[0].w - 0.2, w.c + a.z + 1.5); pas(w, 15); assert.equal(a.z, z);
  const u = vide(), c = u.players[0]; u.players[1].x = -3; pas(u, 75, 1); assert(Math.abs(c.x - (largeur(u.c + c.z, u.X) - 0.45)) < 0.05);
}
{ for (let t = 2; t < 90; t++) assert(vitesse(t) > vitesse(t - 1)); for (const n of [2, 4, 8]) assert(front(0, demiPiste(n)) > front(demiPiste(n), demiPiste(n))); }
{ // il reste toujours un endroit où passer, à côté ou en sautant, assez large
  let barres = 0, rangs = 0; for (let k = 0; k < 24; k++) { const n = [2, 4, 8][k % 3], w = make(n, false), vus = new Set();
    for (let i = 0; i < 1800; i++) { w.players.forEach((p) => { p.z = 10; p.grace = 1; p.alive = true; }); w.over = false; w.step(DT); for (const o of w.obst) { if (vus.has(o.id)) continue; const L = largeur(o.z, w.X), tout = w.obst.filter((q) => Math.abs(q.z - o.z) < 2); for (const q of tout) vus.add(q.id); const trou = (l) => { let bord = -L, m = 0; for (const q of [...l].sort((a, b) => a.x - b.x)) { m = Math.max(m, q.x - q.w - bord); bord = Math.max(bord, q.x + q.w); } return Math.max(m, L - bord); }; rangs++; if (trou(tout) < 1.5) barres++; assert(trou(tout.filter((q) => q.k === 3)) > 1.7); } } }
  console.log(`rangées où il faut sauter : ${Math.round(100 * barres / rangs)} %`);
}
{ // jamais éternel : même sans aucun choc, la boule en feu rattrape tout le monde
  const w = vide(); while (!w.over) w.step(DT); console.log(`sans aucun choc : fin à ${w.t.toFixed(0)} s, à ${vitesse(w.t).toFixed(0)} m/s`); assert(w.t < 95);
}
{ const w = make(8); let max = 0; while (!w.over) { w.step(DT); max = Math.max(max, JSON.stringify(w.snap()).length); } console.log(`règles vérifiées ; message le plus long : ${max} octets`); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let end = 0, first = 0, fort = 0; const fins = [], nb = { cogne: 0, jarre: 0, coup: 0 };
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; }); let f1 = 0;
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'ecrase' && !f1) f1 = w.t; if (f[0] in nb && (f[0] !== 'coup' || f[4])) nb[f[0]]++; } w.fx = []; for (const p of w.players) assert(Number.isFinite(p.x + p.z + p.y)); }
    end += w.t; fins.push(w.t); first += f1 || w.t; if (w.results().find((r) => r.pid === 1).place === 1) fort++;
  }
  fins.sort((a, b) => a - b); const f = (v) => (v / N).toFixed(1); console.log(`x${n} niveau ${level} : fin ${f(end)} s (de ${fins[0].toFixed(0)} à ${fins.at(-1).toFixed(0)}), premier écrasé ${f(first)} s, chocs ${f(nb.cogne)}, jarres ${f(nb.jarre)}, coups réussis ${f(nb.coup)}${level === 1 ? `, bot fort premier ${Math.round(100 * fort / N)} %` : ''}`);
}

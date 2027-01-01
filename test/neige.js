// T'as perdu la boule : taille, chocs, chutes, bord qui s'écroule, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { NEIGE as K, MORCEAUX, milieu, morceau } from '../shared/neige.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = false, level = 1) => new Mini('neige', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const dure = (w, s, f) => { for (let t = 0; t < s && !w.over; t += DT) { f?.(w); w.step(DT); } }, met = (p, x, z, ang = 0) => Object.assign(p, { x, z, ang, vx: 0, vz: 0 });
for (let i = 1; i <= MORCEAUX; i++) for (const g of K.GRAND) { const [x, z] = milieu(i, g); assert.equal(morceau(x, z, g), i); } assert.equal(morceau(0, 0), 0); assert.equal(morceau(10, 0), -1);
{ // ramasser, pousser, grossir, lancer
  const w = make(2), [p, q] = w.players; met(p, 0, -6); met(q, 7, 0); w.input(1, 0, 0, true); dure(w, 0.3); assert.equal(p.r, 0); w.input(1, 0, 0, false); dure(w, 0.1); assert.equal(p.etat, 0, 'lâché trop tôt : rien');
  w.input(1, 0, 0, true); dure(w, 0.7); assert.equal(p.r, K.MIN); dure(w, 1); assert.equal(p.r, K.MIN, 'à l’arrêt, elle ne grossit pas'); w.input(1, 0, 1, true); dure(w, 1.5); assert(p.r > K.MIN + 0.2); const r = p.r; w.input(1, 0, 0, false); dure(w, DT); assert.equal(w.boules.length, 1); assert(Math.abs(w.boules[0].r - r) < 0.02); assert(w.boules[0].vz > 8 && Math.abs(w.boules[0].vx) < 0.01); dure(w, 3); assert.equal(w.boules.length, 0, 'tombée dans le vide');
}
const tir = (r, autre = 0) => { // une boule de rayon r lancée sur un joueur qui en pousse peut-être une autre
  const w = make(3), [p, q, z] = w.players; met(p, 0, 7); met(q, 0, 0); met(z, -6, 0); if (autre) Object.assign(q, { etat: 2, r: autre, held: true, ang: Math.PI }); w.boules.push({ id: 99, pid: 3, x: 0, z: autre ? -5 : -3, y: 0, vx: 0, vz: 10, vy: 0, r, t: 0 }); met(p, 6, 0); let max = 0; dure(w, 2.6, () => { max = Math.max(max, q.z); }); return { w, q, max };
};
{ const a = tir(0.45), b = tir(0.95), c = tir(1.35); assert(a.q.alive && a.max > 0.5 && a.max < 3, `petite : ${a.max}`); assert(b.q.alive && b.max > 4.5 && b.max < 8.9, `moyenne : ${b.max}`); assert(!c.q.alive, 'géante : éjecté'); console.log(`recul : petite ${a.max.toFixed(1)}, moyenne ${b.max.toFixed(1)}, géante ${c.max.toFixed(1)}`); }
{ const a = tir(0.9, 0.8); assert(a.q.alive && a.max < 2.5 && a.w.boules.length === 0 && a.q.r < 0.8, 'tailles proches : les deux boules explosent'); const b = tir(1.35, 0.6); assert(!b.q.alive, 'une petite boule ne protège pas d’une géante'); }
{ // poussée hors du plateau : elle bascule ; le joueur qui la suit tombe aussi
  const w = make(3), p = w.players[0]; met(w.players[1], -6, 0); met(w.players[2], -4, -5); met(p, 5, 0, Math.PI / 2); w.input(1, 1, 0, true); dure(w, 5); assert(!p.alive); assert.equal(w.results().at(-1).pid, 1);
}
{ // personne ne bouge : le bord s'écroule, le centre reste, ex æquo
  const w = make(4); for (const [i, p] of w.players.entries()) met(p, i - 1.5, 0); dure(w, 70); assert(Math.abs(w.t - K.DUREE) < 0.1); assert.equal(w.ordre.length + w.alertes.size, 0); assert.equal(w.tombes, 2 ** (MORCEAUX + 1) - 2); assert(w.results().every((r) => r.place === 1));
}
for (const n of [2, 3, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, tot = 0, octets = 0, pousse = 0, seuls = 0, fin = 0; const causes = [0, 0, 0], tailles = []; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); if (k < 3) octets = Math.max(octets, JSON.stringify({ ...w.snap(), fx: w.fx }).length); for (const f of w.fx) { if (f[0] === 'touche') causes[f[5]]++; if (f[0] === 'perdu') f[4] ? pousse++ : seuls++; if (f[0] === 'lache') tailles.push(f[4]); } w.fx = []; } t += w.t; fin += w.t >= K.DUREE - 0.05; tie += w.results().filter((r) => r.place === 1).length > 1; }
  tailles.sort((a, b) => a - b); console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, au bout du temps ${fin}/${N}, ex æquo ${tie}, touches par manche ${causes.map((c) => (c / N).toFixed(1)).join(' / ')}, poussés ${(pousse / N).toFixed(1)}, tombés seuls ${(seuls / N).toFixed(1)}, taille lancée ${[0.1, 0.5, 0.9].map((q) => tailles[Math.floor(q * tailles.length)]).join(' / ')}, ${octets} octets`);
}

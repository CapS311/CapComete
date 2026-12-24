// Dalles fragiles : règles, confort du saut, puis durée des manches et équilibre entre bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { DALLES as D, hexes, rangees, tenue } from '../shared/arenes.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1, o = {}) => new Mini('dalles', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, o);
for (const n of [5, 6, 7]) { const g = hexes(n); assert.equal(g.cells.length, 3 * n * (n + 1) + 1); g.cells.forEach(([x, z], i) => { assert.equal(g.at(x, z), i); for (let k = 0; k < 12; k++) assert.equal(g.at(x + Math.sin(k) * 0.85, z + Math.cos(k) * 0.85), i); }); assert.equal(g.at(30, 0), -1); }
assert(hexes(rangees(8)).cells.length >= 91 * 1.5); for (let t = 0; t < 60; t++) assert(tenue(t + 1) <= tenue(t) && tenue(t) > 0.4);
const place = (w, p, i) => Object.assign(p, { x: w.grid.cells[i][0], z: w.grid.cells[i][1], y: 0, vx: 0, vz: 0, vy: 0 });
{ // rester immobile fait tomber, puis la dalle repousse ; après 25 s, plus jamais
  const w = make(2, false), [a, b] = w.players; place(w, a, 0); place(w, b, 60); w.step(DT); assert.equal(w.tiles[0], 0, 'la dalle de départ attend'); while (w.tiles[0] === 0) w.step(DT); assert(w.t > 2.4 && w.t < 2.7); assert.equal(w.snap().x.g[0], '1');
  while (w.tiles[0] > 0) w.step(DT); assert(w.t > 4.5 && w.t < 5.2); assert.equal(w.snap().x.g[0], '2'); w.over = false; for (let i = 0; i < 300; i++) w.step(DT); assert.equal(w.tiles[0], 0, 'repousse'); assert(!a.alive && a.lost);
  const v = make(2, false); v.t = D.REPOUSSE + 0.1; v.step(DT); assert(v.fx.some((f) => f[0] === 'fin')); for (let i = 0; i < 300; i++) v.step(DT); assert(v.tiles.some((t) => t < 0) && v.tiles.every((t) => t === 0 || t <= -D.POUSSE));
}
{ // un saut franchit une dalle tombée ; appui un peu tôt et un peu tard acceptés
  const w = make(2, false), [a, b] = w.players, g = w.grid; b.x = 99; const r = g.cells.map((c, i) => [c, i]).filter(([c]) => c[3] === 0).map(([, i]) => i); w.tiles[r[4]] = -9; place(w, a, r[3]); w.step(DT);
  w.input(1, 1, 0, false); while (a.x < g.cells[r[3]][0] + 0.8) w.step(DT); w.input(1, 1, 0, true); w.step(DT); assert(a.vy > 0); while (!a.grounded) w.step(DT); assert(a.x > g.cells[r[4]][0] + 0.8, 'trou franchi');
  const e = make(2, false), p = e.players[0]; e.step(DT); p.y = 0.25; p.vy = -4; p.ground = -9; p.grounded = false; e.input(1, 0, 0, true); e.step(DT); assert(p.vy < 0); for (let i = 0; i < 4 && p.vy <= 0; i++) e.step(DT); assert(p.vy > 5, 'appui un peu tôt');
  const l = make(2, false), o = l.players[0]; l.step(DT); l.tiles.fill(-9); l.step(DT); assert(!o.grounded); l.input(1, 0, 0, true); l.step(DT); assert(o.vy > 5, 'appui un peu tard');
}
console.log('règles vérifiées');
for (const n of [2, 3, 4, 6, 8]) for (const level of n === 6 ? [0, 1, 2] : [1]) {
  const t = [], first = []; let strong = 0, tie = 0;
  for (let k = 0; k < N; k++) { const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; }); while (!w.over) { w.step(DT); assert(w.players.every((p) => Number.isFinite(p.x + p.y + p.z))); } const r = w.results(); t.push(w.t); first.push(Math.min(...w.players.map((p) => p.outAt ?? w.t))); if (r.find((x) => x.pid === 1).place === 1) strong++; if (r.filter((x) => x.place === 1).length > 1) tie++; }
  const s = (l) => { l.sort((a, b) => a - b); return `${l[0].toFixed(0)} / ${l[l.length >> 1].toFixed(0)} / ${l.at(-1).toFixed(0)}`; };
  console.log(`x${n} niveau ${level} : durée ${s(t)} s, premier éliminé ${s(first)} s, égalités ${tie}, bot fort premier ${Math.round(100 * strong / N)} %`);
}
{ const ok = []; for (let k = 0; k < N; k++) { const w = make(4, true, 1, { boss: true }); while (!w.over) w.step(DT); ok.push(w.results().filter((r) => r.place === 1).length); } console.log(`épreuve du Baron : ${(ok.reduce((a, b) => a + b) / N).toFixed(1)} survivants sur 4`); }

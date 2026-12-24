// Palets givrés : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { HOCKEY as K, PATINOIRES } from '../shared/hockey.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1, o = {}) => new Mini('hockey', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, o);
const pas = (w, k = 1) => { for (let i = 0; i < k; i++) w.step(DT); };
const pret = (n, teams) => { const w = make(n, false, 1, { teams }); while (w.s !== 1) w.step(DT); w.fx = []; return w; }, duo = () => pret(2, { 1: 0, 2: 1 });
const L = (w) => w.X - K.CAGE.X, poser = (p, x, z, ang) => Object.assign(p, { x, z, vx: 0, vz: 0, ang }), donner = (w, p) => { w.porteur = p; w.tenue = 0; p.perdu = 0; };
const vu = (w, k) => w.fx.some((f) => f[0] === k);
{ // engagement : personne ne bouge avant le sifflet
  const w = make(4, false, 1, { teams: { 1: 0, 2: 0, 3: 1, 4: 1 } }), x = w.players.map((p) => p.x); w.input(1, 1, 0, false); pas(w, 5); assert.deepEqual(w.players.map((p) => p.x), x); assert(w.players.every((p) => p.x * (p.team ? 1 : -1) > 0));
}
{ // on ramasse le palet, on le garde, on tire : un tir armé part plus vite qu'un tir bref ; l'aide vise la cage
  const vitesses = [1, 20].map((tenu) => { const w = duo(), [a, b] = w.players; poser(b, -5, 4, 0); poser(a, 0, 1, 1.3); donner(w, a); w.input(1, 0, 0, true); pas(w, tenu); w.input(1, 0, 0, false); w.fx = []; pas(w); assert(vu(w, 'tir') && !w.porteur); const o = w.palet, z = o.z + o.vz / o.vx * (L(w) - o.x); assert(Math.abs(z) < w.L, 'dans la cage'); return Math.hypot(o.vx, o.vz); });
  assert(vitesses[1] > vitesses[0] + 6);
}
{ // but : cage vide, le palet entre, score, fête, puis nouvel engagement ; par l'arrière ou le côté, il rebondit
  const w = duo(), [a, b] = w.players; poser(b, -6, 4, 0); poser(a, 0, -4, 0); w.gardiens[1].z = -0.85; Object.assign(w.palet, { x: L(w) - 1.2, z: 1.1, vx: 20, vz: 0, tir: 1 }); pas(w, 4); assert.deepEqual(w.n, [1, 0]); assert.equal(w.s, 2); assert.deepEqual(w.fx.find((f) => f[0] === 'but').slice(3), [0, 1]); assert.equal(a.score, 1); pas(w, Math.ceil(K.FETE * 30) + 1); assert.equal(w.s, 0); assert.equal(w.palet.x, 0);
  const v = duo(); v.players.forEach((p) => poser(p, 0, 5, 0)); Object.assign(v.palet, { x: L(v) + K.CAGE.P + 0.7, z: 0, vx: -15, vz: 0 }); pas(v, 6); assert.deepEqual(v.n, [0, 0]); Object.assign(v.palet, { x: L(v) + 0.5, z: 4, vx: 0, vz: -15 }); pas(v, 8); assert.deepEqual(v.n, [0, 0]);
}
{ // arrêt du gardien ; il ne laisse pas passer un tir en plein milieu
  const w = duo(); w.players.forEach((p) => poser(p, 0, 4, 0)); Object.assign(w.palet, { x: L(w) - 4, z: 0, vx: 22, vz: 0 }); pas(w, 8); assert.deepEqual(w.n, [0, 0]); assert(vu(w, 'arret') && w.palet.vx < 0);
}
{ // charge : le porteur tombe et perd le palet ; un coéquipier n'est jamais mis à terre
  const w = duo(), [a, b] = w.players; poser(b, 0, 0, 0); poser(a, -2, 0, Math.PI / 2); donner(w, b); w.input(1, 1, 0, true); pas(w, 8); assert(vu(w, 'choc') && w.porteur !== b); assert(a.recharge > 0);
  const v = pret(3, { 1: 0, 2: 0, 3: 1 }), [c, d, e] = v.players; poser(d, 0, 0, 0); poser(c, -2, 0, Math.PI / 2); poser(e, 5, 5, 0); w.fx = []; v.input(1, 1, 0, true); pas(v, 8); assert.equal(d.stun, 0);
}
{ // passe, reprise de volée, appel
  const w = pret(3, { 1: 0, 2: 0, 3: 1 }), [a, b, c] = w.players; poser(a, 0, -3, 0); poser(b, 3, 3, Math.PI / 2); poser(c, -7, 0, 0); donner(w, a); w.input(1, 0, 0, false, true); pas(w); assert.equal(w.palet.pour, 2); let k = 0; while (w.porteur !== b && k++ < 30) pas(w); assert.equal(w.porteur, b);
  const v = pret(3, { 1: 0, 2: 0, 3: 1 }), [d, e, f] = v.players; poser(d, 0, -3, 0); poser(e, 3, 3, Math.PI / 2); poser(f, -7, 0, 0); donner(v, d); v.input(1, 0, 0, false, true); pas(v, 4); v.input(2, 0, 0, true); for (k = 0; k < 14 && !vu(v, 'tir'); k++) pas(v); assert(vu(v, 'tir'), 'reprise');
}
{ // fin : au temps, l'équipe devant gagne ; à égalité, but en or sans gardiens ; trois buts terminent
  const w = duo(); w.n = [1, 0]; w.players[0].score = 1; w.T = K.DUREE; pas(w); assert.equal(w.s, 3); pas(w, 200); assert(w.over); assert.deepEqual(w.results().map((r) => [r.pid, r.place]), [[1, 1], [2, 2]]);
  const v = duo(); v.T = K.DUREE; pas(v); assert(v.or); while (v.s !== 1) pas(v); v.players.forEach((p) => poser(p, 0, 4, 0)); Object.assign(v.palet, { x: L(v) - 2, z: 0, vx: 20, vz: 0 }); pas(v, 5); assert.equal(v.s, 3);
  const u = duo(); u.n = [2, 2]; u.players.forEach((p) => poser(p, 0, 4, 0)); u.gardiens[0].z = 0.85; Object.assign(u.palet, { x: 1.2 - L(u), z: -1.1, vx: -20, vz: 0 }); pas(u, 4); assert.deepEqual([u.n, u.s], [[2, 3], 3]);
}
console.log('règles vérifiées');
for (const n of [2, 3, 4, 5, 7, 8]) for (const level of n === 8 ? [0, 1, 2] : [1]) {
  let T = 0, trois = 0, or = 0, nul = 0, petit = 0, gros = 0; const c = { tir: 0, arret: 0, choc: 0, passe: 0, vole: 0, but: 0 }, D = [];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level), nb = [0, 1].map((t) => w.players.filter((p) => p.team === t).length); let t = 0;
    while (!w.over) { pas(w); t++; for (const f of w.fx) if (f[0] in c) c[f[0]]++; w.fx = []; assert(t < 30 * 170); assert(w.players.every((p) => Number.isFinite(p.x + p.z) && Math.abs(p.x) <= w.X && Math.abs(p.z) <= w.Z) && Math.abs(w.palet.x) <= w.X); }
    T += w.T; D.push(w.t); if (Math.max(...w.n) >= K.BUTS) trois++; if (w.or) or++; const [a, b] = w.n; if (a === b) nul++; else if (nb[0] !== nb[1]) (nb[a > b ? 0 : 1] < nb[a > b ? 1 : 0] ? petit++ : gros++);
  }
  const f = (v) => (v / N).toFixed(1), pc = (v) => `${Math.round(100 * v / N)} %`; D.sort((a, b) => a - b); console.log(`x${n} niveau ${level} : ${f(T)} s de jeu, durée totale médiane ${D[N >> 1].toFixed(0)} s, max ${D.at(-1).toFixed(0)} s, 3 buts ${pc(trois)}, en or ${pc(or)}, nuls ${pc(nul)} | ${Object.entries(c).map(([k, v]) => `${k} ${f(v)}`).join(', ')}${n % 2 ? ` | petite équipe gagne ${pc(petit)}` : ''}`);
}

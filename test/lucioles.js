// Chasse aux lucioles : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { GRENOUILLES as G, LUCIOLES as C } from '../shared/lucioles.js';

const DT = 1 / 30, N = +process.argv[2] || 24, make = (n, auto = false, level = 1) => new Mini('lucioles', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, auto ? {} : { teams: { 1: 0, 2: 1, 3: 0, 4: 1 } });
const pas = (w, sec) => { const l = []; for (let i = 0; i < sec / DT && !w.over; i++) { w.step(DT); l.push(...w.fx); w.fx = []; } return l; }, appui = (w, pid, b = false) => { w.input(pid, 0, 0, !b, b); w.input(pid, 0, 0, false, false); };
const vide = (n = 2) => { const w = make(n); w.flies = []; w.pousse = 99; w.faim = 99; return [w, ...w.players]; }, luciole = (w, x, z, v = 1) => { w.flies.push({ id: ++w.oid, x, z, a: 0, v, wait: 0 }); };

{ // attraper à la main, rapporter ; cinq d'un coup donnent un bonus ; jamais plus de cinq
  const [w, p] = vide(); p.x = 0; p.z = 5; luciole(w, 0, 5.3); pas(w, 0.1); assert.equal(p.sac.length, 1); p.x = -C.LANTERNE.X; p.z = 0; pas(w, 0.1); assert.deepEqual(w.total, [1, 0]);
  p.x = 0; p.z = 5; for (let i = 0; i < 7; i++) luciole(w, 0.1 * i, 5.2); pas(w, 0.05); assert.equal(p.sac.length, C.MAX); p.x = -C.LANTERNE.X; p.z = 0; pas(w, 0.05); assert.equal(w.total[0], 1 + C.MAX + C.BOUQUET);
}
{ // le filet attrape devant, pas derrière ; il a une recharge ; la reine vaut plus
  const [w, p] = vide(); Object.assign(p, { x: 0, z: 4, ang: 0 }); luciole(w, 0, 5.7, C.REINE); luciole(w, 0, 2.6); appui(w, 1, true); w.step(DT); assert.deepEqual(p.sac, [C.REINE]); luciole(w, 0, 5.6); appui(w, 1, true); w.step(DT); assert.equal(p.sac.length, 1);
}
{ // foncer fait tout lâcher à un rival, jamais à un équipier
  const [w, p, q, r] = vide(4); w.players[3].x = -8; Object.assign(p, { x: 0, z: 4, ang: 0 }); Object.assign(q, { x: 0, z: 5.6, sac: [1, 3] }); r.x = -7; r.z = 4; appui(w, 1); const l = pas(w, 0.3); assert(l.some((f) => f[0] === 'choc')); assert.equal(q.sac.length, 0); assert.equal(w.flies.length, 2); assert(q.stun > 0);
  const [v, a, , b] = vide(4); Object.assign(a, { x: 0, z: 4, ang: 0 }); Object.assign(b, { x: 0, z: 5.4, sac: [1] }); v.players[1].x = v.players[3].x = 8; appui(v, 1); pas(v, 0.25); assert.equal(b.sac.length, 1);
}
{ // une grenouille prévient, puis sa langue fait lâcher ; on peut s'écarter
  for (const fuit of [false, true]) { const [w, p, q] = vide(); q.x = 8; q.z = -3; Object.assign(p, { x: 3, z: 5, sac: [1, 1, 1] }); const i = 0, x = Math.sin(G.A[i]) * G.R, z = Math.cos(G.A[i]) * G.R; w.langues = [{ i, p, t: 0, a: Math.atan2(p.x - x, p.z - z), l: G.L }]; assert(!pas(w, G.VISE + 0.1).some((f) => f[0] === 'gobe')); if (fuit) { p.x -= 1.5; p.z += 1.5; } const l = pas(w, 1); assert.equal(l.some((f) => f[0] === 'gobe'), !fuit); assert.equal(p.sac.length, fuit ? 3 : 0); if (!fuit) assert.equal(w.flies.length, 2); }
}
{ // à la fin, l'équipe devant gagne ; égalité possible ; le lotus arrête
  const [w, p] = vide(4); p.x = p.z = 0.1; pas(w, 0.1); assert(Math.hypot(p.x, p.z) > C.FLEUR + 0.3); w.total = [4, 2]; w.t = C.TEMPS; w.players.forEach((q) => { q.sac = []; }); while (!w.over) w.step(DT); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 2, 2]);
}
for (const n of [2, 3, 4, 6, 8]) for (const level of [0, 1, 2]) {
  let pts = 0, ecart = 0, egal = 0, octets = 0; const f = {}; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Number.isFinite(p.x + p.z)); } const [a, b] = w.total; pts += (a + b) / 2 / N; ecart += Math.abs(a - b) / N; egal += (a === b) / N; }
  console.log(`x${n} niveau ${level} : ${pts.toFixed(0)} points par équipe, écart ${ecart.toFixed(1)}, égalités ${Math.round(egal * 100)} %, ${octets} octets, ${Object.entries(f).filter(([a]) => a !== 'fin').map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

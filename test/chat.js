// Gardien de la comète : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { CHAT as C, PLANETES, etoiles } from '../shared/chat.js';

const DT = 1 / 30, N = +process.argv[2] || 30, make = (n, auto = false, level = 1, solo = 1) => new Mini('chat', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, { solo });
const pas = (w, sec) => { const l = []; for (let i = 0; i < sec / DT && !w.over; i++) { w.step(DT); l.push(...w.fx.map((f) => f[0])); w.fx = []; } return l; }, appui = (w, pid, b = false) => { w.input(pid, 0, 0, !b, b); w.input(pid, 0, 0, false, false); };
// Loin des planètes, sans abri : [gardien, chasseur]
const face = (n = 2) => { const w = make(n), [s, p] = w.players; w.safe = 0; w.orbites = [Math.PI, Math.PI, Math.PI, Math.PI]; PLANETES.forEach((_, i) => { w.orbites[i] = 3.1; }); w.foes.forEach((q) => { q.x = -8; q.z = 4; }); Object.assign(s, { x: 0, z: 4.8 }); Object.assign(p, { x: 0, z: 7.6, ang: Math.PI }); return [w, s, p]; };

{ // un contact coûte une étoile, puis le gardien est à l'abri un moment
  const [w, , p] = face(); p.z = 5.8; assert(pas(w, 0.1).includes('etoile')); assert.equal(w.lives, etoiles(2) - 1); assert(w.safe > 1.5); p.x = w.solo.x; p.z = w.solo.z + 1; p.stun = 0; pas(w, 0.3); assert.equal(w.lives, etoiles(2) - 1);
}
{ // un plongeon attrape de plus loin ; raté, on reste par terre
  const [w, , p] = face(); appui(w, 2); assert(pas(w, 0.4).includes('etoile')); const [v, , q] = face(); q.ang = Math.PI / 2; appui(v, 2); assert(!pas(v, 0.6).includes('etoile')); assert(q.stun > 0); pas(v, 0.8); assert(q.stun <= 0 && q.plonge < 0);
}
{ // en fonçant, le gardien renverse et ne perd rien ; la recharge compte
  const [w, s, p] = face(); p.z = 6.4; s.ang = 0; appui(w, 1); const l = pas(w, 0.2); assert(l.includes('renverse') && !l.includes('etoile')); assert(p.stun > 0.4); appui(w, 1); assert(!pas(w, 0.1).includes('fonce'));
}
{ // le souffle repousse, une seule fois par recharge
  const [w, s, p] = face(); p.z = 7; appui(w, 1, true); assert(pas(w, 0.5).includes('onde')); assert(Math.hypot(p.x - s.x, p.z - s.z) > 3.2); appui(w, 1, true); assert(!pas(w, 0.3).includes('onde'));
}
{ // une planète étourdit et repousse ; le soleil arrête
  const [w, , p] = face(); p.repit = 0; w.orbites[3] = 0; p.x = 0; p.z = 8.3; w.solo.x = -6; assert(pas(w, 0.1).includes('planete')); assert(p.stun > 0.3);
  const [v, s] = face(); s.z = 0.5; pas(v, 0.1); assert(Math.hypot(s.x, s.z) > C.SOLEIL + 0.3);
}
{ // le gardien gagne au bout du temps ; il perd à la dernière étoile
  const w = make(3); w.foes.forEach((p) => { p.x = 0; p.z = -8; p.cool = 0; }); w.solo.z = 5; const n = w.lives; w.lives = 99; while (!w.over) w.step(DT); assert(w.t < C.TEMPS + C.FIN + 0.2); assert.equal(w.results()[0].pid, 1); assert(n > 0);
  const [v] = face(3); v.lives = 1; v.players[1].z = 5.8; pas(v, 9); assert(v.over); assert.deepEqual(v.results().map((r) => r.place), [1, 1, 2]);
}
for (const n of [2, 3, 4, 5, 6, 8]) for (const level of [0, 1, 2]) {
  let tenu = 0, duree = 0, octets = 0; const f = {}; for (let k = 0; k < N; k++) { const w = make(n, true, level, 1 + k % n); while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Number.isFinite(p.x + p.z) && Math.hypot(p.x, p.z) < C.BORD + 1.5); } tenu += w.lives > 0; duree += w.t - C.FIN; }
  console.log(`x${n} niveau ${level} : gardien vainqueur ${Math.round(100 * tenu / N)} %, ${(duree / N).toFixed(0)} s, ${octets} octets, ${Object.entries(f).filter(([a]) => a !== 'fin').map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

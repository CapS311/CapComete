// Fiente alors ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { FIENTE as K, MUSICIEN, MARIEE, MAIRE, PARAPLUIE, marche, departs } from '../shared/fiente.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('fiente', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, appui = (w, pid, x = 0) => { w.input(pid, x, 0, true); w.step(DT); w.input(pid, x, 0, false); };
const cible = (w, l) => { w.defile = [...l, [MUSICIEN, -10], [MUSICIEN, 10, -1]].map(([type, x, s = 1], i) => ({ n: 900 + i, type, x: x - s * marche(w.age) * K.TOMBE, s, sali: 0 })); w.miettes = []; };
for (let n = 2; n <= 8; n++) { const l = departs(n); assert(l.every((x, i) => Math.abs(x) < K.FIL - 0.5 && (!i || x - l[i - 1] > K.RJ * 2))); }
{ // on lâche sur un passant : il est sali une seule fois ; une grosse fiente en touche plusieurs
  const w = make(2), [a, b] = w.players; a.x = 0; b.x = 7; a.gros = 0.2; cible(w, [[MUSICIEN, 0], [MUSICIEN, 1.6]]); appui(w, 1); assert.equal(a.gros < 0.05, true); passe(w, K.TOMBE + 0.1); assert.equal(a.score, 1); a.gros = 0.9; cible(w, [[MARIEE, 0], [MAIRE, 1.4], [MUSICIEN, 4]]); appui(w, 1); passe(w, K.TOMBE + 0.1); assert.equal(a.score, 9);
}
{ // le parapluie protège ses voisins de cortège
  const w = make(2), [a, b] = w.players; a.x = 0; b.x = 7; a.gros = 0.9; cible(w, [[PARAPLUIE, 0], [MAIRE, 0.9], [MUSICIEN, -1.5, -1]]); appui(w, 1); passe(w, K.TOMBE + 0.1); assert.equal(a.score, 1);
}
{ // un gros lâcher fait sauter le voisin, qui ne peut pas tirer en l'air
  const w = make(2), [a, b] = w.players; a.x = 0; b.x = 1.6; a.gros = 1; b.gros = 0.5; appui(w, 1); assert(b.vh > 0); w.step(DT); const g = b.gros; appui(w, 2); assert(b.gros >= g); passe(w, 1.5); assert.equal(b.h, 0); appui(w, 2); assert(b.gros < 0.05);
}
{ // tout rond trop longtemps : ça part tout seul ; une miette nourrit
  const w = make(2), [a] = w.players; a.gros = 1; w.miettes = []; passe(w, K.TROP + 0.1); assert(a.gros < 0.2); const g = a.gros; w.miettes = [{ n: 1, x: a.x, t: 1 }]; w.step(DT); assert(a.gros > g + 0.15);
}
{ const w = make(8); while (!w.over) w.step(DT); assert(w.t < w.limit); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0, bas = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) { const nom = q[0] === 'lache' && q[5] ? 'déborde' : q[0] === 'splash' && !q[4] ? 'raté' : q[0]; f[nom] = (f[nom] ?? 0) + 1 / N; } octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of w.players) assert(Number.isFinite(o.x + o.h) && Math.abs(o.x) <= K.FIL); }
    const r = w.results(); t += w.t; tops += r[0].score; bas += r.at(-1).score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, scores ${(bas / N).toFixed(0)} à ${(tops / N).toFixed(0)}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

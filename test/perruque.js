// Perruque-toi de là ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PERRUQUE as K, PERRUQUES, nombre, mannequins, departs } from '../shared/perruque.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('perruque', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z, o = {}) => Object.assign(p, { x, z, vx: 0, vz: 0, ...o }), appui = (w, pid, x, z) => { w.input(pid, x, z, true); w.step(DT); w.input(pid, 0, 0, false); };
for (let n = 2; n <= 8; n++) { assert(nombre(n) <= PERRUQUES.length && nombre(n) >= 3); assert(departs(n).every(([x, z]) => Math.abs(x) < K.SCENE[0] && [...K.CASQUES, ...mannequins(n)].every(([a, b]) => Math.hypot(x - a, z - b) > 1))); const w = make(n), l = [...w.players, ...w.mannequins].map((p) => p.sorte); assert.equal(l.filter((s) => s < 0).length, 1, 'un seul chauve'); assert.equal(new Set(l).size, l.length); assert(w.sortes.includes(w.cible)); }
{ // on plonge et on échange ; la victime est étourdie, l'attaquant à l'abri un instant
  const w = make(4), [a, b, c, d] = w.players; pose(a, 0, 0); pose(b, 2, 0); pose(c, -7, 3); pose(d, 7, 3); const sa = a.sorte, sb = b.sorte; appui(w, 1, 1, 0); passe(w, 0.2); assert.equal(a.sorte, sb); assert.equal(b.sorte, sa); assert(b.bloque > 0 && a.abri > 0); b.bloque = b.attend = 0; pose(b, a.x + 1.3, a.z); appui(w, 2, -1, 0); passe(w, 0.15); assert.equal(a.sorte, sb, 'à l’abri');
  pose(a, 0, 3); a.attend = 0; appui(w, 1, 0, 1); passe(w, 0.3); assert.equal(a.sorte, sb, 'dans le vide : rien');
}
{ // un mannequin se fait aussi arracher la sienne
  const w = make(2), [a, b] = w.players, m = w.mannequins[2]; pose(b, -7, 3); pose(a, 0, 0.2); const s = m.sorte, v = a.sorte; appui(w, 1, 0, 1); passe(w, 0.2); assert.equal(a.sorte, s); assert.equal(m.sorte, v);
}
{ // la photo : 3 points, 1 ou 0 ; rien ne bouge pendant la pause ; huit photos et c'est fini
  const w = make(4), l = w.players; w.cible = w.sortes[0]; l.forEach((p, i) => { p.sorte = i < 3 ? w.sortes[i] : -1; }); w.reste = 0.01; w.step(DT); assert.deepEqual(l.map((p) => p.score), [3, 1, 1, 0]); const x = l[0].x; appui(w, 1, 1, 0); passe(w, 0.5); assert.equal(l[0].x, x); passe(w, 1); assert.equal(w.manche, 1); assert(w.photo < 0 && w.cible !== w.sortes[0]);
  const v = make(8); let f = 0; while (!v.over) { v.step(DT); f += v.fx.filter((q) => q[0] === 'photo').length; v.snap(); } assert.equal(f, 8); assert(v.t < v.limit);
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0, bas = 0, garde = 0, bons = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; }); let premier = null;
    while (!w.over) { if (premier === null && w.photo < 0) premier = [...w.players].find((p) => p.sorte === w.cible)?.pid ?? 0; w.step(DT); for (const q of w.fx) { f[q[0]] = (f[q[0]] ?? 0) + 1 / N; if (q[0] === 'photo') { const s = w.players.find((p) => p.sorte === w.cible)?.pid ?? 0; bons += !!s / N; garde += (s === premier) / N; premier = null; } } octets = Math.max(octets, JSON.stringify(w.snap()).length); const s = [...w.players, ...w.mannequins].map((p) => p.sorte); assert.equal(new Set(s).size, s.length); for (const p of w.players) assert(Number.isFinite(p.x + p.z)); }
    const r = w.results(); t += w.t; tops += r[0].score; bas += r.at(-1).score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, scores ${(bas / N).toFixed(1)} à ${(tops / N).toFixed(1)}, bonne perruque portée ${bons.toFixed(1)}/8, gardée depuis le début ${garde.toFixed(1)}/8, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

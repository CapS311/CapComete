// Souriez, vous êtes moches ! : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { MOCHES as K, POSE, BILAN, VISEUR, CHARGE, RATE, REGARDE, CACHE, SORTI, COINCE, SONNE, cachettes } from '../shared/moches.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = false, level = 1) => new Mini('moches', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s; t += DT) w.step(DT); };
const force = (w, ...l) => { w.gestes = l.slice(1).map(([a, d]) => ({ a, d })); w.geste = l[0][0]; w.reste = l[0][1]; w.la = 0; };
for (let n = 2; n <= 8; n++) { const l = cachettes(n); assert.equal(l.length, n); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) assert(l[i][2] !== l[j][2] || Math.abs(l[i][0] - l[j][0]) > 1.9); }
{ // plus la grimace est grosse, plus elle rapporte ; caché : rien
  const w = make(3); force(w, [VISEUR, 1.6], [CHARGE, 0.5]); w.input(1, 0, 0, true); passe(w, 1.5); w.input(2, 0, 0, true); passe(w, 0.7); const [a, b, c] = w.players; assert.equal(w.etape, BILAN); assert.equal(a.gain, 10); assert(b.gain >= 3 && b.gain <= 6); assert.equal(c.gain, 0); assert.equal(a.score, 10);
}
{ // un faux flash ne rapporte rien ; relâcher remet à zéro
  const w = make(2), [a] = w.players; force(w, [CHARGE, 0.5], [RATE, 0.4], [VISEUR, 9]); w.input(1, 0, 0, true); passe(w, 1.2); assert.equal(a.gain, 0); assert(a.taille > 0.6); w.input(1, 0, 0, false); w.step(DT); assert.equal(a.etat, CACHE); assert.equal(a.taille, 0);
}
{ // vu : bouquet, on ne peut plus sortir ; il faut relâcher pour recommencer
  const w = make(2), [a, b] = w.players; force(w, [VISEUR, 0.5], [REGARDE, 1], [VISEUR, 9]); w.input(1, 0, 0, true); passe(w, 0.8); assert.equal(a.etat, SONNE); assert.equal(b.etat, CACHE); passe(w, K.SONNE + 0.1); assert.equal(a.etat, CACHE); w.input(1, 0, 0, false); w.step(DT); w.input(1, 0, 0, true); w.step(DT); assert.equal(a.etat, SORTI);
}
{ // trop tenue : coincée, même en relâchant ; elle ne rapporte plus que la moitié
  const w = make(2), [a] = w.players; force(w, [VISEUR, 3], [CHARGE, 0.3]); w.input(1, 0, 0, true); passe(w, K.GROSSIT + K.TIENT + 0.1); assert.equal(a.etat, COINCE); w.input(1, 0, 0, false); passe(w, 0.9); assert.equal(w.etape, BILAN); assert.equal(a.gain, 5);
}
{ const w = make(2), [a] = w.players; w.photo = K.PHOTOS - 1; force(w, [CHARGE, 0.1]); passe(w, K.BILAN + 0.3); assert.equal(w.photo, K.PHOTOS); assert.equal(w.etape, POSE); force(w, [CHARGE, 1.6]); w.input(1, 0, 0, true); passe(w, 1.8); assert.equal(a.gain, 20, 'dernière photo doublée'); }
for (let i = 0; i < 20; i++) { const w = make(8); while (!w.over) w.step(DT); assert(w.fin >= K.FIN && w.t < w.limit); } // personne ne joue : la partie se termine
{ // celui qui reste appuyé tout le temps ne doit pas battre les bots
  let g = 0; for (let k = 0; k < 200; k++) { const w = new Mini('moches', [{ pid: 1, auto: false }, ...[2, 3, 4].map((pid) => ({ pid, auto: true }))], 1); while (!w.over) { const p = w.players[0]; w.input(1, 0, 0, !p.lache); w.step(DT); } g += w.results().find((x) => x.pid === 1).place === 1; } console.log(`toujours appuyé contre 3 bots : gagne ${g / 2} %`); assert(g < 60);
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); }
    const r = w.results(); t += w.t; tops += r[0].score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, meilleur ${(tops / N).toFixed(1)}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

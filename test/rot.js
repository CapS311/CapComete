// Rot de Janeiro : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { ROT as K, FILES, COUPS, danseur, dore, ecart, places, portee } from '../shared/rot.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('rot', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); };
const seul = (w, f, i) => { w.nus = FILES.map((F, a) => Array.from({ length: F.n }, (_, b) => (a === f && b === i ? 0 : 99))); };
const tir = (w, p, ang, k) => { p.vise = ang; w.input(p.pid, 0, 0, true); w.step(DT); p.plein = k; w.input(p.pid, 0, 0, false); w.step(DT); };
for (let n = 2; n <= 8; n++) { const l = places(n); for (let i = 1; i < n; i++) assert(l[i] - l[i - 1] >= 2); assert(l.at(-1) < 7.5); }
assert(COUPS.every((c, i) => !i || (c - COUPS[i - 1] <= K.TAMBOUR[0] + 0.01 && c - COUPS[i - 1] >= K.TAMBOUR[1] - 0.01)));
const essai = (temps, k, f) => { // un joueur vise un danseur de la file f au temps donné
  const w = make(2), [a] = w.players; w.age = temps; w.coup = COUPS.filter((c) => c <= temps).length; const F = FILES[f], i = Array.from({ length: F.n }, (_, i) => i).filter((i) => !dore(f, i)).sort((p, q) => Math.abs(danseur(f, p, temps).x - a.x) - Math.abs(danseur(f, q, temps).x - a.x))[0]; seul(w, f, i);
  const z = F.z - K.Z, x = danseur(f, i, temps + 2 * DT + z / K.VITESSE).x - a.x; tir(w, a, Math.atan2(x, z), k); passe(w, 1); return a.score;
};
{ // chapeau attrapé : points de la file, doublés sur le coup de tambour ; trop court : rien
  const calme = (COUPS[2] + COUPS[3]) / 2; assert.equal(essai(calme, 1, 0), 1); assert.equal(essai(calme, 1, 1), 2); assert.equal(essai(calme, 1, 2), 3); assert.equal(essai(calme, 0.1, 2), 0); assert.equal(essai(COUPS[3] - 2 * DT, 1, 1), 4);
  assert(Math.abs(ecart(COUPS[3] - 0.1) + 0.1) < 1e-9);
}
{ // trop de soda : hoquet, et le rot est perdu
  const w = make(2), [a] = w.players; w.input(1, 0, 0, true); passe(w, K.GONFLE + K.TROP + 0.1); assert.equal(a.etat, 1); w.input(1, 0, 0, false); passe(w, 0.2); assert.equal(w.rots.length, 0); passe(w, K.HOQUET); assert.equal(a.etat, 0);
}
{ // roter sur le voisin lui fait perdre son soda, une seule fois de suite ; en visant devant soi, on ne le touche pas
  const w = make(8), l = [...w.players].sort((p, q) => p.x - q.x), [a, b] = l; w.input(b.pid, 0, 0, true); passe(w, 0.5); assert(b.plein > 0.3); tir(w, a, K.ANGLE, 0.3); passe(w, 0.4); assert.equal(b.etat, 2); assert.equal(b.plein, 0); assert(b.abri > 0);
  const v = make(8), m = [...v.players].sort((p, q) => p.x - q.x); tir(v, m[3], 0.7, 1); passe(v, 1); assert(v.players.every((p) => p.etat === 0));
}
{ // un danseur remet un chapeau au bout d'un moment
  const w = make(2); w.nus[0][3] = K.NEUF; assert.equal(w.snap().x.h[0], 8); w.age = K.NEUF + 0.01; assert.equal(w.snap().x.h[0], 0);
}
for (let i = 0; i < 10; i++) { const w = make(8); while (!w.over) w.step(DT); assert(w.fin >= K.FIN && w.t < w.limit); } // personne ne joue : la partie se termine
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0, bas = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) { f[q[0]] = (f[q[0]] ?? 0) + 1 / N; if (q[0] === 'rot' && q[6] === 2) f.pile = (f.pile ?? 0) + 1 / N; } octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const p of w.players) assert(Math.abs(p.vise) <= K.ANGLE && p.plein <= 1); }
    const r = w.results(); t += w.t; tops += r[0].score; bas += r.at(-1).score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, scores ${(bas / N).toFixed(0)} à ${(tops / N).toFixed(0)}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

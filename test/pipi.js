// Pipi Picasso : modèles, score, règles du jet, déroulé, puis pourcentages des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PIPI as K, DESSIN, MUSEE, VICTOIRE, DESSINS, Copie, vessie, dureeMusee } from '../shared/pipi.js';

const DT = 1 / 30, N = +process.argv[2] || 12, make = (n, auto = true, level = 1, opts) => new Mini('pipi', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, opts);
for (const [i, d] of DESSINS.entries()) { // modèles : dans la toile, ni trop courts ni trop longs, sans trou dans un trait
  assert(d.points.every(([x, y]) => Math.abs(x) <= K.L / 2 - 0.3 && Math.abs(y) <= K.H / 2 - 0.3), d.nom); assert(d.longueur > 13 && d.longueur < 25, `${d.nom} : ${d.longueur}`);
  for (const t of d.traits) for (let k = 1; k < t.length; k++) assert(Math.hypot(t[k][0] - t[k - 1][0], t[k][1] - t[k - 1][1]) < 0.12, d.nom);
  const parfait = new Copie(i); for (const [x, y] of d.points) parfait.goutte(x, y); assert(parfait.score > 97, `${d.nom} parfait : ${parfait.score}`);
  const moitie = new Copie(i); d.points.slice(0, d.points.length >> 1).forEach(([x, y]) => moitie.goutte(x, y)); assert(moitie.score > 42 && moitie.score < 76, `${d.nom} à moitié : ${moitie.score}`);
  const partout = new Copie(i); for (let x = -2.6; x < 2.6; x += 0.05) for (let y = -2.1; y < 2.1; y += 0.05) { partout.goutte(x, y); partout.coule(x, y, 0.05 / K.VIT); } assert(partout.score < 5, `${d.nom} partout : ${partout.score}`);
  const zigzag = new Copie(i), bout = vessie(i) * K.VIT; let fait = 0; for (let r = 0; fait < bout; r++) for (let x = -2.4; x < 2.4 && fait < bout; x += 0.06, fait += 0.06) { const X = r % 2 ? -x : x, Y = -1.9 + r * 3.8 / 7; zigzag.goutte(X, Y); zigzag.coule(X, Y, 0.06 / K.VIT); } assert(zigzag.score < 15, `${d.nom} zigzag : ${zigzag.score}`); // toute la vessie en balayage
  console.log(`${d.nom.padEnd(16)} longueur ${d.longueur.toFixed(1)}, vessie ${vessie(i).toFixed(1)} s ; moitié ${moitie.score.toFixed(0)} %, zigzag ${zigzag.score.toFixed(0)} %, partout ${partout.score.toFixed(0)} %`);
}
{ // on vise sans rien gâcher, puis le jet coule tant qu'on maintient et que la vessie n'est pas vide
  const w = make(2, false, 1, { dessin: 0 }), a = w.players[0]; w.input(1, 1, 0, false); for (let i = 0; i < 15; i++) w.step(DT); assert(a.ax > 0.5 && a.vessie === w.max && !a.trace.length); w.input(1, 0, -1, true); for (let i = 0; i < 15; i++) w.step(DT);
  assert(a.ay > 0.4 && a.vessie < w.max && a.trace.length > 5 && a.trace[0][2] === 1); const n = a.trace.length; w.input(1, 0, 1, false); for (let i = 0; i < 8; i++) w.step(DT); assert.equal(a.trace.length, n); w.input(1, 0, 1, true); w.step(DT); assert.equal(a.trace.at(-1)[2], 1, 'nouveau trait');
  w.input(1, 1, 0, true); while (w.phase === DESSIN) { w.step(DT); assert(Math.abs(a.sx) <= K.L / 2 && a.vessie >= 0); } assert.equal(a.vessie, 0); assert(w.t >= K.TEMPS); const m = a.trace.length; w.input(1, -1, 0, true); w.step(DT); assert.equal(a.trace.length, m, 'dessin fini');
}
{ // sur la ligne le pourcentage ne baisse pas, à côté il descend tout de suite, même sans bouger
  const c = new Copie(0); for (const [x, y] of c.P) { c.goutte(x, y); c.coule(x, y, 0.05); } const plein = c.score; assert(plein > 97); let avant = plein; for (let i = 0; i < 30; i++) { c.coule(-2.4, 1.9, DT); assert(c.score < avant); avant = c.score; } assert(Math.abs(plein - avant - K.PERTE) < 0.1);
}
for (const [i, d] of DESSINS.entries()) { // un joueur au clavier (huit directions, visée pas parfaite) a le temps de finir chaque dessin
  const w = make(2, false, 1, { dessin: i }), a = w.players[0]; let it = 0, ik = 0; while (w.phase === DESSIN && it < d.traits.length) {
    const t = d.traits[it]; if (ik === 0) { if (Math.hypot(t[0][0] - a.sx, t[0][1] - a.sy) < 0.1) ik = 1; } else { while (ik < t.length && Math.hypot(t[ik][0] - a.sx, t[ik][1] - a.sy) < 0.16) ik++; if (ik >= t.length) { it++; ik = 0; w.input(1, 0, 0, false); w.step(DT); continue; } }
    const dx = t[ik][0] - a.sx, dy = t[ik][1] - a.sy, q = (e) => (Math.abs(e) > 0.05 ? Math.sign(e) : 0); w.input(1, q(dx), -q(dy), ik > 0); w.step(DT);
  } console.log(`clavier, ${d.nom.padEnd(16)} fini en ${w.t.toFixed(0)} s, vessie restante ${a.vessie.toFixed(0)} s, ${a.copie.score.toFixed(0)} %`); assert.equal(it, d.traits.length, d.nom); assert(w.t < K.TEMPS * 0.85 && a.copie.score > 75, d.nom);
}
{ const w = make(3, true, 1, { entrainement: true }); while (!w.over) { w.step(DT); assert.equal(w.phase, DESSIN); } assert(w.t < K.TEMPS + 1); }
{ const w = make(4, false); while (!w.over) w.step(DT); const r = w.results(); assert.equal(r.filter((q) => q.place === 1).length, 1); assert(r.every((q) => q.score === 0)); } // personne n'a rien fait
{ // un client arrivé en cours de route retrouve toute la trace
  const w = make(8), vu = new Map(), lire = () => { const x = JSON.parse(JSON.stringify(w.snap())).x, [pid, a, l] = x.r, t = vu.get(pid) ?? vu.set(pid, []).get(pid); for (let i = 0; i < l.length; i += 3) t[a + i / 3] = l.slice(i, i + 3); return JSON.stringify(x).length; };
  let gros = 0; while (w.phase !== VICTOIRE) { w.step(DT); if (w.phase === MUSEE) gros = Math.max(gros, lire()); } for (const p of w.players) assert.deepEqual(vu.get(p.pid), p.trace); console.log(`message le plus gros : ${gros} caractères`);
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let moy = 0, haut = 0, dure = 0;
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level), phases = []; while (!w.over) { w.step(DT); if (phases.at(-1) !== w.phase) phases.push(w.phase); } assert.deepEqual(phases, [DESSIN, MUSEE, VICTOIRE]); assert(w.t < K.TEMPS + dureeMusee(n) + K.FIN + 1);
    const r = w.results(), un = r.filter((q) => q.place === 1); assert.equal(un.length, 1); assert.equal(un[0].pid, w.ordre.at(-1)[0]); for (const [, s] of w.ordre) assert(s >= 0 && s <= 100); for (let i = 1; i < n; i++) assert(w.ordre[i][1] >= w.ordre[i - 1][1]);
    moy += w.ordre.reduce((s, o) => s + o[1], 0) / n; haut += w.ordre.at(-1)[1]; dure += w.t;
  }
  console.log(`x${n} niveau ${level} : ${(moy / N).toFixed(0)} % en moyenne, ${(haut / N).toFixed(0)} % pour le premier, ${(dure / N).toFixed(0)} s en tout`);
}
console.log('pipi : tout est bon');

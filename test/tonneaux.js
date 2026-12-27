// Le fût du hasard : mélange, règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { FUT as F, melange, poses, placeDe, xPlace } from '../shared/tonneaux.js';

const DT = 1 / 30, N = +process.argv[2] || 400, OBJETS = ['double', 'rate', 'vortex', 'malin', 'ressort', 'triple'], make = (auto = false, level = 1) => new Mini('tonneaux', [{ pid: 1, auto }], level, { items: OBJETS });
const va = (w, f = () => {}) => { let n = 0; while (!w.over) { f(w, w.players[0]); w.step(DT); assert(++n < 3000, 'la manche finit toujours'); } return w; };
{ // le mélange : même graine, même mélange ; aucun tonneau perdu ; ils ne se traversent jamais ; on finit où il faut
  const genres = {}, places = Array.from({ length: 6 }, () => Array(6).fill(0)); let long = 0, proche = 9, duree = [99, 0];
  for (let g = 0; g < 600; g++) {
    const m = melange(g); assert.deepEqual(m, melange(g)); assert.equal(m.coups.length, F.COUPS); duree = [Math.min(duree[0], m.fin), Math.max(duree[1], m.fin)]; long += m.fin;
    for (const c of m.coups) { genres[c.genre] = (genres[c.genre] || 0) + 1; assert.deepEqual([...c.ordre].sort(), [0, 1, 2, 3, 4, 5]); assert.equal(new Set(c.l.map((q) => q[2])).size, c.l.length); }
    assert.deepEqual([...m.ordre].sort(), [0, 1, 2, 3, 4, 5]); m.ordre.forEach((b, p) => { places[b][p]++; });
    let avant = null; for (let t = 0; t < m.fin + 0.1; t += 1 / 120) {
      const P = poses(m, t).map((q) => [...q]); for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) { const e = Math.hypot(P[a][0] - P[b][0], P[a][2] - P[b][2]); if (Math.abs(P[a][1] - P[b][1]) < 1.3) proche = Math.min(proche, e); }
      if (avant) P.forEach((q, i) => assert(Math.hypot(q[0] - avant[i][0], q[1] - avant[i][1], q[2] - avant[i][2]) < 0.8, 'pas de téléportation')); avant = P;
    }
    const f = poses(m, m.fin); m.ordre.forEach((b, p) => assert(Math.abs(f[b][0] - xPlace(p)) < 1e-9 && f[b][1] === 0 && f[b][2] === 0));
  }
  console.log('coups :', genres, `; mélange fini à ${(long / 600).toFixed(1)} s (${duree.map((d) => d.toFixed(1)).join(' à ')}) ; plus petit écart entre deux tonneaux : ${proche.toFixed(2)}`);
  assert(proche > 1.0, 'les tonneaux ne se traversent pas'); for (const l of places) for (const n of l) assert(n > 600 / 6 * 0.4, `chaque tonneau peut finir partout : ${places}`);
}
{ // trop tôt : rien ; ensuite, on reçoit ce qu'il y a sous le tonneau choisi, à chaque place
  const w = make(); w.input(1, 0, 0, true); w.step(DT); assert.equal(w.fin, -1); assert.equal(w.fx[0][0], 'toc');
  for (let i = 0; i < 6; i++) { const q = va(make(), (w, p) => { const d = xPlace(i) - p.x; w.input(1, Math.abs(d) < 0.2 ? 0 : Math.sign(d), 0, w.t > w.plan.fin + 0.3 && Math.abs(d) < 0.3 && w.fin < 0); }); assert.equal(q.place, i); assert.equal(q.item, OBJETS[q.plan.ordre[i]]); }
}
{ const w = va(make()); assert(w.item && w.place === placeDe(0), 'sans rien faire : le tonneau devant lui, à la fin du temps'); }
for (const level of [0, 1, 2]) { let rate = 0, t = 0; for (let i = 0; i < N; i++) { const w = va(make(true, level)); if (w.item === 'rate') rate++; t += w.t; assert(OBJETS.includes(w.item)); } console.log(`bots niveau ${level} : doigt d'honneur ${Math.round(rate / N * 100)} %, manche de ${(t / N).toFixed(1)} s`); }
console.log('tonneaux : tout est bon');

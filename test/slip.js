// Ça va partir en slip : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { CIBLES, DRAP, OR, PANIER, SLIP as K, portee, tension } from '../shared/slip.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = false, level = 1) => new Mini('slip', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), jusque = (w, s) => { let n = 0; while (w.etape !== s) { w.step(DT); assert(++n < 900); } };
{ // la tension calculée donne bien la distance voulue
  for (const d of [10, 18, 28]) assert(Math.abs(portee(tension(d, 1), 1) - d) < 0.05);
}
{ // un tir bien dosé tombe dans la cible, et rapporte ses points
  const w = make(2), [a, b] = w.players, c = { k: OR, x: a.x, x0: a.x, z: -15, dedans: 0, phase: 0 }; w.cibles = [c]; const k = tension(a.z - c.z, CIBLES[OR].haut);
  w.input(1, 0, 0, true); while (a.tend < k) w.step(1 / 120); w.input(1, 0, 0, false); w.step(DT); assert(a.pret); jusque(w, 2); assert.equal(a.gain, 5); assert.equal(a.score, 5); assert.equal(b.score, 0);
}
{ // l'élastique tendu trop longtemps craque : pas de vol
  const w = make(2), [a] = w.players; w.input(1, 0, 0, true); for (let t = 0; t < K.TEND + K.CRAQUE + 0.2; t += DT) w.step(DT); assert.equal(a.etat, 3); jusque(w, 2); assert.equal(a.gain, 0); jusque(w, 0); assert.equal(a.etat, 0, 'il rejoue à la manche suivante');
}
{ // un nouvel appui recommence de zéro ; quand tout le monde est prêt, on part sans attendre
  const w = make(2), [a, b] = w.players; for (const pid of [1, 2]) w.input(pid, 0, 0, true); for (let i = 0; i < 20; i++) w.step(DT); for (const pid of [1, 2]) w.input(pid, 0, 0, false); w.step(DT); assert(a.pret && b.pret); w.input(1, 0, 0, true); w.step(DT); assert(!a.pret && a.tend < 0.1);
  for (let i = 0; i < 10; i++) w.step(DT); w.input(1, 0, 0, false); jusque(w, 1); assert(w.t < 3);
}
{ // le drap s'attrape en le traversant ; le parachute ne sert qu'une fois
  const w = make(2), [a] = w.players; w.cibles = [{ k: DRAP, x: a.x, x0: a.x, z: 0, dedans: 0, phase: 0 }]; jusque(w, 1); for (let i = 0; i < 8; i++) w.step(DT); Object.assign(a, { y: 1.5, z: 0.4, vy: 0, vz: -9 }); for (let i = 0; i < 12; i++) w.step(DT); assert.equal(a.gain, 2);
  const v = make(2), [c] = v.players; v.cibles = []; jusque(v, 1); Object.assign(c, { y: 8, vy: 0 }); const appui = () => { v.input(1, 0, 0, true); v.input(1, 0, 0, false); v.step(DT); }; appui(); assert(c.toile > 0); appui(); assert(c.toile <= 0); appui(); assert(c.toile <= 0);
}
{ // collision : un seul point, au plus rapide
  const w = make(2), [a, b] = w.players; w.cibles = [{ k: PANIER, x: 9, x0: 9, z: -20, dedans: 0, phase: 0 }]; jusque(w, 1); for (let i = 0; i < 10; i++) w.step(DT); Object.assign(a, { x: 0, y: 6, z: 0, vx: 8, vy: 0, vz: 0 }); Object.assign(b, { x: 1.4, y: 6, z: 0, vx: -2, vy: 0, vz: 0 }); for (let i = 0; i < 6; i++) w.step(DT); assert.deepEqual([a.score, b.score], [1, 0]); assert(b.vx > 0);
}
{ // personne ne joue : la partie se termine quand même
  for (let i = 0; i < 20; i++) { const w = make(8); while (!w.over) w.step(DT); assert(w.fin >= K.FIN && w.t < w.limit); }
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0; const f = {}, parts = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const p of w.players) assert(Number.isFinite(p.x + p.y + p.z) && p.y >= 0 && Math.abs(p.x) <= K.BORD); for (const q of w.fx) { f[q[0]] = (f[q[0]] ?? 0) + 1 / N; if (q[0] === 'cible') parts[q[4]] = (parts[q[4]] ?? 0) + 1 / N; } octets = Math.max(octets, JSON.stringify(w.snap()).length); }
    const r = w.results(); t += w.t; tops += r[0].score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, meilleur ${(tops / N).toFixed(1)}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')} | ${Object.entries(parts).sort().map(([a, v]) => `${CIBLES[a].nom} ${v.toFixed(1)}`).join(', ')}`);
}

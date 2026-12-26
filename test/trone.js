// Game of Trône : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { TRONE as K, LIBRE, ASSIS, SONNE, besoin, departs } from '../shared/trone.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('trone', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); };
const pose = (p, x, z, o = {}) => Object.assign(p, { x, z, vx: 0, vz: 0, ...o }), assieds = (w, p) => { pose(p, w.tr.x + 1, w.tr.z); w.step(DT); assert.equal(p.etat, ASSIS); }, appui = (w, pid, x, z) => { w.input(pid, x, z, true); w.step(DT); w.input(pid, 0, 0, false); };
for (let n = 2; n <= 8; n++) assert(departs(n).every(([x, z]) => Math.abs(x) < K.SALLE[0] - 1 && Math.abs(z) < K.SALLE[1] - 1 && K.PILIERS.every(([a, b]) => Math.hypot(x - a, z - b) > 1.3)));
{ // assis, la jauge monte ; éjecté, on la garde
  const w = make(2), [a, b] = w.players; pose(b, -8, 5); assieds(w, a); passe(w, 3); assert(Math.abs(a.jauge - 3 / besoin(2)) < 0.02); const j = a.jauge; def(w).ejecte(w, 5, 0, 'mur'); assert.equal(a.etat, SONNE); passe(w, 0.5); assert.equal(a.jauge, j); assert.equal(w.tr.roi, null);
}
function def(w) { return w.def; }
{ // le prout pousse la toilette ; trois d'affilée : panne sèche
  const w = make(2), [a, b] = w.players; pose(b, -8, 5); assieds(w, a); appui(w, 1, 0, -1); passe(w, 0.4); assert(w.tr.z < -1.5); pose(w.tr, -3, 0); appui(w, 1, 0, 1); appui(w, 1, 0, -1); w.step(DT); assert(w.tr.sec > 0); const v = Math.hypot(w.tr.vx, w.tr.vz); appui(w, 1, 1, 0); assert(Math.hypot(w.tr.vx, w.tr.vz) <= v); passe(w, K.SEC + 0.1); assert(w.tr.sec === 0 && w.tr.gaz >= 1);
}
{ // un mur pris à pleine vitesse éjecte
  const w = make(2), [a, b] = w.players; pose(b, -8, 5); pose(w.tr, 8, 3); assieds(w, a); appui(w, 1, 1, 0); passe(w, 0.4); assert.equal(a.etat, SONNE);
}
{ // la ventouse colle et arrache le roi ; à deux, c'est deux fois plus vite
  const duree = (l) => { const w = make(3), [a, b, c] = w.players; pose(b, -8, 5); pose(c, 8, 5); assieds(w, a); [b, c].forEach((p, i) => pose(p, i ? 3 : -3, 0.5, { ang: 0 })); for (const pid of l) { const p = w.players[pid - 1]; p.ang = Math.atan2(-p.x, -p.z); w.input(pid, 0, 0, true); } let t = 0; while (a.etat === ASSIS) { w.step(DT); t += DT; assert(t < 6); } return t; }; const un = duree([2]), deux = duree([2, 3]); assert(un > 2.4 && un < 3.5, un); assert(deux < un * 0.65);
  const w = make(2), [a, b] = w.players; pose(b, -8, 5); assieds(w, a); pose(b, -3, 0); b.ang = Math.PI / 2; w.input(2, 0, 0, true); passe(w, 0.4); assert(b.colle); w.input(2, 0, 0, false); w.step(DT); assert(!b.colle, 'relâcher décolle');
}
{ // le premier qui remplit sa jauge gagne ; personne ne joue : la partie se termine quand même
  const w = make(2), [a, b] = w.players; pose(b, -8, 5); assieds(w, a); a.jauge = 0.99; passe(w, 0.4); assert(w.fin >= 0); assert.equal(w.results()[0].pid, 1); assert.equal(a.score, 100);
  for (let i = 0; i < 5; i++) { const v = make(8); while (!v.over) v.step(DT); assert(v.t < v.limit); }
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0, bas = 0, plein = 0, vide = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); if (!w.tr.roi && w.fin < 0) vide += DT / N; for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of [...w.players, w.tr]) assert(Number.isFinite(o.x + o.z) && Math.abs(o.x) <= K.SALLE[0] && Math.abs(o.z) <= K.SALLE[1]); }
    const r = w.results(); t += w.t; plein += r[0].score >= 100; tops += r[0].score; bas += r.at(-1).score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, fini ${Math.round(100 * plein / N)} %, scores ${(bas / N).toFixed(0)} à ${(tops / N).toFixed(0)}, trône vide ${vide.toFixed(0)} s, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

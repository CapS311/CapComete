// La machine à pince : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PELUCHES as K, BRONZE, ARGENT, OR, BOMBE, VISE, SONNE, GOULOTTES } from '../shared/peluches.js';

const DT = 1 / 30, N = +process.argv[2] || 30, make = (n, auto = false, level = 1) => new Mini('peluches', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); };
const pose = (p, x, z) => Object.assign(p, { x, z, vx: 0, vz: 0 }), seul = (w, k, x, z) => { w.objets = [{ id: 1, k, x, z, chute: 0 }]; w.attend = []; }, appui = (w, pid) => { w.input(pid, 0, 0, true); w.step(DT); w.input(pid, 0, 0, false); }, cycle = K.DESCEND + K.SERRE + K.MONTE + 0.2;
{ // viser, attraper, rapporter ; loin de sa goulotte, on ne marque rien
  for (const [k, pts] of [[BRONZE, 1], [ARGENT, 3], [OR, 5]]) { const w = make(2), [a, b] = w.players; pose(b, b.gx, b.gz); seul(w, k, 0, 0); pose(a, 0.2, 0); appui(w, 1); passe(w, cycle); assert.equal(a.tient?.k, k); assert.equal(a.score, 0); pose(a, a.gx, a.gz); passe(w, 0.1); assert.equal(a.score, pts); assert.equal(a.tient, null); }
}
{ // trop loin : raté ; un peu loin : la peluche glisse en route
  const w = make(2), [a, b] = w.players; pose(b, b.gx, b.gz); seul(w, OR, 0, 0); pose(a, 1.3, 0); appui(w, 1); passe(w, cycle); assert.equal(a.tient, null);
  seul(w, OR, 0, 0); pose(a, K.PRISE[OR] + 0.1, 0); appui(w, 1); passe(w, K.DESCEND + 0.1); assert(a.tient); passe(w, cycle); assert.equal(a.tient, null); assert.equal(w.objets.filter((o) => o.k === OR).length, 1);
}
{ // un coup latéral fait lâcher, puis un répit protège
  const w = make(2), [a, b] = w.players; w.objets = []; pose(a, 0, 0); a.tient = { id: 5, k: OR, x: 0, z: 0, chute: 0 }; pose(b, -3, 0); w.input(2, 1, 0, false); let t = 0; while (a.tient && t < 2) { w.step(DT); t += DT; } assert.equal(a.tient, null, 'volé'); assert(w.objets.some((o) => o.id === 5)); assert(a.repit > 0);
  a.tient = { id: 6, k: OR, x: 0, z: 0, chute: 0 }; pose(a, 0, 0); pose(b, -1.7, 0); b.vx = 6; passe(w, 0.3); assert(a.tient, 'protégé');
}
{ // la bombe explose, sonne son porteur et fait lâcher les voisins
  const w = make(3), [a, b, c] = w.players; seul(w, BOMBE, 0, 0); pose(a, 0, 0); pose(c, c.gx, c.gz); pose(b, b.gx, b.gz); appui(w, 1); passe(w, cycle); assert.equal(a.tient?.k, BOMBE); pose(b, a.x + 2, a.z); b.tient = { id: 9, k: ARGENT, x: 0, z: 0, chute: 0 }; let t = 0; while (a.tient && t < 3) { w.step(DT); t += DT; } assert.equal(a.etat, SONNE); assert.equal(b.tient, null); passe(w, K.SONNE + 0.1); assert.equal(a.etat, VISE);
}
for (let n = 2; n <= 8; n++) { const w = make(n); assert.equal(new Set(w.players.map((p) => p.g)).size, n); while (!w.over) w.step(DT); assert(w.t < w.limit); for (const o of w.objets) for (const p of w.players) assert(Math.hypot(o.x - p.gx, o.z - p.gz) > K.RG, 'objet dans une goulotte'); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let tie = 0, fort = 0, octets = 0, haut = 0, bas = 0; const f = {}, places = GOULOTTES.map(() => [0, 0]); for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of [...w.players, ...w.objets]) assert(Number.isFinite(o.x + o.z) && Math.abs(o.x) <= K.FOSSE[0] + 1e-6 && Math.abs(o.z) <= K.FOSSE[1] + 1e-6); }
    const r = w.results(); haut += r[0].score / N; bas += r.at(-1).score / N; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1; for (const p of w.players) { places[p.g][0] += p.score; places[p.g][1]++; }
  }
  console.log(`x${n} niveau ${level} : scores ${bas.toFixed(0)} à ${haut.toFixed(0)}, ex æquo ${Math.round(100 * tie / N)} %, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, par goulotte ${places.filter((p) => p[1]).map((p) => (p[0] / p[1]).toFixed(1)).join(' ')}, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

// File-moi le fromage : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { FROMAGE as K, LIBRE, TREMPE, FIL, ASPIRE, SONNE, COLLE, longueur, departs } from '../shared/fromage.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1) => new Mini('fromage', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, appui = (w, pid, x = 0, z = 0) => { w.input(pid, x, z, true); w.step(DT); w.input(pid, x, z, false); };
const loin = (w, l = []) => w.players.forEach((p, i) => { if (!l.includes(p)) Object.assign(p, { x: -8 + i, z: 5.4 }); }), trempe = (w, p, x, z) => { Object.assign(p, { x, z, etat: LIBRE }); w.step(DT); assert.equal(p.etat, TREMPE); passe(w, K.TREMPE + 0.05); assert.equal(p.etat, FIL); };
for (let n = 2; n <= 8; n++) assert(departs(n).every(([x, z]) => Math.hypot(x, z) > K.RP + K.RJ + 0.5 && Math.abs(z) < K.SALLE[1] - K.RJ));
{ // tremper, tirer un peu, aspirer : on marque la longueur
  const w = make(2), [a, b] = w.players; loin(w, [a]); trempe(w, a, 2.4, 0); appui(w, 1); assert.equal(a.etat, FIL, 'trop court'); w.input(1, 1, 0, false); passe(w, 0.8); w.input(1, 0, 0, false); w.step(DT); const l = longueur(a.x, a.z, w.age); assert(l > 1.5 && l < 3.5, l); assert(a.tension > 0.2 && a.tension < 1); const t = a.tension; passe(w, 0.4); assert(a.tension < t, 'le repos détend'); appui(w, 1); assert.equal(a.etat, ASPIRE); passe(w, 0.8); assert.equal(a.etat, LIBRE); assert(Math.abs(a.score - l) < 0.4); assert.equal(b.score, 0);
}
{ // tirer sans s'arrêter : le fil casse, rien n'est marqué
  const w = make(2), [a] = w.players; loin(w, [a]); trempe(w, a, 2.4, 0); w.input(1, 1, 0, false); let t = 0; while (a.etat === FIL) { w.step(DT); assert((t += DT) < 3); } assert.equal(a.etat, SONNE); assert(t > 0.8, t); assert.equal(a.score, 0); passe(w, K.SONNE + 0.1); assert.equal(a.etat, LIBRE);
}
{ // foncer dans un fil fin le casse ; dans un fil épais, on reste collé
  for (const fin of [true, false]) { const w = make(2), [a, b] = w.players; loin(w, [a, b]); b.z = 5.4; trempe(w, a, 2.4, 0); Object.assign(a, { x: 7, z: 0, tension: fin ? 0.9 : 0 }); Object.assign(b, { x: 5, z: 1.4 }); w.input(2, 0, -1, false); if (!fin) { passe(w, 0.5); assert.equal(b.etat, COLLE); assert.equal(a.etat, FIL); } else { let vu = false; for (let i = 0; i < 12; i++) { a.tension = Math.max(a.tension, a.etat === FIL ? 0.8 : 0); w.step(DT); vu ||= a.etat === SONNE; } assert(vu); } }
}
{ // personne ne joue : la partie se termine quand même
  const w = make(8); while (!w.over) w.step(DT); assert(w.t < w.limit);
}
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let t = 0, tie = 0, fort = 0, octets = 0, tops = 0, bas = 0, record = 0; const f = {}; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.9; });
    while (!w.over) { w.step(DT); for (const q of w.fx) { const nom = q[0] === 'casse' && q[4] ? 'coupé' : q[0]; f[nom] = (f[nom] ?? 0) + 1 / N; if (q[0] === 'miam') record = Math.max(record, q[4]); } const s = w.snap(); octets = Math.max(octets, JSON.stringify(s).length); for (const o of w.players) assert(Number.isFinite(o.x + o.z) && Math.abs(o.x) <= K.SALLE[0] && Math.abs(o.z) <= K.SALLE[1]); }
    const r = w.results(); t += w.t; tops += r[0].score; bas += r.at(-1).score; tie += r.filter((x) => x.place === 1).length > 1; fort += r.find((x) => x.pid === 1).place === 1;
  }
  console.log(`x${n} niveau ${level} : ${(t / N).toFixed(0)} s, ex æquo ${Math.round(100 * tie / N)} %, scores ${(bas / N).toFixed(0)} à ${(tops / N).toFixed(0)} m, plus long fil ${record}, joueur 1 premier ${Math.round(100 * fort / N)} %, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

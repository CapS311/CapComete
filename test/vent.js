// Vent de face : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { derive, ventA } from '../game/vent.js';
import { VENT as K, T_VOL, ZONES, TETE, zone, duCorps, bouche, serviettes } from '../shared/vent.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1) => new Mini('vent', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const calme = (w, x = 0, z = 0) => { w.vents = [0, 1e6, 2e6].map((t) => ({ t, d: 1e6, a: 0, x, z, r: 0 })); return w; };
// Crache vers un point du corps de b, en compensant le vent.
function tir(w, a, b, s) {
  const [ox, oz] = bouche(a.x, a.z), [cx, cz] = duCorps(b.x, b.z, 0, s), d = derive(w, w.t); a.vise = Math.atan2(cx - ox - d[0], cz - oz - d[1]);
  w.def.crache(w, a, Math.hypot(cx - ox - d[0], cz - oz - d[1]) / K.PORTEE); for (let i = 0; i < 70 && w.gouttes.length; i++) w.step(DT);
}

for (const [x, z] of [[0, 0], [30, 0], [-20, 25], [0, -45], [40, -40]]) for (const [s, n] of [[1.45, 0], [0.55, 1], [0.88, 2], [0.2, 4]]) { // en compensant le vent, on touche ce qu'on vise
  const w = calme(make(2, false), x, z), [a, b] = w.players; tir(w, a, b, s);
  const f = w.fx.find((q) => q[0] === 'touche'); assert(f, `vent ${x},${z}, zone ${n} : rien touché`); assert.equal(f[5], n, `vent ${x},${z}`); assert.equal(a.score, ZONES[n].points);
}
{ // sans compenser, le vent emporte tout
  const w = calme(make(2, false), 0, 45), [a, b] = w.players, [ox, oz] = bouche(a.x, a.z), [cx, cz] = duCorps(b.x, b.z, 0, 1.45); a.vise = Math.atan2(cx - ox, cz - oz); w.def.crache(w, a, Math.hypot(cx - ox, cz - oz) / K.PORTEE); while (w.gouttes.length) w.step(DT); assert(a.score < 5);
}
{ // les têtes ne finissent jamais la partie : seuls les points comptent, à la fin du temps
  const w = calme(make(4, false)), [a, b, c] = w.players; b.score = 40; for (let i = 0; i < 5; i++) tir(w, a, i % 2 ? b : c, 1.45); assert.equal(a.score, 25); assert(!w.fini && !w.over); w.t = K.DUREE; while (!w.over) w.step(DT); assert.deepEqual(w.gagnants, [2]); assert(Math.abs(w.t - w.fini - K.FIN) < 0.1);
  assert.deepEqual(w.results().slice(0, 2), [{ pid: 2, place: 1, score: 40 }, { pid: 1, place: 2, score: 25 }]);
  const e = calme(make(3, false)); e.players[0].score = e.players[1].score = 7; e.t = K.DUREE; while (!e.over) e.step(DT); assert.deepEqual(e.gagnants, [1, 2]); assert.deepEqual(e.results().map((r) => r.place), [1, 1, 3]);
}
{ // retour à l'envoyeur : un point de moins, jamais sous zéro, et sa propre tête ne compte pas
  const w = calme(make(2, false)), a = w.players[0]; tir(w, a, a, 1.45); assert.equal(a.score, 0); a.score = 3; tir(w, a, a, 0.88); assert.equal(a.score, 2); assert(w.fx.some((f) => f[0] === 'soi' && f[6] === -1));
}
{ // commandes : tenir remplit la jauge, elle redescend, relâcher crache ; une pichenette ne fait rien
  const w = calme(make(2, false)), a = w.players[0], n0 = w.oid; w.input(1, 0, 0, true); w.step(DT); w.input(1, 0, 0, false); w.step(DT); assert.equal(w.oid, n0);
  w.input(1, 0, 0, true); for (let i = 0; i < 30; i++) w.step(DT); assert(Math.abs(a.charge - 1 / K.CHARGE) < 0.05); for (let i = 0; i < 25; i++) w.step(DT); assert(a.monte < 0 && a.charge < 0.95); w.input(1, 0, 0, false); w.step(DT); assert.equal(w.oid, n0 + 1); assert(a.charge < 0 && a.recharge > 0);
  w.input(1, 0, 0, true); w.step(DT); assert(a.charge < 0); for (let i = 0; i < 20; i++) w.step(DT); assert(a.charge > 0, 'un appui pendant la recharge est gardé');
  a.vise = 0; w.input(1, 1, 0, true); w.step(DT); assert(a.vise > 0 && a.vise < 0.06, 'visée fine'); for (let i = 0; i < 60; i++) w.step(DT); assert(Math.abs(a.vise - Math.PI / 2) < 1e-6);
}
{ // au bout du temps, les crachats en l'air comptent encore, puis c'est fini
  const w = calme(make(2, false)), [a, b] = w.players; w.t = K.DUREE - 0.1; tir(w, a, b, 0.88); assert.equal(a.score, 2); assert(w.t > K.DUREE); while (!w.over) w.step(DT); assert(w.t < K.DUREE + T_VOL + K.FIN + 0.2);
}
for (let k = 0; k < 40; k++) { // le vent : le suivant est connu d'avance et ne change pas d'avis, jamais de saut brutal
  const w = make(2, false); let avant = ventA(w, 0), suite = null;
  while (w.t < 60) { w.step(DT); const x = w.snap().x, v = ventA(w, w.t); assert(Math.hypot(v[0] - avant[0], v[1] - avant[1]) < 9); assert(Math.hypot(...v) < 61 && x.c > -0.01); if (suite && x.c <= suite.c) assert.deepEqual(x.n, suite.n); suite = x; avant = v; }
}
for (let n = 2; n <= 8; n++) { // personne ne se chevauche, et tout le monde a un voisin à portée
  const l = serviettes(n); assert.equal(l.length, n); for (const [i, a] of l.entries()) { const d = l.filter((_, j) => j !== i).map((b) => [Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])]); assert(d.every(([x, z]) => x > 1.9 || z > 3)); assert(Math.min(...d.map(([x, z]) => Math.hypot(x, z))) < 4.5); }
}
assert.equal(zone(0, 1.45), TETE); assert.equal(zone(1, 1), -1);
{ const w = make(8); let max = 0; while (!w.over) { w.step(DT); max = Math.max(max, JSON.stringify(w.snap()).length); } console.log(`règles vérifiées ; vol ${T_VOL} s ; message le plus long : ${max} octets`); }
for (const n of [2, 4, 6, 8]) for (const level of [0, 1, 2]) {
  let fin = 0, tirs = 0, sable = 0, soi = 0, fort = 0, pts = 0; const z = [0, 0, 0, 0, 0];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; });
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'crache') tirs++; if (f[0] === 'sable') sable++; if (f[0] === 'soi') soi++; if (f[0] === 'touche') z[f[5]]++; } w.fx = []; for (const p of w.players) assert(Number.isFinite(p.vise + p.score)); }
    fin += w.t; const r = w.results(); pts += r[0].score; if (r.find((q) => q.pid === 1).place === 1) fort++;
  }
  const f = (v) => (v / N).toFixed(1), pc = (v) => Math.round(100 * v / tirs); console.log(`x${n} niveau ${level} : fin ${f(fin)} s, tirs ${f(tirs / n)} chacun, sable ${pc(sable)} %, soi ${pc(soi)} %, têtes ${pc(z[0])} maillot ${pc(z[1])} ventre ${pc(z[2])} bras ${pc(z[3])} pieds ${pc(z[4])} %, meilleur score ${f(pts)}${level === 1 ? `, bot fort premier ${Math.round(100 * fort / N)} %` : ''}`);
}

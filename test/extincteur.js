// Extincteur Express : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { EXT as K, SECOUER, PRET, VOL, APRES, FINALE, OBJETS, rue, autour, charge, places, TRAMPOLINE, BUS } from '../shared/extincteur.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = true, level = 1, opts = {}) => new Mini('extincteur', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, opts);
const jusqua = (w, f, max = 9000) => { while (!f() && max--) w.step(DT); assert(max > 0, 'trop long'); };
// Rue vide : le vol ne dépend plus que des appuis.
const vide = (w) => { const def = w.def; w.def = Object.assign(Object.create(def), { croise() {} }); return w; };
function voler(decale, clics = 30, extra = null) {
  const w = vide(make(2, false)), p = w.players[0]; p.n = clics; w.players[1].n = 60; jusqua(w, () => w.phase === VOL); assert.equal(w.vol[0], p); let dernier = -1;
  while (w.phase === VOL) { const t = (p.vy + Math.sqrt(p.vy ** 2 + 2 * K.G * p.h)) / K.G; if (decale !== null && p.vy < 0 && p.sol < 0 && t <= decale && dernier !== p.rebonds) { dernier = p.rebonds; w.input(1, 0, 0, true); w.input(1, 0, 0, false); } extra?.(w, p); w.step(DT); } return { w, p };
}
{ // secouer : chaque appui compte, l'ordre des vols va du moins chargé au plus chargé
  const w = make(3, false); for (const [pid, n] of [[1, 20], [2, 5], [3, 40]]) for (let i = 0; i < n; i++) { w.input(pid, 0, 0, true); w.step(DT / 4); w.input(pid, 0, 0, false); w.step(DT / 4); w.t += 0.03; }
  jusqua(w, () => w.phase === PRET); assert.deepEqual(w.ordre.map((o) => o[0]).sort(), [1, 2, 3]); assert(w.ordre[0][1] <= w.ordre[2][1]); assert(charge(60) === 1 && charge(10) < charge(30));
}
const pile = voler(0.05).p.score, bon = voler(0.18).p.score, rate = voler(null).p.score, tot = voler(0.4).p.score, fort = voler(null, 60).p.score, faible = voler(0.05, 8).p.score;
console.log({ pile, bon, rate, tot, fort, faible }); assert(pile > bon && bon > rate && Math.abs(tot - rate) < 3 && fort > rate); assert(faible > fort, 'peu chargé mais bons rebonds : on se rattrape');
{ // marteler ne marche pas ; dernier souffle : une seule fois
  let k = 0; const m = voler(null, 30, (w) => { w.input(1, 0, 0, k++ % 4 < 2); }).p.score; assert(m < bon, `marteler ${m}`);
  const s = voler(null, 30, (w, p) => { if (p.T > 1) { w.input(1, 0, 0, false, true); w.input(1, 0, 0, false, false); } }); assert(s.p.score > rate && s.p.souffle === 0); assert.equal(s.w.players[0].souffle, 0);
}
for (let g = 1; g < 300; g++) for (let i = 0; i < 9; i++) { const l = rue(g * 7919, i); assert.equal(new Set(l.map((o) => o[0])).size, l.length); for (const o of l) assert(OBJETS[o[1]] && Math.abs(o[2]) < 13); }
for (let n = 2; n <= 8; n++) { const l = places(n); assert.equal(l.length, n); for (const [i, a] of l.entries()) for (const b of l.slice(i + 1)) assert(Math.hypot(a[0] - b[0], a[1] - b[1]) > 1.8); }
{ // entraînement : tous volent ensemble, groupés, et la manche se termine
  const w = make(4, true, 1, { entrainement: true }); let vu = 0; while (!w.over) { w.step(DT); if (w.phase === VOL) vu = Math.max(vu, w.vol.length); assert(w.t < 40); } assert.equal(vu, 4);
}
{ const w = make(8); let max = 0; while (!w.over) { w.step(DT); max = Math.max(max, JSON.stringify(w.snap()).length); } console.log('message le plus long', max); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let vols = 0, temps = 0, dist = 0, max = 0, total = 0, chocs = 0, bonus = 0, reb = [0, 0, 0], lead = 0; for (let k = 0; k < N; k++) {
    const w = make(n, true, level); while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'choc') chocs++; if (f[0] === 'bonus') bonus++; if (f[0] === 'rebond') reb[f[4]]++; if (f[0] === 'arret') { vols++; temps += w.vol[0].T; dist += f[4]; max = Math.max(max, f[4]); assert(w.vol[0].T < K.MAXI + 2); } } w.fx = []; }
    total += w.t; const r = w.results(); assert.equal(r[0].place, 1); if (r[0].pid === w.ordre.at(-1)[0]) lead++;
  }
  const s = reb.reduce((a, b) => a + b); console.log(`x${n} niveau ${level} : partie ${(total / N).toFixed(0)} s, vol ${(temps / vols).toFixed(1)} s, ${(dist / vols).toFixed(0)} m (max ${max}), chocs ${(chocs / vols).toFixed(1)}, bonus ${(bonus / vols).toFixed(1)}, ratés/bons/parfaits ${reb.map((v) => Math.round(100 * v / s)).join('/')} %, le plus chargé gagne ${Math.round(100 * lead / N)} %`);
}

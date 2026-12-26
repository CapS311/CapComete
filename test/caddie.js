// Caddie qui rit : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { CADDIE as C, PLOT, MAMIE, FLAQUE, DOS, piste, mamie, rayonDe, xRayon, sol } from '../shared/caddie.js';

const DT = 1 / 30, N = +process.argv[2] || 200, OBJETS = ['double', 'rate', 'vortex', 'malin', 'ressort', 'triple'], make = (auto = false, level = 1) => new Mini('caddie', [{ pid: 1, auto }], level, { items: OBJETS });
const vide = () => { const w = make(); w.piste = []; return w; }, va = (w, f = () => {}) => { let n = 0; while (!w.over) { f(w, w.players[0]); w.step(DT); assert(++n < 3000, 'la manche finit toujours'); } return w; };
{ // la piste : même graine, même piste ; toujours un passage dans un barrage ; rien devant les rayons
  for (let g = 0; g < 400; g++) {
    const l = piste(g); assert.deepEqual(l, piste(g)); assert(l.length > 12); assert(l.every((o) => o.d > 14 && o.d < C.L - 6 && Math.abs(o.x) <= C.BORD + 0.01 || o.k === FLAQUE));
    for (const o of l.filter((q) => q.k === PLOT)) { const xs = l.filter((q) => q.k === PLOT && Math.abs(q.d - o.d) < 1).map((q) => q.x).sort((a, b) => a - b), trous = [-C.BORD - 1.5, ...xs, C.BORD + 1.5].map((x, i, t) => (i ? x - t[i - 1] : 0)); assert(Math.max(...trous) > 2.4, 'passage'); }
    for (const o of l.filter((q) => q.k === MAMIE)) for (let t = 0; t < 30; t += 0.7) { const [x] = mamie(o, t); assert(x >= o.a - 1e-6 && x <= o.b + 1e-6); }
  }
  for (let i = 0; i < 6; i++) assert.equal(rayonDe(xRayon(i) + 1.1), i); assert(sol(0) === 0 && sol(60) < -6 && Math.abs(sol(C.L) - sol(C.L + 10)) < 1e-9);
}
{ // la roue tire d'un seul côté ; tenir l'autre direction compense ; le coup de pied la redresse, puis se recharge
  for (const cote of [-1, 1]) { const w = vide(); w.cote = cote; for (let i = 0; i < 45; i++) w.step(DT); assert(w.players[0].x * cote > 1, 'elle tire'); }
  const w = vide(); w.cote = 1; w.step(DT); w.input(1, 0, 0, true); w.step(DT); w.input(1, 0, 0, false); assert.equal(caddieForce(w), 0); for (let i = 0; i < 40; i++) w.step(DT); assert(caddieForce(w) > 0); const c = w.players[0].coup; w.input(1, 0, 0, true); w.step(DT); assert.equal(w.players[0].coup, c, 'pas encore rechargé');
}
function caddieForce(w) { return w.def.force(w, w.players[0]); }
{ // on arrive dans le rayon visé, et l'objet est celui du rayon
  OBJETS.forEach((it, i) => { const w = va(vide(), (q, p) => q.input(1, Math.max(-1, Math.min(1, (xRayon(i) - p.x) * 1.5 - q.def.force(q, p) / C.VLAT)), 0, false)); assert.equal(w.got, i); assert.equal(w.item, it); });
}
{ // chaque obstacle fait ce qu'il doit, une seule fois, et on ne reste jamais bloqué
  const essai = (k) => { const w = vide(); w.cote = 1; w.def = { ...w.def, force: () => 0 }; w.piste = [{ k, d: 20, x: 0, a: -0.01, b: 0.01, v: 0.001, p: 0 }]; const l = []; while (w.players[0].d < 24) { w.step(DT); l.push(...w.fx.map((f) => f[0])); w.fx = []; } return [w, l]; };
  let [w, l] = essai(PLOT); assert.deepEqual(l, ['plot']); [w, l] = essai(MAMIE); assert.deepEqual(l, ['mamie']); assert(w.players[0].v < 9); [w, l] = essai(FLAQUE); assert.deepEqual(l, ['flaque']); [w, l] = essai(DOS); assert.equal(l[0], 'dos'); assert(w.touches.length === 1);
  const e = vide(); va(e, (q) => q.input(1, 1, 0, false)); assert.equal(e.got, 5);
}
for (const level of [0, 1, 2]) { let ok = 0, rate = 0, t = 0, chocs = 0; for (let i = 0; i < N; i++) { const w = make(true, level); va(w, (q) => { chocs += q.fx.filter((f) => ['plot', 'mamie', 'flaque', 'bord'].includes(f[0])).length; q.fx = []; }); if (w.got === w.players[0].but) ok++; if (w.item === 'rate') rate++; t += w.t - C.FIN; assert(OBJETS.includes(w.item)); } console.log(`bots niveau ${level} : rayon voulu ${Math.round(ok / N * 100)} %, Petit Tonnerre ${Math.round(rate / N * 100)} %, ${(t / N).toFixed(1)} s de descente, ${(chocs / N).toFixed(1)} chocs`); }
{ let ok = 0; for (let i = 0; i < N; i++) if (va(make()).item !== 'rate') ok++; console.log(`sans toucher aux commandes : un objet ${Math.round(ok / N * 100)} % du temps`); }
console.log('caddie : tout est bon');

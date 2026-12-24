// Phare fou : règles, puis difficulté mesurée avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PHARE as P, allure } from '../shared/arenes.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1) => new Mini('rayon', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
// Rayon seul, sens fixe, joueur à l'angle voulu.
const pret = (haut, om) => { const w = make(2, false), [a, b] = w.players; w.t = 5; w.tour = 1e9; w.sens = Math.sign(om); w.om = om; w.a = 0; w.bras = [{ o: 0, haut, k: 1 }]; Object.assign(a, { x: Math.sin(0.5) * 7, z: Math.cos(0.5) * 7 }); Object.assign(b, { x: 0, z: -7 }); return w; };
for (const sens of [1, -1]) {
  for (const [haut, saute, vit] of [[false, false, false], [false, true, true], [true, false, true], [true, true, false]]) {
    const w = pret(haut, sens), a = w.players[0]; if (sens < 0) a.x *= -1; let t = 0; while (t < 1) { w.input(1, 0, 0, saute && t > 0.1); w.step(DT); t += DT; } assert.equal(a.alive, vit, `haut ${haut}, saut ${saute}, sens ${sens}`);
  }
}
{ // très vite, un rayon ne traverse personne
  for (let k = 0; k < 40; k++) { const w = pret(false, 3), a = w.players[0]; w.t = 44; w.a = -k * 0.013; w.def.tick(w, 0); for (let i = 0; i < 20 && a.alive; i++) { w.t = 44; w.step(DT); } assert(!a.alive, 'balayage'); }
}
{ // zone de jeu, vitesse qui monte, changements de sens, rayons ajoutés
  const w = make(2, false), a = w.players[0]; w.out = () => {}; let flips = 0, sens = 0, max = 0, mid = 0; const ecarts = []; let last = 0;
  while (!w.over) { w.input(1, 0, -1, false); w.step(DT); const r = Math.hypot(a.x, a.z); assert(r > P.R0 - 0.01 && r < P.R1 + 0.01); const s = Math.sign(w.om); if (sens && s && s !== sens) { flips++; ecarts.push(w.t - last); last = w.t; } if (s) sens = s; max = Math.max(max, Math.abs(w.om)); if (w.t < 15) mid = Math.max(mid, Math.abs(w.om)); assert.equal(w.bras.length, w.t > P.ENTREE_TROIS ? 4 : w.t > P.ENTREE_HAUT ? 3 : 2); }
  assert(flips >= 6, `changements ${flips}`); assert(max > mid * 1.7); for (let t = 1; t < 45; t++) assert(allure(t) > allure(t - 1)); console.log(`vitesse ${allure(0).toFixed(1)} au début, ${allure(15).toFixed(1)} à 15 s, ${allure(30).toFixed(1)} à 30 s, ${allure(45).toFixed(1)} à la fin ; ${flips} changements de sens`);
}
{ // coup de poing : court, puis protection
  const w = make(2, false), [a, b] = w.players, K = P.COUP; w.t = 5; w.tour = 1e9; w.bras = []; w.tick = 0; Object.assign(a, { x: 0, z: 6, ang: Math.PI / 2 }); Object.assign(b, { x: 1.3, z: 6 }); w.input(1, 0, 0, false, true); w.step(DT); assert(b.stun > K.KO - 0.05); let t = 0; while (b.stun > 0) { w.input(2, 1, 0, true); w.step(DT); t += DT; assert(b.y <= 0.01); } assert(Math.abs(t - K.KO) < 0.08); assert(b.repit > 1);
}
{ // saut : immédiat, court, et un appui un peu trop tôt repart à l'atterrissage
  const w = make(2, false), a = w.players[0]; w.t = 5; w.tour = 1e9; w.bras = []; w.input(1, 0, 0, true); w.step(DT); assert(a.y > 0.15, 'saut immédiat'); w.input(1, 0, 0, false); let t = DT, haut = 0, appui = 0, sauts = 1, sol = 0;
  while (t < 1) { if (a.vy < 0 && a.y < 0.5 && !appui) { appui = 1; w.input(1, 0, 0, true); } const g = a.grounded, v = a.vy; w.step(DT); t += DT; haut = Math.max(haut, a.y); if (a.vy > v + 5) { sauts++; sol ||= t; } }
  assert(haut > 0.9 && haut < 1.2); assert.equal(sauts, 2); assert(sol < 0.62, `retour au sol ${sol}`);
}
console.log('règles vérifiées');
for (const n of [2, 4, 8]) for (const level of n === 8 ? [0, 1, 2] : [1]) {
  let end = 0, first = 0, left = 0, haut = 0, morts = 0, strong = 0, ko = 0; const tranche = [0, 0, 0];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; }); let f1 = 0;
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'rayon') { morts++; if (!f1) f1 = w.t; haut += f[4]; tranche[Math.min(2, Math.floor(w.t / 15))]++; } if (f[0] === 'coup' && f[4]) ko++; } w.fx = []; for (const p of w.players) assert(Number.isFinite(p.x + p.y + p.z)); }
    end += w.t; first += f1 || 45; left += w.players.filter((p) => p.alive).length; if (w.results().find((r) => r.pid === 1).place === 1) strong++;
  }
  const f = (v) => (v / N).toFixed(1); console.log(`x${n} niveau ${level} : fin ${f(end)} s, premier éliminé ${f(first)} s, debout à la fin ${f(left)}, éliminés par tranche de 15 s ${tranche.map(f).join(' / ')}, par rayon haut ${f(haut)}, coups réussis ${f(ko)}, bot fort premier ${Math.round(100 * strong / N)} %`);
}

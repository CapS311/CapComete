// Saut de page : règles, puis difficulté mesurée avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { PAGE as P, SORTES as S, demiPage, montee } from '../shared/page.js';

const DT = 1 / 30, N = +process.argv[2] || 60, make = (n, auto = true, level = 1) => new Mini('page', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level);
const plat = (w, k, x, y, l = 3) => { const b = { id: ++w.oid, k, x, y, l, vie: 1, qui: new Set(), vx: 0, sens: 1 }; w.plats.push(b); return b; };
// Page vide, écran fixe, joueurs posés à la main.
const vide = (n = 2) => { const w = make(n, false); w.plats = []; w.haut = 1e9; w.cam = -50; w.t = 0; w.players.forEach((p, i) => { p.x = -5 + i * 4; p.y = 40 + i * 9; }); return w; };
const pas = (w, s) => { for (let t = 0; t < s; t += DT) { w.t = 1.5; w.cam = Math.min(w.cam, -50); w.step(DT); } };

{ // le saut est automatique et le bouton ne fait rien
  const w = make(2, false), a = w.players[0]; w.plats.length = 1; let bonds = 0, haut = 0; for (let t = 0; t < 1.9; t += DT) { const v = a.vy; w.input(1, 0, 0, t % 0.2 < 0.1); w.step(DT); if (a.vy > v + 5) bonds++; haut = Math.max(haut, a.y); }
  assert.equal(bonds, 2); assert(haut > 3.6 && haut < 4.4, `hauteur ${haut}`);
}
{ // plus il y a de joueurs différents, plus la plateforme se dissipe vite
  const duree = (n) => { const w = vide(8), b = plat(w, S.SIMPLE, 0, 0, 12); for (let i = 0; i < n; i++) Object.assign(w.players[i], { x: -4.5 + i * 2.2, y: 0.1, vy: -1 }); w.players.slice(n).forEach((p) => { p.alive = false; }); let t = 0; while (w.plats.includes(b)) { pas(w, DT / 2); t += DT; assert(t < 5); } return t; };
  const d = [1, 2, 3, 4].map(duree); for (let i = 0; i < 4; i++) assert(Math.abs(d[i] - P.VIE[i]) < 0.15, `durée ${i + 1} : ${d[i]}`); console.log(`disparition : ${d.map((v, i) => `${i + 1} joueur${i ? 's' : ''} ${v.toFixed(1)} s`).join(', ')}`);
}
{ // un seul joueur qui rebondit deux fois compte pour un
  const w = vide(), b = plat(w, S.SIMPLE, -5, 0); Object.assign(w.players[0], { y: 0.1, vy: -1 }); pas(w, 1.4); assert.equal(b.qui.size, 1);
}
{ // trombone, papier déchiré, post-it
  let w = vide(), a = w.players[0]; plat(w, S.TROMBONE, -5, 0); Object.assign(a, { y: 0.1, vy: -1 }); pas(w, 0.06); assert(a.vy > P.SAUT + 2);
  w = vide(); a = w.players[0]; let b = plat(w, S.DECHIRE, -5, 0); Object.assign(a, { y: 0.1, vy: -1 }); pas(w, 0.25); assert(a.vy > 5 && !w.plats.includes(b));
  w = vide(); a = w.players[0]; b = plat(w, S.POSTIT, -5, 0); Object.assign(a, { y: 0.1, vy: -1 }); pas(w, 0.5); assert(b.x > -4.5);
}
{ // bords reliés
  const w = vide(), a = w.players[0], X = demiPage(2); a.x = X; w.input(1, 1, 0, false); let vu = false; for (let i = 0; i < 20; i++) { pas(w, DT / 2); if (a.x < -X + 1) vu = true; assert(Math.abs(a.x) <= X + P.BORD + 0.01); } assert(vu);
}
{ // sauter sur une tête
  const w = vide(), [a, b] = w.players; Object.assign(a, { x: 0, y: 12.5, vy: -6 }); Object.assign(b, { x: 0.2, y: 10, vy: 0 }); w.t = 1.5; let ok = false; for (let i = 0; i < 20 && !ok; i++) { pas(w, DT / 2); ok = a.vy > 10; } assert(ok && b.vy < -5 && b.stun > 0);
}
{ // sorti par le bas : éliminé, le dernier gagne
  const w = make(2, false), [a, b] = w.players; w.t = 5; b.y = 10; b.vy = 5; a.y = w.cam - P.TAILLE - 1; a.vy = -5; w.step(DT); assert(!a.alive && b.alive && w.over); assert.deepEqual(w.results().map((r) => [r.pid, r.place]), [[2, 1], [1, 2]]);
}
{ // le meneur fait monter l'écran, qui ne redescend jamais
  const w = make(2, false), a = w.players[0]; let c = w.cam; a.y = 20; a.vy = 10; for (let i = 0; i < 30; i++) { w.step(DT); assert(w.cam >= c); c = w.cam; } assert(c > 3); for (let t = 3; t < 70; t++) assert(montee(t) > montee(t - 1));
}
{ const w = make(8); let max = 0; while (!w.over) { w.step(DT); const s = JSON.stringify(w.snap()); max = Math.max(max, s.length); } console.log(`règles vérifiées ; message le plus long : ${max} octets`); }
for (const n of [2, 4, 8]) for (const level of [0, 1, 2]) {
  let end = 0, first = 0, strong = 0, tetes = 0, haut = 0, ecran = 0, fins = []; const suite = [];
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level); if (level === 1) w.players.forEach((p, i) => { p.skill = i ? 0.3 : 0.95; }); let f1 = 0;
    while (!w.over) { w.step(DT); for (const f of w.fx) { if (f[0] === 'sortie' && !f1) f1 = w.t; if (f[0] === 'tete') tetes++; } w.fx = []; for (const p of w.players) assert(Number.isFinite(p.x + p.y)); }
    end += w.t; fins.push(w.t); first += f1 || w.t; haut += w.cam; if (w.t >= 80) ecran++; if (w.results().find((r) => r.pid === 1).place === 1) strong++;
  }
  fins.sort((a, b) => a - b); const f = (v) => (v / N).toFixed(1); console.log(`x${n} niveau ${level} : fin ${f(end)} s (de ${fins[0].toFixed(0)} à ${fins.at(-1).toFixed(0)}), premier éliminé ${f(first)} s, sauts sur la tête ${f(tetes)}, hauteur ${f(haut)}, au bout du temps ${ecran}/${N}${level === 1 ? `, bot fort premier ${Math.round(100 * strong / N)} %` : ''}`);
}

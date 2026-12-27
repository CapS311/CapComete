// Livraison Express : règles, puis équilibre mesuré avec des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { LIVRAISON as K, COTE, VERT, DORE, ROUGE, sens, piston, rouleau, bord } from '../shared/livraison.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = false, level = 1, teams = null) => new Mini('livraison', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, { teams }), passe = (w, s) => { for (let t = 0; t < s - 1e-9; t += DT) w.step(DT); }, pose = (p, x, z) => Object.assign(p, { x, z: z * COTE[p.team], vx: 0, vz: 0, tapis: 0 });
// Une partie à quatre sans bots ni colis rouge : a porte et b ouvre pour l'équipe 0, c et d pour l'équipe 1.
const quatre = () => { const w = make(4, false, 1, { 1: 0, 2: 0, 3: 1, 4: 1 }), [p, q] = w.paires; for (const x of w.paires) x.pile = [VERT, VERT, VERT]; return { w, p, q, a: p.porteur, b: p.ouvreur, c: q.porteur, d: q.ouvreur }; };
for (let h = 0; h < 5; h += 0.01) { assert(piston(h) >= 0 && piston(h) <= 1); assert(rouleau(h) >= K.ROULEAU[1] - 1e-9 && rouleau(h) <= K.ROULEAU[2] + 1e-9); } assert.equal(sens(1, 0), 1); assert.equal(sens(1, 1), -1); assert.equal(sens(9, 0), -1); assert(bord(5.8) < bord(0));
for (const n of [2, 3, 4, 5, 6, 7, 8]) { const w = make(n), k = n > 4 ? 2 : 1; assert.equal(w.paires.length, 2 * k); assert.equal(w.acteurs.length, 4 * k); assert.equal(w.robots.length, 4 * k - n); for (const q of w.paires) { assert.equal(q.porteur.team, q.team); assert.equal(q.ouvreur.team, q.team); assert(!(q.porteur.robot && q.ouvreur.robot), `x${n} : pas de paire de robots`); } }
{ // une porte fermée arrête ; foncer dedans casse le colis du haut ; le bouton de l'ouvreur l'ouvre, puis elle se referme
  const { w, p, a, b } = quatre(); pose(a, -3.6, 2); a.vx = 3.6; w.input(a.pid, 1, 0, false); passe(w, 0.5); assert(a.x < K.PORTES[0]); assert.equal(p.pile.length, 2); assert(!p.parfait);
  w.input(a.pid, 0, 0, false); pose(b, ...K.BOUTONS[0]); w.input(b.pid, 0, 0, true); passe(w, 0.4); assert.equal(w.portes[0][0].o, 1); assert.equal(w.portes[1][0].o, 0); passe(w, K.OUVERTE + 0.3); assert.equal(w.portes[0][0].o, 0);
}
{ // démarrer ne fait rien tomber ; un demi-tour brusque, si ; maintenir l'action sauve la pile
  const { w, p, a } = quatre(); pose(a, 8, 2); w.input(a.pid, 1, 0, false); for (let t = 0; t < 1.2; t += DT) { a.x = 8.2; w.step(DT); } assert.equal(p.pile.length, 3, 'départ');
  // courir sans s'arrêter fait partir la pile en arrière ; reculer un instant la rattrape
  { let seul = 0, malin = 0; for (let k = 0; k < 20; k++) for (const mode of [0, 1]) { const { w, p, a } = quatre(); let r = false, t = 0; for (; t < 5 && p.pile.length === 3; t += DT) { if (p.l[0] < -0.22) r = true; if (p.l[0] > -0.12 || p.v[0] > 0.25) r = false; w.input(a.pid, mode && r ? -1 : 1, 0, false); a.x = 8.2; w.step(DT); } mode ? malin += t / 20 : seul += t / 20; } console.log({ seul, malin }); assert(seul > 1.4 && seul < 3.5 && malin > 4.5, 'reculer compense'); }
  let perdus = 0; for (let k = 0; k < 12; k++) { const { w, p, a } = quatre(); pose(a, 8, 2); for (let i = 0; i < 14 && p.pile.length === 3; i++) { w.input(a.pid, i % 2 ? 1 : -1, 0, false); for (let t = 0; t < 0.8; t += DT) { a.x = 8.2; w.step(DT); } } perdus += p.pile.length < 3; } assert(perdus > 3, `secouée, la pile perd un colis : ${perdus}`);
  const z = quatre(); pose(z.a, 8.2, 2); z.p.l = [0.4, 0]; z.w.input(z.a.pid, 0, 0, true); passe(z.w, 1); assert.equal(z.p.pile.length, 3); assert(Math.hypot(...z.p.l) < 0.15); const y = quatre(); pose(y.a, 8.2, 2); y.p.l = [0.4, 0]; passe(y.w, 2.5); assert(y.p.pile.length < 3); const x = quatre(); pose(x.a, 8.2, 2); x.p.l = [0.3, 0]; x.w.input(x.a.pid, 0, 0, false, false, [-0.6, 0]); passe(x.w, 0.2); assert(x.p.l[0] < 0.3, 'le stick droit redresse');
}
{ // un colis tombé se ramasse et se remet sur la pile ; laissé au sol, il casse
  const { w, p, a, b } = quatre(); pose(a, 8.5, 2); pose(b, 8.5, 5); w.sol.push({ id: 1, c: VERT, x: 7.5, z: 3, t: 2.5, team: 0 }); p.pile = [VERT, VERT]; pose(b, 7.3, 3); passe(w, 0.1); assert.equal(p.porte, VERT); pose(b, 8.4, 3); passe(w, 0.1); assert.equal(p.porte, -1); assert.equal(p.pile.length, 3);
  w.sol.push({ id: 2, c: VERT, x: 0.5, z: 2, t: 0.2, team: 0 }); w.fx = []; passe(w, 0.3); assert(w.fx.some((f) => f[0] === 'casse')); assert.equal(w.sol.length, 0);
  w.dore = 2; pose(b, K.PLACES[2], 0.95); passe(w, 0.1); assert.equal(w.dore, -1); assert.equal(p.porte, DORE);
}
{ // livraison parfaite, points, retour au départ avec le bonus de vitesse
  const { w, p, a } = quatre(); pose(a, K.DEPOT + 0.1, 2); p.pile = [VERT, VERT, VERT, DORE]; w.step(DT); assert.deepEqual(w.n, [6, 0]); passe(w, K.TUBE + 0.1); assert(a.x < -10); assert(p.pile.length === 3 && p.turbo > 2);
}
{ // sabotage : bourrasque puis caisse, seulement chez l'adversaire, avec un temps d'attente
  const { w, p, q, b, c } = quatre(); pose(c, 5.8, 1.6); pose(b, ...K.BOUTONS[2]); w.input(b.pid, 0, 0, true); w.step(DT); assert(w.vent[1] > 0 && w.vent[0] === 0); w.input(b.pid, 0, 0, false); w.input(b.pid, 0, 0, true); w.step(DT); assert.equal(w.caisses.length, 0); passe(w, 1.2); assert(q.pile.length < 3 && p.pile.length === 3); w.recharge[0] = 0; w.input(b.pid, 0, 0, false); w.input(b.pid, 0, 0, true); w.step(DT); assert.equal(w.caisses[0].team, 1);
}
{ // passe de pile à moins de 3 m, jamais à travers une porte fermée
  const { w, p, a, b } = quatre(); pose(a, -10, 2); pose(b, -9, 4.5); w.input(b.pid, 0, 0, false, true); w.step(DT); assert.equal(p.porteur, b); assert.equal(p.pile.length, 3); passe(w, 1.6); assert(Math.abs(b.z) <= K.COULOIR[1] + 0.01, 'le nouveau porteur revient dans son couloir'); w.input(b.pid, 0, 0, false, false);
  pose(b, -3.4, 2); pose(a, -1.7, 2); w.input(b.pid, 0, 0, false, true); w.step(DT); assert.equal(p.porteur, b);
}
{ // mi-temps : rôles et places échangés, personne ne bouge pendant l'arrêt ; égalité : premier colis livré
  const { w, p, a, b } = quatre(); w.age = K.MI - 0.01; pose(a, 5, 2); pose(b, 0, 4.7); w.step(DT); assert.equal(p.porteur, b); assert.equal(b.x, 5); assert.equal(a.x, 0); w.input(b.pid, 1, 0, false); passe(w, 1); assert.equal(b.x, 5); passe(w, 1); assert(b.x > 5);
  const z = quatre(); z.w.mi = true; z.w.age = K.DUREE - 0.01; z.w.step(DT); assert(z.w.subite && z.w.fin < 0); pose(z.c, K.DEPOT + 0.1, 2); z.w.step(DT); assert(z.w.fin >= 0); assert.deepEqual(z.w.results().filter((r) => r.place === 1).map((r) => r.pid).sort(), [3, 4]); passe(z.w, K.FIN + 0.1); assert(z.w.over);
  const y = quatre(); y.w.mi = true; y.w.age = K.DUREE + K.OR; y.w.subite = true; pose(y.a, 2.6, 1.2); y.w.step(DT); assert.deepEqual(y.w.n, [1, 0]);
}
for (const n of process.argv[3] ? [+process.argv[3]] : [2, 3, 4, 6, 8]) for (const level of [0, 1, 2]) {
  const l = [], f = {}; let un = 0, octets = 0, subites = 0, ecart = 0; for (let k = 0; k < N; k++) { const w = make(n, true, level); while (!w.over) { w.step(DT); for (const q of w.fx) f[q[0]] = (f[q[0]] ?? 0) + 1 / N; octets = Math.max(octets, JSON.stringify(w.snap()).length); for (const o of w.acteurs) assert(Number.isFinite(o.x + o.z + o.q.l[0])); } assert(w.fin >= 0); assert(w.n[0] !== w.n[1]); l.push(w.n[0] + w.n[1]); un += w.n[0] > w.n[1]; subites += w.subite; ecart += Math.abs(w.n[0] - w.n[1]) / N; }
  l.sort((a, b) => a - b); console.log(`x${n} niveau ${level} : points des deux équipes ${[0.1, 0.5, 0.9].map((q) => l[Math.floor(q * N)]).join(' / ')}, écart ${ecart.toFixed(1)}, orange gagne ${Math.round(100 * un / N)} %, morts subites ${subites}, ${octets} octets, ${Object.entries(f).map(([a, v]) => `${a} ${v.toFixed(1)}`).join(', ')}`);
}

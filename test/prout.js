// Gaz à tous les étages : règles, ordre des prouts, déroulé, puis scores des bots.
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { record, nouveauRecord, tirer } from '../game/memoire.js';
import { GAGS } from '../public/js/arenes/prout/gags.js';
import { FINALS } from '../public/js/arenes/prout/finals.js';
import { PROUT as K, REPAS, DIGESTION, PROUTS, KILLCAM, VICTOIRE, NB_GAGS, NB_FINALS, touche, force, duree, palier, taille } from '../shared/prout.js';

const DT = 1 / 30, N = +process.argv[2] || 40, make = (n, auto = true, level = 1, opts) => new Mini('prout', Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto })), level, opts);
{ // suite de touches : 0 à 3, jamais deux fois la même à la suite, identique à chaque lecture
  for (const g of [1, 12345, 999999999]) for (let i = 0; i < 400; i++) { const t = touche(g, i); assert(t >= 0 && t < 4 && Number.isInteger(t)); if (i) assert.notEqual(t, touche(g, i - 1)); }
  const vu = [0, 0, 0, 0]; for (let i = 0; i < 4000; i++) vu[touche(77, i)]++; assert(Math.min(...vu) > 800, `répartition ${vu}`);
}
{ // la bonne touche compte, une erreur bloque un court instant, rien ne compte hors du repas
  const w = make(2, false), a = w.players[0]; w.touche(1, touche(a.graine, 0)); assert.equal(a.n, 0, 'avant le départ'); w.step(DT);
  for (let i = 0; i < 5; i++) w.touche(1, touche(a.graine, a.n)); assert.equal(a.n, 5); w.touche(1, (touche(a.graine, a.n) + 1) % 4); w.touche(1, touche(a.graine, a.n)); assert.equal(a.n, 5, 'hoquet'); let t = 0; while (t < K.RATE) { w.step(DT); t += DT; } w.touche(1, touche(a.graine, a.n)); assert.equal(a.n, 6); assert.equal(a.score, 1.5);
  for (const d of [-1, 4, 1.5, NaN, null, 'x', undefined]) w.touche(1, d); assert.equal(a.n, 6); while (w.phase === REPAS) w.step(DT); w.touche(1, touche(a.graine, a.n)); assert.equal(a.n, 6, 'repas fini');
}
{ // l'entraînement ne montre que le repas
  const w = make(3, true, 1, { entrainement: true }); while (!w.over) { w.step(DT); assert.equal(w.phase, REPAS); } assert(w.t < K.MANGER + 1);
}
{ // assez d'animations, toutes différentes, et aucune répétition avant de les avoir toutes vues
  assert.deepEqual(GAGS.map((l) => l.length), NB_GAGS); assert.deepEqual(FINALS.map((l) => l.length), NB_FINALS); assert([...NB_GAGS, ...NB_FINALS].every((n) => n >= 20));
  const noms = [...GAGS, ...FINALS].flat().map((g) => g.n); assert.equal(new Set(noms).size, noms.length, 'deux animations du même nom');
  let der = -1; for (let k = 0; k < 30; k++) { const l = Array.from({ length: 22 }, () => tirer('essai', 22)); assert.equal(new Set(l).size, 22); assert.notEqual(l[0], der); der = l.at(-1); }
}
{ // taille de la kill cam et record : seul un vrai joueur peut le battre, et il faut faire mieux
  assert.deepEqual([5, 10.75, 11, 15.75, 16, 30].map((b) => taille(b, false)), [0, 0, 1, 1, 2, 2]); assert.equal(taille(3, true), 3);
  const partie = (burgers, auto = false) => { const w = make(3, auto); w.step(DT); const a = w.players[0]; while (w.phase === REPAS) { if (!auto && a.n < burgers * K.BOUCHEES) w.touche(1, touche(a.graine, a.n)); w.step(DT); } while (!w.over) w.step(DT); return w; };
  let w = partie(9); assert.equal(w.record, undefined); assert.equal(w.kill[0], 0); w = partie(12); assert.equal(w.record.burgers, 12); assert.equal(w.kill[0], 3); nouveauRecord(12, 'Test'); assert.equal(record().burgers, 12);
  w = partie(12); assert.equal(w.record, undefined, 'égaler ne suffit pas'); assert.equal(w.kill[0], 1); assert.equal(partie(13).kill[0], 3); nouveauRecord(11, 'Autre'); assert.equal(record().burgers, 12); assert.equal(partie(0, true).record, undefined);
}
for (let n = 2; n <= 8; n++) { const l = Array.from({ length: n }, (_, i) => force(i, n, 10 + i * 0.01, 10 + (n - 1) * 0.01)); assert.equal(palier(l[0]), 0, 'le dernier est ridicule'); assert.equal(palier(l.at(-1)), 5, 'le premier est monstrueux'); for (let i = 1; i < n; i++) assert(l[i] > l[i - 1] && palier(l[i]) >= palier(l[i - 1])); }
for (const n of [2, 3, 4, 8]) for (const level of [0, 1, 2]) {
  let burgers = 0, haut = 0, dure = 0;
  for (let k = 0; k < N; k++) {
    const w = make(n, true, level), phases = [], tours = []; while (!w.over) { w.step(DT); if (phases.at(-1) !== w.phase) phases.push(w.phase); if (w.phase === PROUTS && tours.at(-1) !== w.tour) tours.push(w.tour); assert(w.t < 200, 'trop long'); }
    assert.deepEqual(phases, [REPAS, DIGESTION, PROUTS, KILLCAM, VICTOIRE]); assert.deepEqual(tours, w.ordre.map((_, i) => i)); assert.equal(w.ordre.length, n);
    for (let i = 1; i < n; i++) assert(w.ordre[i][2] >= w.ordre[i - 1][2] && w.ordre[i][1] >= w.ordre[i - 1][1]);
    const r = w.results(), premier = r.filter((q) => q.place === 1); assert.equal(premier.length, 1); assert.equal(premier[0].pid, w.ordre.at(-1)[0], 'le plus gros prout gagne');
    burgers += w.players.reduce((s, p) => s + p.score, 0) / n; haut += w.ordre.at(-1)[1]; dure += w.t;
  }
  console.log(`x${n} niveau ${level} : ${(burgers / N).toFixed(1)} burgers en moyenne, ${(haut / N).toFixed(1)} pour le premier, ${(dure / N).toFixed(0)} s en tout`);
}
{ const w = make(4, false); while (!w.over) w.step(DT); assert.equal(w.ordre.length, 4); assert(w.ordre.every((o) => Number.isFinite(o[2]))); } // personne n'a mangé
assert(duree(1) < 8); console.log('prout : tout est bon');

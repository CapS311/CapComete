// Vérifie les 10 mini-jeux du premier lot, puis mesure l'équilibre entre bots.
// node test/lot1.js            : vérifications et mesures courtes
// node test/lot1.js 300        : mesures sur 300 parties par cas
// node test/lot1.js 300 ballon : un seul mini-jeu mesuré
import assert from 'node:assert/strict';
import { Mini } from '../game/minigames.js';
import { LOT1 } from '../game/lot1.js';
import { MINIS, FORMATS } from '../shared/content.js';
import { Room } from '../game/room.js';

const DT = 1 / 30, N = +process.argv[2] || 60, IDS = Object.keys(LOT1), ONLY = process.argv[3], some = (l) => l.filter((id) => !ONLY || id === ONLY);
const counts = (id) => ({ haies: [2], pince: [1] }[id] || [2, 4, 8]);
const CHESTS = ['double', 'rate', 'vortex', 'malin', 'gant', 'ressort'];
const make = (id, n, { auto = true, level = 1, ...o } = {}) => new Mini(id, Array.from({ length: n }, (_, i) => ({ pid: i + 1, auto: typeof auto === 'function' ? auto(i + 1) : auto })), level, { items: CHESTS, ...o });
const sane = (w) => { for (const p of w.players) assert(Number.isFinite(p.x + p.y + p.z + p.score) && Math.abs(p.x) < 20 && Math.abs(p.z) < 20 && p.score >= 0 || ['rameurs'].includes(w.id), `${w.id} : joueur hors du terrain`); };
const run = (w, each) => { while (!w.over) { each?.(w); w.step(DT); sane(w); JSON.stringify(w.snap()); assert(w.t <= w.limit + 0.1, `${w.id} : trop long`); } return w.results(); };
const until = (w, f, what, each) => { while (!f()) { assert(!w.over, `${w.id} : jamais atteint, ${what}`); each?.(); w.step(DT); } };
const press = (w, pid, x = 0, z = 0) => { w.input(pid, x, z, false); w.input(pid, x, z, true); };
const P = (w, pid) => w.players.find((p) => p.pid === pid);
let done = 0; const test = (name, f) => { try { f(); done++; } catch (e) { console.error(`ÉCHEC : ${name}`); throw e; } };

test('répartition du lot', () => {
  const n = {}; for (const id of IDS) { const m = MINIS[id]; assert(m?.name && m.desc && m.action, id); assert(FORMATS[m.format]); n[m.format] = (n[m.format] || 0) + 1; }
  assert.deepEqual(n, { tous: 4, seul: 2, equipes: 2, duel: 1, objet: 1 }); assert(IDS.some((id) => MINIS[id].coins));
});

for (const id of IDS) test(id, () => {
  for (const n of counts(id)) {
    for (let k = 0; k < 8; k++) {
      const r = run(make(id, n)); assert.equal(r.length, n); assert.equal(r[0].place, 1);
      if (MINIS[id].coins) for (const x of r) assert(Number.isInteger(x.score) && x.score >= 0, 'pièces entières');
    }
    // Personne ne touche à rien : la partie se termine quand même, à égalité (ou d'un camp entier).
    const idle = run(make(id, n, { auto: false }));
    if (MINIS[id].format === 'seul') assert.equal(new Set(idle.map((x) => x.place)).size, 2);
    else if (!MINIS[id].coins) assert(idle.every((x) => x.place === 1), `${id} x${n} : égalité attendue`);
    // Un joueur part en route puis revient : le bot prend le relais, les commandes repartent de zéro.
    const w = make(id, n, { auto: (pid) => pid !== 1 }); w.input(1, 1, 0, true); let step = 0;
    run(w, () => {
      step++;
      if (step === 60) { w.setAuto(1, true); assert(P(w, 1).auto && P(w, 1).ix === 0 && !P(w, 1).held); }
      if (step === 240) { w.setAuto(1, false); assert.equal(P(w, 1).ix, 0); }
    });
    // Tout le monde part.
    const all = make(id, n, { auto: false }); let s = 0; run(all, () => { if (++s === 45) for (const p of all.players) all.setAuto(p.pid, true); });
  }
});

test('classement à égalité', () => {
  for (const id of ['foudre', 'crabes', 'mouettes', 'carillon']) { const w = make(id, 4); [5, 5, 2, 1].forEach((v, i) => { w.players[i].score = v; }); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 3, 4], id); }
  for (const id of ['rameurs', 'ballon']) { const w = make(id, 4); for (const p of w.players) p.score = 2; assert(w.results().every((r) => r.place === 1), id); for (const p of w.players) p.score = p.team; assert.deepEqual(w.results().map((r) => r.place), [1, 1, 2, 2], id); }
});

// ---------- Commandes humaines ----------
test('foudre : réflexe, faux départ', () => {
  const w = make('foudre', 2, { auto: false }), [a, b] = w.players; b.score = 3; press(w, 2); w.step(DT); assert(b.foul); assert.equal(b.score, 2);
  until(w, () => w.sky === 2, 'éclair'); press(w, 1); w.step(DT); assert(a.rt !== null); w.step(DT); assert.equal(a.score, 5);
});
test('carillon : la bonne suite, puis une erreur', () => {
  const w = make('carillon', 2, { auto: false }), dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  { const q = make('carillon', 2, { auto: false }); until(q, () => q.stage === 1, 'à jouer'); for (const d of q.seq) { q.input(1, ...dirs[d], false); q.input(1, 0, 0, false); } assert.equal(P(q, 1).k, q.seq.length, 'appuis arrivés ensemble'); }
  until(w, () => w.stage === 1, 'à jouer');
  for (const d of w.seq) { w.input(1, ...dirs[d], false); w.step(DT); w.input(1, 0, 0, false); w.step(DT); }
  assert(P(w, 1).alive); assert.equal(P(w, 1).k, w.seq.length); w.input(2, ...dirs[(w.seq[0] + 1) % 4], false); w.step(DT); assert(!P(w, 2).alive);
  assert.equal(run(w)[0].pid, 1);
});
test('crabes : ramasser, sauter, se faire pincer', () => {
  const w = make('crabes', 2, { auto: false }), [a, b] = w.players; w.next = w.wave = 99; w.coins = [{ id: 900, k: 1, x: a.x, z: a.z }]; w.step(DT); assert.equal(a.score, 3);
  Object.assign(a, { x: 0, z: 0, score: 10 }); Object.assign(b, { x: 0, z: 4, score: 10 }); w.crabs = [{ id: 901, x: -2.2, z: 0, vx: 5, vz: 0 }, { id: 902, x: -2.2, z: 4, vx: 5, vz: 0 }];
  for (let i = 0; i < 24; i++) { if (i === 5) press(w, 1); w.step(DT); } assert.equal(a.score, 10, 'saut réussi'); assert.equal(b.score, 6, 'un tiers perdu');
});
test('mouettes : régler et valider', () => {
  const w = make('mouettes', 2, { auto: false }); until(w, () => w.stage === 1, 'réponse'); for (let i = 0; i < 12; i++) w.step(DT);
  while (P(w, 1).guess !== w.count) { const d = Math.sign(w.count - P(w, 1).guess); w.input(1, d, 0, false); w.step(DT); w.input(1, 0, 0, false); w.step(DT); }
  press(w, 1); w.step(DT); assert(P(w, 1).ok); assert.equal(w.snap().x.n, null, 'le total reste caché'); until(w, () => w.stage === 2, 'révélation'); assert.equal(P(w, 1).score, 10);
});
test('canonnier : tirer et toucher, les deux issues', () => {
  const w = make('canonnier', 3, { auto: false, solo: 2 }); w.load = 0; const f = w.foes[0]; w.solo.x = f.x; press(w, 2); w.step(DT); assert.equal(w.balls.length, 1); until(w, () => !f.alive, 'touché');
  for (const p of w.foes) w.out(p); w.step(DT); assert(w.over); assert.deepEqual(w.results().map((r) => [r.pid, r.place]), [[2, 1], [1, 2], [3, 2]]);
  assert.deepEqual(run(make('canonnier', 3, { auto: false, solo: 2 })).map((r) => r.place), [1, 1, 2]);
});
test('veilleur : pris en mouvement, puis arrivée', () => {
  const w = make('veilleur', 3, { auto: false, solo: 1 }), [a, b] = w.foes; w.rest = 0; a.z = b.z = 2; w.input(a.pid, 0, -1, false); press(w, 1); until(w, () => w.look === 2, 'regard'); const z = b.z; for (let i = 0; i < 8; i++) w.step(DT);
  assert(a.z > 6, 'renvoyé au départ'); assert.equal(b.z, z, 'immobile, donc épargné'); b.z = -5.7; w.step(DT); assert(w.over); assert.deepEqual(w.results().map((r) => r.place), [1, 1, 2]);
});
test('rameurs : la cadence fait avancer', () => {
  const w = make('rameurs', 4, { auto: false, teams: { 1: 0, 2: 0, 3: 1, 4: 1 } }); let last = -1;
  const r = run(w, () => { if (w.beat !== last) { last = w.beat; press(w, 1); press(w, 2); } }); assert.deepEqual(r.map((x) => x.pid).slice(0, 2).sort(), [1, 2]); assert(w.boat[0] > 11.9, 'ligne franchie'); assert(w.boat[1] < -11);
});
test('ballon : un but compte pour la bonne équipe', () => {
  const w = make('ballon', 2, { auto: false, teams: { 1: 0, 2: 1 } }); w.pause = 0; P(w, 2).z = 6; for (let g = 1; g <= 3; g++) { w.ball = { x: 9.5, z: 0, vx: 8, vz: 0 }; until(w, () => w.total[0] === g, 'but'); if (g < 3) until(w, () => w.pause <= 0, 'engagement'); }
  assert(w.over); assert.deepEqual(w.results().map((r) => [r.pid, r.place]), [[1, 1], [2, 2]]);
  const g = make('ballon', 2, { auto: false, teams: { 1: 0, 2: 1 } }); P(g, 1).z = P(g, 2).z = 6; until(g, () => g.gold, 'prolongation'); assert.equal(g.limit, 65); g.ball = { x: -9.5, z: 0, vx: -8, vz: 0 }; until(g, () => g.over || g.total[1], 'but en or'); assert(g.over); assert.equal(g.results()[0].pid, 2);
});
test('haies : sauter vaut mieux que foncer', () => {
  const w = make('haies', 2, { auto: false }), a = P(w, 1), r = run(w, () => { if (a.grounded && LOT1.haies.next(a) / a.v < 0.25) press(w, 1); }); assert.equal(r[0].pid, 1); assert(a.done); assert(!P(w, 2).done);
});
test('pince : le coffre visé, à côté, Petit Tonnerre', () => {
  CHESTS.forEach((it, i) => { const w = make('pince', 1, { auto: false }); until(w, () => w.t > 0.4 && Math.abs(LOT1.pince.spot(w, i) - w.hook) < 0.25, 'au-dessus du coffre'); press(w, 1); run(w); assert.equal(w.item, it); });
  const w = make('pince', 1, { auto: false }); until(w, () => w.t > 0.4 && Math.abs(LOT1.pince.spot(w, 2) + 1.45 - w.hook) < 0.15, 'entre deux coffres'); press(w, 1); run(w); assert.equal(w.item, null);
});

// ---------- Dans une partie ----------
{ // case Objet : l'objet gagné arrive dans le sac, sans pièces ni victoire comptée
  const r = new Room('TEST', { speed: 5000 }); r.run = async () => {}; for (let i = 0; i < 4; i++) r.addPlayer(null, '', true); r.start(); const p = r.players[1], got = new Set();
  for (let k = 0; k < 40; k++) { const c = p.coins; got.add(await r.minigame({ kind: 'objet', players: [p], items: CHESTS })); assert.equal(p.coins, c); assert.equal(p.st.mini, 0); }
  assert(got.size >= 5, [...got].join()); done++;
  // réglages : le duel ne sort qu'à deux, la pince jamais au tirage
  for (const n of [2, 4]) { const q = new Room('TEST', { speed: 5000 }); q.run = async () => {}; for (let i = 0; i < n; i++) q.addPlayer(null, '', true); q.start(); const ids = new Set(); for (let k = 0; k < 400; k++) { for (const x of q.players) x.panel = 2; ids.add(q.pickTurnMini().id); } assert(!ids.has('pince')); assert.equal(ids.has('haies'), n === 2); for (const id of IDS) if (MINIS[id].format === 'tous' || (n === 4 && ['seul', 'equipes'].includes(MINIS[id].format))) assert(ids.has(id), `${id} jamais tiré à ${n}`); q.settings.types = ['pieces']; for (let k = 0; k < 40; k++) assert(MINIS[q.pickTurnMini().id].coins); }
  done++;
  // le joueur de la case Objet s'en va pendant la consigne : la partie continue
  const o = new Room('TEST', { speed: 1 }); o.run = async () => {}; o.join('a'); o.join('b'); o.addPlayer('a', 'A'); o.addPlayer('b', 'B'); o.start(); o.speed = 1; const t = Date.now(), end = o.minigame({ kind: 'objet', players: [o.players[0]], items: CHESTS }); o.ready('b'); assert.equal(o.phase, 'intro', 'un spectateur ne valide pas à sa place'); o.setAway('a', true); await new Promise((f) => setTimeout(f, 20)); assert.equal(o.phase, 'mini'); o.speed = 5000; await end; assert(Date.now() - t < 5000); done++;
}
console.log(`${done} groupes de vérifications réussis`);

// ---------- Équilibre entre bots ----------
const pct = (n, d) => `${Math.round((100 * n) / d)} %`, avg = (l) => l.reduce((a, b) => a + b, 0) / l.length;
for (const id of some(['canonnier', 'veilleur'])) for (const level of [0, 1, 2]) console.log(`${id}, niveau ${level} : seul vainqueur ${[2, 3, 4, 5, 6, 7, 8].map((n) => { let k = 0; for (let i = 0; i < N; i++) { const w = make(id, n, { level }); run(w); if (w.def.won(w)) k++; } return `x${n} ${pct(k, N)}`; }).join(', ')}`);
for (const id of some(['rameurs', 'ballon'])) for (const [a, b] of [[1, 1], [2, 2], [4, 4], [1, 2], [2, 3], [3, 4]]) {
  let win = 0, tie = 0; const t = [], teams = Object.fromEntries(Array.from({ length: a + b }, (_, i) => [i + 1, i < a ? 0 : 1]));
  for (let i = 0; i < N; i++) { const w = make(id, a + b, { teams }), r = run(w); t.push(w.t); if (r.every((x) => x.place === 1)) tie++; else if (r[0].pid <= a) win++; }
  console.log(`${id} ${a} contre ${b} : première équipe ${pct(win, N)}, égalités ${pct(tie, N)}, durée ${avg(t).toFixed(0)} s`);
}
for (const id of some(['foudre', 'carillon', 'crabes', 'mouettes', 'haies'])) for (const n of counts(id)) {
  let tie = 0, best = 0; const t = [], top = [];
  for (let i = 0; i < N; i++) { const w = make(id, n); w.players.forEach((p, k) => { p.skill = k ? 0.2 : 0.9; }); const r = run(w); t.push(w.t); top.push(r[0].score ?? 0); if (r.filter((x) => x.place === 1).length > 1) tie++; if (r.find((x) => x.pid === 1).place === 1) best++; }
  console.log(`${id} x${n} : durée ${avg(t).toFixed(0)} s, premier ex æquo ${pct(tie, N)}, meilleur score ${avg(top).toFixed(1)}, le bot fort finit premier ${pct(best, N)}`);
}
if (!ONLY || ONLY === 'pince') { const g = [0, 1, 2].map((level) => { let k = 0; for (let i = 0; i < N * 4; i++) { const w = make('pince', 1, { level }); run(w); if (w.item && w.item !== 'rate') k++; } return pct(k, N * 4); }); console.log(`pince : objet obtenu par niveau ${g.join(', ')}`); }

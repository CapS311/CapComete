// Entraînement avant chaque mini-jeu : il tourne pendant la consigne, ne compte pas, et la manche attend que tout le monde soit prêt.
import assert from 'node:assert/strict';
import { MINI_IDS } from '../game/minigames.js';
import { Room } from '../game/room.js';
import { MINIS, BARON_MINIS } from '../shared/content.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms, what) => { const t = Date.now(); while (!f()) { if (Date.now() - t > ms) throw new Error(`délai dépassé : ${what}`); await wait(15); } };
function room(people, bots) {
  const log = [], r = new Room('TEST', { send: (c, s) => log.push([c, JSON.parse(s)]) }); r.run = async () => {};
  people.forEach((c) => { r.join(c); r.addPlayer(c, c); }); for (let i = 0; i < bots; i++) r.addPlayer(null, '', true);
  r.start(); return { r, log, seen: (t) => log.filter(([, m]) => m.t === t).length };
}

await Promise.all(MINI_IDS.map(async (id) => {
  const f = MINIS[id].format, { r, seen } = room(['a', 'b'], f === 'duel' ? 0 : 2), [a, b] = r.players, solo = f === 'objet', items = ['double', 'rate', 'vortex', 'malin', 'gant', 'ressort'];
  if (!solo) r.essai = { id, total: r.players.length };
  const coins = r.players.map((p) => p.coins).join(), kind = BARON_MINIS.includes(id) ? 'baron' : 'turn', end = r.minigame(solo ? { kind: 'objet', id, players: [a], items } : { kind });
  assert.equal(r.phase, 'intro', id); assert(r.miniMsg.practice, id); const first = r.mini, teams = JSON.stringify(r.miniMsg.teams);
  await until(() => seen('snap') > 10 && first.t > 0.5, 9000, // après l'annonce animée
    `${id} : l'entraînement tourne`);
  // Les commandes répondent, et une manche ratée recommence toute seule.
  const p = r.mini.players.find((q) => q.pid === a.pid); r.mini.input(a.pid, 1, 0, true); assert.equal(p.ix, 1, id);
  for (const q of r.mini.players) if (!q.auto) q.alive = false;
  await until(() => seen('retry') > 0, 4000, `${id} : nouvelle tentative`); assert.notEqual(r.mini, first, id);
  // Un seul joueur prêt ne suffit pas ; un spectateur ne valide pas pour les autres.
  r.ready(solo ? 'b' : 'a'); await wait(120); assert.equal(r.phase, 'intro', `${id} : on attend tout le monde`);
  assert.deepEqual(r.state().ready, solo ? [] : [a.pid]); assert.equal(r.players.map((q) => q.coins).join(), coins, `${id} : rien n'est compté`); assert(r.players.every((q) => q.st.mini === 0));
  const practice = r.mini; r.ready(solo ? 'a' : 'b', solo ? a.pid : b.pid); await until(() => r.phase === 'mini', 500, `${id} : départ`);
  assert.notEqual(r.mini, practice, `${id} : manche neuve`); assert(r.mini.t === 0 && r.miniMsg.stage === 'play'); assert.equal(JSON.stringify(r.miniMsg.teams), teams, `${id} : mêmes équipes`);
  if (r.mini.def.teams || r.mini.def.versus) assert.deepEqual(Object.fromEntries(r.mini.players.map((q) => [q.pid, q.team])), r.miniMsg.teams, id);
  if (r.mini.solo) assert.equal(r.mini.solo.pid, practice.solo.pid, id);
  const n = seen('retry'); r.speed = 5000; await end; assert.equal(seen('retry'), n); assert.equal(seen('results'), 2, id);
}));

// Deux joueurs sur le même écran valident chacun pour eux ; un départ ne bloque pas les autres.
{ const { r } = room(['a', 'b'], 0); r.phase = 'lobby'; r.addPlayer('a', 'a2'); r.phase = 'board'; for (const p of r.players) p.st ??= { mini: 0, rich: 0 }; r.players[2].coins ??= 10; r.essai = { id: 'bousculade' }; const end = r.minigame();
  r.ready('a', r.players[0].pid); r.ready('b'); assert.equal(r.phase, 'intro'); await wait(50); assert.equal(r.phase, 'intro'); r.ready('a', r.players[2].pid); await until(() => r.phase === 'mini', 500, 'écran partagé'); r.speed = 5000; await end; }
{ const { r } = room(['a', 'b'], 0); r.essai = { id: 'pluie' }; const end = r.minigame(); r.ready('a'); await wait(50); assert.equal(r.phase, 'intro'); r.setAway('b', true); await until(() => r.phase === 'mini', 500, 'joueur parti'); r.speed = 5000; await end; }
console.log(`entraînement vérifié sur ${MINI_IDS.length} mini-jeux`);

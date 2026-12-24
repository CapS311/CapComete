// Vérifie une à une les règles du guide : chaque test force une situation puis compare les pièces et les comètes.
import assert from 'node:assert/strict';
import { MAPS, buildMap } from '../shared/maps.js';
import { ITEMS, SHOPS, CHANCE_ITEMS, SPACE_ITEMS, SPACES, PLACES, MINIS } from '../shared/content.js';
import * as K from '../shared/rules.js';
import { Room, validTurns } from '../game/room.js';

let done = 0;
const test = async (name, f) => { try { await f(); done++; } catch (e) { console.error(`ÉCHEC : ${name}`); throw e; } };
// Partie figée : plateau prêt, aucun tour lancé. « says » répond aux questions, par type.
function setup({ count = 4, map = 'braise', turns = 20, turn = 1, coins = 10, says = {} } = {}) {
  const r = new Room('TEST', { speed: 1e9 }); r.run = async () => {};
  Object.assign(r.settings, { map, turns });
  for (let i = 0; i < count; i++) r.addPlayer(null, '', true);
  r.start(); r.turn = turn; r.final = K.isFinal(turn, turns); r.last = K.isLast(turn, turns);
  for (const p of r.players) p.coins = coins;
  r.asked = []; r.evs = [];
  r.ask = async (p, kind, title, options) => { r.asked.push({ kind, title, options }); const s = says[kind]; const v = typeof s === 'function' ? s(options) : s ?? r.botAnswer(p, kind, options); assert(options.some((o) => o.v === v && !o.off), `réponse impossible : ${kind} ${v}`); return v; };
  const ev = r.ev.bind(r); r.ev = (e, d) => { r.evs.push({ e, ...d }); ev(e, d); };
  r.minis = []; r.realMinigame = r.minigame; r.minigame = async (o = {}) => { r.minis.push(o); };
  return r;
}
const at = (r, type, k = 0) => r.board.nodes.filter((n) => n.type === type)[k].id;
const stop = async (r, p, type) => { p.node = at(r, type); await r.land(p); };
const before = (r, id) => r.board.nodes.find((n) => n.next.includes(id) && n.path === r.board.nodes[id].path).id;

await test('réglages', () => {
  for (const n of [10, 17, 30, 3]) assert(validTurns('plateau', n)); for (const n of [9, 31, 5, 10.5]) assert(!validTurns('plateau', n));
  assert.deepEqual([K.canExtend(5, 10, false), K.canExtend(10, 10, false), K.canExtend(5, 10, true), K.canExtend(5, 30, false)], [20, 0, 0, 0]);
  const r = setup({ turns: 10, turn: 7 }); assert(r.final);
  assert(!r.extend(21)); assert(r.extend(5)); assert.equal(r.settings.turns, 15); assert(!r.extend(5), 'une seule fois');
  assert(r.final, 'les effets restent jusqu’à la fin du tour'); assert(!K.isFinal(8, 15), 'puis s’arrêtent'); r.toLobby(); assert.equal(r.settings.turns, 10);
});
await test('prix des objets et stocks', () => {
  const prix = { cle: 3, ressort: 3, boudeur: 3, double: 5, triple: 10, malin: 12, vortex: 7, souffle: 7, catapulte: 25, grappin: 20, mystere: 40, appeau: null, gant: null, tourbillon: null, jumelle: null };
  assert.deepEqual(Object.fromEntries(Object.entries(ITEMS).map(([k, v]) => [k, v.price])), prix);
  assert.equal(SHOPS.secrete.prix.souffle, 6); assert.equal(CHANCE_ITEMS.length, 8); assert.equal(SPACE_ITEMS.length, 10);
  for (const s of Object.values(SHOPS)) { assert.notDeepEqual(s.stock[0], s.stock[1]); for (const i of s.stock.flat()) assert(ITEMS[i].price !== null); }
});
await test('plateaux complets', () => {
  for (const m of MAPS) {
    const { nodes, hasDoor } = buildMap(m.id), types = new Set(nodes.map((n) => n.type)), places = new Set(nodes.map((n) => n.place));
    for (const k of Object.keys(SPACES)) assert(types.has(k), `${m.id} : pas de case ${k}`);
    for (const k of Object.keys(PLACES)) if (k !== 'F') assert(places.has(k), `${m.id} : pas de lieu ${k}`);
    assert(SHOPS[m.shop]); if (!hasDoor) assert(!SHOPS[m.shop].stock.flat().includes('cle'));
  }
});
await test('cases bleue et rouge', async () => {
  for (const [turn, d] of [[1, 3], [15, 3], [16, 6], [20, 6]]) {
    const r = setup({ turn }), [p] = r.players;
    await stop(r, p, 'B'); assert.equal(p.coins, 10 + d); await stop(r, p, 'R'); assert.equal(p.coins, 10); assert.equal(p.st.red, 1);
    p.coins = 1; await stop(r, p, 'R'); assert.equal(p.coins, 0);
  }
});
await test('dés et objets de dé', async () => {
  for (const [item, count, lo, hi] of [[null, 1, 1, 10], ['ressort', 1, 6, 15], ['boudeur', 1, 1, 3], ['double', 2, 2, 20], ['triple', 3, 3, 30], ['malin', 1, 7, 7]]) for (let k = 0; k < 60; k++) {
    const r = setup({ coins: 0, says: { turn: item || 'roll', malin: 7 } }), [p] = r.players; if (item) p.items = [item, item];
    let steps; r.move = async (_, n) => { steps = n; }; r.land = async () => {}; await r.turnOf(p);
    const roll = r.evs.find((e) => e.e === 'roll'); assert.equal(roll.values.length, count); assert(steps >= lo && steps <= hi && steps === roll.total);
    assert.equal(p.coins, item === 'double' && roll.values[0] === roll.values[1] ? 10 : 0);
    if (item) { assert.equal(p.items.length, 1); assert.equal(p.st.used, 1); assert.equal(r.asked.filter((a) => a.kind === 'turn').length, 1, 'un seul objet par tour'); }
  }
});
await test('comète : prix, moitié prix, jumelle', async () => {
  const buy = async (p0, says) => { const r = setup({ says: { comet: says } }), [p] = r.players; Object.assign(p, p0); r.comet = 1; p.node = before(r, r.comet); await r.move(p, 1); return p; };
  let p = await buy({ coins: 20 }, 'yes'); assert.deepEqual([p.coins, p.comets], [0, 1]);
  p = await buy({ coins: 19 }, 'yes'); assert.deepEqual([p.coins, p.comets], [19, 0]);
  p = await buy({ coins: 25, half: true }, 'yes'); assert.deepEqual([p.coins, p.comets, p.half], [15, 1, false]);
  p = await buy({ coins: 45, items: ['jumelle'] }, 'two'); assert.deepEqual([p.coins, p.comets, p.items.length], [5, 2, 0]);
});
await test('banque', async () => {
  for (const [turn, fee] of [[1, 3], [16, 5]]) {
    const r = setup({ turn }), [p, q] = r.players, k = at(r, 'K', 1); r.comet = 0; p.node = before(r, k);
    await r.move(p, 2); assert.equal(p.coins, 10 - fee); assert.equal(r.bank, fee);
    q.node = before(r, k); await r.move(q, 1); assert.equal(q.coins, 10, 's’arrêter ne coûte rien'); r.final = false; await r.land(q); assert.equal(q.coins, 10 + fee); assert.equal(r.bank, 0);
  }
});
await test('boutique', async () => {
  let r = setup({ coins: 50, turn: 10, says: { shop: 'double' } }), [p] = r.players; await r.visit(p, 'S');
  assert.deepEqual([p.coins, p.items, r.asked.length, p.st.bought], [45, ['double'], 1, 1]); assert.deepEqual(r.asked[0].options.slice(0, -1).map((o) => o.v), SHOPS.forge.stock[0]);
  r.turn = 11; await r.visit(p, 'S'); assert.deepEqual(r.asked[1].options.slice(0, -1).map((o) => o.v), SHOPS.forge.stock[1]);
  p.items = ['cle', 'cle', 'cle']; await r.visit(p, 'S'); assert.equal(r.asked.length, 2, 'sac plein');
  r = setup({ coins: 50, turn: 20 }); await r.visit(r.players[0], 'S'); assert.equal(r.asked.length, 0, 'fermée au dernier tour');
});
await test('tour complet, porte et clé', async () => {
  const r = setup({ map: 'braise', says: { path: (o) => (o.find((x) => x.door && !x.off) || o.find((x) => !x.off)).v } }), [p] = r.players; r.comet = 1;
  p.node = 39; p.lap = 3; await r.move(p, 1); assert.equal(p.coins, 10); p.node = 39; p.lap = 30; await r.move(p, 1); assert.equal(p.coins, 20);
  p.node = 6; await r.move(p, 1); assert.equal(r.board.nodes[p.node].path, 'main', 'porte fermée sans clé');
  p.node = 6; p.items = ['cle']; await r.move(p, 1); assert.equal(r.board.nodes[p.node].path, 'corniche'); assert.deepEqual(p.items, []); assert.equal(p.st.used, 1);
});
await test('la Pie', async () => {
  let r = setup({ coins: 60, says: { pie: 'coins', target: 2 } }), [p, q] = r.players; await r.pie(p);
  assert(q.coins >= 45 && q.coins <= 55); assert.equal(p.coins + q.coins, 120);
  r = setup({ coins: 60, says: { pie: 'comet', target: 2 } }); [p, q] = r.players; q.comets = 1; await r.pie(p); assert.deepEqual([p.coins, p.comets, q.comets], [10, 1, 0]);
  p.coins = 49; q.comets = 1; r.asked = []; r.ask = async (_, k, t, o) => { assert(o.find((x) => x.v === 'comet').off); return 'no'; }; await r.pie(p);
});
await test('cadeau du Baron', async () => { for (let k = 0; k < 60; k++) { const r = setup({ coins: 40 }), [p] = r.players; await r.visit(p, 'W'); const n = 40 - p.coins; assert(n >= 11 && n <= 20); assert(p.items.every((i) => i === 'boudeur')); } });
await test('case Chance', async () => {
  const seen = new Set();
  for (let k = 0; k < 900; k++) {
    const r = setup({ turn: k % 3 ? 5 : 20 }), [p] = r.players; if (k % 2) { r.players.forEach((q, i) => { q.coins = 40 - i; }); p.coins = 0; }
    const c = p.coins, low = r.placeOf(p) >= 3; await r.chance(p); const s = r.evs.find((e) => e.e === 'spin'); assert(s.i >= 0 && s.labels.length > 2);
    if (p.coins > c) { assert(K.CHANCE_COINS.includes(p.coins - c)); seen.add('coins'); } else if (p.half) seen.add('half'); else { assert(!r.last, 'pas d’objet au dernier tour'); if (p.items.length === 3) { assert(low); seen.add('bag'); } else { assert(p.items[0] === 'cle' || CHANCE_ITEMS.includes(p.items[0])); seen.add(p.items[0] === 'cle' ? 'key' : 'item'); } }
  }
  assert.equal(seen.size, 5, [...seen].join());
});
await test('case Objet', async () => {
  const seen = new Set();
  for (let k = 0; k < 400; k++) { const r = setup({ map: 'emeraude' }), [p] = r.players; await stop(r, p, 'I'); seen.add(p.items[0] || 'rien'); }
  assert(!seen.has('cle'), 'pas de clé sans porte'); assert.equal(seen.size, SPACE_ITEMS.length); const r = setup({ turn: 20 }); r.final = false; await stop(r, r.players[0], 'I'); assert.equal(r.asked.length, 0);
});
await test('case VS : mise, cagnotte, case devenue bleue', async () => {
  for (let k = 0; k < 40; k++) {
    const r = setup({ coins: 10, count: 2 + (k % 7) }), [p] = r.players; await stop(r, p, 'V');
    const paid = r.players.reduce((n, q) => n + (q === p ? 13 : 10) - q.coins, 0); assert.equal(r.minis[0].kind, 'vs'); assert.equal(r.minis[0].pot, paid < 10 ? paid + 10 : paid);
    assert.equal(r.typeOf(p.node), 'B'); p.coins = 0; await r.land(p); assert.equal(p.coins, 3); assert.equal(r.minis.length, 1);
  }
});
await test('partage VS', () => {
  const pay = (places, pot = 100) => K.vsPayout(pot, Object.fromEntries(places.map((p, i) => [i + 1, p])), () => 0.999);
  assert.deepEqual(Object.values(pay([1, 2, 3, 4])), [70, 20, 10, 0]); assert.deepEqual(Object.values(pay([1, 1, 3, 4])), [45, 45, 10, 0]);
  assert.deepEqual(Object.values(pay([1, 1, 1, 4])), [33, 33, 33, 1]); assert.deepEqual(Object.values(pay([1, 2, 2, 4])), [70, 15, 15, 0]);
  assert.deepEqual(Object.values(pay([1, 2, 2, 2])), [70, 10, 10, 10]); assert.deepEqual(Object.values(pay([1, 2, 3, 3])), [70, 20, 5, 5]);
  assert.deepEqual(Object.values(pay([1, 2, 3, 4, 5, 6, 7, 8])), [70, 20, 10, 0, 0, 0, 0, 0]);
  for (let k = 0; k < 300; k++) { const pot = 10 + k, r = K.vsPayout(pot, { 1: 1, 2: 1, 3: 1, 4: 1, 5: 5, 6: 5, 7: 7, 8: 8 }); assert.equal(Object.values(r).reduce((a, b) => a + b, 0), pot); }
});
await test('Troc du destin', async () => {
  const run = async (s, a = [40, 2], b = [10, 1]) => { const r = setup(), [l, q] = r.players; [l.coins, l.comets] = a; [q.coins, q.comets] = b; await r.trade(l, s, q); return [l.coins, l.comets, q.coins, q.comets]; };
  assert.deepEqual(await run({ dir: '>', coins: 3 }), [37, 2, 13, 1]); assert.deepEqual(await run({ dir: '<', coins: 30 }), [50, 2, 0, 1]); assert.deepEqual(await run({ dir: '>', comets: 1 }), [40, 1, 10, 2]);
  assert.deepEqual(await run({ dir: '<', comets: 1 }, [1, 0], [1, 0]), [1, 0, 1, 0]); assert.deepEqual(await run({ all: ['coins', 'comets'] }), [10, 1, 40, 2]);
  assert.equal(K.SWAPS.length, 11); const r = setup(); await stop(r, r.players[0], 'X'); assert.equal(r.evs.filter((e) => e.e === 'spin').length, 3);
});
await test('Baron Tonnerre', async () => {
  const run = async (v, f = () => {}) => { const r = setup({ coins: 25 }); f(r); await r.baronEvent(r.players[0], v, 30, 'x'); return r; }, c = (r) => r.players.map((p) => p.coins);
  assert.deepEqual(c(await run('don')), [0, 25, 25, 25]); assert.deepEqual(c(await run('moitie')), [12, 25, 25, 25]); assert.deepEqual(c(await run('tous')), [15, 15, 15, 15]);
  assert.deepEqual(c(await run('revolution', (r) => { r.players[0].coins = 28; })), [25, 25, 25, 25]); assert.equal((await run('comete', (r) => { r.players[0].comets = 2; })).players[0].comets, 1);
  for (let k = 0; k < 20; k++) assert([25, 45].includes((await run('comete')).players[0].coins));
  assert.equal((await run('mini')).minis[0].kind, 'baron'); assert.deepEqual(c(await run('blague')), [25, 25, 25, 25]);
  const m = await run('melange', (r) => r.players.forEach((p, i) => { p.node = i + 3; })); assert.deepEqual(m.players.map((p) => p.node).sort(), [3, 4, 5, 6]);
  assert.equal(K.baronSize(true), 6); assert.deepEqual([K.baronSize(false, () => 0), K.baronSize(false, () => 0.9)], [7, 8]);
});
await test('objets d’action', async () => {
  let r = setup({ coins: 30, says: { target: 2, swap: 3, comet: 'yes' } }), [p, q, s] = r.players; p.node = 5; q.node = 9; s.node = 12;
  await r.useItem(p, 'tourbillon'); assert.deepEqual([p.node, s.node], [12, 5]); await r.useItem(p, 'vortex'); assert(p.node !== 12);
  const old = r.comet; await r.useItem(p, 'souffle'); assert.notEqual(r.comet, old);
  await r.useItem(p, 'catapulte'); assert.deepEqual([p.coins, p.comets], [10, 1]);
  q.items = ['triple']; await r.useItem(p, 'grappin'); assert.deepEqual([p.items, q.items], [['triple'], []]);
  await r.useItem(p, 'gant'); assert.equal(r.minis[0].kind, 'duel'); assert(r.minis[0].stake <= 10);
  for (let k = 0; k < 60; k++) { r = setup({ coins: 0 }); [p] = r.players; await r.useItem(p, 'mystere'); assert(p.comets === 1 ? p.coins === 0 : [10, 20, 30].includes(p.coins)); }
});
await test('sac de 3 objets', async () => { const r = setup({ says: { discard: 0 } }), [p] = r.players; p.items = ['cle', 'double', 'double']; await r.giveItem(p, 'gant'); assert.deepEqual(p.items, ['double', 'double', 'gant']); });
await test('duel sur la même case dans les 5 derniers tours', async () => {
  for (const [turn, n] of [[15, 0], [16, 1]]) { const r = setup({ turn }), [p, q] = r.players; r.players.forEach((x) => { x.node = 0; }); q.node = at(r, 'B', 3); p.node = q.node; await r.land(p); assert.equal(r.minis.length, n); }
});
await test('gains des mini-jeux', () => {
  const r = setup({ count: 8, coins: 8 }), res = (...places) => places.map((place, i) => ({ pid: i + 1, place, score: 9 })), pay = (kind, id, list, o) => r.payout(kind, id, list, o).map((x) => x.coins);
  assert.deepEqual(pay('turn', 'rayon', res(1, 2, 3, 4, 5, 6, 7, 8)), [10, 3, 2, 0, 0, 0, 0, 0]); assert.deepEqual(pay('turn', 'rayon', res(1, 2, 3, 4), { double: true }), [20, 6, 4, 0]);
  assert.deepEqual(pay('turn', 'peinture', res(1, 1, 2, 2)), [10, 10, 0, 0]); assert.deepEqual(pay('turn', 'chat', res(1, 2, 2, 2)), [10, 0, 0, 0]); assert.deepEqual(pay('turn', 'pluie', res(1, 2)), [9, 9]);
  assert.deepEqual(pay('duel', 'rayon', res(1, 2), { stake: 7 }), [7, -7]); assert.deepEqual(pay('duel', 'rayon', res(1, 1), { stake: 7 }), [0, 0]); assert.deepEqual(pay('baron', 'rayon', res(1, 2, 2)), [0, -8, -8]);
  assert.deepEqual([5, 10, 15, 20].map((t) => K.isDoubled(t, 20)), [true, true, true, false]);
});
await test('qui affronte qui', () => {
  const f = (s) => K.matchup(Object.fromEntries([...s].map((c, i) => [i + 1, +c])));
  assert.equal(f('0000').format, 'tous'); assert.deepEqual(f('0100'), { format: 'seul', solo: 2 }); assert.deepEqual(f('0101'), { format: 'equipes', teams: { 1: 0, 2: 1, 3: 0, 4: 1 } });
  assert.equal(f('01').format, 'tous'); assert.equal(f('00000001').format, 'tous'); assert.equal(f('00000011').format, 'seul');
  for (let k = 0; k < 50; k++) { const m = f('00000111'); assert.equal(Object.values(m.teams).filter(Boolean).length, 4); assert.equal(m.teams[8], 1); const o = Object.values(f('00111').teams).filter(Boolean).length; assert(o === 3 || o === 2); }
});
await test('types de mini-jeux', () => { const r = setup({ count: 8 }); r.settings.types = ['equipes']; for (let k = 0; k < 60; k++) { for (const p of r.players) p.panel = 0; assert.equal(MINIS[r.pickTurnMini().id].format, 'equipes'); } });
await test('moitié basse', () => { assert.deepEqual([1, 2, 3, 4].map((p) => K.inLowerHalf(p, 4)), [false, false, true, true]); assert.deepEqual([4, 5].map((p) => K.inLowerHalf(p, 8)), [false, true]); });
await test('comètes bonus', () => {
  const n = (bonus, turns) => { const r = setup({ turns }); r.settings.bonus = bonus; r.players.forEach((p, i) => { for (const k in p.st) p.st[k] = i + 1; }); return r.drawBonus(); };
  assert.equal(n('toutes', 20).length, 2); assert.equal(n('toutes', 30).length, 3); assert.equal(n('aucune', 30).length, 0); assert.deepEqual(n('classique', 10).map((b) => b.key), ['mini', 'rich', 'event']);
  for (let k = 0; k < 60; k++) for (const b of n('toutes', 30)) assert.equal(b.winners[0].pid, b.key === 'slow' ? 1 : 4); assert.equal(K.BONUS.length, 9);
});
await test('Voyante', async () => { for (let k = 0; k < 40; k++) { const r = setup({ turn: 16 }); await r.lastCall(5); const got = r.players.filter((p) => p.items.length || p.coins > 10); assert.equal(got.length, 1); assert([10, 20, 30].includes(got[0].coins)); } });
await test('richesse comptée même si volée', () => { const r = setup(), [p] = r.players; r.add(p, 20); r.add(p, -25); r.add(p, 5); assert.equal(p.st.rich, 25); });
console.log(`${done} règles vérifiées`);

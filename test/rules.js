// Vérifie une à une les règles du guide : chaque test force une situation puis compare les pièces et les comètes.
import assert from 'node:assert/strict';
import { MAPS, buildMap } from '../shared/maps.js';
import { ITEMS, SHOPS, CHANCE_ITEMS, SPACE_ITEMS, SPACES, PLACES, MINIS } from '../shared/content.js';
import * as K from '../shared/rules.js';
import * as SORT from '../shared/sort.js';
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
    for (const k of Object.keys(PLACES)) if (k !== 'F' && (!PLACES[k].lieu || m.id === 'brumebourg')) assert(places.has(k), `${m.id} : pas de lieu ${k}`);
    assert(SHOPS[m.shop]); if (!hasDoor) assert(!SHOPS[m.shop].stock.flat().includes('cle'));
  }
});
await test('lieux et événements de Brumebourg', async () => {
  const B = { map: 'brumebourg' }, lieu = (r, k) => r.board.nodes.find((n) => n.place === k), rand = Math.random;
  for (const [count, deux] of [[2, false], [4, false], [5, true], [8, true]]) { const r = setup({ ...B, count }); assert.equal(r.comet2 != null, deux, `${count} joueurs`); assert(r.board.nodes[r.comet].star); if (deux) { assert(r.board.nodes[r.comet2].star); assert.notEqual(r.board.nodes[r.comet].path, r.board.nodes[r.comet2].path); } }
  let r = setup({ ...B, coins: 100, says: { telescope: 'yes', puits: 'yes', barque: 'yes', comet: 'yes' } }), [p] = r.players;
  await r.visit(p, 'H'); assert.deepEqual([p.coins, p.comets, r.lieux.prix], [70, 1, 35]); await r.visit(p, 'H'); assert.deepEqual([p.coins, p.comets, r.lieux.prix], [35, 2, 40]); await r.visit(p, 'H'); assert.equal(p.comets, 2, 'trop cher');
  Math.random = () => 0.999; await r.visit(p, 'P'); await r.visit(p, 'P'); assert.deepEqual([p.coins, p.comets, r.lieux.jets], [25, 2, 2]); Math.random = () => 2.9 / 15; await r.visit(p, 'P'); Math.random = rand; assert.deepEqual([p.coins, p.comets, r.lieux.jets], [20, 3, 0]);
  const sac = r.lieux.sac; assert.equal(sac, K.MILL_START); await r.newTurn(); assert.equal(r.lieux.sac, sac + 3); await r.visit(p, 'M'); assert.deepEqual([p.coins, r.lieux.sac], [28, 0]); await r.visit(p, 'M'); assert.equal(p.coins, 28);
  p.node = lieu(r, 'N').id; await r.visit(p, 'N'); assert.equal(p.coins, 23); assert.equal(r.board.nodes[p.node].path, 'bois');
  p.lap = 24; await r.visit(p, 'T'); assert.equal(p.coins, 23); p.lap = 25; await r.visit(p, 'T'); assert.equal(p.coins, 33);
  // la comète achetée est la seule à bouger, et tombe à 8 cases au moins
  for (let k = 0; k < 60; k++) { const q = setup({ ...B, count: 6, coins: 30, says: { comet: 'yes' } }), [a] = q.players, avant = q.comet, autre = q.comet2; a.node = autre; await q.offerComet(a); assert.equal(q.comet, avant); assert.notEqual(q.comet2, autre); assert.notEqual(q.comet2, avant); assert(q.stepsTo(autre, q.comet2) >= 8); assert.equal(a.comets, 1); }
  // événements : cloche, pêche, vent, feu follet du dernier
  const ev = async (chemin, o = {}) => { const q = setup({ ...B, ...o }), [a] = q.players; if (o.dernier) a.coins = 0; a.node = q.board.nodes.find((n) => n.type === 'E' && n.path === chemin).id; const de = a.node, c = q.comet; await q.zoneEvent(a, chemin); return { q, a, de, c }; };
  let e = await ev('main'); assert.notEqual(e.q.comet, e.c); e = await ev('quai'); assert(e.a.coins >= 14 && e.a.coins <= 22); e = await ev('bois', { says: { path: (o) => o.find((x) => !x.off).v } }); assert.notEqual(e.a.node, e.de); e = await ev('pont', { dernier: true }); assert.equal(e.q.loinDe(e.a.node), 5);
});
await test('cases bleue et rouge', async () => {
  for (const [turn, d] of [[1, 3], [15, 3], [16, 6], [20, 6]]) {
    const r = setup({ turn }), [p] = r.players;
    await stop(r, p, 'B'); assert.equal(p.coins, 10 + d); await stop(r, p, 'R'); assert.equal(p.coins, 10); assert.equal(p.st.red, 1);
    p.coins = 1; await stop(r, p, 'R'); assert.equal(p.coins, 0);
  }
});
await test('dés et objets de dé', async () => {
  for (const [item, count, lo, hi] of [[null, 1, 1, 10], ['ressort', 1, 6, 15], ['double', 2, 2, 20], ['triple', 3, 3, 30], ['malin', 1, 7, 7]]) for (let k = 0; k < 60; k++) {
    const r = setup({ coins: 0, says: { turn: item || 'roll', malin: 7 } }), [p] = r.players; if (item) p.items = [item, item];
    let steps; r.move = async (_, n) => { steps = n; }; r.land = async () => {}; await r.turnOf(p);
    const roll = r.evs.find((e) => e.e === 'roll'); assert.equal(roll.values.length, count); assert(steps >= lo && steps <= hi && steps === roll.total);
    assert.equal(p.coins, item === 'double' && roll.values[0] === roll.values[1] ? 10 : 0);
    if (item) { assert.equal(p.items.length, 1); assert.equal(p.st.used, 1); assert.equal(r.asked.filter((a) => a.kind === 'turn').length, 1, 'un seul objet par tour'); }
  }
});
await test('Dé baisé', async () => {
  const jeu = (says, sac = [], piege = true) => { const r = setup({ coins: 0, says }), [p, q] = r.players; p.items = sac; p.piege = piege; r.land = r.move = async () => {}; return { r, p, q, roll: () => r.evs.find((e) => e.e === 'roll') }; };
  for (let k = 0; k < 60; k++) {
    let j = jeu({ turn: (o) => (o.some((x) => x.v === 'boudeur') ? 'boudeur' : 'roll'), target: (o) => o[0].v }, ['boudeur'], false); await j.r.turnOf(j.p); assert.equal(j.q.piege, true); assert.equal(j.roll().sides, 10, 'le donneur garde son dé'); assert.equal(j.p.items.length, 0);
    j.r.evs.length = 0; j.q.items = []; await j.r.turnOf(j.q); assert.equal(j.roll().sides, 3); assert(j.roll().total >= 1 && j.roll().total <= 3); assert.equal(j.q.piege, false, 'un seul tour');
    j.r.evs.length = 0; await j.r.turnOf(j.q); assert.equal(j.roll().sides, 10);
    for (const i of ['double', 'triple', 'malin', 'ressort']) { j = jeu({ turn: i, malin: 7 }, [i]); await j.r.turnOf(j.p); assert.equal(j.roll().sides, 10, `${i} remplace le Dé baisé`); assert.equal(j.p.piege, false); }
    for (const i of ['souffle', 'vortex', 'boudeur']) { j = jeu({ turn: i }, [i]); await j.r.turnOf(j.p); assert.equal(j.roll().sides, 3, `${i} ne le remplace pas`); }
  }
  const { r, p, q } = jeu({}, ['boudeur'], false); q.piege = true; assert(r.usable(p, 'boudeur')); for (const f of r.players) f.piege = f !== p; assert(!r.usable(p, 'boudeur'));
});
await test('les dés attendent le joueur', async () => {
  for (const [ecrans, ms] of [[['a'], null], [['a', 'b'], 120000]]) {
    const r = new Room('TEST', { speed: 1 }), msgs = []; r.cast = (m) => msgs.push(m); for (const c of ecrans) r.clients.add(c); const p = { pid: 1, cid: 'a', name: 'A', items: [] }; r.players = [p];
    const rep = r.ask(p, 'roll', 'x', [{ v: 'roll', label: 'x' }], { des: { n: 2, sides: 10 } }), q = msgs.find((m) => m.t === 'ask'); assert.equal(q.ms, ms); assert.deepEqual(q.des, { n: 2, sides: 10 }); assert.equal(r.pending.timer === null, ms === null);
    r.answer('a', q.id, 'roll'); assert.equal(await rep, 'roll'); r.destroy();
  }
  const r = setup(), [p] = r.players; await r.versus(p); assert.equal(r.asked.filter((a) => a.kind === 'roll').length, 1, 'la mise se lance aussi');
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
  assert(q.coins >= 40 && q.coins <= 60); assert.equal(p.coins + q.coins, 120);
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
await test('Coup du sort', async () => {
  const run = (action, a = [40, 2], b = [10, 1]) => { const r = setup(), [l, q] = r.players; [l.coins, l.comets] = a; [q.coins, q.comets] = b; const x = SORT.issue(action, l, q); r.transfert(l, q, x); return [l.coins, l.comets, q.coins, q.comets, x.genre]; };
  assert.deepEqual(run('pieces'), [25, 2, 25, 1, 'don']); assert.deepEqual(run('pieces', [6, 0]), [0, 0, 16, 1, 'don']); assert.deepEqual(run('pieces', [0, 3]), [0, 3, 10, 1, 'vide']); assert.deepEqual(run('gros'), [10, 2, 40, 1, 'don']); assert.deepEqual(run('gros', [22, 0]), [0, 0, 32, 1, 'don']);
  assert.deepEqual(run('comete'), [40, 1, 10, 2, 'don']); assert.deepEqual(run('comete', [40, 0]), [30, 0, 20, 1, 'don']); assert.deepEqual(run('comete', [4, 0]), [0, 0, 14, 1, 'don']); assert.deepEqual(run('comete', [0, 0]), [0, 0, 10, 1, 'vide']);
  assert.deepEqual(run('echangePieces'), [10, 2, 40, 1, 'echange']); assert.deepEqual(run('echangePieces', [0, 2]), [10, 2, 0, 1, 'echange']); assert.deepEqual(run('echangePieces', [10, 2]), [10, 2, 10, 1, 'vide']);
  assert.deepEqual(run('echangeCometes'), [40, 1, 10, 2, 'echange']); assert.deepEqual(run('echangeCometes', [40, 0]), [40, 1, 10, 0, 'echange']); assert.deepEqual(run('echangeCometes', [40, 0], [10, 0]), [40, 0, 10, 0, 'vide']);
  assert.equal(SORT.actions().length, 20); assert.equal(SORT.ACTIONS.gros.poids / 20, 0.15);
  for (const l of [[1, 2], [1, 2, 3, 4, 5, 6, 7, 8], SORT.actions()]) { const b = SORT.bande(l); assert.equal(b.length, SORT.FACES); assert(b.every((v) => l.includes(v))); if (l.length < 10) assert.notEqual(b[0], b.at(-1), 'boucle sans doublon'); if (l.length < 10) assert(b.every((v, i) => !i || v !== b[i - 1])); }
  for (const count of [2, 4, 8]) for (let k = 0; k < 60; k++) {
    const r = setup({ count, coins: k % 25 }); r.players.forEach((q, i) => { q.comets = (i + k) % 3; }); const tot = () => r.players.reduce((n, q) => [n[0] + q.coins, n[1] + q.comets], [0, 0]), avant = tot(); await stop(r, r.players[0], 'X');
    const e = r.evs.filter((x) => x.e === 'sort'), [a, , b] = e.at(-1).pris; assert.deepEqual(e.map((x) => x.etape), ['entree', 'bloc', 'pris', 'bloc', 'pris', 'bloc', 'pris', 'issue', 'fin']); assert.notEqual(a, b); assert.deepEqual(tot(), avant); assert(r.players.every((q) => q.coins >= 0 && q.comets >= 0)); assert.equal(r.sort, null);
    for (const x of e.filter((x) => x.etape === 'bloc')) assert(x.bandes.filter(Boolean).every((l) => l.length === SORT.FACES));
  }
  // De plus en plus vite, et chaque bloc peut être pris en premier, en deuxième ou en dernier.
  assert(SORT.PAS[0] > SORT.PAS[1] && SORT.PAS[1] > SORT.PAS[2]); for (const t of [0, 1, 2]) { assert.equal(SORT.vue(0, t, 9), 0); for (let ms = 0; ms < 60000; ms += 977) { const i = SORT.vue(ms, t, 9); assert(Number.isInteger(i) && i >= 0 && i < 9); } }
  for (const ordre of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) for (const count of [2, 5]) {
    const suite = [...ordre], r = setup({ count, coins: 20, says: { sort: (o) => { const b = suite.shift(); assert(o.some((x) => x.v.startsWith(`${b}:`)) && !o.some((x) => ordre.slice(0, ordre.indexOf(b)).includes(+x.v[0])), 'un bloc pris ne revient pas'); return o.find((x) => x.v.startsWith(`${b}:`)).v; } } }), p = r.players[0]; p.bot = false; p.cid = 'a'; await stop(r, p, 'X');
    const e = r.evs.filter((x) => x.e === 'sort'); assert.deepEqual(e.filter((x) => x.etape === 'pris').map((x) => x.b), ordre); const [a, k, b] = e.at(-1).pris; assert.notEqual(a, b); assert(r.byId(a) && r.byId(b) && SORT.ACTIONS[k]);
  }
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
await test('arbre fesses', async () => { // recule de 5 cases, la place du départ arrête la glissade, rien ne se déclenche
  const r = setup({ map: 'brumebourg' }), [p] = r.players, S = r.board.start, E = S.bois + 4, pieces = p.coins; assert.equal(r.board.nodes[E].type, 'E'); p.node = E; p.lap = 3; await r.land(p);
  assert.equal(p.node, r.board.depart); assert.equal(p.lap, 0); assert.equal(p.coins, pieces); assert.deepEqual(r.asked, []); assert.deepEqual(r.evs.find((e) => e.e === 'recul').nodes, [E - 1, E - 2, E - 3, r.board.depart]);
  for (const n of r.board.nodes) { p.node = n.id; p.lap = 30; await r.recule(p, 5); const f = r.evs.at(-2).nodes; let q = n.id; for (const i of f) { assert(r.board.nodes[i].next.includes(q), 'cases voisines'); q = i; } assert(f.length === 5 || r.board.nodes[p.node].type === 'D'); assert.equal(new Set([n.id, ...f]).size, f.length + 1, 'pas de boucle'); }
  p.node = r.board.depart; await r.move(p, 4); assert.equal(p.node, E, 'on peut y retomber au tour suivant');
});
await test('Voyante', async () => { for (let k = 0; k < 40; k++) { const r = setup({ turn: 16 }); await r.lastCall(5); const got = r.players.filter((p) => p.items.length || p.coins > 10); assert.equal(got.length, 1); assert([10, 20, 30].includes(got[0].coins)); } });
await test('richesse comptée même si volée', () => { const r = setup(), [p] = r.players; r.add(p, 20); r.add(p, -25); r.add(p, 5); assert.equal(p.st.rich, 25); });
console.log(`${done} règles vérifiées`);

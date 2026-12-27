// Playtest de la map : chaque case et chaque issue se joue jusqu'au bout, un essai s'arrête à tout moment, et le salon revient comme avant.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Room } from '../game/room.js';
import { ouvrirPlaytest, tester, couper, jourNuit } from '../game/playtest.js';
import { TESTS } from '../shared/playtest.js';
import { avisCases } from '../game/avis.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, quoi) => { const t = Date.now(); while (!f()) { if (Date.now() - t > 30000) throw new Error(`délai dépassé : ${quoi}`); await wait(2); } };
let msgs = [], joue = true;
const r = new Room('TEST', { speed: 5000, send: (c, s) => { const m = JSON.parse(s); msgs.push(m); if (!joue) return; if (m.t === 'ask') { const o = m.options.find((q) => !q.off && q.v !== 'no'); setImmediate(() => r.answer('a', m.id, o.v)); } if (m.t === 'mini' && m.stage === 'intro') setImmediate(() => r.ready('a')); } });
r.join('a'); const moi = r.addPlayer('a', 'CapS'), bot = r.addPlayer(null, '', true); r.settings.map = 'braise'; r.settings.turns = 20;
ouvrirPlaytest(r); assert.equal(r.players.length, 4); assert.equal(r.settings.map, 'brumebourg'); await wait(5);
const evs = (e) => msgs.filter((m) => m.e === e), titres = () => msgs.map((m) => m.title).filter(Boolean).join(' | '), essaie = async (o, nom) => { msgs = []; tester(r, o); assert.equal(r.banc.libre, false, nom); await until(() => r.banc?.libre, nom); assert.equal(r.phase, 'board'); };
let n = 0; const attendu = {
  'B:normal': () => assert.equal(moi.coins, 63), 'B:final': () => assert.equal(moi.coins, 66), 'R:normal': () => assert.equal(moi.coins, 57), 'R:final': () => assert.equal(moi.coins, 54),
  'E:pont': () => assert(evs('lieu').some((m) => m.lieu === 'feufollet')), 'E:bois': () => assert(evs('lieu').some((m) => m.lieu === 'prout') && evs('recul').length === 1 && r.board.nodes[moi.node].type === 'D'), 'E:quai': () => assert(evs('lieu').some((m) => m.lieu === 'peche')), 'E:main': () => assert(evs('lieu').some((m) => m.lieu === 'cloche')),
  'C:half': () => assert(moi.half), 'C:bag': () => assert.equal(moi.items.length, 3), 'C:key': () => assert.deepEqual(moi.items, ['cle']), 'C:item': () => assert.equal(moi.items.length, 1), 'C:coins': () => assert(moi.coins > 60),
  'I:roue': () => assert(msgs.some((m) => m.kind === 'wheel')), 'I:pince': () => assert(msgs.some((m) => m.id === 'pince')), 'I:caddie': () => assert(msgs.some((m) => m.id === 'caddie')), 'I:tonneaux': () => assert(msgs.some((m) => m.id === 'tonneaux')), 'V:': () => assert(msgs.some((m) => m.kind === 'vs')),
  'K:arret': () => assert.equal(moi.coins, 84), 'K:passage': () => assert.equal(moi.coins, 57), 'K:vide': () => assert.equal(moi.coins, 60),
  'G:moitie': () => assert.equal(moi.coins, 30), 'G:tous': () => assert.equal(moi.coins, 50), 'G:comete': () => assert.equal(moi.comets, 1), 'G:mini': () => assert(msgs.some((m) => m.kind === 'baron')), 'G:revolution': () => assert.match(titres(), /Révolution/), 'G:melange': () => assert.match(titres(), /Mélange/), 'G:blague': () => assert.match(titres(), /exige/), 'G:pitie': () => assert.match(titres(), /pitié/), 'G:chasse': () => assert.match(titres(), /Pas d’étoile|Du balai/), 'G:don': () => assert(moi.coins < 60),
  'comete:riche': () => assert.equal(moi.comets, 3), 'comete:pauvre': () => assert.match(titres(), /L’étoile !/), 'duel:': () => assert(msgs.some((m) => m.kind === 'duel')), 'S:': () => assert.equal(moi.items.length, 1), 'F:': () => assert.equal(moi.items.length, 1), 'O:': () => assert(evs('pieFin').length), 'T:': () => assert.equal(moi.coins, 70),
  'W:pitie': () => assert.equal(moi.coins, 65), 'W:vente': () => assert(moi.coins < 60), 'P:gagne': () => assert.equal(moi.comets, 3), 'P:rate': () => assert.equal(moi.comets, 2), 'H:': () => assert.equal(moi.comets, 3), 'M:': () => assert.equal(moi.coins, 74), 'N:': () => assert.equal(r.board.nodes[moi.node].path, 'bois'),
};
for (const k of ['pieces', 'gros', 'comete', 'echangePieces', 'echangeCometes']) attendu[`X:${k}`] = () => assert(evs('sort').some((m) => m.issue?.action === k));
const vus = new Set(); for (const t of TESTS) for (const i of t.issues.length ? t.issues.map(([k]) => k) : ['']) { const c = `${t.id}:${i}`; await essaie({ id: t.id, issue: i || undefined }, c); try { attendu[c]?.(); } catch (e) { e.message = `${c} : ${e.message}`; throw e; } vus.add(c); n++; }
for (const c of Object.keys(attendu)) assert(vus.has(c), c);
for (const q of r.board.nodes) if (q.type !== 'D') { await essaie({ node: q.id }, `case ${q.id}`); assert.equal(r.banc.test.node, q.id); n++; }
// Demandes invalides ignorées, jour et nuit.
tester(r, { node: 9999 }); tester(r, { id: 'zzz' }); tester(r, {}); assert(r.banc.libre); jourNuit(r); assert.equal(r.turn, 1); jourNuit(r); assert.equal(r.turn, 3);
// Arrêt en pleine question, en pleine scène, pendant la consigne d'un mini-jeu et pendant le mini-jeu.
joue = false; r.speed = 1;
const coupe = async (o, quand, nom) => { tester(r, o); await until(quand, nom); const t = Date.now(); couper(r, 'arreter'); await until(() => r.banc.libre, nom); assert(Date.now() - t < 300, `${nom} : arrêt immédiat`); assert.equal(r.phase, 'board'); assert.equal(r.pending, null); assert.equal(r.mini, null); assert.equal(r.sort, null); };
await coupe({ id: 'S' }, () => r.pending, 'question'); await coupe({ id: 'G' }, () => msgs.some((m) => m.e === 'spin'), 'roulette'); await coupe({ id: 'X' }, () => r.sort, 'coup du sort'); await coupe({ id: 'I', issue: 'pince' }, () => r.phase === 'intro', 'consigne');
{ tester(r, { id: 'I', issue: 'pince' }); await until(() => r.goNow, 'consigne'); r.ready('a'); await until(() => r.phase === 'mini', 'manche'); await wait(100); couper(r, 'arreter'); await until(() => r.banc.libre, 'manche coupée'); }
tester(r, { id: 'O' }); await until(() => r.pending, 'pie'); couper(r, 'quitter'); await until(() => r.phase === 'lobby', 'retour au salon');
assert.equal(r.banc, null); assert.deepEqual(r.players.map((p) => p.pid), [moi.pid, bot.pid]); assert.equal(r.settings.map, 'braise'); assert.equal(r.settings.turns, 20); assert.equal(r.settings.mode, 'plateau');
// Le salon relance bien une vraie partie, puis un playtest fermé ne laisse rien tourner.
ouvrirPlaytest(r); couper(r, 'quitter'); await until(() => r.phase === 'lobby', 'quitter tout de suite'); ouvrirPlaytest(r); await wait(5); r.destroy(); await r.running;
const f = path.join(mkdtempSync(path.join(tmpdir(), 'cases-')), 'a.jsonl'); avisCases.ouvrir(f); assert.equal(avisCases.noter({ case: 'G', mal: 'trop lent', note: 'ameliorer' }), 'ok'); assert.equal(JSON.parse(readFileSync(f, 'utf8')).mal, 'trop lent'); assert.equal(avisCases.faits().G, 'ameliorer');
console.log(`playtest de la map vérifié : ${n} essais`); process.exit(0);

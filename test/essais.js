// Mode « Tous les mini-jeux » : chaque jeu se lance depuis le salon, attend la suite choisie, et le salon revient comme avant.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { Room } from '../game/room.js';
import { MINIS } from '../shared/content.js';
import { ouvrirMarques, marquer, marques } from '../game/marques.js';
import { ouvrirAvis, noterAvis, avisFaits } from '../game/avis.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, quoi) => { const t = Date.now(); while (!f()) { if (Date.now() - t > 30000) throw new Error(`délai dépassé : ${quoi}`); await wait(5); } };
const log = [], r = new Room('TEST', { speed: 5000, send: (c, s) => log.push(JSON.parse(s)) }); r.join('a'); r.addPlayer('a', 'CapS'); const bot = r.addPlayer(null, '', true);
const ids = Object.keys(MINIS); r.trial(ids[0], { total: 4 });
for (const [i, id] of ids.entries()) {
  await until(() => r.phase === 'intro', id); assert.equal(r.essai.id, id); assert(r.players.length >= (MINIS[id].format === 'seul' ? 3 : 2), id); if (MINIS[id].format === 'duel') assert.equal(r.players.length, 2);
  r.ready('a'); await until(() => r.suite, `${id} : résultats`); assert.equal(r.bilan.id, id); await wait(20); assert.equal(r.phase, 'mini', `${id} : on attend l'hôte`);
  log.length = 0; r.resume('a'); assert.equal(log.at(-1).t, 'results', `${id} : résultats rendus après un rechargement`);
  r.suivre('n’importe quoi'); r.suivre('suivant', 'inconnu'); assert(r.suite, id); if (i + 1 < ids.length) r.suivre('suivant', ids[i + 1]);
}
r.suivre('encore'); await until(() => r.phase === 'intro', 'rejouer'); assert.equal(r.essai.id, ids.at(-1)); assert.equal(r.players.length, 4, 'nombre de joueurs gardé'); r.ready('a'); await until(() => r.suite, 'deuxième manche');
r.suivre('liste'); await until(() => r.phase === 'lobby', 'retour au salon'); assert.equal(r.essai, null); assert.equal(r.settings.mode, 'plateau'); assert.deepEqual(r.players.map((p) => p.pid), [1, bot.pid], 'mêmes joueurs qu’avant');
r.addPlayer('a', 'Ami'); r.addPlayer('a', 'Autre'); r.trial('haies'); assert.equal(r.phase, 'lobby', 'pas de duel à trois'); r.trial('pluie'); r.ready('a'); await until(() => r.suite, 'avant fermeture'); r.destroy(); await r.running;

const f = path.join(mkdtempSync(path.join(tmpdir(), 'avis-')), 'sous', 'avis.jsonl'); ouvrirAvis(f);
assert.equal(noterAvis({ jeu: 'slip', bien: '  ' }), 'vide'); assert.equal(noterAvis({ jeu: 'slip', mal: 'Trop « long »\net lent', note: 'ameliorer' }), 'ok'); assert.equal(noterAvis({ jeu: 'slip', bien: 'x'.repeat(5000), note: 'faux' }), 'ok');
const l = readFileSync(f, 'utf8').trim().split('\n').map((x) => JSON.parse(x)); assert.equal(l.length, 2); assert.equal(l[0].mal, 'Trop « long »\net lent'); assert.equal(l[1].bien.length, 2000); assert.equal(l[1].note, null); assert.equal(avisFaits().slip, 'ameliorer');
const g = path.join(path.dirname(f), 'marques.json'), relire = () => JSON.parse(readFileSync(g, 'utf8')); ouvrirMarques(g, { course: 'valide', slip: 'ameliorer' });
assert.deepEqual(marques(), { course: 'valide' }, 'validation déjà donnée reprise'); assert.equal(relire().course.marque, 'valide');
assert(marquer('slip', 'supprimer', { nom: 'Slip', par: 'CapS' })); assert(!marquer('slip', 'faux')); assert.equal(relire().slip.marque, 'supprimer'); assert(marquer('slip', 'valide')); assert(marquer('course', null)); ouvrirMarques(g, { course: 'valide' }); assert.deepEqual(marques(), { slip: 'valide' }, 'une validation annulée ne revient pas');
console.log(`mode « Tous les mini-jeux » vérifié sur ${ids.length} mini-jeux`);
process.exit(0);

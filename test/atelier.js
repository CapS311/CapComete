// Atelier de la map : liste correcte, demandes gardées et relues, photo à usage unique, demandes invalides refusées.
import assert from 'node:assert/strict';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { ELEMENTS, GENRES, QUARTIERS, element } from '../shared/atelier.js';
import { ouvrirAtelier, fichesMap, noterFiche, recevoirPhoto } from '../game/atelier.js';

assert.equal(new Set(ELEMENTS.map((e) => e.id)).size, ELEMENTS.length);
for (const e of ELEMENTS) { assert(e.nom && e.quoi && GENRES[e.genre] && QUARTIERS[e.zone], e.id); assert(e.obj || e.b || e.copies || e.centre, e.id); }
const f = path.join(mkdtempSync(path.join(tmpdir(), 'atelier-')), 'a.jsonl'); ouvrirAtelier(f); const pnj = ELEMENTS.find((e) => e.genre === 'pnj');
const r = noterFiche({ id: pnj.id, decision: 'changer', dit: ' Bonjour !\nÇa va ? ', perso: 'c1', couleur: 3, photo: true, position: [1, 2, 3], vue: [1, 2, 3, 4, 5, 6] }, 'CapS'); assert(r.ok && r.jeton);
const l = JSON.parse(readFileSync(f, 'utf8')); assert.equal(l.dit, 'Bonjour !\nÇa va ?'); assert.equal(l.perso, 'c1'); assert.equal(l.couleur, 3); assert.equal(l.nom, pnj.nom);
const corps = (...o) => (async function* () { yield* o.map((b) => Buffer.from(b)); })();
assert.equal(await recevoirPhoto(corps([0xff, 0xd8, 1]), 'faux'), 404); assert.equal(await recevoirPhoto(corps([0xff, 0xd8], [1]), r.jeton), 204); assert.equal(await recevoirPhoto(corps([0xff, 0xd8]), r.jeton), 404); assert.deepEqual(readdirSync(path.join(path.dirname(f), 'atelier-map')), [l.photo]);
assert.equal(await recevoirPhoto(corps('<html>'), noterFiche({ id: pnj.id, photo: true }, '').jeton), 415); assert.equal(await recevoirPhoto(corps(Buffer.alloc(5e6, 0xff)), noterFiche({ id: pnj.id, photo: true }, '').jeton), 413);
for (const id of ['zzz', '__proto__', 'constructor', 'lieu:a,b', 'lieu:../../x,1', 'lieu:9999,0']) assert.equal(noterFiche({ id }, ''), null, id);
const x = noterFiche({ id: 'lieu:3,-4', decision: 'toString', perso: 'zzz', couleur: 99, changer: 'x'.repeat(9999), vue: [1, 'a'] }, ''); assert(x.ok && !x.jeton); const g = fichesMap()['lieu:3,-4']; assert.equal(g.decision, null); assert.equal(g.perso, null); assert.equal(g.couleur, null); assert.equal(g.vue, null); assert(g.changer.length < 1300);
appendFileSync(f, 'ligne abîmée\n'); ouvrirAtelier(f); assert.equal(fichesMap()['lieu:3,-4'].changer, g.changer); assert(element(pnj.id) && existsSync(f));
console.log(`atelier de la map vérifié : ${ELEMENTS.length} éléments`); process.exit(0);

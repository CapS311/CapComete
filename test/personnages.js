// Personnages des amis : fichiers présents, voix présentes, choix transmis et contrôlé.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PERSOS, persoValide } from '../shared/personnages.js';
import { Room } from '../game/room.js';

for (const p of PERSOS) {
  for (const e of ['json', 'bin', 'webp']) assert.ok(existsSync(new URL(`../public/brume3d/perso_${p.id}.${e}`, import.meta.url)), `modèle ${p.id}.${e}`);
  for (const v of p.voix) assert.ok(existsSync(new URL(`../public/voix/${p.id}/${v}.mp3`, import.meta.url)), `voix ${p.id}/${v}`);
  const t = JSON.parse(readFileSync(new URL(`../public/brume3d/perso_${p.id}.json`, import.meta.url))), n = t.objets.reduce((s, o) => s + o.indices / 3, 0); assert.ok(n < 30000, `${p.id} : ${n} triangles`);
  for (const k of ['tete', 'corps', 'brasG', 'brasD', 'jambeG', 'jambeD']) assert.ok(t.pivots[k] && t.objets.some((o) => o.nom.startsWith(`${k}.`)), `${p.id} : ${k}`);
  assert.ok(p.nom.length <= 12);
}
assert.equal(persoValide('../secret'), null); assert.equal(persoValide(undefined), null); assert.equal(persoValide(PERSOS[0].id), PERSOS[0].id);
const r = new Room('TEST'); r.join('a'); r.addPlayer('a', 'Moi').perso = PERSOS[0].id; r.addPlayer(null, '', true); assert.deepEqual(r.state().players.map((p) => p.perso), [PERSOS[0].id, null]);
console.log(`Personnages des amis : ${PERSOS.length} prêt(s), OK`);

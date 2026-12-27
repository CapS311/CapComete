// Personnages des amis : fichiers présents, voix présentes, choix transmis et contrôlé.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PERSOS, persoValide, persoJoueur } from '../shared/personnages.js';
import { CAPTURES } from '../shared/captures.js';
import { Room } from '../game/room.js';

for (const p of PERSOS) {
  assert.ok(p.nom.length <= 12);
  if (p.natif) { // modèle joué tel quel, avec son squelette et ses animations
    const f = readFileSync(new URL(`../public/brume3d/perso_${p.id}.glb`, import.meta.url)), g = JSON.parse(f.subarray(20, 20 + f.readUInt32LE(12))); assert.equal(g.skins.length, 1); assert.ok(f.length < 25e6, `${p.id} : fichier trop lourd pour la copie sur le PC`);
    for (const [id, c] of Object.entries(CAPTURES)) assert.ok(g.animations.some((a) => a.name === c.source), `${p.id} : animation ${id}`);
    for (const v of p.voix) assert.ok(existsSync(new URL(`../public/voix/${p.id}/${v}.mp3`, import.meta.url)), `voix ${p.id}/${v}`); continue;
  }
  for (const e of ['json', 'bin', 'webp']) assert.ok(existsSync(new URL(`../public/brume3d/perso_${p.id}.${e}`, import.meta.url)), `modèle ${p.id}.${e}`);
  for (const v of p.voix) assert.ok(existsSync(new URL(`../public/voix/${p.id}/${v}.mp3`, import.meta.url)), `voix ${p.id}/${v}`);
  const t = JSON.parse(readFileSync(new URL(`../public/brume3d/perso_${p.id}.json`, import.meta.url))), n = t.objets.reduce((s, o) => s + o.indices / 3, 0); assert.ok(n < (p.normales ? 2e6 : 30000), `${p.id} : ${n} triangles`); // normales : modèle Meshy gardé entier, choix de CapS
  for (const [k, e] of [['matieres', '_m'], ['normales', '_n']]) if (p[k]) assert.ok(existsSync(new URL(`../public/brume3d/perso_${p.id}${e}.webp`, import.meta.url)), `image ${p.id}${e}`);
  for (const k of ['tete', 'corps', 'brasG', 'brasD', 'jambeG', 'jambeD']) assert.ok(t.pivots[k] && t.objets.some((o) => o.nom.startsWith(`${k}.`)), `${p.id} : ${k}`);
}
assert.equal(persoValide('../secret'), null); assert.equal(persoValide(undefined), null); assert.equal(persoValide(PERSOS[0].id), PERSOS[0].id);
for (const id of ['c3', 'squeezie2', null, undefined]) assert.equal(persoJoueur(id), PERSOS[0].id); assert.equal(persoJoueur(PERSOS[1].id), PERSOS[1].id); // skin retiré ou jamais choisi
const r = new Room('TEST'); r.join('a'); r.addPlayer('a', 'Moi').perso = PERSOS[0].id; while (r.addPlayer(null, '', true)); const portes = r.state().players.map((p) => p.perso); assert.equal(portes[0], PERSOS[0].id); assert.equal(new Set(portes).size, Math.min(PERSOS.length, portes.length)); assert.ok(portes.every((id) => PERSOS.some((p) => p.id === id))); // les bots portent tous les skins avant d'en doubler un
console.log(`Personnages des amis : ${PERSOS.length} prêt(s), OK`);
// Animations capturées : chaque emote est déclarée, et le fichier de données correspond à la liste.
{
  const fs = await import('node:fs'), { EMOTES } = await import('../shared/emotes.js'), dossier = new URL('../public/brume3d/', import.meta.url);
  const j = JSON.parse(fs.readFileSync(new URL('animations.json', dossier))), n = Object.values(j.table).reduce((t, a) => t + a.n, 0);
  if (Object.keys(CAPTURES).some((id) => !j.table[id]) || fs.statSync(new URL('animations.bin', dossier)).size !== n * j.valeurs * 2) throw new Error('animations.bin ne correspond pas à captures.js : relancer outils/animations.mjs');
  if (Object.entries(CAPTURES).some(([id, c]) => c.nom && !EMOTES.some((e) => e.id === id))) throw new Error('emote manquante'); console.log(`animations capturées : ${Object.keys(CAPTURES).length}`);
}

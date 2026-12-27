// Réglages du casier : démarche, emote de victoire et roue, contrôlés par le serveur et montrés à tous.
import assert from 'node:assert/strict';
import { DEMARCHES, PARTS, styleDefaut, styleValide } from '../shared/style.js';
import { EMOTES } from '../shared/emotes.js';
import { CAPTURES } from '../shared/captures.js';
import { PERSOS } from '../shared/personnages.js';
import { DEMARCHES as ECRITES } from '../public/js/brume/demarches.js';
import { Room } from '../game/room.js';

for (const p of PERSOS) { const d = styleDefaut(p.id); assert.deepEqual(styleValide(p.id, d), d); assert.equal(d.demarche, p.demarche ? 'vraie' : 'normale'); if (p.variante) { const q = PERSOS.find((x) => x.id === p.variante); assert.ok(q && !q.variante, `${p.id} : variante de ${p.variante}`); } }
for (const d of DEMARCHES) assert.ok(d.id === 'normale' || CAPTURES[d.anime] || ECRITES[d.id], `démarche ${d.id}`);
for (const s of [null, 3, 'x', {}, { roue: 'x' }, { roue: [] }, { roue: ['groove', 'groove', '../x', null, { a: 1 }], favori: 'x', demarche: '__proto__' }, { roue: Array(99).fill('salto') }]) {
  const v = styleValide('kim', s); assert.equal(v.roue.length, PARTS); assert.equal(new Set(v.roue).size, PARTS); assert.ok([...v.roue, v.favori].every((id) => EMOTES.some((e) => e.id === id))); assert.ok(DEMARCHES.some((d) => d.id === v.demarche)); assert.deepEqual(styleValide('kim', v), v);
}
assert.equal(styleValide('kim', { roue: ['frime'] }).roue[0], 'frime');
const r = new Room('TEST'); r.join('a'); r.addPlayer('a', 'Moi'); r.addPlayer(null, '', true); for (const p of r.state().players) assert.deepEqual(p.style, styleValide(p.perso, p.style));
console.log(`Casier : ${DEMARCHES.length} démarches, ${EMOTES.length} emotes, OK`);

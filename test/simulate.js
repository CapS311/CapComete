// Vérifie les plateaux, les mini-jeux et des parties complètes entre bots, en accéléré.
import assert from 'node:assert/strict';
import { MAPS, buildMap } from '../shared/maps.js';
import { Mini, MINI_IDS } from '../game/minigames.js';
import { Room } from '../game/room.js';
import { BARON_MINIS, MINIS } from '../shared/content.js';
import { BONUS } from '../shared/rules.js';

for (const m of MAPS) {
  const { nodes } = buildMap(m.id);
  for (const n of nodes) {
    const seen = new Set([n.id]), q = [n.id];
    while (q.length) for (const k of nodes[q.pop()].next) if (!seen.has(k)) { seen.add(k); q.push(k); }
    assert(nodes.filter((x) => x.path === 'main').every((x) => seen.has(x.id)), `${m.id}: boucle coupée depuis ${n.id}`);
  }
  let min = 99, who;
  for (const a of nodes) for (const b of nodes) if (a.id < b.id) { const d = Math.hypot(a.x - b.x, a.z - b.z); if (d < min) { min = d; who = [a.id, b.id]; } }
  console.log(`${m.id}: ${nodes.length} cases, écart minimal ${min.toFixed(2)} (${who})`);
  assert(min > 2.3, `${m.id}: cases trop proches ${who}`);
}

for (const id of MINI_IDS) for (const count of MINIS[id].format === 'objet' ? [1] : id === 'chat' ? [3, 5, 8] : [2, 5, 8]) {
  const ends = []; let held = 0;
  for (let k = 0; k < 12; k++) {
    const w = new Mini(id, Array.from({ length: count }, (_, i) => ({ pid: i + 1, auto: true })));
    while (!w.over) { w.step(1 / 30); assert(w.players.every((p) => Number.isFinite(p.x + p.y + p.z)), `${id}: position invalide`); }
    const r = w.results(); assert.equal(r.length, count); assert.equal(r[0].place, 1); JSON.stringify(w.snap());
    ends.push(w.t); if (w.lives > 0) held++;
  }
  console.log(`${id} x${count}: ${Math.min(...ends).toFixed(0)}-${Math.max(...ends).toFixed(0)} s${id === 'chat' ? `, gardien vainqueur ${held}/12` : ''}`);
}

// Épreuve du Baron : dure au plus 22 s, chacun peut réussir ou échouer.
for (const id of BARON_MINIS) { const ok = []; for (let k = 0; k < 12; k++) { const w = new Mini(id, [1, 2, 3, 4].map((pid) => ({ pid, auto: true })), 1, { boss: true }); while (!w.over) w.step(1 / 30); assert(w.t < 22.1); ok.push(w.results().filter((r) => r.place === 1).length); } console.log(`épreuve ${id} : ${ok.join(' ')} survivants sur 4`); }

// Parties complètes, avec tout ce qui doit rester vrai du début à la fin.
const seen = {}, note = (k) => { seen[k] = (seen[k] || 0) + 1; };
const games = MAPS.flatMap((m) => [2, 4, 8].flatMap((count) => [10, 30].map(async (turns) => {
  const name = `${m.id} x${count} en ${turns} tours`, r = new Room('TEST', { speed: 5000 });
  Object.assign(r.settings, { map: m.id, turns, bonus: turns === 10 ? 'classique' : 'toutes' });
  for (let i = 0; i < count; i++) r.addPlayer(null, '', true);
  const sum = (ps) => ps.reduce((n, p) => n + p.coins, 0), mg = r.minigame.bind(r), ev = r.ev.bind(r), land = r.land.bind(r), ask = r.ask.bind(r);
  r.minigame = async (o = {}) => {
    const kind = o.kind || 'turn', a = sum(o.players || r.players); note(`mini-jeu ${kind}`); const item = await mg(o), d = sum(o.players || r.players) - a;
    if (kind === 'duel') assert.equal(d, 0, `${name} : un duel ne crée pas de pièces`); if (kind === 'vs') assert.equal(d, o.pot, `${name} : toute la cagnotte est distribuée`); if (kind === 'baron') assert(d <= 0); if (kind === 'objet') assert.equal(d, 0);
    return item;
  };
  r.ev = (e, d) => { if (e === 'coins') assert(Number.isInteger(d.delta), `${name} : ${d.title}`); ev(e, d); };
  r.land = async (p) => { note(`case ${r.typeOf(p.node)}`); await land(p); };
  r.ask = async (p, kind, title, options, x) => { note(`question ${kind}`); if (kind === 'shop') assert(!r.last); assert(options.some((o) => !o.off), `${name} : ${kind} sans réponse possible`); const v = await ask(p, kind, title, options, x); assert(options.some((o) => o.v === v && !o.off), `${name} : réponse ${kind} ${v}`); return v; };
  const sync = r.sync.bind(r); let late = false;
  r.sync = () => { for (const p of r.players) if (p.items) assert(p.coins >= 0 && p.comets >= 0 && p.items.length <= 3, name); if (turns === 10 && r.turn === 8 && !late && r.phase === 'board') { late = true; assert(r.extend(5)); } sync(); };
  r.start(); await r.running;
  assert.equal(r.phase, 'end', `${name} : partie interrompue`); assert.equal(r.settings.turns, turns === 10 ? 15 : 30); 
  const due = BONUS.filter((b) => (turns !== 10 || b.classic) && (b.key === 'slow' || r.players.some((p) => p.st[b.key]))).length; // personne sur une case Événement : pas de comète « Aventurier »
  assert.equal(r.endMsg.bonus.length, Math.min(3, due), name);
  console.log(`${name}${turns === 10 ? ' + 5' : ''} : ${r.endMsg.rank.map((x) => `${x.comets}c/${x.coins}p`).join(' ')}`);
})));
await Promise.all(games);
console.log(Object.entries(seen).sort().map(([k, n]) => `${k} ${n}`).join(', '));
for (const k of 'BRECIVXKG') assert(seen[`case ${k}`], `case ${k} jamais atteinte`);
for (const k of ['turn', 'roll', 'malin', 'path', 'comet', 'shop', 'pie', 'target', 'swap', 'stake', 'bloc', 'wheel', 'discard']) assert(seen[`question ${k}`], `question ${k} jamais posée`);
console.log(`OK : ${games.length} parties`);

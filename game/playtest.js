// Playtest de la map : l'hôte choisit une case, son personnage avance dessus et tout se passe comme en partie. La bourse, le sac et les adversaires sont remis à neuf avant chaque essai.
import { buildMap } from '../shared/maps.js';
import * as K from '../shared/rules.js';
import { TESTS, trouver } from '../shared/playtest.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const BOURSES = [[35, 1], [22, 0], [48, 3], [14, 1], [30, 0], [41, 2], [18, 1]]; // pièces et étoiles des adversaires, toutes différentes pour que les échanges se voient
const joueur = (r) => r.players.find((p) => p.cid && p.cid === r.host && !p.bot) ?? r.players[0];

export function ouvrirPlaytest(r) {
  if (r.phase !== 'lobby' || !r.players.length) return;
  r.avant = { mode: r.settings.mode, map: r.settings.map, bots: r.players.filter((p) => p.bot) }; r.baseTurns = r.settings.turns; // retrouvés au retour dans le salon
  while (r.players.length < 4) r.addPlayer(null, '', true);
  Object.assign(r.settings, { mode: 'plateau', map: 'brumebourg', turns: 10 }); r.board = buildMap('brumebourg');
  Object.assign(r, { turn: 3, played: [], endMsg: null, pressure: 0, extended: true, order: r.players.map((p) => p.pid), comet: null, comet2: null, phase: 'board', banc: { libre: true, test: null, reveils: new Set() } });
  const p = joueur(r); remise(r, p, 0); placer(r, p, 0, 0); r.placeComet(true); r.sync(); r.ev('pose');
  r.running = boucle(r).catch((e) => { if (e.message !== 'closed') { console.error(e); if (r.banc) nettoyer(r); r.toLobby(); } });
}
async function boucle(r) {
  for (const b = r.banc; ;) {
    const choix = await new Promise((ok) => { b.choisir = ok; });
    if (r.dead) throw new Error('closed'); if (!choix) return r.toLobby();
    try { await essai(r, choix); } catch (e) { if (e.message !== 'coupe') throw e; nettoyer(r); }
    const quitte = b.stop === 'quitter'; b.stop = b.impose = null; if (quitte) return r.toLobby();
    b.libre = true; r.final = false; r.sync();
  }
}
// Demande de l'hôte : { id, issue, node } depuis la liste, ou { node } seul quand il touche une case de la map.
const lance = (b, choix) => { const f = b.choisir; Object.assign(b, { choisir: null, libre: false, test: choix ?? b.test }); f(choix); };
export function tester(r, { id, issue, node }) {
  const b = r.banc, N = r.board?.nodes; if (!b?.choisir) return; const la = Number.isInteger(node) && N[node] && N[node].type !== 'D' ? node : null;
  if (id === undefined || id === null) { if (la !== null) lance(b, { id: N[la].type, issue: null, node: la, clic: true }); return; }
  const t = trouver(id); if (!t) return; const i = t.issues.some(([k]) => k === issue) ? issue : t.issues[0]?.[0] ?? null, l = ou(r, id, i); lance(b, { id, issue: i, node: l.includes(la) ? la : pick(l), clic: false });
}
// quoi : « arreter » rend la main sur la liste, « quitter » ramène au salon.
export function couper(r, quoi) {
  const b = r.banc; if (!b || !['arreter', 'quitter'].includes(quoi)) return; if (b.choisir) { if (quoi === 'quitter') lance(b, null); return; }
  r.degeler(); b.stop = quoi; for (const f of [...b.reveils]) f(); r.pending?.done(null); r.goNow?.();
}
export function jourNuit(r) { if (!r.banc) return; r.turn = r.turn === 3 ? 1 : 3; r.sync(); }

// Cases où cet essai peut se jouer. Une case qui a aussi un lieu, ou l’étoile, est évitée : l'essai ne montre qu'une chose.
function ou(r, id, issue) {
  const N = r.board.nodes; if (id === 'comete') return N.filter((n) => n.star).map((n) => n.id);
  if (trouver(id).genre === 'lieu' && id !== 'duel') return N.filter((n) => n.place === id).map((n) => n.id);
  const l = N.filter((n) => n.type === (id === 'duel' ? 'B' : id) && (id !== 'E' || n.path === issue)), seules = l.filter((n) => !n.place && !n.star); return (seules.length ? seules : l).map((n) => n.id);
}
function remise(r, p) {
  Object.assign(r, { played: [], usedVs: new Set(), final: false, last: false, closed: null, bank: 24, lieux: { sac: 14, jets: 0, prix: K.SCOPE_PRICE } }); let k = 0;
  for (const q of r.players) { const [coins, comets] = q === p ? [60, 2] : BOURSES[k++]; Object.assign(q, { coins, comets, items: [], half: false, piege: false, panel: null, lap: 0, st: { mini: 0, rich: 0, event: 0, used: 0, bought: 0, red: 0, baron: 0, steps: 0 } }); }
}
// Le joueur attend sur « depart » ; les autres sont répartis plus loin sur le chemin.
function placer(r, p, depart, node) { p.node = depart; r.active = p.pid; let at = node; for (const q of r.players) if (q !== p) { for (let i = 0; i < 3; i++) at = r.exits(at)[0]; q.node = at; } }

async function essai(r, { id, issue, node, clic }) {
  const p = joueur(r), N = r.board.nodes, n = N[node], avant = (N.find((m) => m.next.includes(node) && m.path === n.path) ?? N.find((m) => m.next.includes(node))).id;
  remise(r, p); placer(r, p, avant, node); r.banc.impose = { [id]: issue === 'chasse' ? 'comete' : issue };
  if (id === 'comete') { if (r.comet2 === node) r.comet2 = null; r.comet = node; } else if (!clic) while (r.estComete(node) || r.estComete(avant)) r.placeComet(false);
  if (issue === 'final' || id === 'duel') r.final = true; if (id === 'duel') r.players.find((q) => q !== p).node = node;
  if (issue === 'vide') r.bank = 0; if (issue === 'chasse') p.comets = 0; if (issue === 'pauvre') p.coins = 5; if (n.place === 'T') p.lap = 99;
  r.sync(); r.ev('pose'); await r.sleep(900);
  p.node = node; r.ev('step', { pid: p.pid, node, left: 0 }); await r.sleep(500);
  if (id === 'comete') await r.offerComet(p);
  else if (id === 'duel') await r.meet(p);
  else if (issue === 'passage') await r.bankFee(p);
  else if (!clic && trouver(id).genre === 'lieu') await r.visit(p, id);
  else {
    if (clic && r.estComete(node)) await r.offerComet(p);
    if (clic && n.place) await r.visit(p, n.place);
    if (p.node === node) await r.land(p); // la barque a pu l'emmener
  }
  r.sync(); await r.sleep(700);
}
// Essai arrêté en route : tout revient au plateau.
function nettoyer(r) {
  Object.assign(r, { phase: 'board', mini: null, miniMsg: null, passe: null, goNow: null, again: false, sort: null, duelPie: null }); r.banc.reveils.clear(); r.sync(); r.ev('coupe');
}
export { TESTS };

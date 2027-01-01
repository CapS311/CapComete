// Connexion au serveur, écrans et boucle d'affichage.
import { MAPS } from '/shared/maps.js';
import { COLORS, ITEMS, MINIS, FORMATS } from '/shared/content.js';
import { buildHelp } from './help.js';
import { World } from './world.js';
import { attente } from '/shared/gains.js';
import { h, medaille } from './interface/commun.js';
import { creerPlateau } from './interface/plateau.js';
import { creerJeu } from './interface/jeu.js';
import { creerMenus } from './interface/menus.js';
import { styleDe, regleStyle, memeStyle } from './style.js';
import { creerEmotes } from './interface/emotes.js';
import { creerAvis } from './interface/avis.js';
import { creerPlaytest } from './interface/playtest.js';
import { creerPause } from './interface/pause.js';
import { creerAtelier } from './interface/atelier.js';
import { naviguer } from './interface/navigation.js';
import { PERSOS, persoJoueur } from '/shared/personnages.js';
import { loadSalon } from './salon3d.js';
import { logo } from './brume/logo.js';
import { comet, image } from './icones.js';
import { loadCarte } from './brume/carte.js';
import { compteur } from './compteur.js';
import { loadHumans } from './brume/humain.js';
import { loadPersos } from './brume/perso.js';
import { voix, preparerVoix } from './voix.js';
import { CACHE } from '/shared/cache.js';
import { charger, prete, prechauffer } from './arenes/chargement.js';
import { read, readReady, taps, setInGame, endPoll, lirePads, gachettes, appareil, tapped } from './input.js';
import { Regie } from './regie.js';
import { Sort } from './sort.js';
import { jouerTuto } from './tuto.js';
import { jouerVoyage } from './voyage.js';
import { Chance } from './chance.js';
import { creerPie } from './pie.js';
import { creerEcran } from './regie-ecran.js';
import { chargement } from './chargement.js';
import { sfx, unlock, isMuted, setMood } from './audio.js';

const $ = (id) => document.getElementById(id);

await document.fonts.load('40px "Lilita One"');
chargement.etape('On réveille les personnages…');
await loadPersos();
chargement.etape('On construit l’île et l’école…');
await Promise.all([loadSalon(), loadCarte(), loadHumans()]).catch((e) => console.warn('Décor sculpté indisponible, version simple utilisée.', e)); // les mini-jeux arrivent à la demande : arenes/chargement.js
await chargement.etape('On pose les cases et les décors…', 0.9);
const world = new World($('scene'), $('tags'));
let ws, st = null, me = null, screen = 'home', ask = null, mini = null, end = null, error = '', cur = 0, askAt = 0, seenResults = null, lastSnap = null, faits = {}, marques = {};
let mine = new Set(); const devs = {}, prev = {}, sent = {}, was = {};
const forget = () => { for (const k of Object.keys(sent)) delete sent[k]; }; // nouvelle manche : les directions tenues sont renvoyées
const save = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
const load = (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
let myName = localStorage.getItem('pseudo') || '', monPerso = persoJoueur(localStorage.getItem('perso')), maCouleur = localStorage.getItem('couleur'); maCouleur = /^[0-7]$/.test(maCouleur ?? '') ? +maCouleur : 0; let veutCouleur = false;
// Lien d'essai d'un seul mini-jeu : /?essai=bousculade&total=6&niveau=1&ecran=1
const url = new URLSearchParams(location.search), essai = url.has('essai') ? { id: url.get('essai'), total: +(url.get('total') || 6), level: +(url.get('niveau') || 1), ecran: +(url.get('ecran') || 1) } : null;
const say = (t, o = {}) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ t, ...o })); };
const parle = (p) => PERSOS.some((q) => q.id === p?.perso); // les personnages des amis ont une voix
// Réglages du casier de chaque joueur de cet écran, envoyés quand le serveur ne les a pas encore. styles : derniers envoyés.
const styles = {}; function envoyerStyles() { for (const pid of mine) { const p = player(pid), s = styleDe(p.perso), cle = `${p.perso} ${JSON.stringify(s)}`; if (memeStyle(p.style, s) || styles[pid] === cle) continue; styles[pid] = cle; p.style = s; say('style', { pid, style: s }); } }
const player = (pid) => st?.players.find((p) => p.pid === pid);

// ---------- Réseau ----------
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { const s = load('salon'); if (essai && !st) say('essai', { name: myName, perso: monPerso, ...essai }); else if (s) say('back', { ...s, name: myName, perso: monPerso, kart: load('kart') ?? localStorage.getItem('kart') }); };
  ws.onmessage = (m) => recevoir(JSON.parse(m.data));
  ws.onclose = () => { if (st) banner('Connexion perdue', 'Nouvelle tentative…', 2500); setTimeout(connect, 1500); };
}
// Un mini-jeu qui commence sans annonce attend son décor : les messages suivants patientent, dans l'ordre.
let file = null;
function recevoir(m) {
  if (file) return file.push(m);
  if (m.t !== 'mini' || m.annonce || prete(m.id)) return handle(m);
  file = [m]; charger(m.id).then(() => { const l = file ?? []; file = null; l.forEach(recevoir); });
}
let boot = null;
const relance = () => { if (!$('relance')) document.body.append(h('div', { id: 'relance', role: 'alert' }, 'Le jeu a été mis à jour : ferme la fenêtre noire, puis relance-le.')); };
const handle = (m) => ({
  hello() { if (boot && boot !== m.boot) return location.reload(); boot = m.boot; if (m.vieux) relance(); }, // serveur relancé : la page se recharge aussi
  joined() { me = m.cid; veutCouleur = localStorage.getItem('couleur') !== null; error = ''; save('salon', { code: m.code, cid: m.cid, secret: m.secret }); if (!essai) history.replaceState(null, '', `?salon=${m.code}`); },
  gone() { save('salon', null); if (essai) { st = null; return say('essai', { name: myName, perso: monPerso, ...essai }); } st = null; screen = 'home'; render(); },
  error() { error = m.text; if (st) banner(m.text, '', 2000); render(); },
  state() {
    const was = st?.phase, joueur = st?.active; st = m; if (m.active !== null && joueur !== undefined && joueur !== null && joueur !== m.active) avantLui = joueur; mine = new Set(m.players.filter((p) => p.cid === me).map((p) => p.pid));
    if (m.charge) { if (!charge) ouvrirCharge(m); charge.p = m.charge; } else if (charge) { charge.fini = true; if (m.phase === 'lobby') { fermerCharge(); chargement.cacher(); } }
    if (m.phase === 'lobby' && veutCouleur && mine.size) { veutCouleur = false; const o = m.players.find((p) => p.color === maCouleur); if (!o || o.bot) say('color', { pid: Math.min(...mine), color: maCouleur }); } // sa couleur habituelle, si elle est libre
    document.body.classList.toggle('en-tuto', !!m.tuto); document.body.classList.toggle('en-voyage', !!m.voyage); if (m.tuto) world.overview = false; assignDevices(); envoyerStyles(); world.setState(m, mine); preparerVoix(m.players);
    if (was !== m.phase) { if (m.phase === 'lobby') fige = false; menuPause.suivre(); if (m.phase === 'lobby') { mini = ask = end = null; regie.arreter(); } if (m.phase === 'board' ? !m.essai : m.phase !== 'intro' && m.phase !== 'mini') ecran.ouvrir(0.6); if (m.phase === 'board') { mini = null; seenResults = null; } document.activeElement?.blur(); }
    if (m.phase !== 'board') { world.sort.quitter(); world.gains.vide(); } setMood(world.sort.actif ? 'action' : { lobby: 'calme', end: 'calme', board: 'plateau' }[m.phase] || world.arena?.musique || 'action', m.settings?.map); screen = m.phase; render();
  },
  ask() { ask = m; if (m.kind === 'path') world.fleches.ranger(m); cur = Math.max(0, m.options.findIndex((o) => !o.off)); askAt = performance.now(); if (m.des) world.des.attendre(m.pid, m.des); if (mine.has(m.pid)) sfx('ok'); render(); },
  asked() { if (ask?.id === m.id) { ask = null; world.point(null); render(); } },
  mini() {
    const fresh = m.stage === 'intro' || m.count || mini?.id !== m.id || !world.arena || world.arena.id !== m.id; mini = m; seenResults = null; ask = null; lastSnap = m.snap; forget(); if (m.stage === 'intro' && m.practice === undefined) relance();
    if (m.annonce) { // du plateau au mini-jeu : la consigne n'apparaît qu'à l'ouverture du rideau
      const entrer = () => { if (mini !== m && (mini?.stage !== 'intro' || mini.id !== m.id)) return; world.startMini({ ...m, snap: lastSnap ?? m.snap }); setMood(world.arena?.musique || 'action'); render(); };
      charger(m.id); document.body.classList.add('annonce'); render(); return regie.annonce(infosMini(m), () => { arriveA = performance.now() + 1950; if (prete(m.id)) entrer(); else charger(m.id).then(entrer); }, m.annonce === 'objet', m.tirage);
    }
    regie.arreter(); if (fresh) world.startMini(m); else world.applySnap(m.snap); if (m.entree) regie.entree(infosMini(m)); else ecran.ouvrir(0.5);
    if (m.count && m.stage !== 'intro' && !m.entree) provoque(((m.lead || 0) + m.count) * 1000 + 700);
    setMood(world.arena?.musique || 'action');
    if (m.count && !m.entree) m.lead ? setTimeout(() => { if (mini?.count && screen === 'mini') countdown(m.count); }, m.lead * 1000) : countdown(m.count); render();
  },
  charge() { if (charge) charge.p = m.p; },
  parti() { sortir(); }, pause() { fige = m.fige; menuPause.recu(m.on); },
  pie() { pie.jauge(m); },
  compte() { countdown(m.n); if (!m.reprise) provoque(m.n * 1000 + 700); },
  passe() { if (m.fin) regie.passe(); else passes = m; },
  fin() { regie.fin(infosFin(m), m.court); },
  retry() { if (world.arena && screen === 'intro' && mini) { mini.snap = lastSnap = m.snap; forget(); world.startMini(mini, true); } },
  snap() { reagir(lastSnap, m); lastSnap = m; world.applySnap(m); if (mini?.id === 'pipi') world.arena?.lit?.(m.x); for (const f of m.fx || []) sfx({ zap: 'hit' }[f[0]] || f[0]); drawClock(m); },
  results() { seenResults = m; vuA = performance.now(); if (mini?.kind === 'objet') sfx('win'); else setTimeout(() => sfx('or'), 350 + m.results.length * 150); const pire = Math.max(...m.results.map((r) => r.place)); for (const r of m.results) if (r.place === pire && pire > 1) setTimeout(() => voix(player(r.pid), 'perd-mini-jeu', { fort: true }), 1500); for (const r of m.results) if (r.place === 1) { const p = world.people.get(r.pid); if (p) p.cheer = true; world.victoire(r.pid); } render(); },
  avis() { faits = m.faits; marques = m.marques ?? {}; if (st) render(); }, note() { avis.recu(m.ok); }, avisCases() { banc.faits = m.faits; if (st) render(); }, noteCase() { banc.recu(m.ok); }, fiches() { atelier.fiches = m.fiches; }, ficheRecue() { atelier.recu(m); },
  end() { end = m; world.podium(m.rank); sfx('comet'); setTimeout(() => voix(player(m.rank[0].pid), 'gagne-partie', { fort: true }), 900); setTimeout(() => voix(player(m.rank.at(-1).pid), 'dernier', { fort: true }), 4800); render(); },
  ev() { event(m); },
}[m.t]?.());

// Lancement d'une partie : l'écran de chargement reste tant que cette page n'est pas prête et que le serveur attend quelqu'un.
let charge = null;
const fermerCharge = () => { clearInterval(charge?.tic); clearTimeout(charge?.entree); charge = null; };
function ouvrirCharge(m) {
  const map = MAPS.find((x) => x.id === m.settings.map), montrer = () => { charge.vu = true; chargement.map({ id: map.id, nom: map.name, desc: map.desc, joueurs: charge.gens.map((p) => ({ image: face(p), moi: mine.has(p.pid) })) }); };
  charge = { p: {}, gens: m.players, t0: performance.now(), dit: 0, tic: setInterval(suivreCharge, 150) }; if (chargement.la) return montrer();
  if (ecran.ferme) montrer(); else { ecran.fermer(0.45); sfx('rideau'); charge.entree = setTimeout(montrer, 460); }
}
function suivreCharge() {
  const c = charge, k = world.pret(document.hidden || performance.now() - c.t0 > 15000), part = (p) => (p.cid === me || p.bot ? k : player(p.pid)?.away ? 1 : c.p[p.cid] ?? 0); if (k - c.dit > 0.02 || (k === 1 && c.dit < 1)) { c.dit = k; say('charge', { k }); }
  if (!c.vu) return; const lents = c.gens.filter((p) => part(p) < 1).map((p) => p.name), noms = lents.length > 2 ? `${lents.length} joueurs` : lents.join(' et ');
  chargement.avance(c.gens.map(part), k, (world.board.avancee?.() ?? 1) < 1 ? 'La map se construit…' : k < 1 || !chargement.arrive ? 'On allume les lumières…' : lents.length && !c.fini ? `On attend ${noms}…` : 'C’est parti !');
  if (c.fini && k === 1 && chargement.arrive) { fermerCharge(); chargement.partir(() => ecran.ouvrir(0.6, true)); }
}
// Réactions en plein mini-jeu : un coup reçu, une chute, et les autres qui rient.
function reagir(a, b) {
  if (!a?.p || !b?.p || a.p.length !== b.p.length) return;
  for (const q of b.p) { const v = a.p.find((o) => o[0] === q[0]); if (!v) continue; if (v[5] && !q[5]) { voix(player(q[0]), 'chute'); const l = b.p.filter((o) => o[0] !== q[0] && o[5]).map((o) => player(o[0])).filter(parle); voix(l[0], 'rire', { chance: 0.25 }); } else if (!v[6] && q[6]) voix(player(q[0]), 'coup'); }
}
function event(m) {
  const p = player(m.pid);
  switch (m.e) {
    case 'step': world.step(m.pid, m.node, m.ms); /* ms : durée du pas, plus longue à Roquettes */ sfx('hop'); left(m.left); break;
    case 'turn': if (p) regie.tour(p.pid, { p, moi: mine.has(p.pid), place: ranked().get(p.pid), comets: p.comets, coins: p.coins, dernier: st.last }, avantLui); voix(p, 'libre', { chance: 0.15 }); break;
    case 'des': world.des.attendre(m.pid, m); break; // les dés tournent au-dessus du joueur jusqu'à son appui
    case 'roll': world.des.lancer(m); voix(p, 'de'); break;
    case 'spin': if (m.parts) { clearTimeout(bannerT); $('banner').replaceChildren(); chance.lance(m); } else spin(m); break;
    case 'standing': standing(m); break;
    case 'coins': if (m.delta > 0) { gagner(m, p); break; } if (m.title) banner(m.title, '', 1300); if (m.delta) { float(m.pid, m.delta); sfx('lose'); if (m.pid !== st.active) voix(p, 'vole'); } break;
    case 'item': world.des.ranger(); banner(m.title, ITEMS[m.item].desc, 1600); sfx('item'); break;
    case 'recul': world.renvoie(m.pid, m.nodes); sfx('sortie'); break;
    case 'warp': world.warp(m.moves, m.how); sfx('warp'); break;
    case 'focus': if (m.vol) { regie.vol(m.node, { de: m.de, vol: m.vol, quelle: m.quelle, texte: m.title, sous: m.sub }); break; } world.focusNode(m.node); banner(m.title, m.sub, 2400); sfx('item'); break;
    case 'comet': regie.achat(m.pid, { prise: m.prise, n: m.n, texte: m.title, sous: m.sub, carte: m.pid }); setTimeout(() => voix(p, 'etoile', { fort: true }), 1350); break;
    case 'lieu': regie.lieu(m); break;
    case 'sort': regie.arreter(); world.sort.maj(m); break;
    case 'sortVa': world.sort.vient(m.b); break;
    case 'tuto': jouerTuto(regie, m); break;
    case 'voyage': jouerVoyage(regie, m, { voix: (pid, q) => voix(player(pid), q, { fort: true }) }); break;
    case 'pie': world.overview = false; pie.arrive(m); break;
    case 'pieFin': pie.fin(m); break;
    case 'pose': world.poser(); break;
    case 'coupe': ask = null; chance.vide(); world.gains.vide(); regie.arreter(); world.sort.quitter(); world.des.ranger(); world.focus = null; clearTimeout(spinT); clearTimeout(bannerT); $('banner').replaceChildren(); document.body.classList.remove('annonce'); setMood('plateau'); render(); break;
    case 'rideau': ecran.fermer(0.55); sfx('rideau'); break;
    case 'storm': case 'eruption': banner(m.title, m.sub, 1700); world.shake = 1.2; sfx('boom');
      if (m.e === 'eruption' && world.board.crater) for (let i = 0; i < 4; i++) setTimeout(() => world.burst(world.comet.position.clone().set(0, 10, 0), '#ff8a2b', 40), i * 260); break;
    case 'banner': banner(m.title, m.sub, 1700); break;
    case 'emote': if (emotes.possible() && world.emote(m.pid, m.nom) && m.nom === 'moquer') voix(p, 'rire'); break;
    case 'start': if (world.board.brume) { world.intro = performance.now() + 3400; clearTimeout(bannerT); $('banner').replaceChildren(logo(m.map, MAPS.find((x) => x.id === m.map)?.name)); bannerT = setTimeout(() => $('banner').replaceChildren(), 3300); } else banner('C’est parti !', MAPS.find((x) => x.id === m.map).name, 2600); sfx('win'); break;
  }
}
world.choisir = (pid, n) => say('choix', { pid, n }); // endroit désigné dans un mini-jeu, à la souris ou au clavier
// Petites phrases du mini-jeu en cours (qui a poussé qui).
world.note = (text, color) => { const el = h('div', { c: color }, text); $('notes').append(el); while ($('notes').children.length > 3) $('notes').firstChild.remove(); setTimeout(() => el.remove(), 2600); };
// Scènes animées (regie.js) : textes, puis bouton d'action ou clic pour passer.
const ecran = creerEcran(h, (p) => face(p), image), regie = new Regie(world, ecran, sfx), pie = creerPie(regie, { player, face: (p) => face(p), moi: (pid) => mine.has(pid), dev: (pid) => devs[pid] || 'auto', appui: (pid) => say('pie', { pid }) }); world.sort = new Sort(world, { sfx, mien: (pid) => mine.has(pid), dev: (pid) => devs[pid] || 'auto', carte: () => { if (world.overview) { world.overview = false; render(); } }, musique: setMood, voix: (pid, m) => voix(player(pid), m, { fort: true }), choisir: (v) => { const i = ask?.kind === 'sort' ? ask.options.findIndex((o) => o.v === v) : -1; if (i >= 0) choose(i); return i >= 0; }, dire: (b) => say('sortVa', { b }) }); let avantLui, arriveA = -1e9, vuA = 0, passes = null;
const provoque = (ms) => { const l = (mini?.who ?? []).map(player).filter(parle); setTimeout(() => { if (screen === 'mini') voix(l[Math.floor(Math.random() * l.length)], 'provocation', { chance: 0.6 }); }, ms); };
const genreMini = (m) => (m.kind === 'turn' ? `${FORMATS[MINIS[m.id].format]}${m.double ? ' : gains doublés' : ''}` : { vs: `${m.pot} pièces à partager`, duel: `${m.stake} pièces en jeu`, baron: 'Tiens 22 secondes ou paie 10 pièces', objet: 'Case Objet' }[m.kind]);
const infosMini = (m) => ({ id: m.id, nom: MINIS[m.id].name, cri: { vs: 'VS !', duel: 'Duel !', baron: 'Épreuve !', objet: 'Case Objet' }[m.kind] ?? 'Mini-jeu !', genre: genreMini(m), equipes: m.teams, duel: m.who.length === 2 && !m.teams, gens: m.who.map(player).filter(Boolean) });
function infosFin(m) {
  const gens = m.gagnants.map(player).filter(Boolean), noms = gens.map((p) => p.name), equipe = MINIS[m.id].format === 'equipes' && mini?.teams;
  const phrase = m.egalite && gens.length > 1 ? 'Égalité !' : equipe ? `L’équipe ${['orange', 'bleue'][equipe[gens[0]?.pid]]} gagne !` : noms.length > 3 ? `${noms.length} gagnants !` : noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)} gagnent !` : `${noms[0] ?? 'Personne ne'} gagne !`;
  return { gens, egalite: m.egalite, equipes: equipe, phrase, voix: () => { for (const p of gens) voix(p, 'gagne-mini-jeu', { fort: true }); } };
}
// Qui peut passer : le joueur dont c'est le tour, ou tout le monde ensemble. L'entrée d'un mini-jeu ne se passe pas ; sa fin, seulement après un moment, car on martèle encore les touches.
const passable = () => { const s = regie.s; if (!s || !mine.size || ['entree', 'pie'].includes(s.nom) || s.t < (s.nom === 'fin' ? 1.8 : 0.6) || s.t > s.duree - 0.5 || (s.saut !== null && s.t > s.saut)) return false; const a = s.nom === 'tour' && player(st.active); return !a || a.bot || a.away || a.cid === me; };
// Croisement : la souris ou le doigt choisit une flèche du plateau.
const flecheSous = (e) => (screen === 'board' && ask?.kind === 'path' && mine.has(ask.pid) && !helpOpen() && !e.target.closest?.('button, a, input, select, textarea, #help') ? world.fleches.sous(e.clientX, e.clientY) : -1);
addEventListener('pointermove', (e) => { const i = flecheSous(e); document.body.style.cursor = i >= 0 ? 'pointer' : ''; if (i >= 0 && i !== cur) { cur = i; sfx('move'); plateau.marquer(); } });
addEventListener('pointerdown', (e) => { const i = flecheSous(e); if (i >= 0) { document.body.style.cursor = ''; choose(i); } });
// Playtest : on touche une case du plateau, ou de la carte, pour tomber dessus.
const caseSous = (e) => (screen === 'board' && banc.libre && !world.overview && !helpOpen() && !e.target.closest?.('button, a, input, select, textarea, #help, #playtest, #corner') ? world.caseSous(e.clientX, e.clientY) : -1);
let survol = -1; addEventListener('pointermove', (e) => { if (!banc.libre && survol < 0) return; const i = caseSous(e); if (i === survol) return; survol = i; document.body.style.cursor = i >= 0 ? 'pointer' : ''; world.point(i >= 0 ? i : null); });
addEventListener('pointerdown', (e) => { const i = caseSous(e); if (i >= 0) world.touche(i); });
world.touche = (node) => { if (!banc.libre) return; survol = -1; document.body.style.cursor = ''; world.point(null); banc.lancer({ node }); };
// Coup du sort : un appui fait sauter le joueur ; un clic ou un doigt sur un autre bloc l'y envoie, ailleurs il saute.
const frapper = () => world.sort.appuie();
addEventListener('pointerdown', (e) => { if (screen === 'board' && ask?.kind === 'sort' && mine.has(ask.pid) && !helpOpen() && !e.target.closest?.('button, a, input, select, textarea, #help')) { const b = world.sort.sousDoigt(e.clientX, e.clientY); if (b === null) frapper(); else world.sort.bouge(b); } });
let demande = null; const passer = () => { if (passable() && demande !== regie.s) { demande = regie.s; say('passer'); } };
const aidePasser = () => { if (!regie.s) { passes = null; return; } ecran.aide(passable() ? (demande === regie.s ? `On attend les autres${passes ? ` : ${passes.vus} sur ${passes.sur}` : '…'}` : regie.nom === 'tuto' ? 'ou clic : suite' : 'ou clic : passer') : null, passable() && demande !== regie.s ? devs[Math.min(...mine)] || 'auto' : null); };
addEventListener('pointerdown', (e) => { if (!e.target.closest?.('button, a, input, select, textarea, #help, .bilan') && !pie.tape()) passer(); });
let bannerT;
function banner(title, sub, ms = 1600, color, bas = false) {
  clearTimeout(bannerT);
  $('banner').replaceChildren(h(bas ? 'div.bas' : 'div', {}, h('strong', color ? { style: `color:${color}` } : {}, title), sub ? h('em', {}, sub) : null));
  bannerT = setTimeout(() => $('banner').replaceChildren(), ms);
}
const chance = new Chance({ sfx, tete: (pid) => world.project(world.headOf(pid)) }); // case Chance : la petite roue
// Roulette : la surbrillance ralentit et s'arrête sur le choix du serveur.
let spinT;
function spin(m) {
  clearTimeout(bannerT); clearTimeout(spinT);
  const cells = m.labels.map((l) => h('span', {}, l)); $('banner').replaceChildren(h('div.spin', {}, h('strong', {}, m.title), h('div.cells', {}, cells)));
  const n = cells.length, total = n * Math.max(2, Math.ceil(16 / n)) + m.i; let k = 0;
  const next = () => {
    cells.forEach((c, i) => c.classList.toggle('on', i === k % n));
    if (k === total) { cells[m.i].classList.add('won'); sfx('item'); bannerT = setTimeout(() => $('banner').replaceChildren(), 1000); return; }
    if (k % 2 === 0) sfx('move'); k++; spinT = setTimeout(next, 30 + 210 * (k / total) ** 4);
  };
  next();
}
function standing(m) {
  clearTimeout(bannerT); sfx('win');
  $('banner').replaceChildren(h('div.classement', {}, h('strong', {}, m.title), h('ol.rank.standing', {}, m.rank.map((r) => { const p = player(r.pid); return p && h(`li${mine.has(r.pid) ? '.moi' : ''}`, { c: COLORS[p.color] }, medaille(r.place), face(p), h('span.name', {}, p.name), h('span.val.num', {}, comet(), String(r.comets)), h('span.val.num', {}, h('i.coin'), String(r.coins))); }))));
  bannerT = setTimeout(() => $('banner').replaceChildren(), 4900);
}
function float(pid, delta) {
  const [x0, y] = world.project(world.headOf(pid)), x = x0 + (world.sort.actif ? 165 : 0), el = h(`div.float${delta < 0 ? '.neg' : '.plus'}`, { style: `left:${x}px;top:${y}px` }, `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`, delta > 0 ? h('i.coin') : null);
  $('floats').append(el); setTimeout(() => el.remove(), 1500);
}
// Gain : une pièce tombe pour chaque pièce gagnée ; le « + » n'arrive qu'à la dernière. Une phrase qui donne le nombre attend aussi la fin.
function gagner(m, p) {
  const tot = m.title && !/\d/.test(m.title); if (tot) banner(m.title, '', attente(m.delta, true) * 1000, null, true); let bruit = 0;
  world.gains.verse(m.pid, m.delta, {
    tinte: () => { plateau.bourse(m.pid); const now = performance.now(); if (now - bruit > 70) { bruit = now; sfx('coin'); } },
    fini: () => { if (m.title && !tot) banner(m.title, '', 1400, null, true); float(m.pid, m.delta); sfx('or'); world.burst(world.headOf(m.pid), '#ffd23f', 14, 0.7); voix(p, 'pieces', { chance: 0.6 }); },
  });
}
const left = (n) => plateau.restent(n); world.des.sfx = sfx; world.des.reste = left;
function countdown(n) { for (let i = 0; i <= n; i++) setTimeout(() => { if (screen === 'mini') { ecran.compte(n - i); sfx(i === n ? 'go' : 'tick'); } }, i * 1000); }

// ---------- Manettes et clavier ----------
let plusieurs = false, principal = null; // principal : appareil du premier joueur de cet écran
const attendus = []; // manettes qui viennent de demander à jouer
function assignDevices() {
  const list = [...mine]; for (const k of Object.keys(devs)) if (!mine.has(+k)) delete devs[k];
  if (list.length === 1) { devs[list[0]] = plusieurs ? 'auto' : devs[list[0]] ?? 'auto'; plusieurs = false; return; } plusieurs = list.length > 1;
  // À plusieurs sur l'écran : le premier garde l'appareil qu'il utilise, puis les manettes branchées passent avant le second clavier.
  const pads = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `g${i}`), la = (d) => !!navigator.getGamepads?.()[+d[1]], ordre = [...(appareil() !== 'clavier' ? [appareil()] : []), ...attendus.splice(0), 'k1', ...pads.filter(la), 'k2', ...pads];
  for (const pid of list) if (!devs[pid] || devs[pid] === 'auto') devs[pid] = ordre.find((d) => !Object.values(devs).includes(d));
}
const slot = (now) => Math.floor((now - askAt) / 120) % ask.options.length; // part de la roue sous le repère
function choose(i) { const o = ask?.options[i]; if (!o || o.off || !mine.has(ask.pid)) return; sfx('ok'); say('answer', { id: ask.id, v: o.v }); }
const REPOS = { x: 0, z: 0, a: false, saut: false, b: false }, repos = {};
function poll(now) {
  if (tapped.size && !/^(INPUT|SELECT)$/.test(document.activeElement?.tagName)) principal = 'clavier';
  for (const g of lirePads(now)) { // manettes hors du jeu lui-même : menus, carte et règles
    if (menuPause.manette(g)) continue;
    if (emotes.manette(g)) continue;
    const menu = screen === 'home' || screen === 'lobby' || screen === 'end' || bilan() || ((banc.libre || atelier.ouvert) && !world.overview), d = `g${g.i}`; if (g.x && menu) menus.tourner(g.x * 0.05);
    if (g.b.includes(5) && screen === 'lobby' && !Object.values(devs).includes(d) && (mine.size > 1 || (principal && principal !== d))) { // une autre manette demande à jouer sur cet écran
      if (st.players.length < 8) { const un = Math.min(...mine); if (devs[un] === 'auto') devs[un] = principal === 'clavier' ? 'k1' : principal; attendus.push(d); say('addLocal', {}); sfx('ok'); } continue;
    }
    if (g.b.some((k) => k !== 5) || g.dir) principal = mine.size > 1 ? principal : d;
    if (g.b.includes(8)) help.toggle(st, { onglet: ['intro', 'mini'].includes(screen) ? 'mini' : 'base' });
    else if (helpOpen()) { if (g.b.includes(1)) help.toggle(st); else if (g.dir || g.b.includes(0)) naviguer([help], { dir: g.dir, appuie: g.b.includes(0) }); }
    else if (menu) { if (g.b.includes(1)) menus.retour(); else if (g.b.includes(3)) menus.casier(); else if (g.dir || g.b.includes(0)) { if (naviguer([$('ui'), $('playtest'), $('atelier'), $('corner')], { dir: g.dir, appuie: g.b.includes(0) })) sfx('move'); } }
    else if (g.b.includes(1) && regie.nom === 'tuto') finTuto();
    else if (g.b.includes(3)) voirCarte();
  }
  emotes.tic(); const dz = Math.min(50, now - (poll.avant ?? now)); poll.avant = now; if (screen === 'board' && !helpOpen() && !emotes.ouvert) { const y = gachettes(); if (y) world.molette(y * dz * 1.1); } // R2 : plus près ; L2 : plus loin
  for (const pid of mine) {
    const vrai = read(devs[pid] || 'auto'), pret = readReady(devs[pid] || 'auto'), fleches = taps(devs[pid] || 'auto'); if (menuPause.ouvert) repos[pid] = true; else if (repos[pid] && !vrai.a && !vrai.b && !pret) repos[pid] = false; // menu ouvert : commandes au repos, jusqu'à ce que le bouton qui l'a fermé soit relâché
    const r = repos[pid] ? REPOS : vrai, p = prev[pid] || { x: 0, z: 0, a: false }, hit = r.a && !p.a && !emotes.occupe;
    const dx = Math.abs(r.x) > 0.5 && Math.abs(p.x) <= 0.5 ? Math.sign(r.x) : 0;
    if (screen === 'board' && ask?.pid === pid && now - askAt > 250 && !helpOpen() && !emotes.ouvert && !plateau.ajout) {
      if (ask.kind === 'path') { const dz = Math.abs(r.z) > 0.5 && Math.abs(p.z) <= 0.5 ? Math.sign(r.z) : 0, i = dx || dz ? world.fleches.vers(dx, dz, cur) : cur; if (i !== cur) { cur = i; sfx('move'); plateau.marquer(); } }
      else if (dx && ask.kind === 'sort') world.sort.decale(dx);
      else if (dx && ask.kind !== 'wheel') { const n = ask.options.length; do cur = (cur + dx + n) % n; while (ask.options[cur].off); sfx('move'); plateau.marquer(); }
      if (hit) { if (ask.kind === 'path' && world.overview) voirCarte(); else if (ask.kind === 'sort') frapper(); else choose(cur); } // carte ouverte : on revient d'abord aux flèches
    }
    if (hit && regie.active && !helpOpen() && !pie.tape(pid)) passer();
    const go = !repos[pid] && pret; if (screen === 'intro' && go && !was[pid] && !(regie.nom === 'annonce') && !helpOpen() && !st.ready?.includes(pid)) { sfx('ok'); say('ready', { pid }); } was[pid] = go;
    if (world.arena?.commande && !helpOpen() && (screen === 'mini' || (screen === 'intro' && mini?.practice))) { const dz = Math.abs(r.z) > 0.5 && Math.abs(p.z) <= 0.5 ? Math.sign(r.z) : 0; if (dx || dz || hit) world.arena.commande(pid, dx, dz, hit); }
    if (MINIS[mini?.id]?.qte && (screen === 'mini' || (screen === 'intro' && mini.practice))) { for (const d of fleches) { const ok = !repos[pid] && !helpOpen() && world.arena?.touche?.(pid, d); if (ok) say('touche', { pid, d, q: ok.q }); } } // q : instant de l'appui, pour les jeux de rythme
    else if (screen === 'mini' || (screen === 'intro' && mini?.practice)) {
      const q = (v) => Math.round(v * 8) / 8, s = sent[pid] || { at: 0 }, x = q(r.x), z = q(r.z), deux = !!MINIS[mini?.id]?.coup, a = deux ? r.saut : r.a, b = deux && r.b, e = MINIS[mini?.id]?.equilibre && r.e ? r.e.map(q) : undefined, penche = e?.join(); // deux boutons : sauter et frapper ; e : stick droit des jeux d'équilibre
      if (a && !s.a) { world.appui(pid); if (/saut/i.test(MINIS[mini?.id]?.action)) voix(player(pid), 'saut', { chance: 0.3 }); } if (a !== s.a || b !== s.b || ((x !== s.x || z !== s.z || penche !== s.penche) && now - s.at > 40)) { say('in', { pid, x, z, a, b, e }); sent[pid] = { x, z, a, b, penche, at: now }; }
    } else delete sent[pid];
    prev[pid] = r;
  }
  if (ask?.kind === 'wheel' && screen === 'board' && mine.has(ask.pid)) { const k = slot(now); if (k !== cur) { cur = k; plateau.marquer(); sfx('move'); } }
  plateau.tic(); aidePasser(); endPoll();
}
const finTuto = () => { if (st?.tuto && st.host === me) say('finTuto'); }; ecran.quand(finTuto, () => st?.host === me); // l'hôte seul arrête le tuto
const voirCarte = () => { if (screen === 'board' && !atelier.ouvert && !st?.tuto && !st?.voyage && !world.sort.actif) { world.overview = !world.overview; render(); } };
addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) voirCarte(); });
// Molette : approcher ou éloigner la caméra du plateau, à tout moment. Une liste qui défile garde la molette pour elle.
const defile = (e) => { for (let o = e.target; o instanceof Element && o !== document.body; o = o.parentElement) if (o.scrollHeight > o.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(o).overflowY)) return true; return false; };
addEventListener('wheel', (e) => { if (screen !== 'board' || !world.zoomable || helpOpen() || defile(e)) return; e.preventDefault(); world.molette(Math.max(-240, Math.min(240, e.deltaY * (e.deltaMode ? 33 : 1)))); }, { passive: false });
addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
const bilan = () => screen === 'mini' && !!seenResults && !!st?.essai; // après un essai : l'avis et le choix de la suite, comme un menu
setInGame(() => st && st.phase !== 'lobby' && st.phase !== 'end' && !bilan());

// ---------- Écrans ----------
// Ce que les écrans (interface/) lisent et changent ici.
const G = {
  get st() { return st; }, get me() { return me; }, get mine() { return mine; }, get mini() { return mini; }, get ask() { return ask; }, get askAt() { return askAt; }, get ecran() { return screen; }, get faits() { return faits; }, get marques() { return marques; }, get erreur() { return error; }, get perso() { return monPerso; }, get couleur() { return maCouleur; },
  get resultats() { return !!seenResults && mini?.kind !== 'objet' && !world.arena?.tient; }, get cur() { return cur; }, set cur(i) { cur = i; }, get nom() { return myName; }, set nom(v) { myName = v; localStorage.setItem('pseudo', v); },
  world, devs, player, say, choose, choisirPerso, choisirCouleur, choisirKart, choisirStyle, styleDe, render: () => render(), dev: (pid) => devs[pid] || 'auto', face: (p) => face(p),
};
const plateau = creerPlateau(G), jeu = creerJeu(G), menus = creerMenus(G), emotes = creerEmotes(G, { bloque: () => helpOpen() }), avis = creerAvis(G), banc = creerPlaytest(G, { carte: () => voirCarte(), atelier: () => atelier }), atelier = creerAtelier(G, world.atelier);
function render() {
  const keep = document.activeElement?.dataset?.k, ui = $('ui');
  const typed = keep && document.activeElement.value;
  avis.surveiller(bilan() ? seenResults : null); if (!st) apercu(); if (!['intro', 'mini', 'end'].includes(screen)) world.panel = ''; /* pas de panneau de mini-jeu : la scène reprend toute la largeur */ const el = ({ home: menus.accueil, lobby: menus.salon, board: plateau.maj, intro, mini: play, end: finale }[screen] || menus.accueil)(); // le plateau garde le même élément : seul ce qui change bouge
  if (screen !== 'board') plateau.oublier(); if (ui.firstChild !== el || ui.children.length > 1) ui.replaceChildren(el);
  if (keep) { const el = ui.querySelector(`[data-k="${keep}"]`); if (el) { if (el.tagName === 'INPUT') el.value = typed; el.focus(); } }
  for (const b of ui.querySelectorAll('.lobby button, .home button')) b.dataset.k ??= (b.getAttribute('aria-label') || b.textContent).slice(0, 40); if (keep && !typed && document.activeElement === document.body) ui.querySelector(`[data-k="${CSS.escape(keep)}"]`)?.focus();
  document.body.classList.toggle('salon', screen === 'lobby' || screen === 'home' || !st); document.body.classList.toggle('en-plateau', screen === 'board'); document.body.classList.toggle('en-jeu', screen === 'mini' || screen === 'intro'); majCoin(); emotes.maj(); banc.maj(); atelier.maj(); if (screen === 'board') plateau.choix(); else world.point(null); if (lastSnap && (screen === 'mini' || screen === 'intro')) drawClock(lastSnap);
}
const face = (p) => h('img.tete', { src: world.portrait(p.color, p.perso), alt: '', c: COLORS[p.color] });
// Avant d'entrer dans un salon : on voit déjà son personnage, avec sa tenue.
function apercu() { world.setState({ phase: 'lobby', settings: { map: world.board?.map.id ?? 'brumebourg' }, players: [{ pid: 0, name: myName, color: maCouleur, perso: monPerso, style: styleDe(monPerso) }], active: null, comet: null, closed: null, usedVs: [], turn: 0 }, new Set([0])); }
function choisirPerso(p, id) {
  if (!st || p.pid === Math.min(...mine)) { monPerso = id; localStorage.setItem('perso', id); } if (st) say('perso', { pid: p.pid, perso: id, style: styleDe(id) }); else render(); sfx('ok');
  const ami = PERSOS.find((q) => q.id === id); if (ami) { preparerVoix([{ perso: id }]); voix({ pid: p.pid, perso: id }, 'presentation', { fort: true }); if (st && /^Joueur \d+$/.test(p.name)) say('rename', { pid: p.pid, name: ami.nom }); }
}
// Un réglage du casier : { demarche }, { favori } ou { roue }, gardé pour ce skin.
function choisirStyle(p, change) { p.style = regleStyle(p.perso, change); if (st) { for (const pid of mine) { const q = player(pid); if (q.perso === p.perso) say('style', { pid, style: p.style }); } } else render(); sfx('ok'); }
function choisirKart(p, id) { if (p.pid === Math.min(...mine)) localStorage.setItem('kart', id); say('kart', { pid: p.pid, kart: id }); sfx('ok'); }
function choisirCouleur(p, c) {
  if ((p.perso ?? null) === null) { if (st) say('perso', { pid: p.pid, perso: `c${p.color}` }); if (!st || p.pid === Math.min(...mine)) localStorage.setItem('perso', monPerso = `c${p.color}`); } // la couleur change, pas l'allure
  if (!st || p.pid === Math.min(...mine)) { maCouleur = c; localStorage.setItem('couleur', c); } if (st) say('color', { pid: p.pid, color: c }); else render(); sfx('ok');
}
const ranked = () => { const v = (p) => p.comets * 1e4 + p.coins; return new Map(st.players.map((p) => [p.pid, 1 + st.players.filter((q) => v(q) > v(p)).length])); };
function intro() {
  world.panel = 'essai'; if (!mini) return h('div');
  const regle = st.essai && st.host === me ? h('div.essai', {}, h('div.seg', {}, h('button.pick', { 'aria-label': 'Un joueur de moins', onclick: () => tune({ total: st.players.length - 1 }) }, '−'), h('b', {}, `${st.players.length} joueurs`), h('button.pick', { 'aria-label': 'Un joueur de plus', onclick: () => tune({ total: st.players.length + 1 }) }, '+')), h('div.seg', {}, ['Tranquilles', 'Normaux', 'Coriaces'].map((l, i) => h('button.pick', { 'aria-pressed': st.settings.level === i, onclick: () => tune({ level: i }) }, l))), h('button.link', { onclick: () => { menus.galerie(); say('quitter'); } }, 'Tous les mini-jeux')) : null;
  return jeu.essai({ regle, retard: Math.max(-9, (arriveA - performance.now()) / 1000) });
}
const tune = (o) => say('regler', o);
const depuis = (s) => (s - (performance.now() - vuA) / 1000).toFixed(3); // animation reprise au bon endroit quand l'écran est redessiné
function play() {
  if (bilan()) { menus.galerie(); const objet = mini?.kind === 'objet'; world.panel = !objet && world.arena?.modele ? 'resultats' : ''; return h('div.center.cote', {}, h('div.bilan', {}, (objet ? jeu.objet(seenResults) : jeu.resultats(seenResults, depuis)).firstChild, avis.panneau(seenResults))); }
  if (seenResults && mini?.kind === 'objet') return jeu.objet(seenResults);
  if (seenResults) { world.panel = world.arena?.modele ? 'resultats' : ''; return jeu.resultats(seenResults, depuis); }
  world.panel = ''; return jeu.manche();
}
function drawClock(s) {
  const clock = jeu.cadran; if (!clock?.isConnected || !mini) return;
  if (mini.id === 'prout') { clock.hidden = s.x.s > 0 || !!world.arena?.arrive; s = { ...s, time: Math.max(0, 20 - s.x.T) }; } // pas de chrono pendant les scènes
  if (mini.id === 'vent') { clock.hidden = !!world.arena?.arrive; s = { ...s, time: Math.max(0, 60 - s.x.t) }; }
  if (mini.id === 'volee') clock.hidden = !!world.arena?.arrive;
  if (mini.id === 'extincteur') { clock.hidden = s.x.s > 0 || !!world.arena?.arrive; s = { ...s, time: Math.max(0, (s.x.e ? 4 : 6.5) - s.x.T) }; } // le chrono ne sert que pour secouer
  if (mini.id === 'bain') { clock.hidden = s.x.g >= 0; s = { ...s, time: Math.max(0, s.x.r >= 0 ? s.x.r : 120 - s.x.t) }; } // après la première arrivée : le temps laissé aux autres
  if (mini.id === 'lucioles') { clock.hidden = s.x.g >= 0 || !!world.arena?.arrive; s = { ...s, time: s.x.r }; }
  if (mini.id === 'panne') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'caddie') clock.hidden = true; // les six rayons prennent sa place
  if (mini.id === 'tonneaux') clock.hidden = true; // le temps restant est écrit au milieu, seulement quand il faut choisir
  if (mini.id === 'peluches') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'menteur') clock.hidden = s.x.g >= 0 || s.x.s[0] === 2 || !!world.arena?.arrive;
  if (mini.id === 'beton') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'livraison') clock.hidden = s.x.f >= 0 || !!world.arena?.arrive;
  if (mini.id === 'nez') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'canons') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'transat') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'fiente') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'fromage') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'ascenseur') clock.hidden = s.x.g >= 0 || s.x.d >= 0 || !!world.arena?.arrive;
  if (mini.id === 'perruque') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'trone') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'rot') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'moches') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'metro') clock.hidden = true; // le combo et les points sont sur la partition
  if (mini.id === 'liane') clock.hidden = true; // les pastilles des joueurs prennent sa place
  if (mini.id === 'slip') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'foudre') clock.hidden = s.x.g >= 0 || !!world.arena?.arrive;
  if (mini.id === 'chat') { clock.hidden = s.x.g >= 0 || !!world.arena?.arrive; s = { ...s, time: s.x.r }; }
  if (mini.id === 'course') { clock.hidden = s.x.g >= 0 || !!world.arena?.arrive; s = { ...s, time: Math.max(0, s.x.r >= 0 ? s.x.r : 45 - s.x.t) }; } // après le premier arrivé : le temps laissé aux autres
  if (mini.id === 'pipi') { clock.hidden = s.x.s > 0 || !!world.arena?.arrive; s = { ...s, time: Math.max(0, 50 - s.x.T) }; } // pas de chrono pendant les scènes
  if (mini.id === 'cache') { clock.hidden = ![0, 3].includes(s.x.s) || !!world.arena?.arrive; s = { ...s, time: Math.max(0, CACHE.DUREE[s.x.s] - s.x.T) }; } // le chrono sert à se cacher et à chercher
  if (mini.id === 'hockey') { clock.hidden = !!world.arena?.film?.() || (s.x.s === 3 && s.x.S > 1.4); s = { ...s, time: s.x.r }; }
  const more = { menteur: () => world.arena?.info?.() ?? '', peluches: () => world.arena?.info?.() ?? '', panne: () => world.arena?.info?.() ?? '', livraison: () => world.arena?.info?.() ?? '', beton: () => world.arena?.info?.() ?? '', nez: () => world.arena?.info?.() ?? '', transat: () => world.arena?.info?.() ?? '', canons: () => world.arena?.info?.() ?? '', fiente: () => world.arena?.info?.() ?? '', fromage: () => world.arena?.info?.() ?? '', ascenseur: () => world.arena?.info?.() ?? '', perruque: () => world.arena?.info?.() ?? '', trone: () => world.arena?.info?.() ?? '', rot: () => world.arena?.info?.() ?? '', moches: () => world.arena?.info?.() ?? '', slip: () => world.arena?.info?.() ?? '', hockey: () => (s.x.o ? 'But en or !' : 'Le premier à 3 buts gagne'), bain: () => world.arena?.info?.() ?? '', course: () => world.arena?.info?.() ?? '', chat: () => world.arena?.info?.() ?? '', lucioles: () => world.arena?.info?.() ?? '', cache: () => (s.x.s === 0 ? `Déjà prêts : ${s.x.c.filter((c) => c[1]).length} sur ${s.x.c.length}` : `Trouvés : ${s.x.c.filter((c) => c[2]).length} sur ${s.x.c.length}`), pipi: () => world.arena?.info?.() ?? '', vent: () => 'Le plus de points gagne', volee: () => `Tour ${s.x.r + 1} sur ${s.x.m} · chacun son tour`, extincteur: () => 'Martèle pour secouer !', boule: () => (s.x.f ? `Elle est en feu ! Encore debout : ${s.p.filter((p) => p[5]).length}` : `Encore debout : ${s.p.filter((p) => p[5]).length}`), bousculade: () => (s.x.w ? 'L’anneau rouge va tomber !' : `Encore debout : ${s.p.filter((p) => p[5]).length}`), dalles: () => (s.x.r ? `Les dalles repoussent encore ${s.x.r} s` : `Plus rien ne repousse ! Encore debout : ${s.p.filter((p) => p[5]).length}`), pluie: () => (s.x.f ? 'Averse d’or !' : `Averse d’or dans ${Math.max(0, Math.ceil(s.time - 10))} s`), page: () => `Encore en jeu : ${s.p.filter((p) => p[5]).length}`, rayon: () => `Encore debout : ${s.p.filter((p) => p[5]).length}`, foudre: () => world.arena?.info?.() ?? '', carillon: () => (s.x.s === 0 ? `Écoute : ${s.x.l} cloches` : s.x.s === 1 ? 'À toi !' : 'Suite réussie'), mouettes: () => (s.x.s === 0 ? `Vol ${s.x.r} sur 3 : compte les mouettes` : s.x.s === 1 ? 'Combien de mouettes ?' : `Il y en avait ${s.x.n}`), canonnier: () => `Encore debout : ${s.x.l}`, veilleur: () => `${player(s.x.s)?.name} : ${['a le dos tourné', 'va se retourner !', 'regarde !'][s.x.k]} · ${s.x.h} sur ${s.x.n} arrivés`, ballon: () => (s.x.o ? 'Égalité : le prochain but gagne !' : 'Premier à trois buts'), haies: () => s.x.l.map(([pid, l]) => `${player(pid)?.name} : longueur ${l}/3`).join(' · ') }[mini.id];
  jeu.chrono(s, { nom: screen === 'intro' ? 'Entraînement' : MINIS[mini.id].name, temps: screen === 'intro' ? null : ['volee', 'foudre', 'slip', 'moches'].includes(mini.id) ? 1 : s.time, info: more?.(), ...(mini.id === 'panne' && { texte: `${Math.max(0, Math.ceil(45 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 45) }), ...(mini.id === 'peluches' && { texte: `${Math.max(0, Math.ceil(45 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 45) }), ...(mini.id === 'menteur' && { texte: `${Math.max(0, Math.ceil(s.x.s[2] - s.x.s[1]))}`, part: Math.max(0, 1 - s.x.s[1] / s.x.s[2]) }), ...(mini.id === 'beton' && { texte: `${Math.max(0, Math.ceil(45 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 45) }), ...(mini.id === 'livraison' && { texte: s.x.m ? 'OR' : `${Math.max(0, Math.ceil(60 - s.x.t))}`, part: s.x.m ? 1 : Math.max(0, 1 - s.x.t / 60) }), ...(mini.id === 'nez' && { texte: `${s.x.f[2]}`, part: 1 }), ...(mini.id === 'canons' && { texte: `${Math.max(0, Math.ceil(60 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 60) }), ...(mini.id === 'transat' && { texte: `${Math.max(0, Math.ceil(58 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 58) }), ...(mini.id === 'fiente' && { texte: `${Math.max(0, Math.ceil(45 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 45) }), ...(mini.id === 'fromage' && { texte: `${Math.max(0, Math.ceil(45 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 45) }), ...(mini.id === 'ascenseur' && { texte: `${Math.ceil(s.x.r)}`, part: s.x.f }), ...(mini.id === 'perruque' && { texte: `${Math.ceil(s.x.r)}`, part: Math.min(1, s.x.r / 6.5) }), ...(mini.id === 'trone' && { texte: `${Math.max(0, Math.ceil(60 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 60) }), ...(mini.id === 'rot' && { texte: `${Math.max(0, Math.ceil(45 - s.x.t))}`, part: Math.max(0, 1 - s.x.t / 45) }), ...(mini.id === 'moches' && { texte: `${s.x.r}/6`, part: s.x.r / 6 }), ...(mini.id === 'slip' && { texte: `${s.x.r}/3`, part: s.x.r / 3 }), ...(mini.id === 'foudre' && { texte: `${s.x.r}/8`, part: s.x.r / 8 }), ...(mini.id === 'volee' && { texte: `${world.arena?.ballon ?? 1}/10`, part: (world.arena?.ballon ?? 1) / 10 }) });
}
function finale() { world.panel = 'fin'; return end ? jeu.finale(end) : h('div'); }

const help = buildHelp(h), helpOpen = () => !help.hidden || menuPause.ouvert; document.body.append(help); // règles ou menu ouverts : le jeu ne reçoit plus rien
// ---------- Menu (Échap, Options) ----------
let fige = false; // partie en pause : l'image s'arrête aussi
const menuPause = creerPause(G, { aide: { ouverte: () => !help.hidden, fermer: () => { if (!help.hidden) help.toggle(st); }, ouvrir: (onglet) => help.toggle(st, { onglet }) }, tuto: () => !!st?.tuto && regie.nom === 'tuto' && st.host === me, finTuto, essai: !!essai, quandChange: () => majCoin(),
  partir() { save('salon', null); if (essai) return void (location.href = '/'); if (ws?.readyState === 1) say('partir'); else sortir(); } });
// Salon quitté : on revient à l'accueil sans rien garder de la partie.
function sortir() {
  if (!st) return; event({ e: 'coupe' }); fermerCharge(); chargement.cacher(); file = null; fige = false; st = me = lastSnap = seenResults = mini = ask = end = null; mine = new Set(); error = ''; screen = 'home';
  document.body.classList.remove('en-tuto', 'en-voyage', 'annonce'); history.replaceState(null, '', location.pathname); ecran.ouvrir(0.6); setMood('calme'); render();
}
const majCoin = menus.coin({ carte: voirCarte, regles: () => help.toggle(st, { onglet: ['intro', 'mini'].includes(screen) ? 'mini' : 'base' }), muet: isMuted, menu: () => menuPause.ouvrir() });
if (/[?&]vue\b/.test(location.search)) window.monde = world; // réglages de caméra pendant les essais
compteur(world); render(); await chargement.etape('On allume les lumières…', 0.96); connect(); prechauffer();
let redessine = false; addEventListener('resize', () => { redessine = true; }); // la fenêtre change de taille pendant une pause : une image est refaite
let images = 0, last = performance.now();
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; poll(now); if (!fige || redessine) { world.frame(fige ? 1e-4 : dt); redessine = false; } menus.tic(); atelier.tic(); if (images < 3 && ++images === 3) chargement.ouvert(() => ecran.ouvrir(0.6, true)); } // la suite est demandée d'abord : une erreur dans une image ne fige pas le jeu
requestAnimationFrame(loop);

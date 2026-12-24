// Connexion au serveur, écrans et boucle d'affichage.
import { MAPS } from '/shared/maps.js';
import { COLORS, ITEMS, MINIS, FORMATS } from '/shared/content.js';
import { buildHelp } from './help.js';
import { World } from './world.js';
import { h, medaille } from './interface/commun.js';
import { creerPlateau } from './interface/plateau.js';
import { creerJeu } from './interface/jeu.js';
import { creerMenus } from './interface/menus.js';
import { logo } from './brume/logo.js';
import { comet, image } from './icones.js';
import { loadCarte } from './brume/carte.js';
import { compteur } from './compteur.js';
import { loadHumans } from './brume/humain.js';
import { loadPersos } from './brume/perso.js';
import { voix, preparerVoix } from './voix.js';
import { loadBousculade } from './arenes/bousculade.js';
import { loadDalles } from './arenes/dalles.js';
import { loadPluie } from './arenes/pluie.js';
import { loadPhare } from './arenes/phare.js';
import { loadCouleur } from './arenes/couleur.js';
import { loadPeinture } from './arenes/peinture.js';
import { loadProut } from './arenes/prout.js';
import { loadBoule } from './arenes/boule.js';
import { loadVent } from './arenes/vent.js';
import { loadVolee } from './arenes/volee.js';
import { loadExtincteur } from './arenes/extincteur.js';
import { loadHockey } from './arenes/hockey.js';
import { loadBain } from './arenes/bain.js';
import { loadCourse } from './arenes/course.js';
import { loadChat } from './arenes/chat.js';
import { loadLucioles } from './arenes/lucioles.js';
import { loadCache } from './arenes/cache.js';
import { CACHE } from '/shared/cache.js';
import { loadPipi } from './arenes/pipi.js';
import { read, readReady, taps, setInGame, endPoll } from './input.js';
import { Regie } from './regie.js';
import { creerEcran } from './regie-ecran.js';
import { sfx, unlock, toggleMute, isMuted, setMood } from './audio.js';

const $ = (id) => document.getElementById(id);

await document.fonts.load('40px "Lilita One"');
$('ui').replaceChildren(h('div.center', {}, h('div.panel', {}, h('h2', {}, 'Brumebourg arrive…'))));
await loadPersos();
await Promise.all([loadCarte(), loadHumans(), loadPipi(), loadBousculade(), loadDalles(), loadPluie(), loadPhare(), loadCouleur(), loadPeinture(), loadProut(), loadBoule(), loadVent(), loadExtincteur(), loadHockey(), loadBain(), loadCourse(), loadChat(), loadLucioles(), loadVolee(), loadCache()]).catch((e) => console.warn('Décor sculpté indisponible, version simple utilisée.', e));
const world = new World($('scene'), $('tags'));
let ws, st = null, me = null, screen = 'home', ask = null, mini = null, end = null, error = '', cur = 0, askAt = 0, seenResults = null, lastSnap = null;
let mine = new Set(); const devs = {}, prev = {}, sent = {}, was = {};
const forget = () => { for (const k of Object.keys(sent)) delete sent[k]; }; // nouvelle manche : les directions tenues sont renvoyées
const save = (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* stockage indisponible */ } };
const load = (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } };
let myName = localStorage.getItem('pseudo') || '', monPerso = localStorage.getItem('perso');
// Lien d'essai d'un seul mini-jeu : /?essai=bousculade&total=6&niveau=1&ecran=1
const url = new URLSearchParams(location.search), essai = url.has('essai') ? { id: url.get('essai'), total: +(url.get('total') || 6), level: +(url.get('niveau') || 1), ecran: +(url.get('ecran') || 1) } : null;
const say = (t, o = {}) => { if (ws?.readyState === 1) ws.send(JSON.stringify({ t, ...o })); };
const player = (pid) => st?.players.find((p) => p.pid === pid);

// ---------- Réseau ----------
function connect() {
  ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  ws.onopen = () => { const s = load('salon'); if (essai && !st) say('essai', { name: myName, perso: monPerso, ...essai }); else if (s) say('back', { ...s, name: myName, perso: monPerso }); };
  ws.onmessage = (m) => handle(JSON.parse(m.data));
  ws.onclose = () => { if (st) banner('Connexion perdue', 'Nouvelle tentative…', 2500); setTimeout(connect, 1500); };
}
let boot = null;
const relance = () => { if (!$('relance')) document.body.append(h('div', { id: 'relance', role: 'alert' }, 'Le jeu a été mis à jour : ferme la fenêtre noire, puis relance-le.')); };
const handle = (m) => ({
  hello() { if (boot && boot !== m.boot) return location.reload(); boot = m.boot; if (m.vieux) relance(); }, // serveur relancé : la page se recharge aussi
  joined() { me = m.cid; error = ''; save('salon', { code: m.code, cid: m.cid, secret: m.secret }); if (!essai) history.replaceState(null, '', `?salon=${m.code}`); },
  gone() { save('salon', null); if (essai) { st = null; return say('essai', { name: myName, perso: monPerso, ...essai }); } st = null; screen = 'home'; render(); },
  error() { error = m.text; if (st) banner(m.text, '', 2000); render(); },
  state() {
    const was = st?.phase, joueur = st?.active; st = m; if (m.active !== null && joueur !== undefined && joueur !== null && joueur !== m.active) avantLui = joueur; mine = new Set(m.players.filter((p) => p.cid === me).map((p) => p.pid));
    assignDevices(); world.setState(m, mine); preparerVoix(m.players);
    if (was !== m.phase) { if (m.phase === 'lobby') { mini = ask = end = null; regie.arreter(); } if (m.phase === 'board' ? !m.essai : m.phase !== 'intro' && m.phase !== 'mini') ecran.ouvrir(0.6); if (m.phase === 'board') { mini = null; seenResults = null; } document.activeElement?.blur(); }
    setMood({ lobby: 'calme', end: 'calme', board: 'plateau' }[m.phase] || world.arena?.musique || 'action'); screen = m.phase; render();
  },
  ask() { ask = m; cur = Math.max(0, m.options.findIndex((o) => !o.off)); askAt = performance.now(); if (mine.has(m.pid)) sfx('ok'); render(); },
  asked() { if (ask?.id === m.id) { ask = null; world.point(null); render(); } },
  mini() {
    const fresh = m.stage === 'intro' || m.count || mini?.id !== m.id || !world.arena || world.arena.id !== m.id; mini = m; seenResults = null; ask = null; lastSnap = m.snap; forget(); if (m.stage === 'intro' && m.practice === undefined) relance();
    if (m.annonce) { // du plateau au mini-jeu : la consigne n'apparaît qu'à l'ouverture du rideau
      document.body.classList.add('annonce'); render(); return regie.annonce(infosMini(m), () => { arriveA = performance.now() + 1950; if (mini !== m && mini?.stage !== 'intro') return; world.startMini({ ...m, snap: lastSnap ?? m.snap }); setMood(world.arena?.musique || 'action'); render(); }, m.annonce === 'objet');
    }
    regie.arreter(); if (fresh) world.startMini(m); else world.applySnap(m.snap); if (m.entree) regie.entree(infosMini(m)); else ecran.ouvrir(0.5);
    if (m.count && m.stage !== 'intro' && !m.entree) provoque(((m.lead || 0) + m.count) * 1000 + 700);
    setMood(world.arena?.musique || 'action');
    if (m.count && !m.entree) m.lead ? setTimeout(() => { if (mini?.count && screen === 'mini') countdown(m.count); }, m.lead * 1000) : countdown(m.count); render();
  },
  compte() { countdown(m.n); provoque(m.n * 1000 + 700); },
  passe() { if (m.fin) regie.passe(); else passes = m; },
  fin() { regie.fin(infosFin(m), m.court); },
  retry() { if (world.arena && screen === 'intro' && mini) { mini.snap = lastSnap = m.snap; forget(); world.startMini(mini, true); } },
  snap() { reagir(lastSnap, m); lastSnap = m; world.applySnap(m); if (mini?.id === 'pipi') world.arena?.lit?.(m.x); for (const f of m.fx || []) sfx({ zap: 'hit' }[f[0]] || f[0]); drawClock(m); },
  results() { seenResults = m; vuA = performance.now(); if (mini?.kind === 'objet') sfx('win'); else setTimeout(() => sfx('or'), 350 + m.results.length * 150); const pire = Math.max(...m.results.map((r) => r.place)); for (const r of m.results) if (r.place === pire && pire > 1) setTimeout(() => voix(player(r.pid), 'perd-mini-jeu', { fort: true }), 1500); for (const r of m.results) if (r.place === 1) { const p = world.people.get(r.pid); if (p) p.cheer = true; } render(); },
  end() { end = m; world.podium(m.rank); sfx('comet'); setTimeout(() => voix(player(m.rank[0].pid), 'gagne-partie', { fort: true }), 900); setTimeout(() => voix(player(m.rank.at(-1).pid), 'dernier', { fort: true }), 4800); render(); },
  ev() { event(m); },
}[m.t]?.());

// Réactions en plein mini-jeu : un coup reçu, une chute, et les autres qui rient.
function reagir(a, b) {
  if (!a?.p || !b?.p || a.p.length !== b.p.length) return;
  for (const q of b.p) { const v = a.p.find((o) => o[0] === q[0]); if (!v) continue; if (v[5] && !q[5]) { voix(player(q[0]), 'chute'); const l = b.p.filter((o) => o[0] !== q[0] && o[5]).map((o) => player(o[0])).filter((p) => p?.perso); voix(l[0], 'rire', { chance: 0.25 }); } else if (!v[6] && q[6]) voix(player(q[0]), 'coup'); }
}
function event(m) {
  const p = player(m.pid);
  switch (m.e) {
    case 'step': world.step(m.pid, m.node); sfx('hop'); left(m.left); break;
    case 'turn': if (p) regie.tour(p.pid, { p, moi: mine.has(p.pid), place: ranked().get(p.pid), comets: p.comets, coins: p.coins, dernier: st.last }, avantLui); voix(p, 'libre', { chance: 0.15 }); break;
    case 'roll': world.roll(m.pid, m.values); sfx('roll'); voix(p, 'de'); setTimeout(() => { left(m.total); if (m.plus) banner(`${m.values[0]} + ${m.plus} = ${m.total}`, '', 900); }, 1000); break;
    case 'spin': spin(m); break;
    case 'standing': standing(m); break;
    case 'coins': if (m.title) banner(m.title, '', 1300); if (m.delta) { float(m.pid, m.delta); sfx(m.delta > 0 ? 'coin' : 'lose'); if (m.delta > 0) voix(p, 'pieces', { chance: 0.6 }); else if (m.pid !== st.active) voix(p, 'vole'); } break;
    case 'item': banner(m.title, ITEMS[m.item].desc, 1600); sfx('item'); break;
    case 'warp': world.warp(m.moves, m.how); sfx('warp'); break;
    case 'focus': if (m.vol) { regie.vol(m.node, { de: m.de, vol: m.vol, texte: m.title, sous: m.sub }); break; } world.focusNode(m.node); banner(m.title, m.sub, 2400); sfx('item'); break;
    case 'comet': regie.achat(m.pid, { prise: m.prise, n: m.n, texte: m.title, sous: m.sub, carte: m.pid }); setTimeout(() => voix(p, 'etoile', { fort: true }), 1350); break;
    case 'rideau': ecran.fermer(0.55); sfx('rideau'); break;
    case 'storm': case 'eruption': banner(m.title, m.sub, 1700); world.shake = 1.2; sfx('boom');
      if (m.e === 'eruption' && world.board.crater) for (let i = 0; i < 4; i++) setTimeout(() => world.burst(world.comet.position.clone().set(0, 10, 0), '#ff8a2b', 40), i * 260); break;
    case 'banner': banner(m.title, m.sub, 1700); break;
    case 'start': if (world.board.brume) { world.intro = performance.now() + 3400; clearTimeout(bannerT); $('banner').replaceChildren(logo()); bannerT = setTimeout(() => $('banner').replaceChildren(), 3300); } else banner('C’est parti !', MAPS.find((x) => x.id === m.map).name, 2600); sfx('win'); break;
  }
}
world.choisir = (pid, n) => say('choix', { pid, n }); // endroit désigné dans un mini-jeu, à la souris ou au clavier
// Petites phrases du mini-jeu en cours (qui a poussé qui).
world.note = (text, color) => { const el = h('div', { c: color }, text); $('notes').append(el); while ($('notes').children.length > 3) $('notes').firstChild.remove(); setTimeout(() => el.remove(), 2600); };
// Scènes animées (regie.js) : textes, puis bouton d'action ou clic pour passer.
const ecran = creerEcran(h, (p) => face(p), image), regie = new Regie(world, ecran, sfx); let avantLui, arriveA = -1e9, vuA = 0, passes = null;
const provoque = (ms) => { const l = (mini?.who ?? []).map(player).filter((p) => p?.perso); setTimeout(() => { if (screen === 'mini') voix(l[Math.floor(Math.random() * l.length)], 'provocation', { chance: 0.6 }); }, ms); };
const genreMini = (m) => (m.kind === 'turn' ? `${FORMATS[MINIS[m.id].format]}${m.double ? ' : gains doublés' : ''}` : { vs: `${m.pot} pièces à partager`, duel: `${m.stake} pièces en jeu`, baron: 'Tiens 22 secondes ou paie 10 pièces', objet: 'Case Objet' }[m.kind]);
const infosMini = (m) => ({ nom: MINIS[m.id].name, cri: { vs: 'VS !', duel: 'Duel !', baron: 'Épreuve !', objet: 'Case Objet' }[m.kind] ?? 'Mini-jeu !', genre: genreMini(m), equipes: m.teams, duel: m.who.length === 2 && !m.teams, gens: m.who.map(player).filter(Boolean) });
function infosFin(m) {
  const gens = m.gagnants.map(player).filter(Boolean), noms = gens.map((p) => p.name), equipe = MINIS[m.id].format === 'equipes' && mini?.teams;
  const phrase = m.egalite && gens.length > 1 ? 'Égalité !' : equipe ? `L’équipe ${['orange', 'bleue'][equipe[gens[0]?.pid]]} gagne !` : noms.length > 3 ? `${noms.length} gagnants !` : noms.length > 1 ? `${noms.slice(0, -1).join(', ')} et ${noms.at(-1)} gagnent !` : `${noms[0] ?? 'Personne ne'} gagne !`;
  return { gens, egalite: m.egalite, equipes: equipe, phrase, voix: () => { for (const p of gens) voix(p, 'gagne-mini-jeu', { fort: true }); } };
}
// Qui peut passer : le joueur dont c'est le tour, ou tout le monde ensemble. L'entrée d'un mini-jeu ne se passe pas ; sa fin, seulement après un moment, car on martèle encore les touches.
const passable = () => { const s = regie.s; if (!s || !mine.size || s.nom === 'entree' || s.t < (s.nom === 'fin' ? 1.8 : 0.6) || s.t > s.duree - 0.5 || (s.saut !== null && s.t > s.saut)) return false; const a = s.nom === 'tour' && player(st.active); return !a || a.bot || a.away || a.cid === me; };
let demande = null; const passer = () => { if (passable() && demande !== regie.s) { demande = regie.s; say('passer'); } };
const aidePasser = () => { if (!regie.s) { passes = null; return; } ecran.aide(passable() ? (demande === regie.s ? `On attend les autres${passes ? ` : ${passes.vus} sur ${passes.sur}` : '…'}` : 'Action ou clic : passer') : null); };
addEventListener('pointerdown', (e) => { if (!e.target.closest?.('button, a, input, select, #help')) passer(); });
let bannerT;
function banner(title, sub, ms = 1600, color) {
  clearTimeout(bannerT);
  $('banner').replaceChildren(h('div', {}, h('strong', color ? { style: `color:${color}` } : {}, title), sub ? h('em', {}, sub) : null));
  bannerT = setTimeout(() => $('banner').replaceChildren(), ms);
}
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
  const [x, y] = world.project(world.headOf(pid)), el = h(`div.float${delta < 0 ? '.neg' : ''}`, { style: `left:${x}px;top:${y}px` }, `${delta > 0 ? '+' : '−'}${Math.abs(delta)}`);
  $('floats').append(el); setTimeout(() => el.remove(), 1500);
}
const left = (n) => plateau.restent(n);
function countdown(n) { for (let i = 0; i <= n; i++) setTimeout(() => { if (screen === 'mini') { ecran.compte(n - i); sfx(i === n ? 'go' : 'tick'); } }, i * 1000); }

// ---------- Manettes et clavier ----------
function assignDevices() {
  const list = [...mine]; for (const k of Object.keys(devs)) if (!mine.has(+k)) delete devs[k];
  if (list.length === 1) { devs[list[0]] ??= 'auto'; return; }
  for (const pid of list) if (!devs[pid] || devs[pid] === 'auto') devs[pid] = ['k1', 'k2', 'g0', 'g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'].find((d) => !Object.values(devs).includes(d));
}
const slot = (now) => Math.floor((now - askAt) / 120) % ask.options.length; // part de la roue sous le repère
function choose(i) { const o = ask?.options[i]; if (!o || o.off || !mine.has(ask.pid)) return; sfx('ok'); say('answer', { id: ask.id, v: o.v }); }
function poll(now) {
  for (const pid of mine) {
    const r = read(devs[pid] || 'auto'), p = prev[pid] || { x: 0, z: 0, a: false }, hit = r.a && !p.a;
    const dx = Math.abs(r.x) > 0.5 && Math.abs(p.x) <= 0.5 ? Math.sign(r.x) : 0;
    if (screen === 'board' && ask?.pid === pid && now - askAt > 250 && !helpOpen() && !plateau.ajout) {
      if (dx && ask.kind !== 'wheel') { const n = ask.options.length; do cur = (cur + dx + n) % n; while (ask.options[cur].off); sfx('move'); plateau.marquer(); }
      if (hit) choose(cur);
    }
    if (hit && regie.active && !helpOpen()) passer();
    const go = readReady(devs[pid] || 'auto'); if (screen === 'intro' && go && !was[pid] && !(regie.nom === 'annonce') && !helpOpen() && !st.ready?.includes(pid)) { sfx('ok'); say('ready', { pid }); } was[pid] = go;
    if (world.arena?.commande && !helpOpen() && (screen === 'mini' || (screen === 'intro' && mini?.practice))) { const dz = Math.abs(r.z) > 0.5 && Math.abs(p.z) <= 0.5 ? Math.sign(r.z) : 0; if (dx || dz || hit) world.arena.commande(pid, dx, dz, hit); }
    if (MINIS[mini?.id]?.qte && (screen === 'mini' || (screen === 'intro' && mini.practice))) { for (const d of taps(devs[pid] || 'auto')) if (!helpOpen() && world.arena?.touche?.(pid, d)) say('touche', { pid, d }); }
    else if (screen === 'mini' || (screen === 'intro' && mini?.practice)) {
      const q = (v) => Math.round(v * 8) / 8, s = sent[pid] || { at: 0 }, x = q(r.x), z = q(r.z), deux = !!MINIS[mini?.id]?.coup, a = deux ? r.saut : r.a, b = deux && r.b; // deux boutons : sauter et frapper
      if (a && !s.a) { world.appui(pid); if (/saut/i.test(MINIS[mini?.id]?.action)) voix(player(pid), 'saut', { chance: 0.3 }); } if (a !== s.a || b !== s.b || ((x !== s.x || z !== s.z) && now - s.at > 40)) { say('in', { pid, x, z, a, b }); sent[pid] = { x, z, a, b, at: now }; }
    } else delete sent[pid];
    prev[pid] = r;
  }
  if (ask?.kind === 'wheel' && screen === 'board' && mine.has(ask.pid)) { const k = slot(now); if (k !== cur) { cur = k; plateau.marquer(); sfx('move'); } }
  plateau.tic(); aidePasser(); endPoll();
}
const voirCarte = () => { if (screen === 'board') { world.overview = !world.overview; render(); } };
addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && !/^(INPUT|SELECT)$/.test(e.target.tagName)) voirCarte(); });
addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
setInGame(() => st && st.phase !== 'lobby' && st.phase !== 'end');

// ---------- Écrans ----------
// Ce que les écrans (interface/) lisent et changent ici.
const G = {
  get st() { return st; }, get me() { return me; }, get mine() { return mine; }, get mini() { return mini; }, get ask() { return ask; }, get askAt() { return askAt; }, get ecran() { return screen; }, get erreur() { return error; }, get perso() { return monPerso; },
  get cur() { return cur; }, set cur(i) { cur = i; }, get nom() { return myName; }, set nom(v) { myName = v; localStorage.setItem('pseudo', v); },
  world, devs, player, say, choose, choisirPerso, render: () => render(), dev: (pid) => devs[pid] || 'auto', face: (p) => face(p),
};
const plateau = creerPlateau(G), jeu = creerJeu(G), menus = creerMenus(G);
function render() {
  const keep = document.activeElement?.dataset?.k, ui = $('ui');
  const typed = keep && document.activeElement.value;
  const el = ({ home: menus.accueil, lobby: menus.salon, board: plateau.maj, intro, mini: play, end: finale }[screen] || menus.accueil)(); // le plateau garde le même élément : seul ce qui change bouge
  if (screen !== 'board') plateau.oublier(); if (ui.firstChild !== el || ui.children.length > 1) ui.replaceChildren(el);
  if (keep) { const el = ui.querySelector(`[data-k="${keep}"]`); if (el) { if (el.tagName === 'INPUT') el.value = typed; el.focus(); } }
  document.body.classList.toggle('salon', screen === 'lobby'); document.body.classList.toggle('en-plateau', screen === 'board'); document.body.classList.toggle('en-jeu', screen === 'mini' || screen === 'intro'); majCoin(); if (screen === 'board') plateau.choix(); else world.point(null); if (lastSnap && (screen === 'mini' || screen === 'intro')) drawClock(lastSnap);
}
const face = (p) => h('img.tete', { src: world.portrait(p.color, p.perso), alt: '', c: COLORS[p.color] });
function choisirPerso(p, q) {
  if (p.pid === Math.min(...mine)) { monPerso = q.id; if (q.id) localStorage.setItem('perso', q.id); else localStorage.removeItem('perso'); }
  say('perso', { pid: p.pid, perso: q.id }); if (q.id) { preparerVoix([{ perso: q.id }]); voix({ pid: p.pid, perso: q.id }, 'presentation', { fort: true }); if (/^Joueur \d+$/.test(p.name)) say('rename', { pid: p.pid, name: q.nom }); }
}
const ranked = () => { const v = (p) => p.comets * 1e4 + p.coins; return new Map(st.players.map((p) => [p.pid, 1 + st.players.filter((q) => v(q) > v(p)).length])); };
function intro() {
  world.panel = 'essai'; if (!mini) return h('div');
  const regle = st.essai && st.host === me ? h('div.essai', {}, h('div.seg', {}, h('button.pick', { 'aria-label': 'Un joueur de moins', onclick: () => tune({ total: st.players.length - 1 }) }, '−'), h('b', {}, `${st.players.length} joueurs`), h('button.pick', { 'aria-label': 'Un joueur de plus', onclick: () => tune({ total: st.players.length + 1 }) }, '+')), h('div.seg', {}, ['Tranquilles', 'Normaux', 'Coriaces'].map((l, i) => h('button.pick', { 'aria-pressed': st.settings.level === i, onclick: () => tune({ level: i }) }, l))), h('button.link', { onclick: () => say('quitter') }, 'Quitter l’essai')) : null;
  return jeu.essai({ regle, retard: Math.max(-9, (arriveA - performance.now()) / 1000) });
}
const tune = (o) => say('regler', o);
const depuis = (s) => (s - (performance.now() - vuA) / 1000).toFixed(3); // animation reprise au bon endroit quand l'écran est redessiné
function play() {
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
  if (mini.id === 'bain') { clock.hidden = s.x.g >= 0; s = { ...s, time: Math.max(0, s.x.r >= 0 ? s.x.r : 105 - s.x.t) }; } // après la première arrivée : le temps laissé aux autres
  if (mini.id === 'lucioles') { clock.hidden = s.x.g >= 0 || !!world.arena?.arrive; s = { ...s, time: s.x.r }; }
  if (mini.id === 'chat') { clock.hidden = s.x.g >= 0 || !!world.arena?.arrive; s = { ...s, time: s.x.r }; }
  if (mini.id === 'course') { clock.hidden = s.x.g >= 0 || !!world.arena?.arrive; s = { ...s, time: Math.max(0, s.x.r >= 0 ? s.x.r : 45 - s.x.t) }; } // après le premier arrivé : le temps laissé aux autres
  if (mini.id === 'pipi') { clock.hidden = s.x.s > 0 || !!world.arena?.arrive; s = { ...s, time: Math.max(0, 50 - s.x.T) }; } // pas de chrono pendant les scènes
  if (mini.id === 'cache') { clock.hidden = ![0, 3].includes(s.x.s) || !!world.arena?.arrive; s = { ...s, time: Math.max(0, CACHE.DUREE[s.x.s] - s.x.T) }; } // le chrono sert à se cacher et à chercher
  if (mini.id === 'hockey') { clock.hidden = !!world.arena?.film?.() || (s.x.s === 3 && s.x.S > 1.4); s = { ...s, time: s.x.r }; }
  const more = { hockey: () => (s.x.o ? 'But en or !' : 'Le premier à 3 buts gagne'), bain: () => world.arena?.info?.() ?? '', course: () => world.arena?.info?.() ?? '', chat: () => world.arena?.info?.() ?? '', lucioles: () => world.arena?.info?.() ?? '', cache: () => (s.x.s === 0 ? `Déjà prêts : ${s.x.c.filter((c) => c[1]).length} sur ${s.x.c.length}` : `Trouvés : ${s.x.c.filter((c) => c[2]).length} sur ${s.x.c.length}`), pipi: () => world.arena?.info?.() ?? '', vent: () => 'Le plus de points gagne', volee: () => 'Frappe pile au bon moment !', extincteur: () => 'Martèle pour secouer !', boule: () => (s.x.f ? `Elle est en feu ! Encore debout : ${s.p.filter((p) => p[5]).length}` : `Encore debout : ${s.p.filter((p) => p[5]).length}`), bousculade: () => (s.x.w ? 'L’anneau rouge va tomber !' : `Encore debout : ${s.p.filter((p) => p[5]).length}`), dalles: () => (s.x.r ? `Les dalles repoussent encore ${s.x.r} s` : `Plus rien ne repousse ! Encore debout : ${s.p.filter((p) => p[5]).length}`), pluie: () => (s.x.f ? 'Averse d’or !' : `Averse d’or dans ${Math.max(0, Math.ceil(s.time - 10))} s`), page: () => `Encore en jeu : ${s.p.filter((p) => p[5]).length}`, rayon: () => `Encore debout : ${s.p.filter((p) => p[5]).length}`, foudre: () => `Éclair ${s.x.r} sur 6`, carillon: () => (s.x.s === 0 ? `Écoute : ${s.x.l} cloches` : s.x.s === 1 ? 'À toi !' : 'Suite réussie'), mouettes: () => (s.x.s === 0 ? `Vol ${s.x.r} sur 3 : compte les mouettes` : s.x.s === 1 ? 'Combien de mouettes ?' : `Il y en avait ${s.x.n}`), canonnier: () => `Encore debout : ${s.x.l}`, veilleur: () => `${player(s.x.s)?.name} : ${['a le dos tourné', 'va se retourner !', 'regarde !'][s.x.k]} · ${s.x.h} sur ${s.x.n} arrivés`, ballon: () => (s.x.o ? 'Égalité : le prochain but gagne !' : 'Premier à trois buts'), haies: () => s.x.l.map(([pid, l]) => `${player(pid)?.name} : longueur ${l}/3`).join(' · ') }[mini.id];
  jeu.chrono(s, { nom: screen === 'intro' ? 'Entraînement' : MINIS[mini.id].name, temps: screen === 'intro' ? null : mini.id === 'volee' ? 1 : s.time, info: more?.(), ...(mini.id === 'volee' && { texte: `${world.arena?.ballon ?? 1}/10`, part: (world.arena?.ballon ?? 1) / 10 }) });
}
function finale() { world.panel = 'fin'; return end ? jeu.finale(end) : h('div'); }

const help = buildHelp(h), helpOpen = () => !help.hidden; document.body.append(help);
const majCoin = menus.coin({ carte: voirCarte, regles: () => help.toggle(st, { onglet: ['intro', 'mini'].includes(screen) ? 'mini' : 'base' }), son: toggleMute, muet: isMuted });
if (/[?&]vue\b/.test(location.search)) window.monde = world; // réglages de caméra pendant les essais
compteur(world); world.setMap('brumebourg'); render(); connect();
let last = performance.now();
function loop(now) { const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; poll(now); world.frame(dt); requestAnimationFrame(loop); }
requestAnimationFrame(loop);

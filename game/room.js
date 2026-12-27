// Une partie : salon, tours de plateau, objets, mini-jeux et finale. Le serveur décide de tout.
// Les prix, gains et tirages viennent de shared/rules.js, qui regroupe aussi les adaptations de 2 à 8 joueurs.
import { persoLibre } from '../shared/personnages.js';
import { KARTS } from '../shared/karts.js';
import { styleDefaut, styleBot } from '../shared/style.js';
import { MAPS, buildMap, dureePas } from '../shared/maps.js'; // dureePas : longues rues de Roquettes
import { ITEMS, MINIS, SHOPS, CHANCE_ITEMS, SPACE_ITEMS, JEUX_OBJET, BARON_MINIS, MINI_TYPES, miniType } from '../shared/content.js';
import * as K from '../shared/rules.js';
import { Mini, MINI_IDS } from './minigames.js';
import { nouveauRecord } from './memoire.js';
import { CHARGE, SCENES, RECUL, sceneMaison, dureeDes } from '../shared/animations.js';
import { TUTO } from '../shared/tuto.js';
import * as SORT from '../shared/sort.js';
import { PIE, finVol, butin } from '../shared/pie.js';
import { DUREE as DUREE_CHANCE } from '../shared/chance.js';
import { attente } from '../shared/gains.js';

const ANTI_PIEGE = ['double', 'triple', 'malin', 'ressort']; // objets qui changent le résultat du dé : ils remplacent un Dé baisé reçu
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
const weighted = (list) => { let r = Math.random() * list.reduce((n, x) => n + x[1], 0); for (const [v, w] of list) if ((r -= w) < 0) return v; return list[list.length - 1][0]; };
const few = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const READY_MS = 120000; // un joueur parti sans prévenir ne bloque pas la partie plus de deux minutes
const LAP_MIN = 15; // cases marchées depuis le dernier passage pour valider un tour complet
const BOT_NAMES = ['Nora', 'Basile', 'Inès', 'Marlon', 'Salomé', 'Théo', 'Awa', 'Gaspard'];
const LANCER_MS = 120000; // temps laissé pour lancer les dés quand plusieurs écrans jouent ensemble
export const MAX_PLAYERS = 8;
export const validTurns = (mode, n) => Number.isInteger(n) && (mode === 'mini' ? [3, 5, 10, 15, 20].includes(n) : n === K.TEST_TURNS || (n >= K.MIN_TURNS && n <= K.MAX_TURNS));

export class Room {
  constructor(code, { speed = 1, send = () => {} } = {}) {
    Object.assign(this, { code, speed, send, clients: new Set(), players: [], phase: 'lobby', host: null, nextPid: 1, askId: 0, dead: false, gele: null, tenu: false, reveils: new Set() });
    this.settings = { map: (MAPS.find((m) => m.scene) || MAPS[0]).id, turns: 10, mode: 'plateau', bonus: 'toutes', level: 1, types: Object.keys(MINI_TYPES) };
  }

  // ---------- Salon ----------
  addPlayer(cid, name, bot = false) {
    if (this.players.length >= MAX_PLAYERS || this.phase !== 'lobby') return null;
    const used = new Set(this.players.map((p) => p.color));
    let color = 0; while (used.has(color)) color++;
    if (bot) name = BOT_NAMES.find((n) => !this.players.some((p) => p.name === n)) || 'Bot';
    const p = { pid: this.nextPid++, cid, bot, away: false, head: 0, perso: persoLibre(this.players.map((q) => q.perso)), kart: KARTS[Math.floor(Math.random() * KARTS.length)].id, name: String(name || '').trim().slice(0, 12) || `Joueur ${this.players.length + 1}`, color };
    p.style = bot ? styleBot(p.perso) : styleDefaut(p.perso); this.players.push(p);
    return p;
  }
  removePlayer(pid) { if (this.phase === 'lobby') this.players = this.players.filter((p) => p.pid !== pid); }
  join(cid) { this.clients.add(cid); if (!this.host) this.host = cid; }
  setAway(cid, away) {
    if (away) { this.clients.delete(cid); if (this.host === cid) this.host = [...this.clients][0] || null; } else this.join(cid);
    this.degeler(); // la pause ne vaut que pour un écran seul et présent
    for (const p of this.players) if (p.cid === cid) {
      p.away = away;
      this.mini?.setAuto(p.pid, away);
      if (away && this.pending?.pid === p.pid) this.pending.auto();
    }
    if (away && this.phase === 'lobby') this.players = this.players.filter((p) => p.cid !== cid);
    this.checkReady();
    this.sync();
  }
  destroy() { this.dead = true; this.degeler(); clearTimeout(this.pending?.timer); this.goNow?.(); this.suite?.(); this.banc?.choisir?.(null); }

  // ---------- Diffusion ----------
  cast(msg) { const s = JSON.stringify(msg); for (const c of this.clients) this.send(c, s); }
  state() {
    return {
      t: 'state', code: this.code, phase: this.phase, host: this.host, settings: this.settings, turn: this.turn || 0,
      active: this.active ?? null, tuto: !!this.tuto, voyage: this.enRoute, charge: this.charge?.p ?? null, comet: this.tuto || this.enRoute ? null : this.comet ?? null, comet2: this.tuto || this.enRoute ? null : this.comet2 ?? null, lieux: this.lieux || null, order: this.order || [], bank: this.bank || 0, closed: this.closed || null,
      final: !!this.final, last: this.phase !== 'lobby' && K.isLast(this.turn, this.settings.turns), usedVs: [...(this.usedVs || [])], canExtend: this.extendable(), essai: this.essai || null, banc: this.banc ? { libre: this.banc.libre, test: this.banc.test, jour: this.turn === 3 } : null, ready: this.phase === 'intro' ? [...this.readySet] : [],
      players: this.players.map(({ pid, cid, bot, away, name, color, perso, style, kart, head, coins, comets, items, node, half, piege, panel }) => ({ pid, cid, bot, away, name, color, perso, style, kart, head, coins, comets, items, node, half, piege, panel })),
    };
  }
  sync() { this.cast(this.state()); }
  ev(e, data = {}) { this.cast({ t: 'ev', e, ...data }); }
  // Remet un client qui (re)vient dans le bon écran.
  resume(cid) {
    const tell = (m) => this.send(cid, JSON.stringify(m));
    tell(this.state());
    if (this.sort) tell({ t: 'ev', e: 'sort', ...this.sort, age: (Date.now() - this.sort.quand) / 1000 });
    if (this.pending) tell(this.pending.msg);
    if (this.voyageDe) tell({ t: 'ev', e: 'voyage', acte: this.voyageDe.acte, deja: (Date.now() - this.voyageDe.t) / 1000 });
    if (this.tutoMsg) tell(this.tutoMsg);
    if (this.duelPie) tell({ ...this.duelPie.msg, deja: this.duelPie.t });
    if (this.miniMsg) tell(this.miniMsg);
    if (this.bilan) tell(this.bilan);
    if (this.endMsg && this.phase === 'end') tell(this.endMsg);
  }

  async sleep(ms) {
    if (this.arret) this.continue();
    const l = this.banc?.reveils ?? this.reveils; let f;
    await new Promise((r) => { f = r; l.add(r); if (ms / this.speed < 1) setImmediate(r); else setTimeout(r, ms / this.speed); }); l.delete(f);
    while (this.gele && !this.arret) { this.tenu = true; await this.gele.fin; }
    this.continue();
  }
  // Arrête le déroulé en cours : salon fermé, essai du playtest interrompu, ou partie arrêtée par l'hôte.
  continue() { if (this.dead) throw new Error('closed'); if (this.banc?.stop || this.arret) throw new Error('coupe'); }

  // ---------- Pause ----------
  // Menu ouvert par quelqu'un qui joue seul sur le serveur : la partie s'arrête à la prochaine étape, un mini-jeu tout de suite. À plusieurs écrans, rien ne s'arrête.
  pause(cid, oui) {
    if (!oui) return this.degeler();
    if (this.gele || this.clients.size !== 1 || !this.clients.has(cid) || !['board', 'intro', 'mini'].includes(this.phase)) return;
    let ok; const fin = new Promise((r) => { ok = r; }); this.gele = { fin, ok }; if (this.pending) clearTimeout(this.pending.timer);
    this.cast({ t: 'pause', on: true, fige: (this.phase === 'mini' && !!this.direct) || (this.phase === 'intro' && !this.passe) });
  }
  degeler() {
    const g = this.gele; if (!g) return; this.gele = null; g.ok(); this.cast({ t: 'pause', on: false, fige: !!this.direct && this.tenu });
    if (this.pending?.ms) { this.pending.armer(); this.cast(this.pending.msg); } // la question repart avec tout son temps
    if (this.duelPie) this.cast({ ...this.duelPie.msg, deja: this.duelPie.t });
  }
  // Après une pause en plein mini-jeu : trois, deux, un, et il reprend.
  async relancer() { while (this.tenu) { this.tenu = false; this.cast({ t: 'compte', n: 3, reprise: true }); await this.sleep(3000); } this.cast({ t: 'pause', on: false, fige: false }); }
  // L'hôte ramène tout le monde au salon, à n'importe quel moment de la partie.
  terminer() {
    if (this.phase === 'end') return this.toLobby(); if (this.phase === 'lobby' || this.banc || this.arret) return;
    this.arret = true; this.degeler(); for (const f of [...this.reveils]) f(); this.pending?.done(null); this.goNow?.(); this.suite?.();
  }
  // Fin du déroulé d'une partie ou d'un essai : arrêté par l'hôte, ou tombé sur une erreur.
  arrete(e) {
    if (e.message === 'closed') return; if (e.message !== 'coupe') console.error(e);
    Object.assign(this, { arret: false, passe: null, goNow: null, again: false, sort: null, duelPie: null, charge: null, voyageDe: null, tuto: false, tutoMsg: null, direct: false, tenu: false }); this.reveils.clear(); this.ev('coupe'); this.toLobby();
  }
  // Issue choisie dans le playtest pour cette case ; null : le jeu tire au sort, comme en partie.
  impose(k) { const v = this.banc?.impose?.[k]; return v === 'hasard' ? null : v ?? null; }

  // Scène animée : la partie attend sa fin. « maitre » : l'écran dont le joueur peut la passer seul ; sinon, il faut que tous les écrans passent.
  async scene(nom, maitre = null, duree = SCENES[nom]) {
    const fin = this.sleep(duree * 1000), s = this.passe = { nom, maitre, vus: new Set() }; fin.catch(() => {});
    await Promise.race([fin, new Promise((r) => { s.couper = r; })]);
    if (this.passe === s) this.passe = null;
    this.continue();
  }
  passer(cid) {
    const s = this.passe; if (!s || !this.clients.has(cid)) return;
    s.vus.add(cid); const tous = s.maitre && this.clients.has(s.maitre) ? s.vus.has(s.maitre) : [...this.clients].every((c) => s.vus.has(c));
    this.cast({ t: 'passe', fin: tous, vus: s.vus.size, sur: this.clients.size }); if (tous) { this.passe = null; s.couper(); }
  }

  // Pose une question à un joueur ; un bot répond pour les absents et les retardataires.
  async ask(p, kind, title, options, extra = {}) {
    const auto = () => this.botAnswer(p, kind, options);
    if (p.bot || p.away) { if (extra.des) this.ev('des', { pid: p.pid, ...extra.des }); await this.sleep(750); return auto(); }
    const ms = extra.des || extra.libre ? (this.clients.size > 1 ? LANCER_MS / this.speed : null) : extra.delai === Infinity ? null : (extra.delai ?? 25000) / this.speed, id = ++this.askId, ecouler = () => { if (ms !== null && !this.gele) this.pending.timer = setTimeout(() => this.pending?.id === id && this.pending.done(extra.defaut ?? auto()), ms); }; // les dés ne partent jamais seuls ; à plusieurs écrans, une longue limite évite de bloquer la partie
    const v = await new Promise((resolve) => {
      const done = (val) => { clearTimeout(this.pending.timer); this.pending = null; resolve(val); };
      this.pending = {
        id, pid: p.pid, options, done, ms, armer: ecouler, auto: () => done(auto()), timer: null,
        msg: { t: 'ask', id, pid: p.pid, kind, title, options, ms, ...extra },
      };
      ecouler(); this.cast(this.pending.msg);
    });
    this.cast({ t: 'asked', id });
    this.continue();
    return v;
  }
  answer(cid, id, v) {
    const q = this.pending;
    if (!q || q.id !== id || this.players.find((p) => p.pid === q.pid)?.cid !== cid) return;
    if (q.options.some((o) => o.v === v && !o.off)) q.done(v);
  }
  botAnswer(p, kind, options) {
    const ok = options.filter((o) => !o.off), has = (v) => ok.some((o) => o.v === v), far = (pid) => this.loinDe(this.byId(pid).node);
    switch (kind) {
      case 'tuto': return 'non';
      case 'turn': return this.botItem(p, ok.map((o) => o.v).filter((v) => v !== 'roll')) || 'roll';
      case 'comet': return has('two') ? 'two' : has('yes') ? 'yes' : 'no';
      case 'shop': {
        const buy = ok.filter((o) => o.v !== 'no' && (p.coins - o.price >= K.COMET_PRICE || o.price <= 5 || (o.v === 'catapulte' && p.coins >= 45)));
        return buy.length && Math.random() < 0.7 ? pick(buy).v : 'no';
      }
      case 'target': return [...ok].sort((a, b) => { const A = this.byId(a.v), B = this.byId(b.v); return B.comets - A.comets || B.coins - A.coins; })[0].v;
      case 'swap': return [...ok].sort((a, b) => far(a.v) - far(b.v))[0].v;
      case 'pie': return has('comet') ? 'comet' : has('coins') ? 'coins' : 'no';
      case 'stake': return (ok.filter((o) => o.v <= p.coins / 2).pop() || ok[0]).v;
      case 'puits': return p.coins >= 20 && p.coins < 20 + K.WELL_PRICE && this.loinDe(p.node) < 12 ? 'no' : 'yes';
      case 'telescope': return 'yes';
      case 'barque': return p.coins >= this.price(p) + K.BOAT_PRICE && this.loinDe(this.arrivee()) + 6 < this.loinDe(p.node) ? 'yes' : 'no';
      case 'path': if (this.board.hasStars) return this.botPath(p, ok); return p.coins >= this.price(p) ? [...ok].sort((a, b) => this.stepsTo(a.v, this.comet) - this.stepsTo(b.v, this.comet))[0].v : pick(ok).v;
      case 'discard': { const worth = (o) => ITEMS[o.item].price ?? 18; return [...ok].sort((a, b) => worth(a) - worth(b))[0].v; }
      case 'malin': return this.botDie(p);
      default: return pick(ok).v;
    }
  }
  // Objet qu'un bot utilise avant son dé, ou rien.
  botItem(p, items) {
    const d = this.loinDe(p.node), rich = p.coins >= this.price(p);
    const odds = {
      catapulte: rich && d > 6 ? 1 : 0, malin: rich ? (d <= 10 ? 1 : 0.1) : 0.4, triple: rich && d > 9 ? 0.9 : 0.25, double: rich && d > 5 ? 0.8 : 0.3, ressort: d > 5 ? 0.5 : 0.15,
      appeau: 0.8, mystere: 0.7, grappin: 0.6, gant: p.coins >= 10 ? 0.5 : 0, boudeur: 0.6,
      vortex: d > 20 ? 0.6 : 0.1, tourbillon: this.players.some((q) => q !== p && this.loinDe(q.node) < d - 6) ? 0.7 : 0,
      souffle: !rich && this.players.some((q) => q !== p && q.coins >= this.price(q) && this.loinDe(q.node) <= 10) ? 0.7 : 0.05,
    };
    if (p.piege) for (const i of ANTI_PIEGE) odds[i] = Math.max(odds[i], 0.8); // il a reçu un Dé baisé : il cherche à l'éviter
    return items.sort((a, b) => odds[b] - odds[a]).find((i) => Math.random() < odds[i]);
  }
  // Chemin d'un bot sur un plateau à plusieurs quartiers : vers l’étoile s'il peut la payer, sinon là où il y a à gagner. Une fois sur quatre, au hasard.
  botPath(p, ok) {
    if (Math.random() < 0.25) return pick(ok).v;
    const N = this.board.nodes, L = this.lieux, d = (v) => this.loinDe(v), go = p.coins >= this.price(p) || (p.coins >= this.price(p) - 8 && Math.min(...ok.map((o) => d(o.v))) >= 6);
    const cases = { B: 3, C: 9, I: 6, V: 4, K: 3 + this.bank / 8, E: 3, X: 1, R: -3, G: -9 }, lieu = { S: 1, O: 9, F: 3, W: -14, T: p.lap >= 20 ? 10 : 0, M: L.sac, P: p.coins >= K.WELL_PRICE ? 2 : 0, H: p.coins >= L.prix ? 25 : 0, N: 0 };
    const score = (a) => { let v = 0; for (let i = 0; i < 8; i++) { v += (N[a].type === 'E' && N[a].path === 'bois' ? -5 : cases[this.typeOf(a)]) * 0.13 * (N[a].door ? 1.3 : 1) + (lieu[N[a].place] || 0) * (1 - i * 0.08); a = this.exits(a)[0] ?? a; } return v; };
    const vise = go && !(p.coins >= L.prix + 20 && ok.some((o) => N[o.v].path === 'colline'));
    return [...ok].sort((a, b) => (vise ? d(a.v) - d(b.v) : 0) || score(b.v) - score(a.v))[0].v;
  }
  botDie(p) {
    const worth = { B: 3, C: 6, I: 5, V: 4, K: 2 + this.bank / 5, E: 1, X: 0, R: -4, G: -12 };
    let at = p.node, best = 10, top = -99, bonus = 0;
    for (let n = 1; n <= 10; n++) { at = this.exits(at)[0]; if (this.estComete(at) && p.coins >= this.price(p)) bonus = 100; const v = bonus + (this.typeOf(at) === 'E' && this.board.nodes[at].path === 'bois' ? -5 : worth[this.typeOf(at)]) + n * 0.2; if (v > top) { top = v; best = n; } }
    return best;
  }
  byId(pid) { return this.players.find((p) => p.pid === pid); }

  // ---------- Partie ----------
  start() {
    if (this.phase !== 'lobby' || this.players.length < 2) return;
    this.board = buildMap(this.settings.map);
    Object.assign(this, { turn: 0, played: [], endMsg: null, bank: 0, closed: null, pressure: 0, usedVs: new Set(), final: false, extended: false, baseTurns: this.settings.turns });
    for (const p of this.players) Object.assign(p, {
      coins: K.START_COINS, comets: this.settings.mode === 'mini' ? 0 : p.head, items: [], node: this.board.depart, half: false, piege: false, panel: null, lap: 0,
      st: { mini: 0, rich: 0, event: 0, used: 0, bought: 0, red: 0, baron: 0, steps: 0 },
    });
    this.order = shuffle(this.players).map((p) => p.pid);
    this.phase = 'board'; this.comet = this.comet2 = null;
    this.lieux = this.board.hasStars ? { sac: K.MILL_START, jets: 0, prix: K.SCOPE_PRICE } : null;
    if (this.board.hasStars && this.players.length >= K.TWO_COMETS_FROM) this.placeComet(true, 'comet2');
    this.placeComet(true);
    this.running = this.run().catch((e) => this.arrete(e));
  }
  // Essai d'un seul mini-jeu, en boucle, avec réglage du nombre de joueurs et du niveau des bots avant chaque manche.
  trial(id, { total = 4, level = 1 } = {}) {
    if (this.phase !== 'lobby' || !this.essayable(id)) return;
    this.board = buildMap(this.settings.map); this.essai = { id, total: 0 }; this.avant = { mode: this.settings.mode, bots: this.players.filter((p) => p.bot) }; // retrouvés au retour dans le salon
    Object.assign(this.settings, { mode: 'mini' }); Object.assign(this, { turn: 0, played: [], endMsg: null, bank: 0, closed: null, pressure: 0, usedVs: new Set(), final: false, extended: true, baseTurns: this.settings.turns, order: [] });
    this.tuneTrial({ total, level });
    this.running = (async () => {
      while (!this.dead && this.essai) {
        const e = this.essai; e.attend = true; // après les résultats, on attend le choix de l'hôte
        await this.minigame(MINIS[e.id].format === 'objet' ? { kind: 'objet', id: e.id, players: [this.players.find((p) => !p.bot) ?? this.players[0]], items: shuffle([...shuffle(this.itemPool(SPACE_ITEMS)).slice(0, 5), 'rate']) } : {});
        if (this.essai !== e) return; // l'hôte a quitté l'essai pendant la consigne
        if (e.fini) return this.toLobby();
        if (e.suivant) { e.id = e.suivant; e.suivant = null; this.phase = 'lobby'; this.tuneTrial({ total: e.voulu }); this.phase = 'board'; }
      }
    })().catch((e) => this.arrete(e));
  }
  // Un duel ne s'essaie pas à plus de deux personnes.
  essayable(id) { return MINI_IDS.includes(id) && (MINIS[id].format !== 'duel' || this.players.filter((p) => !p.bot).length <= 2); }
  // Suite choisie après les résultats d'un essai : « encore », « suivant » (avec son id) ou « liste ».
  suivre(v, id) {
    if (!this.suite || !this.essai || !['encore', 'suivant', 'liste'].includes(v) || (v === 'suivant' && !this.essayable(id))) return;
    if (v === 'liste') this.essai.fini = true; else if (v === 'suivant') this.essai.suivant = id;
    this.suite();
  }
  tuneTrial({ total, level }) {
    if (!this.essai || !['lobby', 'intro'].includes(this.phase)) return;
    if ([0, 1, 2].includes(level)) this.settings.level = level;
    if (Number.isInteger(total)) {
      this.essai.voulu = total;
      const people = this.players.filter((p) => !p.bot), min = Math.max(['tous', 'objet'].includes(MINIS[this.essai.id].format) ? 2 : 3, people.length), n = MINIS[this.essai.id].format === 'duel' ? 2 : Math.max(min, Math.min(MAX_PLAYERS, total));
      const was = this.phase; this.phase = 'lobby'; this.players = [...people, ...this.players.filter((p) => p.bot).slice(0, n - people.length)]; while (this.players.length < n) this.addPlayer(null, '', true); this.phase = was;
      for (const p of this.players) if (!p.st) Object.assign(p, { coins: K.START_COINS, comets: 0, items: [], node: 0, half: false, panel: null, lap: 0, st: { mini: 0, rich: 0, event: 0, used: 0, bought: 0, red: 0, baron: 0, steps: 0 } });
      this.essai.total = n; this.order = this.players.map((p) => p.pid);
    }
    if (this.phase === 'intro') { this.again = true; this.goNow?.(); }
  }
  toLobby() {
    this.degeler();
    this.essai = null; this.bilan = null; this.suite = null; this.banc = null;
    if (this.avant) { this.settings.mode = this.avant.mode; if (this.avant.map) this.settings.map = this.avant.map; this.players = [...this.players.filter((p) => !p.bot), ...this.avant.bots]; this.avant = null; }
    this.phase = 'lobby'; this.active = null; this.mini = null; this.miniMsg = null; this.endMsg = null;
    this.settings.turns = this.baseTurns ?? this.settings.turns;
    this.players = this.players.filter((p) => !p.away);
    this.sync();
  }
  // Ajout de tours : une fois par partie, jamais au dernier tour, 30 au plus.
  extendable() {
    return ['board', 'intro', 'mini'].includes(this.phase) && this.settings.mode === 'plateau' && this.turn >= 1 ? K.canExtend(this.turn, this.settings.turns, this.extended) : 0;
  }
  extend(n) {
    if (!Number.isInteger(n) || n < 1 || n > this.extendable()) return false;
    this.settings.turns += n; this.extended = true;
    this.ev('banner', { title: `+${few(n, 'tour')}`, sub: `La partie dure maintenant ${this.settings.turns} tours.` });
    this.sync();
    return true;
  }

  typeOf(i) { return this.usedVs.has(i) ? 'B' : this.board.nodes[i].type; }
  price(p) { return p.half ? K.COMET_PRICE / 2 : K.COMET_PRICE; }
  // Deux étoiles peuvent être en jeu : la plus proche compte pour les distances et les bots.
  estComete(i) { return i === this.comet || (this.comet2 != null && i === this.comet2); }
  loinDe(i) { return Math.min(this.stepsTo(i, this.comet), this.comet2 == null ? 99 : this.stepsTo(i, this.comet2)); }
  proche(i) { return this.comet2 != null && this.stepsTo(i, this.comet2) < this.stepsTo(i, this.comet) ? 'comet2' : 'comet'; }
  // acheteur : la nouvelle étoile tombe assez loin devant lui.
  placeComet(first, quelle = 'comet', acheteur = null) {
    if (this.board.hasStars) {
      const autre = this[quelle === 'comet' ? 'comet2' : 'comet'], N = this.board.nodes, stars = N.filter((n) => n.star && n.id !== this[quelle] && n.id !== autre);
      const ok = stars.filter((n) => (first ? this.stepsTo(this.board.depart, n.id) >= 14 && (autre == null || N[autre].path !== n.path) : !this.players.some((p) => p.node === n.id) && (!acheteur || this.stepsTo(acheteur.node, n.id) >= K.COMET_GAP)));
      this[quelle] = pick(ok.length ? ok : stars).id; return;
    }
    const base = this.board.nodes.filter((n) => n.type === 'B' && !n.place && !n.door && n.path !== this.board.tide && n.id !== this.comet);
    const nodes = base.filter((n) => (!first || n.id > 8) && this.stepsTo(0, n.id) > 4 && !this.players.some((p) => p.node === n.id));
    this.comet = pick(nodes.length ? nodes : base).id;
  }
  // Suites possibles d'une case, sans l'entrée d'un chemin submergé ni (par défaut) les portes.
  exits(i, doors = false) {
    const n = this.board.nodes[i], N = this.board.nodes;
    return n.next.filter((k) => (!this.closed || n.path === this.closed || N[k].path !== this.closed) && (doors || !N[k].door || n.door));
  }
  stepsTo(from, to) {
    let front = [from], seen = new Set(front), d = 0;
    while (front.length) {
      if (front.includes(to)) return d;
      front = front.flatMap((i) => this.exits(i)).filter((i) => !seen.has(i) && seen.add(i)); d++;
    }
    return 99;
  }

  // Place au classement : étoiles, puis pièces.
  placeOf(p) { return 1 + this.players.filter((q) => q.comets > p.comets || (q.comets === p.comets && q.coins > p.coins)).length; }
  isLastPlace(p) { const worst = Math.max(...this.players.map((q) => this.placeOf(q))); return worst > 1 && this.placeOf(p) === worst; }

  // Tuto de la map, proposé au lancement : l'hôte choisit pour tous les écrans, puis on passe au chapitre suivant quand tous les écrans le demandent.
  async tutoriel() {
    const p = this.players.find((q) => q.cid && q.cid === this.host && !q.bot && !q.away); if (!p || this.settings.mode !== 'plateau' || !this.board.hasStars) return;
    this.tuto = true; this.sync();
    try {
      const v = await this.ask(p, 'tuto', `Voir le tuto de ${this.board.name} ?`, [{ v: 'oui', label: 'Oui, montre-moi', desc: 'La visite de toute la map, ses règles et les bons chemins. Environ 4 minutes, à passer quand tu veux.' }, { v: 'non', label: 'Non, on joue', desc: 'La partie commence tout de suite.' }], { libre: true });
      if (v === 'oui') for (let n = 0; n < TUTO.length && this.tuto; n++) { this.tutoMsg = { t: 'ev', e: 'tuto', n, pid: p.pid }; this.cast(this.tutoMsg); await this.scene('tuto', null, TUTO[n].d); }
    } finally { this.tuto = false; this.tutoMsg = null; }
  }
  // L'hôte arrête le tuto pour tout le monde.
  finTuto(cid) { if (!this.tutoMsg || cid !== this.host) return; this.tuto = false; this.cast({ t: 'passe', fin: true }); const s = this.passe; this.passe = null; s?.couper(); }

  // Lancement : tout le salon s'envole, chaque écran finit de charger la map, puis la navette arrive à Brumebourg. Les autres maps n'ont que le chargement.
  get enRoute() { return !!(this.voyageDe || this.charge); }
  async voyage() {
    if (this.settings.mode === 'mini' || !this.clients.size) return; // sans plateau, rien à charger
    const navette = this.board.hasStars; if (navette) await this.trajet(1, 'envol');
    await this.charger(); if (navette) await this.trajet(2, 'voyage'); else { this.sync(); await this.sleep(600); } // le temps que le rideau s'ouvre
  }
  // Un acte du voyage, passé quand tous les écrans le demandent.
  async trajet(acte, scene) {
    this.voyageDe = { acte, t: Date.now() }; this.sync(); this.ev('voyage', { acte });
    try { await this.scene(scene); } finally { this.voyageDe = null; }
  }
  // Chacun charge à sa vitesse et la partie attend le dernier, sauf un écran qui ne donne plus de nouvelles. Celui-là garde son écran de chargement et rejoint la partie dès qu'il est prêt.
  async charger() {
    const t0 = Date.now(), c = this.charge = { p: {}, vu: new Map() }; this.sync();
    const age = (t) => ((Date.now() - t) / 1000) * this.speed, prets = () => age(t0) > CHARGE.MAX || [...this.clients].every((cid) => c.p[cid] >= 1 || age(c.vu.get(cid) ?? t0) > CHARGE.SILENCE);
    try { await this.sleep(CHARGE.MIN * 1000); while (!prets()) await this.sleep(200); } finally { this.charge = null; }
  }
  avanceCharge(cid, k) {
    const c = this.charge; if (!c || !this.clients.has(cid) || !Number.isFinite(k) || k <= (c.p[cid] ?? 0)) return;
    c.p[cid] = Math.min(1, k); c.vu.set(cid, Date.now()); this.cast({ t: 'charge', p: c.p });
  }

  async run() {
    await this.voyage();
    await this.tutoriel();
    this.sync();
    this.ev('start', { map: this.settings.map });
    if (this.settings.mode === 'mini') {
      for (this.turn = 1; this.turn <= this.settings.turns; this.turn++) await this.minigame();
      return this.finale(false);
    }
    await this.sleep(3500);
    this.ev('focus', { node: this.comet, vol: 'chute', title: 'L’étoile est tombée ici !', sub: `Elle coûte ${K.COMET_PRICE} pièces.` });
    await this.scene('chute');
    if (this.comet2 != null) { this.ev('focus', { node: this.comet2, vol: 'chute', quelle: 'comet2', title: 'Une deuxième étoile !', sub: 'À 5 joueurs ou plus, il y en a toujours deux.' }); await this.scene('chute'); }
    for (this.turn = 1; this.turn <= this.settings.turns; this.turn++) {
      const left = this.settings.turns - this.turn, was = this.final;
      this.final = K.isFinal(this.turn, this.settings.turns); this.last = K.isLast(this.turn, this.settings.turns);
      this.ev('banner', { title: this.last ? 'Dernier tour !' : `Tour ${this.turn}`, sub: this.last ? 'Boutiques fermées, cases Objet sans effet.' : `Encore ${left} après celui-ci` });
      this.sync();
      await this.sleep(1900);
      if (this.final && !was) await this.lastCall(left + 1);
      await this.newTurn();
      for (const pid of this.order) await this.turnOf(this.byId(pid));
      this.active = null;
      if (K.isDoubled(this.turn, this.settings.turns)) { this.ev('banner', { title: 'Gains doublés !', sub: 'Tous les 5 tours, le mini-jeu rapporte deux fois plus.' }); await this.sleep(1900); }
      await this.minigame();
    }
    await this.finale(true);
  }

  // Entrée dans les 5 derniers tours : classement, puis prédiction de la Voyante.
  async lastCall(n) {
    const rank = [...this.players].sort((a, b) => b.comets - a.comets || b.coins - a.coins);
    this.ev('standing', { title: n > 1 ? `Plus que ${n} tours !` : 'Dernier tour !', rank: rank.map((p) => ({ pid: p.pid, place: this.placeOf(p), comets: p.comets, coins: p.coins })) });
    await this.sleep(5200);
    const p = await this.spin('La Voyante prédit le vainqueur…', this.players.map((q) => q.name), this.players);
    const gift = weighted(K.PREDICT);
    if (gift === 'item') await this.giveItem(p, pick(this.itemPool(SPACE_ITEMS)));
    else await this.coins(p, gift, `La Voyante offre ${gift} pièces à ${p.name}`);
    this.ev('banner', { title: 'Tout s’accélère', sub: 'Cases bleues et rouges doublées, duel si deux joueurs se rejoignent, banque à 5 pièces.' });
    await this.sleep(2600);
  }

  // Ce qui change au début d'un tour sur certains plateaux : marée, pression du volcan.
  async newTurn() {
    this.pressure++; if (this.lieux) this.lieux.sac += K.MILL_GAIN;
    const tide = this.board.tide;
    if (!tide) return;
    const next = Math.floor((this.turn - 1) / 2) % 2 ? tide : null;
    if (next === this.closed) return;
    this.closed = next; this.sync();
    this.ev('banner', next ? { title: 'Marée haute', sub: 'Le sentier du lagon est submergé pendant 2 tours.' } : { title: 'Marée basse', sub: 'Le sentier du lagon est de nouveau ouvert.' });
    await this.sleep(1900);
  }

  // ---------- Tour d'un joueur : objet, dé, déplacement, case ----------
  async turnOf(p) {
    this.active = p.pid; p.panel = null; this.sync();
    this.ev('turn', { pid: p.pid });
    await this.scene('tour', p.bot || p.away ? null : p.cid);
    const roll = (label = 'Lancer le dé') => ({ v: 'roll', label }), dice = { n: 1, sides: p.piege ? 3 : 10, plus: 0, fixed: null }; // piege : un adversaire lui a donné un Dé baisé (1 à 3)
    const v = await this.ask(p, 'turn', p.piege ? 'Dé baisé : 1 à 3 !' : `À toi, ${p.name} !`, [roll(), ...[...new Set(p.items)].map((i) => ({ v: i, label: ITEMS[i].name, icon: ITEMS[i].icon, desc: ITEMS[i].desc, off: !this.usable(p, i) }))], { des: { n: 1, sides: dice.sides } });
    if (v !== 'roll') {
      this.spend(p, v);
      this.ev('item', { pid: p.pid, item: v, title: `${p.name} utilise ${ITEMS[v].name}` });
      await this.sleep(1300);
      if (ANTI_PIEGE.includes(v)) dice.sides = 10;
      if (v === 'double') dice.n = 2; else if (v === 'triple') dice.n = 3; else if (v === 'ressort') dice.plus = 5;
      else if (v === 'malin') dice.fixed = await this.ask(p, 'malin', 'Quel résultat veux-tu ?', Array.from({ length: 10 }, (_, i) => ({ v: i + 1, label: String(i + 1) })), { des: { n: 1, sides: 10 } });
      else await this.useItem(p, v);
      if (!dice.fixed) await this.ask(p, 'roll', `À toi, ${p.name} !`, [roll(dice.n > 1 ? `Lancer ${dice.n} dés` : undefined)], { des: { n: dice.n, sides: dice.sides } });
    }
    p.piege = false; this.sync(); // le Dé baisé ne dure qu'un tour, joué ou remplacé
    const values = dice.fixed ? [dice.fixed] : Array.from({ length: dice.n }, () => 1 + Math.floor(Math.random() * dice.sides));
    const steps = values.reduce((a, b) => a + b, 0) + dice.plus;
    this.ev('roll', { pid: p.pid, values, plus: dice.plus, total: steps, sides: dice.sides });
    await this.sleep(dureeDes(dice.n, dice.plus) * 1000);
    if (dice.n === 2 && values[0] === values[1]) await this.coins(p, K.DOUBLE_DICE_BONUS, `Double ! ${K.DOUBLE_DICE_BONUS} pièces`);
    await this.move(p, steps);
    await this.land(p);
    this.sync();
    await this.sleep(700);
  }

  // Un objet quitte le sac parce qu'il sert.
  spend(p, i) { p.items.splice(p.items.indexOf(i), 1); p.st.used++; this.sync(); }
  usable(p, i) {
    const foes = this.players.filter((q) => q !== p);
    if (ITEMS[i].passive) return false;
    if (i === 'boudeur') return foes.some((q) => !q.piege);
    if (i === 'grappin') return foes.some((q) => q.items.length);
    if (i === 'gant') return p.coins > 0 && foes.some((q) => q.coins);
    if (i === 'appeau') return foes.some((q) => q.coins || (q.comets && p.coins >= K.PIE_COMET));
    return true;
  }
  target(p, title, { off = () => false, kind = 'target', desc = (q) => `${few(q.comets, 'étoile')}, ${few(q.coins, 'pièce')}` } = {}) {
    return this.ask(p, kind, title, this.players.filter((q) => q !== p).map((q) => ({ v: q.pid, label: q.name, color: q.color, desc: desc(q), off: off(q) }))).then((v) => this.byId(v));
  }

  async useItem(p, v) {
    if (v === 'vortex' || v === 'tourbillon') {
      const foes = this.players.filter((q) => q !== p);
      const q = v === 'vortex' ? (foes.length > 1 ? await this.spin('Avec qui échanger ?', foes.map((f) => f.name), foes) : foes[0])
        : await this.target(p, 'Avec qui échanger ta place ?', { kind: 'swap', desc: (f) => `Étoile à ${this.loinDe(f.node)} cases` });
      return this.swapPlaces(p, q);
    }
    if (v === 'boudeur') {
      const q = await this.target(p, 'À qui donner le Dé baisé ?', { off: (f) => f.piege }); q.piege = true; this.sync();
      this.ev('banner', { title: `Dé baisé pour ${q.name} !`, sub: 'Son prochain dé ne fera que de 1 à 3.' }); return this.sleep(1900);
    }
    if (v === 'souffle') {
      return this.envole(p);
    }
    if (v === 'catapulte') { await this.warp(p, this[this.proche(p.node)], 'launch'); return this.offerComet(p); }
    if (v === 'appeau') return this.pie(p);
    if (v === 'gant') return this.duel(p, await this.target(p, 'Qui défies-tu ?', { off: (q) => !q.coins }));
    if (v === 'grappin') {
      const q = await this.target(p, 'À qui voler un objet ?', { off: (f) => !f.items.length, desc: (f) => f.items.map((i) => ITEMS[i].name).join(', ') || 'Sac vide' });
      const i = q.items.splice(Math.floor(Math.random() * q.items.length), 1)[0]; this.sync();
      return this.giveItem(p, i, `${p.name} vole ${ITEMS[i].name} à ${q.name}`);
    }
    if (v === 'mystere') {
      this.ev('banner', { title: 'Un bloc caché !', sub: 'Que contient-il ?' }); await this.sleep(1500);
      const w = weighted(K.HIDDEN);
      if (w !== 'comet') return this.coins(p, w, `Le bloc contenait ${w} pièces`);
      p.comets++; this.sync(); this.ev('comet', { pid: p.pid, title: `Le bloc cachait une étoile pour ${p.name} !` }); return this.scene('achat');
    }
  }
  // L’étoile la plus proche du joueur change de place.
  async envole(p, title = 'L’étoile s’envole !') {
    const quelle = this.proche(p.node), de = this[quelle]; this.placeComet(false, quelle); this.sync();
    this.ev('focus', { node: this[quelle], de, vol: 'envol', quelle, title, sub: 'Elle retombe plus loin.' }); return this.scene('vol');
  }
  async swapPlaces(p, q) {
    [p.node, q.node] = [q.node, p.node];
    this.ev('warp', { moves: [[p.pid, p.node], [q.pid, q.node]], how: 'spin' }); await this.sleep(1700);
  }
  async warp(p, node, how) { p.node = node; this.ev('warp', { moves: [[p.pid, node]], how }); await this.sleep(1700); }

  // Roulette montrée à tout le monde ; renvoie l'élément tiré.
  async spin(title, labels, values = labels, i = Math.floor(Math.random() * labels.length)) {
    this.ev('spin', { title, labels, i }); await this.sleep(3300);
    return values[i];
  }

  // Toute pièce gagnée ou perdue passe ici : c'est ce qui compte pour l’étoile « Grande fortune ».
  add(p, delta) { delta = Math.max(-p.coins, Math.round(delta)); p.coins += delta; if (delta > 0) p.st.rich += delta; return delta; }
  async coins(p, delta, title) {
    delta = this.add(p, delta);
    this.ev('coins', { pid: p.pid, delta, title }); this.sync();
    await this.sleep(Math.max(title ? 1300 : 700, attente(delta, !!title) * 1000)); // un gain attend la fin de sa cascade
    return delta;
  }

  // ---------- Déplacement et lieux de passage ----------
  async move(p, steps, dice = true) {
    while (steps > 0) {
      const next = this.exits(p.node, true), N = this.board.nodes, hasKey = p.items.includes('cle');
      const opts = next.map((n) => { const door = N[n].door && !N[p.node].door; return { v: n, node: n, label: N[n].label, door, off: door && !hasKey, desc: door && !hasKey ? 'Porte fermée : il faut une clé' : `${door ? 'Utilise une clé. ' : ''}${this.cometAt(n)}${this.indice(n)}` }; });
      const open = opts.filter((o) => !o.off);
      const to = open.length > 1 ? await this.ask(p, 'path', `Quel chemin ? Encore ${few(steps, 'case')}`, opts) : open[0].v;
      if (opts.find((o) => o.v === to).door) { this.spend(p, 'cle'); this.ev('item', { pid: p.pid, item: 'cle', title: `${p.name} ouvre la porte` }); await this.sleep(1300); }
      const place = N[p.node].type === 'D', ms = place ? 1500 : dureePas(this.board, p.node, to, steps); p.node = to; p.lap++; steps--; if (dice) p.st.steps++;
      this.ev('step', { pid: p.pid, node: to, left: steps, ms });
      await this.sleep(ms); // de la place du départ, il passe d'abord sous l'arche
      if (this.estComete(to)) await this.offerComet(p);
      if (N[to].place) await this.visit(p, N[to].place);
      if (p.node === to && this.typeOf(to) === 'K' && steps > 0) await this.bankFee(p);
    }
  }
  // Marche arrière, case par case, sans rien déclencher en route ni à l'arrivée. Au croisement du bois, on repart vers la place du départ, qui arrête la glissade.
  casePrecedente(i) { const N = this.board.nodes, l = N.filter((n) => n.next.includes(i)); return (l.find((n) => n.type === 'D') ?? l.find((n) => n.path === N[i].path) ?? l[0])?.id ?? i; }
  async recule(p, cases) {
    const N = this.board.nodes, nodes = []; for (let at = p.node; nodes.length < cases && N[at].type !== 'D';) nodes.push(at = this.casePrecedente(at));
    p.node = nodes.at(-1) ?? p.node; p.lap = Math.max(0, p.lap - nodes.length); const depart = N[p.node].type === 'D';
    this.ev('recul', { pid: p.pid, nodes }); this.ev('banner', { title: depart ? 'Retour au départ !' : `${few(nodes.length, 'case')} en arrière !`, sub: `${p.name} s’est fait péter dessus par un arbre.` });
    await this.sleep(((nodes.length + (depart ? N[p.node].via.length : 0)) * RECUL.PAS + RECUL.POSE) * 1000);
  }
  cometAt(n) { const d = this.loinDe(n) + 1; return d < 99 ? `Étoile à ${few(d, 'case')}` : ''; }

  // Ce qu'on trouve sur un chemin, rappelé au croisement.
  indice(n) {
    const L = this.lieux, id = this.board.nodes[n].path; if (!L || this.board.start[id] !== n) return '';
    const t = { moulin: `sac de ${L.sac} pièces au moulin`, colline: `étoile à ${L.prix} pièces au télescope`, sud: `puits à ${K.WELL_PRICE} pièces, ${L.jets + 1} chance${L.jets ? 's' : ''} sur ${K.WELL_ODDS}`, quai: `barque vers le bois, ${K.BOAT_PRICE} pièces`, cimetiere: 'la Pie, puis une case DTC', bois: 'objets, et un arbre fesses qui fait reculer', potager: 'raccourci vers l’est', ruelle: 'échoppe secrète', pont: 'traverse l’étang' }[id];
    return t ? `. ${t[0].toUpperCase()}${t.slice(1)}` : '';
  }
  visit(p, place) {
    if (place === 'P') return this.puits(p);
    if (place === 'H') return this.telescope(p);
    if (place === 'M') return this.moulin(p);
    if (place === 'N') return this.barque(p);
    if (place === 'S') return this.shop(p, SHOPS[this.board.shop]);
    if (place === 'F') return this.shop(p, SHOPS.secrete);
    if (place === 'O') return this.pie(p);
    if (place === 'W') return this.gift(p);
    if (place === 'T') { const done = p.lap >= (this.board.lapMin ?? LAP_MIN); if (done) { p.lap = 0; return this.coins(p, K.LAP_COINS, `Tour complet ! ${K.LAP_COINS} pièces pour ${p.name}`); } }
  }

  // ---------- Lieux de Brumebourg ----------
  async puits(p) {
    const L = this.lieux; if (p.coins < K.WELL_PRICE) return;
    const v = await this.ask(p, 'puits', `Jeter ${K.WELL_PRICE} pièces dans le puits ?`, [{ v: 'yes', label: 'Faire un vœu', prix: K.WELL_PRICE, desc: `${L.jets + 1} chance${L.jets ? 's' : ''} sur ${K.WELL_ODDS} de voir jaillir une étoile` }, { v: 'no', label: 'Passer' }]);
    if (v === 'no') return;
    this.add(p, -K.WELL_PRICE); L.jets++; const force = this.impose('P'), gagne = force ? force === 'gagne' : Math.random() < L.jets / K.WELL_ODDS; this.sync();
    this.ev('lieu', { lieu: 'puits', pid: p.pid, gagne }); await this.scene('puits');
    if (!gagne) { this.ev('banner', { title: 'Plouf !', sub: `Le prochain vœu aura ${few(L.jets + 1, 'chance')} sur ${K.WELL_ODDS}.` }); return this.sleep(1500); }
    L.jets = 0; p.comets++; this.sync(); this.ev('comet', { pid: p.pid, title: `Le puits exauce le vœu de ${p.name} !` }); await this.scene('achat');
  }
  async telescope(p) {
    const L = this.lieux; if (p.coins < L.prix) { this.ev('banner', { title: 'Le télescope', sub: `Une étoile coûte ${L.prix} pièces ici.` }); return this.sleep(1300); }
    const v = await this.ask(p, 'telescope', `Décrocher une étoile pour ${L.prix} pièces ?`, [{ v: 'yes', label: 'Oui, je la prends !', desc: `La suivante coûtera ${L.prix + K.SCOPE_STEP} pièces` }, { v: 'no', label: 'Non merci' }]);
    if (v === 'no') return;
    this.add(p, -L.prix); L.prix += K.SCOPE_STEP; this.sync(); this.ev('lieu', { lieu: 'telescope', pid: p.pid }); await this.scene('telescope');
    p.comets++; this.sync(); this.ev('comet', { pid: p.pid, title: `${p.name} décroche une étoile au télescope !` }); await this.scene('achat');
  }
  async moulin(p) {
    const n = this.lieux.sac; if (!n) { this.ev('banner', { title: 'Le moulin', sub: 'Son sac est vide pour l’instant.' }); return this.sleep(1200); }
    this.lieux.sac = 0; this.ev('lieu', { lieu: 'moulin', pid: p.pid, n }); this.sync(); await this.scene('moulin'); return this.coins(p, n, `${p.name} vide le sac du moulin : ${few(n, 'pièce')}`);
  }
  arrivee() { return this.board.start.bois + 1; }
  async barque(p) {
    if (p.coins < K.BOAT_PRICE) return; const to = this.arrivee();
    const v = await this.ask(p, 'barque', `Prendre la barque pour ${K.BOAT_PRICE} pièces ?`, [{ v: 'yes', label: 'Embarquer', prix: K.BOAT_PRICE, desc: `Vers le Bois aux lucioles. ${this.cometAt(to)}` }, { v: 'no', label: 'Rester à quai' }]);
    if (v === 'no') return;
    this.add(p, -K.BOAT_PRICE); p.node = to; this.ev('lieu', { lieu: 'barque', pid: p.pid, node: to }); this.sync(); await this.scene('barque');
  }

  async offerComet(p) {
    const price = this.price(p), two = price + K.COMET_PRICE;
    if (p.coins < price) { this.ev('banner', { title: 'L’étoile !', sub: `Il manque ${few(price - p.coins, 'pièce')} à ${p.name}.` }); return this.sleep(1700); }
    const v = await this.ask(p, 'comet', `Acheter l’étoile pour ${price} pièces ?`, [{ v: 'yes', label: 'Oui, je la prends !' },
      ...(p.items.includes('jumelle') ? [{ v: 'two', label: 'Deux étoiles !', icon: ITEMS.jumelle.icon, desc: `${two} pièces avec l’Étoile x2`, off: p.coins < two }] : []), { v: 'no', label: 'Non merci' }]);
    if (v === 'no') return;
    if (v === 'two') this.spend(p, 'jumelle');
    this.add(p, v === 'two' ? -two : -price); p.comets += v === 'two' ? 2 : 1; p.half = false; this.sync();
    this.ev('comet', { pid: p.pid, prise: p.node === this.comet2 ? 'comet2' : 'comet', n: v === 'two' ? 2 : 1, title: v === 'two' ? `${p.name} décroche deux étoiles !` : `${p.name} décroche une étoile !` });
    await this.scene('achat');
    const quelle = p.node === this.comet2 ? 'comet2' : 'comet', de = this[quelle]; this.placeComet(false, quelle, p); this.sync();
    this.ev('focus', { node: this[quelle], de, quelle, vol: 'nouvelle', title: 'Une nouvelle étoile est tombée !' });
    await this.scene('vol');
  }

  async shop(p, shop) {
    if (this.last) { this.ev('banner', { title: 'Boutique fermée', sub: 'C’est le dernier tour.' }); return this.sleep(1200); }
    if (p.items.length >= K.MAX_ITEMS) { this.ev('banner', { title: 'Sac plein', sub: `${p.name} ne peut rien acheter.` }); return this.sleep(1200); }
    const stock = shop.stock[K.isFirstHalf(this.turn, this.settings.turns) ? 0 : 1], cost = (i) => shop.prix?.[i] ?? ITEMS[i].price;
    if (!stock.some((i) => cost(i) <= p.coins)) return;
    const v = await this.ask(p, 'shop', `${shop.name} : tu as ${few(p.coins, 'pièce')}`, [
      ...stock.map((i) => ({ v: i, label: `${ITEMS[i].name} (${cost(i)})`, icon: ITEMS[i].icon, desc: ITEMS[i].desc, price: cost(i), off: cost(i) > p.coins })),
      { v: 'no', label: 'Ne rien acheter' }]);
    if (v === 'no') return;
    p.items.push(v); p.st.bought++;
    await this.coins(p, -cost(v), `${p.name} achète ${ITEMS[v].name}`);
  }

  // La Pie : vole des pièces (gratuit) ou une étoile (50 pièces).
  async pie(p) {
    const foes = this.players.filter((q) => q !== p), coins = foes.some((q) => q.coins), comets = foes.some((q) => q.comets);
    if (!coins && !(comets && p.coins >= K.PIE_COMET)) return;
    const v = await this.ask(p, 'pie', 'La Pie chapardeuse : que doit-elle voler ?', [{ v: 'coins', label: 'Des pièces', desc: 'Gratuit', off: !coins },
      { v: 'comet', label: 'Une étoile', desc: `${K.PIE_COMET} pièces`, off: !comets || p.coins < K.PIE_COMET }, { v: 'no', label: 'Rien du tout' }]);
    if (v === 'no') return;
    const q = await this.target(p, 'À qui ?', { off: (f) => (v === 'coins' ? !f.coins : !f.comets) });
    if (v === 'coins') return this.arrache(p, q);
    this.add(p, -K.PIE_COMET); q.comets--; p.comets++; this.sync();
    this.ev('comet', { pid: p.pid, title: `La Pie vole une étoile à ${q.name} pour ${p.name} !` }); await this.scene('achat');
  }

  // La Pie arrache la bourse de q pour p : q martèle son bouton, et plus sa jauge est pleine, moins il perd de pièces.
  async arrache(p, q) {
    const v = this.duelPie = { q, jauge: 0, appuis: 0, reserve: PIE.AVANCE, ouvert: false, t: 0, msg: { t: 'ev', e: 'pie', pid: q.pid, voleur: p.pid, max: butin(0, q.coins) } };
    try {
      this.cast(v.msg); while (v.t < PIE.ARRIVEE) { await this.sleep(PIE.PAS * 1000); v.t += PIE.PAS; v.ouvert = v.t > PIE.ARRIVEE - 0.35; } // ouvert un peu avant l'écran, pour ne perdre aucun appui
      const [lent, vif] = PIE.ROBOTS[this.settings.level] ?? PIE.ROBOTS[1], rythme = lent + Math.random() * (vif - lent); let elan = 0;
      for (let k = 0; k < Math.round(PIE.DUREE / PIE.PAS) && v.jauge < 1; k++) {
        await this.sleep(PIE.PAS * 1000); v.t += PIE.PAS; v.reserve = Math.min(PIE.AVANCE, v.reserve + PIE.CADENCE * PIE.PAS); if (v.jauge >= 1) break;
        v.jauge = Math.max(0, v.jauge - PIE.FUITE * PIE.PAS); if (q.bot || q.away) for (elan += rythme * PIE.PAS; elan >= 1; elan--) this.appuiPie(v);
        this.cast({ t: 'pie', j: +v.jauge.toFixed(3), n: v.appuis });
      }
      if (v.jauge < 1) await this.sleep(PIE.GRACE * 1000);
    } finally { this.duelPie = null; }
    const n = -this.add(q, -butin(v.jauge, q.coins)), attend = (s) => this.sleep(s * 1000);
    this.ev('pieFin', { pid: q.pid, voleur: p.pid, n, j: v.jauge }); if (!n) return attend(PIE.RATE);
    await attend(PIE.PERTE); this.ev('coins', { pid: q.pid, delta: -n }); this.sync();
    await attend(PIE.REMISE - PIE.PERTE); this.add(p, n); this.ev('coins', { pid: p.pid, delta: n }); this.sync(); await attend(finVol(n) - PIE.REMISE);
  }
  appuiPie(v) { if (v.jauge < 1) { v.jauge = Math.min(1, v.jauge + PIE.GAIN); v.appuis++; } }
  // Un appui de la victime. Au-delà de la cadence permise, il ne compte pas.
  defend(cid, pid) { const v = this.duelPie; if (!v?.ouvert || v.q.pid !== pid || v.q.cid !== cid || v.q.away || v.reserve < 1) return; v.reserve--; this.appuiPie(v); }

  // Le Baron au passage : un cadeau forcé et inutile.
  async gift(p) {
    if (this.impose('W') === 'pitie' || (this.isLastPlace(p) && Math.random() < 0.5)) return this.coins(p, K.GIFT_LAST, `Le Baron a pitié : ${K.GIFT_LAST} pièces pour ${p.name}`);
    if (!p.coins) { this.ev('banner', { title: 'Le Baron ricane', sub: `${p.name} n’a pas une pièce à prendre.` }); return this.sleep(1500); }
    const die = p.items.length < K.MAX_ITEMS && Math.random() < 0.5, n = Math.min(p.coins, between(K.GIFT_PRICE));
    if (die) p.items.push('boudeur');
    await this.coins(p, -n, `Le Baron vend ${die ? 'un Dé baisé' : 'une babiole cassée'} à ${p.name} : ${few(n, 'pièce')}`);
  }

  async bankFee(p) {
    const n = Math.min(p.coins, this.final ? K.BANK_FEE_FINAL : K.BANK_FEE);
    if (!n) return;
    this.bank += n; await this.coins(p, -n, `Banque : ${p.name} dépose ${few(n, 'pièce')}`);
  }

  // ---------- Objets reçus ----------
  itemPool(list) { return list.filter((i) => i !== 'cle' || this.board.hasDoor); }
  async giveItem(p, i, title = `${p.name} reçoit ${ITEMS[i].name}`) {
    this.ev('item', { pid: p.pid, item: i, title }); await this.sleep(1600);
    if (p.items.length >= K.MAX_ITEMS) {
      const v = await this.ask(p, 'discard', 'Sac plein : quel objet jeter ?', [...p.items, i].map((x, k) => ({ v: k, item: x, label: ITEMS[x].name, icon: ITEMS[x].icon, desc: k === K.MAX_ITEMS ? 'Le nouvel objet' : ITEMS[x].desc })));
      p.items = [...p.items, i].filter((_, k) => k !== v);
    } else p.items.push(i);
    this.sync();
  }

  // ---------- Cases d'arrivée ----------
  async land(p) {
    const type = this.typeOf(p.node), k = this.final ? 2 : 1;
    p.panel = type === 'B' ? 0 : type === 'R' ? 1 : 2; this.sync();
    if (this.final) await this.meet(p);
    switch (type) {
      case 'B': return this.coins(p, K.BLUE * k);
      case 'R': p.st.red++; return this.coins(p, -K.RED * k);
      case 'E': p.st.event++; return this.mapEvent(p);
      case 'C': return this.chance(p);
      case 'I': return this.itemSpace(p);
      case 'V': return this.versus(p);
      case 'X': return this.destiny(p);
      case 'G': p.st.baron++; return this.baron(p);
      case 'K': {
        const n = this.bank; this.bank = 0;
        if (n) return this.coins(p, n, `${p.name} vide la banque : ${few(n, 'pièce')} !`);
        this.ev('banner', { title: 'Banque', sub: 'Le coffre est vide.' }); return this.sleep(1500);
      }
    }
  }

  // 5 derniers tours : s'arrêter sur la case d'un adversaire déclenche un duel.
  async meet(p) {
    const foes = this.players.filter((q) => q !== p && q.node === p.node && q.coins);
    if (!foes.length || !p.coins) return;
    this.ev('banner', { title: 'Rencontre !', sub: 'Deux joueurs sur la même case : duel !' }); await this.sleep(1700);
    const q = foes.length === 1 ? foes[0] : this.byId(await this.ask(p, 'target', 'Contre qui te bats-tu ?', foes.map((f) => ({ v: f.pid, label: f.name, color: f.color, desc: few(f.coins, 'pièce') }))));
    await this.duel(p, q);
  }
  async duel(p, q) {
    const max = Math.min(p.coins, q.coins), stakes = [...K.DUEL_STAKES.filter((n) => n < max), max];
    const stake = await this.ask(p, 'stake', `Duel contre ${q.name} : quelle mise ?`, stakes.map((n) => ({ v: n, label: few(n, 'pièce') })));
    this.ev('banner', { title: `${p.name} défie ${q.name}`, sub: `${few(stake, 'pièce')} en jeu` }); await this.sleep(2000);
    await this.minigame({ kind: 'duel', players: [p, q], stake });
  }

  async chance(p) {
    const w = K.CHANCE, list = [['coins', w.coins]];
    if (!this.last) { list.push(['item', w.item]); if (this.board.hasDoor) list.push(['key', w.key]); if (K.inLowerHalf(this.placeOf(p), this.players.length) && p.items.length < K.MAX_ITEMS) list.push(['bag', w.bag]); }
    if (!p.half) list.push(['half', w.half]);
    const kind = this.impose('C') ?? weighted(list), won = kind === 'coins' ? pick(K.CHANCE_COINS) : kind === 'item' ? pick(CHANCE_ITEMS) : kind === 'key' ? 'cle' : null;
    const label = (k, x) => ({ coins: `${x} pièces`, item: ITEMS[x]?.name, key: ITEMS.cle.name, bag: 'Sac à objets', half: 'Étoile à moitié prix' }[k]);
    const lot = { k: kind, x: won }, parts = shuffle([lot, ...shuffle(K.CHANCE_COINS.filter((n) => n !== won)).slice(0, 2).map((x) => ({ k: 'coins', x })), ...list.filter(([k]) => k !== 'coins' && k !== kind).map(([k]) => ({ k, x: k === 'item' ? pick(CHANCE_ITEMS) : null }))]);
    this.ev('spin', { pid: p.pid, title: 'Chance !', labels: parts.map((o) => label(o.k, o.x)), parts, i: parts.indexOf(lot) }); await this.sleep(DUREE_CHANCE);
    if (kind === 'coins') return this.coins(p, won, `${p.name} gagne ${won} pièces`);
    if (kind === 'half') { p.half = true; this.sync(); this.ev('banner', { title: 'Moitié prix !', sub: `La prochaine étoile de ${p.name} coûtera ${this.price(p)} pièces.` }); return this.sleep(1900); }
    if (kind === 'bag') {
      while (p.items.length < K.MAX_ITEMS) p.items.push(pick(this.itemPool(SPACE_ITEMS)));
      this.sync(); this.ev('banner', { title: 'Sac à objets !', sub: `Le sac de ${p.name} est plein.` }); return this.sleep(1900);
    }
    return this.giveItem(p, won);
  }

  // Roue en solo : le joueur l'arrête lui-même. Une part est occupée par Petit Tonnerre.
  async itemSpace(p) {
    if (this.last) { this.ev('banner', { title: 'Case Objet', sub: 'Sans effet au dernier tour.' }); return this.sleep(1400); }
    const slots = shuffle([...shuffle(this.itemPool(SPACE_ITEMS)).slice(0, 5), 'rate']);
    const jeu = this.jeuObjet = this.impose('I') ?? pick(JEUX_OBJET.filter((j) => j !== this.jeuObjet)); // jamais deux fois de suite le même
    if (jeu !== 'roue') {
      const item = await this.minigame({ kind: 'objet', id: jeu, players: [p], items: slots });
      if (item && item !== 'rate') return this.giveItem(p, item);
      return;
    }
    const v = await this.ask(p, 'wheel', 'Arrête la roue !', slots.map((i, k) => ({ v: k, label: ITEMS[i]?.name ?? 'Petit Tonnerre', icon: ITEMS[i]?.icon ?? 'ϟ' })));
    if (slots[v] !== 'rate') return this.giveItem(p, slots[v]);
    this.ev('banner', { title: 'Petit Tonnerre !', sub: `Raté : rien pour ${p.name}.` }); await this.sleep(1700);
  }

  async versus(p) {
    await this.coins(p, K.VS_COINS, 'Case VS !');
    this.usedVs.add(p.node); this.sync();
    await this.ask(p, 'roll', 'Lance le dé de la mise !', [{ v: 'roll', label: 'Lancer le dé' }], { des: { n: 1, sides: K.VS_DIE } });
    const stake = 1 + Math.floor(Math.random() * K.VS_DIE);
    this.ev('roll', { pid: p.pid, values: [stake], plus: 0, total: 0, sides: K.VS_DIE }); await this.sleep(dureeDes(1) * 1000);
    let pot = 0;
    for (const q of this.players) { const n = -this.add(q, -stake); pot += n; this.ev('coins', { pid: q.pid, delta: -n }); }
    const low = pot < K.VS_MIN_POT; if (low) pot += K.VS_ADD;
    this.sync(); this.ev('banner', { title: `Cagnotte : ${pot} pièces`, sub: `Mise de ${few(stake, 'pièce')} chacun${low ? `, et la maison en ajoute ${K.VS_ADD}` : ''}` }); await this.sleep(2300);
    await this.minigame({ kind: 'vs', pot });
  }

  // Coup du sort : trois blocs à prendre dans l'ordre qu'on veut, qui donne, quoi, à qui (règles : shared/sort.js, scène : public/js/sort.js).
  async destiny(p) {
    const T = SORT.TEMPS, S = this.sort = { pid: p.pid, tour: 0, ou: 1, pris: [null, null, null] }, bourses = () => this.players.map((q) => [q.pid, q.coins, q.comets]); // ou : bloc sous lequel se tient le joueur
    const dire = (etape, plus = {}) => { Object.assign(S, { etape, quand: Date.now(), bourses: bourses(), ...plus }); this.ev('sort', S); };
    try {
      dire('entree'); await this.sleep(T.entree * 1000);
      for (let tour = 0; tour < 3; tour++) await this.frappe(p, S, dire, tour);
      const source = this.byId(S.pris[0]), cible = this.byId(S.pris[2]), issue = SORT.issue(S.pris[1], source, cible); dire('issue', { issue });
      await this.sleep(T.compte * 1000); this.transfert(source, cible, issue); this.sync();
      await this.sleep((T[issue.genre] - T.compte) * 1000);
      dire('fin'); await this.sleep(T.fin * 1000);
    } finally { this.sort = null; }
  }
  // Un saut : les blocs encore libres défilent tous, le joueur va sous celui qu'il veut et fige la face qu'il voit.
  async frappe(p, S, dire, tour) {
    const gens = (sauf) => this.players.map((q) => q.pid).filter((q) => q !== sauf), force = this.impose('X'); // le même joueur ne peut pas être des deux côtés
    const listes = [gens(S.pris[2]), force ? [force] : SORT.actions(), gens(S.pris[0])], bandes = listes.map((l, b) => (S.pris[b] === null ? SORT.bande(l) : null));
    dire('bloc', { tour, bandes }); const libres = [0, 1, 2].filter((b) => bandes[b]), vue = (plus = 0) => `${S.ou}:${SORT.vue(Date.now() - S.quand + plus, tour, SORT.FACES)}`;
    let options = libres.flatMap((b) => bandes[b].map((_, i) => ({ v: `${b}:${i}` })));
    if (p.bot || p.away) { await this.sleep(300 + Math.random() * 500); const b = pick(libres); if (b !== S.ou) { this.sousBloc(b); await this.sleep(500); } await this.sleep(Math.random() * 900); options = [{ v: vue(750) }]; } // 750 : réflexion d'un bot dans ask
    const [b, i] = (await this.ask(p, 'sort', 'Saute !', options, { delai: Infinity })).split(':').map(Number);
    S.pris[b] = bandes[b][i]; dire('pris', { b, i, ou: SORT.proche(b, S.pris) ?? b }); await this.sleep(SORT.TEMPS.pris * 1000);
  }
  sousBloc(b) { const S = this.sort; if (S?.etape !== 'bloc' || S.pris[b] !== null || S.ou === b) return; S.ou = b; this.ev('sortVa', { b }); }
  transfert(a, b, { pieces, cometes }) {
    if (pieces) { const n = pieces > 0 ? -this.add(a, -pieces) : this.add(a, -pieces); const s = Math.sign(pieces); this.add(b, s * n); for (const [q, d] of [[a, -s * n], [b, s * n]]) this.ev('coins', { pid: q.pid, delta: d }); }
    a.comets -= cometes; b.comets += cometes;
  }

  async baron(p) {
    const force = this.impose('G'); if (force ? force === 'pitie' : this.isLastPlace(p) && Math.random() < 1 / 3) return this.coins(p, K.BARON_LAST, `Le Baron prend ${p.name} en pitié : ${K.BARON_LAST} pièces`);
    const gift = pick(K.BARON_GIFTS), joke = pick(['1 000 pièces', '100 étoiles']);
    const labels = { don: `Don de ${gift} pièces`, moitie: 'Moitié des pièces', tous: 'Tout le monde paie', comete: 'Une étoile', mini: 'Épreuve du Baron', revolution: 'Révolution', melange: 'Mélange', blague: joke };
    const list = shuffle(K.BARON.filter((k) => k !== 'mini' || this.neufs(BARON_MINIS).length)).slice(0, K.baronSize(K.isFirstHalf(this.turn, this.settings.turns)));
    if (force && !list.includes(force)) list[0] = force;
    const v = await this.spin('DTC', list.map((k) => labels[k]), list, force ? list.indexOf(force) : undefined);
    await this.baronEvent(p, v, gift, joke);
  }
  async baronEvent(p, v, gift, joke) {
    if (v === 'don') return this.coins(p, -gift, `${p.name} « offre » ${few(Math.min(gift, p.coins), 'pièce')} au Baron`);
    if (v === 'moitie') return this.coins(p, -Math.ceil(p.coins / 2), `Le Baron prend la moitié des pièces de ${p.name}`);
    if (v === 'tous') {
      this.ev('storm', { title: 'Tout le monde paie !', sub: `${K.BARON_ALL} pièces chacun` }); await this.sleep(1500);
      for (const q of this.players) this.ev('coins', { pid: q.pid, delta: this.add(q, -K.BARON_ALL) });
      this.sync(); return this.sleep(1300);
    }
    if (v === 'comete') {
      if (p.comets) { p.comets--; this.sync(); this.ev('storm', { title: 'Étoile confisquée !', sub: `${p.name} perd une étoile.` }); return this.sleep(2300); }
      if (Math.random() < 0.5) return this.coins(p, K.BARON_CONSOLE, `Pas d’étoile ? Le Baron donne ${K.BARON_CONSOLE} pièces à ${p.name}`);
      this.ev('banner', { title: 'Du balai !', sub: `Le Baron chasse ${p.name}, qui n’a pas d’étoile.` }); return this.sleep(1900);
    }
    if (v === 'mini') return this.minigame({ kind: 'baron' });
    if (v === 'revolution') {
      const each = Math.floor(this.players.reduce((n, q) => n + q.coins, 0) / this.players.length);
      let gros = 0; for (const q of this.players) { const d = this.add(q, each - q.coins); gros = Math.max(gros, d); this.ev('coins', { pid: q.pid, delta: d }); }
      this.ev('banner', { title: 'Révolution !', sub: `${few(each, 'pièce')} pour chacun.` }); this.sync(); return this.sleep(Math.max(2200, attente(gros) * 1000));
    }
    if (v === 'melange') {
      const nodes = shuffle(this.players.map((q) => q.node)); this.players.forEach((q, i) => { q.node = nodes[i]; });
      this.ev('banner', { title: 'Mélange !', sub: 'Toutes les places sont redistribuées.' });
      this.ev('warp', { moves: this.players.map((q) => [q.pid, q.node]), how: 'spin' }); this.sync(); return this.sleep(2200);
    }
    this.ev('banner', { title: `Le Baron exige ${joke} !`, sub: 'C’était une blague. Il s’enfuit en riant.' }); await this.sleep(2300);
  }

  // Brumebourg : chaque quartier a son événement.
  async zoneEvent(p, zone) {
    const joue = async (lieu, title, sub, plus = {}) => { this.ev('lieu', { lieu, pid: p.pid, ...plus }); this.ev('banner', { title, sub }); await this.scene(lieu); };
    if (zone === 'pont') { // un feu follet : la moitié basse du classement est déposée près d'une étoile
      const N = this.board.nodes.filter((n) => !n.door && n.type !== 'D' && n.id !== p.node), pres = K.inLowerHalf(this.placeOf(p), this.players.length) ? N.filter((n) => this.loinDe(n.id) === K.WISP_GAP) : [];
      await joue('feufollet', 'Feu follet !', `${p.name} est emporté par la brume…`); return this.warp(p, pick(pres.length ? pres : N.filter((n) => n.type === 'B' && !this.estComete(n.id))).id, 'launch');
    }
    if (zone === 'quai') { await joue('peche', 'Ça mord !', `${p.name} remonte la ligne…`); const n = between(K.QUAY_COINS); return this.coins(p, n, `Pêche miraculeuse : ${few(n, 'pièce')}`); }
    if (zone === 'bois') { // l'arbre fesses
      this.ev('lieu', { lieu: 'prout', pid: p.pid, cri: true }); this.ev('banner', { title: 'Ça gargouille…', sub: 'L’arbre fesses ne peut plus se retenir.' }); await this.scene('prout'); return this.recule(p, 5);
    }
    if (zone === 'moulin') { await joue('rafale', 'Coup de vent !', `${p.name} est poussé de 5 cases.`); return this.move(p, 5, false); }
    await joue('cloche', 'La cloche sonne !', 'L’étoile change de place…'); return this.envole(p, 'L’étoile s’envole !');
  }

  // Événements propres aux plateaux de Cap Comète.
  async mapEvent(p) {
    const kind = this.board.event;
    if (kind === 'zones') return this.zoneEvent(p, this.board.nodes[p.node].path);
    if (kind === 'geyser') {
      this.ev('banner', { title: this.board.eventTitle || 'Geyser !', sub: `${p.name} ${this.board.eventSub || 's’envole…'}` }); await this.sleep(1200);
      return this.warp(p, pick(this.board.nodes.filter((n) => n.type === 'B' && n.id !== p.node && !this.estComete(n.id))).id, 'launch');
    }
    if (kind === 'eruption') {
      this.ev('eruption', { title: 'Éruption !', sub: `Chacun perd jusqu’à ${2 + this.pressure} pièces.` }); await this.sleep(1700);
      for (const q of this.players) this.ev('coins', { pid: q.pid, delta: this.add(q, -2 - this.pressure) });
      this.pressure = 0; this.sync(); return this.sleep(1300);
    }
    if (kind === 'glissade') {
      this.ev('banner', { title: 'Verglas !', sub: `${p.name} glisse de 5 cases.` }); await this.sleep(1200);
      return this.move(p, 5, false);
    }
    const q = pick(this.players.filter((x) => x !== p));
    this.ev('banner', { title: 'Le manège tourne !', sub: `${p.name} et ${q.name} échangent leurs places.` }); await this.sleep(1400);
    return this.swapPlaces(p, q);
  }

  // ---------- Mini-jeux ----------
  // Chaque joueur valide pour lui ; sans pid, tous ceux de cet écran.
  ready(cid, pid) {
    if (this.phase !== 'intro' || !this.goNow) return;
    for (const p of this.who) if (p.cid === cid && !p.bot && (pid === undefined || p.pid === pid)) this.readySet.add(p.pid);
    this.sync(); this.checkReady();
  }
  checkReady() {
    if (this.phase !== 'intro' || !this.goNow) return;
    const need = this.who.filter((p) => !p.bot && !p.away);
    if (need.length ? need.every((p) => this.readySet.has(p.pid)) : this.who.some((p) => !p.bot) || !this.clients.size) this.goNow(); // que des bots : on laisse le temps de lire
  }
  // Entraînement pendant la consigne : le vrai mini-jeu tourne en boucle, sans rien compter, jusqu'à ce que tout le monde soit prêt.
  practice(make) {
    let clock = performance.now(), n = 0, wait = null; const m0 = this.mini.def, annonce = this.passe; // il commence quand l'annonce est finie
    const fin = this.mini.def.fine ? 8 : 1000 / 30; // jeux de réflexe : on regarde l'heure plus souvent, un appui attend moins
    const timer = setInterval(() => {
      if (this.dead || this.phase !== 'intro') return clearInterval(timer);
      if (this.gele || (annonce && this.passe === annonce)) { clock = performance.now(); return; }
      try {
        let k = 0; for (; performance.now() - clock > 33.4 && k < 6; k++) { clock += 1000 / 30; if (!this.mini.over) this.mini.step(1 / 30); if (wait !== null) wait -= 1 / 30; }
        if (performance.now() - clock > 200) clock = performance.now();
        if (!k && m0.fine) return;
        const m = this.mini, people = m.players.filter((p) => !p.auto);
        if (wait === null && (m.over || people.every((p) => !p.alive || p.done))) wait = 1.6; // plus personne à l'essai : on recommence
        if (wait !== null && wait <= 0) { wait = null; this.mini = make(true); this.miniMsg.snap = this.mini.snap(); this.cast({ t: 'retry', snap: this.miniMsg.snap }); return; }
        if (++n % 2 === 0 || m.def.fine || m.fx.length) this.cast(m.snap());
      } catch (e) { console.error(e); clearInterval(timer); }
    }, fin);
    return timer;
  }
  // Jamais deux fois le même mini-jeu dans une partie, tous types de manches confondus.
  neufs(pool) { return pool.filter((i) => !this.played.includes(i)); }
  // Partie plus longue que la liste : on reprend ceux qui sont sortis le moins souvent, en commençant par les plus anciens.
  reprises(pool) {
    const fois = (i) => this.played.filter((j) => j === i).length, moins = Math.min(...pool.map(fois));
    const l = pool.filter((i) => fois(i) === moins).sort((a, b) => this.played.lastIndexOf(a) - this.played.lastIndexOf(b)); return l.slice(0, Math.ceil(l.length / 3));
  }
  nextMini(pool) { const neufs = this.neufs(pool), id = pick(neufs.length ? neufs : this.reprises(pool)); this.played.push(id); return id; }
  // Format et mini-jeu du tour : couleurs des panneaux, puis types autorisés dans les réglages.
  pickTurnMini() {
    const pids = this.players.map((p) => p.pid), pool = (f) => MINI_IDS.filter((i) => (MINIS[i].format === f || (f === 'tous' && pids.length === 2 && MINIS[i].format === 'duel')) && this.settings.types.includes(MINIS[i].format === 'duel' ? 'tous' : miniType(i)));
    const formats = ['tous', 'seul', 'equipes'].filter((f) => pool(f).length && (f === 'tous' || pids.length > 2));
    let m;
    if (this.settings.mode === 'plateau') {
      for (const p of this.players) if (p.panel !== 0 && p.panel !== 1) p.panel = Math.random() < 0.5 ? 0 : 1; // les autres cases tirent leur couleur
      m = K.matchup(Object.fromEntries(this.players.map((p) => [p.pid, p.panel])));
    }
    const libres = formats.filter((f) => this.neufs(pool(f)).length), choix = libres.length ? libres : formats; // un format épuisé laisse sa place à ceux qui ont encore un mini-jeu neuf
    if (!m || !choix.includes(m.format)) m = K.forceFormat(choix.length ? pick(choix) : 'tous', pids);
    const games = pool(m.format), liste = games.length ? games : MINI_IDS.filter((i) => MINIS[i].format === 'tous'), tous = formats.length ? formats.flatMap(pool) : liste, neufs = this.neufs(tous), id = this.nextMini(liste);
    // Ce que montre le manège : le mini-jeu tiré, parmi ceux qui pouvaient encore sortir.
    return { ...m, id, tirage: { ids: shuffle([id, ...shuffle((neufs.length ? neufs : tous).filter((i) => i !== id)).slice(0, 13)]), neufs: neufs.length } };
  }
  // Duel : quatre fois sur dix un mini-jeu réservé aux duels, sinon n'importe lequel qui se joue à deux.
  duelPool() { const own = Math.random() < 0.4 && this.neufs(MINI_IDS.filter((i) => MINIS[i].format === 'duel')).length; return MINI_IDS.filter((i) => (own ? MINIS[i].format === 'duel' : ['tous', 'equipes'].includes(MINIS[i].format))); }
  // kind : turn (fin de tour), vs (cagnotte), duel (mise à deux), baron (chaque perdant paie) ou objet (case Objet, renvoie l'objet).
  async minigame({ kind = 'turn', id: voulu = 'pince', players: who = this.players, stake = null, pot = null, items = null } = {}) {
    const all = MINI_IDS.filter((i) => MINIS[i].format === 'tous'), allowed = all.filter((i) => this.settings.types.includes(miniType(i)));
    const m = this.essai && kind !== 'objet' ? { id: this.essai.id, ...K.forceFormat(MINIS[this.essai.id].format === 'duel' ? 'tous' : MINIS[this.essai.id].format, this.players.map((p) => p.pid)) } : kind === 'turn' ? this.pickTurnMini()
      : { id: kind === 'objet' ? voulu : this.nextMini(kind === 'baron' ? BARON_MINIS : kind === 'duel' ? this.duelPool() : allowed.length ? allowed : all) };
    const id = m.id, double = kind === 'turn' && this.settings.mode === 'plateau' && K.isDoubled(this.turn, this.settings.turns);
    const solo = kind === 'objet', live = who.some((p) => !p.bot && !p.away); this.again = false;
    if (solo) this.played.push(id);
    const annonce = this.essai?.vu ? null : solo ? 'objet' : m.tirage?.ids.length > 1 ? 'tirage' : 'annonce'; if (this.essai) this.essai.vu = true; // en essai, l'annonce n'est jouée que la première fois
    const introMs = (this.essai ? 36e5 : live ? READY_MS : (solo ? 3500 : 6000) + SCENES[annonce] * 1000) / this.speed;
    this.phase = 'intro'; this.readySet = new Set(); this.who = who;
    let sides = { teams: m.teams, solo: m.solo }; // équipes tirées une seule fois, gardées de l'entraînement à la manche
    const make = (training) => new Mini(id, who.map((p) => ({ pid: p.pid, auto: p.bot || p.away })), training ? 0 : this.settings.level, { ...sides, boss: kind === 'baron', entrainement: training, items: training && items ? shuffle(items) : items });
    this.mini = make(live);
    const teams = this.mini.def.teams || this.mini.def.versus ? Object.fromEntries(this.mini.players.map((p) => [p.pid, p.team])) : null;
    if (teams) sides = { teams, solo: this.mini.solo?.pid };
    this.miniMsg = { t: 'mini', id, teams, kind, stake, pot, double, stage: 'intro', practice: live, who: who.map((p) => p.pid), ms: introMs, snap: this.mini.snap() };
    this.sync(); this.cast({ ...this.miniMsg, annonce, tirage: m.tirage }); if (annonce) this.scene(annonce).catch(() => {});
    const training = live && this.speed === 1 ? this.practice(make) : null; let late;
    await new Promise((r) => { this.goNow = r; late = setTimeout(r, introMs); this.checkReady(); });
    clearTimeout(late); clearInterval(training);
    this.goNow = null; this.passe = null;
    this.continue();
    if (this.again) return; // réglages de l'essai modifiés : on prépare une nouvelle manche
    this.phase = 'mini';
    this.mini = make(false);
    this.miniMsg = { ...this.miniMsg, stage: 'play', snap: this.mini.snap() };
    this.sync(); const lead = this.mini.def.prelude || 0, maison = sceneMaison(id, this.mini.def), entree = !maison && !solo; this.cast({ ...this.miniMsg, count: 3, lead, entree }); // lead : scène d'arrivée propre au mini-jeu, avant le décompte
    if (entree) { await this.scene('entree'); this.cast({ t: 'compte', n: 3 }); }
    this.tenu = this.direct = false; await this.sleep(3200 + lead * 1000);
    const dt = 1 / 30;
    let clock = performance.now(), n = 0; this.direct = true;
    while (!this.mini.over) {
      if (this.tenu) { await this.relancer(); clock = performance.now(); }
      const fin = this.mini.def.fine && this.speed === 1; let k = 0; await this.sleep(fin ? 8 : 1000 / 30); if (this.tenu) continue;
      if (this.speed > 1) for (let i = 0; i < 60 && !this.mini.over; i++) this.mini.step(dt);
      else { while (performance.now() - clock > 33.4 && k++ < 6 && !this.mini.over) { clock += 1000 / 30; this.mini.step(dt); } if (k > 6) clock = performance.now(); }
      if (fin && !k) continue;
      if (++n % 2 === 0 || this.mini.def.fine || this.mini.over || this.mini.fx.length) this.cast(this.mini.snap());
    }
    this.direct = false;
    if (this.mini.record) nouveauRecord(this.mini.record.burgers, this.byId(this.mini.record.pid)?.name ?? '');
    const results = this.mini.results(), item = solo ? this.mini.item ?? null : undefined;
    this.payout(kind, id, results, { stake, pot, double });
    for (const r of results) { const p = this.byId(r.pid); this.add(p, r.coins); if (r.win && kind !== 'baron' && !solo) p.st.mini++; }
    if (solo) await this.sleep(900);
    else { this.cast({ t: 'fin', id, court: maison, gagnants: results.filter((r) => r.place === 1).map((r) => r.pid), egalite: results.every((r) => r.place === 1) }); await this.scene(maison ? 'finCourte' : 'fin'); }
    const bilan = { t: 'results', id, results, item }; if (this.essai?.attend) this.bilan = bilan;
    this.cast(bilan);
    this.sync();
    if (this.bilan) { await new Promise((r) => { this.suite = r; }); this.suite = this.bilan = null; if (this.dead) throw new Error('closed'); } else await this.sleep(solo ? 2600 : 5500);
    this.ev('rideau'); await this.scene('rideau');
    this.mini = null; this.miniMsg = null; this.phase = 'board';
    this.sync();
    await this.sleep(700);
    return item;
  }

  // Pièces de chaque résultat selon le type de mini-jeu.
  payout(kind, id, results, { stake = 0, pot = 0, double = false } = {}) {
    const tie = results.every((r) => r.place === 1), shares = kind === 'vs' ? K.vsPayout(pot, Object.fromEntries(results.map((r) => [r.pid, r.place]))) : null;
    for (const r of results) {
      const first = r.place === 1, solo = ['tous', 'duel'].includes(MINIS[id].format); r.win = first && (!tie || solo);
      if (kind === 'objet') r.coins = 0;
      else if (kind === 'vs') r.coins = shares[r.pid];
      else if (kind === 'duel') r.coins = tie ? 0 : first ? stake : -stake;
      else if (kind === 'baron') r.coins = first ? 0 : -Math.min(K.BARON_MINI, this.byId(r.pid)?.coins ?? K.BARON_MINI);
      else r.coins = (MINIS[id].coins ? Math.floor(r.score) : solo ? K.ffaCoins(r.place) : tie ? K.TEAM_TIE : first ? K.TEAM_WIN : 0) * (double ? 2 : 1);
    }
    return results;
  }

  // Étoiles bonus tirées parmi les catégories où quelqu'un s'est distingué.
  drawBonus() {
    const n = K.bonusCount(this.settings.bonus, this.settings.turns), steps = this.players.map((p) => p.st.steps);
    const won = (b) => (b.key === 'slow' ? this.players.filter((p) => p.st.steps === Math.min(...steps)) : this.players.filter((p) => p.st[b.key] && p.st[b.key] === Math.max(...this.players.map((q) => q.st[b.key]))));
    const list = this.settings.bonus === 'classique' ? K.BONUS.filter((b) => b.classic) : shuffle(K.BONUS);
    return list.map((b) => ({ ...b, winners: won(b) })).filter((b) => b.winners.length).slice(0, n);
  }
  async finale(board) {
    this.active = null;
    const bonus = [];
    if (board) for (const { title, sub, winners } of this.drawBonus()) {
      winners.forEach((p) => { p.comets++; });
      bonus.push({ title, sub, pids: winners.map((p) => p.pid) });
      this.ev('comet', { pid: winners[0].pid, title: `${title} : ${winners.map((p) => p.name).join(', ')}`, sub: `Étoile bonus pour ${sub}` });
      this.sync();
      await this.scene('achat');
    }
    const rank = [...this.players].sort((a, b) => b.comets - a.comets || b.coins - a.coins).map((p) => ({ pid: p.pid, place: this.placeOf(p), comets: p.comets, coins: p.coins, wins: p.st.mini }));
    this.phase = 'end';
    this.endMsg = { t: 'end', bonus, rank };
    this.sync(); this.cast(this.endMsg);
  }
}
export { MINIS };

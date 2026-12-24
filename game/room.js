// Une partie : salon, tours de plateau, objets, mini-jeux et finale. Le serveur décide de tout.
// Les prix, gains et tirages viennent de shared/rules.js, qui regroupe aussi les adaptations de 2 à 8 joueurs.
import { MAPS, buildMap } from '../shared/maps.js';
import { ITEMS, MINIS, SHOPS, CHANCE_ITEMS, SPACE_ITEMS, BARON_MINIS, MINI_TYPES, miniType } from '../shared/content.js';
import * as K from '../shared/rules.js';
import { Mini, MINI_IDS } from './minigames.js';
import { nouveauRecord } from './memoire.js';
import { SCENES, sceneMaison } from '../shared/animations.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const between = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
const weighted = (list) => { let r = Math.random() * list.reduce((n, x) => n + x[1], 0); for (const [v, w] of list) if ((r -= w) < 0) return v; return list[list.length - 1][0]; };
const few = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
const READY_MS = 120000; // un joueur parti sans prévenir ne bloque pas la partie plus de deux minutes
const LAP_MIN = 15; // cases marchées depuis le dernier passage pour valider un tour complet
const BOT_NAMES = ['Nora', 'Basile', 'Inès', 'Marlon', 'Salomé', 'Théo', 'Awa', 'Gaspard'];
export const MAX_PLAYERS = 8;
export const validTurns = (mode, n) => Number.isInteger(n) && (mode === 'mini' ? [3, 5, 10, 15, 20].includes(n) : n === K.TEST_TURNS || (n >= K.MIN_TURNS && n <= K.MAX_TURNS));

export class Room {
  constructor(code, { speed = 1, send = () => {} } = {}) {
    Object.assign(this, { code, speed, send, clients: new Set(), players: [], phase: 'lobby', host: null, nextPid: 1, askId: 0, dead: false });
    this.settings = { map: (MAPS.find((m) => m.scene) || MAPS[0]).id, turns: 10, mode: 'plateau', bonus: 'toutes', level: 1, types: Object.keys(MINI_TYPES) };
  }

  // ---------- Salon ----------
  addPlayer(cid, name, bot = false) {
    if (this.players.length >= MAX_PLAYERS || this.phase !== 'lobby') return null;
    const used = new Set(this.players.map((p) => p.color));
    let color = 0; while (used.has(color)) color++;
    if (bot) name = BOT_NAMES.find((n) => !this.players.some((p) => p.name === n)) || 'Bot';
    const p = { pid: this.nextPid++, cid, bot, away: false, head: 0, perso: null, name: String(name || '').trim().slice(0, 12) || `Joueur ${this.players.length + 1}`, color };
    this.players.push(p);
    return p;
  }
  removePlayer(pid) { if (this.phase === 'lobby') this.players = this.players.filter((p) => p.pid !== pid); }
  join(cid) { this.clients.add(cid); if (!this.host) this.host = cid; }
  setAway(cid, away) {
    if (away) { this.clients.delete(cid); if (this.host === cid) this.host = [...this.clients][0] || null; } else this.join(cid);
    for (const p of this.players) if (p.cid === cid) {
      p.away = away;
      this.mini?.setAuto(p.pid, away);
      if (away && this.pending?.pid === p.pid) this.pending.auto();
    }
    if (away && this.phase === 'lobby') this.players = this.players.filter((p) => p.cid !== cid);
    this.checkReady();
    this.sync();
  }
  destroy() { this.dead = true; clearTimeout(this.pending?.timer); this.goNow?.(); }

  // ---------- Diffusion ----------
  cast(msg) { const s = JSON.stringify(msg); for (const c of this.clients) this.send(c, s); }
  state() {
    return {
      t: 'state', code: this.code, phase: this.phase, host: this.host, settings: this.settings, turn: this.turn || 0,
      active: this.active ?? null, comet: this.comet ?? null, order: this.order || [], bank: this.bank || 0, closed: this.closed || null,
      final: !!this.final, last: this.phase !== 'lobby' && K.isLast(this.turn, this.settings.turns), usedVs: [...(this.usedVs || [])], canExtend: this.extendable(), essai: this.essai || null, ready: this.phase === 'intro' ? [...this.readySet] : [],
      players: this.players.map(({ pid, cid, bot, away, name, color, perso, head, coins, comets, items, node, half, panel }) => ({ pid, cid, bot, away, name, color, perso, head, coins, comets, items, node, half, panel })),
    };
  }
  sync() { this.cast(this.state()); }
  ev(e, data = {}) { this.cast({ t: 'ev', e, ...data }); }
  // Remet un client qui (re)vient dans le bon écran.
  resume(cid) {
    const tell = (m) => this.send(cid, JSON.stringify(m));
    tell(this.state());
    if (this.pending) tell(this.pending.msg);
    if (this.miniMsg) tell(this.miniMsg);
    if (this.endMsg && this.phase === 'end') tell(this.endMsg);
  }

  async sleep(ms) {
    await new Promise((r) => (ms / this.speed < 1 ? setImmediate(r) : setTimeout(r, ms / this.speed)));
    if (this.dead) throw new Error('closed');
  }

  // Scène animée : la partie attend sa fin. « maitre » : l'écran dont le joueur peut la passer seul ; sinon, il faut que tous les écrans passent.
  async scene(nom, maitre = null) {
    const fin = this.sleep(SCENES[nom] * 1000), s = this.passe = { nom, maitre, vus: new Set() }; fin.catch(() => {});
    await Promise.race([fin, new Promise((r) => { s.couper = r; })]);
    if (this.passe === s) this.passe = null;
    if (this.dead) throw new Error('closed');
  }
  passer(cid) {
    const s = this.passe; if (!s || !this.clients.has(cid)) return;
    s.vus.add(cid); const tous = s.maitre && this.clients.has(s.maitre) ? s.vus.has(s.maitre) : [...this.clients].every((c) => s.vus.has(c));
    this.cast({ t: 'passe', fin: tous, vus: s.vus.size, sur: this.clients.size }); if (tous) { this.passe = null; s.couper(); }
  }

  // Pose une question à un joueur ; un bot répond pour les absents et les retardataires.
  async ask(p, kind, title, options, extra = {}) {
    const auto = () => this.botAnswer(p, kind, options);
    if (p.bot || p.away) { await this.sleep(750); return auto(); }
    const ms = 25000 / this.speed, id = ++this.askId;
    const v = await new Promise((resolve) => {
      const done = (val) => { clearTimeout(this.pending.timer); this.pending = null; resolve(val); };
      this.pending = {
        id, pid: p.pid, options, done, auto: () => done(auto()), timer: setTimeout(() => done(auto()), ms),
        msg: { t: 'ask', id, pid: p.pid, kind, title, options, ms, ...extra },
      };
      this.cast(this.pending.msg);
    });
    this.cast({ t: 'asked', id });
    if (this.dead) throw new Error('closed');
    return v;
  }
  answer(cid, id, v) {
    const q = this.pending;
    if (!q || q.id !== id || this.players.find((p) => p.pid === q.pid)?.cid !== cid) return;
    if (q.options.some((o) => o.v === v && !o.off)) q.done(v);
  }
  botAnswer(p, kind, options) {
    const ok = options.filter((o) => !o.off), has = (v) => ok.some((o) => o.v === v), far = (pid) => this.stepsTo(this.byId(pid).node, this.comet);
    switch (kind) {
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
      case 'path': return p.coins >= this.price(p) ? [...ok].sort((a, b) => this.stepsTo(a.v, this.comet) - this.stepsTo(b.v, this.comet))[0].v : pick(ok).v;
      case 'discard': { const worth = (o) => ITEMS[o.item].price ?? 18; return [...ok].sort((a, b) => worth(a) - worth(b))[0].v; }
      case 'malin': return this.botDie(p);
      default: return pick(ok).v;
    }
  }
  // Objet qu'un bot utilise avant son dé, ou rien.
  botItem(p, items) {
    const d = this.stepsTo(p.node, this.comet), rich = p.coins >= this.price(p);
    const odds = {
      catapulte: rich && d > 6 ? 1 : 0, malin: rich ? (d <= 10 ? 1 : 0.1) : 0.4, triple: rich && d > 9 ? 0.9 : 0.25, double: rich && d > 5 ? 0.8 : 0.3, ressort: d > 5 ? 0.5 : 0.15,
      appeau: 0.8, mystere: 0.7, grappin: 0.6, gant: p.coins >= 10 ? 0.5 : 0, boudeur: rich && d <= 3 ? 0.7 : 0.08,
      vortex: d > 20 ? 0.6 : 0.1, tourbillon: this.players.some((q) => q !== p && this.stepsTo(q.node, this.comet) < d - 6) ? 0.7 : 0,
      souffle: !rich && this.players.some((q) => q !== p && q.coins >= this.price(q) && this.stepsTo(q.node, this.comet) <= 10) ? 0.7 : 0.05,
    };
    return items.sort((a, b) => odds[b] - odds[a]).find((i) => Math.random() < odds[i]);
  }
  botDie(p) {
    const worth = { B: 3, C: 6, I: 5, V: 4, K: 2 + this.bank / 5, E: 1, X: 0, R: -4, G: -12 };
    let at = p.node, best = 10, top = -99, bonus = 0;
    for (let n = 1; n <= 10; n++) { at = this.exits(at)[0]; if (at === this.comet && p.coins >= this.price(p)) bonus = 100; const v = bonus + worth[this.typeOf(at)] + n * 0.2; if (v > top) { top = v; best = n; } }
    return best;
  }
  byId(pid) { return this.players.find((p) => p.pid === pid); }

  // ---------- Partie ----------
  start() {
    if (this.phase !== 'lobby' || this.players.length < 2) return;
    this.board = buildMap(this.settings.map);
    Object.assign(this, { turn: 0, played: [], endMsg: null, bank: 0, closed: null, pressure: 0, usedVs: new Set(), final: false, extended: false, baseTurns: this.settings.turns });
    for (const p of this.players) Object.assign(p, {
      coins: K.START_COINS, comets: this.settings.mode === 'mini' ? 0 : p.head, items: [], node: 0, half: false, panel: null, lap: 0,
      st: { mini: 0, rich: 0, event: 0, used: 0, bought: 0, red: 0, baron: 0, steps: 0 },
    });
    this.order = shuffle(this.players).map((p) => p.pid);
    this.phase = 'board';
    this.placeComet(true);
    this.running = this.run().catch((e) => { if (e.message !== 'closed') { console.error(e); this.toLobby(); } });
  }
  // Essai d'un seul mini-jeu, en boucle, avec réglage du nombre de joueurs et du niveau des bots avant chaque manche.
  trial(id, { total = 4, level = 1 } = {}) {
    if (this.phase !== 'lobby' || !MINI_IDS.includes(id) || MINIS[id].format === 'objet') return;
    this.board = buildMap(this.settings.map); this.essai = { id, total: 0 };
    Object.assign(this.settings, { mode: 'mini' }); Object.assign(this, { turn: 0, played: [], endMsg: null, bank: 0, closed: null, pressure: 0, usedVs: new Set(), final: false, extended: true, baseTurns: this.settings.turns, order: [] });
    this.tuneTrial({ total, level });
    this.running = (async () => { while (!this.dead && this.essai) await this.minigame(); })().catch((e) => { if (e.message !== 'closed') { console.error(e); this.toLobby(); } });
  }
  tuneTrial({ total, level }) {
    if (!this.essai || !['lobby', 'intro'].includes(this.phase)) return;
    if ([0, 1, 2].includes(level)) this.settings.level = level;
    if (Number.isInteger(total)) {
      const people = this.players.filter((p) => !p.bot), min = Math.max(MINIS[this.essai.id].format === 'tous' ? 2 : 3, people.length), n = MINIS[this.essai.id].format === 'duel' ? 2 : Math.max(min, Math.min(MAX_PLAYERS, total));
      const was = this.phase; this.phase = 'lobby'; this.players = [...people, ...this.players.filter((p) => p.bot).slice(0, n - people.length)]; while (this.players.length < n) this.addPlayer(null, '', true); this.phase = was;
      for (const p of this.players) if (!p.st) Object.assign(p, { coins: K.START_COINS, comets: 0, items: [], node: 0, half: false, panel: null, lap: 0, st: { mini: 0, rich: 0, event: 0, used: 0, bought: 0, red: 0, baron: 0, steps: 0 } });
      this.essai.total = n; this.order = this.players.map((p) => p.pid);
    }
    if (this.phase === 'intro') { this.again = true; this.goNow?.(); }
  }
  toLobby() {
    this.essai = null;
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
  placeComet(first) {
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

  // Place au classement : comètes, puis pièces.
  placeOf(p) { return 1 + this.players.filter((q) => q.comets > p.comets || (q.comets === p.comets && q.coins > p.coins)).length; }
  isLastPlace(p) { const worst = Math.max(...this.players.map((q) => this.placeOf(q))); return worst > 1 && this.placeOf(p) === worst; }

  async run() {
    this.sync();
    this.ev('start', { map: this.settings.map });
    if (this.settings.mode === 'mini') {
      for (this.turn = 1; this.turn <= this.settings.turns; this.turn++) await this.minigame();
      return this.finale(false);
    }
    await this.sleep(3500);
    this.ev('focus', { node: this.comet, vol: 'chute', title: 'La comète est tombée ici !', sub: `Elle coûte ${K.COMET_PRICE} pièces.` });
    await this.scene('chute');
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
    this.pressure++;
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
    const roll = (label = 'Lancer le dé') => ({ v: 'roll', label }), dice = { n: 1, sides: 10, plus: 0, fixed: null };
    const v = await this.ask(p, 'turn', `À toi, ${p.name} !`, [roll(), ...[...new Set(p.items)].map((i) => ({ v: i, label: ITEMS[i].name, icon: ITEMS[i].icon, desc: ITEMS[i].desc, off: !this.usable(p, i) }))]);
    if (v !== 'roll') {
      this.spend(p, v);
      this.ev('item', { pid: p.pid, item: v, title: `${p.name} utilise ${ITEMS[v].name}` });
      await this.sleep(1300);
      if (v === 'double') dice.n = 2; else if (v === 'triple') dice.n = 3; else if (v === 'boudeur') dice.sides = 3; else if (v === 'ressort') dice.plus = 5;
      else if (v === 'malin') dice.fixed = await this.ask(p, 'malin', 'Quel résultat veux-tu ?', Array.from({ length: 10 }, (_, i) => ({ v: i + 1, label: String(i + 1) })));
      else await this.useItem(p, v);
      if (!dice.fixed) await this.ask(p, 'roll', `À toi, ${p.name} !`, [roll(dice.n > 1 ? `Lancer ${dice.n} dés` : undefined)]);
    }
    const values = dice.fixed ? [dice.fixed] : Array.from({ length: dice.n }, () => 1 + Math.floor(Math.random() * dice.sides));
    const steps = values.reduce((a, b) => a + b, 0) + dice.plus;
    this.ev('roll', { pid: p.pid, values, plus: dice.plus, total: steps });
    await this.sleep(1900);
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
    if (i === 'grappin') return foes.some((q) => q.items.length);
    if (i === 'gant') return p.coins > 0 && foes.some((q) => q.coins);
    if (i === 'appeau') return foes.some((q) => q.coins || (q.comets && p.coins >= K.PIE_COMET));
    return true;
  }
  target(p, title, { off = () => false, kind = 'target', desc = (q) => `${few(q.comets, 'comète')}, ${few(q.coins, 'pièce')}` } = {}) {
    return this.ask(p, kind, title, this.players.filter((q) => q !== p).map((q) => ({ v: q.pid, label: q.name, color: q.color, desc: desc(q), off: off(q) }))).then((v) => this.byId(v));
  }

  async useItem(p, v) {
    if (v === 'vortex' || v === 'tourbillon') {
      const foes = this.players.filter((q) => q !== p);
      const q = v === 'vortex' ? (foes.length > 1 ? await this.spin('Avec qui échanger ?', foes.map((f) => f.name), foes) : foes[0])
        : await this.target(p, 'Avec qui échanger ta place ?', { kind: 'swap', desc: (f) => `Comète à ${this.stepsTo(f.node, this.comet)} cases` });
      return this.swapPlaces(p, q);
    }
    if (v === 'souffle') {
      const de = this.comet; this.placeComet(); this.sync();
      this.ev('focus', { node: this.comet, de, vol: 'envol', title: 'La comète s’envole !', sub: 'Elle retombe plus loin.' }); return this.scene('vol');
    }
    if (v === 'catapulte') { await this.warp(p, this.comet, 'launch'); return this.offerComet(p); }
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
      p.comets++; this.sync(); this.ev('comet', { pid: p.pid, title: `Le bloc cachait une comète pour ${p.name} !` }); return this.scene('achat');
    }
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

  // Toute pièce gagnée ou perdue passe ici : c'est ce qui compte pour la comète « Grande fortune ».
  add(p, delta) { delta = Math.max(-p.coins, Math.round(delta)); p.coins += delta; if (delta > 0) p.st.rich += delta; return delta; }
  async coins(p, delta, title) {
    delta = this.add(p, delta);
    this.ev('coins', { pid: p.pid, delta, title }); this.sync();
    await this.sleep(title ? 1300 : 700);
    return delta;
  }

  // ---------- Déplacement et lieux de passage ----------
  async move(p, steps, dice = true) {
    while (steps > 0) {
      const next = this.exits(p.node, true), N = this.board.nodes, hasKey = p.items.includes('cle');
      const opts = next.map((n) => { const door = N[n].door && !N[p.node].door; return { v: n, node: n, label: N[n].label, door, off: door && !hasKey, desc: door && !hasKey ? 'Porte fermée : il faut une clé' : `${door ? 'Utilise une clé. ' : ''}${this.cometAt(n)}` }; });
      const open = opts.filter((o) => !o.off);
      const to = open.length > 1 ? await this.ask(p, 'path', `Quel chemin ? Encore ${few(steps, 'case')}`, opts) : open[0].v;
      if (opts.find((o) => o.v === to).door) { this.spend(p, 'cle'); this.ev('item', { pid: p.pid, item: 'cle', title: `${p.name} ouvre la porte` }); await this.sleep(1300); }
      p.node = to; p.lap++; steps--; if (dice) p.st.steps++;
      this.ev('step', { pid: p.pid, node: to, left: steps });
      await this.sleep(400);
      if (to === this.comet) await this.offerComet(p);
      if (N[to].place) await this.visit(p, N[to].place);
      if (this.typeOf(to) === 'K' && steps > 0) await this.bankFee(p);
    }
  }
  cometAt(n) { const d = this.stepsTo(n, this.comet) + 1; return d < 99 ? `Comète à ${few(d, 'case')}` : ''; }

  visit(p, place) {
    if (place === 'S') return this.shop(p, SHOPS[this.board.shop]);
    if (place === 'F') return this.shop(p, SHOPS.secrete);
    if (place === 'O') return this.pie(p);
    if (place === 'W') return this.gift(p);
    if (place === 'T') { const done = p.lap >= LAP_MIN; if (done) { p.lap = 0; return this.coins(p, K.LAP_COINS, `Tour complet ! ${K.LAP_COINS} pièces pour ${p.name}`); } }
  }

  async offerComet(p) {
    const price = this.price(p), two = price + K.COMET_PRICE;
    if (p.coins < price) { this.ev('banner', { title: 'La comète !', sub: `Il manque ${few(price - p.coins, 'pièce')} à ${p.name}.` }); return this.sleep(1700); }
    const v = await this.ask(p, 'comet', `Acheter la comète pour ${price} pièces ?`, [{ v: 'yes', label: 'Oui, je la prends !' },
      ...(p.items.includes('jumelle') ? [{ v: 'two', label: 'Deux comètes !', icon: ITEMS.jumelle.icon, desc: `${two} pièces avec la comète jumelle`, off: p.coins < two }] : []), { v: 'no', label: 'Non merci' }]);
    if (v === 'no') return;
    if (v === 'two') this.spend(p, 'jumelle');
    this.add(p, v === 'two' ? -two : -price); p.comets += v === 'two' ? 2 : 1; p.half = false; this.sync();
    this.ev('comet', { pid: p.pid, prise: true, n: v === 'two' ? 2 : 1, title: v === 'two' ? `${p.name} décroche deux comètes !` : `${p.name} décroche une comète !` });
    await this.scene('achat');
    const de = this.comet; this.placeComet(); this.sync();
    this.ev('focus', { node: this.comet, de, vol: 'nouvelle', title: 'Une nouvelle comète est tombée !' });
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

  // La Pie : vole des pièces (gratuit) ou une comète (50 pièces).
  async pie(p) {
    const foes = this.players.filter((q) => q !== p), coins = foes.some((q) => q.coins), comets = foes.some((q) => q.comets);
    if (!coins && !(comets && p.coins >= K.PIE_COMET)) return;
    const v = await this.ask(p, 'pie', 'La Pie chapardeuse : que doit-elle voler ?', [{ v: 'coins', label: 'Des pièces', desc: 'Gratuit', off: !coins },
      { v: 'comet', label: 'Une comète', desc: `${K.PIE_COMET} pièces`, off: !comets || p.coins < K.PIE_COMET }, { v: 'no', label: 'Rien du tout' }]);
    if (v === 'no') return;
    const q = await this.target(p, 'À qui ?', { off: (f) => (v === 'coins' ? !f.coins : !f.comets) });
    if (v === 'coins') { const n = -await this.coins(q, -between(K.PIE_STEAL), `La Pie dépouille ${q.name}`); await this.coins(p, n, `${p.name} récupère ${few(n, 'pièce')}`); return; }
    this.add(p, -K.PIE_COMET); q.comets--; p.comets++; this.sync();
    this.ev('comet', { pid: p.pid, title: `La Pie vole une comète à ${q.name} pour ${p.name} !` }); await this.scene('achat');
  }

  // Le Baron au passage : un cadeau forcé et inutile.
  async gift(p) {
    if (this.isLastPlace(p) && Math.random() < 0.5) return this.coins(p, K.GIFT_LAST, `Le Baron a pitié : ${K.GIFT_LAST} pièces pour ${p.name}`);
    if (!p.coins) { this.ev('banner', { title: 'Le Baron ricane', sub: `${p.name} n’a pas une pièce à prendre.` }); return this.sleep(1500); }
    const die = p.items.length < K.MAX_ITEMS && Math.random() < 0.5, n = Math.min(p.coins, between(K.GIFT_PRICE));
    if (die) p.items.push('boudeur');
    await this.coins(p, -n, `Le Baron vend ${die ? 'un Dé boudeur' : 'une babiole cassée'} à ${p.name} : ${few(n, 'pièce')}`);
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
    const kind = weighted(list), won = kind === 'coins' ? pick(K.CHANCE_COINS) : kind === 'item' ? pick(CHANCE_ITEMS) : kind === 'key' ? 'cle' : null;
    const label = (k, x) => ({ coins: `${x} pièces`, item: ITEMS[x]?.name, key: ITEMS.cle.name, bag: 'Sac à objets', half: 'Comète à moitié prix' }[k]);
    const labels = shuffle([label(kind, won), ...shuffle(K.CHANCE_COINS.filter((n) => n !== won)).slice(0, 2).map((n) => label('coins', n)), ...list.filter(([k]) => k !== 'coins' && k !== kind).map(([k]) => label(k, pick(CHANCE_ITEMS)))]);
    await this.spin('Chance !', labels, labels, labels.indexOf(label(kind, won)));
    if (kind === 'coins') return this.coins(p, won, `${p.name} gagne ${won} pièces`);
    if (kind === 'half') { p.half = true; this.sync(); this.ev('banner', { title: 'Moitié prix !', sub: `La prochaine comète de ${p.name} coûtera ${this.price(p)} pièces.` }); return this.sleep(1900); }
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
    if (Math.random() < 0.5) { // une fois sur deux, la pince remplace la roue
      const item = await this.minigame({ kind: 'objet', players: [p], items: slots });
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
    const stake = 1 + Math.floor(Math.random() * K.VS_DIE);
    this.ev('roll', { pid: p.pid, values: [stake], plus: 0, total: 0 }); await this.sleep(1900);
    let pot = 0;
    for (const q of this.players) { const n = -this.add(q, -stake); pot += n; this.ev('coins', { pid: q.pid, delta: -n }); }
    const low = pot < K.VS_MIN_POT; if (low) pot += K.VS_ADD;
    this.sync(); this.ev('banner', { title: `Cagnotte : ${pot} pièces`, sub: `Mise de ${few(stake, 'pièce')} chacun${low ? `, et la maison en ajoute ${K.VS_ADD}` : ''}` }); await this.sleep(2300);
    await this.minigame({ kind: 'vs', pot });
  }

  // Trois blocs, frappés dans l'ordre choisi : un joueur, un échange, un joueur.
  async destiny(p) {
    const got = { l: null, m: null, r: null }, names = { l: 'Bloc de gauche', m: 'Bloc du milieu', r: 'Bloc de droite' };
    this.ev('banner', { title: 'Troc du destin', sub: 'Trois blocs, un échange.' }); await this.sleep(1700);
    const face = (k) => (k === 'm' ? K.swapLabel(got.m) : got[k].name), seen = () => ['l', 'm', 'r'].map(face).join('  ·  ');
    while (Object.values(got).includes(null)) {
      const left = ['l', 'm', 'r'].filter((k) => got[k] === null);
      const b = left.length > 1 ? await this.ask(p, 'bloc', 'Quel bloc frapper ?', ['l', 'm', 'r'].map((k) => ({ v: k, label: names[k], desc: got[k] !== null ? face(k) : k === 'm' ? 'L’échange' : 'Un joueur', off: got[k] !== null }))) : left[0];
      const list = b === 'm' ? K.SWAPS : this.players.filter((q) => q !== got.l && q !== got.r);
      got[b] = await this.spin(names[b], list.map((x) => (b === 'm' ? K.swapLabel(x) : x.name)), list);
    }
    this.ev('banner', { title: 'Marché conclu', sub: seen() }); await this.sleep(2600);
    await this.trade(got.l, got.m, got.r);
  }
  async trade(l, s, r) {
    const move = (q, d) => this.ev('coins', { pid: q.pid, delta: this.add(q, d) });
    if (s.all) {
      if (s.all.includes('coins')) { const d = r.coins - l.coins; move(l, d); move(r, -d); }
      if (s.all.includes('comets')) [l.comets, r.comets] = [r.comets, l.comets];
    } else {
      const [from, to] = s.dir === '>' ? [l, r] : [r, l];
      if (s.coins) { const n = Math.min(s.coins, from.coins); move(from, -n); move(to, n); } else { const n = Math.min(1, from.comets); from.comets -= n; to.comets += n; }
    }
    this.sync(); await this.sleep(2200);
  }

  async baron(p) {
    if (this.isLastPlace(p) && Math.random() < 1 / 3) return this.coins(p, K.BARON_LAST, `Le Baron prend ${p.name} en pitié : ${K.BARON_LAST} pièces`);
    const gift = pick(K.BARON_GIFTS), joke = pick(['1 000 pièces', '100 comètes']);
    const labels = { don: `Don de ${gift} pièces`, moitie: 'Moitié des pièces', tous: 'Tout le monde paie', comete: 'Une comète', mini: 'Épreuve du Baron', revolution: 'Révolution', melange: 'Mélange', blague: joke };
    const list = shuffle(K.BARON).slice(0, K.baronSize(K.isFirstHalf(this.turn, this.settings.turns)));
    const v = await this.spin('Baron Tonnerre', list.map((k) => labels[k]), list);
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
      if (p.comets) { p.comets--; this.sync(); this.ev('storm', { title: 'Comète confisquée !', sub: `${p.name} perd une comète.` }); return this.sleep(2300); }
      if (Math.random() < 0.5) return this.coins(p, K.BARON_CONSOLE, `Pas de comète ? Le Baron donne ${K.BARON_CONSOLE} pièces à ${p.name}`);
      this.ev('banner', { title: 'Du balai !', sub: `Le Baron chasse ${p.name}, qui n’a pas de comète.` }); return this.sleep(1900);
    }
    if (v === 'mini') return this.minigame({ kind: 'baron' });
    if (v === 'revolution') {
      const each = Math.floor(this.players.reduce((n, q) => n + q.coins, 0) / this.players.length);
      for (const q of this.players) this.ev('coins', { pid: q.pid, delta: this.add(q, each - q.coins) });
      this.ev('banner', { title: 'Révolution !', sub: `${few(each, 'pièce')} pour chacun.` }); this.sync(); return this.sleep(2200);
    }
    if (v === 'melange') {
      const nodes = shuffle(this.players.map((q) => q.node)); this.players.forEach((q, i) => { q.node = nodes[i]; });
      this.ev('banner', { title: 'Mélange !', sub: 'Toutes les places sont redistribuées.' });
      this.ev('warp', { moves: this.players.map((q) => [q.pid, q.node]), how: 'spin' }); this.sync(); return this.sleep(2200);
    }
    this.ev('banner', { title: `Le Baron exige ${joke} !`, sub: 'C’était une blague. Il s’enfuit en riant.' }); await this.sleep(2300);
  }

  // Événements propres aux plateaux de Cap Comète.
  async mapEvent(p) {
    const kind = this.board.event;
    if (kind === 'geyser') {
      this.ev('banner', { title: this.board.eventTitle || 'Geyser !', sub: `${p.name} ${this.board.eventSub || 's’envole…'}` }); await this.sleep(1200);
      return this.warp(p, pick(this.board.nodes.filter((n) => n.type === 'B' && n.id !== p.node && n.id !== this.comet)).id, 'launch');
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
      if (annonce && this.passe === annonce) { clock = performance.now(); return; }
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
  // Choisit un mini-jeu dans la liste sans répéter les derniers joués.
  nextMini(pool) {
    let left = pool.filter((i) => !this.played.includes(i));
    if (!left.length) { const last = this.played.at(-1); this.played = this.played.filter((i) => !pool.includes(i)); left = pool.filter((i) => i !== last); if (!left.length) left = pool; }
    const id = pick(left); this.played.push(id); return id;
  }
  // Format et mini-jeu du tour : couleurs des panneaux, puis types autorisés dans les réglages.
  pickTurnMini() {
    const pids = this.players.map((p) => p.pid), pool = (f) => MINI_IDS.filter((i) => (MINIS[i].format === f || (f === 'tous' && pids.length === 2 && MINIS[i].format === 'duel')) && this.settings.types.includes(MINIS[i].format === 'duel' ? 'tous' : miniType(i)));
    const formats = ['tous', 'seul', 'equipes'].filter((f) => pool(f).length && (f === 'tous' || pids.length > 2));
    let m;
    if (this.settings.mode === 'plateau') {
      for (const p of this.players) if (p.panel !== 0 && p.panel !== 1) p.panel = Math.random() < 0.5 ? 0 : 1; // les autres cases tirent leur couleur
      m = K.matchup(Object.fromEntries(this.players.map((p) => [p.pid, p.panel])));
    }
    if (!m || !formats.includes(m.format)) m = K.forceFormat(formats.length ? pick(formats) : 'tous', pids);
    const games = pool(m.format);
    return { ...m, id: this.nextMini(games.length ? games : MINI_IDS.filter((i) => MINIS[i].format === 'tous')) };
  }
  // Duel : quatre fois sur dix un mini-jeu réservé aux duels, sinon n'importe lequel qui se joue à deux.
  duelPool() { const own = Math.random() < 0.4; return MINI_IDS.filter((i) => (own ? MINIS[i].format === 'duel' : ['tous', 'equipes'].includes(MINIS[i].format))); }
  // kind : turn (fin de tour), vs (cagnotte), duel (mise à deux), baron (chaque perdant paie) ou objet (case Objet, renvoie l'objet).
  async minigame({ kind = 'turn', players: who = this.players, stake = null, pot = null, items = null } = {}) {
    const all = MINI_IDS.filter((i) => MINIS[i].format === 'tous'), allowed = all.filter((i) => this.settings.types.includes(miniType(i)));
    const m = this.essai ? { id: this.essai.id, ...K.forceFormat(MINIS[this.essai.id].format === 'duel' ? 'tous' : MINIS[this.essai.id].format, this.players.map((p) => p.pid)) } : kind === 'turn' ? this.pickTurnMini()
      : { id: kind === 'objet' ? 'pince' : this.nextMini(kind === 'baron' ? BARON_MINIS : kind === 'duel' ? this.duelPool() : allowed.length ? allowed : all) };
    const id = m.id, double = kind === 'turn' && this.settings.mode === 'plateau' && K.isDoubled(this.turn, this.settings.turns);
    const solo = kind === 'objet', live = who.some((p) => !p.bot && !p.away); this.again = false;
    const annonce = solo ? 'objet' : this.essai?.vu ? null : 'annonce'; if (this.essai) this.essai.vu = true; // en essai, l'annonce n'est jouée que la première fois
    const introMs = (this.essai ? 36e5 : live ? READY_MS : (solo ? 3500 : 6000) + SCENES[annonce] * 1000) / this.speed;
    this.phase = 'intro'; this.readySet = new Set(); this.who = who;
    let sides = { teams: m.teams, solo: m.solo }; // équipes tirées une seule fois, gardées de l'entraînement à la manche
    const make = (training) => new Mini(id, who.map((p) => ({ pid: p.pid, auto: p.bot || p.away })), training ? 0 : this.settings.level, { ...sides, boss: kind === 'baron', entrainement: training, items: training && items ? shuffle(items) : items });
    this.mini = make(live);
    const teams = this.mini.def.teams || this.mini.def.versus ? Object.fromEntries(this.mini.players.map((p) => [p.pid, p.team])) : null;
    if (teams) sides = { teams, solo: this.mini.solo?.pid };
    this.miniMsg = { t: 'mini', id, teams, kind, stake, pot, double, stage: 'intro', practice: live, who: who.map((p) => p.pid), ms: introMs, snap: this.mini.snap() };
    this.sync(); this.cast({ ...this.miniMsg, annonce }); if (annonce) this.scene(annonce).catch(() => {});
    const training = live && this.speed === 1 ? this.practice(make) : null; let late;
    await new Promise((r) => { this.goNow = r; late = setTimeout(r, introMs); this.checkReady(); });
    clearTimeout(late); clearInterval(training);
    this.goNow = null; this.passe = null;
    if (this.dead) throw new Error('closed');
    if (this.again) return; // réglages de l'essai modifiés : on prépare une nouvelle manche
    this.phase = 'mini';
    this.mini = make(false);
    this.miniMsg = { ...this.miniMsg, stage: 'play', snap: this.mini.snap() };
    this.sync(); const lead = this.mini.def.prelude || 0, maison = sceneMaison(id, this.mini.def), entree = !maison && !solo; this.cast({ ...this.miniMsg, count: 3, lead, entree }); // lead : scène d'arrivée propre au mini-jeu, avant le décompte
    if (entree) { await this.scene('entree'); this.cast({ t: 'compte', n: 3 }); }
    await this.sleep(3200 + lead * 1000);
    const dt = 1 / 30;
    let clock = performance.now(), n = 0;
    while (!this.mini.over) {
      const fin = this.mini.def.fine && this.speed === 1; let k = 0; await this.sleep(fin ? 8 : 1000 / 30);
      if (this.speed > 1) for (let i = 0; i < 60 && !this.mini.over; i++) this.mini.step(dt);
      else { while (performance.now() - clock > 33.4 && k++ < 6 && !this.mini.over) { clock += 1000 / 30; this.mini.step(dt); } if (k > 6) clock = performance.now(); }
      if (fin && !k) continue;
      if (++n % 2 === 0 || this.mini.def.fine || this.mini.over || this.mini.fx.length) this.cast(this.mini.snap());
    }
    if (this.mini.record) nouveauRecord(this.mini.record.burgers, this.byId(this.mini.record.pid)?.name ?? '');
    const results = this.mini.results(), item = solo ? this.mini.item ?? null : undefined;
    this.payout(kind, id, results, { stake, pot, double });
    for (const r of results) { const p = this.byId(r.pid); this.add(p, r.coins); if (r.win && kind !== 'baron' && !solo) p.st.mini++; }
    if (solo) await this.sleep(900);
    else { this.cast({ t: 'fin', id, court: maison, gagnants: results.filter((r) => r.place === 1).map((r) => r.pid), egalite: results.every((r) => r.place === 1) }); await this.scene(maison ? 'finCourte' : 'fin'); }
    this.cast({ t: 'results', id, results, item });
    this.sync();
    await this.sleep(solo ? 2600 : 5500);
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

  // Comètes bonus tirées parmi les catégories où quelqu'un s'est distingué.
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
      this.ev('comet', { pid: winners[0].pid, title: `${title} : ${winners.map((p) => p.name).join(', ')}`, sub: `Comète bonus pour ${sub}` });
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

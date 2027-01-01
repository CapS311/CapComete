// Simulation des mini-jeux, côté serveur. Chaque mini-jeu décrit son sol, ses règles et ses bots.
import { rnd, pick, steer, ring, split, alone, charge, jumpAt } from './utils.js';
import { LOT1 } from './lot1.js';
import { foudre } from './foudre.js';
import { slip } from './slip.js';
import { liane } from './liane.js';
import { metro } from './metro.js';
import { neige } from './neige.js';
import { moches } from './moches.js';
import { rot } from './rot.js';
import { trone } from './trone.js';
import { perruque } from './perruque.js';
import { ascenseur } from './ascenseur.js';
import { fromage } from './fromage.js';
import { fiente } from './fiente.js';
import { transat } from './transat.js';
import { canons } from './canons.js';
import { nez } from './nez.js';
import { livraison } from './livraison.js';
import { beton } from './beton.js';
import { menteur } from './menteur.js';
import { peluches } from './peluches.js';
import { caddie } from './caddie.js';
import { tonneaux } from './tonneaux.js';
import { panne } from './panne.js';
import { pipi } from './pipi.js';
import { bousculade } from './bousculade.js';
import { dalles } from './dalles.js';
import { pluie } from './pluie.js';
import { phare } from './phare.js';
import { couleur } from './couleur.js';
import { peinture } from './peinture.js';
import { prout } from './prout.js';
import { page } from './page.js';
import { boule } from './boule.js';
import { vent } from './vent.js';
import { extincteur } from './extincteur.js';
import { hockey } from './hockey.js';
import { bain } from './bain.js';
import { volee } from './volee.js';
import { cache } from './cache.js';
import { course } from './course.js';
import { chat } from './chat.js';
import { lucioles } from './lucioles.js';

const G = 20, JUMP = 7.2, BOSS_TIME = 22;

function clampCircle(p, r) {
  const d = Math.hypot(p.x, p.z);
  if (d > r) { p.x *= r / d; p.z *= r / d; }
}
const jump = jumpAt(JUMP);

// Grille carrée centrée : renvoie l'indice de la case sous (x, z), ou -1.
const cellAt = (x, z, n, s) => {
  const c = Math.floor(x / s + n / 2), r = Math.floor(z / s + n / 2);
  return c < 0 || r < 0 || c >= n || r >= n ? -1 : r * n + c;
};
const cellPos = (i, n, s) => [((i % n) - n / 2 + 0.5) * s, (Math.floor(i / n) - n / 2 + 0.5) * s];

const DEFS = {
  pipi,

  bousculade,

  dalles,

  pluie,

  rayon: phare,

  couleur,

  peinture,

  prout,

  page,

  boule,

  vent,

  extincteur,

  hockey,
  bain,

  volee,

  cache,

  chat,

  lucioles,

  course,
  foudre,
  slip,
  liane,
  metro,
  neige,
  moches,
  rot,
  trone,
  perruque,
  ascenseur,
  fromage,
  fiente,
  transat,
  canons,
  nez,
  livraison,
  beton,
  menteur,
  peluches,
  caddie,
  tonneaux,
  panne,
  ...LOT1,
};

function nearest(w, p) {
  let best = null, bd = 1e9;
  for (const q of w.players) if (q !== p && q.alive) {
    const d = Math.hypot(q.x - p.x, q.z - p.z);
    if (d < bd) { bd = d; best = q; }
  }
  return best;
}
const distC = (p, i, n, s) => { const [x, z] = cellPos(i, n, s); return Math.hypot(x - p.x, z - p.z); };
const dist = (p, i) => distC(p, i, 5, 3.4);

export class Mini {
  // opts : { teams: {pid: 0|1} }, { solo: pid } ou { boss: true } (épreuve du Baron : tenir BOSS_TIME secondes).
  constructor(id, players, level = 1, opts = {}) {
    this.opts = opts; this.boss = !!opts.boss; this.id = id; this.def = DEFS[id]; this.t = 0; this.fx = []; this.over = false; this.outs = 0;
    this.players = players.map((p) => ({
      pid: p.pid, auto: p.auto, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ang: 0, ix: 0, iz: 0, press: 0,
      alive: true, grounded: true, stun: 0, cool: 0, dash: 0, score: 0, skill: Math.random() * 0.6 + level * 0.2, team: 0, pace: 1,
    }));
    this.limit = this.boss ? BOSS_TIME : this.def.time;
    this.def.init(this);
  }

  input(pid, x, z, a, b = false, e = null) { // e : stick droit, pour les jeux d'équilibre
    const p = this.players.find((q) => q.pid === pid);
    if (!p || p.auto) return;
    const m = Math.hypot(x, z);
    p.ix = m > 1 ? x / m : x; p.iz = m > 1 ? z / m : z;
    if (a && !p.held) p.press++;
    p.held = a; p.e = e ?? [0, 0];
    if (b && !p.heldB) p.frappe = 1; // deuxième bouton, pour les mini-jeux qui ont un coup
    p.heldB = b;
    if (p.alive) this.def.turn?.(this, p); // directions lues une à une, même si deux messages arrivent ensemble
  }

  // Touche d'un mini-jeu à touches affichées (0 haut, 1 droite, 2 bas, 3 gauche). q : instant de l'appui dans le morceau, pour les jeux de rythme.
  touche(pid, d, q) { const p = this.players.find((q) => q.pid === pid); if (p && !p.auto && p.alive && [0, 1, 2, 3].includes(d)) this.def.touche?.(this, p, d, q); }

  // Mini-jeu où l'on désigne un endroit, à la souris ou au clavier.
  choix(pid, n) { const p = this.players.find((q) => q.pid === pid); if (p && !p.auto && p.alive && Number.isInteger(n) && n >= 0 && n < 5) this.def.choix?.(this, p, n); }

  // Joueur parti : un bot reprend ses commandes ; au retour, elles repartent de zéro.
  setAuto(pid, auto) { const p = this.players.find((q) => q.pid === pid); if (p && p.auto !== auto) Object.assign(p, { auto, ix: 0, iz: 0, press: 0, held: false, frappe: 0, heldB: false }); }

  out(p) { if (!p.alive) return; p.alive = false; p.outAt = this.t; }

  step(dt) {
    const d = this.def;
    this.t += dt;
    for (const p of this.players) {
      if (!p.alive) continue;
      if (p.auto) d.bot(this, p, dt);
      p.stun = Math.max(0, p.stun - dt); p.cool = Math.max(0, p.cool - dt); p.dash = Math.max(0, p.dash - dt);
      if (p.press && (p.stun <= 0 || d.buffer)) d.action(this, p);
      p.press = 0;
      if (p.frappe && p.stun <= 0) d.coup?.(this, p);
      p.frappe = 0;
      if (d.fixed) continue;
      const free = p.stun <= 0 && p.dash <= 0, k = Math.min(1, dt * (free ? 11 : 2.5));
      p.vx += ((free ? p.ix * 5.6 * p.pace : 0) - p.vx) * k; p.vz += ((free ? p.iz * 5.6 * p.pace : 0) - p.vz) * k;
      if (free && Math.hypot(p.ix, p.iz) > 0.15) p.ang = Math.atan2(p.ix, p.iz);
      p.x += p.vx * dt; p.z += p.vz * dt;
      p.vy -= G * dt; p.y += p.vy * dt; p.grounded = false;
      if (p.y <= 0 && p.y > -0.7 && p.vy <= 0 && d.support(this, p)) { p.y = 0; p.vy = 0; p.grounded = true; }
      if (d.bound) clampCircle(p, d.bound);
      if (d.square) { p.x = Math.max(-d.square, Math.min(d.square, p.x)); p.z = Math.max(-d.square, Math.min(d.square, p.z)); }
      if (p.y < -6) this.out(p);
    }
    if (!d.fixed) this.collide();
    d.tick(this, dt);
    const alive = this.players.filter((p) => p.alive).length;
    if (d.survival && alive <= (this.players.length > 1 && !this.boss ? 1 : 0)) this.over = true;
    if (this.t >= this.limit) this.over = true;
  }

  collide() {
    const ps = this.players;
    for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i], b = ps[j];
      if (!a.alive || !b.alive || Math.abs(a.y - b.y) > 1.2) continue;
      let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d >= 0.95) continue;
      if (d < 0.001) { dx = 0.01; dz = 0; d = 0.01; }
      dx /= d; dz /= d;
      const o = (0.95 - d) / 2;
      a.x -= dx * o; a.z -= dz * o; b.x += dx * o; b.z += dz * o;
      if (a.dash > 0) this.knock(a, b, dx, dz);
      if (b.dash > 0) this.knock(b, a, -dx, -dz);
    }
  }

  knock(a, b, dx, dz) {
    if (this.def.hit) return this.def.hit(this, a, b, dx, dz);
    b.vx = dx * 13; b.vz = dz * 13; b.stun = Math.max(b.stun, 0.45);
    a.dash = 0; a.vx *= 0.2; a.vz *= 0.2;
    this.def.knocked?.(this, b);
    this.fx.push(['hit', b.x, b.z]);
  }

  // Classement : égalités autorisées. Les pièces sont calculées par la partie (shared/rules.js).
  results() {
    if (this.boss) return this.players.map((p) => ({ pid: p.pid, place: p.alive ? 1 : 2, score: null })).sort((a, b) => a.place - b.place);
    if (this.def.versus) {
      const held = this.def.won(this); // le joueur seul a-t-il gagné ?
      return this.players.map((p) => ({ pid: p.pid, place: (p === this.solo) === held ? 1 : 2, score: null })).sort((a, b) => a.place - b.place);
    }
    const val = (p) => (this.def.valeur ? this.def.valeur(this, p) : this.def.survival ? (p.alive ? 1e6 : p.outAt) : p.score);
    return this.players.map((p) => {
      const better = this.players.filter((q) => val(q) > val(p) + 1e-6);
      return { pid: p.pid, place: this.def.teams ? (better.length ? 2 : 1) : better.length + 1, score: this.def.survival || (this.def.fixed && !this.def.scored) ? null : p.score };
    }).sort((a, b) => a.place - b.place);
  }

  snap() {
    const r = (v) => Math.round(v * 100) / 100;
    const s = {
      t: 'snap', time: r(Math.max(0, this.limit - this.t)),
      p: this.players.map((p) => [p.pid, r(p.x), r(p.y), r(p.z), r(p.ang), p.alive ? 1 : 0, p.stun > 0 ? 1 : 0, Math.floor(p.score)]),
      x: this.def.extra(this),
    };
    if (this.fx.length) { s.fx = this.fx; this.fx = []; }
    return s;
  }
}
export const MINI_IDS = Object.keys(DEFS);

// Pleine volée : on fait la queue, et chacun frappe à son tour, pile quand le ballon du pélican arrive.
// Au bon moment, but ; à côté, le ballon part à l'autre bout du stade. Le pélican tire plus vite à chaque tour, le meilleur total gagne.
import { VOLEE as K, CENTRES, SORTES, POINTS, RATE, place, juger, cadence } from '../shared/volee.js';
import { rnd, pick } from './utils.js';

const r3 = (v) => Math.round(v * 1000) / 1000;
const hasard = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); // en cloche, autour de 0

// Une liste de centres pour un tour : tout le monde a droit aux mêmes sortes au fil de la partie, dans le désordre. Le premier tour est facile.
const FACILES = ['simple', 'cloche'], TOUTES = ['tendu', 'rebond', 'feinte', 'cloche', 'simple'];
function programme(n, R) {
  const l = []; for (let r = 0; r < R; r++) for (let i = 0; i < n; i++) { const c = (r ? TOUTES : FACILES).filter((s) => s !== l.at(-1)); l.push(r === R - 1 ? 'or' : pick(c)); }
  return l;
}
// Heure exacte : la partie avance par pas de 1/30 s, bien trop gros pour juger un réflexe.
const heure = (w) => w.t + Math.min(0.05, Math.max(0, (performance.now() - w.horloge) / 1000));

export const volee = {
  time: 130, fixed: true, scored: true, fine: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length; w.file = w.players.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]);
    for (const p of w.players) Object.assign(p, { ang: Math.PI, tir: null, prevu: null, appui: null }); this.ranger(w);
    w.tours = K.TOURS[n] ?? 4; w.liste = programme(n, w.tours); w.n = -1; w.fini = 0; w.gagnants = []; w.horloge = performance.now(); this.suivant(w, 0.5);
  },
  ranger(w) { w.file.forEach((p, i) => { [p.x, p.z] = place(i); }); },
  support: () => true,
  suivant(w, attente) {
    if (w.n >= 0) { w.file.push(w.file.shift()); this.ranger(w); } // celui qui vient de frapper retourne au bout de la file
    w.n++; const n = w.players.length, r = Math.floor(w.n / n), v = cadence(r, w.tours), s = w.liste[w.n], c = CENTRES[s], feinte = s === 'feinte' || (s === 'or' && Math.random() < 0.4), avant = w.balle?.cote ?? 1, cote = r && Math.random() < 0.35 ? -avant : avant;
    const elan = w.t + attente + (0.3 + rnd(0.1, 0.7)) * v + (cote !== avant ? 0.35 : 0), part = elan + (K.ELAN + (feinte ? rnd(0.6, 1.1) : 0)) * v, q = 0.22 + 0.78 * v; // q : le vol raccourcit un peu moins que le reste
    w.balle = { s, r, v, cote, elan, feinte, part, d: Math.max(K.VOL_MIN, rnd(...c.d) * q), h: r3(c.h * rnd(0.88, 1.12) * q) }; w.balle.arrive = part + w.balle.d; w.p = w.file[0]; w.p.tir = null; w.p.prevu = null; w.p.appui = null;
  },
  // Appelé dès que le message du joueur arrive : on note l'heure sans attendre le prochain pas.
  turn(w, p) { if (p === w.p && p.press && p.appui == null) p.appui = heure(w); },
  action(w, p) { const t = p.appui ?? w.t; p.appui = null; this.frapper(w, p, t); },
  frapper(w, p, t) {
    const b = w.balle; if (w.fini || p !== w.p || p.tir || t < b.part || t > b.arrive + K.TRAVERS + 0.05) return; // un seul essai par ballon
    const e = t - b.arrive, note = juger(e), points = POINTS[note] * (b.s === 'or' ? 2 : 1); p.tir = { note, e }; p.score += points;
    w.fx.push(['frappe', p.x, p.z, p.pid, note, Math.round((e - K.RETARD) * 1000), points]);
  },
  tick(w, dt) {
    w.horloge = performance.now(); if (w.fini) { if (w.t - w.fini >= K.FIN) w.over = true; return; }
    const b = w.balle; if (w.t < b.arrive + K.TRAVERS + 0.06) return;
    const p = w.p; if (!p.tir) { p.tir = { note: RATE, e: 9 }; w.fx.push(['frappe', p.x, p.z, p.pid, RATE, 999, 0]); }
    if (w.t < b.arrive + K.SUITE * b.v) return;
    if (w.n < w.liste.length - 1) return this.suivant(w, 0);
    w.fini = w.t; const m = Math.max(...w.players.map((p) => p.score)); w.gagnants = m > 0 ? w.players.filter((p) => p.score === m).map((p) => p.pid) : []; w.fx.push(['fini', 0, 0]);
  },
  // Un bot décide au départ du ballon de combien il va se tromper : beaucoup s'il est mauvais, davantage sur les centres traîtres.
  bot(w, p, dt) {
    const b = w.balle; if (w.fini || p !== w.p || w.t < b.part || p.tir) return;
    p.prevu ??= b.arrive + K.RETARD + hasard() * (0.155 - 0.105 * p.skill) * (1.3 - 0.45 * b.v) * { simple: 0.85, cloche: 1, tendu: 1.15, rebond: 1.1, feinte: 1.05, or: 1.05 }[b.s];
    if (p.prevu <= w.t + dt) this.frapper(w, p, Math.max(p.prevu, b.part));
  },
  // t : heure ; n : numéro du ballon ; s : sorte ; c : côté du pélican ; e : heure où il gonfle ; f : feinte ; l : heure du tir, connue quand il part (0 avant) ; d, h : durée et hauteur du vol ; w : heure de fin ; g : gagnants ; q : qui frappe ; o : la file ; r, m : tour et nombre de tours ; v : cadence.
  extra(w) { const b = w.balle, la = w.t >= b.part; return { t: r3(w.t), n: w.n, s: SORTES.indexOf(b.s), c: b.cote, e: r3(b.elan), f: b.feinte ? 1 : 0, l: la ? r3(b.part) : 0, d: r3(b.d), h: b.h, w: r3(w.fini), g: w.gagnants, q: w.p.pid, o: w.file.map((p) => p.pid), r: b.r, m: w.tours, v: r3(b.v) }; },
};

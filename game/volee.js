// Pleine volée : un pélican centre un ballon pour chacun, au même instant. Il faut frapper pile quand il arrive.
// Au bon moment, but ; à côté, le ballon part à l'autre bout du stade. Dix ballons, le meilleur total gagne.
import { VOLEE as K, CENTRES, SORTES, POINTS, RATE, place, juger } from '../shared/volee.js';
import { rnd, pick } from './utils.js';

const r3 = (v) => Math.round(v * 1000) / 1000;
const hasard = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); // en cloche, autour de 0

// Les premiers centres sont faciles, puis tout se mélange. Jamais deux fois la même sorte de suite.
function programme() {
  const l = ['simple', 'simple', 'cloche'], reste = ['tendu', 'rebond', 'feinte', 'cloche', 'tendu', 'rebond', 'feinte', 'simple'];
  while (l.length < K.BALLONS - 1) { const c = reste.filter((s) => s !== l.at(-1)), s = pick(c.length ? c : reste); reste.splice(reste.indexOf(s), 1); l.push(s); }
  return [...l, 'or'];
}
// Heure exacte : la partie avance par pas de 1/30 s, bien trop gros pour juger un réflexe.
const heure = (w) => w.t + Math.min(0.05, Math.max(0, (performance.now() - w.horloge) / 1000));

export const volee = {
  time: 90, fixed: true, scored: true, fine: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, ordre = w.players.map((_, i) => i).sort(() => Math.random() - 0.5);
    w.players.forEach((p, i) => Object.assign(p, { x: place(ordre[i], n), z: 0, ang: Math.PI, tir: null, prevu: null, appui: null }));
    w.liste = programme(); w.n = -1; w.fini = 0; w.gagnants = []; w.horloge = performance.now(); this.suivant(w, 0.5);
  },
  support: () => true,
  suivant(w, attente) {
    w.n++; const s = w.liste[w.n], c = CENTRES[s], feinte = s === 'feinte' || (s === 'or' && Math.random() < 0.5), cote = w.n < 3 ? 1 : pick([1, -1]);
    const elan = w.t + attente + rnd(0.1, 0.9), part = elan + K.ELAN + (feinte ? rnd(0.7, 1.3) : 0);
    w.balle = { s, cote, elan, feinte, part, d: rnd(...c.d), h: r3(c.h * rnd(0.88, 1.12)) }; w.balle.arrive = part + w.balle.d; w.balle.lance = false;
    for (const p of w.players) { p.tir = null; p.prevu = null; }
  },
  // Appelé dès que le message du joueur arrive : on note l'heure sans attendre le prochain pas.
  turn(w, p) { if (p.press && p.appui == null) p.appui = heure(w); },
  action(w, p) { const t = p.appui ?? w.t; p.appui = null; this.frapper(w, p, t); },
  frapper(w, p, t) {
    const b = w.balle; if (w.fini || p.tir || t < b.part || t > b.arrive + K.TRAVERS + 0.05) return; // un seul essai par ballon
    const e = t - b.arrive, note = juger(e), points = POINTS[note] * (b.s === 'or' ? 2 : 1); p.tir = { note, e }; p.score += points;
    w.fx.push(['frappe', p.x, p.z, p.pid, note, Math.round((e - K.RETARD) * 1000), points]);
  },
  tick(w, dt) {
    w.horloge = performance.now(); if (w.fini) { if (w.t - w.fini >= K.FIN) w.over = true; return; }
    const b = w.balle; if (w.t < b.arrive + K.TRAVERS + 0.06) return;
    for (const p of w.players) if (!p.tir) { p.tir = { note: RATE, e: 9 }; w.fx.push(['frappe', p.x, p.z, p.pid, RATE, 999, 0]); }
    if (w.t < b.arrive + K.SUITE - w.n * 0.06) return;
    if (w.n < K.BALLONS - 1) return this.suivant(w, 0);
    w.fini = w.t; const m = Math.max(...w.players.map((p) => p.score)); w.gagnants = m > 0 ? w.players.filter((p) => p.score === m).map((p) => p.pid) : []; w.fx.push(['fini', 0, 0]);
  },
  // Un bot décide au départ du ballon de combien il va se tromper : beaucoup s'il est mauvais, davantage sur les centres traîtres.
  bot(w, p, dt) {
    const b = w.balle; if (w.fini || w.t < b.part || p.tir) return;
    p.prevu ??= b.arrive + K.RETARD + hasard() * (0.155 - 0.105 * p.skill) * { simple: 0.85, cloche: 1, tendu: 1.15, rebond: 1.1, feinte: 1.05, or: 1.05 }[b.s];
    if (p.prevu <= w.t + dt) this.frapper(w, p, Math.max(p.prevu, b.part));
  },
  // t : heure ; n : numéro du ballon ; s : sorte ; c : côté du pélican ; e : heure où il gonfle ; f : feinte ; l : heure du tir, connue quand il part (0 avant) ; d, h : durée et hauteur du vol ; w : heure de fin ; g : gagnants.
  extra(w) { const b = w.balle, la = w.t >= b.part; return { t: r3(w.t), n: w.n, s: SORTES.indexOf(b.s), c: b.cote, e: r3(b.elan), f: b.feinte ? 1 : 0, l: la ? r3(b.part) : 0, d: r3(b.d), h: b.h, w: r3(w.fini), g: w.gagnants }; },
};

// Métro, boulot, solo ! : un concert dans une station de métro. Chacun choisit son instrument, puis appuie sur les notes de sa partition quand elles arrivent en bas. Règles du compte : shared/metro.js.
import { existsSync } from 'node:fs';
import { INSTRUMENTS, Juge, METRO as K, MORCEAUX, VOIE, partition } from '../shared/metro.js';
import { clamp, rnd } from './utils.js';

const r3 = (v) => Math.round(v * 1000) / 1000, CHOIX = 0, JEU = 1, FIN = 2, TIRAGE = 3, NB = INSTRUMENTS.length; // w.etape
const present = (m) => existsSync(new URL(`../public/musique/${m.f}`, import.meta.url));
const normal = () => { let s = 0; for (let i = 0; i < 6; i++) s += Math.random(); return (s - 3) / 0.707; }; // hasard en cloche, écart type 1
let dernier = -1; // le même morceau ne sort pas deux fois de suite

export const metro = {
  time: 90, fixed: true, scored: true, fine: true, prelude: K.ARRIVEE,
  init(w) {
    const la = MORCEAUX.map((m, i) => i).filter((i) => present(MORCEAUX[i])), vrais = la.filter((i) => !MORCEAUX[i].secours), l = vrais.length ? vrais : la, dispo = l.length ? l : [0], neufs = dispo.filter((i) => i !== dernier), choix = neufs.length ? neufs : dispo;
    w.m = dernier = choix[Math.floor(Math.random() * choix.length)]; w.possibles = dispo; w.hasard = Math.random(); w.etape = w.opts.entrainement || dispo.length < 2 ? CHOIX : TIRAGE; w.depuis = 0; w.T = -K.AVANT; w.pret = -1;
    const o = [0, 1, 2, 3].sort(() => Math.random() - 0.5); w.players.forEach((p, i) => Object.assign(p, { inst: o[i % NB], pret: false, juge: null, vu: -9, plan: null, z: 0, x: i }));
    w.limit = K.TIRAGE + K.CHOIX + K.AVANT + MORCEAUX[w.m].duree + K.QUEUE + K.FIN + 4;
  },
  support: () => true, action() {},
  libre: (w, p, i) => w.players.filter((q) => q !== p && q.inst === i).length < Math.max(K.PLACES, Math.ceil(w.players.length / NB)),
  // d : direction appuyée ; q : instant du morceau où le joueur l'a fait, sur son écran.
  touche(w, p, d, q) {
    if (w.etape === CHOIX) {
      if (p.pret) return; if (d === 2 || d === 0) { p.pret = true; w.fx.push(['choisi', 0, 0, p.pid]); return; }
      const s = d === 1 ? 1 : -1; for (let k = 1; k < NB; k++) { const i = (p.inst + s * k + NB * k) % NB; if (this.libre(w, p, i)) { p.inst = i; break; } } return;
    }
    if (w.etape !== JEU || !(d in VOIE)) return;
    const t = clamp(Number.isFinite(q) ? q : w.T, w.T - K.RETARD, w.T + K.AVANCE); p.vu = Math.max(p.vu, t); p.juge.frappe(VOIE[d], p.vu); p.score = p.juge.score;
  },
  commence(w) { w.etape = JEU; w.depuis = 0; for (const p of w.players) { p.pret = true; p.juge = new Juge(partition(w.m, p.inst)); } w.fx.push(['musique', 0, 0]); },
  tick(w, dt) {
    w.depuis += dt;
    if (w.etape === TIRAGE) { if (w.depuis >= K.TIRAGE) { w.etape = CHOIX; w.depuis = 0; } return; }
    if (w.etape === CHOIX) { if (w.pret < 0 && (w.players.every((p) => p.pret) || w.depuis >= K.CHOIX)) { w.pret = 0; for (const p of w.players) p.pret = true; } if (w.pret >= 0 && (w.pret += dt) > 0.7) this.commence(w); return; }
    if (w.etape === JEU) {
      w.T += dt; for (const p of w.players) { p.juge.avance(w.T - (p.auto ? 0 : K.RETARD)); p.score = p.juge.score; }
      if (w.T < MORCEAUX[w.m].duree + K.QUEUE) return; for (const p of w.players) { p.juge.avance(1e9); p.score = p.juge.score; }
      w.etape = FIN; w.depuis = 0; if (w.opts.entrainement) w.over = true; else w.fx.push(['fin', 0, 0]);
    } else if (w.depuis >= K.FIN) w.over = true;
  },
  bot(w, p) {
    if (w.etape === CHOIX) { p.plan ??= { choisi: rnd(0.8, 3.5) }; if (!p.pret && w.depuis > p.plan.choisi) p.pret = true; return; }
    if (w.etape !== JEU) return; if (!p.plan?.jeu) p.plan = { jeu: true, i: 0, trou: 0, q: null };
    // Il vise juste, plus ou moins ; de temps en temps il perd le fil quelques notes de suite.
    const g = p.plan, s = clamp(p.skill, 0, 1.1), notes = p.juge.notes; if (g.i > notes.length) return;
    while (g.i < notes.length) {
      if (g.q === null) { if (notes[g.i].t < w.T - 0.05) { g.i++; continue; } if (g.trou <= 0 && Math.random() < 0.028 - 0.018 * s) g.trou = 1 + Math.floor(Math.random() * 4); g.q = g.trou-- > 0 || Math.random() < 0.09 - 0.07 * s ? Infinity : notes[g.i].t + normal() * (0.056 - 0.032 * s) + 0.006; }
      if (g.q === Infinity) { if (w.T < notes[g.i].t) return; } else { if (w.T < g.q) return; const v = notes[g.i].v; p.juge.frappe(Math.random() < 0.02 * (1.2 - s) ? (v + 1) % 3 : v, g.q); }
      g.i++; g.q = null;
    }
  },
  // e : étape (3 roulette, 0 choix, 1 concert, 2 tableau) ; l, r : chansons possibles et hasard de la roulette ; t : instant du morceau, ou secondes depuis le début de l'étape ; m : morceau ; j : par joueur, [numéro, instrument, prêt, points bruts, combo, meilleur combo, parfaites, bien, moyennes, ratées, fausses]
  extra: (w) => ({ e: w.etape, t: r3(w.etape === JEU ? w.T : w.depuis), m: w.m, ...(w.etape === TIRAGE ? { l: w.possibles, r: r3(w.hasard) } : {}), j: w.players.map((p) => { const q = p.juge; return [p.pid, p.inst, p.pret ? 1 : 0, ...(q ? [q.brut, q.combo, q.max, q.n[1], q.n[2], q.n[3], q.n[4], q.fausses] : [])]; }) }),
};

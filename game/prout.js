// Gaz à tous les étages : on mange des burgers en suivant les touches affichées, puis chacun lâche son prout, du plus petit au plus gros.
import { record, tirer } from './memoire.js';
import { PROUT as K, REPAS, DIGESTION, PROUTS, KILLCAM, VICTOIRE, NB_GAGS, NB_FINALS, touche, force, palier, taille, duree } from '../shared/prout.js';

const r2 = (v) => Math.round(v * 100) / 100;
export const prout = {
  time: 200, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) { w.phase = REPAS; w.depuis = 0; w.ordre = []; w.tour = 0; w.kill = null; w.ref = record() ?? { burgers: K.RECORD, nom: '' }; for (const p of w.players) Object.assign(p, { n: 0, bloque: 0, dernier: 99, graine: Math.floor(Math.random() * 1e9), attend: 0.3 + Math.random() * 0.4 }); },
  support: () => true,
  // À égalité de bouchées, le plus rapide à y arriver passe devant.
  valeur: (w, p) => p.n - p.dernier / 1000 - p.graine * 1e-14, // la graine départage deux joueurs à égalité parfaite : il faut un seul gagnant
  touche(w, p, d) {
    if (w.phase !== REPAS || w.t <= 0 || w.t < p.bloque) return;
    if (d !== touche(p.graine, p.n)) { p.bloque = w.t + K.RATE - 0.08; return; } // un peu plus court que l'attente affichée, pour le trajet du réseau
    p.n++; p.dernier = w.t; p.score = p.n / K.BOUCHEES;
  },
  action() {},
  passe(w, s) { w.phase = s; w.depuis = w.t; },
  tick(w) {
    const t = w.t - w.depuis;
    if (w.phase === REPAS) {
      if (t < K.MANGER) return;
      if (w.opts.entrainement) { w.over = true; return; }
      const max = Math.max(...w.players.map((p) => p.score));
      w.ordre = [...w.players].sort((a, b) => this.valeur(w, a) - this.valeur(w, b)).map((p, i, l) => { const f = r2(force(i, l.length, p.score, max)), k = palier(f); return [p.pid, p.score, f, tirer(`p${k}`, NB_GAGS[k])]; });
      const g = w.players.find((p) => p.pid === w.ordre.at(-1)[0]), neuf = !g.auto && g.score > w.ref.burgers, k = taille(g.score, neuf); if (neuf) w.record = { pid: g.pid, burgers: g.score }; // les robots ne battent pas de record
      w.kill = [k, k < 3 ? tirer(`k${k}`, NB_FINALS[k]) : 0]; this.passe(w, DIGESTION);
    } else if (w.phase === DIGESTION) { if (t >= K.DIGERE) this.passe(w, PROUTS); }
    else if (w.phase === PROUTS) {
      if (t >= duree(w.ordre[w.tour][2])) { if (w.tour + 1 < w.ordre.length) { w.tour++; w.depuis = w.t; } else this.passe(w, KILLCAM); }
    } else if (w.phase === KILLCAM) { if (t >= K.KILL[w.kill[0]]) this.passe(w, VICTOIRE); }
    else if (t >= K.FIN) w.over = true;
  },
  bot(w, p, dt) {
    if (w.phase !== REPAS || (p.attend -= dt) > 0) return;
    if (Math.random() < 0.05 - p.skill * 0.03) { p.attend = K.RATE + 0.2; return; }
    this.touche(w, p, touche(p.graine, p.n)); p.attend = (0.6 + Math.random() * 0.8) / (2.1 + p.skill * 2.4);
  },
  // s : moment ; T et d : heure du mini-jeu et début de ce moment ; i : prout en cours ; o : ordre des prouts [joueur, burgers, puissance, animation] ; k : kill cam [taille, animation] ; r : record à battre [burgers, joueur] ; j : bouchées et suite de touches de chacun.
  extra: (w) => ({ s: w.phase, T: r2(w.t), d: r2(w.depuis), i: w.tour, o: w.ordre, k: w.kill, r: [w.ref.burgers, w.ref.nom], j: w.players.map((p) => [p.pid, p.n, p.graine]) }),
};

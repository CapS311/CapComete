// Coup de foudre, chacun pour soi : lever sa canne dès que l'éclair tombe, avant les autres. La Nuée crache aussi des leurres : un faux départ coûte un point et fait manquer l'éclair.
import { ANTENNE, ECLAIRS, FOUDRE as C, LEURRES, OBJETS, places } from '../shared/foudre.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, bord = ([a, b]) => rnd(a, b), max = (l) => l.reduce((a, b) => a + b, 0);
// Durée la plus longue possible : la manche se termine toujours d'elle-même avant.
const PLUS_LONG = max(ECLAIRS.map((e) => (e.jumeau ? C.JUMEAU[1] : C.ATTENTE[1]) + e.l[1] * (C.ECART[1] + C.LEURRE) + C.REACTION + C.BILAN)) + 2;

// w.sky : 0 attente, 1 leurre, 2 éclair, 3 points, 4 victoire
export const foudre = {
  time: PLUS_LONG + C.FIN, fixed: true, scored: true, prelude: C.ARRIVEE, rounds: ECLAIRS.length,
  init(w) { const l = places(w.players.length); w.players.forEach((p, i) => { [p.x, p.z] = l[i]; p.ang = Math.atan2(ANTENNE[0] - p.x, 9 - p.z); }); w.round = 0; w.fin = -1; w.leurre = -1; w.vus = []; this.attend(w); },
  support: () => true,
  attend(w) {
    const e = w.eclair = ECLAIRS[w.round++]; w.sky = 0; w.since = 0; w.souffle = 0; w.suite = [];
    // Le programme est tiré d'avance, et ne quitte jamais le serveur. Un gonflement sur six ne donne rien du tout. Le rythme se resserre d'éclair en éclair.
    const vite = 1 - C.PRESSE * (w.round - 1) / (ECLAIRS.length - 1), n = e.l[0] + Math.floor(rnd(e.l[1] - e.l[0] + 1));
    let t = 0; for (let i = 0; i < n; i++) { t += bord(C.ECART) * vite; w.suite.push([t, Math.random() < 0.16 ? 'rien' : 'leurre']); t += C.LEURRE; }
    t += e.jumeau ? bord(C.JUMEAU) : bord(w.suite.length ? C.SUITE : C.ATTENTE) * vite; w.suite.push([t, 'eclair']);
    for (const s of w.suite) s.push(e.jumeau ? 0.15 : bord(C.GONFLE)); // la même prévenance pour tous
    for (const p of w.players) Object.assign(p, { rt: null, foul: false, plan: null, gain: 0 });
  },
  tick(w, dt) {
    w.since += dt;
    if (w.sky === 4) { if ((w.fin += dt) >= C.FIN) w.over = true; return; }
    if (w.sky === 3) { if (w.since >= w.pause) { if (w.round >= this.rounds) { w.sky = 4; w.fin = 0; w.fx.push(['fin', 0, 0]); } else this.attend(w); } return; }
    if (w.recu) this.rangs(w);
    if (w.sky === 2) { if (w.since >= C.REACTION || w.players.every((p) => p.foul || p.rt !== null)) this.bilan(w); return; }
    if (w.sky === 1 && w.since >= C.LEURRE) { w.sky = 0; w.since = w.heure + C.LEURRE; w.leurre = -1; }
    if (w.players.every((p) => p.foul)) return this.bilan(w);
    if (w.sky !== 0) return; const [t, quoi, avant] = w.suite[0]; w.souffle = w.since >= t - avant ? 1 : 0; if (w.since < t) return;
    w.suite.shift(); w.souffle = 0; if (quoi === 'rien') { w.fx.push(['rien', 0, 0]); return; }
    if (quoi === 'leurre') { w.heure = t; w.sky = 1; w.since = 0; w.leurre = this.pioche(w); w.fx.push(['leurre', 0, 0, w.leurre]); return; }
    w.sky = 2; w.since = 0; w.fx.push(['eclair', 0, 0, w.eclair.or ? 1 : 0]);
  },
  // Jamais deux fois le même leurre de suite ; les quatre faux éclairs sortent deux fois plus souvent que les objets.
  pioche(w) { const l = LEURRES.flatMap((_, i) => (w.vus.includes(i) ? [] : i < 6 ? [i] : [i, i])), k = l[Math.floor(rnd(l.length))]; w.vus = [k, ...w.vus].slice(0, 3); return k; },
  // Les points sont comptés dès l'appui : personne ne peut plus passer devant.
  bilan(w) { w.sky = 3; w.since = 0; w.leurre = -1; w.souffle = 0; w.pause = ECLAIRS[w.round]?.jumeau ? C.COURT : C.BILAN; for (const p of w.players) p.score += p.gain; },
  action(w, p) {
    if (p.foul || p.rt !== null || w.sky > 2) return;
    if (w.sky === 2) { p.rt = w.since; w.recu = true; return; }
    p.foul = true; p.score = Math.max(0, p.score - C.FAUTE); w.fx.push(['faute', r2(p.x), r2(p.z), p.pid]);
  },
  // Rang de chacun, une fois tous les appuis du même instant lus : deux appuis simultanés gagnent autant.
  rangs(w) { const k = w.eclair.or ? C.OR : 1; for (const p of w.players) if (p.rt !== null && !p.gain) { const r = w.players.filter((q) => q.rt !== null && q.rt < p.rt).length; p.gain = (C.POINTS[r] ?? C.RESTE) * k; w.fx.push(['capte', r2(p.x), r2(p.z), p.pid, r]); } w.recu = false; },
  bot(w, p) {
    if (w.sky > 2) return; const cle = `${w.round}/${w.sky}/${w.suite.length}`;
    if (p.plan?.cle !== cle) { const s = Math.min(1.1, p.skill); p.plan = { cle, a: w.sky === 2 ? w.since + 0.22 + (1.1 - s) * 0.16 + rnd(0.26) + (w.eclair.noir ? 0.03 : 0) : w.sky === 1 && Math.random() < (w.leurre >= OBJETS - 1 ? 0.2 : 0.1) * (1.15 - s) ? w.since + rnd(0.2, 0.4) : null }; }
    if (p.plan.a !== null && w.since >= p.plan.a) { p.press = 1; p.plan.a = null; }
  },
  // s : moment ; t : secondes depuis son début ; r : numéro de l'éclair ; y : 0 normal, 1 dans le noir, 2 en or, 3 jumeau ; a : 1 si la Nuée gonfle ; k : leurre ou -1 ; f : faux départs ; m : [numéro, millisecondes, points] ; g : heure de la fin ou -1
  extra(w) {
    const e = w.eclair, muet = w.sky === 0 && e.jumeau; // l'éclair jumeau reste une surprise
    return { s: w.sky, t: r2(w.since), r: w.round, y: e.or ? 2 : e.noir ? 1 : e.jumeau && !muet ? 3 : 0, a: w.souffle, k: w.leurre, f: w.players.filter((p) => p.foul).map((p) => p.pid), m: w.players.filter((p) => p.rt !== null).map((p) => [p.pid, Math.round(p.rt * 1000), p.gain]), g: r2(w.fin) };
  },
};

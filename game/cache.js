// Cache-cache à la ferme : un chercheur contre tous. Chacun choisit une des 5 cachettes, puis le chercheur a 3 chances pour trouver tout le monde.
import { CACHE as K, CACHER, COURSE, RIDEAU, CHERCHER, FOUILLE, FIN, CACHETTES, CHERCHEUR, cour } from '../shared/cache.js';
import { alone, pick, rnd } from './utils.js';

const etape = (w, s) => { w.s = s; w.T = 0; };
const reste = (w) => CACHETTES.map((_, i) => i).filter((i) => !w.essais.includes(i));
const dedans = (w, i) => w.foes.filter((p) => p.cachette === i && !p.trouve);

function chercher(w) { etape(w, CHERCHER); w.bruit = 0.7; w.solo.plan = null; }
function fouiller(w, n) { w.essais.push(n); w.ici = dedans(w, n).map((p) => p.pid); etape(w, FOUILLE); w.fx.push(['fouille', 0, 0, n]); }
// Une cachette remue : vrai indice, ou simple coup de vent.
function remuer(w) {
  const libres = reste(w), pleines = libres.filter((i) => dedans(w, i).length), n = pick(pleines.length && Math.random() < (K.VRAI[w.foes.length] ?? 1) ? pleines : libres);
  w.solo.indices[n]++; w.fx.push(['bruit', 0, 0, n]);
}

export const cache = {
  time: 80, fixed: true, versus: true, prelude: K.ARRIVEE, won: (w) => w.foes.every((p) => p.trouve),
  init(w) {
    alone(w); Object.assign(w, { s: CACHER, T: 0, essais: [], ici: [], dernier: 0, bruit: 0 });
    Object.assign(w.solo, { x: CHERCHEUR[0], z: CHERCHEUR[1], indices: [0, 0, 0, 0, 0] });
    const places = cour(w.foes.length); w.foes.forEach((p, i) => Object.assign(p, { x: places[i][0], z: places[i][1], cachette: -1, trouve: false }));
  },
  // n : numéro de la cachette, choisie pour se cacher ou pour fouiller. On peut changer d'avis tant que le temps court.
  choix(w, p, n) {
    if (w.s === CACHER && p !== w.solo) { if (p.cachette !== n) { p.cachette = n; w.dernier = w.T; w.fx.push(['choisi', 0, 0, p.pid]); } }
    else if (w.s === CHERCHER && p === w.solo && !w.essais.includes(n)) fouiller(w, n);
  },
  tick(w, dt) {
    w.T += dt; const fini = w.T >= K.DUREE[w.s];
    if (w.s === CACHER) {
      if (!fini && !(w.T >= 2 && w.T - w.dernier >= K.AVANCE && w.foes.every((p) => p.cachette >= 0))) return;
      for (const p of w.foes) if (p.cachette < 0) p.cachette = pick([0, 1, 2, 3, 4]); // trop tard : il se jette dans la première venue
      etape(w, COURSE);
    } else if (w.s === COURSE) { if (fini) etape(w, RIDEAU); }
    else if (w.s === RIDEAU) { if (fini) chercher(w); }
    else if (w.s === CHERCHER) {
      if (fini) return fouiller(w, pick(reste(w)));
      if ((w.bruit -= dt) <= 0) { w.bruit = K.BRUIT; remuer(w); }
    } else if (w.s === FOUILLE) {
      if (w.T >= K.OUVRE && w.ici.length) for (const p of w.foes) if (w.ici.includes(p.pid)) p.trouve = true;
      if (!fini) return; w.ici = [];
      if (this.won(w) || w.essais.length >= K.CHANCES) { etape(w, FIN); w.fx.push(['fin', 0, 0, this.won(w) ? 1 : 0]); } else chercher(w);
    } else if (fini) w.over = true;
  },
  action() {},
  bot(w, p) {
    if (p !== w.solo) { if (w.s !== CACHER) return; p.plan ??= rnd(1, 5); if (p.cachette < 0 && w.T > p.plan) this.choix(w, p, pick([0, 1, 2, 3, 4])); return; }
    if (w.s !== CHERCHER) return; p.plan ??= rnd(4.2, 7.5);
    if (w.T < p.plan) return; // il n'écoute que les bruits, comme un vrai joueur, et retient plus ou moins bien
    const note = (i) => p.indices[i] + rnd(1.6 - Math.min(1, p.skill)); this.choix(w, p, reste(w).map((i) => [note(i), i]).sort((a, b) => b[0] - a[0])[0][1]);
  },
  // s : étape ; T : temps dans l'étape ; S : chercheur ; e : cachettes déjà fouillées ; c : [joueur, cachette, trouvé]. Tant qu'on choisit, la cachette reste secrète : 1 si le choix est fait, sinon 0.
  extra: (w) => ({ s: w.s, T: +w.T.toFixed(2), S: w.solo.pid, e: w.essais, g: w.s === FIN && w.foes.every((p) => p.trouve) ? 1 : 0, c: w.foes.map((p) => (w.s === CACHER ? [p.pid, p.cachette >= 0 ? 1 : 0, 0] : [p.pid, p.cachette, p.trouve ? 1 : 0])) }),
};

// Lâche pas la liane !, chacun son tour : on se balance au bout d'une liane pour prendre de l'élan, puis on lâche au bon moment. Un seul saut ; le plus loin gagne.
import { LIANE as K, attente, balancer, corps, depart, duree, vol } from '../shared/liane.js';
import { recordLiane, nouveauRecordLiane } from './memoire.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000;
const RETOUR = 0, PRET = 1, BALANCE = 2, VOL = 3, LIT = 4, FIN = 5; // w.etape
const TOUR = K.RETOUR + K.PRET + K.TENUE + 11 + K.LIT; // un tour ne dure jamais plus

export const liane = {
  time: 8 * TOUR + K.FIN + 2, fixed: true, scored: true, fine: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, essai = !!w.opts.entrainement; w.record = Math.max(K.RECORD, recordLiane()); w.battu = 0; w.fin = -1; w.rang = -1;
    const melange = w.players.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((q) => q[1]); w.places = melange.map((p) => p.pid);
    const gens = melange.filter((p) => !p.auto); w.ordre = essai && gens.length ? gens : melange; // à l'entraînement, les bots regardent
    melange.forEach((p, i) => { const [x, z] = attente(i, n); Object.assign(p, { x, y: K.PLATEFORME, z, ang: 0, etat: 0, dist: null, plan: null }); }); if (!essai) w.limit = n * TOUR + K.FIN + 2;
    this.suivant(w);
  },
  support: () => true,
  suivant(w) { // etat : 0 attend, 1 à lui, 2 a sauté
    w.rang++; if (w.opts.entrainement && w.rang >= w.ordre.length) w.rang = 0; // l'entraînement tourne en boucle
    const p = w.p = w.ordre[w.rang]; w.etape = RETOUR; w.depuis = 0; w.a = 0; w.v = 0; w.g = w.b = w.d = 0; w.use = 0; w.vie = rnd(0.92, 1.08); Object.assign(p, { etat: 1, plan: null, vx: 0, vy: 0 }); this.tient(w);
  },
  tient(w) { [w.p.x, w.p.y] = corps(w.a); w.p.z = K.Z; w.p.ang = Math.PI / 2; },
  action(w, p) {
    if (p !== w.p) return;
    if (w.etape === PRET) this.elance(w); else if (w.etape === BALANCE && w.depuis > 0.35) this.lache(w, 0);
  },
  elance(w) { w.etape = BALANCE; w.depuis = 0; w.v = K.ELAN * (w.p.ix < -0.3 ? -1 : 1); w.fx.push(['elance', r2(w.p.x), K.Z, w.p.pid]); },
  lache(w, craque) {
    w.etape = VOL; w.depuis = 0; w.saut = depart(w.a, w.v); w.duree = duree(w.saut); w.fx.push([craque ? 'craque' : 'lache', r2(w.p.x), K.Z, w.p.pid, w.saut.map(r2)]);
  },
  tick(w, dt) {
    w.depuis += dt; const p = w.p;
    if (w.etape === RETOUR) { if (w.depuis >= K.RETOUR) { w.etape = PRET; w.depuis = 0; } }
    else if (w.etape === PRET) { if (w.depuis >= K.PRET || Math.abs(p.ix) > 0.3) this.elance(w); }
    else if (w.etape === BALANCE) {
      balancer(w, p.ix, dt);
      this.tient(w); w.use += dt * (1 + K.USURE * w.g) / (K.TENUE * w.vie); if (w.use >= 1) this.lache(w, 1);
    } else if (w.etape === VOL) {
      [p.x, p.y] = vol(w.saut, Math.min(w.depuis, w.duree)); if (w.depuis >= w.duree) this.pose(w, p);
    } else if (w.etape === LIT) {
      if (w.depuis < K.LIT) return; p.etat = 2;
      if (w.opts.entrainement) { const i = w.places.indexOf(p.pid), [x, z] = attente(i, w.places.length); Object.assign(p, { etat: 0, x, y: K.PLATEFORME, z, ang: 0 }); }
      if (w.rang + 1 < w.ordre.length || w.opts.entrainement) this.suivant(w); else { w.etape = FIN; w.depuis = w.fin = 0; w.fx.push(['fin', 0, 0]); }
    } else if ((w.fin += dt) >= K.FIN) w.over = true;
  },
  pose(w, p) {
    p.dist = Math.round(p.x * K.METRE); w.etape = LIT; w.depuis = 0;
    if (!w.opts.entrainement) p.score = p.dist;
    const top = p.dist > w.record; if (top) { w.record = p.dist; w.battu = p.pid; if (!p.auto && !w.opts.entrainement) nouveauRecordLiane(p.dist); }
    w.fx.push(['pose', r2(p.x), K.Z, p.pid, p.dist, top ? 1 : 0]);
  },
  valeur: (w, p) => p.dist ?? -999,
  bot(w, p, dt) {
    p.ix = 0; if (p !== w.p) return; const s = clamp(p.skill, 0, 1.1), flou = 1.25 - s;
    p.plan ??= { attend: rnd(0.3, 1.2), retard: rnd(0.02, 0.08) + 0.13 * flou * Math.random(), mou: rnd(0, 0.4) * flou, passages: 2 + (Math.random() < 0.55 + 0.7 * s) + (Math.random() < 0.8 * s) + Math.floor(Math.random() * 3.4 * s), ecart: rnd(-0.5, 0.9) * flou, vu: 0, depuis: 9, compte: 0 };
    const q = p.plan; if (w.etape === PRET && w.depuis > q.attend) p.press = 1; if (w.etape !== BALANCE) return;
    const sens = Math.sign(w.v); if (sens !== q.vu) { q.vu = sens; q.depuis = 0; if (sens > 0) q.compte++; } q.depuis += dt; // il change de côté avec un peu de retard
    p.ix = Math.random() < q.mou ? 0 : q.depuis < q.retard ? -sens : sens;
    if (sens > 0 && q.compte >= q.passages && w.a > 0.6 + q.ecart) p.press = 1;
  },
  // e : étape (0 la caméra revient, 1 prêt, 2 se balance, 3 vole, 4 distance, 5 fin) ; t : secondes depuis son début ; q : qui joue ; o : ordre des places ; a, v, k, b2, d : balancement (voir balancer) ; u : usure de la liane, 1 quand elle craque ; i : direction poussée ; r : record ; b : qui vient de le battre ; j : [numéro, état, distance] dans l'ordre de passage ; g : heure de la fin ou -1
  extra: (w) => ({ e: w.etape, t: r2(w.depuis), q: w.p.pid, o: w.places, a: r3(w.a), v: r3(w.v), k: r3(w.g), b2: r3(w.b), d: r3(w.d), u: r3(Math.min(1, w.use)), i: Math.abs(w.p.ix) > 0.3 ? Math.sign(w.p.ix) : 0, r: w.record, b: w.battu, j: w.ordre.map((p) => [p.pid, p.etat, p.dist]), g: r2(w.fin) }),
};


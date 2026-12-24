// Extincteur Express : on secoue tous ensemble, puis chacun son tour l'extincteur explose et nous propulse le long de l'avenue. On rebondit en appuyant au bon moment.
import { EXT as K, SECOUER, PRET, VOL, APRES, FINALE, RATE, BON, PARFAIT, REBONDS, OBJETS, charge, depart, autour, places } from '../shared/extincteur.js';
import { clamp, rnd, wobble } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, HAUT = 1.6;

export const extincteur = {
  time: 600, fixed: true, scored: true, fine: true, buffer: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, l = places(n); w.phase = SECOUER; w.depuis = 0; w.graine = Math.floor(Math.random() * 1e9); w.ordre = []; w.tour = 0; w.vol = []; w.fait = []; w.gagnants = []; w.essai = !!w.opts.entrainement;
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], y: K.TOIT, z: l[i][1], ang: Math.PI, n: 0, attend: rnd(0.2, 0.5), arret: -1 }));
  },
  support: () => true,
  passe(w, s) { w.phase = s; w.depuis = w.t; },
  // Un vol prêt à partir.
  prepare(w, p) {
    const c = charge(p.n), { v, vy } = depart(c);
    return Object.assign(p, { c, d: 0, vx: 0, X: w.essai ? p.x : 0, h: K.TOIT, v, vy, T: 0, sol: -1, tap: -9, rebonds: 0, serie: 0, choque: 0, souffle: 1, glisse: false, fini: false, pris: new Set(), plan: null, ix: 0, iz: 0 });
  },
  lance(w) {
    w.vol = w.essai ? w.players.map((p) => this.prepare(w, p)) : [this.prepare(w, w.players.find((p) => p.pid === w.ordre[w.tour][0]))]; this.passe(w, PRET);
  },
  action(w, p) {
    if (w.phase === SECOUER) { if (w.t > 0 && w.t - (p.vu ?? -1) > 0.045) { p.vu = w.t; p.n++; w.fx.push(['secoue', 0, 0, p.pid]); } return; } // pas plus de 22 appuis par seconde
    if (w.phase !== VOL || !w.vol.includes(p) || p.fini || p.glisse) return;
    if (p.sol >= 0) { if (p.tap < p.contact - K.APPUI) p.tap = p.T; return; }
    // Seul le premier appui de la descente compte : marteler, c'est rebondir trop tôt.
    if (p.vy < 0 && chute(p) < K.APPUI && p.tap < p.T - K.APPUI) p.tap = p.T;
  },
  coup(w, p) {
    if (w.phase !== VOL || !w.vol.includes(p) || !p.souffle || p.fini || p.glisse || p.sol >= 0 || p.T < 0.3) return;
    p.souffle = 0; p.v = Math.min(K.VMAX + 4, p.v + K.SOUFFLE_V); p.vy = Math.max(p.vy, 0) + K.SOUFFLE_H; p.tap = -9; w.fx.push(['souffle', r2(p.X), r2(-p.d), p.pid]);
  },
  tick(w, dt) {
    const t = w.t - w.depuis;
    if (w.phase === SECOUER) {
      if (t < (w.essai ? 4 : K.SECOUE)) return;
      w.ordre = [...w.players].sort((a, b) => a.n - b.n || a.pid - b.pid).map((p) => [p.pid, r2(charge(p.n))]); this.lance(w);
    } else if (w.phase === PRET) { if (t >= (w.essai ? 1.2 : K.PRET)) { this.passe(w, VOL); for (const p of w.vol) w.fx.push(['boum', r2(p.X), 0, p.pid]); } }
    else if (w.phase === VOL) {
      for (const p of w.vol) if (!p.fini) this.vole(w, p, dt);
      if (w.essai) { const l = w.vol.filter((p) => !p.fini), m = Math.max(...l.map((p) => p.d)); for (const p of l) if (m - p.d > 8) p.d += (m - p.d - 8) * Math.min(1, dt * 3); } // à l'entraînement, on reste groupés
      if (w.vol.every((p) => p.fini)) this.passe(w, APRES);
    } else if (w.phase === APRES) {
      if (t < (w.essai ? 1 : K.APRES)) return; if (w.essai) { w.over = true; return; }
      if (w.tour + 1 < w.ordre.length) { w.tour++; this.lance(w); return; }
      const m = Math.max(...w.players.map((p) => p.score)); w.gagnants = w.players.filter((p) => p.score === m).map((p) => p.pid); w.vol = []; this.passe(w, FINALE);
    } else if (t >= K.FINALE) w.over = true;
  },
  vole(w, p, dt) {
    p.T += dt; p.choque = Math.max(0, p.choque - dt);
    if (p.sol >= 0 && (p.sol += dt) >= K.SOL) this.rebondit(w, p);
    const guide = p.choque > 0 ? 0 : p.glisse ? 0.4 : 1; p.vx += (p.ix * K.COTE * guide - p.vx) * Math.min(1, dt * 6); p.X = clamp(p.X + p.vx * dt, -K.LARGE, K.LARGE);
    const d0 = p.d; p.d += p.v * dt;
    if (p.glisse) { p.v = Math.max(0, p.v - K.FREIN * dt); if (p.v <= 0.3) { p.fini = true; p.arret = r2(p.d); p.score = Math.round(p.d); w.fait.push([p.pid, r2(p.d), r2(p.X)]); w.fx.push(['arret', r2(p.X), r2(-p.d), p.pid, p.score]); } }
    else if (p.sol < 0) { p.v *= 1 - 0.012 * dt; p.vy -= K.G * dt; p.h += p.vy * dt; if (p.h <= 0) this.touche(w, p); }
    if (!p.fini) this.croise(w, p, d0);
  },
  touche(w, p) { p.h = 0; p.vy = 0; p.sol = 0; p.contact = p.T; },
  rebondit(w, p) {
    const e = p.tap - p.contact, q = e < -K.TOT || e > K.SOL + 0.01 ? RATE : Math.abs(e) <= K.PILE ? PARFAIT : BON, [garde, plus, saut] = REBONDS[q];
    p.sol = -1; p.tap = -9; p.rebonds++; p.serie = q === PARFAIT ? p.serie + 1 : 0;
    this.elan(p, garde, plus, saut); w.fx.push(['rebond', r2(p.X), r2(-p.d), p.pid, q, p.serie]);
  },
  // Chaque rebond fatigue un peu ; passé FATIGUE, beaucoup : la glissade finale arrive toujours.
  elan(p, garde, plus, saut) {
    p.v = Math.min(K.VMAX, p.v * garde * (1 - 0.008 * Math.min(12, p.rebonds)) + plus); if (p.T > K.FATIGUE) p.v *= 0.72; if (p.T > K.FATIGUE + 3) p.v *= 0.6;
    if (p.v < K.STOP || p.T > K.MAXI - 2) { p.glisse = true; p.h = 0; p.vy = 0; p.v = Math.min(p.v, 14); } else p.vy = saut * (p.T > K.FATIGUE ? 0.85 : 1);
  },
  croise(w, p, d0) {
    autour(w.graine, p.d, p.T, 8, 3, (o, od) => {
      const s = OBJETS[o[1]]; if (p.pris.has(o[0]) || p.fini || Math.abs(o[2] - p.X) > s.w + 0.4 || od + s.l + 0.35 < d0 || od - s.l - 0.35 > p.d) return;
      if (p.h > s.haut + 0.05 || p.h + HAUT < s.bas) return; const dessus = s.saute && p.sol < 0 && p.vy < 0 && !p.glisse && p.h > s.haut - 1.1; p.pris.add(o[0]);
      if (dessus) { p.h = s.haut; p.rebonds++; p.tap = -9; this.elan(p, 1, s.saute[1], s.saute[0]); w.fx.push(['bonus', r2(p.X), r2(-p.d), p.pid, o[1], o[0]]); return; }
      if (s.nom === 'trampoline') { p.glisse = false; p.h = s.haut; p.sol = -1; p.tap = -9; this.elan(p, 1, s.saute[1], s.saute[0]); w.fx.push(['bonus', r2(p.X), r2(-p.d), p.pid, o[1], o[0]]); return; }
      p.v *= s.choc; p.choque = 0.55; p.serie = 0; p.vx = (p.X >= o[2] ? 1 : -1) * 7; if (!p.glisse) { p.sol = -1; p.tap = -9; p.vy = 7; p.h = Math.max(p.h, 0.05); if (p.v < K.STOP * 0.8) { p.glisse = true; p.h = 0; } } w.fx.push(['choc', r2(p.X), r2(-p.d), p.pid, o[1], o[0]]);
    });
  },
  bot(w, p, dt) {
    if (w.phase === SECOUER) { if (w.t > 0 && (p.attend -= dt) <= 0) { p.press = 1; p.attend = rnd(0.7, 1.3) / (4.6 + p.skill * 3.4); } return; }
    if (w.phase !== VOL || !w.vol.includes(p) || p.fini) return;
    // Où aller : il compare quelques lignes, et les moins bons regardent moins loin et se trompent plus.
    if (!p.plan || (p.plan.t -= dt) <= 0) {
      let best = null; const vue = 20 + p.skill * 30; for (let x = -10.5; x <= 10.5; x += 1.75) {
        let v = -Math.abs(x - p.X) * 0.12 + wobble(1.6 - p.skill * 1.2);
        autour(w.graine, p.d, p.T, 0, vue, (o, od) => { const s = OBJETS[o[1]], loin = od - p.d; if (loin < 1 || Math.abs(o[2] - x) > s.w + 0.6) return; const t = loin / Math.max(8, p.v), h = hauteur(p, t); if (h < s.haut && h + HAUT > s.bas) v += s.saute && h > s.haut - 1.2 ? 3 : -5 * (1 - loin / vue * 0.6); });
        if (!best || v > best.v) best = { v, x };
      }
      p.plan = { x: best.x + wobble(0.6), t: rnd(0.25, 0.5), e: p.plan?.e };
    }
    const e = p.plan.x - p.X; p.ix = Math.abs(e) < 0.35 ? 0 : clamp(e / 2, -1, 1);
    if (p.vy < 0 && p.sol < 0) { if (p.plan.e === undefined) p.plan.e = Math.random() < 0.16 - p.skill * 0.1 ? 0.36 : 0.05 + wobble(0.17 - p.skill * 0.1); if (chute(p) <= p.plan.e) { p.press = 1; } } else if (p.vy > 0) p.plan.e = undefined;
    if (p.souffle && p.T > 3 && (p.v < 20 || p.T > 9) && p.vy < 2 && p.h > 1 && Math.random() < 0.05) p.frappe = 1;
  },
  valeur: (w, p) => p.score,
  // s : moment ; T, d : heure du mini-jeu et début de ce moment ; g : graine de la rue ; j : appuis de chacun ; o : ordre des vols [joueur, charge] ; i : vol en cours ; r : arrêts [joueur, distance, x] ; w : gagnants ;
  // v : ceux qui volent [joueur, d, x, hauteur, vitesse, vitesse côté, vitesse haut, heure du vol, au sol, dernier souffle, glisse, sonné, fini].
  extra: (w) => ({
    s: w.phase, T: r2(w.t), d: r2(w.depuis), g: w.graine, e: w.essai ? 1 : 0, j: w.players.map((p) => [p.pid, p.n]), o: w.ordre, i: w.tour, r: w.fait, w: w.gagnants,
    v: w.vol.map((p) => [p.pid, r2(p.d), r2(p.X), r2(p.h), r2(p.v), r2(p.vx), r2(p.vy), +p.T.toFixed(3), p.sol >= 0 ? 1 : 0, p.souffle, p.glisse ? 1 : 0, r2(p.choque), p.fini ? 1 : 0]),
  }),
};
// Secondes avant de toucher la route, et hauteur dans t secondes (en comptant un rebond moyen).
const chute = (p) => (p.vy + Math.sqrt(p.vy * p.vy + 2 * K.G * Math.max(0, p.h))) / K.G;
function hauteur(p, t) { const c = p.sol >= 0 ? 0 : chute(p); if (t <= c) return p.h + p.vy * t - K.G * t * t / 2; const u = (t - c) % 1.2; return Math.max(0, 13 * u - K.G * u * u / 2); }

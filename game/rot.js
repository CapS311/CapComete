// Rot de Janeiro, chacun pour soi : au carnaval, on boit du soda pour se gonfler, puis on rote pour faire s'envoler les chapeaux des danseurs.
import { ROT as K, FILES, OR, dore, danseur, places, portee, ecart, COUPS } from '../shared/rot.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100;
const LIBRE = 0, HOQUET = 1, SONNE = 2; // p.etat

export const rot = {
  time: K.DUREE + K.FIN + 3, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const l = places(w.players.length).sort(() => Math.random() - 0.5); w.fin = -1; w.age = 0; w.rots = []; w.coup = 0;
    w.nus = FILES.map((F) => Array(F.n).fill(0)); // heure à laquelle le danseur aura un chapeau neuf
    w.players.forEach((p, i) => Object.assign(p, { x: l[i], y: 0, z: K.Z, ang: 0, vise: 0, elan: 0, plein: 0, trop: 0, etat: LIBRE, bloque: 0, abri: 0, repos: 0, boit: false, veut: false, plan: null }));
  },
  support: () => true,
  action(w, p) { if (w.fin < 0) p.veut = true; },
  coiffe: (w, f, i) => w.age >= w.nus[f][i],
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    w.age += dt; while (COUPS[w.coup] <= w.age) { w.coup++; w.fx.push(['boum', 0, 0]); }
    for (const p of w.players) this.joue(w, p, dt);
    this.souffle(w, dt);
    if (w.age >= K.DUREE && !w.rots.length) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  joue(w, p, dt) {
    p.abri = Math.max(0, p.abri - dt); p.repos = Math.max(0, p.repos - dt); if (w.age >= K.DUREE) { p.boit = false; p.plein = 0; return; }
    if (p.etat) { p.veut = false; if ((p.bloque -= dt) <= 0) p.etat = LIBRE; return; }
    if (Math.abs(p.ix) > 0.2) { p.elan = Math.min(1, p.elan + dt / 0.3); p.vise = clamp(p.vise + p.ix * K.TOURNE * (0.3 + 0.7 * p.elan) * dt, -K.ANGLE, K.ANGLE); } else p.elan = 0; p.ang = p.vise;
    if (p.repos > 0) return;
    if (p.veut) { p.veut = false; p.boit = true; p.plein = p.trop = 0; } if (!p.boit) return;
    if (!p.held) { p.boit = false; if (p.plein >= K.MIN) this.rote(w, p); p.plein = 0; return; }
    p.plein = Math.min(1, p.plein + dt / K.GONFLE); if (p.plein < 1 || (p.trop += dt) < K.TROP) return;
    this.coince(p, HOQUET, K.HOQUET); w.fx.push(['hoquet', r2(p.x), K.Z, p.pid]);
  },
  coince(p, etat, d) { p.etat = etat; p.bloque = d; p.boit = p.veut = false; p.plein = p.trop = 0; p.plan = null; },
  rote(w, p) {
    const double = Math.abs(ecart(w.age)) <= K.PILE ? 2 : 1, L = portee(p.plein); p.repos = K.REPOS; w.rots.push({ pid: p.pid, x: p.x, sx: Math.sin(p.vise), sz: Math.cos(p.vise), d: 0, L, double }); w.fx.push(['rot', r2(p.x), K.Z, p.pid, r2(p.vise), r2(L), double]);
  },
  // Chaque rot avance comme une vague : il touche ce que son front vient de traverser.
  souffle(w, dt) {
    for (const r of w.rots) {
      const avant = r.d; r.d = Math.min(r.L, r.d + K.VITESSE * dt); const pris = (x, z, marge) => { const dx = x - r.x, dz = z - K.Z, d = dx * r.sx + dz * r.sz; return d > avant && d <= r.d && Math.abs(dx * r.sz - dz * r.sx) < K.LARGE[0] + K.LARGE[1] * d + marge; }, p = w.players.find((q) => q.pid === r.pid);
      FILES.forEach((F, f) => { for (let i = 0; i < F.n; i++) { if (!this.coiffe(w, f, i)) continue; const c = danseur(f, i, w.age); if (!pris(c.x, c.z, 0.12)) continue; w.nus[f][i] = w.age + (w.players.length > 5 ? K.NEUF_FOULE : K.NEUF); const g = (dore(f, i) ? OR : F.points) * r.double; p.score += g; w.fx.push(['chapeau', r2(c.x), c.z, r.pid, f, i, g]); } });
      for (const q of w.players) if (q !== p && q.abri <= 0 && pris(q.x, K.Z, 0.25)) { this.coince(q, SONNE, K.SONNE); q.abri = K.ABRI; w.fx.push(['touche', r2(q.x), K.Z, q.pid, r.pid]); }
    }
    w.rots = w.rots.filter((r) => r.d < r.L);
  },
  bot(w, p, dt) {
    p.ix = 0; if (w.fin >= 0 || p.etat || w.age >= K.DUREE) { p.held = false; p.plan = null; return; } const s = Math.min(1.1, p.skill);
    if (!p.plan) p.plan = { attend: rnd(0.05, 1.1 - s * 0.7), f: Math.random() < 0.25 + s * 0.3 ? 2 : Math.random() < 0.6 ? 1 : 0, flou: rnd(-0.16, 0.16) * (1.2 - s), rythme: Math.random() < 0.12 + s * 0.45, retard: rnd(-0.06, 0.12) * (1.4 - s), farce: Math.random() < 0.09, max: rnd(0.9, 1) };
    const o = p.plan; if ((o.attend -= dt) > 0) { p.held = false; return; }
    // Il vise le danseur coiffé le plus facile de sa file, là où il sera ; ou son voisin, pour rire.
    let but = null; if (o.farce) { const v = w.players.filter((q) => q !== p).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (v) but = { ang: Math.sign(v.x - p.x) * K.ANGLE, k: 0.35 }; }
    else { let m = 9; const F = FILES[o.f]; for (let i = 0; i < F.n; i++) { if (!this.coiffe(w, o.f, i)) continue; const c = danseur(o.f, i, w.age), vx = F.v, z = F.z - K.Z, d0 = Math.hypot(c.x - p.x, z), x = c.x + vx * d0 / K.VITESSE - p.x, d = Math.hypot(x, z); if (Math.abs(c.x) > 9 || d > portee(1) - 0.3) continue; const ang = Math.atan2(x, z), c0 = Math.abs(ang - p.vise) - (dore(o.f, i) ? 0.6 : 0); if (c0 < m) { m = c0; but = { ang: ang + o.flou, k: (d + 0.5 - K.PORTEE[0]) / K.PORTEE[1] }; } } }
    if (!but) { o.f = (o.f + 1) % 3; if (p.held && p.plein > o.max) p.held = false; return; }
    const e = but.ang - p.vise; p.ix = Math.abs(e) < 0.03 ? 0 : clamp(e * 6, -1, 1); if (p.ix && Math.abs(p.ix) < 0.21) p.ix = Math.sign(p.ix) * 0.21;
    if (!p.held) { p.press = 1; p.held = true; return; } const pret = p.plein >= Math.min(o.max, but.k) && Math.abs(e) < 0.09, bout = p.plein >= 1 && p.trop > K.TROP * (0.55 + 0.6 * (1 - s) * Math.abs(o.flou) * 8);
    if (bout || (pret && (!o.rythme || Math.abs(ecart(w.age - o.retard)) < 0.07))) { p.held = false; p.plan = null; }
  },
  // t : temps de jeu, qui place aussi les danseurs et le tambour ; j : [numéro, état, visée, remplissage] ; h : pour chaque file, danseurs sans chapeau (un bit chacun) ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), j: w.players.map((p) => [p.pid, p.etat, r2(p.vise), p.boit ? r2(p.plein) : 0]), h: w.nus.map((l, f) => l.reduce((m, _, i) => m | (this.coiffe(w, f, i) ? 0 : 1 << i), 0)), g: r2(w.fin) }; },
};

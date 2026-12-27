// Menteur !, chacun pour soi : trois coffres pleins, une bombe. Le coffre désigné vaut double s'il est plein : croire le Maître rapporte, ou explose. À chaque tour, un Maître sait où elle est et plante son panneau « ICI ! » où il veut ; les autres choisissent un coffre et se bousculent.
import { MENTEUR as K, POSE, CHOISIT, OUVRE, LIBRE, SONNE, MAITRE, TAPIS, surTapis, tours, durees, depart } from '../shared/menteur.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, hasard = (l) => l[Math.floor(Math.random() * l.length)], [EX, EZ, EY] = K.ESTRADE;
export const menteur = {
  time: 100, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length; w.fin = -1; w.tours = tours(n); w.durees = durees(n); w.tour = 0; w.limit = w.tours * w.durees.reduce((a, b) => a + b) + K.FIN + 3; w.memoire = { vrai: 0, faux: 0 };
    const l = w.players.map((_, i) => i).sort(() => Math.random() - 0.5); w.players.forEach((p, i) => { const [x, z] = depart(l[i], n); Object.assign(p, { x, z, y: 0, vx: 0, vz: 0, ang: Math.PI, etat: LIBRE, bloque: 0, fois: 0, elan: 0, repos: 0, sens: 0, plan: null }); });
    this.tour(w);
  },
  support: () => true,
  // Le Maître : un de ceux qui l'ont été le moins ; s'il n'y a pas assez de tours pour tous, le rôle va à celui qui mène.
  tour(w) {
    const min = Math.min(...w.players.map((p) => p.fois)), l = w.players.filter((p) => p.fois === min), reste = w.tours - w.tour, max = Math.max(...l.map((p) => p.score)), m = hasard(reste < l.length ? l.filter((p) => p.score === max) : l);
    for (const p of w.players) { if (p.etat === MAITRE) [p.x, p.z] = depart(w.players.indexOf(p), w.players.length); Object.assign(p, { etat: LIBRE, bloque: 0, elan: 0, plan: null, y: 0 }); p.z = Math.max(p.z, K.CORDE + K.RJ); }
    Object.assign(m, { etat: MAITRE, x: EX, z: EZ, y: EY, vx: 0, vz: 0, ang: 0, sens: 0 }); m.fois++; w.maitre = m; w.bombe = Math.floor(Math.random() * 4); w.ici = -1; w.ph = POSE; w.pt = 0; w.cri = 0; w.bilan = null; w.fx.push(['maitre', EX, EZ, m.pid]);
  },
  plante(w, i) { if (i === w.ici || w.ph === OUVRE || (w.ph === CHOISIT && w.pt > K.CHOIX - K.VERROU)) return; w.ici = i; const [x, z] = K.COFFRES[i]; w.fx.push(['ici', x, z, i]); },
  action(w, p) {
    if (w.fin >= 0) return;
    if (p.etat === MAITRE) { if (w.ici >= 0 && w.cri <= 0 && w.ph !== OUVRE) { w.cri = 0.7; const [x, z] = K.COFFRES[w.ici]; w.fx.push(['cri', x, z, w.ici]); } return; }
    if (p.etat !== LIBRE || p.repos > 0 || w.ph === OUVRE) return; const m = Math.hypot(p.ix, p.iz); if (m > 0.2) p.ang = Math.atan2(p.ix, p.iz); p.elan = K.ELAN[0]; p.repos = K.REPOS; w.fx.push(['elan', r2(p.x), r2(p.z), p.pid]);
  },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    const avant = w.pt; w.pt += dt; w.cri = Math.max(0, w.cri - dt); const m = w.maitre;
    if (Math.abs(m.ix) < 0.3) m.sens = 0; else if (Math.abs(m.ix) > 0.5 && Math.sign(m.ix) !== m.sens) { m.sens = Math.sign(m.ix); this.plante(w, w.ici < 0 ? (m.sens < 0 ? 1 : 2) : Math.max(0, Math.min(3, w.ici + m.sens))); }
    for (const p of w.players) if (p.etat !== MAITRE) this.bouge(w, p, dt); this.ecarte(w);
    if (w.ph === POSE && w.pt >= w.durees[0]) { if (w.ici < 0) this.plante(w, Math.floor(Math.random() * 4)); w.ph = CHOISIT; w.pt = 0; w.fx.push(['ouvert', 0, K.CORDE]); }
    else if (w.ph === CHOISIT && w.pt >= K.CHOIX) this.ferme(w);
    else if (w.ph === OUVRE && avant < K.BOUM && w.pt >= K.BOUM) this.boum(w);
    else if (w.ph === OUVRE && w.pt >= w.durees[2]) { if (++w.tour >= w.tours) { w.tour = w.tours - 1; w.fin = 0; w.fx.push(['fin', 0, 0]); } else this.tour(w); }
  },
  // Les coffres se ferment : la place de chacun est retenue, plus personne ne bouge.
  ferme(w) { w.ph = OUVRE; w.pt = 0; for (const p of w.players) if (p.etat !== MAITRE) Object.assign(p, { coffre: surTapis(p.x, p.z), etat: LIBRE, bloque: 0, elan: 0, vx: 0, vz: 0 }); w.fx.push(['ferme', 0, 0]); },
  boum(w) {
    const [bx, bz] = K.COFFRES[w.bombe]; let n = 0; const fois = w.tour === w.tours - 1 ? K.DERNIER : 1; w.memoire[w.ici === w.bombe ? 'faux' : 'vrai']++;
    for (const p of w.players) if (p.etat !== MAITRE && p.coffre >= 0) {
      const [cx, cz] = K.COFFRES[p.coffre]; if (p.coffre !== w.bombe) { const g = (p.coffre === w.ici ? K.ICI : K.GAIN) * fois; p.score += g; p.ang = Math.atan2(cx - p.x, cz - p.z); w.fx.push(['gain', r2(p.x), r2(p.z), p.pid, g]); continue; }
      const dx = p.x - bx + rnd(-0.5, 0.5), dz = p.z - bz, d = Math.hypot(dx, dz) || 1; n++; p.score += K.PERTE * fois; Object.assign(p, { etat: SONNE, bloque: 9, vx: dx / d * 9, vz: dz / d * 9 }); w.fx.push(['souffle', r2(p.x), r2(p.z), p.pid, K.PERTE * fois]);
    }
    if (n) { w.maitre.score += K.PIEGE * n * fois; w.fx.push(['piege', EX, EZ, w.maitre.pid, K.PIEGE * n * fois]); } else { w.maitre.score += K.RATE * fois; w.fx.push(['rate', EX, EZ, w.maitre.pid, K.RATE * fois]); } w.bilan = n; w.fx.push(['boum', bx, bz, n]);
  },
  bouge(w, p, dt) {
    p.repos = Math.max(0, p.repos - dt);
    if (p.etat === SONNE) { const f = Math.exp(-3.4 * dt); p.vx *= f; p.vz *= f; if ((p.bloque -= dt) <= 0) p.etat = LIBRE; }
    else if (w.ph === OUVRE) { p.vx = p.vz = 0; }
    else if (p.elan > 0) { p.elan -= dt; p.vx = Math.sin(p.ang) * K.ELAN[1]; p.vz = Math.cos(p.ang) * K.ELAN[1]; }
    else { const k = Math.min(1, dt * 11); p.vx += (p.ix * K.COURT - p.vx) * k; p.vz += (p.iz * K.COURT - p.vz) * k; if (Math.hypot(p.ix, p.iz) > 0.2) p.ang = Math.atan2(p.ix, p.iz); }
    p.x += p.vx * dt; p.z += p.vz * dt;
  },
  ecarte(w) {
    const l = w.players.filter((p) => p.etat !== MAITRE), [X, Z0, Z1] = K.SALLE;
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j]; let dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); const m = K.RJ * 2; if (d >= m) continue; if (d < 0.01) { dx = 1; dz = 0; d = 1; } dx /= d; dz /= d; const o = (m - Math.min(d, m)) / 2; if (w.ph !== OUVRE) { a.x -= dx * o; a.z -= dz * o; b.x += dx * o; b.z += dz * o; }
      if (a.elan > 0) this.pousse(w, a, b, dx, dz); else if (b.elan > 0) this.pousse(w, b, a, -dx, -dz);
    }
    for (const p of l) { for (const [x, z] of K.COFFRES) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 0.01, m = K.RC + K.RJ; if (d < m) { p.x = x + dx / d * m; p.z = z + dz / d * m; } } p.x = Math.max(-X, Math.min(X, p.x)); p.z = Math.max(w.ph === POSE ? K.CORDE + K.RJ : Z0, Math.min(Z1, p.z)); }
  },
  pousse(w, a, b, dx, dz) { if (b.etat === SONNE) return; a.elan = 0; a.vx *= 0.1; a.vz *= 0.1; Object.assign(b, { etat: SONNE, bloque: K.SONNE, elan: 0, vx: dx * K.CHOC, vz: dz * K.CHOC }); if (b.plan) b.plan.attend = rnd(0.1, 0.3); w.fx.push(['pousse', r2(b.x), r2(b.z), b.pid]); },
  bot(w, p, dt) {
    p.ix = p.iz = 0; if (w.fin >= 0 || w.ph === OUVRE) { p.plan = null; return; } const s = Math.min(1, p.skill);
    if (p.etat === MAITRE) { // il ment une fois sur deux environ, et change parfois d'avis pour semer le doute
      const o = p.plan ??= { but: Math.random() < 0.38 ? w.bombe : Math.floor(Math.random() * 4), attend: rnd(0.6, 1.8), change: Math.random() < 0.35 ? rnd(0.8, 3.2) : 99 };
      if (w.ph === POSE && w.ici < 0 && (o.attend -= dt) <= 0) this.plante(w, o.but); if (w.ph === CHOISIT) { if ((o.change -= dt) <= 0) { o.change = 99; this.plante(w, (w.ici + 1 + Math.floor(Math.random() * 3)) % 4); } if (Math.random() < dt * 0.5) p.press = 1; } return;
    }
    if (w.ph === POSE) { const o = p.plan ??= { x: rnd(-6, 6), z: rnd(K.CORDE + 0.7, 5) }; const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz); if (d > 0.3) { p.ix = dx / d * 0.5; p.iz = dz / d * 0.5; } return; }
    if (p.plan?.but === undefined) { // il ne connaît pas la bombe : il croit ou non le panneau, selon ce que les Maîtres ont fait avant
      const { vrai, faux } = w.memoire, croit = (0.3 + vrai * 0.45) / (0.6 + vrai * 0.45 + faux) * rnd(0.6, 1.4); p.plan = { but: Math.random() < croit ? w.ici : hasard([0, 1, 2, 3].filter((i) => i !== w.ici)), attend: rnd(0.15, 1.3 - s * 0.7), doute: Math.random() < 0.4 ? rnd(1.2, 3.4) : 99, dx: rnd(-0.6, 0.6), dz: rnd(-0.6, 0.6), coup: rnd(0.4, 2.4) }; }
    const o = p.plan; if ((o.doute -= dt) <= 0) { o.doute = 99; o.but = Math.random() < 0.4 ? w.ici : Math.floor(Math.random() * 4); } if ((o.attend -= dt) > 0) return;
    const [tx, tz] = TAPIS[o.but], dx = tx + o.dx - p.x, dz = tz + o.dz - p.z, d = Math.hypot(dx, dz); if (d > 0.25) { p.ix = dx / d; p.iz = dz / d; }
    if ((o.coup -= dt) <= 0 && !p.repos && p.etat === LIBRE) { const q = w.players.find((q) => q !== p && q.etat === LIBRE && Math.hypot(q.x - p.x, q.z - p.z) < 1.9); if (q) { const e = (1.1 - s) * 0.7, a = Math.atan2(q.x - p.x, q.z - p.z) + rnd(-e, e); p.ix = Math.sin(a); p.iz = Math.cos(a); p.press = 1; o.coup = rnd(0.7, 2.6 - s); } }
  },
  // T : [tour, nombre] ; s : [étape, temps dans l'étape, durée] ; m : Maître ; b : coffre piégé (montré au Maître seul avant l'ouverture) ; i : panneau ou -1 ; n : joueurs soufflés, ou -1 ; j : [numéro, état] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.t), T: [w.tour + 1, w.tours], s: [w.ph, r2(w.pt), w.durees[w.ph]], m: w.maitre.pid, b: w.bombe, i: w.ici, n: w.bilan ?? -1, j: w.players.map((p) => [p.pid, p.etat]), g: r2(w.fin) }; },
};

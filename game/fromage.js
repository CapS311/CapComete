// File-moi le fromage, chacun pour soi : on trempe son pain, on recule pour étirer son fil, puis on l'aspire. S'il casse, on le prend dans la figure.
import { FROMAGE as K, LIBRE, TREMPE, FIL, ASPIRE, SONNE, COLLE, coule, longueur, departs } from '../shared/fromage.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, entre = (l, k) => l[0] + (l[1] - l[0]) * k;
// Distance d'un point au fil d'un joueur, du bord de la raclette jusqu'à sa bouche ; k : où, de 0 à 1.
function ecart(p, q) { const d = Math.hypot(p.x, p.z) || 0.01, ax = p.x / d * K.RP, az = p.z / d * K.RP, vx = p.x - ax, vz = p.z - az, l = vx * vx + vz * vz || 0.01, k = Math.max(0, Math.min(1, ((q.x - ax) * vx + (q.z - az) * vz) / l)); return { d: Math.hypot(q.x - ax - vx * k, q.z - az - vz * k), k, x: ax + vx * k, z: az + vz * k }; }
export const fromage = {
  time: K.DUREE + K.FIN + 3, fixed: true, scored: true, prelude: K.ARRIVEE, valeur: (w, p) => p.score,
  init(w) { const l = departs(w.players.length).sort(() => Math.random() - 0.5); w.fin = -1; w.age = 0; w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vz: 0, ang: Math.atan2(-l[i][0], -l[i][1]), etat: LIBRE, reste: 0, tension: 0, part: 1, gagne: 0, repit: 0, veut: false, plan: null })); },
  support: () => true,
  action(w, p) { if (w.fin < 0) p.veut = true; },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    w.age += dt; for (const p of w.players) this.bouge(w, p, dt); this.ecarte(w); for (const p of w.players) this.croise(w, p); for (const p of w.players) this.tire(w, p, dt);
    if (w.age >= K.DUREE) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  bouge(w, p, dt) {
    p.repit = Math.max(0, p.repit - dt); p.avant = Math.hypot(p.x, p.z); if (p.etat === SONNE || p.etat === COLLE || p.etat === TREMPE) { const f = Math.exp(-5 * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.z += p.vz * dt; if ((p.reste -= dt) <= 0) { if (p.etat === COLLE) p.repit = K.LIBRE; if (p.etat === TREMPE) { p.tension = 0; w.fx.push(['fil', r2(p.x), r2(p.z), p.pid]); } p.etat = p.etat === TREMPE ? FIL : LIBRE; } return; }
    if (p.etat === ASPIRE) { p.vx = p.vz = 0; return; }
    const m = Math.hypot(p.ix, p.iz), v = p.etat === FIL ? entre(K.TIRE, coule(w.age)) : K.COURT, k = Math.min(1, dt * 12); p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt; p.ang = p.etat === FIL ? Math.atan2(-p.x, -p.z) : m > 0.2 ? Math.atan2(p.ix, p.iz) : p.ang;
  },
  ecarte(w) {
    const l = w.players; for (let i = 0; i < l.length; i++) { const a = l[i]; for (let j = i + 1; j < l.length; j++) { const b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m > 0) { a.x -= dx / d * m / 2; a.z -= dz / d * m / 2; b.x += dx / d * m / 2; b.z += dz / d * m / 2; } } }
    for (const p of l) {
      p.x = Math.max(-K.SALLE[0] + K.RJ, Math.min(K.SALLE[0] - K.RJ, p.x)); p.z = Math.max(-K.SALLE[1] + K.RJ, Math.min(K.SALLE[1] - K.RJ, p.z)); const d = Math.hypot(p.x, p.z) || 0.01, m = K.RP + K.RJ; if (d < m) { p.x = p.x / d * m; p.z = p.z / d * m; }
      if (p.etat === LIBRE && d < m + 0.14) { Object.assign(p, { etat: TREMPE, reste: K.TREMPE, vx: 0, vz: 0, plan: null, veut: false, ang: Math.atan2(-p.x, -p.z) }); w.fx.push(['trempe', r2(p.x), r2(p.z), p.pid]); }
    }
  },
  // Traverser le fil d'un autre : fin, il casse ; épais, on reste collé dedans.
  croise(w, p) {
    if (p.etat !== FIL && p.etat !== ASPIRE) return; if (Math.hypot(p.x, p.z) < K.RP + K.RJ + 0.8) return;
    for (const q of w.players) { if (q === p || q.etat !== LIBRE || q.repit || Math.hypot(q.vx, q.vz) < 2) continue; const e = ecart(p, q); if (e.k < 0.12 || e.k > 0.93 || e.d > 0.38) continue; if (p.tension >= K.FIN_FIL) { this.casse(w, p, q.pid); return; } Object.assign(q, { etat: COLLE, reste: K.COLLE, vx: 0, vz: 0, veut: false, plan: null }); p.tension = Math.min(0.9, p.tension + 0.12); w.fx.push(['colle', r2(q.x), r2(q.z), q.pid]); }
  },
  tire(w, p, dt) {
    if (p.etat === FIL) {
      const d = Math.hypot(p.x, p.z), l = longueur(p.x, p.z, w.age), v = Math.max(0, d - p.avant); if (v > 0.2 * dt) p.tension += v * (entre(K.USE, coule(w.age)) + K.LONG * l); else p.tension = Math.max(0, p.tension - K.REPOS * dt / (1 + l * 0.12));
      if (p.tension >= 1) this.casse(w, p, 0); else if (p.veut && l >= K.MINI) { p.etat = ASPIRE; p.part = 1; p.gagne = l; w.fx.push(['aspire', r2(p.x), r2(p.z), p.pid, r2(l)]); }
    } else if (p.etat === ASPIRE) { p.part -= K.ASPIRE * dt / Math.max(4, p.gagne); if (p.part <= 0) { p.score = Math.round((p.score + p.gagne) * 10) / 10; p.etat = LIBRE; p.part = 1; p.plan = null; w.fx.push(['miam', r2(p.x), r2(p.z), p.pid, Math.round(p.gagne * 10) / 10]); } }
    p.veut = false;
  },
  casse(w, p, par) { const d = Math.hypot(p.x, p.z) || 1; Object.assign(p, { etat: SONNE, reste: K.SONNE, vx: p.x / d * 5, vz: p.z / d * 5, plan: null, veut: false, part: 1, tension: 0 }); w.fx.push(['casse', r2(p.x), r2(p.z), p.pid, par]); },
  bot(w, p, dt) {
    const s = Math.min(1.1, p.skill), o = p.plan ??= { ang: null, vise: rnd(2.2, 3.6) + s * rnd(1.6, 4), haut: rnd(0.55, 0.72) + s * 0.14, bas: rnd(0.1, 0.3) + s * 0.15, attend: rnd(0.05, 1.2 - s), pause: false, proie: Math.random() < 0.28 ? 1 : 0 }; p.ix = p.iz = 0; if (w.fin >= 0 || p.etat === SONNE || p.etat === COLLE || p.etat === ASPIRE) return;
    const d = Math.hypot(p.x, p.z) || 0.01, va = (x, z) => { const m = (Math.hypot(x, z) || 1) / (0.72 + 0.28 * Math.min(1, s)); p.ix = x / m; p.iz = z / m; };
    if (p.etat === LIBRE) {
      if ((o.attend -= dt) > 0) return; let but = null; if (o.proie) for (const q of w.players) if (q !== p && q.etat === FIL && q.tension > K.FIN_FIL + 0.05) { const e = ecart(q, p); if (e.d < 2.6 && e.k > 0.15 && e.k < 0.9 && (!but || e.d < but.d)) but = e; }
      if (but) { va(but.x - p.x, but.z - p.z); return; } let x = -p.x, z = -p.z; // il contourne les fils encore épais
      for (const q of w.players) if (q !== p && (q.etat === FIL || q.etat === ASPIRE)) { const e = ecart(q, p); if (e.d < 1.0 && e.k > 0.05 && e.d > 0.01) { const f = (1.1 - e.d) * 5 * (0.4 + s); x += (p.x - e.x) / e.d * f; z += (p.z - e.z) / e.d * f; } } va(x, z); return;
    }
    if (p.etat === TREMPE || o.ang === null) { let m = null; const a0 = Math.atan2(p.x, p.z); for (let i = 0; i < 12; i++) { const a = a0 + rnd(-0.9, 0.9), sx = Math.sin(a), sz = Math.cos(a), place = Math.min((K.SALLE[0] - 0.5) / Math.max(0.01, Math.abs(sx)), (K.SALLE[1] - 0.5) / Math.max(0.01, Math.abs(sz))); let n = Math.min(place, 8.5) + rnd(2 - s); for (const q of w.players) if (q !== p) { const b = Math.atan2(q.x, q.z) - a; if (Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) < 0.3) n -= 2.5; } if (!m || n > m.n) m = { n, a, place }; } o.ang = m.a; o.vise = Math.min(o.vise, m.place - K.RP - 0.9); return; }
    const l = longueur(p.x, p.z, w.age), reel = d - K.RP - K.RJ, danger = p.tension > K.FIN_FIL && w.players.some((q) => { if (q === p || q.etat !== LIBRE) return false; const e = ecart(p, q); return e.d < 1.5 && e.k > 0.1 && e.k < 0.95 && (e.x - q.x) * q.vx + (e.z - q.z) * q.vz > 0; });
    if (l >= K.MINI + 0.3 && (reel >= o.vise || (danger && l > 2 && Math.random() < s * dt * 9) || (K.DUREE - w.age < 0.9 + l / K.ASPIRE && Math.random() < 0.05 + s * 0.4))) { if ((o.attend -= dt) <= 0) { p.press = 1; o.attend = 0.2; } return; }
    if (o.pause) { if (p.tension < o.bas) { o.pause = false; o.haut = rnd(0.55, 0.72) + s * 0.14 + (Math.random() < 0.4 * (1.05 - s) ? 0.5 : 0); } } else if (p.tension > o.haut) o.pause = true; if (!o.pause) va(Math.sin(o.ang) * 9 - p.x, Math.cos(o.ang) * 9 - p.z);
  },
  // t : temps de jeu ; j : [numéro, état, tension, part du fil encore dehors, longueur] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), j: w.players.map((p) => [p.pid, p.etat, r2(p.tension), r2(p.part), p.etat === FIL ? r2(longueur(p.x, p.z, w.age)) : 0]), g: r2(w.fin) }; },
};

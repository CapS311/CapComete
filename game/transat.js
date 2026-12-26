// Transat en commun, chacun pour soi : coincé dans son transat, on bondit en le refermant d'un coup. Il faut rester dans la seule ombre de la plage ; retomber sur quelqu'un le replie.
import { TRANSAT as K, LIBRE, OUVRE, VOL, PLIE, CUIT, avance, ombre, bond, vol, departs } from '../shared/transat.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, borne = (v, m) => Math.max(-m, Math.min(m, v)), X = K.SABLE[0] - K.RJ, Z = K.SABLE[1] - K.RJ;
export const transat = {
  time: K.LIMITE + K.FIN + 12, fixed: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, l = departs(n).sort(() => Math.random() - 0.5); Object.assign(w, { fin: -1, age: 0, nb: n, cuits: 0, o: { x: 0, z: 0, vx: 0, vz: 0, but: [0, 0], attend: 2.5 } });
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vz: 0, ang: Math.atan2(-l[i][0], -l[i][1]), etat: LIBRE, charge: 0, reste: 0, souffle: 0, cuisson: 0, vol: null, rang: 0, plan: null, ombre: false }));
  },
  support: () => true, valeur: (w, p) => (p.alive ? 1e6 : p.rang), la: (w) => w.players.filter((p) => p.alive),
  action() {},
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; } w.age += dt; this.soleil(w, dt); const l = this.la(w), r = ombre(w.age, w.nb);
    for (const p of l) this.bouge(w, p, dt); this.ecarte(l);
    for (const p of l) { p.ombre = Math.hypot(p.x - w.o.x, p.z - w.o.z) < r + 0.25; p.cuisson = p.ombre ? Math.max(0, p.cuisson - K.FRAIS * dt) : p.cuisson + dt / (K.CUIT[0] + (K.CUIT[1] - K.CUIT[0]) * avance(w.age)); }
    const c = l.filter((p) => p.cuisson >= 1).sort((a, b) => b.cuisson - a.cuisson); for (const p of c) { if (this.la(w).length <= 1) break; w.cuits++; p.rang = w.cuits; p.etat = CUIT; p.alive = false; w.fx.push(['cuit', r2(p.x), r2(p.z), p.pid]); }
    if (this.la(w).length <= 1) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  // L'ombre va d'un endroit à l'autre de la plage, de plus en plus vite.
  soleil(w, dt) { const o = w.o, v = K.COURSE[0] + (K.COURSE[1] - K.COURSE[0]) * avance(w.age); if ((o.attend -= dt) > 0) { o.vx *= 0.9; o.vz *= 0.9; } else { const dx = o.but[0] - o.x, dz = o.but[1] - o.z, d = Math.hypot(dx, dz); if (d < 0.5) { for (let i = 0; i < 9; i++) { o.but = [rnd(-6.6, 6.6), rnd(-2.3, 3.4)]; if (Math.hypot(o.but[0] - o.x, o.but[1] - o.z) > 4) break; } o.attend = rnd(0.2, 1.6) * (1.2 - avance(w.age)); } else { const k = Math.min(1, dt * 2.5); o.vx += (dx / d * v - o.vx) * k; o.vz += (dz / d * v - o.vz) * k; } } o.x += o.vx * dt; o.z += o.vz * dt; },
  bouge(w, p, dt) {
    p.souffle = Math.max(0, p.souffle - dt); if (p.etat === VOL) { const f = p.vol, k = Math.min(1, (f.t += dt) / f.d); p.x = f.x + (f.bx - f.x) * k; p.z = f.z + (f.bz - f.z) * k; if (k >= 1) this.retombe(w, p); return; }
    if (p.etat === PLIE) { const f = Math.exp(-6 * dt); p.vx *= f; p.vz *= f; p.x = borne(p.x + p.vx * dt, X); p.z = borne(p.z + p.vz * dt, Z); if ((p.reste -= dt) <= 0) { p.etat = LIBRE; p.souffle = 0.15; } return; }
    const m = Math.hypot(p.ix, p.iz), v = K.MARCHE[p.etat === OUVRE ? 1 : 0], k = Math.min(1, dt * 10); p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; p.x = borne(p.x + p.vx * dt, X); p.z = borne(p.z + p.vz * dt, Z); if (m > 0.2) { const a = Math.atan2(p.ix, p.iz) - p.ang; p.ang += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 14); }
    if (p.etat === LIBRE) { if (p.held && !p.souffle) { p.etat = OUVRE; p.charge = 0; } return; }
    p.charge += dt / K.OUVRE; if (!p.held) this.bondit(w, p); else if (p.charge > 1 + K.TROP / K.OUVRE) this.replie(w, p, 0, 0, 0);
  },
  bondit(w, p) { const c = Math.min(1, p.charge), d = bond(c); if (Math.hypot(p.ix, p.iz) > 0.2) p.ang = Math.atan2(p.ix, p.iz); p.etat = VOL; p.vol = { x: p.x, z: p.z, bx: borne(p.x + Math.sin(p.ang) * d, X), bz: borne(p.z + Math.cos(p.ang) * d, Z), t: 0, d: vol(c), c }; p.charge = 0; w.fx.push(['clac', r2(p.x), r2(p.z), p.pid, r2(c)]); },
  retombe(w, p) {
    const f = p.vol; p.vol = null; p.etat = LIBRE; p.vx = p.vz = 0; p.souffle = K.SOUFFLE; let n = 0; for (const q of this.la(w)) if (q !== p && q.etat !== VOL && q.etat !== PLIE && Math.hypot(q.x - p.x, q.z - p.z) < K.CROQUE) { const a = Math.atan2(f.bx - f.x, f.bz - f.z), e = Math.atan2(q.x - p.x, q.z - p.z), b = Math.atan2(Math.sin(a) * 1.6 + Math.sin(e), Math.cos(a) * 1.6 + Math.cos(e)); this.replie(w, q, Math.sin(b) * K.CHASSE * 6, Math.cos(b) * K.CHASSE * 6, p.pid); n++; } if (!n) w.fx.push(['pose', r2(p.x), r2(p.z), p.pid, r2(f.c)]);
  },
  replie(w, p, vx, vz, par) { Object.assign(p, { etat: PLIE, reste: K.PLIE, vx, vz, charge: 0, plan: null }); w.fx.push(['plie', r2(p.x), r2(p.z), p.pid, par]); },
  ecarte(l) { for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.etat === VOL || b.etat === VOL) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m > 0) { a.x = borne(a.x - dx / d * m / 2, X); a.z = borne(a.z - dz / d * m / 2, Z); b.x = borne(b.x + dx / d * m / 2, X); b.z = borne(b.z + dz / d * m / 2, Z); } } },
  bot(w, p, dt) {
    const s = Math.min(1.1, p.skill), o = p.plan ??= { attend: rnd(0.05, 0.9 - s * 0.6), flou: rnd(-1, 1) * (1.2 - s) * 0.55, dose: 1 + rnd(-0.35, 0.35) * (1.2 - s), but: null, mord: Math.random() < 0.3 + s * 0.35 }; p.ix = p.iz = 0; if (w.fin >= 0 || p.etat === PLIE || p.etat === VOL) { p.held = false; return; }
    const r = ombre(w.age, w.nb), ox = w.o.x + w.o.vx * 0.7, oz = w.o.z + w.o.vz * 0.7, dx = ox - p.x, dz = oz - p.z, d = Math.hypot(dx, dz) || 0.01, vers = (x, z, k = 1) => { const m = Math.hypot(x, z) || 1; p.ix = x / m * k; p.iz = z / m * k; };
    if (p.etat === OUVRE) { const b = o.but ?? { x: ox, z: oz }, ex = (b.q ? b.q.x : ox + b.x) - p.x, ez = (b.q ? b.q.z : oz + b.z) - p.z, e = Math.hypot(ex, ez), a = Math.atan2(ex, ez) + o.flou * 0.5; vers(Math.sin(a), Math.cos(a)); const c = Math.min(1, Math.max(0, (e * o.dose - K.BOND[0]) / (K.BOND[1] - K.BOND[0]))); p.held = p.charge < c + (Math.random() < 0.02 * (1.1 - s) ? 0.3 : 0); if (!p.held) p.plan = null; return; }
    p.held = false; if ((o.attend -= dt) > 0) { if (d > r * 0.5) vers(dx, dz); return; }
    if (d > r + 0.1) { const a = Math.random() * 6.3, k = Math.random() * r * 0.4; o.but = { x: Math.sin(a) * k, z: Math.cos(a) * k }; p.held = true; vers(dx, dz); return; } // au soleil : il bondit vers l'ombre
    if (o.mord && w.age > 3) { const q = this.la(w).filter((q) => q !== p && q.etat !== VOL && q.etat !== PLIE && Math.hypot(q.x - ox, q.z - oz) < r + 0.5).map((q) => ({ q, e: Math.hypot(q.x - p.x, q.z - p.z) })).filter((q) => q.e > 1.2 && q.e < 4.5).sort((a, b) => a.e - b.e)[0]; if (q) { o.but = { q: q.q }; p.held = true; vers(q.q.x - p.x, q.q.z - p.z); return; } }
    if (d > r * 0.35) vers(dx, dz); if (Math.random() < dt * 0.8) p.plan = null;
  },
  // t : temps ; o : ombre [x, z, rayon] ; j : [numéro, état, ouverture ou avancée du bond, cuisson, à l'ombre] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), o: [r2(w.o.x), r2(w.o.z), r2(ombre(w.age, w.nb))], j: w.players.map((p) => [p.pid, p.etat, r2(p.etat === VOL ? Math.min(1, p.vol.t / p.vol.d) : p.etat === PLIE ? p.reste : p.charge), r2(Math.min(1, p.cuisson)), p.ombre ? 1 : 0, p.etat === VOL ? r2(p.vol.c) : 0]), g: r2(w.fin) }; },
};

// Ça me monte au nez, chacun pour soi : des crottes de nez dans une narine. À chaque éternuement, il faut tenir un poil, ou les pieds de quelqu'un qui en tient un ; un poil trop chargé s'arrache avec toute la grappe.
import { NEZ as K, CALME, AT, TCHOUM, RIEN, LIBRE, GLISSE, DOIGT, TIENT, DEHORS, vies, poils, usure, calme, departs } from '../shared/nez.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, borne = (v, a, b) => Math.max(a, Math.min(b, v)), [X, Z] = K.L;
export const nez = {
  time: K.LIMITE + K.FIN + 12, fixed: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, l = departs(n).sort(() => Math.random() - 0.5); Object.assign(w, { fin: -1, age: 0, tour: 1, phase: CALME, tp: 0, duree: calme(1), faux: 0, sortis: 0, poils: [], doigt: null, repousse: false });
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vz: 0, ang: 0, etat: LIBRE, reste: 0, h: null, secousse: 0, vies: vies(n), rang: 0, plan: null })); this.pousse(w);
  },
  support: () => true, valeur: (w, p) => (p.alive ? 1e6 + p.vies : p.rang), la: (w) => w.players.filter((p) => p.alive), dedans: (w) => w.players.filter((p) => p.alive && p.etat !== DEHORS),
  // De nouveaux poils sortent, bien écartés les uns des autres.
  pousse(w) { const n = poils(this.la(w).length, w.tour); w.poils = []; for (let i = 0; i < n; i++) { let m = null, d = -1; for (let k = 0; k < 30; k++) { const c = [rnd(-X + 1.3, 3.2), rnd(-Z + 1, Z - 1)], e = Math.min(9, ...w.poils.map((h) => Math.hypot((h.x - c[0]) * 0.7, h.z - c[1]))); if (e > d) { d = e; m = c; } } w.poils.push({ x: m[0], z: m[1], use: 0, casse: false, l: [] }); } },
  place: (h, i) => ({ x: h.x + K.ECART[0] + i * K.ECART[1], z: h.z }),
  passe(w, phase, duree) { w.phase = phase; w.tp = 0; w.duree = duree; },
  action(w, p) {
    if (w.fin >= 0 || !p.alive) return;
    if (p.etat === TIENT) { const s = p.h.l[p.h.l.indexOf(p) + 1]; if (s) { s.secousse += K.SECOUE; if (s.secousse >= 1) this.lache(w, s, p); } else p.secousse = Math.max(0, p.secousse - K.SERRE); return; }
    if (p.etat !== LIBRE) return;
    if (w.phase === AT || w.phase === TCHOUM) { const c = w.poils.filter((h) => !h.casse && h.l.length < 5).map((h) => ({ h, d: Math.min(Math.hypot(h.x - p.x, h.z - p.z), ...h.l.map((q) => Math.hypot(q.x - p.x, q.z - p.z))) })).sort((a, b) => a.d - b.d)[0]; if (c && c.d < K.PORTEE) { c.h.l.push(p); Object.assign(p, { etat: TIENT, h: c.h, secousse: 0, vx: 0, vz: 0, plan: null }); w.fx.push(['tient', r2(p.x), r2(p.z), p.pid, c.h.l.length - 1]); return; } }
    p.etat = GLISSE; p.reste = K.GLISSE; w.fx.push(['rate', r2(p.x), r2(p.z), p.pid]);
  },
  // Lâche prise avec tous ceux qui suivent.
  lache(w, p, par = null) { const l = p.h.l, i = l.indexOf(p); for (const q of l.splice(i)) { Object.assign(q, { etat: GLISSE, reste: 0.45, h: null, secousse: 0, vx: 3.5, vz: rnd(-2, 2), plan: null }); if (par) w.fx.push(['lache', r2(q.x), r2(q.z), q.pid, par.pid]); } },
  libere(w) { for (const p of w.players) if (p.etat === TIENT) Object.assign(p, { etat: LIBRE, h: null, secousse: 0, vx: 0, vz: 0, plan: null }); for (const h of w.poils) h.l = []; },
  ejecte(w, l) { // du plus loin du poil au plus proche ; la dernière crotte ne part jamais
    for (const p of l) { if (p.vies === 1 && this.la(w).length <= 1) { this.libre(p); break; } p.vies--; p.etat = DEHORS; p.h = null; p.reste = 0; w.fx.push(['ejecte', r2(p.x), r2(p.z), p.pid, p.vies]); if (!p.vies) { p.rang = ++w.sortis; w.out(p); } }
    if (w.fin < 0 && this.la(w).length <= 1) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  libre: (p) => Object.assign(p, { etat: LIBRE, h: null, secousse: 0, x: Math.min(p.x, X - 1) }),
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; } w.age += dt; w.tp += dt; const vent = w.phase === TCHOUM;
    if (w.phase === CALME) this.fouille(w, dt);
    for (const p of this.dedans(w)) this.bouge(w, p, dt, vent); this.ecarte(this.dedans(w));
    for (const h of w.poils) h.l.forEach((p, i) => { const c = this.place(h, i), k = Math.min(1, dt * 14); p.x += (c.x - p.x) * k; p.z += (c.z - p.z) * k; p.secousse = Math.max(0, p.secousse - K.CALME * dt); p.ang = -Math.PI / 2; });
    if (vent) {
      for (const h of w.poils) if (!h.casse && h.l.length) { h.use += usure(h.l.length, w.tour) * dt; if (h.use >= 1) { h.casse = true; w.fx.push(['arrache', r2(h.x), r2(h.z), h.l.length, 0]); const l = h.l.slice().reverse(); h.l = []; this.ejecte(w, l); if (w.fin >= 0) return; } }
      const l = this.dedans(w).filter((p) => p.etat !== TIENT && p.x > K.SORTIE).sort((a, b) => b.x - a.x); if (l.length) { this.ejecte(w, l); if (w.fin >= 0) return; }
    }
    if (w.tp < w.duree) return;
    if (w.phase === CALME) { w.doigt = null; this.passe(w, AT, rnd(...K.AT)); w.fx.push(['at', 0, 0]); }
    else if (w.phase === AT) { if (w.tour > 1 && w.faux < 2 && Math.random() < 0.2 + w.tour * 0.06) { w.faux++; this.libere(w); this.passe(w, RIEN, K.RIEN); w.fx.push(['rien', 0, 0]); } else { w.faux = 0; this.passe(w, TCHOUM, K.SOUFFLE); w.fx.push(['tchoum', 0, 0]); } }
    else if (w.phase === RIEN) { this.passe(w, AT, rnd(...K.AT)); w.fx.push(['at', 0, 0]); }
    else { this.libere(w); w.tour++; if (w.age > K.LIMITE - 8) w.tour += 5; for (const p of this.la(w)) if (p.etat === DEHORS) Object.assign(p, { etat: LIBRE, x: X - 0.6, z: rnd(-3, 3), vx: -4, vz: 0, plan: null }); this.pousse(w); this.passe(w, CALME, calme(w.tour)); w.fx.push(['calme', 0, 0]); }
  },
  bouge(w, p, dt, vent) {
    if (p.etat === TIENT) return; if (p.etat === DOIGT) { if (w.doigt && w.doigt.e < 5) { p.x += (w.doigt.x + 0.35 - p.x) * Math.min(1, dt * 20); p.z += (w.doigt.z - p.z) * Math.min(1, dt * 8); } p.x = borne(p.x, -X, X); if (!w.doigt || w.doigt.e > 4 || (w.doigt.e === 4 && p.x > X - 1)) { p.etat = GLISSE; p.reste = K.COLLE; } return; }
    const libre = p.etat === LIBRE; if (!libre && (p.reste -= dt) <= 0) p.etat = LIBRE; const k = Math.min(1, dt * (libre ? 11 : 3)), v = libre ? K.VITE * (vent ? 0.6 : 1) : 0; p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; if (libre && Math.hypot(p.ix, p.iz) > 0.2) p.ang = Math.atan2(p.ix, p.iz);
    p.x += (p.vx + (vent ? Math.min(13, 3 + w.tp * 16) : 0)) * dt; p.z += p.vz * dt; p.x = vent ? Math.max(-X, p.x) : borne(p.x, -X, X); p.z = borne(p.z, -Z, Z);
  },
  ecarte(l) { const a = l.filter((p) => p.etat === LIBRE || p.etat === GLISSE); for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) { const p = a[i], q = a[j], dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m > 0) { p.x -= dx / d * m / 2; p.z = borne(p.z - dz / d * m / 2, -Z, Z); q.x += dx / d * m / 2; q.z = borne(q.z + dz / d * m / 2, -Z, Z); } } },
  // Le doigt : une ombre prévient, il entre par la sortie, fouille, puis ressort avec ceux qu'il a touchés.
  fouille(w) {
    const [a, b, c, d, e] = K.DOIGT, t = w.tp - a; if (w.tour < 2 || t < 0) return; if (!w.doigt) { const l = this.dedans(w), q = l[Math.floor(Math.random() * l.length)] ?? { x: 0, z: 0 }; w.doigt = { z: borne(q.z + rnd(-0.8, 0.8), -4, 4), bout: borne(q.x - 1, -3.5, 3), x: 12, e: 0 }; w.fx.push(['menace', 0, r2(w.doigt.z)]); }
    const f = w.doigt, k = (v) => borne(v, 0, 1); f.e = t < b ? 1 : t < b + c ? 2 : t < b + c + d ? 3 : t < b + c + d + e ? 4 : 5; f.x = f.e === 1 ? 11 : f.e === 2 ? 11 + (f.bout - 11) * k((t - b) / c) : f.e === 3 ? f.bout + Math.sin((t - b - c) * 26) * 0.35 : f.e === 4 ? f.bout + (12 - f.bout) * k((t - b - c - d) / e) ** 2 : 12;
    if (f.e === 2 || f.e === 3) for (const p of this.dedans(w)) if ((p.etat === LIBRE || p.etat === GLISSE) && p.x > f.x - 0.8 && Math.abs(p.z - f.z) < K.RD + 0.2) { Object.assign(p, { etat: DOIGT, vx: 0, vz: 0, plan: null }); w.fx.push(['colle', r2(p.x), r2(p.z), p.pid]); }
  },
  bot(w, p, dt) {
    const s = Math.min(1.1, p.skill); p.ix = p.iz = 0; if (w.fin >= 0 || p.etat === DEHORS || p.etat === DOIGT || p.etat === GLISSE) return; const o = p.plan ??= { reflexe: rnd(0.1, 0.55) + (1.1 - s) * rnd(0.1, 0.8), but: null, dx: rnd(-1.6, 1.6), dz: rnd(-1.6, 1.6), change: rnd(0.4, 1.4), frappe: 0 };
    const vers = (x, z, arret = 0.25) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > arret) { p.ix = dx / d; p.iz = dz / d; } return d; };
    if (p.etat === TIENT) { const i = p.h.l.indexOf(p), suit = p.h.l[i + 1], gene = suit && (p.h.l.length > 2 || w.tour > 2 || o.dx > 0.3); if ((o.frappe -= dt) <= 0) { o.frappe = 1 / (2.6 + s * 3.2) * rnd(0.7, 1.4); if (gene || (!suit && p.secousse > 0.25)) this.action(w, p); } return; }
    const f = w.doigt; if (f && f.e < 4 && Math.abs(f.z - p.z) < K.RD + 0.9 && w.tp > K.DOIGT[0] + (1.15 - s) * 0.9) { const g = p.z >= f.z ? 1 : -1; vers(p.x, p.z + (Math.abs(f.z + g * 2.4) > Z ? -g : g) * 3); return; }
    const choix = () => w.poils.filter((h) => !h.casse).map((h) => ({ h, c: Math.hypot(h.x - p.x, h.z - p.z) + h.l.length * (1.5 + w.tour * 0.7) + rnd(0, 2.4) * (1.15 - s) })).sort((a, b) => a.c - b.c)[0]?.h;
    if (w.phase === AT || w.phase === TCHOUM) { if (w.tp < o.reflexe && w.phase === AT) return; if (!o.but || o.but.casse || (o.but.l.length > 1 && !o.vu)) { o.vu = true; o.but = choix(); } if (!o.but) return; const h = o.but, c = h.l.length ? h.l[h.l.length - 1] : h, d = vers(c.x, c.z, 0.5); if (d < K.PORTEE * (0.72 + rnd(0, 0.3) * (1.1 - s)) && (o.frappe -= dt) <= 0) { o.frappe = 0.2; this.action(w, p); } return; }
    if ((o.change -= dt) <= 0) { o.change = rnd(0.5, 1.6); o.but = choix(); o.dx = rnd(-1.8, 1.8); o.dz = rnd(-1.8, 1.8); } if (o.but) vers(borne(o.but.x + o.dx, -X, X), borne(o.but.z + o.dz, -Z, Z), 0.4);
  },
  // t : temps ; f : [phase, temps dans la phase, tour] ; h : poils [x, z, usure, arraché] ; j : [numéro, état, poil, place dans la grappe, secousse, vies] ; d : doigt [x, z, étape] ou 0 ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), f: [w.phase, r2(w.tp), w.tour], h: w.poils.map((h) => [r2(h.x), r2(h.z), r2(h.use), h.casse ? 1 : 0]), j: w.players.map((p) => [p.pid, p.etat, p.h ? w.poils.indexOf(p.h) : -1, p.h ? p.h.l.indexOf(p) : 0, r2(p.secousse), p.vies]), d: w.doigt ? [r2(w.doigt.x), r2(w.doigt.z), w.doigt.e] : 0, g: r2(w.fin) }; },
};

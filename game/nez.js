// Ça me monte au nez, chacun pour soi : des crottes de nez dans une narine. À chaque éternuement il faut tenir un poil, un seul par crotte, et il n'y en a jamais assez : on se bouscule pour déloger les autres.
import { NEZ as K, CALME, AT, TCHOUM, RIEN, LIBRE, GLISSE, DOIGT, TIENT, DEHORS, vies, poils, calme, avecDoigt, departs } from '../shared/nez.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, borne = (v, a, b) => Math.max(a, Math.min(b, v)), [X, Z] = K.L, ecart = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const nez = {
  time: K.LIMITE + K.FIN + 12, fixed: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, l = departs(n).sort(() => Math.random() - 0.5); Object.assign(w, { fin: -1, age: 0, tour: 1, phase: CALME, tp: 0, duree: calme(1), faux: 0, sortis: 0, poils: [], doigt: null });
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vz: 0, ang: 0, etat: LIBRE, reste: 0, h: null, elan: 0, repos: 0, abri: 0, vies: vies(n), rang: 0, plan: null })); this.pousse(w);
  },
  support: () => true, valeur: (w, p) => (p.alive ? 1e6 + p.vies : p.rang), la: (w) => w.players.filter((p) => p.alive), dedans: (w) => w.players.filter((p) => p.alive && p.etat !== DEHORS),
  // De nouveaux poils sortent, bien écartés les uns des autres. p : la crotte qui tient ce poil.
  pousse(w) { const n = poils(this.la(w).length); w.poils = []; for (let i = 0; i < n; i++) { let m = null, d = -1; for (let k = 0; k < 40; k++) { const c = [rnd(-X + 1, 4), rnd(-Z + 1.2, Z - 1.2)], e = Math.min(9, ...w.poils.map((h) => Math.hypot((h.x - c[0]) * 0.7, h.z - c[1]))); if (e > d) { d = e; m = c; } } w.poils.push({ x: m[0], z: m[1], p: null }); } },
  passe(w, phase, duree) { w.phase = phase; w.tp = 0; w.duree = duree; },
  // Le bouton : bousculer d'un élan ; accroché à un poil, écarter ceux qui s'approchent.
  action(w, p) {
    if (w.fin >= 0 || !p.alive || p.repos > 0) return;
    if (p.etat === TIENT) { p.repos = K.COUDE_REPOS; w.fx.push(['coude', r2(p.x), r2(p.z), p.pid]); for (const q of this.dedans(w)) if (q !== p && (q.etat === LIBRE || q.etat === GLISSE) && ecart(p, q) < K.COUDE) this.cogne(w, p, q, q.x - p.x, q.z - p.z); return; }
    if (p.etat !== LIBRE || w.phase === TCHOUM) return; if (Math.hypot(p.ix, p.iz) > 0.2) p.ang = Math.atan2(p.ix, p.iz); p.elan = K.ELAN[0]; p.repos = K.REPOS; w.fx.push(['elan', r2(p.x), r2(p.z), p.pid]);
  },
  // a envoie valser b, qui lâche son poil.
  cogne(w, a, b, dx, dz) { const d = Math.hypot(dx, dz) || 1, tenait = b.etat === TIENT; if (tenait) this.lache(b); Object.assign(b, { etat: GLISSE, reste: K.SONNE, elan: 0, vx: dx / d * K.CHOC, vz: dz / d * K.CHOC, plan: null }); w.fx.push([tenait ? 'deloge' : 'pousse', r2(b.x), r2(b.z), b.pid, a.pid]); },
  lache(p) { if (p.h) p.h.p = null; p.h = null; },
  prend(w, p, h) { h.p = p; Object.assign(p, { etat: TIENT, h, elan: 0, repos: Math.min(p.repos, 0.3), abri: K.ABRI, vx: 0, vz: 0, plan: null }); w.fx.push(['tient', r2(p.x), r2(p.z), p.pid]); },
  libere(w) { for (const p of w.players) if (p.etat === TIENT) { this.lache(p); Object.assign(p, { etat: LIBRE, vx: 0, vz: 0, plan: null }); } },
  ejecte(w, l) { // du plus proche de la sortie au plus loin ; la dernière crotte ne part jamais
    for (const p of l) { if (p.vies === 1 && this.la(w).length <= 1) { Object.assign(p, { etat: LIBRE, x: Math.min(p.x, X - 1) }); break; } p.vies--; p.etat = DEHORS; p.reste = 0; w.fx.push(['ejecte', r2(p.x), r2(p.z), p.pid, p.vies]); if (!p.vies) { p.rang = ++w.sortis; w.out(p); } }
    if (w.fin < 0 && this.la(w).length <= 1) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; } w.age += dt; w.tp += dt; const vent = w.phase === TCHOUM;
    if (w.phase === CALME) this.fouille(w, dt);
    for (const p of this.dedans(w)) this.bouge(w, p, dt, vent); this.ecarte(w);
    if (w.phase === AT || vent) for (const h of w.poils) if (!h.p) { const p = this.dedans(w).filter((q) => q.etat === LIBRE && ecart(q, h) < K.PRISE).sort((a, b) => ecart(a, h) - ecart(b, h))[0]; if (p) this.prend(w, p, h); }
    if (vent) { const l = this.dedans(w).filter((p) => p.etat !== TIENT && (p.x > K.SORTIE || w.tp >= w.duree)).sort((a, b) => b.x - a.x); if (l.length) { this.ejecte(w, l); if (w.fin >= 0) return; } }
    if (w.tp < w.duree) return;
    if (w.phase === CALME) { w.doigt = null; this.passe(w, AT, rnd(...K.AT)); w.fx.push(['at', 0, 0]); }
    else if (w.phase === AT) { if (w.tour > 1 && w.faux < 1 && Math.random() < 0.22) { w.faux++; this.libere(w); this.pousse(w); this.passe(w, RIEN, K.RIEN); w.fx.push(['rien', 0, 0]); } else { w.faux = 0; this.passe(w, TCHOUM, K.SOUFFLE); w.fx.push(['tchoum', 0, 0]); } }
    else if (w.phase === RIEN) { this.passe(w, AT, rnd(...K.AT)); w.fx.push(['at', 0, 0]); }
    else { this.libere(w); w.tour++; for (const p of this.la(w)) if (p.etat === DEHORS) Object.assign(p, { etat: LIBRE, x: X - 0.6, z: rnd(-3, 3), vx: -4, vz: 0, plan: null }); this.pousse(w); this.passe(w, CALME, calme(w.tour)); w.fx.push(['calme', 0, 0]); }
  },
  bouge(w, p, dt, vent) {
    p.repos = Math.max(0, p.repos - dt); p.abri = Math.max(0, p.abri - dt);
    if (p.etat === TIENT) { const k = Math.min(1, dt * 14); p.x += (p.h.x + K.PIED - p.x) * k; p.z += (p.h.z - p.z) * k; p.ang = -Math.PI / 2; return; }
    if (p.etat === DOIGT) { if (w.doigt && w.doigt.e < 5) { p.x += (w.doigt.x + 0.35 - p.x) * Math.min(1, dt * 20); p.z += (w.doigt.z - p.z) * Math.min(1, dt * 8); } p.x = borne(p.x, -X, X); if (!w.doigt || w.doigt.e > 4 || (w.doigt.e === 4 && p.x > X - 1)) { p.etat = GLISSE; p.reste = K.COLLE; } return; }
    if (p.etat === GLISSE && (p.reste -= dt) <= 0) p.etat = LIBRE; const libre = p.etat === LIBRE;
    if (libre && p.elan > 0 && !vent) { p.elan -= dt; p.vx = Math.sin(p.ang) * K.ELAN[1]; p.vz = Math.cos(p.ang) * K.ELAN[1]; }
    else { const k = Math.min(1, dt * (libre ? 12 : 4)), v = libre ? K.VITE * (vent ? 0.35 : 1) : 0; p.elan = 0; p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; if (libre && Math.hypot(p.ix, p.iz) > 0.2) p.ang = Math.atan2(p.ix, p.iz); }
    p.x += (p.vx + (vent ? Math.min(16, 3 + w.tp * 16) : 0)) * dt; p.z += p.vz * dt; p.x = vent ? Math.max(-X, p.x) : borne(p.x, -X, X); p.z = borne(p.z, -Z, Z);
  },
  // Les crottes ne se traversent pas ; un élan envoie l'autre valser. Celui qui tient un poil ne bouge que s'il est délogé.
  ecarte(w) {
    const l = this.dedans(w).filter((p) => p.etat !== DOIGT);
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j]; let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m <= 0) continue; dx /= d; dz /= d;
      const [pa, pb] = a.etat === TIENT ? [0, b.etat === TIENT ? 0 : 1] : b.etat === TIENT ? [1, 0] : [0.5, 0.5]; a.x = borne(a.x - dx * m * pa, -X, 9); a.z = borne(a.z - dz * m * pa, -Z, Z); b.x = borne(b.x + dx * m * pb, -X, 9); b.z = borne(b.z + dz * m * pb, -Z, Z);
      for (const [p, q, s] of [[a, b, 1], [b, a, -1]]) if (p.elan > 0 && p.etat === LIBRE && q.etat !== GLISSE && !(q.etat === TIENT && q.abri > 0)) { p.elan = 0; p.vx *= 0.15; p.vz *= 0.15; this.cogne(w, p, q, dx * s, dz * s); break; }
    }
  },
  // Le doigt : une ombre prévient, il entre par la sortie, fouille, puis ressort avec ceux qu'il a touchés.
  fouille(w) {
    const [a, b, c, d, e] = K.DOIGT, t = w.tp - a; if (!avecDoigt(w.tour) || t < 0) return; if (!w.doigt) { const l = this.dedans(w), q = l[Math.floor(Math.random() * l.length)] ?? { x: 0, z: 0 }; w.doigt = { z: borne(q.z + rnd(-0.8, 0.8), -4, 4), bout: borne(q.x - 1, -3.5, 3), x: 12, e: 0 }; w.fx.push(['menace', 0, r2(w.doigt.z)]); }
    const f = w.doigt, k = (v) => borne(v, 0, 1); f.e = t < b ? 1 : t < b + c ? 2 : t < b + c + d ? 3 : t < b + c + d + e ? 4 : 5; f.x = f.e === 1 ? 11 : f.e === 2 ? 11 + (f.bout - 11) * k((t - b) / c) : f.e === 3 ? f.bout + Math.sin((t - b - c) * 26) * 0.35 : f.e === 4 ? f.bout + (12 - f.bout) * k((t - b - c - d) / e) ** 2 : 12;
    if (f.e === 2 || f.e === 3) for (const p of this.dedans(w)) if ((p.etat === LIBRE || p.etat === GLISSE) && p.x > f.x - 0.8 && Math.abs(p.z - f.z) < K.RD + 0.35) { Object.assign(p, { etat: DOIGT, elan: 0, vx: 0, vz: 0, plan: null }); w.fx.push(['colle', r2(p.x), r2(p.z), p.pid]); }
  },
  bot(w, p, dt) {
    const s = Math.min(1.1, p.skill); p.ix = p.iz = 0; if (w.fin >= 0 || (p.etat !== LIBRE && p.etat !== TIENT)) return; const o = p.plan ??= { reflexe: rnd(0.12, 0.3) + (1.1 - s) * rnd(0.05, 0.6), but: null, choix: 0, dx: rnd(-1.2, 1.2), dz: rnd(-1.2, 1.2), coup: rnd(0.3, 1) + (1.1 - s) * rnd(0, 0.8) }; o.coup -= dt; o.choix -= dt;
    const vers = (x, z, arret = 0.25) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > arret) { p.ix = dx / d; p.iz = dz / d; } return d; }, fonce = (q) => { const e = (1.15 - s) * 0.6, a = Math.atan2(q.x - p.x, q.z - p.z) + rnd(-e, e); p.ix = Math.sin(a); p.iz = Math.cos(a); p.press = 1; o.coup = rnd(0.5, 1) + (1.1 - s) * rnd(0, 1); };
    if (p.etat === TIENT) { if (o.coup <= 0 && w.phase === AT && this.dedans(w).some((q) => q !== p && q.etat === LIBRE && ecart(p, q) < K.COUDE - 0.1)) { p.press = 1; o.coup = rnd(0.6, 1.4) + (1.1 - s); } return; }
    const f = w.doigt; if (f && f.e < 4 && Math.abs(f.z - p.z) < K.RD + 1 && w.tp > K.DOIGT[0] + (1.15 - s) * 0.7) { const g = p.z >= f.z ? 1 : -1; vers(p.x, p.z + (Math.abs(f.z + g * 2.6) > Z ? -g : g) * 3); return; }
    const attrape = w.phase === AT || w.phase === TCHOUM; if (attrape && w.phase === AT && w.tp < o.reflexe) return;
    // Il vise le poil le plus proche ; un poil déjà pris coûte plus cher, car il faut déloger quelqu'un.
    if (o.choix <= 0 || !w.poils.includes(o.but)) { o.choix = rnd(0.35, 0.8); o.but = w.poils.map((h) => ({ h, c: ecart(h, p) + (h.p ? 2.4 : 0) + rnd(0, 2.2) * (1.15 - s) })).sort((a, b) => a.c - b.c)[0]?.h; } const h = o.but; if (!h) return;
    if (attrape) { if (h.p) { const d = vers(h.p.x + (p.x > h.p.x ? 1 : -1) * 0.6, h.p.z); if (d < 2.3 && o.coup <= 0) fonce(h.p); } else vers(h.x, h.z, 0.1); return; }
    if (o.coup <= 0 && Math.random() < dt * 2) { const q = this.dedans(w).find((q) => q !== p && q.etat === LIBRE && ecart(p, q) < 2); if (q) return fonce(q); } vers(borne(h.x + o.dx, -X, X), borne(h.z + o.dz, -Z, Z), 0.4);
  },
  // t : temps ; f : [phase, temps dans la phase, tour] ; h : poils [x, z, tenu] ; j : [numéro, état, poil, repos du bouton de 1 à 0, vies] ; d : doigt [x, z, étape] ou 0 ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), f: [w.phase, r2(w.tp), w.tour], h: w.poils.map((h) => [r2(h.x), r2(h.z), h.p ? 1 : 0]), j: w.players.map((p) => [p.pid, p.etat, p.h ? w.poils.indexOf(p.h) : -1, r2(p.repos / (p.etat === TIENT ? K.COUDE_REPOS : K.REPOS)), p.vies]), d: w.doigt ? [r2(w.doigt.x), r2(w.doigt.z), w.doigt.e] : 0, g: r2(w.fin) }; },
};

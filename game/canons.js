// Quel boulet !, chacun pour soi : les plateaux tournent tout seuls, on ne fait que tirer au bon moment. Le canon arrête les boulets ; touché ailleurs, on perd une vie.
import { CANONS as K, places, tourne, ecart } from '../shared/canons.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, TAU = Math.PI * 2;
export const canons = {
  time: K.LIMITE + K.FIN + 2, fixed: true, fine: true, buffer: true, prelude: K.ARRIVEE,
  init(w) {
    const l = places(w.players.length).sort(() => Math.random() - 0.5); Object.assign(w, { fin: -1, age: 0, tombes: 0, boulets: [], num: 0 });
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, ang: Math.atan2(-l[i][0], -l[i][1]) + Math.PI + rnd(-0.6, 0.6), vies: K.VIES, score: K.VIES, charge: 0, pause: 0, sauf: 0, rang: 0, plan: null }));
  },
  support: () => true, valeur: (w, p) => (p.alive ? 1000 + p.vies : p.rang), la: (w) => w.players.filter((p) => p.alive),
  action(w, p) { if (w.fin >= 0 || p.charge > 0) return; this.tire(w, p); },
  tire(w, p) {
    let a = p.ang, m = K.AIDE; for (const q of this.la(w)) if (q !== p) { const c = Math.atan2(q.x - p.x, q.z - p.z), e = Math.abs(ecart(c, p.ang)); if (e < m) { m = e; a = c; } } // visée presque bonne : elle est ajustée
    const s = Math.sin(a), c = Math.cos(a); p.ang = a; p.charge = K.RECHARGE; p.pause = K.PAUSE; p.plan = null; w.boulets.push({ n: ++w.num, de: p.pid, x: p.x + s * K.BOUCHE, z: p.z + c * K.BOUCHE, s, c }); w.fx.push(['tir', r2(p.x), r2(p.z), p.pid, r2(a)]);
  },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    w.age += dt; const v = tourne(w.age);
    for (const p of this.la(w)) { p.charge = Math.max(0, p.charge - dt); p.sauf = Math.max(0, p.sauf - dt); if (p.pause > 0) p.pause -= dt; else p.ang = (p.ang + v * dt) % TAU; }
    const morts = []; for (let k = 0; k < 3; k++) this.vole(w, dt / 3, morts); // petits pas : un boulet ne traverse jamais rien
    if (morts.length) { w.tombes++; for (const p of morts) p.rang = w.tombes; }
    if (this.la(w).length <= 1 || w.age >= K.LIMITE) { w.fin = 0; w.boulets = []; w.fx.push(['fin', 0, 0]); }
  },
  vole(w, dt, morts) {
    const l = w.boulets; for (const b of l) { b.x += b.s * K.VITESSE * dt; b.z += b.c * K.VITESSE * dt; }
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (!a.fini && !b.fini && Math.hypot(a.x - b.x, a.z - b.z) < K.RB * 2.4) { a.fini = b.fini = true; w.fx.push(['choc', r2((a.x + b.x) / 2), r2((a.z + b.z) / 2)]); } }
    for (const b of l) {
      if (b.fini) continue; if ((b.x / K.MUR[0]) ** 2 + (b.z / K.MUR[1]) ** 2 > 1) { b.fini = true; w.fx.push(['mur', r2(b.x), r2(b.z)]); continue; }
      for (const p of this.la(w)) {
        if (p.pid === b.de || Math.hypot(b.x - p.x, b.z - p.z) > K.RT + K.RB) continue; b.fini = true;
        if (Math.abs(ecart(Math.atan2(b.x - p.x, b.z - p.z), p.ang)) < K.BOUCLIER) { w.fx.push(['pare', r2(b.x), r2(b.z), p.pid, b.de]); break; }
        if (p.sauf > 0) { w.fx.push(['sauf', r2(b.x), r2(b.z), p.pid, b.de]); break; }
        p.vies--; p.score = p.vies; p.sauf = K.INTOUCHE; w.fx.push(['touche', r2(b.x), r2(b.z), p.pid, b.de]); if (p.vies <= 0) { p.alive = false; morts.push(p); w.fx.push(['boum', r2(p.x), r2(p.z), p.pid, b.de]); } break;
      }
    }
    w.boulets = l.filter((b) => !b.fini);
  },
  // Chaque robot choisit une cible, se trompe un peu d'angle, et les meilleurs évitent de tirer dans un canon.
  bot(w, p, dt) {
    if (w.fin >= 0 || p.charge > 0) return; const s = Math.min(1.1, p.skill), v = tourne(w.age), o = p.plan ??= { attend: rnd(0.3, 3 - s * 1.3), flou: rnd(-1, 1) * (1.55 - s) * 0.5 };
    if ((o.attend -= dt) > 0) return;
    for (const q of this.la(w)) {
      if (q === p) continue; const a = Math.atan2(q.x - p.x, q.z - p.z), e = ecart(a + o.flou, p.ang); if (e < 0 || e > v * dt) continue;
      const d = (Math.hypot(q.x - p.x, q.z - p.z) - K.BOUCHE - K.RT) / K.VITESSE, face = q.ang + Math.max(0, d - Math.max(0, q.pause)) * v, bloque = Math.abs(ecart(a + Math.PI, face)) < K.BOUCLIER || q.sauf > d;
      if ((bloque && Math.random() < 0.25 + s * 0.6) || Math.random() < 0.3 - s * 0.15) continue; p.press++; return;
    }
  },
  // t : temps ; j : [numéro, angle, vies, recharge restante, arrêt restant, intouchable] ; b : boulets [numéro, tireur, x, z, angle] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), j: w.players.map((p) => [p.pid, Math.round(p.ang * 1000) / 1000, p.vies, r2(p.charge), r2(Math.max(0, p.pause)), r2(p.sauf)]), b: w.boulets.map((b) => [b.n, b.de, r2(b.x), r2(b.z), r2(Math.atan2(b.s, b.c))]), g: r2(w.fin) }; },
};

// La machine à pince, chacun pour soi : viser, descendre, attraper, puis ramener sa peluche dans sa goulotte. Un coup de pince fait lâcher les autres, et une bombe attrapée explose.
import { PELUCHES as K, OR, BOMBE, ARGENT, BRONZE, POINTS, VISE, DESCEND, SERRE, MONTE, SONNE, LACHE, GOULOTTES, garnir } from '../shared/peluches.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, ECART = 1.2;
const libre = (p) => p.etat === VISE || p.etat === MONTE;

export const peluches = {
  time: K.DUREE + K.FIN + 3, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, places = GOULOTTES.slice(0, Math.max(n, 2)).sort(() => Math.random() - 0.5);
    w.fin = -1; w.age = 0; w.suite = 1; w.attend = []; w.objets = []; w.but = garnir(n);
    w.players.forEach((p, i) => { const [gx, gz] = places[i], d = Math.hypot(gx, gz); Object.assign(p, { gx, gz, g: GOULOTTES.indexOf(places[i]), x: gx - gx / d * 2.6, z: gz - gz / d * 2.6, y: 0, vx: 0, vz: 0, ang: 0, etat: VISE, h: 1, depuis: 0, tient: null, glisse: false, repit: 0, meche: 0, veut: false, plan: null }); });
    while (w.objets.length < w.but.total) this.ajoute(w, 0);
    for (let k = 0; k < 40; k++) this.range(w);
  },
  support: () => true,
  // Choisit ce qui manque dans la fosse, et le pose loin des autres ; l'or tombe là où aucune goulotte n'est avantagée.
  ajoute(w, chute = 0.7) {
    const tous = [...w.objets, ...w.players.map((p) => p.tient).filter(Boolean)], nb = (k) => tous.filter((o) => o.k === k).length, or = w.but.or * (w.age > K.DUREE - K.JACKPOT ? 2 : 1);
    const k = nb(OR) < or ? OR : nb(BOMBE) < w.but.bombes ? BOMBE : nb(ARGENT) < w.but.total * 0.3 ? ARGENT : BRONZE; let m = null;
    for (let i = 0; i < 12; i++) {
      const x = rnd(-K.FOSSE[0], K.FOSSE[0]), z = rnd(-K.FOSSE[1], K.FOSSE[1]); let n = Math.min(2, ...w.objets.map((o) => Math.hypot(o.x - x, o.z - z)));
      const l = w.players.map((p) => Math.hypot(p.gx - x, p.gz - z)); if (Math.min(...l) < K.RG + 0.8) n -= 5; if (k === OR) n -= (Math.max(...l) - Math.min(...l)) * 0.12; if (!m || n > m.n) m = { n, x, z };
    }
    w.objets.push({ id: w.suite = w.suite % 999 + 1, k, x: m.x, z: m.z, chute });
  },
  action(w, p) { if (w.fin < 0) p.veut = true; },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    w.age += dt; for (const p of w.players) this.pince(w, p, dt); this.cogne(w);
    for (const o of w.objets) o.chute = Math.max(0, o.chute - dt); this.range(w);
    for (let i = w.attend.length - 1; i >= 0; i--) if ((w.attend[i] -= dt) <= 0) { w.attend.splice(i, 1); this.ajoute(w); }
    if (w.age >= K.DUREE) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  passe(p, etat) { p.etat = etat; p.depuis = 0; },
  pince(w, p, dt) {
    p.depuis += dt; p.repit = Math.max(0, p.repit - dt); const vise = p.etat === VISE, v = vise ? K.VITE * (p.tient ? K.LOURD[p.tient.k] : 1) : 0, k = Math.min(1, dt * (vise ? K.MOU : 8));
    p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt;
    for (const [a, b, m] of [['x', 'vx', K.FOSSE[0]], ['z', 'vz', K.FOSSE[1]]]) if (Math.abs(p[a]) > m) { p[a] = Math.sign(p[a]) * m; p[b] = 0; }
    if (vise) {
      p.h = Math.min(1, p.h + dt / K.MONTE); if (p.tient && p.tient.k !== BOMBE && Math.hypot(p.x - p.gx, p.z - p.gz) < K.RG * 0.8) this.depose(w, p);
      else if (p.veut && !p.tient && p.h >= 0.95) { this.passe(p, DESCEND); p.vx *= 0.3; p.vz *= 0.3; w.fx.push(['descend', r2(p.x), r2(p.z), p.pid]); }
    } else if (p.etat === DESCEND) { if ((p.h = Math.max(0, 1 - p.depuis / K.DESCEND)) <= 0) { this.passe(p, SERRE); this.attrape(w, p); } }
    else if (p.etat === SERRE) { if (p.depuis >= K.SERRE) this.passe(p, MONTE); }
    else if (p.etat === MONTE) { p.h = Math.min(1, p.depuis / K.MONTE); if (p.glisse && p.h > 0.45) { this.lache(w, p, 0.25); w.fx.push(['glisse', r2(p.x), r2(p.z), p.pid]); } if (p.h >= 1) this.passe(p, VISE); }
    else if (p.etat === SONNE) { p.h = Math.min(1, p.h + dt / K.MONTE); if (p.depuis >= K.SONNE) this.passe(p, VISE); }
    else if (p.etat === LACHE && p.depuis >= K.LACHE) this.passe(p, VISE);
    p.veut = false; if (p.tient?.k === BOMBE && (p.meche -= dt) <= 0) this.explose(w, p);
  },
  attrape(w, p) {
    const o = w.objets.filter((q) => !q.chute).map((q) => ({ q, e: Math.hypot(q.x - p.x, q.z - p.z) - K.PRISE[q.k] })).sort((a, b) => a.e - b.e)[0]; p.glisse = false;
    if (!o || o.e > K.PRESQUE) { w.fx.push(['rate', r2(p.x), r2(p.z), p.pid]); return; }
    p.tient = o.q; w.objets.splice(w.objets.indexOf(o.q), 1); p.glisse = o.e > 0 && o.q.k !== BOMBE; p.meche = K.MECHE; w.fx.push(['prend', r2(p.x), r2(p.z), p.pid, o.q.k]);
  },
  depose(w, p) { const { k } = p.tient; p.tient = null; p.score += POINTS[k]; p.vx *= 0.2; p.vz *= 0.2; this.passe(p, LACHE); w.attend.push(k === OR ? 1.6 : 0.8); w.fx.push(['gagne', p.gx, p.gz, p.pid, k]); },
  lache(w, p, loin) { const o = p.tient; if (!o) return; const a = rnd(Math.PI * 2); p.tient = null; p.glisse = false; w.objets.push(Object.assign(o, { x: p.x + Math.sin(a) * loin, z: p.z + Math.cos(a) * loin, chute: 0.45 })); },
  explose(w, p) {
    p.tient = null; p.glisse = false; w.attend.push(3); w.fx.push(['boum', r2(p.x), r2(p.z), p.pid]);
    for (const q of w.players) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (q !== p && (d > K.SOUFFLE || q.etat === LACHE)) continue; if (q !== p) { q.vx += (q.x - p.x) / (d || 1) * 7; q.vz += (q.z - p.z) / (d || 1) * 7; if (q.tient) { if (q.tient.k !== BOMBE) { this.lache(w, q, 0.7); q.repit = K.REPIT; w.fx.push(['perd', r2(q.x), r2(q.z), q.pid, p.pid]); } continue; } } this.passe(q, SONNE); }
  },
  // Deux pinces qui se touchent rebondissent ; celle qui fonce fait lâcher l'autre.
  cogne(w) {
    const l = w.players; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = K.RP * 2 - d; if (m <= 0 || Math.abs(a.h - b.h) > K.HAUT) continue;
      const nx = dx / d, nz = dz / d, va = a.vx * nx + a.vz * nz, vb = -(b.vx * nx + b.vz * nz), v = va + vb; for (const [p, s] of [[a, -1], [b, 1]]) { p.x = clamp(p.x + nx * m / 2 * s, -K.FOSSE[0], K.FOSSE[0]); p.z = clamp(p.z + nz * m / 2 * s, -K.FOSSE[1], K.FOSSE[1]); }
      if (v <= 0) continue; const f = v * 0.95; a.vx -= nx * f; a.vz -= nz * f; b.vx += nx * f; b.vz += nz * f; if (v < K.CHOC) continue;
      w.fx.push(['choc', r2((a.x + b.x) / 2), r2((a.z + b.z) / 2), a.pid, b.pid]); const [fort, cible] = va > vb ? [a, b] : [b, a];
      if (libre(cible) && cible.tient && cible.tient.k !== BOMBE && !cible.repit && !fort.repit) { this.lache(w, cible, 0.5); cible.repit = fort.repit = K.REPIT; w.fx.push(['perd', r2(cible.x), r2(cible.z), cible.pid, fort.pid]); }
    }
  },
  // Les objets se poussent doucement et restent hors des goulottes.
  range(w) {
    const l = w.objets; for (let i = 0; i < l.length; i++) { const a = l[i]; for (let j = i + 1; j < l.length; j++) { const b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = (ECART - d) * 0.25; if (m > 0.002) { a.x -= dx / d * m; a.z -= dz / d * m; b.x += dx / d * m; b.z += dz / d * m; } }
      for (const p of w.players) { const dx = a.x - p.gx, dz = a.z - p.gz, d = Math.hypot(dx, dz), m = K.RG + 0.65; if (d < m) { const c = -Math.sign(p.gx) * 0.3 || 0, e = -Math.sign(p.gz) * 0.3 || 0; a.x += ((dx / (d || 1)) + c) * (m - d) * 0.5; a.z += ((dz / (d || 1)) + e) * (m - d) * 0.5; } }
      a.x = clamp(a.x, -K.FOSSE[0], K.FOSSE[0]); a.z = clamp(a.z, -K.FOSSE[1], K.FOSSE[1]); }
  },
  bot(w, p, dt) {
    p.ix = p.iz = 0; if (w.fin >= 0 || p.etat !== VISE) return; const s = Math.min(1, p.skill), o = p.plan ??= { attend: rnd(0.1, 1.1 - s * 0.8), ex: rnd(-1, 1) * (1.05 - s * 0.75), ez: rnd(-1, 1) * (1.05 - s * 0.75), cible: null, farce: w.players.length > 2 && Math.random() < 0.09, chasse: Math.random() < 0.25 + s * 0.2, temps: 0 };
    const va = (x, z, frein = 1.5) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 0.01, m = Math.min(1, d * frein) * (0.72 + 0.28 * s); p.ix = dx / d * m; p.iz = dz / d * m; return d; }; o.temps += dt;
    const charges = w.players.filter((q) => q !== p && q.tient && q.tient.k !== BOMBE), proche = charges.map((q) => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) })).sort((a, b) => a.d - b.d)[0];
    if (p.tient?.k === BOMBE) { if (proche) va(proche.q.x, proche.q.z, 4); return; } // la bombe est un cadeau pour le voisin
    if (p.tient) { va(p.gx, p.gz, 4); for (const q of w.players) if (q !== p && !q.tient) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 1; if (d < 2.4) { p.ix = clamp(p.ix + dx / d * 0.45 * s, -1, 1); p.iz = clamp(p.iz + dz / d * 0.45 * s, -1, 1); } } o.ok = true; return; }
    if (o.ok) { p.plan = null; return; }
    if (o.chasse && !p.repit && proche && proche.d < 3.6 && o.temps < 2) { va(proche.q.x + proche.q.vx * 0.2, proche.q.z + proche.q.vz * 0.2, 5); return; }
    if (!o.cible || !w.objets.includes(o.cible)) { let m = null; for (const q of w.objets) { if (q.k === BOMBE && !o.farce) continue; const t = 1.7 + (Math.hypot(q.x - p.x, q.z - p.z) + Math.hypot(q.x - p.gx, q.z - p.gz)) / 5.5; let n = (q.k === BOMBE ? 3 : POINTS[q.k]) / t * rnd(0.5 + s * 0.3, 1.2); if (w.players.some((r) => r !== p && Math.hypot(r.x - q.x, r.z - q.z) < 1.4)) n *= 0.4; if (!m || n > m.n) m = { n, q }; } o.cible = m?.q; if (!m) return; }
    const d = va(o.cible.x + o.ex * 0.8, o.cible.z + o.ez * 0.8, 1.8); if (d < 0.2 && (o.attend -= dt) <= 0) { p.press = 1; p.plan = null; } else if (o.temps > 5) p.plan = null;
  },
  // t : temps de jeu ; o : objets [numéro, sorte, x, z] ; j : [joueur, état, hauteur, objet tenu, sorte, goulotte, mèche] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), o: w.objets.map((o) => [o.id, o.k, r2(o.x), r2(o.z)]), j: w.players.map((p) => [p.pid, p.etat, r2(p.h), p.tient?.id ?? 0, p.tient?.k ?? 0, p.g, p.tient?.k === BOMBE ? r2(p.meche) : 0]), g: r2(w.fin) }; },
};

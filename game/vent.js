// Vent de face : une bande de potes bronze sur le dos. On crache en l'air, et le vent emporte tout.
// Chaque zone du corps rapporte des points : au bout du temps, le meilleur score gagne.
import { VENT as K, T_VOL, ZONES, H_BOUCHE, zone, surCorps, duCorps, bouche, serviettes } from '../shared/vent.js';
import { clamp, rnd, pick, wobble } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, TAU = Math.PI * 2;
const ecart = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

// Le vent est tiré d'avance, morceau par morceau : il change franchement de sens, et des rafales passent.
function souffler(w) {
  while (w.vents.length < 3 || w.vents.at(-2).t < w.t + 6) {
    const a = w.vents.at(-1), t = a.t + a.d, k = Math.min(1, t / K.DUREE), rafale = t > 9 && !a.r && Math.random() < 0.25 + 0.15 * k, angle = a.a + pick([-1, 1]) * rnd(0.9, Math.PI), v = rafale ? rnd(44, 60) : rnd(8, 24 + 18 * k);
    w.vents.push({ t, d: rafale ? rnd(2.4, 3.2) : rnd(4.5, 7.5) - 1.5 * k, a: angle, x: Math.sin(angle) * v, z: Math.cos(angle) * v, r: rafale ? 1 : 0 });
  }
}
const rang = (w, t) => { let i = 0; while (i + 1 < w.vents.length && w.vents[i + 1].t <= t) i++; return i; };
export function ventA(w, t) { // vent à l'heure t, en km/h
  const i = rang(w, t), b = w.vents[i], a = w.vents[i - 1] ?? b, k = clamp((t - b.t) / K.FONDU, 0, 1); return [a.x + (b.x - a.x) * k, a.z + (b.z - a.z) * k];
}
// Décalage dû au vent pour un crachat lancé à l'heure t.
export function derive(w, t) {
  let x = 0, z = 0; const n = 17, h = T_VOL / n;
  for (let i = 0; i < n; i++) { const [a, b] = ventA(w, t + (i + 0.5) * h), reste = T_VOL - (i + 0.5) * h; x += a * K.SOUFFLE * h * reste; z += b * K.SOUFFLE * h * reste; } return [x, z];
}

export const vent = {
  time: K.DUREE + 12, fixed: true, scored: true, fine: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, lieux = serviettes(n), ordre = lieux.map((_, i) => i).sort(() => Math.random() - 0.5), a = rnd(TAU);
    w.vents = [{ t: 0, d: rnd(5, 7), a, x: Math.sin(a) * 14, z: Math.cos(a) * 14, r: 0 }]; w.gouttes = []; w.oid = 0; w.fini = 0; w.gagnants = []; souffler(w);
    w.players.forEach((p, i) => { const [x, z] = lieux[ordre[i]]; Object.assign(p, { x, z, charge: -1, monte: 1, recharge: 0, veut: false, elan: 0, plan: null, attend: rnd(0.4, 1.6) }); });
    for (const p of w.players) { const v = w.players.filter((q) => q !== p).sort((q, r) => Math.hypot(q.x - p.x, q.z - p.z) - Math.hypot(r.x - p.x, r.z - p.z))[0]; p.vise = v ? Math.atan2(v.x - p.x, v.z - p.z) : 0; }
  },
  support: () => true,
  action(w, p) { p.veut = true; },
  tick(w, dt) {
    souffler(w); const joue = !w.fini && w.t < K.DUREE;
    for (const p of w.players) this.joueur(w, p, dt, joue);
    const [vx, vz] = ventA(w, w.t);
    for (const g of w.gouttes) {
      g.vx += vx * K.SOUFFLE * dt; g.vz += vz * K.SOUFFLE * dt; g.vy -= K.GRAVITE * dt; g.x += g.vx * dt; g.y += g.vy * dt; g.z += g.vz * dt;
      if (g.vy < 0) this.tombe(w, g);
    }
    w.gouttes = w.gouttes.filter((g) => !g.fini);
    if (!w.fini && !joue && !w.gouttes.length) { w.fini = w.t; const m = Math.max(...w.players.map((p) => p.score)); w.gagnants = m > 0 ? w.players.filter((p) => p.score === m).map((p) => p.pid) : []; w.fx.push(['fini', 0, 0]); }
    if (w.fini && w.t - w.fini >= K.FIN) w.over = true;
  },
  joueur(w, p, dt, joue) {
    p.recharge = Math.max(0, p.recharge - dt); if (!joue) { p.charge = -1; p.veut = false; return; }
    // La visée tourne vers la direction tenue : doucement au début, pour viser fin par petites touches.
    if (Math.hypot(p.ix, p.iz) > 0.3) { const d = ecart(Math.atan2(p.ix, p.iz), p.vise); p.elan = Math.min(1, p.elan + dt / 0.4); const pas = (0.7 + 3.1 * p.elan ** 2) * dt; p.vise += Math.abs(d) <= pas ? d : Math.sign(d) * pas; } else p.elan = 0;
    if (p.veut && p.recharge <= 0) { p.veut = false; p.charge = 0; p.monte = 1; }
    if (p.veut && !p.held) p.veut = false;
    if (p.charge < 0) return;
    if (!p.held) { if (p.charge >= K.MINI) this.crache(w, p, p.charge); p.charge = -1; return; }
    p.charge += p.monte * dt / K.CHARGE; if (p.charge >= 1) { p.charge = 1; p.monte = -1; } else if (p.charge <= K.MINI && p.monte < 0) p.monte = 1;
  },
  crache(w, p, k) {
    const [x, z] = bouche(p.x, p.z), v = k * K.PORTEE / T_VOL; p.recharge = K.RECHARGE;
    w.gouttes.push({ id: ++w.oid, p, x, y: H_BOUCHE, z, vx: Math.sin(p.vise) * v, vy: K.VOL, vz: Math.cos(p.vise) * v }); w.fx.push(['crache', x, z, p.pid, w.oid]);
  },
  tombe(w, g) {
    for (const q of w.players) {
      const [x, s] = surCorps(q.x, q.z, g.x, g.z), n = zone(x, s); if (n < 0 || g.y > ZONES[n].haut * K.G) continue;
      g.fini = true; if (w.fini) return; const soi = q === g.p, p = g.p; let points = soi ? K.SOI : ZONES[n].points; if (soi && p.score <= 0) points = 0;
      p.score += points;
      w.fx.push([soi ? 'soi' : 'touche', r2(g.x), r2(g.z), p.pid, q.pid, n, points]);
      return;
    }
    if (g.y <= 0.08) { g.fini = true; w.fx.push(['sable', r2(g.x), r2(g.z), g.p.pid]); }
  },
  bot(w, p, dt) {
    p.ix = p.iz = 0; if (w.fini || w.t >= K.DUREE) { p.held = false; return; }
    if (!p.plan) { p.held = false; if ((p.attend -= dt) > 0) return; p.plan = this.idee(w, p); if (!p.plan) { p.attend = 0.6; return; } }
    const o = p.plan, d = ecart(o.vise, p.vise);
    if (Math.abs(d) > 0.03) { p.ix = Math.sin(o.vise); p.iz = Math.cos(o.vise); }
    if (Math.abs(d) < 0.5 && !p.held && p.charge < 0) { p.held = true; p.press = 1; o.tient = 0; }
    if (p.held && ((p.charge >= o.force && Math.abs(d) < 0.05) || (o.tient += dt) > 4)) { p.held = false; p.plan = null; p.attend = rnd(1.1, 2.8) + (1 - p.skill) * 1.6; }
  },
  // Un bot choisit une cible, estime le vent plus ou moins bien, et se trompe d'autant plus qu'il est mauvais.
  idee(w, p) {
    const nul = 1 - p.skill, [ox, oz] = bouche(p.x, p.z), [vx, vz] = ventA(w, w.t), m = K.SOUFFLE * T_VOL ** 2 / 2, f = 1 + wobble(0.35 + nul * 0.75);
    const [ex, ez] = Math.random() < p.skill * 0.9 ? derive(w, w.t + 0.9) : [vx * m, vz * m]; // les bons anticipent le prochain vent
    const l = w.players.filter((q) => q !== p).map((q) => ({ q, d: Math.hypot(q.x - p.x, q.z - p.z) + rnd(3) })).sort((a, b) => a.d - b.d);
    for (const { q } of l) {
      const r = Math.random(), s = r < 0.05 + p.skill * 0.1 ? 1.45 : r < 0.36 + p.skill * 0.16 ? 0.55 : 0.85, [cx, cz] = duCorps(q.x, q.z, 0, s), e = 0.72 + nul * 1.05, dx = cx - ox - ex * f + wobble(e), dz = cz - oz - ez * f + wobble(e), force = Math.hypot(dx, dz) / K.PORTEE;
      if (force > 0.98) continue; return { vise: Math.atan2(dx, dz), force: Math.max(0.08, force), tient: 0 };
    }
    return null;
  },
  // t : heure ; v : vent (km/h) ; n : vent suivant, c : dans combien de secondes, r : c'est une rafale ; j : [joueur, visée, charge ou -1, recharge de 1 à 0] ;
  // b : crachats en l'air [numéro, joueur, x, y, z, vx, vy, vz] ; f : heure de la fin ou 0 ; g : ceux qui ont le meilleur score, à la fin.
  extra(w) {
    const i = rang(w, w.t), s = w.vents[i + 1], v = ventA(w, w.t);
    return { t: +w.t.toFixed(3), v: v.map(r2), n: [r2(s.x), r2(s.z)], c: r2(s.t - w.t), r: s.r, j: w.players.map((p) => [p.pid, +p.vise.toFixed(3), p.charge < 0 ? -1 : r2(p.charge), r2(p.recharge / K.RECHARGE)]), b: w.gouttes.map((g) => [g.id, g.p.pid, r2(g.x), r2(g.y), r2(g.z), r2(g.vx), r2(g.vy), r2(g.vz)]), f: r2(w.fini), g: w.gagnants };
  },
};

// L'ascenseur en panne, un contre tous : le grutier coupe des câbles et lâche des poids ; l'équipe court pour garder la cabine droite. Un seul survivant à la fin des 45 secondes, et l'équipe gagne.
import { PANNE as K, COINS, ENTIER, VISE, COUPE, PENTE_MAX, cadence } from '../shared/panne.js';
import { rnd, alone, clamp } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, r3 = (v) => Math.round(v * 1000) / 1000, [X, Z] = K.CABINE, borne = (v, m) => clamp(v, -m, m);
const entre = (l, w) => (l[0] + (l[1] - l[0]) * Math.min(1, w.age / K.DUREE)) * cadence(w.players.length);
const vivants = (w) => w.foes.filter((p) => p.alive);
export const panne = {
  time: K.DUREE + K.FIN + 2, versus: true, fixed: true, prelude: K.ARRIVEE, won: (w) => !w.foes.some((p) => p.alive),
  init(w) {
    alone(w); Object.assign(w, { fin: -1, age: 0, a: 0, b: 0, va: 0, vb: 0, no: 0, poids: [], cables: COINS.map(() => ({ etat: ENTIER, t: 0 })), coupe: 2.5, lache: 1.2 });
    Object.assign(w.solo, { x: 0, z: 0, ang: 0, vx: 0, vz: 0, plan: null });
    w.foes.forEach((p, i) => Object.assign(p, { x: (i - (w.foes.length - 1) / 2) * Math.min(1.9, 8 / w.foes.length), z: i % 2 ? 0.7 : -0.5, ang: 0, vx: 0, vz: 0, aplati: 0, plonge: 0, souffle: 0, plan: null }));
  },
  support: () => true,
  // Le grutier lâche un poids ; l'équipe plonge pour esquiver.
  action(w, p) {
    if (w.fin >= 0) return;
    if (p === w.solo) { if (w.lache > 0) return; w.lache = entre(K.LACHE, w); w.poids.push({ n: w.no, genre: w.no++ % 3, x: r2(p.x), z: r2(p.z), t: K.CHUTE, reste: 0, vx: 0, vz: 0 }); w.fx.push(['lache', r2(p.x), r2(p.z)]); return; }
    if (p.aplati > 0 || p.souffle > 0) return; const m = Math.hypot(p.ix, p.iz), dx = m > 0.2 ? p.ix / m : Math.sin(p.ang), dz = m > 0.2 ? p.iz / m : Math.cos(p.ang);
    p.plonge = K.PLONGE[1]; p.souffle = K.PLONGE[2]; p.vx = dx * K.PLONGE[0]; p.vz = dz * K.PLONGE[0]; p.ang = Math.atan2(dx, dz); w.fx.push(['plonge', r2(p.x), r2(p.z)]);
  },
  proche(w, p) { let m = 99, k = -1; w.cables.forEach((c, i) => { if (c.etat !== ENTIER) return; const d = Math.hypot(COINS[i][0] * X - p.x, COINS[i][1] * Z - p.z); if (d < m) { m = d; k = i; } }); return k; },
  coup(w, p) { // les ciseaux visent toujours le câble entier le plus proche du chariot
    if (w.fin >= 0 || p !== w.solo || w.coupe > 0) return; const k = this.proche(w, p); if (k < 0) return;
    w.coupe = entre(K.COUPE, w); Object.assign(w.cables[k], { etat: VISE, t: K.CISEAUX }); w.fx.push(['vise', COINS[k][0] * X, COINS[k][1] * Z, k]);
  },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; if (!this.won(w)) { w.a *= 1 - Math.min(1, dt * 4); w.b *= 1 - Math.min(1, dt * 4); } return; }
    w.age += dt; w.coupe = Math.max(0, w.coupe - dt); w.lache = Math.max(0, w.lache - dt);
    w.cables.forEach((c, k) => { if (c.etat === ENTIER || (c.t -= dt) > 0) return; const x = COINS[k][0] * X, z = COINS[k][1] * Z; if (c.etat === VISE) { c.etat = COUPE; c.t = K.REPARE; w.va += COINS[k][0] * 0.3; w.vb += COINS[k][1] * 0.22; w.fx.push(['coupe', x, z, k]); } else { c.etat = ENTIER; w.fx.push(['repare', x, z, k]); } });
    this.balance(w, dt); this.grue(w.solo, dt); for (const p of w.foes) if (p.alive) this.marche(w, p, dt); this.ecarte(w); this.chutes(w, dt);
    for (const p of w.foes) if (p.alive && (Math.abs(p.x) > X + 0.1 || Math.abs(p.z) > Z + 0.1)) { w.out(p); w.fx.push(['tombe', r2(p.x), r2(p.z), p.pid]); }
    if (w.age >= K.DUREE || !vivants(w).length) { w.poids = []; w.fin = 0; w.fx.push(['fin', 0, 0, this.won(w) ? 1 : 0]); }
  },
  // La cabine penche vers les câbles coupés, vers l'équipe et vers les poids.
  penche(w) {
    let a = 0, b = 0; w.cables.forEach((c, k) => { if (c.etat === COUPE) { a += COINS[k][0] * K.CABLE[0]; b += COINS[k][1] * K.CABLE[1]; } });
    const l = vivants(w), n = (l.length + w.foes.length) / 2; for (const p of l) { a += p.x / X / n * K.CHARGE[0]; b += p.z / Z / n * K.CHARGE[1]; }
    for (const q of w.poids) if (q.t <= 0) { a += q.x / X * K.POIDS[0]; b += q.z / Z * K.POIDS[1]; } return [a, b];
  },
  balance(w, dt) {
    const [a, b] = this.penche(w); w.va += ((a - w.a) * 9 - w.va * 3.4) * dt; w.vb += ((b - w.b) * 9 - w.vb * 3.4) * dt; w.a += w.va * dt; w.b += w.vb * dt;
    if (Math.abs(w.a) > PENTE_MAX) { w.a = borne(w.a, PENTE_MAX); w.va = 0; } if (Math.abs(w.b) > PENTE_MAX) { w.b = borne(w.b, PENTE_MAX); w.vb = 0; }
  },
  pente: (v) => Math.sign(v) * Math.max(0, Math.abs(Math.tan(v)) - K.ACCROCHE) * K.GLISSE,
  grue(p, dt) { const k = Math.min(1, dt * 7); p.vx += (p.ix * K.CHARIOT - p.vx) * k; p.vz += (p.iz * K.CHARIOT - p.vz) * k; p.x = borne(p.x + p.vx * dt, K.GRUE[0]); p.z = borne(p.z + p.vz * dt, K.GRUE[1]); },
  marche(w, p, dt) {
    p.aplati = Math.max(0, p.aplati - dt); p.plonge = Math.max(0, p.plonge - dt); p.souffle = Math.max(0, p.souffle - dt); const libre = p.aplati <= 0 && p.plonge <= 0, v = libre ? K.JOUEUR : 0, k = Math.min(1, dt * (p.plonge > 0 ? 1.5 : p.aplati > 0 ? 3.5 : 9));
    p.vx += (p.ix * v + this.pente(w.a) - p.vx) * k; p.vz += (p.iz * v + this.pente(w.b) - p.vz) * k; if (libre && Math.hypot(p.ix, p.iz) > 0.2) { const d = Math.atan2(p.ix, p.iz) - p.ang; p.ang += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 13); }
    p.x += p.vx * dt; p.z += p.vz * dt;
  },
  // On ne se traverse pas, mais on ne pousse personne : chacun s'écarte tout doucement.
  ecarte(w) { const l = vivants(w); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = (0.85 - d) * 0.08; if (m <= 0) continue; for (const [p, s] of [[a, -1], [b, 1]]) { const x = p.x + dx / d * m * s, z = p.z + dz / d * m * s; if (Math.abs(x) < X - 0.2) p.x = x; if (Math.abs(z) < Z - 0.2) p.z = z; } } },
  chutes(w, dt) {
    for (const q of w.poids) {
      if (q.t > 0) { if ((q.t -= dt) > 0) continue; q.t = 0; q.reste = K.RESTE; w.va += q.x / X * 0.5; w.vb += q.z / Z * 0.4; let n = 0;
        for (const p of vivants(w)) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 0.01; if (d > K.SOUFFLE || p.plonge > 0) continue; const f = d < K.ECRASE ? 4 : 5.5 * (1 - d / K.SOUFFLE) + 1.5; p.vx += dx / d * f; p.vz += dz / d * f; if (d < K.ECRASE) { p.aplati = K.APLATI; n++; w.fx.push(['aplati', r2(p.x), r2(p.z), p.pid]); } }
        w.fx.push(['boum', q.x, q.z, q.genre, n]); continue; }
      q.reste -= dt; const k = Math.min(1, dt * 4); q.vx += (this.pente(w.a) * 1.1 - q.vx) * k; q.vz += (this.pente(w.b) * 1.1 - q.vz) * k; q.x += q.vx * dt; q.z += q.vz * dt;
      for (const p of vivants(w)) { const dx = p.x - q.x, dz = p.z - q.z, d = Math.hypot(dx, dz) || 0.01; if (d < 1.05) { p.x += dx / d * (1.05 - d) * 0.5; p.z += dz / d * (1.05 - d) * 0.5; } }
      if (Math.abs(q.x) > X + 0.2 || Math.abs(q.z) > Z + 0.2) { q.reste = 0; w.fx.push(['glisse', r2(q.x), r2(q.z), q.genre]); } else if (q.reste <= 0) w.fx.push(['pouf', r2(q.x), r2(q.z)]);
    }
    w.poids = w.poids.filter((q) => q.t > 0 || q.reste > 0);
  },
  bot(w, p, dt) {
    p.ix = p.iz = 0; if (w.fin >= 0) return; const s = Math.min(1.15, p.skill), o = p.plan ??= { dans: rnd(0.2), x: 0, z: 0, place: rnd(-1, 1), fond: rnd(-1, 1), vu: {} };
    const vers = (x, z, m = 0.25) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > m) { p.ix = dx / d; p.iz = dz / d; } return d; }, l = vivants(w); if (!l.length) return;
    if (p === w.solo) {
      if ((o.dans -= dt) <= 0) { // une cible : quelqu'un, avec un peu d'avance sur sa course ; ou un coin, pour couper du côté où ça penche déjà
        o.dans = rnd(0.4, 0.8) + (1.15 - s) * 0.8; const q = l[Math.floor(Math.random() * l.length)], f = K.CHUTE * rnd(0.1, 0.5 + s * 0.35), g = (1.3 - s) * 1.6; o.x = borne(q.x + q.vx * f + rnd(-g, g), K.GRUE[0]); o.z = borne(q.z + q.vz * f + rnd(-g, g), K.GRUE[1]);
        o.coin = w.coupe < 0.9 && Math.random() < 0.55 + s * 0.35; if (o.coin) { const sx = Math.abs(w.a) > 0.04 && Math.random() < 0.4 + s * 0.45 ? Math.sign(w.a) : Math.random() < 0.5 ? -1 : 1, sz = Math.abs(w.b) > 0.04 && Math.random() < 0.7 ? Math.sign(w.b) : Math.random() < 0.5 ? -1 : 1; o.x = sx * K.GRUE[0] * 0.8; o.z = sz * K.GRUE[1] * 0.8; }
      }
      const d = vers(o.x, o.z); if (o.coin) { if (d < 1 && w.coupe <= 0) { p.frappe = 1; o.coin = false; } } else if (d < 0.6 && w.lache <= 0 && Math.random() < dt * (3 + s * 5)) p.press = 1; return;
    }
    if (p.aplati > 0) return; const danger = w.poids.find((q) => q.t > 0 && q.t < 0.85 && Math.hypot(q.x - p.x, q.z - p.z) < 1.5);
    if (danger) { o.vu[danger.n] ??= Math.random() < 0.45 + s * 0.45 ? rnd(0.05, 0.4) : 9; if ((o.vu[danger.n] -= dt) <= 0) { let dx = p.x - danger.x, dz = p.z - danger.z; if (Math.abs(p.x + dx * 2) > X - 0.5) dx = -Math.sign(p.x) * 0.9; if (Math.abs(p.z + dz * 2) > Z - 0.5) dz = -Math.sign(p.z) * 0.9; const m = Math.hypot(dx, dz) || 1; p.ix = dx / m; p.iz = dz / m; if (danger.t < 0.35 && p.souffle <= 0 && Math.random() < s * dt * 9) p.press = 1; return; } }
    if ((o.dans -= dt) <= 0) { // où se mettre pour redresser : à l'opposé de ce qui penche sans l'équipe
      o.dans = rnd(0.12, 0.3) + (1.15 - s) * 0.35; let a = 0, b = 0; w.cables.forEach((c, k) => { const v = c.etat === COUPE ? 1 : c.etat === VISE && s > 0.8 ? 0.6 : 0; a += COINS[k][0] * K.CABLE[0] * v; b += COINS[k][1] * K.CABLE[1] * v; }); for (const q of w.poids) if (q.t <= 0) { a += q.x / X * K.POIDS[0]; b += q.z / Z * K.POIDS[1]; }
      const g = 0.35 + (1.15 - s) * 0.6; o.x = borne(-a / K.CHARGE[0] * X * 0.95 + o.place * (Math.abs(a) > 0.08 ? 0.7 : 2.4) + rnd(-g, g), X - 0.75); o.z = borne(-b / K.CHARGE[1] * Z * 0.95 + o.fond * (Math.abs(b) > 0.07 ? 0.5 : 1.3) + rnd(-g, g), Z - 0.65); if (Math.random() < 0.06) o.place = rnd(-1, 1);
    }
    vers(o.x, o.z); const fuit = this.pente(w.a) * Math.sign(p.x) > 3.4 && Math.abs(p.x) > X - 1.9 || this.pente(w.b) * Math.sign(p.z) > 3.2 && Math.abs(p.z) > Z - 1.2; if (fuit && p.souffle <= 0 && Math.random() < dt * (1 + s * 5)) { p.ix = Math.abs(w.a) > Math.abs(w.b) * 0.6 ? -Math.sign(w.a) : 0; p.iz = Math.abs(w.b) > Math.abs(w.a) * 0.6 ? -Math.sign(w.b) : 0; p.press = 1; }
  },
  // t : temps ; s : numéro du grutier ; i : pente vers la droite et vers la caméra ; k : câbles [état, reste] ; r : recharge des ciseaux et du poids, 0 à 1 ; v : câble visé ; w : poids [numéro, genre, x, z, chute] ; j : équipe [numéro, vivant, à plat, plonge] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), s: w.solo.pid, i: [r3(w.a), r3(w.b)], k: w.cables.map((c) => [c.etat, r2(c.t)]), r: [r2(1 - w.coupe / entre(K.COUPE, w)), r2(1 - w.lache / entre(K.LACHE, w))], v: this.proche(w, w.solo), w: w.poids.map((q) => [q.n, q.genre, r2(q.x), r2(q.z), r2(Math.max(0, q.t))]), j: w.foes.map((p) => [p.pid, p.alive ? 1 : 0, p.aplati > 0 ? 1 : 0, p.plonge > 0 ? 1 : 0]), g: r2(w.fin) }; },
};

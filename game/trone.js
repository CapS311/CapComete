// Game of Trône, chacun pour soi : une seule toilette, à roulettes. Assis, on remplit sa jauge et on avance à coups de prouts ; debout, on lance sa ventouse pour éjecter le roi.
import { TRONE as K, LIBRE, ASSIS, SONNE, besoin, departs } from '../shared/trone.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100;
// Garde un disque dans la salle, hors des piliers. Renvoie la vitesse du choc (0 si rien), et fait rebondir.
function cogne(o, r, rebond) {
  let choc = 0; const tape = (nx, nz) => { const v = o.vx * nx + o.vz * nz; if (v < 0) { choc = Math.max(choc, -v); o.vx -= nx * v * (1 + rebond); o.vz -= nz * v * (1 + rebond); } };
  const X = K.SALLE[0] - r, Z = K.SALLE[1] - r; if (Math.abs(o.x) > X) { const s = Math.sign(o.x); o.x = s * X; tape(-s, 0); } if (Math.abs(o.z) > Z) { const s = Math.sign(o.z); o.z = s * Z; tape(0, -s); }
  for (const [px, pz] of K.PILIERS) { const dx = o.x - px, dz = o.z - pz, d = Math.hypot(dx, dz) || 0.01, m = K.RP + r; if (d < m) { o.x = px + dx / d * m; o.z = pz + dz / d * m; tape(dx / d, dz / d); } } return choc;
}
export const trone = {
  time: K.DUREE + K.FIN + 3, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const l = departs(w.players.length).sort(() => Math.random() - 0.5); w.fin = -1; w.age = 0; w.besoin = besoin(w.players.length); w.tr = { x: 0, z: 0, vx: 0, vz: 0, ang: 0, roi: null, prise: 1, gaz: K.GAZ, sec: 0 };
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vz: 0, ang: Math.atan2(-l[i][0], -l[i][1]), etat: LIBRE, bloque: 0, interdit: 0, jauge: 0, veut: false, jet: null, colle: false, attend: 0, plan: null }));
  },
  support: () => true,
  action(w, p) { if (w.fin < 0) p.veut = true; },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    w.age += dt; const t = w.tr;
    for (const p of w.players) { p.interdit = Math.max(0, p.interdit - dt); p.attend = Math.max(0, p.attend - dt); if (p.etat === SONNE) this.glisse(p, dt); else if (p.etat === LIBRE) this.debout(w, p, dt); p.veut = p.etat === ASSIS && p.veut; }
    if (t.roi) this.regne(w, t.roi, dt);
    this.tire(w, dt); this.roule(w, dt); this.ecarte(w);
    if (!t.roi) { const p = w.players.filter((q) => q.etat === LIBRE && !q.interdit).map((q) => ({ q, d: Math.hypot(q.x - t.x, q.z - t.z) })).sort((a, b) => a.d - b.d)[0]; if (p && p.d < K.RT + K.RJ + 0.12) this.assied(w, p.q); }
    if (t.roi && t.roi.jauge >= 1) this.finit(w); else if (w.age >= K.DUREE) this.finit(w);
  },
  finit(w) { w.fin = 0; for (const p of w.players) { p.jet = null; p.colle = false; } w.fx.push(['fin', r2(w.tr.x), r2(w.tr.z)]); },
  glisse(p, dt) { const f = Math.exp(-3.2 * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.z += p.vz * dt; cogne(p, K.RJ, 0.4); if ((p.bloque -= dt) <= 0) p.etat = LIBRE; },
  debout(w, p, dt) {
    const m = Math.hypot(p.ix, p.iz), v = p.colle ? K.TIRE : K.COURT, k = Math.min(1, dt * 11); p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; p.x += p.vx * dt; p.z += p.vz * dt; cogne(p, K.RJ, 0);
    if (p.colle || p.jet) p.ang = Math.atan2(w.tr.x - p.x, w.tr.z - p.z); else if (m > 0.2) p.ang = Math.atan2(p.ix, p.iz);
    if (p.veut && !p.jet && !p.colle && !p.attend) { // un peu d'aide : le jet se tourne vers la toilette si elle est presque en face
      const a = Math.atan2(w.tr.x - p.x, w.tr.z - p.z), e = Math.atan2(Math.sin(a - p.ang), Math.cos(a - p.ang)), dir = Math.abs(e) < 0.6 ? a : p.ang; p.ang = dir; p.jet = { d: 0.5, sx: Math.sin(dir), sz: Math.cos(dir), x: p.x, z: p.z }; w.fx.push(['jet', r2(p.x), r2(p.z), p.pid]);
    }
    if (p.jet) { const j = p.jet; j.d += K.VJET * dt; j.x = p.x + j.sx * j.d; j.z = p.z + j.sz * j.d; if (Math.hypot(j.x - w.tr.x, j.z - w.tr.z) < K.RT + 0.3) { p.jet = null; p.colle = true; w.fx.push(['colle', r2(w.tr.x), r2(w.tr.z), p.pid]); } else if (j.d > K.JET) { p.jet = null; p.attend = 0.55; } }
  },
  assied(w, p) { const t = w.tr; t.roi = p; t.prise = 1; t.gaz = K.GAZ; t.sec = 0; Object.assign(p, { etat: ASSIS, jet: null, colle: false, veut: false, plan: null, x: t.x, z: t.z }); w.fx.push(['assis', r2(t.x), r2(t.z), p.pid]); },
  regne(w, p, dt) {
    const t = w.tr; p.jauge = Math.min(1, p.jauge + dt / w.besoin); p.score = Math.floor(p.jauge * 100 + 1e-6); if (Math.hypot(p.ix, p.iz) > 0.2) t.ang = Math.atan2(p.ix, p.iz);
    if (t.sec > 0) { if ((t.sec -= dt) <= 0) { t.sec = 0; t.gaz = 1; } } else t.gaz = Math.min(K.GAZ, t.gaz + K.RECHARGE * dt);
    if (p.veut && !t.sec) {
      const sx = Math.sin(t.ang), sz = Math.cos(t.ang); t.vx = t.vx * 0.3 + sx * K.POUSSE; t.vz = t.vz * 0.3 + sz * K.POUSSE; t.gaz -= 1; w.fx.push(['prout', r2(t.x), r2(t.z), p.pid, r2(t.ang)]);
      for (const q of w.players) if (q.etat === LIBRE) { const dx = q.x - t.x, dz = q.z - t.z, d = Math.hypot(dx, dz); if (d < K.NUAGE && dx * sx + dz * sz < -0.35 * d) this.tombe(w, q, dx / d * 6, dz / d * 6, 'gaz'); }
      if (t.gaz < 0.5) { t.gaz = 0; t.sec = K.SEC; w.fx.push(['sec', r2(t.x), r2(t.z), p.pid]); }
    }
    p.veut = false; p.ang = t.ang;
  },
  tombe(w, q, vx, vz, quoi) { Object.assign(q, { etat: SONNE, bloque: K.SONNE, vx, vz, jet: null, colle: false, veut: false, plan: null }); w.fx.push([quoi, r2(q.x), r2(q.z), q.pid]); },
  // Les ventouses collées tirent la toilette et font perdre prise au roi.
  tire(w, dt) {
    const t = w.tr; let n = 0;
    for (const p of w.players) if (p.colle) { const dx = p.x - t.x, dz = p.z - t.z, d = Math.hypot(dx, dz) || 0.01; if (!p.held || d > K.CORDE) { p.colle = false; p.attend = 0.35; if (d > K.CORDE) w.fx.push(['lache', r2(t.x), r2(t.z), p.pid]); continue; } n++; const a = (t.roi ? 4.5 : 9) * (d > 1.7 ? 1 : 0); t.vx += dx / d * a * dt; t.vz += dz / d * a * dt; }
    if (!t.roi) return; t.prise = Math.min(1, t.prise + (n ? -K.ARRACHE * n : K.TIENT) * dt); if (t.prise <= 0) { const q = w.players.find((p) => p.colle), d = q ? Math.atan2(q.x - t.x, q.z - t.z) : 0; this.ejecte(w, Math.sin(d) * 6, Math.cos(d) * 6, 'arrache'); }
  },
  ejecte(w, vx, vz, quoi) { const t = w.tr, p = t.roi; t.roi = null; p.x = t.x + vx * 0.17; p.z = t.z + vz * 0.17; p.interdit = K.INTERDIT; t.vx -= vx * 0.2; t.vz -= vz * 0.2; this.tombe(w, p, vx, vz, quoi); for (const q of w.players) q.colle = false; },
  roule(w, dt) {
    const t = w.tr, f = Math.exp(-K.FREIN * dt); t.vx *= f; t.vz *= f; t.x += t.vx * dt; t.z += t.vz * dt; const vx = t.vx, vz = t.vz, choc = cogne(t, K.RT, 0.55), v = Math.hypot(vx, vz);
    if (choc > 2.5) w.fx.push(['choc', r2(t.x), r2(t.z)]); if (choc > K.CRASH && t.roi) this.ejecte(w, -vx * 0.45, -vz * 0.45, 'mur');
    if (v > 6) for (const q of w.players) if (q.etat === LIBRE && Math.hypot(q.x - t.x, q.z - t.z) < K.RT + K.RJ + 0.1 && (q.x - t.x) * vx + (q.z - t.z) * vz > 0) this.tombe(w, q, vx * 0.7, vz * 0.7, 'quille'); // une toilette lancée renverse tout le monde
    if (t.roi) { t.roi.x = t.x; t.roi.z = t.z; t.roi.vx = t.roi.vz = 0; }
  },
  ecarte(w) {
    const t = w.tr, l = w.players.filter((p) => p.etat !== ASSIS); for (let i = 0; i < l.length; i++) { const a = l[i]; for (let j = i + 1; j < l.length; j++) { const b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m > 0) { a.x -= dx / d * m / 2; a.z -= dz / d * m / 2; b.x += dx / d * m / 2; b.z += dz / d * m / 2; } } const dx = a.x - t.x, dz = a.z - t.z, d = Math.hypot(dx, dz) || 0.01, m = K.RT + K.RJ; if (d < m) { a.x = t.x + dx / d * m; a.z = t.z + dz / d * m; } cogne(a, K.RJ, 0); }
  },
  bot(w, p, dt) {
    const t = w.tr, s = Math.min(1.1, p.skill); p.ix = p.iz = 0; if (w.fin >= 0 || p.etat === SONNE) { p.held = false; return; } const elan = 0.66 + 0.34 * Math.min(1, s), va = (x, z) => { const m = (Math.hypot(x, z) || 1) / elan; p.ix = x / m; p.iz = z / m; };
    if (p.etat === ASSIS) {
      p.held = false; const o = p.plan ??= { attend: rnd(0.2, 1.9 - s * 1.5) }; const menace = w.players.some((q) => q !== p && q.etat === LIBRE && (q.colle || Math.hypot(q.x - t.x, q.z - t.z) < 3.4));
      let m = null; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a); let n = rnd(1.6 - s); for (const q of w.players) if (q !== p && q.etat !== SONNE) for (const d of [2, 4.5]) n += Math.min(5, Math.hypot(q.x - t.x - sx * d, q.z - t.z - sz * d)) * (q.colle ? 0.5 : 0.35); // il fuit là où il y a de la place
        for (const d of [2, 4, 5.5]) { const x = t.x + sx * d, z = t.z + sz * d; if (Math.abs(x) > K.SALLE[0] - 1.1 || Math.abs(z) > K.SALLE[1] - 1.1 || K.PILIERS.some(([a, b]) => Math.hypot(x - a, z - b) < 1.9)) n -= (7 - d) * (0.7 + s * 0.8); } if (!m || n > m.n) m = { n, sx, sz }; }
      if ((o.attend -= dt) <= 0 && menace && !t.sec && (t.gaz >= 1.2 || Math.random() < (1.2 - s) * 0.03)) { va(m.sx, m.sz); p.press = 1; o.attend = rnd(0.3, 2.2 - s * 1.6); } return;
    }
    const dx = t.x - p.x, dz = t.z - p.z, d = Math.hypot(dx, dz) || 0.01, o = p.plan ??= { cote: rnd(-1.3, 1.3), loin: rnd(2.3, 4), attend: rnd(0.1, 2.1 - s * 1.8), patience: rnd(1.2, 3.5) };
    if (p.colle) { p.held = true; va(-dx, -dz); if ((o.patience -= dt) <= 0 && w.tr.prise > 0.6) { p.held = false; p.plan = null; } return; } if (p.jet) { p.held = true; return; }
    p.held = false; if (!t.roi) { if (p.interdit > 0.4) return; va(dx + t.vx * 0.25, dz + t.vz * 0.25); } else { const a = Math.atan2(dx, dz) + (d > 3 ? o.cote : 0); if (d > o.loin) va(Math.sin(a), Math.cos(a)); else p.ang = Math.atan2(dx, dz); if (d < K.JET - 0.8 && (o.attend -= dt) <= 0 && !p.attend) { va(dx + dz / d * rnd(-1, 1) * (1.2 - s) * 2, dz); p.ang = Math.atan2(p.ix, p.iz); p.press = 1; p.held = true; p.plan = null; } }
    for (const [a, b] of K.PILIERS) { const ex = p.x - a, ez = p.z - b, e = Math.hypot(ex, ez); if (e < 1.9 && ex * p.ix + ez * p.iz < 0) { const c = Math.sign(p.ix * ez - p.iz * ex) || 1; p.ix = -ez / e * -c; p.iz = ex / e * -c; } } // il contourne les piliers
  },
  // t : temps de jeu ; r : toilette [x, z, direction, roi ou 0, prise, réserve, à sec] ; j : [numéro, état, jauge, ventouse : 0 rien, 1 en vol, 2 collée, x, z] ; g : heure de la fin ou -1
  extra(w) { const t = w.tr; return { t: r2(w.age), r: [r2(t.x), r2(t.z), r2(t.ang), t.roi?.pid ?? 0, r2(t.prise), r2(t.gaz), t.sec > 0 ? 1 : 0], j: w.players.map((p) => [p.pid, p.etat, r2(p.jauge), p.jet ? 1 : p.colle ? 2 : 0, p.jet ? r2(p.jet.x) : 0, p.jet ? r2(p.jet.z) : 0]), g: r2(w.fin) }; },
};

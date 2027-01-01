// T'as perdu la boule : on pousse une boule de neige qui grossit en roulant, puis on la lâche sur les autres. Le dernier debout gagne.
import { NEIGE as K, MORCEAUX, grand, milieu, morceau, part } from '../shared/neige.js';
import { ring, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, len = Math.hypot, mix = (l, k) => l[0] + (l[1] - l[0]) * k, tour = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const LIBRE = 0, RAMASSE = 1, POUSSE = 2, SOL = 3; // ce que fait un joueur
const avant = (p, r) => K.CORPS + r * 0.92; // distance entre le joueur et le centre de sa boule
const tient = (w, x, z) => { const m = morceau(x, z, w.g); return m === 0 || (m > 0 && !(w.tombes & (1 << m))); };
const menace = (w, x, z) => { const m = morceau(x, z, w.g); return m < 0 || (m > 0 && (!!(w.tombes & (1 << m)) || w.alertes.has(m))); };

export const neige = {
  time: K.DUREE, survival: true, fixed: true,
  init(w) {
    w.g = grand(w.players.length); w.boules = []; w.n = 0; w.tombes = 0; w.alertes = new Map(); ring(w, K.RAYON[1] * 0.8 * w.g); const dep = rnd(Math.PI * 2);
    for (const p of w.players) { const a = Math.atan2(p.x, p.z) + dep, r = len(p.x, p.z); Object.assign(p, { x: Math.sin(a) * r, z: Math.cos(a) * r, ang: a + Math.PI, etat: LIBRE, t: 0, r: 0, abri: 9, ejecte: false, by: 0, byAt: -9, plan: null, attend: rnd(0.1, 0.6), held: false }); }
    // Le bord tombe de l'extérieur vers le centre, dans un ordre tiré au sort.
    const melange = (a, n) => Array.from({ length: n }, (_, i) => a + i).sort(() => Math.random() - 0.5); w.ordre = [...melange(1 + K.PARTS[1], K.PARTS[2]), ...melange(1, K.PARTS[1])]; w.pas = (K.DUREE - K.FONTE - K.ALERTE - 1) / MORCEAUX;
  },
  support: () => true,
  action() {},
  tick(w, dt) {
    this.fond(w, dt);
    for (const p of w.players) if (p.alive) this.avance(w, p, dt);
    this.ecarte(w); this.roule(w, dt); this.chocs(w);
    for (const p of w.players) if (p.alive) this.chute(w, p, dt);
  },
  fond(w, dt) {
    const du = Math.floor((w.t - K.FONTE) / w.pas) + 1; while (w.ordre.length && MORCEAUX - w.ordre.length < du) { const m = w.ordre.shift(), [x, z] = milieu(m, w.g); w.alertes.set(m, K.ALERTE); w.fx.push(['fissure', r2(x), r2(z), m]); }
    for (const [m, t] of w.alertes) if (t <= dt) { w.alertes.delete(m); w.tombes |= 1 << m; const [x, z] = milieu(m, w.g); w.fx.push(['morceau', r2(x), r2(z), m]); } else w.alertes.set(m, t - dt);
  },
  avance(w, p, dt) {
    p.abri += dt; p.t += dt; const m = len(p.ix, p.iz);
    if (p.tombe) { p.x += p.vx * dt; p.z += p.vz * dt; return; }
    if (p.etat === SOL) {
      if (!p.ejecte) { const f = Math.exp(-3.1 * dt); p.vx *= f; p.vz *= f; if (p.stun <= 0 && p.y <= 0) { p.etat = LIBRE; p.t = 0; p.abri = 0; } }
      p.x += p.vx * dt; p.z += p.vz * dt; return;
    }
    if (p.etat === LIBRE) {
      const k = Math.min(1, dt * 11); p.vx += (p.ix * K.COURT - p.vx) * k; p.vz += (p.iz * K.COURT - p.vz) * k; if (m > 0.15) p.ang = Math.atan2(p.ix, p.iz);
      if (p.held && p.cool <= 0) { p.etat = RAMASSE; p.t = 0; w.fx.push(['ramasse', r2(p.x), r2(p.z), p.pid]); }
    } else if (p.etat === RAMASSE) {
      const k = Math.min(1, dt * 14); p.vx -= p.vx * k; p.vz -= p.vz * k; if (m > 0.15) p.ang += tour(Math.atan2(p.ix, p.iz) - p.ang) * Math.min(1, dt * 9);
      if (!p.held) { p.etat = LIBRE; p.t = 0; } else if (p.t >= K.RAMASSE) { p.etat = POUSSE; p.t = 0; p.r = K.MIN; }
    } else { // il pousse : la boule grossit avec le chemin, et devient plus lourde à tourner
      const k = part(p.r); if (m > 0.15) { const d = tour(Math.atan2(p.ix, p.iz) - p.ang), v = mix(K.TOURNE, k) * dt; p.ang += Math.max(-v, Math.min(v, d)); }
      const v = m > 0.15 ? mix([K.VITE, K.LENT], k) * Math.min(1, m) : 0, f = Math.min(1, dt * 7); p.vx += (Math.sin(p.ang) * v - p.vx) * f; p.vz += (Math.cos(p.ang) * v - p.vz) * f;
      const plus = len(p.vx, p.vz) * dt * mix(K.POUSSE, Math.min(1, Math.max(0, w.t / K.DUREE - 0.2) * 1.5)), geante = p.r >= K.GEANTE; p.r = Math.min(K.MAX, p.r + plus); if (!geante && p.r >= K.GEANTE) w.fx.push(['geante', r2(p.x), r2(p.z), p.pid]);
      const d = avant(p, p.r), bx = p.x + Math.sin(p.ang) * d, bz = p.z + Math.cos(p.ang) * d;
      if (!p.held) this.lache(w, p, mix(K.LANCE, k)); else if (!tient(w, bx, bz)) this.lache(w, p, 3); // poussée trop loin, elle bascule dans le vide
    }
    p.x += p.vx * dt; p.z += p.vz * dt;
  },
  lache(w, p, v) {
    const d = avant(p, p.r), sx = Math.sin(p.ang), sz = Math.cos(p.ang); w.boules.push({ id: ++w.n, pid: p.pid, x: p.x + sx * d, z: p.z + sz * d, y: 0, vx: sx * v, vz: sz * v, vy: 0, r: p.r, t: 0 });
    w.fx.push(['lache', r2(p.x), r2(p.z), p.pid, r2(p.r)]); p.etat = LIBRE; p.t = 0; p.r = 0; p.cool = 0.25; p.vx *= 0.4; p.vz *= 0.4;
  },
  // Les joueurs ne se traversent pas.
  ecarte(w) {
    const l = w.players.filter((p) => p.alive && !p.tombe && !p.ejecte && p.y < 1); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = len(dx, dz) || 0.01, m = (0.9 - d) / 2; if (m > 0) { a.x -= dx / d * m; a.z -= dz / d * m; b.x += dx / d * m; b.z += dz / d * m; } }
  },
  roule(w, dt) {
    for (const b of w.boules) { b.t += dt; b.x += b.vx * dt; b.z += b.vz * dt; if (b.y < 0 || !tient(w, b.x, b.z)) { b.vy -= 20 * dt; b.y += b.vy * dt; } if (b.y < -14) b.fini = true; else if (b.y > -0.1 && b.t > mix(K.VIE, part(b.r))) this.casse(w, { b, x: b.x, z: b.z, r: b.r }); }
    w.boules = w.boules.filter((b) => !b.fini);
  },
  // Toutes les boules du plateau, tenues ou lâchées.
  toutes(w) { const l = w.boules.filter((b) => b.y > -0.4).map((b) => ({ b, pid: b.pid, x: b.x, z: b.z, r: b.r, vx: b.vx, vz: b.vz })); for (const p of w.players) if (p.alive && p.etat === POUSSE && !p.tombe) { const d = avant(p, p.r); l.push({ p, pid: p.pid, x: p.x + Math.sin(p.ang) * d, z: p.z + Math.cos(p.ang) * d, r: p.r, vx: p.vx, vz: p.vz }); } return l; },
  casse(w, o) { if (o.mort) return; o.mort = true; if (o.b) { o.b.fini = true; w.boules = w.boules.filter((b) => b !== o.b); } else if (o.p.etat === POUSSE) Object.assign(o.p, { etat: LIBRE, t: 0, r: 0, cool: 0.3 }); w.fx.push(['eclate', r2(o.x), r2(o.z), r2(o.r)]); },
  chocs(w) {
    const l = this.toutes(w);
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { // boule contre boule
      const a = l[i], b = l[j]; if (a.mort || b.mort || len(a.x - b.x, a.z - b.z) > (a.r + b.r) * 0.94) continue; const [g, p] = a.r >= b.r ? [a, b] : [b, a];
      this.casse(w, p); if (g.r < p.r * K.PROCHE) { this.casse(w, g); for (const o of [a, b]) if (o.p) { const q = o === a ? b : a, d = len(o.p.x - q.x, o.p.z - q.z) || 1; Object.assign(o.p, { vx: (o.p.x - q.x) / d * 5, vz: (o.p.z - q.z) / d * 5 }); } } // tailles proches : elles explosent toutes les deux et chacun recule
    }
    for (const o of l) for (const q of w.players) { // boule contre joueur
      if (o.mort) break; if (!q.alive || q.tombe || q.pid === o.pid || q.etat === SOL || q.abri < K.ABRI[o.r < K.MOYENNE ? 0 : 1] || len(q.x - o.x, q.z - o.z) > o.r + K.CORPS * 0.8) continue; this.touche(w, o, q);
    }
  },
  touche(w, o, q) {
    const lancee = !!o.b, k = part(o.r), v = len(o.vx, o.vz) || 1, d = len(q.x - o.x, q.z - o.z) || 1; let dx = (q.x - o.x) / d * 0.45 + o.vx / v * 0.55, dz = (q.z - o.z) / d * 0.45 + o.vz / v * 0.55; const n = len(dx, dz) || 1; dx /= n; dz /= n;
    if (q.etat === POUSSE) { const c = avant(q, q.r); this.casse(w, { p: q, x: q.x + Math.sin(q.ang) * c, z: q.z + Math.cos(q.ang) * c, r: q.r }); }
    const geante = o.r >= K.GEANTE, moyenne = o.r >= K.MOYENNE, f = geante ? 17 : (moyenne ? 12 + 16 * k : 5 + 9 * k) * (lancee ? 1 : 0.8); // une boule lâchée frappe plus fort qu'une boule poussée
    Object.assign(q, { etat: SOL, t: 0, r: 0, stun: mix(K.SONNE, k), vx: dx * f, vz: dz * f, vy: geante ? 8 : 2.5 + 3.5 * k, y: 0.05, ejecte: geante, by: o.pid, byAt: w.t, plan: null, ang: Math.atan2(-dx, -dz) });
    w.fx.push(['touche', r2(q.x), r2(q.z), q.pid, o.pid, geante ? 2 : moyenne ? 1 : 0]); this.casse(w, o);
  },
  chute(w, p, dt) {
    const sur = tient(w, p.x, p.z);
    if (p.y > 0 || p.vy > 0) { p.vy -= (p.ejecte ? 9 : 20) * dt; p.y += p.vy * dt; if (sur && p.y <= 0) { p.y = p.ejecte ? 0.05 : 0; p.vy = p.ejecte ? 2.5 : 0; } }
    if (!sur && p.y <= 0 && !p.tombe) { if (p.etat === POUSSE) this.lache(w, p, 3); p.tombe = true; p.etat = SOL; p.stun = 9; p.vy = Math.min(p.vy, 0); p.vx *= 0.6; p.vz *= 0.6; w.fx.push(['perdu', r2(p.x), r2(p.z), p.pid, w.t - p.byAt < 3 ? p.by : 0]); }
    if (p.tombe) { p.vy -= 20 * dt; p.y += p.vy * dt; if (p.y < -7) w.out(p); }
  },
  // ---------- Bots ----------
  bot(w, p, dt) {
    const s = Math.min(1, p.skill); p.attend -= dt; if (p.tombe || p.etat === SOL) { p.ix = p.iz = 0; p.held = false; p.plan = null; return; }
    const va = (x, z) => { const d = len(x, z) || 1; p.ix = x / d; p.iz = z / d; }, D = len(p.x, p.z) || 1, regard = p.etat === POUSSE ? 1.6 + p.r * 1.7 : 1.1;
    // Une boule qui arrive droit dessus : pas de côté, si le bot la voit à temps.
    if (p.etat !== POUSSE || p.r < 0.7) for (const o of this.toutes(w)) {
      if (o.pid === p.pid || o.r < p.r) continue; const dx = p.x - o.x, dz = p.z - o.z, d = len(dx, dz), v = len(o.vx, o.vz); if (v < 1 || d > 2.2 + s * 3.4) continue; const c = (dx * o.vx + dz * o.vz) / (d * v); if (c < 0.8) continue;
      p.esquive ??= { o: o.b?.id ?? -o.pid, oui: Math.random() < 0.25 + s * 0.5 }; if (p.esquive.o !== (o.b?.id ?? -o.pid)) p.esquive = { o: o.b?.id ?? -o.pid, oui: Math.random() < 0.25 + s * 0.5 }; if (!p.esquive.oui) continue;
      let c1 = -o.vz / v, c2 = o.vx / v; if (c1 * dx + c2 * dz < 0) { c1 = -c1; c2 = -c2; } if (menace(w, p.x + c1 * 1.5, p.z + c2 * 1.5)) { c1 = -c1; c2 = -c2; } if (p.etat === RAMASSE) p.held = false; va(c1, c2); return;
    }
    // Jamais vers le vide : il regarde devant lui et revient vers le centre.
    const a = p.etat === POUSSE ? p.ang : Math.atan2(p.ix, p.iz), danger = menace(w, p.x, p.z) || menace(w, p.x + Math.sin(a) * regard, p.z + Math.cos(a) * regard) || menace(w, p.x + p.x / D * 0.8, p.z + p.z / D * 0.8);
    if (danger) { if (menace(w, p.x, p.z) && p.etat !== LIBRE) p.held = false; va(-p.x, -p.z); return; }
    let foe = null, best = 1e9; for (const q of w.players) if (q !== p && q.alive && !q.tombe) { const v = len(q.x - p.x, q.z - p.z) - (q.etat === RAMASSE ? 1.5 : 0) - len(q.x, q.z) * 0.15 + (q.pid % 3) * 0.2; if (v < best) { best = v; foe = q; } } if (!foe) { p.ix = p.iz = 0; p.held = false; return; }
    const ex = foe.x - p.x, ez = foe.z - p.z, ec = len(ex, ez) || 1;
    if (p.etat === LIBRE) { // il prend un peu de champ avant de se baisser
      p.held = false; if (ec < 2.4 && p.attend > -1.5) { const fx = -ex / ec - p.x / D * 0.6, fz = -ez / ec - p.z / D * 0.6; va(fx, fz); return; } if (p.attend > 0) { va(-p.x * 0.3 + Math.sin(w.t * 2 + p.pid) * 2, -p.z * 0.3 + Math.cos(w.t * 1.7 + p.pid * 2) * 2); return; }
      p.held = true; p.plan = { veut: Math.min(1.34, rnd(0.65, 1.05) + s * rnd(0.1, 0.5)), sens: Math.random() < 0.5 ? 1 : -1, erreur: (Math.random() - 0.5) * (0.5 - s * 0.34), patience: rnd(5, 10) }; va(-p.x + ex * 0.2, -p.z + ez * 0.2); return;
    }
    p.held = true; const o = (p.plan ??= { veut: 0.9, sens: 1, erreur: 0.1, patience: 6 }); if (p.etat === RAMASSE) { va(-p.x + ex * 0.3, -p.z + ez * 0.3); return; }
    const k = part(p.r), vise = ec / mix(K.LANCE, k) * (0.3 + 0.6 * s), tx = ex + foe.vx * vise, tz = ez + foe.vz * vise, but = Math.atan2(tx, tz) + o.erreur, ecart = Math.abs(tour(but - p.ang)), pret = p.r >= o.veut || p.t > o.patience, portee = 3 + k * 2.5 + s;
    if ((pret || (ec < 2.4 && p.r > 0.6) || (ec < 1.9 && foe.etat === POUSSE && foe.r > p.r + 0.2)) && ecart < 0.14 + 0.1 * (1 - s) && ec < portee + 1 && (ec < portee || Math.random() < 0.05)) { p.held = false; p.attend = rnd(0.1, 0.9 - s * 0.5); return; }
    if (pret) { p.ix = Math.sin(but); p.iz = Math.cos(but); return; }
    if (ec < 3.4 + s * 1.4 && p.r < 1) { const c = Math.atan2(-ex / ec - p.x / D * 0.8, -ez / ec - p.z / D * 0.8) + o.sens * 0.6; p.ix = Math.sin(c); p.iz = Math.cos(c); return; } // trop petite encore : il s'éloigne en la roulant
    const c = Math.atan2(p.x, p.z) + o.sens * (Math.PI / 2 + (D > K.RAYON[0] * 0.75 * w.g ? 0.5 : -0.25)); p.ix = Math.sin(c); p.iz = Math.cos(c); // il tourne en rond pour la faire grossir
  },
  // b : boules lâchées [n°, x, y, z, rayon, lanceur] ; j : [pid, ce qu'il fait, rayon de sa boule, tombé] ; m : morceaux tombés ; a : morceaux qui craquent
  extra: (w) => ({ b: w.boules.map((b) => [b.id, r2(b.x), r2(b.y), r2(b.z), r2(b.r), b.pid]), j: w.players.map((p) => [p.pid, p.etat, r2(p.etat === RAMASSE ? p.t / K.RAMASSE : p.r), p.tombe ? 1 : 0]), m: w.tombes, a: [...w.alertes].map(([m, t]) => [m, r2(1 - t / K.ALERTE)]) }),
};

// Tous à la baille ! : course d'obstacles, chacun pour soi, au-dessus d'une baignoire géante. Le premier arrivé gagne.
// Une chute dans l'eau ramène au dernier point de passage. Après la première arrivée, les autres ont encore quelques secondes.
import { BAIN as B, BARRE, BARRES, BOUEES, GANT, GANTS, ILES, PAPIER, PENTE, POINTS, RANGS, ROULEAU, ROULEAUX, SAVON, barre, bouee, brosse, gant, hauteurIle, papiers, roule, sol, vBarre, vBrosse } from '../shared/bain.js';
import { clamp, rnd, pick, wobble } from './utils.js';

const K = B.COUP, dist = (p) => B.Z0 - p.z, SEC = 0, EAU = 1, FINI = 2;
const tour = (a) => { a %= 2 * Math.PI; return a > Math.PI ? a - 2 * Math.PI : a < -Math.PI ? a + 2 * Math.PI : a; };
const projette = (p, vx, vd, vy, ko) => { Object.assign(p, { vx, vz: -vd, vy, grounded: false, stun: Math.max(p.stun, ko), quitte: 9, touche: 0.7 }); };

export const bain = {
  time: B.MAX + B.FIN + 1, fixed: true, buffer: true, fine: true,
  init(w) {
    const n = w.players.length, ordre = w.players.map((_, i) => i).sort(() => Math.random() - 0.5); w.arrives = []; w.fin = null; w.limite = B.MAX;
    w.players.forEach((p, i) => Object.assign(p, { x: (ordre[i] - (n - 1) / 2) * 1.7, z: B.Z0 + 22.4, y: 0, ang: Math.PI, etat: SEC, cp: 0, loin: B.DEBUT, att: 0, repit: 0, touche: 0, recharge: 0, quitte: 0, veut: -9, sur: 'ile', ile: 0, vu: null, err: 0, cote: 1, chutes: 0 }));
  },
  action(w, p) { p.veut = w.t; },
  // Coup : le voisin le plus proche part dans la direction opposée.
  coup(w, p) {
    if (p.etat !== SEC || p.recharge > 0 || w.fin !== null) return; p.recharge = K.RECHARGE; const v = this.cible(w, p);
    if (v) { const dx = v.x - p.x, dz = v.z - p.z, m = Math.hypot(dx, dz) || 1; projette(v, dx / m * K.POUSSE, -dz / m * K.POUSSE, 3.6, K.KO); v.repit = K.REPIT; }
    w.fx.push(['frappe', p.x, p.z, p.pid, v ? v.pid : 0]);
  },
  cible(w, p) { let best = null, m = K.PORTEE; for (const q of w.players) { if (q === p || !q.alive || q.etat !== SEC || q.repit > 0 || Math.abs(q.y - p.y) > 1.2) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < m) { m = d; best = q; } } return best; },
  tick(w, dt) {
    for (const p of w.players) if (p.alive) this.bouge(w, p, dt);
    this.epaules(w);
    if (w.fin === null && (w.t >= w.limite || w.arrives.length === w.players.length)) { w.fin = w.t; w.fx.push(['terminus', 0, 0]); }
    if (w.fin !== null && w.t >= w.fin + B.FIN) w.over = true;
  },
  bouge(w, p, dt) {
    p.recharge = Math.max(0, p.recharge - dt); p.repit = Math.max(0, p.repit - dt); p.touche = Math.max(0, p.touche - dt);
    if (p.etat === EAU) { if ((p.att -= dt) <= 0) this.revient(w, p); return; }
    if (p.etat === FINI) return this.range(w, p, dt);
    const t = w.t, x0 = p.x, z0 = p.z, y0 = p.y, libre = p.stun <= 0, ile = p.grounded && p.sur === 'ile' ? ILES[p.ile].nom : '', gliss = ile === 'pente', prise = !p.grounded ? 6 : gliss ? 5 : 13, V = B.V * p.pace * (p.sur === 'rouleau' && p.grounded ? 0.8 : 1);
    const k = Math.min(1, dt * (libre ? prise : 1.4)); p.vx += ((libre ? p.ix * V : 0) - p.vx) * k; p.vz += ((libre ? p.iz * V : 0) - p.vz) * k; if (libre && Math.hypot(p.ix, p.iz) > 0.15) p.ang = Math.atan2(p.ix, p.iz);
    let ex = 0, ez = 0; if (p.grounded) { if (p.sur === 'rouleau') { ex = roule(p.ile, t); p.vx += (p.x - ROULEAUX[p.ile]) * 9 * dt; } if (p.sur === 'barre') ex = vBarre(BARRES[p.ile].r, t); if (gliss) ez = PAPIER.GLISSE; }
    p.x += (p.vx + ex) * dt; p.z += (p.vz + ez) * dt;
    // Saut, encore permis un court instant après le bord.
    p.quitte = p.grounded ? 0 : p.quitte + dt; if (libre && t - p.veut < B.APPUI && p.quitte < B.BORD) { p.vy = B.SAUT; p.vx += ex * 0.6; p.grounded = false; p.quitte = 9; p.veut = -9; w.fx.push(['bond', p.x, p.z, p.pid]); }
    p.vy -= B.G * dt; p.y += p.vy * dt; const d = dist(p), s = sol(p.x, d, t); let pose = false;
    if (s && p.vy <= 0 && (p.y <= s.y && y0 >= s.y - 0.4 || p.grounded && Math.abs(y0 - s.y) < 0.4)) {
      if (s.sorte === 'bouee') { p.y = s.y; p.vy = B.REBOND; p.quitte = 9; p.veut = -9; p.rang = BOUEES[s.i].r; p.err = null; w.fx.push(['boing', p.x, p.z, p.pid, s.i]); }
      else { pose = true; p.y = s.y; p.vy = 0; p.sur = s.sorte; p.ile = s.i; const cp = s.sorte === 'ile' ? ILES[s.i].cp : undefined; if (cp > p.cp && w.fin === null) { p.cp = cp; w.fx.push(['point', p.x, p.z, p.pid, cp]); } }
    } else if (s && s.sorte !== 'bouee' && p.y < s.y - 0.4) { p.x = x0; p.z = z0; p.vx *= -0.2; p.vz *= -0.2; } // contre le flanc d'une plateforme
    p.grounded = pose; const m = Math.hypot(p.x, d - SAVON.d), r = SAVON.POST + 0.4; if (m < r) { p.x *= r / m; p.z = B.Z0 - SAVON.d - (d - SAVON.d) * r / m; }
    if (p.x < -1.2 && d > 33 && d < 50 && p.y > -1) p.x = -1.2; // le mur aux gants
    if (d < B.DEBUT + 0.3) p.z = B.Z0 - B.DEBUT - 0.3;
    if (p.touche <= 0) this.pieges(w, p, dist(p));
    if (w.fin === null) p.loin = Math.max(p.loin, Math.min(B.LIGNE - 0.1, dist(p)));
    if (p.y < B.EAU) { p.etat = EAU; p.att = B.NOYE; p.chutes++; Object.assign(p, { vx: 0, vz: 0, vy: 0, stun: 0, grounded: false }); w.fx.push(['plouf', p.x, p.z, p.pid]); return; }
    if (w.fin === null && p.grounded && dist(p) >= B.LIGNE) { p.etat = FINI; p.done = true; p.arrive = t; p.ix = p.iz = 0; w.arrives.push(p.pid); if (w.arrives.length === 1) w.limite = Math.min(B.MAX, t + B.RESTE); w.fx.push(['arrive', p.x, p.z, p.pid, w.arrives.length]); }
  },
  pieges(w, p, d) {
    const t = w.t; if (d > 33 && d < 50 && p.y > -1 && p.y < 1.9) for (let i = 0; i < GANTS.length; i++) { // gants
      const g = gant(i, t); if (g.e < 0.45 || (g.e < 1 && !g.f) || Math.abs(d - GANTS[i]) > GANT.L + 0.15 || p.x > -1.6 + g.e * 3.2 + 0.5) continue; projette(p, 10.5, (d - GANTS[i]) * 2, 5, 0.6); w.fx.push(['gant', p.x, p.z, p.pid]); return;
    }
    const dx = p.x, dd = d - SAVON.d, m = Math.hypot(dx, dd); if (m < SAVON.r + 0.2 && p.y > -0.5 && p.y < SAVON.H) for (const q of [0, Math.PI]) { // brosses à dents
      const a = brosse(t) + q, long = dx * Math.cos(a) + dd * Math.sin(a), cote = -dx * Math.sin(a) + dd * Math.cos(a), v = vBrosse(t) * m; if (long < 0 || long > SAVON.BRAS + 0.3 || cote < -SAVON.L - 0.2 || cote > SAVON.L + 0.42) continue;
      const f = 5 + v * 0.75; projette(p, -Math.sin(a) * f + Math.cos(a) * 3.5, Math.cos(a) * f + Math.sin(a) * 3.5, 5, 0.65); w.fx.push(['brosse', p.x, p.z, p.pid]); return;
    }
    if (d > PAPIER.BAS - 1 && d < 116) { const sy = hauteurIle(PENTE, d); for (const o of papiers(t, w.players.length)) { // papier
      if (o.h > 1.6 || Math.abs(o.x - p.x) > PAPIER.W + 0.32 || Math.abs(o.d - d) > PAPIER.R + 0.3 || p.y - sy > PAPIER.R * 1.5 + o.h) continue; projette(p, (p.x - o.x) * 1.6, -9, 4.2, 0.6); p.touche = 1; w.fx.push(['papier', p.x, p.z, p.pid]); return;
    } }
  },
  revient(w, p) {
    const c = POINTS[p.cp], ici = w.players.filter((q) => q !== p && q.etat === SEC); let x = 0, m = -1; for (let i = 0; i < 6; i++) { const u = rnd(-c.w + 1.2, c.w - 1.2), e = Math.min(9, ...ici.map((q) => Math.hypot(q.x - u, q.z - (B.Z0 - c.d0 - 1.6)))); if (e > m) { m = e; x = u; } }
    Object.assign(p, { etat: SEC, x, z: B.Z0 - c.d0 - 1.6, y: c.y + 3.6, vx: 0, vy: 0, vz: 0, ang: Math.PI, repit: B.REPIT, touche: 0, stun: 0, quitte: 9, veut: -9, sur: 'ile', vu: null, grounded: false }); w.fx.push(['revient', p.x, p.z, p.pid]);
  },
  // Arrivé : il va se placer devant le grand robinet, dans l'ordre d'arrivée.
  range(w, p, dt) {
    const i = w.arrives.indexOf(p.pid), x = i ? (i % 2 ? -1 : 1) * (1.1 + Math.ceil(i / 2) * 1.35) : 0, z = B.Z0 - (i ? 124 : 124.9), y = i ? 5.5 : 6.5, dx = x - p.x, dz = z - p.z, m = Math.hypot(dx, dz), v = Math.min(m, B.V * dt);
    if (m > 0.05) { p.x += dx / m * v; p.z += dz / m * v; p.ang = Math.atan2(dx, dz); } else p.ang = 0; p.y += ((m < 1.5 ? y : Math.max(5.5, p.y - 9 * dt)) - p.y) * Math.min(1, dt * 12);
  },
  epaules(w) {
    const L = w.players.filter((p) => p.alive && p.etat === SEC && p.repit <= 0);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; let dx = b.x - a.x, dz = b.z - a.z, m = Math.hypot(dx, dz); if (m > 0.86 || Math.abs(a.y - b.y) > 1.1) continue; if (m < 0.01) { dx = 0.01; dz = 0; m = 0.01; }
      dx /= m; dz /= m; const o = (0.86 - m) / 2; a.x -= dx * o; a.z -= dz * o; b.x += dx * o; b.z += dz * o; const v = (a.vx - b.vx) * dx + (a.vz - b.vz) * dz; if (v > 0) { a.vx -= dx * v * 0.6; a.vz -= dz * v * 0.6; b.vx += dx * v * 0.6; b.vz += dz * v * 0.6; }
    }
  },
  valeur: (w, p) => (p.arrive ? 1e6 - p.arrive : p.loin),

  bot(w, p) {
    p.ix = p.iz = 0; if (p.etat !== SEC || w.fin !== null) return; const d = dist(p), t = w.t, nul = 1 - p.skill, fautes = p.chutes; p.pace = d < 26.6 ? 1 : 0.72 + 0.2 * clamp(p.skill, 0, 1);
    const vers = (x, dd, s = 1) => { const dx = x - p.x, e = dd - d, m = Math.hypot(dx, e) || 1; p.ix = dx / m * s; p.iz = -e / m * s; }, etape = p.vu !== p.cp * 100 + fautes; // une nouvelle tentative : nouvelles maladresses
    if (etape) { p.vu = p.cp * 100 + fautes; p.cote = pick([-1, 1]); p.elan = rnd(0.1, 0.5 + nul * 0.5); p.sait = GANTS.map(() => Math.random() < 0.5 + p.skill * 0.5); p.tort = wobble(0.02 + nul * 0.13); p.err = null; p.lane = null; p.pas = wobble(0.15 + nul * 1.1); }
    if (t < p.elan * 0.7 || (p.grounded === false && p.quitte > 8 && p.repit > 0.3)) return;
    if (d < -1.9) { // petites éponges : on vise la plus proche de la rangée suivante, là où elle sera
      p.err ??= [wobble(0.5 + nul * 1.1), wobble(0.3 + nul * 0.7)]; const r = RANGS.findIndex((x) => x - BARRE.L > d - (p.grounded ? 0 : 0.6)), but = r < 0 ? 0.2 : RANGS[r];
      const cx = r < 0 ? clamp(p.x, -4, 4) : BARRES.filter((b) => b.r === r).map((b) => b.x + barre(r, t + 0.5)).reduce((a, x) => (Math.abs(x - p.x) < Math.abs(a - p.x) ? x : a), 99) + p.err[0];
      vers(Math.abs(cx - p.x) < 0.5 ? p.x : cx, but + p.err[1]); if (!p.grounded) return; const ici = RANGS.findIndex((x) => Math.abs(d - x) <= BARRE.L), bord = ici < 0 ? -17.4 : RANGS[ici] + BARRE.L; if (d > bord - 0.25 - p.elan * 0.6) { p.press = 1; p.err = [wobble(0.5 + nul * 1.1), wobble(0.3 + nul * 0.7)]; } return;
    }
    if (d < 26.6) { // bouées
      if (p.grounded) { p.rang = -1; const x = BOUEES.filter((b) => b.r === 0).reduce((a, b) => (Math.abs(b.x - p.x) < Math.abs(a - p.x) ? b.x : a), 99); vers(x, 6); if (d > 4.6 - p.elan) p.press = 1; return; }
      const chute = (p.vy + Math.sqrt(Math.max(0, p.vy ** 2 + 2 * B.G * p.y))) / B.G, r = (p.rang ?? -1) + 1; p.err ??= [wobble(0.35 + nul * 1.15), wobble(0.35 + nul * 1.15)]; if (chute < 0.04) return;
      let cx = p.x, cd = 28.2; if (r < 4) { let m = 99; BOUEES.forEach((b, i) => { if (b.r !== r) return; const x = bouee(i, t + chute)[0], e = Math.abs(x - p.x) + w.players.filter((q) => q !== p && Math.abs(q.x - x) < 1 && Math.abs(dist(q) - b.d) < 2).length * 1.2; if (e < m) { m = e; cx = x; cd = b.d; } }); }
      const vx = (cx + p.err[0] - p.x) / chute, vd = (cd + p.err[1] - d) / chute; p.ix = clamp(vx / B.V, -1, 1); p.iz = -clamp(vd / B.V, -1, 1); return;
    }
    if (d < 50) { // gants : on attend entre deux
      const xb = clamp(p.x, -0.6, 0.9); if (d < 32.5) return vers(clamp(p.x, -0.9, 0.9), 33.4); const i = GANTS.findIndex((g) => g + 0.3 > d); if (i < 0) return vers(xb, 51); const reste = GANTS[i] - d, V = B.V * p.pace;
      if (p.sait[i] && reste < 1.5 && reste > 0.72) { let danger = false; for (let u = Math.max(0, (reste - 0.85) / V - 0.05); u < (reste + 0.85) / V + 0.08; u += 0.04) if (gant(i, t + u).e > 0.4) danger = true; if (danger) { p.iz = reste < 1 ? 0.4 : 0; return; } }
      return vers(xb, 51);
    }
    if (d < 67.6) { // rouleaux-brosses
      p.lane ??= ROULEAUX.reduce((a, x) => (Math.abs(x - p.x) + rnd(1.5) < Math.abs(a - p.x) ? x : a), 99); const c = p.lane; if (d < 55.6) { if (Math.abs(p.x - c) > 0.45 && d > 54.2) return vers(c, d + 0.4); return vers(c, 56.4); }
      const j = ROULEAUX.indexOf(c), v = roule(j, t - 0.12 - nul * 0.16); p.ix = clamp(-v / B.V * (1 + p.pas * 0.7) + (c + p.pas * 0.6 - p.x) * 0.55, -1, 1); p.iz = -Math.sqrt(1 - Math.min(0.8, p.ix ** 2)); return;
    }
    if (d < 88.6) { // savon rond
      if (d < 72.2) { vers(p.cote * 2.2, 74); if (p.grounded && d > 72 - p.elan * 0.8) p.press = 1; return; }
      if (d < SAVON.d + 0.3) vers(p.cote * 3.4, SAVON.d + 1.6); else { vers(p.cote * 1.8, 90); if (p.grounded && d < 88 && Math.hypot(p.x, d - SAVON.d) > SAVON.r - 0.15 - p.elan * 0.5) p.press = 1; }
      const a = Math.atan2(d - SAVON.d, p.x); if (p.grounded && d < 84.4 && Math.hypot(p.x, d - SAVON.d) < SAVON.r) for (const q of [0, Math.PI]) { const m2 = p.x ** 2 + (d - SAVON.d) ** 2, rel = vBrosse(t) - (-p.x * p.vz - (d - SAVON.d) * p.vx) / m2, e = tour(a - brosse(t) - q) / rel; if (e > 0 && e < 0.36 + p.tort) { p.press = 1; p.tort = wobble(0.03 + nul * 0.17); } } return;
    }
    // Pente : on saute par-dessus le papier, ou on l'évite.
    p.lane = p.lane === null || Math.abs(p.lane) > 5 ? clamp(p.x, -3.5, 3.5) : p.lane; vers(clamp(p.x * 0.96, -4, 4), 121); if (d > 116) return vers(clamp(p.x, -3, 3), 123);
    if (d > 92) for (const o of papiers(t, w.players.length)) { const e = (o.d - d) / (PAPIER.V + B.V * 0.7); if (Math.abs(o.x - p.x) < PAPIER.W + 0.5 && e > 0 && e < 0.33 + p.tort * 0.8 && p.grounded && !o.h) { p.press = 1; p.tort = wobble(0.03 + nul * 0.17); } }
    if (p.recharge <= 0 && Math.random() < 0.004 * (1 + p.skill) && this.cible(w, p)) p.frappe = 1;
  },
  // t : heure ; e : [joueur, état (0 en course, 1 dans l'eau, 2 arrivé), point de passage, recharge du coup de 1 à 0, protégé, distance] ; a : arrivés, dans l'ordre ; r : secondes restantes après la première arrivée, ou -1 ; g : scène de victoire, en secondes, ou -1 ; m : meilleur.
  extra(w) {
    const r = (v) => Math.round(v * 100) / 100, m = w.fin === null ? 0 : [...w.players].sort((a, b) => this.valeur(w, b) - this.valeur(w, a))[0].pid;
    return { t: +w.t.toFixed(3), e: w.players.map((p) => [p.pid, p.etat, p.cp, r(p.recharge / K.RECHARGE), p.repit > 0 ? 1 : 0, r(clamp(dist(p), B.DEBUT, B.LIGNE)), p.grounded ? 1 : 0]), a: w.arrives, r: w.arrives.length && w.fin === null ? r(w.limite - w.t) : -1, g: w.fin === null ? -1 : r(w.t - w.fin), m };
  },
};

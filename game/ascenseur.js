// Ascenseur pour les gros gaz, chacun pour soi : papy lâche des nuages, on les souffle sur les autres à l'éventail. À chaque étage, la personne qui pue le plus est virée.
import { ASCENSEUR as K, ETAGES, MANCHES, montee, vires, departs } from '../shared/ascenseur.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, ecart = (a) => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
export const ascenseur = {
  time: 120, fixed: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, l = departs(n).sort(() => Math.random() - 0.5); w.fin = -1; w.age = 0; w.etage = 0; w.ding = -1; w.reste = montee(n, 0); w.duree = w.reste; w.vires = []; w.nuages = []; w.numero = 0; w.sortis = 0; w.papy = { x: 0, z: 0, ang: 0, vers: [0, 0], attend: 0.6 }; w.vagues = []; w.vague = K.VAGUE[0]; w.pousse = 0; w.themes = ETAGES.map((_, i) => i).sort(() => Math.random() - 0.5);
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vy: 0, vz: 0, ang: Math.atan2(-l[i][0], -l[i][1]), pue: 0, souffle: 0, plan: null, rang: 0, veut: false }));
  },
  support: () => true, valeur: (w, p) => (w.players.length === 2 ? p.score : p.alive ? 1e6 : p.rang), la: (w) => w.players.filter((p) => p.alive),
  action(w, p) { if (w.fin < 0 && w.ding < 0) p.veut = true; },
  coup(w, p) { if (w.fin < 0 && w.ding < 0 && p.y === 0) { p.vy = K.SAUT[0]; p.y = 0.01; w.fx.push(['saut', r2(p.x), r2(p.z), p.pid]); } }, // deuxième bouton : sauter par-dessus un nuage ou la vague
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; } w.age += dt; if (w.ding >= 0) return this.arret(w, dt);
    const l = this.la(w); for (const p of l) this.bouge(w, p, dt); this.vieux(w, dt); this.gaz(w, dt); this.vagues(w, dt);
    for (const p of l) { let d = 0; if (p.y < K.ENJAMBE) for (const g of w.nuages) { const e = Math.hypot(g.x - p.x, g.z - p.z), r = this.taille(g); if (e < r + 0.2) d += K.PUE * (0.6 + 0.5 * g.r) * (1 - e / (r + 0.2) * 0.45); } p.pue = d ? p.pue + Math.min(0.75, d) * dt : Math.max(0, p.pue - K.RESPIRE * dt); p.dedans = d > 0; }
    if ((w.reste -= dt) <= 0) this.sonne(w);
  },
  taille: (g) => g.r * Math.min(1, g.age * 2.5) * Math.min(1, (K.VIE - g.age) * 0.8),
  bouge(w, p, dt) {
    const m = Math.hypot(p.ix, p.iz), k = Math.min(1, dt * 12); p.vx += (p.ix * K.COURT - p.vx) * k; p.vz += (p.iz * K.COURT - p.vz) * k; if (m > 0.2 && p.souffle < K.RECHARGE - 0.18) p.ang = Math.atan2(p.ix, p.iz); p.x += p.vx * dt; p.z += p.vz * dt; if (p.y > 0) { p.vy -= K.SAUT[1] * dt; p.y = Math.max(0, p.y + p.vy * dt); } p.souffle = Math.max(0, p.souffle - dt);
    if ((p.veut || p.held) && !p.souffle) this.evente(w, p); p.veut = false; this.place(w, p);
  },
  // Un coup d'éventail : il se tourne vers le nuage presque en face, puis pousse nuages et voisins.
  evente(w, p) {
    let but = null; for (const g of w.nuages) { const d = Math.hypot(g.x - p.x, g.z - p.z), a = Math.atan2(g.x - p.x, g.z - p.z); if (d > 0.25 && d < K.SOUFFLE && ecart(a - p.ang) < 0.95 && (!but || d < but.d)) but = { d, a }; } if (but) p.ang = but.a; p.souffle = K.RECHARGE;
    for (const g of w.nuages) { const dx = g.x - p.x, dz = g.z - p.z, d = Math.hypot(dx, dz) || 0.01, dedans = d < g.r * 0.7; if (d < K.SOUFFLE + g.r * 0.4 && (dedans || ecart(Math.atan2(dx, dz) - p.ang) < K.ANGLE + g.r / d * 0.35)) { const f = K.FORCE * (1.15 - 0.55 * d / K.SOUFFLE); g.vx = Math.sin(p.ang) * f * 0.6 + dx / d * f * 0.4; g.vz = Math.cos(p.ang) * f * 0.6 + dz / d * f * 0.4; } }
    for (const q of this.la(w)) if (q !== p) { const dx = q.x - p.x, dz = q.z - p.z, d = Math.hypot(dx, dz) || 0.01; if (d < 2.2 && ecart(Math.atan2(dx, dz) - p.ang) < K.ANGLE) { q.vx += dx / d * 3.5; q.vz += dz / d * 3.5; } } w.fx.push(['vent', r2(p.x), r2(p.z), p.pid, r2(p.ang)]);
  },
  place(w, a) {
    for (const b of w.players) if (b !== a && b.alive) { const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m > 0) { a.x -= dx / d * m / 2; a.z -= dz / d * m / 2; b.x += dx / d * m / 2; b.z += dz / d * m / 2; } }
    const o = w.papy, dx = a.x - o.x, dz = a.z - o.z, d = Math.hypot(dx, dz) || 0.01, m = K.RP + K.RJ; if (d < m) { a.x = o.x + dx / d * m; a.z = o.z + dz / d * m; } a.x = clamp(a.x, -K.CABINE[0] + K.RJ, K.CABINE[0] - K.RJ); a.z = clamp(a.z, -K.CABINE[1] + K.RJ, K.CABINE[1] - K.RJ);
  },
  // Papy trottine, tourne le dos à quelqu'un, et se soulage.
  vieux(w, dt) {
    const o = w.papy, dx = o.vers[0] - o.x, dz = o.vers[1] - o.z, d = Math.hypot(dx, dz);
    if (w.pousse > 0) { if ((w.pousse -= dt) <= 0) { w.pousse = 0; w.vagues.push({ n: ++w.numero, x: o.x, z: o.z, r: 0.6, pris: [] }); w.fx.push(['vague', r2(o.x), r2(o.z)]); } return; } // il pousse, tout rouge, puis la vague part
    if ((w.vague -= dt) <= 0) { w.vague = K.VAGUE[1] + K.VAGUE[2]; w.pousse = K.VAGUE[2]; w.fx.push(['pousse', r2(o.x), r2(o.z)]); return; }
    if (d > 0.2) { o.x += dx / d * K.PAPY * dt; o.z += dz / d * K.PAPY * dt; const e = Math.atan2(dx, dz) - o.ang; o.ang += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 5); } else o.vers = [rnd(-5.2, 5.2), rnd(-2.9, 2.9)];
    if ((o.attend -= dt) <= 0) { const a = o.ang + Math.PI + rnd(-0.8, 0.8), r = K.GROS[0] + K.GROS[1] * w.etage + rnd(-0.08, 0.12); o.attend = K.CADENCE[0] * K.CADENCE[1] ** w.etage * rnd(0.8, 1.2) * (this.la(w).length > 5 ? 0.8 : 1); w.nuages.push({ n: ++w.numero, x: o.x + Math.sin(a) * 0.7, z: o.z + Math.cos(a) * 0.7, vx: Math.sin(a) * 3.4, vz: Math.cos(a) * 3.4, r, age: 0 }); if (w.nuages.length > K.MAX) w.nuages.shift(); w.fx.push(['prout', r2(o.x), r2(o.z), r2(a), r2(r)]); }
  },
  // La vague : un anneau de gaz au ras du sol, parti de papy. On saute, ou on pue.
  vagues(w, dt) {
    for (const v of w.vagues) { v.r += K.VAGUE[3] * dt; for (const p of this.la(w)) if (!v.pris.includes(p.pid) && Math.abs(Math.hypot(p.x - v.x, p.z - v.z) - v.r) < K.VAGUE[4] + 0.12) { if (p.y < K.ENJAMBE) { v.pris.push(p.pid); p.pue += K.VAGUE[5]; w.fx.push(['touche', r2(p.x), r2(p.z), p.pid]); } else if (!v.pris.includes(-p.pid)) { v.pris.push(-p.pid); w.fx.push(['esquive', r2(p.x), r2(p.z), p.pid]); } } }
    w.vagues = w.vagues.filter((v) => v.r < 16);
  },
  gaz(w, dt) { const f = Math.exp(-1.35 * dt), l = this.la(w); for (const g of w.nuages) { g.age += dt; let q = null; for (const p of l) { const d = Math.hypot(p.x - g.x, p.z - g.z); if (!q || d < q.d) q = { p, d }; } if (q && q.d > 0.2 && g.age > 0.5) { g.vx += (q.p.x - g.x) / q.d * K.ATTIRE * dt; g.vz += (q.p.z - g.z) / q.d * K.ATTIRE * dt; } g.vx = g.vx * f + Math.sin(w.age * 0.9 + g.n * 2) * 0.5 * dt; g.vz = g.vz * f + Math.cos(w.age * 0.7 + g.n * 3) * 0.5 * dt; g.x += g.vx * dt; g.z += g.vz * dt; const X = K.CABINE[0] - 0.4, Z = K.CABINE[1] - 0.4; if (Math.abs(g.x) > X) { g.x = Math.sign(g.x) * X; g.vx *= -0.65; } if (Math.abs(g.z) > Z) { g.z = Math.sign(g.z) * Z; g.vz *= -0.65; } } w.nuages = w.nuages.filter((g) => g.age < K.VIE); },
  sonne(w) { const l = this.la(w).sort((a, b) => b.pue - a.pue || Math.random() - 0.5), duel = w.players.length === 2; w.vires = l.slice(0, duel ? 1 : Math.min(l.length - 1, vires(l.length))).map((p) => p.pid); w.ding = 0; w.coup = false; w.vagues = []; w.pousse = 0; w.vague = K.VAGUE[0]; for (const p of l) { p.vx = p.vy = p.vz = p.y = 0; p.plan = null; } w.fx.push(['ding', 0, 0, w.themes[w.etage % 6]]); },
  arret(w, dt) {
    w.ding += dt; w.nuages = w.nuages.filter((g) => (g.age += dt * 2.2) < K.VIE); const duel = w.players.length === 2;
    if (!w.coup && w.ding >= K.VIRE) { w.coup = true; for (const pid of w.vires) { const p = w.players.find((q) => q.pid === pid); if (!duel) p.alive = false; p.rang = ++w.sortis; w.fx.push(['vire', r2(p.x), r2(p.z), pid]); } for (const p of w.players) if (!w.vires.includes(p.pid) && p.alive) p.score++; }
    if (w.ding < K.DING) return; const l = this.la(w); if (duel ? w.players.some((p) => p.score >= MANCHES) : l.length <= 1) { w.fin = 0; w.fx.push(['fin', 0, 0]); return; }
    w.ding = -1; w.etage++; w.reste = w.duree = montee(w.players.length, w.etage); for (const p of l) { if (w.vires.includes(p.pid)) { p.x = 0; p.z = 1 - K.CABINE[1]; p.pue = 0; } else p.pue = duel ? 0 : Math.min(1, p.pue) * 0.3; } w.vires = []; w.papy.attend = 0.5; w.fx.push(['monte', 0, 0, w.etage]);
  },
  bot(w, p, dt) {
    p.ix = p.iz = 0; p.held = false; if (w.fin >= 0 || w.ding >= 0) return; const s = Math.min(1.1, p.skill), o = p.plan ??= { attend: rnd(0, 0.8), cap: rnd(0, 6.28), change: 0, reagit: rnd(0.05, 0.7 - s * 0.5) }; let sx = 0, sz = 0, pres = null;
    for (const g of w.nuages) { const dx = p.x - g.x - g.vx * 0.2 * s, dz = p.z - g.z - g.vz * 0.2 * s, d = Math.hypot(dx, dz) || 0.01, r = this.taille(g); const garde = 0.35 + s * 0.6; if (d < r + garde) { const f = (r + garde - d) * (0.7 + s * 0.9); sx += dx / d * f; sz += dz / d * f; } const e = Math.hypot(g.x - p.x, g.z - p.z); if (e < K.SOUFFLE * 0.85 && g.age > 0.25 && (!pres || e < pres.e)) pres = { g, e }; }
    for (const v of w.vagues) { const d = Math.hypot(p.x - v.x, p.z - v.z) - v.r; if (d > 0 && d < 3 && o.vue !== v.n) { o.vue = v.n; o.saute = Math.random() < 0.3 + s * 0.62 ? rnd(0.95, 1.7) + (1 - s) * rnd(-0.9, 0.9) : -9; } if (o.vue === v.n && d > 0 && d < o.saute && p.y === 0) { p.frappe = 1; o.saute = -9; } }
    if ((o.change -= dt) <= 0) { o.change = rnd(0.5, 1.4); o.cap += rnd(-1.4, 1.4); } sx += Math.sin(o.cap) * 0.45; sz += Math.cos(o.cap) * 0.45; const X = K.CABINE[0] - 1.1, Z = K.CABINE[1] - 1; sx -= Math.max(0, Math.abs(p.x) - X) * Math.sign(p.x) * 1.6; sz -= Math.max(0, Math.abs(p.z) - Z) * Math.sign(p.z) * 1.6; const dx = p.x - w.papy.x, dz = p.z - w.papy.z, d = Math.hypot(dx, dz) || 0.01; if (d < 2.4) { sx += dx / d * 0.8; sz += dz / d * 0.8; }
    const m = Math.hypot(sx, sz), v = 0.55 + 0.45 * Math.min(1, s); if (m > 0.3) { p.ix = sx / m * v; p.iz = sz / m * v; }
    if (pres && !p.souffle && (o.attend -= dt) <= 0) { const a = Math.atan2(pres.g.x - p.x, pres.g.z - p.z), proie = this.la(w).some((q) => q !== p && ecart(Math.atan2(q.x - p.x, q.z - p.z) - a) < 0.6); if (proie || pres.e < 1.7 || Math.random() < 0.3) { const e = a + rnd(-1, 1) * (1.15 - s) * 1.1; p.ang = e; p.press = 1; } o.attend = rnd(0.1, 1.5 - s * 1.2); }
  },
  // t : temps ; e : étage ; h : décor derrière les portes ; r : temps avant le DING ; f : fraction restante ; d : temps depuis le DING ou -1 ; u : vagues [x, z, rayon] ; p : papy pousse, 0 à 1 ; v : numéros des virés ; o : papy [x, z, direction] ; n : nuages [numéro, x, z, taille] ; j : [numéro, puanteur, éventail, dans un nuage, étages tenus] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), e: w.etage, h: w.themes[w.etage % 6], r: r2(Math.max(0, w.reste)), f: r2(Math.max(0, w.reste / w.duree)), d: r2(w.ding), v: w.vires, u: w.vagues.map((v) => [r2(v.x), r2(v.z), r2(v.r)]), p: w.pousse > 0 ? r2(1 - w.pousse / K.VAGUE[2]) : 0, o: [r2(w.papy.x), r2(w.papy.z), r2(w.papy.ang)], n: w.nuages.map((g) => [g.n, r2(g.x), r2(g.z), r2(this.taille(g))]), j: w.players.map((p) => [p.pid, r2(p.pue), p.souffle > K.RECHARGE - 0.25 ? 1 : 0, p.dedans ? 1 : 0, p.score]), g: r2(w.fin) }; },
};

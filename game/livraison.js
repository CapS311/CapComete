// Livraison Express, en équipes : par paires, un porteur traverse l'usine avec une pile de colis en équilibre pendant que son ouvreur lui ouvre les portes, rattrape les colis et gêne l'équipe d'en face. Les rôles s'échangent à la mi-temps.
// Chaque paire compte deux équipiers : un robot de l'usine complète les paires incomplètes, donc le jeu se joue de 2 à 8.
import { LIVRAISON as K, COTE, VERT, DORE, ROUGE, POINTS, bord, sens, surTapis, rouleau, piston } from '../shared/livraison.js';
import { clamp, pick, rnd, split } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), abs = Math.abs, COLONNE = 0.6; // demi-largeur d'un porteur face à une porte
const vide = (o) => Object.assign(o, { l: [0, 0], v: [0, 0], parfait: true });
const pile = () => [VERT, ...(Math.random() < 0.3 ? [VERT, ROUGE] : [VERT, VERT])];

export const livraison = {
  time: K.DUREE + K.GEL + K.OR + K.FIN + 2, teams: true, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    split(w); Object.assign(w, { age: 0, fin: -1, gel: 0, mi: false, subite: false, h: 0, n: [0, 0], portes: [0, 1].map(() => K.PORTES.map(() => ({ t: 0, o: 0 }))), recharge: [0, 0], suite: [0, 0], vent: [0, 0], caisses: [], sol: [], oid: 0, dore: -1, dores: 0, robots: [], paires: [] });
    const eq = [0, 1].map((t) => w.players.filter((p) => p.team === t).sort(() => Math.random() - 0.5)), k = Math.max(...eq.map((l) => l.length)) > 2 ? 2 : 1;
    for (const t of [0, 1]) for (let i = 0; i < k; i++) {
      const duo = [eq[t][i], eq[t][i + k]].map((p) => p ?? this.robot(w, t)); if (duo[0].robot && !duo[1].robot) duo.reverse(); // un joueur seul commence porteur
      const q = vide({ team: t, porteur: duo[0], ouvreur: duo[1], pile: pile(), tube: 0, turbo: 0, prime: false, passe: 0, porte: -1 }); w.paires.push(q);
      duo.forEach((p, j) => Object.assign(p, { q, x: j ? K.DEPART + 1.6 + i * 1.5 : K.DEPART + i * 0.5, z: COTE[t] * (j ? 4.6 : k === 1 ? 2.1 : 1.4 + i * 1.4), ang: Math.PI / 2, vx: 0, vz: 0, tapis: 0, choc: 0, plan: null, e: p.e ?? [0, 0] }));
    }
    w.acteurs = [...w.players, ...w.robots];
  },
  robot(w, team) { const p = { pid: -1 - w.robots.length, robot: true, auto: true, team, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, ang: 0, ix: 0, iz: 0, press: 0, held: false, alive: true, stun: 0, score: 0, skill: 0.75 }; w.robots.push(p); return p; },
  support: () => true,
  porte: (p) => p.q.porteur === p,
  // Les deux équipiers changent de rôle ; la pile et le colis tenu suivent le rôle.
  echange(q) { [q.porteur, q.ouvreur] = [q.ouvreur, q.porteur]; for (const p of [q.porteur, q.ouvreur]) { p.plan = null; p.held = false; p.press = 0; } },

  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    if (w.gel > 0) { w.gel -= dt; return; }
    w.age += dt; w.h += dt * K.ROULEAU[w.mi ? 4 : 3];
    if (!w.mi && w.age >= K.MI) { w.mi = true; w.gel = K.GEL; w.fx.push(['gong', 0, 0]); for (const q of w.paires) { const a = q.porteur, b = q.ouvreur; for (const c of ['x', 'y', 'z', 'ang']) [a[c], b[c]] = [b[c], a[c]]; this.echange(q); for (const p of [a, b]) Object.assign(p, { vx: 0, vz: 0, vy: 0, tapis: 0, stun: 0 }); q.v = [0, 0]; } return; }
    for (const p of w.robots) { p.stun = Math.max(0, p.stun - dt); this.bot(w, p, dt); if (p.press && p.stun <= 0) this.action(w, p); p.press = 0; }
    this.machines(w, dt); for (const p of w.acteurs) this.bouge(w, p, dt); this.ecarte(w); for (const q of w.paires) this.equilibre(w, q, dt); this.colis(w, dt);
    for (const p of w.players) p.score = w.n[p.team];
    if (w.age >= K.DUREE) this.siffle(w);
  },
  siffle(w) {
    if (w.n[0] === w.n[1]) { if (!w.subite) { w.subite = true; w.fx.push(['subite', 0, 0]); } if (w.age < K.DUREE + K.OR) return; const loin = [0, 1].map((t) => Math.max(...w.paires.filter((q) => q.team === t).map((q) => q.porteur.x))), t = loin[0] === loin[1] ? pick([0, 1]) : loin[0] > loin[1] ? 0 : 1; w.n[t]++; for (const p of w.players) p.score = w.n[p.team]; } // toujours à égalité : le porteur le plus avancé l'emporte
    w.fin = 0; w.fx.push(['fin', 0, 0, w.n[0] > w.n[1] ? 0 : 1]);
  },

  machines(w, dt) {
    for (const t of [0, 1]) {
      w.recharge[t] = Math.max(0, w.recharge[t] - dt); w.vent[t] = Math.max(0, w.vent[t] - dt);
      w.portes[t].forEach((d, i) => { const avant = d.o; d.t = Math.max(0, d.t - dt); if (d.t <= 0 && w.acteurs.some((p) => p.team === t && abs(p.x - K.PORTES[i]) < 0.85 && abs(p.z) < 3.6 && d.o > 0.5)) d.t = 0.05; d.o = clamp(d.o + (d.t > 0 ? dt * 6 : -dt * 7), 0, 1); if (avant > 0 && d.o === 0) w.fx.push(['claque', K.PORTES[i], COTE[t] * 2, i]); });
    }
    for (const c of w.caisses) { c.t += dt; if (c.t > 0.35) c.z += K.CAISSE * dt; } w.caisses = w.caisses.filter((c) => c.z < 3.4);
    const k = Math.floor(w.age / K.DORE); if (k > w.dores && w.age < K.DUREE) { w.dores = k; if (w.dore < 0) { w.dore = Math.floor(Math.random() * K.PLACES.length); w.fx.push(['dore', K.PLACES[w.dore], 0]); } }
  },
  bouge(w, p, dt) {
    const q = p.q, porteur = this.porte(p), s = COTE[p.team]; p.choc = Math.max(0, p.choc - dt); if (porteur && q.tube > 0) { p.vx = p.vz = p.tapis = 0; return; }
    const [vmax, nerf] = porteur ? K.PORTEUR : K.OUVREUR, v = p.stun > 0 ? 0 : (porteur && p.held ? K.POSE : vmax) * (porteur && q.turbo > 0 ? K.TURBO[0] : 1) * (porteur && w.vent[p.team] > 0 && p.x > 3.6 && p.x < 8 ? 0.45 : 1), k = Math.min(1, dt * (p.stun > 0 ? 3 : nerf));
    const ax = p.vx + p.tapis, az = p.vz; p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; if (p.stun <= 0 && Math.hypot(p.ix, p.iz) > 0.2) { const a = Math.atan2(p.ix, p.iz) - p.ang; p.ang += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * (porteur ? 7 : 13)); }
    const m = abs(p.z), roule = surTapis(p.x) && m < 3.6 && p.y < 0.1 ? sens(w.age, m > K.TAPIS[4] ? 1 : 0) * K.TAPIS[2] : 0; p.tapis += (roule - p.tapis) * Math.min(1, dt * 5);
    let x = clamp(p.x + (p.vx + p.tapis) * dt, ...K.LONG), z = m + p.vz * s * dt; // z compté depuis le muret
    const haut = porteur ? bord(x) : K.PASSERELLE[1]; if (z > haut) z = porteur ? Math.max(haut, z - 9 * dt) : haut; if (z < K.COULOIR[0]) z = K.COULOIR[0];
    if (m < 3.7) K.PORTES.forEach((d, i) => { if (w.portes[p.team][i].o > 0.55) return; const c = p.x < d ? -1 : 1, mur = d + c * COLONNE; if ((x - mur) * c >= 0) return; const vite = abs(p.vx + p.tapis); x = mur; p.vx = -p.vx * 0.3; if (porteur && vite > 2.4 && p.choc <= 0) this.choc(w, p, c * 2.4, 0); });
    p.x = x; p.z = z * s; if (p.y > 0 || p.vy > 0) { p.vy -= 17 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = 0; }
    // Obstacles : rouleau et caisses, que l'on saute ; piston, que l'on contourne
    if (p.choc <= 0 && p.y < 0.38) {
      const zr = rouleau(w.h); if (abs(x - K.ROULEAU[0]) < 0.78 && abs(z - zr) < 0.72) this.choc(w, p, x < K.ROULEAU[0] ? -3 : 3, 0);
      else if (w.caisses.some((c) => c.team === p.team && c.t > 0.35 && abs(c.x - x) < 0.85 && abs(c.z - z) < 0.8)) this.choc(w, p, -2.5, s * 1.5);
    }
    const e = piston(w.h); if (p.choc <= 0 && e > 0.3 && abs(x - K.PISTON[0]) < 0.75 && z > 3.6 - K.PISTON[1] * e - 0.4 && z < 3.7) this.choc(w, p, -1, -s * 3.5);
    if (porteur) p.acc = [clamp((p.vx + p.tapis - ax) / dt, -16, 16), clamp((p.vz - az) / dt, -16, 16)];
  },
  // Percuté : le porteur perd le colis du haut, cassé ; l'ouvreur est seulement sonné.
  choc(w, p, vx, vz) {
    p.choc = 1.3; p.stun = Math.max(p.stun, 0.5); p.vx = vx; p.vz = vz; p.held = false; w.fx.push(['choc', r2(p.x), r2(p.z), p.pid]); if (!this.porte(p)) return;
    const q = p.q, c = q.pile.pop(); if (c === undefined) return; q.parfait = false; w.fx.push([c === ROUGE ? 'boum' : 'casse', r2(p.x), r2(p.z), c, q.pile.length]); q.v[0] += vx * 0.25; q.v[1] += vz * 0.25; if (c === ROUGE && q.pile.length) this.tombe(w, q); if (!q.pile.length && q.tube <= 0) q.tube = K.TUBE;
  },
  ecarte(w) {
    const l = w.acteurs.filter((p) => !(this.porte(p) && p.q.tube > 0)); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j]; if (a.team !== b.team) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = 0.85 - d; if (m <= 0) continue; const pa = this.porte(a), pb = this.porte(b), ka = pa === pb ? 0.5 : pa ? 0 : 1; a.x -= dx / d * m * ka; a.z -= dz / d * m * ka; b.x += dx / d * m * (1 - ka); b.z += dz / d * m * (1 - ka); // un ouvreur s'écarte du porteur, jamais l'inverse
    }
  },
  // La pile penche à l'opposé de l'élan, et traîne derrière le porteur tant qu'il court. Peu inclinée, elle se redresse ; au-delà, elle bascule, sauf si l'on repart du côté où elle tombe : reculer la ramène vers l'avant.
  equilibre(w, q, dt) {
    q.passe = Math.max(0, q.passe - dt); const p = q.porteur; if (q.tube > 0) { const a = q.tube; q.tube -= dt; if (a > 0.5 && q.tube <= 0.5) Object.assign(p, { x: K.DEPART, z: COTE[q.team] * rnd(1.4, 2.8), y: 0, vy: 0, vx: 0, vz: 0, ang: Math.PI / 2, stun: 0, plan: null }); if (q.tube <= 0) { q.tube = 0; vide(q).pile = pile(); q.turbo = q.prime ? K.TURBO[1] : 0; q.prime = false; w.fx.push(['charge', r2(p.x), r2(p.z), q.turbo > 0 ? 1 : 0]); } return; }
    q.turbo = Math.max(0, q.turbo - dt); if (!q.pile.length) return; const n = q.pile.length, [lx, lz] = q.l, m = Math.hypot(lx, lz), acc = p.acc ?? [0, 0], instable = q.pile.includes(ROUGE) ? 1.8 : 1, lache = 0.13, haut = 0.7 + n * 0.1, souffle = w.vent[q.team] > 0 && p.x > 3.6 && p.x < 8 ? 5.2 : 0;
    for (const i of [0, 1]) {
      const l = q.l[i], pousse = m < lache ? -7 * l : K.BASCULE * (l - l / m * lache) * haut; let f = -haut * (K.ELAN * acc[i] + K.TRAINE * (i ? p.vz : p.vx)) + pousse - 2.1 * q.v[i] + Math.sin(w.age * (2.1 + i * 0.8) + p.pid * 2 + i) * 0.35 * instable + (i ? COTE[q.team] * souffle : 0) + (p.e?.[i] ?? 0) * 8; if (p.held && p.stun <= 0) f += -17 * l - 5 * q.v[i]; q.v[i] += f * dt;
    }
    q.l[0] += q.v[0] * dt; q.l[1] += q.v[1] * dt; if (Math.hypot(...q.l) > K.ANGLE) this.tombe(w, q);
  },
  tombe(w, q) {
    const p = q.porteur, s = COTE[q.team], c = q.pile.pop(), a = Math.atan2(q.l[0], q.l[1]), x = clamp(p.x + Math.sin(a) * 1.3, K.LONG[0], K.LONG[1]), z = clamp(abs(p.z) + Math.cos(a) * s * 1.3, K.COULOIR[0], bord(x) + 0.2) * s; q.parfait = false; q.l = q.l.map((v) => v * 0.25); q.v = [0, 0];
    if (c === ROUGE) { w.fx.push(['boum', r2(x), r2(z), c, q.pile.length]); for (const o of w.acteurs) if (o.team === q.team && dist(o, { x, z }) < 1.7) { o.stun = Math.max(o.stun, 0.5); } if (q.pile.length) q.v = [-Math.sin(a) * 1.6, -Math.cos(a) * 1.6]; } else { w.sol.push({ id: ++w.oid, c, x, z, t: K.SOL, team: q.team }); w.fx.push(['tombe', r2(x), r2(z), c]); }
    if (!q.pile.length) q.tube = K.TUBE;
  },
  colis(w, dt) {
    for (const o of w.sol) { o.t -= dt; const m = abs(o.z); if (surTapis(o.x)) o.x += sens(w.age, m > K.TAPIS[4] ? 1 : 0) * K.TAPIS[2] * dt; if (o.t <= 0) w.fx.push(['casse', r2(o.x), r2(o.z), o.c, 0]); }
    for (const q of w.paires) {
      const p = q.ouvreur, c = q.porteur;
      if (q.porte < 0 && p.stun <= 0) { const o = w.sol.find((s) => s.t > 0 && s.t < K.SOL - 0.25 && s.team === q.team && dist(s, p) < 0.95); if (o) { q.porte = o.c; o.t = 0; w.fx.push(['ramasse', r2(p.x), r2(p.z), o.c, p.pid]); } else if (w.dore >= 0 && dist({ x: K.PLACES[w.dore], z: 0 }, p) < 1.35) { w.dore = -1; q.porte = DORE; w.fx.push(['ramasse', r2(p.x), r2(p.z), DORE, p.pid]); } }
      if (q.porte >= 0) { const b = w.paires.find((r) => r.team === q.team && r.tube <= 0 && r.pile.length && r.pile.length < K.MAX && dist(r.porteur, p) < 1.3); if (b) { b.pile.push(q.porte); b.v[0] += rnd(-0.3, 0.3); w.fx.push(['pose', r2(b.porteur.x), r2(b.porteur.z), q.porte]); q.porte = -1; } }
      if (q.tube <= 0 && q.pile.length && c.x > K.DEPOT) { const pts = q.pile.reduce((s, v) => s + POINTS[v], 0), ok = q.parfait && q.pile.length >= 3; w.n[q.team] += pts; q.prime = ok; w.fx.push(['livre', r2(c.x), r2(c.z), q.team, pts, ok ? 1 : 0, q.pile.join('')]); q.pile = []; q.tube = K.TUBE; }
    }
    w.sol = w.sol.filter((o) => o.t > 0);
  },

  // Bouton d'action : l'ouvreur appuie sur le bouton le plus proche ; le porteur saute s'il a un obstacle devant lui (sinon, maintenir stabilise la pile).
  obstacle: (w, p) => { const z = abs(p.z); return (abs(p.x - K.ROULEAU[0]) < 2 && abs(z - rouleau(w.h)) < 1.7) || w.caisses.some((c) => c.team === p.team && abs(c.x - p.x) < 1.7 && abs(c.z - z) < 2.2); },
  action(w, p) {
    if (w.fin >= 0 || w.gel > 0) return; const saute = () => { if (p.y === 0) { p.vy = 5.6; p.y = 0.01; w.fx.push(['saut', r2(p.x), r2(p.z), p.pid]); } };
    if (this.porte(p)) { if (p.q.tube <= 0 && this.obstacle(w, p)) saute(); return; }
    const i = K.BOUTONS.findIndex(([x, z]) => Math.hypot(p.x - x, abs(p.z) - z) < 1.2); if (i < 0) return saute(); const [x, z] = K.BOUTONS[i], t = p.team, s = COTE[t];
    if (i < 2) { w.portes[t][i].t = K.OUVERTE; w.fx.push(['bouton', x, s * z, i]); return; }
    if (w.recharge[t] > 0) { w.fx.push(['refus', x, s * z]); return; } w.recharge[t] = K.RECHARGE; const v = 1 - t, sorte = w.suite[t]; w.suite[t] = 1 - sorte; w.fx.push(['bouton', x, s * z, 2]); // une bourrasque, puis une caisse
    if (!sorte) { w.vent[v] = K.VENT; w.fx.push(['vent', x, 0, v]); } else { const c = w.paires.filter((q) => q.team === v && q.porteur.x > 2.5 && q.porteur.x < K.PONT[1]).map((q) => q.porteur.x), but = c.length ? Math.max(...c) + 1.2 : x; w.caisses.push({ id: ++w.oid, team: v, x: clamp(but, K.PONT[0] + 0.3, K.PONT[1] - 0.2), z: 0.3, t: 0 }); w.fx.push(['caisse', x, 0, v]); }
  },
  // Deuxième bouton : passe de pile. Impossible à travers une porte fermée.
  coup(w, p) {
    const q = p.q, a = q.porteur, b = q.ouvreur; if (w.fin >= 0 || w.gel > 0 || q.tube > 0 || q.passe > 0) return; const [g, d] = [Math.min(a.x, b.x), Math.max(a.x, b.x)];
    if (dist(a, b) > K.PASSE[0] || b.stun > 0 || K.PORTES.some((x, i) => g < x && x < d && w.portes[q.team][i].o < 0.55)) { w.fx.push(['refus', r2(p.x), r2(p.z)]); return; }
    q.passe = K.PASSE[1]; this.echange(q); q.v[0] += (b.x - a.x) * 0.15; q.v[1] += (b.z - a.z) * 0.1; w.fx.push(['passe', r2(b.x), r2(b.z), b.pid]);
  },

  bot(w, p, dt) {
    p.ix = p.iz = 0; if (w.fin >= 0 || w.gel > 0) { p.held = false; return; } const s = Math.min(1.1, p.skill), c = COTE[p.team], q = p.q, m = abs(p.z), o = p.plan ??= { dans: 0, but: null, arret: rnd(0.15, 0.75) * (1.25 - s) + 0.35, seuil: 0.17 + rnd(0, 0.24) * (1.25 - s), saut: -1, reflexe: rnd(0.1, 0.45) * (1.3 - s) };
    const vers = (x, z, marge = 0.2) => {
      if (!this.porte(p)) { const i = K.PORTES.findIndex((d, j) => (p.x - d) * (x - d) < 0 && w.portes[p.team][j].o < 0.55); if (i >= 0) { if (m < 3.9 && abs(p.x - K.PORTES[i]) < 2.2) x = p.x; z = Math.max(z, 4.3); } } // une porte fermée se contourne par la passerelle
      const dx = x - p.x, dz = z - m, d = Math.hypot(dx, dz); if (d > marge) { p.ix = dx / d; p.iz = dz / d * c; } return d;
    };
    if (this.porte(p)) {
      if (q.tube > 0) { p.held = false; return; } const l = Math.hypot(...q.l); if (p.held ? l < 0.07 : l > o.seuil) p.held = !p.held; let z = 2.1, dx = 1;
      if (p.x < K.TAPIS[1]) z = sens(w.age + o.reflexe * -3, 0) > 0 ? 1.45 : 2.75; else if (p.x > 0.4 && p.x < K.PISTON[0] + 0.7) z = 1.2; else if (p.x > 3) z = 1.6;
      K.PORTES.forEach((d, i) => { const loin = d - COLONNE - p.x; if (loin > -0.1 && loin < 0.5 + o.arret + p.vx * 0.32 && w.portes[p.team][i].o < 0.55) dx = loin > o.arret ? 0.35 : loin < o.arret - 0.25 ? -0.3 : 0; });
      const zr = rouleau(w.h), risque = (x, zz, y) => abs(x - p.x) < 1.55 && x > p.x - 0.5 && abs(zz - m) < y; if (risque(K.ROULEAU[0], zr, 1.15) || w.caisses.some((k) => k.team === p.team && risque(k.x, k.z, 1.6))) { if (o.saut < 0) o.saut = Math.random() < 0.12 * (1.4 - s) ? 9 : o.reflexe * 0.4; if ((o.saut -= dt) <= 0 && p.y === 0) { p.press = 1; o.saut = 0.6; } } else o.saut = -1;
      if (!dx) { p.iz = clamp((z - m) * 1.5, -0.6, 0.6) * c; return; } const dz = clamp((z - m) * 0.9, -0.75, 0.75), n = Math.max(1, Math.hypot(dx, dz)); p.ix = dx / n; p.iz = dz / n * c; return;
    }
    p.held = false; if (q.porte >= 0) { const l = w.paires.filter((r) => r.team === p.team && r.tube <= 0 && r.pile.length && r.pile.length < K.MAX).map((r) => r.porteur).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (l && dist(l, p) < 9) { vers(l.x, abs(l.z), 0.1); return; } }
    const a = q.porteur, i = K.PORTES.findIndex((d) => d - COLONNE + 0.2 > a.x), loin = i < 0 ? 99 : K.PORTES[i] - a.x, urgent = i >= 0 && q.tube <= 0 && loin < 5 && w.portes[p.team][i].t < 0.9;
    if (q.porte < 0 && !(urgent && loin < 2.4)) {
      const f = w.sol.find((k) => k.team === p.team && dist(k, p) / K.OUVREUR[0] < k.t - 0.1 && !w.paires.some((r) => r !== q && r.team === p.team && r.porte < 0 && dist(r.ouvreur, k) < dist(p, k))); if (f && s > 0.25) { vers(f.x, abs(f.z), 0.1); return; }
      if (w.dore >= 0 && !urgent && abs(K.PLACES[w.dore] - p.x) < 4 + s * 7 && !w.paires.some((r) => r !== q && r.team === p.team && dist(r.ouvreur, { x: K.PLACES[w.dore], z: 0 }) < dist(p, { x: K.PLACES[w.dore], z: 0 }))) { vers(K.PLACES[w.dore], 0.9, 0.1); return; }
    }
    if (w.recharge[p.team] <= 0 && !(urgent && loin < 4)) { const v = w.paires.find((r) => r.team !== p.team && r.tube <= 0 && r.porteur.x > 2.4 && r.porteur.x < K.PONT[1] - 0.4); if (v) { if (vers(...K.BOUTONS[2], 0.6) < 1 && v.porteur.x > 4.1 && Math.random() < dt * (3 + s * 8)) p.press = 1; return; } }
    const k = i < 0 ? (a.x < 8 ? 2 : 0) : i; if (vers(...K.BOUTONS[k], 0.5) < 1 && k < 2 && urgent && loin < 2.6 + s && Math.random() < dt * (2.5 + s * 9)) p.press = 1;
  },
  // t : temps ; f : heure de la fin ou -1 ; g : arrêt restant ; m : mort subite ; n : points ; q : paires [équipe, porteur, ouvreur, colis, penche en x, en z, stabilise, tube, turbo, colis tenu] ; r : robots [numéro, x, y, z, angle, sonné] ;
  // d : ouverture des portes ; s : recharges ; k : prochain sabotage ; v : bourrasques subies ; c : caisses [id, équipe, x, z] ; o : colis au sol [id, sorte, x, z, reste] ; b : place du colis doré ; h : tour des machines
  extra(w) { return { t: r2(w.age), f: r2(w.fin), g: r2(Math.max(0, w.gel)), m: w.subite ? 1 : 0, n: [...w.n], q: w.paires.map((q) => [q.team, q.porteur.pid, q.ouvreur.pid, q.pile.join(''), r2(q.l[0]), r2(q.l[1]), q.porteur.held ? 1 : 0, r2(q.tube), r2(q.turbo), q.porte]), r: w.robots.map((p) => [p.pid, r2(p.x), r2(p.y), r2(p.z), r2(p.ang), p.stun > 0 ? 1 : 0]), d: w.portes.map((l) => l.map((d) => r2(d.o))), s: w.recharge.map(r2), k: [...w.suite], v: w.vent.map(r2), c: w.caisses.map((c) => [c.id, c.team, r2(c.x), r2(COTE[c.team] * c.z)]), o: w.sol.map((o) => [o.id, o.c, r2(o.x), r2(o.z), r2(o.t)]), b: w.dore, h: Math.round(w.h * 1000) / 1000 }; },
};

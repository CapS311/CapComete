// Palets givrés : hockey sur glace en équipe. Le premier à 3 buts gagne ; chaque cage est gardée par un manchot.
import { HOCKEY as K, PATINOIRES, patinoire } from '../shared/hockey.js';
import { clamp, pick, rnd, split, steer, wobble } from './utils.js';

const ENGAGE = 0, JEU = 1, BUT = 2, FIN = 3, { CAGE, JOUEUR: J, PALET: P, GARDIEN: G } = K;
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), sens = (t) => (t ? -1 : 1), r2 = (v) => Math.round(v * 100) / 100;
const equipe = (w, t) => w.players.filter((p) => p.team === t), libre = (w) => !w.porteur;
const ligne = (w) => w.X - CAGE.X; // abscisse de la ligne de but

// Garde un point dans la glace, coins arrondis. Renvoie la normale de la bande touchée, ou null.
function bande(w, o, r) {
  const X = w.X - r, Z = w.Z - r, c = K.COIN - r, cx = X - c, cz = Z - c, ax = Math.abs(o.x), az = Math.abs(o.z), sx = Math.sign(o.x) || 1, sz = Math.sign(o.z) || 1;
  if (ax > cx && az > cz) { const dx = ax - cx, dz = az - cz, d = Math.hypot(dx, dz); if (d <= c) return null; o.x = sx * (cx + dx / d * c); o.z = sz * (cz + dz / d * c); return [-sx * dx / d, -sz * dz / d]; }
  if (ax > X) { o.x = sx * X; return [-sx, 0]; }
  if (az > Z) { o.z = sz * Z; return [0, -sz]; }
  return null;
}
// Sort un point d'une cage, par le côté le plus proche.
function cage(w, o, r) {
  const s = Math.sign(o.x) || 1, a = ligne(w) - r, b = ligne(w) + CAGE.P + r, l = w.L + r, x = Math.abs(o.x);
  if (x <= a || x >= b || Math.abs(o.z) >= l) return null;
  const m = Math.min(x - a, b - x, l - Math.abs(o.z));
  if (m === x - a) { o.x = s * a; return [-s, 0]; } if (m === b - x) { o.x = s * b; return [s, 0]; }
  const z = Math.sign(o.z) || 1; o.z = z * l; return [0, z];
}
const rebondir = (o, n, k) => { const v = o.vx * n[0] + o.vz * n[1]; if (v >= 0) return 0; o.vx -= (1 + k) * v * n[0]; o.vz -= (1 + k) * v * n[1]; return -v; };

function placer(w) {
  for (const t of [0, 1]) equipe(w, t).forEach((p, i, L) => {
    const s = sens(t), centre = i === 0; // le premier va à l'engagement, les autres en éventail derrière lui
    Object.assign(p, { x: -s * (centre ? 1.5 : 3.4 + (i % 2) * 1.4), z: centre ? 0 : (i - L.length / 2) * Math.min(3.2, 2 * w.Z / L.length), vx: 0, vz: 0, ang: s * Math.PI / 2, arme: 0, elan: 0, stun: 0, repit: 0, perdu: 0, recharge: 0, reprise: -9, but: null, pense: 0 });
  });
  w.palet = { x: 0, z: 0, vx: 0, vz: 0, pour: 0, de: 0 }; w.porteur = null; w.tenue = 0; w.gardiens.forEach((g) => { g.z = 0; g.vu = 0; g.arret = 0; });
}
function prendre(w, p) { w.porteur = p; w.tenue = 0; w.palet.pour = 0; w.palet.vx = w.palet.vz = 0; p.lance = p.auto ? rnd(0.15, 0.5) : 0; }
function lacher(w, p, vx, vz) { Object.assign(w.palet, { vx, vz, pour: 0, de: p.pid }); w.porteur = null; p.perdu = 0.35; p.arme = 0; }

// Un tir part devant soi ; s'il est à peu près tourné vers la cage adverse, il vise dedans.
function tirer(w, p, force) {
  const s = sens(p.team), but = s * ligne(w), o = w.palet, dx = but - o.x, F = K.TIR; let a = p.ang;
  if (dx * s > 0.3) {
    const vers = Math.atan2(dx, -o.z), ecart = Math.abs(Math.atan2(Math.sin(a - vers), Math.cos(a - vers)));
    if (p.auto && p.cible != null) a = Math.atan2(dx, p.cible - o.z);
    else if (ecart < F.VISEE) { const m = w.L - 0.22, pente = Math.cos(a) / Math.max(0.2, Math.sin(a) * s); a = Math.atan2(dx, clamp(o.z + pente * Math.abs(dx), -m, m) - o.z); }
  }
  const v = F.MIN + (F.MAX - F.MIN) * force; p.ang = a; p.cible = null; lacher(w, p, Math.sin(a) * v, Math.cos(a) * v); w.palet.tir = p.pid; w.palet.quand = w.t; w.fx.push(['tir', r2(o.x), r2(o.z), p.pid, r2(force)]);
}
// Meilleur coéquipier à servir : démarqué, devant soi, de préférence vers le but.
function demarque(w, p) {
  let best = null, m = -1e9; for (const q of w.players) {
    if (q === p || q.team !== p.team || q.stun > 0) continue; const d = dist(p, q); if (d < 1.5) continue;
    const ux = (q.x - p.x) / d, uz = (q.z - p.z) / d; let gene = 9; for (const e of w.players) if (e.team !== p.team) { const k = clamp((e.x - p.x) * ux + (e.z - p.z) * uz, 0, d); gene = Math.min(gene, Math.hypot(e.x - p.x - ux * k, e.z - p.z - uz * k)); }
    const v = Math.min(2.2, gene) * 2 + (ux * Math.sin(p.ang) + uz * Math.cos(p.ang)) * 2.5 + (q.x - p.x) * sens(p.team) * 0.25 - d * 0.12 + (q.appel > 0 ? 6 : 0); if (v > m) { m = v; best = q; }
  }
  return best && { q: best, v: m };
}
function passer(w, p, q) {
  const o = w.palet, t = dist(o, q) / K.PASSE, x = q.x + q.vx * t * 0.8, z = q.z + q.vz * t * 0.8, a = Math.atan2(x - o.x, z - o.z), v = K.PASSE + dist(o, q) * 0.25;
  p.ang = a; lacher(w, p, Math.sin(a) * v, Math.cos(a) * v); o.pour = q.pid; o.tir = 0; q.appel = 0; w.fx.push(['passe', r2(o.x), r2(o.z), p.pid, q.pid]);
}

function marquer(w, t) {
  const o = w.palet, eq = equipe(w, t), qui = eq.find((p) => p.pid === o.tir) ?? eq.find((p) => p.pid === o.dernier?.[t]); w.n[t]++;
  for (const p of w.players) { p.score = w.n[p.team]; p.arme = 0; } w.s = w.n[t] >= K.BUTS || w.or ? FIN : BUT; w.S = 0; w.marque = t;
  w.fx.push(['but', r2(o.x), r2(o.z), t, qui?.pid ?? 0]);
}

function garder(w, dt) { // chaque gardien suit le palet avec un peu de retard, et se jette sur les tirs
  const o = w.palet, use = 1 - G.FATIGUE * Math.min(1, w.T / K.DUREE);
  w.gardiens.forEach((g, t) => {
    const s = -sens(t), x = s * (ligne(w) - G.AVANCE); g.arret = Math.max(0, g.arret - dt); g.x = x; if (w.or) return;
    let but = clamp(o.z * G.AVANCE * 1.6 / Math.max(1.6, Math.abs(s * ligne(w) - o.x) * 0.55), -1, 1) * 0.9;
    if (libre(w) && o.vx * s > 5) { g.vu += dt; if (g.vu > G.RETARD) but = o.z + o.vz * Math.max(0, (x - o.x) / o.vx); } else g.vu = 0;
    but = clamp(but, G.L - w.L, w.L - G.L); const v = G.V * use * (1 + (w.aide[t] || 0)) * (g.vu > G.RETARD ? 1.5 : 1); g.z += clamp(but - g.z, -v * dt, v * dt);
  });
}
function arreter(w, x0, z0) { // le palet vient de franchir la ligne d'un gardien
  const o = w.palet; if (w.or) return false;
  for (const [t, g] of w.gardiens.entries()) {
    const s = -sens(t); if ((g.x - x0) * s < 0 || (g.x - o.x) * s >= 0 || Math.abs(o.x - x0) < 1e-6) continue; const z = z0 + (o.z - z0) * (g.x - x0) / (o.x - x0); if (Math.abs(z - g.z) > G.L + P.R * 0.6) continue;
    const cote = Math.abs(z - g.z) > 0.15 ? Math.sign(z - g.z) : Math.random() < 0.5 ? -1 : 1, v = rnd(5, 8), a = rnd(0.5, 1.1); // repoussé sur le côté
    Object.assign(o, { x: g.x - s * 0.12, z, vx: -s * Math.sin(a) * v, vz: cote * Math.cos(a) * v, pour: 0, tir: 0 }); g.arret = 0.5; g.vu = 0; w.fx.push(['arret', r2(o.x), r2(z), t]); return true;
  }
  return false;
}
function glisser(w, dt) {
  const o = w.palet, n = Math.max(1, Math.ceil(Math.hypot(o.vx, o.vz) * dt / 0.18)), h = dt / n;
  for (let i = 0; i < n; i++) {
    const x0 = o.x, z0 = o.z; o.x += o.vx * h; o.z += o.vz * h; if (arreter(w, x0, z0)) continue;
    const L = ligne(w), s = Math.sign(o.x); // entrer par l'avant de la cage, c'est marquer
    if (Math.abs(x0) <= L && Math.abs(o.x) > L && Math.abs(o.z) < w.L - P.R * 0.5) return marquer(w, s > 0 ? 0 : 1);
    const devant = Math.abs(o.x) <= L && Math.abs(o.z) < w.L - P.R * 0.5, c = devant ? null : cage(w, o, P.R); if (c) { const v = rebondir(o, c, 0.6); if (v > 4) w.fx.push(['poteau', r2(o.x), r2(o.z)]); }
    const b = bande(w, o, P.R); if (b) { const v = rebondir(o, b, P.REBOND); o.pour = 0; if (v > 4) w.fx.push(['bande', r2(o.x), r2(o.z)]); }
  }
  const f = Math.exp(-P.FREIN * dt); o.vx *= f; o.vz *= f;
}

function patiner(w, p, dt) {
  p.stun = Math.max(0, p.stun); for (const k of ['repit', 'perdu', 'recharge', 'elan', 'appel']) p[k] = Math.max(0, (p[k] || 0) - dt);
  const a = w.porteur === p, v = J.V * p.vif * (p.arme > 0 ? J.ARME : a ? J.PALET : 1), jeu = p.stun <= 0 && p.elan <= 0, k = 1 - Math.exp(-dt * (p.stun > 0 ? 1.6 : p.elan > 0 ? 0.4 : J.GLISSE));
  p.vx += ((jeu ? p.ix * v : p.elan > 0 ? p.vx : 0) - p.vx) * k; p.vz += ((jeu ? p.iz * v : p.elan > 0 ? p.vz : 0) - p.vz) * k;
  if (jeu && Math.hypot(p.ix, p.iz) > 0.15) { const but = Math.atan2(p.ix, p.iz), d = Math.atan2(Math.sin(but - p.ang), Math.cos(but - p.ang)); p.ang += d * (1 - Math.exp(-dt * 13)); }
  p.x += p.vx * dt; p.z += p.vz * dt; for (const n of [cage(w, p, J.R), bande(w, p, J.R)]) if (n) rebondir(p, n, 0.1);
}
function bousculer(w) {
  const L = w.players; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j], d = dist(a, b) || 0.01, D = J.R * 2.1; if (d >= D) continue; const nx = (b.x - a.x) / d, nz = (b.z - a.z) / d, o = (D - d) / 2; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o;
    if (a.team !== b.team) for (const [p, q, s] of [[a, b, 1], [b, a, -1]]) if (p.elan > 0 && q.repit <= 0 && q.stun <= 0) {
      const C = K.CHARGE; q.stun = C.KO; q.repit = C.KO + C.REPIT; q.arme = 0; q.vx = s * nx * 8; q.vz = s * nz * 8; p.elan = 0; p.vx *= 0.3; p.vz *= 0.3; w.fx.push(['choc', r2(q.x), r2(q.z), p.pid, q.pid]);
      if (w.porteur === q) { lacher(w, q, s * nx * 3 + rnd(-2, 2), s * nz * 3 + rnd(-2, 2)); q.perdu = C.KO + 0.3; }
    }
  }
}
function crosse(w) { // le palet colle à la crosse du porteur ; libre, il va au joueur le plus proche
  const o = w.palet, p = w.porteur;
  if (p) {
    o.x = p.x + Math.sin(p.ang) * P.DEVANT; o.z = p.z + Math.cos(p.ang) * P.DEVANT; cage(w, o, P.R); bande(w, o, P.R); o.vx = p.vx; o.vz = p.vz; (o.dernier ??= {})[p.team] = p.pid;
    if (w.tenue > K.VOL.ATTENTE) for (const q of w.players) if (q.team !== p.team && q.stun <= 0 && q.perdu <= 0 && dist(q, o) < K.VOL.R) { p.arme = 0; p.perdu = 0.6; prendre(w, q); w.fx.push(['vole', r2(o.x), r2(o.z), q.pid]); return; }
    return;
  }
  let best = null, m = P.PRISE; for (const q of w.players) { if (q.stun > 0 || q.perdu > 0 || (o.tir && q.pid !== o.tir && w.t - o.quand < K.PERCE)) continue; const d = Math.hypot(q.x + Math.sin(q.ang) * 0.35 - o.x, q.z + Math.cos(q.ang) * 0.35 - o.z), vite = o.tir && Math.hypot(o.vx, o.vz) > 9 ? K.CONTRE : o.pour && o.pour !== q.pid ? 0.65 : 1; if (d < m * vite) { m = d; best = q; } }
  if (!best) return; const servi = o.pour === best.pid; prendre(w, best);
  if (servi && w.t - best.reprise < K.REPRISE) { best.reprise = -9; best.arme = 0; crosse(w); tirer(w, best, 0.9); }
}

function engager(w) { w.s = ENGAGE; w.S = 0; placer(w); }
export const hockey = {
  time: K.DUREE + K.OR + 60, teams: true, fixed: true, scored: true, fine: true, prelude: 3, // le match gère sa propre fin
  init(w) {
    w.taille = patinoire(w.players.length); w.L = CAGE.L[w.taille]; [w.X, w.Z] = PATINOIRES[w.taille]; split(w); w.n = [0, 0]; w.T = 0; w.or = false; w.gardiens = [{}, {}];
    const nb = [0, 1].map((t) => equipe(w, t).length); w.aide = nb.map((n, t) => (n < nb[1 - t] ? 0.55 / n + 0.1 : 0)); // équipe moins nombreuse : patins et gardien plus vifs
    for (const p of w.players) { p.vif = 1 + w.aide[p.team] * 0.28; p.style = rnd(-1, 1); } engager(w); w.S = K.ENGAGEMENT - 0.3;
  },
  support: () => true,
  tick(w, dt) {
    w.S += dt; const jeu = w.s === JEU;
    if (w.s === FIN) { if (w.S >= K.FIN) w.over = true; } else if (w.s === BUT) { if (w.S >= K.FETE) engager(w); } else if (w.s === ENGAGE && w.S >= K.ENGAGEMENT) { w.s = JEU; w.S = 0; const a = rnd(Math.PI * 2); w.palet.vx = Math.sin(a) * 1.5; w.palet.vz = Math.cos(a) * 1.5; w.fx.push(['sifflet', 0, 0]); }
    if (w.s === ENGAGE) { for (const p of w.players) { p.arme = 0; p.appel = 0; } return; }
    for (const p of w.players) patiner(w, p, dt); bousculer(w); if (!jeu) return;
    w.T += dt; w.tenue += dt;
    const p = w.porteur; if (p?.arme > 0) { p.arme += dt; crosse(w); if (!p.held) tirer(w, p, clamp((p.arme - 0.1) / K.TIR.ARMER, 0, 1)); }
    crosse(w); garder(w, dt); if (!w.porteur) glisser(w, dt); if (w.s !== JEU) return;
    if (!w.or && w.T >= K.DUREE) { if (w.n[0] !== w.n[1]) { w.s = FIN; w.S = 0; w.marque = w.n[0] > w.n[1] ? 0 : 1; w.fx.push(['temps', 0, 0]); } else { w.or = true; w.fx.push(['or', 0, 0]); engager(w); } } else if (w.or && w.T >= K.DUREE + K.OR) { w.s = FIN; w.S = 0; w.marque = -1; w.fx.push(['temps', 0, 0]); }
  },
  action(w, p) {
    if (w.s !== JEU) return; if (w.porteur === p) { p.arme = 0.001; return; }
    const o = w.palet; if (o.pour === p.pid) { p.reprise = w.t; return; } if (p.recharge > 0) return;
    const C = K.CHARGE; let a = p.ang; const v = w.players.filter((q) => q.team !== p.team && q.stun <= 0 && dist(p, q) < 3.4).sort((a, b) => dist(p, a) - dist(p, b))[0]; // la charge se recale un peu sur l'adversaire visé
    if (v) { const d = Math.atan2(v.x + v.vx * 0.12 - p.x, v.z + v.vz * 0.12 - p.z), e = Math.atan2(Math.sin(d - a), Math.cos(d - a)); if (Math.abs(e) < 0.6) a += e; }
    Object.assign(p, { recharge: C.RECHARGE, elan: C.T, ang: a, vx: Math.sin(a) * C.V, vz: Math.cos(a) * C.V }); w.fx.push(['charge', r2(p.x), r2(p.z), p.pid]);
  },
  coup(w, p) { // avec le palet : passe, ou petit débordement si l'on est seul ; sans le palet : le demander
    if (w.s !== JEU) return; if (w.porteur !== p) { p.appel = 1.2; w.fx.push(['appel', r2(p.x), r2(p.z), p.pid]); return; }
    const m = demarque(w, p); if (m) return passer(w, p, m.q); lacher(w, p, Math.sin(p.ang) * 11, Math.cos(p.ang) * 11); w.palet.tir = 0; w.fx.push(['passe', r2(w.palet.x), r2(w.palet.z), p.pid, 0]);
  },
  bot(w, p, dt) {
    const s = sens(p.team), L = ligne(w), o = w.palet, c = w.porteur; if (w.s !== JEU) { p.ix = p.iz = 0; p.held = false; if (w.s >= BUT && w.marque === p.team) steer(p, s * 3 + Math.sin(w.S * 2 + p.pid) * 3, Math.cos(w.S * 2 + p.pid) * 3); return; }
    p.pense -= dt; const foes = w.players.filter((q) => q.team !== p.team && q.stun <= 0), gene = foes.length ? foes.reduce((a, q) => (dist(q, p) < dist(a, p) ? q : a)) : null;
    const aller = (x, z, stop) => { // contourne les cages
      const k = Math.sign(p.x) || 1; if (Math.abs(p.z) < w.L + 0.7 && Math.abs(p.x) > L - 0.7 && (Math.abs(x) < Math.abs(p.x) || Math.sign(x) !== k) && Math.abs(p.x) > L + CAGE.P) { z = (p.z >= 0 ? 1 : -1) * (w.L + 1.2); x = p.x; } steer(p, clamp(x, 0.6 - w.X, w.X - 0.6), clamp(z, 0.6 - w.Z, w.Z - 0.6), stop);
    };
    if (c === p) {
      const dx = s * L - p.x, d = Math.hypot(dx, p.z), angle = dx * s > 1.1 && Math.abs(p.z) < dx * s * 1.5, vise = w.gardiens[1 - p.team].z; p.lance -= dt;
      if (p.arme > 0) { if (p.arme > p.vise) p.held = false; steer(p, s * L, p.cible ?? 0, 0.1); if (gene && dist(gene, p) < 1.1) p.held = false; return; }
      if (p.lance <= 0 && angle && d < 6 + p.skill * 2.4) { p.press = 1; p.held = true; p.vise = 0.08 + Math.random() * (gene && dist(gene, p) < 2.6 ? 0.12 : 0.55); p.cible = clamp((vise > 0.05 ? -1 : vise < -0.05 ? 1 : pick([-1, 1])) * (w.L - 0.3) + wobble(0.55 * (1.3 - p.skill)), -w.L - 0.3, w.L + 0.3); return; }
      if (p.pense <= 0) { p.pense = rnd(0.25, 0.5); const m = demarque(w, p), presse = gene && dist(gene, p) < 2; if (m && w.tenue > 0.45 && Math.random() < (m.q.appel > 0 ? 0.8 : presse ? 0.25 + p.skill * 0.35 : 0.08) && m.v > (presse ? 2 : 4)) { p.frappe = 1; return; } }
      let z = p.style * w.Z * 0.45 * clamp((dx * s - 3) / 6, 0, 1), x = s * (L - 2.6); if (dx * s < 1.4) { x = s * (L - 4); z = p.z * 0.6; } // trop près de la ligne : on ressort
      if (gene) { const ex = gene.x - p.x, ez = gene.z - p.z; if (ex * s > -0.3 && Math.hypot(ex, ez) < 3) z = p.z - (Math.sign(ez) || 1) * 2.4 * (0.4 + p.skill * 0.7); } aller(x, z, 0.3); return;
    }
    p.held = false; const amis = equipe(w, p.team), vers = { x: o.x + o.vx * 0.25, z: o.z + o.vz * 0.25 }, rang = [...amis].sort((a, b) => dist(a, vers) + (a.stun > 0 ? 9 : 0) - dist(b, vers) - (b.stun > 0 ? 9 : 0)).indexOf(p);
    if (o.pour === p.pid || (!c && rang === 0)) { aller(vers.x, vers.z, 0.05); return; }
    if (c && c.team === p.team) { // attaque : se démarquer de part et d'autre, un joueur reste en couverture
      const i = amis.filter((q) => q !== c).indexOf(p), reste = amis.length > 2 && i === amis.length - 2; if (p.pense <= 0 || !p.but) { p.pense = rnd(0.7, 1.4); p.but = reste ? { x: -s * 1.5, z: c.z * 0.3 } : { x: clamp(c.x + s * rnd(1, 5), 3 - L, L - 2.2), z: (c.z > 0 ? -1 : 1) * rnd(1.5, w.Z - 1.5) * (i % 2 ? -0.6 : 1) }; } aller(p.but.x, p.but.z, 0.4); return;
    }
    if (rang === 0 && c) { // pressing sur le porteur
      const d = dist(p, c); aller(c.x + c.vx * 0.22 - s * 0.4, c.z + c.vz * 0.22, 0.05); if (d < 2.5 && c.repit <= 0 && p.recharge <= 0 && Math.random() < dt * (0.25 + p.skill * 0.9)) { p.ang = Math.atan2(c.x - p.x + wobble(1.3 - p.skill), c.z - p.z + wobble(1.3 - p.skill)); p.press = 1; } return;
    }
    if (rang >= 2 && amis.length > 2) { aller(s * (rang - 2) * 2 + o.x * 0.35, (p.style >= 0 ? 1 : -1) * w.Z * 0.55, 0.5); return; } // un ou deux joueurs restent hauts, prêts à relancer
    const k = 0.3 + 0.35 * (rang % 2); aller(o.x + (-s * L - o.x) * k, o.z * (1 - k), 0.4); // repli entre le palet et sa cage
  },
  // e : taille de la glace ; s, S : moment du match et depuis quand ; r : temps restant ; b : palet ; c : porteur ; g : gardiens ; a : tir armé ; k : recharge de la charge ; j : [vitesse de charge, à terre] ; m : dernière équipe à marquer.
  extra: (w) => ({ e: w.taille, s: w.s, S: r2(w.S), r: r2(Math.max(0, K.DUREE + (w.or ? K.OR : 0) - w.T)), o: w.or ? 1 : 0, n: w.n, b: [r2(w.palet.x), r2(w.palet.z)], c: w.porteur?.pid ?? 0, g: w.gardiens.map((g) => [r2(g.z), g.arret > 0 ? 1 : 0]), a: w.porteur?.arme > 0 ? r2(clamp(w.porteur.arme / K.TIR.ARMER, 0, 1)) : 0, k: w.players.map((p) => [p.pid, r2(p.recharge / K.CHARGE.RECHARGE), p.elan > 0 ? 1 : 0]), m: w.marque ?? -1 }),
};

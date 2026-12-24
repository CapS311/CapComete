// Guerre de peinture : deux équipes recouvrent une toile. Chacun peint où il passe ; à la fin, la couleur la plus étendue gagne.
import { PEINTURE as K, toile } from '../shared/arenes.js';
import { armer, cibleDe, frapper, recharges, reposer } from './coup.js';
import { rnd, split, steer } from './utils.js';

const ROULEAU = 0, BOMBE = 1, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const sauter = (p, t) => { p.vy = K.SAUT; p.grounded = false; p.saut0 = t; p.veut = -9; p.vol = true; };
const centre = (w, i) => ({ x: (i % w.nx + 0.5) * K.C - w.X, z: (Math.floor(i / w.nx) + 0.5) * K.C - w.Z });
const sous = (w, p) => w.g[Math.min(w.nz - 1, Math.max(0, Math.floor((p.z + w.Z) / K.C))) * w.nx + Math.min(w.nx - 1, Math.max(0, Math.floor((p.x + w.X) / K.C)))];
const large = (w, p) => (p.geant > 0 ? K.GEANT : K.TRAIT) * p.poids * (w.final ? 1.25 : 1);

function tacher(w, x, z, r, team) {
  const c = K.C, i0 = Math.max(0, Math.floor((x - r + w.X) / c)), i1 = Math.min(w.nx - 1, Math.floor((x + r + w.X) / c)), j0 = Math.max(0, Math.floor((z - r + w.Z) / c)), j1 = Math.min(w.nz - 1, Math.floor((z + r + w.Z) / c));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const k = j * w.nx + i; if (w.g[k] === team || Math.hypot((i + 0.5) * c - w.X - x, (j + 0.5) * c - w.Z - z) > r) continue;
    if (w.g[k] < 2) w.n[w.g[k]]--; w.g[k] = team; w.n[team]++;
  }
}
function poser(w) {
  let o; for (let k = 0; k < 14; k++) { o = { x: rnd(-w.X + 1.2, w.X - 1.2), z: rnd(-w.Z + 1.2, w.Z - 1.2) }; if (w.players.every((p) => dist(p, o) > 3) && w.objs.every((q) => dist(q, o) > 3)) break; }
  w.objs.push({ ...o, id: ++w.oid, k: Math.random() < 0.5 ? ROULEAU : BOMBE, age: 0 });
}
// Bombe : une tache sur place, et des gouttes projetées sur toute la toile, bien réparties. Les plus lointaines arrivent en dernier.
function exploser(w, o, team) {
  tacher(w, o.x, o.z, K.BOMBE, team); const L = [], n = Math.round(w.X * w.Z / 6), reste = w.limit - w.t;
  for (let i = 0; i < n; i++) {
    let best = null, m = -1; for (let k = 0; k < 6; k++) { const q = { x: rnd(0.8 - w.X, w.X - 0.8), z: rnd(0.8 - w.Z, w.Z - 0.8) }, d = Math.min(dist(q, o) - 1, ...L.map((g) => dist(q, g))); if (d > m) { m = d; best = q; } }
    L.push({ ...best, r: rnd(...K.GOUTTE), team, t: Math.max(0.03, Math.min(reste - 0.1, 0.35 + dist(best, o) * 0.035 + rnd(0.12))) });
  }
  w.gouttes.push(...L); w.fx.push(['gerbe', o.x, o.z, team, L.map((g) => [g.x, g.z, g.r, g.t].map((v) => +v.toFixed(2)))]);
}
// Intérêt d'un endroit : ce qu'il reste à y peindre, l'adversaire comptant double.
function interet(w, x, z, team) { let v = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = x + a, Z = z + b; if (Math.abs(X) > w.X || Math.abs(Z) > w.Z) continue; const g = sous(w, { x: X, z: Z }); v += g === team ? 0 : g === 2 ? 1 : 1.5; } return v; }

export const peinture = {
  time: 45, teams: true, fine: true, buffer: true,
  init(w) {
    [w.X, w.Z] = toile(w.players.length); w.nx = Math.round(2 * w.X / K.C); w.nz = Math.round(2 * w.Z / K.C); w.g = new Array(w.nx * w.nz).fill(2); w.n = [0, 0]; w.objs = []; w.gouttes = []; w.oid = 0; w.pose = 4; split(w);
    const eq = [0, 1].map((t) => w.players.filter((p) => p.team === t));
    for (const t of [0, 1]) eq[t].forEach((p, i) => {
      Object.assign(armer(p), { veut: -9, saut0: -9, vol: false, geant: 0, but: null, pense: 0 }); p.x = (t ? 1 : -1) * (w.X - 1.6); p.z = (i - (eq[t].length - 1) / 2) * Math.min(3, 2 * w.Z / (eq[t].length + 1)); p.ang = t ? -Math.PI / 2 : Math.PI / 2;
      p.poids = Math.min(1.6, Math.max(1, (eq[1 - t].length || 1) / eq[t].length)); // équipe moins nombreuse : traits plus larges
    });
  },
  support: () => true,
  tick(w, dt) {
    const reste = w.limit - w.t; if (!w.final && reste <= K.FINAL) { w.final = true; w.fx.push(['final', 0, 0]); }
    for (const p of w.players) {
      reposer(p, dt, K.COUP); if (p.tot && p.recharge <= 0) { p.tot = false; p.frappe = 1; } p.geant = Math.max(0, p.geant - dt); p.x = Math.max(0.35 - w.X, Math.min(w.X - 0.35, p.x)); p.z = Math.max(0.35 - w.Z, Math.min(w.Z - 0.35, p.z));
      if (!p.grounded) { p.vy -= (K.GRAVITE - 20) * dt; continue; }
      if (p.vol) { p.vol = false; const r = K.TACHE * p.poids; tacher(w, p.x, p.z, r, p.team); w.fx.push(['tache', p.x, p.z, p.team, +r.toFixed(2)]); }
      const s = sous(w, p); p.pace = s === 2 ? 1 : s === p.team ? K.CHEZ_SOI : K.COLLE; // la peinture adverse colle aux pieds
      if (p.stun <= 0) { tacher(w, p.x, p.z, large(w, p), p.team); if (w.t - p.veut < K.APPUI) sauter(p, w.t); }
    }
    if ((w.pose -= dt) <= 0 && reste > 3) { w.pose = rnd(0.8, 1.2) * 30 / (w.players.length + 4) * (w.final ? 0.5 : 1); if (w.objs.length < 4) poser(w); }
    for (const o of w.objs) {
      o.age += dt; let best = null, m = 1.1; for (const p of w.players) { const d = dist(p, o); if (p.stun <= 0 && d < m) { m = d; best = p; } } if (!best) continue;
      o.pris = true; w.fx.push(['pris', o.x, o.z, best.pid, o.k]); if (o.k === ROULEAU) best.geant = K.DUREE; else exploser(w, o, best.team);
    }
    for (const g of w.gouttes) if ((g.t -= dt) <= 0) { tacher(w, g.x, g.z, g.r, g.team); w.fx.push(['goutte', g.x, g.z, g.team, +g.r.toFixed(2)]); } w.gouttes = w.gouttes.filter((g) => g.t > 0);
    w.objs = w.objs.filter((o) => !o.pris); for (const p of w.players) p.score = Math.round(1000 * w.n[p.team] / w.g.length) / 10;
  },
  action(w, p) { if (p.grounded && p.stun <= 0) sauter(p, w.t - 1 / 30); else p.veut = w.t; },
  // Un coup réussi éclabousse aussi la toile autour de la victime. Un appui un peu trop tôt part dès la fin de la recharge.
  coup(w, p) { if (p.recharge > 0) { p.tot = p.recharge < K.APPUI; return; } p.tot = false; const n = w.fx.length; frapper(w, p, K.COUP); const v = w.fx.length > n && w.players.find((q) => q.pid === w.fx.at(-1)[4]); if (v) { const r = K.TACHE * p.poids; tacher(w, v.x, v.z, r, p.team); w.fx.push(['tache', v.x, v.z, p.team, +r.toFixed(2)]); } },
  bot(w, p, dt) {
    if (p.recharge <= 0 && w.t > 1.5) { const v = cibleDe(w, p, K.COUP.PORTEE - 0.15); if (v && Math.random() < dt * (0.6 + p.skill * 2.2)) p.frappe = 1; }
    p.pense -= dt; const o = p.but?.id && !w.objs.includes(p.but); if (!p.but || o || p.pense <= 0 || dist(p, p.but) < 0.45) {
      p.pense = rnd(1.4, 2.6); let best = null, m = -1e9;
      for (const q of w.objs) { const d = dist(p, q); if (q.age < 0.5 - p.skill * 0.4 || w.players.some((r) => r !== p && r.team === p.team && dist(r, q) < d)) continue; const v = 9 * (0.5 + p.skill * 0.6) / (d + 2); if (v > m) { m = v; best = q; } }
      for (let i = 0, n = 2 + Math.round(p.skill * 12); i < n; i++) {
        const c = centre(w, Math.floor(Math.random() * w.g.length)), d = dist(p, c); if (d < 1.2) continue; let v = interet(w, c.x, c.z, p.team) + interet(w, (c.x + p.x) / 2, (c.z + p.z) / 2, p.team);
        if (w.players.some((r) => r !== p && r.team === p.team && dist(r, c) < d * 0.7)) v *= 0.6; v /= d + 3; if (v > m) { m = v; best = c; }
      }
      p.but = best || centre(w, Math.floor(Math.random() * w.g.length)); p.lag = rnd(0, 0.45 - p.skill * 0.4);
    }
    if ((p.lag -= dt) > 0) p.ix = p.iz = 0; else steer(p, p.but.x, p.but.z, 0.2);
  },
  // t : heure exacte ; j : [joueur, depuis quand il saute] ; d : colonnes et lignes ; g : trois cases par caractère (voir lireToile) ; n : pourcentages ; o : [id, sorte, x, z] ; b : [joueur, fin du rouleau géant] ; f : dernières secondes ; k : recharge du coup.
  extra(w) {
    let g = ''; for (let i = 0; i < w.g.length; i += 3) g += String.fromCharCode(48 + w.g[i] * 9 + (w.g[i + 1] ?? 2) * 3 + (w.g[i + 2] ?? 2));
    return { t: +w.t.toFixed(4), j: w.players.filter((p) => !p.grounded && w.t - p.saut0 < 0.6).map((p) => [p.pid, +(w.t - p.saut0).toFixed(3)]), d: [w.nx, w.nz], g, n: w.n.map((v) => Math.round(100 * v / w.g.length)), o: w.objs.map((o) => [o.id, o.k, +o.x.toFixed(2), +o.z.toFixed(2)]), b: w.players.filter((p) => p.geant > 0).map((p) => [p.pid, +p.geant.toFixed(1)]), f: w.final ? 1 : 0, k: recharges(w, K.COUP) };
  },
};

// Averse de pièces : pièces, sacs et bombes tombent sur la place. Une explosion retire 3 pièces.
import { AVERSE as A, placeAverse } from '../shared/arenes.js';
import { armer, cibleDe, frapper, recharges, reposer } from './coup.js';
import { jumpAt, ring, rnd, steer } from './utils.js';

const PIECE = 0, BOMBE = 1, SAC = 2, GROSSE = 3, VALEUR = { [PIECE]: 1, [SAC]: 5 }, PERTE = 3;
const bombe = (o) => o.k === BOMBE || o.k === GROSSE, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const arrivee = (o) => Math.max(0, (o.y - A.SOL) / A.CHUTE); // secondes avant le sol

function lancer(w, k, near) {
  let x, z; const r = w.R - 0.6;
  for (let i = 0; i < 12; i++) {
    const a = rnd(Math.PI * 2), d = Math.sqrt(Math.random()) * r; x = Math.sin(a) * d; z = Math.cos(a) * d;
    if (near) { const l = Math.hypot(near.x + rnd(-2.5, 2.5), near.z + rnd(-2.5, 2.5)); x = near.x + rnd(-2.5, 2.5); z = near.z + rnd(-2.5, 2.5); if (l > r) continue; }
    if (Math.hypot(x, z) <= r && w.objs.every((o) => o.y < 3 || dist(o, { x, z }) > 1.1)) break;
  }
  const m = Math.hypot(x, z); if (m > r) { x *= r / m; z *= r / m; }
  w.objs.push({ id: ++w.oid, k, x, z, y: A.HAUT, age: 0 });
}

const K = A.COUP;

export const pluie = {
  time: 40,
  init(w) { const n = w.players.length; w.R = placeAverse(n); w.objs = []; w.oid = 0; w.nc = 0.4; w.nb = 3.5; w.ns = 9; ring(w, w.R * 0.6); for (const p of w.players) Object.assign(armer(p), { safe: 0, think: 0, goal: null, lag: 0, vues: new Map() }); },
  support: () => true,
  tick(w, dt) {
    const n = w.players.length, left = w.limit - w.t, or = left <= A.FINAL; if (or && !w.or) { w.or = true; w.fx.push(['or', 0, 0]); }
    // Pièces : un rythme réglé sur le nombre de joueurs, doublé pour l'averse d'or. Rien ne part trop tard pour être ramassé.
    if (left > 2.2) {
      if ((w.nc -= dt) <= 0) { w.nc += rnd(0.7, 1.3) / ((0.12 + n * 0.2) * (or ? 2.1 : 1)); lancer(w, PIECE); }
      if ((w.ns -= dt) <= 0) { w.ns = (or ? 4 : 10) * 9 / (n + 3); lancer(w, SAC); }
      if ((w.nb -= dt) <= 0) {
        w.nb = rnd(0.8, 1.2) * Math.max(0.55, 2.3 - w.t * 0.05) * (8 / (n + 4)) * (or ? 0.8 : 1);
        lancer(w, w.t > 14 && Math.random() < 0.28 ? GROSSE : BOMBE, Math.random() < 0.45 ? w.players[Math.floor(rnd(n))] : null); // parfois vers un joueur, pour que personne ne reste planté
      }
    }
    for (const p of w.players) {
      reposer(p, dt, K);
      p.safe = Math.max(0, p.safe - dt); const d = Math.hypot(p.x, p.z), r = w.R - 0.35; if (d > r) { p.x *= r / d; p.z *= r / d; }
    }
    for (const o of [...w.objs]) {
      if (o.y > A.SOL) o.y = Math.max(A.SOL, o.y - A.CHUTE * dt);
      if (bombe(o)) {
        if (o.y > A.SOL) continue;
        o.dead = true; w.fx.push(['boom', o.x, o.z, o.k]); const R = A.SOUFFLE[o.k];
        for (const p of w.players) if (p.safe <= 0 && dist(p, o) < R) {
          const d = dist(p, o) || 1, lost = Math.min(PERTE, p.score); p.stun = Math.max(p.stun, 0.9); p.ancre = null; p.safe = 2; p.score -= lost; p.vx = (p.x - o.x) / d * 9; p.vz = (p.z - o.z) / d * 9; if (p.grounded) p.vy = 4;
          if (lost) w.fx.push(['perte', p.x, p.z, p.pid, lost]);
        }
        continue;
      }
      if (o.y <= A.SOL && (o.age += dt) > A.RESTE) { o.dead = true; continue; }
      // Le plus proche la ramasse ; en sautant, on l'attrape avant qu'elle touche le sol.
      let best = null, m = o.k === SAC ? 1.15 : 1; for (const p of w.players) { const d = dist(p, o); if (p.stun <= 0 && d < m && o.y < p.y + 2) { m = d; best = p; } }
      if (best) { o.dead = true; best.score += VALEUR[o.k]; w.fx.push(['coin', o.x, o.z, best.pid, VALEUR[o.k]]); }
    }
    w.objs = w.objs.filter((o) => !o.dead);
  },
  action: jumpAt(7.2),
  coup: (w, p) => frapper(w, p, K),
  bot(w, p, dt) {
    // Danger : une bombe qui va tomber assez près et assez vite. Les bons bots la voient plus tôt.
    const vue = 0.4 + p.skill * 0.7, rate = (o) => { if (!p.vues.has(o.id)) p.vues.set(o.id, Math.random() < 0.42 - p.skill * 0.38); return p.vues.get(o.id); };
    const b = w.objs.find((o) => bombe(o) && arrivee(o) < vue && !rate(o) && dist(o, p) < A.SOUFFLE[o.k] + 0.35);
    if (b) { const d = dist(b, p) || 1; let x = (p.x - b.x) / d, z = (p.z - b.z) / d; if (Math.hypot(p.x + x * 2, p.z + z * 2) > w.R - 0.5) { [x, z] = [z, -x]; if ((p.x + x) ** 2 + (p.z + z) ** 2 > (p.x - x) ** 2 + (p.z - z) ** 2) { x = -x; z = -z; } } p.ix = x; p.iz = z; p.goal = null; p.think = 0.1; return; }
    // Un adversaire à portée : il frappe parfois, plus volontiers celui qui a déjà un beau butin.
    if (p.recharge <= 0 && w.t > 2) { const v = cibleDe(w, p, K.PORTEE - 0.15, 0.3); if (v && Math.random() < dt * 5 / (w.players.length + 3) * (0.3 + p.skill * 0.9) * (v.score >= p.score ? 1.6 : 0.8)) p.frappe = 1; }
    if ((p.think -= dt) <= 0 || !p.goal || p.goal.dead) {
      p.think = rnd(0.25, 0.75 - p.skill * 0.3); p.goal = null; let best = 0;
      for (const o of w.objs) {
        if (bombe(o)) continue; const d = dist(o, p), t = Math.max(d / 5.2, arrivee(o) - 0.15); if (o.y <= A.SOL && A.RESTE - o.age < t) continue;
        let v = VALEUR[o.k] / (t + 0.35) * rnd(0.6 + p.skill * 0.35, 1.05);
        if (w.players.some((q) => q !== p && q.stun <= 0 && dist(q, o) < d - 0.3)) v *= 0.75 - p.skill * 0.25;
        if (w.objs.some((q) => bombe(q) && dist(q, o) < A.SOUFFLE[q.k] && Math.abs(arrivee(q) - t) < 0.5)) v *= 1 - p.skill * 0.8;
        if (v > best) { best = v; p.goal = o; }
      }
      if (p.goal && p.goal !== p.last) { p.last = p.goal; p.lag = rnd(0, 0.55 - p.skill * 0.5); } // temps de réaction
    }
    if ((p.lag -= dt) > 0) { p.ix = p.iz = 0; return; }
    if (!p.goal) { if (Math.hypot(p.x, p.z) > 3) steer(p, 0, 0); else p.ix = p.iz = 0; return; }
    if (steer(p, p.goal.x, p.goal.z) && p.goal.y > 1.9 && p.goal.y < 3.6 && Math.random() < p.skill * 0.25) p.press = 1;
  },
  // o : identifiant, sorte (0 pièce, 1 bombe, 2 sac, 3 grosse bombe), position, 1 si elle va disparaître. f : averse d'or. c : recharge du coup, de 1 (vient de frapper) à 0 (prêt).
  extra: (w) => ({ r: w.R, f: w.or ? 1 : 0, c: recharges(w, K), o: w.objs.map((o) => [o.id, o.k, +o.x.toFixed(2), +o.y.toFixed(2), +o.z.toFixed(2), o.age > A.RESTE - 1.6 ? 1 : 0]) }),
};

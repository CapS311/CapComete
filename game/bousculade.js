// Bousculade : charge, chocs, anneaux qui tombent l'un après l'autre et bots.
import { BOUSCULADE as B } from '../shared/arenes.js';
import { ring, steer, rnd } from './utils.js';

const RUSH = 13, REACH = 3.2, COOL = 0.9;
const len = Math.hypot, unit = (x, z) => { const d = len(x, z) || 1; return [x / d, z / d]; };
// Bord encore sûr : l'anneau qui rougit ne compte plus. Les bots distraits le voient plus tard.
const safe = (w, p) => (w.warn > 0.75 - p.skill * 0.7 && w.k > 0 ? B.R[w.k - 1] : w.r);

function rush(w, p) {
  p.want = -1; p.cool = COOL; p.dash = 0.28;
  if (len(p.ix, p.iz) > 0.15) p.ang = Math.atan2(p.ix, p.iz);
  p.vx = Math.sin(p.ang) * RUSH; p.vz = Math.cos(p.ang) * RUSH;
  w.fx.push(['charge', p.x, p.z, p.pid]);
}
const can = (p) => p.cool <= 0 && p.stun <= 0 && p.dash <= 0 && p.grounded;

export const bousculade = {
  time: 50, survival: true, fine: true, buffer: true,
  init(w) {
    const few = w.players.length < 4;
    w.k = few ? 3 : 4; w.r = B.R[w.k]; w.next = 7; w.warn = 0; ring(w, w.r * 0.66);
    for (const p of w.players) Object.assign(p, { want: -1, guard: 0, by: 0, byAt: -9, react: 0 });
  },
  support: (w, p) => len(p.x, p.z) < w.r + 0.12,
  tick(w, dt) {
    w.next -= dt; w.warn = w.k > 0 ? Math.max(0, Math.min(1, 1 - w.next / B.ALERTE)) : 0;
    if (w.warn > 0 && !w.told) { w.told = true; w.fx.push(['alerte', 0, 0]); }
    if (w.k > 0 && w.next <= 0) { w.k--; w.r = B.R[w.k]; w.next = 6.6; w.warn = 0; w.told = false; w.fx.push(['chute', 0, 0]); }
    for (const p of w.players) {
      if (p.want >= 0 && p.alive && w.t - p.want < 0.22 && can(p)) rush(w, p);
      if (!p.lost && p.y < -1) { p.lost = true; w.fx.push(['perdu', p.x, p.z, p.pid, w.t - p.byAt < 2.5 ? p.by : 0]); }
    }
  },
  // Un appui un peu trop tôt n'est pas perdu : il part dès que la charge est prête.
  action(w, p) { if (can(p)) rush(w, p); else p.want = w.t; },
  hit(w, a, b, dx, dz) {
    if (b.dash > 0) { // deux charges qui se croisent : chacun rebondit
      for (const [p, s, q] of [[a, -1, b], [b, 1, a]]) Object.assign(p, { vx: dx * s * 9, vz: dz * s * 9, dash: 0, stun: 0.24, by: q.pid, byAt: w.t });
      w.fx.push(['choc', (a.x + b.x) / 2, (a.z + b.z) / 2, 0, a.pid, b.pid]); return;
    }
    a.dash = 0; a.vx *= 0.25; a.vz *= 0.25;
    if (b.guard > w.t) return; // jamais deux envolées coup sur coup
    const [x, z] = unit(dx * 0.6 + Math.sin(a.ang) * 0.4, dz * 0.6 + Math.cos(a.ang) * 0.4);
    Object.assign(b, { vx: x * 14.5, vz: z * 14.5, stun: 0.42, guard: w.t + 0.8, by: a.pid, byAt: w.t });
    w.fx.push(['choc', b.x, b.z, 1, a.pid, b.pid]);
  },
  bot(w, p, dt) {
    const d = len(p.x, p.z), edge = safe(w, p); p.react -= dt;
    if (d > edge - 0.9) { steer(p, 0, 0); if (d > edge && p.skill > 0.35 && can(p)) p.press = 1; return; }
    let foe = null, best = 1e9;
    for (const q of w.players) if (q !== p && q.alive && !q.lost) { const v = len(q.x - p.x, q.z - p.z) - len(q.x, q.z) * 0.25 * p.skill; if (v < best) { best = v; foe = q; } }
    if (!foe) { steer(p, 0, 0); return; }
    const lead = 0.15 * p.skill, fx = foe.x + foe.vx * lead, fz = foe.z + foe.vz * lead, gap = len(fx - p.x, fz - p.z), out = len(foe.x, foe.z);
    // Se placer du côté du centre, pour pousser vers le bord.
    const [ux, uz] = out > 0.8 ? unit(foe.x, foe.z) : [0, 0], back = p.cool > 0.25 ? 3 : gap > 2.6 ? 1.7 * p.skill : 0;
    steer(p, fx - ux * back, fz - uz * back, 0.1);
    if (gap > 2.5 || !can(p) || p.react > 0) return;
    const [ax, az] = unit(fx - p.x, fz - p.z), end = len(p.x + ax * REACH, p.z + az * REACH), risky = end > w.r - 0.2 && gap > 1.7;
    p.react = rnd(0.12, 0.75 - p.skill * 0.45);
    if (risky && Math.random() < 0.35 + p.skill * 0.6) return;
    if (Math.random() < 0.35 + p.skill * 0.5) { p.ix = ax; p.iz = az; p.press = 1; }
  },
  // k : anneaux restants, w : avancée de l'alerte, c : recharge et charge en cours de chacun.
  extra: (w) => ({ k: w.k, w: +w.warn.toFixed(2), c: w.players.map((p) => [p.pid, +Math.max(0, p.cool / COOL).toFixed(2), p.dash > 0 ? 1 : 0]) }),
};

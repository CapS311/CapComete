// Coup de poing, commun à plusieurs mini-jeux. K : { PORTEE, RECHARGE, KO, REPIT } (voir shared/arenes.js).
export const armer = (p) => Object.assign(p, { recharge: 0, ko: 0, repit: 0, ancre: null });

// Adversaire le plus proche devant soi, s'il est à portée et pas déjà étourdi ou protégé.
export function cibleDe(w, p, portee, cone = 0.3) {
  let best = null, m = portee; const fx = Math.sin(p.ang), fz = Math.cos(p.ang);
  for (const q of w.players) { const d = Math.hypot(q.x - p.x, q.z - p.z); if (q === p || (w.def.teams && q.team === p.team) || !q.alive || q.ko > 0 || q.repit > 0 || d >= m || Math.abs(q.y - p.y) > 1.2 || (d > 0.3 && ((q.x - p.x) * fx + (q.z - p.z) * fz) / d < cone)) continue; m = d; best = q; }
  return best;
}

export function frapper(w, p, K) {
  if (p.recharge > 0) return; p.recharge = K.RECHARGE; const v = cibleDe(w, p, K.PORTEE);
  if (v) { p.ang = Math.atan2(v.x - p.x, v.z - p.z); v.stun = v.ko = K.KO; v.ancre = [v.x, v.z]; v.vx = v.vz = 0; v.vy = Math.min(0, v.vy); }
  w.fx.push(['coup', p.x, p.z, p.pid, v ? v.pid : 0]);
}

// À chaque pas : la recharge avance, et un joueur étourdi reste cloué sur place, même si on le bouscule.
export function reposer(p, dt, K) {
  p.recharge = Math.max(0, p.recharge - dt); p.repit = Math.max(0, p.repit - dt);
  if (p.ko > 0) { p.ko -= dt; if (p.ancre) { [p.x, p.z] = p.ancre; p.vx = p.vz = 0; } if (p.ko <= 0) { p.ancre = null; p.repit = K.REPIT; } }
}
// Recharge de chacun, de 1 (vient de frapper) à 0 (prêt).
export const recharges = (w, K) => w.players.map((p) => [p.pid, +(p.recharge / K.RECHARGE).toFixed(2)]);

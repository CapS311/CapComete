// Outils communs à tous les mini-jeux.
export const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Écart en cloche, pour les maladresses des bots.
export const wobble = (s) => (Math.random() + Math.random() + Math.random() - 1.5) * 1.15 * s;

export function steer(p, tx, tz, stop = 0.25) {
  const dx = tx - p.x, dz = tz - p.z, d = Math.hypot(dx, dz);
  if (d < stop) { p.ix = p.iz = 0; return true; }
  p.ix = dx / d; p.iz = dz / d;
  return false;
}
export function ring(w, r) {
  w.players.forEach((p, i) => {
    const a = (i / w.players.length) * Math.PI * 2;
    p.x = Math.sin(a) * r; p.z = Math.cos(a) * r; p.ang = a + Math.PI;
  });
}
// Joueurs côte à côte, dos à la caméra.
export function row(w, z, gap = 1.9) {
  w.players.forEach((p, i) => { p.x = (i - (w.players.length - 1) / 2) * gap; p.z = z; p.ang = Math.PI; });
}
// Équipes choisies par la partie, sinon tirées au hasard.
export function split(w) {
  const order = [...w.players].sort(() => Math.random() - 0.5);
  order.forEach((p, i) => { p.team = w.opts.teams?.[p.pid] ?? i % 2; });
}
// Un contre tous : le joueur seul est dans l'équipe 0.
export function alone(w) {
  w.solo = w.players.find((p) => p.pid === w.opts.solo) || pick(w.players); w.foes = w.players.filter((p) => p !== w.solo);
  for (const p of w.players) p.team = p === w.solo ? 0 : 1;
}
export const jumpAt = (v) => (w, p) => { if (p.grounded) p.vy = v; };
export function charge(w, p) {
  if (p.cool > 0) return;
  p.cool = 1; p.dash = 0.28;
  p.vx = Math.sin(p.ang) * 13; p.vz = Math.cos(p.ang) * 13;
}

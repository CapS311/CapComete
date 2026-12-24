// Phare fou : des rayons tournent autour du phare, de plus en plus vite, et changent de sens sans prévenir.
// Rayon bas : il faut être en l'air. Rayon haut : il faut rester au sol.
import { PHARE as P, allure } from '../shared/arenes.js';
import { armer, cibleDe, frapper, recharges, reposer } from './coup.js';
import { ring, rnd, steer, wobble } from './utils.js';

const TAU = Math.PI * 2, SAUT = P.SAUT, G = P.GRAVITE, K = P.COUP;
const sauter = (p, t) => { p.vy = SAUT; p.grounded = false; p.saut0 = t; p.veut = -9; };
const wrap = (a) => a - TAU * Math.round(a / TAU);
// Pendant un saut, les pieds sont au-dessus de P.SEUIL entre HAUT0 et HAUT1 secondes.
const q = Math.sqrt(SAUT * SAUT - 2 * G * P.SEUIL), HAUT0 = (SAUT - q) / G, HAUT1 = (SAUT + q) / G, SOL = 2 * SAUT / G;

// Prochains passages vus par un bot : [secondes, rayon haut ?]. Après un changement de sens, il lui faut un temps de réaction.
function passages(w, p) {
  const om = w.t - w.vire < p.reflexe ? -w.sens * Math.abs(w.om) : w.om, v = Math.max(0.4, Math.abs(om)), th = Math.atan2(p.x, p.z), out = [];
  for (const b of w.bras) { if (b.k < 1 && b.k + 0.4 < 1) continue; const d = (((th - w.a - b.o) * Math.sign(om || 1)) % TAU + TAU) % TAU; out.push([d / v, b.haut], [(d + TAU) / v, b.haut]); }
  return out.sort((a, b) => a[0] - b[0]);
}

export const phare = {
  time: 45, survival: true, fine: true, buffer: true,
  init(w) {
    w.a = Math.PI / Math.max(2, w.players.length); w.om = 0; w.sens = Math.random() < 0.5 ? 1 : -1; w.vire = -9; w.tour = rnd(5, 8); w.elan = w.boss ? 14 : 0; w.bras = [{ o: 0, haut: false, k: 1 }, { o: Math.PI, haut: false, k: 1 }];
    ring(w, 6.2); for (const p of w.players) { p.pace = 0.78; armer(p); Object.assign(p, { veut: -9, saut0: -9, reflexe: Math.max(0.1, rnd(0.3, 0.42) - p.skill * 0.28), err: 0, but: null, pense: rnd(1, 3) }); }
  },
  support: () => true,
  tick(w, dt) {
    const t = w.t + w.elan, v = allure(t);
    if (t > P.ENTREE_HAUT && w.bras.length < 3) w.bras.push({ o: Math.PI / 2, haut: true, k: 0 });
    if (t > P.ENTREE_TROIS && w.bras.length < 4) w.bras.push({ o: -Math.PI / 2, haut: false, k: 0 });
    for (const b of w.bras) b.k = Math.min(1, b.k + dt / P.POUSSE); // un nouveau rayon s'allonge avant de compter
    // Le demi-tour attend un instant (0,7 s au plus) si un rayon vient juste de passer quelqu'un : il reviendrait sur lui avant qu'il ait pu bouger.
    const piege = () => w.players.some((p) => p.alive && w.bras.some((b) => { const d = wrap(w.a + b.o - Math.atan2(p.x, p.z)) * w.sens; return d > -0.1 && d < v * 0.42; }));
    if ((w.tour -= dt) <= 0 && (w.tour < -0.7 || !piege())) { w.sens *= -1; w.vire = w.t; w.tour = rnd(3.4, 6.2) - Math.min(1, t / 45) * rnd(2, 3.6); }
    const but = w.sens * v * Math.min(1, w.t / 1.5), pas = dt * 2 * v / P.VIRAGE; w.om += Math.max(-pas, Math.min(pas, but - w.om));
    const fait = w.om * dt; w.a = wrap(w.a + fait);
    for (const p of w.players) if (p.alive) {
      if (!p.grounded) p.vy -= (G - 20) * dt; else if (p.stun <= 0 && w.t - p.veut < P.APPUI) sauter(p, w.t); // retombée rapide ; appui gardé en mémoire
      reposer(p, dt, K); let r = Math.hypot(p.x, p.z); const lim = Math.max(P.R0, Math.min(P.R1, r)); if (!r) { p.z = lim; r = lim; } else if (lim !== r) { p.x *= lim / r; p.z *= lim / r; r = lim; }
      if (w.t < 1.5) continue; const th = Math.atan2(p.x, p.z), e = P.LARGEUR / r;
      for (const b of w.bras) {
        if (b.k < 1) continue; const d = wrap(th - w.a - b.o); // tout l'arc balayé depuis le pas d'avant compte, sinon un rayon rapide passerait à travers
        if (d < Math.min(0, -fait) - e || d > Math.max(0, -fait) + e || (b.haut ? p.y <= P.SEUIL_HAUT : p.y >= P.SEUIL)) continue;
        w.out(p); w.fx.push(['rayon', p.x, p.z, p.pid, b.haut ? 1 : 0, Math.sign(w.om)]); break;
      }
    }
  },
  action(w, p) { if (p.grounded && p.stun <= 0) sauter(p, w.t - 1 / 30); else p.veut = w.t; },
  coup: (w, p) => frapper(w, p, K),
  bot(w, p, dt) {
    const L = passages(w, p).map(([t, h]) => [t + p.err, h]).filter(([t]) => t > -0.02), bas = L.find((l) => !l[1]), proche = L[0]?.[0] ?? 9;
    if (p.grounded && bas && bas[0] < 0.75) {
      // Meilleur moment pour sauter : passer le prochain rayon bas, puis être prêt pour tous les suivants.
      let best = 0, top = -9;
      for (let d = 0; d <= Math.max(0, bas[0] - HAUT0); d += 1 / 30) {
        let m = 0.15; for (const [t, h] of L) { if (t > d + 1.6) break; const a = t - d - HAUT0, b = d + HAUT1 - t; m = Math.min(m, h ? Math.max(-a, -b) : a > 0 && b > 0 ? Math.min(a, b) : b <= 0 ? t - d - SOL - HAUT0 : a); }
        if (m > top + 0.004) { top = m; best = d; }
      }
      if (best < 1 / 60) { p.press = 1; const f = 0.022 + Math.max(0, w.t + w.elan - 8) * 0.0021; p.err = wobble(f * (1.5 - p.skill)); }
    }
    // Entre deux passages, il se déplace un peu ou va embêter un voisin.
    const v = p.recharge <= 0 && w.t > 3 ? cibleDe(w, p, K.PORTEE - 0.15) : null; if (v) { const d = Math.min(...passages(w, v).map((l) => l[0])); if (Math.random() < dt * (0.2 + p.skill * 0.4) * (d < 0.6 ? 1.6 : 0.7)) p.frappe = 1; }
    if ((p.pense -= dt) <= 0) {
      p.pense = rnd(1.2, 3.2); const near = w.players.filter((o) => o !== p && o.alive).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0], a = Math.atan2(p.x, p.z) + rnd(-0.5, 0.5), r = rnd(4.6, 7.8);
      p.but = near && Math.random() < 0.3 + p.skill * 0.25 ? near : { x: Math.sin(a) * r, z: Math.cos(a) * r };
    }
    if (p.but && proche > 0.55) { if (steer(p, p.but.x, p.but.z, 1.1)) { if (p.but.pid === undefined) p.but = null; } } else p.ix = p.iz = 0;
  },
  // t : heure exacte de la manche ; s : [joueur, depuis quand il saute] ; a : angle ; v : vitesse signée ; b : rayons [décalage, haut ?, longueur de 0 à 1] ; c : recharge du coup.
  extra: (w) => ({ t: +w.t.toFixed(4), s: w.players.filter((p) => p.alive && !p.grounded).map((p) => [p.pid, +(w.t - p.saut0).toFixed(3)]), a: +w.a.toFixed(4), v: +w.om.toFixed(3), b: w.bras.map((b) => [+b.o.toFixed(3), b.haut ? 1 : 0, +b.k.toFixed(2)]), c: recharges(w, K) }),
};

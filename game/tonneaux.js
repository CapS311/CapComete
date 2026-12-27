// Le fût du hasard (case Objet, en solo) : un poulpe cache six lots sous six tonneaux et les mélange ; le joueur en choisit un.
// opts.items : ce qu'il y a sous chaque tonneau au départ (« rate » = le doigt d'honneur, qui ne donne rien).
import { FUT as F, melange, placeDe, xPlace } from '../shared/tonneaux.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100;

export const tonneaux = {
  time: 60, fixed: true, item: true, fine: true, buffer: true, prelude: F.ARRIVEE,
  init(w) {
    w.items = w.opts.items || ['rate', 'rate', 'rate', 'rate', 'rate', 'rate']; w.graine = Math.floor(Math.random() * 1e9); w.plan = melange(w.graine); w.place = -1; w.fin = -1;
    for (const p of w.players) Object.assign(p, { x: 0, y: 0, z: F.Z, ang: Math.PI, toc: -9, but: null, attend: rnd(0.5, 1.6) });
  },
  choisir(w, p) { w.place = placeDe(p.x); w.item = w.items[w.plan.ordre[w.place]]; w.fin = 0; p.ang = Math.PI; w.fx.push(['choisi', xPlace(w.place), 0, w.place]); },
  action(w, p) {
    if (w.fin >= 0) return; if (w.t >= w.plan.fin) return this.choisir(w, p);
    if (w.t - p.toc > 0.7) { p.toc = w.t; w.fx.push(['toc', p.x, p.z]); } // trop tôt : le poulpe le gronde
  },
  tick(w, dt) {
    const p = w.players[0];
    if (w.fin >= 0) { w.fin += dt; const d = xPlace(w.place) - p.x; p.x += clamp(d, -F.VIT * dt, F.VIT * dt); if (w.fin >= F.FIN) w.over = true; return; }
    p.x = clamp(p.x + p.ix * F.VIT * dt, -F.BORD, F.BORD); p.ang = Math.abs(p.ix) > 0.15 ? Math.PI - Math.sign(p.ix) * Math.PI / 2 : Math.PI;
    if (w.t >= w.plan.fin + F.CHOIX) this.choisir(w, p);
  },
  bot(w, p, dt) {
    if (w.fin >= 0) return; if (w.t < w.plan.fin) { p.ix = 0; return; }
    p.but ??= (() => { // il suit le bon tonneau plus ou moins bien : sinon, il se trompe de peu, ou choisit au hasard
      const s = Math.min(1, p.skill), bons = w.plan.ordre.map((b, i) => [w.items[b], i]).filter(([it]) => it !== 'rate'), vise = bons.length ? bons[Math.floor(rnd(bons.length))][1] : 0, x = Math.random();
      return x < 0.15 + 0.5 * s ? vise : x < 0.5 + 0.35 * s ? clamp(vise + (Math.random() < 0.5 ? -1 : 1), 0, F.N - 1) : Math.floor(rnd(F.N));
    })();
    const d = xPlace(p.but) - p.x; p.ix = Math.abs(d) < 0.15 ? 0 : clamp(d * 1.6, -1, 1); if (!p.ix && (p.attend -= dt) <= 0) p.press = 1;
  },
  // t : heure ; s : graine du mélange ; i : lots, tonneau par tonneau ; c : place choisie ; g : scène de fin.
  extra: (w) => ({ t: +w.t.toFixed(3), s: w.graine, i: w.items, c: w.place, g: r2(w.fin) }),
};

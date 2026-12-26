// Caddie qui rit (case Objet, en solo) : on dévale le parking dans un caddie dont une roue est tordue, et on finit dans un des six rayons du magasin.
// La roue tire toujours du même côté, de plus en plus fort ; un coup de pied la redresse un instant. opts.items : ce qu'il y a dans chaque rayon (« rate » = Petit Tonnerre).
import { CADDIE as C, PLOT, MAMIE, FLAQUE, DOS, RAYON, piste, mamie, rayonDe, xRayon } from '../shared/caddie.js';
import { clamp, rnd, wobble } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, ou = (w, o, t = w.t) => (o.k === MAMIE ? mamie(o, t)[0] : o.x);

export const caddie = {
  time: C.MAX + C.FIN + 1, fixed: true, item: true, fine: true, buffer: true, prelude: C.ARRIVEE,
  init(w) {
    w.items = w.opts.items || ['rate', 'rate', 'rate', 'rate', 'rate', 'rate']; w.graine = Math.floor(Math.random() * 1e9); w.piste = piste(w.graine); w.cote = Math.random() < 0.5 ? -1 : 1; w.touches = []; w.got = null; w.fin = -1; w.phase = rnd(6);
    for (const p of w.players) Object.assign(p, { x: 0, z: 0, y: 0, d: 0, v: C.POUSSE, u: 0, ang: Math.PI, coup: -9, sonne: 0, glisse: 0, vol: -1, bord: -9, pense: 0, but: null, vise: 0 });
  },
  force(w, p) { return w.t - p.coup < C.COUP ? 0 : w.cote * (C.TIRE[0] + (C.TIRE[1] - C.TIRE[0]) * clamp((p.v - C.POUSSE) / (C.VMAX - C.POUSSE), 0, 1)) * (1 + C.SECOUE * Math.sin(w.t * 5.3 + w.phase)); },
  action(w, p) { if (w.fin >= 0 || w.t - p.coup < C.RECHARGE || p.vol >= 0) return; p.coup = w.t; w.fx.push(['pied', p.x, p.z, p.pid]); },
  tick(w, dt) {
    if (w.fin >= 0) { w.fin += dt; if (w.fin >= C.FIN) w.over = true; return; }
    const p = w.players[0]; p.sonne = Math.max(0, p.sonne - dt); p.glisse = Math.max(0, p.glisse - dt);
    if (p.vol >= 0 && (p.vol += dt) >= C.VOL) { p.vol = -1; w.fx.push(['retombe', p.x, p.z]); }
    p.y = p.vol >= 0 ? Math.sin(p.vol / C.VOL * Math.PI) * 1.15 : 0; p.v = Math.min(C.VMAX, p.v + C.MONTE * dt);
    const libre = p.sonne <= 0 && p.vol < 0, vise = (libre ? p.ix * C.VLAT * (p.glisse > 0 ? 0.35 : 1) : 0) + (p.vol < 0 ? this.force(w, p) : 0);
    if (p.vol < 0) p.u += (vise - p.u) * Math.min(1, dt * (p.sonne > 0 ? 1.2 : p.glisse > 0 ? 1.4 : C.MOU));
    p.x += p.u * dt; p.d = Math.min(C.L, p.d + p.v * dt); p.z = -p.d; p.ang = Math.PI - Math.atan2(p.u, p.v);
    if (Math.abs(p.x) > C.BORD) { const s = Math.sign(p.x); p.x = s * C.BORD; if (w.t - p.bord > 0.5) { p.bord = w.t; p.v *= 0.86; w.fx.push(['bord', p.x, p.z, s]); } p.u = -s * Math.max(2.5, Math.abs(p.u) * 0.7); }
    w.piste.forEach((o, i) => {
      if (w.touches.includes(i) || Math.abs(o.d - p.d) > 2) return;
      if (o.k === DOS) { if (p.d >= o.d) { w.touches.push(i); p.vol = 0; w.fx.push(['dos', p.x, p.z]); } return; }
      if (p.vol >= 0 && p.y > 0.45) return; const x = ou(w, o), dx = p.x - x; if (Math.hypot(dx, p.d - o.d) > RAYON[o.k] + (o.k === FLAQUE ? 0.1 : C.RC)) return;
      w.touches.push(i); const s = Math.sign(dx) || (Math.random() < 0.5 ? -1 : 1);
      if (o.k === PLOT) { p.v *= 0.9; p.u += s * 1.8; w.fx.push(['plot', x, -o.d, i, r2(p.v)]); }
      else if (o.k === FLAQUE) { p.glisse = C.GLISSE; w.fx.push(['flaque', x, -o.d, i]); }
      else { p.v *= 0.6; p.u = s * 6; p.sonne = C.SONNE; w.fx.push(['mamie', x, -o.d, i, s]); }
    });
    if (p.d >= C.L) { w.got = rayonDe(p.x); w.item = w.items[w.got]; w.fin = 0; p.y = 0; p.x = clamp(p.x, xRayon(w.got) - 0.3, xRayon(w.got) + 0.3); w.fx.push(['choc', p.x, p.z, w.got, w.item]); }
  },
  bot(w, p, dt) {
    if (w.fin >= 0) return; const s = Math.min(1, p.skill);
    p.but ??= (() => { const bons = w.items.map((it, i) => [it, i]).filter(([it]) => it !== 'rate'); return bons.length ? bons[Math.floor(rnd(bons.length))][1] : 0; })();
    if ((p.pense -= dt) <= 0) { // regarde devant et choisit une direction
      p.pense = 0.1 + (1 - s) * rnd(0.05, 0.3); const reste = C.L - p.d, vue = 6 + s * 9, fin = xRayon(p.but); let mieux = -1e9;
      for (let x = -C.BORD + 0.4; x < C.BORD; x += 0.7) {
        let n = -Math.abs(x - p.x) * 0.35 - Math.abs(x - fin) * (reste < 30 ? 1.4 : 0.12) + Math.random() * (1.1 - s);
        w.piste.forEach((o, i) => { const a = o.d - p.d; if (o.k === DOS || a < -0.5 || a > vue || w.touches.includes(i)) return; const e = Math.abs(x - ou(w, o, w.t + a / p.v)); if (e < RAYON[o.k] + C.RC + 0.35) n -= o.k === MAMIE ? 9 : o.k === FLAQUE ? 3 : 5; });
        if (n > mieux) { mieux = n; p.vise = x; }
      }
      p.vise += wobble(0.9 * (1.15 - s)); if (Math.abs(p.x - p.vise) > 1.4 && Math.sign(p.vise - p.x) !== w.cote && Math.random() < 0.25 + s * 0.4) p.press = 1;
    }
    p.ix = clamp((p.vise - p.x) * 1.1 - this.force(w, p) / C.VLAT * (0.35 + s * 0.6), -1, 1);
  },
  // t : heure ; s : graine de la piste ; i : objets des rayons ; c : côté où la roue tire ; v, u : vitesses ; k : depuis le coup de pied ; o : obstacles touchés ; h : [sonné, glisse, en l'air] ; r : rayon atteint ; g : scène d'arrivée.
  extra: (w) => { const p = w.players[0]; return { t: +w.t.toFixed(3), s: w.graine, i: w.items, c: w.cote, v: r2(p.v), u: r2(p.u), k: r2(Math.min(9, w.t - p.coup)), o: w.touches, h: [r2(p.sonne), r2(p.glisse), r2(p.vol)], r: w.got, g: r2(w.fin) }; },
};

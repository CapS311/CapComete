// Pipi Picasso : chacun recopie le même dessin dans la neige avec son jet. On maintient l'action pour faire couler, les directions pour viser.
// Puis les dessins sont exposés au musée avec leur pourcentage, et le meilleur arrose tout le monde.
import { PIPI as K, DESSIN, MUSEE, VICTOIRE, DESSINS, Copie, vessie, tremble, dureeMusee } from '../shared/pipi.js';
import { clamp, wobble } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100 || 0, X = K.L / 2 - 0.12, Y = K.H / 2 - 0.12, PAQUET = 40, NEUFS = 4;
export const pipi = {
  time: 120, fixed: true, scored: true, fine: true, prelude: K.ARRIVEE,
  init(w) {
    w.phase = DESSIN; w.depuis = 0; w.ordre = []; w.d = w.opts.dessin ?? Math.floor(Math.random() * DESSINS.length); w.max = vessie(w.d); w.tour = 0;
    for (const p of w.players) Object.assign(p, { held: false, ax: 0, ay: 0, sx: 0, sy: 0, coule: false, dehors: false, vessie: w.max, copie: new Copie(w.d), trace: [], graine: Math.random() * 100, plan: null });
  },
  support: () => true,
  // Le premier est toujours seul : à égalité parfaite, celui à qui il en reste le plus passe devant.
  valeur: (w, p) => p.copie.score + p.vessie * 1e-3 + p.graine * 1e-5,
  action() {},
  passe(w, s) { w.phase = s; w.depuis = w.t; },
  tick(w, dt) {
    const t = w.t - w.depuis;
    if (w.phase === DESSIN) {
      for (const p of w.players) this.jet(w, p, dt);
      if (w.players.every((p) => p.vessie <= 0)) w.sec ??= w.t; // plus une goutte chez personne
      if (t < K.TEMPS && !(w.sec !== undefined && w.t - w.sec > 1)) return;
      for (const p of w.players) { p.coule = false; p.score = Math.round(p.copie.score * 10) / 10; }
      if (w.opts.entrainement) { w.over = true; return; }
      w.ordre = [...w.players].sort((a, b) => this.valeur(w, a) - this.valeur(w, b)).map((p) => [p.pid, p.score]); this.passe(w, MUSEE);
    } else if (w.phase === MUSEE) { if (t >= dureeMusee(w.players.length)) this.passe(w, VICTOIRE); } else if (t >= K.FIN) w.over = true;
  },
  jet(w, p, dt) {
    const etait = p.coule; p.coule = !!p.held && p.vessie > 0; const v = p.coule ? K.VIT : K.SAUTE, k = Math.min(1, dt * K.ELAN);
    p.vx += (p.ix * v - p.vx) * k; p.vz += (-p.iz * v - p.vz) * k; // z vers le bas de l'écran, y vers le haut de la toile
    p.ax = clamp(p.ax + p.vx * dt, -X, X); p.ay = clamp(p.ay + p.vz * dt, -Y, Y);
    if (p.coule) p.vessie = Math.max(0, p.vessie - dt); if (w.opts.entrainement) p.done = p.vessie <= 0; const reste = p.vessie / w.max, [tx, ty] = p.coule ? tremble(w.t, p.graine, clamp(1 - reste / K.ENVIE, 0, 1)) : [0, 0];
    p.sx = clamp(p.ax + tx, -X, X); p.sy = clamp(p.ay + ty, -Y, Y); p.dehors = p.coule && p.copie.coule(p.sx, p.sy, dt) > 0.4; if (!p.coule) return;
    const d = p.trace.at(-1), debut = !etait || !d, l = debut ? 1 : Math.hypot(p.sx - d[0], p.sy - d[1]); if (l < K.PAS) return;
    const n = debut ? 1 : Math.ceil(l / K.PAS), [x0, y0] = debut ? [p.sx, p.sy] : d; for (let i = 1; i <= n; i++) p.copie.goutte(x0 + (p.sx - x0) * i / n, y0 + (p.sy - y0) * i / n);
    p.trace.push([r2(p.sx), r2(p.sy), debut ? 1 : 0]);
  },
  // Le bot suit les traits dans l'ordre le plus court. Moins il est doué, plus il s'écarte, coupe les virages et oublie des morceaux.
  bot(w, p, dt) {
    if (w.phase !== DESSIN) { p.held = false; return; } const nul = 1 - p.skill;
    if (!p.plan) {
      const reste = DESSINS[w.d].traits.map((t) => t); p.plan = []; let x = 0, y = 0; // on commence par le plus long
      reste.sort((a, b) => b.length - a.length); const premier = reste.shift(); p.plan.push(premier); [x, y] = premier.at(-1);
      while (reste.length) { let b = 0, m = 1e9, inv = false; reste.forEach((t, i) => { for (const e of [0, 1]) { const q = e ? t.at(-1) : t[0], d = Math.hypot(q[0] - x, q[1] - y); if (d < m) { m = d; b = i; inv = !!e; } } }); const t = reste.splice(b, 1)[0]; p.plan.push(inv ? [...t].reverse() : t); [x, y] = p.plan.at(-1).at(-1); }
      p.plan = p.plan.filter((_, i) => i === 0 || Math.random() > nul * 0.55); Object.assign(p, { it: 0, ik: 0, pause: 0.3 + Math.random() * 0.6, ex: 0, ey: 0, bx: 0, by: 0, pense: 0 });
    }
    const T = p.plan[p.it]; if (!T || (p.pause -= dt) > 0) { p.held = false; p.ix = p.iz = 0; return; }
    if ((p.pense -= dt) <= 0) { p.pense = 0.25 + Math.random() * 0.4; const e = 0.09 + nul * 0.36; p.bx = wobble(e); p.by = wobble(e); } p.ex += (p.bx - p.ex) * dt * 4; p.ey += (p.by - p.ey) * dt * 4; // écart qui dérive
    const vise = T[Math.min(T.length - 1, p.ik)], pose = p.ik > 0, tx = vise[0] + p.ex * (pose ? 1 : 0.4), ty = vise[1] + p.ey * (pose ? 1 : 0.4), dx = tx - p.ax, dy = ty - p.ay, d = Math.hypot(dx, dy);
    if (!pose) { p.held = false; if (d < 0.12) { p.ik = 1; p.pause = 0.05; } } else { p.held = true; while (p.ik < T.length && Math.hypot(T[p.ik][0] + p.ex - p.ax, T[p.ik][1] + p.ey - p.ay) < 0.16 + nul * 0.1) p.ik++; if (p.ik >= T.length) { p.it++; p.ik = 0; p.pause = 0.1 + nul * 0.3; p.held = false; } }
    const f = pose ? 0.62 + p.skill * 0.3 : Math.min(1, 0.25 + d * 1.6); p.ix = d > 0.02 ? dx / d * f : 0; p.iz = d > 0.02 ? -dy / d * f : 0;
  },
  // s : moment ; T et d : heure du mini-jeu et début de ce moment ; m : modèle ; o : ordre du musée [joueur, pourcentage], du dernier au premier ;
  // j : [joueur, viseur x, y, jet (0 arrêté, 1 sur la ligne, 2 à côté), vessie de 1 à 0, pourcentage actuel, nombre de points, derniers points] ; r : un morceau de trace relu à tour de rôle, pour ceux qui arrivent en cours de route.
  extra(w) {
    const L = w.players, q = L[w.tour % L.length], a = Math.floor(w.tour / L.length) * PAQUET % (Math.ceil(Math.max(1, ...L.map((p) => p.trace.length)) / PAQUET) * PAQUET); w.tour++;
    return { s: w.phase, T: r2(w.t), d: r2(w.depuis), m: w.d, o: w.ordre, j: L.map((p) => { const n = p.trace.length; return [p.pid, r2(p.sx), r2(p.sy), p.coule ? (p.dehors ? 2 : 1) : 0, r2(p.vessie / w.max), Math.floor(p.copie.score), n, p.trace.slice(-NEUFS).flat()]; }), r: [q.pid, a, q.trace.slice(a, a + PAQUET).flat()] };
  },
};

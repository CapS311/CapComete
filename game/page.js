// Saut de page : tout le monde grimpe sur le même écran. Le saut est automatique, on choisit seulement gauche ou droite.
// Une plateforme se dissipe d'autant plus vite que des joueurs différents y ont sauté. Sorti par le bas : éliminé.
import { PAGE as P, SORTES as S, demiPage, ecartPage, montee } from '../shared/page.js';
import { clamp, rnd, wobble } from './utils.js';

const G = P.GRAVITE;
const vie = (b) => (b.k === S.DECHIRE ? P.DECHIRE : P.VIE[Math.min(P.VIE.length, b.qui.size) - 1]);
const tour = (x, X) => ecartPage(x, X);

// Rangées de plateformes : bien réparties en largeur, de plus en plus espacées et étroites avec la hauteur.
function rangee(w) {
  const y = w.haut, k = Math.min(1, y / 130), n = w.players.length, base = 2.05 + Math.min(n, 8) * 0.31, nb = Math.max(2, Math.floor(base - k * 0.7 + Math.random())), part = 2 * w.X / nb;
  for (let i = 0; i < nb; i++) {
    const r = Math.random(), sorte = y < 4 ? S.SIMPLE : r < 0.08 ? S.TROMBONE : r < 0.17 + k * 0.1 ? S.POSTIT : r < 0.26 + k * 0.32 ? S.DECHIRE : S.SIMPLE;
    const l = sorte === S.TROMBONE ? 1.9 : sorte === S.POSTIT ? 2.1 : rnd(2.5, 3) - k * 0.6, x = -w.X + part * (i + 0.5) + rnd(-0.5, 0.5) * Math.max(0, part - l);
    w.plats.push({ id: ++w.oid, k: sorte, x: clamp(x, -w.X + l / 2, w.X - l / 2), y: y + rnd(-0.3, 0.3), l, vie: 1, qui: new Set(), vx: 0, sens: Math.random() < 0.5 ? -1 : 1 });
  }
  w.haut += 2.15 + k * 0.5;
}

// Secondes avant de retomber à la hauteur y, ou null si elle est trop haute pour ce saut.
function retombe(p, y) { const d = p.vy * p.vy - 2 * G * (y - p.y); return d < 0 ? null : (p.vy + Math.sqrt(d)) / G; }

export const page = {
  time: 80, survival: true, fine: true, fixed: true,
  init(w) {
    w.X = demiPage(w.players.length); w.cam = -2.6; w.vcam = 0; w.plats = []; w.oid = 0; w.haut = 2.3;
    w.plats.push({ id: ++w.oid, k: S.REGLE, x: 0, y: 0, l: 2 * w.X + 4, vie: 1, qui: new Set(), vx: 0, sens: 1 });
    while (w.haut < w.cam + P.H + 5) rangee(w);
    const n = w.players.length, ordre = w.players.map((_, i) => i).sort(() => Math.random() - 0.5);
    w.players.forEach((p, i) => Object.assign(p, { x: (ordre[i] - (n - 1) / 2) * (2 * w.X - 2) / n, repit: 0, but: null, err: 0, pense: 0 }));
  },
  action() {},
  tick(w, dt) {
    for (const p of w.players) if (p.alive) this.bouge(w, p, dt);
    this.contacts(w, dt);
    // Plateformes : elles s'usent dès le premier saut, le post-it décollé glisse.
    for (const b of w.plats) {
      if (b.vx) b.x = tour(b.x + b.vx * dt, w.X);
      if (b.qui.size && b.k !== S.REGLE) { b.vie -= dt / vie(b); if (b.vie <= 0) w.fx.push([b.k === S.DECHIRE ? 'dechire' : 'dissipe', b.x, b.y, b.l, b.k]); }
    }
    w.plats = w.plats.filter((b) => b.vie > 0 && b.y > w.cam - 4);
    // L'écran suit les plus rapides, et monte de toute façon.
    const avant = w.cam, tete = Math.max(-1e9, ...w.players.filter((p) => p.alive).map((p) => p.y));
    w.cam = Math.max(w.cam + montee(w.t) * dt, w.cam + (tete - P.H * P.SUIVI - w.cam) * (1 - Math.exp(-7 * dt))); w.vcam = (w.cam - avant) / dt;
    while (w.haut < w.cam + P.H + 5) rangee(w);
    for (const p of w.players) if (p.alive && p.y + P.TAILLE < w.cam - 0.2) { w.out(p); w.fx.push(['sortie', p.x, p.pid]); }
  },
  bouge(w, p, dt) {
    p.repit = Math.max(0, p.repit - dt);
    const but = p.stun > 0 ? 0 : clamp(p.ix, -1, 1) * P.VITESSE; p.vx += (but - p.vx) * Math.min(1, dt * (p.stun > 0 ? 3 : 10));
    if (Math.abs(p.ix) > 0.15) p.ang = Math.sign(p.ix) * 0.6; else p.ang = 0; // toujours tourné vers nous
    const y0 = p.y; p.x = tour(p.x + p.vx * dt, w.X); p.y += p.vy * dt - G * dt * dt / 2; p.vy -= G * dt; p.grounded = false;
    if (p.vy > 0) return;
    let sol = null; for (const b of w.plats) if (y0 >= b.y - 0.02 && p.y <= b.y && Math.abs(ecartPage(p.x - b.x, w.X)) < b.l / 2 + 0.28 && (!sol || b.y > sol.y)) sol = b;
    if (!sol) return;
    p.y = sol.y; p.vy = sol.k === S.TROMBONE ? P.RESSORT : P.SAUT; p.but = null; p.pense = 0;
    const neuf = !sol.qui.has(p.pid); sol.qui.add(p.pid); if (sol.k === S.POSTIT && !sol.vx) sol.vx = sol.sens * P.GLISSE;
    w.fx.push(['saute', p.x, p.y, p.pid, sol.k, sol.id, neuf && sol.k !== S.REGLE ? sol.qui.size : 0]);
  },
  // Sauter sur une tête propulse, et renvoie l'autre vers le bas. Côte à côte, on se gêne un peu.
  contacts(w, dt) {
    const L = w.players.filter((p) => p.alive);
    for (const a of L) for (const b of L) {
      if (a === b) continue; const dx = ecartPage(a.x - b.x, w.X), dy = a.y - b.y;
      if (a.vy < 0 && a.vy < b.vy - 1 && dy > P.TAILLE * 0.55 && dy < P.TAILLE + 0.1 && Math.abs(dx) < 0.8 && b.repit <= 0 && w.t > 1) {
        a.vy = P.TETE; a.but = null; b.vy = Math.min(b.vy, -7); b.stun = 0.3; b.repit = 1.2; b.but = null; w.fx.push(['tete', a.x, a.y, a.pid, b.pid]);
      } else if (a.pid < b.pid && Math.abs(dx) < 0.75 && Math.abs(dy) < 1) { const s = (dx || (a.pid % 2 ? 0.01 : -0.01)) > 0 ? 1 : -1, f = (0.75 - Math.abs(dx)) * 4 * dt; a.x = tour(a.x + s * f, w.X); b.x = tour(b.x - s * f, w.X); }
    }
  },
  bot(w, p, dt) {
    p.pense -= dt; if (p.but && !w.plats.includes(p.but)) { p.but = null; p.pense = Math.max(p.pense, 0.12); }
    if (!p.but && p.pense <= 0) {
      let top = -1e9; p.pense = 0.15;
      for (const b of w.plats) {
        if (b.y < w.cam + 0.4 && b.k !== S.REGLE) continue; const t = retombe(p, b.y); if (t === null || t < 0.05) continue;
        const x = b.x + b.vx * t, d = Math.abs(ecartPage(x - p.x, w.X)), marge = P.VITESSE * 0.88 * t + b.l / 2 - d - 0.3; if (marge < 0) continue;
        if (b.y < w.cam + montee(w.t) * t || (b.qui.size && b.vie * vie(b) < t + 0.05)) continue; // hors de l'écran ou disparue avant l'arrivée
        const foule = w.players.filter((q) => q !== p && q.alive && q.but === b).length;
        const v = (b.y - p.y) * 1.1 + Math.min(1.5, marge) * 0.8 + (b.k === S.TROMBONE ? 3.5 : b.k === S.DECHIRE ? -foule * 1.6 : 0) - foule * 0.7 - d * 0.06 + rnd(0, 1) * (2.6 - p.skill * 2);
        if (v > top) { top = v; p.but = b; }
      }
      p.err = wobble(1 - p.skill * 0.65 + Math.min(0.6, w.t / 100)); // plus ça monte vite, plus on vise mal
    }
    if (!p.but) { p.ix = 0; return; }
    const t = Math.max(0, retombe(p, p.but.y) ?? 0), d = ecartPage(p.but.x + p.but.vx * t + p.err - p.x, w.X); p.ix = Math.abs(d) < 0.15 ? 0 : clamp(d * 0.9, -1, 1);
  },
  // t : heure ; X : demi-page ; c et m : bas de l'écran et sa vitesse ; v : vitesses [joueur, vx, vy] ; b : plateformes [numéro, sorte, x, y, largeur, vie, vitesse, joueurs passés, sens].
  extra: (w) => {
    const r = (v) => Math.round(v * 100) / 100;
    return { t: +w.t.toFixed(3), X: w.X, c: +w.cam.toFixed(3), m: r(w.vcam), v: w.players.filter((p) => p.alive).map((p) => [p.pid, r(p.vx), r(p.vy)]), b: w.plats.map((b) => [b.id, b.k, r(b.x), r(b.y), r(b.l), r(b.vie), b.vx, b.qui.size, b.sens]) };
  },
};

// Bonne couleur : un panneau annonce une couleur, seules les dalles de cette couleur restent hautes.
// Étapes d'une manche : 0 mélange (panneau caché), 1 annonce (il faut courir), 2 chute des autres dalles.
import { COULEUR as K, cases, chute, marge, rares, trajet } from '../shared/arenes.js';
import { armer, cibleDe, frapper, recharges, reposer } from './coup.js';
import { pick, ring, rnd, steer } from './utils.js';

const VITE = 5.6, BORD = 0.24; // vitesse de course ; un pied qui dépasse à peine d'une dalle tient encore
const sauter = (p, t) => { p.vy = K.SAUT; p.grounded = false; p.saut0 = t; p.veut = -9; };
const place = (w, i) => [((i % w.n) - (w.n - 1) / 2) * K.S, (Math.floor(i / w.n) - (w.n - 1) / 2) * K.S];
// Distance à parcourir pour poser le pied sur la dalle i.
const loin = (w, p, i) => { const [x, z] = place(w, i), h = K.S / 2 - 0.1; return Math.hypot(Math.max(0, Math.abs(p.x - x) - h), Math.max(0, Math.abs(p.z - z) - h)); };
const justes = (w, c = w.want) => w.cells.flatMap((v, i) => (v === c ? [i] : []));
// Temps donné : de quoi arriver pour le joueur le plus loin, plus une marge qui fond de manche en manche ; à la fin, seul le mieux placé a tout son temps.
const delai = (w, c) => { const L = justes(w, c); const D = w.players.filter((p) => p.alive && !p.lost).map((p) => Math.min(...L.map((i) => loin(w, p, i)))), k = trajet(w.round); return D.length ? marge(w.round) + (k * Math.max(...D) + (1 - k) * Math.min(...D)) / VITE : 1; };

// Répartition : une ou deux couleurs dominent, les autres sont rares. Au premier tour, tout est à peu près égal.
function repartir(r, n) {
  const gros = r === 1 ? 0 : Math.random() < 0.5 ? 1 : 2, L = Array.from({ length: 5 }, (_, i) => (i < gros ? 0 : Math.max(1, Math.round(rares(r, n) * rnd(0.6, 1.4))))), reste = n - L.reduce((a, b) => a + b, 0);
  if (gros === 2) { L[0] = Math.round(reste * rnd(0.35, 0.65)); L[1] = reste - L[0]; } else if (gros) L[0] = reste; else for (let k = Math.abs(reste); k > 0; k--) { const i = Math.floor(rnd(5)); L[i] = Math.max(1, L[i] + Math.sign(reste)); } if (!gros) L[L.indexOf(Math.max(...L))] += n - L.reduce((a, b) => a + b, 0);
  for (let i = 4; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L;
}
function manche(w) {
  w.round++; const n = w.n * w.n, sac = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [sac[i], sac[j]] = [sac[j], sac[i]]; }
  // La couleur est tirée sans regarder la répartition : le nombre de dalles ne donne aucun indice.
  const want = pick([0, 1, 2, 3, 4]), feinte = w.round >= K.FEINTE && Math.random() < Math.min(0.6, 0.3 + (w.round - K.FEINTE) * 0.06) ? pick([0, 1, 2, 3, 4].filter((c) => c !== want)) : -1;
  w.cells = new Array(n); let i = 0; repartir(w.round, n).forEach((k, c) => { while (k-- > 0) w.cells[sac[i++]] = c; });
  Object.assign(w, { want, feinte, montre: -1, change: 0, stage: 0, left: Math.max(0.6, 1.2 - w.round * 0.07), max: 1 });
  for (const p of w.players) p.but = undefined;
}
function annonce(w, c) {
  w.montre = c; w.stage = 1; w.left = w.max = c === w.want ? delai(w, c) : rnd(0.7, 1.1); w.fx.push([w.change ? 'change' : 'annonce', 0, 0, c]);
  for (const p of w.players) { p.reflexe = rnd(0.22, 0.4) + (1 - p.skill) * rnd(0, 0.55); p.but = undefined; p.rate = Math.random() < (1.05 - p.skill) * Math.min(0.12, 0.02 + w.round * 0.01); }
}

export const couleur = {
  time: 70, survival: true, fine: true, buffer: true,
  init(w) {
    w.n = cases(w.players.length); w.round = w.boss ? 2 : 0; w.want = -1; w.fin = 0; ring(w, w.n * K.S * 0.3);
    for (const p of w.players) { armer(p); Object.assign(p, { veut: -9, saut0: -9, lost: false }); } manche(w);
  },
  support(w, p) {
    if (p.lost) return false; const at = (x, z) => { const c = Math.floor(x / K.S + w.n / 2), r = Math.floor(z / K.S + w.n / 2); return c >= 0 && r >= 0 && c < w.n && r < w.n && (w.stage < 2 || w.cells[r * w.n + c] === w.want); };
    return [[0, 0], [BORD, 0], [-BORD, 0], [0, BORD], [0, -BORD]].some(([a, b]) => at(p.x + a, p.z + b));
  },
  tick(w, dt) {
    const h = w.n * K.S / 2 - 0.25;
    for (const p of w.players) if (p.alive) {
      reposer(p, dt, K.COUP); p.x = Math.max(-h, Math.min(h, p.x)); p.z = Math.max(-h, Math.min(h, p.z));
      if (!p.grounded) p.vy -= (K.GRAVITE - 20) * dt; else if (p.stun <= 0 && w.t - p.veut < K.APPUI) sauter(p, w.t);
      if (p.y < -1 && !p.lost) { p.lost = true; w.fx.push(['perdu', p.x, p.z, p.pid]); }
      p.vy = Math.max(-12, p.vy); if (p.y < -5.5) { p.y = -5.5; p.vy = 0; } // il attend la fin de la chute : tous ceux d'une même manche sortent ensemble
    }
    if ((w.left -= dt) > 0) return;
    if (w.stage === 0) annonce(w, w.feinte >= 0 ? w.feinte : w.want);
    else if (w.stage === 1 && w.montre !== w.want) { w.change = 1; annonce(w, w.want); }
    else if (w.stage === 1) { w.stage = 2; w.left = chute(w.round); w.fx.push(['tombe', 0, 0]); }
    else { for (const p of w.players) if (p.lost && p.alive) w.out(p); manche(w); }
  },
  action(w, p) { if (p.grounded && p.stun <= 0) sauter(p, w.t - 1 / 30); else p.veut = w.t; },
  coup: (w, p) => frapper(w, p, K.COUP),
  bot(w, p, dt) {
    if (p.lost) return; if (w.stage === 1) p.reflexe -= dt;
    if (w.stage === 0 && p.but === undefined) { const h = w.n * K.S * (0.36 - p.skill * 0.16); p.but = [rnd(-h, h), rnd(-h, h)]; } // les bons bots reviennent vers le milieu
    if (w.stage === 1 && p.reflexe <= 0 && !p.but) {
      const L = p.rate ? justes(w, (w.montre + 1) % 5) : justes(w, w.montre), [a, b] = L.sort((i, j) => loin(w, p, i) - loin(w, p, j)), [x, z] = place(w, b !== undefined && Math.random() > 0.6 + p.skill * 0.4 ? b : a), m = K.S / 2 - 0.45; p.but = [x + rnd(-m, m), z + rnd(-m, m)];
    }
    if (w.stage === 2 || !p.but) p.ix = p.iz = 0; else steer(p, p.but[0], p.but[1], 0.3);
    if (w.stage !== 1 || w.montre !== w.want) return;
    const v = p.recharge <= 0 && w.round > 1 ? cibleDe(w, p, K.COUP.PORTEE - 0.15) : null; if (v && Math.random() < dt * (0.25 + p.skill * 0.5) * (w.left < 1.2 ? 2 : 0.6)) p.frappe = 1;
    if (w.left < 0.12 && p.but && p.grounded && Math.min(...justes(w).map((i) => loin(w, p, i))) > 0 && Math.random() < p.skill) p.press = 1; // dernier bond
  },
  // t : heure exacte ; j : [joueur, depuis quand il saute] ; n : côté de la grille ; c : couleurs ; w : couleur montrée ou -1 ; s : étape ; l, m : temps restant et total ; f : le panneau vient de changer d'avis ; k : recharge du coup.
  extra: (w) => ({ t: +w.t.toFixed(4), j: w.players.filter((p) => p.alive && !p.lost && !p.grounded && p.vy > -K.SAUT && w.t - p.saut0 < 0.6).map((p) => [p.pid, +(w.t - p.saut0).toFixed(3)]), n: w.n, c: w.cells.join(''), w: w.montre, s: w.stage, l: +Math.max(0, w.left).toFixed(2), m: +w.max.toFixed(2), r: w.round, f: w.change, k: recharges(w, K.COUP) }),
};

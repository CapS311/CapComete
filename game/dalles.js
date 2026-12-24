// Dalles fragiles : chaque dalle touchée se fissure puis tombe. Elles repoussent au début, puis plus du tout.
import { DALLES as D, hexes, rangees, tenue } from '../shared/arenes.js';
import { ring, rnd } from './utils.js';

const DEPART = 2.5; // au départ, la dalle attend le premier pas du joueur, au plus ce temps-là
const JUMP = 7.2, MARGE = 0.26, SONDES = Array.from({ length: 6 }, (_, i) => [Math.sin(i * Math.PI / 3) * MARGE, Math.cos(i * Math.PI / 3) * MARGE]);
const age = (w) => w.t + (w.boss ? 6 : 0); // l'épreuve du Baron est courte : elle commence déjà rapide
const leap = (p) => { p.vy = JUMP; p.want = -1; p.ground = -9; };

// Temps avant le retour d'une dalle : réglé sur le nombre de joueurs encore debout, pour que la part de trous monte de la même façon à 2 ou à 8.
const retour = (w) => { const n = w.players.filter((p) => p.alive).length || 1, trous = 0.16 + 0.3 * Math.min(1, age(w) / D.REPOUSSE); return Math.max(1.3, Math.min(7, trous * w.tiles.length / (2.8 * n))); };

// Dalle qui porte le joueur : celle sous ses pieds, sinon une voisine s'il dépasse à peine du bord.
function under(w, x, z) {
  const c = w.grid.at(x, z); if (c >= 0 && w.tiles[c] >= 0) return c;
  for (const [a, b] of SONDES) { const k = w.grid.at(x + a, z + b); if (k >= 0 && w.tiles[k] >= 0) return k; }
  return -1;
}

export const dalles = {
  time: 60, survival: true,
  init(w) {
    w.size = rangees(w.players.length); w.grid = hexes(w.size); w.tiles = new Array(w.grid.cells.length).fill(0); // 0 intacte, positif : va tomber, négatif : tombée
    ring(w, w.size * 1.3); for (const p of w.players) Object.assign(p, { want: -1, ground: 0, goal: -1, think: 0 });
  },
  support: (w, p) => under(w, p.x, p.z) >= 0,
  tick(w, dt) {
    for (const p of w.players) {
      if (p.alive && p.grounded) {
        p.ground = w.t; const c = under(w, p.x, p.z); p.moved ||= Math.hypot(p.ix, p.iz) > 0.15; if (c >= 0 && w.tiles[c] === 0 && (p.moved || w.t > DEPART)) w.tiles[c] = tenue(age(w));
        if (p.want >= 0 && w.t - p.want < 0.15) leap(p);
      }
      if (!p.lost && p.y < -1) { p.lost = true; w.fx.push(['perdu', p.x, p.z, p.pid]); }
    }
    const grow = age(w) < D.REPOUSSE, vide = retour(w); if (!grow && !w.told) { w.told = true; w.fx.push(['fin', 0, 0]); }
    w.tiles = w.tiles.map((v) => (v > 0 ? (v - dt <= 0 ? -vide : v - dt) : v < 0 && (grow || v > -D.POUSSE) ? Math.min(0, v + dt) : v));
  },
  // Un appui juste avant d'atterrir, ou juste après avoir quitté le bord, compte quand même.
  action(w, p) { if (p.grounded || (w.t - p.ground < 0.1 && p.vy <= 0)) leap(p); else p.want = w.t; },
  bot(w, p, dt) {
    const { cells, near } = w.grid, d = (i) => Math.hypot(cells[i][0] - p.x, cells[i][1] - p.z), here = under(w, p.x, p.z);
    p.think -= dt;
    if (p.goal < 0 || w.tiles[p.goal] !== 0 || here === p.goal || p.think <= 0) {
      let best = -1e9; p.goal = -1; p.think = 1.2;
      cells.forEach((_, i) => {
        const k = d(i); if (w.tiles[i] !== 0 || i === here || k > 4.4 - p.skill * 0.8) return;
        // Les bons bots gardent de la place autour d'eux et évitent les autres.
        const room = near[i].reduce((s, n) => s + (w.tiles[n] === 0 ? 1 + near[n].filter((o) => w.tiles[o] === 0).length * 0.12 : 0), 0), crowd = w.players.filter((q) => q !== p && q.alive && Math.hypot(cells[i][0] - q.x, cells[i][1] - q.z) < 1.8).length;
        const v = room * 0.5 * p.skill - crowd * p.skill - k * 0.9 + rnd(Math.max(0.2, 3.4 - p.skill * 3.2)); if (v > best) { best = v; p.goal = i; }
      });
    }
    // Coincé : il vise la dalle intacte la plus proche, même loin, en repassant sur les dalles fissurées.
    if (p.goal < 0) { let m = 1e9; cells.forEach((_, i) => { if (w.tiles[i] === 0 && i !== here && d(i) < m) { m = d(i); p.goal = i; } }); p.think = 0.3; }
    if (p.goal < 0) { if (p.grounded) p.press = 1; return; }
    const [x, z] = cells[p.goal], k = d(p.goal) || 1; p.ix = (x - p.x) / k; p.iz = (z - p.z) / k; if (k < 0.2) p.ix = p.iz = 0;
    if (p.grounded && under(w, p.x + p.ix * 0.65, p.z + p.iz * 0.65) < 0 && Math.random() < 0.15 + p.skill * 0.85) p.press = 1;
  },
  // d : tenue actuelle des dalles. g : 0 intacte, 1 fissurée, 2 tombée, 3 repousse. r : secondes de repousse restantes.
  extra: (w) => ({ n: w.size, d: +tenue(age(w)).toFixed(2), r: Math.max(0, Math.ceil(D.REPOUSSE - age(w))), g: w.tiles.map((v) => (v > 0 ? 1 : v === 0 ? 0 : v > -D.POUSSE ? 3 : 2)).join('') }),
};

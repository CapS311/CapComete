// Gare à la boule : tout le monde dévale la pente à la même vitesse devant une boule géante. On esquive, on saute, on frappe.
// Chaque choc fait perdre de l'avance, et elle ne se rattrape pas. La boule écrase ceux qu'elle rejoint. Le dernier debout gagne.
import { BOULE as B, OBSTACLES, demiPiste, largeur, front, vitesse } from '../shared/boule.js';
import { clamp, rnd, pick, wobble } from './utils.js';

const CORPS = 0.36, K = B.COUP, SOL = 2 * B.SAUT / B.GRAVITE; // demi-largeur d'un joueur face aux obstacles ; coup ; durée d'un saut

// Rangée d'obstacles : soit il reste un passage atteignable depuis la rangée d'avant, soit tout se saute à cet endroit.
function rangee(w) {
  const z = w.prochain, v = Math.max(11, w.v), t = w.t + Math.max(0, z - w.c - 10) / v, k = Math.min(1, t / 50), n = w.players.length, W = largeur(z, w.X);
  const duree = 1.3 - 0.45 * k, pas = B.LATERAL * 0.55 * duree, demi = 1.6 - 0.35 * k + (n > 5 ? 0.35 : 0), barre = t > 5 && !w.barre && Math.random() < 0.22 + 0.16 * k; w.barre = barre;
  w.sur = clamp(w.sur + rnd(-pas, pas), -(W - demi), W - demi);
  const pose = (type, x, dz = rnd(-0.6, 0.6), libre = true) => { const o = OBSTACLES[type]; x = clamp(x, -W + o.w, W - o.w); if ((libre && Math.abs(x - w.sur) < o.w + demi) || w.obst.some((q) => Math.abs(q.z - z) < 2 && Math.abs(q.x - x) < q.w + o.w + 0.1)) return false; w.obst.push({ id: ++w.oid, k: type, x, z: z + dz, w: o.w, p: o.p }); return true; };
  if (barre) { // toute la largeur est prise : il faut sauter
    let x = -W; while (x < W - 0.3) { const reste = W - x, type = reste > 3.8 && Math.random() < 0.7 ? 1 : 0, l = OBSTACLES[type].w; if (Math.random() < 0.12 + 0.2 * k && reste > 2.6 && Math.abs(x + 1.25 - w.sur) > 1.25 + demi) { pose(3, x + 1.25, 0); x += 2.6; } else { pose(type, x + l, rnd(-0.15, 0.15), false); x += 2 * l + 0.12; } }
  } else {
    const sorte = () => { const r = Math.random(); return r < 0.36 ? 0 : r < 0.56 ? 1 : r < 0.7 ? 2 : 3; };
    // Un obstacle vise souvent quelqu'un : rester sur place ne suffit jamais longtemps.
    const debout = w.players.filter((p) => p.alive); if (debout.length && Math.random() < 0.65) pose(pick([0, 1, 3, 3]), pick(debout).x + rnd(-0.4, 0.4));
    for (let x = -W + rnd(1); x < W; ) { const type = sorte(), l = OBSTACLES[type].w; if (Math.random() < 0.5 + 0.35 * k) pose(type, x + l); x += 2 * l + rnd(0.2, 1.1); }
  }
  w.prochain += v * duree;
}

const sauter = (w, p) => { p.saut = 0; p.veut = -9; };
const perdre = (p, d, s) => { p.recul = Math.max(p.recul, 0) + d; p.bloque = Math.max(p.bloque, s); p.stun = p.bloque; }; // l'avance perdue s'en va en un court instant

export const boule = {
  time: 100, survival: true, fine: true, fixed: true, buffer: true,
  init(w) {
    w.X = demiPiste(w.players.length); w.c = 0; w.v = 0; w.obst = []; w.oid = 0; w.sur = 0; w.feu = false; w.barre = true; const n = w.players.length, z0 = front(0, w.X) + B.AVANCE, ordre = w.players.map((_, i) => i).sort(() => Math.random() - 0.5);
    w.prochain = z0 + 17; while (w.prochain < 45) rangee(w);
    w.players.forEach((p, i) => Object.assign(p, { x: (ordre[i] - (n - 1) / 2) * Math.min(2.2, (2 * w.X - 1.8) / Math.max(1, n - 1)), z: z0, saut: -1, veut: -9, recul: 0, bloque: 0, grace: 0, recharge: 0, repit: 0, vu: null, but: 0, pense: 0, faux: 0, appel: 0.25 }));
  },
  action(w, p) { if (p.saut < 0 && p.bloque <= 0) sauter(w, p); else p.veut = w.t; },
  // Coup : le voisin le plus proche part sur le côté et perd un peu d'avance.
  coup(w, p) {
    if (p.recharge > 0 || p.bloque > 0) return; p.recharge = K.RECHARGE; const v = this.cible(w, p);
    if (v) { const s = Math.sign(v.x - p.x) || pick([-1, 1]); v.vx = s * K.POUSSE; v.repit = K.REPIT; perdre(v, K.PERTE, K.KO); }
    w.fx.push(['coup', p.x, p.z, p.pid, v ? v.pid : 0]);
  },
  cible(w, p) {
    let best = null, m = 9; for (const q of w.players) { const dx = Math.abs(q.x - p.x), dz = Math.abs(q.z - p.z); if (q === p || !q.alive || q.repit > 0 || dx > K.COTE || dz > K.PROF || Math.abs(q.y - p.y) > 1) continue; const d = dx + dz; if (d < m) { m = d; best = q; } } return best;
  },
  tick(w, dt) {
    w.v = vitesse(w.t); w.c += w.v * dt; if (!w.feu && w.t >= B.FEU) { w.feu = true; w.fx.push(['embrase']); }
    while (w.prochain < w.c + 45) rangee(w);
    for (const p of w.players) if (p.alive) this.court(w, p, dt);
    this.epaules(w);
    for (const p of w.players) if (p.alive && p.z < front(p.x, w.X)) { w.out(p); w.fx.push(['ecrase', p.x, p.z, p.pid]); }
    w.obst = w.obst.filter((o) => !o.casse && o.z > w.c + 1);
  },
  court(w, p, dt) {
    p.recharge = Math.max(0, p.recharge - dt); p.repit = Math.max(0, p.repit - dt); p.grace = Math.max(0, p.grace - dt); p.bloque = Math.max(0, p.bloque - dt); p.stun = p.bloque;
    if (p.recul > 0) { const d = Math.min(p.recul, dt * 11); p.recul -= d; p.z -= d; } if (w.feu) p.z -= B.GAIN * dt;
    if (p.saut >= 0) { p.saut += dt; if (p.saut >= SOL) p.saut = -1; } if (p.saut < 0 && p.bloque <= 0 && w.t - p.veut < B.APPUI) sauter(w, p);
    p.y = p.saut >= 0 ? Math.max(0, B.SAUT * p.saut - B.GRAVITE * p.saut * p.saut / 2) : 0;
    p.vx += ((p.bloque > 0 ? 0 : clamp(p.ix, -1, 1) * B.LATERAL) - p.vx) * Math.min(1, dt * (p.bloque > 0 ? 4 : 13)); p.ang = p.bloque > 0 ? 0 : clamp(p.vx / B.LATERAL, -1, 1) * 0.55;
    p.x += p.vx * dt; const W = largeur(w.c + p.z, w.X) - 0.45; if (Math.abs(p.x) > W) { p.x = clamp(p.x, -W, W); p.vx = 0; }
    if (p.grace > 0) return;
    for (const o of w.obst) {
      const s = OBSTACLES[o.k], dx = p.x - o.x, dz = w.c + p.z - o.z, mord = o.w + CORPS - Math.abs(dx); if (o.casse || mord <= 0 || dz < -o.p - 0.25 || dz - w.v * dt > o.p + 0.25 || (!s.haut && p.y > B.SEUIL)) continue; // tout le chemin du pas compte, même à grande vitesse
      if (mord < 0.3 && Math.abs(p.x + Math.sign(dx) * mord) <= W) { p.x += Math.sign(dx) * mord; continue; } // juste effleuré : on glisse sur le côté
      o.casse = true; p.grace = B.GRACE; p.vx = 0; const jarre = o.k === 2; perdre(p, jarre ? B.CHOC_JARRE : B.CHOC, jarre ? 0.12 : B.BLOC); w.fx.push([jarre ? 'jarre' : 'cogne', p.x, p.z, p.pid, o.k]); break;
    }
  },
  // Épaule contre épaule : on se repousse.
  epaules(w) {
    const L = w.players.filter((p) => p.alive);
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j], dx = b.x - a.x, m = 0.95 - Math.abs(dx); if (m <= 0 || Math.abs(a.z - b.z) > 0.8 || Math.abs(a.y - b.y) > 0.9) continue;
      const s = Math.sign(dx) || 1; a.x -= s * m / 2; b.x += s * m / 2; if ((a.vx - b.vx) * s > 1) { const u = a.vx; a.vx = b.vx * 0.9; b.vx = u * 0.9; }
      for (const p of [a, b]) { const W = largeur(w.c + p.z, w.X) - 0.45; p.x = clamp(p.x, -W, W); }
    }
  },
  bot(w, p, dt) {
    const z = w.c + p.z, W = largeur(z + 3, w.X) - 0.6, v = Math.max(8, w.v), nul = 1 - p.skill;
    if ((p.pense -= dt) <= 0) {
      p.pense = 0.1 + nul * rnd(0.05, 0.25); const vue = v * (0.75 + p.skill * 0.35), la = w.obst.filter((o) => o.z > z - 0.5 && o.z < z + vue).sort((a, b) => a.z - b.z);
      if (!la.length) p.but = Math.abs(p.x) > W * 0.7 ? p.x * 0.8 : p.x; else {
        const rang = la.filter((o) => o.z < la[0].z + 2), marge = CORPS + 0.12 + p.skill * 0.12, delai = Math.max(0.05, (la[0].z - z - 1) / v); let top = 1e9;
        for (let x = -W; x <= W; x += 0.35) { const o = rang.find((q) => Math.abs(q.x - x) < q.w + marge), loin = Math.abs(x - p.x) > delai * B.LATERAL * 0.9, cout = Math.abs(x - p.x) + (o ? (OBSTACLES[o.k].haut ? 50 : 2.2) : 0) + (loin ? 9 : 0) + w.players.filter((q) => q !== p && q.alive && Math.abs(q.x - x) < 0.9 && Math.abs(q.z - p.z) < 1).length * 0.7; if (cout < top) { top = cout; p.but = x; } }
        if (rang[0].id !== p.vu) { p.vu = rang[0].id; const f = 1 + w.t / 30; p.faux = wobble(nul * 0.55 * f + w.t / 200); p.appel = 0.27 - 0.8 / v + wobble((0.03 + nul * 0.09) * f); } // plus ça va vite, plus on se trompe
        p.but += p.faux;
      }
    }
    const d = p.but - p.x; p.ix = Math.abs(d) < 0.1 ? 0 : clamp(d * 2.2, -1, 1); p.iz = 0;
    if (p.saut < 0) { const o = w.obst.find((q) => !OBSTACLES[q.k].haut && q.z > z && Math.abs(q.x - p.x) < q.w + CORPS && (q.z - q.p - 0.25 - z) / v < Math.max(0.03, p.appel)); if (o) p.press = 1; }
    if (p.recharge <= 0 && w.t > 2.5 && Math.random() < dt * (0.35 + p.skill * 0.7) && this.cible(w, p)) p.frappe = 1;
  },
  // t : heure ; X : demi-piste au départ ; c et v : chemin et vitesse de la boule ; e : [joueur, vitesse de côté, depuis quand il saute (ou -1), recharge du coup de 1 à 0] ; o : obstacles [numéro, sorte, x, z] ; f : boule en feu ; g : manche finie.
  extra: (w) => {
    const r = (v) => Math.round(v * 100) / 100;
    return { t: +w.t.toFixed(3), X: w.X, c: +w.c.toFixed(3), v: r(w.v), e: w.players.filter((p) => p.alive).map((p) => [p.pid, r(p.vx), p.saut < 0 ? -1 : +p.saut.toFixed(3), r(p.recharge / K.RECHARGE)]), o: w.obst.map((o) => [o.id, o.k, r(o.x), r(o.z)]), f: w.feu ? 1 : 0, g: w.over || w.players.filter((p) => p.alive).length < 2 ? 1 : 0 };
  },
};

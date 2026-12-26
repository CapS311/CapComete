// Perruque-toi de là !, chacun pour soi : le jury réclame une perruque, il faut la porter au moment du flash. Un bouton : on plonge devant soi, et on échange sa perruque avec celle qu'on attrape.
import { PERRUQUE as K, PERRUQUES, mannequins, nombre, departs } from '../shared/perruque.js';
import { clamp, rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, melange = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const perruque = {
  time: K.MANCHES.reduce((a, b) => a + b, 0) + K.MANCHES.length * K.PHOTO + K.FIN + 3, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const n = w.players.length, l = melange(departs(n)), t = nombre(n), sortes = melange(PERRUQUES.map((_, i) => i)).slice(0, t); w.sortes = sortes; const tas = melange([...sortes, -1]); w.fin = -1; w.age = 0; w.manche = 0; w.photo = -1; w.reste = K.MANCHES[0]; w.avis = false; w.cible = -1;
    w.players.forEach((p, i) => Object.assign(p, { x: l[i][0], z: l[i][1], y: 0, vx: 0, vz: 0, ang: 0, sorte: tas.pop(), elan: 0, attend: 0, bloque: 0, abri: 0, veut: false, plan: null, score: 0 }));
    w.mannequins = mannequins(n).map(([x, z], i) => ({ pid: -1 - i, x, z, ang: 0, sorte: tas.pop(), abri: 0, fixe: true })); this.reclame(w);
  },
  support: () => true,
  tetes: (w) => [...w.players, ...w.mannequins],
  // Le jury choisit : jamais deux fois de suite la même, ni celle que porte déjà la personne en tête du classement.
  reclame(w) { const max = Math.max(...w.players.map((p) => p.score)), premier = max > 0 ? w.players.filter((p) => p.score === max).map((p) => p.sorte) : [], l = w.sortes.filter((s) => s !== w.cible), m = l.filter((s) => !premier.includes(s)), c = m.length ? m : l; w.cible = c[Math.floor(Math.random() * c.length)]; for (const p of w.players) p.plan = null; },
  action(w, p) { if (w.fin < 0 && w.photo < 0) p.veut = true; },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; } w.age += dt;
    if (w.photo >= 0) { if ((w.photo += dt) < K.PHOTO) return; w.photo = -1; if (++w.manche >= K.MANCHES.length) { w.manche = K.MANCHES.length - 1; w.fin = 0; w.fx.push(['fin', 0, 0]); return; } w.reste = K.MANCHES[w.manche]; w.avis = w.manche >= 2 && Math.random() < 0.45; this.reclame(w); w.fx.push(['cible', 0, 0, w.cible, 0]); return; }
    for (const m of w.mannequins) m.abri = Math.max(0, m.abri - dt);
    for (const p of w.players) this.bouge(w, p, dt);
    this.ecarte(w); w.reste -= dt; if (w.avis && w.reste < K.AVIS) { w.avis = false; this.reclame(w); w.fx.push(['cible', 0, 0, w.cible, 1]); }
    if (w.reste <= 0) this.flash(w);
  },
  bouge(w, p, dt) {
    p.attend = Math.max(0, p.attend - dt); p.abri = Math.max(0, p.abri - dt); p.bloque = Math.max(0, p.bloque - dt);
    if (p.bloque) { p.vx *= 0.85; p.vz *= 0.85; p.veut = false; } else if (p.elan > 0) { p.vx = Math.sin(p.ang) * K.VELAN; p.vz = Math.cos(p.ang) * K.VELAN; if ((p.elan -= dt) <= 0) { p.elan = 0; p.attend = K.RATE; p.vx *= 0.3; p.vz *= 0.3; } }
    else { const m = Math.hypot(p.ix, p.iz), v = p.sorte === w.cible ? K.STAR : K.COURT, k = Math.min(1, dt * 12); p.vx += (p.ix * v - p.vx) * k; p.vz += (p.iz * v - p.vz) * k; if (m > 0.2) p.ang = Math.atan2(p.ix, p.iz); if (p.veut && !p.attend) { this.vise(w, p); p.elan = K.ELAN; w.fx.push(['elan', r2(p.x), r2(p.z), p.pid]); } }
    p.veut = false; p.x += p.vx * dt; p.z += p.vz * dt; if (p.elan > 0) { const q = this.tetes(w).filter((o) => o !== p && !o.abri && Math.hypot(o.x - p.x, o.z - p.z) < K.PRISE && (o.x - p.x) * Math.sin(p.ang) + (o.z - p.z) * Math.cos(p.ang) > 0.1).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (q) this.arrache(w, p, q); }
  },
  // Un peu d'aide : le plongeon se tourne vers une tête presque en face.
  vise(w, p) { let m = null; for (const o of this.tetes(w)) if (o !== p) { const d = Math.hypot(o.x - p.x, o.z - p.z), e = Math.atan2(o.x - p.x, o.z - p.z) - p.ang, a = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); if (d < 3.4 && a < 0.55 && (!m || d + a < m.n)) m = { n: d + a, ang: Math.atan2(o.x - p.x, o.z - p.z) }; } if (m) p.ang = m.ang; },
  arrache(w, p, q) { const a = p.sorte, b = q.sorte; p.sorte = b; q.sorte = a; p.elan = 0; p.attend = 0.35; p.abri = K.ABRI; q.abri = 0.35; p.vx *= 0.15; p.vz *= 0.15; if (!q.fixe) { q.bloque = K.SONNE; q.elan = 0; q.plan = null; q.vx = Math.sin(p.ang) * 5; q.vz = Math.cos(p.ang) * 5; } p.plan = null; w.fx.push(['echange', r2(q.x), r2(q.z), p.pid, q.pid, b, a]); },
  flash(w) { w.photo = 0; for (const p of w.players) { p.gain = p.sorte === w.cible ? K.BON : p.sorte >= 0 ? K.PORTE : 0; p.score += p.gain; p.vx = p.vz = p.elan = p.bloque = 0; p.plan = null; } w.fx.push(['photo', 0, 0, w.cible]); },
  ecarte(w) {
    const l = w.players; for (let i = 0; i < l.length; i++) { const a = l[i]; for (let j = i + 1; j < l.length; j++) { const b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = K.RJ * 2 - d; if (m > 0) { a.x -= dx / d * m / 2; a.z -= dz / d * m / 2; b.x += dx / d * m / 2; b.z += dz / d * m / 2; } }
      for (const [x, z, r] of [...K.CASQUES.map((c) => [...c, K.RC]), ...w.mannequins.map((m) => [m.x, m.z, K.RM])]) { const dx = a.x - x, dz = a.z - z, d = Math.hypot(dx, dz) || 0.01, m = r + K.RJ; if (d < m) { a.x = x + dx / d * m; a.z = z + dz / d * m; } } }
    for (const a of l) { a.x = clamp(a.x, -K.SCENE[0], K.SCENE[0]); a.z = clamp(a.z, -K.SCENE[1], K.SCENE[1]); }
  },
  bot(w, p, dt) {
    p.ix = p.iz = 0; p.held = false; if (w.fin >= 0 || w.photo >= 0 || p.bloque) return; const s = Math.min(1.1, p.skill), elan = 0.7 + 0.3 * Math.min(1, s), va = (x, z) => { const m = (Math.hypot(x, z) || 1) / elan; p.ix = x / m; p.iz = z / m; };
    const o = p.plan ??= { reagit: rnd(0.15, 1.7 - s * 1.2), attend: rnd(0, 0.9 - s * 0.6), cote: rnd(-0.9, 0.9), proie: Math.random() < 0.18 + (1 - Math.min(1, s)) * 0.3 }; if ((o.reagit -= dt) > 0) return;
    const autres = this.tetes(w).filter((q) => q !== p), star = autres.find((q) => q.sorte === w.cible);
    if (!star) { // il a la bonne perruque : il fuit là où il y a de la place
      let m = null; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a), x = p.x + sx * 1.8, z = p.z + sz * 1.8; let n = rnd(1.3 - s) + (sx * Math.sin(p.ang) + sz * Math.cos(p.ang)) * 0.35; for (const q of w.players) if (q !== p) n -= 2.6 / (0.35 + Math.hypot(q.x - x, q.z - z)); n -= Math.max(0, Math.abs(x) - K.SCENE[0] + 0.7) * 2.4 + Math.max(0, Math.abs(z) - K.SCENE[1] + 0.5) * 2.4; for (const [a2, b2] of K.CASQUES) if (Math.hypot(x - a2, z - b2) < 1.6) n -= 2; if (!m || n > m.n) m = { n, sx, sz }; }
      va(m.sx, m.sz); return;
    }
    const chauve = p.sorte < 0, but = chauve && o.proie ? autres.filter((q) => q.sorte >= 0).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] : star; if (!but) return;
    const dx = but.x + (but.vx ?? 0) * 0.15 - p.x, dz = but.z + (but.vz ?? 0) * 0.15 - p.z, d = Math.hypot(dx, dz) || 0.01, a = Math.atan2(dx, dz) + (d > 3 ? o.cote : 0); va(Math.sin(a), Math.cos(a)); if (d < 2.5 && !p.attend && !but.abri && (o.attend -= dt) <= 0) { const e = a + rnd(-1, 1) * (1.15 - s) * 0.9; p.ix = Math.sin(e); p.iz = Math.cos(e); p.ang = e; p.press = 1; o.attend = rnd(0.1, 1 - s * 0.7); }
    for (const [x, z] of [...K.CASQUES, ...w.mannequins.filter((m) => m !== but).map((m) => [m.x, m.z])]) { const ex = p.x - x, ez = p.z - z, e = Math.hypot(ex, ez); if (e < 1.7 && ex * p.ix + ez * p.iz < 0) { const c = Math.sign(p.ix * ez - p.iz * ex) || 1; p.ix = ez / e * c; p.iz = -ex / e * c; } }
  },
  // t : temps de jeu ; m : numéro de la photo ; c : perruque réclamée ; r : temps avant la photo ; f : temps depuis le flash ou -1 ; j : [numéro, perruque ou -1, état : 0 libre, 1 plongeon, 2 étourdi, points de la dernière photo] ; q : perruques des mannequins ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), m: w.manche, c: w.cible, r: r2(Math.max(0, w.reste)), f: r2(w.photo), j: w.players.map((p) => [p.pid, p.sorte, p.bloque ? 2 : p.elan > 0 ? 1 : 0, p.gain ?? 0]), q: w.mannequins.map((m) => m.sorte), g: r2(w.fin) }; },
};

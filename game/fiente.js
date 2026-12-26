// Fiente alors !, chacun pour soi : des pigeons sur le même fil, au-dessus d'un défilé. Se retenir fait grossir ; se lâcher fait fouetter le fil et sauter les voisins.
import { FIENTE as K, MUSICIEN, TAMBOUR, MARIEE, MAIRE, PARAPLUIE, POINTS, marche, tache, vent, departs } from '../shared/fiente.js';
import { rnd } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, BORD = K.FIL - 0.5;
export const fiente = {
  time: K.DUREE + K.FIN + 3, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const l = departs(w.players.length).sort(() => Math.random() - 0.5); Object.assign(w, { fin: -1, age: 0, defile: [], miettes: [], fientes: [], num: 1, prochaine: 0.4, suite: { 1: [], '-1': [] }, tour: { 1: 0, '-1': 1 } }); for (const s of [1, -1]) for (let x = K.FIL + 1.5; x > -K.LOIN; x -= K.ECART) this.entre(w, x * s, s);
    w.players.forEach((p, i) => Object.assign(p, { x: l[i], y: 0, z: 0, vx: 0, h: 0, vh: 0, gros: 0.25, trop: 0, ang: 0, veut: false, plan: null, attend: 0 }));
  },
  support: () => true,
  action(w, p) { if (w.fin < 0) p.veut = true; },
  // Deux cortèges se croisent (s : sens de marche) : des groupes de fanfare, avec du beau monde et des parapluies au milieu.
  entre(w, x, s) {
    const l = w.suite[s]; if (!l.length) { const n = 3 + Math.floor(Math.random() * 3), fan = Array.from({ length: n }, (_, i) => (i % 3 === 1 ? TAMBOUR : MUSICIEN)); w.tour[s]++; const vip = w.tour[s] % 4 === 0 ? [MAIRE] : w.tour[s] % 2 === 0 ? [MARIEE] : []; if (w.tour[s] > 1 && Math.random() < 0.6) (Math.random() < 0.5 ? fan : vip).splice(1, 0, PARAPLUIE); l.push(...fan, ...vip); }
    w.defile.push({ n: w.num++, type: l.shift(), x, s, sali: 0 });
  },
  avance(w, dt) { const v = marche(w.age); for (const q of w.defile) q.x += v * dt * q.s; w.defile = w.defile.filter((q) => q.x * q.s < K.FIL + 4); for (const s of [1, -1]) { const min = Math.min(K.LOIN, ...w.defile.filter((q) => q.s === s).map((q) => q.x * s)); if (min > -K.LOIN + K.ECART) this.entre(w, (min - K.ECART) * s, s); } },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; }
    w.age += dt; this.avance(w, dt); this.nourrit(w, dt); for (const p of w.players) this.bouge(w, p, dt); this.ecarte(w); for (const p of w.players) this.mange(w, p, dt); this.tombe(w, dt);
    if (w.age >= K.DUREE) { w.fin = 0; w.fx.push(['fin', 0, 0]); }
  },
  nourrit(w, dt) { for (const m of w.miettes) m.t += dt; w.miettes = w.miettes.filter((m) => m.t < 8); if ((w.prochaine -= dt) > 0 || w.miettes.length > 3 + w.players.length) return; w.prochaine = rnd(0.7, 1.3) * 2.6 / (1.4 + w.players.length); let x = 0; for (let i = 0; i < 8; i++) { x = rnd(-BORD, BORD); if (w.players.every((p) => Math.abs(p.x - x) > 1)) break; } w.miettes.push({ n: w.num++, x, t: -0.6 }); },
  bouge(w, p, dt) {
    const v = K.COURT[0] + (K.COURT[1] - K.COURT[0]) * p.gros, air = p.h > 0 || p.vh > 0, k = Math.min(1, dt * (air ? 2 : 12)); p.vx += (p.ix * v - p.vx) * k; p.x += (p.vx + (air ? 0 : vent(w.age))) * dt; if (Math.abs(p.x) > BORD) { p.x = Math.sign(p.x) * BORD; p.vx = 0; } p.attend = Math.max(0, p.attend - dt);
    if (air) { p.vh -= K.POIDS * dt; p.h += p.vh * dt; if (p.h <= 0) { p.h = 0; p.vh = 0; } }
    p.gros = Math.min(1, p.gros + K.POUSSE * dt); p.trop = p.gros >= 1 ? p.trop + dt : 0; if (p.trop >= K.TROP) this.lache(w, p, 1); else if (p.veut && !air && !p.attend && p.gros >= K.MINI) this.lache(w, p, 0); p.veut = false;
  },
  // Sur le fil, on ne se traverse pas : le plus gros pousse le plus petit.
  ecarte(w) { const l = w.players.filter((p) => p.h < 0.7).sort((a, b) => a.x - b.x); for (let k = 0; k < 3; k++) for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1], m = K.RJ * 2 + (a.gros + b.gros) * 0.2 - (b.x - a.x); if (m > 0) { const f = (0.35 + b.gros) / (0.7 + a.gros + b.gros); a.x = Math.max(-BORD, a.x - m * f); b.x = Math.min(BORD, b.x + m * (1 - f)); } } },
  mange(w, p, dt) { if (p.h > 0.5 || p.gros >= 1) return; const m = w.miettes.find((q) => q.t > 0 && Math.abs(q.x - p.x) < K.RJ + 0.15); if (!m) return; w.miettes.splice(w.miettes.indexOf(m), 1); p.gros = Math.min(1, p.gros + K.MIETTE); w.fx.push(['miam', r2(m.x), 0, p.pid]); },
  lache(w, p, seul) {
    const g = p.gros; w.fientes.push({ n: w.num++, x: p.x, vx: p.vx * 0.25, t: 0, h: p.h, g, pid: p.pid }); Object.assign(p, { gros: 0, trop: 0, attend: 0.25, plan: null }); w.fx.push(['lache', r2(p.x), 0, p.pid, r2(g), seul]); if (g < 0.5) return;
    for (const q of w.players) { if (q === p || q.h > 0) continue; const d = Math.abs(q.x - p.x); if (d > K.PORTEE) continue; q.vh = K.FOUET * g * (1 - d / K.PORTEE * 0.6) * (1.1 - q.gros * 0.4); q.h = 0.01; q.vx += Math.sign(q.x - p.x || 1) * 2 * g; w.fx.push(['saute', r2(q.x), 0, q.pid]); }
  },
  tombe(w, dt) {
    for (const f of w.fientes) { f.t += dt; f.x += f.vx * dt; if (f.t < K.TOMBE) continue; const r = tache(f.g), abris = w.defile.filter((q) => q.type === PARAPLUIE); let pts = 0, n = 0, pare = 0; for (const q of w.defile) { if (q.sali || q.type === PARAPLUIE || Math.abs(q.x - f.x) > r) continue; if (abris.some((a) => a.s === q.s && Math.abs(a.x - q.x) < K.ABRI)) { pare = 1; continue; } q.sali = f.pid; pts += POINTS[q.type]; n++; } const p = w.players.find((q) => q.pid === f.pid); p.score += pts; w.fx.push(['splash', r2(f.x), 0, f.pid, pts, r2(f.g), pare]); }
    w.fientes = w.fientes.filter((f) => f.t < K.TOMBE);
  },
  // Ce que rapporterait une fiente lâchée en x.
  vaut(w, x, g) { const v = marche(w.age) * K.TOMBE, r = tache(g) * 0.92, abris = w.defile.filter((q) => q.type === PARAPLUIE); let s = 0; for (const q of w.defile) if (!q.sali && q.type !== PARAPLUIE && Math.abs(q.x + v * q.s - x) < r && !abris.some((a) => a.s === q.s && Math.abs(a.x - q.x) < K.ABRI)) s += POINTS[q.type]; return s; },
  bot(w, p, dt) {
    const s = Math.min(1.1, p.skill), o = p.plan ??= { vise: rnd(0.3, 0.6) + s * rnd(0.1, 0.4), flou: rnd(-1, 1) * (1.15 - s) * 0.9, attend: rnd(0.05, 0.7 - s * 0.5), x: p.x, pense: 0 }; p.ix = p.iz = 0; if (w.fin >= 0) return; const va = (x) => { const d = x - p.x; if (Math.abs(d) > 0.18) p.ix = Math.sign(d) * Math.min(1, Math.abs(d) * 1.5) * (0.7 + 0.3 * Math.min(1, s)); };
    if ((o.attend -= dt) > 0) return; const l = w.players.filter((q) => q !== p && q.h < 0.7), gauche = Math.max(-BORD, ...l.filter((q) => q.x < p.x).map((q) => q.x + 1.1)), droite = Math.min(BORD, ...l.filter((q) => q.x > p.x).map((q) => q.x - 1.1));
    if (p.gros < o.vise && K.DUREE - w.age > 2.5) { let m = null; for (const q of w.miettes) if (q.t > -0.2 && q.x > gauche - 0.6 && q.x < droite + 0.6 && (!m || Math.abs(q.x - p.x) < Math.abs(m.x - p.x))) m = q; if (m) { va(m.x); return; } if (p.gros < 0.3) return; }
    if ((o.pense -= dt) <= 0) { o.pense = rnd(0.15, 0.5 - s * 0.25); let m = null; for (let i = 0; i < 9; i++) { const x = gauche + (droite - gauche) * Math.random(), n = this.vaut(w, x, p.gros) - Math.abs(x - p.x) * 0.45; if (!m || n > m.n) m = { n, x }; } if (m && droite > gauche) o.x = m.x; }
    const ici = this.vaut(w, p.x + o.flou, p.gros), seuil = 1.2 + p.gros * 2.2 * (0.6 + s * 0.5); if (p.h <= 0 && (ici >= seuil || (p.gros >= 0.97 && ici >= 1) || (w.age > K.DUREE - 1 && ici))) { p.press = 1; o.attend = 0.15; } else va(o.x);
  },
  // t : temps ; j : [numéro, grosseur, hauteur du bond, tout rond] ; d : passants [numéro, sorte, x, sens, sali par] ; m : miettes [numéro, x, âge] ; b : fientes [numéro, x, chute de 0 à 1, grosseur, joueur] ; g : heure de la fin ou -1
  extra(w) { return { t: r2(w.age), j: w.players.map((p) => [p.pid, r2(p.gros), r2(p.h), r2(p.trop)]), d: w.defile.map((q) => [q.n, q.type, r2(q.x), q.s, q.sali]), m: w.miettes.map((m) => [m.n, r2(m.x), r2(m.t)]), b: w.fientes.map((f) => [f.n, r2(f.x), r2(f.t / K.TOMBE), r2(f.g), f.pid]), g: r2(w.fin) }; },
};

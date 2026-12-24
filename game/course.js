// Sprint final : on martèle pour courir. On change de couloir pour éviter le caramel, prendre les bonbons pétillants et se mettre à l'abri du vent
// derrière un rival, puis on plonge vers la ligne. Un plongeon trop tôt finit à plat ventre avant l'arrivée. Le premier dans le gâteau gagne.
import { COURSE as C, FLAQUE, couloirs, piste, zDe } from '../shared/course.js';
import { clamp, pick, rnd, wobble } from './utils.js';

const P = C.PLONGEON, r2 = (v) => Math.round(v * 100) / 100;
const libre = (p) => p.etat === 0 && p.plonge < 0; // debout, encore en course

export const course = {
  time: C.MAX + C.FIN + 1, fixed: true, fine: true, prelude: C.ARRIVEE,
  init(w) {
    const n = w.players.length, N = couloirs(n), ordre = w.players.map((_, i) => i).sort(() => Math.random() - 0.5), saut = Math.floor((N - n) / 2);
    w.graine = Math.floor(Math.random() * 1e9); w.objets = piste(w.graine, n); w.pris = []; w.arrives = []; w.reste = -1; w.fin = -1;
    w.players.forEach((p, i) => { const c = ordre[i] + saut; Object.assign(p, { x: 0, y: 0, z: zDe(c, n), ang: Math.PI / 2, v: 0, c, etat: 0, plonge: -1, turbo: 0, dernier: -1, haut: 0, colle: false, abri: false, rythme: rnd(-0.4, 0.4), pense: rnd(0.2), envie: 0, saute: C.ZONE + 0.4 + wobble(2.6 * (1.15 - Math.min(1, p.skill))), tire: 0 }); });
  },
  // Un appui sur haut ou bas change d'un seul couloir ; il faut relâcher pour recommencer.
  turn(w, p) { const s = p.iz > 0.5 ? 1 : p.iz < -0.5 ? -1 : 0; if (s && s !== p.haut && w.t > 0) this.change(w, p, s); p.haut = s; },
  change(w, p, s) {
    const c = p.c + s; if (!libre(p) || c < 0 || c >= couloirs(w.players.length)) return false;
    if (w.players.some((q) => q !== p && q.etat === 0 && q.c === c && Math.abs(q.x - p.x) < 0.95)) { if (w.t - p.tire > 0.4) { p.tire = w.t; w.fx.push(['epaule', p.x, p.z, p.pid, s]); } return false; }
    p.c = c; w.fx.push(['couloir', p.x, p.z, p.pid]); return true;
  },
  action(w, p) {
    if (!libre(p) || w.t - p.dernier < C.CADENCE) return; p.dernier = w.t;
    p.v += C.ELAN * Math.max(0, 1 - p.v / C.VMAX) * (p.abri ? C.ASPIRE : 1) * (p.x > C.L - C.FINALE ? C.SPRINT : 1) * (1 + Math.min(C.AIDE, C.RETARD * (Math.max(...w.players.map((q) => Math.min(q.x, C.L))) - p.x)));
  },
  coup(w, p) { if (!libre(p) || p.x < C.L - C.FINALE) return; p.plonge = 0; w.fx.push(['plonge', p.x, p.z, p.pid]); },
  tick(w, dt) {
    const n = w.players.length;
    if (w.fin < 0) for (const p of w.players) if (p.etat === 0) this.court(w, p, dt, n);
    if (w.fin < 0) this.file(w);
    for (const p of w.players) if (p.etat === 0 && p.x >= C.L) p.passe = w.t - (p.x - C.L) / Math.max(1, p.v); // instant exact du passage
    for (const p of w.players.filter((q) => q.etat === 0 && q.x >= C.L).sort((a, b) => a.passe - b.passe)) { p.etat = 1; p.done = true; p.score = 1000 - p.passe; w.arrives.push(p.pid); w.fx.push(['arrive', p.x, p.z, p.pid, w.arrives.length]); if (w.reste < 0) w.reste = C.RESTE; }
    if (w.fin >= 0) { w.fin += dt; if (w.fin >= C.FIN) w.over = true; return; }
    if (w.reste > 0) w.reste = Math.max(0, w.reste - dt);
    if (w.arrives.length === n || w.reste === 0 || w.t >= C.MAX) { w.fin = 0; w.fx.push(['gateau', 0, 0]); }
  },
  court(w, p, dt, n) {
    if (p.plonge >= 0) { p.plonge += dt; if (p.plonge < P.VOL) p.v = P.V; else p.v *= Math.exp(-P.FREIN * dt); if (p.plonge >= P.SOL) { p.plonge = -1; p.v = 0; } } else {
      p.turbo = Math.max(0, p.turbo - dt); p.colle = false;
      w.objets.forEach((o, i) => { if (o.c !== p.c || Math.abs(p.z - zDe(o.c, n)) > 0.6) return; if (!o.k) { if (Math.abs(o.x - p.x) < FLAQUE) p.colle = true; } else if (Math.abs(o.x - p.x) < 0.75 && !w.pris.includes(i)) { w.pris.push(i); p.turbo = C.DUREE_P; p.v += C.PETILLE; w.fx.push(['petille', o.x, p.z, p.pid]); } });
      p.v = Math.max(0, p.v * Math.exp(-dt * (C.FREIN * (p.turbo > 0 ? 0.45 : 1) + (p.colle ? C.COLLE : 0))));
    }
    p.x += p.v * dt; const but = zDe(p.c, n), pas = C.PAS / C.CHANGE * dt; p.z += clamp(but - p.z, -pas, pas); p.score = p.x;
  },
  // Dans un même couloir on ne se traverse pas : on se met à l'abri derrière, ou on change de couloir. Celui qui a plongé, on l'enjambe.
  file(w) {
    for (const p of w.players) p.abri = false;
    for (const p of w.players) if (libre(p)) for (const q of w.players) if (q !== p && q.etat === 0 && q.c === p.c && q.plonge < 0) {
      const d = q.x - p.x; if (d > 0 && d < 0.8 || d === 0 && q.pid < p.pid) { p.x = q.x - 0.8; p.v = Math.min(p.v, Math.max(q.v, 0.5)); } if (d >= C.A0 - 0.05 && d < C.A1 && q.v > 2.5) p.abri = true;
    }
  },
  bot(w, p, dt) {
    if (!libre(p)) return; const n = w.players.length, N = couloirs(n);
    p.rythme = clamp(p.rythme + wobble(0.9) * dt, -0.7, 0.7);
    if (Math.random() < (5.2 + p.skill * 2.4 + p.rythme) * dt) p.press = 1;
    if ((p.pense -= dt) <= 0) { // regarde devant et choisit entre rester et les deux couloirs voisins
      p.pense = 0.22 + (1.1 - Math.min(1, p.skill)) * rnd(0.1, 0.5); const vue = 5 + p.skill * 6;
      const note = (c) => { if (c < 0 || c >= N) return -99; let s = Math.random() * (1.2 - Math.min(1, p.skill)) * 1.6; w.objets.forEach((o, i) => { const d = o.x - p.x; if (o.c !== c || d < -FLAQUE || d > vue || (o.k && (w.pris.includes(i) || d < 0))) return; s += o.k ? 2 : -3; }); for (const q of w.players) if (q !== p && q.etat === 0 && q.c === c) { const d = q.x - p.x; if (Math.abs(d) < 1) s -= 9; else if (d > 0 && d < 5) s += q.v > p.v - 0.4 ? 0.5 : -1.5; } return s; };
      const la = note(p.c) + 0.5, l = pick([[-1, 1], [1, -1]]).map((s) => [s, note(p.c + s)]).sort((a, b) => b[1] - a[1]); if (l[0][1] > la) this.change(w, p, l[0][0]);
    }
    if (C.L - p.x < p.saute && p.v > 2 && C.L - p.x < C.FINALE) p.frappe = 1;
  },
  // t : heure ; s : graine de la piste ; e : [joueur, vitesse, état (1 = arrivé), depuis quand il plonge ou -1, 1 pétille + 2 caramel + 4 à l'abri] ; b : bonbons pris ; a : ordre d'arrivée ; r : secondes laissées ; g : scène de victoire.
  extra: (w) => ({ t: +w.t.toFixed(3), s: w.graine, e: w.players.map((p) => [p.pid, r2(p.v), p.etat, p.plonge < 0 ? -1 : r2(p.plonge), (p.turbo > 0 ? 1 : 0) + (p.colle ? 2 : 0) + (p.abri ? 4 : 0)]), b: w.pris, a: w.arrives, r: r2(w.reste), g: r2(w.fin) }),
};

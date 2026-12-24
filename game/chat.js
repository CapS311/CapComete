// Gardien de la comète, un contre tous : le gardien perd une étoile chaque fois qu'on l'attrape. Il gagne s'il lui en reste une à la fin.
// Le gardien fonce (il renverse ce qu'il touche) et déclenche le souffle de la comète. Les autres plongent pour l'attraper de plus loin. Des planètes roulent sur leurs rails et renversent tout le monde.
import { CHAT as C, LENT, PLANETES, allure, etoiles } from '../shared/chat.js';
import { alone, clamp, ring, rnd, steer, wobble } from './utils.js';

const P = C.PLONGEON, r2 = (v) => Math.round(v * 100) / 100;
const lieu = (o, a) => [Math.sin(a) * o.R, Math.cos(a) * o.R];

export const chat = {
  time: C.TEMPS + C.FIN + 1, versus: true, bound: C.BORD, prelude: C.ARRIVEE, won: (w) => w.lives > 0,
  init(w) {
    alone(w); ring(w, 7.4); const n = w.players.length, tour = rnd(6.28); w.max = w.lives = etoiles(n); w.safe = C.DEPART; w.fin = -1; w.orbites = PLANETES.map((o) => o.a);
    w.foes.forEach((p, i) => { const a = tour + (i / w.foes.length) * 6.2832; p.x = Math.sin(a) * 7.4; p.z = Math.cos(a) * 7.4; p.ang = a + Math.PI; });
    Object.assign(w.solo, { x: 0, z: 2.4, ang: 0, pace: allure(n) });
    for (const p of w.foes) p.pace = LENT;
    for (const p of w.players) Object.assign(p, { plonge: -1, repit: C.DEPART, onde: 0, cote: rnd(-1.1, 1.1), erreur: wobble(1), pense: rnd(0.3) });
  },
  support: () => true,
  vitesse: (w) => 1 + (C.ACCELERE - 1) * clamp(w.t / C.TEMPS, 0, 1),
  tick(w, dt) {
    if (w.fin >= 0) { for (const p of w.players) p.vx = p.vz = 0; if ((w.fin += dt) >= C.FIN) w.over = true; return; }
    w.safe = Math.max(0, w.safe - dt); const v = this.vitesse(w); PLANETES.forEach((o, i) => { w.orbites[i] = (w.orbites[i] + o.w * v * dt) % 6.283185; });
    for (const p of w.players) {
      p.onde = Math.max(0, p.onde - dt); p.repit = Math.max(0, p.repit - dt);
      if (p.plonge >= 0 && (p.plonge += dt) >= P.SOL) { p.plonge = -1; p.cool = P.REPOS; }
      this.murs(w, p, v);
    }
    const s = w.solo;
    if (w.safe <= 0 && s.dash <= 0) for (const p of w.foes) {
      const vol = p.plonge >= 0 && p.plonge < P.VOL + 0.1; if (p.stun > 0 && !vol) continue;
      if (Math.hypot(p.x - s.x, p.z - s.z) < (vol ? C.PLONGE : C.TOUCHE)) { this.attrape(w, p); break; }
    }
    if (w.lives <= 0 || w.t >= C.TEMPS) { w.fin = 0; for (const p of w.players) { p.ix = p.iz = p.vx = p.vz = p.stun = p.dash = 0; p.plonge = -1; } w.fx.push(['fin', s.x, s.z, w.lives > 0 ? 1 : 0]); }
  },
  // Le soleil arrête, les planètes repoussent et étourdissent.
  murs(w, p, v) {
    const d = Math.hypot(p.x, p.z) || 0.01, m = C.SOLEIL + 0.42; if (d < m) { p.x *= m / d; p.z *= m / d; }
    PLANETES.forEach((o, i) => {
      const [x, z] = lieu(o, w.orbites[i]); let dx = p.x - x, dz = p.z - z, e = Math.hypot(dx, dz); const c = o.r + 0.42; if (e >= c) return; if (e < 0.01) { dx = 0.01; dz = 0; e = 0.01; }
      dx /= e; dz /= e; p.x = x + dx * c; p.z = z + dz * c; if (p.repit > 0) return;
      const f = Math.sign(o.w) * Math.min(5, Math.abs(o.w) * v * o.R * 1.2), a = w.orbites[i]; p.repit = C.REPIT; p.plonge = -1; p.dash = 0; p.stun = Math.max(p.stun, C.CHOC[p === w.solo ? 0 : 1]);
      p.vx = dx * 7 + Math.cos(a) * f; p.vz = dz * 7 - Math.sin(a) * f; w.fx.push(['planete', r2(p.x), r2(p.z), p.pid, i]);
    });
  },
  // Une étoile s'envole, et la comète souffle tout le monde autour d'elle.
  attrape(w, p) { const s = w.solo; w.lives--; w.safe = C.ABRI; s.stun = 0; p.plonge = -1; w.fx.push(['etoile', r2(s.x), r2(s.z), p.pid, w.lives]); this.souffle(w, 1); },
  souffle(w, etourdi) {
    const s = w.solo; let n = 0; for (const p of w.foes) { let dx = p.x - s.x, dz = p.z - s.z; const d = Math.hypot(dx, dz) || 0.01; if (d > C.ONDE.R) continue; n++; const f = C.ONDE.V * (1 - 0.45 * d / C.ONDE.R); p.vx = dx / d * f; p.vz = dz / d * f; p.dash = 0; p.plonge = -1; p.stun = Math.max(p.stun, etourdi); } return n;
  },
  action(w, p) {
    if (w.fin >= 0 || p.cool > 0 || p.stun > 0) return; const s = Math.sin(p.ang), c = Math.cos(p.ang);
    if (p === w.solo) { p.cool = C.FONCE.RECHARGE; p.dash = C.FONCE.DUREE; p.vx = s * C.FONCE.V; p.vz = c * C.FONCE.V; w.fx.push(['fonce', r2(p.x), r2(p.z), p.pid]); return; }
    if (p.plonge >= 0) return; p.plonge = 0; p.stun = P.SOL; p.vx = s * P.V; p.vz = c * P.V; w.fx.push(['plonge', r2(p.x), r2(p.z), p.pid]);
  },
  coup(w, p) {
    if (w.fin >= 0) return; if (p !== w.solo) return this.action(w, p);
    if (p.onde > 0) return; p.onde = C.ONDE.RECHARGE; this.souffle(w, 0.7); w.fx.push(['onde', r2(p.x), r2(p.z), p.pid]);
  },
  hit(w, a, b, dx, dz) { // seul le gardien renverse en fonçant
    if (a !== w.solo || b.stun > 0.5) return; b.vx = dx * 13; b.vz = dz * 13; b.stun = Math.max(b.stun, 0.9); b.plonge = -1; w.fx.push(['renverse', r2(b.x), r2(b.z), b.pid]);
  },
  bot(w, p, dt) {
    if (w.fin >= 0) { p.ix = p.iz = 0; return; } const s = w.solo; p.pense -= dt;
    if (p !== s) {
      const d = Math.hypot(s.x - p.x, s.z - p.z), lead = clamp(d / 6, 0, 0.8) * (0.3 + p.skill), a = Math.atan2(p.x - s.x, p.z - s.z) + p.cote, l = d > 3 ? Math.min(3, d * 0.45) : 0; // chacun arrive par son côté
      if (p.pense <= 0) { p.pense = 0.25 + rnd(0.35) * (1.4 - p.skill); p.erreur = wobble(1.6 * (1.15 - Math.min(1, p.skill))); if (Math.random() < 0.15) p.cote = rnd(-1.1, 1.1); if (w.safe < 0.15 && d < 2.9 && d > 1.1 && Math.random() < 0.2 + p.skill * 0.3) p.press = 1; }
      steer(p, s.x + s.vx * lead + Math.sin(a) * l + p.erreur * 0.5, s.z + s.vz * lead + Math.cos(a) * l - p.erreur * 0.5, 0.1); this.evite(w, p, 0.5 + p.skill * 0.5); return;
    }
    const pres = w.foes.filter((q) => Math.hypot(q.x - p.x, q.z - p.z) < 2.6 && q.stun <= 0);
    if (p.pense > 0) return; p.pense = 0.07 + rnd(0.16) * (1.2 - Math.min(1, p.skill)); let best = -1e9, but = p.ang;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2; let v = Math.random() * 0.5 * (1.3 - p.skill); for (const L of [1.3, 3]) {
        const x = p.x + Math.sin(a) * L, z = p.z + Math.cos(a) * L, h = Math.hypot(x, z); v += Math.min(4, ...w.foes.map((q) => Math.hypot(q.x + q.vx * 0.2 - x, q.z + q.vz * 0.2 - z))) - Math.max(0, h - 7) * 1.3 - Math.max(0, 2.2 - h) * 3;
        PLANETES.forEach((o, k) => { const [ox, oz] = lieu(o, w.orbites[k] + o.w * this.vitesse(w) * L / 6); v -= Math.max(0, o.r + 1 - Math.hypot(ox - x, oz - z)) * 2.5; });
      }
      if (v > best) { best = v; but = a; }
    }
    p.ix = Math.sin(but); p.iz = Math.cos(but); if (w.safe > 0.3) return; if ((pres.length > 1 || (pres.length && best < 3.2)) && p.onde <= 0 && Math.random() < 0.12 + p.skill * 0.4) p.frappe = 1; else if (pres.length && best < 4.6 && Math.random() < 0.1 + p.skill * 0.3) p.press = 1;
  },
  evite(w, p, k) { // contourne le soleil et les planètes
    for (const [x, z, r] of [[0, 0, C.SOLEIL], ...PLANETES.map((o, i) => [...lieu(o, w.orbites[i] + o.w * 0.25), o.r])]) {
      const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), av = dx * p.ix + dz * p.iz; if (d > r + 1.7 || av < 0) continue; const c = dx * p.iz - dz * p.ix > 0 ? 1 : -1, f = k * 1.5 * (r + 1.7 - d); p.ix += -dz / d * c * f; p.iz += dx / d * c * f; const m = Math.hypot(p.ix, p.iz) || 1; p.ix /= m; p.iz /= m;
    }
  },
  // s : gardien ; l : étoiles restantes sur m ; k : 1 s'il ne risque rien ; r : temps restant ; g : heure de la fin ou -1 ; o : angle des planètes, v : leur vitesse ; f, w : recharges de la charge et du souffle, de 1 à 0 ; e : plongeurs [numéro, heure du plongeon]
  extra: (w) => ({ s: w.solo.pid, l: Math.max(0, w.lives), m: w.max, k: w.safe > 0 ? 1 : 0, r: r2(Math.max(0, C.TEMPS - w.t)), g: r2(w.fin), o: w.orbites.map((a) => Math.round(a * 1000) / 1000), v: w.fin >= 0 || w.t <= 0 ? 0 : r2(chat.vitesse(w)), f: r2(w.solo.dash > 0 ? 1 : clamp(w.solo.cool / C.FONCE.RECHARGE, 0, 1)), w: r2(w.solo.onde / C.ONDE.RECHARGE), e: w.foes.filter((p) => p.plonge >= 0).map((p) => [p.pid, r2(p.plonge)]) }),
};

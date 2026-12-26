// Ça va partir en slip, chacun pour soi : un slip géant sert de lance-pierre. On vise, on tend, et tout le monde s'envole en même temps vers les cibles de la cour.
import { SLIP as K, CIBLES, PANIER, DRAP, BAIN, OR, places, depart, portee, tension } from '../shared/slip.js';
import { clamp, rnd, pick } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, AU_SOL = -1;
const PLUS_LONG = K.MANCHES * (K.VISE + 7 + K.BILAN) + K.FIN + 2; // la manche se termine toujours d'elle-même avant
const VISE = 0, VOL = 1, BILAN = 2, FIN = 3; // w.etape
const ASSIS = 0, VOLE = 1, POSE = 2, CRAQUE = 3; // p.etat

export const slip = {
  time: PLUS_LONG, fixed: true, scored: true, prelude: K.ARRIVEE,
  init(w) {
    const l = places(w.players.length), ordre = l.map((_, i) => i).sort(() => Math.random() - 0.5); w.players.forEach((p, i) => { p.lieu = l[ordre[i]]; });
    w.manche = 0; w.fin = -1; this.installe(w);
  },
  support: () => true,
  // Nouvelle manche : tout le monde se rassoit, les cibles changent de place.
  installe(w) {
    w.manche++; w.etape = VISE; w.depuis = 0; w.prets = 0; w.chocs = new Set(); w.double = w.manche === K.MANCHES ? 2 : 1; w.vent = w.double === 2 ? pick([-1, 1]) * rnd(1.4, 2.8) : 0;
    const types = [OR, BAIN, DRAP, DRAP, ...Array(w.players.length > 4 ? 4 : 3).fill(PANIER)]; w.cibles = [];
    for (const k of types) {
      let m = null; for (let i = 0; i < 80; i++) { // la mieux dégagée de 80 places au hasard
        const c = { k, x: rnd(-8.2, 8.2), z: k === OR ? rnd(-20, -13) : k === BAIN ? rnd(-18, -8) : rnd(-19.5, -3) }, d = Math.min(9, ...w.cibles.map((q) => Math.hypot((q.x - c.x) * 0.85, q.z - c.z)));
        if (!m || d > m.d) m = { ...c, d }; if (d > 5.2) break;
      }
      w.cibles.push({ k, x: m.x, x0: m.x, z: m.z, dedans: 0, phase: rnd(6) });
    }
    for (const p of w.players) Object.assign(p, { x: p.lieu[0], y: 0, z: p.lieu[1], vx: 0, vy: 0, vz: 0, ang: Math.PI, etat: ASSIS, tend: 0, tire: false, veut: false, pret: false, trop: 0, vise: 0, elan: 0, toile: 0, ouvert: false, gain: 0, cible: AU_SOL, plan: null });
  },
  action(w, p) {
    if (w.etape === VISE && p.etat === ASSIS) p.veut = true;
    else if (w.etape === VOL && p.etat === VOLE) { if (!p.ouvert) { p.ouvert = true; p.toile = K.TOILE; w.fx.push(['toile', r2(p.x), r2(p.z), p.pid]); } else if (p.toile > 0) p.toile = 0; } // un deuxième appui le dégonfle
  },
  tick(w, dt) {
    w.depuis += dt;
    if (w.etape !== BILAN && w.etape !== FIN && w.manche > 1) for (const c of w.cibles) if (c.k === OR) c.x = clamp(c.x0 + Math.sin(w.depuis * 0.9 + c.phase) * 1.9, -9.5, 9.5); // à partir de la deuxième manche, la culotte en or se promène
    if (w.etape === VISE) {
      for (const p of w.players) if (p.etat === ASSIS) this.tendre(w, p, dt);
      w.prets = w.players.every((p) => p.pret || p.etat === CRAQUE) ? w.prets + dt : 0;
      if (w.depuis >= K.VISE || w.prets >= K.PRET) this.envol(w);
    } else if (w.etape === VOL) {
      for (const p of w.players) if (p.etat === VOLE) this.voler(w, p, dt);
      this.heurts(w); if (w.players.every((p) => p.etat !== VOLE)) { w.etape = BILAN; w.depuis = 0; }
    } else if (w.etape === BILAN) { if (w.depuis >= K.BILAN) { if (w.manche >= K.MANCHES) { w.etape = FIN; w.depuis = w.fin = 0; w.fx.push(['fin', 0, 0]); } else this.installe(w); } }
    else if ((w.fin += dt) >= K.FIN) w.over = true;
  },
  tendre(w, p, dt) {
    if (Math.abs(p.ix) > 0.2) { p.elan = Math.min(1, p.elan + dt / 0.35); p.vise = clamp(p.vise + p.ix * K.TOURNE * (0.35 + 0.65 * p.elan) * dt, -K.ANGLE, K.ANGLE); } else p.elan = 0;
    if (p.veut) { p.veut = false; p.tire = true; p.pret = false; p.tend = 0; p.trop = 0; } // un nouvel appui recommence de zéro
    if (!p.tire) return;
    if (!p.held) { p.tire = false; p.pret = p.tend > 0.04; return; }
    p.tend = Math.min(1, p.tend + dt / K.TEND); if (p.tend < 1 || (p.trop += dt) < K.CRAQUE) return;
    p.etat = CRAQUE; p.tire = false; w.fx.push(['craque', r2(p.x), r2(p.z), p.pid]);
  },
  envol(w) {
    w.etape = VOL; w.depuis = 0; w.fx.push(['envol', 0, 0]);
    for (const p of w.players) if (p.etat === ASSIS) { const k = Math.max(K.MOU, p.tend), [vy, vh] = depart(k); Object.assign(p, { etat: VOLE, y: K.H, vy, vx: Math.sin(p.vise) * vh, vz: -Math.cos(p.vise) * vh }); }
  },
  voler(w, p, dt) {
    const gonfle = p.toile > 0, force = gonfle ? K.DIRIGE_TOILE : K.DIRIGE, avant = p.z, haut = p.y;
    p.vx += (p.ix * force + w.vent * (gonfle ? 1.5 : 1)) * dt; p.vz += p.iz * force * dt; p.vy -= K.GRAVITE * dt;
    if (gonfle) { p.toile -= dt; const f = Math.exp(-K.FREIN * dt); p.vx *= f; p.vz *= f; if (p.vy < -K.PLANE) p.vy += (-K.PLANE - p.vy) * Math.min(1, dt * 9); }
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.ang = Math.atan2(p.vx, p.vz);
    if (p.z < K.MUR && p.vz < 0) { p.z = K.MUR; p.vz = 0.8; p.vx *= 0.2; p.toile = 0; p.vy = Math.min(p.vy, 0); w.fx.push(['mur', r2(p.x), r2(p.z), p.pid]); }
    if (Math.abs(p.x) > K.BORD) { p.x = Math.sign(p.x) * K.BORD; p.vx *= -0.35; }
    if (w.depuis > 0.2) for (const c of w.cibles) {
      const d = CIBLES[c.k];
      if (c.k === DRAP) { if ((avant - c.z) * (p.z - c.z) <= 0 && avant !== p.z && Math.abs(p.x - c.x) < d.large && p.y > d.bas - 0.5 && p.y < d.haut) { p.z = c.z; p.y = clamp(p.y, 0.45, 1.1); return this.pose(w, p, c); } } else if (haut >= d.haut && p.y < d.haut && Math.hypot(p.x - c.x, p.z - c.z) < d.r) {
        const a = c.dedans * 2.4; p.x = c.x + Math.sin(a) * 0.42 * Math.min(1, c.dedans); p.z = c.z + Math.cos(a) * 0.42 * Math.min(1, c.dedans); p.y = d.haut - 0.75; return this.pose(w, p, c);
      }
    }
    if (p.y <= 0) { p.y = 0; this.pose(w, p, null); }
  },
  pose(w, p, c) {
    p.etat = POSE; p.toile = 0; p.vx = p.vy = p.vz = 0;
    if (!c) { w.fx.push(['plouf', r2(p.x), r2(p.z), p.pid]); return; }
    p.cible = w.cibles.indexOf(c); c.dedans++; p.decale = p.x - c.x; const g = CIBLES[c.k].points * w.double; p.gain += g; p.score += g; w.fx.push(['cible', r2(p.x), r2(p.z), p.pid, c.k, g]);
  },
  // Collision en l'air : le plus rapide marque un point, et les deux sont déviés. Une seule fois par paire et par vol.
  heurts(w) {
    if (w.depuis < 0.3) return; const l = w.players.filter((p) => p.etat === VOLE);
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j], cle = `${a.pid}/${b.pid}`; if (w.chocs.has(cle)) continue; const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 0.01; if (d > K.CHOC) continue;
      const nx = dx / d, nz = dz / d, va = a.vx * nx + a.vz * nz, vb = -(b.vx * nx + b.vz * nz); if (va + vb < 0.4) continue; w.chocs.add(cle);
      const p = Math.abs(va - vb) < 1e-6 ? null : va > vb ? a : b, q = p === a ? b : a, f = 2.6 + (va + vb) * 0.45; a.vx -= nx * f * (p === a ? 0.5 : 1); a.vz -= nz * f * (p === a ? 0.5 : 1); b.vx += nx * f * (p === b ? 0.5 : 1); b.vz += nz * f * (p === b ? 0.5 : 1); a.vy = Math.max(a.vy, 1.5); b.vy = Math.max(b.vy, 1.5);
      if (p) { p.gain += w.double; p.score += w.double; } w.fx.push(['choc', r2((a.x + b.x) / 2), r2((a.z + b.z) / 2), p?.pid ?? 0, q.pid, r2((a.y + b.y) / 2)]);
    }
  },
  bot(w, p, dt) {
    const s = Math.min(1.1, p.skill);
    if (w.etape === VISE && p.etat === ASSIS) {
      if (!p.plan) { // il choisit une cible selon son courage, et se trompe un peu
        const l = w.cibles.map((c) => ({ c, d: Math.hypot(c.x - p.x, c.z - p.z), n: CIBLES[c.k].points * rnd(0.3, 1) + rnd(3) })).filter((q) => Math.abs(Math.atan2(q.c.x - p.x, p.z - q.c.z)) < K.ANGLE).sort((a, b) => b.n - a.n), but = (l[0] ?? { c: w.cibles[0] }).c, flou = 1.15 - s;
        const h = but.k === DRAP ? 1.2 : CIBLES[but.k].haut, d = Math.hypot(but.x - p.x, but.z - p.z);
        p.plan = { but, ang: clamp(Math.atan2(but.x - p.x, p.z - but.z) + rnd(-0.11, 0.11) * flou - w.vent * 0.035 * s, -K.ANGLE, K.ANGLE), k: clamp(tension(d, h) + rnd(-0.1, 0.1) * flou, 0.12, 0.97), t: rnd(0.4, 2.6), oubli: Math.random() < 0.06 * flou, toile: Math.random() < 0.35 + s * 0.4 };
      }
      const e = p.plan.ang - p.vise; p.ix = Math.abs(e) < 0.012 ? 0 : clamp(e * 9, -1, 1) || 0; if (Math.abs(p.ix) < 0.21 && p.ix) p.ix = Math.sign(p.ix) * 0.21;
      if (p.pret) { p.held = false; return; } if ((p.plan.t -= dt) > 0) return;
      if (!p.tire && !p.held) { p.press = 1; p.held = true; } else if (p.tend >= p.plan.k && !p.plan.oubli) p.held = false; return;
    }
    p.held = false; p.ix = p.iz = 0; if (w.etape !== VOL || p.etat !== VOLE || !p.plan) return;
    const { but } = p.plan, h = but.k === DRAP ? 1 : CIBLES[but.k].haut, reste = p.toile > 0 ? Math.max(0.1, (p.y - h) / K.PLANE) : (p.vy + Math.sqrt(Math.max(0, p.vy * p.vy + 2 * K.GRAVITE * (p.y - h)))) / K.GRAVITE, ex = but.x - (p.x + p.vx * reste), ez = but.z - (p.z + p.vz * reste), q = 0.45 + 0.5 * s;
    if (Math.abs(ex) > 0.4) p.ix = Math.sign(ex) * q; if (Math.abs(ez) > 0.4) p.iz = Math.sign(ez) * q;
    if (p.plan.toile && !p.ouvert && p.vy < -1 && p.y < 5 && Math.hypot(but.x - p.x, but.z - p.z) < 1.6 + (p.y - h) * 0.5) p.press = 1;
    if (p.toile > 0 && p.y - h < 2.2 && Math.hypot(but.x - p.x, but.z - p.z) < 0.6) p.press = 1; // pile au-dessus : il se laisse tomber
  },
  // s : étape (0 viser, 1 vol, 2 points, 3 fin) ; t : secondes depuis son début ; r : manche ; w : vent ; c : cibles [type, x, z] ; j : [numéro, état, tension, visée, parachute, gain, cible, prêt] ; g : heure de la fin ou -1
  extra(w) { return { s: w.etape, t: r2(w.depuis), r: w.manche, w: r2(w.vent), c: w.cibles.map((c) => [c.k, r2(c.x), r2(c.z)]), j: w.players.map((p) => [p.pid, p.etat, r2(p.tend), r2(p.vise), p.toile > 0 ? 1 : 0, p.gain, p.cible, p.pret ? 1 : 0]), g: r2(w.fin) }; },
};

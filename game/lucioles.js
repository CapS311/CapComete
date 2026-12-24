// Chasse aux lucioles, deux équipes : on attrape des lucioles (à la main ou au filet) et on les rapporte à la lanterne de son équipe.
// Foncer fait lâcher prise à un rival. Cinq lucioles d'un coup font un bouquet, la reine vaut plus cher, et des grenouilles tirent la langue vers les plus chargés.
import { GRENOUILLES as G, LUCIOLES as C, combien } from '../shared/lucioles.js';
import { charge, clamp, rnd, split, steer, wobble } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, hyp = Math.hypot, base = (p) => (p.team ? C.LANTERNE.X : -C.LANTERNE.X);
const nid = (i) => [Math.sin(G.A[i]) * G.R, Math.cos(G.A[i]) * G.R];
// Distance d'un point à une langue tendue, sur sa longueur l.
function ecart(x, z, k, l) { const [ox, oz] = nid(k.i), s = Math.sin(k.a), c = Math.cos(k.a), t = clamp((x - ox) * s + (z - oz) * c, 0, l); return hyp(x - ox - s * t, z - oz - c * t); }

export const lucioles = {
  time: C.TEMPS + C.FIN + 1, teams: true, bound: C.BORD, prelude: C.ARRIVEE,
  init(w) {
    w.flies = []; w.oid = 0; w.total = [0, 0]; w.fin = -1; w.langues = []; w.faim = G.DEBUT; w.reines = 0; split(w);
    for (const t of [0, 1]) { const l = w.players.filter((p) => p.team === t); l.forEach((p, i) => { p.x = t ? 5.6 : -5.6; p.z = (i - (l.length - 1) / 2) * 1.6; p.ang = t ? -Math.PI / 2 : Math.PI / 2; }); }
    for (const p of w.players) Object.assign(p, { sac: [], filet: 0, pense: rnd(0.3), veut: 3, erreur: 0, proie: 0 });
    while (w.flies.length < combien(w.players.length)) { const a = rnd(6.28), r = rnd(2.4, 5.2); this.nait(w, Math.sin(a) * r, Math.cos(a) * r); }
  },
  nait(w, x, z, v = 1, a = Math.atan2(x, z), wait = 0.5) { w.flies.push({ id: ++w.oid, x, z, a, v, wait }); },
  eclot(w, v = 1) { const a = rnd(6.28); this.nait(w, Math.sin(a) * 1.2, Math.cos(a) * 1.2, v, a, rnd(0.6, 1.1)); }, // elles sortent du lotus
  support: () => true,
  tick(w, dt) {
    if (w.fin >= 0) { for (const p of w.players) p.vx = p.vz = 0; if ((w.fin += dt) >= C.FIN) w.over = true; return; }
    for (const p of w.players) { const d = hyp(p.x, p.z) || 0.01, m = C.FLEUR + 0.42; if (d < m) { p.x *= m / d; p.z *= m / d; } p.filet = Math.max(0, p.filet - dt); }
    this.volent(w, dt); this.grenouilles(w, dt);
    for (const p of w.players) {
      if (p.stun <= 0) for (const f of w.flies) if (f.wait <= 0 && hyp(p.x - f.x, p.z - f.z) < C.TOUCHE) this.prend(w, p, f);
      p.pace = 1 - p.sac.length * C.LOURD;
      if (p.sac.length && p.stun <= 0 && hyp(p.x - base(p), p.z) < C.LANTERNE.R) { const n = p.sac.length, b = n >= C.MAX ? C.BOUQUET : 0, v = p.sac.reduce((a, c) => a + c, 0) + b; w.total[p.team] += v; p.sac = []; w.fx.push(['depose', r2(p.x), r2(p.z), p.pid, v, n]); }
    }
    w.flies = w.flies.filter((f) => !f.pris);
    for (const p of w.players) p.score = w.total[p.team];
    const reste = C.TEMPS - w.t; if (reste <= C.NUEE && !w.nuee) { w.nuee = true; w.fx.push(['nuee', 0, 0]); }
    if (w.reines < C.REINES.length && w.t >= C.REINES[w.reines]) { w.reines++; this.eclot(w, C.REINE); w.fx.push(['reine', 0, 0]); }
    const n = w.players.length, pris = w.nuee ? 0 : w.players.reduce((s, p) => s + p.sac.length, 0); w.pousse = (w.pousse ?? 0) - dt; if (w.pousse <= 0 && w.flies.length + pris < combien(n, w.nuee)) { w.pousse = w.nuee ? 0.1 : 0.3; this.eclot(w); }
    if (reste <= 0) { w.fin = 0; w.langues = []; for (const p of w.players) { p.ix = p.iz = p.vx = p.vz = p.stun = p.dash = 0; } const [a, b] = w.total; w.fx.push(['fin', 0, 0, a === b ? -1 : a > b ? 0 : 1]); }
  },
  // Au calme elles flânent ; quand on s'approche, elles filent, mais moins vite qu'un joueur.
  volent(w, dt) {
    for (const f of w.flies) {
      f.wait -= dt; f.a += rnd(-3, 3) * dt; const reine = f.v > 1; let v = reine ? C.FUITE.REINE * 0.65 : C.FUITE.CALME, d = C.FUITE.R * (reine ? 1.5 : 1), q = null; for (const p of w.players) { const e = hyp(p.x - f.x, p.z - f.z); if (e < d) { d = e; q = p; } }
      if (q && f.wait <= 0) { f.a = tourne(f.a, Math.atan2(f.x - q.x, f.z - q.z), dt * 7); v = reine ? C.FUITE.REINE : C.FUITE.VITE; } if (f.wait > 0) v = 6;
      f.x += Math.sin(f.a) * v * dt; f.z += Math.cos(f.a) * v * dt; const r = hyp(f.x, f.z); if (r > 8.4) { f.a = tourne(f.a, Math.atan2(-f.x, -f.z) + (f.id % 2 ? 0.7 : -0.7), dt * 9); if (r > 9) { f.x *= 9 / r; f.z *= 9 / r; } }
      if (r < 1.5 && f.wait <= 0) f.a = Math.atan2(f.x, f.z); if (Math.abs(f.x) > 5.6 && Math.abs(f.z) < 2.4 && f.wait <= 0) f.a = tourne(f.a, f.z > 0 ? 0 : Math.PI, dt * 8); // elles évitent les lanternes
    }
  },
  prend(w, p, f) { if (f.pris || p.sac.length >= C.MAX) return false; f.pris = true; p.sac.push(f.v); w.fx.push(['prise', r2(f.x), r2(f.z), p.pid, f.v, p.sac.length]); return true; },
  lache(w, p, mange = 0) { p.sac.sort((a, b) => a - b).forEach((v, i) => { if (i < mange && v === 1) return; const a = rnd(6.28); this.nait(w, p.x + Math.sin(a) * 0.5, p.z + Math.cos(a) * 0.5, v, a, 0.7); }); p.sac = []; },
  // Une grenouille vise le plus chargé (souvent), se fige, puis tire la langue.
  grenouilles(w, dt) {
    if ((w.faim -= dt) <= 0 && w.t < C.TEMPS - 2.2) {
      const k = clamp(w.t / C.TEMPS, 0, 1); w.faim = G.PAUSE[0] + (G.PAUSE[1] - G.PAUSE[0]) * k + rnd(-0.4, 0.6); const libres = G.A.map((_, i) => i).filter((i) => !w.langues.some((l) => l.i === i));
      if (libres.length) { const l = [...w.players].sort((a, b) => b.sac.length + rnd(1.5) - a.sac.length - rnd(1.5)), p = l[0], [i] = libres.sort((a, b) => hyp(nid(a)[0] - p.x, nid(a)[1] - p.z) - hyp(nid(b)[0] - p.x, nid(b)[1] - p.z) + rnd(-3, 3)), [x, z] = nid(i); w.langues.push({ i, p, t: 0, a: Math.atan2(p.x - x, p.z - z), l: G.L }); w.fx.push(['coa', r2(x), r2(z), i]); }
    }
    for (const k of w.langues) {
      const [x, z] = nid(k.i), t0 = k.t; k.t += dt; if (k.t < G.VISE) k.a = tourne(k.a, Math.atan2(k.p.x - x, k.p.z - z), dt * 5);
      const h = -(x * Math.sin(k.a) + z * Math.cos(k.a)), d = Math.abs(x * Math.cos(k.a) - z * Math.sin(k.a)); k.l = d < C.FLEUR && h > 0 ? h - Math.sqrt(C.FLEUR ** 2 - d * d) : G.L; // le lotus arrête la langue
      const T = G.VISE + G.FIXE; if (k.t < T) continue; if (t0 < T) w.fx.push(['langue', r2(x), r2(z), k.i]);
      if (k.t < T + G.TIRE + 0.08) for (const p of w.players) if (p.langue !== k && ecart(p.x, p.z, k, k.l * clamp((k.t - T) / G.TIRE, 0, 1)) < G.LARGE) {
        p.langue = k; const n = p.sac.length; this.lache(w, p, 1); p.dash = 0; p.stun = Math.max(p.stun, G.KO); p.vx = Math.sin(k.a) * 6; p.vz = Math.cos(k.a) * 6; w.fx.push(['gobe', r2(p.x), r2(p.z), p.pid, n]);
      }
    }
    w.langues = w.langues.filter((k) => k.t < G.VISE + G.FIXE + G.TIRE + G.RENTRE);
  },
  hit(w, a, b, dx, dz) { // on ne bouscule que l'équipe d'en face
    if (a.team === b.team) return; b.vx = dx * 13; b.vz = dz * 13; b.stun = Math.max(b.stun, 0.6); a.dash = 0; a.vx *= 0.2; a.vz *= 0.2; const n = b.sac.length; this.lache(w, b); w.fx.push(['choc', r2(b.x), r2(b.z), b.pid, n]);
  },
  action(w, p) { if (w.fin >= 0 || p.cool > 0) return; charge(w, p); w.fx.push(['fonce', r2(p.x), r2(p.z), p.pid]); },
  coup(w, p) {
    if (w.fin >= 0 || p.filet > 0) return; p.filet = C.FILET.RECHARGE; const s = Math.sin(p.ang), c = Math.cos(p.ang); let n = 0;
    for (const f of [...w.flies].sort((a, b) => b.v - a.v)) { const dx = f.x - p.x, dz = f.z - p.z, d = hyp(dx, dz); if (f.wait <= 0 && d < C.FILET.R && (d < 0.5 || (dx * s + dz * c) / d > C.FILET.CONE) && this.prend(w, p, f)) n++; }
    w.fx.push(['filet', r2(p.x), r2(p.z), p.pid, n]);
  },
  bot(w, p, dt) {
    if (w.fin >= 0) { p.ix = p.iz = 0; return; } const reste = C.TEMPS - w.t, k = Math.min(1, p.skill), chez = hyp(p.x - base(p), p.z); p.pense -= dt;
    if (p.pense <= 0) { p.pense = 0.2 + rnd(0.4) * (1.3 - k); p.erreur = wobble(0.9 * (1.2 - k)); if (!p.sac.length) p.veut = Math.random() < 0.25 + k * 0.4 ? C.MAX : 2 + Math.floor(rnd(2.5)); p.voit = Math.random() < 0.35 + k * 0.55; }
    if (p.sac.length && (p.sac.length >= p.veut || reste < chez / 4.4 + 0.9 || chez < 2.6)) steer(p, base(p), clamp(p.z, -1, 1), 0.3);
    else {
      const foe = p.sac.length < 3 && w.players.find((q) => q.team !== p.team && q.sac.length > 1 && q.stun <= 0 && hyp(q.x - p.x, q.z - p.z) < 3);
      if (foe && k > 0.3) { steer(p, foe.x + foe.vx * 0.15, foe.z + foe.vz * 0.15); if (p.cool <= 0 && Math.random() < 0.03 + k * 0.05) p.press = 1; }
      else {
        let f = w.flies.find((q) => q.id === p.proie); if (!f || Math.random() < dt) { const cote = (q) => hyp(q.x - p.x, q.z - p.z) - (q.v > 1 ? 3 : 0) + w.players.filter((o) => o !== p && o.team === p.team && o.proie === q.id).length * 2.5; f = [...w.flies].sort((a, b) => cote(a) - cote(b))[Math.random() < 0.3 - k * 0.25 ? 1 : 0] ?? w.flies[0]; p.proie = f?.id; }
        if (!f) p.ix = p.iz = 0; else { steer(p, f.x + p.erreur, f.z + p.erreur * 0.6, 0.1); const d = hyp(f.x - p.x, f.z - p.z); if (d < C.FILET.R * 0.92 && p.filet <= 0 && Math.random() < 0.04 + k * 0.12) p.frappe = 1; }
      }
    }
    const d = hyp(p.x, p.z), av = -(p.x * p.ix + p.z * p.iz); if (d < C.FLEUR + 1.6 && av > 0) { const c = p.x * p.iz - p.z * p.ix > 0 ? 1 : -1; p.ix += p.z / d * c * 1.2; p.iz -= p.x / d * c * 1.2; } // contourne le lotus
    if (p.voit) for (const l of w.langues) if (l.t > 0.45 && ecart(p.x, p.z, l, l.l) < 1.25) { const [x, z] = nid(l.i), c = Math.cos(l.a), s = Math.sin(l.a), u = (p.x - x) * c - (p.z - z) * s > 0 ? 1 : -1; p.ix = c * u; p.iz = -s * u; } // s'écarte de la langue
    const m = hyp(p.ix, p.iz); if (m > 1) { p.ix /= m; p.iz /= m; }
  },
  // f : lucioles [numéro, x, z, 1 si c'est la reine] ; c : joueurs [numéro, lucioles portées, 1 s'il porte la reine, recharge du filet, recharge de la charge] ; n : points des équipes ; r : temps restant ; g : heure de la fin ou -1 ; k : langues [grenouille, heure, angle, longueur]
  extra: (w) => ({ f: w.flies.map((f) => [f.id, r2(f.x), r2(f.z), f.v > 1 ? 1 : 0]), c: w.players.map((p) => [p.pid, p.sac.length, p.sac.some((v) => v > 1) ? 1 : 0, r2(p.filet / C.FILET.RECHARGE), r2(p.cool)]), n: w.total, r: r2(Math.max(0, C.TEMPS - w.t)), g: r2(w.fin), k: w.langues.map((k) => [k.i, r2(k.t), r2(k.a), r2(k.l)]) }),
};
function tourne(a, b, m) { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return a + clamp(d, -m, m); }

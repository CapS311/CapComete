// Laisse béton, un contre tous : le maître tient tous les chiens en laisse autour d'une dalle fraîche. Il la lisse en marchant ; les chiens la couvrent d'empreintes avant qu'elle sèche, et peuvent tirer ensemble pour l'y faire tomber.
import { BETON as K, DEBOUT, TIRE, CREVE, SOL, LIBRE, PLANTE, FESSES, NX, NZ, PAS, centre, dessus, seche, seuil, lisse } from '../shared/beton.js';
import { rnd, alone } from './utils.js';

const r2 = (v) => Math.round(v * 100) / 100, borne = (v, m) => Math.max(-m, Math.min(m, v)), [X, Z] = K.BORD, N = NX * NZ, LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const tourne = (p, dt, v = 12) => { if (Math.hypot(p.ix, p.iz) < 0.2) return; const a = Math.atan2(p.ix, p.iz) - p.ang; p.ang += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * v); };
export const beton = {
  time: K.DUREE + K.FIN + 2, versus: true, fixed: true, prelude: K.ARRIVEE, won: (w) => w.abime < w.but,
  init(w) {
    alone(w); const n = w.players.length; Object.assign(w, { fin: -1, age: 0, graine: r2(Math.random() * 6), cases: new Uint8Array(N), sec: new Uint8Array(N), abime: 0, but: seuil(n), meute: { a: 0, t: 0, dans: rnd(5, 8) } });
    Object.assign(w.solo, { x: 0, z: 4.5, ang: Math.PI, vx: 0, vz: 0, etat: DEBOUT, souffle: 1, reste: 0, repit: K.REPIT, force: 0, chute: 0, plan: null });
    w.foes.forEach((p, i) => { const a = (i - (w.foes.length - 1) / 2) * 0.62; Object.assign(p, { x: Math.sin(a) * 3.2, z: 4.6 - Math.cos(a) * 0.9 + Math.abs(a) * 0.2, ang: Math.PI, vx: 0, vz: 0, etat: LIBRE, tendu: 0, plan: null }); });
  },
  support: () => true, action() {},
  voisines(x, z, r, f) { const a = Math.max(0, Math.floor((x - r + K.DALLE[0]) / PAS)), b = Math.min(NX - 1, Math.floor((x + r + K.DALLE[0]) / PAS)), c = Math.max(0, Math.floor((z - r + K.DALLE[1]) / PAS)), d = Math.min(NZ - 1, Math.floor((z + r + K.DALLE[1]) / PAS)); for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const n = j * NX + i, [cx, cz] = centre(n); if ((cx - x) ** 2 + (cz - z) ** 2 < r * r) f(n); } },
  marque(w, x, z, r, v) { this.voisines(x, z, r, (n) => { if (!w.sec[n]) w.cases[n] = v; }); },
  tick(w, dt) {
    if (w.fin >= 0) { if ((w.fin += dt) >= K.FIN) w.over = true; return; } w.age += dt; const s = w.solo;
    for (let i = 0; i < N; i++) if (!w.sec[i] && w.age > seche(i, w.graine)) w.sec[i] = 1;
    this.maitre(w, s, dt); for (const p of w.foes) this.chien(w, p, s, dt); this.laisses(w, s, dt); this.ecarte(w);
    for (const p of w.foes) if (p.etat === LIBRE && Math.hypot(p.vx, p.vz) > 0.8) this.marque(w, p.x, p.z, K.PATTE, 1);
    if (s.etat !== SOL) this.marque(w, s.x, s.z, lisse(w.players.length), 0);
    let n = 0; for (let i = 0; i < N; i++) if (w.cases[i]) n++; w.abime = n / N;
    if (w.age >= K.DUREE) { w.fin = 0; w.fx.push(['fin', 0, 0, w.abime < w.but ? 1 : 0]); }
  },
  maitre(w, s, dt) {
    s.repit = Math.max(0, s.repit - dt); if (s.etat === SOL || s.etat === CREVE) { if ((s.reste -= dt) <= 0) { s.etat = DEBOUT; if (s.repit <= 0) s.repit = 0.3; } } else if (s.held && s.souffle > 0.12) { if (s.etat !== TIRE) { s.etat = TIRE; w.fx.push(['tire', r2(s.x), r2(s.z)]); } s.souffle -= dt / K.SOUFFLE; if (s.souffle <= 0.12) { s.souffle = 0; s.etat = CREVE; s.reste = K.CREVE; w.fx.push(['creve', r2(s.x), r2(s.z)]); } } else s.etat = DEBOUT;
    if (s.etat === DEBOUT) s.souffle = Math.min(1, s.souffle + K.REPREND * dt); const v = s.etat === SOL ? 0 : s.etat === DEBOUT ? K.MAITRE[0] + w.foes.length * 0.1 : K.MAITRE[1], k = Math.min(1, dt * 9); s.vx += (s.ix * v - s.vx) * k; s.vz += (s.iz * v - s.vz) * k; if (s.etat !== SOL) tourne(s, dt); s.x = borne(s.x + s.vx * dt, X); s.z = borne(s.z + s.vz * dt, Z);
  },
  chien(w, p, s, dt) {
    const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz) || 0.01, ramene = s.etat === TIRE && d > K.PRES && !p.held; p.etat = ramene ? FESSES : p.held ? PLANTE : LIBRE; let vx = p.ix * K.CHIEN, vz = p.iz * K.CHIEN, k = 10;
    if (p.etat === FESSES) { vx = dx / d * K.TIRE; vz = dz / d * K.TIRE; k = 8; } else if (p.etat === PLANTE) { vx = vz = 0; k = 14; } k = Math.min(1, dt * k); p.vx += (vx - p.vx) * k; p.vz += (vz - p.vz) * k; if (p.etat !== FESSES) tourne(p, dt); else p.ang = Math.atan2(-dx, -dz); p.x = borne(p.x + p.vx * dt, X); p.z = borne(p.z + p.vz * dt, Z);
  },
  // Une laisse tendue retient le chien ; si assez de chiens tirent du même côté, c'est le maître qui part.
  laisses(w, s, dt) {
    let fx = 0, fz = 0; const n = w.foes.length; for (const p of w.foes) {
      const dx = p.x - s.x, dz = p.z - s.z, d = Math.hypot(dx, dz) || 0.01, ux = dx / d, uz = dz / d, tire = p.etat === PLANTE ? (s.etat === TIRE ? 1 : d > K.LAISSE - 0.15 ? 0.45 : 0) : p.etat === LIBRE && d > K.LAISSE - 0.12 ? Math.max(0, p.ix * ux + p.iz * uz) : 0; p.tendu = tire; fx += ux * tire; fz += uz * tire;
      if (d > K.LAISSE) { const m = d - K.LAISSE; if (p.etat === PLANTE) { s.x = borne(s.x + ux * m, X); s.z = borne(s.z + uz * m, Z); } else { p.x -= ux * m; p.z -= uz * m; } }
    }
    const f = Math.hypot(fx, fz) / n; if (s.etat === SOL) { s.force = 0; return; } const pousse = Math.min(1, f) * 2.6 * dt; if (f > 0.05) { s.x = borne(s.x + fx / (f * n) * pousse, X); s.z = borne(s.z + fz / (f * n) * pousse, Z); }
    if (f > K.FORCE[w.players.length > 4 ? 1 : 0] && s.repit <= 0 && n > 1) s.force += dt / K.TOMBE; else s.force = Math.max(0, s.force - dt * 1.6);
    if (s.force >= 1) { const a = Math.atan2(fx, fz); Object.assign(s, { etat: SOL, reste: K.SOL, repit: K.SOL + K.REPIT, force: 0, ang: a, vx: 0, vz: 0, chute: a }); s.x = borne(s.x + Math.sin(a) * 0.9, X - 0.6); s.z = borne(s.z + Math.cos(a) * 0.9, Z - 0.6); for (let i = -4; i <= 4; i++) this.marque(w, s.x + Math.sin(a) * i * 0.26, s.z + Math.cos(a) * i * 0.26, 0.62, 2); w.fx.push(['platventre', r2(s.x), r2(s.z), r2(a), dessus(s.x, s.z) ? 1 : 0]); }
  },
  ecarte(w) { const l = w.players; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 0.01, m = 0.95 - d; if (m <= 0) continue; const ka = a === w.solo ? 0.1 : b === w.solo ? 0.9 : 0.5; a.x = borne(a.x - dx / d * m * ka, X); a.z = borne(a.z - dz / d * m * ka, Z); b.x = borne(b.x + dx / d * m * (1 - ka), X); b.z = borne(b.z + dz / d * m * (1 - ka), Z); } },
  bot(w, p, dt) {
    p.ix = p.iz = 0; if (w.fin >= 0) { p.held = false; return; } const s = Math.min(1.1, p.skill), vers = (x, z, m = 0.15) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > m) { p.ix = dx / d; p.iz = dz / d; } return d; }, o = p.plan ??= { dans: 0, but: null, tire: 0, dos: 0, flou: rnd(0.4, 1) };
    if (p === w.solo) {
      if (p.etat === SOL) { p.held = false; return; } if ((o.dans -= dt) <= 0 || !o.but) { // la plaque d'empreintes encore fraîches la plus rentable
        o.dans = rnd(0.35, 0.75) + (1.1 - s) * 0.7; let m = -1; for (let k = 0; k < 26; k++) { const x = rnd(-K.DALLE[0], K.DALLE[0]), z = rnd(-K.DALLE[1], K.DALLE[1]); let n = 0; this.voisines(x, z, 1.1, (i) => { if (w.cases[i] && !w.sec[i]) n += 1 + Math.max(0, 1 - (seche(i, w.graine) - w.age) / 8) * s; }); const v = n / (2.5 + Math.hypot(x - p.x, z - p.z)) + rnd(0, 0.5) * (1.1 - s); if (v > m) { m = v; o.but = [x, z]; } }
        const dedans = w.foes.filter((q) => q.etat === LIBRE && dessus(q.x, q.z)).length / w.foes.length, plantes = w.foes.filter((q) => q.etat === PLANTE).length / w.foes.length; if (p.etat !== TIRE && p.souffle > 0.55 + rnd(0, 0.4) && dedans > 0.45 && plantes < 0.5 && Math.random() < 0.35 + s * 0.5) o.tire = rnd(0.5, 0.75 + (1.1 - s) * 0.6);
      }
      o.tire -= dt; const plantes = w.foes.filter((q) => q.etat === PLANTE).length / w.foes.length; if (plantes > 0.5 && Math.random() < s * dt * 6) o.tire = 0; p.held = o.tire > 0; vers(...o.but); if (p.force > 0.3) { let x = 0, z = 0; for (const q of w.foes) if (q.tendu) { x += q.x; z += q.z; } vers(x / w.foes.length * 2, z / w.foes.length * 2); } return;
    }
    const m = w.solo, g = w.meute; if (p === w.foes.find((q) => q.auto)) { if ((g.dans -= dt) <= 0) { g.a = rnd(6.28); g.t = 2.8; g.dans = rnd(5, 8); if (dessus(m.x + Math.sin(g.a), m.z + Math.cos(g.a)) === false) g.a += Math.PI; } g.t -= dt; }
    if (m.etat === TIRE) { if (o.reflexe === undefined) o.reflexe = Math.random() < 0.25 + s * 0.45 ? rnd(0.12, 0.5) : 9; o.reflexe -= dt; } else delete o.reflexe; p.held = o.reflexe <= 0; if (p.held) return;
    if (g.t > 0 && o.flou > 0.72 - s * 0.3) { vers(m.x + Math.sin(g.a + (o.flou - 0.7) * 1.1) * 6, m.z + Math.cos(g.a + (o.flou - 0.7) * 1.1) * 6); return; }
    if ((o.dans -= dt) <= 0 || !o.but) { o.dans = rnd(0.4, 1) + (1.1 - s) * 0.5; let b = -9; for (let k = 0; k < 14; k++) { const x = rnd(-K.DALLE[0], K.DALLE[0]), z = rnd(-K.DALLE[1], K.DALLE[1]); let n = 0; this.voisines(x, z, 0.8, (i) => { if (!w.cases[i] && !w.sec[i]) n += 1 + Math.max(0, 1 - (seche(i, w.graine) - w.age) / 7) * s; }); const dm = Math.hypot(x - m.x, z - m.z), v = n * 0.25 - Math.hypot(x - p.x, z - p.z) * 0.5 - Math.max(0, dm - K.LAISSE + 0.3) * 2 - Math.max(0, 1.8 - dm) * 1.5 * s + rnd(0, 1.6) * (1.1 - s); if (v > b) { b = v; o.but = [x, z]; } } }
    if (vers(...o.but, 0.3) < 0.3) o.dans = 0;
  },
  // Trois cases par lettre : 0 lisse, 1 empreinte, 2 trace du maître
  code(w) { let t = ''; for (let i = 0; i < N; i += 3) t += LETTRES[(w.cases[i] | 0) + (w.cases[i + 1] | 0) * 4 + (w.cases[i + 2] | 0) * 16]; return t; },
  // t : temps ; s : maître [numéro, état, souffle, déséquilibre, angle] ; j : chiens [numéro, état, tension] ; a : part abîmée ; b : part à atteindre ; c : cases ; q : graine du séchage ; g : heure de la fin ou -1
  extra(w) { const s = w.solo; return { t: r2(w.age), s: [s.pid, s.etat, r2(s.souffle), r2(s.force), r2(s.chute)], j: w.foes.map((p) => [p.pid, p.etat, r2(p.tendu)]), a: r2(w.abime), b: w.but, c: this.code(w), q: w.graine, g: r2(w.fin) }; },
};
